import type { CharacterArchetype, CharacterRigConfig } from './types';
import { AUREN_RIG_CONFIG } from './rigs/aurenRig';
import { NYXEN_RIG_CONFIG } from './rigs/nyxenRig';

export interface ArchetypeExpansionBlueprint {
  archetype: CharacterArchetype;
  label: string;
  plannedRoster: string[];
  rigStatus: 'pilot_ready' | 'planned';
}

/**
 * Centralized Character Rig Registry (Phase 8 Expansion Architecture).
 *
 * Pilot character Auren is registered and active. Additional heroes, enemies,
 * bosses, creatures, and NPCs plug directly into this registry by providing a
 * CharacterRigConfig without modifying the StateMachine, SkeletalRig, VFX, or
 * Showcase/Combat scene code.
 */
class CharacterRigRegistry {
  private readonly rigs = new Map<string, CharacterRigConfig>();

  constructor() {
    this.register(AUREN_RIG_CONFIG);
    this.register(NYXEN_RIG_CONFIG);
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
      {
        archetype: 'guardian',
        label: 'Guardião / Tanque',
        plannedRoster: ['Auren (Piloto Validado)'],
        rigStatus: 'pilot_ready',
      },
      {
        archetype: 'warrior',
        label: 'Guerreiro',
        plannedRoster: ['Theryn'],
        rigStatus: 'planned',
      },
      {
        archetype: 'mage',
        label: 'Arcanista / Mago',
        plannedRoster: ['Vaelor', 'Orlune'],
        rigStatus: 'planned',
      },
      {
        archetype: 'ranger',
        label: 'Patrulheiro / Arqueiro',
        plannedRoster: ['Sylvara'],
        rigStatus: 'planned',
      },
      {
        archetype: 'rogue',
        label: 'Assassino / Ladino',
        plannedRoster: ['Nyxen (Piloto Validado)'],
        rigStatus: 'pilot_ready',
      },
      {
        archetype: 'healer',
        label: 'Curandeiro / Oráculo',
        plannedRoster: ['Maelis', 'Eirwen'],
        rigStatus: 'planned',
      },
      {
        archetype: 'creature',
        label: 'Criaturas',
        plannedRoster: ['Espíritos Astrais', 'Feras da Clareira'],
        rigStatus: 'planned',
      },
      {
        archetype: 'enemy',
        label: 'Inimigos',
        plannedRoster: ['Acólito do Vazio', 'Espreitador de Espinhos', 'Sentinela de Musgo'],
        rigStatus: 'planned',
      },
      {
        archetype: 'boss',
        label: 'Chefes',
        plannedRoster: ['Cavaleiro do Eclipse'],
        rigStatus: 'planned',
      },
      {
        archetype: 'npc',
        label: 'NPCs da Cidadela',
        plannedRoster: ['Mercadores', 'Oráculos do Templo'],
        rigStatus: 'planned',
      },
    ];
  }
}

export const characterRigRegistry = new CharacterRigRegistry();
