import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { initFirebaseAnalytics } from '@/lib/firebase';
import { isVercelAnalyticsEnabled, trackPageView } from '@/lib/analytics';
import { PlatformProvider } from '@/store/platformStore';
import { ToastProvider } from '@/components/ToastContext';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { StudentDashboard } from '@/pages/StudentDashboard';
import { AlumniDashboard } from '@/pages/AlumniDashboard';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { CompaniesPage } from '@/pages/CompaniesPage';
import { CompanyDetailPage } from '@/pages/CompanyDetailPage';
import { AlumniDirectoryPage } from '@/pages/AlumniDirectoryPage';
import { AlumniProfilePage } from '@/pages/AlumniProfilePage';
import { JobsPage } from '@/pages/JobsPage';
import { JobDetailPage } from '@/pages/JobDetailPage';
import { MatcherPage } from '@/pages/MatcherPage';
import { ReferralsPage } from '@/pages/ReferralsPage';
import { MentorshipPage } from '@/pages/MentorshipPage';
import { MessagesPage } from '@/pages/MessagesPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { PrivacyPolicyPage, TermsOfServicePage } from '@/pages/LegalPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

function RouteAnalyticsTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);
  return null;
}

export function App() {
  useEffect(() => {
    void initFirebaseAnalytics();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <PlatformProvider>
          <BrowserRouter>
            <RouteAnalyticsTracker />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />

              <Route path="/dashboard/student" element={<StudentDashboard />} />
              <Route path="/dashboard/alumni" element={<AlumniDashboard />} />
              <Route path="/dashboard/admin" element={<AdminDashboard />} />

              <Route path="/companies" element={<CompaniesPage />} />
              <Route path="/companies/:companyId" element={<CompanyDetailPage />} />
              <Route path="/alumni" element={<AlumniDirectoryPage />} />
              <Route path="/alumni/:alumniId" element={<AlumniProfilePage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:jobId" element={<JobDetailPage />} />
              <Route path="/matcher" element={<MatcherPage />} />
              <Route path="/referrals" element={<ReferralsPage />} />
              <Route path="/mentorship" element={<MentorshipPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          {isVercelAnalyticsEnabled && (
            <>
              <Analytics />
              <SpeedInsights />
            </>
          )}
        </PlatformProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
