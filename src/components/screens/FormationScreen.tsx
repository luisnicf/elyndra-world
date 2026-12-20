import { useState } from 'react';
import { ArrowLeft, Swords, Wand2, Sparkles, X } from 'lucide-react';
import { HEROES, HERO_MAP } from '@/data/heroes/heroes';
import { useGameStore } from '@/store/useGameStore';
import { computeFormationSynergy, computeTeamPower, formatNumber } from '@/utils/stats';
import { FantasyButton, OrnatePanel } from '@/components/ui/FantasyPrimitives';

export function FormationScreen() {
  const save = useGameStore((s) => s.save);
  const selectedStageId = useGameStore((s) => s.selectedStageId);
  const setFormationSlot = useGameStore((s) => s.setFormationSlot);
  const autoFillFormation = useGameStore((s) => s.autoFillFormation);
  const startBattle = useGameStore((s) => s.startBattle);
  const navigate = useGameStore((s) => s.navigate);

  const [activeSlot, setActiveSlot] = useState<number>(0);

  const synergy = computeFormationSynergy(save.formation);
  const teamPower = computeTeamPower(
    save.formation,
    save.heroes,
    save.equipmentInventory
  );

  const unlockedHeroes = HEROES.filter((h) => save.heroes[h.id]?.unlocked);

  const handleHeroTap = (heroId: string) => {
    const existingIdx = save.formation.indexOf(heroId);
    if (existingIdx !== -1 && existingIdx === activeSlot) {
      setFormationSlot(existingIdx, null);
      return;
    }
    setFormationSlot(activeSlot, heroId);
    // Advance selection to next empty slot if available
    const nextEmpty = save.formation.findIndex(
      (id, idx) => idx !== activeSlot && id === null
    );
    if (nextEmpty !== -1) setActiveSlot(nextEmpty);
  };

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(circle at 50% 0%, rgba(28,45,78,0.5) 0%, #070b14 68%)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(216,178,102,0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={() => navigate('campaign')}
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              border: '1px solid rgba(216,178,102,0.35)',
              background: 'rgba(13,20,36,0.85)',
              color: '#f5d88e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={15} />
          </button>
          <div>
            <h2 className="font-display" style={{ margin: 0, fontSize: 15, color: '#f5d88e' }}>
              Formação Tática (5v5)
            </h2>
            <div style={{ fontSize: 11, color: '#9eb0cb' }}>
              Poder Total: <strong style={{ color: '#fff' }}>{formatNumber(teamPower)}</strong>
            </div>
          </div>
        </div>

        <FantasyButton size="sm" variant="ghost" onClick={autoFillFormation}>
          <Wand2 size={13} />
          Auto
        </FantasyButton>
      </div>

      {/* Tactical Grid: Frontline (0,1) + Backline (2,3,4) */}
      <div style={{ padding: '12px 14px 8px' }}>
        <OrnatePanel style={{ padding: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {/* Backline (Left visually) */}
            <div>
              <div
                className="font-display"
                style={{ fontSize: 11, color: '#7dd3fc', marginBottom: 8, textAlign: 'center' }}
              >
                Linha Traseira (3)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
                {[2, 3, 4].map((slotIdx) => (
                  <FormationSlotTile
                    key={slotIdx}
                    slotIndex={slotIdx}
                    heroId={save.formation[slotIdx]}
                    selected={activeSlot === slotIdx}
                    onSelect={() => setActiveSlot(slotIdx)}
                    onClear={() => setFormationSlot(slotIdx, null)}
                  />
                ))}
              </div>
            </div>

            {/* Frontline (Right visually, facing enemies) */}
            <div>
              <div
                className="font-display"
                style={{ fontSize: 11, color: '#f5d88e', marginBottom: 8, textAlign: 'center' }}
              >
                Linha Frontal (2)
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 'calc(100% - 24px)',
                }}
              >
                {[0, 1].map((slotIdx) => (
                  <FormationSlotTile
                    key={slotIdx}
                    slotIndex={slotIdx}
                    heroId={save.formation[slotIdx]}
                    selected={activeSlot === slotIdx}
                    onSelect={() => setActiveSlot(slotIdx)}
                    onClear={() => setFormationSlot(slotIdx, null)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Synergy Bar */}
          <div
            style={{
              marginTop: 10,
              padding: '7px 10px',
              borderRadius: 10,
              background: synergy
                ? 'rgba(46, 196, 146, 0.16)'
                : 'rgba(7, 11, 20, 0.72)',
              border: synergy
                ? '1px solid rgba(74, 222, 128, 0.45)'
                : '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 11,
            }}
          >
            <Sparkles size={14} color={synergy ? '#4ade80' : '#9eb0cb'} />
            {synergy ? (
              <span>
                <strong style={{ color: '#4ade80' }}>{synergy.label}:</strong> {synergy.description}
              </span>
            ) : (
              <span style={{ color: '#9eb0cb' }}>
                Combine 3+ heróis da mesma facção ou 4 facções distintas para ativar bônus.
              </span>
            )}
          </div>
        </OrnatePanel>
      </div>

      {/* Hero Picker Drawer */}
      <div
        className="scroll-fantasy"
        style={{
          flex: 1,
          padding: '4px 14px 10px',
        }}
      >
        <div style={{ fontSize: 11, color: '#9eb0cb', marginBottom: 6 }}>
          Toque em um herói para posicionar no espaço #{activeSlot + 1} (
          {activeSlot < 2 ? 'Linha Frontal' : 'Linha Traseira'}):
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {unlockedHeroes.map((h) => {
            const inst = save.heroes[h.id];
            const inTeam = save.formation.includes(h.id);
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => handleHeroTap(h.id)}
                style={{
                  position: 'relative',
                  padding: 4,
                  borderRadius: 11,
                  border: inTeam
                    ? '1.5px solid #4ade80'
                    : '1px solid rgba(216,178,102,0.32)',
                  background: 'rgba(13,20,36,0.9)',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <img
                  src={h.assets.portrait}
                  alt={h.name}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    borderRadius: 8,
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#f4ecdc', marginTop: 3 }}>
                  {h.name}
                </div>
                <div style={{ fontSize: 9.5, color: '#f5d88e' }}>Nv.{inst.level}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Launch Battle CTA */}
      <div style={{ padding: '8px 14px 12px' }}>
        <FantasyButton
          size="lg"
          onClick={() => startBattle(selectedStageId)}
          style={{ width: '100%' }}
        >
          <Swords size={16} />
          Ir para Batalha (Fase {selectedStageId})
        </FantasyButton>
      </div>
    </div>
  );
}

function FormationSlotTile({
  slotIndex,
  heroId,
  selected,
  onSelect,
  onClear,
}: {
  slotIndex: number;
  heroId: string | null;
  selected: boolean;
  onSelect: () => void;
  onClear: () => void;
}) {
  const hero = heroId ? HERO_MAP[heroId] : null;
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 146 }}>
      <button
        type="button"
        onClick={onSelect}
        style={{
          width: '100%',
          height: 54,
          borderRadius: 12,
          border: selected
            ? '2px solid #f5d88e'
            : hero
              ? '1px solid rgba(216,178,102,0.45)'
              : '1px dashed rgba(158,176,203,0.4)',
          background: hero ? 'rgba(16, 25, 45, 0.94)' : 'rgba(8, 12, 24, 0.65)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 8px',
          color: '#f4ecdc',
          cursor: 'pointer',
        }}
      >
        {hero ? (
          <>
            <img
              src={hero.assets.portrait}
              alt={hero.name}
              style={{
                width: 40,
                height: 40,
                borderRadius: 9,
                objectFit: 'cover',
                border: `1px solid ${hero.assets.accentColor}`,
              }}
            />
            <div style={{ textAlign: 'left', minWidth: 0 }}>
              <div className="font-display" style={{ fontSize: 11.5, fontWeight: 700 }}>
                {hero.name}
              </div>
              <div style={{ fontSize: 9.5, color: '#9eb0cb' }}>
                {hero.recommendedRow === 'front' ? 'Frontal' : 'Retaguarda'}
              </div>
            </div>
          </>
        ) : (
          <div style={{ width: '100%', textAlign: 'center', fontSize: 11, color: '#8da0be' }}>
            + Posição #{slotIndex + 1}
          </div>
        )}
      </button>

      {hero && (
        <button
          type="button"
          aria-label="Remover herói"
          onClick={onClear}
          style={{
            position: 'absolute',
            top: -5,
            right: -5,
            width: 20,
            height: 20,
            borderRadius: '50%',
            border: '1px solid #f87171',
            background: '#1e1b2e',
            color: '#fca5a5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={11} />
        </button>
      )}
    </div>
  );
}
