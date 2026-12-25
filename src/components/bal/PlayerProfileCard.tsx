import { useEffect, useState } from 'react';
import { Edit3, Flag, Globe, Shield } from 'lucide-react';
import {
  getTrophyScope,
  useCareerStore,
  useCurrentSeasonContext,
} from '../../store';
import type {
  BalCareerSummary,
  CareerSave,
  CareerScopeFilter,
  PlayerProfile,
  PreferredFoot,
} from '../../types';
import { Badge } from '../common/Badge';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';
import { TrophyLogo } from '../common/TrophyLogo';

interface PlayerProfileCardProps {
  save: CareerSave;
  summary: BalCareerSummary;
  clubSummary: BalCareerSummary;
  nationalSummary: BalCareerSummary;
  scope: CareerScopeFilter;
  onChangeScope: (scope: CareerScopeFilter) => void;
  onGoToTrophies?: () => void;
}

const FOOT_LABELS: Record<PreferredFoot, string> = {
  Right: 'Chân phải',
  Left: 'Chân trái',
  Both: 'Hai chân',
};

const SCOPE_TABS: Array<{
  id: CareerScopeFilter;
  label: string;
  shortLabel: string;
  icon: typeof Globe;
}> = [
  {
    id: 'all',
    label: 'Tất cả (CLB + ĐTQG)',
    shortLabel: 'Tất cả',
    icon: Globe,
  },
  {
    id: 'club',
    label: 'Câu lạc bộ',
    shortLabel: 'CLB',
    icon: Shield,
  },
  {
    id: 'national',
    label: 'Đội tuyển QG',
    shortLabel: 'ĐTQG',
    icon: Flag,
  },
];

