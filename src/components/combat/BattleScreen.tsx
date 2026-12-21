import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconPause,
  IconPlay,
  IconExit,
  IconMagic,
  IconTrophy,
  IconSkull,
  IconRetry,
  IconChevronRight,
  IconCoin,
  IconCrystal,
  IconChest,
  IconTarget,
  IconBolt,
  IconClock,
} from '@/components/ui/ElyndraIcons';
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
        background: '#090B10',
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
                borderRadius: 8,
                background: 'rgba(9, 11, 16, 0.88)',
                border: '1.5px solid #C9A45C',
                color: '#EDE8DC',
                fontSize: 12,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <IconClock size={13} color="#F1D28A" />
              {minStr}:{secStr}
            </div>

            <div
              style={{
                padding: '4px 9px',
                borderRadius: 8,
                background: 'rgba(9, 11, 16, 0.86)',
                border: '1px solid rgba(201,164,92,0.52)',
                color: focusedEnemyName ? '#F1D28A' : '#8993A5',
                fontSize: 10.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <IconTarget size={11} color="#4EA8FF" />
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
              background: 'rgba(9, 11, 16, 0.88)',
              border: '1.5px solid #C9A45C',
              color: '#F1D28A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <IconExit size={15} />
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
                  'linear-gradient(90deg, rgba(17,28,44,0.95) 0%, rgba(9,11,16,0.88) 100%)',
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
          <CircleBattleBtn active={paused} onClick={togglePause} label="Pausar">
            {paused ? <IconPlay size={15} /> : <IconPause size={15} />}
          </CircleBattleBtn>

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
                ? '1.5px solid #90D5FF'
                : '1.5px solid rgba(201,164,92,0.58)',
              background: pulseReady
                ? 'linear-gradient(180deg, #3584cc 0%, #154073 100%)'
                : 'rgba(9, 11, 16, 0.88)',
              color: pulseReady ? '#f4faff' : '#EDE8DC',
              fontWeight: 800,
              fontSize: 11,
              cursor: pulseReady ? 'pointer' : 'default',
              boxShadow: pulseReady
                ? '0 0 22px rgba(78,168,255,0.75)'
                : '0 4px 12px rgba(0,0,0,0.6)',
            }}
          >
            <IconBolt size={13} color={pulseReady ? '#90D5FF' : '#F1D28A'} />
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
            'linear-gradient(180deg, #111c2c 0%, #090b10 100%)',
          borderTop: '1.5px solid rgba(201, 164, 92, 0.62)',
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
              <OrnatePanel ornate style={{ padding: 18 }}>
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
                        ? 'rgba(201, 164, 92, 0.22)'
                        : 'rgba(201, 61, 75, 0.22)',
                      border: `2px solid ${
                        lastBattleSummary.victory ? '#F1D28A' : '#f87171'
                      }`,
                      color: lastBattleSummary.victory ? '#F1D28A' : '#fca5a5',
                    }}
                  >
                    {lastBattleSummary.victory ? <IconTrophy size={28} /> : <IconSkull size={28} />}
                  </div>
                  <h2
                    className="font-brand"
                    style={{
                      margin: 0,
                      fontSize: 24,
                      color: lastBattleSummary.victory ? '#F1D28A' : '#fca5a5',
                    }}
                  >
                    {lastBattleSummary.victory ? 'VITÓRIA' : 'DERROTA'}
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#8993A5', marginTop: 2 }}>
                    Fase {stage.id} · Duração: {lastBattleSummary.durationSec}s
                  </div>
                </div>

                {lastBattleSummary.victory && lastBattleSummary.rewards && (
                  <div className="obsidian-card" style={{ padding: 10, marginBottom: 12 }}>
                    <div
                      className="font-display"
                      style={{ fontSize: 11, color: '#F1D28A', marginBottom: 6 }}
                    >
                      {lastBattleSummary.isFirstClear
                        ? 'Recompensa de Primeira Vitória'
                        : 'Recompensa de Combate'}
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 12 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <IconCoin size={14} color="#F1D28A" /> +{formatNumber(lastBattleSummary.rewards.gold)}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <IconMagic size={14} color="#4EA8FF" /> +{formatNumber(lastBattleSummary.rewards.heroExp)} EXP
                      </span>
                      {lastBattleSummary.rewards.astralCrystals && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#90D5FF' }}>
                          <IconCrystal size={14} color="#4EA8FF" /> +{lastBattleSummary.rewards.astralCrystals}
                        </span>
                      )}
                      {lastBattleSummary.isFirstClear &&
                        lastBattleSummary.rewards.equipmentTemplateId &&
                        EQUIPMENT_MAP[lastBattleSummary.rewards.equipmentTemplateId] && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#C4B5FD' }}>
                            <IconChest size={14} color="#9B6BFF" />{' '}
                            {EQUIPMENT_MAP[lastBattleSummary.rewards.equipmentTemplateId].name}
                          </span>
                        )}
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: '#8993A5', marginBottom: 6 }}>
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
                          padding: '5px 9px',
                          borderRadius: 8,
                          background: 'rgba(9, 11, 16, 0.78)',
                          border: '1px solid rgba(201,164,92,0.18)',
                        }}
                      >
                        <span style={{ fontWeight: 700, color: '#EDE8DC' }}>{a.name}</span>
                        <span style={{ color: '#8993A5' }}>
                          Dano <strong style={{ color: '#F1D28A' }}>{formatNumber(a.damageDealt)}</strong>
                          {a.healingDone > 0 && (
                            <>
                              {' '}
                              · Cura <strong style={{ color: '#2EC492' }}>{formatNumber(a.healingDone)}</strong>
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
                      variant="gold"
                      onClick={() => {
                        setBattleAttempt((n) => n + 1);
                        startBattle(nextStage.id);
                      }}
                      style={{ flex: 1.25 }}
                    >
                      Próxima ({nextStage.id})
                      <IconChevronRight size={15} />
                    </FantasyButton>
                  ) : (
                    <FantasyButton
                      variant="gold"
                      onClick={() => {
                        setBattleAttempt((n) => n + 1);
                        startBattle(stage.id);
                      }}
                      style={{ flex: 1.25 }}
                    >
                      <IconRetry size={15} />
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
        border: active ? '1.5px solid #F1D28A' : '1.5px solid rgba(201,164,92,0.48)',
        background: active
          ? 'radial-gradient(circle, rgba(201,164,92,0.34) 0%, rgba(17,28,44,0.95) 100%)'
          : 'rgba(9, 11, 16, 0.88)',
        color: active ? '#F1D28A' : '#8993A5',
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
