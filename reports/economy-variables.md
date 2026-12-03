# Economy variable inventory

262 top-level economic state names and 361 nested paths (622 distinct names/paths in economy-variables.txt).

Includes economic indicators, fiscal and monetary controls, trade/debt, agricultural and industrial policies, ownership, labor and welfare, relevant ministry assignments, and the monthly macro model. Excludes party polling, seats, faction strength, party funds (resources), and general election/security variables. Shared calendar and government-state dependencies are omitted; cabinet assignments are retained because they select economic passive effects.

Initial values come from the previously exported new-game snapshot. A name can be reserved, legacy, derived, or initialized only later. Inclusion does not imply that changing it currently affects an equation. Nested paths use [] for any array/history entry; history fields have different values in different months. Event-created dictionaries can grow beyond the initial paths listed here.

economy-model-parameters.json separately provides fixed baseline/calibration settings and ministry passive-effect profiles; these are configuration, not top-level gameplay state. Ministry input keys map to equation inputs, for example a → savingsRate and loan → longLoanBonus.

## Economic indicators and health

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `apply_economy_effects` | number | 0 |
| `black_market_risk` | — | Not initialized |
| `calculate_economy_health` | — | Not initialized |
| `economic_growth` | number | 6.890760132352369 |
| `economic_growth_2` | — | Not initialized |
| `economic_records` | array | See JSON |
| `economy_health` | number | 0 |
| `economy_health_raw` | number | 0 |
| `economy_health_timer` | number | 0 |
| `growth_modifier` | number | 0 |
| `growth_score` | number | 0 |
| `health_economy_status` | string | "Stable" |
| `inflation` | number | 22.889064076797695 |
| `inflation_2` | — | Not initialized |
| `inflation_modifier` | number | 0 |
| `inflation_score` | number | 0 |
| `last_economy_month` | number | 23665 |
| `last_economy_year` | null | null |
| `strike_unrest_risk` | — | Not initialized |
| `systemic_crisis_mode` | — | Not initialized |
| `unemployed` | number | 6.782573831678929 |
| `unemployed_2` | — | Not initialized |
| `unemployment_modifier` | number | 0 |
| `unemployment_score` | number | 0 |

## Public finances, tax and monetary policy

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `avans_timer` | number | 0 |
| `budget` | number | 1 |
| `capital_strike_progress` | number | 0 |
| `central_bank_interest_rate` | number | 9 |
| `central_bank_interest_rate_formatted` | — | Not initialized |
| `cutspending_timer` | number | 0 |
| `emergency_cuts_timer` | number | 0 |
| `fiscal_policy_timer` | number | 0 |
| `income` | number | 1600 |
| `lower_tax_rates` | number | 0 |
| `speculativee` | — | Not initialized |
| `tariffs` | number | 5 |
| `upper_tax_rates` | number | 0 |
| `vergidilimii` | — | Not initialized |
| `yearly_budget` | number | 0 |

## Foreign exchange, debt, trade and economic shocks

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `armsembargo` | number | 0 |
| `crisis_forex_flag` | number | 0 |
| `crisis_program_timer` | number | 0 |
| `crisis_urgency` | number | 0 |
| `cyprus_economic_sanctions_active` | — | Not initialized |
| `cyprus_embargo_applied` | — | Not initialized |
| `cyprus_immediate_sanction_applied` | — | Not initialized |
| `external_debt` | number | 3.196168709509686 |
| `external_debt_formatted` | — | Not initialized |
| `external_debt_service_gap` | number | 0 |
| `external_finance_summary` | — | Not initialized |
| `external_financing_crisis` | number | 0 |
| `external_reserves` | number | 0.7920632542051449 |
| `external_reserves_formatted` | — | Not initialized |
| `forex_multiplier` | number | 1 |
| `forex_pressure` | number | 0 |
| `forex_pressure_delayed_reduction` | number | 0 |
| `forex_pressure_drift` | number | 2 |
| `forex_pressure_formatted` | — | Not initialized |
| `forex_pressure_status` | — | Not initialized |
| `hashas_done` | — | Not initialized |
| `imf_agreement` | number | 0 |
| `import_cover_formatted` | — | Not initialized |
| `import_cover_months` | number | 5.199649730944053 |
| `oil` | number | 0 |
| `oil_crisis_effect_applied` | — | Not initialized |
| `oil_effect_applied` | boolean | false |
| `oil_inflation_effect` | number | 0 |
| `poppy_harvestation` | number | 1 |
| `Standby` | — | Not initialized |
| `Tiger` | number | 0 |
| `tiger_1978_effect_applied` | boolean | false |
| `tiger_1979_effect_applied` | boolean | false |
| `tiger_1980_effect_applied` | boolean | false |

