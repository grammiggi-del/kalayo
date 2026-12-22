import { CharacterClass, Direction, HairStyle } from './types';

// Exact uploaded paths in public/assets
export const TOWN_ASSET_PATHS = {
  grassTuft: '/assets/aistudio/download__6__181909c5.png',
  magicFountain: '/assets/aistudio/download__3__5152581d.png',
  stonePath: '/assets/aistudio/download__1__b1ec476d.png',
  blacksmith: '/assets/aistudio/download__2__d7fd09b2.png',
  bench: '/assets/aistudio/download__4__a4ff59f8.png',
  marketStall: '/assets/aistudio/pixellab-market-stalls-1797970931250_665f6e4c.png',
  townFountain: '/assets/aistudio/download__5__664736bf.png',
  mansion: '/assets/aistudio/pixellab-mansion-1797971042435_3fc2102a.png',
  bungalow: '/assets/aistudio/pixellab-bungalo-house-1797970990701_f2194869.png',
  ancientFloor: '/assets/aistudio/pixellab-ancient-floors-1797970795788_2e7786bf.png',
  ancientStair: '/assets/aistudio/pixellab-ancient-staircase--1797970874148_c1aaa61b.png',
  guildHall: '/assets/aistudio/pixellab-Masive-guild-hall-1797970684990_70aa5fe6.png',

  // Extracted transparent guardian tree & biome sprites
  treeBlueMassive: '/assets/sprites/tree_blue_massive.png',
  treeBlueMed1: '/assets/sprites/tree_blue_med1.png',
  treeBlueMed2: '/assets/sprites/tree_blue_med2.png',
  treeBlueMed3: '/assets/sprites/tree_blue_med3.png',
  treeBlueMed4: '/assets/sprites/tree_blue_med4.png',
  pillarBlue: '/assets/sprites/pillar_blue.png',
  archBlue: '/assets/sprites/arch_blue.png',
  crystalBlue: '/assets/sprites/crystal_blue.png',
  bushBlue: '/assets/sprites/bush_blue.png',
  magicRingBlue: '/assets/sprites/magic_ring_blue.png',

  treeCrimsonMassive: '/assets/sprites/tree_crimson_massive.png',
  treeCrimsonMed1: '/assets/sprites/tree_crimson_med1.png',
  treeCrimsonMed2: '/assets/sprites/tree_crimson_med2.png',
  treeCrimsonMed3: '/assets/sprites/tree_crimson_med3.png',
  treeCrimsonMed4: '/assets/sprites/tree_crimson_med4.png',
  archCrimson: '/assets/sprites/arch_crimson.png',
  pillarCrimson: '/assets/sprites/pillar_crimson.png',
  crystalCrimson: '/assets/sprites/crystal_crimson.png',

  treeEmeraldMassive: '/assets/sprites/tree_emerald_massive.png',
  treeEmeraldMed1: '/assets/sprites/tree_emerald_med1.png',
  treeEmeraldMed2: '/assets/sprites/tree_emerald_med2.png',
  treeEmeraldMed3: '/assets/sprites/tree_emerald_med3.png',
  treeEmeraldMed4: '/assets/sprites/tree_emerald_med4.png',
  archEmerald: '/assets/sprites/arch_emerald.png',
  pillarEmerald: '/assets/sprites/pillar_emerald.png',
  rockEmerald: '/assets/sprites/rock_emerald.png',
  runestoneEmerald: '/assets/sprites/runestone_emerald.png',
  bushEmerald: '/assets/sprites/bush_emerald.png',
  stumpEmerald: '/assets/sprites/stump_emerald.png',
  logEmerald: '/assets/sprites/log_emerald.png',
  signpostEmerald: '/assets/sprites/signpost_emerald.png',
  crystalEmerald: '/assets/sprites/crystal_emerald.png',
  flowerEmerald: '/assets/sprites/flower_emerald.png',
} as const;

export type TownAssetKey = keyof typeof TOWN_ASSET_PATHS;

