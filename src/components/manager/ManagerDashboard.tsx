import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
  Award,
  Edit2,
  GitCommitVertical,
  Layers,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Table2,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_MANAGER_FILTER,
  computeManagerCareerSummary,
  createId,
  filterAndSortManagerSeasons,
  useCareerStore,
  type ManagerFilterState,
  type ManagerSortKey,
} from '../../store';
import type { CareerSave, ManagerSeasonRecord } from '../../types';
import { TransfersTimeline } from '../bal/TransfersTimeline';
import type { CareerViewMode } from '../bal/BalFilterBar';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';
import { TrophyLogo } from '../common/TrophyLogo';
import { ManagerCharts } from './ManagerCharts';
import { ManagerProfileCard } from './ManagerProfileCard';

interface ManagerDashboardProps {
  save: CareerSave;
}

const SORT_OPTIONS: Array<{ id: ManagerSortKey; label: string }> = [
  { id: 'chrono_asc', label: 'Thời gian: Mùa 1 → Mới nhất' },
  { id: 'chrono_desc', label: 'Thời gian: Mới nhất → Cũ nhất' },
  { id: 'winrate_desc', label: 'Tỷ lệ thắng (Cao → Thấp)' },
  { id: 'gd_desc', label: 'Hiệu số GD (Cao → Thấp)' },
  { id: 'wins_desc', label: 'Số trận thắng (Cao → Thấp)' },
  { id: 'gf_desc', label: 'Bàn thắng ghi được (Cao → Thấp)' },
  { id: 'played_desc', label: 'Số trận (Cao → Thấp)' },
];

