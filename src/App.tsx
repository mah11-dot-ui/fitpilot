import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './store/AppContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LandingPage } from './pages/landing/LandingPage';
import { LoginPage } from './pages/landing/LoginPage';
import { RegisterPage } from './pages/landing/RegisterPage';
import { OnboardingPage } from './pages/onboarding/OnboardingPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { WorkoutPlanPage } from './pages/workout/WorkoutPlanPage';
import { WorkoutModePage } from './pages/workout/WorkoutModePage';
import { ExerciseLibraryPage } from './pages/workout/ExerciseLibraryPage';
import { NutritionPage } from './pages/nutrition/NutritionPage';
import { CoachPage } from './pages/coach/CoachPage';
import { ProgressPage } from './pages/progress/ProgressPage';
import { CalendarPage } from './pages/calendar/CalendarPage';
import { HistoryPage } from './pages/history/HistoryPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { PaymentCancelPage, PaymentReturnPage } from './pages/payment/PaymentReturnPage';
import type { ReactNode } from 'react';

function ProtectedRoute({ children, requireOnboarding = false }: { children: ReactNode; requireOnboarding?: boolean }) {
  const { isAuthenticated, user } = useApp();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireOnboarding && user && !user.onboardingComplete) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/payment/return" element={<PaymentReturnPage />} />
      <Route path="/payment/cancel" element={<PaymentCancelPage />} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
      <Route
        path="/app"
        element={<ProtectedRoute requireOnboarding><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<DashboardPage />} />
        <Route path="plan" element={<WorkoutPlanPage />} />
        <Route path="workout/:dayId" element={<WorkoutModePage />} />
        <Route path="exercises" element={<ExerciseLibraryPage />} />
        <Route path="nutrition" element={<NutritionPage />} />
        <Route path="coach" element={<CoachPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
