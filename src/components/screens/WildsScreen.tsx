import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { IconStore, IconScroll, IconCompass } from '@/components/ui/ElyndraIcons';
import { QUESTS } from '@/data/quests/quests';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay } from '@/components/ui/FantasyPrimitives';

interface WildsLandmark {
  id: string;
  label: string;
  subtitle: string;
  left: string;
  top: string;
  width: string;
  height: string;
  glowColor: string;
  badge?: boolean;
  onClick: () => void;
}

export function WildsScreen() {
  const save = useGameStore((s) => s.save);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const claimDailyBounty = useGameStore((s) => s.claimDailyBounty);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Smooth interactive 3D tilt matching Cidadela
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springCfg = { stiffness: 110, damping: 18, mass: 0.8 };
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-6, 6]), springCfg);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [5, -5]), springCfg);
  const mistShiftX = useSpring(useTransform(rawX, [-0.5, 0.5], [14, -14]), springCfg);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setHoveredId(null);
  };

  const today = new Date().toISOString().slice(0, 10);
  const bountyReady = save.claimedBountiesDate !== today;
  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;

  const triggerLandmark = (id: string, action: () => void) => {
    AudioService.playClick();
    setActiveId(id);
    setTimeout(() => {
      setActiveId(null);
      action();
    }, 150);
  };

  // Coordinates aligned to the 5 painted architectural landmarks on wilds_map.png (900x1600)
  const landmarks: WildsLandmark[] = [
    {
      id: 'tower',
      label: 'Torre dos Ecos',
      subtitle: 'Desafio 1-4',
      left: '58%',
      top: '16.5%',
      width: '34%',
      height: '21%',
      glowColor: '#5eead4',
      onClick: () => openPreBattle('1-4'),
    },
    {
      id: 'rift',
      label: 'Fenda de Aethel',
      subtitle: 'Desafio 2-4',
      left: '23%',
      top: '36.5%',
      width: '36%',
      height: '22%',
      glowColor: '#c084fc',
      onClick: () => openPreBattle('2-4'),
    },
    {
      id: 'arena',
      label: 'Arena dos Guardiões',
      subtitle: 'Desafio 2-1',
      left: '74%',
      top: '37.5%',
      width: '38%',
      height: '21%',
      glowColor: '#ffe299',
      onClick: () => openPreBattle('2-1'),
    },
    {
      id: 'bounties',
      label: 'Quadro de Contratos',
      subtitle: bountyReady ? 'Coletar diária!' : 'Concluído hoje',
      left: '47%',
      top: '63%',
      width: '40%',
      height: '20%',
      glowColor: '#4ade80',
      badge: bountyReady,
      onClick: () => claimDailyBounty(),
    },
    {
      id: 'eclipse',
      label: 'Trono do Eclipse',
      subtitle: 'Chefe 3-4',
      left: '64%',
      top: '83.5%',
      width: '38%',
      height: '20%',
      glowColor: '#f87171',
      onClick: () => openPreBattle('3-4'),
    },
  ];

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#17232c',
        perspective: 1100,
      }}
    >
      {/* Top Floating Ribbons */}
      <div
        style={{
          position: 'absolute',
          top: 8,
          left: 10,
          right: 10,
          zIndex: 30,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          pointerEvents: 'none',
        }}
      >
        <CornerBtn
          icon={<IconStore size={17} />}
          label="Vendedores"
          onClick={() => setShopModalOpen(true)}
        />
        <div className="landmark-pill" style={{ padding: '4px 13px', fontSize: 11.5 }}>
          <IconCompass size={13} color="#4EA8FF" />
          Terras Selvagens
        </div>
        <CornerBtn
          icon={<IconScroll size={17} />}
          label="Missões"
          badge={claimableQuests > 0}
          onClick={() => setQuestsModalOpen(true)}
        />
      </div>

      {/* Unified Interactive 3D Adventure Valley Stage */}
      <motion.div
        style={{
          position: 'absolute',
          inset: -12,
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        <motion.div
          animate={{ y: [-3, 4, -3] }}
          transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Bespoke 3D Isometric Wilds Region Map */}
          <img
            src={assetUrl('assets/environments/wilds_map.png')}
            alt="Terras Selvagens de Elyndra"
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
              pointerEvents: 'none',
            }}
          />

          <AmbientParticlesOverlay count={16} color="#a5f3fc" />

          {/* 5 Integrated Clickable Architectural Landmarks */}
          {landmarks.map((lm) => {
            const isHighlighted = hoveredId === lm.id || activeId === lm.id;
            const isPressed = activeId === lm.id;

            return (
              <div
                key={lm.id}
                style={{
                  position: 'absolute',
                  left: lm.left,
                  top: lm.top,
                  width: lm.width,
                  height: lm.height,
                  transform: 'translate(-50%, -50%)',
                  zIndex: isHighlighted ? 18 : 10,
                }}
              >
                <motion.button
                  type="button"
                  aria-label={lm.label}
                  onMouseEnter={() => setHoveredId(lm.id)}
                  onMouseLeave={() => setHoveredId((c) => (c === lm.id ? null : c))}
                  onClick={() => triggerLandmark(lm.id, lm.onClick)}
                  animate={
                    isPressed
                      ? { scale: 1.07 }
                      : isHighlighted
                        ? { scale: 1.035 }
                        : { scale: 1 }
                  }
                  transition={{ duration: 0.16 }}
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    outline: 'none',
                  }}
                >
                  {/* Integrated building glow aura */}
                  <motion.div
                    animate={{
                      opacity: isHighlighted ? 0.78 : [0.16, 0.34, 0.16],
                      scale: isHighlighted ? 1.08 : [0.96, 1.04, 0.96],
                    }}
                    transition={
                      isHighlighted
                        ? { duration: 0.18 }
                        : { duration: 3.1, repeat: Infinity, ease: 'easeInOut' }
                    }
                    style={{
                      position: 'absolute',
                      inset: '8% 10%',
                      borderRadius: '50%',
                      background: `radial-gradient(ellipse at center, ${lm.glowColor}88 0%, ${lm.glowColor}26 48%, transparent 74%)`,
                      filter: 'blur(6px)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Subtle rising elemental motes on the landmark */}
                  <LandmarkMotes color={lm.glowColor} />

                  {/* Carved wood-and-gold architectural plaque anchored to landmark base */}
                  <div
                    style={{
                      position: 'relative',
                      marginBottom: -2,
                      padding: '3px 9px',
                      borderRadius: 8,
                      background: isHighlighted
                        ? 'linear-gradient(180deg, rgba(28, 44, 68, 0.96) 0%, rgba(12, 18, 29, 0.98) 100%)'
                        : 'linear-gradient(180deg, rgba(17, 28, 44, 0.92) 0%, rgba(9, 11, 16, 0.96) 100%)',
                      border: isHighlighted
                        ? `1.5px solid ${lm.glowColor}`
                        : '1.5px solid rgba(201, 164, 92, 0.8)',
                      boxShadow: isHighlighted
                        ? `0 4px 16px rgba(0,0,0,0.75), 0 0 14px ${lm.glowColor}88`
                        : '0 3px 10px rgba(0,0,0,0.72)',
                      textAlign: 'center',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <div
                      className="font-display"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        color: '#fff6e0',
                        whiteSpace: 'nowrap',
                        textShadow: '0 1px 3px #000',
                        lineHeight: 1.15,
                      }}
                    >
                      {lm.label}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: lm.badge ? '#86efac' : '#e6cfa3',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {lm.subtitle}
                    </div>
                    {lm.badge && <span className="notif-dot">!</span>}
                  </div>
                </motion.button>
              </div>
            );
          })}
        </motion.div>

        {/* Soft Parallax Valley Mist */}
        <motion.div
          style={{
            position: 'absolute',
            left: '-10%',
            right: '-10%',
            bottom: '-2%',
            height: '13%',
            x: mistShiftX,
            background:
              'radial-gradient(ellipse at 25% 85%, rgba(190,235,245,0.34) 0%, transparent 56%), radial-gradient(ellipse at 80% 90%, rgba(220,245,250,0.28) 0%, transparent 58%)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      </motion.div>
    </div>
  );
}

function LandmarkMotes({ color }: { color: string }) {
  const pts = [
    { left: '35%', bottom: '42%', delay: 0.1 },
    { left: '54%', bottom: '58%', delay: 0.9 },
    { left: '68%', bottom: '45%', delay: 1.6 },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {pts.map((p, i) => (
        <motion.span
          key={i}
          animate={{ y: [0, -22], opacity: [0, 0.92, 0], scale: [0.5, 1.05, 0.2] }}
          transition={{ duration: 2.4, delay: p.delay, repeat: Infinity, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: p.left,
            bottom: p.bottom,
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: color,
            boxShadow: `0 0 10px ${color}, 0 0 4px #fff`,
          }}
        />
      ))}
    </div>
  );
}

function CornerBtn({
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
        pointerEvents: 'auto',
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
          boxShadow: '0 4px 12px rgba(0,0,0,0.68)',
        }}
      >
        {icon}
        {badge && <span className="notif-dot">!</span>}
      </div>
      <span style={{ fontSize: 10, fontWeight: 800, textShadow: '0 1px 4px #000' }}>
        {label}
      </span>
    </button>
  );
}
