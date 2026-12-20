import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { HERO_MAP } from '@/data/heroes/heroes';
import type {
  EquipmentInstance,
  FactionId,
  HeroInstance,
  HeroStats,
} from '@/types/game';

export interface SynergyBonus {
  label: string;
  description: string;
  atkPct: number;
  hpPct: number;
  spdPct: number;
  faction?: FactionId;
}

export function getEquipmentStats(eq: EquipmentInstance): Partial<HeroStats> {
  const tpl = EQUIPMENT_MAP[eq.templateId];
  if (!tpl) return {};
  const lvl = Math.max(0, eq.enhanceLevel);
  return {
    hp: (tpl.baseBonus.hp ?? 0) + (tpl.upgradePerLevel.hp ?? 0) * lvl,
    atk: (tpl.baseBonus.atk ?? 0) + (tpl.upgradePerLevel.atk ?? 0) * lvl,
    def: (tpl.baseBonus.def ?? 0) + (tpl.upgradePerLevel.def ?? 0) * lvl,
    spd: (tpl.baseBonus.spd ?? 0) + (tpl.upgradePerLevel.spd ?? 0) * lvl,
    critRate: (tpl.baseBonus.critRate ?? 0) + (tpl.upgradePerLevel.critRate ?? 0) * lvl,
    critDmg: (tpl.baseBonus.critDmg ?? 0) + (tpl.upgradePerLevel.critDmg ?? 0) * lvl,
  };
}

export function computeHeroStats(
  instance: HeroInstance,
  inventory: EquipmentInstance[]
): HeroStats {
  const def = HERO_MAP[instance.heroId];
  if (!def) {
    return { hp: 1000, atk: 100, def: 50, spd: 100, critRate: 0.1, critDmg: 1.5 };
  }

  const lvlDelta = Math.max(0, instance.level - 1);
  const starMult = 1 + Math.max(0, instance.stars - 1) * 0.16;

  let hp = Math.round((def.baseStats.hp + def.growthPerLevel.hp * lvlDelta) * starMult);
  let atk = Math.round((def.baseStats.atk + def.growthPerLevel.atk * lvlDelta) * starMult);
  let defense = Math.round((def.baseStats.def + def.growthPerLevel.def * lvlDelta) * starMult);
  let spd = Math.round(def.baseStats.spd + def.growthPerLevel.spd * lvlDelta);
  let critRate = def.baseStats.critRate;
  let critDmg = def.baseStats.critDmg;

  const eqIds = Object.values(instance.equipment).filter(Boolean) as string[];
  for (const eqId of eqIds) {
    const item = inventory.find((i) => i.instanceId === eqId);
    if (!item) continue;
    const bonus = getEquipmentStats(item);
    hp += bonus.hp ?? 0;
    atk += bonus.atk ?? 0;
    defense += bonus.def ?? 0;
    spd += bonus.spd ?? 0;
    critRate += bonus.critRate ?? 0;
    critDmg += bonus.critDmg ?? 0;
  }

  return {
    hp,
    atk,
    def: defense,
    spd,
    critRate: Math.min(0.85, Number(critRate.toFixed(3))),
    critDmg: Number(critDmg.toFixed(2)),
  };
}

export function computeHeroPower(
  instance: HeroInstance,
  inventory: EquipmentInstance[]
): number {
  const s = computeHeroStats(instance, inventory);
  const skillBonus = (instance.skillLevel - 1) * 140;
  return Math.round(s.hp * 0.28 + s.atk * 3.4 + s.def * 2.2 + s.spd * 3.5 + s.critRate * 1200 + skillBonus);
}

export function computeFormationSynergy(formation: (string | null)[]): SynergyBonus | null {
  const activeIds = formation.filter(Boolean) as string[];
  if (activeIds.length < 3) return null;

  const counts: Record<FactionId, number> = {
    solaris: 0,
    sylvan: 0,
    arcanum: 0,
    astral: 0,
  };

  for (const id of activeIds) {
    const h = HERO_MAP[id];
    if (h) counts[h.faction]++;
  }

  const entries = Object.entries(counts) as [FactionId, number][];
  entries.sort((a, b) => b[1] - a[1]);
  const [topFaction, topCount] = entries[0];

  if (topCount >= 5) {
    return {
      label: 'Convergência Plena (5)',
      description: '+22% ATQ e +22% Vida',
      atkPct: 0.22,
      hpPct: 0.22,
      spdPct: 0,
      faction: topFaction,
    };
  }
  if (topCount === 4) {
    return {
      label: 'Pacto Ancestral (4)',
      description: '+15% ATQ e +15% Vida',
      atkPct: 0.15,
      hpPct: 0.15,
      spdPct: 0,
      faction: topFaction,
    };
  }
  if (topCount === 3) {
    return {
      label: 'Sintonia de Facção (3)',
      description: '+10% ATQ e +10% Vida',
      atkPct: 0.1,
      hpPct: 0.1,
      spdPct: 0,
      faction: topFaction,
    };
  }

  const distinctFactions = entries.filter(([, count]) => count > 0).length;
  if (distinctFactions === 4) {
    return {
      label: 'Harmonia de Elyndra',
      description: '+8% ATQ, +8% Vida e +8% Vel.',
      atkPct: 0.08,
      hpPct: 0.08,
      spdPct: 0.08,
    };
  }

  return null;
}

export function computeTeamPower(
  formation: (string | null)[],
  heroes: Record<string, HeroInstance>,
  inventory: EquipmentInstance[]
): number {
  let base = 0;
  for (const id of formation) {
    if (!id) continue;
    const inst = heroes[id];
    if (inst?.unlocked) {
      base += computeHeroPower(inst, inventory);
    }
  }
  const syn = computeFormationSynergy(formation);
  if (syn) {
    base = Math.round(base * (1 + syn.atkPct * 0.5 + syn.hpPct * 0.5));
  }
  return base;
}

export function getLevelUpCost(currentLevel: number): {
  gold: number;
  heroExp: number;
  soulEssence: number;
} {
  const gold = Math.round(220 * Math.pow(1.22, currentLevel - 1));
  const heroExp = Math.round(180 * Math.pow(1.24, currentLevel - 1));
  const isBreakthrough = currentLevel % 10 === 0;
  const soulEssence = isBreakthrough ? Math.round(120 * (currentLevel / 10)) : 0;
  return { gold, heroExp, soulEssence };
}

export function getAscensionCost(currentStars: number): {
  shards: number;
  soulEssence: number;
  gold: number;
} {
  return {
    shards: 20 * currentStars,
    soulEssence: 180 * currentStars,
    gold: 1500 * currentStars,
  };
}

export function getEnhanceCost(currentEnhance: number): { gold: number } {
  return { gold: Math.round(350 * Math.pow(1.38, currentEnhance)) };
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace('.', ',')}k`;
  return Math.floor(n).toLocaleString('pt-BR');
}
