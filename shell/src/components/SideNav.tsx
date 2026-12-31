import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMenuItems } from '../store/menuStore';
import type { MenuItem } from '../services/menuService';

/** פעיל: בדיוק ב-path שלו, או מתחת לאחת הקידומות ב-matches (פריט עם path '/' — רק בדף הבית עצמו) */
const isActive = (item: MenuItem, pathname: string) => {
  // under — האם הנתיב הנוכחי הוא p עצמו או נתיב שמתחתיו
  const under = (p: string) => pathname === p || pathname.startsWith(p + '/');
  if (item.matches?.some(under)) return true;
  if (item.matches?.length && item.path === '/') return false;
  return item.path === '/' ? pathname === '/' : under(item.path);
};

const MenuIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
    <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** התפריט הכללי של המערכת — עמודה צרה בצד ימין (RTL). */
const SideNav: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = useMenuItems();

  return (
    <nav
      dir="rtl"
      aria-label="תפריט ראשי"
      className="flex w-[160px] shrink-0 flex-col gap-1 self-stretch rounded-xl border border-gray-2 bg-white p-3"
    >
      <div className="mb-2 flex items-center gap-2 px-3 py-1 text-base font-medium text-navy">
        <MenuIcon />
        תפריט
      </div>
      {items.map((item) => {
        const active = isActive(item, pathname);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.path)}
            aria-current={active ? 'page' : undefined}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-right text-base ${
              active ? 'bg-header-bg font-medium text-blue-heading' : 'text-navy hover:bg-surface'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
};

export default SideNav;
