import Phaser from 'phaser';
import type {
  AnimationStateId,
  BoneAssetSpec,
  BoneId,
  CharacterRigConfig,
  CharacterSpriteSheetConfig,
  ResolvedPose,
} from './types';
import type { VfxRigAnchorProvider } from './AnimationVfxController';
import { assetUrl } from '@/utils/assets';

interface ComputedBoneWorld {
  x: number;
  y: number;
  rotRad: number;
  sx: number;
  sy: number;
  alpha: number;
}

interface ArticulatedLimbPair {
  upper: Phaser.GameObjects.Image;
  lower: Phaser.GameObjects.Image;
  baseScale: number;
  upperLengthPx: number;
  splitRatio: number;
  isArm: boolean;
}

const DEG_TO_RAD = Math.PI / 180;
const ARTICULATED_LIMBS = new Set<Exclude<BoneId, 'root'>>([
  'arm_front',
  'arm_back',
  'leg_front',
  'leg_back',
]);

/**
 * Hybrid 14-Bone Organic Skeletal Rig + Frame-by-Frame Spritesheet Renderer for Phaser 3.
 *
 * Eliminates stiff "puppet/zombie" motion through:
 * 1. Real 2-segment anatomical elbows & knees (upper/lower limb splitting with soft joint overlap).
 * 2. Dynamic knee-bend & elbow-bend organic solver driven by crouch, stride, swing & archetype weight.
 * 3. Overlapping secondary-motion spring chain (head lag, weapon whip lag, damped cloth cape physics).
 * 4. Seamless Hybrid Frame-by-Frame Spritesheet playback for hand-drawn sequences (e.g. Nyxen Idle/Attack).
 */
export class SkeletalRig implements VfxRigAnchorProvider {
  public readonly container: Phaser.GameObjects.Container;
  public readonly config: CharacterRigConfig;

  private readonly shadowEllipse: Phaser.GameObjects.Ellipse;
  private readonly sprites = new Map<Exclude<BoneId, 'root'>, Phaser.GameObjects.Image>();
  private readonly articulatedLimbs = new Map<Exclude<BoneId, 'root'>, ArticulatedLimbPair>();
  private readonly baseScales = new Map<Exclude<BoneId, 'root'>, number>();
  private readonly boneSpecs = new Map<Exclude<BoneId, 'root'>, BoneAssetSpec>();
  private readonly computed = new Map<BoneId, ComputedBoneWorld>();
  private readonly endEffectors = new Map<Exclude<BoneId, 'root'>, { x: number; y: number; rotRad: number }>();
  private readonly debugGfx: Phaser.GameObjects.Graphics;

  // Optional hand-drawn frame-by-frame spritesheet overlays (supports multiple independent sheets per hero)
  private sheetSprites = new Map<string, { sprite: Phaser.GameObjects.Sprite; cfg: CharacterSpriteSheetConfig }>();
  private activeSheetKey: string | null = null;
  private useSpriteSheet = true;
  private activeSheetState: AnimationStateId | null = null;
  private sheetElapsed = 0;

  private facing: 1 | -1 = 1;
  private rigScale = 1;
  private showBones = false;

  // Overlapping spring chain states (cape, head follow-through, weapon whip)
  private capeSwayDeg = 0;
  private capeSwayVel = 0;
  private headLagDeg = 0;
  private headLagVel = 0;
  private weaponLagDeg = 0;
  private weaponLagVel = 0;
  private prevArmFrontRot = 0;
  private prevTorsoRot = 0;

  private lastWorldX = 0;
  private lastWorldY = 0;
  private hitFlashTimer?: Phaser.Time.TimerEvent;

