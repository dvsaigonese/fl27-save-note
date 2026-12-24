import type { TrophyAccent, TrophyCategory, TrophyIconKey } from '../types';

export interface TrophyCatalogEntry {
  id: string;
  name: string;
  shortName: string;
  monogram: string;
  category: TrophyCategory;
  assetFile?: string;
  aliases: string[];
  icon: TrophyIconKey;
  accent: TrophyAccent;
}

export function resolveTrophyAssetUrl(assetFile: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/?$/, '/')}assets/trophies/${assetFile}`;
}

export const TROPHY_CATALOG: TrophyCatalogEntry[] = [
  // Continental & International Club Trophies
  {
    id: 'ucl',
    name: 'UEFA Champions League',
    shortName: 'UCL',
    monogram: 'UCL',
    category: 'team',
    assetFile: 'champions-league.png',
    aliases: ['champions league', 'c1', 'ucl'],
    icon: 'trophy',
    accent: 'blue',
  },
  {
    id: 'uel',
    name: 'UEFA Europa League',
    shortName: 'UEL',
    monogram: 'UEL',
    category: 'team',
    assetFile: 'europa-league.png',
    aliases: ['europa league', 'c2', 'uel'],
    icon: 'trophy',
    accent: 'gold',
  },
  {
    id: 'uecl',
    name: 'UEFA Conference League',
    shortName: 'UECL',
    monogram: 'UECL',
    category: 'team',
    assetFile: 'conference-league.png',
    aliases: ['conference league', 'c3', 'uecl'],
    icon: 'trophy',
    accent: 'emerald',
  },
  {
    id: 'uefa-super-cup',
    name: 'UEFA Super Cup',
    shortName: 'Super Cup',
    monogram: 'USC',
    category: 'team',
    assetFile: 'uefa-super-cup.png',
    aliases: ['uefa super cup', 'siêu cúp châu âu', 'sieu cup chau au'],
    icon: 'shield',
    accent: 'silver',
  },
  {
    id: 'club-world-cup',
    name: 'FIFA Club World Cup',
    shortName: 'Club WC',
    monogram: 'CWC',
    category: 'team',
    assetFile: 'club-world-cup.png',
    aliases: ['club world cup', 'fifa club world cup'],
    icon: 'globe',
    accent: 'gold',
  },

  // Top 5 Domestic Leagues
  {
    id: 'premier-league',
    name: 'Premier League',
    shortName: 'EPL',
    monogram: 'EPL',
    category: 'team',
    assetFile: 'premier-league.png',
    aliases: ['premier league', 'ngoại hạng anh', 'epl'],
    icon: 'crown',
    accent: 'purple',
  },
  {
    id: 'la-liga',
    name: 'La Liga',
    shortName: 'La Liga',
    monogram: 'LAL',
    category: 'team',
    assetFile: 'la-liga.png',
    aliases: ['la liga', 'laliga'],
    icon: 'crown',
    accent: 'crimson',
  },
  {
    id: 'serie-a',
    name: 'Serie A',
    shortName: 'Serie A',
    monogram: 'SA',
    category: 'team',
    assetFile: 'serie-a.png',
    aliases: ['serie a', 'scudetto'],
    icon: 'crown',
    accent: 'blue',
  },
  {
    id: 'bundesliga',
    name: 'Bundesliga',
    shortName: 'Bundesliga',
    monogram: 'BUN',
    category: 'team',
    assetFile: 'bundesliga.png',
    aliases: ['bundesliga'],
    icon: 'crown',
    accent: 'crimson',
  },
  {
    id: 'ligue-1',
    name: 'Ligue 1',
    shortName: 'Ligue 1',
    monogram: 'L1',
    category: 'team',
    assetFile: 'ligue-1.png',
    aliases: ['ligue 1', 'ligue1'],
    icon: 'crown',
    accent: 'emerald',
  },

  // Major Domestic Cups
  {
    id: 'fa-cup',
    name: 'FA Cup',
    shortName: 'FA Cup',
    monogram: 'FA',
    category: 'team',
    assetFile: 'fa-cup.png',
    aliases: ['fa cup', 'emirates fa cup'],
    icon: 'shield',
    accent: 'crimson',
  },
  {
    id: 'copa-del-rey',
    name: 'Copa del Rey',
    shortName: 'Copa del Rey',
    monogram: 'CDR',
    category: 'team',
    assetFile: 'copa-del-rey.png',
    aliases: ['copa del rey'],
    icon: 'shield',
    accent: 'crimson',
  },
  {
    id: 'coppa-italia',
    name: 'Coppa Italia',
    shortName: 'Coppa Italia',
    monogram: 'CI',
    category: 'team',
    assetFile: 'coppa-italia.png',
    aliases: ['coppa italia'],
    icon: 'shield',
    accent: 'emerald',
  },
  {
    id: 'dfb-pokal',
    name: 'DFB-Pokal',
    shortName: 'DFB-Pokal',
    monogram: 'DFB',
    category: 'team',
    assetFile: 'dfb-pokal.png',
    aliases: ['dfb-pokal', 'dfb pokal'],
    icon: 'shield',
    accent: 'gold',
  },

  // International National Team Trophies
  {
    id: 'world-cup',
    name: 'FIFA World Cup',
    shortName: 'World Cup',
    monogram: 'WC',
    category: 'team',
    assetFile: 'world-cup.png',
    aliases: ['world cup', 'fifa world cup'],
    icon: 'globe',
    accent: 'gold',
  },
  {
    id: 'euro',
    name: 'UEFA Euro',
    shortName: 'Euro',
    monogram: 'EURO',
    category: 'team',
    assetFile: 'uefa-euro.png',
    aliases: ['uefa euro', 'euro 2024', 'euro 2028', 'euro'],
    icon: 'trophy',
    accent: 'blue',
  },
  {
    id: 'copa-america',
    name: 'Copa América',
    shortName: 'Copa América',
    monogram: 'CA',
    category: 'team',
    assetFile: 'copa-america.png',
    aliases: ['copa america', 'copa américa'],
    icon: 'trophy',
    accent: 'blue',
  },
  {
    id: 'asian-cup',
    name: 'AFC Asian Cup',
    shortName: 'Asian Cup',
    monogram: 'AFC',
    category: 'team',
    assetFile: 'asian-cup.png',
    aliases: ['asian cup', 'afc asian cup'],
    icon: 'trophy',
    accent: 'emerald',
  },

  // Generic Domestic Presets (for other leagues/cups)
  {
    id: 'domestic-league',
    name: 'Vô địch Quốc gia (League Title)',
    shortName: 'VĐQG',
    monogram: 'LG',
    category: 'team',
    aliases: ['vô địch quốc gia', 'league title'],
    icon: 'crown',
    accent: 'emerald',
  },
  {
    id: 'domestic-cup',
    name: 'Cúp Quốc gia (Domestic Cup)',
    shortName: 'Cúp QG',
    monogram: 'CUP',
    category: 'team',
    aliases: ['cúp quốc gia', 'domestic cup'],
    icon: 'shield',
    accent: 'purple',
  },
  {
    id: 'domestic-super-cup',
    name: 'Siêu cúp Quốc gia',
    shortName: 'Siêu cúp',
    monogram: 'SC',
    category: 'team',
    aliases: ['siêu cúp quốc gia', 'super cup'],
    icon: 'medal',
    accent: 'silver',
  },

  // Individual Awards
  {
    id: 'ballon-dor',
    name: "Ballon d'Or",
    shortName: "Ballon d'Or",
    monogram: 'BDO',
    category: 'individual',
    assetFile: 'ballon-dor.png',
    aliases: ["ballon d'or", 'ballon dor', 'quả bóng vàng'],
    icon: 'crown',
    accent: 'gold',
  },
  {
    id: 'fifa-the-best',
    name: 'FIFA The Best',
    shortName: 'The Best',
    monogram: 'BEST',
    category: 'individual',
    assetFile: 'fifa-the-best.png',
    aliases: ['fifa the best', 'the best'],
    icon: 'star',
    accent: 'silver',
  },
  {
    id: 'golden-shoe',
    name: 'Chiếc giày Vàng Châu Âu',
    shortName: 'Golden Shoe',
    monogram: 'EGS',
    category: 'individual',
    assetFile: 'golden-boot.png',
    aliases: ['golden shoe', 'golden boot', 'chiếc giày vàng'],
    icon: 'flame',
    accent: 'gold',
  },
  {
    id: 'uefa-poty',
    name: "UEFA Men's Player of the Year",
    shortName: 'UEFA POTY',
    monogram: 'POTY',
    category: 'individual',
    aliases: ['uefa player of the year', 'uefa poty'],
    icon: 'award',
    accent: 'silver',
  },
  {
    id: 'league-top-scorer',
    name: 'Vua phá lưới Giải VĐQG',
    shortName: 'Vua phá lưới',
    monogram: 'TOP',
    category: 'individual',
    assetFile: 'golden-boot.png',
    aliases: ['vua phá lưới', 'top scorer', 'pichichi', 'capocannoniere'],
    icon: 'flame',
    accent: 'crimson',
  },
  {
    id: 'ucl-top-scorer',
    name: 'Vua phá lưới Châu Âu',
    shortName: 'Top Scorer EU',
    monogram: 'EU+',
    category: 'individual',
    assetFile: 'champions-league.png',
    aliases: ['vua phá lưới châu âu', 'ucl top scorer'],
    icon: 'flame',
    accent: 'blue',
  },
  {
    id: 'top-assists',
    name: 'Vua kiến tạo (Playmaker)',
    shortName: 'Playmaker',
    monogram: 'AST',
    category: 'individual',
    aliases: ['vua kiến tạo', 'playmaker', 'top assists'],
    icon: 'star',
    accent: 'emerald',
  },
  {
    id: 'pots',
    name: 'Cầu thủ xuất sắc nhất mùa',
    shortName: 'POTS',
    monogram: 'POTS',
    category: 'individual',
    aliases: ['player of the season', 'cầu thủ xuất sắc nhất mùa', 'mvp'],
    icon: 'medal',
    accent: 'purple',
  },
  {
    id: 'mots',
    name: 'HLV xuất sắc nhất mùa',
    shortName: 'MOTS',
    monogram: 'MOTS',
    category: 'individual',
    aliases: ['manager of the season', 'hlv xuất sắc nhất mùa'],
    icon: 'award',
    accent: 'emerald',
  },
  {
    id: 'toty',
    name: 'Đội hình tiêu biểu năm',
    shortName: 'TOTY',
    monogram: 'TOTY',
    category: 'individual',
    aliases: ['team of the year', 'đội hình tiêu biểu', 'toty'],
    icon: 'star',
    accent: 'silver',
  },
];

export function buildMonogram(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CV';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function findCatalogEntry(input: {
  presetId?: string;
  name?: string;
}): TrophyCatalogEntry | undefined {
  if (input.presetId) {
    const byId = TROPHY_CATALOG.find((e) => e.id === input.presetId);
    if (byId) return byId;
  }
  const cleanName = input.name?.trim().toLowerCase();
  if (!cleanName) return undefined;

  return TROPHY_CATALOG.find(
    (entry) =>
      entry.name.toLowerCase() === cleanName ||
      entry.shortName.toLowerCase() === cleanName ||
      entry.aliases.some((alias) => cleanName.includes(alias))
  );
}

export function resolveTrophyVisual(input: {
  presetId?: string;
  name: string;
  imageUrl?: string;
}): { src?: string; monogram: string } {
  const entry = findCatalogEntry(input);
  const monogram = entry?.monogram ?? buildMonogram(input.name);

  if (input.imageUrl && input.imageUrl.trim()) {
    return { src: input.imageUrl.trim(), monogram };
  }

  if (entry?.assetFile) {
    return {
      src: resolveTrophyAssetUrl(entry.assetFile),
      monogram,
    };
  }

  return { src: undefined, monogram };
}
