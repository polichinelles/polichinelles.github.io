// Les Polichinelles - opening screen: red curtain, logo, epic brass fanfare (original tune)
(function () {
  try { if (sessionStorage.getItem('poli_splash')) return } catch (e) {}
  let O = {}; try { O = JSON.parse(localStorage.getItem('polichinelles_opts')) || {} } catch (e) {}
  const MUSIC = O.music !== false, VIB = O.vib !== false;

  const css = `
#spl{position:fixed;inset:0;z-index:9999;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;pointer-events:none;-webkit-tap-highlight-color:transparent;font-family:Georgia,'Times New Roman',serif}
#spl .beam{position:absolute;z-index:3;pointer-events:none;left:50%;top:-10%;width:130vmin;height:120%;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 46%,rgba(255,214,120,.32),rgba(255,214,120,0) 55%);opacity:.5;transition:opacity .6s}
#spl.go .beam{opacity:1}
#spl .mid{position:relative;z-index:4;text-align:center;transform:scale(.9);transition:transform .5s cubic-bezier(.2,1.6,.4,1),opacity .5s}
#spl.open .mid{transform:scale(1.25);opacity:0;transition:transform .9s ease-in,opacity .7s}
#spl.open .beam{opacity:0}
#spl.open .val{transform:translateY(-110%)}
#spl .val{transition:transform .8s .15s ease-in}
#spl.go .mid{transform:scale(1)}
#spl .lg{background:#2a0a12;width:44vmin;max-width:230px;height:auto;border-radius:50%;border:4px solid #e6b830;box-shadow:0 0 0 6px rgba(230,184,48,.18),0 10px 40px rgba(0,0,0,.6);display:block;margin:0 auto}
#spl .lg.bump{animation:splBump .28s ease-out}
@keyframes splBump{0%{transform:scale(1)}40%{transform:scale(1.09)}100%{transform:scale(1)}}
#spl h1{margin:18px 0 0;color:#f3cf5a;font-size:clamp(30px,9vmin,54px);letter-spacing:.04em;text-shadow:0 3px 0 #7a4a10,0 6px 18px rgba(0,0,0,.7);line-height:1}
#spl h1 small{display:block;font-size:.34em;letter-spacing:.32em;color:#f5e8c4;text-shadow:0 2px 6px #000;margin-bottom:6px}
#spl .tap{margin-top:26px;color:#fff3d0;text-shadow:0 2px 6px #000;font-size:17px;letter-spacing:.08em;animation:splPulse 1.3s ease-in-out infinite}
#spl.go .tap{visibility:hidden}
@keyframes splPulse{50%{opacity:.35}}
#spl .cur{position:absolute;top:0;bottom:0;width:51%;z-index:2;background:repeating-linear-gradient(90deg,#5e0812 0,#9c1424 4vmin,#c42a36 6vmin,#8a1020 9vmin,#5e0812 12vmin);box-shadow:inset 0 -30px 40px rgba(0,0,0,.45);transition:transform 1s cubic-bezier(.65,0,.3,1)}
#spl .cur::after{content:'';position:absolute;left:0;right:0;bottom:0;height:16px;background:repeating-linear-gradient(90deg,#e6b830 0 6px,#a87a14 6px 10px)}
#spl .cL{left:0;transform-origin:left}#spl .cR{right:0}
#spl.open .cL{transform:translateX(-102%)}#spl.open .cR{transform:translateX(102%)}
#spl .val{position:absolute;left:0;right:0;top:0;height:9vmin;min-height:46px;z-index:3;background:repeating-linear-gradient(90deg,#7c0d1a 0,#b81e2c 5vmin,#7c0d1a 10vmin);border-bottom:6px solid #e6b830;box-shadow:0 6px 16px rgba(0,0,0,.5);border-radius:0 0 50% 50%/0 0 30% 30%}
#spl.away{pointer-events:none}
#spl .sp{position:absolute;width:6px;height:6px;border-radius:50%;background:#ffd86b;z-index:4;opacity:0}
#spl.go .sp{animation:splSp 1.6s ease-out forwards}
@keyframes splSp{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.3)}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'spl';
  el.innerHTML = `<div class="beam"></div><div class="mid"><img class="lg" src="logo-512.png" alt=""><h1><small>LE THÉÂTRE DES</small>POLICHINELLES</h1></div>` +
    Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, r = 120 + (i % 3) * 50; return `<i class="sp" style="left:50%;top:42%;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;animation-delay:${.05 * (i % 4)}s"></i>` }).join('') +
    `<div class="cur cL"></div><div class="cur cR"></div><div class="val"></div>`;
  const add = () => document.body.appendChild(el);
  document.body ? add() : document.addEventListener('DOMContentLoaded', add);

  // ---------- the fanfare: brass, timpani, snare and cymbals, all synthesised ----------
  function fanfare(AC) {
    const out = AC.createGain(); out.gain.value = .55;
    const comp = AC.createDynamicsCompressor(); out.connect(comp).connect(AC.destination);
    // a short reverb so it sounds like a hall
    const rv = AC.createConvolver(), len = AC.sampleRate * 1.6, ir = AC.createBuffer(2, len, AC.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) }
    rv.buffer = ir; const rg = AC.createGain(); rg.gain.value = .28; rv.connect(rg).connect(out);
    const noise = (() => { const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b })();
    const T0 = AC.currentTime + .08, F = n => 440 * Math.pow(2, (n - 69) / 12);
    const bus = g => { g.connect(out); g.connect(rv) };

    function brass(n, t, d, v = .16) {
      const g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(F(n) * 1.2, T0 + t); f.frequency.linearRampToValueAtTime(F(n) * 6, T0 + t + .06); f.frequency.exponentialRampToValueAtTime(F(n) * 3, T0 + t + d);
      g.gain.setValueAtTime(0, T0 + t); g.gain.linearRampToValueAtTime(v, T0 + t + .035); g.gain.setTargetAtTime(v * .7, T0 + t + .05, .1); g.gain.setTargetAtTime(0, T0 + t + d, .07);
      for (const dt of [-6, 5]) { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = F(n); o.detune.value = dt; o.connect(f); o.start(T0 + t); o.stop(T0 + t + d + .5) }
      f.connect(g); bus(g);
    }
    function chord(ns, t, d, v = .07) { ns.forEach(n => brass(n, t, d, v)) }
    function timp(t, n = 43, v = .7) {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(F(n) * 1.5, T0 + t); o.frequency.exponentialRampToValueAtTime(F(n), T0 + t + .08);
      g.gain.setValueAtTime(v, T0 + t); g.gain.exponentialRampToValueAtTime(.001, T0 + t + .9);
      o.connect(g); bus(g); o.start(T0 + t); o.stop(T0 + t + 1);
      const s = AC.createBufferSource(), sf = AC.createBiquadFilter(), sg = AC.createGain(); s.buffer = noise; sf.type = 'lowpass'; sf.frequency.value = 400;
      sg.gain.setValueAtTime(v * .5, T0 + t); sg.gain.exponentialRampToValueAtTime(.001, T0 + t + .15); s.connect(sf).connect(sg); bus(sg); s.start(T0 + t); s.stop(T0 + t + .2);
    }
    function snare(t, v = .25, d = .12) {
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .8;
      g.gain.setValueAtTime(v, T0 + t); g.gain.exponentialRampToValueAtTime(.001, T0 + t + d); s.connect(f).connect(g); bus(g); s.start(T0 + t, Math.random()); s.stop(T0 + t + d + .02);
    }
    function crash(t, v = .22) {
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 5000;
      g.gain.setValueAtTime(v, T0 + t); g.gain.exponentialRampToValueAtTime(.001, T0 + t + 1.8); s.connect(f).connect(g); bus(g); s.start(T0 + t); s.stop(T0 + t + 1.9);
    }

    const b = .17;   // one eighth note
    // short snare roll, then ta-ta-ta-taaa… TAAA! (original heroic call in G)
    for (let i = 0; i < 9; i++) snare(i * .035, .06 + i * .02, .06);
    timp(0, 43, .35);
    const hits = [], S = .34;
    const mel = [[0, 67, 1], [1, 67, .5], [1.5, 67, .5], [2, 74, 2], [4, 71, 1], [5, 79, 6]];
    mel.forEach(([t, n, d]) => { brass(n, S + t * b, d * b * .95, .15); brass(n - 12, S + t * b, d * b * .95, .07) });
    const bar = [[0, [55, 59, 62], 43], [2, [55, 59, 62], 43], [4, [50, 54, 57], 38], [5, [43, 55, 59, 62, 67], 43]];
    bar.forEach(([t, c, bn], i) => { const L = i === 3 ? 6 : 2; chord(c, S + t * b, L * b, i === 3 ? .075 : .055); brass(bn - 12, S + t * b, L * b, .1); timp(S + t * b, bn, .7); hits.push(S + t * b) });
    [1, 3].forEach(t => snare(S + t * b, .16));
    crash(S); crash(S + 5 * b, .3);
    // Christmas: sleigh bells over the fanfare
    if (window.POLI_XMAS || (new Date().getMonth() === 11)) {
      const bell = (t, v) => { for (const [f, k] of [[2350, 1], [3480, .6], [5120, .35]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * (1 + (Math.random() - .5) * .02); g.gain.setValueAtTime(v * k, T0 + t); g.gain.exponentialRampToValueAtTime(.0008, T0 + t + .35); o.connect(g); bus(g); o.start(T0 + t); o.stop(T0 + t + .4) } };
      for (let i = 0; i < 14; i++) { const t = S + i * b * .5; bell(t, .05); bell(t + .03, .025) }
    }
    for (let i = 0; i < 5; i++) timp(S + 5 * b + .5 + i * .07, 43, .22 - i * .03);   // final rumble
    return { AC, hits: hits.map(h => h + .05), end: S + 11 * b };
  }

  let started = false, played = false, AC = null;
  function bump(hits) {
    const lg = el.querySelector('.lg');
    hits.forEach(h => setTimeout(() => { lg.classList.remove('bump'); void lg.offsetWidth; lg.classList.add('bump'); if (VIB && navigator.vibrate) try { navigator.vibrate(30) } catch (e) {} }, h * 1000));
  }
  function play() {
    if (played || !MUSIC || !AC || AC.state !== 'running') return false;
    played = true;
    try { fanfare(AC); setTimeout(() => AC.close().catch(() => {}), 5000) } catch (e) {}
    return true;
  }
  function go() {
    if (started) return; started = true;
    try { sessionStorage.setItem('poli_splash', '1') } catch (e) {}
    el.classList.add('go');
    bump([.42, .76, 1.1, 1.27]);
    setTimeout(() => el.classList.add('open'), 1050);
    setTimeout(() => el.classList.add('away'), 1400);
    setTimeout(() => el.remove(), 2200);
  }
  // the show starts on its own; the fanfare plays straight away when the browser allows sound,
  // otherwise as soon as the player touches the screen during the opening
  if (MUSIC) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) {}
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); const r = AC.resume(); if (r && r.then) r.then(play, () => {}) } catch (e) {}
    const unlock = () => {
      if (!AC || played || !document.getElementById('spl')) return;
      const r = AC.resume(); try { const sb = AC.createBuffer(1, 1, 22050), ss = AC.createBufferSource(); ss.buffer = sb; ss.connect(AC.destination); ss.start(0) } catch (e) {}
      if (r && r.then) r.then(play, () => {}); else play();
    };
    for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, unlock, { capture: true, passive: true });
  }
  setTimeout(go, 250);
  setTimeout(play, 300);
})();
