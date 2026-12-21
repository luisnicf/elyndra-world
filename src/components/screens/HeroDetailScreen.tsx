import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconBack,
  IconBolt,
  IconBook,
  IconChevronRight,
  IconCoin,
  IconCrystal,
  IconEssence,
  IconMagic,
  IconShield,
  IconStar,
  IconSword,
  IconSwords,
  IconUpgrade,
} from '@/components/ui/ElyndraIcons';
import { HeroStageCanvas } from '@/components/heroes/HeroStageCanvas';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { HEROES, HERO_MAP } from '@/data/heroes/heroes';
import { characterRigRegistry } from '@/game/animation/CharacterRegistry';
import type { AnimationStateId } from '@/game/animation/types';
import { ptBR } from '@/i18n/pt-BR';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import type { EquipmentSlot, Rarity } from '@/types/game';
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

const RARITY_BORDER: Record<Rarity, string> = {
  rare: '#4EA8FF',
  epic: '#9B6BFF',
  legendary: '#F1D28A',
};

export function HeroDetailScreen() {
  const save = useGameStore((s) => s.save);
  const selectedHeroId = useGameStore((s) => s.selectedHeroId);
  const navigate = useGameStore((s) => s.navigate);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const levelUpHero = useGameStore((s) => s.levelUpHero);
  const ascendHero = useGameStore((s) => s.ascendHero);
  const upgradeHeroSkill = useGameStore((s) => s.upgradeHeroSkill);
  const equipItem = useGameStore((s) => s.equipItem);
  const unequipItem = useGameStore((s) => s.unequipItem);

  const [tab, setTab] = useState<DetailTab>('stats');
  const [pickingSlot, setPickingSlot] = useState<EquipmentSlot | null>(null);
  const [poseTick, setPoseTick] = useState(0);
  const [showVoiceLine, setShowVoiceLine] = useState(false);
  const [stageCommand, setStageCommand] = useState<{ state: AnimationStateId; tick: number }>({
    state: 'idle',
    tick: 0,
  });

  const triggerSkillPreview = (skillType: 'ultimate' | 'active' | 'passive') => {
    AudioService.playUltimate();
    const state: AnimationStateId =
      skillType === 'ultimate' ? 'ultimate' : skillType === 'active' ? 'skill' : 'cast';
    setStageCommand((prev) => ({ state, tick: prev.tick + 1 }));
    setShowVoiceLine(true);
    setTimeout(() => setShowVoiceLine(false), 2400);
  };

  const hero = HERO_MAP[selectedHeroId] ?? HERO_MAP.nyxen ?? HERO_MAP.auren;
  const inst = save.heroes[hero.id];
  const stats = computeHeroStats(inst, save.equipmentInventory);
  const power = computeHeroPower(inst, save.equipmentInventory);
  const lvlCost = getLevelUpCost(inst.level);
  const ascCost = getAscensionCost(inst.stars);
  const rigConfig = useMemo(() => characterRigRegistry.get(hero.id), [hero.id]);

  const heroAccent = hero.id === 'nyxen' ? '#9B6BFF' : hero.assets.accentColor;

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

  const triggerHeroVoice = () => {
    AudioService.playUltimate();
    setPoseTick((n) => n + 1);
    setShowVoiceLine(true);
    setTimeout(() => setShowVoiceLine(false), 2600);
  };

  const cycleHero = (delta: -1 | 1) => {
    const idx = HEROES.findIndex((h) => h.id === hero.id);
    const nextIdx = (idx + delta + HEROES.length) % HEROES.length;
    setPickingSlot(null);
    setShowVoiceLine(false);
    openHeroDetail(HEROES[nextIdx].id);
  };

  const openSlotPicker = (slot: EquipmentSlot) => {
    AudioService.playClick();
    setTab('gear');
    setPickingSlot((prev) => (prev === slot ? null : slot));
  };

  const getEquippedInfo = (slot: EquipmentSlot) => {
    const eqId = inst.equipment[slot];
    const equipped = save.equipmentInventory.find((i) => i.instanceId === eqId) ?? null;
    const tpl = equipped ? EQUIPMENT_MAP[equipped.templateId] ?? null : null;
    return { equipped, tpl };
  };

  const weaponInfo = getEquippedInfo('weapon');
  const armorInfo = getEquippedInfo('armor');
  const accessoryInfo = getEquippedInfo('accessory');
  const ultSkill = hero.skills[0];

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        background: `radial-gradient(circle at 50% 16%, ${heroAccent}26 0%, #111C2C 34%, #090B10 72%)`,
        overflow: 'hidden',
      }}
    >
      {/* =====================================================================
          HERO STAGE: GRAND CENTERED ANIMATED PROTAGONIST + FLANKING GEAR SLOTS
         ===================================================================== */}
      <div
        style={{
          position: 'relative',
          height: 318,
          flexShrink: 0,
          overflow: 'hidden',
          borderBottom: '1.5px solid rgba(201, 164, 92, 0.42)',
          background: `radial-gradient(ellipse at 50% 48%, ${heroAccent}22 0%, rgba(17, 28, 44, 0.52) 48%, rgba(9, 11, 16, 0.94) 100%)`,
        }}
      >
        {/* Subtle ornate elven arch backdrop lines */}
        <svg
          viewBox="0 0 400 320"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: 0.28,
          }}
        >
          <path
            d="M40 320 V120 Q200 10 360 120 V320"
            fill="none"
            stroke="#C9A45C"
            strokeWidth="1.2"
          />
          <path
            d="M62 320 V132 Q200 32 338 132 V320"
            fill="none"
            stroke={heroAccent}
            strokeWidth="0.9"
            strokeDasharray="4 6"
          />
        </svg>

        {/* Top-Left Back Button */}
        <button
          type="button"
          onClick={() => navigate('heroes')}
          style={{
            position: 'absolute',
            top: 9,
            left: 10,
            zIndex: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '5px 9px',
            borderRadius: 8,
            border: '1px solid rgba(201, 164, 92, 0.48)',
            background: 'rgba(9, 11, 16, 0.84)',
            color: '#F1D28A',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <IconBack size={13} />
          Voltar
        </button>

        {/* Top-Right Showcase Shortcut (when hero has a live 2D skeletal rig) */}
        {rigConfig && (
          <button
            type="button"
            onClick={() => navigate('showcase')}
            style={{
              position: 'absolute',
              top: 9,
              right: 10,
              zIndex: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 9px',
              borderRadius: 8,
              border: `1px solid ${heroAccent}88`,
              background: 'rgba(9, 11, 16, 0.84)',
              color: heroAccent === '#9B6BFF' ? '#C4B5FD' : '#F1D28A',
              fontSize: 10,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <IconSwords size={12} />
            Showcase
          </button>
        )}

        {/* Top-Center Hero Identity Crest (Rarity, Stars, Title, Name) */}
        <div
          style={{
            position: 'absolute',
            top: 7,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
            width: '58%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
            <RarityBadge rarity={hero.rarity} />
            <FactionBadge faction={hero.faction} compact />
          </div>
          <RarityStars stars={inst.stars} size={11} />
          <div
            style={{
              fontSize: 10,
              color: '#C9A45C',
              fontWeight: 600,
              letterSpacing: '0.04em',
              marginTop: 1,
            }}
          >
            {hero.title} · {ptBR.classes[hero.heroClass]}
          </div>
          <h2
            className="font-brand"
            style={{
              margin: 0,
              fontSize: 20,
              lineHeight: 1.1,
              color: '#EDE8DC',
              textShadow: `0 2px 12px rgba(0, 0, 0, 0.95), 0 0 14px ${heroAccent}66`,
            }}
          >
            {hero.name}
          </h2>
        </div>

        {/* Left Flanking Real Equipment Column (Arma + Armadura) */}
        <div
          style={{
            position: 'absolute',
            left: 10,
            top: 76,
            zIndex: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <FlankGearSlot
            label="Arma"
            icon={<IconSword size={20} />}
            equippedName={weaponInfo.tpl?.name ?? null}
            enhanceLevel={weaponInfo.equipped?.enhanceLevel ?? 0}
            rarity={weaponInfo.tpl?.rarity ?? null}
            active={tab === 'gear' && pickingSlot === 'weapon'}
            onClick={() => openSlotPicker('weapon')}
          />
          <FlankGearSlot
            label="Armadura"
            icon={<IconShield size={20} />}
            equippedName={armorInfo.tpl?.name ?? null}
            enhanceLevel={armorInfo.equipped?.enhanceLevel ?? 0}
            rarity={armorInfo.tpl?.rarity ?? null}
            active={tab === 'gear' && pickingSlot === 'armor'}
            onClick={() => openSlotPicker('armor')}
          />
        </div>

        {/* Right Flanking Real Equipment & Ultimate Column (Acessório + Suprema) */}
        <div
          style={{
            position: 'absolute',
            right: 10,
            top: 76,
            zIndex: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <FlankGearSlot
            label="Acessório"
            icon={<IconCrystal size={20} />}
            equippedName={accessoryInfo.tpl?.name ?? null}
            enhanceLevel={accessoryInfo.equipped?.enhanceLevel ?? 0}
            rarity={accessoryInfo.tpl?.rarity ?? null}
            active={tab === 'gear' && pickingSlot === 'accessory'}
            onClick={() => openSlotPicker('accessory')}
          />
          <FlankGearSlot
            label="Suprema"
            icon={<IconMagic size={20} />}
            equippedName={ultSkill.name}
            enhanceLevel={inst.skillLevel}
            rarity={hero.rarity}
            active={tab === 'skills'}
            accentOverride={heroAccent}
            badgePrefix="Nv."
            onClick={() => {
              AudioService.playClick();
              setTab('skills');
              setPickingSlot(null);
            }}
          />
        </div>

        {/* Hero Prev / Next Navigation Arrows */}
        <button
          type="button"
          aria-label="Herói anterior"
          onClick={() => cycleHero(-1)}
          style={{
            position: 'absolute',
            left: 12,
            bottom: 14,
            zIndex: 13,
            width: 30,
            height: 30,
            borderRadius: 8,
            border: '1px solid rgba(201, 164, 92, 0.45)',
            background: 'rgba(9, 11, 16, 0.82)',
            color: '#F1D28A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <IconBack size={14} />
        </button>

        <button
          type="button"
          aria-label="Próximo herói"
          onClick={() => cycleHero(1)}
          style={{
            position: 'absolute',
            right: 12,
            bottom: 14,
            zIndex: 13,
            width: 30,
            height: 30,
            borderRadius: 8,
            border: '1px solid rgba(201, 164, 92, 0.45)',
            background: 'rgba(9, 11, 16, 0.82)',
            color: '#F1D28A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <IconChevronRight size={14} />
        </button>

        {/* CENTER PROTAGONIST: LIVE 2D SKELETAL PHASER STAGE (NYXEN & AUREN) OR 2.5D ILLUSTRATION */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 0,
            transform: 'translateX(-50%)',
            width: 248,
            height: 256,
            zIndex: 6,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          {rigConfig ? (
            <HeroStageCanvas
              key={rigConfig.id}
              rigConfig={rigConfig}
              commandState={stageCommand.state}
              commandTick={stageCommand.tick}
              onDemoTrigger={() => triggerHeroVoice()}
            />
          ) : (
            <motion.img
              key={`${hero.id}_${poseTick}`}
              onClick={triggerHeroVoice}
              initial={poseTick > 0 ? { scale: 1, y: 0 } : { opacity: 0, scale: 0.94 }}
              animate={
                poseTick > 0
                  ? { y: [0, -16, 0], scale: [1, 1.07, 0.98, 1], opacity: 1 }
                  : { opacity: 1, y: [0, -6, 0] }
              }
              transition={
                poseTick > 0
                  ? { duration: 0.46, ease: 'easeOut' }
                  : { opacity: { duration: 0.3 }, y: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' } }
              }
              src={hero.assets.fullBody}
              alt={hero.name}
              style={{
                height: 238,
                width: 'auto',
                objectFit: 'contain',
                filter: `drop-shadow(0 12px 24px rgba(0, 0, 0, 0.82)) drop-shadow(0 0 14px ${heroAccent}44)`,
                cursor: 'pointer',
              }}
            />
          )}
        </div>

        {/* Tap Hint / Voiced Quote Banner */}
        <AnimatePresence mode="wait">
          {showVoiceLine ? (
            <motion.div
              key={`quote_${poseTick}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              style={{
                position: 'absolute',
                bottom: 10,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 15,
                maxWidth: '72%',
                padding: '5px 11px',
                borderRadius: 9,
                background: 'rgba(9, 11, 16, 0.92)',
                border: `1px solid ${heroAccent}`,
                boxShadow: `0 6px 20px rgba(0,0,0,0.75), 0 0 12px ${heroAccent}33`,
                fontSize: 10.5,
                fontStyle: 'italic',
                color: '#EDE8DC',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              “{hero.quote}”
            </motion.div>
          ) : (
            <div
              key="tap_hint"
              style={{
                position: 'absolute',
                bottom: 6,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 11,
                padding: '2px 9px',
                borderRadius: 99,
                background: 'rgba(9, 11, 16, 0.65)',
                border: '1px solid rgba(201, 164, 92, 0.24)',
                fontSize: 9,
                color: '#8993A5',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              {rigConfig ? 'Toque no herói para demonstrar ataque' : 'Toque no herói para interagir'}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* =====================================================================
          COMPACT POWER & CORE ATTRIBUTES BAR (INSPIRED BY REFERENCE LAYOUT)
         ===================================================================== */}
      <div
        style={{
          padding: '7px 12px',
          background:
            'linear-gradient(180deg, rgba(17, 28, 44, 0.96) 0%, rgba(9, 11, 16, 0.98) 100%)',
          borderBottom: '1px solid rgba(201, 164, 92, 0.34)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            className="font-display"
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: '#EDE8DC',
              padding: '2px 7px',
              borderRadius: 6,
              background: 'rgba(201, 164, 92, 0.16)',
              border: '1px solid rgba(201, 164, 92, 0.4)',
            }}
          >
            Nv.{inst.level}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              fontSize: 13.5,
              fontWeight: 800,
              color: '#F1D28A',
            }}
          >
            <IconBolt size={13} color="#F1D28A" />
            {formatNumber(power)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 10.5, color: '#CBD5E1' }}>
          <span>
            <strong style={{ color: '#6EE7B7' }}>HP</strong> {formatNumber(stats.hp)}
          </span>
          <span>
            <strong style={{ color: '#F1D28A' }}>ATQ</strong> {formatNumber(stats.atk)}
          </span>
          <span>
            <strong style={{ color: '#93C5FD' }}>DEF</strong> {formatNumber(stats.def)}
          </span>
        </div>
      </div>

      {/* =====================================================================
          BOTTOM SECTION TABS (EVOLUÇÃO · HABILIDADES · EQUIPAMENTOS · HISTÓRIA)
         ===================================================================== */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 5,
          padding: '7px 10px',
          background: 'rgba(9, 11, 16, 0.92)',
          borderBottom: '1px solid rgba(201, 164, 92, 0.2)',
          flexShrink: 0,
        }}
      >
        {(
          [
            ['stats', 'Evolução'],
            ['skills', 'Habilidades'],
            ['gear', 'Equipamentos'],
            ['lore', 'História'],
          ] as [DetailTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              AudioService.playClick();
              setTab(id);
              if (id !== 'gear') setPickingSlot(null);
            }}
            className="font-display"
            style={{
              padding: '6px 3px',
              borderRadius: 8,
              border:
                tab === id
                  ? '1px solid #F1D28A'
                  : '1px solid rgba(201, 164, 92, 0.2)',
              background:
                tab === id
                  ? 'linear-gradient(180deg, rgba(201,164,92,0.28) 0%, rgba(17,28,44,0.92) 100%)'
                  : 'rgba(14, 20, 31, 0.72)',
              color: tab === id ? '#F1D28A' : '#8993A5',
              fontSize: 10.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Scrollable Tab Content */}
      <div className="scroll-fantasy" style={{ flex: 1, minHeight: 0, padding: '10px 12px 16px' }}>
        {!inst.unlocked && (
          <OrnatePanel style={{ padding: 12, marginBottom: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: '#F1D28A', fontWeight: 700, marginBottom: 4 }}>
              Herói ainda não despertado
            </div>
            <div style={{ fontSize: 11, color: '#8993A5', marginBottom: 9 }}>
              Visite o Altar das Almas para invocar {hero.name} e desbloquear sua evolução.
            </div>
            <FantasyButton size="sm" variant="astral" onClick={() => navigate('summon')}>
              <IconMagic size={13} />
              Ir ao Altar das Almas
            </FantasyButton>
          </OrnatePanel>
        )}

        {tab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {/* Compact Full Attributes Grid */}
            <OrnatePanel style={{ padding: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                <StatPill label="Vida" value={formatNumber(stats.hp)} />
                <StatPill label="Ataque" value={formatNumber(stats.atk)} />
                <StatPill label="Defesa" value={formatNumber(stats.def)} />
                <StatPill label="Velocidade" value={String(stats.spd)} />
                <StatPill label="Crítico" value={`${Math.round(stats.critRate * 100)}%`} />
                <StatPill label="Linha" value={hero.recommendedRow === 'front' ? 'Frontal' : 'Traseira'} />
              </div>
            </OrnatePanel>

            {/* Level Up Panel */}
            <OrnatePanel style={{ padding: 11 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 7,
                }}
              >
                <span className="font-display" style={{ fontSize: 12.5, color: '#F1D28A' }}>
                  Subir Nível ({inst.level} → {inst.level + 1})
                </span>
                <span style={{ fontSize: 10.5, color: '#8993A5' }}>
                  EXP: {formatNumber(save.resources.heroExp)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 10, fontSize: 11, marginBottom: 9, color: '#EDE8DC' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <IconCoin size={12} color="#F1D28A" /> {formatNumber(lvlCost.gold)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <IconMagic size={12} color="#4EA8FF" /> {formatNumber(lvlCost.heroExp)} EXP
                </span>
                {lvlCost.soulEssence > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <IconEssence size={12} color="#2EC492" /> {lvlCost.soulEssence} Ess.
                  </span>
                )}
              </div>
              <FantasyButton
                disabled={!canLevel}
                onClick={() => levelUpHero(hero.id)}
                style={{ width: '100%' }}
              >
                <IconUpgrade size={14} />
                Evoluir Herói
              </FantasyButton>
            </OrnatePanel>

            {/* Star Ascension Panel */}
            <OrnatePanel style={{ padding: 11 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 5,
                }}
              >
                <span className="font-display" style={{ fontSize: 12.5, color: '#F1D28A' }}>
                  Ascensão de Estrelas ({inst.stars}/5 ★)
                </span>
                <span style={{ fontSize: 10.5, color: '#C4B5FD' }}>
                  Fragmentos: {inst.shards}/{ascCost.shards}
                </span>
              </div>
              <div style={{ fontSize: 10.5, color: '#8993A5', marginBottom: 9 }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11.5, color: '#CBD5E1' }}>
                Nível das Habilidades: <strong style={{ color: '#F1D28A' }}>Nv.{inst.skillLevel}</strong>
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
              <OrnatePanel key={sk.id} style={{ padding: 11 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                    gap: 6,
                  }}
                >
                  <span className="font-display" style={{ fontSize: 13, color: sk.vfxColor, fontWeight: 700 }}>
                    {sk.name}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {rigConfig && (
                      <button
                        type="button"
                        onClick={() => triggerSkillPreview(sk.type)}
                        style={{
                          fontSize: 9.5,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 6,
                          border: `1px solid ${sk.vfxColor}88`,
                          background: `${sk.vfxColor}22`,
                          color: '#EDE8DC',
                          cursor: 'pointer',
                        }}
                      >
                        Testar
                      </button>
                    )}
                    <span
                      style={{
                        fontSize: 9.5,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 6,
                        background: 'rgba(255,255,255,0.08)',
                        color: '#EDE8DC',
                        textTransform: 'uppercase',
                      }}
                    >
                      {sk.type === 'ultimate' ? 'Suprema' : sk.type === 'active' ? 'Ativa' : 'Passiva'}
                    </span>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 11.5, lineHeight: 1.5, color: '#CBD5E1' }}>
                  {sk.description}
                </p>
              </OrnatePanel>
            ))}
          </div>
        )}

        {tab === 'gear' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {(['weapon', 'armor', 'accessory'] as EquipmentSlot[]).map((slot) => {
              const eqId = inst.equipment[slot];
              const equipped = save.equipmentInventory.find((i) => i.instanceId === eqId);
              const tpl = equipped ? EQUIPMENT_MAP[equipped.templateId] : null;
              const bonus = equipped ? getEquipmentStats(equipped) : null;

              const Icon = slot === 'weapon' ? IconSword : slot === 'armor' ? IconShield : IconCrystal;

              return (
                <OrnatePanel
                  key={slot}
                  style={{
                    padding: 11,
                    borderColor:
                      pickingSlot === slot ? '#F1D28A' : 'rgba(201, 164, 92, 0.45)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 9,
                          background: 'rgba(201, 164, 92, 0.14)',
                          border: `1.5px solid ${tpl ? RARITY_BORDER[tpl.rarity] : 'rgba(201, 164, 92, 0.4)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: tpl ? RARITY_BORDER[tpl.rarity] : '#C9A45C',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={17} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 10, color: '#8993A5' }}>{ptBR.slots[slot]}</div>
                        <div
                          className="font-display"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 700,
                            color: '#EDE8DC',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {tpl ? `${tpl.name} +${equipped!.enhanceLevel}` : 'Espaço Vazio'}
                        </div>
                        {bonus && (
                          <div style={{ fontSize: 10, color: '#6EE7B7' }}>
                            {bonus.atk ? `+${bonus.atk} ATQ ` : ''}
                            {bonus.hp ? `+${bonus.hp} Vida ` : ''}
                            {bonus.def ? `+${bonus.def} DEF ` : ''}
                            {bonus.spd ? `+${bonus.spd} VEL` : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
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

                  {pickingSlot === slot && (
                    <div
                      style={{
                        marginTop: 9,
                        paddingTop: 9,
                        borderTop: '1px solid rgba(201, 164, 92, 0.22)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      {slotItems(slot).length === 0 ? (
                        <div style={{ fontSize: 11, color: '#8993A5' }}>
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
                                borderRadius: 9,
                                background: 'rgba(9, 11, 16, 0.8)',
                                border: `1px solid ${RARITY_BORDER[ctpl.rarity]}55`,
                              }}
                            >
                              <div>
                                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#EDE8DC' }}>
                                  {ctpl.name} +{cand.enhanceLevel}{' '}
                                  {cand.equippedByHeroId && (
                                    <span style={{ fontSize: 9.5, color: '#F1D28A' }}>
                                      (em {HERO_MAP[cand.equippedByHeroId]?.name})
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: 10, color: '#6EE7B7' }}>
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
          <OrnatePanel style={{ padding: 13 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#F1D28A', marginBottom: 8 }}>
              <IconBook size={15} />
              <span className="font-display" style={{ fontSize: 13, fontWeight: 700 }}>
                Crônica da Alma
              </span>
            </div>
            <blockquote
              style={{
                margin: '0 0 11px',
                padding: '8px 11px',
                borderLeft: `3px solid ${heroAccent}`,
                background: 'rgba(9, 11, 16, 0.72)',
                borderRadius: '0 9px 9px 0',
                fontStyle: 'italic',
                fontSize: 12,
                color: '#F1D28A',
              }}
            >
              “{hero.quote}”
            </blockquote>
            <p style={{ margin: '0 0 9px', fontSize: 12, lineHeight: 1.6, color: '#CBD5E1' }}>
              {hero.lore}
            </p>
            <div style={{ fontSize: 11, color: '#8993A5' }}>
              <strong>Personalidade:</strong> {hero.personality}
            </div>
          </OrnatePanel>
        )}
      </div>
    </div>
  );
}

function FlankGearSlot({
  label,
  icon,
  equippedName,
  enhanceLevel,
  rarity,
  active,
  accentOverride,
  badgePrefix = '+',
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  equippedName: string | null;
  enhanceLevel: number;
  rarity: Rarity | null;
  active: boolean;
  accentOverride?: string;
  badgePrefix?: string;
  onClick: () => void;
}) {
  const borderCol = active
    ? '#F1D28A'
    : accentOverride
      ? accentOverride
      : rarity
        ? RARITY_BORDER[rarity]
        : 'rgba(201, 164, 92, 0.42)';

  return (
    <button
      type="button"
      onClick={onClick}
      title={equippedName ? `${label}: ${equippedName}` : `Equipar ${label}`}
      style={{
        position: 'relative',
        width: 56,
        height: 58,
        borderRadius: 11,
        border: `1.5px solid ${borderCol}`,
        background:
          'linear-gradient(180deg, rgba(17, 28, 44, 0.9) 0%, rgba(9, 11, 16, 0.95) 100%)',
        color: rarity || accentOverride ? borderCol : '#8993A5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        cursor: 'pointer',
        boxShadow: active
          ? `0 0 16px ${borderCol}66, inset 0 1px 0 rgba(241, 210, 138, 0.35)`
          : '0 6px 16px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(241, 210, 138, 0.16)',
        padding: 4,
      }}
    >
      {icon}
      <span
        className="font-display"
        style={{
          fontSize: 8.5,
          fontWeight: 700,
          color: equippedName ? '#EDE8DC' : '#8993A5',
          letterSpacing: '0.03em',
          lineHeight: 1,
        }}
      >
        {label}
      </span>
      {equippedName && (
        <span
          style={{
            position: 'absolute',
            top: -5,
            right: -5,
            padding: '1px 5px',
            borderRadius: 6,
            background: '#090B10',
            border: `1px solid ${borderCol}`,
            color: '#F1D28A',
            fontSize: 8.5,
            fontWeight: 800,
            lineHeight: 1.2,
          }}
        >
          {badgePrefix}
          {enhanceLevel}
        </span>
      )}
    </button>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        padding: '5px 7px',
        borderRadius: 8,
        background: 'rgba(9, 11, 16, 0.78)',
        border: '1px solid rgba(201, 164, 92, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <span style={{ fontSize: 9.5, color: '#8993A5' }}>{label}</span>
      <strong style={{ fontSize: 11.5, color: '#EDE8DC' }}>{value}</strong>
    </div>
  );
}
