import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  scaleRecipeVersion,
  SEED_DONUT_RECIPE,
  SEED_DONUT_VERSION_V1,
  SEED_SHOPPING_LIST,
  SEED_USER_PROFILE,
  type RecipeVersion,
  type ShoppingItem,
} from "@sweet-romi/shared";
import { AppShell } from "./components/AppShell";
import { attemptStartMicCapture, useDockState } from "./components/dock-state";
import { useAppRouter } from "./navigation/router";
import {
  canSendVoiceTurn,
  evaluateCookingGate,
  guardStepTransition,
  sanitizePersistedGateState,
  teardownVoiceForGate,
  verifyParentPinWithServer,
} from "./safety/cooking-gate";
import { createNextDraftVersion } from "./screens/lab-helpers";
import {
  detectDeviceCapabilities,
  Pcm24kPlayer,
  playPreApprovedParentAlert,
  requestKitchenWakeLock,
  startMicWithAec,
  type MicSession,
} from "./audio/tablet-audio";
import { TodayScreen } from "./screens/TodayScreen";
import { WeeklyJourneyScreen } from "./screens/WeeklyJourneyScreen";
import { CookingScreen } from "./screens/CookingScreen";
import { RecipeBookScreen } from "./screens/RecipeBookScreen";
import { LabScreen } from "./screens/LabScreen";
import { SpikeScreen } from "./screens/SpikeScreen";

const COOK_STORAGE_KEY = "sweet-romi-cooking-state-v1";
const SHOPPING_STORAGE_KEY = "sweet-romi-shopping-v1";

