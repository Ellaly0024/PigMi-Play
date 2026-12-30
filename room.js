(() => {
'use strict';
const names=['云朵小床','蜜桃沙发','海湾书桌','绘本书架','海星地毯','蘑菇落地灯','橘子盆栽','小小画架','帆船挂画','贝壳挂钟','暖心鱼缸','草莓坐垫'];
const prices=[0,18,15,20,0,8,5,12,0,7,10,4];
// A position stores the centre of the bottom edge, in a 1000 x 500 room.
const widths=[273,275,211,182,344,116,133,143,149,103,113,122];
const heights=[219,199,189,229,130,203,171,208,141,95,116,109];
const defaults=[[176,412],[825,429],[780,405],[132,371],[505,468],[290,379],[900,429],[775,410],[876,211],[140,190],[696,470],[362,467]];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const where=(id,x,y,flip=0)=>{
 const half=widths[id]/2+6;
 const wall=id===8||id===9;
 return [Math.round(clamp(x,half,1000-half)),Math.round(clamp(y,wall?heights[id]+8:id===4?410:364,wall?263:495)),flip===1?1:0];
};
function restore(raw) {
 const slots=prices.map((p,i)=>{
   const pos=raw?.slots?.[i];
   if(pos==='bag')return 'bag';
   if(Array.isArray(pos)&&Number.isSafeInteger(pos[0])&&Number.isSafeInteger(pos[1]))return where(i,...pos.slice(0,3));
   return p?null:[...defaults[i],0];
 });
 return {slots,active:raw?.active===true,lit:raw?.lit!==false};
}
const placed=(r,id)=>Array.isArray(r.slots[id]);
const owned=r=>r.slots.filter(Boolean).length;
const status=s=>owned(s.room)+' / 12 件家具';
function act(s,op,arg){
 const r=s.room;
 if(op==='home'){
   r.active=!r.active;
   return {ok:true,text:r.active?'搬进自己布置的小屋啦！':'回到原来的海景小窝啦。'};
 }
 if(op==='reset'){
   const starter=restore().slots;
   r.slots=starter.map((p,i)=>p||(r.slots[i]?'bag':null));
   r.lit=true;
   return {ok:true,text:'恢复了最初的摆放，买过的家具都收好啦。'};
 }
 if(typeof arg!=='string'||!/^\d{1,2}(,\d{1,4},\d{1,4})?$/.test(arg))return {ok:false};
 const [i,x,y]=arg.split(',').map(Number);
 if(i>=names.length)return {ok:false};
 if(op==='buy'&&!r.slots[i]){
   if(prices[i]>s.coins)return {ok:false,text:'还差 '+(prices[i]-s.coins)+' 枚猪咪币。'};
   r.slots[i]=[...defaults[i],0];
   s.coins-=prices[i];
   return {ok:true,text:'添了一件'+names[i]+'，猪咪币 −'+prices[i]};
 }
 if(op==='place'&&r.slots[i]==='bag'){
   r.slots[i]=[...defaults[i],0];return {ok:true,text:'摆好了，拖动就能换个位置。'};
 }
 if(!placed(r,i))return {ok:false,text:'请先选一件房间里的家具。'};
 if(op==='store')r.slots[i]='bag';
 else if(op==='flip')r.slots[i][2]^=1;
 else if(op==='move'&&x<=1000&&y<=500)r.slots[i]=where(i,x,y,r.slots[i][2]);
 else if(op==='lamp'&&i===5)r.lit=!r.lit;
 else return {ok:false};
 return {ok:true,text:''};
}
const pic=i=>'./assets/decor'+i+'.webp';
function position(i,[x,y,f],home){
 const z=i===4?1:i===8||i===9?2:y-340;
 const size=home&&i!==4?1.22:1;
 // Keep wall art clear of controls and give floor pieces their original depth order.
 return 'left:'+clamp(x/10,widths[i]*size/20,100-widths[i]*size/20)+'%;bottom:'+
  (home?(i===8||i===9?64-(y-heights[i])*0.125:(500-y)*.165):100-y/5)+'%;width:'+widths[i]*size/10+'%;z-index:'+z+';--mirror:'+(f?-1:1);
}
function scene(s,selected,home=false){
 const r=s.room;
 let html='';
 r.slots.forEach((p,i)=>{
   if(!Array.isArray(p))return;
   const tag=home?'div':'button';
   const extra=home?'':' type="button" data-furn="'+i+'" data-do="room:select" data-arg="'+i+'" aria-label="移动'+names[i]+'" aria-pressed="'+(selected===i)+'"';
   html+='<'+tag+extra+' class="rm-piece rm-p'+i+(i===selected?' rm-chosen':'')+(i===5&&r.lit?' rm-lit':'')+'" style="'+position(i,p,home)+'"><img src="'+pic(i)+'" alt="" draggable="false"></'+tag+'>';
 });
 if(!home){
   const suit=!s.outfit?'portrait':s.outfit===10?'lab-coat':'suit'+s.outfit;
   html+='<img class="rm-pig" alt="" src="./assets/'+suit+'.png">';
 }
 return html;
}
const button=(op,arg,text,c='')=>'<button class="rm-btn '+c+'" data-do="room:'+op+'" data-arg="'+arg+'">'+text+'</button>';
function render(s,ui){
 const r=s.room,i=ui.id??0,p=r.slots[i];
 const shelf=ui.shelf||'owned';
 const reset=ui.reset;
 const action=reset?button('cancel','','先不改')+button('reset','','恢复摆放','rm-green'):
   !p?button('buy',i,'买下并摆放 · '+prices[i]+' 币','rm-green'):
   p==='bag'?button('place',i,'摆进房间','rm-green'):
   (i===5?button('lamp',i,r.lit?'关灯':'开灯'):'')+button('flip',i,'翻转')+button('store',i,'收起');
 const cards=names.map((n,j)=>{
   if(Boolean(r.slots[j])!==(shelf==='owned'))return '';
   const label=!r.slots[j]?prices[j]+' 币':placed(r,j)?'已摆放':'已收起';
   return '<button data-do="room:select" data-arg="'+j+'" class="rm-card" aria-pressed="'+(j===i)+'"><img src="'+pic(j)+'" alt="">'+n+'<small>'+label+'</small></button>';
 }).join('');
 return '<section class="rm-editor"><div class="rm-pano">'+scene(s,reset?-1:i)+'</div>'+
 '<div class="rm-line"><b>'+(reset?'恢复初始布局？':names[i])+'</b>'+action+'</div>'+
 '<div class="rm-hint">'+(reset?'买过的家具会收进仓库。':placed(r,i)?'拖动家具或轻点空位调整，松手自动保存。':'选中家具后，点上方按钮摆进房间。')+'</div>'+
 '<div class="rm-line rm-head">'+button('owned','','我的家具','rm-tab '+(shelf==='owned'?'on':''))+button('shop','','家具店','rm-tab '+(shelf==='shop'?'on':''))+'<span><i class="gold"></i>'+s.coins+'</span></div>'+
 '<div class="rm-rack">'+(cards||'<p>全套家具都收齐啦！</p>')+'</div>'+
 '<div class="rm-line rm-footer">'+button('ask','','重置')+button('home','',r.active?'切回海景小窝':'设为我的小窝','rm-green')+'</div></section>';
}
function handle(s,op,arg,ui){
 if(op==='ask'||op==='cancel'){ui.reset=op==='ask';return true}
 ui.reset=false;
 if(op==='shop'||op==='owned'){
   ui.shelf=op;const first=s.room.slots.findIndex(x=>!!x===(op==='owned'));if(first>=0)ui.id=first;
   return true;
 }
 if(op==='select'){
   ui.id=Number(arg);ui.shelf=s.room.slots[ui.id]?'owned':'shop';return true;
 }
 if(op==='buy'&&prices[+arg]<=s.coins)ui.shelf='owned';
 return false;
}
function bind(body,s,ui,dispatch){
 const stage=body.querySelector('.rm-pano');
 if(!stage||ui.reset)return;
 let grab=null;
 const point=(e,b)=>[(e.clientX-b.left)*1000/b.width,(e.clientY-b.top)*500/b.height];
 stage.addEventListener('pointerdown',e=>{
   if(grab||e.button!==0)return;
   const piece=e.target.closest('[data-furn]');
   const id=piece?+piece.dataset.furn:ui.id??0;
   if(!placed(s.room,id))return;
   const b=stage.getBoundingClientRect(),[x,y]=point(e,b);
   const pos=s.room.slots[id];
   grab={id,b,x,y,dx:piece?pos[0]-x:0,dy:piece?pos[1]-y:0,flip:pos[2],pointer:e.pointerId,
         node:piece||stage.querySelector('[data-furn="'+id+'"]'),free:!piece};
   grab.node.setPointerCapture(e.pointerId);
 });
 stage.addEventListener('pointermove',e=>{
   if(!grab||e.pointerId!==grab.pointer)return;
   const g=grab,[x,y]=point(e,g.b);
   if(Math.hypot(x-g.x,y-g.y)<8&&!g.moving)return;
   g.moving=true;g.node.classList.add('rm-chosen');
   g.node.style.cssText=position(g.id,where(g.id,x+g.dx,y+g.dy,g.flip),false)+';z-index:300';
 });
 stage.addEventListener('pointercancel',()=>{if(grab)grab.node.style.cssText=position(grab.id,s.room.slots[grab.id],false);grab=null});
 stage.addEventListener('pointerup',e=>{
   if(!grab||e.pointerId!==grab.pointer)return;
   const g=grab;grab=null;
   if(!g.moving&&!g.free)return;
   const [x,y]=point(e,g.b),target=where(g.id,x+g.dx,y+g.dy,g.flip);
   ui.id=g.id;ui.shelf='owned';
   dispatch('room:move',[g.id,target[0],target[1]].join(','));
 });
 const active=body.querySelector('.rm-card[aria-pressed=true]'),rack=body.querySelector('.rm-rack');
 if(active)rack.scrollLeft=Math.max(0,active.offsetLeft-(rack.clientWidth-active.clientWidth)/2);
}
(globalThis.PigModules??={}).room={restore,act,render,handle,bind,scene,status,names,prices};
})();
