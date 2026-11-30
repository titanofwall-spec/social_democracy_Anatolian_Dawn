const fs=require('fs'),path=require('path'),assert=require('assert');
const rules=require('../out/html/rules.js');require('../out/html/cyprusgame/js/atilla-i.js');require('../out/html/cyprusgame/js/campaign.js');require('../out/html/cyprusgame/js/roadmap.js');
const lib=require('dendrynexus/lib/engine.js'),root=path.resolve(__dirname,'..'),c=rules.cyprusAtilla1,rm=rules.cyprusRoadmap,cp=rules.cyprusCampaign;
require('../out/html/data/province-data.js');const provinces=require('../out/html/provinces.js');
const noop=()=>{},node={remove:noop,style:{setProperty:noop},appendChild:noop, insertAdjacentElement:noop, insertBefore:noop,setAttribute:noop,addEventListener:noop,offsetWidth:600,classList:{add:noop,remove:noop,toggle:noop},querySelector:()=>node,querySelectorAll:()=>[],getAttribute:()=>'',innerHTML:'',textContent:''};
global.document={createElement:()=>({...node}),getElementById:()=>node,querySelector:()=>node,querySelectorAll:()=>[],addEventListener:noop,body:node};global.Image=function(){return {...node};};global.window={};global.d3=null;global.updateCyprusWidth=noop;global.localStorage={getItem:()=>null,setItem:noop};
const output=console.log,errors=[];console.log=(...args)=>{if(String(args[0]).startsWith('Error'))errors.push(args.join(' '));};
lib.convertJSONToGame(fs.readFileSync(path.join(root,'out/game.json'),'utf8'),(err,game)=>{
 if(err)throw err;let count=0;
 function test(label,run){errors.length=0;run();assert.deepEqual(errors,[],label);count++;output('PASS '+label);}
 function fresh(options={}){const e=new lib.DendryEngine(new lib.NullUserInterface(),game);window.dendryUI=global.dendryUI={dendryEngine:e};e.beginGame([1,2,3,4,5]);e.goToScene('root.start');e.goToScene('root.start_main');Object.assign(e.state.qualities,{year:1974,month:7,week:2,flavour_events:0,CHP_in_government:1,prime_minister_party:'CHP',army_land_strength:.8,army_naval_strength:.8,army_aerial_strength:.8,us_relation:80,west_relation:80,hashas_done:0},options);e.goToScene('kibrisdarbe');e.random.random=()=>1;return e;}
 function pick(e,id){const a=e.getCurrentChoices(),n=a.findIndex(x=>x.id===id);assert(n>=0,'Missing '+id+' at '+e.state.sceneId);assert(!a[n].unavailable,id+' unavailable');e.choose(n);}
 function next(e){const choices=e.getCurrentChoices();assert(choices.some(x=>!x.unavailable),'Dead end '+e.state.sceneId);e.choose(choices.findIndex(x=>!x.unavailable));}
 function prepare(e){for(let i=0;i<40&&e.state.sceneId!=='cyprus_atilla1_20';i++)next(e);assert.equal(e.state.sceneId,'cyprus_atilla1_20');}


 function near(a,b,label,tolerance=1e-7){assert(Math.abs(a-b)<tolerance,label+': '+a+' vs '+b);}
 const N=global.AnatolianNationalCoalition;
 const tick=(Q,months)=>{const t=Q.year*24+(Q.month-1)*2+(Q.week===2?1:0)+months*2;Q.year=Math.floor(t/24);Q.month=Math.floor(t%24/2)+1;Q.week=t%2+1;N.update(Q);};
 test('New campaign initializes the demographic model without altering starting preferences',()=>{const Q=fresh().state.qualities;assert(Q.national_coalition);assert.equal(N.reach(Q,'rural'),.195);const data=N.snapshot(Q);near(data.current,data.structural,'no prestige initially');near(data.consolidated+data.floating,data.structural,'support decomposition');for(const c of Q.classes)near(data.groups[c].consolidated+data.groups[c].floating,data.groups[c].support,'class decomposition '+c);output('Starting poll '+(100*data.current).toFixed(3)+'%; rural '+(100*data.groups.rural.support).toFixed(3)+'%');});
 test('Ordinary gains diminish smoothly near reach without imposing a clamp',()=>{assert(N.gainFactor(.44,.52)>N.gainFactor(.51,.52));assert(N.gain(.519,.03,.52)<.53);assert(N.gain(.53,.01,.52)>.53);const Q=fresh().state.qualities;const before=Q.rural_chp;Q.rural_chp+=10;provinces.sync(Q);assert(Q.rural_chp>before&&Q.rural_chp<before+4);const workers=Q.workers_chp;Q.workers_chp-=5;provinces.sync(Q);assert(Q.workers_chp<workers-2);});
 test('Rural declarations are hierarchical and cannot be stacked repeatedly',()=>{const Q=fresh().state.qualities;N.ruralRally(Q,'mild');assert.equal(N.reach(Q,'rural'),.215);N.ruralRally(Q,'moderate');assert.equal(N.reach(Q,'rural'),.225);N.ruralRally(Q,'strong');assert.equal(N.reach(Q,'rural'),.24);N.ruralRally(Q,'mild');assert.equal(N.reach(Q,'rural'),.24);});
 test('Staged land reform queues implementation without premature political rewards',()=>{const e=fresh(),Q=e.state.qualities;Object.assign(Q,{CHP_in_government:0,budget:100,land_reform:3,landreform_done:0,koykent_progress:0,spreadd:0,yatirimm:0});const before=N.reach(Q,'rural');e.goToScene('agricultural_policy.landreform');assert.equal(Q.landreform_done,0);assert.equal(Q.land_distribution_pending_stage,1);assert.equal(Q.budget,99);assert.equal(Q.agricultural_policy_timer,1.5);assert.equal(Q.national_coalition.projects.length,0);assert.equal(N.reach(Q,'rural'),before);});
 test('Largest-party breakthrough changes reach once and preserves the election archive',()=>{const Q=fresh().state.qualities;Q.year=1973;const before=N.reach(Q,'workers'),support=Q.workers_chp,snap={kind:'general',key:'general:1973:10:2',year:1973,votes:{chp:33,AP:30}};N.election(Q,snap);assert(N.reach(Q,'workers')>before);assert.equal(Q.workers_chp,support);assert(Q.national_coalition.electionBoost);assert.equal(Q.national_coalition.credibility,2);N.election(Q,snap);assert.equal(Q.national_coalition.credibility,2);});
 test('Cyprus reward is exact temporary polling, not permanent demographic support',()=>{const Q=fresh().state.qualities;const raw=JSON.stringify(Q.province_pools),before=provinces.compute(Q,true).fractions.chp;N.addTemporary(Q,'Cyprus Prestige',5);near(provinces.compute(Q,true).fractions.chp,before+.05,'prestige polling');assert.equal(JSON.stringify(Q.province_pools),raw);assert.equal(N.temporaryPoints(Q),5);const m=N.snapshot(Q);near(m.current,m.consolidated+m.floating+m.temporary,'all support components');tick(Q,12);assert(N.temporaryPoints(Q)<5&&N.temporaryPoints(Q)>0);});
 test('Conscious Kurdish preferences receive neither reach filtering nor prestige redistribution',()=>{const Q=fresh().state.qualities;Q.kurdish_issue_consciousness=1;const before=provinces.compute(Q,true).classShares.kurds_chp;N.addTemporary(Q,'Cyprus Prestige',5);near(provinces.compute(Q,true).classShares.kurds_chp,before,'political Kurdish override');Q.kurds_chp+=50;provinces.sync(Q);near(provinces.compute(Q,true).classShares.kurds_chp,before,'ordinary Kurdish support not double counted');});
 test('Successful government consolidates voters and retains some decaying prestige',()=>{const Q=fresh().state.qualities;Object.assign(Q,{CHP_in_government:1,coalition_dissent:0,party_dissent:0,economy_health:2,inflation:10,unemployed:4,economic_growth:6,state_force_percent:80,police_strength:1000000,police_militancy:1});N.election(Q,{kind:'general',key:'win',year:1973,votes:{chp:33,AP:30}});N.addTemporary(Q,'Cyprus Prestige',5);const before=N.snapshot(Q);tick(Q,12);const after=N.snapshot(Q);assert(after.structural>before.structural);assert(after.consolidated>before.consolidated);assert.equal(Q.national_coalition.credibility,3);});
 test('Post-1977 decline is conditional, primarily floating, and leaves structural reach intact',()=>{const good=fresh().state.qualities;Object.assign(good,{year:1977,month:6,week:1,CHP_in_government:1,coalition_dissent:0,party_dissent:0,economy_health:3,inflation:10,unemployed:4,economic_growth:6,state_force_percent:80,police_strength:1000000,police_militancy:1});good.national_coalition.lastTick=1977*24+10;const bad=JSON.parse(JSON.stringify(good));Object.assign(bad,{economy_health:-6,inflation:70,coalition_dissent:80,state_force_percent:20,police_strength:1,police_militancy:.001});const start=provinces.compute(good,true).fractions.chp,reach=N.reach(bad,'rural'),core=bad.national_coalition.groups.rural.consolidated;tick(good,12);tick(bad,12);assert(provinces.compute(good,true).fractions.chp>=start-.002);assert(provinces.compute(bad,true).fractions.chp<start);assert.equal(N.reach(bad,'rural'),reach);near(bad.national_coalition.groups.rural.consolidated,core,'floating lost first');});
 test('Tactical voting transfers real TIP ballots once and never changes polling preferences',()=>{const Q=fresh().state.qualities;Object.assign(Q,{TIP_banned:0,TIP_relation:60,disk_endorsement:1});const before=JSON.stringify(Q.province_pools),poll=provinces.compute(Q,true),election=provinces.compute(Q,false);assert(election.transfer>0);assert(election.transfer/election.totalVotes<=.01501);near((election.votes.chp-poll.votes.chp)/poll.totalVotes,election.transfer/election.totalVotes,'one tactical transfer',.000001);assert.equal(JSON.stringify(Q.province_pools),before);assert.equal(Object.values(election.seats).reduce((a,b)=>a+b),450);});
 test('Render and repeated visits never decay prestige or mature reforms; save roundtrips preserve state',()=>{const Q=fresh().state.qualities;N.addTemporary(Q,'Cyprus Prestige',3);N.reform(Q,'land',1);provinces.compute(Q,true);const before=JSON.stringify(Q.national_coalition);N.html(Q);N.html(Q);assert.equal(JSON.stringify(Q.national_coalition),before);const restored=JSON.parse(JSON.stringify(Q));provinces.ensure(restored);assert.equal(JSON.stringify(restored.national_coalition),before);});
 test('Funding party organization and adopting social reforms create delayed reach hooks',()=>{const e=fresh(),Q=e.state.qualities;Q.resources=10;e.goToScene('party_organizations.workers');assert(Q.national_coalition.organization>0);assert(Q.national_coalition.projects.some(p=>p.id.includes('organization-workers')));e.goToScene('labor_affairs.kit');assert(Q.national_coalition.projects.some(p=>p.id==='policy-labor-kit-workers'));});
 test('A real half-month turn decays prestige exactly once and revisiting status does nothing',()=>{const e=fresh(),Q=e.state.qualities;Object.assign(Q,{cyprus_mode:0,month_actions:1});Q.national_coalition.lastTick=Q.year*24+(Q.month-1)*2+(Q.week===2?1:0);N.addTemporary(Q,'Cyprus Prestige',5);e.goToScene('post_event');const points=N.temporaryPoints(Q);assert(points<5&&points>4.8);e.goToScene('status.national_coalition');e.goToScene('status.national_coalition');near(N.temporaryPoints(Q),points,'render does not decay');});
 test('A pre-update save preserves votes and archives while recognizing completed rural reforms',()=>{const Q=fresh().state.qualities;Q.landreform_done=3;Q.koykent_progress=5;delete Q.national_coalition;const before=provinces.compute(Q,true).fractions.chp;assert(N.reach(Q,'rural')>.27);assert.equal(N.temporaryPoints(Q),0);const history=JSON.stringify(Q.province_election_history);provinces.ensure(Q);near(provinces.compute(Q,true).fractions.chp,before,'old-save support');assert.equal(JSON.stringify(Q.province_election_history),history);});
 test('Stacked ordinary popularity cannot replicate unconstrained 1973 growth',()=>{const Q=fresh().state.qualities;Object.assign(Q,{year:1973,month:9,week:1});for(let i=0;i<30;i++){for(const c of Q.classes)Q[c+'_chp']+=3;provinces.sync(Q);}const poll=provinces.compute(Q,true).fractions.chp;assert(poll<.45);output('Stress test: 30 rounds of +3 to every demographic yields '+(100*poll).toFixed(2)+'% without political breakthroughs.');});
 test('National reach is derived from population-weighted demographics and the separate political Kurdish pool',()=>{const Q=fresh().state.qualities,m=N.snapshot(Q),C=Q.kurdish_issue_consciousness,Y=Q.kurdish_issue_radicalism;let expected=0;for(const c of Q.classes)expected+=Q[c]/100*(c==='kurds'?1-C:1)*N.reach(Q,c);expected+=Q.kurds/100*C*(1-Y)*rules.consciousShares(Q).chp/100;near(m.reach,expected,'population-weighted reach');});
 test('Remaining Cyprus policy and campaign rewards are temporary and cannot be repeated',()=>{const e=fresh(),Q=e.state.qualities;Q.cyprus_problem=3;Q.resources=20;const pools=JSON.stringify(Q.province_pools);e.goToScene('foreign_policy.americanbase');assert.equal(JSON.stringify(Q.province_pools),pools);const points=N.temporaryPoints(Q);assert(points>0);e.goToScene('foreign_policy.americanbase');near(N.temporaryPoints(Q),points,'one-time bases prestige');e.goToScene('campaigning_ecevit.petty_bourgeoisie');assert(Q.national_coalition.hooks['cyprus-prestige-petty-campaign']);});
 test('DISK endorsement is a named 1.5-point tactical transfer, not permanent support',()=>{const e=fresh(),Q=e.state.qualities;const before=JSON.stringify(Q.province_pools);e.goToScene('disk_endorsement1.endorse');assert(N.endorsed(Q));const poll=provinces.compute(Q,true),result=provinces.compute(Q,false),m=N.snapshot(Q);assert(result.transfer>0);assert(result.transfer/result.totalVotes<=.01501);assert.equal(JSON.stringify(Q.province_pools),before);output('DISK actual election-day transfer '+(100*m.tactical).toFixed(3)+'%');assert(N.overlayHtml(Q).includes('DİSK endorsement'));Q.disk_endorsement='false';rules.ensureKurdishIssue(Q);assert(!N.endorsed(Q));});
 test('Legacy Cyprus status rewards enter prestige once and never duplicate a paid ending',()=>{for(const paid of [false,true]){const e=fresh(),Q=e.state.qualities;Object.assign(Q,{cyprus_problem:3,cyprus_last_status:0,cyprus_poll_reward_paid:paid?1:0,cyprus_later_poll_reward_paid:0,cyprus_mode:0,month_actions:1});e.goToScene('post_event');if(paid){near(N.temporaryPoints(Q),0,'no duplicated ending award');}else{assert(Q.national_coalition.hooks['cyprus-prestige-legacy-status-3']);const first=N.temporaryPoints(Q);assert(first>0);Q.month_actions=1;e.goToScene('post_event');assert(N.temporaryPoints(Q)<=first);}assert.equal(Q.cyprus_divided_timer,0);}});
 test('1973 winning bonus accrues each half-month, finishes at locals, survives reload and cannot repeat',()=>{
 let Q=fresh().state.qualities;Object.assign(Q,{year:1973,month:10,week:2,CHP_in_government:0});
 Q.national_coalition.lastTick=1973*24+19;
 const poll=()=>provinces.pollingTotals(Q,false).fractions.chp,before=poll();
 N.election(Q,{kind:'general',year:1973,key:'general:1973:10:2',votes:{chp:33,AP:30}});
 near(poll(),before,'no instant bonus');
 // Avoid cabinet-formation penalties so this isolates the predetermined award.
 Q.national_coalition.formation=null;
 let awarded=0;for(let i=1;i<=4;i++){
  const t=1973*24+19+i;Q.year=1973;Q.month=Math.floor((t%24)/2)+1;Q.week=t%2+1;
  const prior=poll();N.update(Q);const gain=poll()-prior;near(gain,.01,'gradual bonus',.00001);awarded+=gain;
  const once=JSON.stringify(Q);N.update(Q);assert.equal(JSON.stringify(Q),once);
  Q=JSON.parse(JSON.stringify(Q));
 }
 assert(Q.national_coalition.hooks['1973-permanent-support']);
 assert(!Q.national_coalition.electionBoost);N.permanentBreakthrough(Q);
 near(awarded,.04,'single total',.00001);
 });
 test('Losing the 1973 election does not schedule its first-place bonus',()=>{
 const Q=fresh().state.qualities;
 N.election(Q,{kind:'general',year:1973,key:'loss',votes:{chp:30,AP:33}});
 assert(!Q.national_coalition.electionBoost);
 });
 test('Successful government grows across the 1973–1977 interval instead of suffering an automatic collapse',()=>{const Q=fresh().state.qualities;Object.assign(Q,{year:1973,month:10,week:2,CHP_in_government:1,in_CHP_majority:1,dissent:.05,economy_health:3,inflation:10,unemployed:4,economic_growth:6,police_strength:1000000,police_militancy:1});Q.national_coalition.lastTick=Q.year*24+(Q.month-1)*2+1;N.permanentBreakthrough(Q);const before=N.snapshot(Q).structural;for(let i=0;i<44;i++)tick(Q,1);assert(N.snapshot(Q).structural>before);});
 test('Cyprus prestige retains a small remainder in 1981 and Socialist Left ends all tactical transfers',()=>{const Q=fresh().state.qualities;Object.assign(Q,{CHP_in_government:0,year:1974,month:7,week:2});Q.national_coalition.lastTick=Q.year*24+(Q.month-1)*2+1;N.addTemporary(Q,'Cyprus Prestige',5);tick(Q,83);assert(N.temporaryPoints(Q)>.1&&N.temporaryPoints(Q)<1);Object.assign(Q,{socialist_left_formed:1,disk_endorsement:1,TIP_banned:0,TIP_relation:90});const votes={chp:30,TIP:5,AP:40};assert.equal(N.tactical(Q,votes),0);assert.equal(N.endorsementFactor(Q,[]),null);});
 test('Non-CHP government news has no policy effects',()=>{const Q=fresh().state.qualities;Object.assign(Q,{CHP_in_government:0,army_in_government:0,AP_in_government:1,CGP_in_government:1,resources:5,budget:5});const first=[Q.industry_modifier,Q.agriculture_modifier,Q.growth_modifier,Q.unemployment_modifier];N.governmentTurn(Q);assert(Q.national_coalition.news.includes('government'));assert.deepEqual([Q.industry_modifier,Q.agriculture_modifier,Q.growth_modifier,Q.unemployment_modifier],first);const once=JSON.stringify(Q);N.governmentTurn(Q);assert.equal(JSON.stringify(Q),once);assert.equal(Q.resources,5);assert.equal(Q.budget,5);});
 test('Four organization actions convert a modest fraction of existing floating voters into core support',()=>{for(const id of ['party_organizations.women','party_organizations.youth','intrapartyinfluence.q0','intrapartyinfluence.q1']){const e=fresh(),Q=e.state.qualities;Q.resources=10;const before=N.snapshot(Q);e.goToScene(id);const after=N.snapshot(Q);assert(after.consolidated>before.consolidated,id);assert.equal(Q.resources,9);for(const c of Q.classes)assert(Q.national_coalition.groups[c].consolidated<=Q[c+'_chp']/100+.000001);if(id.startsWith('intraparty'))near(after.structural,before.structural,'consolidation is a transfer, not new support');}});
 test('Player presentation hides attachment numbers, tactical totals and internal project IDs, including older logs',()=>{const Q=fresh().state.qualities;N.queueReach(Q,'policy-sectarian_office-alevis','alevis',.01);N.permanentBreakthrough(Q);Q.disk_endorsement=1;const html=N.overlayHtml(Q);for(const text of ['Consolidated Support','Floating Support','Expected Tactical Left Support','Ordinary gains retain','Implementation started:','sectarian_office','four national percentage points','1.5%'])assert(!html.includes(text),text);assert(html.includes('DİSK endorsement'));assert(html.includes('The 1973 election expands durable CHP support.'));});
 test('DISK tactical support affects actual elections, never polls or their seat projection',()=>{const Q=fresh().state.qualities;Object.assign(Q,{TIP_banned:0,TIP_relation:0,disk_endorsement:0});const base=provinces.compute(Q,true);Q.disk_endorsement=1;const endorsed=provinces.compute(Q,true),election=provinces.compute(Q,false);near(endorsed.fractions.chp,base.fractions.chp,'poll excludes endorsement');assert.deepEqual(endorsed.seats,base.seats);assert(election.transfer>0);});
 test('Consolidated supporters resist ordinary losses much more strongly but are not immune',()=>{const firm=fresh().state.qualities;provinces.sync(firm);for(const c of firm.classes)firm.national_coalition.groups[c].consolidated=firm[c+'_chp']/100;const loose=JSON.parse(JSON.stringify(firm));for(const c of loose.classes)loose.national_coalition.groups[c].consolidated=0;const before=firm.workers_chp;firm.workers_chp-=10;loose.workers_chp-=10;provinces.sync(firm);provinces.sync(loose);assert(firm.workers_chp<before);assert(before-firm.workers_chp<(before-loose.workers_chp)*.3);});
 test('Regional growth stays within prior deconcentration bounds at 42 and 55 percent',()=>{
 const Q=fresh().state.qualities;Q.CHP_in_government=0;Q.disk_endorsement=0;for(const c of Q.classes)Q.national_coalition.groups[c].reach=.99;
 for(const target of [.42,.55]){let snap=provinces.compute(Q,true);while(snap.fractions.chp<target-.00005){const step=Math.min(.1,(target-snap.fractions.chp)*100/2);for(const c of Q.classes)Q[c+'_chp']+=step;provinces.sync(Q);snap=provinces.compute(Q,true);}const wins=snap.provinces.filter(p=>p.winner==='chp').length;assert(wins<=(target===.42?42:43),'prior deconcentration upper bound');assert(wins>=35,'growth remains regionally meaningful');near(Object.values(snap.fractions).reduce((a,b)=>a+b,0),1,'vote conservation');assert.equal(Object.values(snap.seats).reduce((a,b)=>a+b,0),450);output('At '+(snap.fractions.chp*100).toFixed(1)+'% CHP leads '+wins+' provinces.');}
 });
 test('Koykent rally never raises AP or changes non-rural voters, including repeated rallies',()=>{
 const Q=fresh().state.qualities;Q.land_reform=3;provinces.sync(Q);
 for(let i=0;i<5;i++){
  Q.koykent_rally_timer=0;const before=provinces.pollingTotals(Q).fractions;
  const cells=JSON.parse(JSON.stringify(Q.province_pools));
  assert(N.koykentRally(Q));const after=provinces.pollingTotals(Q).fractions;
  assert(after.AP<=before.AP+1e-7,'AP jumped by '+100*(after.AP-before.AP));
  assert(after.chp>before.chp);
  for(const [id,cell]of Object.entries(cells)){
   for(const c of Q.classes)if(c!=='rural')assert.deepEqual(Q.province_pools[id].preferences[c],cell.preferences[c]);
   assert(Q.province_pools[id].preferences.rural.AP<=cell.preferences.rural.AP+1e-10);
  }
 }
 });
 test('Koykent rallies apply credibility to their authored gain and wait six months',()=>{for(const [gap,expected]of [[.12,.015],[.05,.01],[0,.005]]){const e=fresh(),Q=e.state.qualities;Q.land_reform=3;Q.koykent_rally_timer=0;provinces.sync(Q);Q.national_coalition.groups.rural.reach=Q.rural_chp/100+gap;const before=provinces.compute(Q,true).fractions.chp;e.goToScene('rally.koykent_rally');near(provinces.compute(Q,true).fractions.chp-before,expected*.5,'credibility-reduced national rally gain',.000001);assert.equal(Q.koykent_rally_timer,6);assert(Q.national_coalition.groups.rural.reach>=Math.min(.75,Q.rural_chp/100+.02)-1e-8);const rallyReach=Q.national_coalition.groups.rural.reach;const after=JSON.stringify(Q.province_pools);assert(!N.koykentRally(Q));assert.equal(Q.national_coalition.groups.rural.reach,rallyReach);assert.equal(JSON.stringify(Q.province_pools),after);assert(Q.timers.includes('koykent_rally'));e.goToScene('rally.main_rally');assert.equal(e.getCurrentChoices().find(x=>x.id==='rally.koykent_rally').canChoose,false);Q.koykent_rally_timer=0;e.goToScene('rally.main_rally');assert.equal(e.getCurrentChoices().find(x=>x.id==='rally.koykent_rally').canChoose,true);}});

 test('Electoral reductions apply once at all tiers while authored campaign values remain intact',()=>{
  for(let tier=0;tier<4;tier++){
   const e=fresh(),Q=e.state.qualities;Q.national_coalition.credibility=tier;Q.dissent=0;
   provinces.sync(Q);const control=JSON.parse(JSON.stringify(Q)),action=game.scenes['media.campaign'].onArrival;
   const authored=action.map(fn=>fn.toString()).join('');
   e._runActions(action);
   for(const c of ['workers','petty_bourgeoisie','state_employees'])control[c+'_chp']+=2*(1-N.config.electoralReduction[tier]);
   provinces.sync(control);
   for(const c of ['workers','petty_bourgeoisie','state_employees'])near(Q[c+'_chp'],control[c+'_chp'],'tier '+tier+' '+c);
   assert.equal(action.map(fn=>fn.toString()).join(''),authored);
   assert.equal(N.electoralMultiplier(Q),1,'context cleared after action');
  }
 });
 test('Government policy rewards and campaign losses are excluded from the electoral reduction',()=>{
  const e=fresh(),Q=e.state.qualities;Q.national_coalition.credibility=0;Q.dissent=0;provinces.sync(Q);
  const control=JSON.parse(JSON.stringify(Q));
  e._runActions(game.scenes['campaigning_ecevit.kurds'].onArrival);
  control.state_employees_chp-=1;provinces.sync(control);
  near(Q.state_employees_chp,control.state_employees_chp,'campaign loss remains intact');
  const before=Q.workers_chp;assert(AnatolianCardActions.applyGovernmentPolicy(Q,'education_science.curriculum'));
  near(Q.workers_chp-before,3,'authored government reward');
  assert.equal(N.electoralMultiplier(Q),1);
 });
 test('Challenger requires a projection above 30 percent and rural or organization actions cannot unlock it',()=>{
  const Q=fresh().state.qualities;N.ruralRally(Q,'strong');N.developOrganization(Q,'threshold-test');
  assert.equal(Q.national_coalition.credibility,0);
  N.projectedResult(Q,.30);assert.equal(Q.national_coalition.credibility,0);
  N.projectedResult(Q,.300001);assert.equal(Q.national_coalition.credibility,1);
  Q.national_coalition.credibility=0;
  for(const cell of Object.values(Q.province_pools))for(const c of Q.classes)N.setShare(cell.preferences[c],.32);
  delete Q.province_aggregate_mirror;provinces.sync(Q);rules.refreshPolls(Q);
  assert(Q.chp_poll_votes>30);assert.equal(Q.national_coalition.credibility,1);
 });
 test('Every active tier adds two consolidated percentage points without adding votes or repeated rewards',()=>{
  const Q=fresh().state.qualities;const before=JSON.stringify(Q.province_pools);
  for(const c of Q.classes)Q.national_coalition.groups[c].consolidated=0;
  for(let tier=0;tier<4;tier++){
   Q.national_coalition.credibility=tier;
   for(const c of Q.classes)near(N.consolidatedCore(Q,c),.02*(tier+1),'tier core '+c);
   N.html(Q);N.html(Q);assert.equal(JSON.stringify(Q.province_pools),before);
  }
  Q.national_coalition.credibility=0;
  for(const c of Q.classes)near(N.consolidatedCore(Q,c),.02,'downgrade core '+c);
  assert.equal(N.tierNames[0],'Discredited with 27 May');
 });

 test('A later general-election win restores governing credibility after a downgrade',()=>{
  const Q=fresh().state.qualities;
  N.election(Q,{kind:'general',key:'first-win',year:1973,votes:{chp:33,AP:30}});
  Q.national_coalition.credibility=1;
  N.election(Q,{kind:'general',key:'second-win',year:1977,votes:{chp:40,AP:35}});
  assert.equal(Q.national_coalition.credibility,2);
 });
 output('PASS '+count+' National Coalition scenarios.');
});

