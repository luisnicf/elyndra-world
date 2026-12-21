import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { IconStore, IconScroll } from '@/components/ui/ElyndraIcons';
import { QUESTS } from '@/data/quests/quests';
import { calculateAfkRewards } from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay } from '@/components/ui/FantasyPrimitives';

interface CitadelBuilding {
  id: string;
  label: string;
  left: string;
  top: string;
  width: string;
  height: string;
  glowColor: string;
  plaqueOffsetY?: number;
  badge?: boolean;
  sparkleType: 'arcane' | 'gold' | 'emerald' | 'crystal' | 'ember';
  onClick: () => void;
}

export function CitadelScreen() {
  const save = useGameStore((s) => s.save);
  const navigate = useGameStore((s) => s.navigate);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const setAfkModalOpen = useGameStore((s) => s.setAfkModalOpen);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Smooth interactive 3D floating-island perspective tilt
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springCfg = { stiffness: 110, damping: 18, mass: 0.8 };
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-7, 7]), springCfg);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [6, -6]), springCfg);
  const cloudShiftX = useSpring(useTransform(rawX, [-0.5, 0.5], [14, -14]), springCfg);
  const cloudShiftY = useSpring(useTransform(rawY, [-0.5, 0.5], [8, -8]), springCfg);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setHoveredId(null);
  };

  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;
  const canSummon = save.resources.astralCrystals >= 250;
  const afkPending = calculateAfkRewards(
    save.afk,
    save.campaign.completedStages.length
  );

  const triggerBuilding = (id: string, action: () => void) => {
    AudioService.playClick();
    setActiveId(id);
    setTimeout(() => {
      setActiveId(null);
      action();
    }, 150);
  };

  // Coordinates mathematically mapped to the rendered 464x664 cover frame of citadel_island.png (900x1600)
  const buildings: CitadelBuilding[] = [
    {
      id: 'altar',
      label: 'Altar das Almas',
      left: '50%',
      top: '18.5%',
      width: '30%',
      height: '20%',
      glowColor: '#c084fc',
      badge: canSummon,
      sparkleType: 'arcane',
      onClick: () => navigate('summon'),
    },
    {
      id: 'temple',
      label: 'Templo da Ascensão',
      left: '23%',
      top: '32.5%',
      width: '34%',
      height: '23%',
      glowColor: '#ffe299',
      sparkleType: 'gold',
      onClick: () => navigate('heroes'),
    },
    {
      id: 'chronicles',
      label: 'Crônicas',
      left: '76%',
      top: '34%',
      width: '34%',
      height: '23%',
      glowColor: '#4ade80',
      sparkleType: 'emerald',
      onClick: () => openHeroDetail('auren'),
    },
    {
      id: 'fountain',
      label: 'Fonte das Almas',
      left: '50%',
      top: '51.5%',
      width: '32%',
      height: '16%',
      glowColor: '#8cf2ff',
      badge: afkPending.gold > 0,
      sparkleType: 'crystal',
      onClick: () => setAfkModalOpen(true),
    },
    {
      id: 'market',
      label: 'Mercado Solar',
      left: '24%',
      top: '65.5%',
      width: '36%',
      height: '20%',
      glowColor: '#fbbf24',
      sparkleType: 'gold',
      onClick: () => setShopModalOpen(true),
    },
    {
      id: 'forge',
      label: 'Forja & Mochila',
      left: '74%',
      top: '67.5%',
      width: '34%',
      height: '20%',
      glowColor: '#fb923c',
      sparkleType: 'ember',
      onClick: () => navigate('inventory'),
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
        background: 'linear-gradient(180deg, #4b86be 0%, #99bedb 48%, #d7c7b5 100%)',
        perspective: 1100,
      }}
    >
      {/* Top Floating Ribbons (Vendedores & Missões) */}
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
        <CornerRibbon
          icon={<IconStore size={17} />}
          label="Vendedores"
          onClick={() => setShopModalOpen(true)}
        />

        <div
          className="landmark-pill"
          style={{
            padding: '4px 13px',
            fontSize: 11.5,
            boxShadow: '0 6px 18px rgba(0,0,0,0.55)',
          }}
        >
          Cidadela de Elyndra
        </div>

        <CornerRibbon
          icon={<IconScroll size={17} />}
          label="Missões"
          badge={claimableQuests > 0}
          onClick={() => setQuestsModalOpen(true)}
        />
      </div>

      {/* Unified Interactive 3D Floating Sky-Island Stage */}
      <motion.div
        style={{
          position: 'absolute',
          inset: -12,
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Gentle continuous 3D floating levitation of the entire sky-island + its integrated buildings */}
        <motion.div
          animate={{ y: [-4, 5, -4] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Bespoke 3D Isometric Floating Sky-Island Painting */}
          <img
            src={assetUrl('assets/environments/main_hub/citadel_island.png')}
            alt="Ilha Flutuante 3D — Cidadela de Elyndra"
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center center',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          />

          {/* Subtle golden daylight atmospheric motes */}
          <AmbientParticlesOverlay count={16} color="#fff2c2" />

          {/* Integrated Architectural Building Hitboxes (part of the 3D island itself!) */}
          {buildings.map((b) => {
            const isHighlighted = hoveredId === b.id || activeId === b.id;
            const isPressed = activeId === b.id;

            return (
              <div
                key={b.id}
                style={{
                  position: 'absolute',
                  left: b.left,
                  top: b.top,
                  width: b.width,
                  height: b.height,
                  transform: 'translate(-50%, -50%)',
                  zIndex: isHighlighted ? 18 : 10,
                }}
              >
                <motion.button
                  type="button"
                  aria-label={b.label}
                  onMouseEnter={() => setHoveredId(b.id)}
                  onMouseLeave={() => setHoveredId((curr) => (curr === b.id ? null : curr))}
                  onClick={() => triggerBuilding(b.id, b.onClick)}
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
                {/* Soft architectural aura integrated onto the building itself */}
                <motion.div
                  animate={{
                    opacity: isHighlighted ? 0.78 : [0.16, 0.34, 0.16],
                    scale: isHighlighted ? 1.08 : [0.96, 1.04, 0.96],
                  }}
                  transition={
                    isHighlighted
                      ? { duration: 0.18 }
                      : { duration: 3.0, repeat: Infinity, ease: 'easeInOut' }
                  }
                  style={{
                    position: 'absolute',
                    inset: '6% 8%',
                    borderRadius: '50%',
                    background: `radial-gradient(ellipse at center, ${b.glowColor}88 0%, ${b.glowColor}26 48%, transparent 74%)`,
                    filter: 'blur(6px)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Living localized elemental sparkles rising directly from the building */}
                <BuildingSparkles color={b.glowColor} type={b.sparkleType} />

                {/* Architectural Wood & Gold Nameplate Plaque anchored to the building's base */}
                <div
                  style={{
                    position: 'relative',
                    marginBottom: -4,
                    padding: '3px 9px',
                    borderRadius: 8,
                    background: isHighlighted
                      ? 'linear-gradient(180deg, rgba(28, 44, 68, 0.96) 0%, rgba(12, 18, 29, 0.98) 100%)'
                      : 'linear-gradient(180deg, rgba(17, 28, 44, 0.9) 0%, rgba(9, 11, 16, 0.95) 100%)',
                    border: isHighlighted
                      ? `1.5px solid ${b.glowColor}`
                      : '1.5px solid rgba(201, 164, 92, 0.78)',
                    boxShadow: isHighlighted
                      ? `0 4px 16px rgba(0,0,0,0.75), 0 0 14px ${b.glowColor}88`
                      : '0 3px 10px rgba(0,0,0,0.72)',
                    color: '#EDE8DC',
                    fontFamily: 'var(--font-display)',
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: '0.02em',
                    whiteSpace: 'nowrap',
                    textShadow: '0 1px 3px #000',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {b.label}
                  {b.badge && <span className="notif-dot">!</span>}
                </div>
              </motion.button>
              </div>
            );
          })}
        </motion.div>

        {/* Soft Parallax Foreground Sky-Cloud Wisps drifting gently below the floating island */}
        <motion.div
          style={{
            position: 'absolute',
            left: '-10%',
            right: '-10%',
            bottom: '-2%',
            height: '16%',
            x: cloudShiftX,
            y: cloudShiftY,
            background:
              'radial-gradient(ellipse at 25% 85%, rgba(255,248,236,0.55) 0%, transparent 55%), radial-gradient(ellipse at 78% 90%, rgba(255,244,228,0.52) 0%, transparent 58%)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      </motion.div>
    </div>
  );
}

function BuildingSparkles({
  color,
  type,
}: {
  color: string;
  type: CitadelBuilding['sparkleType'];
}) {
  const dots =
    type === 'ember'
      ? [
          { left: '54%', bottom: '58%', delay: 0 },
          { left: '58%', bottom: '66%', delay: 0.7 },
          { left: '50%', bottom: '62%', delay: 1.4 },
        ]
      : [
          { left: '34%', bottom: '42%', delay: 0.2 },
          { left: '52%', bottom: '56%', delay: 0.9 },
          { left: '66%', bottom: '44%', delay: 1.6 },
        ];

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {dots.map((d, i) => (
        <motion.span
          key={i}
          animate={{
            y: [0, -24],
            opacity: [0, 0.95, 0],
            scale: [0.5, 1.1, 0.2],
          }}
          transition={{
            duration: 2.3,
            delay: d.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
          style={{
            position: 'absolute',
            left: d.left,
            bottom: d.bottom,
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

function CornerRibbon({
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
          boxShadow: '0 4px 12px rgba(0,0,0,0.65)',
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
