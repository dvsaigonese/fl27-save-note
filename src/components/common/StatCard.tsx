import type { ReactNode } from 'react';

interface StatCardProps {
  index?: string;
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
  info: 'text-ink',
  danger: 'text-danger',
};

export function StatCard({
  index,
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
}: StatCardProps) {
  return (
    <div className="cv-card flex flex-col justify-between gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="cv-kicker">
          {index ? `${index} / ` : ''}
          {label}
        </span>
        {icon && <span className="text-ink-muted">{icon}</span>}
      </div>
      <div
        className={`cv-num font-display text-3xl font-bold leading-none tracking-tight ${VALUE_TONE[tone]}`}
      >
        {value}
      </div>
      {sublabel && (
        <span className="text-[11px] text-ink-secondary">{sublabel}</span>
      )}
    </div>
  );
}
