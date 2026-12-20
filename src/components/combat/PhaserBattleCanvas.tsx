import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import Phaser from 'phaser';
import { BattleScene, type BattleSceneBridge } from '@/game/scenes/BattleScene';

export interface PhaserBattleHandle {
  setSpeed: (speed: 1 | 2 | 4) => void;
  setAutoUltimate: (auto: boolean) => void;
  setPaused: (paused: boolean) => void;
  triggerUltimate: (uid: string) => void;
  triggerGuardianPulse: () => void;
}

export const PhaserBattleCanvas = forwardRef<
  PhaserBattleHandle,
  { bridge: BattleSceneBridge; battleKey: string }
>(function PhaserBattleCanvas({ bridge, battleKey }, ref) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<BattleScene | null>(null);
  const bridgeRef = useRef(bridge);
  bridgeRef.current = bridge;

  useImperativeHandle(ref, () => ({
    setSpeed: (speed) => sceneRef.current?.setBattleSpeed(speed),
    setAutoUltimate: (auto) => sceneRef.current?.setAutoUltimate(auto),
    setPaused: (paused) => sceneRef.current?.setPaused(paused),
    triggerUltimate: (uid) => sceneRef.current?.manualTriggerUltimate(uid),
    triggerGuardianPulse: () => sceneRef.current?.triggerGuardianPulse(),
  }));

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    const battleScene = new BattleScene();
    sceneRef.current = battleScene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 540,
      height: 620,
      backgroundColor: '#070b14',
      transparent: false,
      antialias: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [battleScene],
    });

    game.scene.start('BattleScene', { bridge: bridgeRef.current });

    return () => {
      sceneRef.current = null;
      game.destroy(true);
    };
  }, [battleKey]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: '#070b14',
      }}
    />
  );
});
