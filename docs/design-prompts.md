# פרומפטים לעיצוב ודמות המנטורית — הסטודיו לקונדיטוריה של רומי (`sweet-romi`)

---

## 1. פרומפט ל-Claude Design (עיצוב UI/UX לטאבלט — עברית RTL)

```text
אתה מעצב מוצר בכיר (Product & UI Designer) המתמחה באפליקציות טאבלט (Tablet-First) בעברית RTL ובעיצוב עיתונאי/אדיטוריאלי חם (Editorial Craft).

אנחנו מעצבים את "הסטודיו לקונדיטוריה של רומי" — אפליקציית Web/PWA אישית לטאבלט במטבח (iPad Air + Xiaomi Pad 7 Pro במצב אופקי ואנכי, עם תאימות גם לטלפון Android), שמלווה את רומי (בת 12, שאוהבת לאפות) לאורך השבוע בעזרת מנטורית קונדיטוריה מבוססת AI.

### עקרון העל של המוצר
זו **לא** עוד אפליקציית מתכונים, **לא** משחק ילדים ילדותי ו**לא** ממשק בית ספר.
זו סביבת עבודה ולמידה בוגרת, אלגנטית, חמה ומעוררת השראה — בהשראת ספרי קונדיטוריה איכותיים (פטיסרי מודרנית), עם קריאות מעולה ממרחק של מטר במטבח וידיים עם קמח.

### מה כבר קיים במאגר הקוד (sweet-romi)
- Stack: React + Vite + TypeScript (PWA), עברית מלאה `dir="rtl"` עם CSS Logical Properties.
- שכבת טוקנים ראשונית ב-`apps/web/src/styles/tokens.css` (הצבעים הם הצעה ראשונית וניתנים לשדרוג):
  - רקע שמנת חמה (`#FAF6F0`), כרטיסים לבן (`#FFFFFF`), גבולות עדינים (`#E6DCD0`)
  - טקסט חום שוקולד כהה (`#2C1E18`), משני קקאו (`#6B574E`)
  - דגש ורוד פטל מעודן (`#C95D78`), הצלחה/התפחה ירוק מרווה (`#4F7A5B`), בטיחות/הורה ענבר חם (`#C7771A`)
- נתוני דוגמה אמיתיים ב-`packages/shared/src/seed/donut-week.ts`: **תרחיש "שבוע הדונאטס של רומי"** (6 דונאטס שמרים: שבת תכנון ← ראשון בצק, התפחה וטיגון עם הורה ← שני/חמישי חוגים חסומים ← שלישי משובים וציפוי ורוד ← רביעי גרסה משופרת v2 עם ריבת תותים ← שישי אופציונלי).

### דרישות UX וטאבלט מחייבות
1. **Tablet-First RTL:** מיועד בראש ובראשונה למסך טאבלט אופקי (`1180×820` / `1024×768`) עם תפריט ניווט קבוע בצד ימין, ומעבר חלק לבר תחתון במצב אנכי ובטלפון.
2. **קריאות ממרחק וידיים מלוכלכות:**
   - שטחי לחיצה מינימליים `56×56px` לכל כפתור.
   - במצב הכנה: כותרת שלב `28–36px`, כמויות מודגשות `40–56px` (מספרים ב-LTR נקי בתוך RTL), הוראה אחת בכל פעם, אפס גלילה מיותרת.
3. **גישה קבועה למנטורית (Mentor Dock):** אווטאר 2D עגול/חצי-גוף של השפית המלווה ("שף נועה" — שם זמני), זמין מכל מסך עם **טבעת חיווי מיקרופון ברורה ובלתי ניתנת לפספוס** כשהמיקרופון פעיל.
   - בשימוש רגיל: לחיצה לדיבור (Push-to-Talk).
   - במצב הכנה: שיחה מתמשכת ביוזמת רומי + כפתורי ניווט ידניים גדולים תמיד כגיבוי.
4. **בטיחות בולטת ואחראית:** בשלב מסוכן (`adultRequired`, למשל שלב 5: טיגון עמוק ב-170°C) — כרטיס עצירה בולט בצבע ענבר חם שמסביר שההדרכה הקולית החופשית נעצרה ויש לקרוא להורה לאישור PIN, בלי להפחיד אבל בצורה ברורה שאי אפשר לפספס.
5. **Gamification עדין בלבד:** התקדמות פרויקטים, אבני דרך, אוסף מיומנויות וגלריית תוצרים — ללא מטבעות, טבלאות מובילים או לחץ.

### 5 המסכים לעצב (בפורמט טאבלט אופקי `1180×820` RTL)
1. **היום שלי (מסך הבית / Kitchen Display):** אתגר השבוע ("שבוע הדונאטס"), הפעולה הבאה של היום, כפתור כניסה גדול ל"מצב הכנה", התאמת כמויות מהירה (4 / 6 / 8 יח׳), רשימת מצרכים חסרים, והודעה אישית מהמנטורית.
2. **המסע השבועי:** תצוגת שבוע ויזואלית נקייה מראשון עד שבת (ימי חוגים שני/חמישי מסומנים בעדינות כחסומים, שלבי הורה מסומנים בתג ענבר, מעבר ברור מ-v1 ל-v2).
3. **מצב הכנה (Cooking Mode — מסך מלא):**
   - גרסה א׳ (שלב רגיל): הוראה אחת מרכזית, כמות ענקית מודגשת (`250 גרם קמח · 4 גרם שמרים`), טיפ קונדיטוריה קצר בצד, טיימר חי גדול, כפתורי "השלב הקודם / השלב הבא" גדולים, ו-Mentor Dock פעיל.
   - גרסה ב׳ (שלב מסוכן — טיגון עמוק): מסך נעילת שלב הורה (ענבר חם) עם חיווי שהמיקרופון הושהה לבטיחות ושדה אישור קוד הורה.
