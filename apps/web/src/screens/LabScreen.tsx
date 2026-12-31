import React, { useEffect, useRef, useState } from "react";
import {
  parseMultiTasterHebrewFeedback,
  SEED_TASTERS,
  type RecipeVersion,
} from "@sweet-romi/shared";
import {
  Chip,
  GlassButton,
  GlassCard,
  Num,
  PillButton,
  Sprinkles,
} from "../components/primitives";
import { Donut } from "../components/illustrations";
import {
  computeAverageScore,
  formatAverageScore,
  type TasterScoreMap,
} from "./lab-helpers";
import noaTaste from "../assets/mentor/noa-taste.webp";

const CONCLUSION_STORAGE_KEY = "sweet-romi-lab-conclusion-v1";
const TASTER_TONES = ["peach", "lilac", "sage", "berry"] as const;

const SKILL_STICKERS = [
  { id: "yeast-dough-kneading", label: "לישה", earned: true, icon: "check" as const },
  { id: "proofing-control", label: "התפחה", earned: false, icon: "clock" as const },
  { id: "glaze-consistency", label: "גלייז", earned: false, icon: "spark" as const },
];

/**
 * המעבדה שלי — Lab & Tasters' Club (HANDOFF §7.6, §8 #5-#6, screenshots/05-lab-tasters.png).
 */
