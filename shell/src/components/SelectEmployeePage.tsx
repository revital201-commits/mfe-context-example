import React, { lazy, Suspense, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PersonType } from '../types/openService';
import type { PersonRecord } from '../types/personRecord';
import { portfolioTarget } from '../utils/portfolioTarget';

const SearchPersonMFE = lazy(() => import('mfe_search_employee/App'));

/** דף "בחירת עובד": מטמיע את MFE החיפוש, ובבחירה מנווט לתיק המתאים (עובד / לקוח) */
const SelectEmployeePage: React.FC = () => {
  const navigate = useNavigate();

  /** נבחר אדם — ניווט לתיק שלו (עובד / לקוח), עם האובייקט שנבחר ב-state */
  const onSelected = useCallback((id: string, personType: PersonType, person?: PersonRecord) => {
    const target = portfolioTarget(personType, id, person);
    if (target) navigate(target.url, { state: target.state });
  }, [navigate]);

  return (
    <div style={{ direction: 'rtl' }}>
      <Suspense fallback={<div>טוען חיפוש...</div>}>
        <SearchPersonMFE onSelected={onSelected} />
      </Suspense>
    </div>
  );
};

export default SelectEmployeePage;
