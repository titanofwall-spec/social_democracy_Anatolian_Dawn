/* Labor organizations and disjoint provincial socialist electorates. */
(function(root){'use strict';
const C=root.AnatolianUnionsConfig||(typeof require==='function'?require('./unions-config.js'):null),P=()=>root.AnatolianProvinces;
const n=v=>Number.isFinite(Number(v))?Number(v):0,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),copy=v=>JSON.parse(JSON.stringify(v));
const electoralEvents=new Set(['socialist_elections','disk_endorsement1','turkis_endorsement']);
function ensure(Q){
 if(!Q.labor_movement)Q.labor_movement={version:1,events:{},effects:{},active:null,sdsk:'not-introduced',campaign:false,investments:0,contacts:false,publicEndorsement:false,diskCongress:false,diskCooperation:false,turkisCooperation:false,nonalignment:true,inclusive:false,statuteVoted:false,statutePassed:false,winner:null,cooperationPossible:false,unified:false,interRelations:C.initial.interRelations,disk:{exists:true,chairman:'Kemal Türkler',orientation:'Socialist',unity:'High',militancy:'High'},turkis:{exists:true,chairman:'Seyfi Demirsoy',orientation:'Nonpartisan',unity:'Divided',militancy:'Low'},electorate:{captured:false,original:{},allocations:{},permanentRural:{},reformed:false},electionCompleted:false};
 if(!Number.isFinite(Q.turkis_relation))Q.turkis_relation=C.initial.turkisRelations;
 if(!Number.isFinite(Q.disk_relation))Q.disk_relation=35;
 if(!Number.isFinite(Q.disk_turkis_conflict))Q.disk_turkis_conflict=1-C.initial.diskStrength;
 if(typeof Q.disk_endorsement==='undefined')Q.disk_endorsement=false;
 if(typeof Q.turkis_endorsement==='undefined')Q.turkis_endorsement=false;
 return Q.labor_movement;
}
function once(Q,key,fn){const s=ensure(Q);if(s.effects[key])return;fn(s);s.effects[key]=true;}
function electionsHeld(Q){return !!(Q.tcmb_1973_election_fired||Q.labor_movement?.electionCompleted||(Q.province_election_history||[]).some(e=>e.kind==='general'&&e.year===1973));}
function prerequisites(Q,id){const s=ensure(Q);switch(id){
 case 'disk_congress':return s.disk.exists;
 case 'sdsk_campaign':return s.events.union_opposition;
 case 'turkis_congress_begins':return s.events.sdsk_campaign;
 case 'turkis_congress_continues':return s.events.turkis_congress_begins;
 case 'sdsk_future':return !!s.winner;
 case 'socialist_fragmentation':return !!Q.TIP_banned;
 case 'socialist_elections':return Q.TIP_banned&&s.events.socialist_fragmentation&&!electionsHeld(Q);
 case 'disk_endorsement1':return s.disk.exists&&Q.TIP_banned&&!electionsHeld(Q);
 case 'turkis_endorsement':return s.turkis.exists&&!s.nonalignment&&!electionsHeld(Q);
 default:return true;
}}
function pending(Q){if(!Q.started||Q.game_over||Q.cyprus_mode||Q.coup_roll_success||Q.union_historical_simulation)return null;const s=ensure(Q);if(s.active)return s.active.scene;
 for(const [id,date]of Object.entries(C.dates)){if(s.events[id]||electoralEvents.has(id)&&electionsHeld(Q))continue;if(root.AnatolianPresidency.scheduled(Q,...date)&&prerequisites(Q,id))return id;}return null;
}
function beforeAdvance(Q){return !!pending(Q);}
function finish(Q,id){const s=ensure(Q);s.events[id]=true;if(s.active?.id===id)s.active=null;}
function enter(Q,id,phase='root'){
 const s=ensure(Q);s.active={id,scene:id+(phase==='root'?'':'.'+phase)};
 once(Q,id+':'+phase,()=>{
  if(id==='union_opposition'&&phase==='root')s.sdsk='opposition';
  if(id==='sdsk_campaign'&&phase==='root')s.campaign=true;
  if(id==='disk_congress'&&phase==='results'){s.diskCongress=true;s.disk.chairman='Kemal Türkler';s.disk.orientation='Socialist';}
  if(id==='turkis_congress_begins'&&phase==='statement'){s.publicEndorsement=true;s.ecevitEndorsement=true;}
  if(id==='turkis_congress_continues'&&phase==='statute_result'){s.statuteVoted=true;s.statutePassed=Q.turkis_relation>=C.congress.statuteRelations&&s.contacts;s.nonalignment=!s.statutePassed;s.inclusive=s.statutePassed;}
  if(id==='turkis_congress_continues'&&phase==='leadership_result'){
   s.congressResult=projected(Q);s.winner=s.congressResult.sdsk>=C.congress.majority?'Halit Mısırlıoğlu':'Seyfi Demirsoy';s.campaign=false;s.turkis.chairman=s.winner;
   if(s.winner==='Halit Mısırlıoğlu'){s.sdsk='governing';s.turkis.orientation='Social Democratic';workerVictory(Q);}else s.sdsk='opposition';
  }
  if(id==='sdsk_future'&&phase==='root'){
   if(s.winner==='Halit Mısırlıoğlu'){s.sdsk='governing';s.interRelations=clamp(s.interRelations+10,0,100);s.cooperationPossible=true;}
   else{Q.disk_turkis_conflict=1-C.sdskDepartureDiskStrength;s.sdsk='departed';s.disk.socialDemocraticInfluence='Increased';}
  }
  if(id==='socialist_fragmentation'&&phase==='rural')fragment(Q);
  if(id==='socialist_elections'&&phase==='aybar'){allocate(Q,'aybar','TBP',C.electorate.aybarPoints);s.socialistTbpCooperation=true;}
  if(id==='socialist_elections'&&phase==='baydar'){allocate(Q,'baydar','chp',C.electorate.baydarPoints);s.baydarSupport=true;}
  if(id==='socialist_elections'&&phase==='boran'){allocate(Q,'boran',null,C.electorate.boranPoints);s.boranAbstention=true;}
  if(id==='disk_endorsement1'&&phase==='decision'){
   s.diskDecision=Q.disk_relation>=50||Q.union_reform==='yes'||Q.union_reform===true;
   Q.disk_endorsement=s.diskDecision;if(s.diskDecision){Q.disk_relation=clamp(Q.disk_relation+3,0,100);allocate(Q,'disk','chp',C.electorate.diskPoints);}
  }
  if(id==='turkis_endorsement'&&phase==='decision'){Q.turkis_endorsement=s.sdsk==='governing'&&Q.turkis_relation>=50&&s.turkisCooperation;if(Q.turkis_endorsement)Q.turkis_relation=clamp(Q.turkis_relation+3,0,100);}
 });
}
function projected(Q){const s=ensure(Q),sdsk=clamp(C.congress.sdskBaseline+s.investments*C.congress.delegatesPerInvestment,0,C.congress.delegates);return {sdsk,demirsoy:C.congress.delegates-sdsk,total:C.congress.delegates,majority:C.congress.majority};}
function graph(Q){const s=ensure(Q),v=s.congressResult||projected(Q);return root.AnatolianMemorandum.seatGraph('TÜRK-İŞ leadership election',[{name:'Seyfi Demirsoy',seats:v.demirsoy,color:'#5b7387'},{name:'Halit Mısırlıoğlu',seats:v.sdsk,color:'#b6031d'}]);}
function workerVictory(Q){P().ensure(Q);const snapshot=P().compute(Q,true),cells=snapshot.provinces.map(p=>({id:p.id,weight:p.population*p.demographics.workers,v:Q.province_pools[p.id].preferences.workers}));const total=cells.reduce((a,c)=>a+c.weight,0),available=cells.reduce((a,c)=>a+c.weight*n(c.v.AP),0)/(total||1),fraction=Math.min(1,C.congress.workerSupport/100/(available||1));for(const c of cells){const moved=n(c.v.AP)*fraction;c.v.AP-=moved;c.v.chp+=moved;}delete Q.province_aggregate_mirror;P().sync(Q);}
function capture(Q){const s=ensure(Q);if(s.electorate.captured)return;P().ensure(Q);for(const [id,pool]of Object.entries(Q.province_pools))s.electorate.original[id]=Object.fromEntries(Q.classes.filter(c=>c!=='rural').map(c=>[c,n(pool.preferences[c].TIP)]));s.electorate.captured=true;}
function fragment(Q){
 capture(Q);const s=ensure(Q),before=P().pollingTotals(Q),cells=Object.entries(Q.province_pools).map(([id,p])=>({id,v:{...p.preferences.rural}})),coalition=copy(Q.national_coalition);
 const apply=f=>{for(const {id,v}of cells){const moved=n(v.TIP)*f;Q.province_pools[id].preferences.rural={...v,TIP:n(v.TIP)-moved,chp:n(v.chp)+moved};}delete Q.province_aggregate_mirror;return P().pollingTotals(Q);};
 const maximum=apply(1),target=Math.min(n(before.fractions.chp)+C.electorate.ruralPoints/100,n(maximum.fractions.chp));let lo=0,hi=1;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(n(apply(mid).fractions.chp)<target)lo=mid;else hi=mid;}const f=C.electorate.ruralPoints>=(n(maximum.fractions.chp)-n(before.fractions.chp))*100?1:(lo+hi)/2,actual=apply(f);
 for(const {id,v}of cells)s.electorate.permanentRural[id]=n(v.TIP)*f;
 s.electorate.ruralPoints=(n(actual.fractions.chp)-n(before.fractions.chp))*100;s.electorate.ruralRequestedPoints=C.electorate.ruralPoints;s.electorate.ruralShortfallPoints=Math.max(0,C.electorate.ruralPoints-s.electorate.ruralPoints);Q.national_coalition=coalition;delete Q.province_aggregate_mirror;P().sync(Q);
}
function allocate(Q,key,target,points){
 capture(Q);const s=ensure(Q),ledger=s.electorate;if(ledger.allocations[key])return;const eligible={};
 for(const [id,groups]of Object.entries(ledger.original)){eligible[id]={};for(const [c,amount]of Object.entries(groups)){const used=Object.values(ledger.allocations).reduce((a,x)=>a+n(x.cells[id]?.[c]),0);eligible[id][c]=Math.max(0,amount-used);}}
 const baseline=P().pollingTotals(Q),allocation={target,cells:{},requestedPoints:points,temporary:target==='chp'||target===null};ledger.allocations[key]=allocation;
 const apply=f=>{allocation.cells=Object.fromEntries(Object.entries(eligible).map(([id,groups])=>[id,Object.fromEntries(Object.entries(groups).map(([c,v])=>[c,v*f]))]));return P().pollingTotals(Q);};
 const measure=result=>target?(n(result.fractions[target])-n(baseline.fractions[target]))*100:100*(baseline.totalVotes-result.totalVotes)/baseline.totalVotes;
 const maximum=measure(apply(1)),wanted=Math.min(points,maximum);let lo=0,hi=1;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(measure(apply(mid))<wanted)lo=mid;else hi=mid;}allocation.achievedPoints=measure(apply((lo+hi)/2));allocation.shortfallPoints=Math.max(0,points-allocation.achievedPoints);
}
function applyCell(Q,id,c,shares,context){
 const s=Q.labor_movement;if(!s?.electorate.captured||Q.union_historical_simulation)return;
 const allocations=Object.entries(s.electorate.allocations).filter(([key,a])=>a.target!==null||(Q.year===1973&&(context?.kind||'general')==='general'&&!s.electionCompleted&&!!Q.TIP_banned));
 const raw=n(Q.province_pools[id].preferences[c].TIP),allocated=allocations.reduce((sum,[,a])=>sum+n(a.cells[id]?.[c]),0);if(!raw||!allocated||!n(shares.TIP))return;
 // Cohorts are claims on the original electorate, not extra voters. If
 // ordinary political actions shrink that pool, its cohorts shrink with it;
 // fresh TİP supporters are not automatically claimed by an old endorsement.
 const tip=n(shares.TIP),factor=1/Math.max(raw,n(s.electorate.original[id]?.[c]));
 for(const [,a]of allocations){const moved=tip*n(a.cells[id]?.[c])*factor;shares.TIP-=moved;if(a.target)shares[a.target]=n(shares[a.target])+moved;}
}
function electorateActive(Q){return !!(Q.labor_movement?.electorate.captured&&!Q.union_historical_simulation);}
function afterElection(Q,snapshot){if(snapshot.kind==='general'&&snapshot.year===1973)ensure(Q).electionCompleted=true;}
function reform(Q){const s=ensure(Q);s.electorate.reformed=true;s.electorate.reformationGroups=Object.keys(s.electorate.allocations);Q.socialist_left_formed=1;Q.TIP_banned=0;Q.TIP_party_leader='Behice Boran';Q.disk_endorsement=false;}
function slot(Q){return Q.year*48+(Q.month-1)*4+(Q.rubicon_mode?n(Q.rubicon_week)-1:(n(Q.week)-1)*2);}
function available(Q,id){const s=ensure(Q),a=C.actions[id];if(s.active||!a||n(Q.resources)<a.cost)return false;switch(id){
 case 'reform':return s.disk.exists&&Q.union_reform!=='yes'&&Q.union_reform!==true;
 case 'meeting':return s.disk.exists&&!(Q.union_visit_timer>0);
 case 'funding':return s.disk.exists;
 case 'municipalities':return s.disk.exists&&Q.municipality_control_level>=3;
 case 'turkis_meeting':return s.turkis.exists&&!(s.turkisVisitUntil>slot(Q));
 case 'sdsk_support':return s.sdsk==='opposition'&&!s.winner;
 case 'candidate_support':return s.campaign&&!s.winner;
 case 'union_contacts':return s.turkis.exists;
 case 'cooperation':return s.disk.exists&&s.turkis.exists;
 case 'disk_cooperation':return s.disk.exists&&s.diskCongress&&!s.diskCooperation&&!electionsHeld(Q);
 case 'turkis_cooperation':return s.turkis.exists&&!s.nonalignment&&!s.turkisCooperation&&!electionsHeld(Q);
 default:return false;
}}
function action(Q,id){if(!available(Q,id))throw Error('This union action is unavailable.');const s=ensure(Q),a=C.actions[id];root.AnatolianCardActions.commitAdvisor(Q);Q.resources-=a.cost;if(a.disk)Q.disk_relation=clamp(Q.disk_relation+a.disk,0,100);if(a.turkis)Q.turkis_relation=clamp(Q.turkis_relation+a.turkis,0,100);if(a.inter)s.interRelations=clamp(s.interRelations+a.inter,0,100);if(a.workers)Q.workers_chp+=a.workers;if(a.diskStrength)Q.disk_turkis_conflict=clamp(Q.disk_turkis_conflict-a.diskStrength/100,0,1);if(a.investment)s.investments++;
 if(id==='reform'){Q.union_reform='yes';Q.AP_relation-=5;Q.DP_relation-=5;}if(id==='meeting'){Q.AP_relation-=2;Q.union_visit_timer=12;}if(id==='municipalities'){Q.AP_relation-=5;Q.DP_relation-=5;}if(id==='turkis_meeting')s.turkisVisitUntil=slot(Q)+48;if(id==='union_contacts')s.contacts=true;if(id==='disk_cooperation')s.diskCooperation=true;if(id==='turkis_cooperation')s.turkisCooperation=true;
}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function relation(value){const ranges=root.dendryUI?.game?.qdisplays?.relationships?.content||[{max:5,output:'hostile'},{min:5,max:14.9,output:'frigid'},{min:14.9,max:29.9,output:'cold'},{min:29.9,max:39.9,output:'cool'},{min:39.9,max:54.9,output:'neutral'},{min:54.9,max:64.9,output:'warm'},{min:64.9,max:74.9,output:'friendly'},{min:74.9,output:'very friendly'}];return ranges.find(r=>(r.min===undefined||value>=r.min)&&(r.max===undefined||value<=r.max))?.output||'very friendly';}
function html(Q){
 const s=ensure(Q),disk=Math.round(100*(1-Q.disk_turkis_conflict)),turkis=100-disk;
 const row=(label,value)=>'<p><span>'+esc(label)+'</span> <strong>'+esc(value)+'</strong></p>';
 const org=(name,state,value)=>'<section><h2>'+name+'</h2>'+row('Chairman',state.chairman)+row('Relations',relation(value))+row('Political orientation',state.orientation)+(state===s.turkis?row('Political non-alignment',s.nonalignment?'Retained':'Abolished'):'')+row('Internal unity',state.unity)+row('Militancy',state.militancy)+'</section>';
 return '<div class="labor-movement">'+org('DİSK',s.disk,Q.disk_relation)+org('TÜRK-İŞ',s.turkis,Q.turkis_relation)+'<section class="labor-balance"><h2>Balance of Power</h2><div class="labor-balance-labels"><span>DİSK <strong>'+disk+'%</strong></span><span>TÜRK-İŞ <strong>'+turkis+'%</strong></span></div><div class="labor-balance-bar" role="img" aria-label="DİSK '+disk+' percent, TÜRK-İŞ '+turkis+' percent">'+Array.from({length:10},(_,i)=>'<i class="'+(i<Math.round(disk/10)?'disk':'turkis')+'"></i>').join('')+'</div>'+row('Inter-confederation relations',s.interRelations<30?'Rivalry':s.interRelations<50?'Uneasy':s.interRelations<70?'Cooperation':'Close cooperation')+'</section></div>';
}
function beginSimulation(Q){if(Q.union_simulation_backup)return;Q.union_simulation_backup=copy(Q);Q.union_historical_simulation=1;Q.province_model_enabled=0;Q.CP_formed=0;Q.socialist_left_formed=0;Q.disk_endorsement=false;Q.turkis_endorsement=false;}
function endSimulation(Q){if(!Q.union_simulation_backup)return;const saved=Q.union_simulation_backup;for(const key of Object.keys(Q))delete Q[key];Object.assign(Q,saved);}
root.AnatolianUnions={ensure,pending,beforeAdvance,finish,enter,projected,graph,available,action,html,applyCell,electorateActive,afterElection,reform,beginSimulation,endSimulation};
if(typeof module!=='undefined')module.exports=root.AnatolianUnions;
})(globalThis);
