import React, { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  Share2,
  Copy,
  Check,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Pin,
  Send,
  Calendar,
  AlertCircle,
  Filter,
  CheckSquare,
  BookOpen,
  LayoutGrid,
  ListFilter,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { SubjectCategory, TaskPriority, GroupAssignment } from '../../types';

export const GroupDetailPage: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const {
    groups,
    toggleGroupAssignment,
    addGroupAssignment,
    postGroupMessage,
    userProfile,
  } = useApp();

  const group = groups.find((g) => g.id === groupId);

  const [copied, setCopied] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('ทั้งหมด');
  const [viewMode, setViewMode] = useState<'subject_board' | 'timeline'>('subject_board');

  // Add Assignment Modal state
  const [isAddAssignmentOpen, setIsAddAssignmentOpen] = useState(false);
  const [newSubject, setNewSubject] = useState<SubjectCategory>('คณิตศาสตร์');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newAssigneeType, setNewAssigneeType] = useState<'all' | 'custom'>('all');
  const [newCustomAssignees, setNewCustomAssignees] = useState('');
  const [newDueDate, setNewDueDate] = useState('2026-11-20');
  const [newDueTime, setNewDueTime] = useState('16:00');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');

  // Quick Message state
  const [messageInput, setMessageInput] = useState('');

  if (!group) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-base text-slate-500">ไม่พบกลุ่มห้องเรียนที่ระบุ</p>
        <Link to="/app/groups">
          <Button variant="outline">กลับหน้ารวมกลุ่ม</Button>
        </Link>
      </div>
    );
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addGroupAssignment(group.id, {
      subject: newSubject,
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      assigneeType: newAssigneeType,
      assignees:
        newAssigneeType === 'all'
          ? ['ทุกคนในห้อง']
          : newCustomAssignees
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
      dueDate: newDueDate,
      dueTime: newDueTime ? `${newDueTime}` : undefined,
      priority: newPriority,
    });

    setNewTitle('');
    setNewDesc('');
    setNewCustomAssignees('');
    setIsAddAssignmentOpen(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    postGroupMessage(group.id, messageInput.trim());
    setMessageInput('');
  };

  // Extract distinct subjects present in this group
  const groupSubjects = useMemo(() => {
    const subs = new Set<string>();
    group.assignments.forEach((a) => subs.add(a.subject));
    return ['ทั้งหมด', ...Array.from(subs)];
  }, [group.assignments]);

  // Filter assignments
  const filteredAssignments = useMemo(() => {
    if (selectedSubject === 'ทั้งหมด') return group.assignments;
    return group.assignments.filter((a) => a.subject === selectedSubject);
  }, [group.assignments, selectedSubject]);

  // Group assignments by subject for Subject Board View
  const assignmentsBySubject = useMemo(() => {
    const map: Record<string, GroupAssignment[]> = {};
    filteredAssignments.forEach((a) => {
      if (!map[a.subject]) map[a.subject] = [];
      map[a.subject].push(a);
    });
    return map;
  }, [filteredAssignments]);

  const totalTasks = group.assignments.length;
  const completedTasks = group.assignments.filter((a) =>
    (a.completedBy || []).includes(userProfile.id) || a.completed
  ).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const subjectBadges: Record<string, { bg: string; text: string; border: string; icon: string }> = {
    คณิตศาสตร์: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', icon: '📐' },
    วิทยาศาสตร์: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: '🧪' },
    ภาษาอังกฤษ: { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', icon: '🇬🇧' },
    สังคมศึกษา: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: '🌏' },
    ภาษาไทย: { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', icon: '🇹🇭' },
    คอมพิวเตอร์: { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200', icon: '💻' },
    สุขศึกษา: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', icon: '🏃' },
    ศิลปะ: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', icon: '🎨' },
    ทั่วไป: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', icon: '📌' },
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Back button */}
      <div>
        <Link
          to="/app/groups"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-slate-500 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปหน้ารวมกลุ่ม</span>
        </Link>
      </div>

      {/* Classroom Hero Workspace Banner */}
      <div className="bg-white border border-surface-border rounded-3xl overflow-hidden shadow-xs">
        {/* Cover Header with Gradient */}
        <div
          className={`h-32 md:h-36 bg-gradient-to-r ${
            group.themeGradient || 'from-indigo-600 via-indigo-700 to-purple-800'
          } p-6 relative flex items-start justify-between text-white`}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md text-xs font-mono font-bold tracking-wider border border-white/20">
            <KeyRound className="w-3.5 h-3.5" />
            รหัสห้อง: {group.inviteCode}
          </span>

          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/20 backdrop-blur-md hover:bg-white/30 text-white text-xs font-semibold border border-white/20 transition-all active:scale-95"
            title="คัดลอกรหัสเชิญเพื่อน"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'คัดลอกแล้ว!' : 'คัดลอกรหัสเชิญ'}</span>
          </button>

          {/* Floating Emoji Avatar */}
          <div className="absolute -bottom-7 left-6 w-16 h-16 md:w-18 md:h-18 rounded-2xl bg-white shadow-md border-3 border-white flex items-center justify-center text-3xl md:text-4xl select-none">
            {group.icon || '🎒'}
          </div>
        </div>

        {/* Header Details */}
        <div className="pt-10 px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-surface-divider">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 font-bold border border-brand-200">
                  กลุ่มห้องเรียนรวมทุกรายวิชา
                </span>
                <span className="text-xs text-slate-400">สร้างเมื่อ {group.createdAt}</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                {group.name}
              </h1>
              <p className="text-xs md:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                {group.description}
              </p>
            </div>

            {/* Quick Action: Add Assignment */}
            <Button
              onClick={() => setIsAddAssignmentOpen(true)}
              variant="primary"
              size="lg"
              className="self-start md:self-center shrink-0 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>+ สั่งการบ้าน / เพิ่มงานใหม่</span>
            </Button>
          </div>

          {/* Classroom Pinned Announcement (Corkboard note aesthetic) */}
          {group.announcement && (
            <div className="mt-4 p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-amber-900 text-xs md:text-sm flex items-start gap-2.5 shadow-xs">
              <Pin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-950">ข้อความปักหมุดของห้อง: </span>
                <span className="leading-relaxed">{group.announcement}</span>
              </div>
            </div>
          )}

          {/* Classroom Progress Summary Bar */}
          <div className="mt-5 pt-3">
            <div className="flex items-center justify-between text-xs md:text-sm mb-2">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>สถานะการบ้านของฉันในห้องนี้</span>
              </span>
              <span className="font-bold text-slate-900">
                ทำเสร็จแล้ว {completedTasks} จาก {totalTasks} งาน ({progressPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Multi-Subject Toolbar & Views */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-surface-border shadow-xs">
        {/* Subject Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <span className="text-xs font-bold text-slate-400 pl-1 shrink-0 uppercase tracking-wider">
            วิชา:
          </span>
          {groupSubjects.map((sub) => {
            const isSelected = selectedSubject === sub;
            const badge = subjectBadges[sub] || { icon: '📚' };
            const count =
              sub === 'ทั้งหมด'
                ? group.assignments.length
                : group.assignments.filter((a) => a.subject === sub).length;

            return (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`h-9 px-3.5 rounded-xl text-xs md:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-surface-border hover:bg-slate-50'
                }`}
              >
                <span>{badge.icon}</span>
                <span>{sub}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* View Switcher: Subject Board vs Timeline */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-end lg:self-auto shrink-0">
          <button
            onClick={() => setViewMode('subject_board')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'subject_board'
                ? 'bg-white text-slate-800 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>บอร์ดแยกตามรายวิชา</span>
          </button>
          <button
            onClick={() => setViewMode('timeline')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'timeline'
                ? 'bg-white text-slate-800 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>ไทม์ไลน์กำหนดส่ง</span>
          </button>
        </div>
      </div>

      {/* Two Column Layout: Main Content (Assignments) & Sidebar (Members + Classroom Chat) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Assignments Display (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {filteredAssignments.length === 0 ? (
            <div className="bg-white border border-surface-border rounded-3xl p-16 text-center shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                ยังไม่มีการบ้านในวิชานี้
              </h3>
              <p className="text-xs text-slate-500">
                คลิกปุ่มด้านล่างเพื่อพิมพ์สั่งการบ้านหรือแจ้งงานของวิชานี้ลงในกลุ่ม
              </p>
              <Button onClick={() => setIsAddAssignmentOpen(true)} variant="primary" size="sm">
                <Plus className="w-4 h-4" />
                <span>+ สั่งการบ้านวิชานี้</span>
              </Button>
            </div>
          ) : viewMode === 'subject_board' ? (
            /* 1. SUBJECT BOARD VIEW: Cleanly categorized by Subject */
            <div className="space-y-6">
              {Object.entries(assignmentsBySubject).map(([subName, items]) => {
                const badge = subjectBadges[subName] || {
                  bg: 'bg-indigo-50',
                  text: 'text-indigo-700',
                  border: 'border-indigo-200',
                  icon: '📚',
                };

                return (
                  <div
                    key={subName}
                    className="bg-white border border-surface-border rounded-3xl p-5 md:p-6 shadow-xs space-y-4"
                  >
                    {/* Subject Header inside Group */}
                    <div className="flex items-center justify-between pb-3 border-b border-surface-divider">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{badge.icon}</span>
                        <h2 className="text-base md:text-lg font-bold text-slate-900">
                          {subName}
                        </h2>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-lg border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          {items.length} งาน
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setNewSubject(subName as SubjectCategory);
                          setIsAddAssignmentOpen(true);
                        }}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>สั่งงานเพิ่มในวิชานี้</span>
                      </button>
                    </div>

                    {/* Assignments Cards in this Subject */}
                    <div className="divide-y divide-surface-divider">
                      {items.map((assign) => {
                        const isDoneByMe =
                          (assign.completedBy || []).includes(userProfile.id) || assign.completed;
                        const completedCount = (assign.completedBy || []).length;

                        return (
                          <div
                            key={assign.id}
                            className={`py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3.5 group rounded-2xl transition-all ${
                              isDoneByMe ? 'opacity-85' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              {/* Personal Checkbox button */}
                              <button
                                onClick={() => toggleGroupAssignment(group.id, assign.id)}
                                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 mt-0.5 ${
                                  isDoneByMe
                                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                    : 'border-slate-300 hover:border-brand-600 bg-white'
                                }`}
                                title={
                                  isDoneByMe
                                    ? 'คลิกเพื่อเปลี่ยนเป็นยังไม่เสร็จ'
                                    : 'คลิกเพื่อแจ้งว่าทำเสร็จแล้ว'
                                }
                              >
                                {isDoneByMe && <Check className="w-3.5 h-3.5" />}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <h3
                                    className={`text-sm md:text-base font-bold text-slate-900 ${
                                      isDoneByMe ? 'line-through text-slate-400' : ''
                                    }`}
                                  >
                                    {assign.title}
                                  </h3>
                                  {assign.priority === 'high' && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-50 text-red-700 border border-red-200">
                                      ด่วนมาก
                                    </span>
                                  )}
                                </div>

                                {assign.description && (
                                  <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                                    {assign.description}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
                                  <span className="font-medium text-slate-600">
                                    {assign.assigneeType === 'all'
                                      ? '👥 การบ้านทุกคนในห้อง'
                                      : `👤 มอบหมาย: ${(assign.assignees || []).join(', ')}`}
                                  </span>
                                  <span>·</span>
                                  <span className="text-emerald-700 font-semibold">
                                    ส่งแล้ว {completedCount}/{group.members.length} คน
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Right action & due date */}
                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 self-end sm:self-auto">
                              <span
                                className={`text-xs font-semibold px-2.5 py-1 rounded-xl flex items-center gap-1 ${
                                  assign.dueTime?.includes('วันนี้')
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                {assign.dueTime || assign.dueDate}
                              </span>

                              <button
                                onClick={() => toggleGroupAssignment(group.id, assign.id)}
                                className={`text-xs font-semibold px-3 py-1 rounded-xl transition-all ${
                                  isDoneByMe
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-slate-50 hover:bg-brand-50 text-slate-600 hover:text-brand-600 border border-slate-200'
                                }`}
                              >
                                {isDoneByMe ? 'ฉันส่งแล้ว ✅' : 'ติ๊กส่งงาน ⏳'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* 2. TIMELINE / DUE DATE VIEW */
            <div className="bg-white border border-surface-border rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 pb-2 border-b border-surface-divider">
                การบ้านเรียงตามลำดับกำหนดส่ง
              </h2>

              <div className="divide-y divide-surface-divider">
                {filteredAssignments
                  .slice()
                  .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
                  .map((assign) => {
                    const isDoneByMe =
                      (assign.completedBy || []).includes(userProfile.id) || assign.completed;
                    const badge = subjectBadges[assign.subject] || {
                      bg: 'bg-indigo-50',
                      text: 'text-indigo-700',
                      border: 'border-indigo-200',
                      icon: '📚',
                    };

                    return (
                      <div key={assign.id} className="py-3.5 flex items-start gap-3.5">
                        <button
                          onClick={() => toggleGroupAssignment(group.id, assign.id)}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 mt-0.5 ${
                            isDoneByMe
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 hover:border-brand-600 bg-white'
                          }`}
                        >
                          {isDoneByMe && <Check className="w-3.5 h-3.5" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${badge.bg} ${badge.text} ${badge.border}`}
                            >
                              {badge.icon} {assign.subject}
                            </span>
                            <span
                              className={`text-sm font-semibold text-slate-900 ${
                                isDoneByMe ? 'line-through text-slate-400' : ''
                              }`}
                            >
                              {assign.title}
                            </span>
                          </div>
                          {assign.description && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {assign.description}
                            </p>
                          )}
                        </div>

                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-xl shrink-0 ${
                            assign.dueTime?.includes('วันนี้')
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {assign.dueTime || assign.dueDate}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Classroom Members & Quick Chat (1 Col) */}
        <div className="space-y-6">
          {/* Members Card */}
          <div className="bg-white border border-surface-border rounded-3xl p-5 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>เพื่อนในห้องเรียน</span>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {group.members.length} คน
              </span>
            </h3>

            <div className="space-y-2.5">
              {group.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition-colors"
                >
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center border border-slate-200">
                      {member.name.slice(0, 1)}
                    </div>
                    {member.isOnline && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-xs md:text-sm font-semibold text-slate-900 truncate">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      {member.role === 'leader' ? (
                        <span className="text-brand-600 font-bold">หัวหน้าห้อง</span>
                      ) : (
                        <span>สมาชิก</span>
                      )}
                      <span>· ส่งการบ้านแล้ว {member.tasksCompleted} งาน</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Classroom Quick Notes & Discussion Stream */}
          <div className="bg-white border border-surface-border rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-brand-600" />
              <span>กระดานคุยเรื่องการบ้าน</span>
            </h3>

            {/* Messages Feed */}
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {(group.messages || []).length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  ยังไม่มีข้อความ ทักทายเพื่อนๆ ได้เลย!
                </div>
              ) : (
                group.messages?.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-800">{msg.senderName}</span>
                      <span className="text-slate-400">{msg.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{msg.message}</p>
                  </div>
                ))
              )}
            </div>

            {/* Quick message sender */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="เขียนโน้ต หรือสอบถามการบ้าน..."
                className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-surface-border rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="h-9 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center transition-colors shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Add Assignment Modal (Where students specify WHICH subject has homework!) */}
      <Modal
        isOpen={isAddAssignmentOpen}
        onClose={() => setIsAddAssignmentOpen(false)}
        title="สั่งการบ้าน / เพิ่มงานใหม่ในห้องเรียน"
        description="ระบุรายวิชา ชื่องาน คำสั่งจากครู และกำหนดส่ง"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          {/* 1. SELECT SUBJECT (Key feature requested by user) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              วิชาที่สั่งงาน <span className="text-red-500">*</span>
            </label>
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as SubjectCategory)}
              className="w-full h-11 px-3.5 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs font-semibold text-slate-800"
            >
              <option value="คณิตศาสตร์">📐 คณิตศาสตร์</option>
              <option value="วิทยาศาสตร์">🧪 วิทยาศาสตร์</option>
              <option value="ภาษาอังกฤษ">🇬🇧 ภาษาอังกฤษ</option>
              <option value="สังคมศึกษา">🌏 สังคมศึกษา</option>
              <option value="ภาษาไทย">🇹🇭 ภาษาไทย</option>
              <option value="คอมพิวเตอร์">💻 คอมพิวเตอร์</option>
              <option value="สุขศึกษา">🏃 สุขศึกษา</option>
              <option value="ศิลปะ">🎨 ศิลปะ</option>
              <option value="ทั่วไป">📌 วิชาอื่นๆ / ทั่วไป</option>
            </select>
          </div>

          {/* 2. Assignment Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              หัวข้อการบ้าน / ชื่องาน <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="เช่น แบบฝึกหัดท้ายบท หน้า 50 ข้อ 1-10"
              className="w-full h-11 px-3.5 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
            />
          </div>

          {/* 3. Teacher Notes / Instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              คำสั่งจากครู / รายละเอียดสิ่งที่ต้องเตรียม
            </label>
            <textarea
              rows={3}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="เช่น ครูสมศรีสั่งในคาบ ให้แสดงวิธีทำลงในสมุด หรือทำในไอแพดแล้วส่งไฟล์..."
              className="w-full p-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-xs"
            />
          </div>

          {/* 4. Target / Assignee Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                กลุ่มเป้าหมายผู้ส่ง
              </label>
              <select
                value={newAssigneeType}
                onChange={(e) => setNewAssigneeType(e.target.value as any)}
                className="w-full h-10 px-3 text-xs md:text-sm border border-surface-border rounded-xl bg-white"
              >
                <option value="all">👥 การบ้านทุกคนในห้อง</option>
                <option value="custom">👤 งานกลุ่มย่อย (ระบุคนรับผิดชอบ)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ระดับความด่วน
              </label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 text-xs md:text-sm border border-surface-border rounded-xl bg-white"
              >
                <option value="high">🚨 ด่วนมาก (High)</option>
                <option value="medium">⚡ ปานกลาง (Medium)</option>
                <option value="low">☕ สบายๆ ไม่ด่วน (Low)</option>
              </select>
            </div>
          </div>

          {newAssigneeType === 'custom' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                รายชื่อผู้รับผิดชอบ (คั่นด้วยจุลภาค)
              </label>
              <input
                type="text"
                value={newCustomAssignees}
                onChange={(e) => setNewCustomAssignees(e.target.value)}
                placeholder="เช่น ฟ้าใส, นนท์, กานต์"
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl"
              />
            </div>
          )}

          {/* 5. Due Date & Due Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">วันที่ส่ง</label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อความเตือนเวลา</label>
              <input
                type="text"
                value={newDueTime}
                onChange={(e) => setNewDueTime(e.target.value)}
                placeholder="เช่น วันนี้ 16:00 หรือ พรุ่งนี้เช้า"
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddAssignmentOpen(false)}
            >
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary">
              <Check className="w-4 h-4" />
              <span>สั่งการบ้านลงในห้อง</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
