import type { SaveDataV1 } from '@/types/game';

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  getProgress: (save: SaveDataV1) => number;
  reward: {
    gold?: number;
    heroExp?: number;
    soulEssence?: number;
    astralCrystals?: number;
  };
}

export const QUESTS: QuestDefinition[] = [
  {
    id: 'q_afk_1',
    title: 'Guardião Paciente',
    description: 'Colete recompensas do Baú das Almas (AFK) 1 vez.',
    target: 1,
    getProgress: (s) => s.afkClaimsCount,
    reward: { gold: 1200, astralCrystals: 200 },
  },
  {
    id: 'q_stage_1',
    title: 'Primeiro Passo no Bosque',
    description: 'Conclua a Fase 1-1 da Campanha.',
    target: 1,
    getProgress: (s) => s.campaign.completedStages.length,
    reward: { gold: 2000, heroExp: 1500, astralCrystals: 300 },
  },
  {
    id: 'q_level_3',
    title: 'Forja de Almas',
    description: 'Evolua qualquer herói 3 vezes.',
    target: 3,
    getProgress: (s) => s.levelUpsCount,
    reward: { gold: 1800, soulEssence: 180, astralCrystals: 250 },
  },
  {
    id: 'q_summon_1',
    title: 'Chamado do Altar',
    description: 'Realize ao menos 1 invocação no Altar das Almas.',
    target: 1,
    getProgress: (s) => s.summon.totalPulls,
    reward: { gold: 2500, astralCrystals: 350 },
  },
  {
    id: 'q_chapter_1',
    title: 'Libertador do Bosque Esmeralda',
    description: 'Conclua 4 fases da Campanha (Capítulo I completo).',
    target: 4,
    getProgress: (s) => s.campaign.completedStages.length,
    reward: { gold: 5000, soulEssence: 400, astralCrystals: 600 },
  },
];

export interface ShopOffer {
  id: string;
  name: string;
  description: string;
  costGold: number;
  grant: {
    heroExp?: number;
    soulEssence?: number;
    astralCrystals?: number;
    equipmentTemplateId?: string;
  };
}

export const SHOP_OFFERS: ShopOffer[] = [
  {
    id: 'shop_exp_pack',
    name: 'Baú de EXP de Herói',
    description: '+1.800 EXP para evoluir seus heróis rapidamente.',
    costGold: 1500,
    grant: { heroExp: 1800 },
  },
  {
    id: 'shop_essence_pack',
    name: 'Frasco de Essência de Alma',
    description: '+220 Essência de Alma para ascensão e habilidades.',
    costGold: 2200,
    grant: { soulEssence: 220 },
  },
  {
    id: 'shop_crystal_pouch',
    name: 'Cristais do Viajante',
    description: '+250 Cristais Astrais para o Altar das Almas.',
    costGold: 3800,
    grant: { astralCrystals: 250 },
  },
  {
    id: 'shop_solaris_armor',
    name: 'Couraça de Marfim Solar',
    description: 'Armadura Épica (+640 Vida, +62 DEF).',
    costGold: 4500,
    grant: { equipmentTemplateId: 'eq_solaris_cuirass' },
  },
  {
    id: 'shop_arcanum_scepter',
    name: 'Cetro de Aethel',
    description: 'Arma Épica (+86 ATQ, +180 Vida, +5% Crít.).',
    costGold: 4800,
    grant: { equipmentTemplateId: 'eq_arcanum_scepter' },
  },
];
