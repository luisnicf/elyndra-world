import type { AnimationClip, AnimationStateId, BonePose, CharacterRigConfig } from '../types';
import { buildExpressiveClips } from './expressiveClips';

interface HeroPreset {
  id: string;
  name: string;
  title: string;
  archetype: CharacterRigConfig['archetype'];
  style: 'heavy' | 'agile' | 'archer' | 'caster';
  primaryColor: string;
  secondaryColor: string;
  magicColor: string;
  weaponTipOffset: { x: number; y: number };
  motionProfile: NonNullable<CharacterRigConfig['motionProfile']>;
  bones: CharacterRigConfig['bones'];
  idlePose: Partial<Record<string, BonePose>>;
  skill1: { name: string; desc: string };
  skill2: { name: string; desc: string };
  ultimate: { name: string; desc: string };
  cast: { name: string; desc: string };
  tauntDesc: string;
  inspectionDesc: string;
}

function buildHeroClipSet(p: HeroPreset): Record<AnimationStateId, AnimationClip> {
  const base = p.idlePose as Record<string, BonePose>;
  const isHeavy = p.style === 'heavy';
  const isArcher = p.style === 'archer';
  const isCaster = p.style === 'caster';

  const core: Omit<
    Record<AnimationStateId, AnimationClip>,
    'landing' | 'skill2' | 'heavy_hit' | 'knockback' | 'defeat' | 'taunt' | 'interaction' | 'inspection'
  > = {
    idle: {
      id: 'idle',
      label: 'Idle',
      category: 'basic',
      description: p.motionProfile.personalityNote,
      durationSec: isHeavy ? 2.25 : isCaster ? 2.4 : 1.9,
      loop: true,
      priority: 1,
      blendSec: 0.16,
      keyframes: [
        { t: 0, ease: 'easeInOut', bones: { ...base } },
        {
          t: 0.5,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: (base.root?.y ?? 0) + (isCaster ? -7 : isHeavy ? 3.5 : 2) },
            torso: { y: -2.5, rot: (base.torso?.rot ?? 0) + (isHeavy ? 3.2 : 2) },
            head: { y: -1, rot: (base.head?.rot ?? 0) + (isCaster ? -3 : 2) },
            cape: { rot: (base.cape?.rot ?? 4) + 7 },
            arm_front: { rot: (base.arm_front?.rot ?? 12) + (isArcher ? -6 : 5) },
            sword: { rot: (base.sword?.rot ?? 40) + (isHeavy ? 6 : -5) },
            arm_back: { rot: (base.arm_back?.rot ?? -18) + (isCaster ? -8 : -4) },
          },
        },
        { t: 1, ease: 'easeInOut', bones: { ...base } },
      ],
      events: [],
    },

    walk: {
      id: 'walk',
      label: 'Walk',
      category: 'basic',
      description: isHeavy
        ? 'Marcha pesada de guerreiro com passos firmes e balanço do montante flamejante.'
        : isCaster
          ? 'Deslocamento gracioso flutuando levemente acima do solo com o manto acompanhando.'
          : 'Passo ágil e silencioso de patrulheira mantendo o arco pronto.',
      durationSec: isHeavy ? 0.96 : isCaster ? 1.05 : 0.82,
      loop: true,
      priority: 2,
      blendSec: 0.12,
      keyframes: [
        {
          t: 0,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -6 : 4 },
            torso: { rot: isHeavy ? 9 : isCaster ? 6 : 10 },
            cape: { rot: 16 },
            leg_front: { rot: isCaster ? -14 : -28, y: -3 },
            leg_back: { rot: isCaster ? 14 : 26, y: 2 },
            arm_front: { rot: (base.arm_front?.rot ?? 10) + 16 },
            arm_back: { rot: (base.arm_back?.rot ?? -18) - 10 },
          },
        },
        {
          t: 0.25,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: isCaster ? -12 : -5 },
            torso: { rot: isHeavy ? 6 : 4 },
            cape: { rot: 12 },
            leg_front: { rot: -4, y: 0 },
            leg_back: { rot: 4, y: -7 },
          },
        },
        {
          t: 0.5,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -6 : 4 },
            torso: { rot: isHeavy ? 9 : isCaster ? 6 : 10 },
            cape: { rot: 18 },
            leg_front: { rot: isCaster ? 14 : 26, y: 2 },
            leg_back: { rot: isCaster ? -14 : -28, y: -3 },
            arm_front: { rot: (base.arm_front?.rot ?? 10) - 10 },
            arm_back: { rot: (base.arm_back?.rot ?? -18) + 8 },
          },
        },
        {
          t: 0.75,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: isCaster ? -12 : -5 },
            torso: { rot: isHeavy ? 6 : 4 },
            cape: { rot: 12 },
            leg_front: { rot: 4, y: -7 },
            leg_back: { rot: -4, y: 0 },
          },
        },
        { t: 1, ease: 'easeInOut', bones: { ...base } },
      ],
      events: isCaster
        ? []
        : [
            { t: 0.05, type: 'step', intensity: isHeavy ? 1.1 : 0.7 },
            { t: 0.55, type: 'step', intensity: isHeavy ? 1.1 : 0.7 },
          ],
    },

    run: {
      id: 'run',
      label: 'Run',
      category: 'basic',
      description: isHeavy
        ? 'Investida brutal inclinada com montante flamejante arrastado para o golpe.'
        : isCaster
          ? 'Voo arcano acelerado inclinado à frente com energia deslizando ao redor.'
          : 'Corrida veloz de caçadora com passadas elásticas e capa de folhas ao vento.',
      durationSec: isHeavy ? 0.62 : 0.52,
      loop: true,
      priority: 3,
      blendSec: 0.1,
      keyframes: [
        {
          t: 0,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -12 : 8 },
            torso: { rot: isHeavy ? 22 : isCaster ? 18 : 20 },
            head: { rot: -12 },
            cape: { rot: 34 },
            leg_front: { rot: isCaster ? -18 : -44, y: -5 },
            leg_back: { rot: isCaster ? 26 : 42, y: 2 },
            arm_front: { rot: isHeavy ? 52 : isArcher ? 34 : 40 },
            arm_back: { rot: -44 },
          },
        },
        {
          t: 0.25,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: isCaster ? -18 : -10 },
            torso: { rot: 16 },
            cape: { rot: 28 },
            leg_front: { rot: -6, y: -6 },
            leg_back: { rot: 10, y: -12 },
          },
        },
        {
          t: 0.5,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -12 : 8 },
            torso: { rot: isHeavy ? 24 : 20 },
            head: { rot: -14 },
            cape: { rot: 36 },
            leg_front: { rot: isCaster ? 26 : 42, y: 2 },
            leg_back: { rot: isCaster ? -18 : -44, y: -5 },
            arm_front: { rot: isHeavy ? 36 : 16 },
            arm_back: { rot: -52 },
          },
        },
        {
          t: 0.75,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: isCaster ? -18 : -10 },
            torso: { rot: 16 },
            cape: { rot: 28 },
            leg_front: { rot: 10, y: -12 },
            leg_back: { rot: -6, y: -6 },
          },
        },
        { t: 1, ease: 'easeInOut', bones: { ...base } },
      ],
      events: [
        { t: 0.04, type: 'step', intensity: isHeavy ? 1.3 : 0.85 },
        { t: 0.54, type: 'step', intensity: isHeavy ? 1.3 : 0.85 },
      ],
    },

    turn: {
      id: 'turn',
      label: 'Turn',
      category: 'basic',
      description: 'Mudança fluida de orientação 2.5D com chicoteio do manto.',
      durationSec: 0.4,
      loop: false,
      priority: 4,
      blendSec: 0.05,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        { t: 0.45, ease: 'easeInOut', bones: { ...base, root: { sx: 0.22, y: -4 }, cape: { rot: -26 } } },
        { t: 0.78, ease: 'backOut', bones: { ...base, root: { sx: 1.04, y: 2 }, cape: { rot: 22 } } },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.46, type: 'turn_flip' }],
    },

    jump: {
      id: 'jump',
      label: 'Jump',
      category: 'basic',
      description: isCaster
        ? 'Ascensão mágica impulsionada por energia arcana com descida serena.'
        : 'Salto completo com preparação, impulso aéreo e aterrissagem firme.',
      durationSec: isHeavy ? 0.96 : 0.86,
      loop: false,
      priority: 5,
      blendSec: 0.07,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.18,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: 24, sy: 0.91, sx: 1.07 },
            torso: { rot: 18 },
            leg_front: { rot: 28, y: -12 },
            leg_back: { rot: -24, y: -12 },
          },
        },
        {
          t: 0.46,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: -68, sy: 1.05, sx: 0.96 },
            torso: { rot: -8 },
            cape: { rot: 36 },
            arm_front: { rot: -48 },
            arm_back: { rot: -58 },
            leg_front: { rot: -32, y: -14 },
            leg_back: { rot: 28, y: -6 },
          },
        },
        {
          t: 0.82,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: 20, sy: 0.92, sx: 1.07 },
            torso: { rot: 18 },
            cape: { rot: 22 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.2, type: 'step', intensity: 1.1 },
        { t: 0.81, type: 'land_dust', intensity: isHeavy ? 1.4 : 0.95 },
      ],
    },

    dodge: {
      id: 'dodge',
      label: 'Dodge',
      category: 'basic',
      description: isCaster
        ? 'Deslocamento etéreo com rastro mágico para escapar de ataques.'
        : 'Esquiva ágil com recuo corporal rápido e recuperação imediata.',
      durationSec: 0.56,
      loop: false,
      priority: 6,
      blendSec: 0.05,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.28,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: -50, y: isCaster ? -10 : 14, sx: 1.08, sy: 0.92, alpha: isCaster ? 0.72 : 0.92 },
            torso: { rot: -22 },
            head: { rot: 14 },
            cape: { rot: -32 },
            leg_front: { rot: -34 },
            leg_back: { rot: 32 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.12, type: 'dodge_ghost', color: p.magicColor, intensity: 1.15 },
        { t: 0.62, type: 'step', intensity: 0.85 },
      ],
    },

    attack1: {
      id: 'attack1',
      label: 'Attack 1',
      category: 'combat',
      description: isHeavy
        ? 'Golpe pesado descendente com o montante em chamas e avanço de corpo inteiro.'
        : isArcher
          ? 'Puxada precisa da corda do arco élfico, mira firme e disparo com recuo físico.'
          : 'Conjuração rápida erguendo o cajado e disparando pulso arcano direcionado.',
      durationSec: isHeavy ? 0.78 : isArcher ? 0.66 : 0.68,
      loop: false,
      priority: 7,
      blendSec: 0.06,
      nextState: 'idle',
      keyframes: isArcher
        ? [
            { t: 0, ease: 'easeIn', bones: { ...base } },
            // Pull bowstring back with arrow nocked
            {
              t: 0.36,
              ease: 'anticipate',
              bones: {
                ...base,
                root: { x: -12, y: 6 },
                torso: { rot: -12 },
                head: { rot: 6 },
                cape: { rot: -14 },
                arm_back: { rot: -88, x: 4, y: -8 },
                shield: { rot: 86 },
                arm_front: { rot: -66, x: -12, y: -12 },
                sword: { rot: 92 },
              },
            },
            // Snap release with recoil!
            {
              t: 0.56,
              ease: 'easeOut',
              bones: {
                ...base,
                root: { x: -20, y: 4 },
                torso: { rot: -18 },
                cape: { rot: 26 },
                arm_back: { rot: -96, x: 2, y: -10 },
                shield: { rot: 92 },
                arm_front: { rot: 46, x: -8, y: -4 },
                sword: { rot: 120, alpha: 0.15 },
              },
            },
            { t: 1, ease: 'easeOut', bones: { ...base } },
          ]
        : isCaster
          ? [
              { t: 0, ease: 'easeIn', bones: { ...base } },
              {
                t: 0.32,
                ease: 'anticipate',
                bones: {
                  ...base,
                  root: { x: -10, y: -12 },
                  torso: { rot: -14 },
                  cape: { rot: -18 },
                  arm_front: { rot: -128 },
                  sword: { rot: 22 },
                  arm_back: { rot: -74 },
                },
              },
              {
                t: 0.58,
                ease: 'easeOut',
                bones: {
                  ...base,
                  root: { x: 22, y: -6 },
                  torso: { rot: 14 },
                  cape: { rot: 30 },
                  arm_front: { rot: -52 },
                  sword: { rot: 88 },
                  arm_back: { rot: -92 },
                },
              },
              { t: 1, ease: 'easeOut', bones: { ...base } },
            ]
          : [
              // Heavy fiery greatsword cleave (Theryn)
              { t: 0, ease: 'easeIn', bones: { ...base } },
              {
                t: 0.34,
                ease: 'anticipate',
                bones: {
                  ...base,
                  root: { x: -22, y: 12 },
                  torso: { rot: -24 },
                  head: { rot: 14 },
                  cape: { rot: -24 },
                  arm_front: { rot: -156 },
                  sword: { rot: -24 },
                  arm_back: { rot: -48 },
                  leg_front: { rot: 26 },
                  leg_back: { rot: -22 },
                },
              },
              {
                t: 0.58,
                ease: 'easeOut',
                bones: {
                  ...base,
                  root: { x: 46, y: 12, sy: 0.94, sx: 1.06 },
                  torso: { rot: 30 },
                  head: { rot: -18 },
                  cape: { rot: 36 },
                  arm_front: { rot: 62 },
                  sword: { rot: 132 },
                  arm_back: { rot: -12 },
                  leg_front: { rot: -34 },
                  leg_back: { rot: 34 },
                },
              },
              { t: 1, ease: 'easeOut', bones: { ...base } },
            ],
      events: [
        { t: 0.32, type: 'slash_start', color: p.primaryColor },
        { t: 0.54, type: 'impact', color: p.magicColor, intensity: isHeavy ? 1.35 : 1.0 },
        { t: 0.72, type: 'slash_end' },
      ],
    },

    attack2: {
      id: 'attack2',
      label: 'Attack 2',
      category: 'combat',
      description: isHeavy
        ? 'Corte ascendente brutal erguendo uma labareda de fogo com o montante.'
        : isArcher
          ? 'Disparo duplo veloz com recuo tático.'
          : 'Onda mágica varrendo o campo com o foco arcano elevado.',
      durationSec: isHeavy ? 0.74 : 0.64,
      loop: false,
      priority: 7,
      blendSec: 0.06,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.28,
          ease: 'anticipate',
          bones: {
            ...base,
            root: { x: -14, y: isCaster ? -8 : 16 },
            torso: { rot: isCaster ? 12 : 24 },
            arm_front: { rot: isCaster ? -38 : 66 },
            sword: { rot: isCaster ? 96 : 144 },
            arm_back: { rot: -64 },
          },
        },
        {
          t: 0.56,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isArcher ? -14 : 36, y: -14 },
            torso: { rot: -16 },
            cape: { rot: 32 },
            arm_front: { rot: -128 },
            sword: { rot: 26 },
            arm_back: { rot: -92 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.28, type: 'slash_start', color: p.magicColor },
        { t: 0.54, type: 'impact', color: p.primaryColor, intensity: 1.2 },
        { t: 0.72, type: 'slash_end' },
      ],
    },

    attack3: {
      id: 'attack3',
      label: 'Attack 3',
      category: 'combat',
      description: isHeavy
        ? 'Finalizador aéreo esmagador com salto flamejante.'
        : isArcher
          ? 'Salto acrobático disparando flecha encantada de cima para baixo.'
          : 'Convergência arcana aérea liberando explosão elemental.',
      durationSec: 0.84,
      loop: false,
      priority: 8,
      blendSec: 0.06,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.24,
          ease: 'anticipate',
          bones: {
            ...base,
            root: { x: -20, y: 18, sy: 0.93, sx: 1.06 },
            torso: { rot: -18 },
            arm_front: { rot: -146 },
            sword: { rot: -18 },
          },
        },
        {
          t: 0.48,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isArcher ? -10 : 28, y: -44, sy: 1.04, sx: 0.97 },
            torso: { rot: 12 },
            cape: { rot: 38 },
            arm_front: { rot: -84 },
            sword: { rot: 56 },
            arm_back: { rot: -88 },
          },
        },
        {
          t: 0.66,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isArcher ? -22 : 52, y: 12, sy: 0.94, sx: 1.06 },
            torso: { rot: isArcher ? -14 : 30 },
            cape: { rot: 36 },
            arm_front: { rot: isArcher ? 42 : 66 },
            sword: { rot: 134 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.34, type: 'slash_start', color: p.primaryColor },
        { t: 0.62, type: 'impact', color: p.magicColor, intensity: 1.5 },
        { t: 0.66, type: 'land_dust', intensity: 1.1 },
        { t: 0.78, type: 'slash_end' },
      ],
    },

    heavy_attack: {
      id: 'heavy_attack',
      label: 'Heavy Attack',
      category: 'combat',
      description: 'Ataque carregado máximo com antecipação dramática e onda de choque elemental.',
      durationSec: 1.12,
      loop: false,
      priority: 8,
      blendSec: 0.08,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.38,
          ease: 'anticipate',
          bones: {
            ...base,
            root: { x: -24, y: isCaster ? -16 : 16, sy: 0.93, sx: 1.06 },
            torso: { rot: -26 },
            head: { rot: 12 },
            cape: { rot: -28 },
            arm_front: { rot: -162 },
            sword: { rot: -20 },
            arm_back: { rot: -84 },
          },
        },
        {
          t: 0.64,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isArcher ? -16 : 52, y: isCaster ? -8 : 22, sy: 0.9, sx: 1.09 },
            torso: { rot: isArcher ? -14 : 34 },
            cape: { rot: 40 },
            arm_front: { rot: isArcher ? 48 : 66 },
            sword: { rot: 132 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.24, type: 'skill_charge', color: p.primaryColor },
        { t: 0.48, type: 'slash_start', color: p.primaryColor },
        { t: 0.63, type: 'heavy_slam', color: p.magicColor, intensity: 1.35 },
        { t: 0.78, type: 'slash_end' },
      ],
    },

    block: {
      id: 'block',
      label: 'Block',
      category: 'combat',
      description: 'Postura defensiva conjurando barreira elemental à frente do corpo.',
      durationSec: 0.9,
      loop: false,
      priority: 6,
      blendSec: 0.07,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeOut', bones: { ...base } },
        {
          t: 0.24,
          ease: 'backOut',
          bones: {
            ...base,
            root: { x: -12, y: 14, sy: 0.95, sx: 1.04 },
            torso: { rot: 12 },
            arm_front: { rot: -42 },
            arm_back: { rot: -66 },
            shield: { rot: 48 },
          },
        },
        {
          t: 0.6,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { x: -18, y: 16, sy: 0.94, sx: 1.05 },
            torso: { rot: 8 },
            cape: { rot: -14 },
            arm_back: { rot: -70 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.22, type: 'block_ward', color: p.magicColor, intensity: 1.1 }],
    },

    hit: {
      id: 'hit',
      label: 'Hit',
      category: 'combat',
      description: 'Reação imediata ao impacto com recuo de tronco e retorno ao equilíbrio.',
      durationSec: 0.48,
      loop: false,
      priority: 9,
      blendSec: 0.04,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeOut', bones: { ...base } },
        {
          t: 0.26,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: -28, y: 8 },
            torso: { rot: -26 },
            head: { rot: -16 },
            cape: { rot: -30 },
            arm_front: { rot: -52 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.05, type: 'hit_flash', color: '#C93D4F', intensity: 1.0 }],
    },

    stun: {
      id: 'stun',
      label: 'Stun',
      category: 'combat',
      description: 'Oscilação atordoada com runas orbitando a cabeça.',
      durationSec: 1.2,
      loop: true,
      priority: 9,
      blendSec: 0.1,
      keyframes: [
        {
          t: 0,
          ease: 'easeInOut',
          bones: { ...base, root: { x: -6, y: 12 }, torso: { rot: -10 }, head: { rot: 18 } },
        },
        {
          t: 0.5,
          ease: 'easeInOut',
          bones: { ...base, root: { x: 8, y: 16 }, torso: { rot: 14 }, head: { rot: -16 } },
        },
        {
          t: 1,
          ease: 'easeInOut',
          bones: { ...base, root: { x: -6, y: 12 }, torso: { rot: -10 }, head: { rot: 18 } },
        },
      ],
      events: [],
    },

    death: {
      id: 'death',
      label: 'Death',
      category: 'combat',
      description: 'Queda dramática no solo com impacto final.',
      durationSec: 1.15,
      loop: false,
      priority: 10,
      blendSec: 0.08,
      keyframes: [
        { t: 0, ease: 'easeOut', bones: { ...base } },
        {
          t: 0.36,
          ease: 'easeIn',
          bones: { ...base, root: { x: -16, y: 42, rot: -14 }, torso: { rot: 22 }, head: { rot: 22 } },
        },
        {
          t: 0.8,
          ease: 'easeIn',
          bones: { ...base, root: { x: -56, y: 94, rot: -86 }, torso: { rot: -10 }, cape: { rot: 24 } },
        },
        {
          t: 1,
          ease: 'easeOut',
          bones: { ...base, root: { x: -60, y: 98, rot: -90 }, torso: { rot: -8 }, cape: { rot: 18 } },
        },
      ],
      events: [
        { t: 0.06, type: 'hit_flash', color: '#C93D4F' },
        { t: 0.8, type: 'land_dust', intensity: 1.25 },
      ],
    },

    victory: {
      id: 'victory',
      label: 'Victory',
      category: 'combat',
      description: 'Comemoração individual destacando a arma e a aura elemental do herói.',
      durationSec: 1.4,
      loop: false,
      priority: 7,
      blendSec: 0.1,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.34,
          ease: 'backOut',
          bones: {
            ...base,
            root: { y: isCaster ? -24 : -12 },
            torso: { rot: -10 },
            head: { rot: -8 },
            cape: { rot: 28 },
            arm_front: { rot: -138 },
            sword: { rot: 16 },
            arm_back: { rot: -112 },
          },
        },
        {
          t: 0.78,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -18 : -4 },
            torso: { rot: -6 },
            head: { rot: -4 },
            cape: { rot: 18 },
            arm_front: { rot: -130 },
            sword: { rot: 20 },
            arm_back: { rot: -102 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [{ t: 0.35, type: 'victory_flare', color: p.primaryColor, intensity: 1.2 }],
    },

    skill: {
      id: 'skill',
      label: `Skill 1 — ${p.skill1.name}`,
      category: 'special',
      description: p.skill1.desc,
      durationSec: 1.08,
      loop: false,
      priority: 9,
      blendSec: 0.07,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.3,
          ease: 'anticipate',
          bones: {
            ...base,
            root: { x: -20, y: isCaster ? -16 : 18, sy: 0.93, sx: 1.06 },
            torso: { rot: isCaster ? -16 : 16 },
            cape: { rot: -22 },
            arm_front: { rot: isCaster ? -136 : -142 },
            sword: { rot: 14 },
            arm_back: { rot: -84 },
          },
        },
        {
          t: 0.58,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isCaster ? 14 : isArcher ? -18 : 56, y: isCaster ? -22 : 6 },
            torso: { rot: isCaster ? 14 : isArcher ? -14 : 28 },
            cape: { rot: 38 },
            arm_front: { rot: isCaster ? -46 : 58 },
            sword: { rot: isCaster ? 84 : 132 },
            arm_back: { rot: -96 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.16, type: 'skill_charge', color: p.magicColor },
        { t: 0.34, type: 'slash_start', color: p.primaryColor },
        { t: 0.56, type: 'skill_burst', color: p.primaryColor, intensity: 1.3 },
        { t: 0.74, type: 'slash_end' },
      ],
    },

    ultimate: {
      id: 'ultimate',
      label: `Ultimate — ${p.ultimate.name}`,
      category: 'special',
      description: p.ultimate.desc,
      durationSec: 1.8,
      loop: false,
      priority: 10,
      blendSec: 0.08,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeIn', bones: { ...base } },
        {
          t: 0.2,
          ease: 'anticipate',
          bones: {
            ...base,
            root: { x: -12, y: 20, sy: 0.92, sx: 1.07 },
            torso: { rot: 16 },
            cape: { rot: 24 },
          },
        },
        {
          t: 0.48,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: 6, y: -50, sy: 1.05, sx: 0.96 },
            torso: { rot: -16 },
            head: { rot: -12 },
            cape: { rot: 42 },
            arm_front: { rot: -136 },
            sword: { rot: 20 },
            arm_back: { rot: -118 },
            shield: { rot: -14 },
          },
        },
        {
          t: 0.74,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { x: isCaster ? 12 : 44, y: isCaster ? -12 : 24, sy: 0.9, sx: 1.09 },
            torso: { rot: isCaster ? 14 : 32 },
            cape: { rot: 42 },
            arm_front: { rot: isCaster ? -44 : 66 },
            sword: { rot: isCaster ? 88 : 132 },
            arm_back: { rot: -64 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.16, type: 'ultimate_spotlight', color: p.primaryColor, intensity: 1.35 },
        { t: 0.44, type: 'skill_charge', color: p.magicColor, intensity: 1.25 },
        { t: 0.58, type: 'slash_start', color: p.primaryColor },
        { t: 0.72, type: 'ultimate_dome', color: p.primaryColor, intensity: 1.5 },
        { t: 0.74, type: 'heavy_slam', color: p.magicColor, intensity: 1.35 },
        { t: 0.85, type: 'slash_end' },
      ],
    },

    cast: {
      id: 'cast',
      label: `Cast — ${p.cast.name}`,
      category: 'special',
      description: p.cast.desc,
      durationSec: 1.2,
      loop: false,
      priority: 7,
      blendSec: 0.1,
      nextState: 'idle',
      keyframes: [
        { t: 0, ease: 'easeInOut', bones: { ...base } },
        {
          t: 0.3,
          ease: 'easeOut',
          bones: {
            ...base,
            root: { y: isCaster ? -18 : -6 },
            torso: { rot: -10 },
            head: { rot: -8 },
            cape: { rot: 22 },
            arm_front: { rot: -84 },
            sword: { rot: 36 },
            arm_back: { rot: -84 },
          },
        },
        {
          t: 0.65,
          ease: 'easeInOut',
          bones: {
            ...base,
            root: { y: isCaster ? -24 : -10 },
            torso: { rot: -12 },
            cape: { rot: 30 },
            arm_front: { rot: -102 },
            sword: { rot: 26 },
            arm_back: { rot: -96 },
          },
        },
        { t: 1, ease: 'easeOut', bones: { ...base } },
      ],
      events: [
        { t: 0.16, type: 'cast_rune', color: p.magicColor, intensity: 1.2 },
        { t: 0.56, type: 'victory_flare', color: p.primaryColor, intensity: 0.9 },
      ],
    },
  };

  return {
    ...core,
    ...buildExpressiveClips({
      idleBones: p.idlePose,
      primaryColor: p.primaryColor,
      magicColor: p.magicColor,
      style: p.style,
      skill2Name: p.skill2.name,
      skill2Desc: p.skill2.desc,
      tauntDesc: p.tauntDesc,
      inspectionDesc: p.inspectionDesc,
    }),
  };
}

