/* Automatic sponsor colour. Sponsors only, never the club badge.
   A one-colour or near one-colour sponsor that would not read on the
   actual panel behind its spot is shown white or black. A wordmark
   that is mostly neutral letters with a saturated accent (red first
   letter, black rest, 16 Dec 2026) keeps the accent and only its
   neutral letters flip, so it reads on purple without losing the red.
   Any other multi-colour sponsor, a coloured disc included, keeps
   its colours on Auto. The uploaded original is never
   changed; this only chooses a preview copy and records the treatment. */
(function (root) {
  function luminance([r,g,b]) {
    const f=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);};
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);
  }
  function contrast(a,b) {
    const x=luminance(a),y=luminance(b);
    return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
  }
  function analyse(data) {
    const bins=new Map(); let total=0;
    for(let i=0;i<data.length;i+=16) { // every fourth pixel is plenty
      if(data[i+3]<190) continue;
      total++;
      const key=[data[i],data[i+1],data[i+2]].map(v=>v>>5).join(',');
      const bin=bins.get(key)||{n:0,r:0,g:0,b:0};
      bin.n++;bin.r+=data[i];bin.g+=data[i+1];bin.b+=data[i+2];bins.set(key,bin);
    }
    if(!total) return {oneColour:true,colour:[0,0,0],coverage:1};
    const list=[...bins.values()].map(b=>({n:b.n,c:[b.r/b.n,b.g/b.n,b.b/b.n]}))
      .sort((a,b)=>b.n-a.n);
    const main=list[0].c;
    // Anti-aliasing and JPEG edges sit near the main colour. A real second
    // colour, even a red underline on black words, sits well away from it.
    const hue=c=>{
      const [r,g,b]=c.map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b);
      if(mx===mn) return 0;
      let h=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;
      return (h*60+360)%360;
    };
    const sat=c=>Math.max(...c)-Math.min(...c);
    let near=0;
    for(const b of list) {
      const d=Math.hypot(b.c[0]-main[0],b.c[1]-main[1],b.c[2]-main[2]);
      const dh=Math.min(Math.abs(hue(b.c)-hue(main)),360-Math.abs(hue(b.c)-hue(main)));
      // Pale anti-aliased edges keep the hue of a coloured logo, or stay
      // grey for a black or white one. A second real colour does neither.
      if(d<82||(sat(main)<35&&sat(b.c)<35)||(sat(main)>=35&&sat(b.c)>=25&&dh<28)) near+=b.n;
    }
    // Shares for the neutral-letters-plus-accent case. Saturated means
    // a real colour, neutral means black, white or grey ink.
    let satN=0,darkN=0,lightN=0;
    for(const b of list){
      const spread=Math.max(...b.c)-Math.min(...b.c);
      if(spread>=60) satN+=b.n;
      else if(spread<=40&&Math.max(...b.c)<=115) darkN+=b.n;
      else if(spread<=40&&Math.min(...b.c)>=170) lightN+=b.n;
    }
    return {oneColour:near/total>=0.90,colour:main.map(Math.round),coverage:near/total,
      saturated:satN/total,darkNeutral:darkN/total,lightNeutral:lightN/total};
  }
  function poorFraction(colour,panel) {
    if(!panel.length) return 0;
    return panel.filter(p=>contrast(colour,p)<3.6).length/panel.length;
  }
  function decide(analysis,panel,mode) {
    if(mode==='original'||mode==='white'||mode==='black')
      return {treatment:mode,mode,reason:'chosen'};
    // A blue disc with small white lettering counts as near one colour
    // by area, but flipping it solid white would destroy it, so any
    // real mix of saturated and neutral ink takes the careful path.
    if(!analysis.oneColour||((analysis.saturated||0)>=0.06
        &&((analysis.darkNeutral||0)+(analysis.lightNeutral||0))>=0.04)){
      /* Neutral letters with a saturated accent: the letters must be a
         real share and the colour must not dominate, or this is a
         coloured disc whose lettering is meant to stay as supplied.
         Only flip when the letters genuinely fail on this panel and
         the flipped colour genuinely reads. The accent is kept even
         where it is close to the shirt (red on red stays red; the
         customer can pick White), because recolouring a sponsor's
         brand colour by guesswork is worse. */
      const a=analysis;
      const flip=(share,ink,to,treatment)=>share>=0.30&&a.saturated>=0.06&&a.saturated<=0.60
        &&share>=a.saturated*0.7&&poorFraction(ink,panel)>0.30
        &&poorFraction(to,panel)<poorFraction(ink,panel)-0.15
        ? {treatment,mode:'auto',reason:'neutral letters, colour kept'} : null;
      return flip(a.darkNeutral||0,[17,17,17],[255,255,255],'colour-white')
        || flip(a.lightNeutral||0,[255,255,255],[17,17,17],'colour-black')
        || {treatment:'original',mode:'auto',reason:'multi-colour'};
    }
    const poor=poorFraction(analysis.colour,panel);
    if(poor<=0.30) return {treatment:'original',mode:'auto',reason:'reads well',poor};
    const score=c=>poorFraction(c,panel)+1.5*panel.filter(p=>contrast(c,p)<1.8).length/Math.max(1,panel.length);
    const white=score([255,255,255]), black=score([17,17,17]);
    // Stripes, halves and diagonals are judged over the whole spot, so
    // the colour that reads on more of the panel wins. White wins a tie
    // on coloured shirts, which is how kit sponsors are usually printed.
    return {treatment:white<=black+0.05?'white':'black',mode:'auto',reason:'poor contrast',poor,white,black};
  }
  function recolour(data,treatment) {
    const out=new Uint8ClampedArray(data);
    if(treatment==='white'||treatment==='black'){
      const v=treatment==='white'?255:17;
      for(let i=0;i<out.length;i+=4) if(out[i+3]>0) {out[i]=out[i+1]=out[i+2]=v;}
      return out;
    }
    if(treatment!=='colour-white'&&treatment!=='colour-black') return out;
    // Only neutral ink flips; every saturated pixel is byte-identical.
    for(let i=0;i<out.length;i+=4){
      if(!out[i+3]) continue;
      const c=[out[i],out[i+1],out[i+2]], spread=Math.max(...c)-Math.min(...c);
      if(spread>40) continue;
      if(treatment==='colour-white'&&Math.max(...c)<=140) out[i]=out[i+1]=out[i+2]=255;
      if(treatment==='colour-black'&&Math.min(...c)>=150) out[i]=out[i+1]=out[i+2]=17;
    }
    return out;
  }
  root.SponsorColour={analyse,contrast,decide,poorFraction,recolour,luminance};
})(globalThis);
