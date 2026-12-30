import type { AnyPerson } from '../store/personStore';
import type { PersonRecord } from '../types/personRecord';

/** שם פרטי ומשפחה: מהשדות הנפרדים, ואם אין — מפיצול השם המלא (המילה הראשונה היא השם הפרטי) */
function splitName(record: PersonRecord): { firstName: string; lastName: string } {
  const [first = '', ...rest] = (record.name ?? '').trim().split(/\s+/);
  return {
    firstName: record.firstName ?? first,
    lastName: record.lastName ?? rest.join(' '),
  };
}

/**
 * ממיר את האובייקט הגולמי (מהפקד או מ-Elastic) לטייפ של הסטור.
 * שדה חסר מקבל ערך ריק, כדי שהתצוגה לא תישבר.
 */
export function toPerson(record: PersonRecord): AnyPerson {
  const common = {
    id: String(record.id),
    ...splitName(record),
    email: record.email ?? '',
    phone: record.phone ?? '',
  };

  if (record.type === 'customer') {
    return {
      type: 'customer',
      ...common,
      address: record.address ?? '',
      city: record.city ?? '',
      memberSince: record.memberSince ?? '',
    };
  }

  return {
    type: 'employee',
    ...common,
    employeeNumber: record.employeeNumber ?? common.id,
    tz: record.tz ?? '',
    yearsInCompany: record.yearsInCompany ?? 0,
    unit: record.unit ?? '',
    department: record.department ?? '',
    role: record.role ?? '',
    image: record.image ?? '',
    skills: record.skills ?? [],
  };
}
