import React from 'react';
import './index.css';
import ReactDOM from 'react-dom/client';
import Preview from './Preview';

// נקודת כניסה להרצה עצמאית של ה-MFE (standalone, בלי ה-shell) — מציג את ה-Preview עם עובד לדוגמה
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Preview employeeId="1001" />
  </React.StrictMode>
);





