/* IPSPORTS rugby: five brochure designs as recolourable pattern
   functions on one fitted ghost-mannequin rugby template, 16 Dec 2026.
   IPSPORTS brochure designs and colours only; no other brand's designs,
   logo, prices or wording. Nothing is baked in: no logo, badge, number
   or sponsor ever comes from this file.

   INTERFACE (same shape as the proven template renderer)
   design.pattern(kit, x, y, view, H) -> [[r,g,b], shadeFactor]
     kit  {design, main, contrast, trim, shorts, socks}  hex strings.
          Only design/main/contrast/trim are read here; shorts and socks
          are the template's own shorts/socks regions, recoloured by the
          renderer, and trim is its collar/cuffs/shorts-band/sock-top
          region. Every pixel then takes the template's full light, mesh
          grain, stitching and folds, so no panel is ever a flat fill.
     x, y 800x1520 template space, always (DESIGN-INTERFACE.md).
     view 'front' | 'v' | 'back' from core (rugby- names also work).
          Backs are real backs: the same physical side of the garment is
          used front and back, so quarters, chevrons and side graphics
          meet at the side seams instead of being picture-copied.
   Core 3x3-supersamples pattern(), so printed edges are clean.

   One geometry for every design and colour: GEOMETRY below, measured
   once on the rugby template. Badge, brand mark, sponsors, back number
   and shorts marks therefore land in exactly the same place whatever
   design or colour is chosen. Design boundaries are kept clear of the
   chest marks (brand centre 318,190; badge mirrored to 480,190). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.IPSPORTS_RUGBY = api;
})(globalThis, function () {
  const SPACE = { w: 800, h: 1520 };

  /* The 16 builder colours. Every slot (main, contrast, trim, shorts,
     socks) takes any of them; brochure defaults are all in this list,
     so the picker always shows the brochure kit as selected. */
  const PALETTE = [
    ['Red','#c8102e'],['Maroon','#6d1220'],['Royal blue','#1246b8'],['Navy','#101d42'],
    ['Sky blue','#5aa9e6'],['Green','#087a3e'],['Bottle green','#06402b'],['Yellow','#ffd400'],
    ['Amber','#f2a900'],['Orange','#f26419'],['Black','#17181a'],['White','#f7f7f5'],
    ['Purple','#5b2a86'],['Pink','#ec6cae'],['Teal','#007f7a'],['Grey','#777d84']
  ].map(([name,hex]) => ({name,hex}));

  /* Measured once on the fitted rugby template (800x1520): torso
     236-561 at the chest, hem 676, short tight sleeves, sturdy shorts
     hem 1046, high back collar base 55. Shorts seams are the side-seam
     stitch lines at mark height (wearer's right on the left of a front
     picture); 8.5px/cm, so shorts marks sit 3cm in from the seam and
     3.5cm up from the hem, and the back mark 2cm below the collar.
     No logoW: the brand box defaults to 34% of chest width and its
     height always comes from the official logo file's own aspect. */
  const GEOMETRY = { cf:399, cw:326, logoX:318, logoY:190, collarBase:108,
    placketBottom:148, hem:676, leftSleeve:[622,238], rightSleeve:[174,238],
    backCollar:55, backHem:678, backCf:400, backCw:324, numberTop:205,
    pxPerCm:8.5,
    sleeves:{ right:{x:174,y:238,w:86,h:68,angle:0.22},
              left:{x:622,y:238,w:90,h:68,angle:0.22} },
    shorts:{ rightSeam:202, leftSeam:592, hem:1046, legW:190, pxPerCm:8.5 } };

  /* Raglan seam curves traced on the rugby templates' stitching, each
     side separately (the garment is not symmetrical). Designs are cut
     on these seams, never in picture rectangles. */
  const RAGLAN = {
    'rugby-front':{
      left:[[55,320],[70,306],[80,292],[100,262],[120,242],[140,230],[160,222],[180,218],[200,216],[220,218],[240,222],[260,226],[280,230],[300,232],[340,235]],
      right:[[55,480],[70,496],[80,512],[100,540],[120,556],[140,568],[160,576],[180,580],[200,582],[220,580],[240,576],[260,572],[280,570],[300,568],[340,565]]},
    'rugby-v':{
      left:[[55,318],[70,304],[80,290],[100,260],[120,241],[140,229],[160,222],[180,218],[200,216],[220,218],[240,222],[260,226],[280,230],[300,232],[340,235]],
      right:[[55,482],[70,497],[80,513],[100,541],[120,557],[140,568],[160,576],[180,580],[200,582],[220,580],[240,576],[260,572],[280,570],[300,568],[340,565]]},
    'rugby-back':{
      left:[[52,332],[65,314],[80,300],[100,272],[120,250],[140,236],[160,228],[180,224],[200,222],[220,224],[240,226],[260,229],[280,232],[300,234],[340,238]],
      right:[[52,468],[65,486],[80,500],[100,528],[120,550],[140,564],[160,572],[180,576],[200,578],[220,576],[240,574],[260,572],[280,570],[300,568],[340,564]]}
  };
  function viewName(view){
    if (view === 'back' || view === 'rugby-back') return 'rugby-back';
    if (view === 'v' || view === 'rugby-v') return 'rugby-v';
    return 'rugby-front';
  }
  const seamCache = new Map();
  function seamX(view,y,side){
    const key = viewName(view)+'|'+side+'|'+Math.round(y*20);
    if (seamCache.has(key)) return seamCache.get(key);
    const out = seamCurve(view,y,side); seamCache.set(key,out); return out;
  }
  function seamCurve(view,y,side){
    const pts = RAGLAN[viewName(view)][side] || RAGLAN['rugby-front'].left;
    if (y <= pts[0][0]) return pts[0][1];
    for (let i=1;i<pts.length;i++){
      if (y <= pts[i][0]){
        const [y0,x0]=pts[i-1],[y1,x1]=pts[i],h=y1-y0,t=(y-y0)/h;
        const slope=j=>{const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];
          return (b[1]-a[1])/(b[0]-a[0]);};
        const m0=slope(i-1)*h,m1=slope(i)*h,t2=t*t,t3=t2*t;
        return (2*t3-3*t2+1)*x0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*x1+(t3-t2)*m1;
      }
    }
    return pts[pts.length-1][1];
  }

  /* Brochure designs and their brochure colourways. Colour roles:
     twickenham  main body, contrast contour lines, trim collar/cuffs
     ellis-park  main lower body, contrast yoke/sleeves/shards, trim chevron
     eden-park   main/contrast quarters, trim collar/cuffs
     murrayfield main marble, contrast chest band and veins, trim collar
     cardiff-arms main body, contrast soundwave, trim collar/cuffs
     default is the first brochure colourway. */
  const C = (main,contrast,trim,shorts,socks) => ({main,contrast,trim,shorts,socks});
  const NAVY='#101d42',SKY='#5aa9e6',WHITE='#f7f7f5',RED='#c8102e',MAROON='#6d1220',
        BLACK='#17181a',AMBER='#f2a900',ROYAL='#1246b8',GREEN='#087a3e',
        BOTTLE='#06402b',YELLOW='#ffd400';
  const DESIGNS = [
    { id:'twickenham', name:'Twickenham', colourways:[
      {id:'a',name:'Navy / White', ...C(NAVY,SKY,WHITE,NAVY,NAVY)},
      {id:'b',name:'Red / White', ...C(RED,MAROON,WHITE,BLACK,RED)},
      {id:'c',name:'Black / Gold', ...C(BLACK,AMBER,AMBER,BLACK,BLACK)} ]},
    { id:'ellis-park', name:'Ellis Park', colourways:[
      {id:'a',name:'Red / Black', ...C(BLACK,RED,WHITE,BLACK,BLACK)},
      {id:'b',name:'Royal / White', ...C(WHITE,ROYAL,NAVY,WHITE,WHITE)},
      {id:'c',name:'Green / Gold', ...C(BOTTLE,BOTTLE,AMBER,BOTTLE,BOTTLE)} ]},
    { id:'eden-park', name:'Eden Park', colourways:[
      {id:'a',name:'Black / Red', ...C(BLACK,RED,RED,BLACK,BLACK)},
      {id:'b',name:'Navy / Sky', ...C(NAVY,SKY,SKY,NAVY,NAVY)},
      {id:'c',name:'Maroon / White', ...C(MAROON,WHITE,MAROON,WHITE,WHITE)} ]},
    { id:'murrayfield', name:'Murrayfield', colourways:[
      {id:'a',name:'Navy / White', ...C(NAVY,WHITE,NAVY,NAVY,NAVY)},
      {id:'b',name:'Green / White', ...C(GREEN,WHITE,GREEN,WHITE,GREEN)},
      {id:'c',name:'Red / Black', ...C(RED,BLACK,BLACK,BLACK,BLACK)} ]},
    { id:'cardiff-arms', name:'Cardiff Arms', colourways:[
      {id:'a',name:'Red / White', ...C(RED,WHITE,RED,WHITE,RED)},
      {id:'b',name:'Black / Gold', ...C(BLACK,AMBER,AMBER,BLACK,BLACK)},
      {id:'c',name:'Royal / Yellow', ...C(ROYAL,YELLOW,YELLOW,ROYAL,ROYAL)} ]}
  ];
  const COLLARS = { twickenham:'crew', 'ellis-park':'v', 'eden-park':'crew',
                    murrayfield:'crew', 'cardiff-arms':'v' };
  for (const d of DESIGNS){
    d.collar = COLLARS[d.id] || 'crew';
    const a = d.colourways[0];
    d.defaults = { main:a.main, contrast:a.contrast, trim:a.trim,
                   shorts:a.shorts, socks:a.socks };
    d.pattern = (kit,x,y,view,H) => patternAt(kit, x, y, view, H, d.id);
  }

  function rgb(hex){ const n=parseInt(String(hex).slice(1),16);
    return [n>>16&255, n>>8&255, n&255]; }
  const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* Crisp sublimation artwork, 16 Dec 2026 (James: "colours just
     plonked on kits, fuzzy edges"). No value-noise mottling, no soft
     alpha fades and no speckle anywhere below: every design is hard
     printed shapes at a scale that survives a phone - contour lines
     of constant printed width, hand-placed shard polygons, a real
     diamond jacquard, stepped marble swirls and solid soundwave bars.
     Core supersamples, so the hard edges anti-alias cleanly, and the
     template's own folds, seams and mesh grain put the colour in the
     fabric. Tonal inks are derived from the chosen colour, so dark,
     pale and vibrant palette colours all read: very dark colours take
     a lighter ink, everything else a darker one. */
  const mod=(n,m)=>((n%m)+m)%m;
  const lum=c=>(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255;
  const darken=(c,t)=>blend(c,[7,7,10],t);
  const lighten=(c,t)=>blend(c,[255,255,255],t);
  const ink=(c,t)=>lum(c)<0.17?lighten(c,t):darken(c,t);
  function inPoly(x,y,pts){
    let inside=false;
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const [xi,yi]=pts[i],[xj,yj]=pts[j];
      if(((yi>y)!==(yj>y)) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
    }
    return inside;
  }
  /* A smooth flow field with hand-placed hills. Contour and marble
     lines are level sets of it, with the distance divided by the
     field's own gradient, so a printed line is the same width where
     the flow is steep as where it is flat - never a fuzzy blob. */
  function flow(x,y,hills,ph){
    let f=y+0.16*x+36*Math.sin(x/82+ph)+16*Math.sin(x/36+ph*2.1)
           +22*Math.sin((x-y)/138+ph);
    for(const [cx,cy,a,r] of hills){
      const dx=x-cx,dy=y-cy; f+=a*Math.exp(-(dx*dx+dy*dy)/(2*r*r));
    }
    return f;
  }
  function marbleField(x,y){
    let f=x*0.78+y*0.30+78*Math.sin(y/74+1.7*Math.sin(x/97))
           +38*Math.sin((x-y)/52)+20*Math.sin(y/29+x/131);
    for(const [cx,cy,a,r] of MARBLE_HILLS){
      const dx=x-cx,dy=y-cy; f+=a*Math.exp(-(dx*dx+dy*dy)/(2*r*r));
    }
    return f;
  }
  const TWICK_HILLS=[[315,210,150,82],[500,335,-160,86],[350,505,155,88],
    [550,590,120,76],[185,400,-115,74],[655,190,105,72],[135,165,95,68],
    [470,120,-90,66]];
  const MARBLE_HILLS=[[300,230,130,85],[520,390,-140,90],[360,560,120,80],
    [610,170,90,70],[170,430,-95,75],[470,620,-80,70]];
  /* [field value, gradient size] for a field function. */
  function fieldAt(fn,x,y){
    const f=fn(x,y), gx=(fn(x+2,y)-f)/2, gy=(fn(x,y+2)-f)/2;
    return [f,Math.max(0.12,Math.hypot(gx,gy))];
  }
  /* Printed distance in pixels to the nearest level line. */
  function levelDist(f,g,spacing,offset){
    const r=mod(f+(offset||0),spacing);
    return Math.min(r,spacing-r)/g;
  }
  /* Diamond jacquard metric: 0 at a diamond centre, 1 on its edge.
     Diamonds are a real woven scale (about 6.5 x 8.5cm), with a
     nested diamond and centre motif, all hard lines. */
  function diamond(x,y,w,h){
    let best=9;
    const j0=Math.round(y/h);
    for(let j=j0-1;j<=j0+1;j++){
      const cy=j*h, off=(Math.abs(j)%2)*w/2, i0=Math.round((x-off)/w);
      for(let i=i0-1;i<=i0+1;i++){
        const r=Math.abs(x-(i*w+off))/(w/2)+Math.abs(y-cy)/(h/2);
        if(r<best) best=r;
      }
    }
    return best;
  }
  function jacquard(colour,x,y,w,h){
    const r=diamond(x,y,w,h);
    if(Math.abs(r-1)<0.085) return ink(colour,0.30);
    if(Math.abs(r-0.64)<0.070) return ink(colour,0.21);
    if(r<0.17) return ink(colour,0.17);
    return colour;
  }
  /* Ellis Park shards, hand-placed polygons in (distance in from the
     torso edge, y): a few broad splinters with real gaps between
     them, rising from the side seam and hem, plus two detached
     splinters. Both sides and the real back carry the same graphic. */
  const SHARDS=[
    [[0,682],[0,626],[124,560],[70,682]],
    [[0,618],[0,578],[116,496],[24,640]],
    [[0,570],[0,536],[96,452],[16,592]],
    [[0,528],[0,500],[78,420],[10,548]],
    [[0,492],[0,470],[54,398],[6,508]],
    [[78,682],[108,682],[146,622],[112,652]],
    [[38,682],[64,682],[104,624],[70,660]]
  ];
  /* Main-colour slits cut through the shard mass, as the brochure. */
  const SHARD_SLITS=[
    [[0,606],[78,552],[0,632]],[[0,548],[64,500],[0,570]],
    [[18,682],[92,612],[44,682]],[[0,500],[46,462],[0,518]]
  ];
  const SLEEVE_SHARDS=[
    [[6,0],[42,0],[22,54]],[[54,0],[90,0],[74,64]],[[102,0],[138,0],[124,46]]
  ];
  /* Cardiff Arms soundwave: one hand-set amplitude per solid bar,
     a musical envelope, never random speckle. */
  const WAVE=[10,16,12,24,18,38,28,52,36,64,44,78,56,88,62,96,70,104,
    76,92,64,84,58,72,46,62,38,50,30,40,22,30,16,22,10];

  function patternAt(kit,x,y,view,H,designId){
    const v = viewName(view), back = v === 'rugby-back';
    const c = kit._rugbyColours && kit._rugbyColours.key === kit.main+kit.contrast+kit.trim
      ? kit._rugbyColours
      : (kit._rugbyColours = { key:kit.main+kit.contrast+kit.trim,
          main:rgb(kit.main), contrast:rgb(kit.contrast), trim:rgb(kit.trim) });
    const main = H&&H.main ? H.main : c.main;
    const contrast = H&&H.contrast ? H.contrast : c.contrast;
    const trim = H&&H.trim ? H.trim : c.trim;
    const px = H&&H.px ? H.px(x,view) : (back ? 800-x : x); // same physical side
    const body = H&&H.body ? H.body(x,y,view)
      : (y>340 || (x>=seamX(v,y,'left') && x<=seamX(v,y,'right')));
    const side = H&&H.side ? H.side(x) : (x<400 ? -1 : 1);

    if ((designId||kit.design) === 'twickenham'){
      /* All-over topographic contours, body and sleeves, exactly as
         the brochure: solid contrast lines of constant printed width,
         every fourth line in the trim colour. No softening, no noise. */
      const [f,g]=fieldAt((a,b)=>flow(a,b,TWICK_HILLS,0.6),px,y);
      const d=levelDist(f,g,17);
      if(d<1.3) return [mod(Math.round(f/17),4)===0?trim:contrast,1];
      return [main,1];
    }

    if ((designId||kit.design) === 'ellis-park'){
      /* Contrast yoke, solid trim chevron clear of the chest marks,
         main lower body with broad hand-placed shards from both side
         seams; sleeves contrast over main with their own shards,
         split round the arm. A one-colour body (brochure green/gold)
         takes its shards in the trim, so the graphic never vanishes. */
      const shard = same(main,contrast) ? trim : contrast;
      if (!body){
        const u = side<0 ? x-108 : 692-x;              // in from the cuff edge
        const vv = y + side*(x-(side<0?174:622))*0.22; // round the arm
        if (vv < 234) return [contrast,1];
        for (const t of SLEEVE_SHARDS) if (inPoly(u, vv-234, t)) return [shard,1];
        return [main,1];
      }
      const centreY = 368 - Math.abs(px-399)*0.62;
      if (y < centreY-46) return [contrast,1];
      if (y < centreY) return [trim,1];
      const u = px<399 ? px-230 : 568-px;
      if (u < 160 && SHARDS.some(t=>inPoly(u,y,t))
          && !SHARD_SLITS.some(t=>inPoly(u,y,t))) return [shard,1];
      return [main,1];
    }

    if ((designId||kit.design) === 'eden-park'){
      /* True quarters on the physical garment (the back is mirrored,
         so each quarter meets itself at the side seam), sleeves in
         their upper quarter, with the brochure diamond jacquard at a
         real woven scale in a tonal ink of each quarter's own colour. */
      const left = px < 399;
      const colour = !body ? (left ? main : contrast)
                           : ((left === (y<378)) ? main : contrast);
      return [jacquard(colour,px,y,56,72),1];
    }

    if ((designId||kit.design) === 'murrayfield'){
      /* Stylised marble as clean sublimation artwork: stepped smoky
         swirl bands, a solid contrast vein that thickens and thins
         along its run, and fine companion veins - every edge hard,
         nothing mottled. Plain contrast chest band cut on the raglan
         seams, below the badge and brand mark. */
      if (body && y>=250 && y<=302) return [contrast,1];
      const [f,g]=fieldAt(marbleField,px,y);
      const d=levelDist(f,g,156);
      const w=0.8+2.3*Math.pow(Math.max(0,Math.sin(px/63-y/91+1.2)),3);
      if(d<w) return [contrast,1];
      if(levelDist(f,g,156,14)<1.2) return [blend(main,contrast,0.72),1];
      if(levelDist(f,g,156,76)<1.3) return [blend(main,contrast,0.82),1];
      if(levelDist(f,g,156,-20)<1.0) return [blend(main,contrast,0.52),1];
      if(d<w+2.6) return [blend(main,contrast,0.30),1];
      if(d<10) return [blend(main,contrast,0.13),1];
      if(mod(f+34,312)<70) return [blend(main,contrast,0.08),1];
      return [main,1];
    }

    if ((designId||kit.design) === 'cardiff-arms'){
      /* Solid soundwave bars across the chest, body only, peaks clear
         of the chest marks, over tapered hem pinstripes with hard
         pointed tips. The back carries the same wave; the number
         prints over it with the renderer's keyline. */
      if (body && px>=240 && px<=558){
        const bar=Math.floor((px-242)/9);
        if(bar>=0 && bar<WAVE.length && mod(px-242,9)<4.8
           && Math.abs(y-345)<WAVE[bar]) return [contrast,1];
        if(y>532){
          const wdt=3.8*Math.min(1,(y-532)/110);
          if(mod(px-240,10)<wdt) return [contrast,1];
        }
      }
      return [main,1];
    }
    return [main,1];
  }

  function patternColour(kit,x,y,view){
    let r=0,g=0,b=0,f=0;
    for (const dx of [-0.24,0,0.24]) for (const dy of [-0.24,0,0.24]){
      const [c,ff] = patternAt(kit,x+dx,y+dy,view); r+=c[0]; g+=c[1]; b+=c[2]; f+=ff;
    }
    return [[r/9,g/9,b/9], f/9];
  }

  /* Core registration (DESIGN-INTERFACE.md): rugby template geometry
     and traced seams in 800x1520, designs in brochure order. */
  const seams = { front:RAGLAN['rugby-front'], v:RAGLAN['rugby-v'],
                  back:RAGLAN['rugby-back'] };
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.IPSPORTS_DESIGNS = root.IPSPORTS_DESIGNS || {};
  root.IPSPORTS_DESIGNS.rugby = {
    templates: { rugby: { geometry: GEOMETRY, seams } },
    designs: DESIGNS
  };
  return { SPACE, PALETTE, DESIGNS, GEOMETRY, RAGLAN, seamX,
           patternAt, patternColour };
});
