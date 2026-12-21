import type { AnimationClip, AnimationStateId, BonePose } from '../types';

export interface ExpressiveConfig {
  idleBones: Partial<Record<keyof Record<string, BonePose>, BonePose>>;
  primaryColor: string;
  magicColor: string;
  style: 'heavy' | 'agile' | 'archer' | 'caster';
  skill2Name: string;
  skill2Desc: string;
  tauntDesc: string;
  inspectionDesc: string;
}

/**
 * Generates archetype-authentic extra expressive & reaction clips
 * (landing, skill2, heavy_hit, knockback, defeat, taunt, interaction, inspection)
 * tailored to each hero's unique idle stance, weapon weight, and personality.
 */
export function buildExpressiveClips(
  cfg: ExpressiveConfig
): Pick<
  Record<AnimationStateId, AnimationClip>,
  | 'landing'
  | 'skill2'
  | 'heavy_hit'
  | 'knockback'
  | 'defeat'
  | 'taunt'
  | 'interaction'
  | 'inspection'
> {
  const base = cfg.idleBones as Record<string, BonePose>;
  const isHeavy = cfg.style === 'heavy';
  const isAgile = cfg.style === 'agile';
  const isArcher = cfg.style === 'archer';
  const isCaster = cfg.style === 'caster';

  return {
    landing: {
      id: 'landing',
      label: 'Landing',
      category: 'basic',
      description: isHeavy
        ? 'Aterrissagem pesada com absorção de impacto nos joelhos e nuvem de poeira.'
        : isCaster
          ? 'Pouso leve e controlado tocando o solo suavemente com o manto flutuando.'
          : 'Aterrissagem ágil com absorção baixa de peso e retorno imediato à guarda.',
      durationSec: isHeavy ? 0.56 : 0.42,
      loop: false,
      priority: 5,
      blendSec: 0.05,
      nextState: 'idle',
      keyframes: [
        {
          t: 0,
          ease: 'easeIn',
          bones: {
            ...base,
            root: { y: -32, sy: 1.04, sx: 0.96 },
            cape: { rot: -18 },
          },
        },
        {
          t: 0.42,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: isHeavy ? 26 : isCaster ? 10 : 20, sy: isHeavy ? 0.88 : 0.93, sx: isHeavy ? 1.1 : 1.06 },
            torso: { rot: isHeavy ? 22 : isCaster ? 8 : 18 },
            head: { rot: isHeavy ? -14 : -6 },
            cape: { rot: 26 },
            leg_front: { rot: isHeavy ? 26 : 18, y: -8 },
            leg_back: { rot: isHeavy ? -24 : -16, y: -8 },
          },
        },
        {
          t: 1,
          ease: 'easeOut',
          bones: { ...base },
        },
      ],
      events: [{ t: 0.4, type: 'land_dust', intensity: isHeavy ? 1.35 : isCaster ? 0.6 : 1.0 }],
    },

    skill2: {
      id: 'skill2',
      label: `Skill 2 — ${cfg.skill2Name}`,
      category: 'special',
      description: cfg.skill2Desc,
      durationSec: isHeavy ? 1.12 : 0.96,
      loop: false,
      priority: 9,
      blendSec: 0.07,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.28,
          ease: 'anticipate',
          bones: {
            ...base,
            root: { x: -16, y: isCaster ? -14 : 16, sy: 0.94, sx: 1.05 },
            torso: { rot: isCaster ? -14 : -20 },
            head: { rot: isCaster ? -8 : 10 },
            cape: { rot: -22 },
            arm_front: { rot: isArcher ? -86 : -132 },
            sword: { rot: isArcher ? 86 : 24 },
            arm_back: { rot: isArcher ? -96 : -78 },
            shield: { rot: isArcher ? 12 : 34 },
          },
        },
        {
          t: 0.58,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isCaster ? 8 : 44, y: isCaster ? -26 : 4, sy: 1.03, sx: 0.98 },
            torso: { rot: isCaster ? -10 : 26 },
            head: { rot: isCaster ? -6 : -16 },
            cape: { rot: 36 },
            arm_front: { rot: isCaster ? -118 : isArcher ? -76 : 54 },
            sword: { rot: isCaster ? 34 : isArcher ? 94 : 130 },
            arm_back: { rot: isCaster ? -108 : -64 },
            shield: { rot: isCaster ? -16 : 42 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.16, type: 'cast_rune', color: cfg.magicColor, intensity: 1.1 },
        { t: 0.34, type: 'slash_start', color: cfg.magicColor },
        { t: 0.56, type: 'skill_burst', color: cfg.primaryColor, intensity: 1.25 },
        { t: 0.74, type: 'slash_end' },
      ],
    },

    heavy_hit: {
      id: 'heavy_hit',
      label: 'Heavy Hit',
      category: 'combat',
      description: 'Impacto contundente com forte torção corporal, flash carmesim e recuperação pesada.',
      durationSec: 0.66,
      loop: false,
      priority: 9,
      blendSec: 0.04,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeOut', bones: { ...base } },
        {
          t: 0.24,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: -42, y: 14, rot: -10 },
            torso: { rot: -34 },
            head: { rot: -22 },
            cape: { rot: -36 },
            arm_front: { rot: -68 },
            arm_back: { rot: -58 },
            leg_front: { rot: 24 },
            leg_back: { rot: -22 },
          },
        },
        {
          t: 0.62,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { x: -24, y: 12, rot: -4 },
            torso: { rot: -14 },
            head: { rot: -8 },
            cape: { rot: -14 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.04, type: 'hit_flash', color: '#C93D4F', intensity: 1.35 },
        { t: 0.26, type: 'land_dust', intensity: 0.9 },
      ],
    },

    knockback: {
      id: 'knockback',
      label: 'Knockback',
      category: 'combat',
      description: 'Arremesso para trás com perda momentânea de equilíbrio, deslize no solo e retorno à guarda.',
      durationSec: 0.82,
      loop: false,
      priority: 9,
      blendSec: 0.04,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeOut', bones: { ...base } },
        {
          t: 0.28,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: -64, y: -24, rot: -18 },
            torso: { rot: -26 },
            head: { rot: -18 },
            cape: { rot: -38 },
            arm_front: { rot: -84 },
            arm_back: { rot: -74 },
            leg_front: { rot: -24, y: -12 },
            leg_back: { rot: 26, y: -8 },
          },
        },
        {
          t: 0.56,
          ease: 'easeIn',
          bones: {
            ...base,
            root: { x: -58, y: 20, rot: -6, sy: 0.92, sx: 1.07 },
            torso: { rot: 14 },
            head: { rot: -8 },
            cape: { rot: 22 },
            leg_front: { rot: 28 },
            leg_back: { rot: -26 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.04, type: 'hit_flash', color: '#C93D4F', intensity: 1.4 },
        { t: 0.55, type: 'land_dust', intensity: 1.2 },
      ],
    },

    defeat: {
      id: 'defeat',
      label: 'Defeat',
      category: 'expression',
      description: 'Postura exausta de joelhos com cabeça baixa e arma apoiada após a derrota.',
      durationSec: 1.35,
      loop: false,
      priority: 8,
      blendSec: 0.1,
      keyframes: [
        { t: 0, ease: 'easeInOut', bones: { ...base } },
        {
          t: 0.52,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { x: -8, y: 38, sy: 0.95, sx: 1.03 },
            torso: { rot: 24 },
            head: { rot: 22, y: 4 },
            cape: { rot: 14 },
            arm_front: { rot: 36 },
            sword: { rot: 146 },
            arm_back: { rot: -12 },
            leg_front: { rot: 42, y: -14 },
            leg_back: { rot: -32, y: -8 },
          },
        },
        {
          t: 1,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: -10, y: 42, sy: 0.94, sx: 1.04 },
            torso: { rot: 28 },
            head: { rot: 26, y: 5 },
            cape: { rot: 10 },
            arm_front: { rot: 40 },
            sword: { rot: 152 },
            arm_back: { rot: -8 },
            leg_front: { rot: 44, y: -14 },
            leg_back: { rot: -34, y: -8 },
          },
        },
      ],
      events: [{ t: 0.52, type: 'step', intensity: 0.9 }],
    },

    taunt: {
      id: 'taunt',
      label: 'Taunt',
      category: 'expression',
      description: cfg.tauntDesc,
      durationSec: 1.15,
      loop: false,
      priority: 6,
      blendSec: 0.08,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeInOut', bones: { ...base } },
        {
          t: 0.3,
          ease: 'backOut',
          bones: {
            ...base,
            root: { y: isCaster ? -12 : 4 },
            torso: { rot: -12 },
            head: { rot: -10 },
            cape: { rot: 22 },
            arm_front: { rot: isAgile ? -92 : -118 },
            sword: { rot: isAgile ? 48 : 26 },
            arm_back: { rot: isAgile ? -88 : -44 },
          },
        },
        {
          t: 0.65,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -16 : -2 },
            torso: { rot: -8 },
            head: { rot: 6 },
            cape: { rot: 16 },
            arm_front: { rot: isAgile ? -74 : -106 },
            sword: { rot: isAgile ? 64 : 38 },
            arm_back: { rot: isAgile ? -72 : -36 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.32, type: 'victory_flare', color: cfg.magicColor, intensity: 0.85 }],
    },

    interaction: {
      id: 'interaction',
      label: 'Interaction',
      category: 'expression',
      description: 'Reação expressiva ao toque do jogador com ajuste de postura e lampejo de energia.',
      durationSec: 0.92,
      loop: false,
      priority: 6,
      blendSec: 0.08,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeOut', bones: { ...base } },
        {
          t: 0.35,
          ease: 'elasticOut',
          bones: {
            ...base,
            root: { y: isCaster ? -14 : -8 },
            torso: { rot: -8 },
            head: { rot: -6 },
            cape: { rot: 20 },
            arm_front: { rot: -64 },
            sword: { rot: 64 },
            arm_back: { rot: -52 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.34, type: 'cast_rune', color: cfg.primaryColor, intensity: 0.75 }],
    },

    inspection: {
      id: 'inspection',
      label: 'Inspection',
      category: 'expression',
      description: cfg.inspectionDesc,
      durationSec: 1.5,
      loop: false,
      priority: 5,
      blendSec: 0.1,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeInOut', bones: { ...base } },
        {
          t: 0.32,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -10 : 2 },
            torso: { rot: -6 },
            head: { rot: 8 },
            cape: { rot: 14 },
            arm_front: { rot: -48 },
            sword: { rot: 72 },
            arm_back: { rot: -46 },
          },
        },
        {
          t: 0.68,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -14 : -2 },
            torso: { rot: 4 },
            head: { rot: -8 },
            cape: { rot: 8 },
            arm_front: { rot: -24 },
            sword: { rot: 88 },
            arm_back: { rot: -28 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.35, type: 'victory_flare', color: cfg.primaryColor, intensity: 0.65 }],
    },
  };
}
