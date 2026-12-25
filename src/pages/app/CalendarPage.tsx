import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';

export const CalendarPage: React.FC = () => {
  const { tasks, toggleTaskStatus } = useApp();

  // Selected date state (defaults to 2026-11-18)
  const [selectedDateStr, setSelectedDateStr] = useState('2026-11-18');
  const [currentMonth, setCurrentMonth] = useState('พฤศจิกายน 2569');

  // Days in November 2026 (Starts on Sunday = 1, 30 days)
  // 2026-11-01 was Sunday
  const daysInMonth = Array.from({ length: 30 }, (_, i) => {
    const dayNum = i + 1;
    const dateFormatted = `2026-11-${dayNum.toString().padStart(2, '0')}`;
    const dayTasks = tasks.filter((t) => t.dueDate === dateFormatted);
    return {
      dayNum,
      dateFormatted,
      tasks: dayTasks,
      hasTasks: dayTasks.length > 0,
      isToday: dateFormatted === '2026-11-18',
      isSelected: dateFormatted === selectedDateStr,
    };
  });

  // Selected day's tasks
  const selectedDayTasks = tasks.filter((t) => t.dueDate === selectedDateStr);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            ปฏิทินการบ้าน & กำหนดส่ง
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            มองเห็นภาพรวมกำหนดส่งรายเดือน และวางแผนการอ่านหนังสือล่วงหน้า
          </p>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center gap-2 bg-white border border-surface-border p-1 rounded-xl shadow-sm self-start sm:self-auto">
          <button className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs md:text-sm font-semibold px-3 text-slate-800">
            {currentMonth}
          </span>
          <button className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Layout: 2 Columns (Calendar grid + Selected Date Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid (2 Cols) */}
        <div className="lg:col-span-2 bg-white border border-surface-border rounded-2xl p-5 shadow-sm space-y-4">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 pb-2 border-b border-surface-divider">
            <span className="text-red-500">อา.</span>
            <span>จ.</span>
            <span>อ.</span>
            <span>พ.</span>
            <span>พฤ.</span>
            <span>ศ.</span>
            <span className="text-blue-500">ส.</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5 md:gap-2">
            {daysInMonth.map((day) => {
              return (
                <button
                  key={day.dateFormatted}
                  onClick={() => setSelectedDateStr(day.dateFormatted)}
                  className={`min-h-[70px] md:min-h-[85px] p-2 rounded-xl text-left border flex flex-col justify-between transition-all ${
                    day.isSelected
                      ? 'border-brand-600 ring-2 ring-brand-500/20 bg-brand-50/30'
                      : day.isToday
                      ? 'border-amber-300 bg-amber-50/20'
                      : 'border-surface-border/80 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs md:text-sm font-bold ${
                        day.isToday
                          ? 'w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center'
                          : day.isSelected
                          ? 'text-brand-600 font-extrabold'
                          : 'text-slate-700'
                      }`}
                    >
                      {day.dayNum}
                    </span>
                    {day.isToday && (
                      <span className="text-[10px] text-brand-600 font-semibold hidden md:inline">
                        วันนี้
                      </span>
                    )}
                  </div>

                  {/* Task Dots / Indicators */}
                  <div className="space-y-1 mt-1">
                    {day.tasks.slice(0, 2).map((t) => (
                      <div
                        key={t.id}
                        className="text-[10px] truncate px-1.5 py-0.5 rounded font-medium"
                        style={{
                          backgroundColor: `${t.colorDot || '#4F46E5'}18`,
                          color: t.colorDot || '#4F46E5',
                        }}
                      >
                        {t.title}
                      </div>
                    ))}
                    {day.tasks.length > 2 && (
                      <div className="text-[10px] text-slate-400 font-medium pl-1">
                        +{day.tasks.length - 2} งาน
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Panel (1 Col) */}
        <div className="bg-white border border-surface-border rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-surface-divider">
              <div>
                <div className="text-xs text-slate-400 font-medium">งานของวันที่เลือก</div>
                <h3 className="text-base font-bold text-slate-800">
                  {selectedDateStr === '2026-11-18'
                    ? 'วันนี้ (18 พ.ย. 2569)'
                    : `${selectedDateStr}`}
                </h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                {selectedDayTasks.length} รายการ
              </span>
            </div>

            {/* Task list for this day */}
            <div className="mt-4 space-y-2.5">
              {selectedDayTasks.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs md:text-sm">
                  ไม่มีกำหนดส่งการบ้านในวันนี้ 🎉
                </div>
              ) : (
                selectedDayTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl border border-surface-border bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: task.colorDot || '#4F46E5' }}
                        />
                        <span className="text-xs font-semibold text-slate-500">
                          {task.subject}
                        </span>
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                        {task.dueTime || 'กำหนดส่ง'}
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-slate-800">{task.title}</div>

                    <div className="pt-2 flex items-center justify-between border-t border-surface-divider text-xs">
                      <button
                        onClick={() => toggleTaskStatus(task.id)}
                        className={`inline-flex items-center gap-1 font-medium transition-colors ${
                          task.status === 'completed'
                            ? 'text-emerald-600'
                            : 'text-slate-500 hover:text-brand-600'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{task.status === 'completed' ? 'เสร็จแล้ว' : 'ติ๊กเมื่อเสร็จ'}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
