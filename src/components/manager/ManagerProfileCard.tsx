import { useEffect, useState } from 'react';
import { Briefcase, Compass, Edit3, Globe, Shield } from 'lucide-react';
import { useCareerStore } from '../../store';
import type { CareerSave, ManagerProfile } from '../../types';
import { Badge } from '../common/Badge';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';

interface ManagerProfileCardProps {
  save: CareerSave;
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

export function ManagerProfileCard({ save }: ManagerProfileCardProps) {
  const updateManagerProfile = useCareerStore((s) => s.updateManagerProfile);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ManagerProfile>(save.managerProfile);

  useEffect(() => {
    if (editing) setForm(save.managerProfile);
  }, [editing, save.managerProfile]);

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
      <section className="cv-card p-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-line-strong bg-elevated">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-elevated to-sidebar text-info">
                  <Briefcase className="h-8 w-8" />
                  <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    Manager
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {profile.name}
                </h3>
                <Badge tone="info" className="font-mono font-bold">
                  {profile.primaryFormation}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <Shield className="h-3.5 w-3.5 text-info" />
                  {profile.currentClub || 'Chưa cập nhật CLB'}
                </span>
                {profile.nationality && (
                  <span className="inline-flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-ink-muted" />
                    {profile.nationality}
                  </span>
                )}
                {profile.tacticalStyle && (
                  <span className="inline-flex items-center gap-1">
                    <Compass className="h-3.5 w-3.5 text-ink-muted" />
                    {profile.tacticalStyle}
                  </span>
                )}
              </div>

              {profile.bio && (
                <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-line pt-4 md:flex-col md:items-end md:border-t-0 md:pt-0">
            <div className="rounded-xl border border-info/30 bg-info-soft px-4 py-2 text-center">
              <div className="font-mono text-[10px] uppercase tracking-widest text-info">
                Sơ đồ chủ đạo
              </div>
              <div className="font-display text-2xl font-bold text-info">
                {profile.primaryFormation}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Chỉnh sửa hồ sơ HLV
            </button>
          </div>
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
                  className={`rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                    form.primaryFormation === fmt
                      ? 'bg-info text-canvas font-bold'
                      : 'border border-line bg-elevated text-ink-secondary hover:text-ink'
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
