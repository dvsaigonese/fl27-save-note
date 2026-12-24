import { useMemo, useState } from 'react';
import {
  Edit2,
  Flag,
  Flame,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Star,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import type {
  BalSeasonRecord,
  CareerScopeFilter,
  FlattenedMatchLog,
  MatchTag,
} from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';

interface BalMatchHistoryProps {
  logs: FlattenedMatchLog[];
  seasons: BalSeasonRecord[];
  scope: CareerScopeFilter;
  onChangeScope: (scope: CareerScopeFilter) => void;
  onAddMatch: () => void;
  onEditMatch: (item: FlattenedMatchLog) => void;
  onDeleteMatch: (item: FlattenedMatchLog) => void;
}

const RESULT_BADGE = {
  W: { label: 'W', text: 'Thắng', cls: 'bg-accent text-accent-contrast' },
  D: {
    label: 'D',
    text: 'Hòa',
    cls: 'bg-elevated text-ink border border-line-strong',
  },
  L: {
    label: 'L',
    text: 'Bại',
    cls: 'bg-danger-soft text-danger border border-danger/30',
  },
} as const;

const TAG_META: Record<MatchTag, { label: string; icon: typeof Star }> = {
  MOTM: { label: 'MOTM', icon: Star },
  FINAL: { label: 'Chung kết', icon: Trophy },
  WINNER: { label: 'Quyết định', icon: Zap },
};

export function BalMatchHistory({
  logs,
  seasons,
  scope,
  onChangeScope,
  onAddMatch,
  onEditMatch,
  onDeleteMatch,
}: BalMatchHistoryProps) {
  const [seasonId, setSeasonId] = useState<string>('ALL');
  const [competition, setCompetition] = useState<string>('ALL');
  const [opponentQuery, setOpponentQuery] = useState<string>('');
  const [onlyScored, setOnlyScored] = useState(false);
  const [onlyMotm, setOnlyMotm] = useState(false);
  const [onlyHatTrick, setOnlyHatTrick] = useState(false);

  const competitionOptions = useMemo(() => {
    const names = new Set<string>();
    for (const item of logs) {
      if (scope !== 'all' && item.scope !== scope) continue;
      names.add(item.competitionName);
    }
    return Array.from(names);
  }, [logs, scope]);

  const filtered = useMemo(() => {
    const q = opponentQuery.trim().toLowerCase();
    return logs.filter((item) => {
      if (scope !== 'all' && item.scope !== scope) return false;
      if (seasonId !== 'ALL' && item.seasonId !== seasonId) return false;
      if (competition !== 'ALL' && item.competitionName !== competition) {
        return false;
      }
      if (onlyScored && item.log.goals < 1) return false;
      if (onlyMotm && !item.log.tags.includes('MOTM')) return false;
      if (onlyHatTrick && item.log.goals < 3) return false;
      if (q) {
        const opp = (item.log.opponent ?? '').toLowerCase();
        const note = (item.log.notes ?? '').toLowerCase();
        const comp = item.competitionName.toLowerCase();
        if (!opp.includes(q) && !note.includes(q) && !comp.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [
    logs,
    scope,
    seasonId,
    competition,
    opponentQuery,
    onlyScored,
    onlyMotm,
    onlyHatTrick,
  ]);

  const hasSubFilter =
    seasonId !== 'ALL' ||
    competition !== 'ALL' ||
    opponentQuery.trim() !== '' ||
    onlyScored ||
    onlyMotm ||
    onlyHatTrick;

  const resetSubFilters = () => {
    setSeasonId('ALL');
    setCompetition('ALL');
    setOpponentQuery('');
    setOnlyScored(false);
    setOnlyMotm(false);
    setOnlyHatTrick(false);
  };

  const summary = useMemo(() => {
    let w = 0;
    let d = 0;
    let l = 0;
    let goals = 0;
    let assists = 0;
    let rSum = 0;
    let rCount = 0;
    for (const item of filtered) {
      if (item.log.result === 'W') w += 1;
      else if (item.log.result === 'D') d += 1;
      else l += 1;
      goals += item.log.goals;
      assists += item.log.assists;
      if (item.log.rating > 0) {
        rSum += item.log.rating;
        rCount += 1;
      }
    }
    return {
      count: filtered.length,
      w,
      d,
      l,
      goals,
      assists,
      avgRating: rCount > 0 ? rSum / rCount : 0,
    };
  }, [filtered]);

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={<Flame className="h-5 w-5 text-accent" />}
        title="Chưa có trận đấu nào được ghi log"
        description='Bấm "+ Ghi trận" trên thanh tiêu đề hoặc nhấn phím N sau mỗi trận để lưu điểm số, bàn thắng, kiến tạo và tự động cộng dồn lên mùa giải.'
        action={
          <button
            type="button"
            onClick={onAddMatch}
            className="cv-btn cv-btn-primary text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Ghi trận đầu tiên
          </button>
        }
      />
    );
  }

  return (
    <section className="cv-card overflow-hidden">
      {/* Match History Filter Bar */}
      <div className="space-y-3 border-b border-line bg-canvas/50 px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Scope pills */}
          <div className="flex items-center rounded-sm border border-line bg-surface p-0.5">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'club', label: 'Câu lạc bộ' },
                { id: 'national', label: 'Đội tuyển QG' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeScope(tab.id)}
                className={`rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors ${
                  scope === tab.id
                    ? 'bg-ink text-surface'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick highlight chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOnlyScored((v) => !v)}
              className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                onlyScored
                  ? 'border-accent bg-accent-soft text-accent font-semibold'
                  : 'border-line bg-surface text-ink-secondary hover:text-ink'
              }`}
            >
              Có ghi bàn
            </button>
            <button
              type="button"
              onClick={() => setOnlyMotm((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                onlyMotm
                  ? 'border-[var(--cv-gold-border)] bg-gold-soft text-gold font-semibold'
                  : 'border-line bg-surface text-ink-secondary hover:text-ink'
              }`}
            >
              <Star className="h-3 w-3" />
              MOTM
            </button>
            <button
              type="button"
              onClick={() => setOnlyHatTrick((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                onlyHatTrick
                  ? 'border-[var(--cv-gold-border)] bg-gold-soft text-gold font-semibold'
                  : 'border-line bg-surface text-ink-secondary hover:text-ink'
              }`}
            >
              <Flame className="h-3 w-3" />
              Hat-trick
            </button>

            {hasSubFilter && (
              <button
                type="button"
                onClick={resetSubFilters}
                className="cv-btn cv-btn-ghost px-2 py-1 text-xs text-danger hover:text-danger"
                title="Đặt lại bộ lọc nhật ký"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onAddMatch}
              className="cv-btn cv-btn-primary py-1 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Ghi trận
            </button>
          </div>
        </div>

        {/* Dropdowns + Opponent search */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <select
            aria-label="Lọc nhật ký theo mùa"
            className="cv-input py-1.5 text-xs"
            value={seasonId}
            onChange={(e) => setSeasonId(e.target.value)}
          >
            <option value="ALL">Tất cả mùa giải</option>
            {[...seasons].reverse().map((s) => (
              <option key={s.id} value={s.id}>
                {s.seasonLabel}
                {s.club ? ` — ${s.club}` : ''}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc nhật ký theo giải đấu"
            className="cv-input py-1.5 text-xs"
            value={competition}
            onChange={(e) => setCompetition(e.target.value)}
          >
            <option value="ALL">Tất cả giải đấu</option>
            {competitionOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              className="cv-input py-1.5 pl-8 text-xs"
              value={opponentQuery}
              onChange={(e) => setOpponentQuery(e.target.value)}
              placeholder="Lọc theo đối thủ hoặc ghi chú..."
            />
          </div>
        </div>
      </div>

      {/* Live Match Log Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-2.5 text-xs">
        <span className="cv-kicker">
          / MATCH LOGS ({summary.count} TRẬN)
        </span>
        <div className="cv-num flex flex-wrap items-center gap-3.5 font-mono text-xs">
          <span>
            <strong className="text-accent">{summary.w}W</strong>-
            <strong className="text-ink">{summary.d}D</strong>-
            <strong className="text-danger">{summary.l}L</strong>
          </span>
          <span>
            <strong className="text-ink">{summary.goals}</strong>{' '}
            <span className="text-ink-muted">Bàn</span>
          </span>
          <span>
            <strong className="text-ink">{summary.assists}</strong>{' '}
            <span className="text-ink-muted">KT</span>
          </span>
          <span>
            <strong className="text-accent">
              {summary.avgRating > 0 ? summary.avgRating.toFixed(2) : '—'}
            </strong>{' '}
            <span className="text-ink-muted">Điểm TB</span>
          </span>
        </div>
      </div>

      {/* Match Rows */}
      {filtered.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-xs text-ink-muted">
            Không có trận đấu nào khớp điều kiện lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={resetSubFilters}
            className="cv-btn cv-btn-secondary mt-3 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="divide-y divide-line">
          {filtered.map((item) => {
            const { log } = item;
            const res = RESULT_BADGE[log.result];

            return (
              <div
                key={log.id}
                className="group flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-hover/40 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Left: Result + Match Context */}
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-sm font-mono text-[11px] font-bold ${res.cls}`}
                      title={res.text}
                    >
                      {res.label}
                    </span>
                    {log.score && (
                      <span className="cv-num font-mono text-[10px] font-semibold text-ink-secondary">
                        {log.score}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={item.scope === 'national' ? 'accent' : 'neutral'}
                        className="font-mono text-[10px]"
                      >
                        {item.scope === 'national' ? (
                          <Flag className="h-2.5 w-2.5" />
                        ) : (
                          <Shield className="h-2.5 w-2.5" />
                        )}
                        {item.scope === 'national' ? 'ĐTQG' : 'CLB'}
                      </Badge>
                      <span className="text-xs font-semibold text-ink">
                        {item.competitionName}
                      </span>
                      <span className="text-line-strong">·</span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {item.seasonLabel}
                      </span>
                      <span className="text-line-strong">·</span>
                      <span className="text-[11px] font-medium text-ink-secondary">
                        {item.teamDisplay}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-ink">
                        {log.opponent ? `vs. ${log.opponent}` : 'Trận đấu'}
                      </span>
                      <span className="rounded-sm border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                        {log.role === 'starter' ? 'Đá chính' : 'Dự bị'}
                      </span>

                      {log.goals >= 3 && (
                        <Badge tone="gold" className="font-mono text-[10px]">
                          <Flame className="h-2.5 w-2.5" />
                          Hat-trick
                        </Badge>
                      )}
                      {log.goals === 2 && (
                        <Badge tone="accent" className="font-mono text-[10px]">
                          Cú đúp
                        </Badge>
                      )}

                      {log.tags.map((t) => {
                        const meta = TAG_META[t];
                        const Icon = meta.icon;
                        return (
                          <Badge
                            key={t}
                            tone="gold"
                            className="font-mono text-[10px]"
                          >
                            <Icon className="h-2.5 w-2.5" />
                            {meta.label}
                          </Badge>
                        );
                      })}
                    </div>

                    {log.notes && (
                      <p className="text-xs text-ink-muted">{log.notes}</p>
                    )}
                  </div>
                </div>

                {/* Right: Metrics + Quick Actions */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line/60 pt-2 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="cv-num flex items-center gap-4 font-mono text-xs">
                    <div className="text-right">
                      <div className="text-[9px] uppercase text-ink-muted">
                        Bàn
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          log.goals > 0 ? 'text-ink' : 'text-ink-muted'
                        }`}
                      >
                        {log.goals}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[9px] uppercase text-ink-muted">
                        KT
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          log.assists > 0
                            ? 'text-ink-secondary'
                            : 'text-ink-muted'
                        }`}
                      >
                        {log.assists}
                      </div>
                    </div>
                    <div className="min-w-[44px] text-right">
                      <div className="text-[9px] uppercase text-ink-muted">
                        Điểm
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          log.rating >= 8
                            ? 'text-accent'
                            : log.rating > 0
                              ? 'text-ink'
                              : 'text-ink-muted'
                        }`}
                      >
                        {log.rating > 0 ? log.rating.toFixed(1) : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onEditMatch(item)}
                      className="rounded p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                      title="Sửa trận đấu"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMatch(item)}
                      className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                      title="Xóa trận đấu"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
