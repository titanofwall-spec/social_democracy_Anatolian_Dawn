/* Approved union decisions. Null entries remain inactive pending future design.
 * The inter-confederation score starts provisionally at 20 to express the
 * supplied "Rivalry" category; its numeric starting value and display bands
 * are implementation defaults, not historical membership measurements. */
(function(root){'use strict';
const config={
 // The DİSK congress date is provisional; change it here once established.
 dates:{disk_congress:[1973,1,1],union_opposition:[1972,2,2],sdsk_campaign:[1973,4,1],turkis_congress_begins:[1973,5,4],turkis_congress_continues:[1973,6,1],sdsk_future:[1973,6,2],socialist_fragmentation:[1972,2,3],socialist_elections:[1973,8,4],disk_endorsement1:[1973,9,1],turkis_endorsement:[1973,9,2]},
 initial:{diskStrength:.30,turkisRelations:20,interRelations:20},
 congress:{delegates:256,sdskBaseline:70,majority:129,investmentCost:2,delegatesPerInvestment:10,statuteRelations:80,workerSupport:10},
 electorate:{ruralPoints:1.6,aybarPoints:.5,baydarPoints:.15,boranPoints:.45,diskPoints:.6},
 sdskDepartureDiskStrength:.50,
 // Relationship gains and new costs approved in the conversation.
 actions:{
  reform:{cost:0,disk:10},meeting:{cost:0,disk:5,visit:'disk'},funding:{cost:1,disk:5,workers:3},municipalities:{cost:0,disk:5,diskStrength:5},
  turkis_meeting:{cost:0,turkis:5,visit:'turkis'},sdsk_support:{cost:2,investment:true},candidate_support:{cost:2,investment:true},
  union_contacts:{cost:1,turkis:8},cooperation:{cost:1,disk:6,turkis:6,inter:7},
  disk_cooperation:{cost:0,disk:8},turkis_cooperation:{cost:0,turkis:8},unification:null
 },
 future:{unificationRequirements:null,turkisEndorsementVotePoints:null,governmentCongressBonus:null,reformationRedistribution:null}
};
root.AnatolianUnionsConfig=config;if(typeof module!=='undefined')module.exports=config;
})(globalThis);
