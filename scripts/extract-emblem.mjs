import path from 'node:path';
import sharp from 'sharp';

const SRC = path.resolve('public/assets/ui/brand/elyndra_icon.png');
const OUT = path.resolve('public/assets/ui/brand/elyndra_emblem_transparent.png');

/**
 * Extracts the official chiseled gold twin-crescent rune ring & magic-blue crystal
 * emblem from elyndra_icon.png onto a clean transparent RGBA canvas (no square frame,
 * no corner border lines, smooth soft alpha edge on the outer blue wisps).
 */
async function main() {
  const { data, info } = await sharp(SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) * 0.46;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const p = (y * width + x) * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];

      // Remove the square outer border filigree outside the emblem circle
      if (dist > maxR) {
        data[p + 3] = 0;
        continue;
      }

      // Compute brightness & saturation to separate dark midnight background (#090B10..#121A26)
      // from glowing antique gold (#C9A45C/#F1D28A) and magic blue (#4EA8FF)
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const chroma = maxC - minC;

      // Soft circular vignette fade near maxR
      const radialFade =
        dist > maxR * 0.86
          ? Math.max(0, 1 - (dist - maxR * 0.86) / (maxR * 0.14))
          : 1;

      // Keep solid gold metalwork & inner crystal opaque; key out pure dark obsidian background
      if (lum < 28 && chroma < 18) {
        data[p + 3] = 0;
      } else if (lum < 52 && chroma < 28) {
        const t = Math.max(0, Math.min(1, (lum - 24) / 28));
        data[p + 3] = Math.round(255 * t * radialFade);
      } else {
        data[p + 3] = Math.round(255 * radialFade);
      }
    }
  }

  const saved = await sharp(data, { raw: { width, height, channels: 4 } })
    .trim({ threshold: 10 })
    .resize({ width: 420, height: 420, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(OUT);

  console.log(`Saved transparent official emblem -> ${saved.width}x${saved.height} (${saved.size} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
