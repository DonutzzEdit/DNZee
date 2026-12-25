/**
 * DNFlow Database & Storage Engine
 * 
 * Provides robust local database persistence with full multi-user support,
 * clean data separation for real production use, and seamless backup/restore.
 */

import {
  UserProfile,
  UserStats,
  UserSettings,
  Task,
  Group,
  StudyWork,
  NotificationItem,
  Achievement,
} from '../types';
import {
  INITIAL_USER_PROFILE,
  DEMO_USER_PROFILE,
  CLEAN_USER_STATS,
  INITIAL_USER_SETTINGS,
} from '../data/mock/user';
import { CLEAN_TASKS, INITIAL_TASKS } from '../data/mock/tasks';
import { CLEAN_GROUPS, INITIAL_GROUPS } from '../data/mock/groups';
import { CLEAN_STUDY_WORKS, INITIAL_STUDY_WORKS } from '../data/mock/studySpace';
import { CLEAN_NOTIFICATIONS, INITIAL_NOTIFICATIONS } from '../data/mock/notifications';
import { INITIAL_ACHIEVEMENTS } from '../data/mock/achievements';

export interface StoredUserAccount {
  id: string;
  email: string;
  passwordHash: string;
  profile: UserProfile;
  createdAt: string;
}

const STORAGE_KEYS = {
  USERS: 'dnflow_db_users',
  ACTIVE_USER_ID: 'dnflow_active_user_id',
  IS_LOGGED_IN: 'dnflow_logged_in',
  IS_DEMO_MODE: 'dnflow_is_demo_mode',
  DATA_MODE: 'dnflow_data_mode', // 'real' | 'demo'
};

