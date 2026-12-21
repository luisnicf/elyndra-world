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

        {/* Stitch Organic Frosted-Stone Top Profile Bar */}
        {!hideChrome && (
          <header
            style={{
              position: 'relative',
              zIndex: 35,
              padding: 'calc(8px + env(safe-area-inset-top, 0px)) 12px 8px',
              background: 'rgba(32, 37, 33, 0.84)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              borderBottom: '1px solid rgba(174, 184, 172, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            {/* Circular Avatar + Name + Level · Power */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
              <div
                style={{
                  position: 'relative',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: '1px solid rgba(169, 135, 88, 0.65)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: '#181D19',
                }}
              >
                <img
                  src={assetUrl('assets/characters/auren/portrait.png')}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ minWidth: 0, flex: 1, lineHeight: 1.25 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: '#EDE8DC',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    letterSpacing: '0.01em',
                  }}
                >
                  {save.playerName}
                </div>
                <div
                  className="font-mono-num"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 10.5,
                    color: '#C9C2B2',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  <span>Nv.{save.playerLevel}</span>
                  <span style={{ opacity: 0.45 }}>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: '#D8BC82', fontWeight: 600 }}>
                    <IconBolt size={10} color="#D8BC82" />
                    {formatNumber(teamPower)}
                  </span>
                </div>
              </div>
            </div>

            {/* Rounded-Full Resource Pills + Circular Settings Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <ObsidianResourcePill
                icon={<IconCoin size={13} color="#D8BC82" />}
                value={formatNumber(save.resources.gold)}
              />

              <ObsidianResourcePill
                icon={<IconCrystal size={13} color="#7AA8BE" />}
                value={formatNumber(save.resources.astralCrystals)}
              />

              <button
                type="button"
                aria-label="Configurações"
                onClick={() => navigate('settings')}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border:
                    screen === 'settings'
                      ? '1px solid #D8BC82'
                      : '1px solid rgba(174, 184, 172, 0.2)',
                  background:
                    screen === 'settings'
                      ? 'rgba(38, 59, 50, 0.92)'
                      : 'rgba(44, 50, 46, 0.82)',
                  color: screen === 'settings' ? '#D8BC82' : '#EDE8DC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'background-color 0.15s ease, border-color 0.15s ease',
                }}
              >
                <IconSettings size={16} />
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
            background: '#181D19',
          }}
        >
          {children}
        </main>

        {/* Stitch Organic Frosted-Stone 5-Tab Bottom Navigation Bar */}
        {!hideChrome && (
          <nav
            aria-label="Navegação principal"
            style={{
              position: 'relative',
              zIndex: 35,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              background: 'rgba(32, 37, 33, 0.96)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              borderTop: '1px solid rgba(174, 184, 172, 0.16)',
              padding: '0 4px calc(6px + env(safe-area-inset-bottom, 0px))',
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
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                  style={{
                    position: 'relative',
                    background: 'transparent',
                    border: 'none',
                    color: active ? '#D8BC82' : '#AEB8AC',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 3,
                    padding: '9px 2px 6px',
                    cursor: 'pointer',
                    transition: 'color 0.15s ease',
                  }}
                >
                  {/* Discrete 2px top active indicator bar */}
                  {active && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 14,
                        right: 14,
                        height: 2,
                        borderRadius: 99,
                        background: '#D8BC82',
                      }}
                    />
                  )}
                  <span style={{ position: 'relative', display: 'inline-flex' }}>
                    {item.icon}
                    {showBadge && (
                      <span
                        aria-label="Notificação"
                        style={{
                          position: 'absolute',
                          top: -2,
                          right: -5,
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: '#D8BC82',
                          boxShadow: '0 0 0 2px #202521',
                        }}
                      />
                    )}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      letterSpacing: '0.02em',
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
      className="font-mono-num"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 9px',
        borderRadius: 9999,
        background: 'rgba(44, 50, 46, 0.84)',
        border: '1px solid rgba(174, 184, 172, 0.16)',
        fontSize: 11.5,
        fontWeight: 500,
        color: '#EDE8DC',
      }}
    >
      {icon}
      <span>{value}</span>
    </div>
  );
}
