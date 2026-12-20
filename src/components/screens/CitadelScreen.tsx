import { motion } from 'framer-motion';
import {
  Sparkles,
  Store,
  ScrollText,
  Shield,
  Backpack,
  Gift,
  BookOpen,
} from 'lucide-react';
import { QUESTS } from '@/data/quests/quests';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { AmbientParticlesOverlay } from '@/components/ui/FantasyPrimitives';

export function CitadelScreen() {
  const save = useGameStore((s) => s.save);
  const navigate = useGameStore((s) => s.navigate);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const setAfkModalOpen = useGameStore((s) => s.setAfkModalOpen);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);

  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;
  const canSummon = save.resources.astralCrystals >= 250;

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
      {/* Full-bleed Painted 2.5D HD Sanctuary City */}
      <motion.img
        src={assetUrl('assets/environments/main_hub/sanctuary_hub.png')}
        alt="Cidadela de Elyndra"
        animate={{ scale: [1.03, 1.07, 1.03] }}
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
            'linear-gradient(180deg, rgba(16,11,8,0.45) 0%, rgba(16,11,8,0.08) 45%, rgba(16,11,8,0.62) 100%)',
          zIndex: 1,
        }}
      />
      <AmbientParticlesOverlay count={18} color="#ffe299" />

      {/* Top Floating Ribbons (Vendedores & Missões) */}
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
        <CityCornerBtn
          icon={<Store size={18} />}
          label="Vendedores"
          onClick={() => setShopModalOpen(true)}
        />

        <div className="landmark-pill">Cidadela de Elyndra</div>

        <CityCornerBtn
          icon={<ScrollText size={18} />}
          label="Missões"
          badge={claimableQuests > 0}
          onClick={() => setQuestsModalOpen(true)}
        />
      </div>

      {/* Clickable Illustrated Landmarks on the City Map (Screenshot #5 style!) */}
      <LandmarkPin
        left="52%"
        top="24%"
        icon={<Sparkles size={16} color="#8cf2ff" />}
        label="Altar das Almas"
        badge={canSummon}
        onClick={() => navigate('summon')}
      />

      <LandmarkPin
        left="26%"
        top="44%"
        icon={<Shield size={16} color="#ffe299" />}
        label="Templo da Ascensão"
        onClick={() => navigate('heroes')}
      />

      <LandmarkPin
        left="76%"
        top="47%"
        icon={<BookOpen size={16} color="#a7f3d0" />}
        label="Crônicas"
        onClick={() => openHeroDetail('auren')}
      />

      <LandmarkPin
        left="30%"
        top="68%"
        icon={<Store size={16} color="#fbbf24" />}
        label="Mercado Solar"
        onClick={() => setShopModalOpen(true)}
      />

      <LandmarkPin
        left="70%"
        top="70%"
        icon={<Backpack size={16} color="#d8b4fe" />}
        label="Forja & Mochila"
        onClick={() => navigate('inventory')}
      />

      <LandmarkPin
        left="50%"
        top="86%"
        icon={<Gift size={16} color="#ffe299" />}
        label="Fonte das Almas (AFK)"
        onClick={() => setAfkModalOpen(true)}
      />
    </div>
  );
}

function LandmarkPin({
  left,
  top,
  icon,
  label,
  badge = false,
  onClick,
}: {
  left: string;
  top: string;
  icon: React.ReactNode;
  label: string;
  badge?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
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
        gap: 4,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #5e3e27 0%, #24160d 100%)',
          border: '2px solid #ffe299',
          boxShadow: '0 6px 18px rgba(0,0,0,0.75), 0 0 18px rgba(255,226,153,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
        {badge && <span className="notif-dot">!</span>}
      </div>
      <span className="landmark-pill">{label}</span>
    </motion.button>
  );
}

function CityCornerBtn({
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
