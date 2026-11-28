import React from "react";
import {
  SEED_MENTOR,
  SEED_SHOPPING_LIST,
  SEED_WEEKLY_PROJECT,
  type RecipeVersion,
} from "@sweet-romi/shared";
import { Chip, GlassCard, Num, PillButton } from "../components/primitives";

export function TodayScreen({
  activeVersion,
  lastMentorReply,
  onStartCooking,
  onScale,
}: {
  activeVersion: RecipeVersion;
  lastMentorReply: string;
  onStartCooking: () => void;
  onScale: (targetYield: number) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <GlassCard style={{ background: "var(--gradient-hero)" }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <Chip variant="white">אתגר השבוע</Chip>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--fs-h1)",
                margin: "8px 0 4px",
                color: "var(--color-berry-ink)",
              }}
            >
              {SEED_WEEKLY_PROJECT.title}
            </h1>
            <p style={{ color: "var(--color-cocoa)", margin: 0 }}>
              {SEED_WEEKLY_PROJECT.goalSummary}
            </p>
          </div>
          <PillButton size="lg" onClick={onStartCooking}>
            כניסה למצב הכנה ←
          </PillButton>
        </div>
      </GlassCard>

      <div className="grid-2">
        <GlassCard>
          <h2 className="card-title">הפעולה הבאה של היום</h2>
          <p>
            <strong>יום ראשון:</strong> הכנת בצק, התפחה וטיגון ראשון (
            <Num>{activeVersion.yieldCount}</Num> {activeVersion.yieldUnit})
          </p>
          <Chip variant="amber">הטיגון עם הורה</Chip>
          <div style={{ marginTop: 14 }} className="row">
            {[4, 6, 8].map((qty) => (
              <button
                key={qty}
                type="button"
                className={activeVersion.yieldCount === qty ? "btn-pill btn-pill--md" : "btn-glass btn-glass--md"}
                style={{ minHeight: 56, width: 56, paddingInline: 0 }}
                onClick={() => onScale(qty)}
              >
                <Num>{qty}</Num>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="card-title">חסר לשבוע</h2>
          <ul style={{ margin: 0, paddingInlineStart: 18 }}>
            {SEED_SHOPPING_LIST.items.map((item) => (
              <li key={item.id} style={{ marginBottom: 6 }}>
                {item.name} (<Num>{item.amount}</Num> {item.unit})
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="card-title">המנטורית {SEED_MENTOR.name}</h2>
        <p style={{ fontSize: "1.05rem", margin: 0 }}>{lastMentorReply}</p>
      </GlassCard>
    </div>
  );
}
