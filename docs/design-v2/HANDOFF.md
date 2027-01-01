# Romi's Pastry Studio — Design v2 Handoff ("Joyful & Young")

Audience: the development agent implementing the UI in `apps/web`.
Status: **approved direction** (owner: Eran). This document is the source of truth for v2; it supersedes the visual sections of `docs/romi-design-handoff.md` (v1 "Editorial"). The safety and behavior rules from that document still apply and are restated in §8.

---

## 0. TL;DR for the implementer

1. Replace the `:root` block in `apps/web/src/styles/tokens.css` with `design-v2/tokens.css` (it keeps the old variable names as aliases, so the current `App.tsx` won't break).
2. Self-host the fonts (Fredoka + Rubik, Hebrew subsets) via `@fontsource` — the PWA must work offline in the kitchen.
3. Break `App.tsx` into the components in §6, then build screens in the order in `DEV-TASKS.md`.
4. Pixel reference: open `previews/*.html` in a browser (with network, for Google Fonts) or look at `screenshots/*.png` (2× PNGs). Every measurement in this doc comes from those files; when the doc and the preview disagree, **the preview wins on visuals, this doc wins on behavior and safety**.
5. All copy is Hebrew, `dir="rtl"`, CSS logical properties only (`margin-inline-start`, `inset-inline-end`, …). Numbers are always LTR-isolated (§4.3).
6. The Mentor Dock `paused` state and the Adult Gate are safety features, not decoration. Read §8 before touching cooking mode.

---

## 1. What's in this folder

| Path | What it is |
|---|---|
| `HANDOFF.md` | This spec: tokens, components, screens, behavior, safety, a11y |
| `DEV-TASKS.md` | Ordered, PR-sized implementation plan with acceptance criteria |
| `tokens.css` | Drop-in token file (+ `.glass`, `.btn-pill`, `.num` primitives) |
| `previews/*.html` | Static, standalone HTML of every screen at its exact size. Inline styles = exact values. Open in Chrome. |
| `screenshots/*.png` | 2× renders of the previews (rendered with the real Fredoka/Rubik fonts) |
| `assets/mentor/*.png` | 13 cut-out expressions of Chef Noa (transparent PNG) |
| `assets/illustrations/*.svg` | Donut set (5 flavors), flour bag, yeast packet, jam jar, powdered sugar, strawberry |

Live design canvas (owner access): https://claude.ai/artifact/JgL2xi7QFEfTa37Z7nbVwj — page "גרסה 2 · שמחה וצעירה".

### Screen index

| # | Preview | Size | Screen |
|---|---|---|---|
| 00 | `00-brand-system.html` | 1180×1000 | Brand board: palette, type, components, dock states, illustration set |
| 01 | `01-today.html` | 1180×820 | היום שלי (Home / Kitchen Display) |
| 02 | `02-weekly-journey.html` | 1180×820 | המסע השבועי |
| 03a | `03a-cooking-mode.html` | 1180×820 | מצב הכנה — regular step |
| 03b | `03b-adult-gate.html` | 1180×820 | מצב הכנה — adult-required step (gate) |
| 04 | `04-recipe-book.html` | 1180×820 | ספר המתכונים |
| 05 | `05-lab-tasters.html` | 1180×820 | המעבדה שלי + מועדון הטועמים |
| 06 | `06-phone-today.html` | 390×844 | Phone — Today |
| 07 | `07-phone-cooking.html` | 390×844 | Phone — Cooking mode |
| 08 | `08-mentor-dock-states.html` | 1400×760 | Mentor Dock: 4 states × 3 layouts |

---

## 2. Design principles (v2)

1. **Joyful, not childish.** Modern product-app aesthetics (soft pink→lilac world, frosted-glass cards, pill buttons, glossy food illustrations, floating spheres and sprinkles), never cartoon UI chrome. Decoration lives in heroes and empty space, never on top of text or controls.
2. **Color comes from Chef Noa.** Berry (apron & ribbon) = action. Chocolate (hair) = text. Peach (skin) = warmth. Cream (jacket) = inner tiles. Sage = success. Lilac (from the inspiration) = decor only. Amber = safety only.
3. **Readable from one metre with floury hands.** Touch targets ≥ 56×56 px everywhere; cooking mode uses 84 px prev/next, 50 px step title, 56 px quantities, 28 px instruction, one instruction per screen, no scrolling.
4. **Noa is always one tap away** (Mentor Dock on every screen) and her face *is* the state indicator.
5. **Gentle gamification only:** progress dots, milestones, skill stickers. No coins, streak pressure or leaderboards.

---

## 3. Tokens

All values are in `tokens.css`. Semantic usage rules:

| Token | Use | Never |
|---|---|---|
| `--color-berry` / `--gradient-cta` | Primary buttons, active nav item, selected quantity, today card | Body text on blush (use `--color-berry-ink`) |
| `--color-berry-ink` | Display titles in heroes, text on `--color-berry-soft` | |
| `--color-chocolate` | All primary text | |
| `--color-cocoa` | Secondary text, meta lines | Text smaller than 13 px |
| `--color-sage-strong` / `-ink` / `-soft` | Done states, "אושר", verified recipe, speaking ring | Primary actions |
| `--color-lilac*` | Decor spheres, "ניסיוני" tag, passive-time chips | Anything interactive |
| `--color-amber*` | **Only** adult-required steps, parent approvals, safety chips | Generic warnings, decoration |
| `--surface-glass` + `.glass` | All cards on the world background | Inside another glass card (no nested blur) |

### 3.1 Contrast rules (checked)

- White on `--color-berry` 6.4:1 ✓. White on the CTA gradient's lightest stop (#B93C67) ≥ 5:1 ✓.
- White on `--color-sage-strong` is used for icons only (glyphs ≥ 16 px).
- `--color-chocolate` on `--color-amber` 5.9:1 ✓ → **amber buttons use dark text, never white.**
- `--color-cocoa` on `--surface-world` ≈ 5.5:1 ✓.
- Pink/lilac decor colors (`--color-lilac`, `#F27AA3`, `#FFB3CC`) are **not** text colors.

---

## 4. Typography & numbers

### 4.1 Families

| Role | Family | Weights |
|---|---|---|
| Display: titles, numbers, button labels, day names | **Fredoka** (has a Hebrew subset, by Hafontia) | 500, 600, 700 |
| Body: instructions, lists, meta | **Rubik** | 400, 500, 600 |
| Fallback | Varela Round → system-ui | |

Install (offline-safe):
```bash
pnpm --filter @sweet-romi/web add @fontsource/fredoka @fontsource/rubik
```
```ts
// apps/web/src/main.tsx
import "@fontsource/fredoka/hebrew-500.css";
import "@fontsource/fredoka/hebrew-600.css";
import "@fontsource/fredoka/hebrew-700.css";
import "@fontsource/fredoka/latin-600.css";   // digits & "v1"/"v2"
import "@fontsource/rubik/hebrew-400.css";
import "@fontsource/rubik/hebrew-500.css";
import "@fontsource/rubik/hebrew-600.css";
import "@fontsource/rubik/latin-500.css";
```
Make sure the font files are included in the PWA precache (vite-plugin-pwa `globPatterns` should include `woff2`).

### 4.2 Scale (tablet landscape)

| Token | px | Example |
|---|---|---|
| `--fs-hero` | 56 / 700 / lh 1 | "שבוע הדונאטס" |
| `--fs-h1` | 42 / 600 | "בוקר טוב, רומי!" |
| `--fs-h2` | 32 / 600 | Next-action title |
| `--fs-h3` | 22 / 600 | Card titles |
| `--fs-body-lg` | 18 / 500 | Hero paragraph |
| `--fs-body` | 17 / 500 | Lists |
| `--fs-label` | 15 / 600 | Chips |
| `--fs-caption` | 13 / 600 | Minimum. Chip-in-row, day dates |
| Cooking: step title / instruction / quantity / timer | 50 / 28 / 56 / 50 | |

Phone and portrait overrides are in `tokens.css` (`@media`).

### 4.3 Numbers inside RTL (mandatory)

Every number, time, temperature and version label is rendered with a `<Num>` component:
```tsx
export const Num = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <bdi className={`num ${className ?? ""}`}>{children}</bdi>
);
```
`.num` = Fredoka, `font-variant-numeric: tabular-nums`, `direction: ltr; unicode-bidi: isolate`.
Examples: `<Num>250</Num> גרם`, `<Num>04:12</Num>`, `<Num>170°C</Num>`, `<Num>v2</Num>`, `<Num>8/10</Num>` (render score and "/10" inside one LTR group so it reads "8/10", not "/10 8").

---

## 5. Layout system

### 5.1 Breakpoints

| Range | Layout |
|---|---|
| Landscape tablet ≥ 1000 px wide (1180×820 iPad Air, 1024×768, Xiaomi Pad 7 Pro landscape) | Floating **NavRail** on the inline-start side (right), Mentor Dock **inside the rail bottom** (`layout="stack"`), content area to its left |
| Portrait tablet (≈ 820×1180) and phone (< 650 px) | Floating **BottomNav** pill (5 items) + Mentor Dock `layout="orb"` floating above it at inline-end (left). Cards stack; two columns where width ≥ 700 px. *(Portrait v2 is specified here but not drawn; follow phone patterns at tablet type sizes.)* |
| Cooking mode (all sizes) | Full screen, no nav. Top bar + content + footer `[Prev] [Dock] [Next]`. Dock `layout="pill"` on tablet, `orb` on phone |

Use CSS grid/flex with `gap`; no fixed heights except the hero (300 px) and the cooking footer (104 px). Everything must fit 1180×820 **and** 1024×768 without vertical scroll (except phone, where light scrolling of content is allowed but the cooking footer is fixed).

### 5.2 Landscape shell geometry (1180×820)

```
┌──────────────────────────────────────────────────────────────┬───────────────┐
│ main: padding 24px (top/bottom), 28px inline-end, 12px start │ NavRail 200px │
│                                                              │ margin 16px   │
│                                                              │ radius 36     │
└──────────────────────────────────────────────────────────────┴───────────────┘
```
Content width at 1180 = **924 px**. Header row 60 px, gap 16 px.

### 5.3 The "world" background

`--surface-world` + 3 large radial blobs (`position:absolute`, `pointer-events:none`, `aria-hidden`):
lilac `#E9DDFB` top-left (620 px), pink `#FFD9E4` bottom-right (620 px), peach `#FFE6D3` top-center (520 px), each `radial-gradient(circle, color 0%, transparent 68%)`. Adult gate uses the warm variant (`--surface-world-warm`, peach/apricot blobs). Implement once as `<WorldBackground variant="blush|warm" />`.

Decorative extras (heroes only): `<Sphere size color />` (radial highlight at 32%/28%) and `<Sprinkles seed count />` (rounded 16×5.5 bars, 6 colors). Always `aria-hidden`, never over text.

---

## 6. Components

Suggested folder: `apps/web/src/components/` (+ `illustrations/`). Props are TypeScript sketches; adapt to the shared types.

### 6.1 `MentorDock` (replace `MentorAvatar.tsx`)

```ts
type DockState = "idle" | "listening" | "speaking" | "paused";
type DockLayout = "pill" | "stack" | "orb";
interface MentorDockProps {
  state: DockState;
  layout: DockLayout;
  onPressStart?: () => void;   // push-to-talk start
  onPressEnd?: () => void;     // push-to-talk release
  onTap?: () => void;          // orb: open full dock sheet / stop speaking
  rms?: number;                // 0..1, optional: drive equalizer bar heights
}
```

| Layout | Size | Avatar | Text | Where |
|---|---|---|---|---|
| `pill` | 300×104, radius 52, padding 8, gap 12 | 88 | sub (13/600) + label (Fredoka 20/600) | Cooking footer (tablet), brand board |
| `stack` | 168×164, radius 32, padding 10, centered column | 96 | centered | Bottom of NavRail |
| `orb` | 96×96, radius 48, padding 6 | 84 | none (visually hidden label for a11y) | Phone / portrait, phone cooking footer |

| State | Noa image | Ring (SVG r=52 in a 112 viewBox) | Badge (bottom corner) | Container | Sub / Label |
|---|---|---|---|---|---|
| `idle` | `noa-idle-wink.png` | white 5px + hairline `#EAD3DC` | none | glass white | שף נועה / **לחצי ודברי** |
| `listening` | `noa-listening-think.png` | berry 8px + 2 pulsing rings (r 52→68, opacity .6→0, 1.4 s, offset 0.7 s) | berry circle + white mic | `#FBDCE5`, 3px berry border, 6px berry halo | נועה מקשיבה / **המיקרופון פעיל** |
| `speaking` | `noa-speaking-point.png` | sage `#5E8F57` 6px | sage + speaker icon | `#E3F0DC`, 3px sage | שף נועה / **נועה מדברת** + 5-bar equalizer |
| `paused` | `noa-paused-calm.png` | amber 7px dashed `14 8` | amber + crossed mic (dark glyph) | `#FFF0DC`, 3px amber, amber halo | המיקרופון כבוי / **מושהה לבטיחות** |

Avatar image: `object-fit: cover; object-position: 50% 14%`, circular, backed by `--color-peach-soft`, inset 6% inside the ring. Exact SVG ring markup: see `previews/08-mentor-dock-states.html` (search `class="mentor-dock"`).

Behavior (non-negotiable, see §8):
- The dock is a single `<button>` with `aria-label="שף נועה: {label}"`, and `aria-pressed` while listening.
- **`paused` overrides every other state.** Derive the state, never set it ad hoc:
  ```ts
  const dockState: DockState =
    safety.voicePaused ? "paused"
    : mic.isActuallyCapturing ? "listening"
    : tts.isPlaying ? "speaking" : "idle";
  ```
- Never show `listening` unless `getUserMedia` succeeded and audio frames are flowing (handle permission denied → stay `idle` + toast "אין גישה למיקרופון").
- If full-duplex is ever enabled (mic open while Noa speaks), keep the listening ring visible during `speaking` (combine: sage ring + berry badge). Today: half-duplex; the mic closes while she speaks.
- In `paused`, a tap does nothing except announce "המיקרופון מושהה עד אישור הורה" (aria-live polite).
- `prefers-reduced-motion`: no pulse, no equalizer animation; keep the static thick ring.
- Normal screens: push-to-talk (press & hold). Cooking mode: tap toggles a continuous conversation started by Romi; the manual Prev/Next buttons always remain.

### 6.2 `NavRail` (landscape)

Glass, `width 200`, `margin 16px` (block) and 16px on the inline-start edge, radius 36, padding `22px 12px 14px`.
- Brand: 46 px berry-soft circle with a 38 px pink donut + "הסטודיו" (Fredoka 21/700) / "של רומי" (Fredoka 15/500, berry).
- 5 items, each a `<button>` 58 px tall, radius pill, icon 24 + label 17. Active = `--gradient-cta`, white, `--shadow-cta`. Inactive = transparent, cocoa.
  Labels: היום שלי · המסע השבועי · מצב הכנה · ספר המתכונים · המעבדה שלי
- Bottom (`margin-top: auto`): optional **mentor bubble** (white, radius 22, 15/500, tail pointing down to the dock) + `MentorDock layout="stack"`.
- Remove the current "spike" tab from the production nav (keep it behind a dev flag).
- Parent area: *not in the rail in v2.* Access via long-press on the brand mark (2 s) → PIN sheet. (Open decision, §12.)

### 6.3 `BottomNav` (portrait / phone)

Floating glass pill: `inset-inline: 12px; bottom: 14px; height: 76px; radius 999`. Five 60×60 round buttons (icon 22 + 11 px label: היום · מסע · הכנה · מתכונים · מעבדה). Active item = `--gradient-cta` circle. Add `padding-bottom: env(safe-area-inset-bottom)` on iPad/phone PWAs.

### 6.4 Primitives

| Component | Spec |
|---|---|
| `GlassCard` | `.glass`, radius 32 (`--radius-card`), padding 20–26. Never nest. |
| `PillButton` | `.btn-pill`. Sizes: `lg` 76 h / 24 px label (home CTA), `xl` 84 h / 26 px (cooking), `md` 64–68 h / 20–22 px. Trailing arrow icon points **left** (forward in RTL). |
| `GlassButton` | Secondary: glass background, chocolate text, same heights. Used for "הקודם", "יציאה". |
| `Chip` | Height 36 (default) / 26–30 (compact), radius pill, 15/600 text, optional 18 px icon. `width: fit-content` (never stretch). Variants: white, berry, sage, amber, lilac, peach, dark. |
| `QuantitySelector` | 3 options (4/6/8). Selected = CTA gradient. Circles 56×56 (home), pills 72×56 (recipe), `flex:1` × 56 (phone). `role="radiogroup"`, each `role="radio"`. Calls `scaleRecipeVersion`. |
| `StepDots` | Home hero: 6 circles 30 px joined by 18×3 px connectors. Done = sage + check; current = white with 5 px berry ring; future = 70% white. |
| `SegmentProgress` | Cooking top bar: 5 bars 14 px tall; current 72 px wide (berry gradient, or amber on adult steps), done sage 44, future white 44. |
| `Timer` | 176 px ring, track `#F6E3EA` 18 px, progress stroke `--gradient-timer`, round caps; value Fredoka 50 tabular. Buttons: two 60 px berry-soft circles (pause, +1 min). Must keep counting when the tab is backgrounded (use `endsAtMs` from `TimerSchema`). |
| `Num` | See §4.3. |

### 6.5 Illustrations

Convert `assets/illustrations/*.svg` to React components (`<Donut flavor="pink|chocolate|vanilla|berry|lilac" size drizzle sprinkles rotate />`, `<FlourBag/>`, `<YeastPacket/>`, `<JamJar/>`, `<SugarBag/>`, `<Strawberry/>`).
**Important:** the SVGs use `<radialGradient id>` and `<clipPath id>`. When several are inline on one page, ids collide → use React `useId()` to suffix every id. All illustrations are `aria-hidden`.
Donut anatomy (for generating more flavors): dough ring radial gradient `#FBD9A3 → #E0A060 → #B06A30`; glaze = wavy path with 5 drips, gradient per flavor (`pink #FFC2D6→#F27AA3→#D2527F`, `berry #EC7CA2→#BD3E69→#8C2348`, `chocolate #9A6045→#5E321F→#3E1E12`, `vanilla #FFFFFF→#FBF1E2→#E9D6B9`, `lilac #E4D9FF→#B9A3F0→#8E73D9`); white specular ellipse at top-left; 26 sprinkles; optional zig-zag drizzle clipped to the glaze; soft berry shadow ellipse below.

### 6.6 Chef Noa images

| File | Use |
|---|---|
| `noa-idle-wink.png` | Dock idle |
| `noa-listening-think.png` | Dock listening |
| `noa-speaking-point.png` | Dock speaking |
| `noa-paused-calm.png` | Dock paused + Adult Gate card |
| `noa-laugh.png` | Weekly Journey "today" card |
| `noa-whisk.png` | Cooking tip card |
| `noa-book.png` | Recipe Book list |
| `noa-taste.png` | Lab mentor card |
| `noa-piping.png` | Brand / onboarding / empty states |
| `noa-cheer.png`, `noa-talk.png`, `noa-surprised.png`, `noa-full-body.png` | Spare: celebrations, onboarding, errors |

⚠️ These are automatic background cut-outs from the AI-generated character sheets (`docs/*Character Sheet.png`) at low resolution (≈220–360 px wide). They are fine for ≤ 120 px avatars at 2× but will look soft as large images on retina. **Before release, replace them with clean 2× exports** (same names, transparent PNG or WebP, ≥ 600 px tall for the large poses). Also confirm the licence/terms of the image generator used for the character.

---

## 7. Screens

Copy below is final unless marked *(data)* = comes from the shared models.

### 7.1 היום שלי — Home (`01-today`)

Layout (content 924 wide): header 60 → hero 300 → row of 3 cards (fills the rest, ≈380).

- **Header:** meta "יום ראשון · 29 בנובמבר" *(data: today, he-IL long date)*; H1 "בוקר טוב, רומי!" *(greeting by time of day: בוקר טוב / צהריים טובים / ערב טוב + `UserProfile.displayName`)*; end chip "יום 2 מתוך 7" *(data: day index in `WeeklyProject.weekStartIso` week)*.
- **Hero** (`--gradient-hero`, radius 40, `--shadow-hero`, overflow hidden): text column 470 px on the inline-start side: chip "אתגר השבוע", title *(data: `WeeklyProject.title` short form)* Fredoka 56/700 berry-ink, paragraph *(data: `goalSummary`)*, `StepDots` *(data: `DailyTask.status` per task; current = first non-done)*. Illustration zone (other side): pink donut 250 px (−14°), chocolate+drizzle 150 px (18°), two strawberries, lilac/peach/pink spheres, sprinkles confined to this zone.
- **Next action** (GlassCard 360 px): chips `היום · {startTime}` (berry, clock) and, if `adultRequired`, "הטיגון עם הורה" (amber, shield); label "הפעולה הבאה"; title *(data: `DailyTask.title` + `<Num>v1</Num>` from recipe version)*; meta "{activeMinutes} דק׳ עבודה · {passiveMinutes} דק׳ התפחה"; `PillButton lg` "כניסה למצב הכנה" → Cooking mode.
- **Quantity** (GlassCard 230 px): "כמה דונאטס?" + `QuantitySelector` (circles) + a 3×2 grid of 44 px mini donuts mirroring the chosen count (4 → 4 donuts, 8 → 4×2 grid), caption "כל הכמויות במתכון מתעדכנות".
- **Missing this week** (GlassCard, flex): "חסר לשבוע"; one row per `ShoppingList.items` (unchecked): 56 px cream tile with an illustration (jam → JamJar, sugar → SugarBag, strawberries → Strawberry, fallback → small donut), name 17/600, chip "אושר" (sage) if `approvedByParent` else "ממתין" (amber), amount below. Tapping the row toggles `checked` (show a sage check in the tile). Max 3 rows; overflow → "ועוד N" link to a full list.
- **Rail bubble** *(data: mentor proactive message for today)*, e.g. "היום לומדים להרגיש מתי הבצק מוכן, לא רק לפי השעון."

### 7.2 המסע השבועי — Weekly Journey (`02-weekly-journey`)

- Header: meta "שבוע הדונאטס · 28.11 – 4.12" *(data)*, H1 "המסע השבועי", legend chips "שלב הורה" (amber) and "יום חסום" (white, lock).
- **Day strip:** 7 equal `DayCard`s (gap 10, height 236, radius 30), starting from `weekStartIso` (Saturday in the seed) and running in RTL order. Card anatomy: day name Fredoka 22, date 13, 72 px illustration circle, title 15/600 (2 lines max, clamp), bottom chip.
  | Variant | Rule | Visual |
  |---|---|---|
  | `done` | task.status = done | Glass + 26 px sage check badge (top, on the *left* corner so it never collides with the name) + chip "הושלם" |
  | `today` | today's date | `--gradient-today`, white text, lifted `translateY(-12px)`, `--shadow-today`, floating white tag "היום" above |
  | `pending` | has a task | Glass, chip with time or "v2 · הורה" (amber if `adultRequired`) |
  | `blocked` | `Availability.isBlockedByActivity` | Diagonal stripes `#F1EAF6/#E8DFF1` (12 px), lock icon, title = `activityLabel` ("חוגים"), chip "חסום" |
  | `free` | no task, not blocked | Transparent + 2 px dashed `#D9C2CC`, spark icon, "יום פנוי", chip "אופציונלי" |
  Illustration per task type: planning → calendar on lilac; bake v1 → vanilla donut; glaze/feedback → pink donut; v2 → berry donut with drizzle.
- **Selected day detail** (GlassCard flex 1.35): chip "היום · ראשון · 16:00", title Fredoka 32, description 17 cocoa (max 380 px), step chips built from `RecipeVersion.steps` ("{title} · {minutes} דק׳"; passive steps lilac, `adultRequired` amber), `PillButton` "למצב הכנה". `noa-laugh.png` 200 px tall anchored to the bottom inline-end corner. Tapping another DayCard swaps this panel (the today card stays highlighted; the selected card gets a 2.5 px berry outline).
- **v1 → v2 card** (GlassCard flex 1): title "מגרסה 1 לגרסה 2", vanilla donut 130 "v1 · בסיס" / "ראשון · נשמרת", arrow in a white 48 px circle, pink donut with drizzle + strawberry "v2 · ריבת תותים" / "רביעי · טיוטה".
- Moving a task ("התפנה לך זמן?") is out of scope for this screen until dependency and parent-availability checks exist (`validateScheduleSlot`).

### 7.3 מצב הכנה — Cooking mode, regular step (`03a-cooking-mode`)

Full screen, padding `20px 32px 22px`, world background. Rows: top bar 64 → content (flex) → footer 104.

- **Top bar:** `GlassButton` "יציאה" (arrow pointing right = back) · center "שלב {n} מתוך {total}" Fredoka 22 + `SegmentProgress` · glass chip with a 40 px pink donut + "{yield} דונאטס".
- **Main card** (glass, radius 40, padding 32×36): kicker chip `שלב {n} · {verb}` (berry, 40 h) *(verb is optional; add a `kicker` field to `RecipeStep`, else show "שלב {n}")*; title Fredoka 50 (`step.title`); instruction Rubik 28/1.5 (`step.instruction`, any amount not shown in a tile is wrapped in `<b>` berry); **quantity tiles** pinned to the bottom: cream tiles (radius 30, inset 1.5 px `#F3E2D6` ring) with a 104 px ingredient illustration + `<Num>` 56 + unit Fredoka 26 + ingredient name 22 cocoa. Max 2 tiles; others stay in the sentence.
  Data: the schema only has `highlightedAmount: "250 גרם קמח · 4 גרם שמרים"`. **Add** `highlightedAmounts?: { ingredientId: string; amount: number; unit: string }[]` to `RecipeStepSchema` (scaled by `scaleRecipeVersion`); fall back to splitting the string on "·" if it's missing.
- **Aside 300 px:** Timer card (label "זמן עבודה" or the timer label; ring; pause/+1 min). Tip card (`--gradient-tip`, radius 32): "הטיפ של נועה" Fredoka 20 + tip 17/500 max 170 px wide (`step.shortExplanation` or the skill's `shortExplanation`), `noa-whisk.png` 190 px tall pinned to the bottom inline-end corner.
- **Footer:** `GlassButton xl` "הקודם" (260×84) · `MentorDock pill` · `PillButton xl` "הבא" (260×84). On the last step, "הבא" becomes "סיימנו!" → Lab.
- Keep the screen awake (`navigator.wakeLock.request("screen")`, re-acquire on `visibilitychange`).

### 7.4 שלב הורה — Adult Gate (`03b-adult-gate`)

Shown whenever `evaluateStepSafety(...)` returns `requireAdultGate: true`. Warm world background, `SegmentProgress` current bar amber.

- **Gate card** (flex, `--gradient-gate`, 3 px amber border, radius 40, `--shadow-amber`, padding 28×32): chip "שלב {n} · עם הורה בלבד" (amber, shield); H1 Fredoka 44 amber-ink "עוצרים רגע. עכשיו תורו של מבוגר." (max 520); paragraph 21/500 "טיגון עמוק בשמן חם. ההדרכה הקולית נעצרה והמיקרופון כבוי עד שההורה מאשר." *(the hazard sentence comes from the step; the mic sentence is fixed)*; two white fact tiles (max 440 wide together): flame icon + `<Num>170°C</Num>` "חום השמן", clock + `<Num>1.5</Num> דקות` "מכל צד" *(data: parse from `highlightedAmounts` of the hazardous step)*; numbered list (36 px amber-ink circles): "קוראים לאבא או לאמא" · "ההורה מקליד את הקוד" · "מטגנים יחד, ההורה ליד הסיר"; `noa-paused-calm.png` 230 px at the bottom inline-end corner with a white bubble "אני מחכה כאן איתך".
- **PIN panel** (glass, 360 px): label "קוד הורה" (Fredoka 24); dots row (22 px circles, amber fill for entered digits) — **show 4 dots and grow up to 8**, the server accepts 4–8 digits (`/api/parent/verify-pin`); keypad 3×4 of 64 px round keys (`dir="ltr"` grid, keys 1–9, blank, 0, backspace with an arrow icon); `aria-label` on every key; button "אישור הורה" (68 h, `--gradient-amber-cta`, **dark text**, lock icon).
  Errors: wrong PIN → shake the dots (160 ms ×3, skip under reduced motion) + text "הקוד לא נכון. נסו שוב." in amber-ink; locked out (server reason) → show the server `reason` and disable the keypad until the time given.
- **Footer:** `GlassButton` "חזרה לשלב {n-1}" · `MentorDock pill state="paused"` · disabled dashed button "נפתח אחרי אישור" (lock).
- On success: `CookingSession.adultConfirmedByParentAt = now`, `state = "active"`, show the regular step layout for the hazardous step **with the amber SegmentProgress and an amber chip "הורה אישר · {time}" in the main card**. The dock stays `paused` for the entire hazardous step (no free voice guidance during frying). Leaving the step and coming back requires the PIN again if the parent-mode window (`parentModeUntilMs`) has expired.

### 7.5 ספר המתכונים — Recipe Book (`04-recipe-book`)

Three columns: list 222 · stage 380 · ingredients (flex).

- **List** (GlassCard): "המתכונים שלי"; `RecipeListItem` (min 96 h, radius 26): 62 px berry-soft circle with a donut, name 15/600, tier chip — `trustTier: "verified"` → "מאומת" (sage); experimental → "ניסיוני · טרם נוסה" (lilac). Selected = white with a 2.5 px berry border. `noa-book.png` pinned to the bottom (decor).
- **Stage** (`--gradient-stage`, radius 40, sprinkles): top row = two 56 px white round buttons (prev/next version) around the label "{lock icon if locked} v1 · נעולה · 1 מתוך 2"; hero donut 250 px for the current version (v1 vanilla, v2 pink+drizzle) with the neighbouring version peeking at 170 px from the edge (carousel affordance; swipeable); title Fredoka 30; chip "מתכון מאומת · הסטודיו של רומי" *(data: `Recipe.source`)*; stats row with 3 columns divided by 1.5 px lines: `yieldCount` "יחידות", Σ`activeMinutes` "דק׳ עבודה", Σ`passiveMinutes` "דק׳ התפחה"; `QuantitySelector` (pills 72×56).
- **Ingredients** (GlassCard): "מצרכים ל-{n} דונאטס"; rows 44 h with a dashed hairline: name 17/500 / `<Num>` 24 berry-ink + unit 14 cocoa (aligned to the inline-end edge); equipment chips (peach, 30 h) from `requiredEquipment`; safety chip "הטיגון רק עם הורה" (amber) if any step is adult-required; `PillButton` "מתחילים לאפות" → Cooking mode with this version and yield.
- Locked versions are read-only (no edit affordances). A draft v2 shows a lilac chip "טיוטה" and an "עריכה" `GlassButton` (out of scope for the first PR).

### 7.6 המעבדה שלי — Lab & Tasters' Club (`05-lab-tasters`)

Two columns: 440 · flex.

- **Photo card** (GlassCard, overflow hidden): a 300 px media area. With a photo: `object-fit: cover`. Empty state (as drawn): radial cream→pink→lilac + white plate + 3 donuts + dark chip "מקום לצילום של רומי". **Always** overlay the white chip "בדיקת מראה בלבד · לא טעם ולא בטיחות" (eye icon) at the top. Footer row: title *(data: experiment title, e.g. "הדונאטס הראשונים")* + dark pill "צילום חדש" (camera) → `<input type="file" accept="image/*" capture="environment">`.
- **My conclusion** (GlassCard): `<label for>` "המסקנה שלי" + textarea (cream, radius 22, 18/1.5, placeholder "מה למדתי? מה הייתי משנה בפעם הבאה?") → `Experiment.conclusions` (autosave, debounced).
- **Tasters' Club:** title "מועדון הטועמים" + chip "ממוצע {avg}" (berry, heart; average of `Feedback.overallScore`, 1 decimal, hide if no scores). 4 `TasterCard`s (glass, radius 28): 60 px colored circle with the name (peach/lilac/sage/berry-soft rotating), score `<Num>8/10</Num>` (Fredoka 44 berry + "/10" 15 cocoa, one LTR group), preference 13 cocoa (`Taster.preferences[0]`). No feedback yet → "עוד לא טעם" in place of the score. Tap → feedback sheet (score 1–10 + liked/improve; uses `parseMultiTasterHebrewFeedback` for voice input).
- **Mentor card** (`--gradient-lab-mentor`, radius 32, `noa-taste.png` 200 px at the bottom inline-end corner): Fredoka 22/500 suggestion *(data: AI summary of the feedback, max ~90 chars)*; `PillButton` "יצירת גרסה v2" (spark icon); note with a lock icon "v1 נשמרת כמו שהיא". Creating v2 = new `RecipeVersion { versionNumber: n+1, parentVersionId: v1.id, status: "draft" }`; v1 must be `locked` and is never mutated.
- **Skills collection** (GlassCard): title "אוסף המיומנויות" + 72 px round stickers per recipe skill: earned (`SkillProgress.level` ∈ practiced|independent) = CTA gradient + white icon + shadow; not yet = dashed `#E3CCD6` ring + muted icon. Labels 14/600.
- NavRail dock shows `speaking` while Noa reads the summary.

### 7.7 Phone (`06`, `07`)

- **Today:** header (meta 14 + H1 32) → hero 200 h (title 30, "שלב 2 מתוך 6", 190 px donut bleeding off the inline-end edge) → next-action card (chips, title 24, CTA 64) → quantity row ("כמה?" + 3 flex pills) → "חסרים 3 מצרכים לשבוע" row button (opens the list) → orb dock at `inset-inline-end:14px; bottom:100px` → BottomNav.
- **Cooking:** 56 px round exit + "שלב 1 מתוך 5" + donut chip; segment bar; main card (kicker chip, title 32, instruction 21, two tiles with 64 px illustrations and 46 px numbers); timer as a pill row (label + `<Num>` 36 berry + 56 px pause); tip card (flex, whisk Noa 150 px); fixed footer `[הקודם 96×72] [orb dock] [הבא flex×72]`. The footer must stay visible: content scrolls above it if needed.
- **Adult Gate on phone** (not drawn): stack the gate card above the PIN panel; the keypad stays fully visible without scrolling (collapse the numbered list into one line "קוראים להורה → קוד → מטגנים יחד").

---

## 8. Safety & behavior requirements (must pass review)

1. **Gate enforcement is logic, not UI.** `evaluateStepSafety` + server PIN verification gate the transition into any step with `adultRequired` or a hazard in `requireAdultForHazardTypes`. Navigation (`next()`), voice commands ("הבא"), deep links and reloads must all go through the same guard. Persisted cooking state (`loadCookState`) must not restore past an unconfirmed gate.
2. **Voice is off during hazardous steps.** Entering a gate: stop mic capture (`track.stop()`), cancel any pending/streaming AI request, stop TTS, close or mute the voice WS. Dock = `paused`. Voice stays off for the whole hazardous step even after the PIN; it resumes only when the next non-hazardous step starts.
3. **No fake mic indicator.** `listening` only when capture is really running (§6.1).
4. **The PIN is never hard-coded or stored on the client.** Limit attempts (the server already rotates/locks; surface its `reason`). PIN entry is not a substitute for the parent physically frying; the copy says so.
5. **Photo analysis is appearance-only.** Never infer taste, doneness, internal texture or food safety from a photo; the overlay chip is always shown.
6. **Recipe integrity:** v1 is locked after cooking; v2 is a new draft that references v1. Quantities shown in cooking mode come from the verified recipe scaled by `scaleRecipeVersion` (non-linear for yeast/egg), never from free AI text.
7. **Allergens:** if `validateAllergens` flags an ingredient, show an amber chip on that ingredient row and on the recipe card (not drawn; reuse the amber chip).

---

## 9. Motion

| Element | Motion | Reduced motion |
|---|---|---|
| Listening ring | 2 rings, r 52→68, opacity .6→0, 1.4 s, staggered 0.7 s | static 8 px ring |
| Speaking equalizer | 5 bars, heights 6↔18 px, 0.7–1.1 s (or driven by `rms`) | static bars |
| Buttons | `scale(.98)` on press, 160 ms | none |
| Screen change | content fade+rise 8 px, 240 ms | none |
| Today day card | lifted state only, no animation loop | — |
| Wrong PIN | dots shake 3× | text only |
| Hero donuts | optional slow float (±4 px, 6 s) | none |

---

## 10. Accessibility checklist

- `lang="he" dir="rtl"` on `<html>`; logical CSS properties only; icons that imply direction (arrows, chevrons) are mirrored for RTL as drawn (forward = left).
- Every control is a real `<button>`/`<a>`/`<input>` with a visible label or `aria-label` (icon-only: exit, timer, keypad, carousel arrows, dock).
- Hit area ≥ 56×56 (keypad keys 64, cooking 84).
- Focus ring: 3 px `--color-berry-ink`, offset 3 px, visible on glass and gradient backgrounds.
- Quantity selector = radiogroup; day strip = list of buttons with `aria-current="date"` on today; segment progress has `aria-label="שלב 1 מתוך 5"`.
- `aria-live="polite"` for timer completion and dock state changes; `role="alert"` for the gate's first render.
- All illustrations, spheres, sprinkles and blobs are `aria-hidden="true"`; Noa images in content have `alt=""` unless they carry meaning (gate: `alt="שף נועה מחכה"`).
- Test with VoiceOver (iPad) and TalkBack (Xiaomi), 200% text zoom, and in a real kitchen at ~1 m.

---

## 11. Performance on tablets

- `backdrop-filter` is expensive on Android tablets: max ~6 blurred surfaces per screen, never nested, and the `@supports` fallback in `tokens.css` uses solid white 94%.
- Blobs: three absolutely-positioned divs with radial gradients (no filters); mark them `contain: strict`.
- Illustrations are inline SVG (no network). Noa images: convert to WebP, add `width`/`height` attributes, `loading="lazy"` except for the dock.
- Precache fonts, Noa images and illustrations in the service worker; the app must open offline.

---

## 12. Known gaps & open decisions

| # | Topic | Proposal |
|---|---|---|
| 1 | Portrait tablet v2 not drawn | Follow §5.1 + phone patterns at tablet type sizes; review with Eran after the first build |
| 2 | Parent area entry point | Long-press the brand mark → PIN sheet (no visible "parents" button in the kid's nav) |
| 3 | `RecipeStep.highlightedAmounts` / `kicker` | Add them as optional fields in `entities.ts` + seed (Task 2 in DEV-TASKS) |
| 4 | Noa image quality | Replace cut-outs with clean exports before release (§6.6) |
| 5 | Mock copy vs data | "שלב 2 מתוך 6", "יום 2 מתוך 7" and the mentor sentences are mock; derive from data/AI |
| 6 | Free day copy | Mock says "סבב נוסף או מנוחה"; production shows "יום פנוי" unless the planner suggests something |
| 7 | 1024×768 | Same layout; the hero drops to 260 px and quantity mini donuts to 36 px if the height doesn't fit |
