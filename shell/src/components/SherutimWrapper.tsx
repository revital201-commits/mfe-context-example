import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSherutConfig } from '../hooks/useSherutConfig';
import SherutConfigGate from './SherutConfigGate';

/**
 * המעטפת של שירות שנפתח מחוץ לתיק (/sherutim/:idntSheryut) — כמו התיקים: שולפת ובודקת את הגדרות השירות,
 * ורק אם הן תקינות מרנדרת את ה-route שמתחת (SherutDynamicView).
 */
const SherutimWrapper: React.FC = () => {
  const { idntSheryut = '' } = useParams<{ idntSheryut: string }>();
  const navigate = useNavigate();
  const sherut = useSherutConfig(idntSheryut || null);

  return (
    <SherutConfigGate state={sherut} onBack={() => navigate(-1)} />
  );
};

export default SherutimWrapper;
