import { Fragment, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  FilteredBalSeasonItem,
  FilteredBalSummary,
} from '../../store';
import type { BalSeasonRecord, CompetitionStat } from '../../types';
import { Badge } from '../common/Badge';
import { TrophyLogo } from '../common/TrophyLogo';

interface BalSeasonsTableProps {
  items: FilteredBalSeasonItem[];
  summary: FilteredBalSummary;
  isCompetitionFiltered: boolean;
  onEditSeason: (season: BalSeasonRecord) => void;
  onDeleteSeason: (season: BalSeasonRecord) => void;
  onAddCompetition: (season: BalSeasonRecord) => void;
  onEditCompetition: (season: BalSeasonRecord, comp: CompetitionStat) => void;
  onDeleteCompetition: (season: BalSeasonRecord, compId: string) => void;
}

export function BalSeasonsTable({
  items,
  summary,
  isCompetitionFiltered,
  onEditSeason,
  onDeleteSeason,
  onAddCompetition,
  onEditCompetition,
  onDeleteCompetition,
}: BalSeasonsTableProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="cv-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="cv-num w-full min-w-[840px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              <th className="w-9 px-3 py-3" />
              <th className="px-3 py-3 font-semibold">Mùa giải / CLB</th>
              <th className="px-3 py-3 font-semibold">Danh hiệu</th>
              <th className="px-3 py-3 text-right font-semibold">Trận</th>
              <th className="px-3 py-3 text-right font-semibold">Bàn</th>
              <th className="px-3 py-3 text-right font-semibold">KT</th>
              <th className="px-3 py-3 text-right font-semibold">G+A/Trận</th>
              <th className="px-3 py-3 text-right font-semibold">Điểm TB</th>
              <th className="px-3 py-3 text-right font-semibold">OVR</th>
              <th className="w-24 px-3 py-3 text-right font-semibold">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {items.map((row) => {
              const { season, trophies, matchedCompetitions, ovrDelta } = row;
              const isExpanded =
                isCompetitionFiltered || Boolean(expandedIds[season.id]);

              return (
                <Fragment key={season.id}>
                  <tr className="transition-colors hover:bg-hover/50">
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleExpand(season.id)}
                        className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
                        aria-label="Mở rộng giải đấu"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-accent" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </td>

                    <td className="px-3 py-3">
                      <div className="font-semibold text-ink">
                        {season.seasonLabel}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-secondary">
                        {season.club || '—'}
                        {row.isFromCompetitions && (
                          <span className="ml-1.5 font-mono text-[10px] text-ink-muted">
                            ({matchedCompetitions.length} giải)
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      {trophies.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1">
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

                    <td className="px-3 py-3 text-right font-mono text-ink">
                      {row.appearances}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-ink">
                      {row.goals}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-ink-secondary">
                      {row.assists}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-accent">
                      {row.gaPerMatch.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-ink">
                      {row.avgRating > 0 ? row.avgRating.toFixed(2) : '—'}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      <span className="font-semibold text-ink">
                        {season.endOvr}
                      </span>
                      {ovrDelta !== null && ovrDelta !== 0 && (
                        <span
                          className={`ml-1 text-[10px] ${
                            ovrDelta > 0 ? 'text-accent' : 'text-danger'
                          }`}
                        >
                          {ovrDelta > 0 ? `+${ovrDelta}` : ovrDelta}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onAddCompetition(season)}
                          title="Thêm giải đấu"
                          className="rounded p-1.5 text-ink-muted hover:bg-surface hover:text-accent"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditSeason(season)}
                          title="Sửa mùa giải"
                          className="rounded p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSeason(season)}
                          title="Xóa mùa giải"
                          className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-canvas/70">
                      <td colSpan={10} className="px-6 py-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="cv-kicker">
                            GIẢI ĐẤU — {season.seasonLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddCompetition(season)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                          >
                            <Plus className="h-3 w-3" />
                            Thêm giải đấu
                          </button>
                        </div>

                        {matchedCompetitions.length === 0 ? (
                          <p className="text-xs text-ink-muted">
                            Chưa tách chi tiết giải đấu cho mùa này.
                          </p>
                        ) : (
                          <div className="overflow-hidden rounded-sm border border-line bg-surface">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                  <th className="px-3 py-1.5">Giải đấu</th>
                                  <th className="px-3 py-1.5">Nhóm</th>
                                  <th className="px-3 py-1.5 text-right">Trận</th>
                                  <th className="px-3 py-1.5 text-right">Bàn</th>
                                  <th className="px-3 py-1.5 text-right">KT</th>
                                  <th className="px-3 py-1.5 text-right">G+A</th>
                                  <th className="px-3 py-1.5 text-right">TB</th>
                                  <th className="px-3 py-1.5">Ghi chú</th>
                                  <th className="w-16 px-3 py-1.5 text-right" />
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-line/60">
                                {matchedCompetitions.map((comp) => (
                                  <tr key={comp.id} className="hover:bg-hover/40">
                                    <td className="px-3 py-2 font-medium text-ink">
                                      {comp.name}
                                    </td>
                                    <td className="px-3 py-2">
                                      <Badge tone="neutral" className="font-mono text-[10px]">
                                        {comp.type}
                                      </Badge>
                                    </td>
                                    <td className="px-3 py-2 text-right font-mono">
                                      {comp.appearances}
                                    </td>
                                    <td className="px-3 py-2 text-right font-mono font-semibold text-ink">
                                      {comp.goals}
                                    </td>
                                    <td className="px-3 py-2 text-right font-mono text-ink-secondary">
                                      {comp.assists}
                                    </td>
                                    <td className="px-3 py-2 text-right font-mono font-semibold text-accent">
                                      {comp.goals + comp.assists}
                                    </td>
                                    <td className="px-3 py-2 text-right font-mono">
                                      {comp.avgRating > 0
                                        ? comp.avgRating.toFixed(1)
                                        : '—'}
                                    </td>
                                    <td className="max-w-[200px] truncate px-3 py-2 text-ink-muted">
                                      {comp.notes || '—'}
                                    </td>
                                    <td className="px-3 py-2 text-right">
                                      <div className="inline-flex items-center gap-0.5">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onEditCompetition(season, comp)
                                          }
                                          className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                                        >
                                          <Edit2 className="h-3 w-3" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onDeleteCompetition(season, comp.id)
                                          }
                                          className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-line-strong bg-canvas font-semibold text-ink">
              <td className="px-3 py-3" />
              <td className="px-3 py-3 font-mono text-[11px] uppercase tracking-wider">
                {summary.isFiltered ? 'Tổng theo bộ lọc' : 'Tổng sự nghiệp'} (
                {summary.seasonsCount} mùa)
              </td>
              <td className="px-3 py-3 font-mono text-xs text-ink-secondary">
                {summary.trophiesCount} cúp
              </td>
              <td className="px-3 py-3 text-right font-mono">
                {summary.appearances}
              </td>
              <td className="px-3 py-3 text-right font-mono">
                {summary.goals}
              </td>
              <td className="px-3 py-3 text-right font-mono text-ink-secondary">
                {summary.assists}
              </td>
              <td className="px-3 py-3 text-right font-mono text-accent">
                {summary.gaPerMatch.toFixed(2)}
              </td>
              <td className="px-3 py-3 text-right font-mono">
                {summary.avgRating > 0 ? summary.avgRating.toFixed(2) : '—'}
              </td>
              <td colSpan={2} className="px-3 py-3 text-right font-mono text-[11px] text-ink-muted">
                {summary.totalGA} G+A ({summary.goalsPerMatch.toFixed(2)} G/trận)
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
