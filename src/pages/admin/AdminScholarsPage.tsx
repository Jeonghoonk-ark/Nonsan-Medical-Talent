import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Lock,
  BookOpen,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import {
  ROLE_META,
  SCHOLAR_PHASE_META,
  SCHOLAR_PHASE_ORDER,
  VERIFICATION_STATE_META,
  canTransitionScholarPhase,
} from '@/domain/transitions';
import type { ScholarPhase, VerificationState } from '@/domain/types';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn, formatEok } from '@/lib/utils';

export function AdminScholarsPage() {
  const [searchParams] = useSearchParams();
  const {
    scholars,
    regions,
    currentRole,
    transitionScholarPhase,
    updateCredentialMilestone,
    resolveAcademicAlert,
    updatePlacement,
  } = useNmtStore();

  const initialId = searchParams.get('id') ?? scholars[0]?.id ?? '';
  const [selectedId, setSelectedId] = useState(initialId);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [phaseMemo, setPhaseMemo] = useState('');
  const [alertMemos, setAlertMemos] = useState<Record<string, string>>({});

  const scholar = scholars.find((s) => s.id === selectedId) ?? scholars[0];
  if (!scholar) return null;

  const [targetPhase, setTargetPhase] = useState<ScholarPhase>(scholar.phase);
  const [completedMonthsInput, setCompletedMonthsInput] = useState(
    scholar.placement.completedMonths
  );
  const [institutionInput, setInstitutionInput] = useState(
    scholar.placement.institutionAlias
  );

  const handleSelectScholar = (id: string) => {
    setSelectedId(id);
    setFeedback(null);
    const found = scholars.find((s) => s.id === id);
    if (found) {
      setTargetPhase(found.phase);
      setCompletedMonthsInput(found.placement.completedMonths);
      setInstitutionInput(found.placement.institutionAlias);
    }
  };

  const phaseCheck = canTransitionScholarPhase(scholar, targetPhase, currentRole);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <SourceBadge type="DEMO_SIMULATED" label="장학생 전주기 관리 시연" />
          <span className="inline-flex items-center rounded-full bg-[#143B52] text-white px-2.5 py-0.5 text-[11px] font-bold">
            현재 권한: {ROLE_META[currentRole].shortLabel}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
          장학생·면허·지역복무 관리
        </h1>
        <p className="text-xs sm:text-sm text-[#4C6575]">
          학업 경보 대응, 3단계 공식 자격 검증 가드레일, 복무 배치 시뮬레이션을 관리합니다.
        </p>
      </div>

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
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.msg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Scholar List */}
        <div className="lg:col-span-4 space-y-2.5">
          {scholars.map((s) => {
            const openCount = s.alerts.filter((a) => a.status === 'OPEN').length;
            const regionName = regions.find((r) => r.id === s.regionId)?.name ?? '-';
            const active = s.id === scholar.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectScholar(s.id)}
                className="w-full text-left cursor-pointer"
              >
                <Card
                  hoverable
                  className={cn(
                    'p-4 space-y-2 transition',
                    active && 'ring-2 ring-[#0E8279] border-[#0E8279] bg-[#ECFDF9]/30'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold text-[#5A7383] tabular-nums">{s.id}</p>
                      <p className="text-sm font-extrabold text-[#0C2535]">{s.alias}</p>
                    </div>
                    {openCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                        <AlertTriangle className="h-3 w-3" />
                        경보 {openCount}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#4C6575]">{regionName} · {s.cohortLabel}</span>
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                        SCHOLAR_PHASE_META[s.phase].colorClass
                      )}
                    >
                      {SCHOLAR_PHASE_META[s.phase].label}
                    </span>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>

        {/* Scholar Detail Workspace */}
        <div className="lg:col-span-8 space-y-5">
          {/* Summary + Phase Transition */}
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#143B52]/10 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#0C2535]">{scholar.alias}</h2>
                <p className="text-xs text-[#4C6575] mt-0.5">
                  {scholar.universityLabel} · 지원 약정 {formatEok(scholar.totalPlannedSupport)} (집행 모의 {formatEok(scholar.simulatedSpent)})
                </p>
              </div>
              <span className={cn('rounded-full border px-3 py-1 text-xs font-bold', SCHOLAR_PHASE_META[scholar.phase].colorClass)}>
                {SCHOLAR_PHASE_META[scholar.phase].label}
              </span>
            </div>

            <div className="grid sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5 space-y-1">
                <label htmlFor="scholar-phase-select" className="text-xs font-bold text-[#143B52]">
                  성장 단계 전환
                </label>
                <select
                  id="scholar-phase-select"
                  value={targetPhase}
                  onChange={(e) => setTargetPhase(e.target.value as ScholarPhase)}
                  className="w-full rounded-xl border border-[#143B52]/20 px-3 py-2 text-sm bg-white"
                >
                  {SCHOLAR_PHASE_ORDER.map((p) => (
                    <option key={p} value={p}>
                      {SCHOLAR_PHASE_META[p].label} ({SCHOLAR_PHASE_META[p].macroLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4 space-y-1">
                <label htmlFor="scholar-phase-memo" className="text-xs font-bold text-[#143B52]">
                  메모 (선택)
                </label>
                <input
                  id="scholar-phase-memo"
                  value={phaseMemo}
                  onChange={(e) => setPhaseMemo(e.target.value)}
                  placeholder="전환 사유/코멘트"
                  className="w-full rounded-xl border border-[#143B52]/20 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <Button
                  variant="primary"
                  disabled={!phaseCheck.allowed || targetPhase === scholar.phase}
                  onClick={() => {
                    const res = transitionScholarPhase(scholar.id, targetPhase, phaseMemo);
                    setFeedback({ ok: res.ok, msg: res.message });
                    if (res.ok) setPhaseMemo('');
                  }}
                  className="w-full justify-center"
                >
                  단계 적용
                </Button>
              </div>
            </div>

            {!phaseCheck.allowed && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                <Lock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{phaseCheck.reason}</span>
              </div>
            )}
          </Card>

          {/* Academic Risk Alerts */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              학업·출결 조기경보 및 조치 기록 (시연)
            </h3>
            {scholar.alerts.length === 0 ? (
              <p className="text-xs text-[#5A7383] rounded-xl bg-[#F7F5EF] p-3">
                등록된 학업 위험 경보가 없습니다.
              </p>
            ) : (
              scholar.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={cn(
                    'rounded-xl border p-4 space-y-3',
                    alert.status === 'OPEN'
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-[#ECFDF9]/60 border-[#0E8279]/25'
                  )}
                >
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-[#0C2535]">{alert.title}</p>
                      <p className="text-[#4C6575] mt-0.5">{alert.description}</p>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0',
                        alert.status === 'OPEN'
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-[#0E8279] text-white'
                      )}
                    >
                      {alert.status === 'OPEN' ? '조치 대기' : '해결 완료'}
                    </span>
                  </div>

                  {alert.status === 'OPEN' ? (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        value={alertMemos[alert.id] ?? ''}
                        onChange={(e) =>
                          setAlertMemos((prev) => ({ ...prev, [alert.id]: e.target.value }))
                        }
                        placeholder="대응 조치 기록 입력 (예: 1:1 튜터링 및 상담 완료)"
                        className="flex-1 rounded-lg border border-[#143B52]/20 bg-white px-3 py-2 text-xs"
                      />
                      <Button
                        variant="teal"
                        size="sm"
                        onClick={() => {
                          const memo =
                            alertMemos[alert.id] || '담당자 유선 상담 및 보완학습 연계 완료(시연)';
                          const res = resolveAcademicAlert(scholar.id, alert.id, memo);
                          setFeedback({ ok: res.ok, msg: res.message });
                        }}
                      >
                        조치 완료 기록
                      </Button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#0A635C] font-semibold">
                      기록된 조치: {alert.resolutionMemo}
                    </p>
                  )}
                </div>
              ))
            )}
          </Card>

          {/* 3-Step Credential Verification Guardrail */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#143B52]" aria-hidden="true" />
                면허 준비 · 3단계 공식 검증 (가상)
              </h3>
              <SourceBadge type="VERIFICATION_REQUIRED" label="미확인 시 면허단계 제한" />
            </div>
            <div className="space-y-2.5">
              {scholar.credentials.map((cred) => (
                <div
                  key={cred.id}
                  className="rounded-xl border border-[#143B52]/10 bg-[#F7F5EF]/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-[#0C2535]">{cred.label}</p>
                    <p className="text-[11px] text-[#5A7383]">{cred.evidenceNote}</p>
                  </div>
                  <select
                    aria-label={`${cred.label} 검증 상태`}
                    value={cred.status}
                    onChange={(e) => {
                      const nextState = e.target.value as VerificationState;
                      const res = updateCredentialMilestone(
                        scholar.id,
                        cred.id,
                        nextState,
                        `담당자(시연) ${VERIFICATION_STATE_META[nextState].label} 처리`
                      );
                      setFeedback({ ok: res.ok, msg: res.message });
                    }}
                    className="rounded-lg border border-[#143B52]/20 bg-white px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    <option value="NOT_VERIFIED">공식 확인 전</option>
                    <option value="IN_REVIEW">서류 검토</option>
                    <option value="VERIFIED_DEMO">공식 확인 완료(시연)</option>
                  </select>
                </div>
              ))}
            </div>
          </Card>

          {/* Regional Placement Update */}
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
              지역복무 배치 및 정착지원 관리 (가상)
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#4C6575]">기관명 (가칭)</label>
                <input
                  value={institutionInput}
                  onChange={(e) => setInstitutionInput(e.target.value)}
                  className="w-full rounded-lg border border-[#143B52]/20 px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#4C6575]">
                  경과 복무월수 (목표 {scholar.placement.targetMonths}개월)
                </label>
                <input
                  type="number"
                  min={0}
                  max={72}
                  value={completedMonthsInput}
                  onChange={(e) => setCompletedMonthsInput(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#143B52]/20 px-3 py-2 text-xs tabular-nums"
                />
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const res = updatePlacement(scholar.id, {
                  institutionAlias: institutionInput,
                  completedMonths: completedMonthsInput,
                });
                setFeedback({ ok: res.ok, msg: res.message });
              }}
            >
              복무 배치 정보 저장
            </Button>
          </Card>

          {/* Study Terms Summary */}
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#143B52]" aria-hidden="true" />
              학기별 기록 요약 (가상)
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {scholar.studyTerms.map((t) => (
                <div key={t.id} className="rounded-xl bg-[#F7F5EF] p-3 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-[#0C2535]">
                    <span>{t.term}</span>
                    <span className="text-[#0E8279] tabular-nums">출석 {t.attendanceRate}%</span>
                  </div>
                  <p className="text-[11px] text-[#4C6575]">{t.gpaLabel} · {t.note}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
