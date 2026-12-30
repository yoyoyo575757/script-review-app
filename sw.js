// 圏外や電波の弱い所でも画面を開けるように、ページを控えておく係。ふだんはネットの物を出し、2.5秒待っても来ない時と圏外の時だけ、控えを出す
const C='sr-page-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add('./')))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),net=fetch(q).then(r=>{if(r.ok)c.put(q.url.split(/[?#]/)[0],r.clone());return r}),old=await c.match(q,{ignoreSearch:true});
    if(!old||q.mode!=='navigate'&&q.cache==='reload')return net; // 新しい物があるかを確かめる時は、控えで答えない
    net.catch(()=>{});
    return Promise.race([net,new Promise(r=>setTimeout(r,2500,old))]).catch(()=>old);
  })());
});
