# SPEC: Breadcrumb Navigation

## Status: IMPLEMENTED

Figma: אין — עיצוב מינימלי בסגנון המערכת (Rubik 14px, `text-gray-muted` לקישורים, `text-navy` medium לפריט הנוכחי, hover `text-blue-heading`)

---

## המטרה

שורת ניווט שמראה למשתמש איפה הוא נמצא, ומאפשרת לחזור בלחיצה לכל רמה מעליו:

```
דף הבית  ‹  תיק עובד — דנה לוי  ‹  אובייקטים דיגיטליים  ‹  עריכת אובייקט דיגיטלי
```

(RTL — הרמה העליונה בימין, המפריד הוא chevron-left, הפריט האחרון = המסך הנוכחי, לא לחיץ.)

---

## החלטה: נשארים עם `<BrowserRouter>` — והפירור מוגדר על ה-`<Route>` עצמו

`useMatches()` עובד רק עם `createBrowserRouter`, ומעבר ל-data router מחייב להוציא את ה-routes מ-`RouterApp`
ולהעביר את `openService` דרך route שורש — לא מוצדק בשביל breadcrumb. אם בעתיד נרצה loaders / `useBlocker` — SPEC נפרד.

**אבל** לא צריך data router כדי להגדיר את הפירור על ה-route:
- `<Route>` מקבל `handle` כ-prop גם ב-declarative mode.
- `createRoutesFromChildren(jsx)` הופך את ה-JSX של ה-routes למערך אובייקטים ומעתיק את `handle`
  (זו אותה פונקציה ש-`<Routes>` משתמש בה בפנים).
- `matchRoutes(routes, pathname)` מחזיר את שרשרת ה-routes שתואמת לכתובת.

> גרסה קודמת של ה-SPEC השתמשה בטבלה נפרדת (`CRUMBS` + `matchPath` לפי קידומות ה-URL). הוחלפה כי
> מבנה ה-routes הוגדר פעמיים (App.tsx + הטבלה) והסדר בטבלה קבע את ההתאמה.

---

## ארכיטקטורה — שתי שכבות

| שכבה | בעלים | מה היא מכסה |
|---|---|---|
| **1. פירורי route** | shell — `handle={crumb(...)}` על ה-`<Route>` ב-`App.tsx` | כל ה-routes בעץ של ה-shell, כולל dummy routes של התפריט |
| **2. פירורי MFE** | ה-MFE — דרך `useBreadcrumb()` | מסכים / שלבים פנימיים שה-shell לא מכיר (מה שאחרי `/*`, או state פנימי) |

רכיב `<Breadcrumbs />` ב-shell מחבר: `["דף הבית", ...פירורי route, ...פירורי MFE]`.

---

## שכבה 1 — `handle` על ה-routes

```tsx
// App.tsx — אותו JSX משותף ל-<Routes> ול-<Breadcrumbs>
const appRoutes = useMemo(() => (
  <>
    <Route path="/employee-portfolio" element={...} handle={crumb(personCrumb('תיק עובד'))}>
      <Route path="digital-objects" element={...} handle={crumb('אובייקטים דיגיטליים')}>
        <Route path="sherutim/:idntSheryut/*" element={...} handle={crumb(sherutCrumb)} />
      </Route>
      <Route path=":section" handle={crumb(sectionCrumb)}>
        <Route index element={<LegacySectionRedirect ... />} />
        <Route path=":itemId" element={<ExternalIframeView />} handle={crumb(({ params }) => params.itemId ?? null)} />
      </Route>
    </Route>
    ...
    {renderMfeDummyRoutes()}
  </>
), [openService, navigate, menuItems]);

<Breadcrumbs routes={appRoutes} />
<Routes>{appRoutes}</Routes>
```

