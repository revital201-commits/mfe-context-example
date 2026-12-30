import React, { useEffect, lazy, Component, ReactNode, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation} from 'react-router-dom';
import { useAppContext } from './store/appContext';
import { Header } from './components/Header';
import Breadcrumbs from './components/Breadcrumbs';
import { useMenuStore, useMenuItems } from './store/menuStore';
import { crumb, personCrumb, sectionCrumb, sherutCrumb } from './breadcrumbs/crumbLabels';
import EmployeePortfolioLayout from './components/EmployeePortfolioLayout';
import CustomerPortfolioLayout from './components/CustomerPortfolioLayout';
import { CustomerSherutimPreview, CustomerSherutimFull } from './components/CustomerPortfolioSherutim';
import EmployeePortfolioIndex from './components/EmployeePortfolioIndex';
import ExternalIframeView from './components/ExternalIframeView';
import LegacySectionRedirect from './components/LegacySectionRedirect';
import EmployeePortfolioExternalRedirect from './components/EmployeePortfolioExternalRedirect';
import { SherutDynamicView } from './sections/SherutDynamicView';
import SherutimWrapper from './components/SherutimWrapper';
import DigitalObjectsPage from './components/DigitalObjectsPage';
import { useOpenService } from './hooks/useOpenService';
import { useEmployeePickerPopup } from './hooks/useEmployeePickerPopup';
import EmployeePickerPopup from './components/EmployeePickerPopup';
import SelectEmployeePage from './components/SelectEmployeePage';
import HomePage from './components/home/HomePage';
import { mfe } from './components/MfeSlot';

const SherutimFullMFE = lazy(() => import('mfe_sherutim/Full'));

/**
 * Error Boundary "שקט" סביב ה-Routes: תופס שגיאות שקורות בזמן מעבר בין routes
 * (למשל MFE שעדיין נטען), כותב אזהרה לקונסול ומאפס את מצב השגיאה מיד —
 * כך שהמסך לא מתחלף במסך שגיאה אלא ממשיך לרנדר את הילדים.
 */
class SilentErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  /** React קורא לזה כשילד זורק שגיאה — מסמן שיש שגיאה */
  static getDerivedStateFromError() { return { hasError: true }; }
  /** אחרי שנתפסה שגיאה — מדפיס אזהרה ומאפס את הדגל בטיק הבא */
  componentDidCatch(error: Error) {
    console.warn('[Route transition error suppressed]', error.message);
    setTimeout(() => this.setState({ hasError: false }), 0);
  }
  render() { return this.props.children; }
}

/** mock: טעינת session של המשתמש (משתמש + יחידות זמינות), עם השהיה של 600ms */
async function fetchUserSession() {
  await new Promise((r) => setTimeout(r, 600));
  return {
    user: {
      id: 'u-001',
      name: 'דנה לוי',
      email: 'dana@org.co.il',
      roles: ['admin', 'user'],
      image: 'https://i.pravatar.cc/150?img=47',
    },
    availableUnits: [
      { id: 'unit-1', name: 'מחלקת כספים', department: 'finance' },
      { id: 'unit-2', name: 'מחלקת HR', department: 'hr' },
      { id: 'unit-3', name: 'מחלקת IT', department: 'it' },
    ],
  };
}

/**
 * ריפוד ברירת המחדל של מסכים שאינם דף הבית (דף הבית מנהל את הריפוד שלו).
 * מלמעלה — מתחת להדר הקבוע ולשורת ה-Breadcrumbs
 */
const Padded: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="p-6 pt-[calc(var(--header-height)_+_var(--breadcrumb-space)_+_16px)]">{children}</div>
);

/** נתיב ישן: /patient-portfolio/... → /customer-portfolio/... (שומר על תת-נתיב, query ו-hash) */
const LegacyPatientPortfolioRedirect: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  const to = pathname.replace(/^\/patient-portfolio/, '/customer-portfolio') + search + hash;
  return <Navigate to={to} replace />;
};

/**
 * האפליקציה שבתוך ה-Router: Header, Breadcrumbs, כל ה-Routes ופופאפ בחירת האדם.
 * כאן נוצרת הפונקציה openService שמועברת לכל הרכיבים שפותחים שירותים.
 */
