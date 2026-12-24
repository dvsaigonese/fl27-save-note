import type {
  BalSeasonRecord,
  CompetitionStat,
  ComputedBalSeason,
  ManagerSeasonRecord,
  TrophyAward,
} from '../types';
import { computeBalSeason, computeManagerSeasonDerived } from './stats';

export type BalSortKey =
  | 'chrono_asc'
  | 'chrono_desc'
  | 'goals_desc'
  | 'assists_desc'
  | 'ga_desc'
  | 'apps_desc'
  | 'rating_desc'
  | 'ovr_desc';

export interface BalFilterState {
  club: string; // 'ALL' or club name
  competition: string; // 'ALL', 'TYPE:League', or exact competition name
  seasonId: string; // 'ALL' or season.id
  onlyWithTrophies: boolean;
  minGoals: number;
  minAssists: number;
  sortBy: BalSortKey;
}

export const DEFAULT_BAL_FILTER: BalFilterState = {
  club: 'ALL',
  competition: 'ALL',
  seasonId: 'ALL',
  onlyWithTrophies: false,
  minGoals: 0,
  minAssists: 0,
  sortBy: 'chrono_desc',
};

export interface FilteredBalSeasonItem extends ComputedBalSeason {
  trophies: TrophyAward[];
  matchedCompetitions: CompetitionStat[];
  ovrDelta: number | null;
  clubChangedFrom: string | null;
}

export interface FilteredBalSummary {
  seasonsCount: number;
  appearances: number;
  goals: number;
  assists: number;
  totalGA: number;
  gaPerMatch: number;
  goalsPerMatch: number;
  avgRating: number;
  trophiesCount: number;
  isFiltered: boolean;
}

/**
 * Matches TrophyAward entries belonging to a given season record.
 * Handles exact seasonLabel matches as well as "Mùa 2" / "2027/28" tokens safely.
 */
export function getTrophiesForSeason(
  seasonLabel: string,
  seasonNumber: number,
  trophies: TrophyAward[]
): TrophyAward[] {
  const normSeason = seasonLabel.trim().toLowerCase();
  const yearMatch = normSeason.match(/20\d{2}\s*\/\s*\d{2,4}/);
  const yearToken = yearMatch ? yearMatch[0].replace(/\s+/g, '') : null;
  const seasonNumRegex = new RegExp(`(?:^|\\D)(?:mùa|season|s)\\s*${seasonNumber}(?:\\D|$)`, 'i');

  return trophies.filter((tr) => {
    const normTrophy = tr.seasonLabel.trim().toLowerCase();
    if (!normTrophy) return false;
    if (normTrophy === normSeason) return true;
    if (yearToken && normTrophy.replace(/\s+/g, '').includes(yearToken)) {
      return true;
    }
    if (seasonNumRegex.test(normTrophy)) return true;
    return false;
  });
}

export function extractBalFilterOptions(seasons: BalSeasonRecord[]) {
  const clubs = new Set<string>();
  const competitionNames = new Set<string>();
  const competitionTypes = new Set<string>();

  for (const s of seasons) {
    if (s.club.trim()) clubs.add(s.club.trim());
    for (const c of s.competitions) {
      if (c.name.trim()) competitionNames.add(c.name.trim());
      if (c.type) competitionTypes.add(c.type);
    }
  }

  return {
    clubs: Array.from(clubs),
    competitionNames: Array.from(competitionNames),
    competitionTypes: Array.from(competitionTypes),
  };
}

export function isBalFilterActive(filter: BalFilterState): boolean {
  return (
    filter.club !== 'ALL' ||
    filter.competition !== 'ALL' ||
    filter.seasonId !== 'ALL' ||
    filter.onlyWithTrophies ||
    filter.minGoals > 0 ||
    filter.minAssists > 0
  );
}

