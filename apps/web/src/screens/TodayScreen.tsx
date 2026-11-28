import React, { useMemo } from "react";
import {
  SEED_DAILY_TASKS,
  SEED_USER_PROFILE,
  SEED_WEEKLY_PROJECT,
  type RecipeVersion,
  type ShoppingItem,
} from "@sweet-romi/shared";
import {
  Chip,
  GlassCard,
  Num,
  PillButton,
  Sphere,
  Sprinkles,
} from "../components/primitives";
import {
  Donut,
  JamJar,
  Strawberry,
  SugarBag,
  type DonutFlavor,
} from "../components/illustrations";
import { StepDots } from "../components/StepDots";
import { QuantitySelector } from "../components/QuantitySelector";
import {
  deriveStepDotStatuses,
  formatHebrewLongDate,
  getHebrewGreeting,
  getWeekDayIndex,
} from "./today-helpers";

const MINI_DONUT_FLAVORS: DonutFlavor[] = [
  "pink",
  "chocolate",
  "vanilla",
  "pink",
  "berry",
  "chocolate",
  "lilac",
  "vanilla",
];

function ShoppingIllustration({ name }: { name: string }) {
  if (name.includes("ריב")) return <JamJar size={42} />;
  if (name.includes("סוכר")) return <SugarBag size={42} />;
  if (name.includes("תות")) return <Strawberry size={42} />;
  return <Donut flavor="pink" size={38} />;
}

/**
 * היום שלי — Home / Kitchen Display (HANDOFF §7.1, screenshots/01-today.png).
 */
