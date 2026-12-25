import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  BookOpen,
  Calendar as CalendarIcon,
  Award,
  Bookmark,
  Bell,
  Settings,
  LogOut,
  Flame,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';

export const Sidebar: React.FC = () => {
  const { userProfile, userStats, unreadNotifCount, isDemoMode, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'ภาพรวม', path: '/app/dashboard', icon: LayoutDashboard },
    { label: 'งานของฉัน', path: '/app/tasks', icon: CheckSquare },
    { label: 'กลุ่ม', path: '/app/groups', icon: Users },
    { label: 'Study Space', path: '/app/study-space', icon: BookOpen },
    { label: 'Calendar', path: '/app/calendar', icon: CalendarIcon },
    { label: 'ความสำเร็จ', path: '/app/achievements', icon: Award },
    { label: 'บันทึกไว้', path: '/app/saved', icon: Bookmark },
  ];

  const subLinks = [
    {
      label: 'การแจ้งเตือน',
      path: '/app/notifications',
      icon: Bell,
      badge: unreadNotifCount > 0 ? unreadNotifCount : undefined,
    },
    { label: 'ตั้งค่า', path: '/app/settings', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex w-56 flex-col flex-none bg-white border-r border-surface-border p-3.5 box-border h-screen sticky top-0 z-30 justify-between select-none">
      <div>
        {/* Brand Logo Header */}
        <div className="flex items-center gap-2.5 px-3 pt-2 pb-5 font-semibold text-lg text-slate-800">
          <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            DN
          </span>
          <span>{BRAND.name}</span>
          {isDemoMode && (
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-brand-50 text-brand-600 border border-brand-200/60 ml-auto">
              Demo
            </span>
          )}
        </div>

        {/* Main Nav Links */}
        <nav className="flex flex-col gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-600 bg-brand-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="my-3 border-t border-surface-divider mx-2" />

        {/* Secondary Links */}
        <nav className="flex flex-col gap-1">
          {subLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-600 bg-brand-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-red-500 text-white leading-none">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile & Streak */}
      <div className="pt-3 border-t border-surface-divider">
        <NavLink
          to="/app/profile"
          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors group"
        >
          {userProfile.avatar ? (
            <img
              src={userProfile.avatar}
              alt={userProfile.name || 'โปรไฟล์'}
              className="w-8 h-8 rounded-full object-cover border border-brand-200 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-xs border border-brand-200 shrink-0">
              {(userProfile.nickname || userProfile.name || 'ฉัน').slice(0, 2)}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-slate-800 truncate group-hover:text-brand-600">
              {userProfile.name || 'ยังไม่ได้ตั้งชื่อ'}
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>{userStats.streakDays} วันติด</span>
            </div>
          </div>
        </NavLink>

        <button
          onClick={handleLogout}
          className="w-full mt-1.5 flex items-center gap-2 px-3 py-1.5 text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="ออกจากระบบ"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </aside>
  );
};
