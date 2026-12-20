  function checkEndGame() {if(computing)return;
    if (!state || state.ended) return;
    const allC = Object.values(state.cities);
    const myCount = allC.filter(c => state.hexes[c.hk]?.owner === state.pf).length;
    const total = allC.length;
    const hostileAlive = Object.keys(FACTIONS).some(fid => fid !== state.pf && atWar(state.pf, fid) && allC.some(c => state.hexes[c.hk]?.owner === fid));
    const hasEnemies = Object.keys(FACTIONS).some(fid => fid !== state.pf && atWar(state.pf, fid));
    if (myCount === 0) {
      state.ended = true;
      showEndModal(false, '我方已喪失所有領土，戰線全面潰敗。', myCount, total);
    } else if (!state.freePlay&&(myCount === total || (hasEnemies && !hostileAlive))) {
      state.ended = true;
      showEndModal(true, '其他交戰國已全部投降或喪失所有領土，你奪得東亞最終勝利！', myCount, total);
    }
  }
  function showEndModal(win, msg, myCount, total) {
    const kia = state ? Object.values(state.gens || {}).filter(g => g.f === state.pf && g.dead).length : 0;
    const turn = state ? state.turn : 1;
    const dStr = state ? fmtDate(state.date) : '1945/08/15';
    const fName = state ? fname(state.pf, dStr) : '中華民國';
    const rank = win ? (turn <= 45 ? 'S+' : (turn <= 85 ? 'S' : (turn <= 140 ? 'A' : 'B'))) : (turn >= 60 ? 'B' : 'C');
    let comment = '';
    if (win) {
      if (turn <= 45) comment = `「神乎其技的閃電統帥！」指揮部全體起立鼓掌——你僅用 ${turn} 回合便橫掃東亞，連敵軍主力都沒來得及反應，這場戰役必將寫進軍事教科書！`;
      else if (kia <= 2) comment = `「穩健而仁慈的戰神！」你在極少名將犧牲的情況下贏得最終勝利，補給線與前線調度堪稱教科書級別，弟兄們以你為榮！`;
      else comment = `「不屈不撓的鋼鐵意志！」歷經 ${turn} 回合的血戰與反攻，你硬是在絕境中扭轉乾坤，為 ${fName} 寫下永垂不朽的勝章！`;
    } else {
      if (turn >= 60) comment = `「雖敗猶榮，浴血到底！」你硬生生扛住了強敵 ${turn} 回合才倒下，每一座失守的城市都讓對手付出了慘痛代價，重整旗鼓下次一定能反殺！`;
      else comment = `「兵家常事，東山再起！」這局敵軍攻勢太猛，下次開局記得善用補給線包圍、兩段式攻擊預覽與名將技能，穩住防線再發動大反攻！`;
    }
    const emb = document.getElementById('end-emblem');
    emb.textContent = win ? '🏆' : '🕯';
    emb.className = 'end-emblem ' + (win ? 'win' : 'lose');
    const rk = document.getElementById('end-rank');
    rk.textContent = `戰績評等：${rank}`;
    rk.style.background = win ? '#5c4514' : '#4a1e1e';
    rk.style.color = win ? '#ffe58f' : '#ffb3b3';
    rk.style.borderColor = win ? '#f2c94c' : '#c95252';
    document.getElementById('end-title').textContent = win ? '🎉 戰役勝利！東亞霸業' : '💀 戰役失敗・戰線潰敗';
    document.getElementById('end-desc').textContent = msg;
    document.getElementById('end-stats').innerHTML = `
      <div>陣營：<strong>${fName}</strong></div>
      <div>最終日期：<strong>${dStr}</strong></div>
      <div>總回合數：<strong>第 ${turn} 回合</strong></div>
      <div>控制城市：<strong>${myCount} / ${total}</strong></div>
      <div>陣亡名將：<strong>${kia} 位</strong></div>
      <div>結果：<strong>${win ? '🏆 勝利' : '🕯 戰敗'}</strong></div>`;
    const cEl = document.getElementById('end-comment');
    cEl.textContent = comment;
    cEl.className = 'end-comment' + (win ? '' : ' lose');
    sfx(win ? 'event' : 'kill');
    document.getElementById('end-modal').classList.add('show');
  }

