import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { ptBR } from '@/i18n/pt-BR';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay, FantasyButton } from '@/components/ui/FantasyPrimitives';

export function TitleScreen() {
  const navigate = useGameStore((s) => s.navigate);

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '44px 24px 36px',
      }}
    >
      {/* Full-bleed 2.5D HD Painted Key Visual */}
      <motion.img
        src={assetUrl('assets/ui/backgrounds/title_screen.png')}
        alt="ELYNDRA WORLD"
        initial={{ scale: 1.07 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 2.6, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      />

      {/* Atmospheric gradient vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6,10,20,0.68) 0%, rgba(6,10,20,0.12) 38%, rgba(6,10,20,0.22) 64%, rgba(6,10,20,0.92) 100%)',
          zIndex: 1,
        }}
      />

      <AmbientParticlesOverlay count={20} color="#f5d88e" />

      {/* Top Emblem & Title */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        style={{
          position: 'relative',
          zIndex: 5,
          textAlign: 'center',
          marginTop: 12,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 14px',
            borderRadius: 999,
            background: 'rgba(10, 16, 30, 0.72)',
            border: '1px solid rgba(245, 216, 142, 0.45)',
            color: '#f5d88e',
            fontSize: 10.5,
            fontWeight: 600,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          <Sparkles size={12} />
          {ptBR.brand.subtitle}
          <Sparkles size={12} />
        </div>

        <h1
          className="font-brand gold-text-gradient"
          style={{
            margin: 0,
            fontSize: 38,
            lineHeight: 1.08,
            filter: 'drop-shadow(0 6px 24px rgba(0, 0, 0, 0.85))',
          }}
        >
          ELYNDRA
          <span
            style={{
              display: 'block',
              fontSize: 22,
              letterSpacing: '0.32em',
              marginTop: 4,
            }}
          >
            WORLD
          </span>
        </h1>

        <p
          style={{
            margin: '14px auto 0',
            fontSize: 13.5,
            fontStyle: 'italic',
            color: '#f2e6cf',
            textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            letterSpacing: '0.06em',
          }}
        >
          “{ptBR.brand.tagline}”
        </p>
      </motion.div>

      {/* Bottom Enter World CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.35 }}
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <FantasyButton
          size="lg"
          onClick={() => navigate('hub')}
          style={{
            width: '100%',
            maxWidth: 310,
            padding: '15px 24px',
            fontSize: 15,
            boxShadow:
              '0 10px 34px rgba(0,0,0,0.72), 0 0 28px rgba(245, 216, 142, 0.42)',
          }}
        >
          <Sparkles size={17} />
          {ptBR.brand.tapToEnter}
        </FantasyButton>

        <div
          style={{
            fontSize: 11,
            color: 'rgba(226, 232, 240, 0.72)',
            letterSpacing: '0.04em',
          }}
        >
          v0.1 · 2.5D HD Fantasy AFK RPG · Salvamento Local Ativo
        </div>
      </motion.div>
    </div>
  );
}
