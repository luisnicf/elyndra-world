import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Coins, Sparkles, Flame, Package, Zap } from 'lucide-react';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import {
  calculateAfkRewards,
  calculateQuickClaimReward,
  formatAfkDuration,
  getAfkRatesPerMinute,
} from '@/services/AfkService';
import { useGameStore } from '@/store/useGameStore';
import { formatNumber } from '@/utils/stats';
import { FantasyButton, OrnatePanel } from '@/components/ui/FantasyPrimitives';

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
  const fillPct = Math.min(
    100,
    (pending.cappedMinutes / save.afk.maxAccumulationMinutes) * 100
  );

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
            background: 'rgba(4, 7, 15, 0.78)',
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
            <OrnatePanel style={{ padding: 18 }}>
              {/* Header */}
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
                    style={{ margin: 0, fontSize: 17, color: '#f5d88e' }}
                  >
                    Baú das Almas (AFK)
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#9eb0cb', marginTop: 2 }}>
                    Recompensas acumuladas em tempo real mesmo offline
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setOpen(false)}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    border: '1px solid rgba(216,178,102,0.35)',
                    background: 'rgba(20,30,52,0.8)',
                    color: '#f4ecdc',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Time Progress Bar */}
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'rgba(7, 11, 20, 0.72)',
                  border: '1px solid rgba(216,178,102,0.22)',
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 11.5,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#f5d88e' }}>
                    <Clock size={13} />
                    Tempo Acumulado: <strong>{formatAfkDuration(pending.cappedMinutes)}</strong>
                  </span>
                  <span style={{ color: '#9eb0cb' }}>Limite: 12h 00m</span>
                </div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 99,
                    background: 'rgba(255,255,255,0.08)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(4, fillPct)}%`,
                      background: 'linear-gradient(90deg, #2ec492, #f5d88e)',
                      borderRadius: 99,
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
                <div style={{ fontSize: 10.5, color: '#9eb0cb', marginTop: 6 }}>
                  Taxa atual (Fase {save.campaign.highestStageId}): +{rates.goldPerMin} Ouro/min · +{rates.expPerMin} EXP/min · +{rates.essencePerMin} Essência/min
                </div>
              </div>

              {/* Pending Rewards Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <RewardTile
                  icon={<Coins size={18} color="#f5d88e" />}
                  label="Ouro"
                  value={formatNumber(pending.gold)}
                />
                <RewardTile
                  icon={<Sparkles size={18} color="#7dd3fc" />}
                  label="EXP Herói"
                  value={formatNumber(pending.heroExp)}
                />
                <RewardTile
                  icon={<Flame size={18} color="#34d399" />}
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
                    background: 'rgba(139, 92, 246, 0.16)',
                    border: '1px solid rgba(167, 139, 250, 0.45)',
                    fontSize: 11.5,
                    color: '#e9d5ff',
                    marginBottom: 14,
                  }}
                >
                  <Package size={16} />
                  <span>
                    Bônus (+1h AFK): <strong>{bonusEq.name}</strong>
                  </span>
                </div>
              )}

              {/* Actions */}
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
                  variant="emerald"
                  onClick={() => quickClaimAfk()}
                  disabled={quickUsed >= 3}
                  style={{ width: '100%', fontSize: 12.5 }}
                >
                  <Zap size={15} />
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
      style={{
        padding: '10px 8px',
        borderRadius: 12,
        background: 'rgba(9, 14, 26, 0.82)',
        border: '1px solid rgba(216,178,102,0.28)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      {icon}
      <div style={{ fontSize: 14, fontWeight: 800, color: '#f4ecdc' }}>{value}</div>
      <div style={{ fontSize: 10, color: '#9eb0cb' }}>{label}</div>
    </div>
  );
}
