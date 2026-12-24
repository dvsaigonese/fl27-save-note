import { ArrowRight, Flag } from 'lucide-react';
import type { CareerScopeFilter, FlattenedMatchLog } from '../../types';

interface BalRecentFormProps {
  logs: FlattenedMatchLog[];
  scope: CareerScopeFilter;
  onSelectMatch: (item: FlattenedMatchLog) => void;
  onOpenHistory: () => void;
}

const SCOPE_LABELS: Record<CareerScopeFilter, string> = {
  all: 'CLB + ĐTQG',
  club: 'CÂU LẠC BỘ',
  national: 'ĐỘI TUYỂN QG',
};

const RESULT_STYLES = {
  W: {
    pill: 'bg-accent text-accent-contrast',
    label: 'W',
  },
  D: {
    pill: 'bg-elevated text-ink border border-line-strong',
    label: 'D',
  },
  L: {
    pill: 'bg-danger-soft text-danger border border-danger/30',
    label: 'L',
  },
} as const;

export function BalRecentForm({
  logs,
  scope,
  onSelectMatch,
  onOpenHistory,
}: BalRecentFormProps) {
  if (logs.length === 0) return null;

  // Take up to 10 most recent logs, display oldest -> newest (left -> right) like FotMob
  const recent = logs.slice(0, 10);
  const chronological = [...recent].reverse();

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goals = 0;
  let assists = 0;
  let ratingSum = 0;
  let ratingCount = 0;

  for (const item of recent) {
    if (item.log.result === 'W') wins += 1;
    else if (item.log.result === 'D') draws += 1;
    else losses += 1;
    goals += item.log.goals;
    assists += item.log.assists;
    if (item.log.rating > 0) {
      ratingSum += item.log.rating;
      ratingCount += 1;
    }
  }

  const avgRating = ratingCount > 0 ? ratingSum / ratingCount : 0;

  return (
    <section className="cv-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="cv-kicker">
            / RECENT FORM · {recent.length} TRẬN GẦN NHẤT · {SCOPE_LABELS[scope]}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="cv-num font-mono text-[11px] text-ink-secondary">
            <strong className="text-accent">{wins}W</strong>-
            <strong className="text-ink">{draws}D</strong>-
            <strong className="text-danger">{losses}L</strong>
            {' · '}
            <strong className="text-ink">{goals}</strong>B{' '}
            <strong className="text-ink">{assists}</strong>KT
            {avgRating > 0 && (
              <>
                {' · TB '}
                <strong className="text-ink">{avgRating.toFixed(2)}</strong>
              </>
            )}
          </span>
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent hover:underline"
          >
            Nhật ký ({logs.length})
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="flex items-stretch gap-2 overflow-x-auto px-5 py-3.5">
        {chronological.map((item, idx) => {
          const isLatest = idx === chronological.length - 1;
          const style = RESULT_STYLES[item.log.result];
          const { log } = item;
          const gaParts: string[] = [];
          if (log.goals > 0) gaParts.push(`${log.goals}B`);
          if (log.assists > 0) gaParts.push(`${log.assists}KT`);

          return (
            <button
              key={log.id}
              type="button"
              onClick={() => onSelectMatch(item)}
              title={`${item.competitionName}${
                log.opponent ? ` vs. ${log.opponent}` : ''
              }${log.score ? ` (${log.score})` : ''} — ${log.goals}B, ${log.assists}KT${
                log.rating > 0 ? `, Điểm ${log.rating.toFixed(1)}` : ''
              }${log.notes ? ` · ${log.notes}` : ''}`}
              className={`group flex min-w-[84px] shrink-0 flex-col justify-between rounded-sm border p-2 text-left transition-colors hover:border-line-strong ${
                isLatest
                  ? 'border-accent/60 bg-accent-soft/35'
                  : 'border-line bg-canvas/50 hover:bg-surface'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-sm font-mono text-[10px] font-bold ${style.pill}`}
                >
                  {style.label}
                </span>
                <span
                  className={`cv-num font-mono text-xs font-bold ${
                    log.rating >= 8
                      ? 'text-accent'
                      : log.rating > 0
                        ? 'text-ink'
                        : 'text-ink-muted'
                  }`}
                >
                  {log.rating > 0 ? log.rating.toFixed(1) : '—'}
                </span>
              </div>

              <div className="cv-num mt-2 font-mono text-[11px] font-semibold text-ink">
                {gaParts.length > 0 ? (
                  gaParts.join(' · ')
                ) : (
                  <span className="font-normal text-ink-muted">0 G+A</span>
                )}
              </div>

              <div className="mt-1 flex items-center gap-1 text-[10px] text-ink-muted">
                {item.scope === 'national' && (
                  <Flag className="h-2.5 w-2.5 shrink-0 text-accent" />
                )}
                <span className="truncate">
                  {log.opponent || item.competitionName}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
