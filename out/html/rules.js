// Shared simulation rules. Loaded before the compiled story in the browser.
// @ts-check
(function (/** @type {any} */ root) {
    'use strict';
    const partyPalette=root.AnatolianColorPalette||(typeof require==='function'?require('./'+'color-palette.js'):null);
    const partyColors=partyPalette.current.parties;
    const partyDisplayOrder=Object.freeze(['TKP','TEP','TSIP','TIP','SDP','KI','TBP','chp','CP','MP','CGP','AP','DP','MSP','MHP','IND']);
    /** Presentation order only: never reorder simulation or election inputs.
     * @param {string} a @param {string} b */
    function compareParties(a,b){
        var ai=partyDisplayOrder.indexOf(partyPalette.alias[a]||a),bi=partyDisplayOrder.indexOf(partyPalette.alias[b]||b);
        return (ai<0?partyDisplayOrder.length:ai)-(bi<0?partyDisplayOrder.length:bi);
    }
    /** @param {string[]} parties */
    function orderedParties(parties){return parties.slice().sort(compareParties);}
    /** @param {GameState} Q @param {string} party */
    function partyDisplayAvailable(Q,party){if(party==='CP')return !!Q.CP_formed;return ['TKP','TEP','TSIP','SDP'].indexOf(partyPalette.alias[party]||party)<0||!!Q.socialist_left_formed;}
    /** Sort a copy of the actual chart input, omitting parties that have not formed.
     * @param {any[]} data @param {GameState} [Q] */
    function orderPartySeats(data,Q){return data.filter(function(p){return (!Q||partyDisplayAvailable(Q,p.id))&&(typeof p.seats==='number'?Math.floor(p.seats)>0:p.seats.length>0);}).sort(function(a,b){return compareParties(a.id,b.id);});}


    /** @typedef {Record<string, any>} GameState */
    /** @typedef {{year?:number,inflation?:number,economic_growth?:number,unemployed?:number,industrial_production_index?:number,agricultural_production_index?:number,forex_pressure?:number,agricultural_product_prices?:number}} EconomyState */
    /** @param {unknown} value @param {number} [fallback] */
    function number(value, fallback) {
        return typeof value === 'number' && Number.isFinite(value) ? value : (fallback === undefined ? 0 : fallback);
    }
    /** @param {number} value @param {number} min @param {number} max */
    function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
    // Save migration: canonical properties own gameplay state. Old misspellings and
    // parallel names are imported only when the canonical value is absent, then removed.
    // Never overwrite a live canonical value with a stale legacy snapshot.
    /** @type {Record<string, string>} */
    var legacyStateAliases = {
        cgp_relation:'CGP_relation', cgp_seats:'CGP_seats', dp_seats:'DP_seats',
        mhp_seats:'MHP_seats', msp_seats:'MSP_seats', tip_seats:'TIP_seats',
        worker_chp:'workers_chp', chp_workers:'workers_chp', CHP_workers:'workers_chp',
        CHP_rural:'rural_chp', CHP_state_employees:'state_employees_chp',
        CHP_petty_bourgeoisie:'petty_bourgeoisie_chp',
        AP_rural:'rural_AP', AP_workers:'workers_AP',
        AP_state_employees:'state_employees_AP', AP_petty_bourgeoisie:'petty_bourgeoisie_AP',
        petty_bourgeoisie_mhp:'petty_bourgeoisie_MHP',
        petty_bourgeoisie_msp:'petty_bourgeoisie_MSP',
        democracy_status:'democracystatus',
        marxist_kemalists_dissent:'kemalist_marxists_dissent',
        I_government:'I_in_government',
        CHP_leader:'CHP_party_leader', AP_leader:'AP_party_leader',
        TIP_leader:'TIP_party_leader', CGP_leader:'CGP_party_leader',
        DP_leader:'DP_party_leader', MSP_leader:'MSP_party_leader',
        MHP_leader:'MHP_party_leader'
    };
    /** @param {GameState} Q */
    function migrateStateAliases(Q) {
        if (Q.rubicon_mode && Q.rubicon_week > 4) Q.rubicon_week = 4;
        if (Q.state_aliases_version === 1) return;
        Object.keys(legacyStateAliases).forEach(function(oldKey) {
            if (!Object.prototype.hasOwnProperty.call(Q, oldKey)) return;
            var canonical = legacyStateAliases[oldKey];
            if (Q[canonical] === undefined || Q[canonical] === null) Q[canonical] = Q[oldKey];
            delete Q[oldKey];
        });
        // These were redundant snapshots of the real production modifiers.
        for (var key of ['industrial_player_modifier','agricultural_player_modifier',
            'land_reform_level','natural_resources_level','workplace_democracy_level',
            'peoples_sector_level','workplace_safety_level','judicial_reform_level',
            'education_funding_level','education_curriculum_level','university_freedom_level',
            'womens_legal_level','womens_workplace_level']) delete Q[key];
        Q.state_aliases_version = 1;
    }
    /** @param {number} ratio */
    function agriculturalPriceStatus(ratio) {
        if (ratio > 1.20) return 'Very High';
        if (ratio >= 1.10) return 'High';
        if (ratio >= 0.90) return 'Sufficient';
        if (ratio >= 0.80) return 'Low';
        return 'Very Low';
    }
    /** Derive headline values; policy actions change the modifiers, never these results.
     * @param {GameState} Q */
    function refreshEconomy(Q) {
        migrateStateAliases(Q);
        if (!root.AnatolianMacro?.headlines(Q)) return;
        Q.agricultural_price_status = agriculturalPriceStatus(Q.agricultural_product_prices);
    }
    // Status labels are projections of completed policies, not independent mutable levels.
    // Keeping these calculations here prevents dashboard values from drifting from actions.
    /** @param {GameState} Q */
    function interiorPolicyStatuses(Q) {
        var level = function(/** @type {unknown} */ value) { return Math.max(0, number(value)); };
        var land = level(Q.landreform_done);
        var nationalized = (Q.ps_mines_nationalized ? 1 : 0) + (Q.ps_petrol_nationalized ? 1 : 0);
        var democracy = (Q.kitt ? 1 : 0) + (Q.ps_iyak_reformed ? 1 : 0);
        var safety = (Q.healthinspectionss ? 1 : 0) + (Q.ps_security ? 1 : 0);
        var justice = (Q.Amnesty ? 1 : 0) + (Q.moderationn ? 1 : 0) +
            (Q.resistt ? 1 : 0) + (Q.kmd_prosecutions ? 1 : 0);
        var schooling = (Q.halkegitimm ? 1 : 0) + (Q.koykentegitimm ? 1 : 0);
        var femaleWork = (Q.social_equal_pay ? 1 : 0) +
            (Q.maternityy || Q.guvenlikk ? 1 : 0);
        var people = Q.peoples_sector_integrated ? 2 :
            (Q.iyak_established || Q.ps_meyak_reformed ||
             Q.cooperative_umbrella_established || Q.cooperative_bank_founded ? 1 : 0);
        return {
            land_reform_status: land >= 6 ? 'Land Reform' : land > 0 ? 'Partial' : 'None',
            natural_resources_policy: ['Private', 'Mixed', 'Public'][nationalized],
            workplace_democracy_status: ['Absent', 'Limited', 'Strong'][democracy],
            peoples_sector_status: ['Non-existant', 'Growing', 'Robust'][people],
            workplace_safety_status: ['Dangerous', 'Improving', 'Safe'][safety],
            judicial_reform_status: justice >= 3 ? 'Progressive' : justice > 0 ? 'Reforming' : 'Reactionary',
            education_funding_status: ['Decrepit', 'Adequate', 'Generous'][schooling],
            education_curriculum_status: Q.curriculumm ? 'Progressive' : 'Rote',
            university_freedom_status: Q.studentt ? 'Semi-autonomous' : 'YÖK controlled',
            womens_legal_status: level(Q.legalizee) >= 2 ? 'Expanded Rights' :
                Q.legalizee ? 'Partial equality' : 'Restricted',
            womens_workplace_status: femaleWork >= 2 ? 'Broad Protection' :
                femaleWork > 0 ? 'Improving' : 'Discriminated'
        };
    }
    var weights = [0.20, 0.15, 0.25, 0.20, 0.10, 0.10];
    var factions = ['km', 'lk', 'ok', 'rk', 'tw'];
    var globalFactions = ['kemalist_marxists', 'left_kemalists', 'orthodox_kemalists', 'right_kemalists', 'third_worldists'];
    /** Pure quarter model, shared by simulation and displays. @param {GameState} Q */
    function factionModel(Q) {
        /** @type {Record<string, number>} */
        var bonuses = {km: 0, lk: 0, ok: 0, rk: 0, tw: 0};
        String(Q._advisor_factions || '').split(',').forEach(function (pair) {
            var parts = pair.split(':');
            if (Q[parts[0] + '_advisor'] === 1 && Object.prototype.hasOwnProperty.call(bonuses, parts[1])) bonuses[parts[1]] += 1;
        });
        /** @type {Record<string, boolean>} */
        var active = {km: true, lk: true, ok: !Q.orthodox_kemalist_destruction,
            rk: !Q.right_kemalist_split && !Q.right_kemalists_resign, tw: !!Q.third_worldists_enabled};
        /** @type {Record<string, number>} */
        var averages = {};
        /** @param {number} quarter @param {string} faction */
        function effective(quarter, faction) {
            return Math.max(0, number(Q['q' + quarter + '_' + faction + '_str']) + (quarter === 2 ? bonuses[faction] : 0));
        }
        factions.forEach(function (faction) {
            averages[faction] = weights.reduce(function (sum, weight, quarter) { return sum + weight * effective(quarter, faction); }, 0);
        });
        var total = factions.reduce(function (sum, faction) { return sum + (active[faction] ? averages[faction] : 0); }, 0);
        return {bonuses: bonuses, active: active, averages: averages, total: total, effective: effective};
    }
    /** @param {GameState} Q */
    function refreshFactions(Q) {
        var model = factionModel(Q);
        var dissent = 0;
        factions.forEach(function (faction, index) {
            var share = model.active[faction] && model.total > 0 ? 100 * model.averages[faction] / model.total : 0;
            Q[globalFactions[index] + '_strength'] = share;
            var factionDissent = clamp(number(Q[globalFactions[index] + '_dissent']), 0, 99);
            Q[globalFactions[index] + '_dissent'] = factionDissent;
            dissent += share * factionDissent / 10000;
        });
        Q.dissent = clamp(dissent, 0, 0.95);
        Q.dissent_percent = Q.dissent * 100;
    }
    /** Legacy faction gains are percentage points of party strength. Preserve quarter proportions.
     * @param {GameState} Q @param {string} faction @param {number} points */
    function adjustFactionStrength(Q, faction, points) {
        points = root.AnatolianCardActions?.advisorEffect?.(Q, points) ?? points;
        var model = factionModel(Q);
        if (!model.active[faction] || model.total <= 0) return;
        var current = model.averages[faction];
        var others = model.total - current;
        if (others <= 0) return;
        var targetShare = clamp(current / model.total + points / 100, 0, 0.999);
        var target = others * targetShare / (1 - targetShare);
        for (var quarter = 0; quarter < weights.length; quarter++) {
            var value = current > 0 ? model.effective(quarter, faction) * target / current : target;
            Q['q' + quarter + '_' + faction + '_str'] = value - (quarter === 2 ? model.bonuses[faction] : 0);
        }
        refreshFactions(Q);
    }
    var ministries = ['foreign', 'interior', 'justice', 'labor', 'defense', 'economic', 'finance', 'agriculture', 'education', 'trade', 'industrial'];
    var coalitionFlags = ['in_democratic_coalition', 'in_grand_coalition', 'in_left_front', 'in_popular_front', 'in_msp_coalition',
        'in_emergency_government', 'in_minority_government', 'in_unity_government', 'in_right_coalition', 'in_CHP_majority', 'CHP_toleration', 'CHP_caretaker'];
    /** Clear all cabinet ownership before a new formation or caretaker transition. @param {GameState} Q */
    function resetCabinet(Q) {
        root.AnatolianMinistryPassives?.resetCabinet(Q);
        delete Q.coalition_government; Q.DP_external_support=0;
        ['CHP', 'AP', 'TIP', 'MSP', 'MHP', 'CGP', 'CP', 'DP', 'I'].forEach(function (party) { Q[party + '_in_government'] = 0; });
        coalitionFlags.forEach(function (flag) { Q[flag] = 0; });
        ministries.forEach(function (ministry) { Q[ministry + '_minister_party'] = 'I'; Q[ministry + '_minister'] = 'Vacant'; });
        Q.prime_minister = 'Independent caretaker';
        Q.prime_minister_party = 'I';
        Q.coalition_dissent = 0;
        Q.minority_government = 0;
    }

    var kurdishParties=[{key:'TBP',name:'TBP',get color(){return partyColors['TBP'];}},{key:'MP',name:'MP',get color(){return partyColors['MP'];}},{key:'IND',name:'Independents',get color(){return partyColors['IND'];}},{key:'TKP',name:'TKP',get color(){return partyColors['TKP'];}},{key:'TSIP',name:'TSİP',get color(){return partyColors['TSIP'];}},{key:'TEP',name:'TEP',get color(){return partyColors['TEP'];}},{key:'SDP',name:'SDP',get color(){return partyColors['SDP'];}},{key:'KI',name:'Kurdish Independents',get color(){return partyColors['KI'];}}];
    /** @type {{id:string,name:string}[]} */
    var kurdishGroups=[];
    /** @type {Record<string,number>} */ var consciousPartyShares={chp:31,TIP:20,TKP:33,TSIP:6,TEP:5,SDP:5};
    var socialistMembers=['TKP','TSIP','TEP','SDP'];
    /** Calendar-based decline, with no render-time accumulation. @param {GameState} Q */
    function mpFactor(Q){var y=number(Q.year,1972),m=number(Q.month,1),w=number(Q.week,1);return clamp((1974+1/12-(y+(m-1+(w-1)/2)/12))/(4/12),0,1);}
    /** Retain raw voter totals while moving MP's lost support equally to AP and MHP. @param {GameState} Q @param {Record<string,number>} values */
    function mpVotes(Q,values){var out=Object.assign({},values),total=Object.values(out).reduce(function(a,b){return a+number(b);},0),old=number(out.MP);if(!Object.prototype.hasOwnProperty.call(out,'MP'))return out;out.MP=Math.min(old,total*.0069)*mpFactor(Q);var lost=old-out.MP;out.AP=number(out.AP)+lost/2;out.MHP=number(out.MHP)+lost/2;return out;}
    /**
     * Allocate seats using D'Hondt. Provincial elections can restrict
     * eligibility and award seats to the strongest list if none qualify.
     * @param {Record<string,number>} votes
     * @param {number} seats
     * @param {(party:string) => boolean} [eligible]
     * @param {boolean} [fallbackToLargest]
     */
    function dhondt(votes, seats, eligible, fallbackToLargest = false) {
        const parties = Object.keys(votes);
        const allocation = Object.fromEntries(parties.map(party => [party, 0]));
        let qualified = parties.filter(party => number(votes[party]) > 0 && (!eligible || eligible(party)));
        if (!qualified.length && fallbackToLargest) {
            qualified = parties.sort((a, b) => votes[b] - votes[a]).slice(0, 1);
        }
        for (let seat = 0; seat < seats && qualified.length; seat++) {
            let best = qualified[0];
            for (let i = 1; i < qualified.length; i++) {
                const party = qualified[i];
                const difference = votes[party] / (allocation[party] + 1) -
                    votes[best] / (allocation[best] + 1);
                if (difference > 0 || (difference === 0 && party.localeCompare(best) < 0)) best = party;
            }
            allocation[best]++;
        }
        return allocation;
    }

    /** @param {GameState} Q @param {{finish: (ui:any) => void}|undefined} music @param {any} ui */
    function exitRubicon(Q, music, ui) {
        if (!Q.rubicon_mode) return false;
        Q.rubicon_mode = 0;
        if (music) music.finish(ui);
        return true;
    }

    /** @param {GameState} Q @param {string} party */
    function partyAvailable(Q,party){if(party==='CP')return !!Q.CP_formed;if(party==='MP')return number(Q.year,1972)<1975||(number(Q.year)===1975&&number(Q.month,1)<2);return socialistMembers.indexOf(party)>=0?!!Q.socialist_left_formed:party==='KI'?!!(Q.kurdish_independents_unlocked||Q.Amnesty):true;}
    /** @param {GameState} Q */
    function consciousShares(Q){return Q.socialist_left_formed?consciousPartyShares:{chp:31,TIP:69};}
    /** @param {GameState} Q */
    function updatePartyAvailability(Q){
        if(Q.CP_formed&&!Q.parties.includes("CP"))Q.parties.push("CP");
        if(Q.Amnesty)Q.kurdish_independents_unlocked=1;
        Q.parties=Q.parties.filter(function(/** @type {string} */p){return p==='MP'||partyAvailable(Q,p);});
        socialistMembers.concat(['KI']).forEach(function(p){if(!partyAvailable(Q,p)){Q.classes.forEach(function(/** @type {string} */c){Q[c+'_'+p]=0;});['_poll_votes','_votes','_r','_seats','_local_seats','_local_support'].forEach(function(suffix){Q[p+suffix]=0;});}});
    }
    /** @param {GameState} Q */
    function replaceOthers(Q){
        if(Q.minor_parties_version===1)return;
        /** @type {string[]} */ var classes=Q.classes;
        /** @type {string[]} */ var parties=Q.parties.filter(function(/** @type {string} */p){return p!=='other';});
        /** @type {Record<string,number>} */ var targets={};
        /** @type {Record<string,Record<string,number>>} */ var cells={};
        var pool=0;parties.forEach(function(p){targets[p]=0;});
        classes.forEach(function(/** @type {string} */c){var weight=number(Q[c]);var total=Q.parties.reduce(function(/** @type {number} */n,/** @type {string} */p){return n+Math.max(0,number(Q[c+'_'+p]));},0)||100;cells[c]={};pool+=weight*Math.max(0,number(Q[c+'_other']))/total;parties.forEach(function(p){var v=weight*Math.max(0,number(Q[c+'_'+p]))/total;targets[p]+=v;cells[c][p]=v;});});
        var ind=Math.min(pool,2.5),remaining=pool-ind;targets.IND+=ind;targets.TBP+=remaining*1.1/1.8;targets.MP+=remaining*.7/1.8;
        classes.forEach(function(/** @type {string} */c){var w=number(Q[c]);cells[c].IND=c==='kurds'?0:Math.max(.001,number(Q[c+'_other']))*w;cells[c].TBP=w*(c==='alevis'?100:.05);cells[c].MP=Math.max(.000001,cells[c].AP);});
        for(var i=0;i<500;i++){
            parties.forEach(function(p){var sum=classes.reduce(function(/** @type {number} */n,/** @type {string} */c){return n+cells[c][p];},0);classes.forEach(function(/** @type {string} */c){cells[c][p]*=sum?targets[p]/sum:0;});});
            classes.forEach(function(/** @type {string} */c){var sum=parties.reduce(function(n,p){return n+cells[c][p];},0);parties.forEach(function(p){cells[c][p]*=sum?number(Q[c])/sum:0;});});
        }
        classes.forEach(function(/** @type {string} */c){var oldTotal=Q.parties.reduce(function(/** @type {number} */n,/** @type {string} */p){return n+Math.max(0,number(Q[c+'_'+p]));},0)||100;parties.forEach(function(p){Q[c+'_'+p]=number(Q[c])?cells[c][p]/number(Q[c])*oldTotal:0;});delete Q[c+'_other'];});
        // Preserve past parliamentary totals while replacing the retired catch-all.
        ['_r','_seats','_local_seats','_local_support'].forEach(function(suffix){var old=Math.max(0,number(Q['other'+suffix]));var tb=suffix.indexOf('seats')>=0?Math.round(old*1.1/4.3):old*1.1/4.3,mp=suffix.indexOf('seats')>=0?Math.round(old*.7/4.3):old*.7/4.3;Q['TBP'+suffix]=number(Q['TBP'+suffix])+tb;Q['MP'+suffix]=number(Q['MP'+suffix])+mp;Q['IND'+suffix]=number(Q['IND'+suffix])+old-tb-mp;Q['other'+suffix]=0;});
        if(Array.isArray(Q.election_records))Q.election_records.forEach(function(/** @type {Record<string,number>} */record){var old=number(record.other);record.TBP=number(record.TBP)+old*1.1/4.3;record.MP=number(record.MP)+old*.7/4.3;record.IND=number(record.IND)+old*2.5/4.3;delete record.other;});
        Q.parties=parties;Q.TBP_relation=number(Q.TBP_relation,70);Q.MP_relation=number(Q.MP_relation,10);Q.minor_parties_version=1;
    }
    /** Structural initialization only. No political parameter has automatic growth. @param {GameState} Q */
    function ensureKurdishIssue(Q){
        if(typeof Q.disk_endorsement==='string')Q.disk_endorsement=Q.disk_endorsement==='true';
        if(!Array.isArray(Q.parties)||!Array.isArray(Q.classes))return;
        if(typeof Q.eastern_crime!=='number')Q.eastern_crime=4;
        if(Q.kurdish_issue_version!==1){Q.kurdish_issue_version=1;Q.kurdish_issue_consciousness=.07;Q.kurdish_issue_radicalism=.02;Q.kurdish_issue_paramilitarism=0;Q.kurdish_population_weight=5;}
        Q.kurdish_issue_consciousness=clamp(number(Q.kurdish_issue_consciousness,.07),0,1);Q.kurdish_issue_radicalism=clamp(number(Q.kurdish_issue_radicalism,.02),0,1);Q.kurdish_issue_paramilitarism=clamp(number(Q.kurdish_issue_paramilitarism),0,1);
        Q.kurdish_population_weight=clamp(number(Q.kurdish_population_weight,5),0,100);Q.kurds=Q.kurdish_population_weight;
        kurdishParties.forEach(function(p){if(Q.parties.indexOf(p.key)<0)Q.parties.splice(Math.max(0,Q.parties.indexOf('other')),0,p.key);Q.classes.forEach(function(/** @type {string} */c){if(typeof Q[c+'_'+p.key]!=='number')Q[c+'_'+p.key]=0;});['_r','_seats','_local_seats'].forEach(function(suffix){if(typeof Q[p.key+suffix]!=='number')Q[p.key+suffix]=0;});});
        // Retired save fields are discarded; they never control the replacement model.
        replaceOthers(Q);
        updatePartyAvailability(Q);
        if(Array.isArray(Q.election_records))Q.election_records.forEach(function(/** @type {GameState} */record){kurdishParties.forEach(function(p){if(typeof record[p.key]!=='number')record[p.key]=0;});});
        Object.keys(Q).forEach(function(k){if(/^(?:pkk_|separatist_|ddkd_|language_rights|CHP_kurdish_attitude$|kurdish_political_|kurdish_radicalism$)/.test(k))delete Q[k];});
        if(typeof AnatolianProvinces!=='undefined')AnatolianProvinces.ensure(Q);
    }
    /** Pure nested population pools. @param {GameState} Q */
    function kurdishModel(Q){
        var consciousness=clamp(number(Q.kurdish_issue_consciousness,.07),0,1),radicalism=clamp(number(Q.kurdish_issue_radicalism,.02),0,1),paramilitarism=clamp(number(Q.kurdish_issue_paramilitarism),0,1);
        var radical=consciousness*radicalism,nonRadical=consciousness-radical,paramilitary=radical*paramilitarism;
        var populations=[36638465,37518611,38430221,39329533,40210234,41053126,41899984,42773298,43645306,44510429,45408815];var population=populations[clamp(Math.floor(number(Q.year,1970))-1970,0,10)];if(Q.province_model_version===1&&Q.province_model_enabled!==0)population=number(Q.province_population_total,population);var kurdishPopulation=population*clamp(number(Q.kurds,5),0,100)/100;
        return {consciousness:consciousness,radicalism:radicalism,paramilitarism:paramilitarism,radical:radical,nonRadical:nonRadical,paramilitary:paramilitary,population:population,kurdishPopulation:kurdishPopulation};
    }
    /** Pure voter shares. Raw Kurdish party preferences remain the nonpolitical baseline. @param {GameState} Q @param {string} demographic */
    function demographicShares(Q,demographic){
        /** @type {Record<string,number>} */ var raw={};
        /** @type {Record<string,number>} */ var shares={};
        /** @type {string[]} */ var parties=/** @type {string[]} */ (Q.parties);
        parties.forEach(function(p){raw[p]=Math.max(0,number(Q[demographic+'_'+p]));});
        if(Q.kurdish_issue_version===1&&Q.socialist_left_formed){var bloc=number(raw.TIP);raw.TIP=bloc*.20;[['TKP',.25],['TSIP',.25],['TEP',.10],['SDP',.20]].forEach(function(pair){raw[String(pair[0])]=number(raw[String(pair[0])])+bloc*Number(pair[1]);});}
        if(demographic==='kurds'){raw.KI=number(raw.KI)+number(raw.IND);raw.IND=0;}else{raw.IND=number(raw.IND)+number(raw.KI);raw.KI=0;}
        var participation=1,total=parties.reduce(function(n,p){return n+raw[p];},0);parties.forEach(function(p){shares[p]=total>0?100*raw[p]/total:0;});
        if(Q.kurdish_issue_version===1&&demographic==='kurds'){
            if(total===0)shares.MP=100;
            var model=kurdishModel(Q);parties.forEach(function(p){shares[p]*=1-model.consciousness;});
            var political=consciousShares(Q);orderedParties(Object.keys(political)).forEach(function(p){shares[p]=number(shares[p])+model.nonRadical*political[p];});if(partyAvailable(Q,'KI'))shares.KI=number(shares.KI)+model.radical*100;else{participation=1-model.radical;if(participation>0)parties.forEach(function(p){shares[p]/=participation;});}
        }
        return {raw:raw,shares:shares,participation:participation};
    }
    /** @param {GameState} Q */
    function kurdishIssueHtml(Q){
        var m=kurdishModel(Q),pct=function(/** @type {number} */v){return (100*v).toFixed(2)+'%';};
        var tip=function(/** @type {string} */label,/** @type {string} */description){return '<span class="mytooltip">'+label+'<span class="mytooltiptext">'+description+'</span></span>';};
        var html='<p>'+tip('Political Consciousness','The percentage of the Kurdish population politically aware of and actively concerned with its collective political, social and economic interests, through ethnic identity, class consciousness or broader ideological commitments.')+': '+pct(m.consciousness)+'</p>';
        html+='<p>'+tip('Radicalism','The percentage of politically conscious Kurds seeking changes to Turkey’s unitary structure, primarily an autonomous republic within Turkey. '+(partyAvailable(Q,'KI')?'This pool votes for Kurdish Independents.':'This pool currently has no electoral organization.'))+': '+pct(m.radicalism)+' of politically conscious Kurds.</p>';
        html+='<p>'+tip('Paramilitary Inclination','The general inclination of radical Kurdish politics toward paramilitary means.')+': '+pct(m.paramilitarism)+' of radical Kurds.</p>';
        html+='<h3>Non-radical political preferences</h3>';var political=consciousShares(Q);orderedParties(Object.keys(political)).forEach(function(p){html+='<div>'+(p==='chp'?'CHP':p==='TIP'?'TİP':p==='TSIP'?'TSİP':p)+': '+political[p]+'%</div>';});
        return html+(typeof AnatolianKurdishOrganizations!=='undefined'?AnatolianKurdishOrganizations.organizationHtml(Q):'');
    }

    /** @param {GameState} Q */
    function kurdishParamilitaryHtml(Q){
        return typeof AnatolianKurdishOrganizations!=='undefined'?AnatolianKurdishOrganizations.paramilitaryHtml(Q):'<p>Kurdish organization configuration unavailable.</p>';
    }
    /** @param {GameState} Q */
    function socialistPollHtml(Q){
        var keys=orderedParties(['TIP','TKP','TSIP','TEP','SDP']),total=keys.reduce(function(n,p){return n+number(Q[p+'_poll_votes']);},0);
        /** @type {Record<string,string>} */ var colors=partyColors;
        var rows=keys.map(function(p){var name=p==='TIP'?'TİP':p==='TSIP'?'TSİP':p;return '<span style="display:block;text-align:left;white-space:nowrap"><b style="color:'+colors[p]+'">'+name+'</b>: '+number(Q[p+'_poll_votes']).toFixed(3)+'%</span>';}).join('');
        return Q.socialist_left_formed?'<span class="mytooltip party-tooltip" style="color:'+partyColors.TIP+';font-weight:bold">Socialist Left<span class="mytooltiptext" style="width:max-content;max-width:none;padding:8px;text-align:left;border:1px solid var(--tooltip-border-color);border-radius:0;background-color:var(--tooltip-bg-color);box-shadow:3px 3px 6px rgba(0,0,0,.4)">'+rows+'</span></span>: '+total.toFixed(3)+'%':'<b style="color:'+partyColors.TIP+'">TİP</b>: '+number(Q.TIP_poll_votes).toFixed(3)+'%';
    }
    var otherPollParties=['MP','TBP','IND','KI'];
    /** @param {GameState} Q @param {string[]} [excluded] */
    function othersPollHtml(Q,excluded){
        /** @type {Record<string,string>} */ var colors=partyColors;
        /** @type {Record<string,string>} */ var labels={MP:'MP',TBP:'TBP',IND:'Independents',KI:'Kurdish Independents',TIP:'TİP',TKP:'TKP',TSIP:'TSİP',TEP:'TEP',SDP:'SDP'};
        var members=orderedParties(otherPollParties).filter(function(p){return !excluded||excluded.indexOf(p)<0;});
        var total=members.reduce(function(n,p){return n+number(Q[p+'_poll_votes']);},0);
        var row=function(/** @type {string} */p,/** @type {boolean} */indent){return '<span style="display:block;text-align:left;white-space:nowrap;'+(indent?'padding-left:12px;':'')+'"><b style="color:'+colors[p]+'">'+labels[p]+'</b>: '+number(Q[p+'_poll_votes']).toFixed(3)+'%</span>';};
        var content=members.filter(function(p){return partyAvailable(Q,p)&&(!Q.demographic_context||(Q.demographic_context==='kurds'?p!=='IND':p!=='KI'));}).map(function(p){return row(p,false);}).join('');
        return '<span class="mytooltip party-tooltip" style="color:'+partyColors.other+';font-weight:bold">Others<span class="mytooltiptext" style="width:max-content;max-width:none;padding:8px;text-align:left;border:1px solid var(--tooltip-border-color);border-radius:0;background-color:var(--tooltip-bg-color);box-shadow:3px 3px 6px rgba(0,0,0,.4)">'+content+'</span></span>: '+total.toFixed(3)+'%';
    }
    /** @type {Readonly<Record<string, string>>} */
    const partyFlagFiles = Object.freeze({
        CP: 'party-cp.png', CHP: 'party-chp.png', AP: 'party-ap.png', CGP: 'party-cgp.png', MGP: 'party-mgp.png',
        DP: 'party-dp.webp', MSP: 'party-msp.webp', MNP: 'mnp.png', MHP: 'MHP.png',
        TBP: 'party-tbp.png', MP: 'party-mp.webp', TIP: 'party-tip-early.svg', TKP: 'party-tkp.png',
        TSIP: 'party-tsip.png', TEP: 'party-tep.png', SDP: 'party-sdp.png'
    });
    // The artwork replaced files in place. A versioned URL invalidates cached copies.
    const partyFlagVersion = '9cf5f583';
    /** @param {string} name @param {boolean} [reopened] */
    function partyFlag(name, reopened = false) {
        const label = name.toUpperCase().replaceAll('İ', 'I');
        const key = label === 'GP' ? 'MGP' : label === 'SOCIALIST LEFT' ? 'TIP' : label;
        const file = key === 'TIP' && reopened ? 'party-tip-reopened.png'
            : Object.hasOwn(partyFlagFiles, key) ? partyFlagFiles[key] : '';
        return file ? 'img/' + file + '?v=' + partyFlagVersion : '';
    }
    /** Flag presentation for the sidebar; vote calculations and other reports stay shared.
     * @param {GameState} Q */
    function projectedPollsHtml(Q){
        var order=orderedParties(['chp','CP','AP','CGP','DP','TIP','TBP','MHP','MSP']);
        /** @type {Record<string,string>} */
        var names={chp:'CHP',CP:'CP',AP:'AP',CGP:partyName(Q,'CGP'),DP:'DP',TIP:'TİP',TBP:'TBP',MHP:'MHP',MSP:Q.MSP_name==='MSP'?'MSP':'MNP'};
        /** @type {Record<string,string>} */
        var social=['TIP'].concat(socialistMembers);
        var tiles=order.filter(function(p){return Q.parties.indexOf(p)>=0&&partyAvailable(Q,p);}).map(function(p){
            var bloc=p==='TIP'&&Q.socialist_left_formed;
            var value=bloc?social.reduce(function(total,k){return total+number(Q[k+'_poll_votes']);},0):number(Q[p+'_poll_votes']);
            var name=bloc?'Socialist Left':names[p],percent=value.toFixed(1)+'%';
            var flag=partyFlag(names[p],!!Q.socialist_left_formed);
            var flagHtml=flag?'<img src="'+flag+'" alt="'+name+'">':'<b style="color:'+(partyColors[p]||partyColors.other)+'">'+name+'</b>';
            var tooltip=typeof root.partyTooltipHtml==='function'?root.partyTooltipHtml(names[p]):name;
            if(bloc)tooltip='<b>Socialist Left</b>'+social.map(function(k){return '<br>'+(k==='TIP'?'TİP':k==='TSIP'?'TSİP':k)+': '+number(Q[k+'_poll_votes']).toFixed(1)+'%';}).join('');
            return '<div class="projected-poll-party" role="listitem" data-party="'+p+'"><span class="projected-poll-flag mytooltip party-tooltip" tabindex="0" aria-label="'+name+': '+percent+'">'+flagHtml+'<span class="mytooltiptext">'+tooltip+'</span></span><span class="projected-poll-percent">'+percent+'</span></div>';
        }).join('');
        return '<div class="projected-poll-grid" role="list" aria-label="Current voter preferences">'+tiles+'</div><div class="projected-poll-others">'+othersPollHtml(Q,['TBP'])+'</div>';
    }
    /** @param {GameState} Q @param {string} mode */
    function partyVoteRows(Q,mode){
        var suffix=mode==='polls'?'_poll_votes':'_r';
        /** @type {Record<string,string>} */ var names={chp:'CHP',AP:'AP',TIP:'TİP',TSIP:'TSİP',KI:'Kurdish Independents',IND:'Independents',CGP:partyName(Q,'CGP'),MSP:Q.MSP_name||'MNP',TBP:'TBP',MP:'MP'};
        /** @type {Record<string,string>} */ var colors=partyColors;
        var keys=Q.parties.filter(function(/** @type {string} */p){return p!=='other'&&partyAvailable(Q,p)&&(mode!=='polls'||(otherPollParties.indexOf(p)<0&&(!Q.socialist_left_formed||socialistMembers.indexOf(p)<0)));});
        var value=function(/** @type {string} */p){return p==='TIP'&&mode==='polls'&&Q.socialist_left_formed?['TIP','TKP','TSIP','TEP','SDP'].reduce(function(n,k){return n+number(Q[k+suffix]);},0):number(Q[p+suffix]);};
        keys.sort(compareParties);
        return keys.map(function(/** @type {string} */p){return '<div>'+(p==='TIP'&&mode==='polls'?socialistPollHtml(Q):'<b style="color:'+(colors[p]||((kurdishParties.find(function(k){return k.key===p;})||{}).color)||partyColors.other)+'">'+(names[p]||p)+'</b>: '+value(p).toFixed(3)+'%')+'</div>';}).join('')+(mode==='polls'?'<div>'+othersPollHtml(Q)+'</div>':'');
    }
    /** @param {GameState} Q @param {string} mode */
    function extraPartyRows(Q,mode){return kurdishParties.slice().sort(function(a,b){return compareParties(a.key,b.key);}).filter(function(p){return Q.parties.indexOf(p.key)>=0&&partyAvailable(Q,p.key)&&(mode!=='polls'||!Q.socialist_left_formed||p.key==='KI');}).map(function(p){var key=p.key,value=number(Q[key+(mode==='seats'?'_seats':mode==='results'?'_r':'_poll_votes')]);return '<div>'+p.name+': '+(mode==='seats'?value:value.toFixed(3)+'%')+'</div>';}).join('');}
    /** @param {GameState} Q */
    function extraPartyData(Q){return kurdishParties.slice().sort(function(a,b){return compareParties(a.key,b.key);}).filter(function(p){return Q.parties.indexOf(p.key)>=0&&partyAvailable(Q,p.key);}).map(function(p){return {id:p.key,legend:p.name,name:p.name,seats:number(Q[p.key+'_seats']),color:p.color};});}
    /** @param {GameState} Q */
    function demographicPollHtml(Q){
        var pair=function(/** @type {string} */label,/** @type {string} */value,wide=false){return '<div class="demographic-poll-item'+(wide?' demographic-poll-item-wide':'')+'"><span class="demographic-poll-party">'+label+'</span><span class="demographic-poll-value">'+value+'</span></div>';};
        var formatted=function(/** @type {string} */html,wide=false){var split=html.lastIndexOf(': ');return pair(html.slice(0,split),html.slice(split+2),wide);};
        return Q.classes.map(function(/** @type {string} */c){
        /** @type {Record<string,string>} */var labels={rural:'Rural',workers:'Workers',petty_bourgeoisie:'Petty bourgeoisie',state_employees:'State employees',capitalists:'Capitalists',alevis:'Alevis',kurds:'Kurdish population'};
        var q=Object.assign({},Q);q.demographic_context=c;Q.parties.forEach(function(/** @type {string} */p){q[p+'_poll_votes']=number(Q[c+'_'+p+'_display']);});
        var members=otherPollParties.filter(function(p){return partyAvailable(Q,p)&&(c==='kurds'?p!=='IND':p!=='KI');});otherPollParties.forEach(function(p){if(members.indexOf(p)<0)q[p+'_poll_votes']=0;});
        var main=orderedParties(Q.parties).filter(function(/** @type {string} */p){return partyAvailable(Q,p)&&otherPollParties.indexOf(p)<0&&socialistMembers.indexOf(p)<0;}).map(function(/** @type {string} */p){if(p==='TIP')return formatted(socialistPollHtml(q),!!Q.socialist_left_formed);return pair(p==='chp'?'CHP':p==='CGP'?Q.CGP_name:p==='MSP'?Q.MSP_name:p,number(q[p+'_poll_votes']).toFixed(3)+'%');});
        return '<section class="demographic-poll-group"><h3>'+labels[c]+'</h3><div class="demographic-poll-grid">'+main.join('')+formatted(othersPollHtml(q))+'</div></section>';
    }).join('');}

    /** Pure projection: retain the existing TIP ban and partial DISK endorsement transfer.
     * @param {GameState} Q @param {boolean} [polling] */
    function projectVotes(Q, polling) {
        if(typeof AnatolianProvinces!=='undefined'&&AnatolianProvinces.active(Q))return AnatolianProvinces.projectVotes(Q,!!polling);
        /** @type {string[]} */ var parties = Q.parties;
        /** @type {string[]} */ var classes = Q.classes;
        /** @type {Record<string, number>} */ var classShares = {};
        /** @type {Record<string, number>} */ var support = {};
        parties.forEach(function (party) { support[party] = 0; });
        classes.forEach(function (demographic) {
            var distribution=demographicShares(Q,demographic);distribution.shares=mpVotes(Q,distribution.shares);var total = parties.reduce(function (sum, party) { return sum + distribution.raw[party]; }, 0);
            parties.forEach(function (party) {
                var raw = distribution.raw[party];
                var share = distribution.shares[party];
                classShares[demographic + '_' + party] = share;
                var weight=number(Q[demographic]);if(Q.kurdish_issue_version===1&&classes.indexOf('kurds')>=0){var remaining=classes.filter(function(c){return c!=='kurds';}).reduce(function(n,c){return n+number(Q[c]);},0);weight=demographic==='kurds'?number(Q.kurdish_population_weight,5):(remaining?weight*(100-number(Q.kurdish_population_weight,5))/remaining:0);}support[party] += weight * (Q.old_demographics&&Q.kurdish_issue_version!==1?raw:share)*distribution.participation;
            });
        });
        if(Q.old_demographics&&Q.kurdish_issue_version!==1)support=mpVotes(Q,support);
        if(!polling&&Q.socialist_left_formed){['TKP','TSIP','TEP','SDP'].forEach(function(p){support.TIP+=support[p];support[p]=0;});}
        // A banned TIP abstains; only half its support transfers with DISK endorsement.
        var transfer = 0; // Socialist cooperation is represented by provincial cohorts.
        if (!polling && Q.TIP_banned) { support.chp += transfer; support.TIP = 0; }
        var totalSupport = parties.reduce(function (sum, party) { return sum + support[party]; }, 0);
        if (totalSupport <= 0) { support.IND = 1; totalSupport = 1; }
        /** @type {Record<string, number>} */ var fractions = {};
        parties.forEach(function (party) { fractions[party] = support[party] / totalSupport; });
        return {classShares: classShares, support: support, fractions: fractions, transfer: transfer};
    }
    /** Update derived polling/election fields, leaving demographic preferences intact. @param {GameState} Q */
    function refreshVotes(Q) {
        if(Q.started)ensureKurdishIssue(Q);
        var projection = projectVotes(Q);
        Object.keys(projection.classShares).forEach(function (key) {
            Q[key + '_normalized'] = projection.classShares[key]; Q[key + '_display'] = Math.round(projection.classShares[key]);
        });
        Q.parties.forEach(function (/** @type {string} */ party) {
            var decimal = Math.round(projection.fractions[party] * 1000) / 10;
            Q[party + '_support'] = projection.support[party];
            Q[party + '_normalized'] = projection.fractions[party];
            Q[party + '_votes_dec'] = decimal;
            Q[party + '_votes'] = Q.use_decimals ? decimal : Math.round(projection.fractions[party] * 100);
            Q[party + '_votes_disp'] = Q.use_decimals ? decimal : decimal.toFixed(1);
            Q[party + '_votes_display'] = Q[party + '_votes'];
        });
    }
    /** Polling reports preferences, independently of election bans. @param {GameState} Q */
    function refreshPolls(Q) {
        if(Q.started)ensureKurdishIssue(Q);
        var projection=projectVotes(Q,true);
        Q.parties.forEach(function(/** @type {string} */ party) {
            Q[party+'_poll_votes']=Math.round(projection.fractions[party]*100000)/1000;
        });
        Object.keys(projection.classShares).forEach(function(key) {
            Q[key+'_display']=Math.round(projection.classShares[key]*1000)/1000;
        });
        root.AnatolianNationalCoalition?.projectedResult(Q,projection.fractions.chp);
    }
    /** Automatic KMD pressure uses calendar months, independently of card draws.
     * Each prosecution removes 20 percentage points of risk and 0.2 pp of loss.
     * @param {GameState} Q @param {()=>number} random */
    function updateKmd(Q, random) {
        if (!Q.started || Q.game_over || Q.union_historical_simulation) return;
        var month = Q.year * 12 + Q.month - 1;
        if (!Number.isFinite(Q.kmd_next_effect_month)) Q.kmd_next_effect_month = month + 6;
        while (month >= Q.kmd_next_effect_month) {
            var due = Q.kmd_next_effect_month;
            Q.kmd_next_effect_month += 6;
            var prosecutions = clamp(Math.floor(number(Q.kmd_prosecutions)), 0, 5);
            var chance = (5 - prosecutions) / 5;
            var hit = chance > 0 && (chance === 1 || random() < chance);
            Q.kmd_last_effect = {month:due, chance:chance, voteLoss:hit ? chance : 0, hit:hit};
            if (hit) root.AnatolianProvinces.addPollingPoints(Q, -chance, true);
        }
    }
    /** @param {GameState} Q */
    function ensureSecurity(Q) {
        if(typeof Q.ohp_strength!=='number')Q.ohp_strength=100;
        Q.ohp_strength=clamp(Q.ohp_strength,20,100);
        if(typeof Q.ohp_investigations!=='number')Q.ohp_investigations=0;
    }
    /** @param {GameState} Q @param {string} group @param {boolean} initial */
    function securityAction(Q,group,initial) {
        ensureSecurity(Q);
        var farLeft=['thkpc','devyol','tkpml'].includes(group);
        if(!farLeft&&!['grey_wolves','raiders','tit'].includes(group))return false;
        if(group==='thkpc'&&Q.thkpc_destroyed)return false;
        if((group==='devyol'||group==='tkpml')&&!Q[group+'_formed'])return false;
        if(group==='raiders'&&!Q.raiders_formed)return false;
        if(initial&&group!=='tit'&&(number(Q[farLeft?'far_left_force_percent':'far_right_force_percent'])<35||Q[group+'_banned']))return false;
        if(initial&&group==='tit'&&Q.tit_investigated)return false;
        if(!initial&&!(group==='tit'?Q.tit_investigated:Q[group+'_banned']))return false;
        if(initial&&group==='tit'){Q.tit_investigated=1;Q.investigate_far_right=number(Q.investigate_far_right)+1;return true;}
        Q[group+'_strength']=Math.max(0,initial?number(Q[group+'_strength'])*.6:number(Q[group+'_strength'])-20);
        Q[group+'_militancy']=clamp(initial?number(Q[group+'_militancy'])*.65:number(Q[group+'_militancy'])-.03,0,1);
        if(initial)Q[group+'_banned']=1;
        return true;
    }
    /** @param {GameState} Q */
    function investigateUnderground(Q) {ensureSecurity(Q);if(Q.ohp_investigations>=4)return false;Q.ohp_investigations++;if(Q.ohp_investigations===4)Q.counter_guerilla_discovered=1;return true;}
    /** @param {GameState} Q */
    function ohpClampAvailable(Q) {ensureSecurity(Q);return Q.ohp_investigations>=4&&Q.ohp_strength>20&&(!Q.cyprus_embargo_applied||Q.ohp_funding_event_seen);}
    /** @param {GameState} Q */
    function clampOHP(Q) {if(!ohpClampAvailable(Q))return false;Q.ohp_strength=Math.max(20,Q.ohp_strength-20);Q.counter_guerilla_level=1;return true;}
    /** @param {GameState} Q @param {Record<string,number>} before */
    function scaleFarRightGrowth(Q,before) {ensureSecurity(Q);Object.keys(before).forEach(function(k){var delta=number(Q[k])-before[k];if(delta>0)Q[k]=before[k]+delta*Q.ohp_strength/100;});}
    /** @param {GameState} Q */
    function ohpFundingReady(Q) {return !!(Q.ohp_funding_due&&!Q.ohp_funding_event_seen&&Q.CHP_in_government&&!Q.cyprus_mode);}
    /** Resolve the persistent parliamentary identifier for current presentation. */
    function partyName(Q,key,full) {
        if(key!=='CGP'&&key!=='MGP')return key;
        var formed=typeof Q.CGP_formed!=='undefined'?!!Q.CGP_formed:!!Q.memorandum?.done?.ordinaryMerger;
        return full?(formed?'Cumhuriyetçi Güven Partisi (Republican Trust Party)':'Milli Güven Partisi (National Trust Party)'):(formed?'CGP':'MGP');
    }
    /** Plain prose only: never rewrite identifiers, CSS variables or save data. */
    function partyText(Q,text) {
        var name=partyName(Q,'CGP'),full=partyName(Q,'CGP',true);
        return String(text).replace(/(?:Cumhuriyetçi Güven Partisi|Milli Güven Partisi)\s*\((?:Republican Trust Party|National Trust Party)\)/g,full)
          .replace(/Cumhuriyetçi Güven Partisi|Milli Güven Partisi/g,name==='CGP'?'Cumhuriyetçi Güven Partisi':'Milli Güven Partisi')
          .replace(/Republican (?:Trust|Reliance) Party|National Trust Party/g,name==='CGP'?'Republican Trust Party':'National Trust Party')
          .replace(/\b(?:CGP|MGP)\b/g,name);
    }
    /** Restore party labels in old saves using formation-event visits, not the calendar.
     * @param {GameState} Q @param {Record<string, number>} [visits] */
    function refreshPartyNames(Q,visits) {
        migrateStateAliases(Q);
        visits=visits||{};
        if(typeof Q.CGP_formed==='undefined')Q.CGP_formed=visits['cgpformation.cgp']||Q.memorandum?.done?.ordinaryMerger?1:0;
        if(typeof Q.MSP_formed==='undefined')Q.MSP_formed=visits.msp_formation?1:0;
        Q.CGP_name=partyName(Q,'CGP');
        Q.CGP_full_name=partyName(Q,'CGP',true);
        Q.MSP_name=Q.MSP_formed?'MSP':'MNP';
        if(!Q.MSP_formed)Q.MSP_party_leader='Banned';
        else if(!Q.MSP_party_leader||Q.MSP_party_leader==='Banned')Q.MSP_party_leader='Süleyman Arif';
        Q.MSP_full_name=Q.MSP_formed?'Milli Selamet Partisi (National Salvation Party)':'Milli Nizam Partisi (National Order Party)';
    }
    root.AnatolianRules = {partyName:partyName,partyText:partyText,partyFlag: partyFlag, number: number, clamp: clamp, migrateStateAliases: migrateStateAliases, agriculturalPriceStatus: agriculturalPriceStatus, interiorPolicyStatuses: interiorPolicyStatuses, refreshEconomy: refreshEconomy, factionModel: factionModel,
        refreshFactions: refreshFactions, adjustFactionStrength: adjustFactionStrength, resetCabinet: resetCabinet, updateKmd: updateKmd,
        partyDisplayAvailable:partyDisplayAvailable,orderPartySeats:orderPartySeats,partyDisplayOrder:partyDisplayOrder,compareParties:compareParties,orderedParties:orderedParties,mpFactor:mpFactor,mpVotes:mpVotes,dhondt:dhondt,exitRubicon:exitRubicon,partyAvailable:partyAvailable,consciousShares:consciousShares,updatePartyAvailability:updatePartyAvailability,otherPollParties:otherPollParties,othersPollHtml:othersPollHtml,partyVoteRows:partyVoteRows,projectedPollsHtml:projectedPollsHtml,socialistPollHtml:socialistPollHtml,kurdishParamilitaryHtml:kurdishParamilitaryHtml,ensureKurdishIssue:ensureKurdishIssue,kurdishModel:kurdishModel,demographicShares:demographicShares,kurdishIssueHtml:kurdishIssueHtml,kurdishGroups:kurdishGroups,consciousPartyShares:consciousPartyShares,extraPartyRows:extraPartyRows,extraPartyData:extraPartyData,demographicPollHtml:demographicPollHtml,ensureSecurity:ensureSecurity,securityAction:securityAction,investigateUnderground:investigateUnderground,ohpClampAvailable:ohpClampAvailable,clampOHP:clampOHP,scaleFarRightGrowth:scaleFarRightGrowth,ohpFundingReady:ohpFundingReady,projectVotes: projectVotes, refreshVotes: refreshVotes, refreshPolls: refreshPolls, refreshPartyNames: refreshPartyNames};
    if (typeof module !== 'undefined' && module.exports) { module.exports = root.AnatolianRules; require('./' + 'macro-economy.js'); require('./' + 'data/province-data.js'); require('./' + 'provinces.js'); require('./' + 'national-coalition.js'); require('./' + 'senate.js'); require('./' + 'peoples-sector.js'); require('./' + 'social-issues.js'); require('./' + 'municipalities.js'); require('./' + 'card-actions.js'); require('./memorandum.js'); require('./presidency.js'); require('./unions.js'); }
}(typeof globalThis !== 'undefined' ? globalThis : window));


