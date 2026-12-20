import { describe, expect, it } from 'vitest';
import { HEROES } from '@/data/heroes/heroes';
import { ALL_STAGES } from '@/data/stages/campaign';
import { CombatEngine } from '@/game/combat/CombatEngine';
import { calculateAfkRewards, calculateQuickClaimReward } from '@/services/AfkService';
import { createInitialSave, migrateSave } from '@/services/SaveService';
import { executeSummonPulls, SUMMON_RATES } from '@/services/SummonService';
import { computeFormationSynergy, computeHeroStats, computeTeamPower } from '@/utils/stats';

describe('ELYNDRA WORLD — Core RPG Systems', () => {
  it('registers all 8 original heroes with 3 skills each', () => {
    expect(HEROES).toHaveLength(8);
    for (const hero of HEROES) {
      expect(hero.skills).toHaveLength(3);
      expect(hero.assets.fullBody).toMatch(/assets\/characters\//);
      expect(hero.assets.combat).toMatch(/assets\/characters\//);
      expect(hero.assets.portrait).toMatch(/assets\/characters\//);
      expect(hero.assets.card).toMatch(/assets\/characters\//);
    }
  });

  it('registers 12 playable campaign stages across 3 chapters', () => {
    expect(ALL_STAGES).toHaveLength(12);
    expect(ALL_STAGES[0].id).toBe('1-1');
    expect(ALL_STAGES[11].id).toBe('3-4');
  });

  it('calculates real-time elapsed AFK rewards with 12h cap', () => {
    const baseTime = 1_700_000_000_000;
    const afkState = {
      lastClaimAt: baseTime,
      maxAccumulationMinutes: 720,
      quickClaimsToday: 0,
      lastQuickClaimDate: '2026-01-01',
    };

    const twoHours = calculateAfkRewards(afkState, 3, baseTime + 120 * 60_000);
    expect(twoHours.cappedMinutes).toBe(120);
    expect(twoHours.isCapped).toBe(false);
    expect(twoHours.gold).toBeGreaterThan(0);
    expect(twoHours.bonusEquipmentTemplateId).not.toBeNull();

    const twentyHours = calculateAfkRewards(afkState, 3, baseTime + 1200 * 60_000);
    expect(twentyHours.cappedMinutes).toBe(720);
    expect(twentyHours.isCapped).toBe(true);

    const quick = calculateQuickClaimReward(3);
    expect(quick.gold).toBe(twoHours.gold);
  });

  it('enforces Legendary hard pity at 30 pulls in SummonService', () => {
    const save = createInitialSave();
    // Deterministic rng returning 0.99 (worst roll)
    const { results, nextPity } = executeSummonPulls(1, SUMMON_RATES.pityThreshold - 1, save.heroes, () => 0.99);
    expect(results).toHaveLength(1);
    expect(results[0].rarity).toBe('legendary');
    expect(results[0].triggeredPity).toBe(true);
    expect(nextPity).toBe(0);
  });

  it('computes hero stats, equipment bonuses, and faction synergies', () => {
    const save = createInitialSave();
    const aurenStats = computeHeroStats(save.heroes.auren, save.equipmentInventory);
    expect(aurenStats.hp).toBeGreaterThan(2600);
    expect(aurenStats.atk).toBeGreaterThan(200);

    const synergy = computeFormationSynergy(['auren', 'theryn', 'maelis', 'nyxen', 'orlune']);
    expect(synergy).not.toBeNull();
    expect(synergy?.label).toContain('Harmonia');

    const power = computeTeamPower(save.formation, save.heroes, save.equipmentInventory);
    expect(power).toBeGreaterThan(2500);
  });

  it('simulates a full 5v5 auto-battle on stage 1-1 to a clean victory', () => {
    const save = createInitialSave();
    const engine = new CombatEngine({
      stageId: '1-1',
      formation: save.formation,
      heroes: save.heroes,
      inventory: save.equipmentInventory,
      autoUltimate: true,
      rng: () => 0.4,
    });

    let steps = 0;
    while (!engine.finished && steps < 900) {
      engine.step(0.1);
      steps++;
    }

    expect(engine.finished).toBe(true);
    expect(engine.victory).toBe(true);
    const summary = engine.getSummary();
    expect(summary.allySnapshots.some((a) => a.damageDealt > 0)).toBe(true);
  });

  it('supports interactive focus-target marking and Guardian Pulse burst', () => {
    const save = createInitialSave();
    const engine = new CombatEngine({
      stageId: '1-2',
      formation: save.formation,
      heroes: save.heroes,
      inventory: save.equipmentInventory,
      autoUltimate: true,
      rng: () => 0.4,
    });

    const backEnemy = engine.units.find((u) => u.team === 'enemy' && u.slotIndex >= 2);
    expect(backEnemy).toBeDefined();
    engine.setFocusedEnemy(backEnemy!.uid);
    expect(engine.focusedEnemyUid).toBe(backEnemy!.uid);

    engine.guardianCharge = 100;
    const pulseEvents = engine.triggerGuardianPulse();
    expect(pulseEvents.some((e) => e.type === 'guardian_pulse')).toBe(true);
    expect(engine.guardianCharge).toBe(0);
  });

  it('migrates and validates versioned save data cleanly', () => {
    const fresh = createInitialSave(123456);
    const migrated = migrateSave(fresh);
    expect(migrated.schemaVersion).toBe(1);
    expect(Object.keys(migrated.heroes)).toHaveLength(8);

    const corrupted = migrateSave({ broken: true });
    expect(corrupted.schemaVersion).toBe(1);
    expect(corrupted.formation).toHaveLength(5);
  });
});
