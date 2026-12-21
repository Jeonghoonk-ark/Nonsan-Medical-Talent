import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  SEED_APPLICATIONS,
  SEED_AUDIT_LOGS,
  SEED_COHORTS,
  SEED_FAQS,
  SEED_LEARNING_CONTENTS,
  SEED_NOTICES,
  SEED_POLICY_VERIFICATIONS,
  SEED_REGIONS,
  SEED_SCHOLARS,
} from '@/data/mock/seed';
import {
  APPLICATION_ALLOWED_TRANSITIONS,
  APPLICATION_STATUS_META,
  ROLE_META,
  SCHOLAR_PHASE_META,
  VERIFICATION_STATE_META,
  canRoleTransitionApplication,
  canTransitionScholarPhase,
} from '@/domain/transitions';
import type { ApplicationStatus, AuditLog, DemoRole, Scholar } from '@/domain/types';
import { generateReceiptNumber } from '@/lib/utils';
import type { ActionResult, NmtRepositoryState } from './interfaces';

function makeAuditLog(
  role: DemoRole,
  action: string,
  resourceType: AuditLog['resourceType'],
  resourceId: string,
  summary: string
): AuditLog {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorRole: role,
    actorAlias: ROLE_META[role].shortLabel + '(시연)',
    action,
    resourceType,
    resourceId,
    summary,
    timestamp: new Date().toISOString(),
  };
}

function getInitialData() {
  return {
    currentRole: 'CITIZEN' as DemoRole,
    myApplicationId: 'NMT-2026-0001' as string | null,
    lastEligibility: null,
    prefillRegionId: null as string | null,
    completedScenarioSteps: [] as number[],
    demoGuideOpen: false,
    regions: SEED_REGIONS,
    cohorts: SEED_COHORTS,
    applications: SEED_APPLICATIONS,
    scholars: SEED_SCHOLARS,
    learningContents: SEED_LEARNING_CONTENTS,
    notices: SEED_NOTICES,
    faqs: SEED_FAQS,
    policyVerifications: SEED_POLICY_VERIFICATIONS,
    auditLogs: SEED_AUDIT_LOGS,
  };
}

