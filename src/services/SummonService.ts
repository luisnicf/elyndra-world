import { HEROES } from '@/data/heroes/heroes';
import type { HeroInstance, Rarity, SummonHistoryEntry } from '@/types/game';

/**
 * Documented Summon Probabilities — Altar das Almas:
 * - Legendary: 6.0% (Hard Pity Guarantee at 30 pulls without a Legendary)
 * - Epic: 29.0%
 * - Rare Soul Echo (Awards Hero Unlock or 15 Shards of an Epic/Rare echo): 65.0%
 */
export const SUMMON_RATES = {
  legendary: 0.06,
  epic: 0.29,
  rare: 0.65,
  pityThreshold: 30,
  costSingle: 250,
  costTen: 2250,
} as const;

export interface SummonPullResult {
  heroId: string;
  rarity: Rarity;
  isNew: boolean;
  shardsAwarded: number;
  triggeredPity: boolean;
  entry: SummonHistoryEntry;
}

export function executeSummonPulls(
  count: number,
  currentPity: number,
  currentHeroes: Record<string, HeroInstance>,
  rng: () => number = Math.random
): {
  results: SummonPullResult[];
  nextPity: number;
} {
  const legendaries = HEROES.filter((h) => h.rarity === 'legendary');
  const epics = HEROES.filter((h) => h.rarity === 'epic');

  const unlockedTracker = new Set(
    Object.values(currentHeroes)
      .filter((h) => h.unlocked)
      .map((h) => h.heroId)
  );

  let pity = currentPity;
  const results: SummonPullResult[] = [];

  for (let i = 0; i < count; i++) {
    pity += 1;
    const roll = rng();
    const hitPity = pity >= SUMMON_RATES.pityThreshold;

    let rarity: Rarity;
    let pool = epics;

    if (hitPity || roll < SUMMON_RATES.legendary) {
      rarity = 'legendary';
      pool = legendaries;
      pity = 0;
    } else if (roll < SUMMON_RATES.legendary + SUMMON_RATES.epic) {
      rarity = 'epic';
      pool = epics;
    } else {
      rarity = 'rare';
      pool = epics;
    }

    // Prefer locked heroes slightly when rolling Legendary/Epic for rewarding progression
    const lockedInPool = pool.filter((h) => !unlockedTracker.has(h.id));
    const chosenPool = lockedInPool.length > 0 && rng() < 0.65 ? lockedInPool : pool;
    const hero = chosenPool[Math.floor(rng() * chosenPool.length)];

    const isNew = !unlockedTracker.has(hero.id);
    if (isNew) {
      unlockedTracker.add(hero.id);
    }

    const shardsAwarded = isNew
      ? 0
      : rarity === 'legendary'
        ? 30
        : rarity === 'epic'
          ? 20
          : 12;

    const entry: SummonHistoryEntry = {
      id: `pull_${Date.now()}_${i}_${Math.floor(rng() * 9999)}`,
      timestamp: Date.now(),
      heroId: hero.id,
      rarity,
      isNew,
      shardsAwarded,
    };

    results.push({
      heroId: hero.id,
      rarity,
      isNew,
      shardsAwarded,
      triggeredPity: hitPity,
      entry,
    });
  }

  return { results, nextPity: pity };
}
