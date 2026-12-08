'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const macro=require('../out/html/macro-economy.js');
const finance=require('../economy/action-finance.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
function state(){return {year:1972,month:1,week:1,started:1};}
function move(Q,m){Q.year=1972+Math.floor(m/12);Q.month=m%12+1;Q.week=1;macro.step(Q);}
function through(m){const Q=state();for(let i=0;i<=m;i++)move(Q,i);return Q;}
test('January previews March-February with twelve projected months; forecast is read-only',()=>{
 const Q=through(0), before=structuredClone(Q), a=macro.fiscalYearForecast(Q);
 assert.equal(a.start,2);assert.equal(a.end,13);assert.equal(a.rows.length,12);assert.equal(a.actual.months,0);assert.equal(a.future.months,12);assert.ok(a.complete);
 assert.deepEqual(Q,before);assert.deepEqual(macro.fiscalYearForecast(Q),a);assert.deepEqual(Q,before);
 near(a.revised.balance,a.revised.revenue-a.revised.expenditure);
});
test('March opening is retained and subsequent forecast includes all settled fiscal-year months',()=>{
 const Q=through(7),a=macro.fiscalYearForecast(Q);assert.equal(a.actual.months,6);assert.equal(a.future.months,6);assert.ok(a.original);assert.equal(a.original.month,2);
 const expected=Q.macro_model.history.filter(r=>r.month>=2&&r.month<=7).reduce((s,r)=>s+r.fiscalBalance,0);
 near(a.actual.balance,expected);near(a.revised.balance,a.actual.balance+a.future.balance);
 const before=structuredClone(Q), b=macro.fiscalYearForecast(Q);assert.deepEqual(Q,before);assert.deepEqual(a,b);
});
test('same-month authorization changes remaining projection without rewriting settled accounts',()=>{
 const Q=through(7),a=macro.fiscalYearForecast(Q),original=structuredClone(a.original);
 finance.authorize(Q,'industrial_policy.elektronik');
 const before=structuredClone(Q),b=macro.fiscalYearForecast(Q);
 assert.deepEqual(Q,before);assert.deepEqual(b.actual,a.actual);assert.deepEqual(b.original,original);
 assert.notEqual(b.revised.balance,a.revised.balance);
 assert.ok(b.rows.some((r,i)=>r.status==='projected'&&r.expenditure!==a.rows[i].expenditure));
});
test('unsettled current month is projected using pending inputs',()=>{
 const Q=through(6);Q.month=8;
 const a=macro.fiscalYearForecast(Q);assert.equal(a.rows.find(r=>r.month===7).status,'projected');
 Q.macro_expenditure_action=1;
 const before=structuredClone(Q),b=macro.fiscalYearForecast(Q);assert.deepEqual(Q,before);
 assert.notEqual(a.rows.find(r=>r.month===7).expenditure,b.rows.find(r=>r.month===7).expenditure);
});
test('February remains in previous fiscal year; March rolls to next year',()=>{
 const Q=through(13),a=macro.fiscalYearForecast(Q);assert.equal(a.start,2);assert.equal(a.actual.months,12);assert.equal(a.future.months,0);
 move(Q,14);const b=macro.fiscalYearForecast(Q);assert.equal(b.start,14);assert.equal(b.actual.months,1);assert.ok(b.original);
});
