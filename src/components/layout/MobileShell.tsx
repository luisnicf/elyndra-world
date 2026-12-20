import React from 'react';
import {
  Castle,
  Users,
  Map,
  Sparkles,
  Backpack,
  Settings,
  Coins,
  Gem,
  Flame,
} from 'lucide-react';
import { ptBR } from '@/i18n/pt-BR';
import { useGameStore } from '@/store/useGameStore';
import type { ScreenId } from '@/types/game';
import { assetUrl } from '@/utils/assets';
import { computeTeamPower, formatNumber } from '@/utils/stats';
import { ToastBanner } from '@/components/ui/FantasyPrimitives';

const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
  { id: 'hub', label: ptBR.nav.hub, icon: <Castle size={19} /> },
  { id: 'heroes', label: ptBR.nav.heroes, icon: <Users size={19} /> },
  { id: 'campaign', label: ptBR.nav.campaign, icon: <Map size={19} /> },
  { id: 'summon', label: ptBR.nav.summon, icon: <Sparkles size={19} /> },
  { id: 'inventory', label: ptBR.nav.inventory, icon: <Backpack size={19} /> },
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

  return (
    <div className="elyndra-viewport-backdrop">
      <div className="elyndra-mobile-frame">
        <ToastBanner toast={toast} />

        {/* Persistent Top Resource HUD */}
        {!hideChrome && (
          <header
            style={{
              position: 'relative',
              zIndex: 30,
              padding: '10px 12px 9px',
              background:
                'linear-gradient(180deg, rgba(7,11,20,0.96) 0%, rgba(12,18,34,0.88) 100%)',
              borderBottom: '1px solid rgba(216, 178, 102, 0.32)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            {/* Player crest & power */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  border: '1.5px solid #f5d88e',
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: '#111a2e',
                }}
              >
                <img
                  src={assetUrl('assets/characters/auren/portrait.png')}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  className="font-display"
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#f5d88e',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Nv.{save.playerLevel} · {formatNumber(teamPower)}
                </div>
                <div style={{ fontSize: 9.5, color: '#9eb0cb' }}>
                  Fase {save.campaign.highestStageId}
                </div>
              </div>
            </div>

            {/* Resources strip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <ResourcePill
                icon={<Coins size={12} color="#f5d88e" />}
                value={formatNumber(save.resources.gold)}
              />
              <ResourcePill
                icon={<Flame size={12} color="#34d399" />}
                value={formatNumber(save.resources.soulEssence)}
              />
              <ResourcePill
                icon={<Gem size={12} color="#93c5fd" />}
                value={formatNumber(save.resources.astralCrystals)}
              />
              <button
                type="button"
                aria-label="Configurações"
                onClick={() => navigate('settings')}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  border: '1px solid rgba(216,178,102,0.38)',
                  background:
                    screen === 'settings'
                      ? 'rgba(216,178,102,0.25)'
                      : 'rgba(18, 27, 48, 0.85)',
                  color: '#f5d88e',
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

        {/* Bottom Navigation Bar */}
        {!hideChrome && (
          <nav
            style={{
              position: 'relative',
              zIndex: 30,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              background:
                'linear-gradient(180deg, rgba(14, 22, 40, 0.96) 0%, rgba(7, 11, 20, 0.99) 100%)',
              borderTop: '1px solid rgba(216, 178, 102, 0.36)',
              padding: '6px 4px 8px',
            }}
          >
            {NAV_ITEMS.map((item) => {
              const active =
                screen === item.id ||
                (item.id === 'heroes' && (screen === 'hero_detail' || screen === 'formation'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  style={{
                    background: active
                      ? 'radial-gradient(circle at 50% 25%, rgba(216,178,102,0.22) 0%, transparent 72%)'
                      : 'transparent',
                    border: 'none',
                    color: active ? '#f5d88e' : '#8da0be',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 3,
                    padding: '5px 2px',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                >
                  {active && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -6,
                        width: 28,
                        height: 2.5,
                        borderRadius: 99,
                        background: '#f5d88e',
                        boxShadow: '0 0 10px #f5d88e',
                      }}
                    />
                  )}
                  {item.icon}
                  <span
                    className="font-display"
                    style={{
                      fontSize: 9.5,
                      fontWeight: active ? 700 : 500,
                      letterSpacing: '0.03em',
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

function ResourcePill({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 7px',
        borderRadius: 8,
        background: 'rgba(17, 25, 44, 0.88)',
        border: '1px solid rgba(216, 178, 102, 0.28)',
        fontSize: 11,
        fontWeight: 700,
        color: '#f4ecdc',
      }}
    >
      {icon}
      <span>{value}</span>
    </div>
  );
}
