import React from 'react';
import {
  IconCitadel,
  IconCompass,
  IconSwords,
  IconShield,
  IconMagic,
  IconSettings,
  IconCoin,
  IconCrystal,
  IconBolt,
} from '@/components/ui/ElyndraIcons';
import { QUESTS } from '@/data/quests/quests';
import { useGameStore } from '@/store/useGameStore';
import type { ScreenId } from '@/types/game';
import { assetUrl } from '@/utils/assets';
import { computeTeamPower, formatNumber } from '@/utils/stats';
import { ToastBanner } from '@/components/ui/FantasyPrimitives';

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
  { id: 'citadel', label: 'Cidadela', icon: <IconCitadel size={19} /> },
  { id: 'wilds', label: 'Terras', icon: <IconCompass size={19} /> },
  { id: 'campaign', label: 'Campanha', icon: <IconSwords size={21} /> },
  { id: 'heroes', label: 'Heróis', icon: <IconShield size={19} /> },
  { id: 'summon', label: 'Altar', icon: <IconMagic size={19} /> },
];

export function MobileShell({
  children,
  hideChrome = false,
}: {
  children: React.ReactNode;
  hideChrome?: boolean;
}) {
  const save = useGameStore((s) => s.save);
  const screen = useGameStore((s) => s.screen);
  const navigate = useGameStore((s) => s.navigate);
  const toast = useGameStore((s) => s.toast);

  const teamPower = computeTeamPower(
    save.formation,
    save.heroes,
    save.equipmentInventory
  );

  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;
  const canSummon = save.resources.astralCrystals >= 250;
  const today = new Date().toISOString().slice(0, 10);
  const hasBounty = save.claimedBountiesDate !== today;

  return (
    <div className="elyndra-viewport-backdrop">
      <div className="elyndra-mobile-frame">
        <ToastBanner toast={toast} />

        {/* Obsidian-Night & Antique-Gold Top Profile Bar */}
        {!hideChrome && (
          <header
            style={{
              position: 'relative',
              zIndex: 35,
              padding: 'calc(8px + env(safe-area-inset-top, 0px)) 10px 8px',
              background:
                'linear-gradient(180deg, rgba(17, 28, 44, 0.96) 0%, rgba(9, 11, 16, 0.98) 100%)',
              borderBottom: '1.5px solid rgba(201, 164, 92, 0.58)',
              boxShadow: '0 4px 18px rgba(0, 0, 0, 0.72)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
            }}
          >
            {/* Ornate Circular Avatar + Name + Level + Power */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <div
                style={{
                  position: 'relative',
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  border: '2px solid #C9A45C',
                  boxShadow:
                    '0 0 0 1px rgba(241, 210, 138, 0.35), 0 0 14px rgba(78, 168, 255, 0.38)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: '#090B10',
                }}
              >
                <img
                  src={assetUrl('assets/characters/auren/portrait.png')}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ minWidth: 0, lineHeight: 1.18 }}>
                <div
                  className="font-display"
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: '#EDE8DC',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {save.playerName}
                </div>
                <div style={{ fontSize: 10, color: '#8993A5', fontWeight: 600 }}>
                  Nv. {save.playerLevel} · Avalon
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontSize: 11,
                    fontWeight: 800,
                    color: '#F1D28A',
                  }}
                >
                  <IconBolt size={11} color="#F1D28A" />
                  {formatNumber(teamPower)}
                </div>
              </div>
            </div>

            {/* Obsidian-Gold Resource Counters + Settings */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <ObsidianResourcePill
                icon={<IconCoin size={14} color="#F1D28A" />}
                value={formatNumber(save.resources.gold)}
              />

              <ObsidianResourcePill
                icon={<IconCrystal size={14} color="#4EA8FF" />}
                value={formatNumber(save.resources.astralCrystals)}
              />

              <button
                type="button"
                aria-label="Configurações"
                onClick={() => navigate('settings')}
                style={{
                  width: 31,
                  height: 31,
                  borderRadius: 8,
                  border:
                    screen === 'settings'
                      ? '1.5px solid #F1D28A'
                      : '1px solid rgba(201, 164, 92, 0.5)',
                  background:
                    screen === 'settings'
                      ? 'linear-gradient(180deg, rgba(201,164,92,0.3) 0%, rgba(17,28,44,0.95) 100%)'
                      : 'linear-gradient(180deg, #162338 0%, #090b10 100%)',
                  color: '#F1D28A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <IconSettings size={15} />
              </button>
            </div>
          </header>
        )}

        {/* Main Screen Viewport */}
        <main
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </main>

        {/* Obsidian-Midnight & Luminous-Gold 5-Tab Bottom Navigation Bar */}
        {!hideChrome && (
          <nav
            style={{
              position: 'relative',
              zIndex: 35,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              background:
                'linear-gradient(180deg, rgba(17, 28, 44, 0.96) 0%, rgba(9, 11, 16, 0.99) 100%)',
              borderTop: '1.5px solid rgba(201, 164, 92, 0.58)',
              padding: '4px 5px calc(7px + env(safe-area-inset-bottom, 0px))',
              boxShadow: '0 -6px 20px rgba(0, 0, 0, 0.72)',
            }}
          >
            {NAV_ITEMS.map((item) => {
              const active =
                screen === item.id ||
                (item.id === 'heroes' &&
                  (screen === 'hero_detail' || screen === 'inventory')) ||
                (item.id === 'campaign' && screen === 'formation');

              const showBadge =
                (item.id === 'campaign' && claimableQuests > 0) ||
                (item.id === 'summon' && canSummon) ||
                (item.id === 'wilds' && hasBounty);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  style={{
                    position: 'relative',
                    background: active
                      ? 'linear-gradient(180deg, rgba(201,164,92,0.24) 0%, rgba(17,28,44,0.92) 72%, rgba(9,11,16,0.96) 100%)'
                      : 'transparent',
                    border: active
                      ? '1px solid rgba(241, 210, 138, 0.72)'
                      : '1px solid transparent',
                    borderRadius: 10,
                    color: active ? '#F1D28A' : '#8993A5',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    padding: '6px 2px 5px',
                    cursor: 'pointer',
                    marginTop: active ? -5 : 0,
                    boxShadow: active
                      ? '0 -2px 14px rgba(241,210,138,0.25), 0 0 12px rgba(78,168,255,0.16)'
                      : 'none',
                    transition: 'all 0.16s ease',
                  }}
                >
                  {showBadge && <span className="notif-dot">!</span>}
                  {item.icon}
                  <span
                    className="font-display"
                    style={{
                      fontSize: 9.5,
                      fontWeight: active ? 700 : 600,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}

function ObsidianResourcePill({
  icon,
  value,
}: {
  icon: React.ReactNode;
  value: string;
}) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '4px 9px 4px 7px',
        borderRadius: 8,
        background: 'rgba(9, 11, 16, 0.88)',
        border: '1px solid rgba(201, 164, 92, 0.42)',
        fontSize: 11.5,
        fontWeight: 700,
        color: '#EDE8DC',
        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.65)',
      }}
    >
      {icon}
      <span>{value}</span>
    </div>
  );
}
