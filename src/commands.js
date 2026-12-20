  function updateActionBar() {
    const bar = document.getElementById('action-bar'), pic = document.getElementById('ab-pic'), btns = document.getElementById('ab-btns');
document.getElementById('btn-next-unit').textContent=available().length?'⏭未動':'✓完畢'
    btns.innerHTML = ''; pic.style.display = 'none'; bar.classList.remove('enemy');
    const u = selUnitId ? state.units.find(x => x.id === selUnitId) : null;
    if (!u) {
      const ch = selHexKey ? state.hexes[selHexKey] : null;
      const cc = ch?.cityId ? state.cities[ch.cityId] : null;
      if (cc && ch.owner === state.pf && cc.air) {
        const wing = state.airWings.find(a => a.faction === state.pf && a.cityId === cc.id && !a.acted);
        document.getElementById('ab-title').textContent = `✈ ${cc.n} 機場`;
        document.getElementById('ab-sub').textContent = wing ? `可用機隊：${wing.name}（射程 ${wing.range} 格）` : '目前無待命機隊（可在招募新增空軍）';
        if (wing) {
          const b1 = document.createElement('button'); b1.className='btn red'; b1.textContent='✈️ 立即空襲';
          b1.onclick = () => fly(wing,'strike'); btns.appendChild(b1);
          const b2 = document.createElement('button'); b2.className='btn blue'; b2.textContent='🪂 空降步兵';
          b2.onclick = () => fly(wing,'drop'); btns.appendChild(b2);
        }
        bar.classList.add('show'); return;
      }
      bar.classList.remove('show'); return;
    }
    const g = u.gid ? state.gens[u.gid] : null;
    const isEnemy = u.faction !== state.pf;
    const ds = fmtDate(state.date);
    if (g) { pic.innerHTML = genPortraitSVG(g, 'mini'); pic.style.display = 'block'; }
    if (isEnemy) {
      bar.classList.add('enemy');
      document.getElementById('ab-title').textContent = `【${fname(u.faction, ds)}】${u.name}${u.embarked?'（運輸船）':''}`;
      document.getElementById('ab-sub').innerHTML = `血量 ${Math.round(u.hp)}/${u.maxHp}｜攻${u.atk} 防${u.def} 城${u.siege} 移${u.maxMove} 射${u.range}<br>${g?`將領：<strong>${g.n}</strong>（${g.r}・${armsBadges(g)}・技:${g.skill?.name||'-'}）`:'無指揮將領'}`;
      bar.classList.add('show'); return;
    }
    document.getElementById('ab-title').textContent = `${u.name}${u.embarked?'（運輸船）':''}`;
    const curH = state.hexes[u.hk]; document.getElementById('ab-sub').innerHTML = `${["斷補","缺補","充足"][Logistics.level(state,u)]} · ${curH.region||"海域"} · HP ${Math.round(u.hp)}/${u.maxHp}｜移 ${u.move}/${u.maxMove}｜${TERRAIN_NAME[curH?.terrain]||'海'}｜${g?`<span style="white-space:nowrap;font-weight:700;color:#fff5d0;">${g.n}</span> <span style="white-space:nowrap;color:${isGenMatch(g,u)?'#7effb2':'#ffaa66'};font-weight:700;">[${armsBadges(g)}${isGenMatch(g,u)?'✓':'⚠非專精'}]</span>`:'未派將領'}${u.stunned?' <span style="color:#8cc9ff;">❄癱瘓</span>':''}`;

    const aks = getAttackHexes(u);
    if (aks.length) {
      const b = document.createElement('button'); b.className = 'btn red atk-pulse'; b.textContent = `⚔️ 攻擊 (${aks.length})`;
b.onclick=()=>choose('攻擊',aks.map(k=>{let p=calcPreview(u,k);return [k,(p.eu?.name||p.city?.n)+'  −'+p.dmg+' ／反擊 '+p.counter]}),k=>showAtkPreview(u,k))
      btns.appendChild(b);
    }
    if (u.lt === 'med') {
      const hs = getHealHexes(u);
      const b = document.createElement('button'); b.className = 'btn green'; b.textContent = hs.length?`➕ 治療 (${hs.length})`:'無傷員';
      b.disabled = !hs.length; b.onclick=()=>choose('醫療整補',hs.map(k=>[k,unitAt(k).name+' ／ HP '+unitAt(k).hp]),k=>doHealUnit(u,k)); btns.appendChild(b);
    }
    const h = state.hexes[u.hk];
    const inOwnCity = Boolean(h?.cityId && h.owner === state.pf);
    const rp = document.createElement('button');
    rp.className = (inOwnCity && u.hp < u.maxHp && !u.acted) ? 'btn green' : 'btn';
    const gain=Math.min(35,u.maxHp-u.hp),kit=Logistics.kind(u)
    rp.textContent=inOwnCity?(gain>0?`整補 +${gain} · ${Math.ceil(gain/25)} 件${Logistics.labels[kit]} · ${gain*(kit==='arms'?6:3)} 人 · 12 補給`:'滿血'):'須城內整補';
    rp.disabled = !(inOwnCity && u.hp < u.maxHp && !u.acted);
    rp.onclick = () => doCityRepair(u); btns.appendChild(rp);
    if (g && g.skill) {
      const sk = document.createElement('button');
      const ready = !(g.scd > 0);
      sk.className = ready ? 'btn blue' : 'btn';
      sk.style.borderColor = ready ? '#ffd966' : '';
      sk.textContent = ready ? `⚡ ${g.skill.name}` : `⏳ ${g.skill.name} (${g.scd})`;
      sk.title = `${g.skill.desc}（長按查看說明）`;
      let lpTimer = null, lpFired = false;
      const startLP = () => {
        lpFired = false;
        lpTimer = setTimeout(() => {
          lpFired = true;
          openPopup(`將領技能｜${g.n}・${g.skill.name}`, `<div style="font-size:13px;line-height:1.7;"><div><strong>技能效果：</strong>${g.skill.desc}</div><div><strong>冷卻時間：</strong>${g.skill.cd} 回合（目前${ready?'<span style="color:#7effb2;">就緒可用</span>':`<span style="color:#ffd966;">冷卻中，剩 ${g.scd} 回合</span>`}）</div><div style="margin-top:6px;color:var(--muted);font-size:11px;">兵種專精：${armsBadges(g)}（短按施放，長按檢視說明）</div></div>`);
        }, 420);
      };
      const endLP = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
      sk.addEventListener('touchstart', startLP, { passive:true });
      sk.addEventListener('touchend', endLP);
      sk.addEventListener('touchcancel', endLP);
      sk.addEventListener('mousedown', startLP);
      sk.addEventListener('mouseup', endLP);
      sk.addEventListener('mouseleave', endLP);
      sk.oncontextmenu = e => { e.preventDefault(); endLP(); openPopup(`將領技能｜${g.n}・${g.skill.name}`, `<div style="font-size:13px;line-height:1.7;"><div><strong>技能效果：</strong>${g.skill.desc}</div><div><strong>冷卻時間：</strong>${g.skill.cd} 回合</div></div>`); };
      sk.onclick = () => { if (lpFired) { lpFired = false; return; } if (ready) useGeneralSkill(u, g); else toast(`${g.skill.name} 冷卻中（剩 ${g.scd} 回合），長按查看效果`); };
      btns.appendChild(sk);
    }
    const ag = document.createElement('button'); ag.className = 'btn gold'; ag.textContent = g ? '🎖️ 換將' : '🎖️ 派將';
    ag.onclick = () => { assignGenForUnit = u.id; poolTab = 'standby'; openPoolModal(); };
    btns.appendChild(ag);
    bar.classList.add('show');
  }

  function updateTopHUD() {
    if (!state) return;
    const ds = fmtDate(state.date), f = state.fac[state.pf], inc = calcIncome(state.pf);
    document.getElementById('top-flag').innerHTML = FACTIONS[state.pf].flag;
    document.getElementById('top-fname').textContent = fname(state.pf, ds);
    document.getElementById('turn-display').textContent = `第 ${state.turn} 回合`;
    document.getElementById('r-ic').textContent = Math.floor(f.ic); document.getElementById('i-ic').textContent = `+${inc.ic}`;
    document.getElementById('r-sup').textContent = Math.floor(f.sup); document.getElementById('i-sup').textContent = `+${inc.sup}`;
    document.getElementById('r-mp').textContent = Math.floor(f.mp).toLocaleString(); document.getElementById('i-mp').textContent = `+${inc.mp}`;
    document.getElementById('r-pp').textContent = Math.floor(f.pp); document.getElementById('i-pp').textContent = `+${inc.pp}`;
    document.getElementById('date-display').textContent = ds;
    const _se = getSeasonInfo(state.date); document.getElementById('era-display').textContent = `${_se.icon} ${_se.name}・25天/回合・禁核彈`;
  }
  const renderMiniLog = () => {if(computing)return; if(state?.log.length) document.getElementById('mini-log').textContent = `${state.log[0].d} ${state.log[0].t}`; };
  function renderAll(){if(computing)return; updateTopHUD(); renderMiniLog(); renderDynamic(); updateActionBar(); }
  function openPopup(t,h){ document.getElementById('popup-title').innerHTML=t; document.getElementById('popup-body').innerHTML=h; document.getElementById('popup-modal').classList.add('show'); }
  function closePopup(){ document.getElementById('popup-modal').classList.remove('show'); assignGenForUnit=null; }

  function openRecruitModal(){
    const pf=state.pf;
    const myCities = Object.values(state.cities).filter(x=>state.hexes[x.hk]?.owner===pf).sort((a,b)=>b.vp-a.vp||a.n.localeCompare(b.n,'zh-Hant'));
    const c = (selHexKey && state.hexes[selHexKey]?.cityId && state.hexes[selHexKey].owner===pf)
      ? state.cities[state.hexes[selHexKey].cityId]
      : myCities[0];
    if(!c)return toast('目前沒有我方城市可招募');
    const f=state.fac[pf], list=TEMPLATES.filter(t=>t.f.includes(pf)&&(!t.reqTech||hasTech(pf,t.reqTech))&&(recFilter==='all'||t.branch===recFilter));
    const cityOpts = myCities.map(x=>`<option value="${x.hk}" ${x.hk===c.hk?'selected':''}>${x.n}${x.port?' ⚓':''}${x.air?' ✈':''}</option>`).join('');
    openPopup(`招募部隊｜${c.n} ${c.port?'<span class="tag-pill port">⚓港口</span>':''} ${c.air?'<span class="tag-pill" style="border-color:#f2d586;color:#ffd966;">✈機場</span>':'<span class="tag-pill">無機場</span>'}`,`
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
        <label style="font-size:11px;color:var(--gold);">招募城市：</label>
        <select id="rec-city-sel" style="flex:1;min-width:140px;background:#141a15;color:var(--text);border:1px solid var(--gold);border-radius:4px;padding:4px 8px;font-size:12px;">${cityOpts}</select>
      </div>
      <div style="display:flex;gap:5px;margin-bottom:8px;flex-wrap:wrap;">
        ${['all','land','navy','air'].map(k=>`<button class="btn ${recFilter===k?'active':''}" data-rf="${k}">${k==='all'?'全部':k==='land'?'陸軍':k==='navy'?'海軍':'空軍'}</button>`).join('')}
        <span style="margin-left:auto;font-size:11px;color:var(--gold);">🏭 ${Math.floor(f.ic)} ⛽ ${Math.floor(f.sup)} 👥 ${Math.floor(f.mp)}</span>
      </div>
      <div class="rec-grid">
        ${list.map(t=>{
          const portBlocked = t.branch==='navy' && !c.port;
          const airBlocked = t.branch==='air' && !c.air;
          const ok = Logistics.stock(f)[Logistics.kind(t)]>=Logistics.need(t)&& !portBlocked && !airBlocked && f.ic>=t.ic && f.mp>=t.mp && f.sup>=t.sup;
          return `<div class="rec-card ${t.sp?'special':''}">
            <strong style="font-size:12px;color:${t.lt==='med'?'#7effb2':(t.sp?'var(--gold-bright)':'#fff')}">${t.lt==='med'?'✚ ':t.sp?'★ ':''}${t.name}</strong>
            <div style="font-size:10px;color:var(--muted);">${t.desc}</div>
            <div style="font-size:10px;">攻${t.atk} 防${t.def} 城${t.siege} 移${t.move} 射${t.range}</div>
            <div style="font-size:10px;color:#d6cba8;">🏭${t.ic} ⛽${t.sup} 👥${t.mp} · ${Logistics.labels[Logistics.kind(t)]} ${Logistics.need(t)}／庫存 ${Logistics.stock(f)[Logistics.kind(t)]}</div>
            <button class="btn gold" data-buy="${t.id}" ${ok?'':'disabled'}>${portBlocked?'須港口城市':(airBlocked?'須機場城市':(ok?'立即部署':'物資不足'))}</button>
          </div>`;
        }).join('')}
      </div>`);
    const body=document.getElementById('popup-body');
    const rcs=document.getElementById('rec-city-sel'); if(rcs) rcs.onchange=()=>{ selHexKey=rcs.value; openRecruitModal(); };
    body.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{recFilter=b.dataset.rf;openRecruitModal();});
    body.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
      const t=TEMPLATES.find(x=>x.id===b.dataset.buy); if(!t)return;
      if(t.branch==='navy'&&!c.port)return toast('須在港口城市才能建造艦艇！');
      if(Logistics.stock(f)[Logistics.kind(t)]<Logistics.need(t)||f.ic<t.ic||f.mp<t.mp||f.sup<t.sup)return toast('物資不足！');
      if(t.branch==='air'){ Logistics.stock(f)[Logistics.kind(t)]-=Logistics.need(t);f.ic-=t.ic; f.mp-=t.mp; f.sup-=t.sup; spawnAir(state,t.id,pf,c.id); toast(`已部署空軍至 ${c.n} 機場`); sfx('cap'); closePopup(); renderAll(); return; }
      const u = spawnUnitNear(state, t.id, pf, c.id, t.branch==='navy'?1:0);
      if(!u)return toast('周圍已無空格可部署！');
      Logistics.stock(f)[Logistics.kind(t)]-=Logistics.need(t);f.ic-=t.ic; f.mp-=t.mp; f.sup-=t.sup; selUnitId=u.id; selHexKey=u.hk;
      toast(`部署完成：${t.name}`); sfx('cap'); closePopup(); renderAll();
    });
  }

  function openPoolModal(){
    const pf=state.pf, all=Object.values(state.gens).filter(g=>g.f===pf);
    const active = all.filter(g=>!g.dead && g.uid);
    const standby = all.filter(g=>!g.dead && !g.uid && !(g.recover>state.turn));
    const dead = all.filter(g=>g.dead);
    const list = poolTab==='standby'?standby:(poolTab==='active'?active:dead);
    const tgtU = assignGenForUnit ? state.units.find(u=>u.id===assignGenForUnit) : null;
if(tgtU)standby.sort((a,b)=>getGenFit(b,tgtU)-getGenFit(a,tgtU)||b.a-a.a)
    openPopup(`${FACTIONS[pf].short} 將領庫｜療養 ${all.filter(g=>g.recover>state.turn).length}・待命 ${standby.length}・上陣 ${active.length}・陣亡 ${dead.length}`,`
      <div style="color:#c5dfef">${all.filter(g=>g.recover>state.turn).map(g=>g.n+' · '+(g.recover-state.turn)+' 回合後歸隊').join(' ／ ')}</div>
      <div style="display:flex;gap:6px;margin-bottom:9px;flex-wrap:wrap;">
        <button class="btn ${poolTab==='standby'?'active':''}" data-pt="standby">待命將領（${standby.length}）</button>
        <button class="btn ${poolTab==='active'?'active':''}" data-pt="active">現役指揮（${active.length}）</button>
        <button class="btn ${poolTab==='dead'?'active':''}" data-pt="dead">☠ 陣亡名冊（${dead.length}）</button>
      </div>
      <div class="gen-grid">
        ${list.length?list.map(g=>{
          const au = g.uid?state.units.find(u=>u.id===g.uid):null;
          return `<div class="gen-card ${g.dead?'dead':''}"><div class="gen-pic">${genPortraitSVG(g,'full')}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:800;color:${g.dead?'#ff9c94':'var(--gold-bright)'};">${tgtU&&standby[0]===g?"★ 推薦　":""}${g.dead?'☠ ':''}${g.n}</div>
              <div style="font-size:10px;color:#ddd;">${g.r}</div>
              <div style="font-size:9.5px;color:#ffd970;line-height:1.45;margin:3px 0;">
  <div>攻 ${starStr(g.a)} <span style="color:#aaa;">+${g.a*STAR_FLAT}</span></div>
  <div>防 ${starStr(g.d)} <span style="color:#aaa;">+${g.d*STAR_FLAT}</span></div>
  <div>計 ${starStr(g.p)} <span style="color:#aaa;">+${g.p*4}城</span></div>
  <div>後 ${starStr(g.l)} <span style="color:#85e085;">${Math.round(getRankMult(g.r)*100)}%軍階</span></div>
  <div style="color:#8cc9ff;">專精：${armsBadges(g)}</div>
  <div style="color:#f2d586;">技：<strong>${g.skill?.name||'-'}</strong>（CD${g.skill?.cd||0}）</div>
</div>
              ${g.dead?`<span class="tag-pill dead">${g.deadDate} 陣亡於 ${g.deadAt}</span>`:`<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:10px;color:${au?'#85e085':'var(--muted)'};">${au?au.name:'待命'}</span>${tgtU?`<button class="btn gold" style="padding:2px 7px;font-size:10px;" data-ag="${g.id}">指派</button>`:(au?`<button class="btn" style="padding:2px 6px;font-size:10px;" data-ug="${g.id}">卸任</button>`:'')}</div>`}
            </div></div>`;
        }).join(''):'<div style="font-size:12px;color:var(--muted);">目前尚無紀錄。</div>'}
      </div>`);
    const body=document.getElementById('popup-body');
    body.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{poolTab=b.dataset.pt;openPoolModal();});
    body.querySelectorAll('[data-ag]').forEach(b=>b.onclick=()=>{
      const g=state.gens[b.dataset.ag]; if(!g||!tgtU||g.dead||g.recover>state.turn)return;
      if(!isGenMatch(g,tgtU)&&!confirm('這名將領不擅長該兵種，仍要任命嗎？'))return;
      if(g.uid){const o=state.units.find(x=>x.id===g.uid);if(o)unassign(o);}
      if(tgtU.gid&&state.gens[tgtU.gid])state.gens[tgtU.gid].uid=null;
      const rm = getEffectiveRankMult(g, tgtU); const match = isGenMatch(g, tgtU); const tmpl = TEMPLATES.find(x=>x.id===tgtU.tid); const ratio=tgtU.hp/tgtU.maxHp;tgtU.maxHp = Math.round((tmpl?tmpl.hp:100) * rm); tgtU.hp = Math.max(1,Math.round(ratio*tgtU.maxHp)); g.uid=tgtU.id; tgtU.gid=g.id; toast(`任命 ${g.r} ${g.n}（${match?'專精匹配':'⚠非專精減成'}・${Math.round(rm*100)}%！）`); closePopup(); renderAll();
    });
    body.querySelectorAll('[data-ug]').forEach(b=>b.onclick=()=>{
      const g=state.gens[b.dataset.ug]; if(g?.uid){const o=state.units.find(x=>x.id===g.uid);if(o)unassign(o);g.uid=null;openPoolModal();renderDynamic();}
    });
  }

function unassign(u){
 const hp=TEMPLATES.find(t=>t.id===u.tid)?.hp||u.maxHp
 u.gid=null;u.hp=Math.max(1,Math.round(u.hp*hp/u.maxHp));u.maxHp=hp
}
