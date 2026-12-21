import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  IconBack,
  IconSwords,
  IconWand,
  IconBolt,
  IconMagic,
  IconShield,
} from '@/components/ui/ElyndraIcons';
import { ENEMY_MAP } from '@/data/enemies/enemies';
import { HEROES, HERO_MAP } from '@/data/heroes/heroes';
import { ALL_STAGES, STAGE_MAP } from '@/data/stages/campaign';
import { useGameStore } from '@/store/useGameStore';
import type { FactionId } from '@/types/game';
import { computeFormationSynergy, computeTeamPower, formatNumber } from '@/utils/stats';
import {
  CrestHeroTile,
  FactionBadge,
  FactionMedallionBar,
  FantasyButton,
} from '@/components/ui/FantasyPrimitives';

// 2.5D Battlefield standing coordinates (%) for Pre-Battle Formation
const ALLY_POS: { left: string; top: string; scale: number }[] = [
  { left: '34%', top: '53%', scale: 1.0 },  // Slot 0: Front Top
  { left: '36%', top: '76%', scale: 1.05 }, // Slot 1: Front Bottom
  { left: '15%', top: '44%', scale: 0.92 }, // Slot 2: Back Top
  { left: '12%', top: '64%', scale: 0.96 }, // Slot 3: Back Mid
  { left: '17%', top: '83%', scale: 1.0 },  // Slot 4: Back Bottom
];

const ENEMY_POS: { left: string; top: string; scale: number }[] = [
  { left: '66%', top: '53%', scale: 1.0 },
  { left: '64%', top: '76%', scale: 1.05 },
  { left: '85%', top: '44%', scale: 0.92 },
  { left: '88%', top: '64%', scale: 0.96 },
  { left: '83%', top: '83%', scale: 1.0 },
];

