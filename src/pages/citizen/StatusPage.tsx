import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { APPLICATION_STATUS_META, ROLE_META } from '@/domain/transitions';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn, formatDateTime } from '@/lib/utils';

const TRACKER_STEPS = [
  { step: 1, label: '접수 완료' },
  { step: 2, label: '서류 검토' },
  { step: 3, label: '기초 평가' },
  { step: 4, label: '면접·의결' },
  { step: 5, label: '결과 발표' },
];

export function StatusPage() {
  const [searchParams] = useSearchParams();
  const { applications, myApplicationId, regions } = useNmtStore();
  const initialQuery = searchParams.get('id') ?? myApplicationId ?? 'NMT-2026-0001';
  const [queryId, setQueryId] = useState(initialQuery);
  const [searchedId, setSearchedId] = useState(initialQuery);

  const matched = applications.find(
    (a) => a.id.toUpperCase() === searchedId.trim().toUpperCase()
  );

  // Only expose own recent demo submission + 2 public sample IDs to model isolation
  const demoPresetIds = Array.from(
    new Set([myApplicationId, 'NMT-2026-0001', 'NMT-2026-0006'].filter(Boolean) as string[])
  );

  const regionName = matched
    ? regions.find((r) => r.id === matched.regionId)?.name ?? '-'
    : '-';

  const currentStepIdx = matched
    ? APPLICATION_STATUS_META[matched.status].stepIndex
    : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="space-y-2">
        <SourceBadge type="DEMO_SIMULATED" label="개인별 조회 시연" />
        <h1 className="text-3xl font-extrabold text-[#0C2535] tracking-tight">
          나의 지원현황 조회
        </h1>
        <p className="text-sm text-[#3D5A6B]">
          접수번호로 모의 지원 진행 단계와 상태 변경 이력을 확인합니다.
        </p>
      </div>

      {/* Search Card */}
      <Card className="p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchedId(queryId);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A7383]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="접수번호 입력 (예: NMT-2026-0001)"
              aria-label="접수번호"
              className="w-full rounded-xl border border-[#143B52]/20 pl-10 pr-4 py-2.5 text-sm font-medium"
            />
          </div>
          <Button type="submit" variant="primary">
            조회하기
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#5A7383] font-medium">빠른 시연 번호:</span>
          {demoPresetIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setQueryId(id);
                setSearchedId(id);
              }}
              className={cn(
                'rounded-full border px-2.5 py-1 font-semibold transition cursor-pointer tabular-nums',
                searchedId === id
                  ? 'bg-[#143B52] text-white border-[#143B52]'
                  : 'bg-[#F7F5EF] text-[#143B52] border-[#143B52]/15 hover:border-[#0E8279]'
              )}
            >
              {id}
              {id === myApplicationId && ' (최근)'}
            </button>
          ))}
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-[#5A7383]">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          정식 구축 시에는 본인 인증을 거쳐 타 지원자의 정보가 절대 노출되지 않도록 서버단에서 접근을 통제합니다.
        </p>
      </Card>

      {/* Result */}
      {!matched ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#0C2535]">
            일치하는 모의 접수번호를 찾지 못했습니다.
          </p>
          <p className="text-xs text-[#5A7383]">
            위 빠른 시연 번호를 선택하거나, 모의 온라인 신청을 통해 새 접수번호를 발급받아 보세요.
          </p>
          <Link to="/apply" className="inline-block pt-2">
            <Button variant="teal" size="sm">
              모의 신청하러 가기
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </Card>
      ) : (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#143B52]/10 pb-5">
            <div>
              <p className="text-xs font-semibold text-[#5A7383] tabular-nums">
                접수번호 {matched.id}
              </p>
              <h2 className="text-2xl font-extrabold text-[#0C2535] mt-0.5">
                {matched.applicantAlias}
              </h2>
              <p className="text-xs text-[#4C6575] mt-1">
                {matched.schoolAlias} · 희망 배정권역: <strong>{regionName}</strong>
              </p>
            </div>
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-bold',
                APPLICATION_STATUS_META[matched.status].colorClass
              )}
            >
              {APPLICATION_STATUS_META[matched.status].label}
            </span>
          </div>

          {/* 5-Stage Progress Bar */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#143B52]">진행 단계</p>
            <div className="grid grid-cols-5 gap-2">
              {TRACKER_STEPS.map((t) => {
                const done = currentStepIdx >= t.step;
                const current = currentStepIdx === t.step;
                return (
                  <div
                    key={t.step}
                    className={cn(
                      'rounded-xl p-2.5 sm:p-3 text-center border transition',
                      current
                        ? 'bg-[#0E8279] text-white border-[#0E8279] shadow-sm'
                        : done
                        ? 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30'
                        : 'bg-[#F7F5EF] text-[#7A909E] border-[#143B52]/10'
                    )}
                  >
                    <div className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                      {done ? <CheckCircle2 className="h-4 w-4" /> : t.step}
                    </div>
                    <p className="text-[11px] font-bold">{t.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {matched.linkedScholarId && (
            <div className="rounded-2xl bg-[#ECFDF9] border border-[#0E8279]/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-[#0E8279] shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#0A635C]">
                    장학생 성장 타임라인이 생성되었습니다 (시연)
                  </p>
                  <p className="text-xs text-[#0E8279]">
                    연결 ID: {matched.linkedScholarId}
                  </p>
                </div>
              </div>
              <Link to={`/journey?scholar=${matched.linkedScholarId}`}>
                <Button variant="teal" size="sm">
                  성장 여정 보기
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          )}

          {/* Status History */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#0C2535] flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
              상태 변경 이력 (시연 로그)
            </h3>
            <ol className="space-y-2.5 border-l-2 border-[#143B52]/15 pl-4 ml-1.5">
              {matched.history.map((h, i) => (
                <li key={`${h.changedAt}-${i}`} className="relative">
                  <span
                    className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#0E8279] ring-4 ring-white"
                    aria-hidden="true"
                  />
                  <div className="rounded-xl bg-[#F7F5EF]/70 border border-[#143B52]/8 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0C2535]">
                        {APPLICATION_STATUS_META[h.status].label}
                      </span>
                      <span className="text-[11px] text-[#5A7383] tabular-nums">
                        {formatDateTime(h.changedAt)} · {ROLE_META[h.changedByRole].shortLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#3D5A6B]">{h.reason}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Card>
      )}
    </div>
  );
}
