import "dotenv/config";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import fastifyStatic from "@fastify/static";
import { z } from "zod";
import {
  CATALOG_SKILLS,
  evaluateStepSafety,
  parseMultiTasterHebrewFeedback,
  SEED_AVAILABILITY,
  SEED_DAILY_TASKS,
  SEED_DONUT_RECIPE,
  SEED_DONUT_VERSION_V1,
  SEED_EQUIPMENT,
  SEED_MENTOR,
  SEED_PANTRY,
  SEED_SHOPPING_LIST,
  SEED_TASTERS,
  SEED_USER_PROFILE,
  SEED_WEEKLY_PROJECT,
} from "@sweet-romi/shared";
import { MockAIProvider } from "./providers/ai-provider.js";
import {
  DEFAULT_GEMINI_LIVE_MODEL,
  GeminiLiveRelaySession,
} from "./providers/gemini-live-relay.js";
import { createParentPinSecret, verifyParentPin } from "./auth/pin-guard.js";
import { checkVoiceUsageLimit } from "./billing/usage-guard.js";
import {
  isAllowedBrowserOrigin,
  loadServerSecurityConfig,
} from "./config.js";

const serverConfig = loadServerSecurityConfig();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true });
if (serverConfig.parentPinSource === "local-dev-default") {
  app.log.warn(
    "PARENT_PIN is unset; using the local development fallback. Set PARENT_PIN before deploying.",
  );
}
await app.register(cors, {
  delegator: (req, callback) => {
    const allowed = isAllowedBrowserOrigin(
      req.headers.origin,
      serverConfig.corsOrigins,
      req.headers.host,
    );
    callback(null, { origin: allowed });
  },
});
await app.register(websocket);

const vertexProject = (
  process.env.VERTEX_PROJECT ??
  process.env.GOOGLE_CLOUD_PROJECT ??
  ""
).trim();
const vertexLocation = (process.env.VERTEX_LOCATION ?? "us-central1").trim();
const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
const hasGeminiLive = vertexProject.length > 0 || geminiApiKey.length > 0;
const aiProvider = new MockAIProvider();

// Local dev-only in-memory state (replaced by Firestore Admin SDK in Sprint 1)
let parentSecret = createParentPinSecret(serverConfig.parentPin);
const idempotencyStore = new Set<string>();
const usageState = {
  usedMinutesToday: 0,
  usedMinutesThisMonth: 0,
  maxMinutesPerDay: SEED_USER_PROFILE.safetyConfig.maxVoiceMinutesPerDay,
  maxHoursPerMonth: SEED_USER_PROFILE.safetyConfig.maxVoiceHoursPerMonth,
  aiVoicePaused: false,
};

app.get("/health", async () => ({
  status: "ok",
  provider: vertexProject ? "vertex-gemini-live" : hasGeminiLive ? "gemini-live" : aiProvider.id,
  modelId: hasGeminiLive ? DEFAULT_GEMINI_LIVE_MODEL : aiProvider.modelId,
  region: vertexProject ? vertexLocation : process.env.LIVE_REGION ?? aiProvider.region,
  geminiLiveConfigured: hasGeminiLive,
  timestamp: new Date().toISOString(),
}));

app.get("/api/seed", async () => ({
  profile: SEED_USER_PROFILE,
  mentor: SEED_MENTOR,
  availability: SEED_AVAILABILITY,
  equipment: SEED_EQUIPMENT,
  pantry: SEED_PANTRY,
  recipe: SEED_DONUT_RECIPE,
  versionV1: SEED_DONUT_VERSION_V1,
  weeklyProject: SEED_WEEKLY_PROJECT,
  dailyTasks: SEED_DAILY_TASKS,
  shoppingList: SEED_SHOPPING_LIST,
  tasters: SEED_TASTERS,
  catalogSkills: CATALOG_SKILLS,
}));

app.post("/api/parent/verify-pin", async (req, reply) => {
  const body = z.object({ pin: z.string().min(4).max(8) }).safeParse(req.body);
  if (!body.success) {
    return reply.status(400).send({ ok: false, reason: "יש להזין קוד בן 4–8 ספרות." });
  }
  const result = verifyParentPin(body.data.pin, parentSecret);
  parentSecret = result.nextSecret;
  if (!result.ok) {
    return reply.status(403).send({ ok: false, reason: result.reason });
  }
  return { ok: true, parentModeUntilMs: result.parentModeUntilMs };
});

