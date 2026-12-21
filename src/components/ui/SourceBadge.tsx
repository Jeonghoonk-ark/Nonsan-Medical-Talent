import { cn } from '@/lib/utils';
import type { SourceType } from '@/domain/types';

const SOURCE_META: Record<SourceType, { label: string; className: string }> = {
  PROPOSAL: {
    label: '제안서상 목표',
    className: 'bg-[#FBF4E7] text-[#8F6320] border-[#D9A75C]/45',
  },
  DEMO_SIMULATED: {
    label: '가상 시연 데이터',
    className: 'bg-[#E6EEF3] text-[#143B52] border-[#143B52]/20',
  },
  VERIFICATION_REQUIRED: {
    label: '공식 검증 필요',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  OFFICIAL_VERIFIED: {
    label: '공식 확인 완료',
    className: 'bg-[#ECFDF9] text-[#0E8279] border-[#0E8279]/30',
  },
};

export function SourceBadge({
  type,
  label,
  className,
}: {
  type: SourceType;
  label?: string;
  className?: string;
}) {
  const meta = SOURCE_META[type];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap',
        meta.className,
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          type === 'PROPOSAL' && 'bg-[#D9A75C]',
          type === 'DEMO_SIMULATED' && 'bg-[#143B52]',
          type === 'VERIFICATION_REQUIRED' && 'bg-rose-500',
          type === 'OFFICIAL_VERIFIED' && 'bg-[#0E8279]'
        )}
        aria-hidden="true"
      />
      {label ?? meta.label}
    </span>
  );
}