export function ManagerDashboard({ save }: ManagerDashboardProps) {
  const setActiveSection = useCareerStore((s) => s.setActiveSection);
  const upsertManagerSeason = useCareerStore((s) => s.upsertManagerSeason);
  const deleteManagerSeason = useCareerStore((s) => s.deleteManagerSeason);

  const [viewMode, setViewMode] = useState<CareerViewMode>('timeline');
  const [filter, setFilter] = useState<ManagerFilterState>(
    DEFAULT_MANAGER_FILTER
  );
  const [form, setForm] = useState<ManagerSeasonRecord | null>(null);

  useEffect(() => {
    setFilter(DEFAULT_MANAGER_FILTER);
  }, [save.id]);

  const fullSummary = useMemo(
    () => computeManagerCareerSummary(save.managerSeasons),
    [save.managerSeasons]
  );

  const clubs = useMemo(
    () =>
      Array.from(
        new Set(save.managerSeasons.map((s) => s.club.trim()).filter(Boolean))
      ),
    [save.managerSeasons]
  );

  const { items, summary } = useMemo(
    () =>
      filterAndSortManagerSeasons(save.managerSeasons, save.trophies, filter),
    [save.managerSeasons, save.trophies, filter]
  );

  const openNewSeason = () => {
    const nextNum =
      save.managerSeasons.reduce((max, s) => Math.max(max, s.seasonNumber), 0) +
      1;
    setForm({
      id: createId('mgr_s'),
      seasonNumber: nextNum,
      seasonLabel: `Mùa ${nextNum}`,
      club: save.managerProfile.currentClub || '',
      leagueName: '',
      leaguePosition: '1st',
      played: 38,
      wins: 24,
      draws: 8,
      losses: 6,
      goalsFor: 72,
      goalsAgainst: 32,
      cupResults: '',
      keySigning: '',
      playerOfTheSeason: '',
      notes: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const wins = Math.max(0, Number(form.wins) || 0);
    const draws = Math.max(0, Number(form.draws) || 0);
    const losses = Math.max(0, Number(form.losses) || 0);
    upsertManagerSeason(save.id, {
      ...form,
      seasonNumber: Number(form.seasonNumber) || 1,
      seasonLabel: form.seasonLabel.trim() || `Mùa ${form.seasonNumber}`,
      played: wins + draws + losses,
      wins,
      draws,
      losses,
      goalsFor: Math.max(0, Number(form.goalsFor) || 0),
      goalsAgainst: Math.max(0, Number(form.goalsAgainst) || 0),
    });
    setForm(null);
  };

  const handleDelete = (season: ManagerSeasonRecord) => {
    if (window.confirm(`Xóa mùa "${season.seasonLabel}"?`)) {
      deleteManagerSeason(save.id, season.id);
    }
  };

  const patch = (partial: Partial<ManagerFilterState>) =>
    setFilter((f) => ({ ...f, ...partial }));

  return (
    <div className="space-y-6">
      <ManagerProfileCard
        save={save}
        summary={fullSummary}
        onGoToTrophies={() => setActiveSection('trophies')}
      />

      {/* Filter & Sort Bar */}
      <div className="cv-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <span className="cv-kicker">/ MANAGERIAL TIMELINE</span>
            <h3 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-tight text-ink">
              {viewMode === 'timeline'
                ? 'Dòng thời gian Cầm quân'
                : 'Bảng thành tích Từng mùa'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-sm border border-line bg-canvas p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'timeline'
                    ? 'bg-ink text-surface'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <GitCommitVertical className="h-3.5 w-3.5" />
                Dòng thời gian
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'table'
                    ? 'bg-ink text-surface'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                Bảng phân tích
              </button>
            </div>

            <button
              type="button"
              onClick={openNewSeason}
              className="cv-btn cv-btn-primary text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm mùa cầm quân
            </button>
          </div>
        </div>

        <div className="space-y-3 bg-canvas/50 px-5 py-3.5">
          {clubs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                <SlidersHorizontal className="h-3 w-3" />
                CLB:
              </span>
              <button
                type="button"
                onClick={() => patch({ club: 'ALL' })}
                className={`rounded-sm border px-2.5 py-1 text-xs font-medium ${
                  filter.club === 'ALL'
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line bg-surface text-ink-secondary hover:text-ink'
                }`}
              >
                Tất cả CLB
              </button>
              {clubs.map((club) => (
                <button
                  key={club}
                  type="button"
                  onClick={() =>
                    patch({ club: filter.club === club ? 'ALL' : club })
                  }
                  className={`rounded-sm border px-2.5 py-1 text-xs font-medium ${
                    filter.club === club
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-line bg-surface text-ink-secondary hover:text-ink'
                  }`}
                >
                  {club}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Mùa giải
              </label>
              <select
                value={filter.seasonId}
                onChange={(e) => patch({ seasonId: e.target.value })}
                className="cv-input py-1.5 text-xs"
              >
                <option value="ALL">
                  Tất cả mùa ({save.managerSeasons.length})
                </option>
                {[...save.managerSeasons]
                  .sort((a, b) => a.seasonNumber - b.seasonNumber)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.seasonLabel}
                    </option>
                  ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Trận thắng ≥
              </label>
              <input
                type="number"
                min={0}
                value={filter.minWins || ''}
                onChange={(e) =>
                  patch({ minWins: Math.max(0, Number(e.target.value) || 0) })
                }
                placeholder="0"
                className="cv-input cv-num py-1.5 font-mono text-xs"
              />
            </div>

            <div className="lg:col-span-4">
              <label className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                <ArrowDownUp className="h-3 w-3" />
                Sắp xếp
              </label>
              <select
                value={filter.sortBy}
                onChange={(e) =>
                  patch({ sortBy: e.target.value as ManagerSortKey })
                }
                className="cv-input py-1.5 text-xs"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-1.5 lg:col-span-3">
              <button
                type="button"
                onClick={() =>
                  patch({ onlyWithTrophies: !filter.onlyWithTrophies })
                }
                className={`cv-btn flex-1 justify-center py-1.5 text-xs ${
                  filter.onlyWithTrophies
                    ? 'border border-[var(--cv-gold-border)] bg-gold-soft text-gold font-semibold'
                    : 'cv-btn-secondary'
                }`}
              >
                <Award className="h-3.5 w-3.5" />
                Có danh hiệu
              </button>
              {summary.isFiltered && (
                <button
                  type="button"
                  onClick={() =>
                    setFilter({
                      ...DEFAULT_MANAGER_FILTER,
                      sortBy: filter.sortBy,
                    })
                  }
                  className="cv-btn cv-btn-ghost px-2 py-1.5 text-xs text-danger"
                  title="Đặt lại bộ lọc"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {summary.isFiltered && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line border-l-4 border-l-accent bg-accent-soft/60 px-5 py-3 text-xs">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
              TỔNG HỢP THEO BỘ LỌC ({summary.seasonsCount} MÙA)
            </span>
            <div className="cv-num flex flex-wrap items-center gap-4 font-mono">
              <span>
                <strong className="text-ink">{summary.played}</strong>{' '}
                <span className="text-ink-muted">Trận</span>
              </span>
              <span>
                <strong className="text-ink">
                  {summary.wins}-{summary.draws}-{summary.losses}
                </strong>{' '}
                <span className="text-ink-muted">W-D-L</span>
              </span>
              <span>
                <strong className="text-accent">
                  {summary.winRate.toFixed(1)}%
                </strong>{' '}
                <span className="text-ink-muted">Thắng</span>
              </span>
              <span>
                <strong className="text-ink">
                  {summary.goalDiff >= 0
                    ? `+${summary.goalDiff}`
                    : summary.goalDiff}
                </strong>{' '}
                <span className="text-ink-muted">GD</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {save.managerSeasons.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="Chưa có dữ liệu mùa giải HLV"
          description="Thêm mùa giải đầu tiên để theo dõi dòng thời gian cầm quân, tỷ lệ thắng và hiệu số bàn thắng bại."
          action={
            <button
              type="button"
              onClick={openNewSeason}
              className="cv-btn cv-btn-primary text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm mùa đầu tiên
            </button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="Không có mùa giải khớp bộ lọc"
          description="Thử điều chỉnh bộ lọc CLB hoặc số trận thắng tối thiểu."
          action={
            <button
              type="button"
              onClick={() => setFilter(DEFAULT_MANAGER_FILTER)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Đặt lại bộ lọc
            </button>
          }
        />
      ) : viewMode === 'timeline' ? (
        <div className="relative pl-6 sm:pl-9">
          <div className="pointer-events-none absolute bottom-4 left-2.5 top-4 w-px bg-line-strong sm:left-3.5" />
          <ol className="space-y-4">
            {items.map((row) => {
              const { season, trophies, clubChangedFrom } = row;
              const seqCode = String(season.seasonNumber).padStart(2, '0');
              return (
                <li key={season.id} className="relative">
                  <div
                    className={`absolute -left-6 top-5 flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[9px] font-bold sm:-left-9 sm:h-7 sm:w-7 sm:text-[10px] ${
                      trophies.length > 0
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-line-strong bg-surface text-ink-secondary'
                    }`}
                  >
                    {seqCode}
                  </div>

                  <article className="cv-card overflow-hidden">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-2xl font-bold uppercase leading-none text-ink">
                            {season.seasonLabel}
                          </h4>
                          <span className="text-line-strong">·</span>
                          <span className="text-sm font-semibold text-ink">
                            {season.club}
                          </span>
                          {season.leagueName && (
                            <span className="text-xs text-ink-muted">
                              ({season.leagueName})
                            </span>
                          )}
                          <Badge
                            tone={
                              season.leaguePosition.includes('1')
                                ? 'gold'
                                : 'neutral'
                            }
                            className="font-mono"
                          >
                            VĐQG: {season.leaguePosition || '—'}
                          </Badge>
                          {clubChangedFrom && (
                            <Badge tone="neutral" className="font-mono text-[10px]">
                              {clubChangedFrom}
                              <ArrowRight className="h-2.5 w-2.5 text-accent" />
                              {season.club}
                            </Badge>
                          )}
                        </div>
                        {season.cupResults && (
                          <p className="text-xs text-ink-secondary">
                            Cúp: {season.cupResults}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setForm({ ...season })}
                          className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-ink"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(season)}
                          className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {trophies.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2.5 border-b border-line bg-canvas/60 px-5 py-3">
                        <span className="cv-kicker mr-1">DANH HIỆU MÙA NÀY</span>
                        {trophies.map((tr) => (
                          <div
                            key={tr.id}
                            className="inline-flex items-center gap-2 rounded-sm border border-line bg-surface py-1 pl-1.5 pr-3"
                          >
                            <TrophyLogo
                              presetId={tr.presetId}
                              name={tr.name}
                              imageUrl={tr.imageUrl}
                              size="xs"
                            />
                            <span className="text-xs font-semibold text-ink">
                              {tr.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-2 divide-x divide-y divide-line sm:grid-cols-4 sm:divide-y-0">
                      <div className="px-5 py-3">
                        <div className="font-mono text-[10px] uppercase text-ink-muted">
                          W / D / L ({row.played})
                        </div>
                        <div className="cv-num mt-0.5 font-display text-2xl font-bold text-ink">
                          {season.wins}-{season.draws}-{season.losses}
                        </div>
                      </div>
                      <div className="px-5 py-3">
                        <div className="font-mono text-[10px] uppercase text-ink-muted">
                          Tỷ lệ thắng
                        </div>
                        <div className="cv-num mt-0.5 font-display text-2xl font-bold text-accent">
                          {row.winRate.toFixed(1)}%
                        </div>
                      </div>
                      <div className="px-5 py-3">
                        <div className="font-mono text-[10px] uppercase text-ink-muted">
                          BT : BB (Hiệu số)
                        </div>
                        <div className="cv-num mt-0.5 font-display text-2xl font-bold text-ink">
                          {season.goalsFor}:{season.goalsAgainst}{' '}
                          <span
                            className={`text-base ${
                              row.goalDiff >= 0 ? 'text-accent' : 'text-danger'
                            }`}
                          >
                            ({row.goalDiff >= 0 ? `+${row.goalDiff}` : row.goalDiff})
                          </span>
                        </div>
                      </div>
                      <div className="px-5 py-3 text-xs text-ink-secondary">
                        {season.keySigning && (
                          <div className="truncate">
                            <span className="text-ink-muted">Ký mới: </span>
                            <strong className="text-ink">
                              {season.keySigning}
                            </strong>
                          </div>
                        )}
                        {season.playerOfTheSeason && (
                          <div className="truncate">
                            <span className="text-ink-muted">POTS: </span>
                            <strong className="text-ink">
                              {season.playerOfTheSeason}
                            </strong>
                          </div>
                        )}
                        {!season.keySigning && !season.playerOfTheSeason && (
                          <span className="text-ink-muted">—</span>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <section className="cv-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="cv-num w-full min-w-[860px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Mùa / CLB</th>
                  <th className="px-3 py-3">Danh hiệu</th>
                  <th className="px-3 py-3">VĐQG</th>
                  <th className="px-3 py-3 text-right">T (Th/H/B)</th>
                  <th className="px-3 py-3 text-right">Tỷ lệ thắng</th>
                  <th className="px-3 py-3 text-right">BT:BB (GD)</th>
                  <th className="px-3 py-3">Cúp & Điểm nhấn</th>
                  <th className="w-20 px-3 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((row) => {
                  const { season, trophies } = row;
                  return (
                    <tr key={season.id} className="hover:bg-hover/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-ink">
                          {season.seasonLabel}
                        </div>
                        <div className="text-[11px] text-ink-secondary">
                          {season.club}
                          {season.leagueName ? ` · ${season.leagueName}` : ''}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {trophies.length > 0 ? (
                          <div className="flex items-center gap-1">
                            {trophies.map((tr) => (
                              <TrophyLogo
                                key={tr.id}
                                presetId={tr.presetId}
                                name={tr.name}
                                imageUrl={tr.imageUrl}
                                size="xs"
                              />
                            ))}
                          </div>
                        ) : (
                          <span className="text-ink-muted">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <Badge
                          tone={
                            season.leaguePosition.includes('1')
                              ? 'gold'
                              : 'neutral'
                          }
                          className="font-mono"
                        >
                          {season.leaguePosition || '—'}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-right font-mono">
                        {row.played} ({season.wins}/{season.draws}/
                        {season.losses})
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold text-accent">
                        {row.winRate.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 text-right font-mono">
                        {season.goalsFor}:{season.goalsAgainst} (
                        <span
                          className={
                            row.goalDiff >= 0 ? 'text-accent' : 'text-danger'
                          }
                        >
                          {row.goalDiff >= 0 ? `+${row.goalDiff}` : row.goalDiff}
                        </span>
                        )
                      </td>
                      <td className="max-w-[240px] space-y-0.5 px-3 py-3 text-[11px] text-ink-secondary">
                        {season.cupResults && <div>{season.cupResults}</div>}
                        {season.keySigning && (
                          <div className="text-ink-muted">
                            HĐ: <span className="text-ink">{season.keySigning}</span>
                          </div>
                        )}
                        {season.playerOfTheSeason && (
                          <div className="text-ink-muted">
                            POTS: <span className="text-ink">{season.playerOfTheSeason}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => setForm({ ...season })}
                            className="rounded p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(season)}
                            className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line-strong bg-canvas font-semibold text-ink">
                  <td colSpan={3} className="px-4 py-3 font-mono text-[11px] uppercase">
                    {summary.isFiltered ? 'Tổng theo bộ lọc' : 'Tổng sự nghiệp'} (
                    {summary.seasonsCount} mùa)
                  </td>
                  <td className="px-3 py-3 text-right font-mono">
                    {summary.played} ({summary.wins}/{summary.draws}/
                    {summary.losses})
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-accent">
                    {summary.winRate.toFixed(1)}%
                  </td>
                  <td className="px-3 py-3 text-right font-mono">
                    {summary.goalsFor}:{summary.goalsAgainst} (
                    {summary.goalDiff >= 0
                      ? `+${summary.goalDiff}`
                      : summary.goalDiff}
                    )
                  </td>
                  <td colSpan={2} className="px-3 py-3 text-right font-mono text-[11px] text-ink-muted">
                    {summary.pointsPerGame.toFixed(2)} điểm/trận
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      <ManagerCharts data={fullSummary.chartData} />
      <TransfersTimeline save={save} showTransfers={false} />

      {/* Manager Season Modal */}
      <Modal
        open={Boolean(form)}
        onClose={() => setForm(null)}
        title="Chi tiết Mùa giải (HLV)"
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="manager-season-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu mùa giải
            </button>
          </>
        }
      >
        {form && (
          <form
            id="manager-season-form"
            onSubmit={handleSave}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Thứ tự mùa
                </label>
                <input
                  type="number"
                  min={1}
                  className="cv-input cv-num font-mono"
                  value={form.seasonNumber}
                  onChange={(e) =>
                    setForm({ ...form, seasonNumber: Number(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Nhãn mùa giải *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={form.seasonLabel}
                  onChange={(e) =>
                    setForm({ ...form, seasonLabel: e.target.value })
                  }
                  placeholder="VD: Mùa 1 (2026/27)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  CLB dẫn dắt
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={form.club}
                  onChange={(e) => setForm({ ...form, club: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Giải VĐQG
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={form.leagueName ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, leagueName: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Thứ hạng VĐQG
                </label>
                <input
                  type="text"
                  className="cv-input font-mono"
                  value={form.leaguePosition}
                  onChange={(e) =>
                    setForm({ ...form, leaguePosition: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-accent">
                  Thắng (W)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input cv-num font-mono"
                  value={form.wins}
                  onChange={(e) =>
                    setForm({ ...form, wins: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Hòa (D)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input cv-num font-mono"
                  value={form.draws}
                  onChange={(e) =>
                    setForm({ ...form, draws: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-danger">
                  Bại (L)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input cv-num font-mono"
                  value={form.losses}
                  onChange={(e) =>
                    setForm({ ...form, losses: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Bàn thắng (GF)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input cv-num font-mono"
                  value={form.goalsFor}
                  onChange={(e) =>
                    setForm({ ...form, goalsFor: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Bàn thua (GA)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input cv-num font-mono"
                  value={form.goalsAgainst}
                  onChange={(e) =>
                    setForm({ ...form, goalsAgainst: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Kết quả giải cúp (Cúp QG, UCL, UEL...)
              </label>
              <input
                type="text"
                className="cv-input"
                value={form.cupResults ?? ''}
                onChange={(e) =>
                  setForm({ ...form, cupResults: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Bản hợp đồng tiêu biểu
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={form.keySigning ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, keySigning: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Cầu thủ xuất sắc nhất mùa (POTS)
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={form.playerOfTheSeason ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, playerOfTheSeason: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Ghi chú chiến thuật / Điểm nhấn
              </label>
              <textarea
                rows={2}
                className="cv-input resize-y"
                value={form.notes ?? ''}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
