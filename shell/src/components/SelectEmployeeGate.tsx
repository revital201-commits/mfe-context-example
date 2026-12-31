import React, { useEffect, useState } from 'react';
import type { DigitalService } from '../types/openService';
import { registerSelectEmployeeGate, resolveEmployeeSelect } from '../services/selectEmployeeSignal';
import { SelectEmployeePopup } from './SelectEmployeePopup';

/**
 * "שער" בחירת עובד: מחובר לערוץ selectEmployeeSignal. כשקוד כלשהו קורא ל-waitForEmployeeSelect,
 * הרכיב מציג פופאפ בחירה, ובבחירה/סגירה פותר את ה-Promise הממתין.
 */
const SelectEmployeeGate: React.FC = () => {
  // השירות שממתין לבחירת עובד (null = הפופאפ סגור)
  const [pending, setPending] = useState<DigitalService | null>(null);

  // useEffect עם [] — ב-mount רושם את setPending כפונקציה שפותחת את הפופאפ
  useEffect(() => {
    registerSelectEmployeeGate(setPending);
  }, []);

  if (!pending) return null;

  return (
    <SelectEmployeePopup
      onSelected={(id) => { setPending(null); resolveEmployeeSelect(id); }}
      onClose={() => { setPending(null); resolveEmployeeSelect(null); }}
    />
  );
};

export default SelectEmployeeGate;
