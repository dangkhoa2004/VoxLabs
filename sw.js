/* Service worker: luôn lấy bản mới từ mạng, mất mạng hoặc mạng quá chậm thì dùng bản đã lưu.
   Thêm tệp mới vào trang thì thêm vào SHELL và tăng số ở CACHE. */
const CACHE='voxlabs-1';
const SHELL=['index.html','auth.html','dashboard.html','admin.html','style.css','ui.css','ui.js','lamp.js','kit.js','voices.js','dashboard.js','tools.js','admin.js','pwa.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const FONT='https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap';
const LENIS='https://cdn.jsdelivr.net/npm/lenis@1.3.11/dist/lenis.min.js';
const CDN=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'];
const MATCH={ignoreSearch:true,ignoreVary:true};

/* phông chữ và thư viện ngoài: lưu được thì tốt, lỗi cũng không chặn việc cài */
async function extras(c){await c.add(LENIS).catch(()=>{});const r=await fetch(FONT);if(!r.ok)return;await c.put(FONT,r.clone());
 const css=await r.text(),urls=[...css.matchAll(/\/\* (latin|vietnamese) \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m=>m[2]);await Promise.all([...new Set(urls)].map(u=>c.add(u).catch(()=>{})))}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})));await extras(c).catch(()=>{});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('voxlabs-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));

async function fresh(e){const{request:q}=e,c=await caches.open(CACHE),url=new URL(q.url);if(url.pathname.endsWith('/'))url.pathname+='index.html';url.search='';
 const net=fetch(q,{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected)await c.put(url.href,r.clone());return r});e.waitUntil(net.catch(()=>{}));
 const old=await c.match(url.href,MATCH);
 if(!old)return net.catch(async x=>{if(q.mode==='navigate')return Response.redirect(new URL('dashboard.html',self.registration.scope));throw x});
 return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,4000,old))])}
async function kept(q){const c=await caches.open(CACHE),old=await c.match(q,{ignoreVary:true});if(old)return old;const r=await fetch(q);if(r.ok||r.type==='opaque')await c.put(q,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||q.headers.has('range'))return;
 if(u.origin===location.origin){if(u.href.startsWith(self.registration.scope))e.respondWith(fresh(e))}else if(CDN.includes(u.hostname))e.respondWith(kept(q))});
