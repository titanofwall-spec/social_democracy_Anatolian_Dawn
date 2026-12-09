/* Economy initial values and calibration from SONNN_Son.xlsx, sheet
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
    realGdpGrowth: 8.582620648674343, realGdpGrowth12: 10.0410859893028,
    consumptionGrowth: -0.42506298325966085, unemployment: 6.8, capacityGrowth: 6.545480162538541,
    exchangeRate: 14, reserves: 748, exportPrice: 0.09829186361883406, importPrice: 0.09829186361883406,
    exportsUsd: 78.44284605420857, exportCash: 67.89172322316355,
    desiredImportsUsd: 101.74543384535099,
    importCover: 5.816849208430511, remittances: 46.771,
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
  // SONNN_Son rows 749–788: nominal billion TL, monthly budget flows.
  const fiscalSources = freeze({directTax1971:12.09, indirectTax1971:19.33,
    importTax1971:6.942, customs1971:1.989, resources1971:40.816,
    financingBonds1971:1.185, expenditure1971:47.345});
  const fiscalNominalGdp = 1.4980977345660083 * initial.cpi * initial.realGdp;
  const fiscalDefaults = freeze({
    nominalGdp0:fiscalNominalGdp,
    directTaxRate:0.07014384724573418,
    indirectTaxRate:0.06809681770261798,
    importTaxRate:0.3996125085461129,
    taxCollection:1, taxProgressivity:0,
    otherRevenueRate:(fiscalSources.resources1971-fiscalSources.financingBonds1971-fiscalSources.directTax1971-fiscalSources.indirectTax1971)/fiscalNominalGdp,
    customsShare:fiscalSources.customs1971/fiscalSources.importTax1971,
    directTaxLag:3, indirectTaxLag:1, directTaxElasticity:0.7277832,
    indirectTaxElasticity:0.502738147434147, monetizedShare:0.75,
    initialExpenditure:4.385482051346231,
    initialRevenue:3.774914867978494
  });
  const defaults = freeze({
    initialFx: 0, referenceUnemployment: 8, marginalPropensityToConsume: 0.74,
    initialInvestmentEfficiency: 1, initialCreditAdequacy: 0,
    initialAgriculturalProduction: 1, initialIndustrialProduction: 1,
    lendingAdjustment: 0.5, lendingSpread: 2.5, investmentRate: 19.1,
    nominalScale: 1.4980977345660083, moneyReference: 19.17536, fxLiquidity: 0.5,
    creditCapacityCoefficient: 0.11825914001795498, expectationSpeed: 0.27632,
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
    annualImports1971: 1170.9, epsilon: 1e-9, prehistoryMonths: 84,
    prehistoryInvestmentShare: 21, prehistoryCreditGrowth: 14.21469996449285,
    prehistoryImportGrowth: 27, prehistoryMoneyGrowth: 28.391755440496745,
    population0: 36.91415256489034, populationGrowth: 2.4,
    annualRealGdp1971: 135.578, annualCpi1971: 0.9167904117626081,
    sectorShares: { agri: 0.2732718323375538, industry: 0.23651828003590997, construction: 0.06031173575209733, services_tax: 0.4298981518744389 },
    sectorGrowth: { agri: 3.920808970715517, industry: 10.123133812464836, construction: 6.34954122790421, services_tax: 6.451799097265809 },
    importCoefficients, initial, fiscal:fiscalDefaults
  });
  function settingsFor(parameters = {}) {
    const p = { ...defaults, ...parameters };
    for (const key of ['fiscal', 'maturities', 'debtRates', 'essentialDependence', 'flexibleDependence', 'allocationWeights', 'sectorShares', 'sectorGrowth']) p[key] = { ...defaults[key], ...parameters[key] };
    p.initial = { ...initial, ...parameters.initial, debt: { ...initial.debt, ...parameters.initial?.debt } };
    p.initial.debt = Object.fromEntries([...debtKinds, 'A'].map(kind => [kind, p.initial.debt[kind]]));
    for (const key of ['nominalGdp0','initialExpenditure']) positive('fiscal.'+key,p.fiscal[key]);
    for (const key of ['directTaxRate','indirectTaxRate','importTaxRate','taxCollection','otherRevenueRate','directTaxElasticity','indirectTaxElasticity']) number('fiscal.'+key,p.fiscal[key],0);
    number('fiscal.monetizedShare',p.fiscal.monetizedShare,0,1);
    number('fiscal.taxProgressivity',p.fiscal.taxProgressivity,-1,1);
    for (const key of ['directTaxLag','indirectTaxLag']) if(!Number.isInteger(p.fiscal[key])||p.fiscal[key]<1||p.fiscal[key]>24)throw new RangeError('Invalid fiscal lag: '+key);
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
        fiscalBaseExpenditure:p.fiscal.initialExpenditure,
        fiscalExpenditure:p.fiscal.initialExpenditure, fiscalRevenue:p.fiscal.initialRevenue,
        fiscalBalance:p.fiscal.initialRevenue-p.fiscal.initialExpenditure,
        directTaxRate:p.fiscal.directTaxRate, indirectTaxRate:p.fiscal.indirectTaxRate,
        importTaxRate:p.fiscal.importTaxRate, taxCollection:p.fiscal.taxCollection,
        taxProgressivity:p.fiscal.taxProgressivity,
        nominalGdp: p.nominalScale * cpi * realGdp });
      if(offset===0)Object.assign(history.at(-1),{directTax:1.1797660786020023,indirectTax:1.1949125037776902,importTax:0.6082257456796363,moneyDemandLog:-0.02044850904954,officialInflation:23.396454350517935,effectiveInflation:23.396454350517935,potentialInflation:23.396454350517935 });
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
  // Outside-world inputs: Surekli_Dis_Ekonomik_Girdiler_1972_1981_Guncel.xlsx.
  // 1974–1981 retains the workbook's 1973 references. TR is the exact monthly
  // series, replacing the former remittance growth approximation. References
  // belonging to the removed debt category are deliberately inactive.
  const externalReferences=freeze([
  {
    "other_external": 9.833333333333334,
    "longRef": 23.204319229943493,
    "shortNewRef": 48.65910515833534,
    "rollST": 0.95,
    "longNeed": 0.08,
    "shortNeed": 0.15,
    "creditBaseFX": 1147.6,
    "creditGrowth": 0.6,
    "longRisk": 0.5,
    "shortRisk": 1,
    "shortReserveTarget": 4,
    "shortReserveFloor": 0.35,
    "rateLong": 0.021475494633550474,
    "rateShort": 0.06,
    "rateIMF": 0.03,
    "rateArrear": 0.06,
    "rateScale": 0.5237293713366773,
    "riskFX": 0.6,
    "riskDS": 1.5,
    "riskStock": 0.35,
    "riskArrears": 3,
    "dsNormal": 0.2,
    "stockNormal": 3,
    "longMonths": 180,
    "shortMonths": 12,
    "imfMonths": 36,
    "worldGrowth": 4.5,
    "priceX": 3,
    "priceM": 3,
    "priceOil": 3,
    "foreignPrice": 3,
    "oilIntensity": 0.5,
    "epsEX": 0.5,
    "alphaEX": 0.5,
    "etaWorld": 1,
    "importScale": 1.1028823790985671
  },
  {
    "other_external": 25.333333333333332,
    "longRef": 33.39467031415907,
    "shortNewRef": 25,
    "rollST": 0.7166118830584446,
    "longNeed": 0.08,
    "shortNeed": 0.15,
    "creditBaseFX": 1147.6,
    "creditGrowth": 0.6,
    "longRisk": 0.5,
    "shortRisk": 1,
    "shortReserveTarget": 4,
    "shortReserveFloor": 0.35,
    "rateLong": 0.021475494633550474,
    "rateShort": 0.06,
    "rateIMF": 0.03,
    "rateArrear": 0.06,
    "rateScale": 0.4720120470536324,
    "riskFX": 0.6,
    "riskDS": 1.5,
    "riskStock": 0.35,
    "riskArrears": 3,
    "dsNormal": 0.2,
    "stockNormal": 3,
    "longMonths": 180,
    "shortMonths": 12,
    "imfMonths": 36,
    "worldGrowth": 4.5,
    "priceX": 3,
    "priceM": 3,
    "priceOil": 3,
    "foreignPrice": 3,
    "oilIntensity": 0.5,
    "epsEX": 0.5,
    "alphaEX": 0.5,
    "etaWorld": 1,
    "importScale": 1.1028823790985671
  }
]);
  const monthlyRemittances=freeze([
    39.88293778602573, 40.52112047226416, 41.1645480587153, 41.81322054537914, 42.46713793225568, 43.12630021934493, 43.790707406646874, 44.46035949416152, 45.13525648188888, 45.81539836982894, 46.5007851579817, 47.19141684634717,
    47.88729343492534, 48.588414923716215, 49.29478131271979, 50.00639260193607, 50.72324879136505, 51.44534988100674, 52.172695870861126, 52.90528676092822, 53.643122551208016, 54.38620324170052, 55.13452883240572, 55.88809932332363,
    56.64691471445424, 57.41097500579755, 58.18028019735357, 58.95483028912229, 59.73462528110371, 60.51966517329784, 61.30994996570467, 62.10547965832421, 62.90625425115644, 63.71227374420138, 64.52353813745903, 65.34004743092937,
    66.16180162461242, 66.98880071850817, 67.82104471261664, 68.6585336069378, 69.50126740147167, 70.34924609621822, 71.2024696911775, 72.06093818634947, 72.92465158173415, 73.79360987733153, 74.66781307314162, 75.54726116916441,
    76.4319541653999, 77.32189206184809, 78.217074858509, 79.1175025553826, 80.0231751524689, 80.9340926497679, 81.85025504727962, 82.77166234500403, 83.69831454294115, 84.63021164109098, 85.5673536394535, 86.50974053802874,
    87.45737233681666, 88.4102490358173, 89.36837063503064, 90.33173713445669, 91.30034853409543, 92.27420483394687, 93.25330603401103, 94.23765213428788, 95.22724313477744, 96.22207903547971, 97.22215983639467, 98.22748553752234,
    99.23805613886272, 100.2538716404158, 101.27493204218158, 102.30123734416006, 103.33278754635124, 104.36958264875513, 105.41162265137172, 106.45890755420102, 107.51143735724303, 108.56921206049772, 109.63223166396513, 110.70049616764524,
    111.77400557153805, 112.85275987564357, 113.93675907996179, 115.02600318449271, 116.12049218923634, 117.22022609419267, 118.32520489936171, 119.43542860474345, 120.5508972103379, 121.67161071614503, 122.79756912216487, 123.92877242839742,
    125.06522063484269, 126.20691374150064, 127.3538517483713, 128.50603465545467, 129.66346246275074, 130.8261351702595, 131.99405277798098, 133.16721528591515, 134.34562269406203, 135.52927500242163, 136.7181722109939, 137.91231431977891,
    139.1117013287766, 140.316333237987, 141.5262100474101, 142.7413317570459, 143.9616983668944, 145.18730987695562, 146.41816628722955, 147.65426759771617, 148.89561380841548, 150.1422049193275, 151.39404093045223, 152.65112184178966
  ]);
  const externalParameterFields=freeze({
    longRef:'longLoan',shortNewRef:'shortLoan',rollST:'shortRoll',
    longNeed:'longNeed',shortNeed:'shortNeed',creditBaseFX:'creditBaseFx',creditGrowth:'creditGrowth',
    longRisk:'longRiskPower',shortRisk:'shortRiskPower',shortReserveTarget:'shortReserveTarget',shortReserveFloor:'shortReserveFloor',
    riskFX:'riskFx',riskDS:'riskService',riskStock:'riskStock',riskArrears:'riskArrears',dsNormal:'normalServiceRatio',stockNormal:'normalDebtRatio',
    worldGrowth:'worldGrowth',priceX:'exportPriceGrowth',priceM:'importPriceGrowth',priceOil:'oilPriceGrowth',foreignPrice:'foreignPriceGrowth',
    oilIntensity:'oilIntensityGrowth',epsEX:'exportFxElasticity',alphaEX:'exportCapacityElasticity',etaWorld:'worldElasticity',importScale:'importScale'
  });
  // Dis_Soklar_Tek_Sefer_1972_1980.xlsx, Soklar!A2:F9.
  // State multipliers are applied once to the reference path, never compounded monthly.
  const externalShocks=freeze([
    {
        "month": 0,
        "date": "1972-01",
        "id": "agriculture-1972",
        "name": "Agricultural shock",
        "description": "Agricultural output is hit by a one-time supply shock.",
        "kind": "agriculture",
        "variable": "agshock",
        "operation": "add_once",
        "value": -2.4000000000000004
    },
    {
        "month": 0,
        "date": "1972-01",
        "id": "food-materials",
        "name": "Food & raw materials crisis",
        "description": "Higher non-oil import prices raise the cost of food and raw materials.",
        "kind": "trade",
        "variable": "nonoil",
        "operation": "multiply_state",
        "value": 1.27484211518522
    },
    {
        "month": 12,
        "date": "1973-01",
        "id": "agriculture-1973",
        "name": "Agricultural crisis",
        "description": "A severe one-time supply shock reduces agricultural output.",
        "kind": "agriculture",
        "variable": "agshock",
        "operation": "add_once",
        "value": -128.39999999999998
    },
    {
        "month": 14,
        "date": "1973-03",
        "id": "bretton-woods",
        "name": "Bretton Woods upheaval",
        "description": "The international monetary upheaval changes export and foreign prices.",
        "kind": "currency",
        "variable": "pex",
        "operation": "multiply_state",
        "value": 1.2847953620744328
    },
    {
        "month": 14,
        "date": "1973-03",
        "id": "bretton-woods",
        "name": "Bretton Woods upheaval",
        "description": "The international monetary upheaval changes export and foreign prices.",
        "kind": "currency",
        "variable": "extp",
        "operation": "multiply_state",
        "value": 1.055707418229805
    },
    {
        "month": 21,
        "date": "1973-10",
        "id": "oil-1973",
        "name": "First oil crisis",
        "description": "Higher oil prices increase import costs and pressure foreign currency reserves.",
        "kind": "oil",
        "variable": "oilprice",
        "operation": "multiply_state",
        "value": 3.6921232463558504
    },
    {
        "month": 24,
        "date": "1974-01",
        "id": "world-recession",
        "name": "World recession",
        "description": "Weaker world demand restricts Turkish export demand.",
        "kind": "trade",
        "variable": "worldIndex",
        "operation": "multiply_state",
        "value": 0.9415169066642257
    },
    {
        "month": 93,
        "date": "1979-10",
        "id": "volcker",
        "name": "Volcker shock",
        "description": "Higher foreign borrowing rates increase external debt interest.",
        "kind": "rates",
        "variable": "rateScale",
        "operation": "multiply_state",
        "value": 1.2142898804316127
    }
]);
  function externalShocksFor(month){
    const state={agshock:0,nonoil:1,pex:1,extp:1,oilprice:1,worldIndex:1,rateScale:1};
    for(const shock of externalShocks){
      if(shock.operation==='multiply_state'&&month>=shock.month)state[shock.variable]*=shock.value;
      else if(shock.operation==='add_once'&&month===shock.month)state[shock.variable]+=shock.value;
    }
    return state;
  }
  function externalCrisesFor(month){
    const active=new Map();
    for(const shock of externalShocks)if(shock.operation==='multiply_state'?month>=shock.month:month===shock.month)active.set(shock.id,shock);
    return [...active.values()];
  }
  function externalInputsFor(month){
    if(!Number.isInteger(month)||month<0||month>=monthlyRemittances.length)throw new RangeError('External inputs require a month in 1972–1981.');
    const reference=externalReferences[month<12?0:1],shocks=externalShocksFor(month);
    const parameters=Object.fromEntries(Object.entries(externalParameterFields).map(([column,key])=>[key,reference[column]]));
    parameters.maturities={L:reference.longMonths,S:reference.shortMonths,F:reference.imfMonths};
    // Scale annual rate references once, before conversion into monthly interest.
    parameters.debtRates={L:reference.rateLong*reference.rateScale*shocks.rateScale,S:reference.rateShort*reference.rateScale*shocks.rateScale,
      F:reference.rateIMF*reference.rateScale*shocks.rateScale,A:reference.rateArrear*reference.rateScale*shocks.rateScale};
    return {parameters,shocks,inputs:{otherExternalFlow:reference.other_external,remittanceFlow:monthlyRemittances[month]}};
  }
  const baseline = Object.freeze({ initial, defaults, fiscalSources, importCoefficients, settings,
    pregameHistory, settingsFor, createInitialHistory, externalInputsFor, externalShocks, externalShocksFor, externalCrisesFor,
    initialLendingRate: initial.lendingRate });
  if (typeof module !== 'undefined' && module.exports) module.exports = baseline;
  else root.AnatolianEconomyBaseline = baseline;
})(typeof globalThis !== 'undefined' ? globalThis : window);
