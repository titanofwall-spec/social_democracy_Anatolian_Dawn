/* Only approved values belong here. Null entries are unresolved in the supplied
 * event specification, not zero-valued effects. They are recorded in save data
 * when reached so that they can be completed without changing event wiring. */
(function(root){
  'use strict';
  const config = {
    presidency: {
      armyInitial: 20, armyMinimum: 0, armyMaximum: 100,
      avciThreshold: 70,
      privateTalksApproval: 10, publicReassuranceApproval: 5,
      armyEffects: {gurler: 20, sunay: 10, koruturk: -5, avci: -10},
      // Provisional democracy effects supplied with the event instructions.
      democracyEffects: {gurler: -1, sunay: 1, koruturk: 3, avci: 3}
    },
    excludedDelegates: 160,
    revisedLawResources: 2,
    revisedLawApproval: 15,
    refusalCpApprovalThreshold: 47,
    strongCpVoteShare: 0.065,
    strongCpMinimumVoteShare: 0.05,
    strongCpMaximumVoteShare: 0.08,
    strongCpDeputies: 82,
    strongCpSenators: 20,
    smallCpVoteShare: 0.005,
    smallCpDeputies: 38,
    smallCpSenators: 16,
    congressTransfers: {
      interpellationFailure: {lk: -5, km: 2, ok: 3, rk: 0},
      interpellationSuccess: {lk: 15, km: 5, ok: -15, rk: -5},
      walkoutContinue: {lk: 14, km: 7, ok: -14, rk: -7},
      walkoutEnd: {lk: -8, km: -4, ok: 8, rk: 4}
    },
    ecevitRallyStrength: 0.25,
    memorandumAdvisors: {
      ecevitUses: 3, gunesUses: 3, satirUses: 4, eyubogluUses: 3,
      delegateTransfer: 5,
      inonuRelations: 5, republicanSocialistDissent: 5,
      leftKemalistDissent: 10, centristDissent: 7,
      grassrootsStrength: 1,
      // Separate from faction membership: ten speaker votes per net point.
      speakerPowerGain: 1, speakerVotesPerPoint: 10
    },
    // The two ballots are separate. The historical no-rally chair path is
    // 674/526 (within 670–680); this transfer makes its confidence vote 700/500.
    confidenceEcevitTransfer: 26,
    taluCooperation: {leftDissent: null, socialistDissent: null},
    developmentPlan: {dpSupportPoints: null},
    novemberStay: {chpSupportPoints: -1, leftDissent: null, socialistDissent: null},
    strongCp: {centristStrength: null, rightStrength: null, apRelation: null, mgpRelation: null, cpRelation: null}
  };
  root.AnatolianMemorandumConfig = config;
  if(typeof module !== 'undefined') module.exports = config;
})(globalThis);
