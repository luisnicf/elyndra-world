import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import {
  CampaignPatrolScene,
  type CampaignPatrolBridge,
  type PatrolPhase,
} from '@/game/scenes/CampaignPatrolScene';

/**
 * Single-canvas transparent Phaser 3 patrol stage mounted inside CampaignScreen.
 * Automatically updates whenever the player changes their 5-hero formation.
 */
export function CampaignPatrolStage({
  heroIds,
  phase,
}: {
  heroIds: string[];
  phase: PatrolPhase;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const bridgeRef = useRef<CampaignPatrolBridge | null>(null);
  const phaseRef = useRef<PatrolPhase>(phase);
  phaseRef.current = phase;

  const formationKey = heroIds.join(',');

  useEffect(() => {
    const parent = hostRef.current;
    if (!parent) return;

    const scene = new CampaignPatrolScene();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 440,
      height: 176,
      transparent: true,
      antialias: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });

    game.scene.start('CampaignPatrolScene', {
      heroIds,
      initialPhase: phaseRef.current,
      onReady: (bridge: CampaignPatrolBridge) => {
        bridgeRef.current = bridge;
        bridge.setPhase(phaseRef.current);
      },
    });

    return () => {
      bridgeRef.current = null;
      game.destroy(true);
    };
    // Re-create cleanly only when formation composition actually changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formationKey]);

  useEffect(() => {
    bridgeRef.current?.setPhase(phase);
  }, [phase]);

  return (
    <div
      ref={hostRef}
      aria-label="Patrulha animada dos heróis"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 6,
      }}
    />
  );
}
