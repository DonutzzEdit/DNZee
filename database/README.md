# DNZee Database Setup & Schema Guide

เอกสารแนะนำโครงสร้างฐานข้อมูลสำหรับการนำ DNZee ไปใช้งานจริง (Production Deployment)

---

## 1. การทำงานของฐานข้อมูลในปัจจุบัน
เว็บ DNZee มีระบบ **Local Database Engine (`src/services/db.ts`)** ติดตั้งพร้อมใช้งานทันที:
- รองรับการสมัครสมาชิกและเข้าสู่ระบบด้วยบัญชีจริง
- บันทึกการบ้าน (Tasks), กลุ่มห้องเรียน (Groups), และผลงาน (Study Space) แยกตามบัญชีผู้ใช้
- บัญชีที่สมัครใหม่จะได้รับตารางที่สะอาด (Clean Database) **ไม่มีการบ้านจำลองหรืองานสมมุติของคนอื่น**
- รองรับการ Export / Import ข้อมูลผ่านหน้าตั้งค่า (Settings)

---

## 2. การเชื่อมต่อ Cloud Database (เช่น Supabase หรือ PostgreSQL)
หากต้องการให้เพื่อนร่วมห้องหรือนักเรียนทุกคนเข้าใช้งานผ่านอินเทอร์เน็ตพร้อมกันและแชร์ข้อมูลแบบ Realtime สามารถนำไฟล์ `database/schema.sql` ไปติดตั้งได้ทันที:

### ขั้นตอนติดตั้งบน Supabase (ฟรีและง่ายที่สุด):
1. สมัครใช้งานที่ [supabase.com](https://supabase.com) และสร้างโปรเจกต์ใหม่
2. ไปที่เมนู **SQL Editor** ในหน้า Dashboard ของ Supabase
3. เปิดไฟล์ `database/schema.sql` ในโปรเจกต์นี้ คัดลอกคำสั่ง SQL ทั้งหมดแล้ววางใน SQL Editor
4. กดปุ่ม **Run** เพื่อสร้างตารางทั้งหมด (11 ตาราง พร้อม Foreign Keys และ Indexes)
5. คัดลอก **Project URL** และ **Anon Public Key** จากเมนู Project Settings -> API
6. นำมากรอกในไฟล์ `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

---

## 3. รายชื่อตารางในฐานข้อมูล
| ชื่อตาราง | คำอธิบาย |
|---|---|
| `users` | บัญชีผู้ใช้งาน ข้อมูลส่วนตัว เลเวล XP และ Streak |
| `tasks` | รายการการบ้าน กำหนดส่ง สถานะ และวิชา |
| `groups` | กลุ่มห้องเรียน รหัสเชิญ (Invite Code) และประกาศ |
| `group_members` | สมาชิกและบทบาทในกลุ่ม (หัวหน้ากลุ่ม / สมาชิก) |
| `group_assignments` | การบ้านและโครงงานที่สั่งในกลุ่มห้องเรียน |
| `group_messages` | แชทและข้อความสื่อสารภายในกลุ่ม |
| `study_works` | บันทึกสรุป Mind Map และตัวอย่างงานใน Study Space |
| `study_work_comments` | ความคิดเห็นและการถามตอบในผลงาน |
| `study_work_interactions`| การกดบันทึกและกดโหวต "ช่วยได้" |
| `notifications` | การแจ้งเตือนเตือนส่งงาน งานกลุ่ม และระบบ |
| `user_settings` | การตั้งค่าการแจ้งเตือนและธีม |
