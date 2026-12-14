const tooltipList = [{searchString:"CP",explanationText:"<img src=\"img/party-cp.png\">Cumhuriyetçi Parti (Republican Party)."},{searchString: "MGP", explanationText: "<img src=img/party-mgp.png> Milli Güven Partisi (National Trust Party)"}, {
    searchString: "CHP",
    explanationText: "<img src=img/party-chp.png> Republican People's Party, our party."
},
{
    searchString: "AP",
    explanationText: "<img src=img/party-ap.png> Justice Party, our primary adversary."
},
{
    searchString: "TIP",
    explanationText: "<img src=img/party-tip-early.svg> Workers' Party of Turkey"
},
{
    searchString: "TİP",
    explanationText: "<img src=img/party-tip-early.svg> Workers' Party of Turkey"
},                    
{
    searchString: "TKP",
    explanationText: "<img src=img/party-tkp.png>Communist Party of Turkey"
},
{
    searchString: "TSİP",
    explanationText: "<img src=img/party-tsip.png>Socialist Workers' Party of Turkey"
},
{
    searchString: "TEP",
    explanationText: "<img src=img/party-tep.png>Labourers' Party of Turkey"
},
{
    searchString: "SDP",
    explanationText: "<img src=img/party-sdp.png>Socialist Revolution Party"
},
{
    searchString: "DP",
    explanationText: "<img src=img/party-dp.webp> Democratic Party"
},
{
    searchString: "THKO",
    explanationText: "<img src=img/thko.jpeg> A Marxist-Leninist terrorist group inspired by the Cuban revolution and Guevarism"
},                     
{
    searchString: "THKP-C",
    explanationText: "<img src=img/THKP-C.png> A Marxist-Leninist terrorist group"
},
{
    searchString: "TKP/ML",
    explanationText: "<img src=img/TKPML.svg.png> A Marxist-Leninist-Maoist terrorist group"
},
{
    searchString: "TİT",
    explanationText: "An Ultranationalist terrorist organization that the public knows almost nothing about."
},                     
{
    searchString: "CGP",
    explanationText: "<img src=img/party-cgp.png> Cumhuriyetçi Güven Partisi (Republican Trust Party)"
},
{
    searchString: "MSP",
    explanationText: "<img src=img/party-msp.webp> National Salvation Party"
},
{
    searchString: "MNP",
    explanationText: "<img src=img/mnp.png> Milli Nizam Partisi (National Order Party)."
},                     
{
    searchString: "MHP",
    explanationText: "<img src=img/MHP.png> Nationalist Movement Party"
},
{
    searchString: "CKMP",
    explanationText: "<img src=img/CKMP.png> Republican Peasant Nation Party. The Nationalist predecessor to MHP."
},                    
{
    searchString: "Blue Mosque",
    explanationText: "<img src=img/blue_mosque.jpeg> The Blue Mosque (Sultanahmet Camii) is one of the most iconic monuments of Ottoman architecture, built between 1606-1617. It's famous for being the first Turkish Mosque with 6 minarets."
},                     
];


