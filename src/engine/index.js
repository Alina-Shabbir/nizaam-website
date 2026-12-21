import { root, body, $, $$ } from './core.js';
import { initScenes, updateScenes } from './scenes.js';
import { initHud } from './hud.js';
import { initSx, measure, updateSx } from './sx.js';
import { initAmbient } from './ambient.js';
import { initSmooth } from './smooth.js';
import { initBarrier } from '../sections/barrier/barrier.js';
import { fitDemo } from '../sections/demo/demo-fit.js';

/* Boots the whole scroll engine. `sxRows` = the per-section .sx lists collected in sections/index.js */
export function startEngine(sxRows) {
  /* <img data-clone="id"> copies another image's src */
  $$('img[data-clone]').forEach(function (i) { var s = document.getElementById(i.getAttribute('data-clone')); if (s) i.src = s.src; });
  /* one logo source reused everywhere */
  var lg = $('header.site .logo img');
  if (lg) $$('img[data-logo]').forEach(function (i) { i.src = lg.src; });

  initScenes();
  initHud();
  initSx(sxRows);
  initBarrier();
  initAmbient();
  initSmooth();

  var tick = false;
  function frame() { tick = false; updateScenes(); updateSx(); }
  function req() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { fitDemo(); measure(); req(); });
  addEventListener('load', function () { measure(); req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); req(); });
  document.addEventListener('toggle', function () { measure(); req(); }, true);
  fitDemo(); measure(); updateScenes(); updateSx();
  setTimeout(function () { measure(); req(); }, 900);
}
