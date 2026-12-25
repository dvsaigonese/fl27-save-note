import { useEffect, useState } from 'react';
import { Calendar, Edit2, Edit3, Plus, Sparkles, Trash2 } from 'lucide-react';
import { createId, useCareerStore, useCurrentSeasonContext } from '../../store';
import type {
  CareerSave,
  CustomProfile,
  CustomSeasonRecord,
} from '../../types';
import { TransfersTimeline } from '../bal/TransfersTimeline';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';

interface CustomDashboardProps {
  save: CareerSave;
}

export function CustomDashboard({ save }: CustomDashboardProps) {
  const updateCustomProfile = useCareerStore((s) => s.updateCustomProfile);
  const upsertCustomSeason = useCareerStore((s) => s.upsertCustomSeason);
  const deleteCustomSeason = useCareerStore((s) => s.deleteCustomSeason);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<CustomProfile>(
    save.customProfile
  );
  const [seasonForm, setSeasonForm] = useState<CustomSeasonRecord | null>(null);

  useEffect(() => {
    if (editingProfile) setProfileForm(save.customProfile);
  }, [editingProfile, save.customProfile]);

  const profile = save.customProfile;
  const sortedSeasons = [...save.customSeasons].sort(
    (a, b) => a.seasonNumber - b.seasonNumber
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomProfile(save.id, profileForm);
    setEditingProfile(false);
  };

  const seasonContext = useCurrentSeasonContext(save);

  const openNewSeason = () => {
    setSeasonForm({
      id: createId('cst_s'),
      seasonNumber: seasonContext.nextSeason.seasonNumber,
      seasonLabel: seasonContext.nextSeason.seasonLabel,
      team: seasonContext.nextSeason.club,
      summaryMetricLabel: 'Kết quả chính',
      summaryMetricValue: '',
      matches: 0,
      highlightNumber: 0,
      highlightLabel: 'Điểm nhấn',
      rating: 0,
      notes: '',
    });
  };

  const handleSaveSeason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seasonForm) return;
    upsertCustomSeason(save.id, {
      ...seasonForm,
      seasonNumber: Number(seasonForm.seasonNumber) || 1,
      matches: Math.max(0, Number(seasonForm.matches) || 0),
      highlightNumber: Number(seasonForm.highlightNumber) || 0,
      rating: seasonForm.rating ? Number(seasonForm.rating) : undefined,
    });
    setSeasonForm(null);
  };

  return (
    <div className="space-y-6">
      <section className="cv-card grid grid-cols-1 divide-y divide-line md:grid-cols-12 md:divide-x md:divide-y-0">
        <div className="flex flex-col justify-between gap-4 p-6 md:col-span-8">
          <span className="cv-kicker">/ CUSTOM CAREER · {save.gameVersion}</span>
          <div className="flex items-center gap-4">
            {profile.avatar && (
              <img
                src={profile.avatar}
                alt={profile.title}
                className="h-16 w-16 rounded-sm border border-line object-cover"
              />
            )}
            <div>
              <h2 className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-ink">
                {profile.title}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                {profile.clubOrTeam && (
                  <span className="font-semibold text-ink">
                    {profile.clubOrTeam}
                  </span>
                )}
                {profile.subtitle && <span>· {profile.subtitle}</span>}
              </div>
            </div>
          </div>
          {profile.bio && (
            <p className="text-xs text-ink-muted">{profile.bio}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 bg-canvas/40 p-6 md:col-span-4 md:flex-col md:items-end">
          <div className="text-left md:text-right">
            <div className="cv-kicker">
              {profile.ratingLabel || 'MỤC TIÊU'}
            </div>
            <div className="mt-1 font-display text-3xl font-bold uppercase text-ink">
              {profile.ratingValue || '—'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingProfile(true)}
            className="cv-btn cv-btn-secondary text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Sửa hồ sơ
          </button>
        </div>
      </section>

      <section className="cv-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <span className="cv-kicker">/ SEASON LOG</span>
            <h3 className="mt-0.5 flex items-center gap-2 font-display text-xl font-bold uppercase tracking-tight text-ink">
              <Calendar className="h-4 w-4 text-accent" />
              Nhật ký thành tích theo mùa
            </h3>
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

        {sortedSeasons.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<Sparkles className="h-5 w-5" />}
              title="Chưa có dữ liệu mùa giải"
              description="Thêm mùa giải tùy chỉnh để ghi lại hành trình theo cách riêng của bạn."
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
          <div className="divide-y divide-line">
            {sortedSeasons.map((season) => (
              <div
                key={season.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-hover/40"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">
                      {season.seasonLabel}
                    </span>
                    <Badge tone="neutral">{season.team || '—'}</Badge>
                    {season.summaryMetricValue && (
                      <Badge tone="accent">
                        {season.summaryMetricLabel}: {season.summaryMetricValue}
                      </Badge>
                    )}
                  </div>
                  {season.notes && (
                    <p className="text-xs text-ink-secondary">{season.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="cv-num flex items-center gap-3 font-mono text-xs">
                    <span className="text-ink-secondary">
                      {season.matches} trận
                    </span>
                    <span className="font-semibold text-accent">
                      {season.highlightLabel}: {season.highlightNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => setSeasonForm({ ...season })}
                      className="rounded p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomSeason(save.id, season.id)}
                      className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <TransfersTimeline save={save} showTransfers={false} />

      <Modal
        open={editingProfile}
        onClose={() => setEditingProfile(false)}
        title="Chỉnh sửa Hồ sơ Custom"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="custom-profile-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu hồ sơ
            </button>
          </>
        }
      >
        <form
          id="custom-profile-form"
          onSubmit={handleSaveProfile}
          className="space-y-4"
        >
          <ImageUploadField
            value={profileForm.avatar}
            onChange={(avatar) => setProfileForm((f) => ({ ...f, avatar }))}
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Tiêu đề chiến dịch *
              </label>
              <input
                type="text"
                required
                className="cv-input"
                value={profileForm.title}
                onChange={(e) =>
                  setProfileForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                CLB / Đội tuyển
              </label>
              <input
                type="text"
                className="cv-input"
                value={profileForm.clubOrTeam}
                onChange={(e) =>
                  setProfileForm((f) => ({ ...f, clubOrTeam: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Nhãn chỉ số nổi bật
              </label>
              <input
                type="text"
                className="cv-input"
                value={profileForm.ratingLabel ?? ''}
                onChange={(e) =>
                  setProfileForm((f) => ({ ...f, ratingLabel: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Giá trị nổi bật
              </label>
              <input
                type="text"
                className="cv-input"
                value={profileForm.ratingValue ?? ''}
                onChange={(e) =>
                  setProfileForm((f) => ({ ...f, ratingValue: e.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Mô tả / Luật chơi
            </label>
            <textarea
              rows={2}
              className="cv-input resize-y"
              value={profileForm.bio ?? ''}
              onChange={(e) =>
                setProfileForm((f) => ({ ...f, bio: e.target.value }))
              }
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(seasonForm)}
        onClose={() => setSeasonForm(null)}
        title="Chi tiết Mùa giải (Custom)"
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
              form="custom-season-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu mùa giải
            </button>
          </>
        }
      >
        {seasonForm && (
          <form
            id="custom-season-form"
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
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Đội bóng
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={seasonForm.team}
                  onChange={(e) =>
                    setSeasonForm({ ...seasonForm, team: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Số trận
                </label>
                <input
                  type="number"
                  min={0}
                  className="cv-input cv-num font-mono"
                  value={seasonForm.matches}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      matches: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Nhãn kết quả
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={seasonForm.summaryMetricLabel}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      summaryMetricLabel: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Giá trị kết quả
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={seasonForm.summaryMetricValue}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      summaryMetricValue: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Nhãn chỉ số nổi bật
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={seasonForm.highlightLabel}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      highlightLabel: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Số lượng
                </label>
                <input
                  type="number"
                  className="cv-input cv-num font-mono"
                  value={seasonForm.highlightNumber}
                  onChange={(e) =>
                    setSeasonForm({
                      ...seasonForm,
                      highlightNumber: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Ghi chú
              </label>
              <textarea
                rows={2}
                className="cv-input resize-y"
                value={seasonForm.notes ?? ''}
                onChange={(e) =>
                  setSeasonForm({ ...seasonForm, notes: e.target.value })
                }
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
