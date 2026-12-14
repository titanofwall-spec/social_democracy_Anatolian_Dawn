(function(root){'use strict';
const databaseName='anatolian-dawn-saves',storeName='saves';let database;
function open(){if(!database)database=new Promise((resolve,reject)=>{if(!root.indexedDB){reject(new Error('Database storage is unavailable.'));return;}const request=root.indexedDB.open(databaseName,1);request.onupgradeneeded=()=>request.result.createObjectStore(storeName,{keyPath:'key'});request.onsuccess=()=>{request.result.onversionchange=()=>{request.result.close();database=undefined;};resolve(request.result);};request.onerror=()=>{database=undefined;reject(request.error);};request.onblocked=()=>{database=undefined;reject(new Error('Another game tab is blocking save storage. Close it and retry.'));};});return database;}
async function transaction(mode,run){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction(storeName,mode);let result;try{result=run(tx.objectStore(storeName));}catch(error){tx.abort();reject(error);return;}tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error||new Error('Save storage failed.'));tx.onabort=()=>reject(tx.error||new Error('The save was not committed.'));});}
function legacy(ui,slot){const key=ui.save_prefix+'_'+slot,data=root.localStorage.getItem(key);return data?{key,data,timestamp:root.localStorage.getItem(ui.save_prefix+'_timestamp_'+slot)||''}:null;}
async function read(ui,slot){let record;try{const db=await open();record=await new Promise((resolve,reject)=>{const request=db.transaction(storeName).objectStore(storeName).get(ui.save_prefix+'_'+slot);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}catch(error){const old=legacy(ui,slot);if(old)return old;throw error;}return record||legacy(ui,slot);}
// Read a visible page (or autosave rotation) in one transaction. No save data is cached.
async function readMany(ui,slots){let records;try{const db=await open();records=await new Promise((resolve,reject)=>{const tx=db.transaction(storeName),store=tx.objectStore(storeName),rows=new Array(slots.length);slots.forEach((slot,i)=>{const request=store.get(ui.save_prefix+'_'+slot);request.onsuccess=()=>{rows[i]=request.result;};});tx.oncomplete=()=>resolve(rows);tx.onerror=()=>reject(tx.error||new Error('Save storage read failed.'));tx.onabort=()=>reject(tx.error||new Error('Save storage read was interrupted.'));});}catch(error){return slots.map(slot=>{const old=legacy(ui,slot);if(old)return old;throw error;});}return slots.map((slot,i)=>records[i]||legacy(ui,slot));}
function install(ui){if(ui._durableSavesInstalled)return;ui._durableSavesInstalled=true;let queue=Promise.resolve(),lastError='',population=0;
 const engine=ui.dendryEngine;
 const restoreState=engine.setState;
 const removedScene=id=>typeof id==='string'&&/^(?:inonuresignation|nuribayar|cumhurbaskanligi1|naimtalu|semihsencer|TIP_goals(?:_followup)?|(?:TIP_)?vote_of_no_confidence|coalition_affairs|dealing_with_toleration|set_next_election_time|national_elections\.(?:left_coalition|forward|ecevitleft|kirikoglu|no_govt(?:_goals|_2)?|majority|trap|socialism|right_coalition(?:_sure|_2|_post_chp)?|new_elections_chp|bye))(?:\.|$)/.test(id);
 engine.setState=function(state){
  const main=state.qualities.difficulty<0?'main.main_easy':'main';
  const Q=state.qualities;
  root.AnatolianMemorandum?.migrate(Q,state.visits);
  root.AnatolianPresidency?.state(Q);
  const campaignEnded=Q.started===1&&Number(Q.year)>1981&&!state.gameOver;
  const retiredCabinet=Q.TIP_in_government||Q.in_left_front||Q.in_popular_front;
  if(retiredCabinet){
   root.AnatolianRules.resetCabinet(Q);
   Q.I_in_government=1;
   delete Q.coalition_formation;
  }
  Q.CHP_toleration=0;
  const returnToMain=removedScene(state.sceneId)||(retiredCabinet&&/^national_elections\./.test(state.sceneId));
  if(returnToMain) state.sceneId=main;
  if(removedScene(state.prevSpecialSceneId)) state.tempCurrentContent=[];
  for(const key of ['sceneId','prevSceneId','prevTopSceneId','prevSpecialSceneId','jumpSceneId']){
   if(removedScene(state[key])) state[key]=main;
  }
  for(const hand of Object.values(state.currentHands||{})){
   for(let i=hand.length-1;i>=0;i--) if(removedScene(hand[i]?.id)) hand.splice(i,1);
  }
  if(returnToMain) state.currentContent=[];
  if(campaignEnded){
   state.sceneId='post_event';
   state.currentContent=[];
   state.tempCurrentContent=[];
   state.prevSpecialSceneId=null;
   state.jumpSceneId=null;
  }
  const result=restoreState.call(this,state);
  if(campaignEnded) this.goToScene('post_event');
  else if(returnToMain&&!this.isGameOver()) this.goToScene(main);
  return result;
 };
 ui.max_slots=100;ui.savePage=0;ui.showAutosaves=false;
 const ids=()=>Array.from({length:10},(_,i)=>String(ui.savePage*10+i)).concat(['a0','a1','a2','a3','a4']);
 function layout(){const table=document.getElementById('saves_table');if(!table)return;const old=table.querySelector('#save-slot-rows');if(old)old.remove();else Array.from(table.querySelectorAll('tr')).filter(row=>row.querySelector('.save_button')).forEach(row=>row.remove());const body=document.createElement('tbody');body.id='save-slot-rows';
const toggleRow=document.createElement('tr'),toggleCell=document.createElement('td'),toggle=document.createElement('button');
toggleCell.colSpan=5;toggle.type='button';toggle.className='b';toggle.id='save-autosaves-toggle';toggle.style.cssText='font-size:.85em;padding:3px 8px';
toggle.setAttribute('aria-controls','save-autosave-a0 save-autosave-a1 save-autosave-a2 save-autosave-a3 save-autosave-a4');
function syncAutosaves(){
toggle.setAttribute('aria-expanded',String(ui.showAutosaves));toggle.textContent=(ui.showAutosaves?'▾ Hide autosaves':'▸ Show autosaves')+' (5)';
body.querySelectorAll('.save-autosave-row').forEach(row=>{row.hidden=!ui.showAutosaves;row.style.display=ui.showAutosaves?'':'none';});
}
toggle.onclick=()=>{ui.showAutosaves=!ui.showAutosaves;syncAutosaves();};toggleCell.appendChild(toggle);toggleRow.appendChild(toggleCell);body.appendChild(toggleRow);
for(const slot of ['a0','a1','a2','a3','a4',...Array.from({length:10},(_,i)=>String(ui.savePage*10+i))]){const row=document.createElement('tr');if(slot[0]==='a'){row.className='save-autosave-row';row.id='save-autosave-'+slot;row.hidden=!ui.showAutosaves;row.style.display=ui.showAutosaves?'':'none';}row.innerHTML='<td>'+(slot[0]==='a'?'Auto-'+slot.slice(1):'Slot '+(Number(slot)+1))+'</td><td><button class="b save_button" id="save_button_'+slot+'" disabled>Loading…</button></td><td><button class="b delete_button" id="delete_button_'+slot+'" disabled>Delete</button></td><td class="save_info" id="save_info_'+slot+'"></td><td><button class="b export_button" id="export_button_'+slot+'" disabled>Export</button></td>';body.appendChild(row);}syncAutosaves();table.insertBefore(body,table.querySelector('tbody'));let nav=document.getElementById('save-page-navigation');if(!nav){nav=document.createElement('tfoot');nav.id='save-page-navigation';nav.innerHTML='<tr><td colspan="5" style="text-align:right"><button class="b" id="save-page-previous" aria-label="Previous save page">&#9664;</button> <span id="save-page-label"></span> <button class="b" id="save-page-next" aria-label="Next save page">&#9654;</button></td></tr>';table.appendChild(nav);}document.getElementById('save-page-label').textContent='Page '+(ui.savePage+1)+' / 10';for(const [id,delta]of [['save-page-previous',-1],['save-page-next',1]]){const button=document.getElementById(id);button.disabled=ui.savePage+delta<0||ui.savePage+delta>9;button.onclick=()=>{ui.savePage+=delta;layout();ui.populateSaveSlots();};}}
 const originalShow=ui.showSaveSlots;ui.showSaveSlots=function(){if(!ui.dendryEngine.state.disableSaves)layout();return originalShow.call(ui);};
 function status(text,error){let el=document.getElementById('save-status');if(!el){const table=document.getElementById('saves_table');el=document.createElement(table?'caption':'p');el.id='save-status';el.setAttribute('role','status');el.style.cssText='caption-side:top;padding:8px;background:var(--content-bg-color);color:var(--text-color);border:1px solid var(--border-color);text-align:left';(table||document.getElementById('save'))?.prepend(el);}el.textContent=text;el.setAttribute('aria-live',error?'assertive':'polite');}
 function failure(error){const message='The game could not save. Your previous saves have been kept. '+(error?.message||'Please try again.');status(message,true);if(lastError!==message){lastError=message;root.alert(message);}return false;}
 function serialize(){return JSON.stringify(ui.dendryEngine.getExportableState());}
 function entry(slot,data){return {key:ui.save_prefix+'_'+slot,data,timestamp:ui.dendryEngine.state.sceneId+'\n('+new Date().toLocaleString(undefined,ui.DateOptions)+')'};}
 function schedule(task){const result=queue.then(task);queue=result.catch(()=>{});return result;}
 function removeLegacy(slot){try{root.localStorage.removeItem(ui.save_prefix+'_'+slot);root.localStorage.removeItem(ui.save_prefix+'_timestamp_'+slot);}catch(error){/* The committed database copy remains authoritative. */}}
 ui.populateSaveSlots=async function(){const version=++population;try{const slots=ids(),rows=await readMany(ui,slots);if(version!==population)return;slots.forEach((slot,i)=>{const record=rows[i],button=document.getElementById('save_button_'+slot),info=document.getElementById('save_info_'+slot),del=document.getElementById('delete_button_'+slot),exp=document.getElementById('export_button_'+slot);if(!button||!info)return;info.textContent=record?record.timestamp:'Empty';button.disabled=false;button.textContent=record?'Load':'Save';button.onclick=()=>record?ui.loadSlot(slot):ui.saveSlot(slot);if(del){del.disabled=!record;del.onclick=()=>ui.deleteSlot(slot);}if(exp){exp.disabled=!record;exp.onclick=()=>ui.exportSlot(slot);}});}catch(error){failure(error);}};
 ui.saveSlot=function(slot){let record;try{record=entry(slot,serialize());}catch(error){return Promise.resolve(failure(error));}const button=document.getElementById('save_button_'+slot);if(button){button.disabled=true;button.textContent='Saving…';}status('Saving…');return schedule(async()=>{try{await transaction('readwrite',store=>store.put(record));removeLegacy(slot);lastError='';status('Saved.');await ui.populateSaveSlots();return true;}catch(error){if(button){button.disabled=false;button.textContent='Save';}const result=failure(error);await ui.populateSaveSlots();return result;}});};
 ui.autosave=function(){let record,calendar,month;try{const Q=ui.dendryEngine.state.qualities;month=Number(Q.year)*12+Number(Q.month)-1;if(Number.isFinite(month)&&!Q.save_autosave_calendar)Q.save_autosave_calendar={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),start:month};calendar=Q.save_autosave_calendar;record=entry('a0',serialize());}catch(error){return Promise.resolve(failure(error));}return schedule(async()=>{try{const saved=await readMany(ui,['a0','a2','a3','a4']),previous=saved[0],timed=[];if(calendar&&Number.isFinite(month)){for(const [slot,interval]of [['a2',2],['a3',4],['a4',6]]){const old=saved[['a0','a2','a3','a4'].indexOf(slot)],last=old?.calendarId===calendar.id&&old.gameMonth<=month?old.gameMonth:calendar.start;if(month-last>=interval)timed.push({...record,key:ui.save_prefix+'_'+slot,calendarId:calendar.id,gameMonth:month});}}await transaction('readwrite',store=>{if(previous)store.put({...previous,key:ui.save_prefix+'_a1'});store.put(record);timed.forEach(item=>store.put(item));});removeLegacy('a0');if(previous)removeLegacy('a1');timed.forEach(item=>removeLegacy(item.key.slice(ui.save_prefix.length+1)));return true;}catch(error){return failure(error);}});};
 ui.quickSave=function(){let record;try{record=entry('q',serialize());}catch(error){return Promise.resolve(failure(error));}return schedule(async()=>{try{await transaction('readwrite',store=>store.put(record));removeLegacy('q');status('Saved.');root.alert('Saved.');return true;}catch(error){return failure(error);}});};
 async function load(slot){try{await queue;const record=await read(ui,slot);if(!record){root.alert('No save available.');return false;}const state=JSON.parse(record.data);ui.dendryEngine.setState(state);if(root.AnatolianRules?.migrateStateAliases)root.AnatolianRules.migrateStateAliases(ui.dendryEngine.state.qualities);ui.hideSaveSlots();root.alert('Loaded.');return true;}catch(error){status('Could not load this save: '+error.message,true);root.alert('Could not load this save: '+error.message);return false;}}
 ui.loadSlot=load;ui.quickLoad=()=>load('q');
 ui.deleteSlot=slot=>schedule(async()=>{try{await transaction('readwrite',store=>store.delete(ui.save_prefix+'_'+slot));removeLegacy(slot);status('Save deleted.');await ui.populateSaveSlots();return true;}catch(error){return failure(error);}});
 ui.exportSlot=async function(slot){try{await queue;const record=await read(ui,slot);if(!record){root.alert('No save available.');return false;}const url=URL.createObjectURL(new Blob([record.data],{type:'text/plain'})),a=document.createElement('a');a.href=url;a.download='save.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;}catch(error){return failure(error);}};
 // Keep the existing menus and save-file format, including old localStorage slots.
 root.showSaveSlots=()=>ui.showSaveSlots();root.quickSave=()=>ui.quickSave();root.quickLoad=()=>ui.quickLoad();
 ui.waitForSaves=()=>queue;
}
root.AnatolianSaveStorage={install,databaseName};
})(globalThis);
