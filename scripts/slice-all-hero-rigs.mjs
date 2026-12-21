import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780';

const HERO_SHEETS = [
  {
    id: 'theryn',
    src: path.join(ARTIFACT_DIR, 'theryn_rig_sheet_1797855771564.jpg'),
    preserveEmerald: false,
    flopBones: [],
  },
  {
    id: 'sylvara',
    src: path.join(ARTIFACT_DIR, 'sylvara_parts_sheet_v2_1797855803562.jpg'),
    preserveEmerald: true,
    flopBones: [],
  },
  {
    id: 'vaelor',
    src: path.join(ARTIFACT_DIR, 'vaelor_rig_sheet_v2_1797855809582.jpg'),
    preserveEmerald: false,
    flopBones: [],
  },
  {
    id: 'maelis',
    src: path.join(ARTIFACT_DIR, 'maelis_rig_sheet_v3_1797855853368.jpg'),
    preserveEmerald: true,
    flopBones: [],
  },
  {
    id: 'orlune',
    src: path.join(ARTIFACT_DIR, 'orlune_rig_parts_sheet_1797855773801.jpg'),
    preserveEmerald: false,
    flopBones: [],
  },
  {
    id: 'eirwen',
    src: path.join(ARTIFACT_DIR, 'eirwen_rig_sheet_v2_1797855828088.jpg'),
    preserveEmerald: false,
    flopBones: ['head', 'torso', 'leg_front'],
  },
];

const CELLS = [
  { row: 0, col: 0, name: 'head' },
  { row: 0, col: 1, name: 'torso' },
  { row: 0, col: 2, name: 'cape' },
  { row: 1, col: 0, name: 'arm_front' },
  { row: 1, col: 1, name: 'arm_back' },
  { row: 1, col: 2, name: 'weapon' },
  { row: 2, col: 0, name: 'leg_front' },
  { row: 2, col: 1, name: 'leg_back' },
  { row: 2, col: 2, name: 'offhand' },
];

function isGreenKey(r, g, b, preserveEmerald, strict = false) {
  const maxRB = Math.max(r, b);
  const diff = g - maxRB;
  if (preserveEmerald) {
    // Protect muted forest/sage greens on Sylvara & Maelis while removing bright #00D146 neon chroma key
    if (strict) {
      return g > 158 && diff > 72 && r < 95 && b < 115;
    }
    return g > 135 && diff > 52 && r < 110 && b < 125;
  }
  if (strict) {
    return g > 140 && diff > 52 && r < 130 && b < 130;
  }
  return g > 108 && diff > 28 && r < 150 && b < 150;
}

function removeChromaGreen(data, width, height, preserveEmerald) {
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
    if (isGreenKey(data[p], data[p + 1], data[p + 2], preserveEmerald, false)) {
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

  for (let i = 0; i < total; i++) {
    if (isBg[i]) continue;
    const p = i * 4;
    if (isGreenKey(data[p], data[p + 1], data[p + 2], preserveEmerald, true)) {
      isBg[i] = 1;
    }
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i]) data[i * 4 + 3] = 0;
  }

  // Soft 2px edge feathering & green spill suppression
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
    const spillFloor = preserveEmerald ? 22 : 6;
    if (d === 1 && g > maxRB + spillFloor) {
      const spill = g - maxRB;
      data[p + 1] = Math.round(maxRB + (g - maxRB) * (preserveEmerald ? 0.45 : 0.16));
      data[p + 3] = Math.round(255 * Math.max(0.15, 1 - spill / 105));
    } else if (d === 2 && g > maxRB + spillFloor + 8) {
      data[p + 1] = Math.round(maxRB + (g - maxRB) * (preserveEmerald ? 0.65 : 0.36));
    }
  }
}

async function sliceHero(hero) {
  const outDir = path.resolve(`public/assets/characters/${hero.id}/rig`);
  fs.mkdirSync(outDir, { recursive: true });

  const meta = await sharp(hero.src).metadata();
  const W = meta.width;
  const H = meta.height;
  const cellW = Math.floor(W / 3);
  const cellH = Math.floor(H / 3);

  for (const cell of CELLS) {
    const left = cell.col * cellW;
    const top = cell.row * cellH;
    const extractW = cell.col === 2 ? W - left : cellW;
    const extractH = cell.row === 2 ? H - top : cellH;

    const { data, info } = await sharp(hero.src)
      .extract({ left, top, width: extractW, height: extractH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    removeChromaGreen(data, info.width, info.height, hero.preserveEmerald);

    let minX = info.width;
    let minY = info.height;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const pad = 4;
    const cropLeft = Math.max(0, minX - pad);
    const cropTop = Math.max(0, minY - pad);
    const cropRight = Math.min(info.width - 1, maxX + pad);
    const cropBottom = Math.min(info.height - 1, maxY + pad);

    let pipeline = sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    }).extract({
      left: cropLeft,
      top: cropTop,
      width: cropRight - cropLeft + 1,
      height: cropBottom - cropTop + 1,
    });

    if (hero.flopBones.includes(cell.name)) {
      pipeline = pipeline.flop();
    }

    const outPath = path.join(outDir, `${cell.name}.png`);
    const saved = await pipeline.png({ compressionLevel: 9 }).toFile(outPath);
    console.log(`Saved ${hero.id}/rig/${cell.name}.png -> ${saved.width}x${saved.height}`);
  }
}

async function main() {
  for (const hero of HERO_SHEETS) {
    await sliceHero(hero);
  }
  console.log('ALL 6 HERO RIGS (54 PNGs) SLICED SUCCESSFULLY!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
