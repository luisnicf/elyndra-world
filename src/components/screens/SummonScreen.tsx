import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconMagic,
  IconCrystal,
  IconHistory,
  IconInfo,
  IconClose,
} from '@/components/ui/ElyndraIcons';
import { HERO_MAP } from '@/data/heroes/heroes';
import { SUMMON_RATES, type SummonPullResult } from '@/services/SummonService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { formatNumber } from '@/utils/stats';
import {
  AmbientParticlesOverlay,
  FantasyButton,
  OrnatePanel,
  RarityBadge,
} from '@/components/ui/FantasyPrimitives';

export function SummonScreen() {
  const save = useGameStore((s) => s.save);
  const performSummon = useGameStore((s) => s.performSummon);

  const [results, setResults] = useState<SummonPullResult[] | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRates, setShowRates] = useState(false);

  const triggerPull = (count: 1 | 10) => {
    const cost = count === 10 ? SUMMON_RATES.costTen : SUMMON_RATES.costSingle;
    if (save.resources.astralCrystals < cost || isAnimating) {
      performSummon(count);
      return;
    }

    setIsAnimating(true);
    setTimeout(() => {
      const pulls = performSummon(count);
      setIsAnimating(false);
      if (pulls) setResults(pulls);
    }, 680);
  };

  const remainingPity = SUMMON_RATES.pityThreshold - save.summon.pityCounter;

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      {/* Painted Astral Altar Backdrop */}
      <img
        src={assetUrl('assets/ui/backgrounds/summon_altar.png')}
        alt="Altar das Almas"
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
            'linear-gradient(180deg, rgba(8,10,24,0.72) 0%, rgba(16,12,38,0.45) 45%, rgba(7,11,20,0.95) 100%)',
          zIndex: 1,
        }}
      />
      <AmbientParticlesOverlay count={22} color="#c084fc" />

      {/* Top Header */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          padding: '12px 14px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h2 className="font-brand" style={{ margin: 0, fontSize: 18, color: '#f5d88e' }}>
            Altar das Almas
          </h2>
          <div style={{ fontSize: 11, color: '#d8b4fe' }}>
            Desperte heróis lendários com Cristais Astrais
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <IconBtn onClick={() => setShowRates((v) => !v)} label="Taxas">
            <IconInfo size={15} />
          </IconBtn>
          <IconBtn onClick={() => setShowHistory((v) => !v)} label="Histórico">
            <IconHistory size={15} />
          </IconBtn>
        </div>
      </div>

      {/* Central Animated Summon Portal */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        }}
      >
        <motion.div
          animate={
            isAnimating
              ? { rotate: 360, scale: [1, 1.22, 1] }
              : { rotate: 360 }
          }
          transition={
            isAnimating
              ? { duration: 0.65, ease: 'easeInOut' }
              : { duration: 24, repeat: Infinity, ease: 'linear' }
          }
          style={{
            width: 196,
            height: 196,
            borderRadius: '50%',
            border: '2px solid rgba(245, 216, 142, 0.72)',
            boxShadow: isAnimating
              ? '0 0 70px rgba(245, 216, 142, 0.9), inset 0 0 50px rgba(168, 85, 247, 0.85)'
              : '0 0 42px rgba(139, 92, 246, 0.52), inset 0 0 34px rgba(94, 168, 230, 0.38)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'radial-gradient(circle, rgba(167,139,250,0.34) 0%, rgba(16,24,48,0.65) 68%, transparent 100%)',
          }}
        >
          <div
            style={{
              width: 144,
              height: 144,
              borderRadius: '50%',
              border: '1.5px dashed rgba(167, 139, 250, 0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconMagic size={42} color="#F1D28A" />
          </div>
        </motion.div>

        <div
          style={{
            marginTop: 14,
            padding: '5px 14px',
            borderRadius: 999,
            background: 'rgba(10, 15, 30, 0.84)',
            border: '1px solid rgba(245,216,142,0.4)',
            fontSize: 11.5,
            color: '#fae2a3',
          }}
        >
          Lendário Garantido em <strong>{remainingPity}</strong> invocações ({save.summon.pityCounter}/30)
        </div>
      </div>

      {/* Bottom Pull Controls */}
      <div style={{ position: 'relative', zIndex: 5, padding: '8px 14px 16px' }}>
        <OrnatePanel style={{ padding: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11.5,
              color: '#cbd5e1',
              marginBottom: 10,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <IconCrystal size={14} color="#4EA8FF" />
              Seus Cristais: <strong style={{ color: '#EDE8DC' }}>{formatNumber(save.resources.astralCrystals)}</strong>
            </span>
            <span>Total de giros: {save.summon.totalPulls}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: 8 }}>
            <FantasyButton
              variant="astral"
              disabled={isAnimating}
              onClick={() => triggerPull(1)}
            >
              <div>
                <div>Invocar x1</div>
                <div style={{ fontSize: 10, fontFamily: 'var(--font-body)' }}>
                  {SUMMON_RATES.costSingle} Cristais
                </div>
              </div>
            </FantasyButton>

            <FantasyButton disabled={isAnimating} onClick={() => triggerPull(10)}>
              <IconMagic size={16} />
              <div>
                <div>Invocar x10</div>
                <div style={{ fontSize: 10, fontFamily: 'var(--font-body)' }}>
                  {SUMMON_RATES.costTen} Cristais (10% off)
                </div>
              </div>
            </FantasyButton>
          </div>
        </OrnatePanel>
      </div>

      {/* Rates Info Overlay */}
      <AnimatePresence>
        {showRates && (
          <OverlayModal title="Probabilidades do Altar" onClose={() => setShowRates(false)}>
            <div style={{ fontSize: 12, lineHeight: 1.6, color: '#d7e3f4' }}>
              <p style={{ marginTop: 0 }}>
                Todas as invocações utilizam apenas <strong>Cristais Astrais</strong> obtidos jogando — sem compras reais.
              </p>
              <ul style={{ paddingLeft: 18, margin: '8px 0' }}>
                <li><strong style={{ color: '#fae2a3' }}>Lendário: 6%</strong> (Auren, Vaelor, Orlune)</li>
                <li><strong style={{ color: '#d8b4fe' }}>Épico: 29%</strong> (Maelis, Sylvara, Nyxen, Theryn, Eirwen)</li>
                <li><strong style={{ color: '#93c5fd' }}>Eco Raro / Fragmentos: 65%</strong></li>
              </ul>
              <p style={{ marginBottom: 0, color: '#a7f3d0' }}>
                <strong>Garantia (Pity):</strong> A cada 30 invocações sem um Lendário, o próximo giro garante 100% um herói Lendário. Heróis repetidos convertem-se em Fragmentos de Ascensão.
              </p>
            </div>
          </OverlayModal>
        )}
      </AnimatePresence>

      {/* History Overlay */}
      <AnimatePresence>
        {showHistory && (
          <OverlayModal title="Histórico de Invocações" onClose={() => setShowHistory(false)}>
            {save.summon.history.length === 0 ? (
              <div style={{ fontSize: 12, color: '#9eb0cb' }}>
                Nenhuma invocação realizada ainda.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto' }}>
                {save.summon.history.slice(0, 25).map((entry) => {
                  const hero = HERO_MAP[entry.heroId];
                  return (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 9px',
                        borderRadius: 9,
                        background: 'rgba(7,11,20,0.75)',
                        fontSize: 11.5,
                      }}
                    >
                      <span>
                        <strong>{hero?.name ?? entry.heroId}</strong>{' '}
                        {entry.isNew ? (
                          <span style={{ color: '#4ade80' }}>(NOVO!)</span>
                        ) : (
                          <span style={{ color: '#9eb0cb' }}>(+{entry.shardsAwarded} Frag.)</span>
                        )}
                      </span>
                      <RarityBadge rarity={entry.rarity} />
                    </div>
                  );
                })}
              </div>
            )}
          </OverlayModal>
        )}
      </AnimatePresence>

      {/* Summon Result Celebration Modal */}
      <AnimatePresence>
        {results && (
          <OverlayModal
            title={results.length > 1 ? 'Almas Invocadas (x10)' : 'Alma Despertada!'}
            onClose={() => setResults(null)}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: results.length > 1 ? 'repeat(2, 1fr)' : '1fr',
                gap: 8,
                maxHeight: 390,
                overflowY: 'auto',
                marginBottom: 12,
              }}
            >
              {results.map((r, i) => {
                const hero = HERO_MAP[r.heroId];
                if (!hero) return null;
                return (
                  <motion.div
                    key={r.entry.id}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`rarity-${r.rarity}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: 7,
                      borderRadius: 11,
                      border: '1.5px solid rgba(216,178,102,0.5)',
                      background: 'rgba(11,17,32,0.94)',
                    }}
                  >
                    <img
                      src={hero.assets.portrait}
                      alt={hero.name}
                      style={{ width: 44, height: 44, borderRadius: 9, objectFit: 'cover' }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="font-display" style={{ fontSize: 12, fontWeight: 700 }}>
                        {hero.name}
                      </div>
                      <div style={{ fontSize: 10, color: r.isNew ? '#4ade80' : '#d8b4fe' }}>
                        {r.isNew ? 'NOVO HERÓI!' : `+${r.shardsAwarded} Fragmentos`}
                      </div>
                      <RarityBadge rarity={r.rarity} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <FantasyButton onClick={() => setResults(null)} style={{ width: '100%' }}>
              Confirmar
            </FantasyButton>
          </OverlayModal>
        )}
      </AnimatePresence>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{
        width: 34,
        height: 34,
        borderRadius: 10,
        border: '1px solid rgba(216,178,102,0.42)',
        background: 'rgba(12,18,34,0.88)',
        color: '#f5d88e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

function OverlayModal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 60,
        background: 'rgba(5, 8, 17, 0.84)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
      }}
    >
      <motion.div
        initial={{ scale: 0.92 }}
        animate={{ scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%' }}
      >
        <OrnatePanel style={{ padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 className="font-display" style={{ margin: 0, fontSize: 15, color: '#f5d88e' }}>
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                border: '1px solid rgba(216,178,102,0.35)',
                background: 'rgba(18,26,46,0.9)',
                color: '#f4ecdc',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconClose size={14} />
            </button>
          </div>
          {children}
        </OrnatePanel>
      </motion.div>
    </motion.div>
  );
}
