import type { AnyPerson, CustomerProfile, EmployeeProfile } from '../store/personStore';

/** נתוני דמה של עובדים לפי מזהה (במקום קריאת API) */
const PROFILES: Record<string, Omit<EmployeeProfile, 'type'>> = {
  '1001': { id: '1001', employeeNumber: '1001', tz: '034567891', firstName: 'דנה',   lastName: 'לוי',     yearsInCompany: 5, unit: 'צוות חשבונאות',  department: 'כספים', role: 'מנהלת חשבונות',    email: 'dana.levi@org.co.il',    phone: '054-1234567', image: 'https://i.pravatar.cc/150?img=47', skills: ['Excel', 'SAP', 'דוחות כספיים', 'ביקורת פנימית'] },
  '1002': { id: '1002', employeeNumber: '1002', tz: '205847392', firstName: 'יוסי',  lastName: 'כהן',     yearsInCompany: 3, unit: 'צוות גיוס',      department: 'HR',    role: 'רכז גיוס',         email: 'yossi.cohen@org.co.il',  phone: '052-2345678', image: 'https://i.pravatar.cc/150?img=12', skills: ['LinkedIn Recruiter', 'ראיונות עבודה', 'הערכת מועמדים'] },
  '1003': { id: '1003', employeeNumber: '1003', tz: '312658470', firstName: 'מיכל',  lastName: 'גולן',    yearsInCompany: 4, unit: 'צוות פיתוח',     department: 'IT',    role: 'מפתחת Full Stack', email: 'michal.golan@org.co.il', phone: '050-3456789', image: 'https://i.pravatar.cc/150?img=32', skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'] },
  '1004': { id: '1004', employeeNumber: '1004', tz: '027391846', firstName: 'אבי',   lastName: 'שפירא',   yearsInCompany: 8, unit: 'צוות תקציב',     department: 'כספים', role: 'מנהל תקציב',       email: 'avi.shapira@org.co.il',  phone: '054-4567890', image: 'https://i.pravatar.cc/150?img=51', skills: ['תכנון תקציבי', 'Excel', 'Power BI', 'ניתוח כלכלי'] },
  '1005': { id: '1005', employeeNumber: '1005', tz: '058213647', firstName: 'רינת',  lastName: 'ברק',     yearsInCompany: 6, unit: 'הנהלת HR',       department: 'HR',    role: 'מנהלת HR',         email: 'rinat.barak@org.co.il',  phone: '052-5678901', image: 'https://i.pravatar.cc/150?img=44', skills: ['ניהול ארגוני', 'פיתוח עובדים', 'דיני עבודה', 'גיוס'] },
  '1006': { id: '1006', employeeNumber: '1006', tz: '301472958', firstName: 'נועם',  lastName: 'אלון',    yearsInCompany: 7, unit: 'צוות ארכיטקטורה', department: 'IT',  role: 'ארכיטקט מערכות',   email: 'noam.alon@org.co.il',    phone: '050-6789012', image: 'https://i.pravatar.cc/150?img=59', skills: ['System Design', 'Microservices', 'AWS', 'Kubernetes', 'CI/CD'] },
  '1007': { id: '1007', employeeNumber: '1007', tz: '209384715', firstName: 'שירה',  lastName: 'מזרחי',   yearsInCompany: 2, unit: 'צוות חשבונאות',  department: 'כספים', role: 'רואת חשבון',       email: 'shira.mizrahi@org.co.il', phone: '054-7890123', image: 'https://i.pravatar.cc/150?img=38', skills: ['ביקורת', 'IFRS', 'הנהלת חשבונות', 'מס הכנסה'] },
  '1008': { id: '1008', employeeNumber: '1008', tz: '318205496', firstName: 'גל',    lastName: 'פרידמן',  yearsInCompany: 1, unit: 'צוות פיתוח',     department: 'IT',    role: 'מפתח Backend',     email: 'gal.friedman@org.co.il', phone: '050-8901234', image: 'https://i.pravatar.cc/150?img=15', skills: ['Python', 'FastAPI', 'Redis', 'PostgreSQL'] },
  // עובדים לבדיקת עומס — הרבה נתונים בטאבים (ראו MOCK_TAB_DATA_BY_EMPLOYEE ב-mfe-employee-portfolio)
  '1009': { id: '1009', employeeNumber: '1009', tz: '036548127', firstName: 'עומר',  lastName: 'נחום',    yearsInCompany: 15, unit: 'מרחב צפון',     department: 'תפעול', role: 'ראש צוות תפעול',   email: 'omer.nahum@org.co.il',   phone: '052-9988776', image: 'https://i.pravatar.cc/150?img=68', skills: ['ניהול צוות', 'לוגיסטיקה', 'בטיחות'] },
  '1010': { id: '1010', employeeNumber: '1010', tz: '204417735', firstName: 'תמר',   lastName: 'אדלר',    yearsInCompany: 10, unit: 'אגף לוגיסטיקה', department: 'רכש',   role: 'אחראית תחום רכש',  email: 'tamar.adler@org.co.il',  phone: '054-1122334', image: 'https://i.pravatar.cc/150?img=26', skills: ['מכרזים', 'התקשרויות', 'רכש בינלאומי'] },
};

/** נתוני דמה של לקוחות לפי מזהה (במקום קריאת API) */
const CUSTOMERS: Record<string, Omit<CustomerProfile, 'type'>> = {
  'C001': { id: 'C001', firstName: 'משה',   lastName: 'ישראלי',  email: 'moshe@mail.co.il',  phone: '050-1111111', address: 'רחוב הרצל 10', city: 'תל אביב',  memberSince: '2019' },
  'C002': { id: 'C002', firstName: 'רחל',   lastName: 'כהן',     email: 'rachel@mail.co.il', phone: '052-2222222', address: 'שדרות הנשיא 5', city: 'חיפה',    memberSince: '2021' },
  'C003': { id: 'C003', firstName: 'דוד',   lastName: 'לוי',     email: 'david@mail.co.il',  phone: '054-3333333', address: 'רחוב יפו 22',   city: 'ירושלים', memberSince: '2020' },
  'C004': { id: 'C004', firstName: 'שרה',   lastName: 'אברהם',   email: 'sarah@mail.co.il',  phone: '050-4444444', address: 'רחוב הנגב 3',  city: 'באר שבע', memberSince: '2022' },
  'C005': { id: 'C005', firstName: 'יעקב',  lastName: 'פרידמן',  email: 'yaakov@mail.co.il', phone: '052-5555555', address: 'רחוב ביאליק 8', city: 'רמת גן',  memberSince: '2018' },
};

/** נתוני ברירת המחדל — כשאין מידע לא מפקד האיתור ולא מ-Elastic. null — האדם לא קיים */
export function getFallbackPerson(type: AnyPerson['type'], id: string): AnyPerson | null {
  if (type === 'customer') {
    const customer = CUSTOMERS[id];
    return customer ? { type: 'customer', ...customer } : null;
  }
  const employee = PROFILES[id];
  return employee ? { type: 'employee', ...employee } : null;
}
