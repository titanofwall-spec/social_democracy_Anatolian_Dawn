'use strict';
// Run with node scripts/export-game-variables.js after building the game.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const {collect, stateKeys} = require('./check.js');
require('../out/html/rules.js');
require('../out/html/cyprusgame/js/atilla-i.js');
require('../out/html/cyprusgame/js/campaign.js');
require('../out/html/cyprusgame/js/roadmap.js');
const lib = require('dendrynexus/lib/engine.js');
const noop = () => {};
const element = {remove:noop, style:{setProperty:noop}, appendChild:noop,
  insertAdjacentElement:noop, insertBefore:noop, setAttribute:noop,
  addEventListener:noop, offsetWidth:600,
  classList:{add:noop, remove:noop, toggle:noop},
  querySelector:()=>element, querySelectorAll:()=>[], getAttribute:()=>'',
  innerHTML:'', textContent:''};
global.document = {createElement:()=>({...element}), getElementById:()=>element,
  querySelector:()=>element, querySelectorAll:()=>[], addEventListener:noop, body:element};
global.Image = function(){return {...element};};
global.window = {};
global.d3 = null;
global.updateCyprusWidth = noop;
global.localStorage = {getItem:()=>null, setItem:noop};
const registered = new Set(JSON.parse(fs.readFileSync(path.join(__dirname,'state-keys.json'),'utf8')));
const type = value => value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
const escaped = text => String(text).replace(/\|/g,'&#124;').replace(/\r?\n/g,' ');
function walk(directory) {
  return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry => {
    const file = path.join(directory,entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
lib.convertJSONToGame(fs.readFileSync(path.join(root,'out/game.json'),'utf8'), (err,game) => {
  if (err) throw err;
  const uses = collect(game);
  for (const file of walk(path.join(root,'out/html'))) {
    if (!file.endsWith('.js') || path.basename(file)==='core.js') continue;
    const source = fs.readFileSync(file,'utf8');
    if (!/\bQ\s*[.\[]/.test(source)) continue;
    for (const key of stateKeys(source)) {
      if (!uses.has(key)) uses.set(key,new Set());
      uses.get(key).add(path.relative(root,file).replace(/\\/g,'/'));
    }
  }
  const engine = new lib.DendryEngine(new lib.NullUserInterface(),game);
  window.dendryUI = global.dendryUI = {dendryEngine:engine};
  const originalLog = console.log, errors = [];
  console.log = (...args) => {if(String(args[0]).startsWith('Error'))errors.push(args.join(' '));};
  try {
    engine.beginGame([1,2,3,4,5]);
    engine.goToScene('root.start');
    engine.goToScene('root.start_main');
  } finally { console.log = originalLog; }
  if(errors.length) throw new Error(errors.join('\n'));
  const initial = engine.state.qualities;
  const keys = [...new Set([...registered,...uses.keys(),...Object.keys(initial)])].sort();
  const dir = path.join(root,'reports');
  fs.mkdirSync(dir,{recursive:true});
  const records = keys.map(name => ({name, registered:registered.has(name),
    initialized:Object.hasOwn(initial,name),
    startingType:Object.hasOwn(initial,name)?type(initial[name]):null,
    ...(Object.hasOwn(initial,name)?{startingValue:initial[name]}:{}),
    references:[...(uses.get(name)||[])].sort()}));
  fs.writeFileSync(path.join(dir,'game-variables.txt'),keys.join('\n')+'\n');
  fs.writeFileSync(path.join(dir,'game-variables.json'),JSON.stringify(records,null,2)+'\n');
  fs.writeFileSync(path.join(dir,'game-starting-state.json'),JSON.stringify(initial,null,2)+'\n');
  const header = '# Game variable inventory\n\n'+
    `${keys.length} top-level gameplay state names: ${registered.size} registered names, `+
    `${Object.keys(initial).length} names initialized in a new game, and direct state references from compiled scenes and browser scripts. These sets overlap.\n\n`+
    'Scope: persistent gameplay state (`Q`, also called engine.state.qualities), not temporary JavaScript locals or constants. Includes registered names even when reserved, legacy, or currently unused. Identifiers retain their internal spelling; displayed faction and party names may differ.\n\n'+
    'Starting values are a representative new-game snapshot after root.start_main, before taking actions. Randomized values can vary. “Not initialized” means assigned later, a derived display value, reserved, or an unused registry entry; it does not mean zero.\n\n'+
    'Objects and arrays contain additional fields. game-starting-state.json includes their complete initialized contents; game-variables.json includes full starting values and reference locations. Event-created fields and dynamic dictionary entries can grow during play, so no fixed name list can enumerate every future nested key.\n\n'+
    '| Variable | Starting type | Starting value |\n| --- | --- | --- |\n';
  const rows = records.map(record => {
    const value = record.startingValue;
    const summary = !record.initialized ? 'Not initialized' :
      type(value)==='array' ? `Array (${value.length} entries; see JSON)` :
      value && typeof value==='object' ? `Object (${Object.keys(value).length} fields; see JSON)` :
      JSON.stringify(value);
    return `| \`${record.name}\` | ${record.startingType||'—'} | ${escaped(summary)} |`;
  });
  fs.writeFileSync(path.join(dir,'game-variables.md'),header+rows.join('\n')+'\n');
  console.log(JSON.stringify({total:keys.length,registered:registered.size,
    initialized:Object.keys(initial).length,referenced:uses.size,output:dir}));
});
