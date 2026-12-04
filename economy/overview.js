(function(root){
'use strict';
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const metrics=[
 {key:'realGdpGrowth',name:'GDP growth',unit:'%'},
 {key:'inflation',name:'Inflation',unit:'%'},
 {key:'unemployment',name:'Unemployment',unit:'%'},
 {key:'realGdpPerCapita',name:'GDP per capita',unit:' TL'}
];
const format=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
function records(Q){
 const model=Q.macro_model;if(!model)return [];
 const rows=new Map();for(const r of [...(model.overviewHistory||[]),...(model.history||[])])if(Number.isInteger(r.month)){
  const population=root.AnatolianEconomyBaseline.settings.population0*Math.pow(1+root.AnatolianEconomyBaseline.settings.populationGrowth/100,(r.month+1)/12);
  rows.set(r.month,{...r,realGdpPerCapita:Number.isFinite(r.realGdpPerCapita)?r.realGdpPerCapita:1000*r.realGdp/population});
 }
 const through=Math.min(119,(Number(Q.year)-1972)*12+Number(Q.month)-1);
 return [...rows.values()].filter(r=>r.month<=through).sort((a,b)=>a.month-b.month);
}
function chart(rows,key,label,year){
 const points=rows.filter(r=>Number.isFinite(r[key]));if(!points.length)return '<p class="economic-empty">No recorded figures for this year.</p>';
 const values=points.map(r=>r[key]);let lo=Math.min(...values),hi=Math.max(...values),pad=Math.max((hi-lo)*.15,Math.abs(hi)*.03,.1);lo-=pad;hi+=pad;
 const x=m=>56+(m%12)*440/11,y=v=>164-(v-lo)/(hi-lo)*132;
 let grid='';for(let i=0;i<4;i++){const v=lo+(hi-lo)*i/3,yy=y(v);grid+='<line x1="56" x2="496" y1="'+yy+'" y2="'+yy+'" class="economic-gridline"/><text x="48" y="'+(yy+4)+'" text-anchor="end">'+format(v,key==='realGdpPerCapita'?0:1)+'</text>';}
 for(let i=0;i<12;i++)grid+='<text x="'+x(i)+'" y="187" text-anchor="middle">'+months[i]+'</text>';
 let lines='',segment=[];for(const p of points){if(segment.length&&p.month!==segment.at(-1).month+1){lines+='<polyline points="'+segment.map(p=>x(p.month)+','+y(p[key])).join(' ')+'"/>';segment=[];}segment.push(p);}if(segment.length)lines+='<polyline points="'+segment.map(p=>x(p.month)+','+y(p[key])).join(' ')+'"/>';
 const dots=points.map(p=>'<circle cx="'+x(p.month)+'" cy="'+y(p[key])+'" r="3"><title>'+months[p.month%12]+' '+year+': '+format(p[key],key==='realGdpPerCapita'?0:1)+'</title></circle>').join('');
 return '<svg viewBox="0 0 520 202" role="img" aria-label="'+label+' by month in '+year+'"><title>'+label+' · '+year+'</title>'+grid+'<g class="economic-series">'+lines+dots+'</g></svg>';
}
function card(metric,rows,year){
 const row=rows.filter(r=>Number.isFinite(r[metric.key])).at(-1),value=row?.[metric.key];
 return '<article class="economic-indicator"><h2>'+metric.name+'</h2><div class="economic-value">'+format(value,metric.unit==='%'?1:0)+(Number.isFinite(value)?metric.unit:'')+'</div>'+chart(rows,metric.key,metric.name,year)+'</article>';
}
let screen=null,priorFocus=null;
function render(){
 const Q=root.dendryUI?.dendryEngine?.state?.qualities;if(!Q||!screen)return;
 const all=records(Q),years=all.filter(r=>r.month>=0).map(r=>1972+Math.floor(r.month/12));
 const year=years.at(-1)||Math.max(1972,Math.min(1981,Number(Q.year)||1972));
 const rows=all.filter(r=>r.month>=0&&1972+Math.floor(r.month/12)===year);
 screen.innerHTML='<section class="economic-window game-window" aria-labelledby="economic-title"><nav class="economic-tabs tab_container" aria-label="Economy tabs"><button class="tab_button active" aria-current="page" type="button">Economic Overview</button></nav><header class="economic-heading"><h1 id="economic-title">Economic Overview</h1></header><div class="economic-indicators">'+metrics.map(m=>card(m,rows,year)).join('')+'</div></section>';
}
function close(){if(!screen)return;root.AnatolianScreens.close(screen);screen.remove();screen=null;if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});priorFocus=null;}
function open(){if(!root.document||!root.dendryUI?.dendryEngine?.state?.qualities)return;if(screen)close();priorFocus=document.activeElement;screen=document.createElement('div');screen.id='economic-overview-screen';render();root.AnatolianScreens.open(screen,close);root.AnatolianScreens.focus();}
root.AnatolianEconomicOverview={open,close,records,metrics};
})(globalThis);
