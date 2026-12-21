import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780';

const LOGIN_BG_SRC = path.join(ARTIFACT_DIR, 'elyndra_login_bg_1797820333065.jpg');
const LOGO_SRC = path.join(ARTIFACT_DIR, 'elyndra_world_logo_padded_1797820383370.jpg');
const ICON_SRC = path.join(ARTIFACT_DIR, 'elyndra_world_app_icon_1797820312200.jpg');
const NYXEN_SHEET_SRC = path.join(ARTIFACT_DIR, 'nyxen_rig_parts_1797820318631.jpg');

function isGreenKey(r, g, b, strict = false) {
  const maxRB = Math.max(r, b);
  const diff = g - maxRB;
  if (strict) {
    return g > 132 && diff > 42 && r < 145 && b < 145;
  }
  return g > 100 && diff > 22 && r < 165 && b < 165;
}

function removeChromaGreen(data, width, height, clearInterior = true) {
  const total = width * height;
  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushIfGreen = (x, y) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isGreenKey(data[p], data[p + 1], data[p + 2], false)) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    pushIfGreen(x, 0);
    pushIfGreen(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushIfGreen(0, y);
    pushIfGreen(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) pushIfGreen(x - 1, y);
    if (x < width - 1) pushIfGreen(x + 1, y);
    if (y > 0) pushIfGreen(x, y - 1);
    if (y < height - 1) pushIfGreen(x, y + 1);
  }

  if (clearInterior) {
    for (let i = 0; i < total; i++) {
      if (isBg[i]) continue;
      const p = i * 4;
      if (isGreenKey(data[p], data[p + 1], data[p + 2], true)) {
        isBg[i] = 1;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i]) data[i * 4 + 3] = 0;
  }

  // 2px edge feathering & green spill suppression
  const distToBg = new Uint8Array(total);
  distToBg.fill(255);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (isBg[idx]) {
        distToBg[idx] = 0;
        continue;
      }
      let touchesBg = false;
      for (let dy = -1; dy <= 1 && !touchesBg; dy++) {
        for (let dx = -1; dx <= 1 && !touchesBg; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && isBg[ny * width + nx]) {
            touchesBg = true;
          }
        }
      }
      if (touchesBg) distToBg[idx] = 1;
    }
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (distToBg[idx] !== 255) continue;
      if (
        distToBg[idx - 1] === 1 ||
        distToBg[idx + 1] === 1 ||
        distToBg[idx - width] === 1 ||
        distToBg[idx + width] === 1
      ) {
        distToBg[idx] = 2;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i]) continue;
    const d = distToBg[i];
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxRB = Math.max(r, b);
    if (d === 1 && g > maxRB + 5) {
      const spill = g - maxRB;
      data[p + 1] = Math.round(maxRB + (g - maxRB) * 0.14);
      data[p + 3] = Math.round(255 * Math.max(0, 1 - spill / 92));
    } else if (d === 2 && g > maxRB + 10) {
      data[p + 1] = Math.round(maxRB + (g - maxRB) * 0.32);
    }
  }
}

function tightCropBounds(data, width, height, pad = 6) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const right = Math.min(width - 1, maxX + pad);
  const bottom = Math.min(height - 1, maxY + pad);
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function processLoginBackdrop() {
  const outPath = path.resolve('public/assets/ui/backgrounds/login_bg.png');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const info = await sharp(LOGIN_BG_SRC)
    .resize({ width: 900, height: 1600, fit: 'cover' })
    .png({ compressionLevel: 9, palette: false })
    .toFile(outPath);
  console.log(`Saved login_bg.png -> ${info.width}x${info.height} (${info.size} bytes)`);
}

