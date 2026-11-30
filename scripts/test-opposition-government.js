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
 const N=global.AnatolianNationalCoalition, A=global.AnatolianCardActions;
 const tick=(Q,months)=>{const t=Q.year*24+(Q.month-1)*2+(Q.week===2?1:0)+months*2;Q.year=Math.floor(t/24);Q.month=Math.floor(t%24/2)+1;Q.week=t%2+1;N.update(Q);};

 const copy=x=>JSON.parse(JSON.stringify(x));
 function opposition(party='AP',extra={}){const e=fresh(),Q=e.state.qualities;rules.resetCabinet(Q);Object.assign(Q,{army_in_government:0,CHP_in_government:0,prime_minister_party:party,budget:10,resources:10,poppy_harvestation:1,imf_agreement:0},extra);Q[party+'_in_government']=1;for(const m of ['industrial','education','economic','agriculture'])Q[m+'_minister_party']=party;Object.assign(Q,extra);return e;}
 function advance(Q,periods=6){const t=Q.year*24+(Q.month-1)*2+Q.week-1+periods;Q.year=Math.floor(t/24);Q.month=Math.floor((t%24)/2)+1;Q.week=t%2+1;}
 test('Shared player actions preserve their original effects, prices and rewards',()=>{
 const expected=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/government-policy-effects.json'),'utf8'));
 for(const p of expected){const Q=opposition().state.qualities;Q.CHP_in_government=1;Q.forex_pressure=50;const before=copy(Q);assert(A.applyGovernmentPolicy(Q,p.id));for(const [k,v]of Object.entries(p.effects))near(Q[k]-(before[k]||0),v,p.id+' '+k);for(const [k,v]of Object.entries(p.sets))assert.equal(Q[k],v);for(const [c,v]of Object.entries(p.support))near(Q[c+'_chp']-before[c+'_chp'],v,p.id+' reward '+c);}
 });
 test('Non-CHP cabinets cannot execute player policies or collect their rewards',()=>{
 for(const party of ['AP','MSP','DP','CGP']){
  const Q=opposition(party).state.qualities;N.governmentTurn(Q);
  const before=JSON.stringify(Q);
  for(const p of A.governmentPolicies)assert.equal(A.applyGovernmentPolicy(Q,p.id,party),false);
  for(let i=0;i<24;i++)N.governmentTurn(Q);
  assert.equal(JSON.stringify(Q),before);
  assert(!Q.national_coalition.governmentPolicies);
 }
 });
 test('Ministry passives preserve workbook timing, survive saves and stop with CHP ownership',()=>{
 const P=require('../economy/ministry-passives.js');
 const Q={year:1972,month:1,week:1,economic_minister_party:'AP',economic_minister:'Coalition nominee'},model={};
 P.observe(Q,model);
 const profile=P.profiles.parties.Ekonomi.AP;
 near(P.effects(model,1).a,profile.a[0]/12,'first month ramp');
 near(P.effects(model,24).xi,0,'export delay');
 near(P.effects(model,25).xi,profile.xi[0]/24,'export ramp');
 near(P.effects(model,48).xi,profile.xi[0],'full export effect');
 assert.deepEqual(P.effects(copy(model),25),P.effects(model,25));
 Q.year=1974;Q.economic_minister_party='MSP';P.observe(Q,model);
 near(P.effects(model,25).a,P.profiles.parties.Ekonomi.MSP.a[0]/12,'replacement ramp');
 Q.economic_minister_party='CHP';P.observe(Q,model);
 assert(Object.values(P.effects(model,25)).every(x=>x===0));
 });
 test('Monthly ministry effects reach the economy once and leave player policy fields intact',()=>{
 const M=require('../out/html/macro-economy.js'),B=require('../economy/baseline.js');
 const Q={started:1,year:1972,month:1,week:1,economic_minister_party:'AP',finance_minister_party:'AP'};
 M.step(Q);
 const row=Q.macro_model.history.at(-1),effect=row.ministryPassiveEffects;
 assert(effect.a>0&&effect.f>0&&effect.loan>0);
 near(row.savingsRate,B.settings.investmentRate+effect.a,'investment input');
 near(row.fiscalContribution,effect.f,'fiscal input');
 near(row.lendingSpread,B.settings.lendingSpread+effect.spread,'spread input');
 const saved=JSON.stringify(Q);M.step(Q);assert.equal(JSON.stringify(Q),saved);
 assert.equal(Q.macro_savings_rate,undefined);assert.equal(Q.macro_fiscal_impulse,undefined);
 });
 test('Rubicon appointments use quarter months and saved profiles refresh without restarting ramps',()=>{
 const P=require('../economy/ministry-passives.js');
 for(let week=1;week<=4;week++){
  const Q={year:1972,month:5,week:week<=2?1:2,rubicon_mode:1,rubicon_week:week,economic_minister_party:'AP'},model={};
  P.observe(Q,model);
  near(model.ministryPassives.offices.economic.start,4+(week-1)/4,'appointment date');
  near(P.effects(model,5).a,P.profiles.parties.Ekonomi.AP.a[0]*(1-(week-1)/4)/12,'partial month');
  const saved=copy(model),start=saved.ministryPassives.offices.economic.start;
  saved.ministryPassives.version=1;
  delete saved.ministryPassives.offices.economic.source;
  saved.ministryPassives.offices.economic.profile={a:[999,0,12]};
  P.observe(Q,saved);
  assert.equal(saved.ministryPassives.offices.economic.start,start);
  assert.equal(saved.ministryPassives.version,2);
  assert(!('profile' in saved.ministryPassives.offices.economic));
  assert.deepEqual(P.effects(saved,5),P.effects(model,5));
 }
 });
 test('Every workbook coefficient reaches its intended equation with its original units',()=>{
 const P=require('../economy/ministry-passives.js'),E=require('../economy/equations.js');
 const run=(passive={},inputs={})=>E.calculateMonth({month:0,history:E.createInitialHistory(),inputs:P.apply({savingsRate:E.defaults.investmentRate,lendingSpread:E.defaults.lendingSpread,...inputs},passive)});
 const base=run();
 assert(run({a:1}).desiredInvestment>base.desiredInvestment);
 assert(run({f:1}).desiredConsumption>base.desiredConsumption);
 assert(run({f:1}).centralBankFinancing>base.centralBankFinancing);
 near(run({gG:1}).desiredGovernment,base.desiredGovernment*1.01,'government target percent');
 near(run({loan:1}).longDemand,base.longDemand+1,'million USD monthly loan reference');
 near(run({xi:.001}).exportCapacityShare,base.exportCapacityShare+.001,'monthly export capacity');
 assert(run({money:1}).moneySupply>base.moneySupply);
 assert(run({credit:1}).nominalCredit>base.nominalCredit);
 assert(run({spread:-.1}).lendingRate<base.lendingRate);
 assert(run({omegaN:-.5},{reserveFloor:800}).allocation.finalBudget<run({},{reserveFloor:800}).allocation.finalBudget);
 assert(run({consflex:-.1}).importDemand.cells.C.quantities.CF<base.importDemand.cells.C.quantities.CF);
 assert(run({invflex:.1}).importDemand.cells.I.quantities.K>base.importDemand.cells.I.quantities.K);
 near(run({E:.01,Eedu:.02}).investmentEfficiency,base.investmentEfficiency+.03,'combined efficiency ratios');
 near(run({ag:1}).agriculturalProduction,base.agriculturalProduction*Math.exp(1/1200),'agricultural annual percentage points');
 near(run({agprice:1}).nominalAgriculturalPrice,base.nominalAgriculturalPrice*Math.exp(1/1200),'agricultural annual price points');
 near(run({j:.001}).unemployment,base.unemployment-.001,'monthly unemployment points');
 const substituted=run({subst:.1});
 for(const sector of ['C','I','G','EX']){
  assert(substituted.importDemand.cells[sector].quantities.IF<base.importDemand.cells[sector].quantities.IF);
  near(substituted.importDemand.cells[sector].quantities.IZ,base.importDemand.cells[sector].quantities.IZ,'compulsory imports');
 }
 assert.throws(()=>P.apply({}, {kappa:1}),/kappa/);
 });
 test('Party aliases and named technocrats select the workbook profiles for their offices',()=>{
 const P=require('../economy/ministry-passives.js');
 const labels={economic:'Ekonomi',finance:'Maliye',industrial:'Sanayi',agriculture:'Tarım',labor:'Çalışma',foreign:'Dışişleri',education:'Millî Eğitim',defense:'Millî Savunma',interior:'İçişleri',justice:'Adalet'};
 for(const [office,label]of Object.entries(labels))for(const party of ['AP','MHP','MSP','DP','CGP','MGP','GP']){
  const Q={year:1972,month:1,week:1,[office+'_minister_party']:party},model={};P.observe(Q,model);
  const profile=P.profiles.parties[label][['MGP','GP'].includes(party)?'CGP':party];
  for(const [key,[value]]of Object.entries(profile))near(P.effects(model,120)[key],value,office+' '+party+' '+key);
 }
 const Q={year:1972,month:1,week:1,education_minister_party:'I',education_minister:'Erim Millî Eğitim Bakanı'},model={};P.observe(Q,model);
 near(P.effects(model,84).Eedu,P.profiles.ministers['Erim Millî Eğitim Bakanı'].Eedu[0],'named minister');
 Q.education_minister_party='CHP';P.observe(Q,model);assert(Object.values(P.effects(model,84)).every(x=>x===0));
 });
 test('Real cabinet formation and normal game turns activate and remove passive effects',()=>{
 const C=require('../out/html/coalitions.js');
 const e=fresh({year:1976,month:3,week:1}),Q=e.state.qualities;
 Q.cyprus_mode=0;Q.rubicon_mode=0;
 C.majority(Q,'AP');
 const before=Q.macro_model.lastMonth;
 for(let i=0;i<2;i++){Q.month_actions=1;e.goToScene('post_event');}
 assert(Q.macro_model.lastMonth>before);
 let row=Q.macro_model.history.at(-1);
 assert(row.ministryPassiveEffects.a>0&&row.ministryPassiveEffects.loan>0);
 assert.equal(Q.external_reserves,row.reserves/1000);
 const saved=JSON.stringify(Q.macro_model);
 e._runActions(game.scenes.status.onArrival);
 assert.equal(JSON.stringify(Q.macro_model),saved,'render must not advance appointments or the economy');
 C.majority(Q,'CHP');
 for(let i=0;i<2;i++){Q.month_actions=1;e.goToScene('post_event');}
 row=Q.macro_model.history.at(-1);
 assert(Object.values(row.ministryPassiveEffects).every(value=>value===0));
 });
 test('Erim and Melen appoint their named ministers with technocrat fallbacks',()=>{
 const P=require('../economy/ministry-passives.js');
 for(const [pm,prefix]of [['Nihat Erim','Erim'],['Ferit Melen','Melen']]){
  const Q={year:1972,month:1,week:1};P.assignCabinet(Q,pm);const model={};P.observe(Q,model);
  assert.equal(Q.finance_minister,prefix+"'s Finance Minister");
  assert.equal(Q.education_minister,prefix+"'s National Education Minister");
  assert.equal(model.ministryPassives.offices.finance.source[1],prefix+' Maliye Bakanı');
  assert.equal(model.ministryPassives.offices.education.source[1],prefix+' Millî Eğitim Bakanı');
  for(const office of ['foreign','interior','justice','labor','defense','economic','agriculture','industrial']){
   assert.equal(Q[office+'_minister_party'],'I');assert(Q[office+'_minister'].startsWith('Technocrat Minister of '));
   assert(model.ministryPassives.offices[office].source[1].startsWith('Teknokrat '));
  }
  assert.equal(Object.keys(model.ministryPassives.offices).length,11);
 }
 });
 test('Talu receives the supplied party allocations through the actual government event',()=>{
 const e=fresh(),Q=e.state.qualities;
 e._runActions(game.scenes['naimtalu.vote'].onArrival);
 assert.equal(Q.prime_minister,'Naim Talu');assert.equal(Q.prime_minister_party,'I');
 for(const office of ['foreign','interior','justice'])assert.equal(Q[office+'_minister_party'],'I');
 for(const office of ['labor','economic','finance','agriculture','education','industrial','trade'])assert.equal(Q[office+'_minister_party'],'AP');
 assert.equal(Q.defense_minister_party,'CGP');
 const P=require('../economy/ministry-passives.js'),model={};P.observe(Q,model);
 assert.deepEqual(model.ministryPassives.offices.finance.source,['parties','Maliye','AP']);
 assert.deepEqual(model.ministryPassives.offices.defense.source,['parties','Millî Savunma','CGP']);
 assert.deepEqual(model.ministryPassives.offices.economic.source,['parties','Ekonomi','AP']);
 assert(!model.ministryPassives.offices.trade);
 });
 test('Old historical cabinet placeholders acquire assignments without removing explicit CHP ministries',()=>{
 const P=require('../economy/ministry-passives.js');
 const Q={year:1973,month:5,week:1,prime_minister:'Naim Talu',prime_minister_party:'I',labor_minister_party:'CHP',labor_minister:'Sav',finance_minister_party:'I',finance_minister:'Vacant'},model={};
 P.observe(Q,model);
 assert.equal(Q.finance_minister_party,'AP');assert.equal(Q.defense_minister_party,'CGP');
 assert.equal(Q.labor_minister_party,'CHP');assert.equal(Q.labor_minister,'Sav');
 assert(!model.ministryPassives.offices.labor);
 const saved=JSON.stringify(Q),state=JSON.stringify(model);P.observe(Q,model);
 assert.equal(JSON.stringify(Q),saved);assert.equal(JSON.stringify(model),state);
 });
 test('Old saved policy records remain readable but never resume execution',()=>{
 const Q=opposition().state.qualities;N.ensure(Q).governmentPolicies={history:[{id:'industrial_policy.industry1',label:'Basic industrialization push',party:'AP',partyName:'AP',year:1974,month:1,parties:['AP']}],lastActionTick:0};
 const history=JSON.stringify(Q.national_coalition.governmentPolicies);
 N.governmentTurn(Q);advance(Q,12);N.governmentTurn(Q);
 assert.equal(JSON.stringify(Q.national_coalition.governmentPolicies),history);
 assert(N.governmentActivityHtml(Q).includes('Basic industrialization push'));
 assert(!Q.national_coalition.news.includes('industrialization'));
 });
 test('Normal post-event progression no longer completes automatic ministry actions',()=>{
 const e=opposition(),Q=e.state.qualities;Q.cyprus_mode=0;Q.month_actions=1;
 const flags=A.governmentPolicies.filter(p=>p.flag).map(p=>[p.flag,Q[p.flag]]);
 e.goToScene('post_event');
 for(const [key,value]of flags)assert.equal(Q[key],value,key);
 assert(!Q.national_coalition.governmentPolicies);
 });
 test('News screen remains available for future use',()=>{
 const ui=fs.readFileSync(path.join(root,'out/html/game.js'),'utf8');
 assert(ui.includes("title.textContent='News'"));assert(ui.includes("box.id='government-news'"));
 });
 output('PASS: '+count+' opposition government scenario groups.');
});
