import Phaser from 'phaser';
import {
  AnimationStateMachine,
  AnimationVfxController,
  characterRigRegistry,
  SkeletalRig,
  type AnimationStateId,
  type CharacterRigConfig,
} from '@/game/animation';
import { assetUrl } from '@/utils/assets';

export type PatrolPhase = 'march_right' | 'skirmish' | 'loot_fly' | 'march_left';

export interface CampaignPatrolInitData {
  heroIds: string[];
  initialPhase: PatrolPhase;
  onReady?: (bridge: CampaignPatrolBridge) => void;
}

export interface CampaignPatrolBridge {
  setPhase: (phase: PatrolPhase) => void;
}

interface PatrolActor {
  heroId: string;
  slotIndex: number;
  rigConfig: CharacterRigConfig;
  rig: SkeletalRig;
  sm: AnimationStateMachine;
  vfx: AnimationVfxController;
  baseX: number;
  baseY: number;
  currentX: number;
  targetX: number;
  skirmishTimer: number;
  skirmishStep: number;
  phaseDelay: number;
}

// 5-hero staggered formation coordinates inside 440x176 transparent patrol clearing
// Leaves clean room on the right for the roaming enemy (x=318) and the corner AFK chest (x=380..440)
const FORMATION_OFFSETS: { x: number; y: number; scale: number; depth: number }[] = [
  { x: 184, y: 158, scale: 0.36, depth: 36 }, // Slot 0: Front Lead
  { x: 150, y: 146, scale: 0.34, depth: 30 }, // Slot 1: Front Support
  { x: 112, y: 156, scale: 0.34, depth: 34 }, // Slot 2: Mid
  { x: 78, y: 144, scale: 0.32, depth: 26 },  // Slot 3: Back Top
  { x: 48, y: 154, scale: 0.32, depth: 32 },  // Slot 4: Back Anchor
];

/**
 * Picks archetype-authentic combat actions so every class fights differently
 * during the Campaign Patrol skirmish (no cloned synced jumps!).
 */
export function getPatrolSkirmishSequence(archetype: CharacterRigConfig['archetype']): AnimationStateId[] {
  switch (archetype) {
    case 'guardian':
      return ['block', 'attack1', 'skill'];
    case 'warrior':
      return ['attack1', 'heavy_attack', 'attack2'];
    case 'rogue':
      return ['dodge', 'attack1', 'skill'];
    case 'ranger':
      return ['attack1', 'attack2', 'skill'];
    case 'mage':
    case 'healer':
    case 'summoner':
    case 'oracle':
      return ['cast', 'attack1', 'skill'];
    default:
      return ['attack1', 'attack2'];
  }
}

const LOOT_REACTIONS: AnimationStateId[] = ['victory', 'inspection', 'taunt', 'interaction', 'idle'];

/**
 * Single-instance transparent Phaser 3 scene rendering ALL 5 formation heroes
 * as live 14-bone IK / Frame-by-Frame Hybrid rigs + animated patrolling enemy.
 */
export class CampaignPatrolScene extends Phaser.Scene {
  private heroIds: string[] = [];
  private currentPhase: PatrolPhase = 'march_right';
  private onReady?: (bridge: CampaignPatrolBridge) => void;

  private actors: PatrolActor[] = [];
  private enemyContainer?: Phaser.GameObjects.Container;
  private enemySprite?: Phaser.GameObjects.Image;
  private enemyShadow?: Phaser.GameObjects.Ellipse;
  private enemyHpTimer = 0;
  private enemyX = 330;
  private enemyBaseY = 152;
  private enemyAlive = false;

  constructor() {
    super({ key: 'CampaignPatrolScene' });
  }

  public init(data?: CampaignPatrolInitData): void {
    this.heroIds = (data?.heroIds ?? ['auren', 'nyxen', 'theryn', 'sylvara', 'maelis']).slice(0, 5);
    this.currentPhase = data?.initialPhase ?? 'march_right';
    this.onReady = data?.onReady;
  }

  public preload(): void {
    // Load ONLY the 5 heroes currently in save.formation (smart on-demand loading!)
    for (const id of this.heroIds) {
      const rig = characterRigRegistry.get(id);
      if (rig) {
        SkeletalRig.preloadRigAssets(this, rig);
      }
    }

    if (!this.textures.exists('patrol_thorn_stalker')) {
      this.load.image('patrol_thorn_stalker', assetUrl('assets/enemies/thorn_stalker.png'));
    }
  }

