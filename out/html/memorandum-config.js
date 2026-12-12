/* Only approved values belong here. Null entries are unresolved in the supplied
 * event specification, not zero-valued effects. They are recorded in save data
 * when reached so that they can be completed without changing event wiring. */
(function(root){
  'use strict';
  const config = {
    excludedDelegates: 160,
    revisedLawResources: 2,
    revisedLawApproval: 15,
    refusalCpApprovalThreshold: 47,
    strongCpVoteShare: 0.065,
    strongCpDeputies: 82,
    strongCpSenators: 20,
    smallCpVoteShare: 0.005,
    smallCpDeputies: 38,
    smallCpSenators: 16,
    taluCooperation: {leftDissent: null, socialistDissent: null},
    developmentPlan: {dpSupportPoints: null},
    novemberStay: {chpSupportPoints: null, leftDissent: null, socialistDissent: null},
    strongCp: {centristStrength: null, rightStrength: null, apRelation: null, mgpRelation: null, cpRelation: null}
  };
  root.AnatolianMemorandumConfig = config;
  if(typeof module !== 'undefined') module.exports = config;
})(globalThis);
