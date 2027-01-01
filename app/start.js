'use strict';
/* ---------- start ---------- */
const moved0=turn();paintTheme();nav();grid();head();boot();document.fonts?.ready.then(()=>{$$('.card').forEach(c=>{if(c._r&&!c.classList.contains('gt'))foldUp(c,c.dataset.k)});render('day')});requestAnimationFrame(()=>{isUp=true;if(!RM)$$('.card').slice(0,8).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(56px) scale(.97)'},{opacity:1,transform:'none'}],{duration:900,delay:200+i*70,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}))});
let dayK=today();setInterval(()=>{if(document.hidden)return;if(today()!==dayK){dayK=today();const m=turn();if(m)paintTheme();grid();send(stage());if(m)turnSay();DB.day(S)}render('world');const ae=document.activeElement;if(!ae||!ae.closest('[data-k=tasks]'))render('tasks');head();paintTheme();send({t:'set',...light()});live()},60e3);focusRun();setTimeout(nudge,6e3);setTimeout(()=>{live();nudge();setInterval(()=>{live();nudge()},60e3)},60e3-Date.now()%60e3+50);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(HELLO&&Date.now()-HELLO.t>18e5)HELLO=null;if(today()!==dayK){dayK=today();dv=0;const m=turn();if(m)paintTheme();grid();send(stage());if(m)turnSay();DB.day(S)}live();head();paintTheme();send({t:'set',...light()})}});

/* the same dashboard open twice: the newest change wins in both */
let _oth=0;DB.other(()=>{if(_oth)return;const put=()=>{if(dlg.open){_oth=setTimeout(put,400);return}_oth=0;const n=DB.adopt(S);if(!n)return;const f=fresh();for(const k in f)if(n[k]===undefined)n[k]=f[k];S=n;turn();paintTheme();nav();grid();head();send(stage())};put()},()=>{if(!_w)return false;saveNow();return true});
setTimeout(()=>{if(DB0.from)toast(`Your last save was damaged, so the copy from ${new Date(DB0.from).toLocaleDateString('en-GB',{day:'numeric',month:'long'})} is open`);else if(DB0.lost)toast('The last save could not be read. If you have an export file, import it in Settings.');else if(moved0)turnSay();DB.day(S);UP.ok()},2600);
SY.boot();
