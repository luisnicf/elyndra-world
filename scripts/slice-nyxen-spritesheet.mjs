import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC =
  'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780/nyxen_spritesheet_v2_1797857943553.jpg';
const OUT_DIR = path.resolve('public/assets/characters/nyxen/sprites');
const FRAME_W = 384;
const FRAME_H = 384;
const BASELINE_Y = 368;

function isGreenKey(r, g, b, strict = false) {
  const maxRB = Math.max(r, b);
  const diff = g - maxRB;
  if (strict) {
    return g > 138 && diff > 46 && r < 140 && b < 140;
  }
  return g > 104 && diff > 24 && r < 158 && b < 158;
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
    if (isGreenKey(data[p], data[p + 1], data[p + 2], true)) {
      isBg[i] = 1;
    }
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i]) data[i * 4 + 3] = 0;
  }

  // 2px edge feathering & green spill suppression
  const dist = new Uint8Array(total);
  dist.fill(255);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (isBg[idx]) {
        dist[idx] = 0;
        continue;
      }
      let touches = false;
      for (let dy = -1; dy <= 1 && !touches; dy++) {
        for (let dx = -1; dx <= 1 && !touches; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height && isBg[ny * width + nx]) {
            touches = true;
          }
        }
      }
      if (touches) dist[idx] = 1;
    }
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i] || dist[i] !== 1) continue;
    const p = i * 4;
    const maxRB = Math.max(data[p], data[p + 2]);
    if (data[p + 1] > maxRB + 6) {
      const spill = data[p + 1] - maxRB;
      data[p + 1] = Math.round(maxRB + spill * 0.14);
      data[p + 3] = Math.round(255 * Math.max(0.1, 1 - spill / 95));
    }
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const meta = await sharp(SRC).metadata();
  const cellW = Math.floor(meta.width / 4);
  const cellH = Math.floor(meta.height / 2);

  const composites = [];

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      const left = col * cellW;
      const top = row * cellH;
      const w = col === 3 ? meta.width - left : cellW;
      const h = row === 1 ? meta.height - top : cellH;

      const { data, info } = await sharp(SRC)
        .extract({ left, top, width: w, height: h })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      removeChromaGreen(data, info.width, info.height);

      // Find tight opaque bounds so every frame aligns cleanly to the exact same foot baseline!
      let minX = info.width;
      let minY = info.height;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          if (data[(y * info.width + x) * 4 + 3] > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      const cropW = Math.max(1, maxX - minX + 1);
      const cropH = Math.max(1, maxY - minY + 1);

      // Normalize character scale consistently across frames (target height ~320px inside 384x384 cell)
      const targetH = idx === 1 ? 314 : 322; // gently normalize Frame 2's slight extra height
      const scale = Math.min((FRAME_W - 20) / cropW, targetH / cropH);
      const newW = Math.round(cropW * scale);
      const newH = Math.round(cropH * scale);

      const frameBuf = await sharp(data, {
        raw: { width: info.width, height: info.height, channels: 4 },
      })
        .extract({ left: minX, top: minY, width: cropW, height: cropH })
        .resize(newW, newH)
        .png()
        .toBuffer();

      const destX = col * FRAME_W + Math.round((FRAME_W - newW) / 2);
      const destY = row * FRAME_H + Math.max(4, BASELINE_Y - newH);

      composites.push({ input: frameBuf, left: destX, top: destY });
    }
  }

  const outPath = path.join(OUT_DIR, 'nyxen_idle_attack_sheet.png');
  const saved = await sharp({
    create: {
      width: FRAME_W * 4,
      height: FRAME_H * 2,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  console.log(`Saved normalized 4x2 Nyxen spritesheet -> ${saved.width}x${saved.height} (${saved.size} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
