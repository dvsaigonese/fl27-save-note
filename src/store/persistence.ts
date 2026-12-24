import type {
  BalSeasonRecord,
  CareerSave,
  CareerVaultWorkspace,
  CompetitionStat,
  CompetitionType,
  ExportPayload,
  ImportMode,
  MatchLogEntry,
  MatchResult,
  MatchRole,
  MatchTag,
  TrophyPreset,
} from '../types';
import { createId, createSeedWorkspace } from './seedData';
import { syncCompetitionTotals } from './stats';

export const STORAGE_KEY = 'career_vault_workspace_v1';

export function loadWorkspaceFromStorage(): CareerVaultWorkspace | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return normalizeWorkspace(parsed);
  } catch {
    return null;
  }
}

export function saveWorkspaceToStorage(workspace: CareerVaultWorkspace): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  } catch (err) {
    console.warn('Career Vault: Không thể lưu vào localStorage:', err);
  }
}

export async function fetchRepoCareersJson(): Promise<CareerVaultWorkspace | null> {
  try {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const url = `${baseUrl.replace(/\/?$/, '/')}data/careers.json`;
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return null;
    const data = (await response.json()) as unknown;

    // Support both raw CareerVaultWorkspace and ExportPayload wrapper
    if (isObject(data) && data.kind === 'workspace' && data.workspace) {
      return normalizeWorkspace(data.workspace);
    }
    return normalizeWorkspace(data);
  } catch {
    return null;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const VALID_COMP_TYPES = new Set<CompetitionType>([
  'League',
  'Cup',
  'Continental',
  'National Team',
  'Other',
]);

const VALID_MATCH_TAGS = new Set<MatchTag>(['MOTM', 'FINAL', 'WINNER']);

function normalizeMatchLog(raw: unknown): MatchLogEntry | null {
  if (!isObject(raw)) return null;
  const result: MatchResult =
    raw.result === 'W' || raw.result === 'D' || raw.result === 'L'
      ? raw.result
      : 'W';
  const role: MatchRole = raw.role === 'sub' ? 'sub' : 'starter';
  const tags: MatchTag[] = Array.isArray(raw.tags)
    ? raw.tags.filter(
        (t): t is MatchTag =>
          typeof t === 'string' && VALID_MATCH_TAGS.has(t as MatchTag)
      )
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId('match'),
    createdAt:
      typeof raw.createdAt === 'string' && raw.createdAt
        ? raw.createdAt
        : new Date().toISOString(),
    playedAt: typeof raw.playedAt === 'string' ? raw.playedAt : undefined,
    opponent: typeof raw.opponent === 'string' ? raw.opponent : undefined,
    result,
    score: typeof raw.score === 'string' ? raw.score : undefined,
    goals: Math.max(0, Number(raw.goals) || 0),
    assists: Math.max(0, Number(raw.assists) || 0),
    rating: Math.max(0, Math.min(10, Number(raw.rating) || 0)),
    role,
    tags,
    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
  };
}

function normalizeCompetition(raw: unknown): CompetitionStat | null {
  if (!isObject(raw)) return null;
  const type: CompetitionType =
    typeof raw.type === 'string' && VALID_COMP_TYPES.has(raw.type as CompetitionType)
      ? (raw.type as CompetitionType)
      : 'League';

  const appearances = Math.max(0, Number(raw.appearances) || 0);
  const goals = Math.max(0, Number(raw.goals) || 0);
  const assists = Math.max(0, Number(raw.assists) || 0);
  const avgRating = Math.max(0, Math.min(10, Number(raw.avgRating) || 0));

  const hasBaseline = isObject(raw.baselineStats);
  const rawLogs = Array.isArray(raw.matchLogs)
    ? raw.matchLogs
        .map(normalizeMatchLog)
        .filter((l): l is MatchLogEntry => l !== null)
    : undefined;

  const baseComp: CompetitionStat = {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId('comp'),
    type,
    name: typeof raw.name === 'string' && raw.name ? raw.name : type,
    appearances,
    goals,
    assists,
    avgRating,
    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
  };

  if (hasBaseline || (rawLogs && rawLogs.length > 0)) {
    const baselineRaw = hasBaseline
      ? (raw.baselineStats as Record<string, unknown>)
      : null;
    baseComp.baselineStats = baselineRaw
      ? {
          matches: Math.max(0, Number(baselineRaw.matches) || 0),
          goals: Math.max(0, Number(baselineRaw.goals) || 0),
          assists: Math.max(0, Number(baselineRaw.assists) || 0),
          avgRating: Math.max(0, Math.min(10, Number(baselineRaw.avgRating) || 0)),
        }
      : {
          matches: appearances,
          goals,
          assists,
          avgRating,
        };
    baseComp.matchLogs = rawLogs ?? [];
    return syncCompetitionTotals(baseComp);
  }

  return baseComp;
}

function normalizeBalSeason(raw: unknown, idx: number): BalSeasonRecord | null {
  if (!isObject(raw)) return null;
  const competitions = Array.isArray(raw.competitions)
    ? raw.competitions
        .map(normalizeCompetition)
        .filter((c): c is CompetitionStat => c !== null)
    : [];

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId('bal_s'),
    seasonNumber: Math.max(1, Number(raw.seasonNumber) || idx + 1),
    stintOrder:
      typeof raw.stintOrder === 'number' && Number.isFinite(raw.stintOrder)
        ? raw.stintOrder
        : undefined,
    seasonLabel:
      typeof raw.seasonLabel === 'string' && raw.seasonLabel
        ? raw.seasonLabel
        : `Mùa ${Number(raw.seasonNumber) || idx + 1}`,
    club: typeof raw.club === 'string' ? raw.club : '',
    appearances: Math.max(0, Number(raw.appearances) || 0),
    goals: Math.max(0, Number(raw.goals) || 0),
    assists: Math.max(0, Number(raw.assists) || 0),
    avgRating: Math.max(0, Math.min(10, Number(raw.avgRating) || 0)),
    endOvr: Math.max(1, Math.min(99, Number(raw.endOvr) || 75)),
    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
    competitions,
  };
}

