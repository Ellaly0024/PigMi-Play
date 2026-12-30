(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 const guide=get('install-help');
 const display=matchMedia('(display-mode: standalone)');
 const ua=navigator.userAgent;
 const initial=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
   ?'ios':/Android/i.test(ua)?'android':'desktop';
 let promptEvent=null,added=false;
 const root=document.documentElement;
 // Earlier iOS browsers can parse the page but treat <dialog> as a plain element.
 for(const card of [guide,get('news-card')]){
   if(typeof card.showModal==='function'&&typeof card.close==='function')continue;
   const layer=document.createElement('div');
   layer.hidden=true;
   layer.className='dialog-layer';
   document.body.appendChild(layer);
   layer.appendChild(card);
   card.setAttribute('role','dialog');
   card.setAttribute('aria-modal','true');
   if(!('open' in card))Object.defineProperty(card,'open',{get:()=>card.hasAttribute('open')});
   let previous;
   card.showModal=()=>{
     if(card.open)return;
     previous=document.activeElement;
     card.setAttribute('open','');
     layer.hidden=false;
     (card.querySelector('[autofocus]')||card.querySelector('button'))?.focus();
   };
   card.close=()=>{
     if(!card.open)return;
     card.removeAttribute('open');
     layer.hidden=true;
     if(previous?.isConnected)previous.focus();
     card.dispatchEvent(new Event('close'));
   };
   layer.onclick=e=>{if(e.target===layer&&card===guide)card.close()};
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&card.open)card.close()});
 }
 // On browsers without dynamic viewport units, the address bar covers part of 100vh.
 if(!CSS.supports('height','100dvh')){
   const measure=()=>{if(innerHeight>0)root.style.setProperty('--browser-height',innerHeight+'px')};
   measure();
   window.addEventListener('resize',measure);
   window.addEventListener('pageshow',measure);
   window.visualViewport?.addEventListener('resize',measure);
 }
 const heightKey='pigmi.display.height';
 let compact=false;
 try{compact=localStorage.getItem(heightKey)==='compact'}catch{}
 function measureHome(){
   // Measure the resulting box, not innerHeight: WebKit may give 100lvh
   // more room. Never force screen.height when the device clips the page.
   root.classList.toggle('ios-fill',!compact);
   const top=parseFloat(getComputedStyle(root).getPropertyValue('--status-top'));
   const box=get('game').getBoundingClientRect();
   const gap=screen.height-box.height;
   const short=top>32&&Math.abs(screen.width-box.width)<2&&Math.abs(gap-top)<2;
   root.classList.toggle('ios-short',short);
 }
 const homeObserver=initial==='ios'&&'ResizeObserver' in window?new ResizeObserver(measureHome):null;
 function bindHeight(){
   const fill=get('phone-fill'),small=get('phone-compact');
   if(!fill||!small)return;
   const reflect=()=>{
     fill.setAttribute('aria-pressed',String(!compact));
     small.setAttribute('aria-pressed',String(compact));
   };
   const choose=value=>{
     compact=value;
     try{localStorage.setItem(heightKey,compact?'compact':'full')}catch{}
     measureHome();
     reflect();
     window.scrollTo(0,0);
   };
   fill.onclick=()=>choose(false);
   small.onclick=()=>choose(true);
   reflect();
 }
 window.PigScreen={bindHeight};

 function syncMode(){
   const home=added||navigator.standalone||display.matches||location.protocol==='file:';
   root.classList.toggle('on-home',!!home);
   const iosHome=initial==='ios'&&(navigator.standalone===true||display.matches);
   root.classList.toggle('ios-home',iosHome);
   if(iosHome){
     homeObserver?.observe(get('game'));
     window.addEventListener('pageshow',measureHome);
     window.addEventListener('resize',measureHome);
     window.visualViewport?.addEventListener('resize',measureHome);
     measureHome();
   }else{
     homeObserver?.disconnect();
     window.removeEventListener('pageshow',measureHome);
     window.removeEventListener('resize',measureHome);
     window.visualViewport?.removeEventListener('resize',measureHome);
     root.classList.remove('ios-short','ios-fill');
   }
   const note=get('save-note');
   if(note)note.textContent=home?'进度保存在这台设备的应用里':'进度保存在当前浏览器';
   if(home&&guide.open)guide.close();
 }
 syncMode();
 display.addEventListener?.('change',syncMode);
 window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault();
   promptEvent=event;
 });
 window.addEventListener('appinstalled',()=>{
   promptEvent=null;
   added=true;
   syncMode();
 });
 const buttons=guide.querySelectorAll('[data-os]');
 function select(os){
   for(const b of buttons){
     const active=b.dataset.os===os;
     b.setAttribute('aria-pressed',String(active));
     get('guide-'+b.dataset.os).hidden=!active;
   }
 }
 for(const b of buttons)b.onclick=()=>select(b.dataset.os);
 function showGuide(){
   if(guide.open||document.documentElement.classList.contains('on-home'))return;
   const existing=window.PigLife?.hasSave?.();
   get('ios-choice').textContent=existing
     ?'想沿用 Safari 里的进度？如果有「作为网页 App 打开」开关，关掉它，再点「添加」。'
     :'如果看到「作为网页 App 打开」，保持开启，点「添加」。从主屏幕打开猪咪，再领养。';
   get('ios-save').textContent=existing
     ?'独立的网页 App 不会带上旧存档。桌面书签需要用原来的 Safari 打开。请保留原入口。'
     :'Safari 和主屏幕应用的进度分开保存。领养后记得一直从同一个图标进来哦。';
   get('copy-status').textContent='';
   select(initial);
   guide.showModal();
   guide.scrollTop=0;
 }
 get('install-close').onclick=()=>guide.close();
 guide.addEventListener('click',e=>{
   if(e.target!==guide)return;
   const box=guide.getBoundingClientRect();
   if(e.clientY<box.top||e.clientY>box.bottom||e.clientX<box.left||e.clientX>box.right)guide.close();
 });
 document.addEventListener('click',async e=>{
   if(!e.target.closest('[data-install]'))return;
   if(promptEvent){
     const event=promptEvent;
     promptEvent=null;
     try{await event.prompt();return}catch{}
   }
   showGuide();
 });
 get('copy-game').onclick=async()=>{
   const link=new URL('./',location.href).href;
   const status=get('copy-status');
   try{
     await navigator.clipboard.writeText(link);
     status.textContent='已复制，可以粘贴到浏览器里打开啦。';
   }catch{
     const field=document.createElement('input');
     field.readOnly=true;field.value=link;
     field.setAttribute('aria-label','猪咪网址');
     status.textContent='请长按下方链接复制';
     status.appendChild(field);
     field.focus();field.select();
   }
 };
 function checkLink(){
   if(location.hash!=='#install')return;
   history.replaceState(history.state,'',location.pathname+location.search);
   showGuide();
 }
 window.addEventListener('hashchange',checkLink);
 if(window.PigWelcome)checkLink();
 else document.addEventListener('pigmi-ready',checkLink,{once:true});
})();
