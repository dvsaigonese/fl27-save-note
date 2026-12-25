import { useEffect, useState } from 'react';
import { Edit3 } from 'lucide-react';
import { useCareerStore, useCurrentSeasonContext } from '../../store';
import type {
  CareerSave,
  ManagerCareerSummary,
  ManagerProfile,
} from '../../types';
import { Badge } from '../common/Badge';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';
import { TrophyLogo } from '../common/TrophyLogo';

interface ManagerProfileCardProps {
  save: CareerSave;
  summary: ManagerCareerSummary;
  onGoToTrophies?: () => void;
}

const FORMATION_PRESETS = [
  '4-3-3',
  '4-2-3-1',
  '4-4-2',
  '3-5-2',
  '3-4-3',
  '4-1-4-1',
  '5-3-2',
];

export function ManagerProfileCard({
  save,
  summary,
  onGoToTrophies,
}: ManagerProfileCardProps) {
  const updateManagerProfile = useCareerStore((s) => s.updateManagerProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ManagerProfile>(save.managerProfile);

  useEffect(() => {
    if (editing) setForm(save.managerProfile);
  }, [editing, save.managerProfile]);

  const seasonContext = useCurrentSeasonContext(save);
  const activeSeasonDisplay = seasonContext.hasSeasons
    ? seasonContext.seasonLabel
    : save.currentSeasonLabel;

  const profile = save.managerProfile;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateManagerProfile(save.id, {
      ...form,
      name: form.name.trim() || 'HLV',
      primaryFormation: form.primaryFormation.trim() || '4-3-3',
    });
    setEditing(false);
  };

  return (
    <>
      <section className="cv-card overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="flex flex-col justify-between gap-5 p-6 md:col-span-8 lg:col-span-9">
            <div className="flex items-center justify-between gap-2">
              <span className="cv-kicker">
                / MANAGER DOSSIER · {save.gameVersion}
                {activeSeasonDisplay ? ` · ${activeSeasonDisplay}` : ''}
              </span>
              <Badge tone="accent" className="font-mono font-semibold">
                {profile.primaryFormation}
              </Badge>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {profile.avatar && (
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-sm border border-line bg-elevated">
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 space-y-2">
                <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-ink sm:text-5xl">
                  {profile.name}
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                  <span className="font-semibold text-ink">
                    {profile.currentClub || 'Chưa cập nhật CLB'}
                  </span>
                  {profile.nationality && (
                    <>
                      <span className="text-line-strong">|</span>
                      <span>{profile.nationality}</span>
                    </>
                  )}
                  {profile.tacticalStyle && (
                    <>
                      <span className="text-line-strong">|</span>
                      <span>{profile.tacticalStyle}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {profile.bio && (
              <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
                {profile.bio}
              </p>
            )}
          </div>

          <div className="flex flex-row items-center justify-between gap-4 bg-canvas/40 p-6 md:col-span-4 md:flex-col md:items-end md:justify-between lg:col-span-3">
            <span className="cv-kicker">WIN RATE</span>
            <div className="flex items-baseline gap-2 md:flex-col md:items-end md:gap-0">
              <span className="cv-num font-display text-6xl font-extrabold leading-none tracking-tight text-ink">
                {summary.winRate.toFixed(0)}%
              </span>
              <span className="cv-num font-mono text-[11px] text-ink-muted">
                SƠ ĐỒ: {profile.primaryFormation}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Sửa hồ sơ HLV
            </button>
          </div>
        </div>

        {/* Bottom KPI Strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-line border-t border-line sm:grid-cols-5 sm:divide-y-0">
          <div className="px-5 py-4">
            <div className="cv-kicker">01 / TRẬN ĐẤU</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-ink">
              {summary.played}
            </div>
            <div className="mt-1 text-[11px] text-ink-muted">
              {summary.seasonsCount} mùa cầm quân
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="cv-kicker">02 / THẮNG-HÒA-BẠI</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-ink">
              {summary.wins}-{summary.draws}-{summary.losses}
            </div>
            <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
              {summary.pointsPerGame.toFixed(2)} điểm/trận
            </div>
          </div>
          <div className="px-5 py-4">
            <div className="cv-kicker">03 / BÀN THẮNG : THUA</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-ink">
              {summary.goalsFor}:{summary.goalsAgainst}
            </div>
            <div className="mt-1 text-[11px] text-ink-muted">Tổng ghi/lọt lưới</div>
          </div>
          <div className="px-5 py-4">
            <div className="cv-kicker">04 / HIỆU SỐ</div>
            <div
              className={`cv-num mt-1.5 font-display text-3xl font-bold leading-none ${
                summary.goalDiff >= 0 ? 'text-accent' : 'text-danger'
              }`}
            >
              {summary.goalDiff >= 0 ? `+${summary.goalDiff}` : summary.goalDiff}
            </div>
            <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
              Tỷ lệ thắng {summary.winRate.toFixed(1)}%
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToTrophies}
            className="col-span-2 flex flex-col justify-between px-5 py-4 text-left transition-colors hover:bg-hover/60 sm:col-span-1"
          >
            <div className="cv-kicker">05 / DANH HIỆU</div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="cv-num font-display text-3xl font-bold leading-none text-ink">
                {save.trophies.length}
              </span>
              {save.trophies.length > 0 && (
                <div className="flex items-center gap-1">
                  {save.trophies.slice(0, 3).map((tr) => (
                    <TrophyLogo
                      key={tr.id}
                      presetId={tr.presetId}
                      name={tr.name}
                      imageUrl={tr.imageUrl}
                      size="xs"
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="mt-1 text-[11px] text-accent">
              Xem phòng truyền thống →
            </div>
          </button>
        </div>
      </section>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Chỉnh sửa Hồ sơ HLV (Master League / Manager)"
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="manager-profile-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu hồ sơ
            </button>
          </>
        }
      >
        <form
          id="manager-profile-form"
          onSubmit={handleSave}
          className="space-y-4"
        >
          <ImageUploadField
            label="Ảnh HLV / Logo CLB (URL hoặc tải lên)"
            value={form.avatar}
            onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
          />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Tên HLV *
              </label>
              <input
                type="text"
                required
                className="cv-input"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Quốc tịch
              </label>
              <input
                type="text"
                className="cv-input"
                value={form.nationality}
                onChange={(e) =>
                  setForm((f) => ({ ...f, nationality: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                CLB đang dẫn dắt
              </label>
              <input
                type="text"
                className="cv-input"
                value={form.currentClub}
                onChange={(e) =>
                  setForm((f) => ({ ...f, currentClub: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Triết lý / Lối chơi
              </label>
              <input
                type="text"
                className="cv-input"
                value={form.tacticalStyle ?? ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tacticalStyle: e.target.value }))
                }
                placeholder="VD: Gegenpress, Possession, Phản công nhanh..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Sơ đồ chiến thuật chủ đạo
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {FORMATION_PRESETS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() =>
                    setForm((f) => ({ ...f, primaryFormation: fmt }))
                  }
                  className={`rounded-sm border px-2.5 py-1 font-mono text-xs transition-colors ${
                    form.primaryFormation === fmt
                      ? 'border-accent bg-accent text-accent-contrast font-semibold'
                      : 'border-line bg-surface text-ink-secondary hover:text-ink'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="cv-input font-mono"
              value={form.primaryFormation}
              onChange={(e) =>
                setForm((f) => ({ ...f, primaryFormation: e.target.value }))
              }
              placeholder="Tự nhập sơ đồ (VD: 3-2-4-1)"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Ghi chú triết lý / Mục tiêu dự án
            </label>
            <textarea
              rows={2}
              className="cv-input resize-y"
              value={form.bio ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