// Exact calibrated per-class, per-direction body heights & neck collar offsets.
// headWidth is fixed in world px so chibi head stays consistent across classes & rotations!
interface BodyAnchor {
  bodyHeight: number;
  // Offset X from body's rendered center (fraction of rendered body width)
  hx: number;
  // Offset Y from body's bottom feet line upward (fraction of rendered body height)
  hy: number;
  // Fixed world-space head render width at scale=1
  headWidth: number;
}

const BODY_ANCHORS: Record<CharacterClass, Record<Direction, BodyAnchor>> = {
  warrior: {
    front: { bodyHeight: 74, hx: 0.17, hy: 0.86, headWidth: 46 },
    back: { bodyHeight: 84, hx: 0.08, hy: 0.89, headWidth: 46 },
    left: { bodyHeight: 84, hx: 0.05, hy: 0.91, headWidth: 46 },
    right: { bodyHeight: 84, hx: -0.15, hy: 0.91, headWidth: 46 },
  },
  mage: {
    front: { bodyHeight: 92, hx: 0.14, hy: 0.71, headWidth: 45 },
    back: { bodyHeight: 92, hx: -0.10, hy: 0.73, headWidth: 45 },
    left: { bodyHeight: 92, hx: 0.05, hy: 0.70, headWidth: 45 },
    right: { bodyHeight: 92, hx: -0.09, hy: 0.70, headWidth: 45 },
  },
  archer: {
    front: { bodyHeight: 78, hx: 0.13, hy: 0.83, headWidth: 46 },
    back: { bodyHeight: 82, hx: -0.10, hy: 0.86, headWidth: 46 },
    left: { bodyHeight: 82, hx: -0.11, hy: 0.88, headWidth: 46 },
    right: { bodyHeight: 82, hx: 0.06, hy: 0.88, headWidth: 46 },
  },
};

// Calibrated per-class, per-direction anchors for the 4-frame walk cycle sheets
// (feet bottom-aligned & torso centered on shared canvases per direction).
const WALK_BODY_ANCHORS: Record<CharacterClass, Record<Direction, BodyAnchor>> = {
  warrior: {
    front: { bodyHeight: 78, hx: 0.0985, hy: 0.981, headWidth: 46 },
    back: { bodyHeight: 78, hx: -0.0443, hy: 0.969, headWidth: 46 },
    left: { bodyHeight: 75, hx: 0.0686, hy: 0.962, headWidth: 46 },
    right: { bodyHeight: 76, hx: -0.1289, hy: 0.959, headWidth: 46 },
  },
  mage: {
    front: { bodyHeight: 90, hx: 0.0411, hy: 0.848, headWidth: 46 },
    back: { bodyHeight: 89, hx: 0.0, hy: 0.841, headWidth: 46 },
    left: { bodyHeight: 90, hx: 0.015, hy: 0.829, headWidth: 46 },
    right: { bodyHeight: 90, hx: -0.019, hy: 0.829, headWidth: 46 },
  },
  archer: {
    front: { bodyHeight: 88, hx: 0.0211, hy: 0.76, headWidth: 46 },
    back: { bodyHeight: 92, hx: -0.0068, hy: 0.713, headWidth: 46 },
    left: { bodyHeight: 90, hx: 0.0, hy: 0.735, headWidth: 46 },
    right: { bodyHeight: 90, hx: -0.0042, hy: 0.735, headWidth: 46 },
  },
};

// Extra subtle vertical adjust per hairstyle so buzz cut sits snug and ponytail/long drape cleanly
const HAIR_Y_ADJUST: Record<HairStyle, number> = {
  long: -0.08,
  ponytail: -0.06,
  buzz: -0.02,
  normal: -0.06,
};

