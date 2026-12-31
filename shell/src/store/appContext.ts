import { create } from 'zustand';

// ---- טיפוסים ----

export interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
  image?: string;
}

export interface WorkUnit {
  id: string;
  name: string;
  department: string;
}

interface AppContextState {
  user: User | null;
  selectedUnit: WorkUnit | null;
  availableUnits: WorkUnit[];

  // פעולות
  setUser: (user: User) => void;
  setSelectedUnit: (unit: WorkUnit) => void;
  logout: () => void;
}

// ---- הסטור ----

/**
 * סטור גלובלי (zustand) של הקשר האפליקציה: המשתמש המחובר והיחידה שנבחרה.
 * נחשף גם ל-MFEs דרך Module Federation, כך שכולם קוראים מאותו מופע.
 */
export const useAppContext = create<AppContextState>((set) => ({
  user: null,
  selectedUnit: null,
  availableUnits: [],

  /** שומר את המשתמש המחובר (נקרא בעליית האפליקציה אחרי זיהוי המשתמש) */
  setUser: (user) => set({ user }),

  /** מעדכן את היחידה הנבחרת — כל רכיב שמאזין ל-selectedUnit יתרנדר מחדש */
  setSelectedUnit: (unit) => set({ selectedUnit: unit }),

  /** יציאה: מאפס את המשתמש, היחידה הנבחרת ורשימת היחידות */
  logout: () => set({ user: null, selectedUnit: null, availableUnits: [] }),
}));

// ---- Convenience hooks (אופציונלי, נוח לצריכה ב-MFEs) ----
// כל hook בוחר (selector) שדה אחד מהסטור — הרכיב יתרנדר רק כשהשדה הזה משתנה.

/** המשתמש המחובר (או null) */
export const useUser = () => useAppContext((s) => s.user);
/** היחידה שנבחרה כרגע (או null) */
export const useSelectedUnit = () => useAppContext((s) => s.selectedUnit);
/** כל היחידות שהמשתמש יכול לבחור מהן */
export const useAvailableUnits = () => useAppContext((s) => s.availableUnits);