function makeStandardBones(
  heroId: string,
  opts: {
    headH?: number;
    torsoH?: number;
    capeH?: number;
    weaponH?: number;
    weaponOriginY?: number;
    weaponX?: number;
    weaponY?: number;
    offhandH?: number;
    offhandOriginY?: number;
    offhandX?: number;
    offhandY?: number;
    offhandParent?: 'arm_back' | 'torso';
    offhandZ?: number;
  } = {}
): CharacterRigConfig['bones'] {
  return [
    {
      id: 'cape',
      texturePath: `assets/characters/${heroId}/rig/cape.png`,
      parent: 'torso',
      x: -6,
      y: -72,
      originX: 0.55,
      originY: 0.14,
      targetHeight: opts.capeH ?? 172,
      zIndex: 0,
    },
    {
      id: 'leg_back',
      texturePath: `assets/characters/${heroId}/rig/leg_back.png`,
      parent: 'root',
      x: 18,
      y: -124,
      originX: 0.44,
      originY: 0.08,
      targetHeight: 134,
      zIndex: 1,
    },
    {
      id: 'arm_back',
      texturePath: `assets/characters/${heroId}/rig/arm_back.png`,
      parent: 'torso',
      x: 20,
      y: -58,
      originX: 0.34,
      originY: 0.14,
      targetHeight: 118,
      zIndex: 2,
    },
    {
      id: 'leg_front',
      texturePath: `assets/characters/${heroId}/rig/leg_front.png`,
      parent: 'root',
      x: -18,
      y: -124,
      originX: 0.56,
      originY: 0.08,
      targetHeight: 134,
      zIndex: 3,
    },
    {
      id: 'torso',
      texturePath: `assets/characters/${heroId}/rig/torso.png`,
      parent: 'root',
      x: 0,
      y: -126,
      originX: 0.5,
      originY: 0.72,
      targetHeight: opts.torsoH ?? 112,
      zIndex: 4,
    },
    {
      id: 'head',
      texturePath: `assets/characters/${heroId}/rig/head.png`,
      parent: 'torso',
      x: 3,
      y: -74,
      originX: 0.48,
      originY: 0.82,
      targetHeight: opts.headH ?? 68,
      zIndex: 5,
    },
    {
      id: 'shield',
      texturePath: `assets/characters/${heroId}/rig/offhand.png`,
      parent: opts.offhandParent ?? 'arm_back',
      x: opts.offhandX ?? 26,
      y: opts.offhandY ?? 68,
      originX: 0.5,
      originY: opts.offhandOriginY ?? 0.5,
      targetHeight: opts.offhandH ?? 92,
      zIndex: opts.offhandZ ?? 6,
    },
    {
      id: 'sword',
      texturePath: `assets/characters/${heroId}/rig/weapon.png`,
      parent: 'arm_front',
      x: opts.weaponX ?? -8,
      y: opts.weaponY ?? 92,
      originX: 0.5,
      originY: opts.weaponOriginY ?? 0.8,
      targetHeight: opts.weaponH ?? 168,
      zIndex: 7,
    },
    {
      id: 'arm_front',
      texturePath: `assets/characters/${heroId}/rig/arm_front.png`,
      parent: 'torso',
      x: -22,
      y: -58,
      originX: 0.6,
      originY: 0.14,
      targetHeight: 124,
      zIndex: 8,
    },
  ];
}