const imageCache = new Map<string, HTMLImageElement>();
const loadPromises = new Map<string, Promise<HTMLImageElement | null>>();
const recolorCache = new Map<string, HTMLCanvasElement>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  const existing = imageCache.get(src);
  if (existing && existing.complete) return Promise.resolve(existing);
  const pending = loadPromises.get(src);
  if (pending) return pending;

  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  loadPromises.set(src, p);
  return p;
}

export function getCachedImage(src: string): HTMLImageElement | null {
  const img = imageCache.get(src);
  if (img && img.complete && img.naturalWidth > 0) return img;
  // Trigger lazy load
  loadImage(src);
  return null;
}

export function preloadCharacterSprites(): Promise<void> {
  const classes: CharacterClass[] = ['warrior', 'mage', 'archer'];
  const hairs: HairStyle[] = ['long', 'ponytail', 'buzz', 'normal'];
  const dirs: Direction[] = ['front', 'back', 'left', 'right'];
  const urls: string[] = [];
  for (const c of classes) {
    for (const d of dirs) {
      urls.push(`/assets/sprites/${c}_${d}.png`);
      for (let f = 0; f < 4; f++) {
        urls.push(`/assets/sprites/${c}_walk_${d}_${f}.png`);
      }
    }
  }
  for (const h of hairs) for (const d of dirs) urls.push(`/assets/sprites/hair_${h}_${d}.png`);
  return Promise.all(urls.map(loadImage)).then(() => undefined);
}

export function preloadTownAssets(onProgress?: (loaded: number, total: number) => void): Promise<void> {
  const urls = Object.values(TOWN_ASSET_PATHS);
  let loaded = 0;
  return Promise.all(
    urls.map((u) =>
      loadImage(u).then(() => {
        loaded++;
        onProgress?.(loaded, urls.length);
      })
    )
  ).then(() => undefined);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = l - c / 2;
  let rn = 0, gn = 0, bn = 0;
  if (hn < 60) [rn, gn, bn] = [c, x, 0];
  else if (hn < 120) [rn, gn, bn] = [x, c, 0];
  else if (hn < 180) [rn, gn, bn] = [0, c, x];
  else if (hn < 240) [rn, gn, bn] = [0, x, c];
  else if (hn < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];
  return [
    Math.round(Math.min(255, Math.max(0, (rn + m) * 255))),
    Math.round(Math.min(255, Math.max(0, (gn + m) * 255))),
    Math.round(Math.min(255, Math.max(0, (bn + m) * 255))),
  ];
}

/**
 * Generates and caches a crisp recolored hair/head canvas with SEPARATE
 * hair color & eye color tinting while preserving skin tone and black outlines.
 */
