import type {
  AnimationClip,
  AnimationEventMarker,
  AnimationStateId,
  BoneId,
  BonePose,
  EasingName,
  ResolvedBoneTransform,
  ResolvedPose,
} from '@/game/animation/types';

export const ALL_BONE_IDS: BoneId[] = [
  'root',
  'torso',
  'head',
  'cape',
  'arm_front',
  'arm_back',
  'sword',
  'shield',
  'leg_front',
  'leg_back',
];

function createNeutralTransform(): ResolvedBoneTransform {
  return { x: 0, y: 0, rot: 0, sx: 1, sy: 1, alpha: 1 };
}

export function createNeutralPose(): ResolvedPose {
  const pose = {} as ResolvedPose;
  for (const b of ALL_BONE_IDS) {
    pose[b] = createNeutralTransform();
  }
  return pose;
}

function applyEase(t: number, ease: EasingName = 'easeInOut'): number {
  const c = Math.max(0, Math.min(1, t));
  switch (ease) {
    case 'linear':
      return c;
    case 'easeIn':
      return c * c * c;
    case 'easeOut':
      return 1 - Math.pow(1 - c, 3);
    case 'backOut': {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
    }
    case 'anticipate': {
      const c1 = 1.5;
      const c3 = c1 + 1;
      return c3 * c * c * c - c1 * c * c;
    }
    case 'elasticOut': {
      if (c === 0 || c === 1) return c;
      return Math.pow(2, -9 * c) * Math.sin((c * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
    }
    case 'easeInOut':
    default:
      return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function fillTransform(partial?: BonePose): ResolvedBoneTransform {
  return {
    x: partial?.x ?? 0,
    y: partial?.y ?? 0,
    rot: partial?.rot ?? 0,
    sx: partial?.sx ?? 1,
    sy: partial?.sy ?? 1,
    alpha: partial?.alpha ?? 1,
  };
}

export function sampleClipPose(clip: AnimationClip, normTime: number): ResolvedPose {
  const t = Math.max(0, Math.min(1, normTime));
  const pose = createNeutralPose();
  const kfs = clip.keyframes;
  if (kfs.length === 0) return pose;

  let prev = kfs[0];
  let next = kfs[kfs.length - 1];
  for (let i = 0; i < kfs.length - 1; i++) {
    if (t >= kfs[i].t && t <= kfs[i + 1].t) {
      prev = kfs[i];
      next = kfs[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, next.t - prev.t);
  const localT = applyEase((t - prev.t) / span, next.ease ?? 'easeInOut');

  for (const bone of ALL_BONE_IDS) {
    const a = fillTransform(prev.bones[bone]);
    const b = fillTransform(next.bones[bone]);
    pose[bone] = {
      x: lerp(a.x, b.x, localT),
      y: lerp(a.y, b.y, localT),
      rot: lerp(a.rot, b.rot, localT),
      sx: lerp(a.sx, b.sx, localT),
      sy: lerp(a.sy, b.sy, localT),
      alpha: lerp(a.alpha, b.alpha, localT),
    };
  }

  return pose;
}

function blendPoses(from: ResolvedPose, to: ResolvedPose, alpha: number): ResolvedPose {
  const t = Math.max(0, Math.min(1, alpha));
  const out = createNeutralPose();
  for (const bone of ALL_BONE_IDS) {
    const a = from[bone];
    const b = to[bone];
    out[bone] = {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      rot: lerp(a.rot, b.rot, t),
      sx: lerp(a.sx, b.sx, t),
      sy: lerp(a.sy, b.sy, t),
      alpha: lerp(a.alpha, b.alpha, t),
    };
  }
  return out;
}

export class AnimationStateMachine {
  private clips: Partial<Record<AnimationStateId, AnimationClip>> & { idle: AnimationClip };
  currentState: AnimationStateId = 'idle';
  elapsedSec = 0;
  playbackSpeed = 1;
  forceLoop = false;

  private blendFromPose: ResolvedPose | null = null;
  private blendElapsed = 0;
  private blendDuration = 0.12;
  private lastSampledPose: ResolvedPose = createNeutralPose();
  private firedEventIndices = new Set<number>();
  private queuedStates: AnimationStateId[] = [];

  constructor(
    configOrClips:
      | (Partial<Record<AnimationStateId, AnimationClip>> & { idle: AnimationClip })
      | { clips: Partial<Record<AnimationStateId, AnimationClip>> & { idle: AnimationClip } },
    initialState: AnimationStateId = 'idle'
  ) {
    this.clips =
      'clips' in configOrClips && configOrClips.clips
        ? (configOrClips.clips as Partial<Record<AnimationStateId, AnimationClip>> & { idle: AnimationClip })
        : (configOrClips as Partial<Record<AnimationStateId, AnimationClip>> & { idle: AnimationClip });
    this.currentState = this.clips[initialState] ? initialState : 'idle';
    this.lastSampledPose = sampleClipPose(this.clips[this.currentState] ?? this.clips.idle, 0);
  }

  hasClip(state: AnimationStateId): boolean {
    return Boolean(this.clips[state]);
  }

  getState(): AnimationStateId {
    return this.currentState;
  }

  getProgress(): number {
    return this.normalizedTime;
  }

  setForceLoop(loop: boolean): void {
    this.forceLoop = loop;
  }

  isForceLoop(): boolean {
    return this.forceLoop;
  }

  setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = Math.max(0.25, Math.min(3, speed));
  }

  getPlaybackSpeed(): number {
    return this.playbackSpeed;
  }

  play(
    target: AnimationStateId,
    options?: { force?: boolean; restart?: boolean; clearQueue?: boolean }
  ): boolean {
    if (target === this.currentState && !options?.restart) {
      return true;
    }
    return this.transition(target, options);
  }

  resetToIdle(): void {
    this.forceLoop = false;
    this.queuedStates = [];
    this.transition('idle', { force: true, clearQueue: true });
  }

  get currentClip(): AnimationClip {
    return this.clips[this.currentState] ?? this.clips.idle;
  }

  get normalizedTime(): number {
    const dur = Math.max(0.05, this.currentClip.durationSec);
    return Math.min(1, this.elapsedSec / dur);
  }

  /**
   * Transitions to target state.
   * When `force` is false, respects clip priority unless current non-loop clip finished.
   */
  transition(target: AnimationStateId, options?: { force?: boolean; clearQueue?: boolean }): boolean {
    const targetClip = this.clips[target];
    if (!targetClip) return false;

    const force = options?.force ?? false;
    const current = this.currentClip;

    if (
      !force &&
      target !== this.currentState &&
      !current.loop &&
      this.elapsedSec < current.durationSec * 0.85 &&
      targetClip.priority < current.priority
    ) {
      return false;
    }

    if (options?.clearQueue !== false) {
      this.queuedStates = [];
    }

    this.blendFromPose = this.lastSampledPose;
    this.blendElapsed = 0;
    this.blendDuration = targetClip.blendSec ?? 0.11;
    this.currentState = target;
    this.elapsedSec = 0;
    this.firedEventIndices.clear();
    return true;
  }

  /** Plays a multi-hit combo sequence (e.g. attack1 -> attack2 -> attack3) seamlessly */
  playSequence(states: AnimationStateId[]) {
    if (states.length === 0) return;
    const [first, ...rest] = states;
    this.transition(first, { force: true, clearQueue: true });
    this.queuedStates = rest;
  }

  /** Advances combo cleanly on repeated attack button presses */
  triggerComboAttack() {
    if (this.currentState === 'attack1') {
      if (this.normalizedTime > 0.35) {
        this.transition('attack2', { force: true, clearQueue: true });
      } else if (this.queuedStates[0] !== 'attack2') {
        this.queuedStates = ['attack2'];
      }
      return;
    }
    if (this.currentState === 'attack2') {
      if (this.normalizedTime > 0.35) {
        this.transition('attack3', { force: true, clearQueue: true });
      } else if (this.queuedStates[0] !== 'attack3') {
        this.queuedStates = ['attack3'];
      }
      return;
    }
    this.transition('attack1', { force: true, clearQueue: true });
  }

  update(dtSec: number): { pose: ResolvedPose; events: AnimationEventMarker[] } {
    const scaledDt = Math.max(0, dtSec) * this.playbackSpeed;
    const clip = this.currentClip;
    const dur = Math.max(0.05, clip.durationSec);

    this.elapsedSec += scaledDt;
    const normT = Math.min(1, this.elapsedSec / dur);

    // Collect newly crossed event markers
    const events: AnimationEventMarker[] = [];
    clip.events.forEach((ev, idx) => {
      if (!this.firedEventIndices.has(idx) && normT >= ev.t) {
        this.firedEventIndices.add(idx);
        events.push(ev);
      }
    });

    let pose = sampleClipPose(clip, normT);

    // Apply cross-fade blend from previous pose
    if (this.blendFromPose) {
      this.blendElapsed += Math.max(0, dtSec);
      const blendAlpha = Math.min(1, this.blendElapsed / Math.max(0.01, this.blendDuration));
      pose = blendPoses(this.blendFromPose, pose, applyEase(blendAlpha, 'easeOut'));
      if (blendAlpha >= 1) {
        this.blendFromPose = null;
      }
    }

    this.lastSampledPose = pose;

    // Handle completion / looping / queued next state
    if (this.elapsedSec >= dur) {
      if (this.queuedStates.length > 0) {
        const next = this.queuedStates.shift()!;
        this.transition(next, { force: true, clearQueue: false });
      } else if (clip.loop || (this.forceLoop && this.currentState !== 'death')) {
        this.elapsedSec = this.elapsedSec % dur;
        this.firedEventIndices.clear();
      } else if (clip.nextState) {
        this.transition(clip.nextState, { force: true, clearQueue: false });
      } else if (this.currentState !== 'death') {
        this.transition('idle', { force: true, clearQueue: false });
      }
    }

    return { pose, events };
  }
}
