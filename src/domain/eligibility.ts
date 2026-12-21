import type {
  EligibilityCheckItem,
  EligibilityCheckResult,
  EligibilityInput,
} from './types';

export const ELIGIBILITY_RULE_VERSION = 'PROPOSAL-v1.0-DEMO';

export function evaluateEligibility(
  input: EligibilityInput
): EligibilityCheckResult {
  const items: EligibilityCheckItem[] = [];

  // 1. 학년
  if (input.grade === 'MIDDLE_3') {
    items.push({
      id: 'grade',
      label: '학년 요건 (중학교 3학년)',
      status: 'PASS',
      detail: '정책제안서상 시범 선발 기준 학년(중3)과 일치합니다.',
    });
  } else if (input.grade === 'MIDDLE_2') {
    items.push({
      id: 'grade',
      label: '학년 요건 (중학교 3학년)',
      status: 'CHECK',
      detail: '현재 중2 학생으로, 차기 연도 기수 준비 및 진로·진학 배움터 선참여를 권장합니다.',
    });
  } else {
    items.push({
      id: 'grade',
      label: '학년 요건 (중학교 3학년)',
      status: 'FAIL',
      detail: '정책제안서상 선발 대상(관내 중학교 3학년)과 다릅니다. 보편 교육복지 배움터는 이용 가능합니다.',
    });
  }

  // 2. 연속 거주 기간
  if (input.continuousResidenceYears >= 9) {
    items.push({
      id: 'residence',
      label: '논산시 연속 거주 (9년 이상 제안)',
      status: 'PASS',
      detail: `입력 기준 ${input.continuousResidenceYears}년 연속 거주(실제 도입 시 주민등록 등 공식 증빙 확인 필요).`,
    });
  } else if (input.continuousResidenceYears >= 6) {
    items.push({
      id: 'residence',
      label: '논산시 연속 거주 (9년 이상 제안)',
      status: 'CHECK',
      detail: `입력 기준 ${input.continuousResidenceYears}년으로 제안서 기준(9년 이상) 대비 추가 확인이 필요합니다.`,
    });
  } else {
    items.push({
      id: 'residence',
      label: '논산시 연속 거주 (9년 이상 제안)',
      status: 'FAIL',
      detail: `입력 기준 ${input.continuousResidenceYears}년으로 제안서 기준(9년 이상)에 미달합니다.`,
    });
  }

  // 3. 연속 재학 기간
  if (input.continuousSchoolingYears >= 9) {
    items.push({
      id: 'schooling',
      label: '관내 학교 연속 재학 (9년 이상 제안)',
      status: 'PASS',
      detail: `입력 기준 ${input.continuousSchoolingYears}년 연속 재학(실제 도입 시 학적부 확인 필요).`,
    });
  } else if (input.continuousSchoolingYears >= 6) {
    items.push({
      id: 'schooling',
      label: '관내 학교 연속 재학 (9년 이상 제안)',
      status: 'CHECK',
      detail: `입력 기준 ${input.continuousSchoolingYears}년으로 제안서 기준(9년 이상) 대비 추가 확인이 필요합니다.`,
    });
  } else {
    items.push({
      id: 'schooling',
      label: '관내 학교 연속 재학 (9년 이상 제안)',
      status: 'FAIL',
      detail: `입력 기준 ${input.continuousSchoolingYears}년으로 제안서 기준(9년 이상)에 미달합니다.`,
    });
  }

  // 4. 우선 배정 면 여부
  if (input.isPriorityRegion) {
    items.push({
      id: 'region',
      label: '우선 배정 지역(5개 면)',
      status: 'PASS',
      detail: '정책제안서상 우선 배정 대상 5개 면(광석·부적·가야곡·은진·채운)에 해당합니다.',
    });
  } else {
    items.push({
      id: 'region',
      label: '우선 배정 지역(5개 면)',
      status: 'CHECK',
      detail: '우선 배정 5개 면 외 지역으로, 향후 확장 모집 기준 여부를 확인해야 합니다.',
    });
  }

  // 5. 해외 유학 및 지역 복무 의향
  if (input.studyAbroadIntent === 'YES' && input.serviceIntent === 'YES') {
    items.push({
      id: 'intent',
      label: '해외 의대 유학 및 6년 지역복무 의향',
      status: 'PASS',
      detail: '해외 교육 과정 및 국내 면허 취득 후 논산 지정 지역 6년 복무 취지에 공감합니다.',
    });
  } else if (input.studyAbroadIntent === 'NO' || input.serviceIntent === 'NO') {
    items.push({
      id: 'intent',
      label: '해외 의대 유학 및 6년 지역복무 의향',
      status: 'FAIL',
      detail: '해외 의대 교육 또는 장기 지역복무 의향이 없는 경우 사업 참여 취지와 맞지 않을 수 있습니다.',
    });
  } else {
    items.push({
      id: 'intent',
      label: '해외 의대 유학 및 6년 지역복무 의향',
      status: 'CHECK',
      detail: '보호자와 함께 유학 안전 체계·학업 인정 요건·복무 조건을 충분히 검토할 필요가 있습니다.',
    });
  }

  // 6. 선택 우대 조건
  items.push({
    id: 'preference',
    label: '선택 우대·관심 항목',
    status: input.preferenceFactors.length > 0 ? 'PASS' : 'CHECK',
    detail:
      input.preferenceFactors.length > 0
        ? `선택 항목 ${input.preferenceFactors.length}건 (${input.preferenceFactors.join(', ')}) — 실제 인정 기준은 사업 확정 시 공고.`
        : '선택 항목 없음(지원 자체에는 필수 아님).',
  });

  const requiredItems = items.filter((item) => item.id !== 'preference');
  const hasFail = requiredItems.some((item) => item.status === 'FAIL');
  const hasCheck = requiredItems.some((item) => item.status === 'CHECK');

  let outcome: EligibilityCheckResult['outcome'];
  let headline: string;
  let summary: string;

  if (hasFail) {
    outcome = 'MISMATCH';
    headline = '제안서상 조건과 불일치';
    summary =
      '일부 항목이 정책제안서의 시범 선발 기준과 다릅니다. 다만 논산시 전체 학생 대상 진로·진학 배움터는 누구나 이용할 수 있습니다.';
  } else if (hasCheck) {
    outcome = 'REVIEW_NEEDED';
    headline = '추가 확인 필요';
    summary =
      '기본 취지는 부합하지만 일부 거주·재학·지역 또는 의향 항목에 대해 세부 기준 확인이 필요합니다. 모의 신청 체험은 진행할 수 있습니다.';
  } else {
    outcome = 'MATCH';
    headline = '기본조건과 일치';
    summary =
      '정책제안서상 시범 선발 기본조건과 모두 일치합니다. 이어서 모의 온라인 신청 과정을 체험해 보세요.';
  }

  return {
    outcome,
    headline,
    summary,
    items,
    disclaimer:
      '※ 본 결과는 정책제안서 기반 안내용 셀프체크이며, 실제 선발 적격 판정이나 행정적 자격 확정을 의미하지 않습니다.',
    checkedAt: new Date().toISOString(),
    ruleVersion: ELIGIBILITY_RULE_VERSION,
  };
}
