import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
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
  Clock,
} from 'lucide-react';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { HERO_MAP } from '@/data/heroes/heroes';
import { ALL_STAGES, STAGE_MAP } from '@/data/stages/campaign';
import {
  PhaserBattleCanvas,
  type PhaserBattleHandle,
} from '@/components/combat/PhaserBattleCanvas';
import type { BattleSceneBridge } from '@/game/scenes/BattleScene';
import { useGameStore } from '@/store/useGameStore';
import type { BattleSummary, BattleUnitSnapshot } from '@/types/game';
import { formatNumber } from '@/utils/stats';
import { FantasyButton, OrnatePanel, RarityStars } from '@/components/ui/FantasyPrimitives';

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
  const [speed, setSpeed] = useState<1 | 2 | 4>(save.settings.battleSpeed);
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

  const setBattleSpeed = (next: 1 | 2 | 4) => {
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
  const minStr = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secStr = String(remainingSec % 60).padStart(2, '0');

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: '#0d0a08',
        overflow: 'hidden',
      }}
    >
      {/* Full-Height 2.5D HD Phaser 3 Arena Canvas */}
      <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
        <PhaserBattleCanvas
          ref={phaserRef}
          bridge={bridge}
          battleKey={`${stage.id}_${battleAttempt}`}
        />

        {/* Floating Minimalist Top Combat Overlay (Screenshot #3 style!) */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 10,
            right: 10,
            zIndex: 15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                padding: '4px 10px',
                borderRadius: 99,
                background: 'rgba(28, 19, 13, 0.86)',
                border: '1.5px solid #c99d56',
                color: '#fff4dc',
                fontSize: 12,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Clock size={13} color="#ffe299" />
              {minStr}:{secStr}
            </div>

            <div
              style={{
                padding: '4px 9px',
                borderRadius: 99,
                background: 'rgba(28, 19, 13, 0.84)',
                border: '1px solid rgba(201,157,86,0.55)',
                color: focusedEnemyName ? '#ffe299' : '#cbb99d',
                fontSize: 10.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Crosshair size={11} />
              {focusedEnemyName ?? `Fase ${stage.id}`}
            </div>
          </div>

          <button
            type="button"
            aria-label="Sair da Batalha"
            onClick={() => navigate('campaign')}
            style={{
              pointerEvents: 'auto',
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(28, 19, 13, 0.88)',
              border: '1.5px solid #c99d56',
              color: '#ffe299',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <LogOut size={15} />
          </button>
        </div>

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
                top: 48,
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
                  'linear-gradient(90deg, rgba(36,22,14,0.95) 0%, rgba(20,14,10,0.84) 100%)',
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

        {/* Floating Bottom Controls over Arena: [||] left · [PULSO] center · [AUTO][x2][x4] right (Screenshot #3!) */}
        <div
          style={{
            position: 'absolute',
            left: 10,
            right: 10,
            bottom: 10,
            zIndex: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          {/* Pause circular button */}
          <CircleBattleBtn active={paused} onClick={togglePause} label="Pausar">
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </CircleBattleBtn>

          {/* Interactive Guardian Pulse button */}
          <motion.button
            type="button"
            disabled={!pulseReady}
            onClick={() => phaserRef.current?.triggerGuardianPulse()}
            animate={pulseReady ? { scale: [1, 1.07, 1] } : { scale: 1 }}
            transition={pulseReady ? { repeat: Infinity, duration: 1.0 } : undefined}
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 12px',
              borderRadius: 999,
              border: pulseReady
                ? '2px solid #b8faff'
                : '1.5px solid rgba(201,157,86,0.65)',
              background: pulseReady
                ? 'linear-gradient(180deg, #8cf2ff 0%, #1d96c4 100%)'
                : 'rgba(28, 19, 13, 0.86)',
              color: pulseReady ? '#072a3d' : '#e6cfa3',
              fontWeight: 900,
              fontSize: 11,
              cursor: pulseReady ? 'pointer' : 'default',
              boxShadow: pulseReady ? '0 0 22px rgba(140,242,255,0.85)' : '0 4px 12px rgba(0,0,0,0.5)',
            }}
          >
            <Zap size={13} fill={pulseReady ? '#072a3d' : 'none'} />
            {pulseReady ? 'PULSO DE ELYNDRA!' : `Pulso ${guardianCharge}%`}
          </motion.button>

          {/* AUTO · x2 · x4 Circular Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, pointerEvents: 'auto' }}>
            <CircleBattleBtn active={autoUlt} onClick={toggleAuto} label="Auto">
              <span style={{ fontSize: 9.5, fontWeight: 900 }}>AUTO</span>
            </CircleBattleBtn>
            <CircleBattleBtn
              active={speed === 2}
              onClick={() => setBattleSpeed(speed === 2 ? 1 : 2)}
              label="Velocidade 2x"
            >
              <span style={{ fontSize: 11, fontWeight: 900 }}>x2</span>
            </CircleBattleBtn>
            <CircleBattleBtn
              active={speed === 4}
              onClick={() => setBattleSpeed(speed === 4 ? 1 : 4)}
              label="Velocidade 4x"
            >
              <span style={{ fontSize: 11, fontWeight: 900 }}>x4</span>
            </CircleBattleBtn>
          </div>
        </div>
      </div>

      {/* Bottom 5 Ornate Crest Hero Portrait Cards (Screenshot #3!) */}
      <div
        style={{
          padding: '8px 8px 11px',
          background:
            'linear-gradient(180deg, #3a2619 0%, #22150d 65%, #160d08 100%)',
          borderTop: '2px solid #b58747',
          zIndex: 12,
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
            const heroInst = save.heroes[u.definitionId];
            const heroDef = HERO_MAP[u.definitionId];

            return (
              <motion.button
                key={u.uid}
                type="button"
                disabled={!u.ultReady}
                animate={u.ultReady ? { y: [-3, -8, -3] } : { y: 0 }}
                transition={u.ultReady ? { repeat: Infinity, duration: 0.85 } : undefined}
                onClick={() => phaserRef.current?.triggerUltimate(u.uid)}
                className={`crest-card rarity-${heroDef?.rarity ?? 'epic'}`}
                style={{
                  padding: 3,
                  borderRadius: '14px 14px 10px 10px',
                  borderColor: u.ultReady ? '#8cf2ff' : undefined,
                  boxShadow: u.ultReady
                    ? '0 0 20px rgba(140,242,255,0.85), 0 0 10px rgba(255,226,153,0.7)'
                    : undefined,
                  cursor: u.ultReady ? 'pointer' : 'default',
                  opacity: u.alive ? 1 : 0.42,
                  filter: u.alive ? 'none' : 'grayscale(1)',
                  background: '#1c1522',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 70,
                    borderRadius: '10px 10px 4px 4px',
                    overflow: 'hidden',
                    marginBottom: 3,
                  }}
                >
                  <img
                    src={u.portrait}
                    alt={u.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 1,
                      left: 0,
                      right: 0,
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <RarityStars stars={heroInst?.stars ?? 1} size={8} crimson />
                  </div>
                </div>

                {/* HP Bar */}
                <div
                  style={{
                    height: 5,
                    borderRadius: 99,
                    background: '#17121c',
                    overflow: 'hidden',
                    marginBottom: 2,
                    border: '0.5px solid rgba(255,255,255,0.2)',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${hpPct}%`,
                      background: 'linear-gradient(90deg, #16a34a, #4ade80)',
                      transition: 'width 0.14s ease',
                    }}
                  />
                </div>

                {/* Energy Bar */}
                <div
                  style={{
                    height: 4,
                    borderRadius: 99,
                    background: '#17121c',
                    overflow: 'hidden',
                    marginBottom: 3,
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${enPct}%`,
                      background: u.ultReady
                        ? 'linear-gradient(90deg, #8cf2ff, #ffe299)'
                        : 'linear-gradient(90deg, #d97706, #fde047)',
                      transition: 'width 0.14s ease',
                    }}
                  />
                </div>

                <div
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    color: '#fff4dc',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {u.name}
                </div>
              </motion.button>
            );
          })}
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
              zIndex: 55,
              background: 'rgba(14, 9, 6, 0.84)',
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
                        ? 'rgba(224, 182, 92, 0.28)'
                        : 'rgba(224, 83, 83, 0.24)',
                      border: `2px solid ${
                        lastBattleSummary.victory ? '#ffe299' : '#f87171'
                      }`,
                      color: lastBattleSummary.victory ? '#ffe299' : '#fca5a5',
                    }}
                  >
                    {lastBattleSummary.victory ? <Trophy size={28} /> : <Skull size={28} />}
                  </div>
                  <h2
                    className="font-brand"
                    style={{
                      margin: 0,
                      fontSize: 24,
                      color: lastBattleSummary.victory ? '#ffe299' : '#fca5a5',
                    }}
                  >
                    {lastBattleSummary.victory ? 'VITÓRIA' : 'DERROTA'}
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#d9c5a3', marginTop: 2 }}>
                    Fase {stage.id} · Duração: {lastBattleSummary.durationSec}s
                  </div>
                </div>

                {lastBattleSummary.victory && lastBattleSummary.rewards && (
                  <div
                    style={{
                      padding: 10,
                      borderRadius: 12,
                      background: 'rgba(20, 13, 8, 0.78)',
                      border: '1px solid rgba(224,182,92,0.38)',
                      marginBottom: 12,
                    }}
                  >
                    <div
                      className="font-display"
                      style={{ fontSize: 11, color: '#ffe299', marginBottom: 6 }}
                    >
                      {lastBattleSummary.isFirstClear
                        ? 'Recompensa de Primeira Vitória'
                        : 'Recompensa de Combate'}
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 12 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Coins size={14} color="#ffe299" /> +{formatNumber(lastBattleSummary.rewards.gold)}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Sparkles size={14} color="#8cf2ff" /> +{formatNumber(lastBattleSummary.rewards.heroExp)} EXP
                      </span>
                      {lastBattleSummary.rewards.astralCrystals && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#93c5fd' }}>
                          <Gem size={14} /> +{lastBattleSummary.rewards.astralCrystals}
                        </span>
                      )}
                      {lastBattleSummary.isFirstClear &&
                        lastBattleSummary.rewards.equipmentTemplateId &&
                        EQUIPMENT_MAP[lastBattleSummary.rewards.equipmentTemplateId] && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#e2c4ff' }}>
                            <Package size={14} />{' '}
                            {EQUIPMENT_MAP[lastBattleSummary.rewards.equipmentTemplateId].name}
                          </span>
                        )}
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: '#d9c5a3', marginBottom: 6 }}>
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
                          background: 'rgba(24, 15, 10, 0.72)',
                        }}
                      >
                        <span style={{ fontWeight: 700 }}>{a.name}</span>
                        <span style={{ color: '#e6d3b3' }}>
                          Dano <strong style={{ color: '#ffd86b' }}>{formatNumber(a.damageDealt)}</strong>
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
                      variant="crystal"
                      onClick={() => {
                        setBattleAttempt((n) => n + 1);
                        startBattle(nextStage.id);
                      }}
                      style={{ flex: 1.25 }}
                    >
                      Próxima ({nextStage.id})
                      <ChevronRight size={15} />
                    </FantasyButton>
                  ) : (
                    <FantasyButton
                      variant="crystal"
                      onClick={() => {
                        setBattleAttempt((n) => n + 1);
                        startBattle(stage.id);
                      }}
                      style={{ flex: 1.25 }}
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

function CircleBattleBtn({
  children,
  active,
  onClick,
  label,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{
        pointerEvents: 'auto',
        width: 38,
        height: 38,
        borderRadius: '50%',
        border: active ? '2px solid #ffe299' : '1.5px solid #9c7444',
        background: active
          ? 'radial-gradient(circle, #7a4e24 0%, #3d2410 100%)'
          : 'rgba(26, 17, 11, 0.86)',
        color: active ? '#fff4d4' : '#cbb28c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: active ? '0 0 12px rgba(255,226,153,0.45)' : '0 3px 8px rgba(0,0,0,0.55)',
      }}
    >
      {children}
    </button>
  );
}
