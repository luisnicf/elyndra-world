import { motion, AnimatePresence } from 'framer-motion';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay, ProgressBar } from '@/components/ui/FantasyPrimitives';

export function LoadingTransition({
  visible,
  message = 'Adentrando o Reino de Elyndra...',
  progress = 85,
}: {
  visible: boolean;
  message?: string;
  progress?: number;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 120,
            background:
              'radial-gradient(circle at 50% 35%, #16243a 0%, #090b10 72%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 28,
          }}
        >
          <AmbientParticlesOverlay count={18} color="#F1D28A" secondaryColor="#4EA8FF" />

          <motion.img
            src={assetUrl('assets/ui/icons/elyndra_crest.png')}
            alt="ELYNDRA WORLD"
            initial={{ scale: 0.9, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45 }}
            style={{
              width: 240,
              height: 'auto',
              marginBottom: 18,
              filter: 'drop-shadow(0 0 24px rgba(78, 168, 255, 0.35))',
              position: 'relative',
              zIndex: 4,
            }}
          />

          <div
            className="font-display"
            style={{
              fontSize: 13,
              color: '#F1D28A',
              marginBottom: 12,
              position: 'relative',
              zIndex: 4,
              letterSpacing: '0.06em',
            }}
          >
            {message}
          </div>

          <div style={{ width: '78%', maxWidth: 280, position: 'relative', zIndex: 4 }}>
            <ProgressBar value={progress} max={100} tone="gold" height={7} />
          </div>

          <div
            style={{
              marginTop: 14,
              fontSize: 11,
              color: '#8993A5',
              fontStyle: 'italic',
              position: 'relative',
              zIndex: 4,
            }}
          >
            “Every soul has a story.”
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