function loadShoppingItems(): ShoppingItem[] {
  try {
    const raw = localStorage.getItem(SHOPPING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ShoppingItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return SEED_SHOPPING_LIST.items;
}

interface SavedCookState {
  stepIndex: number;
  timerEndsAtMs: number | null;
  timerTotalSec: number;
  timerPausedRemainingSec: number | null;
  timerLabel: string;
  adultConfirmedAtMs: number | null;
  parentModeUntilMs: number | null;
}

function loadCookState(): SavedCookState {
  let stepIndex = 0;
  let timerEndsAtMs: number | null = null;
  let timerTotalSec = 0;
  let timerPausedRemainingSec: number | null = null;
  let timerLabel = "";
  let adultConfirmedAtMs: number | null = null;
  let parentModeUntilMs: number | null = null;

  try {
    const raw = localStorage.getItem(COOK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedCookState>;
      stepIndex = parsed.stepIndex ?? 0;
      timerEndsAtMs = parsed.timerEndsAtMs ?? null;
      timerTotalSec = parsed.timerTotalSec ?? 0;
      timerPausedRemainingSec = parsed.timerPausedRemainingSec ?? null;
      timerLabel = parsed.timerLabel ?? "";
      adultConfirmedAtMs = parsed.adultConfirmedAtMs ?? null;
      parentModeUntilMs = parsed.parentModeUntilMs ?? null;
    }
  } catch {
    // ignore storage errors
  }

  // Deep-link step parameter (e.g. #cooking?step=5) passes through the same safety sanitizer
  const hashMatch = window.location.hash.match(/[?&]step=(\d+)/);
  if (hashMatch) {
    const requestedStep = Number(hashMatch[1]) - 1;
    if (Number.isFinite(requestedStep)) {
      stepIndex = requestedStep;
    }
  }

  const sanitized = sanitizePersistedGateState({
    stepIndex,
    adultConfirmedAtMs,
    parentModeUntilMs,
    steps: SEED_DONUT_VERSION_V1.steps,
    safetyConfig: SEED_USER_PROFILE.safetyConfig,
  });

  return {
    stepIndex: sanitized.stepIndex,
    timerEndsAtMs,
    timerTotalSec,
    timerPausedRemainingSec,
    timerLabel,
    adultConfirmedAtMs: sanitized.adultConfirmedAtMs,
    parentModeUntilMs: sanitized.parentModeUntilMs,
  };
}

export function App() {
  const { screen, navigate, goBack } = useAppRouter();
  const [versions, setVersions] = useState<RecipeVersion[]>([SEED_DONUT_VERSION_V1]);
  const [activeVersionId, setActiveVersionId] = useState<string>(SEED_DONUT_VERSION_V1.id);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(loadShoppingItems);

  // Cooking Mode persistent state
  const [cookState, setCookState] = useState<SavedCookState>(loadCookState);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinLockedOut, setPinLockedOut] = useState(false);
  const [pinSubmitting, setPinSubmitting] = useState(false);
  const [pinShakeKey, setPinShakeKey] = useState(0);

  // Audio / Voice state
  const [micActive, setMicActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rms, setRms] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [wakeLockNote, setWakeLockNote] = useState("לא מופעל");
  const [wsStatus, setWsStatus] = useState<"disconnected" | "connected">("disconnected");
  const [wsLog, setWsLog] = useState<string[]>([]);
  const [voiceInput, setVoiceInput] = useState("כמה קמח צריך?");
  const [lastMentorReply, setLastMentorReply] = useState<string>(
    "היום לומדים להרגיש מתי הבצק מוכן, לא רק לפי השעון.",
  );
  const [lastTtfaMs, setLastTtfaMs] = useState<number | null>(null);

  // Lab & Tasters
  const [feedbackSentence, setFeedbackSentence] = useState("אבא נתן 8, אמא 7 וסבתא 9");
  const [parsedFeedback, setParsedFeedback] = useState<
    Array<{ tasterName: string; overallScore: number }>
  >([]);
  const [v2Notes, setV2Notes] = useState("להוסיף יותר ריבת תותים וציפוי ורוד עדין");

  const micRef = useRef<MicSession | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const playerRef = useRef<Pcm24kPlayer | null>(null);
  const liveReadyRef = useRef<boolean>(false);
  const isSpeakingRef = useRef<boolean>(false);
  const usedV2KeysRef = useRef<Set<string>>(new Set());

  if (!playerRef.current && typeof window !== "undefined") {
    playerRef.current = new Pcm24kPlayer((speaking) => {
      isSpeakingRef.current = speaking;
      setIsSpeaking(speaking);
    });
  }
  const caps = useMemo(() => detectDeviceCapabilities(), []);

  const activeVersion = useMemo(
    () => versions.find((v) => v.id === activeVersionId) ?? SEED_DONUT_VERSION_V1,
    [versions, activeVersionId],
  );

  const currentStep = activeVersion.steps[cookState.stepIndex] ?? activeVersion.steps[0]!;
  const cookingGate = evaluateCookingGate({
    step: currentStep,
    safetyConfig: SEED_USER_PROFILE.safetyConfig,
    adultConfirmedAtMs: cookState.adultConfirmedAtMs,
    parentModeUntilMs: cookState.parentModeUntilMs,
    nowMs,
  });
  const stepSafety = cookingGate.decision;
  const isVoicePausedForStep = screen === "cooking" && cookingGate.isVoicePaused;

  const dockState = useDockState({
    voicePaused: isVoicePausedForStep,
    isActuallyCapturing: micActive && !isSpeaking,
    isPlaying: isSpeaking,
  });

  useEffect(() => {
    try {
      localStorage.setItem(COOK_STORAGE_KEY, JSON.stringify(cookState));
    } catch {
      // ignore
    }
  }, [cookState]);

  useEffect(() => {
    try {
      localStorage.setItem(SHOPPING_STORAGE_KEY, JSON.stringify(shoppingItems));
    } catch {
      // ignore
    }
  }, [shoppingItems]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    void fetch("/health").catch(() => {});
  }, []);

  useEffect(() => {
    if (isVoicePausedForStep) {
      teardownVoiceForGate({
        micSession: micRef.current,
        stopTts: () => {
          playerRef.current?.clear();
          setIsSpeaking(false);
          if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
          }
        },
        closeVoiceWs: () => {
          liveReadyRef.current = false;
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: "live_stop" }));
            wsRef.current.close();
          }
        },
      });
      micRef.current = null;
      setMicActive(false);

      if (stepSafety.requireAdultGate) {
        playPreApprovedParentAlert(
          "עצירה לבטיחות! השלב הזה דורש הורה. קוראים לאמא או לאבא לפני שמתחילים.",
        );
      }
    }
  }, [isVoicePausedForStep, cookState.stepIndex, stepSafety.requireAdultGate]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 3200);
  };

  function stopMic() {
    micRef.current?.stop();
    micRef.current = null;
    playerRef.current?.clear();
    isSpeakingRef.current = false;
    liveReadyRef.current = false;
    setMicActive(false);
    setIsSpeaking(false);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "live_stop" }));
    }
  }

  async function startMic() {
    // Unlock 24kHz audio output inside the user's tap gesture (required on iPadOS Safari)
    playerRef.current?.unlock();

    const ws = connectVoiceWs();
    const sendStart = () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "live_start",
            recipeTitle: SEED_DONUT_RECIPE.title,
            yieldCount: activeVersion.yieldCount,
            stepIndex: cookState.stepIndex,
            stepTitle: currentStep?.title,
            stepInstruction: currentStep?.instruction,
            isHazardousStep: isVoicePausedForStep,
          }),
        );
      }
    };
    if (ws.readyState === WebSocket.OPEN) {
      sendStart();
    } else {
      ws.addEventListener("open", sendStart, { once: true });
    }

    const result = await attemptStartMicCapture({
      voicePaused: isVoicePausedForStep,
      startCapture: () =>
        startMicWithAec(
          (level) => setRms(level),
          (base64Pcm16k) => {
            // Half-duplex echo guard: do not stream mic audio while Chef Emily is speaking
            if (isSpeakingRef.current) return;
            if (
              liveReadyRef.current &&
              wsRef.current &&
              wsRef.current.readyState === WebSocket.OPEN
            ) {
              wsRef.current.send(
                JSON.stringify({
                  type: "live_audio",
                  data: base64Pcm16k,
                  stepIndex: cookState.stepIndex,
                  isHazardousStep: isVoicePausedForStep,
                }),
              );
            }
          },
        ),
    });
    if (!result.ok) {
      showToast(result.toastHe);
      setWsLog((prev) => [result.toastHe, ...prev]);
      return;
    }
    micRef.current = result.session;
    setMicActive(true);
  }

  async function toggleMic() {
    if (micActive || isSpeaking) {
      stopMic();
      return;
    }
    await startMic();
  }

  function connectVoiceWs(): WebSocket {
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return wsRef.current;
    }
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/voice`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      setWsLog((prev) => ["חיבור WebSocket נפתח מול השרת.", ...prev]);
    };
    ws.onclose = () => {
      liveReadyRef.current = false;
      micRef.current?.stop();
      micRef.current = null;
      playerRef.current?.clear();
      isSpeakingRef.current = false;
      setMicActive(false);
      setIsSpeaking(false);
      setWsStatus("disconnected");
      setWsLog((prev) => ["חיבור WebSocket נסגר.", ...prev]);
    };
    ws.onmessage = (ev) => {
      const data = JSON.parse(String(ev.data)) as {
        type: string;
        data?: string;
        text?: string;
        modelId?: string;
        replyTextHe?: string;
        ttfaMs?: number;
        voiceBlockedForSafety?: boolean;
        messageHe?: string;
        resumptionHandle?: string;
      };
      if (data.type === "live_ready") {
        liveReadyRef.current = true;
        setWsLog((prev) => [`שף אמילי מחוברת (${data.modelId ?? "live"}).`, ...prev]);
      } else if (data.type === "live_audio_out" && data.data) {
        playerRef.current?.enqueue(data.data);
      } else if (data.type === "live_transcript_out" && data.text) {
        setLastMentorReply((prev) =>
          prev && prev.length < 180 && !prev.startsWith("שלום") ? `${prev}${data.text}` : data.text!,
        );
      } else if (data.type === "live_transcript_in" && data.text) {
        setLastMentorReply("");
        setWsLog((prev) => [`רומי: ${data.text}`, ...prev]);
      } else if (data.type === "live_interrupted") {
        playerRef.current?.clear();
      } else if (data.type === "live_error" && data.messageHe) {
        stopMic();
        showToast(data.messageHe);
        setWsLog((prev) => [data.messageHe!, ...prev]);
      } else if (data.type === "live_blocked_safety" && data.messageHe) {
        liveReadyRef.current = false;
        playerRef.current?.clear();
        stopMic();
        showToast(data.messageHe);
      } else if (data.type === "voice_reply" && data.replyTextHe) {
        setLastMentorReply(data.replyTextHe);
        setLastTtfaMs(data.ttfaMs ?? null);
        setIsSpeaking(true);
        setTimeout(() => setIsSpeaking(false), 1800);
        setWsLog((prev) => [
          `תשובת מנטורית (${data.ttfaMs ?? 0}ms${data.voiceBlockedForSafety ? " · נחסם לבטיחות!" : ""}): ${data.replyTextHe}`,
          ...prev,
        ]);
      } else if (data.type === "go_away") {
        setWsLog((prev) => ["GoAway התקבל — שולח resume_session אוטומטי...", ...prev]);
        ws.send(JSON.stringify({ type: "resume_session", resumptionHandle: data.resumptionHandle }));
      } else if (data.type === "resumed" && data.messageHe) {
        setWsLog((prev) => [data.messageHe!, ...prev]);
      }
    };
    return ws;
  }

  function sendVoiceTurn(text: string) {
    if (screen === "cooking" && !canSendVoiceTurn(cookingGate)) {
      setWsLog((prev) => ["המיקרופון מושהה לבטיחות — לא נשלח לשרת.", ...prev]);
      return;
    }
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      connectVoiceWs();
      setWsLog((prev) => ["פותח חיבור WebSocket — לחצו שוב בעוד רגע.", ...prev]);
      return;
    }
    wsRef.current.send(
      JSON.stringify({
        type: "voice_turn",
        utteranceText: text,
        stepIndex: cookState.stepIndex,
        adultConfirmed: !cookingGate.requireAdultGate && cookState.adultConfirmedAtMs !== null,
      }),
    );
  }

  async function handleParentPinUnlock() {
    if (pinLockedOut || pinSubmitting || pinInput.length < 4) return;
    setPinError(null);
    setPinSubmitting(true);
    const result = await verifyParentPinWithServer(pinInput);
    setPinSubmitting(false);

    if (!result.ok) {
      setPinError(result.reason ?? "הקוד לא נכון. נסו שוב.");
      setPinLockedOut(result.lockedOut);
      setPinShakeKey((k) => k + 1);
      setPinInput("");
      return;
    }

    const now = Date.now();
    setCookState((prev) => ({
      ...prev,
      adultConfirmedAtMs: now,
      parentModeUntilMs: result.parentModeUntilMs ?? now + 15 * 60_000,
    }));
    setPinInput("");
    setPinLockedOut(false);
  }

  function handleStepMove(targetIndex: number, source: "next" | "prev") {
    const result = guardStepTransition({
      currentIndex: cookState.stepIndex,
      targetIndex,
      steps: activeVersion.steps,
      safetyConfig: SEED_USER_PROFILE.safetyConfig,
      adultConfirmedAtMs: cookState.adultConfirmedAtMs,
      parentModeUntilMs: cookState.parentModeUntilMs,
      nowMs: Date.now(),
      source,
    });
    if (result.blockedByVoiceGate) return;
    setPinError(null);
    setPinInput("");
    setCookState((prev) => ({
      ...prev,
      stepIndex: result.nextStepIndex,
      adultConfirmedAtMs: result.clearExpiredConfirmation ? null : prev.adultConfirmedAtMs,
      parentModeUntilMs: result.clearExpiredConfirmation ? null : prev.parentModeUntilMs,
      timerEndsAtMs: null,
      timerPausedRemainingSec: null,
      timerTotalSec: 0,
      timerLabel: "",
    }));
  }

  async function handleParseFeedback() {
    const res = await fetch("/api/tools/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        utterance: feedbackSentence,
      }),
    });
    const data = (await res.json()) as {
      entries: Array<{ tasterName: string; overallScore: number }>;
    };
    setParsedFeedback(data.entries ?? []);
  }

  function handleCreateV2(idempotencyKey: string) {
    const result = createNextDraftVersion({
      versions,
      baseVersionId: activeVersion.id,
      changeSummary: v2Notes,
      idempotencyKey,
      usedKeys: usedV2KeysRef.current,
    });
    if (!result.created) return;
    setVersions(result.versions);
    setActiveVersionId(result.created.id);
    showToast(`גרסה v${result.created.versionNumber} נוצרה! v1 נשמרת נעולה.`);
  }

  function handleScale(targetYield: number) {
    const scaled = scaleRecipeVersion(activeVersion, targetYield);
    setVersions((prev) => [...prev.filter((v) => v.id !== scaled.id), scaled]);
    setActiveVersionId(scaled.id);
  }

  function handleToggleShoppingItem(itemId: string) {
    setShoppingItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item)),
    );
  }

  const timerRunning =
    cookState.timerEndsAtMs !== null && cookState.timerEndsAtMs > nowMs;
  const remainingSec = timerRunning
    ? Math.max(0, Math.ceil((cookState.timerEndsAtMs! - nowMs) / 1000))
    : cookState.timerPausedRemainingSec ?? 0;

  function handleToggleTimerPlayPause() {
    if (timerRunning) {
      setCookState((prev) => ({
        ...prev,
        timerPausedRemainingSec: remainingSec,
        timerEndsAtMs: null,
      }));
      return;
    }
    const resumeSec =
      cookState.timerPausedRemainingSec && cookState.timerPausedRemainingSec > 0
        ? cookState.timerPausedRemainingSec
        : currentStep.timerSeconds ?? 300;
    const totalSec =
      cookState.timerTotalSec > 0 ? Math.max(cookState.timerTotalSec, resumeSec) : resumeSec;
    setCookState((prev) => ({
      ...prev,
      timerLabel: prev.timerLabel || "זמן עבודה",
      timerTotalSec: totalSec,
      timerPausedRemainingSec: null,
      timerEndsAtMs: Date.now() + resumeSec * 1000,
    }));
  }

  function handleAddTimerMinute() {
    if (timerRunning && cookState.timerEndsAtMs) {
      setCookState((prev) => ({
        ...prev,
        timerTotalSec: Math.max(prev.timerTotalSec, remainingSec) + 60,
        timerEndsAtMs: (prev.timerEndsAtMs ?? Date.now()) + 60_000,
      }));
      return;
    }
    const baseSec =
      cookState.timerPausedRemainingSec !== null && cookState.timerPausedRemainingSec > 0
        ? cookState.timerPausedRemainingSec
        : currentStep.timerSeconds ?? 0;
    const nextSec = baseSec + 60;
    setCookState((prev) => ({
      ...prev,
      timerLabel: prev.timerLabel || "זמן עבודה",
      timerTotalSec: Math.max(prev.timerTotalSec, nextSec),
      timerPausedRemainingSec: nextSec,
      timerEndsAtMs: null,
    }));
  }

  const dockProps = {
    state: dockState,
    mode: "tap" as const,
    onTap: () => void toggleMic(),
    rms,
  };

  return (
    <AppShell
      activeScreen={screen}
      onNavigate={navigate}
      fullScreen={screen === "cooking"}
      worldVariant={screen === "cooking" && stepSafety.requireAdultGate ? "warm" : "blush"}
      mentorBubble={lastMentorReply}
      dockProps={dockProps}
      toastMessage={toastMessage}
      onParentVerified={() => showToast("מצב הורה הופעל ל-15 דקות")}
    >
      {screen === "today" && (
        <TodayScreen
          activeVersion={activeVersion}
          shoppingItems={shoppingItems}
          onToggleShoppingItem={handleToggleShoppingItem}
          onStartCooking={() => navigate("cooking")}
          onScale={handleScale}
        />
      )}

      {screen === "journey" && (
        <WeeklyJourneyScreen
          activeVersion={activeVersion}
          onStartCooking={() => navigate("cooking")}
        />
      )}

      {screen === "recipes" && (
        <RecipeBookScreen
          versions={versions}
          activeVersion={activeVersion}
          onSelectVersion={setActiveVersionId}
          onScale={handleScale}
          onStartCooking={() => navigate("cooking")}
        />
      )}

      {screen === "cooking" && (
        <CookingScreen
          activeVersion={activeVersion}
          stepIndex={cookState.stepIndex}
          currentStep={currentStep}
          stepSafety={stepSafety}
          adultConfirmedAtMs={cookState.adultConfirmedAtMs}
          remainingSec={remainingSec}
          timerTotalSec={cookState.timerTotalSec}
          timerRunning={timerRunning}
          timerLabel={cookState.timerLabel}
          pinInput={pinInput}
          pinError={pinError}
          pinLockedOut={pinLockedOut}
          pinSubmitting={pinSubmitting}
          pinShakeKey={pinShakeKey}
          onPinDigit={(digit) => {
            setPinError(null);
            setPinInput((prev) => (prev.length < 8 ? `${prev}${digit}` : prev));
          }}
          onPinBackspace={() => {
            setPinError(null);
            setPinInput((prev) => prev.slice(0, -1));
          }}
          onParentPinUnlock={() => void handleParentPinUnlock()}
          onToggleTimerPlayPause={handleToggleTimerPlayPause}
          onAddTimerMinute={handleAddTimerMinute}
          onPrevStep={() => handleStepMove(cookState.stepIndex - 1, "prev")}
          onNextStep={() => handleStepMove(cookState.stepIndex + 1, "next")}
          onFinishCooking={() => navigate("lab")}
          onExit={goBack}
          dockProps={dockProps}
        />
      )}

      {screen === "lab" && (
        <LabScreen
          versions={versions}
          feedbackSentence={feedbackSentence}
          parsedFeedback={parsedFeedback}
          v2Notes={v2Notes}
          onFeedbackSentenceChange={setFeedbackSentence}
          onParseFeedback={() => void handleParseFeedback()}
          onV2NotesChange={setV2Notes}
          onCreateV2={handleCreateV2}
        />
      )}

      {import.meta.env.DEV && screen === "spike" && (
        <SpikeScreen
          caps={caps}
          wakeLockNote={wakeLockNote}
          wsStatus={wsStatus}
          lastTtfaMs={lastTtfaMs}
          rms={rms}
          micActive={micActive}
          voiceInput={voiceInput}
          wsLog={wsLog}
          onRequestWakeLock={async () => {
            const res = await requestKitchenWakeLock();
            setWakeLockNote(res.noteHe);
          }}
          onToggleMic={() => void toggleMic()}
          onConnectWs={connectVoiceWs}
          onVoiceInputChange={setVoiceInput}
          onSendVoiceTurn={sendVoiceTurn}
          onSimulateGoAway={() =>
            wsRef.current?.send(JSON.stringify({ type: "simulate_go_away" }))
          }
        />
      )}
    </AppShell>
  );
}
