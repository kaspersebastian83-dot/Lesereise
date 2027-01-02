/* Funkels Lesereise: lets the game start without internet.
   It only looks after the page itself, two small lists and the painted figures (Ehfje and her family, one file). Recordings never pass through here; downloaded ones are kept and
   played by the page (see OFFLINE in index.html).
   The rule is "internet first": with a connection the newest version always comes from the server. The stored copy is used only
   when there is no connection or the server takes too long; the fresh copy is then still fetched and stored for the next start. */
const KERN='lesereise-kern-1', PAGE='./', LISTS=['audio/manifest.json','audio/offline.json','figuren/figuren.json'];
const WAIT_HEAD=5000, WAIT_ALL=20000;           // ms until the stored copy is used: no answer at all / answer not complete
const abs=u=>new URL(u,self.registration.scope).href;

/* fetch past the browser's own cache, only accept a complete, real answer, then store it */
const running={};           // a request that hangs would block the next one for the same address, so a new one ends it
async function fresh(u,onHead){
  if(running[u]) running[u].abort();
  const ac=running[u]=new AbortController(), giveUp=setTimeout(()=>ac.abort(),120000);
  try{ return await load(u,ac.signal,onHead); } finally{ clearTimeout(giveUp); if(running[u]===ac) delete running[u]; }
}
async function load(u,signal,onHead){
  const r=await fetch(abs(u),{cache:'no-cache',credentials:'same-origin',signal});
  if(!r.ok||(u===PAGE&&!/text\/html/.test(r.headers.get('content-type')||''))) throw new Error('HTTP '+r.status);
  if(onHead) onHead();
  const body=await r.arrayBuffer(), h=new Headers(r.headers); ['content-encoding','content-length'].forEach(k=>h.delete(k));
  const make=()=>new Response(body,{status:200,headers:h}), c=await caches.open(KERN), old=await c.match(abs(u));
  let changed=false; if(old){ const a=new Uint8Array(await old.arrayBuffer()), b=new Uint8Array(body); changed=a.length!==b.length||a.some((x,i)=>x!==b[i]); }
  try{ if(!old||changed) await c.put(abs(u),make()); }catch(e){}                 // storage full: still play
  return {res:make(),changed};
}
async function answer(e,u){
  const old=await (await caches.open(KERN)).match(abs(u));
  let head=false, late=false; const f=fresh(u,()=>{ head=true; });
  /* the stored copy was shown, but the server had something newer: tell the page, it reloads while nobody plays yet */
  e.waitUntil(f.then(x=>{ if(late&&x.changed&&u===PAGE) return tell(); }).catch(()=>{}));
  if(!old) return (await f).res;
  const t0=Date.now(), slow=new Promise(ok=>{ const t=setInterval(()=>{ const d=Date.now()-t0; if(d>WAIT_ALL||(!head&&d>WAIT_HEAD)){ clearInterval(t); ok(null); } },250); f.then(()=>clearInterval(t),()=>clearInterval(t)); });
  const x=await Promise.race([f,slow]).catch(()=>null);
  if(x) return x.res;
  late=true; return old;
}
async function tell(){ (await self.clients.matchAll({type:'window',includeUncontrolled:true})).forEach(c=>c.postMessage('neu')); }

self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(fresh(PAGE).then(()=>Promise.allSettled(LISTS.map(u=>fresh(u))))); });
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith('lesereise-kern-')&&k!==KERN) await caches.delete(k);
  await self.clients.claim(); })()));
self.addEventListener('message',e=>{ if(e.data==='pruefen') e.waitUntil(fresh(PAGE).then(x=>x.changed&&tell()).catch(()=>{})); });
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url); u.search=''; u.hash='';
  if(e.request.mode==='navigate'&&(u.href===abs(PAGE)||u.href===abs('index.html'))) return e.respondWith(answer(e,PAGE));
  const l=LISTS.find(x=>abs(x)===u.href); if(l) e.respondWith(answer(e,l));
});
