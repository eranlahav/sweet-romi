import { z } from "zod";

/**
 * All 23 domain entities from docs/product-brief.md §18 + safety/idempotency records.
 * Notice: No birthDate stored (ageGroup only) and NO PIN hash in client-readable profile.
 */

export const DayOfWeekSchema = z.number().int().min(0).max(6); // 0=Sunday .. 6=Saturday

export const TimeWindowSchema = z.object({
  start: z.string().regex(/^\d{2}:\d{2}$/), // e.g. "14:00"
  end: z.string().regex(/^\d{2}:\d{2}$/), // e.g. "20:00"
});

export const ParentalSafetyConfigSchema = z.object({
  allergies: z.array(z.string().min(1)).default([]),
  allowedHoursByDay: z.record(z.string(), TimeWindowSchema),
  requireAdultForHazardTypes: z
    .array(z.enum(["deep_fry", "hot_oil", "hot_sugar", "hot_oven", "sharp_knife", "stand_mixer"]))
    .default(["deep_fry", "hot_oil", "hot_sugar", "hot_oven"]),
  maxVoiceMinutesPerDay: z.number().int().min(10).max(240).default(120),
  maxVoiceHoursPerMonth: z.number().int().min(1).max(60).default(25),
  aiVoicePaused: z.boolean().default(false),
});

export const UserProfileSchema = z.object({
  id: z.string(),
  displayName: z.string().min(1),
  ageGroup: z.enum(["8-10", "11-13", "14-16"]),
  preferredTheme: z.enum(["cream-raspberry", "warm-cocoa"]).default("cream-raspberry"),
  safetyConfig: ParentalSafetyConfigSchema,
});

export const HouseholdSchema = z.object({
  id: z.string(),
  name: z.string(),
  ownerUid: z.string(),
  createdAt: z.string(),
});

export const MentorProfileSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  avatarStyle: z.enum(["pastry-chef-2d"]).default("pastry-chef-2d"),
  proactiveLearningLevel: z.enum(["low", "medium", "high"]).default("medium"),
  voiceId: z.string().optional(),
});

export const AvailabilitySchema = z.object({
  dayOfWeek: DayOfWeekSchema,
  isBlockedByActivity: z.boolean().default(false),
  activityLabel: z.string().optional(), // e.g. "חוג"
  windows: z.array(TimeWindowSchema).default([]),
});

export const HazardTypeSchema = z.enum([
  "none",
  "deep_fry",
  "hot_oil",
  "hot_sugar",
  "hot_oven",
  "sharp_knife",
  "stand_mixer",
]);

export const IngredientSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  amount: z.number().positive(),
  unit: z.string().min(1), // גרם, מ״ל, יח׳, כפית
  scalingBehavior: z.enum(["linear", "yeast", "egg", "baking_powder", "fixed"]).default("linear"),
  allergens: z.array(z.string()).default([]),
});

export const HighlightedAmountSchema = z.object({
  ingredientId: z.string().min(1),
  amount: z.number().positive(),
  unit: z.string().min(1),
  label: z.string().min(1).optional(),
});

export const RecipeStepSchema = z.object({
  id: z.string(),
  order: z.number().int().min(1),
  kicker: z.string().min(1).optional(),
  title: z.string().min(1),
  instruction: z.string().min(1),
  highlightedAmount: z.string().optional(), // legacy fallback string
  highlightedAmounts: z.array(HighlightedAmountSchema).optional(),
  activeMinutes: z.number().int().min(0).default(5),
  passiveMinutes: z.number().int().min(0).default(0),
  timerSeconds: z.number().int().min(0).optional(),
  adultRequired: z.boolean().default(false),
  hazardType: HazardTypeSchema.default("none"),
  safetyNote: z.string().optional(),
  skillId: z.string().optional(),
  shortExplanation: z.string().optional(),
});

export const RecipeSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  source: z.string().min(1),
  trustTier: z.enum(["verified", "experimental"]).default("verified"),
  currentVersionId: z.string(),
  skillIds: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
});

export const RecipeVersionSchema = z.object({
  id: z.string(),
  recipeId: z.string(),
  versionNumber: z.number().int().min(1),
  parentVersionId: z.string().nullable().default(null),
  status: z.enum(["draft", "locked"]),
  cookedAt: z.string().nullable().default(null),
  yieldCount: z.number().int().min(1).max(24).default(6),
  yieldUnit: z.string().default("יחידות"),
  changeSummary: z.string().optional(),
  ingredients: z.array(IngredientSchema),
  requiredEquipment: z.array(z.string()).default([]),
  steps: z.array(RecipeStepSchema),
  safetySummary: z.array(z.string()).default([]),
});