tooltipList.push({"searchString": "Grey Wolves", "explanationText": "Grey Wolves (Bozkurtlar) are the militant wing of the Nationalist Movement Party."});
tooltipList.push({"searchString": "Raiders", "explanationText": "Raiders are a far-right paramilitary organization."});
tooltipList.push({"searchString": "DEV-YOL", "explanationText": "DEV-YOL (Revolutionary Path) is a left-wing militant organization."});
tooltipList.push({"searchString": "Police Forces", "explanationText": "Police forces maintain order and state security."});
const colourList = [{word:"CP",style:"font-weight:bold;"},{word: "MGP", style: "font-weight: bold;"}, {word: "MNP", style: "font-weight: bold;"}, {
        word: "CHP",
        style: "font-weight: bold;"
},
{
        word: "AP",
        style: "font-weight: bold;"
},
{
        word: "CGP",
        style: "font-weight: bold;"
},
{
        word: "TIP",
        style: "font-weight: bold;"
},
{
        word: "TİP",
        style: "font-weight: bold;"
},                    
{
        word: "Socialist Left",
        style: "font-weight: bold;"
},
{
        word: "TKP",
        style: "font-weight: bold;"
},
{
        word: "TSİP",
        style: "font-weight: bold;"
},
{
        word: "TEP",
        style: "font-weight: bold;"
},
{
        word: "SDP",
        style: "font-weight: bold;"
},
{
        word: "Raiders",
        style: "color: #367824; font-weight: bold;"
},                                       
{
        word: "THKP-C",
        style: "color: #f6D248; font-weight: bold;"
},
{
        word: "TKP/ML",
        style: "color: #990000; font-weight: bold;"
},
{
        word: "THKO",
        style: "color: #c4772e; font-weight: bold;"
},                  
{
        word: "DP",
        style: "font-weight: bold;"
},
{
        word: "MSP",
        style: "font-weight: bold;"
},
{
        word: "MNP",
        style: "font-weight: bold;"
},                    
{
        word: "MHP",
        style: "font-weight: bold;"
},       
{
        word: "CKMP",
        style: "font-weight: bold;"
},                    
{
        word: "SBP",
        style: "font-weight: bold;"
},
{
        word: "DEV-YOL",
        style: "color: #d94104; font-weight: bold;"
},
{
        word: "Grey Wolves",
        style: "color: #190c91; font-weight: bold;"
},
{
        word: "TİT",
        style: "color: #181B18; font-weight: bold;"
},                    
{
        word: "Blue Mosque",
        style: "color: #42b6f5; font-weight: bold;"
},
{
        word: "EOKA",
        style: "color: #3a6cbd; font-weight: bold;"
},
{
        word: "EOKA-B",
        style: "color: #26549e; font-weight: bold;"
},
{
        word: "TMT",
        style: "color: #E30A17; font-weight: bold;"
},
{
        word: "Makarios",
        style: "color: #1269C7; font-weight: bold;"
},
{
        word: "Sampson",
        style: "color: #1057a3; font-weight: bold;"
},                    
];

// Kurdish group localization intentionally remains empty.
tooltipList.push({searchString:"T-KDP",explanationText:"<img src=\"img/kurdish/t-kdp.png\" alt=\"T-KDP\">"});
colourList.push({word:"T-KDP",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"DHKD/TKSP",explanationText:"<img src=\"img/kurdish/dhkd.png\" alt=\"DHKD/TKSP\">"});
colourList.push({word:"DHKD/TKSP",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"DDKD/PPKK/KİP",explanationText:"<img src=\"img/kurdish/kip.png\" alt=\"DDKD/PPKK/KİP\"><img src=\"img/kurdish/ddkd.png\" alt=\"DDKD/PPKK/KİP\">"});
colourList.push({word:"DDKD/PPKK/KİP",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"ASDKD/Rızgari",explanationText:"<img src=\"img/kurdish/rizgari.png\" alt=\"ASDKD/Rızgari\">"});
colourList.push({word:"ASDKD/Rızgari",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"Ala Rızgari",explanationText:"<img src=\"img/kurdish/rizgari.png\" alt=\"Ala Rızgari\">"});
colourList.push({word:"Ala Rızgari",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"Kawa",explanationText:"<img src=\"img/kurdish/kawa.png\" alt=\"Kawa\">"});
colourList.push({word:"Kawa",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"Denge Kawa",explanationText:"<img src=\"img/kurdish/kawa.png\" alt=\"Denge Kawa\">"});
colourList.push({word:"Denge Kawa",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"Red Kawa",explanationText:"<img src=\"img/kurdish/kawa.png\" alt=\"Red Kawa\">"});
colourList.push({word:"Red Kawa",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"T-KDP/KUK",explanationText:"<img src=\"img/kurdish/kuk.png\" alt=\"T-KDP/KUK\">"});
colourList.push({word:"T-KDP/KUK",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"KD/UKO/PKK",explanationText:"<img src=\"img/kurdish/pkk.png\" alt=\"KD/UKO/PKK\">"});
colourList.push({word:"KD/UKO/PKK",style:"color: #c2d93f; font-weight: bold;"});
tooltipList.push({searchString:"Tekoşin",explanationText:"<img src=\"img/kurdish/tekosin.png\" alt=\"Tekoşin\">"});
colourList.push({word:"Tekoşin",style:"color: #c2d93f; font-weight: bold;"});
colourList.push({word:"Kurdish Independents",style:"font-weight: bold;"});

