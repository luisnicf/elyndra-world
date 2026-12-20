import { useState } from 'react';
import { Users, Backpack, Shield } from 'lucide-react';
import { HEROES } from '@/data/heroes/heroes';
import { useGameStore } from '@/store/useGameStore';
import type { FactionId } from '@/types/game';
import { CrestHeroTile, FactionMedallionBar } from '@/components/ui/FantasyPrimitives';

export function HeroesScreen() {
  const save = useGameStore((s) => s.save);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const navigate = useGameStore((s) => s.navigate);

  const [filter, setFilter] = useState<FactionId | 'all'>('all');

  const unlockedCount = Object.values(save.heroes).filter((h) => h.unlocked).length;

  const filtered = HEROES.filter(
    (h) => filter === 'all' || h.faction === filter
  ).sort((a, b) => {
    const ia = save.heroes[a.id];
    const ib = save.heroes[b.id];
    if (ia.unlocked !== ib.unlocked) return ia.unlocked ? -1 : 1;
    return ib.level - ia.level;
  });

  return (
    <div
      className="parchment-surface"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top Counter Ribbon (Screenshot #1 style) */}
      <div
        style={{
          padding: '8px 12px 6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(156, 116, 68, 0.35)',
        }}
      >
        <div
          className="font-display"
          style={{ fontSize: 15, fontWeight: 800, color: '#3b2415' }}
        >
          Heróis de Elyndra
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            borderRadius: 9,
            background: 'linear-gradient(180deg, #5e3f27 0%, #3d2717 100%)',
            border: '1.5px solid #b58749',
            color: '#ffe8b2',
            fontSize: 11.5,
            fontWeight: 800,
          }}
        >
          <Users size={13} color="#ffd86b" />
          {unlockedCount}/{HEROES.length}
        </div>
      </div>

      {/* Compact 4-Column Crest Portrait Grid on Warm Parchment (Screenshot #1!) */}
      <div
        className="scroll-fantasy"
        style={{
          flex: 1,
          padding: '10px 10px 8px',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridAutoRows: '98px',
          gap: 8,
          alignContent: 'start',
        }}
      >
        {filtered.map((hero) => {
          const inst = save.heroes[hero.id];
          return (
            <CrestHeroTile
              key={hero.id}
              hero={hero}
              instance={inst}
              deployed={save.formation.includes(hero.id)}
              onClick={() => openHeroDetail(hero.id)}
            />
          );
        })}
      </div>

      {/* Circular Faction Medallion Filter Bar */}
      <div style={{ padding: '4px 12px 8px', display: 'flex', justifyContent: 'center' }}>
        <FactionMedallionBar value={filter} onChange={setFilter} />
      </div>

      {/* Wood-Framed Sub-Tab Strip (Formações · Heróis · Mochila — Screenshot #1!) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
          padding: '6px 10px',
          background: 'linear-gradient(180deg, #573a25 0%, #362215 100%)',
          borderTop: '2px solid #b58749',
        }}
      >
        <SubTabBtn
          icon={<Shield size={13} />}
          label="Formações"
          onClick={() => openPreBattle()}
        />
        <SubTabBtn
          icon={<Users size={13} />}
          label="Heróis"
          active
          onClick={() => {}}
        />
        <SubTabBtn
          icon={<Backpack size={13} />}
          label="Mochila"
          onClick={() => navigate('inventory')}
        />
      </div>
    </div>
  );
}

function SubTabBtn({
  icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-display"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        padding: '7px 6px',
        borderRadius: 9,
        border: active ? '1.5px solid #ffe299' : '1px solid rgba(196,152,86,0.35)',
        background: active
          ? 'linear-gradient(180deg, #8c5c2e 0%, #57371b 100%)'
          : 'rgba(26, 16, 10, 0.55)',
        color: active ? '#fff4d4' : '#d6c09d',
        fontSize: 11.5,
        fontWeight: 700,
        cursor: 'pointer',
      }}
    >
      {icon}
      {label}
    </button>
  );
}
