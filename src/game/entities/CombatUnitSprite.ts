import Phaser from 'phaser';
import type { CombatUnit } from '@/game/combat/CombatEngine';
import {
  AnimationStateMachine,
  characterRigRegistry,
  SkeletalRig,
  type AnimationStateId,
} from '@/game/animation';
import { hexToNumber } from '@/game/systems/CombatVfxSystem';

export class CombatUnitSprite {
  readonly uid: string;
  readonly definitionId: string;
  readonly homeX: number;
  readonly homeY: number;
  readonly baseScale: number;
  readonly team: 'ally' | 'enemy';
  readonly textureKey: string;

  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  ultRing: Phaser.GameObjects.Ellipse;
  focusReticle: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  shieldAura: Phaser.GameObjects.Ellipse;
  hpBg: Phaser.GameObjects.Rectangle;
  hpFill: Phaser.GameObjects.Rectangle;
  shieldFill: Phaser.GameObjects.Rectangle;
  energyFill: Phaser.GameObjects.Rectangle;
  stunOrbit: Phaser.GameObjects.Container;
  auraEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  private scene: Phaser.Scene;
  private idleTween?: Phaser.Tweens.Tween;
  private swayTween?: Phaser.Tweens.Tween;
  private skeletalRig?: SkeletalRig;
  private rigSm?: AnimationStateMachine;
  private attackComboIdx = 0;
  private barWidth = 58;
  private isBusy = false;
  private isDead = false;

