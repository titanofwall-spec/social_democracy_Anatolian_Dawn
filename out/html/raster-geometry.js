(function(root){'use strict';
function regionPath(labels,w,h,region,scale,offsetX=0,offsetY=0){
 const stride=w+1,edges=new Map();
 function edge(a,b){const values=edges.get(a);if(values)values.push(b);else edges.set(a,[b]);}
 for(let y=region.top;y<=region.bottom;y++)for(let x=region.left;x<=region.right;x++){
  const p=y*w+x;if(labels[p]!==region.index)continue;const a=y*stride+x,b=a+1,c=b+stride,d=a+stride;
  if(y===0||labels[p-w]!==region.index)edge(a,b);
  if(x===w-1||labels[p+1]!==region.index)edge(b,c);
  if(y===h-1||labels[p+w]!==region.index)edge(c,d);
  if(x===0||labels[p-1]!==region.index)edge(d,a);
 }
 const paths=[];
 while(edges.size){
  const start=edges.keys().next().value;let at=start,previousDirection=null;const points=[];
  do{const list=edges.get(at);if(!list)break;const next=list.pop();if(!list.length)edges.delete(at);const direction=next-at;
   if(direction!==previousDirection){points.push([(at%stride+offsetX)*scale,(Math.floor(at/stride)+offsetY)*scale]);previousDirection=direction;}
   at=next;
  }while(at!==start);
  if(points.length>=3)paths.push('M'+points.map(p=>p.map(v=>+v.toFixed(2)).join(' ')).join('L')+'Z');
 }
 return paths.join('');
}
function boxPass(input,output,w,h,radius,across,expand){
 const lines=across?h:w,length=across?w:h,step=across?1:w;
 for(let line=0;line<lines;line++){
  const start=across?line*w:line;let count=0;
  for(let k=0;k<=radius&&k<length;k++)count+=input[start+k*step];
  for(let k=0;k<length;k++){
   const size=Math.min(length-1,k+radius)-Math.max(0,k-radius)+1;
   output[start+k*step]=expand?(count>0?1:0):(count===size?1:0);
   if(k-radius>=0)count-=input[start+(k-radius)*step];
   if(k+radius+1<length)count+=input[start+(k+radius+1)*step];
  }
 }
}
function closeMask(mask,horizontal,sealed,w,h,radius){
 boxPass(mask,horizontal,w,h,radius,true,true);
 boxPass(horizontal,sealed,w,h,radius,false,true);
 boxPass(sealed,horizontal,w,h,radius,true,false);
 boxPass(horizontal,sealed,w,h,radius,false,false);
}
function adjacent(p,w){const x=p%w;return [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w];}

function riverCandidates(labels,w,h){
 const water=new Uint8Array(labels.length),rivers=new Uint8Array(labels.length),core=new Uint8Array(labels.length);
 for(let p=0;p<labels.length;p++)water[p]=labels[p]===0?1:0;
 // A five-pixel-wide water core distinguishes wider bodies from the atlas's thin river strokes.
 boxPass(water,rivers,w,h,2,true,false);
 boxPass(rivers,core,w,h,2,false,false);
 rivers.fill(0);
 const queue=new Uint32Array(labels.length);let tail=0;
 function visit(p){if(water[p]){water[p]=0;queue[tail++]=p;}}
 for(let p=0;p<labels.length;p++)if(water[p]){
  let wide=0,left=w,right=0,top=h,bottom=0;
  tail=0;visit(p);
  for(let head=0;head<tail;head++){
   const i=queue[head],x=i%w,y=Math.floor(i/w);
   wide+=core[i];left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   for(const n of adjacent(i,w))visit(n);
  }
  const width=right-left+1,height=bottom-top+1;
  // Keep the original banks of seas and lakes, including small compact lakes without a wide core.
  if(wide*5>=tail||(Math.min(width,height)*3>=Math.max(width,height)&&tail*3>=width*height))continue;
  const hasPool=wide*20>=tail;
  for(let i=0;i<tail;i++){
   rivers[queue[i]]=1;
   if(!hasPool)core[queue[i]]=0;
  }
 }
 // Preserve the banks around wider pools where a lake and river share one water component.
 tail=0;
 function protect(p){if(rivers[p]){rivers[p]=0;queue[tail++]=p;}}
 for(let p=0;p<labels.length;p++)if(core[p])protect(p);
 let head=0;
 for(let distance=0;distance<5&&head<tail;distance++){
  const end=tail;
  while(head<end)for(const n of adjacent(queue[head++],w))protect(n);
 }
 return rivers;
}

function outerRegionPath(labels,w,h,region,scale,belongs,rivers){
 const left=Math.max(0,region.left-4),top=Math.max(0,region.top-4),right=Math.min(w-1,region.right+4),bottom=Math.min(h-1,region.bottom+4);
 const mw=right-left+1,mh=bottom-top+1,source=new Uint16Array(mw*mh),mask=new Uint8Array(source.length);
 for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const i=y*mw+x;source[i]=labels[(top+y)*w+left+x];mask[i]=belongs(source[i])?1:0;}
 // Bridge river channels for the outline while following the original coast around islands.
 const horizontal=new Uint8Array(mask.length),sealed=new Uint8Array(mask.length),radius=3;
 closeMask(mask,horizontal,sealed,mw,mh,radius);
 for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if(sealed[y*mw+x]&&rivers[(top+y)*w+left+x])mask[y*mw+x]=1;
 const queue=new Uint32Array(mask.length);let head=0,tail=0;
 function outside(i){if(mask[i]===0){mask[i]=2;queue[tail++]=i;}}
 for(let x=0;x<mw;x++){outside(x);outside((mh-1)*mw+x);}
 for(let y=0;y<mh;y++){outside(y*mw);outside(y*mw+mw-1);}
 // Other countries/provinces remain genuine borders, including enclaves.
 for(let i=0;i<source.length;i++)if(source[i]&&!belongs(source[i]))outside(i);
 while(head<tail){const i=queue[head++],x=i%mw;for(const n of [x?i-1:-1,x<mw-1?i+1:-1,i-mw,i+mw])if(n>=0&&n<mask.length)outside(n);}
 for(let i=0;i<mask.length;i++)mask[i]=mask[i]===2?0:1;
 return regionPath(mask,mw,mh,{index:1,left:0,right:mw-1,top:0,bottom:mh-1},scale,left,top);
}

// Mark water connected to the map edge so coastal inlets and straits stay open.
function exteriorWater(labels,w,h,queue){
 const sea=new Uint8Array(labels.length);let head=0,tail=0;
 function visit(p){if(!labels[p]&&!sea[p]){sea[p]=1;queue[tail++]=p;}}
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}
 for(let y=1;y<h-1;y++){visit(y*w);visit(y*w+w-1);}
 while(head<tail){
  for(const p of adjacent(queue[head++],w))if(p>=0&&p<labels.length)visit(p);
 }
 return sea;
}

