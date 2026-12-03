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

export const personCrumb = (prefix: string): CrumbLabel => ({ person }) =>
  person ? `${prefix} — ${person.firstName} ${person.lastName}` : prefix;

/** התווית של מקטע לפי ה-id שלו (sherutim, digital-objects…); undefined אם זה לא מקטע */
export const sectionLabel = (id: string | undefined): string | undefined =>
  SECTIONS.find((s) => s.id === id)?.label;

export const sectionCrumb: CrumbLabel = ({ params }) =>
  sectionLabel(params.section) ?? params.section ?? null;

export const sherutCrumb: CrumbLabel = ({ sherutTitle }) => sherutTitle;
