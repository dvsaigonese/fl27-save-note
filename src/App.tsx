import { useEffect, useState } from 'react';
import { Plus, Shield } from 'lucide-react';
import { BalDashboard } from './components/bal/BalDashboard';
import { QuickMatchLogModal } from './components/bal/QuickMatchLogModal';
import { EmptyState } from './components/common/EmptyState';
import { CustomDashboard } from './components/custom/CustomDashboard';
import { SaveModal } from './components/layout/SaveModal';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { ManagerDashboard } from './components/manager/ManagerDashboard';
import { NotesVault } from './components/notes/NotesVault';
import { DataSyncModal } from './components/sync/DataSyncModal';
import { TrophyCabinet } from './components/trophies/TrophyCabinet';
import { useActiveSave, useCareerStore } from './store';
import type { CareerSave } from './types';

export default function App() {
  const initialize = useCareerStore((s) => s.initialize);
  const activeSection = useCareerStore((s) => s.activeSection);
  const openQuickLogModal = useCareerStore((s) => s.openQuickLogModal);
  const activeSave = useActiveSave();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [editingSave, setEditingSave] = useState<CareerSave | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Global keyboard shortcut "N" for Quick Match Log in BAL saves
  useEffect(() => {
    if (!activeSave || activeSave.mode !== 'BAL') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'n' && e.key !== 'N') return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      if (document.querySelector('[role="dialog"]')) return;

      e.preventDefault();
      openQuickLogModal();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSave, openQuickLogModal]);

  const handleCreateSave = () => {
    setEditingSave(null);
    setSaveModalOpen(true);
  };

  const handleEditSave = (save: CareerSave) => {
    setEditingSave(save);
    setSaveModalOpen(true);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas text-ink">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onCreateSave={handleCreateSave}
        onEditSave={handleEditSave}
        onOpenSync={() => setSyncModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onEditSave={handleEditSave}
          onOpenSync={() => setSyncModalOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {!activeSave ? (
              <EmptyState
                icon={<Shield className="h-6 w-6 text-accent" />}
                title="Chào mừng đến với Career Vault"
                description="Tạo save đầu tiên để lưu trữ hành trình sự nghiệp FL27, FL28, PES 2017, EA FC hoặc FM của bạn."
                action={
                  <button
                    type="button"
                    onClick={handleCreateSave}
                    className="cv-btn cv-btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Tạo Save Đầu Tiên
                  </button>
                }
              />
            ) : activeSection === 'trophies' ? (
              <TrophyCabinet save={activeSave} />
            ) : activeSection === 'notes' ? (
              <NotesVault save={activeSave} />
            ) : activeSave.mode === 'MANAGER' ? (
              <ManagerDashboard save={activeSave} />
            ) : activeSave.mode === 'CUSTOM' ? (
              <CustomDashboard save={activeSave} />
            ) : (
              <BalDashboard save={activeSave} />
            )}
          </div>
        </main>
      </div>

      <SaveModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        editingSave={editingSave}
      />

      <DataSyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
      />

      {activeSave && activeSave.mode === 'BAL' && (
        <QuickMatchLogModal save={activeSave} />
      )}
    </div>
  );
}
