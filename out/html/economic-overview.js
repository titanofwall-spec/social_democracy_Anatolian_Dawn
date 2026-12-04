(function(root){
'use strict';
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const metrics=[
 {key:'realGdpGrowth',name:'GDP growth',unit:'%',note:'Real GDP · annualized monthly growth'},
 {key:'inflation',name:'Inflation',unit:'%',note:'Consumer prices · annual rate'},
 {key:'unemployment',name:'Unemployment',unit:'%',note:'Share of the labour force'},
 {key:'realGdpPerCapita',name:'GDP per capita',unit:' TL',note:'Real output per person · constant prices'}
];
const format=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const signed=(v,d=1)=>{const rounded=Number(Math.abs(v).toFixed(d));return (rounded>0?(v>0?'+':'−'):'')+format(rounded,d);};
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
function card(metric,rows,all,year){
 const row=rows.filter(r=>Number.isFinite(r[metric.key])).at(-1),previous=row&&all.find(r=>r.month===row.month-12),value=row?.[metric.key],before=previous?.[metric.key];
 let change='Previous-year comparison unavailable';if(Number.isFinite(value)&&Number.isFinite(before))change=metric.unit==='%'?signed(value-before)+' percentage points':signed(value-before,0)+' TL'+(before>0?' ('+signed(100*(value/before-1))+'%)':'');
 return '<article class="economic-indicator"><h2>'+metric.name+'</h2><div class="economic-value">'+format(value,metric.unit==='%'?1:0)+(Number.isFinite(value)?metric.unit:'')+'</div><p class="economic-change">'+change+'</p><p class="economic-period">'+(row?months[row.month%12]+' '+year+' · compared with '+months[row.month%12]+' '+(year-1):'Awaiting the first monthly figures')+'</p>'+chart(rows,metric.key,metric.name,year)+'<p class="economic-definition">'+metric.note+'</p></article>';
}
let screen=null,selectedYear=null,priorFocus=null;
function render(){
 const Q=root.dendryUI?.dendryEngine?.state?.qualities;if(!Q||!screen)return;
 const all=records(Q),years=[...new Set(all.filter(r=>r.month>=0).map(r=>1972+Math.floor(r.month/12)))];
 if(!years.length)years.push(Math.max(1972,Math.min(1981,Number(Q.year)||1972)));
 if(!years.includes(selectedYear))selectedYear=years.at(-1);
 const index=years.indexOf(selectedYear),rows=all.filter(r=>r.month>=0&&1972+Math.floor(r.month/12)===selectedYear);
 screen.innerHTML='<section class="economic-window game-window" aria-labelledby="economic-title"><nav class="economic-tabs tab_container" aria-label="Economy tabs"><button class="tab_button active" aria-current="page" type="button">Economic Overview</button></nav><header class="economic-heading"><div><p class="economic-kicker">Republic of Turkey</p><h1 id="economic-title">Economic Overview</h1><p>Monthly economic indicators</p></div><div class="economic-years"><button type="button" data-year="previous" aria-label="Previous year" '+(index===0?'disabled':'')+'>‹</button><label for="economic-year">Year</label><select id="economic-year">'+years.map(y=>'<option '+(y===selectedYear?'selected':'')+'>'+y+'</option>').join('')+'</select><button type="button" data-year="next" aria-label="Next year" '+(index===years.length-1?'disabled':'')+'>›</button></div></header><div class="economic-indicators">'+metrics.map(m=>card(m,rows,all,selectedYear)).join('')+'</div><p class="economic-footnote">Figures show the latest recorded month in the selected year. Changes compare the same month a year earlier. Graphs include recorded months only; 1971 comparisons use the starting baseline.</p></section>';
 screen.querySelector('#economic-year').onchange=e=>{selectedYear=Number(e.target.value);render();screen.querySelector('#economic-year').focus({preventScroll:true});};
 for(const b of screen.querySelectorAll('[data-year]'))b.onclick=()=>{const next=years[index+(b.dataset.year==='next'?1:-1)];if(next!==undefined){selectedYear=next;render();screen.querySelector('#economic-year').focus({preventScroll:true});}};
}
function close(){if(!screen)return;root.AnatolianScreens.close(screen);screen.remove();screen=null;if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});priorFocus=null;}
function open(){if(!root.document||!root.dendryUI?.dendryEngine?.state?.qualities)return;if(screen)close();priorFocus=document.activeElement;selectedYear=null;screen=document.createElement('div');screen.id='economic-overview-screen';render();root.AnatolianScreens.open(screen,close);root.AnatolianScreens.focus();}
root.AnatolianEconomicOverview={open,close,records,metrics};
})(globalThis);
