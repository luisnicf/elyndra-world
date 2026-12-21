import Phaser from 'phaser';
import type { BoneAssetSpec, BoneId, CharacterRigConfig, ResolvedPose } from './types';
import type { VfxRigAnchorProvider } from './AnimationVfxController';

interface ComputedBoneWorld {
  /** Local to character root container (unflipped) */
  x: number;
  y: number;
  rotRad: number;
  sx: number;
  sy: number;
  alpha: number;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * 2D Hierarchical Skeletal Rig renderer for Phaser 3.
 *
 * Uses true parent-child kinematic transform composition (root -> torso -> head/cape/arms -> weapons,
 * root -> legs) paired with independent z-index draw sorting so back-shoulder limbs can tuck cleanly
 * behind the cuirass while shields and gauntlets layer accurately in front.
 *
 * Includes secondary spring physics on the cape responding to horizontal & vertical body velocity,
 * live weapon-tip world tracking for dynamic ribbon trails, and an optional skeleton bone debugger.
 */
export class SkeletalRig implements VfxRigAnchorProvider {
  public readonly container: Phaser.GameObjects.Container;
  public readonly config: CharacterRigConfig;

  private readonly shadowEllipse: Phaser.GameObjects.Ellipse;
  private readonly sprites = new Map<Exclude<BoneId, 'root'>, Phaser.GameObjects.Image>();
  private readonly baseScales = new Map<Exclude<BoneId, 'root'>, number>();
  private readonly boneSpecs = new Map<Exclude<BoneId, 'root'>, BoneAssetSpec>();
  private readonly computed = new Map<BoneId, ComputedBoneWorld>();
  private readonly debugGfx: Phaser.GameObjects.Graphics;

  private facing: 1 | -1 = 1;
  private rigScale = 1;
  private showBones = false;

  // Secondary spring physics for cape flow
  private capeSwayDeg = 0;
  private capeSwayVel = 0;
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

    // Ground contact shadow stays anchored to ground level below the rig
    this.shadowEllipse = scene.add
      .ellipse(x, y + 2, 134 * scale, 26 * scale, 0x05070e, 0.56)
      .setDepth(depth - 5);

    this.container = scene.add.container(x, y).setDepth(depth).setScale(scale, scale);

    // Sort bones by zIndex once so draw order matches layered armor anatomy
    const sortedBones = [...config.bones].sort((a, b) => a.zIndex - b.zIndex);

    for (const spec of sortedBones) {
      this.boneSpecs.set(spec.id, spec);
      const texKey = SkeletalRig.textureKey(config.id, spec.id);
      const img = scene.add.image(0, 0, texKey);
      img.setOrigin(spec.originX, spec.originY);

      const frame = scene.textures.getFrame(texKey);
      const baseScale = frame && frame.height > 0 ? spec.targetHeight / frame.height : 1;
      this.baseScales.set(spec.id, baseScale);
      img.setScale(baseScale);

      this.sprites.set(spec.id, img);
      this.container.add(img);
    }

    this.debugGfx = scene.add.graphics().setDepth(depth + 20);
  }

  public static textureKey(characterId: string, boneId: Exclude<BoneId, 'root'>): string {
    return `rig_${characterId}_${boneId}`;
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
    this.hitFlashTimer = this.container.scene.time.delayedCall(durationMs, () => {
      this.sprites.forEach((sprite) => sprite.clearTint());
      this.hitFlashTimer = undefined;
    });
  }

