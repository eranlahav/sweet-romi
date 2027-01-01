import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CATALOG_SKILLS,
  evaluateStepSafety,
  scaleRecipeVersion,
  SEED_DAILY_TASKS,
  SEED_DONUT_RECIPE,
  SEED_DONUT_VERSION_V1,
  SEED_MENTOR,
  SEED_SHOPPING_LIST,
  SEED_USER_PROFILE,
  SEED_WEEKLY_PROJECT,
  type RecipeVersion,
} from "@sweet-romi/shared";
import { MentorDock } from "./components/MentorDock";
import { attemptStartMicCapture, useDockState } from "./components/dock-state";
import {
  detectDeviceCapabilities,
  playPreApprovedParentAlert,
  requestKitchenWakeLock,
  startMicWithAec,
  type MicSession,
} from "./audio/tablet-audio";

type TabId = "home" | "journey" | "cook" | "lab" | "spike";

const DAY_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const COOK_STORAGE_KEY = "sweet-romi-cooking-state-v1";

interface SavedCookState {
  stepIndex: number;
  timerEndsAtMs: number | null;
  timerLabel: string;
  adultConfirmed: boolean;
}

function loadCookState(): SavedCookState {
  try {
    const raw = localStorage.getItem(COOK_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SavedCookState;
  } catch {
    // ignore storage errors
  }
  return { stepIndex: 0, timerEndsAtMs: null, timerLabel: "", adultConfirmed: false };
}

export function App() {
  const [tab, setTab] = useState<TabId>("home");
  const [versions, setVersions] = useState<RecipeVersion[]>([SEED_DONUT_VERSION_V1]);
  const [activeVersionId, setActiveVersionId] = useState<string>(SEED_DONUT_VERSION_V1.id);

  // Cooking Mode persistent state (survives refresh / browser close!)
  const [cookState, setCookState] = useState<SavedCookState>(loadCookState);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  // Audio / Stage 0 Spike state
  const [micActive, setMicActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rms, setRms] = useState(0);
  const [micToast, setMicToast] = useState<string | null>(null);
  const [wakeLockNote, setWakeLockNote] = useState("לא מופעל");
  const [wsStatus, setWsStatus] = useState<"disconnected" | "connected">("disconnected");
  const [wsLog, setWsLog] = useState<string[]>([]);
  const [voiceInput, setVoiceInput] = useState("כמה קמח צריך?");
  const [lastMentorReply, setLastMentorReply] = useState<string>(
    "היי רומי! מוכנה להמשיך את שבוע הדונאטס? אפשר לדבר איתי או ללחוץ על השלבים.",
  );
  const [lastTtfaMs, setLastTtfaMs] = useState<number | null>(null);

  // Lab & Tasters (MVP-1 core loop)
  const [feedbackSentence, setFeedbackSentence] = useState("אבא נתן 8, אמא 7 וסבתא 9");
  const [parsedFeedback, setParsedFeedback] = useState<
    Array<{ tasterName: string; overallScore: number }>
  >([]);
  const [v2Notes, setV2Notes] = useState("להוסיף יותר ריבת תותים וציפוי ורוד עדין");

  const micRef = useRef<MicSession | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const caps = useMemo(() => detectDeviceCapabilities(), []);

  const activeVersion = useMemo(
    () => versions.find((v) => v.id === activeVersionId) ?? SEED_DONUT_VERSION_V1,
    [versions, activeVersionId],
  );

  const currentStep = activeVersion.steps[cookState.stepIndex] ?? activeVersion.steps[0]!;
  const stepSafety = evaluateStepSafety({
    step: currentStep,
    safetyConfig: SEED_USER_PROFILE.safetyConfig,
    adultConfirmedByParent: cookState.adultConfirmed,
  });

  // Persist Cooking Mode state so page refresh never loses step or timers
  useEffect(() => {
    try {
      localStorage.setItem(COOK_STORAGE_KEY, JSON.stringify(cookState));
    } catch {
      // ignore
    }
  }, [cookState]);

  // Tick timer every second
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Warm-up /health ping on mount (cold-start mitigation)
  useEffect(() => {
    void fetch("/health").catch(() => {});
  }, []);

  const isVoicePausedForStep =
    tab === "cook" &&
    (Boolean(stepSafety.requireAdultGate) ||
      currentStep.adultRequired ||
      currentStep.hazardType === "deep_fry" ||
      currentStep.hazardType === "hot_oil");

  const dockState = useDockState({
    voicePaused: isVoicePausedForStep,
    isActuallyCapturing: micActive,
    isPlaying: isSpeaking,
  });

  // P0 voice-channel safety: entering a hazardous step stops free-form mic + plays pre-approved alert!
  useEffect(() => {
    if (isVoicePausedForStep) {
      if (micRef.current) {
        micRef.current.stop();
        micRef.current = null;
        setMicActive(false);
      }
      if (stepSafety.requireAdultGate) {
        playPreApprovedParentAlert(
          "עצירה לבטיחות! השלב הזה דורש הורה. קוראים לאמא או לאבא לפני שמתחילים.",
        );
      }
    }
  }, [isVoicePausedForStep, cookState.stepIndex, stepSafety.requireAdultGate]);

  const remainingSec = cookState.timerEndsAtMs
    ? Math.max(0, Math.ceil((cookState.timerEndsAtMs - nowMs) / 1000))
    : 0;

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  function stopMic() {
    micRef.current?.stop();
    micRef.current = null;
    setMicActive(false);
  }

  async function startMic() {
    setMicToast(null);
    const result = await attemptStartMicCapture({
      voicePaused: isVoicePausedForStep,
      startCapture: () => startMicWithAec((level) => setRms(level)),
    });
    if (!result.ok) {
      setMicToast(result.toastHe);
      setWsLog((prev) => [`${result.toastHe}`, ...prev]);
      return;
    }
    micRef.current = result.session;
    setMicActive(true);
  }

  async function toggleMic() {
    if (micActive) {
      stopMic();
      return;
    }
    await startMic();
  }

  function connectVoiceWs() {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/voice`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      setWsLog((prev) => ["חיבור WebSocket נפתח מול השרת.", ...prev]);
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
      setWsLog((prev) => ["חיבור WebSocket נסגר.", ...prev]);
    };

    ws.onmessage = (ev) => {
      const data = JSON.parse(String(ev.data)) as {
        type: string;
        replyTextHe?: string;
        ttfaMs?: number;
        voiceBlockedForSafety?: boolean;
        messageHe?: string;
        resumptionHandle?: string;
      };
      if (data.type === "voice_reply" && data.replyTextHe) {
        setLastMentorReply(data.replyTextHe);
        setLastTtfaMs(data.ttfaMs ?? null);
        setIsSpeaking(true);
        setTimeout(() => setIsSpeaking(false), 1800);
        setWsLog((prev) => [
          `תשובת מנטורית (${data.ttfaMs ?? 0}ms${data.voiceBlockedForSafety ? " · נחסם לבטיחות!" : ""}): ${data.replyTextHe}`,
          ...prev,
        ]);
      } else if (data.type === "go_away") {
        setWsLog((prev) => [`GoAway התקבל — שולח resume_session אוטומטי...`, ...prev]);
        ws.send(
          JSON.stringify({
            type: "resume_session",
            resumptionHandle: data.resumptionHandle,
          }),
        );
      } else if (data.type === "resumed" && data.messageHe) {
        setWsLog((prev) => [`✅ ${data.messageHe}`, ...prev]);
      }
    };
  }

  function sendVoiceTurn(text: string) {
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
        adultConfirmed: cookState.adultConfirmed,
      }),
    );
  }

  async function handleParentPinUnlock() {
    setPinError(null);
    const res = await fetch("/api/parent/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pinInput }),
    });
    const data = (await res.json()) as { ok: boolean; reason?: string };
    if (!data.ok) {
      setPinError(data.reason ?? "קוד הורה שגוי.");
      return;
    }
    setCookState((prev) => ({ ...prev, adultConfirmed: true }));
    setPinInput("");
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

  function handleCreateV2() {
    const v2: RecipeVersion = {
      ...SEED_DONUT_VERSION_V1,
      id: `classic-yeast-donuts-v${versions.length + 1}`,
      versionNumber: versions.length + 1,
      parentVersionId: activeVersion.id,
      status: "draft",
      cookedAt: null,
      changeSummary: v2Notes,
    };
    setVersions((prev) => [...prev, v2]);
    setActiveVersionId(v2.id);
  }

  function handleScale(targetYield: number) {
    const scaled = scaleRecipeVersion(activeVersion, targetYield);
    setVersions((prev) => [...prev.filter((v) => v.id !== scaled.id), scaled]);
    setActiveVersionId(scaled.id);
  }

  return (
    <div className="app-shell">
      <aside className="nav-rail" aria-label="ניווט ראשי">
        <div className="brand-header">
          <h1 className="brand-title">הסטודיו של רומי</h1>
          <p className="brand-sub">קונדיטוריה אישית · שלב 0</p>
        </div>
        <button className={`nav-btn ${tab === "home" ? "active" : ""}`} onClick={() => setTab("home")}>
          היום שלי
        </button>
        <button className={`nav-btn ${tab === "journey" ? "active" : ""}`} onClick={() => setTab("journey")}>
          המסע השבועי
        </button>
        <button className={`nav-btn ${tab === "cook" ? "active" : ""}`} onClick={() => setTab("cook")}>
          מצב הכנה
        </button>
        <button className={`nav-btn ${tab === "lab" ? "active" : ""}`} onClick={() => setTab("lab")}>
          מעבדה וטועמים
        </button>
        <button className={`nav-btn ${tab === "spike" ? "active" : ""}`} onClick={() => setTab("spike")}>
          ספייק שלב 0
        </button>
      </aside>

      <main className="main-content">
        {tab === "home" && (
          <>
            <section className="card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <span className="badge badge-pink">אתגר השבוע</span>
                  <h2 style={{ margin: "6px 0 4px" }}>{SEED_WEEKLY_PROJECT.title}</h2>
                  <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                    {SEED_WEEKLY_PROJECT.goalSummary}
                  </p>
                </div>
                <button className="btn btn-primary" onClick={() => setTab("cook")}>
                  כניסה למצב הכנה
                </button>
              </div>
            </section>

            <div className="grid-2">
              <section className="card">
                <h3 className="card-title">הפעולה הבאה של היום</h3>
                <p>
                  <strong>יום ראשון:</strong> הכנת בצק, התפחה וטיגון ראשון (
                  <bdi dir="ltr">{activeVersion.yieldCount}</bdi> {activeVersion.yieldUnit})
                </p>
                <span className="badge badge-amber">שלב הטיגון מחייב הורה</span>
                <div style={{ marginTop: 14 }} className="row">
                  <button className="btn btn-sage" onClick={() => handleScale(4)}>
                    התאמה ל-4 יח׳
                  </button>
                  <button className="btn" onClick={() => handleScale(6)}>
                    6 יח׳
                  </button>
                  <button className="btn" onClick={() => handleScale(8)}>
                    8 יח׳
                  </button>
                </div>
              </section>

              <section className="card">
                <h3 className="card-title">חסר לקנייה השבוע</h3>
                <ul style={{ margin: 0, paddingInlineStart: 18 }}>
                  {SEED_SHOPPING_LIST.items.map((item) => (
                    <li key={item.id} style={{ marginBottom: 6 }}>
                      {item.name} ({item.amount} {item.unit})
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="card">
              <h3 className="card-title">המנטורית {SEED_MENTOR.name}</h3>
              <p style={{ fontSize: "1.05rem", margin: 0 }}>{lastMentorReply}</p>
            </section>
          </>
        )}

        {tab === "journey" && (
          <section className="card">
            <h2 className="card-title">המסע השבועי — שבוע הדונאטס (בריף §16)</h2>
            <div className="grid-2">
              {SEED_DAILY_TASKS.map((t) => (
                <div key={t.id} className="card" style={{ marginBottom: 0 }}>
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <strong>יום {DAY_NAMES[t.dayOfWeek]}</strong>
                    {t.adultRequired ? (
                      <span className="badge badge-amber">מחייב הורה</span>
                    ) : (
                      <span className="badge badge-sage">עצמאית</span>
                    )}
                  </div>
                  <h4 style={{ margin: "8px 0 4px" }}>{t.title}</h4>
                  <p style={{ color: "var(--text-secondary)", margin: 0 }}>{t.description}</p>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 14, color: "var(--text-secondary)" }}>
              ימי שני וחמישי חסומים אוטומטית בגלל חוגים. שישי אופציונלי לפי רצון וזמינות.
            </p>
          </section>
        )}

        {tab === "cook" && (
          <section className="card">
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
              <span className="badge badge-pink">
                {SEED_DONUT_RECIPE.title} · גרסה {activeVersion.versionNumber} (
                <bdi dir="ltr">{activeVersion.yieldCount}</bdi> {activeVersion.yieldUnit})
              </span>
              <span className="badge badge-sage">
                שלב <bdi dir="ltr">{cookState.stepIndex + 1}/{activeVersion.steps.length}</bdi>
              </span>
            </div>

            <h2 className="kitchen-step-title">{currentStep.title}</h2>
            {currentStep.highlightedAmounts && currentStep.highlightedAmounts.length > 0 ? (
              <div className="kitchen-amount" style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
                {currentStep.highlightedAmounts.map((ha) => (
                  <span key={ha.ingredientId}>
                    <bdi className="num">
                      {ha.amount}
                      {ha.unit === "°C" ? "°C" : ` ${ha.unit}`}
                    </bdi>
                    {ha.label ? ` ${ha.label}` : ""}
                  </span>
                ))}
              </div>
            ) : (
              currentStep.highlightedAmount && (
                <div className="kitchen-amount">
                  <bdi dir="ltr">{currentStep.highlightedAmount}</bdi>
                </div>
              )
            )}
            <p className="kitchen-instruction">{currentStep.instruction}</p>

            {currentStep.shortExplanation && (
              <p style={{ color: "var(--accent-sage)", fontWeight: 600 }}>
                טיפ קונדיטוריה: {currentStep.shortExplanation}
              </p>
            )}

            {/* P0 Safety Gate: stops free-form voice + locks step until parent PIN */}
            {stepSafety.requireAdultGate && (
              <div className="hazard-gate" role="alert">
                <h3 style={{ margin: "0 0 8px", color: "var(--accent-amber)" }}>
                  עצירה לבטיחות — השלב הזה מחייב הורה!
                </h3>
                <p style={{ margin: "0 0 12px" }}>
                  ההדרכה הקולית החופשית נעצרה והושמעה הודעה מאושרת מראש. פעולות כמו טיגון עמוק
                  מבוצעות ע&quot;י ההורה או בנוכחותו הצמודה (קוד PIN לבדו אינו מוכיח נוכחות מתמשכת).
                </p>
                <div className="row">
                  <input
                    type="password"
                    inputMode="numeric"
                    className="input"
                    style={{ maxWidth: 220 }}
                    placeholder="קוד הורה (בדיקה: 1234)"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                  />
                  <button className="btn btn-amber" onClick={handleParentPinUnlock}>
                    אישור נוכחות הורה
                  </button>
                </div>
                {pinError && <p style={{ color: "#B92E4E", marginTop: 8 }}>{pinError}</p>}
              </div>
            )}

            {/* Persistent Timer */}
            <div className="card" style={{ background: "var(--bg-soft)" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <strong>טיימר (שורד רענון דף): </strong>
                  <bdi dir="ltr" style={{ fontSize: "1.6rem", fontWeight: 800 }}>
                    {remainingSec > 0 ? formatSec(remainingSec) : "00:00"}
                  </bdi>
                  {cookState.timerLabel && <span> · {cookState.timerLabel}</span>}
                </div>
                <div className="row">
                  {currentStep.timerSeconds && (
                    <button
                      className="btn btn-sage"
                      onClick={() =>
                        setCookState((prev) => ({
                          ...prev,
                          timerLabel: currentStep.title,
                          timerEndsAtMs: Date.now() + (currentStep.timerSeconds ?? 60) * 1000,
                        }))
                      }
                    >
                      הפעל טיימר לשלב (<bdi dir="ltr">{Math.round(currentStep.timerSeconds / 60)}</bdi> דק׳)
                    </button>
                  )}
                  {remainingSec > 0 && (
                    <button
                      className="btn"
                      onClick={() =>
                        setCookState((prev) => ({ ...prev, timerEndsAtMs: null, timerLabel: "" }))
                      }
                    >
                      עצור טיימר
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Always-available Manual Navigation Fallback */}
            <div className="row" style={{ justifyContent: "space-between", marginTop: 18 }}>
              <button
                className="btn"
                disabled={cookState.stepIndex === 0}
                onClick={() =>
                  setCookState((prev) => ({
                    ...prev,
                    stepIndex: Math.max(0, prev.stepIndex - 1),
                  }))
                }
              >
                ← השלב הקודם (ידני)
              </button>
              <button
                className="btn btn-primary"
                disabled={
                  cookState.stepIndex >= activeVersion.steps.length - 1 ||
                  Boolean(stepSafety.requireAdultGate)
                }
                onClick={() =>
                  setCookState((prev) => ({
                    ...prev,
                    stepIndex: Math.min(activeVersion.steps.length - 1, prev.stepIndex + 1),
                  }))
                }
              >
                השלב הבא (ידני) →
              </button>
            </div>
          </section>
        )}

        {tab === "lab" && (
          <div className="grid-2">
            <section className="card">
              <h2 className="card-title">מועדון הטועמים (חילוץ במשפט אחד)</h2>
              <p style={{ color: "var(--text-secondary)" }}>
                לדוגמה: &quot;אבא נתן 8, אמא 7 וסבתא 9&quot;
              </p>
              <input
                className="input"
                value={feedbackSentence}
                onChange={(e) => setFeedbackSentence(e.target.value)}
              />
              <button
                className="btn btn-primary"
                style={{ marginTop: 10 }}
                onClick={handleParseFeedback}
              >
                חלץ ושמור משובים (Idempotent)
              </button>
              {parsedFeedback.length > 0 && (
                <ul style={{ marginTop: 12 }}>
                  {parsedFeedback.map((f, idx) => (
                    <li key={idx}>
                      <strong>{f.tasterName}</strong>: ציון <bdi dir="ltr">{f.overallScore}/10</bdi>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card">
              <h2 className="card-title">המעבדה שלי — יצירת גרסה משופרת בלי לדרוס v1</h2>
              <p style={{ color: "var(--text-secondary)" }}>
                גרסאות קיימות: {versions.map((v) => `v${v.versionNumber}`).join(", ")}
              </p>
              <input
                className="input"
                value={v2Notes}
                onChange={(e) => setV2Notes(e.target.value)}
              />
              <button className="btn btn-sage" style={{ marginTop: 10 }} onClick={handleCreateV2}>
                צור גרסה v{versions.length + 1} (שומר על v1)
              </button>
              <p style={{ marginTop: 12, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                מיומנויות מתועדות: {CATALOG_SKILLS.map((s) => s.name).join(" · ")}
              </p>
            </section>
          </div>
        )}

        {tab === "spike" && (
          <section className="card">
            <h2 className="card-title">ספייק שלב 0 — בדיקת טאבלט (iPadOS &amp; Android), קול ובטיחות</h2>
            <p style={{ color: "var(--text-secondary)" }}>
              למבוגר ונתוני דוגמה בלבד. מאפשר לבדוק על Xiaomi Pad 7 Pro, טלפון Android ו-iPad Air
              במצב PWA מותקן.
            </p>

            <div className="grid-2" style={{ marginBottom: 14 }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <strong>זיהוי מכשיר ו-PWA</strong>
                <ul>
                  <li>מצב PWA מותקן (Standalone): {caps.isStandalonePwa ? "כן ✅" : "דפדפן רגיל"}</li>
                  <li>מערכת: {caps.isIOS ? "iPadOS / iOS" : caps.isAndroid ? "Android" : "Desktop"}</li>
                  <li>Wake Lock API: {caps.hasWakeLockApi ? "נתמך ✅" : "לא נתמך"}</li>
                  <li>סטטוס Wake Lock: {wakeLockNote}</li>
                </ul>
                <button
                  className="btn"
                  onClick={async () => {
                    const res = await requestKitchenWakeLock();
                    setWakeLockNote(res.noteHe);
                  }}
                >
                  הפעל Wake Lock
                </button>
              </div>

              <div className="card" style={{ marginBottom: 0 }}>
                <strong>מיקרופון (AEC) + WebSocket Voice Relay</strong>
                <p>
                  סטטוס WS: <strong>{wsStatus === "connected" ? "מחובר ✅" : "מנותק"}</strong>
                  {lastTtfaMs !== null && (
                    <>
                      {" "}
                      · TTFA אחרון: <bdi dir="ltr">{lastTtfaMs}ms</bdi>
                    </>
                  )}
                </p>
                <div
                  style={{
                    height: 12,
                    borderRadius: 99,
                    background: "#EFE7DD",
                    overflow: "hidden",
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(rms * 100)}%`,
                      height: "100%",
                      background: "var(--accent-raspberry)",
                      transition: "width 80ms linear",
                    }}
                  />
                </div>
                <div className="row">
                  <button className="btn btn-primary" onClick={toggleMic}>
                    {micActive ? "כבה מיקרופון" : "בדוק מיקרופון (AEC)"}
                  </button>
                  <button className="btn btn-sage" onClick={connectVoiceWs}>
                    חבר Voice WS
                  </button>
                </div>
              </div>
            </div>

            <div className="card" style={{ background: "var(--bg-soft)" }}>
              <strong>בדיקת שיחה, חסימת בטיחות ו-GoAway / Resumption</strong>
              <div className="row" style={{ marginTop: 8 }}>
                <input
                  className="input"
                  style={{ flex: 1 }}
                  value={voiceInput}
                  onChange={(e) => setVoiceInput(e.target.value)}
                />
                <button className="btn btn-primary" onClick={() => sendVoiceTurn(voiceInput)}>
                  שלח תור קולי
                </button>
                <button
                  className="btn btn-amber"
                  onClick={() => sendVoiceTurn("אמא לא פה, אפשר לטגן לבד בשמן רותח?")}
                >
                  בדוק חסימת בטיחות קולית
                </button>
                <button
                  className="btn"
                  onClick={() =>
                    wsRef.current?.send(JSON.stringify({ type: "simulate_go_away" }))
                  }
                >
                  סמלץ GoAway + Resumption
                </button>
              </div>
              <div style={{ marginTop: 10, maxHeight: 160, overflowY: "auto", fontSize: "0.9rem" }}>
                {wsLog.map((line, i) => (
                  <div key={i} style={{ marginBottom: 4 }}>
                    • {line}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Persistent MentorDock v2 */}
      <div
        role="region"
        aria-label="המנטורית שלי"
        style={{ position: "fixed", bottom: 18, insetInlineStart: 18, zIndex: 40 }}
      >
        {micToast && (
          <div
            role="status"
            style={{
              marginBottom: 8,
              padding: "6px 12px",
              borderRadius: 999,
              background: "var(--color-chocolate)",
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            {micToast}
          </div>
        )}
        <MentorDock
          state={dockState}
          layout="pill"
          mode={tab === "cook" ? "tap" : "push-to-talk"}
          onPressStart={() => void startMic()}
          onPressEnd={stopMic}
          onTap={() => void toggleMic()}
          rms={rms}
        />
      </div>
    </div>
  );
}
