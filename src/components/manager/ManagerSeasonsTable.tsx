import { useState } from 'react';
import { Calendar, Edit2, Plus, Trash2, Trophy } from 'lucide-react';
import {
  computeManagerSeasonDerived,
  createId,
  useCareerStore,
} from '../../store';
import type {
  CareerSave,
  ManagerCareerSummary,
  ManagerSeasonRecord,
} from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';

interface ManagerSeasonsTableProps {
  save: CareerSave;
  summary: ManagerCareerSummary;
}

export function ManagerSeasonsTable({
  save,
  summary,
}: ManagerSeasonsTableProps) {
  const upsertManagerSeason = useCareerStore((s) => s.upsertManagerSeason);
  const deleteManagerSeason = useCareerStore((s) => s.deleteManagerSeason);

  const [form, setForm] = useState<ManagerSeasonRecord | null>(null);

  const sortedSeasons = [...save.managerSeasons].sort(
    (a, b) => a.seasonNumber - b.seasonNumber
  );

  const openNew = () => {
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
    const played = wins + draws + losses;

    upsertManagerSeason(save.id, {
      ...form,
      seasonNumber: Number(form.seasonNumber) || 1,
      seasonLabel: form.seasonLabel.trim() || `Mùa ${form.seasonNumber}`,
      played,
      wins,
      draws,
      losses,
      goalsFor: Math.max(0, Number(form.goalsFor) || 0),
      goalsAgainst: Math.max(0, Number(form.goalsAgainst) || 0),
    });
    setForm(null);
  };

  return (
    <section className="cv-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-ink">
            <Calendar className="h-4 w-4 text-info" />
            Thành tích cầm quân từng mùa
          </h3>
          <p className="text-xs text-ink-muted">
            Lưu thứ hạng VĐQG, W/D/L, hiệu số, cúp, bản hợp đồng tiêu biểu & cầu thủ xuất sắc nhất mùa.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="cv-btn cv-btn-primary text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm mùa cầm quân
        </button>
      </div>

      {sortedSeasons.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<Trophy className="h-5 w-5" />}
            title="Chưa có dữ liệu mùa giải HLV"
            description="Thêm mùa giải đầu tiên để tự động tính tỷ lệ thắng, hiệu số bàn thắng bại và vẽ biểu đồ phong độ."
            action={
              <button
                type="button"
                onClick={openNew}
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
          <table className="w-full min-w-[920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-elevated/60 text-[11px] uppercase tracking-wider text-ink-muted">
                <th className="px-4 py-3 font-semibold">Mùa / CLB</th>
                <th className="px-3 py-3 font-semibold">VĐQG</th>
                <th className="px-3 py-3 text-right font-semibold">T / Th / H / B</th>
                <th className="px-3 py-3 text-right font-semibold">Tỷ lệ thắng</th>
                <th className="px-3 py-3 text-right font-semibold">BT / BB (HS)</th>
                <th className="px-3 py-3 font-semibold">Giải cúp</th>
                <th className="px-3 py-3 font-semibold">Điểm nhấn mùa</th>
                <th className="w-20 px-3 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sortedSeasons.map((season) => {
                const derived = computeManagerSeasonDerived(season);
                return (
                  <tr
                    key={season.id}
                    className="transition-colors hover:bg-elevated/40"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">
                        {season.seasonLabel}
                      </div>
                      <div className="text-[11px] text-ink-secondary">
                        {season.club}
                        {season.leagueName ? ` • ${season.leagueName}` : ''}
                      </div>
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
                      <span className="text-ink">{derived.played}</span>
                      <span className="text-ink-muted"> (</span>
                      <span className="text-accent">{season.wins}</span>
                      <span className="text-ink-muted">/</span>
                      <span className="text-gold">{season.draws}</span>
                      <span className="text-ink-muted">/</span>
                      <span className="text-danger">{season.losses}</span>
                      <span className="text-ink-muted">)</span>
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-accent">
                      {derived.winRate.toFixed(1)}%
                    </td>
                    <td className="px-3 py-3 text-right font-mono">
                      <span className="text-ink">
                        {season.goalsFor}:{season.goalsAgainst}
                      </span>{' '}
                      <span
                        className={
                          derived.goalDiff >= 0 ? 'text-info' : 'text-danger'
                        }
                      >
                        ({derived.goalDiff >= 0 ? '+' : ''}
                        {derived.goalDiff})
                      </span>
                    </td>
                    <td className="max-w-[180px] px-3 py-3 text-ink-secondary">
                      {season.cupResults || '—'}
                    </td>
                    <td className="max-w-[240px] space-y-0.5 px-3 py-3 text-[11px] text-ink-secondary">
                      {season.keySigning && (
                        <div>
                          <span className="text-ink-muted">Hợp đồng: </span>
                          <span className="text-ink">{season.keySigning}</span>
                        </div>
                      )}
                      {season.playerOfTheSeason && (
                        <div>
                          <span className="text-ink-muted">POTS: </span>
                          <span className="text-gold">
                            {season.playerOfTheSeason}
                          </span>
                        </div>
                      )}
                      {season.notes && (
                        <div className="truncate text-ink-muted" title={season.notes}>
                          {season.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setForm({ ...season })}
                          className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-ink"
                          title="Sửa mùa giải"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Xóa mùa "${season.seasonLabel}"?`
                              )
                            ) {
                              deleteManagerSeason(save.id, season.id);
                            }
                          }}
                          className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                          title="Xóa mùa giải"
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
              <tr className="border-t-2 border-line-strong bg-elevated/80 font-semibold text-ink">
                <td colSpan={2} className="px-4 py-3 font-display uppercase">
                  Tổng sự nghiệp HLV ({summary.seasonsCount} mùa)
                </td>
                <td className="px-3 py-3 text-right font-mono">
                  {summary.played} ({summary.wins}/{summary.draws}/
                  {summary.losses})
                </td>
                <td className="px-3 py-3 text-right font-mono text-accent">
                  {summary.winRate.toFixed(1)}%
                </td>
                <td className="px-3 py-3 text-right font-mono text-info">
                  {summary.goalsFor}:{summary.goalsAgainst} (
                  {summary.goalDiff >= 0 ? '+' : ''}
                  {summary.goalDiff})
                </td>
                <td colSpan={3} className="px-3 py-3 text-xs text-ink-secondary">
                  Trung bình {summary.pointsPerGame.toFixed(2)} điểm / trận
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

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
                  className="cv-input font-mono"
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
                  placeholder="VD: Serie A, Premier League"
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
                  placeholder="VD: 1st (Vô địch), 2nd, 4th"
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
                  className="cv-input font-mono"
                  value={form.wins}
                  onChange={(e) =>
                    setForm({ ...form, wins: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gold">
                  Hòa (D)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
                  value={form.losses}
                  onChange={(e) =>
                    setForm({ ...form, losses: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-info">
                  Bàn thắng (GF)
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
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
                placeholder="VD: Vô địch Cúp QG, Bán kết UCL"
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
                  placeholder="VD: Florian Wirtz (€85M)"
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
                  placeholder="VD: Rafael Leão (24G, 14A)"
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
    </section>
  );
}