[crumbLabels.ts](shell/src/breadcrumbs/crumbLabels.ts) — רק טיפוסים ופונקציות תווית:
- `crumb(label)` — קיצור ל-`{ crumb: label }`. `label` = מחרוזת, או `(ctx) => string | null`.
- `personCrumb('תיק עובד')` — `"תיק עובד — שם מלא"`; בזמן טעינה רק `"תיק עובד"`.
- `sectionCrumb` — מ-`label` של המקטע ב-[employeeSections.ts](shell/src/employeeSections.ts).
- `sherutCrumb` — שם השירות (ראו למטה).
- תווית `null` — הפירור לא מוצג (לא "קופץ" עם טקסט ריק).

### חישוב השרשרת — `useRouteCrumbs(appRoutes)`

1. `createRoutesFromChildren(appRoutes)` → `matchRoutes(routes, pathname)`.
2. כל match שיש לו `handle.crumb` → פירור. `"דף הבית"` תמיד ראשון (`/` הוא route אח, לא הורה).
3. `to` = `match.pathnameBase` (בלי החלק של ה-splat `/*`) **+ `location.search`** — שומרים `employeeId` / `customerId` / `q`.
4. **אין תלות בסדר** — React Router מדרג בעצמו (`digital-objects` גובר על `:section`).

### ההיררכיה = הקינון של ה-routes

כדי שרשימה תופיע כפירור לפני הפריט, הפריט צריך להיות **ילד** שלה. לכן שני שינויי מבנה (בלי שינוי התנהגות —
`<Route>` בלי `element` מציג `<Outlet />`):
- `/sherutim` — הרשימה הפכה ל-`index`, והשירות `:idntSheryut/*` ילד → `דף הבית ‹ שירותים דיגיטליים ‹ <שירות>`.
- `/customer-portfolio/sherutim` — אותו דבר.
- `/employee-portfolio/:section` — `LegacySectionRedirect` הפך ל-`index`, ו-`:itemId` ילד → `‹ <מקטע> ‹ <פריט>`.

**route של מקטע + מזהה שלא מקונן תחת המקטע** (למשל `/employee-portfolio/sherutim/:id` — אח של `:section`):
`useRouteCrumbs` מזהה route שה-path שלו מתחיל ב-id של מקטע (`SECTIONS`) ואחריו עוד segment, ומוסיף לפניו
את פירור המקטע, עם קישור `<הורה>/<מקטע>` →
`דף הבית ‹ תיק עובד ‹ שירותים דיגיטליים ‹ <שירות>`. לא מוסיפים כשההורה עצמו מקטע
(`digital-objects/sherutim/:id` — אוברליי נשאר `‹ אובייקטים דיגיטליים ‹ <שירות>`).

### routes דינמיים מהתפריט

