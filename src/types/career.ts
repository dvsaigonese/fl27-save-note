export type GameMode = 'BAL' | 'MANAGER' | 'CUSTOM';

export type SaveStatus = 'active' | 'completed' | 'paused';

export type PreferredFoot = 'Right' | 'Left' | 'Both';

export type CompetitionType =
  | 'League'
  | 'Cup'
  | 'Continental'
  | 'National Team'
  | 'Other';

export type TransferType =
  | 'Permanent'
  | 'Loan'
  | 'Free'
  | 'Academy'
  | 'Return from Loan';

export type MilestoneCategory =
  | 'Debut'
  | 'Trophy'
  | 'Goal'
  | 'Transfer'
  | 'International'
  | 'Award'
  | 'Other';

export type TrophyCategory = 'team' | 'individual';

export type TrophyIconKey =
  | 'trophy'
  | 'medal'
  | 'crown'
  | 'star'
  | 'award'
  | 'shield'
  | 'flame'
  | 'globe';

export type TrophyAccent =
  | 'gold'
  | 'silver'
  | 'emerald'
  | 'blue'
  | 'purple'
  | 'crimson';

export type NoteTag =
  | 'story'
  | 'transfer'
  | 'checklist'
  | 'tactics'
  | 'mods'
  | 'upgrade'
  | 'general';

export const DEFAULT_GAME_VERSIONS = [
  'FL27',
  'FL28',
  'PES 2017',
  'EA FC',
  'FM',
] as const;

export type CareerScope = 'club' | 'national';

export type CareerScopeFilter = 'all' | 'club' | 'national';

export type MatchResult = 'W' | 'D' | 'L';

export type MatchRole = 'starter' | 'sub';

export type MatchTag = 'MOTM' | 'FINAL' | 'WINNER';

export interface PlayerProfile {
  name: string;
  nationality: string;
  nationalTeam?: string;
  position: string;
  secondaryPositions?: string;
  preferredFoot: PreferredFoot;
  heightCm: number;
  currentOvr: number;
  currentClub: string;
  shirtNumber: number;
  avatar?: string;
  bio?: string;
}

export interface CompetitionBaselineStats {
  matches: number;
  goals: number;
  assists: number;
  avgRating: number;
}

export interface MatchLogEntry {
  id: string;
  createdAt: string;
  playedAt?: string;
  opponent?: string;
  result: MatchResult;
  score?: string;
  goals: number;
  assists: number;
  rating: number;
  role: MatchRole;
  tags: MatchTag[];
  notes?: string;
}

export interface CompetitionStat {
  id: string;
  type: CompetitionType;
  name: string;
  appearances: number;
  goals: number;
  assists: number;
  avgRating: number;
  baselineStats?: CompetitionBaselineStats;
  matchLogs?: MatchLogEntry[];
  notes?: string;
}

export interface BalSeasonRecord {
  id: string;
  seasonNumber: number;
  stintOrder?: number;
  seasonLabel: string;
  club: string;
  appearances: number;
  goals: number;
  assists: number;
  avgRating: number;
  endOvr: number;
  notes?: string;
  competitions: CompetitionStat[];
}

export interface TransferRecord {
  id: string;
  seasonLabel: string;
  dateLabel?: string;
  fromClub: string;
  toClub: string;
  type: TransferType;
  fee?: string;
  notes?: string;
}

export interface TimelineMilestone {
  id: string;
  dateLabel: string;
  title: string;
  category: MilestoneCategory;
  description?: string;
}

export interface ManagerProfile {
  name: string;
  nationality: string;
  currentClub: string;
  primaryFormation: string;
  tacticalStyle?: string;
  avatar?: string;
  bio?: string;
}

export interface ManagerSeasonRecord {
  id: string;
  seasonNumber: number;
  seasonLabel: string;
  club: string;
  leagueName?: string;
  leaguePosition: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  cupResults?: string;
  keySigning?: string;
  playerOfTheSeason?: string;
  notes?: string;
}

export interface CustomProfile {
  title: string;
  subtitle?: string;
  clubOrTeam: string;
  roleLabel?: string;
  ratingLabel?: string;
  ratingValue?: string;
  avatar?: string;
  bio?: string;
}

export interface CustomSeasonRecord {
  id: string;
  seasonNumber: number;
  seasonLabel: string;
  team: string;
  summaryMetricLabel: string;
  summaryMetricValue: string;
  matches: number;
  highlightNumber: number;
  highlightLabel: string;
  rating?: number;
  notes?: string;
}

export interface TrophyPreset {
  id: string;
  name: string;
  shortName?: string;
  category: TrophyCategory;
  icon: TrophyIconKey;
  accent: TrophyAccent;
  imageUrl?: string;
  isCustom?: boolean;
}

