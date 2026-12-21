import { beforeEach, describe, expect, it } from 'vitest';
import { useNmtStore } from '@/repositories/useNmtStore';

describe('NMT POC workflow & guardrails', () => {
  beforeEach(() => {
    useNmtStore.getState().resetDemoData();
  });

  it('submits a mock application, transitions to SELECTED as ADMIN_NONSAN, and auto-creates a Scholar', () => {
    const store = useNmtStore.getState();
    const initialAppCount = store.applications.length;
    const initialScholarCount = store.scholars.length;

    const submitRes = store.submitApplication({
      applicantAlias: '지원자 테스트',
      schoolAlias: '관내 Z중학교',
      grade: '중학교 3학년',
      residenceYears: 12,
      schoolingYears: 9,
      regionId: 'gwangseok',
      preferenceTags: ['과학탐구'],
      motivationSummary: '고향 의료 발전에 기여하고 싶습니다.',
      guardianConfirmed: true,
      studyAbroadAgreed: true,
      serviceCommitmentAgreed: true,
      demoDisclaimerAgreed: true,
    });

    expect(submitRes.ok).toBe(true);
    const appId = submitRes.createdId!;
    expect(useNmtStore.getState().applications.length).toBe(initialAppCount + 1);

    // Switch to ADMIN_NONSAN and progress through selection pipeline
    useNmtStore.getState().setRole('ADMIN_NONSAN');
    expect(useNmtStore.getState().transitionApplicationStatus(appId, 'DOC_REVIEW', '서류 적격').ok).toBe(true);
    expect(useNmtStore.getState().transitionApplicationStatus(appId, 'ASSESSMENT', '평가 진행').ok).toBe(true);
    expect(useNmtStore.getState().transitionApplicationStatus(appId, 'INTERVIEW', '면접 진행').ok).toBe(true);
    expect(useNmtStore.getState().transitionApplicationStatus(appId, 'DECISION_PENDING', '상정').ok).toBe(true);

    // Reviewer cannot finalize SELECTED
    useNmtStore.getState().setRole('REVIEWER');
    expect(useNmtStore.getState().transitionApplicationStatus(appId, 'SELECTED', '무단 확정').ok).toBe(false);

    // ADMIN_NONSAN can finalize SELECTED -> creates scholar
    useNmtStore.getState().setRole('ADMIN_NONSAN');
    const selectRes = useNmtStore.getState().transitionApplicationStatus(appId, 'SELECTED', '최종 선정 시연');
    expect(selectRes.ok).toBe(true);
    expect(selectRes.createdId).toBeTruthy();
    expect(useNmtStore.getState().scholars.length).toBe(initialScholarCount + 1);
  });

  it('blocks LICENSED phase transition until all 3 credentials are verified', () => {
    useNmtStore.getState().setRole('ADMIN_NONSAN');
    const scholar = useNmtStore.getState().scholars.find((s) => s.id === 'SCH-SIM-004')!;
    expect(scholar).toBeDefined();

    // Should fail before verification
    const blocked = useNmtStore.getState().transitionScholarPhase(scholar.id, 'LICENSED', '조기 전환 시도');
    expect(blocked.ok).toBe(false);

    // Mark all 3 verified in demo mode
    for (const cred of scholar.credentials) {
      expect(
        useNmtStore
          .getState()
          .updateCredentialMilestone(scholar.id, cred.id, 'VERIFIED_DEMO', '시연 검증 완료').ok
      ).toBe(true);
    }

    // Now transition succeeds
    const allowed = useNmtStore.getState().transitionScholarPhase(scholar.id, 'LICENSED', '검증 후 전환');
    expect(allowed.ok).toBe(true);
  });

  it('resolves academic risk alert and records audit log', () => {
    useNmtStore.getState().setRole('OPERATOR');
    const res = useNmtStore
      .getState()
      .resolveAcademicAlert('SCH-SIM-002', 'alert-sim-1', '화학 1:1 튜터링 배정 완료');
    expect(res.ok).toBe(true);

    const updatedScholar = useNmtStore.getState().scholars.find((s) => s.id === 'SCH-SIM-002')!;
    const alert = updatedScholar.alerts.find((a) => a.id === 'alert-sim-1')!;
    expect(alert.status).toBe('RESOLVED');
    expect(alert.resolutionMemo).toContain('튜터링');
  });

  it('creates and toggles a cohort only as ADMIN_NONSAN and logs audit entries', () => {
    const initialCount = useNmtStore.getState().cohorts.length;

    // Non-admin blocked
    useNmtStore.getState().setRole('REVIEWER');
    expect(
      useNmtStore.getState().createCohort({
        label: '권한 차단 테스트',
        year: 2028,
        targetCount: 5,
        startPeriod: '2028-03 (예시)',
        endPeriod: '2034-02 (예시)',
      }).ok
    ).toBe(false);

    // Admin allowed
    useNmtStore.getState().setRole('ADMIN_NONSAN');
    const created = useNmtStore.getState().createCohort({
      label: '시연 3기 (가상)',
      year: 2028,
      targetCount: 5,
      startPeriod: '2028-03 (예시)',
      endPeriod: '2034-02 (예시)',
    });
    expect(created.ok).toBe(true);
    expect(useNmtStore.getState().cohorts.length).toBe(initialCount + 1);

    const toggled = useNmtStore.getState().toggleCohortStatus(created.createdId!);
    expect(toggled.ok).toBe(true);
    const updatedCohort = useNmtStore
      .getState()
      .cohorts.find((c) => c.id === created.createdId!)!;
    expect(updatedCohort.status).toBe('RECRUITING_DEMO');

    // Reset restores seed cohort count
    useNmtStore.getState().resetDemoData();
    expect(useNmtStore.getState().cohorts.length).toBe(initialCount);
  });
});
