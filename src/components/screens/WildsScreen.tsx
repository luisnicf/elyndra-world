import { motion } from 'framer-motion';
import {
  Crown,
  Swords,
  ScrollText,
  Store,
  Sparkles,
  Compass,
  Award,
} from 'lucide-react';
import { QUESTS } from '@/data/quests/quests';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay } from '@/components/ui/FantasyPrimitives';

export function WildsScreen() {
  const save = useGameStore((s) => s.save);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const claimDailyBounty = useGameStore((s) => s.claimDailyBounty);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);

  const today = new Date().toISOString().slice(0, 10);
  const bountyReady = save.claimedBountiesDate !== today;
  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Full-bleed Painted Wilds Panorama */}
      <motion.img
        src={assetUrl('assets/ui/backgrounds/title_screen.png')}
        alt="Terras Selvagens de Elyndra"
        animate={{ scale: [1.04, 1.08, 1.04] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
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
            'linear-gradient(180deg, rgba(14,18,28,0.52) 0%, rgba(12,16,26,0.22) 50%, rgba(12,10,8,0.72) 100%)',
          zIndex: 1,
        }}
      />
      <AmbientParticlesOverlay count={18} color="#8cf2ff" />

      {/* Top Floating Ribbons */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '10px 10px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <CornerBtn
          icon={<Store size={18} />}
          label="Vendedores"
          onClick={() => setShopModalOpen(true)}
        />
        <div className="landmark-pill">
          <Compass size={13} color="#8cf2ff" />
          Terras Selvagens
        </div>
        <CornerBtn
          icon={<ScrollText size={18} />}
          label="Missões"
          badge={claimableQuests > 0}
          onClick={() => setQuestsModalOpen(true)}
        />
      </div>

      {/* Playable Landmarks (Screenshot #4 style!) */}
      <WildLandmark
        left="52%"
        top="24%"
        icon={<Crown size={18} color="#ffe299" />}
        label="Torre dos Ecos (Chefe)"
        subtitle="Desafio 1-4"
        onClick={() => openPreBattle('1-4')}
      />

      <WildLandmark
        left="25%"
        top="44%"
        icon={<Sparkles size={18} color="#c084fc" />}
        label="Fenda de Aethel"
        subtitle="Desafio 2-4"
        onClick={() => openPreBattle('2-4')}
      />

      <WildLandmark
        left="71%"
        top="48%"
        icon={<Swords size={18} color="#8cf2ff" />}
        label="Arena dos Guardiões"
        subtitle="Desafio 2-1"
        onClick={() => openPreBattle('2-1')}
      />

      <WildLandmark
        left="50%"
        top="69%"
        icon={<Award size={18} color="#4ade80" />}
        label="Quadro de Contratos"
        subtitle={bountyReady ? 'Coletar diária!' : 'Concluído hoje'}
        badge={bountyReady}
        onClick={() => claimDailyBounty()}
      />

      <WildLandmark
        left="50%"
        top="86%"
        icon={<Crown size={18} color="#fca5a5" />}
        label="Trono do Eclipse"
        subtitle="Chefe Final 3-4"
        onClick={() => openPreBattle('3-4')}
      />
    </div>
  );
}

function WildLandmark({
  left,
  top,
  icon,
  label,
  subtitle,
  badge = false,
  onClick,
}: {
  left: string;
  top: string;
  icon: React.ReactNode;
  label: string;
  subtitle: string;
  badge?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      onClick={onClick}
      style={{
        position: 'absolute',
        left,
        top,
        transform: 'translate(-50%, -50%)',
        zIndex: 8,
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #5e3e27 0%, #24160d 100%)',
          border: '2px solid #ffe299',
          boxShadow: '0 6px 18px rgba(0,0,0,0.75), 0 0 20px rgba(140,242,255,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
        {badge && <span className="notif-dot">!</span>}
      </div>
      <span className="landmark-pill">{label}</span>
      <span
        style={{
          fontSize: 9.5,
          fontWeight: 700,
          color: '#ffe8b2',
          textShadow: '0 1px 4px #000',
        }}
      >
        {subtitle}
      </span>
    </motion.button>
  );
}

function CornerBtn({
  icon,
  label,
  badge = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        color: '#fff4dc',
        padding: 0,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 40,
          height: 40,
          borderRadius: 12,
          background: 'linear-gradient(180deg, #5e3e27 0%, #2f1e13 100%)',
          border: '2px solid #e0b65c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffe299',
          boxShadow: '0 4px 12px rgba(0,0,0,0.65)',
        }}
      >
        {icon}
        {badge && <span className="notif-dot">!</span>}
      </div>
      <span style={{ fontSize: 10, fontWeight: 700, textShadow: '0 1px 4px #000' }}>
        {label}
      </span>
    </button>
  );
}