## Agriculture, industry and investment

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `agricultural_change` | number | 0 |
| `agricultural_consumption` | number | 100 |
| `agricultural_consumption_change` | number | 0 |
| `agricultural_index_formatted` | — | Not initialized |
| `agricultural_policy` | number | 0 |
| `agricultural_policy_timer` | number | 0 |
| `agricultural_price_status` | string | "Sufficient" |
| `agricultural_price_timer` | number | 0 |
| `agricultural_prices_formatted` | — | Not initialized |
| `agricultural_product_prices` | number | 1.0268276459530072 |
| `agricultural_production_index` | number | 1 |
| `agriculture_modifier` | number | 0 |
| `aselsann` | — | Not initialized |
| `capacityy` | — | Not initialized |
| `demiryoluu` | — | Not initialized |
| `east_agri_done` | — | Not initialized |
| `economic_expansion` | number | 0 |
| `economic_plan` | number | 0 |
| `economic_policy_timer` | number | 0 |
| `economicaction` | — | Not initialized |
| `economicreform` | number | 0 |
| `electronicc` | — | Not initialized |
| `industrial_cards_disabled` | — | Not initialized |
| `industrial_change` | number | 0 |
| `industrial_index_formatted` | — | Not initialized |
| `industrial_policy_timer` | number | 0 |
| `industrial_production_index` | number | 1 |
| `industry_modifier` | number | 0 |
| `industryy` | — | Not initialized |
| `kitt` | number | 0 |
| `koykent_achievement_seen` | boolean | false |
| `koykent_effect_applied` | boolean | false |
| `koykent_progress` | number | 0 |
| `koykent_rally_timer` | number | 0 |
| `koykentegitimm` | — | Not initialized |
| `koykenttt` | — | Not initialized |
| `land_distribution_due_tick` | number | 0 |
| `land_distribution_pending_stage` | number | 0 |
| `land_reform` | number | 0 |
| `land_reform_effect_applied` | boolean | false |
| `land_reform_policy_status` | — | Not initialized |
| `land_reform_progress` | number | 0 |
| `land_reform_status` | — | Not initialized |
| `landreform_done` | — | Not initialized |
| `MKE` | — | Not initialized |
| `moderate_plan_adopted` | number | 0 |
| `moderate_plan_progress` | number | 0 |
| `moderate_plan_support` | number | 0 |
| `moderationn` | — | Not initialized |
| `municipal_development` | — | Not initialized |
| `nationalization_adopted` | number | 0 |
| `nationalization_progress` | number | 0 |
| `nationalization_support` | number | 0 |
| `nationalize_budget` | number | 4 |
| `nationall` | number | 0 |
| `natural_resources_policy` | — | Not initialized |
| `onat_kit_restructuring` | number | 0 |
| `province_development` | — | Not initialized |
| `province_investments` | — | Not initialized |
| `public_works_adopted` | number | 0 |
| `public_works_implemented` | number | 0 |
| `public_works_support` | number | 0 |
| `rural_land_reform_policy` | number | 0 |
| `rural_policy` | — | Not initialized |
| `tradee` | — | Not initialized |
| `works_program` | number | 0 |
| `yatirimm` | — | Not initialized |

## Cooperatives, ownership and economic democracy

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `cooperative_bank_founded` | — | Not initialized |
| `cooperative_done` | — | Not initialized |
| `cooperative_effect_applied` | boolean | false |
| `cooperative_progress` | number | 0 |
| `cooperative_umbrella_established` | — | Not initialized |
| `cooperatives` | — | Not initialized |
| `economic_democracy` | — | Not initialized |
| `economic_democracy_timer` | number | 0 |
| `factory_takeovers` | number | 0 |
| `iyak_established` | — | Not initialized |
| `peoples_sector_integrated` | — | Not initialized |
| `peoples_sector_program` | object | See JSON |
| `peoples_sector_status` | — | Not initialized |
| `ps_bank_funding` | — | Not initialized |
| `ps_bargaining` | — | Not initialized |
| `ps_hayat_founded` | — | Not initialized |
| `ps_iyak_reformed` | — | Not initialized |
| `ps_meyak_reformed` | — | Not initialized |
| `ps_mines_nationalized` | — | Not initialized |
| `ps_petrol_nationalized` | — | Not initialized |
| `ps_sector_funding` | — | Not initialized |
| `ps_security` | — | Not initialized |
| `ps_umbrella_expansions` | — | Not initialized |
| `socializations` | number | 0 |
| `workplace_democracy_status` | — | Not initialized |
| `works_councils` | — | Not initialized |

