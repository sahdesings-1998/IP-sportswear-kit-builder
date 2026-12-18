/* IPSPORTS cricket: one tall ghost-mannequin template (polo shirt and
   long trousers, public/assets/cricket-template-front/back.webp,
   1120x2128) and the five IPSPORTS brochure designs plus whites as
   recolourable pattern functions. 800x1520 template space throughout,
   per DESIGN-INTERFACE.md. Patterns read only kit main/contrast/trim,
   so every design works in the full palette; brochure colourways are
   one-tap defaults. No logo, badge, number or name is baked in: the
   template is blank and core places all artwork from the one measured
   geometry below, so the badge lands in exactly the same place on
   every design and colour. Cricket "shorts" means trousers; trousers
   carry no marks. */
(function (root) {
  root.IPSPORTS_DESIGNS = root.IPSPORTS_DESIGNS || {};

  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function mod(n, m) { return ((n % m) + m) % m; }
  /* Deterministic facet hash, never Math.random. */
  function hash(i, j) {
    let n = (i * 374761393 + j * 668265263) | 0;
    n = (n ^ (n >> 13)) | 0; n = (n * 1274126177) | 0;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }
  /* Body only: inside the raglan seams and inside the torso silhouette,
     so a body pattern can never be sliced through a sleeve. */
  function inBody(H, x, y, view) { return x > 228 && x < 572 && H.body(x, y, view); }
  /* Distance to a tapered slash segment; returns width left, or -1. */
  function slash(px, y, x1, y1, x2, y2, w) {
    const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
    let t = ((px - x1) * dx + (y - y1) * dy) / L;
    if (t < 0 || t > 1) return -1;
    const d = Math.abs((px - x1) * dy - (y - y1) * dx) / Math.sqrt(L);
    return Math.pow(Math.sin(Math.PI * t), 0.65) * w + 0.6 - d;
  }

  /* Crisp sublimation artwork, 16 Dec 2026 (James: "colours just
     plonked on kits, fuzzy edges"). No noise mottling, soft alpha
     fades or speckle: large hard-edged facets with printed crack
     lines, solid wave bands with trim pinlines, a real diamond
     jacquard and solid diagonals, all at a scale that survives a
     phone. The one gradient (The Oval) is the brochure's own, smooth
     and broken up by the template's fabric grain. Tonal inks derive
     from the chosen colour, so dark, pale and vibrant palette
     colours all read. */
  const lum = c => (0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]) / 255;
  const darken = (c,t) => mix(c,[7,7,10],t);
  const lighten = (c,t) => mix(c,[255,255,255],t);
  const ink = (c,t) => lum(c) < 0.17 ? lighten(c,t) : darken(c,t);
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i=0, j=pts.length-1; i<pts.length; j=i++) {
      const [xi,yi]=pts[i], [xj,yj]=pts[j];
      if (((yi>y) !== (yj>y)) && x < (xj-xi)*(y-yi)/(yj-yi)+xi) inside = !inside;
    }
    return inside;
  }
  /* Large crystal facets: long triangular shards,
     every one a solid polygon with a hard crack line where two meet. Deterministic, never random. */
  function facets(x, y, cw, ch, seed) {
    const j = Math.floor(y/ch);
    x += (Math.abs(j)%2) * cw * 0.37;
    const i = Math.floor(x/cw), lu = x-i*cw, lv = y-j*ch;
    const fu = lu/cw, fv = lv/ch;
    const diag = hash(i+seed, j*3) > 0.5;
    const tri = diag ? fu+fv > 1 : fu > fv;
    const dd = (diag ? Math.abs(fu+fv-1) : Math.abs(fu-fv))
             / Math.hypot(1/cw, 1/ch);
    return [Math.min(lu, cw-lu, lv, ch-lv, dd),
            hash(i*7+seed+(tri?13:0), j*11+3), (j+0.5)*ch];
  }
  function diamond(x, y, w, h) {
    let best = 9;
    const j0 = Math.round(y/h);
    for (let j=j0-1; j<=j0+1; j++) {
      const cy = j*h, off = (Math.abs(j)%2)*w/2, i0 = Math.round((x-off)/w);
      for (let i=i0-1; i<=i0+1; i++) {
        const r = Math.abs(x-(i*w+off))/(w/2) + Math.abs(y-cy)/(h/2);
        if (r < best) best = r;
      }
    }
    return best;
  }
  function jacquard(colour, x, y, w, h) {
    const r = diamond(x, y, w, h);
    if (Math.abs(r-1) < 0.095) return ink(colour, 0.30);
    if (Math.abs(r-0.64) < 0.080) return ink(colour, 0.21);
    if (r < 0.18) return ink(colour, 0.17);
    return colour;
  }
  /* Lord's detached splinters in (along, across) band coordinates. */
  const SPLINTERS = [
    [[96,-128],[150,-104],[118,-84]], [[210,118],[268,96],[238,140]],
    [[330,-132],[388,-108],[350,-86]], [[452,116],[512,92],[482,138]],
    [[560,-118],[612,-96],[578,-76]], [[60,104],[112,86],[88,126]]
  ];

  root.IPSPORTS_DESIGNS.cricket = {
    templates: {
      cricket: {
        /* Measured once, 16 Dec 2026, on the cricket template itself
           (mask rows and grid zooms, 800x1520 space): collar top 43,
           torso 242-556 at the chest, polo placket to 246, shirt hem
           688, trouser waistband 705 to ankle hems 1478, back collar
           band to 73. Front and back were generated as one kit and
           measure to the same torso, hem and trouser lines. Badge and
           brand centres are a quarter of the chest width either side
           of centre front, level, clear of the polo collar points. */
        geometry: {
          cf: 400, cw: 313, logoX: 322, logoY: 192, collarBase: 130,
          placketBottom: 246, hem: 688,
          backCollar: 73, backHem: 688, backCf: 400, backCw: 313,
          pxPerCm: 8.5,
          sleeves: {
            right: { x: 180, y: 255, w: 93, h: 72, angle: 0.28 },
            left: { x: 620, y: 255, w: 93, h: 72, angle: 0.28 }
          }
          /* No shorts object: cricket trousers carry no marks. */
        },
        /* Raglan stitch lines traced on this template, each side and
           view separately; below the armpit the curve runs down the
           gap between sleeve and torso. */
        seams: {
          front: {
            left: [[70, 310], [90, 300], [115, 282], [145, 262], [180, 248], [220, 240], [265, 236], [310, 238], [360, 242]],
            right: [[70, 492], [90, 502], [115, 520], [145, 540], [180, 553], [220, 561], [265, 565], [310, 563], [360, 559]]
          },
          v: {
            left: [[70, 310], [90, 300], [115, 282], [145, 262], [180, 248], [220, 240], [265, 236], [310, 238], [360, 242]],
            right: [[70, 492], [90, 502], [115, 520], [145, 540], [180, 553], [220, 561], [265, 565], [310, 563], [360, 559]]
          },
          back: {
            left: [[68, 306], [90, 294], [120, 276], [155, 258], [195, 246], [240, 238], [290, 236], [360, 242]],
            right: [[68, 496], [90, 508], [120, 526], [155, 544], [195, 556], [240, 564], [290, 565], [360, 559]]
          }
        }
      }
    },
    designs: [
      {
        id: 'lords', name: "Lord's",
        defaults: { main: '#101d42', contrast: '#00a9ce', trim: '#00a9ce', shorts: '#101d42', socks: '#101d42' },
        colourways: [
          { id: 'a', name: 'Navy / Cyan', main: '#101d42', contrast: '#00a9ce', trim: '#00a9ce', shorts: '#101d42', socks: '#101d42' },
          { id: 'b', name: 'Maroon / Gold', main: '#6d1220', contrast: '#c9a227', trim: '#c9a227', shorts: '#6d1220', socks: '#6d1220' },
          { id: 'c', name: 'Royal / Silver', main: '#1246b8', contrast: '#d7dbe0', trim: '#f7f7f5', shorts: '#1246b8', socks: '#1246b8' }
        ],
        /* Crystal diagonal: a shattered band from the wearer's left
           shoulder to the right hip, body only, plain sleeves. Large
           solid facets, lightest down the middle, hard crack lines
           between them, a jagged shattered edge and detached
           splinters - the brochure graphic as clean print artwork,
           not a straight sash of tiny triangles. Physical x, so the
           back is the same garment. */
        pattern(kit, x, y, view, H) {
          if (!inBody(H, x, y, view)) return [H.main, 1];
          const px = H.px(x, view);
          const dx = -240, dy = 630, L = 674.2;
          const u = ((px-515)*dx + (y-70)*dy) / L;       // along
          const v = ((px-515)*dy - (y-70)*dx) / L;       // across
          const step = Math.floor(u/54);
          const jag = (hash(step, v<0?7:13) - 0.5) * 38;
          const hw = 56 + 38*Math.sin(Math.PI*clamp(u/L,0,1)) + jag;
          const splinter = SPLINTERS.some(t => inPoly(u, v, t));
          if (!splinter && (u < -6 || u > L+6 || Math.abs(v) > hw)) return [H.main, 1];
          const [edge, h, seedV] = facets(u, v+200, 96, 44, 31);
          if (edge < 1.7) return [darken(H.main, 0.25), 1];
          if (splinter) return [mix(H.main, H.contrast, 0.78), 1];
          if (h > 0.87) return [lighten(H.contrast, 0.42), 1];
          const levels = [0.20, 0.36, 0.52, 0.68, 0.84, 1.0];
          const idx = clamp(Math.floor(h*4.4 + (1-Math.abs(seedV-200)/115)*1.8), 0, 5);
          return [mix(H.main, H.contrast, levels[idx]), 1];
        }
      },
      {
        id: 'oval', name: 'The Oval',
        defaults: { main: '#087a3e', contrast: '#c9a227', trim: '#17181a', shorts: '#087a3e', socks: '#087a3e' },
        colourways: [
          { id: 'a', name: 'Green / Gold', main: '#087a3e', contrast: '#c9a227', trim: '#17181a', shorts: '#087a3e', socks: '#087a3e' },
          { id: 'b', name: 'Black / Red', main: '#3a3d40', contrast: '#c8102e', trim: '#17181a', shorts: '#17181a', socks: '#17181a' },
          { id: 'c', name: 'Sky / Navy', main: '#5aa9e6', contrast: '#f7f7f5', trim: '#101d42', shorts: '#101d42', socks: '#101d42' }
        ],
        /* The brochure gradient, main at the chest deepening to the
           trim colour at the hem, trim raglan sleeves, and two
           clusters of tapered contrast slashes - one rising to the
           chest, one falling to the hem - ending at the seams. */
        pattern(kit, x, y, view, H) {
          if (!inBody(H, x, y, view)) return [H.trim, 1];
          const px = H.px(x, view);
          if (slash(px, y, 252, 392, 404, 202, 10) > 0 ||
              slash(px, y, 275, 411, 395, 261, 6) > 0 ||
              slash(px, y, 232, 376, 350, 228, 4.5) > 0 ||
              slash(px, y, 552, 356, 398, 548, 10) > 0 ||
              slash(px, y, 548, 410, 372, 628, 7) > 0 ||
              slash(px, y, 520, 330, 430, 442, 4.5) > 0) return [H.contrast, 1];
          const t = clamp((y-240)/430, 0, 1);
          return [mix(H.main, H.trim, 0.94*t*t*(3-2*t)), 1];
        }
      },
      {
        id: 'eden-gardens', name: 'Eden Gardens',
        defaults: { main: '#c8102e', contrast: '#6d1220', trim: '#c9a227', shorts: '#c8102e', socks: '#c8102e' },
        colourways: [
          { id: 'a', name: 'Red', main: '#c8102e', contrast: '#6d1220', trim: '#c9a227', shorts: '#c8102e', socks: '#c8102e' },
          { id: 'b', name: 'Royal', main: '#1246b8', contrast: '#00a9ce', trim: '#f7f7f5', shorts: '#1246b8', socks: '#1246b8' },
          { id: 'c', name: 'Black', main: '#17181a', contrast: '#5b2a86', trim: '#d7dbe0', shorts: '#17181a', socks: '#17181a' }
        ],
        /* Flowing waves as solid printed bands: main, a trim pinline,
           contrast with two inner lines, a deep contrast band, a trim
           pinline and a blended band, sweeping in an S from shoulder
           to hem. Every boundary hard; plain sleeves. */
        pattern(kit, x, y, view, H) {
          if (!inBody(H, x, y, view)) return [H.main, 1];
          const px = H.px(x, view);
          const s = px + 0.52*y + 88*Math.sin((y-60)/178 - 0.4);
          const ph = mod(s-120, 224);
          if (ph < 84) return [H.main, 1];
          if (ph < 88.5) return [H.trim, 1];
          if (ph < 150) {
            if ((ph>104 && ph<107.5) || (ph>126 && ph<129.5))
              return [mix(H.contrast, H.main, 0.45), 1];
            return [H.contrast, 1];
          }
          if (ph < 178) return [darken(H.contrast, 0.38), 1];
          if (ph < 182.5) return [H.trim, 1];
          return [mix(H.main, H.contrast, 0.35), 1];
        }
      },
      {
        id: 'mcg', name: 'MCG',
        defaults: { main: '#087a3e', contrast: '#c9a227', trim: '#087a3e', shorts: '#087a3e', socks: '#087a3e' },
        colourways: [
          { id: 'a', name: 'Green / Gold', main: '#087a3e', contrast: '#c9a227', trim: '#087a3e', shorts: '#087a3e', socks: '#087a3e' },
          { id: 'b', name: 'White / Royal', main: '#f7f7f5', contrast: '#1246b8', trim: '#1246b8', shorts: '#f7f7f5', socks: '#f7f7f5' },
          { id: 'c', name: 'Black / Gold', main: '#17181a', contrast: '#c9a227', trim: '#17181a', shorts: '#17181a', socks: '#17181a' }
        ],
        /* Contrast raglan sleeves cut on the traced seam, diamond
           jacquard body at a real woven scale in a tonal ink of the
           main colour, so it reads in white, green, black and every
           vibrant palette colour. */
        pattern(kit, x, y, view, H) {
          if (!inBody(H, x, y, view)) return [H.contrast, 1];
          return [jacquard(H.main, H.px(x, view), y, 44, 58), 1];
        }
      },
      {
        id: 'newlands', name: 'Newlands',
        defaults: { main: '#1246b8', contrast: '#c8102e', trim: '#f7f7f5', shorts: '#1246b8', socks: '#1246b8' },
        colourways: [
          { id: 'a', name: 'Royal / Red', main: '#1246b8', contrast: '#c8102e', trim: '#f7f7f5', shorts: '#1246b8', socks: '#1246b8' },
          { id: 'b', name: 'Black / Orange', main: '#17181a', contrast: '#f26419', trim: '#777d84', shorts: '#17181a', socks: '#17181a' },
          { id: 'c', name: 'Emerald / White', main: '#087a3e', contrast: '#f7f7f5', trim: '#bcd8cc', shorts: '#087a3e', socks: '#087a3e' }
        ],
        /* One bold diagonal across the whole shirt, sleeves included:
           a trim pinline on the join and the brochure's band
           on the contrast side with three solid pinlines along it.
           Physical x, so front and back are the same garment: the
           contrast sleeve stays on the wearer's left. */
        pattern(kit, x, y, view, H) {
          const px = H.px(x, view);
          const d = (y + 1.74*(px-400) - 409) / 2.00;
          if (Math.abs(d) < 4) return [H.trim, 1];
          if (d < 0) return [H.main, 1];
          if (d < 42) {
            if (Math.abs(d-14) < 2.6 || Math.abs(d-25) < 2.6 || Math.abs(d-36) < 2.6)
              return [mix(H.contrast, H.trim, 0.68), 1];
            return [mix(H.contrast, H.trim, 0.26), 1];
          }
          return [H.contrast, 1];
        }
      },
      {
        id: 'whites', name: 'Whites', whites: true,
        defaults: { main: '#f7f7f5', contrast: '#f7f7f5', trim: '#f7f7f5', shorts: '#f7f7f5', socks: '#f7f7f5' },
        colourways: [
          { id: 'a', name: 'Whites', main: '#f7f7f5', contrast: '#f7f7f5', trim: '#f7f7f5', shorts: '#f7f7f5', socks: '#f7f7f5' }
        ],
        /* Proper whites: plain polo shirt and trousers. Core keeps the
           main white; the trim control colours the collar, cuff bands
           and trouser side stripe only. */
        pattern(kit, x, y, view, H) { return [H.main, 1]; }
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
