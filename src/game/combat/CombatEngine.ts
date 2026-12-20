import { ENEMY_MAP } from '@/data/enemies/enemies';
import { HERO_MAP } from '@/data/heroes/heroes';
import { STAGE_MAP } from '@/data/stages/campaign';
import type {
  BattleSummary,
  BattleUnitSnapshot,
  EquipmentInstance,
  HeroInstance,
  HeroStats,
  SkillDefinition,
} from '@/types/game';
import { computeFormationSynergy, computeHeroStats } from '@/utils/stats';

export interface CombatUnit {
  uid: string;
  definitionId: string;
  name: string;
  team: 'ally' | 'enemy';
  slotIndex: number; // 0,1 front; 2,3,4 back
  range: 'melee' | 'ranged';
  isBoss: boolean;
  sprite: string;
  portrait: string;
  accentColor: string;
  maxHp: number;
  hp: number;
  shield: number;
  atk: number;
  def: number;
  spd: number;
  critRate: number;
  critDmg: number;
  energy: number;
  maxEnergy: number;
  attackTimer: number;
  activeSkillTimer: number;
  stunTimer: number;
  atkBuffPct: number;
  atkBuffTimer: number;
  alive: boolean;
  damageReduction: number;
  healBonus: number;
  ultimateSkill: SkillDefinition;
  activeSkill: SkillDefinition | null;
  damageDealt: number;
  healingDone: number;
}

export type CombatVisualEvent =
  | {
      type: 'basic_attack';
      actorUid: string;
      targetUid: string;
      damage: number;
      isCrit: boolean;
      color: string;
      isRanged: boolean;
    }
  | {
      type: 'skill_cast';
      actorUid: string;
      skill: SkillDefinition;
      targetUids: string[];
      isUltimate: boolean;
    }
  | {
      type: 'guardian_pulse';
      allyUids: string[];
      enemyUids: string[];
    }
  | {
      type: 'damage';
      targetUid: string;
      amount: number;
      isCrit: boolean;
      shieldAbsorbed: number;
    }
  | {
      type: 'heal';
      targetUid: string;
      amount: number;
    }
  | {
      type: 'shield';
      targetUid: string;
      amount: number;
    }
  | {
      type: 'stun';
      targetUid: string;
      duration: number;
    }
  | {
      type: 'death';
      targetUid: string;
    };

export interface CombatConfig {
  stageId: string;
  formation: (string | null)[];
  heroes: Record<string, HeroInstance>;
  inventory: EquipmentInstance[];
  autoUltimate: boolean;
  rng?: () => number;
}

export class CombatEngine {
  readonly stageId: string;
  units: CombatUnit[] = [];
  elapsedSec = 0;
  readonly maxDurationSec = 90;
  autoUltimate: boolean;
  finished = false;
  victory = false;
  focusedEnemyUid: string | null = null;
  guardianCharge = 35; // 0..100 interactive "Pulso de Elyndra" meter
  private rng: () => number;

  constructor(config: CombatConfig) {
    this.stageId = config.stageId;
    this.autoUltimate = config.autoUltimate;
    this.rng = config.rng ?? Math.random;
    this.initUnits(config);
  }

