'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const finance=require('../economy/action-finance.js');
const source=require('../economy/data/ministry-action-source.json');
const macro=require('../out/html/macro-economy.js');
const equations=require('../out/html/economy-equations.js');
const baseline=require('../out/html/economy-baseline.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
const state=()=>{const Q={year:1972,month:1,started:1};macro.step(Q);return Q;};

test('all 175 workbook actions have a monetary quote and every implementation posts a commitment',()=>{
 const game=require('../out/game.json');
 const menus=new Set(['police.investigate_far_left','police.investigate_far_right']);
 for(const a of source.actions)for(const scene of a.scenes){
  assert.equal(finance.quote({},scene).action.number,a.number);
  if(!menus.has(scene))assert.ok(JSON.stringify(game.scenes[scene].onArrival).includes('AnatolianActionFinance.authorize'),scene);
 }
 // Removed point labels must never cause metadata to become visible event prose.
 for(const scene of Object.values(game.scenes))assert.ok(!JSON.stringify(scene.content).includes('on-arrival: {!'),scene.id);
});

test('save migration drops points without changing actual monetary accounts or replaying actions',()=>{
 const Q=state(),before=JSON.stringify(Q.macro_model);Object.assign(Q,{budget:100,yearly_budget:9,nationalize_budget:4});
 finance.ensure(Q);assert.ok(!('budget' in Q));assert.ok(!('yearly_budget' in Q));assert.ok(!('nationalize_budget' in Q));
 assert.equal(JSON.stringify(Q.macro_model),before);assert.equal(Q.action_finance.commitments.length,0);
});

test('project payment weights total the exact source envelope, once; annual programme stops',()=>{
 const Q=state(),e=finance.authorize(Q,'agricultural_policy.irrigation');let total=0;
 for(let m=0;m<50;m++)total+=finance.payments(e,m).initial;
 near(total,100);near(finance.payments(e,0).initial,0);assert.ok(finance.payments(e,1).initial>0);
 const subsidy=finance.authorize(Q,'agricultural_policy.mechanization');let grant=0;
 for(let m=0;m<50;m++)grant+=finance.payments(subsidy,m).initial;
 near(grant,64);near(finance.payments(subsidy,30).initial,0);
});

test('school and office operating costs begin only after construction; continuous staffing persists',()=>{
 const Q=state();
 for(const [scene,months,annual]of [['education_science.koykent',12,2.21],['education_science.more',12,3.16],['religious_affairs_directorate.sectarian_office',6,1.58]]){
  const e=finance.authorize(Q,scene);
  near(finance.payments(e,e.start+e.schedule.lagMonths+months-1).annual,0);
  near(finance.payments(e,e.start+e.schedule.lagMonths+months).annual,annual/12);
  near(finance.payments(e,e.start+e.schedule.lagMonths+months+20).annual,annual/12);
 }
 const extension=finance.authorize(Q,'agricultural_policy.extension');
 near(finance.payments(extension,80).annual,6.31/12);
});

test('real costs become nominal monthly expenditure and reduce the fiscal balance',()=>{
 const a=state(),b=state();finance.authorize(a,'industrial_policy.elektronik');
 a.month=b.month=2;macro.step(a);macro.step(b);
 const row=a.macro_model.history.at(-1),plain=b.macro_model.history.at(-1);
 const payment=a.action_finance.settlements[1].expenditure;
 assert.ok(payment>0);near(row.activeExpenditureAction-plain.activeExpenditureAction,payment);
 near(row.fiscalBalance-plain.fiscalBalance,-payment);
 const saved=JSON.stringify(a.action_finance);macro.step(a);macro.headlines(a);finance.describe(a,'industrial_policy.elektronik');
 assert.equal(JSON.stringify(a.action_finance),saved);
});

test('financial asset acquisition needs financing without becoming expenditure or immediate GDP',()=>{
 const a=state(),b=state();finance.authorize(a,'agricultural_policy.landreform');
 a.month=b.month=2;macro.step(a);macro.step(b);
 const row=a.macro_model.history.at(-1),plain=b.macro_model.history.at(-1);
 assert.ok(row.financialAcquisitions>0);near(row.fiscalExpenditure,plain.fiscalExpenditure);
 near(row.fiscalBalance,plain.fiscalBalance);near(row.investment,plain.investment);
 near(row.cashFinancingNeed-plain.cashFinancingNeed,row.financialAcquisitions);
});

test('rebates reduce revenue exactly once and are not also expenditure',()=>{
 const a=state(),b=state();finance.authorize(a,'economic_policy.export_tax_rebates');
 a.month=b.month=2;macro.step(a);macro.step(b);
 const row=a.macro_model.history.at(-1),plain=b.macro_model.history.at(-1);
 const money=a.action_finance.settlements[1];assert.ok(money.revenue<0);near(money.expenditure,0);
 near(row.fiscalRevenue-plain.fiscalRevenue,money.revenue);near(row.fiscalExpenditure,plain.fiscalExpenditure);
});

test('tax decisions change existing receipt equations rather than rewarding points',()=>{
 const a=state(),b=state();finance.authorize(a,'fiscal_policy.raise_tariffs');
 a.month=b.month=2;macro.step(a);macro.step(b);
 const row=a.macro_model.history.at(-1),plain=b.macro_model.history.at(-1);
 near(row.importTaxRate-plain.importTaxRate,.02);assert.ok(row.importTax>plain.importTax);
 near(row.revenueAction,plain.revenueAction);assert.ok(!('budget' in a));
});

test('null costs require actual funding; explicit observed zero is accepted; no phantom award',()=>{
 const Q=state();assert.match(finance.reason(Q,'education_science.free_university'),/Funding details required/);
 assert.throws(()=>finance.authorize(Q,'education_science.free_university'));
 assert.equal(Q.action_finance.commitments.length,0);
 Q.action_financial_inputs={59:{initial:0,annual:0,annualRevenueLoss:0}};
 assert.equal(finance.reason(Q,'education_science.free_university'),'');
 near(finance.authorize(Q,'education_science.free_university').cost.initial,0);
 assert.match(finance.reason(Q,'ohp_funding.fund'),/initial amount/);
});

test('actual credit subsidy excludes principal and paid equity excludes ordinary expenditure',()=>{
 const Q=state();Q.action_financial_inputs={24:{outstandingCreditMillion1972Tl:100,treasuryCoversSubsidy:true},132:{channel:'equity',publicShare:.2}};
 const credit=finance.authorize(Q,'economic_policy.dli_export_credit');near(credit.cost.initial,0);near(credit.cost.annual,3);
 const equity=finance.authorize(Q,'military_policy.ASELSAN');near(equity.cost.initial,5.84*.2);assert.equal(equity.channel,'equity');
});

test('procurement counts only delivered premium, not the gross goods value',()=>{
 const Q=state();Q.action_financial_inputs={18:{deliveredMarketValueMillion1972Tl:100,publicDemandMillion1972Tl:100,realisedUnsoldLossMillion1972Tl:0}};
 const e=finance.authorize(Q,'economic_policy.isi_procurement');near(e.cost.initial,0);near(e.cost.annual,5);assert.equal(e.schedule.durationMonths,60);
});

test('compiled choice rendering cannot authorise or charge an action; arrival token deduplicates',()=>{
 const Q=state(),scene='industrial_policy.elektronik',token={};
 finance.authorize(Q,scene,token);finance.authorize(Q,scene,token);assert.equal(Q.action_finance.commitments.length,1);
 const fake={state:{qualities:Q,sceneId:'menu'},game:{scenes:{}},_compileChoices:()=>[{id:scene,canChoose:true}],__changeScene(){},_runActions(){}};
 finance.install(fake);for(let i=0;i<5;i++)assert.match(fake._compileChoices({})[0].subtitle,/100 million TL/);
 assert.equal(Q.action_finance.commitments.length,1);
 const loaded=JSON.parse(JSON.stringify(Q));finance.monthly(loaded,1,loaded.macro_model.history.at(-1));
 const before=JSON.stringify(loaded.action_finance);finance.monthly(loaded,1,loaded.macro_model.history.at(-1));assert.equal(JSON.stringify(loaded.action_finance),before);
});

test('retired point state and charges are absent from compiled game and sandbox',()=>{
 const text=JSON.stringify(require('../out/game.json'));
 assert.ok(!/Q(?:\[['"](?:budget|yearly_budget|nationalize_budget)['"]\]|\.(?:budget|yearly_budget|nationalize_budget))/.test(text));
 assert.ok(!/[+-]\d+ budget|Requires \d+ budget/.test(text));
 assert.ok(!/budget point|q\.budget/.test(fs.readFileSync(path.join(__dirname,'../out/html/sandbox-menu.js'),'utf8')));
});

test('the real Dendry engine charges a selected action once, preserves returns and blocks unpriced choices',()=>{
 const D=require('dendrynexus/lib/engine.js');let game;
 D.convertJSONToGame(fs.readFileSync(path.join(__dirname,'../out/game.json'),'utf8'),(error,value)=>{if(error)throw error;game=value;});
 game.firstScene='finance_test';game.scenes.finance_test={id:'finance_test',content:'Finance test',options:[
  {id:'@industrial_policy.elektronik',title:'Electronics'},
  {id:'@ohp_funding.fund',title:'Discretionary funding'}]};
 const e=new D.DendryEngine(new D.NullUserInterface(),game);e.beginGame();e.state.qualities=state();
 const previousRules=global.AnatolianRules, previousCards=global.AnatolianCardActions;
 global.AnatolianRules={number:n=>Number.isFinite(n)?n:0,refreshEconomy(){}};
 global.AnatolianCardActions=require('../actions/card-actions.js');
 try{
  global.AnatolianCardActions.install(e);
  const choices=e._compileChoices(game.scenes.finance_test);
  assert.ok(choices.find(c=>c.id==='industrial_policy.elektronik').canChoose);
  assert.ok(!choices.find(c=>c.id==='ohp_funding.fund').canChoose);
  assert.equal(e.state.qualities.action_finance.commitments.length,0);
  e.goToScene('ohp_funding.fund');assert.equal(e.state.sceneId,'finance_test');
  e.goToScene('industrial_policy.elektronik');assert.equal(e.state.qualities.action_finance.commitments.length,1);
  assert.equal(e.state.qualities.electronicc,1);
  e.displaySceneContent();assert.equal(e.state.qualities.action_finance.commitments.length,1);
  e.goToScene('finance_test');assert.equal(e.state.qualities.action_finance.commitments.length,1);
 }finally{global.AnatolianRules=previousRules;global.AnatolianCardActions=previousCards;}
});

// Eylem_Maliyetleri_Arastirma.xlsx, 8 December 2026.
test('all 19 researched actions have usable quoted enactment costs',()=>{
 const Q=state();
 const expected=[[10,0,69.99],[11,0,-69.99],[18,0,10],[21,50,0],[25,25,0],[27,15,0],[29,25,0],[39,70,0],[55,0,-2.59],[123,5,197.46],[135,70,0],[142,2,0],[143,44,528],[146,9.15,10],[156,0,0],[161,210,0],[162,179,0],[163,708.38,0],[164,20,0]];
 for(const [number,initial,annual] of expected){const a=source.actions.find(a=>a.number===number);for(const scene of a.scenes){const q=finance.quote(Q,scene);assert.deepEqual(q.needed,[],scene);near(q.cost.initial,initial);near(q.cost.annual,annual);const e=finance.authorize(Q,scene);let total=0;for(let m=e.start;m<e.start+36;m++)total+=finance.payments(e,m).initial;near(total,initial);}}
 assert.ok(source.actions.every(a=>Number.isFinite(a.cost.initial)));
});
test('research programme loss and OHAL continuation settle once with correct channels',()=>{
 const q=state();const p=finance.authorize(q,'economic_policy.public_import_distribution');const prev=q.macro_model.history.at(-1),factor=prev.cpi/finance.PRICE_1972/1000;
 let r=finance.monthly(q,p.start,prev);near(r.expenditure,7*factor);near(r.financialAcquisitions,70*factor);r=finance.monthly(q,p.start+1,prev);near(r.expenditure,0);near(r.financialAcquisitions,0);
 const Q=state();Q.OHAL=1;const e=finance.authorize(Q,'police.ohal');const prior=Q.macro_model.history.at(-1),f=prior.cpi/finance.PRICE_1972/1000;
 near(finance.monthly(Q,e.start,prior).expenditure,44*f);near(finance.monthly(Q,e.start+1,prior).expenditure,44*f);Q.OHAL=0;near(finance.monthly(Q,e.start+2,prior).expenditure,0);
});
