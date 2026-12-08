(function(root){'use strict';
const managed=['economic_democracy','religious_affairs_directorate','kurdish_issue','municipalities','relations_with_the_army'];
// Scene IDs that intentionally share or use a differently named cooldown.
const timerAliases={municipalities:'municipality',intrapartyinfluence:'intraparty',remnantsofinonu:'remnants_of_inonu',komunizmlemucadeledernegi:'kmd',union_relations:'union',shuffle_leadership_pinned:'shuffle_leadership'};
const timerKey=id=>(timerAliases[id]||id)+'_timer';
const navigation=(id,title='')=>/\.navigation_return_/.test(id)||/^Return$/i.test(String(title))||/^(root|main|easy_discard|cancel_advisor_action)$/.test(id)||/\.(root|no|none|back|return|back_to_main|decline|easy_discard|cancel_advisor_action)$/.test(id)||/^(?:Take no action|We will not take|We (?:either )?won.t|Choosing not|Do nothing|Return to|Back to)/i.test(String(title));
function available(e,id,seen=new Set(),compile=e._cardCompile||e._compileChoices){if(seen.has(id)||navigation(id))return false;seen.add(id);const s=e.game.scenes[id];if(!s)return false;if(root.AnatolianCoalitions&&root.AnatolianCoalitions.reason(e.state.qualities,id))return false;if(id.includes('.')&&s.onArrival)return true;const children=(s.goTo||[]).filter(t=>t.id&&t.id.startsWith(id.split('.')[0]+'.')&&(!t.predicate||e._runPredicate(t.predicate)));if(children.length)return children.some(t=>available(e,t.id,new Set(seen),compile));if(s.options){const choices=compile.call(e,s)||[];return choices.some(c=>c.canChoose&&!navigation(c.id,c.title)&&available(e,c.id,new Set(seen),compile));}return !!s.onArrival;}
function install(e){root.AnatolianActionFinance.install(e);if(e._cardCompile)return;e._cardCompile=e._compileChoices;e._compileChoices=function(s){const choices=this._cardCompile(s)||[];/* RETURN_SAFETY_HAND_PRESERVATION_V1: Never mutate currentHands while rendering or returning to an is-hand scene. A drawn hand is player state. Deck offers still use available() to block exhausted cards. */if(!s.isDeck&&s.id!=='cabinet')return choices;return choices.filter(c=>!this.game.scenes[c.id]?.isCard||this.game.scenes[c.id]?.isPinnedCard||available(this,c.id));};const play=e.playCard;e.playCard=function(id){if(managed.includes(id)){const Q=this.state.qualities,hand=this.state.currentHands[this.state.sceneId]||[];const index=hand.findIndex(c=>c.id===id);Q.card_pending={id,origin:this.state.sceneId,card:hand[index],index,timer:Q[timerKey(id)]||0,actions:Q.month_actions||0};}return play.call(this,id);};}
function begin(e,id){install(e);const Q=e.state.qualities;if(Q.card_pending?.id!==id)Q.card_pending={id,timer:Q[timerKey(id)]||0,actions:Q.month_actions||0};}
function back(e){const Q=e.state.qualities,p=Q.card_pending;if(!p)return;if(Q[timerKey(p.id)]!==undefined)Q[timerKey(p.id)]=p.timer;Q.month_actions=p.actions;if(p.card&&p.origin){const hand=e.state.currentHands[p.origin]||(e.state.currentHands[p.origin]=[]);if(!hand.some(c=>c.id===p.id))hand.splice(p.index??hand.length,0,p.card);}delete Q.card_pending;}
function commit(Q){delete Q.card_pending;}
// Advisor menus are provisional until an actual action is chosen.
function beginAdvisor(e,id){const Q=e.state.qualities;backAdvisor(e);const keys=['advisor_action_timer','last_advisor_action','month_actions','economic_minister','economic_minister_party',timerKey(id)];const values={};for(const key of keys)values[key]={exists:Object.prototype.hasOwnProperty.call(Q,key),value:Q[key]};Q.advisor_pending={id,values,visits:e.state.visits[id]||0};}
function backAdvisor(e){const Q=e.state.qualities,p=Q.advisor_pending;if(!p)return false;for(const [key,saved]of Object.entries(p.values)){if(saved.exists)Q[key]=saved.value;else delete Q[key];}e.state.visits[p.id]=p.visits;delete Q.advisor_pending;if(Q.card_pending?.id===p.id)delete Q.card_pending;return true;}
function startAdvisorCooldown(Q,months=3){Q.advisor_action_timer=(Q.rubicon_mode && Q.CHP_party_leader !== "Ecevit")?1:months;Q.month_actions=Math.max(1,Q.month_actions||0);}
function commitAdvisor(Q){if(!Q.advisor_pending)return;startAdvisorCooldown(Q);delete Q.advisor_pending;}
// Shared definitions for player ministry actions only.
// effects:null marks policies awaiting the action-effects workbook. Fill effects,
// support and sets here; their existing scene predicates unlock them automatically.
const governmentPolicies=[
  {
    "id": "industrial_policy.elektronik",
    "flag": "electronicc",
    "label": "Electronics industry investment",
    "effects": {
      "growth_modifier": 1.5,
      "inflation_modifier": -1,
      "forex_pressure": -3,
      "forex_pressure_drift": -0.8,
      "unemployment_modifier": -0.5,
      "electronicc": 1,
      "industry_modifier": 5
    },
    "support": {},
    "sets": {}
  },
  {
    "id": "industrial_policy.demiryolu",
    "flag": "demiryoluu",
    "label": "Railway investment",
    "effects": {
      "growth_modifier": 1,
      "inflation_modifier": -2,
      "demiryoluu": 1,
      "industry_modifier": 5,
      "forex_pressure": -2,
      "forex_pressure_drift": -0.4
    },
    "support": {},
    "sets": {}
  },
  {
    "id": "agricultural_policy.hashas",
    "flag": "hashas_done",
    "label": "Legalized poppy cultivation",
    "effects": {
      "west_relation": -5
    },
    "support": {
      "rural": 3
    },
    "sets": {
      "hashas_done": 1
    }
  },
  {
    "id": "education_science.curriculum",
    "flag": "curriculumm",
    "label": "Curriculum reform",
    "effects": {
      "unemployment_modifier": -0.3,
      "growth_modifier": 0.3,
      "democracystatus": 3,
      "curriculumm": 1
    },
    "support": {
      "rural": 1,
      "petty_bourgeoisie": 3,
      "workers": 3,
      "alevis": 3,
      "kurds": 3
    },
    "sets": {}
  },
  {
    "id": "education_science.halkegitim",
    "flag": "halkegitimm",
    "label": "Adult education centres",
    "effects": {
      "halkegitimm": 1,
      "growth_modifier": 0.2
    },
    "support": {
      "rural": 1,
      "petty_bourgeoisie": 2,
      "workers": 4,
      "alevis": 3,
      "kurds": 3
    },
    "sets": {}
  },
  {
    "id": "agricultural_policy.raise_floor",
    "label": "Raise agricultural support prices",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "agricultural_policy.lower_floor",
    "label": "Lower agricultural support prices",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "agricultural_policy.input_subsidies",
    "label": "Subsidize fertilizer, seed and diesel",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "agricultural_policy.irrigation",
    "label": "Expand agricultural irrigation investment",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "agricultural_policy.mechanization",
    "label": "Support agricultural mechanization",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "agricultural_policy.extension",
    "label": "Expand agricultural education and extension services",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_consumer_protection",
    "label": "Selective import protection for consumer goods",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_fx_priority",
    "label": "Prioritize foreign exchange for capital goods and essential inputs",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_procurement",
    "label": "Long-term public procurement guarantees for domestic intermediate goods",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_target_sectors",
    "label": "Import-substitution target sectors and industrial licences",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_productivity",
    "label": "Audit costs and productivity in protected industry",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_vertical_integration",
    "label": "Vertically integrate intermediate-goods industries",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.isi_machinery",
    "label": "Develop domestic machinery and machine-tool production",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_sector_incentives",
    "label": "Sector incentives based on foreign exchange, employment and value added",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_export_credit",
    "label": "Export investment credit with employment guarantees",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_peoples_sector",
    "label": "Foreign-trade investment partnerships for the People's Sector",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_investment_agreements",
    "label": "Technology, capital and market investment agreements",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_transition",
    "label": "Gradual protection adjustment and workforce transition support",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_selective_substitution",
    "label": "Selective import substitution in export-ready sectors",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.dli_distribution",
    "label": "Income and ownership distribution in industrial transformation",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_incentives",
    "label": "Industrial-export incentive programme",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_input_exemption",
    "label": "Import exemptions for inputs used in export production",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_performance_credit",
    "label": "Credit and subsidies tied to export performance",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_exchange_rate",
    "label": "Maintain a competitive real exchange rate",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_markets",
    "label": "Mobilize sectors and orders in export markets",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_factories",
    "label": "New industrial plants serving foreign markets",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.eoi_investment_priority",
    "label": "Give exports priority in investment incentives",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.targeted_price_controls",
    "label": "Targeted price and cost inspections",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.anti_hoarding",
    "label": "Combat hoarding and monopolistic intermediaries",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.public_import_distribution",
    "label": "Import and distribute essential consumer goods through public bodies and cooperatives",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.essential_import_permits",
    "label": "Priority import permits for essential production inputs",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.exporter_support",
    "label": "Basic incentives for exporting producers",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.export_tax_rebates",
    "label": "Export tax rebates and easier letters of credit",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.interim_central_bank",
    "label": "Request an interim central-bank interest and credit-volume review",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.emergency_finance",
    "label": "Emergency external financing and short-term trade credit",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.emergency_import_limits",
    "label": "Emergency limits on consumer imports",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.exchange_payment_package",
    "label": "One-off exchange-rate adjustment and external payments package",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "economic_policy.imf_stabilization",
    "label": "IMF stand-by and fiscal stabilization package",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "education_science.free_university",
    "label": "Make higher education free",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "fiscal_policy.index_brackets",
    "label": "Adjust tax brackets for inflation",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "fiscal_policy.top_bracket",
    "label": "Introduce a new upper income-tax bracket",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "fiscal_policy.domestic_tax_shift",
    "label": "Shift from customs duties to domestic taxes",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "fiscal_policy.raise_direct",
    "label": "Increase direct taxes",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "fiscal_policy.lower_direct",
    "label": "Reduce direct taxes",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "industrial_policy.modernize_kit",
    "label": "Modernize state-owned enterprises",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "industrial_policy.industrial_zones",
    "label": "Establish organized industrial zones",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "industrial_policy.small_industry_sites",
    "label": "Establish small industrial estates",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "judiciary.election_reform",
    "label": "Electoral reform",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "judiciary.repeal_articles",
    "label": "Repeal Penal Code Articles 141, 142 and 163",
    "effects": null,
    "support": {},
    "sets": {}
  },
  {
    "id": "labor_affairs.general_strike",
    "label": "Introduce the right to a general strike",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6,
      "AP_relation": -15,
      "DP_relation": -15,
      "MSP_relation": -15,
      "MHP_relation": -15,
      "MP_relation": -15,
      "CGP_relation": -15,
      "CP_relation": -15
    },
    "support": {
      "workers": 8
    },
    "sets": {}
  },
  {
    "id": "labor_affairs.civil_service_unions",
    "label": "Legalize civil-service unions again",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6,
      "TIP_relation": 5,
      "TBP_relation": 5,
      "TKP_relation": 5,
      "TSIP_relation": 5,
      "TEP_relation": 5,
      "SDP_relation": 5,
      "AP_relation": -15,
      "DP_relation": -15,
      "MSP_relation": -15,
      "MHP_relation": -15,
      "MP_relation": -15,
      "CGP_relation": -15,
      "CP_relation": 15
    },
    "support": {
      "state_employees": 8
    },
    "sets": {
      "civil_servant_rights": 1
    }
  },
  {
    "id": "labor_affairs.civil_service_bargaining",
    "label": "Give civil servants collective bargaining and strike rights",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6,
      "TIP_relation": 5,
      "TBP_relation": 5,
      "TKP_relation": 5,
      "TSIP_relation": 5,
      "TEP_relation": 5,
      "SDP_relation": 5,
      "AP_relation": -5,
      "DP_relation": -5,
      "MSP_relation": -5,
      "MHP_relation": -5,
      "MP_relation": -5,
      "CGP_relation": -5,
      "CP_relation": 10
    },
    "support": {
      "state_employees": 4
    },
    "sets": {
      "civil_servant_rights": 2
    }
  },
  {
    "id": "labor_affairs.bag_kur",
    "label": "Expand Bağ-Kur coverage",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6,
      "TIP_relation": 5,
      "TBP_relation": 5,
      "TKP_relation": 5,
      "TSIP_relation": 5,
      "TEP_relation": 5,
      "SDP_relation": 5,
      "AP_relation": 5,
      "DP_relation": 5,
      "MSP_relation": 5,
      "MHP_relation": 5,
      "MP_relation": 5,
      "CGP_relation": 5,
      "CP_relation": 5
    },
    "support": {
      "petty_bourgeoisie": 5
    },
    "sets": {}
  },
  {
    "id": "labor_affairs.unemployment_insurance",
    "label": "Establish unemployment insurance",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6,
      "TIP_relation": 10,
      "TBP_relation": 10,
      "TKP_relation": 10,
      "TSIP_relation": 10,
      "TEP_relation": 10,
      "SDP_relation": 10,
      "AP_relation": -15,
      "DP_relation": -15,
      "MSP_relation": -15,
      "MHP_relation": -15,
      "MP_relation": -15,
      "CGP_relation": -15,
      "CP_relation": -15
    },
    "support": {
      "petty_bourgeoisie": 3,
      "workers": 3,
      "rural": 3
    },
    "sets": {
      "ps_secure_unemployment": 1
    }
  },
  {
    "id": "labor_affairs.agricultural_labor_law",
    "label": "Introduce an Agricultural Labour Act",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6,
      "TIP_relation": 5,
      "TBP_relation": 5,
      "TKP_relation": 5,
      "TSIP_relation": 5,
      "TEP_relation": 5,
      "SDP_relation": 5,
      "AP_relation": 5,
      "DP_relation": -5,
      "MSP_relation": 5,
      "MHP_relation": 5,
      "MP_relation": 5,
      "CGP_relation": 5,
      "CP_relation": 5
    },
    "support": {
      "rural": 6
    },
    "sets": {}
  },
  {
    "id": "labor_affairs.employment_service",
    "label": "Expand the employment-placement service",
    "effects": {
      "democracystatus": 3,
      "disk_relation": 6
    },
    "support": {},
    "sets": {}
  },
  {
    "id": "police.separatist_activity",
    "label": "Investigate separatist activities",
    "effects": {},
    "support": {},
    "sets": {}
  },
  {
    "id": "police.local_administration",
    "label": "Municipal and provincial administration reform",
    "effects": {},
    "support": {},
    "sets": {
      "municipal_administration_reformed": 1
    }
  },
  {
    "id": "womens_rights.family_planning",
    "label": "Expand family planning",
    "effects": {
      "democracystatus": 2,
      "MHP_relation": -15,
      "TIP_relation": 5,
      "TBP_relation": 5,
      "TKP_relation": 5,
      "TSIP_relation": 5,
      "TEP_relation": 5,
      "SDP_relation": 5
    },
    "support": {},
    "sets": {}
  },
  {
    "id": "womens_rights.employment_campaign",
    "label": "Campaign for women's employment",
    "effects": {
      "democracystatus": 1,
      "AP_relation": -2,
      "DP_relation": -2,
      "MSP_relation": -2,
      "MHP_relation": -2,
      "MP_relation": -2,
      "CGP_relation": -2
    },
    "support": {},
    "sets": {}
  },
  {
    "id": "womens_rights.civil_code",
    "label": "Reform the Civil Code",
    "effects": {
      "democracystatus": 8,
      "AP_relation": -15,
      "DP_relation": -15,
      "MSP_relation": -15,
      "MHP_relation": -15,
      "MP_relation": -15,
      "TIP_relation": 10,
      "TBP_relation": 10,
      "TKP_relation": 10,
      "TSIP_relation": 10,
      "TEP_relation": 10,
      "SDP_relation": 10,
      "CP_relation": 5
    },
    "support": {
      "workers": 1,
      "petty_bourgeoisie": 1,
      "state_employees": 1,
      "capitalists": 1,
      "rural": 1,
      "kurds": 1,
      "alevis": 1
    },
    "sets": {}
  },
  {
    "id": "economic_democracy.union_investment",
    "label": "Support productive investment by trade unions",
    "effects": {
      "disk_relation": 3
    },
    "support": {
      "workers": 1
    },
    "sets": {}
  },
  {
    "id": "economic_democracy.cooperative_management",
    "label": "Include cooperatives in the management of relevant public enterprises",
    "effects": {},
    "support": {
      "rural": 4
    },
    "sets": {
      "ps_cooperative_management": 1
    }
  },
  {
    "id": "economic_democracy.consumer_cooperatives",
    "label": "Expand consumer cooperatives",
    "effects": {},
    "support": {
      "workers": 1,
      "petty_bourgeoisie": 2
    },
    "sets": {}
  },
  {
    "id": "economic_democracy.priority_credit",
    "label": "Provide priority investment credit to the People's Sector",
    "effects": {},
    "support": {},
    "sets": {}
  }
];
// AD_POLICY_REPEATABILITY_V1: independent of authored policy effects and financial inputs.
const oneTimeGovernmentPolicies=new Set(["labor_affairs.bag_kur","labor_affairs.employment_service","labor_affairs.general_strike","labor_affairs.civil_service_unions","labor_affairs.civil_service_bargaining","labor_affairs.unemployment_insurance","labor_affairs.agricultural_labor_law","education_science.free_university","judiciary.election_reform","judiciary.repeal_articles","police.local_administration","economic_democracy.cooperative_management","womens_rights.civil_code"]);
function governmentPolicyEnacted(Q,id){return !!Q&&(!!Q.government_policy_enacted?.[id]||!!Q.action_finance?.commitments?.some(e=>e.scene===id));}
function labourPrerequisite(Q,id){
 if(id==='labor_affairs.civil_service_unions'&&!Q?.civil_service_constitution_amended)return 'We must first enact Constitutional Reform through the Justice Ministry.';
 if(id==='labor_affairs.civil_service_bargaining'&&!governmentPolicyEnacted(Q,'labor_affairs.civil_service_unions'))return 'We must first legalize civil-service unions.';
 return '';
}
// AD_POST_LABOUR_V1
function governmentPolicyReady(id,Q){if(id==='police.separatist_activity'&&Q&&!root.AnatolianKurdishOrganizations?.crackdownReady(Q))return false;return governmentPolicies.some(p=>p.id===id&&p.effects!==null)&&(!Q||(!labourPrerequisite(Q,id)&&(!oneTimeGovernmentPolicies.has(id)||!governmentPolicyEnacted(Q,id))));}
function governmentPolicyUnavailableText(Q,id){if(id==='police.separatist_activity'&&!root.AnatolianKurdishOrganizations?.crackdownReady(Q))return 'Armed personnel must constitute at least 3% of active Kurdish organization membership.';return oneTimeGovernmentPolicies.has(id)&&governmentPolicyEnacted(Q,id)?'We have already enacted this reform.':labourPrerequisite(Q,id)||'This policy is not available yet.';}
function applyGovernmentPolicy(Q,id,party='CHP'){
 // Non-CHP cabinets no longer execute player ministry actions.
 if(party!=='CHP'||labourPrerequisite(Q,id))return false;
 const p=governmentPolicies.find(p=>p.id===id);if(!p||p.effects===null)return false;
 if(oneTimeGovernmentPolicies.has(id)&&Q.government_policy_enacted?.[id])return false;
 if(id==='police.separatist_activity'&&!root.AnatolianKurdishOrganizations?.crackdown(Q))return false;
 if(id==='womens_rights.employment_campaign')Q.womens_employment_campaigns=root.AnatolianRules.number(Q.womens_employment_campaigns)+1;
 for(const [key,amount]of Object.entries(p.effects))Q[key]=root.AnatolianRules.number(Q[key])+amount;
 for(const [key,value]of Object.entries(p.sets))Q[key]=value;
 for(const [c,amount]of Object.entries(p.support))Q[c+'_chp']=root.AnatolianRules.number(Q[c+'_chp'])+amount;
 root.AnatolianRules.refreshEconomy(Q);
 if(oneTimeGovernmentPolicies.has(id))(Q.government_policy_enacted||={})[id]=true;
 return true;
}
const api={governmentPolicies,governmentPolicyReady,governmentPolicyUnavailableText,applyGovernmentPolicy,startAdvisorCooldown,beginAdvisor,backAdvisor,commitAdvisor,install,available,begin,back,commit,timerKey};root.AnatolianCardActions=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
