'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const finance=require('../economy/action-finance.js');
const coalition=require('../features/coalitions/coalitions.js');
const police=[...finance.byScene].find(([,a])=>a.cost.annual===31.56)[0];
test('annual display uses December CPI, and remains unchanged during the year',()=>{
 const Q={year:1973,month:1,week:1,macro_model:{history:[{month:11,cpi:finance.PRICE_1972*2},{month:12,cpi:finance.PRICE_1972*3},{month:23,cpi:finance.PRICE_1972*4}]}};
 assert.equal(finance.describe(Q,police),'63.12 million TL/year operating cost.');
 Q.month=8;Q.week=2;assert.equal(finance.describe(Q,police),'63.12 million TL/year operating cost.');
 Q.year=1974;Q.month=1;Q.week=1;assert.equal(finance.describe(Q,police),'126.24 million TL/year operating cost.');
 Q.macro_model.overviewHistory=Q.macro_model.history;Q.macro_model.history=[];
 assert.equal(finance.describe(Q,police),'126.24 million TL/year operating cost.');
 assert.equal(finance.describe({year:1972},police),'31.56 million TL/year operating cost.');
});
test('free actions show no cost label',()=>{
 assert.equal(finance.describe({year:1972},'economic_policy.isi_fx_priority'),'');
});
test('coalition action labels and availability',()=>{
 for(const type of ['green','red','yellow']){
  const item=coalition.data.find(x=>x.ministry&&x.parties.AP===type);
  const Q={year:1973,month:10,CHP_in_government:1,AP_in_government:1,chp_seats:180,resources:100,[item.ministry+'_minister_party']:'CHP'};
  const id=item.scenes[0],expected=type==='green'?'':type==='red'?'Our coalition partners oppose this':'Our coalition agreement prevents us';
  assert.equal(coalition.description(Q,id),expected);assert.equal(coalition.reason(Q,id),expected);assert.equal(coalition.use(Q,id),type==='green');
  if(type==='yellow'){
   Q.coalition_government.rights[item.id]='partner';assert.equal(coalition.reason(Q,id),expected);
   Q.coalition_government.rights[item.id]='player';assert.equal(coalition.description(Q,id),'');assert.equal(coalition.use(Q,id),true);assert.equal(Q.resources,100);
  }
 }
});
