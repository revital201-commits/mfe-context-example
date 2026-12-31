/**
 * האובייקט הגולמי של אדם, כמו שהוא מגיע מפקד האיתור (mfe-search-employee) ומ-Elastic.
 * זה לא הטייפ של הסטור — ההמרה ב-services/personMapper.ts.
 *
 * MOCK: כשיתקבל המבנה האמיתי מעדכנים רק את הקובץ הזה ואת ה-mapper.
 * רק type ו-id חובה; כל שאר השדות עלולים לחסור.
 */
interface BaseRecord {
  id: string;
  /** שם מלא לתצוגה בפקד */
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export interface EmployeeRecord extends BaseRecord {
  type: 'employee';
  employeeNumber?: string;
  tz?: string;
  yearsInCompany?: number;
  unit?: string;
  department?: string;
  role?: string;
  image?: string;
  skills?: string[];
}

export interface CustomerRecord extends BaseRecord {
  type: 'customer';
  address?: string;
  city?: string;
  memberSince?: string;
}

export type PersonRecord = EmployeeRecord | CustomerRecord;

/** ה-state של ניווט לתיק. חי לצד מפתחות אחרים (mfeConfig / previewState) — כל רכיב קורא רק את שלו */
export interface PortfolioNavState {
  person?: PersonRecord;
}
