import React from 'react';
import './index.css';
import ReactDOM from 'react-dom/client';
import App from './App';

// נקודת כניסה להרצה עצמאית של ה-MFE (standalone, בלי ה-shell)
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
