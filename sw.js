/* eCPGE app shell. Generated release: 4-5b36ff0843d5. */
const RELEASE='4-5b36ff0843d5';
const SCOPE=self.registration.scope;
const CACHE_PREFIX='ecpge-shell:'+encodeURIComponent(SCOPE)+':';
const CACHE_NAME=CACHE_PREFIX+RELEASE;
const SHELL_URL=new URL('index.html',SCOPE).href;
const ROOT_PATH=new URL(SCOPE).pathname;
const FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png'];
const PRECACHE=FILES.map(path=>new URL(path,SCOPE).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  try{
   const responses=await Promise.all(PRECACHE.map(async url=>{
    const response=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
    if(!response.ok||response.type==='opaque')throw new Error('App file unavailable: '+url);
    if(url===SHELL_URL){
     const html=await response.clone().text();
     if(!html.includes('name="ecpge-app" content="learning-space"')||!html.includes('name="ecpge-release" content="'+RELEASE+'"'))throw new Error('Unexpected app version; keep current installation.');
    }
    if(url.endsWith('.png')&&!(response.headers.get('content-type')||'').includes('image/png'))throw new Error('Expected an app icon.');
    if(url.endsWith('manifest.webmanifest')){
     const manifest=await response.clone().json();
     if(manifest.short_name!=='eCPGE'||manifest.display!=='standalone')throw new Error('Unexpected app manifest.');
    }
    return [url,response];
   }));
   const cache=await caches.open(CACHE_NAME);
   for(const [url,response]of responses)await cache.put(url,response);
  }catch(error){await caches.delete(CACHE_NAME);throw error;}
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME)await caches.delete(key);
  await self.clients.claim();
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();
 if(event.data?.type==='CHECK_OFFLINE')event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const ready=(await Promise.all(PRECACHE.map(url=>cache.match(url)))).every(Boolean);
  event.ports?.[0]?.postMessage({release:RELEASE,ready});
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url),scope=new URL(SCOPE);
 if(url.origin!==scope.origin||!url.pathname.startsWith(ROOT_PATH))return;
 const isAppNavigation=request.mode==='navigate'&&(url.pathname===ROOT_PATH||url.pathname===new URL(SHELL_URL).pathname);
 const asset=PRECACHE.find(item=>new URL(item).pathname===url.pathname);
 // Never cache external Google resources, recordings, responses, other apps, or transfer packages.
 if(!isAppNavigation&&!asset)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const stored=await cache.match(isAppNavigation?SHELL_URL:asset);
  if(stored)return stored;
  return fetch(request);
 })());
});
