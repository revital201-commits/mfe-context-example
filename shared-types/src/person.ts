export interface EmployeeProfile {
  type: 'employee';
  id: string;
  employeeNumber: string; // מס׳ עובד
  tz: string;             // תעודת זהות
  firstName: string;
  lastName: string;
  yearsInCompany: number;
  unit: string;
  department: string;
  role: string;
  email: string;
  phone: string;
  image: string;
  skills: string[];
}

export interface CustomerProfile {
  type: 'customer';
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  memberSince: string;
}

export type AnyPerson = EmployeeProfile | CustomerProfile;

/**
 * סוג האובייקט שהשירות / הטאבים מיועדים לו (objectType מהשרת: 1 = עובד, 2 = לקוח, 3 = משתמש).
 * רחב מ-AnyPerson['type']: 'mishtamesh' הוא המשתמש המחובר, לא אדם שנטען לתיק.
 * כך הוא מוגדר ב-shell (types/openService.ts), ב-mfe-sherutim וב-mfe-employee-portfolio.
 */
export type PersonType = 'employee' | 'customer' | 'mishtamesh';
