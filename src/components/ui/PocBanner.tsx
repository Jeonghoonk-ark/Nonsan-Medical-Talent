import { useEffect, useState } from 'react';
import { Download, RotateCcw, ShieldAlert, LayoutDashboard, Home, PlayCircle } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROLE_META } from '@/domain/transitions';
import type { DemoRole } from '@/domain/types';
import { useNmtStore } from '@/repositories/useNmtStore';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PocBanner() {
  const {
    currentRole,
    setRole,
    resetDemoData,
    completedScenarioSteps,
    demoGuideOpen,
    setDemoGuideOpen,
  } = useNmtStore();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith('/admin');
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [resetToast, setResetToast] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleRoleChange = (role: DemoRole) => {
    setRole(role);
    if (ROLE_META[role].isAdminArea && !isAdmin) {
      navigate('/admin');
    } else if (!ROLE_META[role].isAdminArea && isAdmin) {
      navigate('/');
    }
  };

  const handleReset = () => {
    if (window.confirm('시연 데이터를 초기 상태(지원자 12명·가상 장학생 5명)로 되돌릴까요?')) {
      resetDemoData();
      setResetToast(true);
      window.setTimeout(() => setResetToast(false), 2600);
    }
  };

  return (
    <div
      role="region"
      aria-label="POC 시연 환경 안내 바"
      className="no-print bg-[#0C2535] text-[#F7F5EF] border-b border-white/10 text-xs"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#D9A75C]/20 text-[#E6BF7D] border border-[#D9A75C]/40 px-2 py-0.5 font-semibold shrink-0">
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            POC 시연
          </span>
          <span className="text-[#F7F5EF]/85 truncate">
            정책제안 기반 개념검증 · 가상 시연 데이터 (실제 접수/선발/지급/면허 효력 없음)
          </span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1 rounded-md bg-[#0E8279] hover:bg-[#149B90] text-white px-2 py-1 font-semibold transition cursor-pointer"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              앱 설치
            </button>
          )}

          <label className="sr-only" htmlFor="poc-role-select">
            시연 역할 전환
          </label>
          <select
            id="poc-role-select"
            value={currentRole}
            onChange={(e) => handleRoleChange(e.target.value as DemoRole)}
            className="rounded-md bg-[#143B52] text-[#F7F5EF] border border-white/25 px-2 py-1 text-xs font-medium hover:bg-[#1D4E6B] focus:bg-[#143B52] cursor-pointer"
          >
            <option value="CITIZEN" className="bg-white text-[#0C2535]">시민·학부모</option>
            <option value="APPLICANT" className="bg-white text-[#0C2535]">지원 학생(시연)</option>
            <option value="SCHOLAR" className="bg-white text-[#0C2535]">장학생(시연)</option>
            <option value="ADMIN_NONSAN" className="bg-white text-[#0C2535]">논산시 담당자(관리자)</option>
            <option value="OPERATOR" className="bg-white text-[#0C2535]">운영기관 담당자</option>
            <option value="REVIEWER" className="bg-white text-[#0C2535]">심사위원(선택)</option>
          </select>

          {isAdmin ? (
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2.5 py-1 font-semibold transition whitespace-nowrap"
            >
              <Home className="h-3 w-3" aria-hidden="true" />
              시민 포털
            </Link>
          ) : (
            <Link
              to="/admin"
              onClick={() => {
                if (!ROLE_META[currentRole].isAdminArea) setRole('ADMIN_NONSAN');
              }}
              className="inline-flex items-center gap-1 rounded-md bg-[#0E8279] hover:bg-[#149B90] px-2.5 py-1 font-semibold transition whitespace-nowrap"
            >
              <LayoutDashboard className="h-3 w-3" aria-hidden="true" />
              관리자 시연
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDemoGuideOpen(!demoGuideOpen)}
            aria-expanded={demoGuideOpen}
            className="inline-flex items-center gap-1 rounded-md bg-[#D9A75C]/20 text-[#F2D59B] border border-[#D9A75C]/40 hover:bg-[#D9A75C]/30 px-2 py-1 font-semibold transition cursor-pointer whitespace-nowrap"
          >
            <PlayCircle className="h-3 w-3" aria-hidden="true" />
            <span className="hidden md:inline">시연 가이드</span>
            <span className="tabular-nums">{completedScenarioSteps.length}/9</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="시연 데이터 초기화"
            className="inline-flex items-center gap-1 rounded-md border border-white/20 hover:bg-white/10 px-2 py-1 font-medium transition cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">{resetToast ? '초기화됨' : '초기화'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
