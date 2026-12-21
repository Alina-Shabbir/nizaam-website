import { root, rm, $, state } from '../../engine/core.js';
import html from './barrier.html?raw';
import './barrier.css';

/*
 * THE BARRIER. A green wall that is plain until clicked. On click it cracks into glass shards,
 * falls away, Nizaam rises from below and the page glides on to the next chapter.
 * Scrolling is locked at the wall until it is broken.
 */
export default { id: 'barrier', html, sx: [] };

export function initBarrier() {
  var bar = state.barrier, barS = state.scenes.filter(function (s) { return s.id === 'barrier'; })[0];
  var shards=[],wall,btn,flash,lockY=0;
  function barrierY(){return barS.el.getBoundingClientRect().top+pageYOffset}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function buildShards(){
    var port=innerWidth<innerHeight,COLS=port?5:9,ROWS=port?8:6,pts=[],tris=[];
    for(var j=0;j<=ROWS;j++){pts[j]=[];for(var i=0;i<=COLS;i++){var x=i/COLS*100,y=j/ROWS*100;if(i>0&&i<COLS)x+=rnd(-4.2,4.2)*(9/COLS);if(j>0&&j<ROWS)y+=rnd(-5.5,5.5)*(6/ROWS);pts[j][i]=[x,y]}}
    for(j=0;j<ROWS;j++)for(i=0;i<COLS;i++){var a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i],d=pts[j+1][i+1];
      if(Math.random()<.5){tris.push([a,b,d]);tris.push([a,d,c])}else{tris.push([a,b,c]);tris.push([b,d,c])}}
    var frag=document.createDocumentFragment(),svgl='';
    tris.forEach(function(t){
      var xs=t.map(function(p){return p[0]}),ys=t.map(function(p){return p[1]});
      var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),w=x1-x0,h=y1-y0;
      var d=document.createElement('div');d.className='shard';
      d.style.cssText='left:'+x0+'%;top:'+y0+'%;width:'+w+'%;height:'+h+'%;clip-path:polygon('+t.map(function(p){return ((p[0]-x0)/w*100).toFixed(2)+'% '+((p[1]-y0)/h*100).toFixed(2)+'%'}).join(',')+');background:linear-gradient('+Math.round(rnd(110,250))+'deg,hsl(158 '+Math.round(rnd(52,66))+'% '+Math.round(rnd(13,19))+'%),hsl(160 '+Math.round(rnd(48,60))+'% '+Math.round(rnd(21,30))+'%))';
      var cx=(t[0][0]+t[1][0]+t[2][0])/3,cy=(t[0][1]+t[1][1]+t[2][1])/3;
      d.style.transformOrigin=(((cx-x0)/w)*100).toFixed(1)+'% '+(((cy-y0)/h)*100).toFixed(1)+'%';
      /* where this shard starts when the wall is being assembled by scrolling */
      var s={el:d,cx:cx,cy:cy};
      shards.push(s);frag.appendChild(d);
      svgl+='<line x1="'+t[0][0]+'%" y1="'+t[0][1]+'%" x2="'+t[1][0]+'%" y2="'+t[1][1]+'%"/><line x1="'+t[1][0]+'%" y1="'+t[1][1]+'%" x2="'+t[2][0]+'%" y2="'+t[2][1]+'%"/>';
    });
    wall.insertBefore(frag,wall.firstChild);
    var sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','b-cracks');sv.innerHTML=svgl;wall.insertBefore(sv,$('.b-copy',wall));
  }
  function unlock(){state.locked=false;root.classList.remove('lock');root.classList.remove('lbx')}
  function shatter(cx,cy,instant){
    if(state.broken)return;state.broken=true;bar.classList.add('broken');
    if(instant||rm){bar.classList.add('instant');wall.classList.add('gone');unlock();return}
    buildShards();wall.classList.add('faceted');root.classList.add('lbx');flash.style.left=cx+'px';flash.style.top=cy+'px';flash.classList.add('on');wall.classList.add('shake');
    var W=wall.clientWidth,H=wall.clientHeight,fx=cx/W*100,fy=cy/H*100;
    shards.forEach(function(s){
      var dx=s.cx-fx,dy=s.cy-fy,dist=Math.sqrt(dx*dx+dy*dy)||1,n=Math.min(dist/80,1.2);
      s.el.style.transition='transform 1.5s cubic-bezier(.55,0,.95,.45) '+(.22+n*.28+Math.random()*.12).toFixed(2)+'s,opacity 1s ease-in '+(.8+n*.28).toFixed(2)+'s';
      s.el.dataset.f=[dx*rnd(9,17),dy*rnd(5,10)+rnd(500,1100),rnd(150,700),rnd(-200,200),rnd(-200,200),rnd(-120,120)].join(',');
    });
    setTimeout(function(){wall.classList.remove('shake');wall.classList.add('go');
      shards.forEach(function(s){var f=s.el.dataset.f.split(',');s.el.style.transform='translate3d('+f[0]+'px,'+f[1]+'px,'+f[2]+'px) rotateX('+f[3]+'deg) rotateY('+f[4]+'deg) rotateZ('+f[5]+'deg)';s.el.style.opacity=0})},300);
    setTimeout(function(){wall.classList.add('gone');shards.forEach(function(s){s.el.style.display='none'})},3100);
    /* scrolling stays state.locked until the wall has fallen and Nizaam has risen */
    setTimeout(unlock,3000);
    /* then carry the visitor on to the next chapter by itself (any touch / wheel / key cancels it) */
    setTimeout(advance,3200);
  }
  var advCancel=false;
  function advance(){
    var nx=$('#demo');if(!nx||advCancel)return;
    var y0=pageYOffset,y1=nx.getBoundingClientRect().top+y0;if(y0>y1-40)return;
    var t0=performance.now(),D=2800;state.locked=true;root.classList.add('lock');
    (function step(t){
      if(advCancel){unlock();return}
      var k=Math.min((t-t0)/D,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo(0,y0+(y1-y0)*e);
      if(k<1)requestAnimationFrame(step);else unlock()
    })(t0);
  }
  ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){addEventListener(ev,function(){if(state.broken&&performance.now()>0)advCancel=true},{passive:true,capture:true})});
  if(bar&&barS){
    wall=$('#wall');btn=$('#breakBtn');flash=$('.b-flash',bar);
    btn.addEventListener('click',function(e){advCancel=false;var r=wall.getBoundingClientRect();shatter((e.clientX-r.left)||r.width/2,(e.clientY-r.top)||r.height/2)});
    function guard(){
      if(state.broken)return;
      var ly=barrierY(),y=pageYOffset;
      if(y>ly+1){scrollTo(0,ly);y=ly}
      if(y>=ly-3&&!state.locked){state.locked=true;root.classList.add('lock')}
    }
    addEventListener('scroll',guard,{passive:true});
    ['wheel','touchmove'].forEach(function(ev){addEventListener(ev,function(e){if(state.locked&&e.cancelable)e.preventDefault()},{passive:false})});
    ['wheel','touchmove','keydown'].forEach(function(ev){addEventListener(ev,function(e){
      if(!state.locked)return;if(ev==='keydown'&&[32,33,34,35,36,38,40].indexOf(e.keyCode)<0)return;
      btn.classList.remove('nudge');void btn.offsetWidth;btn.classList.add('nudge')},{passive:true})});
    /* nav / anchor links that jump past the barrier simply open it first */
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||state.broken)return;
      var t=$(a.getAttribute('href'));if(t&&t.getBoundingClientRect().top+pageYOffset>barrierY()+10)shatter(0,0,true)
    },true);
    if(rm){state.broken=true;bar.classList.add('broken','instant');wall.classList.add('gone')}
  }
}
