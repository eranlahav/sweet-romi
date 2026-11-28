import React, { useMemo, useState } from "react";
import {
  SEED_AVAILABILITY,
  SEED_DAILY_TASKS,
  SEED_WEEKLY_PROJECT,
  type RecipeVersion,
} from "@sweet-romi/shared";
import { Chip, GlassCard, Num, PillButton } from "../components/primitives";
import { Donut, Strawberry } from "../components/illustrations";
import {
  buildWeekDaySlots,
  formatWeekRangeLabel,
  type JourneyDaySlot,
} from "./journey-helpers";
import noaLaugh from "../assets/mentor/noa-laugh.webp";

function DayIllustration({ slot }: { slot: JourneyDaySlot }) {
  switch (slot.illustration) {
    case "planning":
      return (
        <span className="journey-day__circle journey-day__circle--lilac" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#4B3592" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="5" width="16" height="15" rx="3" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </svg>
        </span>
      );
    case "bake-v1":
      return (
        <span
          className={`journey-day__circle ${
            slot.variant === "today" ? "journey-day__circle--today" : "journey-day__circle--peach"
          }`}
          aria-hidden="true"
        >
          <Donut flavor="vanilla" size={60} />
        </span>
      );
    case "glaze":
      return (
        <span className="journey-day__circle journey-day__circle--berry" aria-hidden="true">
          <Donut flavor="pink" size={60} />
        </span>
      );
    case "bake-v2":
      return (
        <span className="journey-day__circle journey-day__circle--peach" aria-hidden="true">
          <Donut flavor="berry" size={60} drizzle />
        </span>
      );
    case "blocked":
      return (
        <span className="journey-day__circle journey-day__circle--translucent" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#7A5A4E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="11" width="14" height="9" rx="3" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
      );
    case "free":
      return (
        <span className="journey-day__circle journey-day__circle--translucent" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#7A5A4E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
          </svg>
        </span>
      );
  }
}

/**
 * המסע השבועי — Weekly Journey (HANDOFF §7.2, screenshots/02-weekly-journey.png).
 */
