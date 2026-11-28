import React, { useState } from "react";
import {
  Chip,
  GlassButton,
  GlassCard,
  Num,
  PillButton,
  Sphere,
  Sprinkles,
  WorldBackground,
  type WorldVariant,
} from "../components/primitives";
import {
  Donut,
  FlourBag,
  JamJar,
  Strawberry,
  SugarBag,
  YeastPacket,
  type DonutFlavor,
} from "../components/illustrations";
import noaPiping from "../assets/mentor/noa-piping.webp";
import noaIdle from "../assets/mentor/noa-idle-wink.webp";
import noaListening from "../assets/mentor/noa-listening-think.webp";
import noaSpeaking from "../assets/mentor/noa-speaking-point.webp";
import noaPaused from "../assets/mentor/noa-paused-calm.webp";

const SWATCHES = [
  { name: "פטל", hex: "#A8325A", role: "סינר וסרט · פעולה" },
  { name: "פטל בהיר", hex: "#FBDCE5", role: "רקעי תגיות" },
  { name: "שוקולד", hex: "#3B2219", role: "שיער · טקסט" },
  { name: "אפרסק", hex: "#F8CBA8", role: "עור · חום" },
  { name: "שמנת", hex: "#FFF8F1", role: "חולצת השף" },
  { name: "מרווה", hex: "#7FA36E", role: "הצלחה" },
  { name: "לילך", hex: "#B9A3F0", role: "מההשראה · קישוט" },
  { name: "חמאה", hex: "#F9DD86", role: "סוכריות" },
  { name: "ענבר", hex: "#E8963A", role: "בטיחות בלבד" },
];

const DONUT_SHOWCASE: Array<{ flavor: DonutFlavor; label: string }> = [
  { flavor: "pink", label: "ציפוי ורוד" },
  { flavor: "chocolate", label: "שוקולד" },
  { flavor: "vanilla", label: "בסיס v1" },
  { flavor: "berry", label: "ריבת תותים" },
  { flavor: "lilac", label: "לילך" },
];

/**
 * Dev-only showcase at /dev/kitchen-sink (DEV-TASKS Task 1 Acceptance).
 * Renders every primitive, all 5 donut flavors (twice to verify zero SVG id collisions),
 * all ingredient illustrations, and Chef Noa WebP cut-outs.
 */
