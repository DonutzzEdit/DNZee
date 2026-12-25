import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, Bell, Flame, Sparkles, Check, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { SubjectCategory, TaskPriority } from '../../types';

export const Header: React.FC = () => {
  const {
    userProfile,
    userStats,
    unreadNotifCount,
    searchQuery,
    setSearchQuery,
    addTask,
  } = useApp();

  const navigate = useNavigate();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Quick add form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectCategory>('คณิตศาสตร์');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('2026-11-19');
  const [dueTimeText, setDueTimeText] = useState('พรุ่งนี้ 16:00');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const colorDots: Record<string, string> = {
      คณิตศาสตร์: '#4F46E5',
      วิทยาศาสตร์: '#16A34A',
      ภาษาอังกฤษ: '#0EA5E9',
      สังคมศึกษา: '#F59E0B',
      ภาษาไทย: '#EC4899',
      คอมพิวเตอร์: '#6366F1',
      สุขศึกษา: '#14B8A6',
      ศิลปะ: '#E11D48',
      ทั่วไป: '#64748B',
    };

    addTask({
      title: title.trim(),
      subject,
      priority,
      dueDate,
      dueTime: dueTimeText || 'ภายในสัปดาห์นี้',
      status: 'todo',
      isGroupTask: false,
      colorDot: colorDots[subject] || '#4F46E5',
    });

    setTitle('');
    setIsQuickAddOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 md:px-8 bg-white/90 backdrop-blur-md border-b border-surface-border">
        {/* Mobile Brand Title */}
        <div className="flex md:hidden items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            DN
          </div>
          <span className="font-semibold text-slate-800 text-base">DNZee</span>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md mx-2 md:mx-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาการบ้าน, กลุ่ม, หรือวิชา..."
            className="w-full h-10 pl-9 pr-8 text-sm bg-slate-50 border border-surface-border rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-slate-800 placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Quick Add Button */}
          <button
            onClick={() => setIsQuickAddOpen(true)}
            className="flex items-center gap-1.5 h-9 px-3 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white text-xs md:text-sm font-medium rounded-xl shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">สร้างงาน</span>
          </button>

          {/* Streak Indicator */}
          <Link
            to="/app/achievements"
            className="hidden sm:flex items-center gap-1.5 h-9 px-2.5 bg-amber-50 border border-amber-200/60 rounded-xl text-amber-700 text-xs font-semibold hover:bg-amber-100 transition-colors"
            title="Streak ต่อเนื่อง"
          >
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
            <span>{userStats.streakDays} วัน</span>
          </Link>

          {/* XP & Level Badge */}
          <Link
            to="/app/achievements"
            className="hidden lg:flex items-center gap-1.5 h-9 px-2.5 bg-brand-50 border border-brand-200/60 rounded-xl text-brand-700 text-xs font-semibold hover:bg-brand-100 transition-colors"
            title="ระดับผู้ใช้งาน"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Lv. {userStats.level}</span>
          </Link>

          {/* Notifications Bell */}
          <Link
            to="/app/notifications"
            className="relative flex items-center justify-center w-9 h-9 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            title="การแจ้งเตือน"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotifCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            )}
          </Link>

          {/* Profile Avatar */}
          <Link
            to="/app/profile"
            className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-xl hover:bg-slate-100 transition-colors group"
          >
            {userProfile.avatar ? (
              <img
                src={userProfile.avatar}
                alt={userProfile.name || 'โปรไฟล์'}
                className="w-8 h-8 rounded-full object-cover border border-brand-200 group-hover:scale-105 transition-transform"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-semibold text-xs flex items-center justify-center border border-brand-200 group-hover:scale-105 transition-transform">
                {(userProfile.nickname || userProfile.name || 'DN').slice(0, 2)}
              </div>
            )}
          </Link>
        </div>
      </header>

      {/* Quick Add Modal */}
      <Modal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        title="เพิ่มการบ้านใหม่"
        description="บันทึกงานที่ต้องทำอย่างรวดเร็วและกำหนดวันส่ง"
      >
        <form onSubmit={handleQuickAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ชื่องาน / การบ้าน <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ทำแบบฝึกหัดท้ายบท หน้า 50"
              className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">วิชา</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectCategory)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="คณิตศาสตร์">คณิตศาสตร์</option>
                <option value="วิทยาศาสตร์">วิทยาศาสตร์</option>
                <option value="ภาษาอังกฤษ">ภาษาอังกฤษ</option>
                <option value="สังคมศึกษา">สังคมศึกษา</option>
                <option value="ภาษาไทย">ภาษาไทย</option>
                <option value="คอมพิวเตอร์">คอมพิวเตอร์</option>
                <option value="สุขศึกษา">สุขศึกษา</option>
                <option value="ศิลปะ">ศิลปะ</option>
                <option value="ทั่วไป">ทั่วไป</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ความสำคัญ</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="high">ด่วนมาก (High)</option>
                <option value="medium">ปานกลาง (Medium)</option>
                <option value="low">ไม่ด่วน (Low)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">วันที่ส่ง</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อความเตือนเวลา</label>
              <input
                type="text"
                value={dueTimeText}
                onChange={(e) => setDueTimeText(e.target.value)}
                placeholder="เช่น วันนี้ 16:00 หรือ พรุ่งนี้"
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsQuickAddOpen(false)}
            >
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary">
              <Check className="w-4 h-4" />
              บันทึกการบ้าน
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};
