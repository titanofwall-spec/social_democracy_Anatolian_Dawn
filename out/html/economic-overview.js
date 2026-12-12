(function(root){
'use strict';
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const metrics=[
 {key:'realGdpGrowth',name:'GDP growth',unit:'%'},
 {key:'inflation',name:'Official inflation',unit:'%'},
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
  {key:'passiveGovernmentExpenditure',name:'Passive government-expenditure costs / savings'},
  {key:'cashPaymentAdjustment',name:'Interest and cash-payment adjustments'}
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
 {key:'cashTradeBalance',name:'Trade balance',unit:' million USD/month',decimals:3,zeroLine:true,months:6},
 {key:'exportCash',name:'Net Exports',unit:' million USD/month',decimals:3,chartWidth:300,months:6},
 {key:'importsUsd',name:'Net Imports',unit:' million USD/month',decimals:3,chartWidth:300,months:6}
];
const foreignCurrencyMetrics=[
 {key:'reserves',name:'Foreign currency reserves',unit:' billion USD',scale:.001,decimals:3},
 {key:'importCover',name:'Import cover',unit:' months',decimals:2}
];
const governmentMetric={key:'government',name:'Government expenditure',unit:' billion TL · 1968 prices',decimals:3};
const importSupplyMetrics=[
 {key:'shortage',name:'Import shortage index',unit:'%',scale:100,decimals:1},
 {key:'oilPrice',name:'Oil price',unit:' USD/barrel',decimals:2,chartWidth:300},
 {key:'oilPaid',name:'Oil import payments',unit:' million USD/month',decimals:3,chartWidth:300}
];
const productionGroups=[
 {title:'Production',metrics:[
  {key:'agriculturalOutputIndex',name:'Agricultural output',unit:' index · Dec 1971 = 100',decimals:1},
  {key:'industrialOutputIndex',name:'Industrial output',unit:' index · Dec 1971 = 100',decimals:1}
 ]},
 {title:'Economic Structure',sectors:true}
];
const bankingGroups=[
 {title:'Interest Rates',wide:true,metrics:[
  {key:'centralBankRate',name:'Central bank rate',unit:'%',decimals:1},
  {key:'lendingRate',name:'Lending rate',unit:'%',decimals:1},
  {key:'realLendingRate',name:'Real lending rate',unit:'%',decimals:1}
 ]},
 {title:'Money Supply',metrics:[
  {key:'moneySupply',name:'Money supply',unit:' billion TL',decimals:3},
  {key:'moneyGrowth',name:'Money supply growth',unit:'% year-on-year',decimals:1}
 ]},
 {title:'Credit',metrics:[
  {key:'nominalCredit',name:'Nominal bank credit',unit:' billion TL',decimals:3},
  {key:'effectiveInflation',name:'Effective inflation',unit:'%'},
  {key:'potentialInflation',name:'Potential inflation',unit:'%'},
  {key:'bankDeposits',name:'Bank deposits',unit:' billion TL',decimals:3},
  {key:'bankReserves',name:'Bank reserves',unit:' billion TL',decimals:3},
  {key:'governmentDebt',name:'Domestic government debt',unit:' billion TL',decimals:3},
  {key:'governmentArrears',name:'Government arrears',unit:' billion TL',decimals:3},
  {key:'realCredit',name:'Real bank credit',unit:' billion TL · 1971 prices',decimals:3}
 ]}
];
const sectors=[{key:'agri',name:'Agriculture'},{key:'industry',name:'Industry'},{key:'construction',name:'Construction'},{key:'services_tax',name:'Services & taxes'}];
const sections={overview:{title:'Economic Overview',metrics},finance:{title:'Public Finance',metrics:publicFinanceMetrics},foreign:{title:'Foreign',metrics:[...foreignTradeMetrics,...foreignCurrencyMetrics]},production:{title:'Production & Investment'},banking:{title:'Money & Banking'}};
const valueOf=(metric,row)=>Number.isFinite(row?.[metric.key])?row[metric.key]*(metric.scale??1):undefined;
const decimalsOf=metric=>metric.decimals??(metric.unit==='%'?1:0);
const format=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
function signedAmount(value,direction=1){
 if(!Number.isFinite(value))return '—';
 const rounded=Number((value*direction).toFixed(3));
 return (rounded>0?'+':rounded<0?'−':'')+format(Math.abs(rounded),3);
}
function productionValues(row){
 const baseline=root.AnatolianEconomyBaseline,{sectorShares,sectorGrowth}=baseline.settings;
 let output=row.sectorOutput;
 // Older archives omit sector output. Reconstruct their recorded GDP allocation
 // with the model's existing sector weights, without advancing the simulation.
 if(!output&&Number.isFinite(row.realGdp)&&row.realGdp>=0&&Number.isInteger(row.month)&&row.month>=-1){
  const weights=Object.fromEntries(Object.keys(sectorShares).map(key=>[key,sectorShares[key]*Math.pow(1+sectorGrowth[key]/100,(row.month+1)/12)]));
  const total=Object.values(weights).reduce((sum,value)=>sum+value,0);
  output=Object.fromEntries(Object.entries(weights).map(([key,weight])=>[key,row.realGdp*weight/total]));
 }
 // agriculturalProduction / industrialProduction are productivity indicators
 // (equations 104–106), not output. Index actual sector output to Dec 1971.
 const index=key=>Number.isFinite(output?.[key])&&output[key]>=0?100*output[key]/(baseline.initial.realGdp*sectorShares[key]):undefined;
 return {agriculturalOutputIndex:index('agri'),industrialOutputIndex:index('industry')};
}
function records(Q){
 const model=Q.macro_model;if(!model)return [];
 const rows=new Map();for(const r of [...(model.overviewHistory||[]),...(model.history||[])])if(Number.isInteger(r.month)){
  const population=root.AnatolianEconomyBaseline.settings.population0*Math.pow(1+root.AnatolianEconomyBaseline.settings.populationGrowth/100,(r.month+1)/12);
  rows.set(r.month,{...rows.get(r.month),...r,arrears:r.debt?.A??r.arrears,budgetBalanceRatio:Number.isFinite(r.fiscalBalance)&&r.nominalGdp>0?12*r.fiscalBalance/r.nominalGdp:Number.isFinite(r.publicDeficitRatio)&&r.fiscalBalance<=0?-r.publicDeficitRatio:undefined,realGdpPerCapita:Number.isFinite(r.realGdpPerCapita)?r.realGdpPerCapita:1000*r.realGdp/population});
 }
 const through=Math.min(119,(Number(Q.year)-1972)*12+Number(Q.month)-1);
 for(const r of rows.values()){
  Object.assign(r,productionValues(r));
  const planned=financeBreakdown.expenditure.filter(item=>item.key!=='cashPaymentAdjustment');
  if(Number.isFinite(r.fiscalExpenditure)&&planned.every(item=>Number.isFinite(r[item.key])))
   r.cashPaymentAdjustment=r.fiscalExpenditure-planned.reduce((sum,item)=>sum+r[item.key],0);
 }
 return [...rows.values()].filter(r=>r.month<=through).sort((a,b)=>a.month-b.month);
}
let toneRows=[];
const signedResults=new Set(['realGdpGrowth','realGdpGrowth12','consumptionGrowth','fiscalBalance','budgetBalanceRatio','cashTradeBalance','netExports','reserveChange']);
const favorableDirection={realGdp:1,realGdpPerCapita:1,agriculturalOutputIndex:1,industrialOutputIndex:1,reserves:1,importCover:1,exportCash:1,investment:1,consumption:1,realCredit:1,
 inflation:-1,unemployment:-1,fxStress:-1,shortage:-1,totalDebt:-1,arrears:-1,unpaidService:-1,interestDue:-1,serviceDue:-1,oilPrice:-1,lendingRate:-1};
function resultTone(metric,row,previous){
 const value=row?.[metric.key];if(!Number.isFinite(value))return 'neutral';
 let score=value;
 if(!signedResults.has(metric.key)){
  const direction=favorableDirection[metric.key];previous=previous||toneRows.find(r=>r.month===row.month-1);
  if(!direction||!Number.isFinite(previous?.[metric.key]))return 'neutral';
  score=direction*(value-previous[metric.key]);
 }
 return Math.abs(score)<1e-9?'neutral':score>0?'positive':'negative';
}
function resultText(metric,row,text){return '<span class="economic-result" data-tone="'+resultTone(metric,row)+'">'+text+'</span>';}
function chart(rows,metric,year){
 const key=metric.key,label=metric.name,decimals=decimalsOf(metric);
 const count=metric.months||12,through=rows.at(-1)?.month??0,start=metric.months?Math.max(0,through-count+1):(year-1972)*12;
 const points=rows.filter(r=>r.month>=start&&r.month<start+count&&Number.isFinite(r[key]));if(!points.length)return '<p class="economic-empty">No recorded figures for this year.</p>';
 const values=points.map(r=>valueOf(metric,r));let lo=Math.min(...values,...(metric.zeroLine?[0]:[])),hi=Math.max(...values,...(metric.zeroLine?[0]:[])),pad=Math.max((hi-lo)*.15,Math.abs(hi)*.03,.1);lo-=pad;hi+=pad;
 const width=metric.chartWidth||520,height=metric.chartHeight||202;
 const x=m=>56+(m-start)*(width-80)/(count-1),y=v=>height-38-(v-lo)/(hi-lo)*(height-70);
 let grid='';for(let i=0;i<4;i++){const v=lo+(hi-lo)*i/3,yy=y(v);grid+='<line x1="56" x2="'+(width-24)+'" y1="'+yy+'" y2="'+yy+'" class="economic-gridline"/><text x="48" y="'+(yy+4)+'" text-anchor="end">'+format(v,decimals)+'</text>';}
 if(metric.zeroLine)grid+='<line x1="56" x2="'+(width-24)+'" y1="'+y(0)+'" y2="'+y(0)+'" class="economic-zero-line"/>';
 for(let i=0;i<count;i++){const m=start+i,crossYear=Math.floor(start/12)!==Math.floor((start+count-1)/12);grid+='<text x="'+x(m)+'" y="'+(height-15)+'" text-anchor="middle">'+months[m%12]+(crossYear?' '+String(1972+Math.floor(m/12)).slice(-2):'')+'</text>';}
 let lines='';
 const line=(x1,y1,x2,y2,tone)=>'<path class="economic-trend" data-tone="'+tone+'" d="M'+x1+','+y1+' L'+x2+','+y2+'"/>';
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i];if(q.month!==p.month+1)continue;
  const pv=valueOf(metric,p),qv=valueOf(metric,q),px=x(p.month),qx=x(q.month);
  if(signedResults.has(key)&&pv*qv<0){
   const cross=px+(qx-px)*(-pv)/(qv-pv);
   lines+=line(px,y(pv),cross,y(0),resultTone(metric,p))+line(cross,y(0),qx,y(qv),resultTone(metric,q));
  }else lines+=line(px,y(pv),qx,y(qv),resultTone(metric,q,p));
 }
 const dots=points.map(p=>'<circle data-tone="'+resultTone(metric,p)+'" cx="'+x(p.month)+'" cy="'+y(valueOf(metric,p))+'" r="3"><title>'+months[p.month%12]+' '+(1972+Math.floor(p.month/12))+': '+format(valueOf(metric,p),decimals)+metric.unit+'</title></circle>').join('');
 return '<svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+label+(metric.months?' · latest six months':' by month in '+year)+'"><title>'+label+' · '+year+'</title>'+grid+'<g class="economic-series">'+lines+dots+'</g></svg>';
}
function card(metric,rows,year,detail=''){
 const row=rows.filter(r=>Number.isFinite(r[metric.key])).at(-1),value=valueOf(metric,row);
 return '<article data-metric="'+metric.key+'" class="economic-indicator'+(metric.zeroLine?' economic-balance-card':'')+'"><h2>'+metric.name+'</h2><div class="economic-value">'+resultText(metric,row,format(value,decimalsOf(metric))+(Number.isFinite(value)&&metric.unit==='%'?'%':''))+(Number.isFinite(value)&&metric.unit!=='%'?'<span class="economic-unit">'+metric.unit.trim()+'</span>':'')+'</div>'+detail+chart(rows,metric,year)+'</article>';
}
function financeTables(rows){
 const row=rows.at(-1);
 const money=signedAmount;
 const table=(kind,title,totalKey)=>{
  const direction=kind==='expenditure'?-1:1;
  return '<table class="public-finance-table"><caption>'+title+'</caption><tbody>'+financeBreakdown[kind].map(item=>'<tr data-finance-key="'+item.key+'"><th scope="row">'+item.name+'</th><td>'+money(row?.[item.key],direction)+'</td></tr>').join('')+'</tbody><tfoot><tr data-finance-key="'+totalKey+'"><th scope="row">Total '+kind+'</th><td>'+money(row?.[totalKey],direction)+'</td></tr></tfoot></table>';
 };
 // Savings may exceed planned spending; the model floors total expenditure at zero.
 const plannedItems=financeBreakdown.expenditure.filter(item=>item.key!=='cashPaymentAdjustment');
 const floored=row&&plannedItems.every(item=>Number.isFinite(row[item.key]))&&plannedItems.reduce((sum,item)=>sum+row[item.key],0)<0;
 const financing=Number.isFinite(row?.financialAcquisitions)?'<table class="public-finance-table"><caption>Financing</caption><tbody><tr><th scope="row">Loans, equity and asset purchases</th><td>'+money(row.financialAcquisitions,-1)+'</td></tr><tr><th scope="row">Net financing required</th><td>'+money(row.cashFinancingNeed,-1)+'</td></tr></tbody></table>':'';
 return '<article class="public-finance-accounts" aria-label="Revenue and expenditure breakdown"><p class="public-finance-units">Billion TL per month</p><div class="public-finance-columns">'+table('revenue','Revenue','fiscalRevenue')+table('expenditure','Expenditure','fiscalExpenditure')+'</div>'+financing+(floored?'<p>Total expenditure has a minimum of zero after savings.</p>':'')+'</article>';
}
function paymentTable(rows){
 const row=rows.at(-1);
 return '<article class="public-finance-payments" aria-label="Balance of payments"><table class="public-finance-table"><caption>Balance of payments<span class="finance-caption-unit">Million USD per month</span></caption><tbody>'+externalPayments.map(item=>'<tr data-external-key="'+item.key+'"'+(item.subtotal?' class="public-finance-subtotal"':'')+'><th scope="row">'+item.name+'</th><td>'+signedAmount(row?.[item.key],item.direction)+'</td></tr>').join('')+'</tbody><tfoot><tr data-external-key="reserveChange"><th scope="row">Change in foreign reserves</th><td>'+signedAmount(row?.reserveChange)+'</td></tr></tfoot></table></article>';
}
function debtTable(rows){
 const row=rows.at(-1);
 const items=[
  {key:'interestDue',name:'Interest due'},
  {key:'principalDue',name:'Principal due'},
  {key:'serviceDue',name:'Total debt service due',subtotal:true},
  {key:'interestPaid',name:'Interest paid'},
  {key:'principalPaid',name:'Principal repaid'},
  {key:'unpaidService',name:'Unpaid debt service'},
  {key:'arrears',name:'Accumulated arrears'}
 ];
 return '<table class="public-finance-table foreign-debt-ledger"><caption>Debt payments<span class="finance-caption-unit">Million USD · monthly flows; arrears are outstanding stock</span></caption><tbody>'+items.map(item=>'<tr data-debt-key="'+item.key+'"'+(item.subtotal?' class="public-finance-subtotal"':'')+'><th scope="row">'+item.name+'</th><td>'+format(row?.[item.key],3)+'</td></tr>').join('')+'</tbody></table>';
}
function overviewValue(metric,row){
 const value=valueOf(metric,row),amount=metric.signed?signedAmount(value):format(value,decimalsOf(metric));
 return resultText(metric,row,amount+(Number.isFinite(value)&&metric.unit==='%'?'%':''))+(Number.isFinite(value)&&metric.unit!=='%'?'<span class="overview-unit">'+metric.unit.trim()+'</span>':'');
}
function overviewStat(metric,row){
 return '<div class="overview-stat" data-metric="'+metric.key+'"><h3>'+metric.name+'</h3><strong>'+overviewValue(metric,row)+'</strong></div>';
}
function overviewDashboard(rows,year){
 const row=rows.at(-1);
 const topline=[{key:'realGdp',name:'Real GDP',unit:' billion TL · 1968 prices',decimals:3},metrics[3],metrics[2]];
 const highlights=[
  {title:'Public Finance',primary:{...publicFinanceMetrics[0],signed:true},details:[
   {key:'fiscalRevenue',name:'Revenue',unit:' billion TL/month',decimals:3},
   {key:'fiscalExpenditure',name:'Expenditure',unit:' billion TL/month',decimals:3},
   {...publicFinanceMetrics[1],name:'Deficit / surplus (% of GDP)'}
  ]},
  {title:'Foreign',primary:foreignCurrencyMetrics[0],details:[
   foreignCurrencyMetrics[1],
   {...foreignTradeMetrics[0],signed:true},
   {key:'totalDebt',name:'External debt',unit:' billion USD',scale:.001,decimals:3}
  ]},
  {title:'Production & Investment',primary:productionGroups[0].metrics[1],details:[
   productionGroups[0].metrics[0],
   {key:'investment',name:'Investment',unit:' billion TL · 1968 prices',decimals:3}
  ]},
  {title:'Money & Banking',primary:bankingGroups[0].metrics[0],details:[
   bankingGroups[0].metrics[1],
   bankingGroups[1].metrics[1],
   bankingGroups[2].metrics[0]
  ]}
 ];
 return '<section class="overview-dashboard" aria-label="Economic dashboard"><div class="overview-topline">'+topline.map(m=>overviewStat(m,row)).join('')+'</div><div class="overview-pulse"><div class="overview-growth">'+card(metrics[0],rows,year)+'</div><div class="overview-inflation">'+card(metrics[1],rows,year)+'</div></div><div class="overview-highlights">'+highlights.map((group,i)=>'<article class="overview-highlight" aria-labelledby="overview-highlight-'+i+'"><h2 id="overview-highlight-'+i+'">'+group.title+'</h2>'+overviewStat(group.primary,row)+'<dl>'+group.details.map(m=>'<div data-metric="'+m.key+'"><dt>'+m.name+'</dt><dd>'+overviewValue(m,row)+'</dd></div>').join('')+'</dl></article>').join('')+'</div></section>';
}
// AD_FISCAL_YEAR_FORECAST_V1: reuse the existing public-finance table styling.
// AD_ECONOMY_SIDEBAR_V1: same forecast and signed formatting as the full overview.
function sidebarBudgetBalance(Q){
 let report;
 try { report=root.AnatolianMacro?.fiscalYearForecast(Q); }
 catch(error){console.warn('Sidebar budget forecast unavailable:',error);return 'Unavailable';}
 const value=report?.revised?.balance;
 if(!Number.isFinite(value))return 'Unavailable';
 const rounded=Number(value.toFixed(3));
 const color=rounded>0?'#008000':rounded<0?'#c00000':'';
 const amount=signedAmount(value)+' billion TL';
 return color?'<span style="color: '+color+'">'+amount+'</span>':amount;
}
function fiscalYearPanel(Q){
 let report;
 try { report=root.AnatolianMacro?.fiscalYearForecast(Q); }
 catch(error){console.warn('Fiscal-year forecast unavailable:',error);return '<p>Fiscal-year forecast temporarily unavailable.</p>';}
 if(!report)return '';
 const year=1972+Math.floor(report.start/12);
 const money=v=>Number.isFinite(v)?signedAmount(v):'Unavailable';
 const row=(label,value)=>'<tr><th scope="row">'+label+'</th><td>'+money(value)+'</td></tr>';
 const monthLabel=m=>months[m%12]+' '+(1972+Math.floor(m/12));
 return '<article class="public-finance-accounts" aria-label="Fiscal-year budget forecast"><h2>Fiscal year '+year+'–'+(year+1)+'</h2><p>March–February · billion nominal TL'+(report.current<report.start?' · upcoming fiscal year':'')+'</p>'+ 
 '<table class="public-finance-table"><caption>Budget outlook</caption><tbody>'+row('Original March projection',report.original?.balance)+row('Recorded balance ('+report.actual.months+' months)',report.actual.balance)+row('Remaining projected balance ('+report.future.months+' months)',report.future.balance)+row('Projected annual revenue',report.revised?.revenue)+row('Projected annual expenditure',report.revised?.expenditure)+'</tbody><tfoot>'+row('Revised annual budget balance',report.revised?.balance)+'</tfoot></table>'+ 
 (report.complete?'':'<p>A full-year total is unavailable because some months fall outside the available economic model or recorded history.</p>')+
 '<details><summary>Monthly budget breakdown</summary><table class="public-finance-table"><thead><tr><th>Month</th><th>Account</th><th>Revenue</th><th>Expenditure</th><th>Balance</th></tr></thead><tbody>'+report.rows.map(r=>'<tr><th scope="row">'+monthLabel(r.month)+'</th><td>'+r.status+'</td><td>'+money(r.revenue)+'</td><td>'+money(r.expenditure)+'</td><td>'+money(r.balance)+'</td></tr>').join('')+'</tbody></table></details><p>Forecast assumes existing policies and commitments; settled months are not rewritten.</p></article>';
}
function financeDashboard(rows,year){
 const funding=publicFinanceMetrics.slice(1).map(metric=>card(metric,rows,year)).join('');
 return '<section class="public-finance-dashboard" aria-label="Public finance dashboard"><div class="finance-balance">'+card(publicFinanceMetrics[0],rows,year)+'</div>'+financeTables(rows)+'<div class="finance-external">'+paymentTable(rows)+'</div><div class="finance-outlook"><div class="finance-funding">'+funding+'</div><div class="finance-government">'+card(governmentMetric,rows,year)+'</div></div></section>';
}
function foreignDashboard(rows,year,all){
 const row=rows.at(-1),tradeRows=all.filter(r=>r.month>=0);
 const change='<div class="foreign-card-notes"><p>Change in foreign reserves: <strong>'+signedAmount(row?.reserveChange)+'</strong> million USD/month</p><p>Foreign currency stress: <strong>'+format(Number.isFinite(row?.fxStress)?100*row.fxStress:undefined,1)+'%</strong></p></div>';
 const panel=(metric,data,classes,detail='')=>card(metric,data,year,detail).replace('class="economic-indicator','class="economic-indicator '+classes);
 return '<section class="foreign-dashboard" aria-label="Foreign economy"><div class="foreign-pair foreign-pair-top">'+
 '<h2 class="foreign-group-title foreign-trade-heading">Foreign Trade</h2><h2 class="foreign-group-title foreign-currency-heading">Foreign Currency</h2>'+
 panel(foreignTradeMetrics[0],tradeRows,'foreign-hero foreign-trade-hero','<div class="foreign-card-notes" aria-hidden="true"></div>')+
 panel(foreignCurrencyMetrics[0],rows,'foreign-hero foreign-reserve-hero',change)+
 panel(foreignTradeMetrics[1],tradeRows,'foreign-small foreign-export')+
 panel(foreignTradeMetrics[2],tradeRows,'foreign-small foreign-import')+
 panel(foreignCurrencyMetrics[1],rows,'foreign-cover')+
 '</div><div class="foreign-pair foreign-pair-bottom">'+
 '<h2 class="foreign-group-title foreign-supply-heading">Import Supply</h2><h2 class="foreign-group-title foreign-debt-heading">External Debt</h2>'+
 panel(importSupplyMetrics[0],rows,'foreign-medium foreign-shortage')+
 panel({key:'totalDebt',name:'Total external debt',unit:' billion USD',scale:.001,decimals:3},rows,'foreign-medium foreign-total-debt')+
 panel(importSupplyMetrics[1],rows,'foreign-small foreign-oil-price')+
 panel(importSupplyMetrics[2],rows,'foreign-small foreign-oil-payments')+
 '<div class="foreign-payments"><h2 class="foreign-payments-title">Debt payments</h2><p class="foreign-payments-unit">Million USD · monthly flows; arrears are outstanding stock</p>'+debtTable(rows)+'</div></div></section>';
}
function sectorTable(rows){
 const row=rows.at(-1),valid=Number.isFinite(row?.realGdp)&&row.realGdp>0;
 const share=key=>valid&&Number.isFinite(row.sectorOutput?.[key])?100*row.sectorOutput[key]/row.realGdp:undefined;
 const bar=sectors.every(item=>Number.isFinite(share(item.key)))?'<div class="economic-sector-bar" role="img" aria-label="Sector shares of GDP">'+sectors.map((item,i)=>'<span class="economic-sector-'+i+'" style="width:'+share(item.key)+'%" title="'+item.name+': '+format(share(item.key),1)+'%"></span>').join('')+'</div>':'';
 return bar+'<table class="public-finance-table economic-sector-table"><caption>Share of real GDP</caption><tbody>'+sectors.map((item,i)=>'<tr><th scope="row"><span class="economic-sector-key economic-sector-'+i+'"></span>'+item.name+'</th><td>'+format(share(item.key),1)+(Number.isFinite(share(item.key))?'%':'')+'</td></tr>').join('')+'</tbody></table>';
}
function groupedDashboard(groups,rows,year){
 return '<section class="economic-group-dashboard">'+groups.map(group=>'<div class="economic-group'+(group.wide?' economic-group-wide':'')+'"><h2 class="economic-group-title">'+group.title+'</h2>'+(group.sectors?sectorTable(rows):'<div class="economic-group-cards'+(group.wide?' economic-group-three':'')+'">'+group.metrics.map(m=>card({...m,chartWidth:360},rows,year)).join('')+'</div>')+'</div>').join('')+'</section>';
}
function financeMinisterFor(Q){
 const name=String(Q.finance_minister||'Vacant');
 const portrait=/Baykal/i.test(name)?'img/portraits/DenizBaykal.jpg':/Müezzinoğlu/i.test(name)?'img/portraits/Muezzinoglu.jpg':null;
 return {name,portrait};
}
function financeMinister(Q){
 const minister=financeMinisterFor(Q),name=minister.name;
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const portrait=minister.portrait?'<img src="'+escape(minister.portrait)+'" alt="'+escape(name)+'">':'<svg viewBox="0 0 100 130" role="img" aria-label="Portrait unavailable"><circle cx="50" cy="38" r="23"/><path d="M12 125v-20c0-28 16-42 38-42s38 14 38 42v20Z"/></svg>';
 return '<figure class="economic-governor" data-minister="'+escape(name)+'">'+portrait+'<figcaption><strong>Minister of Finance</strong><span>'+escape(name)+'</span></figcaption></figure>';
}
function bankingDashboard(rows,year,Q){
 const media='<div class="economic-banking-media"><div class="banking-bank-logo"><img src="img/tcmb.png?v=2" alt="Türkiye Cumhuriyet Merkez Bankası" width="2400" height="2400"></div>'+financeMinister(Q)+'</div>';
 return groupedDashboard(bankingGroups,rows,year).replace('<div class="economic-group"><h2 class="economic-group-title">Money Supply</h2>',media+'<div class="economic-group"><h2 class="economic-group-title">Money Supply</h2>');
}
function productionDashboard(rows,year){
 const row=rows.at(-1);
 const components=[
  {key:'consumption',name:'Household consumption',unit:' billion TL · 1968 prices',decimals:3},
  {key:'investment',name:'Investment',unit:' billion TL · 1968 prices',decimals:3},
  {key:'government',name:'Government expenditure',unit:' billion TL · 1968 prices',decimals:3},
  {key:'netExports',name:'Net exports',unit:' billion TL · 1968 prices',decimals:3,zeroLine:true}
 ];
 const equation='<div class="economic-gdp-equation" aria-label="GDP equals household consumption plus investment plus government expenditure plus net exports"><div><strong>GDP</strong><span>'+format(row?.realGdp,3)+'</span></div><b>=</b>'+components.map((m,i)=>(i?'<b>+</b>':'')+'<div><strong>'+m.name+'</strong><span>'+format(row?.[m.key],3)+'</span></div>').join('')+'</div>';
 const gdp='<div class="economic-group economic-group-wide economic-gdp"><h2 class="economic-group-title">GDP</h2><p class="economic-gdp-unit">Annualized billion TL · 1968 prices</p>'+equation+'<div class="economic-gdp-headline">'+card({key:'realGdp',name:'Real GDP',unit:' billion TL · 1968 prices',decimals:3},rows,year)+'</div><div class="economic-group-cards economic-gdp-components">'+components.map(m=>card({...m,chartWidth:300},rows,year,m.key==='netExports'?'<p class="economic-gdp-trade">Exports: '+format(row?.exports,3)+'<br>Imports: '+format(row?.imports,3)+'</p>':'')).join('')+'</div></div>';
 return groupedDashboard(productionGroups,rows,year).replace('</section>',gdp+'</section>');
}
const projectEscape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function projectPanel(Q){
 const finance=root.AnatolianActionFinance,entries=finance.projectEntries(Q);if(!entries.length)return '';
 const last=Q.macro_model?.history?.at(-1),pending=[...(last?.r9?.pending||[]),...(last?.ministry15FinancialPending||[])];
 const names={59:'University tuition'};
 const date=m=>(1972+Math.floor(m/12))+'-'+String(m%12+1).padStart(2,'0');
 return '<section class="economic-projects"><h2>Financial inputs</h2><p>Record confirmed national fiscal amounts where source data is unresolved. Reports affect future monthly calculations; settled accounts stay unchanged.</p>'+entries.map(e=>{
  const month=Math.max(e.start,(Q.macro_model?.lastMonth??-1)+1,(Q.year-1972)*12+Q.month-1);
  const reasons=[...new Set(pending.filter(p=>p.id!==undefined?p.id===e.id:p.row===e.action).map(p=>p.reason))];
  const reports=Q.action_contract_outcomes?.[e.id]||{},saved=Object.keys(reports).sort((a,b)=>Number(a)-Number(b));
  return '<details data-project="'+e.id+'"><summary>'+projectEscape(names[e.action]||e.name)+' · Project '+e.id+'</summary><p>Public funding: '+projectEscape(e.channel==='expenditure'?'ordinary expenditure':e.channel==='loan'?'loan (financial asset)':e.channel==='equity'?'equity acquisition':'asset acquisition')+'.</p>'+(reasons.length?'<p class="economic-project-status">Awaiting reported results: '+projectEscape(reasons.join('; '))+'</p>':'')+(saved.length?'<p>Reports saved for '+saved.map(m=>date(Number(m))).join(', ')+'.</p>':'')+(month>119?'<p>No unsettled campaign months remain.</p>':'<form data-project-form="'+e.id+'"><label>Reporting month<input type="month" name="reportMonth" min="'+date(month)+'" max="1981-12" value="'+date(month)+'" required></label><p class="economic-project-help">Enter the confirmed national annual amount. Enter 0 only for a confirmed zero.</p><div class="economic-project-fields">'+e.fields.map(f=>'<label>'+projectEscape(f.label)+(f.type==='boolean'?'<select name="'+f.key+'" required><option value="">Select…</option><option value="true">Yes</option><option value="false">No</option></select>':'<input name="'+f.key+'" '+(f.type==='text'?'type="text" maxlength="120"':'type="number" step="'+(f.integer?'1':'any')+'" '+(!f.signed?'min="0" ':'')+(f.max!==undefined?'max="'+f.max+'" ':''))+'required>')+'</label>').join('')+'</div><button type="submit">Save project report</button><p class="economic-project-message" role="status" aria-live="polite"></p></form>')+'</details>';
 }).join('')+'</section>';
}
function bindProjectForms(Q){
 for(const form of screen.querySelectorAll('[data-project-form]')){
  const entry=root.AnatolianActionFinance.projectEntries(Q).find(e=>e.id===Number(form.dataset.projectForm));
  const month=()=>{const [y,m]=form.elements.reportMonth.value.split('-').map(Number);return (y-1972)*12+m-1;};
  const fill=()=>{
   const m=month(),legacy=Q.ministry15_outcomes?.[entry.id]||{};
   const x={...entry.input,...legacy,...entry.input?.monthlyOutcomes?.[m],...legacy.monthlyOutcomes?.[m],...Q.action_contract_outcomes?.[entry.id]?.[m]};
   for(const field of entry.fields)form.elements[field.key].value=x[field.key]===undefined?'':String(x[field.key]);
  };
  form.elements.reportMonth.onchange=fill;fill();
  form.onsubmit=event=>{
   event.preventDefault();const message=form.querySelector('.economic-project-message');
   try{
    if(!form.reportValidity())return;
    const observation={};for(const f of entry.fields){const value=form.elements[f.key].value;observation[f.key]=f.type==='boolean'?value==='true':f.type==='text'?value.trim():Number(value);}
    root.AnatolianActionFinance.setContractOutcome(Q,entry.id,month(),observation);
    message.textContent='Report saved. It will be used when that month is calculated.';
   }catch(error){message.textContent=error.message;}
  };
 }
}
function crisisNotices(rows){
 const row=rows.at(-1);if(!row)return '';
 const baseline=root.AnatolianEconomyBaseline;
 // Older saves published [] because the game adapter omitted crisis metadata.
 // Deriving labels here repairs their display without replaying any shock.
 const active=baseline.externalCrisesFor(row.month);
 if(!active.length)return '';
 const icon=kind=>kind==='oil'?'<img src="img/petrol.jpg" alt="">':kind==='agriculture'?'<img class="economic-crisis-farm" src="img/coalition-rural.png" alt="">':kind==='currency'?'<span aria-hidden="true">$</span>':kind==='rates'?'<span aria-hidden="true">%</span>':'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="8" ry="18"/><path d="M6 24h36M9 15h30M9 33h30"/></svg>';
 return '<section class="economic-crises" aria-label="Active economic crises"><h2>Active economic crises</h2><div class="economic-crisis-list">'+active.map(shock=>'<article class="economic-crisis" data-crisis="'+shock.id+'"><div class="economic-crisis-icon">'+icon(shock.kind)+'</div><div><h3>'+shock.name+'</h3><p>'+shock.description+'</p><small>'+(shock.operation==='add_once'?'':'Since ')+months[shock.month%12]+' '+(1972+Math.floor(shock.month/12))+'</small></div></article>').join('')+'</div></section>';
}
let screen=null,priorFocus=null,selectedSection='overview';
function fitDetailCharts(){
 if(!screen?.isConnected||!['production','foreign'].includes(selectedSection))return;
 const Q=root.dendryUI?.dendryEngine?.state?.qualities;if(!Q)return;
 const all=records(Q),year=1972+Math.floor((all.at(-1)?.month||0)/12),rows=all.filter(r=>r.month>=0&&1972+Math.floor(r.month/12)===year);
 let specs=[];
 if(selectedSection==='production'){
  const groups=screen.querySelectorAll('.economic-group-dashboard>.economic-group');
  if(groups.length>1)specs=productionGroups[0].metrics.map(metric=>({metric:{...metric,chartWidth:360},reference:groups[1],heading:groups[1].querySelector('h2')}));
 }else specs=importSupplyMetrics.slice(1).map(metric=>({metric,reference:screen.querySelector('.foreign-payments table'),heading:screen.querySelector('.foreign-payments-title')}));
 let changed=false;
 for(const spec of specs){
  const card=screen.querySelector('[data-metric="'+spec.metric.key+'"]'),svg=card?.querySelector('svg');if(!svg||!spec.reference||!spec.heading)continue;
  const ownHeading=selectedSection==='production'?card.closest('.economic-group').querySelector('h2'):card.querySelector('h2');
  const aligned=Math.abs(ownHeading.getBoundingClientRect().top-spec.heading.getBoundingClientRect().top)<2;
  const box=svg.getBoundingClientRect(),width=spec.metric.chartWidth||520;
  const height=aligned&&box.width>0?Math.max(202,(spec.reference.getBoundingClientRect().bottom-box.top)*width/box.width):202;
  if(Math.abs(svg.viewBox.baseVal.height-height)>.5){svg.outerHTML=chart(rows,{...spec.metric,chartHeight:height},year);changed=true;}
 }
 if(changed){root.AnatolianScreens.refresh?.();root.requestAnimationFrame(fitDetailCharts);}
}

