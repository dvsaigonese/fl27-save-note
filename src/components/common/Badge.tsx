import type { ReactNode } from 'react';

export type BadgeTone =
  | 'accent'
  | 'gold'
  | 'silver'
  | 'info'
  | 'purple'
  | 'danger'
  | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  accent:
    'bg-accent-soft text-accent border border-[var(--cv-accent-border)]',
  gold: 'bg-gold-soft text-gold border border-[var(--cv-gold-border)]',
  silver: 'bg-elevated text-ink-secondary border border-line',
  info: 'bg-elevated text-ink border border-line-strong',
  purple: 'bg-elevated text-ink-secondary border border-line',
  danger: 'bg-danger-soft text-danger border border-danger/25',
  neutral: 'bg-elevated text-ink-secondary border border-line',
};

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-medium leading-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
