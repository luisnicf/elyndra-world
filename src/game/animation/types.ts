export type AnimationStateId =
  // Basic locomotion & body mechanics (7)
  | 'idle'
  | 'walk'
  | 'run'
  | 'turn'
  | 'jump'
  | 'dodge'
  | 'landing'
  // Combat & reactions (11)
  | 'attack1'
  | 'attack2'
  | 'attack3'
  | 'heavy_attack'
  | 'block'
  | 'hit'
  | 'heavy_hit'
  | 'knockback'
  | 'stun'
  | 'death'
  | 'victory'
  // Special skills & magic (4)
  | 'skill'
  | 'skill2'
  | 'ultimate'
  | 'cast'
  // Expressions & personality (4)
  | 'defeat'
  | 'taunt'
  | 'interaction'
  | 'inspection';

export type AnimationCategory = 'basic' | 'combat' | 'special' | 'expression';

export type CharacterArchetype =
  | 'warrior'
  | 'guardian'
  | 'mage'
  | 'ranger'
  | 'rogue'
  | 'healer'
  | 'summoner'
  | 'oracle'
  | 'creature'
  | 'enemy'
  | 'boss'
  | 'npc';

export type BoneId =
  | 'root'
  | 'torso'
  | 'head'
  | 'cape'
  | 'arm_front'
  | 'arm_back'
  | 'sword'
  | 'shield'
  | 'leg_front'
  | 'leg_back';

export type EasingName =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'backOut'
  | 'anticipate'
  | 'elasticOut';

export interface BonePose {
  x?: number;
  y?: number;
  rot?: number; // degrees
  sx?: number;
  sy?: number;
  alpha?: number;
}

export interface AnimationKeyframe {
  /** Normalized time 0..1 */
  t: number;
  ease?: EasingName;
  bones: Partial<Record<BoneId, BonePose>>;
}

export type AnimationEventType =
  | 'step'
  | 'land_dust'
  | 'dodge_ghost'
  | 'slash_start'
  | 'slash_end'
  | 'impact'
  | 'heavy_slam'
  | 'block_ward'
  | 'cast_rune'
  | 'skill_charge'
  | 'skill_burst'
  | 'ultimate_spotlight'
  | 'ultimate_dome'
  | 'hit_flash'
  | 'victory_flare'
  | 'turn_flip';

export interface AnimationEventMarker {
  /** Normalized time 0..1 */
  t: number;
  type: AnimationEventType;
  color?: string;
  intensity?: number;
}

export interface AnimationClip {
  id: AnimationStateId;
  label: string;
  category: AnimationCategory;
  description: string;
  durationSec: number;
  loop: boolean;
  priority: number;
  blendSec?: number;
  nextState?: AnimationStateId;
  keyframes: AnimationKeyframe[];
  events: AnimationEventMarker[];
}

export interface BoneAssetSpec {
  id: Exclude<BoneId, 'root'>;
  texturePath: string;
  parent: BoneId;
  /** Local offset relative to parent in rig design pixels */
  x: number;
  y: number;
  /** Pivot origin inside texture (0..1) */
  originX: number;
  originY: number;
  /** Target height in rig design pixels (scale auto-computed from texture height) */
  targetHeight: number;
  /** Render depth order inside the character container */
  zIndex: number;
}

export interface CharacterMotionProfile {
  /** Perceived body weight (0.6 agile .. 1.4 heavy) */
  weight: number;
  /** Autonomous chest/body breathing cadence (Hz) */
  breathingRate: number;
  /** Subtle idle breathing vertical/rotational amplitude */
  breathingAmp: number;
  /** Optional arcane levitation float amplitude in px (0 for grounded heroes) */
  floatAmp: number;
  /** Cape/veil secondary spring stiffness */
  capeStiffness: number;
  /** Subtle autonomous weapon/focus idle sway in degrees */
  weaponIdleSway: number;
  /** Whether the offhand/focus bone hovers independently with gentle orbital bob */
  floatingFocus?: boolean;
  /** Expressive personality movement description */
  personalityNote: string;
}

export interface SpriteSheetClipSpec {
  frames: number[];
  fps: number;
  loop: boolean;
}

export interface CharacterSpriteSheetConfig {
  /** Optional unique sheet id when a hero uses multiple independent spritesheets */
  id?: string;
  texturePath: string;
  frameWidth: number;
  frameHeight: number;
  displayHeight: number;
  animations: Partial<Record<AnimationStateId, SpriteSheetClipSpec>>;
}

export interface CharacterRigConfig {
  id: string;
  name: string;
  title: string;
  archetype: CharacterArchetype;
  primaryColor: string;
  secondaryColor: string;
  magicColor: string;
  /** Local tip offset of the primary weapon for dynamic ribbon trails */
  weaponTipOffset: { x: number; y: number };
  motionProfile?: CharacterMotionProfile;
  /** Optional single hand-drawn spritesheet (legacy-compatible) */
  spriteSheet?: CharacterSpriteSheetConfig;
  /** Optional multiple independent hand-drawn spritesheets per hero (e.g. idle/walk/run/attack/skill) */
  spriteSheets?: CharacterSpriteSheetConfig[];
  bones: BoneAssetSpec[];
  clips: Partial<Record<AnimationStateId, AnimationClip>> & {
    idle: AnimationClip;
  };
}

export interface ResolvedBoneTransform {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
}

export type ResolvedPose = Record<BoneId, ResolvedBoneTransform>;

export const ALL_EXPRESSIVE_STATES: AnimationStateId[] = [
  'idle',
  'walk',
  'run',
  'turn',
  'jump',
  'dodge',
  'landing',
  'attack1',
  'attack2',
  'attack3',
  'heavy_attack',
  'block',
  'skill',
  'skill2',
  'ultimate',
  'cast',
  'hit',
  'heavy_hit',
  'knockback',
  'stun',
  'death',
  'victory',
  'defeat',
  'taunt',
  'interaction',
  'inspection',
];
