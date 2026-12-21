import { Link } from 'react-router-dom';
import { ArrowRight, ShieldAlert, CheckCircle2, FileWarning } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { Button } from '@/components/ui/Button';
import { useNmtStore } from '@/repositories/useNmtStore';

const PROPOSAL_SUMMARY = [
  { label: '주관(제안)', value: '논산시 단독 주관 제안' },
  { label: '선발 대상(제안)', value: '관내 9년 이상 연속 거주·재학한 중학교 3학년' },
  { label: '선발 규모(제안)', value: '연 5명 (광석·부적·가야곡·은진·채운면 우선)' },
  { label: '유학 대상(제안)', value: '우즈베키스탄 나망간 임펄스 의과대학 6년 과정 (국내 인정 검증 선행)' },
  { label: '재정지원 상한(제안)', value: '1인 연 4,000만 원 / 6년 최대 2억 4,000만 원' },
  { label: '복무 모델(제안)', value: '국내 의사면허 취득 후 논산 지정 지역 6년 복무 제안' },
  { label: '연차 확대 시나리오', value: '6개 기수 30명 기준, 총지원 약정 72억 원 (첫 6개년 현금 집행 42억 원과 구분)' },
];

const ROADMAP = [
  { phase: '1단계', title: '정책 검증 및 법·제도 정비', desc: '해외 의대 국내 인정 확인, 조례·약정 검토, 보호·안전 체계 수립' },
  { phase: '2단계', title: '선발·예비교육 및 플랫폼 구축', desc: '공개 모집, 투명 심사, 진로·진학 배움터 보편 교육복지 운영' },
  { phase: '3단계', title: '해외 의학교육 전주기 모니터링', desc: '학기별 학업·출결 관리, 조기 경보, 장학금 집행 시나리오 정산' },
  { phase: '4단계', title: '국내 면허 검증 및 지역 복무 배치', desc: '예비시험·국시 공식 확인 후 지정 면 배치 및 정착지원' },
];

export function AboutPage() {
  const { policyVerifications } = useNmtStore();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <SourceBadge type="PROPOSAL" />
          <SourceBadge type="VERIFICATION_REQUIRED" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
          사업소개 및 정책 전제 검증
        </h1>
        <p className="text-sm sm:text-base text-[#3D5A6B] leading-relaxed">
          「논산시 ‘지역 사랑 의사’ 인재 양성 프로젝트 정책제안서」의 추진 배경과
          핵심 조건, 그리고 실제 사업 도입 전 반드시 확인해야 할 검증 항목을
          투명하게 공개합니다.
        </p>
      </div>

      {/* Important Notice */}
      <Card className="p-5 bg-[#FDF9F1] border-[#D9A75C]/45 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-[#B98537] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-[#6E4D19] leading-relaxed">
          <strong>주의:</strong> 본 안내는 정책제안서의 디지털 구현 가능성을 설명하기 위한 자료이며,
          사업 승인·의료인 자격 인정·예산 확보·법적 강제력을 보증하지 않습니다.
        </p>
      </Card>

      {/* Proposal Table */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0C2535]">제안서상 시범 조건 요약</h2>
        <Card className="overflow-hidden">
          <div className="divide-y divide-[#143B52]/10">
            {PROPOSAL_SUMMARY.map((row) => (
              <div
                key={row.label}
                className="grid sm:grid-cols-12 gap-1 sm:gap-4 px-5 py-4 items-center"
              >
                <div className="sm:col-span-4 text-xs sm:text-sm font-bold text-[#143B52]">
                  {row.label}
                </div>
                <div className="sm:col-span-8 text-sm text-[#334E5E] flex flex-wrap items-center justify-between gap-2">
                  <span>{row.value}</span>
                  <SourceBadge type="PROPOSAL" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Roadmap */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0C2535]">추진 로드맵 (예시)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP.map((item) => (
            <Card key={item.phase} hoverable className="p-5 space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF9] text-[#0E8279] px-2.5 py-0.5 text-xs font-bold">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {item.phase}
              </span>
              <h3 className="text-base font-bold text-[#0C2535] pt-1">{item.title}</h3>
              <p className="text-xs leading-relaxed text-[#4C6575]">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Policy Verification Checklist */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#0C2535] flex items-center gap-2">
              <FileWarning className="h-5 w-5 text-rose-600" aria-hidden="true" />
              정책 전제 검증 목록 (7대 항목)
            </h2>
            <p className="text-xs sm:text-sm text-[#4C6575] mt-1">
              실제 사업 확정·시행 전 공식 기관과 법률 검토로 확인되어야 하는 핵심 사항입니다.
            </p>
          </div>
          <SourceBadge type="VERIFICATION_REQUIRED" />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {policyVerifications.map((pv) => (
            <Card key={pv.id} className="p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0C2535]">{pv.topic}</h3>
                <SourceBadge
                  type="VERIFICATION_REQUIRED"
                  label={
                    pv.pocStatus === 'UNCONFIRMED'
                      ? '미확정'
                      : pv.pocStatus === 'PROPOSED_ONLY'
                      ? '제안 단계'
                      : '재확인 필요'
                  }
                />
              </div>
              <p className="text-xs text-[#334E5E]">{pv.claim}</p>
              <div className="rounded-lg bg-[#F7F5EF] p-3 text-xs text-[#143B52] space-y-1">
                <p>
                  <strong>필요 조치:</strong> {pv.requiredAction}
                </p>
                <p className="text-[11px] text-[#5A7383]">
                  출처: {pv.sourceNote} · 점검: {pv.lastCheckedNote}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link to="/eligibility">
          <Button variant="teal" size="lg">
            자격 사전체크 해보기
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
        <Link to="/regions">
          <Button variant="outline" size="lg">
            우선 5개 면 지도 보기
          </Button>
        </Link>
      </div>
    </div>
  );
}
