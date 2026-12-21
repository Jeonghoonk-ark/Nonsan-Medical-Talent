import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Calculator,
  Map,
  ShieldCheck,
  Menu,
  X,
  Home,
  Stethoscope,
  PlayCircle,
} from 'lucide-react';
import { PocBanner } from '@/components/ui/PocBanner';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { DemoGuideDrawer } from '@/components/ui/DemoGuideDrawer';
import { ROLE_META } from '@/domain/transitions';
import type { DemoRole } from '@/domain/types';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

const ADMIN_NAV = [
  { to: '/admin', label: '운영 대시보드', icon: LayoutDashboard, end: true },
  { to: '/admin/applications', label: '지원자·선발 관리', icon: Users },
  { to: '/admin/scholars', label: '장학생·면허·복무', icon: GraduationCap },
  { to: '/admin/budget', label: '사업비 시뮬레이터', icon: Calculator },
  { to: '/admin/analytics', label: '지역·성과 분석', icon: Map },
  { to: '/admin/governance', label: '공지·권한·감사로그', icon: ShieldCheck },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    currentRole,
    setRole,
    completedScenarioSteps,
    demoGuideOpen,
    setDemoGuideOpen,
  } = useNmtStore();

  const activeAdminRole: DemoRole = ROLE_META[currentRole].isAdminArea
    ? currentRole
    : 'ADMIN_NONSAN';

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4 gap-6">
      <div className="space-y-6">
        <Link
          to="/admin"
          className="flex items-center gap-2.5 px-2"
          onClick={() => setSidebarOpen(false)}
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E8279] text-white shadow-sm">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold text-white">관리자 통합 포털</p>
            <p className="text-[10px] font-semibold text-[#E4BC7C]">NMT ADMIN · POC 시연</p>
          </div>
        </Link>

        {/* Role Selector */}
        <div className="rounded-xl bg-white/8 border border-white/15 p-3 space-y-2">
          <label htmlFor="admin-role-switch" className="block text-[10px] font-bold uppercase tracking-wider text-[#D5F4F0]">
            현재 시연 권한
          </label>
          <select
            id="admin-role-switch"
            value={activeAdminRole}
            onChange={(e) => setRole(e.target.value as DemoRole)}
            className="w-full rounded-lg bg-[#143B52] text-white border border-white/25 px-2.5 py-2 text-xs font-semibold hover:bg-[#1D4E6B] cursor-pointer"
          >
            <option value="ADMIN_NONSAN" className="bg-white text-[#0C2535]">논산시 사업담당자 (총괄)</option>
            <option value="OPERATOR" className="bg-white text-[#0C2535]">운영기관 담당자 (학업관리)</option>
            <option value="REVIEWER" className="bg-white text-[#0C2535]">심사위원 (평가 기록만)</option>
          </select>
          <p className="text-[11px] text-[#F7F5EF]/70 leading-snug">
            {ROLE_META[activeAdminRole].description}
          </p>
        </div>

        <nav aria-label="관리자 메뉴" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-[#0E8279] text-white shadow-sm'
                      : 'text-[#F7F5EF]/80 hover:bg-white/10 hover:text-white'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => setDemoGuideOpen(!demoGuideOpen)}
          className="w-full flex items-center justify-between gap-2 rounded-xl bg-[#D9A75C]/20 border border-[#D9A75C]/40 hover:bg-[#D9A75C]/30 px-3 py-2.5 text-xs font-bold text-[#F2D59B] transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            시연 시나리오 (9단계)
          </span>
          <span className="tabular-nums">{completedScenarioSteps.length}/9</span>
        </button>

        <Link
          to="/"
          onClick={() => setRole('CITIZEN')}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2.5 text-xs font-bold text-white transition"
        >
          <Home className="h-3.5 w-3.5" aria-hidden="true" />
          시민 포털로 돌아가기
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F7] text-[#143B52]">
      <div className="sticky top-0 z-40">
        <PocBanner />
        <OfflineBanner />
      </div>

      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden lg:block w-64 shrink-0 bg-[#0C2535] text-white border-r border-[#143B52]/20 sticky top-[37px] h-[calc(100vh-37px)] overflow-y-auto">
          {navContent}
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#0C2535]/55"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-[#0C2535] text-white overflow-y-auto shadow-2xl">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="사이드바 닫기"
                className="absolute top-3 right-3 rounded-lg p-1.5 text-white/75 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              {navContent}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Mobile Admin Header */}
          <div className="no-print lg:hidden bg-white border-b border-[#143B52]/10 px-4 py-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#143B52] text-white px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              관리자 메뉴
            </button>
            <button
              type="button"
              onClick={() => setDemoGuideOpen(!demoGuideOpen)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF4E7] border border-[#D9A75C]/40 px-2.5 py-1.5 text-xs font-bold text-[#8F6320] cursor-pointer"
            >
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              시연 가이드 ({completedScenarioSteps.length}/9)
            </button>
          </div>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
            <Outlet />

            <footer className="mt-10 rounded-xl bg-white border border-[#143B52]/10 px-4 py-3 text-center text-[11px] text-[#5A7383]">
              <strong>POC 고지:</strong> 본 관리자 화면의 모든 수치와 상태 변경 결과는 POC 시뮬레이션이며 실제 논산시 사업 성과·선발·지급·면허 효력이 아닙니다.
            </footer>
          </main>
        </div>
      </div>

      {/* Shared Global 9-Step Demo Scenario Guide Drawer */}
      <DemoGuideDrawer />
    </div>
  );
}
