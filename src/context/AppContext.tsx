import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Task,
  Group,
  GroupAssignment,
  GroupMessage,
  StudyWork,
  UserProfile,
  UserStats,
  UserSettings,
  NotificationItem,
  Achievement,
  SubjectCategory,
} from '../types';
import {
  INITIAL_USER_PROFILE,
  DEMO_USER_PROFILE,
  CLEAN_USER_STATS,
  INITIAL_USER_SETTINGS,
} from '../data/mock/user';
import { INITIAL_TASKS, CLEAN_TASKS } from '../data/mock/tasks';
import { INITIAL_GROUPS, CLEAN_GROUPS } from '../data/mock/groups';
import { INITIAL_STUDY_WORKS, CLEAN_STUDY_WORKS } from '../data/mock/studySpace';
import { INITIAL_NOTIFICATIONS, CLEAN_NOTIFICATIONS } from '../data/mock/notifications';
import { INITIAL_ACHIEVEMENTS } from '../data/mock/achievements';
import { db } from '../services/db';

interface AppContextType {
  // Authentication & Demo mode
  isLoggedIn: boolean;
  isDemoLoggedIn: boolean; // Alias for backward compatibility
  isDemoMode: boolean;
  loginDemo: () => void;
  registerUser: (
    name: string,
    email: string,
    nickname?: string,
    school?: string,
    grade?: string,
    password?: string
  ) => { success: boolean; message?: string };
  loginUser: (email: string, password?: string) => { success: boolean; message?: string };
  logout: () => void;
  logoutDemo: () => void;
  resetToCleanProductionData: () => void;
  exportDatabase: () => string;
  importDatabase: (json: string) => boolean;

  // User & Stats
  userProfile: UserProfile;
  userStats: UserStats;
  userSettings: UserSettings;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateSettings: (updates: Partial<UserSettings>) => void;

  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  toggleTaskStatus: (id: string) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Groups
  groups: Group[];
  createGroup: (
    name: string,
    description: string,
    icon?: string,
    themeGradient?: string,
    announcement?: string
  ) => void;
  joinGroupByCode: (code: string) => { success: boolean; message: string };
  addGroupAssignment: (
    groupId: string,
    assignment: Omit<GroupAssignment, 'id' | 'completed' | 'completedBy' | 'createdAt'>
  ) => void;
  toggleGroupAssignment: (groupId: string, assignmentId: string) => void;
  postGroupMessage: (groupId: string, messageText: string) => void;

  // Study Space
  studyWorks: StudyWork[];
  addStudyWork: (
    work: Omit<StudyWork, 'id' | 'createdAt' | 'helpfulCount' | 'questionsCount' | 'comments'>
  ) => void;
  toggleSaveWork: (workId: string) => void;
  voteHelpful: (workId: string) => void;
  addComment: (workId: string, content: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotifCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Achievements
  achievements: Achievement[];

  // Global UI State
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeSubjectFilter: string;
  setActiveSubjectFilter: (subject: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => db.isSessionLoggedIn());
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => db.isDemoSession());
  const isDemoLoggedIn = isLoggedIn;

  const [activeUserId, setActiveUserId] = useState<string>(() => db.getActiveUserId());

