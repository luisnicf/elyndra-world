import React, { useEffect, useMemo, useRef, useState } from 'react';
import Phaser from 'phaser';
import {
  ALL_EXPRESSIVE_STATES,
  AUREN_RIG_CONFIG,
  characterRigRegistry,
  type AnimationCategory,
  type AnimationClip,
  type AnimationStateId,
} from '@/game/animation';
import {
  ShowcaseScene,
  type ShowcaseSceneBridge,
  type ShowcaseStateSnapshot,
} from '@/game/scenes/ShowcaseScene';
import {
  IconBack,
  IconBolt,
  IconChevronRight,
  IconMagic,
  IconPlay,
  IconRetry,
  IconShield,
  IconSword,
  IconSwords,
  IconTarget,
} from '@/components/ui/ElyndraIcons';
import { FantasyButton, OrnatePanel } from '@/components/ui/FantasyPrimitives';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';

type TabFilter = 'all' | AnimationCategory;

const TAB_LABELS: { id: TabFilter; label: string; count: number }[] = [
  { id: 'basic', label: 'Básicas', count: 7 },
  { id: 'combat', label: 'Combate', count: 11 },
  { id: 'special', label: 'Magias', count: 4 },
  { id: 'expression', label: 'Express.', count: 4 },
  { id: 'all', label: 'Todas', count: 26 },
];

