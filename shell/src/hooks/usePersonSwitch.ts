import { useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { PersonType } from '../types/openService';
import type { PersonRecord } from '../types/personRecord';
import { portfolioTarget } from '../utils/portfolioTarget';
import { useConfirmDialog } from './useConfirmDialog';

/** מי מופיע בחיפוש של "החלפה" */
export const SWITCHABLE: PersonType[] = ['employee', 'customer'];

/** שירות פתוח — כדף מלא או כאוברליי מעל digital-objects (לא רשימת השירותים /sherutim) */
const SERVICE_OPEN = /\/sherutim\/[^/]+/;

/**
 * החלפת האדם בתוך התיק — מקבל את האדם שנבחר (ב-PersonSwitchButton) ומבצע את המעבר.
 * מקור האמת הוא ה-URL: משנים את הפרמטר (employeeId / customerId) ומעבירים את האובייקט שנבחר ב-state; ה-Layout מעדכן את personStore (useLoadPerson).
 * - אותו סוג — ה-pathname נשמר (שירות / מקטע / אוברליי נשארים פתוחים ומתעדכנים לאדם החדש).
 * - סוג אחר — מעבר לראש התיק של הסוג השני.
 * - שירות פתוח — אישור לפני ההחלפה (המעטפת לא יודעת אם יש בו שינויים שלא נשמרו).
 * - push — "אחורה" בדפדפן מחזיר לאדם הקודם.
 */
export function usePersonSwitch(currentType: PersonType, currentId: string) {
  const { confirm, dialogProps } = useConfirmDialog();
  const navigate = useNavigate();

  // ה-location העדכני אחרי ה-await (לא זה שנלכד כשהפונקציה נוצרה)
  const location = useLocation();
  const locationRef = useRef(location);
  locationRef.current = location;

  /**
   * מבצע החלפה לאדם idnt מסוג personType:
   * - סוג לא נתמך או אותו אדם — לא עושה כלום.
   * - אם שירות פתוח — מבקש אישור (ויוצא אם בוטל).
   * - אותו סוג — מעדכן רק את הפרמטר ב-URL באותו נתיב, ומחליף ב-state רק את person.
   * - סוג אחר — מנווט לתיק של הסוג השני.
   */
  const switchTo = useCallback(async (idnt: string, personType: PersonType, person?: PersonRecord) => {
    const target = portfolioTarget(personType, idnt, person);
    if (!target) return;
    const sameType = personType === currentType;
    if (sameType && idnt === currentId) return;

    if (SERVICE_OPEN.test(locationRef.current.pathname)) {
      const ok = await confirm({
        title: 'יש שירות פתוח',
        message: sameType
          ? 'השירות ייטען מחדש עבור האדם שנבחר. שינויים שלא נשמרו יאבדו. להחליף?'
          : 'השירות ייסגר והתיק יוחלף. שינויים שלא נשמרו יאבדו. להחליף?',
        confirmLabel: 'החלפה',
      });
      if (!ok) return;
    }

    const { pathname, search, state } = locationRef.current;
    if (sameType) {
      const params = new URLSearchParams(search);
      params.set(target.param, idnt); // פרמטר רגיל גובר על זה שבתוך q (Helper.getParam)
      // שאר ה-state נשמר — בו נמצא ה-mfeConfig של שירות פתוח; person תמיד נדרס, גם ב-undefined
      navigate({ pathname, search: params.toString() }, { state: { ...state, ...target.state } });
    } else {
      navigate(target.url, { state: target.state });
    }
  }, [confirm, navigate, currentType, currentId]);

  return { switchTo, confirmDialogProps: dialogProps };
}
