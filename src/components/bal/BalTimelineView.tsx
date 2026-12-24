import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import type { FilteredBalSeasonItem } from '../../store';
import type { BalSeasonRecord, CompetitionStat } from '../../types';
import { Badge } from '../common/Badge';
import { TrophyLogo } from '../common/TrophyLogo';

interface BalTimelineViewProps {
  items: FilteredBalSeasonItem[];
  isCompetitionFiltered: boolean;
  onEditSeason: (season: BalSeasonRecord) => void;
  onDeleteSeason: (season: BalSeasonRecord) => void;
  onAddCompetition: (season: BalSeasonRecord) => void;
  onEditCompetition: (season: BalSeasonRecord, comp: CompetitionStat) => void;
  onDeleteCompetition: (season: BalSeasonRecord, compId: string) => void;
}

export function BalTimelineView({
  items,
  isCompetitionFiltered,
  onEditSeason,
  onDeleteSeason,
  onAddCompetition,
  onEditCompetition,
  onDeleteCompetition,
}: BalTimelineViewProps) {
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  const toggle = (id: string) =>
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="relative pl-6 sm:pl-9">
      {/* Crisp vertical 1px Swiss timeline spine */}
      <div
        className="pointer-events-none absolute bottom-4 left-2.5 top-4 w-px bg-line-strong sm:left-3.5"
        aria-hidden="true"
      />

      <ol className="space-y-4">
        {items.map((item) => {
          const { season, trophies, matchedCompetitions, ovrDelta, clubChangedFrom } =
            item;
          const isExpanded =
            isCompetitionFiltered || Boolean(expandedMap[season.id]);
          const seqCode = String(season.seasonNumber).padStart(2, '0');

          return (
            <li key={season.id} className="relative">
              {/* Timeline Node Marker */}
              <div
                className={`absolute -left-6 top-5 flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-mono font-bold sm:-left-9 sm:h-7 sm:w-7 sm:text-[10px] ${
                  trophies.length > 0
                    ? 'border-accent bg-accent text-accent-contrast'
                    : 'border-line-strong bg-surface text-ink-secondary'
                }`}
              >
                {seqCode}
              </div>

              <article className="cv-card overflow-hidden transition-colors hover:border-line-strong">
                {/* Season Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-2xl font-bold uppercase leading-none tracking-tight text-ink">
                        {season.seasonLabel}
                      </h4>

                      <span className="text-line-strong">·</span>

                      <span className="text-sm font-semibold text-ink">
                        {season.club || 'Chưa cập nhật CLB'}
                      </span>

                      {clubChangedFrom && (
                        <Badge tone="neutral" className="font-mono text-[10px]">
                          {clubChangedFrom}
                          <ArrowRight className="h-2.5 w-2.5 text-accent" />
                          {season.club}
                        </Badge>
                      )}
                    </div>

                    {season.notes && (
                      <p className="max-w-3xl text-xs leading-relaxed text-ink-secondary">
                        {season.notes}
                      </p>
                    )}
                  </div>

                  {/* Right: OVR + Delta + Actions */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-baseline gap-1.5 rounded-sm border border-line bg-canvas px-2.5 py-1">
                      <span className="font-mono text-[10px] uppercase text-ink-muted">
                        OVR
                      </span>
                      <span className="cv-num font-display text-xl font-bold leading-none text-ink">
                        {season.endOvr}
                      </span>
                      {ovrDelta !== null && ovrDelta !== 0 && (
                        <span
                          className={`cv-num font-mono text-[11px] font-semibold ${
                            ovrDelta > 0 ? 'text-accent' : 'text-danger'
                          }`}
                        >
                          {ovrDelta > 0 ? `+${ovrDelta}` : ovrDelta}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onAddCompetition(season)}
                        title="Thêm giải đấu vào mùa này"
                        className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-accent"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditSeason(season)}
                        title="Sửa mùa giải"
                        className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-ink"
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
                  </div>
                </div>

                {/* Real Trophy Logos Milestone Strip (if trophies won this season) */}
                {trophies.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5 border-b border-line bg-canvas/60 px-5 py-3">
                    <span className="cv-kicker mr-1">DANH HIỆU MÙA NÀY</span>
                    {trophies.map((trophy) => (
                      <div
                        key={trophy.id}
                        className="inline-flex items-center gap-2 rounded-sm border border-line bg-surface py-1 pl-1.5 pr-3"
                        title={
                          trophy.notes
                            ? `${trophy.name} — ${trophy.notes}`
                            : trophy.name
                        }
                      >
                        <TrophyLogo
                          presetId={trophy.presetId}
                          name={trophy.name}
                          imageUrl={trophy.imageUrl}
                          size="xs"
                        />
                        <div className="leading-tight">
                          <div className="text-xs font-semibold text-ink">
                            {trophy.name}
                          </div>
                          {trophy.club && (
                            <div className="text-[10px] text-ink-muted">
                              {trophy.club}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Core Tabular Season Stats Row */}
                <div className="grid grid-cols-2 divide-x divide-y divide-line sm:grid-cols-5 sm:divide-y-0">
                  <div className="px-5 py-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Trận
                    </div>
                    <div className="cv-num mt-0.5 font-display text-2xl font-bold text-ink">
                      {item.appearances}
                    </div>
                  </div>
                  <div className="px-5 py-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Bàn thắng
                    </div>
                    <div className="cv-num mt-0.5 font-display text-2xl font-bold text-ink">
                      {item.goals}
                    </div>
                  </div>
                  <div className="px-5 py-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Kiến tạo
                    </div>
                    <div className="cv-num mt-0.5 font-display text-2xl font-bold text-ink">
                      {item.assists}
                    </div>
                  </div>
                  <div className="px-5 py-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      G+A / Trận
                    </div>
                    <div className="cv-num mt-0.5 font-display text-2xl font-bold text-accent">
                      {item.gaPerMatch.toFixed(2)}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between px-5 py-3 sm:col-span-1 sm:block">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        Điểm TB
                      </div>
                      <div className="cv-num mt-0.5 font-display text-2xl font-bold text-ink">
                        {item.avgRating > 0 ? item.avgRating.toFixed(2) : '—'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Per-Competition Breakdown Footer */}
                <div className="border-t border-line bg-canvas/40">
                  <div className="flex items-center justify-between px-5 py-2">
                    <button
                      type="button"
                      onClick={() => toggle(season.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      <span>
                        Chi tiết giải đấu ({matchedCompetitions.length})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddCompetition(season)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      Thêm giải đấu
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-line px-5 py-3">
                      {matchedCompetitions.length === 0 ? (
                        <p className="text-xs text-ink-muted">
                          Chưa tách riêng từng giải đấu — đang sử dụng tổng trực tiếp của mùa.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[560px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-line text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                                <th className="py-1.5 pr-3">Giải đấu</th>
                                <th className="py-1.5 px-2">Nhóm</th>
                                <th className="py-1.5 px-2 text-right">Trận</th>
                                <th className="py-1.5 px-2 text-right">Bàn</th>
                                <th className="py-1.5 px-2 text-right">KT</th>
                                <th className="py-1.5 px-2 text-right">G+A</th>
                                <th className="py-1.5 px-2 text-right">TB</th>
                                <th className="py-1.5 pl-2">Ghi chú</th>
                                <th className="w-16 py-1.5 text-right" />
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-line/60">
                              {matchedCompetitions.map((comp) => (
                                <tr key={comp.id} className="hover:bg-hover/50">
                                  <td className="py-2 pr-3 font-medium text-ink">
                                    {comp.name}
                                  </td>
                                  <td className="py-2 px-2">
                                    <Badge tone="neutral" className="font-mono text-[10px]">
                                      {comp.type}
                                    </Badge>
                                  </td>
                                  <td className="cv-num py-2 px-2 text-right font-mono">
                                    {comp.appearances}
                                  </td>
                                  <td className="cv-num py-2 px-2 text-right font-mono font-semibold text-ink">
                                    {comp.goals}
                                  </td>
                                  <td className="cv-num py-2 px-2 text-right font-mono text-ink-secondary">
                                    {comp.assists}
                                  </td>
                                  <td className="cv-num py-2 px-2 text-right font-mono font-semibold text-accent">
                                    {comp.goals + comp.assists}
                                  </td>
                                  <td className="cv-num py-2 px-2 text-right font-mono">
                                    {comp.avgRating > 0
                                      ? comp.avgRating.toFixed(1)
                                      : '—'}
                                  </td>
                                  <td className="max-w-[200px] truncate py-2 pl-2 text-ink-muted">
                                    {comp.notes || '—'}
                                  </td>
                                  <td className="py-2 text-right">
                                    <div className="inline-flex items-center gap-0.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onEditCompetition(season, comp)
                                        }
                                        className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
                                        title="Sửa"
                                      >
                                        <Edit2 className="h-3 w-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onDeleteCompetition(season, comp.id)
                                        }
                                        className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
                                        title="Xóa"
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
                    </div>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
