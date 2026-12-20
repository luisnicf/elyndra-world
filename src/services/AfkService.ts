import type { AfkPendingReward, AfkState } from '@/types/game';

const BONUS_DROP_POOL = [
  'eq_solar_blade',
  'eq_ironwood_mail',
  'eq_emerald_pendant',
  'eq_sylvan_bow',
  'eq_solaris_cuirass',
  'eq_rune_ring',
];

export function getAfkRatesPerMinute(completedStagesCount: number): {
  goldPerMin: number;
  expPerMin: number;
  essencePerMin: number;
} {
  const tier = Math.max(1, completedStagesCount + 1);
  return {
    goldPerMin: Math.round(28 + tier * 14),
    expPerMin: Math.round(20 + tier * 10),
    essencePerMin: Number((1.6 + tier * 0.75).toFixed(2)),
  };
}

/**
 * Pure timestamp-based AFK reward calculation.
 * Never relies on background animation loops or timers.
 */
export function calculateAfkRewards(
  afk: AfkState,
  completedStagesCount: number,
  nowMs: number = Date.now()
): AfkPendingReward {
  const elapsedMs = Math.max(0, nowMs - afk.lastClaimAt);
  const elapsedMinutes = Math.floor(elapsedMs / 60_000);
  const cappedMinutes = Math.min(elapsedMinutes, afk.maxAccumulationMinutes);
  const isCapped = elapsedMinutes >= afk.maxAccumulationMinutes;

  const rates = getAfkRatesPerMinute(completedStagesCount);

  const gold = Math.floor(cappedMinutes * rates.goldPerMin);
  const heroExp = Math.floor(cappedMinutes * rates.expPerMin);
  const soulEssence = Math.floor(cappedMinutes * rates.essencePerMin);

  // Award a deterministic equipment drop when >= 60 minutes accumulated
  let bonusEquipmentTemplateId: string | null = null;
  if (cappedMinutes >= 60) {
    const idx = Math.min(
      BONUS_DROP_POOL.length - 1,
      Math.floor((completedStagesCount + Math.floor(cappedMinutes / 120)) % BONUS_DROP_POOL.length)
    );
    bonusEquipmentTemplateId = BONUS_DROP_POOL[idx];
  }

  return {
    elapsedMinutes,
    cappedMinutes,
    isCapped,
    gold,
    heroExp,
    soulEssence,
    bonusEquipmentTemplateId,
  };
}

export function calculateQuickClaimReward(completedStagesCount: number): {
  gold: number;
  heroExp: number;
  soulEssence: number;
} {
  const rates = getAfkRatesPerMinute(completedStagesCount);
  const minutes = 120; // 2 hours instant yield
  return {
    gold: Math.floor(minutes * rates.goldPerMin),
    heroExp: Math.floor(minutes * rates.expPerMin),
    soulEssence: Math.floor(minutes * rates.essencePerMin),
  };
}

export function formatAfkDuration(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h <= 0) return `${m}min`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}