export function normalizeSave(raw: unknown): CareerSave | null {
  if (!isObject(raw)) return null;
  const now = new Date().toISOString();
  const mode =
    raw.mode === 'BAL' || raw.mode === 'MANAGER' || raw.mode === 'CUSTOM'
      ? raw.mode
      : 'BAL';
  const status =
    raw.status === 'active' ||
    raw.status === 'completed' ||
    raw.status === 'paused'
      ? raw.status
      : 'active';

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : createId('save'),
    name: typeof raw.name === 'string' && raw.name ? raw.name : 'Save không tên',
    gameVersion:
      typeof raw.gameVersion === 'string' && raw.gameVersion
        ? raw.gameVersion
        : 'FL27',
    mode,
    status,
    archived: Boolean(raw.archived),
    description: typeof raw.description === 'string' ? raw.description : '',
    currentSeasonLabel:
      typeof raw.currentSeasonLabel === 'string'
        ? raw.currentSeasonLabel
        : undefined,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    playerProfile: isObject(raw.playerProfile)
      ? {
          name: String(raw.playerProfile.name ?? 'Cầu thủ'),
          nationality: String(raw.playerProfile.nationality ?? ''),
          nationalTeam:
            typeof raw.playerProfile.nationalTeam === 'string'
              ? raw.playerProfile.nationalTeam
              : typeof raw.playerProfile.nationality === 'string' &&
                  raw.playerProfile.nationality.trim()
                ? raw.playerProfile.nationality.trim()
                : undefined,
          position: String(raw.playerProfile.position ?? 'CF'),
          secondaryPositions:
            typeof raw.playerProfile.secondaryPositions === 'string'
              ? raw.playerProfile.secondaryPositions
              : undefined,
          preferredFoot:
            raw.playerProfile.preferredFoot === 'Left' ||
            raw.playerProfile.preferredFoot === 'Both'
              ? raw.playerProfile.preferredFoot
              : 'Right',
          heightCm: Number(raw.playerProfile.heightCm) || 178,
          currentOvr: Number(raw.playerProfile.currentOvr) || 75,
          currentClub: String(raw.playerProfile.currentClub ?? ''),
          shirtNumber: Number(raw.playerProfile.shirtNumber) || 10,
          avatar:
            typeof raw.playerProfile.avatar === 'string'
              ? raw.playerProfile.avatar
              : undefined,
          bio:
            typeof raw.playerProfile.bio === 'string'
              ? raw.playerProfile.bio
              : undefined,
        }
      : {
          name: 'Cầu thủ',
          nationality: '',
          nationalTeam: '',
          position: 'CF',
          preferredFoot: 'Right',
          heightCm: 178,
          currentOvr: 75,
          currentClub: '',
          shirtNumber: 10,
        },
    balSeasons: Array.isArray(raw.balSeasons)
      ? raw.balSeasons
          .map((item, idx) => normalizeBalSeason(item, idx))
          .filter((s): s is BalSeasonRecord => s !== null)
      : [],
    transfers: Array.isArray(raw.transfers) ? raw.transfers : [],
    milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
    managerProfile: isObject(raw.managerProfile)
      ? {
          name: String(raw.managerProfile.name ?? 'HLV'),
          nationality: String(raw.managerProfile.nationality ?? ''),
          currentClub: String(raw.managerProfile.currentClub ?? ''),
          primaryFormation: String(
            raw.managerProfile.primaryFormation ?? '4-3-3'
          ),
          tacticalStyle:
            typeof raw.managerProfile.tacticalStyle === 'string'
              ? raw.managerProfile.tacticalStyle
              : undefined,
          avatar:
            typeof raw.managerProfile.avatar === 'string'
              ? raw.managerProfile.avatar
              : undefined,
          bio:
            typeof raw.managerProfile.bio === 'string'
              ? raw.managerProfile.bio
              : undefined,
        }
      : {
          name: 'HLV',
          nationality: '',
          currentClub: '',
          primaryFormation: '4-3-3',
        },
    managerSeasons: Array.isArray(raw.managerSeasons) ? raw.managerSeasons : [],
    customProfile: isObject(raw.customProfile)
      ? {
          title: String(raw.customProfile.title ?? 'Sự nghiệp Custom'),
          subtitle:
            typeof raw.customProfile.subtitle === 'string'
              ? raw.customProfile.subtitle
              : undefined,
          clubOrTeam: String(raw.customProfile.clubOrTeam ?? ''),
          roleLabel:
            typeof raw.customProfile.roleLabel === 'string'
              ? raw.customProfile.roleLabel
              : undefined,
          ratingLabel:
            typeof raw.customProfile.ratingLabel === 'string'
              ? raw.customProfile.ratingLabel
              : undefined,
          ratingValue:
            typeof raw.customProfile.ratingValue === 'string'
              ? raw.customProfile.ratingValue
              : undefined,
          avatar:
            typeof raw.customProfile.avatar === 'string'
              ? raw.customProfile.avatar
              : undefined,
          bio:
            typeof raw.customProfile.bio === 'string'
              ? raw.customProfile.bio
              : undefined,
        }
      : {
          title: 'Sự nghiệp Custom',
          clubOrTeam: '',
        },
    customSeasons: Array.isArray(raw.customSeasons) ? raw.customSeasons : [],
    trophies: Array.isArray(raw.trophies) ? raw.trophies : [],
    notes: Array.isArray(raw.notes) ? raw.notes : [],
  };
}

