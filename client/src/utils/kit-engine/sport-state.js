/* One separate set of choices, colours and artwork per sport. A badge,
   sponsor, name, number or colour added to football must never turn
   up on rugby, cricket or hockey, in a preview or in an enquiry.

   Parametric kits, 16 Dec 2026: a design is a pattern on one template
   (see DESIGN-INTERFACE.md), recoloured from the palette. Brochure
   colourways are one-tap defaults only. Goalkeeper is the same design
   on the long-sleeve template in its own colours, never a design of
   its own, and James's rule is firm: no striped design in goalkeeper,
   vertical or hoops, and no halves. Brush, pinstripe and distressed
   stripes count as stripes. Outfield is unchanged. */
(function (root) {
  const SPORTS = ['football','rugby','cricket','hockey'];
  const GOALKEEPER_TEXT = 'Goalkeeper: same design, long sleeve, different colour';
  /* Inspected on the actual front renders, 16 Dec 2026. Out of GK:
     San Siro (vertical stripes), De Kuip (halves), Celtic Park
     (hoops), Maracana (vertical pinstripe), Wembley (brush vertical
     stripes), Goodison (vertical stripes), St James' Park (distressed
     vertical stripes). Kept in GK: La Bombonera (sash), Anfield (dot),
     Bernabeu (wave), Hampden (geometric), Highbury (raglan panel). */
  const GOALKEEPER_BANNED = ['san-siro','de-kuip','celtic-park','maracana',
    'wembley','goodison','st-james-park'];
  const GOALKEEPER_KEPT = ['la-bombonera','anfield','bernabeu','hampden','highbury'];
  const slug = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  function goalkeeperBanned(d){
    if(!d) return false;
    const id=typeof d==='string'?slug(d):slug(d.id||d.name);
    return GOALKEEPER_BANNED.includes(id)
      || (typeof d!=='string' && GOALKEEPER_BANNED.includes(slug(d.name)));
  }
  function goalkeeperAllowed(sport,d){
    return sport==='football' && !!d && !goalkeeperBanned(d)
      && (d.goalkeeper===true || GOALKEEPER_KEPT.includes(slug(d.id||d.name)));
  }
  const colours = () => ({main:'#1246b8',contrast:'#f7f7f5',trim:'#f7f7f5',
    shorts:'#f7f7f5',socks:'#1246b8',numberColour:'#ffffff'});
  const blank = () => ({design:null,colourway:null,kitType:'outfield',
    kit:colours(),
    goalkeeperKit:{main:'#ffd400',contrast:'#17181a',trim:'#17181a',
      shorts:'#17181a',socks:'#17181a',numberColour:'#17181a'},
    numberColourChosen:false,badge:null,sponsors:{},
    badgeName:'',backName:'',number:'10',showNumber:true,shortsBadge:false,
    treatments:{},options:{}});
  const create = () => Object.fromEntries(SPORTS.map(s=>[s,blank()]));
  function own(states,sport){ if(!SPORTS.includes(sport)) throw new Error('Unknown sport'); return states[sport]; }
  /* A stand-alone goalkeeper design must not appear, even if a designs
     file carries one by mistake. */
  const SEPARATE_GOALKEEPER = /(^|[-_\s])(goalkeeper|goalie|smock|gk)([-_\s]|$)/i;
  function isSeparateGoalkeeper(d){
    return !!d && (SEPARATE_GOALKEEPER.test(d.id||'') || SEPARATE_GOALKEEPER.test(d.name||''));
  }
  const visibleDesigns = list => (list||[]).filter(d=>d&&d.id&&!isSeparateGoalkeeper(d));
  /* Pick a design: brochure defaults in, goalkeeper reset if this
     design cannot be a goalkeeper, so a removed GK can never stay
     selected in state, on screen or in an enquiry. */
  function pickDesign(s,sport,d){
    s.design=d.id;
    const first=(d.colourways||[])[0];
    applyColourway(s,d,first||{id:null,...(d.defaults||{})});
    /* GK preview must start in the same colours as its thumbnail. */
    const gk=(d.goalkeeperColourways||[])[0];
    if(gk&&goalkeeperAllowed(sport,d)){
      for(const k of ['main','contrast','trim','shorts','socks']) if(gk[k]) s.goalkeeperKit[k]=gk[k];
      if(!s.numberColourChosen) s.goalkeeperKit.numberColour=isPale(s.goalkeeperKit.main)?'#17181a':'#ffffff';
    }
    if(!goalkeeperAllowed(sport,d)) s.kitType='outfield';
    return s;
  }
  function applyColourway(s,d,c){
    if(!c) return s;
    s.colourway=c.id||null;
    for(const k of ['main','contrast','trim','shorts','socks','numberColour'])
      if(c[k]) s.kit[k]=c[k];
    if(d&&d.whites){ s.kit.main='#f7f7f5'; s.kit.shorts='#f7f7f5'; }
    if(!c.numberColour&&!s.numberColourChosen)
      s.kit.numberColour=isPale(s.kit.main)?'#17181a':'#ffffff';
    return s;
  }
  function isPale(hex){
    const n=parseInt(String(hex||'#000').slice(1),16);
    return (0.2126*(n>>16&255)+0.7152*(n>>8&255)+0.0722*(n&255))/255>0.58;
  }
  /* The kit actually shown. Goalkeeper only where the design is allowed
     and a long-sleeve template exists; anything else is outfield, and
     the state is corrected so it cannot ride into the enquiry. */
  function shownKit(s,sport,d,hasGoalkeeperTemplate){
    const keeper=s.kitType==='goalkeeper'&&goalkeeperAllowed(sport,d)&&hasGoalkeeperTemplate!==false;
    if(s.kitType==='goalkeeper'&&!keeper) s.kitType='outfield';
    const c=keeper?s.goalkeeperKit:s.kit;
    const kit={sport,design:d&&d.id,template:keeper?sport+'-goalkeeper':sport,
      kitType:keeper?'goalkeeper':'outfield',collar:(d&&d.collar)||'crew',...c};
    if(d&&d.whites&&!keeper){ kit.main='#f7f7f5'; kit.shorts='#f7f7f5'; }
    return kit;
  }
  function kitEnquiry(s,sport,d,hasGoalkeeperTemplate){
    const k=shownKit(s,sport,d,hasGoalkeeperTemplate);
    const out={kit:k.kitType==='goalkeeper'?'Goalkeeper (long sleeve)':'Outfield',
      colourway:s.colourway||'Own colours',
      main:k.main,contrast:k.contrast,trim:k.trim,
      shorts:k.shorts,socks:k.socks,numberColour:k.numberColour};
    if(k.kitType==='goalkeeper'){ out.goalkeeper='Same design, long sleeve'; out.goalkeeperColour=k.main; }
    return out;
  }
  function artwork(states,sport){
    const s=own(states,sport);
    return {badge:s.badge&&s.badge.img,badgeName:s.badgeName,sponsors:{...s.sponsors},
      backName:sport==='cricket'?s.backName:'', // numbers only on the other sports
      number:s.showNumber?s.number:'',shortsBadge:sport==='cricket'?false:s.shortsBadge,
      treatments:s.treatments};
  }
  function enquiryFields(states,sport){
    const s=own(states,sport),a=artwork(states,sport);
    return {badgeName:a.badgeName.trim(),backName:a.backName.trim(),number:a.number,
      sponsors:Object.keys(s.sponsors).map(spot=>s.treatments[spot]||{spot,mode:s.sponsors[spot].mode,treatment:'original'})};
  }
  function fileEntries(states,sport){
    const s=own(states,sport),e=[];
    if(s.badge) e.push(['file_badge',s.badge.file]);
    for(const [spot,v] of Object.entries(s.sponsors)) e.push(['file_'+spot,v.file]);
    return e;
  }
  root.SportState={SPORTS,GOALKEEPER_TEXT,GOALKEEPER_BANNED,GOALKEEPER_KEPT,slug,create,
    isSeparateGoalkeeper,visibleDesigns,goalkeeperBanned,goalkeeperAllowed,
    pickDesign,applyColourway,shownKit,kitEnquiry,isPale,artwork,enquiryFields,fileEntries};
})(typeof window!=='undefined'?window:globalThis);
