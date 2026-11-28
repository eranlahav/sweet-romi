# Design v2 · Romi's Pastry Studio — handoff package

Approved visual direction: **"Joyful & Young"**. The palette comes from Chef Noa (berry, chocolate, peach, cream, sage); the inspiration added soft pink-lilac glass, pill buttons and glossy food illustrations.

**Read in this order**
1. `HANDOFF.md` — the full spec (tokens, components, screens, safety, a11y).
2. `DEV-TASKS.md` — 12 ordered PRs with acceptance criteria.
3. `screenshots/` — what it should look like (2× PNG).
4. `previews/` — the same screens as static HTML with exact inline values (open in Chrome; they need network for Google Fonts).

**Files**
- `tokens.css` → becomes `apps/web/src/styles/tokens.css` (keeps the old variable names as aliases).
- `assets/mentor/` → 13 Chef Noa cut-outs (temporary quality; see HANDOFF §6.6).
- `assets/illustrations/` → donuts ×5 + flour, yeast, jam jar, powdered sugar, strawberry (SVG).

**Do not change without the owner (Eran):** the safety behavior in HANDOFF §8, the Mentor Dock state precedence, and the v1-is-never-overwritten rule.

Supersedes the visuals of `docs/romi-design-handoff.md` (v1). Its behavior notes are merged into HANDOFF §6.1 and §8.
