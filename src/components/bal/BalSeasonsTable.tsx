import { Fragment, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Edit2,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { createId, useCareerStore } from '../../store';
import type {
  BalCareerSummary,
  BalSeasonRecord,
  CareerSave,
  CompetitionStat,
  CompetitionType,
} from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';

interface BalSeasonsTableProps {
  save: CareerSave;
  summary: BalCareerSummary;
}

const COMP_TYPES: Array<{ id: CompetitionType; label: string }> = [
  { id: 'League', label: 'Giải VĐQG (League)' },
  { id: 'Cup', label: 'Cúp Quốc gia (Cup)' },
  { id: 'Continental', label: 'Cúp Châu lục (UCL / UEL / Super Cup)' },
  { id: 'National Team', label: 'Đội tuyển Quốc gia (ĐTQG)' },
  { id: 'Other', label: 'Giải khác' },
];

const COMP_TONE: Record<
  CompetitionType,
  'accent' | 'purple' | 'gold' | 'info' | 'neutral'
> = {
  League: 'accent',
  Cup: 'purple',
  Continental: 'gold',
  'National Team': 'info',
  Other: 'neutral',
};

export function BalSeasonsTable({ save, summary }: BalSeasonsTableProps) {
  const upsertBalSeason = useCareerStore((s) => s.upsertBalSeason);
  const deleteBalSeason = useCareerStore((s) => s.deleteBalSeason);
  const upsertBalCompetition = useCareerStore((s) => s.upsertBalCompetition);
  const deleteBalCompetition = useCareerStore((s) => s.deleteBalCompetition);

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    if (save.balSeasons.length > 0) {
      const latestWithComp = [...save.balSeasons]
        .reverse()
        .find((s) => s.competitions.length > 0);
      if (latestWithComp) init[latestWithComp.id] = true;
    }
    return init;
  });

  // Season Modal State
  const [seasonModalOpen, setSeasonModalOpen] = useState(false);
  const [seasonForm, setSeasonForm] = useState<BalSeasonRecord | null>(null);

  // Competition Modal State
  const [compModalState, setCompModalState] = useState<{
    seasonId: string;
    seasonLabel: string;
    comp: CompetitionStat;
  } | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
    setSeasonModalOpen(true);
  };

  const openEditSeason = (season: BalSeasonRecord) => {
    setSeasonForm({ ...season });
    setSeasonModalOpen(true);
  };

  const handleSaveSeason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seasonForm) return;
    upsertBalSeason(save.id, {
      ...seasonForm,
      seasonNumber: Number(seasonForm.seasonNumber) || 1,
      seasonLabel: seasonForm.seasonLabel.trim() || `Mùa ${seasonForm.seasonNumber}`,
      appearances: Math.max(0, Number(seasonForm.appearances) || 0),
      goals: Math.max(0, Number(seasonForm.goals) || 0),
      assists: Math.max(0, Number(seasonForm.assists) || 0),
      avgRating: Math.max(0, Math.min(10, Number(seasonForm.avgRating) || 0)),
      endOvr: Math.max(1, Math.min(99, Number(seasonForm.endOvr) || 70)),
    });
    setSeasonModalOpen(false);
  };

  const openNewComp = (season: BalSeasonRecord) => {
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
    setExpandedIds((prev) => ({ ...prev, [season.id]: true }));
  };

  const openEditComp = (season: BalSeasonRecord, comp: CompetitionStat) => {
    setCompModalState({
      seasonId: season.id,
      seasonLabel: season.seasonLabel,
      comp: { ...comp },
    });
  };

  const handleSaveComp = (e: React.FormEvent) => {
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
    <section className="cv-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Calendar className="h-4 w-4 text-accent" />
            Thống kê từng mùa giải
          </h3>
          <p className="text-xs text-ink-muted">
            Bấm mũi tên đầu dòng để mở rộng chi tiết từng giải đấu (League, Cup, Châu lục, ĐTQG).
          </p>
        </div>
        <button
          type="button"
          onClick={openNewSeason}
          className="cv-btn cv-btn-primary text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm mùa giải
        </button>
      </div>

      {summary.seasons.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<Layers className="h-5 w-5" />}
            title="Chưa có dữ liệu mùa giải"
            description="Thêm mùa giải đầu tiên để theo dõi số trận, bàn thắng, kiến tạo, OVR và biểu đồ sự nghiệp."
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
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-elevated/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <th className="w-9 px-3 py-3" />
                <th className="px-3 py-3 font-semibold">Mùa giải / CLB</th>
                <th className="px-3 py-3 text-right font-semibold">Trận</th>
                <th className="px-3 py-3 text-right font-semibold">Bàn</th>
                <th className="px-3 py-3 text-right font-semibold">Kiến tạo</th>
                <th className="px-3 py-3 text-right font-semibold">G+A / Trận</th>
                <th className="px-3 py-3 text-right font-semibold">Điểm TB</th>
                <th className="px-3 py-3 text-right font-semibold">OVR cuối</th>
                <th className="px-3 py-3 font-semibold">Ghi chú</th>
                <th className="w-24 px-3 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {summary.seasons.map((row) => {
                const { season } = row;
                const isExpanded = Boolean(expandedIds[season.id]);
                return (
                  <Fragment key={season.id}>
                    <tr className="transition-colors hover:bg-elevated/45">
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => toggleExpand(season.id)}
                          className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                          aria-label="Mở rộng giải đấu"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-accent" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-ink">
                          {season.seasonLabel}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-secondary">
                          <span>{season.club || '—'}</span>
                          {row.isFromCompetitions && (
                            <span className="rounded bg-elevated px-1.5 py-0.2 text-[10px] text-ink-muted">
                              {season.competitions.length} giải đấu
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-ink">
                        {row.appearances}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold text-info">
                        {row.goals}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold text-gold">
                        {row.assists}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-accent">
                        {row.gaPerMatch.toFixed(2)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-ink">
                        {row.avgRating > 0 ? row.avgRating.toFixed(2) : '—'}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span className="inline-block rounded bg-accent-soft px-2 py-0.5 font-mono font-bold text-accent">
                          {season.endOvr}
                        </span>
                      </td>
                      <td className="max-w-[220px] truncate px-3 py-3 text-ink-secondary" title={season.notes}>
                        {season.notes || '—'}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openNewComp(season)}
                            title="Thêm chi tiết giải đấu"
                            className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-accent"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditSeason(season)}
                            title="Sửa mùa giải"
                            className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-ink"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Xóa dữ liệu mùa "${season.seasonLabel}"?`
                                )
                              ) {
                                deleteBalSeason(save.id, season.id);
                              }
                            }}
                            title="Xóa mùa giải"
                            className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Competitions Breakdown */}
                    {isExpanded && (
                      <tr className="bg-sidebar/75">
                        <td colSpan={10} className="px-5 py-3.5">
                          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                              Chi tiết giải đấu — {season.seasonLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => openNewComp(season)}
                              className="cv-btn cv-btn-secondary py-1 text-[11px]"
                            >
                              <Plus className="h-3 w-3 text-accent" />
                              Thêm giải đấu (League / Cup / Châu lục / ĐTQG)
                            </button>
                          </div>

                          {season.competitions.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-line px-3 py-3 text-xs text-ink-muted">
                              Chưa tách chi tiết giải đấu cho mùa này (đang dùng tổng trực tiếp của mùa). Bấm nút trên để thêm từng giải đấu — tổng mùa sẽ tự động cộng dồn.
                            </p>
                          ) : (
                            <div className="overflow-hidden rounded-lg border border-line bg-surface">
                              <table className="w-full text-left text-xs">
                                <thead>
                                  <tr className="border-b border-line bg-elevated/40 text-[10px] uppercase tracking-wider text-ink-muted">
                                    <th className="px-3 py-2">Phân loại</th>
                                    <th className="px-3 py-2">Tên giải đấu</th>
                                    <th className="px-3 py-2 text-right">Trận</th>
                                    <th className="px-3 py-2 text-right">Bàn</th>
                                    <th className="px-3 py-2 text-right">Kiến tạo</th>
                                    <th className="px-3 py-2 text-right">G+A</th>
                                    <th className="px-3 py-2 text-right">Điểm TB</th>
                                    <th className="px-3 py-2">Ghi chú</th>
                                    <th className="w-20 px-3 py-2 text-right" />
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-line/60">
                                  {season.competitions.map((comp) => (
                                    <tr key={comp.id} className="hover:bg-elevated/30">
                                      <td className="px-3 py-2">
                                        <Badge tone={COMP_TONE[comp.type]} className="text-[10px]">
                                          {comp.type}
                                        </Badge>
                                      </td>
                                      <td className="px-3 py-2 font-medium text-ink">
                                        {comp.name}
                                      </td>
                                      <td className="px-3 py-2 text-right font-mono">
                                        {comp.appearances}
                                      </td>
                                      <td className="px-3 py-2 text-right font-mono text-info">
                                        {comp.goals}
                                      </td>
                                      <td className="px-3 py-2 text-right font-mono text-gold">
                                        {comp.assists}
                                      </td>
                                      <td className="px-3 py-2 text-right font-mono text-accent">
                                        {comp.goals + comp.assists}
                                      </td>
                                      <td className="px-3 py-2 text-right font-mono">
                                        {comp.avgRating > 0
                                          ? comp.avgRating.toFixed(1)
                                          : '—'}
                                      </td>
                                      <td className="max-w-[200px] truncate px-3 py-2 text-ink-secondary">
                                        {comp.notes || '—'}
                                      </td>
                                      <td className="px-3 py-2 text-right">
                                        <div className="inline-flex items-center gap-1">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              openEditComp(season, comp)
                                            }
                                            className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                                            title="Sửa giải đấu"
                                          >
                                            <Edit2 className="h-3 w-3" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              deleteBalCompetition(
                                                save.id,
                                                season.id,
                                                comp.id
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

            {/* Career Totals Footer */}
            <tfoot>
              <tr className="border-t-2 border-line-strong bg-elevated/80 font-semibold text-ink">
                <td className="px-3 py-3" />
                <td className="px-3 py-3 font-display text-xs uppercase tracking-wider">
                  Tổng sự nghiệp ({summary.seasonsCount} mùa)
                </td>
                <td className="px-3 py-3 text-right font-mono">
                  {summary.appearances}
                </td>
                <td className="px-3 py-3 text-right font-mono text-info">
                  {summary.goals}
                </td>
                <td className="px-3 py-3 text-right font-mono text-gold">
                  {summary.assists}
                </td>
                <td className="px-3 py-3 text-right font-mono text-accent">
                  {summary.gaPerMatch.toFixed(2)}
                </td>
                <td className="px-3 py-3 text-right font-mono">
                  {summary.avgRating > 0 ? summary.avgRating.toFixed(2) : '—'}
                </td>
                <td className="px-3 py-3 text-right font-mono text-accent">
                  Đỉnh {summary.peakOvr}
                </td>
                <td colSpan={2} className="px-3 py-3 text-xs text-ink-secondary">
                  Tổng {summary.totalGA} G+A ({summary.goalsPerMatch.toFixed(2)}{' '}
                  bàn/trận)
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {/* Season Modal */}
      <Modal
        open={seasonModalOpen && Boolean(seasonForm)}
        onClose={() => setSeasonModalOpen(false)}
        title="Thông tin Mùa giải (BAL)"
        subtitle="Nếu mùa giải đã có danh sách giải đấu chi tiết bên trong, tổng trận/bàn/kiến tạo sẽ tự động cộng dồn."
        footer={
          <>
            <button
              type="button"
              onClick={() => setSeasonModalOpen(false)}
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
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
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
              <div className="rounded-lg border border-accent/30 bg-accent-soft px-3.5 py-2.5 text-xs text-accent">
                Mùa giải này đang có {seasonForm.competitions.length} giải đấu chi tiết. Các chỉ số Trận / Bàn / Kiến tạo / Điểm TB đang được tính tự động từ bảng giải đấu con.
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
                    className="cv-input font-mono"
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
                    className="cv-input font-mono"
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
                    className="cv-input font-mono"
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
                    className="cv-input font-mono"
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
            onSubmit={handleSaveComp}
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
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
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
    </section>
  );
}
