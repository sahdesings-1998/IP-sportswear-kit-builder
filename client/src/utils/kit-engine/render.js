/* IPSPORTS kit rendering: the parametric template system proved
   15 Dec 2026, IPSPORTS brochure designs and branding only.
   One tall ghost template per sport/template in 800x1520 space,
   regions recoloured pixel by pixel with folds, seams, mesh grain
   and studio shading kept, a 30-colour palette, and one set of
   measured anchors per template so the badge, brand mark, sponsors,
   number and shorts marks land in exactly the same place on every
   design and colour. Designs are per-pixel pattern functions from
   public/designs-<sport>.js (see DESIGN-INTERFACE.md); this file
   owns every placement rule. The brand mark is the exact official
   logo artwork only, source-rect cropped, never typeset or redrawn:
   exact gold/white on dark panels, black from the same file's alpha
   on pale panels, chosen by the panel actually under the mark. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KitRender = api;
})(globalThis, function () {
  const W=800,H=1520;
  const PALETTE = [
    ['Red','#c8102e'],['Maroon','#6d1220'],['Royal blue','#1246b8'],['Navy','#101d42'],
    ['Sky blue','#5aa9e6'],['Green','#087a3e'],['Bottle green','#06402b'],['Yellow','#ffd400'],
    ['Amber','#f2a900'],['Orange','#f26419'],['Black','#17181a'],['White','#f7f7f5'],
    ['Purple','#5b2a86'],['Pink','#ec6cae'],['Teal','#007f7a'],['Grey','#777d84'],
    ['Vibrant purple','#7c1cff'],['Bright green','#22e06c'],['Lime','#b7f000'],
    ['Magenta','#e6007e'],['Hot pink','#ff2e88'],['Cyan','#00c8e0'],
    ['Electric blue','#0066ff'],['Turquoise','#159a9c'],['Coral','#ff5a3c'],
    ['Gold','#c9a227'],['Silver','#c0c4cc'],['Cream','#efe3c8'],
    ['Charcoal','#34373c'],['Burgundy','#6e1423']
  ].map(([name,hex]) => ({name,hex}));
  function rgb(hex){const n=parseInt(hex.slice(1),16);return [n>>16&255,n>>8&255,n&255];}
  function shade(hex,f){return 'rgb('+rgb(hex).map(v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)))).join(',')+')';}
  function luminance(hex){const [r,g,b]=rgb(hex);return (0.2126*r+0.7152*g+0.0722*b)/255;}
  function fitSize(img,boxW,boxH){const s=Math.min(boxW/img.width,boxH/img.height);return {w:img.width*s,h:img.height*s};}
  function makeCanvas(w,h){
    if(typeof OffscreenCanvas!=='undefined') return new OffscreenCanvas(w,h);
    if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
    return null;
  }
  /* A 900px badge drawn straight to 60px in one step goes ragged on a
     phone. Halve it down in steps first, cached on the image, then draw
     with high-quality smoothing. Aspect ratio is never touched. */
  function drawCrisp(ctx,img,x,y,w,h){
    ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
    let src=img;
    const scale=ctx.getTransform?Math.abs(ctx.getTransform().a)||1:1;
    if(img.width>w*scale*1.7){
      src=img._kitMip;
      if(!src||src.width>w*scale*1.7||src.width<w*scale*0.95){
        src=img;
        while(src.width>w*scale*1.7&&src.width/2>=w*scale*0.95){
          const c=makeCanvas(Math.max(1,Math.round(src.width/2)),Math.max(1,Math.round(src.height/2)));
          if(!c){src=img;break;}
          const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
          g.drawImage(src,0,0,c.width,c.height); src=c;
        }
        try{img._kitMip=src;}catch(e){}
      }
    }
    ctx.drawImage(src,x,y,w,h);
  }
  /* High-quality downscale of a finished render, halved in steps when
     the drop is big so thin print lines and logos are averaged from
     every source pixel, never sampled past. Never used to upscale a
     garment: previews are drawn at template resolution in the first
     place. */
  function downscaleTo(src,w,h){
    let cur=src;
    while(cur.width>w*2&&cur.height>h*2){
      const c=makeCanvas(Math.round(cur.width/2),Math.round(cur.height/2));
      const g=c.getContext('2d'); g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
      g.drawImage(cur,0,0,c.width,c.height); cur=c;
    }
    const out=typeof document!=='undefined'
      ?Object.assign(document.createElement('canvas'),{width:w,height:h}):makeCanvas(w,h);
    const g=out.getContext('2d');
    g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
    g.drawImage(cur,0,0,w,h); return out;
  }
  function drawCentred(ctx,img,cx,cy,boxW,boxH){
    if(!img) return null; const s=fitSize(img,boxW,boxH);
    drawCrisp(ctx,img,cx-s.w/2,cy-s.h/2,s.w,s.h); return {...s,cx,cy};
  }
  /* A proper club badge, 15 Dec 2026: exact aspect ratio, contained in
     a realistic chest box, and at least the visual size (area) of the
     chest logo opposite, normally a touch larger. The old rule forced
     BOTH dimensions past the logo, which blew a wide badge up to 155px
     and a tall one past 200px; visual size is what James asked for. */
  function badgeSize(img,cw,logoW,logoH){
    let s=Math.min(0.170*cw/img.width,0.210*cw/img.height);
    if(logoW&&logoH){
      const visual=Math.sqrt(logoW*logoH)*1.08/Math.sqrt(img.width*img.height);
      s=Math.max(s,visual);
      s=Math.min(s,Math.min(0.245*cw/img.width,0.250*cw/img.height));
    }
    return {w:img.width*s,h:img.height*s};
  }
  function drawBadge(ctx,img,cx,cy,cw,logoW,logoH){
    if(!img) return null; const s=badgeSize(img,cw,logoW,logoH);
    drawFabricImage(ctx,img,cx,cy,s.w,s.h); return {...s,cx,cy};
  }
  function drawText(ctx,text,cx,cy,size,maxW,colour,weight){
    if(!text) return; text=String(text).trim().toUpperCase(); if(!text) return;
    ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle';
    let px=size;
    const set=()=>{ctx.font=(weight||800)+' '+px+'px Arial, Helvetica, sans-serif';};
    set(); while(ctx.measureText(text).width>maxW&&px>7){px-=1;set();}
    ctx.lineWidth=Math.max(1,px/16); ctx.strokeStyle=colour==='#ffffff'?'rgba(0,0,0,.35)':'rgba(255,255,255,.35)';
    ctx.strokeText(text,cx,cy); ctx.fillStyle=colour; ctx.fillText(text,cx,cy); ctx.restore();
  }

  /* Back lettering, 15 Dec 2026: sublimated, not stuck on. A little
     smaller, no outline, shadow or box. The letters take the garment's
     own soft shading and folds (the fabric under them, blurred so the
     pattern itself does not print through), so they sit in the shirt
     and still read clearly. Long names step the font size down; the
     lettering is never squashed. */
  function drawFabricText(ctx,text,cx,cy,size,maxW,colour,weight,keyline){
    if(!text) return null; text=String(text).trim().toUpperCase(); if(!text) return null;
    let px=size;
    const font=()=>(weight||800)+' '+px+'px Arial, Helvetica, sans-serif';
    ctx.save(); ctx.font=font();
    try{ctx.letterSpacing=Math.max(0.5,px*0.04)+'px';}catch(e){}
    while(ctx.measureText(text).width>maxW&&px>7){px-=0.5;ctx.font=font();}
    const tw=ctx.measureText(text).width; ctx.restore();
    if(keyline){ // fine printed keyline only on busy split backs
      ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font();
      try{ctx.letterSpacing=Math.max(0.5,px*0.04)+'px';}catch(e){}
      ctx.lineJoin='round';ctx.lineWidth=Math.max(2,px/6);ctx.strokeStyle=keyline;
      ctx.strokeText(text,cx,cy);ctx.restore();
    }
    const t=ctx.getTransform?ctx.getTransform():{a:1,d:1,e:0,f:0};
    const sc=Math.abs(t.a)||1;
    const x0=cx-tw/2-8, y0=cy-px*0.78, wL=tw+16, hL=px*1.56;
    const X=Math.max(0,Math.round(x0*sc+t.e)), Y=Math.max(0,Math.round(y0*sc+t.f));
    const W=Math.max(1,Math.round(wL*sc)), H=Math.max(1,Math.round(hL*sc));
    let base; try{base=ctx.getImageData(X,Y,W,H);}catch(e){base=null;}
    if(!base){ // no pixel access: plain lettering, still no outline
      ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font();
      ctx.fillStyle=colour;ctx.fillText(text,cx,cy);ctx.restore();
      return {px,width:tw};
    }
    const garment=makeCanvas(W,H); garment.getContext('2d').putImageData(base,0,0);
    const small=makeCanvas(Math.max(2,Math.round(W/14)),Math.max(2,Math.round(H/7)));
    const sg=small.getContext('2d'); sg.imageSmoothingEnabled=true; sg.imageSmoothingQuality='high';
    sg.drawImage(garment,0,0,small.width,small.height);
    const soft=makeCanvas(W,H), og=soft.getContext('2d');
    og.imageSmoothingEnabled=true; og.imageSmoothingQuality='high';
    og.drawImage(small,0,0,W,H);
    const shade=og.getImageData(0,0,W,H).data;
    let mean=0; for(let i=0;i<shade.length;i+=16) mean+=0.2126*shade[i]+0.7152*shade[i+1]+0.0722*shade[i+2];
    mean/=Math.ceil(shade.length/16);
    const mask=makeCanvas(W,H), mg=mask.getContext('2d');
    mg.scale(sc,sc); mg.translate(-x0,-y0);
    mg.textAlign='center'; mg.textBaseline='middle'; mg.font=font();
    try{mg.letterSpacing=Math.max(0.5,px*0.04)+'px';}catch(e){}
    mg.fillStyle='#ffffff'; mg.fillText(text,cx,cy);
    const m=mg.getImageData(0,0,W,H).data, d=base.data, ink=rgb(colour);
    for(let i=0;i<d.length;i+=4){
      const a=(m[i+3]/255)*0.97; if(a<=0) continue;
      const lum=0.2126*shade[i]+0.7152*shade[i+1]+0.0722*shade[i+2];
      const orig=0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];
      const f=Math.max(0.72,Math.min(1.08,1+(lum-mean)/300+(orig-lum)/430)); // folds + fine fabric texture
      for(let c=0;c<3;c++){
        const letter=Math.max(0,Math.min(255,ink[c]*f+(f-1)*46));
        d[i+c]=d[i+c]*(1-a)+letter*a;
      }
    }
    ctx.putImageData(base,X,Y);
    return {px,width:tw};
  }
  function badgeName(ctx,name,badge,cw,dark){
    if(!name||!badge) return;
    // Chest width is about 52cm on an adult shirt. 1.1cm cap height is
    // roughly 0.029 of chest width as a font size. Small, under the badge.
    const y=badge.cy+badge.h/2+0.035*cw;
    const pixels=panelPixels(ctx,{x:badge.cx,y,w:0.18*cw,h:0.05*cw});
    if(pixels.length){
      const lums=pixels.map(([r,g,b])=>(0.2126*r+0.7152*g+0.0722*b)/255).sort((a,b)=>a-b);
      dark=lums[Math.floor(lums.length/2)]<=0.48;
    }
    drawText(ctx,name,badge.cx,y,0.030*cw,0.26*cw,dark?'#ffffff':'#17181a',700);
  }

  /* Soft garment light under a patch, pattern blurred away. */
  function softShading(base,W,H){
    const garment=makeCanvas(W,H);garment.getContext('2d').putImageData(base,0,0);
    const small=makeCanvas(Math.max(2,Math.round(W/14)),Math.max(2,Math.round(H/14)));
    const mg=small.getContext('2d');mg.imageSmoothingEnabled=true;mg.imageSmoothingQuality='high';
    mg.drawImage(garment,0,0,small.width,small.height);
    const soft=makeCanvas(W,H),og=soft.getContext('2d');
    og.imageSmoothingEnabled=true;og.imageSmoothingQuality='high';og.drawImage(small,0,0,W,H);
    return og.getImageData(0,0,W,H).data;
  }
  const lumAt=(d,i)=>0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2];
  /* Flat artwork printed in, not stuck on: the ink takes the garment's
     soft folds and fine texture, normalised on the fabric actually
     under the artwork (never the studio background, which used to
     dull every logo on a dark shirt). Opaque ink, so the design
     pattern itself does not print through. */
  function drawFabricImage(ctx,img,cx,cy,w,h){
    const t=ctx.getTransform?ctx.getTransform():{a:1,d:1,e:0,f:0};
    const sc=Math.abs(t.a)||1;
    const X=Math.round((cx-w/2)*sc+t.e),Y=Math.round((cy-h/2)*sc+t.f);
    const W=Math.max(1,Math.round(w*sc)),H=Math.max(1,Math.round(h*sc));
    let base; try{base=ctx.getImageData(X,Y,W,H);}catch(e){base=null;}
    if(!base){drawCrisp(ctx,img,cx-w/2,cy-h/2,w,h);return;}
    const top=makeCanvas(W,H),tg=top.getContext('2d');
    drawCrisp(tg,img,0,0,W,H); // stepped downscale, no ragged edges
    const ink=tg.getImageData(0,0,W,H).data, shade=softShading(base,W,H), d=base.data;
    let mean=0,n=0;
    for(let i=0;i<d.length;i+=4) if(ink[i+3]>40){mean+=lumAt(shade,i);n++;}
    mean/=n||1;
    for(let i=0;i<d.length;i+=4){
      const a=(ink[i+3]/255)*0.985; if(a<=0) continue;
      const lum=lumAt(shade,i), orig=lumAt(d,i);
      const f=Math.max(0.87,Math.min(1.07,1+(lum-mean)/460+(orig-lum)/420));
      for(let c=0;c<3;c++){
        const v=Math.max(0,Math.min(255,ink[i+c]*f+(f-1)*34));
        d[i+c]=d[i+c]*(1-a)+v*a;
      }
    }
    ctx.putImageData(base,X,Y);
  }

  /* Sponsor sizes from the garment, 15 Dec 2026. Chest width is about
     52cm on an adult shirt: main sponsor about 30cm across a
     sublimated match shirt, chest sponsors about
     14cm, lower and back sponsors about 23cm, and a sleeve sponsor
     printed round most of the measured sleeve, as real sleeve print
     is. The old fixed 84px sleeve box, high on the shoulder, made
     every sleeve logo tiny and unreadable on a phone. Tall and square
     logos are contained by height, wide thin logos use the width. */
  function sleeveBox(a,side){
    const m=a.sleeves&&a.sleeves[side];
    const picture=side==='left'?1:-1; // wearer's left is picture right
    const measured=m||{x:(side==='left'?a.leftSleeve:a.rightSleeve)[0],
      y:(side==='left'?a.leftSleeve:a.rightSleeve)[1],w:0.31*a.cw,h:0.20*a.cw,angle:0.18};
    /* Outer arm only, James 16 Dec 2026: the sponsor is anchored
       from the sleeve's OUTER silhouette (kept 9px inside it, so no
       letter is clipped), never centred across the sleeve from the
       inner, shirt side. It uses the outer four-fifths of the
       measured sleeve, leaving the inner sleeve and torso clear on
       every template, goalkeeper long sleeves included. */
    const w=measured.w*0.82;
    const outerEdge=measured.x+picture*(measured.w/2-9);
    /* Angle sign: a sleeve sponsor runs parallel to the cuff, sloping
       DOWN towards the body. The old signs were reversed, so logos
       climbed away from the cuff. */
    return {x:outerEdge-picture*w/2,y:measured.y,w,h:measured.h||0.20*a.cw,
      sleeve:{side:picture,angle:-picture*(measured.angle||0.18),curve:6,sleeveW:measured.w}};
  }
  function sponsorBoxes(a){
    const cw=a.cw;
    // Chest sponsors under the logo, but never over the side seam:
    // some logos sit well out towards the arm.
    const chestX=Math.max(a.logoX,a.cf-cw/2+0.27*cw/2+7);
    return {
      // y is only a fallback: the centre sponsor is anchored by its top
      // edge (see centreSponsorTop), so a wide logo and a tall logo both
      // start in the same proper place under the collar.
      centre:{x:a.cf,y:a.placketBottom+0.15*cw,w:0.58*cw,h:0.21*cw},
      rightChest1:{x:chestX,y:a.logoY+0.13*cw,w:0.27*cw,h:0.13*cw,
        stackTop:a.logoY+(a.logoH||0)/2+0.028*cw},
      rightChest2:{x:chestX,y:a.logoY+0.27*cw,w:0.27*cw,h:0.13*cw,
        stackTop:a.logoY+(a.logoH||0)/2+0.028*cw+0.13*cw+9},
      lowerFront:{x:a.cf,bottom:a.hem-0.07*cw,w:0.44*cw,h:0.16*cw},
      leftSleeve:sleeveBox(a,'left'),
      rightSleeve:sleeveBox(a,'right')
    };
  }
  /* Main sponsor top edge, 15 Dec 2026, measured per garment: a small
     proper gap under the placket or zip end, never crowding the collar,
     and clear of the chest logo, the badge and the name under it. The
     old centre-of-box rule left sponsors down on the stomach
     because it measured from the chest logo, not the collar. Right
     chest sponsors, when actually present, are cleared in drawSponsors. */
  function centreSponsorTop(a,badge,badgeName){
    const cw=a.cw;
    const chestBottom=Math.max(a.logoY+(a.logoH||0)/2,
      badge?badge.cy+badge.h/2+(badgeName?0.065*cw:0):0);
    return Math.max(a.placketBottom+0.038*cw,a.logoY+0.17*cw,chestBottom+0.035*cw);
  }
  function sponsorImage(v){return v&&(v.img||v);}
  function panelPixels(ctx,b,mask){
    try{
      const t=ctx.getTransform?ctx.getTransform():{a:1,d:1,e:0,f:0};
      const x=Math.max(0,Math.round((b.x-b.w*0.42)*t.a+t.e)),y=Math.max(0,Math.round((b.y-b.h*0.42)*t.d+t.f));
      const w=Math.max(1,Math.round(b.w*0.84*t.a)),h=Math.max(1,Math.round(b.h*0.84*t.d));
      const d=ctx.getImageData(x,y,w,h).data,out=[];
      for(let p=0;p<w*h;p+=7){
        const i=p*4; if(d[i+3]<=200) continue;
        /* A sleeve sponsor is judged on the sleeve, never on the studio
           and shadow round it: that turned a black sponsor white on a
           yellow keeper sleeve. */
        if(mask){
          const lx=(x+p%w-t.e)/t.a,ly=(y+Math.floor(p/w)-t.f)/t.d;
          const mx=Math.floor(lx*mask.scale),my=Math.floor(ly*mask.scale);
          if(mx<0||my<0||mx>=mask.w||my>=mask.h||mask.regions[my*mask.w+mx]!==1) continue;
        }
        out.push([d[i],d[i+1],d[i+2]]);
      }
      return out;
    }catch(e){return [];}
  }
  /* Sleeve sponsors wrap the arm, 15 Dec 2026. The artwork is mapped
     round a cylinder in the sleeve's own angle: edges foreshorten and
     fall into shade, horizontal lines bow with the arm, the outer edge
     is a touch shorter in perspective, and the garment's own soft
     folds and fine texture print through the ink. Text is never
     mirrored, there is no box, outline or shadow, and the patch stays
     inside the measured sleeve. Original artwork is untouched. */
  function drawSleeveSponsor(ctx,img,b,fitted){
    const g=b.sleeve,halfW=fitted.w/2,halfH=fitted.h/2;
    const t=ctx.getTransform?ctx.getTransform():{a:1,d:1,e:0,f:0};
    const sc=Math.abs(t.a)||1;
    const rad=Math.hypot(halfW,halfH+Math.abs(g.curve))+5;
    const X=Math.max(0,Math.round((b.x-rad)*sc+t.e)),Y=Math.max(0,Math.round((b.y-rad)*sc+t.f));
    const W=Math.round(rad*2*sc),H=Math.round(rad*2*sc);
    let base; try{base=ctx.getImageData(X,Y,W,H);}catch(e){base=null;}
    if(!base){drawCentred(ctx,img,b.x,b.y,b.w,b.h);return;}
    // Source at a sensible resolution, sampled bilinearly below.
    const sW=Math.max(2,Math.min(img.width,Math.round(fitted.w*sc*2.5)));
    const sH=Math.max(2,Math.round(sW*img.height/img.width));
    const src=makeCanvas(sW,sH),sg=src.getContext('2d');
    drawCrisp(sg,img,0,0,sW,sH);
    const sp=sg.getImageData(0,0,sW,sH).data;
    const shade=softShading(base,W,H);
    /* Light is normalised on the sleeve fabric under the logo only.
       Averaging the whole patch let the pale studio background dull
       a white logo on a dark sleeve to grey, which is why sleeve
       sponsors looked faint. */
    let mean=0,n=0;
    for(let gy=-0.7;gy<=0.7;gy+=0.14)for(let gx=-0.85;gx<=0.85;gx+=0.085){
      const px=Math.round((b.x+gx*halfW)*sc+t.e)-X, py=Math.round((b.y+gy*halfH)*sc+t.f)-Y;
      if(px>=0&&px<W&&py>=0&&py<H){mean+=lumAt(shade,(py*W+px)*4);n++;}
    }
    mean/=n||1;
    /* The logo is printed round a real arm cylinder: how far round
       depends on its width against the measured sleeve, so a wide
       sponsor wraps well round, a small square one sits flatter.
       The cylinder is shifted to the OUTER arm, James 16 Dec 2026:
       the artwork's centre sits out towards the silhouette and its
       outer end foreshortens and shades as it turns away, while the
       inner end stays on the front of the arm and well clear of the
       torso. */
    const theta=fitted.theta||Math.asin(Math.max(0.22,Math.min(0.96,fitted.w/(g.sleeveW||fitted.w/0.9))));
    const cyl=o=>Math.asin(Math.max(-1,Math.min(1,(0.20+0.78*o)*Math.sin(theta))));
    const cylIn=cyl(-1),cylOut=cyl(1);
    const cos=Math.cos(g.angle),sin=Math.sin(g.angle),d=base.data;
    const sample=(u,v)=>{
      const x=Math.max(0,Math.min(sW-1,(u+1)/2*(sW-1))),y=Math.max(0,Math.min(sH-1,(v+1)/2*(sH-1)));
      const x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(sW-1,x0+1),y1=Math.min(sH-1,y0+1);
      const fx=x-x0,fy=y-y0,out=[0,0,0,0];
      for(const [xx,yy,w] of [[x0,y0,(1-fx)*(1-fy)],[x1,y0,fx*(1-fy)],[x0,y1,(1-fx)*fy],[x1,y1,fx*fy]]){
        const i=(yy*sW+xx)*4;for(let c=0;c<4;c++)out[c]+=sp[i+c]*w;
      }
      return out;
    };
    for(let py=0;py<H;py++)for(let px=0;px<W;px++){
      const lx=(X+px-t.e)/sc-b.x,ly=(Y+py-t.f)/sc-b.y;
      const x=lx*cos+ly*sin,y=-lx*sin+ly*cos; // into the sleeve's own angle
      const p=x/halfW; if(Math.abs(p)>1) continue;
      const o=p*g.side; // +1 is always the outer arm, either sleeve
      const u=g.side*(2*(cyl(o)-cylIn)/(cylOut-cylIn)-1);
      const outer=Math.max(0,o);
      const hScale=1-0.10*p*p-0.09*outer; // outer end turns away
      const v=(y-g.curve*(1-p*p))/(halfH*hScale); if(Math.abs(v)>1) continue;
      const ink=sample(u,v); if(ink[3]<=2) continue;
      /* Silhouette lock: template region 1 is the shirt itself, so ink
         can never cross the sleeve edge or print over the cuff, whatever
         shape the artwork is. The fit below already sits inside; this
         is the second lock. */
      if(g.mask){ const mx=Math.floor((b.x+lx)*g.mask.scale),my=Math.floor((b.y+ly)*g.mask.scale);
        if(mx<0||my<0||mx>=g.mask.w||my>=g.mask.h||g.mask.regions[my*g.mask.w+mx]!==1) continue; }
      const i=(py*W+px)*4;
      const lum=lumAt(shade,i), orig=lumAt(d,i);
      const fabric=Math.max(0.86,Math.min(1.08,1+(lum-mean)/430+(orig-lum)/400));
      const cosPhi=Math.cos(cyl(o));
      const f=fabric*(0.80+0.20*cosPhi); // ink turns away from the light round the outer arm
      const a=(ink[3]/255)*0.98;
      for(let c=0;c<3;c++){
        const letter=Math.max(0,Math.min(255,ink[c]*f+(f-1)*36));
        d[i+c]=d[i+c]*(1-a)+letter*a;
      }
    }
    ctx.putImageData(base,X,Y);
  }
  function drawSponsor(ctx,spot,v,b,art){
    if(!v) return;
    const raw=sponsorImage(v),fitted=b.sleeve?sleeveFit(raw,b):fitSize(raw,b.w,b.h);
    // Top- or bottom-anchored spots keep that edge in place whatever
    // shape the customer's logo is.
    const y=b.top!=null?b.top+fitted.h/2:b.bottom!=null?b.bottom-fitted.h/2:b.y;
    if(!v.img){
      if(b.sleeve) drawSleeveSponsor(ctx,v,{...b,y},fitted);
      else drawFabricImage(ctx,v,b.x,y,fitted.w,fitted.h);
      return;
    }
    const panel=b.sleeve?{x:b.x,y,w:fitted.w*0.36,h:Math.max(fitted.h*0.8,14)}:{x:b.x,y,w:fitted.w,h:fitted.h};
    const pixels=panelPixels(ctx,panel,b.sleeve&&b.sleeve.mask);
    const decision=globalThis.SponsorColour.decide(v.analysis,pixels,v.mode||'auto');
    if(art){art.treatments=art.treatments||{};art.treatments[spot]={spot,mode:v.mode||'auto',treatment:decision.treatment};}
    const img=decision.treatment==='original'?v.img:v[decision.treatment];
    /* A one-colour sponsor crossing white and navy halves, stripes or
       a sash cannot read in either black or white alone. Real kit print
       solves that with a fine keyline, not a box: only when the actual
       panel is genuinely split between dark and light fabric. */
    const lums=pixels.map(([r,g,bl])=>(0.2126*r+0.7152*g+0.0722*bl)/255);
    /* Thin pattern lines and ordinary sleeve shade are not a split
       panel. A keyline there only makes a pale halo round readable
       ink, as it did on a lime sleeve with electric-blue lines. */
    const inkColour=decision.treatment==='white'?[255,255,255]
      :decision.treatment==='black'?[17,17,17]:(v.analysis&&v.analysis.colour)||[0,0,0];
    /* Royal on white is a real split too: shaded royal sits above
       the old 0.30 dark line, so a white sponsor vanished on the
       white half of a sash (final QA). Poor-contrast share is the
       guard against keylines on ordinary patterns. */
    /* Sleeves keep the stricter line: at sleeve size a keyline over
       thin contour lines swallows the lettering (QA 16 Dec 2026). */
    const share=b.sleeve?0.12:0.08, poor=b.sleeve?0.15:0.10;
    const split=lums.length&&lums.filter(v=>v<0.45).length/lums.length>share
      &&lums.filter(v=>v>0.62).length/lums.length>share
      &&globalThis.SponsorColour.poorFraction(inkColour,pixels)>poor;
    let keyline=null;
    if(split&&v.analysis&&v.analysis.oneColour){
      const ink=decision.treatment==='white'?1:decision.treatment==='black'?0
        :(0.2126*v.analysis.colour[0]+0.7152*v.analysis.colour[1]+0.0722*v.analysis.colour[2])/255;
      keyline=ink>0.5?v.black:v.white;
    }
    if(b.sleeve){
      if(keyline) for(const [dx,dy] of [[-1.2,0],[1.2,0],[0,-1.2],[0,1.2],[-0.85,-0.85],[0.85,-0.85],[-0.85,0.85],[0.85,0.85]])
        drawSleeveSponsor(ctx,keyline,{...b,x:b.x+dx,y:y+dy},fitted);
      drawSleeveSponsor(ctx,img,{...b,y},fitted);
    }else{
      if(keyline) for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])
        drawCentred(ctx,keyline,b.x+dx,y+dy,b.w,b.h);
      drawFabricImage(ctx,img,b.x,y,fitted.w,fitted.h);
    }
  }
  /* A sleeve sponsor is printed ROUND the arm, so its real width is the
     arc, not the projected width you see from the front. Fitting the
     flat artwork into the projected box (the old rule) made a wide 5:1
     sponsor tiny on a phone. Here the projected width sits inside the
     measured visible sleeve and the height comes from the arc, so wide
     artwork wraps and reads, square and tall artwork is contained by
     the safe sleeve height, and 4px is kept back for a keyline. */
  function sleeveFit(img,b){
    const aspect=img.width/img.height;
    const theta=aspect>=2.5?1.12:aspect>=1.3?0.95:0.80;
    const k=theta/Math.sin(theta); // arc / projected
    const w=Math.min(Math.max(10,b.w-4),Math.max(10,b.h-4)*aspect/k);
    return {w,h:w*k/aspect,theta};
  }
  function drawSponsors(ctx,sponsors,boxes,art){
    /* Right chest sponsors each keep their own position, 16 Dec 2026:
       the second sponsor alone used to stack up into the first slot,
       and adding one moved the other. Fixed slots, clear below the
       chest logo, whatever is present. */
    let bottom=null;
    for(const spot of ['rightChest1','rightChest2']){
      const v=sponsors[spot],b=boxes[spot]; if(!v||!b||b.stackTop==null) continue;
      const f=fitSize(sponsorImage(v),b.w,b.h);
      b.y=b.stackTop+f.h/2; bottom=Math.max(bottom||0,b.stackTop+f.h+9);
    }
    if(boxes.centre&&boxes.centre.top!=null&&bottom!=null)
      boxes.centre.top=Math.max(boxes.centre.top,bottom+2);
    for(const [spot,b] of Object.entries(boxes)) drawSponsor(ctx,spot,sponsors[spot],b,art);
  }


  /* ---------- Templates: real fabric, recoloured ----------
     Flat-colour ghost mannequin templates: magenta shirt, cyan trim,
     green shorts or trousers, yellow socks. Regions are recoloured
     pixel by pixel and the folds, seams and studio shading are kept. */
  /* Classification always happens at the template's own resolution
     (1120x2128). Thumbnails used to shrink the photograph to 200x380
     first and classify that, so collar, cuff and sock bands were a
     few blended pixels wide, the fixed 220-pixel island rule deleted
     real trim, mesh and stitching were averaged away and every edge
     was fuzzy before a colour was chosen. A thumbnail template is now
     derived from this native one (scaledTemplate below), never from a
     shrunk photograph. */
  function prepareTemplate(data,w,h){
    const regions=new Uint8Array(w*h),lum=new Float32Array(w*h);
    const histograms=[0,1,2,3,4].map(()=>new Uint32Array(256)),counts=[0,0,0,0,0];
    for(let i=0,p=0;i<data.length;i+=4,p++){
      const r=data[i],g=data[i+1],b=data[i+2]; let region=0;
      if(r>g+32&&b>g+12) region=1;
      else if(g>r+28&&g>b+25) region=3;
      else if(b>r+22&&g>r+18) region=2;
      else if(r>b+55&&g>b+35) region=4;
      else if(Math.max(r,g,b)-Math.min(r,g,b)>26){
        // Anti-aliased garment edges: recolour them with their garment
        // instead of leaving a magenta/green fringe round shorts and trim.
        const scores=[0,(r-g)+(b-g),(g-r)+(b-r),2*g-r-b,(r-b)+(g-b)];
        region=scores.indexOf(Math.max(...scores.slice(1)));
      }
      regions[p]=region; lum[p]=0.2126*r+0.7152*g+0.0722*b;
      if(region){histograms[region][Math.max(0,Math.min(255,Math.round(lum[p])))]++;counts[region]++;}
    }
    // Pale highlights and stitching inside a garment are not saturated
    // enough to classify and used to stay as white speckles on dark
    // shorts. Flood the real background in from the edges; every
    // unclassified pixel it cannot reach belongs to the garment around it.
    // Pale stitching and compression speckles classify as little islands
    // of trim inside the shorts, which showed white on dark kits. Drop
    // small islands and let the garment around them claim the pixels;
    // collars, cuffs and real seams are far bigger than this. The size
    // is an area, so it scales with the template: a fixed pixel count
    // is what ate whole cuffs when this ran on a shrunk thumbnail.
    const island=Math.max(20,Math.round(220*Math.pow(w/1120,2)));
    const seen=new Uint8Array(w*h);
    for(let start=0;start<w*h;start++){
      if(!regions[start]||seen[start]) continue;
      const region=regions[start],component=[],stack=[start];seen[start]=1;
      while(stack.length){const q=stack.pop();component.push(q);
        const x=q%w,y=(q/w)|0;
        for(const r of [x>0?q-1:-1,x<w-1?q+1:-1,y>0?q-w:-1,y<h-1?q+w:-1])
          if(r>=0&&!seen[r]&&regions[r]===region){seen[r]=1;stack.push(r);}
      }
      if(component.length<island) for(const q of component) regions[q]=0;
    }
    // Seal stitch lines first: a pale seam reaching the edge used to let
    // the background leak inside, leaving white speckles on dark shorts.
    let barrier=regions;
    for(let pass=0;pass<(w>=800?2:1);pass++){
      const grown=new Uint8Array(barrier);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x;
        if(!barrier[p]&&((x>0&&barrier[p-1])||(x<w-1&&barrier[p+1])||(y>0&&barrier[p-w])||(y<h-1&&barrier[p+w]))) grown[p]=9;
      }
      barrier=grown;
    }
    const outside=new Uint8Array(w*h),queue=[];
    const push=p=>{if(p>=0&&p<w*h&&!barrier[p]&&!outside[p]){outside[p]=1;queue.push(p);}};
    for(let x=0;x<w;x++){push(x);push((h-1)*w+x);}
    for(let y=0;y<h;y++){push(y*w);push(y*w+w-1);}
    while(queue.length){const p=queue.pop(),x=p%w,y=(p/w)|0;
      if(x>0)push(p-1); if(x<w-1)push(p+1); if(y>0)push(p-w); if(y<h-1)push(p+w);}
    let left=true;
    while(left){left=false;
      for(let y=0;y<h;y++) for(let x=0;x<w;x++){const p=y*w+x;
        if(regions[p]||outside[p]) continue;
        const n=(x>0&&regions[p-1])||(x<w-1&&regions[p+1])||(y>0&&regions[p-w])||(y<h-1&&regions[p+w]);
        if(n) regions[p]=n; else left=true;
      }
    }
    /* The sealed flood also claims the two-pixel ring round the
       garment, and the photograph's own anti-aliasing adds another
       pale pixel or two: recoloured, that ring is a bright halo in
       the kit colour round every sleeve, short and sock. Real garment
       fabric in these templates is strongly saturated even in shadow,
       so low-saturation pixels on the studio boundary are fringe and
       come off, a pass at a time. Interior stitching is never on that
       boundary and is untouched. */
    for(let pass=0;pass<4;pass++){
      const before=new Uint8Array(regions); let changed=false;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=y*w+x;
        if(!before[q]) continue;
        if(!((x>0&&!before[q-1])||(x<w-1&&!before[q+1])||(y>0&&!before[q-w])||(y<h-1&&!before[q+w]))) continue;
        const i=q*4;
        if(Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])<62){
          regions[q]=0; changed=true;
        }}
      if(!changed) break;
    }
    /* Clean the mask itself, 16 Dec 2026. WebP ringing along a collar
       or cuff leaves one-pixel spurs and notches in the hard mask,
       which read as a ragged, unclean trim edge however crisp the
       colour is. A pixel with at most two neighbours of its own kind
       is ringing, not garment, so the garment round it claims it.
       Real boundaries keep five or more and are untouched, so collar
       shape, cuff slope and sock ribbing do not move. */
    for(let pass=0;pass<2;pass++){
      const before=new Uint8Array(regions);
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const p=y*w+x,own=before[p];
        if(!own||(before[p-1]===own&&before[p+1]===own&&before[p-w]===own&&before[p+w]===own)) continue;
        const near=[0,0,0,0,0]; let same=0;
        for(const q of [p-w-1,p-w,p-w+1,p-1,p+1,p+w-1,p+w,p+w+1]){
          if(before[q]===own) same++; else if(before[q]) near[before[q]]++;
        }
        if(same<=2){
          let best=0; for(let r=1;r<=4;r++) if(near[r]>near[best]) best=r;
          if(best&&near[best]>=4) regions[p]=best;
        }
      }
    }
    /* The colour a customer picks is the colour of well-lit fabric,
       not the average of every fold and underarm shadow. The old
       reference was the region mean, so half of every garment sat
       above 1 and clipped: white collars and chests went flat paper
       white with the ribbing gone, red and royal went neon in the
       middle, and only the shadows had any fabric in them. The 78th
       percentile of the pixels that actually classified leaves
       headroom above the chosen colour and real folds below it. */
    const refs=histograms.map((hist,region)=>{
      if(!counts[region]) return 128;
      let n=0; const want=counts[region]*0.78;
      for(let v=0;v<256;v++){n+=hist[v]; if(n>=want) return Math.max(24,v);}
      return 255;
    });
    const bg=new Uint8ClampedArray(data);
    // The studio background is neutral grey. Any saturated pixel left
    // outside a garment is template fringe or compression speckle, so
    // neutralise it instead of leaving magenta and green dots on kits.
    for(let i=0,p=0;i<bg.length;i+=4,p++){
      if(regions[p]) continue;
      if(Math.max(bg[i],bg[i+1],bg[i+2])-Math.min(bg[i],bg[i+1],bg[i+2])>14)
        bg[i]=bg[i+1]=bg[i+2]=Math.round(lum[p]);
    }
    /* Template fringe is not fabric. The one or two pixels where the
       photograph blends garment into studio (or collar into shirt)
       carry the other side's brightness, and recoloured straight they
       are the bright halo round a yellow keeper shirt and the pale
       line round whites. Their luminance is replaced by the same
       garment just inside the boundary before any light is measured,
       so the edge takes the fabric's own shading and the coverage
       blend below does the anti-aliasing. Thin trim with no interior
       to borrow from is left alone. */
    {
      const suspect=new Uint8Array(w*h),byStudio=new Uint8Array(w*h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=y*w+x,r=regions[q]; if(!r) continue;
        for(const n of [x>0?q-1:-1,x<w-1?q+1:-1,y>0?q-w:-1,y<h-1?q+w:-1]){
          if(n<0||regions[n]!==r) suspect[q]=1;
          if(n<0||!regions[n]) byStudio[q]=1;
        }}
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=y*w+x;
        if(regions[q]&&!suspect[q]&&((x>0&&byStudio[q-1])||(x<w-1&&byStudio[q+1])
          ||(y>0&&byStudio[q-w])||(y<h-1&&byStudio[q+w]))) suspect[q]=2;}
      const clean=new Float32Array(lum);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=y*w+x,r=regions[q];
        if(!r||!suspect[q]) continue;
        for(const rad of [3,5]){
          let sum=0,n=0;
          for(let yy=Math.max(0,y-rad);yy<=Math.min(h-1,y+rad);yy++)
            for(let xx=Math.max(0,x-rad);xx<=Math.min(w-1,x+rad);xx++){
              const m=yy*w+xx;
              if(regions[m]===r&&!suspect[m]){sum+=lum[m];n++;}
            }
          /* Only the bright anomaly is fringe. A dark sleeve edge or
             seam shadow is the garment itself, and replacing it with
             brighter interior fabric would draw the halo back on. */
          if(n){clean[q]=Math.min(lum[q],sum/n*1.10+8);break;}
        }}
      lum.set(clean);
    }
    /* Fabric light and fine detail, separated and region-aware.
       light = the garment's own soft light (folds, underarm and side
       shading, sheen) against its lit reference; grain = luminance
       minus that soft light, the mesh, stitching, seams, ribbing and
       creases. The blur only ever averages pixels of the same region:
       the old blur mixed the pale studio, cyan collar and magenta
       shirt together, so strengthened detail painted a dark/light
       halo beside every collar, cuff, hem and raglan seam. Centred
       windows by prefix sums, as proved 15 Dec 2026. */
    const rad=Math.max(2,Math.round(w/800*5));
    const rowSum=new Float32Array(w*h),rowCount=new Uint16Array(w*h);
    /* Runs of one region, not five prefix tables per line: a row of a
       kit crosses a handful of garments, so this is the same centred
       region-aware window for a fraction of the phone's time. */
    for(let y=0;y<h;y++){
      const row=y*w; let x=0;
      while(x<w){
        const r=regions[row+x]; if(!r){x++;continue;}
        let end=x; while(end<w&&regions[row+end]===r) end++;
        const pref=new Float64Array(end-x+1);
        for(let i=x;i<end;i++) pref[i-x+1]=pref[i-x]+lum[row+i];
        for(let i=x;i<end;i++){
          const a=Math.max(x,i-rad),b=Math.min(end,i+rad+1);
          rowSum[row+i]=pref[b-x]-pref[a-x]; rowCount[row+i]=b-a;
        }
        x=end;
      }
    }
    const light=new Float32Array(w*h),grain=new Float32Array(w*h);
    for(let x=0;x<w;x++){
      let y=0;
      while(y<h){
        const r=regions[y*w+x]; if(!r){y++;continue;}
        let end=y; while(end<h&&regions[end*w+x]===r) end++;
        const pref=new Float64Array(end-y+1),seenN=new Int32Array(end-y+1);
        for(let i=y;i<end;i++){const q=i*w+x;
          pref[i-y+1]=pref[i-y]+rowSum[q]; seenN[i-y+1]=seenN[i-y]+rowCount[q];}
        for(let i=y;i<end;i++){const q=i*w+x;
          const a=Math.max(y,i-rad),b=Math.min(end,i+rad+1);
          const n=seenN[b-y]-seenN[a-y],soft=n?(pref[b-y]-pref[a-y])/n:lum[q];
          light[q]=soft/refs[r]; grain[q]=(lum[q]-soft)/refs[r];}
        y=end;
      }
    }
    /* Edge coverage: anti-aliased template edges are part garment,
       part studio. Recolouring them fully left a bright digital halo
       round every kit; blend the one boundary pixel back by its
       saturation. Internal collar, cuff and hem boundaries stay hard
       at native resolution: a blended pink/grey line there is exactly
       the fuzz James rejected, and the phone's own downscale
       anti-aliases the clean mask. */
    const cov=new Uint8Array(w*h).fill(255);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=y*w+x;if(!regions[q])continue;
      if((x>0&&!regions[q-1])||(x<w-1&&!regions[q+1])||(y>0&&!regions[q-w])||(y<h-1&&!regions[q+w])){
        const i=q*4,d=Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2]);
        cov[q]=Math.round(255*Math.max(0.25,Math.min(1,d/90)));}}
    return {w,h,regions,refs,bg,light,grain,cov,
      blendRegion:new Uint8Array(w*h),blendWeight:new Uint8Array(w*h)};
  }
  /* Thumbnail template from the native one, 16 Dec 2026. Every 2x2
     block of the 1120px template becomes one pixel of a 560px one:
     regions by real coverage (a collar/shirt pixel keeps both colours
     in their true proportion), fabric light and grain averaged from
     the garment pixels, studio averaged plain. Classification, trim
     and stitching are therefore the native ones at half size, and the
     finished thumbnail is downscaled once more to the retina canvas.
     Nothing is ever classified from a shrunk photograph again. */
  function scaledTemplate(t,targetW){
    const f=Math.round(t.w/targetW);
    if(f<2||t.w%f||t.h%f) return t;
    const w=t.w/f,h=t.h/f;
    const out={w,h,regions:new Uint8Array(w*h),refs:t.refs,bg:new Uint8ClampedArray(w*h*4),
      light:new Float32Array(w*h),grain:new Float32Array(w*h),cov:new Uint8Array(w*h),
      blendRegion:new Uint8Array(w*h),blendWeight:new Uint8Array(w*h),view:t.view};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const p=y*w+x,counts=[0,0,0,0,0];
      let light=0,grain=0,cov=0,garment=0; const studio=[0,0,0,0];
      for(let dy=0;dy<f;dy++)for(let dx=0;dx<f;dx++){
        const q=(y*f+dy)*t.w+x*f+dx;
        for(let c=0;c<4;c++) studio[c]+=t.bg[q*4+c]/(f*f);
        const r=t.regions[q]; if(!r) continue;
        counts[r]++; garment++; light+=t.light[q]; grain+=t.grain[q]; cov+=t.cov[q];
      }
      for(let c=0;c<4;c++) out.bg[p*4+c]=studio[c];
      if(!garment) continue;
      let first=0,second=0;
      for(let r=1;r<=4;r++){
        if(counts[r]>counts[first]){second=first;first=r;}
        else if(counts[r]>counts[second]) second=r;
      }
      out.regions[p]=first;
      out.light[p]=light/garment; out.grain[p]=grain/garment;
      out.cov[p]=Math.round(cov/(f*f));
      if(second&&counts[second]){
        out.blendRegion[p]=second;
        out.blendWeight[p]=Math.round(255*counts[second]/garment);
      }
    }
    return out;
  }
  /* Garment construction, measured per template 15 Dec 2026. The old
     code coloured designs in picture rectangles, so the shoulder panel
     was a maroon box pasted over a white shirt and stripes, hoops and
     the sash were sliced straight through the sleeves. Designs are now
     built on the shirt itself: the raglan seam curve traced from the
     collar to the armpit separates body from shoulder and sleeve, the
     sash lives on the body and ends at the seams, sleeve hoops run
     round the arm parallel to the cuff, and every boundary is
     anti-aliased. Only shirt pixels are ever coloured, so collar,
     cuffs, folds, stitching and shading stay the garment's own. */
  /* Raglan seams re-traced at native template resolution, 15 Dec 2026,
     each side of each template separately on the stitching itself
     (stitch-band centres measured every 10px from the 1120px
     templates' fine-detail peaks and checked on grid zooms; the
     garments are not symmetrical, so the right seam is never a mirror
     of the left). Below the armpit the curve runs down the background
     gap between sleeve and torso, so no sleeve or body pixel is cut.
     The old curve had nine points, sat several pixels off the stitching,
     mirrored one side onto the other, and was joined with smoothstep,
     whose slope is zero at every point: a scalloped, wobbly boundary
     with colour bleeding either side of the stitch line. */
  const RAGLAN={
    front:{
      left:[[55,318],[70,311],[80,302],[90,290],[100,275],[110,262.5],[120,253],[130,244.5],[140,237.5],[150,232.5],[160,229],[170,226],[180,224],[190,221],[200,219.5],[210,220],[220,222],[240,225],[260,227],[280,229],[300,231.5],[340,233]],
      right:[[55,480],[70,486],[80,493],[90,507],[100,523],[110,536],[120,546],[130,554],[140,561],[150,566],[160,569.5],[170,572],[180,574],[190,576],[200,576.5],[210,575.5],[220,574],[230,571.5],[240,568],[260,565],[300,565.5],[340,564]]},
    v:{
      left:[[60,314],[75,310],[80,306],[90,296],[100,278],[110,265],[120,254],[130,245.5],[140,238.5],[150,234],[160,229],[170,226],[180,225],[190,222.5],[200,222],[210,223],[220,224],[240,226],[260,228],[300,231],[340,233]],
      right:[[60,482],[75,486],[80,490],[90,502],[100,518],[110,533],[120,543],[130,551.5],[140,559],[150,564],[160,568.5],[170,570.5],[180,573],[190,575],[200,576],[210,576],[220,575],[230,573.5],[240,570],[260,567],[300,567],[340,565]]},
    back:{
      left:[[55,328],[60,324],[70,312],[80,300],[90,287],[100,273],[110,263],[120,255],[130,248],[140,241.5],[150,238],[160,234],[170,231],[180,228.5],[190,226.5],[200,224.5],[210,223.5],[220,225],[240,227],[260,228.5],[300,232.5],[340,235]],
      right:[[55,472],[60,476],[70,489],[80,501],[90,514],[100,526],[110,535.5],[120,543.5],[130,550.5],[140,556.5],[150,561],[160,564],[170,567.5],[180,570],[190,573],[200,574.5],[210,574.5],[220,573],[230,571],[240,569],[260,566],[300,562],[340,560]]},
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
  const seamCache=new Map();
  function seamX(view,y,side){
    const key=view+'|'+(side||'left')+'|'+Math.round(y*100);
    if(seamCache.has(key)) return seamCache.get(key);
    const out=seamCurve(view,y,side); seamCache.set(key,out); return out;
  }
  function seamCurve(view,y,side){
    const v=RAGLAN[view]||RAGLAN.front, pts=v[side]||v.left;
    if(y<=pts[0][0]) return pts[0][1];
    for(let i=1;i<pts.length;i++){
      if(y<=pts[i][0]){
        /* Cubic Hermite with the real slope through each traced point
           (centred difference), so the seam keeps one continuous
           direction collar to armpit: no kinks, no scallops. */
        const [y0,x0]=pts[i-1],[y1,x1]=pts[i],h=y1-y0,t=(y-y0)/h;
        const slope=j=>{const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];
          return (b[1]-a[1])/(b[0]-a[0]);};
        const m0=slope(i-1)*h,m1=slope(i)*h,t2=t*t,t3=t2*t;
        return (2*t3-3*t2+1)*x0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*x1+(t3-t2)*m1;
      }
    }
    return pts[pts.length-1][1];
  }
  /* One measured geometry per template, 800x1520. Football and rugby
     measured on their templates 15 Dec 2026 (torso, hem, sleeves,
     shorts seams at mark height; V-neck shorts sit a touch higher).
     Sport workers' templates bring their own geometry in their designs
     file and core merges it over these; anchors never drift per design. */
  const GEOMETRY={
    football:{cf:400,cw:320,logoX:320,logoY:192,collarBase:108,placketBottom:150,hem:675,
      backCollar:58,backHem:680,backCf:400,backCw:320,pxPerCm:8.5,
      sleeves:{right:{x:177,y:246,w:92,h:74,angle:0.20},left:{x:623,y:246,w:92,h:74,angle:0.20}},
      shorts:{crew:{rightSeam:204,leftSeam:588,hem:1055,legW:190},
              v:{rightSeam:206,leftSeam:591,hem:1050,legW:190}}},
    /* Long-sleeve goalkeeper measured on its template 16 Dec 2026:
       same torso, collar, hem and shorts as football (torso 238-558,
       hem 675, back collar 53, shorts hem about 1055), sleeves
       134-227 and 569-663 at upper-arm height. */
    'football-goalkeeper':{cf:400,cw:320,logoX:320,logoY:192,collarBase:108,placketBottom:150,hem:675,
      backCollar:53,backHem:679,backCf:400,backCw:320,pxPerCm:8.5,
      sleeves:{right:{x:180,y:312,w:88,h:84,angle:0.10},left:{x:616,y:312,w:90,h:84,angle:0.10}},
      shorts:{crew:{rightSeam:204,leftSeam:588,hem:1055,legW:190}}},
    rugby:{cf:399,cw:326,logoX:318,logoY:190,collarBase:108,placketBottom:148,hem:676,
      backCollar:55,backHem:678,backCf:400,backCw:324,pxPerCm:8.5,
      sleeves:{right:{x:174,y:238,w:86,h:68,angle:0.22},left:{x:622,y:238,w:90,h:68,angle:0.22}},
      shorts:{crew:{rightSeam:202,leftSeam:592,hem:1046,legW:190},
              v:{rightSeam:200,leftSeam:594,hem:1048,legW:190}}}
  };
  function seamTable(template,view,custom){
    if(custom&&(custom[view]||custom.front)) return custom[view]||custom.front;
    if(template==='rugby') return RAGLAN['rugby-'+view]||RAGLAN['rugby-front'];
    return RAGLAN[view]||RAGLAN.front;
  }
  function seamXFor(template,view,y,side,a,custom){
    const table=seamTable(template,view,custom);
    const key=(custom?'custom-':'')+template+'|'+view+'|'+side+'|'+Math.round(y*100);
    if(seamCache.has(key)) return seamCache.get(key);
    const pts=table[side]||table.left;
    let x;
    if(y<=pts[0][0]) x=pts[0][1];
    else{
      x=pts[pts.length-1][1];
      for(let i=1;i<pts.length;i++) if(y<=pts[i][0]){
        const [y0,x0]=pts[i-1],[y1,x1]=pts[i],h=y1-y0,t=(y-y0)/h;
        const slope=j=>{const p=pts[Math.max(0,j-1)],q=pts[Math.min(pts.length-1,j+1)];
          return (q[1]-p[1])/(q[0]-p[0]);};
        const m0=slope(i-1)*h,m1=slope(i)*h,t2=t*t,t3=t2*t;
        x=(2*t3-3*t2+1)*x0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*x1+(t3-t2)*m1; break;
      }
    }
    /* A template without traced seams borrows the proven seam shape
       shifted to its own centre and chest width: a flagged stopgap. */
    if(!custom&&a&&(a.cf!==400||a.cw!==320)&&template!=='football'&&template!=='rugby')
      x=a.cf+(x-400)*a.cw/320;
    seamCache.set(key,x); return x;
  }
  function helpers(kit,a,customSeams){
    /* Seam curves are asked for at every supersample of every shirt
       pixel; cache them per render by view, side and height instead of
       rebuilding a long string key millions of times. */
    const caches={};
    const seamX=(view,y,side)=>{
      const key=view+'|'+side, cache=caches[key]||(caches[key]=new Map());
      const k=Math.round(y*100);
      if(!cache.has(k)) cache.set(k,seamXFor(kit.template,view,y,side,a,customSeams));
      return cache.get(k);
    };
    const H={rgb,main:rgb(kit.main),contrast:rgb(kit.contrast),trim:rgb(kit.trim),
      cf:a.cf,cw:a.cw,hem:a.hem,collarBase:a.collarBase,backCollar:a.backCollar,backHem:a.backHem,
      geometry:a,seamX,
      body:(x,y,view)=>y>340||(x>=seamX(view,y,'left')&&x<=seamX(view,y,'right')),
      px:(x,view)=>view==='back'?2*a.cf-x:x,
      side:x=>x<a.cf?-1:1,
      mix:(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],
      tone:(c,f)=>[c[0]*f,c[1]*f,c[2]*f]};
    return H;
  }
  /* Pattern anti-aliasing, 16 Dec 2026. The old fixed 3x3 samples sat
     0.24 of an 800-space unit out whatever the canvas was, so on a
     thumbnail pixel four units wide they were all in the middle and
     diagonal print staircased, while nine pattern calls were paid for
     every plain pixel of a preview. Now the samples are sized to the
     pixel actually being drawn: four probes first, and only a pixel
     whose probes disagree (a real print boundary, dot or line) is
     resolved on a full 4x4 grid. Plain fabric and smooth fades cost
     four calls, edges get true coverage, and a boundary is one
     anti-aliased pixel wide at native size and at thumbnail size. */
  function patternSample(design,kit,x,y,view,H){
    let out;
    try{ out=design&&design.pattern?design.pattern(kit,x,y,view,H):[H.main,1]; }
    catch(e){ out=[H.main,1]; }
    let [c,f]=Array.isArray(out)&&(Array.isArray(out[0])||typeof out[0]==='string')?out:[out,1];
    if(typeof c==='string') c=rgb(c);
    return [c||H.main,f==null?1:f];
  }
  function patternColour(design,kit,x,y,view,H,unit,forceEdge){
    const u=unit||800/1120, at=[-3,-1,1,3].map(n=>n*u/8);
    const sample=(dx,dy)=>patternSample(design,kit,x+dx,y+dy,view,H);
    const grid=new Array(16);
    for(const i of [0,3]) for(const j of [0,3]) grid[j*4+i]=sample(at[i],at[j]);
    const probes=[grid[0],grid[3],grid[12],grid[15]];
    let spread=0;
    for(let c=0;c<3;c++){
      const v=probes.map(p=>p[0][c]);
      spread=Math.max(spread,Math.max(...v)-Math.min(...v));
    }
    const fs=probes.map(p=>p[1]);
    const edge=forceEdge||spread>3||Math.max(...fs)-Math.min(...fs)>0.015;
    if(edge) for(let j=0;j<4;j++) for(let i=0;i<4;i++)
      if(!grid[j*4+i]) grid[j*4+i]=sample(at[i],at[j]);
    const used=edge?grid:probes;
    let r=0,g=0,b=0,f=0;
    for(const [c,ff] of used){r+=c[0];g+=c[1];b+=c[2];f+=ff;}
    return [[r/used.length,g/used.length,b/used.length],f/used.length];
  }
  /* Colour IN the fabric, rebuilt 16 Dec 2026 after James called the
     kits colours plonked on, unprofessional and fuzzy. Four faults
     were in the old curve, all fixed here rather than tuned round:
       - the reference was the region mean, so lit fabric clipped flat
         (see prepareTemplate: it is the lit percentile now);
       - softness was judged by luminance, so yellow, lime, cyan and
         bright green were treated as pale and lost half their folds.
         Pale means a high minimum channel: white, cream and silver
         only. Saturated colours keep the garment's full light;
       - black and navy were only ever multiplied, so folds, mesh and
         stitching crushed to one flat dark block. Real dark fabric
         has a neutral sheen where it turns to the light and its
         stitching catches that light, so both are added here, scaled
         by how dark the dye is and gone by mid colours;
       - detail was folded into the tone curve, so ribbing and mesh in
         a highlight clipped with it. Detail is applied after the
         curve, at full strength, so a white collar keeps its rib and
         a white chest keeps its mesh without going silver grey.
     Every design panel, trim, shorts and sock takes the same light,
     so print is printed fabric, never a solid fill. */
  function shadeFabric(colour,f,light,grain){
    const pale=Math.min(colour[0],colour[1],colour[2])/255;
    const ink=(0.2126*colour[0]+0.7152*colour[1]+0.0722*colour[2])/255;
    const s=Math.max(0.10,Math.min(1.45,light));
    const bright=Math.max(0,ink-0.45)*(1-pale); // yellow, lime, cyan stay vivid
    const diffuse=s<=1?Math.pow(s,1-pale*0.62-bright*0.35)
      :1+(1-Math.exp(-(s-1)*2.4))*(0.17-pale*0.10);
    /* Mesh dots are small detail and stitching is large: a gentle
       curve keeps the mesh as fabric rather than speckle, especially
       on white, while seams, ribbing and stitching keep their bite. */
    const raw=Math.max(-0.30,Math.min(0.30,grain||0));
    const det=Math.sign(raw)*Math.pow(Math.abs(raw),1.12)*1.18*(1-pale*0.15);
    const factor=diffuse*(f==null?1:f)+det;
    const t=Math.max(0,Math.min(1,(s-0.70)/0.48));
    const sheen=30*t*t*(3-2*t)*Math.max(0,Math.min(1,1-ink*2.2))*(1-pale);
    const neutral=sheen+det*22*(1-pale*0.7);
    return [colour[0]*factor+neutral,colour[1]*factor+neutral,colour[2]*factor+neutral];
  }
  function drawTemplate(ctx,t,kit,view,design,a,customSeams){
    const out=ctx.createImageData(t.w,t.h); out.data.set(t.bg);
    const scale=t.w/800, unit=800/t.w;
    const fixed={2:rgb(kit.trim),3:rgb(kit.shorts),4:rgb(kit.socks)};
    const H=helpers(kit,a,customSeams);
    /* Speed without softening, 16 Dec final QA: contour and marble
       designs took seconds a side because four pattern probes were
       paid for every plain shirt pixel. Sample each shirt pixel centre
       once (plus a one-pixel halo), then give the full 4x4 coverage
       grid to every pixel whose neighbours disagree - the same edge
       pixels, at the same native resolution. Plain fabric and smooth
       fades keep their centre colour, which their probe average
       matched to within a shade. */
    if(!t._printRows){ let y0=t.h,y1=0;
      for(let y=0;y<t.h;y++) for(let x=0;x<t.w;x++){ const p=y*t.w+x;
        if(t.regions[p]===1||(t.blendRegion&&t.blendRegion[p]===1)){ if(y<y0)y0=y; if(y>y1)y1=y; break; } }
      t._printRows=[Math.min(y0,t.h-1),y1]; }
    const [py0,py1]=t._printRows, ph=Math.max(1,py1-py0+1);
    const needed=new Uint8Array(t.w*ph), centres=new Float32Array(t.w*ph*4),
          sampled=new Uint8Array(t.w*ph);
    for(let y=py0;y<=py1;y++) for(let x=0;x<t.w;x++){ const p=y*t.w+x;
      if(t.regions[p]===1||(t.blendRegion&&t.blendRegion[p]===1)) needed[(y-py0)*t.w+x]=1; }
    for(let y=py0;y<=py1;y++) for(let x=0;x<t.w;x++){
      const q=(y-py0)*t.w+x;
      if(!needed[q]&&!needed[q-1]&&!needed[q+1]&&!needed[q-t.w]&&!needed[q+t.w]) continue;
      const [c,f]=patternSample(design,kit,(x+0.5)/scale,(y+0.5)/scale,view,H);
      centres[q*4]=c[0]; centres[q*4+1]=c[1]; centres[q*4+2]=c[2]; centres[q*4+3]=f;
      sampled[q]=1;
    }
    const printedAt=(x,y)=>{
      const q=(y-py0)*t.w+x;
      for(const n of [q-1,q+1,q-t.w,q+t.w]){
        if(n<0||n>=sampled.length||!sampled[n]) continue;
        if(Math.abs(centres[q*4]-centres[n*4])>3||Math.abs(centres[q*4+1]-centres[n*4+1])>3
          ||Math.abs(centres[q*4+2]-centres[n*4+2])>3
          ||Math.abs(centres[q*4+3]-centres[n*4+3])>0.015)
          return patternColour(design,kit,(x+0.5)/scale,(y+0.5)/scale,view,H,unit,true);
      }
      return [[centres[q*4],centres[q*4+1],centres[q*4+2]],centres[q*4+3]];
    };
    for(let y=0;y<t.h;y++) for(let x=0;x<t.w;x++){
      const p=y*t.w+x,region=t.regions[p]; if(!region) continue;
      let printed=null;
      const shaded=r=>{
        if(r!==1) return shadeFabric(fixed[r],1,t.light[p],t.grain[p]);
        if(!printed) printed=printedAt(x,y);
        return shadeFabric(printed[0],printed[1],t.light[p],t.grain[p]);
      };
      let v=shaded(region);
      /* A derived thumbnail pixel that was part collar and part shirt
         keeps both colours in their native proportion. Native pixels
         carry no blend, so preview trim stays hard and clean. */
      const weight=t.blendWeight?t.blendWeight[p]/255:0;
      if(weight&&t.blendRegion[p]){
        const other=shaded(t.blendRegion[p]);
        v=v.map((n,c)=>n*(1-weight)+other[c]*weight);
      }
      const i=p*4,cov=t.cov?t.cov[p]/255:1;
      for(let c=0;c<3;c++) out.data[i+c]=t.bg[i+c]*(1-cov)+v[c]*cov;
      out.data[i+3]=255;
    }
    /* A preview canvas is the template's own size, so the garment goes
       down pixel for pixel. The old 1200px canvas upscaled the 1120px
       template by 7 percent with smoothing, which softened every mesh
       dot, stitch and trim edge on the kit. Any other size is a real
       downscale and gets high-quality smoothing. */
    const m=ctx.getTransform?ctx.getTransform():{a:1,d:1,e:0,f:0};
    if(Math.abs(800*Math.abs(m.a)-t.w)<0.01&&!m.e&&!m.f){ ctx.putImageData(out,0,0); return; }
    const tmp=makeCanvas(t.w,t.h);
    if(tmp){tmp.getContext('2d').putImageData(out,0,0);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(tmp,0,0,800,800*t.h/t.w);}
    else ctx.putImageData(out,0,0);
  }

  /* Official logo only. logos = {white:{img,crop:[x,y,w,h]},
     dark:{img,crop}|null}. The exact file is never altered: the crop
     is a drawImage source rectangle over its transparent padding,
     stepped down so the wordmark stays crisp at chest size. */
  function logoAspect(logos){
    const l=logos&&(logos.white||logos.dark); if(!l) return 2210/378;
    return l.crop?l.crop[2]/l.crop[3]:l.img.width/l.img.height;
  }
  function brandBox(a,logos){
    const w=a.logoW||0.34*a.cw;
    return {w,h:w/logoAspect(logos)};
  }
  function drawLogo(ctx,logo,x,y,w,h,keyline){
    if(!logo) return false;
    const [sx,sy,sw,sh]=logo.crop||[0,0,logo.img.width,logo.img.height];
    ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
    const sc=ctx.getTransform?Math.abs(ctx.getTransform().a)||1:1;
    let src=logo._mip;
    if(!src||src.width>w*sc*2.4||src.width<w*sc){
      let c=makeCanvas(sw,sh),g=c.getContext('2d');
      g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
      g.drawImage(logo.img,sx,sy,sw,sh,0,0,sw,sh); src=c;
      while(src.width>w*sc*2.4){
        const n=makeCanvas(Math.max(1,Math.round(src.width/2)),Math.max(1,Math.round(src.height/2)));
        const ng=n.getContext('2d');ng.imageSmoothingEnabled=true;ng.imageSmoothingQuality='high';
        ng.drawImage(src,0,0,n.width,n.height); src=n;
      }
      logo._mip=src;
    }
    if(keyline&&keyline!==logo){
      /* Mixed dark/light stripes: a thin printed keyline from the
         opposite version of the same artwork, never a block. */
      for(let i=0;i<12;i++){const t=i*Math.PI/6;
        drawLogo(ctx,keyline,x+Math.cos(t)*1.2,y+Math.sin(t)*1.2,w,h);}
    }
    ctx.drawImage(src,x,y,w,h); return true;
  }
  /* Which version reads on the panel actually behind the mark,
     16 Dec 2026 after James found no logos on the tops. Every pixel
     under the logo box is scored for contrast against white and
     against black, so a white stripe through the chest picks black
     (white-on-white is invisible) while plain dark and mid kits keep
     the exact gold/white file. No block is ever drawn behind it.
     Both versions exist, so a mark is always drawn. */
  function logoForPanel(ctx,b,logos){
    if(!logos||(!logos.white&&!logos.dark)) return {logo:null,skipped:false};
    if(!logos.white||!logos.dark) return {logo:logos.white||logos.dark,skipped:false};
    const pixels=panelPixels(ctx,b);
    if(!pixels.length) return {logo:logos.white,skipped:false};
    const badness=white=>{
      let n=0;
      for(const px of pixels){
        const L=relativeLuminance(px);
        const c=white?1.05/(L+0.05):(L+0.05)/0.055;
        n+=Math.max(0,4.5-c); // 3.2 let black 'pass' on green beside white pinstripes
      }
      return n/pixels.length;
    };
    const wBad=badness(true), bBad=badness(false);
    if(Math.abs(wBad-bBad)>0.08){
      const logo=wBad<bBad?logos.white:logos.dark;
      return {logo,keyline:Math.min(wBad,bBad)>0.25?(logo===logos.white?logos.dark:logos.white):null,skipped:false,wBad,bBad};
    }
    const lums=pixels.map(([r,g,bl])=>(0.2126*r+0.7152*g+0.0722*bl)/255).sort((x,y)=>x-y);
    const median=lums[Math.floor(lums.length/2)];
    const logo=median>0.58?logos.dark:logos.white;
    /* A near-tie is a split panel by definition: it needs the keyline
       most of all (exhaustive QA 16 Dec 2026). */
    return {logo,keyline:Math.min(wBad,bBad)>0.25?(logo===logos.white?logos.dark:logos.white):null,skipped:false,median,wBad,bBad};
  }

  /* Shorts marks from the garment, never leg centres: outer edge of
     each mark 3cm in from its side seam whatever shape the badge is,
     both bottoms level 3.5cm up from the hem. Wearer's right leg is
     picture left. Club badge left leg only if chosen, brand right leg,
     front only. Cricket geometry has no shorts, so no marks there. */
  function shortsMarks(a,collar,badgeImg,logos){
    if(!a.shorts) return null;
    const m=a.shorts[collar]||a.shorts.crew||a.shorts;
    if(m.rightSeam==null) return null;
    const px=a.pxPerCm||8.5, inset=3*px, legW=m.legW||Math.abs(m.leftSeam-m.rightSeam)/2;
    const bottom=m.hem-3.5*px;
    const lb=brandBox(a,logos), logo={w:lb.w*0.65,h:lb.h*0.65};
    logo.x=m.rightSeam+inset; logo.y=bottom-logo.h;
    let badge=null;
    if(badgeImg){
      const s=badgeSize(badgeImg,legW,logo.w,logo.h);
      badge={...s,x:m.leftSeam-inset-s.w,y:bottom-s.h};
    }
    return {...m,px,inset,legW,bottom,logo,badge};
  }

  /* Back lettering contrast from the ACTUAL pixels under the glyphs,
     16 Dec 2026. The old panel-median and split-fraction rules missed
     white numbers crossing a white stripe or panel. Now the glyphs
     are masked, every fabric pixel under them is sampled, and a proper
     printed keyline goes on whenever more than a trace of the lettering
     would not read, whatever the design. */
  function relativeLuminance([r,g,b]){
    const f=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);
  }
  function chooseLettering(pixels,preferred){
    const inks={'#ffffff':[255,255,255],'#17181a':[23,24,26]};
    const poor=hex=>{
      if(!pixels.length) return {fraction:0,severity:0};
      const L=relativeLuminance(inks[hex]||rgb(hex));
      let bad=0,severity=0;
      for(const p of pixels){
        const q=relativeLuminance(p);
        const ratio=(Math.max(L,q)+0.05)/(Math.min(L,q)+0.05);
        if(ratio<3) bad++;
        severity+=Math.max(0,3-ratio);
      }
      return {fraction:bad/pixels.length,severity:severity/pixels.length};
    };
    const scores={'#ffffff':poor('#ffffff'),'#17181a':poor('#17181a')};
    /* Any palette colour can be the number, 16 Dec 2026, not white or
       black only. The customer's colour is kept exactly; the keyline
       is what makes it read where it crosses a panel of its own kind. */
    let colour=/^#[0-9a-f]{6}$/i.test(preferred||'')?preferred
      :(scores['#ffffff'].fraction+scores['#ffffff'].severity
        <=scores['#17181a'].fraction+scores['#17181a'].severity?'#ffffff':'#17181a');
    const mine=scores[colour]||poor(colour);
    const keyline=mine.fraction>0.03
      ?(relativeLuminance(inks[colour]||rgb(colour))>0.22
        ?'rgba(10,10,12,.92)':'rgba(255,255,255,.94)'):null;
    return {colour,keyline,poor:mine.fraction,scores};
  }
  function glyphPixels(ctx,text,cx,y,size,weight,baseline){
    try{
      const font=(weight||900)+' '+size+'px Arial, Helvetica, sans-serif';
      ctx.save(); ctx.font=font;
      try{ctx.letterSpacing=Math.max(0.5,size*0.04)+'px';}catch(e){}
      const tw=ctx.measureText(text).width; ctx.restore();
      const x0=cx-tw/2-5, y0=baseline==='top'?y-5:y-size*0.62;
      const wL=tw+10, hL=baseline==='top'?size*0.92:size*1.24;
      const t=ctx.getTransform?ctx.getTransform():{a:1,d:1,e:0,f:0};
      const sc=Math.abs(t.a)||1;
      const X=Math.max(0,Math.round(x0*sc+t.e)),Y=Math.max(0,Math.round(y0*sc+t.f));
      const Wd=Math.max(1,Math.round(wL*sc)),Hd=Math.max(1,Math.round(hL*sc));
      const base=ctx.getImageData(X,Y,Wd,Hd).data;
      const mask=makeCanvas(Wd,Hd),mg=mask.getContext('2d');
      mg.scale(sc,sc); mg.translate(-x0,-y0);
      mg.textAlign='center'; mg.textBaseline=baseline||'top'; mg.font=font;
      try{mg.letterSpacing=Math.max(0.5,size*0.04)+'px';}catch(e){}
      mg.fillStyle='#fff'; mg.fillText(text,cx,y);
      const m=mg.getImageData(0,0,Wd,Hd).data,out=[];
      for(let i=0;i<m.length;i+=4*3) if(m[i+3]>128) out.push([base[i],base[i+1],base[i+2]]);
      return out;
    }catch(e){ return []; }
  }

  function drawFront(ctx,kit,design,art,logos,template,a,customSeams){
    const view=kit.collar==='v'&&template.view!=='front'?'v':'front';
    drawTemplate(ctx,template,kit,template.view||view,design,a,customSeams);
    const lb=brandBox(a,logos);
    const chest=logoForPanel(ctx,{x:a.logoX,y:a.logoY,w:lb.w,h:Math.max(lb.h,16)},logos);
    if(chest.logo) drawLogo(ctx,chest.logo,a.logoX-lb.w/2,a.logoY-lb.h/2,lb.w,lb.h,chest.keyline);
    const badge=drawBadge(ctx,art.badge,2*a.cf-a.logoX,a.logoY,a.cw,lb.w,lb.h);
    badgeName(ctx,art.badgeName,badge,a.cw,luminance(kit.main)<0.62);
    const boxes=sponsorBoxes({...a,logoH:lb.h});
    boxes.centre.top=centreSponsorTop({...a,logoH:lb.h},badge,art.badgeName);
    /* Sleeve ink is locked to the shirt region of this very template. */
    const mask={regions:template.regions,w:template.w,h:template.h,scale:template.w/800};
    for(const k of ['leftSleeve','rightSleeve']) if(boxes[k]&&boxes[k].sleeve) boxes[k].sleeve.mask=mask;
    drawSponsors(ctx,art.sponsors||{},boxes,art);
    const shorts=shortsMarks(a,kit.collar,art.shortsBadge?art.badge:null,logos);
    let shortsBadge=null,shortsLogoSkipped=false;
    if(shorts){
      const sl=logoForPanel(ctx,{x:shorts.logo.x+shorts.logo.w/2,y:shorts.logo.y+shorts.logo.h/2,
        w:shorts.logo.w,h:Math.max(shorts.logo.h,14)},logos);
      shortsLogoSkipped=sl.skipped;
      if(sl.logo) drawLogo(ctx,sl.logo,shorts.logo.x,shorts.logo.y,shorts.logo.w,shorts.logo.h,sl.keyline);
      if(shorts.badge){
        drawCrisp(ctx,art.badge,shorts.badge.x,shorts.badge.y,shorts.badge.w,shorts.badge.h);
        shortsBadge={w:shorts.badge.w,h:shorts.badge.h,
          cx:shorts.badge.x+shorts.badge.w/2,cy:shorts.badge.y+shorts.badge.h/2};
      }
    }
    return {badge,brand:lb,logoSkipped:chest.skipped||shortsLogoSkipped,shorts,shortsBadge,boxes,anchors:a};
  }
  function drawBack(ctx,kit,design,art,logos,template,a,customSeams){
    drawTemplate(ctx,template,kit,'back',design,a,customSeams);
    const cw=a.backCw||a.cw, cf=a.backCf||a.cf, collar=a.backCollar, hem=a.backHem||a.hem;
    const s=art.sponsors||{}, px=a.pxPerCm||8.5;
    const lb=brandBox(a,logos), bw=lb.w*0.72, bh=lb.h*0.72, logoTop=collar+2*px;
    const back=logoForPanel(ctx,{x:cf,y:logoTop+bh/2,w:bw,h:Math.max(bh,14)},logos);
    if(back.logo) drawLogo(ctx,back.logo,cf-bw/2,logoTop,bw,bh,back.keyline);
    let y=Math.max(logoTop+bh+0.06*cw,collar+0.20*cw);
    if(s.upperBack){ const f=fitSize(sponsorImage(s.upperBack),0.44*cw,0.12*cw);
      drawSponsor(ctx,'upperBack',s.upperBack,{x:cf,y:y+f.h/2,w:0.44*cw,h:0.12*cw},art); y+=f.h+0.04*cw; }
    let nameStyle=null;
    if(art.backName){
      const name=String(art.backName).trim().toUpperCase(), size=0.075*cw, cy=y+0.05*cw;
      nameStyle=chooseLettering(glyphPixels(ctx,name,cf,cy,size,800,'middle'),kit.numberColour);
      drawFabricText(ctx,name,cf,cy,size,0.78*cw,nameStyle.colour,800,nameStyle.keyline);
      y+=0.13*cw;
    }
    const number=String(art.number||'').replace(/\D/g,'').slice(0,2);
    let numberTop=null,numberStyle=null,numberSize=null;
    if(number){
      numberTop=Math.max(a.numberTop||collar+0.46*cw,y+0.02*cw);
      numberSize=Math.min(0.64*cw,Math.max(60,hem-numberTop-0.20*cw));
      numberStyle=chooseLettering(
        glyphPixels(ctx,number,cf,numberTop,numberSize,900,'top'),kit.numberColour);
      ctx.save();ctx.textAlign='center';ctx.textBaseline='top';
      ctx.font='900 '+numberSize+'px Arial, Helvetica, sans-serif';ctx.lineJoin='round';
      ctx.lineWidth=numberStyle.keyline?Math.max(8,numberSize*0.075):4;
      ctx.strokeStyle=numberStyle.keyline
        ||(numberStyle.colour==='#ffffff'?'rgba(10,10,12,.22)':'rgba(255,255,255,.18)');
      ctx.strokeText(number,cf,numberTop);
      ctx.fillStyle=numberStyle.colour;ctx.fillText(number,cf,numberTop);ctx.restore();
    }
    drawSponsor(ctx,'lowerBack',s.lowerBack,{x:cf,bottom:hem-0.09*cw,w:0.44*cw,h:0.16*cw},art);
    return {logoTop,logoSkipped:back.skipped,numberTop,numberSize,numberStyle,nameStyle};
  }
  return {W,H,PALETTE,GEOMETRY,badgeSize,fitSize,sponsorBoxes,centreSponsorTop,brandBox,
    shortsMarks,sleeveFit,chooseLettering,prepareTemplate,scaledTemplate,downscaleTo,shadeFabric,drawTemplate,drawFront,drawBack,
    drawFabricText,luminance,shade,seamX};

});
