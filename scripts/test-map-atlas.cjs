const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert');
const {chromium}=require(process.env.ATLAS_PLAYWRIGHT||'playwright');
const repo=process.env.ATLAS_REPO||path.resolve(__dirname,'..'),root=path.join(repo,'out/html');
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep))return res.writeHead(403).end();try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{let browser;await new Promise(r=>server.listen(0,'127.0.0.1',r));try{
 browser=await chromium.launch({headless:true,...(process.env.ATLAS_CHROME?{executablePath:process.env.ATLAS_CHROME}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.waitForFunction(()=>window.dendryUI);
 await page.evaluate(()=>{HTMLMediaElement.prototype.play=()=>Promise.resolve();const e=dendryUI.dendryEngine;dendryUI.animate=false;dendryUI.fade_time=0;jQuery.fx.off=true;e.beginGame([1,2,3,4,5]);e.goToScene('root.start');e.goToScene('root.start_main');openProvinceElectionMap();});
 const map=page.locator('#province-election-overlay .province-map-canvas'),svg=map.locator('svg[data-raster]');
 await page.waitForFunction(()=>document.querySelectorAll('#province-election-overlay svg[data-raster] [data-province]').length===67,{},{timeout:60000});
 assert.deepEqual(await page.locator('.province-map-settings [data-atlas-mode]').evaluateAll(a=>a.map(n=>n.dataset.atlasMode)),['vanilla','physical']);
 const initial=await page.evaluate(async()=>{
  const g=await AnatolianProvinceRaster.load(),svg=document.querySelector('#province-election-overlay svg[data-raster]');
  const outline=svg.querySelector('.atlas-turkey-outline');
  assertOutline();
  function assertOutline(){
   if(!outline||svg.querySelectorAll('.atlas-turkey-outline').length!==1)throw Error('Missing national outline');
   if(getComputedStyle(outline).stroke!=='rgb(0, 0, 0)'||getComputedStyle(outline).pointerEvents!=='none')throw Error('Incorrect outline styling');
   if(outline.isPointInStroke(new DOMPoint(1000*1675/3115,450*1675/3115)))throw Error('A river is incorrectly included in the national outline');
   const provinceStyle=getComputedStyle(svg.querySelector('[data-province]'));if(provinceStyle.stroke!=='rgb(0, 0, 0)'||parseFloat(provinceStyle.strokeWidth)!==.8)throw Error('Province boundaries must be black at their original width');
   const ankara=g.regions.find(r=>r.id==='ankara'),eskisehir=g.regions.find(r=>r.id==='eskisehir'),points=new Set(ankara.path.split(/[MLZ]/).filter(Boolean));
   const shared=eskisehir.path.split(/[MLZ]/).filter(p=>points.has(p));
   if(!shared.length||shared.every(p=>outline.isPointInStroke(new DOMPoint(...p.split(' ').map(Number)))))throw Error('National outline incorrectly follows internal provincial borders');
  }
  for(const r of g.regions){const el=[...svg.querySelectorAll('[data-province],[data-country]')].find(p=>(p.dataset.province||p.dataset.country)===r.id);if(!el||!el.isPointInFill(new DOMPoint(...r.center)))throw Error('Incorrect region center: '+r.id);}
  return {state:JSON.stringify(dendryUI.dendryEngine.state.qualities),colors:[...svg.querySelectorAll('[data-province]')].map(p=>p.style.fill),paths:[...svg.querySelectorAll('[data-province]')].map(p=>p.getAttribute('d')),provinceIds:g.regions.filter(r=>!r.country).map(r=>r.id),countries:g.regions.filter(r=>r.country).map(r=>r.id),view:svg.getAttribute('viewBox')};
 });
 assert.equal(new Set(initial.provinceIds).size,67);
 // Hover strokes must use the clean exterior, while the original fill stays interactive.
 for(const id of ['ankara','Syria']){
  const country=id==='Syria',selector=country?'[data-country="Syria"]':'[data-province="ankara"]',region=map.locator(selector);
  await region.focus();
  const result=await svg.evaluate(async(svg,{id,country})=>{
   const g=await AnatolianProvinceRaster.load(),r=g.regions.find(r=>r.id===id),line=svg.querySelector('.atlas-region-hover path'),fill=svg.querySelector(country?'[data-country="Syria"]':'[data-province="ankara"]');
   return {exists:!!line,clean:line?.getAttribute('d')===r.outline,river:!country&&line.isPointInStroke(new DOMPoint(1000*1675/3115,450*1675/3115)),stroke:getComputedStyle(fill).stroke,width:parseFloat(getComputedStyle(fill).strokeWidth),highlight:getComputedStyle(line).stroke,highlightWidth:parseFloat(getComputedStyle(line).strokeWidth)};
  },{id,country});
  assert(result.exists&&result.clean);assert(!result.river);assert.equal(result.stroke,'rgb(0, 0, 0)');assert.equal(result.width,country?.6:.8);assert.equal(result.highlight,'rgb(232, 204, 132)');assert.equal(result.highlightWidth,2.2);
  await region.evaluate(el=>el.blur());
 }

 assert.deepEqual(initial.countries.slice().sort(),['Bulgaria','Cyprus','Greece','Iran','Iraq','Lebanon','Soviet Union','Syria','United Kingdom'].sort());
 assert(!await map.locator('image').evaluateAll(a=>a.some(i=>i.getAttribute('href').includes('poll-map-ids'))),'ID colors must remain offscreen');
 // Every original province panel keeps its votes and demographic model.
 for(const id of initial.provinceIds){
  const region=map.locator(`[data-province="${id}"]`);await region.focus();await region.press('Enter');
  assert.equal(await page.locator('.province-detail').count(),1,id);assert(await page.locator('.province-detail').textContent().then(t=>t.includes('Population and demographics')&&t.includes('Voting preferences by demographic')),id);
  await page.keyboard.press('Escape');assert(await region.evaluate(p=>p.classList.contains('atlas-selected')),id);
 }
 // Both disputed pairs in the first ID map must now be independently recognized.
 for(const id of ['eskisehir','erzincan'])assert(await map.locator(`[data-province="${id}"] title`).textContent());
 for(const name of initial.countries){
  const region=map.locator(`[data-country="${name}"]`);
  assert.equal(await region.getAttribute('fill'),await page.evaluate(name=>ColdWarGovernmentData.countries.find(c=>c.name===name).display_color,name),name+' shares its Cold War display color');await region.focus();
  const tip=page.locator('.province-country-tooltip');await tip.waitFor({state:'visible'});
  assert.equal(await tip.locator('strong').textContent(),name);
  const expected=await page.evaluate(name=>{const el=document.createElement('div');ColdWarGovernments.render(name,el);return el.textContent;},name);
  assert.equal(await tip.textContent(),expected,name+' shares the Cold War government tooltip');await region.evaluate(el=>el.blur());
 }
 const physical=page.locator('[data-atlas-mode="physical"]'),vanilla=page.locator('[data-atlas-mode="vanilla"]'),margin=page.locator('[data-atlas="margin"]'),labels=page.locator('[data-atlas="labels"]');
 assert.equal(await map.locator('.atlas-raster-physical').evaluate(p=>getComputedStyle(p).display),'none');
 await physical.click();assert.equal(await map.locator('.atlas-raster-physical').evaluate(p=>getComputedStyle(p).display),'inline');
 assert.equal(await map.locator('.atlas-raster-physical').evaluate(p=>getComputedStyle(p).filter),'contrast(2)');
 for(const selector of ['[data-province="ankara"]','[data-country="Syria"]']){
  await map.locator(selector).focus();
  assert.deepEqual(await map.locator('.atlas-region-hover path').evaluate(p=>({stroke:getComputedStyle(p).stroke,width:parseFloat(getComputedStyle(p).strokeWidth)})),{stroke:'rgb(232, 204, 132)',width:2.2});
  await map.locator(selector).evaluate(el=>el.blur());
 }

 await map.locator('[data-province="ankara"]').focus();assert(!await map.locator('.atlas-region-hover path').evaluate(p=>p.isPointInStroke(new DOMPoint(1000*1675/3115,450*1675/3115))));await map.locator('[data-province="ankara"]').evaluate(el=>el.blur());
 assert.deepEqual(await map.locator('[data-province]').evaluateAll(a=>a.map(p=>p.getAttribute('d'))),initial.paths);
 await margin.click();assert.notDeepEqual(await map.locator('[data-province]').evaluateAll(a=>a.map(p=>p.style.fill)),initial.colors);
 await vanilla.click();assert.equal(await map.locator('.atlas-raster-physical').evaluate(p=>getComputedStyle(p).display),'none');
 await margin.click();assert.deepEqual(await map.locator('[data-province]').evaluateAll(a=>a.map(p=>p.style.fill)),initial.colors);
 await labels.click();await page.waitForTimeout(100);
 assert.equal(await map.locator('.atlas-city').evaluateAll(a=>a.filter(p=>getComputedStyle(p).display!=='none').length),67);
 await labels.click();
 for(const mode of ['circular','ball']){await page.locator(`[data-atlas-seat="${mode}"]`).click();const counts=await map.locator('[data-seat-province]').evaluateAll(a=>a.map(p=>Number(p.dataset.seatTotal)));assert.equal(counts.reduce((a,b)=>a+b,0),450);assert.equal(counts.length,67);}
 await page.locator('[data-atlas-seat="none"]').click();assert.equal(await map.locator('[data-seat-province]').count(),0);
 assert.equal(await page.evaluate(()=>JSON.stringify(dendryUI.dendryEngine.state.qualities)),initial.state,'Map presentation must not modify campaign state');
 // Historical maps must use the election date for surrounding governments.
 await page.evaluate(()=>{const q=dendryUI.dendryEngine.state.qualities,s=JSON.parse(JSON.stringify(AnatolianProvinces.compute(q,true)));s.kind='general';s.year=1973;s.month=10;s.week=2;q.province_election_history.push(s);});
 await page.keyboard.press('Escape');await page.evaluate(()=>openProvinceElectionMap());
 await page.locator('.province-election-tab').filter({hasText:'1973 General'}).click();
 await map.locator('[data-country="Iran"]').focus();
 assert.equal(await page.locator('.province-country-tooltip').textContent(),await page.evaluate(()=>{const el=document.createElement('div');ColdWarGovernments.render('Iran',el,'1973-10-16');return el.textContent;}));
 await map.locator('[data-country="Iran"]').evaluate(el=>el.blur());
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:1050});await page.waitForTimeout(100);
  const bounds=await svg.boundingBox();assert(bounds.width>0);assert(bounds.x>=0&&bounds.x+bounds.width<=width+1,'Map fits viewport '+width);
  assert.equal(await svg.getAttribute('viewBox'),initial.view,'Map geometry is fixed across viewport sizes');
 }
 assert.deepEqual(errors,[]);console.log('PASS: aligned PNG atlas, all 67 province panels, nine Cold War country tooltips, history dates, margins, labels, seat modes, responsive fit and immutable campaign state.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
