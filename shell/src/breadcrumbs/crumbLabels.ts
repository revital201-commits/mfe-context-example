import type { Params } from 'react-router-dom';
import type { AnyPerson } from '../store/personStore';
import { SECTIONS } from '../employeeSections';

/**
 * הפירורים מוגדרים על ה-routes עצמם ב-App.tsx: <Route handle={{ crumb }} />.
 * useRouteCrumbs מוצא את שרשרת ה-routes שתואמת לכתובת (matchRoutes) ולוקח מכל אחד את ה-crumb שלו.
 * כאן — רק הטיפוסים ופונקציות התוויות הדינמיות.
 */

export interface CrumbContext {
  /** הפרמטרים של ה-route שתאם (כולל של ההורים) */
  params: Params;
  person: AnyPerson | null;
  /** כותרת השירות הפתוח (:idntSheryut); null כל עוד ההגדרות נטענות */
  sherutTitle: string | null;
}

/** מחרוזת קבועה, או פונקציה לתווית דינמית. null = לא מציגים פירור ל-route הזה */
export type CrumbLabel = string | ((ctx: CrumbContext) => string | null);

/** ה-handle של route עם פירור */
export interface CrumbHandle {
  crumb: CrumbLabel;
}

/** קיצור ל-<Route handle={crumb('...')} /> */
export const crumb = (label: CrumbLabel): CrumbHandle => ({ crumb: label });

/** תווית לתיק: "תיק עובד — ישראל ישראלי" (או רק הקידומת כשהאדם עוד לא נטען) */
export const personCrumb = (prefix: string): CrumbLabel => ({ person }) =>
  person ? `${prefix} — ${person.firstName} ${person.lastName}` : prefix;

/** תווית למקטע לפי :section — השם מ-SECTIONS, או ה-id עצמו אם לא נמצא */
export const sectionCrumb: CrumbLabel = ({ params }) =>
  SECTIONS.find((s) => s.id === params.section)?.label ?? params.section ?? null;

/** תווית לשירות — כותרת השירות (null בזמן טעינה → הפירור לא מוצג) */
export const sherutCrumb: CrumbLabel = ({ sherutTitle }) => sherutTitle;


