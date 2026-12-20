// 東亞風雲 v2.2 · 鍵盤快捷鍵、指揮列圖示、回合轉場橫幅、陣營卡領袖
const Grand = (() => {
  const $ = id => document.getElementById(id);
  const shown = id => $(id)?.classList.contains('show');
  const CN = '〇一二三四五六七八九';
  const cnNum = n => n <= 10 ? (n === 10 ? '十' : CN[n]) : n < 20 ? '十' + CN[n % 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
  function cnDate(ms) {
    const d = new Date(ms);
    const y = String(d.getUTCFullYear()).split('').map(c => CN[+c]).join('');
    return `${y}年${cnNum(d.getUTCMonth() + 1)}月${cnNum(d.getUTCDate())}日`;
  }

  // 指揮列：圖示＋文字＋快捷鍵
  const DOCK = {
    'open-recruit': ['🏭', '招募', '1'], 'open-pool': ['🎖️', '將領庫', '2'], 'open-airsea': ['✈️', '海空', '3'],
    'open-research': ['🔬', '研發', '4'], 'open-log': ['📋', '戰報', '5'], 'open-diplo': ['📜', '外交', '6'],
    'industry': ['📦', '軍需', '7'], 'theater': ['🗺️', '戰區', '8'], 'btn-nextturn': ['⚔', '下一回合', 'Enter']
  };
  const SIDE = { 'btn-zin': '+', 'btn-zout': '−', 'btn-zrst': '0', 'btn-next-unit': 'Tab', 'dim': 'V', 'mode': 'M' };
  function dress() {
    for (const [id, [ico, label, key]] of Object.entries(DOCK)) {
      const b = $(id); if (!b) continue;
      b.innerHTML = `<span class="ico">${ico}</span><span>${label}</span><kbd class="kb">${key}</kbd>`;
      b.title = `${label}（快捷鍵 ${key}）`;
    }
    for (const [id, key] of Object.entries(SIDE)) {
      const b = $(id); if (!b || b.querySelector('kbd')) continue;
      // 這些按鈕的文字會被遊戲改寫，所以快捷鍵只放在提示裡
      b.title = (b.title ? b.title + '　' : '') + '快捷鍵 ' + key;
    }
  }

  // 回合轉場橫幅
  let bannerT = 0;
  function banner(small, big, sub) {
    let el = $('turnBanner');
    if (!el) { el = document.createElement('div'); el.id = 'turnBanner'; document.body.append(el); }
    el.innerHTML = `<div class="tb-small">${small}</div><div class="tb-big">${big}</div>${sub ? `<div class="tb-sub">${sub}</div>` : ''}`;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(bannerT); bannerT = setTimeout(() => el.classList.remove('show'), 2800);
  }
  let pendingBanner = null;
  function turnBanner(first) {
    if (!state) return;
    // 史實事件視窗開著時，等玩家按下繼續再播放
    if (shown('event-modal')) { pendingBanner = first; return; }
    const season = typeof getSeasonInfo === 'function' ? getSeasonInfo(state.date) : null;
    const f = FACTIONS[state.pf];
    banner(first ? '戰　端　將　啟' : `第 ${state.turn} 回 合`, cnDate(state.date),
      (first ? (fname(state.pf, fmtDate(state.date)) + '　·　') : '') + (season ? season.name : ''));
  }

  function wrap(name, after) {
    const fn = globalThis[name];
    if (typeof fn !== 'function') return false;
    globalThis[name] = function (...a) { const r = fn.apply(this, a); try { after(...a); } catch (e) { console.warn(e); } return r; };
    return true;
  }

  // ===== 鍵盤 =====
  let lastEnter = 0;
  const click = id => { const b = $(id); if (b && !b.disabled && b.offsetParent !== null) b.click(); else if (b && !b.disabled) b.click(); };
  function pan(dx, dy) {
    if (typeof svg === 'undefined' || typeof zoomBeh === 'undefined') return;
    svg.transition().duration(140).call(zoomBeh.translateBy, dx / (currentK || 1), dy / (currentK || 1));
  }
  function onKey(e) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (e.altKey || e.metaKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if ((k === 'Enter' || k === ' ') && t?.closest?.('button')) return; // 交給按鈕本身
    if (e.ctrlKey) { if (k === 's' && state) { stop(); save(false); } return; }
    if (!state || !$('title-screen')?.classList.contains('hidden')) return;
    if (shown('start-modal') || shown('end-modal') || document.querySelector('dialog[open]')) { if (k === 'Enter' || k === ' ') e.stopPropagation(); return; }
    if (shown('event-modal')) { if (k === 'Enter' || k === ' ' || k === 'Escape') { stop(); click('ev-ok'); } return; }
    if ($('atk-preview')?.classList.contains('show')) {
      if (k === 'Enter') { stop(); click('ap-confirm'); return; }
      if (k === 'Escape') { stop(); hideAtkPreview(); return; }
    }
    if (k === 'Escape') {
      stop();
      if (shown('popup-modal')) closePopup();
      else if (!$('story')?.hidden) Story.close();
      else if (typeof flight !== 'undefined' && flight) cancelFlight();
      else { selUnitId = null; selHexKey = null; renderHighlights(); updateActionBar(); }
      return;
    }
    const map = { '1': 'open-recruit', '2': 'open-pool', '3': 'open-airsea', '4': 'open-research', '5': 'open-log', '6': 'open-diplo', '7': 'industry', '8': 'theater' };
    if (map[k]) { stop(); if (shown('popup-modal')) closePopup(); click(map[k]); return; }
    if (shown('popup-modal')) { if (k === 'Enter' || k === ' ') e.stopPropagation(); return; } // 視窗開著時，只接受上面的鍵
    switch (k) {
      case 'Tab': case ' ': stop(); click('btn-next-unit'); break;
      case 'Enter': {
        stop();
        if (busy) return;
        const left = typeof available === 'function' ? available().length : 0;
        if (left && Date.now() - lastEnter > 1800) { lastEnter = Date.now(); toast(`尚有 ${left} 支部隊待命　再按 Enter 結束本回合`); return; }
        lastEnter = 0; click('btn-nextturn'); break;
      }
      case 'm': click('mode'); break;
      case 'v': click('dim'); break;
      case 'b': click('btn-bgm'); break;
      case 'h': case '?': openPopup('作戰手冊', $('st-body-guide').innerHTML); break;
      case '+': case '=': click('btn-zin'); break;
      case '-': case '_': click('btn-zout'); break;
      case '0': click('btn-zrst'); break;
      case 'w': case 'ArrowUp': stop(); pan(0, 160); break;
      case 's': case 'ArrowDown': stop(); pan(0, -160); break;
      case 'a': case 'ArrowLeft': stop(); pan(160, 0); break;
      case 'd': case 'ArrowRight': stop(); pan(-160, 0); break;
    }
  }

  function init() {
    dress();
    if (!$('vignette')) { const v = document.createElement('div'); v.id = 'vignette'; $('app')?.append(v); }
    document.addEventListener('keydown', onKey);
    // 點完介面按鈕後移開焦點，避免空白鍵重複觸發同一顆按鈕
    document.addEventListener('click', e => { if (e.target.closest?.('#hud-dock,#hud-zoom,.hud-r,#hud-top')) setTimeout(() => document.activeElement?.blur?.(), 0); });
    wrap('summary', () => setTimeout(() => turnBanner(false), 60));
    $('ev-ok')?.addEventListener('click', () => { if (pendingBanner !== null) { const f = pendingBanner; pendingBanner = null; setTimeout(() => turnBanner(f), 200); } });
    // menu.js 在本檔之後載入，等它定義完再包裝
    document.addEventListener('DOMContentLoaded', () => {
      wrap('begin', loaded => { if (state) setTimeout(() => turnBanner(!loaded), 350); });
      wrap('renderStart', () => {
        document.querySelectorAll('#faction-grid [data-pf]').forEach(c => {
          const L = typeof Story !== 'undefined' && Story.LEADERS[c.dataset.pf];
          if (L && !c.querySelector('.f-lead')) c.insertAdjacentHTML('beforeend', `<div class="f-lead">領袖　${L.n}　·　${L.t}</div>`);
        });
      });
    });
  }
  init();
  return { banner, cnDate };
})();
