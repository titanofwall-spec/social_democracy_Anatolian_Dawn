'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const repo=path.join(__dirname,'..');
test('sidebar uses revised annual budget and sign colors',()=>{
 let result=12.3456;
 const ctx={console,AnatolianMacro:{fiscalYearForecast:()=>({complete:true,revised:{balance:result}})}};
 vm.runInNewContext(fs.readFileSync(path.join(repo,'economy/overview.js'),'utf8'),ctx);
 const display=ctx.AnatolianEconomicOverview.sidebarBudgetBalance;
 assert.equal(display({}),'<span style="color: #008000">+12.346 billion TL</span>');
 result=-8.1095598;
 assert.equal(display({}),'<span style="color: #c00000">−8.110 billion TL</span>');
 result=0;assert.equal(display({}),'0.000 billion TL');
 result=undefined;assert.equal(display({}),'Unavailable');
});
test('sidebar removes only requested indicators and retains import cover',()=>{
 const s=fs.readFileSync(path.join(repo,'source/scenes/status.scene.dry'),'utf8').replace(/\r\n/g,'\n');
 const scene=s.split('\n@economy\n')[1].split('\n@the_party\n')[0];
 assert.match(scene,/Health of the Economy:[^\n]*\n\nBudget Balance: \[\+ \{! return AnatolianEconomicOverview\.sidebarBudgetBalance\(Q\); !\} \+\]/);
 for(const label of ['Foreign reserves:','External debt:','Industrial Production Index','Agricultural Production Index'])assert.ok(!scene.includes(label));
 for(const label of ['Import cover:','Foreign Exchange Pressure:','Inflation:','Unemployment:','Real GDP Growth','Central Bank Interest Rate:','Real Agricultural Product Prices:','Economic Overview','External financing crisis:'])assert.ok(scene.includes(label),label);
});