function nextTurn(skip=false){
if(!state||state.ended)return
if(!skip){computing=true;try{runAI()}finally{computing=false}}
const limit=state.date+DAYS_PER_TURN*86400000
const upcoming=HIST_EVENTS.find(e=>!state.triggered.includes(e.id)&&e.date<=fmtDate(limit))
const targetMs=upcoming?Math.max(state.date,Date.parse(upcoming.date.replaceAll('/','-')+'T00:00:00Z')):limit
const fraction=(targetMs-state.date)/(limit-state.date)
    state.units.forEach(u => { if (u.stunned > 0) { u.stunned--; u.move = 0; u.acted = true; } else { u.move = u.maxMove; u.acted = false; } });
    Object.values(state.gens).forEach(g => { if (g.scd > 0) g.scd--; });
    state.airWings.forEach(a => { a.acted = false; });
    Object.keys(FACTIONS).forEach(fid => {
      const inc = calcIncome(fid);
const f=state.fac[fid]
for(const [k,cap] of Object.entries({ic:1350,mp:36500,pp:420,sup:1800})){
 const raw=f[k]+Math.round(inc[k]*fraction)
 f[k]=Math.round(raw>cap?cap+(raw-cap)*.25:raw)
}


    });
    Logistics.settle(state,fraction);
    Object.values(state.cities).forEach(c => { if (c.def < c.maxDef) c.def = Math.min(c.maxDef, c.def + 6); });

    const targetStr = fmtDate(targetMs);
    // Auto-unlock historical era weapons (including 2016 DF-21D!)
    if (!state.techs) state.techs = {ROC:[],PRC:[],JPN:[],USA:[],SOV:[],UK:[]};
    Object.keys(FACTIONS).forEach(fk => {
      if (!state.techs[fk]) state.techs[fk] = [];
      getTechTree(fk).forEach(rd => {
        if (rd.year && targetStr >= rd.year && !state.techs[fk].includes(rd.id)) {
          state.techs[fk].push(rd.id);
          log(`🔬【專屬解鎖】${FACTIONS[fk].short} 完成「${rd.name}」！`);
          if (fk === state.pf) toast(`🔬 專屬科技解鎖：${rd.name}！`);
        }
      });
    });
    const ev = HIST_EVENTS.find(e => !state.triggered.includes(e.id) && e.date <= targetStr);
    if (ev) {
state.date=targetMs
      _supplyCacheTurn = -1; state.turn++; state.triggered.push(ev.id); ev.apply(state); sfx('event');
      log(`【史實事件】${ev.title}`); showEvent(ev);
    } else {
      _supplyCacheTurn = -1; state.date = targetMs; state.turn++; sfx('click');
      toast(`進入第 ${state.turn} 回合（${fmtDate(state.date)}）`);
    }
checkEndGame();save(true);renderAll();
  }

  function aiRecruitFor(fid) {
    const f = state.fac[fid];
    const myCities = Object.values(state.cities).filter(c => state.hexes[c.hk]?.owner === fid);
    if (!myCities.length) return;
    const myUnits = state.units.filter(u => u.faction === fid);
    // Pick up to 2 frontline cities to recruit from if AI has enough resources
    const enemies = Object.keys(FACTIONS).filter(k => atWar(fid, k));
if(!enemies.length)return
    const frontCities = myCities.slice().sort((a, b) => {
      const eCities = Object.values(state.cities).filter(ec => enemies.includes(state.hexes[ec.hk]?.owner));
      if (!eCities.length) return b.ic - a.ic;
      const da = Math.min(...eCities.map(ec => hdist(a, ec)));
      const db = Math.min(...eCities.map(ec => hdist(b, ec)));
      return da - db;
    });
    let built = 0;
    for (const c of frontCities) {
      if (built >= (fid === 'JPN' ? 4 : (fid === 'PRC' || fid === 'ROC' ? 3 : (fid === 'SOV' ? 1 : 2)))) break;
      const pool = TEMPLATES.filter(t => t.f.includes(fid) && Logistics.stock(f)[Logistics.kind(t)]>=Logistics.need(t) && (!t.reqTech||hasTech(fid,t.reqTech)) && f.ic >= t.ic && f.mp >= t.mp && f.sup >= t.sup);
      if (!pool.length) break;
      const landPool = pool.filter(t => t.branch === 'land' && t.lt !== 'med');
      const navyPool = c.port ? pool.filter(t => t.branch === 'navy') : [];
      const airPool = c.air ? pool.filter(t => t.branch === 'air') : [];
      let pick = null;
      if (navyPool.length && myUnits.filter(u => u.branch === 'navy').length < 4 && Math.random() < 0.25) pick = navyPool[navyPool.length - 1];
      else if (airPool.length && state.airWings.filter(a => a.faction === fid).length < 4 && Math.random() < 0.25) pick = airPool[airPool.length - 1];
      else if (landPool.length) {
        // Favor higher-value tanks/specials/artillery when wealthy
        landPool.sort((x, y) => (y.atk + y.siege + y.sp * 18) - (x.atk + x.siege + x.sp * 18));
        pick = landPool[Math.floor(Math.random() * Math.min(3, landPool.length))];
      }
      if (!pick) continue;
      if (pick.branch === 'air') {
        Logistics.stock(f)[Logistics.kind(pick)]-=Logistics.need(pick);f.ic -= pick.ic; f.mp -= pick.mp; f.sup -= pick.sup;
        spawnAir(state, pick.id, fid, c.id); built++;
      } else {
        const nu = spawnUnitNear(state, pick.id, fid, c.id, pick.branch === 'navy' ? 1 : 0, null);
        if (nu) { Logistics.stock(f)[Logistics.kind(pick)]-=Logistics.need(pick);f.ic -= pick.ic; f.mp -= pick.mp; f.sup -= pick.sup; built++; }
      }
    }
  }

  function aiAssignGenerals(fid) {
    const standby = Object.values(state.gens).filter(g => g.f === fid && !g.dead && !g.uid && !(g.recover>state.turn));
    if (!standby.length) return;
    const unled = state.units.filter(u => u.faction === fid && !u.gid).sort((a, b) => (b.sp * 40 + b.atk + b.maxHp) - (a.sp * 40 + a.atk + a.maxHp));
    for (const u of unled) {
      if (!standby.length) break;
      const idx = standby.findIndex(g => isGenMatch(g, u));
      if (idx < 0) continue;
      const g = standby.splice(idx, 1)[0];
      const rm = getEffectiveRankMult(g, u);
      const tmpl = TEMPLATES.find(x => x.id === u.tid);
      u.maxHp = Math.round((tmpl ? tmpl.hp : 100) * rm);
      u.hp = Math.min(u.maxHp, Math.round(u.hp * rm));
      u.gid = g.id; g.uid = u.id; log(`🎖【AI 派將】${FACTIONS[fid].short}任命 ${g.r}「${g.n}」指揮 ${u.name}`);
    }
  }

  function aiCheckDiplomacy(fid) {
    if (state.turn < 8 || Math.random() > 0.14) return;
    const myCount = Object.values(state.cities).filter(c => state.hexes[c.hk]?.owner === fid).length;
    if (myCount < 6) return;
    const myPow = state.units.filter(u => u.faction === fid).reduce((a, u) => a + u.hp + u.atk * 2, 0);
    const others = Object.keys(FACTIONS).filter(k => k !== fid && !atWar(fid, k));
    for (const oid of others) {
      const oCount = Object.values(state.cities).filter(c => state.hexes[c.hk]?.owner === oid).length;
      if (!oCount) continue;
      // Avoid USA/UK attacking ROC/PRC/SOV before 1948; encourage PRC vs ROC after 1946 or SOV vs JPN when strong
      if ((fid === 'USA' || fid === 'UK') && (oid === 'ROC' || oid === 'UK' || oid === 'USA')) continue;
      if (((fid === 'SOV' && oid === 'JPN') || (fid === 'JPN' && oid === 'SOV')) && fmtDate(state.date) < '1945/08/01') continue;
      const oPow = state.units.filter(u => u.faction === oid).reduce((a, u) => a + u.hp + u.atk * 2, 0);
      if(fmtDate(state.date)<'1945/08/01'&&[fid,oid].includes('SOV'))continue
      if(fmtDate(state.date)<'1946/06/26'&&[fid,oid].includes('ROC')&&[fid,oid].includes('PRC'))continue
      if(fmtDate(state.date)<'1948/01/01'&&[fid,oid].every(x=>['ROC','USA','UK','PRC'].includes(x))&&[fid,oid].some(x=>x==='USA'||x==='UK'))continue
      const logical = (fid === 'PRC' && oid === 'ROC' && myPow > oPow * 1.35 && fmtDate(state.date) >= '1946/06/26')
        || (fid === 'ROC' && oid === 'PRC' && myPow > oPow * 1.35 && fmtDate(state.date) >= '1946/06/26')
        || (fid === 'JPN' && (oid === 'UK' || oid === 'USA') && fmtDate(state.date) >= '1941/06/01')
        || (myPow > oPow * 1.6 && myCount >= 18);
      if (logical) {
        setWar(state, fid, oid, 1);
        log(`⚔【AI 宣戰】${FACTIONS[fid].short} 正式向 ${FACTIONS[oid].short} 宣戰！`);
        if (oid === state.pf) toast(`⚠️ ${FACTIONS[fid].name} 向我方宣戰！`);
        break;
      }
    }
  }

  function runAI() {
    executeOrders();
    Object.keys(FACTIONS).forEach(fid => {
      if (fid === state.pf && !state.observer) return;
      if(typeof reportProgress==='function')reportProgress(FACTIONS[fid].short+' · 戰區結算中');Logistics.invalidate();aiCheckDiplomacy(fid);
      aiRecruitFor(fid);
      aiAssignGenerals(fid);
      // Air wings auto-strike!
      state.airWings.filter(a => a.faction === fid && !a.acted).slice(0, 3).forEach(a => {
        const enemies = state.units.filter(e => atWar(fid, e.faction) && hdist(state.hexes[a.hk], e) <= a.range);
        if (enemies.length) launchAirStrike(a, true);
      });
      const _eUnits = state.units.filter(e => atWar(fid, e.faction));
      const myU = state.units.filter(u => u.faction === fid && !u.stunned);
      myU.forEach(u => {
        if (u.hp <= 0) return;
        const g = u.gid ? state.gens[u.gid] : null;
        if (g && g.skill && !(g.scd > 0)) {
          const uh = state.hexes[u.hk];
          const nearby = state.units.filter(e => atWar(fid, e.faction) && hdist(uh, e) <= 2);
          if ((g.skill.type === 'heal' || g.skill.type === 'fortify' || g.skill.type === 'inspire') && u.hp < u.maxHp * 0.65) {
            useGeneralSkill(u, g, true);
          } else if (nearby.length && ['blitz','freeze','siege','barrage','torpedo','charge','ambush'].includes(g.skill.type)) {
            useGeneralSkill(u, g, true);
          }
        }
        if (u.hp <= 0) return;
        if (u.lt === 'med') {
          const hs = getHealHexes(u);
          if (hs.length) doHealUnit(u, hs[0]);
          return;
        }
        const h = state.hexes[u.hk];
        const lowThresh = u.gid ? 0.55 : fid==='PRC'?.48:.32;
        if (u.hp < u.maxHp * lowThresh && h?.cityId && h.owner === fid && state.fac[fid].sup >= 10) {
          doCityRepair(u); return;
        }
        if (u.hp < u.maxHp * lowThresh) {
          const safeMvs = Object.keys(getMoveHexes(u));
          const fCities = Object.values(state.cities).filter(c => state.hexes[c.hk]?.owner === fid);
          if (safeMvs.length && fCities.length) {
            safeMvs.sort((a,b) => Math.min(...fCities.map(c=>hdist(state.hexes[a],c))) - Math.min(...fCities.map(c=>hdist(state.hexes[b],c))));
            doMoveUnit(u, safeMvs[0], false); return;
          }
        }
        const aks = getAttackHexes(u);
        if (aks.length) {
          aks.sort((a,b) => {
            const pa = calcPreview(u,a), pb = calcPreview(u,b);
            const ka = (pa.eu && pa.dmg >= pa.eu.hp) ? 200 : 0;
            const kb = (pb.eu && pb.dmg >= pb.eu.hp) ? 200 : 0;
            return (kb + pb.dmg - pb.counter * 0.6) - (ka + pa.dmg - pa.counter * 0.6);
          });
          doAttackHex(u, aks[0], false); return;
        }
        const mvMap = getMoveHexes(u);
if(h.cityId&&h.owner===fid&&(fid==='PRC'||state.cities[h.cityId].vp>=6))return
        const mvs = Object.keys(mvMap);
        const eCities = Object.values(state.cities).filter(c => atWar(fid, state.hexes[c.hk]?.owner)).map(c => state.hexes[c.hk]).filter(Boolean);
        const targets = _eUnits.filter(e => e.hp > 0).concat(eCities);
        if (!mvs.length || !targets.length) return;
        const scoreMove = k => {
          const mh = state.hexes[k];
          const dCity = eCities.length ? Math.min(...eCities.map(t => hdist(mh, t))) : 999;
          const dUnit = _eUnits.length ? Math.min(..._eUnits.filter(e => e.hp > 0).map(t => hdist(mh, t))) : 999;
          // Expansion-first: prioritize capturing enemy cities to eliminate rivals
          const minD = Math.min(dCity - 1.5, dUnit);
          let bonus = 0;
          if(fid==='JPN'&&mh.owner==='PRC')bonus+=1.3
          if(['USA','UK'].includes(fid)&&mh.owner==='JPN'&&mh.cityId&&state.cities[mh.cityId].port)bonus-=6
          if(fid==='PRC'&&mh.terrain==='mountain')bonus-=1.1
          // Strongly encourage embarked AI troops to land/disembark onto enemy shores!
          if (u.branch === 'land' && u.embarked && mvMap[k] === -2) bonus -= 5.0;
          // Encourage coastal land units to embark when nearest target is far across water
          if (u.branch === 'land' && !u.embarked && mvMap[k] === -1) {
            const curD = Math.min(...targets.map(t => hdist(state.hexes[u.hk], t)));
            bonus += (Math.min(dCity, dUnit) < curD ? -2.2 : 2.5);
          }
          // High priority: step directly onto enemy cities & expand territory!
          if (u.branch === 'land' && mh.cityId && atWar(fid, mh.owner)) bonus -= 3.5;
          else if (u.branch === 'land' && mh.isLand && atWar(fid, mh.owner)) bonus -= 1.8;
          return minD + bonus;
        };
let best=Infinity,key;for(const k of mvs){let n=scoreMove(k);if(n<best){best=n;key=k}}if(!key)return;mvs[0]=key
        doMoveUnit(u, mvs[0], false);
      });
    });
  }

  // ---------- MAP INIT (1:50m + Fast Offscreen Land Mask) ----------
