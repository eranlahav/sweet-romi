import type {
  Availability,
  DailyTask,
  Equipment,
  MentorProfile,
  PantryItem,
  Recipe,
  RecipeVersion,
  ShoppingList,
  Skill,
  Taster,
  UserProfile,
  WeeklyProject,
} from "../schema/entities.js";

/**
 * Canonical global pastry skills catalog (`catalogSkills/{skillId}`).
 */
export const CATALOG_SKILLS: Skill[] = [
  {
    id: "yeast-dough-kneading",
    name: "לישת בצק שמרים",
    category: "בצקי שמרים",
    shortExplanation: "לישה מפתחת גלוטן שכולא את הגזים מהשמרים ונותן לדונאטס אווריריות.",
    extendedExplanation:
      "בזמן הלישה חלבוני הקמח יוצרים רשת אלסטית (גלוטן). עוצרים כשהבצק חלק, רך ומתנתק מדפנות הקערה.",
  },
  {
    id: "proofing-control",
    name: "התפחה מבוקרת",
    category: "בצקי שמרים",
    shortExplanation: "התפחה טובה מכפילה את נפח הבצק; לחיצה עדינה משאירה גומה שחוזרת לאט.",
    extendedExplanation:
      "התפחה קצרה מדי תיתן דונאטס דחוסים, והתפחת יתר תגרום להם לקרוס בטיגון. בודקים לפי מראה ומגע, לא רק לפי שעון.",
  },
  {
    id: "glaze-consistency",
    name: "מרקם גלייז וציפוי",
    category: "ציפויים וקישוט",
    shortExplanation: "גלייז טוב נוזל לאט מהכף ומצפה בשכבה אחידה בלי לנזול לגמרי.",
    extendedExplanation:
      "מוסיפים נוזל כפית אחר כפית לאבקת סוכר מנופה. אם דליל מדי מוסיפים אבקת סוכר; אם סמיך מדי — כמה טיפות חלב או מחית תות.",
  },
];

/**
 * Initial household seed matching docs/product-brief.md §16 (Donut Week) verbatim.
 */
export const SEED_USER_PROFILE: UserProfile = {
  id: "main",
  displayName: "רומי",
  ageGroup: "11-13",
  preferredTheme: "cream-raspberry",
  safetyConfig: {
    allergies: [],
    allowedHoursByDay: {
      "0": { start: "14:00", end: "20:00" }, // ראשון
      "1": { start: "14:00", end: "20:00" }, // שני (חסום בחוג)
      "2": { start: "14:00", end: "20:00" }, // שלישי
      "3": { start: "14:00", end: "20:00" }, // רביעי
      "4": { start: "14:00", end: "20:00" }, // חמישי (חסום בחוג)
      "5": { start: "10:00", end: "16:00" }, // שישי
      "6": { start: "10:00", end: "20:00" }, // שבת
    },
    requireAdultForHazardTypes: ["deep_fry", "hot_oil", "hot_sugar", "hot_oven"],
    maxVoiceMinutesPerDay: 120,
    maxVoiceHoursPerMonth: 25,
    aiVoicePaused: false,
  },
};

export const SEED_MENTOR: MentorProfile = {
  id: "main",
  name: "שף אמילי",
  avatarStyle: "pastry-chef-2d",
  proactiveLearningLevel: "medium",
};

export const SEED_AVAILABILITY: Availability[] = [
  { dayOfWeek: 0, isBlockedByActivity: false, windows: [{ start: "15:00", end: "19:30" }] },
  { dayOfWeek: 1, isBlockedByActivity: true, activityLabel: "חוגים", windows: [] },
  { dayOfWeek: 2, isBlockedByActivity: false, windows: [{ start: "15:00", end: "19:30" }] },
  { dayOfWeek: 3, isBlockedByActivity: false, windows: [{ start: "15:00", end: "19:30" }] },
  { dayOfWeek: 4, isBlockedByActivity: true, activityLabel: "חוגים", windows: [] },
  { dayOfWeek: 5, isBlockedByActivity: false, windows: [{ start: "11:00", end: "15:00" }] },
  { dayOfWeek: 6, isBlockedByActivity: false, windows: [{ start: "10:30", end: "19:00" }] },
];

