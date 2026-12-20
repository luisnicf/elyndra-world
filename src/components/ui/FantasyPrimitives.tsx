import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Sparkles, Sun, Leaf, Moon, Orbit } from 'lucide-react';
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
  variant?: 'gold' | 'emerald' | 'astral' | 'ghost' | 'crimson';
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
        ? { padding: '14px 24px', fontSize: '15px' }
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

export function FactionBadge({ faction, compact = false }: { faction: FactionId; compact?: boolean }) {
  const meta: Record<FactionId, { color: string; bg: string; icon: React.ReactNode }> = {
    solaris: {
      color: '#f5d88e',
      bg: 'rgba(216, 178, 102, 0.18)',
      icon: <Sun size={12} />,
    },
    sylvan: {
      color: '#4ade80',
      bg: 'rgba(46, 196, 146, 0.18)',
      icon: <Leaf size={12} />,
    },
    arcanum: {
      color: '#c084fc',
      bg: 'rgba(139, 92, 246, 0.2)',
      icon: <Moon size={12} />,
    },
    astral: {
      color: '#7dd3fc',
      bg: 'rgba(94, 168, 230, 0.2)',
      icon: <Orbit size={12} />,
    },
  };

  const m = meta[faction];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: compact ? '2px 6px' : '3px 8px',
        borderRadius: 999,
        fontSize: compact ? 10 : 11,
        fontWeight: 600,
        color: m.color,
        background: m.bg,
        border: `1px solid ${m.color}44`,
      }}
    >
      {m.icon}
      {!compact && ptBR.factions[faction]}
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  const styles: Record<Rarity, { color: string; bg: string }> = {
    legendary: { color: '#fae2a3', bg: 'rgba(216, 178, 102, 0.24)' },
    epic: { color: '#d8b4fe', bg: 'rgba(139, 92, 246, 0.24)' },
    rare: { color: '#93c5fd', bg: 'rgba(59, 130, 246, 0.24)' },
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
        border: `1px solid ${styles[rarity].color}55`,
        textTransform: 'uppercase',
      }}
    >
      {ptBR.rarities[rarity]}
    </span>
  );
}

export function RarityStars({ stars, size = 11 }: { stars: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }}>
      {Array.from({ length: stars }).map((_, idx) => (
        <Star key={idx} size={size} fill="#f5d88e" color="#f5d88e" />
      ))}
    </span>
  );
}

export function HeroCardView({
  hero,
  instance,
  selected = false,
  inFormation = false,
  onClick,
}: {
  hero: HeroDefinition;
  instance: HeroInstance;
  selected?: boolean;
  inFormation?: boolean;
  onClick?: () => void;
}) {
  const locked = !instance.unlocked;
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`rarity-${hero.rarity}`}
      style={{
        display: 'block',
        position: 'relative',
        width: '100%',
        height: 248,
        borderRadius: 14,
        overflow: 'hidden',
        border: selected ? '2px solid #fff3c4' : '1.5px solid rgba(216,178,102,0.55)',
        background: '#0d1425',
        cursor: 'pointer',
        padding: 0,
        textAlign: 'left',
        filter: locked ? 'grayscale(0.75) brightness(0.65)' : 'none',
      }}
    >
      <img
        src={hero.assets.card}
        alt={hero.name}
        loading="lazy"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />

      {/* Top Left Faction + Level */}
      <div
        style={{
          position: 'absolute',
          top: 6,
          left: 6,
          right: 6,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <FactionBadge faction={hero.faction} compact />
        {!locked ? (
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              background: 'rgba(7, 11, 20, 0.82)',
              border: '1px solid rgba(216,178,102,0.5)',
              color: '#f5d88e',
              padding: '2px 6px',
              borderRadius: 6,
            }}
          >
            Nv.{instance.level}
          </span>
        ) : (
          <span
            style={{
              fontSize: 9,
              fontWeight: 700,
              background: 'rgba(7,11,20,0.85)',
              color: '#cbd5e1',
              padding: '2px 6px',
              borderRadius: 6,
            }}
          >
            Altar
          </span>
        )}
      </div>

      {inFormation && (
        <div
          style={{
            position: 'absolute',
            top: 32,
            right: 6,
            background: 'rgba(46, 196, 146, 0.92)',
            color: '#052219',
            fontSize: 9,
            fontWeight: 800,
            padding: '2px 6px',
            borderRadius: 6,
          }}
        >
          EQUIPE
        </div>
      )}

      {/* Bottom Name & Stars */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '22px 8px 8px',
          background: 'linear-gradient(180deg, transparent 0%, rgba(7,11,20,0.95) 68%)',
        }}
      >
        <RarityStars stars={instance.stars} size={10} />
        <div
          className="font-display"
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#f4ecdc',
            lineHeight: 1.15,
            marginTop: 2,
          }}
        >
          {hero.name}
        </div>
        <div style={{ fontSize: 10, color: '#a8b8d0', marginTop: 1 }}>
          {ptBR.classes[hero.heroClass]}
        </div>
      </div>
    </motion.button>
  );
}

export function AmbientParticlesOverlay({
  count = 14,
  color = '#f5d88e',
}: {
  count?: number;
  color?: string;
}) {
  const motes = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: `${(i * 37 + 11) % 94}%`,
        bottom: `${(i * 23) % 65}%`,
        size: 3 + (i % 4) * 1.6,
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
    gold: { border: '#f5d88e', color: '#fae2a3' },
    emerald: { border: '#34d399', color: '#a7f3d0' },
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
            zIndex: 90,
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
              background: 'rgba(10, 15, 29, 0.95)',
              border: `1px solid ${toneColors[toast.tone].border}`,
              color: toneColors[toast.tone].color,
              fontSize: 12.5,
              fontWeight: 600,
              boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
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
