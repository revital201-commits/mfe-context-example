import { create } from 'zustand';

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

interface SelectedPersonStore {
  person: AnyPerson | null;
  isLoadingPerson: boolean;
  setSelectedPerson: (person: AnyPerson) => void;
  clearSelectedPerson: () => void;
  setIsLoadingPerson: (loading: boolean) => void;
}

/**
 * הסטור של האדם שנבחר (עובד או לקוח). השדה type על האובייקט עצמו
 * מבדיל בין הסוגים (discriminated union), כך שיש מקור אמת אחד לשני סוגי התיקים.
 */
export const useSelectedPersonStore = create<SelectedPersonStore>((set) => ({
  person: null,
  isLoadingPerson: false,
  /** שומר את האדם שנטען (נקרא מה-Layout של התיק אחרי טעינת הנתונים) */
  setSelectedPerson: (person) => set({ person }),
  /** מנקה את האדם שנבחר (למשל ביציאה מהתיק) */
  clearSelectedPerson: () => set({ person: null }),
  /** מסמן אם טעינת אדם בתהליך — משמש להצגת skeleton/טוען */
  setIsLoadingPerson: (loading) => set({ isLoadingPerson: loading }),
}));

// debug only
(window as any).__personStore = useSelectedPersonStore;

// Generic hooks — for code that handles any person type
/** האדם שנבחר, מכל סוג (או null) */
export const useSelectedPerson = () => useSelectedPersonStore((s) => s.person);
/** רק סוג האדם ('employee' / 'customer' / null) — מתרנדר רק כשהסוג משתנה */
export const useSelectedPersonType = () => useSelectedPersonStore((s) => s.person?.type ?? null);
/** האם אדם בטעינה כרגע */
export const useIsLoadingPerson = () => useSelectedPersonStore((s) => s.isLoadingPerson);

// Type-narrowed hooks — each consumer gets an exactly-typed object or null
/** מחזיר את האדם רק אם הוא עובד; אחרת null. TypeScript יודע שהתוצאה היא EmployeeProfile */
export const useCurrentEmployee = () => {
  const person = useSelectedPersonStore((s) => s.person);
  if (person?.type !== 'employee') return null;
  return person; // TypeScript: EmployeeProfile
};

/** מחזיר את האדם רק אם הוא לקוח; אחרת null. TypeScript יודע שהתוצאה היא CustomerProfile */
export const useCurrentCustomer = () => {
  const person = useSelectedPersonStore((s) => s.person);
  if (person?.type !== 'customer') return null;
  return person; // TypeScript: CustomerProfile
};