export const SEED_EQUIPMENT: Equipment[] = [
  { id: "mixer", name: "מיקסר שולחני", available: true },
  { id: "scale", name: "משקל מטבח דיגיטלי", available: true },
  { id: "piping-bag", name: "שקית זילוף", available: true },
  { id: "thermometer", name: "מדחום שמן", available: true },
];

export const SEED_PANTRY: PantryItem[] = [
  { id: "flour", name: "קמח לבן", category: "יבשים", quantity: 1000, unit: "גרם", available: true, updatedAt: "2026-11-27T12:00:00Z" },
  { id: "yeast", name: "שמרים יבשים", category: "יבשים", quantity: 50, unit: "גרם", available: true, updatedAt: "2026-11-27T12:00:00Z" },
  { id: "sugar", name: "סוכר לבן", category: "יבשים", quantity: 500, unit: "גרם", available: true, updatedAt: "2026-11-27T12:00:00Z" },
  { id: "eggs", name: "ביצים", category: "מקרר", quantity: 12, unit: "יח׳", available: true, updatedAt: "2026-11-27T12:00:00Z" },
  { id: "butter", name: "חמאה", category: "מקרר", quantity: 200, unit: "גרם", available: true, updatedAt: "2026-11-27T12:00:00Z" },
  { id: "strawberry-jam", name: "ריבת תותים", category: "מילויים", quantity: 0, unit: "גרם", available: false, updatedAt: "2026-11-27T12:00:00Z" },
  { id: "powdered-sugar", name: "אבקת סוכר", category: "ציפויים", quantity: 0, unit: "גרם", available: false, updatedAt: "2026-11-27T12:00:00Z" },
];

export const SEED_DONUT_RECIPE: Recipe = {
  id: "classic-yeast-donuts",
  title: "דונאטס שמרים קלאסיים",
  source: "מתכון בסיס מאומת — הסטודיו של רומי",
  trustTier: "verified",
  currentVersionId: "classic-yeast-donuts-v1",
  skillIds: ["yeast-dough-kneading", "proofing-control", "glaze-consistency"],
};

