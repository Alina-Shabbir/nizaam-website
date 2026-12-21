import { root, rm, state } from './core.js';

/*
 * Guided scrolling.
 *  - Wheel, touch and keyboard move a *target*; the page glides to it (no more jumpy wheel notches).
 *  - Speed is capped: inside a pinned scene the page can't travel faster than a comfortable reading
 *    pace, so a hard flick can never skip a section's animation or its text.
 *  - Browser scrollbar dragging, anchor links and the barrier's own auto-scroll still work: whenever
 *    something else moves the page, we simply pick up from where it is.
 * Turned off for visitors who asked for reduced motion.
 */
const PIN_SPEED = 0.028;   // viewport-heights per 1/60 s while inside a pinned scene
const FREE_SPEED = 0.05;  // same, between scenes / in ordinary sections
const GLIDE = 0.09;       // how quickly the page catches up with the target (0..1 per frame)

export function initSmooth() {
  if (rm) return;
  let target = pageYOffset, cur = target, expected = target, vel = 0, touching = false, jump = false;
  let last = performance.now(), running = false, lastWheel = 0;
  /* a sudden upward jump while the visitor is still wheeling downward is never intended: put the page back */
  const phantomUp = () => performance.now() - lastWheel < 400 && target >= cur - 1 && pageYOffset < expected - 40;

  const maxY = () => document.documentElement.scrollHeight - innerHeight;
  const limit = () => {
    let m = maxY();
    /* the glass wall holds the page until it is broken */
    if (!state.broken && state.barrier) m = Math.min(m, state.barrier.getBoundingClientRect().top + pageYOffset);
    return m;
  };
  /* however hard the wheel is spun, the page never gets more than this far ahead of where it is now */
  const LEAD = 0.75;
  const lead = (v) => Math.max(cur - innerHeight * LEAD, Math.min(cur + innerHeight * LEAD, v));
  const clamp = (v) => Math.max(0, Math.min(limit(), v));
  const busy = () => state.locked || root.classList.contains('lock'); // barrier is in charge

  function inPinned() {
    const vh = innerHeight;
    for (const s of state.scenes) {
      if (s.id === 'barrier') continue;
      const r = s.el.getBoundingClientRect();
      if (r.top <= vh * 0.5 && r.bottom >= vh * 0.5 && s.el.offsetHeight > vh * 1.3) return true;
    }
    return false;
  }

  function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  function tick(now) {
    const dt = Math.max(0, Math.min(now - last, 50)) / 16.667; last = Math.max(last, now);
    if (busy()) { cur = target = expected = pageYOffset; vel = 0; running = false; return; }
    if (touching === false && Math.abs(vel) > 0.4) { target = clamp(lead(target + vel * dt * 0.6)); vel *= Math.pow(0.93, dt); } else if (!touching) vel = 0;
    /* the browser scrolled on its own (a wheel event it would not let us cancel, a scrollbar drag): follow it, never fight it */
    if (phantomUp()) { scrollTo(0, expected); } else if (Math.abs(pageYOffset - expected) > 2.5) { cur = target = expected = pageYOffset; vel = 0; running = false; return; }
    const vh = innerHeight;
    const cap = (jump ? 6 : inPinned() ? PIN_SPEED : FREE_SPEED) * vh * dt;
    let step = (target - cur) * (1 - Math.pow(1 - (touching ? 0.35 : GLIDE), dt));
    if (step > cap) step = cap; else if (step < -cap) step = -cap;
    cur += step;
    if (Math.abs(target - cur) < 0.5) { cur = target; jump = false; }
    if (Math.round(cur) !== Math.round(pageYOffset)) { expected = cur; scrollTo(0, cur); }
    if (cur !== target || touching || Math.abs(vel) > 0.4) requestAnimationFrame(tick); else running = false;
  }

  /* somebody else moved the page (scrollbar drag, anchor jump, barrier auto-scroll): follow */
  addEventListener('scroll', () => {
    if (phantomUp()) { scrollTo(0, expected); } else if (Math.abs(pageYOffset - expected) > 2.5) { cur = target = expected = pageYOffset; vel = 0; }
  }, { passive: true });

  function hasScrollParent(el) {
    if (!(el instanceof Element)) return false;
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) return true;
    }
    return false;
  }

  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || !e.cancelable || busy() || hasScrollParent(e.target)) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    lastWheel = performance.now(); target = clamp(lead(target + e.deltaY * k * 0.8)); wake();
  }, { passive: false });

  /* touch: finger drags the page directly, release keeps a little momentum */
  let ty = 0, tx = 0, tl = 0, tdir = 0;
  addEventListener('touchstart', (e) => {
    if (busy() || e.touches.length !== 1) return;
    ty = e.touches[0].clientY; tx = e.touches[0].clientX; tl = performance.now(); tdir = 0; vel = 0; target = clamp(pageYOffset); cur = pageYOffset;
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (busy() || e.touches.length !== 1) return;
    const y = e.touches[0].clientY, x = e.touches[0].clientX;
    if (!tdir) { if (Math.abs(y - ty) + Math.abs(x - tx) < 6) return; tdir = Math.abs(y - ty) >= Math.abs(x - tx) ? 1 : 2; }
    if (tdir !== 1 || hasScrollParent(e.target)) return;
    if (e.cancelable) e.preventDefault();
    const now = performance.now(), dy = ty - y, dt = Math.max(now - tl, 1);
    vel = vel * 0.6 + (dy / dt * 16.667) * 0.4;
    target = clamp(lead(target + dy)); ty = y; tx = x; tl = now; touching = true; wake();
  }, { passive: false });
  const end = () => { if (touching) { touching = false; wake(); } };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true });

  addEventListener('keydown', (e) => {
    if (busy() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, tag = t && t.tagName;
    if (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(tag) || (t && t.isContentEditable)) return;
    if (document.body.classList.contains('rec')) return;
    const vh = innerHeight; let d = null;
    switch (e.key) {
      case 'ArrowDown': d = 80; break; case 'ArrowUp': d = -80; break;
      case 'PageDown': d = vh * 0.85; break; case 'PageUp': d = -vh * 0.85; break;
      case ' ': if (/^(BUTTON|A|SUMMARY)$/.test(tag)) return; d = (e.shiftKey ? -1 : 1) * vh * 0.85; break;
      case 'Home': target = 0; jump = true; e.preventDefault(); wake(); return;
      case 'End': target = clamp(maxY()); jump = true; e.preventDefault(); wake(); return;
    }
    if (d === null) return;
    e.preventDefault(); target = clamp(target + d); wake();
  });

  /* in-page links (menu, chapter rail) glide instead of teleporting */
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || !state.broken) return;
    const id = a.getAttribute('href').slice(1); const el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault(); target = clamp(el.getBoundingClientRect().top + pageYOffset); jump = true; wake();
  });
}
