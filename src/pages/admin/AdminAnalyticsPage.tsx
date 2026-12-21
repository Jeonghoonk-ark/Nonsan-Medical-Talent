import { useMemo, useState } from 'react';
import { FileWarning, Save, CheckCircle2 } from 'lucide-react';
import { NonsanMap, type RegionStat } from '@/components/map/NonsanMap';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

export function AdminAnalyticsPage() {
  const {
    regions,
    applications,
    scholars,
    policyVerifications,
    currentRole,
    updatePolicyVerificationNote,
  } = useNmtStore();

  const [selectedRegionId, setSelectedRegionId] = useState(regions[0]?.id ?? 'gwangseok');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const statsByRegion = useMemo(() => {
    const map: Record<string, RegionStat> = {};
    for (const r of regions) {
      const regionApps = applications.filter((a) => a.regionId === r.id);
      const regionScholars = scholars.filter((s) => s.regionId === r.id);
      map[r.id] = {
        applicants: regionApps.length,
        selected: regionApps.filter((a) => a.status === 'SELECTED').length,
        scholars: regionScholars.length,
        serving: regionScholars.filter(
          (s) => s.phase === 'SERVING' || s.phase === 'COMPLETED'
        ).length,
      };
    }
    return map;
  }, [regions, applications, scholars]);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <SourceBadge type="DEMO_SIMULATED" label="실시간 지역 KPI 시뮬레이션" />
          <SourceBadge type="VERIFICATION_REQUIRED" label="7대 정책 전제 검증" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
          지역·성과 분석 및 정책 검증
        </h1>
        <p className="text-xs sm:text-sm text-[#4C6575]">
          우선 5개 면별 지원·선발·복무 현황과 사업 추진 전 공식 확인이 필요한 정책 전제를 점검합니다.
        </p>
      </div>

      <NonsanMap
        regions={regions}
        selectedRegionId={selectedRegionId}
        onSelectRegion={setSelectedRegionId}
        statsByRegion={statsByRegion}
        compact
      />

      {/* Policy Verification Table */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0C2535] flex items-center gap-2">
            <FileWarning className="h-5 w-5 text-rose-600" aria-hidden="true" />
            정책 전제 검증 관리 목록
          </h2>
          <SourceBadge type="VERIFICATION_REQUIRED" />
        </div>

        {feedback && (
          <div
            role="status"
            className={cn(
              'rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center gap-2',
              feedback.ok
                ? 'bg-[#ECFDF9] border-[#0E8279]/30 text-[#0A635C]'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            )}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className="space-y-3">
          {policyVerifications.map((pv) => (
            <div
              key={pv.id}
              className="rounded-xl border border-[#143B52]/10 bg-[#F7F5EF]/60 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0C2535]">{pv.topic}</h3>
                  <p className="text-xs text-[#4C6575]">{pv.claim}</p>
                </div>
                <SourceBadge
                  type="VERIFICATION_REQUIRED"
                  label={
                    pv.pocStatus === 'UNCONFIRMED'
                      ? '미확정'
                      : pv.pocStatus === 'PROPOSED_ONLY'
                      ? '제안 단계'
                      : '재확인 필요'
                  }
                />
              </div>
              <p className="text-[11px] text-[#143B52]">
                <strong>필요 확인:</strong> {pv.requiredAction} ({pv.sourceNote})
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={notes[pv.id] ?? pv.lastCheckedNote}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [pv.id]: e.target.value }))
                  }
                  aria-label={`${pv.topic} 점검 메모`}
                  className="flex-1 rounded-lg border border-[#143B52]/20 bg-white px-3 py-1.5 text-xs"
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentRole !== 'ADMIN_NONSAN'}
                  onClick={() => {
                    const res = updatePolicyVerificationNote(
                      pv.id,
                      notes[pv.id] ?? pv.lastCheckedNote
                    );
                    setFeedback({ ok: res.ok, msg: res.message });
                  }}
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  메모 저장
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