export const DailyTaskSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  dayOfWeek: DayOfWeekSchema,
  title: z.string().min(1),
  description: z.string(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  activeMinutes: z.number().int().min(0),
  passiveMinutes: z.number().int().min(0).default(0),
  dependsOnTaskIds: z.array(z.string()).default([]),
  adultRequired: z.boolean().default(false),
  status: z.enum(["pending", "in_progress", "done", "skipped"]).default("pending"),
  recipeVersionId: z.string().optional(),
});

export const WeeklyProjectSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  weekStartIso: z.string(),
  recipeId: z.string(),
  status: z.enum(["planning", "active", "completed"]).default("active"),
  goalSummary: z.string(),
  weeklySummary: z.string().optional(),
});

export const PantryItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  category: z.string(),
  quantity: z.number().nonnegative().optional(),
  unit: z.string().optional(),
  available: z.boolean(),
  updatedAt: z.string(),
});

export const EquipmentSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  available: z.boolean(),
});

export const ShoppingItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  amount: z.number().positive().optional(),
  unit: z.string().optional(),
  checked: z.boolean().default(false),
  approvedByParent: z.boolean().default(false),
});

export const ShoppingListSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  status: z.enum(["open", "completed"]).default("open"),
  items: z.array(ShoppingItemSchema).default([]),
});

export const TimerSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  durationSec: z.number().int().positive(),
  endsAtMs: z.number().int().positive(),
  status: z.enum(["running", "paused", "completed", "cancelled"]),
});

export const CookingSessionSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  recipeId: z.string(),
  recipeVersionId: z.string(),
  currentStepIndex: z.number().int().min(0),
  state: z.enum(["active", "paused", "awaiting_parent", "completed"]),
  adultConfirmedByParentAt: z.string().nullable().default(null),
  resumptionHandle: z.string().nullable().default(null),
  timers: z.array(TimerSchema).default([]),
  updatedAt: z.string(),
});

export const ExperimentSchema = z.object({
  id: z.string(),
  recipeId: z.string(),
  recipeVersionId: z.string(),
  changeMade: z.string(),
  hypothesis: z.string().optional(),
  outcomeNotes: z.string(),
  conclusions: z.string().optional(),
  mediaIds: z.array(z.string()).default([]),
  createdAt: z.string(),
});

export const TasterSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  relation: z.string(),
  preferences: z.array(z.string()).default([]),
});

export const FeedbackSchema = z.object({
  id: z.string(),
  tasterId: z.string(),
  tasterName: z.string(),
  experimentId: z.string(),
  recipeVersionId: z.string(),
  overallScore: z.number().min(1).max(10),
  liked: z.string().optional(),
  improve: z.string().optional(),
  createdAt: z.string(),
});

export const SkillSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  category: z.string(),
  shortExplanation: z.string(),
  extendedExplanation: z.string(),
});

export const SkillProgressSchema = z.object({
  skillId: z.string(),
  level: z.enum(["not_started", "introduced", "practiced", "independent"]),
  lastPracticedAt: z.string().optional(),
});

export const MediaSchema = z.object({
  id: z.string(),
  gcsPath: z.string(),
  entityType: z.enum(["experiment", "step", "recipe"]),
  entityId: z.string(),
  caption: z.string().optional(),
  createdAt: z.string(),
});

export const ConversationSchema = z.object({
  id: z.string(),
  mode: z.enum(["planning", "cooking", "general"]),
  summary: z.string(),
  updatedAt: z.string(),
});

export const IdempotencyKeySchema = z.object({
  key: z.string().min(8),
  toolName: z.string(),
  createdAt: z.string(),
  expiresAt: z.string(),
});

export type ParentalSafetyConfig = z.infer<typeof ParentalSafetyConfigSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type Household = z.infer<typeof HouseholdSchema>;
export type MentorProfile = z.infer<typeof MentorProfileSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;
export type Ingredient = z.infer<typeof IngredientSchema>;
export type HighlightedAmount = z.infer<typeof HighlightedAmountSchema>;
export type RecipeStep = z.infer<typeof RecipeStepSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;
export type RecipeVersion = z.infer<typeof RecipeVersionSchema>;
export type DailyTask = z.infer<typeof DailyTaskSchema>;
export type WeeklyProject = z.infer<typeof WeeklyProjectSchema>;
export type PantryItem = z.infer<typeof PantryItemSchema>;
export type Equipment = z.infer<typeof EquipmentSchema>;
export type ShoppingItem = z.infer<typeof ShoppingItemSchema>;
export type ShoppingList = z.infer<typeof ShoppingListSchema>;
export type Timer = z.infer<typeof TimerSchema>;
export type CookingSession = z.infer<typeof CookingSessionSchema>;
export type Experiment = z.infer<typeof ExperimentSchema>;
export type Taster = z.infer<typeof TasterSchema>;
export type Feedback = z.infer<typeof FeedbackSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type SkillProgress = z.infer<typeof SkillProgressSchema>;
export type Media = z.infer<typeof MediaSchema>;
export type Conversation = z.infer<typeof ConversationSchema>;
