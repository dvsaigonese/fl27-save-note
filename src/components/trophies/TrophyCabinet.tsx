import { useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createId,
  getTrophyScope,
  groupTrophies,
  useAllTrophyPresets,
  useCareerStore,
  useCurrentSeasonContext,
} from '../../store';
import type {
  CareerSave,
  CareerScope,
  GroupedTrophy,
  TrophyAward,
  TrophyCategory,
  TrophyPreset,
} from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { ImageUploadField } from '../common/ImageUploadField';
import { Modal } from '../common/Modal';
import { SeasonCombobox } from '../common/SeasonCombobox';
import { TrophyLogo } from '../common/TrophyLogo';

interface TrophyCabinetProps {
  save: CareerSave;
}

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

  const seasonContext = useCurrentSeasonContext(save);

  // Add / Edit Award Modal State
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setModalOpen(false);
    setSelectedGroupKey(null);
  }, [save.id]);
  const [editingAwardId, setEditingAwardId] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'preset' | 'custom'>('preset');
  const [category, setCategory] = useState<TrophyCategory>('team');
  const [presetQuery, setPresetQuery] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('uel');
  const [customName, setCustomName] = useState('');
  const [customImageUrl, setCustomImageUrl] = useState<string | undefined>(
    undefined
  );
  const [saveAsPreset, setSaveAsPreset] = useState(true);
  const [seasonLabel, setSeasonLabel] = useState(seasonContext.seasonLabel);
  const [club, setClub] = useState(seasonContext.currentClub);
  const [trophyScope, setTrophyScope] = useState<'auto' | CareerScope>('auto');
  const [notes, setNotes] = useState('');

  const nationalTeamName = seasonContext.nationalTeam;

  const inferScopeForPreset = (preset?: TrophyPreset): CareerScope => {
    if (!preset) return 'club';
    return getTrophyScope(
      {
        id: 'tmp',
        presetId: preset.id,
        name: preset.name,
        category: preset.category,
        seasonLabel: '',
        club: '',
      },
      nationalTeamName
    );
  };

  const resolveAutoClub = (
    targetScope: 'auto' | CareerScope,
    targetSeasonLabel: string,
    presetOverride?: TrophyPreset
  ): string => {
    const clubForSeason =
      seasonContext.getClubForSeasonLabel(targetSeasonLabel) ||
      seasonContext.currentClub;

    if (targetScope === 'national') {
      return nationalTeamName || clubForSeason;
    }
    if (targetScope === 'club') {
      return clubForSeason;
    }

    // Auto-detect based on selected preset or custom name
    const activePreset =
      presetOverride ??
      (sourceMode === 'preset'
        ? allPresets.find((p) => p.id === selectedPresetId)
        : undefined);
    const detected = activePreset
      ? inferScopeForPreset(activePreset)
      : getTrophyScope(
          {
            id: 'tmp',
            name: customName,
            category,
            seasonLabel: targetSeasonLabel,
            club: '',
          },
          nationalTeamName
        );
    return detected === 'national'
      ? nationalTeamName || clubForSeason
      : clubForSeason;
  };

  const openAddModal = (
    cat: TrophyCategory = 'team',
    prefillGroup?: GroupedTrophy
  ) => {
    const initSeason = seasonContext.seasonLabel;
    setEditingAwardId(null);
    setCategory(cat);
    setPresetQuery('');
    setSeasonLabel(initSeason);
    setNotes('');

    let nextScope: 'auto' | CareerScope = 'auto';
    let nextClub = seasonContext.currentClub;

    if (prefillGroup) {
      const sampleAward = prefillGroup.awards[0];
      const prefillDetectedScope = sampleAward
        ? getTrophyScope(sampleAward, nationalTeamName)
        : 'club';
      if (prefillDetectedScope === 'national' && nationalTeamName) {
        nextScope = 'national';
        nextClub = nationalTeamName;
      }

      if (prefillGroup.presetId) {
        setSourceMode('preset');
        setSelectedPresetId(prefillGroup.presetId);
        setCustomImageUrl(undefined);
      } else {
        setSourceMode('custom');
        setCustomName(prefillGroup.name);
        setCustomImageUrl(prefillGroup.imageUrl);
        setSaveAsPreset(false);
      }
    } else {
      setSourceMode('preset');
      const firstPreset = allPresets.find((p) => p.category === cat);
      setSelectedPresetId(firstPreset?.id ?? 'ucl');
      setCustomName('');
      setCustomImageUrl(undefined);
      setSaveAsPreset(true);
      if (firstPreset && inferScopeForPreset(firstPreset) === 'national' && nationalTeamName) {
        nextClub = nationalTeamName;
      }
    }

    setTrophyScope(nextScope);
    setClub(nextClub);
    setModalOpen(true);
  };

  const openEditAward = (award: TrophyAward) => {
    setEditingAwardId(award.id);
    setCategory(award.category);
    setPresetQuery('');
    setSeasonLabel(award.seasonLabel);
    setClub(award.club);
    setTrophyScope(award.scope ?? 'auto');
    setNotes(award.notes ?? '');

    if (award.presetId && allPresets.some((p) => p.id === award.presetId)) {
      setSourceMode('preset');
      setSelectedPresetId(award.presetId);
      setCustomImageUrl(award.imageUrl);
    } else {
      setSourceMode('custom');
      setCustomName(award.name);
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
        scope: trophyScope === 'auto' ? undefined : trophyScope,
        seasonLabel: seasonLabel.trim() || 'Mùa giải',
        club: club.trim() || '—',
        notes: notes.trim() || undefined,
        imageUrl: customImageUrl || undefined,
      };
    } else {
      const nameClean = customName.trim();
      if (!nameClean) return;
      let presetId: string | undefined;
      if (saveAsPreset && !editingAwardId) {
        const created = addTrophyPreset({
          name: nameClean,
          category,
          icon: 'trophy',
          accent: 'gold',
          imageUrl: customImageUrl,
        });
        presetId = created.id;
      }
      award = {
        id: editingAwardId ?? createId('trp'),
        presetId,
        name: nameClean,
        category,
        scope: trophyScope === 'auto' ? undefined : trophyScope,
        seasonLabel: seasonLabel.trim() || 'Mùa giải',
        club: club.trim() || '—',
        notes: notes.trim() || undefined,
        imageUrl: customImageUrl,
      };
    }

    upsertTrophyAward(save.id, award);
    setModalOpen(false);
  };

  const teamTotal = grouped.team.reduce((sum, g) => sum + g.count, 0);
  const individualTotal = grouped.individual.reduce(
    (sum, g) => sum + g.count,
    0
  );

  const renderGallerySection = (
    groups: GroupedTrophy[],
    cat: TrophyCategory,
    kicker: string,
    title: string,
    totalCount: number
  ) => (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <span className="cv-kicker">{kicker}</span>
          <div className="mt-0.5 flex items-baseline gap-2.5">
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-ink">
              {title}
            </h3>
            <span className="cv-num font-mono text-sm font-semibold text-ink-muted">
              ({totalCount})
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openAddModal(cat)}
          className="cv-btn cv-btn-secondary text-xs"
        >
          <Plus className="h-3.5 w-3.5 text-accent" />
          Thêm {cat === 'team' ? 'Danh hiệu Tập thể' : 'Danh hiệu Cá nhân'}
        </button>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={
            <span className="font-display text-sm font-bold tracking-wider">
              {cat === 'team' ? 'CUP' : 'MVP'}
            </span>
          }
          title={
            cat === 'team'
              ? 'Chưa có danh hiệu tập thể'
              : 'Chưa có danh hiệu cá nhân'
          }
          description={
            cat === 'team'
              ? 'Chọn từ danh mục giải đấu có sẵn logo thật hoặc tự tải lên ảnh PNG riêng. Các danh hiệu trùng tên tự động cộng dồn ×1, ×2...'
              : "Ghi nhận Ballon d'Or, FIFA The Best, Chiếc giày Vàng, Vua phá lưới hoặc danh hiệu cá nhân tùy chỉnh."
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
        /* Swiss Clean Gallery Grid — inspired by clean partner logo showcase */
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {groups.map((group) => (
            <div
              key={group.groupKey}
              className="group relative flex flex-col justify-between rounded-md border border-line bg-surface transition-colors hover:border-line-strong"
            >
              <button
                type="button"
                onClick={() => setSelectedGroupKey(group.groupKey)}
                className="flex flex-1 flex-col items-center p-5 text-center"
              >
                {/* Count badge top-right */}
                <span className="cv-num absolute right-2.5 top-2.5 rounded-sm border border-line bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink">
                  ×{group.count}
                </span>

                {/* Real Competition / Trophy Logo */}
                <div className="my-2 flex h-24 w-24 items-center justify-center">
                  <TrophyLogo
                    presetId={group.presetId}
                    name={group.name}
                    imageUrl={group.imageUrl}
                    size="lg"
                    className="h-24 w-24 border-transparent"
                  />
                </div>

                {/* Minimal Name & Latest Season */}
                <h4 className="mt-3 line-clamp-2 font-display text-base font-bold uppercase leading-tight tracking-tight text-ink">
                  {group.name}
                </h4>

                <p className="mt-1 line-clamp-1 font-mono text-[11px] text-ink-muted">
                  {group.awards.map((a) => a.seasonLabel).join(' · ')}
                </p>
              </button>

              {/* Hover Popover Details */}
              <div className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-md border border-line-strong bg-surface p-3 text-left opacity-0 shadow-[var(--cv-shadow-popover)] transition-opacity group-hover:visible group-hover:opacity-100">
                <div className="mb-1.5 flex items-center justify-between border-b border-line pb-1.5 text-xs font-semibold text-ink">
                  <span className="truncate">{group.name}</span>
                  <span className="cv-num font-mono text-accent">
                    ×{group.count}
                  </span>
                </div>
                <ul className="space-y-1 text-[11px]">
                  {group.awards.map((aw) => (
                    <li
                      key={aw.id}
                      className="flex items-center justify-between gap-2"
                    >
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

              {/* Minimal Bottom Bar */}
              <div className="flex items-center justify-between border-t border-line px-3 py-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedGroupKey(group.groupKey)}
                  className="text-ink-secondary hover:text-ink"
                >
                  Chi tiết
                </button>
                <button
                  type="button"
                  onClick={() => openAddModal(group.category, group)}
                  className="font-mono font-semibold text-accent hover:underline"
                >
                  +1
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const filteredPresets = useMemo(() => {
    const q = presetQuery.trim().toLowerCase();
    return allPresets.filter((p) => {
      if (p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.shortName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allPresets, category, presetQuery]);

  return (
    <div className="space-y-8">
      {/* Swiss Editorial Trophy Cabinet Header */}
      <section className="cv-card grid grid-cols-1 divide-y divide-line sm:grid-cols-12 sm:divide-x sm:divide-y-0">
        <div className="flex flex-col justify-between gap-2 p-6 sm:col-span-8">
          <span className="cv-kicker">/ HONOURS & SILVERWARE · {save.gameVersion}</span>
          <h2 className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-ink">
            Phòng Truyền Thống
          </h2>
          <p className="text-xs text-ink-secondary">
            Logo giải đấu chính thức lưu cục bộ. Di chuột hoặc bấm vào từng danh hiệu để xem lịch sử mùa giải và CLB vô địch.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 bg-canvas/40 p-6 sm:col-span-4 sm:flex-col sm:items-end">
          <div className="text-left sm:text-right">
            <div className="cv-kicker">TỔNG DANH HIỆU</div>
            <div className="cv-num mt-1 font-display text-5xl font-extrabold leading-none text-ink">
              {save.trophies.length}
            </div>
            <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
              {teamTotal} TẬP THỂ · {individualTotal} CÁ NHÂN
            </div>
          </div>
          <button
            type="button"
            onClick={() => openAddModal('team')}
            className="cv-btn cv-btn-primary text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm danh hiệu
          </button>
        </div>
      </section>

      {renderGallerySection(
        grouped.team,
        'team',
        '/ 01 · TEAM HONOURS',
        'Danh hiệu Tập thể',
        teamTotal
      )}

      {renderGallerySection(
        grouped.individual,
        'individual',
        '/ 02 · INDIVIDUAL AWARDS',
        'Danh hiệu Cá nhân',
        individualTotal
      )}

      {/* Group Detail Modal */}
      <Modal
        open={Boolean(selectedGroup)}
        onClose={() => setSelectedGroupKey(null)}
        title={
          selectedGroup
            ? `${selectedGroup.name} (×${selectedGroup.count})`
            : ''
        }
        subtitle="Chi tiết từng lần đăng quang theo mùa giải và CLB."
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
          <div className="space-y-4">
            <div className="flex items-center gap-4 border-b border-line pb-4">
              <TrophyLogo
                presetId={selectedGroup.presetId}
                name={selectedGroup.name}
                imageUrl={selectedGroup.imageUrl}
                size="lg"
              />
              <div>
                <div className="cv-kicker">
                  {selectedGroup.category === 'team'
                    ? 'DANH HIỆU TẬP THỂ'
                    : 'DANH HIỆU CÁ NHÂN'}
                </div>
                <div className="font-display text-2xl font-bold uppercase text-ink">
                  {selectedGroup.name}
                </div>
                <div className="cv-num font-mono text-xs text-accent">
                  Đã giành được ×{selectedGroup.count} lần
                </div>
              </div>
            </div>

            <div className="divide-y divide-line rounded-md border border-line">
              {selectedGroup.awards.map((award) => (
                <div
                  key={award.id}
                  className="flex items-start justify-between gap-3 px-4 py-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral" className="font-mono">
                        {award.seasonLabel}
                      </Badge>
                      {getTrophyScope(award, nationalTeamName) === 'national' && (
                        <Badge tone="accent" className="font-mono text-[10px]">
                          ĐTQG
                        </Badge>
                      )}
                      <span className="text-sm font-semibold text-ink">
                        {award.club}
                      </span>
                    </div>
                    {award.notes && (
                      <p className="mt-1 text-xs text-ink-secondary">
                        {award.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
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
        subtitle="Chọn từ danh mục giải đấu có logo thật hoặc dán URL / tải lên ảnh PNG riêng."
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
              {editingAwardId ? 'Cập nhật' : 'Lưu vào Tủ cúp'}
            </button>
          </>
        }
      >
        <form id="trophy-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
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
                      if (first) {
                        setSelectedPresetId(first.id);
                        if (!editingAwardId && trophyScope === 'auto') {
                          setClub(resolveAutoClub('auto', seasonLabel, first));
                        }
                      }
                    }}
                    className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                      category === tab.id
                        ? 'border-ink bg-ink text-surface'
                        : 'border-line bg-surface text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Nguồn logo & tên
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSourceMode('preset')}
                  className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                    sourceMode === 'preset'
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-line bg-surface text-ink-secondary hover:text-ink'
                  }`}
                >
                  Danh mục có sẵn
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode('custom')}
                  className={`rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                    sourceMode === 'custom'
                      ? 'border-accent bg-accent text-accent-contrast'
                      : 'border-line bg-surface text-ink-secondary hover:text-ink'
                  }`}
                >
                  Tự nhập / Upload PNG
                </button>
              </div>
            </div>
          </div>

          {sourceMode === 'preset' ? (
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  className="cv-input py-1.5 pl-8 text-xs"
                  value={presetQuery}
                  onChange={(e) => setPresetQuery(e.target.value)}
                  placeholder="Tìm giải đấu: Europa League, Super Cup, Champions League, Serie A..."
                />
              </div>

              <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto rounded-sm border border-line bg-canvas p-2 sm:grid-cols-2">
                {filteredPresets.map((preset) => {
                  const active = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPresetId(preset.id);
                        if (!editingAwardId && trophyScope === 'auto') {
                          setClub(
                            resolveAutoClub('auto', seasonLabel, preset)
                          );
                        }
                      }}
                      className={`flex items-center gap-2.5 rounded-sm border px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-ink font-semibold'
                          : 'border-transparent bg-surface text-ink-secondary hover:border-line hover:text-ink'
                      }`}
                    >
                      <TrophyLogo
                        presetId={preset.id}
                        name={preset.name}
                        imageUrl={preset.imageUrl}
                        size="sm"
                      />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>

              <ImageUploadField
                label="Hoặc thay bằng ảnh PNG/URL tùy chọn (để trống nếu dùng logo chuẩn)"
                value={customImageUrl}
                onChange={setCustomImageUrl}
                maxDimension={256}
              />
            </div>
          ) : (
            <div className="space-y-3.5 rounded-sm border border-line bg-canvas/60 p-4">
              <div className="flex items-center gap-3">
                <TrophyLogo
                  name={customName || 'NEW'}
                  imageUrl={customImageUrl}
                  size="md"
                />
                <div className="flex-1">
                  <label className="mb-1 block text-xs font-medium text-ink-secondary">
                    Tên danh hiệu tùy chỉnh *
                  </label>
                  <input
                    type="text"
                    required
                    className="cv-input"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="VD: V.League 1, Carabao Cup, Supercoppa Italiana..."
                  />
                </div>
              </div>

              <ImageUploadField
                label="Logo giải đấu (dán URL PNG/SVG hoặc upload file PNG)"
                value={customImageUrl}
                onChange={setCustomImageUrl}
                maxDimension={256}
              />

              {!editingAwardId && (
                <label className="flex items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={saveAsPreset}
                    onChange={(e) => setSaveAsPreset(e.target.checked)}
                    className="accent-[var(--cv-accent)]"
                  />
                  Lưu vào danh mục riêng để chọn lại nhanh ở các mùa / save sau
                </label>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Mùa giải vô địch *
              </label>
              <SeasonCombobox
                value={seasonLabel}
                options={seasonContext.uniqueSeasonOptions}
                required
                ariaLabel="Mùa giải vô địch"
                placeholder={`VD: ${seasonContext.seasonLabel}`}
                onChange={(nextLabel, matched) => {
                  setSeasonLabel(nextLabel);
                  if (trophyScope !== 'national') {
                    const resolvedClub =
                      matched?.club ||
                      (matched
                        ? seasonContext.currentClub
                        : undefined);
                    if (resolvedClub) {
                      setClub(resolvedClub);
                    }
                  }
                }}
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
                placeholder={
                  trophyScope === 'national'
                    ? `VD: ${nationalTeamName || 'ĐT Việt Nam'}`
                    : `VD: ${seasonContext.currentClub || 'Hull City'}, ĐT Việt Nam...`
                }
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Phạm vi danh hiệu (CLB / ĐTQG)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'auto', label: 'Tự nhận diện' },
                  { id: 'club', label: 'Câu lạc bộ' },
                  { id: 'national', label: 'Đội tuyển QG' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTrophyScope(opt.id);
                    const nextClub = resolveAutoClub(opt.id, seasonLabel);
                    if (nextClub) {
                      setClub(nextClub);
                    }
                  }}
                  className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    trophyScope === opt.id
                      ? 'border-accent bg-accent-soft text-accent font-semibold'
                      : 'border-line bg-surface text-ink-secondary hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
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
