(function(root){
'use strict';
const entries={
 rural:{title:'Rural',image:'img/demographics/rural.jpg?v=0082364cc9fb',aliases:['Rural'],description:'Constituting the largest segment of Turkish society, the peasantry encompasses small and medium landowners, sharecroppers, landless peasants, and agricultural laborers. Despite the commercialization and mechanization of agriculture, much of the countryside remains impoverished and inadequately served by public infrastructure. Traditionally forming the electoral backbone of the Democrat Party and its successors, the peasantry remains particularly concerned with agricultural prices, access to credit, land distribution, and rural development.'},
 workers:{title:'Workers',image:'img/demographics/workers.jpg?v=155f01f1c02d',aliases:['Workers','Working Class'],description:'Turkey’s growing working class has emerged as an increasingly important political force following the rapid industrialization and urbanization of recent decades. Encompassing wage laborers in both private and state-owned enterprises, workers have acquired considerable organizational strength through trade unions, most notably Türk-İş and DİSK. Though historically divided in their political allegiances, the expansion of organized labor has brought wages, working conditions, social security, and collective bargaining rights to the forefront of political discourse.'},
 petty_bourgeoisie:{title:'Petty Bourgeois',image:'img/demographics/petty-bourgeois.jpg?v=4922fdb1bdfa',aliases:['Petty Bourgeois','Petty bourgeoisie'],description:'Comprising small merchants, shopkeepers, artisans, and small to medium-sized entrepreneurs, this segment constitutes much of Turkey’s traditional urban middle classes. While benefiting from the expansion of domestic markets, they face growing competition from large-scale enterprises and unequal access to financial resources. Traditionally associated with the center-right, sections of this demographic have increasingly gravitated towards political movements representing the interests of provincial businesses against those of large industrial and commercial capital.'},
 capitalists:{title:'Capitalists',image:'img/demographics/capitalists.jpg?v=d0709c7e8862',aliases:['Capitalists'],description:'Encompassing the industrial and commercial bourgeoisie alongside wealthy agricultural landowners, this demographic exercises considerable influence over Turkish economic and political life. Though historically united within the political coalition represented by the Democrat Party and subsequently the Justice Party, competing interests between industrial and agricultural capital have increasingly divided them. Their principal concerns revolve around capital accumulation, access to credit, taxation, investment incentives, and the protection of private property.'},
 state_employees:{title:'State Employees',image:'img/demographics/state-employees.jpg?v=9dad9018cfe6',aliases:['State Employees','Civil Servants'],description:'Encompassing teachers, administrative personnel, public officials, and the higher echelons of the state bureaucracy, civil servants constitute a significant component of Turkey’s salaried middle classes. Historically associated with the Republican tradition, their political allegiances have become increasingly diverse. The deterioration of purchasing power and the growing politicization of public employees have brought salary reforms, professional rights, and freedom of association into prominence, particularly following the abolition of their trade union rights in 1971.'},
 alevis:{title:'Alevis',image:'img/demographics/alevis.jpg?v=1c7adf35f55b',aliases:['Alevis'],description:'Encompassing various religious communities across linguistic and ethnic boundaries, Turkey’s Alevis have historically faced social discrimination and unequal religious recognition. Once a significant source of electoral support for the center-right, the Alevi population has increasingly gravitated towards secular and left-wing movements since the late 1950s. Urbanization, expanding educational opportunities, socioeconomic inequalities, and concerns over religious discrimination have all contributed to this political transformation.'},
 kurds:{title:'Kurdish Population',image:'img/demographics/kurds.jpg?v=60b20bc84522',aliases:['Kurdish Population','Kurds'],description:'Concentrated primarily in Eastern and Southeastern Anatolia, the Sunni Kurdish and Zaza populations encompass a socially diverse demographic affected by regional underdevelopment and restrictions on cultural expression. Traditional landowners, tribal leaders, and religious authorities continue to exercise considerable local influence. Nevertheless, the emergence of an educated younger generation, the Eastern Rallies, and the development of Kurdish political organizations during the 1960s have given rise to new forms of political consciousness and mobilization.'}
};
const aliases=new Map();
for(const [key,entry]of Object.entries(entries))for(const alias of entry.aliases)aliases.set(alias.toLowerCase(),key);
const escapePattern=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=new RegExp('(?<![\\p{L}\\p{N}_])('+[...aliases.keys()].sort((a,b)=>b.length-a.length).map(escapePattern).join('|')+')(?![\\p{L}\\p{N}_])','giu');
const skip='script,style,noscript,textarea,option,input,code,pre,[contenteditable="true"],.mytooltip,.wide_tooltip-wrap,.choice-tooltip,.card-tooltip,.province-group-tip,.demographic-tooltip-panel,[data-demographic-tooltip]';
let owner=null,panel=null,activeKey=null,hideTimer=0,previousDescription=null;
function mark(element,key){
 element.setAttribute('data-demographic-tooltip',key);
 if(!element.hasAttribute('tabindex'))element.setAttribute('tabindex','0');
}
function decorate(node){
 if(!node||!node.isConnected)return;
 const element=node.nodeType===Node.ELEMENT_NODE?node:node.parentElement;
 if(!element||element.closest(skip))return;
 const logos=[];
 if(element.matches('.coalition-demographic-logo'))logos.push(element);
 logos.push(...element.querySelectorAll('.coalition-demographic-logo:not([data-demographic-tooltip])'));
 for(const logo of logos){
  const key=logo.closest('[data-demographic]')?.dataset.demographic;
  if(!entries[key])continue;
  mark(logo,key);logo.removeAttribute('aria-hidden');logo.setAttribute('role','img');logo.setAttribute('aria-label',entries[key].title);
 }
 const nodes=[];
 if(node.nodeType===Node.TEXT_NODE)nodes.push(node);
 else {const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);while(walker.nextNode())nodes.push(walker.currentNode);}
 for(const text of nodes){
  const parent=text.parentElement;if(!parent||parent.closest(skip))continue;
  if(parent.closest('svg')){
   const label=parent.closest('text,tspan'),key=aliases.get(text.textContent.trim().toLowerCase());
   if(label&&key)mark(label,key);
   continue;
  }
  const matches=[...text.textContent.matchAll(pattern)];if(!matches.length)continue;
  const fragment=document.createDocumentFragment();let offset=0;
  for(const match of matches){
   fragment.append(text.textContent.slice(offset,match.index));
   const trigger=document.createElement('span');trigger.className='demographic-tooltip-trigger';trigger.textContent=match[0];
   mark(trigger,aliases.get(match[0].toLowerCase()));fragment.append(trigger);offset=match.index+match[0].length;
  }
  fragment.append(text.textContent.slice(offset));text.replaceWith(fragment);
 }
}
function clearHide(){clearTimeout(hideTimer);hideTimer=0;}
function restoreDescription(){
 if(!owner)return;
 if(previousDescription===null)owner.removeAttribute('aria-describedby');else owner.setAttribute('aria-describedby',previousDescription);
}
function hide(){clearHide();restoreDescription();owner=null;if(panel)panel.hidden=true;}
function hideSoon(){clearHide();hideTimer=setTimeout(hide,140);}
// Preserve each tooltip's previous footprint while reallocating space to text.
function sizePanel(){
 const image=panel?.querySelector('img');if(!image?.naturalWidth)return;
 panel.style.height='auto';panel.style.fontSize=matchMedia('(max-width:600px)').matches?'15px':'17px';image.style.height='auto';
 const height=panel.offsetHeight,imageHeight=image.offsetHeight;
 panel.style.height=height+'px';panel.style.fontSize='';image.style.height=(imageHeight*.75)+'px';
}
function position(){
 if(!owner?.isConnected){hide();return;}
 const anchor=owner.getBoundingClientRect(),box=panel.getBoundingClientRect(),margin=12;
 let left=anchor.right+16;
 if(left+box.width>innerWidth-margin)left=anchor.left-box.width-16;
 left=Math.max(margin,Math.min(innerWidth-box.width-margin,left));
 let top=anchor.top;
 if(top+box.height>innerHeight-margin)top=innerHeight-box.height-margin;
 panel.style.left=left+'px';panel.style.top=Math.max(margin,top)+'px';
}
function show(trigger){
 const key=trigger?.getAttribute('data-demographic-tooltip'),entry=entries[key];if(!entry)return;
 clearHide();
 if(owner!==trigger){restoreDescription();owner=trigger;previousDescription=owner.getAttribute('aria-describedby');owner.setAttribute('aria-describedby',[previousDescription,'demographic-tooltip-layer'].filter(Boolean).join(' '));}
 if(!panel){
  panel=document.createElement('div');panel.id='demographic-tooltip-layer';panel.className='demographic-tooltip-panel';panel.setAttribute('role','tooltip');panel.hidden=true;
  panel.addEventListener('pointerenter',clearHide);panel.addEventListener('pointerleave',hideSoon);document.body.append(panel);
 }
 if(activeKey!==key){
  activeKey=key;
  const image=document.createElement('img');image.alt=entry.title;image.decoding='async';
  const description=document.createElement('p');description.textContent=entry.description;
  panel.replaceChildren(image,description);
  image.addEventListener('load',()=>{if(panel.contains(image)&&owner){sizePanel();position();}});
  // Fetch each full-size supplied photograph only when its tooltip is opened.
  image.src=entry.image;
 }
 panel.hidden=false;sizePanel();position();
}
function start(){
 decorate(document.body);
 const observer=new MutationObserver(records=>{
  if(owner&&!owner.isConnected)hide();
  const added=new Set();for(const record of records)for(const node of record.addedNodes)if(node.nodeType===Node.ELEMENT_NODE||node.nodeType===Node.TEXT_NODE)added.add(node);
  for(const node of added){let ancestor=node.parentNode,covered=false;while(ancestor){if(added.has(ancestor)){covered=true;break;}ancestor=ancestor.parentNode;}if(!covered)decorate(node);}
 });
 observer.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('pointerover',event=>{
  if(panel?.contains(event.target)){clearHide();return;}
  const trigger=event.target instanceof Element?event.target.closest('[data-demographic-tooltip]'):null;
  if(trigger)show(trigger);else if(owner)hideSoon();
 });
 document.addEventListener('pointermove',event=>{
  const trigger=event.target instanceof Element?event.target.closest('[data-demographic-tooltip]'):null;
  if(trigger&&(owner!==trigger||panel?.hidden))show(trigger);
 });
 document.addEventListener('pointerout',event=>{if(owner?.contains(event.target)&&!owner.contains(event.relatedTarget)&&!panel?.contains(event.relatedTarget))hideSoon();});
 document.addEventListener('focusin',event=>{const trigger=event.target instanceof Element?event.target.closest('[data-demographic-tooltip]'):null;if(trigger)show(trigger);});
 document.addEventListener('focusout',event=>{if(owner?.contains(event.target)&&!owner.contains(event.relatedTarget)&&!panel?.contains(event.relatedTarget))hideSoon();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&owner){hide();event.preventDefault();event.stopPropagation();}},true);
 document.addEventListener('click',event=>{
  if(!matchMedia('(hover: none)').matches)return;
  const trigger=event.target instanceof Element?event.target.closest('[data-demographic-tooltip]'):null;
  if(trigger&&!trigger.closest('a,button')){show(trigger);event.preventDefault();}else if(!panel?.contains(event.target))hide();
 });
 window.addEventListener('resize',hide);
 window.addEventListener('scroll',event=>{if(panel?.contains(event.target))return;if(owner&&(owner.matches(':hover')||owner.contains(document.activeElement)))position();else hide();},true);
}
root.AnatolianDemographicTooltips={entries,decorate};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(globalThis);
