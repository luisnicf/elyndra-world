import { useState } from 'react';
import {
  IconSword,
  IconShield,
  IconCrystal,
  IconMagic,
  IconUpgrade,
  IconBackpack,
} from '@/components/ui/ElyndraIcons';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { HEROES, HERO_MAP } from '@/data/heroes/heroes';
import { ptBR } from '@/i18n/pt-BR';
import { useGameStore } from '@/store/useGameStore';
import type { EquipmentSlot } from '@/types/game';
import { formatNumber, getEnhanceCost, getEquipmentStats } from '@/utils/stats';
import { FantasyButton, OrnatePanel, RarityBadge } from '@/components/ui/FantasyPrimitives';

type InvFilter = 'all' | EquipmentSlot | 'materials';

export function InventoryScreen() {
  const save = useGameStore((s) => s.save);
  const enhanceItem = useGameStore((s) => s.enhanceItem);
  const equipItem = useGameStore((s) => s.equipItem);

  const [filter, setFilter] = useState<InvFilter>('all');
  const [assigningItemId, setAssigningItemId] = useState<string | null>(null);

  const unlockedHeroes = HEROES.filter((h) => save.heroes[h.id]?.unlocked);

  const filteredEquipment = save.equipmentInventory.filter((eq) => {
    const tpl = EQUIPMENT_MAP[eq.templateId];
    if (!tpl) return false;
    if (filter === 'all') return true;
    if (filter === 'materials') return false;
    return tpl.slot === filter;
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
      <div style={{ padding: '12px 14px 8px' }}>
        <h2 className="font-display" style={{ margin: 0, fontSize: 17, color: '#f5d88e' }}>
          Mochila & Equipamentos
        </h2>
        <div style={{ fontSize: 11, color: '#9eb0cb' }}>
          {save.equipmentInventory.length} relíquias forjadas · Aprimore e equipe em seus heróis
        </div>
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', gap: 6, padding: '2px 14px 10px', overflowX: 'auto' }}>
        {(
          [
            ['all', 'Todos'],
            ['weapon', 'Armas'],
            ['armor', 'Armaduras'],
            ['accessory', 'Acessórios'],
            ['materials', 'Materiais'],
          ] as [InvFilter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            style={{
              padding: '6px 11px',
              borderRadius: 999,
              border:
                filter === id
                  ? '1px solid #f5d88e'
                  : '1px solid rgba(216,178,102,0.26)',
              background:
                filter === id ? 'rgba(216,178,102,0.22)' : 'rgba(13,20,36,0.82)',
              color: filter === id ? '#fae2a3' : '#9eb0cb',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Items List */}
      <div
        className="scroll-fantasy"
        style={{
          flex: 1,
          padding: '2px 14px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {filter === 'materials' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            <MaterialCard name="EXP de Herói" qty={formatNumber(save.resources.heroExp)} desc="Usado para subir nível dos heróis." />
            <MaterialCard name="Essência de Alma" qty={formatNumber(save.resources.soulEssence)} desc="Usada em ascensões e marcos de nível." />
            <MaterialCard name="Minério Solar" qty={String(save.materials.sunForgeOre)} desc="Recurso de forja para futuras relíquias." />
            <MaterialCard name="Orvalho Silvestre" qty={String(save.materials.sylvanDew)} desc="Essência pura do Bosque Esmeralda." />
            <MaterialCard name="Poeira Astral" qty={String(save.materials.astralDust)} desc="Fragmento celeste das constelações." />
            <MaterialCard name="Cristais Astrais" qty={formatNumber(save.resources.astralCrystals)} desc="Usados no Altar das Almas." />
          </div>
        ) : filteredEquipment.length === 0 ? (
          <OrnatePanel style={{ padding: 20, textAlign: 'center', color: '#9eb0cb', fontSize: 12.5 }}>
            Nenhum equipamento nesta categoria. Conclua fases da campanha ou colete o Baú AFK!
          </OrnatePanel>
        ) : (
          filteredEquipment.map((eq) => {
            const tpl = EQUIPMENT_MAP[eq.templateId];
            if (!tpl) return null;
            const stats = getEquipmentStats(eq);
            const enhanceCost = getEnhanceCost(eq.enhanceLevel);
            const owner = eq.equippedByHeroId ? HERO_MAP[eq.equippedByHeroId] : null;
            const Icon = tpl.slot === 'weapon' ? IconSword : tpl.slot === 'armor' ? IconShield : IconCrystal;

            return (
              <OrnatePanel key={eq.instanceId} className={`rarity-${tpl.rarity}`} style={{ padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 11,
                        background: 'rgba(216,178,102,0.16)',
                        border: '1px solid rgba(216,178,102,0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#f5d88e',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="font-display" style={{ fontSize: 13.5, fontWeight: 700 }}>
                          {tpl.name} +{eq.enhanceLevel}
                        </span>
                        <RarityBadge rarity={tpl.rarity} />
                      </div>
                      <div style={{ fontSize: 10.5, color: '#9eb0cb', marginTop: 2 }}>
                        {ptBR.slots[tpl.slot]}
                        {owner ? ` · Equipado em ${owner.name}` : ' · Disponível'}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#4ade80', marginTop: 4, fontWeight: 600 }}>
                        {stats.atk ? `+${stats.atk} ATQ  ` : ''}
                        {stats.hp ? `+${stats.hp} Vida  ` : ''}
                        {stats.def ? `+${stats.def} DEF  ` : ''}
                        {stats.spd ? `+${stats.spd} VEL  ` : ''}
                        {stats.critRate ? `+${Math.round(stats.critRate * 100)}% Crít.` : ''}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <FantasyButton
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setAssigningItemId(assigningItemId === eq.instanceId ? null : eq.instanceId)
                    }
                    style={{ flex: 1 }}
                  >
                    <IconBackpack size={13} />
                    {owner ? 'Reatribuir' : 'Equipar Herói'}
                  </FantasyButton>

                  <FantasyButton
                    size="sm"
                    disabled={save.resources.gold < enhanceCost.gold || eq.enhanceLevel >= 15}
                    onClick={() => enhanceItem(eq.instanceId)}
                    style={{ flex: 1 }}
                  >
                    <IconUpgrade size={13} />
                    +{eq.enhanceLevel + 1} ({formatNumber(enhanceCost.gold)})
                  </FantasyButton>
                </div>

                {assigningItemId === eq.instanceId && (
                  <div
                    style={{
                      marginTop: 9,
                      paddingTop: 9,
                      borderTop: '1px solid rgba(216,178,102,0.2)',
                      display: 'flex',
                      gap: 6,
                      flexWrap: 'wrap',
                    }}
                  >
                    {unlockedHeroes.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => {
                          equipItem(h.id, eq.instanceId);
                          setAssigningItemId(null);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '4px 8px',
                          borderRadius: 999,
                          border: '1px solid rgba(216,178,102,0.38)',
                          background: 'rgba(9,14,26,0.85)',
                          color: '#f4ecdc',
                          fontSize: 11,
                          cursor: 'pointer',
                        }}
                      >
                        <img
                          src={h.assets.portrait}
                          alt={h.name}
                          style={{ width: 18, height: 18, borderRadius: '50%', objectFit: 'cover' }}
                        />
                        {h.name}
                      </button>
                    ))}
                  </div>
                )}
              </OrnatePanel>
            );
          })
        )}
      </div>
    </div>
  );
}

function MaterialCard({ name, qty, desc }: { name: string; qty: string; desc: string }) {
  return (
    <OrnatePanel style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#F1D28A' }}>
        <IconMagic size={15} />
        <span className="font-display" style={{ fontSize: 12.5, fontWeight: 700 }}>
          {name}
        </span>
      </div>
      <div style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: '6px 0 3px' }}>{qty}</div>
      <div style={{ fontSize: 10.5, color: '#9eb0cb' }}>{desc}</div>
    </OrnatePanel>
  );
}
