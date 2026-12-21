export type SourceType =
  | 'PROPOSAL'
  | 'OFFICIAL_VERIFIED'
  | 'DEMO_SIMULATED'
  | 'VERIFICATION_REQUIRED';

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'DOC_REVIEW'
  | 'ASSESSMENT'
  | 'INTERVIEW'
  | 'DECISION_PENDING'
  | 'SELECTED'
  | 'NOT_SELECTED'
  | 'WITHDRAWN';

export type ScholarPhase =
  | 'SELECTED'
  | 'PREPARATION'
  | 'ADMISSION_PENDING'
  | 'ENROLLED'
  | 'STUDYING'
  | 'GRADUATED'
  | 'FOREIGN_SCHOOL_CHECK'
  | 'PRELIM_EXAM'
  | 'NATIONAL_EXAM'
  | 'LICENSED'
  | 'PLACEMENT_PENDING'
  | 'SERVING'
  | 'COMPLETED';

export type ScholarExceptionStatus =
  | 'NONE'
  | 'ON_HOLD'
  | 'WITHDRAWN'
  | 'FAILED_TO_QUALIFY'
  | 'REVIEW_REQUIRED';

export type DemoRole =
  | 'CITIZEN'
  | 'APPLICANT'
  | 'SCHOLAR'
  | 'ADMIN_NONSAN'
  | 'OPERATOR'
  | 'REVIEWER';

export type VerificationState = 'NOT_VERIFIED' | 'IN_REVIEW' | 'VERIFIED_DEMO';

export interface Region {
  id: string;
  name: string;
  priorityFlag: boolean;
  overview: string;
  selectionBackground: string;
  placementOutlook: string;
  geoNote: string;
  sourceType: SourceType;
  mapCoords: {
    cx: number;
    cy: number;
    labelOffsetX?: number;
    labelOffsetY?: number;
    path: string;
  };
}

export interface ProgramCohort {
  id: string;
  label: string;
  year: number;
  targetCount: number;
  startPeriod: string;
  endPeriod: string;
  status: 'RECRUITING_DEMO' | 'ACTIVE_SIM' | 'PLANNED_SIM' | 'COMPLETED_SIM';
  sourceType: SourceType;
}

export interface StatusHistoryItem {
  status: ApplicationStatus;
  changedByRole: DemoRole;
  changedAt: string;
  reason: string;
}

export interface ReviewRecord {
  id: string;
  applicationId: string;
  stage: 'DOC_REVIEW' | 'ASSESSMENT' | 'INTERVIEW' | 'DECISION_PENDING';
  reviewerAlias: string;
  score: number;
  maxScore: number;
  recommendation: 'PASS' | 'HOLD' | 'FAIL';
  comment: string;
  createdAt: string;
}

export interface Application {
  id: string; // e.g., NMT-2026-0001
  cohortId: string;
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
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  sourceType: SourceType;
  history: StatusHistoryItem[];
  reviews: ReviewRecord[];
  linkedScholarId?: string;
}

export interface EligibilityInput {
  grade: 'MIDDLE_3' | 'MIDDLE_2' | 'OTHER';
  continuousResidenceYears: number;
  continuousSchoolingYears: number;
  regionId: string;
  isPriorityRegion: boolean;
  studyAbroadIntent: 'YES' | 'CONSIDERING' | 'NO';
  serviceIntent: 'YES' | 'CONSIDERING' | 'NO';
  preferenceFactors: string[];
}

export interface EligibilityCheckItem {
  id: string;
  label: string;
  status: 'PASS' | 'CHECK' | 'FAIL';
  detail: string;
}

export interface EligibilityCheckResult {
  outcome: 'MATCH' | 'REVIEW_NEEDED' | 'MISMATCH';
  headline: string;
  summary: string;
  items: EligibilityCheckItem[];
  disclaimer: string;
  checkedAt: string;
  ruleVersion: string;
}

export interface StudyTerm {
  id: string;
  academicYear: number;
  term: string;
  attendanceRate: number;
  gpaLabel: string;
  progressPercent: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING' | 'CAUTION';
  note: string;
}

export interface AcademicAlert {
  id: string;
  scholarId: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'ATTENDANCE' | 'ACADEMIC' | 'LANGUAGE' | 'LIFE';
  title: string;
  description: string;
  detectedAt: string;
  status: 'OPEN' | 'RESOLVED';
  resolutionMemo?: string;
  resolvedByRole?: DemoRole;
  resolvedAt?: string;
}

export interface CredentialMilestone {
  id: string;
  type: 'FOREIGN_SCHOOL_RECOGNITION' | 'PRELIM_EXAM' | 'NATIONAL_EXAM';
  label: string;
  status: VerificationState;
  evidenceNote: string;
  updatedAt: string;
  updatedByRole?: DemoRole;
}

export interface Placement {
  regionId: string;
  institutionAlias: string;
  status: 'PLANNED' | 'ASSIGNED' | 'SERVING' | 'COMPLETED';
  startDate?: string;
  targetMonths: number;
  completedMonths: number;
  settlementSupportItems: string[];
  note: string;
}

export interface Scholar {
  id: string;
  alias: string;
  cohortId: string;
  cohortLabel: string;
  applicationId?: string;
  regionId: string;
  phase: ScholarPhase;
  exceptionStatus: ScholarExceptionStatus;
  universityLabel: string;
  simulatedEntryYear: number;
  totalPlannedSupport: number;
  simulatedSpent: number;
  nextMilestone: string;
  mentorNote: string;
  sourceType: SourceType;
  studyTerms: StudyTerm[];
  alerts: AcademicAlert[];
  credentials: CredentialMilestone[];
  placement: Placement;
  updatedAt: string;
}

export interface LearningContent {
  id: string;
  title: string;
  category: '진로특강' | '기초학력' | '해외의대안내' | '학부모설명회';
  audience: string;
  format: '온라인 VOD' | '대면 워크숍' | '가상 설명회' | '가이드북';
  scheduleLabel: string;
  summary: string;
  sourceLabel: string;
  registered: boolean;
  sourceType: SourceType;
}

export interface NoticeItem {
  id: string;
  category: '공지' | '정책검증' | '모집(예시)' | '시스템';
  title: string;
  summary: string;
  content: string;
  publishedAt: string;
  visible: boolean;
  pinned?: boolean;
  sourceType: SourceType;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  sourceType: SourceType;
}

export interface AuditLog {
  id: string;
  actorRole: DemoRole;
  actorAlias: string;
  action: string;
  resourceType: 'APPLICATION' | 'SCHOLAR' | 'CREDENTIAL' | 'ALERT' | 'PLACEMENT' | 'NOTICE' | 'POLICY' | 'SYSTEM';
  resourceId: string;
  summary: string;
  timestamp: string;
}

export interface PolicyVerification {
  id: string;
  topic: string;
  claim: string;
  pocStatus: 'UNCONFIRMED' | 'PROPOSED_ONLY' | 'CHECK_REQUIRED';
  requiredAction: string;
  sourceNote: string;
  lastCheckedNote: string;
  updatedAt: string;
}

export interface DemoScenarioStep {
  step: number;
  title: string;
  description: string;
  route: string;
  roleHint: DemoRole;
}
