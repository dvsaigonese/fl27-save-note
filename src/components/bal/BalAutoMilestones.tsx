import type { BalAutoMilestones, CareerScopeFilter } from '../../types';

interface BalAutoMilestonesProps {
  milestones: BalAutoMilestones;
  scope: CareerScopeFilter;
}

const SCOPE_TAG: Record<CareerScopeFilter, string> = {
  all: 'TOÀN SỰ NGHIỆP',
  club: 'CÂU LẠC BỘ',
  national: 'ĐỘI TUYỂN QG',
};

export function BalAutoMilestones({
  milestones,
  scope,
}: BalAutoMilestonesProps) {
  const {
    bestScoringSeason,
    highestRatedMatch,
    bracesCount,
    hatTricksCount,
    motmCount,
    totalLoggedMatches,
    favoriteOpponent,
  } = milestones;

  return (
    <section className="cv-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/50 px-5 py-2.5">
        <span className="cv-kicker">
          / CAREER RECORDS · KỶ LỤC TỰ ĐỘNG · {SCOPE_TAG[scope]}
        </span>
        {totalLoggedMatches > 0 && (
          <span className="cv-num font-mono text-[10px] text-ink-muted">
            {totalLoggedMatches} TRẬN ĐÃ GHI LOG
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {/* 01 / Best Scoring Season */}
        <div className="px-5 py-3.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            01 / MÙA GHI BÀN ĐỈNH NHẤT
          </div>
          {bestScoringSeason ? (
            <>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="cv-num font-display text-2xl font-bold leading-none text-ink">
                  {bestScoringSeason.goals} BÀN
                </span>
                <span className="truncate text-xs font-medium text-accent">
                  {bestScoringSeason.seasonLabel}
                </span>
              </div>
              <div className="cv-num mt-1 truncate font-mono text-[11px] text-ink-muted">
                {bestScoringSeason.appearances} trận · {bestScoringSeason.assists}{' '}
                KT
                {bestScoringSeason.clubs ? ` · ${bestScoringSeason.clubs}` : ''}
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 font-display text-2xl font-bold leading-none text-ink-muted">
                —
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">
                Chưa có dữ liệu bàn thắng
              </div>
            </>
          )}
        </div>

        {/* 02 / Highest Rated Match */}
        <div className="border-t border-line px-5 py-3.5 sm:border-t-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            02 / TRẬN ĐẤU ĐIỂM CAO NHẤT
          </div>
          {highestRatedMatch ? (
            <>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="cv-num font-display text-2xl font-bold leading-none text-accent">
                  {highestRatedMatch.log.rating.toFixed(1)}
                </span>
                <span className="truncate text-xs font-medium text-ink">
                  {highestRatedMatch.log.opponent
                    ? `vs. ${highestRatedMatch.log.opponent}`
                    : highestRatedMatch.competitionName}
                </span>
              </div>
              <div className="cv-num mt-1 truncate font-mono text-[11px] text-ink-muted">
                {highestRatedMatch.log.goals}B · {highestRatedMatch.log.assists}KT
                {' · '}
                {highestRatedMatch.competitionName}
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 font-display text-2xl font-bold leading-none text-ink-muted">
                —
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">
                Ghi trận (phím N) để tự động tính
              </div>
            </>
          )}
        </div>

        {/* 03 / Braces & Hat-tricks */}
        <div className="border-t border-line px-5 py-3.5 lg:border-t-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            03 / CÚ ĐÚP & HAT-TRICK
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="cv-num font-display text-2xl font-bold leading-none text-ink">
              {bracesCount}
            </span>
            <span className="text-[11px] text-ink-secondary">Cú đúp</span>
            <span className="text-line-strong">·</span>
            <span className="cv-num font-display text-2xl font-bold leading-none text-gold">
              {hatTricksCount}
            </span>
            <span className="text-[11px] text-ink-secondary">Hat-trick</span>
          </div>
          <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
            {totalLoggedMatches > 0
              ? `${motmCount} MOTM · từ ${totalLoggedMatches} trận log`
              : 'Tính tự động từ Match Log'}
          </div>
        </div>

        {/* 04 / Favorite Opponent */}
        <div className="border-t border-line px-5 py-3.5 lg:border-t-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            04 / ĐỐI THỦ ƯA THÍCH NHẤT
          </div>
          {favoriteOpponent ? (
            <>
              <div className="mt-1 truncate font-display text-2xl font-bold leading-none text-ink">
                {favoriteOpponent.name}
              </div>
              <div className="cv-num mt-1 font-mono text-[11px] text-ink-muted">
                <strong className="text-accent">
                  {favoriteOpponent.goals} bàn
                </strong>
                {' · '}
                {favoriteOpponent.assists} KT ({favoriteOpponent.matches} trận)
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 font-display text-2xl font-bold leading-none text-ink-muted">
                —
              </div>
              <div className="mt-1 text-[11px] text-ink-muted">
                Ghi trận kèm đối thủ để thống kê
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
