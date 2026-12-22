export interface MenuItem {
  id: string;
  label: string;
  /** route פנימי — כל ה-routes של התפריט הם רמה אחת מתחת לדף הבית (/reports, /tasks…) */
  path: string;
  /** קידומות נתיב נוספות שבהן הפריט מסומן כפעיל ב-SideNav (למשל "תיקים" ← /employee-portfolio) */
  matches?: string[];
  /** פריט שהוא MFE — נטען מחוץ ל-<Routes>; ב-App.tsx נבנה לו dummy route (בשביל ההתאמה וה-breadcrumb) */
  module?: string;
  scope?: string;
  remoteUrl?: string;
}

// In production: fetch('/api/menu').then(r => r.json())
/** mock של קריאת התפריט מהשרת — ממתין 200ms (סימולציית רשת) ומחזיר רשימה קבועה */
export async function fetchMenuItems(): Promise<MenuItem[]> {
  await new Promise((r) => setTimeout(r, 200));
  return [
    { id: 'home', label: 'בית', path: '/' },
    { id: 'portfolios', label: 'תיקים', path: '/select-employee', matches: ['/employee-portfolio', '/customer-portfolio'] },
    // אין עדיין route לדוחות — כמו קודם, מוביל לדף הבית
    { id: 'reports', label: 'דוחות', path: '/', matches: ['/reports'] },
  ];
}