  private initUnits(config: CombatConfig) {
    const synergy = computeFormationSynergy(config.formation);
    const atkMult = 1 + (synergy?.atkPct ?? 0);
    const hpMult = 1 + (synergy?.hpPct ?? 0);
    const spdMult = 1 + (synergy?.spdPct ?? 0);

    // Allies (up to 5: slots 0-1 front, 2-4 back)
    config.formation.forEach((heroId, slotIndex) => {
      if (!heroId) return;
      const inst = config.heroes[heroId];
      const def = HERO_MAP[heroId];
      if (!inst?.unlocked || !def) return;

      const base: HeroStats = computeHeroStats(inst, config.inventory);
      const skillScale = 1 + (inst.skillLevel - 1) * 0.06;
      const maxHp = Math.round(base.hp * hpMult);

      this.units.push({
        uid: `ally_${slotIndex}_${heroId}`,
        definitionId: heroId,
        name: def.name,
        team: 'ally',
        slotIndex,
        range: def.range,
        isBoss: false,
        sprite: def.assets.combat,
        portrait: def.assets.portrait,
        accentColor: def.assets.accentColor,
        maxHp,
        hp: maxHp,
        shield: 0,
        atk: Math.round(base.atk * atkMult * skillScale),
        def: base.def,
        spd: Math.round(base.spd * spdMult),
        critRate: base.critRate,
        critDmg: base.critDmg,
        energy: 260,
        maxEnergy: 1000,
        attackTimer: 0.35 + slotIndex * 0.16,
        activeSkillTimer: 2.2 + slotIndex * 0.42,
        stunTimer: 0,
        atkBuffPct: 0,
        atkBuffTimer: 0,
        alive: true,
        damageReduction: heroId === 'auren' ? 0.14 : 0,
        healBonus: heroId === 'maelis' ? 0.15 : 0,
        ultimateSkill: def.skills[0],
        activeSkill: def.skills[1],
        damageDealt: 0,
        healingDone: 0,
      });
    });

    // Enemies from stage (slightly boosted HP multiplier so battles feel dramatic & showcase ultimates!)
    const stage = STAGE_MAP[config.stageId];
    if (!stage) return;

    stage.enemies.forEach((placement, idx) => {
      const def = ENEMY_MAP[placement.enemyId];
      if (!def) return;
      const lvlScale = 1 + Math.max(0, placement.level - 1) * 0.12;
      const mult = (placement.statMultiplier ?? 1) * lvlScale;
      const maxHp = Math.round(def.baseStats.hp * mult * 1.35);

      this.units.push({
        uid: `enemy_${idx}_${placement.enemyId}`,
        definitionId: placement.enemyId,
        name: def.name,
        team: 'enemy',
        slotIndex: placement.slotIndex,
        range: def.range,
        isBoss: Boolean(def.isBoss),
        sprite: def.sprite,
        portrait: def.sprite,
        accentColor: def.accentColor,
        maxHp,
        hp: maxHp,
        shield: 0,
        atk: Math.round(def.baseStats.atk * mult),
        def: Math.round(def.baseStats.def * mult),
        spd: def.baseStats.spd,
        critRate: def.baseStats.critRate,
        critDmg: def.baseStats.critDmg,
        energy: 140,
        maxEnergy: 1000,
        attackTimer: 0.7 + idx * 0.2,
        activeSkillTimer: 999,
        stunTimer: 0,
        atkBuffPct: 0,
        atkBuffTimer: 0,
        alive: true,
        damageReduction: def.isBoss ? 0.08 : 0,
        healBonus: 0,
        ultimateSkill: def.ultimateSkill,
        activeSkill: null,
        damageDealt: 0,
        healingDone: 0,
      });
    });
  }

  setFocusedEnemy(uid: string | null) {
    if (!uid) {
      this.focusedEnemyUid = null;
      return;
    }
    const target = this.units.find((u) => u.uid === uid && u.team === 'enemy' && u.alive);
    if (target) {
      this.focusedEnemyUid = target.uid;
    }
  }

  triggerGuardianPulse(): CombatVisualEvent[] {
    if (this.finished || this.guardianCharge < 100) return [];
    this.guardianCharge = 0;
    const events: CombatVisualEvent[] = [];

    const allies = this.getAllies('ally');
    const enemies = this.getOpponents('ally');
    if (allies.length === 0 || enemies.length === 0) return [];

    events.push({
      type: 'guardian_pulse',
      allyUids: allies.map((a) => a.uid),
      enemyUids: enemies.map((e) => e.uid),
    });

    const avgAtk =
      allies.reduce((sum, a) => sum + a.atk, 0) / Math.max(1, allies.length);

    for (const ally of allies) {
      const healAmt = Math.round(ally.maxHp * 0.16);
      ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
      ally.energy = Math.min(ally.maxEnergy, ally.energy + 260);
      events.push({ type: 'heal', targetUid: ally.uid, amount: healAmt });
    }

    const leadAlly = allies[0];
    for (const enemy of enemies) {
      const dmg = Math.round(avgAtk * 1.45);
      this.applyDamage(leadAlly, enemy, dmg, true, events, false);
      if (enemy.alive) {
        enemy.stunTimer = Math.max(enemy.stunTimer, 1.1);
        events.push({ type: 'stun', targetUid: enemy.uid, duration: 1.1 });
      }
    }

    this.checkEndCondition();
    return events;
  }

  triggerUltimate(uid: string): CombatVisualEvent[] {
    if (this.finished) return [];
    const actor = this.units.find((u) => u.uid === uid && u.alive);
    if (!actor || actor.energy < actor.maxEnergy || actor.stunTimer > 0) return [];
    return this.castSkill(actor, actor.ultimateSkill, true);
  }

