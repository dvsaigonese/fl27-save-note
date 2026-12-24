import { useMemo, useState } from 'react';
import {
  Award,
  Crown,
  Edit2,
  Flame,
  Globe,
  Medal,
  Plus,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  createId,
  groupTrophies,
  useAllTrophyPresets,
  useCareerStore,
} from '../../store';
import type {
  CareerSave,
  GroupedTrophy,
  TrophyAccent,
  TrophyAward,
  TrophyCategory,
  TrophyIconKey,
} from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';

interface TrophyCabinetProps {
  save: CareerSave;
}

const TROPHY_ICONS: Record<TrophyIconKey, typeof Trophy> = {
  trophy: Trophy,
  medal: Medal,
  crown: Crown,
  star: Star,
  award: Award,
  shield: Shield,
  flame: Flame,
  globe: Globe,
};

const ACCENT_STYLES: Record<
  TrophyAccent,
  { ring: string; bg: string; text: string; badge: string }
> = {
  gold: {
    ring: 'border-gold/35',
    bg: 'bg-gold-soft',
    text: 'text-gold',
    badge: 'bg-gold text-canvas',
  },
  silver: {
    ring: 'border-silver/35',
    bg: 'bg-silver-soft',
    text: 'text-silver',
    badge: 'bg-silver text-canvas',
  },
  emerald: {
    ring: 'border-accent/35',
    bg: 'bg-accent-soft',
    text: 'text-accent',
    badge: 'bg-accent text-accent-contrast',
  },
  blue: {
    ring: 'border-info/35',
    bg: 'bg-info-soft',
    text: 'text-info',
    badge: 'bg-info text-canvas',
  },
  purple: {
    ring: 'border-purple/35',
    bg: 'bg-purple-soft',
    text: 'text-purple',
    badge: 'bg-purple text-canvas',
  },
  crimson: {
    ring: 'border-danger/35',
    bg: 'bg-danger-soft',
    text: 'text-danger',
    badge: 'bg-danger text-white',
  },
};

const ACCENT_OPTIONS: Array<{ id: TrophyAccent; label: string }> = [
  { id: 'gold', label: 'Vàng Gold' },
  { id: 'silver', label: 'Bạc Silver' },
  { id: 'blue', label: 'Xanh UCL' },
  { id: 'emerald', label: 'Xanh Ngọc' },
  { id: 'purple', label: 'Tím Hoàng gia' },
  { id: 'crimson', label: 'Đỏ Đậm' },
];

