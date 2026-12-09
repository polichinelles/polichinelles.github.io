// Shared little UI sounds and haptics for every page of the Théâtre (follows the player's options)
(function () {
  function opts() { try { return Object.assign({ music: true, sfx: true, vib: true }, JSON.parse(localStorage.getItem('polichinelles_opts')) || {}) } catch (e) { return { music: true, sfx: true, vib: true } } }
  let ac = null;
  function tone(f0, f1, dur, type, vol, delay) {
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  }
  // kinds: 'btn' (a button), 'nav' (going somewhere), 'on' / 'off' (a switch)
  function uiTick(kind) {
    const o = opts();
    if (o.vib && navigator.vibrate) try { navigator.vibrate(kind === 'nav' ? 12 : 6) } catch (e) {}
    if (!o.sfx) return;
    try {
      // in a game, share the game's own audio (a second audio channel makes phones cut the music)
      let gameAC; try { gameAC = typeof AC !== 'undefined' ? AC : undefined } catch (e) {}
      if (gameAC !== undefined) { if (!gameAC) return; ac = gameAC }
      else if (!ac) ac = window.__poliAC || (window.__poliAC = new (window.AudioContext || window.webkitAudioContext)());
      if (ac.state === 'suspended') ac.resume();
      if (kind === 'nav') { tone(520, 780, .07, 'triangle', .1); tone(780, 1040, .08, 'triangle', .08, .06) }
      else if (kind === 'on') { tone(600, 900, .08, 'square', .05); tone(900, 1200, .06, 'triangle', .06, .05) }
      else if (kind === 'off') { tone(700, 420, .1, 'square', .05) }
      else tone(820, 1100, .06, 'triangle', .1);
    } catch (e) {}
  }
  window.uiTick = uiTick;
  addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('a, button, [role=button], .card, summary, .chip, .tab');
    if (!el || el.disabled || el.dataset.silent !== undefined) return;
    uiTick(el.tagName === 'A' || el.classList.contains('card') ? 'nav' : 'btn');
  }, true);
})();

