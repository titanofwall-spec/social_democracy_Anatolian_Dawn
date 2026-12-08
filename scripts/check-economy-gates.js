'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const macro=require('../out/html/macro-economy.js');
const eq=require('../out/html/economy-equations.js');
const baseline=require('../out/html/economy-baseline.js');
const newState=()=>({started:1,year:1972,month:1,week:1,n_elections:0,tcmb_1973_election_fired:0});
function advance(Q,m){Q.year=1972+Math.floor(m/12);Q.month=m%12+1;Q.week=1;return macro.step(Q).history.at(-1);}
const fixed=['centralBankRate','lendingRate','nominalCredit'];
test('Economy unlocks at March 1972 week 1, including Rubicon calendar',()=>{
 assert.equal(macro.economyScreenAvailable(undefined),false);
 const Q=newState();assert.equal(macro.economyScreenAvailable(Q),false);
 Q.month=2;Q.week=2;Q.rubicon_week=4;assert.equal(macro.economyScreenAvailable(Q),false);
 Q.month=3;Q.week=1;Q.rubicon_week=1;assert.equal(macro.economyScreenAvailable(Q),true);
 Q.year=1973;Q.month=1;assert.equal(macro.economyScreenAvailable(Q),true);
 Q.started=0;assert.equal(macro.economyScreenAvailable(Q),false);
});
test('TCMB nominal rates and credit do not change before event, even past scheduled date',()=>{
 const Q=newState(),initial=baseline.createInitialHistory().at(-1);
 for(let m=0;m<=23;m++){const row=advance(Q,m);for(const k of fixed)assert.equal(row[k],initial[k],k+' month '+m);}
 const row=Q.macro_model.history.at(-1);assert.notEqual(row.cpi,initial.cpi);assert.notEqual(row.realCredit,initial.realCredit);
 assert.equal(macro.tcmbPolicyUnlocked(Q),false);
});
test('event flag unlocks immediately, completed-election counter supports older saves',()=>{
 const Q=newState();for(let m=0;m<=21;m++)advance(Q,m);
 assert.equal(macro.tcmbPolicyUnlocked(Q),false);Q.tcmb_1973_election_fired=1;
 assert.equal(macro.tcmbPolicyUnlocked(Q),true);
 const previous=Q.macro_model.history.at(-1),row=advance(Q,22);
 assert.notEqual(row.nominalCredit,previous.nominalCredit);
 assert.equal(macro.tcmbPolicyUnlocked({n_elections:1}),true);
 assert.equal(macro.tcmbPolicyUnlocked({year:1974,month:1,n_elections:0}),false);
});
test('locked equation inputs override policy rate and credit interventions, unlocked keeps existing formula',()=>{
 const history=baseline.createInitialHistory(),prev=history.at(-1);
 const locked=eq.calculateMonth({month:0,history,inputs:{tcmbPolicyLocked:true,centralBankRate:25,creditPolicy:20,lendingSpread:8}});
 for(const k of fixed)assert.equal(locked[k],prev[k]);
 const open=eq.calculateMonth({month:0,history,inputs:{centralBankRate:25,creditPolicy:20,lendingSpread:8}});
 assert.equal(open.centralBankRate,25);assert.notEqual(open.nominalCredit,prev.nominalCredit);
});
test('compiled national elections event sets unlock flag on arrival',()=>{
 const game=JSON.parse(fs.readFileSync(path.join(__dirname,'../out/game.json'),'utf8'));
 assert.match(JSON.stringify(game.scenes.national_elections.onArrival),/tcmb_1973_election_fired/);
});