4. **ספר המתכונים (תלת-שכבתי):** כרטיס מתכון מאומת מול ניסיוני, בורר כמויות 4–8 יח׳, הצגת גרסאות (`v1` נעול, `v2` משופר) ורשימת מצרכים וציוד קריאה.
5. **המעבדה שלי + מועדון הטועמים:** צילום תוצר גדול (עם באנר עדין "בדיקת מראה בלבד"), כרטיסיות ציונים של הטועמים ("אבא 8 · אמא 7 · סבתא 9"), שדה מסקנה ויצירת גרסה `v2` בלי לדרוס את `v1`.

### פלט מבוקש
- שפה חזותית מלוטשת (Design Tokens: צבעים, טיפוגרפיה עברית, רדיוסים, צללים וריווחים) שקל לתרגם ישירות ל-`apps/web/src/styles/tokens.css`.
- עיצוב של 5 המסכים הנ״ל לטאבלט אופקי RTL + הצגת רספונסיביות לאנכי/טלפון.
- התייחסות ברורה למיקום ומצבי ה-Mentor Dock (`idle`, `listening`, `speaking`).
```

---

## 2. פרומפט ל-ChatGPT (יצירת 5 דמויות שונות של השפית המלווה לבחירת רומי)

### פרומפט א׳ — לוח בחירה של 5 שפיות שונות (לשלוח קודם לרומי)

```text
Create a clean, editorial 2D character design lineup showing 5 completely different female pastry chef mentor characters side by side (numbered 1 to 5 clearly underneath each portrait), so a 12-year-old aspiring pastry chef can choose her favorite mentor.

Purpose & Style:
- These will be used as a 2D animated mentor avatar inside a refined, modern Hebrew pastry studio tablet app ("Romi's Pastry Studio").
- Art style: High-craft modern editorial 2D illustration (inspired by boutique French/Israeli patisserie cookbooks and Studio Ghibli / Pixar-concept-art warmth — polished, charming, mature, NOT babyish, NOT generic clip-art, NOT 3D photorealistic).
- Framing: Head-and-shoulders / upper-bust portraits, facing slightly toward the viewer with warm, encouraging, friendly expressions, clear expressive eyes and clean mouths (suitable for future 2D speaking animation).
- Background: Solid warm cream (#FAF6F0) with generous clean spacing between the 5 portraits and zero cluttered background objects.
- Color harmony: Subtle touches of warm cream, cocoa brown, muted raspberry pink, sage green, and crisp white chef fabrics.

Make the 5 characters genuinely distinct in personality, age vibe, hair, and outfit:
1. **Classic Parisian Patissière:** Warm woman in her late 20s, dark wavy hair tied in a neat high bun with a soft raspberry ribbon, crisp white double-breasted pastry jacket, small classic chef toque, holding a tiny whisk, calm encouraging smile.
2. **Cool Modern Bakery Mentor:** Energetic woman in her mid-20s, curly voluminous chestnut hair, stylish sage-green linen apron over a striped Breton shirt, round tortoiseshell glasses, playful confident grin, tiny smear of flour on her apron.
3. **Warm Cozy Home-Chef Auntie:** Kind, approachable woman in her 40s with silver-streaked warm brown hair in a loose braid, cozy cream knit sweater under a terracotta-pink apron, warm crinkly smiling eyes, radiating patience and encouragement.
4. **Artistic Cake-Studio Designer:** Creative young woman with a sleek dark bob haircut, modern minimalist cocoa-brown chef coat, delicate pastry piping bag in hand, poised artistic vibe, gentle proud smile.
5. **Playful Botanical Baker:** Cheerful woman with auburn/strawberry-blonde hair in a messy low ponytail, patterned floral-botanical headband, crisp white apron with a wooden spoon tucked in the pocket, bright curious eyes.

Output: One crisp wide 16:9 horizontal character sheet with all 5 portraits evenly spaced, consistent lighting and illustration quality across all 5, clean numbers 1–5 below each character, no other text.
```

### פרומפט ב׳ — המשך אחרי שרומי בוחרת את הדמות האהובה עליה (5 מצבי אנימציה לאפליקציה)

```text
Romi chose Character #[הכנס כאן את המספר שרומי בחרה, 1–5]!
Using the EXACT same character design, face, hair, outfit, colors, and 2D editorial illustration style as Character #[מספר], create a clean 5-pose expression sprite sheet on a solid warm cream (#FAF6F0) background (no borders, no text), showing her head-and-shoulders in 5 states for our tablet app avatar:
1. Idle: warm relaxed smile, looking gently at the viewer.
2. Listening: leaning slightly forward, attentive curious expression, hand subtly near ear or chin, warm engaged eyes.
3. Thinking: looking slightly upward with a thoughtful creative smile, finger gently on chin as if planning a recipe.
4. Speaking: open friendly mouth mid-explanation, animated warm eyes, expressive encouraging gesture.
5. Celebrating: joyful proud smile, sparkling eyes, clapping hands gently as if celebrating a freshly baked batch of donuts.

Keep head position, proportions, lighting, and clothing 100% consistent across all 5 portraits so they can transition smoothly inside a circular avatar frame.
```
