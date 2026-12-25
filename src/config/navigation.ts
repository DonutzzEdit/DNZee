export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: string; // Lucide icon name
  badgeCount?: number;
  highlight?: boolean;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'ภาพรวม', path: '/app/dashboard', icon: 'Home' },
  { id: 'tasks', label: 'งานของฉัน', path: '/app/tasks', icon: 'CheckSquare' },
  { id: 'groups', label: 'กลุ่ม', path: '/app/groups', icon: 'Users' },
  { id: 'study-space', label: 'Study Space', path: '/app/study-space', icon: 'BookOpen' },
  { id: 'calendar', label: 'Calendar', path: '/app/calendar', icon: 'Calendar' },
  { id: 'achievements', label: 'ความสำเร็จ', path: '/app/achievements', icon: 'Award' },
  { id: 'saved', label: 'บันทึกไว้', path: '/app/saved', icon: 'Bookmark' },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'หน้าแรก', path: '/app/dashboard', icon: 'Home' },
  { id: 'tasks', label: 'งาน', path: '/app/tasks', icon: 'CheckSquare' },
  { id: 'groups', label: 'กลุ่ม', path: '/app/groups', icon: 'Users' },
  { id: 'study-space', label: 'Study Space', path: '/app/study-space', icon: 'BookOpen' },
  { id: 'profile', label: 'โปรไฟล์', path: '/app/profile', icon: 'User' },
];

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  { id: 'notifications', label: 'การแจ้งเตือน', path: '/app/notifications', icon: 'Bell' },
  { id: 'settings', label: 'ตั้งค่า', path: '/app/settings', icon: 'Settings' },
];
