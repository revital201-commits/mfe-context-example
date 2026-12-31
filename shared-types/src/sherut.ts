import type { PersonType } from './person';

/** גודל הפתיחה של חלון אוברליי */
export type OverlaySize = 's' | 'm' | 'l';

/**
 * הגדרות שירות דיגיטלי — מה-API (getSherutMfeConfig), או ב-state של הניווט (openService).
 * המעטפת שמעל השירות (תיק / SherutimWrapper) שולפת ובודקת אותן; SherutDynamicView מציג לפיהן.
 */
export interface SherutMfeConfig {
  remoteUrl: string;
  scope: string;
  module: string;
  objectType?: PersonType[] | null;
  selectedActiveTab?: number;
  // Only the data URL for the "more data" tab varies per-sherut; the tab's label,
  // color and active behavior are fixed constants inside mfe-employee-portfolio.
  extendedTabDataUrl?: string;
  /** 'overlay' — בתוך תיק השירות מוצג בחלון צף מעל האובייקטים הדיגיטליים; אחרת — דף מלא */
  displaySettings?: 'overlay';
  /** גודל פתיחה של האוברליי, ברירת מחדל 'm' */
  overlaySize?: OverlaySize;
  /** כותרת חלון האוברליי, ושם השירות ב-Breadcrumbs */
  title?: string;
}
