'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const finance=require('../economy/action-finance.js');
const policy=require('../actions/card-actions.js');
const source=require('../economy/data/ministry-action-source.json');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const Q=()=>({year:1972,month:3,started:1,macro_model:{lastMonth:1}});
const prefix='labor_affairs.';
const previous={cpi:finance.PRICE_1972,nominalGdp:230,realGdp:140,directTaxRate:.1,indirectTaxRate:.1,importTaxRate:.1};
const settings={nominalScale:1.50098220161};
const labor=(q,m)=>finance.labourEconomics(q,m,previous,settings,6.8);
global.AnatolianRules={number:x=>Number.isFinite(x)?x:0,refreshEconomy:()=>{}};
test('seven new reforms, gates and non-economic effects',()=>{
 const q=Q();
 for(const id of ['lockout_conditions','hiring_subsidy']){assert.ok(!policy.governmentPolicies.some(p=>p.id===prefix+id));assert.equal(finance.byScene.has(prefix+id),false);}
 assert.equal(policy.governmentPolicyReady(prefix+'civil_service_unions',q),false);
 assert.equal(policy.governmentPolicyReady(prefix+'civil_service_bargaining',q),false);
 assert.equal(policy.governmentPolicyReady(prefix+'general_strike',q),true);
 assert.equal(policy.applyGovernmentPolicy(q,prefix+'civil_service_unions'),false);
 const justice=fs.readFileSync('actions/ministry/judiciary/judiciary.scene.dry','utf8');
 const dummy=justice.split(/^@constitutional_reform\n/m)[1];assert.ok(dummy);
 assert.match(justice,/^- @constitutional_reform: Constitutional Reform$/m);
 const choice=Function('Q',dummy.match(/^choose-if: \{! (.*?) !\}$/m)[1]);
 const enact=Function('Q','AnatolianCardActions',dummy.match(/^on-arrival: \{! (.*?) !\}$/m)[1]);
 assert.equal(choice(q),true);enact(q,policy);assert.equal(q.civil_service_constitution_amended,1);assert.equal(choice(q),false);
 assert.equal(q.democracystatus,undefined);assert.equal(q.disk_relation,undefined);assert.equal(q.action_finance,undefined);
 enact(q,policy);assert.equal(q.civil_service_constitution_amended,1);
 for(const id of ['general_strike','civil_service_unions','civil_service_bargaining','unemployment_insurance','agricultural_labor_law','bag_kur','employment_service']){
   const scene=prefix+id;assert.equal(policy.governmentPolicyReady(scene,q),true,scene);
   assert.deepEqual(finance.quote(q,scene).needed,[]);finance.authorize(q,scene);
   assert.equal(policy.applyGovernmentPolicy(q,scene),true);assert.equal(policy.governmentPolicyReady(scene,q),false);assert.equal(policy.applyGovernmentPolicy(q,scene),false);
 }
 assert.equal(q.democracystatus,21);assert.equal(q.disk_relation,42);assert.equal(q.workers_chp,11);assert.equal(q.state_employees_chp,12);assert.equal(q.rural_chp,9);assert.equal(q.petty_bourgeoisie_chp,8);assert.equal(q.civil_servant_rights,2);assert.equal(q.ps_secure_unemployment,1);assert.equal(q.ikincilgrevv,undefined);
});
test('conditional charges do not prevent enactment; actual insurance liability only',()=>{
 const q=Q();for(const id of ['SSK','bag_kur','civil_service_bargaining','agricultural_labor_law']){const a=finance.authorize(q,prefix+id);assert.equal(a.cost.annual,null);assert.equal(finance.payments(a,2).annual,0);}
 const e=q.action_finance.commitments[0];q.labor_economic_events=[{id:'insurance-1',type:'insurance',month:2,commitmentId:e.id,benefitsTl72:2000000,contributionsTl72:1000000,treasuryCoversDeficit:true}];
 near(labor(q,2).expenditure,.001);assert.equal(labor(q,3).expenditure,0);
});
test('state jobs ramp and reverse; service spending enters G; transfer does not',()=>{
 const q=Q(),e=finance.authorize(q,prefix+'istihdam');finance.authorize(q,prefix+'unemployment_insurance');
 let j=0;for(let m=2;m<24;m++)j+=labor(q,m).publicEmployment;near(j,0);
 assert.equal(labor(q,e.start+e.schedule.lagMonths+5).stateJobs,10000);
 assert.ok(labor(q,e.start+e.schedule.lagMonths).governmentAction>0);
 const q2=Q();finance.authorize(q2,prefix+'unemployment_insurance');assert.equal(labor(q2,3).governmentAction,0);
});
test('observed economic effects deduplicate events, only occur in recorded month',()=>{
 const q=Q();finance.authorize(q,prefix+'general_strike');finance.authorize(q,prefix+'employment_service');
 const x={id:'strike-1',month:3,type:'strike',days:100,dailyValueAddedTl72:1000,recoveredShare:.5};
 q.labor_economic_events=[x,x,{id:'placement-1',month:3,type:'placement',netJobs:1000}];
 const row=labor(q,3);assert.equal(row.observations.length,2);assert.ok(row.outputFraction<0);assert.equal(row.netJobs,1000);assert.equal(labor(q,4).outputFraction,0);
});
test('compiled labour menu excludes retired scenes; old economic modifiers removed',()=>{
 const game=require('../out/game.json');assert.ok(game.scenes['judiciary.constitutional_reform']);for(const id of ['lockout_conditions','hiring_subsidy'])assert.ok(!game.scenes[prefix+id]);
 const s=fs.readFileSync('actions/ministry/labor-affairs/labor_affairs.scene.dry','utf8');assert.ok(!/(?:growth|inflation|unemployment)_modifier\s*[+-]=/.test(s));
});
test('action-result authorization initializes programmes and one-time replay is idempotent',()=>{
 const q=Q();q.labor_event_notices=[{notice:'strike',seen:false}];
 for(const row of source.actions.filter(a=>a.scenes.some(s=>s.startsWith(prefix)))){
   for(const scene of row.scenes){const token={};const e=finance.authorize(q,scene,token);assert.equal(e.labourProgramme.version,1,scene);assert.equal(e.labourProgramme.initialisedMonth,e.authorisedMonth);assert.equal(finance.authorize(q,scene,token),e);}
 }
 assert.equal(q.action_finance.commitments.length,17);assert.equal(q.labor_event_notices,undefined);
 const prior=q.action_finance.commitments.find(e=>e.scene===prefix+'bag_kur');assert.equal(finance.authorize(q,prefix+'bag_kur'),prior);assert.equal(q.action_finance.commitments.length,17);
 const repeat=finance.authorize(q,prefix+'SSK');assert.ok(repeat.labourProgramme);assert.equal(q.action_finance.commitments.length,18);
});
test('background observations require an enacted reform, settle once and never queue events',()=>{
 const q=Q();for(const id of ['national','kit','ikincilgrev','healthinspections','lokavt','hukukikoruma','workplaceinspections','syndicaterecognition','SSK','istihdam','general_strike','civil_service_unions','civil_service_bargaining','bag_kur','unemployment_insurance','agricultural_labor_law','employment_service'])finance.authorize(q,prefix+id);
 const prev={...previous,unemployment:10,inflation:25};const scopes=new Set();
 for(let m=2;m<=30;m++){
  finance.generateLabourObservations(q,m,prev,settings,6.8);
  const before=JSON.stringify(q.labor_economic_events);finance.generateLabourObservations(q,m,prev,settings,6.8);assert.equal(JSON.stringify(q.labor_economic_events),before);
  const r=finance.labourEconomics(q,m,prev,settings,6.8);assert.ok(Number.isFinite(r.expenditure));assert.ok(Number.isFinite(r.publicEmployment));assert.equal(q.labor_event_notices,undefined);for(const x of r.observations)scopes.add(x.notice);
 }
 for(const key of ['strike','lockout','safety','private_wage','civil_wage','rural_wage','productivity','compensation','ssk','bagkur','rural_insurance','unemploymentInsurance','placement'])assert.ok(scopes.has(key),key);
 assert.ok(q.labor_economic_events.some(x=>x.type==='placement'&&x.netJobs>0));
 const neutral=Q();finance.generateLabourObservations(neutral,30,prev,settings);assert.equal(neutral.labor_economic_events.length,0);
 const game=require('../out/game.json');for(const id of ['strike','lockout','safety','private_wage','civil_wage','rural_wage','productivity','compensation','ssk','bagkur','rural_insurance','unemploymentinsurance','placement'])assert.ok(!game.scenes['labour_'+id],id);
 for(const row of source.actions.filter(a=>a.scenes.some(s=>s.startsWith(prefix))))for(const scene of row.scenes)assert.ok(JSON.stringify(game.scenes[scene].onArrival).includes('AnatolianActionFinance.authorize'),scene);
 assert.equal(finance.queueLabourNotices,undefined);
});
