/* Navexia workbench motion reel. Every frame is a pure function of time: window.renderAt(t). */
(function(){
"use strict";
var d=document, root=d.getElementById('wb-reel');
if(!root) return;
function $(s,r){return (r||root).querySelector(s);} function $$(s,r){return Array.prototype.slice.call((r||root).querySelectorAll(s));}
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var narrowMQ=window.matchMedia('(max-width:860px)');
var D=12, BEATS=['Messy intake becomes structured, source-checked records.','A clean portal is generated from the verified records.','The system drafts. A person approves. Nothing goes out unreviewed.','Shipped. Verified. Under your control.'];
var SETTLED=[2.7,5.85,8.95,11.4];
var BRIEF='Permit packet checked against 2 sample sources. 1 item flagged for the reviewer. Reply drafted and held.';

/* tokens */
function bez(x1,y1,x2,y2){ function cx(t){return 3*x1*t*(1-t)*(1-t)+3*x2*t*t*(1-t)+t*t*t;} function cy(t){return 3*y1*t*(1-t)*(1-t)+3*y2*t*t*(1-t)+t*t*t;}
  return function(x){ if(x<=0) return 0; if(x>=1) return 1; var lo=0,hi=1,t=x; for(var i=0;i<24;i++){ var v=cx(t); if(Math.abs(v-x)<1e-5) break; if(v<x) lo=t; else hi=t; t=(lo+hi)/2; } return cy(t); }; }
var EASE={enter:bez(.16,1,.3,1),move:bez(.76,0,.24,1),exit:bez(.7,0,.84,0),pop:bez(.34,1.56,.64,1)};
function clamp(x){return x<0?0:(x>1?1:x);}
function prog(t,s,dur){return clamp((t-s)/dur);}

/* nodes */
var stage=$('[data-stage]'), content=$('[data-content]'), cards=$$('[data-card]'), portal=$('[data-portal]'), pview=$('[data-pview]'), pin=$('[data-pin]'), badge=$('[data-badge]');
var brief=$('[data-brief]'), bp=$('[data-bp]'), tva=$('[data-tv-a]'), tvb=$('[data-tv-b]'), ab=$('[data-ab]'), done=$('[data-done]');
var head=$('[data-head]'), l1=$('[data-l1]'), l1t=$('[data-l1t]'), l2=$('[data-l2]'), bar=$('[data-bar]'), cap=$('[data-cap]');
var steps=$$('[data-step]'), playBtn=$('[data-play]'), replayBtn=$('[data-replay]');
var pills=cards.map(function(c){ return {m:$('[data-p="m"]',c), s1:$('[data-p="s1"]',c), s2:$('[data-p="s2"]',c)}; });
var firstText=pills.map(function(p){return p.m.textContent;});
var maxScroll=0, cacheBeat=-1, cacheVer=[], cachePill='', cacheType=-1;

function measure(){ pin.style.transform='none'; maxScroll=Math.max(0,pin.offsetHeight-pview.clientHeight); }

function setPill(el,p,minScale){ /* p 0..1 with overshoot ease */ var e=EASE.pop(p); el.style.opacity=p<=0?0:Math.min(1,p*3); el.style.transform='scale('+(minScale+(1-minScale)*e).toFixed(4)+')'; }

function renderAt(t){
  t=((t%D)+D)%D;
  var narrow=narrowMQ.matches;
  /* global fade between loops */
  var g=Math.min(prog(t,0,.25),1-prog(t,11.6,.4));

  /* beat 1: status cards */
  var cardsOp=1, i, o, st;
  if(narrow) cardsOp=1-prog(t,3.0,.3);
  cards.forEach(function(c,i){
    o=.3*i;
    var en=EASE.move(prog(t,.12+.22*i,.6));
    c.style.opacity=Math.min(1,prog(t,.12+.22*i,.25)*cardsOp);
    c.style.transform='translateY('+((1-en)*26).toFixed(2)+'px)';
    var P=pills[i];
    var ver=t>=2.05+o;
    setPill(P.m,prog(t,.5+o,.4),.55);
    setPill(P.s1,prog(t,1.15+o,.32),.5);
    setPill(P.s2,prog(t,1.55+o,.32),.5);
    if(ver){ var b=prog(t,2.05+o,.35); P.m.style.transform='scale('+(1+.08*Math.sin(Math.PI*b)).toFixed(4)+')'; P.m.style.opacity=1; }
    if(cacheVer[i]!==ver){ cacheVer[i]=ver; P.m.textContent=ver?'VERIFIED \u2713':firstText[i]; P.m.className='pill pm '+(ver?'ok':'amber'); c.classList.toggle('ver',ver); }
  });

  /* beat 2: portal */
  var pe=EASE.enter(prog(t,2.85,.7));
  var pOp=narrow? prog(t,3.25,.35)*(1-prog(t,6.0,.3)) : (.34+.66*pe);
  portal.style.opacity=pOp;
  portal.style.transform='translateY('+(narrow?(1-pe)*22:0).toFixed(2)+'px)';
  pview.style.opacity=pe;
  var sp=EASE.move(prog(t,3.55,1.85));
  pin.style.transform='translateY('+(-sp*maxScroll).toFixed(2)+'px)';
  setPill(badge,prog(t,5.45,.4),.5);

  /* beat 3: action brief */
  var be=EASE.enter(prog(t,6.1,.65));
  var bOp=narrow? be*(1-prog(t,8.95,.3)) : be;
  brief.style.opacity=bOp;
  brief.style.transform='translateY('+((1-be)*30+Math.sin(t*2.2)*3*be).toFixed(2)+'px)';
  var n=Math.floor(BRIEF.length*prog(t,6.75,1.5));
  if(cacheType!==n){ cacheType=n; tva.textContent=BRIEF.slice(0,n); tvb.textContent=BRIEF.slice(n); }
  var press=prog(t,8.1,.3); var pr=Math.sin(Math.PI*press);
  ab.style.transform='scale('+(1-.06*pr).toFixed(4)+')';
  ab.classList.toggle('on',t>=8.2);
  var ap=t>=8.4; 
  var pk=prog(t,8.4,.35);
  bp.style.transform='scale('+(1+.08*Math.sin(Math.PI*pk)).toFixed(4)+')';
  if(cachePill!==(ap?'a':'d')){ cachePill=ap?'a':'d'; bp.textContent=ap?'APPROVED \u2713':'DRAFT'; bp.className='pill rbp '+(ap?'ok':'amber'); }
  done.style.opacity=prog(t,8.6,.3);

  /* beat 4: headline morph */
  var he=prog(t,9,.45)*(1-prog(t,11.6,.4));
  head.style.opacity=he;
  var bl=prog(t,9,.5);
  content.style.filter=bl>0?'blur('+(7*bl).toFixed(2)+'px)':'none';
  content.style.opacity=g*(1-.55*bl);
  var a1=EASE.enter(prog(t,9.4,.5)), out1=EASE.exit(prog(t,10.85,.3));
  l1.style.opacity=a1*(1-out1);
  l1.style.transform='translateY('+(((1-a1)*12)-out1*10).toFixed(2)+'px)';
  l1t.style.setProperty('--k',EASE.move(prog(t,10.25,.4)).toFixed(4));
  var a2=EASE.enter(prog(t,10.9,.5));
  l2.style.opacity=a2;
  l2.style.transform='translateY('+((1-a2)*14).toFixed(2)+'px)';

  /* progress + beat */
  bar.style.width=(t/D*100).toFixed(2)+'%';
  var beat=Math.min(3,Math.floor(t/3));
  if(beat!==cacheBeat){ cacheBeat=beat; cap.textContent=BEATS[beat]; steps.forEach(function(s,k){ if(k===beat) s.setAttribute('aria-current','step'); else s.removeAttribute('aria-current'); }); }
  cur=t;
}
var cur=0;
window.renderAt=renderAt;

/* playback (interactive layer; frames themselves stay pure) */
var playing=false, userPaused=false, visible=false, last=0, raf=0;
function tick(now){ if(!playing) return; var dt=(now-last)/1000; last=now; if(dt>.1) dt=.1; cur+=dt; if(cur>=D) cur-=D; renderAt(cur); raf=requestAnimationFrame(tick); }
function play(){ if(playing||reduce) return; playing=true; last=performance.now(); raf=requestAnimationFrame(tick); label(); }
function pause(){ playing=false; if(raf) cancelAnimationFrame(raf); raf=0; label(); }
function label(){ if(!playBtn) return; playBtn.textContent=playing?'Pause':'Play'; playBtn.setAttribute('aria-label',playing?'Pause the sequence':'Play the sequence'); }
function sync(){ if(visible&&!userPaused&&!d.hidden&&!reduce) play(); else pause(); }

if(playBtn) playBtn.addEventListener('click',function(){ if(playing){ userPaused=true; pause(); } else { userPaused=false; play(); } });
if(replayBtn) replayBtn.addEventListener('click',function(){ userPaused=false; cur=0; renderAt(0); play(); });
steps.forEach(function(b){ b.addEventListener('click',function(){ userPaused=true; pause(); renderAt(SETTLED[+b.getAttribute('data-step')]); }); });
d.addEventListener('visibilitychange',sync);
if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ visible=es[0].isIntersecting; sync(); },{threshold:.3}).observe(stage); } else { visible=true; }

function relayout(){ measure(); renderAt(cur); }
window.addEventListener('resize',relayout);
if(narrowMQ.addEventListener) narrowMQ.addEventListener('change',relayout);
if(d.fonts&&d.fonts.ready) d.fonts.ready.then(relayout);

/* init: ?t= freezes a frame for review and capture */
var q=new URLSearchParams(location.search), qt=parseFloat(q.get('t'));
root.classList.toggle('is-reduced',reduce);
measure();
window.NXReel={duration:D,settled:SETTLED,renderAt:renderAt,play:function(){userPaused=false;play();},pause:function(){userPaused=true;pause();},time:function(){return cur;}};
if(!isNaN(qt)){ userPaused=true; renderAt(qt); }
else if(reduce){ renderAt(SETTLED[0]); }
else { renderAt(0); }
label();
})();