export function AnimationShowcaseScreen() {
  const navigate = useGameStore((s) => s.navigate);
  const previousScreen = useGameStore((s) => s.previousScreen);

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const bridgeRef = useRef<ShowcaseSceneBridge | null>(null);

  const [rigId, setRigId] = useState<string>('nyxen');
  const [tab, setTab] = useState<TabFilter>('combat');
  const [sprintMode, setSprintMode] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);

  const allRigs = useMemo(() => characterRigRegistry.listRegistered(), []);
  const activeRig = useMemo(
    () => characterRigRegistry.get(rigId) ?? AUREN_RIG_CONFIG,
    [rigId]
  );

  const [snapshot, setSnapshot] = useState<ShowcaseStateSnapshot>({
    state: 'idle',
    progress: 0,
    facing: 1,
    fps: 60,
    forceLoop: false,
    speed: 1,
    showBones: false,
    useSpriteSheet: true,
    lastEvent: null,
  });

  useEffect(() => {
    const parent = stageHostRef.current;
    if (!parent) return;

    const scene = new ShowcaseScene();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: 540,
      height: 430,
      backgroundColor: '#090B10',
      antialias: true,
      roundPixels: false,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });

    game.scene.start('ShowcaseScene', {
      rigConfig: activeRig,
      onReady: (bridge: ShowcaseSceneBridge) => {
        bridgeRef.current = bridge;
      },
      onSnapshot: (next: ShowcaseStateSnapshot) => {
        setSnapshot(next);
      },
    });

    return () => {
      bridgeRef.current = null;
      game.destroy(true);
    };
  }, [activeRig]);

  const visibleClips = useMemo(() => {
    return ALL_EXPRESSIVE_STATES.map((id) => activeRig.clips[id])
      .filter((clip): clip is AnimationClip => Boolean(clip))
      .filter((clip) => (tab === 'all' ? true : clip.category === tab));
  }, [activeRig, tab]);

  const activeClip = activeRig.clips[snapshot.state] ?? activeRig.clips.idle;
  const roadmap = useMemo(() => characterRigRegistry.getExpansionRoadmap(), []);

  const handlePlayState = (state: AnimationStateId) => {
    AudioService.playClick();
    bridgeRef.current?.playState(state);
  };

  const handlePlayCombo = () => {
    AudioService.playUltimate();
    bridgeRef.current?.playCombo();
  };

  const handleMoveHold = (dir: -1 | 0 | 1) => {
    bridgeRef.current?.setMoveInput(dir, sprintMode);
  };

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.location.hash === '#showcase') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    navigate(previousScreen === 'showcase' ? 'title' : previousScreen || 'title');
  };

  return (
    <div
      className="scroll-fantasy obsidian-surface"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
        padding: '10px 11px 16px',
        background:
          'radial-gradient(circle at 50% 0%, rgba(28, 43, 69, 0.55) 0%, #090B10 62%)',
      }}
    >
      {/* Top Showcase Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <button
            type="button"
            onClick={handleBack}
            aria-label="Voltar"
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid rgba(201,164,92,0.52)',
              background: 'rgba(14, 21, 34, 0.9)',
              color: '#F1D28A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <IconBack size={16} />
          </button>
          <div style={{ minWidth: 0 }}>
            <div
              className="font-display"
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: '#F1D28A',
                letterSpacing: '0.07em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Elyndra World — Showcase de Animações
            </div>
            <div style={{ fontSize: 10.5, color: '#8993A5' }}>
              Herói: <strong style={{ color: '#EDE8DC' }}>{activeRig.name} · {activeRig.title}</strong> · 14-Ossos IK · 26 estados
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          {activeRig.spriteSheet && (
            <button
              type="button"
              onClick={() => bridgeRef.current?.setUseSpriteSheet(!snapshot.useSpriteSheet)}
              style={{
                padding: '5px 8px',
                borderRadius: 7,
                border: snapshot.useSpriteSheet
                  ? '1px solid #9B6BFF'
                  : '1px solid rgba(201,164,92,0.4)',
                background: snapshot.useSpriteSheet
                  ? 'rgba(155, 107, 255, 0.24)'
                  : 'rgba(14, 21, 34, 0.85)',
                color: snapshot.useSpriteSheet ? '#C4B5FD' : '#8993A5',
                fontSize: 9.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {snapshot.useSpriteSheet ? 'Quadros: ON' : '14-Ossos IK'}
            </button>
          )}
          <button
            type="button"
            onClick={() => bridgeRef.current?.setShowBones(!snapshot.showBones)}
            style={{
              padding: '5px 8px',
              borderRadius: 7,
              border: snapshot.showBones
                ? '1px solid #4EA8FF'
                : '1px solid rgba(201,164,92,0.4)',
              background: snapshot.showBones
                ? 'rgba(78, 168, 255, 0.22)'
                : 'rgba(14, 21, 34, 0.85)',
              color: snapshot.showBones ? '#93C5FD' : '#C9A45C',
              fontSize: 10,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
            }}
          >
            <IconTarget size={12} />
            Ossos
          </button>
        </div>
      </div>

      {/* All 8 Living Heroes Switcher Strip */}
      <div
        style={{
          display: 'flex',
          gap: 5,
          overflowX: 'auto',
          paddingBottom: 2,
          flexShrink: 0,
        }}
      >
        {allRigs.map((rig) => {
          const sel = rig.id === activeRig.id;
          return (
            <button
              key={rig.id}
              type="button"
              onClick={() => {
                AudioService.playClick();
                setRigId(rig.id);
              }}
              className="font-display"
              style={{
                padding: '5px 10px',
                borderRadius: 8,
                border: sel
                  ? `1.5px solid ${rig.primaryColor}`
                  : '1px solid rgba(201, 164, 92, 0.28)',
                background: sel
                  ? `${rig.primaryColor}24`
                  : 'rgba(14, 20, 31, 0.86)',
                color: sel ? rig.primaryColor : '#8993A5',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {rig.name}
            </button>
          );
        })}
      </div>

      {/* Enlarged Phaser 3 Interactive Animation Stage */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '540 / 430',
          maxHeight: 336,
          borderRadius: 12,
          overflow: 'hidden',
          border: '1.5px solid #C9A45C',
          background: '#090B10',
          boxShadow:
            '0 14px 36px rgba(0, 0, 0, 0.72), 0 0 22px rgba(78, 168, 255, 0.14), inset 0 1px 0 rgba(241, 210, 138, 0.35)',
          flexShrink: 0,
        }}
      >
        <div
          ref={stageHostRef}
          style={{ width: '100%', height: '100%', touchAction: 'none' }}
        />

        {/* Top-Left Live State & Timeline Telemetry */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            padding: '5px 9px',
            borderRadius: 8,
            background: 'rgba(9, 11, 16, 0.82)',
            border: '1px solid rgba(201, 164, 92, 0.45)',
            backdropFilter: 'blur(4px)',
            pointerEvents: 'none',
            minWidth: 128,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              fontSize: 10.5,
              fontWeight: 700,
              color: '#F1D28A',
              letterSpacing: '0.05em',
            }}
          >
            <span>{activeClip.label.toUpperCase()}</span>
            <span style={{ color: '#4EA8FF', fontSize: 9.5 }}>
              {Math.round(snapshot.progress * 100)}%
            </span>
          </div>
          <div
            style={{
              marginTop: 4,
              height: 4,
              width: '100%',
              borderRadius: 99,
              background: 'rgba(137, 147, 165, 0.25)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.round(snapshot.progress * 100)}%`,
                background: 'linear-gradient(90deg, #C9A45C 0%, #F1D28A 60%, #4EA8FF 100%)',
                transition: 'width 60ms linear',
              }}
            />
          </div>
        </div>

        {/* Top-Right Live Performance & Direction Pill */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            padding: '4px 8px',
            borderRadius: 8,
            background: 'rgba(9, 11, 16, 0.8)',
            border: '1px solid rgba(78, 168, 255, 0.35)',
            pointerEvents: 'none',
            fontSize: 9.5,
            color: '#EDE8DC',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ color: '#2EC492', fontWeight: 700 }}>{snapshot.fps} FPS</span>
          <span style={{ color: '#8993A5' }}>|</span>
          <span>{snapshot.facing === 1 ? 'DIR →' : '← ESQ'}</span>
        </div>

        {/* Bottom-Center Subtle Keyboard Legend */}
        <div
          style={{
            position: 'absolute',
            bottom: 6,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '2px 9px',
            borderRadius: 99,
            background: 'rgba(9, 11, 16, 0.72)',
            border: '1px solid rgba(201, 164, 92, 0.26)',
            fontSize: 9,
            color: '#8993A5',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          A/D Mover · Shift Correr · Espaço Pular · Q Esquivar · J/K/L Combate · U/I Magias
        </div>
      </div>

      {/* Interactive Touch / Action Pad (Mobile & Desktop) */}
      <OrnatePanel style={{ padding: '8px 9px', display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          {/* Directional Hold Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <TouchHoldButton
              label="Esquerda"
              onHoldStart={() => handleMoveHold(-1)}
              onHoldEnd={() => handleMoveHold(0)}
            >
              <IconBack size={15} />
            </TouchHoldButton>
            <TouchHoldButton
              label="Direita"
              onHoldStart={() => handleMoveHold(1)}
              onHoldEnd={() => handleMoveHold(0)}
            >
              <IconChevronRight size={15} />
            </TouchHoldButton>
            <button
              type="button"
              onClick={() => setSprintMode((v) => !v)}
              style={{
                height: 34,
                padding: '0 9px',
                borderRadius: 8,
                border: sprintMode
                  ? '1px solid #F1D28A'
                  : '1px solid rgba(201,164,92,0.35)',
                background: sprintMode
                  ? 'rgba(201, 164, 92, 0.24)'
                  : 'rgba(17, 28, 44, 0.85)',
                color: sprintMode ? '#F1D28A' : '#8993A5',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <IconBolt size={12} />
              Correr
            </button>
          </div>

          {/* Direct Action Triggers */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <QuickActionChip label="Pular" onClick={() => handlePlayState('jump')} />
            <QuickActionChip label="Esquiva" onClick={() => handlePlayState('dodge')} />
            <QuickActionChip
              label="Combo 3x"
              accent="gold"
              icon={<IconSwords size={12} />}
              onClick={handlePlayCombo}
            />
            <QuickActionChip
              label="Suprema"
              accent="blue"
              icon={<IconMagic size={12} />}
              onClick={() => handlePlayState('ultimate')}
            />
          </div>
        </div>

        {/* Playback Controls: Loop, Idle, Turn, Speed */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            paddingTop: 6,
            borderTop: '1px solid rgba(201, 164, 92, 0.18)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <button
              type="button"
              onClick={() => bridgeRef.current?.setForceLoop(!snapshot.forceLoop)}
              style={{
                padding: '5px 9px',
                borderRadius: 7,
                border: snapshot.forceLoop
                  ? '1px solid #2EC492'
                  : '1px solid rgba(201,164,92,0.38)',
                background: snapshot.forceLoop
                  ? 'rgba(46, 196, 146, 0.2)'
                  : 'rgba(14, 20, 31, 0.88)',
                color: snapshot.forceLoop ? '#6EE7B7' : '#EDE8DC',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <IconRetry size={12} />
              Repetir: {snapshot.forceLoop ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                bridgeRef.current?.resetToIdle();
              }}
              style={{
                padding: '5px 9px',
                borderRadius: 7,
                border: '1px solid rgba(201,164,92,0.38)',
                background: 'rgba(14, 20, 31, 0.88)',
                color: '#F1D28A',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Voltar ao Idle
            </button>

            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                bridgeRef.current?.flipFacing();
              }}
              style={{
                padding: '5px 8px',
                borderRadius: 7,
                border: '1px solid rgba(78,168,255,0.35)',
                background: 'rgba(17, 28, 44, 0.82)',
                color: '#93C5FD',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Virar
            </button>
          </div>

          {/* Speed Selector (includes 0.25x Ultra Slow-Mo inspection!) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            {[0.25, 0.5, 1, 1.5].map((spd) => {
              const active = Math.abs(snapshot.speed - spd) < 0.05;
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => bridgeRef.current?.setSpeed(spd)}
                  style={{
                    padding: '4px 7px',
                    borderRadius: 6,
                    border: active
                      ? '1px solid #F1D28A'
                      : '1px solid rgba(137,147,165,0.28)',
                    background: active ? 'rgba(201,164,92,0.25)' : 'rgba(9,11,16,0.75)',
                    color: active ? '#F1D28A' : '#8993A5',
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {spd}x
                </button>
              );
            })}
          </div>
        </div>
      </OrnatePanel>

      {/* 18-State Animation Selector */}
      <OrnatePanel ornate style={{ padding: '9px 10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Category Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
          {TAB_LABELS.map((item) => {
            const selected = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="font-display"
                style={{
                  padding: '6px 4px',
                  borderRadius: 7,
                  border: selected
                    ? '1px solid #F1D28A'
                    : '1px solid rgba(201,164,92,0.28)',
                  background: selected
                    ? 'linear-gradient(180deg, rgba(201,164,92,0.34) 0%, rgba(17,28,44,0.92) 100%)'
                    : 'rgba(9, 11, 16, 0.72)',
                  color: selected ? '#F1D28A' : '#8993A5',
                  fontSize: 10.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  letterSpacing: '0.03em',
                }}
              >
                {item.label} ({item.count})
              </button>
            );
          })}
        </div>

        {/* Animation Buttons Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 6,
          }}
        >
          {visibleClips.map((clip) => {
            const isActive = snapshot.state === clip.id;
            const catColor =
              clip.category === 'special'
                ? '#4EA8FF'
                : clip.category === 'combat'
                  ? '#F1D28A'
                  : '#2EC492';

            return (
              <button
                key={clip.id}
                type="button"
                onClick={() => handlePlayState(clip.id)}
                style={{
                  padding: '8px 6px',
                  borderRadius: 8,
                  border: isActive
                    ? `1.5px solid ${catColor}`
                    : '1px solid rgba(201, 164, 92, 0.28)',
                  background: isActive
                    ? 'linear-gradient(180deg, rgba(28, 43, 69, 0.96) 0%, rgba(11, 18, 30, 0.96) 100%)'
                    : 'rgba(13, 19, 30, 0.85)',
                  color: isActive ? '#EDE8DC' : '#CBD5E1',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  boxShadow: isActive ? `0 0 14px ${catColor}38` : 'none',
                  transition: 'all 0.14s ease',
                  minHeight: 48,
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: isActive ? catColor : '#EDE8DC',
                    textAlign: 'center',
                    lineHeight: 1.15,
                  }}
                >
                  {clip.category === 'special' ? (
                    <IconMagic size={11} color={catColor} />
                  ) : clip.id === 'block' ? (
                    <IconShield size={11} color={catColor} />
                  ) : clip.category === 'combat' ? (
                    <IconSword size={11} color={catColor} />
                  ) : (
                    <IconPlay size={10} color={catColor} />
                  )}
                  <span>{clip.label.split(' — ')[0]}</span>
                </div>
                <span style={{ fontSize: 9, color: '#8993A5' }}>
                  {clip.durationSec.toFixed(2)}s · {clip.keyframes.length} poses
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Clip Technical Details */}
        <div
          style={{
            padding: '8px 10px',
            borderRadius: 8,
            background: 'rgba(9, 11, 16, 0.72)',
            border: '1px solid rgba(201, 164, 92, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <span className="font-display" style={{ fontSize: 11.5, color: '#F1D28A', fontWeight: 700 }}>
              {activeClip.label}
            </span>
            <span style={{ fontSize: 9.5, color: '#4EA8FF', fontWeight: 600 }}>
              Prioridade {activeClip.priority} · {activeClip.events.length} eventos VFX
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 10.5, color: '#CBD5E1', lineHeight: 1.4 }}>
            {activeClip.description}
          </p>
        </div>
      </OrnatePanel>

      {/* Expandable Phase 8 Expansion Architecture Summary */}
      <OrnatePanel style={{ padding: '8px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <div className="font-display" style={{ fontSize: 11, color: '#F1D28A', fontWeight: 700 }}>
              Arquitetura Pronta para Expansão ({roadmap.length} Arquétipos)
            </div>
            <div style={{ fontSize: 9.5, color: '#8993A5' }}>
              Aguardando validação do piloto Auren antes de expandir para o elenco completo.
            </div>
          </div>
          <FantasyButton
            variant="ghost"
            size="sm"
            onClick={() => setShowRoadmap((v) => !v)}
            style={{ padding: '4px 9px', fontSize: 10 }}
          >
            {showRoadmap ? 'Ocultar' : 'Detalhes'}
          </FantasyButton>
        </div>

        {showRoadmap && (
          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px solid rgba(201, 164, 92, 0.18)',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 5,
            }}
          >
            {roadmap.map((entry) => (
              <div
                key={entry.archetype}
                style={{
                  padding: '6px 7px',
                  borderRadius: 7,
                  background:
                    entry.rigStatus === 'pilot_ready'
                      ? 'rgba(46, 196, 146, 0.12)'
                      : 'rgba(9, 11, 16, 0.65)',
                  border:
                    entry.rigStatus === 'pilot_ready'
                      ? '1px solid rgba(46, 196, 146, 0.45)'
                      : '1px solid rgba(137, 147, 165, 0.2)',
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: entry.rigStatus === 'pilot_ready' ? '#6EE7B7' : '#EDE8DC',
                  }}
                >
                  {entry.label}
                </div>
                <div style={{ fontSize: 9, color: '#8993A5', marginTop: 1 }}>
                  {entry.plannedRoster.join(', ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </OrnatePanel>
    </div>
  );
}

function TouchHoldButton({
  label,
  onHoldStart,
  onHoldEnd,
  children,
}: {
  label: string;
  onHoldStart: () => void;
  onHoldEnd: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onHoldStart();
      }}
      onPointerUp={onHoldEnd}
      onPointerCancel={onHoldEnd}
      onLostPointerCapture={onHoldEnd}
      style={{
        width: 38,
        height: 34,
        borderRadius: 8,
        border: '1px solid rgba(201, 164, 92, 0.5)',
        background: 'linear-gradient(180deg, rgba(24, 37, 58, 0.95) 0%, rgba(11, 17, 28, 0.95) 100%)',
        color: '#F1D28A',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        touchAction: 'none',
        userSelect: 'none',
      }}
    >
      {children}
    </button>
  );
}

function QuickActionChip({
  label,
  accent = 'neutral',
  icon,
  onClick,
}: {
  label: string;
  accent?: 'neutral' | 'gold' | 'blue';
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  const styles =
    accent === 'gold'
      ? {
          border: '1px solid #C9A45C',
          background: 'linear-gradient(180deg, rgba(201,164,92,0.34) 0%, rgba(102,74,25,0.4) 100%)',
          color: '#F1D28A',
        }
      : accent === 'blue'
        ? {
            border: '1px solid rgba(78,168,255,0.65)',
            background: 'linear-gradient(180deg, rgba(78,168,255,0.28) 0%, rgba(17,28,44,0.92) 100%)',
            color: '#93C5FD',
          }
        : {
            border: '1px solid rgba(201,164,92,0.32)',
            background: 'rgba(17, 28, 44, 0.85)',
            color: '#EDE8DC',
          };

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        height: 34,
        padding: '0 8px',
        borderRadius: 8,
        fontSize: 10.5,
        fontWeight: 700,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        ...styles,
      }}
    >
      {icon}
      {label}
    </button>
  );
}