export function PlayerProfileCard({
  save,
  summary,
  clubSummary,
  nationalSummary,
  scope,
  onChangeScope,
  onGoToTrophies,
}: PlayerProfileCardProps) {
  const updatePlayerProfile = useCareerStore((s) => s.updatePlayerProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<PlayerProfile>(save.playerProfile);

  useEffect(() => {
    if (editing) {
      setForm(save.playerProfile);
    }
  }, [editing, save.playerProfile]);

  const seasonContext = useCurrentSeasonContext(save);
  const activeSeasonDisplay = seasonContext.hasSeasons
    ? seasonContext.seasonLabel
    : save.currentSeasonLabel;

  const profile = save.playerProfile;
  const nationalTeamDisplay =
    profile.nationalTeam?.trim() || profile.nationality?.trim() || '';

  const scopedTrophies =
    scope === 'all'
      ? save.trophies
      : save.trophies.filter(
          (tr) => getTrophyScope(tr, nationalTeamDisplay) === scope
        );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlayerProfile(save.id, {
      ...form,
      name: form.name.trim() || 'Cầu thủ',
      nationalTeam: form.nationalTeam?.trim() ?? '',
      currentOvr: Math.max(1, Math.min(99, Number(form.currentOvr) || 70)),
      heightCm: Math.max(140, Math.min(220, Number(form.heightCm) || 178)),
      shirtNumber: Math.max(1, Math.min(99, Number(form.shirtNumber) || 10)),
    });
    setEditing(false);
  };

  return (
    <>
      {/* Swiss Editorial Hero Grid */}
      <section className="cv-card overflow-hidden">
        {/* Upper Split Grid: Identity Left | Giant OVR Right */}
        <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-12 md:divide-x md:divide-y-0">
          {/* Left Identity Cell */}
          <div className="flex flex-col justify-between gap-5 p-6 md:col-span-8 lg:col-span-9">
            <div className="flex items-center justify-between gap-2">
              <span className="cv-kicker">
                / PLAYER DOSSIER · {save.gameVersion}
                {activeSeasonDisplay ? ` · ${activeSeasonDisplay}` : ''}
              </span>
              <Badge tone="accent" className="font-mono font-semibold">
                {profile.position}
                {profile.secondaryPositions
                  ? ` / ${profile.secondaryPositions}`
                  : ''}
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
                  {nationalTeamDisplay && (
                    <>
                      <span className="text-line-strong">|</span>
                      <span className="inline-flex items-center gap-1 font-medium text-accent">
                        <Flag className="h-3 w-3" />
                        ĐTQG {nationalTeamDisplay}
                      </span>
                    </>
                  )}
                  <span className="text-line-strong">|</span>
                  <span className="cv-num font-mono">#{profile.shirtNumber}</span>
                  {profile.nationality &&
                    profile.nationality.trim().toLowerCase() !==
                      nationalTeamDisplay.toLowerCase() && (
                      <>
                        <span className="text-line-strong">|</span>
                        <span>{profile.nationality}</span>
                      </>
                    )}
                  <span className="text-line-strong">|</span>
                  <span>{FOOT_LABELS[profile.preferredFoot]}</span>
                  <span className="text-line-strong">|</span>
                  <span className="cv-num font-mono">{profile.heightCm} cm</span>
                </div>
              </div>
            </div>

            {profile.bio && (
              <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
                {profile.bio}
              </p>
            )}
          </div>

          {/* Right Swiss Numeric Cell (OVR) */}
          <div className="flex flex-row items-center justify-between gap-4 bg-canvas/40 p-6 md:col-span-4 md:flex-col md:items-end md:justify-between lg:col-span-3">
            <span className="cv-kicker">OVERALL RATING</span>

            <div className="flex items-baseline gap-2 md:flex-col md:items-end md:gap-0">
              <span className="cv-num font-display text-6xl font-extrabold leading-none tracking-tight text-ink sm:text-7xl">
                {profile.currentOvr}
              </span>
              <span className="cv-num font-mono text-[11px] text-ink-muted">
                ĐỈNH CAO: {summary.peakOvr}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setEditing(true)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Sửa hồ sơ
            </button>
          </div>
        </div>

        {/* Scope Switcher Bar (Tất cả | Câu lạc bộ | Đội tuyển QG) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/60 px-5 py-2.5">
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-0.5"
            role="tablist"
            aria-label="Phạm vi thống kê"
          >
            {SCOPE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeScope(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? tab.id === 'national'
                        ? 'bg-accent text-accent-contrast'
                        : 'bg-ink text-surface'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="cv-num flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-muted">
            <span>
              CLB:{' '}
              <strong className="text-ink">{clubSummary.appearances}</strong>tr
              · <strong className="text-ink">{clubSummary.goals}</strong>B
            </span>
            <span className="text-line-strong">/</span>
            <span>
              ĐTQG:{' '}
              <strong className="text-accent">
                {nationalSummary.appearances}
              </strong>
              tr ·{' '}
              <strong className="text-accent">{nationalSummary.goals}</strong>B
            </span>
          </div>
        </div>

        {/* Lower Core KPI Strip (Swiss Hairline Columns) */}
        <div className="grid grid-cols-2 divide-x divide-y divide-line border-t border-line sm:grid-cols-5 sm:divide-y-0">
          <div className="px-5 py-4">
            <div className="cv-kicker">01 / TRẬN ĐẤU</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-ink">
              {summary.appearances}
            </div>
            <div className="mt-1 text-[11px] text-ink-muted">
              {summary.seasonsCount} mùa giải
              {scope === 'national' && nationalTeamDisplay
                ? ` · ${nationalTeamDisplay}`
                : ''}
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="cv-kicker">02 / BÀN THẮNG</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-ink">
              {summary.goals}
            </div>
            <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
              {summary.goalsPerMatch.toFixed(2)} bàn/trận
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="cv-kicker">03 / KIẾN TẠO</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-ink">
              {summary.assists}
            </div>
            <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
              {summary.totalGA} tổng G+A
            </div>
          </div>

          <div className="px-5 py-4">
            <div className="cv-kicker">04 / HIỆU SUẤT</div>
            <div className="cv-num mt-1.5 font-display text-3xl font-bold leading-none text-accent">
              {summary.gaPerMatch.toFixed(2)}
            </div>
            <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
              G+A/trận · TB{' '}
              {summary.avgRating > 0 ? summary.avgRating.toFixed(2) : '—'}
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
                {scopedTrophies.length}
              </span>
              {scopedTrophies.length > 0 && (
                <div className="flex items-center gap-1">
                  {scopedTrophies.slice(0, 3).map((tr) => (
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

      {/* Edit Player Modal */}
      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Chỉnh sửa Hồ sơ Cầu thủ (BAL)"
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
              form="player-profile-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu hồ sơ
            </button>
          </>
        }
      >
        <form
          id="player-profile-form"
          onSubmit={handleSave}
          className="space-y-4"
        >
          <ImageUploadField
            label="Ảnh đại diện cầu thủ (URL hoặc tải ảnh nén base64)"
            value={form.avatar}
            onChange={(avatar) => setForm((f) => ({ ...f, avatar }))}
          />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Tên cầu thủ *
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
                placeholder="VD: Việt Nam, Pháp, Brazil..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                CLB hiện tại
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
                Đội tuyển Quốc gia (ĐTQG)
              </label>
              <input
                type="text"
                className="cv-input"
                value={form.nationalTeam ?? ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, nationalTeam: e.target.value }))
                }
                placeholder="VD: Việt Nam, Anh, Tây Ban Nha..."
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  OVR hiện tại
                </label>
                <input
                  type="number"
                  min={40}
                  max={99}
                  className="cv-input cv-num font-mono"
                  value={form.currentOvr}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      currentOvr: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Số áo
                </label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  className="cv-input cv-num font-mono"
                  value={form.shirtNumber}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      shirtNumber: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Vị trí sở trường
              </label>
              <input
                type="text"
                className="cv-input font-mono uppercase"
                value={form.position}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    position: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="CF, RWF, AMF, CMF..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Vị trí phụ (tùy chọn)
              </label>
              <input
                type="text"
                className="cv-input"
                value={form.secondaryPositions ?? ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, secondaryPositions: e.target.value }))
                }
                placeholder="VD: SS, LWF, AMF"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Chân thuận
                </label>
                <select
                  className="cv-input"
                  value={form.preferredFoot}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      preferredFoot: e.target.value as PreferredFoot,
                    }))
                  }
                >
                  <option value="Right">Chân phải</option>
                  <option value="Left">Chân trái</option>
                  <option value="Both">Hai chân</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Chiều cao (cm)
                </label>
                <input
                  type="number"
                  min={140}
                  max={220}
                  className="cv-input cv-num font-mono"
                  value={form.heightCm}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, heightCm: Number(e.target.value) }))
                  }
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Tiểu sử / Phong cách thi đấu
            </label>
            <textarea
              rows={2}
              className="cv-input resize-y"
              value={form.bio ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Ghi chú phong cách chơi, điểm mạnh, vai trò trong đội..."
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