function render(){
 const Q=root.dendryUI?.dendryEngine?.state?.qualities;if(!Q||!screen)return;
 toneRows=records(Q);
 const all=toneRows,years=all.filter(r=>r.month>=0).map(r=>1972+Math.floor(r.month/12));
 const year=years.at(-1)||Math.max(1972,Math.min(1981,Number(Q.year)||1972));
 const rows=all.filter(r=>r.month>=0&&1972+Math.floor(r.month/12)===year);
 const section=sections[selectedSection];
 screen.innerHTML='<section class="economic-window game-window'+(selectedSection==='finance'?' economic-finance-window':'')+'" aria-labelledby="economic-title"><nav class="economic-tabs tab_container" aria-label="Economy tabs">'+Object.entries(sections).map(([id,item])=>'<button class="tab_button'+(id===selectedSection?' active':'')+'" '+(id===selectedSection?'aria-current="page" ':'')+'type="button" data-economic-section="'+id+'">'+item.title+'</button>').join('')+'</nav><header class="economic-heading"><h1 id="economic-title">'+section.title+'</h1></header>'+(['finance','overview'].includes(selectedSection)?fiscalYearPanel(Q):'')+(selectedSection==='finance'?financeDashboard(rows,year):selectedSection==='foreign'?foreignDashboard(rows,year,all):selectedSection==='production'?productionDashboard(rows,year):selectedSection==='banking'?bankingDashboard(rows,year,Q):overviewDashboard(rows,year))+(selectedSection==='overview'?crisisNotices(all):'')+'</section>';
 if(screen.isConnected)root.AnatolianScreens.refresh?.();
 if(selectedSection==='production'){screen.querySelector('.economic-window').insertAdjacentHTML('beforeend',projectPanel(Q));bindProjectForms(Q);}
 root.requestAnimationFrame(fitDetailCharts);
 for(const button of screen.querySelectorAll('[data-economic-section]'))button.onclick=()=>{
  if(selectedSection===button.dataset.economicSection)return;
  const x=root.scrollX,y=root.scrollY;selectedSection=button.dataset.economicSection;render();
  screen.querySelector('[aria-current="page"]').focus({preventScroll:true});root.scrollTo(x,y);
 };

}
function close(){if(!screen)return;root.AnatolianScreens.close(screen);document.body.classList.remove('economic-overview-active');screen.remove();screen=null;if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});priorFocus=null;}
// AD_ECONOMY_ACCESS_1972_V1: direct launch is subject to the same rule as the sidebar.
function open(){if(!root.document||!root.AnatolianMacro?.economyScreenAvailable?.(root.dendryUI?.dendryEngine?.state?.qualities))return;if(screen)close();priorFocus=document.activeElement;selectedSection='overview';screen=document.createElement('div');screen.id='economic-overview-screen';screen.style.fontFamily=root.getComputedStyle(document.getElementById('content')||document.body).fontFamily;render();root.AnatolianScreens.open(screen,close);document.body.classList.add('economic-overview-active');root.AnatolianScreens.focus();}
root.addEventListener?.('resize',()=>root.requestAnimationFrame(()=>root.requestAnimationFrame(fitDetailCharts)));
root.AnatolianEconomicOverview={open,close,sidebarBudgetBalance,records,metrics,publicFinanceMetrics,financeBreakdown,externalPayments,foreignTradeMetrics,foreignCurrencyMetrics,financeMinisterFor,projectPanel,crisisNotices};
})(globalThis);
