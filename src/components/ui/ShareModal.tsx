import { useEffect, useState } from 'react';
import { Check, Copy, Link2, MessageCircle, Share2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const SHARE_URL = 'https://nonsan-med.nexis.it.kr/';
const SHARE_TITLE = '논산시 지역 사랑 의사 인재 양성 통합 포털 (POC)';
const SHARE_TEXT =
  '논산에서 시작된 꿈, 다시 논산의 건강한 미래로.\n지역인재 발굴·선발·의학교육·국내 면허 검증·6년 지역복무 전주기 통합 포털 시연(POC)을 직접 체험해 보세요.';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShareModal({ open, onClose }: ShareModalProps) {
  const [copiedType, setCopiedType] = useState<'url' | 'kakao' | null>(null);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const copyText = async (text: string, type: 'url' | 'kakao') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2400);
    } catch {
      window.prompt('아래 내용을 복사해 공유해 주세요.', text);
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: SHARE_TITLE,
        text: SHARE_TEXT,
        url: SHARE_URL,
      });
    } catch {
      // User cancelled share dialog
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="포털 공유 카드"
    >
      <div
        className="fixed inset-0 bg-[#0C2535]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-white shadow-2xl border border-[#143B52]/12 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#143B52]/10 bg-[#F7F5EF]">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEE500] text-[#191919]">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#0C2535]">포털 공유하기</h2>
              <p className="text-[11px] text-[#5A7383]">카카오톡 · SNS 링크 카드 미리보기</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="공유 창 닫기"
            className="rounded-lg p-1.5 text-[#5A7383] hover:bg-[#143B52]/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* KakaoTalk Chat Preview Card */}
          <div className="rounded-2xl bg-[#BACEE0] p-4 space-y-2">
            <p className="text-[10px] font-bold text-[#2F4659]">카카오톡 링크 미리보기 예시</p>
            <div className="rounded-2xl bg-white overflow-hidden shadow-md border border-black/5">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#143B52]">
                <img
                  src="/images/og-share-card.jpg?v=1"
                  alt="논산시 지역 사랑 의사 포털 공유 카드"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-1">
                <p className="text-[13px] font-extrabold text-[#191919] leading-snug">
                  {SHARE_TITLE}
                </p>
                <p className="text-[11px] text-[#666666] line-clamp-2 leading-relaxed">
                  논산에서 시작된 꿈, 다시 논산의 건강한 미래로. 전주기 의료인재 양성 플랫폼 시연(POC)
                </p>
                <p className="text-[10px] font-semibold text-[#888888] pt-1">
                  nonsan-med.nexis.it.kr
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {canNativeShare && (
              <Button
                variant="teal"
                size="md"
                onClick={handleNativeShare}
                className="w-full justify-center"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                모바일 앱으로 바로 공유 (카카오톡 등)
              </Button>
            )}

            <button
              type="button"
              onClick={() => copyText(`${SHARE_TITLE}\n${SHARE_TEXT}\n\n${SHARE_URL}`, 'kakao')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FEE500] hover:bg-[#F5DC00] text-[#191919] px-4 py-2.5 text-sm font-bold transition cursor-pointer"
            >
              {copiedType === 'kakao' ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  카카오톡 추천 문구 + 링크 복사됨!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  카카오톡 추천 문구 + 링크 복사
                </>
              )}
            </button>

            <Button
              variant="outline"
              size="md"
              onClick={() => copyText(SHARE_URL, 'url')}
              className="w-full justify-center"
            >
              {copiedType === 'url' ? (
                <>
                  <Check className="h-4 w-4 text-[#0E8279]" aria-hidden="true" />
                  주소 복사 완료!
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  링크 주소만 복사 ({SHARE_URL.replace('https://', '').replace('/', '')})
                </>
              )}
            </Button>
          </div>

          <p className="text-[11px] text-[#5A7383] leading-relaxed">
            * 배포 주소(`nonsan-med.nexis.it.kr`)에 Open Graph 태그가 적용되어 카카오톡 채팅방에 링크만 붙여넣어도 위 카드 형태로 자동 표시됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
