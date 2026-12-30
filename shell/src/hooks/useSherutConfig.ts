import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getSherutMfeConfig, isValidSherutConfig, type SherutMfeConfig } from '../services/sherutimService';

export type SherutConfigState =
  /** ה-route אינו של שירות */
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; config: SherutMfeConfig };

type Entry = { id: string; config: SherutMfeConfig } | { id: string; error: string };

/**
 * הגדרות השירות שב-URL, והבדיקה שהן תקינות — בשימוש המעטפת שמעל השירות
 * (EmployeePortfolioLayout / CustomerPortfolioLayout / SherutimWrapper). הרכיב שמציג את השירות
 * (SherutDynamicView) לא שולף — הוא מקבל את ההגדרות מהמעטפת דרך ה-Outlet context.
 *
 * מקור ההגדרות: ה-state של הניווט (openService שם שם mfeConfig מלא), ואם אין — קישור ישיר / רענון — ה-API.
 * ההגדרות נשמרות לפי id, כך שניווט פנימי ב-MFE של השירות (בלי state) לא שולף שוב.
 */
export function useSherutConfig(id: string | null): SherutConfigState {
  const location = useLocation();
  const fromState = (location.state as { mfeConfig?: SherutMfeConfig } | null)?.mfeConfig ?? null;
  const [entry, setEntry] = useState<Entry | null>(null);
  const current = id && entry?.id === id ? entry : null;

  useEffect(() => {
    if (!id || current) return;
    if (fromState) { setEntry({ id, config: fromState }); return; }
    let cancelled = false;
    getSherutMfeConfig(id).then(
      (config) => { if (!cancelled) setEntry({ id, config }); },
      (err) => { if (!cancelled) setEntry({ id, error: (err as Error)?.message || 'שליפת הגדרות השירות נכשלה' }); },
    );
    // מעבר מהיר לשירות אחר — התשובה של הקודם לא נשמרת
    return () => { cancelled = true; };
  }, [id, fromState, current]);

  if (!id) return { status: 'none' };
  if (current && 'error' in current) return { status: 'error', message: current.error };
  // עד שה-effect שומר את ההגדרות מה-state — כבר משתמשים בהן, בלי רינדור של "טוען"
  const config = current ? current.config : fromState;
  if (!config) return { status: 'loading' };
  if (!isValidSherutConfig(config)) return { status: 'error', message: 'הגדרות השירות חסרות או שגויות' };
  return { status: 'ready', config };
}

/**
 * ה-Outlet context שהמעטפת מעבירה ל-routes שמתחת: ההגדרות שהיא שלפה ובדקה.
 * route ביניים (DigitalObjectsPage) מעביר אותו הלאה ל-Outlet שלו — עד האוברליי.
 */
export interface SherutOutletContext {
  mfeConfig: SherutMfeConfig | null;
}
