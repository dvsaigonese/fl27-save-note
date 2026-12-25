import { useMemo } from 'react';
import type { CareerSave } from '../types';
import { sortBalSeasonsChrono } from './stats';

export interface SeasonOptionItem {
  id: string;
  seasonNumber: number;
  seasonLabel: string;
  club: string;
  endOvr?: number;
}

export interface UniqueSeasonOption {
  seasonLabel: string;
  seasonNumber: number;
  club: string;
  clubs: string[];
  isCurrent: boolean;
}

export interface NextSeasonSuggestion {
  seasonNumber: number;
  seasonLabel: string;
  club: string;
  endOvr: number;
  leagueName?: string;
}

export interface CurrentSeasonContext {
  hasSeasons: boolean;
  latestSeasonId: string | null;
  latestSeasonNumber: number;
  /** Canonical active season label, derived from the latest season of the save */
  seasonLabel: string;
  /** Active club name, derived from latest season or profile fallback */
  currentClub: string;
  /** National team name of the save */
  nationalTeam: string;
  /** Most recent OVR (latest season endOvr or profile currentOvr) */
  latestOvr: number;
  /** All seasons sorted newest -> oldest */
  seasonsNewestFirst: SeasonOptionItem[];
  /** Deduplicated season labels sorted newest -> oldest for quick comboboxes */
  uniqueSeasonOptions: UniqueSeasonOption[];
  /** Resolve the club associated with a given season label (falls back to currentClub) */
  getClubForSeasonLabel: (label: string) => string;
  /** Pre-calculated values for "+ Thêm mùa giải" (fast next-season transition) */
  nextSeason: NextSeasonSuggestion;
}

/**
 * Computes the next season label by incrementing season number AND calendar year range.
 * Examples:
 * - "Mùa 3 (2028/29)", 4   -> "Mùa 4 (2029/30)"
 * - "Mùa 3 (2028/2029)", 4 -> "Mùa 4 (2029/2030)"
 * - "Season 2 (2027-28)",3 -> "Season 3 (2028-29)"
 * - "2028/29", 4           -> "2029/30"
 * - "Mùa 3 (2028)", 4      -> "Mùa 4 (2029)"
 * - "Mùa 3", 4             -> "Mùa 4"
 */
export function buildNextSeasonLabel(
  prevLabel: string | undefined,
  nextSeasonNumber: number
): string {
  const raw = (prevLabel ?? '').trim();
  if (!raw) {
    return `Mùa ${nextSeasonNumber}`;
  }

  let next = raw;
  let updatedSomething = false;

  // 1. Increment year range like 2028/29, 2028/2029, 2028-29
  const rangeRegex = /(20\d{2})(\s*[/-]\s*)(\d{2,4})/;
  if (rangeRegex.test(next)) {
    next = next.replace(
      rangeRegex,
      (_match, startStr: string, sep: string, endStr: string) => {
        const nextStart = parseInt(startStr, 10) + 1;
        const nextEnd =
          endStr.length === 4
            ? String(parseInt(endStr, 10) + 1)
            : String((nextStart + 1) % 100).padStart(2, '0');
        return `${nextStart}${sep}${nextEnd}`;
      }
    );
    updatedSomething = true;
  } else {
    // Or increment single 4-digit year like "Mùa 3 (2028)"
    const singleYearRegex = /\b(20\d{2})\b/;
    if (singleYearRegex.test(next)) {
      next = next.replace(singleYearRegex, (_match, yearStr: string) =>
        String(parseInt(yearStr, 10) + 1)
      );
      updatedSomething = true;
    }
  }

  // 2. Increment "Mùa X" / "Season X" prefix if present
  const seasonPrefixRegex = /((?:mùa|season)\s*)(\d+)/i;
  if (seasonPrefixRegex.test(next)) {
    next = next.replace(
      seasonPrefixRegex,
      (_match, prefix: string) => `${prefix}${nextSeasonNumber}`
    );
    updatedSomething = true;
  }

  return updatedSomething ? next : `Mùa ${nextSeasonNumber}`;
}

function buildUniqueOptions(
  seasonsNewestFirst: SeasonOptionItem[]
): UniqueSeasonOption[] {
  const seen = new Map<string, UniqueSeasonOption>();

  for (const item of seasonsNewestFirst) {
    const label = item.seasonLabel.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    const clubTrim = item.club.trim();
    const existing = seen.get(key);
    if (existing) {
      if (clubTrim && !existing.clubs.includes(clubTrim)) {
        existing.clubs.push(clubTrim);
      }
      if (!existing.club && clubTrim) {
        existing.club = clubTrim;
      }
    } else {
      seen.set(key, {
        seasonLabel: label,
        seasonNumber: item.seasonNumber,
        club: clubTrim,
        clubs: clubTrim ? [clubTrim] : [],
        isCurrent: seen.size === 0,
      });
    }
  }

  return Array.from(seen.values());
}

/**
 * Automatically derives the Active Season Context for any CareerSave,
 * always anchored to the latest recorded season in the save.
 */
