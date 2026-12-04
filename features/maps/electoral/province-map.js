(function(root){
'use strict';const P=root.AnatolianProvinces;if(!P||!root.document)return;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>Math.round(Number(v)||0).toLocaleString('en-US'),pct=v=>(100*(Number(v)||0)).toFixed(2)+'%';
const names={rural:'Rural',workers:'Workers',capitalists:'Capitalists',petty_bourgeoisie:'Petty bourgeoisie',state_employees:'State employees',alevis:'Alevis',kurds:'Kurdish population'};
let overlay=null,detail=null,priorFocus=null,current=null,owner=null,cachedMap=null;
// Cartographic presentation only: no campaign qualities or election data are written.
const atlasNS='http://www.w3.org/2000/svg';

// PNG ID colors identify regions; election state continues to use the original province IDs.
const provinceColorIds={"adana":"#2882af","adiyaman":"#822828","afyon":"#af8282","agri":"#dcdcdc","amasya":"#558255","ankara":"#82dcaf","antalya":"#dc8228","artvin":"#28dc82","aydin":"#8255dc","balikesir":"#afdc55","bilecik":"#2855af","bingol":"#55dc28","bitlis":"#af5582","bolu":"#dcafdc","burdur":"#555555","bursa":"#82afaf","canakkale":"#dc5528","cankiri":"#28af82","corum":"#8228dc","denizli":"#afaf55","diyarbakir":"#2828af","edirne":"#55af28","elazig":"#af2882","erzincan":"#dc82dc","erzurum":"#552855","eskisehir":"#8282af","gaziantep":"#dc2828","giresun":"#288282","gumushane":"#55dcdc","hakkari":"#af8255","hatay":"#dcdcaf","icel":"#558228","isparta":"#82dc82","istanbul":"#dc55dc","izmir":"#28dc55","kahramanmaras":"#8255af","kars":"#afdc28","kastamonu":"#285582","kayseri":"#55afdc","kirklareli":"#af5555","kirsehir":"#dcafaf","kocaeli":"#555528","konya":"#82af82","kutahya":"#dc28dc","malatya":"#28af55","manisa":"#8228af","mardin":"#afaf28","mugla":"#282882","mus":"#5582dc","nevsehir":"#af2855","nigde":"#dc82af","ordu":"#552828","rize":"#828282","sakarya":"#afdcdc","samsun":"#288255","urfa":"#55dcaf","siirt":"#af8228","sinop":"#dcdc82","sivas":"#5555dc","tekirdag":"#82dc55","tokat":"#dc55af","trabzon":"#28dc28","tunceli":"#825582","usak":"#afafdc","van":"#285555","yozgat":"#55afaf","zonguldak":"#af5528"};
const rasterAssets={base:'img/poll-map-base.png',ids:'img/poll-map-ids.png',physical:'img/poll-map-physical.png',sea:'img/poll-map-sea.png'};
let rasterGeometry,rasterLoading,countryTooltip;
const rasterCenters=new Map();
function loadMapImage(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Could not load the election map image: '+src.split('?')[0]));image.src=src;});}
function hideCountryTooltip(){if(countryTooltip)countryTooltip.hidden=true;}
function countryTooltipAt(name,event,path){
 if(!countryTooltip){countryTooltip=document.createElement('div');countryTooltip.className='province-country-tooltip';countryTooltip.setAttribute('role','tooltip');document.body.append(countryTooltip);}
 const snapshot=path.closest('.province-map-canvas')?.atlasSnapshot;
 const when=snapshot&&snapshot.kind!=='poll'?snapshot.year+'-'+String(snapshot.month).padStart(2,'0')+'-'+(snapshot.week===2?'16':'01'):undefined;
 root.ColdWarGovernments.render(name,countryTooltip,when);countryTooltip.hidden=false;
 const box=path.getBoundingClientRect(),x=event.clientX??(box.left+box.width/2),y=event.clientY??box.top;
 countryTooltip.style.left=Math.max(8,Math.min(x+16,innerWidth-countryTooltip.offsetWidth-8))+'px';
 countryTooltip.style.top=Math.max(8,Math.min(y+16,innerHeight-countryTooltip.offsetHeight-8))+'px';
}
function installRasterGeometry(geometry){
 if(!geometry||geometry.sourceWidth!==3115||geometry.sourceHeight!==1611||geometry.regions.filter(r=>!r.country).length!==P.data.provinces.length)throw Error('Invalid precomputed election map');
 rasterGeometry=geometry;
 for(const r of geometry.regions)if(!r.country){rasterCenters.set(r.id,r.center);seatVisuals.setCenter(r.id,r.center);}
 mapMarkup=null;mapTemplate=null;return geometry;
}
async function computeRasterFallback(){
 const [base,ids]=await Promise.all([loadMapImage(rasterAssets.base),loadMapImage(rasterAssets.ids)]);
 const w=ids.naturalWidth,h=ids.naturalHeight,off=document.createElement('canvas');off.width=w;off.height=h;
 const ctx=off.getContext('2d',{willReadFrequently:true});ctx.drawImage(base,0,0);const land=ctx.getImageData(0,0,w,h).data;
 ctx.clearRect(0,0,w,h);ctx.drawImage(ids,0,0);const rgba=ctx.getImageData(0,0,w,h).data;
 return root.AnatolianRasterGeometry.compute({land,rgba,width:w,height:h,provinces:P.data.provinces,countries:root.ColdWarCountries,colorIds:provinceColorIds});
}
function loadRasterMap(){
 if(rasterLoading)return rasterLoading;
 rasterLoading=fetch('data/election-map-geometry.json?v=1').then(response=>{if(!response.ok)throw Error('Election geometry unavailable');return response.json();})
 .then(installRasterGeometry).catch(()=>computeRasterFallback().then(installRasterGeometry))
 .catch(error=>{rasterLoading=null;throw error;});return rasterLoading;
}
root.AnatolianProvinceRaster={load:loadRasterMap,assets:rasterAssets,colorIds:provinceColorIds};

let atlasSerial=0,selectedProvince=null,atlasMapMode='vanilla',atlasTurkeyOnly=false,atlasNoRivers=false,atlasShowAllNames=false,atlasVictoryMargins=false,atlasSeatMode='none';
/* Anatolian Dawn election dashboard: full-width fixed map, no zoom (v1). */
function atlasNode(tag,attrs={}){const el=document.createElementNS(atlasNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
function atlasButtonState(button,active){button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));}
function marginColor(color,votes){
 const values=Object.values(votes).map(Number).filter(Number.isFinite).sort((a,b)=>b-a),total=values.reduce((a,b)=>a+b,0);
 const margin=total>0?Math.max(0,(values[0]-(values[1]||0))/total):0;
 // 0 to 30 percentage points: 55% to 100% of the original ink over ivory.
 const ink=.55+.45*Math.min(1,margin/.30),rgb=/^#([a-f\d]{6})$/i.exec(color);
 if(!rgb)return color;
 return '#'+[0,2,4].map((offset,i)=>Math.round(parseInt(rgb[1].slice(offset,offset+2),16)*ink+[246,243,232][i]*(1-ink)).toString(16).padStart(2,'0')).join('');
}
 // Provincial seat visualizations (map presentation only; never reallocates seats).
 const seatVisuals=(()=>{
  const RING_OUTER=35.5,RING_INNER=20,BALL_RADIUS=10.2,BALL_STEP=23,SEAT_VISUAL_SCALE=.75;
  const provinceCenters=new Map(P.data.provinces.map(p=>[p.id,p.center]));
  // Keep party order stable across districts and elections, irrespective of vote rank.
  function seatsFor(p){
   if(!p||!p.seats||typeof p.seats!=='object'||Array.isArray(p.seats))return null;
   const entries=[];let total=0;
   for(const [key,count] of Object.entries(p.seats)){
    if(!Number.isSafeInteger(count)||count<0)return null;
    if(count>0){total+=count;entries.push({key,count});}
   }
   if(total<1||total>500)return null;
   entries.sort((a,b)=>root.AnatolianRules.compareParties(a.key,b.key));
   return {entries,total};
  }
  function available(snapshot){
   if(!snapshot||!['general','poll','senate'].includes(snapshot.kind)||snapshot.kind==='poll'&&snapshot.electionKind==='local')return false;
   return Array.isArray(snapshot.provinces)&&snapshot.provinces.some(p=>seatsFor(p)&&provinceCenters.has(p.id));
  }
  function arcPoint(angle,r){return [Math.cos(angle)*r,Math.sin(angle)*r];}
  // A pie wedge under a white center gives a clean, contiguous donut (no angular gaps).
  function wedge(start,end){
   const a=arcPoint(start,RING_OUTER),b=arcPoint(end,RING_OUTER),large=end-start>Math.PI?1:0;
   return `M0 0 L${a[0].toFixed(4)} ${a[1].toFixed(4)} A${RING_OUTER} ${RING_OUTER} 0 ${large} 1 ${b[0].toFixed(4)} ${b[1].toFixed(4)} Z`;
  }
  function segments(entries,total){
   let used=0;
   return entries.map(e=>{const start=360*used/total;used+=e.count;return {...e,start,end:360*used/total};});
  }
  function markers(snapshot,mode){
   if(!available(snapshot)||!['circular','ball'].includes(mode))return [];
   const out=[];
   for(const p of snapshot.provinces){
    const data=seatsFor(p),center=provinceCenters.get(p.id);
    if(!data||!Array.isArray(center)||!center.every(Number.isFinite))continue;
    const cols=mode==='ball'?Math.ceil(Math.sqrt(data.total)):1,rows=mode==='ball'?Math.ceil(data.total/cols):1;
    const width=(mode==='circular'?2*RING_OUTER:(cols-1)*BALL_STEP+2*BALL_RADIUS)*SEAT_VISUAL_SCALE;
    const height=(mode==='circular'?2*RING_OUTER:(rows-1)*BALL_STEP+2*BALL_RADIUS)*SEAT_VISUAL_SCALE;
    out.push({id:p.id,cx:center[0],cy:center[1],...data,cols,rows,width,height});
   }
   // Large delegations are placed first; stable tie-breaking avoids flicker.
   out.sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id));
   const placed=[];
   const offsets=[[0,0]];
   for(const radius of [18,36,54,72,90,108])for(let i=0;i<16;i++){
    const angle=Math.PI*2*i/16;
    offsets.push([Math.round(radius*Math.cos(angle)),Math.round(radius*Math.sin(angle))]);
   }
   for(const item of out){
    let best=null,bestCost=Infinity;
    for(const [dx,dy] of offsets){
     const x=item.cx+dx,y=item.cy+dy;
     const box={left:x-item.width/2,right:x+item.width/2,top:y-item.height/2,bottom:y+item.height/2};
     let overlap=0;
     for(const other of placed){
      const w=Math.max(0,Math.min(box.right+3,other.right+3)-Math.max(box.left-3,other.left-3));
      const h=Math.max(0,Math.min(box.bottom+3,other.bottom+3)-Math.max(box.top-3,other.top-3));
      overlap+=w*h;
     }
     const outside=Math.max(0,-45-box.left)**2+Math.max(0,box.right-1720)**2+Math.max(0,-48-box.top)**2+Math.max(0,box.bottom-(rasterGeometry?.height||765))**2;
     const cost=overlap*4+(dx*dx+dy*dy)*.19+outside*2;
     if(cost<bestCost){bestCost=cost;best={...box,x,y};if(cost===0)break;}
    }
    Object.assign(item,{x:best.x,y:best.y});placed.push(best);
   }
   // Keep source province order for consistent DOM order and accessibility.
   const order=new Map(snapshot.provinces.map((p,i)=>[p.id,i]));
   return out.sort((a,b)=>order.get(a.id)-order.get(b.id));
  }
  function render(layer,snapshot,mode){
   layer.replaceChildren();
   const items=markers(snapshot,mode);
   for(const p of items){
    const g=atlasNode('g',{class:'atlas-seat-marker atlas-seat-'+mode,'data-seat-province':p.id,'data-seat-total':p.total,transform:`translate(${p.x} ${p.y}) scale(${SEAT_VISUAL_SCALE})`,'pointer-events':'none'});
    if(mode==='circular'){
     const segs=segments(p.entries,p.total);
     for(const e of segs){
      const color=P.colors[e.key]||P.colors.other||P.colors.other;
      if(e.count===p.total)g.append(atlasNode('circle',{r:RING_OUTER,fill:color}));
      else g.append(atlasNode('path',{d:wedge((e.start-90)*Math.PI/180,(e.end-90)*Math.PI/180),fill:color}));
     }
     g.append(atlasNode('circle',{r:RING_OUTER,fill:'none',stroke:'#f0eee8','stroke-width':.85}));
     g.append(atlasNode('circle',{r:RING_INNER,fill:'#fff'}));
     const label=atlasNode('text',{x:0,y:0,'text-anchor':'middle','dominant-baseline':'central','font-size':19,'font-family':'Arial, sans-serif','font-weight':'700',fill:'#111'});
     label.textContent=String(p.total);g.append(label);
    }else{
     // Row-major compact square packing, grouped by party (largest delegation first).
     const ordered=p.entries.slice().sort((a,b)=>root.AnatolianRules.compareParties(a.key,b.key));
     let n=0;
     for(const e of ordered)for(let i=0;i<e.count;i++){
      const row=Math.floor(n/p.cols),col=n%p.cols;
      const x=(col-(p.cols-1)/2)*BALL_STEP,y=(row-(p.rows-1)/2)*BALL_STEP;
      g.append(atlasNode('circle',{cx:x,cy:y,r:BALL_RADIUS,fill:P.colors[e.key]||P.colors.other||P.colors.other,stroke:'#202020','stroke-width':1.2}));n++;
     }
    }
    layer.append(g);
   }
   return items;
  }
  return {available,seatsFor,segments,markers,render,setCenter:(id,center)=>provinceCenters.set(id,center)};
 })();
 root.AnatolianSeatVisuals=seatVisuals;

function setupAtlas(canvas,allowMargin=true,snapshot=null){
 const svg=canvas.querySelector('svg');if(!svg||svg.dataset.atlas)return;canvas.atlasSnapshot=snapshot;svg.dataset.atlas='true';
 const fixedPresentation=!!canvas.closest('.election-results-map,.municipal-control-map');
 canvas.classList.toggle('atlas-fixed-presentation',fixedPresentation);
 const uid='atlas-'+(++atlasSerial),paths=[...svg.querySelectorAll('[data-province]')];
 // Additional sea space leaves room for geographic labels without changing any path.
 const raster=svg.dataset.raster==='true',home=raster?{x:0,y:0,w:rasterGeometry.width,h:rasterGeometry.height}:{x:-85,y:-75,w:1845,h:865};
 if(raster)canvas.style.setProperty('--map-border','#000');
  svg.setAttribute('viewBox',`${home.x} ${home.y} ${home.w} ${home.h}`);
 const defs=atlasNode('defs');defs.innerHTML=`<filter id="${uid}-shadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.8" flood-color="#283c41" flood-opacity=".22"/></filter><linearGradient id="${uid}-ink" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".055"/><stop offset="1" stop-color="#30291d" stop-opacity=".035"/></linearGradient>`;svg.prepend(defs);
 const viewport=atlasNode('g',{class:'atlas-geography'});while(defs.nextSibling)viewport.append(defs.nextSibling);svg.append(viewport);
 const turkeyClipId=uid+'-turkey-only';
 const turkeyClipPaths=new Map(),regionById=raster?new Map(rasterGeometry.regions.map(r=>[r.id,r])):null;
 if(raster){
  const clip=atlasNode('clipPath',{id:turkeyClipId,clipPathUnits:'userSpaceOnUse'});
  for(const path of paths){const shape=atlasNode('path',{d:path.getAttribute('d'),fill:'#000',stroke:'none'});clip.append(shape);turkeyClipPaths.set(path.dataset.province,shape);}
  defs.append(clip);
 }
 const silhouette=atlasNode('g',{class:'atlas-silhouette',filter:`url(#${uid}-shadow)`,'aria-hidden':'true'}),shade=atlasNode('g',{class:'atlas-ink','aria-hidden':'true'});
 for(const path of raster?[]:paths){for(const [group,attrs] of [[silhouette,{fill:'#526366',stroke:'#526366','stroke-width':'3'}],[shade,{fill:`url(#${uid}-ink)`}]]){const copy=atlasNode('path',{d:path.getAttribute('d'),...attrs});group.append(copy);}}
 if(!raster){viewport.prepend(silhouette);viewport.append(shade);}
 if(raster){
  viewport.append(atlasNode('image',{class:'atlas-raster-physical',href:rasterAssets.physical,x:0,y:0,width:home.w,height:home.h,'pointer-events':'none'}));
  viewport.append(atlasNode('path',{class:'atlas-turkey-outline',d:rasterGeometry.turkeyOutline,'aria-hidden':'true','pointer-events':'none'}));
 }
 if(raster){
  const hoverLayer=atlasNode('g',{class:'atlas-region-hover','aria-hidden':'true','pointer-events':'none'});viewport.append(hoverLayer);
  const regions=new Map(rasterGeometry.regions.map(r=>[r.id,r]));
  for(const path of svg.querySelectorAll('[data-province],[data-country]'))path.atlasOutline=regions.get(path.dataset.province||path.dataset.country)?.outline;
  function highlight(path){
   hoverLayer.replaceChildren();if(!path||!path.atlasOutline)return;
   hoverLayer.append(atlasNode('path',{d:path.atlasOutline,[path.dataset.country?'data-hover-country':'data-hover-province']:path.dataset.country||path.dataset.province}));
  }
  svg.addEventListener('pointerover',event=>highlight(event.target.closest?.('[data-province],[data-country]')));
  svg.addEventListener('pointerleave',()=>highlight(svg.contains(document.activeElement)?document.activeElement:null));
  svg.addEventListener('focusin',event=>highlight(event.target.closest?.('[data-province],[data-country]')));
  svg.addEventListener('focusout',()=>highlight(null));
 }else{
 const physHover=atlasNode('g',{class:'atlas-physical-hover','aria-hidden':'true','pointer-events':'none'});viewport.append(physHover);
  let hoverId=null;
  function clearPhysicalHover(){hoverId=null;physHover.replaceChildren();}
  svg.addEventListener('pointerover',e=>{if(!(canvas.classList.contains('atlas-mode-physical')||canvas.classList.contains('atlas-mode-combined')))return;const p=e.target.closest?.('[data-province]');const id=p?.dataset.province||null;if(id===hoverId)return;clearPhysicalHover();if(p){hoverId=id;for(const q of paths)if(q.dataset.province===id)physHover.append(atlasNode('path',{d:q.getAttribute('d'),fill:'none'}));}});
  svg.addEventListener('pointerleave',clearPhysicalHover);
 }
 viewport.append(atlasNode('g',{class:'atlas-selection','aria-hidden':'true'}));
 const labels=atlasNode('g',{class:'atlas-labels','aria-hidden':'true'});viewport.append(labels);
 const candidates=[];
 const major=["edirne","istanbul","canakkale","bursa","kocaeli","izmir","mugla","antalya","icel","adana","hatay","afyon","konya","ankara","zonguldak","sinop","trabzon","sivas","malatya","tunceli","diyarbakir","erzurum","kars","van"];
 for(const p of [...P.data.provinces].sort((a,b)=>(major.includes(b.id)?1:0)-(major.includes(a.id)?1:0))){const text=atlasNode('text',{class:'atlas-city',x:(raster&&rasterCenters.get(p.id)||p.center)[0],y:(raster&&rasterCenters.get(p.id)||p.center)[1],'text-anchor':'middle'});text.textContent=p.id==='istanbul'?'İstanbul':p.id==='izmir'?'İzmir':p.name;labels.append(text);candidates.push({text,major:major.includes(p.id),x:(raster&&rasterCenters.get(p.id)||p.center)[0],y:(raster&&rasterCenters.get(p.id)||p.center)[1]});}
 // Sea positions use the original map coordinates; each candidate is checked against land.
 for(const [name,sx,sy,size] of (raster?[['Black Sea',1050,65,13],['Aegean Sea',60,580,10],['Mediterranean Sea',560,760,13],['Sea of Marmara',270,180,9]]:[['Black Sea',860,-30,13],['Aegean Sea',-35,375,10],['Mediterranean Sea',640,755,13],['Sea of Marmara',210,160,9]])){const text=atlasNode('text',{class:'atlas-sea',x:sx,y:sy,'text-anchor':'middle','font-size':size});if(name==='Aegean Sea')text.setAttribute('transform',`rotate(-90 ${sx} ${sy})`);text.textContent=name;labels.append(text);candidates.push({text,sea:true,x:sx,y:sy,size});}
   const controls=document.createElement('div');controls.className='atlas-controls';
   const settingsSlot=canvas.closest('.province-map-window')?.querySelector('.province-map-settings')||canvas.parentElement.querySelector(':scope > .province-map-settings');
   const electionPanel=raster;
   if(electionPanel){
    controls.classList.add('atlas-customization');
    controls.innerHTML='<div class="atlas-customization-title">Map Customization</div>'+
     '<div class="atlas-customization-group" role="group" aria-label="Map Appearance"><div class="atlas-customization-label">Map Appearance</div><div class="atlas-customization-options atlas-customization-appearance">'+
     '<button type="button" data-atlas-mode="vanilla" aria-pressed="false">Vanilla</button><button type="button" data-atlas-mode="physical" aria-pressed="false">Physical</button><button type="button" data-atlas="turkey-only" aria-pressed="false" title="Hide the sea and neighboring countries with either map appearance.">Turkey Only</button><button type="button" data-atlas="no-rivers" aria-pressed="false" title="Fill river channels with each province’s winning-party color.">No Rivers</button></div></div>'+
     '<div class="atlas-customization-group" role="group" aria-label="Map Details"><div class="atlas-customization-label">Map Details</div><div class="atlas-customization-options atlas-customization-details">'+
     '<button type="button" data-atlas="labels" aria-pressed="false">All province names</button>'+(allowMargin?'<button type="button" data-atlas="margin" aria-pressed="false">Victory margins</button>':'')+'</div></div>'+
     (allowMargin?'<div class="atlas-customization-group" role="group" aria-label="Seat Representation"><div class="atlas-customization-label">Seat Representation</div><div class="atlas-customization-options atlas-customization-seats">'+
     '<button type="button" data-atlas-seat="none" aria-pressed="false">None</button><button type="button" data-atlas-seat="circular" aria-pressed="false">Circular</button><button type="button" data-atlas-seat="ball" aria-pressed="false">Ball</button></div></div>':'');
   }else{
    // The municipality map retains its original, independent controls.
    controls.innerHTML='<label><input type="checkbox" data-atlas="labels"> All province names</label><label><input type="checkbox" data-atlas-mode="physical" disabled> Physical Map</label>'+(allowMargin?'<label><input type="checkbox" data-atlas="margin"> Victory margins</label>':'');
   }
  if(!fixedPresentation){if(settingsSlot)settingsSlot.replaceChildren(controls);else canvas.before(controls);}
  else settingsSlot?.remove();
  canvas.removeAttribute('title');
   const all=controls.querySelector('[data-atlas="labels"]');
   if(!electionPanel)all.checked=atlasShowAllNames;
   const syncDetailButtons=()=>{
    if(!electionPanel)return;
    atlasButtonState(all,atlasShowAllNames);
    const marginButton=controls.querySelector('[data-atlas="margin"]');
    if(marginButton)atlasButtonState(marginButton,atlasVictoryMargins);
   };
   syncDetailButtons();
 const turkeyOnly=controls.querySelector('[data-atlas="turkey-only"]');
 canvas.atlasTurkeyOnlySync=()=>{
  const enabled=raster&&(fixedPresentation||!!turkeyOnly&&atlasTurkeyOnly);
  canvas.classList.toggle('atlas-turkey-only',enabled);
  if(enabled)viewport.setAttribute('clip-path','url(#'+turkeyClipId+')');else viewport.removeAttribute('clip-path');
  if(turkeyOnly)atlasButtonState(turkeyOnly,enabled);
  root.requestAnimationFrame(layout);
 };
 if(turkeyOnly)turkeyOnly.onclick=()=>{atlasTurkeyOnly=!atlasTurkeyOnly;hideCountryTooltip();root.AnatolianSyncAtlasModes?.();};
 const noRivers=controls.querySelector('[data-atlas="no-rivers"]');let riversMode=false,riverMask=null;
 canvas.atlasNoRiversSync=()=>{
  const enabled=raster&&!fixedPresentation&&atlasNoRivers;
  if(noRivers)atlasButtonState(noRivers,enabled);
  canvas.classList.toggle('atlas-no-rivers',enabled);
  if(enabled===riversMode)return;riversMode=enabled;
  if(enabled&&!riverMask){
   riverMask=atlasNode('mask',{id:uid+'-river-texture',maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:0,y:0,width:home.w,height:home.h,'mask-type':'luminance'});
   riverMask.append(atlasNode('rect',{x:0,y:0,width:home.w,height:home.h,fill:'#fff',stroke:'none'}));
   for(const r of rasterGeometry.regions)if(!r.country&&r.riverPath)riverMask.append(atlasNode('path',{d:r.riverPath,fill:'#000',stroke:'none'}));
   defs.append(riverMask);
  }
  for(const path of paths){const r=regionById?.get(path.dataset.province);if(!r)continue;const d=enabled?(r.noRiversPath||r.path):r.path;path.setAttribute('d',d);turkeyClipPaths.get(r.id)?.setAttribute('d',d);}
  const physical=svg.querySelector('.atlas-raster-physical');
  if(physical){if(enabled)physical.setAttribute('mask','url(#'+uid+'-river-texture)');else physical.removeAttribute('mask');}
  root.requestAnimationFrame(layout);
 };
 if(noRivers)noRivers.onclick=()=>{atlasNoRivers=!atlasNoRivers;root.AnatolianSyncAtlasModes?.();};
 function layout(){
  if(!svg.isConnected)return;
  const rect=svg.getBoundingClientRect();
  if(!rect.width)return;
  const fontScale=home.w/rect.width;
  const showAllNames=!fixedPresentation&&atlasShowAllNames;
  const occupied=[...svg.querySelectorAll('.atlas-seat-markers .atlas-seat-marker')]
    .map(marker=>marker.getBoundingClientRect()).filter(box=>box.width&&box.height);
  const visible=candidates.filter(c=>{
   const show=!(c.sea&&(fixedPresentation||turkeyOnly&&atlasTurkeyOnly))&&(c.sea||c.major||showAllNames);
   c.text.style.display=show?'':'none';
   if(show){
    const size=c.sea?c.size:showAllNames?9.25:10.5;
    c.text.setAttribute('font-size',size*fontScale);
    c.text.setAttribute('x',c.x);
    c.text.setAttribute('y',c.y);
   }
   return show;
  });
  // Read each SVG geometry once. Coordinate candidates differ by translation.
  const measurements=visible.map(c=>({c,box:c.text.getBoundingClientRect(),matrix:c.text.getScreenCTM()}));
  const inverse=svg.getScreenCTM()?.inverse();
  const positions=[];
  for(const {c,box,matrix} of measurements){
   const offsets=c.sea?[[0,0]]:[[0,0],[0,-14],[0,14],[-17,0],[17,0],[0,-28],[0,28],[-24,-14],[24,-14],[-24,14],[24,14],...(occupied.length?[[0,-44],[0,44],[-44,0],[44,0],[-34,-34],[34,-34],[-34,34],[34,34],[0,-64],[0,64],[-64,0],[64,0]]:[])];
   const options=offsets.map(([dx,dy])=>{
    const ox=dx*fontScale,oy=dy*fontScale;
    const sx=matrix?matrix.a*ox+matrix.c*oy:0,sy=matrix?matrix.b*ox+matrix.d*oy:0;
    return {x:c.x+ox,y:c.y+oy,dx,dy,b:{left:box.left+sx,right:box.right+sx,top:box.top+sy,bottom:box.bottom+sy,width:box.width}};
   });
   function onLand(b){
    if(!inverse)return true;
    for(let x=b.left;x<=b.right;x+=Math.max(2,b.width/30)){
     for(const y of [b.top,(b.top+b.bottom)/2,b.bottom]){
      const point=new DOMPoint(x,y).matrixTransform(inverse);
      if(paths.some(p=>p.isPointInFill(point)))return true;
     }
    }
    return false;
   }
   const pad=2;
   let chosen=options.find(({b})=>
    b.left>=rect.left+pad&&b.right<=rect.right-pad&&b.top>=rect.top+pad&&b.bottom<=rect.bottom-pad&&
    !occupied.some(a=>b.left<a.right+pad&&b.right>a.left-pad&&b.top<a.bottom+pad&&b.bottom>a.top-pad)&&
    (!c.sea||!onLand(b)));
   if(!chosen&&(c.major||(!c.sea&&showAllNames))){
    let bestScore=Infinity;
    for(const option of options){
     const {b,dx,dy}=option;
     if(b.left<rect.left||b.right>rect.right||b.top<rect.top||b.bottom>rect.bottom)continue;
     let score=(dx*dx+dy*dy)*.02;
     for(const a of occupied)score+=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))*5;
     if(score<bestScore){bestScore=score;chosen=option;}
    }
    chosen=chosen||options[0];
   }
   if(chosen)occupied.push(chosen.b);
   positions.push({text:c.text,chosen});
  }
  for(const {text,chosen} of positions){
   if(chosen){
    text.setAttribute('x',chosen.x);
    text.setAttribute('y',chosen.y);
   }else text.style.display='none';
  }
 }

   if(electionPanel)all.onclick=()=>{atlasShowAllNames=!atlasShowAllNames;syncDetailButtons();layout();};
   else all.onchange=()=>{atlasShowAllNames=all.checked;layout();};
 const margin=controls.querySelector('[data-atlas="margin"]');
   if(margin){
    // The palette can refresh after the map is painted; publish the current
    // state on the canvas so refresh never silently removes margin shading.
    canvas.atlasMarginSync=()=>{
     const enabled=!fixedPresentation&&atlasVictoryMargins;
     canvas.dataset.atlasVictoryMargins=String(enabled);
     for(const p of paths)if(p.atlasColor)p.style.fill=enabled?marginColor(p.atlasColor,p.atlasVotes):p.atlasColor;
    };
    if(electionPanel)margin.onclick=()=>{atlasVictoryMargins=!atlasVictoryMargins;syncDetailButtons();root.AnatolianSyncVictoryMargins?.();};
    else{margin.checked=atlasVictoryMargins;margin.onchange=()=>{atlasVictoryMargins=margin.checked;root.AnatolianSyncVictoryMargins?.();};}
    canvas.atlasMarginSync();
   }
   // The viewBox is fixed. The browser scales the entire map to its full-width container.
  // Keep only responsive label collision recalculation; no wheel zoom or drag/pan.
  const resize=new ResizeObserver(()=>{if(!svg.isConnected){resize.disconnect();return;}root.requestAnimationFrame(layout);});
  canvas.atlasObserve=()=>resize.observe(canvas);canvas.atlasObserve();root.requestAnimationFrame(layout);
 if(!raster)root.AnatolianMapDesign?.attach(svg,canvas);
  // Keep markers above the map textures and below the province labels.
  if(allowMargin){
   const seatLayer=atlasNode('g',{class:'atlas-seat-markers','aria-hidden':'true','pointer-events':'none'});
   viewport.insertBefore(seatLayer,labels);
   const seatAvailable=seatVisuals.available(snapshot);
    const seatInputs=[...controls.querySelectorAll('[data-atlas-seat]')];
    canvas.atlasSeatSync=()=>{
     const effectiveMode=!fixedPresentation&&seatAvailable?atlasSeatMode:'none';
     for(const input of seatInputs){
      const mode=input.dataset.atlasSeat;
      input.disabled=!seatAvailable&&mode!=='none';
      if(electionPanel)atlasButtonState(input,effectiveMode===mode);
      else input.checked=seatAvailable&&atlasSeatMode===mode;
      input.title=input.disabled?'No province-level parliamentary seat allocation is available for this election.':'';
     }
     seatVisuals.render(seatLayer,snapshot,effectiveMode);
    root.requestAnimationFrame(layout);
   };
    for(const input of seatInputs)input.addEventListener(electionPanel?'click':'change',()=>{
     atlasSeatMode=electionPanel?input.dataset.atlasSeat:(input.checked?input.dataset.atlasSeat:'none');
    root.AnatolianSyncSeatModes?.();
   });
   canvas.atlasSeatSync();
  }
   for(const input of controls.querySelectorAll('[data-atlas-mode]'))input.addEventListener(electionPanel?'click':'change',()=>{
    atlasMapMode=electionPanel?input.dataset.atlasMode:(input.checked?input.dataset.atlasMode:'vanilla');
    root.AnatolianSyncAtlasModes?.();
   });
  root.AnatolianSyncAtlasModes?.();
 // Reassert the final fill after map-design and palette initialization.
 canvas.atlasMarginSync?.();
 
}
// Session-only map presentation. Election fills, margins and province selection stay untouched.
root.AnatolianSyncAtlasModes=function(){
 const enabled={physical:true};
 if(!['vanilla','physical'].includes(atlasMapMode))atlasMapMode='vanilla';
 for(const c of document.querySelectorAll('.province-map-canvas')){
  if(c.classList.contains('atlas-fixed-presentation')){
   c.classList.remove('atlas-mode-physical');c.atlasNoRiversSync?.();c.atlasTurkeyOnlySync?.();c.atlasMarginSync?.();continue;
  }
  const controls=c.closest('.province-map-window')?.querySelector('.province-map-settings .atlas-controls')||c.parentElement.querySelector(':scope > .province-map-settings .atlas-controls')||c.previousElementSibling;if(!controls?.classList.contains('atlas-controls'))continue;
   for(const input of controls.querySelectorAll('[data-atlas-mode]')){
    const mode=input.dataset.atlasMode;
    input.disabled=mode==='vanilla'?false:!enabled[mode];
    if(input.tagName==='BUTTON')atlasButtonState(input,atlasMapMode===mode);
    else input.checked=atlasMapMode===mode;
   input.title=input.disabled?'This map texture is not installed.':'';
  }
  for(const mode of ['physical'])c.classList.toggle('atlas-mode-'+mode,atlasMapMode===mode);
   c.atlasNoRiversSync?.();
   c.atlasTurkeyOnlySync?.();
   c.atlasMarginSync?.();
 }
};
 root.AnatolianSyncVictoryMargins=function(){
  for(const canvas of document.querySelectorAll('.province-map-canvas'))canvas.atlasMarginSync?.();
 };
 root.AnatolianSyncSeatModes=function(){
  for(const canvas of document.querySelectorAll('.province-map-canvas'))canvas.atlasSeatSync?.();
 };
 function selectProvince(host,id){selectedProvince=id;for(const layer of host.querySelectorAll('.atlas-selection'))layer.replaceChildren();for(const p of host.querySelectorAll('[data-province]')){const selected=p.dataset.province===id;p.classList.toggle('atlas-selected',selected);p.setAttribute('aria-pressed',String(selected));if(selected){const layer=p.closest('svg').querySelector('.atlas-selection');if(layer)for(const cls of ['atlas-selection-halo','atlas-selection-gold'])layer.append(atlasNode('path',{d:p.atlasOutline||p.getAttribute('d'),class:cls}));}}}

