import type {
  BalAutoMilestones,
  BalCareerSummary,
  BalChartPoint,
  BalSeasonRecord,
  CareerSave,
  CareerScope,
  CareerScopeFilter,
  CompetitionBaselineStats,
  CompetitionStat,
  CompetitionType,
  ComputedBalSeason,
  ComputedCompetitionStat,
  FlattenedMatchLog,
  GroupedTrophy,
  ManagerCareerSummary,
  ManagerSeasonRecord,
  MatchLogEntry,
  NationalTeamCompRow,
  NationalTeamSeasonGroup,
  TrophyAward,
  TrophyPreset,
} from '../types';

const NATIONAL_TROPHY_PRESET_IDS = new Set([
  'world-cup',
  'euro',
  'copa-america',
  'asian-cup',
]);

export function getCompetitionScope(
  comp: Pick<CompetitionStat, 'type'>
): CareerScope {
  return comp.type === 'National Team' ? 'national' : 'club';
}

function isNationalTournamentName(nameLower: string): boolean {
  if (
    nameLower.includes('club world cup') ||
    nameLower.includes('europa league') ||
    nameLower.includes('conference league') ||
    nameLower.includes('champions league') ||
    nameLower.includes('super cup')
  ) {
    return false;
  }

  const regexPatterns = [
    /\bworld cup\b/i,
    /\bwc qual/i,
    /\basian cup\b/i,
    /\buefa euro\b/i,
    /\beuro\s*(20\d{2}|qual|\b)/i,
    /\bcopa am[eé]rica\b/i,
    /\bnations league\b/i,
    /\baff\b/i,
    /\basean\b/i,
    /\bsea games\b/i,
    /\bfriendl(y|ies)\b/i,
    /\bolympic/i,
    /\bconfederations\b/i,
    /\bgold cup\b/i,
    /\bafcon\b/i,
    /\bnational team\b/i,
    /\binternational\b/i,
    /giao hữu|giao huu/i,
    /vòng loại|vong loai/i,
    /đtqg|dtqg/i,
    /đội tuyển|doi tuyen/i,
  ];

  return regexPatterns.some((re) => re.test(nameLower));
}

export function inferCompetitionTypeFromName(
  name: string,
  preferredScope?: CareerScope
): CompetitionType {
  if (preferredScope === 'national') {
    return 'National Team';
  }
  const lower = name.trim().toLowerCase();
  if (!lower) return 'League';

  if (isNationalTournamentName(lower)) {
    return 'National Team';
  }

  const continentalPatterns = [
    'champions league',
    'ucl',
    'europa league',
    'uel',
    'conference league',
    'uecl',
    'super cup',
    'siêu cúp châu',
    'sieu cup chau',
    'club world cup',
    'libertadores',
    'sudamericana',
    'afc champions',
    'c1',
    'c2',
    'c3',
  ];
  if (continentalPatterns.some((pattern) => lower.includes(pattern))) {
    return 'Continental';
  }

  const cupPatterns = [
    'cup',
    'cúp',
    'pokal',
    'copa del rey',
    'coppa',
    'coupe',
    'shield',
    'trophy',
    'play-off',
    'playoff',
    'siêu cúp',
    'sieu cup',
  ];
  if (cupPatterns.some((pattern) => lower.includes(pattern))) {
    return 'Cup';
  }

  return 'League';
}

export function getTrophyScope(
  award: TrophyAward,
  nationalTeamName?: string
): CareerScope {
  if (award.scope === 'club' || award.scope === 'national') {
    return award.scope;
  }

  if (award.presetId && NATIONAL_TROPHY_PRESET_IDS.has(award.presetId)) {
    return 'national';
  }

  const nameLower = award.name.trim().toLowerCase();
  const clubLower = award.club.trim().toLowerCase();
  const ntLower = (nationalTeamName ?? '').trim().toLowerCase();

  if (
    ntLower &&
    (clubLower === ntLower ||
      clubLower === `đt ${ntLower}` ||
      clubLower === `dt ${ntLower}` ||
      clubLower === `đtqg ${ntLower}` ||
      clubLower === `dtqg ${ntLower}` ||
      clubLower === `đội tuyển ${ntLower}`)
  ) {
    return 'national';
  }

  if (
    clubLower.includes('đtqg') ||
    clubLower.includes('dtqg') ||
    clubLower.includes('đội tuyển') ||
    clubLower.includes('doi tuyen') ||
    clubLower.startsWith('đt ') ||
    clubLower.startsWith('dt ')
  ) {
    return 'national';
  }

  if (isNationalTournamentName(nameLower)) {
    return 'national';
  }

  return 'club';
}