export function getRecoloredHead(
  hairStyle: HairStyle,
  dir: Direction,
  hairColor: string,
  eyeColor: string
): HTMLCanvasElement | null {
  const key = `${hairStyle}:${dir}:${hairColor.toLowerCase()}:${eyeColor.toLowerCase()}`;
  const cached = recolorCache.get(key);
  if (cached) return cached;

  const src = `/assets/sprites/hair_${hairStyle}_${dir}.png`;
  const img = getCachedImage(src);
  if (!img) return null;

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  const [hr, hg, hb] = hexToRgb(hairColor);
  const [hairH, hairS, hairL] = rgbToHsl(hr, hg, hb);

  const [er, eg, eb] = hexToRgb(eyeColor);
  const [eyeH, eyeS, eyeL] = rgbToHsl(er, eg, eb);

  // Strict eye bounding region per hairstyle & direction so blue hair streaks NEVER shift eye color!
  const canHaveEyes = dir !== 'back';
  const eyeBandYMin = hairStyle === 'buzz' ? 0.50 : 0.56;
  const eyeBandYMax = hairStyle === 'buzz' ? 0.88 : hairStyle === 'long' ? 0.82 : 0.86;
  const eyeBandXMin = dir === 'front' ? 0.22 : dir === 'left' ? 0.14 : 0.55;
  const eyeBandXMax = dir === 'front' ? 0.78 : dir === 'left' ? 0.45 : 0.86;

  // Baseline luminance midpoint of source hair to preserve highlights/shadows naturally
  const baseHairMid = hairStyle === 'buzz' ? 0.34 : 0.76;

  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = d[i + 3];
      if (a < 30) continue;

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const [hue, sat, lum] = rgbToHsl(r, g, b);

      // 1. Preserve dark pixel outlines
      if (lum < 0.16) continue;

      // 2. Detect peach skin tone (warm red-orange-yellow, not vivid hair) & preserve it!
      const isSkin =
        (r > 185 &&
          g > 135 &&
          b > 110 &&
          r >= g &&
          g >= b * 0.92 &&
          r - b >= 14 &&
          r - b <= 95 &&
          hue >= 340) ||
        (hue >= 0 &&
          hue <= 42 &&
          r > 185 &&
          g > 138 &&
          lum > 0.63 &&
          lum < 0.95 &&
          sat < 0.68 &&
          r - b > 12);

      // Check pure white sclera inside eyes too (very low sat, very high lum in eye band)
      const inEyeZone =
        canHaveEyes &&
        ny >= eyeBandYMin &&
        ny <= eyeBandYMax &&
        x / w >= eyeBandXMin &&
        x / w <= eyeBandXMax;

      const isEyeIris =
        inEyeZone &&
        hue >= 190 &&
        hue <= 255 &&
        sat >= 0.40 &&
        lum >= 0.20 &&
        lum <= 0.85 &&
        b > r + 28;

      if (isEyeIris) {
        // Map iris brightness relative to typical iris mid (0.48)
        const targetL = Math.max(0.16, Math.min(0.88, eyeL * (lum / 0.50)));
        const targetS = Math.max(0.15, Math.min(1, eyeS * (0.75 + sat * 0.35)));
        const [nr, ng, nb] = hslToRgb(eyeH, targetS, targetL);
        d[i] = nr;
        d[i + 1] = ng;
        d[i + 2] = nb;
        continue;
      }

      // Preserve pure white eye glints inside the eye box
      if (inEyeZone && sat < 0.12 && lum > 0.86) continue;

      // Preserve warm face skin pixels (note: check ears on side views too!)
      if (isSkin && !(hue >= 190 && hue <= 265)) {
        // Avoid accidentally skipping warm-tinted hair near top crown on front/back
        const inFaceRegion =
          hairStyle === 'buzz'
            ? ny > 0.38
            : ny > 0.46;
        if (inFaceRegion) continue;
      }

      // 3. Recolor hair pixels!
      // All remaining pixels above eye-white/skin threshold are hair (silver-white + blue highlights or buzz slate)
      const isBlueStreak = hue >= 190 && hue <= 255 && sat >= 0.30;
      let relL = lum / baseHairMid;
      // Preserve crisp 3-tone shading relative to selected hair color
      let targetL = hairL * (0.48 + 0.58 * Math.min(1.35, relL));
      let targetS = hairS;
      let targetH = hairH;

      if (isBlueStreak && hairStyle !== 'buzz') {
        // Accent streaks become slightly deeper/richer shade of chosen hair color (or contrasting jewel tone)
        targetL = Math.max(0.14, hairL * 0.72 * Math.min(1.25, relL));
        targetS = Math.min(1, Math.max(0.28, hairS * 1.18 + 0.12));
        targetH = (hairH + 14) % 360;
      } else if (lum > 0.88 && hairStyle !== 'buzz') {
        // Crisp specular crown highlight
        targetL = Math.min(0.95, Math.max(hairL + 0.16, hairL * 1.24));
      }

      // Keep dark hair colors richly shaded instead of crushed flat
      if (hairL < 0.25) {
        targetL = Math.max(0.09, Math.min(0.45, hairL * (0.65 + relL * 0.65)));
      }

      const [nr, ng, nb] = hslToRgb(targetH, Math.min(1, Math.max(0, targetS)), Math.min(0.96, Math.max(0.08, targetL)));
      d[i] = nr;
      d[i + 1] = ng;
      d[i + 2] = nb;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  if (recolorCache.size > 160) {
    const firstKey = recolorCache.keys().next().value;
    if (firstKey) recolorCache.delete(firstKey);
  }
  recolorCache.set(key, canvas);
  return canvas;
}

