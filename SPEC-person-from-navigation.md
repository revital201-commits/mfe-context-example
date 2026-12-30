# Spec: טעינת אדם לתיק מפקד האיתור / Elastic

סטטוס: אושר ומומש (מבנה האובייקט עדיין mock)

## מטרה

היום התיק מביא את פרטי האדם מנתונים קשיחים (`PROFILES` / `CUSTOMERS`) לפי המזהה ב-URL.
מעכשיו פקד איתור האדם מעביר לתיק, דרך ה-`state` של `navigate`, את האובייקט שנבחר. התיק ממיר אותו לטייפ של הסטור ושומר.

חל על תיק עובד ועל תיק לקוח.

---

## סדר המקורות

```
employeeId / customerId מה-URL
        │
        ├─ 1. location.state.person קיים ותואם ל-URL (מזהה + סוג)? ──► המרה ──► סטור (מיידי, בלי טעינה)
        │
        ├─ 2. אין → elasticService.getPerson(type, id) ─ נמצא? ──────► המרה ──► סטור
        │
        ├─ 3. לא נמצא / הקריאה נכשלה → PROFILES / CUSTOMERS הקיימים ──► סטור
        │
        └─ 4. גם שם אין → "עובד לא נמצא" / "לקוח לא נמצא" (כמו היום)
```

- **ה-URL נשאר מקור האמת לזהות האדם.** ה-`state` חוסך שליפה, ולא קובע מי האדם. אובייקט שלא תואם למזהה ולסוג ב-URL לא נכנס לסטור.
- הפקד ו-Elastic מחזירים אותו מבנה, ולכן יש פונקציית המרה אחת לכל סוג אדם.

---

## חוזים

### האובייקט הגולמי: `shell/src/types/personRecord.ts`

```ts
/** מה שמגיע מפקד האיתור ומ-Elastic, לפני המרה */
export type PersonRecord = EmployeeRecord | CustomerRecord;

/** ה-state של ניווט לתיק. חי לצד mfeConfig / previewState */
export interface PortfolioNavState { person?: PersonRecord }
```

ב-example המבנה יהיה שדות החיפוש הקיימים (`type`, `id`, `name`, `department`...) ועוד השדות שהסטור צריך (`tz`, `image`, `email`...).
**שמות השדות האמיתיים צריכים להגיע ממך** (ראו שאלה 1). הם מופיעים רק בטייפ הזה ובפונקציות ההמרה.

### פקד האיתור (`mfe-search-employee`)

```ts
onSelected?: (id: string, personType: PersonType, person: PersonRecord) => void;
```

פרמטר שלישי **נוסף**, והקיימים לא משתנים. ה-MFE-ים בריפו נפרדים, ולכן כל צד חייב לעבוד גם מול גרסה ישנה של השני:
מעטפת חדשה מול פקד ישן תקבל `undefined` ותעבור ל-Elastic.

### המרה: `shell/src/services/personMapper.ts`

`toPerson(record: PersonRecord): AnyPerson`. פונקציה טהורה. שדה חסר מקבל ערך ריק (`''`, `[]`, `0`), כדי שהתצוגה לא תישבר.

### Elastic: `shell/src/services/elasticService.ts`

`getPerson(type, id, signal): Promise<PersonRecord | null>`. ב-example זה mock עם השהיה, כמו `sherutimService`.

---

## טעינה משותפת: `shell/src/hooks/useLoadPerson.ts`

שני ה-Layouts מכילים היום את אותו `useEffect`. הוא עובר ל-hook אחד:

```ts
const { loading, notFound } = useLoadPerson('employee', employeeId);
```

- רץ רק כשהסוג או המזהה משתנים, ולא בכל שינוי של `location.state`. אחרת הקלדה בחיפוש או פתיחת שירות יטענו את האדם מחדש.
- החלפה מהירה A→B: `AbortController` מבטל את A, והתשובה שלו לא דורסת את B.
- מעדכן את `isLoadingPerson` ומנקה את הסטור ביציאה מהתיק, כמו היום.
- הנתונים הקשיחים עוברים מה-Layouts ל-`shell/src/services/personFallback.ts`.

