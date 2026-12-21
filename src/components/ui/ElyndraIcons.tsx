import React from 'react';

interface IconProps {
  size?: number;
  color?: string;
  className?: string;
}

const baseProps = (size: number, color: string, className?: string): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className,
  'aria-hidden': true,
});

/** Crossed medieval blades */
export const IconSwords = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M4 20L19 5l1-2-2 1L3 19z" />
    <path d="M7 14l3 3" />
    <path d="M20 20L13 13" />
    <path d="M5 5l6 6" />
    <path d="M17 14l-3 3" />
    <path d="M4 4l1 2" />
  </svg>
);

/** Single chiseled longsword */
export const IconSword = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M19 3l2 2-11 11-2-2L19 3z" />
    <path d="M7 13l4 4" />
    <path d="M5 19l3-3" />
    <circle cx="4.5" cy="19.5" r="1.2" fill={color} />
  </svg>
);

/** Elven heater shield with center diamond */
export const IconShield = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M12 2.5L4.5 5.5v6.2c0 4.6 3.1 8.1 7.5 9.8 4.4-1.7 7.5-5.2 7.5-9.8V5.5L12 2.5z" />
    <path d="M12 7.5l2.5 3.5-2.5 3.5-2.5-3.5L12 7.5z" fill={color} fillOpacity="0.22" />
  </svg>
);

/** Arcane diamond star / magic spark */
export const IconMagic = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M12 2.5L14.3 9.7 21.5 12l-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.3L12 2.5z" fill={color} fillOpacity="0.18" />
    <circle cx="18.5" cy="5.5" r="1" fill={color} />
    <circle cx="5.5" cy="18.5" r="0.9" fill={color} />
  </svg>
);

/** Faceted Astral Crystal */
export const IconCrystal = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <polygon points="12,2.5 18.5,8.5 15.5,21.5 8.5,21.5 5.5,8.5" fill={color} fillOpacity="0.2" />
    <path d="M12 2.5v19M5.5 8.5h13" />
  </svg>
);

/** Ornate Gilded Coin */
export const IconCoin = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <circle cx="12" cy="12" r="9" fill={color} fillOpacity="0.18" />
    <path d="M12 6.5l2.8 5.5-2.8 5.5L9.2 12 12 6.5z" />
  </svg>
);

/** Soul Flame / Essence */
export const IconEssence = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M12 2.5c3.5 4 6 6.8 6 11a6 6 0 1 1-12 0c0-2.6 1.4-5.2 3.2-7.2.2 1.8 1.2 2.7 2.1 2.7-.2-2.4.1-4.5.7-6.5z" fill={color} fillOpacity="0.2" />
    <path d="M12 12.5l1.6 3-1.6 2.5-1.6-2.5 1.6-3z" />
  </svg>
);

/** Medieval Citadel Spire */
export const IconCitadel = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M4 20h16M6 20V9l3-3 3 3v11M12 9l3-3 3 3v11" />
    <path d="M12 3v3M9 14v2M15 14v2" />
  </svg>
);

/** Astral Compass / Wilds Map */
export const IconCompass = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <circle cx="12" cy="12" r="9" />
    <polygon points="15.8,8.2 13.5,13.5 8.2,15.8 10.5,10.5" fill={color} fillOpacity="0.25" />
    <circle cx="12" cy="12" r="1" fill={color} />
  </svg>
);

/** Medieval Adventurer Backpack */
export const IconBackpack = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M8.5 7V5.5a3.5 3.5 0 0 1 7 0V7" />
    <rect x="4.5" y="7" width="15" height="14" rx="4" fill={color} fillOpacity="0.14" />
    <path d="M4.5 12.5h15M12 10.5v4" />
  </svg>
);

/** Illuminated Quest Scroll */
export const IconScroll = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M6 4h11a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V6a2 2 0 0 1 1-1.7z" fill={color} fillOpacity="0.15" />
    <path d="M9 9h6M9 12.5h5M9 16h3" />
  </svg>
);

/** Medieval Merchant Pavilion */
export const IconStore = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M3.5 9l1.8-5h13.4l1.8 5" />
    <path d="M3.5 9a2.5 2.5 0 0 0 4.2 1.8A2.5 2.5 0 0 0 12 9a2.5 2.5 0 0 0 4.3 1.8A2.5 2.5 0 0 0 20.5 9" />
    <path d="M5.5 11.5V20h13v-8.5M10 20v-4.5h4V20" />
  </svg>
);

/** Runic Book / Lore Chronicles */
export const IconBook = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" fill={color} fillOpacity="0.14" />
    <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5z" />
  </svg>
);

/** Treasure Chest */
export const IconChest = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M3.5 10.5V8a4.5 4.5 0 0 1 4.5-4.5h8A4.5 4.5 0 0 1 20.5 8v2.5" />
    <rect x="3.5" y="10.5" width="17" height="9.5" rx="2" fill={color} fillOpacity="0.16" />
    <path d="M3.5 13h17M10.5 11.5h3v3h-3z" />
  </svg>
);

/** Ornate Hourglass */
export const IconHourglass = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M6 3h12M6 21h12M7.5 3c0 4.5 4.5 6.5 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6.5-4.5 9s4.5 4.5 4.5 9" />
  </svg>
);

