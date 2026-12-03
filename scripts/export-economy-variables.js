'use strict';
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'reports');
const inventory=JSON.parse(fs.readFileSync(path.join(dir,'game-variables.json'),'utf8'));
const initial=JSON.parse(fs.readFileSync(path.join(dir,'game-starting-state.json'),'utf8'));
const baseline=require('../economy/baseline.js');
const passives=require('../economy/ministry-passives.js');
const {stateKeys}=require('./check.js');
// These selections describe the economic meaning of state, rather than including
// every political variable that happens to be referenced by an economic card.
const groups=[
 ['Economic indicators and health',/^(economic_growth|economy_health|health_economy|calculate_economy|apply_economy|inflation|unemployed|unemployment_(modifier|score)|growth_(modifier|score)|black_market_risk|strike_unrest_risk|systemic_crisis_mode|economic_records|last_economy)/],
 ['Public finances, tax and monetary policy',/^(budget$|yearly_budget$|income$|central_bank_|lower_tax_rates$|upper_tax_rates$|tariffs$|capital_strike_progress$|fiscal_policy_timer$|cutspending_timer$|emergency_cuts_timer$|vergidilimii$|speculativee$|avans_timer$)/],
 ['Foreign exchange, debt, trade and economic shocks',/^(forex_|external_|import_cover_|imf_agreement$|Standby$|Tiger$|tiger_\d+_effect_applied$|oil($|_)|crisis_|cyprus_(economic_sanctions_active|embargo_applied|immediate_sanction_applied)$|armsembargo$|hashas_done$|poppy_harvestation$)/],
 ['Agriculture, industry and investment',/^(agricultural_|agriculture_modifier$|industrial_(change|index|production|policy|cards)|industry_modifier$|land_|landreform_done$|rural_(land_reform_policy|policy)$|east_agri_done$|koykent_|koykenttt$|koykentegitimm$|natural_resources_policy$|onat_kit_restructuring$|kitt$|electronicc$|industryy$|demiryoluu$|yatirimm$|capacityy$|MKE$|aselsann$|tradee$|economic_(policy_timer|plan|expansion)$|economicaction$|economicreform$|public_works_(adopted|implemented|support)$|works_program$|nationaliz|nationall$|moderate_plan_|moderationn$|province_(development|investments)$|municipal_development$)/],
 ['Cooperatives, ownership and economic democracy',/^(cooperative|peoples_sector_|ps_|economic_democracy($|_)|factory_takeovers$|works_councils$|workplace_democracy_status$|socializations$|iyak_established$)/],
 ['Employment, labor, welfare and living standards',/^(minimum_wage_|unemployment_insurance_|labor_(affairs|dissent)|labour_rights_reform$|working_rights_promise$|lockout_promise$|lokavtt$|ikincilgrevv$|union_(reform|timer|visit_timer)$|unions_independent$|welfare($|_)|social_welfare_timer$|workplace_safety_status$|healthinspectionss$|social_(equal_pay|female_workforce)$|maternityy?$|(?:workers|rural|capitalists|petty_bourgeoisie|state_employees|kurds|alevis)_qol$)/],
 ['Ministry assignments and economic policy goals',/^(?:economic|finance|industrial|agriculture|trade|labor|energy|public_works)_(?:minister(?:_party)?|goal(?:_completed)?)$|^economy_goal(?:_completed)?$/],
 ['Cabinet inputs to economic passive effects',/^(?:education|foreign|defense|interior|justice)_minister(?:_party)?$|^prime_minister(?:_party)?$/],
 ['Macro model controls and internal state',/^macro_/]
];
const chosen=inventory.flatMap(record=>{
 const match=groups.find(([,pattern])=>pattern.test(record.name));
 return match?[{...record,category:match[0]}]:[];
});
const topNames=new Set(chosen.map(v=>v.name));
const contextOnly=new Set(['year','month','started','prime_minister','prime_minister_party','CHP_in_government','I_in_government','president','parties','difficulty','time']);
// Ensure direct numerical inputs read by the monthly runtime are not missed.
for(const name of stateKeys(fs.readFileSync(path.join(root,'economy/runtime.js'),'utf8'))){
 if(topNames.has(name)||contextOnly.has(name))continue;
 const record=inventory.find(v=>v.name===name);
 if(record){chosen.push({...record,category:'Other direct economic model inputs'});topNames.add(name);}
}
chosen.sort((a,b)=>a.name.localeCompare(b.name,'en'));
const nested=new Map();
function flatten(value,prefix,target){
 if(value&&typeof value==='object'){
  const entries=Array.isArray(value)?value.map(v=>['[]',v]):Object.entries(value);
  if(!entries.length)target.set(prefix,value);
  for(const [key,child]of entries)flatten(child,key==='[]'?prefix+'[]':prefix+'.'+key,target);
 }else if(!target.has(prefix))target.set(prefix,value);
}
for(const record of chosen)if(record.startingValue&&typeof record.startingValue==='object')flatten(record.startingValue,record.name,nested);
// This container is created only after the first completed calendar year.
nested.set('macro_model.lastCalendarYear',null);
const paths=[...new Set([...chosen.map(v=>v.name),...nested.keys()])].sort();
const parameters={initial:baseline.initial,defaults:baseline.defaults,settings:baseline.settings,
 importCoefficients:baseline.importCoefficients,ministryInputFields:passives.inputFields,
 ministryProfiles:passives.profiles};
