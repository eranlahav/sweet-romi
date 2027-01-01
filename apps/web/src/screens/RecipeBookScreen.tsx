import React from "react";
import { SEED_DONUT_RECIPE, type RecipeVersion } from "@sweet-romi/shared";
import { Chip, GlassButton, GlassCard, Num, PillButton } from "../components/primitives";

export function RecipeBookScreen({
  versions,
  activeVersion,
  onSelectVersion,
  onScale,
  onStartCooking,
}: {
  versions: RecipeVersion[];
  activeVersion: RecipeVersion;
  onSelectVersion: (id: string) => void;
  onScale: (targetYield: number) => void;
  onStartCooking: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <GlassCard>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <Chip variant="sage">מתכון מאומת</Chip>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-h1)", margin: "8px 0 4px" }}>
              {SEED_DONUT_RECIPE.title}
            </h1>
            <p style={{ margin: 0, color: "var(--color-cocoa)" }}>{SEED_DONUT_RECIPE.source}</p>
          </div>
          <PillButton size="lg" onClick={onStartCooking}>
            מתחילים לאפות ←
          </PillButton>
        </div>

        <div className="row" style={{ marginTop: 14 }}>
          {versions.map((v) => (
            <GlassButton
              key={v.id}
              size="md"
              onClick={() => onSelectVersion(v.id)}
              style={
                v.id === activeVersion.id
                  ? { borderColor: "var(--color-berry)", color: "var(--color-berry-ink)" }
                  : undefined
              }
            >
              גרסה <Num>v{v.versionNumber}</Num> (<Num>{v.yieldCount}</Num> יח׳)
            </GlassButton>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <h2 className="card-title" style={{ margin: 0 }}>
            מצרכים ל-<Num>{activeVersion.yieldCount}</Num> {activeVersion.yieldUnit}
          </h2>
          <div className="row">
            {[4, 6, 8].map((qty) => (
              <button
                key={qty}
                type="button"
                className={activeVersion.yieldCount === qty ? "btn-pill btn-pill--md" : "btn-glass btn-glass--md"}
                style={{ minHeight: 56, paddingInline: 20 }}
                onClick={() => onScale(qty)}
              >
                <Num>{qty}</Num>
              </button>
            ))}
          </div>
        </div>
        <ul style={{ margin: 0, paddingInlineStart: 18 }}>
          {activeVersion.ingredients.map((ing) => (
            <li key={ing.id} style={{ marginBottom: 6 }}>
              {ing.name}: <strong><Num>{ing.amount}</Num></strong> {ing.unit}
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}
