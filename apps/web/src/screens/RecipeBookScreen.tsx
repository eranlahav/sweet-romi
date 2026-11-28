import React, { useRef, useState } from "react";
import {
  SEED_DONUT_RECIPE,
  SEED_USER_PROFILE,
  type RecipeVersion,
} from "@sweet-romi/shared";
import {
  Chip,
  GlassCard,
  Num,
  PillButton,
  Sprinkles,
} from "../components/primitives";
import { Donut } from "../components/illustrations";
import { QuantitySelector } from "../components/QuantitySelector";
import {
  computeVersionTimeTotals,
  getFlaggedIngredientAllergens,
  getVersionDisplayStatus,
  hasAdultRequiredStep,
} from "./recipe-helpers";
import noaBook from "../assets/mentor/noa-book.webp";

interface CatalogItem {
  id: string;
  title: string;
  trustTier: "verified" | "experimental";
  donutFlavor: "vanilla" | "berry";
  drizzle?: boolean;
}

const RECIPE_CATALOG: CatalogItem[] = [
  {
    id: SEED_DONUT_RECIPE.id,
    title: SEED_DONUT_RECIPE.title,
    trustTier: "verified",
    donutFlavor: "vanilla",
  },
  {
    id: "natural-strawberry-glaze-donuts",
    title: "דונאטס גלייז תות טבעי",
    trustTier: "experimental",
    donutFlavor: "berry",
    drizzle: true,
  },
];