colourList.push({word:'Independents',style:''});

tooltipList.push({searchString:'TBP',explanationText:'<img src="img/party-tbp.png">Türkiye Birlik Partisi (Turkey Unity Party).'});
tooltipList.push({searchString:'MP',explanationText:'<img src="img/party-mp.webp">Millet Partisi (National Party).'});
colourList.push({word:'TBP',style:''});
colourList.push({word:'MP',style:''});

// One source of truth for the weight of every party label.
const boldPartyNames=new Set(['CHP','CP','AP','CGP','MGP','DP','MSP','MNP','MHP','TIP','TİP','TKP','TSİP','TSIP','TEP','SDP','TBP','MP','Independents','Kurdish Independents','Socialist Left','Others']);
colourList.forEach(entry=>{if(boldPartyNames.has(entry.word))entry.style=entry.style.replace(/font-weight\s*:[^;]+;?/g,'')+';font-weight:bold;';});
['Independents','Kurdish Independents'].forEach(name=>{if(!tooltipList.some(t=>t.searchString===name))tooltipList.push({searchString:name,explanationText:name});});

tooltipList.push({searchString:"PKK",explanationText:"<img src=\"img/kurdish/pkk.png\" alt=\"PKK\">"});
colourList.push({word:"PKK",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"TKSP",explanationText:"<img src=\"img/kurdish/dhkd.png\" alt=\"TKSP\">"});
colourList.push({word:"TKSP",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"DHKD",explanationText:"<img src=\"img/kurdish/dhkd.png\" alt=\"DHKD\">"});
colourList.push({word:"DHKD",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"KİP",explanationText:"<img src=\"img/kurdish/kip.png\" alt=\"KİP\">"});
colourList.push({word:"KİP",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"DDKD",explanationText:"<img src=\"img/kurdish/ddkd.png\" alt=\"DDKD\">"});
colourList.push({word:"DDKD",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"KÖİP",explanationText:"<img src=\"img/kurdish/kip.png\" alt=\"KÖİP\">"});
colourList.push({word:"KÖİP",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"PPKK",explanationText:"<img src=\"img/kurdish/kip.png\" alt=\"PPKK\">"});
colourList.push({word:"PPKK",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"Rizgarî",explanationText:"<img src=\"img/kurdish/rizgari.png\" alt=\"Rizgarî\">"});
colourList.push({word:"Rizgarî",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"Rızgarî",explanationText:"<img src=\"img/kurdish/rizgari.png\" alt=\"Rızgarî\">"});
colourList.push({word:"Rızgarî",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"Têkoşîn",explanationText:"<img src=\"img/kurdish/tekosin.png\" alt=\"Têkoşîn\">"});
colourList.push({word:"Têkoşîn",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"KUK",explanationText:"<img src=\"img/kurdish/kuk.png\" alt=\"KUK\">"});
colourList.push({word:"KUK",style:"color:#c2d93f;font-weight:bold;"});

tooltipList.push({searchString:"PDK-T",explanationText:"<img src=\"img/kurdish/t-kdp.png\" alt=\"PDK-T\">"});
colourList.push({word:"PDK-T",style:"color:#c2d93f;font-weight:bold;"});

// Expose the existing entity/party label registry to the map-design palette.
globalThis.AnatolianGameColourEntries = colourList;
(globalThis.AnatolianColorPalette||(typeof require==='function'?require('./'+'color-palette.js'):null)).registerTerms(colourList);


