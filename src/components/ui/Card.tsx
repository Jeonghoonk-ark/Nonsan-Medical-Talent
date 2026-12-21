import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
}

export function Card({ children, className, hoverable = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-white border border-[#143B52]/10 shadow-[0_4px_20px_-4px_rgba(12,37,53,0.06)]',
        hoverable &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(12,37,53,0.14)] hover:border-[#0E8279]/30',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
