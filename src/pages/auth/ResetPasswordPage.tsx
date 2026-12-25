import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน');
      return;
    }

    setSuccess(true);
  };

  return (
    <div className="w-full min-h-screen bg-surface-bg flex justify-center p-6 md:p-12 box-border">
      <div className="w-full max-w-md my-auto">
        <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-xl text-slate-900">
          <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            DN
          </span>
          <span>{BRAND.name}</span>
        </Link>

        <h1 className="mt-7 mb-1.5 text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          ตั้งรหัสผ่านใหม่
        </h1>
        <p className="mb-6 text-sm text-slate-500">
          สร้างรหัสผ่านที่ปลอดภัยอย่างน้อย 8 ตัวอักษร
        </p>

        {success ? (
          <div className="bg-white border border-surface-border rounded-2xl p-6 shadow-sm text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">เปลี่ยนรหัสผ่านเรียบร้อยแล้ว</h3>
            <p className="text-xs text-slate-500">
              คุณสามารถใช้รหัสผ่านใหม่เพื่อเข้าสู่ระบบ DNZee ได้ทันที
            </p>
            <Button onClick={() => navigate('/login')} variant="primary" fullWidth size="lg">
              เข้าสู่ระบบด้วยรหัสผ่านใหม่
            </Button>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                รหัสผ่านใหม่
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="อย่างน้อย 8 ตัวอักษร"
                  className="w-full h-11 pl-3.5 pr-10 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                ยืนยันรหัสผ่านใหม่
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                className="w-full h-11 px-3.5 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth size="lg">
              บันทึกรหัสผ่านใหม่
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
