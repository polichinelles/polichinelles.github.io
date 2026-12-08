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
      if (!ac) ac = window.AC || new (window.AudioContext || window.webkitAudioContext)();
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
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // Santa hat (drawn, no image file)
  const HAT = `<svg class="xHat" viewBox="0 0 100 80" aria-hidden="true"><path d="M12 62 C22 30 48 6 74 10 C86 12 92 26 90 40 C84 32 74 28 66 34 C58 42 56 54 58 62 Z" fill="#d42430"/><path d="M66 34 C74 28 84 32 90 40 C88 30 82 22 74 20 Z" fill="#a8141f"/><rect x="6" y="56" width="60" height="16" rx="8" fill="#fff"/><circle cx="90" cy="44" r="9" fill="#fff"/></svg>`;
  function hatOn(img) { if (!img || img.dataset.xhat) return; img.dataset.xhat = 1; const w = document.createElement('span'); w.className = 'xHatWrap'; img.parentNode.insertBefore(w, img); w.appendChild(img); w.insertAdjacentHTML('beforeend', HAT) }
  function decorate() {
    if (home) {
      hatOn(document.querySelector('.logo'));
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
    decorate();
    document.body.appendChild(cv); size(); flakes = Array.from({ length: N }, () => mk());
    addEventListener('resize', size); tick();
  }
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
  // the opening screen is created before this script runs on the home page: put the hat on it too
  setTimeout(decorate, 50);
})();
