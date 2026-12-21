import Phaser from 'phaser';
import type { AnimationEventMarker } from './types';

interface TrailSample {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  age: number;
  maxAge: number;
  color: number;
  coreColor: number;
}

interface ActiveParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  color: number;
  alpha: number;
  age: number;
  maxAge: number;
  shape: 'circle' | 'spark' | 'dust' | 'ring';
}

interface ExpandingRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  lineWidth: number;
  age: number;
  maxAge: number;
  tiltY: number;
}

export interface VfxRigAnchorProvider {
  getWorldPosition(): { x: number; y: number };
  getFacing(): 1 | -1;
  getWeaponTipWorldPos(): { x: number; y: number };
  getWeaponBaseWorldPos(): { x: number; y: number };
  getShieldCenterWorldPos(): { x: number; y: number };
  getHeadWorldPos(): { x: number; y: number };
  flashTint(color: number, durationMs: number): void;
}

function hexToColor(hex?: string, fallback = 0xf1d28a): number {
  if (!hex) return fallback;
  const cleaned = hex.replace('#', '');
  const parsed = Number.parseInt(cleaned, 16);
  return Number.isNaN(parsed) ? fallback : parsed;
}

/**
 * Synchronized combat & motion VFX engine bound to a skeletal rig's live world anchors.
 * Renders weapon-tip luminous ribbons, landing dust, slash arcs, impact sparks,
 * runic shield wards, cast circles, dodge speed-lines, and ultimate aurora pillars.
 */
export class AnimationVfxController {
  private readonly scene: Phaser.Scene;
  private readonly backGfx: Phaser.GameObjects.Graphics;
  private readonly frontGfx: Phaser.GameObjects.Graphics;
  private readonly overlayGfx: Phaser.GameObjects.Graphics;

  private trailSamples: TrailSample[] = [];
  private particles: ActiveParticle[] = [];
  private rings: ExpandingRing[] = [];

  private trailActive = false;
  private trailColor = 0xf1d28a;
  private trailCoreColor = 0x4ea8ff;
  private themePrimaryColor = 0xf1d28a;
  private themeMagicColor = 0x4ea8ff;

  private shieldWardTimer = 0;
  private castRuneTimer = 0;
  private ultimateTimer = 0;
  private stunOrbitTimer = 0;
  private elapsedSec = 0;

  constructor(scene: Phaser.Scene, baseDepth = 20, primaryHex = '#F1D28A', magicHex = '#4EA8FF') {
    this.scene = scene;
    this.themePrimaryColor = hexToColor(primaryHex, 0xf1d28a);
    this.themeMagicColor = hexToColor(magicHex, 0x4ea8ff);
    this.backGfx = scene.add.graphics().setDepth(baseDepth - 4);
    this.frontGfx = scene.add.graphics().setDepth(baseDepth + 10);
    this.overlayGfx = scene.add.graphics().setDepth(baseDepth - 8);
  }

  public setStunVisual(active: boolean): void {
    this.stunOrbitTimer = active ? 0.25 : 0;
  }

  public clearTrails(): void {
    this.trailActive = false;
    this.trailSamples = [];
  }

