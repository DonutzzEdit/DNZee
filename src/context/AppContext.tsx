import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
} from '../types';
import {
  INITIAL_USER_PROFILE,
  DEMO_USER_PROFILE,
  CLEAN_USER_STATS,
  INITIAL_USER_SETTINGS,
} from '../data/mock/user';
import { CLEAN_TASKS } from '../data/mock/tasks';
import { CLEAN_GROUPS } from '../data/mock/groups';
import { CLEAN_STUDY_WORKS } from '../data/mock/studySpace';
import { CLEAN_NOTIFICATIONS } from '../data/mock/notifications';
import { INITIAL_ACHIEVEMENTS } from '../data/mock/achievements';
import { db } from '../services/db';
import { cloudDb } from '../services/cloudDb';
import { isSupabaseConfigured } from '../services/supabase';

interface AppContextType {
  // Authentication & Demo mode
  isLoggedIn: boolean;
  isDemoLoggedIn: boolean;
  isDemoMode: boolean;
  isCloudConnected: boolean;
  isLoadingData: boolean;
  loginDemo: () => void;
  registerUser: (
    name: string,
    email: string,
    nickname?: string,
    school?: string,
    grade?: string,
    password?: string,
    avatar?: string
  ) => Promise<{ success: boolean; message?: string }>;
  loginUser: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  logoutDemo: () => void;
  refreshCloudData: () => Promise<void>;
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
  joinGroupByCode: (code: string) => Promise<{ success: boolean; message: string }>;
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
  const isCloudConnected = isSupabaseConfigured;

