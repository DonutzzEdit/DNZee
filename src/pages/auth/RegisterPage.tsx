import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { AlertCircle, Play, Eye, EyeOff, Camera, X } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { compressImageFile } from '../../utils/image';

export const RegisterPage: React.FC = () => {
  const { registerUser, loginDemo } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
  const [avatar, setAvatar] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 320, 0.8);
      setAvatar(compressed);
    } catch {
      setErrors((prev) => ({ ...prev, form: 'ไม่สามารถอัปโหลดรูปโปรไฟล์ได้ กรุณาเลือกไฟล์รูปภาพ' }));
    }
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'กรุณากรอกชื่อ-นามสกุล';
    }

    if (!nickname.trim()) {
      newErrors.nickname = 'กรุณากรอกชื่อเล่น';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      newErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
    }

    if (!hasMinLength) {
      newErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'รหัสผ่านไม่ตรงกัน';
    }

    if (!agreedTerms) {
      newErrors.terms = 'กรุณายอมรับข้อกำหนดการใช้งาน';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await registerUser(fullName, email, nickname, school, grade, password, avatar);
    setIsSubmitting(false);

    if (!result.success) {
      setErrors({ form: result.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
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

        {/* Title and Subtitle */}
        <h1 className="mt-7 mb-1.5 text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
          สร้างบัญชีใหม่
        </h1>
        <p className="mb-6 text-sm text-slate-500">
          กรอกข้อมูลของคุณเพื่อเริ่มจัดการการบ้านและเข้าใช้งานห้องเรียน
        </p>

        {errors.form && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Optional Profile Picture */}
          <div className="flex items-center gap-4 p-3.5 bg-white border border-surface-border rounded-2xl">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <div className="relative shrink-0">
              {avatar ? (
                <>
                  <img
                    src={avatar}
                    alt="รูปโปรไฟล์"
                    className="w-16 h-16 rounded-2xl object-cover border border-brand-200"
                  />
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-800 hover:bg-red-600 text-white flex items-center justify-center"
                    title="ลบรูปโปรไฟล์"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="w-16 h-16 rounded-2xl bg-brand-50 hover:bg-brand-100 text-brand-600 border border-dashed border-brand-300 flex items-center justify-center transition-colors"
                >
                  <Camera className="w-6 h-6" />
                </button>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs md:text-sm font-semibold text-slate-800">
                รูปโปรไฟล์ <span className="text-slate-400 font-normal">(ไม่บังคับ)</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                เลือกรูปจากแกลลอรี่เพื่อให้เพื่อนจำได้ง่ายขึ้น หรือค่อยเพิ่มทีหลังก็ได้
              </p>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="mt-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                {avatar ? 'เปลี่ยนรูปโปรไฟล์' : 'เลือกรูปจากแกลลอรี่'}
              </button>
            </div>
          </div>

          {/* Full Name & Nickname Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                ชื่อ-นามสกุล <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                placeholder=""
                className={`w-full h-11 px-3.5 text-sm bg-white border rounded-xl focus:outline-none transition-colors ${
                  errors.fullName
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-surface-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                }`}
              />
              {errors.fullName && (
                <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                ชื่อเล่น <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (errors.nickname) setErrors((prev) => ({ ...prev, nickname: '' }));
                }}
                placeholder=""
                className={`w-full h-11 px-3.5 text-sm bg-white border rounded-xl focus:outline-none transition-colors ${
                  errors.nickname
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-surface-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                }`}
              />
              {errors.nickname && (
                <p className="text-xs text-red-600 mt-1">{errors.nickname}</p>
              )}
            </div>
          </div>

          {/* School & Grade/Room Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                โรงเรียน
              </label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder=""
                className="w-full h-11 px-3.5 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
                ระดับชั้น / ห้อง
              </label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                placeholder=""
                className="w-full h-11 px-3.5 text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-colors"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
              อีเมล <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder=""
              className={`w-full h-11 px-3.5 text-sm bg-white border rounded-xl focus:outline-none transition-colors ${
                errors.email
                  ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-surface-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
              รหัสผ่าน <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder=""
                className={`w-full h-11 pl-3.5 pr-10 text-sm bg-white border rounded-xl focus:outline-none transition-colors ${
                  errors.password
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-surface-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Requirement Checklist */}
            <div className="mt-1.5 space-y-0.5 text-xs">
              <div
                className={`flex items-center gap-1.5 ${
                  hasMinLength ? 'text-emerald-700 font-medium' : 'text-slate-500'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${hasMinLength ? 'bg-emerald-600' : 'bg-slate-300'}`} />
                <span>ครบ 8 ตัวอักษรขึ้นไป</span>
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  hasNumber ? 'text-emerald-700 font-medium' : 'text-slate-500'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${hasNumber ? 'bg-emerald-600' : 'bg-slate-300'}`} />
                <span>มีตัวเลขอย่างน้อย 1 ตัว</span>
              </div>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs md:text-sm font-semibold text-slate-700 mb-1">
              ยืนยันรหัสผ่าน <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
              }}
              placeholder=""
              className={`w-full h-11 px-3.5 text-sm bg-white border rounded-xl focus:outline-none transition-colors ${
                errors.confirmPassword
                  ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                  : 'border-surface-border focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Terms Checkbox */}
          <div>
            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => {
                  setAgreedTerms(e.target.checked);
                  if (errors.terms) setErrors((prev) => ({ ...prev, terms: '' }));
                }}
                className="mt-0.5 rounded text-brand-600 focus:ring-brand-500"
              />
              <span>ฉันยอมรับข้อกำหนดการใช้งานและนโยบายความเป็นส่วนตัว</span>
            </label>
            {errors.terms && <p className="text-xs text-red-600 mt-1">{errors.terms}</p>}
          </div>

          {/* Submit Button */}
          <Button type="submit" variant="primary" fullWidth size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'กำลังสร้างบัญชี...' : 'สร้างบัญชี'}
          </Button>
        </form>

        {/* Demo Entry Button */}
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

        {/* Login Link */}
        <p className="mt-6 text-center text-xs md:text-sm text-slate-500">
          มีบัญชีอยู่แล้ว?{' '}
          <Link to="/login" className="text-brand-600 font-semibold hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
};
