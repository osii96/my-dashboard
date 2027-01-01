'use strict';
/* ---------- the Android app: home screen widget, reminders, saving files. Everything here stays on the phone ---------- */
const PH=(()=>{const A=window.Phone,on=!!(A&&BUILD.live);let lw='',lr='',lt='',tm;const quiet=f=>{try{return f()}catch(e){console.warn(e.message)}};
 const fresh0={habits:()=>`0/${S.habits.length}`,water:()=>`0/${wh().g}`,sleep:()=>'0h',score:()=>'–',gym:()=>P0()};
 /* what the widget shows now, and what it shows once a new day starts */
 const widget=()=>({items:S.wid.filter(k=>WS[k]).map(k=>{const v=String(WS[k][1]());return{l:WS[k][0],v,z:String(fresh0[k]?fresh0[k]():v)}}),bg:S.scene,night:document.body.classList.contains('night'),mid:Math.round(Date.now()+(24-nowH())*36e5)});
 /* the next two weeks of reminders, worked out ahead so the phone can show them with the app closed */
 const plan=()=>{const r=S.rem,o=[];if(!r.on)return o;const h0=nowH(),t=(i,h)=>Math.round(Date.now()+(i*24+h-h0)*36e5),hm2=v=>{const[a,b]=String(v||'9:00').split(':');return+a+ +b/60},put=(i,h,k,x)=>{const m=t(i,h);if(m>Date.now()+6e4)o.push({t:m,k,x})},l=L(),g=wh().g,GD={1:[3],2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,4,5],6:[1,2,3,4,5,6]}[S.gym.days]||[1,3,5],due=dues();
  for(let i=0;i<14;i++){const k=ago(-i),d=D(k),w=d.getDay();
   if(r.water)for(const h of[11,14.5,17.5,20]){if(i)put(i,h,'water','A glass of water?');else if((l.water||0)<cl((h-7.5)/14)*g-1.2)put(0,h,'water',`Time for a glass. You’re at ${l.water||0} of ${g}.`)}
   if(r.diary&&!(i===0&&l.mood))put(i,hm2(r.at),'diary','How was today? Five taps and you’re done.');
   if(r.gym&&GD.includes(w)&&!(i===0&&S.gym.log.some(x=>x.d===k)))put(i,hm2(r.gat),'gym','Workout time. Even the first two lifts count.');
   if(r.bill)for(const x of due)if(x.in===i+1)put(i,10,'bill',`${x.b.n} is due tomorrow, ${rs(x.b.a)}.`);
   if(r.weigh&&w===0&&S.weight.length&&!(i===0&&S.weight.at(-1).d===k))put(i,9,'weigh','Sunday weigh-in. Ten seconds.');
   if(r.save&&S.pay.amt&&d.getDate()===Math.min(S.pay.day||1,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))put(i,10,'save','Payday. Put something aside before you spend any of it?')}
  return o.sort((a,b)=>a.t-b.t)};
 const go1=()=>{const w=quiet(()=>JSON.stringify(widget())),r=quiet(()=>JSON.stringify(plan()));const k=w&&w.replace(/"mid":\d+/,'');if(w&&k!==lw){lw=k;quiet(()=>A.widget(w))}const q=r&&r.replace(/"t":(\d+)\d{5}/g,'$1');if(r&&q!==lr){lr=q;quiet(()=>A.reminders(r))}const c=$('meta[name=theme-color]').content,n=document.body.classList.contains('night');if(c+n!==lt){lt=c+n;quiet(()=>A.theme(c,getComputedStyle(document.body).getPropertyValue('--bg').trim(),n))}};
 const push=(now)=>{if(!on)return;clearTimeout(tm);if(now===true)return go1();tm=setTimeout(go1,700)};
 if(on){window.appBack=()=>{if(dlg.open){close();return 1}if(arr){setArr(false);return 1}if(tab!=='home'){go('home');scrollTo(0,0);return 1}return 0};document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true);else push()});setInterval(()=>{if(!document.hidden)push()},6e4);setTimeout(push,1500)}
 return{on,push,plan,widget,save:async(b,n)=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));A.save(n,btoa(s))},ask:()=>quiet(()=>A.askNotify()),locked:()=>on&&!!quiet(()=>A.locked()),lock:v=>quiet(()=>A.lock(v))}})();
