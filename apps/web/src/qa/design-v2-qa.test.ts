import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";

const WEB_ROOT = resolve(__dirname, "../..");
const REPO_ROOT = resolve(WEB_ROOT, "../..");

function listSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...listSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith(".test.ts")) {
      results.push(full);
    }
  }
  return results;
}

describe("Design v2 QA Invariants (HANDOFF §8, §10, §11)", () => {
  it("index.html sets lang=he, dir=rtl, viewport-fit=cover, and PWA manifest", () => {
    const html = readFileSync(join(WEB_ROOT, "index.html"), "utf8");
    expect(html).toContain('lang="he"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("viewport-fit=cover");
    expect(html).toContain('rel="manifest"');
  });

  it("tokens.css uses logical CSS properties only and sets contain: strict on blobs", () => {
    const css = readFileSync(join(WEB_ROOT, "src/styles/tokens.css"), "utf8");
    const physicalMatches = css.match(
      /(margin|padding|border)-(left|right)\s*:|text-align\s*:\s*(left|right)\b/g
    );
    expect(physicalMatches).toBeNull();
    expect(css).toContain("contain: strict;");
    expect(css).toContain("@supports not");
  });

  it("mentor chef name is consistently שף אמילי (zero נועה in runtime sources)", () => {
    const webFiles = listSourceFiles(join(WEB_ROOT, "src"));
    const sharedFiles = listSourceFiles(join(REPO_ROOT, "packages/shared/src"));
    for (const file of [...webFiles, ...sharedFiles]) {
      const content = readFileSync(file, "utf8");
      expect(content, `Unexpected נועה in ${file}`).not.toContain("נועה");
    }
  });

  it("non-dock images declare explicit width, height, and loading=lazy (HANDOFF §11)", () => {
    const targets = [
      join(WEB_ROOT, "src/screens/LabScreen.tsx"),
      join(WEB_ROOT, "src/screens/WeeklyJourneyScreen.tsx"),
      join(WEB_ROOT, "src/screens/RecipeBookScreen.tsx"),
      join(WEB_ROOT, "src/screens/CookingScreen.tsx"),
      join(WEB_ROOT, "src/components/AdultGateView.tsx"),
    ];
    for (const file of targets) {
      const src = readFileSync(file, "utf8");
      const imgTags = src.match(/<img[\s\S]*?\/>/g) ?? [];
      expect(imgTags.length, `Expected <img> in ${file}`).toBeGreaterThan(0);
      for (const tag of imgTags) {
        expect(tag, `Missing width in ${file}`).toMatch(/width=/);
        expect(tag, `Missing height in ${file}`).toMatch(/height=/);
        expect(tag, `Missing loading="lazy" in ${file}`).toContain('loading="lazy"');
      }
    }
  });

  it("SegmentProgress exposes Hebrew step progress aria-label (HANDOFF §10)", () => {
    const src = readFileSync(join(WEB_ROOT, "src/components/SegmentProgress.tsx"), "utf8");
    expect(src).toContain("aria-label={`שלב ${currentIndex + 1} מתוך ${total}`}");
  });
});
