/* Navexia site behaviour. Progressive enhancement: everything readable without JS. */
(function(){
"use strict";
var d=document, reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||d).querySelector(s);} function $$(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s));}

/* header + menu */
var hdr=$('#hdr'), btn=$('#menu-btn'), nav=$('#nav');
function onScroll(){ if(hdr) hdr.classList.toggle('is-scrolled', window.scrollY>8); }
window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
function closeMenu(){ if(!btn) return; btn.setAttribute('aria-expanded','false'); nav.classList.remove('is-open'); }
if(btn&&nav){
  btn.addEventListener('click',function(){ var o=btn.getAttribute('aria-expanded')==='true'; btn.setAttribute('aria-expanded',String(!o)); nav.classList.toggle('is-open',!o); });
  $$('a',nav).forEach(function(a){ a.addEventListener('click',closeMenu); });
  d.addEventListener('keydown',function(e){ if(e.key==='Escape' && btn.getAttribute('aria-expanded')==='true'){ closeMenu(); btn.focus(); } });
}

/* reveal */
var rvs=$$('.rv');
if('IntersectionObserver' in window && !reduce){
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); },{rootMargin:'0px 0px -8% 0px',threshold:0.08});
  rvs.forEach(function(n){ io.observe(n); });
} else { rvs.forEach(function(n){ n.classList.add('in'); }); }

/* copy buttons */
$$('[data-copy]').forEach(function(b){ if(b.tagName!=='BUTTON') return; b.addEventListener('click',function(){
  var v=b.getAttribute('data-copy'); var done=function(){ var t=b.textContent; b.textContent='Copied'; setTimeout(function(){ b.textContent=t; },1400); };
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(v).then(done,done); } else { done(); }
}); });

/* ---------- Purpose Instrument ---------- */
var pi=$('#pi');
if(pi){
  var CH=[
   ['01','Custom software & websites','A structured interface assembles from modular glass panels.','Internal tools, web applications and accessible websites, built to a written scope.'],
   ['02','AI integration','Connected optical nodes carry a request to a person for approval.','Connectors and assistants inside the systems you already use, with approved data and tools only.'],
   ['03','Workflow automation','Branching fiber pathways route the work; exceptions pause for review.','Routing, reminders and status tracking, with a person at each decision point.'],
   ['04','Document intelligence','Source-linked annotations point to exactly where the gap is.','Extraction and checklist review that flags gaps and links each flag to its place in the source.'],
   ['05','AI strategy & training','Layered knowledge panels align into one shared practice.','Responsible-use workshops built around your team\u2019s real tasks and policies.'],
   ['06','Maintenance & support','A continuous light path keeps delivered systems in good order.','Fixes, small changes and monitoring on a fixed monthly scope.']];
  var cur=0, timer=null, paused=reduce, visible=true, doneT=null;
  var chBtns=$$('.ch'), pauseBtn=$('#pi-pause');
  var capN=$('[data-cap-n]'),capT=$('[data-cap-t]'),capV=$('[data-cap-v]'),capD=$('[data-cap-d]');
  function setCh(i,animate){
    cur=i;
    $$('.rod',pi).forEach(function(n){ n.classList.toggle('is-on', +n.getAttribute('data-i')===i); });
    $$('.fil',pi).forEach(function(n){ n.classList.toggle('is-on', +n.getAttribute('data-i')===i); });
    $$('.pulse',pi).forEach(function(n){ n.classList.toggle('is-on', +n.getAttribute('data-i')===i); });
    $$('.cg',pi).forEach(function(n){ n.classList.toggle('is-on', +n.getAttribute('data-i')===i); });
    chBtns.forEach(function(b){ b.setAttribute('aria-pressed', String(+b.getAttribute('data-i')===i)); });
    capN.textContent=CH[i][0]; capT.textContent=CH[i][1]; capV.textContent=CH[i][2]; capD.textContent=CH[i][3];
    pi.classList.remove('done'); clearTimeout(doneT);
    if(animate && !reduce){ pi.classList.remove('run'); void pi.getBoundingClientRect(); pi.classList.add('run'); doneT=setTimeout(function(){ pi.classList.add('done'); },2400); }
    else { pi.classList.remove('run'); pi.classList.add('done'); }
  }
  function schedule(){ clearTimeout(timer); if(paused||!visible) return; timer=setTimeout(function(){ setCh((cur+1)%6,true); schedule(); },4600); }
  chBtns.forEach(function(b){ b.addEventListener('click',function(){ setCh(+b.getAttribute('data-i'),true); setPaused(true); }); });
  $$('.rod',pi).forEach(function(r){ r.addEventListener('click',function(){ setCh(+r.getAttribute('data-i'),true); setPaused(true); }); r.addEventListener('mouseenter',function(){ if(!paused) return; }); });
  function setPaused(p){ paused=p; if(pauseBtn){ pauseBtn.setAttribute('aria-pressed',String(p)); pauseBtn.setAttribute('aria-label', p?'Play the instrument animation':'Pause the instrument animation'); }
    $$('.sheen,.orbit',pi).forEach(function(n){ n.style.animationPlayState=p?'paused':'running'; }); schedule(); }
  if(pauseBtn) pauseBtn.addEventListener('click',function(){ setPaused(!paused); });
  if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ visible=es[0].isIntersecting; schedule(); }).observe(pi); }
  setPaused(paused);
  setTimeout(function(){ setCh(0,!reduce); schedule(); }, reduce?0:1500);
  /* subtle parallax */
  var wrap=$('#pi-wrap');
  if(wrap && !reduce && window.matchMedia('(pointer:fine) and (min-width:981px)').matches){
    var raf=0; wrap.addEventListener('pointermove',function(e){ var r=wrap.getBoundingClientRect(); var x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      cancelAnimationFrame(raf); raf=requestAnimationFrame(function(){ pi.style.setProperty('--ry',(-7+x*6).toFixed(2)+'deg'); pi.style.setProperty('--rx',(3-y*4).toFixed(2)+'deg'); }); });
    wrap.addEventListener('pointerleave',function(){ pi.style.removeProperty('--ry'); pi.style.removeProperty('--rx'); });
  }
}

