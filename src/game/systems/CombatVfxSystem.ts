import Phaser from 'phaser';
import type { SkillDefinition } from '@/types/game';

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16) || 0xf5d88e;
}

export class CombatVfxSystem {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.ensureTextures();
  }

  private ensureTextures() {
    if (!this.scene.textures.exists('vfx_glow_dot')) {
      const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 0.22);
      g.fillCircle(16, 16, 15);
      g.fillStyle(0xffffff, 0.65);
      g.fillCircle(16, 16, 9);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 4);
      g.generateTexture('vfx_glow_dot', 32, 32);
      g.destroy();
    }

    if (!this.scene.textures.exists('vfx_arrow_streak')) {
      const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 0.35);
      g.fillRoundedRect(0, 4, 34, 6, 3);
      g.fillStyle(0xffffff, 1);
      g.fillTriangle(32, 0, 46, 7, 32, 14);
      g.fillRect(6, 5.5, 28, 3);
      g.generateTexture('vfx_arrow_streak', 48, 14);
      g.destroy();
    }

    if (!this.scene.textures.exists('vfx_star_spark')) {
      const g = this.scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillTriangle(12, 0, 15, 9, 9, 9);
      g.fillTriangle(12, 24, 15, 15, 9, 15);
      g.fillTriangle(0, 12, 9, 9, 9, 15);
      g.fillTriangle(24, 12, 15, 9, 15, 15);
      g.fillCircle(12, 12, 4);
      g.generateTexture('vfx_star_spark', 24, 24);
      g.destroy();
    }
  }

  spawnAmbientMotes(width: number, height: number, tintHex = '#f5d88e') {
    const tint = hexToNumber(tintHex);
    const emitter = this.scene.add.particles(0, 0, 'vfx_glow_dot', {
      x: { min: 10, max: width - 10 },
      y: { min: height * 0.12, max: height * 0.94 },
      lifespan: { min: 3200, max: 5600 },
      speedY: { min: -28, max: -10 },
      speedX: { min: -12, max: 14 },
      scale: { start: 0.28, end: 0.02 },
      alpha: { start: 0.72, end: 0 },
      tint,
      blendMode: 'ADD',
      frequency: 140,
      quantity: 1,
    });
    emitter.setDepth(520);
    return emitter;
  }

  spawnSlashArc(x: number, y: number, colorHex: string, flip = false, heavy = false) {
    const color = hexToNumber(colorHex);
    const g = this.scene.add.graphics();
    g.setPosition(x, y - 48);
    g.setDepth(945);
    const r = heavy ? 54 : 38;
    const startA = flip ? Phaser.Math.DegToRad(120) : Phaser.Math.DegToRad(-65);
    const endA = flip ? Phaser.Math.DegToRad(245) : Phaser.Math.DegToRad(65);

    g.lineStyle(heavy ? 10 : 6, color, 0.95);
    g.beginPath();
    g.arc(0, 0, r, startA, endA, false);
    g.strokePath();

    g.lineStyle(heavy ? 4 : 2.5, 0xffffff, 0.95);
    g.beginPath();
    g.arc(0, 0, r - 3, startA, endA, false);
    g.strokePath();

    g.setScale(0.5);
    g.setAngle(flip ? 20 : -20);

    this.scene.tweens.add({
      targets: g,
      scaleX: heavy ? 1.45 : 1.25,
      scaleY: heavy ? 1.35 : 1.2,
      angle: flip ? -28 : 28,
      alpha: 0,
      duration: heavy ? 320 : 230,
      ease: 'Cubic.easeOut',
      onComplete: () => g.destroy(),
    });
  }

  spawnCrossSlash(x: number, y: number, colorHex: string) {
    const color = hexToNumber(colorHex);
    const g = this.scene.add.graphics();
    g.setPosition(x, y - 50);
    g.setDepth(950);

    g.lineStyle(7, color, 0.95);
    g.lineBetween(-36, -34, 36, 34);
    g.lineBetween(36, -34, -36, 34);
    g.lineStyle(2.5, 0xffffff, 1);
    g.lineBetween(-32, -30, 32, 30);
    g.lineBetween(32, -30, -32, 30);
    g.setScale(0.35);

    this.scene.tweens.add({
      targets: g,
      scaleX: 1.4,
      scaleY: 1.4,
      alpha: 0,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => g.destroy(),
    });
    this.spawnImpactBurst(x, y - 50, colorHex, 20);
  }

  spawnBeam(fromX: number, fromY: number, toX: number, toY: number, colorHex: string) {
    const color = hexToNumber(colorHex);
    const g = this.scene.add.graphics();
    g.setDepth(940);
    g.lineStyle(12, color, 0.55);
    g.lineBetween(fromX, fromY - 52, toX, toY - 50);
    g.lineStyle(5, 0xffffff, 0.95);
    g.lineBetween(fromX, fromY - 52, toX, toY - 50);

    this.spawnImpactBurst(toX, toY - 50, colorHex, 16);
    this.scene.tweens.add({
      targets: g,
      alpha: 0,
      duration: 280,
      ease: 'Quad.easeOut',
      onComplete: () => g.destroy(),
    });
  }

  spawnArrow(fromX: number, fromY: number, toX: number, toY: number, colorHex: string) {
    const color = hexToNumber(colorHex);
    const arrow = this.scene.add.image(fromX, fromY - 58, 'vfx_arrow_streak');
    arrow.setTint(color);
    arrow.setBlendMode(Phaser.BlendModes.ADD);
    arrow.setDepth(935);
    arrow.setRotation(Phaser.Math.Angle.Between(fromX, fromY - 58, toX, toY - 50));

    const trail = this.scene.add.particles(0, 0, 'vfx_glow_dot', {
      follow: arrow,
      lifespan: 200,
      scale: { start: 0.45, end: 0 },
      alpha: { start: 0.85, end: 0 },
      tint: color,
      blendMode: 'ADD',
      frequency: 18,
    });
    trail.setDepth(930);

    this.scene.tweens.add({
      targets: arrow,
      x: toX,
      y: toY - 50,
      duration: 210,
      ease: 'Linear',
      onComplete: () => {
        this.spawnImpactBurst(toX, toY - 50, colorHex, 14);
        arrow.destroy();
        this.scene.time.delayedCall(220, () => trail.destroy());
      },
    });
  }

  spawnProjectile(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    colorHex: string,
    isArrow = false
  ) {
    if (isArrow) {
      this.spawnArrow(fromX, fromY, toX, toY, colorHex);
      return;
    }

    const color = hexToNumber(colorHex);
    const orb = this.scene.add.image(fromX, fromY - 58, 'vfx_star_spark');
    orb.setTint(color);
    orb.setScale(1.25);
    orb.setBlendMode(Phaser.BlendModes.ADD);
    orb.setDepth(935);

    const trail = this.scene.add.particles(0, 0, 'vfx_glow_dot', {
      follow: orb,
      lifespan: 260,
      scale: { start: 0.62, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: color,
      blendMode: 'ADD',
      frequency: 20,
    });
    trail.setDepth(930);

    this.scene.tweens.add({
      targets: orb,
      x: toX,
      y: toY - 50,
      angle: 360,
      duration: 250,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.spawnImpactBurst(toX, toY - 50, colorHex, 16);
        orb.destroy();
        this.scene.time.delayedCall(270, () => trail.destroy());
      },
    });
  }

  spawnFlamePillar(x: number, y: number, colorHex: string) {
    const color = hexToNumber(colorHex);
    const pillar = this.scene.add.rectangle(x, y - 55, 42, 130, color, 0.72);
    pillar.setBlendMode(Phaser.BlendModes.ADD);
    pillar.setDepth(940);
    pillar.setScale(0.3, 0.2);

    this.scene.tweens.add({
      targets: pillar,
      scaleX: 1.35,
      scaleY: 1.25,
      alpha: 0,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => pillar.destroy(),
    });
    this.spawnMagicCircle(x, y, colorHex, 52);
    this.spawnImpactBurst(x, y - 50, '#fb923c', 22);
  }

  spawnHealColumn(x: number, y: number) {
    const col = this.scene.add.rectangle(x, y - 52, 48, 128, 0x34d399, 0.36);
    col.setBlendMode(Phaser.BlendModes.ADD);
    col.setDepth(920);
    this.scene.tweens.add({
      targets: col,
      scaleX: 1.4,
      alpha: 0,
      duration: 540,
      ease: 'Sine.easeOut',
      onComplete: () => col.destroy(),
    });
    this.spawnMagicCircle(x, y, '#34d399', 48);

    const petals = this.scene.add.particles(x, y - 10, 'vfx_star_spark', {
      x: { min: -24, max: 24 },
      speedY: { min: -115, max: -55 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.95, end: 0 },
      lifespan: 620,
      tint: [0x34d399, 0xf5d88e, 0xa7f3d0],
      blendMode: 'ADD',
      emitting: false,
    });
    petals.setDepth(940);
    petals.explode(16);
    this.scene.time.delayedCall(650, () => petals.destroy());
  }

  spawnImpactBurst(x: number, y: number, colorHex: string, count = 18) {
    const color = hexToNumber(colorHex);
    const burst = this.scene.add.particles(x, y, 'vfx_star_spark', {
      speed: { min: 65, max: 195 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 380,
      tint: [color, 0xffffff],
      blendMode: 'ADD',
      emitting: false,
    });
    burst.setDepth(950);
    burst.explode(count);
    this.scene.time.delayedCall(430, () => burst.destroy());
  }

  spawnMagicCircle(x: number, y: number, colorHex: string, radius = 58) {
    const color = hexToNumber(colorHex);
    const ring = this.scene.add.graphics();
    ring.setPosition(x, y);
    ring.setDepth(Math.max(10, Math.round(y) - 6));
    ring.lineStyle(3, color, 0.95);
    ring.strokeEllipse(0, 0, radius * 2, radius * 0.68);
    ring.lineStyle(1.5, 0xffffff, 0.8);
    ring.strokeEllipse(0, 0, radius * 1.4, radius * 0.48);
    ring.setScale(0.35);

    this.scene.tweens.add({
      targets: ring,
      scaleX: 1.45,
      scaleY: 1.45,
      alpha: 0,
      duration: 600,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  spawnUltimateSpotlight(casterX: number, casterY: number, colorHex: string) {
    const { width, height } = this.scene.scale;
    const dim = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x040712, 0.48);
    dim.setDepth(860);

    const beam = this.scene.add.rectangle(casterX, casterY - 120, 96, 360, hexToNumber(colorHex), 0.25);
    beam.setBlendMode(Phaser.BlendModes.ADD);
    beam.setDepth(865);

    this.scene.tweens.add({
      targets: [dim, beam],
      alpha: 0,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => {
        dim.destroy();
        beam.destroy();
      },
    });

    this.scene.cameras.main.shake(260, 0.0075);
  }

  spawnGuardianPulseWave(width: number, height: number) {
    const cx = width / 2;
    const cy = height * 0.62;
    const g = this.scene.add.graphics();
    g.setPosition(cx, cy);
    g.setDepth(960);
    g.lineStyle(10, 0xf5d88e, 0.95);
    g.strokeCircle(0, 0, 50);
    g.lineStyle(4, 0x7dd3fc, 0.9);
    g.strokeCircle(0, 0, 34);
    g.setScale(0.3);

    this.scene.cameras.main.shake(300, 0.009);
    this.scene.cameras.main.flash(240, 245, 216, 142, false);

    this.scene.tweens.add({
      targets: g,
      scaleX: 7.5,
      scaleY: 7.5,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.easeOut',
      onComplete: () => g.destroy(),
    });
    this.spawnImpactBurst(cx, cy, '#f5d88e', 34);
  }

  spawnSkillVfx(
    skill: SkillDefinition,
    casterX: number,
    casterY: number,
    targets: { x: number; y: number }[],
    isUltimate: boolean
  ) {
    this.spawnMagicCircle(casterX, casterY, skill.vfxColor, isUltimate ? 74 : 48);

    if (isUltimate) {
      this.spawnUltimateSpotlight(casterX, casterY, skill.vfxColor);
    }

    targets.forEach((t, idx) => {
      const delay = idx * 65;
      this.scene.time.delayedCall(delay, () => {
        switch (skill.vfxStyle) {
          case 'heal':
            this.spawnHealColumn(t.x, t.y);
            break;
          case 'shield':
            this.spawnMagicCircle(t.x, t.y, skill.vfxColor, 54);
            this.spawnImpactBurst(t.x, t.y - 46, '#f5d88e', 16);
            break;
          case 'flame':
            this.spawnFlamePillar(t.x, t.y, skill.vfxColor);
            break;
          case 'shadow':
            this.spawnCrossSlash(t.x, t.y, skill.vfxColor);
            break;
          case 'arrow':
            this.spawnArrow(casterX, casterY, t.x, t.y, skill.vfxColor);
            if (isUltimate) {
              this.scene.time.delayedCall(90, () =>
                this.spawnArrow(casterX, casterY - 18, t.x, t.y - 10, '#f5d88e')
              );
            }
            break;
          case 'beam':
            this.spawnBeam(casterX, casterY, t.x, t.y, skill.vfxColor);
            break;
          case 'starfall':
          case 'nova':
            this.spawnMagicCircle(t.x, t.y, skill.vfxColor, 58);
            this.spawnProjectile(t.x - 45, t.y - 240, t.x, t.y, skill.vfxColor);
            break;
          case 'slash':
          default:
            this.spawnSlashArc(t.x, t.y, skill.vfxColor, casterX > t.x, isUltimate);
            this.spawnImpactBurst(t.x, t.y - 48, skill.vfxColor, isUltimate ? 22 : 14);
            break;
        }
      });
    });
  }

  spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color = '#fff4d6',
    isBig = false
  ) {
    const jitterX = (Math.random() - 0.5) * 26;
    const label = this.scene.add.text(x + jitterX, y - 96, text, {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: isBig ? '21px' : '15px',
      fontStyle: 'bold',
      color,
      stroke: '#070b14',
      strokeThickness: isBig ? 5 : 4,
    });
    label.setOrigin(0.5, 0.5);
    label.setDepth(990);
    label.setScale(isBig ? 0.55 : 0.8);

    this.scene.tweens.add({
      targets: label,
      y: label.y - (isBig ? 52 : 36),
      scale: isBig ? 1.15 : 1.0,
      duration: 210,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: label,
          y: label.y - 18,
          alpha: 0,
          duration: 420,
          ease: 'Quad.easeIn',
          onComplete: () => label.destroy(),
        });
      },
    });
  }
}