const THERYN_PRESET: HeroPreset = {
  id: 'theryn',
  name: 'Theryn',
  title: 'Lâmina da Forja',
  archetype: 'warrior',
  style: 'heavy',
  primaryColor: '#FF7849',
  secondaryColor: '#F1D28A',
  magicColor: '#FF5722',
  weaponTipOffset: { x: 0, y: -146 },
  motionProfile: {
    weight: 1.38,
    breathingRate: 0.46,
    breathingAmp: 1.25,
    floatAmp: 0,
    capeStiffness: 56,
    weaponIdleSway: 1.6,
    personalityNote: 'Postura firme de guerreiro pesado com respiração profunda e montante flamejante pronto para o combate.',
  },
  bones: makeStandardBones('theryn', {
    headH: 68,
    weaponH: 184,
    weaponOriginY: 0.82,
    offhandH: 82,
    offhandX: 22,
    offhandY: 74,
  }),
  idlePose: {
    root: { y: 4 },
    torso: { rot: 6 },
    head: { rot: -4 },
    cape: { rot: 8 },
    arm_front: { rot: 18 },
    sword: { rot: 96 },
    arm_back: { rot: -20 },
    shield: { rot: 18 },
    leg_front: { rot: 10 },
    leg_back: { rot: -12 },
  },
  skill1: { name: 'Fenda Flamejante', desc: 'Avanço brutal cravando o montante em chamas e lançando onda ígnea.' },
  skill2: { name: 'Turbilhão da Forja', desc: 'Corte giratório incendiário que arremessa inimigos próximos.' },
  ultimate: { name: 'Fúria do Vulcão', desc: 'Salto colossal envolto em fogo seguido de impacto vulcânico devastador.' },
  cast: { name: 'Chama Interior', desc: 'Inflama o montante de bronze com energia solar ardente.' },
  tauntDesc: 'Ergue o montante flamejante em desafio destemido aos adversários.',
  inspectionDesc: 'Gira o punho do montante observando as chamas percorrerem a lâmina.',
};