export function WeeklyJourneyScreen({
  activeVersion,
  onStartCooking,
}: {
  activeVersion: RecipeVersion;
  onStartCooking: () => void;
}) {
  const slots = useMemo(
    () =>
      buildWeekDaySlots({
        weekStartIso: SEED_WEEKLY_PROJECT.weekStartIso,
        tasks: SEED_DAILY_TASKS,
        availability: SEED_AVAILABILITY,
      }),
    [],
  );

  const defaultSelectedIndex = useMemo(() => {
    const todayPending = slots.findIndex((s) => s.variant === "today");
    if (todayPending >= 0) return todayPending;
    const firstPending = slots.findIndex((s) => s.variant === "pending");
    return firstPending >= 0 ? firstPending : 0;
  }, [slots]);

  const [selectedIndex, setSelectedIndex] = useState<number>(defaultSelectedIndex);
  const selected = slots[selectedIndex] ?? slots[0]!;
  const weekRange = formatWeekRangeLabel(SEED_WEEKLY_PROJECT.weekStartIso);
  const showStepChips =
    selected.illustration === "bake-v1" || selected.illustration === "bake-v2";

  return (
    <div className="journey-screen">
      {/* Header (60px) */}
      <header className="today-header">
        <div>
          <div className="today-header__date">
            {SEED_WEEKLY_PROJECT.title.replace(" של רומי", "")} · <Num>{weekRange}</Num>
          </div>
          <h1 className="today-header__title">המסע השבועי</h1>
        </div>
        <div className="journey-legend">
          <Chip
            variant="amber"
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            }
          >
            שלב הורה
          </Chip>
          <Chip
            variant="white"
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="3" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            }
          >
            יום חסום
          </Chip>
        </div>
      </header>

      {/* 7-day strip */}
      <div className="journey-strip" role="list" aria-label="ימי השבוע">
        {slots.map((slot, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={slot.isoDate}
              type="button"
              role="listitem"
              aria-current={slot.isToday ? "date" : undefined}
              aria-pressed={isSelected}
              className={`journey-day journey-day--${slot.variant} ${
                isSelected ? "journey-day--selected" : ""
              }`}
              onClick={() => setSelectedIndex(idx)}
            >
              {slot.variant === "done" && (
                <span className="journey-day__done-badge" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7" />
                  </svg>
                </span>
              )}

              {slot.variant === "today" && (
                <span className="journey-day__today-tag">היום</span>
              )}

              <span className="journey-day__name">{slot.dayName}</span>
              <span className="journey-day__date">
                <Num>{slot.shortDate}</Num>
              </span>

              <DayIllustration slot={slot} />

              <span className="journey-day__title">{slot.title}</span>

              <Chip variant={slot.chipVariant} compact>
                {slot.chipLabel}
              </Chip>
            </button>
          );
        })}
      </div>

      {/* Bottom 2-card row */}
      <div className="journey-bottom">
        {/* Selected day detail (flex 1.35) */}
        <GlassCard className="journey-detail-card">
          <img
            src={noaLaugh}
            alt=""
            aria-hidden="true"
            width={180}
            height={200}
            loading="lazy"
            className="journey-detail-card__art"
          />

          <div className="journey-detail-card__chips">
            <Chip
              variant={selected.variant === "blocked" ? "white" : "berry"}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              }
            >
              {selected.isToday ? "היום · " : ""}
              {selected.dayName}
              {selected.task?.startTime ? (
                <>
                  {" · "}
                  <Num>{selected.task.startTime}</Num>
                </>
              ) : null}
            </Chip>
          </div>

          <h2 className="journey-detail-card__title">
            {selected.illustration === "bake-v1" ? "הבצק הראשון שלך" : selected.title}
          </h2>

          <p className="journey-detail-card__desc">{selected.description}</p>

          {showStepChips && (
            <div className="journey-step-chips">
              {activeVersion.steps.map((step) => {
                const isPassive = step.passiveMinutes > step.activeMinutes;
                const variant = step.adultRequired
                  ? "amber"
                  : isPassive
                    ? "lilac"
                    : "white";
                const mins = step.passiveMinutes > 0 ? step.passiveMinutes : step.activeMinutes;
                return (
                  <Chip key={step.id} variant={variant} compact>
                    {step.adultRequired ? (
                      "טיגון עם הורה"
                    ) : (
                      <>
                        {step.kicker || step.title} · <Num>{mins}</Num> דק׳
                      </>
                    )}
                  </Chip>
                );
              })}
            </div>
          )}

          {showStepChips && (
            <PillButton
              size="md"
              className="journey-detail-card__cta"
              onClick={onStartCooking}
            >
              למצב הכנה
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </PillButton>
          )}
        </GlassCard>

        {/* v1 -> v2 progression card (flex 1) */}
        <GlassCard className="journey-versions-card">
          <h2 className="journey-versions-card__title">מגרסה 1 לגרסה 2</h2>
          <div className="journey-versions-flow">
            <div className="journey-version-col">
              <Donut flavor="vanilla" size={126} className="journey-version-col__donut" />
              <span className="journey-version-col__name">
                <Num>v1</Num> · בסיס
              </span>
              <span className="journey-version-col__sub">ראשון · נשמרת</span>
            </div>

            <span className="journey-versions-arrow" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A8325A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </span>

            <div className="journey-version-col journey-version-col--v2">
              <div className="journey-version-col__v2-art">
                <Donut flavor="pink" size={126} drizzle className="journey-version-col__donut" />
                <Strawberry size={38} className="journey-version-col__berry" />
              </div>
              <span className="journey-version-col__name journey-version-col__name--berry">
                <Num>v2</Num> · ריבת תותים
              </span>
              <span className="journey-version-col__sub">רביעי · טיוטה</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