  public create(): void {
    this.actors = [];

    this.heroIds.forEach((heroId, idx) => {
      const rigConfig = characterRigRegistry.get(heroId);
      if (!rigConfig) return;

      const slot = FORMATION_OFFSETS[idx % FORMATION_OFFSETS.length];
      const rig = new SkeletalRig(this, rigConfig, slot.x, slot.y, slot.scale, slot.depth);
      const vfx = new AnimationVfxController(
        this,
        slot.depth,
        rigConfig.primaryColor,
        rigConfig.magicColor
      );
      const sm = new AnimationStateMachine(rigConfig, 'walk');
      // Stagger initial animation timeline slightly so 5 heroes never step in robotic unison
      sm.update(idx * 0.14);

      this.actors.push({
        heroId,
        slotIndex: idx,
        rigConfig,
        rig,
        sm,
        vfx,
        baseX: slot.x,
        baseY: slot.y,
        currentX: slot.x - 16,
        targetX: slot.x + 22,
        skirmishTimer: 0,
        skirmishStep: 0,
        phaseDelay: idx * 0.11,
      });
    });

    // Roaming Patrol Monster (animated container with shadow, breathing, lunge & hit recoil!)
    this.enemyShadow = this.add.ellipse(this.enemyX, this.enemyBaseY + 2, 56, 13, 0x05070e, 0.5).setDepth(24);
    this.enemyContainer = this.add.container(this.enemyX, this.enemyBaseY).setDepth(35);
    if (this.textures.exists('patrol_thorn_stalker')) {
      this.enemySprite = this.add.image(0, 2, 'patrol_thorn_stalker').setOrigin(0.5, 0.94);
      const scale = 86 / Math.max(1, this.enemySprite.height);
      this.enemySprite.setScale(scale);
      this.enemyContainer.add(this.enemySprite);
    }
    this.enemyContainer.setVisible(false);
    this.enemyShadow.setVisible(false);

    this.applyPhase(this.currentPhase);

    this.onReady?.({
      setPhase: (phase) => this.applyPhase(phase),
    });
  }

  private applyPhase(phase: PatrolPhase): void {
    this.currentPhase = phase;

    for (const actor of this.actors) {
      actor.vfx.clearTrails();
      actor.skirmishStep = 0;
      actor.skirmishTimer = actor.phaseDelay;

      if (phase === 'march_right') {
        actor.rig.setFacing(1);
        actor.targetX = actor.baseX + 26;
        const moveState: AnimationStateId =
          actor.rigConfig.archetype === 'rogue' || actor.rigConfig.archetype === 'ranger'
            ? 'run'
            : 'walk';
        actor.sm.play(moveState, { force: true });
      } else if (phase === 'march_left') {
        // Trigger clean turn pivot before running/walking left
        actor.targetX = actor.baseX - 24;
        actor.sm.play('turn', { force: true, restart: true });
        this.time.delayedCall(180 + actor.slotIndex * 35, () => {
          if (this.currentPhase !== 'march_left') return;
          actor.rig.setFacing(-1);
          const moveState: AnimationStateId =
            actor.rigConfig.archetype === 'rogue' ? 'run' : 'walk';
          actor.sm.play(moveState, { force: true });
        });
      } else if (phase === 'skirmish') {
        actor.rig.setFacing(1);
        const isMelee =
          actor.rigConfig.archetype === 'guardian' ||
          actor.rigConfig.archetype === 'warrior' ||
          actor.rigConfig.archetype === 'rogue';
        // Frontline/melee heroes advance toward the monster; rangers/mages hold or step slightly back!
        actor.targetX = isMelee ? actor.baseX + 44 : actor.baseX + 10;
        actor.sm.play('run', { force: true });
      } else if (phase === 'loot_fly') {
        actor.rig.setFacing(1);
        actor.targetX = actor.baseX + 14;
        // Distinct per-hero post-battle reaction (no cloned 5-hero sync!)
        const reaction = LOOT_REACTIONS[actor.slotIndex % LOOT_REACTIONS.length];
        actor.sm.play(reaction, { force: true, restart: true });
      }
    }

    // Update roaming enemy encounter state
    if (phase === 'skirmish') {
      this.spawnPatrolEnemy();
    } else if (phase === 'loot_fly' && this.enemyAlive) {
      this.defeatPatrolEnemy();
    } else if (phase === 'march_right' || phase === 'march_left') {
      this.enemyAlive = false;
      this.enemyContainer?.setVisible(false);
      this.enemyShadow?.setVisible(false);
    }
  }