const SYLVARA_PRESET: HeroPreset = {
  id: 'sylvara',
  name: 'Sylvara',
  title: 'Sussurro das Folhas',
  archetype: 'ranger',
  style: 'archer',
  primaryColor: '#2EC492',
  secondaryColor: '#F1D28A',
  magicColor: '#6EE7B7',
  weaponTipOffset: { x: 0, y: -90 },
  motionProfile: {
    weight: 0.72,
    breathingRate: 0.62,
    breathingAmp: 0.95,
    floatAmp: 0,
    capeStiffness: 78,
    weaponIdleSway: 2.2,
    personalityNote: 'Postura alerta e equilibrada de arqueira élfica, arco erguido e flecha luminosa pronta.',
  },
  bones: makeStandardBones('sylvara', {
    headH: 66,
    weaponH: 112,
    weaponOriginY: 0.5,
    offhandH: 158,
    offhandOriginY: 0.5,
    offhandX: 28,
    offhandY: 56,
  }),
  idlePose: {
    root: { y: 4 },
    torso: { rot: 4 },
    head: { rot: -3 },
    cape: { rot: 10 },
    arm_front: { rot: 16 },
    sword: { rot: 74 },
    arm_back: { rot: -46 },
    shield: { rot: 42 },
    leg_front: { rot: 10 },
    leg_back: { rot: -12 },
  },
  skill1: { name: 'Rajada das Folhas', desc: 'Disparo sequencial de flechas luminosas guiadas pelo vento.' },
  skill2: { name: 'Flecha Perfurante', desc: 'Tensão máxima no arco élfico disparando projétil perfurante esmeralda.' },
  ultimate: { name: 'Tempestade Esmeralda', desc: 'Salto acrobático nos céus liberando chuva de flechas mágicas.' },
  cast: { name: 'Bênção do Vento', desc: 'Encanta as flechas com brilho vegetal e precisão élfica.' },
  tauntDesc: 'Ergue a flecha esmeralda mirando friamente o alvo prioritário.',
  inspectionDesc: 'Ajusta a corda do arco élfico enquanto observa o horizonte.',
};

