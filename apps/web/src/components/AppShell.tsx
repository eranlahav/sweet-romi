import React, { useState } from "react";
import { WorldBackground, type WorldVariant } from "./primitives";
import { NavRail } from "./NavRail";
import { BottomNav } from "./BottomNav";
import { ParentPinSheet } from "./ParentPinSheet";
import type { MentorDockProps } from "./MentorDock";
import type { ScreenId } from "../navigation/router";

/**
 * Responsive Tablet/Phone AppShell (HANDOFF §5.1):
 * - Landscape >= 1000px: floating NavRail on inline-start (right) + MentorDock stack
 * - Portrait or < 1000px: floating BottomNav pill + floating MentorDock orb
 * - Cooking Mode (fullScreen): hides navigation chrome completely
 */
export function AppShell({
  activeScreen,
  onNavigate,
  fullScreen = false,
  worldVariant = "blush",
  mentorBubble,
  dockProps,
  toastMessage,
  onParentVerified,
  children,
}: {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  fullScreen?: boolean;
  worldVariant?: WorldVariant;
  mentorBubble?: string;
  dockProps: Omit<MentorDockProps, "layout">;
  toastMessage?: string | null;
  onParentVerified?: (parentModeUntilMs: number) => void;
  children: React.ReactNode;
}) {
  const [pinOpen, setPinOpen] = useState(false);

  return (
    <WorldBackground variant={worldVariant}>
      {toastMessage && (
        <div role="status" className="app-toast">
          {toastMessage}
        </div>
      )}

      {fullScreen ? (
        <main className="app-shell-v2__fullscreen">{children}</main>
      ) : (
        <div className="app-shell-v2">
          <div className="app-shell-v2__rail">
            <NavRail
              activeScreen={activeScreen}
              onNavigate={onNavigate}
              mentorBubble={mentorBubble}
              dockProps={dockProps}
              onOpenParentPin={() => setPinOpen(true)}
            />
          </div>

          <main className="app-shell-v2__main">{children}</main>

          <div className="app-shell-v2__bottom">
            <BottomNav
              activeScreen={activeScreen}
              onNavigate={onNavigate}
              dockProps={dockProps}
            />
          </div>
        </div>
      )}

      <ParentPinSheet
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onVerified={(until) => onParentVerified?.(until)}
      />
    </WorldBackground>
  );
}
