import { useState } from 'react';
import { ChevronDown, Pin, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SourceBadge } from '@/components/ui/SourceBadge';
import { useNmtStore } from '@/repositories/useNmtStore';
import { cn } from '@/lib/utils';

export function NoticesPage() {
  const { notices, faqs } = useNmtStore();
  const [search, setSearch] = useState('');
  const [openNoticeId, setOpenNoticeId] = useState<string | null>(
    notices.find((n) => n.visible)?.id ?? null
  );
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  const visibleNotices = notices
    .filter((n) => n.visible)
    .filter(
      (n) =>
        !search.trim() ||
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.summary.toLowerCase().includes(search.toLowerCase())
    );

  const filteredFaqs = faqs.filter(
    (f) =>
      !search.trim() ||
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <SourceBadge type="DEMO_SIMULATED" label="관리자 게시 제어 연동" />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C2535] tracking-tight">
            공지사항 및 FAQ
          </h1>
          <p className="text-sm text-[#3D5A6B]">
            관리자 포털의 게시/숨김 설정이 이 화면에 실시간 반영됩니다.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A7383]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="공지·질문 검색..."
            aria-label="공지 및 FAQ 검색"
            className="w-full rounded-xl border border-[#143B52]/20 bg-white pl-10 pr-4 py-2 text-sm"
          />
        </div>
      </div>

      {/* Notices */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-[#0C2535]">공지사항</h2>
        {visibleNotices.length === 0 ? (
          <Card className="p-6 text-center text-sm text-[#5A7383]">
            표시할 공지사항이 없습니다.
          </Card>
        ) : (
          visibleNotices.map((notice) => {
            const isOpen = openNoticeId === notice.id;
            return (
              <Card key={notice.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenNoticeId(isOpen ? null : notice.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-start justify-between gap-4 hover:bg-[#F7F5EF]/50 transition cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.pinned && (
                        <Pin className="h-3.5 w-3.5 text-[#0E8279]" aria-label="고정 공지" />
                      )}
                      <span className="rounded-md bg-[#143B52]/8 px-2 py-0.5 text-[10px] font-bold text-[#143B52]">
                        {notice.category}
                      </span>
                      <SourceBadge type={notice.sourceType} />
                      <span className="text-[11px] text-[#5A7383] tabular-nums">
                        {notice.publishedAt}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0C2535]">
                      {notice.title}
                    </h3>
                    <p className="text-xs text-[#5A7383]">{notice.summary}</p>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-[#5A7383] mt-1 transition-transform',
                      isOpen && 'rotate-180 text-[#0E8279]'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 py-4 text-sm leading-relaxed text-[#334E5E] border-t border-[#143B52]/10 bg-[#F7F5EF]/45">
                    {notice.content}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </section>

      {/* FAQs */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-[#0C2535]">자주 묻는 질문 (FAQ)</h2>
        {filteredFaqs.map((faq) => {
          const isOpen = openFaqId === faq.id;
          return (
            <Card key={faq.id} className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F7F5EF]/50 transition cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#ECFDF9] px-2 py-0.5 text-[10px] font-bold text-[#0E8279]">
                    {faq.category}
                  </span>
                  <span className="text-sm font-bold text-[#0C2535]">{faq.question}</span>
                </div>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-[#5A7383] transition-transform',
                    isOpen && 'rotate-180 text-[#0E8279]'
                  )}
                />
              </button>
              {isOpen && (
                <div className="px-5 py-4 text-xs sm:text-sm leading-relaxed text-[#3D5A6B] border-t border-[#143B52]/10 bg-[#F7F5EF]/45">
                  {faq.answer}
                </div>
              )}
            </Card>
          );
        })}
      </section>
    </div>
  );
}
