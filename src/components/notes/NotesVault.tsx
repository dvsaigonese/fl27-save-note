import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FileText,
  Gamepad2,
  Pin,
  PinOff,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createId,
  useAllGameVersions,
  useCareerStore,
} from '../../store';
import type {
  CareerSave,
  GameVersionNote,
  NoteItem,
  NoteTag,
} from '../../types';
import { Badge, type BadgeTone } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { MarkdownEditor } from '../common/MarkdownEditor';

interface NotesVaultProps {
  save: CareerSave;
}

type NotesScope = 'save' | 'game';

const TAG_META: Record<NoteTag, { label: string; tone: BadgeTone }> = {
  story: { label: 'Nhật ký cốt truyện', tone: 'info' },
  transfer: { label: 'Chuyển nhượng', tone: 'purple' },
  checklist: { label: 'Checklist mùa', tone: 'accent' },
  tactics: { label: 'Chiến thuật', tone: 'silver' },
  mods: { label: 'Mod / Sider / Patch', tone: 'gold' },
  upgrade: { label: 'Kế hoạch nâng cấp', tone: 'accent' },
  general: { label: 'Ghi chú chung', tone: 'neutral' },
};

function isGameVersionNote(
  note: NoteItem | GameVersionNote
): note is GameVersionNote {
  return 'gameVersion' in note && typeof note.gameVersion === 'string';
}