// Close narrow water channels without flood-filling large lakes or the sea.
// This runs during the build; the browser only switches precomputed SVG paths.
function riverGeometry(labels,w,h,provinceCount,regions,scale,rivers){
 const mask=new Uint8Array(labels.length),a=new Uint8Array(labels.length),b=new Uint8Array(labels.length),radius=6;
 for(let p=0;p<labels.length;p++)mask[p]=labels[p]>0&&labels[p]<=provinceCount?1:0;
 closeMask(mask,a,b,w,h,radius);
 const filled=new Uint16Array(labels),water=new Uint16Array(labels.length),queue=new Uint32Array(labels.length);let head=0,tail=0;
 // Seed simultaneously from original land; then assign each new river pixel
 // to its nearest province, including channels along provincial borders.
 for(let p=0;p<labels.length;p++)if(rivers[p]&&b[p]){
  for(const n of adjacent(p,w))if(mask[n]){filled[p]=labels[n];queue[tail++]=p;break;}
 }
 while(head<tail){const p=queue[head++];for(const n of adjacent(p,w))if(rivers[n]&&b[n]&&!filled[n]){filled[n]=filled[p];queue[tail++]=n;}}
 // The closing operation also bridges the Dardanelles, Bosphorus and narrow
 // Aegean inlets. Keep their original sea pixels in the fills and hit regions.
 const coastalIds=new Set(['canakkale','istanbul','izmir']);
 const coastalIndices=new Set(regions.filter(r=>!r.country&&coastalIds.has(r.id)).map(r=>r.index));
 const sea=coastalIndices.size?exteriorWater(labels,w,h,queue):null;
 const changed=new Set();
 for(let p=0;p<labels.length;p++)if(!labels[p]&&filled[p]&&filled[p]<=provinceCount){
  const province=filled[p];
  if(sea?.[p]&&coastalIndices.has(province)){filled[p]=0;continue;}
  water[p]=province;changed.add(province);
 }
 for(const r of regions)if(!r.country&&changed.has(r.index)){
  const box={index:r.index,left:Math.max(0,r.left-radius),right:Math.min(w-1,r.right+radius),top:Math.max(0,r.top-radius),bottom:Math.min(h-1,r.bottom+radius)};
  r.riverPath=regionPath(water,w,h,box,scale);
  r.noRiversPath=regionPath(filled,w,h,box,scale);
 }
}

