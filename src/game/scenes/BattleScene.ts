import Phaser from 'phaser';
import { STAGE_MAP } from '@/data/stages/campaign';
import { characterRigRegistry, SkeletalRig } from '@/game/animation';
import {
  CombatEngine,
  type CombatConfig,
  type CombatUnit,
  type CombatVisualEvent,
} from '@/game/combat/CombatEngine';
import { CombatUnitSprite } from '@/game/entities/CombatUnitSprite';
import { CombatVfxSystem } from '@/game/systems/CombatVfxSystem';
import { AudioService } from '@/services/AudioService';
import type { BattleSummary, BattleUnitSnapshot } from '@/types/game';
import { assetUrl } from '@/utils/assets';

export interface BattleSceneBridge {
  config: CombatConfig;
  initialSpeed: 1 | 2 | 4;
  onHudUpdate: (data: {
    allies: BattleUnitSnapshot[];
    enemies: BattleUnitSnapshot[];
    remainingSec: number;
    guardianCharge: number;
    focusedEnemyName: string | null;
  }) => void;
  onUltimateBanner: (banner: {
    heroName: string;
    skillName: string;
    portrait: string;
    accentColor: string;
  }) => void;
  onBattleComplete: (summary: BattleSummary) => void;
}

// Vertical-mobile 2.5D perspective coordinates (design resolution 540x620)
// GUARANTEES ALL 5 ALLIES (left) AND ALL 5 ENEMIES (right) ARE 100% VISIBLE!
const ALLY_SLOTS: { x: number; y: number }[] = [
  { x: 188, y: 416 }, // Slot 0: Front Top
  { x: 196, y: 530 }, // Slot 1: Front Bottom
  { x: 82, y: 376 },  // Slot 2: Back Top
  { x: 68, y: 470 },  // Slot 3: Back Mid
  { x: 96, y: 568 },  // Slot 4: Back Bottom
];

const ENEMY_SLOTS: { x: number; y: number }[] = [
  { x: 352, y: 416 }, // Slot 0: Front Top
  { x: 344, y: 530 }, // Slot 1: Front Bottom
  { x: 458, y: 376 }, // Slot 2: Back Top
  { x: 472, y: 470 }, // Slot 3: Back Mid
  { x: 444, y: 568 }, // Slot 4: Back Bottom
];

export class BattleScene extends Phaser.Scene {
  private bridge!: BattleSceneBridge;
  private engine!: CombatEngine;
  private vfx!: CombatVfxSystem;
  private unitSprites = new Map<string, CombatUnitSprite>();
  private bgImage!: Phaser.GameObjects.Image;
  private speedMultiplier: 1 | 2 | 4 = 1;
  private paused = false;
  private hudSyncAccumulator = 0;
  private completionDispatched = false;

  constructor() {
    super({ key: 'BattleScene' });
  }

  init(data: { bridge: BattleSceneBridge }) {
    this.bridge = data.bridge;
    this.speedMultiplier = data.bridge.initialSpeed;
    this.engine = new CombatEngine(data.bridge.config);
    this.unitSprites.clear();
    this.paused = false;
    this.completionDispatched = false;
  }

  preload() {
    const stage = STAGE_MAP[this.bridge.config.stageId];
    const bgPath =
      stage?.battlefieldBg ?? assetUrl('assets/environments/battlefields/emerald_glade_bg.png');
    this.load.image('battle_bg', bgPath);

    const loadedKeys = new Set<string>();
    for (const unit of this.engine.units) {
      const key = `unit_${unit.definitionId}`;
      if (!loadedKeys.has(key)) {
        loadedKeys.add(key);
        this.load.image(key, unit.sprite);
      }

      const rig = characterRigRegistry.get(unit.definitionId);
      if (rig) {
        for (const bone of rig.bones) {
          const boneKey = SkeletalRig.textureKey(rig.id, bone.id);
          if (!loadedKeys.has(boneKey) && !this.textures.exists(boneKey)) {
            loadedKeys.add(boneKey);
            this.load.image(boneKey, assetUrl(bone.texturePath));
          }
        }
      }
    }
  }

