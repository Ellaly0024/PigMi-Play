(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 function saved(){
   try {return !!localStorage.getItem(PigLife.key)} catch {return false}
 }
 async function start(){
   const welcome=el('welcome');
   if(saved()){welcome.remove();return null}
   welcome.hidden=false;
   el('boot').hidden=true;
   const input=el('pet-name'), error=el('name-error');
   const names=['糯米团','小芋圆','小肥桃','猪小满','奶黄包','麻薯','软糖','布丁','小酥饼','豆沙包','小贝壳','小柚子'];
   const lines=['呼噜呼噜，再摸一下嘛！','我会自己写日记哦。','偷偷告诉你，我最爱吃草莓。','我想去海湾钓条小鱼。','喵～我可以跟你回家吗？'];
   let line=0;
   el('hello').onclick=()=>{el('greeting').textContent=lines[line++%lines.length]};
   input.oninput=()=>{error.hidden=true};
   el('roll').onclick=()=>{
     const options=names.filter(n=>n!==input.value);
     input.value=options[Math.floor(Math.random()*options.length)];
     error.hidden=true;el('greeting').textContent='那我就叫'+input.value+'啦！';
   };
   if('serviceWorker' in navigator && window.isSecureContext){
     navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
   }
   return new Promise(resolve=>{
     const done=name=>{
       window.removeEventListener('storage',onSave);
       el('boot').hidden=false;
       welcome.remove();
       resolve(name);
     };
     const onSave=e=>{if(e.key===PigLife.key&&saved())done(null)};
     window.addEventListener('storage',onSave);
     el('adoption').onsubmit=e=>{
       e.preventDefault();
       if(saved()){done(null);return}
       const name=PigLife.nickname(input.value.trim()||'猪咪');
       if(!name){
         error.textContent='请取一个不超过 10 个字的名字，避开特殊符号。';
         error.hidden=false;input.focus();return;
       }
       done(name);
     };
   });
 }
 async function share(){
   const link=new URL('./',location.href).href;
   const result=el('invite-result');
   if(navigator.share){
     try{await navigator.share({title:'猪咪',text:'一起来领养一只会写日记的小猪吧！',url:link});return}
     catch(e){if(e.name==='AbortError')return}
   }
   try{await navigator.clipboard.writeText(link);result.textContent='领养链接已复制，分享时不会带上你的存档。'}
   catch{
     const box=document.createElement('input');box.readOnly=true;box.value=link;
     box.setAttribute('aria-label','领养链接');
     result.textContent='长按复制领养链接';result.appendChild(box);box.select();
   }
 }
 function setupNews(firstVisit,onReceipt){
   const [current,...previous]=window.PigReleases;
   const card=el('news-card'),guide=el('install-help'),archive=el('news-archive');
   const key='pigmi.news.seen';
   function add(parent,tag,text){
     const node=document.createElement(tag);
     node.textContent=text;parent.append(node);return node;
   }
   el('news-version').textContent='v'+current.version;
   el('news-greeting').textContent=current.greeting;
   for(const [title,line] of current.notes){
     const note=add(el('news-notes'),'section','');
     add(note,'h3',title);
     add(note,'p',line);
   }
   archive.hidden=!previous.length;
   for(const release of previous){
     const letter=add(el('news-history'),'details','');
     add(letter,'summary','v'+release.version+'　'+release.greeting);
     for(const [,line] of release.notes)add(letter,'p',line);
   }
   function open(automatic){
     if(card.open)return;
     el('news-pig').src=matchMedia('(prefers-reduced-motion: reduce)').matches?'./assets/portrait.png':'./assets/wink.gif';
     for(const fold of card.querySelectorAll('details'))fold.open=false;
     card.showModal();
     card.scrollTop=0;
     el('news-ok').onclick=()=>{
       card.close();
       if(automatic)onReceipt();
     };
   }
   el('news-close').onclick=()=>card.close();

   // Keep receipts separate from the pet. A background tab must not read a
   // letter first, and a stale tab must not replace a newer version marker.
   function deliver(){
     if(!firstVisit&&(document.hidden||guide.open))return;
     document.removeEventListener('visibilitychange',deliver);
     guide.removeEventListener('close',deliver);
     try{
       const seen=localStorage.getItem(key);
       if(seen&&seen.localeCompare(current.version,'en',{numeric:true})>=0)return;
     }catch{return}
     if(!firstVisit)open(true);
     try{localStorage.setItem(key,current.version)}catch{ /* No change to the pet's save. */ }
   }
   document.addEventListener('visibilitychange',deliver);
   guide.addEventListener('close',deliver);
   deliver();
   return ()=>open(false);
 }
 window.PigWelcome={start,share,setupNews};
})();
