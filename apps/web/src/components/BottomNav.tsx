import React from "react";
import { MentorDock, type MentorDockProps } from "./MentorDock";
import { NAV_ITEMS } from "./NavRail";
import type { ScreenId } from "../navigation/router";

/**
 * Portrait Tablet & Phone floating BottomNav + floating Orb MentorDock
 * (HANDOFF §6.3, screenshots/06-phone-today.png).
 */
export function BottomNav({
  activeScreen,
  onNavigate,
  dockProps,
}: {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  dockProps: Omit<MentorDockProps, "layout">;
}) {
  return (
    <>
      <div className="bottom-nav-v2__orb" role="region" aria-label="המנטורית שלי">
        <MentorDock {...dockProps} layout="orb" />
      </div>

      <nav className="bottom-nav-v2 glass" aria-label="ניווט ראשי">
        {NAV_ITEMS.map((item) => {
          const active = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-v2__item ${active ? "bottom-nav-v2__item--active" : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={() => onNavigate(item.id)}
            >
              {item.icon(22)}
              <span className="bottom-nav-v2__label">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