export function FormationScreen() {
  const save = useGameStore((s) => s.save);
  const selectedStageId = useGameStore((s) => s.selectedStageId);
  const setFormationSlot = useGameStore((s) => s.setFormationSlot);
  const autoFillFormation = useGameStore((s) => s.autoFillFormation);
  const startBattle = useGameStore((s) => s.startBattle);
  const navigate = useGameStore((s) => s.navigate);

  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [filter, setFilter] = useState<FactionId | 'all'>('all');

  const stage = STAGE_MAP[selectedStageId] ?? ALL_STAGES[0];
  const synergy = computeFormationSynergy(save.formation);
  const teamPower = computeTeamPower(
    save.formation,
    save.heroes,
    save.equipmentInventory
  );

  const visibleHeroes = HEROES.filter(
    (h) => filter === 'all' || h.faction === filter
  ).sort((a, b) => {
    const ia = save.heroes[a.id];
    const ib = save.heroes[b.id];
    if (ia.unlocked !== ib.unlocked) return ia.unlocked ? -1 : 1;
    return ib.level - ia.level;
  });

  const handleRosterTap = (heroId: string) => {
    const inst = save.heroes[heroId];
    if (!inst?.unlocked) return;

    const existingIdx = save.formation.indexOf(heroId);
    if (existingIdx !== -1) {
      // Remove if already deployed
      setFormationSlot(existingIdx, null);
      setActiveSlot(existingIdx);
      return;
    }

    // Place into activeSlot (or first empty slot)
    const emptyIdx = save.formation.findIndex((id) => id === null);
    const targetSlot = save.formation[activeSlot] === null ? activeSlot : emptyIdx !== -1 ? emptyIdx : activeSlot;
    setFormationSlot(targetSlot, heroId);

    const nextEmpty = save.formation.findIndex(
      (id, idx) => idx !== targetSlot && id === null
    );
    if (nextEmpty !== -1) setActiveSlot(nextEmpty);
  };

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#090B10',
      }}
    >
      {/* UPPER 56%: LIVE 2.5D BATTLEFIELD PREPARATION STAGE */}
      <div
        style={{
          position: 'relative',
          flex: 1.18,
          minHeight: 280,
          overflow: 'hidden',
          borderBottom: '2px solid #C9A45C',
        }}
      >
        <img
          src={stage.battlefieldBg}
          alt={stage.name}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(14,10,8,0.72) 0%, rgba(14,10,8,0.12) 34%, rgba(14,10,8,0.48) 100%)',
            zIndex: 1,
          }}
        />

        {/* Top VS Power Bar + Stage Title */}
        <div
          style={{
            position: 'relative',
            zIndex: 12,
            padding: '10px 12px 0',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 15,
                fontWeight: 900,
                color: '#ffd86b',
                textShadow: '0 2px 6px #000',
              }}
            >
              <IconBolt size={14} color="#F1D28A" />
              {formatNumber(teamPower)}
            </div>

            <span
              className="font-brand"
              style={{
                fontSize: 18,
                color: '#EDE8DC',
                textShadow: '0 2px 8px #000',
              }}
            >
              VS
            </span>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 15,
                fontWeight: 900,
                color: '#f87171',
                textShadow: '0 2px 6px #000',
              }}
            >
              <IconBolt size={14} color="#f87171" />
              {formatNumber(stage.recommendedPower)}
            </div>
          </div>

          <div
            style={{
              display: 'inline-block',
              marginTop: 4,
              padding: '3px 12px',
              borderRadius: 8,
              background: 'rgba(9, 11, 16, 0.84)',
              border: '1px solid rgba(201, 164, 92, 0.55)',
              fontSize: 11,
              color: '#EDE8DC',
              fontWeight: 700,
            }}
          >
            Estágio: {stage.id} · {stage.name}
          </div>

          {synergy && (
            <div
              style={{
                marginTop: 4,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 9px',
                borderRadius: 8,
                background: 'rgba(17, 28, 44, 0.9)',
                border: '1px solid #4EA8FF',
                color: '#90D5FF',
                fontSize: 10,
                fontWeight: 700,
                marginLeft: 6,
              }}
            >
              <IconMagic size={11} color="#4EA8FF" />
              {synergy.label}: {synergy.description}
            </div>
          )}
        </div>

        {/* 5 Interactive Ally Pedestal Slots directly on the 2.5D Arena */}
        {ALLY_POS.map((pos, slotIdx) => {
          const heroId = save.formation[slotIdx];
          const hero = heroId ? HERO_MAP[heroId] : null;
          const inst = heroId ? save.heroes[heroId] : null;
          const isSelected = activeSlot === slotIdx;

          return (
            <button
              key={`ally_${slotIdx}`}
              type="button"
              onClick={() => {
                if (hero) {
                  setFormationSlot(slotIdx, null);
                }
                setActiveSlot(slotIdx);
              }}
              style={{
                position: 'absolute',
                left: pos.left,
                top: pos.top,
                transform: 'translate(-50%, -50%)',
                zIndex: Math.round(parseFloat(pos.top)),
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Glowing Rune Pedestal under feet */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  width: 68,
                  height: 22,
                  borderRadius: '50%',
                  background: isSelected
                    ? 'radial-gradient(ellipse, rgba(140,242,255,0.65) 0%, transparent 72%)'
                    : 'radial-gradient(ellipse, rgba(224,182,92,0.45) 0%, transparent 72%)',
                  border: isSelected
                    ? '2px solid #8cf2ff'
                    : '1.5px solid rgba(255, 226, 153, 0.65)',
                }}
              />

              {hero && inst ? (
                <>
                  <motion.img
                    src={hero.assets.combat}
                    alt={hero.name}
                    animate={{ y: [0, -4, 0] }}
                    transition={{
                      duration: 2.0 + slotIdx * 0.25,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      height: 86 * pos.scale,
                      width: 'auto',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.8))',
                      position: 'relative',
                      zIndex: 2,
                    }}
                  />
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      padding: '1px 6px',
                      borderRadius: 99,
                      background: 'rgba(18, 12, 8, 0.88)',
                      border: '1px solid #d4a85a',
                      fontSize: 9.5,
                      fontWeight: 800,
                      color: '#fff4dc',
                      marginTop: -4,
                      position: 'relative',
                      zIndex: 3,
                    }}
                  >
                    <FactionBadge faction={hero.faction} compact />
                    Nv.{inst.level}
                  </div>
                </>
              ) : (
                <div
                  style={{
                    width: 58,
                    height: 54,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isSelected ? '#8cf2ff' : '#ffe299',
                    fontSize: 10,
                    fontWeight: 800,
                    textShadow: '0 1px 4px #000',
                  }}
                >
                  + #{slotIdx + 1}
                </div>
              )}
            </button>
          );
        })}

        {/* Enemy Formation Standing on Right Pedestals */}
        {stage.enemies.map((placement, idx) => {
          const enemy = ENEMY_MAP[placement.enemyId];
          if (!enemy) return null;
          const pos = ENEMY_POS[placement.slotIndex % ENEMY_POS.length];

          return (
            <div
              key={`enemy_${idx}`}
              style={{
                position: 'absolute',
                left: pos.left,
                top: pos.top,
                transform: 'translate(-50%, -50%)',
                zIndex: Math.round(parseFloat(pos.top)),
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  bottom: 8,
                  width: enemy.isBoss ? 78 : 64,
                  height: 20,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse, rgba(224,83,83,0.48) 0%, transparent 72%)',
                  border: '1.5px solid rgba(248, 113, 113, 0.72)',
                }}
              />
              <motion.img
                src={enemy.sprite}
                alt={enemy.name}
                animate={{ y: [0, -4, 0] }}
                transition={{
                  duration: 2.2 + idx * 0.22,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{
                  height: (enemy.isBoss ? 100 : 82) * pos.scale,
                  width: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.82))',
                  position: 'relative',
                  zIndex: 2,
                }}
              />
              <div
                style={{
                  padding: '1px 7px',
                  borderRadius: 99,
                  background: 'rgba(30, 12, 12, 0.88)',
                  border: '1px solid #f87171',
                  fontSize: 9.5,
                  fontWeight: 800,
                  color: '#fee2e2',
                  marginTop: -4,
                  position: 'relative',
                  zIndex: 3,
                }}
              >
                Nv.{placement.level}
              </div>
            </div>
          );
        })}
      </div>

      {/* LOWER 44%: OBSIDIAN-GOLD HERO ROSTER DRAWER + GILDED "BATALHA" CTA */}
      <div
        className="obsidian-surface"
        style={{
          flex: 0.95,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          className="scroll-fantasy"
          style={{
            flex: 1,
            padding: '10px 10px 6px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridAutoRows: '102px',
            gap: 7,
            alignContent: 'start',
          }}
        >
          {visibleHeroes.map((h) => {
            const inst = save.heroes[h.id];
            return (
              <CrestHeroTile
                key={h.id}
                hero={h}
                instance={inst}
                deployed={save.formation.includes(h.id)}
                onClick={() => handleRosterTap(h.id)}
              />
            );
          })}
        </div>

        <div style={{ padding: '4px 12px 6px', display: 'flex', justifyContent: 'center' }}>
          <FactionMedallionBar value={filter} onChange={setFilter} />
        </div>

        <div
          style={{
            padding: '8px 10px 10px',
            background: 'linear-gradient(180deg, #111c2c 0%, #090b10 100%)',
            borderTop: '1.5px solid rgba(201, 164, 92, 0.55)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <button
            type="button"
            aria-label="Voltar"
            onClick={() => navigate('campaign')}
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              border: '1.5px solid rgba(201,164,92,0.58)',
              background: 'linear-gradient(180deg, #17253a 0%, #090b10 100%)',
              color: '#F1D28A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <IconBack size={18} />
          </button>

          <FantasyButton
            size="sm"
            variant="ghost"
            onClick={autoFillFormation}
            style={{ padding: '10px 12px', fontSize: 11.5 }}
          >
            <IconWand size={14} color="#F1D28A" />
            Auto
          </FantasyButton>

          <FantasyButton
            variant="gold"
            onClick={() => startBattle(stage.id)}
            style={{ flex: 1, padding: '11px 14px', fontSize: 14.5 }}
          >
            <IconSwords size={16} />
            BATALHA
          </FantasyButton>

          <button
            type="button"
            aria-label="Heróis"
            onClick={() => navigate('heroes')}
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              border: '1.5px solid rgba(201,164,92,0.58)',
              background: 'linear-gradient(180deg, #17253a 0%, #090b10 100%)',
              color: '#F1D28A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <IconShield size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
