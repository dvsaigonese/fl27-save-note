import { useMemo } from 'react';
import { create } from 'zustand';
import {
  DEFAULT_GAME_VERSIONS,
  type BalSeasonRecord,
  type CareerSave,
  type CareerScope,
  type CareerVaultWorkspace,
  type CompetitionStat,
  type CompetitionType,
  type CustomProfile,
  type CustomSeasonRecord,
  type FlattenedMatchLog,
  type GameMode,
  type GameVersionNote,
  type ImportMode,
  type ManagerProfile,
  type ManagerSeasonRecord,
  type MatchLogEntry,
  type NoteItem,
  type PlayerProfile,
  type SaveStatus,
  type TimelineMilestone,
  type TransferRecord,
  type TrophyAward,
  type TrophyPreset,
  type WorkspaceSection,
} from '../types';
import {
  applyImportToWorkspace,
  fetchRepoCareersJson,
  loadWorkspaceFromStorage,
  parseImportedJson,
  saveWorkspaceToStorage,
} from './persistence';
import { createEmptySave, createId, createSeedWorkspace } from './seedData';
import {
  getCompetitionBaseline,
  inferCompetitionTypeFromName,
  sortBalSeasonsChrono,
  syncCompetitionTotals,
} from './stats';
import { BUILTIN_TROPHY_PRESETS } from './trophyPresets';

export interface LogBalMatchInput {
  seasonId?: string;
  competitionId?: string;
  newCompetitionName?: string;
  newCompetitionType?: CompetitionType;
  match: Omit<MatchLogEntry, 'id' | 'createdAt'> & {
    id?: string;
    createdAt?: string;
  };
  editingOrigin?: {
    seasonId: string;
    competitionId: string;
    matchId: string;
  };
}

export interface QuickLogModalState {
  open: boolean;
  editing: FlattenedMatchLog | null;
  presetSeasonId?: string;
  presetCompetitionId?: string;
  presetScope?: CareerScope;
}

interface CareerStoreState {
  workspace: CareerVaultWorkspace;
  activeSection: WorkspaceSection;
  hydratedFromRepo: boolean;
  repoSeedAvailable: boolean;
  lastSyncMessage: string | null;
  quickLogModal: QuickLogModalState;

  // Bootstrap & Navigation
  initialize: () => Promise<void>;
  setActiveSection: (section: WorkspaceSection) => void;
  setActiveSave: (saveId: string) => void;
  clearSyncMessage: () => void;
  openQuickLogModal: (options?: Partial<Omit<QuickLogModalState, 'open'>>) => void;
  closeQuickLogModal: () => void;

  // Multi-Save Hub CRUD
  createSave: (input: {
    name: string;
    gameVersion: string;
    mode: GameMode;
    status?: SaveStatus;
    description?: string;
    currentSeasonLabel?: string;
    nationalTeam?: string;
  }) => CareerSave;
  updateSaveMeta: (
    saveId: string,
    patch: Partial<
      Pick<
        CareerSave,
        'name' | 'gameVersion' | 'mode' | 'status' | 'description' | 'currentSeasonLabel'
      >
    >
  ) => void;
  duplicateSave: (saveId: string) => CareerSave | null;
  toggleArchiveSave: (saveId: string) => void;
  deleteSave: (saveId: string) => void;
  registerGameVersion: (version: string) => void;

  // BAL Mode CRUD
  updatePlayerProfile: (saveId: string, patch: Partial<PlayerProfile>) => void;
  upsertBalSeason: (saveId: string, season: BalSeasonRecord) => void;
  deleteBalSeason: (saveId: string, seasonId: string) => void;
  upsertBalCompetition: (
    saveId: string,
    seasonId: string,
    competition: CompetitionStat
  ) => void;
  deleteBalCompetition: (
    saveId: string,
    seasonId: string,
    competitionId: string
  ) => void;
  logBalMatch: (saveId: string, input: LogBalMatchInput) => void;
  deleteBalMatch: (
    saveId: string,
    seasonId: string,
    competitionId: string,
    matchId: string
  ) => void;
  upsertTransfer: (saveId: string, transfer: TransferRecord) => void;
  deleteTransfer: (saveId: string, transferId: string) => void;
  upsertMilestone: (saveId: string, milestone: TimelineMilestone) => void;
  deleteMilestone: (saveId: string, milestoneId: string) => void;

