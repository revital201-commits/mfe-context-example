import React from 'react';
import { Outlet } from 'react-router-dom';
import type { SherutConfigState, SherutOutletContext } from '../hooks/useSherutConfig';

interface Props {
  state: SherutConfigState;
  /** מה מוצג מתחת להודעת השגיאה — בתיק: דף ה-preview שלו */
  fallback?: React.ReactNode;
  /** כפתור "חזרה" בהודעת השגיאה (כשאין fallback) */
  onBack?: () => void;
}

/**
 * ה-Outlet של המעטפת, עם שער לשירות: בזמן שליפת ההגדרות — טעינה; הגדרות שגויות — שגיאה (וה-fallback),
 * בלי לרנדר את ה-routes שמתחת. תקין — ה-Outlet, עם ההגדרות ב-Outlet context.
 * מרונדר רק כשיש שירות ב-URL; בלי שירות המעטפת מרנדרת את ה-Outlet ישירות.
 */
const SherutConfigGate: React.FC<Props> = ({ state, fallback, onBack }) => {
  if (state.status === 'loading') {
    return <div className="p-12 text-center text-[#1E3BA2]" dir="rtl">⏳ טוען הגדרות שירות...</div>;
  }

  if (state.status === 'error') {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-4" dir="rtl">
        <div role="alert" className="rounded-lg bg-[#FFF0F0] p-4 text-[#C00]">
          <strong>לא ניתן לפתוח את השירות</strong>
          <p className="mt-2 text-sm">{state.message}</p>
          {onBack && (
            <button
              onClick={onBack}
              className="mt-3 cursor-pointer rounded-lg border border-[#C5CBDD] bg-transparent px-3 py-1 text-sm text-[#00033D]"
            >
              ← חזרה
            </button>
          )}
        </div>
        {fallback && <div className="flex min-h-0 flex-1 flex-col">{fallback}</div>}
      </div>
    );
  }

  const context: SherutOutletContext = { mfeConfig: state.status === 'ready' ? state.config : null };
  return <Outlet context={context} />;
};

export default SherutConfigGate;
