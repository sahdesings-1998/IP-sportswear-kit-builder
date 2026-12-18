import './kit-engine/logo-config.js';
import './kit-engine/image-clean.js';
import './kit-engine/sponsor-colour.js';
import './kit-engine/render.js';
import './kit-engine/sport-state.js';
import './kit-engine/designs-football.js';
import './kit-engine/designs-rugby.js';
import './kit-engine/designs-cricket.js';
import './kit-engine/designs-hockey.js';
import './kit-engine/design-registry.js';

const R = window.KitRender;
const S = window.SportState;
const DR = window.DesignRegistry;
const IC = window.ImageClean;

let registryCache = null;
function getRegistry() {
  if (!registryCache) {
    registryCache = DR.registry();
  }
  return registryCache;
}

export const PALETTE = R.PALETTE;

export function isPaleHex(hex) {
  return S.isPale(hex);
}

export function getColourName(hex) {
  if (!hex) return 'Brochure colour';
  if (hex.toLowerCase() === '#ffffff') return 'White';
  const match = PALETTE.find((p) => p.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.name : 'Custom colour';
}

const imageCache = new Map();
export function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = (err) => {
          imageCache.delete(src);
          reject(err);
        };
        img.src = src;
      })
    );
  }
  return imageCache.get(src);
}

let logosPromise = null;
export function loadBrandLogos() {
  if (!logosPromise) {
    const files = window.IPSPORTS_LOGO_FILES;
    logosPromise = Promise.all([
      loadImage(files.white.src).then((img) => ({ img, crop: files.white.crop })),
      loadImage(files.dark.src).then((img) => ({ img, crop: files.dark.crop }))
    ])
      .then(([white, dark]) => ({ white, dark }))
      .catch(() => null);
  }
  return logosPromise;
}

const templateCache = new Map();
export function loadTemplate(template, view, thumb = false) {
  const key = `${template}:${view}:${thumb ? 'thumb' : 'full'}`;
  if (!templateCache.has(key)) {
    templateCache.set(
      key,
      (async () => {
        if (thumb) {
          return R.scaledTemplate(await loadTemplate(template, view, false), 560);
        }
        const files = DR.templateFiles(template);
        let image;
        let shown = view;
        try {
          image = await loadImage(files[view]);
        } catch {
          if (view === 'front') throw new Error(`Missing template: ${files.front}`);
          shown = 'front';
          image = await loadImage(files.front);
        }
        const c = document.createElement('canvas');
        c.width = image.width;
        c.height = image.height;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);
        const t = R.prepareTemplate(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        t.view = shown;
        return t;
      })().catch((err) => {
        templateCache.delete(key);
        throw err;
      })
    );
  }
  return templateCache.get(key);
}

function getEngineDesign(sportSlug, designIdentifier) {
  const reg = getRegistry();
  const list = reg[sportSlug]?.designs || [];
  return list.find((d) => d.id === designIdentifier) || list[0] || null;
}

function getGeometryFor(template) {
  const reg = getRegistry();
  for (const sport of S.SPORTS) {
    const t = reg[sport]?.templates?.[template];
    if (t && t.geometry) return t;
  }
  return R.GEOMETRY?.[template] ? { geometry: R.GEOMETRY[template] } : null;
}

/**
 * Cleans white/solid background from an uploaded badge or sponsor image
 * without altering the original File object.
 */
export async function cleanUploadedImage(objectUrl, kind = 'badge') {
  const img = await loadImage(objectUrl);
  const maxDim = 900;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const box = IC.cleanPixels(imgData.data, w, h, { kind });
  ctx.putImageData(imgData, 0, 0);

  const out = document.createElement('canvas');
  out.width = Math.max(1, box.width);
  out.height = Math.max(1, box.height);
  out.getContext('2d').drawImage(c, box.x, box.y, box.width, box.height, 0, 0, out.width, out.height);

  const cleanedImg = new Image();
  cleanedImg.src = out.toDataURL('image/png');
  await new Promise((res) => {
    cleanedImg.onload = res;
    cleanedImg.onerror = res;
  });

  return {
    cleanedImg,
    removedBackground: box.removed > 0
  };
}

