export type AnimationStateId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'dodge'
  | 'turn'
  | 'attack1'
  | 'attack2'
  | 'attack3'
  | 'heavy_attack'
  | 'block'
  | 'hit'
  | 'stun'
  | 'death'
  | 'victory'
  | 'skill'
  | 'ultimate'
  | 'cast';

export type AnimationCategory = 'basic' | 'combat' | 'special';

export type CharacterArchetype =
  | 'warrior'
  | 'guardian'
  | 'mage'
  | 'ranger'
  | 'rogue'
  | 'healer'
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
  | 'anticipate';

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
  bones: BoneAssetSpec[];
  clips: Record<AnimationStateId, AnimationClip>;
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
