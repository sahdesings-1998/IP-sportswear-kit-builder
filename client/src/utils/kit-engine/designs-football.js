/* IPSPORTS football brochure designs, parametric on the template system.
   INTERFACE (no DESIGN-INTERFACE.md existed when this was written, so this
   follows the template renderer's own pattern-function shape):
     patternAt(kit, x, y, view, seamX) -> [[r,g,b], shadeFactor]
   - 800-space coordinates (template 800x1520, native 1120x2128), exactly
     as the template renderer's patternAt; the renderer recolours shirt
     pixels only and applies template luminance/detail, so every panel is
     printed fabric, never a flat block. Collar/cuff trim, shorts and socks
     are the renderer's trim/shorts/socks regions.
   - kit: {design, main, contrast, trim, shorts, socks, collar} hex colours.
   - view: 'front' | 'v' | 'back' | 'gk-front' | 'gk-back'. Backs use the
     same physical side (px = 800-x), so sash/halves/panels continue and
     mirror correctly; the back template supplies the high back collar.
   - seamX(view,y,side) optional: pass the renderer's traced raglan seamX.
     Without it a close raglan approximation is used (QA only).
   Exports: PALETTE (16), DESIGNS (12, with brochure colourway defaults,
   collar, gk flag), GK_KEPT, GK_REMOVED, GK_DEFAULTS, patternAt,
   patternColour (3x3 supersampled, as the template renderer).
   No logos, numbers, badges, sponsors or text are drawn here.
   GK rule (James 16 Dec 2026): no vertical stripes, hoops or halves,
   including brush, pinstripe and distressed stripes.
     KEPT:    la-bombonera (sash), anfield (diamond lattice/raglan),
              bernabeu (wave contour lines), hampden (geometric),
              highbury (tonal shards/raglan)
     REMOVED: san-siro (vertical stripes), de-kuip (halves),
              celtic-park (hoops), maracana (vertical pinstripes),
              wembley (brushstroke stripes), goodison (stripes),
              st-james-park (distressed stripes)
   Outfield keeps all 12. GK templates: assets/football-goalkeeper-template-
   front.webp / -back.webp (1120x2128, long sleeves on the same torso,
   shorts and socks; crew collar for every GK design). */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.IpsportsFootballDesigns = api;
})(globalThis, function () {
  const PALETTE = [
    ['Red','#c8102e'],['Maroon','#6d1220'],['Royal blue','#1246b8'],['Navy','#101d42'],
    ['Sky blue','#5aa9e6'],['Green','#087a3e'],['Bottle green','#06402b'],['Yellow','#ffd400'],
    ['Amber','#f2a900'],['Orange','#f26419'],['Black','#17181a'],['White','#f7f7f5'],
    ['Purple','#5b2a86'],['Pink','#ec6cae'],['Teal','#007f7a'],['Grey','#777d84']
  ].map(([name,hex]) => ({name,hex}));
  const C={red:'#c8102e',maroon:'#6d1220',royal:'#1246b8',navy:'#101d42',sky:'#5aa9e6',
    green:'#087a3e',bottle:'#06402b',yellow:'#ffd400',amber:'#c8911c',black:'#17181a',
    white:'#f7f7f5',purple:'#5b2a86'};
  const k=(label,main,contrast,trim,shorts,socks)=>({label,main,contrast,trim,shorts,socks});
  /* Brochure colourways as defaults only; every colour is recolourable
     from the palette. San Siro is a polo in the brochure; the template
     set has crew/V only, so it is crew here until a polo template exists. */
  const DESIGNS=[
    {id:'san-siro',name:'San Siro',collar:'crew',gk:false,colourways:[
      k('Red / White',C.red,C.white,C.red,C.black,C.red),
      k('Royal / White',C.royal,C.white,C.royal,C.black,C.royal),
      k('Black / White',C.black,C.white,C.black,C.black,C.black)]},
    {id:'de-kuip',name:'De Kuip',collar:'v',gk:false,colourways:[
      k('Red / Black',C.red,C.black,C.black,C.black,C.black),
      k('Royal / White',C.white,C.royal,C.royal,C.white,C.royal),
      k('Black / Gold',C.amber,C.black,C.black,C.black,C.black)]},
    {id:'la-bombonera',name:'La Bombonera',collar:'crew',gk:true,colourways:[
      k('White / Royal',C.white,C.royal,C.royal,C.royal,C.white),
      k('Red / White',C.white,C.red,C.red,C.red,C.white),
      k('Black / Gold',C.white,C.black,C.black,C.black,C.white)]},
    {id:'celtic-park',name:'Celtic Park',collar:'v',gk:false,colourways:[
      k('Green / White',C.white,C.green,C.green,C.white,C.green),
      k('Red / White',C.white,C.red,C.red,C.white,C.red),
      k('Royal / White',C.white,C.royal,C.royal,C.white,C.royal)]},
    {id:'maracana',name:'Maracanã',collar:'v',gk:false,colourways:[
      k('Red',C.red,C.maroon,C.black,C.black,C.red),
      k('Royal',C.royal,C.navy,C.black,C.black,C.royal),
      k('Black',C.black,'#3a3d42',C.black,C.black,C.black)]},
    {id:'wembley',name:'Wembley',collar:'crew',gk:false,colourways:[
      k('Green / White',C.white,C.bottle,C.bottle,C.bottle,C.bottle),
      k('Red / White',C.white,C.red,C.red,C.black,C.red),
      k('Black / White',C.white,C.black,C.black,C.black,C.black)]},
    {id:'goodison',name:'Goodison',collar:'crew',gk:false,colourways:[
      k('Navy / White',C.white,C.navy,C.navy,C.navy,C.navy),
      k('Red / White',C.white,C.red,C.red,C.black,C.red),
      k('Green / White',C.white,C.green,C.green,C.white,C.green)]},
    {id:'anfield',name:'Anfield',collar:'v',gk:true,colourways:[
      k('Black / Red',C.black,C.red,C.black,C.black,C.black),
      k('Navy / Sky',C.navy,C.sky,C.navy,C.navy,C.navy),
      k('Black / Gold',C.black,C.amber,C.black,C.black,C.black)]},
    {id:'st-james-park',name:"St James' Park",collar:'crew',gk:false,colourways:[
      k('Black / White',C.white,C.black,C.black,C.black,C.black),
      k('Royal / White',C.white,C.royal,C.royal,C.white,C.royal),
      k('Red / White',C.white,C.red,C.red,C.black,C.red)]},
    {id:'bernabeu',name:'Bernabeu',collar:'crew',gk:true,colourways:[
      k('Royal',C.royal,C.white,C.royal,C.royal,C.royal),
      k('Red',C.red,C.white,C.red,C.black,C.red),
      k('Black',C.black,C.white,C.black,C.black,C.black)]},
    {id:'hampden',name:'Hampden',collar:'v',gk:true,colourways:[
      k('Royal',C.royal,C.white,C.white,C.white,C.royal),
      k('Green',C.green,C.white,C.white,C.green,C.green),
      k('Claret',C.maroon,C.white,C.white,C.black,C.maroon)]},
    {id:'highbury',name:'Highbury',collar:'crew',gk:true,colourways:[
      k('White / Maroon',C.white,C.maroon,C.maroon,C.black,C.black),
      k('White / Royal',C.white,C.navy,C.navy,C.navy,C.navy),
      k('White / Red',C.white,C.black,C.red,C.black,C.black)]}
  ];
  const GK_KEPT=DESIGNS.filter(d=>d.gk).map(d=>d.id);
  const GK_REMOVED=DESIGNS.filter(d=>!d.gk).map(d=>d.id);
  /* GK own colours, long sleeve: yellow and purple defaults, black shorts,
     every colour recolourable. Bernabeu keeps its pale upper chest. */
  const GK_DEFAULTS={
    'la-bombonera':[k('Goalkeeper Yellow',C.yellow,C.black,C.black,C.black,C.yellow),
                    k('Goalkeeper Purple',C.purple,C.white,C.purple,C.black,C.purple)],
    'anfield':[k('Goalkeeper Yellow',C.yellow,C.black,C.black,C.black,C.yellow),
               k('Goalkeeper Purple',C.purple,C.black,C.black,C.black,C.purple)],
    'bernabeu':[k('Goalkeeper Yellow',C.yellow,C.white,C.yellow,C.black,C.yellow),
                k('Goalkeeper Purple',C.purple,C.white,C.purple,C.black,C.purple)],
    'hampden':[k('Goalkeeper Yellow',C.yellow,C.white,C.yellow,C.black,C.yellow),
               k('Goalkeeper Purple',C.purple,C.white,C.purple,C.black,C.purple)],
    'highbury':[k('Goalkeeper Yellow',C.yellow,C.black,C.black,C.black,C.yellow),
                k('Goalkeeper Purple',C.purple,C.black,C.black,C.black,C.purple)]
  };
  const _rgb={};
  function rgb(hex){return _rgb[hex]||(_rgb[hex]=(()=>{const n=parseInt(String(hex).slice(1),16);return [n>>16&255,n>>8&255,n&255];})());}
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1));
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  /* ---- Clean sublimation artwork, rebuilt 16 Dec 2026 ----
     James: "colours just plonked on kits doesn't look professional
     fuzzy edges etc" and "Make all look crisp. Every IPSPORTS kit,
     no exceptions." The first pass used value noise, mottling,
     distressed speckle, smooth gradient mush and 8px halftone, all
     of which read fuzzy at phone size. There is NO noise or speckle
     left in this file. Every design is now vector-like print artwork
     at a scale that survives a phone:
       - hard boundaries only (core 3x3 supersamples the edge itself)
       - gradients are real print devices, never a soft blend: large
         halftone dots that shrink (San Siro, Goodison, La Bombonera),
         pinstripes that taper (Maracana), wave contour lines that
         thicken until they merge (Bernabeu), large triangular facets
         in discrete steps (De Kuip, Hampden, Highbury)
       - texture is a big tonal diamond lattice with a 2.5px+ line,
         not grain
       - body print ends at the traced raglan seam, sleeve hoops and
         wave lines run round the arm parallel to the cuff, side
         panels are measured in from the torso silhouette and taper
         from the armpit, backs are the same physical side (px)
     Tonal work is shaded from the colour actually chosen, lightened
     on near-black and darkened on pale, so dark, pale, bright and
     vibrant independent main/second/trim combinations all read.
     Scale note: 800-space torso is about 320px for 52cm, so the
     smallest printed line here is about 4mm and the halftone cell
     about 2cm: bold catalogue print, deliberately, not microprint. */
  const lum=c=>(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255;
  /* a<0 darken towards black, a>0 lighten towards white. */
  const shade=(c,a)=>c.map(v=>a<0?v*(1+a):v+(255-v)*a);
  /* A tonal mark that reads on any dye: lighter on near-black,
     darker on everything else (white, yellow, lime, cyan included). */
  const mark=(c,s)=>shade(c,lum(c)<0.16?s*1.15:-s);
  /* Deterministic integer hash, for facet/chip choice only. It picks
     whole large shapes, never per-pixel speckle. */
  function hash2(a,b){
    let n=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  const mod=(v,n)=>((v%n)+n)%n;
  /* Torso silhouette half width, measured on the football templates
     (waist in, hem flared), so a side panel follows the garment
     instead of standing in a picture rectangle. */
  function torsoHalf(y){
    const p=[[330,165],[420,159],[500,160],[600,166],[685,171]];
    if(y<=p[0][0]) return p[0][1];
    for(let i=1;i<p.length;i++) if(y<=p[i][0])
      return p[i-1][1]+(p[i][1]-p[i-1][1])*(y-p[i-1][0])/(p[i][0]-p[i-1][0]);
    return 171;
  }
  /* Big tonal diamond jacquard: two families of straight diagonal
     lines. w/h are the diamond pitch, line is the printed line width
     in 800-space px. */
  function diamond(x,y,w,h,line){
    const a=x/w+y/h, b=x/w-y/h;
    const d=Math.min(Math.abs(a-Math.round(a)),Math.abs(b-Math.round(b)));
    return d < line/2*Math.hypot(1/w,1/h);
  }
  /* Distance to the nearest centre of a staggered halftone screen. */
  function dotDist(x,y,cell){
    let best=1e9;
    const j0=Math.round(y/cell);
    for(let j=j0-1;j<=j0+1;j++){
      const off=mod(j,2)*cell/2;
      const cx=Math.round((x-off)/cell)*cell+off;
      best=Math.min(best,Math.hypot(x-cx,y-j*cell));
    }
    return best;
  }
  /* Halftone coverage t (1 solid, 0 none) as crisp round dots on a
     large cell. Radius is set so t=1 really is solid, with no pale
     corner holes where the screen meets the solid print. */
  const halftone=(x,y,t,cell)=>t>=1||(t>0.045&&
    dotDist(x,y,cell)<cell*0.74*Math.sqrt(clamp(t,0,1)));
  /* Large triangular facets: offset rows of cells, each split on one
     diagonal. Returns the facet's hash and its own centre, so a
     gradient can be stepped per facet with every facet one flat,
     crisp colour. */
  function facet(x,y,w,h){
    const row=Math.floor(y/h), off=mod(row,2)*w/2;
    const col=Math.floor((x-off)/w);
    const lx=x-off-col*w, ly=y-row*h;
    const flip=mod(col+row,2)===0;
    const tri=(flip?ly/h>lx/w:ly/h>1-lx/w)?1:0;
    return {h:hash2(col*3+tri,row*7+tri*13),
            cx:off+col*w+w*(tri?(flip?0.30:0.70):(flip?0.70:0.30)),
            cy:row*h+h*(tri?0.68:0.32)};
  }
  /* Discrete tonal steps for a facet, turned round on near-black and
     on pale so no step is wasted clipping into the base colour. */
  function facetColour(c,h,strength){
    const l=lum(c), i=Math.min(4,Math.floor(h*5));
    const steps=l<0.16?[0,0.03,0.06,0.095,0.135]
              :l>0.72?[-0.125,-0.088,-0.052,-0.02,0]
                     :[-0.095,-0.048,0,0.042,0.08];
    return shade(c,steps[i]*(strength||1));
  }
  /* Facets on a diagonal, so the cell grid never stands on the shirt
     as rectangles. Centre is turned back into shirt coordinates. */
  function facetR(x,y,w,h,ang){
    const c=Math.cos(ang),sn=Math.sin(ang),dx=x-400,dy=y-360;
    const f=facet(400+dx*c-dy*sn,360+dx*sn+dy*c,w,h);
    const ex=f.cx-400,ey=f.cy-360;
    return {h:f.h,cx:400+ex*c+ey*sn,cy:360-ex*sn+ey*c};
  }
  /* A dry-brush edge drawn clean: the stripe core is dead straight
     and the brush leaves sharp triangular spikes of set lengths
     outside it, never a wobbly or fuzzy boundary. */
  function brushEdge(y,seed){
    const p=18,i=Math.floor(y/p),t=(y-i*p)/p,h=hash2(seed,i);
    return h<0.22?0:(2+h*8)*(1-Math.abs(t-0.5)*2);
  }
  function fallbackSeam(view,y,side){
    const t=smooth((y-55)/170);
    return side==='left' ? 322-96*t : 478+96*t;
  }
  function patternAt(kit,x,y,view,seamX){
    const main=rgb(kit.main),contrast=rgb(kit.contrast),trim=rgb(kit.trim||kit.contrast);
    const back=/back/.test(view||'');
    const seamView=back?'back':(view==='v'?'v':'front');
    const sx=seamX||fallbackSeam;
    const px=back?800-x:x;              /* same physical side */
    const seamL=y<=345?sx(seamView,y,'left'):233;
    const seamR=y<=345?sx(seamView,y,'right'):565;
    let body=y>340||(x>=seamL&&x<=seamR);
    /* Long sleeves hang clear of the torso below the armpit (sleeves
       end at 211 / start at 589 at y340, torso 230-570), so a sash,
       panel or wave never leaks onto a goalkeeper sleeve, and the
       flared hem is not cut off either. */
    if(kit.kitType==='goalkeeper'||/gk/.test(view||'')) body=body&&(y<=340||Math.abs(x-400)<=172);
    const side=x<400?-1:1, u=px-400;
    /* Sleeve coordinate along the arm: lines of constant v run round
       the arm parallel to the cuff, and v=y at the torso edge so
       sleeve hoops meet the body hoops at the seam. */
    const v=y+side*0.22*(x-(400+side*172));
    /* Distance in from the torso silhouette, and a side panel that
       grows out of the armpit instead of starting in mid chest. */
    const edge=y<=340?Math.min(x-seamL,seamR-x):torsoHalf(y)-Math.abs(x-400);
    const panelW=w=>w*clamp((y-272)/88,0,1);
    /* Raglan piping: a 3.5px trim line just inside the traced seam. */
    const piping=body&&y<338&&edge<3.5;
    switch(kit.design){
      case 'san-siro':{ /* four contrast stripes, diamond jacquard,
                           stripes end in a bold halftone screen */
        const jacq=c=>diamond(px,y,42,56,2.6)?mark(c,0.10):c;
        if(!body) return [jacq(main),1];
        /* stripe centres at +-38, +-114 */
        if(Math.abs(u)>145||Math.abs(mod(u,76)-38)>=17) return [jacq(main),1];
        if(y<=322) return [contrast,1];
        const t=1-clamp((y-322)/238,0,1);
        return [halftone(px,y,t*t*(3-2*t),13)?contrast:jacq(main),1];
      }
      case 'de-kuip':{ /* halves in large triangular facets, the
                          changeover stepped facet by facet on a
                          diagonal, plain sleeves in their own half */
        if(!body) return [u<0?contrast:main,1];
        const f=facetR(px,y,58,70,-0.30);
        const centre=372+(f.cy-60)*0.20; /* black takes more of the hem */
        const t=clamp(Math.round(((f.cx-centre)/184+0.5)*8)/8,0,1);
        const base=mix(contrast,main,t);
        return [facetColour(base,f.h,0.7),1];
      }
      case 'la-bombonera':{ /* solid sash, trim keylines, halftone
                               spray under its lower edge at the hip */
        if(!body) return [main,1];
        const d=((px-286)*590-(y-76)*268)/Math.hypot(590,268);
        if(Math.abs(d)<56) return [contrast,1];
        if(Math.abs(d)<59.5) return [trim,1];
        if(d<-59.5&&d>-148&&y>408){
          const t=clamp((y-408)/150,0,1)*clamp((-d-59.5)/88,0,1);
          const cover=(1-clamp((-d-59.5)/88,0,1))*clamp((y-408)/130,0,1);
          if(t>=0&&halftone(px,y,cover*0.82,14)) return [contrast,1];
        }
        return [main,1];
      }
      case 'celtic-park':{ /* hoops narrowing to the hem, named bands
                              (thinnest 16px, so the hem stays crisp),
                              diamond jacquard in the contrast hoops */
        const yy=body?y:v;
        const bands=[[92,1],[132,0],[200,1],[256,0],[332,1],[372,0],[420,1],
                     [448,0],[490,1],[518,0],[552,1],[576,0],[602,1],[622,0],
                     [642,1],[658,0],[690,1]];
        let on=1;
        for(const [end,c] of bands){ if(yy<end){on=c;break;} }
        if(!on) return [main,1];
        return [diamond(body?px:x,yy,42,56,2.6)?mark(contrast,0.10):contrast,1];
      }
      case 'maracana':{ /* dark top to main hem with no blend at all:
                           contrast pinstripes start near solid at the
                           collar and taper to a 2.6px pinstripe */
        if(!body){
          const pin=mod(x,18)<2.8;
          return [pin?main:contrast,1];
        }
        if(piping) return [trim,1];
        const t=clamp((y-72)/468,0,1);
        const w=15.2-12.6*(t*t*(3-2*t));
        return [mod(u+9,18)-9>=-w/2&&mod(u+9,18)-9<w/2?contrast:main,1];
      }
      case 'wembley':{ /* three brush stripes: sharp polygonal edges
                          and long tonal brush streaks inside, plain
                          sleeves */
        if(!body) return [main,1];
        for(let i=0;i<3;i++){
          const c=[-116,0,116][i];
          const lo=c-25-brushEdge(y,11+i*17);
          const hi=c+25+brushEdge(y,29+i*17);
          if(u<lo||u>hi) continue;
          const streak=Math.floor((u-c+36)/9);
          const h=hash2(streak+i*31,3);
          return [shade(contrast,h<0.25?-0.055:h>0.8?0.045:0),1];
        }
        return [main,1];
      }
      case 'goodison':{ /* three straight stripes, solid at chest and
                           hem, opened into a big dot screen between */
        if(!body) return [main,1];
        if(![-114,0,114].some(c=>Math.abs(u-c)<27)) return [main,1];
        const open=clamp((y-196)/110,0,1)*(1-clamp((y-452)/110,0,1));
        if(open<=0) return [contrast,1];
        return [halftone(px,y,1-open*0.78,13)?contrast:main,1];
      }
      case 'anfield':{ /* raglan sleeves and tapered side panels,
                          big tonal diamond lattice on the torso */
        if(!body) return [contrast,1];
        if(edge<panelW(23)) return [contrast,1];
        if(y>272&&edge<panelW(23)+3.5) return [trim,1];
        if(piping) return [trim,1];
        return [diamond(px,y,34,46,2.4)?mark(main,0.11):main,1];
      }
      case 'st-james-park':{ /* three straight stripes, worn as a
                                print wears: main-colour halftone dots
                                open up inside the stripe towards the
                                hem, the stripe shape kept. No speckle */
        if(!body) return [main,1];
        const c=[-116,0,116].find(c=>Math.abs(u-c)<29);
        if(c===undefined) return [main,1];
        const wear=clamp((y-248)/412,0,1);
        if(wear>0&&halftone(px,y,wear*wear*0.62,14)) return [main,1];
        const streak=Math.floor((u-c+29)/10);
        return [shade(contrast,hash2(streak+c,7)<0.25?0.05:0),1];
      }
      case 'bernabeu':{ /* pale chest to main hem as wave contour
                           lines that thicken until they merge solid;
                           contrast side panels, wave lines round
                           the sleeves */
        if(!body){
          const w=v+9*Math.sin(x*0.045);
          return [mod(w,23)<3.2?contrast:main,1];
        }
        if(edge<panelW(19)) return [contrast,1];
        const wave=y+30*Math.sin(u*0.021)+8*Math.sin(u*0.052+1.2);
        let t=clamp((wave-168)/372,0,1);
        if(t<=0) return [contrast,1];
        if(t>=0.90) return [main,1];
        t=clamp(t,0.15,0.85);            /* no hairline either way */
        return [mod(wave,20)<t*20?main:contrast,1];
      }
      case 'hampden':{ /* all-over large geometric facets in discrete
                          tonal steps; sleeve facets measured along
                          the arm, not sliced through it */
        const f=body?facetR(px,y,58,70,0.28):facetR(x,v,58,70,0.28);
        return [facetColour(main,f.h,lum(main)>0.72?1.65:1.15),1];
      }
      case 'highbury':{ /* raglan sleeves and wide tapered side
                           panels, elongated tonal shards down the
                           torso in place of the old mottling */
        if(!body) return [contrast,1];
        if(edge<panelW(37)) return [contrast,1];
        if(y>272&&edge<panelW(37)+3.5) return [trim,1];
        if(piping) return [trim,1];
        const f=facetR(px,y,44,116,0.10);
        return [f.h<0.30?main:facetColour(main,(f.h-0.30)/0.70,1.15),1];
      }
      default: return [main,1];
    }
  }
  function patternColour(kit,x,y,view,seamX){
    let r=0,g=0,b=0,f=0;
    for(const dx of [-0.24,0,0.24]) for(const dy of [-0.24,0,0.24]){
      const [c,ff]=patternAt(kit,x+dx,y+dy,view,seamX); r+=c[0];g+=c[1];b+=c[2];f+=ff;
    }
    return [[r/9,g/9,b/9],f/9];
  }
  /* Core registration, DESIGN-INTERFACE.md shape. */
  const designs=DESIGNS.map(d=>({
    id:d.id,name:d.name,collar:d.collar,goalkeeper:d.gk,
    defaults:(()=>{const {label,...c}=d.colourways[0];return c;})(),
    colourways:d.colourways.map((c,i)=>{const {label,...rest}=c;
      return {id:'abc'[i],name:label,...rest};}),
    goalkeeperDefaults:GK_DEFAULTS[d.id]?GK_DEFAULTS[d.id].map(c=>{const {label,...rest}=c;return {name:label,...rest};}):undefined,
    pattern(kit,x,y,view,H){
      return patternAt({...kit,design:d.id},x,y,view,H&&H.seamX);
    }
  }));
  const registration={
    templates:{'football-goalkeeper':{geometry:{
      cf:400,cw:320,logoX:320,logoY:192,collarBase:108,placketBottom:150,hem:675,
      backCollar:58,backHem:680,backCf:400,backCw:320,pxPerCm:8.5,numberTop:205,
      sleeves:{right:{x:180,y:300,w:90,h:72,angle:0.06},left:{x:616,y:300,w:90,h:72,angle:0.06}},
      shorts:{rightSeam:204,leftSeam:588,hem:1055,legW:190}
    }}},
    designs
  };
  const root=typeof window!=='undefined'?window:globalThis;
  root.IPSPORTS_DESIGNS=root.IPSPORTS_DESIGNS||{};
  root.IPSPORTS_DESIGNS.football=registration;
  return {PALETTE,DESIGNS:designs,GK_KEPT,GK_REMOVED,GK_DEFAULTS,patternAt,patternColour,registration};
});
