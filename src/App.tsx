import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/AppContext';

// Layout
import { AppLayout } from './components/layout/AppLayout';

// Auth Pages (1-7)
import { WelcomePage } from './pages/auth/WelcomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { OnboardingPage } from './pages/auth/OnboardingPage';

// Main App Pages (8-19)
import { DashboardPage } from './pages/app/DashboardPage';
import { TasksPage } from './pages/app/TasksPage';
import { GroupsPage } from './pages/app/GroupsPage';
import { GroupDetailPage } from './pages/app/GroupDetailPage';
import { StudySpacePage } from './pages/app/StudySpacePage';
import { SharedWorkDetailPage } from './pages/app/SharedWorkDetailPage';
import { CalendarPage } from './pages/app/CalendarPage';
import { AchievementsPage } from './pages/app/AchievementsPage';
import { SavedWorksPage } from './pages/app/SavedWorksPage';
import { NotificationsPage } from './pages/app/NotificationsPage';
import { ProfilePage } from './pages/app/ProfilePage';
import { SettingsPage } from './pages/app/SettingsPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
};

// Inner component so it can use context (AppProvider wraps it)
const AppRoutes: React.FC = () => {
  const { isLoggedIn } = useApp();
  return (
    <Routes>
          {/* Auth & Public Entry Routes */}
          <Route path="/" element={<WelcomePage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* Main Application Routes (Protected Layout) */}
          <Route
            path="/app"
            element={isLoggedIn ? <AppLayout /> : <Navigate to="/login" replace />}
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="tasks" element={<TasksPage />} />
            <Route path="groups" element={<GroupsPage />} />
            <Route path="groups/:groupId" element={<GroupDetailPage />} />
            <Route path="study-space" element={<StudySpacePage />} />
            <Route path="study-space/:workId" element={<SharedWorkDetailPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="achievements" element={<AchievementsPage />} />
            <Route path="saved" element={<SavedWorksPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