function closeDetail(){if(detail){detail.atlasTooltipCleanup?.();detail.remove();detail=null;if(overlay)overlay.querySelector('.province-current')?.focus({preventScroll:true});}}
function mapStateKey(){
 // Include all gameplay state to avoid stale polling, archives or restored saves.
 return JSON.stringify([owner,root.AnatolianColorPalette?.current,innerWidth,innerHeight,getComputedStyle(document.body).font,document.body.classList.contains('dark-mode'),atlasMapMode,atlasTurkeyOnly,atlasNoRivers,atlasShowAllNames,atlasVictoryMargins,atlasSeatMode,selectedProvince]);
}
function close(){hideCountryTooltip();closeDetail();if(overlay){
 const view=overlay;root.AnatolianScreens.close(view);view.remove();overlay=null;document.body.classList.remove('province-map-open');
 cachedMap=current?.kind==='poll'&&view.querySelector('svg[data-raster="true"]')?{view,owner,key:mapStateKey()}:null;
 priorFocus?.focus({preventScroll:true});
}}

// Original province coordinates remain authoritative for every map mode.
let mapMarkup,mapTemplate;
function turkeyMapSvg(){
 if(!rasterGeometry)return '<svg role="group" aria-label="Loading province map"></svg>';
 if(mapMarkup)return mapMarkup;
 const {width,height,regions}=rasterGeometry;
 const countryColors=new Map((root.ColdWarGovernmentData?.countries||[]).map(c=>[c.name,c.display_color]));
 mapMarkup='<svg xmlns="'+atlasNS+'" data-raster="true" style="isolation:isolate" viewBox="0 0 '+width+' '+height+'" role="group" aria-label="Turkey provinces and neighboring countries">'+
 '<image href="'+rasterAssets.sea+'" width="'+width+'" height="'+height+'" pointer-events="none"/><image href="'+rasterAssets.base+'" width="'+width+'" height="'+height+'" pointer-events="none"/>'+
 regions.map(r=>'<path '+(r.country?'data-country="'+esc(r.name)+'" class="atlas-country" fill="'+esc(countryColors.get(r.name)||P.colors.other)+'"':'data-province="'+r.id+'"')+' d="'+r.path+'" tabindex="0" role="button" aria-label="'+esc(r.name)+'"/>').join('')+'</svg>';
 return mapMarkup;
}
function mountRasterMap(canvas){
 if(!mapTemplate){const holder=document.createElement('div');holder.innerHTML=turkeyMapSvg();mapTemplate=holder.firstElementChild;}
 canvas.replaceChildren(mapTemplate.cloneNode(true));
}
function parliament(){return '<svg class="province-parliament" viewBox="0 0 500 250" role="img" aria-label="TBMM seat distribution"></svg>';}
function drawParliament(seats){if(!root.d3?.parliament)return;const graph=root.d3.parliament().width(500).height(500).innerRadiusCoef(.4);graph.enter.fromCenter(false).smallToBig(false);graph.update.animate(false);const data=root.AnatolianRules.orderedParties(Object.keys(seats)).map(k=>({id:k,name:P.label(owner,k),legend:P.label(owner,k),seats:seats[k],color:P.colors[k]||P.colors.other}));root.d3.select(overlay.querySelector('.province-parliament')).datum(root.AnatolianRules.orderPartySeats(data,owner)).call(graph);}