## Employment, labor, welfare and living standards

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `alevis_qol` | number | 100 |
| `capitalists_qol` | number | 100 |
| `healthinspectionss` | number | 0 |
| `ikincilgrevv` | number | 0 |
| `kurds_qol` | number | 100 |
| `labor_affairs_seen` | — | Not initialized |
| `labor_affairs_timer` | number | 0 |
| `labor_dissent` | — | Not initialized |
| `labour_rights_reform` | number | 0 |
| `lockout_promise` | number | 0 |
| `lokavtt` | number | 0 |
| `maternity` | — | Not initialized |
| `maternityy` | — | Not initialized |
| `minimum_wage_level` | number | 0 |
| `minimum_wage_status` | — | Not initialized |
| `petty_bourgeoisie_qol` | number | 100 |
| `rural_qol` | number | 100 |
| `social_equal_pay` | — | Not initialized |
| `social_female_workforce` | — | Not initialized |
| `social_welfare_timer` | — | Not initialized |
| `state_employees_qol` | number | 100 |
| `unemployment_insurance_seen` | number | 0 |
| `unemployment_insurance_threshold` | number | 10 |
| `unemployment_insurance_timer` | number | 0 |
| `union_reform` | string | "no" |
| `union_timer` | — | Not initialized |
| `union_visit_timer` | — | Not initialized |
| `unions_independent` | number | 0 |
| `welfare` | number | 0 |
| `welfare_goal` | — | Not initialized |
| `welfare_goal_completed` | — | Not initialized |
| `workers_qol` | number | 100 |
| `working_rights_promise` | number | 0 |
| `workplace_safety_status` | — | Not initialized |

## Ministry assignments and economic policy goals

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `agriculture_goal` | — | Not initialized |
| `agriculture_goal_completed` | — | Not initialized |
| `agriculture_minister` | string | "Technocrat Minister of Agriculture" |
| `agriculture_minister_party` | string | "I" |
| `economic_minister` | string | "Technocrat Minister of Trade" |
| `economic_minister_party` | string | "I" |
| `economy_goal` | — | Not initialized |
| `economy_goal_completed` | — | Not initialized |
| `energy_minister_party` | — | Not initialized |
| `finance_goal` | — | Not initialized |
| `finance_goal_completed` | — | Not initialized |
| `finance_minister` | string | "Erim's Finance Minister" |
| `finance_minister_party` | string | "I" |
| `industrial_minister` | string | "Technocrat Minister of Industry" |
| `industrial_minister_party` | string | "I" |
| `labor_goal` | — | Not initialized |
| `labor_goal_completed` | — | Not initialized |
| `labor_minister` | string | "Technocrat Minister of Labor" |
| `labor_minister_party` | string | "I" |
| `public_works_minister_party` | — | Not initialized |
| `trade_minister` | string | "Technocrat Minister of Trade" |
| `trade_minister_party` | string | "I" |

## Cabinet inputs to economic passive effects

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `defense_minister` | string | "Technocrat Minister of National Defense" |
| `defense_minister_party` | string | "I" |
| `education_minister` | string | "Erim's National Education Minister" |
| `education_minister_party` | string | "I" |
| `foreign_minister` | string | "Technocrat Minister of Foreign Affairs" |
| `foreign_minister_party` | string | "I" |
| `interior_minister` | string | "Technocrat Minister of Interior" |
| `interior_minister_party` | string | "I" |
| `justice_minister` | string | "Technocrat Minister of Justice" |
| `justice_minister_party` | string | "I" |
| `prime_minister` | string | "Nihat Erim" |
| `prime_minister_party` | string | "I" |

