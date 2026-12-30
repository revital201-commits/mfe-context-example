import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useSelectedPerson, useSelectedPersonStore } from '../store/personStore';
import { getSherutMfeConfig, type SherutMfeConfig } from '../services/sherutimService';
import { resolveRoute } from '../services/openService';
import { loadRemoteModule } from '../utils/dynamicFederation';
import { isServiceRoute } from '../utils/serviceRoute';
import SherutOverlayView from '../components/overlay/SherutOverlayView';
import SherutPageView, { type Phase } from './SherutPageView';
import type { OpenService } from '../types/openService';

/**
 * הגדרות השירות: מה-state של הניווט (openService), ואם אין — קישור ישיר / רענון — מה-API.
 * כוללות גם את הגדרות התצוגה (displaySettings / overlaySize / title).
 */
function useSherutConfig(id: string): SherutMfeConfig | null {
  const location = useLocation();
  const fromState = (location.state as { mfeConfig?: SherutMfeConfig } | null)?.mfeConfig ?? null;
  const [fetched, setFetched] = useState<SherutMfeConfig | null>(null);

  // useEffect: אם ההגדרות לא הגיעו ב-state — מאפס ומביא אותן מה-API לפי id.
  // cancelled — מונע עדכון state מתשובה ישנה (id השתנה / הרכיב ירד).
  useEffect(() => {
    if (fromState || !id) return;
    let cancelled = false;
    setFetched(null);
    getSherutMfeConfig(id).then((c) => { if (!cancelled) setFetched(c); });
    return () => { cancelled = true; };
  }, [id, fromState]);

  return fromState ?? fetched;
}

/** תוצאת בדיקת הקישור: בודקים עדיין / הקישור תקין / הקישור לא מתאים לשירות */
type ServiceStatus = 'checking' | 'ready' | 'mismatch';

/**
 * בודק שהקישור תקין — שהשירות באמת אמור להיפתח ב-URL הנוכחי (חשוב בדיפ לינק / רענון,
 * כשלא הגענו דרך openService):
 * 1. סוג האדם בתיק (עובד / לקוח) הוא סוג שהשירות מיועד לו (objectType).
 * 2. ה-URL הנוכחי מתחיל בנתיב ש-resolveRoute היה בונה לשירות הזה — כולל ניווט פנימי בתוך השירות.
 *
 * @param skip — מדלגים כשממילא מפנים ל-route אחר (אוברליי ↔ דף מלא); הבדיקה תרוץ אחרי ההפניה
 */
function useServiceRouteCheck(
  id: string,
  mfeConfig: SherutMfeConfig | null,
  portfolio: 'employee' | 'customer' | undefined,
  skip: boolean,
): ServiceStatus {
  const location = useLocation();
  const [status, setStatus] = useState<ServiceStatus>('checking');

  // useEffect: רץ כשההגדרות נטענות, וכשה-URL משתנה (גם בניווט פנימי של השירות).
  // cancelled — אם הבדיקה כבר לא רלוונטית (ה-URL השתנה שוב / הרכיב ירד), לא מעדכנים state
  useEffect(() => {
    // שירות מחוץ לתיק (/sherutim/:id) — אין אדם להשוות אליו, אין מה לבדוק
    if (!portfolio) { setStatus('ready'); return; }
    // ההגדרות עוד לא נטענו, או שמיד מפנים — מחכים
    if (!mfeConfig || skip) { setStatus('checking'); return; }

    let cancelled = false;

    const check = async () => {
      // סוג האדם שנבחר בתיק. אם עוד לא בסטור — הסוג של התיק שב-URL (/employee-portfolio → employee)
      const personType = useSelectedPersonStore.getState().person?.type ?? portfolio;

      // 1. התאמה בין סוג האדם לשירות. objectType ריק / חסר = השירות לא מגביל סוג אדם.
      //    (כשהגענו מ-openService אין objectType ב-state — הבורר כבר סינן לפי הסוג)
      const objectType = mfeConfig.objectType;
      if (objectType?.length && !objectType.includes(personType)) {
        setStatus('mismatch');
        return;
      }

      // 2. בונים את ה-URL שהשירות היה נפתח בו אילו פתחו אותו מהרשימה —
      //    אותה פונקציה בדיוק (resolveRoute), כדי שהבדיקה לא תסטה מהניווט האמיתי
      const { url } = await resolveRoute({
        idntSheryut: id,
        objectType: objectType ?? [],
        isOverlay: mfeConfig.displaySettings === 'overlay',
        isTaregtBlank: false, // שירות שנפתח בטאב חדש לא מגיע ל-route הזה
        personType,
      });
      if (cancelled) return;

      // רק הנתיב, בלי ה-query (employeeId / q) — הם לא חלק מההשוואה
      const expectedPath = url.split('?')[0];

      // הנתיב הנוכחי = הנתיב של השירות, או נתיב פנימי שלו (/sherutim/SHR004/step2) → תקין
      setStatus(isServiceRoute(location.pathname, expectedPath) ? 'ready' : 'mismatch');
    };

    check();
    return () => { cancelled = true; };
  }, [id, mfeConfig, portfolio, skip, location.pathname]);

  return status;
}

interface Props {
  /** התיק שה-route נמצא בתוכו. בלי תיק — השירות תמיד נפתח כדף מלא, גם אם הוגדר כאוברליי */
  portfolio?: 'employee' | 'customer';
  /**
   * ה-route הוא ילד של digital-objects (…/digital-objects/sherutim/:id) — המקום של שירותי אוברליי.
   * אם ההגדרות לא תואמות ל-route (קישור ישן / משותף) — מפנים ל-route הנכון.
   */
  overlayRoute?: boolean;
  /** לשירות שנפתח כדף מלא */
  openService?: OpenService;
}

