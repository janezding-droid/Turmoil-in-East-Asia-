  function useGeneralSkill(u, g, isAI = false,target) {
    if (!u || !g || !g.skill || g.scd > 0) return;
    const sk = g.skill, uh = state.hexes[u.hk];
    const enemies = state.units.filter(e => atWar(u.faction, e.faction)).sort((a,b) => hdist(uh,a) - hdist(uh,b));
    const maxR = sk.type === 'torpedo' ? 3 : (sk.type === 'barrage' ? 3 : Math.max(2, u.range + 1));
    const inR = enemies.filter(e => hdist(uh, e) <= maxR);
if(!isAI&&target){const h=state.hexes[u.hk];if(!inR.some(t=>t.id===target)||!h)return}
if(target)inR.sort((a,b)=>(b.id===target)-(a.id===target))
if(!isAI&&!target){
 if(['heal','inspire','fortify'].includes(sk.type)){if(!confirm(sk.name+' · '+(sk.desc||'確定施放？')))return}
 else return markSkill(u,g,inR)
}
    if (sk.type === 'heal') {
      const g1 = Math.min(u.maxHp - u.hp, 55); u.hp += g1;
      state.units.filter(f => f.faction === u.faction && f.id !== u.id && hdist(uh, f) <= 1).forEach(f => { f.hp = Math.min(f.maxHp, f.hp + 30); spawnFx(state.hexes[f.hk].cx, state.hexes[f.hk].cy, '+30', '#7ee387'); });
      spawnFx(uh.cx, uh.cy, `⚡+${g1}`, '#7ee387'); sfx('heal'); toast(`${g.n} 發動「${sk.name}」！`);
    } else if (sk.type === 'inspire') {
      const g1 = Math.min(u.maxHp - u.hp, 45); u.hp += g1; u.move = u.maxMove; u.acted = false; u.stunned = 0;
      spawnFx(uh.cx, uh.cy, '⚡振奮再動!', '#ffd966'); sfx('cap'); toast(`${g.n} 發動「${sk.name}」！可再度移動與攻擊`);
    } else if (sk.type === 'fortify') {
      const g1 = Math.min(u.maxHp - u.hp, 35); u.hp += g1;
      enemies.filter(e => hdist(uh, e) <= 1).forEach(e => { e.hp -= 28; spawnFx(state.hexes[e.hk].cx, state.hexes[e.hk].cy, '震擊-28', '#ff9c5c'); if (e.hp <= 0) killUnit(e, '前線'); });
      spawnFx(uh.cx, uh.cy, `🛡+${g1}`, '#8cc9ff'); sfx('heal'); toast(`${g.n} 發動「${sk.name}」！`);
    } else if (sk.type === 'barrage') {
      const tgts = inR.slice(0, 3);
      if (!tgts.length) return toast(`「${sk.name}」射程（${maxR}格）內無敵軍！`);
      tgts.forEach(t => {
        const dmg = simulateCombat(u,t.hk,"skill",g).dmg; t.hp -= dmg;
        spawnFx(state.hexes[t.hk].cx, state.hexes[t.hk].cy, `💥-${dmg}`, '#ff786e');
        if (t.hp <= 0) killUnit(t, '前線');
      });
      sfx('fire'); toast(`${g.n} 發動「${sk.name}」！轟擊 ${tgts.length} 支敵軍`);
    } else {
      const tgt = inR[0];
      if (!tgt) return toast(`「${sk.name}」射程（${maxR}格）內無敵軍！`);
      const th = state.hexes[tgt.hk];
      const mult = sk.type === 'torpedo' ? 2.1 : (sk.type === 'blitz' ? 1.9 : (sk.type === 'charge' ? 1.8 : (sk.type === 'siege' ? 1.5 : 1.5)));
      const dmg = simulateCombat(u,tgt.hk,"skill",g).dmg;
      tgt.hp -= dmg;
      if (sk.type === 'freeze' || sk.type === 'ambush') { tgt.stunned = 1; spawnFx(th.cx, th.cy, `❄癱瘓-${dmg}`, '#8cc9ff'); }
      else spawnFx(th.cx, th.cy, `⚡-${dmg}`, '#ff786e');
      if (sk.type === 'siege' && th.cityId && state.cities[th.cityId].def > 0) {
        const sd = Math.round(u.siege * 2.5); state.cities[th.cityId].def = Math.max(0, state.cities[th.cityId].def - sd);
        spawnFx(th.cx, th.cy + 14, `城防-${sd}`, '#f2d586');
      }
      if (tgt.hp <= 0) killUnit(tgt, th.cityId ? state.cities[th.cityId].n : '前線');
      sfx('fire'); toast(`${g.n} 發動「${sk.name}」重創 ${tgt.name}！`);
    }
    if(!isAI&&target){const t=inR[0],end=state.hexes[t.hk];shot(uh.cx,uh.cy,end.cx,end.cy,'#ffd574')}g.scd = sk.cd;
    if (!isAI) { checkEndGame(); renderAll(); }
  }
  function launchAirStrike(a, isAI = false,id) {
    const enemyTargets = state.units.filter(e => atWar(a.faction, e.faction));
    const ah = state.hexes[a.hk];
    const inR = enemyTargets.filter(e => hdist(ah, e) <= a.range);
if(a.acted)return
if(!isAI&&!id)return choose('空襲',inR.map(t=>[t.id,t.name+' HP '+t.hp+' ／預估 −'+simulateCombat(a,t.hk,'air').dmg]),i=>launchAirStrike(a,false,i))
const tgt=isAI?inR[0]:inR.find(t=>t.id===id)
    if (!tgt) return toast('沒有可空襲的敵軍目標！');
    const th = state.hexes[tgt.hk];
    a.acted = true;
    const dmg = simulateCombat(a,tgt.hk,'air').dmg;
    tgt.hp -= dmg; sfx('fire');
if(!isAI)shot(ah.cx,ah.cy,th.cx,th.cy,'#ffd966')
    spawnFx(th.cx, th.cy, `✈️空襲-${dmg}`, '#ff9c5c');
    if (tgt.hp <= 0) killUnit(tgt, th.cityId ? state.cities[th.cityId].n : '前線');
    if (!isAI) { toast(`${a.name} 空襲 ${tgt.name} 造成 ${dmg} 傷害！`); renderAll(); }
  }
  function launchParaDrop(a,dk) {
    const pf = a.faction, f = state.fac[pf];
    if (f.ic<35||f.mp<900||f.sup<30) return toast('空降需要 🏭35 ⛽30 👥900！');
    const ah=state.hexes[a.hk],dh=state.hexes[dk]
    if(!dh?.isLand||unitAt(dk)||a.acted||hdist(ah,dh)>a.range||!(dh.owner===pf||atWar(pf,dh.owner)&&!(state.cities[dh.cityId]?.def>0)))return toast('目標無效')
    if(Logistics.stock(f).arms<3)return toast('步兵裝備不足')
    f.stock.arms-=3;f.ic-=35;f.mp-=900;f.sup-=30;a.acted=true;Logistics.invalidate()
    const t = TEMPLATES.find(x=>x.id==='std_inf');
    const nu = { id:'u'+(state.nextId++), tid:'std_inf', name:'空降步兵師', faction:pf, branch:'land', lt:'inf', vis:'inf', sp:0, marine:0, heal:0, atk:t.atk, def:t.def, siege:t.siege, hp:t.hp, maxHp:t.hp, range:1, move:0, maxMove:t.move, acted:true, embarked:false, hk:dk, q:dh.q, r:dh.r, gid:null };
    if (dh.owner !== pf) dh.owner = conquer({faction:pf},dh);
    if (dh.cityId && state.cities[dh.cityId].def<=0) state.cities[dh.cityId].def = Math.round(state.cities[dh.cityId].maxDef*0.4);
    state.units.push(nu); selUnitId=nu.id; selHexKey=dk;
    sfx('cap'); spawnFx(dh.cx, dh.cy, '🪂空降!', '#8cc9ff'); toast('空降步兵成功落地！（下回合可移動）');
    renderAll();
  }
  function openAirSeaModal(){
    const pf=state.pf, nav=state.units.filter(u=>u.faction===pf&&u.branch==='navy'), air=state.airWings.filter(a=>a.faction===pf);
    const enemyTargets = state.units.filter(e=>atWar(pf,e.faction));
    openPopup('海空部隊一覽',`
      <h4 style="color:var(--gold-bright);margin-bottom:6px;">⚓ 海軍艦隊（${nav.length}）</h4>
      <div class="rec-grid" style="margin-bottom:10px;">${nav.length?nav.map(u=>`<div class="rec-card"><strong>${u.name}</strong><div style="font-size:10px;color:var(--muted);">耐久 ${Math.round(u.hp)}/${u.maxHp}｜移動 ${u.move}/${u.maxMove}</div><button class="btn blue" data-focus="${u.id}">選取並操作</button></div>`).join(''):'<div style="font-size:11px;color:var(--muted);">尚無艦隊，請至港口城市建造。</div>'}</div>
      <h4 style="color:var(--gold-bright);margin-bottom:6px;">✈️ 駐機場空軍（${air.length}・不佔地格）</h4>
      <div class="rec-grid">${air.length?air.map(a=>`<div class="rec-card"><strong>${a.name}</strong><div style="font-size:10px;color:var(--muted);">基地：${state.cities[a.cityId]?.n||'未知'}｜射程 ${a.range} 格</div><div style="display:flex;gap:4px;margin-top:3px;">
  <button class="btn red" style="flex:1;" data-strike="${a.id}" ${a.acted||!enemyTargets.some(e=>hdist(state.hexes[a.hk],e)<=a.range)?'disabled':''}>${a.acted?'已出擊':'空襲'}</button>
  <button class="btn" data-base="${a.id}" ${a.acted?'disabled':''}>轉場</button><button class="btn blue" style="flex:1;" data-para="${a.id}" ${a.acted?'disabled':''}>🪂 空降步兵</button>
</div></div>`).join(''):'<div style="font-size:11px;color:var(--muted);">尚無空軍，可在城市招募。</div>'}</div>`);
    const body=document.getElementById('popup-body');
    body.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{
      const u=state.units.find(x=>x.id===b.dataset.focus); if(!u)return;
      selUnitId=u.id; selHexKey=u.hk; focusUnit(u); closePopup(); renderDynamic(); updateActionBar();
    });
    body.querySelectorAll('[data-strike]').forEach(b=>b.onclick=()=>{
      const a=state.airWings.find(x=>x.id===b.dataset.strike); if(!a||a.acted)return;
      fly(a,'strike');
    });
    for(const [key,type] of [['base','base'],['para','drop']])body.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>fly(air.find(x=>x.id===b.dataset[key]),type))
  }

  function openResearchModal() {
    const pf = state.pf, f = state.fac[pf];
    if (!state.techs) state.techs = {ROC:[],PRC:[],JPN:[],USA:[],SOV:[],UK:[]};
    const myTree = getTechTree(pf);
    const SPIRITS = [
      { id:'sp_def',  name:'抗戰到底精神', pp:45, desc:'全軍防守與城市韌性提升（另補 SUP+60）。' },
      { id:'sp_mob',  name:'機動突擊教範', pp:55, desc:'全軍現役部隊本回合立刻額外 +1 移動力。' },
      { id:'sp_ind',  name:'戰時總動員',   pp:60, desc:'立即徵集工業物資 IC+140、人力 MP+4500。' }
    ];
    openPopup(`🔬 ${FACTIONS[pf].short} 專屬軍武研發（禁核彈）`, `
      <div style="font-size:11px;color:var(--gold);margin-bottom:8px;">可用物資：🏭 ${Math.floor(f.ic)} ⛽ ${Math.floor(f.sup)} ⚖️ ${Math.floor(f.pp)}｜目前日期：${fmtDate(state.date)}</div>
      <div class="rec-grid">
        ${myTree.map(rd => {
          const done = hasTech(pf, rd.id);
          const curYear = new Date(state.date).getUTCFullYear();
          const techYear = rd.year ? parseInt(rd.year.slice(0,4), 10) : 1937;
          const eraLocked = !done && techYear > curYear + 1;
          const ok = !done && !eraLocked && f.ic >= rd.cost.ic && f.pp >= rd.cost.pp && f.sup >= rd.cost.sup;
          return `<div class="rec-card ${done?'special':''}" style="${eraLocked?'opacity:0.68;':''}">
            <strong style="font-size:12px;color:${done?'#7effb2':(eraLocked?'#b8b8b8':'var(--gold-bright)')};">${done?'✅ ':(eraLocked?'🔒 ':'🔬 ')}${rd.name}</strong>
            <div style="font-size:10px;color:var(--muted);line-height:1.4;">${rd.desc}</div>
            <div style="font-size:10px;color:#d6cba8;">${rd.year?`史實年代：${rd.year}｜`:''}研發：🏭${rd.cost.ic} ⛽${rd.cost.sup} ⚖️${rd.cost.pp}</div>
            <button class="btn ${done?'':'gold'}" data-res="${rd.id}" ${ok?'':'disabled'}>${done?'已解鎖':(eraLocked?`需至 ${techYear-1} 年後研發`:(ok?'立即研發':'物資不足'))}</button>
          </div>`;
        }).join('')}
      </div>
      <h4 style="color:var(--gold-bright);margin:12px 0 6px;">⚖ 國家精神（消耗 PP 啟動）</h4>
      <div class="rec-grid">
        ${SPIRITS.map(sp => {
          const active = hasTech(pf, sp.id);
          const ok = !active && f.pp >= sp.pp;
          return `<div class="rec-card ${active?'special':''}">
            <strong style="font-size:12px;color:${active?'#7effb2':'var(--gold-bright)'};">${active?'✅ ':'⚖ '}${sp.name}</strong>
            <div style="font-size:10px;color:var(--muted);">${sp.desc}</div>
            <div style="font-size:10px;color:#d6cba8;">消耗：⚖️ ${sp.pp} PP</div>
            <button class="btn ${active?'':'gold'}" data-spirit="${sp.id}" ${ok?'':'disabled'}>${active?'已啟動':(ok?'啟動精神':'PP 不足')}</button>
          </div>`;
        }).join('')}
      </div>`);
    document.getElementById('popup-body').querySelectorAll('[data-spirit]').forEach(b => b.onclick = () => {
      const sp = SPIRITS.find(x => x.id === b.dataset.spirit); if (!sp || hasTech(pf, sp.id) || f.pp < sp.pp) return;
      f.pp -= sp.pp; state.techs[pf].push(sp.id);
      if (sp.id === 'sp_def') f.sup += 60;
      if (sp.id === 'sp_mob') state.units.forEach(u => { if (u.faction === pf && u.branch !== 'air') { u.move += 1; u.maxMove += 1; } });
      if (sp.id === 'sp_ind') { f.ic += 140; f.mp += 4500; }
      log(`⚖【國家精神】${FACTIONS[pf].short} 啟動「${sp.name}」！`);
      toast(`啟動國家精神：${sp.name}！`); sfx('cap'); openResearchModal(); renderAll();
    });
    document.getElementById('popup-body').querySelectorAll('[data-res]').forEach(b => b.onclick = () => {
      const rd = myTree.find(x => x.id === b.dataset.res); if (!rd || hasTech(pf, rd.id)) return;
      if (f.ic < rd.cost.ic || f.pp < rd.cost.pp || f.sup < rd.cost.sup) return toast('物資不足！');
      f.ic -= rd.cost.ic; f.pp -= rd.cost.pp; f.sup -= rd.cost.sup;
      state.techs[pf].push(rd.id);
      if (rd.id === 'med_plus') { f.ic += 40; f.sup += 40; }
      log(`🔬【研發完成】${FACTIONS[pf].short} 解鎖「${rd.name}」！`);
      toast(`研發完成：${rd.name}！`); sfx('cap'); openResearchModal(); renderAll();
    });
  }

  function openLogModal() {
    const colorOf = t => t.includes('陣亡') ? '#ff786e' : (t.includes('派將') ? '#8cc9ff' : (t.includes('研發')||t.includes('解鎖') ? '#7effb2' : (t.includes('宣戰') ? '#ffaa66' : '#f2d586')));
    openPopup('📋 即時戰報中心', `<div class="hq"><section>${state.pf==='ROC'?'1942：守住重慶與長沙 · ':''}1945：保有開局城數取得 A 級，戰後可繼續推演<br>戰功　${state.awards?.join(' ／ ')||'尚未取得'}<br><button class="btn" id="again">重新引導</button></section></div>
<details open><summary>戰局時間軸 · 最近 120 回合</summary><div style="max-height:140px;overflow:auto;line-height:1.8;color:#ebcf92">${(state.history||[]).map(x=>'<div>'+x+'</div>').join('')||'第一回合結束後產生摘要'}</div></details>
      <div style="font-size:11.5px;line-height:1.7;max-height:360px;overflow-y:auto;background:#121713;padding:9px;border-radius:5px;border:1px solid #444031;">
        ${state.log.length ? state.log.map(l => `<div style="border-bottom:1px solid rgba(255,255,255,0.06);padding:3px 0;"><span style="color:#aaa;font-size:10px;margin-right:6px;">${l.d}</span><span style="color:${colorOf(l.t)};">${l.t}</span></div>`).join('') : '<div style="color:var(--muted);">尚無戰報。</div>'}
      </div>`);
  }

  // v16: National-temperament surrender doctrine (AI never surrenders randomly!)
  const SURRENDER_DOCTRINE = {
    JPN: { maxC: 2, maxRatio: 0.16, chance: 0.25, label: '極度頑強（死戰到底）' },
    SOV: { maxC: 3, maxRatio: 0.20, chance: 0.35, label: '堅韌不屈' },
    ROC: { maxC: 4, maxRatio: 0.25, chance: 0.45, label: '抗戰到底・絕境審慎' },
    PRC: { maxC: 4, maxRatio: 0.25, chance: 0.42, label: '韌性游擊・絕境審慎' },
    USA: { maxC: 4, maxRatio: 0.30, chance: 0.55, label: '務實評估' },
    UK:  { maxC: 4, maxRatio: 0.30, chance: 0.55, label: '務實撤守' }
  };
  function trySurrender(victor, target) {
    const doc = SURRENDER_DOCTRINE[target] || SURRENDER_DOCTRINE.ROC;
    const tCities = Object.values(state.cities).filter(c => state.hexes[c.hk]?.owner === target);
    const tUnits = state.units.filter(u => u.faction === target && u.branch !== 'air');
    const vUnits = state.units.filter(u => u.faction === victor && u.branch !== 'air');
    const ratio = vUnits.length > 0 ? tUnits.length / vUnits.length : 1;
    if (tCities.length === 0 && tUnits.length === 0) return toast('該陣營已無城市與部隊。');
    if (tCities.length > doc.maxC || ratio > doc.maxRatio) {
      log(`🏳【拒絕招降】${FACTIONS[target].short}（${doc.label}）仍有 ${tCities.length} 城、${tUnits.length} 支部隊，嚴詞拒絕投降！`);
      toast(`${FACTIONS[target].short} 拒絕投降！（對方仍有 ${tCities.length} 城，兵力未達崩潰）`);
      return false;
    }
    if (Math.random() > doc.chance) {
      log(`🏳【死戰拒絕】${FACTIONS[target].short}（${doc.label}）決定繼續抵抗到底！`);
      toast(`${FACTIONS[target].short} 拒絕招降，決定死戰到底！`);
      return false;
    }
    // Surrender accepted! Transfer all remaining territory & troops to victor
    Object.values(state.hexes).forEach(h => { if (h.isLand && h.owner === target) h.owner = victor; });
    state.units.forEach(u => { if (u.faction === target) { u.faction = victor; u.gid = null; } });
    state.airWings.forEach(a => { if (a.faction === target) a.faction = victor; });
    Object.keys(FACTIONS).forEach(k => setWar(state, target, k, 0));
    log(`🏳【受降成立】${FACTIONS[target].short} 向 ${FACTIONS[victor].short} 正式投降！剩餘領土與殘兵全面歸順！`);
    toast(`🎉 ${FACTIONS[target].short} 已正式投降並歸順我方！`);
    sfx('cap'); resetRenderCaches(); checkEndGame(); renderAll();
    return true;
  }

  function openDiploModal(){
    const ds=fmtDate(state.date);
    openPopup('外交・招降・歷史事件與戰報',`
      <div class="f-grid" style="margin-bottom:10px;">
        ${Object.keys(FACTIONS).filter(k=>k!==state.pf).map(oid=>{
          const w=atWar(state.pf,oid);
          const oc=Object.values(state.cities).filter(c=>state.hexes[c.hk]?.owner===oid).length;
          const ou=state.units.filter(u=>u.faction===oid&&u.branch!=='air').length;
          const doc=SURRENDER_DOCTRINE[oid]||SURRENDER_DOCTRINE.ROC;
          return `<div class="rec-card">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:2px;"><strong>${fname(oid,ds)}</strong><span style="color:${w?'#ff786e':'#78e088'};font-weight:800;">${w?'交戰中':'停戰'}</span></div>
            <div style="font-size:10px;color:var(--muted);margin-bottom:4px;">${oc} 城・${ou} 軍｜${doc.label}</div>
            <div style="display:flex;gap:4px;">
              ${(() => { const cd = Math.max(0, ((state.diploCd||{})[oid]||0) - state.turn); const cost = w ? 35 : 25; return `<button class="btn ${w?'':'red'}" style="flex:1;font-size:10.5px;padding:3px 5px;" data-war="${oid}" ${cd>0?'disabled':''}>${cd>0?`冷卻 ${cd} 回合`:(w?`🕊 停戰 ${peace(oid)}% (${cost}PP)`:`⚔️ 宣戰 (${cost}PP)`)}</button>`; })()}
              ${w && (oc>0||ou>0) ? `<button class="btn gold" style="flex:1;font-size:10.5px;padding:3px 5px;" data-surr="${oid}">🏳 勸降</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
      <h4 style="color:var(--gold-bright);margin-bottom:4px;">史實事件（只換外交與增援・無強制日本投降）</h4>
      <div style="font-size:11px;line-height:1.65;margin-bottom:10px;">${HIST_EVENTS.map(ev=>`<div>${state.triggered.includes(ev.id)?'✅':'⏳'} <strong style="color:var(--gold);">${ev.date}</strong> ${ev.title}</div>`).join('')}</div>
      <h4 style="color:var(--gold-bright);margin-bottom:4px;">近期戰報</h4>
      <div style="font-size:11px;max-height:140px;overflow-y:auto;background:#141915;padding:7px;border-radius:4px;">${state.log.slice(0,20).map(l=>`<div><strong style="color:var(--gold);">${l.d}</strong> ${l.t}</div>`).join('')}</div>
    `);
    document.getElementById('popup-body').querySelectorAll('[data-war]').forEach(b=>b.onclick=()=>{const oid=b.dataset.war;const was=atWar(state.pf,oid);const cost=was?35:25;if(!state.diploCd)state.diploCd={};if((state.diploCd[oid]||0)>state.turn)return toast('外交冷卻中');if(state.fac[state.pf].pp<cost)return toast(`政治點數不足（需 ${cost} PP）`);state.fac[state.pf].pp-=cost;state.diploCd[oid]=state.turn+(was?6:4);if(was&&Math.random()*100>=peace(oid)){state.fac[state.pf].pp+=20;log('停戰遭拒，退還 20 PP');openDiploModal();renderAll();return toast('停戰遭拒，退還 20 PP')}setWar(state,state.pf,oid,was?0:1);log(`${was?'【停戰協議】':'【正式宣戰】'}${FACTIONS[state.pf].short} ${was?'與':'向'} ${FACTIONS[oid].short} ${was?'達成停戰！':'宣戰！'}（-${cost}PP）`);toast(was?`已與 ${fname(oid,ds)} 停戰`:`⚔️ 已向 ${fname(oid,ds)} 宣戰！`);sfx(was?'click':'event');openDiploModal();renderAll();});
    document.getElementById('popup-body').querySelectorAll('[data-surr]').forEach(b=>b.onclick=()=>{ trySurrender(state.pf, b.dataset.surr); openDiploModal(); });
  }

  function showEvent(ev){if(computing)return; document.getElementById('ev-date').textContent=ev.date; document.getElementById('ev-title').textContent=ev.title; document.getElementById('ev-desc').textContent=ev.desc; document.getElementById('ev-eff').textContent=ev.eff; document.getElementById('event-modal').classList.add('show'); }
