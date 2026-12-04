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
function adjacent(p,w){const x=p%w;return [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w];}
function surrounding(p,w){
 const x=p%w;
 return [...adjacent(p,w),x?p-w-1:-1,x<w-1?p-w+1:-1,x?p+w-1:-1,x<w-1?p+w+1:-1];
}

// The sea texture uses this flat background under land and inland water. Its
// painted sea separates open water from rivers even where they meet at a mouth.
function riverCandidates(labels,sea,w,h){
 const water=new Uint8Array(labels.length),scratch=new Uint8Array(labels.length),core=new Uint8Array(labels.length);
 for(let p=0;p<labels.length;p++){
  const i=p*4;
  if(!labels[p]&&sea[i]===5&&sea[i+1]===23&&sea[i+2]===40)water[p]=1;
 }
 boxPass(water,scratch,w,h,3,true,false);
 boxPass(scratch,core,w,h,3,false,false);
 scratch.fill(0);
 const queue=new Uint32Array(labels.length);let head=0,tail=0;
 // Protect substantial pools, including those in the middle of a connected river network.
 function visitCore(p){if(core[p]){core[p]=0;queue[tail++]=p;}}
 for(let p=0;p<labels.length;p++)if(core[p]){
  tail=0;visitCore(p);
  for(let i=0;i<tail;i++)for(const n of adjacent(queue[i],w))visitCore(n);
  if(tail>=8)for(let i=0;i<tail;i++)scratch[queue[i]]=1;
 }
 tail=0;
 function protect(p){if(water[p]===1){water[p]=2;queue[tail++]=p;}}
 for(let p=0;p<labels.length;p++)if(scratch[p])protect(p);
 for(let reach=0;reach<9&&head<tail;reach++){
  const end=tail;
  while(head<end)for(const n of adjacent(queue[head++],w))protect(n);
 }
 scratch.fill(0);
 function visit(p){if(water[p]===1){water[p]=3;queue[tail++]=p;}}
 for(let p=0;p<labels.length;p++)if(water[p]===1){
  let left=w,right=0,top=h,bottom=0,joinsPool=false,inland=false,pond=false;
  tail=0;visit(p);
  for(let i=0;i<tail;i++){
   const v=queue[i],x=v%w,y=Math.floor(v/w);
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   let seaEdge=false;
   for(const n of adjacent(v,w)){
    if(n<0||n>=labels.length||(!water[n]&&!labels[n]))seaEdge=true;
    if(water[n]===2)joinsPool=true;
   }
   const neighbors=surrounding(v,w);
   if(!pond)pond=neighbors.every(n=>water[n]);
   // Diagonal pixels can be consecutive parts of a thin river stroke.
   for(const n of neighbors)visit(n);
   if(!seaEdge)inland=true;
  }
  const width=right-left+1,height=bottom-top+1;
  // Leave compact ponds, short lake-shore fringes and unpainted sea-edge pixels in the source mask.
  if(!inland||(joinsPool&&Math.max(width,height)<12)||
     (pond&&Math.min(width,height)*3>=Math.max(width,height)&&tail*3>=width*height))continue;
  for(let i=0;i<tail;i++)scratch[queue[i]]=1;
 }
 return scratch;
}

function outerRegionPath(labels,w,h,region,scale,belongs){
 const left=Math.max(0,region.left-4),top=Math.max(0,region.top-4),right=Math.min(w-1,region.right+4),bottom=Math.min(h-1,region.bottom+4);
 const mw=right-left+1,mh=bottom-top+1,source=new Uint16Array(mw*mh),mask=new Uint8Array(source.length);
 for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const i=y*mw+x;source[i]=labels[(top+y)*w+left+x];mask[i]=belongs(source[i])?1:0;}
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

// Assign the entire river cross-section to the nearest original land.
function fillRivers(labels,w,rivers){
 const filled=new Uint16Array(labels),queue=new Uint32Array(labels.length);let head=0,tail=0;
 for(let p=0;p<labels.length;p++)if(rivers[p]){
  for(const n of adjacent(p,w))if(labels[n]){filled[p]=labels[n];queue[tail++]=p;break;}
 }
 while(head<tail){
  const p=queue[head++];
  for(const n of adjacent(p,w))if(rivers[n]&&!filled[n]){filled[n]=filled[p];queue[tail++]=n;}
 }
 return filled;
}

function compute({land,rgba,sea,width:w,height:h,provinces,countries,colorIds:provinceColorIds}){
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
  const scale=1675/w,active=regions.filter(r=>r.area),provinceCount=provinces.length;
  const filled=fillRivers(labels,w,riverCandidates(labels,sea,w,h));
  const riverPixels=new Uint16Array(labels.length),changed=new Map();
  for(let p=0;p<labels.length;p++)if(!labels[p]&&filled[p]){
   const index=filled[p],region=regions[index-1],x=p%w,y=Math.floor(p/w);
   if(!changed.has(index))changed.set(index,{index,left:region.left,right:region.right,top:region.top,bottom:region.bottom});
   const box=changed.get(index);
   box.left=Math.min(box.left,x);box.right=Math.max(box.right,x);
   box.top=Math.min(box.top,y);box.bottom=Math.max(box.bottom,y);
   riverPixels[p]=1;
  }
  for(const r of active){
   const box=changed.get(r.index)||r;
   r.path=regionPath(labels,w,h,r,scale);
   if(box!==r)r.noRiversPath=regionPath(filled,w,h,box,scale);
   r.outline=outerRegionPath(filled,w,h,box,scale,v=>v===r.index);
   r.center=r.center.map(v=>(v+.5)*scale);
  }
  const missing=provinces.filter(p=>!active.some(r=>!r.country&&r.id===p.id));if(missing.length)throw Error('Missing province colors: '+missing.map(p=>p.name).join(', '));
  const fullMap={left:0,right:w-1,top:0,bottom:h-1};
  const turkeyOutline=outerRegionPath(filled,w,h,fullMap,scale,v=>v>0&&v<=provinceCount);
  const riverPath=regionPath(riverPixels,w,h,{...fullMap,index:1},scale);
  return {width:1675,height:h*scale,regions:active,turkeyOutline,riverPath,sourceWidth:w,sourceHeight:h};
}
const api={compute};root.AnatolianRasterGeometry=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
