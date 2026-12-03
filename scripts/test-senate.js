const fs=require('fs'),path=require('path'),assert=require('assert');
const rules=require('../out/html/rules.js');require('../out/html/cyprusgame/js/atilla-i.js');require('../out/html/cyprusgame/js/campaign.js');require('../out/html/cyprusgame/js/roadmap.js');
const lib=require('dendrynexus/lib/engine.js'),root=path.resolve(__dirname,'..'),c=rules.cyprusAtilla1,rm=rules.cyprusRoadmap,cp=rules.cyprusCampaign;
require('../out/html/data/province-data.js');const provinces=require('../out/html/provinces.js');const senate=require('../out/html/senate.js');
const noop=()=>{},node={remove:noop,style:{setProperty:noop},appendChild:noop, insertAdjacentElement:noop, insertBefore:noop,setAttribute:noop,addEventListener:noop,offsetWidth:600,classList:{add:noop,remove:noop,toggle:noop},querySelector:()=>node,querySelectorAll:()=>[],getAttribute:()=>'',innerHTML:'',textContent:''};
global.document={createElement:()=>({...node}),getElementById:()=>node,querySelector:()=>node,querySelectorAll:()=>[],addEventListener:noop,body:node};global.Image=function(){return {...node};};global.window={};global.d3=null;global.updateCyprusWidth=noop;global.localStorage={getItem:()=>null,setItem:noop};
const output=console.log,errors=[];console.log=(...args)=>{if(String(args[0]).startsWith('Error'))errors.push(args.join(' '));};
lib.convertJSONToGame(fs.readFileSync(path.join(root,'out/game.json'),'utf8'),(err,game)=>{
 if(err)throw err;let count=0;
 function test(label,run){errors.length=0;run();assert.deepEqual(errors,[],label);count++;output('PASS '+label);}
 function fresh(options={}){const e=new lib.DendryEngine(new lib.NullUserInterface(),game);window.dendryUI=global.dendryUI={dendryEngine:e};e.beginGame([1,2,3,4,5]);e.goToScene('root.start');e.goToScene('root.start_main');Object.assign(e.state.qualities,{year:1974,month:7,week:2,flavour_events:0,CHP_in_government:1,prime_minister_party:'CHP',army_land_strength:.8,army_naval_strength:.8,army_aerial_strength:.8,us_relation:80,west_relation:80,hashas_done:0},options);return e;}
 function pick(e,id){const a=e.getCurrentChoices(),n=a.findIndex(x=>x.id===id);assert(n>=0,'Missing '+id+' at '+e.state.sceneId);assert(!a[n].unavailable,id+' unavailable');e.choose(n);}
 function next(e){const choices=e.getCurrentChoices();assert(choices.some(x=>!x.unavailable),'Dead end '+e.state.sceneId);e.choose(choices.findIndex(x=>!x.unavailable));}
 function prepare(e){for(let i=0;i<40&&e.state.sceneId!=='cyprus_atilla1_20';i++)next(e);assert.equal(e.state.sceneId,'cyprus_atilla1_20');}



 test('Starting Assembly seats, Senate groups and palette match the requested composition',()=>{
  const Q=fresh().state.qualities,expected={TBP:3,chp:143,CGP:14,AP:227,DP:41,MP:4,IND:17,MHP:1};
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map(k=>[k,Q[k+'_seats']])),expected);
  assert.equal(Q.TIP_seats,0);assert.equal(Q.other_seats,0);
  assert.equal(Q.parties.reduce((total,k)=>total+(Number(Q[k+'_seats'])||0),0),450);
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map(k=>[k,Q.province_initial_parliament[k]])),expected);
  const C=global.AnatolianColorPalette;assert.equal(C.current.parties.MP,'#f0e4c1');assert.equal(C.current.parties.TBP,'#fd4348');
  assert.equal(C.current.entities.MBK,'#a78c85');assert.equal(C.current.entities['Appointed Senators'],'#ddb907');
  const html=senate.chamberHtml(Q);
  assert.equal((html.match(/data-senate-group="permanent" data-party="MBK"/g)||[]).length,18);
  assert.equal((html.match(/data-senate-group="appointed"/g)||[]).length,15);
  assert(html.includes('#a78c85'));assert(html.includes('#ddb907'));
  assert(rules.compareParties('MP','MGP')<0);assert(rules.compareParties('CHP','MP')<0);
 });
 test('Workbook seats and corrected starting allocation conserve every province and group',()=>{const Q=fresh().state.qualities;assert.equal(senate.data.provinces.length,67);assert.deepEqual(senate.totals(Q),{AP:89,chp:34,CGP:11,DP:8,MHP:1,IND:7});for(const group of ['A','B','C'])assert.equal(senate.data.provinces.filter(p=>p.group===group).reduce((n,p)=>n+p.seats,0),50);for(const p of senate.data.provinces){assert(provinces.data.provinces.some(d=>d.id===p.id));assert.equal(Object.values(p.initial).reduce((a,b)=>a+b,0),p.seats);}});
 test('Five scheduled renewals use district D’Hondt without changing lower-house seats',()=>{const Q=fresh().state.qualities;let old=JSON.stringify(Q.province_election_history);for(const event of senate.schedule){Object.assign(Q,{year:event.year,month:event.month,week:event.week});const before=JSON.parse(JSON.stringify(Q.senate_state.provinces)),lower=Q.parties.map(k=>Q[k+'_seats']);assert.equal(senate.due(Q).group,event.group);const snap=senate.elect(Q);assert.equal(Object.values(snap.seats).reduce((a,b)=>a+b,0),50);assert.equal(Object.values(senate.totals(Q)).reduce((a,b)=>a+b,0),150);assert.equal(snap.provinces.length,senate.data.provinces.filter(p=>p.group===event.group).length);assert.deepEqual(Q.parties.map(k=>Q[k+'_seats']),lower);for(const d of senate.data.provinces){if(d.group!==event.group)assert.deepEqual(Q.senate_state.provinces[d.id],before[d.id]);else{const p=snap.provinces.find(p=>p.id===d.id),v={...p.electionVotes};v.IND*=p.independentFactor;assert.deepEqual(p.seats,provinces.dhondt(v,d.seats));}}const frozen=JSON.stringify(snap);assert.equal(senate.due(Q),null);assert.equal(JSON.stringify(senate.elect(Q,event)),frozen);assert.equal(Q.province_election_history.length,senate.schedule.indexOf(event)+1);}assert.notEqual(JSON.stringify(Q.province_election_history),old);});
 test('Senate seat changes compare full composition before and after, survive saves, and backfill older returns',()=>{const Q=fresh().state.qualities;for(const event of senate.schedule){const before=senate.totals(Q);Object.assign(Q,{year:event.year,month:event.month,week:event.week});const snap=senate.elect(Q);assert.deepEqual(snap.senatePreviousComposition,before);const after=senate.totals(Q),html=senate.changesHtml(Q);let total=0;for(const k of new Set([...Object.keys(before),...Object.keys(after)])){const delta=(after[k]||0)-(before[k]||0);total+=delta;if(delta)assert(html.includes(' '+(delta>0?'+':'')+delta));}assert.equal(total,0);const loaded=JSON.parse(JSON.stringify(Q));assert.equal(senate.changesHtml(loaded),html);for(const old of loaded.province_election_history)delete old.senatePreviousComposition;assert.equal(senate.changesHtml(loaded),html);assert.equal(senate.changesHtml(Q,snap),html);}});
 test('Former presidents join and leave by date with English entry dates only',()=>{const Q=fresh().state.qualities;senate.recordPresident(Object.assign(Q,{president:'Fahri Korutürk'}));Object.assign(Q,{year:1972,month:12,week:1});assert.equal(senate.former(Q)[0].name,'İsmet İnönü');Object.assign(Q,{year:1973,month:4});assert.equal(senate.former(Q).length,2);Object.assign(Q,{year:1974,month:1});assert.deepEqual(senate.former(Q).map(x=>x.name),['Cevdet Sunay']);Object.assign(Q,{year:1980,month:4,week:2});assert.deepEqual(senate.former(Q).map(x=>x.name),['Cevdet Sunay','Fahri Korutürk']);assert(!senate.html(Q).includes('1987'));Object.assign(Q,{year:1982,month:6,week:1});assert.deepEqual(senate.former(Q).map(x=>x.name),['Fahri Korutürk']);Q.senate_state.president1973='Faruk Gürler';assert.equal(senate.former(Q).length,0);Q.senate_state.president1973='Cevdet Sunay';Object.assign(Q,{year:1975,month:1});assert.equal(senate.former(Q).length,0);Object.assign(Q,{year:1980,month:4,week:2});assert.equal(senate.former(Q).length,1);});
 test('Death placeholders are independent of flavor settings and fire once per president',()=>{const Q=fresh().state.qualities;Object.assign(Q,{year:1973,month:12,week:2,flavour_events:0});assert.equal(senate.pendingDeath(Q),null);Object.assign(Q,{year:1974,month:1,week:1});assert.equal(senate.pendingDeath(Q),'İsmet İnönü');senate.acknowledgeDeath(Q);assert.equal(senate.pendingDeath(Q),null);assert(JSON.stringify(game.scenes.senate_president_death.title).includes('Placeholder'));});
 test('Senate rendering is pure and save round trips preserve every elected seat',()=>{const Q=fresh().state.qualities;Object.assign(Q,{year:1975,month:10,week:2});senate.elect(Q);const saved=JSON.stringify(Q);for(let i=0;i<4;i++)senate.html(Q);assert.equal(JSON.stringify(Q),saved);const loaded=JSON.parse(saved);senate.ensure(loaded);assert.deepEqual(loaded.senate_state,Q.senate_state);assert.deepEqual(loaded.province_election_history,Q.province_election_history);});
 test('Real election event records its results and can return without repeating',()=>{const e=fresh(),Q=e.state.qualities;Object.assign(Q,{year:1973,month:10,week:2,cyprus_mode:0});assert(e._runPredicate(game.scenes.senate_election.viewIf,true));e.goToScene('senate_election');pick(e,'senate_election.results');assert.equal(Q.province_election_history.at(-1).kind,'senate');assert(!e._runPredicate(game.scenes.senate_election.viewIf,true));assert(e.getCurrentChoices().some(c=>c.id==='senate_election.done'));});
 test('All five renewals remain playable through the same recurring event',()=>{const e=fresh(),Q=e.state.qualities;for(const event of senate.schedule){Object.assign(Q,{year:event.year,month:event.month,week:event.week,cyprus_mode:0});e.goToScene('senate_election');pick(e,'senate_election.results');assert.equal(Q.province_election_history.at(-1).group,event.group);assert.equal(Q.province_election_history.at(-1).year,event.year);}});
 test('Every real presidential result captures the selected president',()=>{for(const [section,name]of [['fahrikoruturk','Fahri Korutürk'],['farukgurler','Faruk Gürler'],['sunay','Cevdet Sunay']]){const e=fresh(),Q=e.state.qualities;e.goToScene('cumhurbaskanligi1.'+section);assert.equal(Q.senate_state.president1973,name);}});
 test('Old saves replace only provisional starting cohorts and preserve completed renewals',()=>{const Q=fresh().state.qualities;Object.assign(Q,{year:1973,month:10,week:2});senate.elect(Q);const s=Q.senate_state,history=JSON.stringify(Q.province_election_history),elected=Object.fromEntries(senate.data.provinces.filter(p=>p.group==='C').map(p=>[p.id,JSON.stringify(s.provinces[p.id])]));s.version=1;s.deathEvents=['İsmet İnönü'];s.president1973='Fahri Korutürk';for(const p of senate.data.provinces.filter(p=>p.group!=='C'))s.provinces[p.id]={AP:p.seats};senate.ensure(Q);assert.equal(s.version,2);for(const p of senate.data.provinces)assert.deepEqual(s.provinces[p.id],p.group==='C'?JSON.parse(elected[p.id]):p.initial);assert.equal(JSON.stringify(Q.province_election_history),history);assert.deepEqual(s.deathEvents,['İsmet İnönü']);assert.equal(s.president1973,'Fahri Korutürk');const frozen=JSON.stringify(Q);senate.ensure(Q);assert.equal(JSON.stringify(Q),frozen);});
 test('Senate dates wait for their specified half-month period',()=>{for(const event of senate.schedule){const Q=fresh().state.qualities;Object.assign(Q,{year:event.year,month:event.month,week:1});assert.equal(!!senate.due(Q),event.week===1);Q.week=2;assert.equal(senate.due(Q).group,event.group);}});
 test('Party displays follow the requested left-to-right order without changing seat inputs',()=>{
  const expected=['TKP','TEP','TSIP','TIP','SDP','KI','TBP','chp','CP','MP','CGP','AP','DP','IND','MSP','MHP'];
  assert.deepEqual(rules.partyDisplayOrder,expected);
  const reversed=expected.slice().reverse(),original=reversed.slice();
  assert.deepEqual(rules.orderedParties(reversed),expected);assert.deepEqual(reversed,original);
  assert.equal(rules.compareParties('CHP','chp'),0);assert.equal(rules.compareParties('MGP','CGP'),0);assert.equal(rules.compareParties('MNP','MSP'),0);assert.equal(rules.compareParties('TSİP','TSIP'),0);
  assert.deepEqual(rules.orderedParties(['Candidate B','Candidate A']),['Candidate B','Candidate A']);
  const Q=fresh().state.qualities;Q.socialist_left_formed=1;const before=JSON.stringify(Q),seats=Object.fromEntries(reversed.map(k=>[k,1]));
  const snap={year:1973,month:1,week:1,senateComposition:seats,senatePermanent:{mbk:0,former:[]},senateAppointed:0},saved=JSON.stringify(snap);
  const html=senate.chamberHtml(Q,snap);
  assert.deepEqual([...html.matchAll(/data-senate-group="elected" data-party="([^"]+)"/g)].map(m=>m[1]),expected);
  assert.equal(JSON.stringify(Q),before);assert.equal(JSON.stringify(snap),saved);
 });
 test('Dormant Socialist Left parties stay hidden in both chambers until the event fires',()=>{
  const Q=fresh().state.qualities,minor=['TKP','TEP','TSIP','SDP'];
  for(const k of minor){assert(!senate.assemblyHtml(Q).includes('>'+k+'</b>'));}
  const seats=Object.fromEntries(rules.partyDisplayOrder.map(id=>[id,1]));
  const data=Object.entries(seats).map(([id,seats])=>({id,seats})),before=JSON.stringify(data);
  assert(!rules.orderPartySeats(data,Q).some(p=>minor.includes(p.id)));
  Q.socialist_left_formed=1;
  assert.deepEqual(rules.orderPartySeats(data,Q).map(p=>p.id),rules.partyDisplayOrder);
  assert.equal(JSON.stringify(data),before);
  const visible=senate.assemblyHtml(Q);for(const label of ['TKP','TEP','TSİP','SDP'])assert(visible.includes('>'+label+'</b>'));
 });
 output('PASS: '+count+' Senate scenarios.');
});
