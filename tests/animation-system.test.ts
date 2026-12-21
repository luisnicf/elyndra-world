import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AnimationStateMachine } from '@/game/animation/StateMachine';
import { ALL_EXPRESSIVE_STATES } from '@/game/animation/types';
import { characterRigRegistry } from '@/game/animation/CharacterRegistry';

const EXPECTED_HERO_IDS = [
  'auren',
  'nyxen',
  'theryn',
  'sylvara',
  'vaelor',
  'maelis',
  'orlune',
  'eirwen',
];

describe('Elyndra World — Full 8-Hero Living 2D Skeletal Animation System', () => {
  it('registers all 8 original heroes with unique motion profiles', () => {
    const registered = characterRigRegistry.listRegistered();
    expect(registered).toHaveLength(8);

    const ids = registered.map((r) => r.id);
    for (const heroId of EXPECTED_HERO_IDS) {
      expect(ids).toContain(heroId);
      const rig = characterRigRegistry.get(heroId)!;
      expect(rig.motionProfile).toBeDefined();
      expect(rig.motionProfile!.personalityNote.length).toBeGreaterThan(10);
    }
  });

  it('verifies all 72 physical skeletal bone PNG assets exist on disk (9 bones x 8 heroes)', () => {
    let totalBones = 0;
    for (const heroId of EXPECTED_HERO_IDS) {
      const rig = characterRigRegistry.get(heroId)!;
      expect(rig.bones).toHaveLength(9);
      for (const bone of rig.bones) {
        const absPath = path.resolve(process.cwd(), 'public', bone.texturePath);
        expect(fs.existsSync(absPath), `Missing rig texture: ${bone.texturePath}`).toBe(true);
        expect(fs.statSync(absPath).size).toBeGreaterThan(3000);
        totalBones += 1;
      }
    }
    expect(totalBones).toBe(72);
  });

  it('defines all 26 expressive animation states (basic, combat, special, expression) for every hero', () => {
    expect(ALL_EXPRESSIVE_STATES).toHaveLength(26);

    for (const heroId of EXPECTED_HERO_IDS) {
      const rig = characterRigRegistry.get(heroId)!;
      const categories = { basic: 0, combat: 0, special: 0, expression: 0 };

      for (const stateId of ALL_EXPRESSIVE_STATES) {
        const clip = rig.clips[stateId];
        expect(clip, `Missing clip ${stateId} on hero ${heroId}`).toBeDefined();
        expect(clip!.keyframes.length).toBeGreaterThanOrEqual(3);
        expect(clip!.keyframes[0].t).toBe(0);
        expect(clip!.keyframes[clip!.keyframes.length - 1].t).toBe(1);
        categories[clip!.category] += 1;
      }

      expect(categories).toEqual({ basic: 7, combat: 11, special: 4, expression: 4 });
    }
  });

  it('verifies distinct idle postures and combo/VFX execution across archetypes', () => {
    const auren = characterRigRegistry.get('auren')!;
    const nyxen = characterRigRegistry.get('nyxen')!;
    const vaelor = characterRigRegistry.get('vaelor')!;

    // Archetype motion profiles must differ genuinely
    expect(auren.motionProfile!.weight).toBeGreaterThan(nyxen.motionProfile!.weight);
    expect(vaelor.motionProfile!.floatAmp).toBeGreaterThan(0);
    expect(auren.motionProfile!.floatAmp).toBe(0);

    // StateMachine runs 3-hit combo + expressive states cleanly on every hero
    for (const heroId of EXPECTED_HERO_IDS) {
      const rig = characterRigRegistry.get(heroId)!;
      const sm = new AnimationStateMachine(rig, 'idle');
      sm.playSequence(['attack1', 'attack2', 'attack3']);
      const fired: string[] = [];
      for (let i = 0; i < 150; i++) {
        const res = sm.update(0.025);
        res.events.forEach((e) => fired.push(e.type));
      }
      expect(fired).toContain('slash_start');
      expect(fired).toContain('impact');
      expect(sm.getState()).toBe('idle');

      expect(sm.play('taunt', { force: true, restart: true })).toBe(true);
      expect(sm.getState()).toBe('taunt');
    }
  });

  it('verifies all 64 articulated elbow/knee limb segments and Nyxen hand-drawn spritesheet exist on disk', () => {
    const limbs = ['arm_front', 'arm_back', 'leg_front', 'leg_back'];
    let segCount = 0;
    for (const heroId of EXPECTED_HERO_IDS) {
      for (const limb of limbs) {
        for (const part of ['upper', 'lower']) {
          const p = path.resolve(process.cwd(), 'public', `assets/characters/${heroId}/rig/${limb}_${part}.png`);
          expect(fs.existsSync(p), `Missing articulated limb segment: ${p}`).toBe(true);
          segCount += 1;
        }
      }
    }
    expect(segCount).toBe(64);

    const nyxen = characterRigRegistry.get('nyxen')!;
    expect(nyxen.spriteSheet).toBeDefined();
    const sheetPath = path.resolve(process.cwd(), 'public', nyxen.spriteSheet!.texturePath);
    expect(fs.existsSync(sheetPath), 'Missing Nyxen frame-by-frame spritesheet').toBe(true);
    expect(fs.statSync(sheetPath).size).toBeGreaterThan(100000);
  });

  it('verifies Elyndra World rebranding, Portuguese tagline, Android launcher name, and transparent emblem', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('<title>Elyndra World — Toda alma tem uma história.</title>');

    const stringsXml = fs.readFileSync(
      path.resolve(process.cwd(), 'android/app/src/main/res/values/strings.xml'),
      'utf8'
    );
    expect(stringsXml).toContain('<string name="app_name">Elyndra World</string>');
    expect(stringsXml).toContain('<string name="package_name">com.elyndraworld.rpg</string>');

    const emblemPath = path.resolve(
      process.cwd(),
      'public/assets/ui/brand/elyndra_emblem_transparent.png'
    );
    expect(fs.existsSync(emblemPath)).toBe(true);
  });

  it('verifies CampaignScreen uses CampaignPatrolStage (not static h.assets.combat) and real asset preloader', () => {
    const campaignSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/screens/CampaignScreen.tsx'),
      'utf8'
    );
    expect(campaignSrc).toContain('CampaignPatrolStage');
    expect(campaignSrc).not.toContain('h.assets.combat');

    const titleSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/screens/TitleScreen.tsx'),
      'utf8'
    );
    expect(titleSrc).toContain('preloadRealmAssets');
    expect(titleSrc).not.toContain('OrnamentalCorners');
    expect(titleSrc).not.toContain('Bem-vindo de volta');
    expect(titleSrc).not.toContain('ANIMATION SHOWCASE');

    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/app/App.tsx'), 'utf8');
    expect(appSrc).toContain("case 'showcase':");

    expect(
      fs.existsSync(path.resolve(process.cwd(), 'public/assets/ui/brand/elyndra_logo_transparent.png'))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.resolve(process.cwd(), 'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png')
      )
    ).toBe(true);
  });
});
