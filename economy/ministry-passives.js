/* Bakanlik_Basbakanlik_Pasif_Etkileri_Son.xlsx, Pasif Etkiler.
 * Coefficient records are [value, delay in months, ramp in months]. */
(function(root){
  'use strict';
  function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
  const profiles=freeze({
    "parties": {
      "Ekonomi": {
        "AP": {
          "a": [0.24243066705674687, 0, 12],
          "omegaN": [-0.008, 0, 12],
          "consflex": [-0.025, 0, 12],
          "invflex": [0.025, 0, 12],
          "xi": [7.267610562424897e-06, 24, 24]
        },
        "MHP": {
          "a": [0.3232408894089958, 0, 12],
          "omegaN": [-0.015, 0, 12],
          "consflex": [-0.05, 0, 12],
          "invflex": [0.05, 0, 12],
          "xi": [3.2300491388555094e-06, 24, 24]
        },
        "MSP": {
          "a": [0.40405111176124475, 0, 12],
          "omegaN": [-0.02, 0, 12],
          "consflex": [-0.07, 0, 12],
          "invflex": [0.08, 0, 12],
          "xi": [2.422536854141632e-06, 24, 24]
        },
        "DP": {
          "a": [0.20202555588062238, 0, 12],
          "omegaN": [-0.004, 0, 12],
          "consflex": [-0.015, 0, 12],
          "invflex": [0.02, 0, 12],
          "xi": [9.690147416566528e-06, 24, 24]
        },
        "CGP": {
          "a": [0.24243066705674687, 0, 12],
          "omegaN": [-0.01, 0, 12],
          "consflex": [-0.035, 0, 12],
          "invflex": [0.035, 0, 12],
          "xi": [5.6525859929971415e-06, 24, 24]
        }
      },
      "Maliye": {
        "AP": {
          "f": [0.1091071839202519, 0, 12],
          "gG": [0.14547624522700256, 0, 24],
          "spread": [-0.15547321475945935, 0, 12],
          "credit": [0.6737172639576573, 0, 12],
          "kappa": [0, 0, 12],
          "loan": [3.10126161557623, 0, 12]
        },
        "MHP": {
          "f": [0.14547624522700256, 0, 12],
          "gG": [0.2545834291472544, 0, 24],
          "spread": [-0.20729761967927915, 0, 12],
          "credit": [0.7773660737972967, 0, 12],
          "kappa": [0, 0, 12],
          "loan": [1.0337538718587433, 0, 12]
        },
        "MSP": {
          "f": [0.2545834291472544, 0, 12],
          "gG": [0.36369061306750633, 0, 24],
          "spread": [-0.4145952393585583, 0, 12],
          "credit": [1.2956101229954948, 0, 12],
          "kappa": [0, 0, 12],
          "loan": [2.0675077437174867, 0, 12]
        },
        "DP": {
          "f": [0.07273812261350128, 0, 12],
          "gG": [0.07273812261350128, 0, 24],
          "spread": [-0.25912202459909894, 0, 12],
          "credit": [0.8810148836369363, 0, 12],
          "kappa": [0, 0, 12],
          "loan": [2.5843846796468584, 0, 12]
        },
        "CGP": {
          "f": [-0.03636906130675064, 0, 12],
          "gG": [0.07273812261350128, 0, 24],
          "spread": [-0.10364880983963957, 0, 12],
          "credit": [0.46641964427837806, 0, 12],
          "kappa": [0, 0, 12],
          "loan": [2.0675077437174867, 0, 12]
        }
      },
      "Sanayi": {
        "AP": {
          "a": [0.2828357782328713, 0, 12],
          "E": [0.01454584002340481, 0, 12],
          "xi": [1.4535221124849794e-05, 24, 24],
          "subst": [0.0032300491388555096, 24, 24]
        },
        "MHP": {
          "a": [0.36364600058512025, 0, 12],
          "E": [0.009697226682269874, 0, 12],
          "xi": [6.460098277711019e-06, 24, 24],
          "subst": [0.004845073708283265, 24, 24]
        },
        "MSP": {
          "a": [0.5252664452896182, 0, 12],
          "E": [0.006464817788179917, 0, 12],
          "xi": [4.845073708283264e-06, 24, 24],
          "subst": [0.006460098277711019, 24, 24]
        },
        "DP": {
          "a": [0.24243066705674687, 0, 12],
          "E": [0.01454584002340481, 0, 12],
          "xi": [1.7765270263705303e-05, 24, 24],
          "subst": [0.0024225368541416323, 24, 24]
        },
        "CGP": {
          "a": [0.3232408894089958, 0, 12],
          "E": [0.01616204447044979, 0, 12],
          "xi": [9.690147416566528e-06, 24, 24],
          "subst": [0.004037561423569387, 24, 24]
        }
      },
      "Tarım": {
        "AP": {
          "a": [0.12121533352837344, 0, 12],
          "f": [0.07273812261350128, 0, 12],
          "xi": [4.037561423569387e-06, 24, 24],
          "ag": [0.28262929964985706, 24, 24],
          "agprice": [0.47279779698775826, 0, 12]
        },
        "MHP": {
          "a": [0.1454584002340481, 0, 12],
          "f": [0.07273812261350128, 0, 12],
          "xi": [3.2300491388555094e-06, 24, 24],
          "ag": [0.32300491388555097, 24, 24],
          "agprice": [0.3273215517607557, 0, 12]
        },
        "MSP": {
          "a": [0.1454584002340481, 0, 12],
          "f": [0.1091071839202519, 0, 12],
          "xi": [3.2300491388555094e-06, 24, 24],
          "ag": [0.28262929964985706, 24, 24],
          "agprice": [0.40005967437425705, 0, 12]
        },
        "DP": {
          "a": [0.20202555588062238, 0, 12],
          "f": [0.14547624522700256, 0, 12],
          "xi": [6.460098277711019e-06, 24, 24],
          "ag": [0.4037561423569387, 24, 24],
          "agprice": [0.6182740422147608, 0, 12]
        },
        "CGP": {
          "a": [0.1616204447044979, 0, 12],
          "f": [0.05819049809080102, 0, 12],
          "xi": [4.845073708283264e-06, 24, 24],
          "ag": [0.36338052812124483, 24, 24],
          "agprice": [0.2909524904540051, 0, 12]
        }
      },
      "Çalışma": {
        "AP": {
          "f": [0.02909524904540051, 0, 12],
          "gG": [0.1091071839202519, 0, 24],
          "j": [0.0005, 0, 12]
        },
        "MHP": {
          "f": [0.07273812261350128, 0, 12],
          "gG": [0.18184530653375316, 0, 24],
          "j": [0.001, 0, 12]
        },
        "MSP": {
          "f": [0.1091071839202519, 0, 12],
          "gG": [0.2182143678405038, 0, 24],
          "j": [0.0015, 0, 12]
        },
        "DP": {
          "f": [0.04364287356810076, 0, 12],
          "gG": [0.1091071839202519, 0, 24],
          "j": [0.0005, 0, 12]
        },
        "CGP": {
          "f": [0.07273812261350128, 0, 12],
          "gG": [0.18184530653375316, 0, 24],
          "j": [0.001, 0, 12]
        }
      },
      "Dışişleri": {
        "AP": {
          "loan": [1.550630807788115, 0, 12],
          "xi": [3.2300491388555094e-06, 24, 24]
        },
        "MHP": {
          "loan": [0.41350154874349737, 0, 12],
          "xi": [8.075122847138773e-07, 24, 24]
        },
        "MSP": {
          "loan": [0.8270030974869947, 0, 12],
          "xi": [1.6150245694277547e-06, 24, 24]
        },
        "DP": {
          "loan": [1.550630807788115, 0, 12],
          "xi": [3.2300491388555094e-06, 24, 24]
        },
        "CGP": {
          "loan": [1.240504646230492, 0, 12],
          "xi": [2.422536854141632e-06, 24, 24]
        }
      },
      "Millî Eğitim": {
        "AP": {
          "gG": [0.2545834291472544, 0, 24],
          "Eedu": [0.0032324088940899583, 60, 24]
        },
        "MHP": {
          "gG": [0.3273215517607557, 0, 24],
          "Eedu": [0.0024243066705674685, 60, 24]
        },
        "MSP": {
          "gG": [0.36369061306750633, 0, 24],
          "Eedu": [0.0016162044470449792, 60, 24]
        },
        "DP": {
          "gG": [0.2182143678405038, 0, 24],
          "Eedu": [0.0024243066705674685, 60, 24]
        },
        "CGP": {
          "gG": [0.36369061306750633, 0, 24],
          "Eedu": [0.004848613341134937, 60, 24]
        }
      },
      "Millî Savunma": {
        "AP": {
          "gG": [0.36369061306750633, 0, 24]
        },
        "MHP": {
          "gG": [0.6546431035215114, 0, 24]
        },
        "MSP": {
          "gG": [0.4364287356810076, 0, 24]
        },
        "DP": {
          "gG": [0.2909524904540051, 0, 24]
        },
        "CGP": {
          "gG": [0.4364287356810076, 0, 24]
        }
      },
      "İçişleri": {
        "AP": {
          "gG": [0.14547624522700256, 0, 24],
          "j": [0, 0, 12]
        },
        "MHP": {
          "gG": [0.40005967437425705, 0, 24],
          "j": [0, 0, 12]
        },
        "MSP": {
          "gG": [0.2182143678405038, 0, 24],
          "j": [0, 0, 12]
        },
        "DP": {
          "gG": [0.14547624522700256, 0, 24],
          "j": [0, 0, 12]
        },
        "CGP": {
          "gG": [0.2182143678405038, 0, 24],
          "j": [0, 0, 12]
        }
      },
      "Adalet": {
        "AP": {
          "gG": [0.05819049809080102, 0, 24]
        },
        "MHP": {
          "gG": [0.08728574713620152, 0, 24]
        },
        "MSP": {
          "gG": [0.07273812261350128, 0, 24]
        },
        "DP": {
          "gG": [0.05819049809080102, 0, 24]
        },
        "CGP": {
          "gG": [0.08728574713620152, 0, 24]
        }
      }
    },
    "primeMinisters": {
      "Nihat Erim": {
        "a": [0.35015310852575426, 0, 0],
        "f": [-0.7999999999989658, 0, 0],
        "gG": [0.1, 0, 24],
        "loan": [2, 0, 0],
        "xi": [4e-06, 0, 0],
        "money": [-3.74999999999995, 0, 0],
        "credit": [0.25, 0, 0],
        "spread": [0, 0, 0],
        "omegaN": [-0.004, 0, 0],
        "consflex": [-0.02, 0, 0],
        "invflex": [0.02, 0, 0],
        "E": [0.004, 0, 0]
      },
      "Ferit Melen": {
        "a": [0.40015310852575425, 0, 0],
        "f": [-0.8499999999989657, 0, 0],
        "gG": [0.05, 0, 24],
        "loan": [2.5, 0, 0],
        "xi": [5e-06, 0, 0],
        "money": [-3.99999999999995, 0, 0],
        "credit": [0.5, 0, 0],
        "spread": [0, 0, 0],
        "omegaN": [-0.003, 0, 0],
        "consflex": [-0.015, 0, 0],
        "invflex": [0.02, 0, 0],
        "E": [0.005, 0, 0]
      },
      "Naim Talu": {
        "a": [0.20015310852575424, 0, 0],
        "f": [-0.8999999999989656, 0, 0],
        "gG": [-0.1, 0, 24],
        "loan": [2, 0, 0],
        "xi": [5e-06, 0, 0],
        "money": [-4.24999999999995, 0, 0],
        "credit": [0, 0, 0],
        "spread": [0, 0, 0],
        "omegaN": [0, 0, 0],
        "consflex": [0, 0, 0],
        "invflex": [0.015, 0, 0],
        "E": [0.004, 0, 0]
      },
      "Sadi Irmak": {
        "a": [0.1, 0, 0],
        "f": [-0.25, 0, 0],
        "gG": [-0.15, 0, 24],
        "loan": [0, 0, 0],
        "xi": [0, 0, 0],
        "money": [-1, 0, 0],
        "credit": [0, 0, 0],
        "spread": [0, 0, 0],
        "omegaN": [0, 0, 0],
        "consflex": [0, 0, 0],
        "invflex": [0, 0, 0],
        "E": [0.002, 0, 0]
      },
      "Baykara": {
        "a": [0.15, 0, 0],
        "f": [-0.25, 0, 0],
        "gG": [-0.1, 0, 24],
        "loan": [1, 0, 0],
        "xi": [2e-06, 0, 0],
        "money": [-0.75, 0, 0],
        "credit": [0, 0, 0],
        "spread": [0, 0, 0],
        "omegaN": [0, 0, 0],
        "consflex": [0, 0, 0],
        "invflex": [0, 0, 0],
        "E": [0.004, 0, 0]
      },
      "AP": {
        "a": [0.15, 0, 0],
        "f": [0.05, 0, 0],
        "gG": [0.15, 0, 24],
        "loan": [0, 0, 0],
        "xi": [0, 0, 0],
        "money": [0, 0, 0],
        "credit": [0, 0, 0],
        "spread": [0, 0, 0],
        "omegaN": [0, 0, 0],
        "consflex": [0, 0, 0],
        "invflex": [0, 0, 0],
        "E": [0, 0, 0]
      }
    },
    "ministers": {
      "Erim Maliye Bakanı": {
        "f": [-0.1091071839202519, 0, 12],
        "gG": [-0.07273812261350128, 0, 24],
        "spread": [0, 0, 12],
        "credit": [0.25912202459909894, 0, 12],
        "kappa": [0, 0, 12],
        "loan": [1.550630807788115, 0, 12]
      },
      "Melen Maliye Bakanı": {
        "f": [-0.1091071839202519, 0, 12],
        "gG": [-0.07273812261350128, 0, 24],
        "spread": [0, 0, 12],
        "credit": [0.3627708344387385, 0, 12],
        "kappa": [0, 0, 12],
        "loan": [2.0675077437174867, 0, 12]
      },
      "Teknokrat Ekonomi Bakanı": {
        "a": [0.09697226682269873, 0, 12],
        "omegaN": [-0.002, 0, 12],
        "consflex": [0, 0, 12],
        "invflex": [0.02, 0, 12],
        "xi": [4.845073708283264e-06, 24, 24]
      },
      "Teknokrat Tarım Bakanı": {
        "a": [0.08081022235224895, 0, 12],
        "f": [0, 0, 12],
        "xi": [3.2300491388555094e-06, 24, 24],
        "ag": [0.32300491388555097, 24, 24],
        "agprice": [0, 0, 12]
      },
      "Teknokrat Dışişleri Bakanı": {
        "loan": [1.550630807788115, 0, 12],
        "xi": [2.422536854141632e-06, 24, 24]
      },
      "Teknokrat İçişleri Bakanı": {
        "gG": [0.07273812261350128, 0, 24],
        "j": [0, 0, 12]
      },
      "Teknokrat Adalet Bakanı": {
        "gG": [0.03636906130675064, 0, 24]
      },
      "Melen Millî Eğitim Bakanı": {
        "gG": [0.14547624522700256, 0, 24],
        "Eedu": [0.004848613341134937, 60, 24]
      },
      "Teknokrat Millî Savunma Bakanı": {
        "gG": [0.1091071839202519, 0, 24]
      },
      "Teknokrat Çalışma Bakanı": {
        "f": [0, 0, 12],
        "gG": [0.03636906130675064, 0, 24],
        "j": [0.0005, 0, 12]
      },
      "Erim Millî Eğitim Bakanı": {
        "gG": [0.14547624522700256, 0, 24],
        "Eedu": [0.004040511117612448, 60, 24]
      },
      "Teknokrat Sanayi Bakanı": {
        "a": [0.161620445, 0, 12],
        "E": [0.016162044, 0, 12],
        "xi": [8.075e-06, 24, 24],
        "subst": [0.002422537, 24, 24]
      }
    }
  });
  const offices=freeze({
    economic: {label:'Ekonomi',technocrat:'Teknokrat Ekonomi Bakanı'},
    finance: {label:'Maliye',erim:'Erim Maliye Bakanı',melen:'Melen Maliye Bakanı'},
    industrial: {label:'Sanayi',technocrat:'Teknokrat Sanayi Bakanı'},
    agriculture: {label:'Tarım',technocrat:'Teknokrat Tarım Bakanı'},
    labor: {label:'Çalışma',technocrat:'Teknokrat Çalışma Bakanı'},
    foreign: {label:'Dışişleri',technocrat:'Teknokrat Dışişleri Bakanı'},
    education: {label:'Millî Eğitim',erim:'Erim Millî Eğitim Bakanı',melen:'Melen Millî Eğitim Bakanı'},
    defense: {label:'Millî Savunma',technocrat:'Teknokrat Millî Savunma Bakanı'},
    interior: {label:'İçişleri',technocrat:'Teknokrat İçişleri Bakanı'},
    justice: {label:'Adalet',technocrat:'Teknokrat Adalet Bakanı'}
  });
  // Annual percentages/percentage points remain in their original units.
  // loan is already million USD per month; j is already percentage points per month.
  const inputFields=freeze({
    a:'savingsRate',f:'fiscalContribution',gG:'governmentTargetBonus',
    loan:'longLoanBonus',xi:'exportCapacityPassive',money:'moneyPolicy',
    credit:'creditPolicy',spread:'lendingSpread',omegaN:'finalPriorityDelta',
    consflex:'consumptionImportAdjustment',invflex:'investmentImportAdjustment',
    E:'investmentEfficiencyBonus',Eedu:'investmentEfficiencyBonus',
    ag:'agriculturalProductivity',agprice:'agriculturalPriceGrowth',
    j:'publicEmployment',subst:'importSubstitution'
  });
  const keys=[...Object.keys(inputFields),'kappa'];
  const officeTitles={economic:'Trade',finance:'Finance',industrial:'Industry',agriculture:'Agriculture',
    labor:'Labor',foreign:'Foreign Affairs',education:'National Education',defense:'National Defense',
    interior:'Interior',justice:'Justice'};
  function historicalAppointments(name){
    if(!['Nihat Erim','Ferit Melen','Naim Talu'].includes(name))return null;
    const talu=name==='Naim Talu',prefix=name==='Nihat Erim'?'Erim':'Melen';
    return Object.fromEntries(Object.entries(offices).map(([office,definition])=>{
      const owner=talu?(['foreign','interior','justice'].includes(office)?'I':office==='defense'?'CGP':'AP'):'I';
      const special=!talu&&(name==='Nihat Erim'?definition.erim:definition.melen);
      const minister=special?prefix+"'s "+officeTitles[office]+' Minister':
        owner==='I'?'Technocrat Minister of '+officeTitles[office]:owner+' Minister of '+officeTitles[office];
      return [office,{owner,minister}];
    }));
  }
  function assignCabinet(Q,name){
    const appointments=historicalAppointments(name);
    if(!appointments)throw new Error('Unknown historical cabinet: '+name);
    resetCabinet(Q);
    Q.prime_minister=name;Q.prime_minister_party=name==='Ferit Melen'?'CGP':'I';
    Q.I_in_government=1;
    if(name==='Ferit Melen'||name==='Naim Talu')Q.CGP_in_government=1;
    if(name==='Naim Talu')Q.AP_in_government=1;
    for(const [office,{owner,minister}]of Object.entries(appointments)){
      Q[office+'_minister_party']=owner;Q[office+'_minister']=minister;
    }
    // The game represents the Trade portfolio as economic in its economy module.
    Q.trade_minister_party=Q.economic_minister_party;Q.trade_minister=Q.economic_minister;
  }
  const own=(object,key)=>Object.hasOwn(object,key);
  function resolve(source){
    let profile=profiles;
    for(const key of source||[]){
      if(!profile||!own(profile,key))return null;
      profile=profile[key];
    }
    return profile;
  }
  function validate(profile){
    for(const [key,record]of Object.entries(profile)){
      if(!keys.includes(key)||!Array.isArray(record)||record.length!==3||
        !record.every(Number.isFinite)||record[1]<0||record[2]<0)
        throw new Error('Invalid ministry coefficient: '+key);
      // The workbook retains a zero placeholder for a retired coefficient.
      if(key==='kappa'&&record[0]!==0)throw new Error('Nonzero kappa has no equation in the current economy.');
    }
  }
  for(const ministries of Object.values(profiles.parties))Object.values(ministries).forEach(validate);
  Object.values(profiles.primeMinisters).forEach(validate);
  Object.values(profiles.ministers).forEach(validate);

  function party(value,Q){
    const name=String(value||'').trim();
    return name&&['MGP','GP','CGP',Q.CGP_name].includes(name)?'CGP':name;
  }
  function date(Q){
    const fraction=Q.rubicon_mode?(Math.max(1,Q.rubicon_week||1)-1)/4:
      (Math.max(1,Q.week||1)-1)/2;
    return (Q.year-1972)*12+Q.month-1+fraction;
  }
  function premier(Q){
    if(party(Q.prime_minister_party,Q)==='CHP')return null;
    const name=String(Q.prime_minister||'').trim();
    if(/Baykara/.test(name))return 'Baykara';
    if(own(profiles.primeMinisters,name))return name;
    return party(Q.prime_minister_party,Q)==='AP'?'AP':null;
  }
  function cabinet(Q){
    const result={},pm=premier(Q),technical=pm&&pm!=='AP';
    if(pm)result.primeMinister={id:'pm:'+pm,source:['primeMinisters',pm]};
    for(const [office,definition]of Object.entries(offices)){
      // Legacy Erim/Melen cabinets omit the finance ownership field.
      const owner=party(Q[office+'_minister_party']||(office==='finance'&&technical?'I':''),Q);
      const name=String(Q[office+'_minister']||'').trim();
      if(!owner||owner==='CHP')continue;
      let source=['parties',definition.label,owner],id=owner+':'+name;
      const named=Object.values(definition).find(label=>label===name&&own(profiles.ministers,label))||
        (name==="Erim's "+officeTitles[office]+' Minister'?definition.erim:null)||
        (name==="Melen's "+officeTitles[office]+' Minister'?definition.melen:null);
      // A named profile replaces the portfolio's party profile (Mali Entegrasyon 1).
      if(named||owner==='I'){
        // The historical cabinet scenes use vacant names for technocrat portfolios.
        if((!name||name==='Vacant')&&!technical)continue;
        const special=named||(pm==='Nihat Erim'?definition.erim:pm==='Ferit Melen'?definition.melen:null)||definition.technocrat;
        source=['ministers',special];id='I:'+special+':'+name;
      }
      if(resolve(source))result[office]={id,source};
    }
    return result;
  }
  function observe(Q,model){
    const filled=new Set(),appointments=historicalAppointments(Q.prime_minister);
    // Backfill the unassigned historical portfolios in older saves. Explicit
    // appointments, including CHP portfolios in the optional Melen coalition, win.
    for(const [office,{owner,minister}]of Object.entries(appointments||{})){
      const oldOwner=Q[office+'_minister_party'],oldName=Q[office+'_minister'];
      if((!oldOwner||oldOwner==='I')&&(!oldName||oldName==='Vacant'||oldName==='Independent minister')){
        Q[office+'_minister_party']=owner;Q[office+'_minister']=minister;filled.add(office);
      }
    }
    if(filled.has('economic')){Q.trade_minister_party=Q.economic_minister_party;Q.trade_minister=Q.economic_minister;}
    const current=cabinet(Q),at=date(Q);
    if(!Number.isFinite(at))throw new Error('Invalid ministry appointment date.');
    const previous=model.ministryPassives?.offices||{},offices={};
    for(const [office,entry]of Object.entries(current)){
      const saved=previous[office];
      // Preserve existing appointment dates while migrating version-one saves.
      const sameProfile=JSON.stringify(saved?.source)===JSON.stringify(entry.source)||
        (saved?.profile&&JSON.stringify(saved.profile)===JSON.stringify(resolve(entry.source)));
      const retained=saved?.id===entry.id||(filled.has(office)&&sameProfile);
      const start=retained&&Number.isFinite(saved?.start)?saved.start:at;
      offices[office]={...entry,start};
    }
    // Coefficients have one authority: the workbook profiles above. Saves retain
    // appointment references and dates only, never copied coefficient values.
    model.ministryPassives={version:2,offices};
    return model.ministryPassives;
  }
  function effects(model,endMonth){
    if(!Number.isFinite(endMonth))throw new Error('Invalid ministry evaluation date.');
    const result=Object.fromEntries(keys.map(key=>[key,0]));
    for(const entry of Object.values(model.ministryPassives?.offices||{})){
      const profile=resolve(entry.source);
      if(!profile)throw new Error('Unknown ministry profile; observe the current cabinet before evaluating effects.');
      const age=endMonth-entry.start;
      for(const [key,[value,delay,ramp]]of Object.entries(profile)){
        const fraction=age<delay?0:ramp>0?Math.max(0,Math.min(1,(age-delay)/ramp)):1;
        result[key]+=value*fraction;
      }
    }
    return result;
  }
  function apply(inputs,passive){
    const result={...inputs};
    for(const [key,value]of Object.entries(passive)){
      if(!Number.isFinite(value)||!keys.includes(key))throw new Error('Invalid ministry effect: '+key);
      if(key==='kappa'){
        if(value!==0)throw new Error('Nonzero kappa has no equation in the current economy.');
        continue;
      }
      const field=inputFields[key];
      result[field]=(result[field]??0)+value;
    }
    // Mali Entegrasyon: retain net ramped passives separately from active inputs.
    result.passiveFiscalContribution=(inputs.passiveFiscalContribution??0)+(passive.f??0);
    result.passiveGovernmentBonus=(inputs.passiveGovernmentBonus??0)+(passive.gG??0);
    if(result.savingsRate!==undefined)result.savingsRate=Math.max(0,Math.min(100,result.savingsRate));
    return result;
  }
  function resetCabinet(Q){if(Q.macro_model?.ministryPassives)Q.macro_model.ministryPassives.offices={};}
  const api=Object.freeze({profiles,inputFields,assignCabinet,observe,effects,apply,resetCabinet});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.AnatolianMinistryPassives=api;
})(globalThis);
