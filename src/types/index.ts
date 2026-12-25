export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type SubjectCategory =
  | 'คณิตศาสตร์'
  | 'วิทยาศาสตร์'
  | 'ภาษาอังกฤษ'
  | 'สังคมศึกษา'
  | 'ภาษาไทย'
  | 'สุขศึกษา'
  | 'ศิลปะ'
  | 'คอมพิวเตอร์'
  | 'ทั่วไป';

export interface Task {
  id: string;
  title: string;
  subject: SubjectCategory;
  dueDate: string; // YYYY-MM-DD or formatted string e.g. "วันนี้ 16:00"
  dueTime?: string;
  status: TaskStatus;
  priority: TaskPriority;
  description?: string;
  isGroupTask?: boolean;
  groupName?: string;
  colorDot?: string; // e.g. '#4F46E5', '#0EA5E9', '#16A34A', '#F59E0B'
  completedAt?: string;
  createdAt: string;
}

export interface GroupMember {
  id: string;
  name: string;
  role: 'leader' | 'member';
  avatar?: string;
  isOnline?: boolean;
  tasksCompleted: number;
}

export interface GroupAssignment {
  id: string;
  subject: SubjectCategory; // แต่ละงานในกลุ่มระบุวิชาเองได้ (รวมทุกรายวิชา)
  title: string;
  description?: string; // รายละเอียดคำสั่งจากครูหรือโน้ตเพิ่มเติม
  assigneeName?: string;
  assigneeType: 'all' | 'custom'; // งานของทุกคนในห้อง หรือ งานกลุ่มย่อย
  assignees?: string[]; // รายชื่อผู้รับผิดชอบ
  dueDate: string;
  dueTime?: string;
  priority: TaskPriority;
  completed: boolean; // สถานะเสร็จสิ้นส่วนตัวหรือของงาน
  completedBy?: string[]; // รายชื่อสมาชิกที่ทำเสร็จแล้ว
  createdAt: string;
}

export interface GroupMessage {
  id: string;
  senderName: string;
  senderRole?: string;
  message: string;
  timestamp: string;
  isPinned?: boolean;
}

export interface Group {
  id: string;
  name: string;
  icon: string; // Emoji avatar เช่น 🎒, ⚡, 🧪, 📚, 🚀, 💡
  themeGradient: string; // CSS gradient class สำหรับปกกลุ่ม
  accentColor: string; // Hex color สำหรับปุ่มและไฮไลต์
  description: string;
  inviteCode: string;
  announcement?: string; // ข้อความปักหมุดของห้อง
  members: GroupMember[];
  assignments: GroupAssignment[];
  messages?: GroupMessage[];
  recentActivity: string;
  createdAt: string;
}

export interface StudyWorkComment {
  id: string;
  authorName: string;
  authorGrade: string;
  authorAvatar?: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface StudyWork {
  id: string;
  userId?: string;
  title: string;
  authorName: string;
  authorGrade: string;
  authorAvatar?: string;
  subject: SubjectCategory;
  summary: string;
  notesHandwriting: string; // Text rendered with Caveat font (optional when photos are attached)
  images?: string[]; // Uploaded photos of student work / handwritten notes
  visibility?: 'public' | 'group'; // 'public' = ทั้งหมด, 'group' = เฉพาะเพื่อนในกลุ่ม
  groupId?: string;
  groupName?: string;
  explanation: string;
  helpfulCount: number;
  questionsCount: number;
  isSaved?: boolean;
  userVotedHelpful?: boolean;
  tags: string[];
  comments: StudyWorkComment[];
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  category: 'streak' | 'tasks' | 'study_space' | 'groups';
  rewardXP: number;
  unlockedAt?: string;
}

export interface UserStats {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  streakDays: number;
  completedTasksCount: number;
  pendingTasksCount: number;
  dueTodayCount: number;
  weeklyCompleted: number;
  weeklyTotal: number;
  weeklyHistory: { day: string; count: number; max: number }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'deadline' | 'group' | 'study_space' | 'achievement' | 'system';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  nickname: string;
  email: string;
  school: string;
  grade: string; // e.g. "ม.3/2"
  avatar: string;
  bio: string;
  learningGoal: string;
  joinedDate: string;
}

export interface UserSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  deadlineAlerts: boolean;
  studySpaceUpdates: boolean;
  streakReminders: boolean;
  theme: 'light' | 'paper' | 'dark';
  compactMode: boolean;
  privacyShowProfile: boolean;
  privacyShowStreak: boolean;
}