export function filterAndSortBalSeasons(
  seasons: BalSeasonRecord[],
  trophies: TrophyAward[],
  filter: BalFilterState
): { items: FilteredBalSeasonItem[]; summary: FilteredBalSummary } {
  // Always compute chronological context first (OVR delta & club transfers across full career)
  const chrono = [...seasons].sort((a, b) => a.seasonNumber - b.seasonNumber);
  const ovrDeltaMap = new Map<string, number | null>();
  const clubChangeMap = new Map<string, string | null>();

  for (let i = 0; i < chrono.length; i++) {
    const curr = chrono[i];
    const prev = i > 0 ? chrono[i - 1] : null;
    ovrDeltaMap.set(curr.id, prev ? curr.endOvr - prev.endOvr : null);
    const prevClub = prev?.club.trim() || '';
    const currClub = curr.club.trim() || '';
    clubChangeMap.set(
      curr.id,
      prevClub && currClub && prevClub.toLowerCase() !== currClub.toLowerCase()
        ? prevClub
        : null
    );
  }

  const enriched: FilteredBalSeasonItem[] = [];

  for (const season of chrono) {
    if (filter.seasonId !== 'ALL' && season.id !== filter.seasonId) continue;
    if (
      filter.club !== 'ALL' &&
      season.club.trim().toLowerCase() !== filter.club.trim().toLowerCase()
    ) {
      continue;
    }

    const seasonTrophies = getTrophiesForSeason(
      season.seasonLabel,
      season.seasonNumber,
      trophies
    );
    if (filter.onlyWithTrophies && seasonTrophies.length === 0) continue;

    // Competition-level scoping
    let computed: ComputedBalSeason;
    let matchedCompetitions = season.competitions;

    if (filter.competition !== 'ALL') {
      const isTypeFilter = filter.competition.startsWith('TYPE:');
      const targetVal = isTypeFilter
        ? filter.competition.slice(5)
        : filter.competition.toLowerCase();

      matchedCompetitions = season.competitions.filter((c) =>
        isTypeFilter ? c.type === targetVal : c.name.trim().toLowerCase() === targetVal
      );

      if (matchedCompetitions.length === 0) continue;

      computed = computeBalSeason({
        ...season,
        competitions: matchedCompetitions,
      });
    } else {
      computed = computeBalSeason(season);
    }

    if (filter.minGoals > 0 && computed.goals < filter.minGoals) continue;
    if (filter.minAssists > 0 && computed.assists < filter.minAssists) continue;

    enriched.push({
      ...computed,
      trophies: seasonTrophies,
      matchedCompetitions,
      ovrDelta: ovrDeltaMap.get(season.id) ?? null,
      clubChangedFrom: clubChangeMap.get(season.id) ?? null,
    });
  }

  // Sort items
  enriched.sort((a, b) => {
    switch (filter.sortBy) {
      case 'chrono_desc':
        return b.season.seasonNumber - a.season.seasonNumber;
      case 'goals_desc':
        return b.goals - a.goals || b.totalGA - a.totalGA;
      case 'assists_desc':
        return b.assists - a.assists || b.totalGA - a.totalGA;
      case 'ga_desc':
        return b.totalGA - a.totalGA || b.goals - a.goals;
      case 'apps_desc':
        return b.appearances - a.appearances;
      case 'rating_desc':
        return b.avgRating - a.avgRating;
      case 'ovr_desc':
        return b.season.endOvr - a.season.endOvr;
      case 'chrono_asc':
      default:
        return a.season.seasonNumber - b.season.seasonNumber;
    }
  });

  // Live filtered summary
  let appearances = 0;
  let goals = 0;
  let assists = 0;
  let weightedRatingSum = 0;
  let ratingWeight = 0;
  const trophyIds = new Set<string>();

  for (const item of enriched) {
    appearances += item.appearances;
    goals += item.goals;
    assists += item.assists;
    if (item.appearances > 0 && item.avgRating > 0) {
      weightedRatingSum += item.avgRating * item.appearances;
      ratingWeight += item.appearances;
    }
    for (const tr of item.trophies) trophyIds.add(tr.id);
  }

  const totalGA = goals + assists;

  return {
    items: enriched,
    summary: {
      seasonsCount: enriched.length,
      appearances,
      goals,
      assists,
      totalGA,
      gaPerMatch: appearances > 0 ? totalGA / appearances : 0,
      goalsPerMatch: appearances > 0 ? goals / appearances : 0,
      avgRating:
        ratingWeight > 0
          ? Number((weightedRatingSum / ratingWeight).toFixed(2))
          : 0,
      trophiesCount: trophyIds.size,
      isFiltered: isBalFilterActive(filter),
    },
  };
}

/* ==================== MANAGER MODE FILTERS ==================== */

export type ManagerSortKey =
  | 'chrono_asc'
  | 'chrono_desc'
  | 'winrate_desc'
  | 'gd_desc'
  | 'wins_desc'
  | 'played_desc'
  | 'gf_desc';

