import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Calculator, Info, RotateCcw, Copy, Check, Printer } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import {
  DEFAULT_BUDGET_INPUT,
  calculateBudgetSimulation,
  type BudgetSimulationInput,
} from '@/domain/budget';
import { cn, formatEok, formatKRW } from '@/lib/utils';

const INTAKE_PRESETS = [3, 5, 13];

export function AdminBudgetPage() {
  const [input, setInput] = useState<BudgetSimulationInput>(DEFAULT_BUDGET_INPUT);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateBudgetSimulation(input), [input]);

  const comparisonScenarios = useMemo(
    () =>
      INTAKE_PRESETS.map((intake) => ({
        intake,
        sim: calculateBudgetSimulation({ ...input, annualIntake: intake }),
      })),
    [input]
  );

  const handleCopySummary = async () => {
    const summaryText = [
      `[논산시 지역 사랑 의사 인재 양성 POC 예산 시뮬레이션 요약]`,
      `- 시나리오: 연 ${input.annualIntake}명 선발 × ${input.cohorts}개 기수 (총 ${result.totalScholars}명) / 교육 ${input.studyYears}년`,
      `- 1인 연 지원 상한: ${formatKRW(input.annualSupportCap)} (중도탈락률 ${input.dropoutRate}%, 물가상승률 ${input.inflationRate}%)`,
      `- 유학 첫 6개년 현금 집행 합계: ${formatEok(result.sixYearCashTotal)}`,
      `- ${input.cohorts}개 기수 전체 지원 약정 총액: ${formatEok(result.totalCohortCommitment)}`,
      `- 피크 연차(${result.peakYear}년차) 집행액: ${formatEok(result.peakYearCost)}`,
      `- 재원 분담 예시(미확정): 공공(${input.fundingMix.public}%) ${formatEok(result.fundingTotals.public)} / 기업(${input.fundingMix.corporate}%) ${formatEok(result.fundingTotals.corporate)} / 기부(${input.fundingMix.donation}%) ${formatEok(result.fundingTotals.donation)}`,
      `※ 본 수치는 정책제안 기반 POC 시뮬레이션이며 확정 예산이 아닙니다.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('아래 요약 내용을 복사해 주세요.', summaryText);
    }
  };

  const chartData = result.yearlyRows.map((row) => ({
    label: row.label,
    공공: Number((row.publicShare / 100_000_000).toFixed(2)),
    기업: Number((row.corporateShare / 100_000_000).toFixed(2)),
    기부: Number((row.donationShare / 100_000_000).toFixed(2)),
    총집행억: Number((row.cashOutflow / 100_000_000).toFixed(2)),
    재학명: row.activeScholarsDisplay,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-2">
            <SourceBadge type="PROPOSAL" label="시나리오 모델 (승인 예산 아님)" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C2535] tracking-tight">
            사업비 시뮬레이터
          </h1>
          <p className="text-xs sm:text-sm text-[#4C6575]">
            선발 인원(3/5/13명)·연 지원 상한·중도탈락률·물가상승률을 조정해 연차별 현금 집행과 전체 약정 규모를 비교합니다.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <Button variant="teal" size="sm" onClick={handleCopySummary}>
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                복사됨
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                브리핑 요약 복사
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            인쇄 / PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInput(DEFAULT_BUDGET_INPUT)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            제안서 기본값 (N=5)
          </Button>
        </div>
      </div>

      {/* Prominent Distinction: 42억 vs 72억 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 bg-gradient-to-br from-[#0E8279] to-[#0A635C] text-white border-none">
          <p className="text-xs font-semibold text-[#D5F4F0]">유학 첫 6개년 현금 집행 합계</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">
            {formatEok(result.sixYearCashTotal)}
          </p>
          <p className="mt-1 text-[11px] text-[#ECFDF9]/85">
            1~6년차 실제 연간 집행액 누적 (기본 N=5 → 42억)
          </p>
        </Card>

        <Card className="p-5 bg-gradient-to-br from-[#143B52] to-[#0C2535] text-white border-none">
          <p className="text-xs font-semibold text-[#E4BC7C]">
            {input.cohorts}개 기수 전체 수혜자 지원 약정
          </p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">
            {formatEok(result.totalCohortCommitment)}
          </p>
          <p className="mt-1 text-[11px] text-[#F7F5EF]/80">
            총 {result.totalScholars}명 × {formatEok(result.perStudentBaseTotal)} (기본 30명 → 72억)
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold text-[#5A7383]">최대 연간 집행(피크 연차)</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0C2535] tabular-nums">
            {formatEok(result.peakYearCost)}
          </p>
          <p className="mt-1 text-[11px] text-[#0E8279] font-semibold">
            {result.peakYear}년차 도달 · 전체 기간 집행 {formatEok(result.fullHorizonCashTotal)}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold text-[#5A7383]">재원 분담 예시 (미확정)</p>
          <div className="mt-1.5 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between">
              <span>공공 ({input.fundingMix.public}%)</span>
              <strong className="text-[#143B52]">{formatEok(result.fundingTotals.public)}</strong>
            </div>
            <div className="flex justify-between">
              <span>기업 ({input.fundingMix.corporate}%)</span>
              <strong className="text-[#0E8279]">{formatEok(result.fundingTotals.corporate)}</strong>
            </div>
            <div className="flex justify-between">
              <span>기부 ({input.fundingMix.donation}%)</span>
              <strong className="text-[#B98537]">{formatEok(result.fundingTotals.donation)}</strong>
            </div>
          </div>
        </Card>
      </div>

      {/* Explanatory Callout */}
      <Card className="p-4 bg-[#FDF9F1] border-[#D9A75C]/45 flex items-start gap-2.5 text-xs text-[#6E4D19] leading-relaxed">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#B98537]" aria-hidden="true" />
        <div>
          <strong>왜 42억 원과 72억 원이 다른가요?</strong> 기본 시나리오(연 5명, 1인 연 4,000만 원, 6년 과정, 이탈/상승 0%)에서
          1~6년차의 <em>실제 현금 유출 합계</em>는 2억+4억+6억+8억+10억+12억 = <strong>42억 원</strong>입니다.
          반면 제안서의 <strong>72억 원</strong>은 6개 기수 총 30명 <em>각자의 6년간 전체 지원 약정액(30명×2.4억)</em>이며,
          7년차 이후에도 후속 기수의 재학기간 집행이 지속됩니다. 또한 공공40/기업30/기부30 비율은 확정 재원이 아닙니다.
        </div>
      </Card>

      {/* 3 / 5 / 13명 Side-by-Side Comparison Matrix */}
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#0C2535]">
              선발 규모별(3 / 5 / 13명) 한눈에 비교
            </h2>
            <p className="text-[11px] text-[#5A7383]">
              현재 조정된 단가·기간·기수·탈락률·물가상승률을 동일하게 적용해 즉시 비교합니다.
            </p>
          </div>
          <SourceBadge type="PROPOSAL" label="클릭해 시나리오 적용" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F5EF] border-b border-[#143B52]/10 font-bold text-[#143B52]">
              <tr>
                <th className="px-4 py-2.5">연 선발 규모</th>
                <th className="px-4 py-2.5 text-right">총 수혜자 수</th>
                <th className="px-4 py-2.5 text-right">첫 6개년 현금 집행</th>
                <th className="px-4 py-2.5 text-right">전체 기수 총 약정</th>
                <th className="px-4 py-2.5 text-right">피크 연차 집행</th>
                <th className="px-4 py-2.5 text-right">공공 분담 예시({input.fundingMix.public}%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#143B52]/8 tabular-nums">
              {comparisonScenarios.map(({ intake, sim }) => {
                const isSelected = input.annualIntake === intake;
                return (
                  <tr
                    key={intake}
                    onClick={() => setInput((prev) => ({ ...prev, annualIntake: intake }))}
                    className={cn(
                      'cursor-pointer transition',
                      isSelected ? 'bg-[#ECFDF9] font-semibold' : 'hover:bg-[#F7F5EF]/60'
                    )}
                  >
                    <td className="px-4 py-3 font-bold text-[#0C2535]">
                      연 {intake}명
                      {intake === 5 && (
                        <span className="ml-1.5 rounded bg-[#D9A75C]/25 px-1.5 py-0.5 text-[10px] text-[#8F6320]">
                          제안 기준
                        </span>
                      )}
                      {isSelected && (
                        <span className="ml-1.5 rounded bg-[#0E8279] px-1.5 py-0.5 text-[10px] text-white">
                          선택됨
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">{sim.totalScholars}명</td>
                    <td className="px-4 py-3 text-right font-bold text-[#0E8279]">
                      {formatEok(sim.sixYearCashTotal)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#143B52]">
                      {formatEok(sim.totalCohortCommitment)}
                    </td>
                    <td className="px-4 py-3 text-right">{formatEok(sim.peakYearCost)}</td>
                    <td className="px-4 py-3 text-right text-[#4C6575]">
                      {formatEok(sim.fundingTotals.public)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Controls */}
        <Card className="lg:col-span-4 p-5 space-y-5">
          <h2 className="text-sm font-extrabold text-[#0C2535] flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
            시나리오 변수 조정
          </h2>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <label htmlFor="budget-intake">연 신규 선발 인원 (N)</label>
              <span className="text-[#0E8279] tabular-nums">{input.annualIntake}명</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {INTAKE_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, annualIntake: n }))}
                  className={cn(
                    'rounded-lg border py-2 text-xs font-bold cursor-pointer transition',
                    input.annualIntake === n
                      ? 'bg-[#143B52] text-white border-[#143B52]'
                      : 'bg-[#F7F5EF] text-[#143B52] border-[#143B52]/10 hover:border-[#0E8279]'
                  )}
                >
                  연 {n}명
                </button>
              ))}
            </div>
            <input
              id="budget-intake"
              type="range"
              min={1}
              max={20}
              value={input.annualIntake}
              onChange={(e) => setInput((prev) => ({ ...prev, annualIntake: Number(e.target.value) }))}
              className="w-full accent-[#0E8279] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <label htmlFor="budget-cap">1인 연 지원 상한</label>
              <span className="text-[#0E8279] tabular-nums">{formatKRW(input.annualSupportCap)}</span>
            </div>
            <input
              id="budget-cap"
              type="range"
              min={20_000_000}
              max={60_000_000}
              step={2_000_000}
              value={input.annualSupportCap}
              onChange={(e) => setInput((prev) => ({ ...prev, annualSupportCap: Number(e.target.value) }))}
              className="w-full accent-[#0E8279] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="budget-years" className="text-xs font-bold">교육 기간(년)</label>
              <input
                id="budget-years"
                type="number"
                min={4}
                max={8}
                value={input.studyYears}
                onChange={(e) => setInput((prev) => ({ ...prev, studyYears: Number(e.target.value) || 6 }))}
                className="w-full rounded-lg border border-[#143B52]/20 px-3 py-1.5 text-sm tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="budget-cohorts" className="text-xs font-bold">운영 기수</label>
              <input
                id="budget-cohorts"
                type="number"
                min={1}
                max={10}
                value={input.cohorts}
                onChange={(e) => setInput((prev) => ({ ...prev, cohorts: Number(e.target.value) || 6 }))}
                className="w-full rounded-lg border border-[#143B52]/20 px-3 py-1.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <label htmlFor="budget-dropout">연 중도탈락률 (가정)</label>
              <span className="text-[#8F6320] tabular-nums">{input.dropoutRate}%</span>
            </div>
            <input
              id="budget-dropout"
              type="range"
              min={0}
              max={15}
              step={1}
              value={input.dropoutRate}
              onChange={(e) => setInput((prev) => ({ ...prev, dropoutRate: Number(e.target.value) }))}
              className="w-full accent-[#D9A75C] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <label htmlFor="budget-inflation">연 물가·학비 상승률 (가정)</label>
              <span className="text-[#8F6320] tabular-nums">{input.inflationRate}%</span>
            </div>
            <input
              id="budget-inflation"
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={input.inflationRate}
              onChange={(e) => setInput((prev) => ({ ...prev, inflationRate: Number(e.target.value) }))}
              className="w-full accent-[#D9A75C] cursor-pointer"
            />
          </div>
        </Card>

        {/* Chart & Table */}
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[#0C2535]">
                  연차별 재정 현금 흐름 (전체 {result.yearlyRows.length}년 Horizon)
                </h2>
                <p className="text-[11px] text-[#5A7383]">
                  단위: 억 원 (6년차 기준선 좌측 = 첫 6개년 현금 집행 합계 {formatEok(result.sixYearCashTotal)})
                </p>
              </div>
              <SourceBadge type="DEMO_SIMULATED" label="재원 분담 예시" />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#334E5E' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5A7383' }} unit="억" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    formatter={(value: number, name: string) => [`${value}억 원`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <ReferenceLine x="6년차" stroke="#143B52" strokeDasharray="4 4" label={{ value: '6개년 기준', position: 'top', fontSize: 10, fill: '#143B52' }} />
                  <Bar dataKey="공공" stackId="a" fill="#143B52" />
                  <Bar dataKey="기업" stackId="a" fill="#0E8279" />
                  <Bar dataKey="기부" stackId="a" fill="#D9A75C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F5EF] border-b border-[#143B52]/10 font-bold text-[#143B52]">
                  <tr>
                    <th className="px-4 py-2.5">연차</th>
                    <th className="px-4 py-2.5 text-right">재학 학생(명)</th>
                    <th className="px-4 py-2.5 text-right">연 지원 단가</th>
                    <th className="px-4 py-2.5 text-right">연간 현금 집행</th>
                    <th className="px-4 py-2.5 text-right">누적 현금 집행</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#143B52]/8 tabular-nums">
                  {result.yearlyRows.map((row) => (
                    <tr
                      key={row.year}
                      className={cn(
                        row.inFirstSixYears ? 'bg-[#ECFDF9]/35' : 'bg-white'
                      )}
                    >
                      <td className="px-4 py-2.5 font-bold text-[#0C2535]">
                        {row.label}
                        {row.year <= 6 && (
                          <span className="ml-1.5 text-[10px] text-[#0E8279]">(첫 6년)</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">{row.activeScholarsDisplay}명</td>
                      <td className="px-4 py-2.5 text-right">{formatEok(row.annualUnitCost, 2)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-[#143B52]">
                        {formatEok(row.cashOutflow, 2)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-[#5A7383]">
                        {formatEok(row.cumulativeCashOutflow, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
