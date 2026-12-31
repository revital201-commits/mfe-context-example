import type { AnyPerson } from '../store/personStore';
import type { PersonRecord } from '../types/personRecord';
import { getFallbackPerson } from './personFallback';

/** mock: אנשים ש-Elastic "לא מכיר" — כדי שאפשר יהיה לבדוק את הנפילה לנתוני ברירת המחדל */
const NOT_INDEXED = new Set(['1010', 'C005']);

/**
 * mock: שליפת אדם מ-Elastic לפי סוג ומזהה. מחזיר אותו מבנה כמו פקד האיתור, או null אם לא נמצא.
 * signal — ביטול כשהאדם הוחלף לפני שהתשובה הגיעה.
 *
 * In production: http.get(`/elastic/persons/${type}/${id}`, { signal })
 */
export async function getPerson(
  type: AnyPerson['type'],
  id: string,
  signal: AbortSignal,
): Promise<PersonRecord | null> {
  await new Promise((r) => setTimeout(r, 400));
  signal.throwIfAborted();
  if (NOT_INDEXED.has(id)) return null;
  const person = getFallbackPerson(type, id);
  return person && { ...person, name: `${person.firstName} ${person.lastName}` };
}
