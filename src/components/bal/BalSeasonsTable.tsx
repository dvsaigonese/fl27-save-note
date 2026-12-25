import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Edit2,
  Flag,
  Globe,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type {
  FilteredBalSeasonItem,
  FilteredBalSummary,
} from '../../store';
import type {
  BalSeasonRecord,
  CareerScopeFilter,
  CompetitionStat,
  CompetitionType,
  NationalTeamSeasonGroup,
} from '../../types';
import { Badge } from '../common/Badge';
import { SeasonAwardsCell } from '../common/SeasonAwardsCell';

interface TotalsRowData {
  seasonsCount: number;
  appearances: number;
  goals: number;
  assists: number;
  totalGA: number;
  gaPerMatch: number;
  goalsPerMatch: number;
  avgRating: number;
  trophiesCount: number;
}

interface BalSeasonsTableProps {
  saveId: string;
  scope: CareerScopeFilter;
  onChangeScope: (scope: CareerScopeFilter) => void;
  clubItems: FilteredBalSeasonItem[];
  clubSummary: FilteredBalSummary;
  nationalTeamName: string;
  nationalGroups: NationalTeamSeasonGroup[];
  nationalTotals: TotalsRowData;
  grandTotal: TotalsRowData;
  isFiltered: boolean;
  isCompetitionFiltered: boolean;
  isClubFiltered: boolean;
  hasAnySeasons: boolean;
  latestSeason: BalSeasonRecord | null;
  onEditSeason: (season: BalSeasonRecord) => void;
  onDeleteSeason: (season: BalSeasonRecord) => void;
  onAddCompetition: (
    season: BalSeasonRecord,
    defaultType?: CompetitionType
  ) => void;
  onEditCompetition: (season: BalSeasonRecord, comp: CompetitionStat) => void;
  onDeleteCompetition: (season: BalSeasonRecord, compId: string) => void;
  onQuickLogForComp: (
    seasonId: string,
    competitionId: string,
    scope: 'club' | 'national'
  ) => void;
  onDeleteMatchLog: (
    seasonId: string,
    competitionId: string,
    matchId: string
  ) => void;
}

