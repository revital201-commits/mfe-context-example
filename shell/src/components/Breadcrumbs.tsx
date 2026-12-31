import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useRouteCrumbs } from '../breadcrumbs/useRouteCrumbs';
import { useBreadcrumbStore } from '../store/breadcrumbStore';

const Separator: React.FC = () => (
  // RTL — החץ מצביע שמאלה, לכיוון הרמה הבאה
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0 text-gray-1">
אטםןפוכס    <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * שורת ניווט מתחת ל-Header: פירורי ה-route (handle.crumb על ה-<Route>) + פירורים שה-MFE הפעיל הוסיף.
 * ממוקמת absolute בתוך <main> — לא תופסת מקום בזרימה; העמודים משאירים לה רווח
 * לפי --breadcrumb-space (index.css).
 */
interface Props {
  /** אותו JSX של ה-routes שמוצג ב-<Routes> — הפירורים מוגדרים עליהם ב-handle */
  routes: React.ReactNode;
}

const Breadcrumbs: React.FC<Props> = ({ routes }) => {
  const { pathname } = useLocation();
  const routeCrumbs = useRouteCrumbs(routes);
  const extra = useBreadcrumbStore((s) => s.extra);

  // הגנה: MFE שלא ניקה את הפירורים שלו — מאפסים כשיוצאים מהדף שבו הוגדרו
  // definedAt — הנתיב שבו ה-MFE הגדיר את הפירורים הנוספים
  const definedAt = useRef(pathname);
  // useEffect: כשהפירורים הנוספים משתנים (ויש כאלה) — זוכרים באיזה נתיב הם הוגדרו
  useEffect(() => {
    if (extra.length) definedAt.current = pathname;
  }, [extra]);
  // useEffect: בכל שינוי נתיב — אם יש פירורים נוספים והנתיב החדש כבר לא בתוך הנתיב שבו
  // הם הוגדרו (המשתמש יצא מהדף), מנקים אותם
  useEffect(() => {
    if (extra.length && !pathname.startsWith(definedAt.current)) {
      useBreadcrumbStore.getState().setExtra([]);
    }
  }, [pathname]);

  // בדף הבית לא מציגים פירורי לחם
  if (pathname === '/') return null;

  // הרשימה המלאה: פירורי ה-route ואחריהם הפירורים שה-MFE הוסיף.
  // הפירור האחרון מוצג כטקסט (הדף הנוכחי), השאר כקישורים.
  const crumbs = [...routeCrumbs, ...extra];
  if (!crumbs.length) return null;

  return (
    <nav
      aria-label="breadcrumb"
      dir="rtl"
      className="absolute inset-x-6 top-[calc(var(--header-height)_+_16px)] z-10"
    >
      <ol className="flex h-5 min-w-0 items-center gap-1.5 text-[14px] leading-5">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={`${i}-${c.label}`} className="flex min-w-0 items-center gap-1.5">
              {last || !c.to ? (
                <span
                  aria-current={last ? 'page' : undefined}
                  title={c.label}
                  className={`max-w-[240px] truncate ${last ? 'font-medium text-navy' : 'text-gray-muted'}`}
                >
                  {c.label}
                </span>
              ) : (
                <Link
                  to={c.to}
                  title={c.label}
                  className="max-w-[240px] truncate text-gray-muted no-underline transition-colors hover:text-blue-heading hover:underline"
                >
                  {c.label}
                </Link>
              )}
              {!last && <Separator />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
