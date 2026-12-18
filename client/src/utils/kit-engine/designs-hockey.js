/* IPSPORTS hockey: one tall ghost-mannequin template (front/back,
   public/assets/hockey-template-*.webp, native 1120x2128) and the five
   brochure designs as recolourable per-pixel patterns in 800x1520
   space, per DESIGN-INTERFACE.md. Brochure designs and colourways only;
   no baked logo, badge, number or sponsor, and no hard-coded brochure
   colour in any pattern - main/contrast/trim/shorts/socks all recolour
   from the palette. Fabric folds, mesh grain, seams and shading are the
   template's own, kept by core's recolour.
   Geometry measured once on this template (16 Dec 2026): front torso
   251-548 at the chest, collar base 114, hem 656; back collar 66, hem
   675; shorts hem 1006, side seams 236/563 at mark height. Raglan seams
   traced on the stitching on grid zooms, each side and view separately.
   Goalkeeper and skort stay text/enquiry options: no long-sleeve hockey
   template and no skort render were invented. */
(function (root) {
  root.IPSPORTS_DESIGNS = root.IPSPORTS_DESIGNS || {};

  /* Deterministic cell hash, 0..1. No Math.random. */
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = (n ^ (n >> 13)) | 0; n = Math.imul(n, 1274126177);
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }
  /* Crisp sublimation artwork, 16 Dec 2026 (James: "colours just
     plonked on kits, fuzzy edges"). No noise mottling, dotted
     halftone speckle or soft fades: large solid facets with hard
     crack lines, a triangular lattice, constant-width tonal
     contours and solid panels, all at a scale that survives a phone.
     The one gradient (Amstelveen) is the brochure's own, with hard
     geometric facets over it. Tonal inks derive from the chosen
     colour, so dark, pale and vibrant palette colours all read. */
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  }
  const mod = (n,m) => ((n%m)+m)%m;
  const lum = c => (0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]) / 255;
  const darken = (c,t) => mix(c,[7,7,10],t);
  const lighten = (c,t) => mix(c,[255,255,255],t);
  const ink = (c,t) => lum(c) < 0.17 ? lighten(c,t) : darken(c,t);
  const tonal = (c,t) => lum(c) < 0.17 ? lighten(c,t*0.55) : darken(c,t);
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i=0, j=pts.length-1; i<pts.length; j=i++) {
      const [xi,yi]=pts[i], [xj,yj]=pts[j];
      if (((yi>y) !== (yj>y)) && x < (xj-xi)*(y-yi)/(yj-yi)+xi) inside = !inside;
    }
    return inside;
  }
  /* Large shattered facets: long triangular shards,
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
  /* Constant-width contour lines: level sets of a smooth flow field
     with hand-placed hills, distance divided by the field's own
     gradient so a line never thickens into a blob. */
  const HILLS = [[330,220,150,82],[510,350,-155,86],[360,520,150,88],
    [550,600,115,74],[200,410,-110,74],[470,120,-90,66],[160,170,90,68]];
  function contour(x, y) {
    const fn = (a,b) => {
      let f = b + 0.16*a + 36*Math.sin(a/82+2.4) + 16*Math.sin(a/36+5.0)
                + 22*Math.sin((a-b)/138+2.4);
      for (const [cx,cy,amp,r] of HILLS) {
        const dx=a-cx, dy=b-cy; f += amp*Math.exp(-(dx*dx+dy*dy)/(2*r*r));
      }
      return f;
    };
    const f = fn(x,y), gx = (fn(x+2,y)-f)/2, gy = (fn(x,y+2)-f)/2;
    const g = Math.max(0.12, Math.hypot(gx,gy)), r = mod(f,15);
    return [Math.min(r,15-r)/g, Math.round(f/15)];
  }
  const SLASH = [[246,232],[330,222],[430,208],[554,200],[554,234],
    [440,250],[340,274],[246,294]];
  const rot = (x,y) => [x*0.82+y*0.57, -x*0.57+y*0.82+400];
  function hemOf(H, view) { return view === 'back' ? H.backHem : H.hem; }

  root.IPSPORTS_DESIGNS.hockey = {
    templates: {
      hockey: {
        geometry: {
          cf: 399, cw: 297, logoX: 325, logoY: 172, collarBase: 114,
          placketBottom: 148, hem: 656, backCollar: 66, backHem: 675,
          backCf: 400, backCw: 303, pxPerCm: 8.46, numberTop: 193,
          sleeves: {
            right: { x: 199, y: 228, w: 86, h: 62, angle: 0.34 },
            left: { x: 600, y: 228, w: 86, h: 62, angle: 0.34 }
          },
          shorts: { rightSeam: 236, leftSeam: 563, hem: 1006, legW: 150 }
        },
        seams: {
          front: {
            left: [[76, 324], [89, 302], [112, 271], [134, 251], [161, 238], [197, 233], [250, 244], [304, 251], [360, 252]],
            right: [[76, 476], [89, 498], [112, 529], [134, 549], [161, 562], [197, 567], [250, 556], [304, 549], [360, 548]]
          },
          back: {
            left: [[67, 320], [89, 289], [116, 260], [143, 238], [179, 227], [232, 233], [304, 247], [360, 250]],
            right: [[67, 480], [89, 511], [116, 540], [143, 562], [179, 573], [232, 567], [304, 553], [360, 550]]
          }
        }
      }
    },
    designs: [
      {
        id: 'lee-valley', name: 'Lee Valley', collar: 'crew',
        defaults: { main: '#c8102e', contrast: '#f7f7f5', trim: '#c8102e', shorts: '#f7f7f5', socks: '#c8102e' },
        colourways: [
          { id: 'a', name: 'Red / White', main: '#c8102e', contrast: '#f7f7f5', trim: '#c8102e', shorts: '#f7f7f5', socks: '#c8102e' },
          { id: 'b', name: 'Royal / Black', main: '#1246b8', contrast: '#17181a', trim: '#1246b8', shorts: '#17181a', socks: '#1246b8' },
          { id: 'c', name: 'Green / White', main: '#087a3e', contrast: '#f7f7f5', trim: '#087a3e', shorts: '#f7f7f5', socks: '#087a3e' }
        ],
        /* Brochure: all-over shattered facets in solid tonal steps
           with dark crack lines, and a tapering contrast slash across
           the upper chest, itself cracked through with main-colour
           lines. Body slash ends at the seams and stays on the same
           physical side on the back. */
        pattern(kit, x, y, view, H) {
          const px = H.px(x, view);
          if (H.body(x, y, view) && inPoly(px, y, SLASH)) {
            const [ru, rv] = rot(px, y);
            const [edge, h] = facets(ru, rv, 64, 34, 53);
            if (edge < 1.7) return [H.main, 1];
            return [h > 0.55 ? H.contrast : ink(H.contrast, 0.10), 1];
          }
          const [ru, rv] = rot(px, y);
          const [edge, h] = facets(ru, rv, 162, 76, 17);
          if (edge < 1.7) return [tonal(H.main, 0.55), 1];
          const steps = [0.36, 0.23, 0.11, 0, 0];
          const idx = Math.min(4, Math.floor(h*5));
          return [idx === 4 ? lighten(H.main, lum(H.main)>0.8?0:0.07)
                            : tonal(H.main, steps[idx]), 1];
        }
      },
      {
        id: 'amstelveen', name: 'Amstelveen', collar: 'crew',
        defaults: { main: '#f26419', contrast: '#17181a', trim: '#17181a', shorts: '#17181a', socks: '#f26419' },
        colourways: [
          { id: 'a', name: 'Orange / Black', main: '#f26419', contrast: '#17181a', trim: '#17181a', shorts: '#17181a', socks: '#f26419' },
          { id: 'b', name: 'Navy / White', main: '#5aa9e6', contrast: '#f7f7f5', trim: '#f7f7f5', shorts: '#f7f7f5', socks: '#101d42' },
          { id: 'c', name: 'Maroon / Gold', main: '#6d1220', contrast: '#c9a227', trim: '#6d1220', shorts: '#6d1220', socks: '#c9a227' }
        ],
        /* Brochure: contrast raglan sleeves cut on the traced seam,
           body bright at the chest deepening to a dark hem, with large
           hard-edged geometric facets over the fade. The dark hem is
           derived from the main colour, so sky fades to navy and
           orange, maroon and every vibrant colour behave the same. */
        pattern(kit, x, y, view, H) {
          if (!H.body(x, y, view)) return [H.contrast, 1];
          const px = H.px(x, view);
          const t = clamp((y-185)/(hemOf(H, view)-185), 0, 1);
          const base = mix(H.main, darken(H.main, 0.86), t*t*(3-2*t));
          const [ru, rv] = rot(px, y);
          const [edge, h] = facets(ru, rv, 188, 96, 71);
          if (edge < 1.8) return [darken(base, 0.34), 1];
          const steps = [0.26, 0.14, 0, -0.09, -0.16];
          const st = steps[Math.min(4, Math.floor(h*5))];
          return [st >= 0 ? darken(base, st) : lighten(base, -st), 1];
        }
      },
      {
        id: 'kalinga', name: 'Kalinga', collar: 'crew',
        defaults: { main: '#1246b8', contrast: '#f7f7f5', trim: '#1246b8', shorts: '#101d42', socks: '#1246b8' },
        colourways: [
          { id: 'a', name: 'Royal', main: '#1246b8', contrast: '#f7f7f5', trim: '#1246b8', shorts: '#101d42', socks: '#1246b8' },
          { id: 'b', name: 'Red', main: '#c8102e', contrast: '#f7f7f5', trim: '#c8102e', shorts: '#17181a', socks: '#c8102e' },
          { id: 'c', name: 'Black', main: '#17181a', contrast: '#777d84', trim: '#17181a', shorts: '#17181a', socks: '#17181a' }
        ],
        /* Brochure, read off the render: plain shirt, a contrast
           pinline diagonal, the triangular-lattice band ABOVE the
           diagonal and the body below it deep and plain. Body only;
           sleeves stay plain main, and the diagonal keeps its
           physical direction round the back. */
        pattern(kit, x, y, view, H) {
          if (!H.body(x, y, view)) return [H.main, 1];
          const px = H.px(x, view);
          const d = y - (502 - 0.78*(px-250));
          if (Math.abs(d) < 4) return [H.contrast, 1];
          if (d > 0) return [lum(H.main) < 0.17 ? lighten(H.main, 0.13)
                                                : darken(H.main, 0.52), 1];
          if (d < -148) return [H.main, 1];
          const line = v => { const r = mod(v,21); return Math.min(r,21-r); };
          const m = Math.min(line(y), line(0.866*px+0.5*y), line(-0.866*px+0.5*y));
          return [m < 1.4 ? tonal(H.main, 0.52) : tonal(H.main, 0.20), 1];
        }
      },
      {
        id: 'yves-du-manoir', name: 'Yves-du-Manoir', collar: 'crew',
        defaults: { main: '#17181a', contrast: '#ec6cae', trim: '#ec6cae', shorts: '#17181a', socks: '#17181a' },
        colourways: [
          { id: 'a', name: 'Black / Pink', main: '#17181a', contrast: '#ec6cae', trim: '#ec6cae', shorts: '#17181a', socks: '#17181a' },
          { id: 'b', name: 'Navy / Yellow', main: '#101d42', contrast: '#ffd400', trim: '#ffd400', shorts: '#101d42', socks: '#101d42' },
          { id: 'c', name: 'White / Red', main: '#f7f7f5', contrast: '#c8102e', trim: '#c8102e', shorts: '#f7f7f5', socks: '#c8102e' }
        ],
        /* Brochure: contrast sleeves and a body of TONAL topographic
           contours in the main colour's own ink - grey on black,
           never pink - constant printed width, every fifth line
           stronger. White, navy and vibrant mains read the same way. */
        pattern(kit, x, y, view, H) {
          if (!H.body(x, y, view)) return [H.contrast, 1];
          const [d, level] = contour(H.px(x, view), y);
          if (d < 1.25) return [ink(H.main, mod(level,5)===0 ? 0.40 : 0.24), 1];
          return [H.main, 1];
        }
      },
      {
        id: 'surbiton', name: 'Surbiton', collar: 'crew',
        defaults: { main: '#087a3e', contrast: '#f7f7f5', trim: '#087a3e', shorts: '#f7f7f5', socks: '#087a3e' },
        colourways: [
          { id: 'a', name: 'Green / White', main: '#087a3e', contrast: '#f7f7f5', trim: '#087a3e', shorts: '#f7f7f5', socks: '#087a3e' },
          { id: 'b', name: 'Red / Black', main: '#c8102e', contrast: '#17181a', trim: '#17181a', shorts: '#17181a', socks: '#c8102e' },
          { id: 'c', name: 'Purple / White', main: '#5b2a86', contrast: '#f7f7f5', trim: '#5b2a86', shorts: '#f7f7f5', socks: '#5b2a86' }
        ],
        /* Brochure: one contrast side - sleeve, slim side panel and a
           solid pinstripe column on the wearer's right, a contrast
           sliver on the other seam - and a main body of broad tonal
           diagonal bands with hard pinlines. Physical x throughout,
           so the panel is picture-left on the front and picture-right
           on the real back. */
        pattern(kit, x, y, view, H) {
          const px = H.px(x, view);
          if (!H.body(x, y, view)) return [px < 400 ? H.contrast : H.main, 1];
          if (px < 268 || px > 538) return [H.contrast, 1];
          if (px < 294) return [mod(px-268,7) < 3.6 ? H.main : H.contrast, 1];
          const ph = mod(y + 0.62*px - 80, 204);
          if (ph < 72) return [tonal(H.main, 0.14), 1];
          if (ph < 78) return [tonal(H.main, 0.32), 1];
          if (ph < 150) return [H.main, 1];
          if (ph < 156) return [tonal(H.main, 0.22), 1];
          return [lum(H.main) > 0.8 ? tonal(H.main, 0.07) : lighten(H.main, 0.06), 1];
        }
      }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