export function normalizeWorkspace(raw: unknown): CareerVaultWorkspace | null {
  if (!isObject(raw)) return null;
  if (!Array.isArray(raw.saves)) return null;

  const saves = raw.saves
    .map(normalizeSave)
    .filter((s): s is CareerSave => s !== null);

  const activeSaveId =
    typeof raw.activeSaveId === 'string' &&
    saves.some((s) => s.id === raw.activeSaveId)
      ? raw.activeSaveId
      : (saves.find((s) => !s.archived)?.id ?? saves[0]?.id ?? null);

  return {
    schemaVersion: typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 1,
    updatedAt:
      typeof raw.updatedAt === 'string'
        ? raw.updatedAt
        : new Date().toISOString(),
    activeSaveId,
    customGameVersions: Array.isArray(raw.customGameVersions)
      ? raw.customGameVersions.filter((v): v is string => typeof v === 'string')
      : [],
    customTrophyPresets: Array.isArray(raw.customTrophyPresets)
      ? (raw.customTrophyPresets as TrophyPreset[])
      : [],
    saves,
    gameNotes: Array.isArray(raw.gameNotes) ? raw.gameNotes : [],
  };
}

export function buildWorkspaceExport(
  workspace: CareerVaultWorkspace
): ExportPayload {
  return {
    kind: 'workspace',
    exportedAt: new Date().toISOString(),
    workspace,
  };
}

