import type { AnyPerson } from '../store/personStore';
import type { PersonType } from '../types/openService';
import type { PersonRecord, PortfolioNavState } from '../types/personRecord';

/** סוגי האנשים שיש להם תיק, והפרמטר ב-URL שמזהה אותם */
const PORTFOLIOS: Record<AnyPerson['type'], { path: string; param: string }> = {
  employee: { path: '/employee-portfolio', param: 'employeeId' },
  customer: { path: '/customer-portfolio', param: 'customerId' },
};

export interface PortfolioTarget {
  path: string;
  param: string;
  /** ראש התיק של האדם, כולל המזהה */
  url: string;
  /** מתווסף ל-state של הניווט; ה-Layout של התיק קורא ממנו את האדם */
  state: PortfolioNavState;
}

/**
 * היעד של ניווט לתיק של אדם. מחזיר null לסוג שאין לו תיק (mishtamesh).
 * person — האובייקט מפקד האיתור; פקד בגרסה ישנה לא מעביר אותו, ואז התיק שולף מ-Elastic.
 */
export function portfolioTarget(
  personType: PersonType,
  id: string,
  person?: PersonRecord,
): PortfolioTarget | null {
  if (personType !== 'employee' && personType !== 'customer') return null;
  const { path, param } = PORTFOLIOS[personType];
  return { path, param, url: `${path}?${param}=${encodeURIComponent(id)}`, state: { person } };
}
