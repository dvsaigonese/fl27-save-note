import { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Layers, Plus, RotateCcw } from 'lucide-react';
import {
  DEFAULT_BAL_FILTER,
  applyManualCompetitionTotals,
  computeAutoMilestones,
  computeBalCareerSummary,
  computeCompetitionStats,
  createId,
  extractAllMatchLogs,
  extractBalFilterOptions,
  extractNationalTeamSeasonGroups,
  filterAndSortBalSeasons,
  sortBalSeasonsChrono,
  syncCompetitionTotals,
  useCareerStore,
  useCurrentSeasonContext,
  type BalFilterState,
  type FilteredBalSummary,
} from '../../store';
import type {
  BalSeasonRecord,
  CareerSave,
  CareerScopeFilter,
  CompetitionStat,
  CompetitionType,
  FlattenedMatchLog,
} from '../../types';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';
import { BalAutoMilestones } from './BalAutoMilestones';
import { BalCharts } from './BalCharts';
import { BalFilterBar, type CareerViewMode } from './BalFilterBar';
import { BalMatchHistory } from './BalMatchHistory';
import { BalRecentForm } from './BalRecentForm';
import { BalSeasonsTable } from './BalSeasonsTable';
import { BalTimelineView } from './BalTimelineView';
import { PlayerProfileCard } from './PlayerProfileCard';
import { TransfersTimeline } from './TransfersTimeline';

interface BalDashboardProps {
  save: CareerSave;
}

const COMP_TYPES: Array<{ id: CompetitionType; label: string }> = [
  { id: 'League', label: 'Giải VĐQG (League)' },
  { id: 'Cup', label: 'Cúp Quốc gia (Cup)' },
  { id: 'Continental', label: 'Cúp Châu lục (UCL / UEL / Super Cup)' },
  { id: 'National Team', label: 'Đội tuyển Quốc gia (ĐTQG)' },
  { id: 'Other', label: 'Giải khác' },
];