const RouterApp: React.FC = () => {
  const { waitForEmployee, pickerProps } = useEmployeePickerPopup();
  const { openService } = useOpenService(waitForEmployee);
  const navigate = useNavigate();

  // התפריט — פעם אחת; SideNav וה-Breadcrumbs קוראים אותו מ-menuStore
  // useEffect עם [] — רץ פעם אחת ב-mount ומפעיל טעינה של התפריט לסטור
  useEffect(() => { useMenuStore.getState().load(); }, []);
  const menuItems = useMenuItems();

  /**
   * פריטי תפריט שהם MFE נטענים מחוץ ל-<Routes>; ה-route שלהם ריק (element={null}) —
   * רק כדי שה-URL יתאים ושיהיה להם פירור. ניווט פנימי ב-MFE (/*) — דרך useBreadcrumb
   */
  const renderMfeDummyRoutes = () =>
    menuItems.map((item) => {
      if (!(item.module && item.scope && item.remoteUrl)) return null;
      return <Route key={`dummy-${item.id}`} path={`${item.path}/*`} element={null} handle={crumb(item.label)} />;
    });

  /**
   * ה-routes — משותפים ל-<Routes> ול-<Breadcrumbs>. הפירור של כל route מוגדר עליו: handle={crumb(...)}.
   * פירור לכל סגמנט ב-URL — ה-route שמוצג בכל קידומת של הכתובת (useRouteCrumbs), בלי תלות בקינון.
   * "דף הבית" נוסף תמיד ע"י ה-Breadcrumbs ("/" הוא route אח, לא הורה)
   */
  const appRoutes = useMemo(() => (
    <>
      <Route path="/" element={<HomePage openService={openService} />} />
      <Route path="/select-employee" element={<Padded><SelectEmployeePage /></Padded>} handle={crumb('בחירת עובד')} />
      {/* <Route path="/customer-portfolio" element={<EmployeePortfolioExternalRedirect />}> */}
        <Route path="/customer-portfolio" element={<Padded><CustomerPortfolioLayout sherutFallback={<CustomerSherutimPreview openService={openService} />} /></Padded>} handle={crumb(personCrumb('תיק לקוח'))}>
          <Route index element={<CustomerSherutimPreview openService={openService} />} />
          {/* רשימת השירותים הורה של השירות — כדי שה-breadcrumb יהיה תיק ‹ שירותים ‹ שירות */}
          <Route path="sherutim" handle={crumb('שירותים דיגיטליים')}>
            <Route index element={<CustomerSherutimFull openService={openService} />} />
            <Route path=":idntSheryut/*" element={<SherutDynamicView portfolio="customer" openService={openService} />} handle={crumb(sherutCrumb)} />
          </Route>
          {/* שירותי אוברליי — ילד של digital-objects, כך שהדף שמתחת לא נטען מחדש */}
          <Route path="digital-objects" element={<DigitalObjectsPage portfolio="customer" openService={openService} />} handle={crumb('אובייקטים דיגיטליים')}>
            {/* "sherutim" בלי handle — הקידומת digital-objects/sherutim אינה דף ולא מקבלת פירור */}
            <Route path="sherutim">
              <Route path=":idntSheryut/*" element={<SherutDynamicView portfolio="customer" overlayRoute openService={openService} />} handle={crumb(sherutCrumb)} />
            </Route>
          </Route>
        </Route>
      {/* </Route> */}
      {/* כמו בתיק לקוח — הרשימה הורה של השירות */}
      <Route path="/sherutim" handle={crumb('שירותים דיגיטליים')}>
        <Route index element={<Padded>{mfe('טוען שירותים...', SherutimFullMFE, { openService, navigate })}</Padded>} />
        <Route path=":idntSheryut/*" element={<Padded><SherutimWrapper /></Padded>} handle={crumb(sherutCrumb)}>
          <Route path="*" element={<SherutDynamicView />} />
        </Route>
      </Route>
      {/* <Route path="/employee-portfolio" element={<EmployeePortfolioExternalRedirect />}> */}
        <Route path="/employee-portfolio" element={<Padded><EmployeePortfolioLayout sherutFallback={<EmployeePortfolioIndex openService={openService} />} /></Padded>} handle={crumb(personCrumb('תיק עובד'))}>
          <Route index element={<EmployeePortfolioIndex openService={openService} />} />
          {/* שירותי אוברליי — ילד של digital-objects, כך שהדף שמתחת לא נטען מחדש. לפני :section */}
          <Route path="digital-objects" element={<DigitalObjectsPage portfolio="employee" openService={openService} />} handle={crumb('אובייקטים דיגיטליים')}>
            {/* "sherutim" בלי handle — הקידומת digital-objects/sherutim אינה דף ולא מקבלת פירור */}
            <Route path="sherutim">
              <Route path=":idntSheryut/*" element={<SherutDynamicView portfolio="employee" overlayRoute openService={openService} />} handle={crumb(sherutCrumb)} />
            </Route>
          </Route>
          <Route path="sherutim/:idntSheryut/*" element={<SherutDynamicView portfolio="employee" openService={openService} />} handle={crumb(sherutCrumb)} />
          <Route path=":section" handle={crumb(sectionCrumb)}>
            <Route index element={<LegacySectionRedirect openService={openService} />} />
            <Route path=":itemId" element={<ExternalIframeView />} handle={crumb(({ params }) => params.itemId ?? null)} />
          </Route>
        </Route>
      {/* </Route> */}
      {renderMfeDummyRoutes()}
    </>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [openService, navigate, menuItems]);

  return (
    <>
      <div style={{ fontFamily: 'Arial, sans-serif', direction: 'rtl' }}>
        <Header />
        <main className="relative">
          <Breadcrumbs routes={appRoutes} />
          <SilentErrorBoundary>
          <Routes>{appRoutes}</Routes>
          </SilentErrorBoundary>
        </main>
      </div>
      <EmployeePickerPopup {...pickerProps} />
    </>
  );
};

/**
 * רכיב השורש: טוען את ה-session של המשתמש, ועד שהוא נטען מציג מסך טעינה.
 * אחרי הטעינה — עוטף את האפליקציה ב-BrowserRouter.
 */
const App: React.FC = () => {
  const { user, setUser, setSelectedUnit } = useAppContext();

  // useEffect עם [] — רץ פעם אחת ב-mount: טוען את ה-session, שומר את המשתמש,
  // את רשימת היחידות, ובוחר את היחידה הראשונה כברירת מחדל
  useEffect(() => {
    fetchUserSession().then(({ user, availableUnits }) => {
      setUser(user);
      useAppContext.setState({ availableUnits });
      setSelectedUnit(availableUnits[0]);
    });
  }, []);

  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '16px', color: '#555' }}>
        ⏳ טוען נתוני משתמש...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <RouterApp />
    </BrowserRouter>
  );
};

export default App;