  constructor(
    scene: Phaser.Scene,
    config: CharacterRigConfig,
    x: number,
    y: number,
    scale = 1,
    depth = 20
  ) {
    this.config = config;
    this.rigScale = scale;
    this.lastWorldX = x;
    this.lastWorldY = y;

    this.shadowEllipse = scene.add
      .ellipse(x, y + 2, 134 * scale, 26 * scale, 0x05070e, 0.56)
      .setDepth(depth - 5);

    this.container = scene.add.container(x, y).setDepth(depth).setScale(scale, scale);

    const sortedBones = [...config.bones].sort((a, b) => a.zIndex - b.zIndex);

    for (const spec of sortedBones) {
      this.boneSpecs.set(spec.id, spec);

      const upperKey = SkeletalRig.limbPartKey(config.id, spec.id, 'upper');
      const lowerKey = SkeletalRig.limbPartKey(config.id, spec.id, 'lower');
      const hasSplit =
        ARTICULATED_LIMBS.has(spec.id) &&
        scene.textures.exists(upperKey) &&
        scene.textures.exists(lowerKey);

      const texKey = SkeletalRig.textureKey(config.id, spec.id);
      const refFrame = scene.textures.getFrame(texKey);
      const baseScale = refFrame && refFrame.height > 0 ? spec.targetHeight / refFrame.height : 1;
      this.baseScales.set(spec.id, baseScale);

      if (hasSplit) {
        const isArm = spec.id === 'arm_front' || spec.id === 'arm_back';
        const splitRatio = isArm ? 0.47 : 0.48;

        const upperImg = scene.add.image(0, 0, upperKey);
        upperImg.setOrigin(spec.originX, spec.originY / (splitRatio + 0.085));
        upperImg.setScale(baseScale);

        const lowerImg = scene.add.image(0, 0, lowerKey);
        // Pivot cleanly at the elbow/knee center inside the lower segment's top overlap band
        lowerImg.setOrigin(0.5, 0.14);
        lowerImg.setScale(baseScale);

        // Distance from shoulder/hip pivot to elbow/knee joint in rig design pixels
        const upperLengthPx = spec.targetHeight * (splitRatio - spec.originY);

        this.container.add([lowerImg, upperImg]);
        this.articulatedLimbs.set(spec.id, {
          upper: upperImg,
          lower: lowerImg,
          baseScale,
          upperLengthPx,
          splitRatio,
          isArm,
        });
      } else {
        const img = scene.add.image(0, 0, texKey);
        img.setOrigin(spec.originX, spec.originY);
        img.setScale(baseScale);
        this.sprites.set(spec.id, img);
        this.container.add(img);
      }
    }

    // Mount optional hand-drawn frame-by-frame spritesheet overlays (supports 1 or multiple sheets per hero!)
    const allSheets = SkeletalRig.getRigSpriteSheets(config);
    allSheets.forEach((sheetCfg, idx) => {
      const sheetKey = SkeletalRig.spriteSheetKey(config.id, sheetCfg.id ?? `s${idx}`);
      if (scene.textures.exists(sheetKey)) {
        const sp = scene.add.sprite(0, 4, sheetKey, 0);
        sp.setOrigin(0.5, 0.96);
        const s = sheetCfg.displayHeight / sheetCfg.frameHeight;
        sp.setScale(s);
        sp.setVisible(false);
        this.container.add(sp);
        this.sheetSprites.set(sheetKey, { sprite: sp, cfg: sheetCfg });
      }
    });

    this.debugGfx = scene.add.graphics().setDepth(depth + 20);
  }

  public static textureKey(characterId: string, boneId: Exclude<BoneId, 'root'>): string {
    return `rig_${characterId}_${boneId}`;
  }

  public static limbPartKey(
    characterId: string,
    boneId: Exclude<BoneId, 'root'>,
    part: 'upper' | 'lower'
  ): string {
    return `rig_${characterId}_${boneId}_${part}`;
  }

  public static getRigSpriteSheets(config: CharacterRigConfig): CharacterSpriteSheetConfig[] {
    const list: CharacterSpriteSheetConfig[] = [];
    if (config.spriteSheet) list.push(config.spriteSheet);
    if (config.spriteSheets) list.push(...config.spriteSheets);
    return list;
  }

  public static spriteSheetKey(characterId: string, sheetId = 's0'): string {
    return `sheet_${characterId}_${sheetId}`;
  }

