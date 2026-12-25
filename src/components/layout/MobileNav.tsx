import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  BookOpen,
  User,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const items = [
    { label: 'หน้าแรก', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'งาน', path: '/app/tasks', icon: CheckSquare },
    { label: 'กลุ่ม', path: '/app/groups', icon: Users },
    { label: 'Study Space', path: '/app/study-space', icon: BookOpen },
    { label: 'โปรไฟล์', path: '/app/profile', icon: User },
  ];

  return (
    <nav className="flex md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-surface-border px-2 pt-2 pb-safe-offset z-40 shadow-lg justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center flex-1 py-1 px-1 text-[11px] transition-colors ${
                isActive
                  ? 'text-brand-600 font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-1" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