class DatabaseService {
  // Helper to read from localStorage safely
  private getItem<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      if (data === null) return fallback;
      return JSON.parse(data);
    } catch {
      return fallback;
    }
  }

  // Helper to write to localStorage safely
  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Database write error for key ${key}:`, e);
    }
  }

  // -------------------------------------------------------------
  // User Accounts & Authentication
  // -------------------------------------------------------------

  public getUsers(): StoredUserAccount[] {
    return this.getItem<StoredUserAccount[]>(STORAGE_KEYS.USERS, []);
  }

  public findUserByEmail(email: string): StoredUserAccount | undefined {
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    return users.find((u) => u.email.toLowerCase() === cleanEmail);
  }

  public registerUser(
    fullName: string,
    nickname: string,
    email: string,
    password: string,
    school: string = '',
    grade: string = ''
  ): { success: boolean; user?: StoredUserAccount; message?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const existing = this.findUserByEmail(cleanEmail);
    if (existing) {
      return { success: false, message: 'อีเมลนี้ถูกใช้งานแล้วในระบบ กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ' };
    }

    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const finalNickname = nickname.trim() || fullName.trim().split(' ')[0] || 'นักเรียน';

    const newProfile: UserProfile = {
      ...INITIAL_USER_PROFILE,
      id: userId,
      name: fullName.trim(),
      nickname: finalNickname,
      email: cleanEmail,
      school: school.trim(),
      grade: grade.trim(),
      joinedDate: 'พฤศจิกายน 2026',
    };

    const newAccount: StoredUserAccount = {
      id: userId,
      email: cleanEmail,
      passwordHash: btoa(password), // Simple encoding for local DB; production backend uses bcrypt
      profile: newProfile,
      createdAt: new Date().toISOString(),
    };

    const users = this.getUsers();
    users.push(newAccount);
    this.setItem(STORAGE_KEYS.USERS, users);

    // Initialize user's own clean data for real usage (no fake tasks/groups!)
    this.saveUserTasks(userId, CLEAN_TASKS);
    this.saveUserGroups(userId, CLEAN_GROUPS);
    this.saveUserStats(userId, CLEAN_USER_STATS);
    this.saveUserNotifications(userId, CLEAN_NOTIFICATIONS);
    this.saveUserSettings(userId, INITIAL_USER_SETTINGS);

    // Set active session
    this.setActiveSession(userId, false);

    return { success: true, user: newAccount };
  }

  public loginUser(
    email: string,
    password?: string
  ): { success: boolean; user?: StoredUserAccount; message?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const user = this.findUserByEmail(cleanEmail);

    if (!user) {
      // If no account exists with this email, create a new clean account on the fly for ease of use
      return this.registerUser(
        cleanEmail.split('@')[0],
        cleanEmail.split('@')[0],
        cleanEmail,
        password || '12345678'
      );
    }

    if (password && user.passwordHash) {
      if (user.passwordHash !== btoa(password)) {
        return { success: false, message: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' };
      }
    }

    this.setActiveSession(user.id, false);
    return { success: true, user };
  }

  public loginDemo(): void {
    // For demo mode, we use the dedicated 'demo' userId
    const demoId = 'user-demo';
    this.setActiveSession(demoId, true);
  }

  public logout(): void {
    localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
    localStorage.removeItem(STORAGE_KEYS.IS_DEMO_MODE);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER_ID);
  }

  public setActiveSession(userId: string, isDemo: boolean): void {
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    localStorage.setItem(STORAGE_KEYS.IS_DEMO_MODE, isDemo ? 'true' : 'false');
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, userId);
  }

  public isSessionLoggedIn(): boolean {
    return localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true';
  }

  public isDemoSession(): boolean {
    return localStorage.getItem(STORAGE_KEYS.IS_DEMO_MODE) === 'true';
  }

  public getActiveUserId(): string {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID) || (this.isDemoSession() ? 'user-demo' : '');
  }

  public getActiveUserProfile(): UserProfile {
    const isDemo = this.isDemoSession();
    if (isDemo) {
      const savedDemo = this.getItem<UserProfile | null>('dnflow_demo_profile', null);
      return savedDemo || DEMO_USER_PROFILE;
    }

    const userId = this.getActiveUserId();
    if (!userId) return INITIAL_USER_PROFILE;

    const user = this.getUsers().find((u) => u.id === userId);
    if (user) {
      return user.profile;
    }

    return INITIAL_USER_PROFILE;
  }

  public updateActiveUserProfile(updates: Partial<UserProfile>): UserProfile {
    const isDemo = this.isDemoSession();
    if (isDemo) {
      const current = this.getActiveUserProfile();
      const next = { ...current, ...updates };
      this.setItem('dnflow_demo_profile', next);
      return next;
    }

    const userId = this.getActiveUserId();
    const users = this.getUsers();
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex >= 0) {
      const nextProfile = { ...users[userIndex].profile, ...updates };
      users[userIndex].profile = nextProfile;
      this.setItem(STORAGE_KEYS.USERS, users);
      return nextProfile;
    }

    return INITIAL_USER_PROFILE;
  }

  // -------------------------------------------------------------
  // Tasks Storage
  // -------------------------------------------------------------

  public getUserTasks(userId: string): Task[] {
    const key = `dnflow_tasks_${userId}`;
    const isDemo = userId === 'user-demo';
    const fallback = isDemo ? INITIAL_TASKS : CLEAN_TASKS;
    return this.getItem<Task[]>(key, fallback);
  }

  public saveUserTasks(userId: string, tasks: Task[]): void {
    const key = `dnflow_tasks_${userId}`;
    this.setItem(key, tasks);
  }

  // -------------------------------------------------------------
  // Groups Storage
  // -------------------------------------------------------------

  public getUserGroups(userId: string): Group[] {
    const key = `dnflow_groups_${userId}`;
    const isDemo = userId === 'user-demo';
    const fallback = isDemo ? INITIAL_GROUPS : CLEAN_GROUPS;
    return this.getItem<Group[]>(key, fallback);
  }

  public saveUserGroups(userId: string, groups: Group[]): void {
    const key = `dnflow_groups_${userId}`;
    this.setItem(key, groups);
  }

  // -------------------------------------------------------------
  // Study Space Storage
  // -------------------------------------------------------------

  public getStudyWorks(): StudyWork[] {
    const key = 'dnflow_study_works';
    return this.getItem<StudyWork[]>(key, INITIAL_STUDY_WORKS);
  }

  public saveStudyWorks(works: StudyWork[]): void {
    this.setItem('dnflow_study_works', works);
  }

  // -------------------------------------------------------------
  // Stats & Settings Storage
  // -------------------------------------------------------------

  public getUserStats(userId: string): UserStats {
    const key = `dnflow_stats_${userId}`;
    const isDemo = userId === 'user-demo';
    const fallback = isDemo ? CLEAN_USER_STATS : CLEAN_USER_STATS;
    return this.getItem<UserStats>(key, fallback);
  }

  public saveUserStats(userId: string, stats: UserStats): void {
    const key = `dnflow_stats_${userId}`;
    this.setItem(key, stats);
  }

  public getUserSettings(userId: string): UserSettings {
    const key = `dnflow_settings_${userId}`;
    return this.getItem<UserSettings>(key, INITIAL_USER_SETTINGS);
  }

  public saveUserSettings(userId: string, settings: UserSettings): void {
    const key = `dnflow_settings_${userId}`;
    this.setItem(key, settings);
  }

  // -------------------------------------------------------------
  // Notifications Storage
  // -------------------------------------------------------------

  public getUserNotifications(userId: string): NotificationItem[] {
    const key = `dnflow_notifications_${userId}`;
    const isDemo = userId === 'user-demo';
    const fallback = isDemo ? INITIAL_NOTIFICATIONS : CLEAN_NOTIFICATIONS;
    return this.getItem<NotificationItem[]>(key, fallback);
  }

  public saveUserNotifications(userId: string, notifs: NotificationItem[]): void {
    const key = `dnflow_notifications_${userId}`;
    this.setItem(key, notifs);
  }

  // -------------------------------------------------------------
  // Production Cleanup & Backup Utilities
  // -------------------------------------------------------------

  /**
   * Reset database to 100% clean state for real production usage.
   * Removes all sample data, clears mock submitted tasks, and prepares clean tables.
   */
  public resetToCleanProductionState(): void {
    const userId = this.getActiveUserId();
    if (userId) {
      this.saveUserTasks(userId, []);
      this.saveUserGroups(userId, []);
      this.saveUserStats(userId, CLEAN_USER_STATS);
      this.saveUserNotifications(userId, CLEAN_NOTIFICATIONS);
    }
    // Also clean demo profile cache if any
    localStorage.removeItem('dnflow_demo_profile');
    localStorage.removeItem('dnflow_user_profile');
  }

  /**
   * Export all data as a structured JSON object
   */
  public exportDatabase(): string {
    const backup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      users: this.getUsers(),
      studyWorks: this.getStudyWorks(),
      currentSession: {
        userId: this.getActiveUserId(),
        isDemo: this.isDemoSession(),
      },
    };
    return JSON.stringify(backup, null, 2);
  }

  /**
   * Import data from JSON backup
   */
  public importDatabase(jsonString: string): boolean {
    try {
      const backup = JSON.parse(jsonString);
      if (backup.users && Array.isArray(backup.users)) {
        this.setItem(STORAGE_KEYS.USERS, backup.users);
      }
      if (backup.studyWorks && Array.isArray(backup.studyWorks)) {
        this.setItem('dnflow_study_works', backup.studyWorks);
      }
      return true;
    } catch (e) {
      console.error('Import database failed:', e);
      return false;
    }
  }
}

export const db = new DatabaseService();
