import type {
  BalCareerSummary,
  BalSeasonRecord,
  ComputedBalSeason,
  GroupedTrophy,
  ManagerCareerSummary,
  ManagerSeasonRecord,
  TrophyAward,
  TrophyPreset,
} from '../types';

export function computeBalSeason(season: BalSeasonRecord): ComputedBalSeason {
  const hasComps = season.competitions && season.competitions.length > 0;

  if (!hasComps) {
    const totalGA = season.goals + season.assists;
    const gaPerMatch =
      season.appearances > 0 ? totalGA / season.appearances : 0;
    return {
      season,
      appearances: season.appearances,
      goals: season.goals,
      assists: season.assists,
      totalGA,
      gaPerMatch,
      avgRating: season.avgRating,
      isFromCompetitions: false,
    };
  }

  let appearances = 0;
  let goals = 0;
  let assists = 0;
  let weightedRatingSum = 0;
  let ratingWeight = 0;

  for (const comp of season.competitions) {
    appearances += comp.appearances;
    goals += comp.goals;
    assists += comp.assists;
    if (comp.appearances > 0 && comp.avgRating > 0) {
      weightedRatingSum += comp.avgRating * comp.appearances;
      ratingWeight += comp.appearances;
    }
  }

  const avgRating =
    ratingWeight > 0 ? Number((weightedRatingSum / ratingWeight).toFixed(2)) : 0;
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
    isFromCompetitions: true,
  };
}

export function computeBalCareerSummary(
  seasons: BalSeasonRecord[],
  currentProfileOvr: number
): BalCareerSummary {
  const sorted = [...seasons].sort((a, b) => a.seasonNumber - b.seasonNumber);
  const computed = sorted.map(computeBalSeason);

  let appearances = 0;
  let goals = 0;
  let assists = 0;
  let weightedRatingSum = 0;
  let ratingWeight = 0;
  let peakOvr = currentProfileOvr;

  for (const item of computed) {
    appearances += item.appearances;
    goals += item.goals;
    assists += item.assists;
    if (item.appearances > 0 && item.avgRating > 0) {
      weightedRatingSum += item.avgRating * item.appearances;
      ratingWeight += item.appearances;
    }
    if (item.season.endOvr > peakOvr) {
      peakOvr = item.season.endOvr;
    }
  }

  const totalGA = goals + assists;
  const gaPerMatch = appearances > 0 ? totalGA / appearances : 0;
  const goalsPerMatch = appearances > 0 ? goals / appearances : 0;
  const avgRating =
    ratingWeight > 0 ? Number((weightedRatingSum / ratingWeight).toFixed(2)) : 0;

  const chartData = computed.map((item) => ({
    season: item.season.seasonLabel,
    ovr: item.season.endOvr,
    goals: item.goals,
    assists: item.assists,
    totalGA: item.totalGA,
    appearances: item.appearances,
    avgRating: item.avgRating,
  }));

  return {
    seasonsCount: computed.length,
    appearances,
    goals,
    assists,
    totalGA,
    gaPerMatch,
    goalsPerMatch,
    avgRating,
    currentOvr: currentProfileOvr,
    peakOvr,
    seasons: computed,
    chartData,
  };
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
