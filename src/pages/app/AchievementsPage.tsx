import React, { useState } from 'react';
import {
  Flame,
  Sparkles,
  Award,
  Zap,
  Crown,
  CheckCircle2,
  Clock,
  BookOpen,
  HeartHandshake,
  Users,
  Shield,
  Smile,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AchievementsPage: React.FC = () => {
  const { userStats, achievements } = useApp();
  const [filterCategory, setFilterCategory] = useState<'all' | 'streak' | 'tasks' | 'study_space'>('all');

  const filteredAchievements = achievements.filter((a) => {
    if (filterCategory === 'all') return true;
    return a.category === filterCategory;
  });

  const iconMap: Record<string, any> = {
    Flame,
    Zap,
    Crown,
    CheckCircle2,
    Clock,
    BookOpen,
    HeartHandshake,
    Users,
  };

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-7 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          ความสำเร็จ & กำลังใจในการเรียน
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          รักษาจังหวะการเรียนรู้เชิงบวก ไม่ต้องกดดัน แค่ก้าวหน้าวันละนิดก็เก่งขึ้นแล้ว!
        </p>
      </div>

      {/* Top Gamification Cards (Streak + Level/XP + Motivational Quote) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Streak Card */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-100">
                สถิติการเรียนรู้
              </span>
              <Flame className="w-6 h-6 text-yellow-200 fill-yellow-200 animate-bounce" />
            </div>
            <div className="text-4xl font-extrabold mt-3 tracking-tight">
              {userStats.streakDays} วันติด
            </div>
            <p className="text-xs text-amber-100 mt-2 leading-relaxed">
              คุณเข้ามาจัดระเบียบงานต่อเนื่อง 9 วัน ยอดเยี่ยมมาก!
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-white/20 text-[11px] text-amber-100 flex items-center gap-1.5">
            <Smile className="w-4 h-4" />
            <span>แม้พลาดไปบางวัน Streak ก็ไม่ถูกหักโทษ ให้กำลังใจเสมอ</span>
          </div>
        </div>

        {/* Level & XP Card */}
        <div className="bg-gradient-to-br from-brand-600 to-indigo-800 text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-200">
                ระดับผู้ใช้งาน
              </span>
              <Sparkles className="w-6 h-6 text-brand-200" />
            </div>
            <div className="text-4xl font-extrabold mt-3 tracking-tight">
              Level {userStats.level}
            </div>
            <div className="text-xs text-brand-100 mt-1">นักจัดระเบียบมือโปร</div>

            {/* XP Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-brand-200 mb-1.5">
                <span>ความคืบหน้า XP</span>
                <span className="font-semibold text-white">
                  {userStats.currentXP} / {userStats.nextLevelXP} XP
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-amber-400 transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((userStats.currentXP / userStats.nextLevelXP) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/20 text-[11px] text-brand-200">
            อีก {userStats.nextLevelXP - userStats.currentXP} XP เพื่อเลื่อนสู่ Level 6!
          </div>
        </div>

        {/* Positive Motivation Banner */}
        <div className="bg-[#FBF7EE] border border-[#E3DCCB] text-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
              <Sparkles className="w-4 h-4" />
              <span>DNZee Philosophy</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-2">
              "การเรียนรู้คือมาราธอน ไม่ใช่การวิ่งเร็ว"
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              เป้าหมายของ DNZee คือช่วยให้คุณจัดระเบียบชีวิตอย่างสบายใจ
              ไม่สร้างความเครียดหรือความกังวล
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E3DCCB] flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">ปลดล็อกเหรียญแล้ว</span>
            <span className="font-bold text-slate-800">
              {unlockedCount} จาก {achievements.length} เหรียญ
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs for Achievements */}
      <div className="flex items-center gap-2 border-b border-surface-divider pb-3">
        {[
          { id: 'all', label: 'ทั้งหมด' },
          { id: 'streak', label: 'ความต่อเนื่อง (Streak)' },
          { id: 'tasks', label: 'การทำการบ้าน (Tasks)' },
          { id: 'study_space', label: 'การแบ่งปัน (Study Space)' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterCategory(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs md:text-sm font-medium transition-colors ${
              filterCategory === tab.id
                ? 'bg-brand-50 text-brand-700 font-semibold border border-brand-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Achievement Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map((ach) => {
          const Icon = iconMap[ach.iconName] || Award;
          const percent = Math.min(100, Math.round((ach.progress / ach.maxProgress) * 100));

          return (
            <div
              key={ach.id}
              className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                ach.unlocked
                  ? 'bg-white border-surface-border shadow-sm'
                  : 'bg-slate-50/70 border-surface-border opacity-70'
              }`}
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  ach.unlocked
                    ? 'bg-amber-50 text-amber-600 border border-amber-200/60'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">{ach.title}</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 shrink-0">
                    +{ach.rewardXP} XP
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {ach.description}
                </p>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>
                      {ach.unlocked ? 'ปลดล็อกแล้ว 🎉' : `ความคืบหน้า ${ach.progress}/${ach.maxProgress}`}
                    </span>
                    <span className="font-semibold text-slate-700">{percent}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        ach.unlocked ? 'bg-emerald-500' : 'bg-brand-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {ach.unlockedAt && (
                  <div className="text-[11px] text-slate-400 mt-2">
                    สำเร็จเมื่อ {ach.unlockedAt}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