  step(dtSec: number): CombatVisualEvent[] {
    if (this.finished) return [];
    const events: CombatVisualEvent[] = [];
    this.elapsedSec += dtSec;

    if (this.elapsedSec >= this.maxDurationSec) {
      this.finished = true;
      this.victory = false;
      return events;
    }

    // Clear focus if focused enemy died
    if (this.focusedEnemyUid) {
      const focused = this.units.find((u) => u.uid === this.focusedEnemyUid);
      if (!focused || !focused.alive) this.focusedEnemyUid = null;
    }

    // Guardian Pulse passive charge (+5.5/sec)
    this.guardianCharge = Math.min(100, this.guardianCharge + dtSec * 5.5);

    const hasEirwen = this.units.some(
      (u) => u.team === 'ally' && u.alive && u.definitionId === 'eirwen'
    );

    for (const unit of this.units) {
      if (!unit.alive) continue;

      if (unit.atkBuffTimer > 0) {
        unit.atkBuffTimer = Math.max(0, unit.atkBuffTimer - dtSec);
        if (unit.atkBuffTimer === 0) unit.atkBuffPct = 0;
      }

      if (unit.stunTimer > 0) {
        unit.stunTimer = Math.max(0, unit.stunTimer - dtSec);
        continue;
      }

      const energyPerSec = unit.team === 'ally' && hasEirwen ? 28 : 18;
      unit.energy = Math.min(unit.maxEnergy, unit.energy + energyPerSec * dtSec);

      if (
        unit.energy >= unit.maxEnergy &&
        (unit.team === 'enemy' || this.autoUltimate)
      ) {
        events.push(...this.castSkill(unit, unit.ultimateSkill, true));
        if (this.checkEndCondition()) return events;
        continue;
      }

      if (unit.activeSkill) {
        unit.activeSkillTimer -= dtSec;
        if (unit.activeSkillTimer <= 0) {
          unit.activeSkillTimer = unit.activeSkill.cooldownSec ?? 5.5;
          events.push(...this.castSkill(unit, unit.activeSkill, false));
          if (this.checkEndCondition()) return events;
          continue;
        }
      }

      unit.attackTimer -= dtSec;
      if (unit.attackTimer <= 0) {
        const interval = Math.max(0.72, 1.75 - (unit.spd - 90) * 0.011);
        unit.attackTimer = interval;
        events.push(...this.performBasicAttack(unit));
        if (this.checkEndCondition()) return events;
      }
    }

    return events;
  }

  private getOpponents(team: 'ally' | 'enemy'): CombatUnit[] {
    return this.units.filter((u) => u.team !== team && u.alive);
  }

  private getAllies(team: 'ally' | 'enemy'): CombatUnit[] {
    return this.units.filter((u) => u.team === team && u.alive);
  }

  private pickPrimaryTarget(actor: CombatUnit): CombatUnit | null {
    const opponents = this.getOpponents(actor.team);
    if (opponents.length === 0) return null;

    // Respect player's manual Focus Target for allies!
    if (actor.team === 'ally' && this.focusedEnemyUid) {
      const marked = opponents.find((o) => o.uid === this.focusedEnemyUid);
      if (marked) return marked;
    }

    if (actor.definitionId === 'nyxen') {
      const backline = opponents.filter((o) => o.slotIndex >= 2);
      if (backline.length > 0) {
        backline.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
        return backline[0];
      }
    }

    const frontline = opponents.filter((o) => o.slotIndex < 2);
    if (frontline.length > 0) {
      frontline.sort((a, b) => a.slotIndex - b.slotIndex);
      return frontline[0];
    }

    opponents.sort((a, b) => a.slotIndex - b.slotIndex);
    return opponents[0];
  }

  private computeDamage(
    attacker: CombatUnit,
    defender: CombatUnit,
    multiplier: number,
    damageType: 'physical' | 'magic' | 'true' = 'physical'
  ): { damage: number; isCrit: boolean } {
    const effectiveAtk = attacker.atk * (1 + attacker.atkBuffPct);
    const lowHpBonus =
      attacker.definitionId === 'theryn'
        ? 1 + (1 - attacker.hp / attacker.maxHp) * 0.35
        : 1;

    const defFactor =
      damageType === 'true'
        ? 1
        : damageType === 'magic'
          ? 240 / (240 + defender.def * 0.85)
          : 220 / (220 + defender.def);

    const isCrit = this.rng() < attacker.critRate;
    const critMult = isCrit ? attacker.critDmg : 1;
    const variance = 0.94 + this.rng() * 0.12;

    const raw =
      effectiveAtk *
      multiplier *
      lowHpBonus *
      defFactor *
      critMult *
      variance *
      (1 - defender.damageReduction);

    return { damage: Math.max(12, Math.round(raw)), isCrit };
  }