---

## כל נקודות הבחירה

| מאיפה | קובץ | שינוי |
|---|---|---|
| חיפוש בדף הבית | `HomePage.tsx` | `navigate(url, { state: { person } })` |
| דף בחירת עובד | `SelectEmployeePage.tsx` | אותו דבר |
| החלפה בתוך תיק, אותו סוג | `usePersonSwitch.ts` | `state: { ...state, person }`. שומר על `mfeConfig` של שירות פתוח ודורס את האדם הקודם |
| החלפה בתוך תיק, סוג אחר | `usePersonSwitch.ts` | `state: { person }` |
| פופאפ בחירת אדם לפני שירות | `EmployeePickerPopup.tsx` → `useEmployeePickerPopup.ts` → `useOpenService.ts` | האובייקט עובר עם הבחירה ומתווסף ל-state: `{ mfeConfig, person }` |

כשהפקד לא מחזיר אובייקט, בהחלפה נכתב `person: undefined`, כדי שלא יישאר האדם הקודם.

בניית הניווט לתיק (נתיב, פרמטר ו-state) מרוכזת בפונקציה אחת, `portfolioTarget(type, id, person)`, במקום השכפול הקיים בשלושה קבצים.

`SelectEmployeeGate` / `SelectEmployeePopup` לא מחוברים לאפליקציה, ולכן לא משתנים.

### באג קיים שיתוקן כאן
הפופאפ מוסיף ל-URL את `idntEmployee` / `idntCustomer`, אבל התיקים קוראים `employeeId` / `customerId`.
לכן, לפי הקוד, אחרי בחירה בפופאפ התיק לא מזהה אדם ולא טוען אותו. בלי תיקון, גם האובייקט שב-state לא ייקלט.
התיקון: להוסיף ל-URL גם את הפרמטר של התיק (כפרמטר רגיל ולא בתוך `q`, כי חלק מהמסכים קוראים רק אותו), ולהשאיר את `idnt...` לשירותים שאולי קוראים אותו.

באג נוסף שתוקן: שירות בלי `objectType` העביר לפקד רשימה ריקה, והפופאפ לא הציג אף אדם. רשימה ריקה מועברת עכשיו כ-`null` (ללא הגבלה).

---

## מקרי קצה

| מצב | התנהגות |
|---|---|
| קישור ישיר / טאב חדש | אין state → Elastic |
| רענון (F5) | הדפדפן שומר את ה-state, ולכן האדם נטען ממנו ולא מ-Elastic (ראו שאלה 2) |
| "אחורה" לאדם הקודם | לפי הרשומה בהיסטוריה: יש בה אובייקט תואם → ממנו; אחרת → Elastic |
| ניווט בין מקטעים באותו תיק | המזהה לא השתנה → אין טעינה מחדש |
| Elastic נפל | נתוני ברירת המחדל, ואזהרה בקונסול |

---

## קבצים

**חדשים (shell):** `types/personRecord.ts`, `services/personMapper.ts`, `services/elasticService.ts`, `services/personFallback.ts`, `hooks/useLoadPerson.ts`, `utils/portfolioTarget.ts`

**משתנים (shell):** `EmployeePortfolioLayout`, `CustomerPortfolioLayout`, `EmployeePortfolioHeader`, `PersonSwitchButton`, `EmployeePickerPopup`, `HomePage`, `SelectEmployeePage`, `usePersonSwitch`, `useEmployeePickerPopup`, `useOpenService`, `remotes.d.ts`

**משתנה (mfe-search-employee):** `App.tsx`

`personStore` והטייפים שלו לא משתנים, ולכן אין שינוי ב-MFE-ים שקוראים ממנו.

---

## החלטות ושאלות

1. **פתוח — מבנה האובייקט:** אילו שדות מחזירים הפקד ו-Elastic? עד שיתקבל, ה-example ישתמש במבנה mock.
2. **הוחלט — רענון:** משתמשים באובייקט שב-state (מהיר, אבל אולי לא עדכני).
