import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  AlertCircle,
  MoreVertical,
  Trash2,
  Edit3,
  Users,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Task, SubjectCategory, TaskPriority, TaskStatus } from '../../types';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';

export const TasksPage: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask, toggleTaskStatus } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'todo' | 'in_progress' | 'completed'>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority'>('dueDate');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Add/Edit Form State
  const [formTitle, setFormTitle] = useState('');
  const [formSubject, setFormSubject] = useState<SubjectCategory>('คณิตศาสตร์');
  const [formPriority, setFormPriority] = useState<TaskPriority>('medium');
  const [formDueDate, setFormDueDate] = useState('2026-11-20');
  const [formDueTime, setFormDueTime] = useState('16:00');
  const [formDescription, setFormDescription] = useState('');
  const [formIsGroup, setFormIsGroup] = useState(false);
  const [formGroupName, setFormGroupName] = useState('');

  const subjects = [
    'ทั้งหมด',
    'คณิตศาสตร์',
    'วิทยาศาสตร์',
    'ภาษาอังกฤษ',
    'สังคมศึกษา',
    'ภาษาไทย',
    'คอมพิวเตอร์',
    'สุขศึกษา',
  ];

  const handleOpenAdd = () => {
    setFormTitle('');
    setFormSubject('คณิตศาสตร์');
    setFormPriority('medium');
    setFormDueDate('2026-11-20');
    setFormDueTime('16:00');
    setFormDescription('');
    setFormIsGroup(false);
    setFormGroupName('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormSubject(task.subject);
    setFormPriority(task.priority);
    setFormDueDate(task.dueDate);
    setFormDueTime(task.dueTime || '');
    setFormDescription(task.description || '');
    setFormIsGroup(!!task.isGroupTask);
    setFormGroupName(task.groupName || '');
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const colorDots: Record<string, string> = {
      คณิตศาสตร์: '#4F46E5',
      วิทยาศาสตร์: '#16A34A',
      ภาษาอังกฤษ: '#0EA5E9',
      สังคมศึกษา: '#F59E0B',
      ภาษาไทย: '#EC4899',
      คอมพิวเตอร์: '#6366F1',
      สุขศึกษา: '#14B8A6',
      ศิลปะ: '#E11D48',
      ทั่วไป: '#64748B',
    };

    if (editingTask) {
      updateTask(editingTask.id, {
        title: formTitle.trim(),
        subject: formSubject,
        priority: formPriority,
        dueDate: formDueDate,
        dueTime: formDueTime,
        description: formDescription,
        isGroupTask: formIsGroup,
        groupName: formIsGroup ? formGroupName : undefined,
        colorDot: colorDots[formSubject] || '#4F46E5',
      });
      setEditingTask(null);
    } else {
      addTask({
        title: formTitle.trim(),
        subject: formSubject,
        priority: formPriority,
        dueDate: formDueDate,
        dueTime: formDueTime,
        description: formDescription,
        status: 'todo',
        isGroupTask: formIsGroup,
        groupName: formIsGroup ? formGroupName : undefined,
        colorDot: colorDots[formSubject] || '#4F46E5',
      });
      setIsAddModalOpen(false);
    }
  };

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        // Tab filter
        if (activeTab === 'todo' && t.status !== 'todo') return false;
        if (activeTab === 'in_progress' && t.status !== 'in_progress') return false;
        if (activeTab === 'completed' && t.status !== 'completed') return false;

        // Subject filter
        if (selectedSubject !== 'ทั้งหมด' && t.subject !== selectedSubject) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = t.title.toLowerCase().includes(q);
          const matchSub = t.subject.toLowerCase().includes(q);
          const matchDesc = t.description?.toLowerCase().includes(q);
          if (!matchTitle && !matchSub && !matchDesc) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const pOrder = { high: 0, medium: 1, low: 2 };
          return pOrder[a.priority] - pOrder[b.priority];
        }
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, activeTab, selectedSubject, searchQuery, sortBy]);

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            งานของฉัน
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            จัดการการบ้าน กำหนดส่ง และติดตามความคืบหน้ารายวิชา
          </p>
        </div>

        <Button onClick={handleOpenAdd} variant="primary">
          <Plus className="w-4 h-4" />
          <span>เพิ่มการบ้าน</span>
        </Button>
      </div>

      {/* Filter and Tab Bar */}
      <div className="bg-white border border-surface-border rounded-2xl p-4 shadow-sm space-y-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-2 border-b border-surface-divider pb-3 overflow-x-auto">
          {[
            { id: 'all', label: 'ทั้งหมด', count: stats.total },
            { id: 'todo', label: 'ยังไม่ทำ', count: stats.todo },
            { id: 'in_progress', label: 'กำลังทำ', count: stats.inProgress },
            { id: 'completed', label: 'เสร็จแล้ว', count: stats.completed },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs md:text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-brand-50 text-brand-700 font-semibold border border-brand-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === tab.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Subject Pills & Search */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Subjects Horizontal Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedSubject === sub
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Search Box & Sort */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหางาน..."
                className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-surface-border rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-8 px-2 text-xs border border-surface-border rounded-xl bg-slate-50 text-slate-700"
            >
              <option value="dueDate">เรียงตามกำหนดส่ง</option>
              <option value="priority">เรียงตามความด่วน</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white border border-surface-border rounded-2xl divide-y divide-surface-divider shadow-sm overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-700">ไม่พบการบ้านที่ค้นหา</p>
            <p className="text-xs text-slate-400 mt-1">ลองเปลี่ยนตัวกรอง หรือเพิ่มการบ้านใหม่</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            return (
              <div
                key={task.id}
                className={`flex items-start md:items-center gap-3 p-4 hover:bg-slate-50/70 transition-colors ${
                  isCompleted ? 'bg-slate-50/40 opacity-75' : ''
                }`}
              >
                {/* Complete checkbox */}
                <button
                  onClick={() => toggleTaskStatus(task.id)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors mt-0.5 md:mt-0 shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 hover:border-brand-600 bg-white'
                  }`}
                  title={isCompleted ? 'ทำเครื่องหมายว่ายังไม่เสร็จ' : 'ทำเครื่องหมายเสร็จแล้ว'}
                >
                  {isCompleted && <Check className="w-3.5 h-3.5" />}
                </button>

                {/* Subject dot */}
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 md:mt-0"
                  style={{ backgroundColor: task.colorDot || '#4F46E5' }}
                />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-slate-500">
                      {task.subject}
                    </span>
                    {task.isGroupTask && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60">
                        <Users className="w-3 h-3" />
                        {task.groupName || 'งานกลุ่ม'}
                      </span>
                    )}
                    {task.priority === 'high' && (
                      <span className="text-[11px] font-medium text-red-700 bg-red-50 px-1.5 py-0.2 rounded border border-red-200/60">
                        ด่วนมาก
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-sm md:text-base font-semibold text-slate-800 ${
                      isCompleted ? 'line-through text-slate-400' : ''
                    }`}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Due Date & Actions */}
                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <div className="text-right">
                    <div
                      className={`text-xs md:text-sm font-medium px-2 py-0.5 rounded-lg ${
                        task.dueTime?.includes('วันนี้')
                          ? 'text-amber-800 bg-amber-50 font-semibold'
                          : 'text-slate-600 bg-slate-50'
                      }`}
                    >
                      {task.dueTime || task.dueDate}
                    </div>
                  </div>

                  {/* Edit and Delete Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(task)}
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="แก้ไขงาน"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="ลบงาน"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isAddModalOpen || editingTask !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTask(null);
        }}
        title={editingTask ? 'แก้ไขการบ้าน' : 'เพิ่มการบ้านใหม่'}
        description="กรอกรายละเอียดภารกิจการเรียนรู้ของคุณ"
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ชื่องาน / หัวข้อการบ้าน <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="เช่น รายงานระบบนิเวศ หน้า 10-15"
              className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">วิชา</label>
              <select
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value as SubjectCategory)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="คณิตศาสตร์">คณิตศาสตร์</option>
                <option value="วิทยาศาสตร์">วิทยาศาสตร์</option>
                <option value="ภาษาอังกฤษ">ภาษาอังกฤษ</option>
                <option value="สังคมศึกษา">สังคมศึกษา</option>
                <option value="ภาษาไทย">ภาษาไทย</option>
                <option value="คอมพิวเตอร์">คอมพิวเตอร์</option>
                <option value="สุขศึกษา">สุขศึกษา</option>
                <option value="ศิลปะ">ศิลปะ</option>
                <option value="ทั่วไป">ทั่วไป</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ระดับความด่วน</label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="high">ด่วนมาก (High)</option>
                <option value="medium">ปานกลาง (Medium)</option>
                <option value="low">ไม่ด่วน (Low)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">วันที่ส่ง</label>
              <input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ข้อความเตือนเวลา</label>
              <input
                type="text"
                value={formDueTime}
                onChange={(e) => setFormDueTime(e.target.value)}
                placeholder="เช่น วันนี้ 16:00 หรือ พรุ่งนี้"
                className="w-full h-10 px-3 text-sm border border-surface-border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">รายละเอียดเพิ่มเติม</label>
            <textarea
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="บันทึกข้อกำหนด รูปแบบไฟล์ หรือสิ่งที่ต้องเตรียม..."
              className="w-full p-3 text-sm border border-surface-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          {/* Group Task Toggle */}
          <div className="p-3 bg-slate-50 border border-surface-border rounded-xl space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formIsGroup}
                onChange={(e) => setFormIsGroup(e.target.checked)}
                className="rounded text-brand-600 focus:ring-brand-500"
              />
              <span>นี่คืองานกลุ่ม (Group Assignment)</span>
            </label>
            {formIsGroup && (
              <input
                type="text"
                value={formGroupName}
                onChange={(e) => setFormGroupName(e.target.value)}
                placeholder="ระบุชื่อกลุ่ม เช่น กลุ่มวิทย์ระบบนิเวศ"
                className="w-full h-9 px-3 text-xs border border-surface-border rounded-lg bg-white"
              />
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-surface-divider">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingTask(null);
              }}
            >
              ยกเลิก
            </Button>
            <Button type="submit" variant="primary">
              <Check className="w-4 h-4" />
              {editingTask ? 'บันทึกการแก้ไข' : 'สร้างการบ้าน'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
