import React from "react";
import { WorldBackground } from "../components/primitives";
import { MentorDock } from "../components/MentorDock";
import type { DockLayout, DockState } from "../components/dock-state";

const STATES: DockState[] = ["idle", "listening", "speaking", "paused"];
const LAYOUTS: DockLayout[] = ["pill", "stack", "orb"];

/**
 * Dev-only showcase at /dev/mentor-dock (DEV-TASKS Task 3 Acceptance).
 * Displays all 12 combinations (4 states x 3 layouts) matching screenshots/08-mentor-dock-states.png.
 */
export function MentorDockShowcase() {
  return (
    <WorldBackground variant="blush">
      <div
        style={{
          maxWidth: 1400,
          marginInline: "auto",
          padding: 40,
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "36px 24px",
        }}
      >
        {LAYOUTS.map((layout) =>
          STATES.map((state) => (
            <div
              key={`${state}-${layout}`}
              style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}
            >
              <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>
                {state} · {layout}
              </b>
              <MentorDock state={state} layout={layout} />
            </div>
          )),
        )}
      </div>
    </WorldBackground>
  );
}
