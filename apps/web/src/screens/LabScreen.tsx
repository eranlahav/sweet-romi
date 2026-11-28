import React from "react";
import { CATALOG_SKILLS, type RecipeVersion } from "@sweet-romi/shared";
import { Chip, GlassCard, Num, PillButton } from "../components/primitives";

export function LabScreen({
  versions,
  feedbackSentence,
  parsedFeedback,
  v2Notes,
  onFeedbackSentenceChange,
  onParseFeedback,
  onV2NotesChange,
  onCreateV2,
}: {
  versions: RecipeVersion[];
  feedbackSentence: string;
  parsedFeedback: Array<{ tasterName: string; overallScore: number }>;
  v2Notes: string;
  onFeedbackSentenceChange: (val: string) => void;
  onParseFeedback: () => void;
  onV2NotesChange: (val: string) => void;
  onCreateV2: () => void;
}) {
  return (
    <div className="grid-2">
      <GlassCard>
        <Chip variant="white" compact>בדיקת מראה בלבד · לא טעם ולא בטיחות</Chip>
        <h2 className="card-title" style={{ marginTop: 10 }}>מועדון הטועמים (חילוץ במשפט אחד)</h2>
        <p style={{ color: "var(--color-cocoa)" }}>לדוגמה: &quot;אבא נתן 8, אמא 7 וסבתא 9&quot;</p>
        <input
          className="input"
          value={feedbackSentence}
          onChange={(e) => onFeedbackSentenceChange(e.target.value)}
        />
        <PillButton size="md" style={{ marginTop: 12 }} onClick={onParseFeedback}>
          חלץ ושמור משובים
        </PillButton>
        {parsedFeedback.length > 0 && (
          <ul style={{ marginTop: 12 }}>
            {parsedFeedback.map((f, idx) => (
              <li key={idx}>
                <strong>{f.tasterName}</strong>: ציון <Num>{f.overallScore}/10</Num>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard>
        <h2 className="card-title">המעבדה שלי — יצירת גרסה משופרת בלי לדרוס v1</h2>
        <p style={{ color: "var(--color-cocoa)" }}>
          גרסאות קיימות: {versions.map((v) => `v${v.versionNumber}`).join(", ")}
        </p>
        <input
          className="input"
          value={v2Notes}
          onChange={(e) => onV2NotesChange(e.target.value)}
        />
        <PillButton size="md" style={{ marginTop: 12 }} onClick={onCreateV2}>
          צור גרסה <Num>v{versions.length + 1}</Num> (שומר על v1)
        </PillButton>
        <p style={{ marginTop: 12, fontSize: "0.9rem", color: "var(--color-cocoa)" }}>
          מיומנויות: {CATALOG_SKILLS.map((s) => s.name).join(" · ")}
        </p>
      </GlassCard>
    </div>
  );
}