  constructor(
    scene: Phaser.Scene,
    unit: CombatUnit,
    x: number,
    y: number,
    textureKey: string,
    onTap: (unit: CombatUnit) => void
  ) {
    this.scene = scene;
    this.uid = unit.uid;
    this.definitionId = unit.definitionId;
    this.homeX = x;
    this.homeY = y;
    this.team = unit.team;
    this.textureKey = textureKey;

    this.container = scene.add.container(x, y);
    this.container.setDepth(Math.round(y));

    const accentNum = hexToNumber(unit.accentColor);

    // 1. Perspective contact shadow
    const shadowW = unit.isBoss ? 92 : 64;
    this.shadow = scene.add.ellipse(0, 4, shadowW, 18, 0x050811, 0.56);
    this.container.add(this.shadow);

    // 2. Ultimate-ready glowing ground ring
    this.ultRing = scene.add.ellipse(0, 3, shadowW + 18, 24, accentNum, 0.24);
    this.ultRing.setStrokeStyle(2.2, 0xf5d88e, 0.95);
    this.ultRing.setVisible(false);
    this.container.add(this.ultRing);

    scene.tweens.add({
      targets: this.ultRing,
      scaleX: 1.14,
      scaleY: 1.14,
      alpha: 0.45,
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 3. Interactive Focus Target Reticle (for enemies marked by player)
    this.focusReticle = scene.add.graphics();
    this.focusReticle.lineStyle(2.5, 0xfbbf24, 0.95);
    this.focusReticle.strokeEllipse(0, 2, shadowW + 22, 26);
    this.focusReticle.lineStyle(2, 0xef4444, 0.95);
    this.focusReticle.lineBetween(-shadowW * 0.65, 2, -shadowW * 0.4, 2);
    this.focusReticle.lineBetween(shadowW * 0.4, 2, shadowW * 0.65, 2);
    this.focusReticle.setVisible(false);
    this.container.add(this.focusReticle);

    scene.tweens.add({
      targets: this.focusReticle,
      scaleX: 1.12,
      scaleY: 1.12,
      duration: 460,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 4. Living elemental aura particles rising subtly around each unit
    this.auraEmitter = scene.add.particles(0, -18, 'vfx_glow_dot', {
      x: { min: -22, max: 22 },
      y: { min: -55, max: 4 },
      speedY: { min: -30, max: -12 },
      scale: { start: 0.24, end: 0 },
      alpha: { start: 0.6, end: 0 },
      lifespan: 1200,
      tint: accentNum,
      blendMode: 'ADD',
      frequency: unit.isBoss ? 140 : 320,
      quantity: 1,
    });
    this.container.add(this.auraEmitter);

    // 5. Shield bubble
    this.shieldAura = scene.add.ellipse(
      0,
      -52,
      unit.isBoss ? 104 : 78,
      unit.isBoss ? 128 : 104,
      accentNum,
      0.16
    );
    this.shieldAura.setStrokeStyle(2, 0xf5d88e, 0.8);
    this.shieldAura.setVisible(false);
    this.container.add(this.shieldAura);

    // 6. High-res transparent 2.5D character sprite OR Live Articulated 2D Skeletal Rig!
    const desiredHeight = unit.isBoss ? 148 : unit.slotIndex < 2 ? 124 : 114;
    const rigConfig = characterRigRegistry.get(unit.definitionId);

    this.sprite = scene.add.image(0, 4, textureKey);
    this.sprite.setOrigin(0.5, 0.96);
    const rawH = Math.max(1, this.sprite.height);
    this.baseScale = desiredHeight / rawH;
    this.sprite.setScale(this.baseScale);
    this.container.add(this.sprite);

    if (rigConfig) {
      // Hide static image (keep hit area interactive) & mount live articulated 9-bone rig!
      this.sprite.setAlpha(0.001);
      const rigScale = desiredHeight / 260;
      this.skeletalRig = new SkeletalRig(scene, rigConfig, x, y, rigScale, Math.round(y) + 1);
      this.skeletalRig.setFacing(unit.team === 'ally' ? 1 : -1);
      this.rigSm = new AnimationStateMachine(rigConfig, 'idle');
    }

    // Interactive click/tap directly on the character in the 2.5D arena!
    this.sprite.setInteractive({ useHandCursor: true });
    this.sprite.on('pointerdown', () => {
      if (!this.isDead) {
        onTap(unit);
      }
    });

    // 7. Overhead compact HP / Shield / Energy bar
    const barY = -desiredHeight - 8;
    this.barWidth = unit.isBoss ? 78 : 56;

    this.hpBg = scene.add.rectangle(0, barY, this.barWidth + 4, 12, 0x070b14, 0.88);
    this.hpBg.setStrokeStyle(1, 0xd8b266, 0.6);

    const hpColor = unit.team === 'ally' ? 0x2ec492 : 0xe05353;
    this.hpFill = scene.add
      .rectangle(-this.barWidth / 2, barY - 2, this.barWidth, 5.5, hpColor, 1)
      .setOrigin(0, 0.5);

    this.shieldFill = scene.add
      .rectangle(-this.barWidth / 2, barY - 2, 0, 5.5, 0xf5d88e, 0.88)
      .setOrigin(0, 0.5);

    this.energyFill = scene.add
      .rectangle(-this.barWidth / 2, barY + 3, 0, 2.5, 0x60a5fa, 1)
      .setOrigin(0, 0.5);

    this.container.add([this.hpBg, this.hpFill, this.shieldFill, this.energyFill]);

    // 8. Animated orbiting stun stars
    this.stunOrbit = scene.add.container(0, barY - 10);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const star = scene.add.image(Math.cos(a) * 16, Math.sin(a) * 5, 'vfx_star_spark');
      star.setTint(0xfde047);
      star.setScale(0.45);
      this.stunOrbit.add(star);
    }
    this.stunOrbit.setVisible(false);
    this.container.add(this.stunOrbit);

    scene.tweens.add({
      targets: this.stunOrbit,
      angle: 360,
      duration: 950,
      repeat: -1,
    });

    // 9. Lively 2.5D breathing + floating/sway idle motion (only for non-rigged enemies)
    if (!this.skeletalRig) {
      const isFloaty =
        unit.definitionId === 'orlune' ||
        unit.definitionId === 'eirwen' ||
        unit.definitionId === 'vaelor' ||
        unit.definitionId === 'void_acolyte';

      this.idleTween = scene.tweens.add({
        targets: this.sprite,
        scaleY: this.baseScale * 1.045,
        scaleX: this.baseScale * 0.972,
        y: isFloaty ? -6 : 1,
        duration: (isFloaty ? 820 : 680) + Math.floor(Math.random() * 220),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      this.swayTween = scene.tweens.add({
        targets: this.sprite,
        angle: { from: -2.2, to: 2.2 },
        duration: 1400 + Math.floor(Math.random() * 350),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  public updateRig(dtSec: number) {
    if (!this.skeletalRig || !this.rigSm) return;
    const { pose } = this.rigSm.update(dtSec);
    this.skeletalRig.setPosition(this.container.x, this.container.y);
    this.skeletalRig.container.setDepth(this.container.depth + 1);
    this.skeletalRig.applyPose(pose, dtSec, 0, 0, this.rigSm.getState(), this.rigSm.getPlaybackSpeed());
    this.skeletalRig.setGroundShadow(this.container.y, Math.max(0, -pose.root.y));
  }

  private playRigState(state: AnimationStateId) {
    if (!this.rigSm) return;
    this.rigSm.play(state, { force: true, restart: true });
  }

  private spawnAfterimage(alphaStart = 0.48, tint = 0xffffff) {
    const ghost = this.scene.add.image(
      this.container.x,
      this.container.y + this.sprite.y,
      this.textureKey
    );
    ghost.setOrigin(0.5, 0.96);
    ghost.setScale(this.baseScale);
    ghost.setTint(tint);
    ghost.setAlpha(alphaStart);
    ghost.setDepth(this.container.depth - 2);
    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      scaleX: this.baseScale * 1.06,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => ghost.destroy(),
    });
  }

  syncState(unit: CombatUnit, isFocused: boolean) {
    if (!unit.alive) {
      this.stunOrbit.setVisible(false);
      this.shieldAura.setVisible(false);
      this.ultRing.setVisible(false);
      this.focusReticle.setVisible(false);
      return;
    }

    const hpPct = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
    this.hpFill.width = this.barWidth * hpPct;

    const shieldPct = Math.max(0, Math.min(1, unit.shield / unit.maxHp));
    this.shieldFill.width = this.barWidth * shieldPct;
    this.shieldAura.setVisible(unit.shield > 0);

    const energyPct = Math.max(0, Math.min(1, unit.energy / unit.maxEnergy));
    this.energyFill.width = this.barWidth * energyPct;
    this.energyFill.setFillStyle(energyPct >= 1 ? 0xf5d88e : 0x60a5fa, 1);

    this.ultRing.setVisible(unit.team === 'ally' && energyPct >= 1);
    this.stunOrbit.setVisible(unit.stunTimer > 0);
    this.focusReticle.setVisible(isFocused);
  }

  playTapCheer() {
    if (this.isDead) return;
    if (this.skeletalRig) {
      this.playRigState('taunt');
      return;
    }
    this.scene.tweens.add({
      targets: this.sprite,
      y: -16,
      scaleX: this.baseScale * 1.1,
      scaleY: this.baseScale * 1.1,
      duration: 140,
      yoyo: true,
      ease: 'Back.easeOut',
    });
  }

  playMeleeAttack(targetX: number, targetY: number, accentHex: string, isBlink = false) {
    if (this.isBusy || this.isDead) return;
    this.isBusy = true;

    const dir = this.team === 'ally' ? 1 : -1;
    const strikeX = this.team === 'ally' ? targetX - 46 : targetX + 46;
    const tint = hexToNumber(accentHex);

    this.container.setDepth(Math.round(targetY) + 16);

    if (this.skeletalRig) {
      // Living skeletal melee approach -> real articulated combo strike -> return run!
      const comboStates: AnimationStateId[] = ['attack1', 'attack2', 'attack3'];
      const strikeState = comboStates[this.attackComboIdx % comboStates.length];
      this.attackComboIdx += 1;

      this.playRigState(isBlink ? 'dodge' : 'run');
      this.scene.tweens.add({
        targets: this.container,
        x: strikeX,
        y: targetY,
        duration: isBlink ? 130 : 210,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          this.playRigState(strikeState);
          this.scene.time.delayedCall(340, () => {
            if (!this.isDead) this.playRigState('run');
            this.scene.tweens.add({
              targets: this.container,
              x: this.homeX,
              y: this.homeY,
              duration: 240,
              ease: 'Quad.easeOut',
              onComplete: () => {
                this.container.setDepth(Math.round(this.homeY));
                if (!this.isDead) this.playRigState('idle');
                this.isBusy = false;
              },
            });
          });
        },
      });
      return;
    }

    if (isBlink) {
      // Shadow assassin vanish -> appear behind target -> rapid twin strike -> shadow return
      this.spawnAfterimage(0.65, 0xa855f7);
      const behindX = this.team === 'ally' ? targetX + 44 : targetX - 44;

      this.scene.tweens.add({
        targets: this.sprite,
        alpha: 0.12,
        scaleX: this.baseScale * 1.2,
        duration: 85,
        onComplete: () => {
          this.container.setPosition(behindX, targetY);
          this.sprite.setAlpha(1);
          this.spawnAfterimage(0.6, 0xc084fc);

          this.scene.tweens.add({
            targets: this.sprite,
            angle: -dir * 20,
            y: -14,
            duration: 110,
            yoyo: true,
            ease: 'Back.easeOut',
            onComplete: () => {
              this.spawnAfterimage(0.5, 0xa855f7);
              this.scene.tweens.add({
                targets: this.container,
                x: this.homeX,
                y: this.homeY,
                duration: 200,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                  this.container.setDepth(Math.round(this.homeY));
                  this.isBusy = false;
                },
              });
            },
          });
        },
      });
      return;
    }

    // Kinetic Anticipation Crouch -> Ghost-Trail Dash -> Leaping Slash -> Agile Hop Back
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: this.baseScale * 0.88,
      scaleX: this.baseScale * 1.1,
      duration: 65,
      onComplete: () => {
        this.spawnAfterimage(0.5, tint);
        this.scene.time.delayedCall(65, () => this.spawnAfterimage(0.38, tint));

        this.scene.tweens.add({
          targets: this.container,
          x: strikeX,
          y: targetY,
          duration: 185,
          ease: 'Cubic.easeIn',
          onComplete: () => {
            this.scene.tweens.add({
              targets: this.sprite,
              y: -18,
              angle: dir * 20,
              scaleX: this.baseScale * 1.12,
              scaleY: this.baseScale * 1.06,
              duration: 105,
              yoyo: true,
              ease: 'Back.easeOut',
              onComplete: () => {
                // Acrobatic return hop
                this.scene.tweens.add({
                  targets: this.sprite,
                  y: -12,
                  duration: 110,
                  yoyo: true,
                  ease: 'Sine.easeOut',
                });
                this.scene.tweens.add({
                  targets: this.container,
                  x: this.homeX,
                  y: this.homeY,
                  duration: 230,
                  ease: 'Quad.easeOut',
                  onComplete: () => {
                    this.container.setDepth(Math.round(this.homeY));
                    this.isBusy = false;
                  },
                });
              },
            });
          },
        });
      },
    });
  }

  playCastAnimation(isUltimate: boolean, accentHex: string) {
    if (this.isDead) return;
    if (this.skeletalRig) {
      const rangedCycle: AnimationStateId[] = ['attack1', 'attack2', 'cast'];
      const nextState: AnimationStateId = isUltimate
        ? 'ultimate'
        : rangedCycle[this.attackComboIdx++ % rangedCycle.length];
      this.playRigState(nextState);
      return;
    }
    const dir = this.team === 'ally' ? 1 : -1;
    if (isUltimate) {
      this.spawnAfterimage(0.6, hexToNumber(accentHex));
    }

    this.scene.tweens.add({
      targets: this.sprite,
      y: isUltimate ? -24 : -10,
      angle: dir * (isUltimate ? -12 : 8),
      scaleX: this.baseScale * (isUltimate ? 1.18 : 1.08),
      scaleY: this.baseScale * (isUltimate ? 1.18 : 1.08),
      duration: isUltimate ? 280 : 150,
      yoyo: true,
      ease: 'Back.easeOut',
    });
  }

  playHitReaction(isCrit: boolean) {
    if (this.isDead) return;
    if (this.skeletalRig) {
      this.skeletalRig.flashTint(isCrit ? 0xff5a6a : 0xffffff, 130);
      if (!this.isBusy) {
        this.playRigState(isCrit ? 'heavy_hit' : 'hit');
      }
      return;
    }
    const push = this.team === 'ally' ? -14 : 14;
    this.sprite.setTint(isCrit ? 0xff7b7b : 0xffffff);
    this.scene.time.delayedCall(130, () => {
      if (this.sprite.active) this.sprite.clearTint();
    });

    this.scene.tweens.add({
      targets: this.sprite,
      scaleX: this.baseScale * 1.14,
      scaleY: this.baseScale * 0.86,
      angle: this.team === 'ally' ? -11 : 11,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    if (!this.isBusy) {
      this.scene.tweens.add({
        targets: this.container,
        x: this.homeX + push,
        duration: 85,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }
  }

  playDeath() {
    this.isDead = true;
    this.idleTween?.stop();
    this.swayTween?.stop();
    this.auraEmitter.stop();
    if (this.skeletalRig) {
      this.playRigState('death');
      this.scene.time.delayedCall(950, () => {
        this.skeletalRig?.container.setVisible(false);
        this.container.setVisible(false);
      });
      return;
    }
    this.sprite.setTint(0x64748b);

    this.scene.tweens.add({
      targets: this.sprite,
      angle: this.team === 'ally' ? -45 : 45,
      y: 16,
      duration: 380,
      ease: 'Quad.easeIn',
    });

    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 460,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.container.setVisible(false);
      },
    });
  }

  playVictory() {
    if (this.isDead) return;
    if (this.skeletalRig) {
      this.playRigState('victory');
      return;
    }
    this.scene.tweens.add({
      targets: this.sprite,
      y: -26,
      scaleX: this.baseScale * 1.1,
      scaleY: this.baseScale * 1.1,
      duration: 240,
      yoyo: true,
      repeat: 3,
      ease: 'Back.easeOut',
    });
  }

  destroy() {
    this.idleTween?.stop();
    this.swayTween?.stop();
    this.skeletalRig?.destroy();
    this.container.destroy(true);
  }
}
