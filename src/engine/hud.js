import { body, $, $$, state } from './core.js';

/* Chapter HUD (bottom pill) + side rail. Chapters are the sections listed in CH, in page order. */
let hudFn = function () {};
export const hud = () => hudFn();

export function initHud() {
  var CH=[['intro','Welcome'],['problem','The problem'],['barrier','The turning point'],['demo','See it live'],['cloud','Anywhere access'],['repairs','Repairs'],['features','Everything inside'],['ch-vs','Before vs after'],['ch-who','Who it is for'],['ch-steps','Getting started'],['pricing','Pricing'],['faq','Questions'],['cta','Start today']]
    .map(function(c,i){return {id:c[0],name:c[1],n:i+1,el:document.getElementById(c[0])}}).filter(function(c){return c.el});
  CH.forEach(function(c,i){c.n=i+1;var ey=$('.ey',c.el);if(ey&&!$('.cn',ey)){var b=document.createElement('span');b.className='cn';b.textContent=('0'+c.n).slice(-2);ey.insertBefore(b,ey.firstChild)}});
  var hudEl=document.createElement('div');hudEl.id='hud';hudEl.setAttribute('aria-hidden','true');
  hudEl.innerHTML='<b class="hn"></b><span class="hl"></span><em class="hx"></em>';body.appendChild(hudEl);
  var railEl=document.createElement('nav');railEl.id='rail';railEl.setAttribute('aria-label','Chapters');
  railEl.innerHTML=CH.map(function(c){return '<a href="#'+c.id+'"><i></i><span>'+('0'+c.n).slice(-2)+' · '+c.name+'</span></a>'}).join('');body.appendChild(railEl);
  var hn=$('.hn',hudEl),hl=$('.hl',hudEl),hx=$('.hx',hudEl),rails=$$('a',railEl),curCh=-1;
  function hudInner(){
    var vh=innerHeight,k=0;
    for(var i=0;i<CH.length;i++){if(CH[i].el.getBoundingClientRect().top<=vh*.5)k=i}
    var c=CH[k],nx=CH[k+1],r=c.el.getBoundingClientRect(),dk=(c.id==='cloud'||c.id==='cta'||c.id==='demo'||c.id==='ch-vs'||(c.id==='barrier'&&!state.broken)||(c.id==='intro'&&state.hero.lp<.7))&&r.bottom>vh*.3;
    hudEl.classList.toggle('dk',dk);railEl.classList.toggle('dk',dk);
    var show=pageYOffset>vh*.12;hudEl.classList.toggle('on',show);railEl.classList.toggle('on',show);
    if(k!==curCh){curCh=k;hn.textContent=('0'+c.n).slice(-2)+' / '+('0'+CH.length).slice(-2);hl.textContent=c.name;hx.textContent=nx?'Next: '+nx.name:'';
      rails.forEach(function(a,i){a.classList.toggle('on',i===k)})}
  }
  hudFn = hudInner;
}