  /**
   * Computes hierarchical bone world transforms from the state machine's resolved pose
   * and updates all Phaser bone sprites + secondary cape physics.
   */
  public applyPose(pose: ResolvedPose, dtSec: number, externalVelX = 0, externalVelY = 0): void {
    const clampedDt = Math.min(0.05, Math.max(0.001, dtSec));

    // Estimate instantaneous velocity for secondary cape physics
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

    // Facing-relative wind target on cape (moves opposite to travel direction)
    const relativeRun = (vx * this.facing) / 260;
    const airLift = Math.max(-1.2, Math.min(1.2, vy / 340));
    const ambientFlutter =
      Math.sin(nowSec * (3.6 + breathRate)) * (3.2 * breathAmp) +
      Math.cos(nowSec * 2.1) * 1.4;
    const targetCapeDeg = Phaser.Math.Clamp(-relativeRun * 26 - airLift * 14 + ambientFlutter, -38, 34);

    // Critically-damped spring on cape rotation
    const stiffness = profile?.capeStiffness ?? 68;
    const damping = 10.5;
    const accel = (targetCapeDeg - this.capeSwayDeg) * stiffness - this.capeSwayVel * damping;
    this.capeSwayVel += accel * clampedDt;
    this.capeSwayDeg += this.capeSwayVel * clampedDt;

    // Autonomous organic micro-life (breathing, levitation float, subtle gaze & floating focus)
    const breathWave = Math.sin(nowSec * Math.PI * 2 * breathRate);
    const floatWave = floatAmp > 0 ? Math.sin(nowSec * 2.15) * floatAmp : 0;
    const headMicroTilt = Math.sin(nowSec * 1.15) * 1.6 * breathAmp;
    const weaponMicroSway = Math.sin(nowSec * 2.4 + 0.8) * weaponSway;
    const focusOrbitY = profile?.floatingFocus ? Math.sin(nowSec * 3.1) * 7 : 0;
    const focusOrbitX = profile?.floatingFocus ? Math.cos(nowSec * 1.9) * 4 : 0;

    // 1. Root bone transform (with subtle arcane levitation float for mages/oracles)
    const rootPose = pose.root;
    this.computed.set('root', {
      x: rootPose.x,
      y: rootPose.y + floatWave,
      rotRad: rootPose.rot * DEG_TO_RAD,
      sx: rootPose.sx,
      sy: rootPose.sy,
      alpha: rootPose.alpha,
    });

    // 2. Evaluate hierarchy top-down (config order or iterative resolution)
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
            ? headMicroTilt
            : id === 'sword'
              ? weaponMicroSway
              : id === 'torso'
                ? breathWave * 1.1 * breathAmp
                : 0;

      const extraX = id === 'shield' ? focusOrbitX : 0;
      const extraY =
        id === 'torso'
          ? breathWave * 1.6 * breathAmp
          : id === 'shield'
            ? focusOrbitY
            : 0;

      const lx = spec.x + local.x + extraX;
      const ly = spec.y + local.y + extraY;

      const cos = Math.cos(parent.rotRad);
      const sin = Math.sin(parent.rotRad);

      const wx = parent.x + (lx * parent.sx * cos - ly * parent.sy * sin);
      const wy = parent.y + (lx * parent.sx * sin + ly * parent.sy * cos);

      const result: ComputedBoneWorld = {
        x: wx,
        y: wy,
        rotRad: parent.rotRad + (local.rot + extraRot) * DEG_TO_RAD,
        sx: parent.sx * local.sx,
        sy: parent.sy * local.sy,
        alpha: parent.alpha * local.alpha,
      };
      this.computed.set(id, result);
      return result;
    };

    // Clear non-root cache and recompute cleanly
    for (const id of this.boneSpecs.keys()) {
      this.computed.delete(id);
    }

    for (const [id, sprite] of this.sprites.entries()) {
      const world = resolveBone(id);
      const baseScale = this.baseScales.get(id) ?? 1;

      sprite.setPosition(world.x, world.y);
      sprite.setRotation(world.rotRad);
      sprite.setScale(baseScale * world.sx, baseScale * world.sy);
      sprite.setAlpha(world.alpha);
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

    // Draw parent-child hierarchy connectors
    this.debugGfx.lineStyle(2, 0x4ea8ff, 0.85);
    for (const [id, spec] of this.boneSpecs.entries()) {
      const child = this.computed.get(id);
      const parent = this.computed.get(spec.parent);
      if (!child || !parent) continue;
      const p1 = this.rigLocalToSceneWorld(parent.x, parent.y);
      const p2 = this.rigLocalToSceneWorld(child.x, child.y);
      this.debugGfx.lineBetween(p1.x, p1.y, p2.x, p2.y);
    }

    // Draw weapon tip vector
    const base = this.getWeaponBaseWorldPos();
    const tip = this.getWeaponTipWorldPos();
    this.debugGfx.lineStyle(2, 0xf1d28a, 0.95);
    this.debugGfx.lineBetween(base.x, base.y, tip.x, tip.y);
    this.debugGfx.fillStyle(0xf1d28a, 1);
    this.debugGfx.fillCircle(tip.x, tip.y, 4.5);

    // Draw bone pivot joints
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
