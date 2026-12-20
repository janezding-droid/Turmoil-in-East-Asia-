// 東亞風雲 · 領袖劇情、新手引導旁白、動作對話與背景音樂
const Story = (() => {
  const LEADERS = {
    ROC: { n: '蔣中正', t: '軍事委員會委員長', ch: '蔣', pic: 'public/assets/34f4f421807720.jpeg', you: '參謀長',
      intro: ['參謀長，你來得正是時候。日軍壓境，我們以重慶為大後方，長沙與西南一寸都不能丟。',
        '戰局不等人。我先帶你熟悉指揮——每一道命令，都關係前線弟兄的性命。',
        '看見地圖上被選中的那支部隊了嗎？我們就從調動它開始。'],
      done: '收復武漢、南京與上海，靠的是一步一步打出來的勝仗。去吧，前線等著你。',
      bark: {
        attack: ['穩住陣腳，別讓部隊孤軍深入。', '打之前先看清反擊傷害，不要做無謂的犧牲。'],
        kill: ['好！這一仗打出了國軍的士氣。', '擊潰一支敵軍，前線又能多撐一陣子。'],
        capture: ['收復失地，百姓會記得這一天。', '城池到手，立刻整頓防務，敵軍必定反撲。'],
        lost: ['弟兄們的犧牲不能白費，重整防線。', '一支部隊倒下了。後方要儘快整補，把缺口補上。'],
        turn: ['前線戰報到了，看清楚再做決定。', '又過了二十五天。重慶還在，我們就還有希望。'],
        event: '局勢有變，重新審視我們的部署。'
      } },
    PRC: { n: '毛澤東', t: '中共中央軍委主席', ch: '毛', pic: 'public/assets/b620d436161820.jpeg', you: '同志',
      intro: ['同志，歡迎來到延安。敵強我弱，打仗要講究方法。',
        '先保存力量，再一點一點擴大根據地——這就是持久戰。',
        '理論要和實際結合。先學會指揮一支部隊吧。'],
      done: '星星之火，可以燎原。根據地交給你了，要注意群眾，也要注意補給。',
      bark: {
        attack: ['打得贏就打，打不贏就走。', '不打無準備之仗，先看清敵我傷亡。'],
        kill: ['集中優勢兵力，各個殲滅敵人，就是這樣打。', '殲滅一部，比擊潰十部還要好。'],
        capture: ['根據地擴大了，要注意鞏固。', '城市拿下來了，接下來是守住它。'],
        lost: ['失敗是成功之母，總結經驗再來。', '有生力量受了損失，先撤下來休整。'],
        turn: ['形勢在變化，我們的辦法也要跟著變。', '敵進我退，敵退我追。看看這一回合敵人往哪裡走。'],
        event: '情況變了。分析矛盾，找出主要的那一個。'
      } },
    JPN: { n: '東條英機', t: '內閣總理大臣', ch: '東', pic: '', you: '閣下',
      intro: ['閣下，戰線已從滿洲延伸到南洋，但資源與補給都相當有限。',
        '冒進的部隊一旦斷補就會潰散——這一點務必牢記。',
        '先從調動部隊開始，熟悉作戰程序。'],
      done: '程序都已說明。接下來的每一步，都要先算好補給線。',
      bark: {
        attack: ['攻擊前先確認側翼。', '兵力有限，避免無謂的消耗戰。'],
        kill: ['敵部隊已被擊破，但切勿深追。', '戰果確認。立刻整理隊形。'],
        capture: ['佔領後要立刻確保補給線。', '據點到手，注意敵軍反攻。'],
        lost: ['損失過大，必須重新檢討作戰計畫。', '部隊覆滅。補充兵源需要時間。'],
        turn: ['大本營已收到各戰區報告。', '戰線越長，後勤越吃緊。檢查補給狀況。'],
        event: '情勢出現變化，重新評估各方面兵力。'
      } },
    USA: { n: '羅斯福', t: '美國總統', ch: '羅', pic: '', you: '將軍',
      intro: ['將軍，太平洋的局勢瞬息萬變，菲律賓的守軍需要你的指揮。',
        '我們的工業潛力無人能比，但要把它變成前線的力量，需要時間和補給線。',
        '先從移動一支部隊開始吧。'],
      done: '我們唯一需要恐懼的，是恐懼本身。指揮權交給你了，將軍。',
      bark: {
        attack: ['火力優勢要用在刀口上。', '先打掉威脅最大的目標。'],
        kill: ['幹得好！裝備可以補回來，人命補不回來，繼續保持。', '漂亮，這會讓國內的人民振奮起來。'],
        capture: ['又一個據點。把補給跟上，別讓他們斷糧。', '旗子升起來了。接下來守住它。'],
        lost: ['這是沉痛的一天，但我們會重新站起來。', '損失必須補上。工廠會加班趕工。'],
        turn: ['我會在爐邊談話裡向國民報告最新戰況。', '新的一回合。先看戰報，再做決定。'],
        event: '世界局勢又變了，我們的計畫也要調整。'
      } },
    SOV: { n: '史達林', t: '最高統帥', ch: '史', pic: '', you: '同志',
      intro: ['同志，遠東方面軍是我們在東方的盾牌。',
        '海參崴與伯力必須牢牢守住，同時要盯緊關東軍的一舉一動。',
        '先證明你能指揮好一支部隊。'],
      done: '基本程序你已經掌握了。我要看到結果，同志。',
      bark: {
        attack: ['鋼鐵洪流，向前推進。', '火炮先行，步兵跟上。'],
        kill: ['敵人的師團被消滅了。繼續施壓。', '很好。這就是紅軍的力量。'],
        capture: ['這座城市現在屬於我們了。加強防守。', '前線向前推進了。補給線要跟上。'],
        lost: ['損失必須補上。招募新部隊，填補缺口。', '一支部隊覆滅了。我要知道原因。'],
        turn: ['我要看到每個戰區的完整報告。', '新的回合。檢查補給，再下命令。'],
        event: '形勢變了，計畫也必須跟著改。'
      } },
    UK: { n: '邱吉爾', t: '英國首相', ch: '邱', pic: '', you: '將軍',
      intro: ['將軍，大英帝國在遠東的據點——香港、仰光、曼德勒——都處在風口浪尖。',
        '我們兵力分散，必須靠皇家海軍與叢林防禦爭取時間。',
        '先從最基本的調動開始。'],
      done: '這不是結束，甚至不是結束的開始，但或許是開始的結束。去吧，將軍。',
      bark: {
        attack: ['堅持住，絕不放棄。', '先算好反擊傷害，別讓好部隊白白消耗。'],
        kill: ['漂亮的一擊，值得一杯茶。', '敵軍被擊退了。乾得好，將軍。'],
        capture: ['米字旗又升起來了。', '據點到手，立刻加強海岸防務。'],
        lost: ['我們會失去一些戰鬥，但不會輸掉這場戰爭。', '損失慘重。重整旗鼓，再戰一次。'],
        turn: ['戰況報告已送到唐寧街。', '新的一回合。先看清局勢，再出手。'],
        event: '局勢有變，我們得重新盤算。'
      } }
  };

  // 新手引導七步（與 headquarters.js 的 steps 對應）
  const STEPS = {
    move: '點選我軍後，藍色格是能移動的範圍，青色錨點可以登船渡海。把部隊移到任一藍格試試。',
    next: '很好。每支部隊每回合都能行動一次。按右側「⏭未動」，我會帶你到下一支還沒行動的部隊。',
    mode: '打仗打的是後勤。按右側「政區」切到地形，再按一次看補給：綠色充足、黃色缺補、紅色斷補。',
    industry: '前線消耗的裝備靠工業生產。打開下方「軍需」，看看庫存和產線。',
    recruit: '兵力不足時，可以在友方城市招募新部隊。打開下方「🏭 招募」，看看有哪些兵種。',
    theater: '部隊一多，逐一下令很累。打開「戰區」，把部隊編組，讓他們自動駐守、整補或推進。',
    turn: '準備好就按「⏭ 下一回合」。敵軍會行動，時間推進 25 天，之後我再向你報告戰況。'
  };

  // 首次觸發的說明（每局只出現一次）
  const FIRST = {
    preview: '紅色虛線格是敵軍。確認攻擊前，面板會顯示預期傷害和對方反擊，看清楚再按「確認攻擊」。',
    attack: '交火了！火炮沒有反擊，坦克擊殺後還能再打一格，善用兵種特性。',
    kill: '擊潰敵軍會讓將領獲得戰功經驗。將領升級後，技能會更強。',
    capture: '佔領城市會增加工業、人力和政治點數。但新城的城防只剩一半，小心反攻。',
    lost: '部隊覆滅時，將領通常要療養四回合；被包圍的將領甚至可能陣亡。別讓部隊陷入四面受敵。',
    research: '研發面板可以解鎖新裝備與國家精神。有些專屬科技到了史實年份會自動解鎖。',
    airsea: '海空面板集中管理艦隊與空軍：空襲、空降、轉場都在這裡。取消任務不會扣資源。',
    diplo: '外交需要政治點數：宣戰 25 PP、停戰 35 PP，被拒絕會退還 20 PP。',
    pool: '將領庫裡是待命的將領。把專精相符的將領派給部隊，攻防會更強，還能使用技能。',
    log: '戰報會記錄每一場戰鬥、戰功和評級。想重看教學，也可以在這裡重新啟動。',
    skill: '將領技能有冷卻時間，用在決定勝負的關鍵時刻最划算。',
    event: '史實事件會改變各方兵力與局勢。事件發生時，回合會提早結算。'
  };

  let queue = [], cur = null, timer = null, typing = null, lastBark = 0, lastState = null, lastIdx = -1;
  let barksOn = true;
  try { barksOn = localStorage.getItem('ea_story_barks') !== '0'; } catch (e) {}

  const $ = id => document.getElementById(id);
  const leader = () => LEADERS[state?.pf] || LEADERS.ROC;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const seen = () => (state.storySeen ??= []);

  function portrait(L, fid) {
    if (L.pic) return `<img src="${L.pic}" alt="">`;
    const flag = FACTIONS[fid]?.flag || '';
    return `<div class="sd-emblem"><div class="sd-flag">${flag}</div><b>${L.ch}</b></div>`;
  }

  function build() {
    if ($('story')) return;
    const el = document.createElement('div');
    el.id = 'story'; el.hidden = true;
    el.innerHTML = `<div class="sd-pic" id="sdPic"></div><div class="sd-main"><div class="sd-name"><b id="sdName"></b><span id="sdTitle"></span></div><div class="sd-text" id="sdText"></div></div>
      <div class="sd-btns"><button id="sdNext" title="繼續">▶</button><button id="sdSkip" title="略過這段對話">略過</button><button id="sdMute" title="開關戰場對話"></button></div>`;
    document.body.append(el);
    el.addEventListener('click', e => { if (e.target.closest('.sd-btns')) return; advance(); });
    $('sdNext').onclick = advance;
    $('sdSkip').onclick = () => { queue = []; close(); };
    $('sdMute').onclick = () => {
      barksOn = !barksOn; try { localStorage.setItem('ea_story_barks', barksOn ? '1' : '0'); } catch (e) {}
      syncMute(); if (!barksOn && cur?.bark) close();
    };
    syncMute();
  }
  function syncMute() { const b = $('sdMute'); if (b) { b.textContent = barksOn ? '💬' : '🔕'; b.title = barksOn ? '關閉戰場閒聊（教學仍會顯示）' : '開啟戰場閒聊'; } }

  function show(item) {
    build();
    cur = item;
    const L = leader();
    $('sdPic').innerHTML = portrait(L, state?.pf);
    $('sdName').textContent = L.n;
    $('sdTitle').textContent = L.t;
    const box = $('story');
    box.hidden = false;
    box.classList.toggle('bark', !!item.bark);
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    const text = item.text.replaceAll('{you}', L.you);
    const t = $('sdText');
    clearInterval(typing); clearTimeout(timer);
    let i = 0; t.textContent = '';
    typing = setInterval(() => { i += 2; t.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(typing); typing = null; } }, 24);
    $('sdNext').hidden = !queue.length && item.bark;
    const hold = item.bark ? 3200 + text.length * 70 : item.hold;
    if (hold) timer = setTimeout(advance, hold + text.length * 12);
  }
  function advance() {
    if (typing && cur) { clearInterval(typing); typing = null; $('sdText').textContent = cur.text.replaceAll('{you}', leader().you); return; }
    clearTimeout(timer);
    if (queue.length) show(queue.shift()); else close();
  }
  function close() { clearTimeout(timer); clearInterval(typing); typing = null; cur = null; const b = $('story'); if (b) b.hidden = true; }

  // lines: string 或 string[]；opts.bark=true 為不打斷的閒聊
  function say(lines, opts = {}) {
    if (!state || computing) return;
    lines = [].concat(lines).map(text => ({ text, bark: !!opts.bark, hold: opts.hold || 0, first: !!opts.first }));
    if (opts.bark && (cur && !cur.bark || queue.length)) return; // 教學說明時不插話
    if (opts.replace) queue = [...lines, ...queue.filter(q => q.first), ...(cur?.first ? [cur] : [])];
    else { if (cur?.bark) queue = []; queue.push(...lines); }
    if (!cur || opts.replace || cur.bark) { clearInterval(typing); typing = null; clearTimeout(timer); if (queue.length) show(queue.shift()); }
  }

  function first(key) {
    if (!state || seen().includes(key)) return false;
    seen().push(key); say(FIRST[key], { first: true }); return true;
  }
  function bark(kind, chance = 0.45) {
    if (!state || !barksOn || computing) return;
    const now = Date.now();
    if (now - lastBark < 14000 || Math.random() > chance) return;
    lastBark = now;
    const b = leader().bark[kind];
    if (b) say(Array.isArray(b) ? pick(b) : b, { bark: true });
  }

  // 由 guideStep 呼叫：教學步驟切換
  function step(i, prev, steps) {
    if (!state) return;
    // 回合結算時 Worker 會回傳新的 state 物件，改用局內標記辨識同一局
    state.storyGid ??= Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const newGame = state.storyGid !== lastState;
    lastState = state.storyGid;
    if (newGame) { lastIdx = -1; queue = []; close(); }
    const was = lastIdx; lastIdx = i;
    if (i < 0) {
      if (was >= steps.length - 1) say(['{you}，基本指揮你都學會了。之後遇到新狀況，我會在旁邊提醒你。', leader().done], { replace: true });
      else if (was >= 0) { queue = queue.filter(q => q.first); if (cur && !cur.first) advance(); }
      return;
    }
    if (i === was) return;
    const lines = [];
    if (i === 0 && !state.storyIntro) { state.storyIntro = 1; lines.push(...leader().intro); }
    lines.push(`（${i + 1}/${steps.length}）` + STEPS[steps[i][0]]);
    say(lines, { replace: true });
  }

  // 動作事件：由遊戲各處呼叫
  function event(ev, data) {
    if (!state || computing) return;
    switch (ev) {
      case 'preview': first('preview'); break;
      case 'attack': first('attack') || bark('attack', 0.3); break;
      case 'kill': first('kill') || bark('kill', 0.55); break;
      case 'capture': first('capture') || bark('capture', 0.8); break;
      case 'lost': first('lost') || bark('lost', 0.7); break;
      case 'skill': first('skill'); break;
      case 'turn': if (state.turn > 1 && (state.tutorial ?? -1) < 0) bark('turn', 0.4); break;
      case 'event': if (!first('event')) bark('event', 1); break;
      default: if (FIRST[ev]) first(ev);
    }
  }

  // 包裝既有面板與動作，不改動其內部邏輯
  function wrap(name, ev) {
    const fn = globalThis[name];
    if (typeof fn !== 'function') return;
    globalThis[name] = function (...a) { const r = fn.apply(this, a); try { event(typeof ev === 'function' ? ev(...a) : ev); } catch (e) {} return r; };
  }

  // ===== 背景音樂 =====
  const bgm = new Audio('public/assets/audio/bgm.mp3');
  bgm.loop = true; bgm.volume = 0.32; bgm.preload = 'auto';
  let bgmWanted = true;
  try { bgmWanted = localStorage.getItem('ea_bgm') !== '0'; } catch (e) {}
  function bgmSync() {
    const on = bgmWanted && !muted && !document.hidden;
    if (on && bgm.paused) bgm.play().catch(() => {});
    if (!on && !bgm.paused) bgm.pause();
    const b = $('btn-bgm'); if (b) { b.textContent = bgmWanted ? '🎵' : '🎵̸'; b.style.opacity = bgmWanted ? 1 : .45; b.title = bgmWanted ? '關閉背景音樂' : '開啟背景音樂'; }
  }

  function init() {
    build();
    wrap('openRecruitModal', () => { guideStep('recruit'); return 'recruit'; });
    wrap('openResearchModal', 'research');
    wrap('openAirSeaModal', 'airsea');
    wrap('openDiploModal', 'diplo');
    wrap('openPoolModal', 'pool');
    wrap('openLogModal', 'log');
    wrap('showAtkPreview', 'preview');
    wrap('useGeneralSkill', (u, g, isAI) => isAI ? '' : 'skill');
    wrap('summary', 'turn');
    const ok = $('ev-ok'); if (ok) ok.addEventListener('click', () => setTimeout(() => event('event'), 250));
    const th = $('theater'); if (th) th.addEventListener('click', () => guideStep('theater'));
    // BGM 按鈕放在頂欄喇叭旁
    const mute = $('btn-mute');
    if (mute && !$('btn-bgm')) {
      const b = document.createElement('button');
      b.id = 'btn-bgm'; b.className = 'btn'; b.style.padding = '4px 6px';
      b.onclick = () => { bgmWanted = !bgmWanted; try { localStorage.setItem('ea_bgm', bgmWanted ? '1' : '0'); } catch (e) {} bgmSync(); };
      mute.after(b);
      mute.addEventListener('click', () => setTimeout(bgmSync, 0));
    }
    // 瀏覽器需要使用者先互動才能播放聲音
    const kick = () => { bgmSync(); if (!bgm.paused) { removeEventListener('pointerdown', kick, true); removeEventListener('keydown', kick, true); } };
    addEventListener('pointerdown', kick, true);
    addEventListener('keydown', kick, true);
    document.addEventListener('visibilitychange', bgmSync);
    bgmSync();
  }
  init(); // 須在 menu.js 綁定按鈕之前完成包裝

  return { say, step, event, first, bark, LEADERS, bgm, close: () => { queue = []; close(); } };
})();
