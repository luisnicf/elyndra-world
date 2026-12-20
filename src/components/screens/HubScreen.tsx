import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Swords,
  Shield,
  Sparkles,
  Clock,
  ChevronRight,
  Gift,
  MessageCircle,
} from 'lucide-react';
import { HERO_MAP } from '@/data/heroes/heroes';
import { STAGE_MAP } from '@/data/stages/campaign';
import { ptBR } from '@/i18n/pt-BR';
import { calculateAfkRewards, formatAfkDuration } from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { computeTeamPower, formatNumber } from '@/utils/stats';
import {
  AmbientParticlesOverlay,
  FantasyButton,
  OrnatePanel,
} from '@/components/ui/FantasyPrimitives';

export function HubScreen() {
  const save = useGameStore((s) => s.save);
  const navigate = useGameStore((s) => s.navigate);
  const startBattle = useGameStore((s) => s.startBattle);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const setAfkModalOpen = useGameStore((s) => s.setAfkModalOpen);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedHeroId, setSelectedHeroId] = useState<string>(
    save.formation.find(Boolean) ?? 'auren'
  );
  const [reactTick, setReactTick] = useState(0);
  const [showQuote, setShowQuote] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const activeHeroes = save.formation
    .filter(Boolean)
    .map((id) => HERO_MAP[id!])
    .filter(Boolean);

  const featuredHero =
    activeHeroes.find((h) => h.id === selectedHeroId) ??
    activeHeroes[0] ??
    HERO_MAP.auren;

  const currentStage = STAGE_MAP[save.campaign.highestStageId] ?? STAGE_MAP['1-1'];
  const teamPower = computeTeamPower(
    save.formation,
    save.heroes,
    save.equipmentInventory
  );

  const afkPending = calculateAfkRewards(
    save.afk,
    save.campaign.completedStages.length,
    nowMs
  );

  const handleHeroInteract = () => {
    AudioService.playReward();
    setReactTick((t) => t + 1);
    setShowQuote(true);
    setTimeout(() => setShowQuote(false), 3200);
  };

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
      {/* Living 2.5D HD Sanctuary Background with gentle camera drift */}
      <motion.img
        src={assetUrl('assets/environments/main_hub/sanctuary_hub.png')}
        alt="Bosque Astral de Elyndra"
        animate={{ scale: [1.03, 1.07, 1.03], x: [-5, 5, -5] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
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
            'linear-gradient(180deg, rgba(8,12,24,0.52) 0%, rgba(8,12,24,0.06) 36%, rgba(7,11,20,0.92) 100%)',
          zIndex: 1,
        }}
      />

      <AmbientParticlesOverlay count={20} color="#7be0c3" />

      {/* Top Sanctuary Banner */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          padding: '12px 14px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <div
            className="font-display"
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: '#f5d88e',
              textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            }}
          >
            {ptBR.hub.sanctuaryTitle}
          </div>
          <div style={{ fontSize: 11, color: '#d7e3f4', textShadow: '0 1px 6px #000' }}>
            {save.campaign.completedStages.length}/12 Fases · Poder {formatNumber(teamPower)}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('formation')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '7px 11px',
            borderRadius: 11,
            background: 'rgba(13, 20, 36, 0.88)',
            border: '1px solid rgba(216,178,102,0.52)',
            color: '#f5d88e',
            fontSize: 11.5,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Shield size={14} />
          Equipe ({activeHeroes.length}/5)
        </button>
      </div>

      {/* Center Interactive 2.5D Hero Showcase + Speech Bubble */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 4,
          minHeight: 0,
        }}
      >
        {/* Interactive Lore Quote Speech Bubble */}
        <AnimatePresence>
          {showQuote && (
            <motion.div
              key={reactTick}
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              style={{
                position: 'absolute',
                top: 8,
                left: 18,
                right: 18,
                zIndex: 12,
                padding: '8px 12px',
                borderRadius: 12,
                background: 'rgba(10, 16, 32, 0.92)',
                border: `1px solid ${featuredHero.assets.accentColor}`,
                color: '#fae2a3',
                fontSize: 11.5,
                fontStyle: 'italic',
                textAlign: 'center',
                boxShadow: `0 8px 24px rgba(0,0,0,0.65), 0 0 16px ${featuredHero.assets.accentColor}44`,
              }}
            >
              “{featuredHero.quote}”
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tappable Animated Hero */}
        <motion.div
          key={featuredHero.id}
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          onClick={handleHeroInteract}
          style={{
            position: 'relative',
            height: '100%',
            maxHeight: 270,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {/* Animated burst ring on tap */}
          <AnimatePresence>
            {reactTick > 0 && (
              <motion.div
                key={`ring_${reactTick}`}
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: 1.85, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55 }}
                style={{
                  position: 'absolute',
                  bottom: 50,
                  width: 140,
                  height: 140,
                  borderRadius: '50%',
                  border: `2.5px solid ${featuredHero.assets.accentColor}`,
                  boxShadow: `0 0 24px ${featuredHero.assets.accentColor}`,
                  pointerEvents: 'none',
                }}
              />
            )}
          </AnimatePresence>

          {/* Ground aura */}
          <div
            className="animate-pulse-aura"
            style={{
              position: 'absolute',
              bottom: 4,
              width: 185,
              height: 36,
              borderRadius: '50%',
              background: `radial-gradient(ellipse, ${featuredHero.assets.accentColor}77 0%, transparent 72%)`,
              filter: 'blur(6px)',
            }}
          />

          <motion.img
            key={`img_${featuredHero.id}_${reactTick}`}
            src={featuredHero.assets.fullBody}
            alt={featuredHero.name}
            initial={reactTick > 0 ? { y: 0, scale: 1 } : false}
            animate={
              reactTick > 0
                ? {
                    y: [0, -24, 0, -6, 0],
                    scale: [1, 1.07, 0.97, 1.02, 1],
                    rotate: [0, -3, 2, 0],
                  }
                : { y: [0, -7, 0] }
            }
            transition={
              reactTick > 0
                ? { duration: 0.55, ease: 'easeOut' }
                : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            }
            style={{
              height: '100%',
              maxHeight: 265,
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 14px 24px rgba(0, 0, 0, 0.78))',
            }}
          />
        </motion.div>

        {/* Interactive 5-Hero Squad Selector Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginTop: 4,
            padding: '5px 8px',
            borderRadius: 14,
            background: 'rgba(9, 14, 26, 0.82)',
            border: '1px solid rgba(216,178,102,0.34)',
          }}
        >
          {activeHeroes.map((h) => {
            const active = h.id === featuredHero.id;
            return (
              <motion.button
                key={h.id}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  AudioService.playClick();
                  setSelectedHeroId(h.id);
                  setShowQuote(false);
                }}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  padding: 0,
                  overflow: 'hidden',
                  border: active
                    ? `2px solid ${h.assets.accentColor}`
                    : '1px solid rgba(255,255,255,0.18)',
                  boxShadow: active ? `0 0 12px ${h.assets.accentColor}88` : 'none',
                  cursor: 'pointer',
                  background: '#0d1425',
                }}
              >
                <img
                  src={h.assets.portrait}
                  alt={h.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </motion.button>
            );
          })}

          <button
            type="button"
            onClick={() => openHeroDetail(featuredHero.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '6px 9px',
              borderRadius: 9,
              background: 'rgba(216,178,102,0.18)',
              border: '1px solid rgba(216,178,102,0.4)',
              color: '#f5d88e',
              fontSize: 10.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <MessageCircle size={12} />
            {featuredHero.name}
          </button>
        </div>
      </div>

      {/* Bottom Interactive Dock: AFK Chest + Campaign Battle */}
      <div
        style={{
          position: 'relative',
          zIndex: 6,
          padding: '8px 14px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
        }}
      >
        <OrnatePanel
          style={{
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={() => setAfkModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'transparent',
              border: 'none',
              padding: 0,
              color: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
              flex: 1,
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background:
                  'linear-gradient(135deg, rgba(245,216,142,0.3) 0%, rgba(46,196,146,0.28) 100%)',
                border: '1.5px solid #f5d88e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fae2a3',
                flexShrink: 0,
                boxShadow: '0 0 18px rgba(245, 216, 142, 0.35)',
              }}
            >
              <Gift size={22} />
            </motion.div>
            <div>
              <div
                className="font-display"
                style={{ fontSize: 12.5, fontWeight: 700, color: '#f5d88e' }}
              >
                {ptBR.hub.afkChestTitle}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11,
                  color: '#a7f3d0',
                  marginTop: 2,
                }}
              >
                <Clock size={11} />
                <span>
                  {formatAfkDuration(afkPending.cappedMinutes)} · +{formatNumber(afkPending.gold)} Ouro
                </span>
              </div>
            </div>
          </button>

          <FantasyButton
            size="sm"
            variant="emerald"
            onClick={() => setAfkModalOpen(true)}
          >
            {ptBR.actions.claim}
          </FantasyButton>
        </OrnatePanel>

        <div style={{ display: 'flex', gap: 8 }}>
          <FantasyButton
            size="lg"
            onClick={() => startBattle(currentStage.id)}
            style={{ flex: 1 }}
          >
            <Swords size={18} />
            <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
              <div style={{ fontSize: 13.5 }}>Fase {currentStage.id}</div>
              <div style={{ fontSize: 10, fontFamily: 'var(--font-body)', opacity: 0.85 }}>
                {currentStage.name}
              </div>
            </div>
            <ChevronRight size={17} />
          </FantasyButton>

          <FantasyButton
            variant="astral"
            onClick={() => navigate('summon')}
            style={{ padding: '10px 14px', flexDirection: 'column', gap: 2 }}
          >
            <Sparkles size={17} />
            <span style={{ fontSize: 10 }}>Invocar</span>
          </FantasyButton>
        </div>
      </div>
    </div>
  );
}
