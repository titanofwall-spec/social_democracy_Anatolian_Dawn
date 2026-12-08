/* SONNN.md equations 1–137. Calibration: SONNN_Son.xlsx, Tüm Başlangıç Değerleri.
 * Active ST values override archived scenarios; external shocks follow the supplied workbook.
 * API month 0 = January 1972; document t = month + 1. History ends at month-1.
 * Real flows: annualized billion 1971 TL. Money: billion nominal TL.
 * External stocks/flows: million USD, monthly. Rates: annual percent, except
 * external debt interest (decimal). fx is crisis severity; exchangeRate is TL/USD.
 */
(function (root) {
  'use strict';
  const spending = ['C', 'I', 'G', 'EX'], groups = ['CZ', 'CF', 'K', 'IZ', 'IF'];
  const debtKinds = ['L', 'S', 'F'];
  const clip = (x, a, b) => Math.min(b, Math.max(a, x));
  const sum = xs => xs.reduce((a, b) => a + b, 0), mean = xs => sum(xs) / xs.length;
  const pct = (x, old) => 100 * (x / old - 1);
  const annualize = (x, old) => 100 * (Math.pow(x / old, 12) - 1);
  const grow = (rate, t) => Math.pow(1 + rate / 100, t / 12);
  const record = (keys, fn) => Object.fromEntries(keys.map(k => [k, fn(k)]));
  function number(name, x, min = -Infinity, max = Infinity) {
    if (!Number.isFinite(x) || x < min || x > max) throw new RangeError(name + ' must be finite in [' + min + ', ' + max + '].');
    return x;
  }
  const positive = (name, x) => number(name, x, Number.MIN_VALUE);
  // The source and browser bundle use different names for the same baseline.
  const baseline = typeof module !== 'undefined' && module.exports
    ? require(/[/\\]economy-equations\.js$/.test(module.filename) ? './economy-baseline.js' : './baseline.js')
    : root.AnatolianEconomyBaseline;
  if (!baseline) throw new Error('Load economy-baseline.js before economy-equations.js.');
  const { initial, defaults, importCoefficients, settingsFor, createInitialHistory } = baseline;
  // 1–4. The first growth term in #1 uses twelve-month, not annualized growth.
  function calculateCentralBankRate({ month, previous: prev, comparison, previousMoneyGrowth, referenceUnemployment = defaults.referenceUnemployment }) {
    if (month % 12 !== 3) return prev.centralBankRate;
    const pi = prev.inflation, q = prev.fxStress;
    const change = 0.20 * (pi - (comparison.inflation + prev.expectedInflation) / 2) +
      0.06 * (pi - prev.centralBankRate) + 0.10 * (previousMoneyGrowth - prev.realGdpGrowth12 - pi) +
      0.08 * (prev.realGdpGrowth - 5.5) - 0.15 * (prev.unemployment - referenceUnemployment) + 0.25 * q / (1 + q);
    return Math.max(0, prev.centralBankRate + clip(change, -Math.max(0.5, 0.05 * Math.max(0, pi)), Math.max(1, 0.20 * Math.max(0, pi))));
  }
  function calculateLendingRate({ previousLendingRate, centralBankRate, lendingSpread = defaults.lendingSpread, adjustment = defaults.lendingAdjustment }) {
    return clip((1 - adjustment) * previousLendingRate + adjustment * (centralBankRate + lendingSpread), centralBankRate, 2 * centralBankRate);
  }
  // 5. Private growth driver differs from observed M2 growth (6–8).
  function calculateMoneySupply({ previousMoneySupply, previousPrivateMoneyGrowth = defaults.moneyReference, previousGdpGrowth12,
    expectedInflation, realLendingRate, centralBankFinancing = 0, fxLiquidity = 0,
    moneyPolicy = 0, annualGrowthLimit = Infinity, parameters = {} }) {
    const p = { ...defaults, ...parameters };
    positive('previousMoneySupply', previousMoneySupply);
    const driver = clip(p.moneyReference + 0.25 * (previousPrivateMoneyGrowth - p.moneyReference) +
      0.35 * (previousGdpGrowth12 - 6.6) + p.moneyExpectation * (expectedInflation - 15) - 0.35 * (realLendingRate + 5) + moneyPolicy, -35, 150);
    if (annualGrowthLimit !== Infinity) number('annualGrowthLimit', annualGrowthLimit, -35);
    const privateMoneyGrowth = Math.min(driver, annualGrowthLimit);
    const moneySupply = Math.max(0.01, previousMoneySupply * grow(privateMoneyGrowth, 1) + 1.17860 * centralBankFinancing + fxLiquidity);
    positive('moneySupply', moneySupply);
    return { moneySupply, privateMoneyGrowth, moneySupplyGrowthRate: privateMoneyGrowth };
  }
  // 134–137 and revised 5. No domestic debt stock or automatic surplus contraction.
  function calculatePublicFinance({previous:prev,directTaxBase,indirectTaxBase,governmentBase,inputs={},parameters={}}) {
    const p=settingsFor(parameters),f=p.fiscal;
    const directTaxRate=inputs.directTaxRate??prev.directTaxRate??f.directTaxRate;
    const indirectTaxRate=inputs.indirectTaxRate??prev.indirectTaxRate??f.indirectTaxRate;
    const importTaxRate=inputs.importTaxRate??prev.importTaxRate??f.importTaxRate;
    const taxCollection=inputs.taxCollection??prev.taxCollection??f.taxCollection;
    const taxProgressivity=inputs.taxProgressivity??prev.taxProgressivity??f.taxProgressivity;
    for(const [key,value]of Object.entries({directTaxRate,indirectTaxRate,importTaxRate,taxCollection}))number(key,value,0);
    number('taxProgressivity',taxProgressivity,-1,1);
    const directTax=taxCollection*directTaxRate*f.nominalGdp0/12*Math.pow(directTaxBase/f.nominalGdp0,f.directTaxElasticity);
    const indirectTax=indirectTaxRate*f.nominalGdp0/12*Math.pow(indirectTaxBase/f.nominalGdp0,f.indirectTaxElasticity);
    const importTax=importTaxRate*prev.exchangeRate*prev.importsUsd/1000;
    const fiscalTaxRevenue=directTax+indirectTax+importTax;
    const otherRevenue=f.otherRevenueRate*prev.nominalGdp/12,revenueAction=inputs.revenueAction??0;
    const fiscalRevenue=fiscalTaxRevenue+otherRevenue+revenueAction;
    const fiscalBaseExpenditure=(prev.fiscalBaseExpenditure??f.initialExpenditure)*grow(Math.max(-99,prev.inflation),1);
    const oilBurden=12*prev.exchangeRate*prev.oilPaid*Math.max(0,1-prev.oilNormal/prev.oilPrice)/(1000*prev.nominalGdp);
    const passiveFiscalExpenditure=0.005*(inputs.passiveFiscalContribution??0)*prev.nominalGdp/12;
    const passiveGovernmentExpenditure=p.nominalScale*prev.cpi*governmentBase*(inputs.passiveGovernmentBonus??0)/1200;
    const activeExpenditureAction=inputs.expenditureAction??0;
    const expenditureAction=activeExpenditureAction+passiveFiscalExpenditure+passiveGovernmentExpenditure;
    const crisisExpenditure=(0.05103*prev.fxStress+0.39230*oilBurden)*prev.nominalGdp/12;
    const fxCrisisExpenditure=0.05103*prev.fxStress*prev.nominalGdp/12;
    const oilCrisisExpenditure=0.39230*oilBurden*prev.nominalGdp/12;
    const fiscalExpenditure=Math.max(0,fiscalBaseExpenditure+crisisExpenditure+expenditureAction);
    const fiscalBalance=fiscalRevenue-fiscalExpenditure,deficit=Math.max(0,-fiscalBalance);
    const financialAcquisitions=number('financialAcquisitions',inputs.financialAcquisitions??0,0);
    const cashFinancingNeed=Math.max(0,financialAcquisitions-fiscalBalance);
    const centralBankFinancing=f.monetizedShare*cashFinancingNeed;
    return {directTaxRate,indirectTaxRate,importTaxRate,taxCollection,taxProgressivity,
      directTax,indirectTax,importTax,fiscalTaxRevenue,fiscalRevenue,fiscalBaseExpenditure,
      otherRevenue,revenueAction,activeExpenditureAction,fxCrisisExpenditure,oilCrisisExpenditure,
      passiveFiscalExpenditure,passiveGovernmentExpenditure,expenditureAction,crisisExpenditure,
      fiscalExpenditure,fiscalBalance,deficit,financialAcquisitions,cashFinancingNeed,
      centralBankFinancing,otherFinancing:cashFinancingNeed-centralBankFinancing,
      publicDeficitRatio:12*deficit/prev.nominalGdp,oilBurden};
  }
  // 51–60. Real quantities and USD bills are separate. Oil is within IZ.
  function importDemand(desired, realExchangeRate, t, inputs, p) {
    positive('realExchangeRate', realExchangeRate);
    const nonOil = grow(p.importPriceGrowth, t) * (inputs.nonOilPriceScale ?? 1), oilNormal = p.oilPrice0 * grow(p.oilPriceGrowth, t);
    const oilPrice = oilNormal * (inputs.oilPriceScale ?? 1) * (1 + (inputs.oilShock ?? 0)); positive('oilPrice', oilPrice);
    const demand = record(groups, () => 0), cells = {};
    const baseSpending = { C: p.initial.consumption, I: p.initial.investment, G: p.initial.government, EX: p.initial.exports };
    const baseIZ = sum(spending.map(j => p.importCoefficients[j].intermediate[0] * baseSpending[j]));
    const oilShare = baseIZ > 0 ? Math.min(1, p.oilBill1971 / (1000 * p.initial.importPrice * baseIZ)) : 0;
    const oilIntensity = grow(p.oilIntensityGrowth, t);
    for (const j of spending) {
      const raw = {}; let forcedSum = 0, flexibleSum = 0;
      for (const k of ['final', 'intermediate']) {
        const [originalForced, baseFlexible] = p.importCoefficients[j][k];
        // Flexible-share changes are proportional; compulsory requirements stay intact.
        const change = k === 'intermediate' ? -(inputs.importSubstitution ?? 0) :
          j === 'C' ? (inputs.consumptionImportAdjustment ?? 0) :
          j === 'I' ? (inputs.investmentImportAdjustment ?? 0) : 0;
        const flexible = baseFlexible * Math.max(0, 1 + change);
        const forced = originalForced * (k === 'intermediate' ? 1 + oilShare * (oilIntensity - 1) : 1);
        const adjusted = flexible * Math.pow(realExchangeRate / 100, -(k === 'final' ? p.finalElasticity : p.intermediateElasticity));
        raw[k] = { forced, adjusted }; forcedSum += forced; flexibleSum += adjusted;
      }
      const flexibleScale = Math.min(1, (1 - p.epsilon - forcedSum) / Math.max(p.epsilon, flexibleSum));
      const baseSum = forcedSum + flexibleSum * flexibleScale;
      const scale = Math.min(p.importScale, (1 - p.epsilon) / Math.max(p.epsilon, baseSum));
      const quantities = record(groups, () => 0), coefficients = {};
      for (const k of ['final', 'intermediate']) {
        const { forced, adjusted } = raw[k], base = forced + adjusted * flexibleScale;
        const effective = base * scale, quantity = effective * desired[j];
        const compulsory = base > 0 ? quantity * forced / base : 0, flexible = quantity - compulsory;
        coefficients[k] = { forced, raw: forced + adjusted, base, effective };
        if (k === 'intermediate') { quantities.IZ += compulsory; quantities.IF += flexible; }
        else if (j === 'I') quantities.K += quantity;
        else { quantities.CZ += compulsory; quantities.CF += flexible; }
      }
      cells[j] = { quantities, coefficients };
    }
    // Split the workbook's base oil bill across compulsory intermediate cells
    // proportionally, capped at each cell's real requirement (#55, #60, #98).
    let oilUsd = 0;
    for (const j of spending) {
      const cell = cells[j];
      cell.oilReal = cell.quantities.IZ * oilShare * oilIntensity / (1 + oilShare * (oilIntensity - 1));
      cell.usd = record(groups, h => 1000 / 12 * p.initial.importPrice * (h === 'IZ' ?
        (cell.quantities[h] - cell.oilReal) * nonOil + cell.oilReal * oilPrice / p.oilPrice0 : cell.quantities[h] * nonOil));
      oilUsd += 1000 / 12 * p.initial.importPrice * cell.oilReal * oilPrice / p.oilPrice0;
      for (const h of groups) demand[h] += cell.usd[h];
    }
    return { cells, demand, desiredImportsUsd: sum(Object.values(demand)),
      desiredImports: sum(spending.map(j => sum(Object.values(cells[j].quantities)))), oilPrice, oilNormal, oilUsd, nonOil,
      importPriceIndex: 100 * ((1 - p.oilBill1971 / p.annualImports1971) * nonOil + p.oilBill1971 / p.annualImports1971 * oilPrice / p.oilPrice0) };
  }
  // 61–63. Weighted water filling.
  function allocateImports(demand, budget, weights = defaults.allocationWeights) {
    number('import budget', budget, 0);
    groups.forEach(h => { number('demand.' + h, demand[h], 0); positive('weight.' + h, weights[h]); });
    const target = Math.min(budget, sum(groups.map(h => demand[h]))); let root = 0;
    if (target > 0) {
      let lo = 0, hi = 1 / Math.min(...groups.map(h => weights[h]));
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2;
        if (sum(groups.map(h => demand[h] * Math.min(1, weights[h] * mid))) < target) lo = mid; else hi = mid;
      }
      root = target === sum(groups.map(h => demand[h])) ? hi : lo;
    }
    const allocated = record(groups, h => demand[h] * Math.min(1, weights[h] * root));
    const ratios = record(groups, h => demand[h] > 0 ? allocated[h] / demand[h] : 1);
    const finalDemand = demand.CZ + demand.CF + demand.K, intermediateDemand = demand.IZ + demand.IF;
    const finalBudget = allocated.CZ + allocated.CF + allocated.K, intermediateBudget = allocated.IZ + allocated.IF;
    return { allocated, ratios, root, finalBudget, intermediateBudget,
      finalRatio: finalDemand > 0 ? finalBudget / finalDemand : 1,
      intermediateRatio: intermediateDemand > 0 ? intermediateBudget / intermediateDemand : 1 };
  }
  // 41–50, 133. Unpaid maturity moves to A; unpaid interest is capitalized once.
  function calculateExternalDebt({ previous: prev, fxIncome, desiredImportsUsd, exportCash, remittances,
    exchangeRate, inputs = {}, parameters = {} }) {
    const p = settingsFor(parameters), old = prev.debt;
    const maturity = record(debtKinds, d => Math.min(old[d], old[d] / p.maturities[d]));
    const interest = record([...debtKinds, 'A'], d => old[d] * (Math.pow(1 + p.debtRates[d], 1 / 12) - 1));
    const principalDue = sum(Object.values(maturity)), interestDue = sum(Object.values(interest));
    const serviceDue = principalDue + interestDue, income = Math.max(1, fxIncome);
    const creditRisk = Math.exp(-p.riskFx * prev.fxStress - p.riskService * Math.max(0, prev.structuralServiceRatio - p.normalServiceRatio) -
      p.riskArrears * old.A / income - p.riskStock * Math.max(0, prev.totalDebt / income - p.normalDebtRatio));
    const shortRenewal = maturity.S * p.shortRoll * Math.pow(creditRisk, p.shortRiskPower);
    const otherExternalFlow = inputs.otherExternalFlow ?? 0;
    number('otherExternalFlow', otherExternalFlow);
    const financingGap = Math.max(0, desiredImportsUsd + serviceDue - shortRenewal - exportCash - remittances - otherExternalFlow);
    const creditSupplyScale = Math.pow(income / p.creditBaseFx, p.creditGrowth);
    const longReference = p.longLoan + (inputs.longLoanBonus ?? 0);
    const longDemand = longReference + p.longNeed * financingGap;
    const longSupply = longReference * creditSupplyScale * Math.pow(creditRisk, p.longRiskPower);
    const longLoan = Math.min(Math.max(0, longDemand), Math.max(0, longSupply));
    // JSON serializes an infinite cover as null; zero import need still means
    // infinite cover when resuming such a save.
    const previousCover = prev.desiredImportsUsd === 0 ? Infinity : prev.importCover;
    const shortDemand = p.shortLoan * clip(p.shortReserveTarget / Math.max(0.01, previousCover), p.shortReserveFloor, 1) + p.shortNeed * financingGap;
    const shortSupply = p.shortLoan * creditSupplyScale * Math.pow(creditRisk, p.shortRiskPower), shortLoan = Math.min(shortDemand, shortSupply);
    const newLoans = longLoan + shortLoan + shortRenewal;
    const reservesPre = prev.reserves + exportCash + remittances + otherExternalFlow + newLoans;
    const servicePaid0 = Math.min(reservesPre, serviceDue), paymentRatio = serviceDue > 0 ? servicePaid0 / serviceDue : 1;
    const unpaidService = serviceDue - servicePaid0, reserveFloor = inputs.reserveFloor ?? p.reserveFloor;
    number('reserveFloor', reserveFloor, 0);
    const arrearsPaid = Math.min(old.A + unpaidService, Math.max(0, reservesPre - servicePaid0 - reserveFloor - desiredImportsUsd));
    const principalPaid = paymentRatio * principalDue + arrearsPaid, interestPaid = paymentRatio * interestDue;
    const servicePaid = principalPaid + interestPaid;
    const debt = { L: old.L - maturity.L + longLoan, S: old.S - maturity.S + shortRenewal + shortLoan,
      F: old.F - maturity.F, A: old.A + unpaidService - arrearsPaid };
    const totalDebt = sum(Object.values(debt));
    return { debt, totalDebt, maturity, interest, principalDue, interestDue, serviceDue, creditRisk,
      shortRenewal, financingGap, creditSupplyScale, longDemand, longSupply,
      longLoan, shortDemand, shortSupply, shortLoan, newLoans, otherExternalFlow, reservesPre, servicePaid0, paymentRatio,
      unpaidService, arrearsPaid, principalPaid, interestPaid, servicePaid,
      serviceRatio: 12 * Math.max(0, serviceDue - shortRenewal) / income,
      structuralServiceRatio: 12 * Math.max(0, serviceDue - 0.95 * maturity.S) / income,
      importBudget: Math.max(0, reservesPre - servicePaid - reserveFloor), paymentDelay: unpaidService > 0,
      debtResidual: totalDebt - prev.totalDebt - newLoans + principalPaid - (1 - paymentRatio) * interestDue };
  }
  function validateHistory(history, month) {
    if (!Array.isArray(history) || history.length < 24) throw new RangeError('At least 24 preceding monthly rows are required.');
    history.forEach((row, i) => {
      if (row.month !== month - history.length + i) throw new RangeError('History must be consecutive and end at month - 1.');
      for (const key of ['realGdp', 'potentialGdp', 'cpi', 'moneySupply', 'nominalCredit', 'exchangeRate', 'desiredConsumption',
        'governmentBase', 'absorption', 'counterfactualGdp', 'agriculturalProduction', 'industrialProduction', 'nominalAgriculturalPrice']) positive('history.' + key, row[key]);
      for (const key of ['investment', 'government', 'consumption', 'reserves', 'exportsUsd', 'exportCash', 'remittances',
        'desiredImportsUsd', 'totalDebt', 'oilPaid', 'baseRemittances', 'exportCapacityShare']) number('history.' + key, row[key], 0);
      for (const key of ['realGdpGrowth', 'realGdpGrowth12', 'consumptionGrowth', 'inflation', 'expectedInflation', 'nextExpectedInflation',
        'creditAdequacy', 'moneyDemandLog', 'privateMoneyGrowth', 'structuralServiceRatio', 'shortage', 'smoothedUnmetDemand']) number('history.' + key, row[key]);
      for (const d of [...debtKinds, 'A']) number('history.debt.' + d, row.debt?.[d], 0);
    });
  }
  function calculateMonth({ month, history, inputs = {}, initialRealCreditToPotential, parameters = {} }) {
    if (!Number.isInteger(month) || month < 0) throw new RangeError('month must be a nonnegative campaign month.');
    validateHistory(history, month);
    const outside = month < 120 ? baseline.externalInputsFor(month) : null;
    if (outside) {
      inputs = { ...outside.inputs, ...inputs };
      parameters = { ...outside.parameters, ...parameters,
        debtRates: { ...outside.parameters.debtRates, ...parameters.debtRates },
        maturities: { ...outside.parameters.maturities, ...parameters.maturities } };
    }
    const shocks = outside?.shocks ?? baseline.externalShocksFor(-1);
    const p = settingsFor(parameters), b = p.initial, t = month + 1, lag = n => history[history.length - n];
    const average = (key, first, last) => mean(Array.from({ length: last - first + 1 }, (_, i) => lag(first + i)[key]));
    const prev = lag(1), yearAgo = lag(12), twoYearsAgo = lag(24);
    const epsY = p.epsilon * b.realGdp, epsUsd = p.epsilon * b.desiredImportsUsd;
    const f = inputs.fiscalContribution ?? 0, employment = inputs.publicEmployment ?? 0;
    const outputShock = inputs.outputShock ?? 0, costShock = inputs.costShock ?? 0;
    for (const [key, x] of Object.entries(inputs)) if (typeof x === 'number') number('inputs.' + key, x);
    const policies = { cooperativization: inputs.cooperativization ?? 1, cooperativeBank: inputs.cooperativeBank ?? 1,
      peoplesSectorIntegration: inputs.peoplesSectorIntegration ?? 0, koykentInvestment: inputs.koykentInvestment ?? 0,
      cooperativeUnions: inputs.cooperativeUnions ?? 0, highTechPolicy: inputs.highTechPolicy ?? 0,
      stateEnterpriseRestructuring: inputs.stateEnterpriseRestructuring ?? 0, exportCapacityAction: inputs.exportCapacityAction ?? 0 };
    const savingsRate = inputs.savingsRate ?? p.investmentRate;
    number('savingsRate', savingsRate, 0, 100); number('worldDemand', inputs.worldDemand ?? 1, 0);
    number('finalPriorityDelta', inputs.finalPriorityDelta ?? 0, -1);
    const expectedInflation = prev.nextExpectedInflation;
    if (expectedInflation <= -100) throw new RangeError('Expected inflation must exceed -100%.');
    const previousMoneyGrowth = pct(prev.moneySupply, lag(13).moneySupply);
    // AD_ECONOMY_ACCESS_1972_V1: campaign adapter locks nominal TCMB policy until elections.
    const tcmbPolicyLocked = inputs.tcmbPolicyLocked === true;
    const centralBankRate = tcmbPolicyLocked ? prev.centralBankRate : (inputs.centralBankRate ?? calculateCentralBankRate({ month, previous: prev, comparison: lag(13), previousMoneyGrowth, referenceUnemployment: p.referenceUnemployment }));
    number('centralBankRate', centralBankRate, 0);
    const lendingSpread = inputs.lendingSpread ?? p.lendingSpread;
    const lendingRate = tcmbPolicyLocked ? prev.lendingRate : calculateLendingRate({ previousLendingRate: prev.lendingRate, centralBankRate, lendingSpread, adjustment: p.lendingAdjustment });
    const realLendingRate = 100 * ((1 + lendingRate / 100) / (1 + expectedInflation / 100) - 1);
    const circulationPressure = Math.min(18, Math.max(0, -realLendingRate));
    // 5–10. Public finance and last month's external liquidity.
    const governmentBase = b.government * grow(p.governmentGrowth, t);
    // Before t=0, the workbook uses its t=0 base rather than synthetic tax history.
    const taxBase=delay=>t-delay<=0?p.fiscal.nominalGdp0:lag(delay).nominalGdp;
    const publicFinance=calculatePublicFinance({previous:prev,
      directTaxBase:taxBase(p.fiscal.directTaxLag),indirectTaxBase:taxBase(p.fiscal.indirectTaxLag),
      governmentBase,inputs,parameters:p});
    const {publicDeficitRatio,deficit,centralBankFinancing,oilBurden}=publicFinance;
    const fxLiquidity = month === 0 ? 0 : p.fxLiquidity * prev.exchangeRate * (prev.reserves - lag(2).reserves) / 1000;
    const monetary = calculateMoneySupply({ previousMoneySupply: prev.moneySupply, previousPrivateMoneyGrowth: prev.privateMoneyGrowth,
      previousGdpGrowth12: prev.realGdpGrowth12, expectedInflation, realLendingRate, centralBankFinancing, fxLiquidity,
      moneyPolicy: inputs.moneyPolicy ?? 0, annualGrowthLimit: inputs.moneyGrowthLimit, parameters: p });
    const moneySupply = inputs.moneySupply ?? monetary.moneySupply; positive('moneySupply', moneySupply);
    const moneyGrowth = pct(moneySupply, yearAgo.moneySupply);
    const nominalCredit = tcmbPolicyLocked ? prev.nominalCredit : clip(prev.nominalCredit * Math.pow(Math.max(1e-6, 1 + (moneyGrowth - 0.50 * (realLendingRate + 5) +
      (inputs.creditPolicy ?? 0)) / 100), 1 / 12) - 0.25 * centralBankFinancing, 0.05 * prev.moneySupply, 0.85 * moneySupply);
    // 14–32. Capacity uses realized investment and contemporaneous efficiency.
    const creditDemand = 0.10 * (prev.creditAdequacy - lag(13).creditAdequacy);
    const averageUnemployment = average('unemployment', 13, 24);
    const laborFactor = clip(1 - 0.08 * Math.max(0, averageUnemployment - p.referenceUnemployment) / 100, 0.90, 1);
    const investmentEfficiency = 1 + 0.02 * (policies.cooperativization - 1) + 0.02 * (policies.cooperativeBank - 1) + 0.04 * policies.peoplesSectorIntegration + (inputs.investmentEfficiencyBonus ?? 0);
    const effectiveInvestment = mean(Array.from({ length: 12 }, (_, i) => { const r = lag(12 + i); return 100 * r.investment / Math.max(epsY, r.potentialGdp) * r.investmentEfficiency; }));
    const capacityGrowth = 0.60 + 0.32 * laborFactor * (effectiveInvestment <= 30 ? effectiveInvestment : 30 + 10 * (1 - Math.exp(-(effectiveInvestment - 30) / 10)));
    const potentialGdp = prev.potentialGdp * grow(capacityGrowth, 1);
    const creditCeiling = potentialGdp * Math.exp(-p.creditCapacityCoefficient * Math.max(0, -prev.creditAdequacy) / 100);
    const desiredInvestment = savingsRate / 100 * prev.realGdp * clip(Math.exp(0.21509 * Math.min(0, prev.creditAdequacy / 100) - 0.00566 * (realLendingRate + 5)), 0.50, 1.25) + (inputs.postLabourInvestment ?? 0);
    const desiredGovernment = governmentBase * (1 + ((inputs.governmentBonus ?? 0) * Math.min(1, t / 24) + (inputs.governmentTargetBonus ?? 0)) / 100) + (inputs.governmentAction ?? 0);
    number('desiredGovernment', desiredGovernment, 0);
    const consumptionShare = prev.consumption / Math.max(epsY, prev.absorption);
    const weightedGrowth = 0.65899 * prev.realGdpGrowth + 0.34101 * prev.realGdpGrowth12;
    const targetConsumptionGrowth = 5.5 + 0.45 * p.marginalPropensityToConsume / Math.max(consumptionShare, 0.05) * (weightedGrowth - 5.5) -
      p.consumptionInflation * Math.max(0, prev.inflation - 12) - 0.10 * (realLendingRate - 3) - 0.25 * (savingsRate - yearAgo.savingsRate) -
      1.50 * Math.pow(prev.fxStress / (1 + prev.fxStress), 2);
    const baselineConsumptionGrowth = (1 - p.consumptionSpeed) * prev.consumptionGrowth + p.consumptionSpeed * targetConsumptionGrowth;
    const deflationEffect = prev.inflation < 0 ? 0.50 * prev.inflation : 0;
    const consumptionGrowth = baselineConsumptionGrowth + (p.marginalPropensityToConsume * f + 0.20010 * creditDemand + deflationEffect + 0.35 * (capacityGrowth - 5.5)) / Math.max(consumptionShare, 0.05);
    const desiredConsumption = prev.desiredConsumption * Math.pow(Math.max(1e-6, 1 + consumptionGrowth / 100), 1 / 12) *
      Math.exp(0.05778 * Math.log(Math.max(1e-9, 0.74693 * prev.potentialGdp / prev.desiredConsumption)));
    const desiredAbsorption = desiredConsumption + desiredInvestment + desiredGovernment, demandGrowth = annualize(desiredAbsorption, prev.absorption);
    // 33–40. Export demand and import shares use the lagged real exchange rate.
    const exchangeRate = (inputs.exchangeRate ?? prev.exchangeRate * Math.exp(p.fxRule * clip(p.fxSpeed * Math.max(0,
      Math.log(p.fxTarget / Math.max(1, prev.realExchangeRate))) + p.fxStressSpeed * prev.fxStress, 0, p.fxMaximum))) * (1 + (inputs.exchangeRateChange ?? 0));
    positive('exchangeRate', exchangeRate);
    const foreignPrice = grow(p.foreignPriceGrowth, t) * shocks.extp;
    const delayedExportAction = p.exportLag === 0 ? policies.exportCapacityAction : lag(p.exportLag).exportCapacityAction;
    const exportCapacityShare = clip(prev.exportCapacityShare + delayedExportAction + (inputs.exportCapacityPassive ?? 0) - (inputs.exportCapacityDecay ?? 0), 0, p.maxExportCapacityShare);
    const exportCapacity = exportCapacityShare * b.potentialGdp * Math.pow(potentialGdp / b.potentialGdp, p.exportCapacityElasticity);
    const desiredExports = Math.min(exportCapacity, b.exports * Math.pow(grow(p.worldGrowth, t) * shocks.worldIndex, p.worldElasticity) * Math.pow(prev.realExchangeRate / 100, p.exportFxElasticity) * (inputs.worldDemand ?? 1));
    const exportPrice = b.exportPrice * grow(p.exportPriceGrowth, t) * shocks.pex;
    const exportCollection = inputs.exportCollection ?? 1, remitCollection = inputs.remitCollection ?? 1;
    number('exportCollection', exportCollection, 0, 1); number('remitCollection', remitCollection, 0, 1);
    const exportCash = exportCollection * prev.exportsUsd;
    const legacyRemitGrowth = p.remitFloor + (p.remitStart - p.remitFloor) * Math.exp(-(t - 1) / p.remitTau);
    const baseRemittances = inputs.remittanceFlow ?? prev.baseRemittances * grow(legacyRemitGrowth, 1);
    number('baseRemittances', baseRemittances, 0);
    const remitGrowth = inputs.remittanceFlow === undefined ? legacyRemitGrowth : annualize(baseRemittances, prev.baseRemittances);
    const remittances = remitCollection * baseRemittances * (1 + (inputs.remittanceShock ?? 0)); number('remittances', remittances, 0);
    const desired = { C: desiredConsumption, I: desiredInvestment, G: desiredGovernment, EX: desiredExports };
    const im = importDemand(desired, prev.realExchangeRate, t, { ...inputs,
      nonOilPriceScale:(inputs.nonOilPriceScale ?? 1)*shocks.nonoil,
      oilPriceScale:(inputs.oilPriceScale ?? 1)*shocks.oilprice }, p);
    const fxIncome = sum(Array.from({ length: 12 }, (_, i) => lag(i + 1).exportCash + lag(i + 1).remittances));
    const external = calculateExternalDebt({ previous: prev, fxIncome, desiredImportsUsd: im.desiredImportsUsd, exportCash, remittances, exchangeRate, inputs, parameters: p });
    const weights = { ...p.allocationWeights, ...inputs.allocationWeights };
    for (const h of ['CZ', 'CF', 'K']) weights[h] *= Math.max(0.1, 1 + (inputs.finalPriorityDelta ?? 0));
    const allocation = allocateImports(im.demand, external.importBudget, weights);
    // 64–85. Final imports bypass capacity; intermediate use is scaled by lambda.
    const adjustedValueAdded = {}, domesticValueAdded = {};
    for (const j of spending) {
      const q = im.cells[j].quantities;
      domesticValueAdded[j] = desired[j] - sum(Object.values(q));
      const essential = q.IZ > 0 ? p.essentialDependence[j] : 0;
      adjustedValueAdded[j] = domesticValueAdded[j] * (1 - essential * (1 - allocation.ratios.IZ)) *
        (1 - p.flexibleDependence[j] * Math.min(1, q.IF / Math.max(epsY, domesticValueAdded[j])) * (1 - allocation.ratios.IF));
    }
    const valueAdded = sum(Object.values(adjustedValueAdded));
    const laborOutputFactor = Math.max(1e-6, 1 + (inputs.laborOutputFraction ?? 0));
    const productionRatio = Math.min(1, Math.min(1, creditCeiling * Math.exp(outputShock / 100) / Math.max(epsY, valueAdded)) * laborOutputFactor);
    const finalImports = {}, intermediateImports = {}, actual = {};
    for (const j of spending) {
      const q = im.cells[j].quantities;
      finalImports[j] = sum(['CZ', 'CF', 'K'].map(h => allocation.ratios[h] * q[h]));
      intermediateImports[j] = sum(['IZ', 'IF'].map(h => allocation.ratios[h] * q[h]));
      actual[j] = finalImports[j] + productionRatio * (adjustedValueAdded[j] + intermediateImports[j]);
    }
    const realGdp = productionRatio * valueAdded; positive('realGdp', realGdp);
    const consumption = actual.C, investment = actual.I, government = actual.G, exports = actual.EX;
    const imports = sum(spending.map(j => finalImports[j] + productionRatio * intermediateImports[j]));
    const netExports = exports - imports, absorption = consumption + investment + government;
    const desiredOutput = desiredAbsorption + desiredExports - im.desiredImports;
    const counterfactualGdp = Math.min(desiredOutput, potentialGdp) * Math.exp(outputShock / 100) * laborOutputFactor;
    const realGdpGrowth = annualize(realGdp, prev.realGdp), realGdpGrowth12 = pct(realGdp, yearAgo.realGdp);
    const counterfactualGrowth = annualize(counterfactualGdp, prev.counterfactualGdp), counterfactualGrowth12 = pct(counterfactualGdp, yearAgo.counterfactualGdp);
    const stableEmploymentGrowth = 5.5 + 0.40 * (capacityGrowth - 5.5);
    const unemploymentAt = g => {
      const rate=clip(prev.unemployment + 0.25 / 12 * (stableEmploymentGrowth - g) - employment,0,100);
      const w=inputs.postLabourWorkforce;
      if(!w||!(w.previousForce>0))return rate;
      return clip(100*(rate/100*w.previousForce+w.entrants-w.netJobs)/(w.previousForce+w.entrants),0,100);
    };
    const unemployment = unemploymentAt(realGdpGrowth), counterfactualUnemployment = unemploymentAt(counterfactualGrowth);
    const unmetDemand = 100 * Math.max(0, (desiredOutput - potentialGdp) / potentialGdp), smoothedUnmetDemand = 0.65 * prev.smoothedUnmetDemand + 0.35 * unmetDemand;
    // 85: USD-weighted aggregate ratios. Do not convert prices a second time.
    const importsUsd = allocation.finalRatio * (im.demand.CZ + im.demand.CF + im.demand.K) + productionRatio * allocation.intermediateRatio * (im.demand.IZ + im.demand.IF);
    const reserves = Math.max(0, external.reservesPre - external.servicePaid - importsUsd);
    // 58–59,87–95. Payment delays raise stress but do not halt the simulation.
    const importForecastGrowth = clip(Math.log(Math.max(epsUsd, im.desiredImportsUsd) / Math.max(epsUsd, yearAgo.desiredImportsUsd)) / 12, -p.importForecastLimit, p.importForecastLimit);
    const importForecast = Array.from({ length: 12 }, (_, ell) => im.desiredImportsUsd * Math.exp(ell * importForecastGrowth));
    const importCover = im.desiredImportsUsd > 0 ? reserves / mean(importForecast) : Infinity;
    const coverStress = clip(1 - importCover / p.importCoverTarget, 0, 1);
    const shortStress = im.desiredImportsUsd > 0 ? 1 - (allocation.finalBudget + allocation.intermediateBudget) / im.desiredImportsUsd : 0;
    const fx = 100 * Math.max(coverStress, shortStress, external.unpaidService / Math.max(epsUsd, external.serviceDue));
    const averageSectorFx = (fx + 11 * average('fx', 1, 11)) / 12, effectiveFx = Math.max(fx, 0.75 * average('fx', 1, 6));
    const fxSeverity = clip(effectiveFx / 100, 0, 1), fxStress = fxSeverity >= prev.fxStress ? fxSeverity : prev.fxStress + 0.10 * (fxSeverity - prev.fxStress);
    // 96–102. Annual logarithmic inflation and monthly price-level changes.
    const moneyDemandTarget = -0.214 * fxStress - 0.09353 * Math.log1p(Math.max(0, expectedInflation) / 100);
    const moneyDemandLog = 0.83684 * prev.moneyDemandLog + 0.16316 * moneyDemandTarget, monetization = 3.5 * (1 - fxStress);
    const logGrowth = 0.30662 * Math.log(Math.max(0.05, 1 + realGdpGrowth12 / 100)) + 0.69338 * Math.log(Math.max(0.05, 1 + capacityGrowth / 100));
    const monetaryInflation = 12 * Math.log(moneySupply / prev.moneySupply) - logGrowth - monetization / 100 - 12 * (moneyDemandLog - prev.moneyDemandLog);
    const shortageTarget = 0.70 * (1 - allocation.intermediateRatio) + 0.30 * (1 - allocation.finalRatio), shortage = 0.75 * prev.shortage + 0.25 * shortageTarget;
    const shortagePriceShock = 0.20195 * (shortage - prev.shortage) + 0.15498 * shortage / 12;
    const rawLogInflation = 0.54261 * Math.log1p(Math.max(-90, expectedInflation) / 100) + 0.45739 * monetaryInflation +
      0.001 * clip(p.referenceUnemployment - counterfactualUnemployment, -8, 8) + 0.0015 * Math.min(50, smoothedUnmetDemand) + 0.0000833 * circulationPressure;
    const logInflation = clip(rawLogInflation, Math.log(0.4), Math.log(4));
    const inflationTrend = 100 * Math.expm1(logInflation), unboundedInflationTrend = 100 * Math.expm1(rawLogInflation);
    const importCostChange = Math.log(exchangeRate * im.importPriceIndex / (prev.exchangeRate * prev.importPriceIndex));
    const fxPriceShock = p.importPassThrough * p.importPriceWeight * (Math.max(0, importCostChange) + 0.50 * Math.min(0, importCostChange));
    const cpi = prev.cpi * Math.exp(logInflation / 12 + fxPriceShock + shortagePriceShock + costShock / 100), inflation = pct(cpi, yearAgo.cpi);
    const nextExpectedInflation = (1 - p.expectationSpeed) * expectedInflation + p.expectationSpeed * inflation;
    const realCredit = nominalCredit * b.cpi / cpi;
    const initialCreditRatio = initialRealCreditToPotential ?? prev.initialRealCreditToPotential ?? b.nominalCredit / b.potentialGdp;
    positive('initialRealCreditToPotential', initialCreditRatio);
    const creditAdequacy = 100 * Math.log(realCredit / potentialGdp / initialCreditRatio), realExchangeRate = 100 * exchangeRate / b.exchangeRate * foreignPrice * b.cpi / cpi;
    // 103–106 and the sector/population satellite, without feedback to capacity.
    const penalty = Math.pow(Math.max(0, (averageSectorFx - 65) / 35), 2);
    const agriculturalProduction = prev.agriculturalProduction * Math.exp((0.025 * (yearAgo.cooperativization - twoYearsAgo.cooperativization) * (1 + 0.10 * (yearAgo.cooperativeBank - 1)) +
      0.015 * (yearAgo.cooperativeBank - twoYearsAgo.cooperativeBank) + 0.035 * (yearAgo.koykentInvestment - twoYearsAgo.koykentInvestment) + 0.015 * (yearAgo.cooperativeUnions - twoYearsAgo.cooperativeUnions) - 0.015 * penalty + ((inputs.agriculturalProductivity ?? 0) + shocks.agshock) / 100) / 12);
    const industrialProduction = prev.industrialProduction * Math.exp((0.060 * (1 + 0.04 * yearAgo.peoplesSectorIntegration) * (yearAgo.highTechPolicy - twoYearsAgo.highTechPolicy) +
      0.025 * (yearAgo.stateEnterpriseRestructuring - twoYearsAgo.stateEnterpriseRestructuring) - 0.050 * penalty) / 12);
    const agriculturalPriceFactor = Math.pow((moneySupply / (cpi * realGdp)) / (prev.moneySupply / (prev.cpi * prev.realGdp)), 0.35) *
      Math.pow((consumption / realGdp) / (prev.consumption / prev.realGdp), 0.25) * Math.pow(prev.agriculturalProduction / agriculturalProduction, 0.65);
    const nominalAgriculturalPrice = prev.nominalAgriculturalPrice * cpi / prev.cpi * agriculturalPriceFactor * Math.exp((inputs.agriculturalPriceGrowth ?? 0) / 1200);
    const sectorWeights = record(Object.keys(p.sectorShares), j => p.sectorShares[j] * grow(p.sectorGrowth[j], t)), weightSum = sum(Object.values(sectorWeights));
    const sectorOutput = record(Object.keys(sectorWeights), j => realGdp * sectorWeights[j] / weightSum), population = p.population0 * grow(p.populationGrowth, t);
    const exportsUsd = 1000 / 12 * exportPrice * exports, oilPaid = im.oilUsd * allocation.ratios.IZ * productionRatio;
    const result = { month, t, modelVersion: 5, externalShockState:shocks,
      activeCrises:outside ? baseline.externalCrisesFor(month).map(shock=>shock.id) : [], ...policies, savingsRate, fiscalContribution: f, averageSavings: average('savingsRate', 12, 23), averageUnemployment,
      investmentEfficiency, effectiveInvestment, laborFactor, capacityGrowth, potentialGdp, creditDemand, creditCeiling, outputCeiling: creditCeiling,
      centralBankRate, lendingSpread, lendingRate, expectedInflation, realLendingRate, circulationPressure, publicDeficitRatio, deficit,
      ...publicFinance, fxLiquidity, moneySupply,
      privateMoneyGrowth: monetary.privateMoneyGrowth, moneySupplyGrowthRate: monetary.privateMoneyGrowth, moneyGrowth,
      nominalCredit, realCredit, creditAdequacy, initialRealCreditToPotential: initialCreditRatio,
      desiredConsumption, desiredInvestment, desiredGovernment, governmentBase, desiredAbsorption, consumptionShare, targetConsumptionGrowth,
      baselineConsumptionGrowth, consumptionGrowth, deflationEffect, demandGrowth, desiredOutput, desiredExports, exchangeRate, realExchangeRate,
      foreignPrice, exportCapacityShare, exportCapacity, exportPrice, exportsUsd, exportCash, baseRemittances, remittances, remitGrowth, fxIncome,
      ...external, importDemand: im, allocation, desiredImports: im.desiredImports, desiredImportsUsd: im.desiredImportsUsd,
      domesticValueAdded, adjustedValueAdded, finalImports, intermediateImports, productionRatio, consumption, investment, government,
      exports, imports, netExports, absorption, realizedInvestmentRate: 100 * investment / realGdp, domesticSavings: realGdp - consumption - government,
      realGdp, realGdpGrowth, realGdpGrowth12, counterfactualGdp, counterfactualGrowth, counterfactualGrowth12, stableEmploymentGrowth,
      unemployment, counterfactualUnemployment, unmetDemand, smoothedUnmetDemand, importsUsd, reserves, importForecastGrowth,
      cashTradeBalance:exportCash-importsUsd,reserveChange:reserves-prev.reserves,
      importForecast, importCover, coverStress, shortStress, fx, averageSectorFx, effectiveFx, fxSeverity, fxStress,
      moneyDemandTarget, moneyDemandLog, monetization, logGrowth, monetaryInflation, shortageTarget, shortage, shortagePriceShock,
      rawLogInflation, logInflation, unboundedInflationTrend, inflationTrend, importCostChange, fxPriceShock, cpi, inflation, nextExpectedInflation,
      oilPrice: im.oilPrice, oilNormal: im.oilNormal, oilPaid, importPriceIndex: im.importPriceIndex, nominalGdp: p.nominalScale * cpi * realGdp,
      agriculturalProduction, industrialProduction, nominalAgriculturalPrice, realAgriculturalPrice: nominalAgriculturalPrice * b.cpi / cpi,
      sectorOutput, population, realGdpPerCapita: 1000 * realGdp / population,
      gdpResidual: realGdp - consumption - investment - government - exports + imports,
      reserveResidual: reserves - prev.reserves - exportCash - remittances - external.otherExternalFlow - external.newLoans + external.servicePaid + importsUsd };
    for (const [key, x] of Object.entries(result)) if (typeof x === 'number' && !(key === 'importCover' && x === Infinity)) number(key, x);
    return result;
  }
  // 8–9,11,107–111. GDP/CPI are averaged; monetary and external stocks use December.
  function calculateCalendarYear(currentYear, previousYear, parameters = {}) {
    if (currentYear.length !== 12 || previousYear.length !== 12) throw new RangeError('Calendar-year comparisons require twelve monthly rows for each year.');
    for (const rows of [previousYear, currentYear]) if (rows[0].month % 12 !== 0 || rows.some((r, i) => r.month !== rows[0].month + i)) throw new RangeError('Calendar-year rows must run from January to December.');
    if (currentYear[0].month !== previousYear[0].month + 12) throw new RangeError('Calendar years must be consecutive.');
    const p = { ...defaults, ...parameters };
    const avg = (rows, key) => mean(rows.map(row => row[key])), december = currentYear[11];
    // Synthetic lag rows support monthly equations. The workbook separately
    // supplies observed 1971 annual averages for the first calendar comparison.
    const synthetic1971 = previousYear[0].month === -12 && previousYear.every(row => row.synthetic);
    const previousGdp = synthetic1971 ? p.annualRealGdp1971 : avg(previousYear, 'realGdp');
    const previousCpi = synthetic1971 ? p.annualCpi1971 : avg(previousYear, 'cpi');
    return { averageRealGdp: avg(currentYear, 'realGdp'), averageCpi: avg(currentYear, 'cpi'),
      realGdpGrowth: pct(avg(currentYear, 'realGdp'), previousGdp),
      inflation: pct(avg(currentYear, 'cpi'), previousCpi), unemployment: avg(currentYear, 'unemployment'),
      realLendingRate: avg(currentYear, 'realLendingRate'), moneyGrowth: pct(december.moneySupply, previousYear[11].moneySupply),
      nominalCredit: december.nominalCredit, reserves: december.reserves, totalDebt: december.totalDebt };
  }
  const economy = Object.freeze({ defaults, initial, importCoefficients, createInitialHistory, calculateCentralBankRate,
    calculateLendingRate, calculateMoneySupply, calculatePublicFinance, allocateImports, calculateExternalDebt, calculateMonth, calculateCalendarYear });
  if (typeof module !== 'undefined' && module.exports) module.exports = economy;
  else root.AnatolianEconomy = economy;
})(typeof globalThis !== 'undefined' ? globalThis : window);
