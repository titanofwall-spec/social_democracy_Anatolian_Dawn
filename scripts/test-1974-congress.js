const fs=require('fs'),path=require('path'),assert=require('assert'),R=require('../out/html/rules.js'),P=require('../out/html/peoples-sector.js'),lib=require('dendrynexus/lib/engine.js');
require('../out/html/cyprusgame/js/atilla-i.js');require('../out/html/cyprusgame/js/campaign.js');require('../out/html/cyprusgame/js/roadmap.js');
const noop=()=>{},node={remove:noop,style:{setProperty:noop},appendChild:noop, insertAdjacentElement:noop, insertBefore:noop,setAttribute:noop,addEventListener:noop,offsetWidth:600,classList:{add:noop,remove:noop,toggle:noop},querySelector:()=>node,querySelectorAll:()=>[],getAttribute:()=>'',innerHTML:'',textContent:''};global.document={createElement:()=>({...node}),getElementById:()=>node,querySelector:()=>node,querySelectorAll:()=>[],addEventListener:noop,body:node};global.Image=function(){return {...node};};global.window={};global.d3=null;global.updateCyprusWidth=noop;global.localStorage={getItem:()=>null,setItem:noop};
const output=console.log,errors=[];console.log=(...a)=>{if(String(a[0]).startsWith('Error'))errors.push(a.join(' '));};
lib.convertJSONToGame(fs.readFileSync(path.join(__dirname,'../out/game.json'),'utf8'),(err,game)=>{if(err)throw err;let count=0;
function test(title,f){errors.length=0;f();assert.deepEqual(errors,[]);count++;output('PASS '+title);}
function fresh(){const e=new lib.DendryEngine(new lib.NullUserInterface(),game);window.dendryUI=global.dendryUI={dendryEngine:e};e.beginGame([1,2,3,4,5]);e.goToScene('root.start');e.goToScene('root.start_main');Object.assign(e.state.qualities,{year:1974,month:1,week:1,CHP_in_government:1,economic_minister_party:'CHP',finance_minister_party:'CHP',agriculture_minister_party:'CHP',labor_minister_party:'CHP',budget:100,cyprus_mode:0});return e;}

const render=(e,id)=>JSON.stringify(e._makeDisplayContent(game.scenes[id].content,true));
function checkNames(e,after){
 e.goToScene('status');
 e.goToScene('status.the_party');
 const status=render(e,'status.the_party');
 const library=render(e,'library.factions');
 for(const text of [status,library]){
  for(const name of after?['Left Flank','Left of Center','Conciliationists']:['Republican Socialists','Left-wing Kemalists','Centrist Kemalists'])assert(text.includes(name),name);
  if(after)for(const name of ['Republican Socialists','Left-wing Kemalists','Centrist Kemalists'])assert(!text.includes(name),'Old name remains: '+name);
  assert.equal(text.includes('Yılmaz Alpaslan'),after);
  assert.equal(text.includes('Having played an instrumental role'),after);
  assert.equal(text.includes('Emerging in the aftermath of the 1972 Congress'),after);
  assert.equal(text.includes('Though united in their support for the present administration'),after);
 }
 const choices=JSON.stringify(e._compileChoices(game.scenes["shuffle_leadership.advisor_menu"]));
 for(const name of after?["Left Flank","Left of Center","Conciliationists"]:["Republican Socialists","Left-wing Kemalist","Centrist Kemalists"])assert(choices.includes(name),"Advisor choice: "+name);
 return status;
}
test('1974 congress date predicate accepts only December week two',()=>{
 const e=fresh(),Q=e.state.qualities;
 for(const [year,month,week,expected]of [[1974,11,2,false],[1974,12,1,false],[1974,12,2,true],[1975,12,2,false]]){
  Object.assign(Q,{year,month,week});assert.equal(e._runPredicate(game.scenes['74_congress'].viewIf),expected);
 }
});
test('Faction names and descriptions change when congress opens and persist after its choice',()=>{
 const e=fresh(),Q=e.state.qualities;
 assert.equal(Q.chp_1974_congress_held,0);checkNames(e,false);
 delete Q.chp_1974_congress_held;checkNames(e,false);
 Object.assign(Q,{year:1974,month:12,week:2});e.goToScene('74_congress');
 assert.equal(Q.chp_1974_congress_held,1);assert.equal(Q.third_worldists_enabled,1);
 checkNames(e,true);e.goToScene('74_congress.tw');checkNames(e,true);
 const saved=JSON.parse(JSON.stringify(e.state));const restored=fresh();restored.state=saved;checkNames(restored,true);
});
output('PASS '+count+' 1974 congress regression suites.');
});
