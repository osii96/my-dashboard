/* Keeps the whole app on the device, so it opens with no internet, and swaps in a new version only when every file has arrived and checks out.
   Your saved data is not here: it lives in the browser's own storage and is never touched by this file. */
const META='living-meta',FILES='living-files',ROOT=new URL('./',self.location).href;
const K=n=>new Request(ROOT+'_m/'+n),H=h=>new Request(ROOT+'_h/'+h);
const gm=async n=>{const r=await(await caches.open(META)).match(K(n));return r?r.json():null},pm=async(n,m)=>{const c=await caches.open(META);return m?c.put(K(n),new Response(JSON.stringify(m),{headers:{'content-type':'application/json'}})):c.delete(K(n))};
let act;const active=async()=>act===undefined?act=await gm('active'):act;
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const TY={html:'text/html;charset=utf-8',js:'text/javascript;charset=utf-8',json:'application/json',jpg:'image/jpeg',webp:'image/webp',png:'image/png',woff2:'font/woff2',svg:'image/svg+xml',webmanifest:'application/manifest+json'},ty=p=>TY[p.split('.').pop()]||'application/octet-stream';
const latest=async()=>{const r=await fetch(ROOT+'version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('no version file');const m=await r.json();if(!(m.n>0)||!m.files||!m.files['index.html'])throw Error('bad version file');return m};
const pull=async(p,f)=>{const c=await caches.open(FILES);if(await c.match(H(f[0])))return;for(let i=0;;i++)try{const r=await fetch(ROOT+p+'?h='+f[0].slice(0,12),{cache:'reload'});if(!r.ok)throw Error(p+' '+r.status);const b=await r.arrayBuffer();if(await sha(b)!==f[0])throw Error(p+' does not match');await c.put(H(f[0]),new Response(b,{headers:{'content-type':ty(p)}}));return}catch(e){if(i>=2)throw e;await new Promise(r=>setTimeout(r,600*(i+1)))}};
const many=async(l,on)=>{let i=0,d=0;const w=async()=>{while(i<l.length){const[p,f]=l[i++];await pull(p,f);d++;on&&on(d/l.length)}};await Promise.all([w(),w(),w(),w()])};
/* core files are always kept; pictures only for this kind of screen */
const mine=(p,d)=>!/^art\//.test(p)||!(d==='p'?/(1_[a-z]+\.jpg|s_\w+1\.webp|_d\.\w+)$/:/(0_[a-z]+\.jpg|s_\w+0\.webp|_p\.\w+)$/).test(p);
const have=async()=>new Set((await(await caches.open(FILES)).keys()).map(r=>r.url.split('/').pop()));
const need=async(a,n)=>{const h=await have(),old=a?a.files:{};return Object.entries(n.files).filter(([p,f])=>!h.has(f[0])&&(!/^art\//.test(p)||old[p]&&h.has(old[p][0])))};
const tidy=async()=>{const k=new Set;for(const n of['active','prev','next']){const m=await gm(n);if(m)for(const f of Object.values(m.files))k.add(f[0])}const c=await caches.open(FILES);for(const r of await c.keys())if(!k.has(r.url.split('/').pop()))await c.delete(r)};
const DO={
 async start(m){let a=await active();if(!a){a=await latest();await many(Object.entries(a.files).filter(([p])=>!/^art\//.test(p)));await pm('active',a);act=a}await pm('kind',{d:m.d||'d'});return{n:a.n}},
 async check(){const a=await active(),n=await latest();if(!a||n.n<=a.n)return{};const l=await need(a,n);return{n:n.n,v:n.v,size:l.reduce((s,x)=>s+x[1][1],0),notes:(n.log||[]).filter(x=>x.n>a.n).flatMap(x=>x.notes).slice(0,14)}},
 async get(m,on){const a=await active(),n=await latest();if(!a||n.n<=a.n)throw Error('nothing newer');await many(await need(a,n),on);await pm('next',n);return{n:n.n}},
 async swap(m,on,id){const a=await active(),n=await gm('next');if(!n)throw Error('nothing ready');const h=await have();for(const[p,f]of Object.entries(n.files))if(!/^art\//.test(p)&&!h.has(f[0]))throw Error('missing '+p);await pm('prev',a);await pm('active',n);act=n;await pm('next',null);await tidy();for(const c of await self.clients.matchAll())if(c.id!==id)c.postMessage('switched');return{n:n.n}},
 async back(){const p=await gm('prev');if(!p)throw Error('no earlier version');const a=await active();await pm('active',p);act=p;await pm('prev',null);return{n:p.n,was:a&&a.n}},
 async warm(){const a=await active(),k=(await gm('kind')||{}).d||'d';if(!a)return{};const h=await have();await many(Object.entries(a.files).filter(([p,f])=>!h.has(f[0])&&mine(p,k)));return{}}};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{const m=e.data,o=e.ports[0];if(!m||!DO[m.t]||!o)return;e.waitUntil(DO[m.t](m,p=>o.postMessage({p}),e.source&&e.source.id).then(r=>o.postMessage(r||{}),x=>o.postMessage({err:String(x&&x.message||x)})))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(ROOT))return;let p=decodeURIComponent(u.pathname.slice(new URL(ROOT).pathname.length));if(p===''||p.endsWith('/'))p+='index.html';if(p==='version.json'||p==='sw.js'||p.startsWith('_'))return;
 e.respondWith((async()=>{const a=await active(),f=a&&a.files[p];if(!f)return fetch(e.request);const c=await caches.open(FILES),r=await c.match(H(f[0]));if(r)return r;try{await pull(p,f);return(await c.match(H(f[0])))||fetch(e.request)}catch{return fetch(e.request)}})())});
