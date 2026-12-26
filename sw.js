/* ChessPuzzles service worker: makes the site installable; always loads the newest page, falls back to the last copy offline */
const C='cp-v1';/* v2: pages are always revalidated, so a new version shows up on the next reload */
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(/\/sf\//.test(new URL(r.url).pathname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res})));return}
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))));
});

/* tapping a device notification opens (or focuses) the app on the right page */
self.addEventListener('notificationclick',e=>{
 e.notification.close();const h=(e.notification.data&&e.notification.data.url)||'#/notifications';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
  for(const c of l){if('focus' in c){c.focus();try{c.postMessage({go:h})}catch(_){}return}}
  return self.clients.openWindow('./'+h)}));
});
