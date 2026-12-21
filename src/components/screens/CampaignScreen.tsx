import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconSwords,
  IconHourglass,
  IconCompass,
  IconBackpack,
  IconStore,
  IconScroll,
  IconLock,
  IconCheck,
  IconCrown,
  IconClose,
  IconShield,
  IconMagic,
} from '@/components/ui/ElyndraIcons';
import { HERO_MAP } from '@/data/heroes/heroes';
import { QUESTS } from '@/data/quests/quests';
import { ALL_STAGES, CAMPAIGN_CHAPTERS, STAGE_MAP } from '@/data/stages/campaign';
import { calculateAfkRewards, formatAfkDuration } from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { formatNumber } from '@/utils/stats';
import { AmbientParticlesOverlay, FantasyButton } from '@/components/ui/FantasyPrimitives';

// Aligned along the real winding cobblestone road on campaign_map.png (climbing to the lighthouse!)
const NODE_POSITIONS: { left: string; top: string }[] = [
  { left: '66%', top: '53%' }, // Stage X-1 (lower bridge bend)
  { left: '38%', top: '43%' }, // Stage X-2 (emerald mid bend)
  { left: '35%', top: '29%' }, // Stage X-3 (upper waterfall bend)
  { left: '50%', top: '16%' }, // Stage X-4 (Boss Lighthouse Sanctuary)
];

type PatrolPhase = 'march_right' | 'skirmish' | 'loot_fly' | 'march_left';

