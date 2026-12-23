const CACHE='visor-zip';
const ROOT=new URL('site/',self.location).pathname;
const T={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',wasm:'application/wasm',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',mp3:'audio/mpeg',mp4:'video/mp4'};
// La web importada no debe instalar su propio service worker
const GUARD="<script>if(navigator.serviceWorker)navigator.serviceWorker.register=()=>Promise.reject(new Error('Desactivado en el visor'))</script>";
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>e.respondWith((async()=>{
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return fetch(e.request);
  let path=null;
  if(url.pathname.startsWith(ROOT))path=url.pathname.slice(ROOT.length);
  else{
    const c=await clients.get(e.clientId);
    if(c&&new URL(c.url).pathname.startsWith(ROOT))path=url.pathname.slice(1);
  }
  if(path===null)return fetch(e.request);
  if(path===''||path.endsWith('/'))path+='index.html';
  const cache=await caches.open(CACHE);
  const hit=await cache.match(ROOT+path)||await cache.match(ROOT+'public/'+path);
  if(!hit)return new Response('No está en el ZIP: '+path,{status:404});
  const type=T[path.split('.').pop().toLowerCase()]||'application/octet-stream';
  const headers={'Content-Type':type};
  if(type.startsWith('text/html'))return new Response((await hit.text()).replace(/<head[^>]*>/i,m=>m+GUARD),{headers});
  return new Response(hit.body,{headers});
})()));
