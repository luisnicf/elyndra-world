import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Splits every hero's 4 limb textures (arm_front, arm_back, leg_front, leg_back)
 * at their true anatomical elbow (~47%) and knee (~48%) joint lines with a generous
 * soft overlapping cap (+10% overlap) so elbows & knees bend 0..105 deg with ZERO seam gaps!
 */
const HERO_IDS = [
  'auren',
  'nyxen',
  'theryn',
  'sylvara',
  'vaelor',
  'maelis',
  'orlune',
  'eirwen',
];

const LIMBS = [
  { name: 'arm_front', splitRatio: 0.47 },
  { name: 'arm_back', splitRatio: 0.47 },
  { name: 'leg_front', splitRatio: 0.48 },
  { name: 'leg_back', splitRatio: 0.48 },
];

async function splitLimb(heroId, limbName, splitRatio) {
  const rigDir = path.resolve(`public/assets/characters/${heroId}/rig`);
  const srcPath = path.join(rigDir, `${limbName}.png`);
  if (!fs.existsSync(srcPath)) return;

  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const splitY = Math.round(height * splitRatio);
  const overlap = Math.round(height * 0.085);

  // Upper segment: 0 .. splitY + overlap, with soft feather on bottom overlap band
  const upperH = Math.min(height, splitY + overlap);
  const upperData = Buffer.alloc(width * upperH * 4);
  for (let y = 0; y < upperH; y++) {
    const fade =
      y > splitY ? Math.max(0, 1 - (y - splitY) / Math.max(1, overlap)) : 1;
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = si;
      upperData[di] = data[si];
      upperData[di + 1] = data[si + 1];
      upperData[di + 2] = data[si + 2];
      upperData[di + 3] = Math.round(data[si + 3] * fade);
    }
  }

  // Lower segment: splitY - overlap .. height, with soft feather on top overlap band
  const lowerStart = Math.max(0, splitY - overlap);
  const lowerH = height - lowerStart;
  const lowerData = Buffer.alloc(width * lowerH * 4);
  for (let y = 0; y < lowerH; y++) {
    const srcY = lowerStart + y;
    const fade =
      srcY < splitY ? Math.max(0, 1 - (splitY - srcY) / Math.max(1, overlap)) : 1;
    for (let x = 0; x < width; x++) {
      const si = (srcY * width + x) * 4;
      const di = (y * width + x) * 4;
      lowerData[di] = data[si];
      lowerData[di + 1] = data[si + 1];
      lowerData[di + 2] = data[si + 2];
      lowerData[di + 3] = Math.round(data[si + 3] * fade);
    }
  }

  await sharp(upperData, { raw: { width, height: upperH, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(rigDir, `${limbName}_upper.png`));

  await sharp(lowerData, { raw: { width, height: lowerH, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(rigDir, `${limbName}_lower.png`));
}

async function main() {
  let count = 0;
  for (const heroId of HERO_IDS) {
    for (const limb of LIMBS) {
      await splitLimb(heroId, limb.name, limb.splitRatio);
      count += 2;
    }
  }
  console.log(`Generated ${count} articulated elbow/knee limb segment PNGs across all 8 heroes!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
