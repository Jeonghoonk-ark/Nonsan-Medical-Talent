import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Save,
  Send,
  LayoutDashboard,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

const applySchema = z.object({
  applicantAlias: z
    .string()
    .min(2, '가명(별칭)을 2자 이상 입력해 주세요. 예: 지원자 M')
    .max(20, '20자 이내로 입력해 주세요.'),
  schoolAlias: z
    .string()
    .min(2, '학교 가칭을 입력해 주세요. 예: 관내 H중학교'),
  grade: z.string().min(1),
  residenceYears: z.coerce.number().min(0).max(20),
  schoolingYears: z.coerce.number().min(0).max(15),
  regionId: z.string().min(1),
  motivationSummary: z
    .string()
    .min(10, '지원 동기(예시)를 10자 이상 입력해 주세요.')
    .max(500, '500자 이내로 작성해 주세요.'),
  guardianConfirmed: z.boolean().refine((v) => v === true, {
    message: '보호자 가상 확인 체크가 필요합니다.',
  }),
  studyAbroadAgreed: z.boolean().refine((v) => v === true, {
    message: '해외 의대 과정 이해 확인 체크가 필요합니다.',
  }),
  serviceCommitmentAgreed: z.boolean().refine((v) => v === true, {
    message: '6년 지역복무 취지 공감 체크가 필요합니다.',
  }),
  demoDisclaimerAgreed: z.boolean().refine((v) => v === true, {
    message: '시연용 가상 접수 안내 동의가 필요합니다.',
  }),
});

type ApplyFormValues = z.infer<typeof applySchema>;

const STEPS = [
  { id: 1, title: '기본정보(가명)' },
  { id: 2, title: '학업·지원동기' },
  { id: 3, title: '보호자 확인(가상)' },
  { id: 4, title: '동의 및 모의 제출' },
];

