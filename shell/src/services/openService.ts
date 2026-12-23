import { toObjectTypeList } from '../types/openService';
import type { Service, ServiceSrc, DigitalService, ResolvedRoute, OverlaySize } from '../types/openService';
import { Helper } from '../utils/urlHelper';
import { resolveBlankUrl } from './openInBlank';
import type { SherutMfeConfig } from './sherutimService';
import { useSelectedPersonStore } from '../store/personStore';

function toScalar(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function getSreviceSrcFromSrcParams(
  meta: Service,
  scope: string | string[] | undefined,
  module: string | string[] | undefined
): ServiceSrc | undefined {
  if (!scope && !module) return undefined;
  return {
    remoteUrl: meta.url ?? '',
    scope: scope ?? '',
    module: module ?? '',
    src: meta.url ?? null,
  };
}

export function flattenMeta(meta: Service): DigitalService {
  const params: Record<string, string | string[]> = {};
  for (const p of meta.menuParamsList) {
    if (p.parameterKey in params) {
      const existing = params[p.parameterKey];
      params[p.parameterKey] = Array.isArray(existing)
        ? [...existing, p.parameterValue]
        : [existing, p.parameterValue];
    } else {
      params[p.parameterKey] = p.parameterValue;
    }
  }

  const { scope, module, categories, displaySettings, objectType, ...rest } = params;

  const serviceSrc = getSreviceSrcFromSrcParams(meta, scope, module);

  return {
    ...rest,
    serviceSrc,
    objectType: toObjectTypeList(objectType),
    textMenu: meta.textMenu,
    textNativ: meta.textNativ,
    textMenuItem: meta.textMenuItem,
    idntMaarechet: meta.idntMaarechet,
    idntMenuItem: meta.idntMenuItem,
    isTaregtBlank: meta.textMenuTarget === 'blank',
    isOverlay: toScalar(displaySettings) === 'overlay',
  } as DigitalService;
}

export async function resolveRoute(flat: DigitalService & Record<string, any>): Promise<ResolvedRoute> {
  if (flat.isTaregtBlank) {
    const url = await resolveBlankUrl(flat);
    return { url, openType: 'blank', setup: String(flat.setup ?? '') };
  }

  const qs = Helper.buildQParam(flat.sherutimUrlParams);
  // הגדרות התצוגה (אוברליי / דף מלא) עוברות יחד עם ה-mfeConfig — SherutDynamicView מחליט לפיהן.
  // title — לכל שירות: כותרת האוברליי, ושם השירות ב-Breadcrumbs (בלי קריאה נוספת ל-API)
  const mfeConfig: SherutMfeConfig = {
    remoteUrl: flat.serviceSrc?.remoteUrl ?? '',
    scope:     toScalar(flat.serviceSrc?.scope)  ?? '',
    module:    toScalar(flat.serviceSrc?.module) ?? '',
    title: flat.textMenuItem || String(flat.title ?? '') || undefined,
    // הגדרות הכרטיס של התיק — חלק מהגדרות השירות כמו כל השאר, כדי שהמעטפת לא תשלוף שוב
    extendedTabDataUrl: toScalar(flat.extendedTabDataUrl) || undefined,
    selectedActiveTab: toNumber(flat.selectedActiveTab),
    ...(flat.isOverlay && {
      displaySettings: 'overlay' as const,
      overlaySize: toOverlaySize(flat.overlaySize),
    }),
  };
  const serviceId = getServiceId(flat);
  // שירות אוברליי נפתח תמיד מעל האובייקטים הדיגיטליים — ילד של ה-route שלהם (SPEC-overlay-nested-route)
  const base = `${portfolioRoot(flat.personType)}${flat.isOverlay ? '/digital-objects' : ''}`;
  const url = flat.objectType == null
    ? Helper.buildUrl(`sherutim/${flat.idntMenuItem}`, qs)
    : Helper.buildUrl(`${base}/sherutim/${serviceId}`, qs);

  return { url, state: { mfeConfig }, openType: 'navigate' };
}

/**
 * התיק שהשירות נפתח בתוכו — לפי סוג האדם: זה שנבחר עכשיו בבורר (personType),
 * או זה שכבר טעון בתיק הפתוח.
 */
function portfolioRoot(personType: unknown): string {
  const type = personType ?? useSelectedPersonStore.getState().person?.type;
  return type === 'customer' ? '/customer-portfolio' : '/employee-portfolio';
}

/**
 * מזהה השירות. idntSheryut ו-idntMenuItem הם אותו ערך; כרגע ה-MFE של השירותים שולח
 * idntMenuItem: 0 ואת המזהה ב-menuParamsList כ-idntSheryut — לכן נופלים אליו כשאין idntMenuItem.
 */
function getServiceId(flat: DigitalService & Record<string, any>): string {
  return flat.idntMenuItem ? String(flat.idntMenuItem) : String(flat.idntSheryut ?? '');
}

function toNumber(v: unknown): number | undefined {
  const s = toScalar(v as string | string[] | undefined);
  if (s == null || s === '') return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

function toOverlaySize(v: unknown): OverlaySize {
  const s = String(Array.isArray(v) ? v[0] : v ?? '').toLowerCase();
  return s === 's' || s === 'l' ? s : 'm';
}
