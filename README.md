# DNFlow — Stay Organized. Learn Together.

> **พื้นที่ทำงานสำหรับนักเรียน จัดการการบ้าน เรียนรู้จากเพื่อน และรักษาจังหวะการเรียนของคุณ**

DNFlow เป็น Modern Student Workspace & Collaborative Learning WebApp ที่ออกแบบมาเพื่อช่วยให้นักเรียนสามารถจัดระเบียบการบ้าน ทำงานกลุ่มร่วมกัน และแบ่งปันวิธีคิดผ่าน Study Space พร้อมระบบ Gamification เชิงบวก (Streaks, XP, Levels) โดยไม่กดดัน

---

## 🎨 Design System & Visual Reference

โครงสร้างหน้าตาและ Visual System ถอดแบบมาจาก **Claude Design Reference Artifact**:
- **Typography:**
  - ตัวพิมพ์หลักภาษาไทยและอังกฤษ: `IBM Plex Sans Thai` (Weights: 400, 500, 600, 700)
  - ลายมือสำหรับ Study Space & สมุดการบ้าน: `Caveat, cursive` (ลายมือสีน้ำเงินเข้ม `#1E3A8A` บนกระดาษสมุดนักเรียนแบบ Lined Paper)
- **Color Tokens:**
  - Primary Brand: `#4F46E5` (Indigo-600)
  - Primary Light: `#EEF0FF` (Indigo-50)
  - App Background: `#F8F9FC`
  - Study Space Paper: `#FBF7EE` กับเส้นสมุด `repeating-linear-gradient(#FFFEF8 0 27px, #DCE6F5 27px 28px)`
  - Card & Border: `#E5E8F0`, `#EEF0F5`, `#E3DCCB`
  - Status Colors: `#0EA5E9` (ฟ้า), `#16A34A` (เขียว), `#F59E0B`/`#B45309` (ส้มทอง), `#EF4444` (แดง)

---

## 🚀 หน้าทั้งหมดในระบบ (19 Screens)

### A. Authentication & Entry Flow
1. **Welcome / Landing Page** (`/`, `/welcome`) — แนะนำระบบ 3 เสาหลัก (Organize, Collaborate, Motivate) พร้อมปุ่มทดลองใช้งาน Demo Mode
2. **Register Page** (`/register`) — แบบฟอร์มสมัครสมาชิกพร้อม Input Validation (เกณฑ์รหัสผ่าน 8 ตัว, อีเมล)
3. **Login Page** (`/login`) — เข้าสู่ระบบพร้อม Remember Me และตัวเลือก Demo Fast Entry
4. **Forgot Password Page** (`/forgot-password`) — หน้ารีเซ็ตรหัสผ่านจำลอง
5. **Verify Email Page** (`/verify-email`) — หน้ากรอกรหัสยืนยัน 6 หลัก
6. **Reset Password Page** (`/reset-password`) — หน้าตั้งรหัสผ่านใหม่
7. **Onboarding Page** (`/onboarding`) — แนะนำ 3 ขั้นตอน (ระดับชั้น/ห้องเรียน, วิชาที่สนใจ, เป้าหมายการเรียน)

### B. Main Application (Nested under `/app`)
8. **Dashboard** (`/app/dashboard`) — ภาพรวมการเรียน, งานต้องทำ, กราฟ 7 วัน, กิจกรรมกลุ่ม, และแชร์ล่าสุดใน Study Space
9. **My Tasks** (`/app/tasks`) — รายการการบ้านทั้งหมด, ตัวกรองวิชา/สถานะ, ปุ่มค้นหา, Modal สร้าง/แก้ไขการบ้าน, ติ๊กเสร็จสิ้น
10. **Groups** (`/app/groups`) — รายการกลุ่มเรียน, แถบความคืบหน้ารวม, Modal สร้างกลุ่มใหม่, เข้าร่วมด้วยรหัสเชิญ (เช่น `ECO302`, `HIST99`)
11. **Group Detail** (`/app/groups/:groupId`) — รายละเอียดกลุ่ม, การมอบหมายงานในทีม, รายชื่อสมาชิกและบทบาท
12. **Study Space** (`/app/study-space`) — ชุมชนแห่งการแบ่งปันวิธีคิด การ์ดกระดาษสมุดลายมือ, ตัวกรองวิชา, กด "ช่วยได้", ถามคำถาม
13. **Shared Work Detail** (`/app/study-space/:workId`) — หน้าเจาะลึกตัวอย่างวิธีคิดลายมือเต็มแผ่น, คำอธิบาย, ระบบคอมเมนต์และถามเจ้าของงาน
14. **Calendar** (`/app/calendar`) — ปฏิทินกำหนดส่งรายเดือน, จุดสีกำกับวิชา, แผงดูงานตามวันที่เลือก
15. **Streaks & Achievements** (`/app/achievements`) — สถิติ Streak ต่อเนื่อง, แถบ XP, เลเวลผู้ใช้, และเหรียญความสำเร็จเชิงบวก
16. **Saved Works** (`/app/saved`) — คลังผลงานและเทคนิควิธีคิดที่บันทึกไว้สำหรับทบทวน
17. **Notifications** (`/app/notifications`) — แจ้งเตือนกำหนดส่งใกล้ถึง, ความเคลื่อนไหวในกลุ่ม, และการโต้ตอบใน Study Space
18. **Profile** (`/app/profile`) — ข้อมูลนักเรียน, โรงเรียน, เป้าหมายการเรียน, และแบบฟอร์มแก้ไขโปรไฟล์
19. **Settings** (`/app/settings`) — ตั้งค่าการแจ้งเตือน, ความเป็นส่วนตัว, และปุ่มออกจากระบบ Demo

---

## 🛠️ โครงสร้างโค้ด (Architecture)

```text
src/
├── config/
│   ├── brand.ts           # การตั้งค่าแบรนด์ DNFlow ส่วนกลาง
│   └── navigation.ts      # กำหนดลิงก์เมนู Sidebar & Mobile Nav
├── types/
│   └── index.ts           # Type definitions (Task, Group, StudyWork, UserProfile, etc.)
├── data/
│   └── mock/              # Mock Data สมจริง (แยกจาก UI ชัดเจน)
│       ├── tasks.ts
│       ├── groups.ts
│       ├── studySpace.ts
│       ├── user.ts
│       ├── notifications.ts
│       └── achievements.ts
├── context/
│   └── AppContext.tsx     # Central State Provider (จัดการข้อมูลและ Interaction ใน Frontend)
├── components/
│   ├── common/            # Reusable UI (Button, Card, Badge, Modal)
│   └── layout/            # Layout Components (Sidebar, Header, MobileNav, AppLayout)
├── pages/
│   ├── auth/              # 7 หน้าในกลุ่ม Authentication & Entry
│   └── app/               # 12 หน้าในกลุ่ม Main Application
├── styles/
│   └── index.css          # Tailwind CSS และ Notebook Paper pattern
├── App.tsx                # Client Routing (React Router v6)
└── main.tsx               # Entry Point
```

---

## 💻 วิธีการรันโปรเจกต์ (Local Run)

1. **ติดตั้ง Dependencies:**
   ```bash
   npm install
   ```

2. **เริ่มระบบ Dev Server:**
   ```bash
   npm run dev
   ```
   จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:5173`

3. **ตรวจสอบ Build & TypeScript:**
   ```bash
   npm run build
   ```
