import { useEffect, useMemo, useState } from 'react';
import {
  Flag,
  Minus,
  Plus,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  computeCompetitionStats,
  extractUniqueOpponents,
  getCompetitionScope,
  inferCompetitionTypeFromName,
  sortBalSeasonsChrono,
  useCareerStore,
} from '../../store';
import type {
  CareerSave,
  CareerScope,
  CompetitionType,
  MatchResult,
  MatchRole,
  MatchTag,
} from '../../types';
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

const CLUB_COMP_SUGGESTIONS = [
  'Premier League',
  'Championship',
  'FA Cup',
  'Carabao Cup',
  'UEFA Champions League',
  'UEFA Europa League',
];

const NT_COMP_SUGGESTIONS = [
  'World Cup Qualifiers',
  'Friendlies',
  'AFC Asian Cup',
  'FIFA World Cup',
  'ASEAN Championship',
];

const QUICK_RATINGS = [6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

const TAG_OPTIONS: Array<{
  id: MatchTag;
  label: string;
  icon: typeof Star;
}> = [
  { id: 'MOTM', label: 'MOTM', icon: Star },
  { id: 'FINAL', label: 'Trận chung kết', icon: Trophy },
  { id: 'WINNER', label: 'Bàn thắng quyết định', icon: Zap },
];

export function QuickMatchLogModal({ save }: QuickMatchLogModalProps) {
  const quickLogModal = useCareerStore((s) => s.quickLogModal);
  const closeQuickLogModal = useCareerStore((s) => s.closeQuickLogModal);
  const logBalMatch = useCareerStore((s) => s.logBalMatch);

  const sortedSeasons = useMemo(
    () => sortBalSeasonsChrono(save.balSeasons),
    [save.balSeasons]
  );
  const latestSeason = sortedSeasons[sortedSeasons.length - 1] ?? null;

  const recentOpponents = useMemo(() => extractUniqueOpponents(save), [save]);
  const nationalTeamName =
    save.playerProfile.nationalTeam?.trim() ||
    save.playerProfile.nationality?.trim() ||
    'Đội tuyển QG';

  const [seasonId, setSeasonId] = useState<string>('');
  const [scope, setScope] = useState<CareerScope>('club');
  const [compMode, setCompMode] = useState<'existing' | 'new'>('existing');
  const [competitionId, setCompetitionId] = useState<string>('');
  const [newCompName, setNewCompName] = useState<string>('');
  const [newCompType, setNewCompType] = useState<CompetitionType>('League');

  const [opponent, setOpponent] = useState<string>('');
  const [result, setResult] = useState<MatchResult>('W');
  const [score, setScore] = useState<string>('');
  const [goals, setGoals] = useState<number>(0);
  const [assists, setAssists] = useState<number>(0);
  const [rating, setRating] = useState<string>('7.5');
  const [role, setRole] = useState<MatchRole>('starter');
  const [tags, setTags] = useState<MatchTag[]>([]);
  const [notes, setNotes] = useState<string>('');

  const selectedSeason = useMemo(
    () => sortedSeasons.find((s) => s.id === seasonId) ?? latestSeason,
    [sortedSeasons, seasonId, latestSeason]
  );

  const scopedExistingComps = useMemo(() => {
    if (!selectedSeason) return [];
    return selectedSeason.competitions.filter(
      (c) => getCompetitionScope(c) === scope
    );
  }, [selectedSeason, scope]);

  // Initialize form whenever modal opens
  useEffect(() => {
    if (!quickLogModal.open) return;

    const editing = quickLogModal.editing;
    if (editing) {
      setSeasonId(editing.seasonId);
      setScope(editing.scope);
      setCompMode('existing');
      setCompetitionId(editing.competitionId);
      setNewCompName('');
      setNewCompType(editing.competitionType);
      setOpponent(editing.log.opponent ?? '');
      setResult(editing.log.result);
      setScore(editing.log.score ?? '');
      setGoals(editing.log.goals);
      setAssists(editing.log.assists);
      setRating(editing.log.rating > 0 ? String(editing.log.rating) : '');
      setRole(editing.log.role);
      setTags([...editing.log.tags]);
      setNotes(editing.log.notes ?? '');
      return;
    }

    const initSeason =
      sortedSeasons.find((s) => s.id === quickLogModal.presetSeasonId) ??
      latestSeason;
    const initSeasonId = initSeason?.id ?? '';
    const initScope: CareerScope = quickLogModal.presetScope ?? 'club';

    setSeasonId(initSeasonId);
    setScope(initScope);

    const matchingComps = (initSeason?.competitions ?? []).filter(
      (c) => getCompetitionScope(c) === initScope
    );

    if (
      quickLogModal.presetCompetitionId &&
      matchingComps.some((c) => c.id === quickLogModal.presetCompetitionId)
    ) {
      setCompMode('existing');
      setCompetitionId(quickLogModal.presetCompetitionId);
    } else if (matchingComps.length > 0) {
      setCompMode('existing');
      setCompetitionId(matchingComps[0].id);
    } else {
      setCompMode('new');
      setCompetitionId('');
    }

    setNewCompName('');
    setNewCompType(initScope === 'national' ? 'National Team' : 'League');
    setOpponent('');
    setResult('W');
    setScore('');
    setGoals(0);
    setAssists(0);
    setRating('7.5');
    setRole('starter');
    setTags([]);
    setNotes('');
  }, [quickLogModal, sortedSeasons, latestSeason]);

  // Keep competitionId valid when season or scope changes
  useEffect(() => {
    if (!quickLogModal.open) return;
    if (compMode === 'existing') {
      if (scopedExistingComps.length === 0) {
        setCompMode('new');
        setCompetitionId('');
      } else if (!scopedExistingComps.some((c) => c.id === competitionId)) {
        setCompetitionId(scopedExistingComps[0].id);
      }
    }
  }, [quickLogModal.open, compMode, scopedExistingComps, competitionId]);

  const handleScopeSwitch = (nextScope: CareerScope) => {
    setScope(nextScope);
    const nextComps = (selectedSeason?.competitions ?? []).filter(
      (c) => getCompetitionScope(c) === nextScope
    );
    if (nextComps.length > 0) {
      setCompMode('existing');
      setCompetitionId(nextComps[0].id);
    } else {
      setCompMode('new');
      setCompetitionId('');
    }
    setNewCompType(
      nextScope === 'national'
        ? 'National Team'
        : inferCompetitionTypeFromName(newCompName, 'club')
    );
  };

  const handleNewCompNameChange = (value: string) => {
    setNewCompName(value);
    const inferred = inferCompetitionTypeFromName(value);
    setNewCompType(inferred);
    const inferredScope = getCompetitionScope({ type: inferred });
    if (value.trim().length >= 3 && inferredScope !== scope) {
      setScope(inferredScope);
    }
  };

  const handleNewCompTypeChange = (type: CompetitionType) => {
    setNewCompType(type);
    setScope(getCompetitionScope({ type }));
  };

  const toggleTag = (tag: MatchTag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Live preview of updated competition stats
  const previewText = useMemo(() => {
    const parsedRating = Math.max(0, Math.min(10, Number(rating) || 0));
    const targetComp =
      compMode === 'existing'
        ? selectedSeason?.competitions.find((c) => c.id === competitionId)
        : undefined;

    if (!targetComp) {
      const label =
        newCompName.trim() ||
        (scope === 'national' ? 'Giải ĐTQG mới' : 'Giải CLB mới');
      return `Tạo mới "${label}": 1 trận · ${goals} bàn · ${assists} KT${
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

    return `${targetComp.name}: ${curr.appearances}→${nextMatches} trận · ${curr.goals}→${nextGoals} bàn · ${curr.assists}→${nextAssists} KT${
      nextAvg > 0 ? ` · TB ${nextAvg.toFixed(2)}` : ''
    }`;
  }, [
    compMode,
    selectedSeason,
    competitionId,
    newCompName,
    scope,
    goals,
    assists,
    rating,
    quickLogModal.editing,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRating = Math.max(0, Math.min(10, Number(rating) || 0));
    const resolvedType: CompetitionType =
      scope === 'national' ? 'National Team' : newCompType;

    if (compMode === 'new' && !newCompName.trim()) {
      return;
    }

    logBalMatch(save.id, {
      seasonId: selectedSeason?.id,
      competitionId: compMode === 'existing' ? competitionId : undefined,
      newCompetitionName:
        compMode === 'new' ? newCompName.trim() : undefined,
      newCompetitionType: compMode === 'new' ? resolvedType : undefined,
      match: {
        opponent: opponent.trim() || undefined,
        result,
        score: score.trim() || undefined,
        goals,
        assists,
        rating: parsedRating,
        role,
        tags,
        notes: notes.trim() || undefined,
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

  const seasonLabelCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of sortedSeasons) {
      counts.set(s.seasonLabel, (counts.get(s.seasonLabel) ?? 0) + 1);
    }
    return counts;
  }, [sortedSeasons]);

  return (
    <Modal
      open={quickLogModal.open}
      onClose={closeQuickLogModal}
      title={quickLogModal.editing ? 'Sửa trận đấu đã ghi' : 'Ghi nhanh trận đấu'}
      subtitle="Số liệu giải đấu, mùa giải, KPI và kỷ lục sẽ tự động cộng dồn chính xác."
      maxWidthClass="max-w-2xl"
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
              {quickLogModal.editing ? 'Cập nhật trận' : 'Lưu trận đấu'}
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
        {/* Row 1: Season & Scope */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Mùa giải
            </label>
            {sortedSeasons.length > 0 ? (
              <select
                className="cv-input py-1.5 text-xs font-medium"
                value={selectedSeason?.id ?? ''}
                onChange={(e) => setSeasonId(e.target.value)}
              >
                {[...sortedSeasons].reverse().map((s) => {
                  const dup = (seasonLabelCounts.get(s.seasonLabel) ?? 0) > 1;
                  return (
                    <option key={s.id} value={s.id}>
                      {s.seasonLabel}
                      {s.club
                        ? ` — ${s.club}${dup ? '' : ''}`
                        : ''}
                    </option>
                  );
                })}
              </select>
            ) : (
              <div className="rounded-sm border border-line bg-canvas px-3 py-1.5 text-xs text-ink-secondary">
                Tự tạo Mùa 1 ({save.playerProfile.currentClub || 'CLB'})
              </div>
            )}
          </div>

          <div className="sm:col-span-5">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Phạm vi thi đấu
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-sm border border-line bg-canvas p-0.5">
              <button
                type="button"
                onClick={() => handleScopeSwitch('club')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  scope === 'club'
                    ? 'bg-ink text-surface'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                CLB
              </button>
              <button
                type="button"
                onClick={() => handleScopeSwitch('national')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  scope === 'national'
                    ? 'bg-accent text-accent-contrast'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                ĐTQG
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Competition selector (chips + inline create) */}
        <div className="space-y-2 rounded-sm border border-line bg-canvas/50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Giải đấu (
              {scope === 'national'
                ? nationalTeamName
                : selectedSeason?.club || save.playerProfile.currentClub || 'CLB'}
              )
            </span>
            {scopedExistingComps.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (compMode === 'existing') {
                    setCompMode('new');
                    setNewCompName('');
                    setNewCompType(
                      scope === 'national' ? 'National Team' : 'League'
                    );
                  } else {
                    setCompMode('existing');
                    setCompetitionId(scopedExistingComps[0].id);
                  }
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
              >
                {compMode === 'existing' ? (
                  <>
                    <Plus className="h-3 w-3" />
                    Tạo giải mới ngay tại đây
                  </>
                ) : (
                  'Chọn giải có sẵn'
                )}
              </button>
            )}
          </div>

          {compMode === 'existing' && scopedExistingComps.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {scopedExistingComps.map((comp) => {
                const active = competitionId === comp.id;
                const stats = computeCompetitionStats(comp);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setCompetitionId(comp.id)}
                    className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    <span>{comp.name}</span>
                    <span
                      className={`cv-num ml-1.5 font-mono text-[10px] ${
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
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <input
                    type="text"
                    required
                    className="cv-input py-1.5 text-xs"
                    value={newCompName}
                    onChange={(e) => handleNewCompNameChange(e.target.value)}
                    placeholder={
                      scope === 'national'
                        ? 'VD: World Cup Qualifiers, Friendlies, Asian Cup...'
                        : 'VD: Championship, FA Cup, Champions League...'
                    }
                  />
                </div>
                <div className="sm:col-span-5">
                  <select
                    className="cv-input py-1.5 text-xs"
                    value={newCompType}
                    onChange={(e) =>
                      handleNewCompTypeChange(e.target.value as CompetitionType)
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

              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 font-mono text-[10px] text-ink-muted">
                  Gợi ý:
                </span>
                {(scope === 'national'
                  ? NT_COMP_SUGGESTIONS
                  : CLUB_COMP_SUGGESTIONS
                ).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => handleNewCompNameChange(sug)}
                    className="rounded-sm border border-line bg-surface px-2 py-0.5 text-[11px] text-ink-secondary hover:border-line-strong hover:text-ink"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Row 3: Opponent, Result, Score */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Đối thủ (tùy chọn)
            </label>
            <input
              type="text"
              list="career-vault-opponents"
              className="cv-input py-1.5 text-xs"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              placeholder={
                scope === 'national'
                  ? 'VD: Thái Lan, Nhật Bản...'
                  : 'VD: Leeds United, Arsenal...'
              }
            />
            <datalist id="career-vault-opponents">
              {recentOpponents.map((opp) => (
                <option key={opp} value={opp} />
              ))}
            </datalist>
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Kết quả
            </label>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  {
                    id: 'W',
                    label: 'Thắng',
                    activeClass:
                      'border-accent bg-accent text-accent-contrast font-semibold',
                  },
                  {
                    id: 'D',
                    label: 'Hòa',
                    activeClass:
                      'border-ink bg-ink text-surface font-semibold',
                  },
                  {
                    id: 'L',
                    label: 'Bại',
                    activeClass:
                      'border-danger bg-danger text-white font-semibold',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setResult(opt.id)}
                  className={`rounded-sm border py-1.5 text-xs transition-colors ${
                    result === opt.id
                      ? opt.activeClass
                      : 'border-line bg-surface text-ink-secondary hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Tỷ số (tùy chọn)
            </label>
            <input
              type="text"
              className="cv-input cv-num py-1.5 font-mono text-xs"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="2-1"
            />
          </div>
        </div>

        {/* Row 4: Goals, Assists, Rating, Role */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Goals */}
          <div className="rounded-sm border border-line bg-surface p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Bàn thắng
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

          {/* Assists */}
          <div className="rounded-sm border border-line bg-surface p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                Kiến tạo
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

        {/* Row 5: Match Rating & Starter/Sub */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Điểm trận (0 – 10)
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                className="cv-input cv-num w-20 py-1.5 font-mono text-xs font-bold"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                placeholder="7.5"
              />
              <div className="flex flex-wrap items-center gap-1">
                {QUICK_RATINGS.map((r) => {
                  const active = Math.abs(Number(rating) - r) < 0.01;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRating(r.toFixed(1))}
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

          <div className="sm:col-span-5">
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Vai trò
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setRole('starter')}
                className={`rounded-sm border py-1.5 text-xs font-semibold transition-colors ${
                  role === 'starter'
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line bg-surface text-ink-secondary hover:text-ink'
                }`}
              >
                Đá chính
              </button>
              <button
                type="button"
                onClick={() => setRole('sub')}
                className={`rounded-sm border py-1.5 text-xs font-semibold transition-colors ${
                  role === 'sub'
                    ? 'border-ink bg-ink text-surface'
                    : 'border-line bg-surface text-ink-secondary hover:text-ink'
                }`}
              >
                Dự bị
              </button>
            </div>
          </div>
        </div>

        {/* Row 6: Quick Tags & Short Note */}
        <div className="space-y-2.5">
          <div>
            <span className="mb-1.5 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              <Sparkles className="h-3 w-3" />
              Tag nhanh (tùy chọn)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TAG_OPTIONS.map((tag) => {
                const Icon = tag.icon;
                const active = tags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[var(--cv-gold-border)] bg-gold-soft text-gold font-semibold'
                        : 'border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              Ghi chú 1 dòng (tùy chọn)
            </label>
            <input
              type="text"
              className="cv-input py-1.5 text-xs"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="VD: Cứu đội phút 90+, sút xa cháy lưới, hat-trick đầu tiên..."
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