  const [activeUserId, setActiveUserId] = useState<string>(() => db.getActiveUserId());
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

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
    if (isSupabaseConfigured && !db.isDemoSession()) return CLEAN_TASKS;
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserTasks(uid);
  });

  const [groups, setGroups] = useState<Group[]>(() => {
    if (isSupabaseConfigured && !db.isDemoSession()) return CLEAN_GROUPS;
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserGroups(uid);
  });

  const [studyWorks, setStudyWorks] = useState<StudyWork[]>(() => {
    if (isSupabaseConfigured) return CLEAN_STUDY_WORKS;
    return db.getStudyWorks();
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    if (isSupabaseConfigured && !db.isDemoSession()) return CLEAN_NOTIFICATIONS;
    const uid = db.getActiveUserId() || (db.isDemoSession() ? 'user-demo' : 'guest');
    return db.getUserNotifications(uid);
  });

  const [achievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSubjectFilter, setActiveSubjectFilter] = useState<string>('ทั้งหมด');

  const useCloud = isSupabaseConfigured && !isDemoMode && Boolean(activeUserId);

  // Load all user + shared data from Supabase
  const loadCloudDataForUser = useCallback(async (uid: string) => {
    if (!isSupabaseConfigured || !uid || uid === 'user-demo') return;
    setIsLoadingData(true);
    try {
      const [userRes, cloudTasks, cloudGroups, cloudWorks, cloudNotifs, cloudSettings] =
        await Promise.all([
          cloudDb.getUserById(uid),
          cloudDb.getTasks(uid),
          cloudDb.getUserGroups(uid),
          cloudDb.getStudyWorks(uid),
          cloudDb.getNotifications(uid),
          cloudDb.getSettings(uid),
        ]);

      if (userRes) {
        setUserProfile(userRes.profile);
        setUserStats(userRes.stats);
      }
      setTasks(cloudTasks);
      setGroups(cloudGroups);
      setStudyWorks(cloudWorks);
      setNotifications(cloudNotifs.length > 0 ? cloudNotifs : CLEAN_NOTIFICATIONS);
      setUserSettings(cloudSettings);
    } catch (err) {
      console.error('Failed to load Supabase data:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  const refreshCloudData = useCallback(async () => {
    if (useCloud && activeUserId) {
      await loadCloudDataForUser(activeUserId);
    } else if (isSupabaseConfigured) {
      const cloudWorks = await cloudDb.getStudyWorks(activeUserId || undefined);
      setStudyWorks(cloudWorks);
    }
  }, [useCloud, activeUserId, loadCloudDataForUser]);

  // Initial hydration on mount / session restore
  useEffect(() => {
    if (isSupabaseConfigured && isLoggedIn && !isDemoMode && activeUserId) {
      void loadCloudDataForUser(activeUserId);
    } else if (isSupabaseConfigured && isLoggedIn && isDemoMode) {
      void cloudDb.getStudyWorks().then((works) => setStudyWorks(works));
    }
  }, [isLoggedIn, isDemoMode, activeUserId, loadCloudDataForUser]);

  // Local fallback sync (only used in Demo mode or when Supabase isn't configured)
  useEffect(() => {
    if (!useCloud && isLoggedIn) {
      const uid = activeUserId || 'user-demo';
      db.saveUserTasks(uid, tasks);
    }
  }, [tasks, activeUserId, useCloud, isLoggedIn]);

  useEffect(() => {
    if (!useCloud && isLoggedIn) {
      const uid = activeUserId || 'user-demo';
      db.saveUserGroups(uid, groups);
    }
  }, [groups, activeUserId, useCloud, isLoggedIn]);

  useEffect(() => {
    if (!useCloud && isLoggedIn) {
      const uid = activeUserId || 'user-demo';
      db.saveUserStats(uid, userStats);
    }
  }, [userStats, activeUserId, useCloud, isLoggedIn]);

  useEffect(() => {
    if (!useCloud && isLoggedIn) {
      const uid = activeUserId || 'user-demo';
      db.saveUserNotifications(uid, notifications);
    }
  }, [notifications, activeUserId, useCloud, isLoggedIn]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      db.saveStudyWorks(studyWorks);
    }
  }, [studyWorks]);

  // Recalculate task counts in stats whenever tasks change
  useEffect(() => {
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status !== 'completed').length;
    const todayStr = new Date().toISOString().split('T')[0];
    const dueToday = tasks.filter(
      (t) => t.status !== 'completed' && (t.dueTime?.includes('วันนี้') || t.dueDate === todayStr)
    ).length;

    setUserStats((prev) => ({
      ...prev,
      completedTasksCount: completed,
      pendingTasksCount: pending,
      dueTodayCount: dueToday,
      weeklyCompleted: completed,
      weeklyTotal: Math.max(tasks.length, 1),
    }));
  }, [tasks]);

  // -------------------------------------------------------------
  // Auth methods
  // -------------------------------------------------------------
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
    if (isSupabaseConfigured) {
      void cloudDb.getStudyWorks().then((works) => setStudyWorks(works));
    }
  };

  const registerUser = async (
    name: string,
    email: string,
    nickname?: string,
    school?: string,
    grade?: string,
    password?: string,
    avatar?: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (isSupabaseConfigured) {
      const res = await cloudDb.registerUser({
        fullName: name,
        nickname: nickname || '',
        email,
        password: password || '12345678',
        school: school || '',
        grade: grade || '',
        avatar: avatar || '',
      });
      if (res.success && res.profile) {
        db.setActiveSession(res.profile.id, false);
        setIsLoggedIn(true);
        setIsDemoMode(false);
        setActiveUserId(res.profile.id);
        setUserProfile(res.profile);
        setUserStats(res.stats || CLEAN_USER_STATS);
        setTasks(CLEAN_TASKS);
        setGroups(CLEAN_GROUPS);
        setNotifications(CLEAN_NOTIFICATIONS);
        const cloudWorks = await cloudDb.getStudyWorks(res.profile.id);
        setStudyWorks(cloudWorks);
        return { success: true };
      }
      return { success: false, message: res.message };
    }

    const res = db.registerUser(
      name,
      nickname || '',
      email,
      password || '12345678',
      school || '',
      grade || ''
    );
    if (res.success && res.user) {
      const profileWithAvatar = avatar ? { ...res.user.profile, avatar } : res.user.profile;
      if (avatar) db.updateActiveUserProfile({ avatar });
      setIsLoggedIn(true);
      setIsDemoMode(false);
      setActiveUserId(res.user.id);
      setUserProfile(profileWithAvatar);
      setTasks(CLEAN_TASKS);
      setGroups(CLEAN_GROUPS);
      setUserStats(CLEAN_USER_STATS);
      setNotifications(CLEAN_NOTIFICATIONS);
      return { success: true };
    }
    return { success: false, message: res.message };
  };

  const loginUser = async (
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (isSupabaseConfigured) {
      const res = await cloudDb.loginUser(email, password);
      if (res.success && res.profile) {
        db.setActiveSession(res.profile.id, false);
        setIsLoggedIn(true);
        setIsDemoMode(false);
        setActiveUserId(res.profile.id);
        setUserProfile(res.profile);
        setUserStats(res.stats || CLEAN_USER_STATS);
        await loadCloudDataForUser(res.profile.id);
        return { success: true };
      }
      return { success: false, message: res.message };
    }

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
    setStudyWorks([]);
    setUserStats(CLEAN_USER_STATS);
    setNotifications(CLEAN_NOTIFICATIONS);
  };

  const exportDatabase = () => db.exportDatabase();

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
    setUserProfile((prev) => {
      const next = { ...prev, ...updates };
      if (useCloud && activeUserId) {
        void cloudDb.updateUserProfile(activeUserId, updates);
      } else {
        db.updateActiveUserProfile(updates);
      }
      return next;
    });
  };

  const updateSettings = (updates: Partial<UserSettings>) => {
    setUserSettings((prev) => {
      const next = { ...prev, ...updates };
      if (useCloud && activeUserId) {
        void cloudDb.updateSettings(activeUserId, next);
      } else {
        const uid = activeUserId || 'user-demo';
        db.saveUserSettings(uid, next);
      }
      return next;
    });
  };

  // -------------------------------------------------------------
  // Task methods
  // -------------------------------------------------------------
  const addXP = (amount: number) => {
    setUserStats((prev) => {
      const nextXP = prev.currentXP + amount;
      const nextLevel = Math.max(1, Math.floor(nextXP / 500) + 1);
      if (useCloud && activeUserId) {
        void cloudDb.updateUserXP(activeUserId, nextXP, nextLevel);
      }
      return {
        ...prev,
        currentXP: nextXP,
        level: nextLevel,
        nextLevelXP: nextLevel * 500,
      };
    });
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    if (useCloud && activeUserId) {
      void cloudDb.addTask(activeUserId, newTask);
    }
    addXP(20);
  };

  const toggleTaskStatus = (id: string) => {
    let nextStatus: Task['status'] = 'completed';
    let completedAt: string | undefined;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const isNowCompleted = t.status !== 'completed';
          nextStatus = isNowCompleted ? 'completed' : 'todo';
          completedAt = isNowCompleted ? new Date().toISOString() : undefined;
          return {
            ...t,
            status: nextStatus,
            completedAt,
          };
        }
        return t;
      })
    );

    if (useCloud) {
      void cloudDb.updateTask(id, { status: nextStatus, completedAt });
    }
    addXP(50);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    if (useCloud) {
      void cloudDb.updateTask(id, updates);
    }
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (useCloud) {
      void cloudDb.deleteTask(id);
    }
  };

  // -------------------------------------------------------------
  // Group methods (Cloud-synced with Supabase!)
  // -------------------------------------------------------------
  const createGroup = (
    name: string,
    description: string,
    icon: string = '🎒',
    themeGradient: string = 'from-indigo-600 via-indigo-700 to-purple-800',
    announcement: string = ''
  ) => {
    const newGroup: Group = {
      id: `grp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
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
          name: `${userProfile.name || userProfile.nickname || 'ฉัน'}`,
          role: 'leader',
          avatar: userProfile.avatar || '',
          tasksCompleted: 0,
          isOnline: true,
        },
      ],
      assignments: [],
      messages: [],
    };
    setGroups((prev) => [newGroup, ...prev]);

    if (useCloud && activeUserId) {
      void cloudDb.createGroup(activeUserId, newGroup);
    }
  };

  const joinGroupByCode = async (code: string): Promise<{ success: boolean; message: string }> => {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, message: 'กรุณากรอกรหัสเชิญกลุ่ม' };
    }

    if (useCloud && activeUserId) {
      const res = await cloudDb.joinGroupByCode(activeUserId, cleanCode);
      if (res.success) {
        const updatedGroups = await cloudDb.getUserGroups(activeUserId);
        setGroups(updatedGroups);
      }
      return { success: res.success, message: res.message };
    }

    if (isDemoMode) {
      return {
        success: false,
        message: 'โหมดทดลองใช้งาน (Demo) ไม่สามารถเข้าร่วมกลุ่มของเพื่อนได้ กรุณาสมัครสมาชิกหรือเข้าสู่ระบบด้วยบัญชีจริง',
      };
    }

    const existing = groups.find((g) => g.inviteCode.toUpperCase() === cleanCode);
    if (!existing) {
      return { success: false, message: 'ไม่พบกลุ่มที่มีรหัสเชิญนี้ กรุณาตรวจสอบอีกครั้ง' };
    }
    const myId = userProfile.id || 'me';
    if (existing.members.some((m) => m.id === myId)) {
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
                name: userProfile.name || userProfile.nickname || 'ฉัน',
                role: 'member',
                avatar: userProfile.avatar || '',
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
      id: `ga_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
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

    if (useCloud && activeUserId) {
      void cloudDb.addGroupAssignment(groupId, activeUserId, newAssignment);
    }

    // Also auto-add to personal tasks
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
    const myId = userProfile.id || 'me';
    let nextCompletedBy: string[] = [];
    let nextCompleted = false;

    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          const updatedAssignments = g.assignments.map((a) => {
            if (a.id === assignmentId) {
              const completedBy = a.completedBy || [];
              const isDone = completedBy.includes(myId);
              nextCompletedBy = isDone
                ? completedBy.filter((id) => id !== myId)
                : [...completedBy, myId];
              nextCompleted = !isDone;
              return {
                ...a,
                completed: nextCompleted,
                completedBy: nextCompletedBy,
              };
            }
            return a;
          });
          return { ...g, assignments: updatedAssignments };
        }
        return g;
      })
    );

    if (useCloud) {
      void cloudDb.toggleGroupAssignment(assignmentId, nextCompletedBy, nextCompleted);
    }
  };

  const postGroupMessage = (groupId: string, messageText: string) => {
    if (!messageText.trim()) return;
    const newMsg: GroupMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      senderName: userProfile.name || userProfile.nickname || 'ฉัน',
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

    if (useCloud && activeUserId) {
      void cloudDb.postGroupMessage(groupId, activeUserId, newMsg);
    }
  };

  // -------------------------------------------------------------
  // Study Space methods (Cloud-synced with visibility!)
  // -------------------------------------------------------------
  const addStudyWork = (
    workData: Omit<StudyWork, 'id' | 'createdAt' | 'helpfulCount' | 'questionsCount' | 'comments'>
  ) => {
    const newWork: StudyWork = {
      ...workData,
      id: `sw_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: activeUserId || undefined,
      authorAvatar: userProfile.avatar || workData.authorAvatar || '',
      visibility: workData.visibility || 'public',
      helpfulCount: 0,
      questionsCount: 0,
      comments: [],
      createdAt: new Date().toISOString(),
    };
    setStudyWorks((prev) => [newWork, ...prev]);

    if (isSupabaseConfigured) {
      void cloudDb.addStudyWork(useCloud ? activeUserId : undefined, newWork);
    }
    addXP(100);
  };

  const toggleSaveWork = (workId: string) => {
    let nextSaved = false;
    setStudyWorks((prev) =>
      prev.map((w) => {
        if (w.id === workId) {
          nextSaved = !w.isSaved;
          return { ...w, isSaved: nextSaved };
        }
        return w;
      })
    );

    if (useCloud && activeUserId) {
      void cloudDb.upsertStudyInteraction(activeUserId, workId, { isSaved: nextSaved });
    }
  };

  const voteHelpful = (workId: string) => {
    let nextVoted = false;
    let nextCount = 0;

    setStudyWorks((prev) =>
      prev.map((w) => {
        if (w.id === workId) {
          const isVoted = !!w.userVotedHelpful;
          nextVoted = !isVoted;
          nextCount = isVoted ? Math.max(0, w.helpfulCount - 1) : w.helpfulCount + 1;
          return {
            ...w,
            userVotedHelpful: nextVoted,
            helpfulCount: nextCount,
          };
        }
        return w;
      })
    );

    if (useCloud && activeUserId) {
      void cloudDb.upsertStudyInteraction(
        activeUserId,
        workId,
        { votedHelpful: nextVoted },
        nextCount
      );
    }
  };

  const addComment = (workId: string, content: string) => {
    if (!content.trim()) return;
    const newComment = {
      id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      authorName: userProfile.name || userProfile.nickname || 'เพื่อนนักเรียน',
      authorGrade: userProfile.grade || 'นักเรียน',
      content: content.trim(),
      createdAt: 'เมื่อสักครู่',
      likes: 0,
    };

    let nextCount = 1;
    setStudyWorks((prev) =>
      prev.map((w) => {
        if (w.id === workId) {
          nextCount = w.questionsCount + 1;
          return {
            ...w,
            questionsCount: nextCount,
            comments: [...w.comments, newComment],
          };
        }
        return w;
      })
    );

    if (isSupabaseConfigured) {
      void cloudDb.addStudyComment(
        useCloud ? activeUserId : undefined,
        workId,
        newComment,
        nextCount
      );
    }
  };

  // -------------------------------------------------------------
  // Notifications
  // -------------------------------------------------------------
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (useCloud) {
      void cloudDb.markNotificationRead(id);
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (useCloud && activeUserId) {
      void cloudDb.markAllNotificationsRead(activeUserId);
    }
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        isDemoLoggedIn,
        isDemoMode,
        isCloudConnected,
        isLoadingData,
        loginDemo,
        registerUser,
        loginUser,
        logout,
        logoutDemo,
        refreshCloudData,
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
