import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: ReactNode;
  tone?: 'default' | 'accent' | 'gold' | 'info' | 'danger';
}

const VALUE_TONE: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-ink',
  accent: 'text-accent',
  gold: 'text-gold',
  info: 'text-info',
  danger: 'text-danger',
};

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
}: StatCardProps) {
  return (
    <div className="cv-card flex flex-col justify-between gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          {label}
        </span>
        {icon && <span className="text-ink-muted">{icon}</span>}
      </div>
      <div
        className={`font-display text-2xl font-bold tracking-tight ${VALUE_TONE[tone]}`}
      >
        {value}
      </div>
      {sublabel && (
        <span className="text-xs text-ink-secondary">{sublabel}</span>
      )}
    </div>
  );
}
