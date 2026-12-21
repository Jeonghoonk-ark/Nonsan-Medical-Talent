import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Stethoscope,
  Home,
  Compass,
  CheckCircle2,
  FileText,
  MapPin,
  BookOpen,
  LayoutDashboard,
  Share2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PocBanner } from '@/components/ui/PocBanner';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { DemoGuideDrawer } from '@/components/ui/DemoGuideDrawer';
import { ShareModal } from '@/components/ui/ShareModal';
import { useNmtStore } from '@/repositories/useNmtStore';
import { ROLE_META } from '@/domain/transitions';

const NAV_ITEMS = [
  { to: '/about', label: '사업소개' },
  { to: '/eligibility', label: '자격체크' },
  { to: '/apply', label: '모의신청' },
  { to: '/status', label: '지원현황' },
  { to: '/journey', label: '인재성장' },
  { to: '/regions', label: '지역의료' },
  { to: '/learning', label: '배움터' },
  { to: '/notices', label: '공지·FAQ' },
];

const MOBILE_BOTTOM_NAV = [
  { to: '/', label: '홈', icon: Home },
  { to: '/eligibility', label: '자격체크', icon: CheckCircle2 },
  { to: '/apply', label: '모의신청', icon: FileText },
  { to: '/regions', label: '지역지도', icon: MapPin },
  { to: '/learning', label: '배움터', icon: BookOpen },
];

export function CitizenLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { currentRole, setRole } = useNmtStore();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EF] text-[#143B52]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-[#143B52] focus:px-4 focus:py-2 focus:text-white focus:text-sm"
      >
        본문으로 바로가기
      </a>

      <div className="sticky top-0 z-40">
        <PocBanner />
        <OfflineBanner />
        <header className="bg-white/92 backdrop-blur-md border-b border-[#143B52]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 group"
              aria-label="논산시 지역 사랑 의사 인재 양성 포털 홈"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#143B52] to-[#0E8279] text-white shadow-sm group-hover:scale-105 transition-transform">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <span className="block text-[15px] font-extrabold text-[#0C2535] tracking-tight">
                  논산 지역사랑 의사
                </span>
                <span className="block text-[10px] font-semibold text-[#0E8279] tracking-wide">
                  NONSAN MEDICAL TALENT · POC
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="주 메뉴" className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-[#ECFDF9] text-[#0E8279]'
                        : 'text-[#334E5E] hover:bg-[#143B52]/6 hover:text-[#0C2535]'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                aria-label="카카오톡 및 링크 공유하기"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEE500]/90 hover:bg-[#FEE500] text-[#191919] px-3 py-2 text-xs font-bold transition shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">공유</span>
              </button>

              <Link
                to="/admin"
                onClick={() => {
                  if (!ROLE_META[currentRole].isAdminArea) setRole('ADMIN_NONSAN');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#143B52] hover:bg-[#0E8279] text-white px-3.5 py-2 text-xs font-bold transition shadow-sm whitespace-nowrap"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                관리자 포털
              </Link>

              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-[#143B52] hover:bg-[#143B52]/8 cursor-pointer"
                aria-label={drawerOpen ? '메뉴 닫기' : '메뉴 열기'}
                aria-expanded={drawerOpen}
              >
                {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {drawerOpen && (
            <nav
              aria-label="모바일 전체 메뉴"
              className="lg:hidden border-t border-[#143B52]/10 bg-white px-4 py-3 space-y-1 shadow-lg"
            >
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold',
                  isHome ? 'bg-[#ECFDF9] text-[#0E8279]' : 'text-[#143B52]'
                )}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                홈 (동적 인트로)
              </Link>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                        isActive
                          ? 'bg-[#ECFDF9] text-[#0E8279]'
                          : 'bg-[#F7F5EF] text-[#143B52]'
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <Link
                to="/admin"
                onClick={() => {
                  setDrawerOpen(false);
                  if (!ROLE_META[currentRole].isAdminArea) setRole('ADMIN_NONSAN');
                }}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#143B52] text-white px-4 py-3 text-sm font-bold"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                관리자 포털 (시연) 이동
              </Link>
            </nav>
          )}
        </header>
      </div>

      <main id="main-content" className="flex-1 pb-20 lg:pb-0">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0C2535] text-[#F7F5EF]/80 border-t border-white/10 mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E8279] text-white">
                <Stethoscope className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">논산시 「지역 사랑 의사」 인재 양성 포털</p>
                <p className="text-[11px] text-[#E4BC7C]">정책제안 기반 POC · 가상 시연 플랫폼</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#F7F5EF]/70">
              “논산에서 시작된 꿈, 다시 논산의 건강한 미래로.” 본 서비스는
              「논산시 ‘지역 사랑 의사’ 인재 양성 프로젝트 정책제안서」의 디지털
              전주기 관리 가능성을 시연하기 위한 개념검증(POC)입니다.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <p className="font-bold text-white mb-2">주요 메뉴</p>
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="hover:text-[#E4BC7C] transition"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs leading-relaxed">
            <p className="font-bold text-[#E4BC7C]">중요 고지사항</p>
            <p className="text-[#F7F5EF]/70">
              모든 신청·선발·학업·예산·면허·복무 정보는 시연용 가상 데이터이며
              실제 사업 승인, 의료인 자격 인정, 예산 확보, 법적 강제력을 보증하지
              않습니다. 해외 의대 국내 인정 및 법적 검토 사항은 실사업 추진 전
              반드시 공식 기관을 통해 확인되어야 합니다.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-[#F7F5EF]/50 px-4">
          © 2026 NONSAN MEDICAL TALENT (NMT) POC · Designed for Proposal & Stakeholder Demo
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="모바일 하단 빠른 메뉴"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#143B52]/10 grid grid-cols-5 h-16 px-1 shadow-[0_-4px_20px_rgba(12,37,53,0.06)]"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors',
                  isActive ? 'text-[#0E8279]' : 'text-[#5A7383]'
                )
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <DemoGuideDrawer />
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}
