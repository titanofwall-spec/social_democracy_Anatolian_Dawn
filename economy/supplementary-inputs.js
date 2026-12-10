/* CHP_Ek_Ekonomik_Girdiler.xlsx. Supplementary inputs and conditional calculations.
 * This module does not advance the game, create transactions, alter calibration,
 * or replace the 218-equation engine. Monetary periods remain explicit.
 */
(function (root) {
  'use strict';
  const data = typeof module !== 'undefined' && module.exports
    ? require('./data/supplementary-inputs.json') : root.AnatolianSupplementaryInputData;
  if (!data) throw new Error('Supplementary economic input data is required.');
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const clone = value => JSON.parse(JSON.stringify(value));
  function amount(name, value) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(name + ' must be a non-negative finite amount.');
    return value;
  }
  function ratio(name, value) {
    amount(name, value);
    if (value > 1) throw new RangeError(name + ' must not exceed 1.');
    return value;
  }
  class MissingEconomicInput extends Error {
    constructor(key, source) {
      super('Required economic input is unresolved: ' + key + (source ? ' (' + source + ')' : ''));
      this.name = 'MissingEconomicInput'; this.key = key; this.source = source;
    }
  }
  function parameter(key, actual = {}) {
    const entry = data.parameters[key];
    if (!entry) throw new RangeError('Unknown supplementary parameter: ' + key);
    // An actual observed zero is valid; a source null is not an implicit zero.
    if (own(actual, key)) return amount(key, actual[key]);
    if (entry.value === null) throw new MissingEconomicInput(key, entry.cell);
    return amount(key, entry.value);
  }
  function requirements(action) {
    const audit = data.actionAudit[String(action)];
    if (!audit) throw new RangeError('Unknown action number: ' + action);
    return { ...clone(audit), inputs: audit.parameters.map(key => ({ key, ...clone(data.parameters[key]) })) };
  }
  function nominalBillionTl(amountMillion1972Tl, currentPriceIndex, priceIndex1972) {
    amount('1972-TL amount', amountMillion1972Tl);
    if (!(currentPriceIndex > 0) || !(priceIndex1972 > 0) ||
        !Number.isFinite(currentPriceIndex) || !Number.isFinite(priceIndex1972)) {
      throw new RangeError('Both price indices must be finite and positive.');
    }
    // Equation 179. This converts units/prices, not annual flows into monthly flows.
    return amountMillion1972Tl * currentPriceIndex / priceIndex1972 / 1000;
  }
  function irrigationServiceArea(completedInvestmentMillion1972Tl, actual = {}) {
    const unitCost = parameter('irrigation_cost_tl72_per_ha', actual);
    if (!(unitCost > 0)) throw new RangeError('Irrigation unit cost must be positive.');
    return amount('completed irrigation investment', completedInvestmentMillion1972Tl) * 1e6 / unitCost;
  }
  function amnestyFoodSavings(prisonerDaysAvoided, actual = {}) {
    return amount('avoided prisoner-days', prisonerDaysAvoided) * parameter('prison_food_cost_1972', actual) / 1e6;
  }
  function procurementGuarantee({ deliveredMarketValueMillion1972Tl, publicDemandMillion1972Tl,
    realisedUnsoldLossMillion1972Tl, actual = {} }) {
    const annualCap = parameter('guarantee_purchase_ref_72', actual);
    const premium = ratio('guarantee premium', parameter('guarantee_price_premium', actual));
    const delivered = Math.min(annualCap,
      amount('delivered market value', deliveredMarketValueMillion1972Tl),
      amount('existing public demand', publicDemandMillion1972Tl));
    const loss = amount('realised unsold-goods loss', realisedUnsoldLossMillion1972Tl);
    return {
      unit: 'million_TL_1972/year', coveredMarketValue: delivered,
      additionalExpenditure: delivered * premium + loss,
      contractYears: parameter('guarantee_contract_years', actual),
      basis: 'supplementary workbook proposal; actual delivery and public demand required',
    };
  }
  function jointVenture({ domesticPaidMillion1972Tl, foreignPaidMillion1972Tl,
    publicPaidMillion1972Tl, actual = {} }) {
    const reference = parameter('joint_venture_equity_ref_72', actual);
    const publicShare = ratio('joint venture public share', parameter('joint_venture_public_share', actual));
    const foreignShare = ratio('joint venture foreign share', parameter('joint_venture_foreign_share', actual));
    if (publicShare + foreignShare > 1) throw new RangeError('Ownership shares exceed total equity.');
    const publicPaid = amount('public paid-in capital', publicPaidMillion1972Tl);
    const foreignPaid = amount('foreign paid-in capital', foreignPaidMillion1972Tl);
    const domesticPaid = amount('domestic paid-in capital', domesticPaidMillion1972Tl);
    const publicCap = reference * publicShare, foreignCap = reference * foreignShare;
    if (publicPaid > publicCap || foreignPaid > foreignCap || domesticPaid > reference - publicCap - foreignCap) {
      throw new RangeError('Paid-in capital exceeds the specified project/share envelope.');
    }
    return {
      unit: 'million_TL_1972', publicEquityAcquisition: publicPaid,
      paidInEquity: domesticPaid + foreignPaid + publicPaid,
      foreignCapitalReceipt: foreignPaid,
      // Equity ownership transfer alone is neither consumption nor production.
      ordinaryExpenditure: 0, automaticRealInvestment: 0,
      basis: 'proposed project envelope; only actual paid-in amounts recognised',
    };
  }
  function bankCapitalGap(requiredEquityMillion1972Tl, existingEquityMillion1972Tl) {
    return Math.max(0, amount('required bank equity', requiredEquityMillion1972Tl) -
      amount('existing bank equity', existingEquityMillion1972Tl));
  }
  function hospitalProcedureCost({ additionalProcedures, equipmentMillion1972Tl, actual = {} }) {
    return {
      unit: 'million_TL_1972',
      serviceExpenditure: amount('additional procedures', additionalProcedures) *
        parameter('abortion_incremental_cost_per_procedure', actual) / 1e6,
      equipmentExpenditure: amount('additional equipment', equipmentMillion1972Tl),
    };
  }
  function unemploymentInsurance({ eligibleBeneficiaries, benefitMonths, monthlyGrossWage1972Tl,
    coveredMonthlyPayroll1972Tl, treasuryCoversDeficit, actual = {} }) {
    const people = amount('eligible beneficiaries in this cohort', eligibleBeneficiaries);
    const duration = amount('eligible benefit months', benefitMonths);
    if (!Number.isInteger(people) || people > parameter('unemployment_beneficiaries_cap', actual)) {
      throw new RangeError('Beneficiary cohort exceeds the source tranche or contains fractional people.');
    }
    if (duration > parameter('unemployment_max_months', actual)) throw new RangeError('Benefit period exceeds six months.');
    if (typeof treasuryCoversDeficit !== 'boolean') throw new MissingEconomicInput('treasuryCoversDeficit');
    const wage = amount('current monthly gross wage in 1972 TL', monthlyGrossWage1972Tl);
    const payroll = amount('covered monthly employee payroll in 1972 TL', coveredMonthlyPayroll1972Tl);
    const benefits = people * duration * wage * ratio('replacement rate', parameter('unemployment_replacement', actual)) / 1e6;
    // Contributions apply to the covered employee payroll, not the benefit recipients.
    const employeeContributions = duration * payroll * ratio('employee contribution', parameter('unemployment_contribution_employee', actual)) / 1e6;
    const employerContributions = duration * payroll * ratio('employer contribution', parameter('unemployment_contribution_employer', actual)) / 1e6;
    const contributions = employeeContributions + employerContributions;
    const deficit = Math.max(0, benefits - contributions);
    return {
      unit: 'million_TL_1972/eligible_period', benefits, employeeContributions,
      employerContributions, fundBalance: contributions - benefits,
      treasurySubsidy: treasuryCoversDeficit ? deficit : 0,
      unfundedDeficit: treasuryCoversDeficit ? 0 : deficit,
    };
  }
  function declaredTaxReference1973() {
    const totals = data.declaredIncome1973.totals;
    const upperExtraTax = totals.upperExcessThousandTl / 1000 * parameter('upper_bracket_rate_increment');
    const firstBracketReduction = totals.firstBracketThousandTl / 1000 * parameter('lower_bracket_rate_cut');
    return {
      year: 1973, unit: 'million_nominal_TL_1973/year',
      scope: data.declaredIncome1973.scope,
      upperExtraTax, firstBracketReduction, combinedIncrement: upperExtraTax - firstBracketReduction,
      groupedTaxpayers: totals.taxpayers,
      printedSourceTaxpayers: data.declaredIncome1973.printedSourceTaxpayers,
      discrepancy: data.declaredIncome1973.taxpayerDiscrepancy,
      usableAs1972OpeningState: false,
    };
  }
  // Creator-approved proxy, restricted to declared returns. No wage withholding
  // distribution is inferred. Group means use the supplied income/count totals.
  function declaredTaxChange({incomeScale=1,thresholdScale=1,upperRate=0,lowerCut=0,existingEffectiveIncrement=0}) {
    if(!(incomeScale>0&&thresholdScale>0))throw new RangeError('Tax index scales must be positive');
    const tariff=data.tariff1963;
    const tax=(income,scale)=>{
      const final=tariff.at(-1);
      if(final.kind==='effective'&&income>=final.lowerTl*scale)return income*final.rate;
      return tariff.filter(b=>b.kind==='marginal').reduce((s,b)=>s+Math.max(0,Math.min(income,b.upperTl*scale)-b.lowerTl*scale)*b.rate,0);
    };
    let baseline=0,indexed=0,upper=0,lower=0,total=0;
    for(const g of data.declaredIncome1973.rows){
      const income=g.incomeThousandTl*1000*incomeScale,count=g.taxpayers,mean=count?income/count:0;
      baseline+=count*tax(mean,1);indexed+=count*tax(mean,thresholdScale);total+=income;
      upper+=Math.max(0,income-count*parameter('tax_top_threshold_1972')*thresholdScale);
      lower+=Math.min(income,count*parameter('tax_lower_threshold_1972')*thresholdScale);
    }
    // 61/65/70 operate on the same declared base: the larger enacted upper
    // policy is applied once, with the existing effective component netted out.
    const existing=existingEffectiveIncrement*total,upperChange=Math.max(upperRate*upper,existing)-existing;
    return {annualNominalMillionTl:(indexed-baseline+upperChange-lowerCut*lower)/1e6,
      upperExcessMillionTl:upper/1e6,firstBracketMillionTl:lower/1e6,scope:data.declaredIncome1973.scope};
  }
  function declaredTaxScaling(){return clone(data.declaredIncome1973.scaling);}
  const api = { parameter, requirements, nominalBillionTl, irrigationServiceArea,
    amnestyFoodSavings, procurementGuarantee, jointVenture, bankCapitalGap,
    hospitalProcedureCost, unemploymentInsurance, declaredTaxReference1973,declaredTaxChange,declaredTaxScaling, MissingEconomicInput };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AnatolianSupplementaryInputs = api;
})(globalThis);
