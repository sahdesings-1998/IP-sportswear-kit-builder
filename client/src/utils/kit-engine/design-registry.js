/* One registry over the sport design files. Football and rugby were
   written to the proven patternAt(kit,x,y,view,seamX) shape before
   DESIGN-INTERFACE.md existed; cricket and hockey register per-design
   pattern(kit,x,y,view,H). Both are normalised here, once, so the app
   and renderer only ever see the interface shape. */
(function (root) {
  function colourways(list){
    return (list||[]).map((c,i)=>({id:c.id||'abc'[i]||String(i+1),
      name:c.name||c.label||c.id||('Colourway '+(i+1)),
      main:c.main,contrast:c.contrast,trim:c.trim,shorts:c.shorts,socks:c.socks,
      numberColour:c.numberColour}));
  }
  function normalise(d,pattern){
    const out={...d,colourways:colourways(d.colourways),
      goalkeeper:d.goalkeeper===true||d.gk===true,
      pattern:d.pattern||pattern};
    delete out.gk; delete out.default;
    if(!out.defaults&&out.colourways[0]) out.defaults={...out.colourways[0]};
    return out;
  }
  function registry(){
    const reg={football:{designs:[],templates:{}},rugby:{designs:[],templates:{}},
      cricket:{designs:[],templates:{}},hockey:{designs:[],templates:{}}};
    const F=root.IpsportsFootballDesigns;
    if(F) reg.football.designs=(F.DESIGNS||[]).map(d=>normalise(
      {...d,goalkeeperColourways:colourways((F.GK_DEFAULTS||{})[d.id])},
      (kit,x,y,view,H)=>F.patternAt(kit,x,y,
        kit.kitType==='goalkeeper'?(view==='back'?'gk-back':'gk-front'):view,H.seamX)));
    const R=root.IPSPORTS_RUGBY;
    if(R){
      reg.rugby.designs=(R.DESIGNS||[]).map(d=>normalise(d,
        (kit,x,y,view)=>R.patternAt(kit,x,y,view)));
      if(R.GEOMETRY) reg.rugby.templates.rugby={geometry:R.GEOMETRY};
    }
    for(const sport of ['football','rugby','cricket','hockey']){
      const given=(root.IPSPORTS_DESIGNS||{})[sport];
      if(!given) continue;
      const designs=Array.isArray(given)?given:given.designs;
      if(designs&&designs.length) reg[sport].designs=designs.map(d=>normalise(d));
      if(given.templates) Object.assign(reg[sport].templates,given.templates);
    }
    return reg;
  }
  /* Template image files. Goalkeeper long sleeves have their own. */
  function templateFiles(template){
    const stem=template;
    const sportFolder = stem.startsWith('football') ? 'football'
      : stem.startsWith('rugby') ? 'rugby'
      : stem.startsWith('cricket') ? 'cricket'
      : stem.startsWith('hockey') ? 'hockey'
      : 'logos';
    return {front:'/assets/'+sportFolder+'/'+stem+'-template-front.webp',
      back:'/assets/'+sportFolder+'/'+stem+'-template-back.webp',
      v:'/assets/'+sportFolder+'/'+stem+'-template-v.webp'};
  }
  root.DesignRegistry={registry,templateFiles,colourways};
})(typeof window!=='undefined'?window:globalThis);
