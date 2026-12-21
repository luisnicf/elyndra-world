import sharp from 'sharp';

const SRC =
  'C:/Users/ferna/.gemini/antigravity/brain/79ecba65-012b-4fcc-b42f-1c5663efd780/.user_uploaded/media_1797814329444_80d948e0.jpg';

async function run() {
  const baseBuf = await sharp(SRC)
    .resize(1024, 1024, { fit: 'cover' })
    .png()
    .toBuffer();

  const w = 1024;
  const h = 1024;

  const centerLeft = Math.round(w * 0.25);
  const centerTop = Math.round(h * 0.34);
  const centerW = Math.round(w * 0.50);
  const centerH = Math.round(h * 0.54);

  const centerBlurred = await sharp(baseBuf)
    .extract({ left: centerLeft, top: centerTop, width: centerW, height: centerH })
    .blur(20)
    .modulate({ brightness: 0.26, saturation: 0.7 })
    .png()
    .toBuffer();

  const footTop = Math.round(h * 0.87);
  const footH = h - footTop;
  const footBlurred = await sharp(baseBuf)
    .extract({ left: Math.round(w * 0.20), top: footTop, width: Math.round(w * 0.60), height: footH })
    .blur(16)
    .modulate({ brightness: 0.3 })
    .png()
    .toBuffer();

  const veilSvg = Buffer.from(`
    <svg width="${w}" height="${h}">
      <defs>
        <radialGradient id="mid" cx="50%" cy="61%" r="35%">
          <stop offset="0%" stop-color="#090B10" stop-opacity="0.94"/>
          <stop offset="68%" stop-color="#090B10" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#090B10" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="bot" x1="0" y1="0.82" x2="0" y2="1">
          <stop offset="0%" stop-color="#090B10" stop-opacity="0"/>
          <stop offset="65%" stop-color="#090B10" stop-opacity="0.88"/>
          <stop offset="100%" stop-color="#090B10" stop-opacity="0.98"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#mid)"/>
      <rect width="100%" height="100%" fill="url(#bot)"/>
    </svg>
  `);

  await sharp(baseBuf)
    .composite([
      { input: centerBlurred, left: centerLeft, top: centerTop },
      { input: footBlurred, left: Math.round(w * 0.20), top: footTop },
      { input: veilSvg, blend: 'over' },
    ])
    .png({ compressionLevel: 9 })
    .toFile('public/assets/ui/backgrounds/login_bg.png');

  await sharp(baseBuf)
    .extract({
      left: Math.round(w * 0.24),
      top: Math.round(h * 0.02),
      width: Math.round(w * 0.52),
      height: Math.round(h * 0.31),
    })
    .resize(520, 310, { fit: 'contain', background: { r: 9, g: 11, b: 16, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile('public/assets/ui/icons/elyndra_crest.png');

  console.log('LOGIN_ASSETS_READY');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
