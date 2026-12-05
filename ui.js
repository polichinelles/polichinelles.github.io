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
