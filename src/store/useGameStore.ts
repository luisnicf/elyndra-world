import { create } from 'zustand';
import { ALL_STAGES, STAGE_MAP } from '@/data/stages/campaign';
import { EQUIPMENT_MAP } from '@/data/equipment/equipment';
import { QUESTS, SHOP_OFFERS } from '@/data/quests/quests';
import {
  calculateAfkRewards,
  calculateQuickClaimReward,
} from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import {
  clearSaveStorage,
  loadSaveFromStorage,
  saveToStorage,
} from '@/services/SaveService';
import {
  executeSummonPulls,
  SUMMON_RATES,
  type SummonPullResult,
} from '@/services/SummonService';
import type {
  AfkPendingReward,
  BattleSummary,
  EquipmentInstance,
  EquipmentSlot,
  GameSettings,
  SaveDataV1,
  ScreenId,
  StageReward,
} from '@/types/game';
import {
  getAscensionCost,
  getEnhanceCost,
  getLevelUpCost,
} from '@/utils/stats';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'gold' | 'emerald' | 'crimson' | 'astral';
}

interface GameStoreState {
  save: SaveDataV1;
  screen: ScreenId;
  previousScreen: ScreenId;
  selectedHeroId: string;
  selectedStageId: string;
  activeBattleStageId: string;
  afkModalOpen: boolean;
  questsModalOpen: boolean;
  shopModalOpen: boolean;
  lastBattleSummary: BattleSummary | null;
  toast: ToastMessage | null;

  // Navigation
  navigate: (screen: ScreenId) => void;
  setPlayerName: (name: string) => void;
  openHeroDetail: (heroId: string) => void;
  selectStage: (stageId: string) => void;
  openPreBattle: (stageId?: string) => void;
  startBattle: (stageId: string) => void;
  setAfkModalOpen: (open: boolean) => void;
  setQuestsModalOpen: (open: boolean) => void;
  setShopModalOpen: (open: boolean) => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;

  // Hero progression
  levelUpHero: (heroId: string) => boolean;
  ascendHero: (heroId: string) => boolean;
  upgradeHeroSkill: (heroId: string) => boolean;

  // Formation
  setFormationSlot: (slotIndex: number, heroId: string | null) => void;
  autoFillFormation: () => void;

  // Equipment & Inventory
  equipItem: (heroId: string, instanceId: string) => void;
  unequipItem: (heroId: string, slot: EquipmentSlot) => void;
  enhanceItem: (instanceId: string) => boolean;

  // AFK
  getPendingAfk: () => AfkPendingReward;
  claimAfkRewards: () => AfkPendingReward | null;
  quickClaimAfk: () => boolean;

  // Quests, Shop & Wilds Bounties
  claimQuest: (questId: string) => boolean;
  buyShopOffer: (offerId: string) => boolean;
  claimDailyBounty: () => boolean;

  // Campaign & Battle completion
  completeBattle: (summary: BattleSummary) => StageReward | null;

  // Summon
  performSummon: (count: 1 | 10) => SummonPullResult[] | null;

  // Settings & Persistence
  updateSettings: (partial: Partial<GameSettings>) => void;
  resetAccount: () => void;
}

const initialSave = loadSaveFromStorage();
AudioService.setEnabled(initialSave.settings.sfxEnabled);

function persist(save: SaveDataV1): SaveDataV1 {
  const updated = { ...save, updatedAt: Date.now() };
  saveToStorage(updated);
  return updated;
}

function getNextStageId(completedId: string): string {
  const idx = ALL_STAGES.findIndex((s) => s.id === completedId);
  if (idx >= 0 && idx + 1 < ALL_STAGES.length) {
    return ALL_STAGES[idx + 1].id;
  }
  return completedId;
}

