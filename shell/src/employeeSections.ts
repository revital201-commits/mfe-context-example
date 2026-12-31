import React, { lazy } from 'react';
import type { OpenService, PersonType } from './types/openService';

export interface SectionProps {
  openService?: OpenService;
  employeeId?: string;
  // סוג האדם הנבחר — MFE שתומך בזה (sherutim) מסנן לפיו את הרשימה
  objectType?: PersonType | null;
  navigate?: (to: string) => void;
  /**
   * מעבר ממצב preview למצב מלא. ה-Preview יכול להעביר state כלשהו (למשל { filtersOpen: true }),
   * שנשמר ב-state של הניווט ומגיע ל-Full כ-previewState.
   * חייב להיות נתון פשוט (נשמר ב-history) — בלי פונקציות.
   */
  onShowAll?: (state?: unknown) => void;
  // ה-state שה-Preview העביר ב-onShowAll (undefined אם נכנסו ישירות ל-URL)
  previewState?: unknown;
  // "חזרה" ממצב מלא לתיק העובד — מוגדר ב-SectionFullView
  backToPreview?: () => void;
  onFocusItem?: (id: string, iframeUrl?: string) => void;
  // מספר שורות כרטיסים (נתמך ב-sherutim Preview)
  rows?: number;
  // כרטיסים נמוכים (נתמך ב-sherutim Preview)
  compact?: boolean;
  // חיפוש חופשי בשליטת ה-shell (נשמר ב-URL) — נתמך ב-digital-objects. בלי onSearchChange ה-MFE שומר אותו מקומית
  search?: string;
  onSearchChange?: (value: string) => void;
}

export interface Section {
  id: string;
  label: string;
  Preview: React.ComponentType<SectionProps>;
  Full: React.ComponentType<SectionProps>;
}

const SherutimPreview = lazy(() => import('mfe_sherutim/Preview'));
const SherutimFull = lazy(() => import('mfe_sherutim/Full'));
const DigitalObjectsPreview = lazy(() => import('mfe_digital_objects/Preview'));
const DigitalObjectsFull = lazy(() => import('mfe_digital_objects/Full'));

/** רשימת המקטעים בתיק: לכל מקטע רכיב Preview (תצוגה מקוצרת) ו-Full (דף מלא) שנטענים מה-MFEs */
export const SECTIONS: Section[] = [
  {
    id: 'sherutim',
    label: 'שירותים דיגיטליים',
    Preview: SherutimPreview,
    Full: SherutimFull,
  },
  {
    id: 'digital-objects',
    label: 'אובייקטים דיגיטליים',
    Preview: DigitalObjectsPreview,
    Full: DigitalObjectsFull,
  },
];
