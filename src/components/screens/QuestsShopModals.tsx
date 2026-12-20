import { motion, AnimatePresence } from 'framer-motion';
import { X, ScrollText, Store, CheckCircle2, Coins, Gem, Sparkles } from 'lucide-react';
import { QUESTS, SHOP_OFFERS } from '@/data/quests/quests';
import { useGameStore } from '@/store/useGameStore';
import { formatNumber } from '@/utils/stats';
import { FantasyButton } from '@/components/ui/FantasyPrimitives';

export function QuestsModal() {
  const open = useGameStore((s) => s.questsModalOpen);
  const setOpen = useGameStore((s) => s.setQuestsModalOpen);
  const save = useGameStore((s) => s.save);
  const claimQuest = useGameStore((s) => s.claimQuest);

  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={() => setOpen(false)}>
          <div
            className="parchment-surface"
            style={{
              width: '100%',
              borderRadius: 18,
              border: '2.5px solid #9c7444',
              overflow: 'hidden',
              boxShadow: '0 16px 40px rgba(0,0,0,0.75)',
            }}
          >
            <ModalHeader
              icon={<ScrollText size={17} />}
              title="Missões de Elyndra"
              onClose={() => setOpen(false)}
            />
            <div
              className="scroll-fantasy"
              style={{
                padding: 12,
                maxHeight: 460,
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
              }}
            >
              {QUESTS.map((q) => {
                const progress = Math.min(q.target, q.getProgress(save));
                const claimed = save.claimedQuests.includes(q.id);
                const ready = progress >= q.target && !claimed;

                return (
                  <div
                    key={q.id}
                    className="parchment-card"
                    style={{
                      padding: 11,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        className="font-display"
                        style={{ fontSize: 13, fontWeight: 800, color: '#332115' }}
                      >
                        {q.title}
                      </div>
                      <div style={{ fontSize: 11, color: '#694b34', marginTop: 2 }}>
                        {q.description} ({progress}/{q.target})
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          marginTop: 5,
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#7c4d12',
                        }}
                      >
                        {q.reward.gold && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Coins size={12} /> +{formatNumber(q.reward.gold)}
                          </span>
                        )}
                        {q.reward.astralCrystals && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#1d6fa3' }}>
                            <Gem size={12} /> +{q.reward.astralCrystals}
                          </span>
                        )}
                        {q.reward.heroExp && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#137a52' }}>
                            <Sparkles size={12} /> +{formatNumber(q.reward.heroExp)} EXP
                          </span>
                        )}
                      </div>
                    </div>

                    {claimed ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#15803d',
                        }}
                      >
                        <CheckCircle2 size={15} /> Feita
                      </span>
                    ) : (
                      <FantasyButton
                        size="sm"
                        variant={ready ? 'crystal' : 'ghost'}
                        disabled={!ready}
                        onClick={() => claimQuest(q.id)}
                      >
                        {ready ? 'Resgatar' : `${progress}/${q.target}`}
                      </FantasyButton>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

export function ShopModal() {
  const open = useGameStore((s) => s.shopModalOpen);
  const setOpen = useGameStore((s) => s.setShopModalOpen);
  const save = useGameStore((s) => s.save);
  const buyShopOffer = useGameStore((s) => s.buyShopOffer);

  return (
    <AnimatePresence>
      {open && (
        <ModalBackdrop onClose={() => setOpen(false)}>
          <div
            className="parchment-surface"
            style={{
              width: '100%',
              borderRadius: 18,
              border: '2.5px solid #9c7444',
              overflow: 'hidden',
              boxShadow: '0 16px 40px rgba(0,0,0,0.75)',
            }}
          >
            <ModalHeader
              icon={<Store size={17} />}
              title="Mercado Solar (Ouro)"
              onClose={() => setOpen(false)}
            />
            <div
              className="scroll-fantasy"
              style={{
                padding: 12,
                maxHeight: 460,
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
              }}
            >
              <div style={{ fontSize: 11.5, color: '#5c3c22', fontWeight: 600 }}>
                Seu Ouro atual: <strong>{formatNumber(save.resources.gold)}</strong> (apenas moedas fictícias do jogo)
              </div>

              {SHOP_OFFERS.map((offer) => {
                const canAfford = save.resources.gold >= offer.costGold;
                return (
                  <div
                    key={offer.id}
                    className="parchment-card"
                    style={{
                      padding: 11,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div
                        className="font-display"
                        style={{ fontSize: 13, fontWeight: 800, color: '#332115' }}
                      >
                        {offer.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#694b34', marginTop: 2 }}>
                        {offer.description}
                      </div>
                    </div>
                    <FantasyButton
                      size="sm"
                      disabled={!canAfford}
                      onClick={() => buyShopOffer(offer.id)}
                    >
                      <Coins size={12} />
                      {formatNumber(offer.costGold)}
                    </FantasyButton>
                  </div>
                );
              })}
            </div>
          </div>
        </ModalBackdrop>
      )}
    </AnimatePresence>
  );
}

function ModalBackdrop({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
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
        zIndex: 75,
        background: 'rgba(12, 8, 5, 0.78)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
      }}
    >
      <motion.div
        initial={{ scale: 0.92, y: 14 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.94, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        style={{ width: '100%' }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function ModalHeader({
  icon,
  title,
  onClose,
}: {
  icon: React.ReactNode;
  title: string;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        padding: '11px 14px',
        background: 'linear-gradient(180deg, #4b311e 0%, #2c1c12 100%)',
        borderBottom: '2px solid #b5894a',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: '#ffe299',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
        {icon}
        <h3 className="font-display" style={{ margin: 0, fontSize: 15 }}>
          {title}
        </h3>
      </div>
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          border: '1px solid #b5894a',
          background: 'rgba(20,12,8,0.75)',
          color: '#ffe299',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
