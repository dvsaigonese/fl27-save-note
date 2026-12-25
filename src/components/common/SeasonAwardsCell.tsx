import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Flag, Shield, Star, Trophy } from 'lucide-react';
import { findCatalogEntry } from '../../data/trophyCatalog';
import { getTrophyScope } from '../../store';
import type { TrophyAward } from '../../types';
import { TrophyLogo } from './TrophyLogo';

/**
 * Derives a concise, instantly recognizable label for individual awards
 * so two awards sharing the same competition logo (e.g., PL Golden Boot & PL TOTS)
 * are immediately distinguishable at a glance.
 */
export function getIndividualAwardShortLabel(award: TrophyAward): string {
  const raw = award.name.trim();
  const lower = raw.toLowerCase();

  // Exact/high-signal patterns first (order matters: specific before generic)
  if (/ballon\s*d['’]?or|quả bóng vàng|qua bong vang/i.test(lower)) {
    return "Ballon d'Or";
  }
  if (/fifa\s+the\s+best|\bthe\s+best\b/i.test(lower)) {
    return 'The Best';
  }
  if (/golden\s+shoe|chiếc giày vàng châu âu|chiec giay vang chau au/i.test(lower)) {
    return 'Golden Shoe';
  }
  if (/golden\s+boot|chiếc giày vàng|chiec giay vang/i.test(lower)) {
    return 'Golden Boot';
  }
  if (/golden\s+glove|găng tay vàng|gang tay vang/i.test(lower)) {
    return 'Golden Glove';
  }
  if (/golden\s+boy/i.test(lower)) {
    return 'Golden Boy';
  }
  if (/pusk[áa]s/i.test(lower)) {
    return 'Puskás';
  }
  if (/\btots\b|team\s+of\s+the\s+season|đội hình tiêu biểu mùa|doi hinh tieu bieu mua/i.test(lower)) {
    return 'TOTS';
  }
  if (/\btoty\b|team\s+of\s+the\s+year|đội hình tiêu biểu năm|đội hình tiêu biểu|doi hinh tieu bieu/i.test(lower)) {
    return 'TOTY';
  }
  if (/\bypots\b|young\s+player\s+of\s+the\s+season|cầu thủ trẻ xuất sắc/i.test(lower)) {
    return 'YPOTS';
  }
  if (/\bpotm\b|player\s+of\s+the\s+month|cầu thủ xuất sắc nhất tháng/i.test(lower)) {
    return 'POTM';
  }
  if (/\bpots\b|player\s+of\s+the\s+season|cầu thủ xuất sắc nhất mùa/i.test(lower)) {
    return 'POTS';
  }
  if (/\bpoty\b|player\s+of\s+the\s+year|cầu thủ xuất sắc nhất năm/i.test(lower)) {
    return 'POTY';
  }
  if (/\bmots\b|manager\s+of\s+the\s+season|hlv xuất sắc nhất mùa/i.test(lower)) {
    return 'MOTS';
  }
  if (/\bmotm\b|manager\s+of\s+the\s+month/i.test(lower)) {
    return 'MOTM';
  }
  if (/playmaker|vua kiến tạo|vua kien tao|top\s+assist|most\s+assist/i.test(lower)) {
    return 'Playmaker';
  }
  if (/pichichi/i.test(lower)) {
    return 'Pichichi';
  }
  if (/capocannoniere/i.test(lower)) {
    return 'Capocannoniere';
  }
  if (/top\s+scorer/i.test(lower)) {
    return 'Top Scorer';
  }
  if (/vua phá lưới|vua pha luoi/i.test(lower)) {
    return 'Vua phá lưới';
  }
  if (/\bmvp\b/i.test(lower)) {
    return 'MVP';
  }

  // Fallback to catalog shortName ONLY if catalog entry itself is an individual award
  const catalogEntry = findCatalogEntry({
    presetId: award.presetId,
    name: award.name,
  });
  if (catalogEntry && catalogEntry.category === 'individual' && catalogEntry.shortName) {
    return catalogEntry.shortName;
  }

  // Strip common league prefixes for custom awards so the distinguishing suffix shines
  const stripped = raw
    .replace(
      /^(?:premier\s+league|epl|pl|uefa\s+champions\s+league|ucl|uefa\s+europa\s+league|uel|uefa\s+conference\s+league|uecl|la\s+liga|serie\s+a|bundesliga|ligue\s+1|fa\s+cup|fifa\s+world\s+cup|world\s+cup|uefa|fifa)\s*[-:–]?\s*/i,
      ''
    )
    .trim();

  const candidate = stripped.length >= 2 ? stripped : raw;
  return candidate.length > 16 ? `${candidate.slice(0, 15).trim()}…` : candidate;
}

interface TooltipCoords {
  top: number;
  left: number;
  placeBelow: boolean;
}

interface AwardBadgeItemProps {
  award: TrophyAward;
  nationalTeamName?: string;
  variant: 'table' | 'timeline';
}

function AwardBadgeItem({
  award,
  nationalTeamName,
  variant,
}: AwardBadgeItemProps) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);

  const btnRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const isOpen = hovered || pinned;
  const isIndividual = award.category === 'individual';
  const scope = getTrophyScope(award, nationalTeamName);
  const shortLabel = isIndividual
    ? getIndividualAwardShortLabel(award)
    : undefined;

  const updatePosition = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const tooltipW = 264;
    const placeBelow = rect.top < 150;
    const rawLeft = rect.left + rect.width / 2 - tooltipW / 2;
    const clampedLeft = Math.max(
      12,
      Math.min(rawLeft, window.innerWidth - tooltipW - 12)
    );
    setCoords({
      top: placeBelow ? rect.bottom + 8 : rect.top - 8,
      left: clampedLeft,
      placeBelow,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleScrollOrResize = () => updatePosition();
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!pinned) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        btnRef.current?.contains(target) ||
        tooltipRef.current?.contains(target)
      ) {
        return;
      }
      setPinned(false);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false);
        setHovered(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [pinned]);

  const ariaLabel = `${award.name} (${
    isIndividual ? 'Danh hiệu Cá nhân' : 'Danh hiệu Tập thể'
  }) — ${award.seasonLabel}`;

  return (
    <>
      {isIndividual ? (
        <button
          ref={btnRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPinned((prev) => !prev);
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          className={`inline-flex items-center gap-1.5 rounded-sm border border-[var(--cv-amber-border)] bg-[var(--cv-amber-soft)] transition-colors hover:border-[var(--cv-amber)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--cv-amber)] ${
            variant === 'timeline'
              ? 'py-1 pl-1.5 pr-2.5'
              : 'h-7 pl-1 pr-2'
          } ${pinned ? 'ring-1 ring-[var(--cv-amber)]' : ''}`}
        >
          <TrophyLogo
            presetId={award.presetId}
            name={award.name}
            imageUrl={award.imageUrl}
            size={variant === 'timeline' ? 'xs' : '2xs'}
            hideTitle
            className="border-[var(--cv-amber-border)]/50"
          />
          <Star
            className="h-2.5 w-2.5 shrink-0 fill-[var(--cv-amber)] text-[var(--cv-amber)]"
            aria-hidden="true"
          />
          <span
            className={`truncate font-mono font-semibold leading-none tracking-tight text-[var(--cv-amber)] ${
              variant === 'timeline'
                ? 'max-w-[180px] text-[11px]'
                : 'max-w-[108px] text-[10px]'
            }`}
          >
            {variant === 'timeline' ? award.name : shortLabel}
          </span>
        </button>
      ) : variant === 'timeline' ? (
        <button
          ref={btnRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPinned((prev) => !prev);
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          className={`inline-flex items-center gap-2 rounded-sm border border-line bg-surface py-1 pl-1.5 pr-3 text-left transition-colors hover:border-line-strong focus:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
            pinned ? 'border-line-strong ring-1 ring-accent/50' : ''
          }`}
        >
          <TrophyLogo
            presetId={award.presetId}
            name={award.name}
            imageUrl={award.imageUrl}
            size="xs"
            hideTitle
          />
          <div className="leading-tight">
            <div className="text-xs font-semibold text-ink">{award.name}</div>
            {award.club && award.club !== '—' && (
              <div className="text-[10px] text-ink-muted">{award.club}</div>
            )}
          </div>
        </button>
      ) : (
        <button
          ref={btnRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPinned((prev) => !prev);
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-line bg-logo-plate p-0.5 transition-colors hover:border-line-strong focus:outline-none focus-visible:ring-1 focus-visible:ring-accent ${
            pinned ? 'border-line-strong ring-1 ring-accent/60' : ''
          }`}
        >
          <TrophyLogo
            presetId={award.presetId}
            name={award.name}
            imageUrl={award.imageUrl}
            size="xs"
            hideTitle
            className="h-full w-full border-0 bg-transparent p-0.5"
          />
        </button>
      )}

      {isOpen &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: 264,
              transform: coords.placeBelow ? undefined : 'translateY(-100%)',
            }}
            className={`z-[60] rounded-md border bg-surface p-3 text-left shadow-[var(--cv-shadow-popover)] ${
              isIndividual
                ? 'border-[var(--cv-amber-border)]'
                : 'border-line-strong'
            } ${pinned ? 'pointer-events-auto' : 'pointer-events-none'}`}
          >
            <div className="flex items-start gap-2.5">
              <TrophyLogo
                presetId={award.presetId}
                name={award.name}
                imageUrl={award.imageUrl}
                size="sm"
                hideTitle
                className={
                  isIndividual
                    ? 'border-[var(--cv-amber-border)]/70'
                    : undefined
                }
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
                      isIndividual
                        ? 'border-[var(--cv-amber-border)] bg-[var(--cv-amber-soft)] text-[var(--cv-amber)]'
                        : 'border-line bg-elevated text-ink-secondary'
                    }`}
                  >
                    {isIndividual ? (
                      <>
                        <Star className="h-2.5 w-2.5 fill-current" />
                        Cá nhân
                      </>
                    ) : (
                      <>
                        <Trophy className="h-2.5 w-2.5" />
                        Tập thể
                      </>
                    )}
                  </span>
                  {scope === 'national' ? (
                    <span className="inline-flex items-center gap-0.5 rounded-sm border border-[var(--cv-accent-border)] bg-accent-soft px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-accent">
                      <Flag className="h-2 w-2" />
                      ĐTQG
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 rounded-sm border border-line bg-canvas px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase text-ink-muted">
                      <Shield className="h-2 w-2" />
                      CLB
                    </span>
                  )}
                </div>

                <div className="text-xs font-bold leading-snug text-ink">
                  {award.name}
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-line pt-2 font-mono text-[10px]">
              <span className="text-ink-muted">{award.seasonLabel}</span>
              {award.club && award.club !== '—' && (
                <span className="truncate font-semibold text-ink">
                  {award.club}
                </span>
              )}
            </div>

            {award.notes && (
              <p className="mt-2 border-t border-line pt-2 text-[11px] leading-relaxed text-ink-secondary">
                {award.notes}
              </p>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

interface SeasonAwardsCellProps {
  trophies: TrophyAward[];
  nationalTeamName?: string;
  variant?: 'table' | 'timeline';
}

/**
 * Visually separates Team Trophies (crisp neutral plate) from Individual Awards
 * (amber hairline border + star + concise short label) with a vertical hairline divider
 * and rich hover/click tooltips.
 */
export function SeasonAwardsCell({
  trophies,
  nationalTeamName,
  variant = 'table',
}: SeasonAwardsCellProps) {
  if (trophies.length === 0) {
    return variant === 'table' ? (
      <span className="text-ink-muted">—</span>
    ) : null;
  }

  const teamAwards = trophies.filter((tr) => tr.category === 'team');
  const individualAwards = trophies.filter(
    (tr) => tr.category === 'individual'
  );
  const hasBoth = teamAwards.length > 0 && individualAwards.length > 0;

  return (
    <div
      className={`flex flex-wrap items-center ${
        variant === 'timeline' ? 'gap-x-2.5 gap-y-2' : 'gap-x-2 gap-y-1.5'
      }`}
    >
      {teamAwards.length > 0 && (
        <div
          className="inline-flex flex-wrap items-center gap-1.5"
          aria-label="Danh hiệu Tập thể"
        >
          {teamAwards.map((tr) => (
            <AwardBadgeItem
              key={tr.id}
              award={tr}
              nationalTeamName={nationalTeamName}
              variant={variant}
            />
          ))}
        </div>
      )}

      {individualAwards.length > 0 && (
        <div
          className={`inline-flex flex-wrap items-center gap-1.5 ${
            hasBoth ? 'border-l border-line-strong pl-2' : ''
          }`}
          aria-label="Danh hiệu Cá nhân"
        >
          {individualAwards.map((tr) => (
            <AwardBadgeItem
              key={tr.id}
              award={tr}
              nationalTeamName={nationalTeamName}
              variant={variant}
            />
          ))}
        </div>
      )}
    </div>
  );
}
