import {
  ArrowDownUp,
  Award,
  GitCommitVertical,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import {
  DEFAULT_BAL_FILTER,
  type BalFilterState,
  type BalSortKey,
  type FilteredBalSummary,
} from '../../store';
import type { BalSeasonRecord } from '../../types';

export type CareerViewMode = 'timeline' | 'table';

interface BalFilterBarProps {
  seasons: BalSeasonRecord[];
  clubs: string[];
  competitionNames: string[];
  competitionTypes: string[];
  filter: BalFilterState;
  onChangeFilter: (next: BalFilterState) => void;
  summary: FilteredBalSummary;
  viewMode: CareerViewMode;
  onChangeViewMode: (mode: CareerViewMode) => void;
  onAddSeason: () => void;
}

const SORT_OPTIONS: Array<{ id: BalSortKey; label: string }> = [
  { id: 'chrono_asc', label: 'Thời gian: Mùa 1 → Mới nhất' },
  { id: 'chrono_desc', label: 'Thời gian: Mới nhất → Cũ nhất' },
  { id: 'goals_desc', label: 'Bàn thắng (Cao → Thấp)' },
  { id: 'assists_desc', label: 'Kiến tạo (Cao → Thấp)' },
  { id: 'ga_desc', label: 'Tổng G+A (Cao → Thấp)' },
  { id: 'apps_desc', label: 'Số trận (Cao → Thấp)' },
  { id: 'rating_desc', label: 'Điểm TB (Cao → Thấp)' },
  { id: 'ovr_desc', label: 'OVR cuối mùa (Cao → Thấp)' },
];

const COMP_TYPE_LABELS: Record<string, string> = {
  League: 'Nhóm: Giải VĐQG (League)',
  Cup: 'Nhóm: Cúp Quốc gia (Cup)',
  Continental: 'Nhóm: Cúp Châu lục (Continental)',
  'National Team': 'Nhóm: Đội tuyển Quốc gia (ĐTQG)',
  Other: 'Nhóm: Giải khác',
};

export function BalFilterBar({
  seasons,
  clubs,
  competitionNames,
  competitionTypes,
  filter,
  onChangeFilter,
  summary,
  viewMode,
  onChangeViewMode,
  onAddSeason,
}: BalFilterBarProps) {
  const patch = (partial: Partial<BalFilterState>) =>
    onChangeFilter({ ...filter, ...partial });

  const activeScopeLabels: string[] = [];
  if (filter.club !== 'ALL') activeScopeLabels.push(`CLB: ${filter.club}`);
  if (filter.competition !== 'ALL') {
    activeScopeLabels.push(
      filter.competition.startsWith('TYPE:')
        ? `Nhóm giải: ${filter.competition.slice(5)}`
        : `Giải: ${filter.competition}`
    );
  }
  if (filter.seasonId !== 'ALL') {
    const s = seasons.find((x) => x.id === filter.seasonId);
    if (s) activeScopeLabels.push(s.seasonLabel);
  }
  if (filter.onlyWithTrophies) activeScopeLabels.push('Có danh hiệu');
  if (filter.minGoals > 0) activeScopeLabels.push(`≥ ${filter.minGoals} bàn`);
  if (filter.minAssists > 0)
    activeScopeLabels.push(`≥ ${filter.minAssists} kiến tạo`);

  return (
    <div className="cv-card overflow-hidden">
      {/* Header Row: Title + View Switcher + Add Season */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <span className="cv-kicker">/ CAREER PROGRESSION</span>
          <h3 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-tight text-ink">
            {viewMode === 'timeline'
              ? 'Dòng thời gian Sự nghiệp'
              : 'Bảng phân tích Thống kê'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Timeline / Table Switcher */}
          <div className="flex items-center rounded-sm border border-line bg-canvas p-0.5">
            <button
              type="button"
              onClick={() => onChangeViewMode('timeline')}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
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
              onClick={() => onChangeViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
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
            onClick={onAddSeason}
            className="cv-btn cv-btn-primary text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm mùa giải
          </button>
        </div>
      </div>

      {/* Multi-Dimensional Filter & Sort Controls */}
      <div className="space-y-3 bg-canvas/50 px-5 py-3.5">
        {/* Club Quick-Filter Chips */}
        {clubs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              <SlidersHorizontal className="h-3 w-3" />
              CLB:
            </span>
            <button
              type="button"
              onClick={() => patch({ club: 'ALL' })}
              className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                filter.club === 'ALL'
                  ? 'border-ink bg-ink text-surface'
                  : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
              }`}
            >
              Tất cả CLB
            </button>
            {clubs.map((club) => {
              const active = filter.club === club;
              return (
                <button
                  key={club}
                  type="button"
                  onClick={() => patch({ club: active ? 'ALL' : club })}
                  className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {club}
                </button>
              );
            })}
          </div>
        )}

        {/* Dropdowns, Numeric Thresholds & Sort */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          {/* Competition Filter */}
          <div className="lg:col-span-3">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Giải đấu
            </label>
            <select
              aria-label="Lọc theo giải đấu"
              value={filter.competition}
              onChange={(e) => patch({ competition: e.target.value })}
              className="cv-input py-1.5 text-xs"
            >
              <option value="ALL">Tất cả giải đấu</option>
              {competitionNames.length > 0 && (
                <optgroup label="Giải đấu cụ thể">
                  {competitionNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </optgroup>
              )}
              {competitionTypes.length > 0 && (
                <optgroup label="Theo nhóm đấu trường">
                  {competitionTypes.map((t) => (
                    <option key={t} value={`TYPE:${t}`}>
                      {COMP_TYPE_LABELS[t] ?? t}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* Season Filter */}
          <div className="lg:col-span-2">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Mùa giải
            </label>
            <select
              aria-label="Lọc theo mùa giải"
              value={filter.seasonId}
              onChange={(e) => patch({ seasonId: e.target.value })}
              className="cv-input py-1.5 text-xs"
            >
              <option value="ALL">Tất cả mùa ({seasons.length})</option>
              {[...seasons]
                .sort((a, b) => a.seasonNumber - b.seasonNumber)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.seasonLabel}
                  </option>
                ))}
            </select>
          </div>

          {/* Min Goals & Min Assists */}
          <div className="grid grid-cols-2 gap-2 lg:col-span-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Bàn thắng ≥
              </label>
              <input
                type="number"
                min={0}
                aria-label="Lọc tối thiểu bàn thắng"
                value={filter.minGoals || ''}
                onChange={(e) =>
                  patch({
                    minGoals: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                placeholder="0"
                className="cv-input cv-num py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Kiến tạo ≥
              </label>
              <input
                type="number"
                min={0}
                aria-label="Lọc tối thiểu kiến tạo"
                value={filter.minAssists || ''}
                onChange={(e) =>
                  patch({
                    minAssists: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                placeholder="0"
                className="cv-input cv-num py-1.5 font-mono text-xs"
              />
            </div>
          </div>

          {/* Sort By */}
          <div className="lg:col-span-2">
            <label className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              <ArrowDownUp className="h-3 w-3" />
              Sắp xếp
            </label>
            <select
              aria-label="Sắp xếp mùa giải"
              value={filter.sortBy}
              onChange={(e) => patch({ sortBy: e.target.value as BalSortKey })}
              className="cv-input py-1.5 text-xs"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Trophy Only + Reset */}
          <div className="flex items-end gap-1.5 lg:col-span-2">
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
              title="Chỉ hiển thị các mùa có giành danh hiệu"
            >
              <Award className="h-3.5 w-3.5" />
              Có cúp
            </button>

            {summary.isFiltered && (
              <button
                type="button"
                onClick={() =>
                  onChangeFilter({
                    ...DEFAULT_BAL_FILTER,
                    sortBy: filter.sortBy,
                  })
                }
                className="cv-btn cv-btn-ghost px-2 py-1.5 text-xs text-danger hover:text-danger"
                title="Xóa toàn bộ bộ lọc"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Filtered Summary Bar */}
      {summary.isFiltered && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line border-l-4 border-l-accent bg-accent-soft/60 px-5 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-accent">
              TỔNG HỢP THEO BỘ LỌC
            </span>
            <span className="text-ink-muted">·</span>
            <span className="font-medium text-ink">
              {activeScopeLabels.join(' / ')}
            </span>
            <span className="cv-num font-mono text-[11px] text-ink-secondary">
              ({summary.seasonsCount} mùa)
            </span>
          </div>

          <div className="cv-num flex flex-wrap items-center gap-4 font-mono text-xs">
            <span>
              <strong className="text-ink">{summary.appearances}</strong>{' '}
              <span className="text-ink-muted">Trận</span>
            </span>
            <span>
              <strong className="text-ink">{summary.goals}</strong>{' '}
              <span className="text-ink-muted">Bàn</span>
            </span>
            <span>
              <strong className="text-ink">{summary.assists}</strong>{' '}
              <span className="text-ink-muted">Kiến tạo</span>
            </span>
            <span>
              <strong className="text-accent">
                {summary.gaPerMatch.toFixed(2)}
              </strong>{' '}
              <span className="text-ink-muted">G+A/trận</span>
            </span>
            <span>
              <strong className="text-ink">
                {summary.avgRating > 0 ? summary.avgRating.toFixed(2) : '—'}
              </strong>{' '}
              <span className="text-ink-muted">TB</span>
            </span>
            {summary.trophiesCount > 0 && (
              <span>
                <strong className="text-gold">{summary.trophiesCount}</strong>{' '}
                <span className="text-ink-muted">Cúp</span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
