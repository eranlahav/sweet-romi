import { useCallback, useEffect, useState } from "react";

export type ScreenId = "today" | "journey" | "cooking" | "recipes" | "lab" | "spike";

export const VALID_PRODUCTION_SCREENS: readonly ScreenId[] = [
  "today",
  "journey",
  "cooking",
  "recipes",
  "lab",
];

export function parseScreenFromHash(hash: string, isDev: boolean): ScreenId {
  const clean = hash.replace(/^#\/?/, "").split("?")[0]!.trim();
  if (clean === "spike") {
    return isDev ? "spike" : "today";
  }
  if ((VALID_PRODUCTION_SCREENS as readonly string[]).includes(clean)) {
    return clean as ScreenId;
  }
  return "today";
}

/**
 * Tiny PWA-friendly router using hash URLs + history.pushState / popstate
 * so hardware Back works in installed PWAs and screen rotation never resets state.
 */
export function useAppRouter(isDev: boolean = import.meta.env.DEV) {
  const [screen, setScreen] = useState<ScreenId>(() =>
    parseScreenFromHash(window.location.hash, isDev),
  );

  useEffect(() => {
    const onPop = () => {
      setScreen(parseScreenFromHash(window.location.hash, isDev));
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, [isDev]);

  const navigate = useCallback(
    (next: ScreenId) => {
      const safeNext = next === "spike" && !isDev ? "today" : next;
      const targetHash = safeNext === "today" ? "#today" : `#${safeNext}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState({ screen: safeNext }, "", targetHash);
      }
      setScreen(safeNext);
    },
    [isDev],
  );

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("today");
    }
  }, [navigate]);

  return { screen, navigate, goBack };
}
