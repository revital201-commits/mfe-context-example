/**
 * כלים לבדיקה שה-URL הנוכחי הוא באמת ה-route של השירות (לבדיקת דיפ לינק / רענון).
 */

/** מוריד סלאש בודד בסוף הנתיב: '/a/b/' → '/a/b'. כך '/a/b' ו-'/a/b/' נחשבים אותו נתיב */
export function normalizeUrl(url: string): string {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

/**
 * האם הנתיב הנוכחי הוא הנתיב של השירות, או נתיב פנימי שלו.
 * ה-route של שירות הוא `sherutim/:idntSheryut/*` — לשירות יכולים להיות מסכים פנימיים
 * (/sherutim/SHR004/step2/edit), לכן לא בודקים שוויון מלא אלא "מתחיל ב-".
 *
 * @param currentPath  location.pathname — הנתיב שבו המשתמש נמצא בפועל
 * @param expectedPath הנתיב שהשירות אמור להיפתח בו (מ-resolveRoute, בלי query)
 */
export function isServiceRoute(currentPath: string, expectedPath: string): boolean {
  // אותו נרמול לשני הצדדים: בלי סלאש בסוף, ואותיות קטנות (SHR004 = shr004)
  const current = normalizeUrl(currentPath).toLowerCase();
  const expected = normalizeUrl(expectedPath).toLowerCase();

  return (
    // 1. בדיוק הנתיב של השירות: /employee-portfolio/sherutim/SHR004
    current === expected ||
    // 2. נתיב פנימי של השירות: /employee-portfolio/sherutim/SHR004/step2.
    //    ה-'/' חשוב: בלעדיו גם /sherutim/SHR0045 (שירות אחר) היה עובר את הבדיקה
    current.startsWith(expected + '/')
  );
}