  /** Preloads all 9 base textures, 8 elbow/knee segments, and all configured spritesheets for a rig. */
  public static preloadRigAssets(scene: Phaser.Scene, config: CharacterRigConfig): void {
    for (const bone of config.bones) {
      const key = SkeletalRig.textureKey(config.id, bone.id);
      if (!scene.textures.exists(key)) {
        scene.load.image(key, assetUrl(bone.texturePath));
      }
      if (ARTICULATED_LIMBS.has(bone.id)) {
        const basePath = bone.texturePath.replace(/\.png$/i, '');
        const uKey = SkeletalRig.limbPartKey(config.id, bone.id, 'upper');
        const lKey = SkeletalRig.limbPartKey(config.id, bone.id, 'lower');
        if (!scene.textures.exists(uKey)) {
          scene.load.image(uKey, assetUrl(`${basePath}_upper.png`));
        }
        if (!scene.textures.exists(lKey)) {
          scene.load.image(lKey, assetUrl(`${basePath}_lower.png`));
        }
      }
    }

    const allSheets = SkeletalRig.getRigSpriteSheets(config);
    allSheets.forEach((sheetCfg, idx) => {
      const sKey = SkeletalRig.spriteSheetKey(config.id, sheetCfg.id ?? `s${idx}`);
      if (!scene.textures.exists(sKey)) {
        scene.load.spritesheet(sKey, assetUrl(sheetCfg.texturePath), {
          frameWidth: sheetCfg.frameWidth,
          frameHeight: sheetCfg.frameHeight,
        });
      }
    });
  }

  public setUseSpriteSheet(enabled: boolean): void {
    this.useSpriteSheet = enabled;
    if (!enabled) {
      this.hideAllSheetSprites();
      this.setRigPartsVisible(true);
    }
  }

  public isUsingSpriteSheet(): boolean {
    return this.useSpriteSheet && this.sheetSprites.size > 0;
  }

  private hideAllSheetSprites(): void {
    this.sheetSprites.forEach(({ sprite }) => sprite.setVisible(false));
    this.activeSheetKey = null;
  }

  private setRigPartsVisible(visible: boolean): void {
    this.sprites.forEach((s) => s.setVisible(visible));
    this.articulatedLimbs.forEach((pair) => {
      pair.upper.setVisible(visible);
      pair.lower.setVisible(visible);
    });
  }

  public setFacing(dir: 1 | -1): void {
    this.facing = dir;
    this.container.setScale(this.facing * this.rigScale, this.rigScale);
  }

  public getFacing(): 1 | -1 {
    return this.facing;
  }

  public setPosition(x: number, y: number): void {
    this.container.setPosition(x, y);
  }

  public getWorldPosition(): { x: number; y: number } {
    return { x: this.container.x, y: this.container.y };
  }

  public setGroundShadow(groundY: number, heightAboveGround = 0): void {
    const shrink = Math.max(0.42, 1 - heightAboveGround / 280);
    this.shadowEllipse.setPosition(this.container.x, groundY + 3);
    this.shadowEllipse.setScale(shrink, shrink * 0.92);
    this.shadowEllipse.setAlpha(0.56 * shrink);
  }

  public setShowBones(visible: boolean): void {
    this.showBones = visible;
    if (!visible) this.debugGfx.clear();
  }

  public flashTint(color: number, durationMs = 150): void {
    if (this.hitFlashTimer) {
      this.hitFlashTimer.remove(false);
    }
    this.sprites.forEach((sprite) => sprite.setTintFill(color));
    this.articulatedLimbs.forEach((pair) => {
      pair.upper.setTintFill(color);
      pair.lower.setTintFill(color);
    });
    this.sheetSprites.forEach(({ sprite }) => sprite.setTintFill(color));

    this.hitFlashTimer = this.container.scene.time.delayedCall(durationMs, () => {
      this.sprites.forEach((sprite) => sprite.clearTint());
      this.articulatedLimbs.forEach((pair) => {
        pair.upper.clearTint();
        pair.lower.clearTint();
      });
      this.sheetSprites.forEach(({ sprite }) => sprite.clearTint());
      this.hitFlashTimer = undefined;
    });
  }