/**
 * ספר המתכונים — Recipe Book (HANDOFF §7.5, screenshots/04-recipe-book.png).
 */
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
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(SEED_DONUT_RECIPE.id);
  const touchStartXRef = useRef<number | null>(null);

  const currentIdx = Math.max(
    0,
    versions.findIndex((v) => v.id === activeVersion.id),
  );
  const canSwitch = versions.length > 1;
  const goPrevVersion = () => {
    if (!canSwitch) return;
    const prevIdx = (currentIdx - 1 + versions.length) % versions.length;
    onSelectVersion(versions[prevIdx]!.id);
  };
  const goNextVersion = () => {
    if (!canSwitch) return;
    const nextIdx = (currentIdx + 1) % versions.length;
    onSelectVersion(versions[nextIdx]!.id);
  };

  const { activeMinutes, passiveMinutes } = computeVersionTimeTotals(activeVersion);
  const { isLocked, labelHe } = getVersionDisplayStatus(activeVersion);
  const adultRequired = hasAdultRequiredStep(activeVersion);
  const heroFlavor = activeVersion.versionNumber >= 2 ? "pink" : "vanilla";
  const heroDrizzle = activeVersion.versionNumber >= 2;
  const peekFlavor = activeVersion.versionNumber >= 2 ? "vanilla" : "pink";

  const selectedCatalog =
    RECIPE_CATALOG.find((r) => r.id === selectedRecipeId) ?? RECIPE_CATALOG[0]!;

  return (
    <div className="recipes-screen">
      {/* Header (60px) */}
      <header className="today-header">
        <div>
          <div className="today-header__date">מאומת · ניסיוני · הגרסאות שלי</div>
          <h1 className="today-header__title">ספר המתכונים</h1>
        </div>
      </header>

      {/* 3-column body */}
      <div className="recipes-body">
        {/* Column 1: My Recipes list (222px) */}
        <GlassCard as="aside" className="recipes-list-card">
          <h2 className="recipes-list-card__title">המתכונים שלי</h2>
          <div className="recipes-list">
            {RECIPE_CATALOG.map((item) => {
              const selected = item.id === selectedRecipeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  className={`recipe-list-item ${selected ? "recipe-list-item--selected" : ""}`}
                  onClick={() => setSelectedRecipeId(item.id)}
                >
                  <span className="recipe-list-item__circle" aria-hidden="true">
                    <Donut flavor={item.donutFlavor} size={52} drizzle={item.drizzle} />
                  </span>
                  <span className="recipe-list-item__info">
                    <span className="recipe-list-item__name">{item.title}</span>
                    <Chip variant={item.trustTier === "verified" ? "sage" : "lilac"} compact>
                      {item.trustTier === "verified" ? "מאומת" : "ניסיוני · טרם נוסה"}
                    </Chip>
                  </span>
                </button>
              );
            })}
          </div>
          <img
            src={noaBook}
            alt=""
            aria-hidden="true"
            width={224}
            height={224}
            loading="lazy"
            className="recipes-list-card__art"
          />
        </GlassCard>

        {/* Column 2: Version Stage (380px) */}
        <section
          className="recipe-stage"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(dx) > 40) {
              if (dx > 0) goPrevVersion();
              else goNextVersion();
            }
          }}
        >
          <Sprinkles seed={77} count={14} />

          <div className="recipe-stage__nav">
            <button
              type="button"
              className="recipe-stage__arrow"
              aria-label="הגרסה הקודמת"
              disabled={!canSwitch}
              onClick={goPrevVersion}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>

            <span className="recipe-stage__version-label">
              {isLocked && (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="9" rx="3" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              )}
              <Num>v{activeVersion.versionNumber}</Num> · {labelHe} · <Num>{currentIdx + 1}</Num> מתוך{" "}
              <Num>{versions.length}</Num>
            </span>

            <button
              type="button"
              className="recipe-stage__arrow"
              aria-label="הגרסה הבאה"
              disabled={!canSwitch}
              onClick={goNextVersion}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
          </div>

          <div className="recipe-stage__hero-art" aria-hidden="true">
            <Donut
              flavor={heroFlavor}
              size={240}
              rotate={-10}
              drizzle={heroDrizzle}
              className="recipe-stage__hero-donut"
            />
            <div className="recipe-stage__peek">
              <Donut flavor={peekFlavor} size={160} drizzle={peekFlavor === "pink"} />
            </div>
          </div>

          <div className="recipe-stage__meta">
            <h2 className="recipe-stage__title">{selectedCatalog.title}</h2>
            <Chip
              variant="white"
              compact
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              }
            >
              {SEED_DONUT_RECIPE.source.replace("בסיס מאומת — ", "מאומת · ")}
            </Chip>
          </div>

          <div className="recipe-stage__stats">
            <div className="recipe-stage__stat">
              <Num>
                <span className="recipe-stage__stat-num">{activeVersion.yieldCount}</span>
              </Num>
              <span className="recipe-stage__stat-label">יחידות</span>
            </div>
            <span className="recipe-stage__divider" aria-hidden="true" />
            <div className="recipe-stage__stat">
              <Num>
                <span className="recipe-stage__stat-num">{activeMinutes}</span>
              </Num>
              <span className="recipe-stage__stat-label">דק׳ עבודה</span>
            </div>
            <span className="recipe-stage__divider" aria-hidden="true" />
            <div className="recipe-stage__stat">
              <Num>
                <span className="recipe-stage__stat-num">{passiveMinutes}</span>
              </Num>
              <span className="recipe-stage__stat-label">דק׳ התפחה</span>
            </div>
          </div>

          <div className="recipe-stage__qty">
            <QuantitySelector
              value={activeVersion.yieldCount}
              onChange={onScale}
              variant="pill"
              ariaLabel="כמות דונאטס במתכון"
            />
          </div>
        </section>

        {/* Column 3: Ingredients & Equipment (flex) */}
        <GlassCard className="recipes-ingredients-card">
          <h2 className="recipes-ingredients-card__title">
            מצרכים ל-<Num>{activeVersion.yieldCount}</Num> {activeVersion.yieldUnit}
          </h2>

          <div className="recipes-ingredients-list">
            {activeVersion.ingredients.map((ing) => {
              const flagged = getFlaggedIngredientAllergens(
                ing,
                SEED_USER_PROFILE.safetyConfig.allergies,
              );
              return (
                <div key={ing.id} className="recipe-ingredient-row">
                  <span className="recipe-ingredient-row__name">
                    {ing.name}
                    {flagged.length > 0 && (
                      <Chip variant="amber" compact>
                        אלרגן: {flagged.join(", ")}
                      </Chip>
                    )}
                  </span>
                  <span className="recipe-ingredient-row__amount">
                    <Num>
                      <span className="recipe-ingredient-row__num">{ing.amount}</span>
                    </Num>
                    <span className="recipe-ingredient-row__unit">{ing.unit}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="recipes-equipment">
            {activeVersion.requiredEquipment.map((eq) => (
              <Chip key={eq} variant="peach" compact>
                {eq.replace(" שולחני", "").replace(" מטבח", "")}
              </Chip>
            ))}
          </div>

          {adultRequired && (
            <Chip
              variant="amber"
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              }
            >
              הטיגון רק עם הורה
            </Chip>
          )}

          <PillButton
            size="md"
            className="recipes-start-cta"
            onClick={onStartCooking}
          >
            מתחילים לאפות
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </PillButton>
        </GlassCard>
      </div>
    </div>
  );
}
