import { body, rm, cl, ease, $$ } from './core.js';

/*
 * .sx = per-element scroll scrubbing for sections that are NOT pinned scenes.
 * Each section file exports its own `sx` list: [selector, {rx, ry, dx, dz, oy}].
 * The engine sets --q (enter) / --x (exit) / --o (distance from screen centre) on every match;
 * the CSS (engine.css, ".sx") turns those into 3D transforms.
 */
let measureFn = function () {};
let updateFn = function () {};
export const measure = () => measureFn();
export const updateSx = () => updateFn();

export function initSx(SX) {
  var sx = [];
  /* headline words: split so each word can fly in on its own (3D, scroll-scrubbed) */
  $$('.sec2 h2').forEach(function(h){
    if(h.closest('.scene')||h.getAttribute('data-sp'))return;h.setAttribute('data-sp','1');
    var t=h.textContent.trim().split(/\s+/);h.textContent='';
    t.forEach(function(w,i){var s=document.createElement('span');s.className='wd';s.style.setProperty('--i',i);s.textContent=w;h.appendChild(s);if(i<t.length-1)h.appendChild(document.createTextNode(' '))});
    h.style.setProperty('--n',t.length)});
  
  SX.forEach(function(r){$$(r[0]).forEach(function(n){
    if(n.closest('.scene'))return;
    var o=r[1],i=sx.filter(function(e){return e.el===n})[0];
    if(!i){i={el:n,lag:0};
      var sibs=n.parentNode?[].indexOf.call(n.parentNode.children,n):0;i.lag=0;
      n.classList.add('sx');sx.push(i)}
    if(o.oy)n.style.setProperty('--oy',o.oy);if(o.rx)n.style.setProperty('--rx',o.rx);if(o.ry)n.style.setProperty('--ry',o.ry);if(o.dx)n.style.setProperty('--dx',o.dx);if(o.dz)n.style.setProperty('--dz',o.dz);
  })});
  /* measure un-transformed positions once (and after layout changes) so the effect never feeds back into itself */
  function measure_(){
    body.classList.add('nosx');var y=pageYOffset;
    sx.forEach(function(i){var r=i.el.getBoundingClientRect();i.top=r.top+y;i.h=r.height;i.lq=-1;i.lx=-1;i.lo=-9});
    body.classList.remove('nosx');
  }
  function updateSx_(){
    var vh=innerHeight,y=pageYOffset;
    for(var k=0;k<sx.length;k++){var i=sx[k];
      if(rm)continue;
      var top=i.top-y;
      if(top>vh*1.4||top+i.h<-vh*.4){var q0=top>0?0:1,x0=top>0?0:1;if(i.lq===q0&&i.lx===x0)continue;i.lq=q0;i.lx=x0;i.el.style.setProperty('--q',q0);i.el.style.setProperty('--x',x0);continue}
      var W=Math.min(i.h+24,vh*.5),q=ease(cl((vh-top)/W)),x=ease(cl((vh*.26-(top+i.h))/(vh*.26)));
      var oo=(top+i.h/2-vh/2)/(vh/2);oo=oo<-1.3?-1.3:oo>1.3?1.3:oo;if(Math.abs(oo-i.lo)>.012){i.lo=oo;i.el.style.setProperty('--o',oo.toFixed(3))}
      if(Math.abs(q-i.lq)>.002||Math.abs(x-i.lx)>.002){i.lq=q;i.lx=x;i.el.style.setProperty('--q',q.toFixed(3));i.el.style.setProperty('--x',x.toFixed(3))}
    }
  }
  measureFn = measure_; updateFn = updateSx_;
}