  /**
   * Updates hierarchical 14-bone organic kinematics, dynamic elbow/knee bends,
   * overlapping follow-through springs, and optional hand-drawn spritesheet frames.
   */
  public applyPose(
    pose: ResolvedPose,
    dtSec: number,
    externalVelX = 0,
    externalVelY = 0,
    currentState: AnimationStateId = 'idle',
    playbackSpeed = 1
  ): void {
    const clampedDt = Math.min(0.05, Math.max(0.001, dtSec));

    // Check Multi-Spritesheet Hybrid override for this state
    let matchedSheet: { key: string; sprite: Phaser.GameObjects.Sprite; cfg: CharacterSpriteSheetConfig; spec: NonNullable<CharacterSpriteSheetConfig['animations'][AnimationStateId]> } | null = null;
    if (this.useSpriteSheet && !this.showBones && this.sheetSprites.size > 0) {
      for (const [key, entry] of this.sheetSprites.entries()) {
        const spec = entry.cfg.animations[currentState];
        if (spec) {
          matchedSheet = { key, sprite: entry.sprite, cfg: entry.cfg, spec };
          break;
        }
      }
    }

    if (matchedSheet) {
      if (this.activeSheetState !== currentState || this.activeSheetKey !== matchedSheet.key) {
        this.hideAllSheetSprites();
        this.activeSheetState = currentState;
        this.activeSheetKey = matchedSheet.key;
        this.sheetElapsed = 0;
      }
      this.sheetElapsed += clampedDt * playbackSpeed;
      const frameFloat = this.sheetElapsed * matchedSheet.spec.fps;
      const idx = matchedSheet.spec.loop
        ? Math.floor(frameFloat) % matchedSheet.spec.frames.length
        : Math.min(matchedSheet.spec.frames.length - 1, Math.floor(frameFloat));
      const frameIndex = matchedSheet.spec.frames[idx];

      this.setRigPartsVisible(false);
      matchedSheet.sprite.setVisible(true);
      matchedSheet.sprite.setFrame(frameIndex);

      const baseS = matchedSheet.cfg.displayHeight / matchedSheet.cfg.frameHeight;
      const breath = Math.sin(performance.now() * 0.0038) * 0.012;
      matchedSheet.sprite.setScale(baseS * (1 - breath * 0.45), baseS * (1 + breath));
      matchedSheet.sprite.setPosition(pose.root.x * 0.35, 4 + Math.min(0, pose.root.y * 0.3));
    } else {
      this.activeSheetState = null;
      this.hideAllSheetSprites();
      this.setRigPartsVisible(true);
    }

    // Estimate instantaneous velocity for secondary cloth & overlapping spring physics
    const dx = this.container.x - this.lastWorldX;
    const dy = this.container.y - this.lastWorldY;
    this.lastWorldX = this.container.x;
    this.lastWorldY = this.container.y;

    const vx = externalVelX !== 0 ? externalVelX : dx / clampedDt;
    const vy = externalVelY !== 0 ? externalVelY : dy / clampedDt;

    const profile = this.config.motionProfile;
    const nowSec = performance.now() * 0.001;
    const breathRate = profile?.breathingRate ?? 0.55;
    const breathAmp = profile?.breathingAmp ?? 1.0;
    const floatAmp = profile?.floatAmp ?? 0;
    const weaponSway = profile?.weaponIdleSway ?? 2.2;
    const weight = profile?.weight ?? 1.0;

    // 1. Damped cloth spring on cape reacting to travel velocity, vertical acceleration & torso twist
    const torsoVel = (pose.torso.rot - this.prevTorsoRot) / clampedDt;
    this.prevTorsoRot = pose.torso.rot;
    const relativeRun = (vx * this.facing) / 230;
    const airLift = Math.max(-1.3, Math.min(1.3, vy / 310));
    const ambientFlutter = Math.sin(nowSec * (3.1 + breathRate)) * (2.6 * breathAmp);
    const targetCapeDeg = Phaser.Math.Clamp(
      -relativeRun * 30 - airLift * 18 - torsoVel * 0.055 + ambientFlutter,
      -42,
      38
    );
    const stiffness = profile?.capeStiffness ?? 64;
    const capeAccel = (targetCapeDeg - this.capeSwayDeg) * stiffness - this.capeSwayVel * 9.5;
    this.capeSwayVel += capeAccel * clampedDt;
    this.capeSwayDeg += this.capeSwayVel * clampedDt;

    // 2. Overlapping head follow-through spring (head settles slightly AFTER torso moves!)
    const targetHeadLag = Phaser.Math.Clamp(-torsoVel * 0.032, -12, 12);
    const headAccel = (targetHeadLag - this.headLagDeg) * 95 - this.headLagVel * 12;
    this.headLagVel += headAccel * clampedDt;
    this.headLagDeg += this.headLagVel * clampedDt;

    // 3. Weapon whip follow-through spring reacting to front-arm angular velocity
    const armVel = (pose.arm_front.rot - this.prevArmFrontRot) / clampedDt;
    this.prevArmFrontRot = pose.arm_front.rot;
    const targetWeaponLag = Phaser.Math.Clamp(-armVel * 0.045 * weight, -24, 24);
    const weaponAccel = (targetWeaponLag - this.weaponLagDeg) * 110 - this.weaponLagVel * 13;
    this.weaponLagVel += weaponAccel * clampedDt;
    this.weaponLagDeg += this.weaponLagVel * clampedDt;

    // Autonomous organic multi-frequency micro-life (non-repetitive breathing, weight shift & glances)
    const breathWave =
      Math.sin(nowSec * Math.PI * 2 * breathRate) * 0.68 +
      Math.sin(nowSec * Math.PI * 2 * breathRate * 0.43 + 1.4) * 0.32;
    const weightShiftX =
      currentState === 'idle'
        ? Math.sin(nowSec * 0.85) * (2.6 / Math.max(0.7, weight))
        : 0;
    const floatWave = floatAmp > 0 ? Math.sin(nowSec * 2.15) * floatAmp : 0;
    const headMicroTilt =
      (Math.sin(nowSec * 1.05) * 1.8 + Math.sin(nowSec * 0.37 + 2.1) * 1.6) * breathAmp;
    const weaponMicroSway =
      (Math.sin(nowSec * 2.1 + 0.8) * 0.7 + Math.sin(nowSec * 0.92) * 0.3) * weaponSway;
    const focusOrbitY = profile?.floatingFocus ? Math.sin(nowSec * 3.1) * 7 : 0;
    const focusOrbitX = profile?.floatingFocus ? Math.cos(nowSec * 1.9) * 4 : 0;

    // Root transform (adds subtle organic weight shift in idle & vertical drive bounce in run)
    const rootPose = pose.root;
    this.computed.set('root', {
      x: rootPose.x + weightShiftX,
      y: rootPose.y + floatWave,
      rotRad: rootPose.rot * DEG_TO_RAD,
      sx: rootPose.sx,
      sy: rootPose.sy,
      alpha: rootPose.alpha,
    });

    const crouchNorm = Phaser.Math.Clamp(rootPose.y / 28, 0, 1.3);
    const airborneNorm = Phaser.Math.Clamp(-rootPose.y / 65, 0, 1.2);

    const resolveBone = (id: Exclude<BoneId, 'root'>): ComputedBoneWorld => {
      const existing = this.computed.get(id);
      if (existing) return existing;

      const spec = this.boneSpecs.get(id)!;
      const parent =
        spec.parent === 'root' ? this.computed.get('root')! : resolveBone(spec.parent);
      const local = pose[id];

      const extraRot =
        id === 'cape'
          ? this.capeSwayDeg
          : id === 'head'
            ? headMicroTilt + this.headLagDeg
            : id === 'sword'
              ? weaponMicroSway + this.weaponLagDeg
              : id === 'torso'
                ? breathWave * 1.4 * breathAmp
                : 0;

      const extraX = id === 'shield' ? focusOrbitX : 0;
      const extraY =
        id === 'torso'
          ? breathWave * 1.8 * breathAmp
          : id === 'shield'
            ? focusOrbitY
            : 0;

      // If parent is an articulated bent arm, anchor child weapon cleanly to the BENT wrist!
      const parentEnd =
        spec.parent !== 'root' ? this.endEffectors.get(spec.parent) : undefined;

      let wx: number;
      let wy: number;
      let rotRad: number;

      if (parentEnd && (id === 'sword' || id === 'shield') && spec.parent.startsWith('arm_')) {
        wx = parentEnd.x;
        wy = parentEnd.y;
        rotRad = parentEnd.rotRad + (local.rot + extraRot) * DEG_TO_RAD;
      } else {
        const lx = spec.x + local.x + extraX;
        const ly = spec.y + local.y + extraY;
        const cos = Math.cos(parent.rotRad);
        const sin = Math.sin(parent.rotRad);
        wx = parent.x + (lx * parent.sx * cos - ly * parent.sy * sin);
        wy = parent.y + (lx * parent.sx * sin + ly * parent.sy * cos);
        rotRad = parent.rotRad + (local.rot + extraRot) * DEG_TO_RAD;
      }

      const result: ComputedBoneWorld = {
        x: wx,
        y: wy,
        rotRad,
        sx: parent.sx * local.sx,
        sy: parent.sy * local.sy,
        alpha: parent.alpha * local.alpha,
      };
      this.computed.set(id, result);
      return result;
    };

    for (const id of this.boneSpecs.keys()) {
      this.computed.delete(id);
    }
    this.endEffectors.clear();

    // First resolve torso & limbs so bent wrist end-effectors are computed before weapons!
    const orderedIds: Exclude<BoneId, 'root'>[] = [
      'torso',
      'cape',
      'head',
      'leg_back',
      'leg_front',
      'arm_back',
      'arm_front',
      'shield',
      'sword',
    ];

    for (const id of orderedIds) {
      if (!this.boneSpecs.has(id)) continue;
      const world = resolveBone(id);
      const limbPair = this.articulatedLimbs.get(id);

      if (limbPair) {
        const localRotDeg = pose[id].rot;
        // Organic dynamic elbow & knee biomechanics!
        let jointBendDeg = 0;
        if (limbPair.isArm) {
          // Expressive athletic elbow flexion: coiled on anticipation/run, snaps straighter through strike peak!
          const isRunning = currentState === 'run';
          const isAttacking =
            currentState === 'attack1' ||
            currentState === 'attack2' ||
            currentState === 'attack3' ||
            currentState === 'heavy_attack' ||
            currentState === 'skill';
          const baseElbow = isRunning
            ? -44
            : isAttacking
              ? -18
              : currentState === 'idle'
                ? -24 - breathWave * 5
                : -28;
          const swingFlex = localRotDeg < -65 ? -10 : localRotDeg > 35 ? -36 : -10;
          jointBendDeg = Phaser.Math.Clamp(baseElbow + swingFlex, -76, -6);
        } else {
          // Grounded stride-phase knee biomechanics:
          // Forward-swinging leg bends deeply at knee (passing phase), rear push-off leg extends cleanly!
          const isRunning = currentState === 'run';
          const isWalking = currentState === 'walk';
          const forwardSwingLift = Math.max(0, -localRotDeg) * (isRunning ? 0.92 : isWalking ? 0.68 : 0.62);
          const rearPushBend = Math.max(0, localRotDeg) * (isRunning ? 0.42 : 0.14);
          const idleKnee = floatAmp > 0 ? 12 : 12 + breathWave * 2.5;
          jointBendDeg = Phaser.Math.Clamp(
            idleKnee + crouchNorm * 40 + airborneNorm * 38 + forwardSwingLift + rearPushBend,
            8,
            78
          );
        }

        // Upper limb compensates slightly forward so feet stay centered under hips
        const upperCompRad = limbPair.isArm ? 0 : -jointBendDeg * 0.42 * DEG_TO_RAD;
        const upperRotRad = world.rotRad + upperCompRad;
        const lowerRotRad = upperRotRad + jointBendDeg * DEG_TO_RAD;

        limbPair.upper.setPosition(world.x, world.y);
        limbPair.upper.setRotation(upperRotRad);
        limbPair.upper.setScale(limbPair.baseScale * world.sx, limbPair.baseScale * world.sy);
        limbPair.upper.setAlpha(world.alpha);

        // Compute exact world elbow/knee joint position at bottom of upper segment
        const jx = world.x - Math.sin(upperRotRad) * limbPair.upperLengthPx * world.sy;
        const jy = world.y + Math.cos(upperRotRad) * limbPair.upperLengthPx * world.sy;

        limbPair.lower.setPosition(jx, jy);
        limbPair.lower.setRotation(lowerRotRad);
        limbPair.lower.setScale(limbPair.baseScale * world.sx, limbPair.baseScale * world.sy);
        limbPair.lower.setAlpha(world.alpha);

        // Record exact bent wrist position so sword/shield stay 100% locked to the hand!
        if (limbPair.isArm) {
          const lowerLenPx = this.boneSpecs.get(id)!.targetHeight * 0.44;
          const handX = jx - Math.sin(lowerRotRad) * lowerLenPx * world.sy;
          const handY = jy + Math.cos(lowerRotRad) * lowerLenPx * world.sy;
          this.endEffectors.set(id, { x: handX, y: handY, rotRad: lowerRotRad });
        }
      } else {
        const sprite = this.sprites.get(id);
        if (sprite) {
          const baseScale = this.baseScales.get(id) ?? 1;
          sprite.setPosition(world.x, world.y);
          sprite.setRotation(world.rotRad);
          sprite.setScale(baseScale * world.sx, baseScale * world.sy);
          sprite.setAlpha(world.alpha);
        }
      }
    }

    if (this.showBones) {
      this.renderBoneDebug();
    }
  }