function stamp(s){return (s.kind==='senate'?'Senate election, Group '+s.group:s.kind==='local'?'Local election':'General election')+' · '+s.month+'/'+s.year;}
function flags(s){return s.socialistLeftFormed??(s.kind==='poll'?!!owner.socialist_left_formed:false);}
function partyFlag(key,name,formed){const files={chp:'img/party-chp.png',AP:'img/party-ap.png',TIP:root.AnatolianRules.tipFlag(formed),CGP:name==='MGP'?'img/party-mgp.png':'img/party-cgp.png',DP:'img/party-dp.png',MSP:name==='MNP'?'img/mnp.png':'img/party-msp.png',MHP:'img/MHP.png',TKP:'img/party-tkp.png',TSIP:'img/party-tsip.png',TEP:'img/party-tep.png',SDP:'img/party-sdp.png',TBP:'img/party-tbp.png',MP:'img/party-mp.png'};return files[key]||'img/independent-placeholder.svg';}
function styledParty(s,k,votes){const formed=flags(s),name=k==='other'?'Others':formed&&k==='TIP'?'Socialist Left':(s.partyNames?.[k]==='GP'?'MGP':s.partyNames?.[k])||P.label(owner,k);let html;
 if(k==='TIP'&&formed){const temp=document.createElement('div'),q={...owner,socialist_left_formed:1};for(const p of ['TIP','TKP','TSIP','TEP','SDP'])q[p+'_poll_votes']=100*(s.votes[p]||0)/(s.totalVotes||1);temp.innerHTML=AnatolianRules.socialistPollHtml(q);html=temp.firstElementChild.outerHTML;}
 else html=root.formatPartyLabel?root.formatPartyLabel(esc(name)):'<span style="color:'+(P.colors[k]||P.colors.other)+'">'+esc(name)+'</span>';
 return '<img class="province-party-flag" src="'+partyFlag(k,(s.partyNames?.[k]==='GP'?'MGP':s.partyNames?.[k])||P.label(owner,k),formed)+'" alt=""><span class="province-party-name">'+html+'</span>';
}
function partyRows(s,p){
 const rawVotes=p?p.votes:s.votes,rawSeats=p?p.seats:s.seats,national=!p,formed=flags(s),votes=P.reportingVotes(rawVotes,national,formed),seats=P.reportingVotes(rawSeats,national,formed),total=Object.values(votes).reduce((a,b)=>a+b,0)||1;
 const breakdown=()=>{const keys=national?AnatolianRules.otherPollParties:P.provinceOtherParties;return root.AnatolianRules.orderedParties(keys).filter(k=>((rawVotes[k]||0)>0||(rawSeats[k]||0)>0)).map(k=>'<span style="display:block;white-space:nowrap"><b style="color:'+(P.colors[k]||P.colors.other)+'">'+esc((s.partyNames?.[k]==='GP'?'MGP':s.partyNames?.[k])||P.label(owner,k))+'</b>: '+num(rawVotes[k])+' ('+pct(rawVotes[k]/total)+')</span>').join('');};
 return Object.keys(votes).filter(k=>votes[k]>0||seats[k]>0).sort(root.AnatolianRules.compareParties).map(k=>{let amount=seats[k]||0;if(s.kind==='local'){if(p)amount=k==='other'?(P.provinceOtherParties.includes(p.winner)?1:0):(p.winner===k?1:0);else amount=P.reportingVotes(s.municipalities,true,formed)[k]||0;}const name=k==='other'?'<img class="province-party-flag" src="img/independent-placeholder.svg" alt=""><span class="province-party-name province-vote-fixed" style="color:'+P.colors.other+';font-weight:bold" tabindex="0">'+(p?'Other':'Others')+'<span class="province-group-tip">'+breakdown()+'</span></span>':styledParty(s,k,votes);return '<tr><th scope="row">'+name+'</th><td>'+num(votes[k])+'</td><td>'+pct(votes[k]/total)+'</td><td>'+num(amount)+'</td></tr>';}).join('');
}
 function attachProvinceOtherTooltip(backdrop){
  const panel=backdrop.querySelector('.province-detail');
  const trigger=panel?.querySelector('.province-vote-fixed');
  const original=trigger?.querySelector('.province-group-tip');
  if(!trigger||!original)return;
  const floating=original.cloneNode(true);
  floating.classList.add('province-group-tip-portal');
  floating.setAttribute('role','tooltip');
  floating.style.display='none';
  document.body.append(floating);
  let visible=false;
  function place(){
   if(!visible||!trigger.isConnected)return;
   const anchor=trigger.getBoundingClientRect();
   floating.style.display='block';
   floating.style.visibility='hidden';
   const box=floating.getBoundingClientRect(),pad=12;
   const left=Math.max(pad,Math.min(anchor.left,window.innerWidth-box.width-pad));
   let top=anchor.top-box.height-8;
   if(top<pad)top=anchor.bottom+8;
   top=Math.max(pad,Math.min(top,window.innerHeight-box.height-pad));
   floating.style.left=left+'px';floating.style.top=top+'px';
   floating.style.visibility='visible';
  }
  function show(){visible=true;place();}
  function hide(){visible=false;floating.style.display='none';}
  function keydown(event){if(event.key==='Escape')hide();}
  trigger.addEventListener('pointerenter',show);
  trigger.addEventListener('pointerleave',hide);
  trigger.addEventListener('focusin',show);
  trigger.addEventListener('focusout',hide);
  trigger.addEventListener('keydown',keydown);
  panel.addEventListener('scroll',place,true);
  window.addEventListener('resize',place);
  backdrop.atlasTooltipCleanup=()=>{
   trigger.removeEventListener('pointerenter',show);
   trigger.removeEventListener('pointerleave',hide);
   trigger.removeEventListener('focusin',show);
   trigger.removeEventListener('focusout',hide);
   trigger.removeEventListener('keydown',keydown);
   panel.removeEventListener('scroll',place,true);
   window.removeEventListener('resize',place);
   floating.remove();
  };
 }
