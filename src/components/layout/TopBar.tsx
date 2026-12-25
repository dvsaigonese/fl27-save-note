import {
  Database,
  Edit2,
  Menu,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import {
  useActiveSave,
  useCareerStore,
  useThemeStore,
} from '../../store';
import type { CareerSave, SaveStatus, WorkspaceSection } from '../../types';
import { Badge } from '../common/Badge';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onEditSave: (save: CareerSave) => void;
  onOpenSync: () => void;
}

const STATUS_LABELS: Record<SaveStatus, string> = {
  active: 'Đang chơi',
  paused: 'Tạm dừng',
  completed: 'Hoàn thành',
};

export function TopBar({
  onOpenMobileMenu,
  onEditSave,
  onOpenSync,
}: TopBarProps) {
  const activeSave = useActiveSave();
  const activeSection = useCareerStore((s) => s.activeSection);
  const setActiveSection = useCareerStore((s) => s.setActiveSection);
  const updateSaveMeta = useCareerStore((s) => s.updateSaveMeta);
  const openQuickLogModal = useCareerStore((s) => s.openQuickLogModal);
  const gameNotesCount = useCareerStore((s) => s.workspace.gameNotes.length);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  const modeLabel =
    activeSave?.mode === 'MANAGER'
      ? 'MANAGER'
      : activeSave?.mode === 'CUSTOM'
        ? 'CUSTOM'
        : 'BAL';

  const tabs: Array<{
    id: WorkspaceSection;
    index: string;
    label: string;
    count?: number;
  }> = [
    {
      id: 'career',
      index: '01',
      label:
        activeSave?.mode === 'MANAGER'
          ? 'Sự nghiệp HLV'
          : activeSave?.mode === 'CUSTOM'
            ? 'Tổng quan'
            : 'Dòng thời gian & Số liệu',
    },
    {
      id: 'trophies',
      index: '02',
      label: 'Phòng Truyền Thống',
      count: activeSave?.trophies.length ?? 0,
    },
    {
      id: 'notes',
      index: '03',
      label: 'Ghi chú & Kho Game',
      count: (activeSave?.notes.length ?? 0) + gameNotesCount,
    },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      {/* Top Meta Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="cv-btn cv-btn-secondary p-2 lg:hidden"
            aria-label="Mở danh sách Save"
          >
            <Menu className="h-4 w-4" />
          </button>

          {activeSave ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="truncate font-display text-lg font-bold uppercase tracking-wide text-ink sm:text-xl">
                {activeSave.name}
              </span>
              <Badge tone="neutral" className="font-mono">
                {activeSave.gameVersion}
              </Badge>
              <Badge tone={activeSave.status === 'active' ? 'accent' : 'neutral'} className="font-mono">
                {modeLabel}
              </Badge>
              {activeSave.archived && <Badge tone="gold">Lưu trữ</Badge>}
            </div>
          ) : (
            <span className="font-display text-lg font-bold uppercase tracking-wide text-ink">
              Career Vault
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeSave && activeSave.mode === 'BAL' && (
            <button
              type="button"
              onClick={() => openQuickLogModal()}
              className="cv-btn cv-btn-secondary py-1.5 text-xs"
              title="Cộng nhanh 1 trận vào mùa giải (Phím tắt: N)"
            >
              <Plus className="h-3.5 w-3.5 text-ink-secondary" />
              <span>Ghi trận</span>
              <kbd className="hidden rounded border border-line bg-canvas px-1 py-0.5 font-mono text-[10px] leading-none text-ink-muted sm:inline">
                N
              </kbd>
            </button>
          )}

          {activeSave && (
            <>
              <select
                aria-label="Trạng thái save"
                value={activeSave.status}
                onChange={(e) =>
                  updateSaveMeta(activeSave.id, {
                    status: e.target.value as SaveStatus,
                  })
                }
                className="cv-input w-auto py-1.5 text-xs font-medium"
              >
                {(['active', 'paused', 'completed'] as SaveStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  )
                )}
              </select>

              <button
                type="button"
                onClick={() => onEditSave(activeSave)}
                className="cv-btn cv-btn-secondary py-1.5 text-xs"
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sửa Save</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onOpenSync}
            className="cv-btn cv-btn-secondary py-1.5 text-xs"
            title="Backup & Đồng bộ JSON"
          >
            <Database className="h-3.5 w-3.5 text-accent" />
            <span className="hidden md:inline">Sync JSON</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="cv-btn cv-btn-secondary px-2.5 py-1.5 text-xs"
            title={
              theme === 'light'
                ? 'Chuyển sang Dark Mode'
                : 'Chuyển sang Light Mode'
            }
            aria-label="Chuyển đổi giao diện Sáng / Tối"
          >
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline font-mono text-[11px]">
              {theme === 'light' ? 'DARK' : 'LIGHT'}
            </span>
          </button>
        </div>
      </div>

      {/* Editorial Tab Rail */}
      {activeSave && (
        <nav className="flex items-center gap-6 overflow-x-auto border-t border-line px-4 sm:px-6 lg:px-8">
          {tabs.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`relative flex shrink-0 items-center gap-2 border-b-2 py-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-accent text-ink'
                    : 'border-transparent text-ink-secondary hover:text-ink'
                }`}
              >
                <span className="font-mono text-[10px] text-ink-muted">
                  {tab.index}
                </span>
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`cv-num rounded-sm px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? 'bg-accent-soft text-accent'
                        : 'bg-elevated text-ink-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
