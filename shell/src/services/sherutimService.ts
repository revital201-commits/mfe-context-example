import type { PersonType, OverlaySize } from '../types/openService';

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
  /** כותרת חלון האוברליי */
  title?: string;
}

// עד שה-API יחזיר את הגדרות התצוגה — שירותי האוברליי של ה-mock (כמו ב-mfe-sherutim/mockData)
const MOCK_OVERLAY: Record<string, Pick<SherutMfeConfig, 'overlaySize' | 'title'>> = {
  SHR004: { overlaySize: 'm', title: 'בקשת ציוד משרדי' },
  SHR006: { overlaySize: 's', title: 'בקשת הלוואה' },
  // "עריכה" ברשומה של אובייקט דיגיטלי (mfe-digital-objects)
  SHR009: { overlaySize: 'm', title: 'עריכת אובייקט דיגיטלי' },
};

// עד שה-API יחזיר objectType — סוגי האדם של שירותי ה-mock (כמו menuParamsList ב-mfe-sherutim/mockData).
// [] — שירות שלא תלוי בסוג אדם. שירות שלא ברשימה — לעובד בלבד
const MOCK_OBJECT_TYPE: Record<string, PersonType[]> = {
  SHR003: ['employee', 'customer'],
  SHR006: ['employee', 'customer'],
  SHR007: ['employee', 'customer'],
  SHR018: ['employee', 'customer'],
  SHR013: ['customer'],
  SHR014: ['customer'],
  SHR015: ['customer'],
  SHR019: ['customer'],
  SHR009: [],
  SHR010: [],
};

// בקשה אחת לכל שירות — המעטפת (תיק / SherutimWrapper) וה-Breadcrumbs מקבלים את אותו Promise.
// בקשה שנכשלה נמחקת, כך שניסיון חוזר שולף שוב
const configCache = new Map<string, Promise<SherutMfeConfig>>();

export function getSherutMfeConfig(idntSheryut: string): Promise<SherutMfeConfig> {
  let p = configCache.get(idntSheryut);
  if (!p) {
    p = fetchSherutMfeConfig(idntSheryut);
    configCache.set(idntSheryut, p);
    p.catch(() => configCache.delete(idntSheryut));
  }
  return p;
}

/** הגדרות שאפשר לטעון מהן את ה-MFE של השירות */
export function isValidSherutConfig(config: SherutMfeConfig | null | undefined): config is SherutMfeConfig {
  return !!config?.remoteUrl && !!config.module;
}

// In production this would be a real API call:
// fetch(`/api/sherutim/${idntSheryut}/mfe-config`)
/**
 * mock: מחזיר את הגדרות טעינת ה-MFE של שירות (איפה ה-remoteEntry, איזה scope ו-module).
 * אם השירות מוגדר ב-MOCK_OVERLAY — מוסיף לו הגדרות אוברליי (גודל + כותרת).
 */
async function fetchSherutMfeConfig(idntSheryut: string): Promise<SherutMfeConfig> {
  await new Promise(r => setTimeout(r, 300));
  const overlay = MOCK_OVERLAY[idntSheryut];
  return {
    remoteUrl: 'http://localhost:3005/assets/remoteEntry.js',
    scope: 'mfe_sherut_exemplat',
    module: './App',
    objectType: MOCK_OBJECT_TYPE[idntSheryut] ?? ['employee'],
    extendedTabDataUrl: 'https://api-sherut.example.il/GetMoreData?',
    ...(overlay && { displaySettings: 'overlay' as const, ...overlay }),
  };
}

// In production: fetch(`/api/sherutim/${idntSheryut}/validate`)
/** mock: בודק שמזהה השירות תקין (ספרות בלבד, לא ריק) */
export async function validateSherutId(idntSheryut: string): Promise<boolean> {
  await new Promise(r => setTimeout(r, 200));
  return /^\d+$/.test(idntSheryut) && idntSheryut.length > 0;
}