export const SEED_DONUT_VERSION_V1: RecipeVersion = {
  id: "classic-yeast-donuts-v1",
  recipeId: "classic-yeast-donuts",
  versionNumber: 1,
  parentVersionId: null,
  status: "draft",
  cookedAt: null,
  yieldCount: 6,
  yieldUnit: "דונאטס",
  changeSummary: "גרסה ראשונה מותאמת לכמות משפחתית קטנה (6 יחידות)",
  requiredEquipment: ["מיקסר שולחני", "משקל מטבח דיגיטלי", "מדחום שמן"],
  safetySummary: [
    "שלב הטיגון העמוק מחייב נוכחות וביצוע עם הורה.",
    "שמן חם (170°C) עלול לגרום לכוויות — שומרים מרחק מים מהסיר.",
  ],
  ingredients: [
    { id: "i1", name: "קמח לבן", amount: 250, unit: "גרם", scalingBehavior: "linear", allergens: ["גלוטן"] },
    { id: "i2", name: "שמרים יבשים", amount: 4, unit: "גרם", scalingBehavior: "yeast", allergens: [] },
    { id: "i3", name: "סוכר לבן", amount: 30, unit: "גרם", scalingBehavior: "linear", allergens: [] },
    { id: "i4", name: "חלב פושר", amount: 110, unit: "מ״ל", scalingBehavior: "linear", allergens: ["חלב"] },
    { id: "i5", name: "ביצה L", amount: 1, unit: "יח׳", scalingBehavior: "egg", allergens: ["ביצים"] },
    { id: "i6", name: "חמאה רכה", amount: 35, unit: "גרם", scalingBehavior: "linear", allergens: ["חלב"] },
    { id: "i7", name: "מלח", amount: 3, unit: "גרם", scalingBehavior: "linear", allergens: [] },
  ],
  steps: [
    {
      id: "s1",
      order: 1,
      kicker: "שוקלים",
      title: "שקילת מצרכים יבשים",
      instruction: "שוקלים לקערת המיקסר 250 גרם קמח, 4 גרם שמרים יבשים ו-30 גרם סוכר ומערבבים קלות.",
      highlightedAmount: "250 גרם קמח · 4 גרם שמרים",
      highlightedAmounts: [
        { ingredientId: "i1", amount: 250, unit: "גרם", label: "קמח לבן" },
        { ingredientId: "i2", amount: 4, unit: "גרם", label: "שמרים יבשים" },
      ],
      activeMinutes: 5,
      passiveMinutes: 0,
      adultRequired: false,
      hazardType: "none",
      skillId: "yeast-dough-kneading",
      shortExplanation: "מפרידים בין המלח לשמרים בתחילה כדי לא לעכב את פעולת השמרים.",
    },
    {
      id: "s2",
      order: 2,
      kicker: "לשים",
      title: "לישת הבצק במיקסר",
      instruction: "מוסיפים 110 מ״ל חלב פושר וביצה, לשים עם וו לישה 5 דקות, מוסיפים 35 גרם חמאה רכה ומלח ולשים עוד 5 דקות.",
      highlightedAmount: "110 מ״ל חלב · 35 גרם חמאה",
      highlightedAmounts: [
        { ingredientId: "i4", amount: 110, unit: "מ״ל", label: "חלב פושר" },
        { ingredientId: "i6", amount: 35, unit: "גרם", label: "חמאה רכה" },
      ],
      activeMinutes: 10,
      passiveMinutes: 0,
      timerSeconds: 300,
      adultRequired: false,
      hazardType: "stand_mixer",
      safetyNote: "שומרים ידיים ושיער רחוק מוו הלישה בזמן שהמיקסר פועל.",
      skillId: "yeast-dough-kneading",
    },
    {
      id: "s3",
      order: 3,
      kicker: "מתפיחים",
      title: "התפחה ראשונה",
      instruction: "מכסים את הקערה במגבת נקייה ומתפיחים במקום חמים 60 דקות עד להכפלת הנפח.",
      highlightedAmount: "60 דקות התפחה",
      highlightedAmounts: [
        { ingredientId: "proof-1", amount: 60, unit: "דקות", label: "התפחה ראשונה" },
      ],
      activeMinutes: 2,
      passiveMinutes: 60,
      timerSeconds: 3600,
      adultRequired: false,
      hazardType: "none",
      skillId: "proofing-control",
    },
    {
      id: "s4",
      order: 4,
      kicker: "קורצים",
      title: "רידוד, קריצה והתפחה שנייה",
      instruction: "מרדדים לעובי 1.5 ס״מ, קורצים 6 דונאטס על ריבועי נייר אפייה ומתפיחים 35 דקות.",
      highlightedAmount: "6 דונאטס · 35 דקות",
      highlightedAmounts: [
        { ingredientId: "yield", amount: 6, unit: "דונאטס", label: "כמות" },
        { ingredientId: "proof-2", amount: 35, unit: "דקות", label: "התפחה שנייה" },
      ],
      activeMinutes: 10,
      passiveMinutes: 35,
      timerSeconds: 2100,
      adultRequired: false,
      hazardType: "none",
      skillId: "proofing-control",
    },
    {
      id: "s5",
      order: 5,
      kicker: "עם הורה בלבד",
      title: "טיגון עמוק (עם הורה בלבד)",
      instruction: "ההורה מחמם שמן ל-170°C ומטגן כל דונאט כ-1.5 דקות מכל צד עד להזהבה יפה. מעבירים לנייר סופג.",
      highlightedAmount: "170°C · 1.5 דקות מכל צד",
      highlightedAmounts: [
        { ingredientId: "oil-temp", amount: 170, unit: "°C", label: "חום השמן" },
        { ingredientId: "fry-time", amount: 1.5, unit: "דקות", label: "מכל צד" },
      ],
      activeMinutes: 15,
      passiveMinutes: 10,
      timerSeconds: 90,
      adultRequired: true,
      hazardType: "deep_fry",
      safetyNote: "חובה נוכחות וביצוע של הורה! ההדרכה הקולית החופשית נעצרת בשלב זה.",
    },
  ],
};