// ---------- offline play: scores made without network are sent when it comes back ----------
(function () {
  const RTDB = 'https://polichinelles-default-rtdb.europe-west1.firebasedatabase.app', KEY = 'polichinelles_pending';
  let busy = false;
  async function flush() {
    if (busy || navigator.onLine === false) return;
    let Q; try { Q = JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return }
    const keys = Object.keys(Q); if (!keys.length) return;
    busy = true;
    for (const k of keys) {
      try {
        const r = await fetch(`${RTDB}/lb/${k}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Q[k]) });
        if (r.ok || r.status === 401 || r.status === 403) {   // sent, or a better score is already there
          const cur = JSON.parse(localStorage.getItem(KEY) || '{}');
          if (cur[k] && cur[k].score === Q[k].score) delete cur[k];
          localStorage.setItem(KEY, JSON.stringify(cur));
        }
      } catch (e) { break }   // still offline
    }
    busy = false;
  }
  window.addEventListener('online', flush);
  setTimeout(flush, 1500);
  setInterval(flush, 60000);
})();

// ---------- Christmas mood (1 Dec - 6 Jan): light snow, garland and a Santa hat; the games are not changed ----------
(function () {
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  const season = (m === 11) || (m === 0 && day <= 6);
  let O = {}; try { O = JSON.parse(localStorage.getItem('polichinelles_opts')) || {} } catch (e) {}
  if (!season || O.xmas === false) return;
  window.POLI_XMAS = true;
  const home = !!document.querySelector('.logo') && /(^|\/)(index\.html)?$/.test(location.pathname);
  const css = `
#xSnow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:20;transition:opacity .6s}
.xHatWrap{position:relative;display:block;width:max-content;margin:0 auto}
.xHat{position:absolute;width:46%;left:44%;top:-24%;transform:rotate(22deg);pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}
#xGar{position:absolute;left:0;right:0;top:0;height:44px;pointer-events:none;z-index:4;overflow:hidden}
#xGar svg{width:100%;height:44px;display:block}
#xGar .b{animation:xTw 1.6s ease-in-out infinite}
@keyframes xTw{50%{opacity:.35}}
.xCap{position:relative}
.xCap::before{content:'';position:absolute;left:-2px;right:-2px;top:-2px;height:13px;z-index:6;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 13' preserveAspectRatio='none'%3E%3Cpath d='M0 0H60V5C56 5 55 11 51 11S47 6 43 6 39 12 34 12 30 6 26 6 22 10 18 10 14 5 10 5 6 9 3 9 0 5 0 5Z' fill='%23fbfdff'/%3E%3Cpath d='M0 5C3 5 3 9 6 9' stroke='%23d8e6f5' fill='none'/%3E%3C/svg%3E") repeat-x;background-size:60px 13px;filter:drop-shadow(0 2px 1px rgba(0,0,0,.25))}
#xRib{display:block;width:max-content;margin:6px auto 0;padding:4px 14px;border-radius:999px;background:linear-gradient(#c8202c,#8e121d);border:2px solid #e6b830;color:#fff6d8;font:700 13px Georgia,serif;letter-spacing:.04em;box-shadow:0 3px 10px rgba(0,0,0,.4)}
#xSleigh{position:fixed;top:64px;left:100%;z-index:21;pointer-events:none;font-size:26px;white-space:nowrap;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}
#xSleigh.fly{animation:xFly 9s linear forwards}
@keyframes xFly{0%{transform:translate(0,0)}25%{transform:translate(-35vw,-14px)}50%{transform:translate(-70vw,6px)}75%{transform:translate(-105vw,-10px)}100%{transform:translate(calc(-100vw - 220px),0)}}

`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // Santa hat (drawn, no image file)
  const HAT = `<svg class="xHat" viewBox="0 0 100 80" aria-hidden="true"><path d="M12 62 C22 30 48 6 74 10 C86 12 92 26 90 40 C84 32 74 28 66 34 C58 42 56 54 58 62 Z" fill="#d42430"/><path d="M66 34 C74 28 84 32 90 40 C88 30 82 22 74 20 Z" fill="#a8141f"/><rect x="6" y="56" width="60" height="16" rx="8" fill="#fff"/><circle cx="90" cy="44" r="9" fill="#fff"/></svg>`;
  function hatOn(img) { if (!img || img.dataset.xhat) return; img.dataset.xhat = 1; const w = document.createElement('span'); w.className = 'xHatWrap'; img.parentNode.insertBefore(w, img); w.appendChild(img); w.insertAdjacentHTML('beforeend', HAT) }
  function decorate() {
    if (home) {
      hatOn(document.querySelector('.logo'));
      document.querySelectorAll('.card, .pass > a, .champ, .news > div, .gen > div').forEach(e => e.classList.add('xCap'));
      const h1 = document.querySelector('header h1');
      if (h1 && !document.getElementById('xRib')) h1.insertAdjacentHTML('afterend', '<span id="xRib">🎄 Joyeux Noël au Théâtre ! 🎁</span>');
      if (!document.getElementById('xSleigh')) {
        const sl = document.createElement('div'); sl.id = 'xSleigh'; sl.textContent = '🦌 🦌 🛷🎅✨'; document.body.appendChild(sl);
        const fly = () => { if (document.hidden) return; sl.classList.remove('fly'); void sl.offsetWidth; sl.classList.add('fly') };
        setTimeout(fly, 3500); setInterval(fly, 28000);
      }
      if (!document.getElementById('xGar')) {
        const cols = ['#ff4b4b', '#ffd34d', '#4fd16a', '#5fb7ff', '#ff8ad8'];
        let bulbs = '';
        for (let i = 0; i < 26; i++) { const x = 2 + i * 3.8, y = 8 + Math.sin(i / 25 * Math.PI * 4) * 4 + 4; bulbs += `<g class="b" style="animation-delay:${(i % 5) * .32}s"><rect x="${x - .5}" y="${y - 3}" width="1" height="2.2" fill="#3a3a3a"/><ellipse cx="${x}" cy="${y + 1.8}" rx="1.1" ry="2" fill="${cols[i % 5]}"/></g>` }
        const g = document.createElement('div'); g.id = 'xGar';
        g.innerHTML = `<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 7 ${Array.from({ length: 51 }, (_, i) => `L${i * 2} ${8 + Math.sin(i / 50 * Math.PI * 4) * 4 + 2}`).join(' ')}" fill="none" stroke="#2f5a2a" stroke-width=".9"/>${bulbs}</svg>`;
        document.body.style.position = document.body.style.position || 'relative';
        document.body.insertBefore(g, document.body.firstChild);
      }
    }
    const sp = document.querySelector('#spl .lg'); if (sp) hatOn(sp);
  }

  // falling snow, very light; hidden while a game is being played so the gameplay stays the same
  const cv = document.createElement('canvas'); cv.id = 'xSnow';
  const ctx = cv.getContext('2d'); let W = 0, H = 0, flakes = [];
  const N = home ? 70 : 40;
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight }
  function mk(y) { return { x: Math.random() * W, y: y == null ? Math.random() * H : y, r: .8 + Math.random() * 2.2, v: .3 + Math.random() * .8, a: Math.random() * 6.28, o: .35 + Math.random() * .5 } }
  function tick() {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    const playing = typeof window.state === 'string' ? window.state === 'play' : (typeof state !== 'undefined' && state === 'play');
    cv.style.opacity = playing ? 0 : 1;
    if (playing) return;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v; f.a += .02; f.x += Math.sin(f.a) * .35;
      if (f.y > H + 4) Object.assign(f, mk(-4));
      ctx.globalAlpha = f.o; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
  }
  function start() {
    decorate(); try { advent() } catch (e) {}
    document.body.appendChild(cv); size(); flakes = Array.from({ length: N }, () => mk());
    addEventListener('resize', size); tick();
  }

  // ---------- Christmas music: the games' background tune becomes Jingle Bells (public domain, 1857) with sleigh bells ----------
  try {
    if (typeof musicTick === 'function' && typeof mus !== 'undefined' && typeof voice === 'function' && typeof NOTE === 'function') {
      const JB = 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 ' +
                 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4';
      const JM = []; let jb = 0; for (const t of JB.split(' ')) { const [n, d] = t.split(':'); JM.push({ b: jb, d: +(d || 1), f: NOTE(n) }); jb += +(d || 1) }
      const JC = ['C3', 'C3', 'C3', 'C3', 'F2', 'C3', 'G2', 'G2', 'C3', 'C3', 'C3', 'C3', 'F2', 'C3', 'G2', 'C3'];
      const JT = { C3: ['E4', 'G4'], F2: ['A3', 'C4'], G2: ['B3', 'F4'] };
      const JLOOP = 64; let xb = 0;   // counted in half beats so the dotted notes fall right
      let nz = null;
      function bells(t0, v) {
        if (!nz) { nz = AC.createBuffer(1, AC.sampleRate * .3, AC.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) }
        const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nz; f.type = 'highpass'; f.frequency.value = 6500; g.gain.value = v;
        s.connect(f).connect(g).connect(mus.gain); s.start(t0); s.stop(t0 + .3);
      }
      const quietInPlay = /state === 'play'\) return/.test(musicTick.toString());   // La Traite: the piano plays during the game
      window.musicTick = function () {
        if (!AC || !mus.gain) return;
        if (quietInPlay && state === 'play') return;
        while (mus.next < AC.currentTime + .15) {
          const spb = 60 / musicBpm() * 1.0, half = spb / 2, t0 = Math.max(mus.next, AC.currentTime), hb = xb, b = hb / 2, bar = Math.floor(b / 4) % 16, inBar = b % 4, ch = JC[bar];
          if (hb % 2 === 0) {
            if (inBar === 0 || inBar === 2) voice(NOTE(ch) * (inBar === 2 ? 1.5 : 1), t0, spb * .8, 'triangle', .22, 0);
            else { for (const n of JT[ch]) voice(NOTE(n), t0, spb * .4, 'square', .03, 1500) }
          }
          bells(t0, hb % 2 === 0 ? .09 : .045);
          for (const n of JM) if (n.b === b) { voice(n.f, t0, spb * n.d * .9, 'square', .05, 2600); voice(n.f * 2, t0, spb * n.d * .8, 'triangle', .02, 0); voice(n.f * 4, t0, .25, 'sine', .02, 0) }
          xb = (hb + 1) % (JLOOP * 2); mus.next = t0 + half;
        }
      };
      if (typeof restartTune === 'function') window.restartTune = function () { if (mus.gain) { xb = 0; mus.next = AC.currentTime + .05 } };
    }
  } catch (e) {}

  // ---------- Advent calendar (home page, 1 - 25 December): stars every day, Christmas outfits on some days ----------
  function advent() {
    if (!home || m !== 11 || day > 25 || document.getElementById('xAvBtn')) return;
    const Y = d.getFullYear(), KEY = 'polichinelles_avent_' + Y;
    const GIFTS = { 3: ['h_noel_bonnet', '🎅', 'le Bonnet de Noël'], 7: ['k_noel_echarpe', '🧣', 'l’Écharpe de Noël'], 11: ['h_noel_renne', '🦌', 'les Bois de renne'],
      15: ['c_noel_pull', '🧶', 'le Pull de Noël'], 19: ['c_noel_sapin', '🎄', 'le costume Sapin de Noël'], 24: ['c_noel_pere', '🎅', 'le costume Père Noël'], 25: ['h_noel_etoile', '⭐', 'l’Étoile du sapin'] };
    const starsFor = n => n === 25 ? 200 : n === 24 ? 100 : 15 + ((n * 37) % 5) * 5;
    let opened = []; try { opened = JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) {}
    const avail = () => Array.from({ length: Math.min(day, 25) }, (_, i) => i + 1).filter(n => !opened.includes(n));
    const css = `
#xAvBtn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px 12px;border-radius:999px;border:2px solid #e6b830;background:linear-gradient(#d42a36,#8e121d);color:#fff6d8;font:700 15px Georgia,serif;cursor:pointer;position:relative;box-shadow:0 4px 12px rgba(0,0,0,.35)}
#xAvBtn .rdot{position:absolute;right:-4px;top:-6px}
#xAv{position:fixed;inset:0;z-index:40;background:rgba(10,8,24,.75);display:none;align-items:center;justify-content:center}
#xAv.on{display:flex}
#xAv .box{background:linear-gradient(#173d24,#0f2a19);border:3px solid #e6b830;border-radius:18px;width:min(94vw,420px);max-height:92vh;overflow:auto;padding:14px 12px 14px;color:#fff;font:600 14px Georgia,serif;box-shadow:0 14px 40px rgba(0,0,0,.6)}
#xAv h2{margin:0;text-align:center;color:#f3cf5a;font-size:21px}
#xAv .sub{text-align:center;color:#d9ead9;font-weight:400;font-size:12px;margin:3px 0 10px}
#xAv .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
#xAv .dr{aspect-ratio:1;border-radius:10px;border:2px solid rgba(230,184,48,.7);display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 19px Georgia,serif;color:#fff6d8;cursor:pointer;position:relative;background:linear-gradient(135deg,#c8202c,#8e121d);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
#xAv .dr:nth-child(3n){background:linear-gradient(135deg,#2e9a4c,#1f6b35)}#xAv .dr:nth-child(4n){background:linear-gradient(135deg,#d8a62e,#9a7414)}
#xAv .dr small{font-size:15px;line-height:1}
#xAv .dr.lock{filter:grayscale(.6) brightness(.6);cursor:default}
#xAv .dr.done{background:#0b1f12;border-color:rgba(255,255,255,.2);color:#9fc5a8;font-size:20px;line-height:1.05}#xAv .dr.done b{font-size:11px}
#xAv .dr.ready{animation:xRdy 1s ease-in-out infinite}
@keyframes xRdy{50%{transform:scale(1.07);box-shadow:0 0 14px #ffd86b}}
#xAv .dr.big{grid-column:span 6;aspect-ratio:auto;padding:10px;font-size:17px}
#xAv .gift{display:none;text-align:center;padding:10px 6px 2px}
#xAv .gift.on{display:block}
#xAv .gift .e{font-size:58px;animation:xPop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes xPop{0%{transform:scale(0) rotate(-30deg)}100%{transform:scale(1)}}
#xAv .gift p{margin:6px 0;color:#fff6d8;font-size:16px}
#xAv .ok{display:block;margin:12px auto 0;font:700 15px Georgia,serif;padding:10px 26px;border-radius:9px;border:0;background:#e6b830;color:#2a2230;cursor:pointer}
`;
    const st2 = document.createElement('style'); st2.textContent = css; document.head.appendChild(st2);
    const btns = document.querySelector('.topbar .btns'); if (!btns) return;
    const b = document.createElement('button'); b.id = 'xAvBtn'; b.type = 'button'; b.innerHTML = '🎁 Calendrier de l’Avent<span class="rdot" id="xAvDot" hidden>1</span>';
    btns.insertBefore(b, btns.firstChild);
    const ov = document.createElement('div'); ov.id = 'xAv'; ov.innerHTML = '<div class="box"><h2>🎄 Calendrier de l’Avent</h2><div class="sub">Une case par jour jusqu’à Noël · des étoiles et des tenues de Noël à gagner !</div><div class="grid"></div><div class="gift"></div><button class="ok" type="button">Fermer</button></div>';
    document.body.appendChild(ov);
    const grid = ov.querySelector('.grid'), gift = ov.querySelector('.gift');
    const order = [7, 18, 3, 12, 22, 1, 15, 9, 20, 5, 24, 11, 2, 17, 13, 6, 21, 10, 4, 16, 19, 8, 14, 23, 25];
    function dot() { const n = avail().length, e = document.getElementById('xAvDot'); e.hidden = !n; e.textContent = n }
    function render() {
      grid.innerHTML = order.map(n => {
        const done = opened.includes(n), ok = n <= day, g = GIFTS[n];
        const cls = 'dr' + (n === 25 ? ' big' : '') + (done ? ' done' : ok ? ' ready' : ' lock');
        return `<div class="${cls}" data-n="${n}">${done ? (g ? g[1] : '⭐') + '<br><b>' + n + '</b>' : (n === 25 ? '🎁 25 · Noël ! 🎁' : n)}${!done && g && n !== 25 ? '<small>🎁</small>' : ''}</div>`;
      }).join('');
      dot();
    }
    function claim(n) {
      let loge; try { loge = JSON.parse(localStorage.getItem('polichinelles_loge')) } catch (e) {}
      loge = Object.assign({ wallet: 0, owned: [], eq: {}, stats: { games: 0, totalStars: 0, maxAct: 1, maxCombo: 0, masks: 0, traps: 0 }, seen: [] }, loge || {});
      const stars = starsFor(n), g = GIFTS[n]; let item = null;
      loge.wallet = (loge.wallet || 0) + stars;
      if (g && !loge.owned.includes(g[0])) { loge.owned.push(g[0]); item = g }
      try { localStorage.setItem('polichinelles_loge', JSON.stringify(loge)) } catch (e) {}
      opened.push(n); try { localStorage.setItem(KEY, JSON.stringify(opened)) } catch (e) {}
      const w = document.getElementById('wallet'); if (w) w.textContent = loge.wallet;
      gift.innerHTML = `<div class="e">${item ? item[1] : '⭐'}</div><p><b>Case du ${n} décembre</b></p><p>+${stars} ⭐${item ? `<br>et ${item[2]} ! <small>(à porter dans La Loge)</small>` : ''}</p>`;
      gift.classList.add('on'); grid.style.display = 'none';
      window.uiTick && uiTick('on'); if (navigator.vibrate) try { navigator.vibrate([40, 40, 80]) } catch (e) {}
    }
    grid.addEventListener('click', e => { const el = e.target.closest('.dr'); if (!el || !el.classList.contains('ready')) return; claim(+el.dataset.n) });
    b.onclick = () => { gift.classList.remove('on'); grid.style.display = ''; render(); ov.classList.add('on') };
    ov.querySelector('.ok').onclick = () => { if (gift.classList.contains('on')) { gift.classList.remove('on'); grid.style.display = ''; render() } else ov.classList.remove('on') };
    ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('on') });
    dot();
  }
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
  // the opening screen is created before this script runs on the home page: put the hat on it too
  setTimeout(decorate, 50);
})();

