import { UserProfile, UserStats, UserSettings } from '../../types';

export const INITIAL_USER_PROFILE: UserProfile = {
  id: '',
  name: '',
  nickname: '',
  email: '',
  school: '',
  grade: '',
  avatar: '',
  bio: '',
  learningGoal: '',
  joinedDate: 'พฤศจิกายน 2026',
};

// Preset for instant 1-click Demo mode: starts empty so user can set their own name/grade!
export const DEMO_USER_PROFILE: UserProfile = {
  id: 'user-demo',
  name: '',
  nickname: '',
  email: 'demo@dnzee.app',
  school: '',
  grade: '',
  avatar: '',
  bio: '',
  learningGoal: '',
  joinedDate: 'พฤศจิกายน 2026',
};

// Clean stats for real users
export const CLEAN_USER_STATS: UserStats = {
  level: 1,
  currentXP: 0,
  nextLevelXP: 500,
  streakDays: 1,
  completedTasksCount: 0,
  pendingTasksCount: 0,
  dueTodayCount: 0,
  weeklyCompleted: 0,
  weeklyTotal: 0,
  weeklyHistory: [
    { day: 'จ.', count: 0, max: 3 },
    { day: 'อ.', count: 0, max: 3 },
    { day: 'พ.', count: 0, max: 3 },
    { day: 'พฤ.', count: 0, max: 3 },
    { day: 'ศ.', count: 0, max: 3 },
    { day: 'ส.', count: 0, max: 3 },
    { day: 'อา.', count: 0, max: 3 },
  ],
};

export const INITIAL_USER_STATS: UserStats = {
  level: 5,
  currentXP: 1450,
  nextLevelXP: 2000,
  streakDays: 9,
  completedTasksCount: 12,
  pendingTasksCount: 6,
  dueTodayCount: 2,
  weeklyCompleted: 7,
  weeklyTotal: 12,
  weeklyHistory: [
    { day: 'จ.', count: 2, max: 3 },
    { day: 'อ.', count: 3, max: 3 },
    { day: 'พ.', count: 2, max: 3 },
    { day: 'พฤ.', count: 3, max: 3 },
    { day: 'ศ.', count: 1, max: 3 },
    { day: 'ส.', count: 0, max: 3 },
    { day: 'อา.', count: 0, max: 3 },
  ],
};

export const INITIAL_USER_SETTINGS: UserSettings = {
  emailNotifications: true,
  pushNotifications: true,
  deadlineAlerts: true,
  studySpaceUpdates: true,
  streakReminders: true,
  theme: 'light',
  compactMode: false,
  privacyShowProfile: true,
  privacyShowStreak: true,
};