export interface ManagerFilterState {
  club: string;
  seasonId: string;
  onlyWithTrophies: boolean;
  minWins: number;
  sortBy: ManagerSortKey;
}

export const DEFAULT_MANAGER_FILTER: ManagerFilterState = {
  club: 'ALL',
  seasonId: 'ALL',
  onlyWithTrophies: false,
  minWins: 0,
  sortBy: 'chrono_desc',
};

export interface FilteredManagerSeasonItem {
  season: ManagerSeasonRecord;
  played: number;
  winRate: number;
  goalDiff: number;
  trophies: TrophyAward[];
  clubChangedFrom: string | null;
}

export interface FilteredManagerSummary {
  seasonsCount: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  pointsPerGame: number;
  trophiesCount: number;
  isFiltered: boolean;
}

export function isManagerFilterActive(filter: ManagerFilterState): boolean {
  return (
    filter.club !== 'ALL' ||
    filter.seasonId !== 'ALL' ||
    filter.onlyWithTrophies ||
    filter.minWins > 0
  );
}

export function filterAndSortManagerSeasons(
  seasons: ManagerSeasonRecord[],
  trophies: TrophyAward[],
  filter: ManagerFilterState
): { items: FilteredManagerSeasonItem[]; summary: FilteredManagerSummary } {
  const chrono = [...seasons].sort((a, b) => a.seasonNumber - b.seasonNumber);
  const clubChangeMap = new Map<string, string | null>();
  for (let i = 0; i < chrono.length; i++) {
    const prevClub = i > 0 ? chrono[i - 1].club.trim() : '';
    const currClub = chrono[i].club.trim();
    clubChangeMap.set(
      chrono[i].id,
      prevClub && currClub && prevClub.toLowerCase() !== currClub.toLowerCase()
        ? prevClub
        : null
    );
  }

  const items: FilteredManagerSeasonItem[] = [];
  for (const season of chrono) {
    if (filter.seasonId !== 'ALL' && season.id !== filter.seasonId) continue;
    if (
      filter.club !== 'ALL' &&
      season.club.trim().toLowerCase() !== filter.club.trim().toLowerCase()
    ) {
      continue;
    }
    const seasonTrophies = getTrophiesForSeason(
      season.seasonLabel,
      season.seasonNumber,
      trophies
    );
    if (filter.onlyWithTrophies && seasonTrophies.length === 0) continue;
    if (filter.minWins > 0 && season.wins < filter.minWins) continue;

    const derived = computeManagerSeasonDerived(season);
    items.push({
      season,
      played: derived.played,
      winRate: derived.winRate,
      goalDiff: derived.goalDiff,
      trophies: seasonTrophies,
      clubChangedFrom: clubChangeMap.get(season.id) ?? null,
    });
  }

  items.sort((a, b) => {
    switch (filter.sortBy) {
      case 'chrono_desc':
        return b.season.seasonNumber - a.season.seasonNumber;
      case 'winrate_desc':
        return b.winRate - a.winRate;
      case 'gd_desc':
        return b.goalDiff - a.goalDiff;
      case 'wins_desc':
        return b.season.wins - a.season.wins;
      case 'played_desc':
        return b.played - a.played;
      case 'gf_desc':
        return b.season.goalsFor - a.season.goalsFor;
      case 'chrono_asc':
      default:
        return a.season.seasonNumber - b.season.seasonNumber;
    }
  });

  let played = 0;
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  const trophyIds = new Set<string>();

  for (const item of items) {
    played += item.played;
    wins += item.season.wins;
    draws += item.season.draws;
    losses += item.season.losses;
    goalsFor += item.season.goalsFor;
    goalsAgainst += item.season.goalsAgainst;
    for (const tr of item.trophies) trophyIds.add(tr.id);
  }

  return {
    items,
    summary: {
      seasonsCount: items.length,
      played,
      wins,
      draws,
      losses,
      winRate: played > 0 ? Number(((wins / played) * 100).toFixed(1)) : 0,
      goalsFor,
      goalsAgainst,
      goalDiff: goalsFor - goalsAgainst,
      pointsPerGame:
        played > 0 ? Number(((wins * 3 + draws) / played).toFixed(2)) : 0,
      trophiesCount: trophyIds.size,
      isFiltered: isManagerFilterActive(filter),
    },
  };
}
