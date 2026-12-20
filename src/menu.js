  function renderStart(){
    const g=document.getElementById('faction-grid');
    g.innerHTML=Object.values(FACTIONS).map(f=>`<div class="f-card ${pickFaction===f.id?'selected':''}" data-pf="${f.id}">
      <div style="display:flex;align-items:center;gap:7px;margin-bottom:4px;"><div class="flag-box">${f.flag}</div><strong style="font-size:13px;color:#fff;">${f.id==='PRC'?f.before1949:f.name}</strong></div>
      <div style="font-size:10.5px;color:var(--muted);line-height:1.38;">${f.desc}</div></div>`).join('');
    g.querySelectorAll('[data-pf]').forEach(c=>c.onclick=()=>{pickFaction=c.dataset.pf;sfx('click');renderStart();});
const sv=readRaw(SAVE_KEY)
    document.getElementById('btn-continue').style.display=sv?'inline-flex':'none';
    document.getElementById('btn-clear-save').style.display=sv?'inline-flex':'none';
    document.getElementById('save-status').textContent=sv?`自動存檔：${fname(sv.pf,fmtDate(sv.date))}（第 ${sv.turn} 回合）`:badSave?'存檔損毀，請開新局或匯入備份':'尚無存檔';
    const tsCont = document.getElementById('ts-btn-continue');
    const tsInfo = document.getElementById('ts-save-info');
    if (tsCont) tsCont.style.display = sv ? 'inline-flex' : 'none';
    if (tsInfo) tsInfo.textContent = sv ? `已偵測存檔：${fname(sv.pf,fmtDate(sv.date))}・第 ${sv.turn} 回合` : badSave?'存檔損毀，可開新局或匯入備份':'六大陣營・96 位寫實名將・補給包圍・季節戰法';
  }

  function begin(loaded=null){
    if (!mapReady) { toast('地圖載入中，請稍候…'); return; }
    hideAtkPreview();_supplyCacheTurn=-1;state = loaded || buildHexWorld(pickFaction);
    Logistics.init(state);Logistics.invalidate();resetRenderCaches();
    const first = state.units.find(u=>u.faction===state.pf&&Object.keys(getMoveHexes(u)).length>=5)||state.units.find(u=>u.faction===state.pf);
    selUnitId = first?.id || null; selHexKey = first?.hk || null;
if(!loaded)state.tutorial=0;state.initialCities??=stats()[1];focusUnit(first)
    document.getElementById('title-screen')?.classList.add('hidden');
    document.getElementById('start-modal').classList.remove('show');
    document.getElementById('end-modal').classList.remove('show');
    flight=null;byId('flight').hidden=true;byId('recap').hidden=true;guideStep();renderAll();save(true);if(state.ended)showEndModal(stats()[1]>0,"已讀取結局存檔",stats()[1],Object.keys(state.cities).length);

  }

  function bind(){
document.getElementById('mode').onclick=e=>{mode=(mode+1)%3;e.target.textContent=['政區','地形','補給'][mode];renderDynamic()}
document.getElementById('theater').onclick=()=>state&&theater()
    document.getElementById('btn-nextturn').onclick=()=>{ if(state){ hideAtkPreview(); requestTurn(); } };
    document.getElementById('ap-cancel').onclick=()=>hideAtkPreview();
    document.getElementById('ap-confirm').onclick=()=>{
      if(!pendingAtk)return;
      const u=state.units.find(x=>x.id===pendingAtk.uid), tk=pendingAtk.tk;
      hideAtkPreview();
      if(u && u.hp>0 && !u.acted) doAttackHex(u, tk, true);
    };
    document.getElementById('btn-map-retry').onclick=()=>location.reload();
    document.getElementById('btn-next-unit').onclick=()=>{
      if(!state)return;
const ready=available()
      if(!ready.length)return toast('本回合所有部隊都已行動完畢！');
      const curIdx=ready.findIndex(u=>u.id===selUnitId);
      const nextU=ready[(curIdx+1)%ready.length];
      selUnitId=nextU.id; selHexKey=nextU.hk; hideAtkPreview();
      const h=state.hexes[nextU.hk];
      if(h){
        const W=window.innerWidth, H=window.innerHeight, s=Math.max(currentK,1.35);
        svg.transition().duration(260).call(zoomBeh.transform, atlas.zoomIdentity.translate(W/2-h.cx*s, H/2-h.cy*s).scale(s));
      }
      renderHighlights(); updateActionBar();
      toast(`未行動：${nextU.name}`);
    };
    document.getElementById('btn-save').onclick=()=>save(false);
    document.getElementById('btn-mute').onclick=()=>{ muted=!muted; document.getElementById('btn-mute').textContent=muted?'🔇':'🔊'; };
    document.getElementById('btn-guide').onclick=()=>openPopup('遊戲說明',document.getElementById('st-body-guide').innerHTML);
    document.getElementById('btn-menu').onclick=()=>{ if(state)save(true); renderStart(); document.getElementById('start-modal').classList.add('show'); };
    document.getElementById('popup-close').onclick=closePopup;
    document.getElementById('ev-ok').onclick=()=>{ document.getElementById('event-modal').classList.remove('show'); renderAll(); };
    document.getElementById('end-continue').onclick=()=>{document.getElementById('end-modal').classList.remove('show');if(state?.ended&&stats()[1]){state.ended=false;state.freePlay=true;save(true)}};
    document.getElementById('end-restart').onclick=()=>{ document.getElementById('end-modal').classList.remove('show'); begin(null); };
    document.getElementById('open-recruit').onclick=openRecruitModal;
    document.getElementById('open-pool').onclick=()=>{ assignGenForUnit=null; poolTab='standby'; openPoolModal(); };
    document.getElementById('open-airsea').onclick=openAirSeaModal;
    document.getElementById('open-research').onclick=openResearchModal;
    document.getElementById('open-log').onclick=openLogModal;
    document.getElementById('open-diplo').onclick=openDiploModal;
    document.getElementById('mini-log').onclick=openLogModal;
    document.getElementById('st-tab-play').onclick=()=>{ document.getElementById('st-tab-play').classList.add('active'); document.getElementById('st-tab-guide').classList.remove('active'); document.getElementById('st-body-play').style.display='block'; document.getElementById('st-body-guide').style.display='none'; };
    document.getElementById('st-tab-guide').onclick=()=>{ document.getElementById('st-tab-guide').classList.add('active'); document.getElementById('st-tab-play').classList.remove('active'); document.getElementById('st-body-guide').style.display='block'; document.getElementById('st-body-play').style.display='none'; };
    document.getElementById('ts-btn-play').onclick=()=>{ sfx('click'); renderStart(); document.getElementById('title-screen').classList.add('hidden'); document.getElementById('start-modal').classList.add('show'); };
    document.getElementById('ts-btn-new').onclick=()=>{ sfx('click'); renderStart(); document.getElementById('title-screen').classList.add('hidden'); document.getElementById('start-modal').classList.add('show'); };
    document.getElementById('btn-back-title').onclick=()=>{ renderStart(); document.getElementById('start-modal').classList.remove('show'); document.getElementById('title-screen').classList.remove('hidden'); };
    const SLOT_KEYS = [SAVE_KEY, 'east_asia_slot_1', 'east_asia_slot_2', 'east_asia_slot_3'];
    const SLOT_LABELS = ['自動存檔（本機）', '存檔欄位 1', '存檔欄位 2', '存檔欄位 3'];
    function readSlot(k) {
return readRaw(k)

    }
    function openSaveSlotsModal() {
      const cards = SLOT_KEYS.map((k, idx) => {
        const sv = readSlot(k);
        const f = sv ? (FACTIONS[sv.pf] || FACTIONS.ROC) : null;
        const cCount = (typeof sv?.cCount === 'number') ? sv.cCount : ((sv && sv.cities && sv.hexes) ? Object.values(sv.cities).filter(c => sv.hexes[c.hk]?.owner === sv.pf).length : 0);
        return `<div class="rec-card ${sv?'special':''}">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
            <strong style="color:var(--gold-bright);">${SLOT_LABELS[idx]}</strong>
            <span style="font-size:10px;color:${sv?'#8ee08e':'var(--muted)'};">${sv?'已儲存':'空白'}</span>
          </div>
          ${sv
            ? `<div style="display:flex;align-items:center;gap:6px;margin:4px 0;"><div class="flag-box">${f.flag}</div><div style="font-size:11px;"><strong>${fname(sv.pf, fmtDate(sv.date))}</strong><div style="font-size:10px;color:var(--muted);">${fmtDate(sv.date)}・第 ${sv.turn} 回合・${cCount} 城</div></div></div>`
            : `<div style="font-size:10.5px;color:var(--muted);padding:10px 0;">此欄位目前沒有進度</div>`}
          <div style="display:flex;gap:5px;margin-top:2px;">
            ${sv ? `<button class="btn gold" style="flex:1;font-size:11px;padding:4px 6px;" data-load-slot="${k}">▶ 繼續</button>` : ''}
            ${state && idx > 0 ? `<button class="btn blue" style="flex:1;font-size:11px;padding:4px 6px;" data-write-slot="${k}">💾 儲存至此</button>` : ''}
            ${sv ? `<button class="btn red" style="font-size:11px;padding:4px 8px;" data-del-slot="${k}">🗑</button>` : ''}
          </div>
        </div>`;
      }).join('');
      openPopup('💾 本機存檔管理', `<div class="rec-grid">${cards}</div>
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;">
        <button id="btn-export-json" class="btn gold" style="flex:1;font-size:11.5px;padding:7px 10px;">📤 匯出備份檔 (.json)</button>
        <button id="btn-import-json" class="btn blue" style="flex:1;font-size:11.5px;padding:7px 10px;">📥 匯入備份檔 (.json)</button>
        <input id="inp-import-json" type="file" accept=".json,application/json" style="display:none;" />
      </div>
      <div style="font-size:10.5px;color:#ffd0a0;background:rgba(120,65,20,0.28);border:1px solid #b5763a;border-radius:5px;padding:7px 9px;margin-top:9px;line-height:1.5;">
        <strong>⚠️ 重要提醒：</strong>在獨立瀏覽器（Chrome／Safari）或自架網址開啟時，存檔會長期保留；但<strong>若是在 Gemini App 內建預覽視窗</strong>中遊玩，App 系統在關閉重開後會強制清空網頁暫存（這是 App 外殼限制，非遊戲未儲存）。建議長局遊玩時順手點「<strong>匯出備份檔</strong>」存到手機檔案，重開即可完整讀回！
      </div>`);
      const body = document.getElementById('popup-body');
      body.querySelectorAll('[data-load-slot]').forEach(b => b.onclick = () => {
        const sv = readSlot(b.dataset.loadSlot);
if(sv) resume(sv)
      });
      body.querySelectorAll('[data-write-slot]').forEach(b => b.onclick = () => {
        if (!state) return;
        const ok = writeSlotData(b.dataset.writeSlot, state); toast(ok ? '已儲存至指定欄位（精簡備份）！' : '⚠️ 本機儲存受限，請改在獨立瀏覽器遊玩。'); openSaveSlotsModal(); renderStart();
      });
      body.querySelectorAll('[data-del-slot]').forEach(b => b.onclick = () => {
clearSlot(b.dataset.delSlot);
        toast('已刪除該欄位存檔'); openSaveSlotsModal(); renderStart();
      });
      const expBtn = document.getElementById('btn-export-json');
      if (expBtn) expBtn.onclick = () => {
        const src = state || restore(readSlot(SAVE_KEY) || readSlot('east_asia_slot_1') || readSlot('east_asia_slot_2') || readSlot('east_asia_slot_3'));
        if (!src) return toast('目前沒有可匯出的進度');
        try {
          const blob = new Blob([JSON.stringify(slimState(src))], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `east_asia_${fmtDate(src.date).replace(/\//g,'')}_T${src.turn}.json`;
          document.body.appendChild(a); a.click(); a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
          toast('已建立備份檔，請確認儲存至檔案');
        } catch (e) { toast('此預覽環境無法直接下載檔案，請改用獨立瀏覽器'); }
      };
      const impBtn = document.getElementById('btn-import-json');
      const impInp = document.getElementById('inp-import-json');
      if (impBtn && impInp) {
        impBtn.onclick = () => impInp.click();
        impInp.onchange = () => {
          const file = impInp.files && impInp.files[0];
          if (!file) return;if(file.size>10000000)return toast('存檔過大，請確認檔案');
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const raw = JSON.parse(String(reader.result || ''));
              const st = restore(raw);
              if (!st || !st.pf || !st.hexes) throw new Error('格式無效');
if(!mapReady)throw Error();
              closePopup(); begin(st); toast('已成功匯入備份進度！');
            } catch (e) { toast('備份檔讀取失敗，請確認檔案正確'); }
          };
          reader.readAsText(file);
        };
      }


    }
    document.getElementById('btn-prev-win').onclick = () => showEndModal(true, '其他交戰國已全部投降或喪失所有領土，你奪得東亞最終勝利！（結局預覽）', state ? Object.values(state.cities).length : 168, state ? Object.values(state.cities).length : 168);
    document.getElementById('btn-prev-lose').onclick = () => showEndModal(false, '我方已喪失所有領土，戰線全面潰敗。（結局預覽）', 0, state ? Object.values(state.cities).length : 168);
    document.getElementById('btn-open-slots').onclick = openSaveSlotsModal;
    document.getElementById('btn-save').onclick = () => { if (state) save(true); openSaveSlotsModal(); };
    document.getElementById('ts-btn-continue').onclick = () => {
      const sv = readSlot(SAVE_KEY) || readSlot('east_asia_slot_1') || readSlot('east_asia_slot_2') || readSlot('east_asia_slot_3');
if(sv)resume(sv);else openSaveSlotsModal();
    };
    document.getElementById('btn-start').onclick=()=>begin(null);