fs.writeFileSync(path.join(dir,'economy-variables.txt'),paths.join('\n')+'\n');
fs.writeFileSync(path.join(dir,'economy-variables.json'),JSON.stringify({scope:'Economic gameplay state and initialized nested model fields; [] denotes any history/array entry.',variables:chosen,nestedPaths:[...nested.keys()].sort()},null,2)+'\n');
fs.writeFileSync(path.join(dir,'economy-model-parameters.json'),JSON.stringify(parameters,null,2)+'\n');
const esc=s=>String(s).replace(/\|/g,'&#124;').replace(/\r?\n/g,' ');
const summarize=r=>!r.initialized?'Not initialized':r.startingValue&&typeof r.startingValue==='object'?'See JSON':JSON.stringify(r.startingValue);
let md='# Economy variable inventory\n\n'+`${chosen.length} top-level economic state names and ${nested.size} nested paths (${paths.length} distinct names/paths in economy-variables.txt).\n\n`+
 'Includes economic indicators, fiscal and monetary controls, trade/debt, agricultural and industrial policies, ownership, labor and welfare, relevant ministry assignments, and the monthly macro model. Excludes party polling, seats, faction strength, party funds (resources), and general election/security variables. Shared calendar and government-state dependencies are omitted; cabinet assignments are retained because they select economic passive effects.\n\n'+
 'Initial values come from the previously exported new-game snapshot. A name can be reserved, legacy, derived, or initialized only later. Inclusion does not imply that changing it currently affects an equation. Nested paths use [] for any array/history entry; history fields have different values in different months. Event-created dictionaries can grow beyond the initial paths listed here.\n\n'+
 'economy-model-parameters.json separately provides fixed baseline/calibration settings and ministry passive-effect profiles; these are configuration, not top-level gameplay state. Ministry input keys map to equation inputs, for example a → savingsRate and loan → longLoanBonus.\n\n';
for(const category of [...groups.map(([title])=>title),'Other direct economic model inputs']){
 const records=chosen.filter(v=>v.category===category);if(!records.length)continue;
 md+='## '+category+'\n\n| Variable | Starting type | Starting value |\n| --- | --- | --- |\n'+records.map(r=>`| \`${r.name}\` | ${r.startingType||'—'} | ${esc(summarize(r))} |`).join('\n')+'\n\n';
}
md+='## Nested economic state fields\n\nThese fields belong to the objects above; they are not additional top-level Q variables.\n\n'+[...nested.keys()].sort().map(p=>'- `'+p+'`').join('\n')+'\n';
md+='\n## Ministry passive-effect input mapping\n\n| Passive key | Equation input |\n| --- | --- |\n'+Object.entries(passives.inputFields).map(([a,b])=>`| \`${a}\` | \`${b}\` |`).join('\n')+'\n\n`kappa` is accepted only at zero and has no active equation in the current ministry passive implementation.\n';
fs.writeFileSync(path.join(dir,'economy-variables.md'),md);
console.log(JSON.stringify({topLevel:chosen.length,nested:nested.size,totalPaths:paths.length,
 otherDirectInputs:chosen.filter(v=>v.category==='Other direct economic model inputs').map(v=>v.name),files:['economy-variables.txt','economy-variables.md','economy-variables.json','economy-model-parameters.json']}));