export function CampaignScreen() {
  const save = useGameStore((s) => s.save);
  const selectedStageId = useGameStore((s) => s.selectedStageId);
  const selectStage = useGameStore((s) => s.selectStage);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const navigate = useGameStore((s) => s.navigate);
  const setAfkModalOpen = useGameStore((s) => s.setAfkModalOpen);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);
  const quickClaimAfk = useGameStore((s) => s.quickClaimAfk);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [worldMapOpen, setWorldMapOpen] = useState(false);

  // Autonomous live AFK hero patrol & roaming skirmish state machine
  const [patrolPhase, setPatrolPhase] = useState<PatrolPhase>('march_right');
  const [chestPulseTick, setChestPulseTick] = useState(0);

  const activeStage =
    STAGE_MAP[selectedStageId] ?? STAGE_MAP[save.campaign.highestStageId] ?? ALL_STAGES[0];
  const [chapterId, setChapterId] = useState(activeStage.chapterId);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const timeline: { phase: PatrolPhase; ms: number }[] = [
      { phase: 'march_right', ms: 2600 },
      { phase: 'skirmish', ms: 1650 },
      { phase: 'loot_fly', ms: 1150 },
      { phase: 'march_left', ms: 2400 },
    ];
    let idx = 0;
    let timer: ReturnType<typeof setTimeout>;

    const advance = () => {
      const current = timeline[idx];
      setPatrolPhase(current.phase);
      if (current.phase === 'loot_fly') {
        setTimeout(() => setChestPulseTick((n) => n + 1), 520);
      }
      idx = (idx + 1) % timeline.length;
      timer = setTimeout(advance, current.ms);
    };

    advance();
    return () => clearTimeout(timer);
  }, []);

  const chapter =
    CAMPAIGN_CHAPTERS.find((c) => c.id === chapterId) ?? CAMPAIGN_CHAPTERS[0];

  const isStageUnlocked = (stageId: string) => {
    const idx = ALL_STAGES.findIndex((s) => s.id === stageId);
    if (idx <= 0) return true;
    return save.campaign.completedStages.includes(ALL_STAGES[idx - 1].id);
  };

  const isCleared = (stageId: string) =>
    save.campaign.completedStages.includes(stageId);

  const activeHeroes = save.formation
    .filter(Boolean)
    .map((id) => HERO_MAP[id!])
    .filter(Boolean);

  const afkPending = calculateAfkRewards(
    save.afk,
    save.campaign.completedStages.length,
    nowMs
  );

  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;

  const isMarching = patrolPhase === 'march_right' || patrolPhase === 'march_left';
  const facingLeft = patrolPhase === 'march_left';
  const isSkirmish = patrolPhase === 'skirmish';
  const isLootFlying = patrolPhase === 'loot_fly';

  const squadOffsetX =
    patrolPhase === 'march_right'
      ? 24
      : patrolPhase === 'skirmish'
        ? 30
        : patrolPhase === 'loot_fly'
          ? 16
          : -18;

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Bespoke 3D/2.5D Illustrated Campaign Overworld Map */}
      <motion.img
        key={chapter.id}
        src={
          chapter.id === 1
            ? assetUrl('assets/ui/backgrounds/campaign_map.png')
            : chapter.battlefieldBg
        }
        alt={chapter.name}
        initial={{ scale: 1.05, opacity: 0.75 }}
        animate={{ scale: 1.01, opacity: 1 }}
        transition={{ duration: 0.55 }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />

      {/* Light vignette only at extreme top/bottom so the sunlit island & patrol clearing shine! */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(16,14,12,0.42) 0%, rgba(16,14,12,0.02) 32%, rgba(16,14,12,0.05) 68%, rgba(16,11,8,0.82) 100%)',
          zIndex: 1,
        }}
      />

      <AmbientParticlesOverlay count={14} color="#fff2c2" />

      {/* Top Floating Ribbons: Vendedores (left) · Chapter Banner (center) · Missões (right) */}
      <div
        style={{
          position: 'relative',
          zIndex: 12,
          padding: '8px 10px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <FloatingRibbonBtn
          icon={<IconStore size={18} />}
          label="Vendedores"
          onClick={() => setShopModalOpen(true)}
        />

        <div
          className="landmark-pill"
          style={{
            padding: '4px 12px',
            flexDirection: 'column',
            gap: 1,
            textAlign: 'center',
          }}
        >
          <span style={{ fontSize: 11, color: '#F1D28A' }}>{chapter.name}</span>
          <span
            style={{
              fontSize: 9.5,
              fontFamily: 'var(--font-body)',
              color: '#8993A5',
              fontWeight: 600,
            }}
          >
            Fase {activeStage.id} · {activeStage.name}
          </span>
        </div>

        <FloatingRibbonBtn
          icon={<IconScroll size={18} />}
          label="Missões"
          badge={claimableQuests > 0}
          onClick={() => setQuestsModalOpen(true)}
        />
      </div>

      {/* Interactive Winding Stage Path on the Map */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <path
            d="M 66 53 Q 48 50 38 43 T 35 29 T 50 16"
            fill="none"
            stroke="#ffe699"
            strokeWidth="0.75"
            strokeDasharray="1.8 1.6"
            opacity="0.9"
          />
        </svg>

        {chapter.stages.map((st, idx) => {
          const pos = NODE_POSITIONS[idx] ?? NODE_POSITIONS[0];
          const unlocked = isStageUnlocked(st.id);
          const cleared = isCleared(st.id);
          const isSelected = activeStage.id === st.id;

          return (
            <div
              key={st.id}
              style={{
                position: 'absolute',
                left: pos.left,
                top: pos.top,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'auto',
              }}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  selectStage(st.id);
                  if (unlocked) AudioService.playClick();
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  padding: 0,
                }}
              >
                {isSelected ? (
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      border: '2.5px solid #8cf2ff',
                      boxShadow:
                        '0 0 18px rgba(140, 242, 255, 0.9), 0 4px 12px rgba(0,0,0,0.7)',
                      overflow: 'hidden',
                      background: '#22182e',
                    }}
                  >
                    <img
                      src={
                        activeHeroes[0]?.assets.portrait ??
                        assetUrl('assets/characters/auren/portrait.png')
                      }
                      alt="Fase Atual"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </motion.div>
                ) : (
                  <div
                    style={{
                      width: st.isBossStage ? 36 : 30,
                      height: st.isBossStage ? 36 : 30,
                      borderRadius: '50%',
                      border: `2px solid ${
                        cleared ? '#6ee7b7' : unlocked ? '#ffe299' : '#857767'
                      }`,
                      background: cleared
                        ? 'radial-gradient(circle, #219968 0%, #0e4a31 100%)'
                        : st.isBossStage
                          ? 'radial-gradient(circle, #b91c1c 0%, #450a0a 100%)'
                          : unlocked
                            ? 'radial-gradient(circle, #7e46b8 0%, #341757 100%)'
                            : 'rgba(32, 24, 20, 0.88)',
                      color: '#fff6e5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.65)',
                    }}
                  >
                    {!unlocked ? (
                      <IconLock size={12} />
                    ) : cleared ? (
                      <IconCheck size={14} />
                    ) : st.isBossStage ? (
                      <IconCrown size={15} color="#F1D28A" />
                    ) : (
                      <IconSwords size={13} />
                    )}
                  </div>
                )}

                <span
                  style={{
                    padding: '1px 7px',
                    borderRadius: 99,
                    background: isSelected
                      ? 'rgba(20, 121, 166, 0.94)'
                      : 'rgba(24, 15, 10, 0.88)',
                    border: `1px solid ${isSelected ? '#8cf2ff' : '#c29452'}`,
                    color: '#fff6e5',
                    fontSize: 10,
                    fontWeight: 800,
                    textShadow: '0 1px 2px #000',
                  }}
                >
                  {st.id}
                </span>
              </motion.button>
            </div>
          );
        })}
      </div>

      {/* LOWER PATROL CLEARING: Autonomous Patrolling 5-Hero Squad + Corner Illustrated AFK Chest + Bottom Dock */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '0 10px 10px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* LIVE AUTONOMOUS PATROL STAGE (completely unobstructed!) */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 162,
            marginBottom: 6,
            overflow: 'visible',
          }}
        >
          {/* Subtle Patrol Status Chip top-left of clearing */}
          <div
            style={{
              position: 'absolute',
              left: 2,
              top: 10,
              padding: '3px 9px',
              borderRadius: 8,
              background: 'rgba(9, 11, 16, 0.84)',
              border: '1px solid rgba(201, 164, 92, 0.45)',
              color: '#F1D28A',
              fontSize: 9.5,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              pointerEvents: 'none',
            }}
          >
            {isSkirmish ? (
              <>
                <IconSwords size={12} color="#F1D28A" /> Patrulha em combate
              </>
            ) : isLootFlying ? (
              <>
                <IconMagic size={12} color="#4EA8FF" /> Coletando espólios AFK
              </>
            ) : (
              <>
                <IconShield size={12} color="#6EE7B7" /> Equipe patrulhando
              </>
            )}
          </div>

          {/* Autonomous Marching 5-Hero Squad */}
          <motion.div
            animate={{ x: squadOffsetX }}
            transition={{ duration: isMarching ? 2.3 : 0.45, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              left: 14,
              bottom: 18,
              display: 'flex',
              alignItems: 'flex-end',
              pointerEvents: 'none',
            }}
          >
            {activeHeroes.map((h, i) => {
              const isFront = i < 2;
              return (
                <div
                  key={h.id}
                  style={{
                    position: 'relative',
                    marginLeft: i === 0 ? 0 : -14,
                    marginBottom: isFront ? 0 : 12 + (i % 2) * 8,
                    zIndex: isFront ? 6 : 3,
                  }}
                >
                  {/* Ground shadow */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 2,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 38,
                      height: 10,
                      borderRadius: '50%',
                      background: 'rgba(10, 8, 6, 0.48)',
                      filter: 'blur(2px)',
                    }}
                  />
                  <motion.img
                    src={h.assets.combat}
                    alt={h.name}
                    animate={
                      isSkirmish
                        ? {
                            x: isFront ? [0, 26, 0] : [0, 6, 0],
                            y: [0, -10, 0],
                            rotate: isFront ? [0, 12, 0] : [0, -5, 0],
                            scaleX: 1,
                          }
                        : {
                            y: [0, -7, 0, -5, 0],
                            rotate: facingLeft ? [-2, -6, -2] : [2, 6, 2],
                            scaleX: facingLeft ? -1 : 1,
                          }
                    }
                    transition={
                      isSkirmish
                        ? {
                            duration: 0.55,
                            delay: i * 0.08,
                            repeat: 2,
                            ease: 'easeOut',
                          }
                        : {
                            duration: 0.72 + i * 0.06,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }
                    }
                    style={{
                      height: isFront ? 84 : 74,
                      width: 'auto',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 5px 8px rgba(0,0,0,0.68))',
                      display: 'block',
                    }}
                  />
                </div>
              );
            })}
          </motion.div>

          {/* Roaming Patrol Monster Encounter (appears during skirmish and bursts into coins!) */}
          <AnimatePresence>
            {isSkirmish && (
              <motion.div
                key="patrol_enemy"
                initial={{ opacity: 0, x: 42, scale: 0.75 }}
                animate={{ opacity: 1, x: [0, -12, 6, -8, 0], scale: 1 }}
                exit={{ opacity: 0, scale: 0.4, y: -16 }}
                transition={{ duration: 0.45 }}
                style={{
                  position: 'absolute',
                  right: 92,
                  bottom: 22,
                  zIndex: 7,
                  pointerEvents: 'none',
                }}
              >
                <img
                  src={assetUrl('assets/enemies/thorn_stalker.png')}
                  alt="Fera da Patrulha"
                  style={{
                    height: 76,
                    width: 'auto',
                    filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.75))',
                  }}
                />
                {/* Combat spark slash burst on roaming monster */}
                <motion.div
                  animate={{ scale: [0.5, 1.4, 0.6], opacity: [0.95, 0.2, 0.95] }}
                  transition={{ duration: 0.45, repeat: Infinity }}
                  style={{
                    position: 'absolute',
                    left: 8,
                    top: 12,
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle, rgba(255,240,170,0.95) 0%, rgba(140,242,255,0.5) 48%, transparent 72%)',
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Flying Gold Coins arcing from patrol skirmish straight into the Corner AFK Chest! */}
          <AnimatePresence>
            {isLootFlying &&
              [0, 1, 2].map((coinIdx) => (
                <motion.span
                  key={`coin_${coinIdx}`}
                  initial={{ left: '58%', bottom: 52, scale: 0.6, opacity: 1 }}
                  animate={{ left: '86%', bottom: 44, scale: [1.1, 0.7], opacity: [1, 1, 0] }}
                  transition={{
                    duration: 0.65,
                    delay: coinIdx * 0.12,
                    ease: 'easeInOut',
                  }}
                  style={{
                    position: 'absolute',
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, #fff5c2 0%, #f5b935 65%, #9a6008 100%)',
                    border: '1.5px solid #fff',
                    boxShadow: '0 0 12px #ffd86b',
                    zIndex: 15,
                    pointerEvents: 'none',
                  }}
                />
              ))}
          </AnimatePresence>

          {/* ILLUSTRATED 2.5D HD AFK TREASURE CHEST TUCKED NEATLY IN THE BOTTOM-RIGHT CORNER! */}
          <motion.button
            type="button"
            aria-label="Baú das Almas (AFK)"
            whileTap={{ scale: 0.9 }}
            onClick={() => setAfkModalOpen(true)}
            style={{
              position: 'absolute',
              right: 2,
              bottom: 6,
              zIndex: 14,
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Warm golden floor aura */}
            <div
              className="animate-pulse-aura"
              style={{
                position: 'absolute',
                bottom: 16,
                width: 82,
                height: 30,
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse, rgba(255, 224, 118, 0.85) 0%, rgba(217, 147, 38, 0.25) 60%, transparent 78%)',
                filter: 'blur(4px)',
                pointerEvents: 'none',
              }}
            />

            <motion.div
              key={chestPulseTick}
              initial={chestPulseTick > 0 ? { scale: 1 } : false}
              animate={
                chestPulseTick > 0
                  ? { scale: [1, 1.22, 0.94, 1.06, 1], rotate: [0, -6, 6, 0] }
                  : { y: [0, -3, 0] }
              }
              transition={
                chestPulseTick > 0
                  ? { duration: 0.5 }
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ position: 'relative' }}
            >
              <img
                src={assetUrl('assets/ui/icons/afk_chest.png')}
                alt="Baú das Almas"
                style={{
                  width: 78,
                  height: 78,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.75))',
                  display: 'block',
                }}
              />
              {afkPending.gold > 0 && (
                <span className="notif-dot" style={{ top: 4, right: 4 }}>
                  !
                </span>
              )}
            </motion.div>

            <span
              style={{
                marginTop: -6,
                padding: '2px 8px',
                borderRadius: 8,
                background: 'rgba(9, 11, 16, 0.92)',
                border: '1px solid #C9A45C',
                color: '#F1D28A',
                fontSize: 9.5,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 10px rgba(0,0,0,0.7)',
              }}
            >
              {formatAfkDuration(afkPending.cappedMinutes)} · +{formatNumber(afkPending.gold)}
            </span>
          </motion.button>
        </div>

        {/* Bottom Action Row: Mapa · Mochila · [INÍCIO] · Rápidas */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <MiniDockBtn
            icon={<IconCompass size={18} />}
            label="Mapa"
            onClick={() => setWorldMapOpen(true)}
          />
          <MiniDockBtn
            icon={<IconBackpack size={18} />}
            label="Mochila"
            onClick={() => navigate('inventory')}
          />

          <FantasyButton
            variant="gold"
            size="lg"
            disabled={!isStageUnlocked(activeStage.id)}
            onClick={() => openPreBattle(activeStage.id)}
            style={{
              flex: 1,
              padding: '12px 16px',
              fontSize: 15,
              letterSpacing: '0.08em',
            }}
          >
            <IconSwords size={17} />
            {isStageUnlocked(activeStage.id) ? 'INÍCIO' : 'BLOQUEADA'}
          </FantasyButton>

          <MiniDockBtn
            icon={<IconHourglass size={18} />}
            label="Rápidas"
            onClick={() => quickClaimAfk()}
          />
        </div>
      </div>

      {/* World Map Chapter Switcher Modal */}
      <AnimatePresence>
        {worldMapOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWorldMapOpen(false)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 60,
              background: 'rgba(12, 8, 5, 0.8)',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 14,
            }}
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="fantasy-panel"
              style={{
                width: '100%',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '10px 14px',
                  background: 'linear-gradient(180deg, rgba(17,28,44,0.96) 0%, rgba(9,11,16,0.96) 100%)',
                  borderBottom: '1px solid rgba(201,164,92,0.48)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  color: '#F1D28A',
                }}
              >
                <span className="font-display" style={{ fontSize: 14.5, fontWeight: 700 }}>
                  Mapa do Mundo de Elyndra
                </span>
                <button
                  type="button"
                  onClick={() => setWorldMapOpen(false)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    border: '1px solid rgba(201,164,92,0.5)',
                    background: 'rgba(9,11,16,0.85)',
                    color: '#F1D28A',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconClose size={14} />
                </button>
              </div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {CAMPAIGN_CHAPTERS.map((ch) => {
                  const clearedCount = ch.stages.filter((s) => isCleared(s.id)).length;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setChapterId(ch.id);
                        selectStage(ch.stages[0].id);
                        setWorldMapOpen(false);
                      }}
                      style={{
                        position: 'relative',
                        height: 84,
                        borderRadius: 13,
                        overflow: 'hidden',
                        border:
                          ch.id === chapter.id
                            ? '2.5px solid #32c6e6'
                            : '1.5px solid #8b6024',
                        cursor: 'pointer',
                        padding: 10,
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <img
                        src={ch.battlefieldBg}
                        alt={ch.name}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'linear-gradient(180deg, rgba(14,10,8,0.2) 0%, rgba(14,10,8,0.88) 100%)',
                        }}
                      />
                      <div style={{ position: 'relative', zIndex: 2 }}>
                        <div
                          className="font-display"
                          style={{ fontSize: 13.5, fontWeight: 700, color: '#ffe299' }}
                        >
                          {ch.name}
                        </div>
                        <div style={{ fontSize: 11, color: '#e6d3b3' }}>
                          {ch.regionSubtitle} · {clearedCount}/{ch.stages.length} fases
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FloatingRibbonBtn({
  icon,
  label,
  badge = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        position: 'relative',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        color: '#fff4dc',
        padding: 0,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 40,
          height: 40,
          borderRadius: 10,
          background: 'linear-gradient(180deg, rgba(17,28,44,0.95) 0%, rgba(9,11,16,0.96) 100%)',
          border: '1.5px solid #C9A45C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#F1D28A',
          boxShadow: '0 4px 14px rgba(0,0,0,0.7)',
        }}
      >
        {icon}
        {badge && <span className="notif-dot">!</span>}
      </div>
      <span
        style={{
          fontSize: 10,
          fontWeight: 800,
          textShadow: '0 1px 4px #000, 0 0 4px #000',
        }}
      >
        {label}
      </span>
    </button>
  );
}

function MiniDockBtn({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: 56,
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        color: '#fff4dc',
        padding: 0,
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          background: 'linear-gradient(180deg, rgba(17,28,44,0.95) 0%, rgba(9,11,16,0.96) 100%)',
          border: '1.5px solid #C9A45C',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#F1D28A',
          boxShadow: '0 4px 12px rgba(0,0,0,0.68)',
        }}
      >
        {icon}
      </div>
      <span style={{ fontSize: 9.5, fontWeight: 700, textShadow: '0 1px 3px #000' }}>
        {label}
      </span>
    </button>
  );
}
