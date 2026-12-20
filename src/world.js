  // Real East Asian terrain classification by lon/lat!
  function getTerrain(cx, cy) {
    const ll = proj.invert([cx, cy]);
    if (!ll) return 'plain';
    const [lon, lat] = ll;
    // Mountains: Hengduan/Yunnan-Guizhou/Tibet edge, Qinling, Taihang, Changbai, Japan Alps, Taiwan Central
    if ((lon < 105.5 && lat > 23 && lat < 34) ||
        (lon > 106.5 && lon < 111.5 && lat > 33 && lat < 35) ||
        (lon > 112.5 && lon < 114.6 && lat > 35.5 && lat < 40) ||
        (lon > 126.5 && lon < 130.5 && lat > 40.5 && lat < 43) ||
        (lon > 136 && lon < 140 && lat > 35 && lat < 38) ||
        (lon > 120.7 && lon < 121.4 && lat > 22.8 && lat < 24.8)) return 'mountain';
    // Forest / Hills: Greater Khingan, Soviet Taiga, Southeast China hills, N Korea, Burma jungle
    if ((lat > 47) ||
        (lon > 118 && lon < 124 && lat > 44 && lat < 50) ||
        (lon > 110 && lon < 120 && lat > 24 && lat < 29) ||
        (lon > 125 && lon < 129 && lat > 38 && lat < 41.5) ||
        (lon < 101 && lat < 26)) return 'forest';
    return 'plain';
  }
  const TERRAIN_DEF = { plain: 1.0, forest: 1.15, mountain: 1.25 };
  const TERRAIN_NAME = { plain: '平原', forest: '丘陵森林(+15%防)', mountain: '山地(+25%防)' };

  // Fast offscreen raster land mask (1000x faster than atlas.geoContains on Russia 50m!)
  function isLandPixel(cx, cy) {
return onLand(cx,cy);



  }

  let _posMapVer = -1, _posMapRef = null, _posMap = new Map();
  function _syncPosMap(s) {
    if (!s) return _posMap;
    if (_posMapRef === s && _posMapVer === s.units.length) {
      // Quick sanity verify first/last unit key in case a unit moved
      let ok = true;
      for (const u of s.units) { if (u.branch !== 'air' && _posMap.get(u.hk) !== u) { ok = false; break; } }
      if (ok) return _posMap;
    }
    _posMap = new Map();
    for (let i = 0; i < s.units.length; i++) {
      const u = s.units[i];
      if (u.branch !== 'air') _posMap.set(u.hk, u);
    }
    _posMapRef = s; _posMapVer = s.units.length;
    return _posMap;
  }
  const unitAt = (hk, s = state) => s ? (_syncPosMap(s).get(hk) || null) : null;

  // BFS ring finder so reinforcements/recruits NEVER overlap!
  function findFreeHexNear(s, startHk, needSea = false) {
    const seen = new Set([startHk]), q = [startHk];
    while (q.length) {
      const ck = q.shift(), ch = s.hexes[ck];
      if (!ch) continue;
      if (!unitAt(ck, s) && (needSea ? !ch.isLand : ch.isLand)) return ck;
      for (const [dq, dr] of HEX_DIRS) {
        const nk = hkey(ch.q + dq, ch.r + dr);
        if (s.hexes[nk] && !seen.has(nk)) { seen.add(nk); q.push(nk); }
      }
    }
    return null;
  }

  function spawnUnitNear(s, tid, faction, cityId, forceSea = 0, gid = null) {
    const city = s.cities[cityId]; if (!city) return null;
    const t = TEMPLATES.find(x => x.id === tid); if (!t) return null;
    const needSea = forceSea || t.branch === 'navy';
    const hk = findFreeHexNear(s, city.hk, needSea); if (!hk) return null;
    const h = s.hexes[hk], id = 'u' + (s.nextId++);
    if (gid && s.gens[gid] && !s.gens[gid].dead) s.gens[gid].uid = id;
    const gObj = gid && s.gens[gid] ? s.gens[gid] : null;
    const baseHp = t.hp;
    const effHp = gObj ? Math.round(baseHp * getEffectiveRankMult(gObj, { branch:t.branch, lt:t.lt })) : baseHp;
    const nu = { id, tid, name:t.name, faction, branch:t.branch, lt:t.lt, vis:t.vis, sp:t.sp, marine:t.marine||0, heal:t.heal||0, atk:t.atk, def:t.def, siege:t.siege, hp:effHp, maxHp:effHp, range:t.range, move:t.move, maxMove:t.move, acted:false, stunned:0, embarked:false, hk, q:h.q, r:h.r, gid };
    s.units.push(nu);
    return nu;
  }
  function spawnAir(s, tid, faction, cityId) {
    const city = s.cities[cityId]; if (!city) return null;
    const t = TEMPLATES.find(x => x.id === tid); if (!t) return null;
    const id = 'a' + (s.nextId++);
    const na = { id, tid, name:t.name, faction, branch:'air', lt:null, vis:t.vis, sp:t.sp, atk:t.atk, def:t.def, siege:t.siege, hp:t.hp, maxHp:t.hp, range:t.range, move:t.move, maxMove:t.move, acted:false, hk:city.hk, cityId, gid:null };
    s.airWings.push(na);
    return na;
  }

  function buildHexWorld(pf) {
    const hexes = {}, cities = {};
    for (let x = 22; x < VW - 22; x += HEX_R * Math.sqrt(3) * 0.90) {
      for (let y = 22; y < VH - 22; y += HEX_R * 1.46) {
        const { q, r } = xyToHex(x, y);
        const k = hkey(q, r);
        if (hexes[k]) continue;
        const [cx, cy] = hexToXY(q, r);
        if (cx < 0 || cx > VW || cy < 0 || cy > VH) continue;
        const il = isLandPixel(cx, cy); hexes[k] = { q, r, cx, cy, isLand: il, owner: null, cityId: null, terrain: il ? getTerrain(cx, cy) : 'sea' };
      }
    }

    CITIES_MASTER.forEach(c => {
      const [px, py] = proj([c.lon, c.lat]);
      const { q, r } = xyToHex(px, py);
      let bestK = hkey(q, r);
      if (!hexes[bestK] || Object.values(cities).some(ec => ec.hk === bestK)) {
        let bestD = Infinity;
        Object.entries(hexes).forEach(([k,h]) => {
          if (h.cityId) return;
          const d = (h.cx-px)**2 + (h.cy-py)**2;
          if (d < bestD) { bestD = d; bestK = k; }
        });
      }
      hexes[bestK].isLand = true; hexes[bestK].owner = c.o; hexes[bestK].cityId = c.id;
      const airIds = new Set(['nanjing','shanghai','beiping','chongqing','kunming','guangzhou','wuhan','xian','taipei','tokyo','osaka','nagoya','fukuoka','okinawa','seoul','pyongyang','shenyang','dalian','vladivostok','khabarovsk','chita','manila','hongkong','rangoon','mandalay','yanan','taiyuan','harbin','urumqi','jiuquan']);
      let cDef = c.def, cIc = c.ic, cVp = c.vp;
      if (['nanjing','tokyo','shanghai','beiping','chongqing','osaka','vladivostok','manila'].includes(c.id)) {
        cDef = Math.round(c.def * 1.45) + 40; cIc = Math.round(c.ic * 1.55) + 4; cVp = Math.max(c.vp + 3, 8);
      } else if (['wuhan','guangzhou','tianjin','shenyang','harbin','seoul','taipei','hongkong','rangoon','yanan','khabarovsk','chengdu','kunming','xian','fukuoka','nagoya'].includes(c.id)) {
        cDef = Math.round(c.def * 1.2) + 15; cIc = Math.round(c.ic * 1.25) + 2; cVp = Math.max(c.vp + 1, 5);
      } else if (['urumqi','kashgar','lhasa','xining','jiuquan','hami','korla','kangding','xichang','yinchuan','baotou'].includes(c.id)) {
        cDef = Math.round(c.def * 0.62); cIc = Math.max(1, Math.round(c.ic * 0.45)); cVp = 1;
      }
      cities[c.id] = { ...c, def: cDef, ic: cIc, vp: cVp, air: c.air || (airIds.has(c.id) ? 1 : 0), maxDef: cDef, hk: bestK, q: hexes[bestK].q, r: hexes[bestK].r };
    });

    for(const [k,h] of Object.entries(hexes)){
      const cell=REGIONS[k]
      if(!cell)continue
      if(!h.cityId)h.owner=cell[0]
      h.region=cell[1];h.height=cell[2]
    }
    // 1937/07/07: ROC, PRC, SOV all share JPN as enemy; ROC & PRC uneasy truce until 1946
    const wars = {
      ROC:{ROC:0,PRC:0,JPN:1,USA:0,SOV:0,UK:0},
      PRC:{ROC:0,PRC:0,JPN:1,USA:0,SOV:0,UK:0},
      JPN:{ROC:1,PRC:1,JPN:0,USA:0,SOV:0,UK:0},
      USA:{ROC:0,PRC:0,JPN:0,USA:0,SOV:0,UK:0},
      SOV:{ROC:0,PRC:0,JPN:0,USA:0,SOV:0,UK:0},
      UK:{ROC:0,PRC:0,JPN:0,USA:0,SOV:0,UK:0}
    };
    const fac = {
      ROC:{ic:320,pp:90,mp:26000,sup:380},
      PRC:{ic:300,pp:85,mp:24000,sup:380},
      JPN:{ic:360,pp:110,mp:30000,sup:460},
      USA:{ic:280,pp:90,mp:20000,sup:360},
      SOV:{ic:180,pp:75,mp:18000,sup:220},
      UK:{ic:240,pp:80,mp:18000,sup:300}
    };
    const gens = {};
    GENERALS_MASTER.forEach(g => gens[g.id] = { ...g, uid: null });
    const preTrig = HIST_EVENTS.filter(ev => ev.date < '1941/12/01').map(ev => ev.id);
    const s = { pf, date:START_MS, turn:1, ended:false, nextId:1, hexes, cities, wars, fac, gens, units:[], airWings:[], triggered:preTrig, diploCd:{}, techs:{ROC:[],PRC:[],JPN:[],USA:[],SOV:[],UK:[]}, log:[{d:'1941/12/01',t:'太平洋戰爭前夕！中日激戰正酣，蘇日仍維持中立直至 1945 年。點紅格預覽傷害再確認出擊，全佔 168 城獲勝！'}] };

    // Dense 1937 frontline armies lining the borders! (Strictly non-overlapping via BFS)
    const initU = [
      // ROC — Heavy North China, Shanghai & Central reserves
      ['roc_ger','ROC','beiping','ROC_d2'],['std_inf','ROC','beiping'],['std_inf','ROC','baoding'],['roc_sfh','ROC','baoding','ROC_d3'],
      ['std_inf','ROC','tangshan'],['std_inf','ROC','tianjin'],['std_inf','ROC','cangzhou'],['std_inf','ROC','zhangjiakou','ROC_d6'],
      ['std_inf','ROC','shijia'],['std_inf','ROC','jinan'],['std_art','ROC','jinan'],['std_nav','ROC','qingdao'],
      ['std_nav','ROC','shanghai'],['roc_cq','ROC','qingdao'],['std_nav','ROC','guangzhou'],
      ['std_nav','PRC','yantai'],
      ['jpn_yam','JPN','nagasaki'],['jpn_kido','JPN','hiroshima'],['std_nav','JPN','busan'],['std_nav','JPN','seoul'],['std_nav','JPN','kaohsiung'],
      ['std_nav','USA','manila'],['usa_esx','USA','davao'],
      ['sov_pac','SOV','nakhodka'],['std_nav','SOV','yuzhno'],
      ['std_nav','UK','rangoon'],['uk_rn','UK','hongkong'],

      ['roc_ger','ROC','shanghai','ROC_d4'],['std_inf','ROC','shanghai'],['std_inf','ROC','suzhou'],['std_inf','ROC','wuxi'],
      ['roc_ger','ROC','nanjing','ROC_d0'],['std_med','ROC','nanjing'],['roc_m4a4','ROC','nanjing','ROC_d5'],['roc_cq','ROC','shanghai'],['roc_ger','ROC','beiping'],['roc_m5a1','ROC','beiping'],['roc_ger','ROC','shanghai'],['roc_sfh','ROC','shanghai'],['roc_ger','ROC','jinan'],['roc_m4a4','ROC','wuhan'],
      ['std_inf','ROC','hangzhou'],['std_inf','ROC','ningbo'],['std_inf','ROC','wuhu'],['std_inf','ROC','hefei'],
      ['roc_n1','ROC','changsha','ROC_d1'],['std_inf','ROC','wuhan'],['roc_m5a1','ROC','wuhan'],['std_inf','ROC','zhengzhou'],
      ['std_inf','ROC','luoyang'],['std_inf','ROC','kaifeng'],['std_inf','ROC','xuzhou'],['std_inf','ROC','linyi'],
      ['std_inf','ROC','xian'],['std_inf','ROC','chongqing','ROC_d7'],['std_inf','ROC','chengdu'],
      // ROC reinforcement wave (1941 Free China garrison & counterattack reserves)
      ['roc_ger','ROC','chongqing'],['roc_sfh','ROC','chongqing'],['roc_m4a4','ROC','chengdu'],['std_inf','ROC','chengdu'],
      ['roc_n1','ROC','changsha'],['std_inf','ROC','changsha'],['roc_sfh','ROC','changsha'],['roc_ger','ROC','zhengzhou'],
      ['std_inf','ROC','zhengzhou'],['roc_m5a1','ROC','xian'],['std_inf','ROC','lanzhou'],['std_inf','ROC','kunming'],
      ['roc_n1','ROC','guiyang'],['std_inf','ROC','guilin'],['roc_ger','ROC','nanning'],['std_med','ROC','changsha'],['std_inf','ROC','guangzhou'],
      ['std_inf','ROC','fuzhou'],['std_inf','ROC','xiamen'],['std_inf','ROC','guilin'],['std_inf','ROC','kunming'],
      ['std_inf','ROC','lanzhou'],['std_inf','ROC','urumqi'],['std_inf','ROC','hami'],['std_inf','ROC','lhasa'],
      ['std_inf','ROC','xining'],['std_inf','ROC','jiuquan'],['std_inf','ROC','dali'],['std_inf','ROC','kangding'],
      ['std_inf','ROC','nanchang'],['std_inf','ROC','jiujiang'],['std_inf','ROC','xiangyang'],['std_inf','ROC','hengyang'],
      // PRC — Dense Shanxi / Shaanxi / Inner Mongolia border line
      ['prc_8th','PRC','datong','PRC_d1'],['prc_8th','PRC','datong'],['std_inf','PRC','hohhot'],['prc_8th','PRC','hohhot'],
      ['prc_fld','PRC','taiyuan','PRC_d0'],['std_inf','PRC','taiyuan'],['prc_8th','PRC','changzhi'],['std_inf','PRC','changzhi'],
      ['prc_kat','PRC','yulin','PRC_d2'],['prc_8th','PRC','yanan','PRC_d3'],['std_med','PRC','yanan'],['prc_fld','PRC','linfen'],
      ['std_inf','PRC','yuncheng'],['std_inf','PRC','baotou'],['std_inf','PRC','yinchuan'],['std_art','PRC','taiyuan'],
      // JPN — Massive Manchuria, Jehol, East Hebei, Korea & Taiwan pressure!
      ['jpn_div','JPN','chengde','JPN_d0'],['jpn_chiha','JPN','chengde'],['jpn_div','JPN','jinzhou','JPN_d1'],['jpn_chiha','JPN','jinzhou'],
      ['jpn_div','JPN','chifeng'],['jpn_div','JPN','dalian','JPN_d2'],['jpn_96','JPN','jinzhou'],['std_med','JPN','shenyang'],
      ['jpn_div','JPN','shenyang','JPN_d6'],['jpn_div','JPN','anshan'],['jpn_div','JPN','dandong'],['jpn_div','JPN','siping'],
      ['jpn_div','JPN','changchun'],['jpn_div','JPN','jilin'],['jpn_div','JPN','tonghua'],['jpn_div','JPN','harbin'],
      ['jpn_chiha','JPN','harbin'],['jpn_div','JPN','mudan'],['jpn_div','JPN','jiamusi'],['jpn_div','JPN','qiqihar'],
      ['jpn_div','JPN','heihe'],['jpn_div','JPN','pyongyang'],['jpn_div','JPN','hamhung'],['jpn_div','JPN','seoul'],
      ['jpn_snlf','JPN','taipei','JPN_d3'],['jpn_snlf','JPN','kaohsiung'],['jpn_div','JPN','taichung'],['std_nav','JPN','keelung'],
      ['jpn_yam','JPN','osaka','JPN_d4'],['jpn_kido','JPN','fukuoka','JPN_d5'],['std_nav','JPN','dalian'],['std_nav','JPN','okinawa'],
      ['jpn_div','JPN','tokyo','JPN_d7'],['jpn_div','JPN','nagoya'],['jpn_div','JPN','hiroshima'],['jpn_div','JPN','busan'],
      // v21 JPN Imperial Surge (+22 extra elite units -> 63 total, >150% strength vs Allies!)
      ['jpn_chiha','JPN','chengde'],['jpn_96','JPN','chengde'],['jpn_div','JPN','chengde'],
      ['jpn_chiha','JPN','jinzhou'],['jpn_div','JPN','jinzhou'],['jpn_96','JPN','chifeng'],
      ['jpn_chiha','JPN','shenyang'],['jpn_96','JPN','shenyang'],['jpn_div','JPN','dalian'],
      ['jpn_snlf','JPN','shanghai'],['jpn_chiha','JPN','dandong'],['jpn_div','JPN','changchun'],
      ['jpn_div','JPN','harbin'],['jpn_96','JPN','harbin'],['jpn_div','JPN','jilin'],
      ['jpn_div','JPN','qiqihar'],['jpn_div','JPN','pyongyang'],['jpn_div','JPN','seoul'],
      ['jpn_snlf','JPN','taipei'],['jpn_kido','JPN','okinawa'],['jpn_yam','JPN','tokyo'],['std_nav','JPN','hiroshima'],
      // v23 1941/12/01 occupied frontline garrisons (+6 -> 69 JPN units total)
      ['jpn_div','JPN','beiping'],['jpn_chiha','JPN','nanjing'],['jpn_div','JPN','wuhan'],
      ['jpn_snlf','JPN','guangzhou'],['jpn_96','JPN','xuzhou'],['jpn_div','JPN','hangzhou'],
      // v24 Real Army Surge (+36 divisions -> 105 JPN units total, zero magic buffs!)
      ['jpn_div','JPN','beiping'],['jpn_chiha','JPN','beiping'],['jpn_96','JPN','beiping'],
      ['jpn_div','JPN','tianjin'],['jpn_chiha','JPN','tianjin'],['jpn_div','JPN','shijia'],
      ['jpn_96','JPN','shijia'],['jpn_div','JPN','jinan'],['jpn_chiha','JPN','jinan'],
      ['jpn_div','JPN','qingdao'],['jpn_div','JPN','yantai'],['jpn_div','JPN','xuzhou'],
      ['jpn_chiha','JPN','xuzhou'],['jpn_div','JPN','nanjing'],['jpn_96','JPN','nanjing'],
      ['jpn_div','JPN','hefei'],['jpn_chiha','JPN','hefei'],['jpn_div','JPN','suzhou'],
      ['jpn_div','JPN','shanghai'],['jpn_chiha','JPN','shanghai'],['jpn_96','JPN','shanghai'],
      ['jpn_div','JPN','hangzhou'],['jpn_div','JPN','ningbo'],['jpn_div','JPN','nanchang'],
      ['jpn_chiha','JPN','nanchang'],['jpn_div','JPN','wuhan'],['jpn_chiha','JPN','wuhan'],
      ['jpn_96','JPN','wuhan'],['jpn_div','JPN','yichang'],['jpn_snlf','JPN','fuzhou'],
      ['jpn_snlf','JPN','xiamen'],['jpn_div','JPN','guangzhou'],['jpn_chiha','JPN','guangzhou'],
      ['jpn_snlf','JPN','hainan'],['jpn_div','JPN','shantou'],['jpn_div','JPN','wenzhou'],
      // SOV Far East — Heavy armored wall on Manchukuo border!
      ['sov_is2','SOV','vladivostok','SOV_d0'],['sov_t34','SOV','ussuri','SOV_d1'],['sov_rifle','SOV','ussuri'],
      ['sov_kat','SOV','vladivostok','SOV_d3'],['sov_pac','SOV','vladivostok','SOV_d4'],['std_med','SOV','khabarovsk'],
      ['sov_rifle','SOV','manzhouli','SOV_d2'],['sov_rifle','SOV','ulanude'],
      // Power shifted from SOV to PRC so the endgame focuses on ROC / PRC / JPN
      ['prc_t34','PRC','yanan'],['prc_t34','PRC','taiyuan'],['prc_kat','PRC','datong'],
      ['prc_fld','PRC','yulin'],['prc_fld','PRC','changzhi'],['prc_8th','PRC','linfen'],
      ['prc_8th','PRC','yanan'],['std_art','PRC','yulin'],
      // USA Philippines
      ['usa_usmc','USA','manila','USA_d0'],['usa_esx','USA','manila','USA_d1'],['usa_iowa','USA','cebu','USA_d2'],
      ['std_inf','USA','cebu','USA_d3'],['usa_m4','USA','manila'],['std_inf','USA','baguio'],['std_med','USA','manila'],
      // UK Commonwealth
      ['uk_gurkha','UK','mandalay','UK_d0'],['uk_rn','UK','hongkong','UK_d1'],['uk_rm','UK','hongkong','UK_d2'],
      ['uk_mat','UK','rangoon','UK_d3'],['uk_25p','UK','mandalay'],['std_inf','UK','myitkyina'],['std_inf','UK','sittwe'],['std_med','UK','rangoon']
    ];
    initU.forEach(([tid,f,cid,gid]) => spawnUnitNear(s, tid, f, cid, 0, gid||null));

    // v11: Guarantee >= 1 unit per 3 border hexes across ALL land frontiers!
    (function fillBorderGarrisons() {
      const borderHexes = Object.entries(s.hexes).filter(([k, h]) => {
        if (!h.isLand || !h.owner) return false;
        return HEX_DIRS.some(([dq, dr]) => {
          const nh = s.hexes[hkey(h.q + dq, h.r + dr)];
          return nh && nh.isLand && nh.owner && nh.owner !== h.owner;
        });
      });
      const placed = new Set(s.units.map(u => u.hk));
      borderHexes.sort((a, b) => a[1].q - b[1].q || a[1].r - b[1].r);
      borderHexes.forEach(([hk, h]) => {
        if (placed.has(hk)) return;
        // Check if any friendly unit already within 2 hexes (ensures ~1 per 3 border hexes density!)
        const nearFriend = [...placed].some(pk => {
          const ph = s.hexes[pk];
          return ph && ph.owner === h.owner && hdist(ph, h) < 2;
        });
        if (nearFriend) return;
        const poolMap = {
          ROC: ['roc_ger','roc_ger','roc_m5a1','roc_sfh','std_inf'],
          PRC: ['std_inf','prc_8th','prc_8th','prc_fld'],
          JPN: ['jpn_div','std_inf','jpn_chiha','std_inf'],
          USA: ['std_inf','usa_usmc'],
          SOV: ['sov_rifle','sov_t34','sov_rifle','std_inf'],
          UK:  ['std_inf','uk_gurkha']
        };
        const arr = poolMap[h.owner] || ['std_inf'];
        const tid = arr[(Math.abs(h.q) + Math.abs(h.r)) % arr.length];
        const t = TEMPLATES.find(x => x.id === tid) || TEMPLATES[0];
        const id = 'u' + (s.nextId++);
        s.units.push({ id, tid:t.id, name:t.name, faction:h.owner, branch:t.branch, lt:t.lt, vis:t.vis, sp:t.sp, marine:t.marine||0, heal:t.heal||0, atk:t.atk, def:t.def, siege:t.siege, hp:t.hp, maxHp:t.hp, range:t.range, move:t.move, maxMove:t.move, acted:false, stunned:0, embarked:false, hk, q:h.q, r:h.r, gid:null });
        placed.add(hk);
      });
    })();
    // Starting air wings parked at airfields (do NOT occupy ground hexes!)
    spawnAir(s, 'std_air', 'ROC', 'chongqing');
    spawnAir(s, 'jpn_zero', 'JPN', 'tokyo');
    spawnAir(s, 'jpn_zero', 'JPN', 'taipei');
    spawnAir(s, 'usa_b29', 'USA', 'manila');
    spawnAir(s, 'sov_il2', 'SOV', 'vladivostok');
    spawnAir(s, 'uk_spit', 'UK', 'hongkong');

    // v15: Imperial Japanese Navy Pacific Ocean fleets (open sea coordinates)
    function spawnNavyAtCoord(tid, faction, lon, lat) {
      if (!proj) return null;
      const [px, py] = proj([lon, lat]);
      let bestK = null, bestD = Infinity;
      Object.entries(s.hexes).forEach(([k, h]) => {
        if (h.isLand || unitAt(k, s)) return;
        const d = (h.cx - px) ** 2 + (h.cy - py) ** 2;
        if (d < bestD) { bestD = d; bestK = k; }
      });
      if (!bestK) return null;
      const t = TEMPLATES.find(x => x.id === tid); if (!t) return null;
      const h = s.hexes[bestK], id = 'u' + (s.nextId++);
      const nu = { id, tid, name:t.name, faction, branch:t.branch, lt:t.lt, vis:t.vis, sp:t.sp, marine:0, heal:0, atk:t.atk, def:t.def, siege:t.siege, hp:t.hp, maxHp:t.hp, range:t.range, move:t.move, maxMove:t.move, acted:false, stunned:0, embarked:false, hk:bestK, q:h.q, r:h.r, gid:null };
      s.units.push(nu);
      return nu;
    }
    [
      ['jpn_kido', 142.8, 34.8], // 東京外海・機動部隊
      ['jpn_yam',  141.6, 31.2], // 伊豆・小笠原北側太平洋
      ['std_nav',  136.5, 31.6], // 本州南方太平洋
      ['std_nav',  133.2, 29.8], // 九州東南方海域
      ['jpn_kido', 131.5, 24.8], // 菲律賓海（沖繩以南）
      ['std_nav',  139.2, 26.8]  // 硫磺島・小笠原航線
    ].forEach(([tid, lon, lat]) => spawnNavyAtCoord(tid, 'JPN', lon, lat));

    Logistics.init(s);return s;
  }

