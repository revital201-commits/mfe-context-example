import React from 'react';
import { useEmployee } from 'shell/employeeStore';
import { MOCK_OBJECTS, STATUS_STYLE, DigitalObject, DigitalObjectsPreviewState, editServiceCall, OpenService, useSearchValue } from './shared';
import { useIframeFocusEvent } from './useIframeFocusEvent';
import SectionCard from 'shell/SectionCard';
import FilterButton from './FilterButton';

// דמו בלבד: מייצר URL שניתן להטמעה ב-iframe מקומית, במקום ה-URL האמיתי
// שיגיע מאירוע ה-iframe בסביבה האמיתית.
const demoUrl = (obj: DigitalObject) =>
  'data:text/html;charset=utf-8,' +
  encodeURIComponent(
    `<html dir="rtl"><body style="font-family:sans-serif;padding:24px;color:#00033D">` +
      `<h2>${obj.name}</h2><p>תצוגת iframe חיצונית לדוגמה · ${obj.type}</p>` +
      `<p style="color:#848282">${obj.details}</p></body></html>`
  );

interface Props {
  employeeId?: string;
  // "עריכה" ברשומה פותחת שירות (אוברליי) — ה-shell מחליט איך
  openService?: OpenService;
  // מעבר למצב מלא; state מגיע ל-Full כ-previewState (ראו DigitalObjectsPreviewState)
  onShowAll?: (state?: DigitalObjectsPreviewState) => void;
  onFocusItem?: (id: string, iframeUrl?: string) => void;
  // חיפוש חופשי בשליטת ה-shell (URL) — כך הוא עובר ל-Full כשנפתח שירות אוברליי. בלי onSearchChange — state מקומי
  search?: string;
  onSearchChange?: (value: string) => void;
}

/** שורת אובייקט: שם, סוג ותאריך, פרטים, תגית סטטוס, וכפתורי "עריכה" (אם יש) ו"התמקד" */
const ObjectRow: React.FC<{ obj: DigitalObject; onFocus?: () => void; onEdit?: () => void }> = ({ obj, onFocus, onEdit }) => {
  const s = STATUS_STYLE[obj.status];
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr auto auto auto',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 12px',
      borderRadius: '8px',
      background: '#F8F9FD',
      direction: 'rtl',
    }}>
      <div>
        <div style={{ fontSize: '13px', fontWeight: 500, color: '#00033D' }}>{obj.name}</div>
        <div style={{ fontSize: '11px', color: '#848282', marginTop: '2px' }}>{obj.type} · {obj.assignedDate}</div>
      </div>
      <div style={{ fontSize: '11px', color: '#848282', whiteSpace: 'nowrap' }}>{obj.details}</div>
      <span style={{
        fontSize: '11px',
        padding: '2px 10px',
        borderRadius: '12px',
        background: s.bg,
        color: s.color,
        whiteSpace: 'nowrap',
      }}>{obj.status}</span>
      <div style={{ display: 'flex', gap: '6px' }}>
        {onEdit && (
          <button
            onClick={onEdit}
            style={{ background: '#1E3BA2', border: '1px solid #1E3BA2', color: '#fff', borderRadius: '6px', padding: '3px 10px', cursor: 'pointer', fontSize: '12px', whiteSpace: 'nowrap' }}
          >
            עריכה
          </button>
        )}
        <button
          onClick={onFocus}
          style={{ background: 'none', border: '1px solid #1E3BA2', color: '#1E3BA2', borderRadius: '6px', padding: '3px 10px', cursor: 'pointer', fontSize: '12px', whiteSpace: 'nowrap' }}
        >
          התמקד
        </button>
      </div>
    </div>
  );
};

/**
 * תצוגה מקדימה של האובייקטים הדיגיטליים: חיפוש, 3 התוצאות הראשונות, ומונה של השאר.
 * "סינון מורחב" עובר למצב מלא עם הסינונים פתוחים. לא מוצג כלום כשאין עובד.
 */
const Preview: React.FC<Props> = ({ openService, onShowAll, onFocusItem, search: hostSearch, onSearchChange }) => {
  const employee = useEmployee();
  const [search, setSearch] = useSearchValue(hostSearch, onSearchChange);

  // בסביבה האמיתית: ה-URL מגיע מאירוע ה-iframe ונשלח הלאה אל ה-Detail.
  useIframeFocusEvent(onFocusItem);

  if (!employee) return null;

  // סינון לפי טקסט החיפוש בשם / סוג / פרטים
  const filtered = MOCK_OBJECTS.filter(o =>
    o.name.includes(search) || o.type.includes(search) || o.details.includes(search)
  );
  const preview = filtered.slice(0, 3);

  return (
    <SectionCard
      title="אובייקטים דיגיטליים"
      count={filtered.length}
      countLabel="פריטים"
      onShowAll={onShowAll}
    >
      <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', direction: 'rtl' }}>
        <FilterButton onClick={() => onShowAll?.({ filtersOpen: true })} />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="חיפוש..."
          style={{
            flex: '1',
            minWidth: 0,
            padding: '8px 12px',
            border: '1px solid #C5CBDD',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#00033D',
            direction: 'rtl',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {preview.length === 0
          ? <div style={{ textAlign: 'center', color: '#848282', fontSize: '13px', padding: '12px' }}>לא נמצאו תוצאות</div>
          : preview.map(obj => <ObjectRow key={obj.id} obj={obj} onFocus={() => onFocusItem?.(obj.id, demoUrl(obj))} onEdit={openService && (() => openService(editServiceCall(obj, employee.id)))} />)
        }
      </div>

      {filtered.length > 3 && (
        <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '12px', color: '#848282' }}>
          ועוד {filtered.length - 3} פריטים נוספים
        </div>
      )}
      </div>
    </SectionCard>
  );
};

export default Preview;
