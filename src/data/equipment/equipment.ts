import type { EquipmentTemplate } from '@/types/game';

export const EQUIPMENT_TEMPLATES: EquipmentTemplate[] = [
  // WEAPONS
  {
    id: 'eq_solar_blade',
    name: 'Lâmina da Alvorada',
    slot: 'weapon',
    rarity: 'rare',
    description: 'Espada temperada em pedra solar, confiável para batalhas iniciais.',
    iconKey: 'sword',
    baseBonus: { atk: 42, critRate: 0.03 },
    upgradePerLevel: { atk: 14 },
  },
  {
    id: 'eq_sylvan_bow',
    name: 'Arco das Folhas Vivas',
    slot: 'weapon',
    rarity: 'epic',
    description: 'Madeira viva do Bosque Esmeralda que amplia a precisão e velocidade.',
    iconKey: 'crosshair',
    baseBonus: { atk: 78, spd: 5, critRate: 0.06 },
    upgradePerLevel: { atk: 22, spd: 1 },
  },
  {
    id: 'eq_arcanum_scepter',
    name: 'Cetro de Aethel',
    slot: 'weapon',
    rarity: 'epic',
    description: 'Cristal rúnico antigo que canaliza torrentes de energia arcana.',
    iconKey: 'wand',
    baseBonus: { atk: 86, hp: 180, critRate: 0.05 },
    upgradePerLevel: { atk: 24, hp: 45 },
  },
  {
    id: 'eq_eclipse_greatsword',
    name: 'Montante Estelar de Elyndra',
    slot: 'weapon',
    rarity: 'legendary',
    description: 'Relíquia forjada sob o alinhamento astral. Poder ofensivo supremo.',
    iconKey: 'flame',
    baseBonus: { atk: 138, critRate: 0.1, critDmg: 0.15 },
    upgradePerLevel: { atk: 34, hp: 60 },
  },

  // ARMORS
  {
    id: 'eq_ironwood_mail',
    name: 'Cota de Madeira-Ferro',
    slot: 'armor',
    rarity: 'rare',
    description: 'Proteção leve entrelaçada com fibras encantadas da floresta.',
    iconKey: 'shield',
    baseBonus: { hp: 360, def: 32 },
    upgradePerLevel: { hp: 95, def: 10 },
  },
  {
    id: 'eq_solaris_cuirass',
    name: 'Couraça de Marfim Solar',
    slot: 'armor',
    rarity: 'epic',
    description: 'Armadura cerimonial dourada capaz de absorver impactos devastadores.',
    iconKey: 'shield',
    baseBonus: { hp: 640, def: 62 },
    upgradePerLevel: { hp: 155, def: 16 },
  },
  {
    id: 'eq_astral_mantle',
    name: 'Manto do Véu Estelar',
    slot: 'armor',
    rarity: 'legendary',
    description: 'Tecido cósmico que protege a alma e eleva o vigor vital.',
    iconKey: 'sparkles',
    baseBonus: { hp: 1050, def: 92, spd: 6 },
    upgradePerLevel: { hp: 230, def: 22 },
  },

  // ACCESSORIES
  {
    id: 'eq_emerald_pendant',
    name: 'Amuleto do Orvalho',
    slot: 'accessory',
    rarity: 'rare',
    description: 'Gema verde suave que fortalece a vitalidade do portador.',
    iconKey: 'gem',
    baseBonus: { hp: 240, atk: 24, spd: 3 },
    upgradePerLevel: { hp: 70, atk: 8 },
  },
  {
    id: 'eq_rune_ring',
    name: 'Anel do Círculo Violeta',
    slot: 'accessory',
    rarity: 'epic',
    description: 'Gravado com runas de aceleração para golpes mais rápidos e precisos.',
    iconKey: 'gem',
    baseBonus: { atk: 54, spd: 8, critRate: 0.06 },
    upgradePerLevel: { atk: 16, spd: 1 },
  },
  {
    id: 'eq_astrolabe_crest',
    name: 'Astrolábio das Almas',
    slot: 'accessory',
    rarity: 'legendary',
    description: 'Relíquia celestial que harmoniza todos os atributos do herói.',
    iconKey: 'compass',
    baseBonus: { hp: 580, atk: 88, def: 48, spd: 10, critRate: 0.08 },
    upgradePerLevel: { hp: 140, atk: 24, def: 12 },
  },
];

export const EQUIPMENT_MAP: Record<string, EquipmentTemplate> = Object.fromEntries(
  EQUIPMENT_TEMPLATES.map((eq) => [eq.id, eq])
);
