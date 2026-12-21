import { $, small } from '../../engine/core.js';

/* Sizes the laptop + phone rig to the stage (desktop: one scale factor; phones: laptop/phone factors). */
export function fitDemo() {
  var stage = $('.stage3d'), rig = $('.rig'), dm = $('.demo3d');
  if (!stage || !dm) return;
  var w = stage.clientWidth, h = stage.clientHeight, lap = $('.lap', dm);
  if (!small()) {
    rig.style.setProperty('--fit', Math.max(Math.min(w / 1680, h / 925, 1), .2).toFixed(3)); return;
  }
  /* phones: laptop fitted to the full width, phone tucked under its right edge. nothing is ever cropped */
  var lf = Math.min((w - 10) / 954, .75), lh = (lap ? lap.offsetHeight : 560) + 30, y = lh * lf + 18;
  var pf = Math.max(Math.min(.55, (h - y - 14) / 880, (w * .46) / 440), .2),
    pfb = Math.max(Math.min((h - 14) / 880, (w - 36) / 440, .95), pf);
  dm.style.setProperty('--lf', lf.toFixed(3)); dm.style.setProperty('--pf', pf.toFixed(3)); dm.style.setProperty('--pfb', pfb.toFixed(3));
  dm.style.setProperty('--py', (y - 6).toFixed(0) + 'px'); dm.style.setProperty('--px', (w / 2 - w * .03 - 440 * pf / 2).toFixed(0) + 'px');
}