function compute({land,rgba,width:w,height:h,provinces,countries,colorIds:provinceColorIds}){
  const regions=[],lookup=new Map();
  function add(id,name,hex,country=false){const region={id,name,country,index:regions.length+1,left:w,top:h,right:0,bottom:0,area:0,sx:0,sy:0};regions.push(region);lookup.set(parseInt(hex.replace('#',''),16),region.index);return region;}
  for(const p of provinces)add(p.id,p.name,provinceColorIds[p.id]);
  for(const c of countries)if(!regions.some(r=>r.country&&r.id===c.name))add(c.name,c.name,c.hex,true);
  const labels=new Uint16Array(w*h);
  for(let p=0;p<labels.length;p++){
   const i=p*4;if(land[i+3]<128)continue;const color=(rgba[i]<<16)|(rgba[i+1]<<8)|rgba[i+2];
   labels[p]=lookup.get(color)||0;
  }
  // Black river lines and antialiased edge pixels belong to adjacent land, not the sea.
  const queue=new Uint32Array(w*h);let head=0,tail=0;
  for(let p=0;p<labels.length;p++)if(!labels[p]&&land[p*4+3]>=128){const x=p%w,near=(x&&labels[p-1])||(x<w-1&&labels[p+1])||labels[p-w]||labels[p+w];if(near){labels[p]=near;queue[tail++]=p;}}
  while(head<tail){const p=queue[head++],x=p%w;for(const n of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(n>=0&&n<labels.length&&!labels[n]&&land[n*4+3]>=128){labels[n]=labels[p];queue[tail++]=n;}}
  for(let p=0;p<labels.length;p++){const r=regions[labels[p]-1];if(!r)continue;const x=p%w,y=Math.floor(p/w);r.left=Math.min(r.left,x);r.right=Math.max(r.right,x);r.top=Math.min(r.top,y);r.bottom=Math.max(r.bottom,y);r.area++;r.sx+=x;r.sy+=y;}
  for(const r of regions)if(r.area){r.mx=r.sx/r.area;r.my=r.sy/r.area;r.distance=Infinity;}
  for(let p=0;p<labels.length;p++){const r=regions[labels[p]-1];if(!r)continue;const x=p%w,y=Math.floor(p/w),d=(x-r.mx)**2+(y-r.my)**2;if(d<r.distance){r.distance=d;r.center=[x,y];}}
  const scale=1675/w,active=regions.filter(r=>r.area),rivers=riverCandidates(labels,w,h);
  for(const r of active){r.path=regionPath(labels,w,h,r,scale);r.outline=outerRegionPath(labels,w,h,r,scale,v=>v===r.index,rivers);r.center=r.center.map(v=>(v+.5)*scale);}
  const missing=provinces.filter(p=>!active.some(r=>!r.country&&r.id===p.id));if(missing.length)throw Error('Missing province colors: '+missing.map(p=>p.name).join(', '));
  const provinceCount=provinces.length;
  const turkeyOutline=outerRegionPath(labels,w,h,{left:0,right:w-1,top:0,bottom:h-1},scale,v=>v>0&&v<=provinceCount,rivers);
  riverGeometry(labels,w,h,provinceCount,active,scale,rivers);
  return {width:1675,height:h*scale,regions:active,turkeyOutline,sourceWidth:w,sourceHeight:h};

}
const api={compute};root.AnatolianRasterGeometry=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
