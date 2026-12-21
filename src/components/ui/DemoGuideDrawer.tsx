import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, X } from 'lucide-react';
import { DEMO_SCENARIO_STEPS } from '@/data/mock/seed';
import { ROLE_META } from '@/domain/transitions';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

export function DemoGuideDrawer() {
  const navigate = useNavigate();
  const {
    demoGuideOpen,
    setDemoGuideOpen,
    completedScenarioSteps,
    toggleScenarioStep,
    setRole,
  } = useNmtStore();

  if (!demoGuideOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="9단계 시연 시나리오 가이드"
      className="no-print fixed bottom-20 lg:bottom-4 right-4 z-50 w-[min(92vw,396px)] max-h-[74vh] flex flex-col rounded-2xl bg-white border border-[#143B52]/15 shadow-2xl overflow-hidden"
    >
      <div className="bg-[#0C2535] text-white px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-[#E4BC7C]">발표·설명회 시연 체크리스트</p>
          <p className="text-[11px] text-[#F7F5EF]/75">
            진행 {completedScenarioSteps.length} / {DEMO_SCENARIO_STEPS.length} 단계 완료
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDemoGuideOpen(false)}
          aria-label="가이드 닫기"
          className="rounded-lg p-1 hover:bg-white/10 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {DEMO_SCENARIO_STEPS.map((s) => {
          const done = completedScenarioSteps.includes(s.step);
          return (
            <div
              key={s.step}
              className={cn(
                'rounded-xl border p-3 text-xs transition',
                done
                  ? 'bg-[#ECFDF9] border-[#0E8279]/30'
                  : 'bg-[#F7F5EF]/70 border-[#143B52]/10'
              )}
            >
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => toggleScenarioStep(s.step)}
                  className="mt-0.5 shrink-0 cursor-pointer"
                  aria-label={`${s.step}단계 완료 표시 전환`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#0E8279]" />
                  ) : (
                    <Circle className="h-4 w-4 text-[#8DA0AC]" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'font-bold',
                      done ? 'text-[#0A635C] line-through' : 'text-[#0C2535]'
                    )}
                  >
                    {s.step}. {s.title}
                  </p>
                  <p className="text-[11px] text-[#4C6575] mt-0.5">{s.description}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setRole(s.roleHint);
                      navigate(s.route);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#0E8279] hover:underline cursor-pointer"
                  >
                    바로 이동 ({ROLE_META[s.roleHint].shortLabel})
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
