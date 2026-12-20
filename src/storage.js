  const VW = 2200, VH = 1700, HEX_R = 19;
  const HEX_DIRS = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
  const hkey = (q,r) => `${q},${r}`;
  const hdist = (a,b) => Math.max(Math.abs(a.q-b.q), Math.abs(a.q+a.r-b.q-b.r), Math.abs(a.r-b.r));
  const hexToXY = (q, r) => [HEX_R * Math.sqrt(3) * (q + r/2), HEX_R * 1.5 * r];
  function hexRound(fq, fr) {
    const fs = -fq - fr;
    let q = Math.round(fq), r = Math.round(fr), s = Math.round(fs);
    const dq = Math.abs(q-fq), dr = Math.abs(r-fr), ds = Math.abs(s-fs);
    if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
    return { q, r };
  }
  const xyToHex = (x, y) => hexRound((Math.sqrt(3)/3 * x - 1/3 * y) / HEX_R, (2/3 * y) / HEX_R);
  function hexPoly(cx, cy, r = HEX_R) {
    const pts = [];
    for (let i = 0; i < 6; i++) { const a = (Math.PI/180)*(60*i-30); pts.push(`${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`); }
    return pts.join(' ');
  }

  let state = null, pickFaction = 'ROC', selUnitId = null, selHexKey = null;
  let assignGenForUnit = null, recFilter = 'all', poolTab = 'standby';
  let svg, gZoom, proj, pathGen, theaterFeats = [], landMaskData = null, zoomBeh = null, mapReady = false, currentK = 1;

  const setWar = (s,a,b,v) => { if(a!==b){ s.wars[a][b]=v; s.wars[b][a]=v; } };
  const atWar = (a,b) => state && a!==b && Boolean(state.wars[a]?.[b]);
  // Rank multiplier (特級上將/元帥/五星上將 -> 200%!) + WC4 Star bonus (1★ = +8 flat!)
  function getRankMult(rankStr) {
    if (!rankStr) return 1.0;
    if (rankStr.includes('特級上將') || rankStr.includes('五星上將') || rankStr.includes('元帥')) return 2.0;
    if (rankStr.includes('一級上將') || rankStr.includes('大將') || rankStr.includes('主帥')) return 1.75;
    if (rankStr.includes('二級上將')) return 1.55;
    if (rankStr.includes('上將')) return 1.45;
    if (rankStr.includes('中將')) return 1.3;
    if (rankStr.includes('少將')) return 1.2;
    return 1.1;
  }
  const starStr = n => '★'.repeat(Math.max(1, Math.min(6, n))) + '☆'.repeat(Math.max(0, 6 - Math.min(6, n)));
  const STAR_FLAT = 8;
  function getUnitArm(u) {
    if (!u) return 'inf';
    if (u.branch === 'navy') return 'navy';
    if (u.branch === 'air') return 'air';
    if (u.lt === 'tank') return 'tank';
    if (u.lt === 'art') return 'art';
    return 'inf';
  }
  function isGenMatch(g, u) {
    if (!g || !g.arms) return true;
    return g.arms.includes(getUnitArm(u));
  }
  function getGenFit(g, u) {
    return isGenMatch(g, u) ? 1.0 : 0.25;
  }
  function getEffectiveRankMult(g, u) {
    if (!g) return 1.0;
    const rm = getRankMult(g.r);
    return isGenMatch(g, u) ? rm : (1.0 + (rm - 1.0) * 0.2);
  }
  const armsBadges = g => (g.arms||[]).map(a => ARMS_LABEL[a] || a).join('／');
  const fmtDate = ms => { const d=new Date(ms); return `${d.getUTCFullYear()}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${String(d.getUTCDate()).padStart(2,'0')}`; };
  function toast(msg){if(computing)return; const el=document.getElementById('toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove('show'),2400); }
  function log(msg){ if(!state)return; state.log.unshift({d:fmtDate(state.date),t:msg}); if(state.log.length>50)state.log.pop(); renderMiniLog(); }
  function slimState(s) {
    const owners = {}, cDefs = {};
    Object.entries(s.hexes || {}).forEach(([k, h]) => { if (h && h.owner) owners[k] = h.owner; });
    Object.entries(s.cities || {}).forEach(([id, c]) => { cDefs[id] = c.def; });
    const cCount = Object.values(s.cities || {}).filter(c => s.hexes[c.hk]?.owner === s.pf).length;
    return {
      defeated:s.defeated||0,heldCQ:s.heldCQ??true,history:s.history||[],initialCities:s.initialCities,rating:s.rating,freePlay:!!s.freePlay,plans:s.plans,awards:s.awards||[],tutorial:s.tutorial??-1,storySeen:s.storySeen||[],storyIntro:s.storyIntro||0,schemaVersion:3,_slim:1, savedAt: Date.now(), cCount,
      pf: s.pf, date: s.date, turn: s.turn, ended: s.ended, nextId: s.nextId,
      owners, cDefs, wars: s.wars, fac: s.fac, gens: s.gens,
      units: s.units, airWings: s.airWings, triggered: s.triggered,
      diploCd: s.diploCd || {}, techs: s.techs, log: (s.log || []).slice(0, 60)
    };
  }
  function hydrateState(raw) {
    if (!raw) return null;
    if (!raw._slim) return raw; // backwards compatible with legacy full saves
    const base = buildHexWorld(raw.pf || 'ROC');
    Object.entries(raw.owners || {}).forEach(([k, o]) => { if (base.hexes[k]) base.hexes[k].owner = o; });
    Object.entries(raw.cDefs || {}).forEach(([id, d]) => { if (base.cities[id]) base.cities[id].def = d; });
    base.date = raw.date; base.turn = raw.turn; base.ended = !!raw.ended; base.nextId = raw.nextId || 1;
    base.wars = raw.wars || base.wars; base.fac = raw.fac || base.fac; base.gens = raw.gens || base.gens;
    base.units = raw.units || []; base.airWings = raw.airWings || [];
    if((raw.schemaVersion||1)<3)for(const a of base.airWings)if(a.faction==='ROC'&&a.cityId==='nanjing'&&base.hexes[a.hk].owner!=='ROC'&&base.hexes[base.cities.chongqing.hk].owner==='ROC'){a.cityId='chongqing';a.hk=base.cities.chongqing.hk} base.triggered = raw.triggered || []; base.diploCd = raw.diploCd || {};
    base.techs = raw.techs || base.techs; base.log = raw.log || [];
base.freePlay=!!raw.freePlay;base.plans=raw.plans||base.plans;base.awards=raw.awards||[];base.tutorial=raw.tutorial??-1;base.storySeen=raw.storySeen||[];base.storyIntro=raw.storyIntro||0;Logistics.init(base);base.defeated=raw.defeated||0;base.heldCQ=raw.heldCQ??true;base.history=raw.history||[];base.initialCities=raw.initialCities;base.rating=raw.rating
    return base;
  }
  let _idbCache = {};
  function idbOpen(cb) {
    try {
      if (!window.indexedDB) { cb(null); return; }
      const req = indexedDB.open('east_asia_saves_db', 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('slots'); };
      req.onsuccess = () => cb(req.result);
      req.onerror = () => cb(null);
    } catch (e) { cb(null); }
  }
  function writeSlotData(key, s) {
    const slim = slimState(s);
    const json = JSON.stringify(slim);
    _idbCache[key] = JSON.parse(json);touched.add(key);
    let lsOk = false;
    try { localStorage.setItem(key, json); lsOk = true; } catch (e) {}
    idbOpen(db => {
      if (!db) return;
      try { db.transaction('slots', 'readwrite').objectStore('slots').put(json, key); } catch (e) {}
    });
    return lsOk;
  }
  function save(silent=false){if(computing)return;
    if(!state) return;
    const ok = writeSlotData(SAVE_KEY, state);
    if (!silent) toast(ok ? '已儲存進度（本機存檔）' : '⚠️ 瀏覽器限制本機儲存，已暫存於本次視窗');
  }
  function loadSave(){
return restore(readRaw(SAVE_KEY));



  }
  // Hydrate IndexedDB mirror on startup in case localStorage was cleared
  idbOpen(db => {
    if (!db) return;
    try {
      const tx = db.transaction('slots', 'readonly').objectStore('slots');
      ['east_asia_autosave','east_asia_slot_1','east_asia_slot_2','east_asia_slot_3'].forEach(k => {
        const g = tx.get(k);
        g.onsuccess = () => {
          if (g.result&&!touched.has(k)) {
            try {
              const parsed = JSON.parse(g.result);
if(valid(parsed)&&(!readRaw(k)||parsed.savedAt>readRaw(k).savedAt)){_idbCache[k]=parsed;if(mapReady)renderStart();localStorage.setItem(k,g.result)}

            } catch (e) {}
          }
        };
      });
    } catch (e) {}
  });

