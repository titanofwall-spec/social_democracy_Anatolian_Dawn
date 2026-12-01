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




 test('Every difficulty has four drawn slots and two permanent desk choices',()=>{for(const difficulty of [-1,0,1,2]){const e=fresh({difficulty}),Q=e.state.qualities;Object.assign(Q,{CHP_in_government:1,in_CHP_majority:1,prime_minister_party:'CHP',municipality_timer:0,municipality_control_level:2});for(const id of ['main','main.main_easy']){assert.equal(game.scenes[id].maxCards,4);const choices=e._compileChoices(game.scenes[id]);assert(choices.some(c=>c.id==='cabinet'));assert(choices.some(c=>c.id==='municipalities'));}assert(game.scenes.municipalities.isPinnedCard);assert(!game.scenes.municipalities.tags?.includes('govt_affairs'));assert(!game.scenes.cabinet.tags?.includes('advisor'));assert(game.scenes.cabinet.cardImage);Q.in_CHP_majority=0;Q.chp_seats=143;assert(!e._runPredicate(game.scenes.cabinet.viewIf,true));}});
 test('Removed cards cannot be drawn',()=>{for(const id of ['peoples_party','peoples_party_campaigning','democratic_left_movement','social_welfare','coalition_affairs','dealing_with_toleration'])assert(!game.scenes[id],id);});
 test('Starting Kurdish pools are seven percent consciousness, two percent radicalism and zero paramilitarism',()=>{const Q=fresh().state.qualities;assert.equal(Q.kurdish_issue_consciousness,.07);assert.equal(Q.kurdish_issue_radicalism,.02);assert.equal(Q.kurdish_issue_paramilitarism,0);});
 test('Municipal return refunds opening and keeps the permanent card available',()=>{const e=fresh(),Q=e.state.qualities;Object.assign(Q,{municipality_timer:0,month_actions:0,municipality_control_level:2,cyprus_mode:0});e.playPinnedCard('municipalities');assert.equal(Q.municipality_timer,6);assert.equal(Q.month_actions,1);pick(e,'municipalities.back_to_main');assert.equal(Q.municipality_timer,0);assert.equal(Q.month_actions,0);assert(!Q.card_pending);});
 test('The five original eastern crime operations drive all four display levels',()=>{const e=fresh(),Q=e.state.qualities;Object.assign(Q,{eastern_crime:5,police_loyalty:.8,police_strength:500,police_militancy:1});assert(AnatolianSocialIssues.html(Q,'kurdish').includes('Rampant'));for(let i=0;i<5;i++){assert(e._runPredicate(game.scenes['police.easterncrime'].chooseIf,true));e.goToScene('police.easterncrime');assert.equal(Q.eastern_crime,4-i);}assert(AnatolianSocialIssues.html(Q,'kurdish').includes('Safety Enforced'));assert(!e._runPredicate(game.scenes['police.easterncrime'].chooseIf,true));});
 test('Four KMD prosecutions progressively reduce losses and close both activities',()=>{for(let level=0;level<=4;level++){const e=fresh(),Q=e.state.qualities;Q.kmd_prosecutions=level;const old=Q.rural_chp;e.goToScene('komunizmlemucadeledernegi.debuff');assert(Math.abs(old-Q.rural_chp-2*(1-level/4))<1e-9);assert.equal(e._runPredicate(game.scenes['judiciary.KMD'].chooseIf,true),level<4);assert.equal(e._runPredicate(game.scenes.komunizmlemucadeledernegi.viewIf,true),level<4);}});
 test('Discard and navigation alone do not make a card playable',()=>{const e=fresh(),C=AnatolianCardActions;e.game.scenes.only_decline={id:'only_decline',isCard:true,options:[{id:'@only_decline.root',title:'Take no action for now.'}]};e.game.scenes['only_decline.root']={id:'only_decline.root',onArrival:[function(){}]};assert(!C.available(e,'only_decline'));});
 test('Compositions are grouped and abbreviated without changing party seat totals',()=>{const Q=fresh().state.qualities;Q.IND_seats=10;Q.senate_state.provinces.ankara={IND:7};const html=senate.assemblyHtml(Q),sen=senate.html(Q);const rows=[...html.matchAll(/<dt><b[^>]*>([^<]+)<\/b><\/dt><dd>(\d+)<\/dd>/g)].map(([,name,value])=>[name,Number(value)]);assert.equal(rows.find(([name])=>name==='CHP')[1],Q.chp_seats);assert.equal(rows.find(([name])=>name==='AP')[1],Q.AP_seats);assert.equal(rows.find(([name])=>name==='Ind')[1],10);assert.equal(rows.reduce((n,[,value])=>n+value,0),450);assert(html.includes('tbmm-assembly-graph'));assert(sen.includes('tbmm-senate-graph'));assert.equal((sen.match(/data-senate-group="elected"/g)||[]).length,Object.values(senate.totals(Q)).reduce((n,v)=>n+v,0));assert(!sen.slice(sen.indexOf('<dl class="tbmm-seats">')).includes('Independents'));assert(AnatolianSocialIssues.html(Q,'kurdish').includes('Eastern Development'));});

 test('Demographic polls keep every party paired with its percentage in seven labeled groups',()=>{
  const Q=fresh().state.qualities,html=rules.demographicPollHtml(Q);
  assert.deepEqual([...html.matchAll(/<h3>(.*?)<\/h3>/g)].map(m=>m[1]),['Rural','Workers','Petty bourgeoisie','State employees','Capitalists','Alevis','Kurdish population']);
  const groups=html.split('<section class="demographic-poll-group">').slice(1);
  for(const group of groups){
   const cells=[...group.matchAll(/<div class="demographic-poll-item(?: demographic-poll-item-wide)?">/g)];
   const values=[...group.matchAll(/<span class="demographic-poll-value">(\d+\.\d+%)<\/span>/g)];
   assert(cells.length>=7);assert.equal(cells.length,values.length);
  }
  assert(groups[0].includes('<span class="demographic-poll-party">CHP</span><span class="demographic-poll-value">'+Number(Q.rural_chp_display).toFixed(3)+'%</span>'));
  Q.socialist_left_formed=1;
  const bloc=rules.demographicPollHtml(Q);
  assert.equal((bloc.match(/demographic-poll-item-wide/g)||[]).length,7);
  assert(bloc.includes('mytooltiptext'));assert(bloc.includes('Socialist Left'));
 });
 output('PASS: '+count+' desk and menu scenarios.');
});

