import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Clock,
  Users,
  BookOpen,
  Award,
  CheckCircle2,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filterUnread, setFilterUnread] = useState(false);

  const displayedNotifications = filterUnread
    ? notifications.filter((n) => !n.read)
    : notifications;

  const iconMap: Record<string, any> = {
    deadline: Clock,
    group: Users,
    study_space: BookOpen,
    achievement: Award,
    system: Bell,
  };

  const colorMap: Record<string, string> = {
    deadline: 'bg-amber-50 text-amber-600 border-amber-200/60',
    group: 'bg-emerald-50 text-emerald-600 border-emerald-200/60',
    study_space: 'bg-brand-50 text-brand-600 border-brand-200/60',
    achievement: 'bg-purple-50 text-purple-600 border-purple-200/60',
    system: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            การแจ้งเตือน
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ติดตามกำหนดส่งการบ้าน กิจกรรมกลุ่ม และการโต้ตอบใน Study Space
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setFilterUnread(!filterUnread)}
            variant={filterUnread ? 'primary' : 'outline'}
            size="sm"
          >
            {filterUnread ? 'แสดงทั้งหมด' : 'เฉพาะที่ยังไม่อ่าน'}
          </Button>

          <Button onClick={markAllNotificationsRead} variant="outline" size="sm">
            <CheckCheck className="w-4 h-4 text-brand-600" />
            <span>อ่านทั้งหมดแล้ว</span>
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white border border-surface-border rounded-2xl divide-y divide-surface-divider shadow-sm overflow-hidden">
        {displayedNotifications.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">ไม่มีการแจ้งเตือนใหม่</p>
            <p className="text-xs text-slate-400">คุณอัปเดตทุกอย่างครบถ้วนแล้ว!</p>
          </div>
        ) : (
          displayedNotifications.map((notif) => {
            const Icon = iconMap[notif.type] || Bell;
            const colorClass = colorMap[notif.type] || 'bg-slate-100 text-slate-600';

            return (
              <div
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={`p-4 md:p-5 flex items-start gap-4 hover:bg-slate-50 transition-colors cursor-pointer ${
                  !notif.read ? 'bg-brand-50/20' : ''
                }`}
              >
                {/* Type Icon */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${colorClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-sm md:text-base font-semibold ${
                        !notif.read ? 'text-slate-900 font-bold' : 'text-slate-700'
                      }`}
                    >
                      {notif.title}
                    </h3>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {notif.timestamp}
                    </span>
                  </div>

                  <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed">
                    {notif.message}
                  </p>

                  {notif.actionUrl && (
                    <div className="mt-2.5">
                      <Link
                        to={notif.actionUrl}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                      >
                        ดูรายละเอียด
                      </Link>
                    </div>
                  )}
                </div>

                {/* Unread indicator dot */}
                {!notif.read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-600 shrink-0 mt-2" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
