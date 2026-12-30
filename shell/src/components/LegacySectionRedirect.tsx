import React from 'react';
import { useParams, useSearchParams, Navigate } from 'react-router-dom';
import SectionFullView from './SectionFullView';
import type { OpenService } from '../types/openService';

/**
 * תאימות לאחור: MFEs ישנים מנווטים ל-/{portfolio}-portfolio/:idntSheryut
 * ללא ה-segment "sherutim". מאחר ש-:section ו-:idntSheryut הם אותו דפוס URL
 * (segment בודד), ההבחנה היא לפי ערך: אם הפרמטר מספרי נתייחס אליו כ-idntSheryut
 * ונפנה ל-/{portfolio}-portfolio/sherutim/:idntSheryut. אחרת — מקטע רגיל.
 */
interface Props {
  openService?: OpenService;
  portfolio?: 'employee' | 'customer';
}

const LegacySectionRedirect: React.FC<Props> = ({ openService, portfolio = 'employee' }) => {
  const { section } = useParams<{ section: string }>();
  const [searchParams] = useSearchParams();

  if (/^\d+$/.test(section ?? '')) {
    const search = searchParams.toString();
    return (
      <Navigate
        to={`/${portfolio}-portfolio/sherutim/${section}${search ? `?${search}` : ''}`}
        replace
      />
    );
  }

  return <SectionFullView openService={openService} portfolio={portfolio} />;
};

export default LegacySectionRedirect;
