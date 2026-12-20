  // ---------- HEX MOVEMENT + WC4 AMPHIBIOUS EMBARK / DISEMBARK ----------
  function getMoveHexes(u) {
    if (!u || u.branch === 'air' || u.move <= 0 || u.stunned > 0) return {};
    const dist = { [u.hk]: 0 };
    const q = [u.hk];
    while (q.length) {
      const ck = q.shift(), ch = state.hexes[ck];
      if (!ch || dist[ck] >= u.move) continue;
      for (const [dq, dr] of HEX_DIRS) {
        const nk = hkey(ch.q + dq, ch.r + dr), nh = state.hexes[nk];
        if (!nh || dist[nk] !== undefined || unitAt(nk)) continue;
        if (u.branch === 'navy' && nh.isLand) continue;
        if (nh.cityId && state.cities[nh.cityId].def > 0 && atWar(u.faction, nh.owner)) continue;
        // Land unitEmbark / Disembark rule:
        // If standing on land and stepping into sea -> marks 'embark' (ends remaining move after boarding!)
        // If already embarked and stepping onto land -> marks 'disembark' (ends remaining move!)
        if (u.branch === 'land') {
          if (!u.embarked && !nh.isLand) {
            if (dist[ck] === 0) dist[nk] = -1; // special embark marker
            continue;
          }
          if (u.embarked && nh.isLand) {
            if (dist[ck] === 0) dist[nk] = -2; // special disembark marker
            continue;
          }
        }
        dist[nk] = dist[ck] + 1;
        q.push(nk);
      }
    }
    delete dist[u.hk];
    return dist;
  }

