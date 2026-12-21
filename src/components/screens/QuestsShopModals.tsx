import { motion, AnimatePresence } from 'framer-motion';
import {
  IconClose,
  IconScroll,
  IconStore,
  IconCheck,
  IconCoin,
  IconCrystal,
  IconMagic,
} from '@/components/ui/ElyndraIcons';
import { QUESTS, SHOP_OFFERS } from '@/data/quests/quests';
import { useGameStore } from '@/store/useGameStore';
import { formatNumber } from '@/utils/stats';
import {
  FantasyButton,
  OrnamentalCorners,
  ProgressBar,
} from '@/components/ui/FantasyPrimitives';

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
            className="fantasy-panel"
            style={{
              width: '100%',
              overflow: 'hidden',
            }}
          >
            <OrnamentalCorners />
            <ModalHeader
              icon={<IconScroll size={17} color="#F1D28A" />}
              title="Missões & Conquistas"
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
                    className="obsidian-card"
                    style={{
                      padding: 11,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      borderColor: ready ? '#F1D28A' : undefined,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        className="font-display"
                        style={{ fontSize: 13, fontWeight: 700, color: '#EDE8DC' }}
                      >
                        {q.title}
                      </div>
                      <div style={{ fontSize: 11, color: '#8993A5', margin: '2px 0 6px' }}>
                        {q.description}
                      </div>
                      <ProgressBar
                        value={progress}
                        max={q.target}
                        tone={ready ? 'gold' : 'magic'}
                        height={5}
                      />
                      <div
                        style={{
                          display: 'flex',
                          gap: 10,
                          marginTop: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#F1D28A',
                        }}
                      >
                        {q.reward.gold && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <IconCoin size={12} color="#F1D28A" /> +{formatNumber(q.reward.gold)}
                          </span>
                        )}
                        {q.reward.astralCrystals && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#90D5FF' }}>
                            <IconCrystal size={12} color="#4EA8FF" /> +{q.reward.astralCrystals}
                          </span>
                        )}
                        {q.reward.heroExp && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#6EE7B7' }}>
                            <IconMagic size={12} color="#2EC492" /> +{formatNumber(q.reward.heroExp)} EXP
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
                          color: '#6EE7B7',
                        }}
                      >
                        <IconCheck size={14} color="#2EC492" /> Feita
                      </span>
                    ) : (
                      <FantasyButton
                        size="sm"
                        variant={ready ? 'gold' : 'ghost'}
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
          <div className="fantasy-panel" style={{ width: '100%', overflow: 'hidden' }}>
            <OrnamentalCorners />
            <ModalHeader
              icon={<IconStore size={17} color="#F1D28A" />}
              title="Mercado Solar"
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 11.5,
                  color: '#8993A5',
                  padding: '6px 10px',
                  borderRadius: 8,
                  background: 'rgba(9,11,16,0.72)',
                  border: '1px solid rgba(201,164,92,0.28)',
                }}
              >
                <span>Moedas fictícias obtidas em campanha</span>
                <strong style={{ color: '#F1D28A', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <IconCoin size={13} color="#F1D28A" /> {formatNumber(save.resources.gold)}
                </strong>
              </div>

              {SHOP_OFFERS.map((offer) => {
                const canAfford = save.resources.gold >= offer.costGold;
                return (
                  <div
                    key={offer.id}
                    className="obsidian-card"
                    style={{
                      padding: 11,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div
                        className="font-display"
                        style={{ fontSize: 13, fontWeight: 700, color: '#EDE8DC' }}
                      >
                        {offer.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#8993A5', marginTop: 2 }}>
                        {offer.description}
                      </div>
                    </div>
                    <FantasyButton
                      size="sm"
                      variant={canAfford ? 'gold' : 'ghost'}
                      disabled={!canAfford}
                      onClick={() => buyShopOffer(offer.id)}
                    >
                      <IconCoin size={13} color={canAfford ? '#FFF8E2' : '#8993A5'} />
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
        background: 'rgba(5, 7, 12, 0.82)',
        backdropFilter: 'blur(6px)',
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
        padding: '12px 14px',
        background: 'linear-gradient(180deg, rgba(17,28,44,0.96) 0%, rgba(9,11,16,0.95) 100%)',
        borderBottom: '1px solid rgba(201, 164, 92, 0.45)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: '#F1D28A',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {icon}
        <h3 className="font-display" style={{ margin: 0, fontSize: 14.5 }}>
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
          border: '1px solid rgba(201,164,92,0.5)',
          background: 'rgba(9,11,16,0.85)',
          color: '#F1D28A',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <IconClose size={14} />
      </button>
    </div>
  );
}
