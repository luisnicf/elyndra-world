import Phaser from 'phaser';
import {
  AnimationStateMachine,
  AnimationVfxController,
  AUREN_RIG_CONFIG,
  SkeletalRig,
  type AnimationEventMarker,
  type AnimationStateId,
  type CharacterRigConfig,
} from '@/game/animation';
import { assetUrl } from '@/utils/assets';

export interface ShowcaseStateSnapshot {
  state: AnimationStateId;
  progress: number;
  facing: 1 | -1;
  fps: number;
  forceLoop: boolean;
  speed: number;
  showBones: boolean;
  useSpriteSheet: boolean;
  lastEvent: string | null;
}

export interface ShowcaseSceneBridge {
  playState: (state: AnimationStateId) => void;
  playCombo: () => void;
  triggerComboHit: () => void;
  resetToIdle: () => void;
  setForceLoop: (loop: boolean) => void;
  setSpeed: (speed: number) => void;
  setShowBones: (show: boolean) => void;
  setUseSpriteSheet: (enabled: boolean) => void;
  flipFacing: () => void;
  setMoveInput: (dir: -1 | 0 | 1, sprint?: boolean) => void;
}

export interface ShowcaseSceneInitData {
  rigConfig?: CharacterRigConfig;
  onReady?: (bridge: ShowcaseSceneBridge) => void;
  onSnapshot?: (snapshot: ShowcaseStateSnapshot) => void;
}

interface AmbientMote {
  gfx: Phaser.GameObjects.Arc;
  baseX: number;
  baseY: number;
  speedY: number;
  driftAmp: number;
  phase: number;
}

export class ShowcaseScene extends Phaser.Scene {
  private rigConfig: CharacterRigConfig = AUREN_RIG_CONFIG;
  private onReady?: (bridge: ShowcaseSceneBridge) => void;
  private onSnapshot?: (snapshot: ShowcaseStateSnapshot) => void;

  private rig?: SkeletalRig;
  private sm?: AnimationStateMachine;
  private vfx?: AnimationVfxController;
  private stageFloorGfx?: Phaser.GameObjects.Graphics;
  private motes: AmbientMote[] = [];

  private readonly stageWidth = 540;
  private readonly stageHeight = 430;
  private readonly groundY = 382;

  // Interactive movement state
  private charX = 270;
  private moveInputDir: -1 | 0 | 1 = 0;
  private touchSprint = false;
  private moveLockedByManualClip = false;
  private dashVelX = 0;
  private floorScrollX = 0;

  private showBones = false;
  private lastEventLabel: string | null = null;
  private snapshotAccum = 0;
  private hitStopTimer = 0;