let orderGrid,gridRank
  function getAttackHexes(u) {
    if (!u || u.acted || u.branch === 'air' || u.lt === 'med' || u.stunned > 0) return [];
    const res = [];
    for(let dq=-u.range;dq<=u.range;dq++)for(let dr=-u.range;dr<=u.range;dr++){
const k=hkey(u.q+dq,u.r+dr),h=state.hexes[k];if(!h)continue;
      if (k === u.hk) continue;
      const d = hdist(u, h);
      if (d < 1 || d > u.range) continue;
      const eu = unitAt(k);
      if (eu && atWar(u.faction, eu.faction)) { res.push(k); continue; }
      if (h.cityId && state.cities[h.cityId].def > 0 && atWar(u.faction, h.owner)) res.push(k);
}
    if(orderGrid!==state.hexes){orderGrid=state.hexes;gridRank=new Map(Object.keys(orderGrid).map((k,i)=>[k,i]))}
return res.sort((a,b)=>gridRank.get(a)-gridRank.get(b));
  }

  function getHealHexes(u) {
    if (!u || u.acted || u.lt !== 'med' || u.embarked) return [];
const res=[]
for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
const k=hkey(u.q+x,u.r+y),h=state.hexes[k],f=unitAt(k)
if(k!==u.hk&&h&&f&&f.faction===u.faction&&f.hp<f.maxHp&&hdist(u,h)<=2)res.push(k)}
if(orderGrid!==state.hexes){orderGrid=state.hexes;gridRank=new Map(Object.keys(orderGrid).map((k,i)=>[k,i]))}
return res.sort((a,b)=>gridRank.get(a)-gridRank.get(b))




  }

  function calcPreview(u,tk){return simulateCombat(u,tk)}
  function simulateCombat(u,tk,kind='normal',general=null){
    if(kind!=='normal'){
     const dmg=kind==='air'?Math.round(u.atk*1.25):skillDamage(u,general)
     return {dmg,counter:0,siegeDmg:general?.skill.type==='siege'?Math.round(u.siege*2.5):0,eu:unitAt(tk)}
    }
    const h = state.hexes[tk], eu = unitAt(tk), city = h?.cityId ? state.cities[h.cityId] : null;
    const g = u.gid ? state.gens[u.gid] : null;
    const fit = g ? getGenFit(g, u) : 1.0;
    const rMult = g ? getEffectiveRankMult(g, u) : 1.0;
    const baseAtk = (u.embarked ? Math.round(u.atk * 0.5) : u.atk) + (g ? Math.round(g.a * STAR_FLAT * fit) : 0);
    const amphPen = (u.embarked && h?.isLand && !u.marine) ? 0.78 : 1;
    const tDef = (h && h.isLand && h.terrain) ? (TERRAIN_DEF[h.terrain] || 1) : 1;
    const rocHomeDef = (eu && eu.faction === 'ROC' && h && h.isLand && h.owner === 'ROC') ? 1.18 : 1.0;
    const supMult = [.67,.86,1][Logistics.level(state,u)]/(eu?[.76,.91,1][Logistics.level(state,eu)]:1);
    const seaMult = (getSeasonInfo().id === 'winter' && u.faction !== 'SOV' && h && h.cy < 540) ? 0.85 : 1;
    const spDefMult = (eu && hasTech(eu.faction, 'sp_def')) ? 1.12 : 1.0;
    const jpnAtkBuff = 1.0;
    const jpnDefBuff = eu?.faction==='PRC'&&h.isLand?(h.terrain==='mountain'?1.65:1.28):1;
    const dmg = Math.max(8, Math.round(baseAtk * jpnAtkBuff * (0.55 + 0.45 * (u.hp / u.maxHp)) * (1 + (rMult - 1) * 0.55) * amphPen * supMult * seaMult / (tDef * rocHomeDef * spDefMult * jpnDefBuff)));
    const siegeDmg = city ? Math.max(6, Math.round((u.siege + (g ? Math.round(g.p * 4 * fit) : 0)) * (1 + (rMult - 1) * 0.4) * (u.embarked ? 0.6 : 1))) : 0;
    let counter = 0;
    if (eu && !u.acted && hdist(u, h) === 1 && eu.hp - dmg > 0 && eu.branch !== 'air' && !eu.stunned) {
      const eg = eu.gid ? state.gens[eu.gid] : null;
      const eFit = eg ? getGenFit(eg, eu) : 1.0;
      const eDef = (eu.embarked ? Math.round(eu.def * 0.5) : eu.def) + (eg ? Math.round(eg.d * STAR_FLAT * eFit) : 0);
      const eMult = eg ? getEffectiveRankMult(eg, eu) : 1.0;
      counter = Math.max(5, Math.round(eDef * 0.48 * (1 + (eMult - 1) * 0.4)));
    }
    return { dmg, siegeDmg, counter, eu, city };
  }

  function killUnit(u, atName) {if(!computing&&typeof Story!=='undefined'&&u.faction===state.pf)Story.event('lost');
    if(atWar(state.pf,u.faction))state.defeated=(state.defeated||0)+1;
    if (u.gid && state.gens[u.gid]) {
      const g = state.gens[u.gid];
      g.uid = null;
const trapped=HEX_DIRS.every(([x,y])=>{const k=hkey(u.q+x,u.r+y);return !state.hexes[k]||atWar(u.faction,unitAt(k)?.faction||state.hexes[k].owner)})
if(!trapped||/蔣|毛澤東|裕仁|史達林|羅斯福|邱吉爾|山本五十六|朱德|丘吉爾/.test(g.n)||Math.random()>.08){
 g.recover=state.turn+4;log('【重傷撤退】'+g.n+' 將於第 '+g.recover+' 回合歸隊')
}else{
      g.dead = true;
      g.deadDate = fmtDate(state.date);
      g.deadAt = atName || '東亞前線';
      log(`☠【將領陣亡】${FACTIONS[u.faction].short} ${g.r}「${g.n}」於 ${g.deadAt} 戰死！`);
      if (u.faction === state.pf) toast(`☠ 我方名將 ${g.n} 陣亡！已記入陣亡名冊`);
}
    }
    state.units = state.units.filter(x => x.id !== u.id);
    if (selUnitId === u.id) selUnitId = null;
  }

  function doMoveUnit(u, tk, pl = true) {
    const mvs = getMoveHexes(u);
    const step = mvs[tk]; if (step === undefined) return;
    const h = state.hexes[tk];
    if (step === -1) { u.embarked = true; u.move = 0; if (pl) toast('已登船！可渡海前往敵岸登陸'); }
    else if (step === -2) { u.embarked = false; u.move = 0; if (pl) toast('成功登陸！恢復陸軍作戰'); }
    else { u.move = Math.max(0, u.move - step); }
    u.hk = tk; u.q = h.q; u.r = h.r; _posMapVer=-1;if(pl)selHexKey=tk;
    if (u.branch === 'land' && h.isLand && h.owner !== u.faction &&  atWar(u.faction, h.owner)) {
      h.owner = conquer(u,h);if(pl)Logistics.invalidate();
      if (pl) toast('已佔領該格領土！');
    }
    if(pl){sfx('move');guideStep('move')}
if(pl){renderDynamic();updateActionBar()}
  }

  function doHealUnit(med, tk) {
    const fu = unitAt(tk); if (!fu || med.acted) return;
    if (state.fac[med.faction].sup < 10) return toast('補給不足（需 10 ⛽）');
    
    const gain = Math.min(fu.maxHp - fu.hp, med.heal || 40);
    if(!Logistics.repair(state.fac[med.faction],fu,gain,10))return toast('整補所需人力或裝備不足')
    fu.hp += gain; med.acted = true; med.move = 0;
    sfx('heal'); toast(`${med.name} 治療 ${fu.name} +${gain} HP！`);
    renderAll();
  }

  function doCityRepair(u) {
    const h = state.hexes[u.hk];
    if (!h?.cityId || h.owner !== u.faction) return toast('只有在我方城市內才能整補！城外請用醫療兵。');
    if (u.hp >= u.maxHp) return toast('兵力已滿，無需整補。');
    if (state.fac[u.faction].sup < 12) return toast('補給不足（需 12 ⛽）');
    
    const gain = Math.min(u.maxHp - u.hp, 35);
    if(!Logistics.repair(state.fac[u.faction],u,gain,12))return toast("整補所需人力或裝備不足");u.hp += gain; u.acted = true; u.move = 0;
    sfx('heal'); toast(`${u.name} 於 ${state.cities[h.cityId].n} 整補 +${gain} HP`);
    renderAll();
  }

  // v17: Seasonal Weather (based on real in-game month)
  function getSeasonInfo(ms = state?.date || START_MS) {
    const m = new Date(ms).getUTCMonth() + 1;
    if (m === 12 || m <= 2) return { id:'winter', name:'冬季雪戰', icon:'❄', col:'#9ad8ff' };
    if (m >= 3 && m <= 5) return { id:'spring', name:'春季', icon:'🌸', col:'#ffb7d5' };
    if (m >= 6 && m <= 8) return { id:'summer', name:'夏季雨季', icon:'☀', col:'#ffd966' };
    return { id:'autumn', name:'秋季', icon:'🍂', col:'#ffae66' };
  }

  // v17: Cached BFS Supply Line & Encirclement check!
  let _supplyCacheTurn = -1, _supplyCacheHexes = new Map();
  function isUnitSupplied(u){return Logistics.level(state,u)===2}
  // v17: General XP & Level-Up!
  function grantGenXP(u, amt) {
    if (!u || !u.gid || !state?.gens?.[u.gid]) return;
    const g = state.gens[u.gid];
    g.xp = (g.xp || 0) + amt;
    g.lvl = g.lvl || 1;
    if (g.xp >= 100) {
      g.xp -= 100; g.lvl++;
      if (g.a < 5) g.a++;
      else if (g.d < 5) g.d++;
      else if (g.p < 5) g.p++;
      log(`⭐【將領晉升】${FACTIONS[u.faction].short}「${g.n}」升至 Lv.${g.lvl}，星級強化！`);
      if (u.faction === state.pf) toast(`⭐ ${g.n} 戰功晉升至 Lv.${g.lvl}！`);
    }
  }

  // v17: Lightweight SVG Tracer Arc + Burst Flash on #layer-fx
  function spawnTracer(x1, y1, x2, y2, col = '#ffdd66') {if(computing)return;
    shot(x1,y1,x2,y2,col)
  }
  function spawnFx(cx, cy, text, col = '#ffdd66') {if(computing)return;
    const g = atlas.select('#layer-fx');
    if(!effectRate)return;const el = g.append('text').attr('x',cx).attr('y',cy-14).attr('text-anchor','middle').attr('fill',col).attr('stroke','#000').attr('stroke-width',0.6).attr('paint-order','stroke').attr('font-size',13).attr('font-weight',900).text(text);
    el.transition().duration(680).attr('y',cy-42).style('opacity',0).remove();
  }

  function doAttackHex(u, tk, pl = true) {
    const h = state.hexes[tk]; if (!h) return;
    const pv = calcPreview(u, tk);
    const _ah = state.hexes[u.hk];
    if (_ah && h) spawnTracer(_ah.cx, _ah.cy, h.cx, h.cy, u.faction === state.pf ? '#ffd966' : '#ff786e');
    const placeName = h.cityId ? state.cities[h.cityId].n : '前線戰場';
    if(pl){sfx('fire');guideStep('attack');if(effectRate)recoil(u);if(typeof Story!=='undefined')Story.event('attack')}
    let killed = false;
    if (pv.eu) {
      pv.eu.hp -= pv.dmg; spawnFx(h.cx, h.cy, `-${pv.dmg}`, '#ff786e');
      if (pv.eu.hp <= 0) {
        killed = true; killUnit(pv.eu, placeName); grantGenXP(u, 35);if(pl&&typeof Story!=='undefined')Story.event('kill');
        if (u.lt === 'tank' && !u.embarked) { u.acted = false; if (pl) toast('坦克突破連擊！可再打一格'); }
        else { u.acted = true; }
      } else u.acted = true;
    } else u.acted = true;

    if (pv.city) {
      pv.city.def = Math.max(0, pv.city.def - pv.siegeDmg);
      spawnFx(h.cx, h.cy + 14, `城防-${pv.siegeDmg}`, '#f2d586');
    }
    if (pv.counter > 0 && u.hp > 0) {
      u.hp -= pv.counter; spawnFx(state.hexes[u.hk].cx, state.hexes[u.hk].cy, `反擊-${pv.counter}`, '#ffb86c');
      if (u.hp <= 0) { killUnit(u, placeName); renderAll(); return; }
    }
    if (pv.city && pv.city.def <= 0 && !unitAt(tk) && u.branch === 'land' && u.range === 1 && u.hp > 0) {
      h.owner = conquer(u,h);if(pl)Logistics.invalidate(); pv.city.def = Math.round(pv.city.maxDef * 0.45);
      u.hk = tk; u.q = h.q; u.r = h.r; u.embarked = false; _posMapVer=-1;if(pl)selHexKey=tk;
      grantGenXP(u, 50); _supplyCacheTurn = -1; log(`${FACTIONS[u.faction].short} 攻克 ${pv.city.n}！`);
      if (pl) { if(effectRate)document.getElementById('map-svg').animate([{filter:'brightness(1.7)'},{filter:'none'}],500/effectRate);sfx('cap'); toast(`成功佔領 ${pv.city.n}！`);if(typeof Story!=='undefined')Story.event('capture'); }
    } else if (killed && !pv.city && u.branch === 'land' && u.range === 1 && u.hp > 0 && h.isLand) {
      h.owner = u.faction; u.hk = tk; u.q = h.q; u.r = h.r; u.embarked = false; _posMapVer=-1;if(pl)selHexKey=tk;
    }
    checkEndGame();
    renderAll();
  }

  function calcIncome(fid) {
    let ic = 0, pp = 0, mp = 0, sup = 0;
    Object.values(state.cities).forEach(c => {
      if (state.hexes[c.hk]?.owner !== fid) return;
      ic += c.ic * 1.15; pp += c.vp * 0.6; mp += c.vp * 35; sup += (c.port ? 6 : 4) + c.ic * 0.7;
    });
    // Owned land hexes also contribute a modest territorial bonus
    let ownedTiles = 0;
    Object.values(state.hexes).forEach(h => { if (h.isLand && h.owner === fid) ownedTiles++; });
    ic += ownedTiles * 0.04; mp += ownedTiles * 1.0; sup += ownedTiles * 0.03;
    let upIc = 0, upSup = 0, upMp = 0;
    state.units.forEach(u => {
      if (u.faction !== fid) return;
      if (u.branch === 'navy') { upIc += 1.4; upSup += 1.0; upMp += 14; }
      else { upIc += 0.8; upSup += 0.5; upMp += 10; }
    });
    state.airWings.forEach(a => {
      if (a.faction !== fid) return;
      upIc += 1.0; upSup += 0.7;
    });
const ratio=Math.max(0,state.units.filter(u=>u.faction===fid).length-({ROC:118,PRC:39,SOV:35,JPN:135}[fid]||45))
upIc+=ratio*1.7+ratio*ratio*.018;upSup+=ratio*1.2;upMp+=ratio*18
if(fid==='JPN'){ic*=.69;mp*=.68}
if(fid==='ROC'){ic*=.78;mp*=.83}
if(fid==='PRC'){ic*=1.4;mp*=1.45}
    return {
      ic: Math.max(fid === state.pf ? 32 : (fid === 'JPN' ? 45 : (fid === 'SOV' ? 18 : 28)), Math.round((fid === 'SOV' ? ic * 0.72 : ic) - upIc)),
      pp: Math.max(5, Math.round(pp)),
      mp: Math.max(250, Math.round(mp - upMp)),
      sup: Math.max(fid === state.pf ? 26 : 22, Math.round(sup - upSup))
    };
  }
