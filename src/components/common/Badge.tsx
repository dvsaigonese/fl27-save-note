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
  accent: 'bg-accent-soft text-accent border border-accent/25',
  gold: 'bg-gold-soft text-gold border border-gold/30',
  silver: 'bg-silver-soft text-silver border border-silver/25',
  info: 'bg-info-soft text-info border border-info/25',
  purple: 'bg-purple-soft text-purple border border-purple/25',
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
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium leading-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
