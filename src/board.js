  async function initMap() {
    svg = atlas.select('#map-svg');
    const W = window.innerWidth, H = window.innerHeight;
    svg.attr('viewBox', `0 0 ${W} ${H}`);
    const defs = svg.append('defs');
    const og = defs.append('radialGradient').attr('id','seaGrad').attr('cx','55%').attr('cy','48%').attr('r','75%');
    og.append('stop').attr('offset','0%').attr('stop-color','#224e66');
    og.append('stop').attr('offset','100%').attr('stop-color','#0c1e2a');
    svg.append('rect').attr('width',W).attr('height',H).attr('fill','url(#seaGrad)').attr('id','sea-bg')
      .on('click', () => { selUnitId = null; selHexKey = null; renderDynamic(); updateActionBar(); });

    gZoom = svg.append('g').attr('id','zoom-root');
    ['layer-shelf','layer-land','layer-hexes','layer-zones','layer-borders','layer-rivers','rail','layer-coast','layer-cities','layer-units','layer-hl','layer-fx'].forEach(id => gZoom.append('g').attr('id',id));
    ['layer-shelf','layer-land','layer-zones','layer-borders','layer-rivers','rail','layer-coast','layer-hl','layer-cities','layer-units','layer-fx'].forEach(id => gZoom.select('#'+id).style('pointer-events','none'));

proj=projection()
zoomBeh=camera(svg,(v,k)=>{gZoom.attr('transform',v);currentK=k;document.getElementById('zoom-label').textContent=k.toFixed(1)+'×';if(!_lodRaf)_lodRaf=requestAnimationFrame(()=>{_lodRaf=0;applyLOD()})})
try{
theaterFeats=coast;pathGen=p=>'M'+p.map(proj).join('L')+'Z';
































      gZoom.select('#layer-shelf').selectAll('path').data(theaterFeats).join('path').attr('d',pathGen).attr('fill','none').attr('stroke','rgba(74,175,212,0.34)').attr('stroke-width',13).attr('stroke-linejoin','round');
      gZoom.select('#layer-land').selectAll('path').data(theaterFeats).join('path').attr('d',pathGen).attr('fill','#26362d').attr('stroke','none');
const lineGen=p=>'M'+p.join('L')
      gZoom.select('#layer-rivers').selectAll('path').data(RIVERS).join('path').attr('d',r=>lineGen(r.map(p=>proj(p)))).attr('fill','none').attr('stroke','#3a82a8').attr('stroke-width',2.2).attr('stroke-linecap','round').attr('opacity',0.78);
      gZoom.select('#layer-coast').selectAll('path').data(theaterFeats).join('path').attr('d',pathGen).attr('fill','none').attr('stroke','#d9be75').attr('stroke-width',1.25).attr('opacity',0.85);
      const regions = [
        {t:'華北平原',lon:116.2,lat:38.2,sz:24,land:1},{t:'華中地區',lon:113.5,lat:30.6,sz:26,land:1},
        {t:'華南地區',lon:111.8,lat:23.8,sz:24,land:1},{t:'東北・滿洲',lon:125.2,lat:45.0,sz:25,land:1},
        {t:'西北高原',lon:101.0,lat:36.8,sz:24,land:1},{t:'日本列島',lon:137.8,lat:36.8,sz:22,land:1},
        {t:'朝鮮半島',lon:127.4,lat:37.6,sz:18,land:1},{t:'黃海',lon:123.3,lat:35.8,sz:22,land:0},
        {t:'東海',lon:125.2,lat:28.5,sz:26,land:0},{t:'南海',lon:114.8,lat:17.2,sz:28,land:0},
        {t:'日本海',lon:134.8,lat:40.2,sz:24,land:0},{t:'台灣海峽',lon:119.5,lat:24.3,sz:14,land:0}
      ];
      gZoom.select('#layer-coast').selectAll('text.reg-lbl').data(regions).join('text')
        .attr('class','reg-lbl')
        .attr('x', d => proj([d.lon,d.lat])[0]).attr('y', d => proj([d.lon,d.lat])[1])
        .attr('text-anchor','middle').attr('font-size', d => d.sz).attr('font-weight', 900)
        .attr('letter-spacing', '0.18em')
        .attr('fill', d => d.land ? 'rgba(255,248,220,0.13)' : 'rgba(165,225,250,0.16)')
        .style('pointer-events','none').style('user-select','none')
        .text(d => d.t);
    } catch (e) {
      const ov = document.getElementById('map-err-overlay');
      const msg = document.getElementById('map-err-msg');
      if (msg) msg.textContent = `地圖載入失敗（${e?.message || '網路異常'}），請確認連線後點擊重試。`;
      if (ov) ov.classList.add('show');
      return;
    }
    document.getElementById('map-err-overlay')?.classList.remove('show');
    mapReady = true; fitInitialView();
  }

  function fitInitialView() {
    const W = window.innerWidth, H = window.innerHeight;
    const s = Math.min(W / VW, H / VH) * (W < 640 ? 1.55 : 1.05);
    svg.call(zoomBeh.transform, atlas.zoomIdentity.translate((W - VW*s)/2, (H - VH*s)/2 + 18).scale(s));
  }

  // Safe cross-browser SVG markup setter (handles iOS Safari/WKWebView innerHTML quirks)
  const _svgParser = typeof DOMParser !== 'undefined' ? new DOMParser() : null;
  function setSvgHtml(el, markup) {
    if (!el) return;
    const str = String(markup || '');
    try {
      el.innerHTML = str;
      if (!str || el.childNodes.length > 0) return;
    } catch (e) {}
    // Fallback via DOMParser with SVG namespace
    try {
      if (!_svgParser) return;
      while (el.firstChild) el.removeChild(el.firstChild);
      const doc = _svgParser.parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + str + '</svg>', 'image/svg+xml');
      const root = doc.documentElement;
      if (root && !root.querySelector('parsererror')) {
        while (root.firstChild) el.appendChild(document.importNode(root.firstChild, true));
      }
    } catch (e) { console.error('setSvgHtml fallback error:', e); }
  }

  function applyLOD() {lod();
    const sc = Math.max(0.52, Math.min(1.05, 1.0 / Math.pow(Math.max(0.5, currentK), 0.35)));
    gZoom.selectAll('.unit-node').attr('transform', d => {
      const h = d && state?.hexes?.[d.hk];
      const cx = (d && Number.isFinite(d.cx)) ? d.cx : (h ? h.cx : 0);
      const cy = (d && Number.isFinite(d.cy)) ? d.cy : (h ? h.cy : 0);
      return `translate(${cx},${cy}) scale(${sc})`;
    });
    gZoom.select('#layer-zones').style('opacity', currentK < 0.42 ? 0.35 : 0.92);
    gZoom.selectAll('.city-lbl').style('opacity', currentK < 0.42 ? 0 : 1);
  }

  let _lastOwnerSig = '';
  function drawCityZones() {
    const zg = atlas.select('#layer-zones');
    zg.selectAll('*').remove();
    const bigCities = Object.values(state.cities).filter(c => c.vp >= 4);
    bigCities.forEach(c => {
      const ch = state.hexes[c.hk];
      if (!ch) return;
      const fc = FACTIONS[ch.owner];
      if (!fc) return;
      const zoneKeys = [c.hk];
      HEX_DIRS.forEach(([dq, dr]) => {
        const nk = hkey(ch.q + dq, ch.r + dr), nh = state.hexes[nk];
        if (nh && nh.isLand && nh.owner === ch.owner) zoneKeys.push(nk);
      });
      const zSet = new Set(zoneKeys);
      zoneKeys.forEach(zk => {
        const zh = state.hexes[zk];
        zg.append('polygon').attr('points', hexPoly(zh.cx, zh.cy, HEX_R - 0.5))
          .attr('fill', fc.fill).attr('fill-opacity', 0.22).attr('stroke', 'none');
        for (let i = 0; i < 6; i++) {
          const [dq, dr] = HEX_DIRS[i];
          if (!zSet.has(hkey(zh.q + dq, zh.r + dr))) {
            const a1 = (Math.PI/180)*(60*i-30), a2 = (Math.PI/180)*(60*(i+1)-30);
            zg.append('line')
              .attr('x1', zh.cx + (HEX_R-0.6)*Math.cos(a1)).attr('y1', zh.cy + (HEX_R-0.6)*Math.sin(a1))
              .attr('x2', zh.cx + (HEX_R-0.6)*Math.cos(a2)).attr('y2', zh.cy + (HEX_R-0.6)*Math.sin(a2))
              .attr('stroke', c.vp >= 7 ? '#ffd966' : fc.border)
              .attr('stroke-width', c.vp >= 7 ? 2.1 : 1.35)
              .attr('stroke-dasharray', c.vp >= 7 ? '4,2' : '3,2')
              .attr('opacity', 0.72);
          }
        }
      });
    });
  }

  let _hexBuiltForTurn = false, _lastTerrSig = '', _lastCitySig = '';
  const _unitHtmlCache = new Map();

  function resetRenderCaches() {
    _hexBuiltForTurn = false;
    _lastTerrSig = '';
    _lastCitySig = '';
    _lastOwnerSig = '';
    _unitHtmlCache.clear();
  }

  function renderHighlights() {
    if (!state || !mapReady) return;
    const uSel = selUnitId ? state.units.find(x => x.id === selUnitId) : null;
    const mvMap = (uSel && uSel.faction === state.pf) ? getMoveHexes(uSel) : {};
    const atkSet = new Set((uSel && uSel.faction === state.pf) ? getAttackHexes(uSel) : []);
    const healSet = new Set((uSel && uSel.faction === state.pf) ? getHealHexes(uSel) : []);
    const hlArr = [];
    if(flight)for(const k of flight.keys)hlArr.push({k,t:flight.type==='skill'?'skill':flight.type==='strike'?'atk':'move'})
    if(!flight)Object.entries(mvMap).forEach(([k, s]) => hlArr.push({ k, t: s < 0 ? 'embark' : 'move' }));
    if(!flight)atkSet.forEach(k => hlArr.push({ k, t: 'atk' }));
    if(!flight)healSet.forEach(k => hlArr.push({ k, t: 'heal' }));
    if (selHexKey && state.hexes[selHexKey]) hlArr.push({ k: selHexKey, t: 'sel' });
    gZoom.select('#layer-hl').selectAll('polygon').data(hlArr, d => d.k + d.t).join('polygon')
      .attr('points', d => hexPoly(state.hexes[d.k].cx, state.hexes[d.k].cy, HEX_R - 1.5))
      .attr('fill', d => d.t === 'atk' ? 'rgba(235,60,55,0.24)' : (d.t === 'heal' ? 'rgba(55,220,120,0.42)' : (d.t === 'embark' ? 'rgba(35,195,215,0.44)' : (d.t === 'move' ? 'rgba(18,155,255,0.70)' : 'none'))))
      .attr('stroke', d => d.t === 'atk' ? '#ff8278' : (d.t === 'heal' ? '#7effb2' : (d.t === 'embark' ? '#7cf5ff' : (d.t === 'move' ? '#87c7ff' : '#f2d586'))))
      .attr('stroke-width', d => d.t === 'sel' ? 2.6 : 1.8)
.attr('stroke-dasharray',d=>d.t==='atk'?'4 2':'none').attr('class',d=>'hint-'+d.t)
      .style('pointer-events', 'none');
gZoom.select('#layer-hl').selectAll('text').data(hlArr.filter(d=>d.t!=='sel')).join('text').attr('x',d=>state.hexes[d.k].cx).attr('y',d=>state.hexes[d.k].cy+(d.t==='move'?5:-8)).attr('fill','white').attr('text-anchor','middle').attr('font-weight',900).text(d=>({skill:'✦',atk:'⚔',move:'•',embark:'⚓',heal:'+'}[d.t]))
  }

  let pendingAtk = null;
  function hideAtkPreview() { pendingAtk = null; document.getElementById('atk-preview')?.classList.remove('show'); }
  function showAtkPreview(u, tk) {
    const pv = calcPreview(u, tk);
    const tName = pv.eu ? pv.eu.name : (pv.city ? pv.city.n + ' 城防' : '目標');
    pendingAtk = { uid: u.id, tk };
    document.getElementById('ap-target').textContent = `攻擊：${tName}`;
    document.getElementById('ap-dmg').textContent = `預期傷害：${pv.dmg}${pv.city ? `（城防 -${pv.siegeDmg}）` : ''}`;
    document.getElementById('ap-cnt').textContent = pv.counter > 0 ? `承受反擊：-${pv.counter}` : '無反擊';
    document.getElementById('ap-kill').style.display = (pv.eu && pv.dmg >= pv.eu.hp) ? 'inline' : 'none';
    document.getElementById('atk-preview').classList.add('show');
  }
  function handleHexTap(k) {if(flight)return landAt(k);
    const uSel = selUnitId ? state.units.find(x => x.id === selUnitId) : null;
    if (uSel && uSel.faction === state.pf) {
      const mvMap = getMoveHexes(uSel);
      const atkSet = new Set(getAttackHexes(uSel));
      const healSet = new Set(getHealHexes(uSel));
      if (healSet.has(k)) { hideAtkPreview(); doHealUnit(uSel, k); return; }
      if (atkSet.has(k)) {
        if (pendingAtk && pendingAtk.uid === uSel.id && pendingAtk.tk === k) {
          hideAtkPreview(); doAttackHex(uSel, k, true); return;
        }
        showAtkPreview(uSel, k); return;
      }
      if (mvMap[k] !== undefined) { hideAtkPreview(); doMoveUnit(uSel, k, true); return; }
    }
    hideAtkPreview();
    const clickedU = unitAt(k);
if(!clickedU&&uSel?.faction===state.pf&&!state.hexes[k]?.cityId)return toast(!uSel.move?'移動力已用盡':'超出可達範圍，請選藍格或紅格')
    selUnitId = clickedU ? clickedU.id : null;
    selHexKey = k;
    renderHighlights(); // Instant <2ms highlight update!
    updateActionBar();
  }

  function renderDynamic() {if(computing)return;
    if (!state || !mapReady) return;
    const hexEntries = Object.entries(state.hexes);
    // 1. Build hex geometry + rich WC4-style shaded mountains/forests ONCE!
    try {
      if (!_hexBuiltForTurn) {
        _hexBuiltForTurn = true;
        const hexArr = hexEntries.map(([k, h]) => ({ ...h, k }));
        const hg = gZoom.select('#layer-hexes');
        hg.selectAll(':scope > polygon').data(hexArr, d => d.k).join('polygon')
          .attr('points', d => hexPoly(d.cx, d.cy, HEX_R))
          .attr('fill', d => d.isLand ? (FACTIONS[d.owner]?.fill || 'rgba(40,60,50,0.4)') : 'rgba(20,55,75,0.06)')
          .attr('stroke', d => d.isLand ? 'rgba(255,255,255,0.12)' : 'rgba(130,200,230,0.08)')
          .attr('stroke-width', 0.6)
          .style('cursor', 'pointer')
          .on('click', (ev, d) => { ev.stopPropagation(); handleHexTap(d.k); });

        const tArr = hexArr.filter(h => h.isLand && !h.cityId && (h.terrain === 'mountain' || h.terrain === 'forest'));
        hg.selectAll('g.terr-ico').data(tArr, d => d.k).join('g')
          .attr('class', 'terr-ico').attr('transform', d => `translate(${d.cx},${d.cy})`)
          .style('pointer-events', 'none')
          .each(function(d) {
            setSvgHtml(this, d.terrain === 'mountain'
              ? '<polygon points="-10,6 -3,-6 3,6" fill="#2c3a32" opacity="0.65"/><polygon points="-4,6 4,-8 11,6" fill="#46584b" opacity="0.72"/><polygon points="2,-4 4,-8 7,-2 4,-3" fill="rgba(235,240,235,0.45)"/>'
              : '<circle cx="-5" cy="1" r="4.2" fill="#183322" opacity="0.65"/><circle cx="3" cy="-2" r="4.6" fill="#20442d" opacity="0.68"/><circle cx="6" cy="3" r="3.8" fill="#1a3925" opacity="0.65"/>');
          });
      }
    } catch (e) { console.error('render hexes error:', e); }

    // 2. Update territory fills, glowing borders, and zone borders ONLY when ownership actually changed!
    try {
      let tSig = String(mode); for (let i = 0; i < hexEntries.length; i++) { const h = hexEntries[i][1]; if (h.isLand && h.owner) tSig += h.owner; }
      if (tSig !== _lastTerrSig) {
        gZoom.select('#layer-hexes').selectAll(':scope > polygon')
          .attr('fill', d => { const h = state.hexes[d.k]; if(h?.isLand&&mode===1)return ({mountain:'#826849',forest:'#28594c',plain:'#97905f'}[h.terrain]||'#737459');if(mode===2&&h?.isLand)return h.owner!==state.pf?'#39474b':['#b64e37','#b99a41','#288574'][Logistics.level(state,{branch:'land',hk:d.k,faction:h.owner})];return h?.isLand ? (FACTIONS[h.owner]?.fill || 'rgba(40,60,50,0.4)') : 'rgba(20,55,75,0.06)'; });
        const bLines = [];
        const edgeIdx = [[0,5],[5,4],[4,3],[3,2],[2,1],[1,0]];
        Object.values(state.hexes).forEach(h => {
          if (!h.isLand) return;
          HEX_DIRS.forEach(([dq, dr], i) => {
            const nh = state.hexes[hkey(h.q + dq, h.r + dr)];
            if (nh && nh.isLand && nh.owner !== h.owner) {
              const pts = []; for (let p = 0; p < 6; p++) { const a = (Math.PI/180)*(60*p-30); pts.push([h.cx+HEX_R*Math.cos(a), h.cy+HEX_R*Math.sin(a)]); }
              const [i1, i2] = edgeIdx[i];
              bLines.push({ x1:pts[i1][0], y1:pts[i1][1], x2:pts[i2][0], y2:pts[i2][1], col:FACTIONS[h.owner]?.border||'#fff' });
            }
          });
        });
        gZoom.select('#layer-borders').selectAll('line').data(bLines).join('line')
          .attr('x1', d => d.x1).attr('y1', d => d.y1).attr('x2', d => d.x2).attr('y2', d => d.y2)
          .attr('stroke', d => d.col).attr('stroke-width', 2.2).attr('stroke-linecap', 'round').style('pointer-events', 'none');
        _lastTerrSig = tSig;
        try { drawCityZones(); } catch (ze) { console.error('drawCityZones error:', ze); }
      }
    } catch (e) { console.error('render borders error:', e); }

    // 3. Update cities (isolated + cross-browser safe SVG + never stays blank!)
    try {
      const cLayer = gZoom.select('#layer-cities');
      const cArr = Object.values(state.cities)
        .filter(c => c && state.hexes[c.hk])
        .map(c => ({ ...c, cx:state.hexes[c.hk].cx, cy:state.hexes[c.hk].cy, owner:state.hexes[c.hk].owner }));
      const cSig = cArr.map(c => `${c.owner}${Math.round(c.def)}`).join('|');
      const cEmpty = cLayer.node() && cLayer.node().childNodes.length === 0;
      if (cSig !== _lastCitySig || cEmpty) {
        const cg = cLayer.selectAll('g.c-node').data(cArr, d => d.id).join('g').attr('class', 'c-node')
          .attr('transform', d => `translate(${d.cx},${d.cy})`).style('pointer-events', 'none');
        cg.each(function(d) {this.classList.toggle("major",d.vp>=5);
          const f = FACTIONS[d.owner] || FACTIONS.ROC;
          const pct = Math.max(0, Math.min(1, d.maxDef ? (d.def / d.maxDef) : 1));
          setSvgHtml(this, `<g class="flat">${cityBuildingSVG(d.vp, d.port, d.air)}</g>
            <rect x="-12" y="4" width="24" height="3" fill="#111" rx="1"/>
            <rect x="-11.5" y="4.5" width="${(23*pct).toFixed(1)}" height="2" fill="${f.border}" rx="0.5"/>
            <text class="city-lbl" y="16" font-size="9.5" font-weight="800" fill="#fff5d8" stroke="#0b100d" stroke-width="2.2" paint-order="stroke" text-anchor="middle">${d.n}<tspan class="detail">${d.port?" ⚓":""}${d.air?" ✈":""}</tspan></text>`);
        });
        _lastCitySig = cSig;
      }
    } catch (e) { console.error('render cities error:', e); toast('城市圖層錯誤：' + (e.message || e)); }

    // 4. Units: isolated + cross-browser safe SVG + diff per-unit visual signature!
    try {
      const uArr = state.units
        .filter(u => u && state.hexes[u.hk])
        .map(u => ({ ...u, cx:state.hexes[u.hk].cx, cy:state.hexes[u.hk].cy }));
      const uJoin = gZoom.select('#layer-units').selectAll('g.unit-node').data(uArr, d => d.id).join('g')
        .attr('class', 'unit-node').style('pointer-events', 'none');
      const liveIds = new Set(uArr.map(d => d.id));
      for (const k of _unitHtmlCache.keys()) if (!liveIds.has(k)) _unitHtmlCache.delete(k);
      uJoin.each(function(d) {
        try {
          this.dataset.uid=d.id;const g = d.gid ? state.gens[d.gid] : null;
          const pct = Math.max(0, Math.min(1, d.maxHp ? (d.hp / d.maxHp) : 1));
          const visKey = `${d.faction}|${d.embarked?1:0}|${d.stunned?1:0}|${Math.round(pct*20)}|${d.gid||''}`;
          if (_unitHtmlCache.get(d.id) !== visKey || this.childNodes.length === 0) {
            const f = FACTIONS[d.faction] || FACTIONS.ROC;
            const isSp = d.sp === 1;
            const spBadge = isSp ? `<polygon points="0,-16 4,-14 14,-14 14,-4 0,-2 -14,-4 -14,-14 -4,-14" fill="rgba(201,163,74,0.18)" stroke="#f2d586" stroke-width="0.9"/><circle cx="12" cy="-11" r="5" fill="#c9a34a" stroke="#111" stroke-width="0.7"/><text x="12" y="-8.5" font-size="6.8" fill="#fff" text-anchor="middle" font-weight="900">★</text>` : '';
            const medBadge = d.lt==='med' ? `<circle cx="11" cy="-11" r="5.5" fill="#fff" stroke="#d92b2b" stroke-width="1.2"/><text x="11" y="-8.2" font-size="8" fill="#d92b2b" text-anchor="middle" font-weight="900">✚</text>` : '';
            const genBadge = g ? (() => { const bw = Math.max(30, g.n.length * 6.4 + 14); const bx = -bw / 2; return `<g transform="translate(0,-18)"><rect x="${bx}" y="-6.5" width="${bw}" height="10.5" rx="4.2" fill="rgba(14,19,16,0.94)" stroke="#f2d586" stroke-width="0.95"/><circle cx="${bx + 5.5}" cy="-1.25" r="3.2" fill="${g.bg}" stroke="#f2d586" stroke-width="0.55"/><text x="${bx + 10.5 + (bw - 12.5)/2}" y="1.1" font-size="5.7" fill="#fff5d0" text-anchor="middle" font-weight="800">${g.n}</text></g>`; })() : '';
            setSvgHtml(this, `${spBadge}<g class="flat" transform="scale(${isSp?1.15:1.0})">${unitSpriteSVG(d)}</g>${medBadge}
              <g transform="translate(-11,5) scale(0.75)">${f.roundel}</g>
              <rect x="-9" y="10" width="18" height="2.8" fill="#111"/><rect x="-8.5" y="10.4" width="${(17*pct).toFixed(1)}" height="2" fill="${pct>0.5?'#7ee387':(pct>0.25?'#f2d586':'#ff665c')}"/>
              ${d.stunned?`<circle cx="-12" cy="-11" r="5.5" fill="#2176ae" stroke="#d8f3ff" stroke-width="1"/><text x="-12" y="-8" font-size="7.5" fill="#fff" text-anchor="middle">❄</text>`:''}${!isUnitSupplied(d)?`<circle cx="12" cy="6" r="4.6" fill="#a8241d" stroke="#ffcf6e" stroke-width="0.9"/><text x="12" y="8.2" font-size="6.2" fill="#fff" text-anchor="middle" font-weight="900">!</text>`:''}${genBadge}`);
            _unitHtmlCache.set(d.id, visKey);
          }
        } catch (ue) { console.error('unit render error:', d?.id, ue); }
      });
    } catch (e) { console.error('render units error:', e); toast('部隊圖層錯誤：' + (e.message || e)); }

    try { renderHighlights(); } catch (e) { console.error('renderHighlights error:', e); }
    try { refreshTable();applyLOD(); } catch (e) { console.error('applyLOD error:', e); }
  }