const VAELOR_PRESET: HeroPreset = {
  id: 'vaelor',
  name: 'Vaelor',
  title: 'Guardião das Runas',
  archetype: 'mage',
  style: 'caster',
  primaryColor: '#4EA8FF',
  secondaryColor: '#9B6BFF',
  magicColor: '#7C5CFF',
  weaponTipOffset: { x: 0, y: -148 },
  motionProfile: {
    weight: 0.78,
    breathingRate: 0.48,
    breathingAmp: 0.85,
    floatAmp: 5.5,
    capeStiffness: 60,
    weaponIdleSway: 2.6,
    floatingFocus: true,
    personalityNote: 'Levitação serena e reservada de arcanista com grimório rúnico orbitando ao seu comando.',
  },
  bones: makeStandardBones('vaelor', {
    headH: 68,
    weaponH: 186,
    weaponOriginY: 0.58,
    offhandH: 88,
    offhandParent: 'torso',
    offhandX: 66,
    offhandY: -56,
    offhandZ: 9,
  }),
  idlePose: {
    root: { y: -8 },
    torso: { rot: -2 },
    head: { rot: 2 },
    cape: { rot: 8 },
    arm_front: { rot: -16 },
    sword: { rot: 20 },
    arm_back: { rot: -28 },
    shield: { rot: -6 },
    leg_front: { rot: 4 },
    leg_back: { rot: -6 },
  },
  skill1: { name: 'Ruptura Arcana', desc: 'Abre fenda rúnica liberando descarga violeta-azulada em área.' },
  skill2: { name: 'Prisão de Runas', desc: 'Traça selo geométrico no ar imobilizando e ferindo inimigos.' },
  ultimate: { name: 'Singularidade Astral', desc: 'Ascende em êxtase arcano detonando um vórtice de estrelas e runas.' },
  cast: { name: 'Teorema do Éter', desc: 'Invoca círculos rúnicos orbitantes amplificando seu poder mágico.' },
  tauntDesc: 'Ergue o cajado cristalino enquanto o grimório irradia energia arcana.',
  inspectionDesc: 'Consulta calmamente as páginas flutuantes de seu grimório rúnico.',
};

