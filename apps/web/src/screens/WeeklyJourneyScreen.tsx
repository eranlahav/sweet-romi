import React from "react";
import { SEED_DAILY_TASKS } from "@sweet-romi/shared";
import { Chip, GlassCard } from "../components/primitives";

const DAY_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

export function WeeklyJourneyScreen() {
  return (
    <GlassCard>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-h1)", margin: "0 0 14px" }}>
        המסע השבועי — שבוע הדונאטס
      </h1>
      <div className="grid-2">
        {SEED_DAILY_TASKS.map((t) => (
          <div key={t.id} className="card" style={{ marginBottom: 0 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>יום {DAY_NAMES[t.dayOfWeek]}</strong>
              {t.adultRequired ? (
                <Chip variant="amber" compact>מחייב הורה</Chip>
              ) : (
                <Chip variant="sage" compact>עצמאית</Chip>
              )}
            </div>
            <h3 style={{ margin: "8px 0 4px" }}>{t.title}</h3>
            <p style={{ color: "var(--color-cocoa)", margin: 0 }}>{t.description}</p>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 14, color: "var(--color-cocoa)" }}>
        ימי שני וחמישי חסומים אוטומטית בגלל חוגים. שישי אופציונלי לפי רצון וזמינות.
      </p>
    </GlassCard>
  );
}
