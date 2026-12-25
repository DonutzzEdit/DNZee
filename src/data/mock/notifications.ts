import { NotificationItem } from '../../types';

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'ครบกำหนดส่งวันนี้!',
    message: 'คณิตศาสตร์ — แบบฝึกหัดเรื่องสมการ หน้า 45 ต้องส่งภายใน 16:00 น.',
    type: 'deadline',
    timestamp: '10 นาทีที่แล้ว',
    read: false,
    actionUrl: '/app/tasks',
  },
  {
    id: 'notif-2',
    title: 'ฟ้าใส อัปเดตงานกลุ่ม',
    message: 'กลุ่มวิทย์ระบบนิเวศ: อัปเดตไฟล์สไลด์นำเสนอเรียบร้อยแล้ว',
    type: 'group',
    timestamp: '25 นาทีที่แล้ว',
    read: false,
    actionUrl: '/app/groups/g-1',
  },
  {
    id: 'notif-3',
    title: 'มีคนกด "ช่วยได้" ในผลงานของคุณ',
    message: 'มีเพื่อน 3 คนกดมีประโยชน์ในบันทึก Study Space ของคุณ',
    type: 'study_space',
    timestamp: '2 ชั่วโมงที่แล้ว',
    read: true,
    actionUrl: '/app/study-space',
  },
  {
    id: 'notif-4',
    title: 'รักษา Streak 9 วันสำเร็จ! 🔥',
    message: 'สุดยอดมาก! เข้ามาจัดการงานต่อเนื่องครบ 9 วัน ได้รับโบนัส +50 XP',
    type: 'achievement',
    timestamp: 'เมื่อวานนี้',
    read: true,
    actionUrl: '/app/achievements',
  },
  {
    id: 'notif-5',
    title: 'เตือนกำหนดส่งพรุ่งนี้',
    message: 'ภาษาอังกฤษ — Workbook Unit 5 ครบกำหนดส่งพรุ่งนี้เช้า 08:30 น.',
    type: 'deadline',
    timestamp: 'เมื่อวานนี้',
    read: true,
    actionUrl: '/app/tasks',
  },
];

// Clean notifications for real production usage
export const CLEAN_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-welcome',
    title: 'ยินดีต้อนรับสู่ DNZee! 🎒',
    message: 'เริ่มต้นจัดการการบ้านและทำงานร่วมกับเพื่อนๆ ในห้องเรียนได้เลย',
    type: 'system',
    timestamp: 'เมื่อสักครู่',
    read: false,
    actionUrl: '/app/dashboard',
  },
];
