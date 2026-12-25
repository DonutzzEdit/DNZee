import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Plus,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Search,
  BookOpen,
  Pin,
  Flame,
  ChevronRight,
  FolderOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export const GroupsPage: React.FC = () => {
  const { groups, createGroup, joinGroupByCode } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);

  // Create form state
  const [groupName, setGroupName] = useState('');
  const [groupIcon, setGroupIcon] = useState('🎒');
  const [groupGradient, setGroupGradient] = useState(
    'from-indigo-600 via-indigo-700 to-purple-800'
  );
  const [groupDesc, setGroupDesc] = useState('');
  const [announcement, setAnnouncement] = useState('');

  // Join form state
  const [inviteCode, setInviteCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');

  const emojiOptions = ['🎒', '⚡', '🧪', '📚', '🚀', '💡', '🎨', '🏆', '🌿', '📐'];

  const gradientOptions = [
    { label: 'Indigo Purple', val: 'from-indigo-600 via-indigo-700 to-purple-800' },
    { label: 'Amber Flame', val: 'from-amber-500 via-orange-600 to-rose-600' },
    { label: 'Emerald Forest', val: 'from-emerald-600 via-teal-700 to-cyan-800' },
    { label: 'Cyber Blue', val: 'from-blue-600 via-sky-600 to-indigo-700' },
    { label: 'Berry Violet', val: 'from-fuchsia-600 via-pink-600 to-rose-700' },
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    createGroup(groupName.trim(), groupDesc.trim(), groupIcon, groupGradient, announcement.trim());
    setGroupName('');
    setGroupDesc('');
    setAnnouncement('');
    setIsCreateOpen(false);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setJoinError('');
    setJoinSuccess('');

    const res = joinGroupByCode(inviteCode);
    if (res.success) {
      setJoinSuccess(res.message);
      setTimeout(() => {
        setIsJoinOpen(false);
        setInviteCode('');
        setJoinSuccess('');
      }, 1200);
    } else {
      setJoinError(res.message);
    }
  };

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return groups;
    const q = searchQuery.toLowerCase();
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.inviteCode.toLowerCase().includes(q)
    );
  }, [groups, searchQuery]);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-surface-divider">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200/60 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ศูนย์รวมการบ้านทุกรายวิชา (All-in-One Classroom Hubs)</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            กลุ่มห้องเรียน & ทีมการบ้าน
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1 max-w-xl">
            สร้างกลุ่มห้องเรียนรวมทุกวิชา แล้วแยกสั่งการบ้านรายวิชาพร้อมติดตามความคืบหน้าของทุกคน
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              setJoinError('');
              setJoinSuccess('');
              setIsJoinOpen(true);
            }}
            className="h-10 px-4 rounded-xl border border-surface-border bg-white hover:bg-slate-50 text-slate-700 text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors"
          >
            <KeyRound className="w-4 h-4 text-brand-600" />
            <span>ใส่รหัสเชิญห้อง</span>
          </button>

          <Button onClick={() => setIsCreateOpen(true)} variant="primary" size="md">
            <Plus className="w-4 h-4" />
            <span>สร้างกลุ่มห้องใหม่</span>
          </Button>
        </div>
      </div>

      {/* Search and Room Quick Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อห้อง, รหัสเชิญ หรือวิชา..."
            className="w-full h-10 pl-10 pr-4 text-xs md:text-sm bg-white border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
          />
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1.5 self-end sm:self-center">
          <span>กำลังเข้าร่วม</span>
          <span className="font-bold text-slate-800 px-2 py-0.5 rounded-full bg-slate-100">
            {groups.length} กลุ่มห้อง
          </span>
        </div>
      </div>

      {/* Bespoke Studio Cards Grid or Empty State */}
      {filteredGroups.length === 0 ? (
        <div className="bg-white border border-surface-border rounded-3xl p-10 md:p-14 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center mb-4">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">ยังไม่มีกลุ่มห้องเรียน</h3>
          <p className="text-xs md:text-sm text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
            สร้างกลุ่มห้องเรียนของคุณเพื่อรวมการบ้านทุกรายวิชา หรือใส่รหัสเชิญเพื่อเข้าร่วมกลุ่มเพื่อน
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <Button onClick={() => setIsCreateOpen(true)} variant="primary" size="sm">
              <Plus className="w-4 h-4" />
              <span>สร้างกลุ่มห้องใหม่</span>
            </Button>
            <Button onClick={() => setIsJoinOpen(true)} variant="outline" size="sm">
              <KeyRound className="w-4 h-4" />
              <span>ใส่รหัสเชิญเข้ากลุ่ม</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map((group) => {
          // Calculate unique active subjects in this group
          const subjectCounts = group.assignments.reduce((acc, curr) => {
            acc[curr.subject] = (acc[curr.subject] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);

          const completedTasksCount = group.assignments.filter((a) => a.completed).length;
          const totalTasksCount = group.assignments.length;
          const progressPercent =
            totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

          return (
            <div
              key={group.id}
              className="bg-white border border-surface-border rounded-3xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
            >
              <div>
                {/* Visual Banner Portal Header */}
                <div
                  className={`h-24 bg-gradient-to-r ${
                    group.themeGradient || 'from-indigo-600 via-indigo-700 to-purple-800'
                  } p-4 relative flex items-start justify-between text-white`}
                >
                  {/* Invite Code Pill */}
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/25 backdrop-blur-md text-[11px] font-mono font-semibold tracking-wider border border-white/20">
                    <KeyRound className="w-3 h-3" />
                    {group.inviteCode}
                  </span>

                  {/* Tasks count indicator */}
                  <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-medium border border-white/20">
                    {totalTasksCount} รายการการบ้าน
                  </span>

                  {/* Floating Mascot / Emoji Avatar */}
                  <div className="absolute -bottom-5 left-5 w-12 h-12 rounded-2xl bg-white shadow-md border-2 border-white flex items-center justify-center text-2xl select-none group-hover:scale-110 transition-transform">
                    {group.icon || '🎒'}
                  </div>
                </div>

                {/* Body Content */}
                <div className="pt-8 px-5 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <Link to={`/app/groups/${group.id}`}>
                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                        {group.name}
                      </h2>
                    </Link>
                  </div>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed min-h-[32px]">
                    {group.description}
                  </p>

                  {/* Pinned Announcement preview if exists */}
                  {group.announcement && (
                    <div className="mt-3 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-[11px] text-amber-900 flex items-start gap-1.5 leading-snug">
                      <Pin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-1 font-medium">{group.announcement}</span>
                    </div>
                  )}

                  {/* Active Subjects Pills (Showing multi-subject diversity) */}
                  <div className="mt-4 pt-3 border-t border-surface-divider">
                    <div className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                      วิชาที่มีการบ้านในกลุ่มนี้:
                    </div>

                    <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                      {Object.keys(subjectCounts).length === 0 ? (
                        <span className="text-xs text-slate-400 italic">ยังไม่มีการบ้าน</span>
                      ) : (
                        Object.entries(subjectCounts).map(([subName, count]) => {
                          const badgeColors: Record<string, string> = {
                            คณิตศาสตร์: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                            วิทยาศาสตร์: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                            ภาษาอังกฤษ: 'bg-sky-50 text-sky-700 border-sky-200',
                            สังคมศึกษา: 'bg-amber-50 text-amber-700 border-amber-200',
                            ภาษาไทย: 'bg-pink-50 text-pink-700 border-pink-200',
                            คอมพิวเตอร์: 'bg-violet-50 text-violet-700 border-violet-200',
                            ศิลปะ: 'bg-rose-50 text-rose-700 border-rose-200',
                          };
                          return (
                            <span
                              key={subName}
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-lg border ${
                                badgeColors[subName] || 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {subName} ({count})
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 pt-3 border-t border-surface-divider">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500 font-medium">ความคืบหน้ารวม</span>
                      <span className="font-bold text-slate-800">
                        {progressPercent}% ({completedTasksCount}/{totalTasksCount} งาน)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-600 transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer: Members & Open Link */}
              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-surface-divider flex items-center justify-between">
                {/* Member avatar stack */}
                <div className="flex items-center -space-x-1.5 overflow-hidden">
                  {group.members.slice(0, 4).map((member) => (
                    <div
                      key={member.id}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white border-2 border-white shadow-xs text-[11px] font-bold text-slate-700"
                      title={member.name}
                    >
                      {member.name.slice(0, 1)}
                    </div>
                  ))}
                  {group.members.length > 4 && (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-200 border-2 border-white text-[10px] font-bold text-slate-600">
                      +{group.members.length - 4}
                    </div>
                  )}
                  <span className="text-xs text-slate-500 ml-2 font-medium">
                    {group.members.length} คน
                  </span>
                </div>

                {/* Open Room Button */}
                <Link
                  to={`/app/groups/${group.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 group-hover:translate-x-0.5 transition-transform"
                >
                  <span>เข้าสู่ห้อง</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Create Group Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="สร้างกลุ่มห้องเรียนใหม่ (รวมทุกรายวิชา)"
        description="กลุ่มเดียวรวมการบ้านทุกวิชาในห้องเรียน เช่น ม.3/2 หรือ แก๊งการบ้าน"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ชื่อกลุ่มห้องเรียน <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="เช่น ม.3/2 ห้องเรียนของเรา หรือ แก๊งวิทย์-คณิต"
              className="w-full h-11 px-3.5 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
            />
          </div>

          {/* Emoji Mascot Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              เลือกสัญลักษณ์ประจำห้อง (Emoji Icon)
            </label>
            <div className="flex flex-wrap gap-2">
              {emojiOptions.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setGroupIcon(emoji)}
                  className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center transition-all ${
                    groupIcon === emoji
                      ? 'bg-brand-50 border-2 border-brand-600 scale-110 shadow-xs'
                      : 'border border-surface-border bg-white hover:bg-slate-50'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Theme Gradient Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ธีมสีปกห้องเรียน
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {gradientOptions.map((g) => (
                <button
                  key={g.val}
                  type="button"
                  onClick={() => setGroupGradient(g.val)}
                  className={`h-9 px-3 rounded-xl text-left text-xs font-semibold flex items-center gap-2 border transition-all ${
                    groupGradient === g.val
                      ? 'border-slate-800 ring-2 ring-slate-800/20'
                      : 'border-surface-border'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-gradient-to-r ${g.val} shrink-0`}
                  />
                  <span className="truncate">{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              คำอธิบายห้องเรียน
            </label>
            <textarea
              rows={2}
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              placeholder="เช่น กลุ่มแชร์การบ้านและทำงานร่วมกันของเพื่อนๆ ม.3/2"
              className="w-full p-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Pin className="w-3.5 h-3.5 text-amber-600" />
              <span>ข้อความปักหมุดเริ่มต้น (Pinned Announcement)</span>
            </label>
            <input
              type="text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder="เช่น ยินดีต้อนรับทุกคน! การบ้านทุกวิชาจะถูกอัปเดตที่นี่นะ"
              className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary">
              สร้างกลุ่มห้องเรียน
            </Button>
          </div>
        </form>
      </Modal>

      {/* Join Group Modal */}
      <Modal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        title="เข้าร่วมกลุ่มห้องเรียนด้วยรหัสเชิญ"
        description="กรอกรหัสที่เพื่อนส่งให้ เช่น ROOM302 หรือ STEM01"
      >
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              รหัสเชิญห้อง (Invite Code) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="เช่น ROOM302"
              className="w-full h-12 px-4 text-center font-mono font-extrabold text-xl tracking-widest uppercase border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
              maxLength={8}
            />
          </div>

          {joinError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs font-medium">
              {joinError}
            </div>
          )}

          {joinSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium">
              {joinSuccess}
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-600 space-y-1">
            <div className="font-semibold text-slate-700">💡 รหัสทดลองสำหรับ Demo:</div>
            <div className="flex flex-wrap gap-2 pt-1 font-mono">
              <span
                onClick={() => setInviteCode('ROOM101')}
                className="cursor-pointer px-2 py-0.5 rounded bg-white border border-slate-200 text-brand-700 font-bold hover:border-brand-400"
              >
                ROOM101 (กลุ่มห้องเรียน)
              </span>
              <span
                onClick={() => setInviteCode('STEM01')}
                className="cursor-pointer px-2 py-0.5 rounded bg-white border border-slate-200 text-brand-700 font-bold hover:border-brand-400"
              >
                STEM01 (ติววิทย์-คณิต)
              </span>
              <span
                onClick={() => setInviteCode('GREEN3')}
                className="cursor-pointer px-2 py-0.5 rounded bg-white border border-slate-200 text-brand-700 font-bold hover:border-brand-400"
              >
                GREEN3 (โครงงาน)
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
            <Button type="button" variant="outline" onClick={() => setIsJoinOpen(false)}>
              ปิด
            </Button>
            <Button type="submit" variant="primary">
              เข้าร่วมห้อง
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
