import { z } from "zod";
import { DayOfWeekSchema, HazardTypeSchema } from "../schema/entities.js";

/**
 * All 15 Zod-validated AI tool schemas from docs/product-brief.md §19.
 * Every state-mutating tool carries a mandatory `idempotencyKey`.
 */

const WithIdempotency = {
  idempotencyKey: z.string().min(8),
};

export const ToolSchemas = {
  createWeeklyProject: z.object({
    ...WithIdempotency,
    title: z.string().min(1),
    recipeId: z.string().min(1),
    goalSummary: z.string().min(1),
    tasks: z.array(
      z.object({
        dayOfWeek: DayOfWeekSchema,
        title: z.string().min(1),
        description: z.string(),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        activeMinutes: z.number().int().min(5),
        passiveMinutes: z.number().int().min(0).default(0),
        adultRequired: z.boolean().default(false),
      }),
    ),
  }),

  updateWeeklyPlan: z.object({
    ...WithIdempotency,
    projectId: z.string().min(1),
    taskId: z.string().min(1),
    newDayOfWeek: DayOfWeekSchema,
    newStartTime: z.string().regex(/^\d{2}:\d{2}$/),
    reason: z.string().min(1),
  }),

  createRecipe: z.object({
    ...WithIdempotency,
    title: z.string().min(1),
    source: z.string().min(1),
    trustTier: z.enum(["verified", "experimental"]).default("verified"),
    yieldCount: z.number().int().min(4).max(8).default(6),
  }),

  scaleRecipe: z.object({
    ...WithIdempotency,
    recipeVersionId: z.string().min(1),
    targetYield: z.number().int().min(4).max(8),
  }),

  createRecipeVersion: z.object({
    ...WithIdempotency,
    recipeId: z.string().min(1),
    parentVersionId: z.string().min(1),
    changeSummary: z.string().min(1),
  }),

  addShoppingItem: z.object({
    ...WithIdempotency,
    listId: z.string().min(1),
    name: z.string().min(1),
    amount: z.number().positive().optional(),
    unit: z.string().optional(),
  }),

  updatePantryItem: z.object({
    ...WithIdempotency,
    itemId: z.string().min(1),
    available: z.boolean(),
    quantity: z.number().nonnegative().optional(),
  }),

  startCookingSession: z.object({
    ...WithIdempotency,
    projectId: z.string().min(1),
    recipeId: z.string().min(1),
    recipeVersionId: z.string().min(1),
  }),

  completeRecipeStep: z.object({
    ...WithIdempotency,
    sessionId: z.string().min(1),
    stepIndex: z.number().int().min(0),
    confirmedByRomi: z.literal(true),
  }),

  startTimer: z.object({
    ...WithIdempotency,
    sessionId: z.string().min(1),
    label: z.string().min(1),
    durationSec: z.number().int().positive(),
  }),

  stopTimer: z.object({
    ...WithIdempotency,
    sessionId: z.string().min(1),
    timerId: z.string().min(1),
  }),

  saveExperiment: z.object({
    ...WithIdempotency,
    recipeId: z.string().min(1),
    recipeVersionId: z.string().min(1),
    changeMade: z.string().min(1),
    outcomeNotes: z.string().min(1),
    conclusions: z.string().optional(),
  }),

  recordFeedback: z.object({
    ...WithIdempotency,
    experimentId: z.string().min(1),
    recipeVersionId: z.string().min(1),
    entries: z
      .array(
        z.object({
          tasterName: z.string().min(1),
          overallScore: z.number().min(1).max(10),
          liked: z.string().optional(),
          improve: z.string().optional(),
        }),
      )
      .min(1),
  }),

  updateSkillProgress: z.object({
    ...WithIdempotency,
    skillId: z.string().min(1),
    level: z.enum(["introduced", "practiced", "independent"]),
  }),

  updateCurrentScreen: z.object({
    sessionId: z.string().min(1),
    stepIndex: z.number().int().min(0),
    highlightedAmount: z.string().optional(),
    hazardType: HazardTypeSchema.optional(),
  }),
} as const;

export type ToolName = keyof typeof ToolSchemas;
