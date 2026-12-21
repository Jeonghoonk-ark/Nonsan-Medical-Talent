import { useState } from 'react';
import { BookOpen, Calendar, Check, Users, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

const CATEGORIES = ['전체', '진로특강', '기초학력', '해외의대안내', '학부모설명회'] as const;

export function LearningPage() {
  const { learningContents, toggleLearningRegistration } = useNmtStore();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('전체');

  const filtered =
    category === '전체'
      ? learningContents
      : learningContents.filter((c) => c.category === category);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-2.5 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          <SourceBadge type="PROPOSAL" label="보편 교육복지" />
          <SourceBadge type="DEMO_SIMULATED" label="예시 콘텐츠" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
          진로·진학 배움터
        </h1>
        <p className="text-sm sm:text-base text-[#3D5A6B]">
          의사 인재 트랙 지원 여부와 무관하게 <strong>논산시 전체 초·중·고 학생과 학부모</strong> 누구나
          이용할 수 있는 열린 에듀테크 배움 공간입니다.
        </p>
      </div>

      {/* Scientific guidance note */}
      <Card className="p-4 bg-[#ECFDF9] border-[#0E8279]/25 flex items-start gap-2.5 text-xs text-[#0A635C]">
        <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-[#0E8279]" aria-hidden="true" />
        <span>
          <strong>공정 교육 원칙:</strong> 모든 진로 탐색 자료는 교과 학습과 실제 활동 경험 등 근거 기반 콘텐츠로 구성하며,
          비과학적 요인(지문·명리학 등)은 인재 선발이나 평가에 사용하지 않습니다.
        </span>
      </Card>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="카테고리 필터">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer',
              category === cat
                ? 'bg-[#143B52] text-white border-[#143B52]'
                : 'bg-white text-[#334E5E] border-[#143B52]/15 hover:border-[#0E8279]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card key={item.id} hoverable className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F5EF] px-2.5 py-1 text-[11px] font-bold text-[#143B52]">
                  <BookOpen className="h-3.5 w-3.5 text-[#0E8279]" aria-hidden="true" />
                  {item.category}
                </span>
                <SourceBadge type={item.sourceType} />
              </div>
              <h2 className="text-base font-extrabold text-[#0C2535] leading-snug">
                {item.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#4C6575]">{item.summary}</p>
              <div className="space-y-1 text-[11px] text-[#5A7383] pt-1">
                <p className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#0E8279]" aria-hidden="true" />
                  대상: {item.audience}
                </p>
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#B98537]" aria-hidden="true" />
                  {item.format} · {item.scheduleLabel}
                </p>
              </div>
            </div>

            <Button
              variant={item.registered ? 'secondary' : 'teal'}
              size="sm"
              onClick={() => toggleLearningRegistration(item.id)}
              className="w-full justify-center"
            >
              {item.registered ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  관심 등록됨 (취소)
                </>
              ) : (
                '모의 수강·참여 신청'
              )}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