/**
 * מציג שירות דינמי: משיג את הגדרות השירות, טוען את ה-MFE שלו בזמן ריצה (loadRemoteModule),
 * ומחליט אם להציג אותו באוברליי (בתוך תיק, כשהוגדר overlay) או כדף מלא.
 * אם ה-route לא מתאים לסוג התצוגה — מפנה ל-route הנכון.
 */
export const SherutDynamicView: React.FC<Props> = ({ portfolio, overlayRoute = false }) => {
  const { idntSheryut, '*': rest } = useParams<{ idntSheryut?: string; '*': string }>();
  const id = idntSheryut ?? '';
  const navigate = useNavigate();
  const location = useLocation();
  const person = useSelectedPerson();
  const mfeConfig = useSherutConfig(id);
  const root = portfolio ? `/${portfolio}-portfolio` : '';

  // דף מלא: חזרה לדף הבית של התיק. אוברליי: נשארים על האובייקטים הדיגיטליים (ההורה — לא נטען מחדש).
  // אותם פרמטרים בשני המקרים (employeeId / customerId / doSearch / q)
  const goBack = useCallback(
    () => navigate(
      !portfolio ? '/'
        : overlayRoute ? `${root}/digital-objects${location.search}`
        : `${root}${location.search}`,
    ),
    [navigate, portfolio, overlayRoute, root, location.search],
  );

  const [phase, setPhase] = useState<Phase>('module');
  const [DynamicComponent, setDynamicComponent] = useState<React.ComponentType<any> | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * טוען את רכיב ה-MFE של השירות לפי ההגדרות: phase='module' בזמן טעינה, 'done' בהצלחה,
   * 'error' בכישלון. signal.cancelled — אם הטעינה כבר לא רלוונטית, לא מעדכנים state.
   */
  const loadSherut = useCallback(async (signal: { cancelled: boolean }) => {
    if (!mfeConfig) return;
    try {
      setPhase('module');
      const Component = await loadRemoteModule(mfeConfig.remoteUrl, mfeConfig.module);
      if (signal.cancelled) return;
      setDynamicComponent(() => Component);
      setPhase('done');
    } catch (err) {
      if (!signal.cancelled) {
        setError((err as Error).message);
        setPhase('error');
      }
    }
  }, [mfeConfig]);

  // useEffect: בכל פעם ש-loadSherut משתנה (כלומר ההגדרות השתנו) — מתחיל טעינה של ה-MFE.
  // cleanup מסמן את הטעינה הקודמת כמבוטלת.
  useEffect(() => {
    if (!id) return;
    const signal = { cancelled: false };
    loadSherut(signal);
    return () => { signal.cancelled = true; };
  }, [loadSherut]);

  // אוברליי — רק בתוך תיק: האובייקטים הדיגיטליים מתחת, השירות בחלון צף מעליהם. אחרת — דף מלא.
  const isOverlay = mfeConfig?.displaySettings === 'overlay' && !!portfolio;
  // ההגדרות וה-route לא תואמים (אוברליי ↔ דף מלא) — מפנים ל-route הנכון (למטה)
  const needsRedirect = !!mfeConfig && !!portfolio && isOverlay !== overlayRoute;

  // בדיקת הקישור — לפני ה-return-ים, כי זה hook. בזמן הפניה מדלגים; הבדיקה רצה על ה-route הנכון
  const serviceStatus = useServiceRouteCheck(id, mfeConfig, portfolio, needsRedirect);

  if (!mfeConfig) {
    return <div style={{ padding: '48px', textAlign: 'center', color: '#1E3BA2', direction: 'rtl' }}>⏳ טוען הגדרות שירות...</div>;
  }

  // מפנים, ומעבירים את ה-mfeConfig כדי לא לטעון שוב. rest — שומר על הניווט הפנימי של השירות
  if (needsRedirect) {
    const tail = rest ? `/${rest}` : '';
    const to = `${root}${isOverlay ? '/digital-objects' : ''}/sherutim/${id}${tail}${location.search}`;
    return <Navigate to={to} replace state={{ ...(location.state as object | null), mfeConfig }} />;
  }

  // הקישור לא מתאים לשירות (למשל שירות של לקוחות בתיק עובד) — לא מציגים את השירות
  if (serviceStatus === 'mismatch') {
    return (
      <div className="p-12 text-center text-[#00033D]" dir="rtl">
        <p className="mb-4">הקישור לשירות אינו תקין — השירות לא זמין עבור התיק הזה.</p>
        <button
          onClick={goBack}
          className="cursor-pointer rounded-lg border border-[#C5CBDD] bg-white px-3 py-1 text-[13px]"
        >
          ← חזרה
        </button>
      </div>
    );
  }

  // הבדיקה עוד רצה — לא מציגים את השירות לפני שידוע שהקישור תקין
  if (serviceStatus === 'checking') {
    return <div className="p-12 text-center text-[#1E3BA2]" dir="rtl">⏳ בודק קישור לשירות...</div>;
  }

  return isOverlay ? (
    <SherutOverlayView
      serviceId={id}
      title={mfeConfig.title ?? ''}
      initialSize={mfeConfig.overlaySize ?? 'm'}
      Component={phase === 'done' ? DynamicComponent : null}
      error={phase === 'error' ? error : null}
      serviceProps={{ idntSheryut: id, employeeId: person?.id ?? '' }}
      onClose={goBack}
    />
  ) : (
    <SherutPageView
      phase={phase}
      error={error}
      Component={DynamicComponent}
      idntSheryut={id}
      employeeId={person?.id ?? ''}
      onBack={goBack}
    />
  );
};