export function TrophyCabinet({ save }: TrophyCabinetProps) {
  const allPresets = useAllTrophyPresets();
  const upsertTrophyAward = useCareerStore((s) => s.upsertTrophyAward);
  const deleteTrophyAward = useCareerStore((s) => s.deleteTrophyAward);
  const addTrophyPreset = useCareerStore((s) => s.addTrophyPreset);

  const grouped = useMemo(
    () => groupTrophies(save.trophies, allPresets),
    [save.trophies, allPresets]
  );

  const [selectedGroupKey, setSelectedGroupKey] = useState<string | null>(null);
  const selectedGroup = useMemo(() => {
    if (!selectedGroupKey) return null;
    return (
      [...grouped.team, ...grouped.individual].find(
        (g) => g.groupKey === selectedGroupKey
      ) ?? null
    );
  }, [grouped, selectedGroupKey]);

  // Add / Edit Award Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAwardId, setEditingAwardId] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'preset' | 'custom'>('preset');
  const [category, setCategory] = useState<TrophyCategory>('team');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('ucl');
  const [customName, setCustomName] = useState('');
  const [customIcon, setCustomIcon] = useState<TrophyIconKey>('trophy');
  const [customAccent, setCustomAccent] = useState<TrophyAccent>('gold');
  const [customImageUrl, setCustomImageUrl] = useState<string | undefined>(
    undefined
  );
  const [saveAsPreset, setSaveAsPreset] = useState(true);
  const [seasonLabel, setSeasonLabel] = useState(
    save.currentSeasonLabel || 'Mùa 3'
  );
  const [club, setClub] = useState(
    save.mode === 'MANAGER'
      ? save.managerProfile.currentClub
      : save.mode === 'CUSTOM'
        ? save.customProfile.clubOrTeam
        : save.playerProfile.currentClub
  );
  const [notes, setNotes] = useState('');

  const defaultClub =
    save.mode === 'MANAGER'
      ? save.managerProfile.currentClub
      : save.mode === 'CUSTOM'
        ? save.customProfile.clubOrTeam
        : save.playerProfile.currentClub;

  const openAddModal = (
    cat: TrophyCategory = 'team',
    prefillGroup?: GroupedTrophy
  ) => {
    setEditingAwardId(null);
    setCategory(cat);
    setSeasonLabel(save.currentSeasonLabel || 'Mùa 3');
    setClub(defaultClub || '');
    setNotes('');

    if (prefillGroup) {
      if (prefillGroup.presetId) {
        setSourceMode('preset');
        setSelectedPresetId(prefillGroup.presetId);
      } else {
        setSourceMode('custom');
        setCustomName(prefillGroup.name);
        setCustomIcon(prefillGroup.icon);
        setCustomAccent(prefillGroup.accent);
        setCustomImageUrl(prefillGroup.imageUrl);
        setSaveAsPreset(false);
      }
    } else {
      setSourceMode('preset');
      const firstPreset = allPresets.find((p) => p.category === cat);
      setSelectedPresetId(firstPreset?.id ?? 'ucl');
      setCustomName('');
      setCustomIcon(cat === 'team' ? 'trophy' : 'award');
      setCustomAccent('gold');
      setCustomImageUrl(undefined);
      setSaveAsPreset(true);
    }

    setModalOpen(true);
  };

  const openEditAward = (award: TrophyAward) => {
    setEditingAwardId(award.id);
    setCategory(award.category);
    setSeasonLabel(award.seasonLabel);
    setClub(award.club);
    setNotes(award.notes ?? '');

    if (award.presetId && allPresets.some((p) => p.id === award.presetId)) {
      setSourceMode('preset');
      setSelectedPresetId(award.presetId);
      setCustomImageUrl(award.imageUrl);
    } else {
      setSourceMode('custom');
      setCustomName(award.name);
      setCustomIcon(award.icon ?? 'trophy');
      setCustomAccent(award.accent ?? 'gold');
      setCustomImageUrl(award.imageUrl);
      setSaveAsPreset(false);
    }

    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let award: TrophyAward;

    if (sourceMode === 'preset') {
      const preset = allPresets.find((p) => p.id === selectedPresetId);
      if (!preset) return;
      award = {
        id: editingAwardId ?? createId('trp'),
        presetId: preset.id,
        name: preset.name,
        category: preset.category,
        seasonLabel: seasonLabel.trim() || 'Mùa giải',
        club: club.trim() || '—',
        notes: notes.trim() || undefined,
        icon: preset.icon,
        accent: preset.accent,
        imageUrl: customImageUrl || preset.imageUrl,
      };
    } else {
      const nameClean = customName.trim();
      if (!nameClean) return;
      let presetId: string | undefined;
      if (saveAsPreset && !editingAwardId) {
        const created = addTrophyPreset({
          name: nameClean,
          category,
          icon: customIcon,
          accent: customAccent,
          imageUrl: customImageUrl,
        });
        presetId = created.id;
      }
      award = {
        id: editingAwardId ?? createId('trp'),
        presetId,
        name: nameClean,
        category,
        seasonLabel: seasonLabel.trim() || 'Mùa giải',
        club: club.trim() || '—',
        notes: notes.trim() || undefined,
        icon: customIcon,
        accent: customAccent,
        imageUrl: customImageUrl,
      };
    }

    upsertTrophyAward(save.id, award);
    setModalOpen(false);
  };

  const renderTrophyGrid = (
    groups: GroupedTrophy[],
    cat: TrophyCategory,
    title: string,
    subtitle: string
  ) => {
    const totalCount = groups.reduce((acc, g) => acc + g.count, 0);

    return (
      <section className="cv-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                cat === 'team'
                  ? 'bg-gold-soft text-gold'
                  : 'bg-purple-soft text-purple'
              }`}
            >
              {cat === 'team' ? (
                <Trophy className="h-4 w-4" />
              ) : (
                <Crown className="h-4 w-4" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                  {title}
                </h3>
                <Badge tone={cat === 'team' ? 'gold' : 'purple'} className="font-mono">
                  {totalCount}
                </Badge>
              </div>
              <p className="text-xs text-ink-muted">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openAddModal(cat)}
            className="cv-btn cv-btn-secondary text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-gold" />
            Thêm {cat === 'team' ? 'Danh hiệu Tập thể' : 'Danh hiệu Cá nhân'}
          </button>
        </div>

        <div className="p-5">
          {groups.length === 0 ? (
            <EmptyState
              icon={
                cat === 'team' ? (
                  <Trophy className="h-5 w-5 text-gold" />
                ) : (
                  <Crown className="h-5 w-5 text-purple" />
                )
              }
              title={
                cat === 'team'
                  ? 'Chưa có danh hiệu tập thể nào'
                  : 'Chưa có danh hiệu cá nhân nào'
              }
              description={
                cat === 'team'
                  ? 'Thêm các chức vô địch VĐQG, Cúp QG, UCL, UEL, World Cup... Các cúp trùng tên sẽ tự động gom nhóm x1, x2, x3.'
                  : "Thêm Ballon d'Or, Chiếc giày vàng, Vua phá lưới, Cầu thủ/HLV xuất sắc nhất mùa..."
              }
              action={
                <button
                  type="button"
                  onClick={() => openAddModal(cat)}
                  className="cv-btn cv-btn-primary text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm danh hiệu đầu tiên
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {groups.map((group) => {
                const Icon = TROPHY_ICONS[group.icon] ?? Trophy;
                const style = ACCENT_STYLES[group.accent] ?? ACCENT_STYLES.gold;

                return (
                  <div
                    key={group.groupKey}
                    className={`group relative flex flex-col justify-between rounded-xl border bg-input/70 p-4 transition-all hover:-translate-y-0.5 hover:bg-elevated/70 ${style.ring}`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedGroupKey(group.groupKey)}
                      className="flex flex-col items-start gap-3 text-left"
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <div
                          className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border ${style.ring} ${style.bg} ${style.text}`}
                        >
                          {group.imageUrl ? (
                            <img
                              src={group.imageUrl}
                              alt={group.name}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <Icon className="h-6 w-6" />
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${style.badge}`}
                        >
                          x{group.count}
                        </span>
                      </div>

                      <div className="w-full">
                        <h4 className="font-display text-sm font-bold leading-snug text-ink">
                          {group.name}
                        </h4>
                        <div className="mt-1.5 space-y-0.5 text-[11px] text-ink-secondary">
                          {group.awards.slice(0, 2).map((aw) => (
                            <div key={aw.id} className="truncate">
                              <span className="font-mono text-ink-muted">
                                {aw.seasonLabel}
                              </span>{' '}
                              • {aw.club}
                            </div>
                          ))}
                          {group.awards.length > 2 && (
                            <div className="text-[11px] font-medium text-accent">
                              +{group.awards.length - 2} lần vô địch khác (bấm xem)
                            </div>
                          )}
                        </div>
                      </div>
                    </button>

                    {/* Hover Tooltip Popover Preview */}
                    <div className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-64 -translate-x-1/2 rounded-lg border border-line-strong bg-elevated p-3 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-ink">
                        <span className="truncate">{group.name}</span>
                        <span className={`font-mono ${style.text}`}>
                          x{group.count}
                        </span>
                      </div>
                      <ul className="space-y-1 text-[11px] text-ink-secondary">
                        {group.awards.map((aw) => (
                          <li key={aw.id} className="flex justify-between gap-2">
                            <span className="font-mono text-ink-muted">
                              {aw.seasonLabel}
                            </span>
                            <span className="truncate font-medium text-ink">
                              {aw.club}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-line/60 pt-2.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setSelectedGroupKey(group.groupKey)}
                        className="font-medium text-ink-secondary hover:text-ink"
                      >
                        Xem chi tiết ({group.count})
                      </button>
                      <button
                        type="button"
                        onClick={() => openAddModal(group.category, group)}
                        className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                      >
                        <Plus className="h-3 w-3" />
                        +1 lần nữa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  };

  const categoryPresets = allPresets.filter((p) => p.category === category);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="cv-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-soft text-gold ring-1 ring-gold/30">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Phòng Truyền Thống — {save.name}
            </h2>
            <p className="text-xs text-ink-secondary">
              Tổng cộng{' '}
              <span className="font-mono font-bold text-gold">
                {save.trophies.length}
              </span>{' '}
              danh hiệu ({grouped.team.reduce((a, g) => a + g.count, 0)} tập thể
              • {grouped.individual.reduce((a, g) => a + g.count, 0)} cá nhân).
              Di chuột hoặc bấm vào cúp để xem từng mùa giải đã đăng quang.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openAddModal('team')}
          className="cv-btn cv-btn-primary text-xs"
        >
          <Plus className="h-4 w-4" />
          Thêm Danh hiệu mới
        </button>
      </div>

      {renderTrophyGrid(
        grouped.team,
        'team',
        'Danh hiệu Tập thể',
        'Cúp Châu lục, VĐQG, Cúp Quốc gia và ĐTQG — tự động gom nhóm theo tên cúp'
      )}

      {renderTrophyGrid(
        grouped.individual,
        'individual',
        'Danh hiệu Cá nhân',
        "Ballon d'Or, Vua phá lưới, Chiếc giày Vàng, Cầu thủ / HLV xuất sắc nhất mùa..."
      )}

      {/* Group Detail Modal */}
      <Modal
        open={Boolean(selectedGroup)}
        onClose={() => setSelectedGroupKey(null)}
        title={
          selectedGroup
            ? `${selectedGroup.name} (x${selectedGroup.count})`
            : ''
        }
        subtitle="Danh sách chi tiết từng mùa giải và CLB đã đoạt danh hiệu này."
        footer={
          selectedGroup && (
            <>
              <button
                type="button"
                onClick={() => setSelectedGroupKey(null)}
                className="cv-btn cv-btn-ghost"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  const grp = selectedGroup;
                  setSelectedGroupKey(null);
                  openAddModal(grp.category, grp);
                }}
                className="cv-btn cv-btn-primary"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm lần vô địch mới
              </button>
            </>
          )
        }
      >
        {selectedGroup && (
          <div className="space-y-2.5">
            {selectedGroup.awards.map((award) => (
              <div
                key={award.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-line bg-input/70 p-3.5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="gold" className="font-mono">
                      {award.seasonLabel}
                    </Badge>
                    <span className="text-sm font-semibold text-ink">
                      {award.club}
                    </span>
                  </div>
                  {award.notes && (
                    <p className="mt-1.5 text-xs text-ink-secondary">
                      {award.notes}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGroupKey(null);
                      openEditAward(award);
                    }}
                    className="rounded p-1.5 text-ink-muted hover:bg-hover hover:text-ink"
                    title="Sửa"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Xóa danh hiệu "${award.name}" mùa ${award.seasonLabel}?`
                        )
                      ) {
                        deleteTrophyAward(save.id, award.id);
                      }
                    }}
                    className="rounded p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                    title="Xóa"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Add / Edit Trophy Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingAwardId
            ? 'Chỉnh sửa Danh hiệu'
            : 'Thêm Danh hiệu vào Phòng Truyền Thống'
        }
        subtitle="Chọn từ kho danh hiệu bóng đá phổ biến hoặc tự tạo cúp tùy chỉnh kèm ảnh PNG/URL."
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="trophy-form"
              className="cv-btn cv-btn-primary"
            >
              {editingAwardId ? 'Cập nhật danh hiệu' : 'Lưu vào Phòng Truyền Thống'}
            </button>
          </>
        }
      >
        <form id="trophy-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Category + Source Tabs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Khu vực danh hiệu
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'team', label: 'Tập thể' },
                    { id: 'individual', label: 'Cá nhân' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCategory(tab.id);
                      const first = allPresets.find(
                        (p) => p.category === tab.id
                      );
                      if (first) setSelectedPresetId(first.id);
                    }}
                    className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                      category === tab.id
                        ? 'border-gold bg-gold-soft text-gold'
                        : 'border-line bg-input text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Nguồn danh hiệu
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSourceMode('preset')}
                  className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                    sourceMode === 'preset'
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-input text-ink-secondary hover:text-ink'
                  }`}
                >
                  Kho có sẵn
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode('custom')}
                  className={`inline-flex items-center justify-center gap-1 rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                    sourceMode === 'custom'
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-line bg-input text-ink-secondary hover:text-ink'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Tùy chỉnh
                </button>
              </div>
            </div>
          </div>

          {sourceMode === 'preset' ? (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Chọn danh hiệu ({categoryPresets.length} mẫu)
              </label>
              <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto rounded-lg border border-line bg-input/60 p-2 sm:grid-cols-2">
                {categoryPresets.map((preset) => {
                  const Icon = TROPHY_ICONS[preset.icon] ?? Trophy;
                  const style =
                    ACCENT_STYLES[preset.accent] ?? ACCENT_STYLES.gold;
                  const active = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPresetId(preset.id)}
                      className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-ink font-semibold'
                          : 'border-transparent bg-surface/60 text-ink-secondary hover:border-line hover:text-ink'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${style.bg} ${style.text}`}
                      >
                        {preset.imageUrl ? (
                          <img
                            src={preset.imageUrl}
                            alt=""
                            className="h-5 w-5 object-contain"
                          />
                        ) : (
                          <Icon className="h-4 w-4" />
                        )}
                      </span>
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3">
                <ImageUploadField
                  label="Ảnh PNG/URL cúp tùy chọn (để trống nếu dùng icon mặc định)"
                  value={customImageUrl}
                  onChange={setCustomImageUrl}
                  maxDimension={240}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3.5 rounded-lg border border-line bg-input/50 p-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Tên danh hiệu tùy chỉnh *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="VD: Coppa Italia, Scudetto, Cầu thủ xuất sắc nhất tháng..."
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Biểu tượng (Icon)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(TROPHY_ICONS) as TrophyIconKey[]).map(
                      (key) => {
                        const Icon = TROPHY_ICONS[key];
                        const active = customIcon === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setCustomIcon(key)}
                            className={`rounded-md border p-2 transition-colors ${
                              active
                                ? 'border-accent bg-accent-soft text-accent'
                                : 'border-line bg-surface text-ink-secondary hover:text-ink'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Màu sắc nhấn
                  </label>
                  <select
                    className="cv-input"
                    value={customAccent}
                    onChange={(e) =>
                      setCustomAccent(e.target.value as TrophyAccent)
                    }
                  >
                    {ACCENT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <ImageUploadField
                label="Hoặc gắn ảnh PNG/URL riêng cho cúp"
                value={customImageUrl}
                onChange={setCustomImageUrl}
                maxDimension={240}
              />

              {!editingAwardId && (
                <label className="flex items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={saveAsPreset}
                    onChange={(e) => setSaveAsPreset(e.target.checked)}
                    className="accent-[var(--cv-accent)]"
                  />
                  Lưu vào bộ mẫu cá nhân để dùng lại cho các mùa / save sau
                </label>
              )}
            </div>
          )}

          {/* Award Instance Fields */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Mùa giải vô địch *
              </label>
              <input
                type="text"
                required
                className="cv-input"
                value={seasonLabel}
                onChange={(e) => setSeasonLabel(e.target.value)}
                placeholder="VD: Mùa 2 (2027/28)"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                CLB / Đội tuyển *
              </label>
              <input
                type="text"
                required
                className="cv-input"
                value={club}
                onChange={(e) => setClub(e.target.value)}
                placeholder="VD: AC Milan, ĐT Việt Nam..."
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Ghi chú kỷ niệm (tùy chọn)
            </label>
            <input
              type="text"
              className="cv-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="VD: Ghi bàn quyết định phút 88 trận chung kết!"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
