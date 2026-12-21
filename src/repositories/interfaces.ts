import type {
  Application,
  ApplicationStatus,
  AuditLog,
  DemoRole,
  EligibilityCheckResult,
  FaqItem,
  LearningContent,
  NoticeItem,
  Placement,
  PolicyVerification,
  ProgramCohort,
  Region,
  ReviewRecord,
  Scholar,
  ScholarPhase,
  VerificationState,
} from '@/domain/types';

export interface SubmitApplicationPayload {
  applicantAlias: string;
  schoolAlias: string;
  grade: string;
  residenceYears: number;
  schoolingYears: number;
  regionId: string;
  preferenceTags: string[];
  motivationSummary: string;
  guardianConfirmed: boolean;
  studyAbroadAgreed: boolean;
  serviceCommitmentAgreed: boolean;
  demoDisclaimerAgreed: boolean;
  isDraft?: boolean;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  createdId?: string;
}

/**
 * Future FastAPI Adapter와 동일한 계약을 유지하기 위한 저장소 인터페이스.
 * POC에서는 Zustand + localStorage 기반 Mock Adapter로 구현합니다.
 */
export interface NmtRepositoryState {
  currentRole: DemoRole;
  myApplicationId: string | null;
  lastEligibility: EligibilityCheckResult | null;
  prefillRegionId: string | null;
  completedScenarioSteps: number[];
  demoGuideOpen: boolean;

  regions: Region[];
  cohorts: ProgramCohort[];
  applications: Application[];
  scholars: Scholar[];
  learningContents: LearningContent[];
  notices: NoticeItem[];
  faqs: FaqItem[];
  policyVerifications: PolicyVerification[];
  auditLogs: AuditLog[];

  setRole: (role: DemoRole) => void;
  setLastEligibility: (result: EligibilityCheckResult | null, regionId?: string) => void;
  setMyApplicationId: (id: string | null) => void;
  toggleScenarioStep: (step: number) => void;
  setDemoGuideOpen: (open: boolean) => void;

  createCohort: (payload: {
    label: string;
    year: number;
    targetCount: number;
    startPeriod: string;
    endPeriod: string;
  }) => ActionResult;
  toggleCohortStatus: (cohortId: string) => ActionResult;

  submitApplication: (payload: SubmitApplicationPayload) => ActionResult;
  transitionApplicationStatus: (
    applicationId: string,
    targetStatus: ApplicationStatus,
    reason: string
  ) => ActionResult;
  addReviewRecord: (
    applicationId: string,
    review: Omit<ReviewRecord, 'id' | 'applicationId' | 'createdAt'>
  ) => ActionResult;

  transitionScholarPhase: (
    scholarId: string,
    targetPhase: ScholarPhase,
    memo: string
  ) => ActionResult;
  updateCredentialMilestone: (
    scholarId: string,
    credentialId: string,
    status: VerificationState,
    evidenceNote: string
  ) => ActionResult;
  resolveAcademicAlert: (
    scholarId: string,
    alertId: string,
    resolutionMemo: string
  ) => ActionResult;
  updatePlacement: (
    scholarId: string,
    patch: Partial<Placement>
  ) => ActionResult;

  toggleLearningRegistration: (contentId: string) => void;
  toggleNoticeVisibility: (noticeId: string) => ActionResult;
  updatePolicyVerificationNote: (
    verificationId: string,
    note: string
  ) => ActionResult;
  resetDemoData: () => void;
}
