import { useState } from 'react';
import { IconLock, IconShield } from '@/components/ui/ElyndraIcons';
import { HEROES } from '@/data/heroes/heroes';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import type { FactionId, HeroClass, Rarity } from '@/types/game';
import { computeHeroPower, formatNumber } from '@/utils/stats';

const FACTION_LABELS: Record<FactionId | 'all', string> = {
  all: 'Todos',
  solaris: 'Luz',
  sylvan: 'Natureza',
  arcanum: 'Arcano',
  astral: 'Astral',
};

const CLASS_LABELS: Record<HeroClass, string> = {
  guardian: 'Guardião',
  priestess: 'Sacerdotisa',
  ranger: 'Patrulheira',
  arcanist: 'Arcanista',
  assassin: 'Assassino',
  warrior: 'Guerreiro',
  summoner: 'Invocador',
  oracle: 'Oráculo',
};

const RARITY_LABELS: Record<Rarity, { text: string; bg: string; fg: string }> = {
  legendary: { text: 'Lendário', bg: '#D8BC82', fg: '#202521' },
  epic: { text: 'Épico', bg: '#A98758', fg: '#181D19' },
  rare: { text: 'Raro', bg: '#536B50', fg: '#EDE8DC' },
};

export function HeroesScreen() {
  const save = useGameStore((s) => s.save);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const navigate = useGameStore((s) => s.navigate);

  const [filter, setFilter] = useState<FactionId | 'all'>('all');
  const [featuredId, setFeaturedId] = useState<string>(HEROES[0].id);

  const unlockedCount = Object.values(save.heroes).filter((h) => h.unlocked).length;

  const filtered = HEROES.filter(
    (h) => filter === 'all' || h.faction === filter
  ).sort((a, b) => {
    const ia = save.heroes[a.id];
    const ib = save.heroes[b.id];
    if (ia.unlocked !== ib.unlocked) return ia.unlocked ? -1 : 1;
    return ib.level - ia.level;
  });

  const featured =
    filtered.find((h) => h.id === featuredId) ?? filtered[0] ?? HEROES[0];
  const featuredInst = save.heroes[featured.id];
  const featuredPower = computeHeroPower(
    featuredInst,
    save.equipmentInventory
  );
  const isFeaturedDeployed = save.formation.includes(featured.id);
  const rarityMeta = RARITY_LABELS[featured.rarity];

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#181D19',
      }}
    >
      {/* Stitch Cinematic Featured Hero Stage */}
      <section
        style={{
          position: 'relative',
          minHeight: 300,
          flex: '0 0 50%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          overflow: 'hidden',
          background: '#181D19',
        }}
      >
        <img
          src={featured.assets.fullBody ?? featured.assets.portrait}
          alt={featured.name}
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
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(24, 29, 25, 0.35) 0%, rgba(24, 29, 25, 0.12) 45%, rgba(24, 29, 25, 0.96) 100%)',
          }}
        />

        {/* Top Roster Pill (Heróis / Mochila) + Count + Formation */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 16,
            right: 16,
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              padding: 3,
              borderRadius: 9999,
              background: 'rgba(32, 37, 33, 0.84)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(174, 184, 172, 0.18)',
            }}
          >
            <span
              style={{
                padding: '5px 12px',
                borderRadius: 9999,
                background: '#263B32',
                color: '#EDE8DC',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Heróis
            </span>
            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                navigate('inventory');
              }}
              style={{
                padding: '5px 12px',
                borderRadius: 9999,
                background: 'transparent',
                border: 'none',
                color: '#C9C2B2',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Mochila
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              className="font-mono-num"
              style={{
                padding: '5px 10px',
                borderRadius: 9999,
                background: 'rgba(32, 37, 33, 0.86)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(174, 184, 172, 0.2)',
                fontSize: 12,
                color: '#EDE8DC',
              }}
            >
              {unlockedCount}/{HEROES.length}
            </span>
            <button
              type="button"
              aria-label="Formações da equipe"
              onClick={() => {
                AudioService.playClick();
                openPreBattle();
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(32, 37, 33, 0.86)',
                border: '1px solid rgba(174, 184, 172, 0.2)',
                color: '#EDE8DC',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IconShield size={15} color="#D8BC82" />
            </button>
          </div>
        </div>

        {/* Featured Hero Identity Overlay + Detalhes CTA */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            padding: '0 16px 14px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span
                style={{
                  padding: '2px 9px',
                  borderRadius: 9999,
                  background: rarityMeta.bg,
                  color: rarityMeta.fg,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {rarityMeta.text}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: '#D8BC82',
                }}
              >
                {FACTION_LABELS[featured.faction]} · {CLASS_LABELS[featured.heroClass]}
              </span>
            </div>

            <h1
              className="font-headline"
              style={{
                margin: 0,
                fontSize: 27,
                lineHeight: 1.15,
                fontWeight: 700,
                color: '#EDE8DC',
              }}
            >
              {featured.name}
            </h1>

            <div className="font-mono-num" style={{ fontSize: 12, color: '#C9C2B2', marginTop: 2 }}>
              {featuredInst.unlocked
                ? `Nível ${featuredInst.level} · Poder ${formatNumber(featuredPower)}${isFeaturedDeployed ? ' · Em equipe' : ''}`
                : 'Bloqueado · Desperte no Altar das Almas'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              AudioService.playClick();
              openHeroDetail(featured.id);
            }}
            className="stitch-btn-primary"
            style={{ flexShrink: 0 }}
          >
            Detalhes
          </button>
        </div>
      </section>

      {/* Element Filter Chips + Clean 4-Column Portrait-First Roster Strip */}
      <section
        style={{
          flex: 1,
          padding: '10px 16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          background: '#181D19',
          minHeight: 0,
        }}
      >
        {/* Horizontal Element Filters */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 2,
            flexShrink: 0,
          }}
        >
          {(['all', 'solaris', 'sylvan', 'arcanum', 'astral'] as const).map((fac) => {
            const active = filter === fac;
            return (
              <button
                key={fac}
                type="button"
                onClick={() => {
                  AudioService.playClick();
                  setFilter(fac);
                }}
                style={{
                  padding: '6px 13px',
                  borderRadius: 9999,
                  background: active ? '#263B32' : '#202521',
                  border: active
                    ? '1px solid rgba(216, 188, 130, 0.5)'
                    : '1px solid rgba(174, 184, 172, 0.16)',
                  color: active ? '#D8BC82' : '#C9C2B2',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {FACTION_LABELS[fac]}
              </button>
            );
          })}
        </div>

        {/* Portrait-First 4-Column Roster Grid */}
        <div
          className="scroll-fantasy"
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 10,
            alignContent: 'start',
          }}
        >
          {filtered.map((hero) => {
            const inst = save.heroes[hero.id];
            const isSelected = hero.id === featured.id;

            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => {
                  AudioService.playClick();
                  if (isSelected) {
                    openHeroDetail(hero.id);
                  } else {
                    setFeaturedId(hero.id);
                  }
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '3 / 4',
                    borderRadius: 14,
                    overflow: 'hidden',
                    background: '#202521',
                    border: isSelected
                      ? '2px solid #D8BC82'
                      : '1px solid rgba(174, 184, 172, 0.2)',
                    opacity: inst.unlocked ? 1 : 0.6,
                  }}
                >
                  <img
                    src={hero.assets.portrait}
                    alt={hero.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      filter: inst.unlocked ? 'none' : 'grayscale(0.85) brightness(0.65)',
                    }}
                  />
                  {inst.unlocked ? (
                    <span
                      className="font-mono-num"
                      style={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        padding: '1px 5px',
                        borderRadius: 6,
                        background: 'rgba(24, 29, 25, 0.88)',
                        color: isSelected ? '#D8BC82' : '#EDE8DC',
                        fontSize: 10.5,
                        fontWeight: 500,
                      }}
                    >
                      Nv.{inst.level}
                    </span>
                  ) : (
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IconLock size={20} color="#C9C2B2" />
                    </span>
                  )}
                </div>

                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: isSelected
                      ? '#D8BC82'
                      : inst.unlocked
                        ? '#EDE8DC'
                        : '#C9C2B2',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {hero.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
