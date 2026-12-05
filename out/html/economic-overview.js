(function(root){
'use strict';
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const metrics=[
 {key:'realGdpGrowth',name:'GDP growth',unit:'%'},
 {key:'inflation',name:'Inflation',unit:'%'},
 {key:'unemployment',name:'Unemployment',unit:'%'},
 {key:'realGdpPerCapita',name:'GDP per capita',unit:' TL'}
];
const publicFinanceMetrics=[
 {key:'fiscalBalance',name:'Budget balance',unit:' billion TL/month',decimals:3,zeroLine:true},
 {key:'budgetBalanceRatio',name:'Budget deficit / surplus (% of GDP)',unit:'%',scale:100,zeroLine:true}
];
const financeBreakdown={
 revenue:[
  {key:'directTax',name:'Direct taxes'},
  {key:'indirectTax',name:'Indirect taxes'},
  {key:'importTax',name:'Import taxes (including customs)'},
  {key:'otherRevenue',name:'Other revenue'},
  {key:'revenueAction',name:'Revenue from actions'}
 ],
 expenditure:[
  {key:'fiscalBaseExpenditure',name:'Ordinary government expenditure'},
  {key:'fxCrisisExpenditure',name:'Foreign-exchange crisis costs'},
  {key:'oilCrisisExpenditure',name:'Oil-price shock costs'},
  {key:'activeExpenditureAction',name:'Action expenditure / savings'},
  {key:'passiveFiscalExpenditure',name:'Passive fiscal costs / savings'},
  {key:'passiveGovernmentExpenditure',name:'Passive public-consumption costs / savings'}
 ]
};
const externalPayments=[
 {key:'exportCash',name:'Export receipts',direction:1},
 {key:'importsUsd',name:'Merchandise import payments',direction:-1},
 {key:'cashTradeBalance',name:'Trade balance',direction:1,subtotal:true},
 {key:'remittances',name:'Workers’ remittances',direction:1},
 {key:'interestPaid',name:'External interest payments',direction:-1},
 {key:'longLoan',name:'New long-term borrowing',direction:1},
 {key:'shortLoan',name:'New short-term borrowing',direction:1},
 {key:'shortRenewal',name:'Short-term loan renewals',direction:1},
 {key:'principalPaid',name:'Principal repayments',direction:-1},
 {key:'otherExternalFlow',name:'Other external flows',direction:1}
];
const foreignTradeMetrics=[
 {key:'cashTradeBalance',name:'Trade balance',unit:' million USD/month',decimals:3,zeroLine:true},
 {key:'exportCash',name:'Net Exports',unit:' million USD/month',decimals:3,chartWidth:300},
 {key:'importsUsd',name:'Net Imports',unit:' million USD/month',decimals:3,chartWidth:300}
];
const foreignCurrencyMetrics=[
 {key:'reserves',name:'Foreign currency reserves',unit:' billion USD',scale:.001,decimals:3},
 {key:'importCover',name:'Import cover',unit:' months',decimals:2}
];
const sections={overview:{title:'Economic Overview',metrics},finance:{title:'Public Finance',metrics:publicFinanceMetrics},foreign:{title:'Foreign',metrics:[...foreignTradeMetrics,...foreignCurrencyMetrics]}};
const valueOf=(metric,row)=>Number.isFinite(row?.[metric.key])?row[metric.key]*(metric.scale??1):undefined;
const decimalsOf=metric=>metric.decimals??(metric.unit==='%'?1:0);
const format=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
function signedAmount(value,direction=1){
 if(!Number.isFinite(value))return '—';
 const rounded=Number((value*direction).toFixed(3));
 return (rounded>0?'+':rounded<0?'−':'')+format(Math.abs(rounded),3);
}
function records(Q){
 const model=Q.macro_model;if(!model)return [];
 const rows=new Map();for(const r of [...(model.overviewHistory||[]),...(model.history||[])])if(Number.isInteger(r.month)){
  const population=root.AnatolianEconomyBaseline.settings.population0*Math.pow(1+root.AnatolianEconomyBaseline.settings.populationGrowth/100,(r.month+1)/12);
  rows.set(r.month,{...rows.get(r.month),...r,budgetBalanceRatio:Number.isFinite(r.fiscalBalance)&&r.nominalGdp>0?12*r.fiscalBalance/r.nominalGdp:Number.isFinite(r.publicDeficitRatio)&&r.fiscalBalance<=0?-r.publicDeficitRatio:undefined,realGdpPerCapita:Number.isFinite(r.realGdpPerCapita)?r.realGdpPerCapita:1000*r.realGdp/population});
 }
 const through=Math.min(119,(Number(Q.year)-1972)*12+Number(Q.month)-1);
 return [...rows.values()].filter(r=>r.month<=through).sort((a,b)=>a.month-b.month);
}
function chart(rows,metric,year){
 const key=metric.key,label=metric.name,decimals=decimalsOf(metric);
 const points=rows.filter(r=>Number.isFinite(r[key]));if(!points.length)return '<p class="economic-empty">No recorded figures for this year.</p>';
 const values=points.map(r=>valueOf(metric,r));let lo=Math.min(...values,...(metric.zeroLine?[0]:[])),hi=Math.max(...values,...(metric.zeroLine?[0]:[])),pad=Math.max((hi-lo)*.15,Math.abs(hi)*.03,.1);lo-=pad;hi+=pad;
 const width=metric.chartWidth||520;
 const x=m=>56+(m%12)*(width-80)/11,y=v=>164-(v-lo)/(hi-lo)*132;
 let grid='';for(let i=0;i<4;i++){const v=lo+(hi-lo)*i/3,yy=y(v);grid+='<line x1="56" x2="'+(width-24)+'" y1="'+yy+'" y2="'+yy+'" class="economic-gridline"/><text x="48" y="'+(yy+4)+'" text-anchor="end">'+format(v,decimals)+'</text>';}
 if(metric.zeroLine)grid+='<line x1="56" x2="496" y1="'+y(0)+'" y2="'+y(0)+'" class="economic-zero-line"/>';
 for(let i=0;i<12;i++)grid+='<text x="'+x(i)+'" y="187" text-anchor="middle">'+months[i]+'</text>';
 let lines='',segment=[];for(const p of points){if(segment.length&&p.month!==segment.at(-1).month+1){lines+='<polyline points="'+segment.map(p=>x(p.month)+','+y(valueOf(metric,p))).join(' ')+'"/>';segment=[];}segment.push(p);}if(segment.length)lines+='<polyline points="'+segment.map(p=>x(p.month)+','+y(valueOf(metric,p))).join(' ')+'"/>';
 const dots=points.map(p=>'<circle '+(metric.zeroLine?'data-balance="'+(p[key]<0?'deficit':p[key]>0?'surplus':'balanced')+'" ':'')+'cx="'+x(p.month)+'" cy="'+y(valueOf(metric,p))+'" r="3"><title>'+months[p.month%12]+' '+year+': '+format(valueOf(metric,p),decimals)+metric.unit+'</title></circle>').join('');
 return '<svg viewBox="0 0 '+width+' 202" role="img" aria-label="'+label+' by month in '+year+'"><title>'+label+' · '+year+'</title>'+grid+'<g class="economic-series">'+lines+dots+'</g></svg>';
}
function card(metric,rows,year,detail=''){
 const row=rows.filter(r=>Number.isFinite(r[metric.key])).at(-1),value=valueOf(metric,row);
 return '<article class="economic-indicator'+(metric.zeroLine?' economic-balance-card':'')+'"><h2>'+metric.name+'</h2><div class="economic-value">'+format(value,decimalsOf(metric))+(Number.isFinite(value)?(metric.unit!=='%'&&metric.unit!==' TL'?'<span class="economic-unit">'+metric.unit.trim()+'</span>':metric.unit):'')+'</div>'+detail+chart(rows,metric,year)+'</article>';
}
function financeTables(rows){
 const row=rows.at(-1);
 const money=signedAmount;
 const table=(kind,title,totalKey)=>{
  const direction=kind==='expenditure'?-1:1;
  return '<table class="public-finance-table"><caption>'+title+'</caption><tbody>'+financeBreakdown[kind].map(item=>'<tr data-finance-key="'+item.key+'"><th scope="row">'+item.name+'</th><td>'+money(row?.[item.key],direction)+'</td></tr>').join('')+'</tbody><tfoot><tr data-finance-key="'+totalKey+'"><th scope="row">Total '+kind+'</th><td>'+money(row?.[totalKey],direction)+'</td></tr></tfoot></table>';
 };
 // Savings may exceed planned spending; the model floors total expenditure at zero.
 const floored=row&&financeBreakdown.expenditure.every(item=>Number.isFinite(row[item.key]))&&financeBreakdown.expenditure.reduce((sum,item)=>sum+row[item.key],0)<0;
 return '<article class="public-finance-accounts" aria-label="Revenue and expenditure breakdown"><p class="public-finance-units">Billion TL per month</p><div class="public-finance-columns">'+table('revenue','Revenue','fiscalRevenue')+table('expenditure','Expenditure','fiscalExpenditure')+'</div>'+(floored?'<p>Total expenditure has a minimum of zero after savings.</p>':'')+'</article>';
}
function paymentTable(rows){
 const row=rows.at(-1);
 return '<article class="public-finance-payments" aria-label="Balance of payments"><table class="public-finance-table"><caption>Balance of payments<span class="finance-caption-unit">Million USD per month</span></caption><tbody>'+externalPayments.map(item=>'<tr data-external-key="'+item.key+'"'+(item.subtotal?' class="public-finance-subtotal"':'')+'><th scope="row">'+item.name+'</th><td>'+signedAmount(row?.[item.key],item.direction)+'</td></tr>').join('')+'</tbody><tfoot><tr data-external-key="reserveChange"><th scope="row">Change in foreign reserves</th><td>'+signedAmount(row?.reserveChange)+'</td></tr></tfoot></table></article>';
}
function debtTable(rows){
 const row=rows.at(-1);
 const debt=Number.isFinite(row?.totalDebt)?format(row.totalDebt/1000,3)+'<span class="public-finance-debt-unit"> billion USD</span>':'—';
 const interest=Number.isFinite(row?.interestDue)?signedAmount(row.interestDue,-1)+'<span class="public-finance-debt-unit"> million USD/month</span>':'—';
 return '<article class="public-finance-debt" aria-label="External debt"><table class="public-finance-table"><caption>External Debt</caption><tbody><tr data-debt-key="totalDebt"><th scope="row">Total external debt</th><td>'+debt+'</td></tr><tr data-debt-key="interestDue"><th scope="row">Monthly interest burden</th><td>'+interest+'</td></tr></tbody></table></article>';
}
function financeDashboard(rows,year){
 const funding=publicFinanceMetrics.slice(1).map(metric=>card(metric,rows,year).replace('<svg ','<svg preserveAspectRatio="none" ')).join('');
 return '<section class="public-finance-dashboard" aria-label="Public finance dashboard"><div class="finance-balance">'+card(publicFinanceMetrics[0],rows,year)+'</div>'+financeTables(rows)+'<div class="finance-external">'+paymentTable(rows)+debtTable(rows)+'<div class="finance-bank-logo"><img src="img/tcmb.png?v=2" alt="Türkiye Cumhuriyet Merkez Bankası" width="2400" height="2400"></div></div><div class="finance-funding">'+funding+'</div></section>';
}
function foreignDashboard(rows,year){
 const row=rows.at(-1);
 const change='<p class="foreign-reserve-change">Change in foreign reserves: <strong>'+signedAmount(row?.reserveChange)+'</strong><span> million USD/month</span></p>';
 return '<section class="foreign-dashboard" aria-label="Foreign economy"><div class="foreign-group foreign-trade"><h2 class="foreign-group-title">Foreign Trade</h2><div class="foreign-indicators">'+foreignTradeMetrics.map(m=>card(m,rows,year)).join('')+'</div></div><div class="foreign-group foreign-currency"><h2 class="foreign-group-title">Foreign Currency</h2><div class="foreign-indicators">'+foreignCurrencyMetrics.map(m=>card(m,rows,year,m.key==='reserves'?change:'')).join('')+'</div></div></section>';
}
let screen=null,priorFocus=null,selectedSection='overview';
function render(){
 const Q=root.dendryUI?.dendryEngine?.state?.qualities;if(!Q||!screen)return;
 const all=records(Q),years=all.filter(r=>r.month>=0).map(r=>1972+Math.floor(r.month/12));
 const year=years.at(-1)||Math.max(1972,Math.min(1981,Number(Q.year)||1972));
 const rows=all.filter(r=>r.month>=0&&1972+Math.floor(r.month/12)===year);
 const section=sections[selectedSection];
 screen.innerHTML='<section class="economic-window game-window'+(selectedSection==='finance'?' economic-finance-window':'')+'" aria-labelledby="economic-title"><nav class="economic-tabs tab_container" aria-label="Economy tabs">'+Object.entries(sections).map(([id,item])=>'<button class="tab_button'+(id===selectedSection?' active':'')+'" '+(id===selectedSection?'aria-current="page" ':'')+'type="button" data-economic-section="'+id+'">'+item.title+'</button>').join('')+'</nav><header class="economic-heading"><h1 id="economic-title">'+section.title+'</h1></header>'+(selectedSection==='finance'?financeDashboard(rows,year):selectedSection==='foreign'?foreignDashboard(rows,year):'<div class="economic-indicators">'+section.metrics.map(m=>card(m,rows,year)).join('')+'</div>')+'</section>';
 for(const button of screen.querySelectorAll('[data-economic-section]'))button.onclick=()=>{
  if(selectedSection===button.dataset.economicSection)return;
  const x=root.scrollX,y=root.scrollY;selectedSection=button.dataset.economicSection;render();
  screen.querySelector('[aria-current="page"]').focus({preventScroll:true});root.scrollTo(x,y);
 };

}
function close(){if(!screen)return;root.AnatolianScreens.close(screen);screen.remove();screen=null;if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});priorFocus=null;}
function open(){if(!root.document||!root.dendryUI?.dendryEngine?.state?.qualities)return;if(screen)close();priorFocus=document.activeElement;selectedSection='overview';screen=document.createElement('div');screen.id='economic-overview-screen';render();root.AnatolianScreens.open(screen,close);root.AnatolianScreens.focus();}
root.AnatolianEconomicOverview={open,close,records,metrics,publicFinanceMetrics,financeBreakdown,externalPayments,foreignTradeMetrics,foreignCurrencyMetrics};
})(globalThis);
