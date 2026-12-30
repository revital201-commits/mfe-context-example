import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { flattenMeta, resolveRoute } from '../services/openService';
import type { Service, DigitalService, PersonType } from '../types/openService';
import type { SelectedPerson } from './useEmployeePickerPopup';
import { useSelectedPersonStore } from '../store/personStore';
import { useOverlayStore } from '../store/overlayStore';
import { portfolioTarget } from '../utils/portfolioTarget';

/** מוסיף ל-URL של השירות את הפרמטר שהתיק מזהה לפיו את האדם (employeeId / customerId) */
function withPersonParam(url: string, param: string, idnt: string): string {
  const [path, query] = url.split('?');
  const params = new URLSearchParams(query);
  params.set(param, idnt);
  return `${path}?${params}`;
}

/**
 * hook לפתיחת שירות מתוך רשימת השירותים.
 * @param waitForEmployee פונקציה שפותחת בורר אדם ומחכה לבחירה (כשאין אדם נבחר)
 */
export const useOpenService = (
  waitForEmployee: (objectType?: PersonType[] | null) => Promise<SelectedPerson | null>,
) => {
  const navigate = useNavigate();

  // שירות אוברליי מנווט כמו כל שירות — SherutDynamicView מחליט אם להציג אותו כדף מלא או באוברליי
  /** מחשב את היעד (resolveRoute) ומבצע: טאב חדש (blank) או ניווט פנימי עם state.
   *  selected — האדם שנבחר עכשיו בבורר: המזהה שלו נכנס ל-URL והאובייקט ל-state, ליד ה-mfeConfig */
  const navToServcie = useCallback(async (flat: DigitalService, selected?: SelectedPerson) => {
    const { url, state, openType, setup } = await resolveRoute(flat);

    switch (openType) {
      case 'blank':
        window.open(url, '_blank', setup ?? '');
        break;
      case 'navigate': {
        const target = selected && portfolioTarget(selected.personType, selected.idnt, selected.person);
        if (target) navigate(withPersonParam(url, target.param, selected.idnt), { state: { ...state, ...target.state } });
        else navigate(url, { state });
        break;
      }
    }
  }, [navigate]);

  /**
   * פותח שירות:
   * 1. משטח את נתוני השירות.
   * 2. אם זה אוברליי וכבר יש אוברליי פתוח — מהבהב בחלון הקיים ועוצר.
   * 3. אם אין אדם נבחר — פותח בורר; אחרי בחירה מוסיף את מזהה האדם לפרמטרים
   *    (למשל idntEmployee=123) ומנווט.
   * 4. אחרת — מנווט מיד.
   */
  const openService = useCallback(async (meta: Service) => {
    const flat = flattenMeta(meta) as DigitalService & Record<string, any>;

    // רק אוברליי אחד בכל פעם — לא מנווטים, החלון הפתוח מהבהב ומציג הודעה
    const overlay = useOverlayStore.getState();
    if (flat.isOverlay && overlay.openServiceId) {
      overlay.nudge();
      return;
    }

    const { person } = useSelectedPersonStore.getState();
    if (!person) {
      // רשימה ריקה = השירות לא מגביל סוג אדם; לפקד זה null (עם [] הוא לא מציג אף אחד)
      waitForEmployee(flat.objectType?.length ? flat.objectType : null).then((selected) => {
        if (selected == null) return;
        const { idnt, personType } = selected;
        const personParam = `idnt${personType.charAt(0).toUpperCase() + personType.slice(1)}=${idnt}`;
        const flatWithPerson = {
          ...flat,
          personType,
          sherutimUrlParams: flat.sherutimUrlParams
            ? `${flat.sherutimUrlParams}&${personParam}`
            : personParam,
        };
        navToServcie(flatWithPerson, selected);
      });
      return;
    }

    navToServcie(flat);
  }, [navToServcie, waitForEmployee]);

  return { openService, navToServcie };
};
