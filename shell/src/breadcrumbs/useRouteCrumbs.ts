import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createRoutesFromChildren, matchRoutes, useLocation, type RouteObject } from 'react-router-dom';
import { useSelectedPerson } from '../store/personStore';
import { getSherutMfeConfig, type SherutMfeConfig } from '../services/sherutimService';
import type { Crumb } from '../store/breadcrumbStore';
import type { CrumbHandle } from './crumbLabels';

const HOME: Crumb = { label: 'דף הבית', to: '/' };

/** ה-id של השירות הפתוח, מכל אחד מה-routes של שירות */
function sherutIdOf(pathname: string): string | null {
  const m = pathname.match(/\/sherutim\/([^/]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

/**
 * כותרת השירות. קודם מה-state של הניווט (openService שם שם את ה-mfeConfig) — מיידי, בלי קריאה.
 * אין state (קישור ישיר / טאב חדש) — מה-API, ועד שנטען: null. שירות בלי title — "שירות <id>"
 */
function useSherutTitle(id: string | null): string | null {
  const location = useLocation();
  const fromState = (location.state as { mfeConfig?: SherutMfeConfig } | null)?.mfeConfig ?? null;
  const [fetched, setFetched] = useState<{ id: string; title: string } | null>(null);

  // useEffect: רץ כשה-id או ה-state משתנים. אם אין id או שהכותרת כבר ב-state — לא עושה כלום.
  // אחרת מביא את הגדרות השירות מה-API ושומר את הכותרת (יחד עם ה-id שלה).
  // cancelled — אם ה-id השתנה / הרכיב ירד לפני שהתשובה חזרה, מתעלמים מהתשובה הישנה.
  useEffect(() => {
    if (!id || fromState) return;
    let cancelled = false;
    getSherutMfeConfig(id).then((c) => {
      if (!cancelled) setFetched({ id, title: c.title ?? `שירות ${id}` });
    });
    return () => { cancelled = true; };
  }, [id, fromState]);

  if (!id) return null;
  if (fromState) return fromState.title || `שירות ${id}`;
  return fetched?.id === id ? fetched.title : null;
}

/**
 * פירור לכל סגמנט ב-URL. רצים על הקידומות של הכתובת:
 *   /employee-portfolio/sherutim/123 → /employee-portfolio, /employee-portfolio/sherutim, /employee-portfolio/sherutim/123
 * ולכל קידומת שואלים "איזה דף מוצג בכתובת הזו?" (matchRoutes על אותו JSX של ה-routes שב-<Routes>).
 * הפירור — ה-handle.crumb של ה-route הפנימי ביותר בשרשרת שיש לו handle; הקישור — הקידומת עצמה.
 * כך ההיררכיה נקבעת לפי ה-URL ולא לפי הקינון של ה-routes.
 *
 * - route שכבר נתן פירור לא נותן שוב — splat (/*) של ניווט פנימי ב-MFE תופס כמה קידומות
 * - קידומת שאינה דף צריכה route בלי handle שיתפוס אותה (ראה digital-objects/sherutim ב-App.tsx)
 *
 * "דף הבית" תמיד ראשון — "/" הוא route אח, לא הורה.
 */
export function useRouteCrumbs(routeElements: ReactNode): Crumb[] {
  const { pathname, search } = useLocation();
  const person = useSelectedPerson();
  const sherutTitle = useSherutTitle(sherutIdOf(pathname));
  // הופך את ה-JSX של ה-Routes לאובייקטי route (רק כשה-JSX משתנה)
  const routes = useMemo(() => createRoutesFromChildren(routeElements), [routeElements]);

  // מחשב את רשימת הפירורים: מתחיל ב"דף הבית", עובר על שרשרת ה-routes שתואמת לנתיב,
  // ולכל route עם handle.crumb מחשב תווית (קבועה או דינמית) ומוסיף פירור עם קישור.
  return useMemo(() => {
    const crumbs: Crumb[] = [HOME];
    const used = new Set<RouteObject>();
    let prefix = '';

    for (const segment of pathname.split('/').filter(Boolean)) {
      prefix += `/${segment}`;
      const matches = matchRoutes(routes, prefix) ?? [];
      // ה-route הפנימי ביותר עם פירור (ה-index של רשימה בלי handle — הפירור של ההורה שלו)
      const m = [...matches].reverse().find((x) => (x.route.handle as CrumbHandle | undefined)?.crumb);
      if (!m || used.has(m.route)) continue;
      used.add(m.route);

      const { crumb } = m.route.handle as CrumbHandle;
      const label = typeof crumb === 'string' ? crumb : crumb({ params: m.params, person, sherutTitle });
      // שומרים employeeId / customerId / q
      if (label) crumbs.push({ label, to: prefix + search });
    }
    return crumbs;
  }, [routes, pathname, search, person, sherutTitle]);
}
