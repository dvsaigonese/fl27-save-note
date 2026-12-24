import {
  BookOpen,
  Briefcase,
  Database,
  Edit2,
  Menu,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import { useActiveSave, useCareerStore } from '../../store';
import type { CareerSave, SaveStatus, WorkspaceSection } from '../../types';
import { Badge } from '../common/Badge';

interface TopBarProps {
  onOpenMobileMenu: () => void;
  onEditSave: (save: CareerSave) => void;
  onOpenSync: () => void;
}

const STATUS_BADGE: Record<
  SaveStatus,
  { label: string; tone: 'accent' | 'gold' | 'info' }
> = {
  active: { label: 'Đang chơi', tone: 'accent' },
  paused: { label: 'Tạm dừng', tone: 'gold' },
  completed: { label: 'Hoàn thành', tone: 'info' },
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
  const gameNotesCount = useCareerStore((s) => s.workspace.gameNotes.length);

  const ModeIcon =
    activeSave?.mode === 'MANAGER'
      ? Briefcase
      : activeSave?.mode === 'CUSTOM'
        ? Sparkles
        : User;

  const modeLabel =
    activeSave?.mode === 'MANAGER'
      ? 'Master League / Manager'
      : activeSave?.mode === 'CUSTOM'
        ? 'Custom Mode'
        : 'Become A Legend (BAL)';

  const tabs: Array<{
    id: WorkspaceSection;
    label: string;
    icon: typeof User;
    badge?: number;
  }> = [
    {
      id: 'career',
      label:
        activeSave?.mode === 'MANAGER'
          ? 'Hồ sơ & Thành tích HLV'
          : activeSave?.mode === 'CUSTOM'
            ? 'Tổng quan Sự nghiệp'
            : 'Hồ sơ & Thống kê BAL',
      icon: ModeIcon,
    },
    {
      id: 'trophies',
      label: 'Phòng Truyền Thống',
      icon: Trophy,
      badge: activeSave?.trophies.length ?? 0,
    },
    {
      id: 'notes',
      label: 'Ghi chú & Kho Game',
      icon: BookOpen,
      badge: (activeSave?.notes.length ?? 0) + gameNotesCount,
    },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-lg font-bold text-ink sm:text-xl">
                  {activeSave.name}
                </h2>
                <Badge tone="neutral" className="font-mono">
                  {activeSave.gameVersion}
                </Badge>
                <Badge
                  tone={
                    activeSave.mode === 'BAL'
                      ? 'accent'
                      : activeSave.mode === 'MANAGER'
                        ? 'info'
                        : 'purple'
                  }
                >
                  {modeLabel}
                </Badge>
                {activeSave.archived && <Badge tone="gold">Đã lưu trữ</Badge>}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                {activeSave.currentSeasonLabel && (
                  <span>{activeSave.currentSeasonLabel}</span>
                )}
                {activeSave.description && (
                  <span className="hidden truncate text-ink-muted md:inline">
                    • {activeSave.description}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <h2 className="font-display text-lg font-bold text-ink">
              Career Vault
            </h2>
          )}
        </div>

        <div className="flex items-center gap-2">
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
                className="cv-input w-auto py-1.5 text-xs"
              >
                {(['active', 'paused', 'completed'] as SaveStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {STATUS_BADGE[st].label}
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
          >
            <Database className="h-3.5 w-3.5 text-accent" />
            <span className="hidden sm:inline">Export / Import</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      {activeSave && (
        <nav className="flex items-center gap-1 overflow-x-auto px-4 sm:px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`relative flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'border-accent text-ink'
                    : 'border-transparent text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-accent' : 'text-ink-muted'}`}
                />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                      active
                        ? 'bg-accent-soft text-accent'
                        : 'bg-elevated text-ink-muted'
                    }`}
                  >
                    {tab.badge}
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