  create() {
    const { width, height } = this.scale;
    this.vfx = new CombatVfxSystem(this);

    // 2.5D Painted Battlefield Background covering the vertical arena with gentle parallax drift
    this.bgImage = this.add.image(width / 2, height / 2, 'battle_bg');
    const coverScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
    this.bgImage.setScale(coverScale * 1.04);
    this.bgImage.setDepth(0);

    // Subtle living camera-breath / parallax sway on background
    this.tweens.add({
      targets: this.bgImage,
      x: { from: width / 2 - 10, to: width / 2 + 10 },
      duration: 6200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Subtle ground perspective shadow gradient to anchor units on the battlefield floor
    const floorShade = this.add.rectangle(width / 2, height * 0.78, width, height * 0.48, 0x050812, 0.16);
    floorShade.setDepth(1);

    // Ambient elemental particles floating across the battlefield
    const stage = STAGE_MAP[this.bridge.config.stageId];
    const moteColor =
      stage?.chapterId === 2 ? '#a78bfa' : stage?.chapterId === 3 ? '#f5d88e' : '#6ee7b7';
    this.vfx.spawnAmbientMotes(width, height, moteColor);

    // Spawn ALL 5 allies & ALL enemies cleanly inside the visible 540x620 viewport!
    for (const unit of this.engine.units) {
      const slotPos =
        unit.team === 'ally'
          ? ALLY_SLOTS[unit.slotIndex % ALLY_SLOTS.length]
          : ENEMY_SLOTS[unit.slotIndex % ENEMY_SLOTS.length];

      const spriteObj = new CombatUnitSprite(
        this,
        unit,
        slotPos.x,
        slotPos.y,
        `unit_${unit.definitionId}`,
        (tappedUnit) => this.handleUnitTap(tappedUnit)
      );
      spriteObj.syncState(unit, false);
      this.unitSprites.set(unit.uid, spriteObj);
    }

    this.emitHud();
  }

  private handleUnitTap(unit: CombatUnit) {
    if (this.paused || this.engine.finished) return;
    const sprite = this.unitSprites.get(unit.uid);
    if (!sprite) return;

    if (unit.team === 'enemy') {
      // Interactive Focus Target!
      this.engine.setFocusedEnemy(unit.uid);
      AudioService.playClick();
      this.vfx.spawnMagicCircle(sprite.homeX, sprite.homeY, '#fbbf24', 52);
      this.vfx.spawnFloatingText(sprite.homeX, sprite.homeY - 12, 'ALVO MARCADO!', '#fde047', false);
      this.emitHud();
    } else {
      // Tap Ally: fire Ultimate if ready, or interactive morale cheer!
      if (unit.energy >= unit.maxEnergy && unit.stunTimer <= 0) {
        this.manualTriggerUltimate(unit.uid);
      } else {
        AudioService.playClick();
        sprite.playTapCheer();
        this.vfx.spawnImpactBurst(sprite.homeX, sprite.homeY - 56, unit.accentColor, 10);
      }
    }
  }

  setBattleSpeed(speed: 1 | 2 | 4) {
    this.speedMultiplier = speed;
  }

  setAutoUltimate(auto: boolean) {
    if (this.engine) {
      this.engine.autoUltimate = auto;
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
  }

  manualTriggerUltimate(uid: string) {
    if (!this.engine || this.paused || this.engine.finished) return;
    const events = this.engine.triggerUltimate(uid);
    this.processEvents(events);
    this.emitHud();
  }

  triggerGuardianPulse() {
    if (!this.engine || this.paused || this.engine.finished) return;
    const events = this.engine.triggerGuardianPulse();
    if (events.length === 0) return;
    AudioService.playVictory();
    this.processEvents(events);
    this.emitHud();
  }

  update(_time: number, deltaMs: number) {
    if (!this.engine || this.paused || this.engine.finished) return;

    const dtSec = Math.min(0.1, (deltaMs / 1000) * this.speedMultiplier);
    const events = this.engine.step(dtSec);
    this.processEvents(events);

    for (const unit of this.engine.units) {
      const sp = this.unitSprites.get(unit.uid);
      sp?.updateRig(dtSec);
      sp?.syncState(unit, this.engine.focusedEnemyUid === unit.uid);
    }

    this.hudSyncAccumulator += deltaMs;
    if (this.hudSyncAccumulator >= 90 || this.engine.finished) {
      this.hudSyncAccumulator = 0;
      this.emitHud();
    }

    if (this.engine.finished && !this.completionDispatched) {
      this.completionDispatched = true;
      if (this.engine.victory) {
        for (const unit of this.engine.units) {
          if (unit.team === 'ally' && unit.alive) {
            const sp = this.unitSprites.get(unit.uid);
            sp?.playVictory();
            if (sp) this.vfx.spawnImpactBurst(sp.homeX, sp.homeY - 64, '#f5d88e', 14);
          }
        }
      }
      this.time.delayedCall(1050, () => {
        this.bridge.onBattleComplete(this.engine.getSummary());
      });
    }
  }

  private processEvents(events: CombatVisualEvent[]) {
    for (const ev of events) {
      switch (ev.type) {
        case 'basic_attack': {
          const actor = this.unitSprites.get(ev.actorUid);
          const target = this.unitSprites.get(ev.targetUid);
          if (!actor || !target) break;

          if (ev.isRanged) {
            actor.playCastAnimation(false, ev.color);
            const isArrow = actor.definitionId === 'sylvara';
            this.vfx.spawnProjectile(
              actor.homeX,
              actor.homeY,
              target.homeX,
              target.homeY,
              ev.color,
              isArrow
            );
          } else {
            const isAssassin = actor.definitionId === 'nyxen';
            actor.playMeleeAttack(target.homeX, target.homeY, ev.color, isAssassin);
            this.time.delayedCall(165, () => {
              if (isAssassin) {
                this.vfx.spawnCrossSlash(target.homeX, target.homeY, ev.color);
              } else {
                this.vfx.spawnSlashArc(
                  target.homeX,
                  target.homeY,
                  ev.color,
                  actor.team === 'enemy',
                  ev.isCrit
                );
                this.vfx.spawnImpactBurst(target.homeX, target.homeY - 48, ev.color, 14);
              }
            });
          }
          AudioService.playHit();
          break;
        }

        case 'skill_cast': {
          const actorSprite = this.unitSprites.get(ev.actorUid);
          const actorUnit = this.engine.units.find((u) => u.uid === ev.actorUid);
          if (!actorSprite || !actorUnit) break;

          // Assassins teleport onto target even during skills!
          if (actorUnit.definitionId === 'nyxen' && ev.targetUids.length > 0) {
            const primary = this.unitSprites.get(ev.targetUids[0]);
            if (primary) {
              actorSprite.playMeleeAttack(primary.homeX, primary.homeY, ev.skill.vfxColor, true);
            }
          } else {
            actorSprite.playCastAnimation(ev.isUltimate, ev.skill.vfxColor);
          }

          const targetCoords = ev.targetUids
            .map((uid) => this.unitSprites.get(uid))
            .filter(Boolean)
            .map((s) => ({ x: s!.homeX, y: s!.homeY }));

          this.vfx.spawnSkillVfx(
            ev.skill,
            actorSprite.homeX,
            actorSprite.homeY,
            targetCoords,
            ev.isUltimate
          );

          if (ev.isUltimate) {
            AudioService.playUltimate();
            this.bridge.onUltimateBanner({
              heroName: actorUnit.name,
              skillName: ev.skill.name,
              portrait: actorUnit.portrait,
              accentColor: actorUnit.accentColor,
            });
          } else if (ev.skill.healMultiplier) {
            AudioService.playHeal();
          }
          break;
        }

        case 'guardian_pulse': {
          this.vfx.spawnGuardianPulseWave(this.scale.width, this.scale.height);
          for (const aid of ev.allyUids) {
            const sp = this.unitSprites.get(aid);
            if (sp) {
              sp.playTapCheer();
              this.vfx.spawnHealColumn(sp.homeX, sp.homeY);
            }
          }
          for (const eid of ev.enemyUids) {
            const sp = this.unitSprites.get(eid);
            if (sp) this.vfx.spawnImpactBurst(sp.homeX, sp.homeY - 48, '#f5d88e', 20);
          }
          this.bridge.onUltimateBanner({
            heroName: 'Guardião de Elyndra',
            skillName: 'Pulso da Alvorada Astral',
            portrait: assetUrl('assets/characters/auren/portrait.png'),
            accentColor: '#f5d88e',
          });
          break;
        }

        case 'damage': {
          const target = this.unitSprites.get(ev.targetUid);
          if (!target) break;
          target.playHitReaction(ev.isCrit);
          const label = ev.isCrit ? `CRÍT! -${ev.amount}` : `-${ev.amount}`;
          this.vfx.spawnFloatingText(
            target.homeX,
            target.homeY,
            label,
            ev.isCrit ? '#fbbf24' : '#ffe4e6',
            ev.isCrit
          );
          break;
        }

        case 'heal': {
          const target = this.unitSprites.get(ev.targetUid);
          if (!target) break;
          this.vfx.spawnFloatingText(target.homeX, target.homeY, `+${ev.amount}`, '#4ade80', false);
          break;
        }

        case 'shield': {
          const target = this.unitSprites.get(ev.targetUid);
          if (!target) break;
          this.vfx.spawnFloatingText(target.homeX, target.homeY - 12, 'ESCUDO', '#f5d88e', false);
          break;
        }

        case 'stun': {
          const target = this.unitSprites.get(ev.targetUid);
          if (!target) break;
          this.vfx.spawnFloatingText(target.homeX, target.homeY - 22, 'ATORDOADO!', '#fde047', false);
          break;
        }

        case 'death': {
          const target = this.unitSprites.get(ev.targetUid);
          if (target) {
            this.vfx.spawnImpactBurst(target.homeX, target.homeY - 46, '#94a3b8', 18);
            target.playDeath();
          }
          break;
        }
      }
    }
  }

  private emitHud() {
    const snaps = this.engine.getSnapshots();
    const focused = this.engine.focusedEnemyUid
      ? this.engine.units.find((u) => u.uid === this.engine.focusedEnemyUid)?.name ?? null
      : null;

    this.bridge.onHudUpdate({
      allies: snaps.allies,
      enemies: snaps.enemies,
      remainingSec: Math.max(0, Math.ceil(this.engine.maxDurationSec - this.engine.elapsedSec)),
      guardianCharge: Math.floor(this.engine.guardianCharge),
      focusedEnemyName: focused,
    });
  }
}
