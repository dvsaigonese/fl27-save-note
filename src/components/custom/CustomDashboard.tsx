import { useEffect, useState } from 'react';
import { Calendar, Edit2, Edit3, Plus, Sparkles, Trash2 } from 'lucide-react';
import { createId, useCareerStore } from '../../store';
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

  const openNewSeason = () => {
    const nextNum =
      save.customSeasons.reduce((max, s) => Math.max(max, s.seasonNumber), 0) +
      1;
    setSeasonForm({
      id: createId('cst_s'),
      seasonNumber: nextNum,
      seasonLabel: `Mùa ${nextNum}`,
      team: profile.clubOrTeam || '',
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
      {/* Custom Identity Card */}
      <section className="cv-card p-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-line-strong bg-elevated">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-purple">
                  <Sparkles className="h-8 w-8" />
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-bold text-ink">
                  {profile.title}
                </h3>
                {profile.clubOrTeam && (
                  <Badge tone="purple">{profile.clubOrTeam}</Badge>
                )}
              </div>
              {profile.subtitle && (
                <p className="text-xs text-ink-secondary">{profile.subtitle}</p>
              )}
              {profile.bio && (
                <p className="max-w-2xl text-xs text-ink-muted">{profile.bio}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {profile.ratingValue && (
              <div className="rounded-xl border border-purple/30 bg-purple-soft px-4 py-2 text-center">
                <div className="text-[10px] uppercase tracking-wider text-purple">
                  {profile.ratingLabel || 'Mục tiêu'}
                </div>
                <div className="font-display text-lg font-bold text-purple">
                  {profile.ratingValue}
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setEditingProfile(true)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Sửa hồ sơ
            </button>
          </div>
        </div>
      </section>

      {/* Custom Seasons */}
      <section className="cv-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-ink">
              <Calendar className="h-4 w-4 text-purple" />
              Nhật ký thành tích theo mùa (Custom)
            </h3>
            <p className="text-xs text-ink-muted">
              Linh hoạt theo dõi mọi thể thức chơi (ĐTQG, thử thách học viện, Road to Glory...).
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
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-elevated/35"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">
                      {season.seasonLabel}
                    </span>
                    <Badge tone="neutral">{season.team || '—'}</Badge>
                    {season.summaryMetricValue && (
                      <Badge tone="purple">
                        {season.summaryMetricLabel}: {season.summaryMetricValue}
                      </Badge>
                    )}
                  </div>
                  {season.notes && (
                    <p className="text-xs text-ink-secondary">{season.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-ink-secondary">
                      {season.matches} trận
                    </span>
                    <span className="text-accent">
                      {season.highlightLabel}: {season.highlightNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSeasonForm({ ...season })}
                      className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-ink"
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

      {/* Edit Custom Profile Modal */}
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
                placeholder="VD: Mục tiêu / OVR / Thứ hạng FIFA"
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
                placeholder="VD: Top 10, Vô địch World Cup"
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

      {/* Edit Custom Season Modal */}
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
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Đội bóng / Bối cảnh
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
                  className="cv-input font-mono"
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
                  placeholder="VD: Vô địch, Thăng hạng..."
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
                  placeholder="VD: Bàn thắng, Trận thắng..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Số lượng
                </label>
                <input
                  type="number"
                  className="cv-input font-mono"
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