export function BalSeasonsTable({
  saveId,
  scope,
  onChangeScope,
  clubItems,
  clubSummary,
  nationalTeamName,
  nationalGroups,
  nationalTotals,
  grandTotal,
  isFiltered,
  isCompetitionFiltered,
  isClubFiltered,
  hasAnySeasons,
  latestSeason,
  onEditSeason,
  onDeleteSeason,
  onAddCompetition,
  onEditCompetition,
  onDeleteCompetition,
  onQuickLogForComp,
  onDeleteMatchLog,
}: BalSeasonsTableProps) {
  // Individual season rows in BOTH Club & National Team tables default to collapsed (>)
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [expandedNtIds, setExpandedNtIds] = useState<Record<string, boolean>>(
    {}
  );
  const [expandedLogCompIds, setExpandedLogCompIds] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    setExpandedIds({});
    setExpandedNtIds({});
    setExpandedLogCompIds({});
  }, [saveId]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleNtExpand = (groupKey: string) => {
    setExpandedNtIds((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const toggleCompLogs = (compId: string) => {
    setExpandedLogCompIds((prev) => ({ ...prev, [compId]: !prev[compId] }));
  };

  const clubAwardBreakdown = useMemo(() => {
    const teamIds = new Set<string>();
    const indIds = new Set<string>();
    for (const item of clubItems) {
      for (const tr of item.trophies) {
        if (tr.category === 'individual') indIds.add(tr.id);
        else teamIds.add(tr.id);
      }
    }
    return { team: teamIds.size, individual: indIds.size };
  }, [clubItems]);

  const ntAwardBreakdown = useMemo(() => {
    const teamIds = new Set<string>();
    const indIds = new Set<string>();
    for (const grp of nationalGroups) {
      for (const tr of grp.trophies) {
        if (tr.category === 'individual') indIds.add(tr.id);
        else teamIds.add(tr.id);
      }
    }
    return { team: teamIds.size, individual: indIds.size };
  }, [nationalGroups]);

  const showClubSection =
    (scope === 'all' || scope === 'club') &&
    !(
      scope === 'all' &&
      isCompetitionFiltered &&
      clubItems.length === 0 &&
      nationalGroups.length > 0
    );
  const showNationalSection =
    (scope === 'all' || scope === 'national') &&
    !(scope === 'all' && isClubFiltered && nationalGroups.length === 0) &&
    !(
      scope === 'all' &&
      isCompetitionFiltered &&
      nationalGroups.length === 0 &&
      clubItems.length > 0
    );

  const renderScopeSubTabs = () => (
    <div className="inline-flex items-center rounded-sm border border-line bg-surface p-0.5">
      {(
        [
          { id: 'all', label: 'Cả hai' },
          { id: 'club', label: 'CLB' },
          { id: 'national', label: 'ĐTQG' },
        ] as const
      ).map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChangeScope(tab.id)}
          className={`rounded-sm px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
            scope === tab.id
              ? tab.id === 'national'
                ? 'bg-accent text-accent-contrast'
                : 'bg-ink text-surface'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* ==================== 01. CLUB CAREER TABLE ==================== */}
      {showClubSection && (
        <section className="cv-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/60 px-5 py-3">
            <div className="flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-ink-secondary" />
              <span className="cv-kicker">
                / 01 · CLUB CAREER · SỰ NGHIỆP CÂU LẠC BỘ
              </span>
            </div>
            {renderScopeSubTabs()}
          </div>

          {clubItems.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-ink-muted">
              Không có thống kê Câu lạc bộ nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="cv-num w-full min-w-[840px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    <th className="w-9 px-3 py-3" />
                    <th className="px-3 py-3 font-semibold">Mùa giải / CLB</th>
                    <th className="min-w-[230px] px-3 py-3 font-semibold">
                      Danh hiệu CLB
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">Trận</th>
                    <th className="px-3 py-3 text-right font-semibold">Bàn</th>
                    <th className="px-3 py-3 text-right font-semibold">KT</th>
                    <th className="px-3 py-3 text-right font-semibold">
                      G+A/Trận
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">
                      Điểm TB
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">OVR</th>
                    <th className="w-24 px-3 py-3 text-right font-semibold">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {clubItems.map((row) => {
                    const {
                      season,
                      trophies,
                      matchedCompetitions,
                      ovrDelta,
                      hasMultipleClubStintsInSeason,
                    } = row;
                    const isExpanded = Boolean(expandedIds[season.id]);

                    return (
                      <Fragment key={season.id}>
                        <tr className="transition-colors hover:bg-hover/50">
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() => toggleExpand(season.id)}
                              className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
                              aria-label="Mở rộng giải đấu CLB"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-3.5 w-3.5 text-accent" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </td>

                          <td className="px-3 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-ink">
                                {season.seasonLabel}
                              </span>
                              {hasMultipleClubStintsInSeason && (
                                <Badge
                                  tone="neutral"
                                  className="font-mono text-[9px]"
                                >
                                  Chuyển CLB giữa mùa
                                </Badge>
                              )}
                            </div>
                            <div className="mt-0.5 text-[11px] text-ink-secondary">
                              {season.club || '—'}
                              {row.isFromCompetitions && (
                                <span className="ml-1.5 font-mono text-[10px] text-ink-muted">
                                  ({matchedCompetitions.length} giải CLB)
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-3 py-3">
                            <SeasonAwardsCell
                              trophies={trophies}
                              nationalTeamName={nationalTeamName}
                            />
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
                            {row.avgRating > 0
                              ? row.avgRating.toFixed(2)
                              : '—'}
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
                                title="Thêm giải đấu CLB"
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
                                  GIẢI ĐẤU CÂU LẠC BỘ — {season.seasonLabel} ·{' '}
                                  {season.club || 'CLB'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onAddCompetition(season)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                                >
                                  <Plus className="h-3 w-3" />
                                  Thêm giải CLB
                                </button>
                              </div>

                              {matchedCompetitions.length === 0 ? (
                                <p className="text-xs text-ink-muted">
                                  Chưa tách chi tiết giải đấu CLB cho mùa này.
                                </p>
                              ) : (
                                <div className="overflow-hidden rounded-sm border border-line bg-surface">
                                  <table className="w-full text-left text-xs">
                                    <thead>
                                      <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                        <th className="px-3 py-1.5">Giải đấu</th>
                                        <th className="px-3 py-1.5">Nhóm</th>
                                        <th className="px-3 py-1.5 text-right">
                                          Trận
                                        </th>
                                        <th className="px-3 py-1.5 text-right">
                                          Bàn
                                        </th>
                                        <th className="px-3 py-1.5 text-right">
                                          KT
                                        </th>
                                        <th className="px-3 py-1.5 text-right">
                                          G+A
                                        </th>
                                        <th className="px-3 py-1.5 text-right">
                                          TB
                                        </th>
                                        <th className="px-3 py-1.5">Ghi chú</th>
                                        <th className="w-24 px-3 py-1.5 text-right" />
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line/60">
                                      {matchedCompetitions.map((item) => {
                                        const logsOpen = Boolean(
                                          expandedLogCompIds[item.comp.id]
                                        );
                                        const recentLogs = [
                                          ...item.matchLogs,
                                        ].reverse();

                                        return (
                                          <Fragment key={item.comp.id}>
                                            <tr className="hover:bg-hover/40">
                                              <td className="px-3 py-2 font-medium text-ink">
                                                <span>{item.comp.name}</span>
                                                {item.loggedMatches > 0 && (
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      toggleCompLogs(
                                                        item.comp.id
                                                      )
                                                    }
                                                    className="cv-num ml-1.5 rounded-sm bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-contrast"
                                                    title={`Nền: ${item.baseline.matches} trận + Đã cộng nhanh: ${item.loggedMatches} trận. Bấm để xem/hoàn tác`}
                                                  >
                                                    +{item.loggedMatches} log
                                                  </button>
                                                )}
                                              </td>
                                              <td className="px-3 py-2">
                                                <Badge
                                                  tone="neutral"
                                                  className="font-mono text-[10px]"
                                                >
                                                  {item.comp.type}
                                                </Badge>
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono">
                                                {item.appearances}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono font-semibold text-ink">
                                                {item.goals}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono text-ink-secondary">
                                                {item.assists}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono font-semibold text-accent">
                                                {item.totalGA}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono">
                                                {item.avgRating > 0
                                                  ? item.avgRating.toFixed(2)
                                                  : '—'}
                                              </td>
                                              <td className="max-w-[200px] truncate px-3 py-2 text-ink-muted">
                                                {item.comp.notes || '—'}
                                              </td>
                                              <td className="px-3 py-2 text-right">
                                                <div className="inline-flex items-center gap-0.5">
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      onQuickLogForComp(
                                                        season.id,
                                                        item.comp.id,
                                                        'club'
                                                      )
                                                    }
                                                    className="rounded p-1 text-ink-muted hover:bg-accent-soft hover:text-accent"
                                                    title="Cộng nhanh 1 trận vào giải này"
                                                  >
                                                    <Zap className="h-3 w-3" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      onEditCompetition(
                                                        season,
                                                        item.comp
                                                      )
                                                    }
                                                    className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                                                    title="Sửa giải đấu"
                                                  >
                                                    <Edit2 className="h-3 w-3" />
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      onDeleteCompetition(
                                                        season,
                                                        item.comp.id
                                                      )
                                                    }
                                                    className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
                                                    title="Xóa giải đấu"
                                                  >
                                                    <Trash2 className="h-3 w-3" />
                                                  </button>
                                                </div>
                                              </td>
                                            </tr>

                                            {logsOpen &&
                                              recentLogs.length > 0 && (
                                                <tr className="bg-canvas/50">
                                                  <td
                                                    colSpan={9}
                                                    className="px-3 py-2"
                                                  >
                                                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                      <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                                          Đã cộng nhanh:
                                                        </span>
                                                        {recentLogs.map(
                                                          (log, idx) => (
                                                            <span
                                                              key={log.id}
                                                              className="cv-num inline-flex items-center gap-1 rounded-sm border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary"
                                                            >
                                                              <span>
                                                                #
                                                                {recentLogs.length -
                                                                  idx}
                                                                : {log.goals}B ·{' '}
                                                                {log.assists}KT
                                                                {log.rating > 0
                                                                  ? ` · ${log.rating.toFixed(1)}`
                                                                  : ''}
                                                              </span>
                                                              <button
                                                                type="button"
                                                                onClick={() =>
                                                                  onDeleteMatchLog(
                                                                    season.id,
                                                                    item.comp
                                                                      .id,
                                                                    log.id
                                                                  )
                                                                }
                                                                title="Xóa trận này (tự trừ lại tổng giải)"
                                                                className="rounded p-0.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                                                              >
                                                                <X className="h-2.5 w-2.5" />
                                                              </button>
                                                            </span>
                                                          )
                                                        )}
                                                      </div>

                                                      <button
                                                        type="button"
                                                        onClick={() =>
                                                          onDeleteMatchLog(
                                                            season.id,
                                                            item.comp.id,
                                                            recentLogs[0].id
                                                          )
                                                        }
                                                        className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-danger hover:underline"
                                                      >
                                                        <RotateCcw className="h-2.5 w-2.5" />
                                                        Hoàn tác trận gần nhất
                                                      </button>
                                                    </div>
                                                  </td>
                                                </tr>
                                              )}
                                          </Fragment>
                                        );
                                      })}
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
                      {isFiltered ? 'Tổng CLB theo bộ lọc' : 'Tổng Câu lạc bộ'}{' '}
                      ({clubSummary.seasonsCount} mùa
                      {clubSummary.stintsCount > clubSummary.seasonsCount
                        ? ` · ${clubSummary.stintsCount} chặng`
                        : ''}
                      )
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-ink-secondary">
                      {clubAwardBreakdown.individual > 0 ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span>{clubAwardBreakdown.team} cúp</span>
                          <span className="text-line-strong">·</span>
                          <span className="text-[var(--cv-amber)]">
                            {clubAwardBreakdown.individual} cá nhân
                          </span>
                        </span>
                      ) : (
                        `${clubSummary.trophiesCount} cúp`
                      )}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      {clubSummary.appearances}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      {clubSummary.goals}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-ink-secondary">
                      {clubSummary.assists}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-accent">
                      {clubSummary.gaPerMatch.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      {clubSummary.avgRating > 0
                        ? clubSummary.avgRating.toFixed(2)
                        : '—'}
                    </td>
                    <td
                      colSpan={2}
                      className="px-3 py-3 text-right font-mono text-[11px] text-ink-muted"
                    >
                      {clubSummary.totalGA} G+A (
                      {clubSummary.goalsPerMatch.toFixed(2)} G/trận)
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ==================== 02. NATIONAL TEAM CAREER TABLE ==================== */}
      {showNationalSection && (
        <section className="cv-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/60 px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Flag className="h-3.5 w-3.5 text-accent" />
              <span className="cv-kicker">
                / {scope === 'national' ? '01' : '02'} · INTERNATIONAL CAREER ·
                SỰ NGHIỆP ĐỘI TUYỂN QUỐC GIA
              </span>
              <Badge tone="accent" className="font-mono text-[10px]">
                {nationalTeamName}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              {!showClubSection && renderScopeSubTabs()}
              {hasAnySeasons && latestSeason && (
                <button
                  type="button"
                  onClick={() =>
                    onAddCompetition(latestSeason, 'National Team')
                  }
                  className="cv-btn cv-btn-secondary py-1 text-xs"
                >
                  <Plus className="h-3 w-3 text-accent" />
                  Thêm giải ĐTQG
                </button>
              )}
            </div>
          </div>

          {nationalGroups.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-ink-muted">
              <span>
                Chưa có thống kê giải đấu cấp Đội tuyển Quốc gia (nhóm{' '}
                <code className="rounded bg-elevated px-1 py-0.5 font-mono text-[11px] text-ink">
                  National Team
                </code>
                ).
              </span>
              {latestSeason && (
                <button
                  type="button"
                  onClick={() =>
                    onAddCompetition(latestSeason, 'National Team')
                  }
                  className="font-mono text-xs font-semibold text-accent hover:underline"
                >
                  + Thêm giải ĐTQG đầu tiên
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="cv-num w-full min-w-[800px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    <th className="w-9 px-3 py-3" />
                    <th className="px-3 py-3 font-semibold">
                      Mùa giải / Đội tuyển
                    </th>
                    <th className="min-w-[200px] px-3 py-3 font-semibold">
                      Danh hiệu ĐTQG
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">Trận</th>
                    <th className="px-3 py-3 text-right font-semibold">Bàn</th>
                    <th className="px-3 py-3 text-right font-semibold">KT</th>
                    <th className="px-3 py-3 text-right font-semibold">
                      G+A/Trận
                    </th>
                    <th className="px-3 py-3 text-right font-semibold">
                      Điểm TB
                    </th>
                    <th className="w-24 px-3 py-3 text-right font-semibold">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {nationalGroups.map((group) => {
                    const isExpanded = Boolean(expandedNtIds[group.groupKey]);

                    return (
                      <Fragment key={group.groupKey}>
                        <tr className="transition-colors hover:bg-hover/50">
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() => toggleNtExpand(group.groupKey)}
                              className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
                              aria-label="Mở rộng giải ĐTQG"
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
                              {group.seasonLabel}
                            </div>
                            <div className="mt-0.5 text-[11px] text-accent">
                              {nationalTeamName}
                              <span className="ml-1.5 font-mono text-[10px] text-ink-muted">
                                ({group.competitions.length} giải quốc tế)
                              </span>
                            </div>
                          </td>

                          <td className="px-3 py-3">
                            <SeasonAwardsCell
                              trophies={group.trophies}
                              nationalTeamName={nationalTeamName}
                            />
                          </td>

                          <td className="px-3 py-3 text-right font-mono text-ink">
                            {group.appearances}
                          </td>
                          <td className="px-3 py-3 text-right font-mono font-semibold text-ink">
                            {group.goals}
                          </td>
                          <td className="px-3 py-3 text-right font-mono text-ink-secondary">
                            {group.assists}
                          </td>
                          <td className="px-3 py-3 text-right font-mono font-semibold text-accent">
                            {group.gaPerMatch.toFixed(2)}
                          </td>
                          <td className="px-3 py-3 text-right font-mono text-ink">
                            {group.avgRating > 0
                              ? group.avgRating.toFixed(2)
                              : '—'}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                onAddCompetition(
                                  group.canonicalSeason,
                                  'National Team'
                                )
                              }
                              title="Thêm giải ĐTQG vào mùa này"
                              className="rounded p-1.5 text-ink-muted hover:bg-surface hover:text-accent"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-canvas/70">
                            <td colSpan={9} className="px-6 py-3">
                              <div className="overflow-hidden rounded-sm border border-line bg-surface">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-line bg-canvas font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                      <th className="px-3 py-1.5">
                                        Giải đấu Quốc tế
                                      </th>
                                      <th className="px-3 py-1.5 text-right">
                                        Trận
                                      </th>
                                      <th className="px-3 py-1.5 text-right">
                                        Bàn
                                      </th>
                                      <th className="px-3 py-1.5 text-right">
                                        KT
                                      </th>
                                      <th className="px-3 py-1.5 text-right">
                                        G+A
                                      </th>
                                      <th className="px-3 py-1.5 text-right">
                                        TB
                                      </th>
                                      <th className="px-3 py-1.5">Ghi chú</th>
                                      <th className="w-24 px-3 py-1.5 text-right" />
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-line/60">
                                    {group.competitions.map((row) => {
                                      const logsOpen = Boolean(
                                        expandedLogCompIds[row.computed.comp.id]
                                      );
                                      const recentLogs = [
                                        ...row.computed.matchLogs,
                                      ].reverse();

                                      return (
                                        <Fragment key={row.computed.comp.id}>
                                          <tr className="hover:bg-hover/40">
                                            <td className="px-3 py-2 font-medium text-ink">
                                              <span>
                                                {row.computed.comp.name}
                                              </span>
                                              {row.computed.loggedMatches >
                                                0 && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    toggleCompLogs(
                                                      row.computed.comp.id
                                                    )
                                                  }
                                                  className="cv-num ml-1.5 rounded-sm bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent transition-colors hover:bg-accent hover:text-accent-contrast"
                                                  title={`Nền: ${row.computed.baseline.matches} trận + Đã cộng nhanh: ${row.computed.loggedMatches} trận. Bấm để xem/hoàn tác`}
                                                >
                                                  +{row.computed.loggedMatches}{' '}
                                                  log
                                                </button>
                                              )}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono">
                                              {row.computed.appearances}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono font-semibold text-ink">
                                              {row.computed.goals}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono text-ink-secondary">
                                              {row.computed.assists}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono font-semibold text-accent">
                                              {row.computed.totalGA}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono">
                                              {row.computed.avgRating > 0
                                                ? row.computed.avgRating.toFixed(
                                                    2
                                                  )
                                                : '—'}
                                            </td>
                                            <td className="max-w-[220px] truncate px-3 py-2 text-ink-muted">
                                              {row.computed.comp.notes || '—'}
                                            </td>
                                            <td className="px-3 py-2 text-right">
                                              <div className="inline-flex items-center gap-0.5">
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    onQuickLogForComp(
                                                      row.seasonId,
                                                      row.computed.comp.id,
                                                      'national'
                                                    )
                                                  }
                                                  className="rounded p-1 text-ink-muted hover:bg-accent-soft hover:text-accent"
                                                  title="Cộng nhanh 1 trận ĐTQG"
                                                >
                                                  <Zap className="h-3 w-3" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    onEditCompetition(
                                                      row.seasonRef,
                                                      row.computed.comp
                                                    )
                                                  }
                                                  className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                                                  title="Sửa giải đấu"
                                                >
                                                  <Edit2 className="h-3 w-3" />
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    onDeleteCompetition(
                                                      row.seasonRef,
                                                      row.computed.comp.id
                                                    )
                                                  }
                                                  className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
                                                  title="Xóa giải đấu"
                                                >
                                                  <Trash2 className="h-3 w-3" />
                                                </button>
                                              </div>
                                            </td>
                                          </tr>

                                          {logsOpen &&
                                            recentLogs.length > 0 && (
                                              <tr className="bg-canvas/50">
                                                <td
                                                  colSpan={8}
                                                  className="px-3 py-2"
                                                >
                                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                                                        Đã cộng nhanh:
                                                      </span>
                                                      {recentLogs.map(
                                                        (log, idx) => (
                                                          <span
                                                            key={log.id}
                                                            className="cv-num inline-flex items-center gap-1 rounded-sm border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary"
                                                          >
                                                            <span>
                                                              #
                                                              {recentLogs.length -
                                                                idx}
                                                              : {log.goals}B ·{' '}
                                                              {log.assists}KT
                                                              {log.rating > 0
                                                                ? ` · ${log.rating.toFixed(1)}`
                                                                : ''}
                                                            </span>
                                                            <button
                                                              type="button"
                                                              onClick={() =>
                                                                onDeleteMatchLog(
                                                                  row.seasonId,
                                                                  row.computed
                                                                    .comp.id,
                                                                  log.id
                                                                )
                                                              }
                                                              title="Xóa trận này (tự trừ lại tổng giải)"
                                                              className="rounded p-0.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                                                            >
                                                              <X className="h-2.5 w-2.5" />
                                                            </button>
                                                          </span>
                                                        )
                                                      )}
                                                    </div>

                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        onDeleteMatchLog(
                                                          row.seasonId,
                                                          row.computed.comp.id,
                                                          recentLogs[0].id
                                                        )
                                                      }
                                                      className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-danger hover:underline"
                                                    >
                                                      <RotateCcw className="h-2.5 w-2.5" />
                                                      Hoàn tác trận gần nhất
                                                    </button>
                                                  </div>
                                                </td>
                                              </tr>
                                            )}
                                        </Fragment>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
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
                      Tổng Đội tuyển QG ({nationalTotals.seasonsCount} mùa)
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-ink-secondary">
                      {ntAwardBreakdown.individual > 0 ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span>{ntAwardBreakdown.team} cúp</span>
                          <span className="text-line-strong">·</span>
                          <span className="text-[var(--cv-amber)]">
                            {ntAwardBreakdown.individual} cá nhân
                          </span>
                        </span>
                      ) : (
                        `${nationalTotals.trophiesCount} cúp`
                      )}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      {nationalTotals.appearances}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      {nationalTotals.goals}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-ink-secondary">
                      {nationalTotals.assists}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-accent">
                      {nationalTotals.gaPerMatch.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      {nationalTotals.avgRating > 0
                        ? nationalTotals.avgRating.toFixed(2)
                        : '—'}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[11px] text-ink-muted">
                      {nationalTotals.totalGA} G+A
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ==================== 03. GRAND TOTAL CAREER ROW (ALL SCOPE) ==================== */}
      {scope === 'all' && (
        <section className="cv-card overflow-hidden border-line-strong">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-canvas px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-accent" />
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                  {isFiltered
                    ? 'Tổng cộng theo bộ lọc (CLB + ĐTQG)'
                    : 'Tổng sự nghiệp (CLB + ĐTQG)'}
                </div>
                <div className="cv-num font-mono text-[10px] text-ink-muted">
                  {grandTotal.seasonsCount} mùa · {grandTotal.trophiesCount}{' '}
                  danh hiệu · {grandTotal.totalGA} G+A (
                  {grandTotal.goalsPerMatch.toFixed(2)} G/trận)
                </div>
              </div>
            </div>

            <div className="cv-num flex flex-wrap items-center gap-5 font-mono text-xs">
              <div className="text-right">
                <div className="text-[9px] uppercase text-ink-muted">Trận</div>
                <div className="text-base font-bold text-ink">
                  {grandTotal.appearances}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] uppercase text-ink-muted">Bàn</div>
                <div className="text-base font-bold text-ink">
                  {grandTotal.goals}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] uppercase text-ink-muted">KT</div>
                <div className="text-base font-bold text-ink-secondary">
                  {grandTotal.assists}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] uppercase text-ink-muted">
                  G+A/Trận
                </div>
                <div className="text-base font-bold text-accent">
                  {grandTotal.gaPerMatch.toFixed(2)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] uppercase text-ink-muted">
                  Điểm TB
                </div>
                <div className="text-base font-bold text-ink">
                  {grandTotal.avgRating > 0
                    ? grandTotal.avgRating.toFixed(2)
                    : '—'}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