// Rubicon figures reuse the portraits and biographical context already shown
// in the Government tab. Using the shared tooltip list also covers decisions.
[
  ["Nihat Erim","<img src=\"img/nihaterim.jpg\">Prime Minister Nihat Erim. A Right-Wing Kemalist who was one of the leading figures against the insurgent Left of Center movement in CHP, he has been chosen by the military junta to lead the government that followed the 12 March 1971 memorandum. "],
  ["Süleyman Demirel","<img src=\"img/demirell.jpg\">Prime Minister Süleyman Demirel. An expert of political survival who by collaboration with the far right is currently killing the democracy for it."],
  ["İsmet İnönü","<img src=\"img/portraits/IsmetInonu.jpg\">İnönü is the old wolf at the helm of the party. Once the right-hand man of Atatürk, as a hero of the war of liberation he has been the party leader for the past 34 years. He is the primary representative of the old and elitist attitude of the party and is under increasing attack by the reformists, led by Ecevit. Will he be able to survive as the sole hegemon?"],
  ["Bülent Ecevit","<img src=\"img/ecevitim1.webp\">Karaoğlan Ecevit. The leader of our new CHP, a lot about the future of our country and democracy depends on his shoulders shaking with energy. Türk Halkına Layık Ol Karaoğlan! ",{"laterExplanationText":"<img src=\"img/ecevitim.jpg\">Karaoğlan Ecevit. Even though circumstances are deteriorating and the system is resisting not to change, he can't give up now. <br> \"the deer that was shot in the depths of the forest <br>the animals are silent with your pain <br> in their horns, hoofs and eyes, <br> is the love the hunter couldn't extinguish\""}],
  ["Ferit Melen","<img src=\"img/melen.jpg\">Prime Minister Ferit Melen. A Right-Wing Kemalist and one of the founders of CGP, he has been chosen by the military junta to lead the next government after the collapse of Nihat Erim's government. "],
  ["Cevdet Sunay","<img src=\"img/cevdetsunay.jpg\">President Cevdet Sunay. A conservative and a staunch anti communist, he has been president of the republic since 1966 and is currently directing the military junta strangling our democracy."],
  ["Turhan Feyzioğlu","<img src=\"img/feyzioglu.jpg\">Turhan Feyzioğlu. The chairman of CGP, he was expected to be İnönü's successor before he was overshadowed by Ecevit's and the Left of Center's rise."],
  ['Suat Hayri Ürgüplü','Suat Hayri Ürgüplü is an independent senator, former prime minister, and former president of the Senate.'],
  ["Kâmil Kırıkoğlu","<img src=\"img/portraits/KamilKirikoglu.jpg\">Few have ever been called into the party by Bay İnönü, however Kırıkoğlu is a unique example as someone who despite his Marxist ideology (that he doesn't even hide) has managed to gain the respect of many across the political spectrum. Formerly a doctor, Kırıkoğlu has abandoned his past life as a medic and is pursuing a life in politics to find a remedy for many of the problems the common people face.<br><br>He has been serving as the party secretary since 1971 and is one of the most powerful figures within the party. His support is crucial for the left of center."],
  ['İbrahim Öktem','İbrahim Öktem is a CHP Party Assembly member who acts as an intermediary in the 1972 government negotiations.'],
  ["Ferruh Bozbeyli","<img src=\"img/bozbeyli.jpeg\">Ferruh Bozbeyli. The chairman of the right-wing DP. He is a young lawyer who defended the former members of the Democrat Party during the political trials that followed the 1960 coup."],
  ['Kemal Demir','Kemal Demir is a CHP parliamentary group deputy chairman involved in the 1972 government talks.'],
  ["Memduh Tağmaç","<img src=\"img/tagmac1.png\">Chief of Staff Memduh Tağmaç. He is the man who coordinated the 12 March 1971 Memorandum as a reaction to the Socialist-Kemalist coup attempt on 9 March. Afterwards, he is known to have purged all the members of the Left Kemalist clique in the army. "],
  ["Faruk Gürler","<img src=\"img/farukgurler.png\">Chief of Staff Faruk Gürler. Normally having leftist tendencies, he nevertheless refused to participate in the coup attempt on 9 March which made him a favourite of the junta.",{"presidentExplanationText":"<img src=\"img/farukgurler.png\">President Faruk Gürler. He became the favourite of the junta after refusing to participate in the earlier Left Kemalist coup. Even though he is more left wing than many of his peers, his presidency still signals the continuation of military oversight over parliamentary democracy."}],
  ['Ahmet Şener','Ahmet Şener is a CHP deputy from Trabzon and member of the Party Assembly assigned to congress preparations.'],
  ['Coşkun Karagözoğlu','Coşkun Karagözoğlu is a CHP deputy from İzmir and member of the Party Assembly assigned to congress preparations.'],
  ['Sadrettin Çanga','Sadrettin Çanga is a CHP deputy from Bursa assigned to congress preparations.'],
  ["Kemal Satır","<img src=\"img/portraits/KemalSatir.png\">Kemal Satır is a prominent member of the Orthodox wing within the party. Once the leader of the Orthodox clique known as the \"Satırists\" he and his clique have been falling into irrelevance since the beginning of the 1970s."],
  ['Çankaya Palace','Çankaya Palace, the presidential residence in Ankara, was the setting for consultations between the president and political leaders during the government crisis.']
].forEach(function(entry){
  if (!tooltipList.some(function(t){return t.searchString===entry[0];}))
    tooltipList.push({searchString:entry[0],explanationText:entry[1],...entry[2],kind:entry[0]==='Çankaya Palace'?undefined:'character'});
});

