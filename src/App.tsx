import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { CitizenLayout } from '@/layouts/CitizenLayout';
import { HomePage } from '@/pages/citizen/HomePage';

// Lazy-load secondary citizen pages and admin portal for faster initial load
const AboutPage = lazy(() =>
  import('@/pages/citizen/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const EligibilityPage = lazy(() =>
  import('@/pages/citizen/EligibilityPage').then((m) => ({ default: m.EligibilityPage }))
);
const ApplyPage = lazy(() =>
  import('@/pages/citizen/ApplyPage').then((m) => ({ default: m.ApplyPage }))
);
const StatusPage = lazy(() =>
  import('@/pages/citizen/StatusPage').then((m) => ({ default: m.StatusPage }))
);
const JourneyPage = lazy(() =>
  import('@/pages/citizen/JourneyPage').then((m) => ({ default: m.JourneyPage }))
);
const RegionsPage = lazy(() =>
  import('@/pages/citizen/RegionsPage').then((m) => ({ default: m.RegionsPage }))
);
const LearningPage = lazy(() =>
  import('@/pages/citizen/LearningPage').then((m) => ({ default: m.LearningPage }))
);
const NoticesPage = lazy(() =>
  import('@/pages/citizen/NoticesPage').then((m) => ({ default: m.NoticesPage }))
);

const AdminLayout = lazy(() =>
  import('@/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminApplicationsPage = lazy(() =>
  import('@/pages/admin/AdminApplicationsPage').then((m) => ({ default: m.AdminApplicationsPage }))
);
const AdminScholarsPage = lazy(() =>
  import('@/pages/admin/AdminScholarsPage').then((m) => ({ default: m.AdminScholarsPage }))
);
const AdminBudgetPage = lazy(() =>
  import('@/pages/admin/AdminBudgetPage').then((m) => ({ default: m.AdminBudgetPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminGovernancePage = lazy(() =>
  import('@/pages/admin/AdminGovernancePage').then((m) => ({ default: m.AdminGovernancePage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center gap-3 bg-[#F7F5EF] px-4 py-16 text-[#143B52]"
    >
      <span
        className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#0E8279]/25 border-t-[#0E8279]"
        aria-hidden="true"
      />
      <p className="text-sm font-semibold text-[#3D5A6B]">화면 불러오는 중...</p>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Citizen Portal */}
            <Route element={<CitizenLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/eligibility" element={<EligibilityPage />} />
              <Route path="/apply" element={<ApplyPage />} />
              <Route path="/status" element={<StatusPage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/regions" element={<RegionsPage />} />
              <Route path="/learning" element={<LearningPage />} />
              <Route path="/notices" element={<NoticesPage />} />
            </Route>

            {/* Admin Portal */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="applications" element={<AdminApplicationsPage />} />
              <Route path="scholars" element={<AdminScholarsPage />} />
              <Route path="budget" element={<AdminBudgetPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="governance" element={<AdminGovernancePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  );
}