  const [userProfile, setUserProfile] = useState<UserProfile>(() => db.getActiveUserProfile());
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserStats(uid);
  });
  const [userSettings, setUserSettings] = useState<UserSettings>(() => {
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserSettings(uid);
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserTasks(uid);
  });

  const [groups, setGroups] = useState<Group[]>(() => {
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserGroups(uid);
  });

  const [studyWorks, setStudyWorks] = useState<StudyWork[]>(() => db.getStudyWorks());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserNotifications(uid);
  });
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSubjectFilter, setActiveSubjectFilter] = useState<string>('ทั้งหมด');

  // Sync tasks to DB
  useEffect(() => {
    const uid = activeUserId || (isDemoMode ? 'user-demo' : 'guest');
    if (isLoggedIn) {
      db.saveUserTasks(uid, tasks);
    }
  }, [tasks, activeUserId, isDemoMode, isLoggedIn]);

  // Sync groups to DB
  useEffect(() => {
    const uid = activeUserId || (isDemoMode ? 'user-demo' : 'guest');
    if (isLoggedIn) {
      db.saveUserGroups(uid, groups);
    }
  }, [groups, activeUserId, isDemoMode, isLoggedIn]);

  // Sync stats to DB
  useEffect(() => {
    const uid = activeUserId || (isDemoMode ? 'user-demo' : 'guest');
    if (isLoggedIn) {
      db.saveUserStats(uid, userStats);
    }
  }, [userStats, activeUserId, isDemoMode, isLoggedIn]);

  // Sync notifications to DB
  useEffect(() => {
    const uid = activeUserId || (isDemoMode ? 'user-demo' : 'guest');
    if (isLoggedIn) {
      db.saveUserNotifications(uid, notifications);
    }
  }, [notifications, activeUserId, isDemoMode, isLoggedIn]);

  // Sync studyWorks to DB
  useEffect(() => {
    db.saveStudyWorks(studyWorks);
  }, [studyWorks]);

  // Recalculate stats when tasks change
  useEffect(() => {
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status !== 'completed').length;
    const dueToday = tasks.filter(
      (t) => t.status !== 'completed' && (t.dueTime?.includes('วันนี้') || t.dueDate === '2026-11-18')
    ).length;

    setUserStats((prev) => ({
      ...prev,
      completedTasksCount: completed,
      pendingTasksCount: pending,
      dueTodayCount: dueToday,
      weeklyCompleted: Math.min(Math.max(prev.weeklyTotal, 1), completed),
    }));
  }, [tasks]);

  const loginDemo = () => {
    db.loginDemo();
    setIsLoggedIn(true);
    setIsDemoMode(true);
    setActiveUserId('user-demo');
    const demoProf = db.getActiveUserProfile();
    setUserProfile(demoProf);
    setTasks(db.getUserTasks('user-demo'));
    setGroups(db.getUserGroups('user-demo'));
    setUserStats(db.getUserStats('user-demo'));
    setNotifications(db.getUserNotifications('user-demo'));
  };

  const registerUser = (
    name: string,
    email: string,
    nickname?: string,
    school?: string,
    grade?: string,
    password?: string
  ) => {
    const res = db.registerUser(name, nickname || '', email, password || '12345678', school || '', grade || '');
    if (res.success && res.user) {
      setIsLoggedIn(true);
      setIsDemoMode(false);
      setActiveUserId(res.user.id);
      setUserProfile(res.user.profile);
      setTasks(CLEAN_TASKS);
      setGroups(CLEAN_GROUPS);
      setUserStats(CLEAN_USER_STATS);
      setNotifications(CLEAN_NOTIFICATIONS);
      return { success: true };
    }
    return { success: false, message: res.message };
  };

  const loginUser = (email: string, password?: string) => {
    const res = db.loginUser(email, password);
    if (res.success && res.user) {
      setIsLoggedIn(true);
      setIsDemoMode(false);
      setActiveUserId(res.user.id);
      setUserProfile(res.user.profile);
      setTasks(db.getUserTasks(res.user.id));
      setGroups(db.getUserGroups(res.user.id));
      setUserStats(db.getUserStats(res.user.id));
      setNotifications(db.getUserNotifications(res.user.id));
      return { success: true };
    }
    return { success: false, message: res.message };
  };

  const logout = () => {
    db.logout();
    setIsLoggedIn(false);
    setIsDemoMode(false);
    setActiveUserId('');
    setUserProfile(INITIAL_USER_PROFILE);
    setTasks(CLEAN_TASKS);
    setGroups(CLEAN_GROUPS);
    setUserStats(CLEAN_USER_STATS);
    setNotifications(CLEAN_NOTIFICATIONS);
  };

  const logoutDemo = logout;

  const resetToCleanProductionData = () => {
    db.resetToCleanProductionState();
    setTasks([]);
    setGroups([]);
    setUserStats(CLEAN_USER_STATS);
    setNotifications(CLEAN_NOTIFICATIONS);
  };

  const exportDatabase = () => {
    return db.exportDatabase();
  };

  const importDatabase = (json: string) => {
    const success = db.importDatabase(json);
    if (success) {
      const activeId = db.getActiveUserId();
      if (activeId) {
        setUserProfile(db.getActiveUserProfile());
        setTasks(db.getUserTasks(activeId));
        setGroups(db.getUserGroups(activeId));
        setUserStats(db.getUserStats(activeId));
      }
    }
    return success;
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    const next = db.updateActiveUserProfile(updates);
    setUserProfile(next);
  };

  const updateSettings = (updates: Partial<UserSettings>) => {
    setUserSettings((prev) => {
      const next = { ...prev, ...updates };
      const uid = activeUserId || (isDemoMode ? 'user-demo' : 'guest');
      db.saveUserSettings(uid, next);
      return next;
    });
  };

  // Task methods
  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);

    // Give XP bonus for organizing a task!
    setUserStats((prev) => ({
      ...prev,
      currentXP: prev.currentXP + 20,
    }));
  };

  const toggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const isNowCompleted = t.status !== 'completed';
          return {
            ...t,
            status: isNowCompleted ? 'completed' : 'todo',
            completedAt: isNowCompleted ? new Date().toISOString() : undefined,
          };
        }
        return t;
      })
    );

    // Give XP on completion
    setUserStats((prev) => ({
      ...prev,
      currentXP: prev.currentXP + 50,
    }));
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Group methods
  const createGroup = (
    name: string,
    description: string,
    icon: string = '🎒',
    themeGradient: string = 'from-indigo-600 via-indigo-700 to-purple-800',
    announcement: string = ''
  ) => {
    const newGroup: Group = {
      id: `g-${Date.now()}`,
      name,
      icon,
      themeGradient,
      accentColor: '#4F46E5',
      description,
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      announcement: announcement || `ยินดีต้อนรับสู่ ${name}! เพิ่มการบ้านทุกวิชาได้ที่นี่`,
      createdAt: new Date().toISOString().split('T')[0],
      recentActivity: 'สร้างกลุ่มห้องใหม่เรียบร้อยแล้ว',
      members: [
        {
          id: userProfile.id || 'me',
          name: `${userProfile.name || 'ฉัน'}`,
          role: 'leader',
          tasksCompleted: 0,
          isOnline: true,
        },
      ],
      assignments: [],
      messages: [],
    };
    setGroups((prev) => [newGroup, ...prev]);
  };

  const joinGroupByCode = (code: string): { success: boolean; message: string } => {
    const cleanCode = code.trim().toUpperCase();
    const existing = groups.find((g) => g.inviteCode.toUpperCase() === cleanCode);
    if (!existing) {
      return { success: false, message: 'ไม่พบกลุ่มที่มีรหัสเชิญนี้ กรุณาตรวจสอบอีกครั้ง' };
    }
    const myId = userProfile.id || 'me';
    const alreadyMember = existing.members.some((m) => m.id === myId);
    if (alreadyMember) {
      return { success: false, message: 'คุณเป็นสมาชิกของกลุ่มนี้อยู่แล้ว' };
    }

    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === existing.id) {
          return {
            ...g,
            members: [
              ...g.members,
              {
                id: myId,
                name: `${userProfile.name || 'ฉัน'}`,
                role: 'member',
                tasksCompleted: 0,
                isOnline: true,
              },
            ],
            recentActivity: `${userProfile.name || 'สมาชิกใหม่'} เข้าร่วมกลุ่ม`,
          };
        }
        return g;
      })
    );
    return { success: true, message: `เข้าร่วมกลุ่ม "${existing.name}" เรียบร้อยแล้ว!` };
  };

  const addGroupAssignment = (
    groupId: string,
    assignmentData: Omit<GroupAssignment, 'id' | 'completed' | 'completedBy' | 'createdAt'>
  ) => {
    const newAssignment: GroupAssignment = {
      ...assignmentData,
      id: `ga-${Date.now()}`,
      completed: false,
      completedBy: [],
      createdAt: new Date().toISOString(),
    };

    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            assignments: [newAssignment, ...g.assignments],
            recentActivity: `มีการสั่งงานใหม่: ${assignmentData.subject} — ${assignmentData.title}`,
          };
        }
        return g;
      })
    );

    // Also auto-add to personal tasks so student can track it on their Dashboard & Tasks!
    addTask({
      title: `${assignmentData.title}`,
      subject: assignmentData.subject,
      priority: assignmentData.priority,
      dueDate: assignmentData.dueDate,
      dueTime: assignmentData.dueTime || assignmentData.dueDate,
      description: assignmentData.description,
      status: 'todo',
      isGroupTask: true,
      groupName: groups.find((g) => g.id === groupId)?.name,
      colorDot:
        assignmentData.subject === 'คณิตศาสตร์'
          ? '#4F46E5'
          : assignmentData.subject === 'วิทยาศาสตร์'
          ? '#16A34A'
          : assignmentData.subject === 'ภาษาอังกฤษ'
          ? '#0EA5E9'
          : assignmentData.subject === 'สังคมศึกษา'
          ? '#F59E0B'
          : '#EC4899',
    });
  };

  const toggleGroupAssignment = (groupId: string, assignmentId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          const updatedAssignments = g.assignments.map((a) => {
            if (a.id === assignmentId) {
              const myId = userProfile.id || 'me';
              const completedBy = a.completedBy || [];
              const isDone = completedBy.includes(myId);
              const nextCompletedBy = isDone
                ? completedBy.filter((id) => id !== myId)
                : [...completedBy, myId];
              return {
                ...a,
                completed: !isDone,
                completedBy: nextCompletedBy,
              };
            }
            return a;
          });
          return {
            ...g,
            assignments: updatedAssignments,
          };
        }
        return g;
      })
    );
  };

  const postGroupMessage = (groupId: string, messageText: string) => {
    if (!messageText.trim()) return;
    const newMsg: GroupMessage = {
      id: `msg-${Date.now()}`,
      senderName: userProfile.name || 'ฉัน',
      message: messageText.trim(),
      timestamp: 'เมื่อสักครู่',
    };

    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            messages: [...(g.messages || []), newMsg],
          };
        }
        return g;
      })
    );
  };

  // Study Space methods
  const addStudyWork = (
    workData: Omit<StudyWork, 'id' | 'createdAt' | 'helpfulCount' | 'questionsCount' | 'comments'>
  ) => {
    const newWork: StudyWork = {
      ...workData,
      id: `sw-${Date.now()}`,
      helpfulCount: 0,
      questionsCount: 0,
      comments: [],
      createdAt: new Date().toISOString(),
    };
    setStudyWorks((prev) => [newWork, ...prev]);

    // Give XP bonus for sharing!
    setUserStats((prev) => ({
      ...prev,
      currentXP: prev.currentXP + 100,
    }));
  };

  const toggleSaveWork = (workId: string) => {
    setStudyWorks((prev) =>
      prev.map((w) => (w.id === workId ? { ...w, isSaved: !w.isSaved } : w))
    );
  };

  const voteHelpful = (workId: string) => {
    setStudyWorks((prev) =>
      prev.map((w) => {
        if (w.id === workId) {
          const isVoted = !!w.userVotedHelpful;
          return {
            ...w,
            userVotedHelpful: !isVoted,
            helpfulCount: isVoted ? w.helpfulCount - 1 : w.helpfulCount + 1,
          };
        }
        return w;
      })
    );
  };

  const addComment = (workId: string, content: string) => {
    if (!content.trim()) return;
    const newComment = {
      id: `c-${Date.now()}`,
      authorName: userProfile.name || 'เพื่อนนักเรียน',
      authorGrade: userProfile.grade || 'ม.3',
      content: content.trim(),
      createdAt: 'เมื่อสักครู่',
      likes: 0,
    };
    setStudyWorks((prev) =>
      prev.map((w) => {
        if (w.id === workId) {
          return {
            ...w,
            questionsCount: w.questionsCount + 1,
            comments: [...w.comments, newComment],
          };
        }
        return w;
      })
    );
  };

  // Notifications
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        isDemoLoggedIn,
        isDemoMode,
        loginDemo,
        registerUser,
        loginUser,
        logout,
        logoutDemo,
        resetToCleanProductionData,
        exportDatabase,
        importDatabase,
        userProfile,
        userStats,
        userSettings,
        updateProfile,
        updateSettings,
        tasks,
        addTask,
        toggleTaskStatus,
        updateTask,
        deleteTask,
        groups,
        createGroup,
        joinGroupByCode,
        addGroupAssignment,
        toggleGroupAssignment,
        postGroupMessage,
        studyWorks,
        addStudyWork,
        toggleSaveWork,
        voteHelpful,
        addComment,
        notifications,
        unreadNotifCount,
        markNotificationRead,
        markAllNotificationsRead,
        achievements,
        searchQuery,
        setSearchQuery,
        activeSubjectFilter,
        setActiveSubjectFilter,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