function showProvince(id){hideCountryTooltip();if(!overlay)return;const p=current.provinces.find(p=>p.id===id);if(!p)return;closeDetail();detail=document.createElement('div');detail.className='province-detail-backdrop';detail.innerHTML='<section class="province-detail" role="dialog" aria-modal="true" aria-labelledby="province-detail-title"><button class="province-close" aria-label="Close province details">×</button><p class="province-kicker">'+esc(current.kind==='poll'?'Current projection':stamp(current))+'</p><h2 id="province-detail-title">'+esc(p.name)+'</h2><div class="province-detail-summary"><strong>'+num(p.population)+'</strong> residents · '+num(p.totalVotes)+' '+(current.kind==='poll'?'projected valid votes':'valid votes')+'</div><h3>Population and demographics</h3><table><thead><tr><th>Demographic</th><th>Share</th><th>People</th></tr></thead><tbody>'+Object.entries(p.demographics).map(([k,v])=>'<tr><th>'+esc(names[k])+'</th><td>'+pct(v)+'</td><td>'+num(p.demographicCounts?.[k]??v*p.population)+'</td></tr>').join('')+'</tbody></table><h3>Province election results</h3><table><thead><tr><th>Party</th><th>Votes</th><th>Share</th><th>'+ (current.kind==='local'?'Municipality':'Seats')+'</th></tr></thead><tbody>'+partyRows(current,p)+'</tbody></table><details><summary>Voting preferences by demographic</summary><p>Each demographic has its own provincial voting preferences.</p><table><tbody>'+Object.entries(p.classPreferences||{}).map(([c,v])=>'<tr><th>'+esc(names[c])+'</th><td>'+Object.entries(v).filter(([k,n])=>n>0).map(([k,n])=>esc(P.label(owner,k))+': '+pct(n)).join(', ')+'</td></tr>').join('')+'</tbody></table></details></section>';document.body.append(detail);attachProvinceOtherTooltip(detail);detail.querySelector('button').onclick=closeDetail;detail.addEventListener('click',e=>{if(e.target===detail)closeDetail();});detail.querySelector('button').focus({preventScroll:true});}
function render(s){
 hideCountryTooltip();current=s;
 const body=overlay.querySelector('.province-map-body'),ledger=overlay.querySelector('.province-map-ledger');
 ledger.innerHTML='<h3>'+(s.kind==='local'?'Local election results':'National results')+'</h3><table><thead><tr><th>Party</th><th>Votes</th><th>Share</th><th>'+(s.kind==='local'?'Municipalities':'Seats')+'</th></tr></thead><tbody>'+partyRows(s)+'</tbody></table><p class="province-map-note">'+(s.legacyReconstruction?'Imported from an older save. National vote shares are preserved. Provincial figures and absolute vote counts are reconstructed estimates.'+(s.legacyNationalSeatsPreserved?' The saved national seat totals are preserved.':' National seat totals are estimated.')+'':'')+'</p>';
 body.innerHTML='<div class="province-map-heading"><h2>'+esc(s.kind==='poll'?'Current polling projection':stamp(s))+'</h2><span>'+num(s.totalPopulation)+' residents · '+num(s.totalVotes)+' valid votes</span></div><div class="province-map-canvas">'+''+'</div><div class="province-map-parliament"><h3>'+(s.kind==='senate'?'Republican Senate':'TBMM')+' · '+(s.kind==='poll'?'Projected distribution':s.kind==='local'?'Parliament at this election':'Election result')+'</h3>'+parliament(s.senateComposition||s.parliamentSeats||s.seats)+'<p>'+(s.kind==='senate'?'150 elected senators · 15 appointed members · Permanent members shown separately · 50 elected seats renewed':'450 MPs · Majority: 226')+'</p></div>';
 if(s.kind==='local')body.querySelector('.province-map-parliament').remove();else if(s.kind==='senate')root.AnatolianSenate.renderChamber(overlay.querySelector('.province-parliament'),owner,s);else drawParliament(s.parliamentSeats||s.seats);
 paintMap(body,s,owner,id=>showProvince(id));
}

