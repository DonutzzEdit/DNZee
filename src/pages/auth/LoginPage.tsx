import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { Play, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const LoginPage: React.FC = () => {
  const { loginUser, loginDemo } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMessage('กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    const res = await loginUser(email, password);
    setIsSubmitting(false);

    if (!res.success) {
      setErrorMessage(res.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      return;
    }

    navigate('/app/dashboard');
  };

  const handleDemoBypass = () => {
    loginDemo();
    navigate('/app/dashboard');
  };

  return (
    <div className="w-full min-h-screen bg-surface-bg flex justify-center p-6 md:p-12 box-border">
      <div className="w-full max-w-md my-auto">
        {/* Brand */}
        <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-xl text-slate-900">
          <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            DN
          </span>
          <span>{BRAND.name}</span>
        </Link>

        {/* Title & Subtitle */}
        <h1 className="mt-7 mb-1.5 text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          ยินดีต้อนรับกลับ
        </h1>
        <p className="mb-6 text-sm text-slate-500">
          เข้าสู่ระบบเพื่อดูงานที่ต้องส่งวันนี้
        </p>

        {/* Error notification banner if any */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
              อีเมล
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder=""
              className="w-full h-11 px-3.5 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
              รหัสผ่าน
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder=""
                className="w-full h-11 pl-3.5 pr-14 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                {showPassword ? 'ซ่อน' : 'แสดง'}
              </button>
            </div>
          </div>

          {/* Remember me & Forgot Password */}
          <div className="flex items-center justify-between text-xs md:text-sm pt-1">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded text-brand-600 focus:ring-brand-500"
              />
              <span>จดจำฉันไว้</span>
            </label>

            <Link
              to="/forgot-password"
              className="text-brand-600 hover:underline font-semibold"
            >
              ลืมรหัสผ่าน?
            </Link>
          </div>

          {/* Submit Button */}
          <Button type="submit" variant="primary" fullWidth size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </Button>
        </form>

        {/* Demo Fast Entry Button */}
        <div className="mt-3">
          <button
            type="button"
            onClick={handleDemoBypass}
            className="w-full h-11 border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-xl text-xs md:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-brand-600 text-brand-600" />
            <span>เข้าใช้งานโหมดทดลองทันที (Demo Mode)</span>
          </button>
        </div>

        {/* Register Link */}
        <p className="mt-6 text-center text-xs md:text-sm text-slate-500">
          ยังไม่มีบัญชี?{' '}
          <Link to="/register" className="text-brand-600 font-semibold hover:underline">
            สมัครสมาชิก
          </Link>
        </p>
      </div>
    </div>
  );
};
