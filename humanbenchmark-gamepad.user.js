// ==UserScript==
// @name         Reaction Time Test - Gamepad Input
// @namespace    local.gamepad-reaction
// @version      1.0
// @description  게임패드 버튼으로 humanbenchmark 반응속도 테스트를 진행 (아무 버튼 = 클릭)
// @match        https://humanbenchmark.com/tests/reactiontime*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
  if (window.__gpReactionInstalled) return;
  window.__gpReactionInstalled = true;

  const TRIGGER_THRESHOLD = 0.5;              // LT/RT count as pressed past this
  const prev = new Map();                     // gamepad index -> bool[]
  let needRelease = false;                    // a held button can't fire again until all are released

  // Small status badge in the corner (created first: poll() updates it from the very first call)
  const badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99999;padding:6px 10px;border-radius:6px;' +
    'background:rgba(0,0,0,.65);color:#fff;font:13px system-ui,sans-serif;pointer-events:none';
  document.documentElement.appendChild(badge);
  let lastText = '';

  // The test area is the element whose class is view-<phase> (splash/waiting/go/result/scold/score).
  const findView = () => document.querySelector('[class*="view-"]');

  function press() {
    const view = findView();
    if (!view) return;
    if (/\bview-score\b/.test(view.className)) {
      // Score screen: the area itself ignores clicks; use the "Try again" button.
      const btn = [...view.querySelectorAll('button')].find(b => /try again/i.test(b.textContent));
      if (btn) btn.click();
      return;
    }
    // The site listens for mousedown (React onMouseDown) and stamps the time with new Date().
    const r = view.getBoundingClientRect();
    view.dispatchEvent(new MouseEvent('mousedown', {
      bubbles: true, cancelable: true, view: window, button: 0, buttons: 1,
      clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
    }));
  }

  const isDown = b => b.pressed || b.value > TRIGGER_THRESHOLD;

  function poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let anyHeld = false, fire = false;
    for (const gp of pads) {
      if (!gp) continue;
      const now = gp.buttons.map(isDown);
      const old = prev.get(gp.index) || [];
      for (let i = 0; i < now.length; i++) {
        if (now[i]) anyHeld = true;
        if (now[i] && !old[i]) fire = true;
      }
      prev.set(gp.index, now);
    }
    if (fire && !needRelease) { needRelease = true; press(); }
    if (!anyHeld) needRelease = false;
    updateBadge(pads);
  }

  // Poll on every animation frame and on a fast timer, so a press is seen within a few ms
  // instead of waiting for the next screen refresh.
  (function rafLoop() { poll(); requestAnimationFrame(rafLoop); })();
  setInterval(poll, 1); // browsers clamp this to ~4 ms

  // While the screen is green, poll as fast as possible (≈0.1 ms) via a MessageChannel loop,
  // so the 4 ms timer clamp doesn't add to the measured time. It only runs during the green phase.
  const mc = new MessageChannel();
  let fastActive = false;
  mc.port1.onmessage = () => {
    poll();
    const v = findView();
    if (v && /\bview-go\b/.test(v.className)) mc.port2.postMessage(0);
    else fastActive = false;
  };
  new MutationObserver(() => {
    const v = findView();
    if (!fastActive && v && /\bview-go\b/.test(v.className)) { fastActive = true; mc.port2.postMessage(0); }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

  window.addEventListener('gamepadconnected', e => prev.set(e.gamepad.index, e.gamepad.buttons.map(isDown)));
  window.addEventListener('gamepaddisconnected', e => prev.delete(e.gamepad.index));

  function updateBadge(pads) {
    const gp = [...pads].find(Boolean);
    const text = gp ? '🎮 ' + (gp.id.replace(/\s*\(.*\)\s*$/, '') || 'Gamepad') : '🎮 컨트롤러 버튼을 한 번 누르세요';
    if (text !== lastText) { badge.textContent = text; lastText = text; }
  }
})();
