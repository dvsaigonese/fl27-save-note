import { useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  Edit2,
  Flag,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { createId, useCareerStore } from '../../store';
import type {
  CareerSave,
  MilestoneCategory,
  TimelineMilestone,
  TransferRecord,
  TransferType,
} from '../../types';
import { Badge, type BadgeTone } from '../common/Badge';
import { Modal } from '../common/Modal';

interface TransfersTimelineProps {
  save: CareerSave;
  showTransfers?: boolean;
}

const TRANSFER_LABELS: Record<TransferType, { label: string; tone: BadgeTone }> = {
  Permanent: { label: 'Mua đứt', tone: 'accent' },
  Loan: { label: 'Cho mượn', tone: 'gold' },
  Free: { label: 'Tự do', tone: 'info' },
  Academy: { label: 'Học viện', tone: 'purple' },
  'Return from Loan': { label: 'Hết hạn mượn', tone: 'neutral' },
};

const MILESTONE_LABELS: Record<
  MilestoneCategory,
  { label: string; tone: BadgeTone }
> = {
  Debut: { label: 'Ra mắt', tone: 'info' },
  Trophy: { label: 'Danh hiệu', tone: 'gold' },
  Goal: { label: 'Cột mốc bàn thắng', tone: 'accent' },
  Transfer: { label: 'Chuyển nhượng', tone: 'purple' },
  International: { label: 'ĐTQG', tone: 'info' },
  Award: { label: 'Giải cá nhân', tone: 'gold' },
  Other: { label: 'Cột mốc', tone: 'neutral' },
};

export function TransfersTimeline({
  save,
  showTransfers = true,
}: TransfersTimelineProps) {
  const upsertTransfer = useCareerStore((s) => s.upsertTransfer);
  const deleteTransfer = useCareerStore((s) => s.deleteTransfer);
  const upsertMilestone = useCareerStore((s) => s.upsertMilestone);
  const deleteMilestone = useCareerStore((s) => s.deleteMilestone);

  const [transferForm, setTransferForm] = useState<TransferRecord | null>(null);
  const [milestoneForm, setMilestoneForm] = useState<TimelineMilestone | null>(
    null
  );

  const openNewTransfer = () => {
    setTransferForm({
      id: createId('tr'),
      seasonLabel: save.currentSeasonLabel || 'Mùa 3',
      dateLabel: '',
      fromClub: save.playerProfile.currentClub || '',
      toClub: '',
      type: 'Permanent',
      fee: '',
      notes: '',
    });
  };

  const openNewMilestone = () => {
    setMilestoneForm({
      id: createId('ms'),
      dateLabel: save.currentSeasonLabel || 'Mùa 3',
      title: '',
      category: 'Trophy',
      description: '',
    });
  };

  const handleSaveTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm) return;
    upsertTransfer(save.id, {
      ...transferForm,
      fromClub: transferForm.fromClub.trim() || '—',
      toClub: transferForm.toClub.trim() || '—',
    });
    setTransferForm(null);
  };

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneForm) return;
    upsertMilestone(save.id, {
      ...milestoneForm,
      title: milestoneForm.title.trim() || 'Cột mốc mới',
    });
    setMilestoneForm(null);
  };

  return (
    <div
      className={`grid grid-cols-1 gap-4 ${showTransfers ? 'xl:grid-cols-2' : ''}`}
    >
      {/* Transfer History */}
      {showTransfers && (
        <section className="cv-card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
            <div>
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
                <ArrowRightLeft className="h-4 w-4 text-info" />
                Lịch sử Chuyển nhượng
              </h3>
              <p className="text-xs text-ink-muted">
                Các thương vụ đi / đến qua từng kỳ chuyển nhượng
              </p>
            </div>
            <button
              type="button"
              onClick={openNewTransfer}
              className="cv-btn cv-btn-secondary py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5 text-accent" />
              Thêm thương vụ
            </button>
          </div>

          <div className="flex-1 space-y-2.5 p-4">
            {save.transfers.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-xs text-ink-muted">
                Chưa có bản ghi chuyển nhượng nào.
              </p>
            ) : (
              save.transfers.map((tr) => {
                const badge = TRANSFER_LABELS[tr.type];
                return (
                  <div
                    key={tr.id}
                    className="group rounded-lg border border-line bg-input/60 p-3.5 transition-colors hover:border-line-strong"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono text-[11px] text-ink-muted">
                          {tr.seasonLabel}
                          {tr.dateLabel ? ` • ${tr.dateLabel}` : ''}
                        </span>
                        <Badge tone={badge.tone} className="text-[10px]">
                          {badge.label}
                        </Badge>
                        {tr.fee && (
                          <Badge tone="neutral" className="font-mono text-[10px]">
                            {tr.fee}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => setTransferForm({ ...tr })}
                          className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                          title="Sửa"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransfer(save.id, tr.id)}
                          className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
                          title="Xóa"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                      <span className="text-ink-secondary">{tr.fromClub}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-accent" />
                      <span>{tr.toClub}</span>
                    </div>

                    {tr.notes && (
                      <p className="mt-1 text-xs text-ink-muted">{tr.notes}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* Career Milestones Timeline */}
      <section className="cv-card flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
              <Flag className="h-4 w-4 text-gold" />
              Dòng thời gian (Timeline Cột mốc)
            </h3>
            <p className="text-xs text-ink-muted">
              Những đêm đáng nhớ, kỷ lục cá nhân và bước ngoặt sự nghiệp
            </p>
          </div>
          <button
            type="button"
            onClick={openNewMilestone}
            className="cv-btn cv-btn-secondary py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-gold" />
            Thêm cột mốc
          </button>
        </div>

        <div className="flex-1 p-5">
          {save.milestones.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-xs text-ink-muted">
              Chưa có cột mốc đáng nhớ nào.
            </p>
          ) : (
            <ol className="relative space-y-4 border-l border-line-strong pl-5">
              {save.milestones.map((ms) => {
                const meta = MILESTONE_LABELS[ms.category];
                return (
                  <li key={ms.id} className="group relative">
                    <span className="absolute -left-[25px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-canvas bg-accent ring-2 ring-accent/30" />
                    <div className="rounded-lg border border-line bg-input/60 p-3 transition-colors hover:border-line-strong">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] text-ink-muted">
                            {ms.dateLabel}
                          </span>
                          <Badge tone={meta.tone} className="text-[10px]">
                            <Sparkles className="h-2.5 w-2.5" />
                            {meta.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => setMilestoneForm({ ...ms })}
                            className="rounded p-1 text-ink-muted hover:bg-hover hover:text-ink"
                            title="Sửa"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMilestone(save.id, ms.id)}
                            className="rounded p-1 text-ink-muted hover:bg-danger-soft hover:text-danger"
                            title="Xóa"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <h4 className="mt-1.5 text-sm font-semibold text-ink">
                        {ms.title}
                      </h4>
                      {ms.description && (
                        <p className="mt-1 text-xs text-ink-secondary">
                          {ms.description}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* Transfer Modal */}
      <Modal
        open={Boolean(transferForm)}
        onClose={() => setTransferForm(null)}
        title="Bản ghi Chuyển nhượng"
        footer={
          <>
            <button
              type="button"
              onClick={() => setTransferForm(null)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="transfer-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu thương vụ
            </button>
          </>
        }
      >
        {transferForm && (
          <form
            id="transfer-form"
            onSubmit={handleSaveTransfer}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Mùa giải *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={transferForm.seasonLabel}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      seasonLabel: e.target.value,
                    })
                  }
                  placeholder="VD: Mùa 3 (2028/29)"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Thời điểm (tùy chọn)
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={transferForm.dateLabel ?? ''}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      dateLabel: e.target.value,
                    })
                  }
                  placeholder="VD: Hè 2028, Đông 2029"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Từ CLB *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={transferForm.fromClub}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      fromClub: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Đến CLB *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={transferForm.toClub}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      toClub: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Loại chuyển nhượng
                </label>
                <select
                  className="cv-input"
                  value={transferForm.type}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      type: e.target.value as TransferType,
                    })
                  }
                >
                  {(Object.keys(TRANSFER_LABELS) as TransferType[]).map(
                    (type) => (
                      <option key={type} value={type}>
                        {TRANSFER_LABELS[type].label}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Phí / Điều khoản
                </label>
                <input
                  type="text"
                  className="cv-input"
                  value={transferForm.fee ?? ''}
                  onChange={(e) =>
                    setTransferForm({ ...transferForm, fee: e.target.value })
                  }
                  placeholder="VD: €35M, Tự do, Cho mượn 1 mùa..."
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Lý do / Ghi chú
              </label>
              <textarea
                rows={2}
                className="cv-input resize-y"
                value={transferForm.notes ?? ''}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, notes: e.target.value })
                }
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Milestone Modal */}
      <Modal
        open={Boolean(milestoneForm)}
        onClose={() => setMilestoneForm(null)}
        title="Cột mốc Sự nghiệp"
        footer={
          <>
            <button
              type="button"
              onClick={() => setMilestoneForm(null)}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="milestone-form"
              className="cv-btn cv-btn-primary"
            >
              Lưu cột mốc
            </button>
          </>
        }
      >
        {milestoneForm && (
          <form
            id="milestone-form"
            onSubmit={handleSaveMilestone}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Mốc thời gian / Mùa giải *
                </label>
                <input
                  type="text"
                  required
                  className="cv-input"
                  value={milestoneForm.dateLabel}
                  onChange={(e) =>
                    setMilestoneForm({
                      ...milestoneForm,
                      dateLabel: e.target.value,
                    })
                  }
                  placeholder="VD: Tháng 5/2028 — Mùa 2"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-secondary">
                  Phân loại
                </label>
                <select
                  className="cv-input"
                  value={milestoneForm.category}
                  onChange={(e) =>
                    setMilestoneForm({
                      ...milestoneForm,
                      category: e.target.value as MilestoneCategory,
                    })
                  }
                >
                  {(Object.keys(MILESTONE_LABELS) as MilestoneCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {MILESTONE_LABELS[cat].label}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Tiêu đề cột mốc *
              </label>
              <input
                type="text"
                required
                className="cv-input"
                value={milestoneForm.title}
                onChange={(e) =>
                  setMilestoneForm({ ...milestoneForm, title: e.target.value })
                }
                placeholder="VD: Cú hat-trick đầu tiên tại Champions League"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Mô tả chi tiết
              </label>
              <textarea
                rows={3}
                className="cv-input resize-y"
                value={milestoneForm.description ?? ''}
                onChange={(e) =>
                  setMilestoneForm({
                    ...milestoneForm,
                    description: e.target.value,
                  })
                }
              />
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
