import { useEffect, useState } from 'react';
import {
  Edit3,
  Footprints,
  Globe,
  Ruler,
  Shirt,
  Shield,
} from 'lucide-react';
import { useCareerStore } from '../../store';
import type { CareerSave, PlayerProfile, PreferredFoot } from '../../types';
import { Badge } from '../common/Badge';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';

interface PlayerProfileCardProps {
  save: CareerSave;
}

const FOOT_LABELS: Record<PreferredFoot, string> = {
  Right: 'Chân phải',
  Left: 'Chân trái',
  Both: 'Hai chân',
};

export function PlayerProfileCard({ save }: PlayerProfileCardProps) {
  const updatePlayerProfile = useCareerStore((s) => s.updatePlayerProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<PlayerProfile>(save.playerProfile);

  useEffect(() => {
    if (editing) {
      setForm(save.playerProfile);
    }
  }, [editing, save.playerProfile]);

  const profile = save.playerProfile;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlayerProfile(save.id, {
      ...form,
      name: form.name.trim() || 'Cầu thủ',
      currentOvr: Math.max(1, Math.min(99, Number(form.currentOvr) || 70)),
      heightCm: Math.max(140, Math.min(220, Number(form.heightCm) || 178)),
      shirtNumber: Math.max(1, Math.min(99, Number(form.shirtNumber) || 10)),
    });
    setEditing(false);
  };

  return (
    <>
      <section className="cv-card overflow-hidden p-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* Avatar / Jersey Badge */}
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-line-strong bg-elevated">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-elevated to-sidebar">
                  <span className="font-display text-3xl font-bold text-accent">
                    #{profile.shirtNumber}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                    {profile.position}
                  </span>
                </div>
              )}
            </div>

            {/* Identity & Attributes */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {profile.name}
                </h3>
                <Badge tone="accent" className="font-mono font-bold">
                  {profile.position}
                </Badge>
                {profile.secondaryPositions && (
                  <Badge tone="neutral" className="font-mono text-[11px]">
                    {profile.secondaryPositions}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <Shield className="h-3.5 w-3.5 text-accent" />
                  {profile.currentClub || 'Chưa cập nhật CLB'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Shirt className="h-3.5 w-3.5 text-ink-muted" />
                  Số áo #{profile.shirtNumber}
                </span>
                {profile.nationality && (
                  <span className="inline-flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-ink-muted" />
                    {profile.nationality}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Footprints className="h-3.5 w-3.5 text-ink-muted" />
                  {FOOT_LABELS[profile.preferredFoot]}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Ruler className="h-3.5 w-3.5 text-ink-muted" />
                  {profile.heightCm} cm
                </span>
              </div>

              {profile.bio && (
                <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {/* Right OVR & Edit */}
          <div className="flex items-center justify-between gap-4 border-t border-line pt-4 md:flex-col md:items-end md:border-t-0 md:pt-0">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center justify-center rounded-xl border border-accent/35 bg-accent-soft px-4 py-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
                  OVR
                </span>
                <span className="font-display text-3xl font-bold leading-none text-accent">
                  {profile.currentOvr}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditing(true)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Chỉnh sửa hồ sơ
            </button>
          </div>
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

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  OVR hiện tại
                </label>
                <input
                  type="number"
                  min={40}
                  max={99}
                  className="cv-input font-mono"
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
                  className="cv-input font-mono"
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
                className="cv-input font-mono"
                value={form.heightCm}
                onChange={(e) =>
                  setForm((f) => ({ ...f, heightCm: Number(e.target.value) }))
                }
              />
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