  private rigLocalToSceneWorld(lx: number, ly: number): { x: number; y: number } {
    return {
      x: this.container.x + lx * this.facing * this.rigScale,
      y: this.container.y + ly * this.rigScale,
    };
  }

  public getWeaponTipWorldPos(): { x: number; y: number } {
    const sword = this.computed.get('sword');
    if (!sword) return this.getWorldPosition();
    const { x: ox, y: oy } = this.config.weaponTipOffset;
    const cos = Math.cos(sword.rotRad);
    const sin = Math.sin(sword.rotRad);
    const lx = sword.x + (ox * sword.sx * cos - oy * sword.sy * sin);
    const ly = sword.y + (ox * sword.sx * sin + oy * sword.sy * cos);
    return this.rigLocalToSceneWorld(lx, ly);
  }

  public getWeaponBaseWorldPos(): { x: number; y: number } {
    const sword = this.computed.get('sword');
    if (!sword) return this.getWorldPosition();
    return this.rigLocalToSceneWorld(sword.x, sword.y);
  }

  public getShieldCenterWorldPos(): { x: number; y: number } {
    const shield = this.computed.get('shield');
    if (!shield) return this.getWorldPosition();
    return this.rigLocalToSceneWorld(shield.x, shield.y);
  }

  public getHeadWorldPos(): { x: number; y: number } {
    const head = this.computed.get('head');
    if (!head) {
      const pos = this.getWorldPosition();
      return { x: pos.x, y: pos.y - 210 * this.rigScale };
    }
    return this.rigLocalToSceneWorld(head.x, head.y - 26);
  }

