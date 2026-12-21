import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#143B52] text-white hover:bg-[#0C2535] shadow-sm active:scale-[0.99] disabled:bg-[#143B52]/40',
  teal:
    'bg-[#0E8279] text-white hover:bg-[#0A635C] shadow-sm active:scale-[0.99] disabled:bg-[#0E8279]/40',
  secondary:
    'bg-[#FBF4E7] text-[#143B52] border border-[#D9A75C]/40 hover:bg-[#F5E8CE]',
  outline:
    'bg-white text-[#143B52] border border-[#143B52]/20 hover:border-[#0E8279] hover:text-[#0E8279]',
  ghost:
    'bg-transparent text-[#143B52] hover:bg-[#143B52]/6',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 shadow-sm disabled:bg-rose-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base rounded-xl gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
