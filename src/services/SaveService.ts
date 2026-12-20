import { HEROES } from '@/data/heroes/heroes';
import type { EquipmentInstance, HeroInstance, SaveDataV1 } from '@/types/game';

export const SAVE_STORAGE_KEY = 'elyndra_world_save_v1';

// Player starts with 5 balanced original heroes unlocked so they can immediately build teams & fight,
// while Vaelor, Orlune & Eirwen can be unlocked at the Altar das Almas with starter Astral Crystals!
const STARTER_UNLOCKED_IDS = new Set(['auren', 'theryn', 'maelis', 'sylvara', 'nyxen']);

export function createInitialSave(nowMs: number = Date.now()): SaveDataV1 {
  const heroes: Record<string, HeroInstance> = {};

  for (const h of HEROES) {
    const unlocked = STARTER_UNLOCKED_IDS.has(h.id);
    heroes[h.id] = {
      heroId: h.id,
      unlocked,
      level: unlocked ? 3 : 1,
      stars: 1,
      shards: unlocked ? 10 : 0,
      skillLevel: 1,
      equipment: {
        weapon: null,
        armor: null,
        accessory: null,
      },
    };
  }

  const starterEquipment: EquipmentInstance[] = [
    {
      instanceId: 'eq_init_1',
      templateId: 'eq_solar_blade',
      enhanceLevel: 1,
      equippedByHeroId: 'auren',
    },
    {
      instanceId: 'eq_init_2',
      templateId: 'eq_ironwood_mail',
      enhanceLevel: 1,
      equippedByHeroId: 'auren',
    },
    {
      instanceId: 'eq_init_3',
      templateId: 'eq_emerald_pendant',
      enhanceLevel: 0,
      equippedByHeroId: 'maelis',
    },
    {
      instanceId: 'eq_init_4',
      templateId: 'eq_sylvan_bow',
      enhanceLevel: 0,
      equippedByHeroId: null,
    },
  ];

  heroes.auren.equipment.weapon = 'eq_init_1';
  heroes.auren.equipment.armor = 'eq_init_2';
  heroes.maelis.equipment.accessory = 'eq_init_3';

  // Seed lastClaimAt 35 minutes in the past so new players see live AFK accumulation right away!
  const seededAfkTime = nowMs - 35 * 60_000;

  return {
    schemaVersion: 1,
    createdAt: nowMs,
    updatedAt: nowMs,
    playerName: 'Guardião de Elyndra',
    playerLevel: 1,
    playerExp: 0,
    resources: {
      gold: 4800,
      heroExp: 3200,
      soulEssence: 450,
      astralCrystals: 2600, // Enough for an immediate 10x Summon + 1x Summon!
      summonScrolls: 3,
    },
    heroes,
    formation: ['auren', 'theryn', 'maelis', 'sylvara', 'nyxen'],
    equipmentInventory: starterEquipment,
    materials: {
      sunForgeOre: 12,
      sylvanDew: 10,
      astralDust: 8,
    },
    campaign: {
      completedStages: [],
      highestStageId: '1-1',
    },
    towerFloor: 1,
    claimedQuests: [],
    claimedBountiesDate: '',
    afkClaimsCount: 0,
    levelUpsCount: 0,
    afk: {
      lastClaimAt: seededAfkTime,
      maxAccumulationMinutes: 720,
      quickClaimsToday: 0,
      lastQuickClaimDate: new Date(nowMs).toISOString().slice(0, 10),
    },
    summon: {
      totalPulls: 0,
      pityCounter: 0,
      history: [],
    },
    settings: {
      sfxEnabled: true,
      ambientEnabled: true,
      battleSpeed: 1,
      autoUltimate: true,
      language: 'pt-BR',
      highQualityParticles: true,
    },
  };
}

export function migrateSave(raw: unknown): SaveDataV1 {
  if (!raw || typeof raw !== 'object') {
    return createInitialSave();
  }

  const candidate = raw as Partial<SaveDataV1>;
  if (candidate.schemaVersion !== 1 || !candidate.heroes || !candidate.resources) {
    return createInitialSave();
  }

  const base = createInitialSave();
  // Ensure every hero from HEROES exists even if new heroes are added in updates
  const mergedHeroes: Record<string, HeroInstance> = { ...base.heroes };
  for (const [id, inst] of Object.entries(candidate.heroes)) {
    if (mergedHeroes[id]) {
      mergedHeroes[id] = {
        ...mergedHeroes[id],
        ...inst,
        equipment: {
          ...mergedHeroes[id].equipment,
          ...(inst.equipment ?? {}),
        },
      };
    }
  }

  return {
    ...base,
    ...candidate,
    resources: { ...base.resources, ...candidate.resources },
    heroes: mergedHeroes,
    formation:
      Array.isArray(candidate.formation) && candidate.formation.length === 5
        ? candidate.formation
        : base.formation,
    equipmentInventory: Array.isArray(candidate.equipmentInventory)
      ? candidate.equipmentInventory
      : base.equipmentInventory,
    materials: { ...base.materials, ...(candidate.materials ?? {}) },
    campaign: { ...base.campaign, ...(candidate.campaign ?? {}) },
    towerFloor: typeof candidate.towerFloor === 'number' ? candidate.towerFloor : 1,
    claimedQuests: Array.isArray(candidate.claimedQuests) ? candidate.claimedQuests : [],
    claimedBountiesDate:
      typeof candidate.claimedBountiesDate === 'string' ? candidate.claimedBountiesDate : '',
    afkClaimsCount: typeof candidate.afkClaimsCount === 'number' ? candidate.afkClaimsCount : 0,
    levelUpsCount: typeof candidate.levelUpsCount === 'number' ? candidate.levelUpsCount : 0,
    afk: { ...base.afk, ...(candidate.afk ?? {}) },
    summon: { ...base.summon, ...(candidate.summon ?? {}) },
    settings: { ...base.settings, ...(candidate.settings ?? {}) },
    schemaVersion: 1,
  };
}

export function loadSaveFromStorage(storage: Storage | undefined = globalThis.localStorage): SaveDataV1 {
  if (!storage) return createInitialSave();
  try {
    const raw = storage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialSave();
      saveToStorage(fresh, storage);
      return fresh;
    }
    return migrateSave(JSON.parse(raw));
  } catch {
    const fresh = createInitialSave();
    saveToStorage(fresh, storage);
    return fresh;
  }
}

export function saveToStorage(
  data: SaveDataV1,
  storage: Storage | undefined = globalThis.localStorage
): void {
  if (!storage) return;
  try {
    storage.setItem(
      SAVE_STORAGE_KEY,
      JSON.stringify({ ...data, updatedAt: Date.now() })
    );
  } catch {
    // Gracefully ignore storage quota errors
  }
}

export function clearSaveStorage(storage: Storage | undefined = globalThis.localStorage): SaveDataV1 {
  const fresh = createInitialSave();
  if (storage) {
    storage.removeItem(SAVE_STORAGE_KEY);
    saveToStorage(fresh, storage);
  }
  return fresh;
}
