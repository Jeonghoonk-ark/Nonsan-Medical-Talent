export interface FundingMix {
  public: number; // %
  corporate: number; // %
  donation: number; // %
}

export interface BudgetSimulationInput {
  annualIntake: number; // 연 신규 선발 인원 N (예: 3, 5, 13)
  annualSupportCap: number; // 1인당 연 지원 상한 (원, 기본 40,000,000)
  studyYears: number; // 교육 기간 (년, 기본 6)
  cohorts: number; // 운영 기수 수 (기본 6)
  dropoutRate: number; // 연 중도탈락률 (%, 기본 0)
  inflationRate: number; // 연 물가/학비 상승률 (%, 기본 0)
  fundingMix: FundingMix; // 제안서 예시 40/30/30
}

export interface YearlyBudgetRow {
  year: number;
  label: string;
  activeScholarsExact: number;
  activeScholarsDisplay: number;
  annualUnitCost: number;
  cashOutflow: number;
  cumulativeCashOutflow: number;
  publicShare: number;
  corporateShare: number;
  donationShare: number;
  inFirstSixYears: boolean;
}

export interface BudgetSimulationResult {
  input: BudgetSimulationInput;
  yearlyRows: YearlyBudgetRow[];
  firstSixYearRows: YearlyBudgetRow[];
  /** 유학 첫 6개년 연차별 실제 현금 집행 합계 (기본 N=5 -> 42억 원) */
  sixYearCashTotal: number;
  /** 전체 운영 기수(cohorts) × 연 선발인원(N) = 총 선발 인원 (기본 30명) */
  totalScholars: number;
  /** 전체 기수 수혜자의 각자 studyYears 전체 지원 약정 총액 (기본 30 × 2.4억 = 72억 원) */
  totalCohortCommitment: number;
  /** 전체 시뮬레이션 기간(cohorts + studyYears - 1) 현금 지출 총액 */
  fullHorizonCashTotal: number;
  /** 피크 연도 집행액 */
  peakYearCost: number;
  peakYear: number;
  /** 1인당 총 지원 약정(단순 기준, 상승률 미반영) */
  perStudentBaseTotal: number;
  fundingTotals: {
    public: number;
    corporate: number;
    donation: number;
  };
  firstSixFundingTotals: {
    public: number;
    corporate: number;
    donation: number;
  };
}

export const DEFAULT_BUDGET_INPUT: BudgetSimulationInput = {
  annualIntake: 5,
  annualSupportCap: 40_000_000,
  studyYears: 6,
  cohorts: 6,
  dropoutRate: 0,
  inflationRate: 0,
  fundingMix: {
    public: 40,
    corporate: 30,
    donation: 30,
  },
};

export function calculateBudgetSimulation(
  input: BudgetSimulationInput
): BudgetSimulationResult {
  const {
    annualIntake,
    annualSupportCap,
    studyYears,
    cohorts,
    dropoutRate,
    inflationRate,
    fundingMix,
  } = input;

  const mixSum = fundingMix.public + fundingMix.corporate + fundingMix.donation;
  const normalizedMix =
    mixSum > 0
      ? {
          public: fundingMix.public / mixSum,
          corporate: fundingMix.corporate / mixSum,
          donation: fundingMix.donation / mixSum,
        }
      : { public: 0.4, corporate: 0.3, donation: 0.3 };

  const totalYears = Math.max(studyYears, cohorts + studyYears - 1);
  const retentionPerYear = Math.max(0, Math.min(1, 1 - dropoutRate / 100));
  const inflationFactor = Math.max(0, 1 + inflationRate / 100);

  const yearlyRows: YearlyBudgetRow[] = [];
  let cumulativeCashOutflow = 0;
  let sixYearCashTotal = 0;
  let peakYearCost = 0;
  let peakYear = 1;

  for (let year = 1; year <= totalYears; year++) {
    let activeScholarsExact = 0;
    for (let cohortStart = 1; cohortStart <= cohorts; cohortStart++) {
      const studyYearIndex = year - cohortStart + 1;
      if (studyYearIndex >= 1 && studyYearIndex <= studyYears) {
        activeScholarsExact +=
          annualIntake * Math.pow(retentionPerYear, studyYearIndex - 1);
      }
    }

    const annualUnitCost = Math.round(
      annualSupportCap * Math.pow(inflationFactor, year - 1)
    );
    const cashOutflow = Math.round(activeScholarsExact * annualUnitCost);
    cumulativeCashOutflow += cashOutflow;

    const inFirstSixYears = year <= 6;
    if (inFirstSixYears) {
      sixYearCashTotal += cashOutflow;
    }

    if (cashOutflow > peakYearCost) {
      peakYearCost = cashOutflow;
      peakYear = year;
    }

    yearlyRows.push({
      year,
      label: `${year}년차`,
      activeScholarsExact,
      activeScholarsDisplay: Number(activeScholarsExact.toFixed(1)),
      annualUnitCost,
      cashOutflow,
      cumulativeCashOutflow,
      publicShare: Math.round(cashOutflow * normalizedMix.public),
      corporateShare: Math.round(cashOutflow * normalizedMix.corporate),
      donationShare: Math.round(cashOutflow * normalizedMix.donation),
      inFirstSixYears,
    });
  }

  const perStudentBaseTotal = annualSupportCap * studyYears;
  const totalScholars = annualIntake * cohorts;
  const totalCohortCommitment = totalScholars * perStudentBaseTotal;

  return {
    input,
    yearlyRows,
    firstSixYearRows: yearlyRows.filter((r) => r.year <= 6),
    sixYearCashTotal,
    totalScholars,
    totalCohortCommitment,
    fullHorizonCashTotal: cumulativeCashOutflow,
    peakYearCost,
    peakYear,
    perStudentBaseTotal,
    fundingTotals: {
      public: Math.round(totalCohortCommitment * normalizedMix.public),
      corporate: Math.round(totalCohortCommitment * normalizedMix.corporate),
      donation: Math.round(totalCohortCommitment * normalizedMix.donation),
    },
    firstSixFundingTotals: {
      public: Math.round(sixYearCashTotal * normalizedMix.public),
      corporate: Math.round(sixYearCashTotal * normalizedMix.corporate),
      donation: Math.round(sixYearCashTotal * normalizedMix.donation),
    },
  };
}
