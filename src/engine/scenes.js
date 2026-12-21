import { body, rm, cl, ease, $, $$, state } from './core.js';
import { initCoverflow, updateCoverflow } from '../sections/features/coverflow.js';
import { hud } from './hud.js';

/*
 * Scene engine. A .scene is a tall wrapper (height: var(--vh)) with a sticky .pin inside.
 * data-ph="a-b,c-d" lists the beats. For every scene we write on the element:
 *   --p        overall progress 0..1
 *   --s1..--sN eased progress of each beat       (CSS reads these with calc())
 *   .k1..kN    classes once a beat has started
 */
export function initScenes() {
  state.scenes = $$('.scene[data-ph]').map(function (el) {
    return {
      el: el, id: el.id, cover: el.hasAttribute('data-cover'),
      r: el.getAttribute('data-ph').split(',').map(function (t) { var a = t.split('-'); return [parseFloat(a[0]), parseFloat(a[1])]; }),
      lp: -1, cards: null,
    };
  });
  state.scenes.forEach(function (s) { if (s.cover) initCoverflow(s); });
  state.hero = state.scenes[0];
  state.sbar = $('#sbar');
  state.barrier = $('#barrier');
}

function dark(sel, vh) {
  var e = $(sel); if (!e) return false;
  var r = e.getBoundingClientRect(); return r.top < vh * .12 && r.bottom > vh * .12;
}

export function updateScenes() {
  var vh = innerHeight, hero = state.hero, bar = state.barrier;
  state.scenes.forEach(function (s) {
    var el = s.el, rc = el.getBoundingClientRect(), range = el.offsetHeight - vh;
    var p = rm ? 1 : (range > 2 ? cl(-rc.top / range) : (rc.top < vh * .6 ? 1 : 0));
    if (Math.abs(p - s.lp) < .0004) return;
    s.lp = p;
    el.style.setProperty('--p', p.toFixed(4));
    s.r.forEach(function (g, i) {
      var x = cl((p - g[0]) / (g[1] - g[0]));
      el.style.setProperty('--s' + (i + 1), ease(x).toFixed(4));
      el.classList.toggle('k' + (i + 1), x > .02);
    });
  });
  /* header switches to its light-on-dark style over dark sections */
  var bR = bar ? bar.getBoundingClientRect() : null, onWall = !!bR && !state.broken && bR.top < vh * .45 && bR.bottom > vh * .3;
  if (hero) body.classList.toggle('hdr-dark', !rm && (hero.lp < .34 || onWall || dark('#cloud', vh) || dark('#cta', vh) || dark('#demo', vh) || dark('#ch-vs', vh)));
  hud();
  var sbar = state.sbar;
  if (sbar) { var h = document.documentElement.scrollHeight - vh; sbar.style.transform = 'scaleX(' + (h > 0 ? cl(pageYOffset / h) : 0).toFixed(4) + ')'; }
}