const thumbCache = new Map();
export async function renderDesignThumbnail(canvas, designDoc, sportSlug, kitType = 'outfield') {
  if (!canvas || !designDoc) return;
  const engineDesign = getEngineDesign(sportSlug, designDoc.designIdentifier);
  if (!engineDesign) return;

  const isKeeper = sportSlug === 'football' && kitType === 'goalkeeper' && designDoc.goalkeeperAllowed;
  const templateName = isKeeper ? `${sportSlug}-goalkeeper` : sportSlug;
  const geom = getGeometryFor(templateName);
  if (!geom) return;

  const way = isKeeper
    ? (designDoc.goalkeeperColourways?.[0] || designDoc.colourways?.[0])
    : designDoc.colourways?.[0];

  const kit = {
    sport: sportSlug,
    design: engineDesign.id,
    template: templateName,
    kitType: isKeeper ? 'goalkeeper' : 'outfield',
    collar: engineDesign.collar || 'crew',
    main: way?.main || '#1246b8',
    contrast: way?.contrast || '#f7f7f5',
    trim: way?.trim || '#f7f7f5',
    shorts: way?.shorts || '#17181a',
    socks: way?.socks || '#1246b8',
    numberColour: way?.numberColour || '#ffffff'
  };

  if (designDoc.whites && !isKeeper) {
    kit.main = '#f7f7f5';
    kit.shorts = '#f7f7f5';
  }

  const cacheKey = `${sportSlug}|${kit.kitType}|${engineDesign.id}|${kit.main}|${kit.contrast}|${kit.trim}|${kit.shorts}|${kit.socks}`;
  let thumbCanvas = thumbCache.get(cacheKey);

  if (!thumbCanvas) {
    const viewKey = engineDesign.collar === 'v' && !isKeeper ? 'v' : 'front';
    const tmpl = await loadTemplate(templateName, viewKey, true);
    const logos = await loadBrandLogos();

    const src = document.createElement('canvas');
    src.width = tmpl.w;
    src.height = tmpl.h;
    const sctx = src.getContext('2d', { willReadFrequently: true });
    sctx.scale(tmpl.w / 800, tmpl.w / 800);
    R.drawFront(sctx, kit, engineDesign, { sponsors: {} }, logos, tmpl, geom.geometry, geom.seams);
    thumbCanvas = R.downscaleTo(src, 400, 760);
    thumbCache.set(cacheKey, thumbCanvas);
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(thumbCanvas, 0, 0, canvas.width, canvas.height);
}

/**
 * Renders the full 800x1520 live kit preview (front or back) onto the target canvas,
 * including custom badge/sponsor position & scale offsets.
 */
export async function renderMainKitPreview(canvas, { sportSlug, designDoc, kitState, view = 'front' }) {
  if (!canvas || !designDoc || !kitState) return;
  const engineDesign = getEngineDesign(sportSlug, designDoc.designIdentifier);
  if (!engineDesign) return;

  const isKeeper =
    sportSlug === 'football' &&
    kitState.kitType === 'goalkeeper' &&
    designDoc.goalkeeperAllowed;

  const templateName = isKeeper ? `${sportSlug}-goalkeeper` : sportSlug;
  const geom = getGeometryFor(templateName);
  if (!geom) return;

  const colours = isKeeper ? kitState.goalkeeperColours : kitState.colours;
  const kit = {
    sport: sportSlug,
    design: engineDesign.id,
    template: templateName,
    kitType: isKeeper ? 'goalkeeper' : 'outfield',
    collar: engineDesign.collar || 'crew',
    main: colours.main,
    contrast: colours.contrast,
    trim: colours.trim,
    shorts: colours.shorts,
    socks: colours.socks,
    numberColour: colours.numberColour
  };

  if (designDoc.whites && !isKeeper) {
    kit.main = '#f7f7f5';
    kit.shorts = '#f7f7f5';
  }

  const tmplView =
    view === 'back'
      ? 'back'
      : engineDesign.collar === 'v' && !isKeeper
      ? 'v'
      : 'front';

  const [tmpl, logos] = await Promise.all([
    loadTemplate(templateName, tmplView, false),
    loadBrandLogos()
  ]);

  // Build artwork object for KitRender
  // If badge has custom placement/offset, we can pass null to KitRender when using custom offset or back placement,
  // and draw it with exact position/scale right after so positioning/resizing works smoothly!
  const hasCustomBadgeTransform =
    kitState.badge?.cleanedImg &&
    (kitState.badge.placement === 'back' ||
      kitState.badge.positionX !== 0 ||
      kitState.badge.positionY !== 0 ||
      kitState.badge.scale !== 1);

  const sponsorsForRender = {};
  const customOffsetSponsors = [];

  for (const [spot, sp] of Object.entries(kitState.sponsors || {})) {
    if (!sp?.cleanedImg) continue;
    if (sp.positionX !== 0 || sp.positionY !== 0 || sp.scale !== 1) {
      customOffsetSponsors.push({ spot, ...sp });
    } else {
      sponsorsForRender[spot] = { img: sp.cleanedImg, mode: sp.colourMode || 'auto' };
    }
  }

  const art = {
    badge: hasCustomBadgeTransform ? null : kitState.badge?.cleanedImg || null,
    badgeName: kitState.badgeName || '',
    backName: sportSlug === 'cricket' ? kitState.backName || '' : '',
    number: kitState.backNumber ?? '10',
    shortsBadge: sportSlug === 'cricket' ? false : Boolean(kitState.shortsBadge),
    sponsors: sponsorsForRender,
    treatments: {}
  };

  canvas.width = 800;
  canvas.height = 1520;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, 800, 1520);

  if (view === 'back') {
    R.drawBack(ctx, kit, engineDesign, art, logos, tmpl, geom.geometry, geom.seams);
  } else {
    R.drawFront(ctx, kit, engineDesign, art, logos, tmpl, geom.geometry, geom.seams);
  }

  // Draw custom-positioned/scaled badge if needed
  if (hasCustomBadgeTransform && kitState.badge?.cleanedImg) {
    const badgePlacement = kitState.badge.placement || 'front';
    if (badgePlacement === view) {
      const img = kitState.badge.cleanedImg;
      const baseX = view === 'front' ? 472 : 400;
      const baseY = view === 'front' ? 216 : 145;
      const maxDim = 56 * (kitState.badge.scale || 1);
      const ratio = Math.min(maxDim / img.width, maxDim / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      const cx = baseX + (kitState.badge.positionX || 0);
      const cy = baseY + (kitState.badge.positionY || 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
    }
  }

  // Draw custom-positioned/scaled sponsors
  const SPOT_ANCHORS = {
    centre: { view: 'front', x: 400, y: 315, w: 170, h: 74 },
    rightChest1: { view: 'front', x: 325, y: 215, w: 72, h: 38 },
    rightChest2: { view: 'front', x: 325, y: 260, w: 72, h: 34 },
    lowerFront: { view: 'front', x: 400, y: 515, w: 160, h: 58 },
    leftSleeve: { view: 'front', x: 604, y: 262, w: 62, h: 34 },
    rightSleeve: { view: 'front', x: 196, y: 262, w: 62, h: 34 },
    upperBack: { view: 'back', x: 400, y: 185, w: 150, h: 54 },
    lowerBack: { view: 'back', x: 400, y: 545, w: 165, h: 62 }
  };

  for (const sp of customOffsetSponsors) {
    const anchor = SPOT_ANCHORS[sp.spot];
    if (!anchor || anchor.view !== view) continue;
    const img = sp.cleanedImg;
    const s = sp.scale || 1;
    const ratio = Math.min((anchor.w * s) / img.width, (anchor.h * s) / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    const cx = anchor.x + (sp.positionX || 0);
    const cy = anchor.y + (sp.positionY || 0);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (sp.colourMode === 'white' || sp.colourMode === 'black') {
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(dw));
      off.height = Math.max(1, Math.round(dh));
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, off.width, off.height);
      octx.globalCompositeOperation = 'source-in';
      octx.fillStyle = sp.colourMode === 'white' ? '#ffffff' : '#111111';
      octx.fillRect(0, 0, off.width, off.height);
      ctx.drawImage(off, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
    }
    ctx.restore();
  }

  return art.treatments;
}
