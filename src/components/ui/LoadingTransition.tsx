import { motion, AnimatePresence } from 'framer-motion';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay } from '@/components/ui/FantasyPrimitives';

export function LoadingTransition({
  visible,
  message = 'Adentrando o Reino de Elyndra...',
  progress = 0,
}: {
  visible: boolean;
  message?: string;
  progress?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 120,
            background:
              'radial-gradient(ellipse at 50% 34%, #142238 0%, #0C1321 44%, #090B10 82%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '28px 24px',
            overflow: 'hidden',
          }}
        >
          {/* Very subtle slow organic golden & arcane-blue particles */}
          <AmbientParticlesOverlay count={14} color="#F1D28A" secondaryColor="#4EA8FF" />

          {/* Subtle central atmospheric radial aura behind emblem */}
          <div
            style={{
              position: 'absolute',
              width: 280,
              height: 280,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(78, 168, 255, 0.14) 0%, rgba(201, 164, 92, 0.08) 46%, transparent 72%)',
              pointerEvents: 'none',
              zIndex: 2,
            }}
          />

          {/* 1. Official Transparent Elyndra World Emblem (no rectangular card or background) */}
          <motion.img
            src={assetUrl('assets/ui/brand/elyndra_emblem_transparent.png')}
            alt="Emblema de Elyndra World"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: [0.98, 1.02, 0.98], opacity: 1 }}
            transition={{
              opacity: { duration: 0.4 },
              scale: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              width: 'min(42vw, 156px)',
              height: 'auto',
              objectFit: 'contain',
              marginBottom: 18,
              filter:
                'drop-shadow(0 0 22px rgba(78, 168, 255, 0.34)) drop-shadow(0 0 12px rgba(241, 210, 138, 0.26))',
              position: 'relative',
              zIndex: 4,
            }}
          />

          {/* 2. Official Brand Name: Elyndra World */}
          <motion.h1
            className="font-brand"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.06 }}
            style={{
              margin: 0,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: '0.06em',
              background: 'linear-gradient(180deg, #F7E3B0 0%, #C9A45C 65%, #9B7738 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 4px 18px rgba(0, 0, 0, 0.65)',
              position: 'relative',
              zIndex: 4,
            }}
          >
            Elyndra World
          </motion.h1>

          {/* 3. Official Portuguese Tagline */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.92 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            style={{
              marginTop: 6,
              marginBottom: 28,
              fontSize: 12.5,
              color: '#EDE8DC',
              fontStyle: 'italic',
              letterSpacing: '0.03em',
              position: 'relative',
              zIndex: 4,
            }}
          >
            Toda alma tem uma história.
          </motion.div>

          {/* 4. Thin Refined Golden Progress Bar reflecting real progress */}
          <div
            style={{
              width: '74%',
              maxWidth: 260,
              position: 'relative',
              zIndex: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 9,
            }}
          >
            <div
              style={{
                width: '100%',
                height: 4,
                borderRadius: 99,
                background: 'rgba(137, 147, 165, 0.18)',
                border: '1px solid rgba(201, 164, 92, 0.26)',
                overflow: 'hidden',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.7)',
              }}
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${clamped}%` }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                style={{
                  height: '100%',
                  borderRadius: 99,
                  background:
                    'linear-gradient(90deg, #9A7432 0%, #C9A45C 48%, #F1D28A 100%)',
                  boxShadow: '0 0 12px rgba(241, 210, 138, 0.65)',
                }}
              />
            </div>

            {/* 5. Subtle Loading Message + Percentage */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                fontSize: 10.5,
                color: '#8993A5',
                letterSpacing: '0.03em',
              }}
            >
              <span>{message}</span>
              <span style={{ color: '#C9A45C', fontWeight: 700 }}>{clamped}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
