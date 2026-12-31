import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelectedPersonStore, type AnyPerson } from '../store/personStore';
import type { PersonRecord, PortfolioNavState } from '../types/personRecord';
import { getPerson } from '../services/elasticService';
import { getFallbackPerson } from '../services/personFallback';
import { toPerson } from '../services/personMapper';

/** האם האובייקט הוא של האדם שב-URL. ה-URL קובע מי האדם; אובייקט של אדם אחר לא נכנס לסטור */
const isSamePerson = (
  person: PersonRecord | AnyPerson | null | undefined,
  type: AnyPerson['type'],
  id: string,
) => person?.type === type && String(person.id) === id;

/** Elastic, ואם אין שם מידע / הקריאה נכשלה — נתוני ברירת המחדל. null — האדם לא קיים באף מקור */
async function fetchPerson(
  type: AnyPerson['type'],
  id: string,
  signal: AbortSignal,
): Promise<AnyPerson | null> {
  try {
    const record = await getPerson(type, id, signal);
    if (record) return toPerson(record);
  } catch (err) {
    if (!signal.aborted) console.warn('[useLoadPerson] השליפה מ-Elastic נכשלה', err);
  }
  return getFallbackPerson(type, id);
}

/**
 * טוען לסטור את האדם שב-URL של התיק (משותף לתיק עובד ולתיק לקוח):
 * 1. האובייקט שפקד האיתור העביר ב-location.state — מיידי, בלי טעינה.
 * 2. אין (קישור ישיר) — Elastic, ואז נתוני ברירת המחדל.
 * ביציאה מהתיק מנקה את הסטור.
 */
export function useLoadPerson(type: AnyPerson['type'], id: string) {
  const location = useLocation();
  // ref ולא dependency: ה-state משתנה גם בפתיחת שירות / הקלדה בחיפוש, וזו לא סיבה לטעון שוב
  const navPerson = useRef<PersonRecord | undefined>(undefined);
  navPerson.current = (location.state as PortfolioNavState | null)?.person;

  // המזהה שלא נמצא (ולא boolean) — כך החלפת אדם מאפסת את ההודעה מעצמה
  const [notFoundId, setNotFoundId] = useState<string | null>(null);
  const isInStore = useSelectedPersonStore((s) => isSamePerson(s.person, type, id));

  // useLayoutEffect: בכל שינוי אדם. האובייקט מהניווט נכנס לסטור לפני הציור, בלי הבהוב של סקלטון
  useLayoutEffect(() => {
    if (!id) return;
    const { setSelectedPerson, setIsLoadingPerson } = useSelectedPersonStore.getState();
    setNotFoundId(null);

    const record = navPerson.current;
    if (record && isSamePerson(record, type, id)) {
      setSelectedPerson(toPerson(record));
      setIsLoadingPerson(false);
      return;
    }

    const controller = new AbortController();
    setIsLoadingPerson(true);
    fetchPerson(type, id, controller.signal).then((person) => {
      // החלפה מהירה A→B — התשובה של A לא דורסת את B
      if (controller.signal.aborted) return;
      if (person) setSelectedPerson(person);
      else setNotFoundId(id);
      setIsLoadingPerson(false);
    });
    return () => controller.abort();
  }, [type, id]);

  // cleanup בלבד — רץ ביציאה מהתיק, לא במעבר בין מקטעים.
  // גם הוא layout effect: במעבר עובד ↔ לקוח הניקוי חייב לרוץ לפני שהתיק החדש כותב לסטור
  useLayoutEffect(() => () => {
    const { clearSelectedPerson, setIsLoadingPerson } = useSelectedPersonStore.getState();
    clearSelectedPerson();
    setIsLoadingPerson(false);
  }, []);

  const notFound = !!id && notFoundId === id;
  // נגזר מהסטור — כך גם ברינדור הראשון אחרי החלפה לא מוצג האדם הקודם
  return { loading: !!id && !notFound && !isInStore, notFound };
}
