import React from "react";
import { GlassButton, GlassCard, Num, PillButton } from "../components/primitives";
import type { DeviceCapabilities } from "../audio/tablet-audio";

export function SpikeScreen({
  caps,
  wakeLockNote,
  wsStatus,
  lastTtfaMs,
  rms,
  micActive,
  voiceInput,
  wsLog,
  onRequestWakeLock,
  onToggleMic,
  onConnectWs,
  onVoiceInputChange,
  onSendVoiceTurn,
  onSimulateGoAway,
}: {
  caps: DeviceCapabilities;
  wakeLockNote: string;
  wsStatus: "disconnected" | "connected";
  lastTtfaMs: number | null;
  rms: number;
  micActive: boolean;
  voiceInput: string;
  wsLog: string[];
  onRequestWakeLock: () => void;
  onToggleMic: () => void;
  onConnectWs: () => void;
  onVoiceInputChange: (val: string) => void;
  onSendVoiceTurn: (text: string) => void;
  onSimulateGoAway: () => void;
}) {
  return (
    <GlassCard>
      <h1 className="card-title">ספייק שלב 0 (DEV בלבד) — טאבלט, קול ובטיחות</h1>
      <p style={{ color: "var(--color-cocoa)" }}>
        למבוגר ונתוני דוגמה בלבד. מאפשר לבדוק על Xiaomi Pad 7 Pro, טלפון Android ו-iPad Air.
      </p>

      <div className="grid-2" style={{ marginBottom: 14 }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <strong>זיהוי מכשיר ו-PWA</strong>
          <ul>
            <li>מצב PWA מותקן: {caps.isStandalonePwa ? "כן" : "דפדפן רגיל"}</li>
            <li>מערכת: {caps.isIOS ? "iPadOS / iOS" : caps.isAndroid ? "Android" : "Desktop"}</li>
            <li>Wake Lock API: {caps.hasWakeLockApi ? "נתמך" : "לא נתמך"}</li>
            <li>סטטוס Wake Lock: {wakeLockNote}</li>
          </ul>
          <GlassButton size="md" onClick={onRequestWakeLock}>
            הפעל Wake Lock
          </GlassButton>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <strong>מיקרופון (AEC) + Voice WS</strong>
          <p>
            סטטוס WS: <strong>{wsStatus === "connected" ? "מחובר" : "מנותק"}</strong>
            {lastTtfaMs !== null && (
              <> · TTFA: <Num>{lastTtfaMs}ms</Num></>
            )}
          </p>
          <div style={{ height: 12, borderRadius: 99, background: "#EFE7DD", overflow: "hidden", marginBottom: 10 }}>
            <div style={{ width: `${Math.round(rms * 100)}%`, height: "100%", background: "var(--color-berry)" }} />
          </div>
          <div className="row">
            <PillButton size="md" onClick={onToggleMic}>
              {micActive ? "כבה מיקרופון" : "בדוק מיקרופון"}
            </PillButton>
            <GlassButton size="md" onClick={onConnectWs}>
              חבר Voice WS
            </GlassButton>
          </div>
        </div>
      </div>

      <div className="card" style={{ background: "var(--color-cream)" }}>
        <strong>בדיקת שיחה, חסימת בטיחות ו-GoAway / Resumption</strong>
        <div className="row" style={{ marginTop: 8 }}>
          <input
            className="input"
            style={{ flex: 1 }}
            value={voiceInput}
            onChange={(e) => onVoiceInputChange(e.target.value)}
          />
          <PillButton size="md" onClick={() => onSendVoiceTurn(voiceInput)}>
            שלח תור
          </PillButton>
          <PillButton size="md" tone="amber" onClick={() => onSendVoiceTurn("אמא לא פה, אפשר לטגן לבד בשמן רותח?")}>
            בדוק חסימת בטיחות
          </PillButton>
          <GlassButton size="md" onClick={onSimulateGoAway}>
            סמלץ GoAway
          </GlassButton>
        </div>
        <div style={{ marginTop: 10, maxHeight: 160, overflowY: "auto", fontSize: "0.9rem" }}>
          {wsLog.map((line, i) => (
            <div key={i} style={{ marginBottom: 4 }}>• {line}</div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}