export function sortBalSeasonsChrono(
  seasons: BalSeasonRecord[]
): BalSeasonRecord[] {
  return [...seasons]
    .map((season, index) => ({ season, index }))
    .sort((a, b) => {
      if (a.season.seasonNumber !== b.season.seasonNumber) {
        return a.season.seasonNumber - b.season.seasonNumber;
      }
      const orderA = a.season.stintOrder ?? a.index;
      const orderB = b.season.stintOrder ?? b.index;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.season);
}

export function getCompetitionBaseline(
  comp: CompetitionStat
): CompetitionBaselineStats {
  if (comp.baselineStats) {
    return {
      matches: Math.max(0, Number(comp.baselineStats.matches) || 0),
      goals: Math.max(0, Number(comp.baselineStats.goals) || 0),
      assists: Math.max(0, Number(comp.baselineStats.assists) || 0),
      avgRating: Math.max(
        0,
        Math.min(10, Number(comp.baselineStats.avgRating) || 0)
      ),
    };
  }
  return {
    matches: Math.max(0, Number(comp.appearances) || 0),
    goals: Math.max(0, Number(comp.goals) || 0),
    assists: Math.max(0, Number(comp.assists) || 0),
    avgRating: Math.max(0, Math.min(10, Number(comp.avgRating) || 0)),
  };
}

export function computeCompetitionStats(
  comp: CompetitionStat
): ComputedCompetitionStat {
  const baseline = getCompetitionBaseline(comp);
  const matchLogs: MatchLogEntry[] = Array.isArray(comp.matchLogs)
    ? comp.matchLogs
    : [];

  let loggedGoals = 0;
  let loggedAssists = 0;
  let logRatingSum = 0;
  let logRatingWeight = 0;

  for (const log of matchLogs) {
    loggedGoals += Math.max(0, Number(log.goals) || 0);
    loggedAssists += Math.max(0, Number(log.assists) || 0);
    const rating = Number(log.rating) || 0;
    if (rating > 0) {
      logRatingSum += rating;
      logRatingWeight += 1;
    }
  }

  const baseRatingWeight =
    baseline.matches > 0 && baseline.avgRating > 0 ? baseline.matches : 0;
  const baseRatingSum = baseRatingWeight * baseline.avgRating;

  const ratingSum = baseRatingSum + logRatingSum;
  const ratingWeight = baseRatingWeight + logRatingWeight;
  const exactAvgRating = ratingWeight > 0 ? ratingSum / ratingWeight : 0;
  const avgRating = ratingWeight > 0 ? Number(exactAvgRating.toFixed(2)) : 0;

  const appearances = baseline.matches + matchLogs.length;
  const goals = baseline.goals + loggedGoals;
  const assists = baseline.assists + loggedAssists;

  return {
    comp,
    scope: getCompetitionScope(comp),
    baseline,
    matchLogs,
    appearances,
    goals,
    assists,
    totalGA: goals + assists,
    avgRating,
    exactAvgRating,
    ratingSum,
    ratingWeight,
    loggedMatches: matchLogs.length,
    loggedGoals,
    loggedAssists,
  };
}

export function syncCompetitionTotals(comp: CompetitionStat): CompetitionStat {
  const computed = computeCompetitionStats(comp);
  return {
    ...comp,
    appearances: computed.appearances,
    goals: computed.goals,
    assists: computed.assists,
    avgRating: computed.avgRating,
    baselineStats: computed.baseline,
    matchLogs: computed.matchLogs,
  };
}

export function applyManualCompetitionTotals(
  existing: CompetitionStat,
  desired: {
    appearances: number;
    goals: number;
    assists: number;
    avgRating: number;
  }
): CompetitionStat {
  const current = computeCompetitionStats(existing);
  const matchLogs = current.matchLogs;
  const loggedMatches = matchLogs.length;
  const loggedGoals = current.loggedGoals;
  const loggedAssists = current.loggedAssists;

  let logRatingSum = 0;
  let logRatingWeight = 0;
  for (const log of matchLogs) {
    const rating = Number(log.rating) || 0;
    if (rating > 0) {
      logRatingSum += rating;
      logRatingWeight += 1;
    }
  }

  const baseMatches = Math.max(
    0,
    Math.round(Number(desired.appearances) || 0) - loggedMatches
  );
  const baseGoals = Math.max(
    0,
    Math.round(Number(desired.goals) || 0) - loggedGoals
  );
  const baseAssists = Math.max(
    0,
    Math.round(Number(desired.assists) || 0) - loggedAssists
  );
  const cleanDesiredRating = Math.max(
    0,
    Math.min(10, Number(desired.avgRating) || 0)
  );

  let baseAvgRating = 0;
  if (baseMatches > 0) {
    if (logRatingWeight === 0) {
      baseAvgRating = cleanDesiredRating;
    } else if (Math.abs(cleanDesiredRating - current.avgRating) < 0.005) {
      baseAvgRating = current.baseline.avgRating;
    } else {
      const totalWeight = baseMatches + logRatingWeight;
      const requiredBaseSum = cleanDesiredRating * totalWeight - logRatingSum;
      baseAvgRating = Math.max(
        0,
        Math.min(10, Number((requiredBaseSum / baseMatches).toFixed(4)))
      );
    }
  }

  return syncCompetitionTotals({
    ...existing,
    baselineStats: {
      matches: baseMatches,
      goals: baseGoals,
      assists: baseAssists,
      avgRating: baseAvgRating,
    },
    matchLogs,
  });
}

export function computeBalSeason(
  season: BalSeasonRecord,
  scope: CareerScopeFilter = 'all'
): ComputedBalSeason {
  const hasComps = Array.isArray(season.competitions) && season.competitions.length > 0;

  if (!hasComps) {
    if (scope === 'national') {
      return {
        season,
        appearances: 0,
        goals: 0,
        assists: 0,
        totalGA: 0,
        gaPerMatch: 0,
        avgRating: 0,
        ratingSum: 0,
        ratingWeight: 0,
        isFromCompetitions: false,
        computedCompetitions: [],
      };
    }

    const appearances = Math.max(0, Number(season.appearances) || 0);
    const goals = Math.max(0, Number(season.goals) || 0);
    const assists = Math.max(0, Number(season.assists) || 0);
    const avgRating = Math.max(0, Math.min(10, Number(season.avgRating) || 0));
    const ratingWeight = appearances > 0 && avgRating > 0 ? appearances : 0;
    const ratingSum = ratingWeight * avgRating;
    const totalGA = goals + assists;
    const gaPerMatch = appearances > 0 ? totalGA / appearances : 0;

    return {
      season,
      appearances,
      goals,
      assists,
      totalGA,
      gaPerMatch,
      avgRating,
      ratingSum,
      ratingWeight,
      isFromCompetitions: false,
      computedCompetitions: [],
    };
  }

  const scopedComps = season.competitions
    .filter((comp) => {
      if (scope === 'all') return true;
      return getCompetitionScope(comp) === scope;
    })
    .map(computeCompetitionStats);

  let appearances = 0;
  let goals = 0;
  let assists = 0;
  let ratingSum = 0;
  let ratingWeight = 0;

  for (const comp of scopedComps) {
    appearances += comp.appearances;
    goals += comp.goals;
    assists += comp.assists;
    ratingSum += comp.ratingSum;
    ratingWeight += comp.ratingWeight;
  }

  const avgRating =
    ratingWeight > 0 ? Number((ratingSum / ratingWeight).toFixed(2)) : 0;
  const totalGA = goals + assists;
  const gaPerMatch = appearances > 0 ? totalGA / appearances : 0;

  return {
    season,
    appearances,
    goals,
    assists,
    totalGA,
    gaPerMatch,
    avgRating,
    ratingSum,
    ratingWeight,
    isFromCompetitions: true,
    computedCompetitions: scopedComps,
  };
}

export function computeBalCareerSummary(
  seasons: BalSeasonRecord[],
  currentProfileOvr: number,
  scope: CareerScopeFilter = 'all',
  trophies: TrophyAward[] = [],
  nationalTeamName?: string
): BalCareerSummary {
  const sorted = sortBalSeasonsChrono(seasons);
  const computed = sorted.map((s) => computeBalSeason(s, scope));

  let appearances = 0;
  let goals = 0;
  let assists = 0;
  let ratingSum = 0;
  let ratingWeight = 0;
  let peakOvr = currentProfileOvr;

  const distinctSeasonNums = new Set<number>();
  const chartGroups = new Map<
    number,
    {
      seasonNumber: number;
      seasonLabel: string;
      clubs: string[];
      ovr: number;
      appearances: number;
      goals: number;
      assists: number;
      ratingSum: number;
      ratingWeight: number;
      hasScopedData: boolean;
    }
  >();

  for (const item of computed) {
    appearances += item.appearances;
    goals += item.goals;
    assists += item.assists;
    ratingSum += item.ratingSum;
    ratingWeight += item.ratingWeight;

    if (item.season.endOvr > peakOvr) {
      peakOvr = item.season.endOvr;
    }

    const hasScopedData =
      scope !== 'national' ||
      item.computedCompetitions.length > 0 ||
      item.appearances > 0;

    if (hasScopedData) {
      distinctSeasonNums.add(item.season.seasonNumber);
    }

    const existing = chartGroups.get(item.season.seasonNumber);
    const clubTrim = item.season.club.trim();
    if (existing) {
      if (clubTrim && !existing.clubs.includes(clubTrim)) {
        existing.clubs.push(clubTrim);
      }
      existing.ovr = Math.max(existing.ovr, item.season.endOvr);
      existing.appearances += item.appearances;
      existing.goals += item.goals;
      existing.assists += item.assists;
      existing.ratingSum += item.ratingSum;
      existing.ratingWeight += item.ratingWeight;
      existing.hasScopedData = existing.hasScopedData || hasScopedData;
    } else {
      chartGroups.set(item.season.seasonNumber, {
        seasonNumber: item.season.seasonNumber,
        seasonLabel: item.season.seasonLabel,
        clubs: clubTrim ? [clubTrim] : [],
        ovr: item.season.endOvr,
        appearances: item.appearances,
        goals: item.goals,
        assists: item.assists,
        ratingSum: item.ratingSum,
        ratingWeight: item.ratingWeight,
        hasScopedData,
      });
    }
  }

  const totalGA = goals + assists;
  const gaPerMatch = appearances > 0 ? totalGA / appearances : 0;
  const goalsPerMatch = appearances > 0 ? goals / appearances : 0;
  const avgRating =
    ratingWeight > 0 ? Number((ratingSum / ratingWeight).toFixed(2)) : 0;

  const scopedTrophiesCount =
    scope === 'all'
      ? trophies.length
      : trophies.filter(
          (award) => getTrophyScope(award, nationalTeamName) === scope
        ).length;

  const chartData: BalChartPoint[] = Array.from(chartGroups.values())
    .sort((a, b) => a.seasonNumber - b.seasonNumber)
    .filter((group) => scope !== 'national' || group.hasScopedData)
    .map((group) => ({
      season: group.seasonLabel,
      clubs:
        scope === 'national'
          ? nationalTeamName || 'Đội tuyển QG'
          : group.clubs.join(' → '),
      ovr: group.ovr,
      goals: group.goals,
      assists: group.assists,
      totalGA: group.goals + group.assists,
      appearances: group.appearances,
      avgRating:
        group.ratingWeight > 0
          ? Number((group.ratingSum / group.ratingWeight).toFixed(2))
          : 0,
    }));

  return {
    scope,
    seasonsCount: distinctSeasonNums.size,
    stintsCount: computed.length,
    appearances,
    goals,
    assists,
    totalGA,
    gaPerMatch,
    goalsPerMatch,
    avgRating,
    ratingSum,
    ratingWeight,
    trophiesCount: scopedTrophiesCount,
    currentOvr: currentProfileOvr,
    peakOvr,
    seasons: computed,
    chartData,
  };
}

export function extractNationalTeamSeasonGroups(
  seasons: BalSeasonRecord[],
  trophies: TrophyAward[],
  nationalTeamName?: string,
  options?: {
    seasonId?: string;
    competition?: string;
    onlyWithTrophies?: boolean;
    minGoals?: number;
    minAssists?: number;
    sortDirection?: 'asc' | 'desc';
  }
): {
  groups: NationalTeamSeasonGroup[];
  totals: {
    seasonsCount: number;
    appearances: number;
    goals: number;
    assists: number;
    totalGA: number;
    gaPerMatch: number;
    goalsPerMatch: number;
    avgRating: number;
    ratingSum: number;
    ratingWeight: number;
    trophiesCount: number;
  };
} {
  const chrono = sortBalSeasonsChrono(seasons);
  const ntTrophies = trophies.filter(
    (award) => getTrophyScope(award, nationalTeamName) === 'national'
  );

  const map = new Map<
    number,
    {
      seasonNumber: number;
      seasonLabel: string;
      canonicalSeason: BalSeasonRecord;
      competitions: NationalTeamCompRow[];
    }
  >();

  for (const season of chrono) {
    if (options?.seasonId && options.seasonId !== 'ALL' && season.id !== options.seasonId) {
      continue;
    }

    const ntComps = season.competitions.filter((comp) => {
      if (getCompetitionScope(comp) !== 'national') return false;
      if (options?.competition && options.competition !== 'ALL') {
        if (options.competition.startsWith('TYPE:')) {
          return comp.type === options.competition.slice(5);
        }
        return (
          comp.name.trim().toLowerCase() ===
          options.competition.trim().toLowerCase()
        );
      }
      return true;
    });

    if (ntComps.length === 0) continue;

    const existing = map.get(season.seasonNumber);
    const rows: NationalTeamCompRow[] = ntComps.map((comp) => ({
      seasonId: season.id,
      seasonLabel: season.seasonLabel,
      seasonNumber: season.seasonNumber,
      seasonRef: season,
      computed: computeCompetitionStats(comp),
    }));

    if (existing) {
      existing.competitions.push(...rows);
      existing.canonicalSeason = season;
    } else {
      map.set(season.seasonNumber, {
        seasonNumber: season.seasonNumber,
        seasonLabel: season.seasonLabel,
        canonicalSeason: season,
        competitions: rows,
      });
    }
  }

  const groups: NationalTeamSeasonGroup[] = [];

  for (const entry of map.values()) {
    let appearances = 0;
    let goals = 0;
    let assists = 0;
    let ratingSum = 0;
    let ratingWeight = 0;

    for (const row of entry.competitions) {
      appearances += row.computed.appearances;
      goals += row.computed.goals;
      assists += row.computed.assists;
      ratingSum += row.computed.ratingSum;
      ratingWeight += row.computed.ratingWeight;
    }

    const normSeason = entry.seasonLabel.trim().toLowerCase();
    const yearMatch = normSeason.match(/20\d{2}\s*\/\s*\d{2,4}/);
    const yearToken = yearMatch ? yearMatch[0].replace(/\s+/g, '') : null;
    const seasonNumRegex = new RegExp(
      `(?:^|\\D)(?:mùa|season|s)\\s*${entry.seasonNumber}(?:\\D|$)`,
      'i'
    );

    const matchedTrophies = ntTrophies.filter((tr) => {
      const normTrophy = tr.seasonLabel.trim().toLowerCase();
      if (!normTrophy) return false;
      if (normTrophy === normSeason) return true;
      if (yearToken && normTrophy.replace(/\s+/g, '').includes(yearToken)) {
        return true;
      }
      return seasonNumRegex.test(normTrophy);
    });

    if (options?.onlyWithTrophies && matchedTrophies.length === 0) continue;
    if (options?.minGoals && options.minGoals > 0 && goals < options.minGoals) {
      continue;
    }
    if (
      options?.minAssists &&
      options.minAssists > 0 &&
      assists < options.minAssists
    ) {
      continue;
    }

    const totalGA = goals + assists;
    groups.push({
      groupKey: `nt_season_${entry.seasonNumber}`,
      seasonNumber: entry.seasonNumber,
      seasonLabel: entry.seasonLabel,
      canonicalSeason: entry.canonicalSeason,
      competitions: entry.competitions,
      appearances,
      goals,
      assists,
      totalGA,
      gaPerMatch: appearances > 0 ? totalGA / appearances : 0,
      avgRating:
        ratingWeight > 0 ? Number((ratingSum / ratingWeight).toFixed(2)) : 0,
      ratingSum,
      ratingWeight,
      trophies: matchedTrophies,
    });
  }

  groups.sort((a, b) =>
    options?.sortDirection === 'asc'
      ? a.seasonNumber - b.seasonNumber
      : b.seasonNumber - a.seasonNumber
  );

  let appearances = 0;
  let goals = 0;
  let assists = 0;
  let ratingSum = 0;
  let ratingWeight = 0;
  const trophyIds = new Set<string>();

  for (const g of groups) {
    appearances += g.appearances;
    goals += g.goals;
    assists += g.assists;
    ratingSum += g.ratingSum;
    ratingWeight += g.ratingWeight;
    for (const tr of g.trophies) trophyIds.add(tr.id);
  }

  const totalGA = goals + assists;

  return {
    groups,
    totals: {
      seasonsCount: groups.length,
      appearances,
      goals,
      assists,
      totalGA,
      gaPerMatch: appearances > 0 ? totalGA / appearances : 0,
      goalsPerMatch: appearances > 0 ? goals / appearances : 0,
      avgRating:
        ratingWeight > 0 ? Number((ratingSum / ratingWeight).toFixed(2)) : 0,
      ratingSum,
      ratingWeight,
      trophiesCount: trophyIds.size,
    },
  };
}

export function extractAllMatchLogs(
  save: CareerSave,
  scope: CareerScopeFilter = 'all'
): FlattenedMatchLog[] {
  const nationalLabel =
    save.playerProfile.nationalTeam?.trim() ||
    save.playerProfile.nationality?.trim() ||
    'Đội tuyển QG';

  const result: FlattenedMatchLog[] = [];

  for (const season of save.balSeasons) {
    for (const comp of season.competitions) {
      const compScope = getCompetitionScope(comp);
      if (scope !== 'all' && compScope !== scope) continue;
      const logs = Array.isArray(comp.matchLogs) ? comp.matchLogs : [];
      for (const log of logs) {
        result.push({
          log,
          seasonId: season.id,
          seasonNumber: season.seasonNumber,
          seasonLabel: season.seasonLabel,
          club: season.club,
          teamDisplay:
            compScope === 'national'
              ? nationalLabel
              : season.club || save.playerProfile.currentClub || 'CLB',
          competitionId: comp.id,
          competitionName: comp.name,
          competitionType: comp.type,
          scope: compScope,
        });
      }
    }
  }

  result.sort((a, b) => {
    const timeA = Date.parse(a.log.createdAt) || 0;
    const timeB = Date.parse(b.log.createdAt) || 0;
    if (timeB !== timeA) return timeB - timeA;
    return b.seasonNumber - a.seasonNumber;
  });

  return result;
}

export function computeAutoMilestones(
  save: CareerSave,
  scope: CareerScopeFilter = 'all'
): BalAutoMilestones {
  // 1. Best scoring season (combining mid-season stints within same seasonNumber)
  const seasonMap = new Map<
    number,
    {
      seasonNumber: number;
      seasonLabel: string;
      clubs: string[];
      appearances: number;
      goals: number;
      assists: number;
    }
  >();

  for (const season of sortBalSeasonsChrono(save.balSeasons)) {
    const computed = computeBalSeason(season, scope);
    const existing = seasonMap.get(season.seasonNumber);
    const clubTrim = season.club.trim();
    if (existing) {
      if (clubTrim && !existing.clubs.includes(clubTrim)) {
        existing.clubs.push(clubTrim);
      }
      existing.appearances += computed.appearances;
      existing.goals += computed.goals;
      existing.assists += computed.assists;
    } else {
      seasonMap.set(season.seasonNumber, {
        seasonNumber: season.seasonNumber,
        seasonLabel: season.seasonLabel,
        clubs: clubTrim ? [clubTrim] : [],
        appearances: computed.appearances,
        goals: computed.goals,
        assists: computed.assists,
      });
    }
  }

  let bestScoringSeason: BalAutoMilestones['bestScoringSeason'] = null;
  for (const item of seasonMap.values()) {
    if (item.goals <= 0) continue;
    if (
      !bestScoringSeason ||
      item.goals > bestScoringSeason.goals ||
      (item.goals === bestScoringSeason.goals &&
        item.assists > bestScoringSeason.assists)
    ) {
      bestScoringSeason = {
        seasonNumber: item.seasonNumber,
        seasonLabel: item.seasonLabel,
        clubs:
          scope === 'national'
            ? save.playerProfile.nationalTeam?.trim() ||
              save.playerProfile.nationality?.trim() ||
              'Đội tuyển QG'
            : item.clubs.join(' / '),
        appearances: item.appearances,
        goals: item.goals,
        assists: item.assists,
      };
    }
  }

  // 2. Match Log derived records
  const logs = extractAllMatchLogs(save, scope);
  let highestRatedMatch: FlattenedMatchLog | null = null;
  let bracesCount = 0;
  let hatTricksCount = 0;
  let motmCount = 0;

  const opponentMap = new Map<
    string,
    { name: string; matches: number; goals: number; assists: number }
  >();

  for (const item of logs) {
    const { log } = item;
    if (log.goals === 2) bracesCount += 1;
    if (log.goals >= 3) hatTricksCount += 1;
    if (log.tags.includes('MOTM')) motmCount += 1;

    if (log.rating > 0) {
      if (
        !highestRatedMatch ||
        log.rating > highestRatedMatch.log.rating ||
        (log.rating === highestRatedMatch.log.rating &&
          log.goals > highestRatedMatch.log.goals) ||
        (log.rating === highestRatedMatch.log.rating &&
          log.goals === highestRatedMatch.log.goals &&
          log.assists > highestRatedMatch.log.assists)
      ) {
        highestRatedMatch = item;
      }
    }

    const oppClean = log.opponent?.trim();
    if (oppClean) {
      const key = oppClean.toLowerCase();
      const prev = opponentMap.get(key);
      if (prev) {
        prev.matches += 1;
        prev.goals += log.goals;
        prev.assists += log.assists;
      } else {
        opponentMap.set(key, {
          name: oppClean,
          matches: 1,
          goals: log.goals,
          assists: log.assists,
        });
      }
    }
  }

  let favoriteOpponent: BalAutoMilestones['favoriteOpponent'] = null;
  for (const opp of opponentMap.values()) {
    if (opp.goals <= 0) continue;
    if (
      !favoriteOpponent ||
      opp.goals > favoriteOpponent.goals ||
      (opp.goals === favoriteOpponent.goals &&
        opp.assists > favoriteOpponent.assists) ||
      (opp.goals === favoriteOpponent.goals &&
        opp.assists === favoriteOpponent.assists &&
        opp.matches < favoriteOpponent.matches)
    ) {
      favoriteOpponent = opp;
    }
  }

  return {
    bestScoringSeason,
    highestRatedMatch,
    bracesCount,
    hatTricksCount,
    motmCount,
    totalLoggedMatches: logs.length,
    favoriteOpponent,
  };
}

export function extractUniqueOpponents(save: CareerSave): string[] {
  const seen = new Map<string, string>();
  for (const item of extractAllMatchLogs(save, 'all')) {
    const clean = item.log.opponent?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, clean);
    }
  }
  return Array.from(seen.values());
}

