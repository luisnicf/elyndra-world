import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const LOGO_SRC =
  'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780/.user_uploaded/media_1797868035676_ff6b11c4.jpg';
const ICON_SRC = path.resolve('public/assets/ui/brand/elyndra_icon.png');
const SCRATCH_DIR =
  'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780/scratch';

function clamp(v, lo = 0, hi = 255) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Fits a smooth 2D quadratic sky background model bg(x, y) using perimeter sky pixels
 * so we can accurately measure deviation from the local cloud tone across the entire 1010x740 frame.
 */
function fitSkyModel(data, w, h) {
  // Sample border strip (top, left, right, bottom corners) which is guaranteed sky
  const samples = [];
  for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      const nx = x / (w - 1);
      const ny = y / (h - 1);
      const inCorner =
        (nx < 0.16 && ny < 0.25) ||
        (nx > 0.84 && ny < 0.25) ||
        (nx < 0.14 && ny > 0.72) ||
        (nx > 0.84 && ny > 0.72) ||
        (ny < 0.04 && (nx < 0.36 || nx > 0.64)) ||
        (ny > 0.96 && (nx < 0.36 || nx > 0.64)) ||
        (nx < 0.025 && (ny < 0.30 || ny > 0.64)) ||
        (nx > 0.975 && (ny < 0.30 || ny > 0.64));
      if (!inCorner) continue;
      const idx = (y * w + x) * 4;
      samples.push([nx, ny, data[idx], data[idx + 1], data[idx + 2]]);
    }
  }

  // Solve 6-parameter quadratic least squares: c0 + c1*x + c2*y + c3*x^2 + c4*x*y + c5*y^2
  const solveChannel = (chIdx) => {
    const A = Array.from({ length: 6 }, () => new Float64Array(6));
    const B = new Float64Array(6);
    for (const s of samples) {
      const x = s[0];
      const y = s[1];
      const f = [1, x, y, x * x, x * y, y * y];
      const val = s[2 + chIdx];
      for (let i = 0; i < 6; i++) {
        B[i] += f[i] * val;
        for (let j = 0; j < 6; j++) {
          A[i][j] += f[i] * f[j];
        }
      }
    }
    // Gaussian elimination with partial pivoting
    const M = A.map((row, i) => [...row, B[i]]);
    for (let col = 0; col < 6; col++) {
      let maxRow = col;
      for (let r = col + 1; r < 6; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
      }
      [M[col], M[maxRow]] = [M[maxRow], M[col]];
      const pivot = M[col][col] || 1e-9;
      for (let j = col; j <= 6; j++) M[col][j] /= pivot;
      for (let r = 0; r < 6; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let j = col; j <= 6; j++) M[r][j] -= factor * M[col][j];
      }
    }
    return M.map((row) => row[6]);
  };

  const cR = solveChannel(0);
  const cG = solveChannel(1);
  const cB = solveChannel(2);

  return (x, y) => {
    const nx = x / (w - 1);
    const ny = y / (h - 1);
    const evalPoly = (c) =>
      c[0] + c[1] * nx + c[2] * ny + c[3] * nx * nx + c[4] * nx * ny + c[5] * ny * ny;
    return [evalPoly(cR), evalPoly(cG), evalPoly(cB)];
  };
}

function boxBlurFloat(src, w, h, radius) {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const diam = radius * 2 + 1;
  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let x = -radius; x <= radius; x++) {
      sum += src[y * w + clamp(x, 0, w - 1)];
    }
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / diam;
      sum += src[y * w + clamp(x + radius + 1, 0, w - 1)] - src[y * w + clamp(x - radius, 0, w - 1)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -radius; y <= radius; y++) {
      sum += tmp[clamp(y, 0, h - 1) * w + x];
    }
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / diam;
      sum += tmp[clamp(y + radius + 1, 0, h - 1) * w + x] - tmp[clamp(y - radius, 0, h - 1) * w + x];
    }
  }
  return dst;
}