export function ApplyPage() {
  const { regions, prefillRegionId, submitApplication, setRole } = useNmtStore();
  const [step, setStep] = useState(1);
  const [preferenceTags, setPreferenceTags] = useState<string[]>(['과학탐구']);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    id: string;
    isDraft: boolean;
  } | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<ApplyFormValues>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      applicantAlias: '지원자 M (시연)',
      schoolAlias: '관내 H중학교(가상)',
      grade: '중학교 3학년',
      residenceYears: 11,
      schoolingYears: 9,
      regionId: prefillRegionId ?? 'gwangseok',
      motivationSummary:
        '논산에서 자라며 지역 어르신들의 건강을 가까이에서 지켜보고 싶었습니다. 의학을 깊이 배운 뒤 다시 고향으로 돌아와 신뢰받는 의사가 되고 싶습니다(시연 예시).',
      guardianConfirmed: false,
      studyAbroadAgreed: false,
      serviceCommitmentAgreed: false,
      demoDisclaimerAgreed: false,
    },
  });

  const handleNext = async () => {
    const fieldsByStep: Record<number, (keyof ApplyFormValues)[]> = {
      1: ['applicantAlias', 'schoolAlias', 'regionId', 'residenceYears', 'schoolingYears'],
      2: ['motivationSummary'],
      3: ['guardianConfirmed'],
    };
    const valid = await trigger(fieldsByStep[step] ?? []);
    if (valid) setStep((s) => Math.min(4, s + 1));
  };

  const handleSaveDraft = () => {
    const values = getValues();
    const res = submitApplication({
      ...values,
      preferenceTags,
      isDraft: true,
    });
    if (res.ok && res.createdId) {
      setSubmittedReceipt({ id: res.createdId, isDraft: true });
    }
  };

  const onSubmit = (values: ApplyFormValues) => {
    const res = submitApplication({
      ...values,
      preferenceTags,
      isDraft: false,
    });
    if (res.ok && res.createdId) {
      setSubmittedReceipt({ id: res.createdId, isDraft: false });
    }
  };

  if (submittedReceipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <Card className="p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECFDF9] text-[#0E8279]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <SourceBadge type="DEMO_SIMULATED" label="가상 접수 완료" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535]">
            {submittedReceipt.isDraft
              ? '모의 지원서가 임시저장되었습니다'
              : '모의 지원서 제출이 완료되었습니다'}
          </h1>
          <div className="rounded-2xl bg-[#F7F5EF] border border-[#143B52]/10 py-4 px-6">
            <p className="text-xs font-semibold text-[#5A7383]">발급 접수번호 (시연용)</p>
            <p className="mt-1 text-3xl font-extrabold text-[#143B52] tracking-wider tabular-nums">
              {submittedReceipt.id}
            </p>
          </div>
          <p className="text-xs sm:text-sm text-[#4C6575] leading-relaxed">
            본 접수는 POC 브라우저 저장소에만 기록되며 실제 논산시 행정 접수가 아닙니다.
            지금 <strong>관리자 포털</strong>로 이동하면 신규 접수 1건이 반영된 것을 즉시 확인할 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
            <Link to={`/status?id=${submittedReceipt.id}`}>
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                나의 지원현황 조회
              </Button>
            </Link>
            <Link
              to="/admin/applications"
              onClick={() => setRole('ADMIN_NONSAN')}
            >
              <Button variant="teal" size="lg" className="w-full sm:w-auto">
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                관리자에서 심사 시연
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="space-y-2">
        <SourceBadge type="DEMO_SIMULATED" label="실제 접수 아님 · 모의 신청" />
        <h1 className="text-3xl font-extrabold text-[#0C2535] tracking-tight">
          모의 온라인 신청
        </h1>
        <p className="text-sm text-[#3D5A6B]">
          제출된 모의 신청서는 즉시 관리자 지원자 목록에 연동되어 선발·장학생 전환 전 과정을 시연할 수 있습니다.
        </p>
      </div>

      {/* Warning Banner */}
      <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-800">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong>개인정보 입력 금지:</strong> 실제 학생 실명·주민등록번호·연락처·주소를 입력하지 마세요.
          반드시 “지원자 M”, “관내 H중학교” 등 가명 예시만 사용해 주세요.
        </span>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2" aria-label="신청 단계">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              if (s.id <= step) setStep(s.id);
            }}
            className={cn(
              'rounded-xl px-2 py-2.5 text-center border text-xs font-bold transition',
              step === s.id
                ? 'bg-[#143B52] text-white border-[#143B52]'
                : step > s.id
                ? 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30 cursor-pointer'
                : 'bg-white text-[#7A909E] border-[#143B52]/10'
            )}
          >
            <span className="block text-[10px] opacity-75">STEP {s.id}</span>
            <span className="truncate block">{s.title}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#0C2535]">1단계. 기본정보 (가명)</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="applicantAlias" className="block text-xs font-bold text-[#143B52] mb-1.5">
                    지원자 가명(별칭) *
                  </label>
                  <input
                    id="applicantAlias"
                    {...register('applicantAlias')}
                    className="w-full rounded-xl border border-[#143B52]/20 px-3.5 py-2.5 text-sm"
                  />
                  {errors.applicantAlias && (
                    <p className="mt-1 text-xs text-rose-600">{errors.applicantAlias.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="schoolAlias" className="block text-xs font-bold text-[#143B52] mb-1.5">
                    소속 학교 (가칭) *
                  </label>
                  <input
                    id="schoolAlias"
                    {...register('schoolAlias')}
                    className="w-full rounded-xl border border-[#143B52]/20 px-3.5 py-2.5 text-sm"
                  />
                  {errors.schoolAlias && (
                    <p className="mt-1 text-xs text-rose-600">{errors.schoolAlias.message}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="regionId" className="block text-xs font-bold text-[#143B52] mb-1.5">
                    우선 배정 희망 면 *
                  </label>
                  <select
                    id="regionId"
                    {...register('regionId')}
                    className="w-full rounded-xl border border-[#143B52]/20 px-3 py-2.5 text-sm bg-white"
                  >
                    {regions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="residenceYears" className="block text-xs font-bold text-[#143B52] mb-1.5">
                    연속 거주(년)
                  </label>
                  <input
                    id="residenceYears"
                    type="number"
                    min={0}
                    max={20}
                    {...register('residenceYears')}
                    className="w-full rounded-xl border border-[#143B52]/20 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="schoolingYears" className="block text-xs font-bold text-[#143B52] mb-1.5">
                    연속 재학(년)
                  </label>
                  <input
                    id="schoolingYears"
                    type="number"
                    min={0}
                    max={15}
                    {...register('schoolingYears')}
                    className="w-full rounded-xl border border-[#143B52]/20 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#0C2535]">2단계. 학업 관심 및 지원 동기 (예시)</h2>
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#143B52]">관심 활동 태그 (선택)</p>
                <div className="flex flex-wrap gap-2">
                  {['과학탐구', '생명과학 심화', '지역봉사', '영어 학습', '보건 캠프'].map((tag) => {
                    const active = preferenceTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setPreferenceTags((prev) =>
                            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                          )
                        }
                        className={cn(
                          'rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer',
                          active
                            ? 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]'
                            : 'bg-white text-[#4C6575] border-[#143B52]/15'
                        )}
                      >
                        {active ? `✓ ${tag}` : tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="motivationSummary" className="block text-xs font-bold text-[#143B52] mb-1.5">
                  지역 의료인재 지원 동기 (예시) *
                </label>
                <textarea
                  id="motivationSummary"
                  rows={5}
                  {...register('motivationSummary')}
                  className="w-full rounded-xl border border-[#143B52]/20 px-3.5 py-2.5 text-sm leading-relaxed"
                />
                {errors.motivationSummary && (
                  <p className="mt-1 text-xs text-rose-600">{errors.motivationSummary.message}</p>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#0C2535]">3단계. 보호자 확인 (가상 시연)</h2>
              <div className="rounded-xl bg-[#F7F5EF] p-4 text-xs sm:text-sm text-[#334E5E] leading-relaxed">
                실제 사업 도입 시에는 미성년자(중학교 3학년) 보호자의 법적 동의,
                해외 유학 안전 보호 체계 확인, 공식 거주·학적 증빙 검증 절차가 별도로 수행됩니다.
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-[#143B52]/15 p-4 cursor-pointer hover:bg-[#ECFDF9]/40 transition">
                <input
                  type="checkbox"
                  {...register('guardianConfirmed')}
                  className="mt-1 h-4 w-4 accent-[#0E8279]"
                />
                <span className="text-sm text-[#0C2535]">
                  <strong>[시연] 보호자 확인 절차를 이해했습니다.</strong> (가상 체크이며 법적 동의서가 아닙니다.)
                </span>
              </label>
              {errors.guardianConfirmed && (
                <p className="text-xs text-rose-600">{errors.guardianConfirmed.message}</p>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0C2535]">4단계. 시연 고지 동의 및 제출</h2>
              <div className="space-y-2.5">
                {[
                  {
                    name: 'studyAbroadAgreed' as const,
                    label: '해외 의과대학 국내 인정 여부 확인(보건복지부·국시원)이 선행되어야 함을 이해합니다.',
                  },
                  {
                    name: 'serviceCommitmentAgreed' as const,
                    label: '국내 면허 취득 후 논산 지정 지역 6년 복무 취지(제안서 기준)를 이해합니다.',
                  },
                  {
                    name: 'demoDisclaimerAgreed' as const,
                    label: '[필수] 본 신청은 POC 시연용 가상 접수이며 실제 행정 효력이 없음에 동의합니다.',
                  },
                ].map((item) => (
                  <label
                    key={item.name}
                    className="flex items-start gap-3 rounded-xl border border-[#143B52]/15 p-3.5 cursor-pointer hover:bg-[#F7F5EF]"
                  >
                    <input
                      type="checkbox"
                      {...register(item.name)}
                      className="mt-1 h-4 w-4 accent-[#0E8279]"
                    />
                    <span className="text-xs sm:text-sm text-[#0C2535]">{item.label}</span>
                  </label>
                ))}
              </div>
              {(errors.studyAbroadAgreed ||
                errors.serviceCommitmentAgreed ||
                errors.demoDisclaimerAgreed) && (
                <p className="text-xs text-rose-600">
                  모든 필수 확인 항목에 체크해 주세요.
                </p>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#143B52]/10">
            <div className="flex items-center gap-2">
              {step > 1 && (
                <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  이전
                </Button>
              )}
              <Button variant="ghost" onClick={handleSaveDraft}>
                <Save className="h-4 w-4" aria-hidden="true" />
                임시저장
              </Button>
            </div>
            {step < 4 ? (
              <Button variant="primary" onClick={handleNext}>
                다음 단계
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="submit" variant="teal" size="lg">
                <Send className="h-4 w-4" aria-hidden="true" />
                모의 지원서 제출
              </Button>
            )}
          </div>
        </Card>
      </form>
    </div>
  );
}
