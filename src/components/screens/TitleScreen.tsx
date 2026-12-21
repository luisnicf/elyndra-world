import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  IconUserCrest,
  IconLock,
  IconCheck,
  IconSwords,
} from '@/components/ui/ElyndraIcons';
import { preloadRealmAssets } from '@/services/AssetPreloader';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import {
  AmbientParticlesOverlay,
  FantasyButton,
  OrnamentalCorners,
  OrnatePanel,
} from '@/components/ui/FantasyPrimitives';
import { LoadingTransition } from '@/components/ui/LoadingTransition';

export function TitleScreen() {
  const save = useGameStore((s) => s.save);
  const navigate = useGameStore((s) => s.navigate);
  const setPlayerName = useGameStore((s) => s.setPlayerName);
  const showToast = useGameStore((s) => s.showToast);

  const [username, setUsername] = useState(save.playerName || 'Guardião de Elyndra');
  const [password, setPassword] = useState('••••••••');
  const [rememberMe, setRememberMe] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [entering, setEntering] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadMessage, setLoadMessage] = useState('Despertando o Reino de Elyndra...');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (entering) return;
    const cleaned = username.trim() || 'Guardião de Elyndra';
    setPlayerName(cleaned);
    AudioService.playReward();
    setEntering(true);
    setLoadProgress(4);
    setLoadMessage('Despertando o Reino de Elyndra...');

    const startedAt = performance.now();
    await preloadRealmAssets(save.formation, (info) => {
      setLoadProgress(info.percent);
      setLoadMessage(info.label);
    });

    // Ensure graceful cinematic readability if all assets were already cached in memory
    const elapsed = performance.now() - startedAt;
    const minDisplayMs = 450;
    if (elapsed < minDisplayMs) {
      await new Promise((r) => window.setTimeout(r, minDisplayMs - elapsed));
    }

    setLoadProgress(100);
    setLoadMessage('Portões de Avalon abertos!');
    window.setTimeout(() => {
      setEntering(false);
      navigate('campaign');
    }, 180);
  };

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        minHeight: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: 'calc(18px + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
        paddingLeft: 20,
        paddingRight: 20,
        background: '#090B10',
      }}
    >
      {/* Official Full-Bleed 9:16 Atmospheric Castle & Pine Forest Twilight Backdrop */}
      <motion.img
        src={assetUrl('assets/ui/backgrounds/login_bg_v2.jpg')}
        alt=""
        initial={{ scale: 1.03 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center center',
          zIndex: 0,
        }}
      />

      {/* Soft cinematic atmospheric vignette (preserves full scenic pines & castle with zero black box) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(9, 11, 16, 0.24) 0%, rgba(9, 11, 16, 0.08) 38%, rgba(9, 11, 16, 0.22) 72%, rgba(9, 11, 16, 0.56) 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Subtle golden & arcane-blue magic motes */}
      <AmbientParticlesOverlay count={20} color="#F1D28A" secondaryColor="#4EA8FF" />

      {/* Outer Viewport Elven-Gold Corner Filigree */}
      <div style={{ position: 'absolute', inset: 10, pointerEvents: 'none', zIndex: 4 }}>
        <OrnamentalCorners color="rgba(201, 164, 92, 0.55)" size={26} />
      </div>

      {/* Official Transparent Chiseled Gold ELYNDRA WORLD Emblem */}
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        style={{
          position: 'relative',
          zIndex: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 6,
          flexShrink: 0,
        }}
      >
        <img
          src={assetUrl('assets/ui/brand/elyndra_logo.png')}
          alt="Elyndra World"
          style={{
            width: 'min(74%, 258px)',
            maxHeight: 174,
            height: 'auto',
            objectFit: 'contain',
            filter:
              'drop-shadow(0 6px 22px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 18px rgba(78, 168, 255, 0.28))',
          }}
        />
        <div
          style={{
            marginTop: 2,
            fontSize: 11.5,
            fontStyle: 'italic',
            color: '#EDE8DC',
            letterSpacing: '0.04em',
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
            opacity: 0.92,
          }}
        >
          Toda alma tem uma história.
        </div>
      </motion.div>

      {/* Central Ornamental Obsidian & Antique Gold Login Panel */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 344, margin: '0 auto' }}
      >
        <OrnatePanel
          ornate
          style={{
            padding: '22px 18px 20px',
            background:
              'linear-gradient(180deg, rgba(14, 20, 31, 0.88) 0%, rgba(9, 11, 16, 0.94) 100%)',
            border: '1.5px solid #C9A45C',
            boxShadow:
              '0 18px 46px rgba(0, 0, 0, 0.85), 0 0 28px rgba(78, 168, 255, 0.16), inset 0 1px 0 rgba(241, 210, 138, 0.35)',
          }}
        >
          <h1
            className="font-display"
            style={{
              margin: '0 0 16px',
              textAlign: 'center',
              fontSize: 16.5,
              fontWeight: 600,
              color: '#EDE8DC',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.85)',
              letterSpacing: '0.03em',
            }}
          >
            {mode === 'login' ? 'Bem-vindo de volta, aventureiro' : 'Forjar nova alma em Elyndra'}
          </h1>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {/* Username Input */}
            <label className="elyndra-input-wrap">
              <IconUserCrest size={18} color="#C9A45C" />
              <input
                type="text"
                className="elyndra-input"
                placeholder="Nome de usuário"
                aria-label="Nome de usuário"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={24}
              />
            </label>

            {/* Password Input */}
            <label className="elyndra-input-wrap">
              <IconLock size={18} color="#C9A45C" />
              <input
                type="password"
                className="elyndra-input"
                placeholder="Senha"
                aria-label="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {/* Remember Me + Forgot Password Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 2,
                marginBottom: 6,
                fontSize: 12,
              }}
            >
              <button
                type="button"
                onClick={() => setRememberMe((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  color: '#EDE8DC',
                  fontSize: 12,
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    border: '1.5px solid #C9A45C',
                    background: rememberMe
                      ? 'linear-gradient(180deg, #F1D28A 0%, #9a7432 100%)'
                      : 'rgba(9, 11, 16, 0.8)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {rememberMe && <IconCheck size={11} color="#090B10" />}
                </span>
                Lembrar de mim
              </button>

              <button
                type="button"
                onClick={() =>
                  showToast('Progresso salvo localmente neste dispositivo (Servidor Avalon).', 'astral')
                }
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  color: '#C9A45C',
                  fontSize: 11.5,
                }}
              >
                Esqueceu a senha?
              </button>
            </div>

            {/* Signature Chiseled Gold CTA Button */}
            <FantasyButton
              type="submit"
              variant="gold"
              size="lg"
              style={{
                width: '100%',
                padding: '13px 18px',
                fontSize: 14.5,
                letterSpacing: '0.1em',
                boxShadow:
                  '0 0 26px rgba(241, 210, 138, 0.42), 0 8px 22px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 248, 224, 0.75)',
              }}
            >
              {mode === 'login' ? 'ENTRAR NO MUNDO' : 'INICIAR JORNADA'}
            </FantasyButton>
          </form>
        </OrnatePanel>
      </motion.div>

      {/* Footer Actions & Server Tag */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          marginTop: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 44,
            fontSize: 12.5,
          }}
        >
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'login' ? 'register' : 'login'))}
            className="font-display"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#C9A45C',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {mode === 'login' ? 'Criar Conta' : 'Já tenho conta'}
          </button>

          <button
            type="button"
            onClick={() =>
              showToast('Até breve, guardião! Seu progresso permanece protegido.', 'gold')
            }
            className="font-display"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#C9A45C',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Sair do Jogo
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('showcase')}
          className="font-display"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 99,
            border: '1px solid rgba(78, 168, 255, 0.52)',
            background:
              'linear-gradient(180deg, rgba(17, 28, 44, 0.88) 0%, rgba(9, 11, 16, 0.92) 100%)',
            color: '#93C5FD',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.05em',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.55), 0 0 12px rgba(78, 168, 255, 0.2)',
          }}
        >
          <IconSwords size={13} color="#F1D28A" />
          ANIMATION SHOWCASE · TODOS OS 8 HERÓIS
        </button>

        <div style={{ fontSize: 10.5, color: '#8993A5', letterSpacing: '0.04em' }}>
          v1.0.4 · Servidor: Avalon
        </div>
      </div>

      {/* Themed Realm Entry Loading Transition */}
      <LoadingTransition
        visible={entering}
        message={loadMessage}
        progress={loadProgress}
      />
    </div>
  );
}