export const useNmtStore = create<NmtRepositoryState>()(
  persist(
    (set, get) => ({
      ...getInitialData(),

      setRole: (role) => set({ currentRole: role }),

      setLastEligibility: (result, regionId) =>
        set({
          lastEligibility: result,
          prefillRegionId: regionId ?? get().prefillRegionId,
        }),

      setMyApplicationId: (id) => set({ myApplicationId: id }),

      toggleScenarioStep: (step) =>
        set((state) => ({
          completedScenarioSteps: state.completedScenarioSteps.includes(step)
            ? state.completedScenarioSteps.filter((s) => s !== step)
            : [...state.completedScenarioSteps, step],
        })),

      setDemoGuideOpen: (open) => set({ demoGuideOpen: open }),

      createCohort: (payload): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN') {
          return {
            ok: false,
            message: '기수 생성은 논산시 사업담당자 권한만 실행할 수 있습니다.',
          };
        }
        const label = payload.label.trim();
        if (!label) {
          return { ok: false, message: '기수명을 입력해 주세요.' };
        }
        if (payload.targetCount < 1 || payload.targetCount > 50) {
          return { ok: false, message: '목표 선발 인원은 1~50명 사이로 입력해 주세요.' };
        }
        const newId = `cohort-sim-${payload.year}-${Date.now().toString(36).slice(-4)}`;
        const newCohort = {
          id: newId,
          label,
          year: payload.year,
          targetCount: payload.targetCount,
          startPeriod: payload.startPeriod.trim() || `${payload.year}-03 (예시)`,
          endPeriod: payload.endPeriod.trim() || `${payload.year + 6}-02 (예시)`,
          status: 'PLANNED_SIM' as const,
          sourceType: 'DEMO_SIMULATED' as const,
        };
        set({
          cohorts: [newCohort, ...state.cohorts],
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '모집 기수 생성',
              'SYSTEM',
              newId,
              `새 시연 기수 "${label}" (${payload.year}년, 목표 ${payload.targetCount}명) 생성`
            ),
            ...state.auditLogs,
          ],
        });
        return {
          ok: true,
          message: `시연 기수 "${label}"이(가) 생성되었습니다.`,
          createdId: newId,
        };
      },

      toggleCohortStatus: (cohortId): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN') {
          return {
            ok: false,
            message: '기수 상태 변경은 논산시 사업담당자 권한만 실행할 수 있습니다.',
          };
        }
        const target = state.cohorts.find((c) => c.id === cohortId);
        if (!target) {
          return { ok: false, message: '대상 기수를 찾을 수 없습니다.' };
        }
        const nextStatus =
          target.status === 'PLANNED_SIM'
            ? ('RECRUITING_DEMO' as const)
            : target.status === 'RECRUITING_DEMO'
            ? ('ACTIVE_SIM' as const)
            : ('PLANNED_SIM' as const);
        const statusLabel =
          nextStatus === 'RECRUITING_DEMO'
            ? '모집 중(시연)'
            : nextStatus === 'ACTIVE_SIM'
            ? '진행 중(가상)'
            : '예정(가상)';
        set({
          cohorts: state.cohorts.map((c) =>
            c.id === cohortId ? { ...c, status: nextStatus } : c
          ),
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '기수 상태 변경',
              'SYSTEM',
              cohortId,
              `"${target.label}" 상태 → ${statusLabel}`
            ),
            ...state.auditLogs,
          ],
        });
        return {
          ok: true,
          message: `"${target.label}" 상태가 "${statusLabel}"(으)로 변경되었습니다.`,
        };
      },

      submitApplication: (payload): ActionResult => {
        const state = get();
        const now = new Date().toISOString();
        const newId = generateReceiptNumber(state.applications.length);
        const status: ApplicationStatus = payload.isDraft ? 'DRAFT' : 'SUBMITTED';

        const newApp = {
          id: newId,
          cohortId: 'cohort-sim-2026',
          applicantAlias: payload.applicantAlias.trim() || '지원자(가명)',
          schoolAlias: payload.schoolAlias.trim() || '관내 중학교(가상)',
          grade: payload.grade,
          residenceYears: payload.residenceYears,
          schoolingYears: payload.schoolingYears,
          regionId: payload.regionId,
          preferenceTags: payload.preferenceTags,
          motivationSummary: payload.motivationSummary,
          guardianConfirmed: payload.guardianConfirmed,
          studyAbroadAgreed: payload.studyAbroadAgreed,
          serviceCommitmentAgreed: payload.serviceCommitmentAgreed,
          demoDisclaimerAgreed: payload.demoDisclaimerAgreed,
          status,
          submittedAt: now,
          updatedAt: now,
          sourceType: 'DEMO_SIMULATED' as const,
          history: [
            {
              status,
              changedByRole: 'APPLICANT' as DemoRole,
              changedAt: now,
              reason: payload.isDraft ? '모의 지원서 임시저장' : '모의 지원서 온라인 제출(시연)',
            },
          ],
          reviews: [],
        };

        const log = makeAuditLog(
          'APPLICANT',
          payload.isDraft ? '모의 지원 임시저장' : '모의 지원 접수',
          'APPLICATION',
          newId,
          `${newApp.applicantAlias} (${newId}) ${payload.isDraft ? '임시저장' : '접수 완료'}`
        );

        set({
          applications: [newApp, ...state.applications],
          myApplicationId: newId,
          auditLogs: [log, ...state.auditLogs],
        });

        return {
          ok: true,
          message: payload.isDraft
            ? `임시저장되었습니다. 접수번호: ${newId}`
            : `모의 신청이 접수되었습니다. 접수번호: ${newId}`,
          createdId: newId,
        };
      },

      transitionApplicationStatus: (
        applicationId,
        targetStatus,
        reason
      ): ActionResult => {
        const state = get();
        const role = state.currentRole;
        const app = state.applications.find((a) => a.id === applicationId);
        if (!app) {
          return { ok: false, message: '대상 지원서를 찾을 수 없습니다.' };
        }

        const roleCheck = canRoleTransitionApplication(role, targetStatus);
        if (!roleCheck.allowed) {
          return { ok: false, message: roleCheck.reason ?? '권한이 없습니다.' };
        }

        const allowed = APPLICATION_ALLOWED_TRANSITIONS[app.status] ?? [];
        if (!allowed.includes(targetStatus)) {
          return {
            ok: false,
            message: `${APPLICATION_STATUS_META[app.status].label} 상태에서 ${APPLICATION_STATUS_META[targetStatus].label} 상태로 직접 전환할 수 없습니다.`,
          };
        }

        const trimmedReason = reason.trim();
        if (!trimmedReason) {
          return { ok: false, message: '상태 변경 사유를 입력해 주세요.' };
        }

        const now = new Date().toISOString();
        let createdScholar: Scholar | null = null;
        let linkedScholarId = app.linkedScholarId;

        if (targetStatus === 'SELECTED' && !linkedScholarId) {
          const regionName =
            state.regions.find((r) => r.id === app.regionId)?.name ?? '지정 면';
          const newScholarId = `SCH-SIM-${String(state.scholars.length + 1).padStart(3, '0')}`;
          linkedScholarId = newScholarId;
          createdScholar = {
            id: newScholarId,
            alias: `${app.applicantAlias} → 장학생`,
            cohortId: app.cohortId,
            cohortLabel: '시연 1기',
            applicationId: app.id,
            regionId: app.regionId,
            phase: 'PREPARATION',
            exceptionStatus: 'NONE',
            universityLabel: '나망간 임펄스 의대 예정(국내 인정 검증 선행)',
            simulatedEntryYear: 2027,
            totalPlannedSupport: 240_000_000,
            simulatedSpent: 0,
            nextMilestone: '예비교육 오리엔테이션 및 기초학력 진단(시연)',
            mentorNote: `최종 선정(시연)으로 자동 생성된 장학생 프로필입니다(${regionName} 우선배정 예시).`,
            sourceType: 'DEMO_SIMULATED',
            studyTerms: [
              {
                id: `st-${Date.now()}`,
                academicYear: 1,
                term: '예비교육 준비(가상)',
                attendanceRate: 100,
                gpaLabel: '예정',
                progressPercent: 10,
                status: 'UPCOMING',
                note: '선발 직후 예비교육 단계 진입',
              },
            ],
            alerts: [],
            credentials: [
              {
                id: `cred-${newScholarId}-1`,
                type: 'FOREIGN_SCHOOL_RECOGNITION',
                label: '외국 의대 국내 인정 검증',
                status: 'NOT_VERIFIED',
                evidenceNote: '공식 확인 전(시연)',
                updatedAt: now,
              },
              {
                id: `cred-${newScholarId}-2`,
                type: 'PRELIM_EXAM',
                label: '의사 예비시험',
                status: 'NOT_VERIFIED',
                evidenceNote: '향후 응시 예정',
                updatedAt: now,
              },
              {
                id: `cred-${newScholarId}-3`,
                type: 'NATIONAL_EXAM',
                label: '의사 국가시험',
                status: 'NOT_VERIFIED',
                evidenceNote: '향후 응시 예정',
                updatedAt: now,
              },
            ],
            placement: {
              regionId: app.regionId,
              institutionAlias: `${regionName} 지정 의료기관(예정·가상)`,
              status: 'PLANNED',
              targetMonths: 72,
              completedMonths: 0,
              settlementSupportItems: ['주거 정착 지원(검토안)'],
              note: '면허 검증 완료 후 배치 계획 확정 예정',
            },
            updatedAt: now,
          };
        }

        const updatedApplications = state.applications.map((item) =>
          item.id === applicationId
            ? {
                ...item,
                status: targetStatus,
                updatedAt: now,
                linkedScholarId,
                history: [
                  ...item.history,
                  {
                    status: targetStatus,
                    changedByRole: role,
                    changedAt: now,
                    reason: trimmedReason,
                  },
                ],
              }
            : item
        );

        const logs: AuditLog[] = [
          makeAuditLog(
            role,
            '지원 상태 변경',
            'APPLICATION',
            applicationId,
            `${app.applicantAlias}: ${APPLICATION_STATUS_META[app.status].shortLabel} → ${APPLICATION_STATUS_META[targetStatus].shortLabel} (${trimmedReason})`
          ),
        ];

        if (createdScholar) {
          logs.unshift(
            makeAuditLog(
              role,
              '장학생 프로필 생성',
              'SCHOLAR',
              createdScholar.id,
              `${app.applicantAlias} 최종 선정에 따라 성장 타임라인(${createdScholar.id}) 자동 생성`
            )
          );
        }

        set({
          applications: updatedApplications,
          scholars: createdScholar ? [createdScholar, ...state.scholars] : state.scholars,
          auditLogs: [...logs, ...state.auditLogs],
        });

        return {
          ok: true,
          message: createdScholar
            ? `최종 선정(시연) 완료! 장학생 프로필(${createdScholar.id})이 자동 생성되었습니다.`
            : `${APPLICATION_STATUS_META[targetStatus].label} 상태로 변경되었습니다.`,
          createdId: createdScholar?.id,
        };
      },

      addReviewRecord: (applicationId, review): ActionResult => {
        const state = get();
        const role = state.currentRole;
        if (role !== 'ADMIN_NONSAN' && role !== 'REVIEWER') {
          return {
            ok: false,
            message: '평가 기록 작성은 논산시 담당자 또는 심사위원 권한만 가능합니다.',
          };
        }

        const app = state.applications.find((a) => a.id === applicationId);
        if (!app) {
          return { ok: false, message: '대상 지원서를 찾을 수 없습니다.' };
        }

        const now = new Date().toISOString();
        const newReview = {
          ...review,
          id: `rev-${Date.now()}`,
          applicationId,
          createdAt: now,
        };

        set({
          applications: state.applications.map((item) =>
            item.id === applicationId
              ? { ...item, updatedAt: now, reviews: [...item.reviews, newReview] }
              : item
          ),
          auditLogs: [
            makeAuditLog(
              role,
              '심사 평가 기록',
              'APPLICATION',
              applicationId,
              `${app.applicantAlias} ${review.stage} 평가 ${review.score}/${review.maxScore} (${review.recommendation})`
            ),
            ...state.auditLogs,
          ],
        });

        return { ok: true, message: '심사 평가 기록이 저장되었습니다.' };
      },

      transitionScholarPhase: (scholarId, targetPhase, memo): ActionResult => {
        const state = get();
        const scholar = state.scholars.find((s) => s.id === scholarId);
        if (!scholar) {
          return { ok: false, message: '장학생 정보를 찾을 수 없습니다.' };
        }

        const check = canTransitionScholarPhase(scholar, targetPhase, state.currentRole);
        if (!check.allowed) {
          return { ok: false, message: check.reason ?? '단계를 변경할 수 없습니다.' };
        }

        const now = new Date().toISOString();
        set({
          scholars: state.scholars.map((s) =>
            s.id === scholarId
              ? {
                  ...s,
                  phase: targetPhase,
                  mentorNote: memo.trim() || s.mentorNote,
                  updatedAt: now,
                  placement:
                    targetPhase === 'SERVING' && s.placement.status !== 'SERVING'
                      ? {
                          ...s.placement,
                          status: 'SERVING',
                          startDate: s.placement.startDate ?? now.slice(0, 10),
                          completedMonths: Math.max(s.placement.completedMonths, 1),
                        }
                      : targetPhase === 'COMPLETED'
                      ? {
                          ...s.placement,
                          status: 'COMPLETED',
                          completedMonths: s.placement.targetMonths,
                        }
                      : s.placement,
                }
              : s
          ),
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '성장 단계 전환',
              'SCHOLAR',
              scholarId,
              `${scholar.alias}: ${SCHOLAR_PHASE_META[scholar.phase].label} → ${SCHOLAR_PHASE_META[targetPhase].label}`
            ),
            ...state.auditLogs,
          ],
        });

        return {
          ok: true,
          message: `${SCHOLAR_PHASE_META[targetPhase].label} 단계로 전환되었습니다.`,
        };
      },

      updateCredentialMilestone: (
        scholarId,
        credentialId,
        status,
        evidenceNote
      ): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN' && state.currentRole !== 'OPERATOR') {
          return {
            ok: false,
            message: '자격 검증 상태 변경은 담당자 권한만 가능합니다.',
          };
        }

        const scholar = state.scholars.find((s) => s.id === scholarId);
        if (!scholar) {
          return { ok: false, message: '장학생 정보를 찾을 수 없습니다.' };
        }

        const cred = scholar.credentials.find((c) => c.id === credentialId);
        if (!cred) {
          return { ok: false, message: '검증 항목을 찾을 수 없습니다.' };
        }

        const now = new Date().toISOString();
        set({
          scholars: state.scholars.map((s) =>
            s.id === scholarId
              ? {
                  ...s,
                  updatedAt: now,
                  credentials: s.credentials.map((c) =>
                    c.id === credentialId
                      ? {
                          ...c,
                          status,
                          evidenceNote: evidenceNote.trim() || c.evidenceNote,
                          updatedAt: now,
                          updatedByRole: state.currentRole,
                        }
                      : c
                  ),
                }
              : s
          ),
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '면허 검증 상태 변경',
              'CREDENTIAL',
              scholarId,
              `${scholar.alias} [${cred.label}] → ${VERIFICATION_STATE_META[status].label}`
            ),
            ...state.auditLogs,
          ],
        });

        return {
          ok: true,
          message: `${cred.label} 상태가 "${VERIFICATION_STATE_META[status].label}"(으)로 업데이트되었습니다.`,
        };
      },

      resolveAcademicAlert: (scholarId, alertId, resolutionMemo): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN' && state.currentRole !== 'OPERATOR') {
          return {
            ok: false,
            message: '학업 경보 조치는 담당자 권한만 기록할 수 있습니다.',
          };
        }
        const memo = resolutionMemo.trim();
        if (!memo) {
          return { ok: false, message: '대응 조치 내용을 입력해 주세요.' };
        }

        const scholar = state.scholars.find((s) => s.id === scholarId);
        if (!scholar) return { ok: false, message: '장학생을 찾을 수 없습니다.' };

        const now = new Date().toISOString();
        const updatedScholars = state.scholars.map((s) => {
          if (s.id !== scholarId) return s;
          const nextAlerts = s.alerts.map((a) =>
            a.id === alertId
              ? {
                  ...a,
                  status: 'RESOLVED' as const,
                  resolutionMemo: memo,
                  resolvedByRole: state.currentRole,
                  resolvedAt: now,
                }
              : a
          );
          const hasOpenAlert = nextAlerts.some((a) => a.status === 'OPEN');
          return {
            ...s,
            alerts: nextAlerts,
            exceptionStatus: hasOpenAlert ? s.exceptionStatus : ('NONE' as const),
            updatedAt: now,
          };
        });

        set({
          scholars: updatedScholars,
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '학업 경보 조치',
              'ALERT',
              alertId,
              `${scholar.alias} 경보 대응 완료: ${memo}`
            ),
            ...state.auditLogs,
          ],
        });

        return { ok: true, message: '학업 경보 대응 기록이 저장되었습니다.' };
      },

      updatePlacement: (scholarId, patch): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN' && state.currentRole !== 'OPERATOR') {
          return {
            ok: false,
            message: '지역복무 배치 수정은 담당자 권한만 가능합니다.',
          };
        }
        const scholar = state.scholars.find((s) => s.id === scholarId);
        if (!scholar) return { ok: false, message: '장학생을 찾을 수 없습니다.' };

        const now = new Date().toISOString();
        set({
          scholars: state.scholars.map((s) =>
            s.id === scholarId
              ? {
                  ...s,
                  regionId: patch.regionId ?? s.regionId,
                  placement: { ...s.placement, ...patch },
                  updatedAt: now,
                }
              : s
          ),
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '지역복무 배치 수정',
              'PLACEMENT',
              scholarId,
              `${scholar.alias} 복무 배치 정보 업데이트(시연)`
            ),
            ...state.auditLogs,
          ],
        });

        return { ok: true, message: '지역복무 배치 정보가 반영되었습니다.' };
      },

      toggleLearningRegistration: (contentId) =>
        set((state) => ({
          learningContents: state.learningContents.map((c) =>
            c.id === contentId ? { ...c, registered: !c.registered } : c
          ),
        })),

      toggleNoticeVisibility: (noticeId): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN') {
          return {
            ok: false,
            message: '공지 게시/숨김 관리는 논산시 사업담당자 권한만 가능합니다.',
          };
        }
        const target = state.notices.find((n) => n.id === noticeId);
        if (!target) return { ok: false, message: '공지를 찾을 수 없습니다.' };

        set({
          notices: state.notices.map((n) =>
            n.id === noticeId ? { ...n, visible: !n.visible } : n
          ),
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              target.visible ? '공지 숨김' : '공지 게시',
              'NOTICE',
              noticeId,
              `"${target.title}" 상태 변경 → ${target.visible ? '숨김' : '게시'}`
            ),
            ...state.auditLogs,
          ],
        });
        return {
          ok: true,
          message: target.visible ? '공지가 숨김 처리되었습니다.' : '공지가 게시되었습니다.',
        };
      },

      updatePolicyVerificationNote: (verificationId, note): ActionResult => {
        const state = get();
        if (state.currentRole !== 'ADMIN_NONSAN') {
          return {
            ok: false,
            message: '정책 검증 메모 수정은 논산시 사업담당자 권한만 가능합니다.',
          };
        }
        const now = new Date().toISOString().slice(0, 10);
        set({
          policyVerifications: state.policyVerifications.map((p) =>
            p.id === verificationId
              ? { ...p, lastCheckedNote: note, updatedAt: now }
              : p
          ),
          auditLogs: [
            makeAuditLog(
              state.currentRole,
              '정책 검증 메모 수정',
              'POLICY',
              verificationId,
              `검증 항목(${verificationId}) 점검 메모 갱신`
            ),
            ...state.auditLogs,
          ],
        });
        return { ok: true, message: '점검 메모가 저장되었습니다.' };
      },

      resetDemoData: () => {
        set({
          ...getInitialData(),
          auditLogs: [
            makeAuditLog(
              'ADMIN_NONSAN',
              '시연 데이터 초기화',
              'SYSTEM',
              'POC-SEED',
              '가상 시연 데이터를 초기 기준 상태로 되돌렸습니다.'
            ),
            ...SEED_AUDIT_LOGS,
          ],
        });
      },
    }),
    {
      name: 'nmt-poc-store-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentRole: state.currentRole,
        myApplicationId: state.myApplicationId,
        lastEligibility: state.lastEligibility,
        prefillRegionId: state.prefillRegionId,
        completedScenarioSteps: state.completedScenarioSteps,
        cohorts: state.cohorts,
        applications: state.applications,
        scholars: state.scholars,
        learningContents: state.learningContents,
        notices: state.notices,
        policyVerifications: state.policyVerifications,
        auditLogs: state.auditLogs,
      }),
    }
  )
);
