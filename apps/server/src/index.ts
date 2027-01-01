import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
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
import { createParentPinSecret, verifyParentPin } from "./auth/pin-guard.js";
import { checkVoiceUsageLimit } from "./billing/usage-guard.js";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });
await app.register(websocket);

const aiProvider = new MockAIProvider();

// Local dev-only in-memory state (replaced by Firestore Admin SDK in Sprint 1)
let parentSecret = createParentPinSecret(process.env.DEV_PARENT_PIN ?? "1234");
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
  provider: aiProvider.id,
  modelId: aiProvider.modelId,
  region: aiProvider.region,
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

// Stage 0 WebSocket Voice Relay (supports TTFA, GoAway/Resumption simulation, & hazard voice pause)
app.get("/ws/voice", { websocket: true }, (socket) => {
  const sessionId = `sess-${Date.now()}`;
  socket.send(
    JSON.stringify({
      type: "connected",
      sessionId,
      provider: aiProvider.id,
      modelId: aiProvider.modelId,
      usage: checkVoiceUsageLimit(usageState),
    }),
  );

  socket.on("message", async (raw: Buffer) => {
    try {
      const msg = JSON.parse(raw.toString("utf-8")) as {
        type: string;
        utteranceText?: string;
        stepIndex?: number;
        adultConfirmed?: boolean;
        resumptionHandle?: string;
      };

      if (msg.type === "simulate_go_away") {
        socket.send(
          JSON.stringify({
            type: "go_away",
            timeLeftSec: 30,
            resumptionHandle: `handle-${sessionId}-${Date.now()}`,
            messageHe: "התקבלה התראת GoAway — מתבצע חיבור מחדש שקוף עם Session Resumption.",
          }),
        );
        return;
      }

      if (msg.type === "resume_session") {
        socket.send(
          JSON.stringify({
            type: "resumed",
            resumptionHandle: msg.resumptionHandle ?? `handle-${sessionId}`,
            messageHe: "החיבור חודש בהצלחה ללא אובדן שלב.",
          }),
        );
        return;
      }

      if (msg.type === "voice_turn") {
        const usageCheck = checkVoiceUsageLimit(usageState);
        if (!usageCheck.allowNewSession) {
          socket.send(
            JSON.stringify({
              type: "usage_limit_handoff",
              replyTextHe: usageCheck.gracefulHandoffMessageHe,
            }),
          );
          return;
        }

        const step = SEED_DONUT_VERSION_V1.steps[msg.stepIndex ?? 0];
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

        socket.send(JSON.stringify({ type: "voice_reply", ...turn }));
      }
    } catch {
      socket.send(JSON.stringify({ type: "error", message: "Invalid WS message" }));
    }
  });
});

const port = Number(process.env.PORT ?? 8787);
await app.listen({ port, host: "0.0.0.0" });
