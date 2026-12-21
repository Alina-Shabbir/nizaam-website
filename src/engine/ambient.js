import { root, body, rm, $$ } from './core.js';

/* Page-wide atmosphere: vignette + opening letterbox, pausing off-screen animations, mouse parallax. */
export function initAmbient() {

  /* ---------------- cinema layer: film grain, vignette, opening letterbox ---------------- */
  if(!rm){
    ['film','vig'].forEach(function(id){var d=document.createElement('div');d.id=id;d.setAttribute('aria-hidden','true');body.appendChild(d)});
    root.classList.add('intro-bars');setTimeout(function(){root.classList.remove('intro-bars')},2300);
  }
  /* pause every decorative animation that is not on screen (keeps scrolling smooth) */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('off',!e.isIntersecting)})},{rootMargin:'80px'});
    $$('.hbg,.ambl,.il,.vs-badge,.cta-art').forEach(function(n){io.observe(n)});
  }
  /* gentle mouse parallax (desktop) */
  if(!rm&&matchMedia('(pointer:fine)').matches){
    var mt=false,mx=0,my=0;
    addEventListener('pointermove',function(e){mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;
      if(!mt){mt=true;requestAnimationFrame(function(){mt=false;root.style.setProperty('--mx',mx.toFixed(3));root.style.setProperty('--my',my.toFixed(3))})}},{passive:true});
  }
}
