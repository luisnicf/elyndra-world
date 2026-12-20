import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780';
const PUBLIC_ASSETS = path.resolve('public/assets');

const ENV_SOURCES = {
  title: path.join(ARTIFACT_DIR, 'title_screen_1797789218107.jpg'),
  hub: path.join(ARTIFACT_DIR, 'sanctuary_hub_1797789216610.jpg'),
  emerald: path.join(ARTIFACT_DIR, 'emerald_glade_bg_1797789215851.jpg'),
  ruins: path.join(ARTIFACT_DIR, 'sunken_ruins_bg_1797789216611.jpg'),
  astral: path.join(ARTIFACT_DIR, 'astral_citadel_bg_1797789217794.jpg'),
};

const HERO_SOURCES = {
  auren: {
    src: path.join(ARTIFACT_DIR, 'auren_raw_full_body_1797789236346.jpg'),
    key: 'green',
    factionBg: ENV_SOURCES.astral,
    tint: { r: 216, g: 178, b: 102 },
    portraitTopPct: 0.05,
  },
  maelis: {
    src: path.join(ARTIFACT_DIR, 'maelis_raw_full_body_1797789238678.jpg'),
    key: 'magenta',
    factionBg: ENV_SOURCES.emerald,
    tint: { r: 46, g: 196, b: 146 },
    portraitTopPct: 0.08,
  },
  sylvara: {
    src: path.join(ARTIFACT_DIR, 'sylvara_raw_full_body_1797789236377.jpg'),
    key: 'magenta',
    factionBg: ENV_SOURCES.emerald,
    tint: { r: 58, g: 180, b: 120 },
    portraitTopPct: 0.14,
  },
  vaelor: {
    src: path.join(ARTIFACT_DIR, 'vaelor_raw_full_body_1797789327575.jpg'),
    key: 'green',
    factionBg: ENV_SOURCES.ruins,
    tint: { r: 139, g: 92, b: 246 },
    portraitTopPct: 0.04,
  },
  nyxen: {
    src: path.join(ARTIFACT_DIR, 'nyxen_fullbody_1797789273596.jpg'),
    key: 'green',
    factionBg: ENV_SOURCES.ruins,
    tint: { r: 124, g: 58, b: 237 },
    portraitTopPct: 0.06,
  },
  theryn: {
    src: path.join(ARTIFACT_DIR, 'theryn_vanguard_chroma_1797789275519.jpg'),
    key: 'green',
    factionBg: ENV_SOURCES.astral,
    tint: { r: 224, g: 96, b: 64 },
    portraitTopPct: 0.12,
  },
  orlune: {
    src: path.join(ARTIFACT_DIR, 'orlune_celestial_summoner_1797789271369.jpg'),
    key: 'green',
    factionBg: ENV_SOURCES.astral,
    tint: { r: 78, g: 168, b: 222 },
    portraitTopPct: 0.06,
  },
};

const ENEMY_BESPOKE = {
  thorn_stalker: {
    src: path.join(ARTIFACT_DIR, 'thorn_stalker_1797789290020.jpg'),
    key: 'magenta',
  },
};

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

/**
 * Chroma-key removal with border-seeded BFS + interior hole check + edge spill suppression.
 */
