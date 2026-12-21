import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const INPUT_PATH =
  'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780/auren_rig_parts_sheet_v3_1797816347715.jpg';
const OUTPUT_DIR = path.resolve('public/assets/characters/auren/rig');

// 3x3 cell mapping matching auren_rig_parts_sheet_v3
const CELLS = [
  { row: 0, col: 0, name: 'head', rotate: 0 },
  { row: 0, col: 1, name: 'torso', rotate: 0 },
  { row: 0, col: 2, name: 'cape', rotate: 0 },
  { row: 1, col: 0, name: 'arm_front', rotate: 0 },
  { row: 1, col: 1, name: 'arm_back', rotate: 0 },
  { row: 1, col: 2, name: 'sword', rotate: 180 }, // flip so grip is near bottom & tip points UP
  { row: 2, col: 0, name: 'leg_front', rotate: 0 },
  { row: 2, col: 1, name: 'leg_back', rotate: 0 },
  { row: 2, col: 2, name: 'shield', rotate: 0 },
];

function isGreenKey(r, g, b, strict = false) {
  const maxRB = Math.max(r, b);
  const diff = g - maxRB;
  if (strict) {
    return g > 135 && diff > 48 && r < 145 && b < 145;
  }
  return g > 105 && diff > 24 && r < 160 && b < 160;
}

function removeChromaGreen(data, width, height) {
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

  // Seed all 4 borders
  for (let x = 0; x < width; x++) {
    pushIfGreen(x, 0);
    pushIfGreen(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushIfGreen(0, y);
    pushIfGreen(width - 1, y);
  }

  // BFS flood fill from borders
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) pushIfGreen(x - 1, y);
    if (x < width - 1) pushIfGreen(x + 1, y);
    if (y > 0) pushIfGreen(x, y - 1);
    if (y < height - 1) pushIfGreen(x, y + 1);
  }

  // Also clear any strictly pure chroma-green interior pockets (e.g. between arm/straps)
  for (let i = 0; i < total; i++) {
    if (isBg[i]) continue;
    const p = i * 4;
    if (isGreenKey(data[p], data[p + 1], data[p + 2], true)) {
      isBg[i] = 1;
    }
  }

  // Apply alpha=0 to background pixels
  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soft 2px edge feathering & green spill suppression on foreground boundary pixels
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
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            if (isBg[ny * width + nx]) touchesBg = true;
          }
        }
      }
      if (touchesBg) distToBg[idx] = 1;
    }
  }

  // Second pass for distance 2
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

    if (d === 1) {
      // Strong despill + soft alpha on outer 1px fringe
      if (g > maxRB + 6) {
        const spill = g - maxRB;
        data[p + 1] = Math.round(maxRB + (g - maxRB) * 0.15);
        const alphaScale = Math.max(0, 1 - spill / 95);
        data[p + 3] = Math.round(255 * alphaScale);
      }
    } else if (d === 2) {
      // Gentle despill on 2px inner halo
      if (g > maxRB + 12) {
        data[p + 1] = Math.round(maxRB + (g - maxRB) * 0.35);
      }
    }
  }
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const meta = await sharp(INPUT_PATH).metadata();
  const W = meta.width;
  const H = meta.height;
  const cellW = Math.floor(W / 3);
  const cellH = Math.floor(H / 3);
  console.log(`Source sheet: ${W}x${H}, cell size: ${cellW}x${cellH}`);

  for (const cell of CELLS) {
    const left = cell.col * cellW;
    const top = cell.row * cellH;
    const extractW = cell.col === 2 ? W - left : cellW;
    const extractH = cell.row === 2 ? H - top : cellH;

    const { data, info } = await sharp(INPUT_PATH)
      .extract({ left, top, width: extractW, height: extractH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    removeChromaGreen(data, info.width, info.height);

    // Find tight non-transparent bounding box with small 4px padding
    let minX = info.width;
    let minY = info.height;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * 4 + 3] > 18) {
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
    const cropW = cropRight - cropLeft + 1;
    const cropH = cropBottom - cropTop + 1;

    let pipeline = sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    }).extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH });

    if (cell.rotate) {
      pipeline = pipeline.rotate(cell.rotate);
    }

    const outPath = path.join(OUTPUT_DIR, `${cell.name}.png`);
    const outInfo = await pipeline.png({ compressionLevel: 9 }).toFile(outPath);
    console.log(`Saved ${cell.name}.png -> ${outInfo.width}x${outInfo.height} (${outInfo.size} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
