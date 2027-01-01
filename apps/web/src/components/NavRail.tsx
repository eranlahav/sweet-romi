import React, { useRef } from "react";
import { Donut } from "./illustrations";
import { MentorDock, type MentorDockProps } from "./MentorDock";
import { BookIcon, CalendarIcon, ChefHatIcon, FlaskIcon, HomeIcon } from "./NavIcons";
import type { ScreenId } from "../navigation/router";

export interface NavItemDef {
  id: ScreenId;
  label: string;
  shortLabel: string;
  icon: (size: number) => React.ReactNode;
}

export const NAV_ITEMS: NavItemDef[] = [
  { id: "today", label: "היום שלי", shortLabel: "היום", icon: (s) => <HomeIcon size={s} /> },
  { id: "journey", label: "המסע השבועי", shortLabel: "מסע", icon: (s) => <CalendarIcon size={s} /> },
  { id: "cooking", label: "מצב הכנה", shortLabel: "הכנה", icon: (s) => <ChefHatIcon size={s} /> },
  { id: "recipes", label: "ספר המתכונים", shortLabel: "מתכונים", icon: (s) => <BookIcon size={s} /> },
  { id: "lab", label: "המעבדה שלי", shortLabel: "מעבדה", icon: (s) => <FlaskIcon size={s} /> },
];

/**
 * Landscape Tablet floating NavRail (HANDOFF §6.2, screenshots/01-today.png).
 * Long-pressing the brand mark for 2 seconds opens the Parent PIN sheet (HANDOFF §12 #2).
 */
export function NavRail({
  activeScreen,
  onNavigate,
  mentorBubble,
  dockProps,
  onOpenParentPin,
}: {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  mentorBubble?: string;
  dockProps: Omit<MentorDockProps, "layout">;
  onOpenParentPin: () => void;
}) {
  const longPressTimerRef = useRef<number | null>(null);

  const startLongPress = () => {
    cancelLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      onOpenParentPin();
    }, 2000);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <aside className="nav-rail-v2 glass" aria-label="ניווט ראשי">
      <button
        type="button"
        className="nav-rail-v2__brand"
        aria-label="הסטודיו של רומי (לחיצה ארוכה לאזור הורים)"
        onPointerDown={startLongPress}
        onPointerUp={cancelLongPress}
        onPointerLeave={cancelLongPress}
        onPointerCancel={cancelLongPress}
        onClick={() => onNavigate("today")}
      >
        <span className="nav-rail-v2__brand-icon">
          <Donut flavor="pink" size={38} />
        </span>
        <span className="nav-rail-v2__brand-text">
          <span className="nav-rail-v2__brand-title">הסטודיו</span>
          <span className="nav-rail-v2__brand-sub">של רומי</span>
        </span>
      </button>

      <nav className="nav-rail-v2__list">
        {NAV_ITEMS.map((item) => {
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-rail-v2__item ${active ? "nav-rail-v2__item--active" : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={() => onNavigate(item.id)}
            >
              {item.icon(24)}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {import.meta.env.DEV && (
        <button
          type="button"
          className={`nav-rail-v2__dev-btn ${activeScreen === "spike" ? "nav-rail-v2__dev-btn--active" : ""}`}
          onClick={() => onNavigate("spike")}
        >
          ספייק שלב 0 (DEV)
        </button>
      )}

      <div className="nav-rail-v2__bottom">
        {mentorBubble && (
          <div className="nav-rail-v2__bubble" role="note">
            {mentorBubble}
          </div>
        )}
        <MentorDock {...dockProps} layout="stack" />
      </div>
    </aside>
  );
}