app.post("/api/cooking/check-step", async (req, reply) => {
  const body = z
    .object({
      stepIndex: z.number().int().min(0),
      adultConfirmedByParent: z.boolean().default(false),
    })
    .safeParse(req.body);
  if (!body.success) return reply.status(400).send({ error: "Invalid request" });

  const step = SEED_DONUT_VERSION_V1.steps[body.data.stepIndex];
  if (!step) return reply.status(404).send({ error: "Step not found" });

  const decision = evaluateStepSafety({
    step,
    safetyConfig: SEED_USER_PROFILE.safetyConfig,
    adultConfirmedByParent: body.data.adultConfirmedByParent,
  });

  return {
    step,
    decision,
    pauseFreeFormVoice: Boolean(decision.requireAdultGate),
  };
});

app.post("/api/tools/feedback", async (req, reply) => {
  const body = z
    .object({
      idempotencyKey: z.string().min(8),
      utterance: z.string().min(2),
    })
    .safeParse(req.body);
  if (!body.success) return reply.status(400).send({ error: "Invalid payload" });

  if (idempotencyStore.has(body.data.idempotencyKey)) {
    return { deduplicated: true, entries: [] };
  }
  idempotencyStore.add(body.data.idempotencyKey);
  const entries = parseMultiTasterHebrewFeedback(body.data.utterance);
  return { deduplicated: false, entries };
});