async function processOfficialLogo() {
  const outDir = path.resolve('public/assets/ui/brand');
  fs.mkdirSync(outDir, { recursive: true });

  const { data, info } = await sharp(LOGO_SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  removeChromaGreen(data, info.width, info.height, true);
  const bounds = tightCropBounds(data, info.width, info.height, 8);

  const outPath = path.join(outDir, 'elyndra_logo.png');
  const saved = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract(bounds)
    .resize({ width: 840, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(outPath);
  console.log(`Saved elyndra_logo.png -> ${saved.width}x${saved.height} (${saved.size} bytes)`);
}

async function processBrandIcons() {
  const brandDir = path.resolve('public/assets/ui/brand');
  const pwaDir = path.resolve('public/icons');
  fs.mkdirSync(brandDir, { recursive: true });
  fs.mkdirSync(pwaDir, { recursive: true });

  // Web / Brand / PWA PNGs
  await sharp(ICON_SRC).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(brandDir, 'elyndra_icon.png'));
  await sharp(ICON_SRC).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(pwaDir, 'icon-512.png'));
  await sharp(ICON_SRC).resize(192, 192).png({ compressionLevel: 9 }).toFile(path.join(pwaDir, 'icon-192.png'));
  await sharp(ICON_SRC).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.resolve('public/apple-touch-icon.png'));
  await sharp(ICON_SRC).resize(64, 64).png({ compressionLevel: 9 }).toFile(path.resolve('public/favicon.png'));
  await sharp(ICON_SRC).resize(32, 32).png({ compressionLevel: 9 }).toFile(path.resolve('public/favicon-32x32.png'));
  console.log('Saved web/PWA/favicon brand icons.');

  // Android mipmap launcher icons (ic_launcher, ic_launcher_round, ic_launcher_foreground)
  const densities = [
    { dir: 'mipmap-mdpi', legacy: 48, adaptive: 108 },
    { dir: 'mipmap-hdpi', legacy: 72, adaptive: 162 },
    { dir: 'mipmap-xhdpi', legacy: 96, adaptive: 216 },
    { dir: 'mipmap-xxhdpi', legacy: 144, adaptive: 324 },
    { dir: 'mipmap-xxxhdpi', legacy: 192, adaptive: 432 },
  ];

  for (const d of densities) {
    const targetDir = path.resolve('android/app/src/main/res', d.dir);
    if (!fs.existsSync(targetDir)) continue;

    // 1. Standard square launcher icon
    await sharp(ICON_SRC)
      .resize(d.legacy, d.legacy)
      .png({ compressionLevel: 9 })
      .toFile(path.join(targetDir, 'ic_launcher.png'));

    // 2. Circular round launcher icon
    const r = d.legacy / 2;
    const circleMask = Buffer.from(
      `<svg width="${d.legacy}" height="${d.legacy}"><circle cx="${r}" cy="${r}" r="${r}" fill="#fff"/></svg>`
    );
    await sharp(ICON_SRC)
      .resize(d.legacy, d.legacy)
      .composite([{ input: circleMask, blend: 'dest-in' }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(targetDir, 'ic_launcher_round.png'));

    // 3. Adaptive foreground (icon centered at 70% inside 108dp safe zone on transparent canvas)
    const inner = Math.round(d.adaptive * 0.7);
    const pad = Math.round((d.adaptive - inner) / 2);
    const innerBuf = await sharp(ICON_SRC).resize(inner, inner).png().toBuffer();
    await sharp({
      create: {
        width: d.adaptive,
        height: d.adaptive,
        channels: 4,
        background: { r: 9, g: 11, b: 16, alpha: 0 },
      },
    })
      .composite([{ input: innerBuf, left: pad, top: pad }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(targetDir, 'ic_launcher_foreground.png'));
  }

  // Update adaptive launcher background color to official obsidian #090B10
  const bgXmlPath = path.resolve('android/app/src/main/res/values/ic_launcher_background.xml');
  if (fs.existsSync(bgXmlPath)) {
    fs.writeFileSync(
      bgXmlPath,
      `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#090B10</color>\n</resources>\n`,
      'utf8'
    );
  }
  console.log('Updated all Android mipmap launcher icons & adaptive foregrounds.');
}

async function processNyxenRig() {
  const outDir = path.resolve('public/assets/characters/nyxen/rig');
  fs.mkdirSync(outDir, { recursive: true });

  const meta = await sharp(NYXEN_SHEET_SRC).metadata();
  const W = meta.width;
  const H = meta.height;
  const cellW = Math.floor(W / 3);
  const cellH = Math.floor(H / 3);

  const cells = [
    { row: 0, col: 0, name: 'head' },
    { row: 0, col: 1, name: 'torso' },
    { row: 0, col: 2, name: 'cape' },
    { row: 1, col: 0, name: 'arm_front' },
    { row: 1, col: 1, name: 'arm_back' },
    { row: 1, col: 2, name: 'dagger_front' },
    { row: 2, col: 0, name: 'leg_front' },
    { row: 2, col: 1, name: 'leg_back' },
    { row: 2, col: 2, name: 'dagger_back' },
  ];

  for (const cell of cells) {
    const left = cell.col * cellW;
    const top = cell.row * cellH;
    const extractW = cell.col === 2 ? W - left : cellW;
    const extractH = cell.row === 2 ? H - top : cellH;

    const { data, info } = await sharp(NYXEN_SHEET_SRC)
      .extract({ left, top, width: extractW, height: extractH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    removeChromaGreen(data, info.width, info.height, true);
    const bounds = tightCropBounds(data, info.width, info.height, 4);

    const outPath = path.join(outDir, `${cell.name}.png`);
    const saved = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .extract(bounds)
      .png({ compressionLevel: 9 })
      .toFile(outPath);
    console.log(`Saved nyxen/rig/${cell.name}.png -> ${saved.width}x${saved.height} (${saved.size} bytes)`);
  }
}

async function main() {
  await processLoginBackdrop();
  await processOfficialLogo();
  await processBrandIcons();
  await processNyxenRig();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
