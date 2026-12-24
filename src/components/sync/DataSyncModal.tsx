import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudDownload,
  Download,
  FileJson,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  buildSingleSaveExport,
  buildWorkspaceExport,
  downloadJsonFile,
  slugifyFilename,
  useActiveSave,
  useCareerStore,
} from '../../store';
import type { ImportMode } from '../../types';
import { Modal } from '../common/Modal';

interface DataSyncModalProps {
  open: boolean;
  onClose: () => void;
}

export function DataSyncModal({ open, onClose }: DataSyncModalProps) {
  const workspace = useCareerStore((s) => s.workspace);
  const repoSeedAvailable = useCareerStore((s) => s.repoSeedAvailable);
  const importJsonString = useCareerStore((s) => s.importJsonString);
  const loadFromRepoJson = useCareerStore((s) => s.loadFromRepoJson);
  const resetToSeedData = useCareerStore((s) => s.resetToSeedData);
  const activeSave = useActiveSave();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<ImportMode>('merge');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [busyRepo, setBusyRepo] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const handleExportWorkspace = () => {
    const payload = buildWorkspaceExport(workspace);
    downloadJsonFile(payload, `career-vault-workspace-${today}.json`);
    setFeedback({
      type: 'success',
      text: `Đã xuất toàn bộ workspace (${workspace.saves.length} save, ${workspace.gameNotes.length} ghi chú game).`,
    });
  };

  const handleExportRawCareersJson = () => {
    downloadJsonFile(workspace, 'careers.json');
    setFeedback({
      type: 'success',
      text: 'Đã tải file careers.json chuẩn để chép thẳng vào public/data/careers.json và push lên GitHub Pages.',
    });
  };

  const handleExportActiveSave = () => {
    if (!activeSave) return;
    const payload = buildSingleSaveExport(
      activeSave,
      workspace.customTrophyPresets
    );
    const slug = slugifyFilename(activeSave.name);
    downloadJsonFile(payload, `career-vault-save-${slug}-${today}.json`);
    setFeedback({
      type: 'success',
      text: `Đã xuất riêng save "${activeSave.name}".`,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    if (
      importMode === 'overwrite' &&
      !window.confirm(
        'Chế độ Ghi đè sẽ thay thế toàn bộ dữ liệu hiện tại trong trình duyệt. Bạn có chắc muốn tiếp tục?'
      )
    ) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const text = await file.text();
      const summary = importJsonString(text, importMode);
      setFeedback({ type: 'success', text: summary });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Lỗi đọc file JSON.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadRepo = async (mode: ImportMode) => {
    if (
      mode === 'overwrite' &&
      !window.confirm(
        'Ghi đè dữ liệu localStorage hiện tại bằng file public/data/careers.json từ repo?'
      )
    ) {
      return;
    }
    setFeedback(null);
    setBusyRepo(true);
    try {
      const summary = await loadFromRepoJson(mode);
      setFeedback({ type: 'success', text: summary });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Không thể tải public/data/careers.json.',
      });
    } finally {
      setBusyRepo(false);
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        'Khôi phục toàn bộ ứng dụng về dữ liệu mẫu ban đầu (FL27 — Become A Legend)? Mọi chỉnh sửa chưa Export sẽ mất.'
      )
    ) {
      resetToSeedData();
      setFeedback({
        type: 'success',
        text: 'Đã khôi phục dữ liệu mẫu khởi tạo.',
      });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lưu trữ, Export / Import & Đồng bộ GitHub Pages"
      subtitle="Dữ liệu luôn tự lưu vào localStorage. Export JSON định kỳ hoặc commit careers.json lên repo để giữ an toàn dài hạn."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {feedback && (
          <div
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
              feedback.type === 'success'
                ? 'border-accent/35 bg-accent-soft text-accent'
                : 'border-danger/35 bg-danger-soft text-danger'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Export Section */}
        <section className="rounded-xl border border-line bg-input/70 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Download className="h-4 w-4 text-accent" />
            <h3 className="font-display text-sm font-bold text-ink">
              Export dữ liệu (Sao lưu JSON)
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExportWorkspace}
              className="cv-btn cv-btn-primary justify-center"
            >
              <FileJson className="h-4 w-4" />
              Export Toàn bộ Workspace
            </button>
            <button
              type="button"
              disabled={!activeSave}
              onClick={handleExportActiveSave}
              className="cv-btn cv-btn-secondary justify-center disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export riêng Save hiện tại
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5">
            <span className="text-[11px] text-ink-secondary">
              Muốn mở trên GitHub Pages từ bất kỳ máy nào cũng có sẵn dữ liệu mới?
            </span>
            <button
              type="button"
              onClick={handleExportRawCareersJson}
              className="text-xs font-medium text-accent hover:underline"
            >
              Tải file careers.json để commit vào repo →
            </button>
          </div>
        </section>

        {/* Import Section */}
        <section className="rounded-xl border border-line bg-input/70 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Upload className="h-4 w-4 text-info" />
            <h3 className="font-display text-sm font-bold text-ink">
              Import từ file JSON
            </h3>
          </div>

          <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setImportMode('merge')}
              className={`rounded-lg border p-3 text-left transition-colors ${
                importMode === 'merge'
                  ? 'border-accent bg-accent-soft'
                  : 'border-line bg-surface hover:border-line-strong'
              }`}
            >
              <div className="text-xs font-semibold text-ink">
                Gộp thêm (Merge) — Khuyên dùng
              </div>
              <p className="mt-0.5 text-[11px] text-ink-secondary">
                Giữ nguyên save hiện có, thêm các save & ghi chú mới từ file.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setImportMode('overwrite')}
              className={`rounded-lg border p-3 text-left transition-colors ${
                importMode === 'overwrite'
                  ? 'border-danger bg-danger-soft'
                  : 'border-line bg-surface hover:border-line-strong'
              }`}
            >
              <div className="text-xs font-semibold text-ink">
                Ghi đè toàn bộ (Overwrite)
              </div>
              <p className="mt-0.5 text-[11px] text-ink-secondary">
                Thay thế hoàn toàn workspace hiện tại bằng file backup.
              </p>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cv-btn cv-btn-secondary w-full justify-center"
          >
            <Upload className="h-4 w-4" />
            Chọn file JSON (tự nhận diện Workspace hoặc Single Save)
          </button>
        </section>

        {/* Repo careers.json loader */}
        <section className="rounded-xl border border-line bg-input/70 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudDownload className="h-4 w-4 text-gold" />
              <h3 className="font-display text-sm font-bold text-ink">
                Nạp từ repo (`public/data/careers.json`)
              </h3>
            </div>
            <span
              className={`text-[11px] font-medium ${
                repoSeedAvailable ? 'text-accent' : 'text-ink-muted'
              }`}
            >
              {repoSeedAvailable ? 'Đã phát hiện careers.json' : 'Sẵn sàng kiểm tra'}
            </span>
          </div>
          <p className="mb-3 text-xs text-ink-secondary">
            Khi trình duyệt trống, Career Vault tự động tải file{' '}
            <code className="rounded bg-elevated px-1 py-0.5 font-mono text-[11px] text-accent">
              public/data/careers.json
            </code>
            . Bạn cũng có thể kéo lại dữ liệu từ repo bất cứ lúc nào:
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busyRepo}
              onClick={() => handleLoadRepo('merge')}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              Gộp từ careers.json
            </button>
            <button
              type="button"
              disabled={busyRepo}
              onClick={() => handleLoadRepo('overwrite')}
              className="cv-btn cv-btn-secondary text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Ghi đè từ careers.json
            </button>
          </div>
        </section>

        {/* Danger Zone */}
        <div className="flex items-center justify-between rounded-lg border border-danger/25 bg-danger-soft/40 px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-ink">
              Khôi phục dữ liệu mẫu ban đầu
            </p>
            <p className="text-[11px] text-ink-secondary">
              Đưa workspace về save khởi tạo FL27 — Become A Legend (đầu Mùa 3).
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="cv-btn cv-btn-danger text-xs"
          >
            Reset mẫu
          </button>
        </div>
      </div>
    </Modal>
  );
}