export function buildSingleSaveExport(
  save: CareerSave,
  customTrophyPresets: TrophyPreset[]
): ExportPayload {
  return {
    kind: 'single-save',
    exportedAt: new Date().toISOString(),
    save,
    customTrophyPresets,
  };
}

export function downloadJsonFile(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function slugifyFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48) || 'career-save'
  );
}

export interface ParsedImportResult {
  kind: 'workspace' | 'single-save';
  workspace?: CareerVaultWorkspace;
  save?: CareerSave;
  customTrophyPresets?: TrophyPreset[];
}

export function parseImportedJson(jsonText: string): ParsedImportResult {
  const parsed = JSON.parse(jsonText) as unknown;

  if (!isObject(parsed)) {
    throw new Error('File JSON không hợp lệ.');
  }

  // Case 1: ExportPayload wrapper (workspace)
  if (parsed.kind === 'workspace' && parsed.workspace) {
    const workspace = normalizeWorkspace(parsed.workspace);
    if (!workspace) throw new Error('Dữ liệu workspace trong file không hợp lệ.');
    return { kind: 'workspace', workspace };
  }

  // Case 2: ExportPayload wrapper (single-save)
  if (parsed.kind === 'single-save' && parsed.save) {
    const save = normalizeSave(parsed.save);
    if (!save) throw new Error('Dữ liệu save trong file không hợp lệ.');
    const customTrophyPresets = Array.isArray(parsed.customTrophyPresets)
      ? (parsed.customTrophyPresets as TrophyPreset[])
      : [];
    return { kind: 'single-save', save, customTrophyPresets };
  }

  // Case 3: Raw workspace object (e.g. careers.json directly)
  if (Array.isArray(parsed.saves)) {
    const workspace = normalizeWorkspace(parsed);
    if (!workspace) throw new Error('Cấu trúc careers.json không hợp lệ.');
    return { kind: 'workspace', workspace };
  }

  // Case 4: Raw single save object
  if (typeof parsed.name === 'string' && typeof parsed.mode === 'string') {
    const save = normalizeSave(parsed);
    if (!save) throw new Error('Cấu trúc save không hợp lệ.');
    return { kind: 'single-save', save };
  }

  throw new Error(
    'Không nhận diện được định dạng Career Vault JSON. Vui lòng chọn file được xuất từ ứng dụng.'
  );
}

