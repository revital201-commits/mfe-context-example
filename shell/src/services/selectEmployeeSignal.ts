import type { DigitalService } from '../types/openService';

/**
 * ערוץ תקשורת פשוט (מחוץ ל-React) בין קוד שצריך לבקש בחירת עובד
 * לבין רכיב ה-UI שמציג את הבורר (SelectEmployeeGate).
 */
type Trigger = (flat: DigitalService) => void;
/** הפונקציה שה-UI רשם — פותחת את בורר העובד */
let _trigger: Trigger | null = null;
/** ה-resolve של ה-Promise שממתין כרגע לבחירה */
let _resolve: ((id: string | null) => void) | null = null;

/** רכיב ה-UI רושם כאן את הפונקציה שפותחת את הבורר */
export const registerSelectEmployeeGate = (fn: Trigger) => { _trigger = fn; };

/** פותח את הבורר ומחזיר Promise שייפתר עם מזהה העובד שנבחר (או null אם בוטל) */
export const waitForEmployeeSelect = (flat: DigitalService): Promise<string | null> =>
  new Promise(resolve => {
    _resolve = resolve;
    _trigger?.(flat);
  });

/** ה-UI קורא לזה אחרי בחירה/ביטול — פותר את ה-Promise הממתין ומנקה אותו */
export const resolveEmployeeSelect = (id: string | null) => {
  _resolve?.(id);
  _resolve = null;
};
