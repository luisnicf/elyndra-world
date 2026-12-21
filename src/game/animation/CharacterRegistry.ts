import type { CharacterArchetype, CharacterRigConfig } from './types';
import { AUREN_RIG_CONFIG } from './rigs/aurenRig';
import { NYXEN_RIG_CONFIG } from './rigs/nyxenRig';
import {
  EIRWEN_RIG_CONFIG,
  MAELIS_RIG_CONFIG,
  ORLUNE_RIG_CONFIG,
  SYLVARA_RIG_CONFIG,
  THERYN_RIG_CONFIG,
  VAELOR_RIG_CONFIG,
} from './rigs/heroRigsBatch';

export interface ArchetypeExpansionBlueprint {
  archetype: CharacterArchetype;
  label: string;
  plannedRoster: string[];
  rigStatus: 'pilot_ready' | 'planned';
}

/**
 * Centralized Character Rig Registry — ALL 8 Original Heroes of ELYNDRA WORLD
 * are now registered with unique 9-bone articulated rigs, 26 expressive states,
 * and distinct archetype motion profiles.
 */
class CharacterRigRegistry {
  private readonly rigs = new Map<string, CharacterRigConfig>();

  constructor() {
    this.register(AUREN_RIG_CONFIG);
    this.register(NYXEN_RIG_CONFIG);
    this.register(THERYN_RIG_CONFIG);
    this.register(SYLVARA_RIG_CONFIG);
    this.register(VAELOR_RIG_CONFIG);
    this.register(MAELIS_RIG_CONFIG);
    this.register(ORLUNE_RIG_CONFIG);
    this.register(EIRWEN_RIG_CONFIG);
  }

  public register(config: CharacterRigConfig): void {
    this.rigs.set(config.id, config);
  }

  public get(id: string): CharacterRigConfig | undefined {
    return this.rigs.get(id);
  }

  public listRegistered(): CharacterRigConfig[] {
    return Array.from(this.rigs.values());
  }

  public getExpansionRoadmap(): ArchetypeExpansionBlueprint[] {
    return [
      { archetype: 'guardian', label: 'Guardião / Tanque', plannedRoster: ['Auren (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'rogue', label: 'Assassino / Ladino', plannedRoster: ['Nyxen (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'warrior', label: 'Guerreiro de Fogo', plannedRoster: ['Theryn (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'ranger', label: 'Patrulheira / Arqueira', plannedRoster: ['Sylvara (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'mage', label: 'Arcanista / Mago', plannedRoster: ['Vaelor (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'healer', label: 'Sacerdotisa / Cura', plannedRoster: ['Maelis (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'summoner', label: 'Invocador Celestial', plannedRoster: ['Orlune (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'oracle', label: 'Oráculo Astral', plannedRoster: ['Eirwen (26 estados)'], rigStatus: 'pilot_ready' },
      { archetype: 'enemy', label: 'Inimigos & Criaturas', plannedRoster: ['Acólito do Vazio', 'Espreitador', 'Sentinela'], rigStatus: 'planned' },
      { archetype: 'boss', label: 'Chefes', plannedRoster: ['Cavaleiro do Eclipse'], rigStatus: 'planned' },
    ];
  }
}

export const characterRigRegistry = new CharacterRigRegistry();