export function NotesVault({ save }: NotesVaultProps) {
  const gameNotes = useCareerStore((s) => s.workspace.gameNotes);
  const upsertSaveNote = useCareerStore((s) => s.upsertSaveNote);
  const deleteSaveNote = useCareerStore((s) => s.deleteSaveNote);
  const upsertGameNote = useCareerStore((s) => s.upsertGameNote);
  const deleteGameNote = useCareerStore((s) => s.deleteGameNote);
  const allVersions = useAllGameVersions();

  const [scope, setScope] = useState<NotesScope>('save');
  const [gameVersionFilter, setGameVersionFilter] = useState<string>(
    save.gameVersion || 'ALL'
  );
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    save.notes[0]?.id ?? null
  );

  // Keep game version filter aligned when switching save
  useEffect(() => {
    setGameVersionFilter(save.gameVersion || 'ALL');
  }, [save.id, save.gameVersion]);

  const currentList: Array<NoteItem | GameVersionNote> = useMemo(() => {
    const q = search.trim().toLowerCase();
    const raw =
      scope === 'save'
        ? save.notes
        : gameNotes.filter(
            (n) =>
              gameVersionFilter === 'ALL' || n.gameVersion === gameVersionFilter
          );

    const filtered = raw.filter(
      (n) =>
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );

    return [...filtered].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [scope, save.notes, gameNotes, gameVersionFilter, search]);

  // Auto-select first note if current selection doesn't exist in scope
  useEffect(() => {
    if (!currentList.some((n) => n.id === selectedId)) {
      setSelectedId(currentList[0]?.id ?? null);
    }
  }, [currentList, selectedId]);

  const activeNote =
    currentList.find((n) => n.id === selectedId) ?? null;

  const handleCreateNote = () => {
    const now = new Date().toISOString();
    if (scope === 'save') {
      const note: NoteItem = {
        id: createId('note'),
        title: 'Ghi chú mới',
        tag: 'story',
        pinned: false,
        updatedAt: now,
        content: `## Ghi chú mới\n\n- [ ] Mục cần theo dõi...\n`,
      };
      upsertSaveNote(save.id, note);
      setSelectedId(note.id);
    } else {
      const targetVersion =
        gameVersionFilter !== 'ALL' ? gameVersionFilter : save.gameVersion;
      const note: GameVersionNote = {
        id: createId('gn'),
        gameVersion: targetVersion || 'FL27',
        title: `${targetVersion || 'FL27'} — Cấu hình & Ghi chú`,
        tag: 'mods',
        pinned: false,
        updatedAt: now,
        content: `## Kho cấu hình ${targetVersion || 'FL27'}\n\n### Danh sách Mod / Patch\n- \n\n### Phím tắt & Ghi chú lỗi\n- \n`,
      };
      upsertGameNote(note);
      setSelectedId(note.id);
    }
  };

  const updateActiveNote = (
    patch: Partial<NoteItem> & Partial<GameVersionNote>
  ) => {
    if (!activeNote) return;
    if (scope === 'save') {
      upsertSaveNote(save.id, { ...(activeNote as NoteItem), ...patch });
    } else {
      upsertGameNote({ ...(activeNote as GameVersionNote), ...patch });
    }
  };

  const handleDeleteActive = () => {
    if (!activeNote) return;
    if (!window.confirm(`Xóa ghi chú "${activeNote.title}"?`)) return;
    if (scope === 'save') {
      deleteSaveNote(save.id, activeNote.id);
    } else {
      deleteGameNote(activeNote.id);
    }
    setSelectedId(null);
  };

  return (
    <div className="space-y-4">
      {/* Scope Switcher Bar */}
      <div className="cv-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScope('save')}
            className={`cv-btn text-xs ${
              scope === 'save' ? 'cv-btn-primary' : 'cv-btn-secondary'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Ghi chú của Save này ({save.notes.length})
          </button>

          <button
            type="button"
            onClick={() => setScope('game')}
            className={`cv-btn text-xs ${
              scope === 'game' ? 'cv-btn-primary' : 'cv-btn-secondary'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Kho Ghi chú Phiên bản Game ({gameNotes.length})
          </button>
        </div>

        <button
          type="button"
          onClick={handleCreateNote}
          className="cv-btn cv-btn-primary text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          {scope === 'save'
            ? 'Thêm ghi chú Save'
            : 'Thêm ghi chú Phiên bản Game'}
        </button>
      </div>

      {/* Global Game Version Filter Pills */}
      {scope === 'game' && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface/60 px-4 py-2.5">
          <span className="mr-1 text-xs font-medium text-ink-secondary">
            Phiên bản Game:
          </span>
          <button
            type="button"
            onClick={() => setGameVersionFilter('ALL')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              gameVersionFilter === 'ALL'
                ? 'bg-accent text-accent-contrast'
                : 'bg-elevated text-ink-secondary hover:text-ink'
            }`}
          >
            Tất cả ({gameNotes.length})
          </button>
          {allVersions.map((ver) => {
            const count = gameNotes.filter((n) => n.gameVersion === ver).length;
            return (
              <button
                key={ver}
                type="button"
                onClick={() => setGameVersionFilter(ver)}
                className={`rounded-full px-3 py-1 font-mono text-xs font-medium transition-colors ${
                  gameVersionFilter === ver
                    ? 'bg-accent text-accent-contrast'
                    : 'bg-elevated text-ink-secondary hover:text-ink'
                }`}
              >
                {ver} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Main Split View */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Note List */}
        <div className="cv-card flex flex-col overflow-hidden lg:col-span-4 xl:col-span-3">
          <div className="border-b border-line p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                className="cv-input py-1.5 pl-8 text-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm ghi chú..."
              />
            </div>
          </div>

          <div className="max-h-[540px] flex-1 space-y-1.5 overflow-y-auto p-2.5">
            {currentList.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line px-3 py-6 text-center text-xs text-ink-muted">
                Chưa có ghi chú nào ở mục này.
              </p>
            ) : (
              currentList.map((note) => {
                const isSelected = note.id === activeNote?.id;
                const tagInfo = TAG_META[note.tag] ?? TAG_META.general;
                const gameVer = isGameVersionNote(note)
                  ? note.gameVersion
                  : undefined;

                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className={`flex w-full flex-col gap-1.5 rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-accent/50 bg-elevated'
                        : 'border-transparent hover:border-line hover:bg-elevated/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="line-clamp-2 text-xs font-semibold text-ink">
                        {note.title || 'Chưa đặt tiêu đề'}
                      </span>
                      {note.pinned && (
                        <Pin className="mt-0.5 h-3 w-3 shrink-0 text-gold" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      {gameVer && (
                        <Badge
                          tone="neutral"
                          className="px-1.5 py-0 font-mono text-[10px]"
                        >
                          {gameVer}
                        </Badge>
                      )}
                      <Badge
                        tone={tagInfo.tone}
                        className="px-1.5 py-0 text-[10px]"
                      >
                        {tagInfo.label}
                      </Badge>
                    </div>
                    <p className="line-clamp-2 text-[11px] text-ink-muted">
                      {note.content.replace(/[#*`\-[\]]/g, '').trim() ||
                        'Chưa có nội dung...'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Markdown Editor */}
        <div className="cv-card flex flex-col overflow-hidden p-4 lg:col-span-8 xl:col-span-9">
          {!activeNote ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title={
                scope === 'save'
                  ? 'Chưa chọn hoặc chưa có ghi chú Save'
                  : 'Chưa có ghi chú cho phiên bản game này'
              }
              description={
                scope === 'save'
                  ? 'Tạo nhật ký cốt truyện, lý do chuyển nhượng hoặc checklist cuối mùa trước khi bấm Next Season.'
                  : 'Lưu danh sách mod Sider, patch, phím tắt, lỗi hay gặp hoặc kế hoạch chuyển từ FL27 sang FL28.'
              }
              action={
                <button
                  type="button"
                  onClick={handleCreateNote}
                  className="cv-btn cv-btn-primary text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tạo ghi chú đầu tiên
                </button>
              }
            />
          ) : (
            <div className="space-y-3.5">
              {/* Note Metadata Toolbar */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => updateActiveNote({ title: e.target.value })}
                  placeholder="Tiêu đề ghi chú..."
                  className="cv-input font-display text-base font-bold"
                />

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {scope === 'game' && isGameVersionNote(activeNote) && (
                    <input
                      type="text"
                      value={activeNote.gameVersion}
                      onChange={(e) =>
                        updateActiveNote({ gameVersion: e.target.value })
                      }
                      placeholder="FL27"
                      className="cv-input w-24 py-1.5 font-mono text-xs"
                      title="Phiên bản game (FL27, FL28, PES 2017...)"
                    />
                  )}

                  <select
                    value={activeNote.tag}
                    onChange={(e) =>
                      updateActiveNote({ tag: e.target.value as NoteTag })
                    }
                    className="cv-input w-auto py-1.5 text-xs"
                  >
                    {(Object.keys(TAG_META) as NoteTag[]).map((tagKey) => (
                      <option key={tagKey} value={tagKey}>
                        {TAG_META[tagKey].label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      updateActiveNote({ pinned: !activeNote.pinned })
                    }
                    className={`cv-btn py-1.5 text-xs ${
                      activeNote.pinned
                        ? 'border border-gold/40 bg-gold-soft text-gold'
                        : 'cv-btn-secondary'
                    }`}
                    title={activeNote.pinned ? 'Bỏ ghim' : 'Ghim lên đầu'}
                  >
                    {activeNote.pinned ? (
                      <PinOff className="h-3.5 w-3.5" />
                    ) : (
                      <Pin className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteActive}
                    className="cv-btn cv-btn-danger py-1.5 text-xs"
                    title="Xóa ghi chú"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <MarkdownEditor
                value={activeNote.content}
                onChange={(content) => updateActiveNote({ content })}
                minHeightClass="min-h-[420px]"
              />

              <div className="flex items-center justify-between text-[11px] text-ink-muted">
                <span>
                  Hỗ trợ GitHub Flavored Markdown (bảng, code, checklist{' '}
                  <code className="font-mono">- [ ]</code>). Tự động lưu tức thì.
                </span>
                <span className="font-mono">
                  Cập nhật:{' '}
                  {new Date(activeNote.updatedAt).toLocaleString('vi-VN')}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