## Macro model controls and internal state

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `macro_exchange_rate_change` | — | Not initialized |
| `macro_export_capacity_action` | — | Not initialized |
| `macro_export_capacity_wear` | — | Not initialized |
| `macro_export_price` | — | Not initialized |
| `macro_external_parameters` | — | Not initialized |
| `macro_final_import_price` | — | Not initialized |
| `macro_fiscal_impulse` | — | Not initialized |
| `macro_government_growth` | — | Not initialized |
| `macro_import_coefficients` | — | Not initialized |
| `macro_initial_cpi` | — | Not initialized |
| `macro_initial_gdp` | — | Not initialized |
| `macro_initial_m2` | — | Not initialized |
| `macro_interest_rate` | — | Not initialized |
| `macro_intermediate_import_price` | — | Not initialized |
| `macro_investment_K` | — | Not initialized |
| `macro_investment_P` | — | Not initialized |
| `macro_investment_Q` | — | Not initialized |
| `macro_m2_growth` | — | Not initialized |
| `macro_m2_level` | — | Not initialized |
| `macro_model` | object | See JSON |
| `macro_mpc` | — | Not initialized |
| `macro_output_shock` | — | Not initialized |
| `macro_price_shock` | — | Not initialized |
| `macro_public_employment` | — | Not initialized |
| `macro_remittances` | — | Not initialized |
| `macro_requested_loan` | — | Not initialized |
| `macro_savings_rate` | — | Not initialized |
| `macro_world_demand` | — | Not initialized |

## Nested economic state fields

These fields belong to the objects above; they are not additional top-level Q variables.

