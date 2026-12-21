import { describe, expect, it } from 'vitest';
import { evaluateEligibility } from '@/domain/eligibility';

describe('evaluateEligibility', () => {
  it('returns MATCH when all proposal criteria are met', () => {
    const res = evaluateEligibility({
      grade: 'MIDDLE_3',
      continuousResidenceYears: 12,
      continuousSchoolingYears: 9,
      regionId: 'gwangseok',
      isPriorityRegion: true,
      studyAbroadIntent: 'YES',
      serviceIntent: 'YES',
      preferenceFactors: ['과학동아리 활동'],
    });
    expect(res.outcome).toBe('MATCH');
    expect(res.headline).toBe('기본조건과 일치');
    expect(res.disclaimer).toContain('실제 선발 적격 판정');
  });

  it('returns REVIEW_NEEDED when borderline residence or non-priority region', () => {
    const res = evaluateEligibility({
      grade: 'MIDDLE_3',
      continuousResidenceYears: 7,
      continuousSchoolingYears: 9,
      regionId: 'other',
      isPriorityRegion: false,
      studyAbroadIntent: 'YES',
      serviceIntent: 'CONSIDERING',
      preferenceFactors: [],
    });
    expect(res.outcome).toBe('REVIEW_NEEDED');
    expect(res.headline).toBe('추가 확인 필요');
  });

  it('returns MISMATCH when key criteria fail', () => {
    const res = evaluateEligibility({
      grade: 'OTHER',
      continuousResidenceYears: 3,
      continuousSchoolingYears: 3,
      regionId: 'other',
      isPriorityRegion: false,
      studyAbroadIntent: 'NO',
      serviceIntent: 'NO',
      preferenceFactors: [],
    });
    expect(res.outcome).toBe('MISMATCH');
    expect(res.headline).toBe('제안서상 조건과 불일치');
  });
});
