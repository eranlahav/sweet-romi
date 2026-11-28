# Design v2 — Implementation Plan

Work top to bottom; each task is one PR. Run `pnpm verify` (typecheck + test + build) before every PR. Reference: `HANDOFF.md` (section numbers in brackets) and `previews/` / `screenshots/`.

Global definition of done for every UI task:
- Matches the preview at 1180×820 and still fits 1024×768 without vertical scroll (landscape screens).
- RTL correct; numbers via `<Num>`; logical CSS only.
- All targets ≥ 56 px; keyboard focus visible; no axe-core violations of serious/critical level.
- No hard-coded copy that should come from data (§7 *(data)* markers).

---

## Task 1 — Foundations
- Replace the `:root` in `apps/web/src/styles/tokens.css` with `design-v2/tokens.css` (keep the existing component classes compiling through the aliases).
- Add `@fontsource/fredoka` + `@fontsource/rubik`; import the Hebrew + Latin subsets in `main.tsx` [§4.1]; precache `woff2`.
- Copy `design-v2/assets/` to `apps/web/src/assets/` (Noa → convert to WebP) and illustrations to React components with `useId()`-suffixed ids [§6.5].
- Add `<WorldBackground variant>`, `<Sphere>`, `<Sprinkles>`, `<Num>`, `GlassCard`, `PillButton`, `GlassButton`, `Chip` [§5.3, §6.4].
- Update `index.html` `theme-color` to `#FBEEF3` and the manifest `background_color`/`theme_color`.

**Accept:** a `/dev/kitchen-sink` route (dev only) renders every primitive, all 5 donut flavors and all 6 ingredient illustrations, side by side with no id collisions.

## Task 2 — Shared model additions
- `RecipeStepSchema`: add optional `highlightedAmounts: { ingredientId, amount, unit }[]` and `kicker: string`.
- Update `scaleRecipeVersion` to scale `highlightedAmounts` with the same per-ingredient behavior as the ingredient list.
- Seed: fill both fields for the 5 donut steps (step 5: `170 °C`, `1.5 דקות`).
- Tests: scaling 4/6/8 keeps the highlighted amounts in sync with the ingredients (yeast non-linear).

**Accept:** `pnpm test` covers the new fields; nothing in the UI parses `highlightedAmount` strings except as a fallback.

## Task 3 — MentorDock
- New `components/MentorDock.tsx` [§6.1]: 4 states × 3 layouts, SVG ring and badge exactly as `previews/08-mentor-dock-states.html`.
- `useDockState()` hook that derives the state from the real mic, TTS and safety flags (paused > listening > speaking > idle).
- Push-to-talk (pointer down/up, with pointer capture) and tap mode for cooking.
- Delete `MentorAvatar.tsx` once nothing imports it.

**Accept:** unit tests for `useDockState` precedence; the listening state never renders when `getUserMedia` is rejected (mock); reduced motion disables both animations; a Storybook-like dev route shows the 12 combinations and matches screenshot `08`.

## Task 4 — App shell & navigation
- Split `App.tsx` into `AppShell`, `NavRail` (landscape), `BottomNav` (portrait/phone), and one component per screen. Use a tiny router (hash or `useState` + `history.pushState`) so Back works in the PWA.
- Breakpoint switch at `(orientation: portrait) or (max-width: 999px)` [§5.1].
- Rail: brand, 5 items, mentor bubble slot, `MentorDock layout="stack"`. Bottom nav: glass pill + `MentorDock layout="orb"` floating above it.
- Hide the "spike" tab behind `import.meta.env.DEV`.
- Long-press (2 s) on the brand mark opens the parent PIN sheet [§12 #2].

**Accept:** navigation works by touch and keyboard; rotating the tablet swaps rail ↔ bottom nav without losing screen state.

## Task 5 — היום שלי (Home)
Build §7.1 from the data: greeting, week day index, hero with `StepDots`, next-action card, `QuantitySelector` + mini-donut grid, missing-items card with illustrations and the approval chips, mentor bubble.

**Accept:** matches `screenshots/01-today.png`; changing 4/6/8 updates the quantities used by Cooking mode and Recipe Book (single source of state); toggling a shopping row persists.

## Task 6 — Cooking mode (regular step)
§7.3: full-screen layout, top bar, main card with quantity tiles (from `highlightedAmounts`), timer (drift-free via `endsAtMs`, keeps running in the background, `aria-live` on finish + an optional chime), tip card, footer with `MentorDock pill`. Screen Wake Lock. Last step → "סיימנו!" → Lab.

**Accept:** matches `screenshots/03a-cooking-mode.png`; Prev/Next/Exit work with the dock in every state; reloading mid-session restores the step and the running timer.

## Task 7 — Adult Gate (safety-critical)
§7.4 + §8: gate screen, PIN panel (4–8 digits, dots grow), server verification, error and lock-out states, warm background, dock forced to `paused`, voice teardown on entry, guard on every path into a hazardous step, parent-mode expiry.

**Accept (all required):**
- Unit test: `next()` into step 5 without confirmation → gate, not step 5.
- Voice command "הבא" during the gate does nothing; the mic track is stopped (mock asserts `track.stop()` was called) and the voice WS sends nothing.
- Reload on the gate stays on the gate.
- Wrong PIN shows the error; the server lock-out disables the keypad; correct PIN → step 5 with the amber "הורה אישר" chip and the dock still `paused`.
- Leaving step 5 → step 6 re-enables voice; returning to step 5 after `parentModeUntilMs` → gate again.
- Matches `screenshots/03b-adult-gate.png`.

## Task 8 — המסע השבועי (Weekly Journey)
§7.2: day strip from `weekStartIso` with the 5 variants, detail panel with step chips, v1→v2 card. Tapping a day swaps the detail.

**Accept:** matches `screenshots/02-weekly-journey.png`; Monday/Thursday render blocked from `Availability`; today has `aria-current="date"`.

## Task 9 — ספר המתכונים (Recipe Book)
§7.5: recipe list with tier chips, version stage (swipe + arrow buttons), stats, quantity pills, ingredient list scaled, equipment and safety chips, "מתחילים לאפות".

**Accept:** matches `screenshots/04-recipe-book.png`; v1 shows the lock and has no edit affordances; switching to v2 swaps the illustration, the stats and the ingredients.

## Task 10 — המעבדה (Lab & Tasters)
§7.6: photo card with the permanent "appearance only" chip, camera input, conclusion autosave, tasters' cards + feedback sheet, average, mentor suggestion card, "יצירת גרסה v2" (creates a draft, never mutates v1), skills stickers from `SkillProgress`.

**Accept:** matches `screenshots/05-lab-tasters.png`; creating v2 twice does not create duplicates (idempotency key); the "/10" score reads correctly in RTL.

## Task 11 — Phone & portrait polish
§7.7 + portrait (§5.1, §12 #1). Fixed cooking footer above `env(safe-area-inset-bottom)`; Adult Gate stacks without hiding the keypad.

**Accept:** matches `screenshots/06-phone-today.png` and `07-phone-cooking.png` at 390×844; tested on an iPad in portrait and on an Android phone.

## Task 12 — QA pass
- Accessibility checklist §10 (VoiceOver + TalkBack).
- Performance §11: ≤ 6 blurred surfaces per screen, Lighthouse PWA installable, works offline.
- Visual diff of every screen against `screenshots/` (Playwright `toHaveScreenshot` with a 2% threshold, fonts loaded).
- Kitchen test at 1 m with flour-dusted hands (manual, with Eran and Romi).
