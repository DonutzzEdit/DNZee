import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import {
  GraduationCap,
  BookOpen,
  Target,
  ArrowRight,
  Check,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/common/Button';

export const OnboardingPage: React.FC = () => {
  const { userProfile, updateProfile } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [grade, setGrade] = useState(userProfile.grade || '');
  const [school, setSchool] = useState(userProfile.school || '');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'คณิตศาสตร์',
    'วิทยาศาสตร์',
  ]);
  const [selectedGoal, setSelectedGoal] = useState('ส่งงานตรงเวลาและช่วยเพื่อนในกลุ่ม');

  const subjectOptions = [
    'คณิตศาสตร์',
    'วิทยาศาสตร์',
    'ภาษาอังกฤษ',
    'สังคมศึกษา',
    'ภาษาไทย',
    'คอมพิวเตอร์',
    'สุขศึกษา',
    'ศิลปะ',
  ];

  const goalOptions = [
    'ส่งงานตรงเวลาและไม่พลาดทุกเดดไลน์',
    'ช่วยเพื่อนทำงานกลุ่มให้เสร็จอย่างราบรื่น',
    'เรียนรู้วิธีคิดจากตัวอย่างงานใน Study Space',
    'สะสม Streak รักษาจังหวะการเรียนรู้ต่อเนื่อง',
  ];

  const handleToggleSubject = (sub: string) => {
    if (selectedSubjects.includes(sub)) {
      setSelectedSubjects(selectedSubjects.filter((s) => s !== sub));
    } else {
      setSelectedSubjects([...selectedSubjects, sub]);
    }
  };

  const handleFinish = () => {
    updateProfile({
      grade,
      school,
      learningGoal: selectedGoal,
    });
    navigate('/app/dashboard');
  };

  return (
    <div className="w-full min-h-screen bg-surface-bg flex justify-center p-6 md:p-12 box-border">
      <div className="w-full max-w-lg my-auto space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 font-bold text-xl text-slate-900">
            <span className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              DN
            </span>
            <span>{BRAND.name}</span>
          </div>

          <div className="text-xs font-semibold text-slate-400">
            ขั้นตอน {step} จาก 3
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-brand-600 rounded-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* Step 1: School & Grade */}
        {step === 1 && (
          <div className="bg-white border border-surface-border rounded-2xl p-6 md:p-8 shadow-sm space-y-5 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                ยินดีต้อนรับ! คุณกำลังศึกษาอยู่ระดับไหน?
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                เพื่อแนะนำการบ้านและกลุ่มห้องเรียนที่ตรงกับระดับชั้นของคุณ
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อโรงเรียน
                </label>
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ระดับชั้นและห้องเรียน
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder=""
                  className="w-full h-11 px-3.5 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <Button onClick={() => setStep(2)} variant="primary" fullWidth size="lg">
              <span>ถัดไป</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Step 2: Subjects Selection */}
        {step === 2 && (
          <div className="bg-white border border-surface-border rounded-2xl p-6 md:p-8 shadow-sm space-y-5 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                วิชาที่คุณสนใจหรืออยากโฟกัสเป็นพิเศษ?
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                เลือกอย่างน้อย 1 วิชา (สามารถแก้ไขเพิ่มเติมได้ภายหลัง)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {subjectOptions.map((sub) => {
                const isSelected = selectedSubjects.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleToggleSubject(sub)}
                    className={`h-11 px-3.5 rounded-xl border text-xs md:text-sm font-semibold flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-600'
                        : 'border-surface-border bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{sub}</span>
                    {isSelected && <Check className="w-4 h-4 text-brand-600" />}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2.5 pt-2">
              <Button onClick={() => setStep(1)} variant="outline" size="lg">
                ย้อนกลับ
              </Button>
              <Button onClick={() => setStep(3)} variant="primary" fullWidth size="lg">
                <span>ถัดไป</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Goal Setting */}
        {step === 3 && (
          <div className="bg-white border border-surface-border rounded-2xl p-6 md:p-8 shadow-sm space-y-5 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                เป้าหมายหลักในการใช้งาน DNZee ของคุณคืออะไร?
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                เลือกเป้าหมายที่สะท้อนจังหวะการเรียนของคุณที่สุด
              </p>
            </div>

            <div className="space-y-2.5">
              {goalOptions.map((goal) => {
                const isSelected = selectedGoal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setSelectedGoal(goal)}
                    className={`w-full p-3.5 rounded-xl border text-xs md:text-sm font-medium text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50 text-brand-900 font-semibold ring-1 ring-brand-600'
                        : 'border-surface-border bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{goal}</span>
                    {isSelected && <Check className="w-4 h-4 text-brand-600 shrink-0 ml-2" />}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2.5 pt-2">
              <Button onClick={() => setStep(2)} variant="outline" size="lg">
                ย้อนกลับ
              </Button>
              <Button onClick={handleFinish} variant="primary" fullWidth size="lg">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>เริ่มใช้งาน DNZee เลย!</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
