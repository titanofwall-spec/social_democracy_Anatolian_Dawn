# Monetary action costs

The government budget-point quality, starting allowances, annual refills, point
charges/rewards, affordability checks and sandbox point button are retired.
Party organisational resources remain a separate mechanic.

`data/ministry-action-source.json` is the imported cost/rule register for all 175
workbook actions. `action-finance.js` is the only payment scheduler. Scenes post
commitments on implementation, not on reading a menu. The saved ledger is
`Q.action_finance`. It preserves the source action number, scene, cost, payment
schedule, contract inputs and monthly settlements. The economy runtime applies
payments to its existing fiscal accounts once per month. Returning, rendering or
loading a save does not authorise a new commitment.

Source initial amounts are project envelopes, not monthly charges. Equation 179
normalises ramp weights across the project duration. Source annual amounts are
divided by 12; source null durations mean continuous operation. Rows 53, 58 and
175 start their annual operating costs after construction. Prices use
`P_previous / P_1972 / 1000`, with `P_1972 = 1.0880020300790547`, to convert
million 1972 TL to billion current TL. Authorisations in an already settled
month begin in the next unsettled month, counting the source lag from the
authorisation date. No point-to-money exchange rate is invented.

Revenue losses are posted once against revenue. Tax rate decisions use the
existing fiscal tax bases. Financial asset acquisitions, loans and paid-in
equity are separately recorded and financed, rather than counted as ordinary
expenditure or automatic real investment. Public Finance shows the additional
financial acquisitions and net financing requirement.

## Conditional contract inputs

The workbooks still contain conditional amounts. A null is never converted to
zero: the choice is disabled and explains the required input. This includes
asset valuations, Treasury shares, actual delivered procurement, insurance
liabilities and complete tax distributions. The four explicitly unresolved
supplementary parameters also remain unresolved. Historical ÖHD discretionary
funding is outside the 175 rows and has no supplied monetary amount.

Actual contract data can be supplied at `Q.action_financial_inputs[actionNumber]`
before authorisation. `initial`, `annual`, `annualRevenueLoss` and
`annualRevenueChange` are **million 1972 TL**, with their periods explicit.
`channel` is `expenditure`, `loan`, `equity` or `asset`. `publicShare` is the
Treasury's fraction of the reference capital. `projectMonths` can specify an
actual payment duration absent from the source. Explicit observed zeros are
valid; omitted amounts remain conditional. Use `annualRevenueChange` only for a
net receipt change not already captured in another tax channel. Overlapping
upper-income policies require `netOfExistingTaxChanges: true` and reconciled
inputs. Do not overwrite source coefficients to fill gaps.

The supplementary helper calculates procurement premiums from delivered value,
existing demand and realised losses; credit subsidy from actual outstanding
principal and explicit Treasury liability; and amnesty food savings from actual
avoided prisoner-days. These are not gross procurement or loan-principal costs.

Existing saves retain their monetary macro history. Retired point balances are
discarded without converting them into TL or inventing retrospective contracts.
New authorisations create monetary commitments; unknown historical payment
dates are not reconstructed from flags.

This change replaces action financing. It does not claim to finish the separate
port of all 218 macro equations or activate policy effects previously disabled
in the game. The original effects and existing availability conditions remain.

Validation: `npm run build`, then
`node --test scripts/check-action-finance.js scripts/check-supplementary-inputs.js`.