export function TodayScreen({
  activeVersion,
  shoppingItems,
  onToggleShoppingItem,
  onStartCooking,
  onScale,
}: {
  activeVersion: RecipeVersion;
  shoppingItems: ShoppingItem[];
  onToggleShoppingItem: (itemId: string) => void;
  onStartCooking: () => void;
  onScale: (targetYield: number) => void;
}) {
  const today = useMemo(() => new Date(), []);
  const dateLabel = useMemo(() => formatHebrewLongDate(today), [today]);
  const greeting = useMemo(
    () => getHebrewGreeting(today.getHours(), SEED_USER_PROFILE.displayName),
    [today],
  );
  const weekDayIndex = useMemo(
    () => getWeekDayIndex(SEED_WEEKLY_PROJECT.weekStartIso, today),
    [today],
  );

  const nextTask =
    SEED_DAILY_TASKS.find((t) => t.status !== "done") ?? SEED_DAILY_TASKS[0]!;
  const stepDotStatuses = useMemo(
    () => deriveStepDotStatuses(SEED_DAILY_TASKS, 6),
    [],
  );

  const visibleShopping = shoppingItems.slice(0, 3);
  const overflowCount = Math.max(0, shoppingItems.length - 3);
  const miniDonutCount = Math.min(8, Math.max(4, activeVersion.yieldCount));
  const miniCols = miniDonutCount === 8 ? 4 : miniDonutCount === 4 ? 2 : 3;

  return (
    <div className="today-screen">
      {/* Header row (60px) */}
      <header className="today-header">
        <div>
          <div className="today-header__date">{dateLabel}</div>
          <h1 className="today-header__title">{greeting}</h1>
        </div>
        <Chip
          variant="white"
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
          }
        >
          יום <Num>{weekDayIndex}</Num> מתוך <Num>7</Num>
        </Chip>
      </header>

      {/* Hero banner */}
      <section className="today-hero">
        <div className="today-hero__text">
          <Chip
            variant="white"
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
              </svg>
            }
          >
            אתגר השבוע
          </Chip>
          <h2 className="today-hero__title">
            {SEED_WEEKLY_PROJECT.title.replace(" של רומי", "")}
          </h2>
          <p className="today-hero__desc">{SEED_WEEKLY_PROJECT.goalSummary}</p>
          <StepDots statuses={stepDotStatuses} />
        </div>

        <div className="today-hero__art" aria-hidden="true">
          <Sprinkles seed={19} count={14} />
          <Sphere size={72} color="#B9A3F0" style={{ position: "absolute", left: 20, top: 22 }} />
          <Sphere size={32} color="#F8CBA8" style={{ position: "absolute", left: 322, top: 18 }} />
          <Sphere size={28} color="#FF9EC0" style={{ position: "absolute", left: 200, bottom: 26 }} />
          <Strawberry size={42} style={{ position: "absolute", left: 162, top: 24, transform: "rotate(-16deg)" }} />
          <Donut
            flavor="chocolate"
            size={146}
            rotate={18}
            style={{ position: "absolute", left: 48, bottom: 32 }}
          />
          <Donut
            flavor="pink"
            size={236}
            rotate={-14}
            style={{ position: "absolute", left: 205, top: 28 }}
          />
          <Strawberry size={48} style={{ position: "absolute", left: 320, bottom: 28, transform: "rotate(12deg)" }} />
        </div>
      </section>

      {/* Bottom 3-card row */}
      <div className="today-grid">
        {/* Card 1: Next Action */}
        <GlassCard className="today-card-next">
          <div className="today-card-next__chips">
            <Chip
              variant="berry"
              compact
              icon={
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" strokeLinecap="round" />
                </svg>
              }
            >
              היום · <Num>{nextTask.startTime ?? "16:00"}</Num>
            </Chip>
            {nextTask.adultRequired && (
              <Chip
                variant="amber"
                compact
                icon={
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                }
              >
                הטיגון עם הורה
              </Chip>
            )}
          </div>
          <span className="today-card-next__kicker">הפעולה הבאה</span>
          <h3 className="today-card-next__title">
            {nextTask.title.replace(" (v1)", "")}{" "}
            <Num>
              <span style={{ color: "var(--color-berry)" }}>v{activeVersion.versionNumber}</span>
            </Num>
          </h3>
          <div className="today-card-next__meta">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
            <span>
              <Num>{nextTask.activeMinutes}</Num> דק׳ עבודה · <Num>{nextTask.passiveMinutes}</Num> דק׳ התפחה
            </span>
          </div>
          <PillButton
            size="lg"
            style={{ width: "100%", marginTop: "auto" }}
            onClick={onStartCooking}
          >
            כניסה למצב הכנה
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </PillButton>
        </GlassCard>

        {/* Card 2: Quantity Selector + Mini Donut Grid */}
        <GlassCard className="today-card-qty">
          <h3 className="today-card__heading">כמה דונאטס?</h3>
          <QuantitySelector
            value={activeVersion.yieldCount}
            onChange={onScale}
            variant="circle"
            ariaLabel="בחירת כמות דונאטס"
          />
          <div
            className="today-card-qty__donuts"
            style={{ gridTemplateColumns: `repeat(${miniCols}, auto)` }}
            aria-hidden="true"
          >
            {Array.from({ length: miniDonutCount }).map((_, idx) => (
              <Donut
                key={idx}
                flavor={MINI_DONUT_FLAVORS[idx % MINI_DONUT_FLAVORS.length]}
                size={42}
                className="today-card-qty__mini-donut"
              />
            ))}
          </div>
          <span className="today-card-qty__caption">כל הכמויות במתכון מתעדכנות</span>
        </GlassCard>

        {/* Card 3: Missing This Week */}
        <GlassCard className="today-card-missing">
          <h3 className="today-card__heading">חסר לשבוע</h3>
          <div className="today-missing-list">
            {visibleShopping.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`today-missing-row ${item.checked ? "today-missing-row--checked" : ""}`}
                aria-pressed={item.checked}
                onClick={() => onToggleShoppingItem(item.id)}
              >
                <span className="today-missing-row__tile">
                  {item.checked ? (
                    <span className="today-missing-row__check" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  ) : (
                    <ShoppingIllustration name={item.name} />
                  )}
                </span>
                <span className="today-missing-row__info">
                  <span className="today-missing-row__name">{item.name}</span>
                  <span className="today-missing-row__amount">
                    {item.amount ? <Num>{item.amount}</Num> : null} {item.unit ?? ""}
                  </span>
                </span>
                <Chip variant={item.approvedByParent ? "sage" : "amber"} compact>
                  {item.approvedByParent ? "אושר" : "ממתין"}
                </Chip>
              </button>
            ))}
          </div>
          {overflowCount > 0 && (
            <span className="today-card-qty__caption">ועוד <Num>{overflowCount}</Num> פריטים</span>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
