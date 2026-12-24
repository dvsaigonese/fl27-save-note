import { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Edit2,
  FolderArchive,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useAllGameVersions, useCareerStore } from '../../store';
import type { CareerSave, GameMode, SaveStatus } from '../../types';
import { Badge } from '../common/Badge';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCreateSave: () => void;
  onEditSave: (save: CareerSave) => void;
  onOpenSync: () => void;
}

const MODE_META: Record<
  GameMode,
  { label: string; icon: typeof User; tone: 'accent' | 'info' | 'purple' }
> = {
  BAL: { label: 'BAL', icon: User, tone: 'accent' },
  MANAGER: { label: 'Manager', icon: Briefcase, tone: 'info' },
  CUSTOM: { label: 'Custom', icon: Sparkles, tone: 'purple' },
};

const STATUS_DOT: Record<SaveStatus, { label: string; dotClass: string }> = {
  active: { label: 'Đang chơi', dotClass: 'bg-accent' },
  paused: { label: 'Tạm dừng', dotClass: 'bg-gold' },
  completed: { label: 'Hoàn thành', dotClass: 'bg-info' },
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
    const modeInfo = MODE_META[save.mode];
    const statusInfo = STATUS_DOT[save.status];
    const ModeIcon = modeInfo.icon;

    return (
      <div
        key={save.id}
        className={`group relative rounded-lg border transition-all ${
          isActive
            ? 'border-accent/50 bg-elevated shadow-sm'
            : 'border-transparent bg-transparent hover:border-line hover:bg-elevated/60'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setActiveSave(save.id);
            onCloseMobile();
          }}
          className="flex w-full flex-col gap-1.5 p-2.5 text-left"
        >
          <div className="flex items-start justify-between gap-2 pr-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${statusInfo.dotClass}`}
                title={statusInfo.label}
              />
              <span className="truncate text-sm font-semibold text-ink">
                {save.name}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral" className="px-2 py-0 text-[10px] font-mono">
              {save.gameVersion}
            </Badge>
            <Badge tone={modeInfo.tone} className="px-2 py-0 text-[10px]">
              <ModeIcon className="h-2.5 w-2.5" />
              {modeInfo.label}
            </Badge>
            {save.trophies.length > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-gold">
                <Trophy className="h-3 w-3" />
                {save.trophies.length}
              </span>
            )}
          </div>

          {save.currentSeasonLabel && (
            <p className="truncate text-[11px] text-ink-muted">
              {save.currentSeasonLabel}
            </p>
          )}
        </button>

        {/* Quick actions on hover / active */}
        <div
          className={`flex items-center justify-end gap-0.5 border-t border-line/60 px-2 py-1 ${
            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          } transition-opacity`}
        >
          <button
            type="button"
            onClick={() => onEditSave(save)}
            title="Sửa thông tin save"
            className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => duplicateSave(save.id)}
            title="Nhân bản save"
            className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleArchiveSave(save.id)}
            title={save.archived ? 'Bỏ lưu trữ' : 'Lưu trữ (Archive)'}
            className="rounded p-1 text-ink-muted hover:bg-hover hover:text-gold"
          >
            {save.archived ? (
              <ArchiveRestore className="h-3.5 w-3.5" />
            ) : (
              <Archive className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleDelete(save)}
            title="Xóa save"
            className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const sidebarBody = (
    <aside className="flex h-full w-72 flex-col border-r border-line bg-sidebar">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-line px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent ring-1 ring-accent/30">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-base font-bold tracking-tight text-ink">
              Career Vault
            </h1>
            <p className="text-[11px] text-ink-muted">
              Multi-Save Football Archive
            </p>
          </div>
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
      <div className="space-y-2.5 border-b border-line p-3">
        <button
          type="button"
          onClick={() => {
            onCreateSave();
            onCloseMobile();
          }}
          className="cv-btn cv-btn-primary w-full justify-center"
        >
          <Plus className="h-4 w-4" />
          Tạo Save Mới
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm save, CLB, phiên bản..."
            className="cv-input pl-8 py-1.5 text-xs"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setVersionFilter('ALL')}
            className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              versionFilter === 'ALL'
                ? 'bg-elevated text-ink ring-1 ring-line-strong'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Tất cả ({saves.length})
          </button>
          {allVersions.map((ver) => {
            const count = saves.filter((s) => s.gameVersion === ver).length;
            if (count === 0 && versionFilter !== ver) return null;
            return (
              <button
                key={ver}
                type="button"
                onClick={() => setVersionFilter(ver)}
                className={`shrink-0 rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                  versionFilter === ver
                    ? 'bg-accent-soft text-accent ring-1 ring-accent/35'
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
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        <div className="flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <span>Saves ({activeSaves.length})</span>
        </div>

        {activeSaves.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs text-ink-muted">
            Không có save phù hợp bộ lọc.
          </p>
        ) : (
          <div className="space-y-1.5">{activeSaves.map(renderSaveRow)}</div>
        )}

        {/* Archived Section */}
        {archivedSaves.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="flex w-full items-center justify-between rounded-md px-1.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-elevated/60 hover:text-ink"
            >
              <span className="flex items-center gap-1.5">
                <FolderArchive className="h-3.5 w-3.5 text-gold" />
                Đã lưu trữ ({archivedSaves.length})
              </span>
              {showArchived ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>

            {showArchived && (
              <div className="mt-1.5 space-y-1.5 opacity-85">
                {archivedSaves.map(renderSaveRow)}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Sync */}
      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={() => {
            onOpenSync();
            onCloseMobile();
          }}
          className="cv-btn cv-btn-secondary w-full justify-center text-xs"
        >
          <Database className="h-3.5 w-3.5 text-accent" />
          Backup & Đồng bộ JSON
        </button>
        <p className="mt-2 text-center text-[10px] text-ink-muted">
          Tự động lưu vào trình duyệt (localStorage)
        </p>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden h-full shrink-0 lg:block">{sidebarBody}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/65 backdrop-blur-xs lg:hidden"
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
