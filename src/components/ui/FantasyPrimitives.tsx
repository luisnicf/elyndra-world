import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconSun,
  IconLeaf,
  IconMoon,
  IconOrbit,
  IconCheck,
  IconLock,
  IconMagic,
  IconStar,
} from '@/components/ui/ElyndraIcons';
import { ptBR } from '@/i18n/pt-BR';
import type { FactionId, HeroDefinition, HeroInstance, Rarity } from '@/types/game';

/** Elven-Medieval Corner Filigree & Diamond Midpoints (matching the Official Login Panel) */
export function OrnamentalCorners({ color = '#C9A45C', size = 22 }: { color?: string; size?: number }) {
  const cornerSvg = (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M2 26V8C2 4.5 4.5 2 8 2H26"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M6 20C6 12 12 6 20 6"
        stroke="#F1D28A"
        strokeWidth="1.1"
        strokeOpacity="0.7"
      />
      <polygon points="4,4 9,4 4,9" fill="#F1D28A" fillOpacity="0.85" />
    </svg>
  );

  return (
    <>
      <span style={{ position: 'absolute', top: -1, left: -1, pointerEvents: 'none', zIndex: 4 }}>
        {cornerSvg}
      </span>
      <span
        style={{
          position: 'absolute',
          top: -1,
          right: -1,
          transform: 'scaleX(-1)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        {cornerSvg}
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: -1,
          left: -1,
          transform: 'scaleY(-1)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        {cornerSvg}
      </span>
      <span
        style={{
          position: 'absolute',
          bottom: -1,
          right: -1,
          transform: 'scale(-1)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        {cornerSvg}
      </span>
    </>
  );
}

export function OrnatePanel({
  children,
  className = '',
  ornate = false,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  ornate?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div className={`fantasy-panel ${className}`} style={style}>
      {ornate && <OrnamentalCorners />}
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
  variant?: 'gold' | 'crystal' | 'arcane' | 'emerald' | 'astral' | 'ghost' | 'crimson';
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
      : variant === 'crystal' || variant === 'arcane'
        ? 'fantasy-btn-arcane'
        : variant === 'emerald'
          ? 'fantasy-btn-emerald'
          : variant === 'astral'
            ? 'fantasy-btn-astral'
            : variant === 'crimson'
              ? 'fantasy-btn-crimson'
              : 'fantasy-btn-ghost';

  const pad =
    size === 'sm'
      ? { padding: '7px 12px', fontSize: '11.5px' }
      : size === 'lg'
        ? { padding: '13px 22px', fontSize: '14.5px' }
        : { padding: '10px 16px', fontSize: '12.5px' };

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

export function ProgressBar({
  value,
  max = 100,
  tone = 'gold',
  height = 7,
}: {
  value: number;
  max?: number;
  tone?: 'gold' | 'magic' | 'emerald' | 'crimson' | 'violet';
  height?: number;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  const gradients: Record<typeof tone, string> = {
    gold: 'linear-gradient(90deg, #9a7432, #F1D28A)',
    magic: 'linear-gradient(90deg, #2563eb, #90D5FF)',
    emerald: 'linear-gradient(90deg, #15803d, #4ade80)',
    crimson: 'linear-gradient(90deg, #991b1b, #f87171)',
    violet: 'linear-gradient(90deg, #6d28d9, #c4b5fd)',
  };

  return (
    <div
      style={{
        height,
        width: '100%',
        borderRadius: 99,
        background: 'rgba(9, 11, 16, 0.85)',
        border: '1px solid rgba(201, 164, 92, 0.28)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${pct}%`,
          background: gradients[tone],
          borderRadius: 99,
          transition: 'width 0.25s ease',
        }}
      />
    </div>
  );
}

export const FACTION_META: Record<
  FactionId,
  { color: string; bg: string; ring: string; icon: React.ReactNode }
> = {
  solaris: {
    color: '#F1D28A',
    bg: 'radial-gradient(circle, #9a7228 0%, #3d2a0d 100%)',
    ring: '#C9A45C',
    icon: <IconSun size={13} />,
  },
  sylvan: {
    color: '#6EE7B7',
    bg: 'radial-gradient(circle, #187a58 0%, #0b3627 100%)',
    ring: '#2EC492',
    icon: <IconLeaf size={13} />,
  },
  arcanum: {
    color: '#C4B5FD',
    bg: 'radial-gradient(circle, #6032b8 0%, #271054 100%)',
    ring: '#9B6BFF',
    icon: <IconMoon size={13} />,
  },
  astral: {
    color: '#90D5FF',
    bg: 'radial-gradient(circle, #1e64a8 0%, #0c2647 100%)',
    ring: '#4EA8FF',
    icon: <IconOrbit size={13} />,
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
        boxShadow: '0 2px 6px rgba(0,0,0,0.65)',
      }}
    >
      {m.icon}
      {!compact && ptBR.factions[faction]}
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  const styles: Record<Rarity, { color: string; bg: string }> = {
    legendary: { color: '#F1D28A', bg: 'rgba(201, 164, 92, 0.22)' },
    epic: { color: '#C4B5FD', bg: 'rgba(155, 107, 255, 0.22)' },
    rare: { color: '#90D5FF', bg: 'rgba(78, 168, 255, 0.22)' },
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
  const fill = crimson ? '#F1D28A' : '#F1D28A';
  const stroke = crimson ? '#9a6e22' : '#7a5c28';
  return (
    <span style={{ display: 'inline-flex', gap: 1, alignItems: 'center' }}>
      {Array.from({ length: stars }).map((_, idx) => (
        <IconStar key={idx} size={size} fill={fill} color={stroke} />
      ))}
    </span>
  );
}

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
        height: 102,
        padding: 0,
        cursor: 'pointer',
        textAlign: 'left',
        borderColor: selected ? '#90D5FF' : undefined,
        filter: locked ? 'grayscale(0.84) brightness(0.68)' : 'none',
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

      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '3px 4px 10px',
          background: 'linear-gradient(180deg, rgba(9,11,16,0.9) 0%, transparent 100%)',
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
            color: '#F1D28A',
            textShadow: '0 1px 3px #000',
          }}
        >
          Nv.{instance.level}
        </span>
      </div>

      {deployed && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(12, 32, 48, 0.34)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'linear-gradient(180deg, #2EC492 0%, #157a59 100%)',
              border: '1.5px solid #EDE8DC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.7)',
            }}
          >
            <IconCheck size={15} color="#fff" />
          </div>
        </div>
      )}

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
              background: 'rgba(9, 11, 16, 0.88)',
              border: '1.5px solid #C9A45C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#F1D28A',
            }}
          >
            <IconLock size={13} />
          </div>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '12px 3px 4px',
          background: 'linear-gradient(180deg, transparent 0%, rgba(9,11,16,0.95) 62%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <RarityStars stars={instance.stars} size={9} />
        <span
          className="font-display"
          style={{
            fontSize: 9.5,
            fontWeight: 700,
            color: '#EDE8DC',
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

export function FactionMedallionBar({
  value,
  onChange,
}: {
  value: FactionId | 'all';
  onChange: (next: FactionId | 'all') => void;
}) {
  const items: {
    id: FactionId | 'all';
    label: string;
    icon?: React.ReactNode;
    bg: string;
    ring: string;
  }[] = [
    {
      id: 'all',
      label: 'ALL',
      bg: 'radial-gradient(circle, #1c2c44 0%, #090b10 100%)',
      ring: '#F1D28A',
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
        padding: '6px 14px',
        borderRadius: 999,
        background: 'linear-gradient(180deg, rgba(17,28,44,0.95) 0%, rgba(9,11,16,0.98) 100%)',
        border: '1.5px solid rgba(201,164,92,0.58)',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.45)',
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
              border: active ? '2px solid #F1D28A' : `1.5px solid ${it.ring}88`,
              boxShadow: active ? `0 0 14px ${it.ring}` : 'none',
              color: '#EDE8DC',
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
  color = '#F1D28A',
  secondaryColor = '#4EA8FF',
}: {
  count?: number;
  color?: string;
  secondaryColor?: string;
}) {
  const motes = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: `${(i * 37 + 11) % 94}%`,
        bottom: `${(i * 23) % 65}%`,
        size: 2.5 + (i % 4) * 1.4,
        duration: 4.8 + (i % 5) * 1.1,
        delay: (i % 6) * 0.7,
        tint: i % 3 === 0 ? secondaryColor : color,
      })),
    [count, color, secondaryColor]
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
            background: m.tint,
            boxShadow: `0 0 ${m.size * 3}px ${m.tint}`,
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
    gold: { border: '#F1D28A', color: '#F1D28A' },
    emerald: { border: '#2EC492', color: '#6EE7B7' },
    crimson: { border: '#C93D4F', color: '#FCA5A5' },
    astral: { border: '#4EA8FF', color: '#90D5FF' },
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
            top: 66,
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
              borderRadius: 10,
              background: 'rgba(9, 11, 16, 0.96)',
              border: `1.5px solid ${toneColors[toast.tone].border}`,
              color: toneColors[toast.tone].color,
              fontSize: 12.5,
              fontWeight: 700,
              boxShadow: '0 10px 30px rgba(0,0,0,0.75)',
            }}
          >
            <IconMagic size={15} />
            {toast.text}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
