import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { CheckSquare, Users, Award, ArrowRight, Sparkles, Play, LogOut, LayoutDashboard } from 'lucide-react';

export const WelcomePage: React.FC = () => {
  const { isLoggedIn, isDemoMode, userProfile, loginDemo, logout } = useApp();
  const navigate = useNavigate();

  const handleStartDemo = () => {
    loginDemo();
    navigate('/app/dashboard');
  };

  return (
    <div className="w-full min-h-screen bg-surface-bg flex flex-col font-sans">
      {/* Top Header */}
      <header className="flex items-center justify-between px-6 md:px-12 py-5 max-w-6xl mx-auto w-full">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 font-bold text-xl text-slate-900">
          <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            DN
          </span>
          <span>{BRAND.name}</span>
        </Link>

        {/* Auth Buttons */}
        <div className="flex items-center gap-2.5">
          {isLoggedIn ? (
            <>
              <Link
                to="/app/dashboard"
                className="h-10 px-4 rounded-xl bg-brand-600 text-white hover:bg-brand-700 text-xs md:text-sm font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>ไปที่หน้าภาพรวม</span>
              </Link>
              <button
                onClick={logout}
                className="h-10 px-3.5 border border-surface-border rounded-xl bg-white text-slate-600 hover:text-red-600 hover:bg-red-50 text-xs md:text-sm font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
                title="ออกจากระบบ"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">ออกจากระบบ</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="h-10 px-4 border border-surface-border rounded-xl bg-white text-slate-700 hover:text-brand-600 text-xs md:text-sm font-semibold flex items-center shadow-xs transition-colors"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                to="/register"
                className="h-10 px-4 rounded-xl bg-brand-600 text-white hover:bg-brand-700 text-xs md:text-sm font-semibold flex items-center shadow-sm transition-colors"
              >
                สมัครสมาชิก
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-20 w-full flex flex-col justify-center">
        {/* Sub-tagline */}
        <div className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-brand-600 bg-brand-50 border border-brand-200/50 px-3 py-1 rounded-full self-start mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{BRAND.tagline}</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.2] max-w-3xl">
          จัดการการบ้าน เรียนรู้จากเพื่อน และรักษาจังหวะการเรียนของคุณ
        </h1>

        {/* Hero Description */}
        <p className="mt-5 text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl">
          พื้นที่ทำงานสำหรับนักเรียนห้องเดียวกัน ดูงานที่ต้องส่ง ทำงานกลุ่มด้วยกัน
          และแชร์วิธีคิดให้เพื่อนเข้าใจผ่านสมุดบันทึกใน Study Space
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {isLoggedIn ? (
            <>
              <Link
                to="/app/dashboard"
                className="h-12 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm md:text-base font-semibold inline-flex items-center gap-2 shadow-sm transition-all"
              >
                <span>เข้าสู่แดชบอร์ด ({userProfile.nickname || userProfile.name || 'ผู้ใช้งาน'})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={logout}
                className="h-12 px-5 rounded-xl bg-white border border-surface-border hover:border-red-300 text-slate-700 hover:text-red-600 text-sm md:text-base font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>ออกจากระบบ</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="h-12 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm md:text-base font-semibold inline-flex items-center gap-2 shadow-sm transition-all"
              >
                <span>เริ่มต้นใช้งานฟรี</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={handleStartDemo}
                className="h-12 px-5 rounded-xl bg-white border border-surface-border hover:border-brand-300 text-slate-800 hover:text-brand-600 text-sm md:text-base font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
              >
                <Play className="w-4 h-4 text-brand-600 fill-brand-600" />
                <span>ทดลองใช้งานทันที (Demo Mode)</span>
              </button>
            </>
          )}
        </div>

        {/* 3 Pillars Section from Reference Design */}
        <div className="mt-16 md:mt-24 pt-8 border-t border-surface-border grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1: Organize */}
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold mb-3">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">1. Organize</h2>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              จัดการงานและกำหนดส่งทั้งของตัวเองและงานกลุ่ม ไม่พลาดทุกเดดไลน์
            </p>
          </div>

          {/* Pillar 2: Collaborate */}
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">2. Collaborate</h2>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              ถามเพื่อนและเรียนรู้จากตัวอย่างงานใน Study Space พร้อมทำงานร่วมกันเป็นทีม
            </p>
          </div>

          {/* Pillar 3: Motivate */}
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">3. Motivate</h2>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              สะสม Streak และ XP โดยไม่กดดัน ให้กำลังใจเสมอแม้พลาดไปบางวัน
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-surface-border text-center text-xs text-slate-400">
        © 2026 {BRAND.name}. All rights reserved. {BRAND.tagline}
      </footer>
    </div>
  );
};