async function removeChromaBackground(inputPath, keyType) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const buf = Buffer.from(data);

  // Sample average key color from the 4 corners
  const corners = [
    0,
    (width - 1) * channels,
    (height - 1) * width * channels,
    ((height - 1) * width + (width - 1)) * channels,
  ];
  let kr = 0, kg = 0, kb = 0;
  for (const idx of corners) {
    kr += buf[idx];
    kg += buf[idx + 1];
    kb += buf[idx + 2];
  }
  kr /= 4;
  kg /= 4;
  kb /= 4;

  function keyScore(r, g, b) {
    const dr = r - kr;
    const dg = g - kg;
    const db = b - kb;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (keyType === 'green') {
      const greenDominance = g - Math.max(r, b);
      // Lower score = closer to chroma background
      if (greenDominance < 18) return 999;
      return dist - greenDominance * 0.45;
    } else {
      // magenta: high R and high B, low G
      const magentaDominance = Math.min(r, b) - g;
      if (magentaDominance < 22) return 999;
      return dist - magentaDominance * 0.45;
    }
  }

  const visited = new Uint8Array(width * height);
  const bgMask = new Uint8Array(width * height); // 255 = pure bg, 1..254 = soft edge, 0 = fg

  // BFS from all border pixels
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * channels;
    const score = keyScore(buf[idx], buf[idx + 1], buf[idx + 2]);
    if (score < 125) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    bgMask[p] = 255;
    const x = p % width;
    const y = (p - x) / width;

    const neighbors = [];
    if (x > 0) neighbors.push(p - 1);
    if (x < width - 1) neighbors.push(p + 1);
    if (y > 0) neighbors.push(p - width);
    if (y < height - 1) neighbors.push(p + width);

    for (const np of neighbors) {
      if (visited[np]) continue;
      const nidx = np * channels;
      const s = keyScore(buf[nidx], buf[nidx + 1], buf[nidx + 2]);
      if (s < 110) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Secondary pass for enclosed background holes (between limbs, cape, bowstring)
  for (let p = 0; p < width * height; p++) {
    if (bgMask[p] === 255) continue;
    const idx = p * channels;
    const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
    const s = keyScore(r, g, b);
    if (s < 32) {
      bgMask[p] = 255;
    }
  }

  // Apply alpha + soft feathering on 2px border + chroma despill
  const alphaArr = new Uint8Array(width * height);
  for (let p = 0; p < width * height; p++) {
    if (bgMask[p] === 255) {
      alphaArr[p] = 0;
    } else {
      alphaArr[p] = 255;
    }
  }

  // Feather & despill near-background pixels
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (alphaArr[p] === 0) continue;

      let bgNeighbors = 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
            if (bgMask[ny * width + nx] === 255) bgNeighbors++;
          }
        }
      }

      if (bgNeighbors > 0) {
        const idx = p * channels;
        const r = buf[idx], g = buf[idx + 1], b = buf[idx + 2];
        const s = keyScore(r, g, b);

        // Soft alpha ramp for anti-aliased edges
        if (s < 165) {
          const t = Math.max(0, Math.min(1, (s - 65) / 100));
          alphaArr[p] = Math.round(t * 255);
        }

        // Despill key color from boundary pixels
        if (keyType === 'green') {
          const maxRB = Math.max(r, b);
          if (g > maxRB) {
            buf[idx + 1] = Math.round(maxRB + (g - maxRB) * 0.15);
          }
        } else {
          // magenta despill: clamp R and B when both exceed G significantly
          const minRB = Math.min(r, b);
          if (minRB > g + 18) {
            const excess = minRB - g;
            buf[idx] = Math.max(0, Math.round(r - excess * 0.55));
            buf[idx + 2] = Math.max(0, Math.round(b - excess * 0.55));
          }
        }
      }
    }
  }

  for (let p = 0; p < width * height; p++) {
    buf[p * channels + 3] = alphaArr[p];
  }

  // Trim transparent edges with a small padding
  const rawImg = sharp(buf, { raw: { width, height, channels: 4 } });
  const trimmed = await rawImg
    .trim({ threshold: 12 })
    .extend({ top: 14, bottom: 14, left: 14, right: 14, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  return trimmed;
}

async function createBackdrop(envPath, width, height, tintRgb) {
  const darkOverlay = Buffer.from(
    `<svg width="${width}" height="${height}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgb(${tintRgb.r},${tintRgb.g},${tintRgb.b})" stop-opacity="0.22"/>
          <stop offset="55%" stop-color="#0b1020" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#070b14" stop-opacity="0.92"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
    </svg>`
  );

  return sharp(envPath)
    .resize(width, height, { fit: 'cover', position: 'center' })
    .blur(1.4)
    .modulate({ brightness: 0.72, saturation: 0.95 })
    .composite([{ input: darkOverlay, blend: 'over' }])
    .png()
    .toBuffer();
}

async function buildHeroAssetSet(heroId, cutoutPng, factionBgPath, tintRgb, portraitTopPct = 0.07) {
  const dir = path.join(PUBLIC_ASSETS, 'characters', heroId);
  fs.mkdirSync(dir, { recursive: true });

  // 1. full_body.png (HD transparent)
  const fullBodyPath = path.join(dir, 'full_body.png');
  await sharp(cutoutPng)
    .resize({ height: 820, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(fullBodyPath);

  // 2. combat.png (optimized transparent sprite for Phaser 3)
  const combatPath = path.join(dir, 'combat.png');
  await sharp(cutoutPng)
    .resize({ height: 420, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(combatPath);

  // 3. portrait.png (256x256 face-focused over painted faction backdrop)
  const meta = await sharp(cutoutPng).metadata();
  const cropW = Math.round(meta.width * 0.76);
  const cropH = Math.min(meta.height, Math.round(cropW * 1.0));
  const cropLeft = Math.max(0, Math.round((meta.width - cropW) / 2));
  const cropTop = Math.max(0, Math.min(meta.height - cropH, Math.round(meta.height * portraitTopPct)));

  const faceCutout = await sharp(cutoutPng)
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const portraitBg = await createBackdrop(factionBgPath, 256, 256, tintRgb);
  await sharp(portraitBg)
    .composite([{ input: faceCutout, gravity: 'south' }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(dir, 'portrait.png'));

  // 4. card.png (360x500 illustrated hero card over painted faction backdrop)
  const cardBg = await createBackdrop(factionBgPath, 360, 500, tintRgb);
  const cardHero = await sharp(cutoutPng)
    .resize(350, 470, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const bottomFade = Buffer.from(
    `<svg width="360" height="500">
      <defs>
        <linearGradient id="bf" x1="0" y1="0.58" x2="0" y2="1">
          <stop offset="0%" stop-color="#070b14" stop-opacity="0"/>
          <stop offset="100%" stop-color="#070b14" stop-opacity="0.88"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bf)"/>
    </svg>`
  );

  await sharp(cardBg)
    .composite([
      { input: cardHero, gravity: 'south' },
      { input: bottomFade, blend: 'over' },
    ])
    .png({ compressionLevel: 9 })
    .toFile(path.join(dir, 'card.png'));
}

async function run() {
  console.log('1) Processing Environments & Backgrounds...');
  const envOutputs = [
    { src: ENV_SOURCES.title, dest: path.join(PUBLIC_ASSETS, 'ui/backgrounds/title_screen.png'), w: 900, h: 1600 },
    { src: ENV_SOURCES.hub, dest: path.join(PUBLIC_ASSETS, 'environments/main_hub/sanctuary_hub.png'), w: 900, h: 1600 },
    { src: ENV_SOURCES.emerald, dest: path.join(PUBLIC_ASSETS, 'environments/battlefields/emerald_glade_bg.png'), w: 1280, h: 720 },
    { src: ENV_SOURCES.ruins, dest: path.join(PUBLIC_ASSETS, 'environments/battlefields/sunken_ruins_bg.png'), w: 1280, h: 720 },
    { src: ENV_SOURCES.astral, dest: path.join(PUBLIC_ASSETS, 'environments/battlefields/astral_citadel_bg.png'), w: 1280, h: 720 },
  ];

  for (const item of envOutputs) {
    ensureDir(item.dest);
    await sharp(item.src)
      .resize(item.w, item.h, { fit: 'cover' })
      .png({ compressionLevel: 9 })
      .toFile(item.dest);
    console.log('  OK:', path.relative(process.cwd(), item.dest));
  }

  // Derived atmospheric backgrounds for Summon Altar & Campaign Map
  const summonBgDest = path.join(PUBLIC_ASSETS, 'ui/backgrounds/summon_altar.png');
  ensureDir(summonBgDest);
  await sharp(ENV_SOURCES.astral)
    .resize(900, 1400, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.85, saturation: 1.18, hue: 28 })
    .png({ compressionLevel: 9 })
    .toFile(summonBgDest);
  console.log('  OK:', path.relative(process.cwd(), summonBgDest));

  const campaignBgDest = path.join(PUBLIC_ASSETS, 'ui/backgrounds/campaign_map.png');
  ensureDir(campaignBgDest);
  await sharp(ENV_SOURCES.title)
    .resize(900, 1400, { fit: 'cover', position: 'center' })
    .modulate({ brightness: 0.78, saturation: 0.92 })
    .png({ compressionLevel: 9 })
    .toFile(campaignBgDest);
  console.log('  OK:', path.relative(process.cwd(), campaignBgDest));

  console.log('2) Extracting 7 Bespoke Transparent Heroes + Portraits + Cards...');
  const heroCutouts = {};
  for (const [heroId, cfg] of Object.entries(HERO_SOURCES)) {
    const cutout = await removeChromaBackground(cfg.src, cfg.key);
    heroCutouts[heroId] = cutout;
    await buildHeroAssetSet(heroId, cutout, cfg.factionBg, cfg.tint, cfg.portraitTopPct);
    console.log(`  OK hero: ${heroId} (full_body, combat, portrait, card)`);
  }

  console.log('3) Creating Eirwen painterly astral derivation (temporary awaiting 429 quota reset)...');
  const eirwenCutout = await sharp(heroCutouts.maelis)
    .flop() // mirror horizontally for distinct silhouette
    .modulate({ brightness: 1.15, saturation: 0.42, hue: 78 }) // pale silver-ice-blue palette
    .tint({ r: 215, g: 236, b: 255 })
    .png()
    .toBuffer();
  await buildHeroAssetSet('eirwen', eirwenCutout, ENV_SOURCES.astral, { r: 120, g: 205, b: 255 }, 0.08);
  console.log('  OK hero (temp derivation): eirwen');

  console.log('4) Extracting Bespoke Enemy (Thorn Stalker) + 3 Painterly Enemy Derivations...');
  const enemyDir = path.join(PUBLIC_ASSETS, 'enemies');
  fs.mkdirSync(enemyDir, { recursive: true });

  // Bespoke Thorn Stalker
  const thornCutout = await removeChromaBackground(ENEMY_BESPOKE.thorn_stalker.src, 'magenta');
  await sharp(thornCutout)
    .resize({ height: 390, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(enemyDir, 'thorn_stalker.png'));
  console.log('  OK enemy (bespoke): thorn_stalker.png');

  // Temporary painterly enemy derivations awaiting 429 quota reset
  // Moss Sentinel (Ancient Emerald Stone Guardian — flipped, granite/emerald graded)
  await sharp(heroCutouts.auren)
    .flop()
    .modulate({ brightness: 0.72, saturation: 0.55, hue: 95 })
    .tint({ r: 120, g: 185, b: 145 })
    .resize({ height: 440, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(enemyDir, 'moss_sentinel.png'));
  console.log('  OK enemy (temp derivation): moss_sentinel.png');

  // Void Acolyte (Corrupted Abyssal Cultist — flipped, dark violet-indigo graded)
  await sharp(heroCutouts.vaelor)
    .flop()
    .modulate({ brightness: 0.62, saturation: 1.25, hue: -25 })
    .tint({ r: 135, g: 95, b: 210 })
    .resize({ height: 420, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(enemyDir, 'void_acolyte.png'));
  console.log('  OK enemy (temp derivation): void_acolyte.png');

  // Eclipse Knight (Fallen Boss Paladin — flipped, obsidian-crimson-violet graded)
  await sharp(heroCutouts.theryn)
    .flop()
    .modulate({ brightness: 0.55, saturation: 1.15, hue: -55 })
    .tint({ r: 165, g: 85, b: 145 })
    .resize({ height: 470, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(enemyDir, 'eclipse_knight.png'));
  console.log('  OK enemy (temp derivation): eclipse_knight.png');

  console.log('ALL ASSETS PROCESSED SUCCESSFULLY!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