function bindCountryTooltips(host){
 for(const path of host.querySelectorAll('[data-country]')){
  path.onpointerenter=path.onpointermove=e=>countryTooltipAt(path.dataset.country,e,path);
  path.onpointerleave=path.onblur=hideCountryTooltip;path.onfocus=e=>countryTooltipAt(path.dataset.country,e,path);
 }
 for(const path of host.querySelectorAll('[data-province]'))path.onpointerenter=hideCountryTooltip;
}
function paintMap(host,s,Q,onSelect){
 if(!rasterGeometry){
  const canvas=host.querySelector('.province-map-canvas');canvas.innerHTML='<p role="status">Loading map…</p>';
  loadRasterMap().then(()=>{if(!canvas.isConnected)return;mountRasterMap(canvas);paintMap(host,s,Q,onSelect);}).catch(error=>{if(canvas.isConnected)canvas.textContent=error.message;});return;
 }
 for(const canvas of host.querySelectorAll('.province-map-canvas'))if(!canvas.querySelector('svg[data-raster="true"]'))mountRasterMap(canvas);
 bindCountryTooltips(host);

 const provinceById=new Map(s.provinces.map(p=>[p.id,p]));
 for(const path of host.querySelectorAll('[data-province]')){const p=provinceById.get(path.dataset.province);if(!p){path.style.fill='#808080';path.removeAttribute('tabindex');path.style.cursor='default';const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent='Not voting in this Senate renewal';path.append(title);continue;}const formed=s.socialistLeftFormed??(s.kind==='poll'?!!Q.socialist_left_formed:false),votes=P.reportingVotes(p.votes,false,formed),winner=s.kind==='local'?(P.provinceOtherParties.includes(p.winner)?'other':p.winner):Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0];path.dataset.atlasParty=winner;path.atlasColor=P.colors[winner]||P.colors.other;path.atlasVotes=p.votes;path.style.fill=path.atlasColor;const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=p.name+': '+(formed&&winner==='TIP'?'Socialist Left':P.label(Q,winner))+' '+pct(votes[winner]/p.totalVotes);path.append(title);path.onclick=()=>{selectProvince(host,p.id);onSelect(p.id);};path.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectProvince(host,p.id);onSelect(p.id);}};}
 for(const canvas of host.querySelectorAll('.province-map-canvas'))setupAtlas(canvas,true,s);
 if(selectedProvince)selectProvince(host,selectedProvince);
}
function openSnapshot(s,id){open();if(!overlay)return;render(s);overlay.querySelectorAll('[role="tab"]').forEach(button=>{const selected=button.textContent.trim()===s.year+' '+(s.kind==='senate'?'Senate '+s.group:s.kind==='local'?'Local':'General');button.classList.toggle('active',selected);button.setAttribute('aria-selected',String(selected));});if(id){selectProvince(overlay,id);showProvince(id); }}
function renderElectionResultMap(kind){
 const Q=root.dendryUI?.dendryEngine?.state?.qualities,hosts=document.querySelectorAll('.election-results-map[data-election-kind="'+kind+'"]'),host=hosts[hosts.length-1];if(!Q||!host)return;
 const snapshot=Q.province_election_history?.filter(s=>s.kind===kind&&s.year===Q.year&&s.month===Q.month).slice(-1)[0]||Q.province_election_history?.filter(s=>s.kind===kind).slice(-1)[0];if(!snapshot)return;
 host.innerHTML='<div class="province-map-canvas"></div>';paintMap(host,snapshot,Q,id=>openSnapshot(snapshot,id));
 const parliaments=document.querySelectorAll(kind==='senate'?'.senate-election-parliament':'.local-election-parliament'),svg=kind==='local'||kind==='senate'?parliaments[parliaments.length-1]:null;if(svg&&kind==='senate')root.AnatolianSenate.renderChamber(svg,Q,snapshot);
}
root.renderElectionResultMap=renderElectionResultMap;
root.renderMunicipalControlMap=function renderMunicipalControlMap(){
 const Q=root.dendryUI?.dendryEngine?.state?.qualities,hosts=document.querySelectorAll('.municipal-control-map'),host=hosts[hosts.length-1];if(!Q||!host)return;
 if(!rasterGeometry){
  host.innerHTML='<p role="status">Loading map…</p>';
  loadRasterMap().then(()=>{if(host.isConnected)renderMunicipalControlMap();}).catch(error=>{if(host.isConnected)host.textContent=error.message;});return;
 }
 const snapshot=root.AnatolianMunicipalities.controlSnapshot(Q),historical=!snapshot;
 const provinces=snapshot?.provinces||P.data.provinces.map(p=>({id:p.id,name:p.name,winner:root.AnatolianMunicipalities.startingMunicipalWinners[p.id]}));
 host.innerHTML='<div class="province-map-canvas"></div><p class="municipal-map-caption">'+(historical?'1968 local elections':'Latest local election · '+snapshot.year)+' · CHP municipalities in red</p>';
 mountRasterMap(host.querySelector('.province-map-canvas'));bindCountryTooltips(host);
 const provinceById=new Map(provinces.map(p=>[p.id,p]));
 for(const path of host.querySelectorAll('[data-province]')){const p=provinceById.get(path.dataset.province);path.dataset.atlasParty=p?.winner==='chp'?'chp':'other';path.style.fill=p?.winner==='chp'?P.colors.chp:'#808080';const title=document.createElementNS('http://www.w3.org/2000/svg','title');const winner=p?.winner==='GP'?'GP':p?.winner==='IND'?'Independent':p?P.label(Q,p.winner):'';title.textContent=p?p.name+': '+winner+(historical?' (1968)':''):'No recorded municipal election';path.append(title);if(p&&!historical){path.onclick=()=>{selectProvince(host,p.id);openSnapshot(snapshot,p.id);};path.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();path.onclick();}};}else{path.removeAttribute('tabindex');path.setAttribute('role','img');}}
 setupAtlas(host.querySelector('.province-map-canvas'),false,snapshot);
};

