# Game variable inventory

1481 top-level gameplay state names: 1279 registered names, 911 names initialized in a new game, and direct state references from compiled scenes and browser scripts. These sets overlap.

Scope: persistent gameplay state (`Q`, also called engine.state.qualities), not temporary JavaScript locals or constants. Includes registered names even when reserved, legacy, or currently unused. Identifiers retain their internal spelling; displayed faction and party names may differ.

Starting values are a representative new-game snapshot after root.start_main, before taking actions. Randomized values can vary. “Not initialized” means assigned later, a derived display value, reserved, or an unused registry entry; it does not mean zero.

Objects and arrays contain additional fields. game-starting-state.json includes their complete initialized contents; game-variables.json includes full starting values and reference locations. Event-created fields and dynamic dictionary entries can grow during play, so no fixed name list can enumerate every future nested key.

| Variable | Starting type | Starting value |
| --- | --- | --- |
| `AP_in_government` | number | 0 |
| `AP_last_vote_share` | — | Not initialized |
| `AP_normalized` | number | 0.35574008497524123 |
| `AP_party_leader` | string | "Demirel" |
| `AP_poll_votes` | — | Not initialized |
| `AP_r` | number | 46.5 |
| `AP_r_disp` | — | Not initialized |
| `AP_relation` | number | 30 |
| `AP_seats` | number | 227 |
| `AP_support` | number | 3685955 |
| `AP_votes` | number | 35.6 |
| `AP_votes_dec` | number | 35.6 |
| `AP_votes_disp` | number | 35.6 |
| `AP_votes_display` | number | 35.6 |
| `Amnesty` | — | Not initialized |
| `CGP_formed` | number | 0 |
| `CGP_full_name` | string | "Milli Güven Partisi (National Trust Party)" |
| `CGP_in_government` | number | 0 |
| `CGP_name` | string | "MGP" |
| `CGP_normalized` | number | 0.06949755973413171 |
| `CGP_party_leader` | string | "Feyzioğlu" |
| `CGP_poll_votes` | — | Not initialized |
| `CGP_r` | number | 6.5 |
| `CGP_r_disp` | — | Not initialized |
| `CGP_relation` | number | 35 |
| `CGP_seats` | number | 14 |
| `CGP_support` | number | 720090 |
| `CGP_votes` | number | 6.9 |
| `CGP_votes_dec` | number | 6.9 |
| `CGP_votes_disp` | number | 6.9 |
| `CGP_votes_display` | number | 6.9 |
| `CHP_caretaker` | — | Not initialized |
| `CHP_in_government` | number | 0 |
| `CHP_no_confidence` | number | 0 |
| `CHP_party_leader` | string | "İnönü" |
| `CHP_toleration` | — | Not initialized |
| `DP_collapse` | number | 0 |
| `DP_external_support` | — | Not initialized |
| `DP_in_government` | number | 0 |
| `DP_normalized` | number | 0.15415566144673326 |
| `DP_party_leader` | string | "Bozbeyli" |
| `DP_poll_votes` | — | Not initialized |
| `DP_r` | number | 0 |
| `DP_r_disp` | — | Not initialized |
| `DP_relation` | number | 20 |
| `DP_seats` | number | 41 |
| `DP_support` | number | 1597264 |
| `DP_votes` | number | 15.4 |
| `DP_votes_dec` | number | 15.4 |
| `DP_votes_disp` | number | 15.4 |
| `DP_votes_display` | number | 15.4 |
| `IND_change` | — | Not initialized |
| `IND_local_seats` | number | 0 |
| `IND_local_support` | number | 0 |
| `IND_normalized` | number | 0.034016058299620774 |
| `IND_poll_votes` | — | Not initialized |
| `IND_r` | number | 8.19767441860465 |
| `IND_r_disp` | — | Not initialized |
| `IND_seats` | number | 17 |
| `IND_support` | number | 352453 |
| `IND_votes` | number | 3.4 |
| `IND_votes_dec` | number | 3.4 |
| `IND_votes_disp` | number | 3.4 |
| `IND_votes_display` | number | 3.4 |
| `I_in_government` | number | 1 |
| `KI_local_seats` | number | 0 |
| `KI_local_support` | number | 0 |
| `KI_poll_votes` | number | 0 |
| `KI_r` | number | 0 |
| `KI_r_disp` | — | Not initialized |
| `KI_seats` | number | 0 |
| `KI_votes` | number | 0 |
| `MHP_banned` | number | 0 |
| `MHP_in_government` | number | 0 |
| `MHP_normalized` | number | 0.03136167983947298 |
| `MHP_party_leader` | string | "Alparslan Türkeş" |
| `MHP_poll_votes` | — | Not initialized |
| `MHP_r` | number | 3 |
| `MHP_r_disp` | — | Not initialized |
| `MHP_relation` | number | 10 |
| `MHP_seats` | number | 1 |
| `MHP_support` | number | 324950 |
| `MHP_votes` | number | 3.1 |
| `MHP_votes_dec` | number | 3.1 |
| `MHP_votes_disp` | number | 3.1 |
| `MHP_votes_display` | number | 3.1 |
| `MKE` | — | Not initialized |
| `MP_local_seats` | number | 0 |
| `MP_local_support` | number | 0 |
| `MP_normalized` | number | 0.004952819467616785 |
| `MP_poll_votes` | — | Not initialized |
| `MP_r` | number | 2.295348837209302 |
| `MP_r_disp` | — | Not initialized |
| `MP_relation` | number | 10 |
| `MP_seats` | number | 4 |
| `MP_support` | number | 51318 |
| `MP_votes` | number | 0.5 |
| `MP_votes_dec` | number | 0.5 |
| `MP_votes_disp` | number | 0.5 |
| `MP_votes_display` | number | 0.5 |
| `MSP_formed` | number | 0 |
| `MSP_full_name` | string | "Milli Nizam Partisi (National Order Party)" |
| `MSP_in_government` | number | 0 |
| `MSP_name` | string | "MNP" |
| `MSP_normalized` | number | 0.06583173211344329 |
| `MSP_party_leader` | string | "Banned" |
| `MSP_poll_votes` | — | Not initialized |
| `MSP_r` | number | 0 |
| `MSP_r_disp` | — | Not initialized |
| `MSP_relation` | number | 10 |
| `MSP_seats` | number | 0 |
| `MSP_support` | number | 682107 |
| `MSP_votes` | number | 6.6 |
| `MSP_votes_dec` | number | 6.6 |
| `MSP_votes_disp` | number | 6.6 |
| `MSP_votes_display` | number | 6.6 |
| `OHAL` | — | Not initialized |
| `SDP_local_seats` | number | 0 |
| `SDP_local_support` | number | 0 |
| `SDP_poll_votes` | number | 0 |
| `SDP_r` | number | 0 |
| `SDP_r_disp` | — | Not initialized |
| `SDP_seats` | number | 0 |
| `SDP_votes` | number | 0 |
| `Standby` | — | Not initialized |
| `TBP_local_seats` | number | 0 |
| `TBP_local_support` | number | 0 |
| `TBP_normalized` | number | 0.011955560707168965 |
| `TBP_poll_votes` | — | Not initialized |
| `TBP_r` | number | 3.606976744186047 |
| `TBP_r_disp` | — | Not initialized |
| `TBP_relation` | number | 70 |
| `TBP_seats` | number | 3 |
| `TBP_support` | number | 123876 |
| `TBP_votes` | number | 1.2 |
| `TBP_votes_dec` | number | 1.2 |
| `TBP_votes_disp` | number | 1.2 |
| `TBP_votes_display` | number | 1.2 |
| `TEP_local_seats` | number | 0 |
| `TEP_local_support` | number | 0 |
| `TEP_poll_votes` | number | 0 |
| `TEP_r` | number | 0 |
| `TEP_r_disp` | — | Not initialized |
| `TEP_seats` | number | 0 |
| `TEP_votes` | number | 0 |
| `TIP_banned` | number | 1 |
| `TIP_coalition_dissent` | — | Not initialized |
| `TIP_coalition_success` | — | Not initialized |
| `TIP_goals_seen` | — | Not initialized |
| `TIP_in_government` | number | 0 |
| `TIP_inter_party_seen` | — | Not initialized |
| `TIP_normalized` | number | 0 |
| `TIP_party_leader` | string | "Unorganized" |
| `TIP_poll_votes` | — | Not initialized |
| `TIP_r` | number | 2.6 |
| `TIP_r_disp` | — | Not initialized |
| `TIP_relation` | number | 40 |
| `TIP_seats` | number | 0 |
| `TIP_socialist_left_r` | number | 0 |
| `TIP_socialist_left_votes` | — | Not initialized |
| `TIP_support` | number | 0 |
| `TIP_ultimatum_seen` | — | Not initialized |
| `TIP_ultimatum_timer` | — | Not initialized |
| `TIP_votes` | number | 0 |
| `TIP_votes_dec` | number | 0 |
| `TIP_votes_disp` | number | 0 |
| `TIP_votes_display` | number | 0 |
| `TKP_local_seats` | number | 0 |
| `TKP_local_support` | number | 0 |
| `TKP_poll_votes` | number | 0 |
| `TKP_r` | number | 0 |
| `TKP_r_disp` | — | Not initialized |
| `TKP_seats` | number | 0 |
| `TKP_votes` | number | 0 |
| `TSIP_local_seats` | number | 0 |
| `TSIP_local_support` | number | 0 |
| `TSIP_poll_votes` | number | 0 |
| `TSIP_r` | number | 0 |
| `TSIP_r_disp` | — | Not initialized |
| `TSIP_seats` | number | 0 |
| `TSIP_votes` | number | 0 |
| `Tiger` | number | 0 |
| `_advisor_factions` | string | "kirikoglu:km,avcioglu:km,selcuk:km,belli:km,ecevit:lk,baykal:lk,gunes:lk,aksoy:lk,ustundag:lk,rahsan:lk,topuz:lk,sav:lk,inonu:ok,satir:ok,eyuboglu:ok,gogus:rk,paksut:rk,celikbas:rk,muezzinoglu:nf,erdem:nf,ugur:nf,akan:nf" |
| `_last_cyprus_mode` | number | 0 |
| `achievement_constitutional_reform` | — | Not initialized |
| `achievement_cyprus_agreement` | — | Not initialized |
| `achievement_economic_democracy` | — | Not initialized |
| `achievement_economic_stability` | — | Not initialized |
| `achievement_equal_rights` | — | Not initialized |
| `achievement_equality` | — | Not initialized |
| `achievement_game_completed` | — | Not initialized |
| `achievement_in_government` | — | Not initialized |
| `achievement_land_reform` | — | Not initialized |
| `achievement_majority_party` | — | Not initialized |
| `achievement_peoples_party` | — | Not initialized |
| `advisor_action_timer` | number | 0 |
| `advisor_pending` | — | Not initialized |
| `aet` | number | 0 |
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
| `agriculture_goal` | — | Not initialized |
| `agriculture_goal_completed` | — | Not initialized |
| `agriculture_minister` | string | "Technocrat Minister of Agriculture" |
| `agriculture_minister_party` | string | "I" |
| `agriculture_modifier` | number | 0 |
| `akan_advisor` | — | Not initialized |
| `aksoy_advisor` | — | Not initialized |
| `alevis` | number | 7.051447809784908 |
| `alevis_AP` | number | 9.81695488984964 |
| `alevis_AP_display` | number | 10 |
| `alevis_AP_normalized` | number | 9.909589621562304 |
| `alevis_CGP` | number | 3.469124024097629 |
| `alevis_CGP_display` | number | 3 |
| `alevis_CGP_normalized` | number | 3.399695207181095 |
| `alevis_DP` | number | 5.311900496136448 |
| `alevis_DP_display` | number | 5 |
| `alevis_DP_normalized` | number | 5.22435949769905 |
| `alevis_IND` | number | 2.2257164640320717 |
| `alevis_IND_display` | number | 2 |
| `alevis_IND_normalized` | number | 2.1961774236941345 |
| `alevis_KI` | number | 0 |
| `alevis_MHP` | number | 2.382400169599398 |
| `alevis_MHP_display` | number | 2 |
| `alevis_MHP_normalized` | number | 2.321824250880527 |
| `alevis_MP` | number | 0.6573754486403438 |
| `alevis_MP_display` | number | 1 |
| `alevis_MP_normalized` | number | 0.6566851619633398 |
| `alevis_MSP` | number | 1.2505132415712552 |
| `alevis_MSP_display` | number | 1 |
| `alevis_MSP_normalized` | number | 1.2384119262347766 |
| `alevis_SDP` | number | 0 |
| `alevis_TBP` | number | 16.33752083847702 |
| `alevis_TBP_display` | number | 16 |
| `alevis_TBP_normalized` | number | 16.166221318725682 |
| `alevis_TEP` | number | 0 |
| `alevis_TIP` | number | 8.520268291211467 |
| `alevis_TIP_display` | number | 9 |
| `alevis_TIP_normalized` | number | 8.578806317099662 |
| `alevis_TKP` | number | 0 |
| `alevis_TSIP` | number | 0 |
| `alevis_chp` | number | 50.02822613638474 |
| `alevis_chp_display` | number | 50 |
| `alevis_chp_normalized` | number | 50.30822927495944 |
| `alevis_other` | — | Not initialized |
| `alevis_other_display` | — | Not initialized |
| `alevis_qol` | number | 100 |
| `anti_democratic_coalition` | number | 1 |
| `anti_discrimination` | — | Not initialized |
| `applied_research` | — | Not initialized |
| `apply_economy_effects` | number | 0 |
| `armed_forces_loyalty` | number | 0.2 |
| `armed_forces_militancy` | number | 5 |
| `armed_forces_strength` | number | 100 |
| `armsembargo` | number | 0 |
| `army_aerial_desc` | — | Not initialized |
| `army_aerial_strength` | number | 0.4 |
| `army_in_government` | number | 0 |
| `army_land_desc` | — | Not initialized |
| `army_land_strength` | number | 0.4 |
| `army_naval_desc` | — | Not initialized |
| `army_naval_strength` | number | 0.4 |
| `army_private_talks_available_slot` | — | Not initialized |
| `aselsann` | — | Not initialized |
| `avans_timer` | number | 0 |
| `avcioglu_advisor` | number | 0 |
| `baykal_advisor` | — | Not initialized |
| `belli_advisor` | — | Not initialized |
| `black_market_risk` | — | Not initialized |
| `bourgeois_coalition` | number | 282 |
| `budget` | number | 1 |
| `bureaucratic_reform` | number | 0 |
| `calculate_economy_health` | — | Not initialized |
| `campaign_media` | — | Not initialized |
| `campaigning_ecevit_timer` | — | Not initialized |
| `campaigning_timer` | — | Not initialized |
| `candidate_1_name` | — | Not initialized |
| `candidate_1_portrait` | — | Not initialized |
| `candidate_1_seats` | — | Not initialized |
| `candidate_1_supporters` | — | Not initialized |
| `candidate_2_name` | — | Not initialized |
| `candidate_2_portrait` | — | Not initialized |
| `candidate_2_seats` | — | Not initialized |
| `candidate_2_supporters` | — | Not initialized |
| `capacityy` | — | Not initialized |
| `capital_strike_progress` | number | 0 |
| `capitalists` | number | 0.6610768748896864 |
| `capitalists_AP` | number | 50.453440945212044 |
| `capitalists_AP_display` | number | 51 |
| `capitalists_AP_normalized` | number | 51.111560343459196 |
| `capitalists_CGP` | number | 6.206305533424594 |
| `capitalists_CGP_display` | number | 6 |
| `capitalists_CGP_normalized` | number | 6.069462197221463 |
| `capitalists_DP` | number | 22.294187361956137 |
| `capitalists_DP_display` | number | 22 |
| `capitalists_DP_normalized` | number | 21.98170866962484 |
| `capitalists_IND` | number | 4.303571931466891 |
| `capitalists_IND_display` | number | 4 |
| `capitalists_IND_normalized` | number | 4.170377904544105 |
| `capitalists_KI` | number | 0 |
| `capitalists_MHP` | number | 1.911813913665929 |
| `capitalists_MHP_display` | number | 2 |
| `capitalists_MHP_normalized` | number | 1.8487472025398644 |
| `capitalists_MP` | number | 0.5455591791779035 |
| `capitalists_MP_display` | number | 1 |
| `capitalists_MP_normalized` | number | 0.5395006600777646 |
| `capitalists_MSP` | number | 1.9828355678460288 |
| `capitalists_MSP_display` | number | 2 |
| `capitalists_MSP_normalized` | number | 1.9454874256287378 |
| `capitalists_SDP` | number | 0 |
| `capitalists_TBP` | number | 0.024367493018315558 |
| `capitalists_TBP_display` | number | 0 |
| `capitalists_TBP_normalized` | number | 0.023667731480511902 |
| `capitalists_TEP` | number | 0 |
| `capitalists_TIP` | number | 0.26990035681645763 |
| `capitalists_TIP_display` | number | 0 |
| `capitalists_TIP_normalized` | number | 0.27153084905306885 |
| `capitalists_TKP` | number | 0 |
| `capitalists_TSIP` | number | 0 |
| `capitalists_chp` | number | 12.008017717415713 |
| `capitalists_chp_display` | number | 12 |
| `capitalists_chp_normalized` | number | 12.037957016370472 |
| `capitalists_other` | — | Not initialized |
| `capitalists_other_display` | — | Not initialized |
| `capitalists_qol` | number | 100 |
| `card_pending` | — | Not initialized |
| `celikbas_advisor` | number | 0 |
| `center_abstain_count` | — | Not initialized |
| `center_color` | — | Not initialized |
| `center_dissent` | — | Not initialized |
| `center_no` | — | Not initialized |
| `center_position` | — | Not initialized |
| `center_right_coalition` | number | 282 |
| `center_yes` | — | Not initialized |
| `central_bank_interest_rate` | number | 9 |
| `central_bank_interest_rate_formatted` | — | Not initialized |
| `centrists_resign` | number | 0 |
| `cgp_abstain_count` | — | Not initialized |
| `cgp_color` | — | Not initialized |
| `cgp_no` | — | Not initialized |
| `cgp_position` | — | Not initialized |
| `cgp_yes` | — | Not initialized |
| `chp_1974_congress_held` | number | 0 |
| `chp_abstain_count` | — | Not initialized |
| `chp_color` | — | Not initialized |
| `chp_law` | — | Not initialized |
| `chp_local_seats` | — | Not initialized |
| `chp_local_votes` | — | Not initialized |
| `chp_local_votes_dec` | — | Not initialized |
| `chp_no` | — | Not initialized |
| `chp_normalized` | number | 0.27248884341657104 |
| `chp_poll_votes` | — | Not initialized |
| `chp_position` | — | Not initialized |
| `chp_r` | number | 27.3 |
| `chp_r_disp` | — | Not initialized |
| `chp_seats` | number | 143 |
| `chp_support` | number | 2823358 |
| `chp_votes` | number | 27.2 |
| `chp_votes_dec` | number | 27.2 |
| `chp_votes_disp` | number | 27.2 |
| `chp_votes_display` | number | 27.2 |
| `chp_yes` | — | Not initialized |
| `cinemavalue` | — | Not initialized |
| `classes` | array | Array (7 entries; see JSON) |
| `coalition_affairs_timer` | — | Not initialized |
| `coalition_dissent` | number | 0 |
| `coalition_formation` | — | Not initialized |
| `coalition_government` | — | Not initialized |
| `coalition_previous_right` | — | Not initialized |
| `commercialized_media` | — | Not initialized |
| `communist_coalition` | number | 0 |
| `congress_candidate_1` | string | "ecevit" |
| `congress_candidate_2` | string | "inonu" |
| `congress_month` | number | 5 |
| `congress_upcoming` | number | 1 |
| `congress_year` | number | 1972 |
| `constitutional_protection` | number | 0 |
| `constitutional_reform` | number | 0 |
| `constitutional_reform_timer` | — | Not initialized |
| `constructive_vonc` | — | Not initialized |
| `cooperative_bank_founded` | — | Not initialized |
| `cooperative_done` | — | Not initialized |
| `cooperative_effect_applied` | boolean | false |
| `cooperative_progress` | number | 0 |
| `cooperative_umbrella_established` | — | Not initialized |
| `cooperatives` | — | Not initialized |
| `counter_guerilla_discovered` | number | 0 |
| `counter_guerilla_level` | number | 0 |
| `counter_guerilla_status` | — | Not initialized |
| `coup_progress` | number | 0 |
| `coup_roll_success` | — | Not initialized |
| `coup_timer` | number | 0 |
| `crisis_forex_flag` | number | 0 |
| `crisis_program_timer` | number | 0 |
| `crisis_urgency` | number | 0 |
| `critique` | — | Not initialized |
| `culture_timer` | — | Not initialized |
| `curriculumm` | — | Not initialized |
| `cutspending_timer` | number | 0 |
| `cyprus_airport_assured` | — | Not initialized |
| `cyprus_atilla1_access` | string | "No airport access agreement" |
| `cyprus_atilla1_briefing` | — | Not initialized |
| `cyprus_atilla1_complete` | number | 0 |
| `cyprus_atilla1_credibility` | string | "Ceasefire not yet established" |
| `cyprus_atilla1_end_day` | — | Not initialized |
| `cyprus_atilla1_ending` | string | "" |
| `cyprus_atilla1_ending_seen` | number | 0 |
| `cyprus_atilla1_enemy_damage` | string | "No crippling losses confirmed" |
| `cyprus_atilla1_frontline` | string | "Separate coastal and airborne positions" |
| `cyprus_atilla1_halted` | number | 0 |
| `cyprus_atilla1_junction` | number | 0 |
| `cyprus_atilla1_last_outcome` | string | "" |
| `cyprus_atilla1_last_text` | string | "" |
| `cyprus_atilla1_max_score` | number | 720 |
| `cyprus_atilla1_results` | array | Array (0 entries; see JSON) |
| `cyprus_atilla1_reward` | number | 0 |
| `cyprus_atilla1_reward_paid` | number | 0 |
| `cyprus_atilla1_reward_paid_amount` | number | 0 |
| `cyprus_atilla1_score` | number | 0 |
| `cyprus_atilla2_complete` | — | Not initialized |
| `cyprus_atilla2_ending_seen` | — | Not initialized |
| `cyprus_atilla2_results` | — | Not initialized |
| `cyprus_atilla2_reward_paid` | — | Not initialized |
| `cyprus_atilla2_score` | — | Not initialized |
| `cyprus_atilla2_start_day` | — | Not initialized |
| `cyprus_atilla2_started` | — | Not initialized |
| `cyprus_best_ending` | — | Not initialized |
| `cyprus_briefings_seen` | array | Array (0 entries; see JSON) |
| `cyprus_calendar_advance` | — | Not initialized |
| `cyprus_campaign_failed` | — | Not initialized |
| `cyprus_campaign_last_outcome` | — | Not initialized |
| `cyprus_campaign_last_text` | — | Not initialized |
| `cyprus_campaign_meetings` | — | Not initialized |
| `cyprus_campaign_phase` | — | Not initialized |
| `cyprus_campaign_report` | — | Not initialized |
| `cyprus_campaign_resolved` | — | Not initialized |
| `cyprus_campaign_resume` | — | Not initialized |
| `cyprus_campaign_version` | — | Not initialized |
| `cyprus_ceasefire_days` | — | Not initialized |
| `cyprus_confederation_timer` | number | 0 |
| `cyprus_constitution_choices` | — | Not initialized |
| `cyprus_constitution_departure_pending` | — | Not initialized |
| `cyprus_constitution_result` | — | Not initialized |
| `cyprus_constitution_score` | — | Not initialized |
| `cyprus_constitution_step` | — | Not initialized |
| `cyprus_date` | — | Not initialized |
| `cyprus_date_display` | — | Not initialized |
| `cyprus_day` | — | Not initialized |
| `cyprus_delay_confirmation` | — | Not initialized |
| `cyprus_delayed_ceasefire` | — | Not initialized |
| `cyprus_diplomatic_opportunity_seen` | — | Not initialized |
| `cyprus_diplomatic_turns` | — | Not initialized |
| `cyprus_diplomatic_used` | — | Not initialized |
| `cyprus_divided_timer` | number | 0 |
| `cyprus_early_freeze` | — | Not initialized |
| `cyprus_economic_sanctions_active` | — | Not initialized |
| `cyprus_embargo_applied` | — | Not initialized |
| `cyprus_end_shown` | — | Not initialized |
| `cyprus_extended_version` | number | 2 |
| `cyprus_final_result` | — | Not initialized |
| `cyprus_final_seen` | — | Not initialized |
| `cyprus_frontline_frozen` | — | Not initialized |
| `cyprus_frontline_map_day` | — | Not initialized |
| `cyprus_frontline_quality` | — | Not initialized |
| `cyprus_geneva_advance_days` | — | Not initialized |
| `cyprus_geneva_leverage` | — | Not initialized |
| `cyprus_gunes_agreed` | — | Not initialized |
| `cyprus_gunes_announced` | — | Not initialized |
| `cyprus_gunes_backing` | — | Not initialized |
| `cyprus_history_advance_pending` | number | 0 |
| `cyprus_history_choice_alternative` | — | Not initialized |
| `cyprus_history_choice_historical` | — | Not initialized |
| `cyprus_history_current_title` | — | Not initialized |
| `cyprus_history_last_outcome` | string | "" |
| `cyprus_history_last_text` | string | "" |
| `cyprus_history_seen` | array | Array (0 entries; see JSON) |
| `cyprus_immediate_sanction_applied` | — | Not initialized |
| `cyprus_implementation_complete` | — | Not initialized |
| `cyprus_implementation_pending` | — | Not initialized |
| `cyprus_intro_seen` | — | Not initialized |
| `cyprus_juntas_fallen` | — | Not initialized |
| `cyprus_kocatepe_result` | — | Not initialized |
| `cyprus_last_status` | number | 0 |
| `cyprus_later_last_turn` | — | Not initialized |
| `cyprus_later_negotiations` | — | Not initialized |
| `cyprus_later_poll_reward_paid` | — | Not initialized |
| `cyprus_mode` | number | 0 |
| `cyprus_month` | — | Not initialized |
| `cyprus_negotiation_progress` | — | Not initialized |
| `cyprus_northern_canton` | — | Not initialized |
| `cyprus_operation_score` | — | Not initialized |
| `cyprus_operation_started` | — | Not initialized |
| `cyprus_opposition_seen` | — | Not initialized |
| `cyprus_plan_votes` | — | Not initialized |
| `cyprus_poll_reward_paid` | — | Not initialized |
| `cyprus_poppy_penalty` | — | Not initialized |
| `cyprus_post_atilla1_count` | number | 0 |
| `cyprus_post_atilla1_max_score` | number | 240 |
| `cyprus_post_atilla1_results` | array | Array (0 entries; see JSON) |
| `cyprus_post_atilla1_score` | number | 0 |
| `cyprus_preop_resume` | — | Not initialized |
| `cyprus_problem` | number | 0 |
| `cyprus_rally_pending` | — | Not initialized |
| `cyprus_rally_poppy_lifted_late` | — | Not initialized |
| `cyprus_rally_reward_paid` | — | Not initialized |
| `cyprus_rally_seen` | — | Not initialized |
| `cyprus_readiness_score` | — | Not initialized |
| `cyprus_resources_initialized` | number | 0 |
| `cyprus_restraint_protection` | — | Not initialized |
| `cyprus_roadmap_event_text` | — | Not initialized |
| `cyprus_roadmap_event_title` | — | Not initialized |
| `cyprus_roadmap_outcome` | — | Not initialized |
| `cyprus_roadmap_report` | — | Not initialized |
| `cyprus_roadmap_seen` | — | Not initialized |
| `cyprus_score_snapshot` | — | Not initialized |
| `cyprus_selected_plan` | — | Not initialized |
| `cyprus_support_bonus` | number | 0 |
| `cyprus_support_early_counts` | — | Not initialized |
| `cyprus_support_spent` | — | Not initialized |
| `cyprus_support_used` | object | Object (0 fields; see JSON) |
| `cyprus_target_district` | — | Not initialized |
| `cyprus_target_district_label` | — | Not initialized |
| `cyprus_target_side` | — | Not initialized |
| `cyprus_un_confrontation` | — | Not initialized |
| `cyprus_un_support` | — | Not initialized |
| `cyprus_year` | — | Not initialized |
| `dealing_with_toleration_timer` | — | Not initialized |
| `defense_goal` | — | Not initialized |
| `defense_goal_completed` | — | Not initialized |
| `defense_minister` | string | "Technocrat Minister of National Defense" |
| `defense_minister_party` | string | "I" |
| `demiryoluu` | — | Not initialized |
| `democracy_force` | number | 48 |
| `democracy_force_percent` | number | 92 |
| `democracy_paramilitary` | boolean | true |
| `democracy_paramilitary_high` | — | Not initialized |
| `democracy_paramilitary_highest` | number | 1 |
| `democracy_paramilitary_low` | — | Not initialized |
| `democracy_paramilitary_med` | — | Not initialized |
| `democracystatus` | number | 30 |
| `democratic_coalition` | number | 384 |
| `democratic_left_movement` | — | Not initialized |
| `democratization` | number | 0 |
| `demographic_context` | — | Not initialized |
| `denktasplan` | number | 0 |
| `devyol_banned` | number | 1 |
| `devyol_force` | — | Not initialized |
| `devyol_force_percent` | — | Not initialized |
| `devyol_formed` | number | 0 |
| `devyol_militancy` | number | 0.25 |
| `devyol_strength` | number | 55 |
| `devyol_strength_2` | — | Not initialized |
| `difficulty` | number | 0 |
| `disk_endorsement` | — | Not initialized |
| `disk_relation` | number | 35 |
| `disk_timer` | — | Not initialized |
| `disk_turkis_conflict` | number | 0.5 |
| `dissent` | number | 0.13647058823529412 |
| `dissent_percent` | number | 13.647058823529413 |
| `domestic_enemies_timer` | number | 0 |
| `dp_abstain_count` | — | Not initialized |
| `dp_color` | — | Not initialized |
| `dp_no` | — | Not initialized |
| `dp_position` | — | Not initialized |
| `dp_yes` | — | Not initialized |
| `dues` | number | 2 |
| `dynamic_demographic_state` | — | Not initialized |
| `dynamic_demographics_last_summary` | — | Not initialized |
| `east_agri_done` | — | Not initialized |
| `east_relation` | number | 0 |
| `eastern_crime` | number | 5 |
| `ecevitVictory` | — | Not initialized |
| `ecevit_advisor` | number | 1 |
| `economic_democracy` | — | Not initialized |
| `economic_democracy_timer` | number | 0 |
| `economic_expansion` | number | 0 |
| `economic_growth` | number | 6.890760132352369 |
| `economic_growth_2` | — | Not initialized |
| `economic_minister` | string | "Technocrat Minister of Trade" |
| `economic_minister_party` | string | "I" |
| `economic_plan` | number | 0 |
| `economic_policy_timer` | number | 0 |
| `economic_records` | array | Array (0 entries; see JSON) |
| `economicaction` | — | Not initialized |
| `economicreform` | number | 0 |
| `economy_goal` | — | Not initialized |
| `economy_goal_completed` | — | Not initialized |
| `economy_health` | number | 0 |
| `economy_health_raw` | number | 0 |
| `economy_health_timer` | number | 0 |
| `education_curriculum_status` | — | Not initialized |
| `education_funding_status` | — | Not initialized |
| `education_minister` | string | "Erim's National Education Minister" |
| `education_minister_party` | string | "I" |
| `education_science` | number | 0 |
| `education_science_timer` | number | 0 |
| `election_records` | array | Array (0 entries; see JSON) |
| `electoral_threshold` | number | 0 |
| `electronicc` | — | Not initialized |
| `emergency_cuts_timer` | number | 0 |
| `emergency_rule` | number | 0 |
| `endgame_1982_chosen` | number | 0 |
| `endgame_1982_ignored` | number | 0 |
| `enemies` | — | Not initialized |
| `enemies_timer` | number | 0 |
| `energy_minister_party` | — | Not initialized |
| `erdem_advisor` | — | Not initialized |
| `eu` | number | 0 |
| `eu_progress` | number | 0 |
| `external_debt` | number | 3.196168709509686 |
| `external_debt_formatted` | — | Not initialized |
| `external_debt_service_gap` | number | 0 |
| `external_finance_summary` | — | Not initialized |
| `external_financing_crisis` | number | 0 |
| `external_reserves` | number | 0.7920632542051449 |
| `external_reserves_formatted` | — | Not initialized |
| `eyuboglu_advisor` | number | 0 |
| `faction_display_names` | — | Not initialized |
| `faction_names` | — | Not initialized |
| `factions` | array | Array (5 entries; see JSON) |
| `factory_takeovers` | number | 0 |
| `far_left_force` | number | 1 |
| `far_left_force_percent` | number | 2 |
| `far_left_paramilitary` | boolean | false |
| `far_right_coalition` | number | 1 |
| `far_right_force` | number | 2.95 |
| `far_right_force_percent` | number | 6 |
| `far_right_paramilitary` | boolean | false |
| `far_right_paramilitary_high` | — | Not initialized |
| `far_right_paramilitary_highest` | — | Not initialized |
| `far_right_paramilitary_low` | — | Not initialized |
| `far_right_paramilitary_med` | — | Not initialized |
| `far_right_urgency` | number | 0 |
| `finance_goal` | — | Not initialized |
| `finance_goal_completed` | — | Not initialized |
| `finance_minister` | string | "Erim's Finance Minister" |
| `finance_minister_party` | string | "I" |
| `fiscal_policy_timer` | number | 0 |
| `fkoo` | — | Not initialized |
| `flavour_events` | number | 1 |
| `foreign_goal` | — | Not initialized |
| `foreign_goal_completed` | — | Not initialized |
| `foreign_minister` | string | "Technocrat Minister of Foreign Affairs" |
| `foreign_minister_party` | string | "I" |
| `foreign_policy_timer` | number | 0 |
| `forex_multiplier` | number | 1 |
| `forex_pressure` | number | 0 |
| `forex_pressure_delayed_reduction` | number | 0 |
| `forex_pressure_drift` | number | 2 |
| `forex_pressure_formatted` | — | Not initialized |
| `forex_pressure_status` | — | Not initialized |
| `former_TIP_r` | number | 0 |
| `friendshipp` | — | Not initialized |
| `fundraising_timer` | number | 0 |
| `game_over` | — | Not initialized |
| `generalstaff` | string | "Memduh Tağmaç" |
| `gezmisVoteAye` | — | Not initialized |
| `gogus_advisor` | number | 0 |
| `grand_coalition` | number | 425 |
| `grand_coalition_failed` | number | 0 |
| `greece_attitude` | number | 4 |
| `grey_wolves_banned` | number | 0 |
| `grey_wolves_control_bonus` | — | Not initialized |
| `grey_wolves_force` | number | 2.5 |
| `grey_wolves_force_percent` | number | 5 |
| `grey_wolves_militancy` | number | 0.1 |
| `grey_wolves_street_control` | — | Not initialized |
| `grey_wolves_strength` | number | 25 |
| `grey_wolves_strength_2` | — | Not initialized |
| `growth_modifier` | number | 0 |
| `growth_score` | number | 0 |
| `gunes_advisor` | — | Not initialized |
| `gunesplan` | number | 0 |
| `guvenlikk` | — | Not initialized |
| `halkegitimm` | — | Not initialized |
| `has_event` | — | Not initialized |
| `hashas_done` | — | Not initialized |
| `health_economy_status` | string | "Stable" |
| `health_minister_party` | — | Not initialized |
| `healthinspectionss` | number | 0 |
| `historical_mode` | number | 0 |
| `homosexual_rights` | — | Not initialized |
| `homosexual_rights_timer` | number | 0 |
| `household_violence_level` | number | 0 |
| `household_violence_status` | — | Not initialized |
| `ideology_timer` | number | 0 |
| `ihtilal` | — | Not initialized |
| `ikincilgrevv` | number | 0 |
| `imamhatipp` | — | Not initialized |
| `imf_agreement` | number | 0 |
| `import_cover_formatted` | — | Not initialized |
| `import_cover_months` | number | 5.199649730944053 |
| `in_CHP_majority` | number | 0 |
| `in_democratic_coalition` | number | 0 |
| `in_election` | number | 1 |
| `in_emergency_government` | number | 0 |
| `in_grand_coalition` | number | 0 |
| `in_left_front` | number | 0 |
| `in_minority_government` | number | 0 |
| `in_msp_coalition` | number | 0 |
| `in_popular_front` | number | 0 |
| `in_right_coalition` | number | 0 |
| `income` | number | 1600 |
| `independent_seat_factor` | — | Not initialized |
| `industrial_cards_disabled` | — | Not initialized |
| `industrial_change` | number | 0 |
| `industrial_index_formatted` | — | Not initialized |
| `industrial_minister` | string | "Technocrat Minister of Industry" |
| `industrial_minister_party` | string | "I" |
| `industrial_policy_timer` | number | 0 |
| `industrial_production_index` | number | 1 |
| `industry_modifier` | number | 0 |
| `industryy` | — | Not initialized |
| `inflation` | number | 22.889064076797695 |
| `inflation_2` | — | Not initialized |
| `inflation_modifier` | number | 0 |
| `inflation_score` | number | 0 |
| `inonu_advisor` | number | 1 |
| `inonu_approval` | number | 45 |
| `inonu_relation` | number | 0 |
| `inonuu` | — | Not initialized |
| `inter_party_relationships_timer` | number | 0 |
| `interior_goal` | — | Not initialized |
| `interior_goal_completed` | — | Not initialized |
| `interior_minister` | string | "Technocrat Minister of Interior" |
| `interior_minister_party` | string | "I" |
| `international_relations_timer` | number | 0 |
| `intraparty_timer` | number | 0 |
| `investigate_corruption` | — | Not initialized |
| `investigate_far_right` | — | Not initialized |
| `isik_advisor` | — | Not initialized |
| `iyak_established` | — | Not initialized |
| `judicial_reform` | number | 0 |
| `judicial_reform_status` | — | Not initialized |
| `judiciary_timer` | number | 0 |
| `justice_minister` | string | "Technocrat Minister of Justice" |
| `justice_minister_party` | string | "I" |
| `kemalist_coalition` | — | Not initialized |
| `kemalist_marxists_dissent` | number | 20 |
| `kemalist_marxists_strength` | number | 15.294117647058824 |
| `kemalist_marxists_support` | number | 0 |
| `kemalizm_timer` | number | 0 |
| `kirikoglu_advisor` | number | 1 |
| `kitt` | number | 0 |
| `km_congress_seats` | — | Not initialized |
| `km_strength_label` | — | Not initialized |
| `kmd_prosecutions` | number | 0 |
| `kmd_timer` | — | Not initialized |
| `koykent_achievement_seen` | boolean | false |
| `koykent_effect_applied` | boolean | false |
| `koykent_progress` | number | 0 |
| `koykent_rally_timer` | number | 0 |
| `koykentegitimm` | — | Not initialized |
| `koykenttt` | — | Not initialized |
| `kurdish_independents_event_seen` | — | Not initialized |
| `kurdish_independents_unlocked` | — | Not initialized |
| `kurdish_issue_consciousness` | number | 0.07 |
| `kurdish_issue_paramilitarism` | number | 0 |
| `kurdish_issue_radicalism` | number | 0.02 |
| `kurdish_issue_timer` | number | 0 |
| `kurdish_issue_version` | number | 1 |
| `kurdish_org_announcements` | — | Not initialized |
| `kurdish_org_overrides` | — | Not initialized |
| `kurdish_org_state` | — | Not initialized |
| `kurdish_population_weight` | number | 10.525828982352198 |
| `kurds` | number | 10.525828982352198 |
| `kurds_AP` | number | 20.51318855694653 |
| `kurds_AP_display` | number | 25 |
| `kurds_AP_normalized` | number | 24.976171038315005 |
| `kurds_CGP` | number | 12.018141392888511 |
| `kurds_CGP_display` | number | 17 |
| `kurds_CGP_normalized` | number | 16.858450908574703 |
| `kurds_DP` | number | 12.390049646147869 |
| `kurds_DP_display` | number | 15 |
| `kurds_DP_normalized` | number | 15.183620414886365 |
| `kurds_IND` | number | 0 |
| `kurds_IND_display` | number | 0 |
| `kurds_IND_normalized` | number | 0 |
| `kurds_KI` | number | 0 |
| `kurds_MHP` | number | 1.6968865144854508 |
| `kurds_MHP_display` | number | 2 |
| `kurds_MHP_normalized` | number | 2.2656904362032897 |
| `kurds_MP` | number | 0.5883342382483181 |
| `kurds_MP_display` | number | 1 |
| `kurds_MP_normalized` | number | 0.5962672014319417 |
| `kurds_MSP` | number | 7.752264993200385 |
| `kurds_MSP_display` | number | 10 |
| `kurds_MSP_normalized` | number | 9.832218962723841 |
| `kurds_SDP` | number | 0 |
| `kurds_TBP` | number | 0.13558821042995695 |
| `kurds_TBP_display` | number | 0 |
| `kurds_TBP_normalized` | number | 0.25025716153103367 |
| `kurds_TEP` | number | 0 |
| `kurds_TIP` | number | 3.1018901087605912 |
| `kurds_TIP_display` | number | 9 |
| `kurds_TIP_normalized` | number | 8.8368840912992 |
| `kurds_TKP` | number | 0 |
| `kurds_TSIP` | number | 0 |
| `kurds_chp` | number | 15.409936701579246 |
| `kurds_chp_display` | number | 21 |
| `kurds_chp_normalized` | number | 21.20043978503462 |
| `kurds_other` | — | Not initialized |
| `kurds_other_display` | — | Not initialized |
| `kurds_qol` | number | 100 |
| `labor_affairs_seen` | — | Not initialized |
| `labor_affairs_timer` | number | 0 |
| `labor_dissent` | — | Not initialized |
| `labor_goal` | — | Not initialized |
| `labor_goal_completed` | — | Not initialized |
| `labor_minister` | string | "Technocrat Minister of Labor" |
| `labor_minister_party` | string | "I" |
| `labour_rights_reform` | number | 0 |
| `land_distribution_due_tick` | number | 0 |
| `land_distribution_pending_stage` | number | 0 |
| `land_reform` | number | 0 |
| `land_reform_effect_applied` | boolean | false |
| `land_reform_policy_status` | — | Not initialized |
| `land_reform_progress` | number | 0 |
| `land_reform_status` | — | Not initialized |
| `landreform_done` | — | Not initialized |
| `largest_party` | string | "AP" |
| `largest_party_key` | string | "AP" |
| `last_advisor_action` | — | Not initialized |
| `last_cabinet_action` | — | Not initialized |
| `last_economy_month` | number | 23665 |
| `last_economy_year` | null | null |
| `last_local_election_month` | — | Not initialized |
| `last_local_election_week` | — | Not initialized |
| `last_local_election_year` | — | Not initialized |
| `leader_portrait` | — | Not initialized |
| `left_coalition` | — | Not initialized |
| `left_dissent` | — | Not initialized |
| `left_kemalists_dissent` | number | 20 |
| `left_kemalists_strength` | number | 37.64705882352941 |
| `left_kemalists_support` | number | 1 |
| `left_split` | number | 0 |
| `legalizee` | — | Not initialized |
| `leverage` | number | 95.33333333333333 |
| `leverage_points` | — | Not initialized |
| `lk_congress_seats` | — | Not initialized |
| `lk_q0_str` | — | Not initialized |
| `lk_q1_str` | — | Not initialized |
| `lk_strength_label` | — | Not initialized |
| `local_chp_seats_display` | — | Not initialized |
| `local_election_threshold` | number | 8 |
| `local_elections_held` | number | 0 |
| `local_largest_party_display` | — | Not initialized |
| `local_largest_party_key` | — | Not initialized |
| `local_results_lines` | — | Not initialized |
| `local_results_lines_text` | — | Not initialized |
| `local_seats_unallocated` | — | Not initialized |
| `local_second_party_display` | — | Not initialized |
| `local_second_party_key` | — | Not initialized |
| `local_threshold` | — | Not initialized |
| `local_total_municipalities_display` | — | Not initialized |
| `local_total_seats` | number | 67 |
| `lockout_promise` | number | 0 |
| `lokavtt` | number | 0 |
| `lower_tax_rates` | number | 0 |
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
| `macro_model` | object | Object (9 fields; see JSON) |
| `macro_mpc` | — | Not initialized |
| `macro_output_shock` | — | Not initialized |
| `macro_price_shock` | — | Not initialized |
| `macro_public_employment` | — | Not initialized |
| `macro_remittances` | — | Not initialized |
| `macro_requested_loan` | — | Not initialized |
| `macro_savings_rate` | — | Not initialized |
| `macro_world_demand` | — | Not initialized |
| `major_curriculum` | — | Not initialized |
| `majority_threshold` | number | 226 |
| `maternity` | — | Not initialized |
| `maternityy` | — | Not initialized |
| `media_timer` | number | 0 |
| `mhp_abstain_count` | — | Not initialized |
| `mhp_color` | — | Not initialized |
| `mhp_no` | — | Not initialized |
| `mhp_position` | — | Not initialized |
| `mhp_yes` | — | Not initialized |
| `middle_east_relation` | number | 45 |
| `military_policy_timer` | number | 0 |
| `military_reform` | number | 0 |
| `military_strength` | — | Not initialized |
| `minimum_wage_level` | number | 0 |
| `minimum_wage_status` | — | Not initialized |
| `minor_curriculum` | — | Not initialized |
| `minor_parties_version` | number | 1 |
| `minority_government` | number | 0 |
| `moderate_plan_adopted` | number | 0 |
| `moderate_plan_progress` | number | 0 |
| `moderate_plan_support` | number | 0 |
| `moderationn` | — | Not initialized |
| `mods_table` | — | Not initialized |
| `monarchyy` | — | Not initialized |
| `month` | number | 1 |
| `month_actions` | number | 0 |
| `month_activities` | — | Not initialized |
| `msp_abstain_count` | — | Not initialized |
| `msp_color` | — | Not initialized |
| `msp_no` | — | Not initialized |
| `msp_position` | — | Not initialized |
| `msp_yes` | — | Not initialized |
| `muezzinoglu_advisor` | — | Not initialized |
| `municipal_development` | — | Not initialized |
| `municipalities_controlled` | number | 21 |
| `municipality_control_level` | number | 1 |
| `municipality_timer` | number | 0 |
| `n_advisors` | number | 2 |
| `n_elections` | number | 0 |
| `national_coalition` | object | Object (11 fields; see JSON) |
| `national_unity_coalition` | number | 425 |
| `nationalism` | number | 80 |
| `nationalism_disp` | — | Not initialized |
| `nationalist_front_coalition` | — | Not initialized |
| `nationalist_front_strength` | number | 228 |
| `nationalization_adopted` | number | 0 |
| `nationalization_progress` | number | 0 |
| `nationalization_support` | number | 0 |
| `nationalize_budget` | number | 4 |
| `nationall` | number | 0 |
| `natural_resources_policy` | — | Not initialized |
| `newideas` | — | Not initialized |
| `next_election_month` | number | 10 |
| `next_election_time` | number | 22 |
| `next_election_year` | number | 1973 |
| `next_local_election_month` | number | 12 |
| `next_local_election_time` | number | 0 |
| `next_local_election_week` | number | 2 |
| `next_local_election_year` | number | 1973 |
| `no_confidence_against_chp` | number | 0 |
| `no_majority_elections` | number | 0 |
| `ohp_funding_due` | number | 0 |
| `ohp_funding_event_seen` | number | 0 |
| `ohp_investigations` | number | 0 |
| `ohp_strength` | number | 100 |
| `oil` | number | 0 |
| `oil_crisis_effect_applied` | — | Not initialized |
| `oil_effect_applied` | boolean | false |
| `oil_inflation_effect` | number | 0 |
| `ok_congress_seats` | — | Not initialized |
| `ok_strength_label` | — | Not initialized |
| `old_AP_r` | number | 46.5 |
| `old_CGP_r` | number | 6.5 |
| `old_DP_r` | number | 0 |
| `old_MHP_r` | number | 3 |
| `old_MSP_r` | number | 0 |
| `old_TIP_r` | number | 2.6 |
| `old_chp_r` | number | 27.3 |
| `old_demographics` | — | Not initialized |
| `old_other_r` | number | 14.1 |
| `onat_kit_restructuring` | number | 0 |
| `orthodox_kemalist_destruction` | number | 0 |
| `orthodox_kemalists_dissent` | number | 5 |
| `orthodox_kemalists_strength` | number | 32.94117647058823 |
| `orthodox_kemalists_support` | number | 2 |
| `other_abstain_count` | — | Not initialized |
| `other_color` | — | Not initialized |
| `other_local_seats` | number | 0 |
| `other_local_support` | number | 0 |
| `other_no` | — | Not initialized |
| `other_poll_votes` | — | Not initialized |
| `other_position` | — | Not initialized |
| `other_r` | number | 0 |
| `other_seats` | number | 0 |
| `other_votes` | — | Not initialized |
| `other_yes` | — | Not initialized |
| `pacifism` | number | 0 |
| `paksut_advisor` | number | 0 |
| `panarabb` | — | Not initialized |
| `paramilitary-name_militancy` | — | Not initialized |
| `paramilitary-name_strength` | — | Not initialized |
| `paramilitary_pressure_timer` | number | 0 |
| `parliamentary_abstain` | — | Not initialized |
| `parliamentary_no` | — | Not initialized |
| `parliamentary_passes` | — | Not initialized |
| `parliamentary_yes` | — | Not initialized |
| `parties` | array | Array (10 entries; see JSON) |
| `party_dissent` | — | Not initialized |
| `party_disunity_timer` | — | Not initialized |
| `party_leader_id` | string | "inonu" |
| `party_organizations_timer` | number | 0 |
| `party_secretary` | string | "Kırıkoğlu" |
| `party_secretary_id` | string | "kirikoglu" |
| `party_support_records` | array | Array (0 entries; see JSON) |
| `peoples_party` | — | Not initialized |
| `peoples_party_support` | number | 0 |
| `peoples_party_timer` | number | 0 |
| `peoples_sector_integrated` | — | Not initialized |
| `peoples_sector_program` | object | Object (3 fields; see JSON) |
| `peoples_sector_status` | — | Not initialized |
| `petty_bourgeoisie` | number | 7.716352850097574 |
| `petty_bourgeoisie_AP` | number | 37.10118871058516 |
| `petty_bourgeoisie_AP_display` | number | 38 |
| `petty_bourgeoisie_AP_normalized` | number | 37.70269552676481 |
| `petty_bourgeoisie_CGP` | number | 5.276469219963262 |
| `petty_bourgeoisie_CGP_display` | number | 5 |
| `petty_bourgeoisie_CGP_normalized` | number | 5.153887413823663 |
| `petty_bourgeoisie_DP` | number | 20.373891525416965 |
| `petty_bourgeoisie_DP_display` | number | 20 |
| `petty_bourgeoisie_DP_normalized` | number | 20.09398415075655 |
| `petty_bourgeoisie_IND` | number | 2.1432610990005054 |
| `petty_bourgeoisie_IND_display` | number | 2 |
| `petty_bourgeoisie_IND_normalized` | number | 2.0808465926301754 |
| `petty_bourgeoisie_KI` | number | 0 |
| `petty_bourgeoisie_MHP` | number | 2.960832853024704 |
| `petty_bourgeoisie_MHP_display` | number | 3 |
| `petty_bourgeoisie_MHP_normalized` | number | 2.872034279111645 |
| `petty_bourgeoisie_MP` | number | 0.3382398240076553 |
| `petty_bourgeoisie_MP_display` | number | 0 |
| `petty_bourgeoisie_MP_normalized` | number | 0.3321217824418992 |
| `petty_bourgeoisie_MSP` | number | 7.902309263574071 |
| `petty_bourgeoisie_MSP_display` | number | 8 |
| `petty_bourgeoisie_MSP_normalized` | number | 7.742778063569962 |
| `petty_bourgeoisie_SDP` | number | 0 |
| `petty_bourgeoisie_TBP` | number | 0.012469853884463119 |
| `petty_bourgeoisie_TBP_display` | number | 0 |
| `petty_bourgeoisie_TBP_normalized` | number | 0.01212546922146771 |
| `petty_bourgeoisie_TEP` | number | 0 |
| `petty_bourgeoisie_TIP` | number | 1.1752076097233848 |
| `petty_bourgeoisie_TIP_display` | number | 1 |
| `petty_bourgeoisie_TIP_normalized` | number | 1.1775518884455303 |
| `petty_bourgeoisie_TKP` | number | 0 |
| `petty_bourgeoisie_TSIP` | number | 0 |
| `petty_bourgeoisie_chp` | number | 22.71613004081984 |
| `petty_bourgeoisie_chp_display` | number | 23 |
| `petty_bourgeoisie_chp_normalized` | number | 22.8319748332343 |
| `petty_bourgeoisie_other` | — | Not initialized |
| `petty_bourgeoisie_other_display` | — | Not initialized |
| `petty_bourgeoisie_qol` | number | 100 |
| `pinnedCardsDescription` | string | "Party Leadership - an action is available." |
| `police_force` | number | 48 |
| `police_force_percent` | number | 92 |
| `police_loyalty` | number | 0.65 |
| `police_militancy` | number | 0.8 |
| `police_strength` | number | 60 |
| `police_strength_2` | — | Not initialized |
| `police_timer` | number | 0 |
| `poppy_campaign` | number | 0 |
| `poppy_harvestation` | number | 1 |
| `popular_front_coalition` | number | 384 |
| `president` | string | "Cevdet Sunay" |
| `presidential_powers` | number | 0 |
| `prime_minister` | string | "Nihat Erim" |
| `prime_minister_party` | string | "I" |
| `privacy_rights` | — | Not initialized |
| `pro_republic` | number | 86 |
| `pro_republic_disp` | — | Not initialized |
| `progressive_coalition` | — | Not initialized |
| `province_aggregate_mirror` | object | Object (77 fields; see JSON) |
| `province_cell_model_version` | number | 2 |
| `province_class_drivers` | — | Not initialized |
| `province_development` | — | Not initialized |
| `province_election_history` | array | Array (0 entries; see JSON) |
| `province_history_migrating` | — | Not initialized |
| `province_independent_factors` | object | Object (67 fields; see JSON) |
| `province_initial_parliament` | object | Object (10 fields; see JSON) |
| `province_investments` | — | Not initialized |
| `province_last_class_weights` | — | Not initialized |
| `province_model_enabled` | number | 1 |
| `province_model_version` | number | 1 |
| `province_party_roster` | — | Not initialized |
| `province_pools` | object | Object (67 fields; see JSON) |
| `province_population_total` | number | 38430221 |
| `province_preference_baseline` | — | Not initialized |
| `province_tendency_version` | — | Not initialized |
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
| `public_works_adopted` | number | 0 |
| `public_works_implemented` | number | 0 |
| `public_works_minister_party` | — | Not initialized |
| `public_works_support` | number | 0 |
| `q0_km_label` | — | Not initialized |
| `q0_km_str` | number | 2 |
| `q0_lk_label` | — | Not initialized |
| `q0_lk_str` | number | 4 |
| `q0_ok_label` | — | Not initialized |
| `q0_ok_str` | number | 2 |
| `q0_rk_label` | — | Not initialized |
| `q0_rk_str` | number | 1 |
| `q0_tw_label` | — | Not initialized |
| `q0_tw_str` | number | 3 |
| `q1_km_label` | — | Not initialized |
| `q1_km_str` | number | 1 |
| `q1_lk_label` | — | Not initialized |
| `q1_lk_str` | number | 4 |
| `q1_ok_label` | — | Not initialized |
| `q1_ok_str` | number | 2 |
| `q1_rk_label` | — | Not initialized |
| `q1_rk_str` | number | 1 |
| `q1_tw_label` | — | Not initialized |
| `q1_tw_str` | number | 2 |
| `q2_km_label` | — | Not initialized |
| `q2_km_str` | number | 0 |
| `q2_lk_label` | — | Not initialized |
| `q2_lk_str` | number | 1 |
| `q2_ok_label` | — | Not initialized |
| `q2_ok_str` | number | 2 |
| `q2_rk_label` | — | Not initialized |
| `q2_rk_str` | number | 1 |
| `q2_tw_label` | — | Not initialized |
| `q2_tw_str` | number | 1 |
| `q3_km_label` | — | Not initialized |
| `q3_km_str` | number | 1 |
| `q3_lk_label` | — | Not initialized |
| `q3_lk_str` | number | 3 |
| `q3_ok_label` | — | Not initialized |
| `q3_ok_str` | number | 3 |
| `q3_rk_label` | — | Not initialized |
| `q3_rk_str` | number | 2 |
| `q3_tw_label` | — | Not initialized |
| `q3_tw_str` | number | 2 |
| `q4_km_label` | — | Not initialized |
| `q4_km_str` | number | 2 |
| `q4_lk_label` | — | Not initialized |
| `q4_lk_str` | number | 4 |
| `q4_ok_label` | — | Not initialized |
| `q4_ok_str` | number | 2 |
| `q4_rk_label` | — | Not initialized |
| `q4_rk_str` | number | 1 |
| `q4_tw_label` | — | Not initialized |
| `q4_tw_str` | number | 2 |
| `q5_km_label` | — | Not initialized |
| `q5_km_str` | number | 1 |
| `q5_lk_label` | — | Not initialized |
| `q5_lk_str` | number | 3 |
| `q5_ok_label` | — | Not initialized |
| `q5_ok_str` | number | 3 |
| `q5_rk_label` | — | Not initialized |
| `q5_rk_str` | number | 1 |
| `q5_tw_label` | — | Not initialized |
| `q5_tw_str` | number | 1 |
| `q6_km_str` | — | Not initialized |
| `radicalization` | number | 0 |
| `rahsan_advisor` | — | Not initialized |
| `raiders_banned` | number | 0 |
| `raiders_force` | — | Not initialized |
| `raiders_force_percent` | — | Not initialized |
| `raiders_formed` | number | 0 |
| `raiders_militancy` | number | 0.05 |
| `raiders_strength` | number | 30 |
| `raiders_strength_2` | — | Not initialized |
| `rally_timer` | number | 0 |
| `reformist_dissent` | — | Not initialized |
| `reformists_resigned` | number | 0 |
| `relations_with_the_army_available_time` | — | Not initialized |
| `religious_affairs_directorate_timer` | number | 0 |
| `religious_publications_compliant` | — | Not initialized |
| `religious_women_admitted` | — | Not initialized |
| `religious_women_recruitment` | — | Not initialized |
| `remnants_of_inonu_timer` | number | 0 |
| `resistt` | — | Not initialized |
| `resources` | number | 2 |
| `return_to_normalcy` | — | Not initialized |
| `right_coalition` | number | 268 |
| `right_kemalist_deal` | number | 0 |
| `right_kemalist_split` | number | 0 |
| `right_kemalists_dissent` | number | 10 |
| `right_kemalists_resign` | number | 0 |
| `right_kemalists_strength` | number | 14.11764705882353 |
| `right_kemalists_support` | number | 2 |
| `rk_congress_seats` | — | Not initialized |
| `rk_strength_label` | — | Not initialized |
| `rubicon_delegate_shift` | number | 0 |
| `rubicon_interpellation` | number | 0 |
| `rubicon_melen_join` | number | 0 |
| `rubicon_mode` | number | 1 |
| `rubicon_week` | number | 1 |
| `rural` | number | 42.58620328333263 |
| `rural_AP` | number | 39.01250284902249 |
| `rural_AP_display` | number | 40 |
| `rural_AP_normalized` | number | 39.660063063549046 |
| `rural_CGP` | number | 6.290376965514818 |
| `rural_CGP_display` | number | 6 |
| `rural_CGP_normalized` | number | 6.253043689353382 |
| `rural_DP` | number | 20.26181558242518 |
| `rural_DP_display` | number | 20 |
| `rural_DP_normalized` | number | 19.98043845032112 |
| `rural_IND` | number | 3.9841977907669985 |
| `rural_IND_display` | number | 4 |
| `rural_IND_normalized` | number | 3.858445003171957 |
| `rural_KI` | number | 0 |
| `rural_MHP` | number | 3.3072057219151776 |
| `rural_MHP_display` | number | 3 |
| `rural_MHP_normalized` | number | 3.2237222422567213 |
| `rural_MP` | number | 0.41527940014438625 |
| `rural_MP_display` | number | 0 |
| `rural_MP_normalized` | number | 0.4097597603339011 |
| `rural_MSP` | number | 8.256840767124327 |
| `rural_MSP_display` | number | 8 |
| `rural_MSP_normalized` | number | 8.116132916998906 |
| `rural_SDP` | number | 0 |
| `rural_TBP` | number | 0.022107925582469278 |
| `rural_TBP_display` | number | 0 |
| `rural_TBP_normalized` | number | 0.021448265143245524 |
| `rural_TEP` | number | 0 |
| `rural_TIP` | number | 0.7207759136439827 |
| `rural_TIP_display` | number | 1 |
| `rural_TIP_normalized` | number | 0.7207120200211682 |
| `rural_TKP` | number | 0 |
| `rural_TSIP` | number | 0 |
| `rural_chp` | number | 17.72889708386018 |
| `rural_chp_display` | number | 18 |
| `rural_chp_normalized` | number | 17.756234588850567 |
| `rural_land_reform_policy` | number | 0 |
| `rural_other` | — | Not initialized |
| `rural_other_display` | — | Not initialized |
| `rural_policy` | — | Not initialized |
| `rural_qol` | number | 100 |
| `sandbox_branch_id` | string | "" |
| `sandbox_cheats_used` | number | 0 |
| `satir_advisor` | number | 1 |
| `sav_advisor` | — | Not initialized |
| `save_autosave_calendar` | — | Not initialized |
| `science` | number | 0 |
| `science_bonus` | — | Not initialized |
| `sectarian_affairs_office_founded` | — | Not initialized |
| `selcuk_advisor` | — | Not initialized |
| `senate_state` | object | Object (5 fields; see JSON) |
| `shuffle_cabinet_timer` | number | 0 |
| `shuffle_leadership_timer` | number | 0 |
| `sim_prev_TIP_banned` | — | Not initialized |
| `sim_year` | — | Not initialized |
| `social_equal_pay` | — | Not initialized |
| `social_female_workforce` | — | Not initialized |
| `social_issues_state` | — | Not initialized |
| `social_welfare_timer` | — | Not initialized |
| `socialism` | number | 6 |
| `socialism_disp` | — | Not initialized |
| `socialist_international_member` | number | 0 |
| `socialist_left_formed` | number | 0 |
| `socialist_left_formed_last_election` | number | 0 |
| `socializations` | number | 0 |
| `soviet_relation` | number | 20 |
| `speculativee` | — | Not initialized |
| `spreadd` | — | Not initialized |
| `started` | number | 1 |
| `state_aliases_version` | number | 1 |
| `state_employees` | number | 5.20366323085071 |
| `state_employees_AP` | number | 28.220234414075577 |
| `state_employees_AP_display` | number | 29 |
| `state_employees_AP_normalized` | number | 28.645822163899222 |
| `state_employees_CGP` | number | 13.809028844306358 |
| `state_employees_CGP_display` | number | 14 |
| `state_employees_CGP_normalized` | number | 13.581857567291285 |
| `state_employees_DP` | number | 7.344352121448928 |
| `state_employees_DP_display` | number | 7 |
| `state_employees_DP_normalized` | number | 7.255250919042197 |
| `state_employees_IND` | number | 5.577575759624594 |
| `state_employees_IND_display` | number | 5 |
| `state_employees_IND_normalized` | number | 5.42935006926567 |
| `state_employees_KI` | number | 0 |
| `state_employees_MHP` | number | 2.7443314793320037 |
| `state_employees_MHP_display` | number | 3 |
| `state_employees_MHP_normalized` | number | 2.6737080407847493 |
| `state_employees_MP` | number | 0.5777638432482495 |
| `state_employees_MP_display` | number | 1 |
| `state_employees_MP_normalized` | number | 0.5728306361339238 |
| `state_employees_MSP` | number | 2.1079175017144407 |
| `state_employees_MSP_display` | number | 2 |
| `state_employees_MSP_normalized` | number | 2.0708199158583214 |
| `state_employees_SDP` | number | 0 |
| `state_employees_TBP` | number | 0.030931354788305762 |
| `state_employees_TBP_display` | number | 0 |
| `state_employees_TBP_normalized` | number | 0.03016171208743513 |
| `state_employees_TEP` | number | 0 |
| `state_employees_TIP` | number | 3.930977550458469 |
| `state_employees_TIP_display` | number | 4 |
| `state_employees_TIP_normalized` | number | 3.9442439095129385 |
| `state_employees_TKP` | number | 0 |
| `state_employees_TSIP` | number | 0 |
| `state_employees_chp` | number | 35.65688713100308 |
| `state_employees_chp_display` | number | 36 |
| `state_employees_chp_normalized` | number | 35.79595506612426 |
| `state_employees_other` | — | Not initialized |
| `state_employees_other_display` | — | Not initialized |
| `state_employees_qol` | number | 100 |
| `state_force` | number | 48 |
| `state_force_percent` | number | 92 |
| `state_paramilitary` | boolean | true |
| `state_paramilitary_high` | — | Not initialized |
| `state_paramilitary_highest` | number | 1 |
| `state_paramilitary_low` | — | Not initialized |
| `state_paramilitary_med` | — | Not initialized |
| `str_change_AP` | — | Not initialized |
| `str_change_CGP` | — | Not initialized |
| `str_change_DP` | — | Not initialized |
| `str_change_IND` | — | Not initialized |
| `str_change_KI` | — | Not initialized |
| `str_change_MHP` | — | Not initialized |
| `str_change_MP` | — | Not initialized |
| `str_change_MSP` | — | Not initialized |
| `str_change_SDP` | — | Not initialized |
| `str_change_TBP` | — | Not initialized |
| `str_change_TEP` | — | Not initialized |
| `str_change_TIP` | — | Not initialized |
| `str_change_TKP` | — | Not initialized |
| `str_change_TSIP` | — | Not initialized |
| `str_change_chp` | — | Not initialized |
| `str_change_other` | — | Not initialized |
| `strategy_res` | number | 0 |
| `strategy_socdem` | number | 0 |
| `strategy_socfas` | number | 0 |
| `strategy_timer` | number | 0 |
| `strategy_united` | number | 0 |
| `streetfighting_joever` | number | 0 |
| `streetfighting_timer` | number | 0 |
| `strike_term_seen` | — | Not initialized |
| `strike_unrest_risk` | — | Not initialized |
| `studentt` | — | Not initialized |
| `systemic_crisis_mode` | — | Not initialized |
| `tariffs` | number | 5 |
| `teacherr` | — | Not initialized |
| `third_worldists_color` | string | "#b31f3b" |
| `third_worldists_dissent` | number | 20 |
| `third_worldists_enabled` | number | 0 |
| `third_worldists_strength` | number | 0 |
| `third_worldists_support` | number | 0 |
| `thkpc_banned` | number | 1 |
| `thkpc_destroyed` | number | 0 |
| `thkpc_force` | number | 1 |
| `thkpc_force_percent` | number | 2 |
| `thkpc_militancy` | number | 0.5 |
| `thkpc_strength` | number | 2 |
| `thkpc_strength_2` | — | Not initialized |
| `tiger_1978_effect_applied` | boolean | false |
| `tiger_1979_effect_applied` | boolean | false |
| `tiger_1980_effect_applied` | boolean | false |
| `time` | number | 1 |
| `time_to_election` | — | Not initialized |
| `timers` | array | Array (53 entries; see JSON) |
| `tip_abstain_count` | — | Not initialized |
| `tip_color` | — | Not initialized |
| `tip_no` | — | Not initialized |
| `tip_position` | — | Not initialized |
| `tip_yes` | — | Not initialized |
| `tit_banned` | number | 0 |
| `tit_force` | number | 0.45 |
| `tit_force_percent` | number | 1 |
| `tit_investigated` | number | 0 |
| `tit_militancy` | number | 0.9 |
| `tit_strength` | number | 0.5 |
| `tit_strength_2` | — | Not initialized |
| `tkpml_banned` | number | 1 |
| `tkpml_force` | — | Not initialized |
| `tkpml_force_percent` | — | Not initialized |
| `tkpml_formed` | number | 0 |
| `tkpml_militancy` | number | 0.8 |
| `tkpml_strength` | number | 0.1 |
| `tkpml_strength_2` | — | Not initialized |
| `topuz_advisor` | — | Not initialized |
| `total_forces` | number | 51.95 |
| `total_municipalities` | number | 67 |
| `total_seats` | number | 450 |
| `trade_minister` | string | "Technocrat Minister of Trade" |
| `trade_minister_party` | string | "I" |
| `tradee` | — | Not initialized |
| `trans_rights` | — | Not initialized |
| `treatyy` | — | Not initialized |
| `tsk_pacified` | number | 0 |
| `tw_congress_seats` | — | Not initialized |
| `tw_strength_label` | — | Not initialized |
| `ugur_advisor` | — | Not initialized |
| `uk_attitude` | number | 45 |
| `understanding_enemy_timer` | — | Not initialized |
| `unemployed` | number | 6.782573831678929 |
| `unemployed_2` | — | Not initialized |
| `unemployment_insurance_seen` | number | 0 |
| `unemployment_insurance_threshold` | number | 10 |
| `unemployment_insurance_timer` | number | 0 |
| `unemployment_modifier` | number | 0 |
| `unemployment_score` | number | 0 |
| `unholy_coalition` | — | Not initialized |
| `union_reform` | string | "no" |
| `union_timer` | — | Not initialized |
| `union_visit_timer` | — | Not initialized |
| `unions_independent` | number | 0 |
| `university_freedom_status` | — | Not initialized |
| `university_prestige_level` | number | 0 |
| `university_prestige_status` | — | Not initialized |
| `upper_tax_rates` | number | 0 |
| `us_attitude` | number | 30 |
| `us_relation` | number | 45 |
| `use_decimals` | number | 1 |
| `ustundag_advisor` | — | Not initialized |
| `vergidilimii` | — | Not initialized |
| `vote_description` | — | Not initialized |
| `week` | number | 1 |
| `welfare` | number | 0 |
| `welfare_goal` | — | Not initialized |
| `welfare_goal_completed` | — | Not initialized |
| `west_relation` | number | 45 |
| `western_socialist_contacts` | number | 0 |
| `women` | — | Not initialized |
| `women_reform` | number | 0 |
| `womens_legal_status` | — | Not initialized |
| `womens_rights` | number | 0 |
| `womens_rights_timer` | number | 0 |
| `womens_workplace_status` | — | Not initialized |
| `workers` | number | 26.25542696869229 |
| `workers_AP` | number | 34.9647468358858 |
| `workers_AP_display` | number | 35 |
| `workers_AP_normalized` | number | 35.45492454091973 |
| `workers_CGP` | number | 3.892887861384329 |
| `workers_CGP_display` | number | 4 |
| `workers_CGP_normalized` | number | 3.788674929035856 |
| `workers_DP` | number | 9.224437599128834 |
| `workers_DP_display` | number | 9 |
| `workers_DP_normalized` | number | 9.0694821736057 |
| `workers_IND` | number | 3.8787182190822915 |
| `workers_IND_display` | number | 4 |
| `workers_IND_normalized` | number | 3.7657653579398773 |
| `workers_KI` | number | 0 |
| `workers_MHP` | number | 3.4528447912364637 |
| `workers_MHP_display` | number | 3 |
| `workers_MHP_normalized` | number | 3.332233365548012 |
| `workers_MP` | number | 0.5297064316161896 |
| `workers_MP_display` | number | 1 |
| `workers_MP_normalized` | number | 0.5228576020301973 |
| `workers_MSP` | number | 4.297559664037419 |
| `workers_MSP_display` | number | 4 |
| `workers_MSP_normalized` | number | 4.2070858363273755 |
| `workers_SDP` | number | 0 |
| `workers_TBP` | number | 0.022152887691952162 |
| `workers_TBP_display` | number | 0 |
| `workers_TBP_normalized` | number | 0.02155086914557826 |
| `workers_TEP` | number | 0 |
| `workers_TIP` | number | 4.674862859051512 |
| `workers_TIP_display` | number | 5 |
| `workers_TIP_normalized` | number | 4.6789749056972205 |
| `workers_TKP` | number | 0 |
| `workers_TSIP` | number | 0 |
| `workers_chp` | number | 35.06208285088521 |
| `workers_chp_display` | number | 35 |
| `workers_chp_normalized` | number | 35.15845041975047 |
| `workers_other` | — | Not initialized |
| `workers_other_display` | — | Not initialized |
| `workers_qol` | number | 100 |
| `working_rights_promise` | number | 0 |
| `workplace_democracy_status` | — | Not initialized |
| `workplace_safety_status` | — | Not initialized |
| `works_councils` | — | Not initialized |
| `works_program` | number | 0 |
| `yatirimm` | — | Not initialized |
| `year` | number | 1972 |
| `yearly_budget` | number | 0 |
| `yes` | — | Not initialized |
| `youth` | — | Not initialized |
