import { useState } from 'react';
import { Shield } from 'lucide-react';
import { HEROES } from '@/data/heroes/heroes';
import { ptBR } from '@/i18n/pt-BR';
import { useGameStore } from '@/store/useGameStore';
import type { FactionId } from '@/types/game';
import { FantasyButton, HeroCardView } from '@/components/ui/FantasyPrimitives';

const FACTION_FILTERS: { id: FactionId | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'solaris', label: 'Solar' },
  { id: 'sylvan', label: 'Silvestre' },
  { id: 'arcanum', label: 'Arcano' },
  { id: 'astral', label: 'Astral' },
];

export function HeroesScreen() {
  const save = useGameStore((s) => s.save);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const navigate = useGameStore((s) => s.navigate);

  const [filter, setFilter] = useState<FactionId | 'all'>('all');

  const unlockedCount = Object.values(save.heroes).filter((h) => h.unlocked).length;

  const filtered = HEROES.filter((h) => filter === 'all' || h.faction === filter).sort(
    (a, b) => {
      const ia = save.heroes[a.id];
      const ib = save.heroes[b.id];
      if (ia.unlocked !== ib.unlocked) return ia.unlocked ? -1 : 1;
      return ib.level - ia.level;
    }
  );

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(circle at 50% 0%, rgba(30,45,80,0.45) 0%, #070b14 65%)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 14px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h2 className="font-display" style={{ margin: 0, fontSize: 17, color: '#f5d88e' }}>
            {ptBR.nav.heroes} de Elyndra
          </h2>
          <div style={{ fontSize: 11, color: '#9eb0cb' }}>
            Almas Despertadas: {unlockedCount}/{HEROES.length}
          </div>
        </div>
        <FantasyButton size="sm" variant="emerald" onClick={() => navigate('formation')}>
          <Shield size={14} />
          Formação
        </FantasyButton>
      </div>

      {/* Faction filter chips */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          padding: '4px 14px 10px',
          overflowX: 'auto',
        }}
      >
        {FACTION_FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              style={{
                padding: '6px 11px',
                borderRadius: 999,
                border: active
                  ? '1px solid #f5d88e'
                  : '1px solid rgba(216,178,102,0.25)',
                background: active
                  ? 'rgba(216,178,102,0.22)'
                  : 'rgba(13, 20, 36, 0.8)',
                color: active ? '#fae2a3' : '#9eb0cb',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Hero Cards Grid */}
      <div
        className="scroll-fantasy"
        style={{
          flex: 1,
          padding: '2px 14px 18px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gridAutoRows: '248px',
          gap: 10,
          alignContent: 'start',
        }}
      >
        {filtered.map((hero) => {
          const inst = save.heroes[hero.id];
          return (
            <HeroCardView
              key={hero.id}
              hero={hero}
              instance={inst}
              inFormation={save.formation.includes(hero.id)}
              onClick={() => openHeroDetail(hero.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