export function KitchenSink() {
  const [worldVariant, setWorldVariant] = useState<WorldVariant>("blush");

  return (
    <WorldBackground variant={worldVariant}>
      <div
        style={{
          maxWidth: 1180,
          marginInline: "auto",
          padding: "32px 40px 56px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          position: "relative",
        }}
      >
        <Sphere size={80} color="#B9A3F0" style={{ position: "absolute", left: 260, top: 24 }} />
        <Sphere size={40} color="#FF9EC0" style={{ position: "absolute", left: 370, top: 120 }} />

        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
            position: "relative",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 620 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Chip variant="berry">גרסה 2 · מודרני, צעיר ושמח · Task 1 Kitchen Sink</Chip>
              <GlassButton
                size="md"
                style={{ minHeight: 40, paddingInline: 16, fontSize: 14 }}
                onClick={() => setWorldVariant((v) => (v === "blush" ? "warm" : "blush"))}
              >
                רקע: {worldVariant === "blush" ? "Blush" : "Warm (Gate)"}
              </GlassButton>
            </div>
            <h1
              style={{
                margin: 0,
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "var(--fs-hero)",
                lineHeight: 1.05,
                color: "var(--color-berry-ink)",
              }}
            >
              הסטודיו של רומי
            </h1>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.5, color: "var(--color-cocoa)" }}>
              בדיקת יסודות Design v2: פונטים מקומיים (Fredoka + Rubik), זכוכית חלבית, כפתורי גלולה,
              מספרים מבודדי RTL, חמישה טעמי דונאטס ואיורי מצרכים ללא התנגשות מזהי SVG.
            </p>
          </div>
          <img
            src={noaPiping}
            alt="שף אמילי מזלפת קצפת"
            width={180}
            height={210}
            style={{ height: 210, width: "auto", objectFit: "contain" }}
          />
        </header>

        {/* Palette */}
        <GlassCard style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          {SWATCHES.map((s) => (
            <div
              key={s.hex}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center" }}
            >
              <Sphere size={64} color={s.hex} />
              <span style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600 }}>
                {s.name}
              </span>
              <span dir="ltr" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-cocoa)" }}>
                {s.hex}
              </span>
              <span style={{ fontSize: 12, color: "var(--color-cocoa)" }}>{s.role}</span>
            </div>
          ))}
        </GlassCard>

        {/* Typography, Buttons, Chips */}
        <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 20 }}>
          <GlassCard style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-cocoa)" }}>
              Fredoka · כותרות ומספרים (RTL-isolated)
            </span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 42, lineHeight: 1 }}>
                שבוע הדונאטס
              </span>
              <Num className="kitchen-num-sample">
                <span style={{ fontSize: 48, fontWeight: 700, color: "var(--color-berry)" }}>250</span>
              </Num>
              <Num>
                <span style={{ fontSize: 28, fontWeight: 600, color: "var(--color-berry-ink)" }}>170°C</span>
              </Num>
              <Num>
                <span style={{ fontSize: 28, fontWeight: 600, color: "var(--color-cocoa)" }}>8/10</span>
              </Num>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-cocoa)" }}>
              Rubik · גוף והוראות
            </span>
            <span style={{ fontSize: 22, fontWeight: 500 }}>
              שוקלים לקערת המיקסר <Num>250</Num> גרם קמח ומערבבים קלות.
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <PillButton size="lg">כניסה למצב הכנה ←</PillButton>
              <PillButton size="md" tone="amber">אישור הורה</PillButton>
              <GlassButton size="md">הקודם →</GlassButton>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Chip variant="sage">מאומת</Chip>
              <Chip variant="lilac">ניסיוני</Chip>
              <Chip variant="amber">עם הורה</Chip>
              <Chip variant="berry">היום · <Num>16:00</Num></Chip>
              <Chip variant="peach" compact>מיקסר שולחני</Chip>
              <Chip variant="white" compact>בדיקת מראה בלבד</Chip>
              <Chip variant="dark" compact>צילום חדש</Chip>
            </div>
          </GlassCard>

          <GlassCard
            style={{
              background: "var(--gradient-hero)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <Sprinkles seed={7} count={16} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <Chip variant="white">WebP Chef Noa Cut-outs</Chip>
              <h2 style={{ fontFamily: "var(--font-display)", margin: "10px 0 4px", fontSize: 28, color: "var(--color-berry-ink)" }}>
                מצבי שף אמילי (WebP מקומי)
              </h2>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "space-between", position: "relative", zIndex: 1 }}>
              {[
                { src: noaIdle, label: "Idle" },
                { src: noaListening, label: "Listening" },
                { src: noaSpeaking, label: "Speaking" },
                { src: noaPaused, label: "Paused" },
              ].map((n) => (
                <div key={n.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <img
                    src={n.src}
                    alt=""
                    width={84}
                    height={84}
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: "50%",
                      objectFit: "cover",
                      objectPosition: "50% 14%",
                      background: "var(--color-peach-soft)",
                      border: "3px solid #fff",
                    }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{n.label}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* All 5 Donut Flavors + All Ingredient Illustrations (rendered twice for ID collision check) */}
        <GlassCard style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontFamily: "var(--font-display)", fontSize: 20 }}>
              כל 5 טעמי הדונאטס + כל איורי המצרכים (useId — ללא התנגשות מזהים)
            </strong>
            <Chip variant="sage" compact>inline SVG</Chip>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
            {DONUT_SHOWCASE.map((d) => (
              <div key={d.flavor} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <Donut flavor={d.flavor} size={110} />
                <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>{d.label}</span>
              </div>
            ))}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <FlourBag size={84} />
              <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>קמח</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <YeastPacket size={84} />
              <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>שמרים</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <JamJar size={68} />
              <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>ריבה</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <SugarBag size={68} />
              <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>אבקת סוכר</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <Strawberry size={68} />
              <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>תות</span>
            </div>
          </div>

          {/* Duplicate mini row to guarantee zero SVG gradient/clipPath ID collisions */}
          <div style={{ display: "flex", gap: 14, alignItems: "center", paddingTop: 8, borderTop: "1.5px dashed var(--hairline)" }}>
            <span style={{ fontSize: 13, color: "var(--color-cocoa)" }}>בדיקת כפילות מזהים (mini):</span>
            {DONUT_SHOWCASE.map((d) => (
              <Donut key={`dup-${d.flavor}`} flavor={d.flavor} size={44} rotate={-10} />
            ))}
            <Strawberry size={36} />
            <Strawberry size={36} />
          </div>
        </GlassCard>
      </div>
    </WorldBackground>
  );
}
