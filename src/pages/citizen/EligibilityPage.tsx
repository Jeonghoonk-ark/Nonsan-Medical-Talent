import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { evaluateEligibility } from '@/domain/eligibility';
import type { EligibilityCheckResult, EligibilityInput } from '@/domain/types';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

const PREFERENCE_OPTIONS = [
  '과학동아리 활동',
  '생명과학 심화 탐구',
  '지역봉사 이력',
  '영어 회화 학습',
  '보건봉사',
];

export function EligibilityPage() {
  const { regions, setLastEligibility } = useNmtStore();

  const [form, setForm] = useState<EligibilityInput>({
    grade: 'MIDDLE_3',
    continuousResidenceYears: 10,
    continuousSchoolingYears: 9,
    regionId: 'gwangseok',
    isPriorityRegion: true,
    studyAbroadIntent: 'YES',
    serviceIntent: 'YES',
    preferenceFactors: [],
  });
  const [result, setResult] = useState<EligibilityCheckResult | null>(null);

  const handleRegionChange = (regionId: string) => {
    const isPriority = regions.some((r) => r.id === regionId);
    setForm((prev) => ({ ...prev, regionId, isPriorityRegion: isPriority }));
  };

  const togglePreference = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      preferenceFactors: prev.preferenceFactors.includes(tag)
        ? prev.preferenceFactors.filter((t) => t !== tag)
        : [...prev.preferenceFactors, tag],
    }));
  };

  const handleCheck = () => {
    const evaluated = evaluateEligibility(form);
    setResult(evaluated);
    setLastEligibility(evaluated, form.isPriorityRegion ? form.regionId : undefined);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <SourceBadge type="PROPOSAL" label="제안서 기준 안내" />
          <SourceBadge type="DEMO_SIMULATED" label="셀프체크 시연" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
          지원 자격 사전체크
        </h1>
        <p className="text-sm sm:text-base text-[#3D5A6B]">
          문답형으로 제안서상 시범 조건과 일치 여부를 점검합니다.
          <strong> 실제 선발 적격 판정이 아닌 안내용 기능</strong>입니다.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Form Card */}
        <Card className="lg:col-span-7 p-6 space-y-6">
          {/* Q1 */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-[#0C2535]">
              1. 현재 재학 학년
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'MIDDLE_3', label: '중학교 3학년' },
                { value: 'MIDDLE_2', label: '중학교 2학년' },
                { value: 'OTHER', label: '기타 학년' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      grade: opt.value as EligibilityInput['grade'],
                    }))
                  }
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer',
                    form.grade === opt.value
                      ? 'bg-[#143B52] text-white border-[#143B52]'
                      : 'bg-[#F7F5EF] text-[#143B52] border-[#143B52]/10 hover:border-[#0E8279]'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Q2 */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-bold text-[#0C2535]">
                <label htmlFor="residence-years">2. 논산시 연속 거주</label>
                <span className="text-[#0E8279] tabular-nums">{form.continuousResidenceYears}년</span>
              </div>
              <input
                id="residence-years"
                type="range"
                min={0}
                max={16}
                value={form.continuousResidenceYears}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    continuousResidenceYears: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#0E8279] cursor-pointer"
              />
              <p className="text-[11px] text-[#5A7383]">제안서 기준: 9년 이상</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-bold text-[#0C2535]">
                <label htmlFor="schooling-years">3. 관내 학교 연속 재학</label>
                <span className="text-[#0E8279] tabular-nums">{form.continuousSchoolingYears}년</span>
              </div>
              <input
                id="schooling-years"
                type="range"
                min={0}
                max={12}
                value={form.continuousSchoolingYears}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    continuousSchoolingYears: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#0E8279] cursor-pointer"
              />
              <p className="text-[11px] text-[#5A7383]">제안서 기준: 9년 이상</p>
            </div>
          </div>

          {/* Q4 */}
          <div className="space-y-2">
            <label htmlFor="elig-region" className="block text-sm font-bold text-[#0C2535]">
              4. 거주 지역
            </label>
            <select
              id="elig-region"
              value={form.regionId}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="w-full rounded-xl border border-[#143B52]/20 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0C2535]"
            >
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (우선 배정 제안 권역)
                </option>
              ))}
              <option value="other">기타 논산시 읍·면·동</option>
            </select>
          </div>

          {/* Q5 */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-bold text-[#0C2535]">5. 해외 의대 유학 의향</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { value: 'YES', label: '있음' },
                  { value: 'CONSIDERING', label: '검토중' },
                  { value: 'NO', label: '없음' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        studyAbroadIntent: opt.value as EligibilityInput['studyAbroadIntent'],
                      }))
                    }
                    className={cn(
                      'rounded-lg border py-2 text-xs font-semibold cursor-pointer',
                      form.studyAbroadIntent === opt.value
                        ? 'bg-[#0E8279] text-white border-[#0E8279]'
                        : 'bg-[#F7F5EF] text-[#143B52] border-[#143B52]/10'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-[#0C2535]">6. 6년 지역복무 의향</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { value: 'YES', label: '있음' },
                  { value: 'CONSIDERING', label: '검토중' },
                  { value: 'NO', label: '없음' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        serviceIntent: opt.value as EligibilityInput['serviceIntent'],
                      }))
                    }
                    className={cn(
                      'rounded-lg border py-2 text-xs font-semibold cursor-pointer',
                      form.serviceIntent === opt.value
                        ? 'bg-[#0E8279] text-white border-[#0E8279]'
                        : 'bg-[#F7F5EF] text-[#143B52] border-[#143B52]/10'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Q7 Optional */}
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#0C2535]">
              7. 선택 우대·관심 항목 <span className="font-normal text-[#5A7383]">(선택)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {PREFERENCE_OPTIONS.map((tag) => {
                const active = form.preferenceFactors.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => togglePreference(tag)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
                      active
                        ? 'bg-[#FBF4E7] text-[#8F6320] border-[#D9A75C]'
                        : 'bg-white text-[#4C6575] border-[#143B52]/15 hover:border-[#0E8279]'
                    )}
                  >
                    {active ? `✓ ${tag}` : tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button variant="primary" size="lg" onClick={handleCheck} className="flex-1 sm:flex-none">
              사전체크 결과 확인
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setResult(null)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              다시 확인
            </Button>
          </div>
        </Card>

        {/* Result Panel */}
        <div className="lg:col-span-5">
          {!result ? (
            <Card className="p-6 text-center space-y-4 bg-white/80">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ECFDF9] text-[#0E8279]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-bold text-[#0C2535]">
                왼쪽 조건을 선택해 주세요
              </h2>
              <p className="text-xs leading-relaxed text-[#4C6575]">
                제안서 기준(관내 중3, 9년 이상 연속 거주·재학, 우선 5개 면)과
                비교한 안내 결과를 즉시 확인할 수 있습니다.
              </p>
              <div className="rounded-xl bg-[#F7F5EF] p-3 text-left text-[11px] text-[#5A7383] flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#B98537] mt-0.5" aria-hidden="true" />
                <span>실제 개인정보는 입력받지 않으며, 결과는 행정적 적격 판정을 의미하지 않습니다.</span>
              </div>
            </Card>
          ) : (
            <Card className="p-6 space-y-5 border-2 border-[#143B52]/12">
              <div
                className={cn(
                  'rounded-2xl p-4 flex items-start gap-3',
                  result.outcome === 'MATCH' && 'bg-[#ECFDF9] text-[#0A635C]',
                  result.outcome === 'REVIEW_NEEDED' && 'bg-[#FBF4E7] text-[#8F6320]',
                  result.outcome === 'MISMATCH' && 'bg-rose-50 text-rose-800'
                )}
              >
                {result.outcome === 'MATCH' && <CheckCircle2 className="h-6 w-6 shrink-0" />}
                {result.outcome === 'REVIEW_NEEDED' && <AlertTriangle className="h-6 w-6 shrink-0" />}
                {result.outcome === 'MISMATCH' && <XCircle className="h-6 w-6 shrink-0" />}
                <div>
                  <p className="text-xs font-bold opacity-80">사전체크 결과(안내용)</p>
                  <h2 className="text-xl font-extrabold">{result.headline}</h2>
                  <p className="text-xs mt-1 leading-relaxed">{result.summary}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {result.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#143B52]/10 bg-[#F7F5EF]/60 p-3 flex items-start gap-2.5"
                  >
                    {item.status === 'PASS' && (
                      <CheckCircle2 className="h-4 w-4 text-[#0E8279] shrink-0 mt-0.5" />
                    )}
                    {item.status === 'CHECK' && (
                      <AlertTriangle className="h-4 w-4 text-[#B98537] shrink-0 mt-0.5" />
                    )}
                    {item.status === 'FAIL' && (
                      <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-[#0C2535]">{item.label}</p>
                      <p className="text-[11px] text-[#4C6575] mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 text-[11px] text-rose-800 leading-relaxed">
                {result.disclaimer}
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <Link to="/apply" className="flex-1">
                  <Button variant="teal" className="w-full justify-center">
                    모의 지원 체험하기
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/learning" className="flex-1">
                  <Button variant="outline" className="w-full justify-center">
                    진로 배움터 보기
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