function generalElectionYears(Q){const early=Q.next_election_year===1975||Q.province_election_history.some(s=>s.kind==='general'&&s.year===1975);return early?[1973,1975,1979]:[1973,1977,1981];}
function open(){if(overlay){overlay.querySelector('button').focus({preventScroll:true});return;}owner=root.dendryUI?.dendryEngine?.state?.qualities;if(!owner)return;P.ensure(owner);root.AnatolianSenate?.ensure(owner);if(!P.active(owner))return;priorFocus=document.activeElement;
 if(cachedMap&&cachedMap.owner===owner&&cachedMap.key===mapStateKey()){
  overlay=cachedMap.view;cachedMap=null;root.AnatolianScreens.open(overlay,close);document.body.classList.add('province-map-open');for(const canvas of overlay.querySelectorAll('.province-map-canvas'))canvas.atlasObserve?.();root.AnatolianScreens.focus();return;
 }
 cachedMap=null;overlay=document.createElement('div');overlay.className='province-map-backdrop';overlay.id='province-election-overlay';
 const slots=generalElectionYears(owner).map(year=>({year,kind:'general'})).concat([1973,1977,1981].map(year=>({year,kind:'local'}))).concat((root.AnatolianSenate?.schedule||[]).map(e=>({...e,kind:'senate'})));
 for(const snapshot of owner.province_election_history){if(!slots.some(v=>v.kind===snapshot.kind&&v.year===snapshot.year))slots.push({year:snapshot.year,kind:snapshot.kind});}
  // Display order: 1973 Senate / General / Local; 1975 Senate; 1977 General / Local;
  // 1977 Senate; 1981 General / Local; 1979 Senate; 1981 Senate; Current polls last.
  // Keep any additional elections from saves, immediately before Current polls.
  const scheduledGeneral=generalElectionYears(owner);
  const displaySlots=[
   ['senate',1973],['general',1973],['local',1973],
   ['senate',1975],['general',scheduledGeneral[1]],['local',1977],
   ['senate',1977],['general',scheduledGeneral[2]],['local',1981],
   ['senate',1979],['senate',1981]
  ];
  const slotOrder=slot=>{const i=displaySlots.findIndex(([kind,year])=>slot.kind===kind&&slot.year===year);return i<0?displaySlots.length:i;};
  slots.sort((a,b)=>slotOrder(a)-slotOrder(b));
 overlay.innerHTML='<section class="province-map-window" role="region" aria-label="Turkey election map"><div class="province-map-dashboard"><div class="province-map-dashboard-left"><header class="province-map-toolbar province-map-tabs" role="tablist" aria-label="Election results">'+slots.map((v,i)=>'<button class="province-election-tab" role="tab" aria-selected="false" data-slot="'+i+'">'+v.year+' '+(v.kind==='senate'?'Senate '+v.group:v.kind==='general'?'General':'Local')+'</button>').join('')+'<button class="province-current active" role="tab" aria-selected="true">Current polls</button></header><div class="province-map-settings" role="group" aria-label="Map display settings"></div></div><aside class="province-map-ledger"></aside></div><div class="province-map-body"></div></section>';
 root.AnatolianScreens.open(overlay,close);document.body.classList.add('province-map-open');const text=document.querySelector('#stats_sidebar .mytooltip'),style=text?getComputedStyle(text):getComputedStyle(document.body);overlay.style.setProperty('--province-party-font-size',style.fontSize);overlay.style.setProperty('--province-party-font-family',style.fontFamily);
 const select=button=>{overlay.querySelectorAll('[role="tab"]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-selected',String(b===button));});};
 const currentButton=overlay.querySelector('.province-current');currentButton.onclick=()=>{closeDetail();select(currentButton);render(P.compute(owner,true));};
 overlay.querySelectorAll('.province-election-tab').forEach(button=>{const slot=slots[Number(button.dataset.slot)],snap=owner.province_election_history.filter(s=>s.kind===slot.kind&&s.year===slot.year).slice(-1)[0];button.disabled=!snap;button.title=snap?'View '+stamp(snap):'This election has not been recorded yet.';button.onclick=()=>{closeDetail();select(button);render(snap);};});
 render(P.compute(owner,true));root.AnatolianScreens.focus();}
root.addEventListener('scroll',()=>{const path=document.activeElement;if(path?.dataset.country)countryTooltipAt(path.dataset.country,{},path);else hideCountryTooltip();},true);
document.addEventListener('keydown',e=>{if(!overlay)return;if(e.key==='Escape'){e.preventDefault();if(detail){e.stopImmediatePropagation();closeDetail();}else close();}if(e.key==='Tab'&&detail){const dialog=detail,focusable=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"],summary')],first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}});
root.openProvinceElectionMap=open;root.provinceGeneralElectionYears=generalElectionYears;
})(globalThis);

/* Anatolian Dawn election dashboard: ordered tabs and fixed Others tooltip (v2). */

/* Anatolian Dawn provincial seat visualizations (v3): circular and ball. */

/* Anatolian Dawn provincial seat visualizations (v5): 25% smaller than v3 (75% original). */

/* Anatolian Dawn election dashboard: Map Customization buttons (v6). */

/* Anatolian Dawn: Options, victory margins and provincial tooltip fixes (v7). */