export function getCurrentSeasonContext(
  save: CareerSave
): CurrentSeasonContext {
  let seasonsChrono: SeasonOptionItem[] = [];
  let profileClub = '';
  let nationalTeam = '';
  let profileOvr = 75;
  let latestLeagueName: string | undefined;

  if (save.mode === 'MANAGER') {
    const sorted = [...save.managerSeasons].sort(
      (a, b) => a.seasonNumber - b.seasonNumber
    );
    seasonsChrono = sorted.map((s) => ({
      id: s.id,
      seasonNumber: s.seasonNumber,
      seasonLabel: s.seasonLabel,
      club: s.club,
    }));
    profileClub = save.managerProfile.currentClub?.trim() || '';
    nationalTeam = save.managerProfile.nationality?.trim() || '';
    latestLeagueName = sorted[sorted.length - 1]?.leagueName?.trim() || undefined;
  } else if (save.mode === 'CUSTOM') {
    const sorted = [...save.customSeasons].sort(
      (a, b) => a.seasonNumber - b.seasonNumber
    );
    seasonsChrono = sorted.map((s) => ({
      id: s.id,
      seasonNumber: s.seasonNumber,
      seasonLabel: s.seasonLabel,
      club: s.team,
    }));
    profileClub = save.customProfile.clubOrTeam?.trim() || '';
    nationalTeam = '';
  } else {
    const sorted = sortBalSeasonsChrono(save.balSeasons);
    seasonsChrono = sorted.map((s) => ({
      id: s.id,
      seasonNumber: s.seasonNumber,
      seasonLabel: s.seasonLabel,
      club: s.club,
      endOvr: s.endOvr,
    }));
    profileClub = save.playerProfile.currentClub?.trim() || '';
    nationalTeam =
      save.playerProfile.nationalTeam?.trim() ||
      save.playerProfile.nationality?.trim() ||
      '';
    profileOvr = save.playerProfile.currentOvr || 75;
  }

  const hasSeasons = seasonsChrono.length > 0;
  const latest = hasSeasons ? seasonsChrono[seasonsChrono.length - 1] : null;
  const seasonsNewestFirst = [...seasonsChrono].reverse();
  const uniqueSeasonOptions = buildUniqueOptions(seasonsNewestFirst);

  const fallbackLabel = save.currentSeasonLabel?.trim() || 'Mùa 1 (2026/27)';
  const seasonLabel = latest?.seasonLabel.trim() || fallbackLabel;
  const currentClub = latest?.club.trim() || profileClub;
  const latestOvr =
    latest?.endOvr && latest.endOvr > 0 ? latest.endOvr : profileOvr;
  const latestSeasonNumber = latest?.seasonNumber ?? 0;

  const getClubForSeasonLabel = (label: string): string => {
    const norm = label.trim().toLowerCase();
    if (!norm) return currentClub;

    // 1. Exact seasonLabel match (newest first)
    const exact = uniqueSeasonOptions.find(
      (opt) => opt.seasonLabel.toLowerCase() === norm
    );
    if (exact?.club) return exact.club;

    // 2. Match by year token (e.g. 2028/29)
    const yearMatch = norm.match(/20\d{2}\s*[/-]\s*\d{2,4}/);
    const yearToken = yearMatch ? yearMatch[0].replace(/\s+/g, '') : null;
    if (yearToken) {
      const byYear = uniqueSeasonOptions.find((opt) =>
        opt.seasonLabel.toLowerCase().replace(/\s+/g, '').includes(yearToken)
      );
      if (byYear?.club) return byYear.club;
    }

    // 3. Match by season number ("Mùa 2" / "Season 2")
    const numMatch = norm.match(/(?:mùa|season|s)\s*(\d+)/i);
    if (numMatch) {
      const targetNum = parseInt(numMatch[1], 10);
      const byNum = uniqueSeasonOptions.find(
        (opt) => opt.seasonNumber === targetNum
      );
      if (byNum?.club) return byNum.club;
    }

    return currentClub;
  };

  const nextSeasonNumber = hasSeasons ? latestSeasonNumber + 1 : 1;
  const nextSeasonLabel = hasSeasons
    ? buildNextSeasonLabel(latest?.seasonLabel, nextSeasonNumber)
    : fallbackLabel;

  return {
    hasSeasons,
    latestSeasonId: latest?.id ?? null,
    latestSeasonNumber,
    seasonLabel,
    currentClub,
    nationalTeam,
    latestOvr,
    seasonsNewestFirst,
    uniqueSeasonOptions,
    getClubForSeasonLabel,
    nextSeason: {
      seasonNumber: nextSeasonNumber,
      seasonLabel: nextSeasonLabel,
      club: currentClub,
      endOvr: latestOvr,
      leagueName: latestLeagueName,
    },
  };
}

export function useCurrentSeasonContext(
  save: CareerSave
): CurrentSeasonContext {
  return useMemo(() => getCurrentSeasonContext(save), [save]);
}