export function BalDashboard({ save }: BalDashboardProps) {
  const setActiveSection = useCareerStore((s) => s.setActiveSection);
  const upsertBalSeason = useCareerStore((s) => s.upsertBalSeason);
  const deleteBalSeason = useCareerStore((s) => s.deleteBalSeason);
  const upsertBalCompetition = useCareerStore((s) => s.upsertBalCompetition);
  const deleteBalCompetition = useCareerStore((s) => s.deleteBalCompetition);
  const deleteBalMatch = useCareerStore((s) => s.deleteBalMatch);
  const openQuickLogModal = useCareerStore((s) => s.openQuickLogModal);

  const [careerScope, setCareerScope] = useState<CareerScopeFilter>('all');
  const [viewMode, setViewMode] = useState<CareerViewMode>('table');
  const [filter, setFilter] = useState<BalFilterState>(DEFAULT_BAL_FILTER);

  const handleChangeScope = (nextScope: CareerScopeFilter) => {
    setCareerScope(nextScope);
    setFilter((prev) => {
      const next = { ...prev };
      if (nextScope === 'national') {
        next.club = 'ALL';
        if (
          prev.competition !== 'ALL' &&
          prev.competition !== 'TYPE:National Team'
        ) {
          const isNtComp = save.balSeasons.some((s) =>
            s.competitions.some(
              (c) =>
                c.type === 'National Team' &&
                c.name.trim().toLowerCase() ===
                  prev.competition.trim().toLowerCase()
            )
          );
          if (!isNtComp) next.competition = 'ALL';
        }
      } else if (nextScope === 'club') {
        if (prev.competition === 'TYPE:National Team') {
          next.competition = 'ALL';
        } else if (prev.competition !== 'ALL' && !prev.competition.startsWith('TYPE:')) {
          const isClubComp = save.balSeasons.some((s) =>
            s.competitions.some(
              (c) =>
                c.type !== 'National Team' &&
                c.name.trim().toLowerCase() ===
                  prev.competition.trim().toLowerCase()
            )
          );
          if (!isClubComp) next.competition = 'ALL';
        }
      }
      return next;
    });
  };
  // Reset state when switching saves
  useEffect(() => {
    setCareerScope('all');
    setViewMode('table');
    setFilter(DEFAULT_BAL_FILTER);
  }, [save.id]);

  // Season & Competition CRUD modal state
  const [seasonForm, setSeasonForm] = useState<{
    record: BalSeasonRecord;
    isNew: boolean;
  } | null>(null);

  const [compModalState, setCompModalState] = useState<{
    seasonId: string;
    seasonLabel: string;
    originalComp: CompetitionStat | null;
    comp: CompetitionStat;
  } | null>(null);

  const seasonContext = useCurrentSeasonContext(save);

  const nationalTeamName = seasonContext.nationalTeam || 'Đội tuyển QG';

  const sortedSeasons = useMemo(
    () => sortBalSeasonsChrono(save.balSeasons),
    [save.balSeasons]
  );
  const latestSeason = sortedSeasons[sortedSeasons.length - 1] ?? null;

  // Scoped Career Summaries (for Hero KPIs & Charts)
  const allCareerSummary = useMemo(
    () =>
      computeBalCareerSummary(
        save.balSeasons,
        save.playerProfile.currentOvr,
        'all',
        save.trophies,
        nationalTeamName
      ),
    [
      save.balSeasons,
      save.playerProfile.currentOvr,
      save.trophies,
      nationalTeamName,
    ]
  );

  const clubCareerSummary = useMemo(
    () =>
      computeBalCareerSummary(
        save.balSeasons,
        save.playerProfile.currentOvr,
        'club',
        save.trophies,
        nationalTeamName
      ),
    [
      save.balSeasons,
      save.playerProfile.currentOvr,
      save.trophies,
      nationalTeamName,
    ]
  );

  const nationalCareerSummary = useMemo(
    () =>
      computeBalCareerSummary(
        save.balSeasons,
        save.playerProfile.currentOvr,
        'national',
        save.trophies,
        nationalTeamName
      ),
    [
      save.balSeasons,
      save.playerProfile.currentOvr,
      save.trophies,
      nationalTeamName,
    ]
  );

  const activeKpiSummary =
    careerScope === 'club'
      ? clubCareerSummary
      : careerScope === 'national'
        ? nationalCareerSummary
        : allCareerSummary;

  const filterOptions = useMemo(
    () => extractBalFilterOptions(save.balSeasons, careerScope),
    [save.balSeasons, careerScope]
  );

  // Strictly separated Club filtered items & summary
  const { items: clubFilteredItems, summary: clubFilteredSummary } = useMemo(
    () =>
      filterAndSortBalSeasons(
        save.balSeasons,
        save.trophies,
        filter,
        nationalTeamName
      ),
    [save.balSeasons, save.trophies, filter, nationalTeamName]
  );

  // Strictly separated National Team season groups & totals
  const { groups: nationalGroups, totals: nationalTotals } = useMemo(() => {
    // When user filters explicitly by a specific club chip, scope NT to seasons matching those club rows if any,
    // or keep NT empty when filtering exclusively for a club in table view.
    if (filter.club !== 'ALL') {
      return {
        groups: [],
        totals: {
          seasonsCount: 0,
          appearances: 0,
          goals: 0,
          assists: 0,
          totalGA: 0,
          gaPerMatch: 0,
          goalsPerMatch: 0,
          avgRating: 0,
          ratingSum: 0,
          ratingWeight: 0,
          trophiesCount: 0,
        },
      };
    }

    return extractNationalTeamSeasonGroups(
      save.balSeasons,
      save.trophies,
      nationalTeamName,
      {
        seasonId: filter.seasonId,
        competition: filter.competition,
        onlyWithTrophies: filter.onlyWithTrophies,
        minGoals: filter.minGoals,
        minAssists: filter.minAssists,
        sortDirection: filter.sortBy === 'chrono_asc' ? 'asc' : 'desc',
      }
    );
  }, [save.balSeasons, save.trophies, nationalTeamName, filter]);

  // Exact Grand Total (Club + National Team combined using exact ratingSum & ratingWeight)
  const grandTotal = useMemo(() => {
    const appearances =
      clubFilteredSummary.appearances + nationalTotals.appearances;
    const goals = clubFilteredSummary.goals + nationalTotals.goals;
    const assists = clubFilteredSummary.assists + nationalTotals.assists;
    const totalGA = goals + assists;
    const ratingSum = clubFilteredSummary.ratingSum + nationalTotals.ratingSum;
    const ratingWeight =
      clubFilteredSummary.ratingWeight + nationalTotals.ratingWeight;

    const seasonNumSet = new Set<number>();
    for (const item of clubFilteredItems) {
      seasonNumSet.add(item.season.seasonNumber);
    }
    for (const grp of nationalGroups) {
      seasonNumSet.add(grp.seasonNumber);
    }

    return {
      seasonsCount: seasonNumSet.size,
      appearances,
      goals,
      assists,
      totalGA,
      gaPerMatch: appearances > 0 ? totalGA / appearances : 0,
      goalsPerMatch: appearances > 0 ? goals / appearances : 0,
      avgRating:
        ratingWeight > 0 ? Number((ratingSum / ratingWeight).toFixed(2)) : 0,
      ratingSum,
      ratingWeight,
      trophiesCount:
        clubFilteredSummary.trophiesCount + nationalTotals.trophiesCount,
    };
  }, [
    clubFilteredItems,
    clubFilteredSummary,
    nationalGroups,
    nationalTotals,
  ]);

  // Summary shown in BalFilterBar's Live Filtered Summary Strip
  const filterBarSummary: FilteredBalSummary = useMemo(() => {
    if (careerScope === 'club') {
      return clubFilteredSummary;
    }
    if (careerScope === 'national') {
      return {
        seasonsCount: nationalTotals.seasonsCount,
        stintsCount: nationalTotals.seasonsCount,
        appearances: nationalTotals.appearances,
        goals: nationalTotals.goals,
        assists: nationalTotals.assists,
        totalGA: nationalTotals.totalGA,
        gaPerMatch: nationalTotals.gaPerMatch,
        goalsPerMatch: nationalTotals.goalsPerMatch,
        avgRating: nationalTotals.avgRating,
        ratingSum: nationalTotals.ratingSum,
        ratingWeight: nationalTotals.ratingWeight,
        trophiesCount: nationalTotals.trophiesCount,
        isFiltered: clubFilteredSummary.isFiltered,
      };
    }
    return {
      ...grandTotal,
      stintsCount: clubFilteredSummary.stintsCount,
      isFiltered: clubFilteredSummary.isFiltered,
    };
  }, [careerScope, clubFilteredSummary, nationalTotals, grandTotal]);

  // Match logs & Auto Milestones
  const allMatchLogs = useMemo(() => extractAllMatchLogs(save, 'all'), [save]);
  const scopedMatchLogs = useMemo(
    () => extractAllMatchLogs(save, careerScope),
    [save, careerScope]
  );
  const autoMilestones = useMemo(
    () => computeAutoMilestones(save, careerScope),
    [save, careerScope]
  );

  // Handlers
  const openNewSeason = () => {
    setSeasonForm({
      isNew: true,
      record: {
        id: createId('bal_s'),
        seasonNumber: seasonContext.nextSeason.seasonNumber,
        seasonLabel: seasonContext.nextSeason.seasonLabel,
        club: seasonContext.nextSeason.club,
        appearances: 0,
        goals: 0,
        assists: 0,
        avgRating: 0,
        endOvr: seasonContext.nextSeason.endOvr,
        notes: '',
        competitions: [],
      },
    });
  };

  const handlePrefillMidSeasonTransfer = () => {
    if (!seasonForm || !latestSeason) return;
    setSeasonForm({
      ...seasonForm,
      record: {
        ...seasonForm.record,
        seasonNumber: latestSeason.seasonNumber,
        seasonLabel: latestSeason.seasonLabel,
        club: '',
        endOvr: seasonContext.latestOvr,
        notes: `Chuyển CLB giữa ${latestSeason.seasonLabel}`,
      },
    });
  };

  const handleSaveSeason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seasonForm) return;
    const rec = seasonForm.record;
    upsertBalSeason(save.id, {
      ...rec,
      seasonNumber: Number(rec.seasonNumber) || 1,
      seasonLabel: rec.seasonLabel.trim() || `Mùa ${rec.seasonNumber}`,
      club: rec.club.trim(),
      appearances: Math.max(0, Number(rec.appearances) || 0),
      goals: Math.max(0, Number(rec.goals) || 0),
      assists: Math.max(0, Number(rec.assists) || 0),
      avgRating: Math.max(0, Math.min(10, Number(rec.avgRating) || 0)),
      endOvr: Math.max(1, Math.min(99, Number(rec.endOvr) || 70)),
    });
    setSeasonForm(null);
  };

  const handleDeleteSeason = (season: BalSeasonRecord) => {
    if (
      window.confirm(
        `Xóa dữ liệu "${season.seasonLabel}${season.club ? ` — ${season.club}` : ''}"?`
      )
    ) {
      deleteBalSeason(save.id, season.id);
    }
  };

  const openNewCompetition = (
    season: BalSeasonRecord,
    defaultType: CompetitionType = 'League'
  ) => {
    setCompModalState({
      seasonId: season.id,
      seasonLabel: season.seasonLabel,
      originalComp: null,
      comp: {
        id: createId('comp'),
        type: defaultType,
        name:
          defaultType === 'National Team'
            ? 'World Cup Qualifiers'
            : 'Giải VĐQG',
        appearances: 0,
        goals: 0,
        assists: 0,
        avgRating: 7.0,
        notes: '',
      },
    });
  };

  const openEditCompetition = (
    season: BalSeasonRecord,
    comp: CompetitionStat
  ) => {
    const computed = computeCompetitionStats(comp);
    setCompModalState({
      seasonId: season.id,
      seasonLabel: season.seasonLabel,
      originalComp: comp,
      comp: {
        ...comp,
        appearances: computed.appearances,
        goals: computed.goals,
        assists: computed.assists,
        avgRating: computed.avgRating,
      },
    });
  };

  const handleSaveCompetition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compModalState) return;
    const { seasonId, originalComp, comp } = compModalState;

    const cleanName = comp.name.trim() || comp.type;
    const cleanApps = Math.max(0, Number(comp.appearances) || 0);
    const cleanGoals = Math.max(0, Number(comp.goals) || 0);
    const cleanAssists = Math.max(0, Number(comp.assists) || 0);
    const cleanRating = Math.max(0, Math.min(10, Number(comp.avgRating) || 0));

    let nextComp: CompetitionStat;
    if (originalComp) {
      // Hybrid model: update baselineStats delta while preserving matchLogs 100%
      nextComp = applyManualCompetitionTotals(
        {
          ...originalComp,
          type: comp.type,
          name: cleanName,
          notes: comp.notes,
        },
        {
          appearances: cleanApps,
          goals: cleanGoals,
          assists: cleanAssists,
          avgRating: cleanRating,
        }
      );
    } else {
      nextComp = syncCompetitionTotals({
        ...comp,
        name: cleanName,
        appearances: cleanApps,
        goals: cleanGoals,
        assists: cleanAssists,
        avgRating: cleanRating,
        baselineStats: {
          matches: cleanApps,
          goals: cleanGoals,
          assists: cleanAssists,
          avgRating: cleanRating,
        },
        matchLogs: [],
      });
    }

    upsertBalCompetition(save.id, seasonId, nextComp);
    setCompModalState(null);
  };

  const handleDeleteMatchLog = (item: FlattenedMatchLog) => {
    const label = item.log.opponent
      ? `trận gặp ${item.log.opponent} (${item.competitionName})`
      : `trận đấu tại ${item.competitionName}`;
    if (
      window.confirm(
        `Xóa ${label}? Thống kê giải đấu và mùa giải sẽ tự động trừ lại chính xác.`
      )
    ) {
      deleteBalMatch(
        save.id,
        item.seasonId,
        item.competitionId,
        item.log.id
      );
    }
  };

  const editingCompStats = useMemo(
    () =>
      compModalState?.originalComp
        ? computeCompetitionStats(compModalState.originalComp)
        : null,
    [compModalState]
  );

  const hasVisibleSeasonResults =
    careerScope === 'club'
      ? clubFilteredItems.length > 0
      : careerScope === 'national'
        ? nationalGroups.length > 0 || !filterBarSummary.isFiltered
        : clubFilteredItems.length > 0 || nationalGroups.length > 0;

  return (
    <div className="space-y-6">
      {/* Minimalist Swiss Hero Header + Scope Switcher + 5 Core KPIs */}
      <PlayerProfileCard
        save={save}
        summary={activeKpiSummary}
        clubSummary={clubCareerSummary}
        nationalSummary={nationalCareerSummary}
        scope={careerScope}
        onChangeScope={handleChangeScope}
        onGoToTrophies={() => setActiveSection('trophies')}
      />

      {/* Automatic Career Records Strip */}
      <BalAutoMilestones milestones={autoMilestones} scope={careerScope} />

      {/* Recent Form 5-10 Matches Strip (rendered when match logs exist) */}
      <BalRecentForm
        logs={scopedMatchLogs}
        scope={careerScope}
        onSelectMatch={(item) => openQuickLogModal({ editing: item })}
        onOpenHistory={() => setViewMode('matches')}
      />

      {/* Interactive Filter, Sort, 3-Tab View Switcher & Live Filtered Summary */}
      <BalFilterBar
        seasons={save.balSeasons}
        clubs={filterOptions.clubs}
        competitionNames={filterOptions.competitionNames}
        competitionTypes={filterOptions.competitionTypes}
        filter={filter}
        onChangeFilter={setFilter}
        summary={filterBarSummary}
        scope={careerScope}
        matchLogsCount={allMatchLogs.length}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onAddSeason={openNewSeason}
      />

      {/* Main Content: Match History OR Analytics Table OR Career Timeline */}
      {viewMode === 'matches' ? (
        <BalMatchHistory
          logs={allMatchLogs}
          seasons={sortedSeasons}
          scope={careerScope}
          onChangeScope={handleChangeScope}
          onAddMatch={() =>
            openQuickLogModal({
              presetScope: careerScope === 'national' ? 'national' : 'club',
            })
          }
          onEditMatch={(item) => openQuickLogModal({ editing: item })}
          onDeleteMatch={handleDeleteMatchLog}
        />
      ) : save.balSeasons.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="Chưa có dữ liệu mùa giải"
          description="Thêm mùa giải đầu tiên để bắt đầu xây dựng dòng thời gian sự nghiệp, thống kê CLB / ĐTQG và biểu đồ phát triển OVR."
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
      ) : !hasVisibleSeasonResults ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="Không có dữ liệu khớp bộ lọc"
          description="Thử giảm ngưỡng bàn thắng/kiến tạo hoặc đổi điều kiện CLB / giải đấu / phạm vi."
          action={
            <button
              type="button"
              onClick={() => setFilter(DEFAULT_BAL_FILTER)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Đặt lại bộ lọc
            </button>
          }
        />
      ) : viewMode === 'timeline' ? (
        <BalTimelineView
          saveId={save.id}
          scope={careerScope}
          items={clubFilteredItems}
          nationalGroups={nationalGroups}
          nationalTeamName={nationalTeamName}
          onEditSeason={(s) => setSeasonForm({ isNew: false, record: { ...s } })}
          onDeleteSeason={handleDeleteSeason}
          onAddCompetition={openNewCompetition}
          onEditCompetition={openEditCompetition}
          onDeleteCompetition={(season, compId) =>
            deleteBalCompetition(save.id, season.id, compId)
          }
        />
      ) : (
        <BalSeasonsTable
          saveId={save.id}
          scope={careerScope}
          onChangeScope={handleChangeScope}
          clubItems={clubFilteredItems}
          clubSummary={clubFilteredSummary}
          nationalTeamName={nationalTeamName}
          nationalGroups={nationalGroups}
          nationalTotals={nationalTotals}
          grandTotal={grandTotal}
          isFiltered={filterBarSummary.isFiltered}
          isCompetitionFiltered={filter.competition !== 'ALL'}
          isClubFiltered={filter.club !== 'ALL'}
          hasAnySeasons={save.balSeasons.length > 0}
          latestSeason={latestSeason}
          onEditSeason={(s) => setSeasonForm({ isNew: false, record: { ...s } })}
          onDeleteSeason={handleDeleteSeason}
          onAddCompetition={openNewCompetition}
          onEditCompetition={openEditCompetition}
          onDeleteCompetition={(season, compId) =>
            deleteBalCompetition(save.id, season.id, compId)
          }
          onQuickLogForComp={(seasonId, competitionId, presetScope) =>
            openQuickLogModal({
              presetSeasonId: seasonId,
              presetCompetitionId: competitionId,
              presetScope,
            })
          }
        />
      )}

      {/* Charts & Career Logs */}
      <BalCharts data={activeKpiSummary.chartData} scope={careerScope} />
      <TransfersTimeline save={save} />

      {/* Season Modal */}
      <Modal
        open={Boolean(seasonForm)}
        onClose={() => setSeasonForm(null)}
        title="Thông tin Mùa giải / Giai đoạn CLB (BAL)"
        subtitle="Hỗ trợ tạo nhiều dòng cùng một mùa giải với các CLB khác nhau khi chuyển CLB giữa mùa."
        footer={
          <>
            <button
              type="button"
              onClick={() => setSeasonForm(null)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="bal-season-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu mùa giải
            </button>
          </>
        }
      >
        {seasonForm && (
          <form
            id="bal-season-form"
            onSubmit={handleSaveSeason}
            className="space-y-4"
          >
            {seasonForm.isNew && latestSeason && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-line bg-canvas px-3.5 py-2.5 text-xs">
                <span className="text-ink-secondary">
                  Chuyển CLB giữa{' '}
                  <strong className="text-ink">{latestSeason.seasonLabel}</strong>
                  ?
                </span>
                <button
                  type="button"
                  onClick={handlePrefillMidSeasonTransfer}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent hover:underline"
                >
                  <ArrowRightLeft className="h-3 w-3" />
                  Tạo chặng CLB mới cùng {latestSeason.seasonLabel}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Thứ tự mùa
                </label>
                <input
                  type="number"
                  min={1}
                  className="cv-input cv-num font-mono"
                  value={seasonForm.record.seasonNumber}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      record: {
                        ...seasonForm.record,
                        seasonNumber: Number(e.target.value),
                      },
                    })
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
                  value={seasonForm.record.seasonLabel}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      record: {
                        ...seasonForm.record,
                        seasonLabel: e.target.value,
                      },
                    })
                  }
                  placeholder="VD: Mùa 4 (2029/30)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  CLB trong mùa / giai đoạn
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={seasonForm.record.club}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      record: { ...seasonForm.record, club: e.target.value },
                    })
                  }
                  placeholder="VD: Hull City, Arsenal..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  OVR cuối mùa
                </label>
                <input
                  type="number"
                  min={40}
                  max={99}
                  className="cv-input cv-num font-mono"
                  value={seasonForm.record.endOvr}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      record: {
                        ...seasonForm.record,
                        endOvr: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
            </div>

            {seasonForm.record.competitions.length > 0 ? (
              <div className="rounded-sm border border-[var(--cv-accent-border)] bg-accent-soft px-3.5 py-2.5 text-xs text-accent">
                Mùa giải này đang có {seasonForm.record.competitions.length}{' '}
                giải đấu chi tiết — thống kê CLB và ĐTQG được tự động tách bạch
                và cộng dồn.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Số trận
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="cv-input cv-num font-mono"
                    value={seasonForm.record.appearances}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        record: {
                          ...seasonForm.record,
                          appearances: Number(e.target.value),
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Bàn thắng
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="cv-input cv-num font-mono"
                    value={seasonForm.record.goals}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        record: {
                          ...seasonForm.record,
                          goals: Number(e.target.value),
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Kiến tạo
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="cv-input cv-num font-mono"
                    value={seasonForm.record.assists}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        record: {
                          ...seasonForm.record,
                          assists: Number(e.target.value),
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Điểm TB
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min={0}
                    max={10}
                    className="cv-input cv-num font-mono"
                    value={seasonForm.record.avgRating}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        record: {
                          ...seasonForm.record,
                          avgRating: Number(e.target.value),
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Ghi chú ngắn
              </label>
              <textarea
                rows={2}
                className="cv-input resize-y"
                value={seasonForm.record.notes ?? ''}
                onChange={(e) =>
                  setSeasonForm({
                    ...seasonForm,
                    record: { ...seasonForm.record, notes: e.target.value },
                  })
                }
                placeholder="Điểm nhấn mùa giải, chấn thương, danh hiệu..."
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Competition Modal (Hybrid baselineStats + matchLogs safe) */}
      <Modal
        open={Boolean(compModalState)}
        onClose={() => setCompModalState(null)}
        title={`Thống kê giải đấu — ${compModalState?.seasonLabel ?? ''}`}
        footer={
          <>
            <button
              type="button"
              onClick={() => setCompModalState(null)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="bal-comp-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu giải đấu
            </button>
          </>
        }
      >
        {compModalState && (
          <form
            id="bal-comp-form"
            onSubmit={handleSaveCompetition}
            className="space-y-4"
          >
            {editingCompStats && editingCompStats.loggedMatches > 0 && (
              <div className="rounded-sm border border-[var(--cv-accent-border)] bg-accent-soft px-3.5 py-2.5 text-xs text-accent">
                Giải đấu này gồm{' '}
                <strong>{editingCompStats.baseline.matches} trận nền</strong> +{' '}
                <strong>
                  {editingCompStats.loggedMatches} trận Match Log
                </strong>{' '}
                ({editingCompStats.loggedGoals} bàn,{' '}
                {editingCompStats.loggedAssists} KT). Sửa số tổng bên dưới sẽ tự
                động điều chỉnh phần nền (baseline) và giữ nguyên toàn bộ Match
                Log.
              </div>
            )}

            {!compModalState.originalComp && sortedSeasons.length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Mùa giải áp dụng
                </label>
                <select
                  className="cv-input"
                  value={compModalState.seasonId}
                  onChange={(e) => {
                    const nextSeason = sortedSeasons.find(
                      (s) => s.id === e.target.value
                    );
                    if (!nextSeason) return;
                    setCompModalState({
                      ...compModalState,
                      seasonId: nextSeason.id,
                      seasonLabel: nextSeason.seasonLabel,
                    });
                  }}
                >
                  {[...sortedSeasons].reverse().map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.seasonLabel}
                      {s.club ? ` — ${s.club}` : ''}
                      {s.id === seasonContext.latestSeasonId
                        ? ' (Mùa hiện tại)'
                        : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Nhóm giải đấu
                </label>
                <select
                  className="cv-input"
                  value={compModalState.comp.type}
                  onChange={(e) => {
                    const nextType = e.target.value as CompetitionType;
                    const currName = compModalState.comp.name.trim();
                    const isDefaultPlaceholder =
                      !currName ||
                      currName === 'Giải VĐQG' ||
                      currName === 'World Cup Qualifiers';
                    const nextName =
                      !compModalState.originalComp && isDefaultPlaceholder
                        ? nextType === 'National Team'
                          ? 'World Cup Qualifiers'
                          : 'Giải VĐQG'
                        : compModalState.comp.name;

                    setCompModalState({
                      ...compModalState,
                      comp: {
                        ...compModalState.comp,
                        type: nextType,
                        name: nextName,
                      },
                    });
                  }}
                >
                  {COMP_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Tên giải đấu *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={compModalState.comp.name}
                  onChange={(e) =>
                    setCompModalState({
                      ...compModalState,
                      comp: { ...compModalState.comp, name: e.target.value },
                    })
                  }
                  placeholder="VD: Championship, FA Cup, World Cup Qualifiers..."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Tổng trận
                </label>
                <input
                  type="number"
                  min={editingCompStats?.loggedMatches ?? 0}
                  className="cv-input cv-num font-mono"
                  value={compModalState.comp.appearances}
                  onChange={(e) =>
                    setCompModalState({
                      ...compModalState,
                      comp: {
                        ...compModalState.comp,
                        appearances: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Tổng bàn
                </label>
                <input
                  type="number"
                  min={editingCompStats?.loggedGoals ?? 0}
                  className="cv-input cv-num font-mono"
                  value={compModalState.comp.goals}
                  onChange={(e) =>
                    setCompModalState({
                      ...compModalState,
                      comp: {
                        ...compModalState.comp,
                        goals: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Tổng KT
                </label>
                <input
                  type="number"
                  min={editingCompStats?.loggedAssists ?? 0}
                  className="cv-input cv-num font-mono"
                  value={compModalState.comp.assists}
                  onChange={(e) =>
                    setCompModalState({
                      ...compModalState,
                      comp: {
                        ...compModalState.comp,
                        assists: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Điểm TB
                </label>
                <input
                  type="number"
                  step="0.05"
                  min={0}
                  max={10}
                  className="cv-input cv-num font-mono"
                  value={compModalState.comp.avgRating}
                  onChange={(e) =>
                    setCompModalState({
                      ...compModalState,
                      comp: {
                        ...compModalState.comp,
                        avgRating: Number(e.target.value),
                      },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Ghi chú giải đấu
              </label>
              <input
                type="text"
                className="cv-input"
                value={compModalState.comp.notes ?? ''}
                onChange={(e) =>
                  setCompModalState({
                    ...compModalState,
                    comp: { ...compModalState.comp, notes: e.target.value },
                  })
                }
                placeholder="VD: Vô địch, Vua phá lưới giải, ghi bàn trận chung kết..."
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