export const SEED_WEEKLY_PROJECT: WeeklyProject = {
  id: "week-donuts-01",
  title: "שבוע הדונאטס של רומי",
  weekStartIso: "2026-11-28",
  recipeId: "classic-yeast-donuts",
  status: "active",
  goalSummary: "ללמוד להכין דונאטס שמרים אווריריים, לאסוף משובים ולשפר לגרסה 2 עם ציפוי ורוד וריבת תותים.",
};

/** Exact Brief §16 Donut Week tasks */
export const SEED_DAILY_TASKS: DailyTask[] = [
  {
    id: "t-sat",
    projectId: "week-donuts-01",
    dayOfWeek: 6,
    title: "פגישת תכנון שבועית",
    description: "שיחה עם שף אמילי, בחירת דונאטס (6 יחידות) ורשימת קניות.",
    startTime: "11:00",
    activeMinutes: 20,
    passiveMinutes: 0,
    dependsOnTaskIds: [],
    adultRequired: false,
    status: "done",
    recipeVersionId: "classic-yeast-donuts-v1",
  },
  {
    id: "t-sun",
    projectId: "week-donuts-01",
    dayOfWeek: 0,
    title: "הכנת בצק, התפחה וטיגון ראשון (v1)",
    description: "הכנת 6 דונאטס שמרים (שלב הטיגון עם הורה), טעימה ראשונה ותיעוד.",
    startTime: "16:00",
    activeMinutes: 45,
    passiveMinutes: 95,
    dependsOnTaskIds: ["t-sat"],
    adultRequired: true,
    status: "pending",
    recipeVersionId: "classic-yeast-donuts-v1",
  },
  {
    id: "t-tue",
    projectId: "week-donuts-01",
    dayOfWeek: 2,
    title: "משובים והתנסות בציפוי ורוד",
    description: "איסוף משובים מהמשפחה, ניתוח התוצאה הראשונה והתנסות בגלייז הוורוד.",
    startTime: "16:30",
    activeMinutes: 30,
    passiveMinutes: 0,
    dependsOnTaskIds: ["t-sun"],
    adultRequired: false,
    status: "pending",
  },
  {
    id: "t-wed",
    projectId: "week-donuts-01",
    dayOfWeek: 3,
    title: "גרסה משופרת (v2) עם ריבת תותים",
    description: "הכנת גרסה משופרת בכמות קטנה, מילוי ריבת תותים, ציפוי, קישוט והשוואה ל-v1.",
    startTime: "16:00",
    activeMinutes: 50,
    passiveMinutes: 95,
    dependsOnTaskIds: ["t-tue"],
    adultRequired: true,
    status: "pending",
  },
];

export const SEED_SHOPPING_LIST: ShoppingList = {
  id: "shop-donuts-01",
  projectId: "week-donuts-01",
  status: "open",
  items: [
    { id: "sh1", name: "ריבת תותים", amount: 1, unit: "צנצנת", checked: false, approvedByParent: true },
    { id: "sh2", name: "אבקת סוכר", amount: 200, unit: "גרם", checked: false, approvedByParent: true },
    { id: "sh3", name: "תותים טריים (לצבע ורוד טבעי)", amount: 1, unit: "סלסלה", checked: false, approvedByParent: false },
  ],
};

export const SEED_TASTERS: Taster[] = [
  { id: "dad", name: "אבא", relation: "הורה", preferences: ["אוהב אוורירי ולא מתוק מדי"] },
  { id: "mom", name: "אמא", relation: "הורה", preferences: ["אוהבת ציפוי עדין"] },
  { id: "brother", name: "אח", relation: "אח", preferences: ["אוהב הרבה ריבה"] },
  { id: "grandma", name: "סבתא", relation: "סבתא", preferences: ["אוהבת בצק שמרים קלאסי"] },
];
