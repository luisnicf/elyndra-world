import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FastForward,
  Pause,
  Play,
  LogOut,
  Sparkles,
  Trophy,
  Skull,
  RotateCcw,
  ChevronRight,
  Coins,
  Gem,
  Package,
  Crosshair,
  Zap,
} from 'lucide-react';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { ALL_STAGES, STAGE_MAP } from '@/data/stages/campaign';
import {
  PhaserBattleCanvas,
  type PhaserBattleHandle,
} from '@/components/combat/PhaserBattleCanvas';
import type { BattleSceneBridge } from '@/game/scenes/BattleScene';
import { useGameStore } from '@/store/useGameStore';
import type { BattleSummary, BattleUnitSnapshot } from '@/types/game';
import { formatNumber } from '@/utils/stats';
import { FantasyButton, OrnatePanel } from '@/components/ui/FantasyPrimitives';

export function BattleScreen() {
  const save = useGameStore((s) => s.save);
  const activeBattleStageId = useGameStore((s) => s.activeBattleStageId);
  const completeBattle = useGameStore((s) => s.completeBattle);
  const lastBattleSummary = useGameStore((s) => s.lastBattleSummary);
  const startBattle = useGameStore((s) => s.startBattle);
  const navigate = useGameStore((s) => s.navigate);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const stage = STAGE_MAP[activeBattleStageId] ?? ALL_STAGES[0];

  const phaserRef = useRef<PhaserBattleHandle | null>(null);
  const [battleAttempt, setBattleAttempt] = useState(0);
  const [allies, setAllies] = useState<BattleUnitSnapshot[]>([]);
  const [remainingSec, setRemainingSec] = useState(90);
  const [guardianCharge, setGuardianCharge] = useState(35);
  const [focusedEnemyName, setFocusedEnemyName] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2>(save.settings.battleSpeed);
  const [autoUlt, setAutoUlt] = useState(save.settings.autoUltimate);
  const [ultBanner, setUltBanner] = useState<{
    heroName: string;
    skillName: string;
    portrait: string;
    accentColor: string;
  } | null>(null);

  const handleUltimateBanner = useCallback(
    (banner: {
      heroName: string;
      skillName: string;
      portrait: string;
      accentColor: string;
    }) => {
      setUltBanner(banner);
      setTimeout(() => {
        setUltBanner((curr) =>
          curr?.skillName === banner.skillName ? null : curr
        );
      }, 1500);
    },
    []
  );

  const handleBattleComplete = useCallback(
    (summary: BattleSummary) => {
      completeBattle(summary);
    },
    [completeBattle]
  );

  const bridge: BattleSceneBridge = useMemo(
    () => ({
      config: {
        stageId: stage.id,
        formation: save.formation,
        heroes: save.heroes,
        inventory: save.equipmentInventory,
        autoUltimate: autoUlt,
      },
      initialSpeed: speed,
      onHudUpdate: ({
        allies: a,
        remainingSec: rem,
        guardianCharge: gCharge,
        focusedEnemyName: fName,
      }) => {
        setAllies(a);
        setRemainingSec(rem);
        setGuardianCharge(gCharge);
        setFocusedEnemyName(fName);
      },
      onUltimateBanner: handleUltimateBanner,
      onBattleComplete: handleBattleComplete,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stage.id, battleAttempt]
  );

  const toggleSpeed = () => {
    const next: 1 | 2 = speed === 1 ? 2 : 1;
    setSpeed(next);
    updateSettings({ battleSpeed: next });
    phaserRef.current?.setSpeed(next);
  };

  const toggleAuto = () => {
    const next = !autoUlt;
    setAutoUlt(next);
    updateSettings({ autoUltimate: next });
    phaserRef.current?.setAutoUltimate(next);
  };

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    phaserRef.current?.setPaused(next);
  };

  const nextStageIdx = ALL_STAGES.findIndex((s) => s.id === stage.id) + 1;
  const nextStage =
    nextStageIdx > 0 && nextStageIdx < ALL_STAGES.length
      ? ALL_STAGES[nextStageIdx]
      : null;

  const pulseReady = guardianCharge >= 100;

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: '#070b14',
        overflow: 'hidden',
      }}
    >
      {/* Top Battle HUD */}
      <div
        style={{
          padding: '9px 12px',
          background:
            'linear-gradient(180deg, rgba(7,11,20,0.96) 0%, rgba(12,18,34,0.88) 100%)',
          borderBottom: '1px solid rgba(216,178,102,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
        }}
      >
        <div>
          <div
            className="font-display"
            style={{ fontSize: 12.5, fontWeight: 700, color: '#f5d88e' }}
          >
            Fase {stage.id} · {stage.name}
          </div>
          <div style={{ fontSize: 10.5, color: '#9eb0cb', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>
              Tempo: <strong style={{ color: '#fff' }}>{remainingSec}s</strong>
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                color: focusedEnemyName ? '#fbbf24' : '#7dd3fc',
              }}
            >
              <Crosshair size={11} />
              {focusedEnemyName ? `Foco: ${focusedEnemyName}` : 'Toque no inimigo p/ focar'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <HudControlBtn active={speed === 2} onClick={toggleSpeed}>
            <FastForward size={13} />
            {speed}x
          </HudControlBtn>
          <HudControlBtn active={autoUlt} onClick={toggleAuto}>
            <Sparkles size={13} />
            {autoUlt ? 'AUTO' : 'MAN'}
          </HudControlBtn>
          <HudControlBtn active={paused} onClick={togglePause}>
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </HudControlBtn>
          <HudControlBtn onClick={() => navigate('campaign')}>
            <LogOut size={13} />
          </HudControlBtn>
        </div>
      </div>

      {/* 2.5D HD Phaser 3 Arena Canvas (All 5v5 combatants 100% visible!) */}
      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <PhaserBattleCanvas
          ref={phaserRef}
          bridge={bridge}
          battleKey={`${stage.id}_${battleAttempt}`}
        />

        {/* Dramatic Ultimate Cut-in Banner */}
        <AnimatePresence>
          {ultBanner && (
            <motion.div
              initial={{ opacity: 0, x: -70, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 70 }}
              transition={{ duration: 0.24 }}
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                right: 12,
                zIndex: 20,
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '7px 12px',
                borderRadius: 12,
                background:
                  'linear-gradient(90deg, rgba(10,16,32,0.95) 0%, rgba(16,24,48,0.85) 100%)',
                border: `1.5px solid ${ultBanner.accentColor}`,
                boxShadow: `0 0 26px ${ultBanner.accentColor}66`,
              }}
            >
              <img
                src={ultBanner.portrait}
                alt={ultBanner.heroName}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  border: `1.5px solid ${ultBanner.accentColor}`,
                  objectFit: 'cover',
                }}
              />
              <div>
                <div
                  style={{
                    fontSize: 10,
                    color: ultBanner.accentColor,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  Habilidade Suprema · {ultBanner.heroName}
                </div>
                <div
                  className="font-display"
                  style={{ fontSize: 14, fontWeight: 700, color: '#fff8e7' }}
                >
                  {ultBanner.skillName}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Guardian Pulse ("Pulso de Elyndra") Floating Button */}
        <motion.button
          type="button"
          disabled={!pulseReady}
          onClick={() => phaserRef.current?.triggerGuardianPulse()}
          animate={pulseReady ? { scale: [1, 1.07, 1] } : { scale: 1 }}
          transition={pulseReady ? { repeat: Infinity, duration: 1.1 } : undefined}
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            zIndex: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 12px',
            borderRadius: 999,
            border: pulseReady
              ? '2px solid #fae2a3'
              : '1px solid rgba(216,178,102,0.45)',
            background: pulseReady
              ? 'linear-gradient(135deg, #f5d88e 0%, #d97706 100%)'
              : 'rgba(10, 16, 30, 0.88)',
            color: pulseReady ? '#140e05' : '#cbd5e1',
            fontWeight: 800,
            fontSize: 11,
            cursor: pulseReady ? 'pointer' : 'default',
            boxShadow: pulseReady
              ? '0 0 24px rgba(245, 216, 142, 0.85)'
              : '0 4px 14px rgba(0,0,0,0.5)',
          }}
        >
          <Zap size={14} fill={pulseReady ? '#140e05' : 'none'} />
          <span>{pulseReady ? 'PULSO DE ELYNDRA!' : `Pulso ${guardianCharge}%`}</span>
        </motion.button>
      </div>

      {/* Bottom Interactive Ultimate Hero Bar (5 Heroes) */}
      <div
        style={{
          padding: '8px 10px 12px',
          background:
            'linear-gradient(180deg, rgba(13,20,36,0.96) 0%, rgba(7,11,20,1) 100%)',
          borderTop: '1px solid rgba(216,178,102,0.38)',
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.max(1, allies.length)}, 1fr)`,
            gap: 6,
          }}
        >
          {allies.map((u) => {
            const hpPct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
            const enPct = Math.max(0, Math.min(100, (u.energy / u.maxEnergy) * 100));
            return (
              <motion.button
                key={u.uid}
                type="button"
                disabled={!u.ultReady}
                animate={u.ultReady ? { y: [-3, -7, -3] } : { y: 0 }}
                transition={u.ultReady ? { repeat: Infinity, duration: 0.9 } : undefined}
                onClick={() => phaserRef.current?.triggerUltimate(u.uid)}
                style={{
                  position: 'relative',
                  padding: 4,
                  borderRadius: 12,
                  border: u.ultReady
                    ? '2px solid #f5d88e'
                    : '1px solid rgba(216,178,102,0.32)',
                  background: 'rgba(11, 17, 32, 0.92)',
                  boxShadow: u.ultReady
                    ? '0 0 20px rgba(245,216,142,0.68)'
                    : 'none',
                  cursor: u.ultReady ? 'pointer' : 'default',
                  opacity: u.alive ? 1 : 0.35,
                  filter: u.alive ? 'none' : 'grayscale(1)',
                }}
              >
                {u.ultReady && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -7,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#f5d88e',
                      color: '#140e05',
                      fontSize: 8.5,
                      fontWeight: 900,
                      padding: '1px 5px',
                      borderRadius: 99,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    SUPREMA!
                  </span>
                )}
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    borderRadius: 8,
                    overflow: 'hidden',
                    marginBottom: 4,
                  }}
                >
                  <img
                    src={u.portrait}
                    alt={u.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    color: '#f4ecdc',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    marginBottom: 3,
                  }}
                >
                  {u.name}
                </div>
                <div
                  style={{
                    height: 4,
                    borderRadius: 99,
                    background: '#1e293b',
                    overflow: 'hidden',
                    marginBottom: 2,
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${hpPct}%`,
                      background: '#2ec492',
                      transition: 'width 0.15s ease',
                    }}
                  />
                </div>
                <div
                  style={{
                    height: 3.5,
                    borderRadius: 99,
                    background: '#1e293b',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${enPct}%`,
                      background: u.ultReady ? '#f5d88e' : '#60a5fa',
                      transition: 'width 0.15s ease',
                    }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
        <div
          style={{
            textAlign: 'center',
            fontSize: 10,
            color: '#8da0be',
            marginTop: 5,
          }}
        >
          Toque em inimigos na arena para focar · Toque em heróis brilhando ou no Pulso de Elyndra
        </div>
      </div>

      {/* Victory / Defeat Result Modal */}
      <AnimatePresence>
        {lastBattleSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 50,
              background: 'rgba(5, 8, 17, 0.84)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              style={{ width: '100%' }}
            >
              <OrnatePanel style={{ padding: 18 }}>
                <div style={{ textAlign: 'center', marginBottom: 14 }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      margin: '0 auto 8px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: lastBattleSummary.victory
                        ? 'rgba(245, 216, 142, 0.22)'
                        : 'rgba(224, 83, 83, 0.22)',
                      border: `2px solid ${
                        lastBattleSummary.victory ? '#f5d88e' : '#f87171'
                      }`,
                      color: lastBattleSummary.victory ? '#fae2a3' : '#fca5a5',
                    }}
                  >
                    {lastBattleSummary.victory ? <Trophy size={28} /> : <Skull size={28} />}
                  </div>
                  <h2
                    className="font-brand"
                    style={{
                      margin: 0,
                      fontSize: 24,
                      color: lastBattleSummary.victory ? '#f5d88e' : '#fca5a5',
                    }}
                  >
                    {lastBattleSummary.victory ? 'VITÓRIA' : 'DERROTA'}
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#9eb0cb', marginTop: 2 }}>
                    Fase {stage.id} · Duração: {lastBattleSummary.durationSec}s
                  </div>
                </div>

                {lastBattleSummary.victory && lastBattleSummary.rewards && (
                  <div
                    style={{
                      padding: 10,
                      borderRadius: 12,
                      background: 'rgba(7, 11, 20, 0.78)',
                      border: '1px solid rgba(216,178,102,0.32)',
                      marginBottom: 12,
                    }}
                  >
                    <div
                      className="font-display"
                      style={{ fontSize: 11, color: '#f5d88e', marginBottom: 6 }}
                    >
                      {lastBattleSummary.isFirstClear
                        ? 'Recompensa de Primeira Vitória'
                        : 'Recompensa de Combate'}
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 12 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Coins size={14} color="#f5d88e" /> +{formatNumber(lastBattleSummary.rewards.gold)}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Sparkles size={14} color="#7dd3fc" /> +{formatNumber(lastBattleSummary.rewards.heroExp)} EXP
                      </span>
                      {lastBattleSummary.rewards.astralCrystals && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#93c5fd' }}>
                          <Gem size={14} /> +{lastBattleSummary.rewards.astralCrystals}
                        </span>
                      )}
                      {lastBattleSummary.isFirstClear &&
                        lastBattleSummary.rewards.equipmentTemplateId &&
                        EQUIPMENT_MAP[lastBattleSummary.rewards.equipmentTemplateId] && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#d8b4fe' }}>
                            <Package size={14} />{' '}
                            {EQUIPMENT_MAP[lastBattleSummary.rewards.equipmentTemplateId].name}
                          </span>
                        )}
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: '#9eb0cb', marginBottom: 6 }}>
                    Relatório de Combate
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {lastBattleSummary.allySnapshots.map((a) => (
                      <div
                        key={a.uid}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: 11.5,
                          padding: '4px 8px',
                          borderRadius: 8,
                          background: 'rgba(15, 23, 42, 0.72)',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{a.name}</span>
                        <span style={{ color: '#cbd5e1' }}>
                          Dano <strong style={{ color: '#fbbf24' }}>{formatNumber(a.damageDealt)}</strong>
                          {a.healingDone > 0 && (
                            <>
                              {' '}
                              · Cura <strong style={{ color: '#4ade80' }}>{formatNumber(a.healingDone)}</strong>
                            </>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <FantasyButton
                    variant="ghost"
                    onClick={() => navigate('campaign')}
                    style={{ flex: 0.9 }}
                  >
                    Mapa
                  </FantasyButton>

                  {lastBattleSummary.victory && nextStage ? (
                    <FantasyButton
                      onClick={() => {
                        setBattleAttempt((n) => n + 1);
                        startBattle(nextStage.id);
                      }}
                      style={{ flex: 1.2 }}
                    >
                      Próxima ({nextStage.id})
                      <ChevronRight size={15} />
                    </FantasyButton>
                  ) : (
                    <FantasyButton
                      onClick={() => {
                        setBattleAttempt((n) => n + 1);
                        startBattle(stage.id);
                      }}
                      style={{ flex: 1.2 }}
                    >
                      <RotateCcw size={15} />
                      Tentar Novamente
                    </FantasyButton>
                  )}
                </div>
              </OrnatePanel>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function HudControlBtn({
  children,
  active = false,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: '5px 8px',
        borderRadius: 8,
        border: active
          ? '1px solid #f5d88e'
          : '1px solid rgba(216,178,102,0.3)',
        background: active ? 'rgba(216,178,102,0.22)' : 'rgba(17,25,44,0.85)',
        color: active ? '#fae2a3' : '#cbd5e1',
        fontSize: 11,
        fontWeight: 700,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
