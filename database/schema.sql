-- ============================================================================
-- DNZee - Production Database Schema (PostgreSQL / Supabase / SQLite)
-- ระบบฐานข้อมูลสำหรับการใช้งานจริง: จัดการการบ้าน กลุ่มห้องเรียน และ Study Space
-- ============================================================================

-- 1. ตารางผู้ใช้งาน (Users)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(128) NOT NULL,
    nickname VARCHAR(64) NOT NULL,
    school VARCHAR(128) DEFAULT '',
    grade VARCHAR(64) DEFAULT '',
    avatar_url TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    learning_goal TEXT DEFAULT '',
    level INT DEFAULT 1,
    current_xp INT DEFAULT 0,
    streak_days INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. ตารางการบ้านและงานส่วนตัว (Tasks)
CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(64) NOT NULL,
    due_date DATE NOT NULL,
    due_time VARCHAR(64) DEFAULT '',
    status VARCHAR(32) DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
    priority VARCHAR(32) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    description TEXT DEFAULT '',
    is_group_task BOOLEAN DEFAULT FALSE,
    group_name VARCHAR(128) DEFAULT '',
    color_dot VARCHAR(32) DEFAULT '#4F46E5',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. ตารางกลุ่มห้องเรียน (Groups)
CREATE TABLE IF NOT EXISTS groups (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    icon VARCHAR(32) DEFAULT '🎒',
    theme_gradient VARCHAR(128) DEFAULT 'from-indigo-600 via-indigo-700 to-purple-800',
    accent_color VARCHAR(32) DEFAULT '#4F46E5',
    description TEXT DEFAULT '',
    invite_code VARCHAR(16) UNIQUE NOT NULL,
    announcement TEXT DEFAULT '',
    created_by VARCHAR(64) REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. ตารางสมาชิกในกลุ่ม (Group Members)
CREATE TABLE IF NOT EXISTS group_members (
    id VARCHAR(64) PRIMARY KEY,
    group_id VARCHAR(64) NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(32) DEFAULT 'member' CHECK (role IN ('leader', 'member')),
    tasks_completed INT DEFAULT 0,
    is_online BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(group_id, user_id)
);

-- 5. ตารางงานที่สั่งในกลุ่ม (Group Assignments)
CREATE TABLE IF NOT EXISTS group_assignments (
    id VARCHAR(64) PRIMARY KEY,
    group_id VARCHAR(64) NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    subject VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT DEFAULT '',
    assignee_type VARCHAR(32) DEFAULT 'all' CHECK (assignee_type IN ('all', 'custom')),
    assignees JSONB DEFAULT '[]',
    due_date DATE NOT NULL,
    due_time VARCHAR(64) DEFAULT '',
    priority VARCHAR(32) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    completed BOOLEAN DEFAULT FALSE,
    completed_by JSONB DEFAULT '[]',
    created_by VARCHAR(64) REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. ตารางข้อความในกลุ่มห้อง (Group Messages)
CREATE TABLE IF NOT EXISTS group_messages (
    id VARCHAR(64) PRIMARY KEY,
    group_id VARCHAR(64) NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_name VARCHAR(128) NOT NULL,
    sender_role VARCHAR(64) DEFAULT '',
    message TEXT NOT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. ตารางแบ่งปันสมุดโน้ตและความรู้ (Study Works)
CREATE TABLE IF NOT EXISTS study_works (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    author_name VARCHAR(128) NOT NULL,
    author_grade VARCHAR(64) NOT NULL,
    author_avatar TEXT DEFAULT '',
    subject VARCHAR(64) NOT NULL,
    summary TEXT DEFAULT '',
    notes_handwriting TEXT DEFAULT '',
    images JSONB DEFAULT '[]',
    visibility VARCHAR(16) DEFAULT 'public' CHECK (visibility IN ('public', 'group')),
    group_id VARCHAR(64) REFERENCES groups(id) ON DELETE SET NULL,
    group_name VARCHAR(128) DEFAULT '',
    explanation TEXT DEFAULT '',
    helpful_count INT DEFAULT 0,
    questions_count INT DEFAULT 0,
    tags JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. ตารางคอมเมนต์ใน Study Space (Study Work Comments)
CREATE TABLE IF NOT EXISTS study_work_comments (
    id VARCHAR(64) PRIMARY KEY,
    study_work_id VARCHAR(64) NOT NULL REFERENCES study_works(id) ON DELETE CASCADE,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    author_name VARCHAR(128) NOT NULL,
    author_grade VARCHAR(64) DEFAULT '',
    content TEXT NOT NULL,
    likes INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. ตารางบันทึกการกดบันทึกและกดช่วยได้ (Study Work Votes / Saves)
CREATE TABLE IF NOT EXISTS study_work_interactions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    study_work_id VARCHAR(64) NOT NULL REFERENCES study_works(id) ON DELETE CASCADE,
    is_saved BOOLEAN DEFAULT FALSE,
    voted_helpful BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, study_work_id)
);

-- 10. ตารางการแจ้งเตือน (Notifications)
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(32) DEFAULT 'system' CHECK (type IN ('deadline', 'group', 'study_space', 'achievement', 'system')),
    is_read BOOLEAN DEFAULT FALSE,
    action_url VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. ตารางการตั้งค่าผู้ใช้งาน (User Settings)
CREATE TABLE IF NOT EXISTS user_settings (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    deadline_alerts BOOLEAN DEFAULT TRUE,
    study_space_updates BOOLEAN DEFAULT TRUE,
    streak_reminders BOOLEAN DEFAULT TRUE,
    theme VARCHAR(32) DEFAULT 'light',
    compact_mode BOOLEAN DEFAULT FALSE,
    privacy_show_profile BOOLEAN DEFAULT TRUE,
    privacy_show_streak BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Indexes เพื่อเพิ่มประสิทธิภาพการค้นหา
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_assignments_group_id ON group_assignments(group_id);
CREATE INDEX IF NOT EXISTS idx_group_messages_group_id ON group_messages(group_id);
CREATE INDEX IF NOT EXISTS idx_study_works_subject ON study_works(subject);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id, is_read);
