import React, { useState, useEffect, useRef } from 'react';
import {
  School,
  Mail,
  Edit3,
  Check,
  Camera,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';
import { compressImageFile } from '../../utils/image';

export const ProfilePage: React.FC = () => {
  const { userProfile, userStats, updateProfile } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(userProfile.name);
  const [nickname, setNickname] = useState(userProfile.nickname);
  const [school, setSchool] = useState(userProfile.school);
  const [grade, setGrade] = useState(userProfile.grade);
  const [bio, setBio] = useState(userProfile.bio);
  const [learningGoal, setLearningGoal] = useState(userProfile.learningGoal);
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(userProfile.name);
    setNickname(userProfile.nickname);
    setSchool(userProfile.school);
    setGrade(userProfile.grade);
    setBio(userProfile.bio);
    setLearningGoal(userProfile.learningGoal);
    setAvatar(userProfile.avatar);
  }, [userProfile]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const compressed = await compressImageFile(file, 320, 0.8);
      setAvatar(compressed);
      // Save immediately even when not in full edit mode!
      updateProfile({ avatar: compressed });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ไม่สามารถอัปโหลดรูปโปรไฟล์ได้');
    }
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    updateProfile({ avatar: '' });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      nickname,
      school,
      grade,
      bio,
      learningGoal,
      avatar,
    });
    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            โปรไฟล์ของฉัน
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ข้อมูลนักเรียน รูปโปรไฟล์ เป้าหมายการเรียนรู้ และสถิติความก้าวหน้า
          </p>
        </div>

        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} variant="outline">
            <Edit3 className="w-4 h-4 text-brand-600" />
            <span>แก้ไขโปรไฟล์</span>
          </Button>
        )}
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs md:text-sm font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>บันทึกการแก้ไขโปรไฟล์เรียบร้อยแล้ว</span>
        </div>
      )}

      {uploadError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs md:text-sm font-medium">
          {uploadError}
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white border border-surface-border rounded-2xl p-6 md:p-8 shadow-sm">
        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-4">
            {/* Avatar Editor Row */}
            <div className="flex items-center gap-4 pb-4 border-b border-surface-divider">
              {avatar ? (
                <img
                  src={avatar}
                  alt="รูปโปรไฟล์"
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-200 shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-brand-100 text-brand-700 font-bold text-2xl flex items-center justify-center border-2 border-brand-200 shrink-0">
                  {(nickname || name || 'ฉัน').slice(0, 2)}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-sm font-semibold text-slate-800">รูปโปรไฟล์</div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Camera className="w-4 h-4 text-brand-600" />
                    <span>{avatar ? 'เปลี่ยนรูปโปรไฟล์' : 'อัปโหลดรูปโปรไฟล์'}</span>
                  </Button>
                  {avatar && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveAvatar}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                      <span>ลบรูป</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อ-นามสกุล
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อเล่น
                </label>
                <input
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  โรงเรียน
                </label>
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ระดับชั้น / ห้อง
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เกี่ยวกับฉัน (Bio)
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เป้าหมายการเรียนเทอมนี้ (Learning Goal)
              </label>
              <textarea
                rows={2}
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                className="w-full p-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                ยกเลิก
              </Button>
              <Button type="submit" variant="primary">
                บันทึกโปรไฟล์
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col md:flex-row items-start gap-6">
            {/* Clickable Avatar with quick upload overlay */}
            <div className="relative group shrink-0">
              {userProfile.avatar ? (
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name || 'โปรไฟล์'}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover border-2 border-brand-200"
                />
              ) : (
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-brand-100 text-brand-700 font-bold text-2xl md:text-3xl flex items-center justify-center border-2 border-brand-200">
                  {(userProfile.nickname || userProfile.name || 'ฉัน').slice(0, 2)}
                </div>
              )}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-md flex items-center justify-center transition-transform hover:scale-105"
                title="เปลี่ยนรูปโปรไฟล์"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                    {userProfile.name || 'ยังไม่ได้ระบุชื่อ (กดแก้ไขโปรไฟล์เพื่อตั้งชื่อ)'}
                  </h2>
                  {userProfile.grade && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 font-semibold border border-brand-200">
                      {userProfile.grade}
                    </span>
                  )}
                </div>
                <div className="text-xs md:text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1">
                    <School className="w-3.5 h-3.5" />
                    {userProfile.school || 'ยังไม่ระบุโรงเรียน'}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    {userProfile.email || 'ยังไม่มีอีเมล'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-surface-divider space-y-2 text-xs md:text-sm">
                <div>
                  <span className="font-semibold text-slate-700">เกี่ยวกับฉัน: </span>
                  <span className="text-slate-600">{userProfile.bio || 'ยังไม่ได้กรอกข้อมูลแนะนำตัว'}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">เป้าหมายเทอมนี้: </span>
                  <span className="text-slate-600">{userProfile.learningGoal || 'ยังไม่ได้ระบุเป้าหมายการเรียน'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-surface-border rounded-2xl text-center">
          <div className="text-2xl font-bold text-brand-600">{userStats.streakDays} วัน</div>
          <div className="text-xs text-slate-500 mt-1">Streak ต่อเนื่อง</div>
        </div>
        <div className="p-4 bg-white border border-surface-border rounded-2xl text-center">
          <div className="text-2xl font-bold text-slate-800">Level {userStats.level}</div>
          <div className="text-xs text-slate-500 mt-1">ระดับผู้ใช้</div>
        </div>
        <div className="p-4 bg-white border border-surface-border rounded-2xl text-center">
          <div className="text-2xl font-bold text-emerald-600">{userStats.completedTasksCount}</div>
          <div className="text-xs text-slate-500 mt-1">การบ้านที่ทำเสร็จ</div>
        </div>
        <div className="p-4 bg-white border border-surface-border rounded-2xl text-center">
          <div className="text-2xl font-bold text-amber-600">{userStats.currentXP}</div>
          <div className="text-xs text-slate-500 mt-1">คะแนน XP รวม</div>
        </div>
      </div>
    </div>
  );
};
