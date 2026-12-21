import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconClose,
  IconClock,
  IconCoin,
  IconMagic,
  IconEssence,
  IconChest,
  IconBolt,
} from '@/components/ui/ElyndraIcons';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import {
  calculateAfkRewards,
  calculateQuickClaimReward,
  formatAfkDuration,
  getAfkRatesPerMinute,
} from '@/services/AfkService';
import { useGameStore } from '@/store/useGameStore';
import { formatNumber } from '@/utils/stats';
import {
  FantasyButton,
  OrnatePanel,
  ProgressBar,
} from '@/components/ui/FantasyPrimitives';

export function AfkModal() {
  const open = useGameStore((s) => s.afkModalOpen);
  const setOpen = useGameStore((s) => s.setAfkModalOpen);
  const save = useGameStore((s) => s.save);
  const claimAfkRewards = useGameStore((s) => s.claimAfkRewards);
  const quickClaimAfk = useGameStore((s) => s.quickClaimAfk);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 5000);
    return () => clearInterval(id);
  }, [open]);

  const stagesCleared = save.campaign.completedStages.length;
  const pending = calculateAfkRewards(save.afk, stagesCleared, nowMs);
  const rates = getAfkRatesPerMinute(stagesCleared);
  const quickReward = calculateQuickClaimReward(stagesCleared);

  const today = new Date().toISOString().slice(0, 10);
  const quickUsed = save.afk.lastQuickClaimDate === today ? save.afk.quickClaimsToday : 0;
  const quickCost = quickUsed === 0 ? 0 : 80;
  const bonusEq = pending.bonusEquipmentTemplateId
    ? EQUIPMENT_MAP[pending.bonusEquipmentTemplateId]
    : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 70,
            background: 'rgba(5, 7, 12, 0.82)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.92, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%' }}
          >
            <OrnatePanel ornate style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <div>
                  <h2
                    className="font-display"
                    style={{ margin: 0, fontSize: 16.5, color: '#F1D28A' }}
                  >
                    Baú das Almas (AFK)
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#8993A5', marginTop: 2 }}>
                    Recompensas acumuladas em tempo real
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setOpen(false)}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: '1px solid rgba(201,164,92,0.45)',
                    background: 'rgba(9,11,16,0.85)',
                    color: '#F1D28A',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconClose size={15} />
                </button>
              </div>

              <div className="obsidian-card" style={{ padding: '10px 12px', marginBottom: 14 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11.5,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#F1D28A' }}>
                    <IconClock size={13} color="#F1D28A" />
                    Tempo: <strong>{formatAfkDuration(pending.cappedMinutes)}</strong>
                  </span>
                  <span style={{ color: '#8993A5' }}>Limite: 12h 00m</span>
                </div>
                <ProgressBar
                  value={pending.cappedMinutes}
                  max={save.afk.maxAccumulationMinutes}
                  tone="gold"
                  height={7}
                />
                <div style={{ fontSize: 10.5, color: '#8993A5', marginTop: 6 }}>
                  Taxa atual (Fase {save.campaign.highestStageId}): +{rates.goldPerMin} Ouro/min · +{rates.expPerMin} EXP/min · +{rates.essencePerMin} Essência/min
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <RewardTile
                  icon={<IconCoin size={18} color="#F1D28A" />}
                  label="Ouro"
                  value={formatNumber(pending.gold)}
                />
                <RewardTile
                  icon={<IconMagic size={18} color="#4EA8FF" />}
                  label="EXP Herói"
                  value={formatNumber(pending.heroExp)}
                />
                <RewardTile
                  icon={<IconEssence size={18} color="#2EC492" />}
                  label="Essência"
                  value={formatNumber(pending.soulEssence)}
                />
              </div>

              {bonusEq && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'rgba(155, 107, 255, 0.16)',
                    border: '1px solid rgba(155, 107, 255, 0.45)',
                    fontSize: 11.5,
                    color: '#E9D5FF',
                    marginBottom: 14,
                  }}
                >
                  <IconChest size={16} color="#C4B5FD" />
                  <span>
                    Bônus (+1h AFK): <strong>{bonusEq.name}</strong>
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                <FantasyButton
                  size="lg"
                  onClick={() => {
                    const claimed = claimAfkRewards();
                    if (claimed) setOpen(false);
                  }}
                  disabled={pending.gold === 0 && pending.heroExp === 0}
                  style={{ width: '100%' }}
                >
                  Coletar Recompensas
                </FantasyButton>

                <FantasyButton
                  variant="arcane"
                  onClick={() => quickClaimAfk()}
                  disabled={quickUsed >= 3}
                  style={{ width: '100%', fontSize: 12 }}
                >
                  <IconBolt size={14} color="#90D5FF" />
                  Coleta Rápida 2h (+{formatNumber(quickReward.gold)} Ouro) ·{' '}
                  {quickCost === 0 ? 'GRÁTIS' : `${quickCost} Cristais`} ({quickUsed}/3)
                </FantasyButton>
              </div>
            </OrnatePanel>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function RewardTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="obsidian-card"
      style={{
        padding: '10px 8px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      {icon}
      <div style={{ fontSize: 14, fontWeight: 800, color: '#EDE8DC' }}>{value}</div>
      <div style={{ fontSize: 10, color: '#8993A5' }}>{label}</div>
    </div>
  );
}