// WebSocket Voice Relay: real Gemini Live API when GEMINI_API_KEY is set, with P0 safety enforcement
app.get(
  "/ws/voice",
  {
    websocket: true,
    preValidation: async (req, reply) => {
      if (
        !isAllowedBrowserOrigin(
          req.headers.origin,
          serverConfig.corsOrigins,
          req.headers.host,
        )
      ) {
        return reply.code(403).send({ error: "Forbidden" });
      }
    },
  },
  (socket, req) => {
    if (
      !isAllowedBrowserOrigin(
        req.headers.origin,
        serverConfig.corsOrigins,
        req.headers.host,
      )
    ) {
      socket.close();
      return;
    }

    const sessionId = `sess-${Date.now()}`;
    let liveSession: GeminiLiveRelaySession | null = null;

    const closeLive = () => {
      liveSession?.close();
      liveSession = null;
    };

    const sendJson = (payload: Record<string, unknown>) => {
      if (socket.readyState === 1) {
        socket.send(JSON.stringify(payload));
      }
    };

    sendJson({
      type: "connected",
      sessionId,
      provider: hasGeminiLive ? "gemini-live" : aiProvider.id,
      modelId: hasGeminiLive ? DEFAULT_GEMINI_LIVE_MODEL : aiProvider.modelId,
      usage: checkVoiceUsageLimit(usageState),
    });

    socket.on("close", () => {
      closeLive();
    });

    socket.on("message", async (raw: Buffer) => {
      try {
        const msg = JSON.parse(raw.toString("utf-8")) as {
          type: string;
          utteranceText?: string;
          text?: string;
          data?: string;
          stepIndex?: number;
          stepTitle?: string;
          stepInstruction?: string;
          recipeTitle?: string;
          yieldCount?: number;
          adultConfirmed?: boolean;
          isHazardousStep?: boolean;
          resumptionHandle?: string;
        };

        // P0 safety check: NEVER allow live voice on hazardous/adultRequired steps (HANDOFF §8.2)
        const step =
          typeof msg.stepIndex === "number"
            ? SEED_DONUT_VERSION_V1.steps[msg.stepIndex]
            : undefined;
        const stepIsHazardous =
          Boolean(msg.isHazardousStep) ||
          Boolean(step?.adultRequired) ||
          Boolean(
            step &&
              step.hazardType !== "none" &&
              SEED_USER_PROFILE.safetyConfig.requireAdultForHazardTypes.includes(
                step.hazardType,
              ),
          );

        if (msg.type === "live_stop") {
          closeLive();
          return;
        }

        if (msg.type === "live_start") {
          if (stepIsHazardous) {
            closeLive();
            sendJson({
              type: "live_blocked_safety",
              messageHe: "ההדרכה הקולית מושהית לבטיחות בשלב הזה. עובדים יחד עם הורה.",
            });
            return;
          }

          const usageCheck = checkVoiceUsageLimit(usageState);
          if (!usageCheck.allowNewSession) {
            sendJson({
              type: "usage_limit_handoff",
              replyTextHe: usageCheck.gracefulHandoffMessageHe,
            });
            return;
          }

          if (!hasGeminiLive) {
            sendJson({
              type: "live_ready",
              modelId: aiProvider.modelId,
              mode: "mock",
            });
            return;
          }

          closeLive();
          const relay = new GeminiLiveRelaySession(
            vertexProject
              ? { vertexProject, vertexLocation }
              : { apiKey: geminiApiKey },
            {
              onReady: (modelId) => sendJson({ type: "live_ready", modelId, mode: "gemini-live" }),
              onAudioChunk: (data, mimeType) =>
                sendJson({ type: "live_audio_out", data, mimeType }),
              onInputTranscript: (text) => sendJson({ type: "live_transcript_in", text }),
              onOutputTranscript: (text) => sendJson({ type: "live_transcript_out", text }),
              onTurnComplete: () => sendJson({ type: "live_turn_complete" }),
              onInterrupted: () => sendJson({ type: "live_interrupted" }),
              onError: (code, messageHe) => sendJson({ type: "live_error", code, messageHe }),
              onClose: () => {
                if (liveSession === relay) liveSession = null;
              },
            },
          );
          liveSession = relay;
          await relay.connect({
            recipeTitle: msg.recipeTitle ?? SEED_DONUT_RECIPE.title,
            yieldCount: msg.yieldCount ?? SEED_DONUT_VERSION_V1.yieldCount,
            stepIndex: msg.stepIndex,
            stepTitle: msg.stepTitle ?? step?.title,
            stepInstruction: msg.stepInstruction ?? step?.instruction,
          });
          return;
        }

        if (msg.type === "live_audio") {
          if (stepIsHazardous) {
            closeLive();
            return;
          }
          if (msg.data && liveSession) {
            liveSession.sendAudioChunk(msg.data);
          }
          return;
        }

        if (msg.type === "live_audio_end") {
          liveSession?.sendAudioStreamEnd();
          return;
        }

        if (msg.type === "live_text") {
          if (stepIsHazardous) {
            closeLive();
            sendJson({
              type: "live_blocked_safety",
              messageHe: "ההדרכה הקולית מושהית לבטיחות בשלב הזה.",
            });
            return;
          }
          if (msg.text && liveSession) {
            liveSession.sendText(msg.text);
          }
          return;
        }

        if (msg.type === "simulate_go_away") {
          sendJson({
            type: "go_away",
            timeLeftSec: 30,
            resumptionHandle: `handle-${sessionId}-${Date.now()}`,
            messageHe: "התקבלה התראת GoAway — מתבצע חיבור מחדש שקוף עם Session Resumption.",
          });
          return;
        }

        if (msg.type === "resume_session") {
          sendJson({
            type: "resumed",
            resumptionHandle: msg.resumptionHandle ?? `handle-${sessionId}`,
            messageHe: "החיבור חודש בהצלחה ללא אובדן שלב.",
          });
          return;
        }

        if (msg.type === "voice_turn") {
          const usageCheck = checkVoiceUsageLimit(usageState);
          if (!usageCheck.allowNewSession) {
            sendJson({
              type: "usage_limit_handoff",
              replyTextHe: usageCheck.gracefulHandoffMessageHe,
            });
            return;
          }

          const safety = step
            ? evaluateStepSafety({
                step,
                safetyConfig: SEED_USER_PROFILE.safetyConfig,
                adultConfirmedByParent: Boolean(msg.adultConfirmed),
              })
            : { allowed: true, requireAdultGate: false };

          const turn = await aiProvider.handleVoiceTurn({
            sessionId,
            utteranceText: msg.utteranceText ?? "",
            currentStepTitle: step?.title,
            adultConfirmed: Boolean(msg.adultConfirmed),
            isHazardousStep: Boolean(safety.requireAdultGate),
          });

          sendJson({ type: "voice_reply", ...turn });
        }
      } catch {
        sendJson({ type: "error", message: "Invalid WS message" });
      }
    });
  });

// Serve built PWA static bundle in production / Cloud Run
const webDistDir =
  process.env.WEB_DIST_DIR ?? resolve(__dirname, "../../web/dist");
if (existsSync(webDistDir)) {
  await app.register(fastifyStatic, {
    root: webDistDir,
    prefix: "/",
  });
  app.setNotFoundHandler((req, reply) => {
    if (req.url.startsWith("/api/") || req.url.startsWith("/ws/")) {
      return reply.status(404).send({ error: "Not found" });
    }
    return reply.sendFile("index.html");
  });
}

const port = Number(process.env.PORT ?? 8787);
await app.listen({ port, host: "0.0.0.0" });
