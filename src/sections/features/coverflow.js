import { $, $$, ease, rm } from '../../engine/core.js';

/*
 * Features: an auto-playing "film" of 3D cards.
 * It runs on its own clock (not on scroll). The reader can pause, step back and forward, or click a card.
 * Autoplay only runs while the section is on screen and the tab is visible.
 */
const DWELL = 700;    /* ms each feature stays on screen */
const MOVE = 1000;    /* ms the cards take to glide to the next one */

export function initCoverflow(s) {
  s.cards = $$('.cf>.fc', s.el);
  s.cnt = $('.cf-count b', s.el);
  s.bar = $('.cf-count i', s.el);
  var n = s.cards.length, idx = 0, pos = 0, from = 0, to = 0, t0 = 0, moving = false,
    playing = !rm, userPaused = false, visible = false, dwell = 0, last = 0, raf = 0;
  var pp = $('.cf-pp', s.el), prev = $('.cf-prev', s.el), next = $('.cf-next', s.el), wrap = $('.cf', s.el);

  function paint(cur) {
    s.cards.forEach(function (c, i) {
      var d = i - cur;
      /* the loop wraps, so the nearest copy of every card is the one that is drawn */
      d = d - Math.round(d / n) * n;
      var a = Math.abs(d);
      c.style.setProperty('--pos', d.toFixed(3));
      c.style.setProperty('--a', a.toFixed(3));
      c.style.setProperty('--c', (d < -1 ? -1 : d > 1 ? 1 : d).toFixed(3));
      c.style.zIndex = 100 - Math.round(a * 10);
      c.setAttribute('aria-hidden', a > .5 ? 'true' : 'false');
    });
    var k = ((Math.round(cur) % n) + n) % n;
    if (s.cnt) s.cnt.textContent = ('0' + (k + 1)).slice(-2) + ' / ' + ('0' + n).slice(-2);
  }
  function go(i, instant) {
    from = pos; to = Math.round(pos) + (((i - Math.round(pos)) % n + n + n / 2) % n - n / 2);
    idx = ((i % n) + n) % n; dwell = 0;
    if (instant || rm) { pos = to; paint(pos); return; }
    t0 = performance.now(); moving = true; kick();
  }
  function step(d) { go(Math.round(to) + d + 0, false); }
  function setPlaying(v) {
    playing = v; if (pp) { pp.classList.toggle('is-paused', !v); pp.setAttribute('aria-pressed', String(!v)); pp.setAttribute('aria-label', v ? 'Pause slideshow' : 'Play slideshow'); }
    dwell = 0; if (v) kick();
  }
  function tick(now) {
    raf = 0;
    var dt = Math.min(now - (last || now), 60); last = now;
    if (moving) {
      var k = Math.min((now - t0) / MOVE, 1); pos = from + (to - from) * ease(k); paint(pos);
      if (k >= 1) { moving = false; pos = to; }
    } else if (playing && visible && !document.hidden && !wrap.matches(':hover')) {
      dwell += dt;
      if (s.bar) s.bar.style.setProperty('--p', Math.min(dwell / DWELL, 1).toFixed(3));
      if (dwell >= DWELL) { step(1); return; }
    }
    if (moving || (playing && visible)) raf = requestAnimationFrame(tick); else last = 0;
  }
  function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }

  if (pp) pp.addEventListener('click', function () { userPaused = playing; setPlaying(!playing); });
  if (prev) prev.addEventListener('click', function () { step(-1); });
  if (next) next.addEventListener('click', function () { step(1); });
  s.cards.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== idx) go(i); }); });
  s.el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });
  /* swipe on phones */
  var sx0 = null;
  wrap.addEventListener('touchstart', function (e) { sx0 = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', function (e) { if (sx0 === null) return; var dx = e.changedTouches[0].clientX - sx0; sx0 = null; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); }, { passive: true });
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting && en[0].intersectionRatio > .35; if (visible) kick(); }, { threshold: [0, .35, .6] }).observe(s.el);
  document.addEventListener('visibilitychange', kick);
  setPlaying(playing); go(0, true);
}

export function updateCoverflow() { /* self-driven: nothing to do on scroll */ }
