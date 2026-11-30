/* Passive profiles from Bakanlik_Basbakanlik_Pasif_Etkileri_Soksuz.xlsx, Pasif Etkiler.
 * Values retain workbook precision. Timing is in months. */
(function(root){
  'use strict';
  function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
  const profiles=freeze({
  "parties": {
    "Ekonomi": {
      "AP": {
        "a": [
          0.24243066705674687,
          0,
          12
        ],
        "omegaN": [
          -0.008,
          0,
          12
        ],
        "consflex": [
          -0.025,
          0,
          12
        ],
        "invflex": [
          0.025,
          0,
          12
        ],
        "xi": [
          0.000007267610562424897,
          24,
          24
        ]
      },
      "MHP": {
        "a": [
          0.3232408894089958,
          0,
          12
        ],
        "omegaN": [
          -0.015,
          0,
          12
        ],
        "consflex": [
          -0.05,
          0,
          12
        ],
        "invflex": [
          0.05,
          0,
          12
        ],
        "xi": [
          0.0000032300491388555094,
          24,
          24
        ]
      },
      "MSP": {
        "a": [
          0.40405111176124475,
          0,
          12
        ],
        "omegaN": [
          -0.02,
          0,
          12
        ],
        "consflex": [
          -0.07,
          0,
          12
        ],
        "invflex": [
          0.08,
          0,
          12
        ],
        "xi": [
          0.000002422536854141632,
          24,
          24
        ]
      },
      "DP": {
        "a": [
          0.20202555588062238,
          0,
          12
        ],
        "omegaN": [
          -0.004,
          0,
          12
        ],
        "consflex": [
          -0.015,
          0,
          12
        ],
        "invflex": [
          0.02,
          0,
          12
        ],
        "xi": [
          0.000009690147416566528,
          24,
          24
        ]
      },
      "CGP": {
        "a": [
          0.24243066705674687,
          0,
          12
        ],
        "omegaN": [
          -0.01,
          0,
          12
        ],
        "consflex": [
          -0.035,
          0,
          12
        ],
        "invflex": [
          0.035,
          0,
          12
        ],
        "xi": [
          0.0000056525859929971415,
          24,
          24
        ]
      }
    },
    "Maliye": {
      "AP": {
        "f": [
          0.1091071839202519,
          0,
          12
        ],
        "gG": [
          0.14547624522700256,
          0,
          24
        ],
        "spread": [
          -0.15547321475945935,
          0,
          12
        ],
        "credit": [
          0.6737172639576573,
          0,
          12
        ],
        "kappa": [
          0,
          0,
          12
        ],
        "loan": [
          3.10126161557623,
          0,
          12
        ]
      },
      "MHP": {
        "f": [
          0.14547624522700256,
          0,
          12
        ],
        "gG": [
          0.2545834291472544,
          0,
          24
        ],
        "spread": [
          -0.20729761967927915,
          0,
          12
        ],
        "credit": [
          0.7773660737972967,
          0,
          12
        ],
        "kappa": [
          0,
          0,
          12
        ],
        "loan": [
          1.0337538718587433,
          0,
          12
        ]
      },
      "MSP": {
        "f": [
          0.2545834291472544,
          0,
          12
        ],
        "gG": [
          0.36369061306750633,
          0,
          24
        ],
        "spread": [
          -0.4145952393585583,
          0,
          12
        ],
        "credit": [
          1.2956101229954948,
          0,
          12
        ],
        "kappa": [
          0,
          0,
          12
        ],
        "loan": [
          2.0675077437174867,
          0,
          12
        ]
      },
      "DP": {
        "f": [
          0.07273812261350128,
          0,
          12
        ],
        "gG": [
          0.07273812261350128,
          0,
          24
        ],
        "spread": [
          -0.25912202459909894,
          0,
          12
        ],
        "credit": [
          0.8810148836369363,
          0,
          12
        ],
        "kappa": [
          0,
          0,
          12
        ],
        "loan": [
          2.5843846796468584,
          0,
          12
        ]
      },
      "CGP": {
        "f": [
          -0.03636906130675064,
          0,
          12
        ],
        "gG": [
          0.07273812261350128,
          0,
          24
        ],
        "spread": [
          -0.10364880983963957,
          0,
          12
        ],
        "credit": [
          0.46641964427837806,
          0,
          12
        ],
        "kappa": [
          0,
          0,
          12
        ],
        "loan": [
          2.0675077437174867,
          0,
          12
        ]
      }
    },
    "Sanayi": {
      "AP": {
        "a": [
          0.2828357782328713,
          0,
          12
        ],
        "E": [
          0.01454584002340481,
          0,
          12
        ],
        "xi": [
          0.000014535221124849794,
          24,
          24
        ],
        "subst": [
          0.0032300491388555096,
          24,
          24
        ]
      },
      "MHP": {
        "a": [
          0.36364600058512025,
          0,
          12
        ],
        "E": [
          0.009697226682269874,
          0,
          12
        ],
        "xi": [
          0.000006460098277711019,
          24,
          24
        ],
        "subst": [
          0.004845073708283265,
          24,
          24
        ]
      },
      "MSP": {
        "a": [
          0.5252664452896182,
          0,
          12
        ],
        "E": [
          0.006464817788179917,
          0,
          12
        ],
        "xi": [
          0.000004845073708283264,
          24,
          24
        ],
        "subst": [
          0.006460098277711019,
          24,
          24
        ]
      },
      "DP": {
        "a": [
          0.24243066705674687,
          0,
          12
        ],
        "E": [
          0.01454584002340481,
          0,
          12
        ],
        "xi": [
          0.000017765270263705303,
          24,
          24
        ],
        "subst": [
          0.0024225368541416323,
          24,
          24
        ]
      },
      "CGP": {
        "a": [
          0.3232408894089958,
          0,
          12
        ],
        "E": [
          0.01616204447044979,
          0,
          12
        ],
        "xi": [
          0.000009690147416566528,
          24,
          24
        ],
        "subst": [
          0.004037561423569387,
          24,
          24
        ]
      }
    },
    "Tarım": {
      "AP": {
        "a": [
          0.12121533352837344,
          0,
          12
        ],
        "f": [
          0.07273812261350128,
          0,
          12
        ],
        "xi": [
          0.000004037561423569387,
          24,
          24
        ],
        "ag": [
          0.28262929964985706,
          24,
          24
        ],
        "agprice": [
          0.47279779698775826,
          0,
          12
        ]
      },
      "MHP": {
        "a": [
          0.1454584002340481,
          0,
          12
        ],
        "f": [
          0.07273812261350128,
          0,
          12
        ],
        "xi": [
          0.0000032300491388555094,
          24,
          24
        ],
        "ag": [
          0.32300491388555097,
          24,
          24
        ],
        "agprice": [
          0.3273215517607557,
          0,
          12
        ]
      },
      "MSP": {
        "a": [
          0.1454584002340481,
          0,
          12
        ],
        "f": [
          0.1091071839202519,
          0,
          12
        ],
        "xi": [
          0.0000032300491388555094,
          24,
          24
        ],
        "ag": [
          0.28262929964985706,
          24,
          24
        ],
        "agprice": [
          0.40005967437425705,
          0,
          12
        ]
      },
      "DP": {
        "a": [
          0.20202555588062238,
          0,
          12
        ],
        "f": [
          0.14547624522700256,
          0,
          12
        ],
        "xi": [
          0.000006460098277711019,
          24,
          24
        ],
        "ag": [
          0.4037561423569387,
          24,
          24
        ],
        "agprice": [
          0.6182740422147608,
          0,
          12
        ]
      },
      "CGP": {
        "a": [
          0.1616204447044979,
          0,
          12
        ],
        "f": [
          0.05819049809080102,
          0,
          12
        ],
        "xi": [
          0.000004845073708283264,
          24,
          24
        ],
        "ag": [
          0.36338052812124483,
          24,
          24
        ],
        "agprice": [
          0.2909524904540051,
          0,
          12
        ]
      }
    },
    "Çalışma": {
      "AP": {
        "f": [
          0.02909524904540051,
          0,
          12
        ],
        "gG": [
          0.1091071839202519,
          0,
          24
        ],
        "j": [
          0.0005,
          0,
          12
        ]
      },
      "MHP": {
        "f": [
          0.07273812261350128,
          0,
          12
        ],
        "gG": [
          0.18184530653375316,
          0,
          24
        ],
        "j": [
          0.001,
          0,
          12
        ]
      },
      "MSP": {
        "f": [
          0.1091071839202519,
          0,
          12
        ],
        "gG": [
          0.2182143678405038,
          0,
          24
        ],
        "j": [
          0.0015,
          0,
          12
        ]
      },
      "DP": {
        "f": [
          0.04364287356810076,
          0,
          12
        ],
        "gG": [
          0.1091071839202519,
          0,
          24
        ],
        "j": [
          0.0005,
          0,
          12
        ]
      },
      "CGP": {
        "f": [
          0.07273812261350128,
          0,
          12
        ],
        "gG": [
          0.18184530653375316,
          0,
          24
        ],
        "j": [
          0.001,
          0,
          12
        ]
      }
    },
    "Dışişleri": {
      "AP": {
        "loan": [
          1.550630807788115,
          0,
          12
        ],
        "xi": [
          0.0000032300491388555094,
          24,
          24
        ]
      },
      "MHP": {
        "loan": [
          0.41350154874349737,
          0,
          12
        ],
        "xi": [
          8.075122847138773e-7,
          24,
          24
        ]
      },
      "MSP": {
        "loan": [
          0.8270030974869947,
          0,
          12
        ],
        "xi": [
          0.0000016150245694277547,
          24,
          24
        ]
      },
      "DP": {
        "loan": [
          1.550630807788115,
          0,
          12
        ],
        "xi": [
          0.0000032300491388555094,
          24,
          24
        ]
      },
      "CGP": {
        "loan": [
          1.240504646230492,
          0,
          12
        ],
        "xi": [
          0.000002422536854141632,
          24,
          24
        ]
      }
    },
    "Millî Eğitim": {
      "AP": {
        "gG": [
          0.2545834291472544,
          0,
          24
        ],
        "Eedu": [
          0.0032324088940899583,
          60,
          24
        ]
      },
      "MHP": {
        "gG": [
          0.3273215517607557,
          0,
          24
        ],
        "Eedu": [
          0.0024243066705674685,
          60,
          24
        ]
      },
      "MSP": {
        "gG": [
          0.36369061306750633,
          0,
          24
        ],
        "Eedu": [
          0.0016162044470449792,
          60,
          24
        ]
      },
      "DP": {
        "gG": [
          0.2182143678405038,
          0,
          24
        ],
        "Eedu": [
          0.0024243066705674685,
          60,
          24
        ]
      },
      "CGP": {
        "gG": [
          0.36369061306750633,
          0,
          24
        ],
        "Eedu": [
          0.004848613341134937,
          60,
          24
        ]
      }
    },
    "Millî Savunma": {
      "AP": {
        "gG": [
          0.36369061306750633,
          0,
          24
        ]
      },
      "MHP": {
        "gG": [
          0.6546431035215114,
          0,
          24
        ]
      },
      "MSP": {
        "gG": [
          0.4364287356810076,
          0,
          24
        ]
      },
      "DP": {
        "gG": [
          0.2909524904540051,
          0,
          24
        ]
      },
      "CGP": {
        "gG": [
          0.4364287356810076,
          0,
          24
        ]
      }
    },
    "İçişleri": {
      "AP": {
        "gG": [
          0.14547624522700256,
          0,
          24
        ],
        "j": [
          0,
          0,
          12
        ]
      },
      "MHP": {
        "gG": [
          0.40005967437425705,
          0,
          24
        ],
        "j": [
          0,
          0,
          12
        ]
      },
      "MSP": {
        "gG": [
          0.2182143678405038,
          0,
          24
        ],
        "j": [
          0,
          0,
          12
        ]
      },
      "DP": {
        "gG": [
          0.14547624522700256,
          0,
          24
        ],
        "j": [
          0,
          0,
          12
        ]
      },
      "CGP": {
        "gG": [
          0.2182143678405038,
          0,
          24
        ],
        "j": [
          0,
          0,
          12
        ]
      }
    },
    "Adalet": {
      "AP": {
        "gG": [
          0.05819049809080102,
          0,
          24
        ]
      },
      "MHP": {
        "gG": [
          0.08728574713620152,
          0,
          24
        ]
      },
      "MSP": {
        "gG": [
          0.07273812261350128,
          0,
          24
        ]
      },
      "DP": {
        "gG": [
          0.05819049809080102,
          0,
          24
        ]
      },
      "CGP": {
        "gG": [
          0.08728574713620152,
          0,
          24
        ]
      }
    }
  },
  "primeMinisters": {
    "Nihat Erim": {
      "a": [
        0.35015310852575426,
        0,
        0
      ],
      "f": [
        -0.7999999999989658,
        0,
        0
      ],
      "gG": [
        0.1,
        0,
        24
      ],
      "loan": [
        2,
        0,
        0
      ],
      "xi": [
        0.000004,
        0,
        0
      ],
      "money": [
        -3.74999999999995,
        0,
        0
      ],
      "credit": [
        0.25,
        0,
        0
      ],
      "spread": [
        0,
        0,
        0
      ],
      "omegaN": [
        -0.004,
        0,
        0
      ],
      "consflex": [
        -0.02,
        0,
        0
      ],
      "invflex": [
        0.02,
        0,
        0
      ],
      "E": [
        0.004,
        0,
        0
      ]
    },
    "Ferit Melen": {
      "a": [
        0.40015310852575425,
        0,
        0
      ],
      "f": [
        -0.8499999999989657,
        0,
        0
      ],
      "gG": [
        0.05,
        0,
        24
      ],
      "loan": [
        2.5,
        0,
        0
      ],
      "xi": [
        0.000005,
        0,
        0
      ],
      "money": [
        -3.99999999999995,
        0,
        0
      ],
      "credit": [
        0.5,
        0,
        0
      ],
      "spread": [
        0,
        0,
        0
      ],
      "omegaN": [
        -0.003,
        0,
        0
      ],
      "consflex": [
        -0.015,
        0,
        0
      ],
      "invflex": [
        0.02,
        0,
        0
      ],
      "E": [
        0.005,
        0,
        0
      ]
    },
    "Naim Talu": {
      "a": [
        0.20015310852575424,
        0,
        0
      ],
      "f": [
        -0.8999999999989656,
        0,
        0
      ],
      "gG": [
        -0.1,
        0,
        24
      ],
      "loan": [
        2,
        0,
        0
      ],
      "xi": [
        0.000005,
        0,
        0
      ],
      "money": [
        -4.24999999999995,
        0,
        0
      ],
      "credit": [
        0,
        0,
        0
      ],
      "spread": [
        0,
        0,
        0
      ],
      "omegaN": [
        0,
        0,
        0
      ],
      "consflex": [
        0,
        0,
        0
      ],
      "invflex": [
        0.015,
        0,
        0
      ],
      "E": [
        0.004,
        0,
        0
      ]
    },
    "Sadi Irmak": {
      "a": [
        0.1,
        0,
        0
      ],
      "f": [
        -0.25,
        0,
        0
      ],
      "gG": [
        -0.15,
        0,
        24
      ],
      "loan": [
        0,
        0,
        0
      ],
      "xi": [
        0,
        0,
        0
      ],
      "money": [
        -1,
        0,
        0
      ],
      "credit": [
        0,
        0,
        0
      ],
      "spread": [
        0,
        0,
        0
      ],
      "omegaN": [
        0,
        0,
        0
      ],
      "consflex": [
        0,
        0,
        0
      ],
      "invflex": [
        0,
        0,
        0
      ],
      "E": [
        0.002,
        0,
        0
      ]
    },
    "Baykara": {
      "a": [
        0.15,
        0,
        0
      ],
      "f": [
        -0.25,
        0,
        0
      ],
      "gG": [
        -0.1,
        0,
        24
      ],
      "loan": [
        1,
        0,
        0
      ],
      "xi": [
        0.000002,
        0,
        0
      ],
      "money": [
        -0.75,
        0,
        0
      ],
      "credit": [
        0,
        0,
        0
      ],
      "spread": [
        0,
        0,
        0
      ],
      "omegaN": [
        0,
        0,
        0
      ],
      "consflex": [
        0,
        0,
        0
      ],
      "invflex": [
        0,
        0,
        0
      ],
      "E": [
        0.004,
        0,
        0
      ]
    },
    "AP": {
      "a": [
        0.15,
        0,
        0
      ],
      "f": [
        0.05,
        0,
        0
      ],
      "gG": [
        0.15,
        0,
        24
      ],
      "loan": [
        0,
        0,
        0
      ],
      "xi": [
        0,
        0,
        0
      ],
      "money": [
        0,
        0,
        0
      ],
      "credit": [
        0,
        0,
        0
      ],
      "spread": [
        0,
        0,
        0
      ],
      "omegaN": [
        0,
        0,
        0
      ],
      "consflex": [
        0,
        0,
        0
      ],
      "invflex": [
        0,
        0,
        0
      ],
      "E": [
        0,
        0,
        0
      ]
    }
  },
  "ministers": {
    "Erim Maliye Bakanı": {
      "f": [
        -0.1091071839202519,
        0,
        12
      ],
      "gG": [
        -0.07273812261350128,
        0,
        24
      ],
      "spread": [
        0,
        0,
        12
      ],
      "credit": [
        0.25912202459909894,
        0,
        12
      ],
      "kappa": [
        0,
        0,
        12
      ],
      "loan": [
        1.550630807788115,
        0,
        12
      ]
    },
    "Melen Maliye Bakanı": {
      "f": [
        -0.1091071839202519,
        0,
        12
      ],
      "gG": [
        -0.07273812261350128,
        0,
        24
      ],
      "spread": [
        0,
        0,
        12
      ],
      "credit": [
        0.3627708344387385,
        0,
        12
      ],
      "kappa": [
        0,
        0,
        12
      ],
      "loan": [
        2.0675077437174867,
        0,
        12
      ]
    },
    "Teknokrat Ekonomi Bakanı": {
      "a": [
        0.09697226682269873,
        0,
        12
      ],
      "omegaN": [
        -0.002,
        0,
        12
      ],
      "consflex": [
        0,
        0,
        12
      ],
      "invflex": [
        0.02,
        0,
        12
      ],
      "xi": [
        0.000004845073708283264,
        24,
        24
      ]
    },
    "Teknokrat Tarım Bakanı": {
      "a": [
        0.08081022235224895,
        0,
        12
      ],
      "f": [
        0,
        0,
        12
      ],
      "xi": [
        0.0000032300491388555094,
        24,
        24
      ],
      "ag": [
        0.32300491388555097,
        24,
        24
      ],
      "agprice": [
        0,
        0,
        12
      ]
    },
    "Teknokrat Dışişleri Bakanı": {
      "loan": [
        1.550630807788115,
        0,
        12
      ],
      "xi": [
        0.000002422536854141632,
        24,
        24
      ]
    },
    "Teknokrat İçişleri Bakanı": {
      "gG": [
        0.07273812261350128,
        0,
        24
      ],
      "j": [
        0,
        0,
        12
      ]
    },
    "Teknokrat Adalet Bakanı": {
      "gG": [
        0.03636906130675064,
        0,
        24
      ]
    },
    "Melen Millî Eğitim Bakanı": {
      "gG": [
        0.14547624522700256,
        0,
        24
      ],
      "Eedu": [
        0.004848613341134937,
        60,
        24
      ]
    },
    "Teknokrat Millî Savunma Bakanı": {
      "gG": [
        0.1091071839202519,
        0,
        24
      ]
    },
    "Teknokrat Çalışma Bakanı": {
      "f": [
        0,
        0,
        12
      ],
      "gG": [
        0.03636906130675064,
        0,
        24
      ],
      "j": [
        0.0005,
        0,
        12
      ]
    },
    "Erim Millî Eğitim Bakanı": {
      "gG": [
        0.14547624522700256,
        0,
        24
      ],
      "Eedu": [
        0.004040511117612448,
        60,
        24
      ]
    },
    "Teknokrat Sanayi Bakanı": {
      "a": [
        0.161620445,
        0,
        12
      ],
      "E": [
        0.016162044,
        0,
        12
      ],
      "xi": [
        0.000008075,
        24,
        24
      ],
      "subst": [
        0.002422537,
        24,
        24
      ]
    }
  }
});
  const offices={economic:'Ekonomi',finance:'Maliye',industrial:'Sanayi',agriculture:'Tarım',labor:'Çalışma',foreign:'Dışişleri',education:'Millî Eğitim',defense:'Millî Savunma',interior:'İçişleri',justice:'Adalet'};
  const technocrats={economic:'Teknokrat Ekonomi Bakanı',agriculture:'Teknokrat Tarım Bakanı',foreign:'Teknokrat Dışişleri Bakanı',interior:'Teknokrat İçişleri Bakanı',justice:'Teknokrat Adalet Bakanı',defense:'Teknokrat Millî Savunma Bakanı',labor:'Teknokrat Çalışma Bakanı',industrial:'Teknokrat Sanayi Bakanı'};
  const keys=['a','omegaN','consflex','invflex','xi','f','gG','spread','credit','kappa','loan','E','ag','agprice','j','Eedu','subst','money'];
  const party=(value,Q)=>value&&(['MGP','GP','CGP',Q.CGP_name].includes(value)?'CGP':value);
  const date=Q=>(Q.year-1972)*12+Q.month-1+(Q.rubicon_mode?
    (Math.max(1,Q.rubicon_week||1)-1)/4:(Math.max(1,Q.week||1)-1)/2);
  function premier(Q){
    if(Q.prime_minister_party==='CHP')return null;
    const name=Q.prime_minister||'';
    if(/Baykara/.test(name))return 'Baykara';
    if(profiles.primeMinisters[name])return name;
    return Q.prime_minister_party==='AP'?'AP':null;
  }
  function cabinet(Q){
    const result={},pm=premier(Q),technical=pm&&pm!=='AP';
    if(pm)result.primeMinister={id:'pm:'+pm,profile:profiles.primeMinisters[pm]};
    for(const [office,label]of Object.entries(offices)){
      const owner=party(Q[office+'_minister_party']||(office==='finance'&&technical?'I':''),Q);
      const name=Q[office+'_minister']||'';
      if(!owner||owner==='CHP')continue;
      let profile=profiles.parties[label]?.[owner],id=owner+':'+name;
      if(owner==='I'){
        if((!name||name==='Vacant')&&!technical)continue;
        let special=technocrats[office];
        if(office==='finance'&&['Nihat Erim','Ferit Melen'].includes(pm))special=(pm==='Nihat Erim'?'Erim':'Melen')+' Maliye Bakanı';
        if(office==='education'&&['Nihat Erim','Ferit Melen'].includes(pm))special=(pm==='Nihat Erim'?'Erim':'Melen')+' Millî Eğitim Bakanı';
        profile=profiles.ministers[special];id='I:'+special+':'+name;
      }
      if(profile)result[office]={id,profile};
    }
    return result;
  }
  // Observation records appointments only. Coefficients are evaluated once by
  // the monthly economy; rendering never accumulates or reapplies a bonus.
  function observe(Q,model){
    const current=cabinet(Q),at=date(Q);
    const state=model.ministryPassives||(model.ministryPassives={version:1,offices:{}});
    for(const office of Object.keys(state.offices))if(!current[office])delete state.offices[office];
    for(const [office,entry]of Object.entries(current)){
      if(state.offices[office]?.id!==entry.id)state.offices[office]={...entry,start:at};
      else state.offices[office].profile=entry.profile;
    }
    return state;
  }
  function effects(model,endMonth){
    const result=Object.fromEntries(keys.map(key=>[key,0]));
    for(const entry of Object.values(model.ministryPassives?.offices||{})){
      const age=endMonth-entry.start;
      for(const [key,[value,delay,ramp]]of Object.entries(entry.profile)){
        const fraction=age<delay?0:ramp>0?Math.max(0,Math.min(1,(age-delay)/ramp)):1;
        result[key]+=value*fraction;
      }
    }
    return result;
  }
  function resetCabinet(Q){if(Q.macro_model?.ministryPassives)Q.macro_model.ministryPassives.offices={};}
  const api=Object.freeze({profiles,observe,effects,resetCabinet});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.AnatolianMinistryPassives=api;
})(globalThis);
