export interface UsageState {
  usedMinutesToday: number;
  usedMinutesThisMonth: number;
  maxMinutesPerDay: number;
  maxHoursPerMonth: number;
  aiVoicePaused: boolean;
}

export interface UsageCheckResult {
  allowNewSession: boolean;
  gracefulHandoffMessageHe?: string;
}

/**
 * Real-time Cloud Run usage guard (compensates for Cloud Billing alert lag).
 * Never interrupts mid-sentence: signals graceful transition to manual Cooking Mode.
 */
export function checkVoiceUsageLimit(state: UsageState): UsageCheckResult {
  const maxMonthMinutes = state.maxHoursPerMonth * 60;
  if (
    state.aiVoicePaused ||
    state.usedMinutesToday >= state.maxMinutesPerDay ||
    state.usedMinutesThisMonth >= maxMonthMinutes
  ) {
    return {
      allowNewSession: false,
      gracefulHandoffMessageHe:
        "הגענו למכסת הקול להיום או לחודש הזה — עוברים למצב ידני נוח, כל הטיימרים והשלבים ממשיכים כרגיל.",
    };
  }
  return { allowNewSession: true };
}
