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
    delete Q.labor_event_notices; // retired V3 presentation queue; economic records are retained
    return Q.action_finance ||= {version:1, nextId:1, commitments:[], settlements:{}};
  }
  // AD_LABOUR_ECONOMICS_V1: source rows 108–125; monetary units million 1972 TL.
  const labourDeferred=new Set([116,121,122,124]);
  const labourServices=new Set([111,114,117,125]);
  const labourObservedTypes={strike:[110,118,121],lockout:[119],safety:[111,114],wage:[108,115,121,124],productivity:[109],compensation:[113],insurance:[116,122,124],unemploymentInsurance:[123],placement:[125]};
  // Events are explicit observations, not assumptions inferred from enactment.
  // One unique event ID per underlying occurrence; use one net record for overlapping reforms.
  // AD_LABOUR_BACKGROUND_V1: initialize at action-result arrival; settle monthly without UI events.
  const labourProgrammeActions=new Set([108,109,110,111,113,114,115,116,117,118,119,120,121,122,123,124,125]);
  const labourOneTimeActions=new Set([108,109,110,111,118,119,120,121,122,123,124,125]);
  function initializeLabourResult(entry){
    if(!entry||!labourProgrammeActions.has(entry.action))return entry;
    // Result-tab authorization is the source of truth. Old saves are migrated lazily.
    entry.labourProgramme ||= {version:1,initialisedMonth:entry.authorisedMonth};
    return entry;
  }
  const labourSimulationDefaults=Object.freeze({
    contractWorkers:10000,realWageChange:.02,contractProductivity:0,
    strikeWorkforceShare:.0005,strikeDays:2,strikeRecoveredShare:.5,lockoutWorkforceShare:.00025,
    safetyCoverageShare:.10,safetyAvoidedShare:.05,kitOutputShare:.05,kitProductivityChange:0,
    compensationTl72:0,insuranceBenefitToPremiumRatio:1,treasuryCoversInsuranceDeficit:false,
    annualNetPlacements:1000,unemploymentEligibleShare:.01,unemploymentCoveredPayrollShare:1
  });
  function generateLabourObservations(Q,month,previous,settings,initialUnemployment=6.8){
    const entries=ensure(Q).commitments.filter(e=>labourProgrammeActions.has(e.action)).map(initializeLabourResult),records=Q.labor_economic_events||=[];
    const config={...labourSimulationDefaults,...Q.labor_simulation_parameters};
    const val=(k,min,max)=>Math.max(min,Math.min(max,Number.isFinite(config[k])?config[k]:labourSimulationDefaults[k]));
    const employedRef=supplementary.parameter('workforce_reference_1972'),workforce=employedRef/(1-initialUnemployment/100);
    const unemployment=Math.max(0,Math.min(100,Number.isFinite(previous.unemployment)?previous.unemployment:initialUnemployment));
    const employed=Math.max(1,workforce*(1-unemployment/100)),unemployed=Math.floor(workforce*unemployment/100);
    const wage=supplementary.parameter('ssk_daily_gross_wage_1972')*supplementary.parameter('ssk_paid_days_per_month');
    const tranche=supplementary.parameter('insurance_expansion_tranche');
    const dailyVA=Math.max(0,previous.nominalGdp*1e9*PRICE_1972/previous.cpi/employed/260);
    const first=(nums)=>entries.filter(e=>nums.includes(e.action)&&e.start<=month).sort((a,b)=>a.start-b.start||a.id-b.id)[0];
    const age=(e,delay)=>month-Math.max(e.start,e.authorisedMonth+delay);
    const due=(e,delay)=>e&&age(e,delay)>=0;
    const add=(key,type,notice,fields)=>{
      const id='labour-auto:'+key+':'+month;
      if(records.some(r=>r.id===id))return;
      // A real observation of the same kind supersedes the provisional simulation for this month.
      if(records.some(r=>r.month===month&&r.type===type&&!String(r.id).startsWith('labour-auto:')&&(!r.notice||r.notice===notice)))return;
      records.push({id,month,type,notice,simulated:true,...fields});
    };
    // One industrial dispute per six-month window at most, only under economic stress.
    // Strike and avoided lockout worker-days are distinct cohorts; multiple rights never multiply them.
    const strike=first([110,118,121]),lockout=first([119]);
    const stressed=(previous.inflation??0)>=12||unemployment>=8;
    if(due(strike,3)&&age(strike,3)%6===0&&stressed){
      const days=Math.round(employed*val('strikeWorkforceShare',0,.01)*val('strikeDays',0,30));
      if(days>0)add('strike','strike','strike',{days,dailyValueAddedTl72:dailyVA,recoveredShare:val('strikeRecoveredShare',0,1)});
    }
    if(due(lockout,3)&&age(lockout,3)%6===0&&stressed){
      const days=Math.round(employed*val('lockoutWorkforceShare',0,.01)*val('strikeDays',0,30));
      if(days>0)add('lockout','lockout','lockout',{days,dailyValueAddedTl72:dailyVA,recoveredShare:val('strikeRecoveredShare',0,1)});
    }
    // One private bargaining cohort, one civil-service cohort, one agricultural cohort.
    // Agreements start after six months, within the source's 3–12 month interval.
    for(const [notice,nums,publicEmployer] of [['private_wage',[108,115],false],['civil_wage',[121],true],['rural_wage',[124],false]]){
      const e=first(nums);if(!due(e,6))continue;
      add(notice,'wage',notice,{commitmentId:e.id,coveredMonthlyPayrollTl72:Math.min(employed,val('contractWorkers',0,1000000))*wage,
        realWageChange:val('realWageChange',0,.04),productivityChange:val('contractProductivity',-.01,.01),publicEmployer});
    }
    // Inspection outcomes use a provisional scoped share, never the full national accident series.
    const safety=first([111,114]);if(due(safety,12)){
      const days=supplementary.parameter('workaccidents_lost_days_ref_1972')*val('safetyCoverageShare',0,1)*val('safetyAvoidedShare',0,.10)/12;
      add('safety','safety','safety',{days,dailyValueAddedTl72:dailyVA,recoveredShare:0});
    }
    const kit=first([109]);if(due(kit,12))add('kit','productivity','productivity',{productivityChange:val('kitProductivityChange',-.01,.01),coveredOutputShare:val('kitOutputShare',0,1)});
    // Legal protection alone has no forced transfer. Each new protection can create a compensation observation.
    for(const e of entries.filter(e=>e.action===113&&due(e,1)&&age(e,1)===0))add('compensation-'+e.id,'compensation','compensation',{treasuryPaymentTl72:val('compensationTl72',0,1e9)});
    // Insurance membership is ramped. Unknown actuarial schedules use a balanced provisional fund;
    // Treasury deficit coverage is opt-in, never inferred from insurance enactment.
    for(const [notice,number] of [['ssk',116],['bagkur',122],['rural_insurance',124]]){
      for(const e of entries.filter(e=>e.action===number&&due(e,3))){
        const members=tranche*Math.min(1,(age(e,3)+1)/12);
        const contributions=members*supplementary.parameter('ssk_prime_ref_per_member')/12;
        add(notice+'-'+e.id,'insurance',notice,{commitmentId:e.id,benefitsTl72:contributions*val('insuranceBenefitToPremiumRatio',0,10),contributionsTl72:contributions,treasuryCoversDeficit:config.treasuryCoversInsuranceDeficit===true});
      }
    }
    // Six-month benefit cohorts; the approved annual Treasury appropriation remains the budget charge.
    const insurance=first([123]);if(due(insurance,6)&&age(insurance,6)%6===0){
      const people=Math.min(supplementary.parameter('unemployment_beneficiaries_cap'),Math.floor(unemployed*val('unemploymentEligibleShare',0,1)));
      add('unemployment','unemploymentInsurance','unemploymentInsurance',{eligibleBeneficiaries:people,benefitMonths:supplementary.parameter('unemployment_max_months'),monthlyGrossWage1972Tl:wage,
        coveredMonthlyPayroll1972Tl:Math.min(employed,supplementary.parameter('ssk_active_1972'))*wage*val('unemploymentCoveredPayrollShare',0,1),treasuryCoversDeficit:false});
    }
    // Annual net-placement target, ramped as the service grows, settled once per month.
    const placement=first([125]);if(due(placement,2)){
      const a=age(placement,2),target=val('annualNetPlacements',0,2000)/12;
      const cumulative=n=>{if(n<0)return 0;const rampMonths=Math.min(6,n+1);return target*(rampMonths*(rampMonths+1)/12+Math.max(0,n+1-6));};
      const jobs=Math.min(unemployed,Math.max(0,Math.floor(cumulative(a)+1e-8)-Math.floor(cumulative(a-1)+1e-8)));
      if(jobs>0)add('placement','placement','placement',{netJobs:jobs});
    }
    return records;
  }

  function labourEconomics(Q,month,previous,settings,initialUnemployment=6.8) {
    const entries=ensure(Q).commitments;
    const active=(e,m)=>{const age=m-e.start-e.schedule.lagMonths;return age<0||(e.schedule.durationMonths!==null&&age>=e.schedule.durationMonths)?0:ramp(age,e.schedule.rampMonths);};
    const number=(x)=>Number.isFinite(x)&&x>=0?x:0;
    const actual=(x)=>Number.isFinite(x)&&x>=0;
    const rate=x=>Number.isFinite(x)&&x>=0&&x<=1;
    const has=(numbers,m)=>entries.some(e=>numbers.includes(e.action)&&e.start<=m);
    const workforce=supplementary.parameter('workforce_reference_1972')/(1-initialUnemployment/100);
    const stateJobs=m=>entries.filter(e=>e.action===117).reduce((a,e)=>a+10000*active(e,m),0);
    const price=previous.cpi/PRICE_1972/1000;
    let governmentMillion=0,extraExpenditure=0,outputMillion=0,netJobs=stateJobs(month)-stateJobs(month-1);
    const observations=[],pending=[],seen=new Set(),inspectorGroups=new Map();
    // An explicitly shared cohort is counted once for both inspection programmes.
    for(const e of entries){
      if(!labourServices.has(e.action))continue;
      const p=payments(e,month), amount=p.initial+p.annual;
      if([111,114].includes(e.action)&&e.input?.inspectorCohortId){
        const key=String(e.input.inspectorCohortId);inspectorGroups.set(key,Math.max(inspectorGroups.get(key)||0,amount));
      }else governmentMillion+=amount;
    }
    governmentMillion+=[...inspectorGroups.values()].reduce((a,b)=>a+b,0);
    for(const e of entries){if(labourDeferred.has(e.action)&&e.start<=month&&e.cost.annual===null)pending.push({action:e.action,commitment:e.id,reason:'Actual contract or Treasury liability not yet specified'});}
    for(const event of (Array.isArray(Q.labor_economic_events)?Q.labor_economic_events:[])){
      if(!event||typeof event.id!=='string'||!event.id.trim()||seen.has(event.id))continue;
      seen.add(event.id);
      if(event.month!==month||!labourObservedTypes[event.type]||!has(labourObservedTypes[event.type],month))continue;
      const x=event; let accepted=false, detail={id:x.id,type:x.type,notice:x.notice};
      if(['strike','lockout','safety'].includes(x.type)&&actual(x.days)&&actual(x.dailyValueAddedTl72)&&rate(x.recoveredShare??0)){
        const amount=x.days*x.dailyValueAddedTl72*(1-(x.recoveredShare??0))/1e6;
        outputMillion+=(x.type==='strike'?-1:1)*amount; accepted=true;detail.outputMillion1972Tl=(x.type==='strike'?-1:1)*amount;
      }else if(x.type==='productivity'&&Number.isFinite(x.productivityChange)&&Math.abs(x.productivityChange)<=.01&&rate(x.coveredOutputShare)){
        const amount=previous.realGdp*settings.nominalScale*PRICE_1972*1000/12*x.productivityChange*x.coveredOutputShare;
        outputMillion+=amount;accepted=true;detail.outputMillion1972Tl=amount;
      }else if(x.type==='wage'&&actual(x.coveredMonthlyPayrollTl72)&&Number.isFinite(x.realWageChange)&&x.realWageChange>=-1&&Number.isFinite(x.productivityChange)&&x.productivityChange>-1&&typeof x.publicEmployer==='boolean'){
        const amount=x.coveredMonthlyPayrollTl72*x.realWageChange/1e6;
        // Labour income and profit redistribution are not additional GDP. ULC is recorded, not an assumed CPI shock.
        detail.wageDifferenceMillion1972Tl=amount;detail.unitLabourCostChange=(1+x.realWageChange)/(1+x.productivityChange)-1;
        // If an explicit annual contract charge was already booked, don't charge it a second time.
        if(x.publicEmployer&&!entries.some(e=>[108,115,121,124].includes(e.action)&&e.id===x.commitmentId&&e.cost.annual!==null&&e.cost.annual!==0))extraExpenditure+=amount;
        accepted=true;
      }else if(x.type==='compensation'&&actual(x.treasuryPaymentTl72)){extraExpenditure+=x.treasuryPaymentTl72/1e6;accepted=true;}
      else if(x.type==='insurance'&&actual(x.benefitsTl72)&&actual(x.contributionsTl72)&&typeof x.treasuryCoversDeficit==='boolean'){
        detail.fundBalanceMillion1972Tl=(x.contributionsTl72-x.benefitsTl72)/1e6;
        const commitment=entries.find(e=>e.id===x.commitmentId&&[116,122,124].includes(e.action));
        if(commitment&&commitment.cost.annual===null&&x.treasuryCoversDeficit)extraExpenditure+=Math.max(0,-detail.fundBalanceMillion1972Tl);
        accepted=!!commitment;
      }else if(x.type==='unemploymentInsurance'){
        try{detail.insurance=supplementary.unemploymentInsurance(x);accepted=true;}catch(err){detail.reason=err.message;}
        // Approved 197.46m annual Treasury contribution remains the budget charge; no duplicate transfer.
      }else if(x.type==='placement'&&actual(x.netJobs)&&Number.isInteger(x.netJobs)){
        netJobs+=x.netJobs;accepted=true;detail.netJobs=x.netJobs;
      }
      if(accepted)observations.push(detail);else pending.push({...detail,reason:detail.reason||'Missing or invalid actual inputs'});
    }
    // Source's 1,000 placements/year is a candidate target, not verified additional jobs.
    // Each recorded net placement changes unemployment once; temporary state jobs unwind at expiry.
    const governmentAction=12*governmentMillion*price/(settings.nominalScale*previous.cpi);
    const outputFraction=outputMillion*price*12/previous.nominalGdp;
    return {governmentAction,expenditure:extraExpenditure*price,outputFraction,publicEmployment:100*netJobs/workforce,
      stateJobs:stateJobs(month),netJobs,observations,pending};
  }

