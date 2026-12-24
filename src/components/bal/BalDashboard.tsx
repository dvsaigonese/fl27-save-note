import { useEffect, useMemo, useState } from 'react';
import { Layers, Plus, RotateCcw } from 'lucide-react';
import {
  DEFAULT_BAL_FILTER,
  computeBalCareerSummary,
  createId,
  extractBalFilterOptions,
  filterAndSortBalSeasons,
  useCareerStore,
  type BalFilterState,
} from '../../store';
import type {
  BalSeasonRecord,
  CareerSave,
  CompetitionStat,
  CompetitionType,
} from '../../types';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';
import { BalCharts } from './BalCharts';
import { BalFilterBar, type CareerViewMode } from './BalFilterBar';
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

  const [viewMode, setViewMode] = useState<CareerViewMode>('table');
  const [filter, setFilter] = useState<BalFilterState>(DEFAULT_BAL_FILTER);

  // Reset view mode & filters when switching saves
  useEffect(() => {
    setViewMode('table');
    setFilter(DEFAULT_BAL_FILTER);
  }, [save.id]);

  // Season & Competition CRUD modal state
  const [seasonForm, setSeasonForm] = useState<BalSeasonRecord | null>(null);
  const [compModalState, setCompModalState] = useState<{
    seasonId: string;
    seasonLabel: string;
    comp: CompetitionStat;
  } | null>(null);

  const fullSummary = useMemo(
    () =>
      computeBalCareerSummary(save.balSeasons, save.playerProfile.currentOvr),
    [save.balSeasons, save.playerProfile.currentOvr]
  );

  const filterOptions = useMemo(
    () => extractBalFilterOptions(save.balSeasons),
    [save.balSeasons]
  );

  const { items: filteredItems, summary: filteredSummary } = useMemo(
    () => filterAndSortBalSeasons(save.balSeasons, save.trophies, filter),
    [save.balSeasons, save.trophies, filter]
  );

  const openNewSeason = () => {
    const nextNum =
      save.balSeasons.reduce((max, s) => Math.max(max, s.seasonNumber), 0) + 1;
    setSeasonForm({
      id: createId('bal_s'),
      seasonNumber: nextNum,
      seasonLabel: `Mùa ${nextNum}`,
      club: save.playerProfile.currentClub || '',
      appearances: 0,
      goals: 0,
      assists: 0,
      avgRating: 0,
      endOvr: save.playerProfile.currentOvr || 75,
      notes: '',
      competitions: [],
    });
  };

  const handleSaveSeason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seasonForm) return;
    upsertBalSeason(save.id, {
      ...seasonForm,
      seasonNumber: Number(seasonForm.seasonNumber) || 1,
      seasonLabel:
        seasonForm.seasonLabel.trim() || `Mùa ${seasonForm.seasonNumber}`,
      appearances: Math.max(0, Number(seasonForm.appearances) || 0),
      goals: Math.max(0, Number(seasonForm.goals) || 0),
      assists: Math.max(0, Number(seasonForm.assists) || 0),
      avgRating: Math.max(0, Math.min(10, Number(seasonForm.avgRating) || 0)),
      endOvr: Math.max(1, Math.min(99, Number(seasonForm.endOvr) || 70)),
    });
    setSeasonForm(null);
  };

  const handleDeleteSeason = (season: BalSeasonRecord) => {
    if (window.confirm(`Xóa dữ liệu mùa "${season.seasonLabel}"?`)) {
      deleteBalSeason(save.id, season.id);
    }
  };

  const openNewCompetition = (season: BalSeasonRecord) => {
    setCompModalState({
      seasonId: season.id,
      seasonLabel: season.seasonLabel,
      comp: {
        id: createId('comp'),
        type: 'League',
        name: 'Giải VĐQG',
        appearances: 0,
        goals: 0,
        assists: 0,
        avgRating: 7.0,
        notes: '',
      },
    });
  };

  const handleSaveCompetition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compModalState) return;
    const { seasonId, comp } = compModalState;
    upsertBalCompetition(save.id, seasonId, {
      ...comp,
      name: comp.name.trim() || comp.type,
      appearances: Math.max(0, Number(comp.appearances) || 0),
      goals: Math.max(0, Number(comp.goals) || 0),
      assists: Math.max(0, Number(comp.assists) || 0),
      avgRating: Math.max(0, Math.min(10, Number(comp.avgRating) || 0)),
    });
    setCompModalState(null);
  };

  return (
    <div className="space-y-6">
      {/* Minimalist Swiss Hero Header + Core KPIs */}
      <PlayerProfileCard
        save={save}
        summary={fullSummary}
        onGoToTrophies={() => setActiveSection('trophies')}
      />

      {/* Interactive Filter, Sort, View Switcher & Live Filtered Summary */}
      <BalFilterBar
        seasons={save.balSeasons}
        clubs={filterOptions.clubs}
        competitionNames={filterOptions.competitionNames}
        competitionTypes={filterOptions.competitionTypes}
        filter={filter}
        onChangeFilter={setFilter}
        summary={filteredSummary}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onAddSeason={openNewSeason}
      />

      {/* Main Content: Career Timeline View OR Analytical Table View */}
      {save.balSeasons.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="Chưa có dữ liệu mùa giải"
          description="Thêm mùa giải đầu tiên để bắt đầu xây dựng dòng thời gian sự nghiệp, thống kê và biểu đồ phát triển OVR."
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
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="Không có mùa giải khớp bộ lọc"
          description="Thử giảm ngưỡng bàn thắng/kiến tạo hoặc đổi điều kiện CLB / giải đấu."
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
          items={filteredItems}
          isCompetitionFiltered={filter.competition !== 'ALL'}
          onEditSeason={(s) => setSeasonForm({ ...s })}
          onDeleteSeason={handleDeleteSeason}
          onAddCompetition={openNewCompetition}
          onEditCompetition={(season, comp) =>
            setCompModalState({
              seasonId: season.id,
              seasonLabel: season.seasonLabel,
              comp: { ...comp },
            })
          }
          onDeleteCompetition={(season, compId) =>
            deleteBalCompetition(save.id, season.id, compId)
          }
        />
      ) : (
        <BalSeasonsTable
          items={filteredItems}
          summary={filteredSummary}
          isCompetitionFiltered={filter.competition !== 'ALL'}
          onEditSeason={(s) => setSeasonForm({ ...s })}
          onDeleteSeason={handleDeleteSeason}
          onAddCompetition={openNewCompetition}
          onEditCompetition={(season, comp) =>
            setCompModalState({
              seasonId: season.id,
              seasonLabel: season.seasonLabel,
              comp: { ...comp },
            })
          }
          onDeleteCompetition={(season, compId) =>
            deleteBalCompetition(save.id, season.id, compId)
          }
        />
      )}

      {/* Charts & Career Logs */}
      <BalCharts data={fullSummary.chartData} />
      <TransfersTimeline save={save} />

      {/* Season Modal */}
      <Modal
        open={Boolean(seasonForm)}
        onClose={() => setSeasonForm(null)}
        title="Thông tin Mùa giải (BAL)"
        subtitle="Khi mùa giải đã có danh sách giải đấu chi tiết bên trong, tổng trận/bàn/kiến tạo tự động cộng dồn."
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
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Thứ tự mùa
                </label>
                <input
                  type="number"
                  min={1}
                  className="cv-input cv-num font-mono"
                  value={seasonForm.seasonNumber}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      seasonNumber: Number(e.target.value),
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
                  value={seasonForm.seasonLabel}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      seasonLabel: e.target.value,
                    })
                  }
                  placeholder="VD: Mùa 3 (2028/29)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  CLB trong mùa
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={seasonForm.club}
                  onChange={(e) =>
                    setSeasonForm({ ...seasonForm, club: e.target.value })
                  }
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
                  value={seasonForm.endOvr}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      endOvr: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            {seasonForm.competitions.length > 0 ? (
              <div className="rounded-sm border border-[var(--cv-accent-border)] bg-accent-soft px-3.5 py-2.5 text-xs text-accent">
                Mùa giải này đang có {seasonForm.competitions.length} giải đấu chi tiết — tổng số liệu được tự động cộng dồn.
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
                    value={seasonForm.appearances}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        appearances: Number(e.target.value),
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
                    value={seasonForm.goals}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        goals: Number(e.target.value),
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
                    value={seasonForm.assists}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        assists: Number(e.target.value),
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
                    value={seasonForm.avgRating}
                    onChange={(e) =>
                      setSeasonForm({
                        ...seasonForm,
                        avgRating: Number(e.target.value),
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
                value={seasonForm.notes ?? ''}
                onChange={(e) =>
                  setSeasonForm({ ...seasonForm, notes: e.target.value })
                }
                placeholder="Điểm nhấn mùa giải, chấn thương, danh hiệu..."
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Competition Modal */}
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
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Nhóm giải đấu
                </label>
                <select
                  className="cv-input"
                  value={compModalState.comp.type}
                  onChange={(e) =>
                    setCompModalState({
                      ...compModalState,
                      comp: {
                        ...compModalState.comp,
                        type: e.target.value as CompetitionType,
                      },
                    })
                  }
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
                  placeholder="VD: UEFA Champions League, Serie A, ĐTQG..."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Trận
                </label>
                <input
                  type="number"
                  min={0}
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
                  Bàn thắng
                </label>
                <input
                  type="number"
                  min={0}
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
                  Kiến tạo
                </label>
                <input
                  type="number"
                  min={0}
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
                  step="0.1"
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
