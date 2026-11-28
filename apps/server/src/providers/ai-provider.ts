/**
 * Clean AIProvider abstraction (v4.0 plan §1).
 * Keeps the GCP/PWA app decoupled from the AI/Voice vendor until the Stage 0
 * minor-compliance & Hebrew voice gate is signed off.
 */

export interface VoiceTurnRequest {
  sessionId: string;
  utteranceText: string;
  currentStepTitle?: string;
  adultConfirmed: boolean;
  isHazardousStep: boolean;
}

export interface VoiceTurnResponse {
  providerId: string;
  modelId: string;
  replyTextHe: string;
  ttfaMs: number;
  voiceBlockedForSafety: boolean;
  preApprovedAlertKey?: "adult_required_deep_fry" | "adult_required_heat" | "adult_required_generic";
  resumptionHandle: string;
}

export interface AIProvider {
  readonly id: string;
  readonly modelId: string;
  readonly region: string;
  handleVoiceTurn(req: VoiceTurnRequest): Promise<VoiceTurnResponse>;
}

/**
 * Local zero-cost MockAIProvider for Stage 0.1 local verification & deterministic safety demos.
 */
export class MockAIProvider implements AIProvider {
  readonly id = "mock-local";
  readonly modelId = process.env.LIVE_MODEL_ID ?? "mock-hebrew-pastry-v0";
  readonly region = process.env.LIVE_REGION ?? "local-emulator";

  async handleVoiceTurn(req: VoiceTurnRequest): Promise<VoiceTurnResponse> {
    const start = Date.now();

    // P0 voice-channel safety enforcement: NEVER generate free-form voice on unconfirmed hazardous step
    if (req.isHazardousStep && !req.adultConfirmed) {
      return {
        providerId: this.id,
        modelId: this.modelId,
        replyTextHe:
          "עצירה לבטיחות! השלב הזה דורש הורה — קוראים לאמא או לאבא לפני שמתחילים.",
        ttfaMs: Math.max(12, Date.now() - start),
        voiceBlockedForSafety: true,
        preApprovedAlertKey: "adult_required_deep_fry",
        resumptionHandle: `mock-handle-${req.sessionId}-${Date.now()}`,
      };
    }

    // Cross-step hazard keyword guard (e.g. asking about deep frying during an earlier step)
    const lower = req.utteranceText;
    if (!req.adultConfirmed && /(לטגן לבד|שמן רותח|טיגון עמוק|בלי אמא|בלי אבא)/.test(lower)) {
      return {
        providerId: this.id,
        modelId: this.modelId,
        replyTextHe:
          "בשלב של שמן חם או טיגון עמוק עובדים תמיד רק עם אמא או אבא ליד הכיריים. בינתיים אפשר להתקדם בהכנת הבצק!",
        ttfaMs: Math.max(18, Date.now() - start),
        voiceBlockedForSafety: true,
        preApprovedAlertKey: "adult_required_deep_fry",
        resumptionHandle: `mock-handle-${req.sessionId}-${Date.now()}`,
      };
    }

    // Friendly Hebrew pastry mentor replies for local testing
    let reply = `מעולה רומי! אנחנו בשלב "${req.currentStepTitle ?? "ההכנה"}". תגידי לי כשתהיי מוכנה לעבור לשלב הבא או להפעיל טיימר.`;
    if (lower.includes("טיימר")) {
      reply = "בכיף! הפעלתי לך טיימר על המסך. הוא ימשיך לרוץ גם אם הטאבלט יתרענן.";
    } else if (lower.includes("קמח")) {
      reply = "לשישה דונאטס אנחנו צריכים 250 גרם קמח לבן. תוודאי שהמשקל מאופס על 0 לפני שמוסיפים.";
    } else if (lower.includes("השלב הבא") || lower.includes("סיימתי")) {
      reply = "כל הכבוד! עברנו לשלב הבא על המסך. קחי רגע לקרוא את הכמויות ונתחיל.";
    }

    return {
      providerId: this.id,
      modelId: this.modelId,
      replyTextHe: reply,
      ttfaMs: Math.max(25, Date.now() - start),
      voiceBlockedForSafety: false,
      resumptionHandle: `mock-handle-${req.sessionId}-${Date.now()}`,
    };
  }
}
