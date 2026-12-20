  const CKS_PHOTO = 'public/assets/34f4f421807720.jpeg';
  function genPortraitSVG(g, mode='full') {
    const FACTION_PORTRAITS = {"ROC":["public/assets/d72867157af42a.jpeg","public/assets/5d8ece889bdcc7.jpeg","public/assets/537ae5a72f972c.jpeg","public/assets/80dcdbc328f626.jpeg","public/assets/74d423974eff47.jpeg","public/assets/00a4f5a5941fea.jpeg","public/assets/d7809befb49580.jpeg","public/assets/ebbae9b7c38bd6.jpeg","public/assets/3867611fde4260.jpeg","public/assets/d94e25bdd9d0de.jpeg","public/assets/c7ab97446f1b94.jpeg","public/assets/3221b6d620abc9.jpeg","public/assets/cc14e36d0f77b6.jpeg","public/assets/cbc194040d350e.jpeg","public/assets/9164af739ab4ed.jpeg","public/assets/079ec0154f5384.jpeg"],"PRC":["public/assets/e2073a57dc36ca.jpeg","public/assets/bc25e7282dea7e.jpeg","public/assets/f5c9a48ff5fa13.jpeg","public/assets/ac9acd5d28bb5d.jpeg","public/assets/30608d8e320f1a.jpeg","public/assets/5e6ef538d5d26b.jpeg","public/assets/16597124888298.jpeg","public/assets/76a70024c2ffe9.jpeg","public/assets/b8f5952588e561.jpeg","public/assets/32f05f05328b16.jpeg","public/assets/512a10559ab085.jpeg","public/assets/ecd6079e6ce3c4.jpeg","public/assets/aa77b07f041a69.jpeg","public/assets/177e3b233860a9.jpeg","public/assets/d2085ae815d4ad.jpeg","public/assets/f62e1ea05db406.jpeg"],"JPN":["public/assets/1b4ee9acf7c080.jpeg","public/assets/fd9f0a78cef9b0.jpeg","public/assets/9a24bdbf7d9bae.jpeg","public/assets/a0bbe52e4698f6.jpeg","public/assets/6369622d1671bc.jpeg","public/assets/41e1522da92445.jpeg","public/assets/c957006f64c75f.jpeg","public/assets/aa4f563cb59b53.jpeg","public/assets/6ca9e05902448f.jpeg","public/assets/6c78f92b21f74e.jpeg","public/assets/5d162bd842a143.jpeg","public/assets/f1f2721397c04b.jpeg","public/assets/54c55a2fb44d52.jpeg","public/assets/bae3182cce1856.jpeg","public/assets/981445f4aaed41.jpeg","public/assets/2b21d428022b76.jpeg"],"USA":["public/assets/077f7b56deb314.jpeg","public/assets/c1151d3a776568.jpeg","public/assets/e74a25f4d852d6.jpeg","public/assets/d49d3859a09b20.jpeg","public/assets/59907f0a9ced65.jpeg","public/assets/52e0d3c6a9e6e7.jpeg","public/assets/05712738cd4f5b.jpeg","public/assets/9fa7892ba68156.jpeg","public/assets/fda872d3f00f8f.jpeg","public/assets/a4b9e018acff0c.jpeg","public/assets/3fd2164b52e66d.jpeg","public/assets/898fb6d187e246.jpeg","public/assets/1adaa06e890355.jpeg","public/assets/b412f3e0967680.jpeg","public/assets/fa20bfe1624567.jpeg","public/assets/a0d0eb485c68f2.jpeg"],"SOV":["public/assets/87632fb03ac99c.jpeg","public/assets/86f8233b458194.jpeg","public/assets/0d283850768685.jpeg","public/assets/d045d41c956e77.jpeg","public/assets/3614bd77f03b9e.jpeg","public/assets/7759eecd8b648c.jpeg","public/assets/db0f6d60c084e7.jpeg","public/assets/f4ca1eadfef87b.jpeg","public/assets/0948c6734311b8.jpeg","public/assets/44da41f3524522.jpeg","public/assets/68b52a2b5e328a.jpeg","public/assets/3c7b9bdb09adc9.jpeg","public/assets/78bc30763ed717.jpeg","public/assets/3fd421f9531e2f.jpeg","public/assets/90256886b18096.jpeg","public/assets/8029d8626375d2.jpeg"],"UK":["public/assets/85d1d2a47f4c24.jpeg","public/assets/05bbffd8c72d48.jpeg","public/assets/ead70a2dcc8123.jpeg","public/assets/3fe363db975922.jpeg","public/assets/35688994831e03.jpeg","public/assets/3f2956414714fc.jpeg","public/assets/32eed2900b8b77.jpeg","public/assets/c7c50805b787bf.jpeg","public/assets/2284a1345b3e3c.jpeg","public/assets/d6fc0fe1ea91de.jpeg","public/assets/2b9521c691c27b.jpeg","public/assets/00914794af5096.jpeg","public/assets/3c4cc75b148b83.jpeg","public/assets/9ee30701c21b5a.jpeg","public/assets/644fed2192c6fe.jpeg","public/assets/9876db168c9bb6.jpeg"]};
    const _poolIdx = (() => {
      const m = String(g.id || '').match(/_([dp])(\d+)$/);
      if (m) return (m[1] === 'd' ? 0 : 8) + parseInt(m[2], 10);
      let h = 0; for (let i = 0; i < (g.n||'').length; i++) h = (h * 31 + g.n.charCodeAt(i)) >>> 0; return h;
    })();
    const _fArr = FACTION_PORTRAITS[g.f] || FACTION_PORTRAITS.ROC;
    const _painted = _fArr ? _fArr[_poolIdx % _fArr.length] : null;
    const GEN_PHOTO_CUSTOM = { '毛澤東': 'public/assets/b620d436161820.jpeg', '山本五十六': 'public/assets/f74b170732a345.jpeg' };
    const _photoSrc = GEN_PHOTO_CUSTOM[g.n] || (typeof GEN_PHOTO_URLS !== 'undefined' && GEN_PHOTO_URLS[g.n]) || (g.n === '蔣中正' ? CKS_PHOTO : _painted);
    if (_photoSrc) {
      const pct = Math.round(getRankMult(g.r) * 100);
      return `<svg viewBox="0 0 60 72" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><image href="${_photoSrc}" x="0" y="0" width="60" height="72" preserveAspectRatio="xMidYMid slice"/>${mode==='full'?`<rect x="0" y="60.5" width="60" height="11.5" fill="rgba(10,14,12,0.88)"/><text x="30" y="69" font-size="8.2" font-weight="900" fill="#f2d586" text-anchor="middle">${pct}%</text>`:''}</svg>`;
    }
    const fc = FACTIONS[g.f];
    const pct = Math.round(getRankMult(g.r) * 100);
    const gid = 'sb_' + g.id;
    const skin = (g.f==='USA'||g.f==='SOV'||g.f==='UK') ? ['#efd0b4','#e3bb99','#d4a782'][g.face] : ['#e7c6a4','#dab48f','#cc9f79'][g.face];
    const shade = (g.f==='USA'||g.f==='SOV'||g.f==='UK') ? '#c99c79' : '#b88c68';
    const jaw = g.face===0?'M19,24 L41,24 L40,38 Q30,46 20,38 Z':(g.face===1?'M18,24 L42,24 L41,39 Q30,45 19,39 Z':'M20,24 L40,24 L38,40 Q30,47 22,40 Z');
    const brows = g.brow===2
      ? `<path d="M21,26.2 L28.2,27.8 M39,26.2 L31.8,27.8" stroke="${g.hc}" stroke-width="2" stroke-linecap="round"/>`
      : (g.brow===1 ? `<path d="M21,27.2 Q24.5,25.2 28,27.2 M32,27.2 Q35.5,25.2 39,27.2" stroke="${g.hc}" stroke-width="1.6" fill="none"/>`
      : `<path d="M21.5,27.6 L27.5,27.2 M32.5,27.2 L38.5,27.6" stroke="${g.hc}" stroke-width="1.3"/>`);
    const mus = g.mus===2
      ? `<path d="M21.5,36.2 Q26,33 30,35.6 Q34,33 38.5,36.2 Q34,39.2 30,37.8 Q26,39.2 21.5,36.2 Z" fill="${g.hc}"/>`
      : (g.mus===1 ? `<path d="M25,36.8 Q30,34.5 35,36.8 L34,38.4 Q30,37 26,38.4 Z" fill="${g.hc}"/>` : '');
    const insignia = (g.f==='PRC'||g.f==='SOV')
      ? `<polygon points="30,12 31.2,15.3 34.7,15.3 31.8,17.2 32.8,20.5 30,18.5 27.2,20.5 28.2,17.2 25.3,15.3 28.8,15.3" fill="#ff3b30"/>`
      : (g.f==='ROC' ? `<circle cx="30" cy="14" r="3.6" fill="#002b7f"/><circle cx="30" cy="14" r="1.7" fill="#fff"/>`
      : (g.f==='JPN' ? `<polygon points="30,12.5 31.1,15.2 34,15.2 31.6,16.9 32.5,19.6 30,17.8 27.5,19.6 28.4,16.9 26,15.2 28.9,15.2" fill="#f2cb49"/>`
      : `<circle cx="30" cy="13.8" r="3.1" fill="${fc.trim}" stroke="#1a1d19" stroke-width="0.6"/>`));
    return `<svg viewBox="0 0 60 72" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${gid}" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="#ffd15c"/>
          <stop offset="48%" stop-color="#c97422"/>
          <stop offset="100%" stop-color="#3d1e0c"/>
        </radialGradient>
      </defs>
      <rect width="60" height="72" fill="url(#${gid})"/>
      <path d="M30,30 L0,0 L16,0 Z M30,30 L44,0 L60,0 Z M30,30 L60,18 L60,36 Z M30,30 L0,18 L0,36 Z" fill="rgba(255,240,170,0.12)"/>
      <path d="M2,72 Q9,47 30,47 Q51,47 58,72 Z" fill="${fc.uniform}" stroke="#111" stroke-width="1.2"/>
      <path d="M20,48 L30,68 L40,48 Z" fill="#ece6d6" stroke="#222" stroke-width="0.5"/>
      <path d="M27.5,49 L30,66 L32.5,49 Z" fill="#1e221e"/>
      <polygon points="15,49 23,49 26,60 19,60" fill="${fc.trim}" opacity="0.9"/>
      <polygon points="45,49 37,49 34,60 41,60" fill="${fc.trim}" opacity="0.9"/>
      <rect x="6" y="51" width="13" height="5" rx="1" fill="${fc.trim}" stroke="#111" stroke-width="0.6"/>
      <rect x="41" y="51" width="13" height="5" rx="1" fill="${fc.trim}" stroke="#111" stroke-width="0.6"/>
      <rect x="10" y="58" width="10" height="2.6" rx="0.6" fill="#c93632"/>
      <rect x="10" y="61" width="10" height="2.6" rx="0.6" fill="#2d6fa8"/>
      <rect x="24" y="40" width="12" height="10" fill="${shade}"/>
      <circle cx="17.5" cy="31.5" r="2.8" fill="${shade}"/><circle cx="42.5" cy="31.5" r="2.8" fill="${shade}"/>
      <path d="${jaw}" fill="${skin}" stroke="${shade}" stroke-width="0.7"/>
      <path d="M21,39 Q30,45 39,39 Q35,44 30,44 Q25,44 21,39 Z" fill="${shade}" opacity="0.45"/>
      <path d="M18,24 Q20,16 30,16 Q40,16 42,24 Q37,20 30,20 Q23,20 18,24 Z" fill="${g.hc}"/>
      <path d="M11,21.5 L49,21.5 L44.5,8.5 Q30,4.5 15.5,8.5 Z" fill="${fc.cap}" stroke="#121411" stroke-width="1"/>
      <path d="M12,21 Q30,24.5 48,21 L45,23.8 Q30,27 15,23.8 Z" fill="#171a16"/>
      <rect x="14" y="18.2" width="32" height="1.8" fill="${fc.trim}"/>
      ${insignia}${brows}
      <ellipse cx="24.8" cy="30.6" rx="1.9" ry="1.4" fill="#fff"/>
      <ellipse cx="35.2" cy="30.6" rx="1.9" ry="1.4" fill="#fff"/>
      <circle cx="24.8" cy="30.6" r="1.2" fill="#1a1612"/>
      <circle cx="35.2" cy="30.6" r="1.2" fill="#1a1612"/>
      <path d="M30,28.5 L28.4,35.2 Q30,36 31.6,35.2" fill="none" stroke="#8f6647" stroke-width="1"/>
      ${g.gl?`<rect x="20.4" y="27.6" width="8.3" height="5.5" rx="1" fill="rgba(255,255,255,0.1)" stroke="#222" stroke-width="1.2"/><rect x="31.3" y="27.6" width="8.3" height="5.5" rx="1" fill="rgba(255,255,255,0.1)" stroke="#222" stroke-width="1.2"/><line x1="28.7" y1="30" x2="31.3" y2="30" stroke="#222" stroke-width="1.2"/>`:''}
      ${mus}<path d="M26.5,39.4 Q30,40.4 33.5,39.4" fill="none" stroke="#7d4f38" stroke-width="1.2"/>
      ${mode==='full'?`<rect x="0" y="60.5" width="60" height="11.5" fill="rgba(10,14,12,0.88)"/><text x="30" y="69" font-size="8.2" font-weight="900" fill="#f2d586" text-anchor="middle">${pct}%</text>`:''}
    </svg>`;
  }

  // Realistic distinct SVG sprites (standard vs special vs embarked transport ship!)
  const _spriteCache = new Map();
  function unitSpriteSVG(u) {
    const _ck = `${u.tid||''}|${u.vis||''}|${u.faction}|${u.embarked?1:0}`;
    if (_spriteCache.has(_ck)) return _spriteCache.get(_ck);
    const _res = _unitSpriteSVGRaw(u);
    _spriteCache.set(_ck, _res);
    return _res;
  }
  function _unitSpriteSVGRaw(u) {
    if(!u.embarked&&(u.lt==='tank'||u.lt==='art'||u.vis==='dd')){
 const id=u.lt==='tank'?'tank':u.lt==='art'?'gun':'escort'
 return '<ellipse cx="0" cy="6" rx="14" ry="4" fill="#0007"/><image x="-17" y="-15" width="34" height="26" href="public/assets/'+id+'.png"/>'
}
const f = FACTIONS[u.faction];
    if (u.embarked) {
      return `<ellipse cx="0" cy="6" rx="15" ry="4" fill="rgba(0,0,0,0.45)"/><path d="M-14,2 L12,2 L16,-2.5 L-11,-2.5 Z" fill="#5d6b75" stroke="#111" stroke-width="0.9"/><rect x="-7" y="-7" width="12" height="4.5" fill="${f.color}" stroke="#111" stroke-width="0.7"/><line x1="2" y1="-7" x2="2" y2="-13" stroke="#eee" stroke-width="1"/><rect x="2" y="-13" width="6.5" height="4" fill="${f.border}" stroke="#111" stroke-width="0.5"/>`;
    }
    const tid = u.tid || '';
    const vis = u.vis || 'inf';
    if (tid.includes('m4') || tid.includes('m5')) {
      return `<ellipse cx="0" cy="6" rx="15" ry="4" fill="rgba(0,0,0,0.48)"/><rect x="-13" y="0.5" width="26" height="6" rx="2.8" fill="#2a2f29" stroke="#111" stroke-width="0.9"/><path d="M-11,0.5 L-8,-6 L9,-6 L12,0.5 Z" fill="#5f7348" stroke="#f2d586" stroke-width="0.8"/><path d="M-5.5,-6 Q-1,-13 5.5,-6 Z" fill="#6f8754" stroke="#111" stroke-width="0.8"/><line x1="4.5" y1="-8.5" x2="17" y2="-9" stroke="#1b1f1b" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-3" r="1.8" fill="#fff"/>`;
    }
    if (tid.includes('t34')) {
      return `<ellipse cx="0" cy="6" rx="15" ry="4" fill="rgba(0,0,0,0.48)"/><rect x="-13" y="0.5" width="26" height="6" rx="3" fill="#252925" stroke="#111" stroke-width="0.9"/><path d="M-12,0.5 L-6,-5.5 L9,-5.5 L12.5,0.5 Z" fill="#4f6642" stroke="#f2d586" stroke-width="0.8"/><path d="M-5,-5.5 L-3,-11.2 L6,-11.2 L8,-5.5 Z" fill="#5e784f" stroke="#111" stroke-width="0.8"/><line x1="7" y1="-8.6" x2="19.5" y2="-9.6" stroke="#181b18" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    if (tid.includes('is2')) {
      return `<ellipse cx="0" cy="6.5" rx="17" ry="4.5" fill="rgba(0,0,0,0.5)"/><rect x="-15" y="0.5" width="30" height="6.8" rx="3.2" fill="#1e221e" stroke="#111" stroke-width="0.9"/><path d="M-13,0.5 L-8,-6 L10,-6 L14,0.5 Z" fill="#4d5c3f" stroke="#f2d586" stroke-width="0.9"/><path d="M-6,-6 L-4,-12 L6,-12 L8.5,-6 Z" fill="#5c6e4b" stroke="#111" stroke-width="0.9"/><line x1="7.5" y1="-9.2" x2="22" y2="-10.2" stroke="#151815" stroke-width="3.1" stroke-linecap="round"/><rect x="19" y="-11.5" width="3.5" height="2.8" fill="#151815"/>`;
    }
    if (tid.includes('chiha')) {
      return `<ellipse cx="0" cy="6" rx="14" ry="3.8" fill="rgba(0,0,0,0.45)"/><rect x="-12" y="0.5" width="24" height="5.8" rx="2.5" fill="#2b2620" stroke="#111" stroke-width="0.9"/><path d="M-10,0.5 L-7,-5 L8,-5 L11,0.5 Z" fill="#7d6e43" stroke="#f2d586" stroke-width="0.8"/><path d="M-4,-5 L-3,-9.8 L4.5,-9.8 L5.5,-5 Z" fill="#91804f" stroke="#111" stroke-width="0.8"/><line x1="5" y1="-7.5" x2="15" y2="-8" stroke="#1b1814" stroke-width="2.1" stroke-linecap="round"/><circle cx="-1" cy="-2.2" r="1.4" fill="#c93632"/>`;
    }
    if (tid.includes('mat')) {
      return `<ellipse cx="0" cy="6" rx="15" ry="4" fill="rgba(0,0,0,0.46)"/><rect x="-13" y="0" width="26" height="7" rx="3" fill="#2f312c" stroke="#111" stroke-width="0.9"/><path d="M-11,0 L-9,-5 L9,-5 L11,0 Z" fill="#6f7358" stroke="#f2d586" stroke-width="0.8"/><rect x="-4.5" y="-10" width="9" height="5" rx="2" fill="#828769" stroke="#111" stroke-width="0.8"/><line x1="4.5" y1="-7.5" x2="14.5" y2="-7.8" stroke="#1c1e1a" stroke-width="2.1" stroke-linecap="round"/>`;
    }
    if (vis==='med') return `<ellipse cx="0" cy="6.5" rx="9" ry="3.2" fill="rgba(0,0,0,0.42)"/><circle cx="0" cy="-6" r="4" fill="#edd0b4" stroke="#111" stroke-width="0.7"/><path d="M-5,-7 Q0,-12.5 5,-7 Z" fill="#f5f5f0" stroke="#111" stroke-width="0.8"/><rect x="-5.5" y="-2" width="11" height="9" rx="1.5" fill="#eae8e0" stroke="#111" stroke-width="0.8"/><rect x="-1.2" y="0" width="2.4" height="5" fill="#d92b2b"/><rect x="-2.5" y="1.3" width="5" height="2.4" fill="#d92b2b"/>`;
    if (vis==='tank') return `<ellipse cx="0" cy="6" rx="14" ry="3.8" fill="rgba(0,0,0,0.45)"/><rect x="-11" y="0" width="22" height="6.5" rx="2.8" fill="#2b322c" stroke="#111" stroke-width="0.9"/><path d="M-9,0 L-5.5,-4.5 L6.5,-4.5 L10,0 Z" fill="${f.color}" stroke="#111" stroke-width="0.8"/><rect x="-4" y="-8.5" width="8.5" height="4" rx="1" fill="${f.border}" stroke="#111" stroke-width="0.8"/><line x1="4.5" y1="-6.5" x2="14.5" y2="-7.5" stroke="#1a1d1a" stroke-width="2.2" stroke-linecap="round"/>`;
    if (vis==='rocket') return `<ellipse cx="0" cy="6" rx="15" ry="4" fill="rgba(0,0,0,0.45)"/><rect x="-12" y="-1" width="23" height="7" rx="1.5" fill="${f.color}" stroke="#111" stroke-width="0.8"/><path d="M-8,-2 L8,-10 L10,-7 L-6,1 Z" fill="#464d47" stroke="#f2d586" stroke-width="0.8"/><line x1="8" y1="-10" x2="13" y2="-13" stroke="#ff914d" stroke-width="1.6"/><circle cx="-7" cy="6" r="2.6" fill="#222"/><circle cx="6" cy="6" r="2.6" fill="#222"/>`;
    if (vis==='hv_art') return `<ellipse cx="0" cy="6" rx="14" ry="4" fill="rgba(0,0,0,0.45)"/><line x1="-12" y1="5.5" x2="1" y2="0" stroke="#2a2f2a" stroke-width="2.8"/><line x1="-3" y1="-1" x2="16" y2="-12" stroke="#1d221e" stroke-width="3.2" stroke-linecap="round"/><path d="M-6,-5.5 L3.5,-6.5 L5.5,3 L-4.5,3 Z" fill="${f.color}" stroke="#f2d586" stroke-width="0.8"/><circle cx="-1" cy="4.2" r="4.8" fill="#2a2e2a" stroke="${f.border}" stroke-width="1.4"/>`;
    if (vis==='art') return `<ellipse cx="0" cy="6" rx="12" ry="3.5" fill="rgba(0,0,0,0.42)"/><line x1="-9" y1="5" x2="0" y2="0" stroke="#2d332d" stroke-width="2.2"/><line x1="-2" y1="-1" x2="13" y2="-9" stroke="#1d221e" stroke-width="2.6" stroke-linecap="round"/><path d="M-4.5,-4.5 L2.5,-5.5 L4,2.5 L-3.5,2.5 Z" fill="${f.color}" stroke="#111" stroke-width="0.8"/><circle cx="-1" cy="3.8" r="4" fill="#2d312c" stroke="${f.border}" stroke-width="1.2"/>`;
    if (vis==='elite_inf'||vis==='marine') return `<ellipse cx="0" cy="7" rx="11" ry="3.6" fill="rgba(0,0,0,0.48)"/><rect x="-8" y="-11" width="2" height="17" fill="#c9a34a"/><polygon points="-6,-11 1,-8 -6,-5" fill="${vis==='marine'?'#7ef2bc':'#f2d586'}"/><circle cx="1" cy="-6" r="4.1" fill="#e5c5a5" stroke="#111" stroke-width="0.8"/><path d="M-4.5,-7 Q1,-13 6.5,-7 Z" fill="${f.color}" stroke="#f2d586" stroke-width="0.9"/><path d="M-4,-2 L6,-2 L8,7 L-6,7 Z" fill="${f.color}" stroke="#111" stroke-width="0.8"/><line x1="-3" y1="2.5" x2="12" y2="-4.5" stroke="#1c1f1c" stroke-width="2.1" stroke-linecap="round"/>`;
    if (vis==='inf') return `<ellipse cx="0" cy="7" rx="9.5" ry="3.2" fill="rgba(0,0,0,0.42)"/><circle cx="0" cy="-6" r="4" fill="#e5c5a5" stroke="#111" stroke-width="0.7"/><path d="M-5,-7 Q0,-12 5,-7 Z" fill="${f.color}" stroke="#111" stroke-width="0.8"/><path d="M-4.5,-2 L4.5,-2 L6.5,7 L-6.5,7 Z" fill="${f.color}" stroke="#111" stroke-width="0.8"/><line x1="-6" y1="2.5" x2="9.5" y2="-4" stroke="#1c1f1c" stroke-width="1.8" stroke-linecap="round"/>`;
    if (vis==='cv') return `<ellipse cx="0" cy="5.5" rx="17" ry="4" fill="rgba(0,0,0,0.48)"/><path d="M-17,1 L14,1 L18,-2.5 L-14,-2.5 Z" fill="#4f5f6b" stroke="#f2d586" stroke-width="0.8"/><rect x="-15" y="-5" width="30" height="2.8" fill="#3a454d" stroke="#111" stroke-width="0.6"/><rect x="3" y="-10" width="4" height="5" fill="${f.color}" stroke="#111" stroke-width="0.7"/><circle cx="-7" cy="-6" r="1.4" fill="#f2d586"/><circle cx="-2" cy="-6" r="1.4" fill="#f2d586"/>`;
    if (vis==='bb') return `<ellipse cx="0" cy="5.5" rx="17.5" ry="4" fill="rgba(0,0,0,0.5)"/><path d="M-17,1.5 L14,1.5 L19,-2.5 L-14,-2.5 Z" fill="#4a5863" stroke="#f2d586" stroke-width="0.8"/><rect x="-7" y="-8.5" width="11" height="6" fill="#6b7a87" stroke="#111" stroke-width="0.7"/><line x1="4" y1="-4.5" x2="14" y2="-6.5" stroke="#1b1f22" stroke-width="2"/><line x1="-6" y1="-4.5" x2="-15" y2="-6.2" stroke="#1b1f22" stroke-width="2"/><rect x="-2" y="-12" width="3" height="4" fill="${f.color}"/>`;
    if (vis==='dd') return `<ellipse cx="0" cy="5" rx="15" ry="3.5" fill="rgba(0,0,0,0.45)"/><path d="M-15,1 L12,1 L16.5,-2.5 L-12,-2.5 Z" fill="#52606b" stroke="#111" stroke-width="0.8"/><rect x="-6" y="-6.5" width="9" height="4" fill="#707f8c" stroke="#111" stroke-width="0.7"/><rect x="-2" y="-10" width="3" height="3.5" fill="${f.color}"/>`;
    if (vis==='bomber') return `<path d="M0,-9 L2.2,-2 L16,0.5 L16,3.5 L2.2,2.5 L1.4,9 L5.5,11 L5.5,12.5 L0,10.8 L-5.5,12.5 L-5.5,11 L-1.4,9 L-2.2,2.5 L-16,3.5 L-16,0.5 L-2.2,-2 Z" fill="${f.border}" stroke="#f2d586" stroke-width="0.9"/>`;
    if (vis==='jet') return `<path d="M0,-11 L2.2,-2 L13,5 L12,7 L2.2,3 L1.3,9 L4.5,11 L0,9.8 L-4.5,11 L-1.3,9 L-2.2,3 L-12,7 L-13,5 L-2.2,-2 Z" fill="${f.border}" stroke="#fff" stroke-width="0.9"/>`;
    return `<path d="M0,-10 L2.5,-2.5 L14,1.5 L14,4 L2.5,2.5 L1.5,8.5 L5,10.5 L5,12 L0,10.5 L-5,12 L-5,10.5 L-1.5,8.5 L-2.5,2.5 L-14,4 L-14,1.5 L-2.5,-2.5 Z" fill="${f.border}" stroke="#111" stroke-width="0.9"/>`;
  }

  const _citySvgCache = new Map();
  function cityBuildingSVG(vp, isPort, isAir) {
    const _ck = `${vp>=5?1:0}|${isPort?1:0}|${isAir?1:0}`;
    if (_citySvgCache.has(_ck)) return _citySvgCache.get(_ck);
    const _res = _cityBuildingSVGRaw(vp, isPort, isAir);
    _citySvgCache.set(_ck, _res);
    return _res;
  }
  function _cityBuildingSVGRaw(vp, isPort, isAir) {
    const base = vp >= 5
      ? `<g transform="translate(0,-2)"><rect x="-10" y="-9" width="5.5" height="11" fill="#d9d1bc" stroke="#222" stroke-width="0.65"/><rect x="-3.5" y="-14" width="7" height="16" fill="#ece5d0" stroke="#222" stroke-width="0.65"/><rect x="4.5" y="-8" width="5.5" height="10" fill="#cfc7b2" stroke="#222" stroke-width="0.65"/><polygon points="-3.5,-14 0,-19 3.5,-14" fill="#c94b41" stroke="#222" stroke-width="0.55"/></g>`
      : `<g transform="translate(0,-1)"><rect x="-7" y="-7.5" width="5.5" height="8.5" fill="#d5cdb8" stroke="#222" stroke-width="0.65"/><rect x="-0.5" y="-10" width="6.5" height="11" fill="#e6dfc9" stroke="#222" stroke-width="0.65"/></g>`;
    return base + (isPort ? `<text x="10" y="3" font-size="8" fill="#89d6ff" stroke="#0d2230" stroke-width="0.4" paint-order="stroke">⚓</text>` : '') + (isAir ? `<text x="-12" y="3" font-size="7.5" fill="#ffd966" stroke="#0d2230" stroke-width="0.4" paint-order="stroke">✈</text>` : '');
  }

  // 48+ Historical Cities across East Asia (including Soviet Far East & British Commonwealth!)