/* ---------- Workbench ---------- */
var tabs=$$('.wb-tab'), panels=$$('.wb-panel');
function stageOf(p){ return +(p.getAttribute('data-stage')||1); }
function setStage(p,s){
  p.setAttribute('data-stage',s);
  $$('.rail li',p).forEach(function(li){ var r=+li.getAttribute('data-r'); li.classList.toggle('is-done',r<s); li.classList.toggle('is-now',r===s); });
  $$('.cell',p).forEach(function(c){ var n=+c.getAttribute('data-c'); var cc=$('.cc',c); var on=n<=s; c.classList.toggle('is-wait',!on); c.classList.toggle('is-now',n===s); if(cc){ if(on) cc.removeAttribute('hidden'); else cc.setAttribute('hidden',''); } });
  var run=$('[data-run]',p), st=$('[data-status]',p);
  if(s===1){ run.disabled=false; run.firstChild.nodeValue='Run next step '; st.textContent='Ready. Run the example to start the system step.'; }
  if(s===2){ run.disabled=true; st.textContent='System step running on synthetic data\u2026'; }
  if(s===3){ run.disabled=true; st.textContent='Waiting for a person to approve.'; }
  if(s===4){ run.disabled=false; run.firstChild.nodeValue='Run again '; st.textContent='Approved by a person and handed off.'; }
}
function resetPanel(p){
  p._t && p._t.forEach(clearTimeout); p._t=[];
  $$('ul.steps li',p).forEach(function(li){ li.classList.remove('ok'); });
  var n=$('[data-rvnote]',p); if(n) n.textContent='';
  $$('.find button',p).forEach(function(b){ b.setAttribute('aria-pressed','false'); }); $$('.sl',p).forEach(function(l){ l.classList.remove('hl'); });
  $$('.quiz button',p).forEach(function(b){ b.classList.remove('ok','no'); }); var fb=$('[data-fb]',p); if(fb) fb.textContent='';
  setStage(p,1);
}
function runSystem(p){
  setStage(p,2); var lis=$$('ul.steps li',p), gap=reduce?0:420;
  p._t=p._t||[];
  lis.forEach(function(li,k){ p._t.push(setTimeout(function(){ li.classList.add('ok'); },gap*(k+1))); });
  p._t.push(setTimeout(function(){ setStage(p,3); var a=$('[data-approve]',p); if(a && d.activeElement && d.activeElement.hasAttribute('data-run')) a.focus(); },gap*(lis.length+1)+(reduce?0:200)));
}
panels.forEach(function(p){
  resetPanel(p);
  $('[data-run]',p).addEventListener('click',function(){ var s=stageOf(p); if(s===1) runSystem(p); else if(s===4){ resetPanel(p); runSystem(p); } });
  $('[data-reset]',p).addEventListener('click',function(){ resetPanel(p); });
  $('[data-approve]',p).addEventListener('click',function(){
    var echo=$('[data-echo]',p), ta=$('textarea.draft',p); if(echo&&ta){ echo.textContent='Created in the sample work-order list from the approved text: \u201c'+ta.value.trim().slice(0,160)+'\u201d'; }
    $('[data-rvnote]',p).textContent='Approved by a person.'; setStage(p,4); var r=$('[data-run]',p); r.focus(); });
  $('[data-change]',p).addEventListener('click',function(){ $('[data-rvnote]',p).textContent='Change requested. The system revised the output; it is back for approval.'; });
  /* build mode */
  var app=$('[data-app]',p);
  if(app){
    $$('.seg button',p).forEach(function(b){ b.addEventListener('click',function(){ $$('.seg button',p).forEach(function(x){ x.setAttribute('aria-pressed',String(x===b)); }); app.classList.toggle('is-m',b.getAttribute('data-view')==='m'); }); });
    var nxt=1044, order=['Open','In review','Closed'];
    function bindSt(b){ b.addEventListener('click',function(){ var s=order[(order.indexOf(b.getAttribute('data-s'))+1)%3]; b.setAttribute('data-s',s); b.textContent=s; }); b.setAttribute('aria-label','Status, select to change'); }
    $$('.st',app).forEach(bindSt);
    var add=$('[data-add]',p); if(add) add.addEventListener('click',function(){ if(nxt>1049) return; var tr=d.createElement('tr'); tr.className='new';
      tr.innerHTML='<td>C-'+nxt+'</td><td class="hm">Sample Requester '+String.fromCharCode(64+nxt-1040)+'</td><td class="hm">Records</td><td><button type="button" class="st" data-s="Open">Open</button></td>';
      $('tbody',app).appendChild(tr); bindSt($('.st',tr)); nxt++; if(nxt>1049){ add.disabled=true; } });
  }
  /* documents mode */
  $$('.find button',p).forEach(function(b){ b.addEventListener('click',function(){ var l=b.getAttribute('data-l');
    $$('.find button',p).forEach(function(x){ x.setAttribute('aria-pressed',String(x===b)); });
    $$('.sl',p).forEach(function(s){ s.classList.toggle('hl',s.getAttribute('data-l')===l); }); }); });
  /* training mode */
  var fb=$('[data-fb]',p);
  $$('.quiz button',p).forEach(function(b){ b.addEventListener('click',function(){ $$('.quiz button',p).forEach(function(x){ x.classList.remove('ok','no'); });
    var ok=b.getAttribute('data-ok')==='1'; b.classList.add(ok?'ok':'no');
    fb.textContent= ok ? 'Correct. Names are removed, the tool is asked to organize rather than decide, and a person still checks the checklist.' : 'Not this one. It either puts personal information in the prompt or hands a decision to the tool. Try another.'; }); });
});
function selectTab(i,focus){
  tabs.forEach(function(t,k){ var on=k===i; t.setAttribute('aria-selected',String(on)); t.tabIndex=on?0:-1; if(on&&focus) t.focus(); });
  panels.forEach(function(p,k){ if(k===i) p.removeAttribute('hidden'); else p.setAttribute('hidden',''); });
}
if(tabs.length){
  selectTab(0,false);
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){ selectTab(i,false); });
    t.addEventListener('keydown',function(e){ var k=e.key, n=null; if(k==='ArrowRight'||k==='ArrowDown') n=(i+1)%tabs.length; else if(k==='ArrowLeft'||k==='ArrowUp') n=(i-1+tabs.length)%tabs.length; else if(k==='Home') n=0; else if(k==='End') n=tabs.length-1; if(n!==null){ e.preventDefault(); selectTab(n,true); } });
  });
  $$('[data-mode-link]').forEach(function(a){ a.addEventListener('click',function(){ selectTab(+a.getAttribute('data-mode-link'),false); }); });
}