export interface TrophyAward {
  id: string;
  presetId?: string;
  name: string;
  category: TrophyCategory;
  scope?: CareerScope;
  seasonLabel: string;
  club: string;
  notes?: string;
  icon?: TrophyIconKey;
  accent?: TrophyAccent;
  imageUrl?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  tag: NoteTag;
  pinned?: boolean;
  updatedAt: string;
}

export interface GameVersionNote extends NoteItem {
  gameVersion: string;
}

export interface CareerSave {
  id: string;
  name: string;
  gameVersion: string;
  mode: GameMode;
  status: SaveStatus;
  archived: boolean;
  description?: string;
  currentSeasonLabel?: string;
  createdAt: string;
  updatedAt: string;
  playerProfile: PlayerProfile;
  balSeasons: BalSeasonRecord[];
  transfers: TransferRecord[];
  milestones: TimelineMilestone[];
  managerProfile: ManagerProfile;
  managerSeasons: ManagerSeasonRecord[];
  customProfile: CustomProfile;
  customSeasons: CustomSeasonRecord[];
  trophies: TrophyAward[];
  notes: NoteItem[];
}

export interface CareerVaultWorkspace {
  schemaVersion: number;
  updatedAt: string;
  activeSaveId: string | null;
  customGameVersions: string[];
  customTrophyPresets: TrophyPreset[];
  saves: CareerSave[];
  gameNotes: GameVersionNote[];
}

export type ExportPayload =
  | {
      kind: 'workspace';
      exportedAt: string;
      workspace: CareerVaultWorkspace;
    }
  | {
      kind: 'single-save';
      exportedAt: string;
      save: CareerSave;
      customTrophyPresets?: TrophyPreset[];
    };

export type ImportMode = 'merge' | 'overwrite';

export interface ComputedCompetitionStat {
  comp: CompetitionStat;
  scope: CareerScope;
  baseline: CompetitionBaselineStats;
  matchLogs: MatchLogEntry[];
  appearances: number;
  goals: number;
  assists: number;
  totalGA: number;
  avgRating: number;
  exactAvgRating: number;
  ratingSum: number;
  ratingWeight: number;
  loggedMatches: number;
  loggedGoals: number;
  loggedAssists: number;
}

export interface ComputedBalSeason {
  season: BalSeasonRecord;
  appearances: number;
  goals: number;
  assists: number;
  totalGA: number;
  gaPerMatch: number;
  avgRating: number;
  ratingSum: number;
  ratingWeight: number;
  isFromCompetitions: boolean;
  computedCompetitions: ComputedCompetitionStat[];
}

export interface NationalTeamCompRow {
  seasonId: string;
  seasonLabel: string;
  seasonNumber: number;
  seasonRef: BalSeasonRecord;
  computed: ComputedCompetitionStat;
}

export interface NationalTeamSeasonGroup {
  groupKey: string;
  seasonNumber: number;
  seasonLabel: string;
  canonicalSeason: BalSeasonRecord;
  competitions: NationalTeamCompRow[];
  appearances: number;
  goals: number;
  assists: number;
  totalGA: number;
  gaPerMatch: number;
  avgRating: number;
  ratingSum: number;
  ratingWeight: number;
  trophies: TrophyAward[];
}

export interface FlattenedMatchLog {
  log: MatchLogEntry;
  seasonId: string;
  seasonNumber: number;
  seasonLabel: string;
  club: string;
  teamDisplay: string;
  competitionId: string;
  competitionName: string;
  competitionType: CompetitionType;
  scope: CareerScope;
}

export interface BalAutoMilestones {
  bestScoringSeason: {
    seasonNumber: number;
    seasonLabel: string;
    clubs: string;
    appearances: number;
    goals: number;
    assists: number;
  } | null;
  highestRatedMatch: FlattenedMatchLog | null;
  bracesCount: number;
  hatTricksCount: number;
  motmCount: number;
  totalLoggedMatches: number;
  favoriteOpponent: {
    name: string;
    matches: number;
    goals: number;
    assists: number;
  } | null;
}

export interface BalChartPoint {
  season: string;
  clubs?: string;
  ovr: number;
  goals: number;
  assists: number;
  totalGA: number;
  appearances: number;
  avgRating: number;
}

export interface BalCareerSummary {
  scope: CareerScopeFilter;
  seasonsCount: number;
  stintsCount: number;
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
  currentOvr: number;
  peakOvr: number;
  seasons: ComputedBalSeason[];
  chartData: BalChartPoint[];
}

export interface ManagerChartPoint {
  season: string;
  winRate: number;
  goalDiff: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
}

export interface ManagerCareerSummary {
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
  chartData: ManagerChartPoint[];
}

export interface GroupedTrophy {
  groupKey: string;
  presetId?: string;
  name: string;
  category: TrophyCategory;
  count: number;
  icon: TrophyIconKey;
  accent: TrophyAccent;
  imageUrl?: string;
  awards: TrophyAward[];
}

export type WorkspaceSection = 'career' | 'trophies' | 'notes';
