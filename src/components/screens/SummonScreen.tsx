import React, { useState } from 'react';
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
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { formatNumber } from '@/utils/stats';
import { RarityBadge } from '@/components/ui/FantasyPrimitives';

export function SummonScreen() {
  const save = useGameStore((s) => s.save);
  const performSummon = useGameStore((s) => s.performSummon);

  const [results, setResults] = useState<SummonPullResult[] | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRates, setShowRates] = useState(false);

  const triggerPull = (count: 1 | 10) => {
    AudioService.playClick();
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
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        background: '#181D19',
      }}
    >
      {/* Stitch Candle-Lit Ancient Sanctuary Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <img
          src={assetUrl('assets/ui/redesign/backgrounds/altar_bg.jpg')}
          alt="Altar Astral das Almas"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(24, 29, 25, 0.82) 0%, rgba(24, 29, 25, 0.18) 36%, rgba(24, 29, 25, 0.34) 68%, rgba(24, 29, 25, 0.96) 100%)',
          }}
        />
      </div>

      {/* Main Ritual View */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '14px 16px 14px',
          minHeight: 0,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#7AA8BE',
                marginBottom: 2,
              }}
            >
              Santuário Astral
            </div>
            <h1
              className="font-headline"
              style={{
                margin: 0,
                fontSize: 25,
                lineHeight: 1.15,
                fontWeight: 700,
                color: '#EDE8DC',
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.65)',
              }}
            >
              Altar das Almas
            </h1>
            <div style={{ fontSize: 12, color: '#C9C2B2', marginTop: 2 }}>
              Desperte heróis lendários com Cristais Astrais
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <CircleIconBtn label="Probabilidades de invocação" onClick={() => setShowRates((v) => !v)}>
              <IconInfo size={15} />
            </CircleIconBtn>
            <CircleIconBtn label="Histórico de invocações" onClick={() => setShowHistory((v) => !v)}>
              <IconHistory size={15} />
            </CircleIconBtn>
          </div>
        </div>

        {/* Center Ritual Focus (Subtle Celestial Ring + Pity Pill) */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            margin: '12px 0',
          }}
        >
          <motion.div
            animate={isAnimating ? { rotate: 360, scale: [1, 1.16, 1] } : { rotate: 360 }}
            transition={
              isAnimating
                ? { duration: 0.65, ease: 'easeInOut' }
                : { duration: 28, repeat: Infinity, ease: 'linear' }
            }
            style={{
              width: 144,
              height: 144,
              borderRadius: '50%',
              border: '1px solid rgba(122, 168, 190, 0.48)',
              background: 'rgba(32, 37, 33, 0.28)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isAnimating
                ? '0 0 46px rgba(216, 188, 130, 0.72), inset 0 0 32px rgba(122, 168, 190, 0.6)'
                : '0 0 28px rgba(122, 168, 190, 0.24)',
            }}
          >
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: '50%',
                border: '1px solid rgba(216, 188, 130, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconMagic size={30} color={isAnimating ? '#D8BC82' : '#7AA8BE'} />
            </div>
          </motion.div>

          <span
            style={{
              padding: '6px 14px',
              borderRadius: 9999,
              background: 'rgba(32, 37, 33, 0.86)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(174, 184, 172, 0.22)',
              fontSize: 12,
              color: '#EDE8DC',
            }}
          >
            Lendário garantido em{' '}
            <strong className="font-mono-num" style={{ color: '#D8BC82' }}>
              {remainingPity}
            </strong>{' '}
            invocações{' '}
            <span className="font-mono-num" style={{ color: '#C9C2B2' }}>
              ({save.summon.pityCounter}/{SUMMON_RATES.pityThreshold})
            </span>
          </span>
        </div>

        {/* Frosted Stone Ritual Invocation Panel */}
        <section
          className="stitch-sheet"
          style={{
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#EDE8DC' }}>
              <IconCrystal size={15} color="#7AA8BE" />
              <span>
                Seus Cristais:{' '}
                <strong className="font-mono-num" style={{ fontSize: 13 }}>
                  {formatNumber(save.resources.astralCrystals)}
                </strong>
              </span>
            </span>
            <span className="font-mono-num" style={{ color: '#C9C2B2' }}>
              Total de giros: {save.summon.totalPulls}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              disabled={isAnimating}
              onClick={() => triggerPull(1)}
              className="stitch-btn-secondary"
              style={{
                flexDirection: 'column',
                minHeight: 54,
                gap: 2,
                borderColor: 'rgba(122, 168, 190, 0.38)',
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 700 }}>Invocar ×1</span>
              <span className="font-mono-num" style={{ fontSize: 11.5, color: '#C9C2B2', fontWeight: 500 }}>
                {SUMMON_RATES.costSingle} Cristais
              </span>
            </button>

            <button
              type="button"
              disabled={isAnimating}
              onClick={() => triggerPull(10)}
              className="stitch-btn-primary"
              style={{
                flexDirection: 'column',
                minHeight: 54,
                gap: 2,
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 700 }}>Invocar ×10</span>
              <span className="font-mono-num" style={{ fontSize: 11.5, opacity: 0.88, fontWeight: 500 }}>
                {formatNumber(SUMMON_RATES.costTen)} · 10% off
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Rates Overlay */}
      <AnimatePresence>
        {showRates && (
          <OverlayModal title="Probabilidades do Altar" onClose={() => setShowRates(false)}>
            <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#C9C2B2' }}>
              <p style={{ marginTop: 0 }}>
                Todas as invocações utilizam apenas <strong style={{ color: '#EDE8DC' }}>Cristais Astrais</strong> obtidos jogando — sem compras reais.
              </p>
              <ul style={{ paddingLeft: 18, margin: '8px 0' }}>
                <li><strong style={{ color: '#D8BC82' }}>Lendário: 6%</strong> (Auren, Vaelor, Orlune)</li>
                <li><strong style={{ color: '#A98758' }}>Épico: 29%</strong> (Maelis, Sylvara, Nyxen, Theryn, Eirwen)</li>
                <li><strong style={{ color: '#7AA8BE' }}>Eco Raro / Fragmentos: 65%</strong></li>
              </ul>
              <p style={{ marginBottom: 0, color: '#EDE8DC' }}>
                <strong>Garantia (Pity):</strong> A cada 30 invocações sem um Lendário, o próximo giro garante 100% um herói Lendário.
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
              <div style={{ fontSize: 12.5, color: '#C9C2B2' }}>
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
                        padding: '7px 10px',
                        borderRadius: 10,
                        background: '#2C322E',
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: '#EDE8DC' }}>
                        <strong>{hero?.name ?? entry.heroId}</strong>{' '}
                        {entry.isNew ? (
                          <span style={{ color: '#D8BC82' }}>(NOVO!)</span>
                        ) : (
                          <span style={{ color: '#C9C2B2' }}>(+{entry.shardsAwarded} Frag.)</span>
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
            title={results.length > 1 ? 'Almas Invocadas (×10)' : 'Alma Despertada!'}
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
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: 8,
                      borderRadius: 12,
                      border:
                        r.rarity === 'legendary'
                          ? '1px solid #D8BC82'
                          : '1px solid rgba(174, 184, 172, 0.22)',
                      background: '#2C322E',
                    }}
                  >
                    <img
                      src={hero.assets.portrait}
                      alt={hero.name}
                      style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="font-headline" style={{ fontSize: 13, fontWeight: 600, color: '#EDE8DC' }}>
                        {hero.name}
                      </div>
                      <div style={{ fontSize: 10.5, color: r.isNew ? '#D8BC82' : '#C9C2B2' }}>
                        {r.isNew ? 'NOVO HERÓI!' : `+${r.shardsAwarded} Fragmentos`}
                      </div>
                      <RarityBadge rarity={r.rarity} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setResults(null)}
              className="stitch-btn-primary"
              style={{ width: '100%' }}
            >
              Continuar
            </button>
          </OverlayModal>
        )}
      </AnimatePresence>
    </div>
  );
}

function CircleIconBtn({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{
        width: 34,
        height: 34,
        borderRadius: '50%',
        background: 'rgba(32, 37, 33, 0.84)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(174, 184, 172, 0.22)',
        color: '#EDE8DC',
        display: 'inline-flex',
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
        background: 'rgba(12, 16, 13, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="stitch-sheet"
        style={{ width: '100%', maxWidth: 370, padding: 16 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 className="font-headline" style={{ margin: 0, fontSize: 19, color: '#EDE8DC' }}>
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              border: '1px solid rgba(174, 184, 172, 0.25)',
              background: '#2C322E',
              color: '#EDE8DC',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <IconClose size={14} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}
