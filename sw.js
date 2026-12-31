'use strict';
importScripts('./releases.js');
const version='little-days-adopt-'+self.PigReleases[0].version;
const shell=['./','./index.html','./app.webmanifest','./icon.png','./pigmi-touch.png','./life.js','./adopt.css','./adopt.js','./game.js','./style.css',
 './install.js','./releases.js','./icon-192.png','./icon-512.png','./assets/newyear.webp',
 './journal.js','./notebook.js','./journal.css','./doodles.js','./ink.js','./ink.css','./lettering.css','./reply.js','./exchange.js',
 './town.js','./town.css','./room.js','./academy.js','./academy.css','./travel.js','./travel.css','./garden.js','./garden.css'];
const art=['room.webp','planters.webp','study.webp','holiday.webp',...Array.from({length:12},(_,i)=>'decor'+i+'.webp'),'bay.webp','dawn.webp','day.webp','sunset.webp','twilight.webp','night.webp','portrait.png',...Array.from({length:9},(_,i)=>'suit'+(i+1)+'.png'),'lab-coat.png','code.gif','nap.gif','stretch.gif','items.webp','wink.gif','bounce.gif','dance.gif','run.gif'].map(x=>'./assets/'+x);
const files=shell.concat(art);
const urls=new Set(files.map(file=>new URL(file,self.location.href).href));
const fontURL=new URL('./lettering.css',self.location.href).href;
async function prepare(cache,file){
 const optional=file==='./lettering.css';
 const media=optional||file.startsWith('./assets/');
 for(let retry=0;;retry++){
   // Slow artwork should not cause a second download of its successful neighbours.
   const abort=new AbortController();
   const timer=setTimeout(()=>abort.abort(),optional?8000:30000);
   try{
     await cache.add(new Request(file,{cache:media?'default':'reload',signal:abort.signal}));
     return;
   }catch(error){
     if(optional)return; // System fonts work offline. Retry the font on a later visit.
     if(retry>=3)throw error;
   }finally{clearTimeout(timer)}
   await new Promise(r=>setTimeout(r,(retry+1)*400));
 }
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 // Keep the previous release active until every required resource is available.
 for(let i=0;i<files.length;i+=3){
   await Promise.all(files.slice(i,i+3).map(file=>prepare(cache,file)));
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith('little-days-adopt-')&&k!==version) await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 // Some chat apps append tracking parameters to the shared home link.
 const url=new URL(req.url);
 const home=new URL('./',self.location.href);
 const page=req.mode==='navigate'&&url.origin===home.origin&&
   (url.pathname===home.pathname||url.pathname===home.pathname+'index.html');
 const key=page?home.href:req.url;
 if(!urls.has(key))return;
 event.respondWith((async()=>{
   let cache;
   try{
     cache=await caches.open(version);
     const hit=await cache.match(key);if(hit)return hit;
   }catch{ /* Cache storage can be unavailable even when the network works. */ }
   let response;
   if(key===fontURL){
     // This optional sheet may not be cached after an interrupted install.
     // An empty response leaves the system font in place without caching a failure.
     try{response=await fetch(req)}catch{}
     if(!response?.ok)return new Response('',{headers:{'Content-Type':'text/css','Cache-Control':'no-store'}});
   }else response=await fetch(req);
   if(cache&&response.ok&&!page){
     try{await cache.put(key,response.clone())}catch{ /* Still deliver the original response on a full device. */ }
   }
   return response;
 })());
});
