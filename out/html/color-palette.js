/* Player-facing and editor-authored universal party/organization palette.
 * Names, state, ballots and party calculations never depend on these colors.
 * The palette affects runtime SVG fills and the existing colourList markup source.
 */
(function(root){
'use strict';
const partyDefaults={other:'#808080',chp:'#b6031d',CP:'#808080',AP:'#862381',CGP:'#5b7387',DP:'#4267B4',MSP:'#054521',MHP:'#954B00',TIP:'#982d3e',TKP:'#820b09',TSIP:'#abab1a',TEP:'#ad673b',SDP:'#a83a32',TBP:'#fd4348',MP:'#d1c191',IND:'#808080',KI:'#c2d93f',SBP:'#9E5747',sapd:'#C40000'};
const terms=[];
const keys=Object.keys(partyDefaults).filter(k=>!['SBP','sapd'].includes(k));
const alias={
 'CHP':'chp','CP':'CP','AP':'AP','MGP':'CGP','CGP':'CGP','DP':'DP',
 'MNP':'MSP','MSP':'MSP','MHP':'MHP','CKMP':'MHP',
 'TIP':'TIP','TİP':'TIP','Socialist Left':'TIP',
 'TKP':'TKP','TSIP':'TSIP','TSİP':'TSIP','TEP':'TEP','SDP':'SDP',
 'TBP':'TBP','MP':'MP','IND':'IND','Independents':'IND',
 'SBP':'SBP','KI':'KI','Kurdish Independents':'KI','Others':'other','Other':'other'
};
const colorPattern=/(^|;)\s*color\s*:\s*(#[0-9a-f]{3,8})\s*(?=;|$)/i;
const valid=/^#[0-9a-f]{6}$/i;
const read=style=>{const m=colorPattern.exec(style);if(!m)return null;const c=m[2];if(c.length===4)return '#'+[...c.slice(1)].map(x=>x+x).join('');return valid.test(c)?c:null;};
const defaults={parties:{...partyDefaults},entities:{}};
// Seat colors that were previously literal constants in senate.js.
defaults.entities['MBK']='#a78c85';
defaults.entities['Former Presidents']='#ff0000';
defaults.entities['Appointed Senators']='#ddb907';
const baseStyles=new Map(terms.map(t=>[t,t.style]));
let activeSignature=null;
const current={parties:{...defaults.parties},entities:{...defaults.entities}};
function normalize(input){
 const out={parties:{},entities:{}};
 for(const section of ['parties','entities']){
  const data=input?.[section]||{};
  for(const [key,c] of Object.entries(data))if(Object.prototype.hasOwnProperty.call(defaults[section],key)&&valid.test(c))out[section][key]=c;
 }
 return out;
}
function marginColor(color,votes){
 if(!votes)return color;
 const a=Object.values(votes).map(Number).filter(Number.isFinite).sort((x,y)=>y-x),total=a.reduce((x,y)=>x+y,0);
 const margin=total?Math.max(0,(a[0]-(a[1]||0))/total):0,ink=.55+.45*Math.min(1,margin/.30);
 const m=/^#([a-f\d]{6})$/i.exec(color);if(!m)return color;
 return '#'+[0,2,4].map((o,i)=>Math.round(parseInt(m[1].slice(o,o+2),16)*ink+[246,243,232][i]*(1-ink)).toString(16).padStart(2,'0')).join('');
}
function refresh(host=root.document){
 if(!host)return;
 const P={colors:current.parties};
 for(const path of host.querySelectorAll('.province-map-canvas [data-province][data-atlas-party]')){
  const party=path.dataset.atlasParty,color=P.colors[party];if(!color)continue;
  path.atlasColor=color;
  const canvas=path.closest('.province-map-canvas');
  // Map Customization uses buttons in a dashboard, not a checkbox before
  // the canvas. Use the canvas's authoritative state; retain the legacy
  // checkbox fallback for maps outside the election window.
  const explicit=canvas?.dataset.atlasVictoryMargins;
  const marginOn=explicit==='true'||(explicit==null&&!!canvas?.previousElementSibling?.querySelector('[data-atlas="margin"]')?.checked);
  path.style.fill=marginOn?marginColor(color,path.atlasVotes):color;
 }
 for(const circle of host.querySelectorAll('svg circle[data-party]')){
  const party=circle.dataset.party;
  if(P.colors[party])circle.setAttribute('fill',P.colors[party]);
  else if(party==='MBK')circle.setAttribute('fill',current.entities.MBK);
  else if(party==='former-president')circle.setAttribute('fill',current.entities['Former Presidents']);
 }
 for(const circle of host.querySelectorAll('svg .senate-appointed circle'))circle.setAttribute('fill',current.entities['Appointed Senators']);
}
function apply(input){
 const normalized=normalize(input),signature=JSON.stringify(normalized);
 if(signature===activeSignature)return false;
 activeSignature=signature;
 for(const section of ['parties','entities'])for(const [key,c] of Object.entries(defaults[section]))current[section][key]=normalized[section][key]||c;
 if(root.document)for(const [key,c] of Object.entries(current.parties))root.document.documentElement.style.setProperty("--party-"+key+"-color",c);
 for(const term of terms){
  const party=alias[term.word],value=party?current.parties[party]:current.entities[term.word];
  if(!value)continue;
  const original=baseStyles.get(term)||term.style;
  term.style=colorPattern.test(original)?original.replace(colorPattern,(all,sep)=>sep+'color: '+value):original+';color: '+value+';';
 }
 refresh();
 if(root.document)root.document.dispatchEvent(new CustomEvent('anatolian-palette-updated'));
 return true;
}
function registerTerms(entries){
 for(const term of entries){
  terms.push(term);baseStyles.set(term,term.style);
  if(!alias[term.word]){const c=read(term.style);if(c){defaults.entities[term.word]=c;current.entities[term.word]=c;}}
 }
 activeSignature=null;apply(null);
}
function lists(){return {
 parties:keys.map(key=>({key,name:key==='chp'?'CHP':key==='other'?'Others':key,color:defaults.parties[key]})),
 entities:Object.keys(defaults.entities).map(key=>({key,name:key,color:defaults.entities[key]}))
};}
root.AnatolianColorPalette={defaults,lists,normalize,apply,refresh,current,alias,registerTerms};
apply(null);
if(typeof module!=="undefined"&&module.exports)module.exports=root.AnatolianColorPalette;
})(globalThis);

/* Anatolian Dawn: Options, victory margins and provincial tooltip fixes (v7). */
