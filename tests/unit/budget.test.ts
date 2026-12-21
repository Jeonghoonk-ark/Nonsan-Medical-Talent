import { describe, expect, it } from 'vitest';
import { DEFAULT_BUDGET_INPUT, calculateBudgetSimulation } from '@/domain/budget';

describe('calculateBudgetSimulation', () => {
  it('computes exact N=5 baseline: [2억,4억,6억,8억,10억,12억], 42억 6yr cash vs 72억 total commitment', () => {
    const result = calculateBudgetSimulation(DEFAULT_BUDGET_INPUT);

    const firstSixCash = result.firstSixYearRows.map((r) => r.cashOutflow);
    expect(firstSixCash).toEqual([
      200_000_000,
      400_000_000,
      600_000_000,
      800_000_000,
      1_000_000_000,
      1_200_000_000,
    ]);
    expect(result.sixYearCashTotal).toBe(4_200_000_000);
    expect(result.totalScholars).toBe(30);
    expect(result.totalCohortCommitment).toBe(7_200_000_000);
    expect(result.fullHorizonCashTotal).toBe(7_200_000_000);
  });

  it('scales linearly for N=3 and N=13 intake scenarios', () => {
    const n3 = calculateBudgetSimulation({ ...DEFAULT_BUDGET_INPUT, annualIntake: 3 });
    expect(n3.sixYearCashTotal).toBe(21 * 3 * 40_000_000);
    expect(n3.totalCohortCommitment).toBe(3 * 6 * 240_000_000);

    const n13 = calculateBudgetSimulation({ ...DEFAULT_BUDGET_INPUT, annualIntake: 13 });
    expect(n13.sixYearCashTotal).toBe(21 * 13 * 40_000_000);
    expect(n13.totalCohortCommitment).toBe(13 * 6 * 240_000_000);
  });

  it('reflects dropout rate and inflation adjustments', () => {
    const adjusted = calculateBudgetSimulation({
      ...DEFAULT_BUDGET_INPUT,
      dropoutRate: 5,
      inflationRate: 3,
    });
    expect(adjusted.sixYearCashTotal).not.toBe(4_200_000_000);
    expect(adjusted.yearlyRows[1].annualUnitCost).toBeGreaterThan(40_000_000);
  });
});
