// Installed PNG atlas assets, controls, cache versions and legacy province identity.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const file=rel=>fs.readFileSync(path.join(root,rel));
const text=rel=>file(rel).toString('utf8');
require('../out/html/data/province-data.js');
for(const kind of ['base','ids','physical','sea']){
 const png=file('out/html/img/poll-map-'+kind+'.png');
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16),3115);assert.equal(png.readUInt32BE(20),1611);
}
assert.equal(globalThis.AnatolianProvinceData.provinces.find(p=>p.id==='icel').name,'Silifke');
assert(globalThis.AnatolianProvinceData.svg.includes('aria-label="Silifke"'),'SVG province aria-label must say Silifke');
const map=text('out/html/province-map.js'),css=text('out/html/province-map.css');
const match=map.match(/const major=(\[[^;]+\]);/);assert(match,'Priority label set missing');
const names=JSON.parse(match[1]);
assert.deepEqual(names,['edirne','istanbul','canakkale','bursa','kocaeli','izmir','mugla','antalya','icel','adana','hatay','afyon','konya','ankara','zonguldak','sinop','trabzon','sivas','malatya','tunceli','diyarbakir','erzurum','kars','van']);
for(const control of ['data-atlas="labels"','data-atlas="margin"','data-atlas-mode="vanilla"','data-atlas-mode="physical"'])assert(map.includes(control),'Player control missing: '+control);
for(const term of ['AnatolianMapEditor','map-design-editor','me-canvas'])assert(!map.includes(term),'Editor reference in player map: '+term);
for(const mode of ['political','combined'])assert(!map.includes('data-atlas-mode="'+mode+'"'),'Retired appearance control still present: '+mode);
assert(css.includes('.atlas-mode-physical .atlas-raster-physical'));
const colorIds=JSON.parse(map.match(/const provinceColorIds=([^;]+);/)[1]);
assert.equal(Object.keys(colorIds).length,67);assert.equal(new Set(Object.values(colorIds)).size,67);
for(const p of globalThis.AnatolianProvinceData.provinces)assert(colorIds[p.id],'Missing ID for '+p.name);
assert(!css.includes('.me-canvas'),'Editor-only CSS still shipped');
for(const rel of ['out/html/map-editor.js','out/html/map-editor.css','scripts/test-map-editor.cjs','scripts/test-map-images.cjs','docs/MAP_DESIGN_STUDIO.md'])assert(!fs.existsSync(path.join(root,rel)),'Admin editor file still present: '+rel);
for(const rel of ['out/html/index.html','scripts/build.js'])assert(!text(rel).includes('map-editor'),'Admin editor include still present: '+rel);
const scripts=JSON.parse(text('package.json')).scripts;
assert(!('test:map-editor' in scripts)&&!('test:map-images' in scripts));
console.log('PASS: 4 aligned PNG atlas layers, 67 unique province IDs, Vanilla/Physical controls and original province identities.');

// Cached country definitions must never outlive the matching globe renderer.
const digest=rel=>require('node:crypto').createHash('sha256').update(file('out/html/'+rel)).digest('hex').slice(0,12);
const html=text('out/html/index.html');
for(const match of html.matchAll(/src="(cold-war-[a-z-]+\.js)\?v=([^"]+)"/g)){
 assert.equal(match[2],digest(match[1]),'Stale globe script: '+match[1]);
}
for(const name of ['cold-war-map.js','cold-war-modes.js']){
 const refs=[...text('out/html/'+name).matchAll(/(img\/cold-war-[a-z-]+\.png)\?v=([a-z0-9]+)/g)];
 assert(refs.length,'Missing globe texture versions in '+name);
 for(const match of refs)assert.equal(match[2],digest(match[1]),'Stale globe texture: '+match[1]);
}
console.log('PASS: globe country registry, lighting and texture URLs match their build contents.');

const mapAssets=[...map.matchAll(/(img\/poll-map-[a-z]+\.png)\?v=([a-f0-9]+)/g)];
assert.equal(mapAssets.length,4);
for(const match of mapAssets)assert.equal(match[2],digest(match[1]),'Stale election map image: '+match[1]);