  // Keyboard bindings
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    j: Phaser.Input.Keyboard.Key;
    k: Phaser.Input.Keyboard.Key;
    l: Phaser.Input.Keyboard.Key;
    u: Phaser.Input.Keyboard.Key;
    i: Phaser.Input.Keyboard.Key;
    t: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
  };

  constructor() {
    super({ key: 'ShowcaseScene' });
  }

  public init(data?: ShowcaseSceneInitData): void {
    this.rigConfig = data?.rigConfig ?? AUREN_RIG_CONFIG;
    this.onReady = data?.onReady;
    this.onSnapshot = data?.onSnapshot;
  }

  public preload(): void {
    if (!this.textures.exists('showcase_bg')) {
      this.load.image(
        'showcase_bg',
        assetUrl('assets/environments/battlefields/emerald_glade_bg.png')
      );
    }

    SkeletalRig.preloadRigAssets(this, this.rigConfig);
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#090B10');

    // 1. Atmospheric 2.5D HD backdrop
    if (this.textures.exists('showcase_bg')) {
      const bg = this.add
        .image(this.stageWidth / 2, this.stageHeight / 2 - 12, 'showcase_bg')
        .setDepth(0);
      const scale = Math.max(
        this.stageWidth / bg.width,
        (this.stageHeight + 24) / bg.height
      );
      bg.setScale(scale);
      bg.setTint(0xdce6f7);
    }

    // Twilight dark-obsidian vignette framing so Auren pops cleanly
    const vignette = this.add.graphics().setDepth(2);
    vignette.fillGradientStyle(0x090b10, 0x090b10, 0x090b10, 0x090b10, 0.56, 0.56, 0.14, 0.14);
    vignette.fillRect(0, 0, this.stageWidth, 145);
    vignette.fillGradientStyle(0x090b10, 0x090b10, 0x090b10, 0x090b10, 0.1, 0.1, 0.84, 0.84);
    vignette.fillRect(0, this.stageHeight - 135, this.stageWidth, 135);

    // 2. Grounded runic arena dais & perspective floor markers
    this.stageFloorGfx = this.add.graphics().setDepth(5);
    this.drawArenaFloor();

    // 3. Ambient golden & arcane-blue drifting motes
    this.motes = [];
    for (let i = 0; i < 18; i++) {
      const isBlue = i % 3 === 0;
      const mx = Math.random() * this.stageWidth;
      const my = 40 + Math.random() * (this.groundY - 50);
      const arc = this.add
        .circle(mx, my, isBlue ? 2.2 : 1.9, isBlue ? 0x4ea8ff : 0xf1d28a, 0.55)
        .setDepth(6);
      this.motes.push({
        gfx: arc,
        baseX: mx,
        baseY: my,
        speedY: 8 + Math.random() * 14,
        driftAmp: 10 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 4. Create Skeletal Rig, State Machine, and VFX Controller
    this.charX = this.stageWidth / 2;
    this.rig = new SkeletalRig(this.scene.scene, this.rigConfig, this.charX, this.groundY, 1.0, 20);
    this.vfx = new AnimationVfxController(
      this,
      20,
      this.rigConfig.primaryColor,
      this.rigConfig.magicColor
    );
    this.sm = new AnimationStateMachine(this.rigConfig, 'idle');

    // Bind keyboard if available
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        j: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J),
        k: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K),
        l: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L),
        u: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.U),
        i: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I),
        t: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T),
        r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      };
    }

    // Expose imperative bridge to React Showcase UI
    const bridge: ShowcaseSceneBridge = {
      playState: (state) => this.playClipFromUi(state),
      playCombo: () => this.playFullCombo(),
      triggerComboHit: () => this.triggerSingleComboStep(),
      resetToIdle: () => this.resetToIdle(),
      setForceLoop: (loop) => {
        if (!this.sm) return;
        this.sm.setForceLoop(loop);
        this.emitSnapshot();
      },
      setSpeed: (speed) => {
        if (!this.sm) return;
        this.sm.setPlaybackSpeed(speed);
        this.emitSnapshot();
      },
      setShowBones: (show) => {
        this.showBones = show;
        this.rig?.setShowBones(show);
        this.emitSnapshot();
      },
      setUseSpriteSheet: (enabled) => {
        this.rig?.setUseSpriteSheet(enabled);
        this.emitSnapshot();
      },
      flipFacing: () => {
        if (!this.sm) return;
        this.moveLockedByManualClip = false;
        this.sm.play('turn', { force: true, restart: true });
        this.emitSnapshot();
      },
      setMoveInput: (dir, sprint = false) => {
        this.moveInputDir = dir;
        this.touchSprint = sprint;
        if (dir !== 0) {
          this.moveLockedByManualClip = false;
        }
      },
    };

    this.onReady?.(bridge);
    this.emitSnapshot();
  }

  private playClipFromUi(state: AnimationStateId): void {
    if (!this.sm || !this.vfx) return;
    this.vfx.clearTrails();
    this.moveLockedByManualClip = state === 'walk' || state === 'run' || state === 'stun' || state === 'death';
    if (state === 'dodge') {
      this.dashVelX = -(this.rig?.getFacing() ?? 1) * 195;
    }
    this.sm.play(state, { force: true, restart: true });
    this.emitSnapshot();
  }

  private playFullCombo(): void {
    if (!this.sm || !this.vfx) return;
    this.vfx.clearTrails();
    this.moveLockedByManualClip = false;
    this.sm.playSequence(['attack1', 'attack2', 'attack3']);
    this.emitSnapshot();
  }

  private triggerSingleComboStep(): void {
    if (!this.sm) return;
    this.moveLockedByManualClip = false;
    this.sm.triggerComboAttack();
    this.emitSnapshot();
  }

  private resetToIdle(): void {
    if (!this.sm || !this.vfx) return;
    this.vfx.clearTrails();
    this.vfx.setStunVisual(false);
    this.moveLockedByManualClip = false;
    this.moveInputDir = 0;
    this.dashVelX = 0;
    this.charX = this.stageWidth / 2;
    this.rig?.setPosition(this.charX, this.groundY);
    this.sm.resetToIdle();
    this.emitSnapshot();
  }

  public update(_time: number, deltaMs: number): void {
    if (!this.rig || !this.sm || !this.vfx) return;
    const rawDt = Math.min(0.05, deltaMs / 1000);
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      this.vfx.update(rawDt * 0.35, this.rig);
      return;
    }
    const dtSec = rawDt;

    // 1. Poll keyboard actions
    this.pollKeyboardActions();

    // 2. Compute movement velocity from keyboard or touch input
    let inputDir: -1 | 0 | 1 = this.moveInputDir;
    let isSprint = this.touchSprint;

    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.a.isDown) inputDir = -1;
      else if (this.cursors.right.isDown || this.keys.d.isDown) inputDir = 1;
      if (this.keys.shift.isDown) isSprint = true;
    }

    const currentState = this.sm.getState();
    const isActionLocked =
      currentState !== 'idle' && currentState !== 'walk' && currentState !== 'run';

    let vx = 0;
    if (inputDir !== 0 && !isActionLocked) {
      this.moveLockedByManualClip = false;
      this.rig.setFacing(inputDir);
      const targetMoveState: AnimationStateId = isSprint ? 'run' : 'walk';
      if (currentState !== targetMoveState) {
        this.sm.play(targetMoveState, { force: true });
      }
      vx = inputDir * (isSprint ? 215 : 112);
    } else if (
      inputDir === 0 &&
      !this.moveLockedByManualClip &&
      (currentState === 'walk' || currentState === 'run')
    ) {
      this.sm.play('idle', { force: true });
    }

    // Apply dash velocity decay during dodge
    if (Math.abs(this.dashVelX) > 4) {
      vx += this.dashVelX;
      this.dashVelX *= Math.pow(0.06, dtSec);
    } else {
      this.dashVelX = 0;
    }

    // Move character horizontally within stage bounds
    if (vx !== 0) {
      this.charX = Phaser.Math.Clamp(this.charX + vx * dtSec, 96, this.stageWidth - 96);
    }

    // Subtle treadmill ground parallax when previewing Walk / Run in place
    if (this.moveLockedByManualClip && (currentState === 'walk' || currentState === 'run')) {
      const treadmillSpd = currentState === 'run' ? 210 : 105;
      this.floorScrollX =
        (this.floorScrollX - this.rig.getFacing() * treadmillSpd * dtSec) % 60;
      this.drawArenaFloor();
    } else if (vx !== 0) {
      this.floorScrollX = (this.floorScrollX - vx * 0.25 * dtSec) % 60;
      this.drawArenaFloor();
    }

    // 3. Advance Animation State Machine and dispatch combat/motion VFX events
    const prevState = this.sm.getState();
    const { pose, events } = this.sm.update(dtSec);

    this.rig.setPosition(this.charX, this.groundY);
    const effectiveVx =
      this.moveLockedByManualClip && (currentState === 'walk' || currentState === 'run')
        ? this.rig.getFacing() * (currentState === 'run' ? 210 : 105)
        : vx;

    this.rig.applyPose(
      pose,
      dtSec,
      effectiveVx,
      0,
      this.sm.getState(),
      this.sm.getPlaybackSpeed()
    );
    this.rig.setGroundShadow(this.groundY, Math.max(0, -pose.root.y));

    for (const evt of events) {
      this.handleClipEvent(evt);
    }

    // Sync Stun visual indicator
    this.vfx.setStunVisual(this.sm.getState() === 'stun');
    this.vfx.update(dtSec, this.rig);

    // 4. Animate background ambient motes
    const tSec = _time * 0.001;
    for (const m of this.motes) {
      m.baseY -= m.speedY * dtSec;
      if (m.baseY < 24) m.baseY = this.groundY - 12;
      m.gfx.setPosition(
        m.baseX + Math.sin(tSec * 1.4 + m.phase) * m.driftAmp,
        m.baseY
      );
      m.gfx.setAlpha(0.28 + (Math.sin(tSec * 2.5 + m.phase) + 1) * 0.25);
    }

    // 5. Emit state telemetry snapshot to React UI
    this.snapshotAccum += dtSec;
    if (this.snapshotAccum >= 0.075 || prevState !== this.sm.getState()) {
      this.snapshotAccum = 0;
      this.emitSnapshot();
    }
  }

  private pollKeyboardActions(): void {
    if (!this.keys || !this.sm) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.space) || Phaser.Input.Keyboard.JustDown(this.keys.w)) {
      this.moveLockedByManualClip = false;
      this.sm.play('jump', { force: true, restart: true });
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.q) || Phaser.Input.Keyboard.JustDown(this.keys.e)) {
      this.playClipFromUi('dodge');
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.j)) {
      this.triggerSingleComboStep();
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.k)) {
      this.playClipFromUi('heavy_attack');
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.l)) {
      this.playClipFromUi('block');
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.u)) {
      this.playClipFromUi('skill');
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.i)) {
      this.playClipFromUi('ultimate');
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.t)) {
      this.playClipFromUi('turn');
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
      this.resetToIdle();
    }
  }

  private handleClipEvent(event: AnimationEventMarker): void {
    if (!this.rig || !this.vfx) return;
    this.lastEventLabel = event.type;

    if (event.type === 'turn_flip') {
      this.rig.setFacing(this.rig.getFacing() === 1 ? -1 : 1);
      return;
    }

    if (event.type === 'impact' || event.type === 'heavy_slam') {
      this.hitStopTimer = event.type === 'heavy_slam' ? 0.065 : 0.038;
    }

    this.vfx.handleEvent(event, this.rig);
  }

  private drawArenaFloor(): void {
    if (!this.stageFloorGfx) return;
    const g = this.stageFloorGfx;
    g.clear();

    // Subtle stone dais platform beneath character feet
    g.fillStyle(0x0b1220, 0.56);
    g.fillEllipse(this.stageWidth / 2, this.groundY + 5, 430, 56);
    g.lineStyle(1.5, 0xc9a45c, 0.45);
    g.strokeEllipse(this.stageWidth / 2, this.groundY + 5, 430, 56);
    g.lineStyle(1, 0x4ea8ff, 0.28);
    g.strokeEllipse(this.stageWidth / 2, this.groundY + 5, 320, 38);

    // Subtle perspective distance markers so walk/run treadmill motion reads clearly
    g.lineStyle(1.5, 0xf1d28a, 0.25);
    for (let x = -60; x <= this.stageWidth + 60; x += 60) {
      const px = x + this.floorScrollX;
      if (px > 76 && px < this.stageWidth - 76) {
        g.lineBetween(px, this.groundY + 12, px - 6, this.groundY + 20);
      }
    }
  }

  private emitSnapshot(): void {
    if (!this.onSnapshot || !this.sm || !this.rig) return;
    this.onSnapshot({
      state: this.sm.getState(),
      progress: this.sm.getProgress(),
      facing: this.rig.getFacing(),
      fps: Math.round(this.game.loop.actualFps || 60),
      forceLoop: this.sm.isForceLoop(),
      speed: this.sm.getPlaybackSpeed(),
      showBones: this.showBones,
      useSpriteSheet: this.rig.isUsingSpriteSheet(),
      lastEvent: this.lastEventLabel,
    });
  }

  public shutdown(): void {
    this.rig?.destroy();
    this.vfx?.destroy();
    this.rig = undefined;
    this.vfx = undefined;
  }
}
