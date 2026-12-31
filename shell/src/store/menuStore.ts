import { create } from 'zustand';
import { fetchMenuItems, type MenuItem } from '../services/menuService';

interface MenuState {
  items: MenuItem[];
  loaded: boolean;
  /** טוען את התפריט פעם אחת — SideNav וה-Breadcrumbs קוראים מאותו מקור */
  load: () => Promise<void>;
}

/** ה-Promise של טעינה שכבר רצה — כדי ששני רכיבים שקוראים ל-load במקביל לא יבצעו שתי קריאות */
let inflight: Promise<void> | null = null;

export const useMenuStore = create<MenuState>((set, get) => ({
  items: [],
  loaded: false,
  /**
   * טוען את פריטי התפריט:
   * - אם כבר נטען — מחזיר Promise שנפתר מיד.
   * - אם טעינה כבר רצה — מחזיר את אותו Promise (dedupe).
   * - אחרת — מתחיל טעינה, שומר את התוצאה ומסמן loaded, ובסוף מנקה את inflight.
   */
  load: () => {
    if (get().loaded) return Promise.resolve();
    inflight ??= fetchMenuItems()
      .then((items) => set({ items, loaded: true }))
      .finally(() => { inflight = null; });
    return inflight;
  },
}));

/** hook נוח — מחזיר רק את פריטי התפריט מהסטור */
export const useMenuItems = () => useMenuStore((s) => s.items);