  public handleEvent(event: AnimationEventMarker, rig: VfxRigAnchorProvider): void {
    const pos = rig.getWorldPosition();
    const facing = rig.getFacing();
    const tip = rig.getWeaponTipWorldPos();
    const shield = rig.getShieldCenterWorldPos();
    const color = hexToColor(event.color, 0xf1d28a);
    const intensity = event.intensity ?? 1;

    switch (event.type) {
      case 'step': {
        this.spawnDustBurst(pos.x - facing * 14, pos.y - 2, 5, 0.7 * intensity, facing);
        break;
      }

      case 'land_dust': {
        this.spawnDustBurst(pos.x - 22, pos.y - 2, 8, 1.15 * intensity, -1);
        this.spawnDustBurst(pos.x + 22, pos.y - 2, 8, 1.15 * intensity, 1);
        this.rings.push({
          x: pos.x,
          y: pos.y - 2,
          radius: 14,
          maxRadius: 96 * intensity,
          color: 0xd9cfa8,
          lineWidth: 3,
          age: 0,
          maxAge: 0.38,
          tiltY: 0.28,
        });
        this.scene.cameras.main.shake(110, 0.0025 * intensity);
        break;
      }

      case 'dodge_ghost': {
        const ghostPrimary = hexToColor(event.color, this.themeMagicColor);
        for (let i = 0; i < 14; i++) {
          const py = pos.y - 24 - Math.random() * 195;
          this.particles.push({
            x: pos.x + (Math.random() - 0.5) * 44,
            y: py,
            vx: -facing * (190 + Math.random() * 240),
            vy: (Math.random() - 0.5) * 35,
            gravity: 0,
            size: 2.5 + Math.random() * 3.5,
            color: i % 2 === 0 ? ghostPrimary : this.themePrimaryColor,
            alpha: 0.9,
            age: 0,
            maxAge: 0.28 + Math.random() * 0.16,
            shape: 'spark',
          });
        }
        this.spawnDustBurst(pos.x, pos.y - 2, 7, 1.0, facing);
        break;
      }

      case 'slash_start': {
        this.trailActive = true;
        this.trailColor = hexToColor(event.color, this.themePrimaryColor);
        this.trailCoreColor =
          this.trailColor === this.themeMagicColor ? 0xffffff : this.themeMagicColor;
        break;
      }

      case 'slash_end': {
        this.trailActive = false;
        break;
      }

      case 'impact': {
        const ix = tip.x + facing * 16;
        const iy = tip.y;
        this.spawnImpactSparks(ix, iy, Math.round(16 * intensity), color, 0x4ea8ff);
        this.rings.push({
          x: ix,
          y: iy,
          radius: 10,
          maxRadius: 74 * intensity,
          color,
          lineWidth: 3.5,
          age: 0,
          maxAge: 0.26,
          tiltY: 0.85,
        });
        this.scene.cameras.main.shake(95, 0.0032 * intensity);
        break;
      }

      case 'heavy_slam': {
        const slamX = pos.x + facing * 96;
        const slamY = pos.y - 4;
        this.spawnImpactSparks(slamX, slamY - 12, 32, 0xf1d28a, 0x4ea8ff);
        this.spawnDustBurst(slamX, slamY, 14, 1.5, facing);
        this.rings.push(
          {
            x: slamX,
            y: slamY,
            radius: 14,
            maxRadius: 155,
            color: 0xf1d28a,
            lineWidth: 5,
            age: 0,
            maxAge: 0.45,
            tiltY: 0.28,
          },
          {
            x: slamX,
            y: slamY,
            radius: 10,
            maxRadius: 118,
            color: 0x4ea8ff,
            lineWidth: 3,
            age: 0,
            maxAge: 0.36,
            tiltY: 0.28,
          }
        );
        this.scene.cameras.main.shake(210, 0.0075 * intensity);
        break;
      }

      case 'block_ward': {
        this.shieldWardTimer = 0.75;
        this.spawnImpactSparks(shield.x + facing * 12, shield.y, 14, 0x4ea8ff, 0xf1d28a);
        this.rings.push({
          x: shield.x + facing * 10,
          y: shield.y,
          radius: 18,
          maxRadius: 88,
          color: 0x4ea8ff,
          lineWidth: 3.5,
          age: 0,
          maxAge: 0.35,
          tiltY: 1,
        });
        break;
      }

      case 'cast_rune': {
        this.castRuneTimer = 1.15;
        for (let i = 0; i < 18; i++) {
          const angle = (Math.PI * 2 * i) / 18;
          this.particles.push({
            x: pos.x + Math.cos(angle) * 78,
            y: pos.y - 6 + Math.sin(angle) * 20,
            vx: Math.cos(angle) * -28,
            vy: -75 - Math.random() * 95,
            gravity: -20,
            size: 2.5 + Math.random() * 3,
            color: i % 2 === 0 ? 0x4ea8ff : 0xf1d28a,
            alpha: 0.95,
            age: 0,
            maxAge: 0.65 + Math.random() * 0.35,
            shape: 'circle',
          });
        }
        break;
      }

      case 'skill_charge': {
        this.shieldWardTimer = 0.65;
        this.castRuneTimer = 0.85;
        for (let i = 0; i < 20; i++) {
          const a = Math.random() * Math.PI * 2;
          const dist = 60 + Math.random() * 65;
          this.particles.push({
            x: shield.x + Math.cos(a) * dist,
            y: shield.y + Math.sin(a) * dist,
            vx: -Math.cos(a) * 145,
            vy: -Math.sin(a) * 145,
            gravity: 0,
            size: 3 + Math.random() * 3,
            color: i % 3 === 0 ? 0x4ea8ff : 0xf1d28a,
            alpha: 0.92,
            age: 0,
            maxAge: 0.42,
            shape: 'spark',
          });
        }
        break;
      }

      case 'skill_burst': {
        const bx = shield.x + facing * 34;
        const by = shield.y;
        this.spawnImpactSparks(bx, by, 30, 0xf1d28a, 0x4ea8ff);
        this.rings.push(
          {
            x: bx,
            y: by,
            radius: 16,
            maxRadius: 145,
            color: 0xf1d28a,
            lineWidth: 5,
            age: 0,
            maxAge: 0.42,
            tiltY: 0.72,
          },
          {
            x: pos.x,
            y: pos.y - 3,
            radius: 22,
            maxRadius: 165,
            color: 0x4ea8ff,
            lineWidth: 3.5,
            age: 0,
            maxAge: 0.48,
            tiltY: 0.25,
          }
        );
        this.scene.cameras.main.shake(190, 0.0068);
        break;
      }

      case 'ultimate_spotlight': {
        this.ultimateTimer = 1.65;
        this.castRuneTimer = 1.5;
        for (let i = 0; i < 26; i++) {
          this.particles.push({
            x: pos.x + (Math.random() - 0.5) * 170,
            y: pos.y - 4,
            vx: (Math.random() - 0.5) * 28,
            vy: -135 - Math.random() * 190,
            gravity: -35,
            size: 3 + Math.random() * 4,
            color: i % 2 === 0 ? 0xf1d28a : 0x4ea8ff,
            alpha: 0.95,
            age: 0,
            maxAge: 0.75 + Math.random() * 0.45,
            shape: 'spark',
          });
        }
        break;
      }

      case 'ultimate_dome': {
        this.ultimateTimer = 1.0;
        this.spawnImpactSparks(pos.x + facing * 36, pos.y - 95, 48, 0xf1d28a, 0x4ea8ff);
        this.rings.push(
          {
            x: pos.x,
            y: pos.y - 6,
            radius: 20,
            maxRadius: 235,
            color: 0xf1d28a,
            lineWidth: 6,
            age: 0,
            maxAge: 0.58,
            tiltY: 0.28,
          },
          {
            x: pos.x,
            y: pos.y - 95,
            radius: 18,
            maxRadius: 190,
            color: 0x4ea8ff,
            lineWidth: 4.5,
            age: 0,
            maxAge: 0.5,
            tiltY: 0.95,
          }
        );
        this.scene.cameras.main.shake(280, 0.0095);
        break;
      }

      case 'hit_flash': {
        rig.flashTint(0xff5a6a, 160);
        this.spawnImpactSparks(pos.x, pos.y - 140, 14, 0xc93d4f, 0xff99a8);
        this.scene.cameras.main.shake(120, 0.0045);
        break;
      }

      case 'victory_flare': {
        this.castRuneTimer = 1.1;
        this.spawnImpactSparks(tip.x, tip.y, 24, 0xf1d28a, 0xffffff);
        this.rings.push({
          x: tip.x,
          y: tip.y,
          radius: 10,
          maxRadius: 112,
          color: 0xf1d28a,
          lineWidth: 3.5,
          age: 0,
          maxAge: 0.46,
          tiltY: 1,
        });
        break;
      }

      default:
        break;
    }
  }