// ---------- background music on the pages that have no game (home, wheel, challenges) ----------
(function () {
  try { if (typeof mus !== 'undefined' || typeof startMusic === 'function') return } catch (e) {}
  if (window.self !== window.top) return;
  const O = () => { try { return Object.assign({ music: true }, JSON.parse(localStorage.getItem('polichinelles_opts')) || {}) } catch (e) { return { music: true } } };
  const N = n => { const m = /^([A-G])(#?)(-?\d)$/.exec(n); return 440 * Math.pow(2, ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (+m[3] - 4) * 12) / 12) };
  const xmas = !!window.POLI_XMAS || (() => { const d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6) })();
  // Christmas: Jingle Bells (public domain); otherwise a light original theatre tune
  const MEL = xmas
    ? 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4'
    : 'C5 E5 G5 E5 F5:2 D5:2 B4 D5 G5 F5 E5:4 C5 E5 G5 C6 B5:2 A5:2 G5 F5 E5 D5 C5:4 E5 G5 A5 G5 F5:2 D5:2 F5 A5 G5 F5 E5:4 C5 D5 E5 F5 G5:2 B4:2 D5 C5 B4 D5 C5:4';
  const CH = xmas ? ['C3', 'C3', 'C3', 'C3', 'F2', 'C3', 'G2', 'G2', 'C3', 'C3', 'C3', 'C3', 'F2', 'C3', 'G2', 'C3'] : ['C3', 'G2', 'G2', 'C3', 'C3', 'F2', 'G2', 'C3', 'C3', 'G2', 'G2', 'C3', 'F2', 'G2', 'G2', 'C3'];
  const TR = { C3: ['E4', 'G4'], F2: ['A3', 'C4'], G2: ['B3', 'F4'] };
  const notes = []; let t = 0; for (const s of MEL.split(' ')) { const [n, d] = s.split(':'); notes.push({ b: t, d: +(d || 1), f: N(n) }); t += +(d || 1) }
  const LOOP = 64;
  let ac = null, g = null, next = 0, hb = 0, timer = null, nz = null;
  function v(f, t0, d, type, vol, cut) {
    const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.value = f;
    e.gain.setValueAtTime(.0001, t0); e.gain.exponentialRampToValueAtTime(vol, t0 + .02); e.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    if (cut) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl).connect(e) } else o.connect(e);
    e.connect(g); o.start(t0); o.stop(t0 + d + .05);
  }
  function bell(t0, vol) {
    if (!nz) { nz = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(); s.buffer = nz; f.type = 'highpass'; f.frequency.value = 6500; e.gain.value = vol; s.connect(f).connect(e).connect(g); s.start(t0); s.stop(t0 + .3);
  }
  function tick() {
    const on = O().music && !document.hidden && !document.getElementById('spl');
    g.gain.setTargetAtTime(on ? .4 : 0, ac.currentTime, .2);
    if (!on && g.gain.value < .01) { next = ac.currentTime + .05; return }
    const spb = 60 / 112, half = spb / 2;
    while (next < ac.currentTime + .15) {
      const t0 = Math.max(next, ac.currentTime), b = hb / 2, bar = Math.floor(b / 4) % 16, inBar = b % 4, ch = CH[bar];
      if (hb % 2 === 0) {
        if (inBar === 0 || inBar === 2) v(N(ch) * (inBar === 2 ? 1.5 : 1), t0, spb * .8, 'triangle', .22);
        else for (const n of TR[ch]) v(N(n), t0, spb * .4, 'square', .03, 1500);
      }
      if (xmas) bell(t0, hb % 2 === 0 ? .08 : .04);
      for (const n of notes) if (n.b === b) { v(n.f, t0, spb * n.d * .9, 'square', .05, 2600); v(n.f * 2, t0, spb * n.d * .8, 'triangle', .02) }
      hb = (hb + 1) % (LOOP * 2); next = t0 + half;
    }
  }
  function begin() {
    if (timer || !O().music) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) {}
    try { if (!ac) ac = window.__poliAC || (window.__poliAC = new (window.AudioContext || window.webkitAudioContext)()) } catch (e) { return }
    const r = ac.resume();
    const go = () => { if (timer || ac.state !== 'running') return; g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination); next = ac.currentTime + .1; timer = setInterval(tick, 40) };
    if (r && r.then) r.then(go, () => {}); else go();
  }
  // sound is only allowed after a touch on phones: try at once (allowed after a first visit on Android), then on every touch until it plays
  const wake = () => { begin(); if (ac && ac.state !== 'running') { const r = ac.resume(); if (r && r.then) r.then(() => begin(), () => {}) } };
  for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, () => { wake(); setTimeout(wake, 60) }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume().catch(() => {}) });
  addEventListener('storage', e => { if (e.key === 'polichinelles_opts' && O().music) wake() });
  setTimeout(begin, 2400);   // after the opening fanfare
  window.poliMenuMusic = wake;
})();