document.getElementById('btn-continue').onclick=()=>resume(readRaw(SAVE_KEY))
    document.getElementById('btn-clear-save').onclick=()=>{ clearSlot(SAVE_KEY); renderStart(); toast('已清除存檔'); };
    document.getElementById('btn-zin').onclick=()=>svg&&zoomBeh&&svg.transition().duration(180).call(zoomBeh.scaleBy,1.32);
    document.getElementById('btn-zout').onclick=()=>svg&&zoomBeh&&svg.transition().duration(180).call(zoomBeh.scaleBy,0.75);
    document.getElementById('btn-zrst').onclick=()=>mapReady&&fitInitialView();
    window.addEventListener('keydown',e=>{
      if(busy||!state||document.getElementById('start-modal').classList.contains('show'))return;
      if(!busy&&!e.repeat&&!e.target.closest('button,input,select,textarea')&&(e.code==='Space'||e.code==='Enter')&&!document.getElementById('popup-modal').classList.contains('show')&&!document.getElementById('event-modal').classList.contains('show')&&!document.getElementById('end-modal').classList.contains('show')){ e.preventDefault(); requestTurn(); }
      else if(e.key==='Escape')closePopup();
    });
    window.addEventListener('resize',()=>{
      if(!mapReady)return; const W=window.innerWidth,H=window.innerHeight;
      svg.attr('viewBox',`0 0 ${W} ${H}`); svg.select('#sea-bg').attr('width',W).attr('height',H);
      fitInitialView();
    });
  }
if(typeof window!=='undefined')window.onload=async()=>{bind();bindV2();await initMap();renderStart();bootTable()}