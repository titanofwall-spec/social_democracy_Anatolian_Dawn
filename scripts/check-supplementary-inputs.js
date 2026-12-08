'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const input = require('../economy/supplementary-inputs.js');
const source = require('../economy/data/ministry-action-source.json');
const supplement = require('../economy/data/supplementary-inputs.json');
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('all 175 actions retain their source rules and supplementary requirements', () => {
  assert.equal(source.actions.length, 175);
  assert.equal(Object.keys(supplement.parameters).length, 58);
  assert.equal(Object.keys(supplement.actionAudit).length, 175);
  for (const action of source.actions) {
    assert.ok(action.effects.rule);
    const requirements = input.requirements(action.number);
    assert.ok(requirements.requiredStateOrContract);
    assert.ok(requirements.inputs.every(item => supplement.parameters[item.key]));
  }
  assert.equal(source.actions.find(action => action.number === 34).timing.structural.lagMonths, 1);
  assert.equal(source.actions.find(action => action.number === 34).timing.structural.rampMonths, 6);
  assert.deepEqual(source.planMultipliers, { ISI: 1, DLI: 1, EOI: 1 });
  assert.deepEqual(source.tradeCalibration, { tariffPass: 0.8, technologyDiffusion: 0.24 });
});

test('unknown hospital costs remain unresolved; an observed zero is accepted', () => {
  assert.throws(() => input.hospitalProcedureCost({ additionalProcedures: 10000, equipmentMillion1972Tl: 2 }),
    error => error instanceof input.MissingEconomicInput && error.key === 'abortion_incremental_cost_per_procedure');
  const observed = input.hospitalProcedureCost({
    additionalProcedures: 10000, equipmentMillion1972Tl: 2,
    actual: { abortion_incremental_cost_per_procedure: 0 },
  });
  assert.deepEqual(observed, { unit: 'million_TL_1972', serviceExpenditure: 0, equipmentExpenditure: 2 });
  assert.equal(supplement.parameters.abortion_incremental_cost_per_procedure.value, null);
});

test('procurement support is limited by actual deliveries and existing public demand', () => {
  const full = input.procurementGuarantee({ deliveredMarketValueMillion1972Tl: 100,
    publicDemandMillion1972Tl: 100, realisedUnsoldLossMillion1972Tl: 0 });
  near(full.additionalExpenditure, 5);
  const limited = input.procurementGuarantee({ deliveredMarketValueMillion1972Tl: 100,
    publicDemandMillion1972Tl: 40, realisedUnsoldLossMillion1972Tl: 0 });
  near(limited.additionalExpenditure, 2);
  const undelivered = input.procurementGuarantee({ deliveredMarketValueMillion1972Tl: 0,
    publicDemandMillion1972Tl: 100, realisedUnsoldLossMillion1972Tl: 0 });
  near(undelivered.additionalExpenditure, 0);
  assert.throws(() => input.procurementGuarantee({ publicDemandMillion1972Tl: 100,
    realisedUnsoldLossMillion1972Tl: 0 }), RangeError);
});

test('equity payments do not create extra budget consumption or automatic real investment', () => {
  const financing = input.jointVenture({ domesticPaidMillion1972Tl: 60,
    foreignPaidMillion1972Tl: 20, publicPaidMillion1972Tl: 20 });
  near(financing.paidInEquity, 100);
  near(financing.publicEquityAcquisition, 20);
  assert.equal(financing.ordinaryExpenditure, 0);
  assert.equal(financing.automaticRealInvestment, 0);
  near(input.bankCapitalGap(17, 12), 5);
  near(input.bankCapitalGap(12, 17), 0);
  assert.throws(() => input.bankCapitalGap(undefined, 12), RangeError);
});

test('unemployment benefits and contributions use different populations', () => {
  const policy = { eligibleBeneficiaries: 10000, benefitMonths: 6,
    monthlyGrossWage1972Tl: 1316.4, coveredMonthlyPayroll1972Tl: 131640000,
    treasuryCoversDeficit: false };
  const fund = input.unemploymentInsurance(policy);
  near(fund.benefits, 31.5936);
  near(fund.employeeContributions, 7.8984);
  near(fund.employerContributions, 15.7968);
  near(fund.unfundedDeficit, 7.8984);
  assert.equal(fund.treasurySubsidy, 0);
  near(input.unemploymentInsurance({ ...policy, treasuryCoversDeficit: true }).treasurySubsidy, 7.8984);
  assert.throws(() => input.unemploymentInsurance({ ...policy, eligibleBeneficiaries: 10001 }), RangeError);
  assert.throws(() => input.unemploymentInsurance({ ...policy, benefitMonths: 7 }), RangeError);
});

test('tax reference remains a 1973 declared-income segment and preserves its source discrepancy', () => {
  const tax = input.declaredTaxReference1973();
  near(tax.upperExtraTax, 38.4229);
  near(tax.firstBracketReduction, 36.5881125);
  near(tax.combinedIncrement, 1.8347875);
  assert.equal(tax.groupedTaxpayers, 614310);
  assert.equal(tax.printedSourceTaxpayers, 615311);
  assert.equal(tax.discrepancy, 1001);
  assert.equal(tax.usableAs1972OpeningState, false);
  assert.equal(supplement.tariff1963.at(-1).kind, 'effective');
  assert.equal(supplement.parameters.tax_wage_withholding_distribution.value, null);
});

test('1972 cost conversion preserves the flow period and distinct physical coverage', () => {
  near(input.nominalBillionTl(100, 2, 1), 0.2);
  assert.throws(() => input.nominalBillionTl(100, 2, 0), RangeError);
  near(input.irrigationServiceArea(100), 100000000 / 11000);
  near(input.irrigationServiceArea(0), 0);
  near(input.amnestyFoodSavings(10000 * 365), 7.1175);
});
