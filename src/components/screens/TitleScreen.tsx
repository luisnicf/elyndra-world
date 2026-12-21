import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  IconUserCrest,
  IconLock,
  IconCheck,
} from '@/components/ui/ElyndraIcons';
import { preloadRealmAssets } from '@/services/AssetPreloader';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import {
  AmbientParticlesOverlay,
  FantasyButton,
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadMessage, setLoadMessage] = useState('Despertando o Reino de Elyndra...');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (entering) return;
    const cleaned = username.trim();
    if (!cleaned) {
      setErrorMsg('Informe seu nome de usuário para entrar.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Informe sua senha para continuar.');
      return;
    }
    setErrorMsg(null);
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
        paddingTop: 'calc(24px + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(18px + env(safe-area-inset-bottom, 0px))',
        paddingLeft: 22,
        paddingRight: 22,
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

      {/* Soft cinematic atmospheric vignette (preserves full scenic pines & castle) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(9, 11, 16, 0.22) 0%, rgba(9, 11, 16, 0.06) 38%, rgba(9, 11, 16, 0.24) 72%, rgba(9, 11, 16, 0.62) 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Restraint: subtle floating golden & arcane-blue magic motes */}
      <AmbientParticlesOverlay count={12} color="#F1D28A" secondaryColor="#4EA8FF" />

      {/* Official Transparent Elyndra World Logo */}
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        style={{
          position: 'relative',
          zIndex: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 10,
          flexShrink: 0,
        }}
      >
        <img
          src={assetUrl('assets/ui/brand/elyndra_logo.png')}
          alt="Elyndra World"
          style={{
            width: 'min(78%, 276px)',
            maxHeight: 192,
            height: 'auto',
            objectFit: 'contain',
            filter:
              'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 18px rgba(78, 168, 255, 0.22))',
          }}
        />
        <div
          style={{
            marginTop: 4,
            fontSize: 11.5,
            fontStyle: 'italic',
            color: 'rgba(237, 232, 220, 0.88)',
            letterSpacing: '0.04em',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.92)',
          }}
        >
          Toda alma tem uma história.
        </div>
      </motion.div>

      {/* Minimal Fantasy Cinematic Login Form (clean translucent obsidian glass) */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: 332,
          margin: '0 auto',
        }}
      >
        <div
          style={{
            padding: '20px 18px 18px',
            borderRadius: 16,
            background:
              'linear-gradient(180deg, rgba(13, 19, 30, 0.76) 0%, rgba(9, 11, 16, 0.86) 100%)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(201, 164, 92, 0.36)',
            boxShadow:
              '0 18px 44px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(241, 210, 138, 0.18)',
          }}
        >
          {mode === 'register' && (
            <div
              className="font-display"
              style={{
                marginBottom: 12,
                textAlign: 'center',
                fontSize: 13,
                fontWeight: 600,
                color: '#F1D28A',
                letterSpacing: '0.06em',
              }}
            >
              CRIAR CONTA
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {/* Username Input */}
            <label className="elyndra-input-wrap">
              <IconUserCrest size={17} color="#C9A45C" />
              <input
                type="text"
                className="elyndra-input"
                placeholder="Nome de usuário"
                aria-label="Nome de usuário"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                maxLength={24}
              />
            </label>

            {/* Password Input */}
            <label className="elyndra-input-wrap">
              <IconLock size={17} color="#C9A45C" />
              <input
                type="password"
                className="elyndra-input"
                placeholder="Senha"
                aria-label="Senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
              />
            </label>

            {errorMsg && (
              <div
                role="alert"
                style={{
                  fontSize: 11.5,
                  color: '#FCA5A5',
                  textAlign: 'center',
                  marginTop: -2,
                }}
              >
                {errorMsg}
              </div>
            )}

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
                  color: 'rgba(237, 232, 220, 0.88)',
                  fontSize: 11.5,
                }}
              >
                <span
                  style={{
                    width: 15,
                    height: 15,
                    borderRadius: 4,
                    border: '1px solid rgba(201, 164, 92, 0.72)',
                    background: rememberMe
                      ? 'linear-gradient(180deg, #F1D28A 0%, #9a7432 100%)'
                      : 'rgba(9, 11, 16, 0.7)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {rememberMe && <IconCheck size={10} color="#090B10" />}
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
                  color: 'rgba(201, 164, 92, 0.82)',
                  fontSize: 11.5,
                }}
              >
                Esqueceu a senha?
              </button>
            </div>

            {/* Primary CTA Button */}
            <FantasyButton
              type="submit"
              variant="gold"
              size="lg"
              style={{
                width: '100%',
                padding: '13px 18px',
                fontSize: 14,
                letterSpacing: '0.1em',
                boxShadow:
                  '0 0 22px rgba(241, 210, 138, 0.34), 0 8px 20px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 248, 224, 0.72)',
              }}
            >
              {mode === 'login' ? 'ENTRAR NO MUNDO' : 'INICIAR JORNADA'}
            </FantasyButton>
          </form>
        </div>
      </motion.div>

      {/* Discreet Secondary & Tertiary Actions + Server Tag */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          marginTop: 8,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          {/* Secondary action: light elegant link */}
          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === 'login' ? 'register' : 'login'));
              setErrorMsg(null);
            }}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '4px 6px',
              color: 'rgba(237, 232, 220, 0.82)',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: '0.02em',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.85)',
              textDecoration: 'underline',
              textDecorationColor: 'rgba(201, 164, 92, 0.38)',
              textUnderlineOffset: 4,
            }}
          >
            {mode === 'login' ? 'Criar Conta' : 'Já tenho conta'}
          </button>

          <span
            aria-hidden="true"
            style={{
              width: 3,
              height: 3,
              borderRadius: '50%',
              background: 'rgba(137, 147, 165, 0.45)',
            }}
          />

          {/* Tertiary action: subtle, non-competing exit link */}
          <button
            type="button"
            onClick={() =>
              showToast('Até breve, guardião! Seu progresso permanece protegido.', 'gold')
            }
            style={{
              background: 'transparent',
              border: 'none',
              padding: '4px 6px',
              color: 'rgba(137, 147, 165, 0.72)',
              cursor: 'pointer',
              fontSize: 11.5,
              fontWeight: 400,
              letterSpacing: '0.02em',
              textShadow: '0 1px 8px rgba(0, 0, 0, 0.85)',
            }}
          >
            Sair do Jogo
          </button>
        </div>

        <div style={{ fontSize: 10, color: 'rgba(137, 147, 165, 0.65)', letterSpacing: '0.05em' }}>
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
