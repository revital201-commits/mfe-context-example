/**
 * האובייקט שהפקד מחזיר להורה בבחירה (הפרמטר השלישי של onSelected).
 * ה-shell ממיר אותו לטייפ של הסטור — המבנה חייב להתאים ל-shell/src/types/personRecord.ts
 */
export interface Employee {
  type: 'employee';
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  employeeNumber: string;
  tz: string;
  yearsInCompany: number;
  unit: string;
  department: string;
  role: string;
  email: string;
  phone: string;
  image: string;
  skills: string[];
}

export interface Customer {
  type: 'customer';
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  memberSince: string;
}

export type AnyPerson = Employee | Customer;
export type PersonType = AnyPerson['type'];

export const EMPLOYEES: Employee[] = [
  { type: 'employee', id: '1001', name: 'דנה לוי', employeeNumber: '1001', tz: '034567891', firstName: 'דנה',   lastName: 'לוי',     yearsInCompany: 5, unit: 'צוות חשבונאות',  department: 'כספים', role: 'מנהלת חשבונות',    email: 'dana.levi@org.co.il',    phone: '054-1234567', image: 'https://i.pravatar.cc/150?img=47', skills: ['Excel', 'SAP', 'דוחות כספיים', 'ביקורת פנימית'] },
  { type: 'employee', id: '1002', name: 'יוסי כהן', employeeNumber: '1002', tz: '205847392', firstName: 'יוסי',  lastName: 'כהן',     yearsInCompany: 3, unit: 'צוות גיוס',      department: 'HR',    role: 'רכז גיוס',         email: 'yossi.cohen@org.co.il',  phone: '052-2345678', image: 'https://i.pravatar.cc/150?img=12', skills: ['LinkedIn Recruiter', 'ראיונות עבודה', 'הערכת מועמדים'] },
  { type: 'employee', id: '1003', name: 'מיכל גולן', employeeNumber: '1003', tz: '312658470', firstName: 'מיכל',  lastName: 'גולן',    yearsInCompany: 4, unit: 'צוות פיתוח',     department: 'IT',    role: 'מפתחת Full Stack', email: 'michal.golan@org.co.il', phone: '050-3456789', image: 'https://i.pravatar.cc/150?img=32', skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'] },
  { type: 'employee', id: '1004', name: 'אבי שפירא', employeeNumber: '1004', tz: '027391846', firstName: 'אבי',   lastName: 'שפירא',   yearsInCompany: 8, unit: 'צוות תקציב',     department: 'כספים', role: 'מנהל תקציב',       email: 'avi.shapira@org.co.il',  phone: '054-4567890', image: 'https://i.pravatar.cc/150?img=51', skills: ['תכנון תקציבי', 'Excel', 'Power BI', 'ניתוח כלכלי'] },
  { type: 'employee', id: '1005', name: 'רינת ברק', employeeNumber: '1005', tz: '058213647', firstName: 'רינת',  lastName: 'ברק',     yearsInCompany: 6, unit: 'הנהלת HR',       department: 'HR',    role: 'מנהלת HR',         email: 'rinat.barak@org.co.il',  phone: '052-5678901', image: 'https://i.pravatar.cc/150?img=44', skills: ['ניהול ארגוני', 'פיתוח עובדים', 'דיני עבודה', 'גיוס'] },
  { type: 'employee', id: '1006', name: 'נועם אלון', employeeNumber: '1006', tz: '301472958', firstName: 'נועם',  lastName: 'אלון',    yearsInCompany: 7, unit: 'צוות ארכיטקטורה', department: 'IT',  role: 'ארכיטקט מערכות',   email: 'noam.alon@org.co.il',    phone: '050-6789012', image: 'https://i.pravatar.cc/150?img=59', skills: ['System Design', 'Microservices', 'AWS', 'Kubernetes', 'CI/CD'] },
  { type: 'employee', id: '1007', name: 'שירה מזרחי', employeeNumber: '1007', tz: '209384715', firstName: 'שירה',  lastName: 'מזרחי',   yearsInCompany: 2, unit: 'צוות חשבונאות',  department: 'כספים', role: 'רואת חשבון',       email: 'shira.mizrahi@org.co.il', phone: '054-7890123', image: 'https://i.pravatar.cc/150?img=38', skills: ['ביקורת', 'IFRS', 'הנהלת חשבונות', 'מס הכנסה'] },
  { type: 'employee', id: '1008', name: 'גל פרידמן', employeeNumber: '1008', tz: '318205496', firstName: 'גל',    lastName: 'פרידמן',  yearsInCompany: 1, unit: 'צוות פיתוח',     department: 'IT',    role: 'מפתח Backend',     email: 'gal.friedman@org.co.il', phone: '050-8901234', image: 'https://i.pravatar.cc/150?img=15', skills: ['Python', 'FastAPI', 'Redis', 'PostgreSQL'] },
  { type: 'employee', id: '1009', name: 'עומר נחום', employeeNumber: '1009', tz: '036548127', firstName: 'עומר',  lastName: 'נחום',    yearsInCompany: 15, unit: 'מרחב צפון',     department: 'תפעול', role: 'ראש צוות תפעול',   email: 'omer.nahum@org.co.il',   phone: '052-9988776', image: 'https://i.pravatar.cc/150?img=68', skills: ['ניהול צוות', 'לוגיסטיקה', 'בטיחות'] },
  { type: 'employee', id: '1010', name: 'תמר אדלר', employeeNumber: '1010', tz: '204417735', firstName: 'תמר',   lastName: 'אדלר',    yearsInCompany: 10, unit: 'אגף לוגיסטיקה', department: 'רכש',   role: 'אחראית תחום רכש',  email: 'tamar.adler@org.co.il',  phone: '054-1122334', image: 'https://i.pravatar.cc/150?img=26', skills: ['מכרזים', 'התקשרויות', 'רכש בינלאומי'] },
];

export const CUSTOMERS: Customer[] = [
  { type: 'customer', id: 'C001', name: 'משה ישראלי', firstName: 'משה',   lastName: 'ישראלי',  email: 'moshe@mail.co.il',  phone: '050-1111111', address: 'רחוב הרצל 10', city: 'תל אביב',  memberSince: '2019' },
  { type: 'customer', id: 'C002', name: 'רחל כהן', firstName: 'רחל',   lastName: 'כהן',     email: 'rachel@mail.co.il', phone: '052-2222222', address: 'שדרות הנשיא 5', city: 'חיפה',    memberSince: '2021' },
  { type: 'customer', id: 'C003', name: 'דוד לוי', firstName: 'דוד',   lastName: 'לוי',     email: 'david@mail.co.il',  phone: '054-3333333', address: 'רחוב יפו 22',   city: 'ירושלים', memberSince: '2020' },
  { type: 'customer', id: 'C004', name: 'שרה אברהם', firstName: 'שרה',   lastName: 'אברהם',   email: 'sarah@mail.co.il',  phone: '050-4444444', address: 'רחוב הנגב 3',  city: 'באר שבע', memberSince: '2022' },
  { type: 'customer', id: 'C005', name: 'יעקב פרידמן', firstName: 'יעקב',  lastName: 'פרידמן',  email: 'yaakov@mail.co.il', phone: '052-5555555', address: 'רחוב ביאליק 8', city: 'רמת גן',  memberSince: '2018' },
];
