import { useEffect, useMemo, useState } from 'react';
import { Flag, Minus, Plus } from 'lucide-react';
import {
  computeCompetitionStats,
  getCompetitionScope,
  inferCompetitionTypeFromName,
  sortBalSeasonsChrono,
  useCareerStore,
  useCurrentSeasonContext,
} from '../../store';
import type { CareerSave, CompetitionType } from '../../types';
import { Modal } from '../common/Modal';

interface QuickMatchLogModalProps {
  save: CareerSave;
}

const COMP_TYPE_OPTIONS: Array<{ id: CompetitionType; label: string }> = [
  { id: 'League', label: 'Giải VĐQG (League)' },
  { id: 'Cup', label: 'Cúp Quốc gia (Cup)' },
  { id: 'Continental', label: 'Cúp Châu lục (Continental)' },
  { id: 'National Team', label: 'Đội tuyển QG (National Team)' },
  { id: 'Other', label: 'Giải khác' },
];

const QUICK_RATINGS = [6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

/**
 * Minimalist 5-field quick match adder:
 * 1. Season (default latest)
 * 2. Competition (existing Club/NT competitions or quick inline add)
 * 3. Goals (default 0)
 * 4. Assists (default 0)
 * 5. Rating (optional — blank leaves avgRating untouched)
 *
 * Preserves the baselineStats + matchLogs hybrid data model 100%.
 */
export function QuickMatchLogModal({ save }: QuickMatchLogModalProps) {
  const quickLogModal = useCareerStore((s) => s.quickLogModal);
  const closeQuickLogModal = useCareerStore((s) => s.closeQuickLogModal);
  const logBalMatch = useCareerStore((s) => s.logBalMatch);

  const seasonContext = useCurrentSeasonContext(save);

  const sortedSeasons = useMemo(
    () => sortBalSeasonsChrono(save.balSeasons),
    [save.balSeasons]
  );
  const latestSeason = sortedSeasons[sortedSeasons.length - 1] ?? null;

  const [seasonId, setSeasonId] = useState<string>('');
  const [compMode, setCompMode] = useState<'existing' | 'new'>('existing');
  const [competitionId, setCompetitionId] = useState<string>('');
  const [newCompName, setNewCompName] = useState<string>('');
  const [newCompType, setNewCompType] = useState<CompetitionType>('League');

  const [goals, setGoals] = useState<number>(0);
  const [assists, setAssists] = useState<number>(0);
  const [rating, setRating] = useState<string>('');

  const selectedSeason = useMemo(
    () => sortedSeasons.find((s) => s.id === seasonId) ?? latestSeason,
    [sortedSeasons, seasonId, latestSeason]
  );

  const existingComps = useMemo(
    () => selectedSeason?.competitions ?? [],
    [selectedSeason]
  );

  // Initialize form whenever modal opens
  useEffect(() => {
    if (!quickLogModal.open) return;

    const editing = quickLogModal.editing;
    if (editing) {
      setSeasonId(editing.seasonId);
      setCompMode('existing');
      setCompetitionId(editing.competitionId);
      setNewCompName('');
      setNewCompType(editing.competitionType);
      setGoals(editing.log.goals);
      setAssists(editing.log.assists);
      setRating(editing.log.rating > 0 ? String(editing.log.rating) : '');
      return;
    }

    const initSeason =
      sortedSeasons.find((s) => s.id === quickLogModal.presetSeasonId) ??
      latestSeason;
    const initSeasonId = initSeason?.id ?? '';
    const comps = initSeason?.competitions ?? [];

    setSeasonId(initSeasonId);

    if (
      quickLogModal.presetCompetitionId &&
      comps.some((c) => c.id === quickLogModal.presetCompetitionId)
    ) {
      setCompMode('existing');
      setCompetitionId(quickLogModal.presetCompetitionId);
    } else if (quickLogModal.presetScope) {
      const scoped = comps.filter(
        (c) => getCompetitionScope(c) === quickLogModal.presetScope
      );
      if (scoped.length > 0) {
        setCompMode('existing');
        setCompetitionId(scoped[0].id);
      } else if (comps.length > 0) {
        setCompMode('existing');
        setCompetitionId(comps[0].id);
      } else {
        setCompMode('new');
        setCompetitionId('');
      }
    } else if (comps.length > 0) {
      setCompMode('existing');
      setCompetitionId(comps[0].id);
    } else {
      setCompMode('new');
      setCompetitionId('');
    }

    setNewCompName('');
    setNewCompType(
      quickLogModal.presetScope === 'national' ? 'National Team' : 'League'
    );
    setGoals(0);
    setAssists(0);
    setRating('');
  }, [quickLogModal, sortedSeasons, latestSeason]);

  // Keep competitionId valid when selected season changes
  useEffect(() => {
    if (!quickLogModal.open) return;
    if (compMode === 'existing') {
      if (existingComps.length === 0) {
        setCompMode('new');
        setCompetitionId('');
      } else if (!existingComps.some((c) => c.id === competitionId)) {
        setCompetitionId(existingComps[0].id);
      }
    }
  }, [quickLogModal.open, compMode, existingComps, competitionId]);

  const handleNewCompNameChange = (value: string) => {
    setNewCompName(value);
    if (value.trim()) {
      setNewCompType(inferCompetitionTypeFromName(value));
    }
  };

  // Live preview of updated competition totals
  const previewText = useMemo(() => {
    const parsedRating = Math.max(0, Math.min(10, Number(rating) || 0));
    const targetComp =
      compMode === 'existing'
        ? selectedSeason?.competitions.find((c) => c.id === competitionId)
        : undefined;

    if (!targetComp) {
      const label = newCompName.trim() || 'Giải mới';
      return `+1 trận (${label}): ${goals}B · ${assists}KT${
        parsedRating > 0 ? ` · TB ${parsedRating.toFixed(2)}` : ''
      }`;
    }

    const curr = computeCompetitionStats(targetComp);
    const isSameCompEdit =
      quickLogModal.editing &&
      quickLogModal.editing.seasonId === selectedSeason?.id &&
      quickLogModal.editing.competitionId === targetComp.id;

    const oldLog = isSameCompEdit ? quickLogModal.editing!.log : null;
    const nextMatches = curr.appearances + (oldLog ? 0 : 1);
    const nextGoals = curr.goals - (oldLog?.goals ?? 0) + goals;
    const nextAssists = curr.assists - (oldLog?.assists ?? 0) + assists;

    const oldR = oldLog && oldLog.rating > 0 ? oldLog.rating : 0;
    const oldW = oldR > 0 ? 1 : 0;
    const newW = parsedRating > 0 ? 1 : 0;
    const nextRSum = curr.ratingSum - oldR + parsedRating;
    const nextRWeight = curr.ratingWeight - oldW + newW;
    const nextAvg = nextRWeight > 0 ? nextRSum / nextRWeight : 0;

    return `${targetComp.name}: ${curr.appearances}→${nextMatches}tr · ${curr.goals}→${nextGoals}B · ${curr.assists}→${nextAssists}KT${
      nextAvg > 0 ? ` · TB ${nextAvg.toFixed(2)}` : ''
    }`;
  }, [
    compMode,
    selectedSeason,
    competitionId,
    newCompName,
    goals,
    assists,
    rating,
    quickLogModal.editing,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRating = Math.max(0, Math.min(10, Number(rating) || 0));

    if (compMode === 'new' && !newCompName.trim()) {
      return;
    }

    const existingLog = quickLogModal.editing?.log;

    logBalMatch(save.id, {
      seasonId: selectedSeason?.id,
      competitionId: compMode === 'existing' ? competitionId : undefined,
      newCompetitionName:
        compMode === 'new' ? newCompName.trim() : undefined,
      newCompetitionType: compMode === 'new' ? newCompType : undefined,
      match: {
        opponent: existingLog?.opponent,
        result: existingLog?.result ?? 'W',
        score: existingLog?.score,
        goals,
        assists,
        rating: parsedRating,
        role: existingLog?.role ?? 'starter',
        tags: existingLog?.tags ?? [],
        notes: existingLog?.notes,
      },
      editingOrigin: quickLogModal.editing
        ? {
            seasonId: quickLogModal.editing.seasonId,
            competitionId: quickLogModal.editing.competitionId,
            matchId: quickLogModal.editing.log.id,
          }
        : undefined,
    });

    closeQuickLogModal();
  };

  return (
    <Modal
      open={quickLogModal.open}
      onClose={closeQuickLogModal}
      title={quickLogModal.editing ? 'Sửa trận đã cộng' : 'Cộng nhanh 1 trận'}
      subtitle="Tự động cộng +1 trận, bàn thắng, kiến tạo và cập nhật điểm TB giải đấu."
      maxWidthClass="max-w-lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="cv-num truncate font-mono text-[11px] text-accent">
            {previewText}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeQuickLogModal}
              className="cv-btn cv-btn-ghost"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="quick-match-log-form"
              className="cv-btn cv-btn-primary"
            >
              {quickLogModal.editing ? 'Cập nhật' : 'Cộng trận'}
            </button>
          </div>
        </div>
      }
    >
      <form
        id="quick-match-log-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {/* 1. Mùa giải */}
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            1 · Mùa giải
          </label>
          {sortedSeasons.length > 0 ? (
            <select
              className="cv-input py-1.5 text-xs font-medium"
              value={selectedSeason?.id ?? ''}
              onChange={(e) => setSeasonId(e.target.value)}
            >
              {[...sortedSeasons].reverse().map((s) => {
                const isCurrent = s.id === seasonContext.latestSeasonId;
                return (
                  <option key={s.id} value={s.id}>
                    {s.seasonLabel}
                    {s.club ? ` — ${s.club}` : ''}
                    {isCurrent ? ' (Hiện tại)' : ''}
                  </option>
                );
              })}
            </select>
          ) : (
            <div className="rounded-sm border border-line bg-canvas px-3 py-1.5 text-xs text-ink-secondary">
              Tự tạo {seasonContext.seasonLabel} (
              {seasonContext.currentClub || 'CLB'})
            </div>
          )}
        </div>

        {/* 2. Giải đấu */}
        <div className="space-y-2 rounded-sm border border-line bg-canvas/50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              2 · Giải đấu (CLB / ĐTQG)
            </span>
            {existingComps.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (compMode === 'existing') {
                    setCompMode('new');
                    setNewCompName('');
                    setNewCompType('League');
                  } else {
                    setCompMode('existing');
                    setCompetitionId(existingComps[0].id);
                  }
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
              >
                {compMode === 'existing' ? (
                  <>
                    <Plus className="h-3 w-3" />
                    Thêm giải mới
                  </>
                ) : (
                  'Chọn giải có sẵn'
                )}
              </button>
            )}
          </div>

          {compMode === 'existing' && existingComps.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {existingComps.map((comp) => {
                const active = competitionId === comp.id;
                const isNt = getCompetitionScope(comp) === 'national';
                const stats = computeCompetitionStats(comp);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setCompetitionId(comp.id)}
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {isNt && (
                      <Flag
                        className={`h-3 w-3 shrink-0 ${
                          active ? 'text-accent-contrast' : 'text-accent'
                        }`}
                      />
                    )}
                    <span>{comp.name}</span>
                    <span
                      className={`cv-num font-mono text-[10px] ${
                        active ? 'opacity-90' : 'text-ink-muted'
                      }`}
                    >
                      ({stats.appearances}tr)
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <input
                  type="text"
                  required
                  className="cv-input py-1.5 text-xs"
                  value={newCompName}
                  onChange={(e) => handleNewCompNameChange(e.target.value)}
                  placeholder="VD: Premier League, FA Cup, World Cup..."
                />
              </div>
              <div className="sm:col-span-5">
                <select
                  className="cv-input py-1.5 text-xs"
                  value={newCompType}
                  onChange={(e) =>
                    setNewCompType(e.target.value as CompetitionType)
                  }
                >
                  {COMP_TYPE_OPTIONS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 3 & 4. Bàn thắng & Kiến tạo */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-sm border border-line bg-surface p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                3 · Bàn thắng
              </span>
              <div className="flex items-center gap-1">
                {[0, 1, 2, 3].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setGoals(val)}
                    className={`cv-num h-6 w-6 rounded-sm border font-mono text-xs font-semibold transition-colors ${
                      goals === val
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-line bg-canvas text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGoals((g) => Math.max(0, g - 1))}
                className="cv-btn cv-btn-secondary h-8 w-8 p-0"
                aria-label="Giảm bàn thắng"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                min={0}
                max={20}
                className="cv-input cv-num h-8 text-center font-mono text-sm font-bold"
                value={goals}
                onChange={(e) =>
                  setGoals(Math.max(0, Number(e.target.value) || 0))
                }
              />
              <button
                type="button"
                onClick={() => setGoals((g) => g + 1)}
                className="cv-btn cv-btn-secondary h-8 w-8 p-0"
                aria-label="Tăng bàn thắng"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-sm border border-line bg-surface p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                4 · Kiến tạo
              </span>
              <div className="flex items-center gap-1">
                {[0, 1, 2, 3].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAssists(val)}
                    className={`cv-num h-6 w-6 rounded-sm border font-mono text-xs font-semibold transition-colors ${
                      assists === val
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-line bg-canvas text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAssists((a) => Math.max(0, a - 1))}
                className="cv-btn cv-btn-secondary h-8 w-8 p-0"
                aria-label="Giảm kiến tạo"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                min={0}
                max={20}
                className="cv-input cv-num h-8 text-center font-mono text-sm font-bold"
                value={assists}
                onChange={(e) =>
                  setAssists(Math.max(0, Number(e.target.value) || 0))
                }
              />
              <button
                type="button"
                onClick={() => setAssists((a) => a + 1)}
                className="cv-btn cv-btn-secondary h-8 w-8 p-0"
                aria-label="Tăng kiến tạo"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. Điểm trận (tùy chọn) */}
        <div>
          <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            5 · Điểm trận (tùy chọn — bỏ trống nếu không nhập)
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="number"
              step="0.1"
              min={0}
              max={10}
              className="cv-input cv-num w-24 py-1.5 font-mono text-xs font-bold"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              placeholder="Bỏ trống"
            />
            <div className="flex flex-wrap items-center gap-1">
              {QUICK_RATINGS.map((r) => {
                const active =
                  rating.trim() !== '' && Math.abs(Number(rating) - r) < 0.01;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRating(active ? '' : r.toFixed(1))}
                    className={`cv-num rounded-sm border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-accent bg-accent-soft text-accent font-semibold'
                        : 'border-line bg-surface text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {r.toFixed(1)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
