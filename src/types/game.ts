export type FactionId = 'solaris' | 'sylvan' | 'arcanum' | 'astral';

export type HeroClass =
  | 'guardian'
  | 'priestess'
  | 'ranger'
  | 'arcanist'
  | 'assassin'
  | 'warrior'
  | 'summoner'
  | 'oracle';

export type HeroRole = 'tank' | 'healer' | 'dps_ranged' | 'dps_magic' | 'assassin' | 'dps_melee' | 'controller' | 'support';

export type Rarity = 'rare' | 'epic' | 'legendary';

export type EquipmentSlot = 'weapon' | 'armor' | 'accessory';

export type ScreenId =
  | 'title'
  | 'citadel'
  | 'wilds'
  | 'campaign'
  | 'battle'
  | 'heroes'
  | 'hero_detail'
  | 'formation'
  | 'inventory'
  | 'summon'
  | 'settings'
  | 'showcase';

export type SkillType = 'ultimate' | 'active' | 'passive';

export type DamageType = 'physical' | 'magic' | 'true';

export interface HeroStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number; // 0..1
  critDmg: number; // e.g. 1.5
}

export interface SkillDefinition {
  id: string;
  name: string;
  type: SkillType;
  description: string;
  damageType?: DamageType;
  multiplier?: number;
  healMultiplier?: number;
  shieldMultiplier?: number;
  energyGrant?: number;
  stunDuration?: number;
  atkBuffPct?: number;
  targetType:
    | 'single_enemy'
    | 'backline_enemy'
    | 'all_enemies'
    | 'frontline_enemies'
    | 'lowest_ally'
    | 'all_allies'
    | 'self';
  cooldownSec?: number;
  vfxColor: string;
  vfxStyle: 'slash' | 'beam' | 'nova' | 'arrow' | 'heal' | 'shield' | 'shadow' | 'starfall' | 'flame';
}

export interface HeroAssets {
  fullBody: string;
  portrait: string;
  card: string;
  combat: string;
  accentColor: string;
  secondaryColor: string;
}

export interface HeroDefinition {
  id: string;
  name: string;
  title: string;
  heroClass: HeroClass;
  role: HeroRole;
  faction: FactionId;
  rarity: Rarity;
  range: 'melee' | 'ranged';
  recommendedRow: 'front' | 'back';
  personality: string;
  quote: string;
  lore: string;
  baseStats: HeroStats;
  growthPerLevel: {
    hp: number;
    atk: number;
    def: number;
    spd: number;
  };
  skills: [SkillDefinition, SkillDefinition, SkillDefinition];
  assets: HeroAssets;
}

export interface HeroInstance {
  heroId: string;
  unlocked: boolean;
  level: number;
  stars: number; // 1..5 ascension tier
  shards: number;
  skillLevel: number;
  equipment: Record<EquipmentSlot, string | null>; // InventoryItem.instanceId
}

export interface EquipmentTemplate {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rarity: Rarity;
  description: string;
  iconKey: string;
  baseBonus: Partial<HeroStats>;
  upgradePerLevel: Partial<HeroStats>;
}

export interface EquipmentInstance {
  instanceId: string;
  templateId: string;
  enhanceLevel: number;
  equippedByHeroId: string | null;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  title: string;
  faction: FactionId;
  role: HeroRole;
  range: 'melee' | 'ranged';
  isBoss?: boolean;
  sprite: string;
  accentColor: string;
  baseStats: HeroStats;
  ultimateSkill: SkillDefinition;
}

export interface StageEnemyPlacement {
  enemyId: string;
  slotIndex: number; // 0,1 front; 2,3,4 back
  level: number;
  statMultiplier?: number;
}

export interface StageReward {
  gold: number;
  heroExp: number;
  soulEssence: number;
  astralCrystals?: number;
  equipmentTemplateId?: string;
}

export interface StageDefinition {
  id: string; // e.g. "1-1"
  chapterId: number;
  stageNumber: number;
  name: string;
  subtitle: string;
  battlefieldBg: string;
  recommendedPower: number;
  isBossStage?: boolean;
  enemies: StageEnemyPlacement[];
  firstClearReward: StageReward;
  repeatReward: StageReward;
}

export interface ChapterDefinition {
  id: number;
  name: string;
  regionSubtitle: string;
  description: string;
  battlefieldBg: string;
  themeColor: string;
  stages: StageDefinition[];
}

export interface PlayerResources {
  gold: number;
  heroExp: number;
  soulEssence: number;
  astralCrystals: number;
  summonScrolls: number;
}

export interface AfkState {
  lastClaimAt: number; // epoch ms
  maxAccumulationMinutes: number; // default 720 (12h)
  quickClaimsToday: number;
  lastQuickClaimDate: string; // YYYY-MM-DD
}

export interface AfkPendingReward {
  elapsedMinutes: number;
  cappedMinutes: number;
  isCapped: boolean;
  gold: number;
  heroExp: number;
  soulEssence: number;
  bonusEquipmentTemplateId: string | null;
}

export interface SummonHistoryEntry {
  id: string;
  timestamp: number;
  heroId: string;
  rarity: Rarity;
  isNew: boolean;
  shardsAwarded: number;
}

export interface SummonState {
  totalPulls: number;
  pityCounter: number; // guaranteed legendary at 30
  history: SummonHistoryEntry[];
}

export interface GameSettings {
  sfxEnabled: boolean;
  ambientEnabled: boolean;
  battleSpeed: 1 | 2 | 4;
  autoUltimate: boolean;
  language: 'pt-BR';
  highQualityParticles: boolean;
}

export interface SaveDataV1 {
  schemaVersion: 1;
  createdAt: number;
  updatedAt: number;
  playerName: string;
  playerLevel: number;
  playerExp: number;
  resources: PlayerResources;
  heroes: Record<string, HeroInstance>;
  formation: (string | null)[]; // length 5: [0,1] front, [2,3,4] back
  equipmentInventory: EquipmentInstance[];
  materials: {
    sunForgeOre: number;
    sylvanDew: number;
    astralDust: number;
  };
  campaign: {
    completedStages: string[];
    highestStageId: string;
  };
  towerFloor: number;
  claimedQuests: string[];
  claimedBountiesDate: string;
  afkClaimsCount: number;
  levelUpsCount: number;
  afk: AfkState;
  summon: SummonState;
  settings: GameSettings;
}

export interface BattleUnitSnapshot {
  uid: string;
  definitionId: string;
  name: string;
  team: 'ally' | 'enemy';
  slotIndex: number;
  portrait: string;
  accentColor: string;
  hp: number;
  maxHp: number;
  shield: number;
  energy: number;
  maxEnergy: number;
  alive: boolean;
  stunned: boolean;
  ultReady: boolean;
  ultName: string;
  damageDealt: number;
  healingDone: number;
}

export interface BattleSummary {
  stageId: string;
  victory: boolean;
  durationSec: number;
  allySnapshots: BattleUnitSnapshot[];
  enemySnapshots: BattleUnitSnapshot[];
  rewards: StageReward | null;
  isFirstClear: boolean;
}
