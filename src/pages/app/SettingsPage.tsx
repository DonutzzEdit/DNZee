import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  Bell,
  Moon,
  Sun,
  Shield,
  LogOut,
  Check,
  Database,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';

export const SettingsPage: React.FC = () => {
  const {
    userSettings,
    userProfile,
    isDemoMode,
    updateSettings,
    logout,
    resetToCleanProductionData,
    exportDatabase,
    importDatabase,
  } = useApp();

  const navigate = useNavigate();
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [dbNotice, setDbNotice] = useState<string>('');

  const handleToggle = (key: keyof typeof userSettings) => {
    updateSettings({ [key]: !userSettings[key] });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResetClean = () => {
    if (window.confirm('คุณต้องการล้างงานสมมุติทั้งหมดเพื่อเตรียมนำเว็บไปใช้งานจริงใช่หรือไม่?')) {
      resetToCleanProductionData();
      setDbNotice('ล้างงานสมมุติและเตรียมฐานข้อมูลสะอาดเรียบร้อยแล้ว พร้อมสำหรับใช้งานจริง');
      setTimeout(() => setDbNotice(''), 4000);
    }
  };

  const handleExport = () => {
    const jsonStr = exportDatabase();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dnzee-database-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDbNotice('ส่งออกไฟล์สำรองฐานข้อมูล (JSON) สำเร็จ');
    setTimeout(() => setDbNotice(''), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importDatabase(content);
      if (success) {
        setDbNotice('นำเข้าข้อมูลสำรองเข้าสู่ระบบเรียบร้อยแล้ว');
      } else {
        setDbNotice('ไฟล์สำรองไม่ถูกต้อง ไม่สามารถนำเข้าข้อมูลได้');
      }
      setTimeout(() => setDbNotice(''), 4000);
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          การตั้งค่า
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          ปรับแต่งการแจ้งเตือน รูปลักษณ์ และการจัดการฐานข้อมูล
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>บันทึกการตั้งค่าเรียบร้อยแล้ว</span>
        </div>
      )}

      {dbNotice && (
        <div className="p-3 bg-brand-50 border border-brand-200 text-brand-800 rounded-xl text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-brand-600" />
          <span>{dbNotice}</span>
        </div>
      )}

      {/* 1. Notifications Preferences */}
      <section className="bg-white border border-surface-border rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2 pb-3 border-b border-surface-divider">
          <Bell className="w-5 h-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900">การแจ้งเตือน</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-800">
                แจ้งเตือนกำหนดส่งการบ้าน (Deadline Alerts)
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                เตือนเมื่อใกล้ถึงเวลาส่งงานล่วงหน้า 1 วัน และ 1 ชั่วโมง
              </div>
            </div>
            <input
              type="checkbox"
              checked={userSettings.deadlineAlerts}
              onChange={() => handleToggle('deadlineAlerts')}
              className="w-5 h-5 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-800">
                แจ้งเตือนงานกลุ่มและแชทห้องเรียน
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                เตือนเมื่อมีเพื่อนสั่งงานใหม่หรือส่งข้อความในกลุ่ม
              </div>
            </div>
            <input
              type="checkbox"
              checked={userSettings.pushNotifications}
              onChange={() => handleToggle('pushNotifications')}
              className="w-5 h-5 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-800">
                แจ้งเตือนการอัปเดตใน Study Space
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                เตือนเมื่อมีเพื่อนมาคอมเมนต์หรือกดช่วยได้ในสรุปของคุณ
              </div>
            </div>
            <input
              type="checkbox"
              checked={userSettings.studySpaceUpdates}
              onChange={() => handleToggle('studySpaceUpdates')}
              className="w-5 h-5 rounded text-brand-600 focus:ring-brand-500"
            />
          </div>
        </div>
      </section>

      {/* 2. Database & Real Usage Section */}
      <section className="bg-white border border-surface-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-surface-divider text-slate-900">
          <Database className="w-5 h-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900">การจัดการฐานข้อมูลและการเตรียมใช้งานจริง</h2>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-surface-divider space-y-2 text-xs md:text-sm text-slate-600">
          <div className="font-semibold text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>สถานะระบบฐานข้อมูล: พร้อมสำหรับการใช้งานจริง (Database Ready)</span>
          </div>
          <p>
            • ข้อมูลการบ้าน บัญชี และกลุ่ม ถูกจัดเก็บแยกตามบัญชีผู้ใช้งานจริงด้วยระบบ Local Database Storage Engine<br />
            • มีไฟล์สคีมา SQL สำหรับ Production อยู่ที่ <code className="px-1.5 py-0.5 bg-slate-200 rounded text-slate-800">database/schema.sql</code> สามารถนำไปรันบน Supabase หรือ PostgreSQL ได้ทันที
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          <Button onClick={handleResetClean} variant="outline" size="sm">
            <Trash2 className="w-4 h-4 text-amber-600" />
            <span>ล้างงานสมมุติเพื่อเริ่มใช้งานจริง</span>
          </Button>

          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="w-4 h-4 text-brand-600" />
            <span>ส่งออกข้อมูลสำรอง (Backup JSON)</span>
          </Button>

          <label className="inline-flex items-center gap-1.5 h-9 px-3 border border-surface-border hover:bg-slate-50 rounded-xl text-xs md:text-sm font-medium text-slate-700 cursor-pointer transition-colors shadow-xs">
            <Upload className="w-4 h-4 text-brand-600" />
            <span>นำเข้าข้อมูลสำรอง (Import JSON)</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </section>

      {/* 3. Account & Logout Section */}
      <section className="bg-white border border-surface-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-surface-divider text-red-600">
          <LogOut className="w-5 h-5" />
          <h2 className="text-base font-bold text-slate-900">ออกจากระบบ</h2>
        </div>

        {isDemoMode ? (
          <p className="text-xs md:text-sm text-slate-600">
            ขณะนี้คุณกำลังเข้าใช้งานใน <strong>โหมดทดลองใช้งาน (Demo Mode)</strong>{' '}
            คุณสามารถออกจากระบบเพื่อสมัครสมาชิกใหม่หรือเข้าสู่ระบบด้วยบัญชีจริงของคุณได้
          </p>
        ) : (
          <div className="text-xs md:text-sm text-slate-600 space-y-1">
            <p>
              เข้าใช้งานในชื่อ: <strong>{userProfile.name || userProfile.nickname || 'ผู้ใช้งานทั่วไป'}</strong>
            </p>
            {userProfile.email && (
              <p className="text-slate-500">อีเมล: {userProfile.email}</p>
            )}
          </div>
        )}

        <Button onClick={handleLogout} variant="danger">
          <LogOut className="w-4 h-4" />
          <span>ออกจากระบบ</span>
        </Button>
      </section>
    </div>
  );
};
