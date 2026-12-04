'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),vm=require('vm'),crypto=require('crypto');
// Decode the lossless 8-bit, non-interlaced PNG formats used by the installed maps.
// Raster files are read only; no image is resized, re-encoded or changed.
function png(buffer){
 if(buffer.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Expected PNG');
 const width=buffer.readUInt32BE(16),height=buffer.readUInt32BE(20),depth=buffer[24],kind=buffer[25];
 if(depth!==8||buffer[28]!==0||![2,3,6].includes(kind))throw Error('Unsupported map PNG encoding');
 const chunks=[];let palette,alpha;
 for(let offset=8;offset<buffer.length;){const n=buffer.readUInt32BE(offset),type=buffer.toString('ascii',offset+4,offset+8),data=buffer.subarray(offset+8,offset+8+n);if(type==='IDAT')chunks.push(data);if(type==='PLTE')palette=data;if(type==='tRNS')alpha=data;offset+=n+12;}
 const bpp=kind===6?4:kind===2?3:1,stride=width*bpp,raw=zlib.inflateSync(Buffer.concat(chunks)),scan=Buffer.alloc(stride*height);
 const paeth=(a,b,c)=>{const p=a+b-c,da=Math.abs(p-a),db=Math.abs(p-b),dc=Math.abs(p-c);return da<=db&&da<=dc?a:db<=dc?b:c;};
 for(let y=0;y<height;y++){const filter=raw[y*(stride+1)],start=y*stride;for(let x=0;x<stride;x++){const a=x>=bpp?scan[start+x-bpp]:0,b=y?scan[start+x-stride]:0,c=y&&x>=bpp?scan[start+x-stride-bpp]:0;const delta=[0,a,b,(a+b)>>1,paeth(a,b,c)][filter];if(delta===undefined)throw Error('Invalid PNG filter');scan[start+x]=(raw[y*(stride+1)+1+x]+delta)&255;}}
 const data=new Uint8ClampedArray(width*height*4);
 for(let p=0;p<width*height;p++){const i=p*4,j=p*bpp;if(kind===3){const id=scan[j];data[i]=palette[id*3];data[i+1]=palette[id*3+1];data[i+2]=palette[id*3+2];data[i+3]=alpha?.[id]??255;}else{data[i]=scan[j];data[i+1]=scan[j+1];data[i+2]=scan[j+2];data[i+3]=kind===6?scan[j+3]:255;}}
 return {width,height,data};
}
function spans(values){const result=[];for(let i=0;i<values.length;){const start=values[i];let end=start+1;i++;while(i<values.length&&values[i]===end){end++;i++;}result.push(start,end-start);}return result;}
function globeGeometry(source,countries,mask){
 const {width:w,height:h,data:a}=source,count=w*h,pixels=new Uint16Array(count),fills=Array.from({length:countries.length+1},()=>[]),borders=fills.map(()=>[]),byColor=new Map(),ids=new Map();
 countries.forEach((entry,i)=>{const key=parseInt(entry.hex,16);if(!byColor.has(key))byColor.set(key,[]);byColor.get(key).push(entry.name);ids.set(entry.name,i+1);});
 const inside=(x,y)=>{const row=mask.rows[Math.min(mask.rows.length-1,Math.floor(y*mask.rows.length/h))],scale=w/(mask.bounds[2]-mask.bounds[0]+1);return x>=row[0]*scale&&x<(row[1]+1)*scale;};
 const maskPositions=[],sea=[],black=[],political={};
 const corrections=new Map([[0xab6fd8,0x99745d],[0x5576c3,0xcdd4e4],[0xd68cbb,0xd68cbb],[0xd45c56,0xd45c56]]);
 for(let p=0;p<count;p++){const i=p*4,x=p%w,y=Math.floor(p/w);if(!inside(x,y))continue;maskPositions.push(p);
  const rgb=(a[i]<<16)|(a[i+1]<<8)|a[i+2];
  if(a[i+3]===255){const choices=byColor.get(rgb);if(choices){let name=choices[0];if(choices.length>1){if(rgb===0xab6fd8)name=x<w*.55?'Greenland':'Denmark';if(rgb===0xce612c)name=x<w*.5?'French Guiana':'France';if(rgb===0xcda456)name=y>h*.62?'Puerto Rico':'United States';}const id=ids.get(name);if(id){pixels[p]=id;fills[id].push(p);}}
   if(rgb===0)black.push(p);if(corrections.has(rgb)){const color=corrections.get(rgb);(political[color]??=[]).push(p);}
  }
  if(rgb===0xffffff)sea.push(p);
 }
 // Match the existing eight-neighbor border ownership, including border pixels
 // outside the globe silhouette. No flood fill or shape approximation.
 for(let p=0;p<count;p++){const i=p*4;if(a[i]||a[i+1]||a[i+2]||a[i+3]!==255)continue;const x=p%w,y=Math.floor(p/w),seen=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if((!dx&&!dy)||x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;const id=pixels[(y+dy)*w+x+dx];if(id&&!seen.includes(id)){borders[id].push(p);seen.push(id);}}}
 return {version:1,width:w,height:h,names:['',...countries.map(c=>c.name)],fills:fills.map(spans),borders:borders.map(spans),mask:spans(maskPositions),sea:spans(sea),black:spans(black),political:Object.fromEntries(Object.entries(political).map(([key,values])=>[key,spans(values)]))};
}
function build(root){
 const output=path.join(root,'out/html/data');fs.mkdirSync(output,{recursive:true});
 const context={window:{},globalThis:{}};vm.createContext(context);
 for(const name of ['cold-war-registry.js','cold-war-globe-mask.js'])vm.runInContext(fs.readFileSync(path.join(root,'features/maps/cold-war',name),'utf8'),context);
 require(path.join(root,'out/html/data/province-data.js'));const provinces=globalThis.AnatolianProvinceData.provinces,countries=context.window.ColdWarCountries;
 const source=fs.readFileSync(path.join(root,'features/maps/electoral/province-map.js'),'utf8');const colorIds=JSON.parse(source.match(/const provinceColorIds=([^;]+);/)[1]);
 const inputs=['poll-map-base.png','poll-map-ids.png','cold-war-country-ids-detailed.png','cold-war-country-ids-detailed-post-cyprus.png','poll-map-sea.png'];
 const dependencyFiles=[...inputs.map(n=>'out/html/img/'+n),'features/maps/electoral/raster-geometry.js','features/maps/electoral/province-map.js','features/maps/cold-war/cold-war-registry.js','features/maps/cold-war/cold-war-globe-mask.js','scripts/map-precompute.js'];
 const hash=crypto.createHash('sha256');for(const file of dependencyFiles)hash.update(fs.readFileSync(path.join(root,file)));hash.update(JSON.stringify(provinces.map(p=>[p.id,p.name])));const signature=hash.digest('hex');
 const stamp=path.join(output,'map-precompute-manifest.json');const outputs=['election-map-geometry.json','globe-geometry.json','globe-geometry-post-cyprus.json'];
 const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(output,file))).digest('hex');
 const previous=fs.existsSync(stamp)?JSON.parse(fs.readFileSync(stamp,'utf8')):null;
 if(previous?.signature===signature&&outputs.every(file=>fs.existsSync(path.join(output,file))&&previous.hashes?.[file]===digest(file)))return;
 const image=name=>png(fs.readFileSync(path.join(root,'out/html/img',name)));
 const base=image(inputs[0]),ids=image(inputs[1]),sea=image(inputs[4]);
 if([ids,sea].some(layer=>layer.width!==base.width||layer.height!==base.height))throw Error('Map dimensions differ');
 const geometry=require(path.join(root,'features/maps/electoral/raster-geometry.js')).compute({land:base.data,rgba:ids.data,sea:sea.data,width:ids.width,height:ids.height,provinces,countries,colorIds});
 fs.writeFileSync(path.join(output,outputs[0]),JSON.stringify(geometry));
 for(let i=0;i<2;i++)fs.writeFileSync(path.join(output,outputs[i+1]),JSON.stringify(globeGeometry(image(inputs[i+2]),countries,context.window.ColdWarGlobeMask)));
 fs.writeFileSync(stamp,JSON.stringify({version:1,signature,outputs,hashes:Object.fromEntries(outputs.map(file=>[file,digest(file)]))},null,2)+'\n');
 console.log('Precomputed full-resolution map geometry; original raster assets unchanged.');
}
module.exports={png,spans,globeGeometry,build};
if(require.main===module)build(path.resolve(__dirname,'..'));