// Reuse existing character cards for the shorter forms used in narrative events.
(function(){
 const add=(name,description,portrait)=>{if(!tooltipList.some(t=>t.searchString===name))tooltipList.push({searchString:name,kind:'character',explanationText:(portrait?'<img src="'+portrait+'">':'')+description});};
 add('Naim Talu','Naim Talu, independent politician and prime minister in the Talu government.','img/NaimTalu.jpg');
 add('Fahri Korutürk','Fahri Korutürk, former Commander of the Naval Forces and presidential candidate.','img/fahrikoruturk.jpg');
 add('Tekin Arıburun','Tekin Arıburun, President of the Senate and presidential candidate.','img/tekinariburun.jpg');
 add('Semih Sancar','Semih Sancar, Chief of the General Staff after Faruk Gürler.','img/portraits/SemihSancar.jpg');
 add('Sabit Osman Avcı','Sabit Osman Avcı, President of the National Assembly and potential presidential candidate.');
 add('Muhittin Taylan','Muhittin Taylan, President of the Constitutional Court and proposed presidential candidate.');
 add('Emin Paksüt','Emin Paksüt, deputy chairman of the MGP/CGP.','img/portraits/Eminpaksut.jpeg');
 add('Aydın Yalçın','Aydın Yalçın, AP parliamentarian and internal opponent of Süleyman Demirel.');
 add('Sırrı Atalay','Sırrı Atalay, candidate for chairman of the 1972 Extraordinary Congress.');
 add('Hüdai Oral','Hüdai Oral, candidate for chairman of the 1972 Extraordinary Congress.');
 add('Ali Topuz','Ali Topuz, CHP politician and participant in the Extraordinary Congress.','img/portraits/AliTopuz.jpeg');
 add('Orhan Eyüboğlu','Orhan Eyüboğlu, CHP politician and participant in the Extraordinary Congress.','img/portraits/OrhanEyuboglu.jpeg');
 add('Ali İhsan Göğüş','Ali İhsan Göğüş, CHP politician and participant in the Extraordinary Congress.','img/portraits/AliIhsanGogus.jpg');
 add('Nermin Neftçi','Nermin Neftçi, CHP politician and participant in the Extraordinary Congress.');
 add('Talat Orhon','Talat Orhon, participant in the Extraordinary Congress.');
 add('Alpan','The head of the alternative government succeeding Ferit Melen.');
 add('Deniz Gezmiş','Deniz Gezmiş, one of the 3 student revolutionaries whose death sentences are debated in parliament.','img/gezmis.jpg');
 add('Yusuf Aslan','Yusuf Aslan, one of the 3 student revolutionaries whose death sentences are debated in parliament.');
 add('Hüseyin İnan','Hüseyin İnan, one of the 3 student revolutionaries whose death sentences are debated in parliament.');
 add('Ömer İnönü','Ömer İnönü, son of İsmet İnönü.');
 add('Seyfi Öztürk','Seyfi Öztürk, AP spokesman during the parliamentary debate on the death sentences.');
 add('Halit Çelenk','Halit Çelenk, lawyer representing the 3 men sentenced to death.');
 add('Mükerrem Erdoğan','Mükerrem Erdoğan, lawyer representing the 3 men sentenced to death.');
 add('Necdet Uğur','Necdet Uğur, CHP parliamentarian.','img/portraits/NecdetUgur.jpg');
 add('Muhsin Batur','Muhsin Batur, commander of the Turkish Air Force during the Memorandum Period.');
 add('İsmail Hakkı Şengüler','İsmail Hakkı Şengüler, parliamentarian mentioned in the parliamentary disputes.');
 add('Mustafa Hayri Efendi','Mustafa Hayri Efendi, former Sheikh ul-Islam and father of Suat Hayri Ürgüplü.');
 add('Ephraim Elrom','Ephraim Elrom, Israeli consul general in Istanbul.');
 add('Mustafa Kemal Atatürk','Mustafa Kemal Atatürk, founder of the Republic of Turkey and the CHP.');
 const aliases={
  'Atatürk':'Mustafa Kemal Atatürk','Old Pasha':'İsmet İnönü','old Pasha':'İsmet İnönü','İsmet Pasha':'İsmet İnönü','Morrison':'Süleyman Demirel','Uğur':'Necdet Uğur','Batur':'Muhsin Batur','Şengüler':'İsmail Hakkı Şengüler','Erim':'Nihat Erim','Demirel':'Süleyman Demirel','İnönü':'İsmet İnönü','Ecevit':'Bülent Ecevit','Melen':'Ferit Melen','Sunay':'Cevdet Sunay','Feyzioğlu':'Turhan Feyzioğlu','Ürgüplü':'Suat Hayri Ürgüplü','Kamil Kırıkoğlu':'Kâmil Kırıkoğlu','Kırıkoğlu':'Kâmil Kırıkoğlu','Öktem':'İbrahim Öktem','Bozbeyli':'Ferruh Bozbeyli','Tağmaç':'Memduh Tağmaç','Gürler':'Faruk Gürler','Satır':'Kemal Satır','Talu':'Naim Talu','Korutürk':'Fahri Korutürk','Arıburun':'Tekin Arıburun','Sancar':'Semih Sancar','Avcı':'Sabit Osman Avcı','Taylan':'Muhittin Taylan','Paksüt':'Emin Paksüt','Yalçın':'Aydın Yalçın','Atalay':'Sırrı Atalay','Oral':'Hüdai Oral','Topuz':'Ali Topuz','Eyüboğlu':'Orhan Eyüboğlu','Göğüş':'Ali İhsan Göğüş','Neftçi':'Nermin Neftçi','Orhon':'Talat Orhon','Gezmiş':'Deniz Gezmiş',
  'Justice Party':'AP','Democratic Party':'DP','Republican People’s Party':'CHP',"Republican People's Party":'CHP','Republican Party':'CP','National Trust Party':'MGP','National Reliance Party':'MGP','Republican Trust Party':'CGP','National Salvation Party':'MSP','Nationalist Movement Party':'MHP',"Workers' Party of Turkey":'TİP'
 };
 for(const [label,canonicalName] of Object.entries(aliases)){
   const entry=tooltipList.find(t=>t.searchString===canonicalName);
   if(entry&&!tooltipList.some(t=>t.searchString===label))tooltipList.push({...entry,searchString:label,canonicalName,memorandumOnly:['AP','DP','CHP','CP','MGP','CGP','MSP','MHP','TİP'].includes(canonicalName)});
 }
})();
