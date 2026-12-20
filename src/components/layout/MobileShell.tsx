import React from 'react';
import {
  Castle,
  Compass,
  Swords,
  Shield,
  Sparkles,
  Settings,
  Coins,
  Gem,
  Zap,
} from 'lucide-react';
import { QUESTS } from '@/data/quests/quests';
import { useGameStore } from '@/store/useGameStore';
import type { ScreenId } from '@/types/game';
import { assetUrl } from '@/utils/assets';
import { computeTeamPower, formatNumber } from '@/utils/stats';
import { ToastBanner } from '@/components/ui/FantasyPrimitives';

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
  { id: 'citadel', label: 'Cidadela', icon: <Castle size={20} /> },
  { id: 'wilds', label: 'Terras', icon: <Compass size={20} /> },
  { id: 'campaign', label: 'Campanha', icon: <Swords size={22} /> },
  { id: 'heroes', label: 'Heróis', icon: <Shield size={20} /> },
  { id: 'summon', label: 'Altar', icon: <Sparkles size={20} /> },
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

        {/* Warm Wood & Gold Top Profile Bar (matching classic AFK RPG header) */}
        {!hideChrome && (
          <header
            style={{
              position: 'relative',
              zIndex: 35,
              padding: '7px 10px',
              background:
                'linear-gradient(180deg, #4b311e 0%, #321f13 62%, #24160d 100%)',
              borderBottom: '2px solid #a87d43',
              boxShadow: '0 4px 14px rgba(0,0,0,0.55)',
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
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '2.5px solid #9ad7ff',
                  boxShadow:
                    '0 0 0 2px #7c5222, 0 0 12px rgba(140, 242, 255, 0.45)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: '#1c1428',
                }}
              >
                <img
                  src={assetUrl('assets/characters/auren/portrait.png')}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ minWidth: 0, lineHeight: 1.15 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#fff6e5',
                    textShadow: '0 1px 3px #000',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {save.playerName}
                </div>
                <div style={{ fontSize: 10, color: '#e6cfa3', fontWeight: 600 }}>
                  Nv. {save.playerLevel}
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontSize: 11,
                    fontWeight: 900,
                    color: '#ffd86b',
                    textShadow: '0 1px 2px #000',
                  }}
                >
                  <Zap size={11} fill="#ffd86b" />
                  {formatNumber(teamPower)}
                </div>
              </div>
            </div>

            {/* Recessed Bronze Resource Counters (Gold & Astral Crystals) + Settings */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <BronzeResourcePill
                icon={
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, #ffe899 0%, #c8861d 100%)',
                      border: '1px solid #fff3c4',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Coins size={11} color="#4d2c04" />
                  </span>
                }
                value={formatNumber(save.resources.gold)}
              />

              <BronzeResourcePill
                icon={
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, #c8f5ff 0%, #3a8fd6 100%)',
                      border: '1px solid #e0f7ff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Gem size={11} color="#0c2d54" />
                  </span>
                }
                value={formatNumber(save.resources.astralCrystals)}
              />

              <button
                type="button"
                aria-label="Configurações"
                onClick={() => navigate('settings')}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  border: '1.5px solid #b58749',
                  background:
                    screen === 'settings'
                      ? 'linear-gradient(180deg, #a87638 0%, #6f481c 100%)'
                      : 'linear-gradient(180deg, #5e3e27 0%, #332014 100%)',
                  color: '#ffe299',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <Settings size={15} />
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

        {/* Warm Wood & Gold 5-Tab Bottom Navigation Bar */}
        {!hideChrome && (
          <nav
            style={{
              position: 'relative',
              zIndex: 35,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              background:
                'linear-gradient(180deg, #432b1b 0%, #291a10 55%, #1c110a 100%)',
              borderTop: '2px solid #b08245',
              padding: '3px 4px 6px',
              boxShadow: '0 -4px 16px rgba(0,0,0,0.65)',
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
                      ? 'linear-gradient(180deg, #915f31 0%, #5e3b1d 70%, #3f2612 100%)'
                      : 'transparent',
                    border: active
                      ? '1.5px solid #e6be6c'
                      : '1px solid transparent',
                    borderRadius: 10,
                    color: active ? '#fff4d4' : '#cbb28c',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    padding: '6px 2px 5px',
                    cursor: 'pointer',
                    marginTop: active ? -6 : 0,
                    boxShadow: active
                      ? '0 -2px 12px rgba(224,182,92,0.38), inset 0 1px 0 rgba(255,240,196,0.5)'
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
                      fontWeight: active ? 800 : 600,
                      textShadow: '0 1px 3px #000',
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

function BronzeResourcePill({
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
        padding: '3px 8px 3px 3px',
        borderRadius: 999,
        background: 'rgba(20, 12, 7, 0.78)',
        border: '1px solid rgba(196, 152, 86, 0.45)',
        fontSize: 11.5,
        fontWeight: 800,
        color: '#fff6e5',
        boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.55)',
      }}
    >
      {icon}
      <span>{value}</span>
    </div>
  );
}
