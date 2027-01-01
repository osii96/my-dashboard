'use strict';
/* ---------- your data: saved apart from the app itself, checked when read, and copied before anything risky ---------- */
const DB=(()=>{const K='living-1',B='living-bk',get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}},del=k=>{try{localStorage.removeItem(k)}catch{}};
 let last=null,warned=false;
 const read=t=>{try{const s=JSON.parse(t);return s&&typeof s==='object'&&!Array.isArray(s)&&+s.v>=1&&(Array.isArray(s.habits)||s.log&&typeof s.log==='object')?s:null}catch{return null}};
 const copies=()=>{try{const a=JSON.parse(get(B)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.s):[]}catch{return[]}};
 /* keep the last 3 daily copies and the last 3 made before an update or a restore */
 const copy=(why,t=get(K))=>{if(!read(t))return false;let a=[{why,ts:Date.now(),s:t},...copies()],d=0,o=0;a=a.filter(x=>x.why==='day'?d++<3:o++<3);while(a.length&&!put(B,JSON.stringify(a)))a.pop();return a.length>0};
 const load=()=>{const t=get(K);last=t;if(t==null)return{s:null};const s=read(t);if(s)return{s};put('living-broken',t);for(const c of copies()){const q=read(c.s);if(q)return{s:q,from:c.ts}}return{s:null,lost:1}};
 /* two open copies: keep what each of them changed since the last save they shared (b), item by item */
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ob=x=>x&&typeof x==='object'&&!Array.isArray(x),idk=(...L)=>['id','d'].find(k=>L.every(l=>l.every(x=>ob(x)&&x[k]!=null)&&new Set(l.map(x=>x[k])).size===l.length));
 const merge=(b,m,t)=>{if(eq(m,b)||eq(m,t))return t;if(eq(t,b))return m;if(ob(m)&&ob(t)){const o={},B=ob(b)?b:{};for(const k of new Set([...Object.keys(t),...Object.keys(m)])){if(!(k in m)){if(!(k in B)||!eq(t[k],B[k]))o[k]=t[k]}else if(!(k in t)){if(!(k in B)||!eq(m[k],B[k]))o[k]=m[k]}else o[k]=merge(B[k],m[k],t[k])}return o}
  if(Array.isArray(m)&&Array.isArray(t)){const B=Array.isArray(b)?b:[],k=idk(B,m,t);if(!k){if(m.length>=B.length&&eq(m.slice(0,B.length),B)&&t.length>=B.length&&eq(t.slice(0,B.length),B))return[...t,...m.slice(B.length)];return m}const M=new Map(m.map(x=>[x[k],x])),T=new Map(t.map(x=>[x[k],x])),Q=new Map(B.map(x=>[x[k],x])),o=[];for(const[i,x]of T){if(M.has(i))o.push(merge(Q.get(i),M.get(i),x));else if(!Q.has(i)||!eq(x,Q.get(i)))o.push(x)}for(const[i,x]of M)if(!T.has(i)&&(!Q.has(i)||!eq(x,Q.get(i))))o.push(x);return o}return m};
 let heard=null;
 const save=s=>{s.ts=Date.now();let t=JSON.stringify(s);const c=get(K);if(c!==last&&last&&c){const n=read(c),b=read(last);if(n&&b){const g=merge(b,JSON.parse(t),n);t=JSON.stringify(g);if(heard)setTimeout(()=>heard(JSON.parse(t)))}}if(put(K,t)){last=t;warned=false;return true}/* no room left: older copies give way to today's entries */const a=copies();while(a.length){a.pop();a.length?put(B,JSON.stringify(a)):del(B);if(put(K,t)){last=t;return true}}if(!warned){warned=true;typeof toast==='function'&&toast('This browser is out of space, so the last change isn’t saved. Export your data in Settings.')}return false};
 const flush=s=>{const t=JSON.stringify(s);if(t!==last&&get(K)===last&&put(K,t))last=t};
 const day=(s,k)=>{if(s.sample)return;const c=copies().find(x=>x.why==='day');if(!c||new Date(c.ts).toDateString()!==new Date().toDateString())copy('day')};
 const other=(f,busy)=>{heard=f;const go=()=>{const t=get(K);if(t===last||t==null)return;if(busy())return;const s=read(t);if(s){last=t;f(s)}};addEventListener('storage',e=>{if(e.key===K)go()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)go()})};
 const sum=s=>({days:Object.values(s.log||{}).filter(x=>Object.keys(x).length).length,tasks:(s.tasks||[]).length,tx:(s.tx||[]).length,goals:(s.goals||[]).length,habits:(s.habits||[]).length,games:(s.games||[]).length,sets:(s.gym?.log||[]).length});
 return{K,get,put,del,read,copies,copy,load,save,flush,day,other,sum,merge}})();