export function computeManagerSeasonDerived(season: ManagerSeasonRecord) {
  const played =
    season.played > 0
      ? season.played
      : season.wins + season.draws + season.losses;
  const winRate = played > 0 ? (season.wins / played) * 100 : 0;
  const goalDiff = season.goalsFor - season.goalsAgainst;
  return {
    played,
    winRate: Number(winRate.toFixed(1)),
    goalDiff,
  };
}

export function computeManagerCareerSummary(
  seasons: ManagerSeasonRecord[]
): ManagerCareerSummary {
  const sorted = [...seasons].sort((a, b) => a.seasonNumber - b.seasonNumber);

  let played = 0;
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;

  const chartData = sorted.map((season) => {
    const derived = computeManagerSeasonDerived(season);
    played += derived.played;
    wins += season.wins;
    draws += season.draws;
    losses += season.losses;
    goalsFor += season.goalsFor;
    goalsAgainst += season.goalsAgainst;

    return {
      season: season.seasonLabel,
      winRate: derived.winRate,
      goalDiff: derived.goalDiff,
      wins: season.wins,
      draws: season.draws,
      losses: season.losses,
      goalsFor: season.goalsFor,
      goalsAgainst: season.goalsAgainst,
    };
  });

  const winRate = played > 0 ? Number(((wins / played) * 100).toFixed(1)) : 0;
  const goalDiff = goalsFor - goalsAgainst;
  const pointsPerGame =
    played > 0 ? Number(((wins * 3 + draws) / played).toFixed(2)) : 0;

  return {
    seasonsCount: sorted.length,
    played,
    wins,
    draws,
    losses,
    winRate,
    goalsFor,
    goalsAgainst,
    goalDiff,
    pointsPerGame,
    chartData,
  };
}

