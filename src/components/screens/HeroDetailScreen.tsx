import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconBack,
  IconUpgrade,
  IconMagic,
  IconBook,
  IconShield,
  IconSword,
  IconCrystal,
  IconStar,
  IconCoin,
  IconEssence,
} from '@/components/ui/ElyndraIcons';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { HERO_MAP } from '@/data/heroes/heroes';
import { ptBR } from '@/i18n/pt-BR';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import type { EquipmentSlot } from '@/types/game';
import {
  computeHeroPower,
  computeHeroStats,
  formatNumber,
  getAscensionCost,
  getEquipmentStats,
  getLevelUpCost,
} from '@/utils/stats';
import {
  FactionBadge,
  FantasyButton,
  OrnatePanel,
  RarityBadge,
  RarityStars,
} from '@/components/ui/FantasyPrimitives';

type DetailTab = 'stats' | 'skills' | 'gear' | 'lore';

export function HeroDetailScreen() {
  const save = useGameStore((s) => s.save);
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const navigate = useGameStore((s) => s.navigate);
  const levelUpHero = useGameStore((s) => s.levelUpHero);
  const ascendHero = useGameStore((s) => s.ascendHero);
  const upgradeHeroSkill = useGameStore((s) => s.upgradeHeroSkill);
  const equipItem = useGameStore((s) => s.equipItem);
  const unequipItem = useGameStore((s) => s.unequipItem);

  const [tab, setTab] = useState<DetailTab>('stats');
  const [pickingSlot, setPickingSlot] = useState<EquipmentSlot | null>(null);
  const [poseTick, setPoseTick] = useState(0);
  const [showVoiceLine, setShowVoiceLine] = useState(false);

  const triggerHeroPose = () => {
    AudioService.playUltimate();
    setPoseTick((n) => n + 1);
    setShowVoiceLine(true);
    setTimeout(() => setShowVoiceLine(false), 2800);
  };

  const hero = HERO_MAP[selectedHeroId] ?? HERO_MAP.auren;
  const inst = save.heroes[hero.id];
  const stats = computeHeroStats(inst, save.equipmentInventory);
  const power = computeHeroPower(inst, save.equipmentInventory);
  const lvlCost = getLevelUpCost(inst.level);
  const ascCost = getAscensionCost(inst.stars);

  const canLevel =
    inst.unlocked &&
    save.resources.gold >= lvlCost.gold &&
    save.resources.heroExp >= lvlCost.heroExp &&
    save.resources.soulEssence >= lvlCost.soulEssence;

  const canAscend =
    inst.unlocked &&
    inst.stars < 5 &&
    inst.shards >= ascCost.shards &&
    save.resources.soulEssence >= ascCost.soulEssence &&
    save.resources.gold >= ascCost.gold;

  const slotItems = (slot: EquipmentSlot) =>
    save.equipmentInventory.filter(
      (eq) => EQUIPMENT_MAP[eq.templateId]?.slot === slot
    );

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: `radial-gradient(circle at 50% 18%, ${hero.assets.accentColor}26 0%, #090B10 66%)`,
        overflow: 'hidden',
      }}
    >
      {/* Top Character Showcase */}
      <div
        style={{
          position: 'relative',
          height: 245,
          flexShrink: 0,
          overflow: 'hidden',
          borderBottom: '1px solid rgba(216,178,102,0.3)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('heroes')}
          style={{
            position: 'absolute',
            top: 10,
            left: 12,
            zIndex: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 10px',
            borderRadius: 10,
            border: '1px solid rgba(216,178,102,0.4)',
            background: 'rgba(9,14,26,0.86)',
            color: '#f5d88e',
            fontSize: 11.5,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <IconBack size={14} />
          Voltar
        </button>

        {/* Hero identity overlay left */}
        <div
          style={{
            position: 'absolute',
            left: 14,
            bottom: 12,
            zIndex: 8,
            maxWidth: '52%',
          }}
        >
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 4 }}>
            <RarityBadge rarity={hero.rarity} />
            <FactionBadge faction={hero.faction} compact />
          </div>
          <RarityStars stars={inst.stars} size={12} />
          <h2
            className="font-brand"
            style={{
              margin: '2px 0 0',
              fontSize: 22,
              color: '#fff6de',
              textShadow: '0 2px 12px rgba(0,0,0,0.9)',
            }}
          >
            {hero.name}
          </h2>
          <div style={{ fontSize: 11.5, color: '#cbd5e1' }}>
            {hero.title} · {ptBR.classes[hero.heroClass]}
          </div>
          <div
            style={{
              marginTop: 5,
              fontSize: 12,
              fontWeight: 700,
              color: '#f5d88e',
            }}
          >
            Nv.{inst.level} · Poder {formatNumber(power)}
          </div>
        </div>

        {/* Full-body interactive 2.5D HD art right */}
        <AnimatePresence>
          {poseTick > 0 && (
            <motion.div
              key={`aura_${poseTick}`}
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 2.0, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              style={{
                position: 'absolute',
                right: 36,
                bottom: 52,
                width: 120,
                height: 120,
                borderRadius: '50%',
                border: `2.5px solid ${hero.assets.accentColor}`,
                boxShadow: `0 0 28px ${hero.assets.accentColor}`,
                pointerEvents: 'none',
                zIndex: 3,
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showVoiceLine && (
            <motion.div
              key={`quote_${poseTick}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                top: 46,
                left: 12,
                maxWidth: '56%',
                padding: '6px 9px',
                borderRadius: 10,
                background: 'rgba(9,14,26,0.9)',
                border: `1px solid ${hero.assets.accentColor}`,
                fontSize: 10.5,
                fontStyle: 'italic',
                color: '#fae2a3',
                zIndex: 12,
              }}
            >
              “{hero.quote}”
            </motion.div>
          )}
        </AnimatePresence>

        <motion.img
          key={`${hero.id}_${poseTick}`}
          onClick={triggerHeroPose}
          initial={poseTick > 0 ? { scale: 1, y: 0 } : { opacity: 0, x: 24 }}
          animate={
            poseTick > 0
              ? {
                  y: [0, -20, 0],
                  scale: [1, 1.1, 0.98, 1],
                  rotate: [0, -5, 3, 0],
                  opacity: 1,
                }
              : { opacity: 1, x: 0, y: [0, -6, 0] }
          }
          transition={
            poseTick > 0
              ? { duration: 0.48, ease: 'easeOut' }
              : {
                  opacity: { duration: 0.35 },
                  x: { duration: 0.35 },
                  y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                }
          }
          src={hero.assets.fullBody}
          alt={hero.name}
          style={{
            position: 'absolute',
            right: 8,
            bottom: -4,
            height: 240,
            width: 'auto',
            objectFit: 'contain',
            filter: `drop-shadow(0 10px 22px rgba(0,0,0,0.75))`,
            cursor: 'pointer',
            zIndex: 4,
          }}
        />
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 4,
          padding: '8px 12px',
          background: 'rgba(10, 15, 28, 0.9)',
          borderBottom: '1px solid rgba(216,178,102,0.2)',
        }}
      >
        {(
          [
            ['stats', 'Evolução'],
            ['skills', 'Habilidades'],
            ['gear', 'Equipar'],
            ['lore', 'História'],
          ] as [DetailTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setPickingSlot(null);
            }}
            className="font-display"
            style={{
              padding: '7px 4px',
              borderRadius: 9,
              border:
                tab === id
                  ? '1px solid #f5d88e'
                  : '1px solid transparent',
              background:
                tab === id ? 'rgba(216,178,102,0.2)' : 'transparent',
              color: tab === id ? '#fae2a3' : '#9eb0cb',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Scrollable Tab Body */}
      <div className="scroll-fantasy" style={{ flex: 1, padding: '12px 14px 18px' }}>
        {!inst.unlocked && (
          <OrnatePanel style={{ padding: 14, marginBottom: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 12.5, color: '#f5d88e', fontWeight: 700, marginBottom: 6 }}>
              Herói ainda não despertado
            </div>
            <div style={{ fontSize: 11.5, color: '#9eb0cb', marginBottom: 10 }}>
              Visite o Altar das Almas para invocar {hero.name} e desbloquear sua evolução.
            </div>
            <FantasyButton size="sm" variant="astral" onClick={() => navigate('summon')}>
              <IconMagic size={14} />
              Ir ao Altar das Almas
            </FantasyButton>
          </OrnatePanel>
        )}

        {tab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <OrnatePanel style={{ padding: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                <StatRow label="Vida (HP)" value={formatNumber(stats.hp)} />
                <StatRow label="Ataque (ATQ)" value={formatNumber(stats.atk)} />
                <StatRow label="Defesa (DEF)" value={formatNumber(stats.def)} />
                <StatRow label="Velocidade" value={String(stats.spd)} />
                <StatRow label="Taxa Crítica" value={`${Math.round(stats.critRate * 100)}%`} />
                <StatRow label="Linha Ideal" value={hero.recommendedRow === 'front' ? 'Frontal' : 'Traseira'} />
              </div>
            </OrnatePanel>

            {/* Level Up Panel */}
            <OrnatePanel style={{ padding: 12 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <span className="font-display" style={{ fontSize: 13, color: '#f5d88e' }}>
                  Subir Nível ({inst.level} → {inst.level + 1})
                </span>
                <span style={{ fontSize: 11, color: '#9eb0cb' }}>
                  EXP: {formatNumber(save.resources.heroExp)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 10, fontSize: 11.5, marginBottom: 10, color: '#EDE8DC' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <IconCoin size={13} color="#F1D28A" /> {formatNumber(lvlCost.gold)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <IconMagic size={13} color="#4EA8FF" /> {formatNumber(lvlCost.heroExp)} EXP
                </span>
                {lvlCost.soulEssence > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <IconEssence size={13} color="#2EC492" /> {lvlCost.soulEssence} Ess.
                  </span>
                )}
              </div>
              <FantasyButton
                disabled={!canLevel}
                onClick={() => levelUpHero(hero.id)}
                style={{ width: '100%' }}
              >
                <IconUpgrade size={15} />
                Evoluir Herói
              </FantasyButton>
            </OrnatePanel>

            {/* Ascension Panel */}
            <OrnatePanel style={{ padding: 12 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <span className="font-display" style={{ fontSize: 13, color: '#f5d88e' }}>
                  Ascensão de Estrelas ({inst.stars}/5 ★)
                </span>
                <span style={{ fontSize: 11, color: '#d8b4fe' }}>
                  Fragmentos: {inst.shards}/{ascCost.shards}
                </span>
              </div>
              <div style={{ fontSize: 11, color: '#9eb0cb', marginBottom: 10 }}>
                Cada estrela eleva +16% todos os atributos base. Obtenha fragmentos no Altar das Almas.
              </div>
              <FantasyButton
                variant="astral"
                disabled={!canAscend}
                onClick={() => ascendHero(hero.id)}
                style={{ width: '100%' }}
              >
                <IconStar size={14} />
                {inst.stars >= 5
                  ? 'Ascensão Máxima'
                  : `Ascender (${ascCost.shards} Frag · ${ascCost.soulEssence} Ess)`}
              </FantasyButton>
            </OrnatePanel>
          </div>
        )}

        {tab === 'skills' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#cbd5e1' }}>
                Nível das Habilidades: <strong style={{ color: '#f5d88e' }}>Nv.{inst.skillLevel}</strong>
              </span>
              <FantasyButton
                size="sm"
                variant="emerald"
                disabled={!inst.unlocked || inst.skillLevel >= 10}
                onClick={() => upgradeHeroSkill(hero.id)}
              >
                Aprimorar ({600 * inst.skillLevel} Ouro)
              </FantasyButton>
            </div>

            {hero.skills.map((sk) => (
              <OrnatePanel key={sk.id} style={{ padding: 12 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                  }}
                >
                  <span className="font-display" style={{ fontSize: 13.5, color: sk.vfxColor, fontWeight: 700 }}>
                    {sk.name}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: 6,
                      background: 'rgba(255,255,255,0.08)',
                      color: '#f4ecdc',
                      textTransform: 'uppercase',
                    }}
                  >
                    {sk.type === 'ultimate' ? 'Suprema' : sk.type === 'active' ? 'Ativa' : 'Passiva'}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: '#d7e3f4' }}>
                  {sk.description}
                </p>
              </OrnatePanel>
            ))}
          </div>
        )}

        {tab === 'gear' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(['weapon', 'armor', 'accessory'] as EquipmentSlot[]).map((slot) => {
              const eqId = inst.equipment[slot];
              const equipped = save.equipmentInventory.find((i) => i.instanceId === eqId);
              const tpl = equipped ? EQUIPMENT_MAP[equipped.templateId] : null;
              const bonus = equipped ? getEquipmentStats(equipped) : null;

              const Icon = slot === 'weapon' ? IconSword : slot === 'armor' ? IconShield : IconCrystal;

              return (
                <OrnatePanel key={slot} style={{ padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: 'rgba(216,178,102,0.14)',
                          border: '1px solid rgba(216,178,102,0.45)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#f5d88e',
                        }}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: 10.5, color: '#9eb0cb' }}>{ptBR.slots[slot]}</div>
                        <div className="font-display" style={{ fontSize: 13, fontWeight: 700 }}>
                          {tpl ? `${tpl.name} +${equipped!.enhanceLevel}` : 'Espaço Vazio'}
                        </div>
                        {bonus && (
                          <div style={{ fontSize: 10.5, color: '#4ade80' }}>
                            {bonus.atk ? `+${bonus.atk} ATQ ` : ''}
                            {bonus.hp ? `+${bonus.hp} Vida ` : ''}
                            {bonus.def ? `+${bonus.def} DEF ` : ''}
                            {bonus.spd ? `+${bonus.spd} VEL` : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      {equipped && (
                        <FantasyButton
                          size="sm"
                          variant="ghost"
                          onClick={() => unequipItem(hero.id, slot)}
                        >
                          Remover
                        </FantasyButton>
                      )}
                      <FantasyButton
                        size="sm"
                        disabled={!inst.unlocked}
                        onClick={() => setPickingSlot(pickingSlot === slot ? null : slot)}
                      >
                        {equipped ? 'Trocar' : 'Equipar'}
                      </FantasyButton>
                    </div>
                  </div>

                  {/* Available items drawer for this slot */}
                  {pickingSlot === slot && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(216,178,102,0.2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {slotItems(slot).length === 0 ? (
                        <div style={{ fontSize: 11.5, color: '#9eb0cb' }}>
                          Nenhum item deste tipo na mochila. Vença fases ou colete o Baú AFK!
                        </div>
                      ) : (
                        slotItems(slot).map((cand) => {
                          const ctpl = EQUIPMENT_MAP[cand.templateId];
                          const cstats = getEquipmentStats(cand);
                          if (!ctpl) return null;
                          return (
                            <div
                              key={cand.instanceId}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '7px 9px',
                                borderRadius: 10,
                                background: 'rgba(7,11,20,0.75)',
                                border: '1px solid rgba(216,178,102,0.25)',
                              }}
                            >
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 700 }}>
                                  {ctpl.name} +{cand.enhanceLevel}{' '}
                                  {cand.equippedByHeroId && (
                                    <span style={{ fontSize: 10, color: '#fbbf24' }}>
                                      (em {HERO_MAP[cand.equippedByHeroId]?.name})
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: 10.5, color: '#a7f3d0' }}>
                                  {cstats.atk ? `+${cstats.atk} ATQ ` : ''}
                                  {cstats.hp ? `+${cstats.hp} Vida ` : ''}
                                  {cstats.def ? `+${cstats.def} DEF ` : ''}
                                  {cstats.spd ? `+${cstats.spd} VEL` : ''}
                                </div>
                              </div>
                              <FantasyButton
                                size="sm"
                                variant="emerald"
                                onClick={() => {
                                  equipItem(hero.id, cand.instanceId);
                                  setPickingSlot(null);
                                }}
                              >
                                Usar
                              </FantasyButton>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </OrnatePanel>
              );
            })}
          </div>
        )}

        {tab === 'lore' && (
          <OrnatePanel style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#F1D28A', marginBottom: 8 }}>
              <IconBook size={16} />
              <span className="font-display" style={{ fontSize: 13.5, fontWeight: 700 }}>
                Crônica da Alma
              </span>
            </div>
            <blockquote
              style={{
                margin: '0 0 12px',
                padding: '8px 12px',
                borderLeft: `3px solid ${hero.assets.accentColor}`,
                background: 'rgba(7,11,20,0.65)',
                borderRadius: '0 10px 10px 0',
                fontStyle: 'italic',
                fontSize: 12.5,
                color: '#fae2a3',
              }}
            >
              “{hero.quote}”
            </blockquote>
            <p style={{ margin: '0 0 10px', fontSize: 12.5, lineHeight: 1.6, color: '#d7e3f4' }}>
              {hero.lore}
            </p>
            <div style={{ fontSize: 11.5, color: '#9eb0cb' }}>
              <strong>Personalidade:</strong> {hero.personality}
            </div>
          </OrnatePanel>
        )}
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '6px 9px',
        borderRadius: 9,
        background: 'rgba(7, 11, 20, 0.72)',
        fontSize: 12,
      }}
    >
      <span style={{ color: '#9eb0cb' }}>{label}</span>
      <strong style={{ color: '#f4ecdc' }}>{value}</strong>
    </div>
  );
}