function resolveInitialScreen(): ScreenId {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (hash === '#showcase' || params.get('mode') === 'showcase') {
      return 'showcase';
    }
  }
  return 'title';
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  save: initialSave,
  screen: resolveInitialScreen(),
  previousScreen: 'campaign',
  selectedHeroId: 'auren',
  selectedStageId: initialSave.campaign.highestStageId || '1-1',
  activeBattleStageId: initialSave.campaign.highestStageId || '1-1',
  afkModalOpen: false,
  questsModalOpen: false,
  shopModalOpen: false,
  lastBattleSummary: null,
  toast: null,

  navigate: (screen) => {
    AudioService.playClick();
    set((state) => ({
      previousScreen: state.screen === screen ? state.previousScreen : state.screen,
      screen,
    }));
  },

  setPlayerName: (name) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    set((state) => ({
      save: persist({ ...state.save, playerName: cleaned }),
    }));
  },

  openHeroDetail: (heroId) => {
    AudioService.playClick();
    set((state) => ({
      previousScreen: state.screen,
      selectedHeroId: heroId,
      screen: 'hero_detail',
    }));
  },

  selectStage: (stageId) => {
    AudioService.playClick();
    set({ selectedStageId: stageId });
  },

  openPreBattle: (stageId) => {
    AudioService.playClick();
    const targetStage = stageId ?? get().save.campaign.highestStageId ?? '1-1';
    set((state) => ({
      previousScreen: state.screen,
      selectedStageId: targetStage,
      screen: 'formation',
    }));
  },

  startBattle: (stageId) => {
    const activeTeam = get().save.formation.filter(Boolean);
    if (activeTeam.length === 0) {
      get().showToast('Escale ao menos 1 herói na formação antes de combater!', 'crimson');
      return;
    }
    AudioService.playClick();
    set({
      selectedStageId: stageId,
      activeBattleStageId: stageId,
      lastBattleSummary: null,
      screen: 'battle',
    });
  },

  setAfkModalOpen: (open) => {
    if (open) AudioService.playClick();
    set({ afkModalOpen: open });
  },

  setQuestsModalOpen: (open) => {
    if (open) AudioService.playClick();
    set({ questsModalOpen: open });
  },

  setShopModalOpen: (open) => {
    if (open) AudioService.playClick();
    set({ shopModalOpen: open });
  },

  showToast: (text, tone = 'gold') => {
    const id = `${Date.now()}_${Math.random()}`;
    set({ toast: { id, text, tone } });
    setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 2800);
  },

  levelUpHero: (heroId) => {
    const { save, showToast } = get();
    const hero = save.heroes[heroId];
    if (!hero || !hero.unlocked) return false;
    if (hero.level >= 100) {
      showToast('Nível máximo atingido!', 'gold');
      return false;
    }

    const cost = getLevelUpCost(hero.level);
    if (
      save.resources.gold < cost.gold ||
      save.resources.heroExp < cost.heroExp ||
      save.resources.soulEssence < cost.soulEssence
    ) {
      showToast('Recursos insuficientes para subir de nível.', 'crimson');
      return false;
    }

    const nextSave = persist({
      ...save,
      levelUpsCount: save.levelUpsCount + 1,
      resources: {
        ...save.resources,
        gold: save.resources.gold - cost.gold,
        heroExp: save.resources.heroExp - cost.heroExp,
        soulEssence: save.resources.soulEssence - cost.soulEssence,
      },
      heroes: {
        ...save.heroes,
        [heroId]: {
          ...hero,
          level: hero.level + 1,
        },
      },
    });

    AudioService.playReward();
    set({ save: nextSave });
    return true;
  },

  ascendHero: (heroId) => {
    const { save, showToast } = get();
    const hero = save.heroes[heroId];
    if (!hero || !hero.unlocked || hero.stars >= 5) return false;

    const cost = getAscensionCost(hero.stars);
    if (
      hero.shards < cost.shards ||
      save.resources.soulEssence < cost.soulEssence ||
      save.resources.gold < cost.gold
    ) {
      showToast('Fragmentos ou Essência insuficientes para Ascensão.', 'crimson');
      return false;
    }

    const nextSave = persist({
      ...save,
      resources: {
        ...save.resources,
        gold: save.resources.gold - cost.gold,
        soulEssence: save.resources.soulEssence - cost.soulEssence,
      },
      heroes: {
        ...save.heroes,
        [heroId]: {
          ...hero,
          stars: hero.stars + 1,
          shards: hero.shards - cost.shards,
        },
      },
    });

    AudioService.playVictory();
    showToast('Ascensão concluída! Poder ampliado.', 'gold');
    set({ save: nextSave });
    return true;
  },

  upgradeHeroSkill: (heroId) => {
    const { save, showToast } = get();
    const hero = save.heroes[heroId];
    if (!hero || !hero.unlocked || hero.skillLevel >= 10) return false;

    const goldCost = 600 * hero.skillLevel;
    const essenceCost = 60 * hero.skillLevel;
    if (save.resources.gold < goldCost || save.resources.soulEssence < essenceCost) {
      showToast('Ouro ou Essência insuficientes para aprimorar habilidades.', 'crimson');
      return false;
    }

    const nextSave = persist({
      ...save,
      resources: {
        ...save.resources,
        gold: save.resources.gold - goldCost,
        soulEssence: save.resources.soulEssence - essenceCost,
      },
      heroes: {
        ...save.heroes,
        [heroId]: {
          ...hero,
          skillLevel: hero.skillLevel + 1,
        },
      },
    });

    AudioService.playReward();
    showToast(`Habilidades elevadas para Nv. ${hero.skillLevel + 1}!`, 'astral');
    set({ save: nextSave });
    return true;
  },

  setFormationSlot: (slotIndex, heroId) => {
    if (slotIndex < 0 || slotIndex > 4) return;
    const { save } = get();
    const nextFormation = [...save.formation];

    if (heroId) {
      const existingIdx = nextFormation.indexOf(heroId);
      if (existingIdx !== -1 && existingIdx !== slotIndex) {
        nextFormation[existingIdx] = nextFormation[slotIndex];
      }
    }
    nextFormation[slotIndex] = heroId;

    AudioService.playClick();
    set({ save: persist({ ...save, formation: nextFormation }) });
  },

  autoFillFormation: () => {
    const { save } = get();
    const unlocked = Object.values(save.heroes)
      .filter((h) => h.unlocked)
      .sort((a, b) => b.level * 10 + b.stars * 25 - (a.level * 10 + a.stars * 25));

    const frontPreferred = ['auren', 'theryn'];
    const ordered: string[] = [];

    for (const id of frontPreferred) {
      if (unlocked.some((h) => h.heroId === id) && ordered.length < 2) {
        ordered.push(id);
      }
    }
    for (const h of unlocked) {
      if (!ordered.includes(h.heroId) && ordered.length < 5) {
        ordered.push(h.heroId);
      }
    }

    const nextFormation: (string | null)[] = [null, null, null, null, null];
    ordered.forEach((id, idx) => {
      nextFormation[idx] = id;
    });

    AudioService.playReward();
    set({ save: persist({ ...save, formation: nextFormation }) });
  },

  equipItem: (heroId, instanceId) => {
    const { save, showToast } = get();
    const hero = save.heroes[heroId];
    const item = save.equipmentInventory.find((i) => i.instanceId === instanceId);
    if (!hero || !item) return;

    const tpl = EQUIPMENT_MAP[item.templateId];
    if (!tpl) return;

    const nextHeroes = { ...save.heroes };
    const nextInventory = save.equipmentInventory.map((eq) => ({ ...eq }));

    if (item.equippedByHeroId && nextHeroes[item.equippedByHeroId]) {
      const prevOwner = nextHeroes[item.equippedByHeroId];
      nextHeroes[item.equippedByHeroId] = {
        ...prevOwner,
        equipment: {
          ...prevOwner.equipment,
          [tpl.slot]: null,
        },
      };
    }

    const prevSlotItemId = hero.equipment[tpl.slot];
    if (prevSlotItemId) {
      const prevItem = nextInventory.find((i) => i.instanceId === prevSlotItemId);
      if (prevItem) prevItem.equippedByHeroId = null;
    }

    const targetItem = nextInventory.find((i) => i.instanceId === instanceId);
    if (targetItem) targetItem.equippedByHeroId = heroId;

    nextHeroes[heroId] = {
      ...nextHeroes[heroId],
      equipment: {
        ...nextHeroes[heroId].equipment,
        [tpl.slot]: instanceId,
      },
    };

    AudioService.playClick();
    showToast(`${tpl.name} equipado!`, 'emerald');
    set({
      save: persist({
        ...save,
        heroes: nextHeroes,
        equipmentInventory: nextInventory,
      }),
    });
  },

  unequipItem: (heroId, slot) => {
    const { save } = get();
    const hero = save.heroes[heroId];
    if (!hero) return;
    const itemId = hero.equipment[slot];
    if (!itemId) return;

    const nextInventory = save.equipmentInventory.map((eq) =>
      eq.instanceId === itemId ? { ...eq, equippedByHeroId: null } : eq
    );

    AudioService.playClick();
    set({
      save: persist({
        ...save,
        heroes: {
          ...save.heroes,
          [heroId]: {
            ...hero,
            equipment: {
              ...hero.equipment,
              [slot]: null,
            },
          },
        },
        equipmentInventory: nextInventory,
      }),
    });
  },

  enhanceItem: (instanceId) => {
    const { save, showToast } = get();
    const item = save.equipmentInventory.find((i) => i.instanceId === instanceId);
    if (!item || item.enhanceLevel >= 15) return false;

    const { gold } = getEnhanceCost(item.enhanceLevel);
    if (save.resources.gold < gold) {
      showToast('Ouro insuficiente para aprimorar o equipamento.', 'crimson');
      return false;
    }

    const nextInventory = save.equipmentInventory.map((eq) =>
      eq.instanceId === instanceId
        ? { ...eq, enhanceLevel: eq.enhanceLevel + 1 }
        : eq
    );

    AudioService.playReward();
    showToast(`Equipamento aprimorado para +${item.enhanceLevel + 1}!`, 'gold');
    set({
      save: persist({
        ...save,
        resources: { ...save.resources, gold: save.resources.gold - gold },
        equipmentInventory: nextInventory,
      }),
    });
    return true;
  },

  getPendingAfk: () => {
    const { save } = get();
    return calculateAfkRewards(save.afk, save.campaign.completedStages.length);
  },

  claimAfkRewards: () => {
    const { save, showToast } = get();
    const pending = calculateAfkRewards(save.afk, save.campaign.completedStages.length);
    if (pending.gold === 0 && pending.heroExp === 0 && pending.soulEssence === 0) {
      showToast('Aguarde alguns minutos para acumular recompensas AFK.', 'astral');
      return null;
    }

    const nextInventory = [...save.equipmentInventory];
    if (pending.bonusEquipmentTemplateId && EQUIPMENT_MAP[pending.bonusEquipmentTemplateId]) {
      nextInventory.push({
        instanceId: `eq_afk_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        templateId: pending.bonusEquipmentTemplateId,
        enhanceLevel: 0,
        equippedByHeroId: null,
      });
    }

    const nextSave = persist({
      ...save,
      afkClaimsCount: save.afkClaimsCount + 1,
      resources: {
        ...save.resources,
        gold: save.resources.gold + pending.gold,
        heroExp: save.resources.heroExp + pending.heroExp,
        soulEssence: save.resources.soulEssence + pending.soulEssence,
      },
      equipmentInventory: nextInventory,
      afk: {
        ...save.afk,
        lastClaimAt: Date.now(),
      },
    });

    AudioService.playReward();
    showToast('Recompensas AFK coletadas!', 'gold');
    set({ save: nextSave });
    return pending;
  },

  quickClaimAfk: () => {
    const { save, showToast } = get();
    const today = new Date().toISOString().slice(0, 10);
    const usedToday = save.afk.lastQuickClaimDate === today ? save.afk.quickClaimsToday : 0;

    if (usedToday >= 3) {
      showToast('Limite diário de Coleta Rápida atingido (3/3).', 'crimson');
      return false;
    }

    const costCrystals = usedToday === 0 ? 0 : 80;
    if (save.resources.astralCrystals < costCrystals) {
      showToast('Cristais Astrais insuficientes.', 'crimson');
      return false;
    }

    const reward = calculateQuickClaimReward(save.campaign.completedStages.length);
    const nextSave = persist({
      ...save,
      afkClaimsCount: save.afkClaimsCount + 1,
      resources: {
        ...save.resources,
        astralCrystals: save.resources.astralCrystals - costCrystals,
        gold: save.resources.gold + reward.gold,
        heroExp: save.resources.heroExp + reward.heroExp,
        soulEssence: save.resources.soulEssence + reward.soulEssence,
      },
      afk: {
        ...save.afk,
        quickClaimsToday: usedToday + 1,
        lastQuickClaimDate: today,
      },
    });

    AudioService.playReward();
    showToast('Recompensas Rápidas (2h) recebidas!', 'emerald');
    set({ save: nextSave });
    return true;
  },

  claimQuest: (questId) => {
    const { save, showToast } = get();
    const q = QUESTS.find((x) => x.id === questId);
    if (!q || save.claimedQuests.includes(questId)) return false;
    if (q.getProgress(save) < q.target) return false;

    const nextSave = persist({
      ...save,
      claimedQuests: [...save.claimedQuests, questId],
      resources: {
        ...save.resources,
        gold: save.resources.gold + (q.reward.gold ?? 0),
        heroExp: save.resources.heroExp + (q.reward.heroExp ?? 0),
        soulEssence: save.resources.soulEssence + (q.reward.soulEssence ?? 0),
        astralCrystals: save.resources.astralCrystals + (q.reward.astralCrystals ?? 0),
      },
    });

    AudioService.playVictory();
    showToast(`Missão "${q.title}" resgatada!`, 'gold');
    set({ save: nextSave });
    return true;
  },

  buyShopOffer: (offerId) => {
    const { save, showToast } = get();
    const offer = SHOP_OFFERS.find((o) => o.id === offerId);
    if (!offer) return false;
    if (save.resources.gold < offer.costGold) {
      showToast('Ouro insuficiente no Mercado Solar.', 'crimson');
      return false;
    }

    const nextInventory = [...save.equipmentInventory];
    if (offer.grant.equipmentTemplateId && EQUIPMENT_MAP[offer.grant.equipmentTemplateId]) {
      nextInventory.push({
        instanceId: `eq_shop_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        templateId: offer.grant.equipmentTemplateId,
        enhanceLevel: 0,
        equippedByHeroId: null,
      });
    }

    const nextSave = persist({
      ...save,
      resources: {
        ...save.resources,
        gold: save.resources.gold - offer.costGold,
        heroExp: save.resources.heroExp + (offer.grant.heroExp ?? 0),
        soulEssence: save.resources.soulEssence + (offer.grant.soulEssence ?? 0),
        astralCrystals: save.resources.astralCrystals + (offer.grant.astralCrystals ?? 0),
      },
      equipmentInventory: nextInventory,
    });

    AudioService.playReward();
    showToast(`Adquirido: ${offer.name}!`, 'emerald');
    set({ save: nextSave });
    return true;
  },

  claimDailyBounty: () => {
    const { save, showToast } = get();
    const today = new Date().toISOString().slice(0, 10);
    if (save.claimedBountiesDate === today) {
      showToast('Contratos de hoje já foram concluídos!', 'astral');
      return false;
    }

    const nextSave = persist({
      ...save,
      claimedBountiesDate: today,
      resources: {
        ...save.resources,
        gold: save.resources.gold + 2800,
        heroExp: save.resources.heroExp + 1600,
        soulEssence: save.resources.soulEssence + 180,
        astralCrystals: save.resources.astralCrystals + 250,
      },
    });

    AudioService.playVictory();
    showToast('Contratos do Quadro de Recompensas resgatados!', 'gold');
    set({ save: nextSave });
    return true;
  },

  completeBattle: (summary) => {
    const { save } = get();
    const stage = STAGE_MAP[summary.stageId];
    if (!summary.victory || !stage) {
      AudioService.playDefeat();
      set({ lastBattleSummary: summary });
      return null;
    }

    const alreadyCleared = save.campaign.completedStages.includes(stage.id);
    const reward = alreadyCleared ? stage.repeatReward : stage.firstClearReward;

    const completedStages = alreadyCleared
      ? save.campaign.completedStages
      : [...save.campaign.completedStages, stage.id];

    const highestStageId = alreadyCleared
      ? save.campaign.highestStageId
      : getNextStageId(stage.id);

    const nextInventory: EquipmentInstance[] = [...save.equipmentInventory];
    if (!alreadyCleared && reward.equipmentTemplateId && EQUIPMENT_MAP[reward.equipmentTemplateId]) {
      nextInventory.push({
        instanceId: `eq_stg_${stage.id}_${Date.now()}`,
        templateId: reward.equipmentTemplateId,
        enhanceLevel: 0,
        equippedByHeroId: null,
      });
    }

    const nextPlayerExp = save.playerExp + (alreadyCleared ? 40 : 120);
    const nextPlayerLevel = 1 + Math.floor(nextPlayerExp / 250);

    const nextSave = persist({
      ...save,
      playerExp: nextPlayerExp,
      playerLevel: nextPlayerLevel,
      resources: {
        ...save.resources,
        gold: save.resources.gold + reward.gold,
        heroExp: save.resources.heroExp + reward.heroExp,
        soulEssence: save.resources.soulEssence + reward.soulEssence,
        astralCrystals: save.resources.astralCrystals + (reward.astralCrystals ?? 0),
      },
      equipmentInventory: nextInventory,
      campaign: {
        completedStages,
        highestStageId,
      },
    });

    AudioService.playVictory();
    set({
      save: nextSave,
      selectedStageId: highestStageId,
      lastBattleSummary: {
        ...summary,
        rewards: reward,
        isFirstClear: !alreadyCleared,
      },
    });

    return reward;
  },

  performSummon: (count) => {
    const { save, showToast } = get();
    const cost = count === 10 ? SUMMON_RATES.costTen : SUMMON_RATES.costSingle;

    if (save.resources.astralCrystals < cost) {
      showToast('Cristais Astrais insuficientes para invocar.', 'crimson');
      return null;
    }

    const { results, nextPity } = executeSummonPulls(
      count,
      save.summon.pityCounter,
      save.heroes
    );

    const nextHeroes = { ...save.heroes };
    for (const r of results) {
      const existing = nextHeroes[r.heroId];
      if (!existing) continue;
      if (r.isNew) {
        nextHeroes[r.heroId] = { ...existing, unlocked: true, level: Math.max(1, existing.level) };
      } else {
        nextHeroes[r.heroId] = {
          ...existing,
          shards: existing.shards + r.shardsAwarded,
        };
      }
    }

    const newEntries = results.map((r) => r.entry);
    const hasLegendary = results.some((r) => r.rarity === 'legendary');

    const nextSave = persist({
      ...save,
      resources: {
        ...save.resources,
        astralCrystals: save.resources.astralCrystals - cost,
      },
      heroes: nextHeroes,
      summon: {
        totalPulls: save.summon.totalPulls + count,
        pityCounter: nextPity,
        history: [...newEntries, ...save.summon.history].slice(0, 60),
      },
    });

    AudioService.playSummonReveal(hasLegendary);
    set({ save: nextSave });
    return results;
  },

  updateSettings: (partial) => {
    const { save } = get();
    const nextSettings = { ...save.settings, ...partial };
    AudioService.setEnabled(nextSettings.sfxEnabled);
    set({ save: persist({ ...save, settings: nextSettings }) });
  },

  resetAccount: () => {
    const fresh = clearSaveStorage();
    AudioService.setEnabled(fresh.settings.sfxEnabled);
    set({
      save: fresh,
      screen: 'title',
      selectedHeroId: 'auren',
      selectedStageId: '1-1',
      activeBattleStageId: '1-1',
      lastBattleSummary: null,
      afkModalOpen: false,
      questsModalOpen: false,
      shopModalOpen: false,
    });
  },
}));
