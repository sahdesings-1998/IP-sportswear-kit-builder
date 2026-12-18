/* Background removal for uploaded badges and sponsors, 16 Dec 2026.
   James's phone showed the two faults this fixes: a crest supplied on a
   split white-over-black rectangle kept the whole block (the old code
   knew one median border colour and gave up), and a sponsor on white
   kept white counters inside its e and g letters (an edge flood can
   never reach an enclosed hole).

   How it works now:
   - The border is clustered into up to three plain colours. A border
     those clusters cannot explain (a busy photo) is left alone.
   - Each cluster floods in from its OWN border pixels only, never
     across into another cluster. That matters: on white-over-black
     the black flood may take a black crest outline that touches the
     black (same colour, genuinely indistinguishable), but it stops
     at the white ring instead of eating through it, and the white
     flood stops at the outline.
   - Artwork already cut out (real transparency, silhouette well short
     of a full rectangle) is untouched apart from trimming. A near
     full opaque rectangle with transparent margins is still cleaned,
     on the rectangle's own border.
   - Sponsors only: small background-coloured components fully
     enclosed by remaining ink are letter counters and go too. Badges
     never get this pass, so a crest ring, banner and its lettering
     always stay. White lettering on a saturated disc is guarded: when
     saturated ink dominates, only pin-hole counters go.
   - A flood the same colour as a crest outline would travel along
     that outline and eat the castle, flag and interior lines, so each
     flood is opened morphologically: eroded, only the core still
     touching the border kept, then grown back. Broad background
     returns exactly, thin artwork it was leaking into does not.
     Pin-head slivers left in letter gaps still go.
   - Edge pixels next to removed background are decontaminated against
     the colour that was actually removed there: faded by closeness
     and unblended away from it, so no white or black fringe.
   Limits, honestly: an outline the same colour as the background it
   touches cannot be told from it and goes with it; a gradient or
   photographic background is left alone rather than guessed at; a
   huge enclosed counter (over the size lines below) stays.
   Pure pixel logic, so it is tested in Node as well as the browser.
   The uploaded original file is never changed; this only makes the
   preview copy. Badges are never recoloured here or anywhere. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ImageClean = api;
})(globalThis, function () {
  const TOL = 46; // Chebyshev distance that still counts as the plain background
  const distTo = (data, i, c) => Math.max(Math.abs(data[i] - c[0]),
    Math.abs(data[i + 1] - c[1]), Math.abs(data[i + 2] - c[2]));

  /* Up to three plain border colours, or null when the border is busy.
     Histogram bins first, then each kept cluster is refined to the mean
     of the border pixels it actually explains. */
  function borderClusters(data, w, box) {
    const border = [];
    const take = (x, y) => { const p = y * w + x; if (data[p * 4 + 3] > 20) border.push(p); };
    for (let x = box.x0; x <= box.x1; x++) { take(x, box.y0); take(x, box.y1); }
    for (let y = box.y0 + 1; y < box.y1; y++) { take(box.x0, y); take(box.x1, y); }
    if (border.length < 8) return null;
    const bins = new Map();
    for (const p of border) {
      const i = p * 4;
      const key = (data[i] >> 4) + ',' + (data[i + 1] >> 4) + ',' + (data[i + 2] >> 4);
      const b = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      b.n++; b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2]; bins.set(key, b);
    }
    const ranked = [...bins.values()].sort((a, b) => b.n - a.n)
      .map(b => ({ n: b.n, c: [b.r / b.n, b.g / b.n, b.b / b.n] }));
    const clusters = [];
    for (const cand of ranked) {
      if (clusters.length >= 3) break;
      if (clusters.some(c => Math.max(...c.map((v, k) => Math.abs(v - cand.c[k]))) <= TOL)) continue;
      // A real background colour owns a real share of the border; a
      // crest touching one edge does not get to become "background".
      const share = border.filter(p => distTo(data, p * 4, cand.c) <= TOL).length / border.length;
      if (clusters.length && share < 0.06) continue;
      clusters.push(cand.c);
    }
    // Refine, then judge the whole border.
    for (let k = 0; k < clusters.length; k++) {
      const mine = border.filter(p => distTo(data, p * 4, clusters[k]) <= TOL
        && clusters.every((c, j) => j === k || distTo(data, p * 4, clusters[k]) <= distTo(data, p * 4, c)));
      if (mine.length) clusters[k] = [0, 1, 2].map(ch =>
        mine.reduce((s, p) => s + data[p * 4 + ch], 0) / mine.length);
    }
    const plain = border.filter(p => clusters.some(c => distTo(data, p * 4, c) <= TOL)).length;
    // 78%: artwork may touch an edge or two, a photo border never gets near.
    return plain / border.length > 0.78 ? clusters : null;
  }

  /* data: Uint8ClampedArray RGBA, modified in place.
     options.kind: 'badge' (default, safest) or 'sponsor' (counters go).
     Returns {x,y,width,height,removed,counters,clusters} trimmed box. */
  function cleanPixels(data, w, h, options = {}) {
    const kind = options.kind === 'sponsor' ? 'sponsor' : 'badge';
    let removed = 0, counters = 0, clusters = null;
    // Opaque box and how rectangular it is.
    let bx0 = w, by0 = h, bx1 = -1, by1 = -1, transparent = 0, opaque = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        opaque++;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
        if (y < by0) by0 = y; if (y > by1) by1 = y;
      } else transparent++;
    }
    if (bx1 < 0) return { x: 0, y: 0, width: w, height: h, removed: 0, counters: 0, clusters: [] };
    const boxArea = (bx1 - bx0 + 1) * (by1 - by0 + 1);
    const fill = opaque / boxArea;
    // Already cut out: real transparency and a silhouette, not a
    // rectangle. A clean crest fills about three quarters of its box;
    // a rectangle on transparent margins fills essentially all of it.
    const alreadyClean = transparent >= w * h * 0.02 && fill < 0.965;

    if (!alreadyClean) {
      const box = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
      clusters = borderClusters(data, w, box);
      if (clusters) {
        // One flood per cluster, seeded only by that cluster's own
        // border pixels. bgMask holds cluster index + 1.
        const bgMask = new Uint8Array(w * h);
        const seen = new Uint8Array(w * h);
        const queue = [];
        const push = (x, y, k) => {
          if (x < 0 || y < 0 || x >= w || y >= h) return;
          const p = y * w + x;
          if (seen[p]) return;
          if (data[p * 4 + 3] <= 20) return;
          if (distTo(data, p * 4, clusters[k]) <= TOL) { seen[p] = k + 1; queue.push(p); }
        };
        const seed = (x, y) => {
          const p = y * w + x;
          if (data[p * 4 + 3] <= 20) return;
          let best = -1, bd = Infinity;
          clusters.forEach((c, k) => { const d = distTo(data, p * 4, c); if (d < bd) { bd = d; best = k; } });
          if (bd <= TOL) push(x, y, best);
        };
        for (let x = bx0; x <= bx1; x++) { seed(x, by0); seed(x, by1); }
        for (let y = by0; y <= by1; y++) { seed(bx0, y); seed(bx1, y); }
        while (queue.length) {
          const p = queue.pop();
          if (bgMask[p]) continue;
          const k = seen[p] - 1;
          bgMask[p] = k + 1;
          if (data[p * 4 + 3] > 20) removed++;
          const x = p % w, y = (p / w) | 0;
          push(x + 1, y, k); push(x - 1, y, k); push(x, y + 1, k); push(x, y - 1, k);
        }
        removed = protectThinArtwork(data, w, h, box, clusters, bgMask);
        // Only accept the removal if real artwork survives.
        if (removed > 0 && opaque - removed >= Math.max(24, opaque * 0.015)) {
          for (let p = 0; p < w * h; p++) if (bgMask[p]) data[p * 4 + 3] = 0;
          if (kind === 'sponsor') counters = removeCounters(data, w, h, clusters, bgMask);
          decontaminate(data, w, h, clusters, bgMask);
        } else { removed = 0; clusters = null; }
      }
    }

    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) return { x: 0, y: 0, width: w, height: h, removed: 0, counters: 0, clusters: [] };
    return { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1,
      removed, counters, clusters: (clusters || []).map(c => c.map(Math.round)) };
  }

  /* Square erosion/dilation by integral image. Outside the artwork box
     counts as background for erosion, so a rectangle touching the edge
     keeps its straight edges and corners exactly. */
  function morph(mask, w, h, box, r, erode) {
    const val = (x, y) => (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1)
      ? (erode ? 1 : 0) : mask[y * w + x];
    const W = w + 2 * r + 2, H = h + 2 * r + 2, sum = new Int32Array(W * H);
    for (let y = 0; y < H - 1; y++) {
      let row = 0;
      for (let x = 0; x < W - 1; x++) {
        row += val(x - r, y - r);
        sum[(y + 1) * W + x + 1] = sum[y * W + x + 1] + row;
      }
    }
    const out = new Uint8Array(w * h), side = 2 * r + 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // window [x-r,x+r] in image space is [x,x+2r] in padded space
      const a = sum[y * W + x], b = sum[y * W + x + side];
      const c = sum[(y + side) * W + x], d = sum[(y + side) * W + x + side];
      const n = d - b - c + a;
      out[y * w + x] = erode ? (n === side * side ? 1 : 0) : (n > 0 ? 1 : 0);
    }
    return out;
  }

  function protectThinArtwork(data, w, h, box, clusters, bgMask) {
    const r = Math.max(2, Math.min(7, Math.round(Math.min(w, h) * 0.008)));
    let total = 0;
    clusters.forEach((_, k) => {
      const mask = new Uint8Array(w * h);
      for (let p = 0; p < w * h; p++) if (bgMask[p] === k + 1) mask[p] = 1;
      if (!mask.some(v => v)) return;
      const core = morph(mask, w, h, box, r, true);
      // Only core still touching the border is background. A solid
      // black castle erodes to its own island and is artwork.
      const keep = new Uint8Array(w * h), queue = [];
      const seed = p => { if (core[p] && !keep[p]) { keep[p] = 1; queue.push(p); } };
      for (let x = box.x0; x <= box.x1; x++) { seed(box.y0 * w + x); seed(box.y1 * w + x); }
      for (let y = box.y0; y <= box.y1; y++) { seed(y * w + box.x0); seed(y * w + box.x1); }
      while (queue.length) {
        const p = queue.pop(), x = p % w, y = (p / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h) seed(ny * w + nx);
        }
      }
      const opened = morph(keep, w, h, box, r, false);
      // If nothing broad survived (a thin frame only), keep the flood.
      if (!keep.some(v => v)) { for (let p = 0; p < w * h; p++) total += mask[p]; return; }
      for (let p = 0; p < w * h; p++) if (mask[p] && !opened[p]) bgMask[p] = 0;
      // Pin-head slivers in letter gaps are background, not outlines:
      // a real outline network is orders of magnitude bigger.
      const seen = new Uint8Array(w * h), small = Math.max(64, w * h * 0.00045);
      for (let start = 0; start < w * h; start++) {
        if (!mask[start] || opened[start] || seen[start]) continue;
        const comp = [], q = [start]; seen[start] = 1;
        while (q.length) {
          const p = q.pop(); comp.push(p);
          const x = p % w, y = (p / w) | 0;
          for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const t = ny * w + nx;
            if (mask[t] && !opened[t] && !seen[t]) { seen[t] = 1; q.push(t); }
          }
        }
        if (comp.length <= small) for (const p of comp) bgMask[p] = k + 1;
      }
      for (let p = 0; p < w * h; p++) if (bgMask[p] === k + 1) total++;
    });
    return total;
  }

  /* Sponsor letter counters: background-coloured components the edge
     flood could not reach, fully enclosed by ink that stayed. Small
     and compact only, and when saturated ink dominates the artwork
     (white lettering on a coloured disc) only pin-holes go, so the
     lettering itself is never eaten. Badges never come here. */
  function removeCounters(data, w, h, clusters, bgMask) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1, ink = 0, saturated = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] > 20) {
        ink++;
        if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) >= 60) saturated++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (x1 < 0 || !ink) return 0;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    // A disc or a solid box fills its box; a wordmark never does, however
    // saturated its letters are. Fill is what tells them apart.
    const fill = ink / (bw * bh);
    const disc = fill > 0.62 && saturated / ink > 0.45, boxed = fill > 0.68;
    const label = new Int8Array(w * h).fill(-1); // nearest background cluster, if close
    for (let p = 0; p < w * h; p++) {
      if (data[p * 4 + 3] <= 20) continue;
      let best = -1, bd = Infinity;
      clusters.forEach((c, k) => { const d = distTo(data, p * 4, c); if (d < bd) { bd = d; best = k; } });
      if (bd <= TOL) label[p] = best;
    }
    const seen = new Uint8Array(w * h);
    let gone = 0;
    for (let start = 0; start < w * h; start++) {
      if (label[start] < 0 || seen[start]) continue;
      const k = label[start], comp = [], queue = [start];
      seen[start] = 1;
      let cx0 = w, cy0 = h, cx1 = -1, cy1 = -1, ringInk = 0, ringOpen = 0, ringSat = 0, touchesEdge = false;
      const ring = new Set();
      while (queue.length) {
        const p = queue.pop(); comp.push(p);
        const x = p % w, y = (p / w) | 0;
        if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesEdge = true;
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) { ringOpen++; continue; }
          const q = ny * w + nx;
          if (label[q] === k) { if (!seen[q]) { seen[q] = 1; queue.push(q); } }
          else if (!ring.has(q)) {
            ring.add(q);
            if (data[q * 4 + 3] > 20) {
              ringInk++;
              const i = q * 4;
              if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) >= 60) ringSat++;
            } else ringOpen++;
          }
        }
      }
      const area = comp.length, cw = cx1 - cx0 + 1, ch = cy1 - cy0 + 1;
      const enclosed = ringInk > 0 && ringInk / (ringInk + ringOpen) >= 0.82;
      if (!enclosed || touchesEdge) continue;
      // Letter counters are small against the whole wordmark. On a
      // saturated disc the white letters are enclosed too, so there
      // only a pin-hole (a counter inside a letter) is small enough.
      const onDisc = boxed || (disc && ringInk && ringSat / ringInk > 0.55);
      // A capital O counter is most of the letter height, so the
      // wordmark lines are generous; the disc/box guard is the safety.
      const maxArea = onDisc ? bw * bh * 0.006 : bw * bh * 0.07;
      if (area > maxArea || cw > bw * 0.34 || ch > bh * (onDisc ? 0.18 : 0.85)) continue;
      for (const p of comp) { data[p * 4 + 3] = 0; bgMask[p] = k + 1; }
      gone += area;
    }
    return gone;
  }

  /* Halo: ink next to removed background that is still close to that
     background colour is JPEG smudge and anti-aliasing, not artwork.
     Fade it by closeness and unblend its colour away from the
     background, so a black letter keeps a black edge, not a grey one.
     A second ring is touched only when it is very close indeed. */
  function decontaminate(data, w, h, clusters, bgMask) {
    const neighbours = (p, x, y) => [[x - 1, y, p - 1], [x + 1, y, p + 1],
      [x, y - 1, p - w], [x, y + 1, p + w]].filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < w && ny < h);
    let frontier = bgMask;
    for (const [limit, floor] of [[132, 16], [72, 14]]) {
      const next = new Uint8Array(w * h);
      const work = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = y * w + x;
        if (bgMask[p] || data[p * 4 + 3] === 0) continue;
        const hit = neighbours(p, x, y).find(([, , q]) => frontier[q]);
        if (hit) { work.push([p, frontier[hit[2]] - 1]); next[p] = frontier[hit[2]]; }
      }
      for (const [p, k] of work) {
        const i = p * 4, bg = clusters[k], d = distTo(data, i, bg);
        // Ink the background's own colour (a black outline on black)
        // is artwork that survived on purpose, never halo.
        if (d >= limit || d <= TOL) continue;
        const keep = Math.max(0, Math.min(1, (d - floor) / (limit - floor)));
        if (keep > 0.06) for (let ch = 0; ch < 3; ch++)
          data[i + ch] = Math.max(0, Math.min(255, bg[ch] + (data[i + ch] - bg[ch]) / keep));
        data[i + 3] = Math.round(data[i + 3] * keep);
      }
      frontier = next;
    }
  }

  return { cleanPixels, borderClusters };
});
