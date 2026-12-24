import {
  TROPHY_CATALOG,
  resolveTrophyAssetUrl,
} from '../data/trophyCatalog';
import type { TrophyPreset } from '../types';

export const BUILTIN_TROPHY_PRESETS: TrophyPreset[] = TROPHY_CATALOG.map(
  (entry) => ({
    id: entry.id,
    name: entry.name,
    shortName: entry.shortName,
    category: entry.category,
    icon: entry.icon,
    accent: entry.accent,
    imageUrl: entry.assetFile
      ? resolveTrophyAssetUrl(entry.assetFile)
      : undefined,
  })
);
