import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet, useSearchParams, useNavigate } from 'react-router-dom';
import {useMatch } from 'react-router-dom';
import { useCurrentEmployee } from '../store/personStore';
import { Helper } from '../utils/urlHelper';
import { useClearUrlSearchOnChange } from '../hooks/useUrlSearch';
import { getSherutMfeConfig, type SherutMfeConfig } from '../services/sherutimService';
import SideNav from './SideNav';
import {
  PortfolioCloseButton,
  PortfolioHeaderFallback,
  PortfolioIdentity,
  PortfolioSwitchButton,
} from './EmployeePortfolioHeader';
import ConfirmDialog from './ConfirmDialog';
import { usePersonSwitch } from '../hooks/usePersonSwitch';
import { useLoadPerson } from '../hooks/useLoadPerson';

const EmployeePortfolioMFE = lazy(() => import('mfe_employee_portfolio/App'));

/**
 * ה-Layout של תיק עובד: קורא את employeeId מה-URL, טוען את העובד לסטור,
 * טוען את הגדרות השירות הפתוח (אם יש), ומציג: SideNav, כרטיס התיק (MFE employee-portfolio)
 * ואת ה-route הפנימי (Outlet) מתחתיו.
 */
const EmployeePortfolioLayout: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const employeeId = Helper.getParam('employeeId', searchParams) ?? '';
  const employee = useCurrentEmployee();
  const { loading, notFound } = useLoadPerson('employee', employeeId);

  useClearUrlSearchOnChange(employeeId);
  const { switchTo, confirmDialogProps } = usePersonSwitch('employee', employeeId);

  // שירות כדף מלא, או שירות אוברליי מעל האובייקטים הדיגיטליים
  const sherutPageMatch = useMatch('/employee-portfolio/sherutim/:idntSheryut/*');
  const sherutOverlayMatch = useMatch('/employee-portfolio/digital-objects/sherutim/:idntSheryut/*');
  const idntSheryut = (sherutPageMatch ?? sherutOverlayMatch)?.params.idntSheryut ?? null;
  // מקטע במצב מלא (/employee-portfolio/:section) — המסגרת בגובה קבוע והגלילה בתוך המקטע, לא בעמוד.
  // גם כשאוברליי פתוח מעל digital-objects — אחרת הגובה קופץ בפתיחה
  const isSectionFull = !!useMatch('/employee-portfolio/:section') || !!sherutOverlayMatch;
  const [mfeConfig, setMfeConfig] = useState<SherutMfeConfig | null>(null);

  // useEffect: כשהשירות הפתוח משתנה — טוען את הגדרות ה-MFE שלו (משמשות את כרטיס התיק:
  // טאב פעיל ונתוני הטאב המורחב). אין שירות פתוח — מאפס.
  useEffect(() => {
    if (!idntSheryut) { setMfeConfig(null); return; }
    getSherutMfeConfig(idntSheryut).then(setMfeConfig);
  }, [idntSheryut]);

  /** סגירת התיק — חזרה לדף הבית */
  const closePortfolio = () => navigate('/');

  return (
    <div className="flex items-start gap-4" dir="rtl">
      {/* תפריט המערכת — ימין */}
      {/* גובה = המסך פחות ההדר וה-breadcrumbs, 16px מעליו ו-24px ריפוד תחתון של Padded */}
      <div className="sticky top-[calc(var(--header-height)_+_var(--breadcrumb-space)_+_16px)] flex h-[calc(100vh_-_var(--header-height)_-_var(--breadcrumb-space)_-_40px)] self-start">
        <SideNav />
      </div>

      {/* תיק העובד — שמאל */}
      <section className={`flex min-w-0 flex-1 flex-col ${
        isSectionFull
          ? 'h-[calc(100vh_-_var(--header-height)_-_var(--breadcrumb-space)_-_40px)]'
          : 'min-h-[calc(100vh_-_var(--header-height)_-_var(--breadcrumb-space)_-_40px)]'
      }`}>
        {/* סגירת התיק — שורה נפרדת מעל הכרטיס, צמודה לימין. לא sticky — רק הכרטיס נדבק */}
        <div className="mb-3 flex">
          <PortfolioCloseButton onClose={closePortfolio} />
        </div>

        {/* כרטיס התיק: שורה 1 — זהות | טאבים | החלפה, שורה 2 — המידע של הטאב הפעיל. נדבק לראש המסך בגלילה */}
        <div className="sticky top-[calc(var(--header-height)_+_16px)] z-20 rounded-xl border border-[#E2E8F0] bg-white drop-shadow-[0_2px_5px_rgba(0,3,61,0.06)]">
          {loading || notFound ? (
            <PortfolioHeaderFallback state={notFound ? 'notFound' : 'loading'} onSwitch={switchTo} />
          ) : (
            <Suspense fallback={<PortfolioHeaderFallback state="loading" onSwitch={switchTo} />}>
              <EmployeePortfolioMFE
                extendedTabDataUrl={mfeConfig?.extendedTabDataUrl}
                selectedActiveTab={mfeConfig?.selectedActiveTab}
                headerEnd={<PortfolioIdentity person={employee} />}
                headerStart={<PortfolioSwitchButton onSwitch={switchTo} />}
              />
            </Suspense>
          )}
        </div>

        {/* גוף התיק — 24px מתחת לכרטיס, ישירות על רקע העמוד */}
        {/* min-h-0 לאורך השרשרת — כדי שבמצב מלא המקטע יתכווץ לגובה שנותר ויגלול בפנים */}
        {/* בטעינה / עובד לא נמצא — ריק; ההודעה והסקלטון מוצגים רק בכרטיס */}
        <div className="mt-6 flex min-h-0 min-w-0 flex-1 flex-col">
          {!notFound && !loading && employee && (
            // key — במעבר לעובד אחר התוכן נבנה מחדש ולא נשאר בו state של העובד הקודם
            <div key={employeeId} className="flex min-h-0 flex-1 flex-col [&>*]:min-h-0 [&>*]:flex-1">
              <Outlet context={{ mfeConfig }} />
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog {...confirmDialogProps} />
    </div>
  );
};

export default EmployeePortfolioLayout;