  private spawnDustBurst(
    x: number,
    y: number,
    count: number,
    scale: number,
    dir: number
  ): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 6,
        vx: -dir * (25 + Math.random() * 85) * scale + (Math.random() - 0.5) * 45,
        vy: -(18 + Math.random() * 58) * scale,
        gravity: 95,
        size: (5 + Math.random() * 7) * scale,
        color: i % 2 === 0 ? 0xd9cfa8 : 0x8993a5,
        alpha: 0.55,
        age: 0,
        maxAge: 0.34 + Math.random() * 0.24,
        shape: 'dust',
      });
    }
  }

  private spawnImpactSparks(
    x: number,
    y: number,
    count: number,
    primary: number,
    secondary: number
  ): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 95 + Math.random() * 250;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        gravity: 340,
        size: 2.5 + Math.random() * 4,
        color: i % 3 === 0 ? secondary : primary,
        alpha: 1,
        age: 0,
        maxAge: 0.24 + Math.random() * 0.26,
        shape: 'spark',
      });
    }
  }

  public update(dtSec: number, rig: VfxRigAnchorProvider): void {
    this.elapsedSec += dtSec;

    // Sample live weapon blade tip & hilt when slash trail is active
    if (this.trailActive) {
      const tip = rig.getWeaponTipWorldPos();
      const base = rig.getWeaponBaseWorldPos();
      this.trailSamples.push({
        x: tip.x,
        y: tip.y,
        baseX: base.x,
        baseY: base.y,
        age: 0,
        maxAge: 0.17,
        color: this.trailColor,
        coreColor: this.trailCoreColor,
      });
      if (this.trailSamples.length > 26) {
        this.trailSamples.shift();
      }
    }

    // Age trails
    for (let i = this.trailSamples.length - 1; i >= 0; i--) {
      this.trailSamples[i].age += dtSec;
      if (this.trailSamples[i].age >= this.trailSamples[i].maxAge) {
        this.trailSamples.splice(i, 1);
      }
    }

    // Age particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dtSec;
      if (p.age >= p.maxAge) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dtSec;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
    }

    // Age expanding shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.age += dtSec;
      if (r.age >= r.maxAge) {
        this.rings.splice(i, 1);
        continue;
      }
      const p = r.age / r.maxAge;
      const eased = 1 - Math.pow(1 - p, 3);
      r.radius = 12 + (r.maxRadius - 12) * eased;
    }

    if (this.shieldWardTimer > 0) this.shieldWardTimer = Math.max(0, this.shieldWardTimer - dtSec);
    if (this.castRuneTimer > 0) this.castRuneTimer = Math.max(0, this.castRuneTimer - dtSec);
    if (this.ultimateTimer > 0) this.ultimateTimer = Math.max(0, this.ultimateTimer - dtSec);

    this.render(rig);
  }

  private render(rig: VfxRigAnchorProvider): void {
    this.overlayGfx.clear();
    this.backGfx.clear();
    this.frontGfx.clear();

    const pos = rig.getWorldPosition();
    const facing = rig.getFacing();
    const shield = rig.getShieldCenterWorldPos();
    const head = rig.getHeadWorldPos();

    // 1. Ultimate atmospheric spotlight & golden celestial pillar
    if (this.ultimateTimer > 0) {
      const alpha = Math.min(1, this.ultimateTimer / 0.45);
      const cam = this.scene.cameras.main;
      this.overlayGfx.fillStyle(0x050812, 0.42 * alpha);
      this.overlayGfx.fillRect(0, 0, cam.width, cam.height);

      // Radiant energy column behind character
      this.backGfx.fillStyle(this.themePrimaryColor, 0.16 * alpha);
      this.backGfx.fillRect(pos.x - 86, 0, 172, pos.y + 12);
      this.backGfx.fillStyle(this.themeMagicColor, 0.14 * alpha);
      this.backGfx.fillRect(pos.x - 42, 0, 84, pos.y + 8);
    }

    // 2. Ground runic magic circle (cast / skill / ultimate / victory)
    if (this.castRuneTimer > 0) {
      const a = Math.min(1, this.castRuneTimer / 0.35);
      const rx = 98;
      const ry = 26;
      const rot = this.elapsedSec * 1.4;

      this.backGfx.lineStyle(2.5, this.themePrimaryColor, 0.72 * a);
      this.backGfx.strokeEllipse(pos.x, pos.y - 2, rx * 2, ry * 2);
      this.backGfx.lineStyle(1.8, this.themeMagicColor, 0.62 * a);
      this.backGfx.strokeEllipse(pos.x, pos.y - 2, rx * 1.45, ry * 1.45);

      // Orbiting runic nodes
      for (let i = 0; i < 6; i++) {
        const ang = rot + (Math.PI * 2 * i) / 6;
        const nx = pos.x + Math.cos(ang) * rx * 0.86;
        const ny = pos.y - 2 + Math.sin(ang) * ry * 0.86;
        this.backGfx.fillStyle(i % 2 === 0 ? this.themePrimaryColor : this.themeMagicColor, 0.9 * a);
        this.backGfx.fillCircle(nx, ny, 4);
      }
    }

    // 3. Weapon blade ribbon trail (layered outer gold + inner arcane blue/white core)
    if (this.trailSamples.length >= 2) {
      for (let i = 1; i < this.trailSamples.length; i++) {
        const prev = this.trailSamples[i - 1];
        const curr = this.trailSamples[i];
        const life = 1 - curr.age / curr.maxAge;
        if (life <= 0) continue;

        const midPrevX = prev.baseX + (prev.x - prev.baseX) * 0.42;
        const midPrevY = prev.baseY + (prev.y - prev.baseY) * 0.42;
        const midCurrX = curr.baseX + (curr.x - curr.baseX) * 0.42;
        const midCurrY = curr.baseY + (curr.y - curr.baseY) * 0.42;

        // Outer luminous blade crescent ribbon quad
        this.frontGfx.fillStyle(curr.color, 0.56 * life);
        this.frontGfx.beginPath();
        this.frontGfx.moveTo(prev.x, prev.y);
        this.frontGfx.lineTo(curr.x, curr.y);
        this.frontGfx.lineTo(midCurrX, midCurrY);
        this.frontGfx.lineTo(midPrevX, midPrevY);
        this.frontGfx.closePath();
        this.frontGfx.fillPath();

        // Bright cutting-edge arc line following real blade trajectory
        this.frontGfx.lineStyle(6 * life, curr.color, 0.92 * life);
        this.frontGfx.lineBetween(prev.x, prev.y, curr.x, curr.y);
        this.frontGfx.lineStyle(2.6 * life, curr.coreColor, 0.98 * life);
        this.frontGfx.lineBetween(prev.x, prev.y, curr.x, curr.y);
      }
    }

    // 4. Hexagonal solar-arcane barrier during Block / Skill
    if (this.shieldWardTimer > 0) {
      const a = Math.min(1, this.shieldWardTimer / 0.25);
      const cx = shield.x + facing * 14;
      const cy = shield.y;
      const pulse = 1 + Math.sin(this.elapsedSec * 14) * 0.05;
      const rx = 46 * pulse;
      const ry = 78 * pulse;

      this.frontGfx.fillStyle(this.themeMagicColor, 0.14 * a);
      this.frontGfx.fillEllipse(cx, cy, rx * 2, ry * 2);
      this.frontGfx.lineStyle(3, this.themePrimaryColor, 0.85 * a);
      this.frontGfx.strokeEllipse(cx, cy, rx * 2, ry * 2);
      this.frontGfx.lineStyle(1.8, this.themeMagicColor, 0.85 * a);
      this.frontGfx.strokeEllipse(cx, cy, rx * 1.55, ry * 1.55);
    }

    // 5. Orbiting stun runes above Auren's head
    if (this.stunOrbitTimer > 0) {
      for (let i = 0; i < 3; i++) {
        const ang = this.elapsedSec * 5.2 + (Math.PI * 2 * i) / 3;
        const sx = head.x + Math.cos(ang) * 34;
        const sy = head.y - 36 + Math.sin(ang) * 10;
        this.frontGfx.fillStyle(0xf1d28a, 0.95);
        this.frontGfx.fillCircle(sx, sy, 4.5);
        this.frontGfx.lineStyle(1.5, 0x4ea8ff, 0.9);
        this.frontGfx.strokeCircle(sx, sy, 7);
      }
    }

    // 6. Expanding shockwave rings
    for (const r of this.rings) {
      const a = 1 - r.age / r.maxAge;
      this.frontGfx.lineStyle(r.lineWidth * a, r.color, a * 0.9);
      this.frontGfx.strokeEllipse(r.x, r.y, r.radius * 2, r.radius * 2 * r.tiltY);
    }

    // 7. Dynamic particles (dust, sparks, arcane orbs)
    for (const p of this.particles) {
      const life = 1 - p.age / p.maxAge;
      const a = p.alpha * life;
      if (p.shape === 'dust') {
        const grow = p.size * (1 + (1 - life) * 0.75);
        this.backGfx.fillStyle(p.color, a * 0.65);
        this.backGfx.fillCircle(p.x, p.y, grow);
      } else if (p.shape === 'spark') {
        this.frontGfx.lineStyle(Math.max(1.5, p.size * 0.65), p.color, a);
        this.frontGfx.lineBetween(p.x, p.y, p.x - p.vx * 0.025, p.y - p.vy * 0.025);
        this.frontGfx.fillStyle(0xffffff, a * 0.8);
        this.frontGfx.fillCircle(p.x, p.y, p.size * 0.45);
      } else {
        this.frontGfx.fillStyle(p.color, a);
        this.frontGfx.fillCircle(p.x, p.y, p.size * life);
      }
    }
  }

  public destroy(): void {
    this.backGfx.destroy();
    this.frontGfx.destroy();
    this.overlayGfx.destroy();
  }
}
