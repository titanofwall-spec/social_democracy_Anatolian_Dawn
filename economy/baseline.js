/* Economy initial values and calibration from SONNN.xlsx, sheet
 * Tüm Başlangıç Değerleri. Active ST values override archived inputs.
 * December 1971 is month -1; January 1972 is month 0 (document t=1).
 */
(function (root) {
  'use strict';
  const spending = ['C', 'I', 'G', 'EX'], groups = ['CZ', 'CF', 'K', 'IZ', 'IF'];
  const debtKinds = ['L', 'S', 'F'];
  const sum = xs => xs.reduce((a, b) => a + b, 0);
  const grow = (rate, t) => Math.pow(1 + rate / 100, t / 12);
  function number(name, x, min = -Infinity, max = Infinity) {
    if (!Number.isFinite(x) || x < min || x > max) throw new RangeError(name + ' must be finite in [' + min + ', ' + max + '].');
    return x;
  }
  const positive = (name, x) => number(name, x, Number.MIN_VALUE);
  function freeze(x) {
    if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); }
    return x;
  }
  const initial = freeze({
    realGdp: 141.31424422235813, potentialGdp: 141.31424422235813,
    consumption: 100.2129923920295, investment: 23.988160248085684,
    government: 19.95799698131127, exports: 9.576725051229309, imports: 12.42163045029764,
    cpi: 1, moneySupply: 64.721, nominalCredit: 38.6, centralBankRate: 9, lendingRate: 11.5,
    expectedInflation: 24.437137500597984, inflation: 23.39645435051796,
    realGdpGrowth: 9.544701652325372, realGdpGrowth12: 11.792673300141976,
    consumptionGrowth: 11.200000000000077, unemployment: 6.8, capacityGrowth: 6.545480162538541,
    exchangeRate: 14, reserves: 748, exportPrice: 0.09829186361883406, importPrice: 0.09829186361883406,
    exportsUsd: 78.44284605420857, exportCash: 67.89172322316355,
    desiredImportsUsd: 101.74543384535099,
    importCover: 5.816849208430511, remittances: 39.25,
    exportCapacityShare: 0.06776900024430885, nominalAgriculturalPrice: 1.03,
    debt: { L: 2280.2253174, S: 804.515, F: 67.448, A: 0 }
  });
  // Workbook rows 192–242: [compulsory, flexible], before equation 52 scaling.
  const importCoefficients = freeze({
    C: { final: [0.004059411216141547, 0.0021858368086916024], intermediate: [0.03159643932156663, 0.00789910983039166] },
    I: { final: [0.14687876930888716, 0.07908856808940076], intermediate: [0.04739465898234996, 0.01184866474558749] },
    G: { final: [0, 0], intermediate: [0.012638575728626656, 0.003159643932156663] },
    EX: { final: [0, 0], intermediate: [0.056873590778819955, 0.014218397694704982] }
  });
  const defaults = freeze({
    initialFx: 0, referenceUnemployment: 8, marginalPropensityToConsume: 0.74,
    initialInvestmentEfficiency: 1, initialCreditAdequacy: 0,
    initialAgriculturalProduction: 1, initialIndustrialProduction: 1,
    lendingAdjustment: 0.5, lendingSpread: 2.5, investmentRate: 19.1,
    nominalScale: 1.50098220161, moneyReference: 19.17536, fxLiquidity: 0.5,
    creditCapacityCoefficient: 0.09614, expectationSpeed: 0.27632,
    consumptionSpeed: 0.3838, consumptionInflation: 0.04302, moneyExpectation: 0.07238,
    governmentGrowth: 5, worldGrowth: 4.5, foreignPriceGrowth: 3,
    exportPriceGrowth: 3, importPriceGrowth: 3, oilPriceGrowth: 3,
    remitStart: 25, remitFloor: 8, remitTau: 36, oilIntensityGrowth: 0.5,
    fxTarget: 90, fxSpeed: 0.12, fxMaximum: 0.015, fxStressSpeed: 0.005, fxRule: 1,
    exportCapacityElasticity: 0.5, exportFxElasticity: 0.5, worldElasticity: 1,
    exportLag: 12, maxExportCapacityShare: 0.1355380004886177,
    importScale: 1.11534, finalElasticity: 0.5, intermediateElasticity: 0.3,
    essentialDependence: { C: 0.11, I: 0.175, G: 0.06, EX: 0.175 },
    flexibleDependence: { C: 0.5, I: 0.65, G: 0.3, EX: 0.75 },
    allocationWeights: { CZ: 0.65, CF: 0.25, K: 0.75, IZ: 1, IF: 0.65 },
    longLoan: 24.5, shortLoan: 25, longNeed: 0.08, shortNeed: 0.15,
    riskFx: 0.6, riskService: 1.5, riskArrears: 3, riskStock: 0.35,
    normalServiceRatio: 0.2, normalDebtRatio: 3, shortRoll: 0.95,
    shortRiskPower: 1, longRiskPower: 0.5, creditBaseFx: 1147.6, creditGrowth: 0.6,
    shortReserveTarget: 4, shortReserveFloor: 0.35,
    maturities: { L: 180, S: 12, F: 36 },
    debtRates: { L: 0.021475494633550474, S: 0.06, F: 0.03, A: 0.06 },
    reserveFloor: 257.1839059936105,
    importCoverTarget: 3, importForecastLimit: 0.06, importPassThrough: 1.16138,
    importPriceWeight: 0.08616609131586751, oilPrice0: 2.9, oilBill1971: 121.6,
    annualImports1971: 1170.9, epsilon: 1e-9, prehistoryMonths: 30,
    prehistoryInvestmentShare: 21, prehistoryCreditGrowth: 14.21469996449285,
    prehistoryImportGrowth: 27, prehistoryMoneyGrowth: 28.391755440496745,
    population0: 36.91415256489034, populationGrowth: 2.4,
    annualRealGdp1971: 135.578, annualCpi1971: 0.9167904117626081,
    sectorShares: { agri: 0.2732718323375538, industry: 0.23651828003590997, construction: 0.06031173575209733, services_tax: 0.4298981518744389 },
    sectorGrowth: { agri: 3.920808970715517, industry: 10.123133812464836, construction: 6.34954122790421, services_tax: 6.451799097265809 },
    importCoefficients, initial
  });
  function settingsFor(parameters = {}) {
    const p = { ...defaults, ...parameters };
    for (const key of ['maturities', 'debtRates', 'essentialDependence', 'flexibleDependence', 'allocationWeights', 'sectorShares', 'sectorGrowth']) p[key] = { ...defaults[key], ...parameters[key] };
    p.initial = { ...initial, ...parameters.initial, debt: { ...initial.debt, ...parameters.initial?.debt } };
    p.initial.debt = Object.fromEntries([...debtKinds, 'A'].map(kind => [kind, p.initial.debt[kind]]));
    positive('epsilon', p.epsilon);
    if (p.epsilon >= 1) throw new RangeError('epsilon must be below 1.');
    number('investmentRate', p.investmentRate, 0, 100);
    for (const key of ['lendingAdjustment', 'shortRoll', 'fxRule', 'expectationSpeed', 'consumptionSpeed', 'importPriceWeight', 'shortReserveFloor']) number(key, p[key], 0, 1);
    for (const key of ['importCoverTarget', 'remitTau', 'creditBaseFx', 'oilPrice0', 'annualImports1971', 'maxExportCapacityShare']) positive(key, p[key]);
    for (const key of ['reserveFloor', 'importForecastLimit', 'importPassThrough', 'exportCapacityElasticity', 'exportFxElasticity', 'worldElasticity', 'importScale', 'longLoan', 'shortLoan', 'longNeed', 'shortNeed', 'riskFx', 'riskService', 'riskArrears', 'riskStock', 'shortRiskPower', 'longRiskPower', 'creditGrowth', 'fxSpeed', 'fxMaximum', 'fxStressSpeed', 'oilBill1971', 'finalElasticity', 'intermediateElasticity']) number(key, p[key], 0);
    for (const key of ['governmentGrowth', 'worldGrowth', 'foreignPriceGrowth', 'exportPriceGrowth', 'importPriceGrowth', 'oilPriceGrowth', 'oilIntensityGrowth', 'populationGrowth', 'remitStart', 'remitFloor']) {
      if (number(key, p[key]) <= -100) throw new RangeError(key + ' must exceed -100%.');
    }
    if (!Number.isInteger(p.exportLag) || p.exportLag < 0 || p.exportLag > 24) throw new RangeError('exportLag must be an integer from 0 to 24.');
    for (const d of debtKinds) if (!Number.isInteger(p.maturities[d]) || p.maturities[d] <= 0) throw new RangeError('Invalid maturity: ' + d);
    for (const d of [...debtKinds, 'A']) if (number('debtRates.' + d, p.debtRates[d]) <= -1) throw new RangeError('Debt interest must exceed -1.');
    for (const j of spending) {
      for (const key of ['essentialDependence', 'flexibleDependence']) number(key + '.' + j, p[key][j], 0, 1 - Number.EPSILON);
      let forced = 0;
      for (const k of ['final', 'intermediate']) {
        const cell = p.importCoefficients[j]?.[k];
        if (!Array.isArray(cell) || cell.length !== 2) throw new RangeError('Missing import coefficients: ' + j + '/' + k);
        cell.forEach(x => number('import coefficient', x, 0)); forced += cell[0];
      }
      if (forced > 1 - p.epsilon) throw new RangeError('Compulsory imports exceed spending: ' + j);
    }
    groups.forEach(h => positive('allocationWeights.' + h, p.allocationWeights[h]));
    return p;
  }
  // 106,112,118–123,130–132. Workbook synthetic seed, not observed monthly data.
  function createInitialHistory(parameters = {}) {
    const p = settingsFor(parameters), b = p.initial, history = [];
    if (!Number.isInteger(p.prehistoryMonths) || p.prehistoryMonths < 24) throw new RangeError('At least 24 prehistory months are required.');
    for (let month = -p.prehistoryMonths; month < 0; month++) {
      const offset = month + 1, realGdp = b.realGdp * grow(b.realGdpGrowth12, offset);
      const potentialGdp = b.potentialGdp * grow(b.capacityGrowth, offset), cpi = b.cpi * grow(b.inflation, offset);
      const nominalCredit = b.nominalCredit * grow(p.prehistoryCreditGrowth, offset);
      const consumption = b.consumption * grow(b.consumptionGrowth, offset), government = b.government * grow(p.governmentGrowth, offset);
      const investment = offset === 0 ? b.investment : p.prehistoryInvestmentShare / 100 * realGdp;
      const exports = b.exports * grow(b.realGdpGrowth12, offset), imports = b.imports * grow(p.prehistoryImportGrowth, offset);
      const expectedInflation = b.expectedInflation;
      history.push({ month, t: month + 1, modelVersion: 5, synthetic: true,
        realGdp, potentialGdp, consumption, investment, government, exports, imports,
        desiredConsumption: consumption, desiredInvestment: investment, desiredGovernment: government, governmentBase: government,
        absorption: consumption + investment + government, desiredAbsorption: consumption + investment + government,
        desiredOutput: realGdp, counterfactualGdp: realGdp, realGdpGrowth: b.realGdpGrowth, realGdpGrowth12: b.realGdpGrowth12,
        counterfactualGrowth: b.realGdpGrowth, counterfactualGrowth12: b.realGdpGrowth12,
        capacityGrowth: b.capacityGrowth, consumptionGrowth: b.consumptionGrowth, savingsRate: p.investmentRate, investmentEfficiency: 1,
        cooperativization: 1, cooperativeBank: 1, peoplesSectorIntegration: 0, koykentInvestment: 0, cooperativeUnions: 0,
        highTechPolicy: 0, stateEnterpriseRestructuring: 0, exportCapacityAction: 0,
        cpi, inflation: b.inflation, expectedInflation,
        nextExpectedInflation: (1 - p.expectationSpeed) * expectedInflation + p.expectationSpeed * b.inflation,
        centralBankRate: b.centralBankRate, lendingRate: b.lendingRate,
        realLendingRate: 100 * ((1 + b.lendingRate / 100) / (1 + expectedInflation / 100) - 1),
        unemployment: b.unemployment, counterfactualUnemployment: b.unemployment,
        moneySupply: b.moneySupply * grow(p.prehistoryMoneyGrowth, offset), privateMoneyGrowth: p.moneyReference,
        nominalCredit, realCredit: nominalCredit * b.cpi / cpi,
        creditAdequacy: 100 * Math.log((nominalCredit * b.cpi / cpi / potentialGdp) / (b.nominalCredit / b.potentialGdp)),
        initialRealCreditToPotential: b.nominalCredit / b.potentialGdp,
        exchangeRate: b.exchangeRate, realExchangeRate: 100, foreignPrice: 1, fx: 0, fxStress: 0,
        unmetDemand: 0, smoothedUnmetDemand: 0, exportCapacityShare: b.exportCapacityShare, exportPrice: b.exportPrice,
        exportsUsd: b.exportsUsd * grow(b.realGdpGrowth12, offset),
        exportCash: offset === 0 ? b.exportCash : p.creditBaseFx / 12 - b.remittances,
        baseRemittances: b.remittances, remittances: b.remittances,
        desiredImportsUsd: b.desiredImportsUsd * grow(p.prehistoryImportGrowth, offset),
        importsUsd: b.desiredImportsUsd * grow(p.prehistoryImportGrowth, offset), importCover: b.importCover, reserves: b.reserves,
        debt: { ...b.debt }, totalDebt: sum(Object.values(b.debt)), structuralServiceRatio: p.normalServiceRatio,
        serviceRatio: p.normalServiceRatio,
        oilPrice: p.oilPrice0, oilNormal: p.oilPrice0, oilPaid: p.oilBill1971 / 12, importPriceIndex: 100,
        moneyDemandLog: -0.09353 * Math.log1p(expectedInflation / 100), shortage: 0,
        agriculturalProduction: 1, industrialProduction: 1,
        nominalAgriculturalPrice: b.nominalAgriculturalPrice * cpi / b.cpi, realAgriculturalPrice: b.nominalAgriculturalPrice,
        nominalGdp: p.nominalScale * cpi * realGdp });
    }
    return history;
  }

  const pregameHistory = freeze(createInitialHistory());
  const settings = freeze({
    ...defaults,
    savingsRate: defaults.investmentRate,
    annualMoneySupplyGrowth: defaults.prehistoryMoneyGrowth,
    initialNominalCredit: initial.nominalCredit,
    centralBankRate: initial.centralBankRate,
    initialRealGdp: initial.realGdp,
    initialNominalGdp: defaults.nominalScale * initial.cpi * initial.realGdp,
    initialCpi: initial.cpi,
    initialMoneySupply: initial.moneySupply,
    initialConsumptionShare: initial.consumption / initial.realGdp,
    initialGrowth: initial.realGdpGrowth,
    initialInflation: initial.inflation,
    initialUnemployment: initial.unemployment,
    // Existing card-unit conversions belong to the game adapter.
    agriculturalInvestmentPerModifier: 0.01 / 0.035,
    industrialRestructuringPerModifier: 0.01 / 0.025,
    agriculturalDemandPerConsumptionPoint: 0.1,
    fxPolicyDriftMultiplier: 1.5
  });
  const baseline = Object.freeze({ initial, defaults, importCoefficients, settings,
    pregameHistory, settingsFor, createInitialHistory,
    initialLendingRate: initial.lendingRate });
  if (typeof module !== 'undefined' && module.exports) module.exports = baseline;
  else root.AnatolianEconomyBaseline = baseline;
})(typeof globalThis !== 'undefined' ? globalThis : window);
