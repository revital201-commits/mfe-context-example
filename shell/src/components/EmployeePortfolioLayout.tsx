import React, { lazy, Suspense } from 'react';
import { Outlet, useSearchParams, useNavigate } from 'react-router-dom';
import {useMatch } from 'react-router-dom';
import { useCurrentEmployee } from '../store/personStore';
import { Helper } from '../utils/urlHelper';
import { useClearUrlSearchOnChange } from '../hooks/useUrlSearch';
import { useSherutConfig } from '../hooks/useSherutConfig';
import SherutConfigGate from './SherutConfigGate';
import SideNav from './SideNav';
import {
  PortfolioActions,
  PortfolioHeaderFallback,
  PortfolioIdentity,
} from './EmployeePortfolioHeader';
import ConfirmDialog from './ConfirmDialog';
import { usePersonSwitch } from '../hooks/usePersonSwitch';
import { useLoadPerson } from '../hooks/useLoadPerson';

const EmployeePortfolioMFE = lazy(() => import('mfe_employee_portfolio/App'));

interface Props {
  /** מוצג במקום ה-routes כשהשירות שב-URL שגוי — דף ה-preview של התיק */
  sherutFallback?: React.ReactNode;
}

/**
 * ה-Layout של תיק עובד: קורא את employeeId מה-URL, טוען את העובד לסטור,
 * טוען את הגדרות השירות הפתוח (אם יש), ומציג: SideNav, כרטיס התיק (MFE employee-portfolio)
 * ואת ה-route הפנימי (Outlet) מתחתיו.
 */
const EmployeePortfolioLayout: React.FC<Props> = ({ sherutFallback }) => {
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
  // המעטפת שולפת ובודקת את הגדרות השירות: הכרטיס צריך אותן, והשירות שמתחת מקבל אותן ממנה
  const sherut = useSherutConfig(idntSheryut);
  const mfeConfig = sherut.status === 'ready' ? sherut.config : null;
  // מקטע במצב מלא (/employee-portfolio/:section) — המסגרת בגובה קבוע והגלילה בתוך המקטע, לא בעמוד.
  // גם כשאוברליי פתוח מעל digital-objects — אחרת הגובה קופץ בפתיחה. שירות שגוי — מוצג ה-preview
  const isSectionFullRoute = !!useMatch('/employee-portfolio/:section') || !!sherutOverlayMatch;
  const isSectionFull = isSectionFullRoute && sherut.status !== 'error';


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
        {/* כרטיס התיק: שורה 1 — זהות | טאבים | החלפה + סגירה, שורה 2 — המידע של הטאב הפעיל. נדבק לראש המסך בגלילה */}
        <div className="sticky top-[calc(var(--header-height)_+_16px)] z-20 rounded-xl border border-[#E2E8F0] bg-white drop-shadow-[0_2px_5px_rgba(0,3,61,0.06)]">
          {loading || notFound ? (
            <PortfolioHeaderFallback state={notFound ? 'notFound' : 'loading'} onSwitch={switchTo} onClose={closePortfolio} />
          ) : (
            <Suspense fallback={<PortfolioHeaderFallback state="loading" onSwitch={switchTo} onClose={closePortfolio} />}>
              <EmployeePortfolioMFE
                extendedTabDataUrl={mfeConfig?.extendedTabDataUrl}
                selectedActiveTab={mfeConfig?.selectedActiveTab}
                headerEnd={<PortfolioIdentity person={employee} />}
                headerStart={<PortfolioActions onSwitch={switchTo} onClose={closePortfolio} />}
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
              {/* שירות שגוי (גם אוברליי) — לא מרנדרים את ה-routes שמתחת, ומציגים את ה-preview של התיק */}
              {/* שירות ב-URL — דרך השער; אחרת (preview / מקטעים) — ה-Outlet ישירות */}
              {idntSheryut
                ? <SherutConfigGate state={sherut} fallback={sherutFallback} />
                : <Outlet />}
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog {...confirmDialogProps} />
    </div>
  );
};

export default EmployeePortfolioLayout;
