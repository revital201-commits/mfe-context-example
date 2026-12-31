import { useEffect } from 'react';
import { create } from 'zustand';
import type { Crumb } from '@org/shared-types';

// ההגדרה היחידה של Crumb — בחבילה. re-export כדי שמי שמייבא מה-store ימשיך לעבוד
export type { Crumb };

interface BreadcrumbState {
  /** פירורים שה-MFE הפעיל הוסיף אחרי פירורי ה-route */
  extra: Crumb[];
  setExtra: (crumbs: Crumb[]) => void;
}

/** סטור של הפירורים ה"נוספים" — הרכיב Breadcrumbs מחבר אותם לסוף פירורי ה-route */
export const useBreadcrumbStore = create<BreadcrumbState>((set) => ({
  extra: [],
  /** מחליף את כל רשימת הפירורים הנוספים ברשימה חדשה */
  setExtra: (extra) => set({ extra }),
}));

/**
 * ה-MFE קורא לזה כדי להוסיף פירורים משלו (מסכים / שלבים שה-shell לא מכיר).
 * הפירורים מוצגים כל עוד הרכיב mounted ומתנקים ב-unmount.
 */
export function useBreadcrumb(crumbs: Crumb[]): void {
  // המרה למחרוזת כדי שה-effect ירוץ רק כשהתוכן באמת משתנה,
  // ולא בכל רינדור (מערך חדש בכל רינדור היה מפעיל את ה-effect שוב ושוב)
  const key = JSON.stringify(crumbs);
  // useEffect: בכל שינוי בתוכן הפירורים — כותב אותם לסטור.
  // cleanup: כשהרכיב יורד מהמסך (או לפני הרצה חוזרת) — מנקה את הפירורים כדי שלא יישארו "תקועים".
  useEffect(() => {
    useBreadcrumbStore.getState().setExtra(JSON.parse(key) as Crumb[]);
    return () => useBreadcrumbStore.getState().setExtra([]);
  }, [key]);
}
