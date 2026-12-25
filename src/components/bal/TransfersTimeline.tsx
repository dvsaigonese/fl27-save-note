import { useState } from 'react';
import {
  ArrowRight,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import { createId, useCareerStore, useCurrentSeasonContext } from '../../store';
import type {
  CareerSave,
  MilestoneCategory,
  TimelineMilestone,
  TransferRecord,
  TransferType,
} from '../../types';
import { Badge, type BadgeTone } from '../common/Badge';
import { Modal } from '../common/Modal';
import { SeasonCombobox } from '../common/SeasonCombobox';

interface TransfersTimelineProps {
  save: CareerSave;
  showTransfers?: boolean;
}

const TRANSFER_LABELS: Record<TransferType, { label: string; tone: BadgeTone }> = {
  Permanent: { label: 'Mua đứt', tone: 'accent' },
  Loan: { label: 'Cho mượn', tone: 'gold' },
  Free: { label: 'Tự do', tone: 'neutral' },
  Academy: { label: 'Học viện', tone: 'neutral' },
  'Return from Loan': { label: 'Hết hạn mượn', tone: 'neutral' },
};

const MILESTONE_LABELS: Record<
  MilestoneCategory,
  { label: string; tone: BadgeTone }
> = {
  Debut: { label: 'Ra mắt', tone: 'neutral' },
  Trophy: { label: 'Danh hiệu', tone: 'gold' },
  Goal: { label: 'Bàn thắng', tone: 'accent' },
  Transfer: { label: 'Chuyển nhượng', tone: 'neutral' },
  International: { label: 'ĐTQG', tone: 'neutral' },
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

  const seasonContext = useCurrentSeasonContext(save);

  const [transferForm, setTransferForm] = useState<TransferRecord | null>(null);
  const [milestoneForm, setMilestoneForm] = useState<TimelineMilestone | null>(
    null
  );

  const openNewTransfer = () => {
    setTransferForm({
      id: createId('tr'),
      seasonLabel: seasonContext.seasonLabel,
      dateLabel: '',
      fromClub: seasonContext.currentClub,
      toClub: '',
      type: 'Permanent',
      fee: '',
      notes: '',
    });
  };

  const openNewMilestone = () => {
    setMilestoneForm({
      id: createId('ms'),
      dateLabel: seasonContext.seasonLabel,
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
              <span className="cv-kicker">/ TRANSFER LEDGER</span>
              <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-ink">
                Lịch sử Chuyển nhượng
              </h3>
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

          <div className="flex-1 divide-y divide-line">
            {save.transfers.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-ink-muted">
                Chưa có bản ghi chuyển nhượng nào.
              </p>
            ) : (
              save.transfers.map((tr) => {
                const badge = TRANSFER_LABELS[tr.type];
                return (
                  <div
                    key={tr.id}
                    className="group px-5 py-3.5 transition-colors hover:bg-hover/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-mono text-[11px] text-ink-muted">
                          {tr.seasonLabel}
                          {tr.dateLabel ? ` · ${tr.dateLabel}` : ''}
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
                      <div className="flex items-center gap-0.5 opacity-70 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => setTransferForm({ ...tr })}
                          className="rounded p-1 text-ink-muted hover:bg-surface hover:text-ink"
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

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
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

      {/* Career Milestones */}
      <section className="cv-card flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <span className="cv-kicker">/ MILESTONES LOG</span>
            <h3 className="mt-0.5 font-display text-xl font-bold uppercase tracking-tight text-ink">
              Các cột mốc đáng nhớ
            </h3>
          </div>
          <button
            type="button"
            onClick={openNewMilestone}
            className="cv-btn cv-btn-secondary py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            Thêm cột mốc
          </button>
        </div>

        <div className="flex-1 p-5">
          {save.milestones.length === 0 ? (
            <p className="py-6 text-center text-xs text-ink-muted">
              Chưa có cột mốc đáng nhớ nào.
            </p>
          ) : (
            <ol className="relative space-y-4 border-l border-line-strong pl-5">
              {save.milestones.map((ms) => {
                const meta = MILESTONE_LABELS[ms.category];
                return (
                  <li key={ms.id} className="group relative">
                    <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-accent bg-surface" />
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] text-ink-muted">
                            {ms.dateLabel}
                          </span>
                          <Badge tone={meta.tone} className="text-[10px]">
                            {meta.label}
                          </Badge>
                        </div>
                        <h4 className="text-sm font-semibold text-ink">
                          {ms.title}
                        </h4>
                        {ms.description && (
                          <p className="text-xs text-ink-secondary">
                            {ms.description}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5 opacity-70 group-hover:opacity-100">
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
                <SeasonCombobox
                  required
                  value={transferForm.seasonLabel}
                  options={seasonContext.uniqueSeasonOptions}
                  ariaLabel="Mùa giải chuyển nhượng"
                  placeholder={`VD: ${seasonContext.seasonLabel}`}
                  onChange={(nextLabel, matched) =>
                    setTransferForm({
                      ...transferForm,
                      seasonLabel: nextLabel,
                      fromClub:
                        matched?.club && !transferForm.toClub
                          ? matched.club
                          : transferForm.fromClub,
                    })
                  }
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
                <SeasonCombobox
                  required
                  value={milestoneForm.dateLabel}
                  options={seasonContext.uniqueSeasonOptions}
                  ariaLabel="Mốc thời gian hoặc mùa giải"
                  placeholder={`VD: ${seasonContext.seasonLabel}`}
                  onChange={(nextLabel) =>
                    setMilestoneForm({
                      ...milestoneForm,
                      dateLabel: nextLabel,
                    })
                  }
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