  private applyDamage(
    attacker: CombatUnit,
    target: CombatUnit,
    amount: number,
    isCrit: boolean,
    events: CombatVisualEvent[],
    grantGuardianCharge = true
  ) {
    let remaining = amount;
    let shieldAbsorbed = 0;

    if (target.shield > 0) {
      shieldAbsorbed = Math.min(target.shield, remaining);
      target.shield -= shieldAbsorbed;
      remaining -= shieldAbsorbed;
    }

    target.hp = Math.max(0, target.hp - remaining);
    attacker.damageDealt += amount;

    if (grantGuardianCharge && attacker.team === 'ally') {
      this.guardianCharge = Math.min(100, this.guardianCharge + (isCrit ? 4.5 : 2.5));
    }

    const energyFromHit = Math.min(180, Math.round((remaining / target.maxHp) * 320));
    target.energy = Math.min(target.maxEnergy, target.energy + energyFromHit);

    events.push({
      type: 'damage',
      targetUid: target.uid,
      amount,
      isCrit,
      shieldAbsorbed,
    });

    if (target.hp <= 0 && target.alive) {
      target.alive = false;
      target.shield = 0;
      attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + 180);
      if (this.focusedEnemyUid === target.uid) this.focusedEnemyUid = null;
      events.push({ type: 'death', targetUid: target.uid });
    }
  }

  private performBasicAttack(actor: CombatUnit): CombatVisualEvent[] {
    const events: CombatVisualEvent[] = [];
    const target = this.pickPrimaryTarget(actor);
    if (!target) return events;

    const dmgType =
      actor.definitionId === 'vaelor' ||
      actor.definitionId === 'orlune' ||
      actor.definitionId === 'eirwen' ||
      actor.definitionId === 'maelis' ||
      actor.definitionId === 'void_acolyte'
        ? 'magic'
        : 'physical';

    const { damage, isCrit } = this.computeDamage(actor, target, 1.0, dmgType);
    const energyGain = actor.definitionId === 'vaelor' ? 185 : 155;
    actor.energy = Math.min(actor.maxEnergy, actor.energy + energyGain + (isCrit ? 35 : 0));

    events.push({
      type: 'basic_attack',
      actorUid: actor.uid,
      targetUid: target.uid,
      damage,
      isCrit,
      color: actor.accentColor,
      isRanged: actor.range === 'ranged',
    });

    this.applyDamage(actor, target, damage, isCrit, events);
    return events;
  }

  private resolveSkillTargets(actor: CombatUnit, skill: SkillDefinition): CombatUnit[] {
    const opponents = this.getOpponents(actor.team);
    const allies = this.getAllies(actor.team);

    switch (skill.targetType) {
      case 'self':
        return [actor];
      case 'all_allies':
        return allies;
      case 'lowest_ally': {
        const sorted = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
        return sorted.length > 0 ? [sorted[0]] : [];
      }
      case 'all_enemies':
        return opponents;
      case 'frontline_enemies': {
        const front = opponents.filter((o) => o.slotIndex < 2);
        return front.length > 0 ? front : opponents.slice(0, 2);
      }
      case 'backline_enemy': {
        if (actor.team === 'ally' && this.focusedEnemyUid) {
          const marked = opponents.find((o) => o.uid === this.focusedEnemyUid);
          if (marked) return [marked];
        }
        const back = opponents.filter((o) => o.slotIndex >= 2);
        const pool = back.length > 0 ? back : opponents;
        pool.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
        return pool.length > 0 ? [pool[0]] : [];
      }
      case 'single_enemy':
      default: {
        const t = this.pickPrimaryTarget(actor);
        return t ? [t] : [];
      }
    }
  }

  private castSkill(
    actor: CombatUnit,
    skill: SkillDefinition,
    isUltimate: boolean
  ): CombatVisualEvent[] {
    const events: CombatVisualEvent[] = [];
    const targets = this.resolveSkillTargets(actor, skill);
    if (targets.length === 0) return events;

    if (isUltimate) {
      actor.energy = 0;
      if (actor.team === 'ally') {
        this.guardianCharge = Math.min(100, this.guardianCharge + 10);
      }
    } else {
      actor.energy = Math.min(actor.maxEnergy, actor.energy + 125);
    }

    events.push({
      type: 'skill_cast',
      actorUid: actor.uid,
      skill,
      targetUids: targets.map((t) => t.uid),
      isUltimate,
    });

    const allies = this.getAllies(actor.team);

    if (skill.multiplier) {
      for (const target of targets) {
        if (target.team === actor.team) continue;
        const { damage, isCrit } = this.computeDamage(
          actor,
          target,
          skill.multiplier,
          skill.damageType ?? 'physical'
        );
        this.applyDamage(actor, target, damage, isCrit, events);
        if (skill.stunDuration && target.alive) {
          target.stunTimer = Math.max(target.stunTimer, skill.stunDuration);
          events.push({
            type: 'stun',
            targetUid: target.uid,
            duration: skill.stunDuration,
          });
        }
      }
    }

    if (skill.healMultiplier) {
      const healTargets =
        skill.targetType === 'lowest_ally' || skill.targetType === 'all_allies'
          ? targets
          : allies;
      for (const ally of healTargets) {
        if (!ally.alive) continue;
        const healAmt = Math.round(
          actor.atk * skill.healMultiplier * (1 + actor.healBonus)
        );
        const before = ally.hp;
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        actor.healingDone += ally.hp - before;
        events.push({ type: 'heal', targetUid: ally.uid, amount: healAmt });
      }
    }

    if (skill.shieldMultiplier) {
      const shieldTargets =
        skill.targetType === 'lowest_ally' ? targets : allies;
      for (const ally of shieldTargets) {
        if (!ally.alive) continue;
        const shieldAmt = Math.round(actor.atk * skill.shieldMultiplier);
        ally.shield = Math.max(ally.shield, shieldAmt);
        events.push({ type: 'shield', targetUid: ally.uid, amount: shieldAmt });
      }
    }

    if (skill.energyGrant) {
      const energyTargets =
        skill.targetType === 'lowest_ally' ? targets : allies;
      for (const ally of energyTargets) {
        if (!ally.alive || ally.uid === actor.uid) continue;
        ally.energy = Math.min(ally.maxEnergy, ally.energy + skill.energyGrant);
      }
    }

    if (skill.atkBuffPct) {
      const buffTargets =
        skill.targetType === 'all_allies' ? allies : [actor];
      for (const ally of buffTargets) {
        ally.atkBuffPct = Math.max(ally.atkBuffPct, skill.atkBuffPct);
        ally.atkBuffTimer = 8;
      }
    }

    return events;
  }

  private checkEndCondition(): boolean {
    const alliesAlive = this.units.some((u) => u.team === 'ally' && u.alive);
    const enemiesAlive = this.units.some((u) => u.team === 'enemy' && u.alive);

    if (!enemiesAlive) {
      this.finished = true;
      this.victory = true;
      return true;
    }
    if (!alliesAlive) {
      this.finished = true;
      this.victory = false;
      return true;
    }
    return false;
  }

  getSnapshots(): {
    allies: BattleUnitSnapshot[];
    enemies: BattleUnitSnapshot[];
  } {
    const mapUnit = (u: CombatUnit): BattleUnitSnapshot => ({
      uid: u.uid,
      definitionId: u.definitionId,
      name: u.name,
      team: u.team,
      slotIndex: u.slotIndex,
      portrait: u.portrait,
      accentColor: u.accentColor,
      hp: Math.ceil(u.hp),
      maxHp: u.maxHp,
      shield: Math.ceil(u.shield),
      energy: Math.floor(u.energy),
      maxEnergy: u.maxEnergy,
      alive: u.alive,
      stunned: u.stunTimer > 0,
      ultReady: u.alive && u.energy >= u.maxEnergy && u.stunTimer <= 0,
      ultName: u.ultimateSkill.name,
      damageDealt: u.damageDealt,
      healingDone: u.healingDone,
    });

    return {
      allies: this.units.filter((u) => u.team === 'ally').map(mapUnit),
      enemies: this.units.filter((u) => u.team === 'enemy').map(mapUnit),
    };
  }

  getSummary(): BattleSummary {
    const snaps = this.getSnapshots();
    return {
      stageId: this.stageId,
      victory: this.victory,
      durationSec: Math.round(this.elapsedSec),
      allySnapshots: snaps.allies,
      enemySnapshots: snaps.enemies,
      rewards: null,
      isFirstClear: false,
    };
  }
}
