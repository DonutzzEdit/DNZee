import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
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
          ลืมรหัสผ่าน
        </h1>
        <p className="mb-6 text-sm text-slate-500">
          กรอกอีเมลที่คุณใช้สมัคร เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ให้คุณ
        </p>

        {submitted ? (
          <div className="bg-white border border-surface-border rounded-2xl p-6 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              เราได้ส่งอีเมลคำแนะนำไปที่ <strong className="text-slate-700">{email}</strong> กรุณาตรวจสอบกล่องจดหมายของคุณ
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <Button onClick={() => navigate('/reset-password')} variant="primary" fullWidth>
                ไปหน้าตั้งรหัสผ่านใหม่
              </Button>
              <Link to="/login">
                <Button variant="outline" fullWidth>
                  กลับไปหน้าเข้าสู่ระบบ
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                อีเมลที่ลงทะเบียน
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@school.ac.th"
                className="w-full h-11 px-3.5 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth size="lg">
              ส่งลิงก์รีเซ็ตรหัสผ่าน
            </Button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-600 font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>กลับไปหน้าเข้าสู่ระบบ</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
