import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Swords,
  Gift,
  Hourglass,
  Map as MapIcon,
  Backpack,
  Store,
  ScrollText,
  Lock,
  Check,
  Crown,
  X,
} from 'lucide-react';
import { HERO_MAP } from '@/data/heroes/heroes';
import { QUESTS } from '@/data/quests/quests';
import { ALL_STAGES, CAMPAIGN_CHAPTERS, STAGE_MAP } from '@/data/stages/campaign';
import { calculateAfkRewards, formatAfkDuration } from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { formatNumber } from '@/utils/stats';
import { AmbientParticlesOverlay, FantasyButton } from '@/components/ui/FantasyPrimitives';

// Winding stage node coordinates on the vertical illustrated Campaign Map
const NODE_POSITIONS: { left: string; top: string }[] = [
  { left: '58%', top: '53%' }, // Stage X-1
  { left: '36%', top: '42%' }, // Stage X-2
  { left: '62%', top: '31%' }, // Stage X-3
  { left: '46%', top: '18%' }, // Stage X-4 (Boss)
];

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

  const activeStage = STAGE_MAP[selectedStageId] ?? STAGE_MAP[save.campaign.highestStageId] ?? ALL_STAGES[0];
  const [chapterId, setChapterId] = useState(activeStage.chapterId);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(id);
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
      {/* Full-bleed Painted Campaign World Map */}
      <motion.img
        key={chapter.id}
        src={
          chapter.id === 1
            ? assetUrl('assets/ui/backgrounds/campaign_map.png')
            : chapter.battlefieldBg
        }
        alt={chapter.name}
        initial={{ scale: 1.06, opacity: 0.7 }}
        animate={{ scale: 1.02, opacity: 1 }}
        transition={{ duration: 0.6 }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />

      {/* Atmospheric vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(16,12,10,0.52) 0%, rgba(16,12,10,0.12) 45%, rgba(14,10,8,0.88) 100%)',
          zIndex: 1,
        }}
      />

      <AmbientParticlesOverlay count={16} color="#ffe299" />

      {/* Top Floating Ribbons: Vendedores (left) · Chapter Banner (center) · Missões (right) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '10px 10px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <FloatingRibbonBtn
          icon={<Store size={19} />}
          label="Vendedores"
          onClick={() => setShopModalOpen(true)}
        />

        <div
          className="landmark-pill"
          style={{
            padding: '5px 12px',
            flexDirection: 'column',
            gap: 1,
            textAlign: 'center',
          }}
        >
          <span style={{ fontSize: 11, color: '#ffe299' }}>{chapter.name}</span>
          <span style={{ fontSize: 9.5, fontFamily: 'var(--font-body)', color: '#e6d3b3', fontWeight: 500 }}>
            Fase {activeStage.id} · {activeStage.name}
          </span>
        </div>

        <FloatingRibbonBtn
          icon={<ScrollText size={19} />}
          label="Missões"
          badge={claimableQuests > 0}
          onClick={() => setQuestsModalOpen(true)}
        />
      </div>

      {/* Interactive Winding Stage Path on the Map */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
        {/* Dotted Golden Path connecting the 4 nodes */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <path
            d="M 58 53 Q 42 49 36 42 T 62 31 T 46 18"
            fill="none"
            stroke="#ffe299"
            strokeWidth="0.7"
            strokeDasharray="1.6 1.6"
            opacity="0.85"
          />
        </svg>

        {chapter.stages.map((st, idx) => {
          const pos = NODE_POSITIONS[idx] ?? NODE_POSITIONS[0];
          const unlocked = isStageUnlocked(st.id);
          const cleared = isCleared(st.id);
          const isSelected = activeStage.id === st.id;

          return (
            <motion.button
              key={st.id}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                selectStage(st.id);
                if (unlocked) {
                  AudioService.playClick();
                }
              }}
              style={{
                position: 'absolute',
                left: pos.left,
                top: pos.top,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'auto',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
              }}
            >
              {/* Active pulsing avatar medallion on selected stage */}
              {isSelected ? (
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    border: '2.5px solid #8cf2ff',
                    boxShadow: '0 0 18px rgba(140, 242, 255, 0.85), 0 4px 12px rgba(0,0,0,0.7)',
                    overflow: 'hidden',
                    background: '#22182e',
                  }}
                >
                  <img
                    src={activeHeroes[0]?.assets.portrait ?? assetUrl('assets/characters/auren/portrait.png')}
                    alt="Fase Atual"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </motion.div>
              ) : (
                <div
                  style={{
                    width: st.isBossStage ? 38 : 32,
                    height: st.isBossStage ? 38 : 32,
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
                    <Lock size={13} />
                  ) : cleared ? (
                    <Check size={15} strokeWidth={3} />
                  ) : st.isBossStage ? (
                    <Crown size={16} color="#ffe299" />
                  ) : (
                    <Swords size={14} />
                  )}
                </div>
              )}

              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 99,
                  background: isSelected
                    ? 'rgba(20, 121, 166, 0.94)'
                    : 'rgba(24, 15, 10, 0.86)',
                  border: `1px solid ${isSelected ? '#8cf2ff' : '#c29452'}`,
                  color: '#fff6e5',
                  fontSize: 10.5,
                  fontWeight: 800,
                  textShadow: '0 1px 2px #000',
                }}
              >
                {st.id}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Live 5-Hero Camp + Glowing AFK Gold Chest + Crystal "Início" Action Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '0 10px 10px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Live 5-Hero Squad Gathering + Glowing AFK Treasure Chest */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 158,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            marginBottom: 8,
          }}
        >
          {/* 5 active heroes standing & breathing around camp */}
          <div
            style={{
              position: 'absolute',
              bottom: 22,
              left: 8,
              right: 8,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-end',
              gap: -8,
              pointerEvents: 'none',
            }}
          >
            {activeHeroes.map((h, i) => (
              <motion.img
                key={h.id}
                src={h.assets.combat}
                alt={h.name}
                animate={{
                  y: [0, i % 2 === 0 ? -7 : -5, 0],
                  rotate: [i % 2 === 0 ? -1.5 : 1.5, i % 2 === 0 ? 1.5 : -1.5, i % 2 === 0 ? -1.5 : 1.5],
                }}
                transition={{
                  duration: 2.1 + i * 0.25,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{
                  height: i === 2 ? 124 : 110,
                  width: 'auto',
                  marginLeft: i === 0 ? 0 : -18,
                  filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.8))',
                  zIndex: i === 2 ? 4 : 3 - Math.abs(i - 2),
                }}
              />
            ))}
          </div>

          {/* Interactive Glowing Golden AFK Chest sitting on coin glow */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setAfkModalOpen(true)}
            style={{
              position: 'relative',
              zIndex: 8,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: 0,
            }}
          >
            <div
              className="animate-pulse-aura"
              style={{
                position: 'absolute',
                bottom: 2,
                width: 150,
                height: 36,
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse, rgba(255, 220, 102, 0.85) 0%, rgba(217, 147, 38, 0.35) 55%, transparent 75%)',
                filter: 'blur(3px)',
              }}
            />
            <motion.div
              animate={{ scale: [1, 1.07, 1], rotate: [0, -2.5, 2.5, 0] }}
              transition={{ duration: 2.1, repeat: Infinity }}
              style={{
                position: 'relative',
                width: 64,
                height: 50,
                borderRadius: 14,
                background:
                  'linear-gradient(180deg, #ffe799 0%, #dfa032 55%, #8f5710 100%)',
                border: '2.5px solid #fff3c4',
                boxShadow:
                  '0 6px 18px rgba(0,0,0,0.75), 0 0 24px rgba(255, 224, 118, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#472503',
              }}
            >
              <Gift size={28} strokeWidth={2.2} />
              {afkPending.gold > 0 && <span className="notif-dot">!</span>}
            </motion.div>
            <span
              style={{
                marginTop: 3,
                padding: '2px 9px',
                borderRadius: 99,
                background: 'rgba(24, 15, 10, 0.9)',
                border: '1px solid #e0b65c',
                color: '#ffe299',
                fontSize: 10,
                fontWeight: 800,
              }}
            >
              Baú AFK · {formatAfkDuration(afkPending.cappedMinutes)} (+{formatNumber(afkPending.gold)})
            </span>
          </motion.button>
        </div>

        {/* Bottom Iconic Action Row: Mapa do Mundo · Mochila · [INÍCIO] · Recompensas Rápidas */}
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
            icon={<MapIcon size={18} />}
            label="Mapa"
            onClick={() => setWorldMapOpen(true)}
          />
          <MiniDockBtn
            icon={<Backpack size={18} />}
            label="Mochila"
            onClick={() => navigate('inventory')}
          />

          <FantasyButton
            variant="crystal"
            size="lg"
            disabled={!isStageUnlocked(activeStage.id)}
            onClick={() => openPreBattle(activeStage.id)}
            style={{
              flex: 1,
              padding: '12px 16px',
              fontSize: 16,
              letterSpacing: '0.06em',
            }}
          >
            <Swords size={18} />
            {isStageUnlocked(activeStage.id) ? 'Início' : 'Bloqueada'}
          </FantasyButton>

          <MiniDockBtn
            icon={<Hourglass size={18} />}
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
              className="parchment-surface"
              style={{
                width: '100%',
                borderRadius: 18,
                border: '2.5px solid #9c7444',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '10px 14px',
                  background: 'linear-gradient(180deg, #4b311e 0%, #2c1c12 100%)',
                  borderBottom: '2px solid #b5894a',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  color: '#ffe299',
                }}
              >
                <span className="font-display" style={{ fontSize: 15, fontWeight: 700 }}>
                  Mapa do Mundo de Elyndra
                </span>
                <button
                  type="button"
                  onClick={() => setWorldMapOpen(false)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    border: '1px solid #b5894a',
                    background: 'rgba(20,12,8,0.75)',
                    color: '#ffe299',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={15} />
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
                        <div className="font-display" style={{ fontSize: 13.5, fontWeight: 700, color: '#ffe299' }}>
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
          width: 42,
          height: 42,
          borderRadius: 12,
          background: 'linear-gradient(180deg, #5e3e27 0%, #2f1e13 100%)',
          border: '2px solid #e0b65c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffe299',
          boxShadow: '0 4px 12px rgba(0,0,0,0.65)',
        }}
      >
        {icon}
        {badge && <span className="notif-dot">!</span>}
      </div>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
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
          borderRadius: 12,
          background: 'linear-gradient(180deg, #5c3c24 0%, #2b1b11 100%)',
          border: '1.5px solid #d9ab5b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffe299',
          boxShadow: '0 4px 10px rgba(0,0,0,0.6)',
        }}
      >
        {icon}
      </div>
      <span
        style={{
          fontSize: 9.5,
          fontWeight: 700,
          textShadow: '0 1px 3px #000',
        }}
      >
        {label}
      </span>
    </button>
  );
}