/**
 * Draw modular character (body + recolored head) anchored at foot center (x, y).
 */
export function drawModularCharacter(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    charClass: CharacterClass;
    hairStyle: HairStyle;
    hairColor: string;
    eyeColor: string;
    dir: Direction;
    scale?: number;
    bobOffset?: number;
    tiltRad?: number;
    alpha?: number;
    drawShadow?: boolean;
    isMoving?: boolean;
    walkFrame?: number;
  }
) {
  const {
    x,
    y,
    charClass,
    hairStyle,
    hairColor,
    eyeColor,
    dir,
    scale = 1,
    bobOffset = 0,
    tiltRad = 0,
    alpha = 1,
    drawShadow = true,
    isMoving = false,
    walkFrame = 0,
  } = opts;

  const frameIdx = ((Math.floor(walkFrame) % 4) + 4) % 4;
  const walkImg = isMoving
    ? getCachedImage(`/assets/sprites/${charClass}_walk_${dir}_${frameIdx}.png`)
    : null;
  const useWalk = Boolean(walkImg);
  const anchor = useWalk ? WALK_BODY_ANCHORS[charClass][dir] : BODY_ANCHORS[charClass][dir];
  const bodyImg = walkImg ?? getCachedImage(`/assets/sprites/${charClass}_${dir}.png`);
  const headCanvas = getRecoloredHead(hairStyle, dir, hairColor, eyeColor);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;

  // Ground shadow directly under feet
  if (drawShadow) {
    ctx.fillStyle = 'rgba(18, 14, 10, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y - 2 * scale, 22 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(x, y + bobOffset * scale);
  if (tiltRad !== 0) ctx.rotate(tiltRad);

  const bH = anchor.bodyHeight * scale;
  let bW = bH * 0.9;
  if (bodyImg) {
    bW = (bodyImg.naturalWidth / bodyImg.naturalHeight) * bH;
    ctx.drawImage(bodyImg, -bW / 2, -bH, bW, bH);
  } else {
    // Minimal fallback while image loads
    ctx.fillStyle = charClass === 'warrior' ? '#b8322a' : charClass === 'mage' ? '#2c6dd4' : '#2e9e56';
    ctx.fillRect(-16 * scale, -bH * 0.75, 32 * scale, bH * 0.75);
  }

  if (headCanvas) {
    const hW = anchor.headWidth * scale;
    const hH = (headCanvas.height / headCanvas.width) * hW;
    const neckX = anchor.hx * bW;
    const neckY = -anchor.hy * bH;
    // Center head slightly above neck anchor so chin tucks neatly into the collar!
    const drawY = neckY - hH * (0.86 + HAIR_Y_ADJUST[hairStyle]);
    const headBob = Math.sin(bobOffset * 0.8) * 0.5 * scale;
    ctx.drawImage(headCanvas, neckX - hW / 2, drawY + headBob, hW, hH);
  }

  ctx.restore();
}

/**
 * Render a front-facing portrait data URL for HUD/Menu cards.
 */
export function renderPortraitToCanvas(
  canvas: HTMLCanvasElement,
  hairStyle: HairStyle,
  hairColor: string,
  eyeColor: string
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  const head = getRecoloredHead(hairStyle, 'front', hairColor, eyeColor);
  if (!head) return;
  const size = Math.min(canvas.width, canvas.height) * 0.94;
  const aspect = head.width / head.height;
  const w = aspect >= 1 ? size : size * aspect;
  const h = aspect >= 1 ? size / aspect : size;
  ctx.drawImage(head, (canvas.width - w) / 2, (canvas.height - h) / 2 + 2, w, h);
}
