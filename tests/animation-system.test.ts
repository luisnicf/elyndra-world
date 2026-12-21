import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AnimationStateMachine } from '@/game/animation/StateMachine';
import { ALL_ANIMATION_STATES, AUREN_RIG_CONFIG } from '@/game/animation/rigs/aurenRig';
import { NYXEN_RIG_CONFIG } from '@/game/animation/rigs/nyxenRig';
import { characterRigRegistry } from '@/game/animation/CharacterRegistry';

describe('Elyndra World — 2D Skeletal Animation System (Pilot: Auren)', () => {
  it('registers Auren and Nyxen pilot rigs and all 10 expansion archetypes', () => {
    expect(characterRigRegistry.get('auren')).toBeDefined();
    expect(characterRigRegistry.get('nyxen')).toBeDefined();
    const roadmap = characterRigRegistry.getExpansionRoadmap();
    expect(roadmap).toHaveLength(10);
    expect(roadmap.find((r) => r.archetype === 'guardian')?.rigStatus).toBe('pilot_ready');
    expect(roadmap.find((r) => r.archetype === 'rogue')?.rigStatus).toBe('pilot_ready');
  });

  it('defines all 18 animation clips and verifies all 9 PNG assets for Nyxen', () => {
    expect(NYXEN_RIG_CONFIG.bones).toHaveLength(9);
    for (const bone of NYXEN_RIG_CONFIG.bones) {
      const absPath = path.resolve(process.cwd(), 'public', bone.texturePath);
      expect(fs.existsSync(absPath), `Missing Nyxen rig texture: ${bone.texturePath}`).toBe(true);
      expect(fs.statSync(absPath).size).toBeGreaterThan(5000);
    }
    for (const id of ALL_ANIMATION_STATES) {
      const clip = NYXEN_RIG_CONFIG.clips[id];
      expect(clip, `Missing Nyxen clip for ${id}`).toBeDefined();
      expect(clip.keyframes.length).toBeGreaterThanOrEqual(3);
      expect(clip.keyframes[0].t).toBe(0);
      expect(clip.keyframes[clip.keyframes.length - 1].t).toBe(1);
    }

    const sm = new AnimationStateMachine(NYXEN_RIG_CONFIG, 'idle');
    sm.playSequence(['attack1', 'attack2', 'attack3']);
    const events: string[] = [];
    for (let i = 0; i < 120; i++) {
      const res = sm.update(0.025);
      res.events.forEach((e) => events.push(e.type));
    }
    expect(events).toContain('slash_start');
    expect(events).toContain('impact');
    expect(sm.getState()).toBe('idle');
  });

  it('defines all 18 required basic, combat, and special animation clips with valid keyframes', () => {
    expect(ALL_ANIMATION_STATES).toHaveLength(18);
    const categories = { basic: 0, combat: 0, special: 0 };

    for (const id of ALL_ANIMATION_STATES) {
      const clip = AUREN_RIG_CONFIG.clips[id];
      expect(clip, `Missing clip for ${id}`).toBeDefined();
      expect(clip.id).toBe(id);
      expect(clip.durationSec).toBeGreaterThan(0);
      expect(clip.keyframes.length).toBeGreaterThanOrEqual(3);
      expect(clip.keyframes[0].t).toBe(0);
      expect(clip.keyframes[clip.keyframes.length - 1].t).toBe(1);
      categories[clip.category] += 1;
    }

    expect(categories).toEqual({ basic: 6, combat: 9, special: 3 });
  });

  it('verifies all 9 physical skeletal bone PNG assets exist on disk', () => {
    expect(AUREN_RIG_CONFIG.bones).toHaveLength(9);
    for (const bone of AUREN_RIG_CONFIG.bones) {
      const absPath = path.resolve(process.cwd(), 'public', bone.texturePath);
      expect(fs.existsSync(absPath), `Missing rig texture: ${bone.texturePath}`).toBe(true);
      const stat = fs.statSync(absPath);
      expect(stat.size).toBeGreaterThan(5000);
    }
  });

  it('smoothly blends poses, fires combat VFX events, and returns to idle after one-shot clips', () => {
    const sm = new AnimationStateMachine(AUREN_RIG_CONFIG, 'idle');
    expect(sm.getState()).toBe('idle');

    sm.play('attack1', { force: true, restart: true });
    expect(sm.getState()).toBe('attack1');

    const firedEvents: string[] = [];
    for (let i = 0; i < 40; i++) {
      const { events } = sm.update(0.025);
      for (const e of events) firedEvents.push(e.type);
    }

    expect(firedEvents).toContain('slash_start');
    expect(firedEvents).toContain('impact');
    expect(firedEvents).toContain('slash_end');
    expect(sm.getState()).toBe('idle');
  });

  it('supports 3-hit combo chaining (attack1 -> attack2 -> attack3 -> idle)', () => {
    const sm = new AnimationStateMachine(AUREN_RIG_CONFIG, 'idle');
    sm.playSequence(['attack1', 'attack2', 'attack3']);
    const visited = new Set<string>([sm.getState()]);

    for (let i = 0; i < 140; i++) {
      sm.update(0.025);
      visited.add(sm.getState());
    }

    expect(visited.has('attack1')).toBe(true);
    expect(visited.has('attack2')).toBe(true);
    expect(visited.has('attack3')).toBe(true);
    expect(sm.getState()).toBe('idle');
  });

  it('honors state priority rules and force-loop showcase toggle', () => {
    const sm = new AnimationStateMachine(AUREN_RIG_CONFIG, 'idle');
    sm.play('ultimate', { force: true });
    // Lower priority walk should not interrupt active ultimate without force
    expect(sm.play('walk')).toBe(false);
    expect(sm.getState()).toBe('ultimate');

    // Force-loop keeps a one-shot clip repeating cleanly
    sm.setForceLoop(true);
    sm.play('attack1', { force: true, restart: true });
    for (let i = 0; i < 60; i++) {
      sm.update(0.025);
    }
    expect(sm.getState()).toBe('attack1');

    sm.resetToIdle();
    expect(sm.getState()).toBe('idle');
  });
});