// AD_POST_LABOUR_V1: annual programme flows, no invented job placement rate.
  function postLabourMonthly(Q,month,previous,initialUnemployment=6.8,settings={nominalScale:1.50098220161}){
    const entries=ensure(Q).commitments,ref=supplementary.parameter('workforce_reference_1972')/(1-initialUnemployment/100);
    const last=previous.postLabourWorkforce||{};let entrants=0,netJobs=0,governmentMillion=0,investmentMillion=0,efficiency=0;
    const governmentShares={137:1,138:.4,147:1,153:1},investmentShares={131:1,134:1,138:.6};
    // Deduplicate explicitly identified shared projects; unknown project identity is not invented.
    const projects=new Map();
    const structural={158:[.008,6,12],159:[.008,6,12],160:[.018,12,18],164:[.012,6,12],165:[.004,12,18],168:[.012,6,12]};
    for(const e of entries){
      if(e.action<127||e.action>168||month<e.start)continue;
      const p=payments(e,month),amount=(p.initial||0)+(p.annual||0);
      if(e.channel==='expenditure'){
        governmentMillion+=amount*(governmentShares[e.action]||0);
        const invest=amount*(investmentShares[e.action]||0);
        if(invest&&e.input?.projectId){const key=String(e.input.projectId);projects.set(key,Math.max(projects.get(key)||0,invest));}else investmentMillion+=invest;
      }
      // Realized productive investment is an independent observation, not the face value of a loan or share purchase.
      if([127,132,155,156,157,163,164,165,168].includes(e.action)&&Number.isFinite(e.input?.realizedInvestmentMillion1972Tl)){
        const value=Math.max(0,e.input.realizedInvestmentMillion1972Tl)*(p.initial>0&&e.cost.initial>0?p.initial/e.cost.initial:month===e.start+e.schedule.lagMonths?1:0);
        if(e.input.projectId){const key=String(e.input.projectId);projects.set(key,Math.max(projects.get(key)||0,value));}else investmentMillion+=value;
      }
      const st=structural[e.action];if(st){
        const [coefficient,delay,rampMonths]=st,age=month-e.authorisedMonth-delay;
        if(age>=0){const discipline=Number.isFinite(e.input?.discipline)?Math.max(0,Math.min(1,e.input.discipline)):1;
          const prerequisite=e.action===159?(Q.cooperative_umbrella_established?1:0):1;
          efficiency+=coefficient*ramp(age,rampMonths)*discipline*prerequisite;
        }
      }
    }
    investmentMillion+=[...projects.values()].reduce((a,b)=>a+b,0);
    for(const e of entries){
      if(![137,153].includes(e.action))continue;
      const age=month-e.start-e.schedule.lagMonths;if(age<0)continue;
      if(e.action===153){
        const participation=Math.max(0,Math.min(2000,Number.isFinite(e.input?.annualParticipants)?e.input.annualParticipants:1000));
        const jobs=Math.max(0,Math.min(participation,Number.isFinite(e.input?.annualNetJobs)?e.input.annualNetJobs:0));
        const factor=ramp(age,e.schedule.rampMonths)/12;
        entrants+=participation*factor;netJobs+=jobs*factor;
      }else{
        // 1,000 new police positions per recruitment, transfers are not net new employment.
        const hires=Math.max(0,Math.min(1000,Number.isFinite(e.input?.netNewPolice)?e.input.netNewPolice:1000));
        const prevFactor=age===0?0:ramp(age-1,e.schedule.rampMonths);
        netJobs+=hires*(ramp(age,e.schedule.rampMonths)-prevFactor);
      }
    }
    const previousForce=Number.isFinite(last.force)?last.force:ref;
    const factor=12/(PRICE_1972*1000*settings.nominalScale);
    return {previousForce,entrants,netJobs,force:previousForce+entrants,governmentAction:governmentMillion*factor,investmentAction:investmentMillion*factor,efficiency:Math.min(.2,efficiency)};
  }
  // AD_R9_CONNECTED_V2: existing authorizations are the source of policy cohorts.
  function r9Actions(Q) {
    return ensure(Q).commitments.filter(e=>Number.isInteger(e.action)).map(e=>{
      const spec=byNumber.get(e.action)?.timing?.structural||{};
      return {id:e.id,row:e.action,at:e.start+1,lag:Math.max(0,(spec.lagMonths||0)-Math.max(0,e.start-e.authorisedMonth)),ramp:Math.max(1,spec.rampMonths||1),input:{...e.input},cost:e.cost,channel:e.channel,schedule:e.schedule};
    });
  }
  function r9Has(Q,row){return ensure(Q).commitments.some(e=>e.action===row);}

  function resolve(Q, action) {
    const input = Q.action_financial_inputs?.[action.number] || {};
    const cost = {...action.cost};
    if([24,26].includes(action.number)&&cost.annual===null&&!own(input,"annual"))cost.annual=0;
    // Priority credit is a reallocation of credit, not a Treasury expense unless a subsidy is explicitly assumed.
    if(action.number===144 && cost.annual===null)cost.annual=0;
    if(action.number===168 && cost.annual===null && !own(input,'annual') && input.treasuryCoversSubsidy!==true)cost.annual=0;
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
    // Conditional selective tariff equivalent: no unmeasured tariff imposed.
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
    for (const key of ['initial','annual','annualRevenueLoss']) if (cost[key] === null && !(key==='annual'&&labourDeferred.has(action.number))) needed.push(key+' amount or contract');
    if ([97,127,132,160,164].includes(action.number) && !action.cost.research?.channel && !own(input,'channel')) needed.push('confirmed Treasury transaction type (grant, equity or loan)');
    if ([132,160].includes(action.number) && !own(input,'publicShare')) needed.push('actual Treasury share');
    if (own(input,'publicShare')) {
      if (!(input.publicShare >= 0 && input.publicShare <= 1)) throw new Error('Treasury share must be between 0 and 1.');
      if(cost.initial!==null)cost.initial *= input.publicShare;
    }
    const fiscal = action.timing.fiscal || {lagMonths:0,rampMonths:1,durationMonths:null};
    const schedule = {...fiscal};
    if([32,41].includes(action.number))Object.assign(schedule,{lagMonths:1,rampMonths:1,durationMonths:12});
    if([30,42].includes(action.number))Object.assign(schedule,{lagMonths:1,rampMonths:3,durationMonths:null});
    if(action.number===18)schedule.durationMonths=supplementary.parameter('guarantee_contract_years')*12;
    // No invented multi-month project period when the source has none. An
    // unscheduled initial payment is due once, at the next unsettled month.
    schedule.projectMonths = input.projectMonths ?? action.cost.research?.projectMonths ?? ([32,41].includes(action.number)?12:fiscal.durationMonths) ?? 1;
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
    if(labourOneTimeActions.has(a.number)&&scene.startsWith('labor_affairs.')){
      const prior=ledger.commitments.find(e=>e.scene===scene);
      if(prior){initializeLabourResult(prior);if(token)token.entry=prior;return prior;}
    }
    const q=resolve(Q,a); if (q.needed.length) throw new Error(reason(Q,scene));
    const model=Q.macro_model;
    const start=Math.max(monthOf(Q), (model?.lastMonth ?? monthOf(Q))+1);
    q.schedule.lagMonths=Math.max(0,q.schedule.lagMonths-(start-monthOf(Q)));
    const entry={id:ledger.nextId++,action:a.number,scene,name:a.name,start,
      cost:q.cost,channel:q.channel,schedule:q.schedule,input:{...q.input},
      sourceCell:a.cost.cell,authorisedMonth:monthOf(Q)};
    initializeLabourResult(entry);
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
    return {initial,annual:(c.annual??0)/12*factor,revenueLoss:c.annualRevenueLoss/12*(active?ramp(age,s.rampMonths):0)};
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
      if([16,31,65,66,67,68,69,72,73].includes(e.action))continue;
      if([65,66].includes(e.action))direct+=.005*f;
      if(e.action===68)direct-=.005*f;
      if(e.action===67)indirect+=.005*f;
      if(e.action===69)indirect-=.005*f;
      if(e.action===16)imports+=.0025*f;
      if(e.action===31)imports-=.01*f;
      if(e.action===71)imports+=.1*supplementary.parameter('luxury_import_share_ref')*f;
      if(e.action===72)imports+=.02*f;
      if(e.action===73)imports-=.02*f;
      if(e.action===28)imports+=(e.input.importTaxRateChange??0)*f;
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
    const inspectionCharges=new Map();
    const inspectionAnnual=(entry,annual)=>{
      if(![111,114].includes(entry.action)||!entry.input?.inspectorCohortId)return annual;
      const key=String(entry.input.inspectorCohortId);
      const old=inspectionCharges.get(key)||0;
      const next=Math.max(old,annual);
      inspectionCharges.set(key,next);
      return next-old;
    };
    const ledger=ensure(Q);
    if(ledger.settlements[month])return ledger.settlements[month];
    const tax=taxInputs(Q,month,previous), price=finite('previous price index',previous.cpi)/PRICE_1972/1000;
    let expenditure=0,revenue=tax.revenueMillion1972Tl,financial=0,ohalContinuing=0,ohalInitial=false;
    const rows=[];
    let rebateRoom=Math.max(0,.05*(previous.exportsUsd??0)*(previous.exchangeRate??0)/1000/price);
    for(const e of ledger.commitments){
      const p=payments(e,month);
      if([30,32,41].includes(e.action)){
        p.initial=Math.min(p.initial,rebateRoom);rebateRoom-=p.initial;
        p.annual=Math.min(p.annual,rebateRoom);rebateRoom-=p.annual;
      }
      // One ongoing emergency appropriation, even if the player renews OHAL.
      if(e.cost.research?.monthlyContinuation){
        if(p.initial)ohalInitial=true;
        if(Number(Q.OHAL)>0)ohalContinuing=Math.max(ohalContinuing,p.annual);
      }else expenditure+=inspectionAnnual(e,p.annual);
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
  const api={r9Actions,r9Has,postLabourMonthly,ensure,byScene,quote,reason,describe,authorize,payments,monthly,taxInputs,summary,install,annualQuoteFactor,PRICE_1972,labourEconomics,initializeLabourResult,generateLabourObservations,labourSimulationDefaults};
  root.AnatolianActionFinance=api;if(node)module.exports=api;
})(globalThis);