  private spawnPatrolEnemy(): void {
    if (!this.enemyContainer || !this.enemySprite || !this.enemyShadow) return;
    this.enemyAlive = true;
    this.enemyHpTimer = 0;
    this.enemyX = 342;
    this.enemyContainer.setPosition(388, this.enemyBaseY).setAlpha(0).setScale(0.75).setVisible(true);
    this.enemyShadow.setPosition(388, this.enemyBaseY + 2).setAlpha(0).setVisible(true);

    this.tweens.add({
      targets: this.enemyContainer,
      x: 312,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 320,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: this.enemyShadow,
      x: 312,
      alpha: 0.52,
      duration: 320,
      ease: 'Quad.easeOut',
    });
  }

  private pulseEnemyHit(): void {
    if (!this.enemyAlive || !this.enemyContainer || !this.enemySprite) return;
    this.enemySprite.setTintFill(0xff99a8);
    this.time.delayedCall(95, () => {
      if (this.enemySprite?.active) this.enemySprite.clearTint();
    });
    this.tweens.add({
      targets: this.enemyContainer,
      x: 324,
      angle: 10,
      scaleX: 1.08,
      scaleY: 0.9,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private defeatPatrolEnemy(): void {
    this.enemyAlive = false;
    if (!this.enemyContainer || !this.enemyShadow) return;
    this.tweens.add({
      targets: this.enemyContainer,
      x: 348,
      y: this.enemyBaseY - 12,
      angle: 32,
      alpha: 0,
      scaleX: 0.65,
      scaleY: 0.65,
      duration: 360,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.enemyContainer?.setVisible(false).setAngle(0).setY(this.enemyBaseY);
        this.enemyShadow?.setVisible(false);
      },
    });
  }

  public update(time: number, deltaMs: number): void {
    const dtSec = Math.min(0.05, deltaMs / 1000);
    const tSec = time * 0.001;

    for (const actor of this.actors) {
      // Smooth grounded horizontal displacement matched to walk/run animation speed
      const dx = actor.targetX - actor.currentX;
      const maxSpeed = this.currentPhase === 'skirmish' ? 135 : 32;
      let vx = 0;
      if (Math.abs(dx) > 1.2) {
        vx = Phaser.Math.Clamp(dx * 3.2, -maxSpeed, maxSpeed);
        actor.currentX += vx * dtSec;
      }

      // Trigger staggered archetype combat skills during skirmish
      if (this.currentPhase === 'skirmish') {
        actor.skirmishTimer -= dtSec;
        if (actor.skirmishTimer <= 0) {
          const seq = getPatrolSkirmishSequence(actor.rigConfig.archetype);
          const nextClip = seq[actor.skirmishStep % seq.length];
          actor.skirmishStep += 1;
          actor.skirmishTimer = 0.68 + actor.slotIndex * 0.09;
          actor.sm.play(nextClip, { force: true, restart: true });
        }
      }

      const { pose, events } = actor.sm.update(dtSec);
      actor.rig.setPosition(actor.currentX, actor.baseY);
      actor.rig.applyPose(pose, dtSec, vx, 0, actor.sm.getState(), actor.sm.getPlaybackSpeed());
      actor.rig.setGroundShadow(actor.baseY, Math.max(0, -pose.root.y));

      for (const ev of events) {
        if (ev.type === 'turn_flip') {
          actor.rig.setFacing(this.currentPhase === 'march_left' ? -1 : 1);
        } else {
          actor.vfx.handleEvent(ev, actor.rig);
          if (ev.type === 'impact' || ev.type === 'heavy_slam' || ev.type === 'skill_burst') {
            this.pulseEnemyHit();
          }
        }
      }
      actor.vfx.update(dtSec, actor.rig);
    }

    // Living breathing + counter-lunge animation on the patrol enemy during skirmish
    if (this.enemyAlive && this.enemySprite && this.enemyContainer) {
      this.enemyHpTimer += dtSec;
      const breath = Math.sin(tSec * 5.2);
      const baseS = 86 / Math.max(1, this.enemySprite.height);
      this.enemySprite.setScale(baseS * (1 - breath * 0.03), baseS * (1 + breath * 0.035));
      if (this.enemyHpTimer > 0.72) {
        this.enemyHpTimer = 0;
        this.tweens.add({
          targets: this.enemyContainer,
          x: 288,
          angle: -9,
          duration: 130,
          yoyo: true,
          ease: 'Back.easeOut',
        });
      }
    }
  }

  public shutdown(): void {
    for (const actor of this.actors) {
      actor.rig.destroy();
      actor.vfx.destroy();
    }
    this.actors = [];
  }
}
