import { GoogleGenAI, Modality, type Session } from "@google/genai";

export interface GeminiLiveContext {
  recipeTitle?: string;
  yieldCount?: number;
  stepIndex?: number;
  stepTitle?: string;
  stepInstruction?: string;
}

export interface GeminiLiveCallbacks {
  onReady: (modelId: string) => void;
  onAudioChunk: (base64Pcm24k: string, mimeType: string) => void;
  onInputTranscript: (text: string) => void;
  onOutputTranscript: (text: string) => void;
  onTurnComplete: () => void;
  onInterrupted: () => void;
  onError: (code: string, messageHe: string) => void;
  onClose: () => void;
}

export const DEFAULT_GEMINI_LIVE_MODEL =
  process.env.LIVE_MODEL_ID ??
  (process.env.VERTEX_PROJECT || process.env.GOOGLE_CLOUD_PROJECT
    ? "gemini-live-2.5-flash-native-audio"
    : "gemini-3.8-live");

export interface GeminiLiveAuthConfig {
  vertexProject?: string;
  vertexLocation?: string;
  apiKey?: string;
}

export function buildChefEmilySystemInstruction(ctx: GeminiLiveContext): string {
  const stepLine = ctx.stepTitle
    ? `אנחנו כרגע בשלב ${(ctx.stepIndex ?? 0) + 1}: "${ctx.stepTitle}".${ctx.stepInstruction ? ` ההוראה בשלב: ${ctx.stepInstruction}` : ""}`
    : "אנחנו בסטודיו לקונדיטוריה של רומי.";

  const recipeLine = ctx.recipeTitle
    ? `המתכון הפעיל: ${ctx.recipeTitle}${ctx.yieldCount ? ` (${ctx.yieldCount} יחידות)` : ""}.`
    : "";

  return [
    "את שף אמילי — מנטורית קונדיטוריה חמה, מעודדת, סבלנית ומקצועית עבור רומי (בת 12).",
    "דברי תמיד בעברית טבעית, ברורה ויומיומית, בתשובות קצרות של 1–3 משפטים שנוח לשמוע במטבח.",
    recipeLine,
    stepLine,
    "כללי בטיחות מחייבים (לעולם אל תסטה מהם):",
    "1. לעולם אל תתני לרומי הוראות לטיגון עמוק, שמן חם, כיריים או תנור בלי הורה לידה. אם היא שואלת על טיגון או שמן רותח — אמרי לה לקרוא לאמא או לאבא.",
    "2. אם רומי מתארת או מצלמת מאפה — התייחסי רק למראה חיצוני; לעולם אל תקבעי מתמונה שהאוכל בטוח לאכילה, מוכן מבפנים או טעים.",
    "3. היצמדי לכמויות המתכון שעל המסך ואל תמציאי כמויות חדשות.",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatFriendlyErrorHe(raw: string): { code: string; messageHe: string } {
  const lower = raw.toLowerCase();
  if (lower.includes("prepayment") || lower.includes("credits") || lower.includes("billing") || lower.includes("402")) {
    return {
      code: "BILLING_DEPLETED",
      messageHe: "חשבון ה-AI Studio זקוק לטעינת קרדיט (או מפתח מפרויקט אחר) כדי להפעיל שיחה קולית עם שף אמילי.",
    };
  }
  if (lower.includes("api key") || lower.includes("401") || lower.includes("403") || lower.includes("permission")) {
    return {
      code: "AUTH_ERROR",
      messageHe: "מפתח ה-Gemini בשרת לא אושר. יש לבדוק את המפתח בהגדרות השרת.",
    };
  }
  return {
    code: "LIVE_ERROR",
    messageHe: "השיחה הקולית עם שף אמילי נקטעה לרגע. אפשר לנסות ללחוץ שוב בעוד רגע.",
  };
}

export class GeminiLiveRelaySession {
  private session: Session | null = null;
  private closed = false;
  readonly modelId: string;

  constructor(
    private readonly auth: GeminiLiveAuthConfig,
    private readonly callbacks: GeminiLiveCallbacks,
    modelId = DEFAULT_GEMINI_LIVE_MODEL,
  ) {
    this.modelId = modelId;
  }

  async connect(ctx: GeminiLiveContext): Promise<void> {
    if (this.closed) return;
    const ai = this.auth.vertexProject
      ? new GoogleGenAI({
          vertexai: true,
          project: this.auth.vertexProject,
          location: this.auth.vertexLocation ?? "us-central1",
        })
      : new GoogleGenAI({
          apiKey: this.auth.apiKey,
          httpOptions: { apiVersion: "v1alpha" },
        });

    try {
      this.session = await ai.live.connect({
        model: this.modelId,
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: process.env.GEMINI_VOICE_NAME ?? "Aoede",
              },
            },
          },
          systemInstruction: {
            parts: [{ text: buildChefEmilySystemInstruction(ctx) }],
          },
        },
        callbacks: {
          onopen: () => {
            if (!this.closed) {
              this.callbacks.onReady(this.modelId);
            }
          },
          onmessage: (msg) => {
            if (this.closed) return;
            const content = msg.serverContent;
            if (!content) return;

            if (content.interrupted) {
              this.callbacks.onInterrupted();
            }

            if (content.modelTurn?.parts) {
              for (const part of content.modelTurn.parts) {
                if (part.inlineData?.data) {
                  this.callbacks.onAudioChunk(
                    part.inlineData.data,
                    part.inlineData.mimeType ?? "audio/pcm;rate=24000",
                  );
                }
              }
            }

            if (content.inputTranscription?.text) {
              this.callbacks.onInputTranscript(content.inputTranscription.text);
            }
            if (content.outputTranscription?.text) {
              this.callbacks.onOutputTranscript(content.outputTranscription.text);
            }
            if (content.turnComplete) {
              this.callbacks.onTurnComplete();
            }
          },
          onerror: (err) => {
            if (this.closed) return;
            const raw = err instanceof Error ? err.message : String(err ?? "Live error");
            const friendly = formatFriendlyErrorHe(raw);
            this.callbacks.onError(friendly.code, friendly.messageHe);
          },
          onclose: (ev) => {
            const reason = ev?.reason ?? "";
            if (!this.closed && reason && ev?.code !== 1000) {
              const friendly = formatFriendlyErrorHe(reason);
              this.callbacks.onError(friendly.code, friendly.messageHe);
            }
            this.closed = true;
            this.session = null;
            this.callbacks.onClose();
          },
        },
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      const friendly = formatFriendlyErrorHe(raw);
      this.callbacks.onError(friendly.code, friendly.messageHe);
      this.close();
    }
  }

  sendAudioChunk(base64Pcm16k: string): void {
    if (this.closed || !this.session) return;
    this.session.sendRealtimeInput({
      audio: {
        data: base64Pcm16k,
        mimeType: "audio/pcm;rate=16000",
      },
    });
  }

  sendAudioStreamEnd(): void {
    if (this.closed || !this.session) return;
    this.session.sendRealtimeInput({ audioStreamEnd: true });
  }

  sendText(text: string): void {
    if (this.closed || !this.session || !text.trim()) return;
    this.session.sendRealtimeInput({ text });
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    try {
      this.session?.close();
    } catch {
      // ignore close errors
    }
    this.session = null;
  }
}
