import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  BookOpen,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SourceBadge } from '@/components/ui/SourceBadge';
import {
  SCHOLAR_PHASE_META,
  VERIFICATION_STATE_META,
} from '@/domain/transitions';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn, formatEok } from '@/lib/utils';

const MACRO_STAGES = [
  { id: 1, title: '선발·예비교육', sub: '기초과학·언어 준비' },
  { id: 2, title: '입학 준비', sub: '협약·안전 체계 검토' },
  { id: 3, title: '해외 의대 6년', sub: '학기별 학업·출결 관리' },
  { id: 4, title: '국내 면허 준비', sub: '인정·예비시험·국시' },
  { id: 5, title: '지정 면 배치', sub: '지역 정착 계획 수립' },
  { id: 6, title: '6년 지역복무', sub: '논산 지역 건강 수호' },
];

export function JourneyPage() {
  const [searchParams] = useSearchParams();
  const { scholars, regions } = useNmtStore();
  const initialId = searchParams.get('scholar') ?? scholars[0]?.id ?? '';
  const [selectedId, setSelectedId] = useState(initialId);

  const scholar = scholars.find((s) => s.id === selectedId) ?? scholars[0];
  if (!scholar) return null;

  const phaseMeta = SCHOLAR_PHASE_META[scholar.phase];
  const regionName =
    regions.find((r) => r.id === scholar.regionId)?.name ?? '지정 면';
  const servicePercent = Math.min(
    100,
    Math.round((scholar.placement.completedMonths / scholar.placement.targetMonths) * 100)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <SourceBadge type="DEMO_SIMULATED" label="시뮬레이션 코호트" />
            <SourceBadge type="VERIFICATION_REQUIRED" label="면허 검증 분리 표시" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
            인재 성장여정 타임라인
          </h1>
          <p className="text-sm text-[#3D5A6B]">
            선발부터 6년 교육, 국내 면허 검증, 지역복무까지의 가상 전주기 여정을 단계별로 확인합니다.
          </p>
        </div>
      </div>

      {/* Scholar Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="시뮬레이션 장학생 선택">
        {scholars.map((s) => (
          <button
            key={s.id}
            role="tab"
            type="button"
            aria-selected={s.id === scholar.id}
            onClick={() => setSelectedId(s.id)}
            className={cn(
              'rounded-xl border px-3.5 py-2 text-left transition cursor-pointer',
              s.id === scholar.id
                ? 'bg-[#143B52] text-white border-[#143B52] shadow-md'
                : 'bg-white text-[#143B52] border-[#143B52]/12 hover:border-[#0E8279]'
            )}
          >
            <span className="block text-xs font-bold">{s.alias}</span>
            <span
              className={cn(
                'block text-[10px] mt-0.5',
                s.id === scholar.id ? 'text-[#D5F4F0]' : 'text-[#5A7383]'
              )}
            >
              {SCHOLAR_PHASE_META[s.phase].label}
            </span>
          </button>
        ))}
      </div>

      {/* Profile Header */}
      <Card className="p-6 sm:p-7 bg-gradient-to-br from-[#0C2535] to-[#143B52] text-white border-none">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#D9A75C]/25 border border-[#D9A75C]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#F2D59B]">
                {scholar.cohortLabel}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#D5F4F0]">
                우선 배정: {regionName}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{scholar.alias}</h2>
            <p className="text-xs sm:text-sm text-[#F7F5EF]/80">
              {scholar.universityLabel} · 가상 진입 연도 {scholar.simulatedEntryYear}년
            </p>
          </div>
          <div className="text-left sm:text-right space-y-1">
            <p className="text-[11px] text-[#D5F4F0]">현재 단계 (시뮬레이션)</p>
            <p className="text-xl font-extrabold text-[#E4BC7C]">{phaseMeta.label}</p>
            <p className="text-xs text-[#F7F5EF]/75 tabular-nums">
              가상 누적 집행: {formatEok(scholar.simulatedSpent)} / 약정 {formatEok(scholar.totalPlannedSupport)}
            </p>
          </div>
        </div>
      </Card>

      {/* 6-Stage Macro Timeline */}
      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-[#0C2535]">6단계 전주기 진행 상태</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MACRO_STAGES.map((m) => {
            const done = phaseMeta.macroStage > m.id || scholar.phase === 'COMPLETED';
            const current = phaseMeta.macroStage === m.id && scholar.phase !== 'COMPLETED';
            return (
              <div
                key={m.id}
                className={cn(
                  'rounded-2xl p-3.5 border transition flex flex-col justify-between gap-2',
                  current
                    ? 'bg-[#ECFDF9] border-[#0E8279] ring-2 ring-[#0E8279]/20'
                    : done
                    ? 'bg-[#143B52] text-white border-[#143B52]'
                    : 'bg-[#F7F5EF] border-[#143B52]/10 text-[#6B8292]'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold">0{m.id}</span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#E4BC7C]" />
                  ) : current ? (
                    <Clock className="h-4 w-4 text-[#0E8279]" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-slate-300" />
                  )}
                </div>
                <div>
                  <p className={cn('text-xs font-bold', done ? 'text-white' : current ? 'text-[#0C2535]' : 'text-[#5A7383]')}>
                    {m.title}
                  </p>
                  <p className={cn('text-[10px] mt-0.5', done ? 'text-[#D5F4F0]' : 'text-[#6B8292]')}>
                    {m.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Study Terms & Alerts */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0C2535] flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
                학기별 성장 요약 (가상)
              </h3>
              <SourceBadge type="DEMO_SIMULATED" />
            </div>
            <div className="space-y-2.5">
              {scholar.studyTerms.map((term) => (
                <div
                  key={term.id}
                  className="rounded-xl border border-[#143B52]/10 bg-[#F7F5EF]/60 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0C2535]">{term.term}</p>
                    <span className="text-xs font-semibold text-[#0E8279] tabular-nums">
                      출석 {term.attendanceRate}% · 성취 {term.gpaLabel}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#143B52]/10 overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        term.status === 'CAUTION' ? 'bg-amber-500' : 'bg-[#0E8279]'
                      )}
                      style={{ width: `${term.progressPercent}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#4C6575]">{term.note}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#FBF4E7] border border-[#D9A75C]/30 p-3.5 text-xs text-[#6E4D19] space-y-1">
              <p><strong>다음 마일스톤:</strong> {scholar.nextMilestone}</p>
              <p><strong>담당자 메모(시연):</strong> {scholar.mentorNote}</p>
            </div>
          </Card>

          {scholar.alerts.length > 0 && (
            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-[#0C2535] flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                학업·출결 조기경보 (가상)
              </h3>
              {scholar.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={cn(
                    'rounded-xl border p-3.5 text-xs space-y-1',
                    alert.status === 'OPEN'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-[#ECFDF9] border-[#0E8279]/25 text-[#0A635C]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong>{alert.title}</strong>
                    <span className="font-bold">
                      {alert.status === 'OPEN' ? '확인·조치 대기' : '조치 완료(시연)'}
                    </span>
                  </div>
                  <p>{alert.description}</p>
                  {alert.resolutionMemo && (
                    <p className="pt-1 font-semibold">대응 기록: {alert.resolutionMemo}</p>
                  )}
                </div>
              ))}
            </Card>
          )}
        </div>

        {/* Credential Separation & Service Placement */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0C2535] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#143B52]" aria-hidden="true" />
                면허·자격 공식 검증 상태
              </h3>
            </div>
            <p className="text-[11px] text-[#5A7383] leading-relaxed">
              해외 의대 인정 및 면허 취득은 공식 자격 확인 없이 완료로 표시할 수 없도록
              3단계 상태를 분리 관리합니다.
            </p>
            <div className="space-y-2.5">
              {scholar.credentials.map((cred) => {
                const meta = VERIFICATION_STATE_META[cred.status];
                return (
                  <div
                    key={cred.id}
                    className="rounded-xl border border-[#143B52]/10 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0C2535]">{cred.label}</span>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                          meta.colorClass
                        )}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5A7383]">{cred.evidenceNote}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0C2535] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
              지역복무 배치 현황 (가상)
            </h3>
            <div className="space-y-2 text-xs text-[#334E5E]">
              <p><strong>배치 권역:</strong> {regionName}</p>
              <p><strong>기관(가칭):</strong> {scholar.placement.institutionAlias}</p>
              <p>
                <strong>복무 경과:</strong>{' '}
                <span className="tabular-nums font-bold text-[#143B52]">
                  {scholar.placement.completedMonths}개월 / {scholar.placement.targetMonths}개월
                </span>
              </p>
              <div className="h-2.5 w-full rounded-full bg-[#143B52]/10 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-[#0E8279]"
                  style={{ width: `${servicePercent}%` }}
                />
              </div>
              <p className="text-[11px] text-[#5A7383] pt-1">{scholar.placement.note}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