export function applyImportToWorkspace(
  current: CareerVaultWorkspace,
  imported: ParsedImportResult,
  mode: ImportMode
): { workspace: CareerVaultWorkspace; summary: string } {
  const now = new Date().toISOString();

  if (imported.kind === 'single-save' && imported.save) {
    const incoming = imported.save;
    const mergedPresets = mergePresets(
      current.customTrophyPresets,
      imported.customTrophyPresets ?? []
    );

    if (mode === 'overwrite') {
      const next: CareerVaultWorkspace = {
        ...current,
        updatedAt: now,
        activeSaveId: incoming.id,
        saves: [incoming],
        customTrophyPresets: mergedPresets,
      };
      return {
        workspace: next,
        summary: `Đã ghi đè workspace bằng save "${incoming.name}".`,
      };
    }

    const exists = current.saves.some((s) => s.id === incoming.id);
    const saveToAdd: CareerSave = exists
      ? {
          ...incoming,
          id: createId('save'),
          name: `${incoming.name} (Imported)`,
          updatedAt: now,
        }
      : incoming;

    const customVersions = Array.from(
      new Set([...current.customGameVersions, saveToAdd.gameVersion])
    );

    return {
      workspace: {
        ...current,
        updatedAt: now,
        activeSaveId: saveToAdd.id,
        customGameVersions: customVersions,
        customTrophyPresets: mergedPresets,
        saves: [saveToAdd, ...current.saves],
      },
      summary: `Đã nhập thêm save "${saveToAdd.name}".`,
    };
  }

  if (imported.kind === 'workspace' && imported.workspace) {
    const incoming = imported.workspace;

    if (mode === 'overwrite') {
      return {
        workspace: {
          ...incoming,
          updatedAt: now,
        },
        summary: `Đã khôi phục toàn bộ workspace (${incoming.saves.length} save, ${incoming.gameNotes.length} ghi chú phiên bản game).`,
      };
    }

    // Merge saves without clobbering existing IDs
    const existingIds = new Set(current.saves.map((s) => s.id));
    const addedSaves: CareerSave[] = [];
    for (const save of incoming.saves) {
      if (existingIds.has(save.id)) {
        addedSaves.push({
          ...save,
          id: createId('save'),
          name: `${save.name} (Imported)`,
          updatedAt: now,
        });
      } else {
        addedSaves.push(save);
      }
    }

    // Merge gameNotes avoiding exact duplicate IDs
    const existingNoteIds = new Set(current.gameNotes.map((n) => n.id));
    const addedNotes = incoming.gameNotes.filter(
      (n) => !existingNoteIds.has(n.id)
    );

    const mergedVersions = Array.from(
      new Set([
        ...current.customGameVersions,
        ...incoming.customGameVersions,
        ...addedSaves.map((s) => s.gameVersion),
      ])
    );

    const mergedPresets = mergePresets(
      current.customTrophyPresets,
      incoming.customTrophyPresets
    );

    return {
      workspace: {
        ...current,
        updatedAt: now,
        activeSaveId:
          current.activeSaveId ?? addedSaves[0]?.id ?? incoming.activeSaveId,
        customGameVersions: mergedVersions,
        customTrophyPresets: mergedPresets,
        saves: [...current.saves, ...addedSaves],
        gameNotes: [...current.gameNotes, ...addedNotes],
      },
      summary: `Đã gộp thêm ${addedSaves.length} save và ${addedNotes.length} ghi chú phiên bản game.`,
    };
  }

  return {
    workspace: createSeedWorkspace(),
    summary: 'Đã khôi phục dữ liệu mặc định.',
  };
}

function mergePresets(
  existing: TrophyPreset[],
  incoming: TrophyPreset[]
): TrophyPreset[] {
  const map = new Map<string, TrophyPreset>();
  for (const p of existing) map.set(p.id, p);
  for (const p of incoming) {
    if (!map.has(p.id)) map.set(p.id, p);
  }
  return Array.from(map.values());
}

/**
 * Compresses an uploaded image file to a lightweight WebP/JPEG data URL
 * so localStorage & JSON backups remain fast and compact.
 */
export function compressImageToBase64(
  file: File,
  maxDimension = 360,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File không phải ảnh hợp lệ.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width, img.height)
        );
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không khởi tạo được canvas để nén ảnh.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        const outputType = isPng ? 'image/webp' : 'image/jpeg';
        let dataUrl = canvas.toDataURL(outputType, quality);
        if (!dataUrl.startsWith(`data:${outputType}`)) {
          dataUrl = canvas.toDataURL('image/png');
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
