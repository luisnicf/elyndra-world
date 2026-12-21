import { characterRigRegistry } from '@/game/animation/CharacterRegistry';
import { assetUrl } from '@/utils/assets';

export interface PreloadProgressInfo {
  loaded: number;
  total: number;
  percent: number;
  label: string;
}

function loadImageUrl(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

/**
 * Real asset-driven preloader for entering Elyndra World.
 * Preloads the Campaign map, AFK chest, patrol monster, and the active formation's
 * 14-bone skeletal textures & spritesheets so the loading bar reflects real readiness.
 */
export async function preloadRealmAssets(
  formationHeroIds: (string | null)[],
  onProgress: (info: PreloadProgressInfo) => void
): Promise<void> {
  const urls = new Set<string>([
    assetUrl('assets/ui/redesign/backgrounds/campaign_bg.jpg'),
    assetUrl('assets/ui/redesign/backgrounds/citadel_bg.jpg'),
    assetUrl('assets/ui/redesign/backgrounds/lands_bg.jpg'),
    assetUrl('assets/ui/redesign/backgrounds/altar_bg.jpg'),
    assetUrl('assets/enemies/thorn_stalker.png'),
  ]);

  const activeIds = formationHeroIds.filter((id): id is string => Boolean(id)).slice(0, 5);
  for (const id of activeIds) {
    const rig = characterRigRegistry.get(id);
    if (!rig) continue;
    for (const bone of rig.bones) {
      urls.add(assetUrl(bone.texturePath));
      if (
        bone.id === 'arm_front' ||
        bone.id === 'arm_back' ||
        bone.id === 'leg_front' ||
        bone.id === 'leg_back'
      ) {
        const base = bone.texturePath.replace(/\.png$/i, '');
        urls.add(assetUrl(`${base}_upper.png`));
        urls.add(assetUrl(`${base}_lower.png`));
      }
    }
    if (rig.spriteSheet) {
      urls.add(assetUrl(rig.spriteSheet.texturePath));
    }
    if (rig.spriteSheets) {
      for (const sh of rig.spriteSheets) {
        urls.add(assetUrl(sh.texturePath));
      }
    }
  }

  const list = Array.from(urls);
  const total = Math.max(1, list.length);
  let loaded = 0;

  onProgress({
    loaded: 0,
    total,
    percent: 4,
    label: 'Despertando o Reino de Elyndra...',
  });

  await Promise.all(
    list.map((url) =>
      loadImageUrl(url).then(() => {
        loaded += 1;
        const pct = Math.min(100, Math.round((loaded / total) * 100));
        const label =
          pct < 38
            ? 'Carregando mapa e cenários...'
            : pct < 82
              ? 'Invocando heróis e animações...'
              : 'Abrindo os Portões de Avalon...';
        onProgress({ loaded, total, percent: pct, label });
      })
    )
  );
}
