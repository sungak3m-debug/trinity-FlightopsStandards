const CACHE='trinity-ops-v11';
const ASSETS=['./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
// 네트워크 우선: 항상 최신 버전을 받고, 오프라인일 때만 캐시 사용
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(res=>{const clone=res.clone();caches.open(CACHE).then(c=>c.put(e.request,clone));return res;}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});

// ===== 푸시 알림 (데이터 메시지: title, body, tag, url) =====
self.addEventListener('push',e=>{
  let p={};try{p=e.data?e.data.json():{};}catch(_){}
  const d=p.data||p.notification||p;
  const title=d.title||'트리니티항공 운항표준';
  e.waitUntil(self.registration.showNotification(title,{
    body:d.body||'',tag:d.tag||'trinity',icon:'./icon-192.png',badge:'./icon-192.png',data:{url:d.url||'./index.html#share'}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./index.html#share';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c){c.postMessage({goto:'share'});return c.focus();}}
    return self.clients.openWindow(url);
  }));
});
