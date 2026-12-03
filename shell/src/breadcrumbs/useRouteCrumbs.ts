import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createRoutesFromChildren, matchRoutes, useLocation } from 'react-router-dom';
import { useSelectedPerson } from '../store/personStore';
import { getSherutMfeConfig, type SherutMfeConfig } from '../services/sherutimService';
import type { Crumb } from '../store/breadcrumbStore';
import { sectionLabel, type CrumbHandle } from './crumbLabels';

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
 * פירורי ה-route: אותו JSX של ה-routes שמוצג ב-<Routes> → createRoutesFromChildren → matchRoutes.
 * כל route בשרשרת שיש לו handle.crumb הוא פירור. "דף הבית" תמיד ראשון — "/" הוא route אח, לא הורה.
 */
export function useRouteCrumbs(routeElements: ReactNode): Crumb[] {
  const { pathname, search } = useLocation();
  const person = useSelectedPerson();
  const sherutTitle = useSherutTitle(sherutIdOf(pathname));
  const routes = useMemo(() => createRoutesFromChildren(routeElements), [routeElements]);

  return useMemo(() => {
    const crumbs: Crumb[] = [HOME];
    const matches = matchRoutes(routes, pathname) ?? [];
    matches.forEach((m, i) => {
      const handle = m.route.handle as CrumbHandle | undefined;
      if (!handle?.crumb) return;

      // route של מקטע + מזהה (למשל "sherutim/:idntSheryut/*") — פירור המקטע לפני הפירור של הפריט,
      // גם כשה-route לא מקונן תחת המקטע. לא כשההורה עצמו כבר מקטע (שירות אוברליי תחת digital-objects)
      const parentBase = i > 0 ? matches[i - 1].pathnameBase.replace(/\/$/, '') : '';
      const [first, ...rest] = (m.route.path ?? '').split('/');
      const label = sectionLabel(first);
      if (label && rest.length && !sectionLabel(parentBase.split('/').pop())) {
        crumbs.push({ label, to: `${parentBase}/${first}${search}` });
      }
      const own = typeof handle.crumb === 'string'
        ? handle.crumb
        : handle.crumb({ params: m.params, person, sherutTitle });
      // pathnameBase — בלי החלק של ה-splat (/*). שומרים employeeId / customerId / q
      if (own) crumbs.push({ label: own, to: m.pathnameBase + search });
    });
    return crumbs;
  }, [routes, pathname, search, person, sherutTitle]);
}