export function LabScreen({
  versions,
  feedbackSentence,
  parsedFeedback,
  v2Notes,
  onFeedbackSentenceChange,
  onParseFeedback,
  onCreateV2,
}: {
  versions: RecipeVersion[];
  feedbackSentence: string;
  parsedFeedback: Array<{ tasterName: string; overallScore: number }>;
  v2Notes: string;
  onFeedbackSentenceChange: (val: string) => void;
  onParseFeedback: () => void;
  onV2NotesChange: (val: string) => void;
  onCreateV2: (idempotencyKey: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [conclusion, setConclusion] = useState<string>(() => {
    try {
      return localStorage.getItem(CONCLUSION_STORAGE_KEY) ?? "";
    } catch {
      return "";
    }
  });

  // Initial seed scores matching 05-lab-tasters.png (אבא 8, אמא 7, סבתא 9, אח עוד לא טעם)
  const [scores, setScores] = useState<TasterScoreMap>({
    אבא: 8,
    אמא: 7,
    סבתא: 9,
  });
  const [editingTaster, setEditingTaster] = useState<string | null>(null);

  // Merge server-parsed feedback when available
  useEffect(() => {
    if (parsedFeedback.length === 0) return;
    setScores((prev) => {
      const next = { ...prev };
      for (const entry of parsedFeedback) {
        next[entry.tasterName] = entry.overallScore;
      }
      return next;
    });
  }, [parsedFeedback]);

  // Debounced autosave for Romi's conclusion
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(CONCLUSION_STORAGE_KEY, conclusion);
      } catch {
        // ignore storage errors
      }
    }, 350);
    return () => window.clearTimeout(id);
  }, [conclusion]);

  const orderedTasters = [
    SEED_TASTERS.find((t) => t.id === "dad"),
    SEED_TASTERS.find((t) => t.id === "mom"),
    SEED_TASTERS.find((t) => t.id === "grandma"),
    SEED_TASTERS.find((t) => t.id === "brother"),
  ].filter(Boolean) as typeof SEED_TASTERS;

  const avgScore = computeAverageScore(scores);
  const hasV2 = versions.some((v) => v.versionNumber >= 2);
  const v2IdempotencyKey = `create-v2-${versions[0]?.id ?? "v1"}`;

  function handleLocalQuickParse() {
    const localEntries = parseMultiTasterHebrewFeedback(feedbackSentence);
    if (localEntries.length > 0) {
      setScores((prev) => {
        const next = { ...prev };
        for (const e of localEntries) {
          next[e.tasterName] = e.overallScore;
        }
        return next;
      });
    }
    onParseFeedback();
    setEditingTaster(null);
  }

  return (
    <div className="lab-screen">
      {/* Header (60px) */}
      <header className="today-header">
        <div>
          <div className="today-header__date">אחרי הטעימה</div>
          <h1 className="today-header__title">המעבדה שלי</h1>
        </div>
        <Chip
          variant="white"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="3" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
          }
        >
          <Num>v1</Num> · נאפתה ב-<Num>29.11</Num>
        </Chip>
      </header>

      {/* Two-column body */}
      <div className="lab-body">
        {/* Start column (440px): Photo Card + Conclusion */}
        <div className="lab-col-start">
          <GlassCard className="lab-photo-card">
            <div className="lab-photo-media">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="צילום הדונאטס של רומי"
                  width={440}
                  height={300}
                  loading="lazy"
                  className="lab-photo-media__img"
                />
              ) : (
                <>
                  <Sprinkles seed={31} count={10} />
                  <span className="lab-photo-plate" aria-hidden="true" />
                  <div className="lab-photo-donut lab-photo-donut--pink" aria-hidden="true">
                    <Donut flavor="pink" size={146} rotate={-8} />
                  </div>
                  <div className="lab-photo-donut lab-photo-donut--vanilla" aria-hidden="true">
                    <Donut flavor="vanilla" size={126} rotate={20} />
                  </div>
                  <div className="lab-photo-donut lab-photo-donut--choco" aria-hidden="true">
                    <Donut flavor="chocolate" size={108} rotate={-30} />
                  </div>
                  <span className="lab-photo-placeholder-chip">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </svg>
                    מקום לצילום של רומי
                  </span>
                </>
              )}

              {/* NON-NEGOTIABLE (HANDOFF §8 #5): Always visible */}
              <div className="lab-photo-disclaimer">
                <Chip
                  variant="white"
                  compact
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  }
                >
                  בדיקת מראה בלבד · לא טעם ולא בטיחות
                </Chip>
              </div>
            </div>

            <div className="lab-photo-footer">
              <span className="lab-photo-footer__title">הדונאטס הראשונים</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                aria-label="העלאת צילום חדש"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = URL.createObjectURL(file);
                  setPhotoUrl(url);
                }}
              />
              <button
                type="button"
                className="lab-camera-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
                צילום חדש
              </button>
            </div>
          </GlassCard>

          <GlassCard className="lab-conclusion-card">
            <label htmlFor="lab-conclusion" className="lab-conclusion-card__label">
              המסקנה שלי
            </label>
            <textarea
              id="lab-conclusion"
              className="lab-conclusion-card__textarea"
              placeholder="מה למדתי? מה הייתי משנה בפעם הבאה?"
              value={conclusion}
              onChange={(e) => setConclusion(e.target.value)}
            />
          </GlassCard>
        </div>

        {/* End column (flex): Tasters' Club + Mentor Suggestion + Skills */}
        <div className="lab-col-end">
          {/* Tasters' Club */}
          <section className="lab-tasters-section">
            <div className="lab-tasters-header">
              <h2 className="lab-tasters-header__title">מועדון הטועמים</h2>
              {avgScore !== null && (
                <Chip
                  variant="berry"
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
                    </svg>
                  }
                >
                  ממוצע <Num>{formatAverageScore(avgScore)}</Num>
                </Chip>
              )}
            </div>

            <div className="lab-tasters-grid">
              {orderedTasters.map((taster, idx) => {
                const score = scores[taster.name];
                const tone = TASTER_TONES[idx % TASTER_TONES.length];
                return (
                  <button
                    key={taster.id}
                    type="button"
                    className="glass lab-taster-card"
                    onClick={() => setEditingTaster(taster.name)}
                  >
                    <span className={`lab-taster-card__avatar lab-taster-card__avatar--${tone}`}>
                      {taster.name}
                    </span>
                    {score !== undefined ? (
                      <div dir="ltr" className="lab-taster-card__score">
                        <span className="lab-taster-card__num">{score}</span>
                        <span className="lab-taster-card__denom">/10</span>
                      </div>
                    ) : (
                      <span className="lab-taster-card__empty">עוד לא טעם</span>
                    )}
                    <span className="lab-taster-card__pref">{taster.preferences[0]}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Chef Emily Mentor Suggestion Card */}
          <section className="lab-mentor-card">
            <img
              src={noaTaste}
              alt=""
              aria-hidden="true"
              width={180}
              height={200}
              loading="lazy"
              className="lab-mentor-card__art"
            />
            <p className="lab-mentor-card__quote">
              {v2Notes && v2Notes.includes("אבא")
                ? v2Notes
                : "אבא רוצה פחות מתוק, אח רוצה יותר ריבה. אולי זה הכיוון לגרסה 2?"}
            </p>
            <PillButton
              size="md"
              className="lab-mentor-card__cta"
              disabled={hasV2}
              onClick={() => onCreateV2(v2IdempotencyKey)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
              </svg>
              {hasV2 ? (
                <>
                  גרסה <Num>v2</Num> נוצרה!
                </>
              ) : (
                <>
                  יצירת גרסה <Num>v2</Num>
                </>
              )}
            </PillButton>
            <span className="lab-mentor-card__lock-note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="3" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <Num>v1</Num> נשמרת כמו שהיא
            </span>
          </section>

          {/* Skills Collection */}
          <GlassCard className="lab-skills-card">
            <h3 className="lab-skills-card__title">אוסף המיומנויות</h3>
            <div className="lab-skills-list">
              {SKILL_STICKERS.map((skill) => (
                <div key={skill.id} className="lab-skill-sticker">
                  <span
                    className={`lab-skill-sticker__circle ${
                      skill.earned ? "lab-skill-sticker__circle--earned" : ""
                    }`}
                    aria-hidden="true"
                  >
                    {skill.icon === "check" && (
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7" />
                      </svg>
                    )}
                    {skill.icon === "clock" && (
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#B9A3B0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                    )}
                    {skill.icon === "spark" && (
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#B9A3B0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
                      </svg>
                    )}
                  </span>
                  <span
                    className={`lab-skill-sticker__label ${
                      skill.earned ? "lab-skill-sticker__label--earned" : ""
                    }`}
                  >
                    {skill.label}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Taster Feedback Sheet Modal */}
      {editingTaster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`משוב של ${editingTaster}`}
          className="lab-feedback-backdrop"
          onClick={() => setEditingTaster(null)}
        >
          <div
            className="glass lab-feedback-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="lab-feedback-sheet__title">ציון של {editingTaster}</h3>
            <div className="lab-feedback-scores" role="group" aria-label="בחירת ציון">
              {[5, 6, 7, 8, 9, 10].map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`qty-selector__btn qty-selector__btn--circle ${
                    scores[editingTaster] === val ? "qty-selector__btn--selected" : ""
                  }`}
                  onClick={() => {
                    setScores((prev) => ({ ...prev, [editingTaster]: val }));
                    setEditingTaster(null);
                  }}
                >
                  <Num>{val}</Num>
                </button>
              ))}
            </div>

            <div className="lab-feedback-voice">
              <label htmlFor="lab-voice-feedback" className="lab-feedback-voice__label">
                או עדכון כמה טועמים במשפט אחד:
              </label>
              <input
                id="lab-voice-feedback"
                className="input"
                value={feedbackSentence}
                onChange={(e) => onFeedbackSentenceChange(e.target.value)}
              />
              <div className="row" style={{ marginTop: 10, justifyContent: "flex-end" }}>
                <GlassButton size="md" onClick={() => setEditingTaster(null)}>
                  סגירה
                </GlassButton>
                <PillButton size="md" onClick={handleLocalQuickParse}>
                  שמירה
                </PillButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
