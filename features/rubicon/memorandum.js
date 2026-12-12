/* The 1972 memorandum storyline. Decisions persist in Q; rendering has no costs. */
(function(root){
  'use strict';
  const C=root.AnatolianMemorandumConfig||(typeof require==='function'?require('./memorandum-config.js'):null);
  const number=v=>Number.isFinite(Number(v))?Number(v):0;
  const copy=v=>JSON.parse(JSON.stringify(v));
  function resolveCpRoute(m){
    // Entering Melen's cabinet rules out İnönü joining CP permanently. The
    // approval threshold distinguishes the two refusal outcomes only.
    const refusal=!m.joinedMelen&&m.departureReason==='refused-melen';
    m.cpRoute=refusal?(m.approvalAtResignation<C.refusalCpApprovalThreshold?'inonu':'independent-senator'):'none';
    m.strongCpScheduled=m.cpRoute==='inonu';m.smallCpScheduled=m.cpRoute==='independent-senator';
    m.cpScheduled=m.strongCpScheduled||m.smallCpScheduled;
  }
  function state(Q){
    if(!Q.memorandum)Q.memorandum={version:2,done:{},originalLaw:'pending',inonuMember:true,pendingEffects:[],ordinaryCohort:{deputies:0,party:'IND',senators:0}};
    const m=Q.memorandum;
    if(m.version<2){
      // Correct pending branches in existing saves without replaying completed
      // parliamentary transfers or retroactively changing election history.
      if(m.strongCpFormed){m.cpFormed=true;m.cpRoute='inonu';}
      else resolveCpRoute(m);
      m.version=2;
    }
    return Q.memorandum;
  }
  function migrate(Q,visits){
    const m=state(Q);if(!visits)return m;
    // Only completed legacy result pages prove that a transfer or decision took
    // place. A queued split flag or a historical prime minister is insufficient.
    if(!m.congress&&visits['chp_fifth_congress.inonu_resigns']){
      m.congress='victory';m.originalLaw='blocked';m.leadershipInstalled=true;m.done.leadership=true;
    }
    if(!m.done.erimMotion&&visits.rubicon_interpellation_passes){m.erimMotionPassed=true;m.apAuthority='weakened';m.done.erimMotion=true;}
    if(!m.done.melenDecision&&(visits['rubicon_melen_invitation.join']||visits['rubicon_melen_invitation.refuse'])){
      m.joinedMelen=!!visits['rubicon_melen_invitation.join'];m.done.melenDecision=true;
      if(visits.rubicon_melen_cabinet){m.cabinetEstablished=true;m.done.melenCabinet=true;}
    }
    if(!m.ordinaryCohort.deputies&&(visits['rightkemalistsplit.leave']||visits['cgpformation.cgp'])){
      m.ordinaryCohort={deputies:32,party:visits['cgpformation.cgp']?'CGP':number(Q.other_seats)>=32?'other':'IND',senators:0};
      m.done.ordinarySplit=true;if(visits['cgpformation.cgp'])m.done.ordinaryMerger=true;
    }
    return m;
  }
  function once(Q,key,fn){const m=state(Q);if(m.done[key])return false;fn(m);m.done[key]=true;return true;}
  function approval(Q,delta){Q.inonu_approval=Math.max(0,Math.min(100,number(Q.inonu_approval)+delta));}
  function pending(Q,key){const m=state(Q);if(!m.pendingEffects.includes(key))m.pendingEffects.push(key);}
  function configured(Q,key,config){
    const fields={leftDissent:'left_kemalists_dissent',socialistDissent:'kemalist_marxists_dissent',apRelation:'AP_relation',mgpRelation:'CGP_relation',cpRelation:'CP_relation'};
    for(const [effect,value]of Object.entries(config)){
      if(value===null){pending(Q,key+'.'+effect);continue;}
      if(fields[effect])Q[fields[effect]]=number(Q[fields[effect]])+value;
      else if(effect==='chpSupportPoints')root.AnatolianProvinces.addPollingPoints(Q,value);
      else if(effect==='dpSupportPoints'||effect==='centristStrength'||effect==='rightStrength')throw Error('An allocation rule is required for '+key+'.'+effect);
    }
  }
  const week=Q=>Q.rubicon_mode?number(Q.rubicon_week):(number(Q.week)===1?1:3);
  const after=(Q,month,w)=>Q.year===1972&&(Q.month>month||(Q.month===month&&week(Q)>=w));
  function participating(Q){return state(Q).joinedMelen&&!!Q.CHP_in_government&&Q.prime_minister==='Ferit Melen';}
  function revisedEligible(Q){const m=state(Q);return m.originalLaw==='blocked'&&m.erimMotionPassed&&m.congress==='victory'&&m.leadershipInstalled&&m.cabinetEstablished&&participating(Q)&&m.inonuMember;}
  function due(Q,id){
    const m=state(Q);if(m.congress==='defeat')return false;
    switch(id){
      case 'originalLaw':return after(Q,5,1)&&m.originalLaw==='pending';
      case 'congress':return after(Q,5,1)&&m.originalLaw!=='pending'&&!m.congress;
      case 'newEra':return after(Q,5,3)&&m.congress==='victory'&&!m.leadershipInstalled;
      case 'revisedLaw':return after(Q,5,4)&&Q.month<7&&revisedEligible(Q)&&!m.revisedLaw;
      case 'lawPassage':return after(Q,7,2)&&m.revisedLaw==='pursued'&&!m.revisedLawEnacted;
      case 'taluMotion':return after(Q,10,2)&&participating(Q)&&!m.done.taluMotion;
      case 'taluAction':return after(Q,10,3)&&m.taluMotion&&!m.done.taluAction;
      case 'apCongress':return after(Q,10,3)&&!m.apCongress&&(!m.taluMotion||m.done.taluAction);
      case 'planCrisis':return after(Q,10,4)&&participating(Q)&&!m.done.planCrisis;
      case 'participation':return after(Q,11,1)&&participating(Q)&&m.done.planCrisis&&!m.done.participation;
      case 'apAftermath':return after(Q,11,3)&&m.novemberWithdrawal&&!m.done.apAftermath;
      case 'cpFormation':
      case 'strongCp':return after(Q,12,1)&&!m.joinedMelen&&m.cpScheduled&&!m.cpFormed;
      default:return false;
    }
  }
  function originalLaw(Q,blocked){once(Q,'originalLaw',m=>{m.originalLaw=blocked?'blocked':'passed';});}
  function erimPassed(Q){once(Q,'erimMotion',m=>{m.erimMotionPassed=true;m.apAuthority='weakened';approval(Q,-8);Q.inonu_relation=number(Q.inonu_relation)-8;});}
  function countCongress(Q){
    once(Q,'congressCount',m=>{
      m.congressVotes={ecevit:Math.max(0,number(Q.candidate_1_seats)-(m.originalLaw==='passed'?C.excludedDelegates:0)),opposition:number(Q.candidate_2_seats),excluded:m.originalLaw==='passed'?C.excludedDelegates:0};
      Q.ecevitVictory=m.congressVotes.ecevit>m.congressVotes.opposition;
      m.congress=Q.ecevitVictory?'victory':'defeat';Q.congress_upcoming=0;
      if(!Q.ecevitVictory)root.AnatolianRules.adjustFactionStrength(Q,'ok',10);
    });
  }
  function leadership(Q){once(Q,'leadership',m=>{
    if(m.congress!=='victory')throw Error('Leadership requires the congress victory.');
    Q.CHP_party_leader='Ecevit';Q.party_leader_id='ecevit';
    Q.left_kemalists_dissent=number(Q.left_kemalists_dissent)-20;Q.kemalist_marxists_dissent=number(Q.kemalist_marxists_dissent)-10;
    Q.disk_relation=number(Q.disk_relation)+10;Q.TIP_relation=number(Q.TIP_relation)+10;Q.MHP_relation=number(Q.MHP_relation)-5;
    for(const key of Object.keys(Q))if(/_advisor$/.test(key))Q[key]=0;
    Q.ecevit_advisor=1;if(Q.party_secretary_id)Q[Q.party_secretary_id+'_advisor']=1;
    Q.inonu_advisor=1;Q.gunes_advisor=1;Q.eyuboglu_advisor=1;Q.n_advisors=3;Q.shuffle_leadership_timer=3;
    m.leadershipInstalled=true;
  });}
  function joinMelen(Q,join){once(Q,'melenDecision',m=>{m.joinedMelen=!!join;Q.rubicon_melen_join=join?1:0;approval(Q,join?5:-10);Q.inonu_relation=number(Q.inonu_relation)+(join?5:-10);});}
  function cabinet(Q){once(Q,'melenCabinet',m=>{
    root.AnatolianMinistryPassives.assignCabinet(Q,'Ferit Melen');Q.CGP_in_government=1;Q.AP_in_government=1;
    if(m.joinedMelen){Q.CHP_in_government=1;for(const ministry of ['labor','energy','health','public_works'])Q[ministry+'_minister_party']='CHP';}
    m.cabinetEstablished=true;
  });}
  function pursueLaw(Q,pursue){once(Q,'revisedLaw',m=>{
    if(!revisedEligible(Q))throw Error('The revised law is not unlocked.');
    if(pursue){if(number(Q.resources)<C.revisedLawResources)throw Error('Insufficient resources.');Q.resources-=C.revisedLawResources;approval(Q,C.revisedLawApproval);}
    m.revisedLaw=pursue?'pursued':'abandoned';
  });}
  function enactLaw(Q){once(Q,'lawPassage',m=>{if(m.revisedLaw!=='pursued'||!m.erimMotionPassed||m.originalLaw!=='blocked')throw Error('Revised law was not pursued through the approved route.');m.revisedLawEnacted=true;});}
  function taluMotion(Q,submit){once(Q,'taluMotion',m=>{m.taluMotion=!!submit;approval(Q,submit?-5:5);if(!submit)configured(Q,'taluCooperation',C.taluCooperation);});}
  function apAlternative(Q){const m=state(Q);return !!(m.erimMotionPassed&&m.revisedLawEnacted);}
  function resolveAp(Q){once(Q,'apCongress',m=>{m.apCongress=apAlternative(Q)?'alternative':'historical';m.apAuthority=apAlternative(Q)?'lost':m.erimMotionPassed?'weakened':'intact';});}
  function depart(Q,reason){once(Q,'inonuDeparture',m=>{
    m.inonuMember=false;m.departureReason=reason;m.approvalAtResignation=number(Q.inonu_approval);Q.inonu_party='IND';
    resolveCpRoute(m);
    if(Q.inonu_advisor)Q.n_advisors=Math.max(0,number(Q.n_advisors)-1);Q.inonu_advisor=0;
  });}
  function withdraw(Q){const m=state(Q);Q.CHP_in_government=0;Q.I_in_government=1;for(const key of Object.keys(Q))if(/_minister_party$/.test(key)&&Q[key]==='CHP')Q[key]='I';m.novemberWithdrawal=Q.month===11;}
  function participation(Q,stay){once(Q,'participation',m=>{m.stayedInNovember=!!stay;if(stay){approval(Q,5);configured(Q,'novemberStay',C.novemberStay);}else withdraw(Q);});}
  function ordinarySplit(Q){once(Q,'ordinarySplit',m=>{
    if(number(Q.chp_seats)<32)throw Error('CHP cannot supply the ordinary 32-deputy split.');
    Q.chp_seats-=32;Q.IND_seats=number(Q.IND_seats)+32;m.ordinaryCohort={deputies:32,party:'IND',senators:0};
  });}
  function mergeOrdinary(Q){once(Q,'ordinaryMerger',m=>{
    if(m.cpScheduled||m.cpFormed)throw Error('A merger for this alternative CP has not been approved.');
    const cohort=m.ordinaryCohort,count=cohort.deputies;if(number(Q[cohort.party+'_seats'])<count)throw Error('Ordinary split seats are missing.');
    Q[cohort.party+'_seats']-=count;Q.CGP_seats=number(Q.CGP_seats)+count;cohort.party='CGP';Q.CGP_formed=1;
    Q.state_employees_chp-=4;Q.state_employees_CGP+=4;Q.petty_bourgeoisie_chp-=2;Q.petty_bourgeoisie_CGP+=2;root.AnatolianRules.refreshPartyNames(Q);
  });}
  function formCp(Q){
    const m=state(Q);if(m.cpFormed)return;if(m.joinedMelen||!m.cpScheduled||m.inonuMember)throw Error('CP formation requires refusal of Melen and the latched December branch.');
    const withInonu=m.cpRoute==='inonu',deputies=withInonu?C.strongCpDeputies:C.smallCpDeputies,senators=withInonu?C.strongCpSenators:C.smallCpSenators,targetShare=withInonu?C.strongCpVoteShare:C.smallCpVoteShare;
    const backup=copy(Q);
    try{
      const P=root.AnatolianProvinces,S=root.AnatolianSenate;S.ensure(Q);P.ensure(Q);
      const cohort=m.ordinaryCohort,prior=number(cohort.deputies),needed=deputies-prior,priorSenators=number(cohort.senators),senatorsNeeded=senators-priorSenators;
      const senateBefore=S.totals(Q),seatKeys=[...new Set([...(Q.parties||[]),cohort.party,'CP'])],assemblyBefore=seatKeys.reduce((n,p)=>n+number(Q[p+'_seats']),0);
      if(needed<0||senatorsNeeded<0||number(Q.chp_seats)<needed||number(Q[cohort.party+'_seats'])<prior||number(senateBefore.chp)<senatorsNeeded||number(senateBefore[cohort.party])<priorSenators)throw Error('The recorded CHP/ordinary-split cohort cannot supply '+deputies+' deputies and '+senators+' senators.');
      Q.CP_formed=1;Q.inonu_party=withInonu?'CP':'IND';Q.CP_party_leader='Kemal Satır';Q.CP_name='CP';Q.CP_full_name='Republican Party';if(!Q.parties.includes('CP'))Q.parties.push('CP');
      const original=copy(Q.province_pools),coalition=copy(Q.national_coalition||null);
      function setShare(f){for(const [id,pool]of Object.entries(original))for(const [c,v]of Object.entries(pool.preferences)){const moved=number(v.chp)*f;Q.province_pools[id].preferences[c]={...v,chp:number(v.chp)-moved,CP:number(v.CP)+moved};}delete Q.province_aggregate_mirror;P.sync(Q);}
      setShare(0);const initial=P.pollingTotals(Q).fractions.CP||0;setShare(1);const maximum=P.pollingTotals(Q).fractions.CP||0;
      if(initial>targetShare+1e-7||maximum<targetShare)throw Error('CHP support cannot fund CP’s approved '+(targetShare*100)+'% share.');
      let lo=0,hi=1;for(let i=0;i<40;i++){const mid=(lo+hi)/2;setShare(mid);if(P.pollingTotals(Q).fractions.CP<targetShare)lo=mid;else hi=mid;}
      setShare((lo+hi)/2);if(coalition)Q.national_coalition=coalition;
      Q.chp_seats-=needed;if(prior)Q[cohort.party+'_seats']-=prior;Q.CP_seats=number(Q.CP_seats)+deputies;
      function transferSenators(from,count){let remaining=count;for(const seats of Object.values(Q.senate_state.provinces)){const moved=Math.min(number(seats[from]),remaining);seats[from]=number(seats[from])-moved;seats.CP=number(seats.CP)+moved;remaining-=moved;}if(remaining)throw Error('Recorded senators are missing.');}
      if(priorSenators&&cohort.party!=='CP')transferSenators(cohort.party,priorSenators);
      transferSenators('chp',senatorsNeeded);
      const assemblyAfter=seatKeys.reduce((n,p)=>n+number(Q[p+'_seats']),0);
      if(Object.values(S.totals(Q)).reduce((a,b)=>a+b,0)!==Object.values(senateBefore).reduce((a,b)=>a+b,0)||assemblyAfter!==assemblyBefore)throw Error('CP transfer must conserve both chambers.');
      m.cpFormed=true;m.strongCpFormed=withInonu;m.inonuJoinedCp=withInonu;m.inonuIndependentSenator=!withInonu;m.cpTransfer={deputies,senators,priorDeputies:prior,priorSenators,targetShare,actualShare:P.pollingTotals(Q).fractions.CP,baseline:{assemblyChp:backup.chp_seats,assemblyChpBeforeOrdinarySplit:number(backup.chp_seats)+prior,senate:senateBefore,cpVoteShare:initial}};
      if(Q.satir_advisor){Q.satir_advisor=0;Q.n_advisors=Math.max(0,number(Q.n_advisors)-1);}
      if(withInonu)configured(Q,'strongCp',C.strongCp);root.AnatolianRules.refreshPartyNames(Q);root.AnatolianRules.refreshVotes(Q);
    }catch(error){for(const key of Object.keys(Q))delete Q[key];Object.assign(Q,backup);throw error;}
  }
  function erimLeadsCp(Q){once(Q,'erimLeadsCp',m=>{
    if(!m.cpFormed||m.cpRoute!=='independent-senator')throw Error('Erim leads only the CP formed without İnönü.');
    Q.CP_party_leader='Nihat Erim';root.AnatolianRules.refreshPartyNames(Q);
  });}
  function update(Q,visits){const m=migrate(Q,visits);if(Q.year===1972&&m.joinedMelen&&m.cabinetEstablished&&m.inonuMember&&Q.prime_minister==='Ferit Melen'&&!Q.CHP_in_government)depart(Q,'early-withdrawal');}
  function mark(Q,key){once(Q,key,()=>{});}
  root.AnatolianMemorandum={state,migrate,once,mark,pending,configured,due,participating,revisedEligible,originalLaw,erimPassed,countCongress,leadership,joinMelen,cabinet,pursueLaw,enactLaw,taluMotion,apAlternative,resolveAp,depart,participation,ordinarySplit,mergeOrdinary,formCp,erimLeadsCp,update};
  if(typeof module!=='undefined')module.exports=root.AnatolianMemorandum;
})(globalThis);
