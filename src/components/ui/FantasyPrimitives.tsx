import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Sparkles, Sun, Leaf, Moon, Orbit, Check, Lock } from 'lucide-react';
import { ptBR } from '@/i18n/pt-BR';
import type { FactionId, HeroDefinition, HeroInstance, Rarity } from '@/types/game';

export function OrnatePanel({
  children,
  className = '',
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`fantasy-panel ${className}`} style={style}>
      {children}
    </div>
  );
}

export function FantasyButton({
  children,
  variant = 'gold',
  size = 'md',
  className = '',
  disabled,
  onClick,
  type = 'button',
  style,
}: {
  children: React.ReactNode;
  variant?: 'gold' | 'crystal' | 'emerald' | 'astral' | 'ghost' | 'crimson';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  style?: React.CSSProperties;
}) {
  const variantClass =
    variant === 'gold'
      ? ''
      : variant === 'crystal'
        ? 'fantasy-btn-crystal'
        : variant === 'emerald'
          ? 'fantasy-btn-emerald'
          : variant === 'astral'
            ? 'fantasy-btn-astral'
            : variant === 'crimson'
              ? 'fantasy-btn-crimson'
              : 'fantasy-btn-ghost';

  const pad =
    size === 'sm'
      ? { padding: '7px 12px', fontSize: '12px' }
      : size === 'lg'
        ? { padding: '13px 24px', fontSize: '16px' }
        : { padding: '10px 16px', fontSize: '13px' };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`fantasy-btn ${variantClass} ${className}`}
      style={{ ...pad, ...style }}
    >
      {children}
    </button>
  );
}

export const FACTION_META: Record<
  FactionId,
  { color: string; bg: string; ring: string; icon: React.ReactNode }
> = {
  solaris: {
    color: '#ffe299',
    bg: 'radial-gradient(circle, #d99326 0%, #7d4c0f 100%)',
    ring: '#f5d170',
    icon: <Sun size={13} />,
  },
  sylvan: {
    color: '#8ef5be',
    bg: 'radial-gradient(circle, #21a66a 0%, #0f5737 100%)',
    ring: '#5ee8a2',
    icon: <Leaf size={13} />,
  },
  arcanum: {
    color: '#dfb8ff',
    bg: 'radial-gradient(circle, #7c3aed 0%, #3d157a 100%)',
    ring: '#c084fc',
    icon: <Moon size={13} />,
  },
  astral: {
    color: '#a3e4ff',
    bg: 'radial-gradient(circle, #2682c4 0%, #113e69 100%)',
    ring: '#7dd3fc',
    icon: <Orbit size={13} />,
  },
};

export function FactionBadge({
  faction,
  compact = false,
}: {
  faction: FactionId;
  compact?: boolean;
}) {
  const m = FACTION_META[faction];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: compact ? '3px' : '3px 8px',
        borderRadius: 999,
        fontSize: compact ? 10 : 11,
        fontWeight: 700,
        color: m.color,
        background: m.bg,
        border: `1.5px solid ${m.ring}`,
        boxShadow: '0 1px 4px rgba(0,0,0,0.55)',
      }}
    >
      {m.icon}
      {!compact && ptBR.factions[faction]}
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  const styles: Record<Rarity, { color: string; bg: string }> = {
    legendary: { color: '#ffe6a3', bg: 'rgba(186, 130, 32, 0.34)' },
    epic: { color: '#e2c4ff', bg: 'rgba(124, 58, 237, 0.32)' },
    rare: { color: '#a8d5ff', bg: 'rgba(37, 99, 235, 0.3)' },
  };
  return (
    <span
      className="font-display"
      style={{
        fontSize: 10,
        fontWeight: 700,
        padding: '2px 7px',
        borderRadius: 6,
        color: styles[rarity].color,
        background: styles[rarity].bg,
        border: `1px solid ${styles[rarity].color}66`,
        textTransform: 'uppercase',
      }}
    >
      {ptBR.rarities[rarity]}
    </span>
  );
}

export function RarityStars({
  stars,
  size = 11,
  crimson = false,
}: {
  stars: number;
  size?: number;
  crimson?: boolean;
}) {
  const fill = crimson ? '#ff5f6d' : '#ffd86b';
  const stroke = crimson ? '#7f1d1d' : '#784808';
  return (
    <span style={{ display: 'inline-flex', gap: 1, alignItems: 'center' }}>
      {Array.from({ length: stars }).map((_, idx) => (
        <Star key={idx} size={size} fill={fill} color={stroke} strokeWidth={1.6} />
      ))}
    </span>
  );
}

/**
 * Compact Crest-framed Hero Tile (inspired by classic warm-parchment AFK hero grids)
 */
