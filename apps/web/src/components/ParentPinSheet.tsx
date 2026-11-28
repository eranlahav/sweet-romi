import React, { useState } from "react";
import { GlassButton, GlassCard, PillButton } from "./primitives";

/**
 * Parent PIN verification sheet opened via 2-second long-press on the brand mark (HANDOFF §12 #2).
 * Never stores or hard-codes the PIN on the client; verifies via POST /api/parent/verify-pin.
 */
export function ParentPinSheet({
  open,
  onClose,
  onVerified,
}: {
  open: boolean;
  onClose: () => void;
  onVerified: (parentModeUntilMs: number) => void;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/parent/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        parentModeUntilMs?: number;
        reason?: string;
      };
      if (!data.ok) {
        setError(data.reason ?? "הקוד לא נכון. נסו שוב.");
        return;
      }
      setPin("");
      onVerified(data.parentModeUntilMs ?? Date.now() + 15 * 60_000);
      onClose();
    } catch {
      setError("לא ניתן להתחבר לשרת לאימות הקוד כרגע.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-pin-title"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(59, 34, 25, 0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        zIndex: 80,
      }}
      onClick={onClose}
    >
      <GlassCard
        style={{ width: "100%", maxWidth: 400, background: "var(--surface-glass-solid)" }}
        as="div"
      >
        <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
          <h2
            id="parent-pin-title"
            style={{ fontFamily: "var(--font-display)", margin: "0 0 8px", fontSize: 26 }}
          >
            אזור הורים
          </h2>
          <p style={{ margin: "0 0 14px", color: "var(--color-cocoa)", fontSize: 15 }}>
            הזינו קוד הורה (4–8 ספרות) לאימות מול השרת.
          </p>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            className="input"
            placeholder="קוד הורה"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            aria-label="קוד הורה"
          />
          {error && (
            <p role="alert" style={{ color: "var(--color-amber-ink)", fontWeight: 600, margin: "8px 0 0" }}>
              {error}
            </p>
          )}
          <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "flex-end" }}>
            <GlassButton size="md" onClick={onClose}>
              ביטול
            </GlassButton>
            <PillButton type="submit" size="md" tone="amber" disabled={submitting || pin.length < 4}>
              אישור הורה
            </PillButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
