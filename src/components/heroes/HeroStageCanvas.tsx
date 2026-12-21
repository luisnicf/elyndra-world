import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import {
  AnimationStateMachine,
  AnimationVfxController,
  SkeletalRig,
  type AnimationStateId,
  type CharacterRigConfig,
} from '@/game/animation';
import { assetUrl } from '@/utils/assets';

interface HeroStageSceneData {
  rigConfig: CharacterRigConfig;
  onReady: (triggerDemo: (state: AnimationStateId) => void) => void;
}

class EmbeddedHeroStageScene extends Phaser.Scene {
  private rigConfig!: CharacterRigConfig;
  private onReady?: (triggerDemo: (state: AnimationStateId) => void) => void;
  private rig?: SkeletalRig;
  private sm?: AnimationStateMachine;
  private vfx?: AnimationVfxController;
  private motes: { arc: Phaser.GameObjects.Arc; bx: number; by: number; spd: number; ph: number }[] = [];

  private readonly stageW = 340;
  private readonly groundY = 308;

  constructor() {
    super({ key: 'EmbeddedHeroStageScene' });
  }

  public init(data: HeroStageSceneData): void {
    this.rigConfig = data.rigConfig;
    this.onReady = data.onReady;
  }

  public preload(): void {
    for (const bone of this.rigConfig.bones) {
      const key = SkeletalRig.textureKey(this.rigConfig.id, bone.id);
      if (!this.textures.exists(key)) {
        this.load.image(key, assetUrl(bone.texturePath));
      }
    }
  }

  public create(): void {
    const magicNum = Number.parseInt(this.rigConfig.magicColor.replace('#', ''), 16) || 0x9b6bff;
    const primaryNum = Number.parseInt(this.rigConfig.primaryColor.replace('#', ''), 16) || 0xf1d28a;

    // Grounded arcane dais pedestal beneath hero feet
    const dais = this.add.graphics().setDepth(4);
    dais.fillStyle(0x090b10, 0.58);
    dais.fillEllipse(this.stageW / 2, this.groundY + 6, 224, 34);
    dais.lineStyle(1.6, 0xc9a45c, 0.55);
    dais.strokeEllipse(this.stageW / 2, this.groundY + 6, 224, 34);
    dais.lineStyle(1.2, magicNum, 0.52);
    dais.strokeEllipse(this.stageW / 2, this.groundY + 6, 162, 22);

    // Subtle rising ambient particles matching hero's magic color
    this.motes = [];
    for (let i = 0; i < 14; i++) {
      const bx = 42 + Math.random() * (this.stageW - 84);
      const by = 46 + Math.random() * (this.groundY - 52);
      const arc = this.add
        .circle(bx, by, i % 2 === 0 ? 2.1 : 1.5, i % 3 === 0 ? primaryNum : magicNum, 0.55)
        .setDepth(5);
      this.motes.push({ arc, bx, by, spd: 9 + Math.random() * 14, ph: Math.random() * Math.PI * 2 });
    }

    this.rig = new SkeletalRig(this, this.rigConfig, this.stageW / 2, this.groundY, 0.96, 20);
    this.vfx = new AnimationVfxController(
      this,
      20,
      this.rigConfig.primaryColor,
      this.rigConfig.magicColor
    );
    this.sm = new AnimationStateMachine(this.rigConfig, 'idle');

    this.onReady?.((state: AnimationStateId) => {
      if (!this.sm || !this.vfx) return;
      this.vfx.clearTrails();
      this.sm.play(state, { force: true, restart: true });
    });
  }

  public update(time: number, deltaMs: number): void {
    if (!this.rig || !this.sm || !this.vfx) return;
    const dtSec = Math.min(0.05, deltaMs / 1000);
    const { pose, events } = this.sm.update(dtSec);

    this.rig.applyPose(pose, dtSec, 0, 0);
    this.rig.setGroundShadow(this.groundY, Math.max(0, -pose.root.y));

    for (const ev of events) {
      if (ev.type === 'turn_flip') {
        this.rig.setFacing(this.rig.getFacing() === 1 ? -1 : 1);
      } else {
        this.vfx.handleEvent(ev, this.rig);
      }
    }

    this.vfx.setStunVisual(this.sm.getState() === 'stun');
    this.vfx.update(dtSec, this.rig);

    const t = time * 0.001;
    for (const m of this.motes) {
      m.by -= m.spd * dtSec;
      if (m.by < 26) m.by = this.groundY - 12;
      m.arc.setPosition(m.bx + Math.sin(t * 1.5 + m.ph) * 10, m.by);
      m.arc.setAlpha(0.25 + (Math.sin(t * 2.4 + m.ph) + 1) * 0.26);
    }
  }

  public shutdown(): void {
    this.rig?.destroy();
    this.vfx?.destroy();
    this.rig = undefined;
    this.vfx = undefined;
  }
}

const DEMO_SEQUENCE: AnimationStateId[] = ['interaction', 'attack1', 'skill', 'taunt', 'victory'];

export function HeroStageCanvas({
  rigConfig,
  commandState,
  commandTick = 0,
  onDemoTrigger,
}: {
  rigConfig: CharacterRigConfig;
  commandState?: AnimationStateId | null;
  commandTick?: number;
  onDemoTrigger?: (state: AnimationStateId) => void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<((state: AnimationStateId) => void) | null>(null);
  const demoIdxRef = useRef(0);

  // Allow parent (e.g. clicking a Skill card in HeroDetailScreen) to play a specific state live!
  useEffect(() => {
    if (commandState && commandTick > 0) {
      triggerRef.current?.(commandState);
    }
  }, [commandState, commandTick]);

  // Autonomous living personality gesture every ~9.5s while inspecting
  useEffect(() => {
    const timer = window.setInterval(() => {
      triggerRef.current?.('inspection');
    }, 9500);
    return () => window.clearInterval(timer);
  }, [rigConfig]);

  useEffect(() => {
    const parent = hostRef.current;
    if (!parent) return;

    const scene = new EmbeddedHeroStageScene();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 340,
      height: 340,
      transparent: true,
      antialias: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });

    game.scene.start('EmbeddedHeroStageScene', {
      rigConfig,
      onReady: (fn: (state: AnimationStateId) => void) => {
        triggerRef.current = fn;
      },
    });

    return () => {
      triggerRef.current = null;
      game.destroy(true);
    };
  }, [rigConfig]);

  const handleTap = () => {
    const nextState = DEMO_SEQUENCE[demoIdxRef.current % DEMO_SEQUENCE.length];
    demoIdxRef.current += 1;
    triggerRef.current?.(nextState);
    onDemoTrigger?.(nextState);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Interagir com ${rigConfig.name}`}
      onClick={handleTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleTap();
      }}
      style={{
        width: '100%',
        height: '100%',
        cursor: 'pointer',
        touchAction: 'manipulation',
      }}
    >
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
