  'use strict';
  const SAVE_KEY = 'east_asia_autosave';
  const TODAY_STR = '2026/12/18';
  const START_MS = new Date('1941-12-01T00:00:00Z').getTime();
  const DAYS_PER_TURN = 25;

  // Audio
  let audioCtx = null, muted = false;
  function sfx(type) {if(computing)return;
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      if (type==='click'){ o.type='triangle'; o.frequency.setValueAtTime(520,t); o.frequency.exponentialRampToValueAtTime(280,t+0.05); g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.06); o.start(t); o.stop(t+0.06); }
      else if (type==='move'){ o.type='sawtooth'; o.frequency.setValueAtTime(165,t); o.frequency.exponentialRampToValueAtTime(255,t+0.08); g.gain.setValueAtTime(0.04,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.09); o.start(t); o.stop(t+0.09); }
      else if (type==='heal'){ o.type='sine'; o.frequency.setValueAtTime(440,t); o.frequency.setValueAtTime(660,t+0.08); g.gain.setValueAtTime(0.06,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.2); o.start(t); o.stop(t+0.21); }
      else if (type==='fire'){ o.type='square'; o.frequency.setValueAtTime(105,t); o.frequency.exponentialRampToValueAtTime(38,t+0.15); g.gain.setValueAtTime(0.07,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.17); o.start(t); o.stop(t+0.17); }
      else if (type==='cap'){ o.type='triangle'; o.frequency.setValueAtTime(330,t); o.frequency.setValueAtTime(440,t+0.07); o.frequency.setValueAtTime(587,t+0.14); g.gain.setValueAtTime(0.08,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.28); o.start(t); o.stop(t+0.29); }
      else if (type==='event'){ o.type='sine'; o.frequency.setValueAtTime(440,t); o.frequency.setValueAtTime(554,t+0.09); g.gain.setValueAtTime(0.07,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.32); o.start(t); o.stop(t+0.33); }
    } catch (e) {}
  }
