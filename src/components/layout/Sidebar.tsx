import { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Edit2,
  FolderArchive,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  getCurrentSeasonContext,
  useAllGameVersions,
  useCareerStore,
} from '../../store';
import type { CareerSave, GameMode, SaveStatus } from '../../types';
import { Badge } from '../common/Badge';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCreateSave: () => void;
  onEditSave: (save: CareerSave) => void;
  onOpenSync: () => void;
}

const MODE_LABEL: Record<GameMode, string> = {
  BAL: 'BAL',
  MANAGER: 'MANAGER',
  CUSTOM: 'CUSTOM',
};

const STATUS_DOT: Record<SaveStatus, { label: string; dotClass: string }> = {
  active: { label: 'Đang chơi', dotClass: 'bg-accent' },
  paused: { label: 'Tạm dừng', dotClass: 'bg-gold' },
  completed: { label: 'Hoàn thành', dotClass: 'bg-ink-muted' },
};

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  onCreateSave,
  onEditSave,
  onOpenSync,
}: SidebarProps) {
  const saves = useCareerStore((s) => s.workspace.saves);
  const activeSaveId = useCareerStore((s) => s.workspace.activeSaveId);
  const setActiveSave = useCareerStore((s) => s.setActiveSave);
  const duplicateSave = useCareerStore((s) => s.duplicateSave);
  const toggleArchiveSave = useCareerStore((s) => s.toggleArchiveSave);
  const deleteSave = useCareerStore((s) => s.deleteSave);
  const allVersions = useAllGameVersions();

  const [query, setQuery] = useState('');
  const [versionFilter, setVersionFilter] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState(false);

  const filteredSaves = useMemo(() => {
    const q = query.trim().toLowerCase();
    return saves.filter((save) => {
      if (versionFilter !== 'ALL' && save.gameVersion !== versionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        save.name.toLowerCase().includes(q) ||
        save.gameVersion.toLowerCase().includes(q) ||
        save.playerProfile.currentClub.toLowerCase().includes(q) ||
        save.managerProfile.currentClub.toLowerCase().includes(q)
      );
    });
  }, [saves, query, versionFilter]);

  const activeSaves = filteredSaves.filter((s) => !s.archived);
  const archivedSaves = filteredSaves.filter((s) => s.archived);

  const handleDelete = (save: CareerSave) => {
    if (
      window.confirm(
        `Xóa vĩnh viễn save "${save.name}"? Bạn có thể Export JSON trước nếu muốn giữ bản sao lưu.`
      )
    ) {
      deleteSave(save.id);
    }
  };

  const renderSaveRow = (save: CareerSave) => {
    const isActive = save.id === activeSaveId;
    const statusInfo = STATUS_DOT[save.status];
    const seasonCtx = getCurrentSeasonContext(save);
    const activeSeasonText = seasonCtx.hasSeasons
      ? seasonCtx.seasonLabel
      : save.currentSeasonLabel;

    return (
      <div
        key={save.id}
        className={`group relative border-l-2 transition-colors ${
          isActive
            ? 'border-l-accent bg-elevated/80'
            : 'border-l-transparent hover:bg-hover/70'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setActiveSave(save.id);
            onCloseMobile();
          }}
          className="flex w-full flex-col gap-1.5 px-3 py-2.5 text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusInfo.dotClass}`}
                title={statusInfo.label}
              />
              <span className="truncate text-[13px] font-semibold text-ink">
                {save.name}
              </span>
            </div>
            {save.trophies.length > 0 && (
              <span className="cv-num shrink-0 font-mono text-[11px] font-medium text-ink-secondary">
                {save.trophies.length} cúp
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pl-3.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              {save.gameVersion}
            </span>
            <span className="text-ink-muted">·</span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
              {MODE_LABEL[save.mode]}
            </span>
            {activeSeasonText && (
              <>
                <span className="text-ink-muted">·</span>
                <span className="truncate text-[11px] text-ink-muted">
                  {activeSeasonText}
                </span>
              </>
            )}
          </div>
        </button>

        {/* Subtle inline actions */}
        <div
          className={`flex items-center justify-end gap-0.5 px-2.5 pb-1.5 ${
            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          } transition-opacity`}
        >
          <button
            type="button"
            onClick={() => onEditSave(save)}
            title="Sửa thông tin save"
            className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
          >
            <Edit2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => duplicateSave(save.id)}
            title="Nhân bản save"
            className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
          >
            <Copy className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => toggleArchiveSave(save.id)}
            title={save.archived ? 'Bỏ lưu trữ' : 'Lưu trữ (Archive)'}
            className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
          >
            {save.archived ? (
              <ArchiveRestore className="h-3 w-3" />
            ) : (
              <Archive className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleDelete(save)}
            title="Xóa save"
            className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    );
  };

  const sidebarBody = (
    <aside className="flex h-full w-68 flex-col border-r border-line bg-sidebar">
      {/* Swiss Masthead */}
      <div className="flex items-center justify-between border-b border-line px-4 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 bg-accent" />
            <h1 className="font-display text-xl font-extrabold uppercase tracking-wider text-ink leading-none">
              Career Vault
            </h1>
          </div>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Football Career Archive
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="cv-btn cv-btn-ghost p-1.5 lg:hidden"
          aria-label="Đóng menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Create & Filter Controls */}
      <div className="space-y-2.5 border-b border-line p-3.5">
        <button
          type="button"
          onClick={() => {
            onCreateSave();
            onCloseMobile();
          }}
          className="cv-btn cv-btn-primary w-full justify-center"
        >
          <Plus className="h-3.5 w-3.5" />
          Tạo Save mới
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm save, CLB..."
            className="cv-input py-1.5 pl-8 text-xs"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setVersionFilter('ALL')}
            className={`shrink-0 rounded-sm px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
              versionFilter === 'ALL'
                ? 'bg-ink text-surface'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            ALL ({saves.length})
          </button>
          {allVersions.map((ver) => {
            const count = saves.filter((s) => s.gameVersion === ver).length;
            if (count === 0 && versionFilter !== ver) return null;
            return (
              <button
                key={ver}
                type="button"
                onClick={() => setVersionFilter(ver)}
                className={`shrink-0 rounded-sm px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                  versionFilter === ver
                    ? 'bg-accent text-accent-contrast'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {ver} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Save List */}
      <div className="flex-1 overflow-y-auto py-2">
        <div className="flex items-center justify-between px-4 py-1.5">
          <span className="cv-kicker">/ SAVES ({activeSaves.length})</span>
        </div>

        {activeSaves.length === 0 ? (
          <p className="mx-3.5 rounded-sm border border-dashed border-line px-3 py-4 text-center text-xs text-ink-muted">
            Không có save phù hợp.
          </p>
        ) : (
          <div className="divide-y divide-line/60">
            {activeSaves.map(renderSaveRow)}
          </div>
        )}

        {archivedSaves.length > 0 && (
          <div className="mt-3 border-t border-line pt-2">
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
            >
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider">
                <FolderArchive className="h-3.5 w-3.5 text-ink-muted" />
                Lưu trữ ({archivedSaves.length})
              </span>
              {showArchived ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>

            {showArchived && (
              <div className="divide-y divide-line/60 opacity-80">
                {archivedSaves.map(renderSaveRow)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Sync */}
      <div className="border-t border-line p-3.5">
        <button
          type="button"
          onClick={() => {
            onOpenSync();
            onCloseMobile();
          }}
          className="cv-btn cv-btn-secondary w-full justify-center text-xs"
        >
          <Database className="h-3.5 w-3.5 text-accent" />
          Export / Import JSON
        </button>
        <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-ink-muted">
          <span>AUTO-SAVE</span>
          <Badge tone="neutral" className="px-1.5 py-0 text-[9px]">
            LOCALSTORAGE
          </Badge>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden h-full shrink-0 lg:block">{sidebarBody}</div>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/50 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          {sidebarBody}
        </div>
      )}
    </>
  );
}
