'use strict';
importScripts('./releases.js');
const version='little-days-adopt-'+self.PigReleases[0].version;
const shell=['./','./index.html','./app.webmanifest','./icon.png','./pigmi-touch.png','./life.js','./adopt.css','./adopt.js','./game.js','./style.css',
 './install.js','./releases.js','./icon-192.png','./icon-512.png',
 './journal.js','./notebook.js','./journal.css','./doodles.js','./ink.js','./ink.css','./lettering.css','./reply.js','./exchange.js',
 './town.js','./town.css','./room.js','./academy.js','./academy.css','./travel.js','./travel.css','./garden.js','./garden.css'];
const art=['room.webp','planters.webp','study.webp','holiday.webp',...Array.from({length:12},(_,i)=>'decor'+i+'.webp'),'bay.webp','dawn.webp','day.webp','sunset.webp','twilight.webp','night.webp','portrait.png',...Array.from({length:9},(_,i)=>'suit'+(i+1)+'.png'),'lab-coat.png','code.gif','nap.gif','stretch.gif','items.webp','wink.gif','bounce.gif','dance.gif','run.gif'].map(x=>'./assets/'+x);
const files=shell.concat(art);
const urls=new Set(files.map(file=>new URL(file,self.location.href).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 // Keep the previous release active until every offline request has succeeded.
 for(let i=0;i<files.length;i+=3){
   const batch=files.slice(i,i+3);
   for(let retry=0;;retry++){
     try{await cache.addAll(batch.map(file=>new Request(file,{cache:'reload'})));break}
     catch(e){
       if(retry>=3)throw e;
       await new Promise(r=>setTimeout(r,(retry+1)*400));
     }
   }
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
   const cache=await caches.open(version);
   const hit=await cache.match(key); if(hit)return hit;
   const response=await fetch(req);
   if(response.ok&&!page)await cache.put(key,response.clone());
   return response;
 })());
});
