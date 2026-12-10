(function (root) {
  'use strict';

  const equations = typeof module !== 'undefined' && module.exports
    ? require('./economy-equations.js') : root.AnatolianEconomy;
  const baseline = typeof module !== 'undefined' && module.exports
    ? require('./economy-baseline.js') : root.AnatolianEconomyBaseline;
  const { settings } = baseline;
  const passives = typeof module !== 'undefined' && module.exports
    ? require('./ministry-passives.js') : root.AnatolianMinistryPassives;
  const actionFinance = typeof module !== 'undefined' && module.exports
    ? require('./action-finance.js') : root.AnatolianActionFinance;
  const number = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
  const positive = (value, fallback) => value > 0 && Number.isFinite(value) ? value : fallback;
  const monthOf = Q => (Q.year - 1972) * 12 + Q.month - 1;
  const decay = (value, negative, positive) => value * Math.pow(value < 0 ? negative : positive, 1 / 12);

  // AD_ECONOMY_ACCESS_1972_V1
  function economyScreenAvailable(Q) {
    return !!Q?.started && (Number(Q.year) > 1972 || (Number(Q.year) === 1972 && Number(Q.month) >= 3));
  }
  function tcmbPolicyUnlocked(Q) {
    // The first general-election scene unlocks policy immediately on arrival.
    // n_elections is the existing completed-general-election counter for older saves.
    return !!Q && (Q.tcmb_1973_election_fired === 1 || Number(Q.n_elections) > 0);
  }
  function sectors(Q) {
    // UI completion/prerequisite flags are not realized economic quantities.
    // Ministry effects enter through their financial/physical cohorts. The
    // named macro inputs remain available for separately modeled quantities.
    return {
      cooperativization:number(Q.macro_cooperativization,1),
      cooperativeBank:number(Q.macro_cooperative_bank,1),
      peoplesSectorIntegration:number(Q.macro_peoples_sector_integration),
      cooperativeUnions:number(Q.macro_cooperative_unions),
      highTechPolicy:number(Q.macro_high_tech_policy),
      koykentInvestment:number(Q.macro_koykent_investment),
      stateEnterpriseRestructuring:number(Q.macro_state_enterprise_restructuring)
    };
  }

  function initialize(Q, month) {
    const legacy = Q.macro_model;
    const history = baseline.createInitialHistory();
    // Old saves have no external accounts. Reconstruct those accounts along the
    // neutral path, retain the old model for inspection, and carry its latest
    // observed domestic levels forward without replaying policy cards.
    const through = Number.isInteger(legacy?.lastMonth) ? legacy.lastMonth :
      (legacy || month > 0) ? month : -1;
    for (let m = 0; m <= through; m++) {
      history.push(equations.calculateMonth({ month: m, history, inputs:{r9ActiveCrises:baseline.externalCrisesFor(m).map(s=>s.id)} }));
      if (history.length > 84) history.shift();
    }
    const saved = legacy?.history?.at(-1) || (legacy ? {
      realGdp: legacy.y, potentialGdp: legacy.potential, cpi: legacy.price,
      moneySupply: legacy.m2, unemployment: legacy.unemployment,
      inflation: number(legacy.inflation, Q.inflation),
      agriculturalProduction: positive(legacy.agriculture, positive(Q.agricultural_production_index, 100)) / 100,
      industrialProduction: positive(legacy.industry, positive(Q.industrial_production_index, 100)) / 100
    } : null);
    const last = history.at(-1);
    if (saved) {
      for (const key of ['realGdp', 'potentialGdp', 'consumption', 'cpi', 'moneySupply',
        'nominalCredit', 'inflation', 'expectedInflation', 'unemployment', 'centralBankRate',
        'lendingRate', 'realGdpGrowth', 'consumptionGrowth', 'agriculturalProduction',
        'industrialProduction', 'nominalAgriculturalPrice']) {
        if (Number.isFinite(saved[key])) last[key] = saved[key];
      }
      Object.assign(last, sectors(Q));
      last.desiredConsumption = last.consumption;
      last.absorption = last.consumption + last.investment + last.government;
      last.nominalGdp = settings.nominalScale * last.cpi * last.realGdp;
      last.realCredit = last.nominalCredit / last.cpi;
      last.creditAdequacy = 100 * Math.log(last.realCredit / last.potentialGdp /
        last.initialRealCreditToPotential);
      last.nextExpectedInflation = (1 - settings.expectationSpeed) *
        last.expectedInflation + settings.expectationSpeed * last.inflation;
    }
    return {
      version: 5, lastMonth: through, history,
      initialMoneySupply: baseline.initial.moneySupply,
      lastPublishedFx: number(Q.forex_pressure, last.fx), pendingFx: 0,
      lastEmploymentModifier: legacy ? number(Q.unemployment_modifier) : 0,
      initialRealCreditToPotential: baseline.initial.nominalCredit / baseline.initial.potentialGdp,
      ...(legacy ? { legacyModel: legacy } : {})
    };
  }

  // Retain displayed economic and public-finance figures after detailed simulation lags expire.
  // Captured once from actual model rows; viewing the dashboard never advances time.
  function recordOverview(model, rows) {
    const archive = new Map((model.overviewHistory || []).map(row => [row.month, row]));
    for (const row of rows) {
      if (!Number.isInteger(row.month)) continue;
      const population = settings.population0 * Math.pow(1 + settings.populationGrowth / 100, (row.month + 1) / 12);
      const saved={...archive.get(row.month),month:row.month,realGdpGrowth:row.realGdpGrowth,
        inflation:row.inflation,unemployment:row.unemployment,
        realGdpPerCapita:Number.isFinite(row.realGdpPerCapita) ? row.realGdpPerCapita : 1000 * row.realGdp / population};
      // AD_ANNUAL_ACTION_PRICES_V1: retain the opening price index for historical save compatibility.
      for(const key of ['cpi','nominalGdp','fiscalRevenue','fiscalExpenditure','fiscalBalance','publicDeficitRatio','centralBankFinancing',
        'directTax','indirectTax','importTax','otherRevenue','revenueAction',
        'fiscalBaseExpenditure','fxCrisisExpenditure','oilCrisisExpenditure','activeExpenditureAction','financialAcquisitions','cashFinancingNeed',
        'passiveFiscalExpenditure','passiveGovernmentExpenditure',
        'exportsUsd','exchangeRate','importCover','exportCash','importsUsd','cashTradeBalance','remittances','interestPaid',
        'longLoan','shortLoan','shortRenewal','principalPaid','otherExternalFlow','reserves','reserveChange','totalDebt','interestDue',
        'realGdp','investment','exports','imports','netExports','government','agriculturalProduction','industrialProduction','realizedInvestmentRate','domesticSavings',
        'consumption','consumptionGrowth','officialInflation','effectiveInflation','potentialInflation','fixedInvestment','governmentDebt','governmentArrears','governmentCash','bankDeposits','bankReserves','imfProgrammeDebt','centralBankRate','lendingRate','realLendingRate','moneySupply','moneyGrowth',
        'nominalCredit','realCredit','shortage','oilPrice','oilPaid','fxStress','principalDue','serviceDue','unpaidService']) {
        if(Number.isFinite(row[key]))saved[key]=row[key];
      }
      if(row.sectorOutput)saved.sectorOutput={...row.sectorOutput};
      if(row.debt)saved.debt={...row.debt};
      if(Array.isArray(row.activeCrises))saved.activeCrises=[...row.activeCrises];
      // Backfill only differences supported by accounts retained in older saves.
      if(!Number.isFinite(saved.cashTradeBalance)&&Number.isFinite(row.exportCash)&&Number.isFinite(row.importsUsd))saved.cashTradeBalance=row.exportCash-row.importsUsd;
      if(!Number.isFinite(saved.reserveChange)&&Number.isFinite(row.reserves)){
        const previous=model.history.find(r=>r.month===row.month-1);
        if(Number.isFinite(previous?.reserves))saved.reserveChange=row.reserves-previous.reserves;
      }
      archive.set(row.month,saved);
    }
    model.overviewHistory = [...archive.values()].sort((a,b) => a.month-b.month);
    model.overviewHistoryVersion = 10;
  }

  function ensure(Q) {
    actionFinance.ensure(Q);
    const month = monthOf(Q);
    if (!Number.isInteger(month) || month < 0 || month >= 120 || !Q.started) return null;
    // Preserve played accounts while removing the retired test debt category.
    if (Q.macro_model?.version === 4) {
      for (const row of Q.macro_model.history) {
        for (const key of Object.keys(row)) {
          if (/dcm|guarantee|^externalMoney$|^externalCredit$/i.test(key)) delete row[key];
        }
        for (const key of ['debt', 'maturity', 'interest']) {
          if (row[key]) row[key] = Object.fromEntries(['L', 'S', 'F', 'A']
            .filter(kind => Object.hasOwn(row[key], kind)).map(kind => [kind, row[key][kind]]));
        }
        row.totalDebt = Object.values(row.debt).reduce((a, b) => a + b, 0);
        if (row.maturity && row.interest && row.fxIncome > 0) {
          const serviceDue = [...Object.values(row.maturity), ...Object.values(row.interest)]
            .reduce((a, b) => a + b, 0);
          row.structuralServiceRatio = 12 * Math.max(0, serviceDue - 0.95 * row.maturity.S) /
            Math.max(1, row.fxIncome);
        }
        row.modelVersion = 5;
      }
      Q.macro_model.version = 5;
    }
    if (Q.macro_model?.version !== 5) Q.macro_model = initialize(Q, month);
    if(Q.macro_model.crisisMetadataVersion!==1){
      for(const rows of [Q.macro_model.history,Q.macro_model.overviewHistory])for(const row of rows||[]){
        if(Number.isInteger(row.month)&&row.month>=0)row.activeCrises=baseline.externalCrisesFor(row.month).map(s=>s.id);
      }
      Q.macro_model.crisisMetadataVersion=1;
    }
    recordOverview(Q.macro_model, Q.macro_model.overviewHistoryVersion===10 ? Q.macro_model.history.slice(-1) : Q.macro_model.history);
    passives.observe(Q, Q.macro_model);
    return Q.macro_model;
  }

  // Existing choices and historical effects write their FX change here. Keep
  // the published indicator monthly, while retaining the queued change.
  function captureFx(Q, model) {
    const value = number(Q.forex_pressure, model.lastPublishedFx);
    model.pendingFx += value - model.lastPublishedFx;
    model.lastPublishedFx = value;
  }

  function publish(Q, model) {
    const row = model.history.at(-1);
    Q.inflation = row.inflation;
    Q.official_inflation=row.officialInflation??row.inflation;
    Q.effective_inflation=row.effectiveInflation??row.inflation;
    Q.potential_inflation=row.potentialInflation??row.inflation;
    Q.economic_growth = row.realGdpGrowth;
    Q.unemployed = row.unemployment;
    Q.forex_pressure = model.lastPublishedFx = Math.min(100, Math.max(0, row.fx + model.pendingFx));
    Q.external_financing_crisis = row.unpaidService > 0 ? 1 : 0;
    Q.external_debt_service_gap = number(row.unpaidService) / 1000;
    Q.external_reserves = row.reserves / 1000;
    Q.external_debt = row.totalDebt / 1000;
    Q.import_cover_months = Number.isFinite(row.importCover) ? row.importCover : null;
    Q.central_bank_interest_rate = row.centralBankRate;
    Q.industrial_production_index = row.industrialProduction;
    Q.agricultural_production_index = row.agriculturalProduction;
    Q.agricultural_product_prices = row.realAgriculturalPrice;
  }

  function step(Q, forecasting = false) {
    const model = ensure(Q);
    if (!model) return null;
    captureFx(Q, model);
    const previousMonth = model.lastMonth;
    const target = monthOf(Q);
    for (let month = model.lastMonth + 1; month <= target; month++) {
      const passive = passives.effects(model, month + 1);
      const money = actionFinance.monthly(Q, month, model.history.at(-1));
      const postLabour = actionFinance.postLabourMonthly(Q,month,model.history.at(-1),baseline.initial.unemployment,settings);
      actionFinance.generateLabourObservations(Q,month,model.history.at(-1),settings,baseline.initial.unemployment);
      const labour = actionFinance.labourEconomics(Q,month,model.history.at(-1),settings,baseline.initial.unemployment);
      const year = 1972 + Math.floor(month / 12);
      const tiger = year >= 1978 && year <= 1980 &&
        (number(Q.Tiger) >= 2 || Q['tiger_' + year + '_effect_applied']);
      const employmentModifier = number(Q.unemployment_modifier);
      // Policy amounts remain authored with the choices. Translate their units
      // here once, before handing the inputs to Onat's monthly equations.
      const policyFxDrift = settings.fxPolicyDriftMultiplier * (number(Q.forex_pressure_drift, 2) - 2) / 12;
      const row = equations.calculateMonth({
        month,
        history: model.history,
        initialRealCreditToPotential: model.initialRealCreditToPotential,
        inputs: passives.apply({
          ...sectors(Q),
          // AD_R9_CONNECTED_V2
          r9Actions:actionFinance.r9Actions(Q),r9Payments:money.rows,r9MinistryDirectTaxDelta:money.ministry15DirectTaxDelta,
          // Presentation metadata only. ENF08 already owns the numerical shock
          // series; never apply the old event multipliers a second time.
          r9ActiveCrises:baseline.externalCrisesFor(month).map(s=>s.id),
          r9TaxBase:{direct:money.tax.directTaxRate,indirect:money.tax.indirectTaxRate,import:money.tax.importTaxRate},
          r9ExistingStructuralEfficiency:postLabour.efficiency,
          r9ImfAgreement:Q.r9_imf_agreement,r9ImfReviewPassed:Q.r9_imf_reviews?.[month+1]===true,
          r9ReformStartMonth:Number.isInteger(Q.r9_reform_start_month)?Q.r9_reform_start_month:
            Q.r9_imf_agreement?.accepted===true?Q.r9_imf_agreement.reformStartMonth:undefined,
          tcmbPolicyLocked: !tcmbPolicyUnlocked(Q),
          directTaxRate:money.tax.directTaxRate, indirectTaxRate:money.tax.indirectTaxRate,
          importTaxRate:money.tax.importTaxRate, taxCollection:Q.macro_tax_collection,
          taxProgressivity:Q.macro_tax_progressivity,
          revenueAction:number(Q.macro_revenue_action)+money.revenue,
          expenditureAction:number(Q.macro_expenditure_action)+money.expenditure+labour.expenditure,
          governmentAction:labour.governmentAction+postLabour.governmentAction,
          laborOutputFraction:labour.outputFraction,
          financialAcquisitions:money.financialAcquisitions,
          // Old FX modifiers are percentage-point interventions in the nominal
          // exchange rate. Crisis severity itself is calculated from accounts.
          exchangeRateChange: Math.max(-0.95, (policyFxDrift + model.pendingFx -
            number(Q.forex_pressure_delayed_reduction) / 12) / 100 + number(Q.macro_exchange_rate_change)),
          longLoanBonus: 1000 * number(Q.macro_requested_loan),
          exportCapacityAction: number(Q.macro_export_capacity_action),
          lendingSpread: settings.lendingSpread,
          // Monthly equations derive M2 and rates; retain explicit policy limits and one-off M2 levels.
          moneySupply: positive(Q.macro_m2_level),
          moneyGrowthLimit: Number.isFinite(Q.macro_m2_growth) ? Q.macro_m2_growth : undefined,
          savingsRate: number(Q.macro_savings_rate, settings.investmentRate),
          fiscalContribution: number(Q.macro_fiscal_impulse, number(Q.growth_modifier)) +
            settings.agriculturalDemandPerConsumptionPoint * (number(Q.agricultural_consumption, 100) - 100) +
            (tiger ? 3 : 0),
          publicEmployment: number(Q.macro_public_employment) + model.lastEmploymentModifier - employmentModifier + labour.publicEmployment,
          postLabourWorkforce: postLabour,
          postLabourInvestment:postLabour.investmentAction,
          investmentEfficiencyBonus:postLabour.efficiency,
          outputShock: number(Q.macro_output_shock),
          costShock: number(Q.macro_price_shock) +
            (number(Q.inflation_modifier) - number(Q.oil_inflation_effect) - (tiger ? 30 : 0)) / 12
        }, passive)
      });
      row.ministryPassiveEffects = passive;
      row.actionPayments = money.rows;
      row.ministry15FinancialPending=money.ministry15Pending||[];
      actionFinance.ministry15PoliticalProgress(Q,row);
      row.postLabourWorkforce = postLabour;
      row.labourEconomicEffects = labour;
      model.history.push(row);
      recordOverview(model, [row]);
      if (month % 12 === 11) {
        model.lastCalendarYear = equations.calculateCalendarYear(model.history.slice(-12), model.history.slice(-24, -12));
      }
      if (model.history.length > 84) model.history.shift();
      model.initialRealCreditToPotential = row.initialRealCreditToPotential;
      model.lastMonth = month;
      model.lastEmploymentModifier = employmentModifier;
      Q.last_economy_month = Q.year * 12 + Q.month;
      model.pendingFx = 0;
      if (month > 0) {
        Q.forex_pressure_delayed_reduction = 0;
        const sanctions = Q.cyprus_economic_sanctions_active ? -0.5 : 0;
        Q.inflation_modifier = decay(number(Q.inflation_modifier), 0.5, 0.9);
        Q.growth_modifier = sanctions + decay(number(Q.growth_modifier) - sanctions, 0.95, 0.8);
        Q.unemployment_modifier = decay(employmentModifier, 0.7, 0.9);
      }
      delete Q.macro_revenue_action;
      delete Q.macro_expenditure_action;
      delete Q.macro_m2_level;
      delete Q.macro_requested_loan;
      delete Q.macro_export_capacity_action;
      delete Q.macro_exchange_rate_change;
    }
    publish(Q, model);
    if (!forecasting) captureFiscalOpening(Q, model, previousMonth);
    return model;
  }

  function headlines(Q) {
    const model = ensure(Q);
    if (!model) return false;
    if (model.lastMonth < 0) step(Q);
    else {
      captureFx(Q, model);
      publish(Q, model);
    }
    return true;
  }

  function requestLoan(Q, amount = 0.2) {
    if (!ensure(Q)) return;
    Q.macro_requested_loan = number(Q.macro_requested_loan) + Math.max(0, number(amount, 0.2));
  }
  function promoteExports(Q, amount = 0.01) {
    Q.macro_export_capacity_action = number(Q.macro_export_capacity_action) + amount;
  }
  function transitionExports(Q) {
    const second = number(Q.Tiger) > 0;
    promoteExports(Q, second ? 0.06 : 0.04);
    Q.macro_exchange_rate_change = (1 + number(Q.macro_exchange_rate_change)) * (second ? 1.4 : 1.3) - 1;
  }
  // AD_FISCAL_YEAR_FORECAST_V1: only the forecast copy advances time.
  function fiscalYearForecast(Q) {
    const current = monthOf(Q);
    if (!Q.started || !Number.isInteger(current) || current < 0 || current >= 120) return null;
    // January and February 1972 preview the first playable March fiscal year.
    const start = Math.max(2, Math.floor((current - 2) / 12) * 12 + 2);
    const end = start + 11;
    const copy = structuredClone(Q);
    const model = ensure(copy);
    if (!model) return null;
    const recorded = new Map();
    const liveModel = Q.macro_model;
    for (const row of [...(liveModel?.overviewHistory || []), ...(liveModel?.history || [])]) {
      if (row.month <= liveModel.lastMonth && row.month <= current && !row.synthetic &&
          Number.isFinite(row.fiscalRevenue) && Number.isFinite(row.fiscalExpenditure)) recorded.set(row.month, row);
    }
    const forecast = new Map();
    // Observe today's cabinet and queued inputs before advancing the copy.
    // If today is not settled yet, evaluate it as provisional rather than actual.
    if (model.lastMonth < current) {
      const lastBeforeStep = model.lastMonth;
      step(copy, true);
      for (const row of model.history) if (row.month > lastBeforeStep) forecast.set(row.month, row);
    } else captureFx(copy, model);
    for (let m = Math.max(current + 1, model.lastMonth + 1); m <= Math.min(end, 119); m++) {
      copy.year = 1972 + Math.floor(m / 12);
      copy.month = m % 12 + 1;
      copy.week = 1;
      copy.rubicon_week = 1;
      step(copy, true);
      forecast.set(m, model.history.at(-1));
    }
    const rows = [];
    for (let m = start; m <= end; m++) {
      const actual = recorded.get(m), row = actual || forecast.get(m);
      const valid = row && Number.isFinite(row.fiscalRevenue) && Number.isFinite(row.fiscalExpenditure);
      rows.push({month:m, status:valid ? (actual ? 'recorded' : 'projected') : 'unavailable',
        revenue:valid ? row.fiscalRevenue : null, expenditure:valid ? row.fiscalExpenditure : null,
        balance:valid ? row.fiscalRevenue - row.fiscalExpenditure : null});
    }
    const total = items => ({revenue:items.reduce((s,r)=>s+r.revenue,0),
      expenditure:items.reduce((s,r)=>s+r.expenditure,0),balance:items.reduce((s,r)=>s+r.balance,0),months:items.length});
    const actual = total(rows.filter(r=>r.status==='recorded'));
    const future = total(rows.filter(r=>r.status==='projected'));
    const complete = actual.months + future.months === 12;
    return {start,end,current,rows,actual,future,complete,
      revised:complete ? total(rows) : null,
      original:Q.macro_model?.fiscalYearOpening?.[start] || null};
  }
  function captureFiscalOpening(Q, model, previousMonth) {
    const current = monthOf(Q);
    if (current < 2 || current % 12 !== 2 || previousMonth >= current) return;
    const openings = model.fiscalYearOpening ||= {};
    if (openings[current]) return;
    // Forecast errors must never prevent the actual game from advancing.
    try {
      const report = fiscalYearForecast(Q);
      if (report?.complete) openings[current] = {...report.revised, month:current};
    } catch (error) { console.warn('Fiscal-year opening forecast unavailable:', error); }
  }
  const api = { ensure, step, headlines, requestLoan, promoteExports, transitionExports, fiscalYearForecast, economyScreenAvailable, tcmbPolicyUnlocked };
  root.AnatolianMacro = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
