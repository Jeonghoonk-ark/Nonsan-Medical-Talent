import type {
  ApplicationStatus,
  DemoRole,
  Scholar,
  ScholarPhase,
  VerificationState,
} from './types';

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; shortLabel: string; colorClass: string; stepIndex: number }
> = {
  DRAFT: {
    label: '임시저장',
    shortLabel: '임시저장',
    colorClass: 'bg-slate-100 text-slate-700 border-slate-200',
    stepIndex: 0,
  },
  SUBMITTED: {
    label: '모의 접수 완료',
    shortLabel: '접수완료',
    colorClass: 'bg-sky-50 text-sky-700 border-sky-200',
    stepIndex: 1,
  },
  DOC_REVIEW: {
    label: '서류 검토 중',
    shortLabel: '서류검토',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    stepIndex: 2,
  },
  ASSESSMENT: {
    label: '기초학력·적성 평가',
    shortLabel: '기초평가',
    colorClass: 'bg-violet-50 text-violet-700 border-violet-200',
    stepIndex: 3,
  },
  INTERVIEW: {
    label: '면접 평가',
    shortLabel: '면접',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
    stepIndex: 4,
  },
  DECISION_PENDING: {
    label: '선발위원회 의결 대기',
    shortLabel: '의결대기',
    colorClass: 'bg-[#FBF4E7] text-[#9A6D29] border-[#D9A75C]/40',
    stepIndex: 4,
  },
  SELECTED: {
    label: '최종 선정(시연)',
    shortLabel: '선정(시연)',
    colorClass: 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30',
    stepIndex: 5,
  },
  NOT_SELECTED: {
    label: '미선발(시연)',
    shortLabel: '미선발',
    colorClass: 'bg-rose-50 text-rose-700 border-rose-200',
    stepIndex: 5,
  },
  WITHDRAWN: {
    label: '지원 철회',
    shortLabel: '철회',
    colorClass: 'bg-slate-100 text-slate-600 border-slate-200',
    stepIndex: 0,
  },
};

export const APPLICATION_ALLOWED_TRANSITIONS: Record<
  ApplicationStatus,
  ApplicationStatus[]
> = {
  DRAFT: ['SUBMITTED', 'WITHDRAWN'],
  SUBMITTED: ['DOC_REVIEW', 'WITHDRAWN'],
  DOC_REVIEW: ['ASSESSMENT', 'NOT_SELECTED', 'WITHDRAWN'],
  ASSESSMENT: ['INTERVIEW', 'NOT_SELECTED', 'WITHDRAWN'],
  INTERVIEW: ['DECISION_PENDING', 'NOT_SELECTED'],
  DECISION_PENDING: ['SELECTED', 'NOT_SELECTED'],
  SELECTED: [],
  NOT_SELECTED: [],
  WITHDRAWN: [],
};

export const SCHOLAR_PHASE_ORDER: ScholarPhase[] = [
  'SELECTED',
  'PREPARATION',
  'ADMISSION_PENDING',
  'ENROLLED',
  'STUDYING',
  'GRADUATED',
  'FOREIGN_SCHOOL_CHECK',
  'PRELIM_EXAM',
  'NATIONAL_EXAM',
  'LICENSED',
  'PLACEMENT_PENDING',
  'SERVING',
  'COMPLETED',
];

export const SCHOLAR_PHASE_META: Record<
  ScholarPhase,
  { label: string; macroStage: 1 | 2 | 3 | 4 | 5 | 6; macroLabel: string; colorClass: string }