const MAELIS_PRESET: HeroPreset = {
  id: 'maelis',
  name: 'Maelis',
  title: 'Voz da Floresta',
  archetype: 'healer',
  style: 'caster',
  primaryColor: '#2EC492',
  secondaryColor: '#F1D28A',
  magicColor: '#5EEAD4',
  weaponTipOffset: { x: 0, y: -148 },
  motionProfile: {
    weight: 0.68,
    breathingRate: 0.52,
    breathingAmp: 0.9,
    floatAmp: 4.2,
    capeStiffness: 52,
    weaponIdleSway: 2.8,
    floatingFocus: true,
    personalityNote: 'Presença gentil e luminosa com véu fluindo ao vento e lótus espiritual flutuante.',
  },
  bones: makeStandardBones('maelis', {
    headH: 72,
    weaponH: 184,
    weaponOriginY: 0.58,
    offhandH: 74,
    offhandParent: 'torso',
    offhandX: 62,
    offhandY: -50,
    offhandZ: 9,
  }),
  idlePose: {
    root: { y: -4 },
    torso: { rot: 1 },
    head: { rot: -2 },
    cape: { rot: 6 },
    arm_front: { rot: -12 },
    sword: { rot: 16 },
    arm_back: { rot: -24 },
    shield: { rot: 0 },
    leg_front: { rot: 3 },
    leg_back: { rot: -5 },
  },
  skill1: { name: 'Brisa Curativa', desc: 'Onda suave de pétalas esmeralda restaurando a vitalidade dos aliados.' },
  skill2: { name: 'Santuário de Lótus', desc: 'Conjura um lótus espiritual que purifica e fortalece a equipe.' },
  ultimate: { name: 'Despertar de Elyndra', desc: 'Eleva-se envolta em luz esmeralda-dourada renovando toda a equipe.' },
  cast: { name: 'Prece da Clareira', desc: 'Canaliza a harmonia dos espíritos da floresta pelo cajado vivo.' },
  tauntDesc: 'Ergue o cajado florido irradiando serenidade inabalável.',
  inspectionDesc: 'Sorri suavemente enquanto acolhe o brilho do espírito de lótus.',
};