- `economic_records`
- `macro_model.history[].absorption`
- `macro_model.history[].adjustedValueAdded.C`
- `macro_model.history[].adjustedValueAdded.EX`
- `macro_model.history[].adjustedValueAdded.G`
- `macro_model.history[].adjustedValueAdded.I`
- `macro_model.history[].agriculturalProduction`
- `macro_model.history[].allocation.allocated.CF`
- `macro_model.history[].allocation.allocated.CZ`
- `macro_model.history[].allocation.allocated.IF`
- `macro_model.history[].allocation.allocated.IZ`
- `macro_model.history[].allocation.allocated.K`
- `macro_model.history[].allocation.finalBudget`
- `macro_model.history[].allocation.finalRatio`
- `macro_model.history[].allocation.intermediateBudget`
- `macro_model.history[].allocation.intermediateRatio`
- `macro_model.history[].allocation.ratios.CF`
- `macro_model.history[].allocation.ratios.CZ`
- `macro_model.history[].allocation.ratios.IF`
- `macro_model.history[].allocation.ratios.IZ`
- `macro_model.history[].allocation.ratios.K`
- `macro_model.history[].allocation.root`
- `macro_model.history[].arrearsPaid`
- `macro_model.history[].averageSavings`
- `macro_model.history[].averageSectorFx`
- `macro_model.history[].averageUnemployment`
- `macro_model.history[].baseRemittances`
- `macro_model.history[].baselineConsumptionGrowth`
- `macro_model.history[].capacityGrowth`
- `macro_model.history[].centralBankFinancing`
- `macro_model.history[].centralBankRate`
- `macro_model.history[].circulationPressure`
- `macro_model.history[].consumption`
- `macro_model.history[].consumptionGrowth`
- `macro_model.history[].consumptionShare`
- `macro_model.history[].cooperativeBank`
- `macro_model.history[].cooperativeUnions`
- `macro_model.history[].cooperativization`
- `macro_model.history[].counterfactualGdp`
- `macro_model.history[].counterfactualGrowth`
- `macro_model.history[].counterfactualGrowth12`
- `macro_model.history[].counterfactualUnemployment`
- `macro_model.history[].coverStress`
- `macro_model.history[].cpi`
- `macro_model.history[].creditAdequacy`
- `macro_model.history[].creditCeiling`
- `macro_model.history[].creditDemand`
- `macro_model.history[].creditRisk`
- `macro_model.history[].creditSupplyScale`
- `macro_model.history[].debt.A`
- `macro_model.history[].debt.F`
- `macro_model.history[].debt.L`
- `macro_model.history[].debt.S`
- `macro_model.history[].debtResidual`
- `macro_model.history[].deficit`
- `macro_model.history[].deflationEffect`
- `macro_model.history[].demandGrowth`
- `macro_model.history[].desiredAbsorption`
- `macro_model.history[].desiredConsumption`
- `macro_model.history[].desiredExports`
- `macro_model.history[].desiredGovernment`
- `macro_model.history[].desiredImports`
- `macro_model.history[].desiredImportsUsd`
- `macro_model.history[].desiredInvestment`
- `macro_model.history[].desiredOutput`
- `macro_model.history[].domesticSavings`
- `macro_model.history[].domesticValueAdded.C`
- `macro_model.history[].domesticValueAdded.EX`
- `macro_model.history[].domesticValueAdded.G`
- `macro_model.history[].domesticValueAdded.I`
- `macro_model.history[].effectiveFx`
- `macro_model.history[].effectiveInvestment`
- `macro_model.history[].exchangeRate`
- `macro_model.history[].expectedInflation`
- `macro_model.history[].exportCapacity`
- `macro_model.history[].exportCapacityAction`
- `macro_model.history[].exportCapacityShare`
- `macro_model.history[].exportCash`
- `macro_model.history[].exportPrice`
- `macro_model.history[].exports`
- `macro_model.history[].exportsUsd`
- `macro_model.history[].finalImports.C`
- `macro_model.history[].finalImports.EX`
- `macro_model.history[].finalImports.G`
- `macro_model.history[].finalImports.I`
- `macro_model.history[].financingGap`
- `macro_model.history[].fiscalContribution`
- `macro_model.history[].foreignPrice`
- `macro_model.history[].fx`
- `macro_model.history[].fxIncome`
- `macro_model.history[].fxLiquidity`
- `macro_model.history[].fxPriceShock`
- `macro_model.history[].fxSeverity`
- `macro_model.history[].fxStress`
- `macro_model.history[].gdpResidual`
- `macro_model.history[].government`
- `macro_model.history[].governmentBase`
- `macro_model.history[].governmentDeficit`
- `macro_model.history[].highTechPolicy`
- `macro_model.history[].importBudget`
- `macro_model.history[].importCostChange`
- `macro_model.history[].importCover`
- `macro_model.history[].importDemand.cells.C.coefficients.final.base`
- `macro_model.history[].importDemand.cells.C.coefficients.final.effective`
- `macro_model.history[].importDemand.cells.C.coefficients.final.forced`
- `macro_model.history[].importDemand.cells.C.coefficients.final.raw`
- `macro_model.history[].importDemand.cells.C.coefficients.intermediate.base`
- `macro_model.history[].importDemand.cells.C.coefficients.intermediate.effective`
- `macro_model.history[].importDemand.cells.C.coefficients.intermediate.forced`
- `macro_model.history[].importDemand.cells.C.coefficients.intermediate.raw`
- `macro_model.history[].importDemand.cells.C.oilReal`
- `macro_model.history[].importDemand.cells.C.quantities.CF`
- `macro_model.history[].importDemand.cells.C.quantities.CZ`
- `macro_model.history[].importDemand.cells.C.quantities.IF`
- `macro_model.history[].importDemand.cells.C.quantities.IZ`
- `macro_model.history[].importDemand.cells.C.quantities.K`
- `macro_model.history[].importDemand.cells.C.usd.CF`
- `macro_model.history[].importDemand.cells.C.usd.CZ`
- `macro_model.history[].importDemand.cells.C.usd.IF`
- `macro_model.history[].importDemand.cells.C.usd.IZ`
- `macro_model.history[].importDemand.cells.C.usd.K`
- `macro_model.history[].importDemand.cells.EX.coefficients.final.base`
- `macro_model.history[].importDemand.cells.EX.coefficients.final.effective`
- `macro_model.history[].importDemand.cells.EX.coefficients.final.forced`
- `macro_model.history[].importDemand.cells.EX.coefficients.final.raw`
- `macro_model.history[].importDemand.cells.EX.coefficients.intermediate.base`
- `macro_model.history[].importDemand.cells.EX.coefficients.intermediate.effective`
- `macro_model.history[].importDemand.cells.EX.coefficients.intermediate.forced`
- `macro_model.history[].importDemand.cells.EX.coefficients.intermediate.raw`
- `macro_model.history[].importDemand.cells.EX.oilReal`
- `macro_model.history[].importDemand.cells.EX.quantities.CF`
- `macro_model.history[].importDemand.cells.EX.quantities.CZ`
- `macro_model.history[].importDemand.cells.EX.quantities.IF`
- `macro_model.history[].importDemand.cells.EX.quantities.IZ`
- `macro_model.history[].importDemand.cells.EX.quantities.K`
- `macro_model.history[].importDemand.cells.EX.usd.CF`
- `macro_model.history[].importDemand.cells.EX.usd.CZ`
- `macro_model.history[].importDemand.cells.EX.usd.IF`
- `macro_model.history[].importDemand.cells.EX.usd.IZ`
- `macro_model.history[].importDemand.cells.EX.usd.K`
- `macro_model.history[].importDemand.cells.G.coefficients.final.base`
- `macro_model.history[].importDemand.cells.G.coefficients.final.effective`
- `macro_model.history[].importDemand.cells.G.coefficients.final.forced`
- `macro_model.history[].importDemand.cells.G.coefficients.final.raw`
- `macro_model.history[].importDemand.cells.G.coefficients.intermediate.base`
- `macro_model.history[].importDemand.cells.G.coefficients.intermediate.effective`
- `macro_model.history[].importDemand.cells.G.coefficients.intermediate.forced`
- `macro_model.history[].importDemand.cells.G.coefficients.intermediate.raw`
- `macro_model.history[].importDemand.cells.G.oilReal`
- `macro_model.history[].importDemand.cells.G.quantities.CF`
- `macro_model.history[].importDemand.cells.G.quantities.CZ`
- `macro_model.history[].importDemand.cells.G.quantities.IF`
- `macro_model.history[].importDemand.cells.G.quantities.IZ`
- `macro_model.history[].importDemand.cells.G.quantities.K`
- `macro_model.history[].importDemand.cells.G.usd.CF`
- `macro_model.history[].importDemand.cells.G.usd.CZ`
- `macro_model.history[].importDemand.cells.G.usd.IF`
- `macro_model.history[].importDemand.cells.G.usd.IZ`
- `macro_model.history[].importDemand.cells.G.usd.K`
- `macro_model.history[].importDemand.cells.I.coefficients.final.base`
- `macro_model.history[].importDemand.cells.I.coefficients.final.effective`
- `macro_model.history[].importDemand.cells.I.coefficients.final.forced`
- `macro_model.history[].importDemand.cells.I.coefficients.final.raw`
- `macro_model.history[].importDemand.cells.I.coefficients.intermediate.base`
- `macro_model.history[].importDemand.cells.I.coefficients.intermediate.effective`
- `macro_model.history[].importDemand.cells.I.coefficients.intermediate.forced`
- `macro_model.history[].importDemand.cells.I.coefficients.intermediate.raw`
- `macro_model.history[].importDemand.cells.I.oilReal`
- `macro_model.history[].importDemand.cells.I.quantities.CF`
- `macro_model.history[].importDemand.cells.I.quantities.CZ`
- `macro_model.history[].importDemand.cells.I.quantities.IF`
- `macro_model.history[].importDemand.cells.I.quantities.IZ`
- `macro_model.history[].importDemand.cells.I.quantities.K`
- `macro_model.history[].importDemand.cells.I.usd.CF`
- `macro_model.history[].importDemand.cells.I.usd.CZ`
- `macro_model.history[].importDemand.cells.I.usd.IF`
- `macro_model.history[].importDemand.cells.I.usd.IZ`
- `macro_model.history[].importDemand.cells.I.usd.K`
- `macro_model.history[].importDemand.demand.CF`
- `macro_model.history[].importDemand.demand.CZ`
- `macro_model.history[].importDemand.demand.IF`
- `macro_model.history[].importDemand.demand.IZ`
- `macro_model.history[].importDemand.demand.K`
- `macro_model.history[].importDemand.desiredImports`
- `macro_model.history[].importDemand.desiredImportsUsd`
- `macro_model.history[].importDemand.importPriceIndex`
- `macro_model.history[].importDemand.nonOil`
- `macro_model.history[].importDemand.oilNormal`
- `macro_model.history[].importDemand.oilPrice`
- `macro_model.history[].importDemand.oilUsd`
- `macro_model.history[].importForecastGrowth`
- `macro_model.history[].importForecast[]`
- `macro_model.history[].importPriceIndex`
- `macro_model.history[].imports`
- `macro_model.history[].importsUsd`
- `macro_model.history[].industrialProduction`
- `macro_model.history[].inflation`
- `macro_model.history[].inflationTrend`
- `macro_model.history[].initialRealCreditToPotential`
- `macro_model.history[].interest.A`
- `macro_model.history[].interest.F`
- `macro_model.history[].interest.L`
- `macro_model.history[].interest.S`
- `macro_model.history[].interestDue`
- `macro_model.history[].interestPaid`
- `macro_model.history[].intermediateImports.C`
- `macro_model.history[].intermediateImports.EX`
- `macro_model.history[].intermediateImports.G`
- `macro_model.history[].intermediateImports.I`
- `macro_model.history[].investment`
- `macro_model.history[].investmentEfficiency`
- `macro_model.history[].koykentInvestment`
- `macro_model.history[].laborFactor`
- `macro_model.history[].lendingRate`
- `macro_model.history[].lendingSpread`
- `macro_model.history[].logGrowth`
- `macro_model.history[].logInflation`
- `macro_model.history[].longDemand`
- `macro_model.history[].longLoan`
- `macro_model.history[].longSupply`
- `macro_model.history[].maturity.F`
- `macro_model.history[].maturity.L`
- `macro_model.history[].maturity.S`
- `macro_model.history[].ministryPassiveEffects.E`
- `macro_model.history[].ministryPassiveEffects.Eedu`
- `macro_model.history[].ministryPassiveEffects.a`
- `macro_model.history[].ministryPassiveEffects.ag`
- `macro_model.history[].ministryPassiveEffects.agprice`
- `macro_model.history[].ministryPassiveEffects.consflex`
- `macro_model.history[].ministryPassiveEffects.credit`
- `macro_model.history[].ministryPassiveEffects.f`
- `macro_model.history[].ministryPassiveEffects.gG`
- `macro_model.history[].ministryPassiveEffects.invflex`
- `macro_model.history[].ministryPassiveEffects.j`
- `macro_model.history[].ministryPassiveEffects.kappa`
- `macro_model.history[].ministryPassiveEffects.loan`
- `macro_model.history[].ministryPassiveEffects.money`
- `macro_model.history[].ministryPassiveEffects.omegaN`
- `macro_model.history[].ministryPassiveEffects.spread`
- `macro_model.history[].ministryPassiveEffects.subst`
- `macro_model.history[].ministryPassiveEffects.xi`
- `macro_model.history[].modelVersion`
- `macro_model.history[].monetaryInflation`
- `macro_model.history[].monetization`
- `macro_model.history[].moneyDemandLog`
- `macro_model.history[].moneyDemandTarget`
- `macro_model.history[].moneyGrowth`
- `macro_model.history[].moneySupply`
- `macro_model.history[].moneySupplyGrowthRate`
- `macro_model.history[].month`
- `macro_model.history[].netExports`
- `macro_model.history[].newLoans`
- `macro_model.history[].nextExpectedInflation`
- `macro_model.history[].nominalAgriculturalPrice`
- `macro_model.history[].nominalCredit`
- `macro_model.history[].nominalGdp`
- `macro_model.history[].oilBurden`
- `macro_model.history[].oilNormal`
- `macro_model.history[].oilPaid`
- `macro_model.history[].oilPrice`
- `macro_model.history[].otherExternalFlow`
- `macro_model.history[].outputCeiling`
- `macro_model.history[].paymentDelay`
- `macro_model.history[].paymentRatio`
- `macro_model.history[].peoplesSectorIntegration`
- `macro_model.history[].population`
- `macro_model.history[].potentialGdp`
- `macro_model.history[].principalDue`
- `macro_model.history[].principalPaid`
- `macro_model.history[].privateMoneyGrowth`
- `macro_model.history[].productionRatio`
- `macro_model.history[].publicDeficitRatio`
- `macro_model.history[].rawLogInflation`
- `macro_model.history[].realAgriculturalPrice`
- `macro_model.history[].realCredit`
- `macro_model.history[].realExchangeRate`
- `macro_model.history[].realGdp`
- `macro_model.history[].realGdpGrowth`
- `macro_model.history[].realGdpGrowth12`
- `macro_model.history[].realGdpPerCapita`
- `macro_model.history[].realLendingRate`
- `macro_model.history[].realizedInvestmentRate`
- `macro_model.history[].remitGrowth`
- `macro_model.history[].remittances`
- `macro_model.history[].reserveResidual`
- `macro_model.history[].reserves`
- `macro_model.history[].reservesPre`
- `macro_model.history[].savingsRate`
- `macro_model.history[].sectorOutput.agri`
- `macro_model.history[].sectorOutput.construction`
- `macro_model.history[].sectorOutput.industry`
- `macro_model.history[].sectorOutput.services_tax`
- `macro_model.history[].serviceDue`
- `macro_model.history[].servicePaid`
- `macro_model.history[].servicePaid0`
- `macro_model.history[].serviceRatio`
- `macro_model.history[].shortDemand`
- `macro_model.history[].shortLoan`
- `macro_model.history[].shortRenewal`
- `macro_model.history[].shortStress`
- `macro_model.history[].shortSupply`
- `macro_model.history[].shortage`
- `macro_model.history[].shortagePriceShock`
- `macro_model.history[].shortageTarget`
- `macro_model.history[].smoothedUnmetDemand`
- `macro_model.history[].stableEmploymentGrowth`
- `macro_model.history[].stateEnterpriseRestructuring`
- `macro_model.history[].structuralServiceRatio`
- `macro_model.history[].synthetic`
- `macro_model.history[].t`
- `macro_model.history[].targetConsumptionGrowth`
- `macro_model.history[].totalDebt`
- `macro_model.history[].unboundedInflationTrend`
- `macro_model.history[].unemployment`
- `macro_model.history[].unmetDemand`
- `macro_model.history[].unpaidService`
- `macro_model.initialMoneySupply`
- `macro_model.initialRealCreditToPotential`
- `macro_model.lastCalendarYear`
- `macro_model.lastEmploymentModifier`
- `macro_model.lastMonth`
- `macro_model.lastPublishedFx`
- `macro_model.ministryPassives.offices.agriculture.id`
- `macro_model.ministryPassives.offices.agriculture.source[]`
- `macro_model.ministryPassives.offices.agriculture.start`
- `macro_model.ministryPassives.offices.defense.id`
- `macro_model.ministryPassives.offices.defense.source[]`
- `macro_model.ministryPassives.offices.defense.start`
- `macro_model.ministryPassives.offices.economic.id`
- `macro_model.ministryPassives.offices.economic.source[]`
- `macro_model.ministryPassives.offices.economic.start`
- `macro_model.ministryPassives.offices.education.id`
- `macro_model.ministryPassives.offices.education.source[]`
- `macro_model.ministryPassives.offices.education.start`
- `macro_model.ministryPassives.offices.finance.id`
- `macro_model.ministryPassives.offices.finance.source[]`
- `macro_model.ministryPassives.offices.finance.start`
- `macro_model.ministryPassives.offices.foreign.id`
- `macro_model.ministryPassives.offices.foreign.source[]`
- `macro_model.ministryPassives.offices.foreign.start`
- `macro_model.ministryPassives.offices.industrial.id`
- `macro_model.ministryPassives.offices.industrial.source[]`
- `macro_model.ministryPassives.offices.industrial.start`
- `macro_model.ministryPassives.offices.interior.id`
- `macro_model.ministryPassives.offices.interior.source[]`
- `macro_model.ministryPassives.offices.interior.start`
- `macro_model.ministryPassives.offices.justice.id`
- `macro_model.ministryPassives.offices.justice.source[]`
- `macro_model.ministryPassives.offices.justice.start`
- `macro_model.ministryPassives.offices.labor.id`
- `macro_model.ministryPassives.offices.labor.source[]`
- `macro_model.ministryPassives.offices.labor.start`
- `macro_model.ministryPassives.offices.primeMinister.id`
- `macro_model.ministryPassives.offices.primeMinister.source[]`
- `macro_model.ministryPassives.offices.primeMinister.start`
- `macro_model.ministryPassives.version`
- `macro_model.pendingFx`
- `macro_model.version`
- `peoples_sector_program.dates`
- `peoples_sector_program.projects`
- `peoples_sector_program.version`

## Ministry passive-effect input mapping

| Passive key | Equation input |
| --- | --- |
| `a` | `savingsRate` |
| `f` | `fiscalContribution` |
| `gG` | `governmentTargetBonus` |
| `loan` | `longLoanBonus` |
| `xi` | `exportCapacityPassive` |
| `money` | `moneyPolicy` |
| `credit` | `creditPolicy` |
| `spread` | `lendingSpread` |
| `omegaN` | `finalPriorityDelta` |
| `consflex` | `consumptionImportAdjustment` |
| `invflex` | `investmentImportAdjustment` |
| `E` | `investmentEfficiencyBonus` |
| `Eedu` | `investmentEfficiencyBonus` |
| `ag` | `agriculturalProductivity` |
| `agprice` | `agriculturalPriceGrowth` |
| `j` | `publicEmployment` |
| `subst` | `importSubstitution` |

`kappa` is accepted only at zero and has no active equation in the current ministry passive implementation.
