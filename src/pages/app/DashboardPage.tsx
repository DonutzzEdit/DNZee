import React from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  BookOpen,
  Users,
  ChevronRight,
  Pin,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DashboardPage: React.FC = () => {
  const { userProfile, userStats, tasks, toggleTaskStatus, groups, studyWorks } = useApp();

  // Find high priority urgent task for mobile hero card
  const urgentTask =
    tasks.find((t) => t.status !== 'completed' && t.dueTime?.includes('วันนี้')) ||
    tasks.find((t) => t.status !== 'completed');

  // Next tasks to display (up to 5 non-completed tasks)
  const nextTasks = tasks.filter((t) => t.status !== 'completed').slice(0, 5);

  // Latest study work
  const latestStudyWork = studyWorks[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Date & Welcome Heading with Student Mascot Accent */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-brand-600" />
            <span>พุธ 18 พฤศจิกายน 2569 · สัปดาห์ที่ 12</span>
          </div>
          <h1 className="mt-1 text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span>สวัสดี, {userProfile.nickname || userProfile.name || 'เพื่อนนักเรียน'}</span>
            <span className="text-2xl animate-pulse">👋</span>
          </h1>
        </div>

        {/* Level & XP Capsule */}
        <Link
          to="/app/achievements"
          className="self-start sm:self-auto flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white border border-surface-border shadow-xs hover:border-brand-300 transition-colors"
        >
          <div className="w-6 h-6 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-bold">
            ⚡
          </div>
          <div className="text-xs">
            <span className="font-bold text-slate-800">Lv. {userStats.level}</span>
            <span className="text-slate-400 mx-1">·</span>
            <span className="text-brand-600 font-semibold">{userStats.currentXP} XP</span>
          </div>
        </Link>
      </div>

      {/* Mobile-Only Hero Card (matches 390px mobile reference design) */}
      {urgentTask && (
        <div className="block md:hidden bg-gradient-to-br from-brand-600 to-indigo-800 text-white rounded-3xl p-5 shadow-sm">
          <div className="text-xs text-brand-200 font-semibold uppercase tracking-wider">
            ต้องส่ง {urgentTask.dueTime}
          </div>
          <div className="text-lg font-bold mt-1.5 mb-4 leading-snug">
            {urgentTask.subject} — {urgentTask.title}
          </div>
          <button
            onClick={() => toggleTaskStatus(urgentTask.id)}
            className="h-10 px-4 rounded-xl bg-white text-brand-600 font-bold text-xs hover:bg-brand-50 active:scale-95 transition-all shadow-xs"
          >
            เริ่มทำเลย / ทำเสร็จแล้ว
          </button>
        </div>
      )}

      {/* Top Stats Overview (4 key metrics with clean tactile styling) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        {/* Stat 1: Pending */}
        <div className="bg-white border border-surface-border rounded-3xl p-4 md:p-5 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">กำลังทำอยู่</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2">
            {userStats.pendingTasksCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">การบ้านที่ยังค้างส่ง</div>
        </div>

        {/* Stat 2: Due Today */}
        <div className="bg-white border border-surface-border rounded-3xl p-4 md:p-5 shadow-xs hover:shadow-md hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-semibold uppercase tracking-wider">ครบกำหนดวันนี้</span>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-amber-700 mt-2">
            {userStats.dueTodayCount}
          </div>
          <div className="text-[11px] text-amber-600/80 mt-1">ส่งภายใน 16:00 น.</div>
        </div>

        {/* Stat 3: Completed */}
        <div className="bg-white border border-surface-border rounded-3xl p-4 md:p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-semibold uppercase tracking-wider">ทำเสร็จแล้ว</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-emerald-700 mt-2">
            {userStats.completedTasksCount}
          </div>
          <div className="text-[11px] text-emerald-600/80 mt-1">คะแนนสะสมเพิ่มขึ้น</div>
        </div>

        {/* Stat 4: Streak */}
        <div className="bg-white border border-surface-border rounded-3xl p-4 md:p-5 shadow-xs hover:shadow-md hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between text-brand-600">
            <span className="text-xs font-semibold uppercase tracking-wider">Streak ต่อเนื่อง</span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
          </div>
          <div className="text-2xl md:text-3xl font-extrabold text-brand-600 mt-2 flex items-center gap-1.5">
            <span>{userStats.streakDays} วัน</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">รักษาจังหวะการเรียนดีมาก!</div>
        </div>
      </div>

      {/* Main Two Columns (flex: 2 and flex: 1) */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Left Column: Tasks (ต้องทำต่อไป) */}
        <section className="flex-[2] bg-white border border-surface-border rounded-3xl p-5 md:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-surface-divider">
            <div>
              <h2 className="text-base md:text-lg font-bold text-slate-900">ต้องทำต่อไป</h2>
              <p className="text-xs text-slate-400">รายการการบ้านที่ใกล้ถึงกำหนดส่งมากที่สุด</p>
            </div>
            <Link
              to="/app/tasks"
              className="text-xs md:text-sm text-brand-600 hover:text-brand-700 font-bold flex items-center gap-1"
            >
              <span>ดูทั้งหมด ({tasks.length})</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-surface-divider">
            {nextTasks.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs md:text-sm">
                ไม่มีงานค้าง ยอดเยี่ยมมาก! 🎉
              </div>
            ) : (
              nextTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3.5 py-3.5 group hover:bg-slate-50/70 -mx-2 px-3 rounded-2xl transition-colors"
                >
                  {/* Task checkbox toggle */}
                  <button
                    onClick={() => toggleTaskStatus(task.id)}
                    className="w-5 h-5 rounded-md border border-slate-300 hover:border-brand-600 flex items-center justify-center transition-colors group-hover:border-slate-400 shrink-0 bg-white"
                    title="ทำเครื่องหมายเสร็จแล้ว"
                  >
                    {task.status === 'completed' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>

                  {/* Subject color indicator dot */}
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: task.colorDot || '#4F46E5' }}
                  />

                  {/* Title and Subject */}
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-slate-500 truncate flex items-center gap-1.5">
                      <span className="font-semibold text-slate-700">{task.subject}</span>
                      {task.isGroupTask && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 font-medium">
                          {task.groupName || 'งานกลุ่ม'}
                        </span>
                      )}
                    </div>
                    <div className="text-sm md:text-[15px] font-semibold text-slate-900 truncate group-hover:text-brand-600 transition-colors mt-0.5">
                      {task.title}
                    </div>
                  </div>

                  {/* Due time tag */}
                  <div
                    className={`text-xs md:text-sm font-semibold whitespace-nowrap px-2.5 py-1 rounded-xl shrink-0 ${
                      task.dueTime?.includes('วันนี้')
                        ? 'text-amber-900 bg-amber-100'
                        : 'text-slate-600 bg-slate-100'
                    }`}
                  >
                    {task.dueTime || task.dueDate}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Column: Weekly Progress & Group Activity */}
        <div className="flex-1 space-y-6">
          {/* Weekly Progress Section */}
          <section className="bg-white border border-surface-border rounded-3xl p-5 md:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-slate-900">
                ความคืบหน้าสัปดาห์นี้
              </h2>
              <span className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200/60 px-2.5 py-0.5 rounded-full">
                {userStats.weeklyCompleted}/{userStats.weeklyTotal} งาน
              </span>
            </div>

            {/* 7-Day Chart Bars */}
            <div className="flex items-end gap-2 h-24 pt-4 pb-1">
              {[
                { label: 'จ.', height: '46%' },
                { label: 'อ.', height: '76%' },
                { label: 'พ.', height: '61%' },
                { label: 'พฤ.', height: '96%' },
                { label: 'ศ.', height: '36%' },
                { label: 'ส.', height: '10%' },
                { label: 'อา.', height: '10%' },
              ].map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className={`w-full rounded-md transition-all ${
                      parseInt(bar.height) > 20
                        ? 'bg-brand-600'
                        : 'bg-slate-200'
                    }`}
                    style={{ height: bar.height }}
                  />
                  <span className="text-[11px] text-slate-400 font-semibold">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-xs text-slate-500 mt-2">
              ทำเสร็จ {userStats.weeklyCompleted} จาก {userStats.weeklyTotal} งานตามเป้าหมาย
            </div>
          </section>

          {/* Group Activity Section (Updated for All-Subject Classroom Groups!) */}
          <section className="bg-white border border-surface-border rounded-3xl p-5 md:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-surface-divider">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-600" />
                <h2 className="text-base font-bold text-slate-900">กลุ่มห้องเรียนของฉัน</h2>
              </div>
              <Link
                to="/app/groups"
                className="text-xs text-brand-600 hover:text-brand-700 font-bold"
              >
                ดูกลุ่มทั้งหมด
              </Link>
            </div>

            <div className="space-y-2.5 text-xs md:text-sm">
              {groups.map((group) => (
                <Link
                  key={group.id}
                  to={`/app/groups/${group.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-base shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                    {group.icon || '🎒'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-900 truncate group-hover:text-brand-600">
                      {group.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {group.recentActivity}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Recent Study Space Banner (Warm paper aesthetic from reference) */}
      {latestStudyWork && (
        <section className="bg-[#FBF7EE] border border-[#E3DCCB] rounded-3xl p-6 shadow-xs transition-all hover:shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="w-4 h-4 text-brand-600" />
                <h2 className="text-base md:text-lg font-bold text-slate-900">
                  แชร์ล่าสุดใน Study Space
                </h2>
              </div>
              <div className="text-sm md:text-base text-slate-800">
                <span className="font-bold text-brand-700">{latestStudyWork.subject}</span> —{' '}
                <span className="font-semibold">{latestStudyWork.title}</span>{' '}
                <span className="text-slate-500 text-xs md:text-sm font-normal">
                  · โดย{latestStudyWork.authorName} · ช่วยได้ {latestStudyWork.helpfulCount} คน
                </span>
              </div>
            </div>

            <Link
              to={`/app/study-space/${latestStudyWork.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#E3DCCB] text-slate-800 hover:text-brand-600 hover:border-brand-300 rounded-xl text-xs md:text-sm font-bold shadow-xs transition-all shrink-0"
            >
              <span>ดูตัวอย่างวิธีคิด</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};