  private renderBoneDebug(): void {
    this.debugGfx.clear();

    this.debugGfx.lineStyle(2, 0x4ea8ff, 0.85);
    for (const [id, spec] of this.boneSpecs.entries()) {
      const child = this.computed.get(id);
      const parent = this.computed.get(spec.parent);
      if (!child || !parent) continue;
      const p1 = this.rigLocalToSceneWorld(parent.x, parent.y);
      const p2 = this.rigLocalToSceneWorld(child.x, child.y);
      this.debugGfx.lineBetween(p1.x, p1.y, p2.x, p2.y);

      // Draw elbow/knee joint dot for articulated limbs!
      const limbPair = this.articulatedLimbs.get(id);
      if (limbPair) {
        const jp = this.rigLocalToSceneWorld(limbPair.lower.x, limbPair.lower.y);
        this.debugGfx.lineStyle(2, 0x2ec492, 0.9);
        this.debugGfx.lineBetween(p2.x, p2.y, jp.x, jp.y);
        this.debugGfx.fillStyle(0x2ec492, 1);
        this.debugGfx.fillCircle(jp.x, jp.y, 4);
      }
    }

    const base = this.getWeaponBaseWorldPos();
    const tip = this.getWeaponTipWorldPos();
    this.debugGfx.lineStyle(2, 0xf1d28a, 0.95);
    this.debugGfx.lineBetween(base.x, base.y, tip.x, tip.y);
    this.debugGfx.fillStyle(0xf1d28a, 1);
    this.debugGfx.fillCircle(tip.x, tip.y, 4.5);

    for (const [id, bone] of this.computed.entries()) {
      const wp = this.rigLocalToSceneWorld(bone.x, bone.y);
      this.debugGfx.fillStyle(id === 'root' ? 0x2ec492 : 0xf1d28a, 1);
      this.debugGfx.fillCircle(wp.x, wp.y, id === 'root' ? 5.5 : 3.8);
      this.debugGfx.lineStyle(1.4, 0x090b10, 0.9);
      this.debugGfx.strokeCircle(wp.x, wp.y, id === 'root' ? 5.5 : 3.8);
    }
  }

  public destroy(): void {
    if (this.hitFlashTimer) this.hitFlashTimer.remove(false);
    this.shadowEllipse.destroy();
    this.debugGfx.destroy();
    this.container.destroy(true);
  }
}
