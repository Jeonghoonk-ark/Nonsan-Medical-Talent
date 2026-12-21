import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert,
  ArrowRight,
  Lock,
  Plus,
  CalendarDays,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { ModalDrawer } from '@/components/ui/ModalDrawer';
import {
  APPLICATION_ALLOWED_TRANSITIONS,
  APPLICATION_STATUS_META,
  ROLE_META,
  canRoleTransitionApplication,
} from '@/domain/transitions';
import type { ApplicationStatus, ReviewRecord } from '@/domain/types';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn, formatDate, formatDateTime } from '@/lib/utils';

export function AdminApplicationsPage() {
  const {
    cohorts,
    applications,
    regions,
    currentRole,
    transitionApplicationStatus,
    addReviewRecord,
    createCohort,
    toggleCohortStatus,
  } = useNmtStore();

  const [activeTab, setActiveTab] = useState<'APPLICANTS' | 'COHORTS'>('APPLICANTS');
  const [cohortLabel, setCohortLabel] = useState('');
  const [cohortYear, setCohortYear] = useState(2028);
  const [cohortTarget, setCohortTarget] = useState(5);
  const [cohortStart, setCohortStart] = useState('2028-03 (예시)');
  const [cohortEnd, setCohortEnd] = useState('2034-02 (예시)');
  const [cohortFeedback, setCohortFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const [targetStatus, setTargetStatus] = useState<ApplicationStatus | ''>('');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [reviewScore, setReviewScore] = useState(90);
  const [reviewRec, setReviewRec] = useState<ReviewRecord['recommendation']>('PASS');
  const [reviewComment, setReviewComment] = useState('지역 의료복무 의지 및 기초학력 준비 양호(시연).');

  const selectedApp = applications.find((a) => a.id === selectedAppId) ?? null;

  const filtered = applications.filter((a) => {
    const matchSearch =
      !search.trim() ||
      a.id.toLowerCase().includes(search.toLowerCase()) ||
      a.applicantAlias.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchRegion = regionFilter === 'ALL' || a.regionId === regionFilter;
    return matchSearch && matchStatus && matchRegion;
  });

  const allowedNext = selectedApp
    ? APPLICATION_ALLOWED_TRANSITIONS[selectedApp.status] ?? []
    : [];

  const handleOpenDrawer = (id: string) => {
    setSelectedAppId(id);
    setFeedback(null);
    setReason('');
    const app = applications.find((a) => a.id === id);
    const next = app ? APPLICATION_ALLOWED_TRANSITIONS[app.status]?.[0] ?? '' : '';
    setTargetStatus(next);
  };

  const handleTransition = () => {
    if (!selectedApp || !targetStatus) return;
    const res = transitionApplicationStatus(
      selectedApp.id,
      targetStatus,
      reason || `${APPLICATION_STATUS_META[targetStatus].label} 처리(시연)`
    );
    setFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) {
      setReason('');
      const nextAfter = APPLICATION_ALLOWED_TRANSITIONS[targetStatus]?.[0] ?? '';
      setTargetStatus(nextAfter);
    }
  };

  const handleAddReview = () => {
    if (!selectedApp) return;
    const stage: ReviewRecord['stage'] =
      selectedApp.status === 'ASSESSMENT'
        ? 'ASSESSMENT'
        : selectedApp.status === 'INTERVIEW'
        ? 'INTERVIEW'
        : selectedApp.status === 'DECISION_PENDING'
        ? 'DECISION_PENDING'
        : 'DOC_REVIEW';

    const res = addReviewRecord(selectedApp.id, {
      stage,
      reviewerAlias: ROLE_META[currentRole].shortLabel + '(가상)',
      score: reviewScore,
      maxScore: 100,
      recommendation: reviewRec,
      comment: reviewComment,
    });
    setFeedback({ ok: res.ok, msg: res.message });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-2">
            <SourceBadge type="DEMO_SIMULATED" label="가상 심사·선발 시연" />
            <span className="inline-flex items-center gap-1 rounded-full bg-[#143B52] text-white px-2.5 py-0.5 text-[11px] font-bold">
              현재 권한: {ROLE_META[currentRole].shortLabel}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
            지원자·선발 관리
          </h1>
          <p className="text-xs sm:text-sm text-[#4C6575]">
            접수 건을 검토·평가하고 최종선정(시연) 시 장학생 성장 타임라인이 자동 생성됩니다.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-print flex items-center gap-2 border-b border-[#143B52]/12 pb-2" role="tablist" aria-label="선발 관리 탭">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'APPLICANTS'}
          onClick={() => setActiveTab('APPLICANTS')}
          className={cn(
            'rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer',
            activeTab === 'APPLICANTS'
              ? 'bg-[#143B52] text-white shadow-sm'
              : 'text-[#4C6575] hover:bg-white hover:text-[#0C2535]'
          )}
        >
          지원자·선발 심사 ({applications.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'COHORTS'}
          onClick={() => setActiveTab('COHORTS')}
          className={cn(
            'rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer',
            activeTab === 'COHORTS'
              ? 'bg-[#0E8279] text-white shadow-sm'
              : 'text-[#4C6575] hover:bg-white hover:text-[#0C2535]'
          )}
        >
          모집·기수 관리 ({cohorts.length})
        </button>
      </div>

      {activeTab === 'COHORTS' ? (
        <div className="space-y-5">
          {cohortFeedback && (
            <div
              role="status"
              className={cn(
                'rounded-xl border px-4 py-3 text-xs font-bold flex items-center gap-2',
                cohortFeedback.ok
                  ? 'bg-[#ECFDF9] border-[#0E8279]/30 text-[#0A635C]'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              )}
            >
              {cohortFeedback.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              )}
              <span>{cohortFeedback.msg}</span>
            </div>
          )}

          {/* Create Cohort Form */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
                새 시연 기수 생성
              </h2>
              {currentRole !== 'ADMIN_NONSAN' && (
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                  논산시 사업담당자 권한 필요
                </span>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                value={cohortLabel}
                onChange={(e) => setCohortLabel(e.target.value)}
                placeholder="기수명 (예: 시연 3기)"
                aria-label="기수명"
                className="rounded-xl border border-[#143B52]/20 px-3 py-2 text-xs sm:text-sm"
              />
              <input
                type="number"
                min={2026}
                max={2040}
                value={cohortYear}
                onChange={(e) => setCohortYear(Number(e.target.value) || 2028)}
                aria-label="모집 연도"
                className="rounded-xl border border-[#143B52]/20 px-3 py-2 text-xs sm:text-sm tabular-nums"
              />
              <input
                type="number"
                min={1}
                max={50}
                value={cohortTarget}
                onChange={(e) => setCohortTarget(Number(e.target.value) || 5)}
                aria-label="목표 인원"
                placeholder="목표 인원"
                className="rounded-xl border border-[#143B52]/20 px-3 py-2 text-xs sm:text-sm tabular-nums"
              />
              <input
                value={cohortStart}
                onChange={(e) => setCohortStart(e.target.value)}
                placeholder="시작 기간(예시)"
                aria-label="시작 기간"
                className="rounded-xl border border-[#143B52]/20 px-3 py-2 text-xs sm:text-sm"
              />
              <Button
                variant="teal"
                disabled={currentRole !== 'ADMIN_NONSAN'}
                onClick={() => {
                  const res = createCohort({
                    label: cohortLabel || `시연 ${cohorts.length + 1}기 (가상)`,
                    year: cohortYear,
                    targetCount: cohortTarget,
                    startPeriod: cohortStart,
                    endPeriod: cohortEnd,
                  });
                  setCohortFeedback({ ok: res.ok, msg: res.message });
                  if (res.ok) {
                    setCohortLabel('');
                    setCohortYear((y) => y + 1);
                    setCohortEnd(`${cohortYear + 7}-02 (예시)`);
                  }
                }}
                className="justify-center"
              >
                기수 추가
              </Button>
            </div>
          </Card>

          {/* Cohort Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cohorts.map((c) => {
              const linkedApps = applications.filter((a) => a.cohortId === c.id).length;
              const statusLabel =
                c.status === 'RECRUITING_DEMO'
                  ? '모집 중(시연)'
                  : c.status === 'ACTIVE_SIM'
                  ? '진행 중(가상)'
                  : c.status === 'COMPLETED_SIM'
                  ? '완료(가상)'
                  : '예정(가상)';
              const statusClass =
                c.status === 'RECRUITING_DEMO'
                  ? 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30'
                  : c.status === 'ACTIVE_SIM'
                  ? 'bg-[#143B52] text-white border-[#143B52]'
                  : 'bg-[#FBF4E7] text-[#8F6320] border-[#D9A75C]/40';

              return (
                <Card key={c.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A7383] tabular-nums">
                        <CalendarDays className="h-3.5 w-3.5 text-[#0E8279]" aria-hidden="true" />
                        {c.year}년 기수
                      </span>
                      <span className={cn('rounded-full border px-2.5 py-0.5 text-[10px] font-bold', statusClass)}>
                        {statusLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#0C2535]">{c.label}</h3>
                    <div className="text-xs text-[#4C6575] space-y-1">
                      <p>기간(예시): {c.startPeriod} ~ {c.endPeriod}</p>
                      <p className="tabular-nums">
                        목표 선발: <strong className="text-[#0C2535]">{c.targetCount}명</strong> · 연결 접수: <strong className="text-[#0E8279]">{linkedApps}건</strong>
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentRole !== 'ADMIN_NONSAN'}
                    onClick={() => {
                      const res = toggleCohortStatus(c.id);
                      setCohortFeedback({ ok: res.ok, msg: res.message });
                    }}
                    className="w-full justify-center"
                  >
                    상태 순환 변경 (예정→모집→진행)
                  </Button>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
      <>
      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A7383]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="접수번호 또는 가명 검색..."
            aria-label="지원자 검색"
            className="w-full rounded-xl border border-[#143B52]/20 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="상태 필터"
          className="rounded-xl border border-[#143B52]/20 px-3 py-2 text-sm bg-white"
        >
          <option value="ALL">전체 상태 ({applications.length})</option>
          {Object.entries(APPLICATION_STATUS_META).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          aria-label="지역 필터"
          className="rounded-xl border border-[#143B52]/20 px-3 py-2 text-sm bg-white"
        >
          <option value="ALL">전체 면</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </Card>

      {/* Table (Desktop) / Cards (Mobile) */}
      <Card className="overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F5EF] border-b border-[#143B52]/10 text-xs font-bold text-[#143B52]">
              <tr>
                <th className="px-4 py-3">접수번호</th>
                <th className="px-4 py-3">지원자(가명)</th>
                <th className="px-4 py-3">희망 면</th>
                <th className="px-4 py-3">거주/재학</th>
                <th className="px-4 py-3">상태</th>
                <th className="px-4 py-3">제출일</th>
                <th className="px-4 py-3 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#143B52]/8">
              {filtered.map((app) => {
                const regionName = regions.find((r) => r.id === app.regionId)?.name ?? '-';
                const meta = APPLICATION_STATUS_META[app.status];
                return (
                  <tr key={app.id} className="hover:bg-[#F7F5EF]/50 transition">
                    <td className="px-4 py-3 font-semibold text-xs text-[#143B52] tabular-nums">
                      {app.id}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#0C2535]">
                      {app.applicantAlias}
                      {app.linkedScholarId && (
                        <span className="ml-2 text-[10px] font-bold text-[#0E8279] bg-[#ECFDF9] px-1.5 py-0.5 rounded">
                          장학생 연결
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">{regionName}</td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      {app.residenceYears}년 / {app.schoolingYears}년
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                          meta.colorClass
                        )}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5A7383] tabular-nums">
                      {formatDate(app.submittedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => handleOpenDrawer(app.id)}>
                        검토·심사
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-[#143B52]/10">
          {filtered.map((app) => {
            const regionName = regions.find((r) => r.id === app.regionId)?.name ?? '-';
            const meta = APPLICATION_STATUS_META[app.status];
            return (
              <div key={app.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#5A7383] tabular-nums">{app.id}</p>
                    <p className="text-base font-bold text-[#0C2535]">{app.applicantAlias}</p>
                  </div>
                  <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-bold', meta.colorClass)}>
                    {meta.shortLabel}
                  </span>
                </div>
                <p className="text-xs text-[#4C6575]">
                  {regionName} · 거주 {app.residenceYears}년 / 재학 {app.schoolingYears}년
                </p>
                <Button variant="outline" size="sm" className="w-full justify-center" onClick={() => handleOpenDrawer(app.id)}>
                  상세 검토 및 심사
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
      </>
      )}

      {/* Review & Decision Drawer */}
      <ModalDrawer
        open={Boolean(selectedApp)}
        onClose={() => setSelectedAppId(null)}
        title={selectedApp ? `${selectedApp.applicantAlias} 심사·관리` : ''}
        subtitle={
          selectedApp
            ? `${selectedApp.id} · ${selectedApp.schoolAlias} · ${
                regions.find((r) => r.id === selectedApp.regionId)?.name ?? ''
              }`
            : ''
        }
      >
        {selectedApp && (
          <>
            {feedback && (
              <div
                role="status"
                className={cn(
                  'rounded-xl border px-4 py-3 text-xs font-bold flex items-center gap-2',
                  feedback.ok
                    ? 'bg-[#ECFDF9] border-[#0E8279]/30 text-[#0A635C]'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                )}
              >
                {feedback.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.msg}</span>
              </div>
            )}

            <Card className="p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0C2535]">현재 상태</span>
                <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-bold', APPLICATION_STATUS_META[selectedApp.status].colorClass)}>
                  {APPLICATION_STATUS_META[selectedApp.status].label}
                </span>
              </div>
              <p className="text-[#334E5E] leading-relaxed pt-1">
                <strong>지원 동기(예시):</strong> {selectedApp.motivationSummary}
              </p>
              <p className="text-[#5A7383]">
                거주 {selectedApp.residenceYears}년 · 관내 재학 {selectedApp.schoolingYears}년 · 보호자 가상확인 {selectedApp.guardianConfirmed ? '완료' : '미완료'}
              </p>
              {selectedApp.linkedScholarId && (
                <div className="pt-2">
                  <Link
                    to={`/admin/scholars?id=${selectedApp.linkedScholarId}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0E8279] hover:underline"
                  >
                    연결된 장학생 타임라인({selectedApp.linkedScholarId}) 열기
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </Card>

            {/* Stage Transition Box */}
            <Card className="p-4 space-y-3">
              <h3 className="text-sm font-bold text-[#0C2535] flex items-center gap-1.5">
                <ClipboardCheck className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
                심사 단계 전환 (시연)
              </h3>
              {allowedNext.length === 0 ? (
                <p className="text-xs text-[#5A7383]">최종 처리 완료된 상태입니다.</p>
              ) : (
                <>
                  <div className="space-y-2">
                    <label htmlFor="transition-select" className="text-xs font-semibold text-[#143B52]">
                      다음 상태 선택
                    </label>
                    <select
                      id="transition-select"
                      value={targetStatus}
                      onChange={(e) => setTargetStatus(e.target.value as ApplicationStatus)}
                      className="w-full rounded-xl border border-[#143B52]/20 px-3 py-2 text-sm bg-white"
                    >
                      {allowedNext.map((st) => {
                        const perm = canRoleTransitionApplication(currentRole, st);
                        return (
                          <option key={st} value={st}>
                            {APPLICATION_STATUS_META[st].label}
                            {!perm.allowed ? ' (권한 제한)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="transition-reason" className="text-xs font-semibold text-[#143B52]">
                      변경 사유 (감사로그 기록)
                    </label>
                    <input
                      id="transition-reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="예: 시연 기준 서류 적격 확인 / 위원회 선정 의결"
                      className="w-full rounded-xl border border-[#143B52]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  {targetStatus && !canRoleTransitionApplication(currentRole, targetStatus).allowed && (
                    <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      {canRoleTransitionApplication(currentRole, targetStatus).reason}
                    </p>
                  )}
                  <Button
                    variant={targetStatus === 'SELECTED' ? 'teal' : 'primary'}
                    onClick={handleTransition}
                    disabled={
                      !targetStatus ||
                      !canRoleTransitionApplication(currentRole, targetStatus).allowed
                    }
                    className="w-full justify-center"
                  >
                    {targetStatus === 'SELECTED'
                      ? '최종 선정(시연) 확정 및 장학생 자동 생성'
                      : '상태 변경 실행'}
                  </Button>
                </>
              )}
            </Card>

            {/* Review Record Box */}
            <Card className="p-4 space-y-3">
              <h3 className="text-sm font-bold text-[#0C2535]">평가 의견 기록 (가상)</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-[#4C6575]">점수 (0~100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={reviewScore}
                    onChange={(e) => setReviewScore(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#143B52]/20 px-2.5 py-1.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#4C6575]">추천 의견</label>
                  <select
                    value={reviewRec}
                    onChange={(e) => setReviewRec(e.target.value as ReviewRecord['recommendation'])}
                    className="w-full rounded-lg border border-[#143B52]/20 px-2.5 py-1.5 text-sm bg-white"
                  >
                    <option value="PASS">적합(PASS)</option>
                    <option value="HOLD">보류(HOLD)</option>
                    <option value="FAIL">미흡(FAIL)</option>
                  </select>
                </div>
              </div>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full rounded-lg border border-[#143B52]/20 px-3 py-2 text-xs"
              />
              <Button variant="secondary" size="sm" onClick={handleAddReview}>
                평가 기록 저장
              </Button>

              {selectedApp.reviews.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#143B52]/10">
                  {selectedApp.reviews.map((r) => (
                    <div key={r.id} className="rounded-lg bg-[#F7F5EF] p-2.5 text-xs">
                      <div className="flex justify-between font-bold text-[#0C2535]">
                        <span>{r.reviewerAlias} · {r.stage}</span>
                        <span className="text-[#0E8279] tabular-nums">{r.score}/{r.maxScore} ({r.recommendation})</span>
                      </div>
                      <p className="text-[11px] text-[#4C6575] mt-0.5">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* History */}
            <Card className="p-4 space-y-2">
              <h3 className="text-xs font-bold text-[#0C2535]">변경 이력</h3>
              <div className="space-y-1.5">
                {selectedApp.history.map((h, idx) => (
                  <div key={`${h.changedAt}-${idx}`} className="text-[11px] text-[#4C6575] flex flex-wrap justify-between gap-1 border-b border-[#143B52]/6 pb-1.5">
                    <span>
                      <strong className="text-[#143B52]">{APPLICATION_STATUS_META[h.status].shortLabel}</strong> — {h.reason}
                    </span>
                    <span className="tabular-nums text-[10px]">{formatDateTime(h.changedAt)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </ModalDrawer>
    </div>
  );
}