/** Elven User Crest (matching login username icon!) */
export const IconUserCrest = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M12 3l6.5 3.5v5.5c0 4.2-2.7 7.4-6.5 9-3.8-1.6-6.5-4.8-6.5-9V6.5L12 3z" fill={color} fillOpacity="0.14" />
    <circle cx="12" cy="10" r="2.4" />
    <path d="M8.5 16.2c.8-1.8 2.1-2.7 3.5-2.7s2.7.9 3.5 2.7" />
  </svg>
);

/** Ornate Lock */
export const IconLock = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill={color} fillOpacity="0.18" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    <circle cx="12" cy="15.5" r="1.2" fill={color} />
  </svg>
);

/** Runic Gear / Settings */
export const IconSettings = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" />
  </svg>
);

/** Royal Crown */
export const IconCrown = ({ size = 18, color = 'currentColor', className }: IconProps) => (
  <svg {...baseProps(size, color, className)}>
    <path d="M3.5 18L5 7.5l4.5 4L12 5.5l2.5 6 4.5-4L20.5 18H3.5z" fill={color} fillOpacity="0.22" />
    <path d="M4.5 20.5h15" />
  </svg>
);

/** Faceted Star */
export const IconStar = ({
  size = 14,
  color = '#F1D28A',
  fill = '#F1D28A',
}: {
  size?: number;
  color?: string;
  fill?: string;
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <polygon
      points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6"
      fill={fill}
      stroke={color}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

/** Faction Symbols */
export const IconSun = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="4" fill={color} fillOpacity="0.25" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
  </svg>
);

export const IconLeaf = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M19 4C11 4 5 9 5 18c9 0 14-6 14-14z" fill={color} fillOpacity="0.22" />
    <path d="M5 19l8-8" />
  </svg>
);

export const IconMoon = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M19.5 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 10 10z" fill={color} fillOpacity="0.22" />
  </svg>
);

export const IconOrbit = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="3" fill={color} fillOpacity="0.28" />
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-28 12 12)" />
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(28 12 12)" />
  </svg>
);

/** Utility UI Icons (unified stroke) */
export const IconCheck = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M4.5 12.5l5 5 10-11" strokeWidth={2.4} />
  </svg>
);

export const IconClose = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconBack = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const IconChevronRight = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const IconTarget = ({ size = 15, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="7" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
    <circle cx="12" cy="12" r="1.5" fill={color} />
  </svg>
);

export const IconBolt = ({ size = 15, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <polygon points="13,2 4.5,13.5 11.5,13.5 10.5,22 19.5,10.5 12.5,10.5" fill={color} fillOpacity="0.28" />
  </svg>
);

export const IconUpgrade = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16V8M8.5 11.5L12 8l3.5 3.5" />
  </svg>
);

export const IconPause = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <rect x="6.5" y="5" width="3.5" height="14" rx="1" fill={color} />
    <rect x="14" y="5" width="3.5" height="14" rx="1" fill={color} />
  </svg>
);

export const IconPlay = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <polygon points="7,5 19,12 7,19" fill={color} />
  </svg>
);

export const IconExit = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M10 4H5.5a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 5.5 20H10" />
    <path d="M15 8l4 4-4 4M9 12h10" />
  </svg>
);

export const IconClock = ({ size = 15, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const IconTrophy = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" fill={color} fillOpacity="0.22" />
    <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8.5 19h7" />
  </svg>
);

export const IconSkull = ({ size = 24, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M12 3.5c-4.5 0-7.5 3-7.5 7 0 2.5 1.2 4.4 3 5.5V19h9v-3c1.8-1.1 3-3 3-5.5 0-4-3-7-7.5-7z" fill={color} fillOpacity="0.18" />
    <circle cx="9.2" cy="11" r="1.4" fill={color} />
    <circle cx="14.8" cy="11" r="1.4" fill={color} />
    <path d="M10 19v-2M12 19v-2M14 19v-2" />
  </svg>
);

export const IconRetry = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M4 12a8 8 0 1 1 2.4 5.7M4 17v-5h5" />
  </svg>
);

export const IconWand = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M4 20L15 9M14 5l1-2 1 2 2 1-2 1-1 2-1-2-2-1 2-1z" />
  </svg>
);

export const IconHistory = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 5.5v4.5H8M12 8v4l2.8 1.8" />
  </svg>
);

export const IconInfo = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
);

export const IconVolume = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M5 9.5h3.5L13 5.5v13l-4.5-4H5z" fill={color} fillOpacity="0.2" />
    <path d="M16.5 9a4.2 4.2 0 0 1 0 6M19 6.8a7.5 7.5 0 0 1 0 10.4" />
  </svg>
);

export const IconVolumeOff = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M5 9.5h3.5L13 5.5v13l-4.5-4H5z" />
    <path d="M16.5 9.5l4 5M20.5 9.5l-4 5" />
  </svg>
);

export const IconTrash = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg {...baseProps(size, color)}>
    <path d="M4.5 6.5h15M9.5 4h5M6.5 6.5l1 13h9l1-13M10 10.5v5.5M14 10.5v5.5" />
  </svg>
);