  // Manager Mode CRUD
  updateManagerProfile: (
    saveId: string,
    patch: Partial<ManagerProfile>
  ) => void;
  upsertManagerSeason: (saveId: string, season: ManagerSeasonRecord) => void;
  deleteManagerSeason: (saveId: string, seasonId: string) => void;

  // Custom Mode CRUD
  updateCustomProfile: (saveId: string, patch: Partial<CustomProfile>) => void;
  upsertCustomSeason: (saveId: string, season: CustomSeasonRecord) => void;
  deleteCustomSeason: (saveId: string, seasonId: string) => void;

  // Trophy Cabinet CRUD (Shared across all modes)
  addTrophyPreset: (preset: Omit<TrophyPreset, 'id' | 'isCustom'>) => TrophyPreset;
  upsertTrophyAward: (saveId: string, award: TrophyAward) => void;
  deleteTrophyAward: (saveId: string, awardId: string) => void;

  // Notes & Game Vault CRUD
  upsertSaveNote: (saveId: string, note: NoteItem) => void;
  deleteSaveNote: (saveId: string, noteId: string) => void;
  upsertGameNote: (note: GameVersionNote) => void;
  deleteGameNote: (noteId: string) => void;

  // Sync / Backup / Restore
  importJsonString: (jsonText: string, mode: ImportMode) => string;
  loadFromRepoJson: (mode: ImportMode) => Promise<string>;
  resetToSeedData: () => void;
}

function getInitialWorkspace(): CareerVaultWorkspace {
  if (typeof window !== 'undefined') {
    const stored = loadWorkspaceFromStorage();
    if (stored && stored.saves.length > 0) {
      return stored;
    }
  }
  return createSeedWorkspace();
}

function commitWorkspace(
  updater: (prev: CareerVaultWorkspace) => CareerVaultWorkspace
) {
  return (state: CareerStoreState): Partial<CareerStoreState> => {
    const next = {
      ...updater(state.workspace),
      updatedAt: new Date().toISOString(),
    };
    saveWorkspaceToStorage(next);
    return { workspace: next };
  };
}

function updateSaveInList(
  saves: CareerSave[],
  saveId: string,
  updater: (save: CareerSave) => CareerSave
): CareerSave[] {
  const now = new Date().toISOString();
  return saves.map((s) =>
    s.id === saveId ? { ...updater(s), updatedAt: now } : s
  );
}

function upsertById<T extends { id: string }>(items: T[], next: T): T[] {
  const idx = items.findIndex((item) => item.id === next.id);
  if (idx === -1) return [...items, next];
  const copy = [...items];
  copy[idx] = next;
  return copy;
}

