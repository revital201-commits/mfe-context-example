import { useCallback, useRef, useState } from 'react';
import type { PersonType } from '../types/openService';
import type { PersonRecord } from '../types/personRecord';

export interface SelectedPerson {
  idnt: string;
  personType: PersonType;
  /** האובייקט מפקד האיתור — עובר ב-state של הניווט לתיק */
  person?: PersonRecord;
}

export interface EmployeePickerPopupProps {
  open: boolean;
  objectType?: PersonType[] | null;
  onSelected: (idnt: string, personType: PersonType, person?: PersonRecord) => void;
  onClose: () => void;
}

export interface UseEmployeePickerPopupReturn {
  waitForEmployee: (objectType?: PersonType[] | null) => Promise<SelectedPerson | null>;
  pickerProps: EmployeePickerPopupProps;
}

/**
 * פופאפ בחירת אדם מבוסס Promise: `const p = await waitForEmployee(['employee'])`.
 * מחזיר את הפונקציה לפתיחה + את ה-props לרכיב EmployeePickerPopup.
 */
export function useEmployeePickerPopup(): UseEmployeePickerPopupReturn {
  const [open, setOpen] = useState(false);
  // אילו סוגי אנשים מותר לבחור בפופאפ הנוכחי
  const [objectType, setObjectType] = useState<PersonType[] | null | undefined>(undefined);
  // ה-resolve של ה-Promise שממתין לבחירה
  const pendingResolve = useRef<((result: SelectedPerson | null) => void) | null>(null);

  /**
   * פותח את הפופאפ ומחזיר Promise שייפתר עם האדם שנבחר (או null בסגירה).
   * אם הפופאפ כבר פתוח — לא פותח שוב, רק מחליף את ה-resolve הממתין בחדש.
   */
  const waitForEmployee = useCallback((objectType?: PersonType[] | null): Promise<SelectedPerson | null> => {
    setObjectType(objectType);
    if (pendingResolve.current) {
      return new Promise((resolve) => { pendingResolve.current = resolve; });
    }
    setOpen(true);
    return new Promise((resolve) => { pendingResolve.current = resolve; });
  }, []);

  /** נקרא מהפופאפ כשנבחר אדם — פותר את ה-Promise עם האדם וסוגר */
  const onSelected = useCallback((idnt: string, personType: PersonType, person?: PersonRecord) => {
    pendingResolve.current?.({ idnt, personType, person });
    pendingResolve.current = null;
    setOpen(false);
  }, []);

  /** נקרא בסגירה בלי בחירה — פותר את ה-Promise עם null וסוגר */
  const onClose = useCallback(() => {
    pendingResolve.current?.(null);
    pendingResolve.current = null;
    setOpen(false);
  }, []);

  return {
    waitForEmployee,
    pickerProps: { open, objectType, onSelected, onClose },
  };
}
