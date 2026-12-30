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
   el('how').onclick=()=>{
     const info=el('install-help');
     info.hidden=!info.hidden;
     el('how').setAttribute('aria-expanded',String(!info.hidden));
     if(!info.hidden)info.scrollIntoView({block:'nearest'});
   };
   if(navigator.standalone||matchMedia('(display-mode: standalone)').matches){
     el('how').parentNode.textContent='进度只存在这个主屏幕应用里';
   }
   if('serviceWorker' in navigator && window.isSecureContext){
     navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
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
 window.PigWelcome={start,share};
})();
