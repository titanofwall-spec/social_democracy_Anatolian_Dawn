/* Authored 1973 presidency and cabinet chain; all progression is saved in Q. */
(function(root){'use strict';
const M=()=>root.AnatolianMemorandum,C=()=>root.AnatolianMemorandumConfig.presidency;
const n=v=>Number.isFinite(Number(v))?Number(v):0;
const ministries=['foreign','interior','justice','labor','defense','economic','finance','agriculture','education','industrial'];
function state(Q){
 const m=M().state(Q);
 if(!m.presidentialElection)m.presidentialElection={};
 const p=m.presidentialElection;
 if(!p.version){
  p.version=1;p.done={};p.formerPresidents=[];
  // Completed legacy elections remain completed; never replay their effects.
  if(p.resolved){p.legacy=true;p.gurlerResolved=true;p.gurlerElected=p.winner==='Faruk Gürler';p.sunayExtended=p.winner==='Cevdet Sunay';p.inaugurated=p.gurlerElected;p.done=Object.fromEntries(Array.from({length:16},(_,i)=>[i+1,true]));}
 }
 if(!Number.isFinite(Q.army_approval))Q.army_approval=C().armyInitial;
 Q.army_approval=Math.max(C().armyMinimum,Math.min(C().armyMaximum,Q.army_approval));
 if(!Q.senate_president)Q.senate_president='Tekin Arıburun';
 return p;
}
function approval(Q,delta){state(Q);Q.army_approval+=delta;if(!root.AnatolianCardActions?.advisorEffectsActive(Q))Q.army_approval=Math.max(C().armyMinimum,Math.min(C().armyMaximum,Q.army_approval));}
function once(Q,key,fn){const p=state(Q);if(p.done[key])return false;fn(p);p.done[key]=true;return true;}
function complete(Q,id){state(Q).done[id]=true;}
const cpJoined=Q=>!!M().state(Q).inonuJoinedCp;
function eligible(Q,route){state(Q);return route==='gurler'?M().gurlerEligible(Q)&&n(Q.AP_relation)>=50&&!cpJoined(Q)&&n(Q.resources)>=2:route==='sunay'?n(Q.AP_relation)>=40&&!cpJoined(Q)&&n(Q.resources)>=1:route==='coalition'?n(Q.AP_relation)>=50&&!cpJoined(Q)&&n(Q.resources)>=1:false;}
function choose(Q,route,accept){const p=state(Q);const key='choice:'+route;if(p.done[key])return;if(accept&&!eligible(Q,route))throw Error('Presidential/coalition requirements are not met.');
 if(route==='gurler'){p.begun=true;p.gurlerSupported=!!accept;if(accept){Q.resources-=2;p.gurlerResolved=true;p.gurlerElected=true;p.winner='Faruk Gürler';p.resolved=true;Q.president_elect=p.winner;}complete(Q,2);}
 if(route==='sunay'){p.sunaySupported=!!accept;if(accept)Q.resources-=1;complete(Q,5);}
 if(route==='coalition'){p.coalitionSucceeded=!!accept;if(accept)Q.resources-=1;complete(Q,15);}
 p.done[key]=true;
}
function talks(Q,accept){const p=state(Q);if(p.done[14])return;if(accept&&cpJoined(Q))throw Error('AP–CHP negotiations are unavailable.');p.coalitionTalks=!!accept;complete(Q,14);}
function membership(Q){
 const S=root.AnatolianSenate;S.ensure(Q);const elected=S.totals(Q),parties=[...new Set([...(Q.parties||[]),'chp','AP','CGP','CP','IND'])];
 const assembly=Object.fromEntries(parties.map(k=>[k,n(Q[k+'_seats'])]));
 const assemblyTotal=Object.values(assembly).reduce((a,b)=>a+b,0),senateTotal=Object.values(elected).reduce((a,b)=>a+b,0)+33+S.former(Q).length;
 const required=Math.floor((assemblyTotal+senateTotal)/2)+1;
 const seats=k=>n(assembly[k])+n(elected[k]);
 const base=seats('chp')+seats('AP')+seats('CGP'),cp=Q.CP_formed?seats('CP'):0;
 return {assembly,electedSenate:{...elected},assemblyTotal,senateTotal,required,negotiatingSeats:base,cpSeats:cp,cpRequired:base<required&&cp>0,cpSufficient:base+cp>=required,additionalSupportNeeded:Math.max(0,required-base-cp)};
}
function parliamentHtml(Q){
 const p=state(Q),v=Q.year>=1975&&p.election1975?.parliament?p.election1975.parliament:p.parliamentAtElection||membership(Q);
 const P=root.AnatolianProvinces,colors=root.AnatolianColorPalette?.current?.parties||P?.colors||{};
 const rows=seats=>Object.entries(seats).filter(([,count])=>n(count)>0).map(([k,count])=>({id:k,name:P?.label?P.label(Q,k):(k==='chp'?'CHP':k),seats:n(count),color:colors[k]||'#808080'}));
 const assembly=rows(v.assembly),senate=rows(v.electedSenate);
 const extra=v.senateTotal-Object.values(v.electedSenate).reduce((a,b)=>a+n(b),0);
 if(extra>0){
  const appointed=Math.min(15,extra),committee=Math.min(18,extra-appointed),former=Math.max(0,extra-appointed-committee);
  senate.push({id:'appointed-senators',name:'Appointed senators',seats:appointed,color:'#999999'},{id:'national-unity-committee',name:'National Unity Committee',seats:committee,color:'#6c6c6c'});
  if(former)senate.push({id:'former-presidents',name:'Former presidents',seats:former,color:'#a78c85'});
 }
 return '<section class="presidential-parliament" aria-label="Parliamentary composition"><p class="presidential-joint-sitting"><span>Joint sitting</span><span>Majority required <strong>'+v.required+'</strong></span></p><div class="presidential-chambers">'+M().seatGraph('National Assembly · '+v.assemblyTotal+' seats',assembly)+M().seatGraph('Senate · '+v.senateTotal+' seats',senate)+'</div></section>';
}
// Use the same provincial preference pools, national polling calculation and
// redistribution rules as the existing popularity system. Solve the two
// targets together so AP's change does not undo CHP's specified pp change.
function popular(Q,chpDelta,apDelta){
 const P=root.AnatolianProvinces;P.ensure(Q);const start=P.pollingTotals(Q).fractions;
 const targets={chp:Math.max(0,Math.min(1,n(start.chp)+chpDelta/100)),AP:Math.max(0,Math.min(1,n(start.AP)+apDelta/100))};
 function setShare(p,target){const original=Q.province_pools,cells=Object.entries(original).flatMap(([id,pool])=>Object.entries(pool.preferences).map(([c,v])=>({id,c,v:{...v}})));
  function apply(logFactor){const f=Math.exp(logFactor);for(const {id,c,v}of cells){const a={...v};a[p]=n(a[p])*f;const sum=Object.values(a).reduce((x,y)=>x+n(y),0);for(const k of Object.keys(a))a[k]=sum?n(a[k])/sum:0;if(p==='chp')P.transferCHPGain(v,a,Q);original[id].preferences[c]=a;}return P.pollingTotals(Q);}
  // A safeguarded secant solve needs only a few ballot calculations, rather
  // than rebuilding every national display 36 times for each party/pass.
  let lo=-19,hi=19,x=0,previousX,previousShare;
  for(let i=0;i<28;i++){
   const result=apply(x),share=n(result.fractions[p]),error=target-share;
   if(Math.abs(error)<=.55/result.totalVotes)break;
   if(error>0)lo=x;else hi=x;
   const slope=previousX!==undefined&&x!==previousX?(share-previousShare)/(x-previousX):share*(1-share);
   let next=x+error/Math.max(1e-8,slope);
   previousX=x;previousShare=share;
   if(!Number.isFinite(next)||next<=lo||next>=hi)next=(lo+hi)/2;
   x=next;
  }
  delete Q.province_aggregate_mirror;P.sync(Q);
 }
 for(let i=0;i<12;i++){setShare('chp',targets.chp);setShare('AP',targets.AP);const result=P.pollingTotals(Q),f=result.fractions;if(Math.abs(f.chp-targets.chp)<=1.1/result.totalVotes&&Math.abs(f.AP-targets.AP)<=1.1/result.totalVotes)break;}
 root.AnatolianRules.refreshPolls(Q);
}
function effects(Q,route){once(Q,'effects:'+route,()=>{approval(Q,C().armyEffects[route]);Q.democracystatus=n(Q.democracystatus)+C().democracyEffects[route];if(route==='gurler'){popular(Q,-1,-.5);Q.CGP_relation=n(Q.CGP_relation)+10;}if(route==='koruturk'||route==='avci'){popular(Q,.5,.5);Q.AP_relation=n(Q.AP_relation)+5;}});}
function former(Q,name,entry){const p=state(Q);if(!p.formerPresidents.some(x=>x.name===name))p.formerPresidents.push({name,entry});}
function install(Q,name,date){const p=state(Q);if(Q.president==='Cevdet Sunay'&&name!=='Cevdet Sunay')former(Q,Q.president,date);Q.president=name;Q.acting_president='';Q.president_elect='';p.winner=name;p.resolved=true;root.AnatolianSenate.recordPresident(Q);}
function act(Q){Q.acting_president=Q.senate_president||'Tekin Arıburun';}
function formTalu(Q){const p=state(Q);if(p.taluFormed)return;const joint=!!p.coalitionSucceeded;
 root.AnatolianRules.resetCabinet(Q);delete Q.coalition_formation;Q.prime_minister='Naim Talu';Q.prime_minister_party='I';Q.AP_in_government=1;Q.I_in_government=1;
 Q.CHP_in_government=joint?1:0;Q.CGP_in_government=joint?0:1;
 Q.CP_in_government=!joint&&cpJoined(Q)&&Q.CP_formed?1:0;
 for(const m of ministries){const owner=joint?(['labor','education','defense'].includes(m)?'CHP':'AP'):['interior','foreign','justice'].includes(m)?'I':m==='defense'?'CGP':'AP';Q[m+'_minister_party']=owner;Q[m+'_minister']=owner==='CHP'?{labor:'Önder Sav',education:'Mustafa Üstündağ',defense:'Hasan Esat Işık'}[m]:owner==='I'?'Vacant':'Coalition nominee';}
 Q.trade_minister_party=Q.economic_minister_party;Q.trade_minister=Q.economic_minister;
 Q.coalition_government={version:1,partners:joint?['AP']:['AP','CGP',...(Q.CP_in_government?['CP']:[])],formed:Q.year*24+(Q.month-1)*2+Q.week-1,last:Q.year*24+(Q.month-1)*2+Q.week-1,rights:{},yellowUses:0,external:0,factors:{},ministries:Object.fromEntries(ministries.map(m=>[m,Q[m+'_minister_party']]))};
 if(joint){p.martialLawLifted=true;Q.martial_law=0;}
 p.taluFormed=true;p.taluOutcome=p.sunayExtended?'A':joint?'B':cpJoined(Q)&&Q.CP_formed?'D':'C';root.AnatolianRules.refreshPartyNames(Q);
}
function enter(Q,id){const p=state(Q);if(p.done[id])return;
 switch(id){
 case 1:Q.generalstaff='Semih Sancar';p.gurlerSenator=true;root.AnatolianSenate.ensure(Q).gurlerAppointed=true;break;
 case 2:p.begun=true;return;
 case 3:effects(Q,'gurler');p.parliamentAtElection=membership(Q);break;
 case 4:p.gurlerResolved=true;p.gurlerWithdrawn=true;return;
 case 5:return;
 case 6:p.extensionAssemblyVoted=true;return;
 case 7:return;
 case 8:former(Q,'Cevdet Sunay','28 March 1973');Q.president='Vacant';act(Q);return;
 case 9:p.compromiseTalks=true;return;
 case 10:if(!p.candidate)throw Error('No compromise candidate has been agreed.');install(Q,p.candidate,'6 April 1973');effects(Q,p.candidate==='Sabit Osman Avcı'?'avci':'koruturk');p.parliamentAtElection=membership(Q);break;
 case 11:p.retainedCabinet=Q.prime_minister;break;
 case 12:p.previousPrimeMinister=Q.prime_minister;p.governmentResigned=true;break;
 case 13:p.previousPrimeMinister=Q.prime_minister;p.apSupportWithdrawn=true;return;
 case 14:if(cpJoined(Q)){p.coalitionTalks=false;break;}return;
 case 15:return;
 case 16:formTalu(Q);break;
 case 17:former(Q,'Cevdet Sunay','28 March 1975');Q.president='Vacant';act(Q);p.election1975Reason='sunay';break;
 case 18:p.gurlerMedicalAbsence=true;act(Q);break;
 case 19:if(Q.president==='Faruk Gürler'){p.gurlerMedicalAbsence=false;Q.acting_president='';}break;
 case 20:p.gurlerPermanentlyLeft=true;p.gurlerMedicalAbsence=false;former(Q,'Faruk Gürler','11 August 1975');Q.president='Vacant';act(Q);p.election1975Reason='gurler';break;
 case 21:p.gurlerDead=true;Q.gurler_dead=1;{const s=root.AnatolianSenate.ensure(Q);if(!s.deathEvents.includes('Faruk Gürler'))s.deathEvents.push('Faruk Gürler');}break;
 case 22:p.election1975={begun:true,resolved:false,reason:p.election1975Reason,parliament:membership(Q),government:Q.prime_minister,relations:Object.fromEntries((Q.parties||[]).map(k=>[k,n(Q[k+'_relation'])]))};break;
 }
 complete(Q,id);
}
function resignSecretary(Q){once(Q,'secretaryResigned',p=>{p.kirikogluResigned=true;Q.kirikoglu_advisor=0;if(Q.party_secretary_id==='kirikoglu'){Q.party_secretary='Vacant';Q.party_secretary_id='';}});complete(Q,4);}
function extensionResult(Q){const p=state(Q);if(p.done[6])return;if(p.sunaySupported){p.sunayExtended=true;p.winner='Cevdet Sunay';p.resolved=true;effects(Q,'sunay');root.AnatolianSenate.recordPresident(Q);}complete(Q,6);p.extensionInterleave=false;}
function beginNegotiations(Q){const p=state(Q);if(p.approvalBeforeElection===undefined)p.approvalBeforeElection=Q.army_approval;p.candidate=p.approvalBeforeElection>=C().avciThreshold?'Sabit Osman Avcı':'Fahri Korutürk';if(!p.parliamentAtNegotiation)p.parliamentAtNegotiation=membership(Q);}
function selectCompromise(Q){const p=state(Q);if(p.done[9])return;beginNegotiations(Q);p.compromiseTalks=false;complete(Q,9);}
function finishWithdrawal(Q){state(Q).governmentResigned=true;complete(Q,13);}
// A historical week occupies exactly one calendar slot. In the fortnightly
// calendar, weeks 1–2 share the first slot and weeks 3–4 share the second.
// Eligibility must never survive into the following month or year.
function scheduled(Q,y,m,w){return Q.year===y&&Q.month===m&&(Q.rubicon_mode?n(Q.rubicon_week)===w:n(Q.week)===Math.ceil(w/2));}
function inaugurate(Q){const p=state(Q);if(p.gurlerElected&&!p.inaugurated){install(Q,'Faruk Gürler','29 March 1973');p.inaugurated=true;}}
function nextScene(Q){
 const p=state(Q);if(!Q.started||Q.game_over||M().state(Q).congress==='defeat')return null;
 const due=(id,y,m,w,ok)=>!!ok&&!p.done[id]&&scheduled(Q,y,m,w);
 let id=null;
 if(due(1,1973,3,1,true))id=1;
 else if(due(2,1973,3,2,true))id=2;
 else if(due(3,1973,3,2,p.gurlerElected))id=3;
 else if(due(11,1973,3,3,p.gurlerElected))id=11;
 else if(due(5,1973,3,3,p.done[2]&&!p.gurlerElected))id=5;
 else if(due(4,1973,3,3,!p.gurlerElected&&p.done[5]))id=4;
 else if(due(6,1973,3,4,!p.gurlerElected&&p.done[4]))return p.extensionAssemblyVoted&&M().state(Q).done.yalcinExpulsion?'presidential_06.senate':'presidential_06';
 else if(M().due(Q,'yalcinExpulsion'))return 'rubicon_yalcin_expulsion';
 else if(p.gurlerElected&&!p.inaugurated&&M().state(Q).done.yalcinExpulsion&&scheduled(Q,1973,3,4))return 'presidential_inauguration';
 else if(due(7,1973,3,4,!p.gurlerElected&&p.done[6]&&!p.sunayExtended))id=7;
 else if(due(8,1973,3,4,p.done[7]&&!p.resolved))id=8;
 else if(due(12,1973,3,4,p.sunayExtended&&Q.prime_minister==='Ferit Melen'))id=12;
 else if(due(9,1973,4,1,p.done[8]&&!p.resolved))return p.compromiseTalks?'presidential_09.resume':'presidential_09';
 else if(due(10,1973,4,1,p.done[9]&&!p.resolved))id=10;
 else if(due(13,1973,4,1,p.done[10]))id=13;
 else if(due(14,1973,4,2,p.done[13]))id=14;
 else if(due(15,1973,4,2,p.done[14]&&p.coalitionTalks))id=15;
 else if(due(16,1973,4,2,p.done[12]||(p.done[14]&&(!p.coalitionTalks||p.done[15]))))id=16;
 else if(M().due(Q,'yalcinAccession'))return 'rubicon_yalcin_joins_mgp';
 else if(due(17,1975,3,4,p.sunayExtended&&Q.president==='Cevdet Sunay'))id=17;
 else if(due(18,1975,4,3,p.gurlerElected&&Q.president==='Faruk Gürler'))id=18;
 else if(due(19,1975,6,4,p.gurlerMedicalAbsence&&!p.gurlerPermanentlyLeft))id=19;
 else if(due(20,1975,8,2,p.gurlerElected&&Q.president==='Faruk Gürler'))id=20;
 else if(due(22,1975,p.election1975Reason==='sunay'?3:8,p.election1975Reason==='sunay'?4:2,!!p.election1975Reason))id=22;
 else if(due(21,1975,8,4,p.gurlerElected))id=21;
 return id?'presidential_'+String(id).padStart(2,'0'):null;
}
function beforeAdvance(Q){
 // Returning early from post_event preserves the action already spent. Its
 // single calendar/economy tick runs only after this slot's whole chain ends.
 Q.presidency_dispatch_pending=0;
 if(!pending(Q))return false;
 Q.presidency_dispatch_pending=1;return true;
}
function pending(Q){return !Q.cyprus_mode&&!Q.coup_roll_success&&!!nextScene(Q);}
function memorandumComplete(Q){const p=state(Q);return !!(p.resolved&&(p.gurlerElected?p.done[3]:p.sunayExtended?p.done[6]:p.done[10]));}
function activityBlocked(Q){return !!Q.rubicon_mode&&!state(Q).martialLawLifted&&!(Q.rubicon_melen_join&&Q.CHP_in_government&&Q.prime_minister==='Ferit Melen');}
root.AnatolianPresidency={state,approval,eligible,choose,talks,membership,parliamentHtml,enter,complete,resignSecretary,extensionResult,beginNegotiations,selectCompromise,finishWithdrawal,scheduled,inaugurate,nextScene,beforeAdvance,pending,memorandumComplete,activityBlocked};
if(typeof module!=='undefined')module.exports=root.AnatolianPresidency;
})(globalThis);
