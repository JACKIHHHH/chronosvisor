// Guarda el juego entero para jugar sin conexión. VER y LISTA los escribe build_ipad.py
const VER='__VER__',LISTA=__LISTA__,C='chronosvisor-'+VER;
const say=m=>self.clients.matchAll({includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage(m)));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C),all=LISTA.reduce((a,f)=>a+f[1],0);let n=0,last=-1;
 const prev=[];for(const k of await caches.keys())if(k!==C&&k.startsWith('chronosvisor-'))prev.push(await caches.open(k));
 for(const [u,size,h] of LISTA){const key=u+'?h='+h;if(!await c.match(key)){let r=null;for(const p of prev)if(r=await p.match(key))break;if(!r){r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw new Error(u)}await c.put(key,r)}
  n+=size;const p=Math.floor(n/all*100);if(p!==last){last=p;say({t:'pct',v:p})}}
 await say({t:'ok'})})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C&&k.startsWith('chronosvisor-'))await caches.delete(k);await self.clients.claim()})()));
const MAP=new Map(LISTA.map(([u,,h])=>[new URL(u,self.registration.scope).pathname,u+'?h='+h]));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;let p=u.pathname;if(p.endsWith('/'))p+='index.html';const key=MAP.get(p);if(!key)return;
 e.respondWith((async()=>{const r=await(await caches.open(C)).match(key);if(!r)return fetch(e.request);
  // Safari pide el audio por trozos y exige una respuesta 206
  const g=/bytes=(\d+)-(\d*)/.exec(e.request.headers.get('range')||'');if(!g)return r;const b=await r.blob(),a=+g[1],z=g[2]?Math.min(+g[2],b.size-1):b.size-1;
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.size}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})})())});