- `menuStore` טוען את התפריט **פעם אחת** (`fetchMenuItems`, נקרא ב-`RouterApp`) — `SideNav` וה-routes קוראים מאותו מקור.
- פריט תפריט שהוא MFE (`module` + `scope` + `remoteUrl`) מקבל **dummy route** — `element={null}`, נטען מחוץ ל-`<Routes>`:
  ```tsx
  <Route key={`dummy-${item.id}`} path={`${item.path}/*`} element={null} handle={crumb(item.label)} />
  ```
  `matchRoutes` מתאים לפי `path` בלבד, כך שה-route הריק נותן `דף הבית ‹ <item.label>`.
  ה-routes של התפריט הם רמה אחת מתחת לדף הבית (URL לא מקונן) — אין שרשרת הורים.
- ניווט פנימי ב-MFE (`/reports/123/...`) — עדיין מתאים ל-`/*`; פירורים נוספים — דרך `useBreadcrumb` (שכבה 2).
- `menuItems` ב-dependencies של `appRoutes` — התפריט נטען אחרי ה-render הראשון. עד אז ה-route לא קיים.

### שם השירות (`sherutTitle`)

כמו `useSherutConfig` ב-`SherutDynamicView`:
1. **מה-state של הניווט** — `openService` שם `{ mfeConfig }` ב-state, ו-`mfeConfig.title` = `textMenuItem` (שם השירות).
   מיידי, בלי קריאה לשרת. `title` נשמר ב-state **לכל שירות** (לא רק לאוברליי). state של history שורד גם רענון.
2. **אין state** (קישור ישיר / טאב חדש / ניווט פנימי ב-MFE בלי state) — `getSherutMfeConfig(id)`; עד שחוזר — הפירור לא מוצג.
3. אין `title` בכלל — `שירות <id>`.

---

## שכבה 2 — פירורי MFE: `shell/src/store/breadcrumbStore.ts`

```ts
import type { Crumb } from '@org/shared-types';   // ההגדרה היחידה — בחבילה
export type { Crumb };                              // re-export לצרכנים של ה-store

interface BreadcrumbState {
  extra: Crumb[];
  setExtra: (crumbs: Crumb[]) => void;
}

export const useBreadcrumbStore = create<BreadcrumbState>(...);

/** ה-MFE קורא לזה — הפירורים מוצגים כל עוד הרכיב mounted */
export function useBreadcrumb(crumbs: Crumb[]): void {
  const key = JSON.stringify(crumbs);
  useEffect(() => {
    useBreadcrumbStore.getState().setExtra(crumbs);
    return () => useBreadcrumbStore.getState().setExtra([]);
  }, [key]);
}
```

- נחשף ב-[shell/vite.config.ts](shell/vite.config.ts): `'./breadcrumbStore': './src/store/breadcrumbStore.ts'`.
- MFE מייבא `import { useBreadcrumb } from 'shell/breadcrumbStore'` — כמו `shell/personStore` היום.
- הטיפוס `Crumb` מוגדר **רק** ב-[shared-types](shared-types/src/breadcrumb.ts), כי במערכת האמיתית כל MFE ב-repo נפרד.
  - ה-shell צורך את החבילה: `"@org/shared-types": "file:../shared-types"` ב-`shell/package.json`
    (בפרודקשן — גרסה מה-registry). זה הצרכן הראשון במעבר שמתוכנן ב-[SPEC-shared-types-package.md](SPEC-shared-types-package.md).
  - שינוי ב-`Crumb` → `npm run build` ב-`shared-types` (ה-`.d.ts` ב-`dist`), ואז ה-shell. ה-import הוא `import type` —
    נמחק בבנייה, כך שאין תלות runtime בחבילה.
  - `remotes.d.ts` של כל MFE מצהיר על `shell/breadcrumbStore` עם הטיפוס מ-shared-types.
- **ניקוי בהחלפת route:** בנוסף ל-cleanup של ה-hook, ה-shell מאפס את `extra` כשה-`pathname` משתנה מחוץ לתת-העץ של ה-MFE —
  הגנה מפני MFE שלא ניקה (שגיאה, unmount לא סטנדרטי).
- **שימוש ראשון (לא חובה בשלב הזה):** `mfe-sherut-exemplat` — שלב נוכחי בתהליך (`STEPS[i]`) כפירור אחרון לא לחיץ.

---

## רכיב התצוגה — `shell/src/components/Breadcrumbs.tsx`

```tsx
const routeCrumbs = useRouteCrumbs(routes);   // routes = appRoutes מ-App.tsx
const extra = useBreadcrumbStore((s) => s.extra);
const crumbs = [...routeCrumbs, ...extra];  // בדף הבית: "דף הבית" לבד
```

- `<nav aria-label="breadcrumb">` + `<ol>`; הפריט האחרון `aria-current="page"`, טקסט ולא `<Link>`.
- מיקום: ב-`RouterApp`, בראש `<main className="relative">`, **absolute** ב-`top: header + 16px` — לא תופס מקום בזרימה
  וגולל עם הדף.
- הרווח לשורה: משתנה CSS חדש `--breadcrumb-space: 36px` (20px גובה + 16px רווח) ב-`index.css`:
  - `Padded` (App.tsx): `pt = header + breadcrumb-space + 16px` (במקום 24px — גם תיקון למסכים שהיו מוסתרים מתחת להדר הקבוע).
  - `EmployeePortfolioLayout`: הוסר `mt-[72px]`; ה-SideNav והגובה הקבוע של מצב מקטע מלא מחסירים גם את `--breadcrumb-space`.
  - `CustomerPortfolioLayout`: ה-sticky top לפי אותם משתנים.
  - `HomePage`: ללא שינוי — כבר יש לו 64px מתחת להדר.
- עיצוב ב-Tailwind בלבד, Rubik, צבעים מהפלטה הקיימת.
- פירורים ארוכים: `truncate` + `max-w` לפריט, `title` עם הטקסט המלא.

---

## מקרים מיוחדים

| מקרה | התנהגות |
|---|---|
| `LegacySectionRedirect` (`index` של `/employee-portfolio/:section`) | לא מתעכבים עליו — ה-redirect מיידי, הפירור מתעדכן ליעד |
| שירות אוברליי (`digital-objects/sherutim/:id`) | **מציגים** את שם השירות כפירור אחרון  |
| שירות שנטען / לא קיים | תווית `null` → הפירור לא מוצג |
| עובד שלא נמצא (`notFound`) | "תיק עובד" בלי שם |
| `/select-employee` | `דף הבית ‹ בחירת עובד` |

---

## קבצים

| קובץ | שינוי |
|---|---|
| `shell/src/breadcrumbs/crumbLabels.ts` | חדש — טיפוסים + פונקציות תווית (`crumb`, `personCrumb`, `sectionCrumb`, `sherutCrumb`) |
| `shell/src/breadcrumbs/useRouteCrumbs.ts` | חדש — `createRoutesFromChildren` + `matchRoutes` |
| `shell/src/store/breadcrumbStore.ts` | חדש — store + `useBreadcrumb` |
| `shell/src/components/Breadcrumbs.tsx` | חדש — התצוגה |
| `shell/src/App.tsx` | ה-routes עוברים למשתנה `appRoutes` (JSX, אותו מבנה) עם `handle`; `/sherutim`, `customer-portfolio/sherutim` ו-`:section` מקוננים; dummy routes לתפריט; `<Breadcrumbs routes={appRoutes} />`; `Padded` ל-Tailwind עם offset |
| `shell/src/index.css` | `--breadcrumb-space` |
| `shell/src/services/menuService.ts` + `store/menuStore.ts` | חדש — טעינת התפריט (mock, כולל שדות MFE אופציונליים) ו-store משותף |
| `shell/src/components/SideNav.tsx` | הפריטים מ-`menuStore` במקום מערך קבוע |
| `shell/src/components/EmployeePortfolioLayout.tsx` / `CustomerPortfolioLayout.tsx` | offsets לפי `--breadcrumb-space` |
| `shell/vite.config.ts` | expose `./breadcrumbStore` |
| `shared-types/src/breadcrumb.ts` + `index.ts` | טיפוס `Crumb` — ההגדרה היחידה |
| `shell/package.json` | תלות `@org/shared-types` (`file:../shared-types`) |
| `mfe-*/src/remotes.d.ts` | הצהרה על `shell/breadcrumbStore` — רק ב-MFEs שמשתמשים |

**לא משתנה:** ה-routes נשארים JSX ב-`<BrowserRouter>`; הרכיבים הקיימים; ה-MFEs (חוץ ממי שבוחר להשתמש ב-`useBreadcrumb`).

---

## החלטות

1. **עיצוב** — אין Figma; עיצוב מינימלי בסגנון המערכת (ראו למעלה). יוחלף כשיגיע עיצוב.
2. **אוברליי** — שירות שנפתח כאוברליי **מוסיף** פירור (שם השירות).
3. **כפתור סגירה/חזרה בתיק** — נשאר, יחד עם ה-breadcrumb.
4. **דף הבית** — מוצג "דף הבית" לבד.
5. **שירות בלי `title`** בהגדרות — התווית היא `שירות <id>`.
