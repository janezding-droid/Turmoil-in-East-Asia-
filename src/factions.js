  const FACTIONS = {
    ROC: { id:'ROC', name:'中華民國', short:'國軍', color:'#2b79d4', fill:'rgba(43,121,212,0.44)', border:'#7bc0ff', uniform:'#676e4f', cap:'#4c5239', trim:'#d9b65c',
      flag:`<svg viewBox="0 0 32 22"><rect width="32" height="22" fill="#c72822"/><rect width="16" height="11" fill="#002b7f"/><circle cx="8" cy="5.5" r="3" fill="#fff"/></svg>`,
      roundel:`<circle r="6.5" fill="#002b7f" stroke="#fff" stroke-width="1.2"/><circle r="2.8" fill="#fff"/>`,
      desc:'以重慶為大後方，守住長沙與西南，伺機收復武漢、南京與上海。' },
    PRC: { id:'PRC', name:'中華人民共和國', before1949:'中共（紅軍／八路軍）', short:'共軍', color:'#cc3e37', fill:'rgba(204,62,55,0.46)', border:'#ff9187', uniform:'#485942', cap:'#364531', trim:'#e3473c',
      flag:`<svg viewBox="0 0 32 22"><rect width="32" height="22" fill="#c42c24"/><polygon points="6,3 7.1,6.4 10.6,6.4 7.8,8.4 8.9,11.8 6,9.7 3.1,11.8 4.2,8.4 1.4,6.4 4.9,6.4" fill="#ffde34"/></svg>`,
      roundel:`<circle r="6.5" fill="#c42c24" stroke="#ffde34" stroke-width="1.1"/><polygon points="0,-3.8 1,-1 3.8,-1 1.5,0.8 2.4,3.5 0,1.8 -2.4,3.5 -1.5,0.8 -3.8,-1 -1,-1" fill="#ffde34"/>`,
      desc:'起家於延安、太原與榆林；1945/08 將獲蘇聯遠東軍支援與重裝備！' },
    JPN: { id:'JPN', name:'日本', short:'日軍', color:'#d9a12b', fill:'rgba(217,161,43,0.44)', border:'#ffdd78', uniform:'#817047', cap:'#625433', trim:'#f0c94f',
      flag:`<svg viewBox="0 0 32 22"><rect width="32" height="22" fill="#f3efe4"/><circle cx="16" cy="11" r="5.5" fill="#bc002d"/></svg>`,
      roundel:`<circle r="6.5" fill="#f4f0e4" stroke="#8a7a52" stroke-width="1"/><circle r="3.3" fill="#bc002d"/>`,
      desc:'掌控滿洲、朝鮮、台灣與日本本土，重兵壓境華北與蘇滿邊界。' },
    USA: { id:'USA', name:'美國亞太軍團', short:'美軍', color:'#38a172', fill:'rgba(56,161,114,0.44)', border:'#7ef2bc', uniform:'#4f5e42', cap:'#38442f', trim:'#e5c86b',
      flag:`<svg viewBox="0 0 32 22"><rect width="32" height="22" fill="#b22234"/><rect y="3" width="32" height="2" fill="#fff"/><rect y="7" width="32" height="2" fill="#fff"/><rect y="11" width="32" height="2" fill="#fff"/><rect y="15" width="32" height="2" fill="#fff"/><rect y="19" width="32" height="2" fill="#fff"/><rect width="14" height="12" fill="#3c3b6e"/></svg>`,
      roundel:`<circle r="6.5" fill="#2c3e75" stroke="#fff" stroke-width="1.1"/><polygon points="0,-3.8 1,-1 3.8,-1 1.5,0.8 2.4,3.5 0,1.8 -2.4,3.5 -1.5,0.8 -3.8,-1 -1,-1" fill="#fff"/>`,
      desc:'駐守馬尼拉與宿霧，1941/12 珍珠港後全面參戰，航母與海軍陸戰隊極強。' },
    SOV: { id:'SOV', name:'蘇聯遠東軍', short:'蘇軍', color:'#8a3a7a', fill:'rgba(138,58,122,0.46)', border:'#e08cd1', uniform:'#5e5942', cap:'#4a4633', trim:'#d93838',
      flag:`<svg viewBox="0 0 32 22"><rect width="32" height="22" fill="#b81d18"/><polygon points="7,3 8.2,6.4 11.8,6.4 8.9,8.5 10,11.9 7,9.8 4,11.9 5.1,8.5 2.2,6.4 5.8,6.4" fill="#ffd93b"/></svg>`,
      roundel:`<circle r="6.5" fill="#9c2222" stroke="#ffd93b" stroke-width="1.1"/><polygon points="0,-3.8 1,-1 3.8,-1 1.5,0.8 2.4,3.5 0,1.8 -2.4,3.5 -1.5,0.8 -3.8,-1 -1,-1" fill="#ffd93b"/>`,
      desc:'駐防海參崴與伯力，擁有 IS-2 與 T-34 鋼鐵洪流；牽制日本並支援中共。' },
    UK: { id:'UK', name:'英聯邦', short:'英軍', color:'#2d9e9b', fill:'rgba(45,158,155,0.44)', border:'#7ef0ed', uniform:'#6e664d', cap:'#57503c', trim:'#c9b46b',
      flag:`<svg viewBox="0 0 32 22"><rect width="32" height="22" fill="#012169"/><path d="M0,0 L32,22 M32,0 L0,22" stroke="#fff" stroke-width="3.5"/><path d="M0,0 L32,22 M32,0 L0,22" stroke="#c8102e" stroke-width="1.8"/><path d="M16,0 V22 M0,11 H32" stroke="#fff" stroke-width="5.5"/><path d="M16,0 V22 M0,11 H32" stroke="#c8102e" stroke-width="3"/></svg>`,
      roundel:`<circle r="6.5" fill="#012169" stroke="#fff" stroke-width="1.1"/><circle r="4.1" fill="#fff"/><circle r="2.2" fill="#c8102e"/>`,
      desc:'駐防香港、曼德勒與仰光，專精叢林防衛與皇家海軍巡洋艦隊。' }
  };
  const fname = (fid, ds) => (fid==='PRC' && ds<'1949/10/01') ? FACTIONS.PRC.before1949 : (FACTIONS[fid]?.name || fid);

  // Unit templates: unique stats, balanced IC/MP/SUP, plus MEDIC unit!
  const TEMPLATES = [
    // Standards (all 6 factions)
    { id:'std_inf', branch:'land', lt:'inf', name:'標準步兵師', sp:0, vis:'inf', f:['ROC','PRC','JPN','USA','SOV','UK'], atk:16, def:16, siege:11, hp:100, ic:31, mp:990, sup:22, range:1, move:4, desc:'下海自動變運輸船。' },
    { id:'std_med', branch:'land', lt:'med', name:'野戰醫療兵', sp:0, vis:'med', f:['ROC','PRC','JPN','USA','SOV','UK'], atk:6, def:14, siege:2, hp:90, ic:35, mp:385, sup:20, range:1, move:4, heal:40, desc:'城外唯一治療單位！每回合替友軍回血+40。' },
    { id:'std_tnk', branch:'land', lt:'tank', name:'裝甲戰車營', sp:0, vis:'tank', f:['ROC','PRC','JPN','USA','SOV','UK'], atk:28, def:20, siege:18, hp:125, ic:62, mp:605, sup:50, range:1, move:5, desc:'擊殺可連擊！' },
    { id:'std_art', branch:'land', lt:'art', name:'野戰火炮團', sp:0, vis:'art', f:['ROC','PRC','JPN','USA','SOV','UK'], atk:24, def:10, siege:32, hp:90, ic:51, mp:495, sup:44, range:2, move:3, desc:'無反擊・專拆城防。' },
    { id:'std_nav', branch:'navy', lt:null, name:'驅逐護衛艦隊', sp:0, vis:'dd', f:['ROC','PRC','JPN','USA','SOV','UK'], atk:22, def:18, siege:22, hp:135, ic:72, mp:495, sup:55, range:2, move:5, desc:'須港口建造。' },
    { id:'std_air', branch:'air', lt:null, name:'混成航空中隊', sp:0, vis:'prop', f:['ROC','PRC','JPN','USA','SOV','UK'], atk:22, def:14, siege:20, hp:95, ic:55, mp:242, sup:39, range:4, move:4, desc:'駐機場不佔地格・遠距轟炸。' },
    // ROC Specials
    { id:'roc_ger', branch:'land', lt:'inf', name:'德械教導師', sp:1, vis:'elite_inf', f:['ROC'], atk:25, def:27, siege:16, hp:142, ic:51, mp:1045, sup:35, range:1, move:4, desc:'高防德式精銳（鋼盔＋重步槍）。' },
    { id:'roc_n1', branch:'land', lt:'inf', name:'遠征軍新一軍', sp:1, vis:'elite_inf', f:['ROC'], atk:29, def:23, siege:20, hp:146, ic:57, mp:1100, sup:42, range:1, move:4, desc:'美械王牌步兵。' },
    { id:'roc_m5a1', branch:'land', lt:'tank', name:'駐印 M5A1 戰車營', sp:1, vis:'hv_tank', f:['ROC','USA'], atk:33, def:22, siege:20, hp:140, ic:68, mp:616, sup:53, range:1, move:6, desc:'高速輕型坦克（連擊）。' },
    { id:'roc_m4a4', branch:'land', lt:'tank', name:'駐印 M4A4 戰車營', sp:1, vis:'hv_tank', f:['ROC'], atk:35, def:24, siege:23, hp:148, ic:75, mp:638, sup:61, range:1, move:5, desc:'叢林突破謝爾曼（連擊）。' },
    { id:'roc_sfh', branch:'land', lt:'art', name:'150mm sFH18 重砲', sp:1, vis:'hv_art', f:['ROC'], atk:29, def:12, siege:41, hp:96, ic:64, mp:484, sup:57, range:2, move:3, desc:'德製重榴砲（無反擊）。' },
    { id:'roc_cq', branch:'navy', lt:null, name:'重慶號輕巡艦隊', sp:1, vis:'bb', f:['ROC'], atk:31, def:26, siege:29, hp:188, ic:101, mp:638, sup:75, range:2, move:5, desc:'主力巡洋艦（須港口）。' },
    { id:'roc_avg', branch:'air', lt:null, name:'飛虎隊 P-40', sp:1, vis:'jet', f:['ROC'], atk:29, def:20, siege:21, hp:116, ic:68, mp:231, sup:48, range:4, move:4, desc:'傳奇志願航空隊。' },
    // PRC Specials
    { id:'prc_8th', branch:'land', lt:'inf', name:'八路軍主力團', sp:1, vis:'elite_inf', f:['PRC'], atk:22, def:24, siege:14, hp:132, ic:37, mp:1210, sup:26, range:1, move:5, desc:'高機動游擊主力。' },
    { id:'prc_fld', branch:'land', lt:'inf', name:'野戰軍主力縱隊', sp:1, vis:'elite_inf', f:['PRC'], atk:28, def:25, siege:22, hp:150, ic:51, mp:1320, sup:37, range:1, move:4, desc:'正規野戰攻堅核心。' },
    { id:'prc_t34', branch:'land', lt:'tank', name:'T-34/85 功臣號營', sp:1, vis:'hv_tank', f:['PRC'], atk:38, def:27, siege:27, hp:160, ic:77, mp:616, sup:64, range:1, move:5, desc:'蘇援重甲鐵拳（連擊）。' },
    { id:'prc_kat', branch:'land', lt:'art', name:'喀秋莎火箭砲營', sp:1, vis:'rocket', f:['PRC'], atk:34, def:10, siege:43, hp:92, ic:64, mp:473, sup:62, range:2, move:4, desc:'高機動齊射火箭車（/）。' },
    { id:'prc_ans', branch:'navy', lt:null, name:'鞍山級驅逐艦隊', sp:1, vis:'bb', f:['PRC'], atk:34, def:24, siege:27, hp:180, ic:97, mp:616, sup:72, range:2, move:5, desc:'主力驅逐編隊（須港口）。' },
    { id:'prc_mig', branch:'air', lt:null, name:'米格-15 殲擊聯隊', sp:1, vis:'jet', f:['PRC'], atk:39, def:30, siege:26, hp:134, ic:95, mp:242, sup:66, range:5, move:5, desc:'後掠翼噴射戰機。' },
    // JPN Specials
    { id:'jpn_div', branch:'land', lt:'inf', name:'常設精銳師團', sp:1, vis:'elite_inf', f:['JPN'], atk:26, def:22, siege:17, hp:138, ic:50, mp:1045, sup:36, range:1, move:4, desc:'日軍主力常備師團。' },
    { id:'jpn_snlf', branch:'land', lt:'inf', marine:1, name:'特別陸戰隊', sp:1, vis:'marine', f:['JPN'], atk:30, def:20, siege:18, hp:128, ic:53, mp:935, sup:40, range:1, move:4, desc:'兩棲強襲無登陸減傷！' },
    { id:'jpn_chiha', branch:'land', lt:'tank', name:'九七式新砲塔戰車', sp:1, vis:'hv_tank', f:['JPN'], atk:31, def:21, siege:21, hp:136, ic:64, mp:594, sup:53, range:1, move:5, desc:'47mm 砲戰車（連擊）。' },
    { id:'jpn_96', branch:'land', lt:'art', name:'九六式 15cm 榴砲', sp:1, vis:'hv_art', f:['JPN'], atk:27, def:13, siege:39, hp:98, ic:61, mp:495, sup:55, range:2, move:3, desc:'攻城榴彈砲。' },
    { id:'jpn_yam', branch:'navy', lt:null, name:'大和級戰艦編隊', sp:1, vis:'bb', f:['JPN'], atk:48, def:42, siege:49, hp:275, ic:160, mp:990, sup:105, range:2, move:5, desc:'460mm 三聯裝主砲巨獸。' },
    { id:'jpn_kido', branch:'navy', lt:null, name:'翔鶴航母機動隊', sp:1, vis:'cv', f:['JPN'], atk:41, def:28, siege:35, hp:212, ic:134, mp:902, sup:92, range:3, move:6, desc:'艦載機群（/）。' },
    { id:'jpn_zero', branch:'air', lt:null, name:'零式艦戰聯隊', sp:1, vis:'jet', f:['JPN'], atk:31, def:18, siege:17, hp:108, ic:66, mp:220, sup:47, range:5, move:4, desc:'長航程高機動戰機。' },
    // USA Specials
    { id:'usa_usmc', branch:'land', lt:'inf', marine:1, name:'美國海軍陸戰隊', sp:1, vis:'marine', f:['USA'], atk:30, def:26, siege:23, hp:152, ic:57, mp:1045, sup:44, range:1, move:4, desc:'越島強襲無登陸減傷！' },
    { id:'usa_m4', branch:'land', lt:'tank', name:'M4 謝爾曼裝甲營', sp:1, vis:'hv_tank', f:['USA'], atk:36, def:26, siege:25, hp:156, ic:79, mp:660, sup:66, range:1, move:5, desc:'均衡裝甲主力（連擊）。' },
    { id:'usa_m2', branch:'land', lt:'art', name:'M2 長腳湯姆重砲', sp:1, vis:'hv_art', f:['USA'], atk:33, def:11, siege:46, hp:102, ic:68, mp:528, sup:64, range:2, move:3, desc:'155mm 重砲。' },
    { id:'usa_esx', branch:'navy', lt:null, name:'艾塞克斯級航母群', sp:1, vis:'cv', f:['USA'], atk:45, def:34, siege:41, hp:242, ic:145, mp:990, sup:99, range:3, move:6, desc:'太平洋最強航母群。' },
    { id:'usa_iowa', branch:'navy', lt:null, name:'愛荷華級戰艦群', sp:1, vis:'bb', f:['USA'], atk:46, def:39, siege:47, hp:260, ic:152, mp:935, sup:101, range:2, move:6, desc:'高速主力岸轟艦隊。' },
    { id:'usa_b29', branch:'air', lt:null, name:'B-29 超級堡壘', sp:1, vis:'bomber', f:['USA'], atk:25, def:22, siege:52, hp:145, ic:108, mp:308, sup:83, range:6, move:4, desc:'超遠程四發重轟（禁核彈）。' },
    // SOV Specials (Far East Red Army)
    { id:'sov_rifle', branch:'land', lt:'inf', name:'近衛紅旗步兵師', sp:1, vis:'elite_inf', f:['SOV'], atk:28, def:26, siege:20, hp:150, ic:51, mp:1155, sup:37, range:1, move:4, desc:'遠東紅軍主力近衛師。' },
    { id:'sov_is2', branch:'land', lt:'tank', name:'IS-2 重戰車團', sp:1, vis:'hv_tank', f:['SOV'], atk:42, def:31, siege:30, hp:172, ic:86, mp:616, sup:70, range:1, move:5, desc:'122mm 重甲洪流（連擊）。' },
    { id:'sov_t34', branch:'land', lt:'tank', name:'近衛 T-34/85 營', sp:1, vis:'hv_tank', f:['SOV'], atk:38, def:26, siege:26, hp:158, ic:75, mp:594, sup:61, range:1, move:5, desc:'大興安嶺閃電突擊。' },
    { id:'sov_kat', branch:'land', lt:'art', name:'近衛喀秋莎火箭團', sp:1, vis:'rocket', f:['SOV'], atk:36, def:10, siege:46, hp:96, ic:66, mp:484, sup:64, range:2, move:4, desc:'史達林風琴齊射（/）。' },
    { id:'sov_pac', branch:'navy', lt:null, name:'太平洋巡洋艦支隊', sp:1, vis:'bb', f:['SOV'], atk:32, def:26, siege:28, hp:190, ic:101, mp:660, sup:75, range:2, move:5, desc:'海參崴主力艦隊（須港口）。' },
    { id:'sov_il2', branch:'air', lt:null, name:'伊爾-2 強擊機隊', sp:1, vis:'bomber', f:['SOV'], atk:33, def:24, siege:30, hp:128, ic:75, mp:231, sup:53, range:4, move:4, desc:'裝甲對地轟炸機。' },
    // Research / Historical Era Unlockables (reqTech set; NO nukes!)
    // Faction-exclusive research unlock units (ZERO cross-faction bleed, NO nukes!)
    { id:'roc_m10',   branch:'land', lt:'art',  reqTech:'roc_art',   name:'國軍美援155重砲團', sp:1, vis:'hv_art',  f:['ROC'], atk:44, def:14, siege:48, hp:108, ic:101, mp:385, sup:77, range:3, move:4, desc:'國軍專屬／1941：遠程美式重砲營。' },
    { id:'roc_p51',   branch:'air',  lt:null,   reqTech:'roc_jet',   name:'P-51 野馬／F-86 聯隊', sp:1, vis:'jet', f:['ROC'], atk:44, def:33, siege:29, hp:146, ic:99, mp:275, sup:70, range:6, move:5, desc:'國軍專屬／1945：高速美援制空打擊群。' },
    { id:'roc_m46',   branch:'land', lt:'tank', reqTech:'roc_mbt',   name:'M46 巴頓戰車營', sp:1, vis:'hv_tank', f:['ROC'], atk:48, def:38, siege:33, hp:192, ic:105, mp:660, sup:84, range:1, move:6, desc:'國軍專屬／1950：重甲美式戰車營（連擊）。' },
    { id:'prc_kat41', branch:'land', lt:'art',  reqTech:'prc_kat',   name:'解放軍喀秋莎火箭營', sp:1, vis:'rocket', f:['PRC'], atk:47, def:12, siege:50, hp:104, ic:105, mp:396, sup:81, range:3, move:4, desc:'中共專屬／1941：多管齊射壓制陣地。' },
    { id:'prc_mig15', branch:'air',  lt:null,   reqTech:'prc_jet',   name:'米格-15／殲-5 噴射隊', sp:1, vis:'jet', f:['PRC'], atk:45, def:34, siege:30, hp:148, ic:101, mp:275, sup:73, range:6, move:5, desc:'中共專屬／1945：高爬升噴射截擊機群。' },
    { id:'prc_t59',   branch:'land', lt:'tank', reqTech:'prc_mbt',   name:'T-54／59 式戰車團', sp:1, vis:'hv_tank', f:['PRC'], atk:50, def:39, siege:34, hp:196, ic:106, mp:682, sup:86, range:1, move:6, desc:'中共專屬／1950：蘇系厚甲主戰坦克（連擊）。' },
    { id:'jpn_ho_ro', branch:'land', lt:'art',  reqTech:'jpn_art',   name:'四式重迫／火箭砲隊', sp:1, vis:'rocket', f:['JPN'], atk:43, def:12, siege:46, hp:100, ic:101, mp:374, sup:77, range:3, move:4, desc:'日軍專屬／1941：本土要塞火箭火力營。' },
    { id:'jpn_yam_r', branch:'navy', lt:null,   reqTech:'jpn_navy',  name:'大和型電探主力艦隊', sp:1, vis:'bb', f:['JPN'], atk:53, def:44, siege:48, hp:268, ic:152, mp:880, sup:99, range:3, move:6, desc:'日軍專屬／1943：配備雷達射控的超弩級戰艦。' },
    { id:'jpn_kikka', branch:'air',  lt:null,   reqTech:'jpn_jet',   name:'橘花／震電噴射中隊', sp:1, vis:'jet', f:['JPN'], atk:44, def:32, siege:30, hp:142, ic:101, mp:264, sup:72, range:6, move:5, desc:'日軍專屬／1945：決戰高速截擊噴射機。' },
    { id:'usa_calli', branch:'land', lt:'art',  reqTech:'usa_art',   name:'M4 卡利奧普火箭坦', sp:1, vis:'rocket', f:['USA'], atk:45, def:22, siege:46, hp:122, ic:108, mp:418, sup:84, range:3, move:5, desc:'美軍專屬／1941：裝甲多管火箭支援營。' },
    { id:'usa_f86',   branch:'air',  lt:null,   reqTech:'usa_jet',   name:'F-86 軍刀噴射聯隊', sp:1, vis:'jet', f:['USA'], atk:46, def:34, siege:30, hp:150, ic:103, mp:286, sup:73, range:6, move:5, desc:'美軍專屬／1945：太平洋空優主力戰機。' },
    { id:'usa_m48',   branch:'land', lt:'tank', reqTech:'usa_mbt',   name:'M48 巴頓重裝師', sp:1, vis:'hv_tank', f:['USA'], atk:50, def:38, siege:35, hp:198, ic:108, mp:682, sup:88, range:1, move:6, desc:'美軍專屬／1950：美軍冷戰主力戰車（連擊）。' },
    { id:'sov_bm13',  branch:'land', lt:'art',  reqTech:'sov_kat',   name:'BM-13 喀秋莎衛隊團', sp:1, vis:'rocket', f:['SOV'], atk:48, def:13, siege:52, hp:108, ic:106, mp:396, sup:81, range:3, move:4, desc:'蘇軍專屬／1941：史達林管風琴齊射營。' },
    { id:'sov_mig',   branch:'air',  lt:null,   reqTech:'sov_jet',   name:'蘇聯米格-15 聯隊', sp:1, vis:'jet', f:['SOV'], atk:45, def:34, siege:31, hp:148, ic:101, mp:275, sup:73, range:6, move:5, desc:'蘇軍專屬／1945：遠東高速噴射航空團。' },
    { id:'sov_is3',   branch:'land', lt:'tank', reqTech:'sov_mbt',   name:'IS-3／T-54 突擊團', sp:1, vis:'hv_tank', f:['SOV'], atk:52, def:41, siege:36, hp:208, ic:112, mp:704, sup:90, range:1, move:6, desc:'蘇軍專屬／1950：梭魚頭重甲突擊戰車（連擊）。' },
    { id:'uk_landm',  branch:'land', lt:'art',  reqTech:'uk_art',    name:'英軍地毯式火箭砲營', sp:1, vis:'rocket', f:['UK'], atk:43, def:14, siege:45, hp:104, ic:99, mp:374, sup:77, range:3, move:4, desc:'英聯邦專屬／1941：遠程岸轟與野戰火箭營。' },
    { id:'uk_meteor', branch:'air',  lt:null,   reqTech:'uk_jet',    name:'格洛斯特流星噴射隊', sp:1, vis:'jet', f:['UK'], atk:44, def:33, siege:29, hp:145, ic:99, mp:275, sup:70, range:6, move:5, desc:'英聯邦專屬／1945：初代同盟噴射截擊機。' },
    { id:'uk_cent',   branch:'land', lt:'tank', reqTech:'uk_mbt',    name:'百夫長主力戰車團', sp:1, vis:'hv_tank', f:['UK'], atk:49, def:40, siege:34, hp:196, ic:106, mp:660, sup:84, range:1, move:6, desc:'英聯邦專屬／1950：經典英式主戰坦克（連擊）。' },
    // UK Specials (British Commonwealth)
    { id:'uk_gurkha', branch:'land', lt:'inf', name:'廓爾喀精銳旅', sp:1, vis:'elite_inf', f:['UK'], atk:28, def:26, siege:18, hp:144, ic:48, mp:935, sup:35, range:1, move:4, desc:'叢林白刃戰王牌。' },
    { id:'uk_rm', branch:'land', lt:'inf', marine:1, name:'皇家陸戰突擊隊', sp:1, vis:'marine', f:['UK'], atk:27, def:23, siege:19, hp:138, ic:53, mp:902, sup:40, range:1, move:4, desc:'無登陸懲罰！' },
    { id:'uk_mat', branch:'land', lt:'tank', name:'瑪蒂爾達重坦營', sp:1, vis:'hv_tank', f:['UK'], atk:32, def:30, siege:22, hp:162, ic:73, mp:594, sup:59, range:1, move:4, desc:'超厚裝甲移動堡壘（連擊）。' },
    { id:'uk_25p', branch:'land', lt:'art', name:'25磅加農榴砲團', sp:1, vis:'hv_art', f:['UK'], atk:28, def:12, siege:36, hp:96, ic:57, mp:473, sup:51, range:2, move:3, desc:'英聯邦可靠野戰砲。' },
    { id:'uk_rn', branch:'navy', lt:null, name:'遠東戰艦編隊', sp:1, vis:'bb', f:['UK'], atk:40, def:35, siege:40, hp:232, ic:130, mp:858, sup:90, range:2, move:5, desc:'皇家海軍威爾斯親王號。' },
    { id:'uk_spit', branch:'air', lt:null, name:'噴火戰鬥機中隊', sp:1, vis:'jet', f:['UK'], atk:34, def:25, siege:20, hp:118, ic:73, mp:231, sup:53, range:4, move:4, desc:'防空攔截王牌。' }
  ];

  // v16: Faction-exclusive Research Trees (ZERO cross-faction bleed, NO nukes!)
  const RESEARCH_TREES = {
    ROC: [
      { id:'med_plus', name:'國軍野戰救護體系', cost:{ic:80,pp:35,sup:50}, year:'1938/07/01', desc:'強化全軍城內整補回血（研發另得 IC+40/SUP+40）。' },
      { id:'roc_art',  name:'美援 155 重砲計畫', cost:{ic:120,pp:45,sup:75}, year:'1941/06/01', desc:'解鎖「國軍美援155重砲團」（3格遠程攻堅）。' },
      { id:'roc_jet',  name:'空軍美援噴射換裝', cost:{ic:190,pp:70,sup:110}, year:'1945/06/01', desc:'解鎖「P-51 野馬／F-86 聯隊」。' },
      { id:'roc_mbt',  name:'駐軍裝甲現代化',   cost:{ic:230,pp:85,sup:130}, year:'1950/01/01', desc:'解鎖「M46 巴頓戰車營」（連擊）。' }
    ],
    PRC: [
      { id:'med_plus', name:'戰地衛生縱隊制度', cost:{ic:80,pp:35,sup:50}, year:'1938/07/01', desc:'強化全軍城內整補回血（研發另得 IC+40/SUP+40）。' },
      { id:'prc_kat',  name:'蘇援喀秋莎火砲',   cost:{ic:120,pp:45,sup:75}, year:'1941/06/01', desc:'解鎖「解放軍喀秋莎火箭營」（3格多管齊射）。' },
      { id:'prc_jet',  name:'米格／殲-5 航空隊', cost:{ic:190,pp:70,sup:110}, year:'1945/06/01', desc:'解鎖「米格-15／殲-5 噴射隊」。' },
      { id:'prc_mbt',  name:'重裝 59 式換裝',   cost:{ic:230,pp:85,sup:130}, year:'1950/01/01', desc:'解鎖「T-54／59 式戰車團」（連擊）。' }
    ],
    JPN: [
      { id:'med_plus', name:'陸海軍野戰醫療隊', cost:{ic:80,pp:35,sup:50}, year:'1938/07/01', desc:'強化全軍城內整補回血（研發另得 IC+40/SUP+40）。' },
      { id:'jpn_art',  name:'四式火箭迫砲研發', cost:{ic:120,pp:45,sup:75}, year:'1941/06/01', desc:'解鎖「四式重迫／火箭砲隊」。' },
      { id:'jpn_navy', name:'聯合艦隊電探升級', cost:{ic:165,pp:60,sup:95}, year:'1943/01/01', desc:'解鎖「大和型電探主力艦隊」。' },
      { id:'jpn_jet',  name:'決戰噴射機計畫',   cost:{ic:195,pp:72,sup:112}, year:'1945/06/01', desc:'解鎖「橘花／震電噴射中隊」。' }
    ],
    USA: [
      { id:'med_plus', name:'美軍野戰醫院後勤', cost:{ic:80,pp:35,sup:50}, year:'1938/07/01', desc:'強化全軍城內整補回血（研發另得 IC+40/SUP+40）。' },
      { id:'usa_art',  name:'卡利奧普火箭裝甲', cost:{ic:120,pp:45,sup:75}, year:'1941/06/01', desc:'解鎖「M4 卡利奧普火箭坦」。' },
      { id:'usa_jet',  name:'太平洋軍刀空優',   cost:{ic:190,pp:70,sup:110}, year:'1945/06/01', desc:'解鎖「F-86 軍刀噴射聯隊」。' },
      { id:'usa_mbt',  name:'巴頓裝甲現代化',   cost:{ic:230,pp:85,sup:130}, year:'1950/01/01', desc:'解鎖「M48 巴頓重裝師」（連擊）。' }
    ],
    SOV: [
      { id:'med_plus', name:'紅軍戰地救護編制', cost:{ic:80,pp:35,sup:50}, year:'1938/07/01', desc:'強化全軍城內整補回血（研發另得 IC+40/SUP+40）。' },
      { id:'sov_kat',  name:'近衛喀秋莎計畫',   cost:{ic:120,pp:45,sup:75}, year:'1941/06/01', desc:'解鎖「BM-13 喀秋莎衛隊團」。' },
      { id:'sov_jet',  name:'紅軍米格噴射隊',   cost:{ic:190,pp:70,sup:110}, year:'1945/06/01', desc:'解鎖「蘇聯米格-15 聯隊」。' },
      { id:'sov_mbt',  name:'IS-3／T-54 重甲',  cost:{ic:240,pp:88,sup:135}, year:'1950/01/01', desc:'解鎖「IS-3／T-54 突擊團」（連擊）。' }
    ],
    UK: [
      { id:'med_plus', name:'皇家陸軍醫療團',   cost:{ic:80,pp:35,sup:50}, year:'1938/07/01', desc:'強化全軍城內整補回血（研發另得 IC+40/SUP+40）。' },
      { id:'uk_art',   name:'遠程火箭岸轟計畫', cost:{ic:120,pp:45,sup:75}, year:'1941/06/01', desc:'解鎖「英軍地毯式火箭砲營」。' },
      { id:'uk_jet',   name:'皇家流星噴射中隊', cost:{ic:190,pp:70,sup:110}, year:'1945/06/01', desc:'解鎖「格洛斯特流星噴射隊」。' },
      { id:'uk_mbt',   name:'百夫長主力戰車',   cost:{ic:230,pp:85,sup:130}, year:'1950/01/01', desc:'解鎖「百夫長主力戰車團」（連擊）。' }
    ]
  };
  const getTechTree = fid => RESEARCH_TREES[fid] || RESEARCH_TREES.ROC;
  const hasTech = (fid, tid) => Boolean(state?.techs?.[fid]?.includes(tid));
  // v16: +2 movement for all land and navy units for brisk grand-strategy pacing!




  // Arms names & General signature active skills!
  const ARMS_LABEL = { inf:'步兵', tank:'坦克', art:'火炮', navy:'海軍', air:'空軍' };
  const SKILL_POOL = [
    { name:'閃擊重擊', type:'blitz', cd:3, desc:'造成 1.9 倍重擊傷害（無視部分防禦）' },
    { name:'牽制癱瘓', type:'freeze', cd:3, desc:'傷害並使敵軍癱瘓 1 回合（無法移動與攻擊）' },
    { name:'砲火破城', type:'siege', cd:3, desc:'對目標造成 2.5 倍城防破壞與範圍殺傷' },
    { name:'範圍轟擊', type:'barrage', cd:4, desc:'轟擊目標周圍 2 格內最多 3 支敵軍' },
    { name:'戰地急救', type:'heal', cd:3, desc:'自身回血 +55，相鄰友軍各回血 +30' },
    { name:'統帥振奮', type:'inspire', cd:4, desc:'回血 +45 並重置移動與行動次數（再動一次！）' },
    { name:'固守反擊', type:'fortify', cd:3, desc:'回血 +35 並對鄰格敵軍造成反擊震盪' },
    { name:'魚雷齊射', type:'torpedo', cd:3, desc:'遠距 3 格強襲，造成 2.1 倍傷害' },
    { name:'決死衝鋒', type:'charge', cd:3, desc:'強力突擊造成 1.8 倍傷害且不受反擊' },
    { name:'奇襲穿插', type:'ambush', cd:3, desc:'造成 1.5 倍傷害並凍結敵軍 1 回合' }
  ];