async function extractOfficialLogo() {
  const { data, info } = await sharp(LOGO_SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const bgAt = fitSkyModel(data, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;

  // Step 1: Classify definite solid logo pixels (gold letters, dark ink borders, bronze runes)
  // vs translucent magic glow vs sky.
  const solidMask = new Uint8Array(w * h);
  const glowAlpha = new Float32Array(w * h);
  const bgCache = new Float32Array(w * h * 3);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const [br, bg, bb] = bgAt(x, y);
      bgCache[p * 3] = br;
      bgCache[p * 3 + 1] = bg;
      bgCache[p * 3 + 2] = bb;

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const bgLuma = 0.299 * br + 0.587 * bg + 0.114 * bb;
      const warmth = r - b;
      const bgWarmth = br - bb;
      const excessWarm = warmth - bgWarmth;
      const excessBlue = (b - r) - (bb - br);

      // Elliptical distance from emblem center (protects central logo from distant cloud wisps)
      const rx = (x - cx) / (w * 0.49);
      const ry = (y - cy) / (h * 0.49);
      const dist = Math.hypot(rx, ry);

      // Exact emblem circular region (top spire -> bottom crescent + rune ring)
      const emblemDist = Math.hypot((x - cx) / (w * 0.305), (y - cy) / (h * 0.485));
      const inEmblem = emblemDist < 1.0;

      // Letter band ("ELYNDRA" and "WORLD" + side filigree flourishes)
      const inWordmark =
        y > h * 0.31 && y < h * 0.77 && x > w * 0.015 && x < w * 0.985;

      // 1) Solid warm gold/bronze metal or dark engraved ink/shadow inside logo region
      const warmThresh = inEmblem || inWordmark ? 11 : 19;
      const isGold =
        (inEmblem || inWordmark) &&
        excessWarm > warmThresh &&
        r > b + 9 &&
        (r > br + 4 || luma < bgLuma - 6);
      const isDarkOutline =
        (inEmblem && luma < Math.min(bgLuma - 22, 82)) ||
        (inWordmark && !inEmblem && luma < 56);
      const isWarmBronzeShadow =
        (inEmblem && excessWarm > 7 && luma < bgLuma - 10) ||
        (inWordmark && !inEmblem && excessWarm > 14 && r > b + 13 && luma < bgLuma - 12);

      if (isGold || isDarkOutline || isWarmBronzeShadow) {
        solidMask[p] = 1;
      }

      // 2) Luminous arcane blue magic arcs (soft alpha proportional to cyan/blue excess)
      if (dist < 0.90) {
        const blueGlowScore =
          Math.max(0, excessBlue - 12) * 0.75 +
          Math.max(0, b - bb - 20) * 0.55 +
          Math.max(0, g - bg - 12) * 0.2;
        if (b > r + 16 && b > bb + 16 && blueGlowScore > 14) {
          glowAlpha[p] = Math.max(glowAlpha[p], clamp((blueGlowScore - 12) / 48, 0, 0.92));
        }
        // Only genuinely bright golden sparks close to the ring (excludes warm cloud patches)
        if (emblemDist < 1.12 && r > 208 && g > 175 && r - b > 38 && luma > bgLuma + 35) {
          glowAlpha[p] = Math.max(glowAlpha[p], clamp((r - 200) / 45, 0, 0.95));
        }
      }
    }
  }

  // Step 1b: 1-px morphological closing on solidMask inside the emblem & wordmark to seal micro-pinholes
  // in the bottom crescent and metallic rune ring without thickening outer edges.
  const dilated = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (
        solidMask[p] ||
        solidMask[p - 1] ||
        solidMask[p + 1] ||
        solidMask[p - w] ||
        solidMask[p + w]
      ) {
        dilated[p] = 1;
      }
    }
  }
  const closedMask = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (
        dilated[p] &&
        dilated[p - 1] &&
        dilated[p + 1] &&
        dilated[p - w] &&
        dilated[p + w]
      ) {
        closedMask[p] = 1;
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    if (closedMask[i]) solidMask[i] = 1;
  }

  // Step 1c: Connected-component filter on solidMask to remove tiny stray cloud specks outside the logo
  // (keeps main logo + side flourishes > 200px, drops stray bottom-right noise specks)
  const visited = new Uint8Array(w * h);
  const compQueue = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (!solidMask[i] || visited[i]) continue;
    let head = 0;
    let tail = 0;
    visited[i] = 1;
    compQueue[tail++] = i;
    while (head < tail) {
      const cur = compQueue[head++];
      const cx0 = cur % w;
      const cy0 = (cur - cx0) / w;
      const nbrs = [
        cx0 > 0 ? cur - 1 : -1,
        cx0 < w - 1 ? cur + 1 : -1,
        cy0 > 0 ? cur - w : -1,
        cy0 < h - 1 ? cur + w : -1,
      ];
      for (const nb of nbrs) {
        if (nb >= 0 && solidMask[nb] && !visited[nb]) {
          visited[nb] = 1;
          compQueue[tail++] = nb;
        }
      }
    }
    if (tail < 180) {
      for (let k = 0; k < tail; k++) {
        solidMask[compQueue[k]] = 0;
      }
    }
  }

  // Step 2: Flood-fill exterior sky from all 4 borders on non-solid pixels so interior dark gaps
  // inside letters or ring crevices stay preserved while open sky windows are cleanly removed.
  const isExteriorSky = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;

  const tryPush = (x, y) => {
    const p = y * w + x;
    if (isExteriorSky[p] || solidMask[p]) return;
    isExteriorSky[p] = 1;
    queue[qTail++] = p;
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (qHead < qTail) {
    const p = queue[qHead++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) tryPush(x - 1, y);
    if (x < w - 1) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y < h - 1) tryPush(x, y + 1);
  }

  // Step 3: Also remove interior sky pockets (between the rune rings and inside letter counters like D, O, R, A)
  // that closely match the local sky color and are not warm/dark metal.
  const rawAlpha = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (solidMask[p]) {
        rawAlpha[p] = 1.0;
      } else if (isExteriorSky[p]) {
        rawAlpha[p] = glowAlpha[p];
      } else {
        // Interior non-solid pocket: check if it's sky showing through or metallic interior
        const idx = p * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const br = bgCache[p * 3];
        const bg = bgCache[p * 3 + 1];
        const bb = bgCache[p * 3 + 2];
        const colorDist = Math.hypot(r - br, g - bg, b - bb);
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const bgLuma = 0.299 * br + 0.587 * bg + 0.114 * bb;
        const warmth = (r - b) - (br - bb);

        // If very close to sky cloud tone and not warm or significantly darker, make it transparent!
        if (colorDist < 34 && warmth < 10 && luma > bgLuma - 22) {
          rawAlpha[p] = Math.max(glowAlpha[p], clamp((colorDist - 18) / 22, 0, 0.35));
        } else if (luma < bgLuma - 18 || warmth > 9) {
          // Dark stone/metal interior of the ring or letter bevel
          rawAlpha[p] = 1.0;
        } else {
          rawAlpha[p] = Math.max(glowAlpha[p], clamp((colorDist - 14) / 30, 0, 1));
        }
      }
    }
  }

  // Step 4: Gentle anti-aliasing feather (radius 1) on alpha + color decontamination
  const smoothAlpha = boxBlurFloat(rawAlpha, w, h, 1);

  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      // Preserve crisp 100% solid core while using smooth alpha on edges & glow
      let a = solidMask[p] ? Math.max(smoothAlpha[p], 0.92) : smoothAlpha[p];
      if (a < 0.03) a = 0;
      if (a > 0.98) a = 1;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const br = bgCache[p * 3];
      const bg = bgCache[p * 3 + 1];
      const bb = bgCache[p * 3 + 2];

      let fr = r;
      let fg = g;
      let fb = b;

      // Decontaminate semi-transparent edge & glow pixels so no grey sky halo remains on light or dark backgrounds
      if (a > 0 && a < 0.98) {
        const denom = Math.max(a, 0.18);
        fr = clamp((r - (1 - a) * br) / denom);
        fg = clamp((g - (1 - a) * bg) / denom);
        fb = clamp((b - (1 - a) * bb) / denom);
      }

      out[idx] = Math.round(fr);
      out[idx + 1] = Math.round(fg);
      out[idx + 2] = Math.round(fb);
      out[idx + 3] = Math.round(a * 255);
    }
  }

  // Trim excess empty transparent margin with small balanced padding
  const trimmed = await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 8 })
    .extend({ top: 14, bottom: 14, left: 14, right: 14, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const outLogoPath = path.resolve('public/assets/ui/brand/elyndra_logo.png');
  const outLogoAliasPath = path.resolve('public/assets/ui/brand/elyndra_logo_transparent.png');
  await fs.writeFile(outLogoPath, trimmed);
  await fs.writeFile(outLogoAliasPath, trimmed);

  const meta = await sharp(trimmed).metadata();
  console.log(`Extracted official transparent logo: ${meta.width}x${meta.height} (${trimmed.length} bytes)`);

  // Create dark + light background verification composite in scratch
  await fs.mkdir(SCRATCH_DIR, { recursive: true });
  const previewW = 900;
  const previewH = 420;
  const resized = await sharp(trimmed).resize({ width: 380 }).toBuffer();
  const rMeta = await sharp(resized).metadata();
  const yOff = Math.round((previewH - rMeta.height) / 2);

  const bgSvg = `<svg width="${previewW}" height="${previewH}" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="450" height="${previewH}" fill="#090B10"/>
    <rect x="450" y="0" width="450" height="${previewH}" fill="#F3EFE6"/>
  </svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([
      { input: resized, left: Math.round((450 - rMeta.width) / 2), top: yOff },
      { input: resized, left: 450 + Math.round((450 - rMeta.width) / 2), top: yOff },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'logo_transparency_check.png'));
}

/**
 * Extracts a clean transparent emblem from elyndra_icon.png (removing the #090B10 background
 * AND the 4 corner brackets so it works cleanly as both LoadingTransition emblem and Android adaptive foreground).
 */
async function extractCleanEmblemAndIcons() {
  const { data, info } = await sharp(ICON_SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const cx = w * 0.5;
  const cy = h * 0.5;

  // Background of elyndra_icon.png is very dark navy #0B0F16 (~11, 15, 22)
  const bgR = 11;
  const bgG = 15;
  const bgB = 22;

  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Exclude the 4 corner filigree brackets outside radial radius 0.455*w
      const dist = Math.hypot(x - cx, y - cy) / (w * 0.5);
      const radialMask = dist > 0.96 ? 0 : dist > 0.87 ? 1 - (dist - 0.87) / 0.09 : 1;

      const dR = Math.max(0, r - bgR);
      const dG = Math.max(0, g - bgG);
      const dB = Math.max(0, b - bgB);
      const maxDiff = Math.max(dR, dG, dB);
      const lumaDiff = 0.299 * dR + 0.587 * dG + 0.114 * dB;
      const warmth = r - b;

      let a = 0;
      if (radialMask > 0) {
        // Solid golden emblem & central blue crystal
        if (dist < 0.78 && (maxDiff > 42 || warmth > 20)) {
          a = 1.0;
        } else if (maxDiff > 10) {
          // Smooth luminous blue aura & golden sparks alpha
          a = clamp((maxDiff - 10) / 48, 0, 1);
          // Boost solid gold tips near radial edge
          if (warmth > 24 && lumaDiff > 24) a = Math.max(a, 0.98);
        }
        a *= radialMask;
      }

      // Color unmix from dark navy background for clean edges
      let fr = r;
      let fg = g;
      let fb = b;
      if (a > 0.02 && a < 0.98) {
        const denom = Math.max(a, 0.15);
        fr = clamp((r - (1 - a) * bgR) / denom);
        fg = clamp((g - (1 - a) * bgG) / denom);
        fb = clamp((b - (1 - a) * bgB) / denom);
      }

      out[idx] = Math.round(fr);
      out[idx + 1] = Math.round(fg);
      out[idx + 2] = Math.round(fb);
      out[idx + 3] = Math.round(a * 255);
    }
  }

  const cleanEmblem = await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 4 })
    .extend({ top: 10, bottom: 10, left: 10, right: 10, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const emblemPath = path.resolve('public/assets/ui/brand/elyndra_emblem_transparent.png');
  await fs.writeFile(emblemPath, cleanEmblem);
  console.log(`Updated clean transparent emblem: ${emblemPath} (${cleanEmblem.length} bytes)`);

  // Compose master 1024x1024 square icon on deep #090B10 with subtle radial atmospheric night-blue depth
  const iconBgSvg = `<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="g" cx="50%" cy="46%" r="58%">
        <stop offset="0%" stop-color="#142238"/>
        <stop offset="56%" stop-color="#0C121E"/>
        <stop offset="100%" stop-color="#090B10"/>
      </radialGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#g)"/>
  </svg>`;

  const emblemForSquare = await sharp(cleanEmblem)
    .resize(840, 840, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  const masterSquare = await sharp(Buffer.from(iconBgSvg))
    .composite([{ input: emblemForSquare, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  // Save clean master elyndra_icon.png (512x512 without corner brackets)
  await sharp(masterSquare).resize(512, 512).png({ compressionLevel: 9 }).toFile(ICON_SRC);

  // PWA & Web Icons
  await sharp(masterSquare).resize(512, 512).png().toFile(path.resolve('public/icons/icon-512.png'));
  await sharp(masterSquare).resize(192, 192).png().toFile(path.resolve('public/icons/icon-192.png'));
  await sharp(masterSquare).resize(180, 180).png().toFile(path.resolve('public/apple-touch-icon.png'));
  await sharp(masterSquare).resize(64, 64).png().toFile(path.resolve('public/favicon.png'));
  await sharp(masterSquare).resize(32, 32).png().toFile(path.resolve('public/favicon-32x32.png'));

  // Android Mipmaps (legacy square, round, and TRUE transparent adaptive foreground respecting 66/108 safe zone!)
  const densities = [
    { name: 'mipmap-mdpi', legacy: 48, fg: 108 },
    { name: 'mipmap-hdpi', legacy: 72, fg: 162 },
    { name: 'mipmap-xhdpi', legacy: 96, fg: 216 },
    { name: 'mipmap-xxhdpi', legacy: 144, fg: 324 },
    { name: 'mipmap-xxxhdpi', legacy: 192, fg: 432 },
  ];

  // Adaptive foreground: 108dp canvas with emblem sized to ~64% (69dp) centered in the 66dp safe zone
  const emblemForAdaptive = await sharp(cleanEmblem)
    .resize(660, 660, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  const masterForeground = await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: emblemForAdaptive, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  for (const d of densities) {
    const dir = path.resolve('android/app/src/main/res', d.name);
    await fs.mkdir(dir, { recursive: true });

    // 1) ic_launcher.png (legacy square)
    await sharp(masterSquare)
      .resize(d.legacy, d.legacy)
      .png({ compressionLevel: 9 })
      .toFile(path.join(dir, 'ic_launcher.png'));

    // 2) ic_launcher_round.png (circular mask)
    const circleMask = Buffer.from(
      `<svg width="${d.legacy}" height="${d.legacy}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="${d.legacy / 2}" cy="${d.legacy / 2}" r="${d.legacy / 2}" fill="#fff"/>
      </svg>`
    );
    await sharp(masterSquare)
      .resize(d.legacy, d.legacy)
      .composite([{ input: circleMask, blend: 'dest-in' }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(dir, 'ic_launcher_round.png'));

    // 3) ic_launcher_foreground.png (true transparent adaptive foreground)
    await sharp(masterForeground)
      .resize(d.fg, d.fg)
      .png({ compressionLevel: 9 })
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  // Save adaptive icon preview in scratch (square + circle + squircle)
  const previewSquare = await sharp(masterSquare).resize(240, 240).toBuffer();
  const previewFg = await sharp(masterForeground).resize(240, 240).toBuffer();
  const iconCheckSvg = `<svg width="600" height="280" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="280" fill="#1E2430"/>
    <rect x="30" y="20" width="240" height="240" rx="52" fill="#090B10"/>
    <circle cx="440" cy="140" r="120" fill="#090B10"/>
  </svg>`;
  await sharp(Buffer.from(iconCheckSvg))
    .composite([
      { input: previewSquare, left: 30, top: 20 },
      { input: previewFg, left: 320, top: 20 },
    ])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'android_icon_check.png'));

  console.log('Generated all Android mipmaps (mdpi..xxxhdpi) and PWA/web icons.');
}

await extractOfficialLogo();
await extractCleanEmblemAndIcons();
