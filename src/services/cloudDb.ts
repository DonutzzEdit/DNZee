import { supabase } from './supabase';
import {
  Task,
  Group,
  GroupAssignment,
  GroupMessage,
  GroupMember,
  StudyWork,
  StudyWorkComment,
  UserProfile,
  UserStats,
  UserSettings,
  NotificationItem,
  SubjectCategory,
  TaskPriority,
  TaskStatus,
} from '../types';
import { CLEAN_USER_STATS, INITIAL_USER_SETTINGS } from '../data/mock/user';

const formatThaiDate = (iso?: string): string => {
  if (!iso) return 'พฤศจิกายน 2026';
  try {
    return new Date(iso).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
  } catch {
    return 'พฤศจิกายน 2026';
  }
};

const formatRelativeTime = (iso?: string): string => {
  if (!iso) return 'เมื่อสักครู่';
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'เมื่อสักครู่';
    if (mins < 60) return `${mins} นาทีที่แล้ว`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} วันที่แล้ว`;
    return new Date(iso).toLocaleDateString('th-TH');
  } catch {
    return 'เมื่อสักครู่';
  }
};

const mapUserRow = (row: Record<string, any>): { profile: UserProfile; stats: UserStats } => ({
  profile: {
    id: row.id,
    name: row.name || '',
    nickname: row.nickname || '',
    email: row.email || '',
    school: row.school || '',
    grade: row.grade || '',
    avatar: row.avatar_url || '',
    bio: row.bio || '',
    learningGoal: row.learning_goal || '',
    joinedDate: formatThaiDate(row.created_at),
  },
  stats: {
    ...CLEAN_USER_STATS,
    level: row.level ?? 1,
    currentXP: row.current_xp ?? 0,
    nextLevelXP: ((row.level ?? 1) * 500),
    streakDays: row.streak_days ?? 1,
  },
});

const mapTaskRow = (row: Record<string, any>): Task => ({
  id: row.id,
  title: row.title,
  subject: row.subject as SubjectCategory,
  dueDate: row.due_date,
  dueTime: row.due_time || '',
  status: row.status as TaskStatus,
  priority: row.priority as TaskPriority,
  description: row.description || '',
  isGroupTask: Boolean(row.is_group_task),
  groupName: row.group_name || undefined,
  colorDot: row.color_dot || '#4F46E5',
  completedAt: row.completed_at || undefined,
  createdAt: row.created_at,
});

export const cloudDb = {
  // -------------------------------------------------------------
  // Users & Authentication
  // -------------------------------------------------------------
  async registerUser(params: {
    fullName: string;
    nickname: string;
    email: string;
    password: string;
    school?: string;
    grade?: string;
    avatar?: string;
  }): Promise<{ success: boolean; profile?: UserProfile; stats?: UserStats; message?: string }> {
    if (!supabase) return { success: false, message: 'ยังไม่ได้เชื่อมต่อฐานข้อมูล' };

    const cleanEmail = params.email.trim().toLowerCase();
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existing) {
      return {
        success: false,
        message: 'อีเมลนี้ถูกใช้งานแล้วในระบบ กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ',
      };
    }

    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const finalNickname =
      params.nickname.trim() || params.fullName.trim().split(' ')[0] || 'นักเรียน';

    const { data, error } = await supabase
      .from('users')
      .insert({
        id: userId,
        email: cleanEmail,
        password_hash: btoa(params.password),
        name: params.fullName.trim(),
        nickname: finalNickname,
        school: (params.school || '').trim(),
        grade: (params.grade || '').trim(),
        avatar_url: params.avatar || '',
        bio: '',
        learning_goal: '',
        level: 1,
        current_xp: 0,
        streak_days: 1,
      })
      .select('*')
      .single();

    if (error || !data) {
      console.error('Supabase registerUser error:', error);
      return { success: false, message: 'ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่อีกครั้ง' };
    }

    // Create default settings & welcome notification
    await supabase.from('user_settings').insert({ user_id: userId });
    await supabase.from('notifications').insert({
      id: `notif_${Date.now()}`,
      user_id: userId,
      title: 'ยินดีต้อนรับสู่ DNZee! 🎒',
      message: 'เริ่มต้นจัดการการบ้าน สร้างกลุ่มกับเพื่อน และแชร์ผลงานใน Study Space ได้เลย',
      type: 'system',
      is_read: false,
      action_url: '/app/dashboard',
    });

    const mapped = mapUserRow(data);
    return { success: true, profile: mapped.profile, stats: mapped.stats };
  },

  async loginUser(
    email: string,
    password?: string
  ): Promise<{ success: boolean; profile?: UserProfile; stats?: UserStats; message?: string }> {
    if (!supabase) return { success: false, message: 'ยังไม่ได้เชื่อมต่อฐานข้อมูล' };

    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (error) {
      console.error('Supabase loginUser error:', error);
      return { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล' };
    }

    if (!data) {
      return { success: false, message: 'ไม่พบบัญชีที่ใช้อีเมลนี้ กรุณาสมัครสมาชิกก่อน' };
    }

    if (password && data.password_hash && data.password_hash !== btoa(password)) {
      return { success: false, message: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' };
    }

    const mapped = mapUserRow(data);
    return { success: true, profile: mapped.profile, stats: mapped.stats };
  },

  async getUserById(
    userId: string
  ): Promise<{ profile: UserProfile; stats: UserStats } | null> {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return mapUserRow(data);
  },

  async updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<void> {
    if (!supabase || !userId) return;
    const payload: Record<string, any> = { updated_at: new Date().toISOString() };
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.nickname !== undefined) payload.nickname = updates.nickname;
    if (updates.school !== undefined) payload.school = updates.school;
    if (updates.grade !== undefined) payload.grade = updates.grade;
    if (updates.avatar !== undefined) payload.avatar_url = updates.avatar;
    if (updates.bio !== undefined) payload.bio = updates.bio;
    if (updates.learningGoal !== undefined) payload.learning_goal = updates.learningGoal;

    const { error } = await supabase.from('users').update(payload).eq('id', userId);
    if (error) console.error('Supabase updateUserProfile error:', error);
  },

  async updateUserXP(userId: string, currentXP: number, level: number): Promise<void> {
    if (!supabase || !userId) return;
    await supabase
      .from('users')
      .update({ current_xp: currentXP, level, updated_at: new Date().toISOString() })
      .eq('id', userId);
  },

  // -------------------------------------------------------------
  // Tasks
  // -------------------------------------------------------------
  async getTasks(userId: string): Promise<Task[]> {
    if (!supabase || !userId) return [];
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map(mapTaskRow);
  },

  async addTask(userId: string, task: Task): Promise<void> {
    if (!supabase || !userId) return;
    const safeDueDate = /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)
      ? task.dueDate
      : new Date().toISOString().split('T')[0];

    const { error } = await supabase.from('tasks').insert({
      id: task.id,
      user_id: userId,
      title: task.title,
      subject: task.subject,
      due_date: safeDueDate,
      due_time: task.dueTime || '',
      status: task.status,
      priority: task.priority,
      description: task.description || '',
      is_group_task: Boolean(task.isGroupTask),
      group_name: task.groupName || '',
      color_dot: task.colorDot || '#4F46E5',
    });
    if (error) console.error('Supabase addTask error:', error);
  },

  async updateTask(taskId: string, updates: Partial<Task>): Promise<void> {
    if (!supabase) return;
    const payload: Record<string, any> = {};
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.subject !== undefined) payload.subject = updates.subject;
    if (updates.dueDate !== undefined) payload.due_date = updates.dueDate;
    if (updates.dueTime !== undefined) payload.due_time = updates.dueTime;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.priority !== undefined) payload.priority = updates.priority;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.completedAt !== undefined) payload.completed_at = updates.completedAt || null;

    const { error } = await supabase.from('tasks').update(payload).eq('id', taskId);
    if (error) console.error('Supabase updateTask error:', error);
  },

  async deleteTask(taskId: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) console.error('Supabase deleteTask error:', error);
  },

  // -------------------------------------------------------------
  // Groups (Cross-user & cross-device via invite_code!)
  // -------------------------------------------------------------
  async getUserGroups(userId: string): Promise<Group[]> {
    if (!supabase || !userId) return [];

    // 1. Find all group_ids this user belongs to
    const { data: memberships, error: memErr } = await supabase
      .from('group_members')
      .select('group_id')
      .eq('user_id', userId);

    if (memErr || !memberships || memberships.length === 0) return [];
    const groupIds = memberships.map((m) => m.group_id);

    // 2. Fetch groups, members, assignments, messages in parallel
    const [groupsRes, allMembersRes, assignmentsRes, messagesRes] = await Promise.all([
      supabase
        .from('groups')
        .select('*')
        .in('id', groupIds)
        .order('created_at', { ascending: false }),
      supabase
        .from('group_members')
        .select('id, group_id, user_id, role, tasks_completed, is_online, users(name, nickname, avatar_url)')
        .in('group_id', groupIds),
      supabase
        .from('group_assignments')
        .select('*')
        .in('group_id', groupIds)
        .order('created_at', { ascending: false }),
      supabase
        .from('group_messages')
        .select('*')
        .in('group_id', groupIds)
        .order('created_at', { ascending: true }),
    ]);

    if (groupsRes.error || !groupsRes.data) return [];

    return groupsRes.data.map((g) => {
      const members: GroupMember[] = (allMembersRes.data || [])
        .filter((m: any) => m.group_id === g.id)
        .map((m: any) => {
          const u = Array.isArray(m.users) ? m.users[0] : m.users;
          return {
            id: m.user_id,
            name: u?.name || u?.nickname || 'สมาชิก',
            role: m.role as 'leader' | 'member',
            avatar: u?.avatar_url || '',
            isOnline: Boolean(m.is_online),
            tasksCompleted: m.tasks_completed || 0,
          };
        });

      const assignments: GroupAssignment[] = (assignmentsRes.data || [])
        .filter((a: any) => a.group_id === g.id)
        .map((a: any) => {
          const completedBy: string[] = Array.isArray(a.completed_by) ? a.completed_by : [];
          return {
            id: a.id,
            subject: a.subject as SubjectCategory,
            title: a.title,
            description: a.description || '',
            assigneeType: a.assignee_type as 'all' | 'custom',
            assignees: Array.isArray(a.assignees) ? a.assignees : [],
            dueDate: a.due_date,
            dueTime: a.due_time || '',
            priority: a.priority as TaskPriority,
            completed: completedBy.includes(userId),
            completedBy,
            createdAt: a.created_at,
          };
        });

      const messages: GroupMessage[] = (messagesRes.data || [])
        .filter((msg: any) => msg.group_id === g.id)
        .map((msg: any) => ({
          id: msg.id,
          senderName: msg.sender_name,
          senderRole: msg.sender_role || undefined,
          message: msg.message,
          timestamp: formatRelativeTime(msg.created_at),
          isPinned: Boolean(msg.is_pinned),
        }));

      const latestActivity =
        assignments[0]
          ? `งานล่าสุด: ${assignments[0].subject} — ${assignments[0].title}`
          : messages[messages.length - 1]
          ? `${messages[messages.length - 1].senderName}: ${messages[messages.length - 1].message}`
          : 'สร้างกลุ่มห้องเรียนแล้ว';

      return {
        id: g.id,
        name: g.name,
        icon: g.icon || '🎒',
        themeGradient: g.theme_gradient || 'from-indigo-600 via-indigo-700 to-purple-800',
        accentColor: g.accent_color || '#4F46E5',
        description: g.description || '',
        inviteCode: g.invite_code,
        announcement: g.announcement || '',
        members,
        assignments,
        messages,
        recentActivity: latestActivity,
        createdAt: g.created_at ? g.created_at.split('T')[0] : '',
      };
    });
  },

  async createGroup(userId: string, group: Group): Promise<{ success: boolean; message?: string }> {
    if (!supabase || !userId) return { success: false, message: 'ยังไม่ได้เชื่อมต่อฐานข้อมูล' };

    const { error: gErr } = await supabase.from('groups').insert({
      id: group.id,
      name: group.name,
      icon: group.icon,
      theme_gradient: group.themeGradient,
      accent_color: group.accentColor,
      description: group.description,
      invite_code: group.inviteCode.toUpperCase(),
      announcement: group.announcement || '',
      created_by: userId,
    });

    if (gErr) {
      console.error('Supabase createGroup error:', gErr);
      return { success: false, message: 'สร้างกลุ่มไม่สำเร็จ กรุณาลองใหม่' };
    }

    const { error: mErr } = await supabase.from('group_members').insert({
      id: `gm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      group_id: group.id,
      user_id: userId,
      role: 'leader',
      tasks_completed: 0,
      is_online: true,
    });

    if (mErr) console.error('Supabase add creator member error:', mErr);
    return { success: true };
  },

  async joinGroupByCode(
    userId: string,
    code: string
  ): Promise<{ success: boolean; message: string; groupName?: string }> {
    if (!supabase || !userId) {
      return { success: false, message: 'กรุณาเข้าสู่ระบบด้วยบัญชีจริงก่อนเข้าร่วมกลุ่ม' };
    }

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, message: 'กรุณากรอกรหัสเชิญกลุ่ม' };
    }

    const { data: groupRow, error: findErr } = await supabase
      .from('groups')
      .select('id, name, invite_code')
      .ilike('invite_code', cleanCode)
      .maybeSingle();

    if (findErr) {
      console.error('Supabase joinGroupByCode error:', findErr);
      return { success: false, message: 'เกิดข้อผิดพลาดในการค้นหากลุ่ม กรุณาลองใหม่' };
    }

    if (!groupRow) {
      return { success: false, message: 'ไม่พบกลุ่มที่มีรหัสเชิญนี้ กรุณาตรวจสอบอีกครั้ง' };
    }

    // Check if already a member
    const { data: existingMember } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', groupRow.id)
      .eq('user_id', userId)
      .maybeSingle();

    if (existingMember) {
      return { success: false, message: 'คุณเป็นสมาชิกของกลุ่มนี้อยู่แล้ว' };
    }

    const { error: joinErr } = await supabase.from('group_members').insert({
      id: `gm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      group_id: groupRow.id,
      user_id: userId,
      role: 'member',
      tasks_completed: 0,
      is_online: true,
    });

    if (joinErr) {
      console.error('Supabase joinGroupByCode insert error:', joinErr);
      return { success: false, message: 'ไม่สามารถเข้าร่วมกลุ่มได้ กรุณาลองใหม่' };
    }

    return {
      success: true,
      groupName: groupRow.name,
      message: `เข้าร่วมกลุ่ม "${groupRow.name}" เรียบร้อยแล้ว!`,
    };
  },

  async addGroupAssignment(
    groupId: string,
    userId: string,
    assignment: GroupAssignment
  ): Promise<void> {
    if (!supabase) return;
    const safeDueDate = /^\d{4}-\d{2}-\d{2}$/.test(assignment.dueDate)
      ? assignment.dueDate
      : new Date().toISOString().split('T')[0];

    const { error } = await supabase.from('group_assignments').insert({
      id: assignment.id,
      group_id: groupId,
      subject: assignment.subject,
      title: assignment.title,
      description: assignment.description || '',
      assignee_type: assignment.assigneeType,
      assignees: assignment.assignees || [],
      due_date: safeDueDate,
      due_time: assignment.dueTime || '',
      priority: assignment.priority,
      completed: false,
      completed_by: [],
      created_by: userId || null,
    });
    if (error) console.error('Supabase addGroupAssignment error:', error);
  },

  async toggleGroupAssignment(
    assignmentId: string,
    completedBy: string[],
    completed: boolean
  ): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('group_assignments')
      .update({ completed_by: completedBy, completed })
      .eq('id', assignmentId);
    if (error) console.error('Supabase toggleGroupAssignment error:', error);
  },

  async postGroupMessage(
    groupId: string,
    userId: string,
    msg: GroupMessage
  ): Promise<void> {
    if (!supabase || !userId) return;
    const { error } = await supabase.from('group_messages').insert({
      id: msg.id,
      group_id: groupId,
      user_id: userId,
      sender_name: msg.senderName,
      sender_role: msg.senderRole || '',
      message: msg.message,
      is_pinned: Boolean(msg.isPinned),
    });
    if (error) console.error('Supabase postGroupMessage error:', error);
  },

  // -------------------------------------------------------------
  // Study Space (Public + Group-only works, real DB only!)
  // -------------------------------------------------------------
  async getStudyWorks(userId?: string): Promise<StudyWork[]> {
    if (!supabase) return [];

    const [worksRes, commentsRes, interactionsRes] = await Promise.all([
      supabase.from('study_works').select('*').order('created_at', { ascending: false }),
      supabase
        .from('study_work_comments')
        .select('*')
        .order('created_at', { ascending: true }),
      userId
        ? supabase.from('study_work_interactions').select('*').eq('user_id', userId)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (worksRes.error || !worksRes.data) return [];

    const interactionsByWork = new Map<string, { isSaved: boolean; votedHelpful: boolean }>();
    for (const inter of (interactionsRes.data || []) as any[]) {
      interactionsByWork.set(inter.study_work_id, {
        isSaved: Boolean(inter.is_saved),
        votedHelpful: Boolean(inter.voted_helpful),
      });
    }

    return worksRes.data.map((w: any) => {
      const comments: StudyWorkComment[] = (commentsRes.data || [])
        .filter((c: any) => c.study_work_id === w.id)
        .map((c: any) => ({
          id: c.id,
          authorName: c.author_name,
          authorGrade: c.author_grade || '',
          content: c.content,
          createdAt: formatRelativeTime(c.created_at),
          likes: c.likes || 0,
        }));

      const inter = interactionsByWork.get(w.id);

      return {
        id: w.id,
        userId: w.user_id || undefined,
        title: w.title,
        authorName: w.author_name,
        authorGrade: w.author_grade || '',
        authorAvatar: w.author_avatar || '',
        subject: w.subject as SubjectCategory,
        summary: w.summary || '',
        notesHandwriting: w.notes_handwriting || '',
        images: Array.isArray(w.images) && w.images.length > 0 ? w.images : undefined,
        visibility: (w.visibility as 'public' | 'group') || 'public',
        groupId: w.group_id || undefined,
        groupName: w.group_name || undefined,
        explanation: w.explanation || '',
        helpfulCount: w.helpful_count || 0,
        questionsCount: comments.length,
        isSaved: inter?.isSaved || false,
        userVotedHelpful: inter?.votedHelpful || false,
        tags: Array.isArray(w.tags) ? w.tags : [],
        comments,
        createdAt: w.created_at,
      };
    });
  },

  async addStudyWork(userId: string | undefined, work: StudyWork): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('study_works').insert({
      id: work.id,
      user_id: userId || null,
      title: work.title,
      author_name: work.authorName,
      author_grade: work.authorGrade,
      author_avatar: work.authorAvatar || '',
      subject: work.subject,
      summary: work.summary || '',
      notes_handwriting: work.notesHandwriting || '',
      images: work.images || [],
      visibility: work.visibility || 'public',
      group_id: work.visibility === 'group' ? work.groupId || null : null,
      group_name: work.visibility === 'group' ? work.groupName || '' : '',
      explanation: work.explanation || '',
      helpful_count: 0,
      questions_count: 0,
      tags: work.tags || [],
    });
    if (error) console.error('Supabase addStudyWork error:', error);
  },

  async upsertStudyInteraction(
    userId: string,
    workId: string,
    updates: { isSaved?: boolean; votedHelpful?: boolean },
    newHelpfulCount?: number
  ): Promise<void> {
    if (!supabase || !userId) return;

    const { data: existing } = await supabase
      .from('study_work_interactions')
      .select('*')
      .eq('user_id', userId)
      .eq('study_work_id', workId)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('study_work_interactions')
        .update({
          is_saved: updates.isSaved !== undefined ? updates.isSaved : existing.is_saved,
          voted_helpful:
            updates.votedHelpful !== undefined ? updates.votedHelpful : existing.voted_helpful,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
    } else {
      await supabase.from('study_work_interactions').insert({
        id: `swi_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        user_id: userId,
        study_work_id: workId,
        is_saved: updates.isSaved ?? false,
        voted_helpful: updates.votedHelpful ?? false,
      });
    }

    if (newHelpfulCount !== undefined) {
      await supabase
        .from('study_works')
        .update({ helpful_count: Math.max(0, newHelpfulCount) })
        .eq('id', workId);
    }
  },

  async addStudyComment(
    userId: string | undefined,
    workId: string,
    comment: StudyWorkComment,
    newQuestionsCount: number
  ): Promise<void> {
    if (!supabase) return;
    await supabase.from('study_work_comments').insert({
      id: comment.id,
      study_work_id: workId,
      user_id: userId || null,
      author_name: comment.authorName,
      author_grade: comment.authorGrade || '',
      content: comment.content,
      likes: 0,
    });
    await supabase
      .from('study_works')
      .update({ questions_count: newQuestionsCount })
      .eq('id', workId);
  },

  // -------------------------------------------------------------
  // Notifications & Settings
  // -------------------------------------------------------------
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    if (!supabase || !userId) return [];
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data.map((n: any) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      type: n.type,
      timestamp: formatRelativeTime(n.created_at),
      read: Boolean(n.is_read),
      actionUrl: n.action_url || undefined,
    }));
  },

  async markNotificationRead(id: string): Promise<void> {
    if (!supabase) return;
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  },

  async markAllNotificationsRead(userId: string): Promise<void> {
    if (!supabase || !userId) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId);
  },

  async getSettings(userId: string): Promise<UserSettings> {
    if (!supabase || !userId) return INITIAL_USER_SETTINGS;
    const { data } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (!data) return INITIAL_USER_SETTINGS;
    return {
      emailNotifications: data.email_notifications ?? true,
      pushNotifications: data.push_notifications ?? true,
      deadlineAlerts: data.deadline_alerts ?? true,
      studySpaceUpdates: data.study_space_updates ?? true,
      streakReminders: data.streak_reminders ?? true,
      theme: data.theme || 'light',
      compactMode: data.compact_mode ?? false,
      privacyShowProfile: data.privacy_show_profile ?? true,
      privacyShowStreak: data.privacy_show_streak ?? true,
    };
  },

  async updateSettings(userId: string, settings: UserSettings): Promise<void> {
    if (!supabase || !userId) return;
    await supabase.from('user_settings').upsert({
      user_id: userId,
      email_notifications: settings.emailNotifications,
      push_notifications: settings.pushNotifications,
      deadline_alerts: settings.deadlineAlerts,
      study_space_updates: settings.studySpaceUpdates,
      streak_reminders: settings.streakReminders,
      theme: settings.theme,
      compact_mode: settings.compactMode,
      privacy_show_profile: settings.privacyShowProfile,
      privacy_show_streak: settings.privacyShowStreak,
      updated_at: new Date().toISOString(),
    });
  },
};