export function CrestHeroTile({
  hero,
  instance,
  deployed = false,
  selected = false,
  onClick,
}: {
  hero: HeroDefinition;
  instance: HeroInstance;
  deployed?: boolean;
  selected?: boolean;
  onClick?: () => void;
}) {
  const locked = !instance.unlocked;

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className={`crest-card rarity-${hero.rarity}`}
      style={{
        display: 'block',
        width: '100%',
        height: 98,
        padding: 0,
        cursor: 'pointer',
        textAlign: 'left',
        borderColor: selected ? '#8cf2ff' : undefined,
        filter: locked ? 'grayscale(0.82) brightness(0.72)' : 'none',
      }}
    >
      <img
        src={hero.assets.portrait}
        alt={hero.name}
        loading="lazy"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center top',
        }}
      />

      {/* Top gradient + Level + Faction emblem */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '3px 4px 10px',
          background: 'linear-gradient(180deg, rgba(16,10,8,0.86) 0%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <FactionBadge faction={hero.faction} compact />
        <span
          style={{
            fontSize: 10,
            fontWeight: 800,
            color: '#fff4d6',
            textShadow: '0 1px 3px #000, 0 0 2px #000',
          }}
        >
          Nv.{instance.level}
        </span>
      </div>

      {/* Deployed green checkmark */}
      {deployed && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(12, 30, 18, 0.32)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'rgba(34, 197, 94, 0.92)',
              border: '2px solid #dcfce7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.6)',
            }}
          >
            <Check size={18} color="#fff" strokeWidth={3.2} />
          </div>
        </div>
      )}

      {/* Locked overlay */}
      {locked && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'rgba(18, 12, 10, 0.85)',
              border: '1.5px solid #e0b65c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffe299',
            }}
          >
            <Lock size={13} />
          </div>
        </div>
      )}

      {/* Bottom Name & Stars Ribbon */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '12px 3px 4px',
          background: 'linear-gradient(180deg, transparent 0%, rgba(15,10,8,0.92) 62%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <RarityStars stars={instance.stars} size={9} crimson={instance.stars >= 2} />
        <span
          className="font-display"
          style={{
            fontSize: 9.5,
            fontWeight: 700,
            color: '#fff4dc',
            lineHeight: 1.15,
            marginTop: 1,
            textShadow: '0 1px 2px #000',
          }}
        >
          {hero.name}
        </span>
      </div>
    </motion.button>
  );
}

/**
 * Circular Medallion Faction Filter Bar (wood-framed bottom pill tray)
 */
export function FactionMedallionBar({
  value,
  onChange,
}: {
  value: FactionId | 'all';
  onChange: (next: FactionId | 'all') => void;
}) {
  const items: { id: FactionId | 'all'; label: string; icon?: React.ReactNode; bg: string; ring: string }[] = [
    {
      id: 'all',
      label: 'ALL',
      bg: 'radial-gradient(circle, #5e442c 0%, #2a1c12 100%)',
      ring: '#ffe299',
    },
    { id: 'solaris', label: 'Solar', icon: FACTION_META.solaris.icon, bg: FACTION_META.solaris.bg, ring: FACTION_META.solaris.ring },
    { id: 'sylvan', label: 'Silvestre', icon: FACTION_META.sylvan.icon, bg: FACTION_META.sylvan.bg, ring: FACTION_META.sylvan.ring },
    { id: 'arcanum', label: 'Arcano', icon: FACTION_META.arcanum.icon, bg: FACTION_META.arcanum.bg, ring: FACTION_META.arcanum.ring },
    { id: 'astral', label: 'Astral', icon: FACTION_META.astral.icon, bg: FACTION_META.astral.bg, ring: FACTION_META.astral.ring },
  ];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: '6px 12px',
        borderRadius: 999,
        background: 'linear-gradient(180deg, #4b3321 0%, #2b1c12 100%)',
        border: '1.5px solid #b88b4a',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5), 0 3px 10px rgba(0,0,0,0.35)',
      }}
    >
      {items.map((it) => {
        const active = value === it.id;
        return (
          <button
            key={it.id}
            type="button"
            aria-label={it.label}
            onClick={() => onChange(it.id)}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: it.bg,
              border: active ? `2.5px solid #fff3c4` : `1.5px solid ${it.ring}88`,
              boxShadow: active ? `0 0 12px ${it.ring}` : 'none',
              color: '#fff6e5',
              fontWeight: 800,
              fontSize: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transform: active ? 'scale(1.1)' : 'scale(0.95)',
              transition: 'transform 0.14s ease, box-shadow 0.14s ease',
            }}
          >
            {it.icon ?? it.label}
          </button>
        );
      })}
    </div>
  );
}

export function AmbientParticlesOverlay({
  count = 14,
  color = '#ffe299',
}: {
  count?: number;
  color?: string;
}) {
  const motes = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: `${(i * 37 + 11) % 94}%`,
        bottom: `${(i * 23) % 65}%`,
        size: 3 + (i % 4) * 1.5,
        duration: 4.5 + (i % 5) * 1.1,
        delay: (i % 6) * 0.7,
      })),
    [count]
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    >
      {motes.map((m, idx) => (
        <span
          key={idx}
          style={{
            position: 'absolute',
            left: m.left,
            bottom: m.bottom,
            width: m.size,
            height: m.size,
            borderRadius: '50%',
            background: color,
            boxShadow: `0 0 ${m.size * 3}px ${color}`,
            animation: `moteDrift ${m.duration}s linear ${m.delay}s infinite`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}

export function ToastBanner({
  toast,
}: {
  toast: { id: string; text: string; tone: 'gold' | 'emerald' | 'crimson' | 'astral' } | null;
}) {
  const toneColors = {
    gold: { border: '#ffe299', color: '#ffefc2' },
    emerald: { border: '#4ade80', color: '#bbf7d0' },
    crimson: { border: '#f87171', color: '#fecaca' },
    astral: { border: '#93c5fd', color: '#dbeafe' },
  };

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          style={{
            position: 'absolute',
            top: 64,
            left: 16,
            right: 16,
            zIndex: 95,
            pointerEvents: 'none',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 16px',
              borderRadius: 12,
              background: 'rgba(34, 22, 14, 0.96)',
              border: `1.5px solid ${toneColors[toast.tone].border}`,
              color: toneColors[toast.tone].color,
              fontSize: 12.5,
              fontWeight: 700,
              boxShadow: '0 10px 28px rgba(0,0,0,0.65)',
            }}
          >
            <Sparkles size={14} />
            {toast.text}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