const ORLUNE_PRESET: HeroPreset = {
  id: 'orlune',
  name: 'Orlune',
  title: 'Tecelão das Estrelas',
  archetype: 'summoner',
  style: 'caster',
  primaryColor: '#4EA8FF',
  secondaryColor: '#F1D28A',
  magicColor: '#818CF8',
  weaponTipOffset: { x: 0, y: -144 },
  motionProfile: {
    weight: 0.65,
    breathingRate: 0.58,
    breathingAmp: 0.95,
    floatAmp: 6.5,
    capeStiffness: 58,
    weaponIdleSway: 3.2,
    floatingFocus: true,
    personalityNote: 'Levitação curiosa e sonhadora acompanhada por seu familiar estelar cósmico.',
  },
  bones: makeStandardBones('orlune', {
    headH: 70,
    weaponH: 176,
    weaponOriginY: 0.6,
    offhandH: 96,
    offhandParent: 'torso',
    offhandX: 72,
    offhandY: -54,
    offhandZ: 9,
  }),
  idlePose: {
    root: { y: -10 },
    torso: { rot: -3 },
    head: { rot: 4 },
    cape: { rot: 10 },
    arm_front: { rot: -18 },
    sword: { rot: 22 },
    arm_back: { rot: -32 },
    shield: { rot: -4 },
    leg_front: { rot: 6 },
    leg_back: { rot: -8 },
  },
  skill1: { name: 'Salto do Familiar', desc: 'Comanda o espírito cósmico a avançar em trilha de poeira estelar.' },
  skill2: { name: 'Anel de Constelações', desc: 'Invoca anéis celestiais que aprisionam inimigos sob luz astral.' },
  ultimate: { name: 'Sinfonia Cósmica', desc: 'Ascende entre constelações detonando uma aurora de estrelas.' },
  cast: { name: 'Chamado Estelar', desc: 'Gira o cetro astrolábio conectando-se aos espíritos do firmamento.' },
  tauntDesc: 'Acena com o cetro estelar enquanto seu familiar cósmico brilha.',
  inspectionDesc: 'Inclina a cabeça com curiosidade observando as estrelas ao redor.',
};

