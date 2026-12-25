import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { MailCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const VerifyEmailPage: React.FC = () => {
  const { userProfile, loginUser } = useApp();
  const navigate = useNavigate();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resending, setResending] = useState(false);

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) val = val[0];
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto-focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (userProfile.email) {
      loginUser(userProfile.email);
    }
    navigate('/app/dashboard');
  };

  const handleResend = () => {
    setResending(true);
    setTimeout(() => setResending(false), 1500);
  };

  return (
    <div className="w-full min-h-screen bg-surface-bg flex justify-center p-6 md:p-12 box-border">
      <div className="w-full max-w-md my-auto text-center">
        <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-xl text-slate-900 mb-6">
          <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            DN
          </span>
          <span>{BRAND.name}</span>
        </Link>

        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center mb-4 border border-brand-200/60 shadow-sm">
          <MailCheck className="w-8 h-8" />
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          ยืนยันอีเมลของคุณ
        </h1>
        <p className="mt-2 text-xs md:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
          เราได้ส่งรหัสยืนยัน 6 หลักไปที่{' '}
          <strong className="text-slate-700">{userProfile.email || 'niw.sukh@school.ac.th'}</strong>
        </p>

        <form onSubmit={handleVerify} className="mt-8 space-y-6">
          {/* 6 Digit Input */}
          <div className="flex justify-center gap-2 sm:gap-3">
            {otp.map((digit, i) => (
              <input
                key={i}
                id={`otp-${i}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(i, e.target.value)}
                className="w-11 h-12 text-center text-xl font-bold rounded-xl border border-surface-border bg-white focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 shadow-xs"
              />
            ))}
          </div>

          <Button type="submit" variant="primary" fullWidth size="lg">
            <span>ยืนยันอีเมลและดำเนินการต่อ</span>
            <ArrowRight className="w-4 h-4" />
          </Button>

          <div className="text-xs text-slate-500 flex items-center justify-center gap-2">
            <span>ไม่ได้รับรหัส?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-brand-600 font-semibold hover:underline flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
              <span>{resending ? 'กำลังส่งใหม่...' : 'ส่งรหัสอีกครั้ง'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
