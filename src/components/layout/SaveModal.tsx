import { useEffect, useState } from 'react';
import { Briefcase, Sparkles, User } from 'lucide-react';
import {
  useAllGameVersions,
  useCareerStore,
} from '../../store';
import type { CareerSave, GameMode, SaveStatus } from '../../types';
import { Modal } from '../common/Modal';

interface SaveModalProps {
  open: boolean;
  onClose: () => void;
  editingSave?: CareerSave | null;
}

const MODE_OPTIONS: Array<{
  id: GameMode;
  title: string;
  desc: string;
  icon: typeof User;
}> = [
  {
    id: 'BAL',
    title: 'BAL (Cầu thủ)',
    desc: 'Hồ sơ cầu thủ, OVR, G/A từng giải đấu, chuyển nhượng & timeline.',
    icon: User,
  },
  {
    id: 'MANAGER',
    title: 'Master League / Manager',
    desc: 'Hồ sơ HLV, sơ đồ chiến thuật, W/D/L, hiệu số, cúp & chuyển nhượng.',
    icon: Briefcase,
  },
  {
    id: 'CUSTOM',
    title: 'Custom',
    desc: 'Chế độ tự do cho thử thách RTG, ĐTQG hoặc hành trình đặc biệt.',
    icon: Sparkles,
  },
];

const STATUS_OPTIONS: Array<{ id: SaveStatus; label: string }> = [
  { id: 'active', label: 'Đang chơi' },
  { id: 'paused', label: 'Tạm dừng' },
  { id: 'completed', label: 'Hoàn thành' },
];

export function SaveModal({ open, onClose, editingSave }: SaveModalProps) {
  const createSave = useCareerStore((s) => s.createSave);
  const updateSaveMeta = useCareerStore((s) => s.updateSaveMeta);
  const updatePlayerProfile = useCareerStore((s) => s.updatePlayerProfile);
  const allVersions = useAllGameVersions();

  const [name, setName] = useState('');
  const [gameVersion, setGameVersion] = useState('FL27');
  const [mode, setMode] = useState<GameMode>('BAL');
  const [status, setStatus] = useState<SaveStatus>('active');
  const [currentSeasonLabel, setCurrentSeasonLabel] = useState('Mùa 1');
  const [nationalTeam, setNationalTeam] = useState('Việt Nam');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingSave) {
      setName(editingSave.name);
      setGameVersion(editingSave.gameVersion);
      setMode(editingSave.mode);
      setStatus(editingSave.status);
      setCurrentSeasonLabel(editingSave.currentSeasonLabel ?? '');
      setNationalTeam(
        editingSave.playerProfile.nationalTeam ??
          editingSave.playerProfile.nationality ??
          ''
      );
      setDescription(editingSave.description ?? '');
    } else {
      setName('');
      setGameVersion('FL27');
      setMode('BAL');
      setStatus('active');
      setCurrentSeasonLabel('Mùa 1 (2026/27)');
      setNationalTeam('Việt Nam');
      setDescription('');
    }
  }, [open, editingSave]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || `${gameVersion.trim() || 'FL27'} — ${mode}`;
    const cleanVersion = gameVersion.trim() || 'FL27';
    const cleanNationalTeam = nationalTeam.trim();

    if (editingSave) {
      updateSaveMeta(editingSave.id, {
        name: cleanName,
        gameVersion: cleanVersion,
        mode,
        status,
        currentSeasonLabel: currentSeasonLabel.trim() || undefined,
        description: description.trim(),
      });
      if (mode === 'BAL') {
        updatePlayerProfile(editingSave.id, {
          nationalTeam: cleanNationalTeam,
        });
      }
    } else {
      createSave({
        name: cleanName,
        gameVersion: cleanVersion,
        mode,
        status,
        currentSeasonLabel: currentSeasonLabel.trim() || undefined,
        description: description.trim(),
        nationalTeam: mode === 'BAL' ? cleanNationalTeam : undefined,
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingSave ? 'Chỉnh sửa thông tin Save' : 'Tạo Save Sự nghiệp mới'}
      subtitle="Mỗi save lưu độc lập số liệu, phòng truyền thống và nhật ký riêng."
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="cv-btn cv-btn-ghost"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="save-meta-form"
            className="cv-btn cv-btn-primary"
          >
            {editingSave ? 'Lưu thay đổi' : 'Tạo Save'}
          </button>
        </>
      }
    >
      <form id="save-meta-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Tên Save Game *
            </label>
            <input
              type="text"
              required
              className="cv-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: FL27 — Become A Legend, FL28 — Master League Milan..."
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Phiên bản Game (Chọn nhanh hoặc tự gõ tag mới)
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {allVersions.map((ver) => {
                const selected = gameVersion === ver;
                return (
                  <button
                    key={ver}
                    type="button"
                    onClick={() => setGameVersion(ver)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-accent text-accent-contrast'
                        : 'border border-line bg-elevated text-ink-secondary hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {ver}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              className="cv-input"
              value={gameVersion}
              onChange={(e) => setGameVersion(e.target.value)}
              placeholder="Gõ phiên bản tùy chỉnh: FL28, PES 2021, EA FC 26, FM26..."
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-ink-secondary">
            Chế độ chơi (Giao diện tự thích ứng theo Mode)
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`flex flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition-all ${
                    selected
                      ? 'border-accent bg-accent-soft'
                      : 'border-line bg-input hover:border-line-strong'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`h-4 w-4 ${selected ? 'text-accent' : 'text-ink-secondary'}`}
                    />
                    <span className="text-xs font-semibold text-ink">
                      {opt.title}
                    </span>
                  </div>
                  <p className="text-[11px] leading-snug text-ink-secondary">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Trạng thái Save
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {STATUS_OPTIONS.map((opt) => {
                const selected = status === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id)}
                    className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-input text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Mốc mùa hiện tại (tùy chọn)
            </label>
            <input
              type="text"
              className="cv-input"
              value={currentSeasonLabel}
              onChange={(e) => setCurrentSeasonLabel(e.target.value)}
              placeholder="VD: Đầu Mùa 3 (2028/29)"
            />
          </div>
        </div>

        {mode === 'BAL' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Đội tuyển Quốc gia (ĐTQG)
            </label>
            <input
              type="text"
              className="cv-input"
              value={nationalTeam}
              onChange={(e) => setNationalTeam(e.target.value)}
              placeholder="VD: Việt Nam, Pháp, Brazil..."
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
            Mô tả ngắn / Bối cảnh cốt truyện
          </label>
          <textarea
            rows={2}
            className="cv-input resize-y"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mục tiêu sự nghiệp, luật tự đặt ra, độ khó..."
          />
        </div>
      </form>
    </Modal>
  );
}