export const useCareerStore = create<CareerStoreState>((set, get) => ({
  workspace: getInitialWorkspace(),
  activeSection: 'career',
  hydratedFromRepo: false,
  repoSeedAvailable: false,
  lastSyncMessage: null,
  quickLogModal: {
    open: false,
    editing: null,
  },

  initialize: async () => {
    const hasLocalData =
      typeof window !== 'undefined' &&
      Boolean(window.localStorage.getItem('career_vault_workspace_v1'));

    const repoWorkspace = await fetchRepoCareersJson();
    if (repoWorkspace) {
      set({ repoSeedAvailable: true });
      if (!hasLocalData) {
        saveWorkspaceToStorage(repoWorkspace);
        set({
          workspace: repoWorkspace,
          hydratedFromRepo: true,
        });
        return;
      }
    }

    if (!hasLocalData) {
      saveWorkspaceToStorage(get().workspace);
    }
  },

  setActiveSection: (section) => set({ activeSection: section }),

  setActiveSave: (saveId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        activeSaveId: saveId,
      }))
    ),

  clearSyncMessage: () => set({ lastSyncMessage: null }),

  openQuickLogModal: (options) =>
    set({
      quickLogModal: {
        open: true,
        editing: options?.editing ?? null,
        presetSeasonId: options?.presetSeasonId,
        presetCompetitionId: options?.presetCompetitionId,
        presetScope: options?.presetScope,
      },
    }),

  closeQuickLogModal: () =>
    set({
      quickLogModal: {
        open: false,
        editing: null,
      },
    }),

  createSave: (input) => {
    const newSave = createEmptySave(input);
    set(
      commitWorkspace((prev) => {
        const version = newSave.gameVersion;
        const isDefault = (DEFAULT_GAME_VERSIONS as readonly string[]).includes(
          version
        );
        const customGameVersions =
          !isDefault && !prev.customGameVersions.includes(version)
            ? [...prev.customGameVersions, version]
            : prev.customGameVersions;

        return {
          ...prev,
          activeSaveId: newSave.id,
          customGameVersions,
          saves: [newSave, ...prev.saves],
        };
      })
    );
    return newSave;
  },

  updateSaveMeta: (saveId, patch) =>
    set(
      commitWorkspace((prev) => {
        const version = patch.gameVersion?.trim();
        let customGameVersions = prev.customGameVersions;
        if (
          version &&
          !(DEFAULT_GAME_VERSIONS as readonly string[]).includes(version) &&
          !customGameVersions.includes(version)
        ) {
          customGameVersions = [...customGameVersions, version];
        }

        return {
          ...prev,
          customGameVersions,
          saves: updateSaveInList(prev.saves, saveId, (save) => ({
            ...save,
            ...patch,
            gameVersion: version ?? save.gameVersion,
          })),
        };
      })
    ),

  duplicateSave: (saveId) => {
    const source = get().workspace.saves.find((s) => s.id === saveId);
    if (!source) return null;
    const now = new Date().toISOString();
    const cloned: CareerSave = {
      ...structuredClone(source),
      id: createId('save'),
      name: `${source.name} (Bản sao)`,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };

    set(
      commitWorkspace((prev) => ({
        ...prev,
        activeSaveId: cloned.id,
        saves: [cloned, ...prev.saves],
      }))
    );
    return cloned;
  },

  toggleArchiveSave: (saveId) =>
    set(
      commitWorkspace((prev) => {
        const saves = updateSaveInList(prev.saves, saveId, (s) => ({
          ...s,
          archived: !s.archived,
        }));
        let activeSaveId = prev.activeSaveId;
        const toggled = saves.find((s) => s.id === saveId);
        if (toggled?.archived && activeSaveId === saveId) {
          activeSaveId =
            saves.find((s) => !s.archived)?.id ?? saves[0]?.id ?? null;
        }
        return { ...prev, saves, activeSaveId };
      })
    ),

  deleteSave: (saveId) =>
    set(
      commitWorkspace((prev) => {
        const saves = prev.saves.filter((s) => s.id !== saveId);
        const activeSaveId =
          prev.activeSaveId === saveId
            ? (saves.find((s) => !s.archived)?.id ?? saves[0]?.id ?? null)
            : prev.activeSaveId;
        return { ...prev, saves, activeSaveId };
      })
    ),

  registerGameVersion: (version) => {
    const clean = version.trim();
    if (!clean) return;
    set(
      commitWorkspace((prev) => {
        if (
          (DEFAULT_GAME_VERSIONS as readonly string[]).includes(clean) ||
          prev.customGameVersions.includes(clean)
        ) {
          return prev;
        }
        return {
          ...prev,
          customGameVersions: [...prev.customGameVersions, clean],
        };
      })
    );
  },

  updatePlayerProfile: (saveId, patch) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          playerProfile: { ...save.playerProfile, ...patch },
        })),
      }))
    ),

  upsertBalSeason: (saveId, season) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => {
          const exists = save.balSeasons.some((s) => s.id === season.id);
          let nextSeason = season;
          if (!exists && season.stintOrder === undefined) {
            const sameNum = save.balSeasons.filter(
              (s) => s.seasonNumber === season.seasonNumber
            );
            const maxStint = sameNum.reduce(
              (max, s, idx) => Math.max(max, s.stintOrder ?? idx + 1),
              0
            );
            nextSeason = { ...season, stintOrder: maxStint + 1 };
          }
          return {
            ...save,
            balSeasons: sortBalSeasonsChrono(
              upsertById(save.balSeasons, nextSeason)
            ),
          };
        }),
      }))
    ),

  deleteBalSeason: (saveId, seasonId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          balSeasons: save.balSeasons.filter((s) => s.id !== seasonId),
        })),
      }))
    ),

  upsertBalCompetition: (saveId, seasonId, competition) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          balSeasons: save.balSeasons.map((season) =>
            season.id === seasonId
              ? {
                  ...season,
                  competitions: upsertById(
                    season.competitions,
                    syncCompetitionTotals(competition)
                  ),
                }
              : season
          ),
        })),
      }))
    ),

  deleteBalCompetition: (saveId, seasonId, competitionId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          balSeasons: save.balSeasons.map((season) =>
            season.id === seasonId
              ? {
                  ...season,
                  competitions: season.competitions.filter(
                    (c) => c.id !== competitionId
                  ),
                }
              : season
          ),
        })),
      }))
    ),

  logBalMatch: (saveId, input) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => {
          let nextSeasons = save.balSeasons.map((s) => ({
            ...s,
            competitions: [...s.competitions],
          }));

          let preservedCreatedAt: string | undefined;

          // 1. If editing an existing match log, remove from its original competition first
          if (input.editingOrigin) {
            const { seasonId, competitionId, matchId } = input.editingOrigin;
            nextSeasons = nextSeasons.map((season) => {
              if (season.id !== seasonId) return season;
              return {
                ...season,
                competitions: season.competitions.map((comp) => {
                  if (comp.id !== competitionId) return comp;
                  const logs = Array.isArray(comp.matchLogs)
                    ? comp.matchLogs
                    : [];
                  const found = logs.find((l) => l.id === matchId);
                  if (found) preservedCreatedAt = found.createdAt;
                  const remaining = logs.filter((l) => l.id !== matchId);
                  return syncCompetitionTotals({
                    ...comp,
                    baselineStats: getCompetitionBaseline(comp),
                    matchLogs: remaining,
                  });
                }),
              };
            });
          }

          // 2. Ensure target season exists
          let targetSeasonId = input.seasonId;
          if (
            !targetSeasonId ||
            !nextSeasons.some((s) => s.id === targetSeasonId)
          ) {
            if (nextSeasons.length > 0) {
              const sorted = sortBalSeasonsChrono(nextSeasons);
              targetSeasonId = sorted[sorted.length - 1].id;
            } else {
              const autoSeason: BalSeasonRecord = {
                id: createId('bal_s'),
                seasonNumber: 1,
                stintOrder: 1,
                seasonLabel: save.currentSeasonLabel?.trim() || 'Mùa 1',
                club: save.playerProfile.currentClub?.trim() || 'CLB',
                appearances: 0,
                goals: 0,
                assists: 0,
                avgRating: 0,
                endOvr: save.playerProfile.currentOvr || 75,
                competitions: [],
              };
              nextSeasons.push(autoSeason);
              targetSeasonId = autoSeason.id;
            }
          }

          // 3. Build MatchLogEntry
          const entry: MatchLogEntry = {
            id: input.editingOrigin?.matchId ?? input.match.id ?? createId('match'),
            createdAt:
              input.match.createdAt ??
              preservedCreatedAt ??
              new Date().toISOString(),
            playedAt: input.match.playedAt?.trim() || undefined,
            opponent: input.match.opponent?.trim() || undefined,
            result: input.match.result,
            score: input.match.score?.trim() || undefined,
            goals: Math.max(0, Math.round(Number(input.match.goals) || 0)),
            assists: Math.max(0, Math.round(Number(input.match.assists) || 0)),
            rating: Math.max(
              0,
              Math.min(10, Number(Number(input.match.rating || 0).toFixed(2)))
            ),
            role: input.match.role === 'sub' ? 'sub' : 'starter',
            tags: Array.from(new Set(input.match.tags)),
            notes: input.match.notes?.trim() || undefined,
          };

          // 4. Insert entry into target competition (creating competition if needed)
          nextSeasons = nextSeasons.map((season) => {
            if (season.id !== targetSeasonId) return season;

            let targetCompIndex = input.competitionId
              ? season.competitions.findIndex(
                  (c) => c.id === input.competitionId
                )
              : -1;

            const cleanNewName = input.newCompetitionName?.trim() || '';
            const resolvedType =
              input.newCompetitionType ??
              inferCompetitionTypeFromName(cleanNewName || 'Giải VĐQG');

            if (targetCompIndex === -1 && cleanNewName) {
              targetCompIndex = season.competitions.findIndex(
                (c) =>
                  c.name.trim().toLowerCase() === cleanNewName.toLowerCase() &&
                  c.type === resolvedType
              );
            }

            if (targetCompIndex !== -1) {
              const existingComp = season.competitions[targetCompIndex];
              const baseline = getCompetitionBaseline(existingComp);
              const prevLogs = Array.isArray(existingComp.matchLogs)
                ? existingComp.matchLogs
                : [];
              const updatedComp = syncCompetitionTotals({
                ...existingComp,
                baselineStats: baseline,
                matchLogs: upsertById(prevLogs, entry),
              });
              const compsCopy = [...season.competitions];
              compsCopy[targetCompIndex] = updatedComp;
              return { ...season, competitions: compsCopy };
            }

            // Create a brand new competition on the fly
            const createdComp: CompetitionStat = syncCompetitionTotals({
              id: createId('comp'),
              type: resolvedType,
              name: cleanNewName || resolvedType,
              appearances: 0,
              goals: 0,
              assists: 0,
              avgRating: 0,
              baselineStats: {
                matches: 0,
                goals: 0,
                assists: 0,
                avgRating: 0,
              },
              matchLogs: [entry],
            });

            return {
              ...season,
              competitions: [...season.competitions, createdComp],
            };
          });

          return {
            ...save,
            balSeasons: sortBalSeasonsChrono(nextSeasons),
          };
        }),
      }))
    ),

  deleteBalMatch: (saveId, seasonId, competitionId, matchId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          balSeasons: save.balSeasons.map((season) => {
            if (season.id !== seasonId) return season;
            return {
              ...season,
              competitions: season.competitions.map((comp) => {
                if (comp.id !== competitionId) return comp;
                const baseline = getCompetitionBaseline(comp);
                const prevLogs = Array.isArray(comp.matchLogs)
                  ? comp.matchLogs
                  : [];
                return syncCompetitionTotals({
                  ...comp,
                  baselineStats: baseline,
                  matchLogs: prevLogs.filter((l) => l.id !== matchId),
                });
              }),
            };
          }),
        })),
      }))
    ),

  upsertTransfer: (saveId, transfer) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          transfers: upsertById(save.transfers, transfer),
        })),
      }))
    ),

  deleteTransfer: (saveId, transferId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          transfers: save.transfers.filter((t) => t.id !== transferId),
        })),
      }))
    ),

  upsertMilestone: (saveId, milestone) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          milestones: upsertById(save.milestones, milestone),
        })),
      }))
    ),

  deleteMilestone: (saveId, milestoneId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          milestones: save.milestones.filter((m) => m.id !== milestoneId),
        })),
      }))
    ),

  updateManagerProfile: (saveId, patch) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          managerProfile: { ...save.managerProfile, ...patch },
        })),
      }))
    ),

  upsertManagerSeason: (saveId, season) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          managerSeasons: upsertById(save.managerSeasons, season).sort(
            (a, b) => a.seasonNumber - b.seasonNumber
          ),
        })),
      }))
    ),

  deleteManagerSeason: (saveId, seasonId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          managerSeasons: save.managerSeasons.filter((s) => s.id !== seasonId),
        })),
      }))
    ),

  updateCustomProfile: (saveId, patch) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          customProfile: { ...save.customProfile, ...patch },
        })),
      }))
    ),

  upsertCustomSeason: (saveId, season) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          customSeasons: upsertById(save.customSeasons, season).sort(
            (a, b) => a.seasonNumber - b.seasonNumber
          ),
        })),
      }))
    ),

  deleteCustomSeason: (saveId, seasonId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          customSeasons: save.customSeasons.filter((s) => s.id !== seasonId),
        })),
      }))
    ),

  addTrophyPreset: (preset) => {
    const created: TrophyPreset = {
      ...preset,
      id: createId('preset'),
      isCustom: true,
    };
    set(
      commitWorkspace((prev) => ({
        ...prev,
        customTrophyPresets: [...prev.customTrophyPresets, created],
      }))
    );
    return created;
  },

  upsertTrophyAward: (saveId, award) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          trophies: upsertById(save.trophies, award),
        })),
      }))
    ),

  deleteTrophyAward: (saveId, awardId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          trophies: save.trophies.filter((t) => t.id !== awardId),
        })),
      }))
    ),

  upsertSaveNote: (saveId, note) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          notes: upsertById(save.notes, {
            ...note,
            updatedAt: new Date().toISOString(),
          }),
        })),
      }))
    ),

  deleteSaveNote: (saveId, noteId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        saves: updateSaveInList(prev.saves, saveId, (save) => ({
          ...save,
          notes: save.notes.filter((n) => n.id !== noteId),
        })),
      }))
    ),

  upsertGameNote: (note) =>
    set(
      commitWorkspace((prev) => {
        const version = note.gameVersion.trim() || 'FL27';
        const isDefault = (DEFAULT_GAME_VERSIONS as readonly string[]).includes(
          version
        );
        const customGameVersions =
          !isDefault && !prev.customGameVersions.includes(version)
            ? [...prev.customGameVersions, version]
            : prev.customGameVersions;

        return {
          ...prev,
          customGameVersions,
          gameNotes: upsertById(prev.gameNotes, {
            ...note,
            gameVersion: version,
            updatedAt: new Date().toISOString(),
          }),
        };
      })
    ),

  deleteGameNote: (noteId) =>
    set(
      commitWorkspace((prev) => ({
        ...prev,
        gameNotes: prev.gameNotes.filter((n) => n.id !== noteId),
      }))
    ),

  importJsonString: (jsonText, mode) => {
    const parsed = parseImportedJson(jsonText);
    const { workspace, summary } = applyImportToWorkspace(
      get().workspace,
      parsed,
      mode
    );
    saveWorkspaceToStorage(workspace);
    set({ workspace, lastSyncMessage: summary });
    return summary;
  },

  loadFromRepoJson: async (mode) => {
    const repoWorkspace = await fetchRepoCareersJson();
    if (!repoWorkspace) {
      throw new Error(
        'Không tìm thấy file public/data/careers.json hợp lệ trên máy chủ.'
      );
    }
    const { workspace, summary } = applyImportToWorkspace(
      get().workspace,
      { kind: 'workspace', workspace: repoWorkspace },
      mode
    );
    saveWorkspaceToStorage(workspace);
    set({
      workspace,
      repoSeedAvailable: true,
      lastSyncMessage: summary,
    });
    return summary;
  },

  resetToSeedData: () => {
    const seed = createSeedWorkspace();
    saveWorkspaceToStorage(seed);
    set({
      workspace: seed,
      lastSyncMessage: 'Đã khôi phục dữ liệu mẫu FL27 — Become A Legend.',
    });
  },
}));

export function useActiveSave(): CareerSave | null {
  return useCareerStore((state) => {
    const { saves, activeSaveId } = state.workspace;
    return saves.find((s) => s.id === activeSaveId) ?? saves[0] ?? null;
  });
}

export function useAllGameVersions(): string[] {
  const customGameVersions = useCareerStore(
    (state) => state.workspace.customGameVersions
  );
  const saves = useCareerStore((state) => state.workspace.saves);
  const gameNotes = useCareerStore((state) => state.workspace.gameNotes);

  return useMemo(() => {
    const set = new Set<string>(DEFAULT_GAME_VERSIONS);
    for (const v of customGameVersions) set.add(v);
    for (const s of saves) set.add(s.gameVersion);
    for (const n of gameNotes) set.add(n.gameVersion);
    return Array.from(set);
  }, [customGameVersions, saves, gameNotes]);
}

export function useAllTrophyPresets(): TrophyPreset[] {
  const custom = useCareerStore((s) => s.workspace.customTrophyPresets);
  return useMemo(() => [...BUILTIN_TROPHY_PRESETS, ...custom], [custom]);
}
