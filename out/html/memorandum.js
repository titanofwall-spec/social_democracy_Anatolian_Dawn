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
    if(!Q.memorandum)Q.memorandum={version:4,done:{},originalLaw:'pending',inonuMember:true,pendingEffects:[],ordinaryCohort:{deputies:0,party:'IND',senators:0}};
    const m=Q.memorandum;
    if(m.version<2){
      // Correct pending branches in existing saves without replaying completed
      // parliamentary transfers or retroactively changing election history.
      if(m.strongCpFormed){m.cpFormed=true;m.cpRoute='inonu';}
      else resolveCpRoute(m);
      m.version=2;
    }
    if(m.version<3){if(m.cpFormed&&(m.inonuJoinedCp||m.inonuIndependentSenator))m.cpArrivalResolved=true;m.version=3;}
    if(m.version<4){
      // Completed old motions are not charged a new support penalty on load.
      if(m.erimMotionPassed||m.done.erimNegotiation||m.done.erimNegotiationFailed)m.done.erimSubmission=true;
      m.version=4;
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
    if(!m.presidentialElection||(!m.presidentialElection.resolved&&!m.presidentialElection.begun)){
      const completed=[['cumhurbaskanligi1.farukgurler','Faruk Gürler'],['cumhurbaskanligi1.fahrikoruturk','Fahri Korutürk'],['cumhurbaskanligi1.sunay','Cevdet Sunay']].find(([id])=>visits[id]);
      if(completed)m.presidentialElection={resolved:true,winner:completed[1]};
    }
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
      else if(effect==='chpSupportPoints')root.AnatolianProvinces.addPollingPoints(Q,value,value<0);
      else if(effect==='dpSupportPoints'||effect==='centristStrength'||effect==='rightStrength')throw Error('An allocation rule is required for '+key+'.'+effect);
    }
  }
  const week=Q=>Q.rubicon_mode?number(Q.rubicon_week):(number(Q.week)===1?1:3);
  const after=(Q,month,w)=>Q.year===1972&&(Q.month>month||(Q.month===month&&week(Q)>=w));
  function participating(Q){return state(Q).joinedMelen&&!!Q.CHP_in_government&&Q.prime_minister==='Ferit Melen';}
  function revisedEligible(Q){const m=state(Q);return m.originalLaw==='blocked'&&m.congress==='victory'&&m.leadershipInstalled&&m.cabinetEstablished&&participating(Q)&&m.inonuMember;}
  function due(Q,id){
    const m=state(Q);if(Q.game_over||m.congress==='defeat')return false;
    switch(id){
      case 'yalcinChallenge':return after(Q,5,3)&&!m.done.yalcinChallenge;
      case 'yalcinExpulsion':return Q.year===1973&&Q.month===3&&(Q.rubicon_mode?number(Q.rubicon_week)===4:number(Q.week)===2)&&!!(m.presidentialElection?.gurlerResolved||m.presidentialElection?.resolved)&&!m.done.yalcinExpulsion;
      case 'yalcinAccession':return Q.year===1973&&Q.month===5&&(Q.rubicon_mode?number(Q.rubicon_week)===1:number(Q.week)===1)&&m.yalcinCohort?.deputies===14&&m.yalcinCohort.party==='IND'&&!m.done.yalcinAccession;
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
      case 'rightSplit':return after(Q,7,2)&&Q.CHP_party_leader==='Ecevit'&&!Q.right_kemalist_deal&&!m.cpFormed;
      case 'cpBaseCatchup':return after(Q,7,2)&&Q.CHP_party_leader==='Ecevit'&&!Q.right_kemalist_deal&&!m.cpFormed&&m.done.ordinarySplit;
      case 'cpFormation':
      case 'strongCp':return after(Q,12,1)&&!m.joinedMelen&&m.cpScheduled&&!m.cpArrivalResolved;
      default:return false;
    }
  }
  function originalLaw(Q,blocked){once(Q,'originalLaw',m=>{m.originalLaw=blocked?'blocked':'passed';});}
  function submitErim(Q){once(Q,'erimSubmission',()=>{root.AnatolianProvinces.addPollingPoints(Q,-.2,true);});}
  function negotiateErim(Q){
    if(state(Q).done.erimNegotiation)return;
    if(number(Q.AP_relation)<40)throw Error('Requires at least 40 relations with AP.');
    if(number(Q.resources)<2)throw Error('Insufficient resources.');
    submitErim(Q);once(Q,'erimNegotiation',()=>{Q.resources-=2;Q.rubicon_interpellation=1;});
  }
  function erimPassed(Q){once(Q,'erimMotion',m=>{m.erimMotionPassed=true;m.apAuthority='weakened';approval(Q,-8);Q.inonu_relation=number(Q.inonu_relation)-8;});}
  function erimFailed(Q){submitErim(Q);once(Q,'erimNegotiationFailed',()=>{Q.rubicon_interpellation=3;approval(Q,-5);Q.inonu_relation=number(Q.inonu_relation)-5;});}
  function yalcinChallenge(Q){once(Q,'yalcinChallenge',m=>{m.yalcinChallengeVotes=m.erimMotionPassed?14:3;});}
  function applyCongressTransfers(Q){
    if(!Q.rubicon_mode||Q.year!==1972||!Q.congress_upcoming)return;
    // Called only after fresh faction apportionment: these are congress votes,
    // never persistent faction-strength gains or additional admitted delegates.
    function transfer(deltas){
      let moved=0;
      for(const [faction,delta]of Object.entries(deltas))if(delta<0){
        const key=faction+'_congress_seats',loss=Math.min(number(Q[key]),-delta);
        Q[key]-=loss;moved+=loss;
      }
      const gains=Object.entries(deltas).filter(([,delta])=>delta>0),total=gains.reduce((sum,[,delta])=>sum+delta,0);
      let remaining=moved;
      gains.forEach(([faction,delta],i)=>{const gain=i===gains.length-1?remaining:Math.round(moved*delta/total);Q[faction+'_congress_seats']+=gain;remaining-=gain;});
    }
    const m=state(Q),deltas=C.congressTransfers;
    if(m.erimMotionPassed)transfer(deltas.interpellationSuccess);
    else if(Q.rubicon_interpellation===3||Q.rubicon_interpellation===2)transfer(deltas.interpellationFailure);
    if(Q.rubicon_delegate_shift===1)transfer(deltas.walkoutContinue);
    else if(Q.rubicon_delegate_shift===-1)transfer(deltas.walkoutEnd);
  }
  function countCongress(Q){
    once(Q,'congressCount',m=>{
      m.congressVotes={ecevit:Math.max(0,number(Q.candidate_1_seats)-(m.originalLaw==='passed'?C.excludedDelegates:0)),opposition:number(Q.candidate_2_seats),excluded:m.originalLaw==='passed'?C.excludedDelegates:0};
      // May 7 confidence ballot: shift support, never admit extra delegates.
      const transfer=Math.min(m.congressVotes.opposition,C.confidenceEcevitTransfer);
      m.congressVotes.ecevit+=transfer;m.congressVotes.opposition-=transfer;m.congressVotes.confidenceTransfer=transfer;
      Q.ecevitVictory=m.congressVotes.ecevit>m.congressVotes.opposition;
      m.congress=Q.ecevitVictory?'victory':'defeat';Q.congress_upcoming=0;
      if(!Q.ecevitVictory)root.AnatolianRules.adjustFactionStrength(Q,'ok',10);
    });
  }
  function speakerVote(Q){
    const m=state(Q);
    if(!m.speakerVote){
      const atalay=Math.max(0,number(Q.candidate_1_seats)-(m.originalLaw==='passed'?C.excludedDelegates:0)),oral=number(Q.candidate_2_seats);
      m.speakerVote={atalay,oral,winner:atalay>oral?'Sırrı Atalay':'Hüdai Oral'};
    }
    Q.congress_chairman=m.speakerVote.winner;Q.congress_chairman_surname=Q.congress_chairman.split(' ').pop();Q.congress_speaker_atalay_votes=m.speakerVote.atalay;Q.congress_speaker_oral_votes=m.speakerVote.oral;
    return m.speakerVote;
  }
  // Reuse the game's existing d3.parliament seat renderer. Counts come from saved ballots.
  function seatGraph(title,groups){
    const rows=groups.filter(g=>number(g.seats)>0).map((g,i)=>({id:g.id||'ballot-'+i,name:g.name,legend:g.name,seats:number(g.seats),color:g.color}));
    if(!rows.length)return '';
    const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
    return '<figure class="event-seat-vote" style="margin:1em 0"><figcaption><strong>'+esc(title)+'</strong></figcaption><svg class="event-seat-graph" viewBox="0 0 500 260" style="width:100%;max-width:560px;height:auto" role="img" aria-label="'+esc(rows.map(g=>g.name+': '+g.seats).join('; '))+'" data-event-seats="'+encodeURIComponent(JSON.stringify(rows)).replace(/'/g,'%27')+'"></svg><div class="event-seat-legend">'+rows.map(g=>'<span style="display:inline-block;margin:0 .8em .35em 0"><span style="color:'+esc(g.color)+'">●</span> '+esc(g.name)+': <b>'+g.seats+'</b></span>').join('')+'</div></figure>';
  }
  function speakerGraph(Q){
    const v=speakerVote(Q);
    return seatGraph('Election of the congress chairman',[{name:'Sırrı Atalay',seats:v.atalay,color:'#ca1010'},{name:'Hüdai Oral',seats:v.oral,color:'#9e9e9e'}]);
  }
  function confidenceGraph(Q){
    const v=state(Q).congressVotes;
    return v?seatGraph('Vote of confidence in the Party Council',[{name:'Current Party Council',seats:v.ecevit,color:'#ca1010'},{name:'İnönü’s list',seats:v.opposition,color:'#9e9e9e'}]):'';
  }
  function yalcinGraph(Q){
    const yes=number(state(Q).yalcinChallengeVotes);
    const senate=root.AnatolianSenate;const total=number(Q.AP_seats)+(senate?number(senate.totals(Q).AP):0);
    return seatGraph('AP parliamentary group — support for Yalçın’s motion',[{name:'Supported the motion',seats:yes,color:'#158e33'},{name:'Other group members',seats:Math.max(0,total-yes),color:'#9e9e9e'}]);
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
  function joinMelen(Q,join){once(Q,'melenDecision',m=>{m.joinedMelen=!!join;Q.rubicon_melen_join=join?1:0;approval(Q,join?5:-10);Q.inonu_relation=number(Q.inonu_relation)+(join?5:-10);if(join)root.AnatolianProvinces.addPollingPoints(Q,-2,true);});}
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
  function enactLaw(Q){once(Q,'lawPassage',m=>{if(m.revisedLaw!=='pursued'||m.originalLaw!=='blocked')throw Error('Revised law was not pursued through the approved route.');m.revisedLawEnacted=true;});}
  function taluMotion(Q,submit){once(Q,'taluMotion',m=>{m.taluMotion=!!submit;approval(Q,submit?-5:5);if(!submit)configured(Q,'taluCooperation',C.taluCooperation);});}
  function apAlternative(Q){const m=state(Q);return !!(m.erimMotionPassed&&m.revisedLawEnacted);}
  function resolveAp(Q){once(Q,'apCongress',m=>{m.apCongress=apAlternative(Q)?'alternative':'historical';m.apAuthority=apAlternative(Q)?'lost':m.erimMotionPassed?'weakened':'intact';});}
  function gurlerEligible(Q){return state(Q).apCongress==='alternative';}
  function transferAssembly(Q,from,to,count){
    if(!Number.isInteger(count)||count<1||number(Q[from+'_seats'])<count)throw Error('The recorded parliamentary cohort is missing.');
    const total=(Q.parties||[]).reduce((sum,p)=>sum+number(Q[p+'_seats']),0);
    Q[from+'_seats']-=count;Q[to+'_seats']=number(Q[to+'_seats'])+count;
    if((Q.parties||[]).reduce((sum,p)=>sum+number(Q[p+'_seats']),0)!==total){Q[from+'_seats']+=count;Q[to+'_seats']-=count;throw Error('Assembly transfers must conserve seats.');}
  }
  function expelYalcin(Q){once(Q,'yalcinExpulsion',m=>{
    if(!m.presidentialElection?.gurlerResolved&&!m.presidentialElection?.resolved)throw Error('Gürler’s candidacy is still unresolved.');
    const collective=gurlerEligible(Q)&&m.presidentialElection.winner==='Faruk Gürler',count=collective?14:1;
    transferAssembly(Q,'AP','IND',count);m.yalcinCohort={deputies:count,party:'IND'};
  });}
  function yalcinAccession(Q){once(Q,'yalcinAccession',m=>{
    if(m.yalcinCohort?.deputies!==14||m.yalcinCohort.party!=='IND')throw Error('Only Yalçın’s fourteen independent deputies may join.');
    // MGP/CGP has one persistent parliamentary identifier. Resolve its display
    // identity now, without forming a party or changing the CP merger route.
    root.AnatolianRules.refreshPartyNames(Q);transferAssembly(Q,'IND','CGP',14);
    m.yalcinCohort.party='CGP';m.yalcinCohort.joinedAs=Q.CGP_name;
  });}
  function depart(Q,reason){once(Q,'inonuDeparture',m=>{
    m.inonuMember=false;m.departureReason=reason;m.approvalAtResignation=number(Q.inonu_approval);Q.inonu_party='IND';
    resolveCpRoute(m);
    if(Q.inonu_advisor)Q.n_advisors=Math.max(0,number(Q.n_advisors)-1);Q.inonu_advisor=0;
  });}
  function withdraw(Q){const m=state(Q);Q.CHP_in_government=0;Q.I_in_government=1;for(const key of Object.keys(Q))if(/_minister_party$/.test(key)&&Q[key]==='CHP')Q[key]='I';m.novemberWithdrawal=Q.month===11;}
  function participation(Q,stay){once(Q,'participation',m=>{m.stayedInNovember=!!stay;if(stay){approval(Q,5);configured(Q,'novemberStay',C.novemberStay);}else withdraw(Q);});}
  function ordinarySplit(Q){formCp(Q,'split');}
  function mergeOrdinary(Q){once(Q,'ordinaryMerger',m=>{
    if(m.cpScheduled||m.inonuJoinedCp||m.inonuIndependentSenator)throw Error('A merger for this alternative CP has not been approved.');
    const cohort=m.ordinaryCohort,count=cohort.deputies;if(number(Q[cohort.party+'_seats'])<count)throw Error('Ordinary split seats are missing.');
    Q[cohort.party+'_seats']-=count;Q.CGP_seats=number(Q.CGP_seats)+count;cohort.party='CGP';Q.CGP_formed=1;
    if(Q.CP_formed){
      for(const row of Object.values(root.AnatolianSenate.ensure(Q).provinces)){row.CGP=number(row.CGP)+number(row.CP);row.CP=0;}
      for(const pool of Object.values(Q.province_pools))for(const values of Object.values(pool.preferences)){values.CGP=number(values.CGP)+number(values.CP);values.CP=0;}
      Q.CP_formed=0;m.cpMerged=true;Q.parties=Q.parties.filter(p=>p!=='CP');delete Q.province_aggregate_mirror;root.AnatolianProvinces.sync(Q);
    }
    Q.state_employees_chp-=4;Q.state_employees_CGP+=4;Q.petty_bourgeoisie_chp-=2;Q.petty_bourgeoisie_CGP+=2;root.AnatolianRules.refreshPartyNames(Q);
  });}
  function formCp(Q,phase){
    const m=state(Q),base=phase==='split';
    if(base){if(m.cpFormed)return;if(Q.CHP_party_leader!=='Ecevit'||m.congress==='defeat')throw Error('The right-wing split requires the new CHP leadership.');}
    else{
      if(m.cpArrivalResolved)return;
      if(m.joinedMelen||!m.cpScheduled||m.inonuMember)throw Error('İnönü’s CP decision requires refusal of Melen and his departure.');
      if(!m.cpFormed)formCp(Q,'split');
      if(m.cpRoute==='independent-senator'){m.cpArrivalResolved=true;m.inonuIndependentSenator=true;Q.inonu_party='IND';return;}
    }
    const withInonu=!base&&m.cpRoute==='inonu',deputies=withInonu?C.strongCpDeputies:C.smallCpDeputies,senators=withInonu?C.strongCpSenators:C.smallCpSenators,targetShare=withInonu?C.strongCpVoteShare:C.smallCpVoteShare;
    const backup=copy(Q);
    try{
      const P=root.AnatolianProvinces,S=root.AnatolianSenate;S.ensure(Q);P.ensure(Q);
      const cohort=m.ordinaryCohort,prior=number(cohort.deputies),needed=deputies-prior,priorSenators=number(cohort.senators),senatorsNeeded=senators-priorSenators;
      const senateBefore=S.totals(Q),seatKeys=[...new Set([...(Q.parties||[]),cohort.party,'CP'])],assemblyBefore=seatKeys.reduce((n,p)=>n+number(Q[p+'_seats']),0);
      if(needed<0||senatorsNeeded<0||number(Q.chp_seats)<needed||number(Q[cohort.party+'_seats'])<prior||number(senateBefore.chp)<senatorsNeeded||number(senateBefore[cohort.party])<priorSenators)throw Error('The recorded CHP/ordinary-split cohort cannot supply '+deputies+' deputies and '+senators+' senators.');
      if(!Q.CP_formed)Q.CP_relation=10;Q.CP_formed=1;if(withInonu)Q.inonu_party='CP';Q.CP_party_leader=Q.CP_party_leader||'Kemal Satır';Q.CP_name='CP';Q.CP_full_name='Republican Party';if(!Q.parties.includes('CP'))Q.parties.push('CP');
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
      m.cpFormed=true;m.strongCpFormed=withInonu;m.inonuJoinedCp=withInonu;m.cpTransfer={deputies,senators,priorDeputies:prior,priorSenators,targetShare,actualShare:P.pollingTotals(Q).fractions.CP,baseline:{assemblyChp:backup.chp_seats,assemblyChpBeforeOrdinarySplit:number(backup.chp_seats)+prior,senate:senateBefore,cpVoteShare:initial}};
      if(base){m.cpBaseTransfer=copy(m.cpTransfer);m.ordinaryCohort={deputies,senators,party:'CP'};m.done.ordinarySplit=true;Q.right_kemalist_split=1;Q.right_kemalists_resign=1;}
      else m.cpArrivalResolved=true;
      if(Q.satir_advisor){Q.satir_advisor=0;Q.n_advisors=Math.max(0,number(Q.n_advisors)-1);}
      if(withInonu)configured(Q,'strongCp',C.strongCp);root.AnatolianRules.refreshPartyNames(Q);root.AnatolianRules.refreshVotes(Q);root.AnatolianRules.refreshPolls(Q);
    }catch(error){for(const key of Object.keys(Q))delete Q[key];Object.assign(Q,backup);throw error;}
  }
  function erimLeadsCp(Q){once(Q,'erimLeadsCp',m=>{
    if(!m.cpFormed||m.cpRoute!=='independent-senator')throw Error('Erim leads only the CP formed without İnönü.');
    Q.CP_party_leader='Nihat Erim';root.AnatolianRules.refreshPartyNames(Q);
  });}
  function update(Q,visits){const m=migrate(Q,visits);if(Q.year===1972&&m.joinedMelen&&m.cabinetEstablished&&m.inonuMember&&Q.prime_minister==='Ferit Melen'&&!Q.CHP_in_government)depart(Q,'early-withdrawal');}
  function mark(Q,key){once(Q,key,()=>{});}
  root.AnatolianMemorandum={state,migrate,once,mark,pending,configured,due,participating,revisedEligible,originalLaw,submitErim,negotiateErim,erimPassed,erimFailed,yalcinChallenge,applyCongressTransfers,countCongress,speakerVote,speakerGraph,seatGraph,confidenceGraph,yalcinGraph,leadership,joinMelen,cabinet,pursueLaw,enactLaw,taluMotion,apAlternative,resolveAp,gurlerEligible,expelYalcin,yalcinAccession,depart,participation,ordinarySplit,mergeOrdinary,formCp,erimLeadsCp,update};
  if(typeof module!=='undefined')module.exports=root.AnatolianMemorandum;
})(globalThis);