> = {
  SELECTED: {
    label: '최종 선정',
    macroStage: 1,
    macroLabel: '선발·협약',
    colorClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  PREPARATION: {
    label: '예비교육',
    macroStage: 1,
    macroLabel: '선발·예비교육',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  ADMISSION_PENDING: {
    label: '입학 준비',
    macroStage: 2,
    macroLabel: '입학 준비',
    colorClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  ENROLLED: {
    label: '해외 의대 입학',
    macroStage: 3,
    macroLabel: '해외 의대 6년',
    colorClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  STUDYING: {
    label: '의과대학 재학',
    macroStage: 3,
    macroLabel: '해외 의대 6년',
    colorClass: 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30',
  },
  GRADUATED: {
    label: '해외 의대 졸업',
    macroStage: 3,
    macroLabel: '해외 의대 6년',
    colorClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  FOREIGN_SCHOOL_CHECK: {
    label: '외국학교 인정 검증',
    macroStage: 4,
    macroLabel: '국내 면허 준비',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  PRELIM_EXAM: {
    label: '의사 예비시험',
    macroStage: 4,
    macroLabel: '국내 면허 준비',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  NATIONAL_EXAM: {
    label: '의사 국가시험',
    macroStage: 4,
    macroLabel: '국내 면허 준비',
    colorClass: 'bg-[#FBF4E7] text-[#9A6D29] border-[#D9A75C]/40',
  },
  LICENSED: {
    label: '면허 취득(시연)',
    macroStage: 4,
    macroLabel: '국내 면허 준비',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  PLACEMENT_PENDING: {
    label: '배치 계획 수립',
    macroStage: 5,
    macroLabel: '지정 면 배치',
    colorClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  SERVING: {
    label: '지역 의료복무',
    macroStage: 6,
    macroLabel: '6년 지역복무',
    colorClass: 'bg-[#143B52] text-[#F7F5EF] border-[#143B52]',
  },
  COMPLETED: {
    label: '복무 완료(시연)',
    macroStage: 6,
    macroLabel: '6년 지역복무',
    colorClass: 'bg-emerald-700 text-white border-emerald-700',
  },
};

export const VERIFICATION_STATE_META: Record<
  VerificationState,
  { label: string; colorClass: string }
> = {
  NOT_VERIFIED: {
    label: '공식 확인 전',
    colorClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  IN_REVIEW: {
    label: '서류 검토',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  VERIFIED_DEMO: {
    label: '공식 확인 완료(시연)',
    colorClass: 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30',
  },
};

export const ROLE_META: Record<
  DemoRole,
  { label: string; shortLabel: string; description: string; isAdminArea: boolean }
> = {
  CITIZEN: {
    label: '시민·학부모 (비로그인)',
    shortLabel: '시민·학부모',
    description: '공개 정보 열람 및 자격 셀프체크',
    isAdminArea: false,
  },
  APPLICANT: {
    label: '지원 학생·보호자 (시연)',
    shortLabel: '지원 학생',
    description: '본인 가상 신청 및 상태 조회',
    isAdminArea: false,
  },
  SCHOLAR: {
    label: '장학생 (시연)',
    shortLabel: '장학생',
    description: '본인 성장 여정 및 학업·복무 정보 확인',
    isAdminArea: false,
  },
  ADMIN_NONSAN: {
    label: '논산시 사업담당자',
    shortLabel: '논산시 담당자',
    description: '모집·선발 확정·장학생·예산·성과 총괄',
    isAdminArea: true,
  },
  OPERATOR: {
    label: '운영기관 담당자',
    shortLabel: '운영기관',
    description: '장학생 학업·유학 경보 관리 (최종선발 불가)',
    isAdminArea: true,
  },
  REVIEWER: {
    label: '심사위원 (선택)',
    shortLabel: '심사위원',
    description: '서류·면접 평가 기록 작성 (최종 확정 불가)',
    isAdminArea: true,
  },
};

export function canRoleFinalizeSelection(role: DemoRole): boolean {
  return role === 'ADMIN_NONSAN';
}

export function canRoleTransitionApplication(
  role: DemoRole,
  targetStatus: ApplicationStatus
): { allowed: boolean; reason?: string } {
  if (role === 'CITIZEN' || role === 'APPLICANT' || role === 'SCHOLAR') {
    return { allowed: false, reason: '시민/학생 권한에서는 심사 상태를 변경할 수 없습니다.' };
  }
  if (targetStatus === 'SELECTED' || targetStatus === 'NOT_SELECTED') {
    if (!canRoleFinalizeSelection(role)) {
      return {
        allowed: false,
        reason: '최종 선정/미선발 확정은 논산시 사업담당자 권한만 실행할 수 있습니다.',
      };
    }
  }
  if (role === 'OPERATOR' && targetStatus !== 'DOC_REVIEW') {
    return {
      allowed: false,
      reason: '운영기관 담당자는 지원자 심사 의결 권한이 제한됩니다.',
    };
  }
  return { allowed: true };
}

export function canTransitionScholarPhase(
  scholar: Scholar,
  targetPhase: ScholarPhase,
  role: DemoRole
): { allowed: boolean; reason?: string } {
  if (role !== 'ADMIN_NONSAN' && role !== 'OPERATOR') {
    return {
      allowed: false,
      reason: '장학생 단계 변경은 논산시 사업담당자 또는 운영기관 담당자만 가능합니다.',
    };
  }

  const targetIdx = SCHOLAR_PHASE_ORDER.indexOf(targetPhase);
  const licensedIdx = SCHOLAR_PHASE_ORDER.indexOf('LICENSED');

  if (targetIdx >= licensedIdx) {
    const allVerified = scholar.credentials.every(
      (c) => c.status === 'VERIFIED_DEMO'
    );
    if (!allVerified) {
      return {
        allowed: false,
        reason:
          '해외 의대 인정·예비시험·의사국시 3단계 검증이 모두 "공식 확인 완료(시연)" 상태여야 면허 취득/배치/복무 단계로 전환할 수 있습니다.',
      };
    }
  }

  return { allowed: true };
}
