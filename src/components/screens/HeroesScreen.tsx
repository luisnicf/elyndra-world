import { useState } from 'react';
import {
  IconUserCrest,
  IconBackpack,
  IconShield,
} from '@/components/ui/ElyndraIcons';
import { HEROES } from '@/data/heroes/heroes';
import { useGameStore } from '@/store/useGameStore';
import type { FactionId } from '@/types/game';
import {
  CrestHeroTile,
  FactionMedallionBar,
} from '@/components/ui/FantasyPrimitives';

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
      className="obsidian-surface"
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top Counter Ribbon */}
      <div
        style={{
          padding: '10px 14px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(201, 164, 92, 0.28)',
        }}
      >
        <div>
          <div
            className="font-display"
            style={{ fontSize: 15.5, fontWeight: 700, color: '#F1D28A' }}
          >
            Heróis de Elyndra
          </div>
          <div style={{ fontSize: 10.5, color: '#8993A5' }}>
            Toque em um herói para evoluir, ascender ou equipar
          </div>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            borderRadius: 8,
            background: 'rgba(9, 11, 16, 0.85)',
            border: '1px solid rgba(201, 164, 92, 0.55)',
            color: '#F1D28A',
            fontSize: 11.5,
            fontWeight: 800,
          }}
        >
          <IconUserCrest size={14} color="#F1D28A" />
          {unlockedCount}/{HEROES.length}
        </div>
      </div>

      {/* 4-Column Crest Portrait Grid on Deep Obsidian-Navy Surface */}
      <div
        className="scroll-fantasy"
        style={{
          flex: 1,
          padding: '10px 10px 8px',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gridAutoRows: '102px',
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

      {/* Obsidian-Gold Sub-Tab Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
          padding: '7px 10px',
          background: 'linear-gradient(180deg, #111c2c 0%, #090b10 100%)',
          borderTop: '1px solid rgba(201, 164, 92, 0.42)',
        }}
      >
        <SubTabBtn
          icon={<IconShield size={13} />}
          label="Formações"
          onClick={() => openPreBattle()}
        />
        <SubTabBtn
          icon={<IconUserCrest size={13} />}
          label="Heróis"
          active
          onClick={() => {}}
        />
        <SubTabBtn
          icon={<IconBackpack size={13} />}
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
        borderRadius: 8,
        border: active ? '1px solid #F1D28A' : '1px solid rgba(201,164,92,0.28)',
        background: active
          ? 'linear-gradient(180deg, rgba(201,164,92,0.25) 0%, rgba(17,28,44,0.95) 100%)'
          : 'rgba(9, 11, 16, 0.7)',
        color: active ? '#F1D28A' : '#8993A5',
        fontSize: 11,
        fontWeight: 700,
        cursor: 'pointer',
      }}
    >
      {icon}
      {label}
    </button>
  );
}
