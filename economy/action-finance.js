/* Monetary ministry-action commitments. Source amounts are million 1972 TL;
 * settlements are billion current TL/month (equation 179). No point conversion.
 * Contract-specific amounts belong in Q.action_financial_inputs[actionNumber].
 */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const source = node ? require('./data/ministry-action-source.json') : root.AnatolianMinistryActionSource;
  const supplementary = node ? require('./supplementary-inputs.js') : root.AnatolianSupplementaryInputs;
  const byNumber = new Map(source.actions.map(a => [a.number, a]));
  const byScene = new Map(source.actions.flatMap(a => a.scenes.map(s => [s, a])));
  // Historical discretionary funding is outside the 175 ministry-action rows.
  byScene.set('ohp_funding.fund', {number:'ohd-funding', name:'ÖHD replacement funding',
    cost:{initial:null, annual:0, annualRevenueLoss:0}, timing:{}});
  const PRICE_1972 = 1.0880020300790547;
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const monthOf = Q => (Q.year - 1972) * 12 + Q.month - 1;
  const finite = (name,v) => { if (!Number.isFinite(v)) throw new Error('Required monetary input: '+name); return v; };
  function ensure(Q) {
    // Existing saves retain their actual macro accounts. Points have no TL value.
    delete Q.budget; delete Q.yearly_budget; delete Q.nationalize_budget;
    return Q.action_finance ||= {version:1, nextId:1, commitments:[], settlements:{}};
  }
  function resolve(Q, action) {
    const input = Q.action_financial_inputs?.[action.number] || {};
    const cost = {...action.cost};
    const needed = [];
    const channels = {7:'asset', 97:'loan', 132:'equity', 160:'equity', 161:'asset', 162:'asset', 163:'equity', 164:'loan'};
    let channel = input.channel || action.cost.research?.channel || channels[action.number] || 'expenditure';
    if (!['asset','loan','equity','expenditure'].includes(channel)) throw new Error('Unknown monetary channel: '+channel);
    const tax = [16,28,31,60,61,62,65,66,67,68,69,70,71,72,73].includes(action.number);
    for (const key of ['initial','annual','annualRevenueLoss']) {
      if (own(input,key)) cost[key] = finite(key,input[key]);
    }
    // These tax decisions change the existing tax calculation. Do not also post
    // a second, fixed revenue loss or the old point reward.
    if (tax && cost.annualRevenueLoss === null) cost.annualRevenueLoss = 0;
    // The new upper/progressive tariff needs the complete taxable distribution;
    // the 1973 declared-income reference is not a 1972 national tax base.
    if ([60,61,70].includes(action.number) && !own(input,'annualRevenueChange')) needed.push('actual annual tax-receipt change (million 1972 TL)');
    if([61,65,70].includes(action.number) && Q.action_finance?.commitments.some(e=>[61,65,70].includes(e.action)&&e.action!==action.number) && !input.netOfExistingTaxChanges) needed.push('tax-base overlap reconciliation with the existing upper-income policy');
    if (action.number === 62 && !Q.macro_model?.history?.length) needed.push('current customs and domestic tax bases');
    if (action.number === 28 && !own(input,'importTaxRateChange')) needed.push('selective tariff equivalent');
    if ([24,168].includes(action.number) && own(input,'outstandingCreditMillion1972Tl') && typeof input.treasuryCoversSubsidy === 'boolean') {
      // Loan principal is a financial asset, never ordinary expenditure.
      cost.annual = input.treasuryCoversSubsidy
        ? finite('outstanding credit',input.outstandingCreditMillion1972Tl) * supplementary.parameter('credit_interest_subsidy') : 0;
    }
    if (action.number === 18 && own(input,'deliveredMarketValueMillion1972Tl')) {
      const result = supplementary.procurementGuarantee(input);
      cost.initial = 0;
      cost.annual = result.additionalExpenditure;
    }
    if (action.number === 98 && own(input,'avoidedPrisonerDays')) {
      cost.annual = 0;
      cost.initial = -supplementary.amnestyFoodSavings(input.avoidedPrisonerDays);
    }
    // Null means unpriced/conditional, not free. Known components remain intact.
    for (const key of ['initial','annual','annualRevenueLoss']) if (cost[key] === null) needed.push(key+' amount or contract');
    if ([97,127,132,160,164].includes(action.number) && !action.cost.research?.channel && !own(input,'channel')) needed.push('confirmed Treasury transaction type (grant, equity or loan)');
    if ([132,160].includes(action.number) && !own(input,'publicShare')) needed.push('actual Treasury share');
    if (own(input,'publicShare')) {
      if (!(input.publicShare >= 0 && input.publicShare <= 1)) throw new Error('Treasury share must be between 0 and 1.');
      if(cost.initial!==null)cost.initial *= input.publicShare;
    }
    const fiscal = action.timing.fiscal || {lagMonths:0,rampMonths:1,durationMonths:null};
    const schedule = {...fiscal};
    if(action.number===18)schedule.durationMonths=supplementary.parameter('guarantee_contract_years')*12;
    // No invented multi-month project period when the source has none. An
    // unscheduled initial payment is due once, at the next unsettled month.
    schedule.projectMonths = input.projectMonths ?? action.cost.research?.projectMonths ?? fiscal.durationMonths ?? 1;
    if (!Number.isInteger(schedule.projectMonths) || schedule.projectMonths < 1) throw new Error('Project months must be a positive integer.');
    return {cost,channel,needed,schedule,input,tax};
  }
  function quote(Q, scene) {
    const a = byScene.get(scene); if (!a) return null;
    try { return {action:a,...resolve(Q,a)}; }
    catch (error) { return {action:a,needed:[error.message]}; }
  }
  function reason(Q,scene) { const q=quote(Q,scene); return q?.needed.length ? 'Funding details required: '+q.needed.join('; ')+'.' : ''; }
  const fmt = n => new Intl.NumberFormat('en',{maximumFractionDigits:3}).format(n);
  // AD_ANNUAL_ACTION_PRICES_V1: January opening price level, held throughout the year.
  // Actual settlement indexation remains monthly; commitments remain in 1972 TL.
  function annualQuoteFactor(Q) {
    const year=Number(Q?.year);
    if(!Number.isInteger(year)||year<=1972)return 1;
    const month=(year-1972)*12-1, model=Q.macro_model;
    const row=model?.history?.find(r=>r.month===month&&Number.isFinite(r.cpi)&&r.cpi>0)||
      model?.overviewHistory?.find(r=>r.month===month&&Number.isFinite(r.cpi)&&r.cpi>0);
    // No drifting current-month substitute for a missing historical index.
    return row ? row.cpi/PRICE_1972 : null;
  }
  const quoteFmt=n=>new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(n);
  function describe(Q,scene) {
    const q=quote(Q,scene); if (!q) return '';
    if (!q.cost) return reason(Q,scene);
    const factor=annualQuoteFactor(Q);
    const bits=[];
    if(factor===null&&[q.cost.initial,q.cost.annual,q.cost.annualRevenueLoss].some(v=>Number.isFinite(v)&&v!==0))return 'Annual price index unavailable.';
    if (q.cost.initial !== null && q.cost.initial !== 0) bits.push(quoteFmt(Math.abs(q.cost.initial)*factor)+' million TL '+(q.cost.initial<0?'saving':q.channel==='expenditure'?'project cost':q.channel+' financing'));
    if (q.cost.annual !== null && q.cost.annual !== 0) {
      const monthly=q.cost.research?.monthlyContinuation;
      bits.push(quoteFmt(Math.abs(q.cost.annual)*factor/(monthly?12:1))+' million TL/'+(monthly?'month':'year')+' '+(q.cost.annual<0?'saving':'operating cost')+(monthly?' after the first month':''));
    }
    if (q.cost.research?.programExpense) bits.push(quoteFmt(q.cost.research.programExpense*factor)+' million TL programme cost');
    if (q.cost.annualRevenueLoss) bits.push(quoteFmt(q.cost.annualRevenueLoss*factor)+' million TL/year revenue loss');
    return bits.join('. ')+(bits.length?'.':'');
  }
  function authorize(Q,scene,token) {
    const a=byScene.get(scene); if (!a) return null;
    const ledger=ensure(Q);
    if (token?.entry) return token.entry;
    const q=resolve(Q,a); if (q.needed.length) throw new Error(reason(Q,scene));
    const model=Q.macro_model;
    const start=Math.max(monthOf(Q), (model?.lastMonth ?? monthOf(Q))+1);
    q.schedule.lagMonths=Math.max(0,q.schedule.lagMonths-(start-monthOf(Q)));
    const entry={id:ledger.nextId++,action:a.number,scene,name:a.name,start,
      cost:q.cost,channel:q.channel,schedule:q.schedule,input:{...q.input},
      sourceCell:a.cost.cell,authorisedMonth:monthOf(Q)};
    ledger.commitments.push(entry);
    if(token) token.entry=entry;
    return entry;
  }
  function ramp(age,months) {return Math.min(1,(age+1)/Math.max(1,months));}
  function payments(entry,month) {
    const {cost:c,schedule:s}=entry, age=month-entry.start-s.lagMonths;
    if(age<0)return {initial:0,annual:0,revenueLoss:0};
    const d=s.projectMonths, active=s.durationMonths===null || age<s.durationMonths;
    let denominator=0;
    for(let j=0;j<d;j++)denominator+=ramp(j,s.rampMonths);
    const initial=age<d?c.initial*ramp(age,s.rampMonths)/denominator:0;
    const operatingAfterBuild=[53,58,175].includes(entry.action);
    const factor=c.research?.monthlyContinuation ? +(age>=d && active) : operatingAfterBuild ? +(age>=d) : active?ramp(age,s.rampMonths):0;
    return {initial,annual:c.annual/12*factor,revenueLoss:c.annualRevenueLoss/12*(active?ramp(age,s.rampMonths):0)};
  }
  function taxInputs(Q,month,previous) {
    const entries=ensure(Q).commitments;
    const base=Q.action_finance.taxBase ||= {
      direct:Q.macro_tax_direct ?? previous.directTaxRate,
      indirect:Q.macro_tax_indirect ?? previous.indirectTaxRate,
      imports:Q.macro_tax_import ?? previous.importTaxRate
    };
    let direct=base.direct, indirect=base.indirect, imports=base.imports, revenue=0;
    for(const e of entries){
      const age=month-e.authorisedMonth-(byNumber.get(e.action)?.timing.structural?.lagMonths||0); if(age<0||month<e.start)continue;
      const f=ramp(age,byNumber.get(e.action)?.timing.structural?.rampMonths||1);
      if([65,66].includes(e.action))direct+=.005*f;
      if(e.action===68)direct-=.005*f;
      if(e.action===67)indirect+=.005*f;
      if(e.action===69)indirect-=.005*f;
      if(e.action===16)imports+=.0025*f;
      if(e.action===31)imports-=.01*f;
      if(e.action===71)imports+=.1*supplementary.parameter('luxury_import_share_ref')*f;
      if(e.action===72)imports+=.02*f;
      if(e.action===73)imports-=.02*f;
      if(e.action===28)imports+=e.input.importTaxRateChange*f;
      if(e.action===62){
        const importBase=previous.exchangeRate*previous.importsUsd/1000;
        // Same monthly nominal tax base used by calculatePublicFinance.
        const indirectBase=previous.indirectTax/Math.max(previous.indirectTaxRate,1e-12);
        const cut=Math.min(.02*f,Math.max(0,imports));
        imports-=cut; indirect+=cut*importBase/Math.max(indirectBase,1e-12);
      }
      if([60,61,70].includes(e.action))revenue+=e.input.annualRevenueChange/12*f;
    }
    return {directTaxRate:Math.max(0,direct),indirectTaxRate:Math.max(0,indirect),importTaxRate:Math.max(0,imports),revenueMillion1972Tl:revenue};
  }
  function monthly(Q,month,previous) {
    const ledger=ensure(Q);
    if(ledger.settlements[month])return ledger.settlements[month];
    const tax=taxInputs(Q,month,previous), price=finite('previous price index',previous.cpi)/PRICE_1972/1000;
    let expenditure=0,revenue=tax.revenueMillion1972Tl,financial=0,ohalContinuing=0,ohalInitial=false;
    const rows=[];
    for(const e of ledger.commitments){
      const p=payments(e,month);
      // One ongoing emergency appropriation, even if the player renews OHAL.
      if(e.cost.research?.monthlyContinuation){
        if(p.initial)ohalInitial=true;
        if(Number(Q.OHAL)>0)ohalContinuing=Math.max(ohalContinuing,p.annual);
      }else expenditure+=p.annual;
      revenue-=p.revenueLoss;
      if(e.channel==='expenditure')expenditure+=p.initial;else financial+=p.initial;
      // The public import programme has one net operating loss, not an annual charge.
      const programmeExpense=e.cost.research?.programExpense && month===e.start+e.schedule.lagMonths ? e.cost.research.programExpense : 0;
      expenditure+=programmeExpense;
      if(p.initial||p.annual||p.revenueLoss||programmeExpense)rows.push({id:e.id,action:e.action,...p,channel:e.channel,...(programmeExpense?{programmeExpense}:{})});
    }
    if(!ohalInitial)expenditure+=ohalContinuing;
    // Financial asset acquisitions need financing but are not expenditure or GDP.
    const result={month,expenditure:expenditure*price,revenue:revenue*price,
      financialAcquisitions:financial*price,rows,tax};
    ledger.settlements[month]=result;
    return result;
  }
  function summary(Q) {
    // AD_FISCAL_YEAR_FORECAST_V1
    try {
      const report = root.AnatolianMacro?.fiscalYearForecast(Q);
      if (report?.complete) {
        const year = 1972 + Math.floor(report.start / 12);
        return 'Projected budget balance (March '+year+'–February '+(year+1)+'): '+fmt(report.revised.balance)+' billion TL';
      }
    } catch (error) { console.warn('Fiscal-year budget summary unavailable:',error); }
    const row=Q.macro_model?.history?.at(-1);
    return row && Number.isFinite(row.fiscalBalance)?'Monthly budget balance: '+fmt(row.fiscalBalance)+' billion TL (annual forecast unavailable)':'';
  }
  function install(e) {
    if(e._actionFinanceInstalled)return;e._actionFinanceInstalled=true;
    if (e.state?.qualities) {
    ensure(e.state.qualities);
}
    const compile=e._compileChoices;
    e._compileChoices=function(s){return (compile.call(this,s)||[]).map(c=>{
      const Q=this.state.qualities,r=reason(Q,c.id),d=describe(Q,c.id);
      return !d&&!r?c:{...c,canChoose:c.canChoose&&!r,subtitle:[c.subtitle,d,r].filter(Boolean).join(' ')};
    });};
    const change=e.__changeScene;
    e.__changeScene=function(id){if(reason(this.state.qualities,id))return;return change.call(this,id);};
    const run=e._runActions;
    e._runActions=function(actions){
      const scene=this.game.scenes[this.state.sceneId];      if(actions && actions===scene?.onArrival && byScene.has(scene.id)){
        const prior=this._financialActionToken;this._financialActionToken={};
        try{return run.call(this,actions);}finally{this._financialActionToken=prior;}
      }
      return run.call(this,actions);
    };
  }
  const api={ensure,byScene,quote,reason,describe,authorize,payments,monthly,taxInputs,summary,install,annualQuoteFactor,PRICE_1972};
  root.AnatolianActionFinance=api;if(node)module.exports=api;
})(globalThis);