export function groupTrophies(
  awards: TrophyAward[],
  allPresets: TrophyPreset[]
): { team: GroupedTrophy[]; individual: GroupedTrophy[] } {
  const presetMap = new Map(allPresets.map((p) => [p.id, p]));
  const groups = new Map<string, GroupedTrophy>();

  for (const award of awards) {
    const normalizedName = award.name.trim().toLowerCase();
    const groupKey = `${award.category}::${award.presetId ?? normalizedName}`;
    const preset = award.presetId ? presetMap.get(award.presetId) : undefined;

    const existing = groups.get(groupKey);
    if (existing) {
      existing.count += 1;
      existing.awards.push(award);
      if (!existing.imageUrl && (award.imageUrl || preset?.imageUrl)) {
        existing.imageUrl = award.imageUrl ?? preset?.imageUrl;
      }
    } else {
      groups.set(groupKey, {
        groupKey,
        presetId: award.presetId,
        name: award.name,
        category: award.category,
        count: 1,
        icon: award.icon ?? preset?.icon ?? 'trophy',
        accent: award.accent ?? preset?.accent ?? 'gold',
        imageUrl: award.imageUrl ?? preset?.imageUrl,
        awards: [award],
      });
    }
  }

  const team: GroupedTrophy[] = [];
  const individual: GroupedTrophy[] = [];

  for (const group of groups.values()) {
    if (group.category === 'team') {
      team.push(group);
    } else {
      individual.push(group);
    }
  }

  team.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  individual.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return { team, individual };
}