const EIRWEN_PRESET: HeroPreset = {
  id: 'eirwen',
  name: 'Eirwen',
  title: 'Oráculo do Véu',
  archetype: 'oracle',
  style: 'caster',
  primaryColor: '#90D5FF',
  secondaryColor: '#EDE8DC',
  magicColor: '#4EA8FF',
  weaponTipOffset: { x: 0, y: -144 },
  motionProfile: {
    weight: 0.62,
    breathingRate: 0.45,
    breathingAmp: 0.85,
    floatAmp: 7.2,
    capeStiffness: 48,
    weaponIdleSway: 2.2,
    floatingFocus: true,
    personalityNote: 'Presença etérea e profética levitando serenamente junto à esfera de cristal astral.',
  },
  bones: makeStandardBones('eirwen', {
    headH: 70,
    weaponH: 174,
    weaponOriginY: 0.6,
    offhandH: 82,
    offhandParent: 'torso',
    offhandX: 66,
    offhandY: -54,
    offhandZ: 9,
  }),
  idlePose: {
    root: { y: -12 },
    torso: { rot: -2 },
    head: { rot: 1 },
    cape: { rot: 8 },
    arm_front: { rot: -14 },
    sword: { rot: 18 },
    arm_back: { rot: -26 },
    shield: { rot: 0 },
    leg_front: { rot: 4 },
    leg_back: { rot: -6 },
  },
  skill1: { name: 'Lança de Luz Astral', desc: 'Projeta feixe cristalino azul-prateado que transfere energia aos aliados.' },
  skill2: { name: 'Escudo de Cristal', desc: 'Ergue refração protetora envolvendo a equipe em luz serena.' },
  ultimate: { name: 'Eclipse Prateado', desc: 'Ascensão profética liberando um pilar de luz cristalina sobre o campo.' },
  cast: { name: 'Visão do Destino', desc: 'Lê os reflexos futuros na esfera de cristal prateada.' },
  tauntDesc: 'Ergue a esfera oracular refletindo um brilho gélido e sereno.',
  inspectionDesc: 'Contempla o brilho interno de seu cristal com serenidade mística.',
};

function compilePreset(p: HeroPreset): CharacterRigConfig {
  return {
    id: p.id,
    name: p.name,
    title: p.title,
    archetype: p.archetype,
    primaryColor: p.primaryColor,
    secondaryColor: p.secondaryColor,
    magicColor: p.magicColor,
    weaponTipOffset: p.weaponTipOffset,
    motionProfile: p.motionProfile,
    bones: p.bones,
    clips: buildHeroClipSet(p),
  };
}

export const THERYN_RIG_CONFIG = compilePreset(THERYN_PRESET);
export const SYLVARA_RIG_CONFIG = compilePreset(SYLVARA_PRESET);
export const VAELOR_RIG_CONFIG = compilePreset(VAELOR_PRESET);
export const MAELIS_RIG_CONFIG = compilePreset(MAELIS_PRESET);
export const ORLUNE_RIG_CONFIG = compilePreset(ORLUNE_PRESET);
export const EIRWEN_RIG_CONFIG = compilePreset(EIRWEN_PRESET);