/* ---------- contact form (composes an email; nothing is sent from the page) ---------- */
$$('[data-inq]').forEach(function(a){ a.addEventListener('click',function(){ var s=$('#f-type'); if(s) s.value=a.getAttribute('data-inq'); }); });
var f=$('#cf');
if(f){
  f.addEventListener('submit',function(e){
    e.preventDefault(); var ok=true, first=null;
    [['f-name','e-name','Enter your name.'],['f-org','e-org','Enter your organization.'],['f-email','e-email','Enter a valid email address.'],['f-type','e-type','Choose a type of inquiry.'],['f-msg','e-msg','Tell us what you are trying to accomplish.']].forEach(function(r){
      var el=d.getElementById(r[0]), er=d.getElementById(r[1]); var bad=!el.value.trim() || (el.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid',String(bad)); if(bad){ el.setAttribute('aria-describedby',r[1]); er.textContent=r[2]; ok=false; if(!first) first=el; } else { el.removeAttribute('aria-describedby'); er.textContent=''; } });
    if(!ok){ first.focus(); $('#cf-status').textContent='Please fix the highlighted fields.'; return; }
    var v=function(id){ return d.getElementById(id).value.trim(); };
    var subj=v('f-type')+' \u2014 '+v('f-org');
    var bodyTxt='Name: '+v('f-name')+'\nOrganization: '+v('f-org')+'\nEmail: '+v('f-email')+'\nInquiry: '+v('f-type')+'\nTimeframe: '+(v('f-time')||'Not specified')+'\n\n'+v('f-msg');
    $('#cf-status').textContent='Opening your email app with the message filled in. Nothing has been sent yet.';
    window.location.href='mailto:navexiateam@gmail.com?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(bodyTxt);
  });
}
})();
