(() => {
'use strict';
const $=id=>document.getElementById(id);
const P=window.PigLife, mods=window.PigModules, T=window.Town, app=$('game');
// Never rewrite existing progress with a partial build.
if(!T||!P?.worn||!globalThis.PigInk||!globalThis.PigJournal||!globalThis.PigNotebook||!globalThis.PigSketch||!globalThis.PigReply||!globalThis.PigExchange||!['garden','room','travel','academy'].every(id=>mods?.[id])) {
  $('notice').hidden=false;$('notice').textContent='小镇资源还未下好，请联网后重新打开。';
  return;
}
const s=P.load();
let ui={};
const art='./assets/';
const outfits=['原来的我','小厨师','小黄鸭','小巫师','小草莓','小绅士','小水手','小侦探','小恐龙','小博士','实验服','大橘大利袄'];
const wardrobe=()=>s.festive?outfits:outfits.slice(0,-1);
const icons={
 mail:'<rect x="2" y="6" width="28" height="21" rx="4" fill="#fff7de"/><path d="M3 9l13 10L29 9M3 25l9-9m17 9-9-9"/><path fill="#f58279" stroke="#c85950" stroke-width="1.3" d="M16 21C5 14 13 10 16 14C19 10 27 14 16 21Z"/>',
 feed:'<g stroke="#bd6328" stroke-width="1.25" fill="#ffb241"><path d="M10 11C5 11 1 18 2 24Q2 27 5 25L12 20ZM22 11C27 11 31 18 30 24Q30 27 27 25L20 20Z"/><path d="M13 9Q5 7 5 16Q6 21 13 22ZM19 9Q27 7 27 16Q26 21 19 22Z" fill="#ffcf64"/><path d="M9 10C9 5 23 5 23 10L20 20Q19 24 13 22Q12 22 9 10Z" fill="#ffae35"/><path d="M12 10Q15 8 19 9M8 12L7 14M24 12L25 14" stroke="#fff4bc" stroke-width="2"/></g>',
 bath:'<g stroke-width="1.35"><path d="M8 23L7 27M24 23L25 27" stroke="#845876" stroke-width="2.6"/><path d="M4 15Q4 9 9 10C8 4 18 3 19 9Q24 7 25 13Q28 13 28 16Z" fill="#fffdf6" stroke="#629bb5"/><circle cx="24" cy="5" r="2.4" fill="#eaffff" stroke="#629bb5"/><circle cx="6" cy="6" r="1.45" fill="white" stroke="#629bb5"/><path d="M4 16L6 22Q7 25 11 25H21Q25 25 26 22L28 16Z" fill="#f48caa" stroke="#ad516e"/><rect x="2" y="14" width="28" height="4" rx="2" fill="#ffcad5" stroke="#ad516e"/><path d="M9 20L10 22H14" stroke="#fff2e9" stroke-width="1.8"/></g>',
 town:'<path fill="#ffe3aa" d="M4 13h24v15H4z"/><path fill="#ff9680" d="M2 11l5-8h18l5 8v2a4 4 0 0 1-7 2 4 4 0 0 1-7 0 4 4 0 0 1-7 0 4 4 0 0 1-7-2z"/><path d="M9 11l2-8m5 8V3m7 8-2-8"/><path fill="#ade5cb" d="M9 28v-8h6v8m4-8h5v4h-5z"/>',
 home:'<path d="M4 14L16 4l12 10v12a2 2 0 0 1-2 2h-7V18h-6v10H6a2 2 0 0 1-2-2Z" fill="#8cd6b4"/><path d="M2 15L16 3l14 12"/>',
 bay:'<path d="M2 21q4 5 9 0 5 5 10 0 5 5 9 0M4 27q3 4 7 0 5 5 10 0 4 4 7 0"/><circle cx="16" cy="13" r="7" fill="#ffcc62"/><path d="M16 1v2m9 2-2 2M7 5l2 2M4 14h1m22 0h1"/>',
 focus:'<path d="M8 9C-1 11 2 29 14 28h4C30 29 33 11 24 9Q16 6 8 9Z" fill="#ff9080"/><path d="M15 10l-5-6 6 2 6-2-3 5" fill="#86ca83"/><path d="M16 14v5l4 2"/>',
 logs:'<rect x="6" y="4" width="21" height="25" rx="4" fill="#ffdf89"/><path d="M11 4v24M3 10h5M3 16h5M3 22h5M16 11h6m-6 5h4"/>',
 light:'<circle cx="16" cy="16" r="8" fill="#ffd766"/><path d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/>',
 moon:'<path d="M13 4A13 13 0 1 0 28 21Q11 24 13 4Z" fill="#ffd572"/><path d="M23 4v9M19 9h8"/>',
 nap:'<path d="M12 5Q2 7 4 19T20 29Q27 27 28 20Q11 25 12 5Z" stroke="#d48536" fill="#ffe483"/><path d="M18 6h6l-6 7h6" stroke="#66559a"/><circle cx="10" cy="19" r="1" fill="#ac6843" stroke="none"/><path d="M13 24l1 1 2-1" stroke="#bd6539"/>',
 dress:'<path d="M11 4Q16 12 21 4l8 6-4 7-4-2v12H11V15l-4 2-4-7Z" stroke="#ba5d55" fill="#ff9681"/><path d="M12 5q4 7 8 0" stroke="#fff6de"/><path d="M14 16Q16 13 18 16Q20 18 16 21Q12 18 14 16" stroke="none" fill="#fff2cb"/>'
};
function glyph(id) {
 return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>';
}
function sprite(i){return '<i class="sprite" style="background-position:'+(i%4)*100/3+'% '+Math.floor(i/4)*50+'%"></i>'}
const stats=[['full','饱腹','#f4a044'],['joy','开心','#ff898a'],['energy','精力','#77bc73'],['clean','清洁','#5ebbd3']];
const actions=[['feed','喂食',glyph('feed'),'#ffe0a5','#e9b66b'],['bath','洗澡',glyph('bath'),'#bcebf1','#7dcbd5'],['nap','休息',glyph('nap'),'#e1dafa','#b4a0da'],['dress','换装',glyph('dress'),'#ffd1c4','#eb9f8c']];
$('stats').innerHTML=stats.map(([id,name,color])=>'<div class="stat" style="--color:'+color+'"><div class="lin">'+name+'<b id="'+id+'"></b></div><i class="bar"><i id="'+id+'Bar"></i></i></div>').join('');
$('nav').innerHTML=[['home','小窝'],['bay','海湾'],['town','小镇'],['focus','专注'],['logs','手账']].map(([id,name])=>'<button class="nav-item" data-do="'+id+'" id="nav-'+id+'">'+glyph(id)+name+'</button>').join('');
$('nav-logs').insertAdjacentHTML('beforeend','<i id="book-bead" class="bead" hidden></i>');
$('nav-town').insertAdjacentHTML('beforeend','<i id="town-bead" class="bead" hidden></i>');
$('care').innerHTML=actions.map(([id,name,icon,face,rim])=>'<button data-do="'+id+'"><i class="tile" style="--face:'+face+';--rim:'+rim+'">'+icon+'</i>'+name+'</button>').join('');
for(let i=0;i<22;i++){
 const dot=document.createElement('i'),size=1+Math.random()*3;
 dot.style.cssText='left:'+Math.random()*100+'%;top:'+(18+Math.random()*75)+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+Math.random()*5+'s';
 $('dust').appendChild(dot);
}
let bay=false,mode='auto',sceneTime='',clip='',moveTimer,sayTimer,tipTimer,dialog='',lastFocus,returnTo='',hook='',hookTimer,hookDeadline=0,installed=false,installFailed=false;
const native=location.protocol==='file:',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const choose=a=>a[Math.floor(Math.random()*a.length)];
const currentTask=()=>s.academy.task||s.academy.link;
const sayDefault=()=>!bay&&currentTask()?(currentTask().kind==='study'?'认真上课，悄悄记笔记。':'今天也要努力赚猪咪币！'):!bay&&s.travel.trip?(s.travel.trip.arrived||Date.now()>=s.travel.trip.end?'我的明信片寄到啦，快拆开！':'猜猜我会去哪儿呀？'):s.focus ? (s.focus.phase==='work'?'我们一起认真一会儿。':'休息时间，伸个懒腰吧。') : bay?'嘘，水面冒泡泡了！':festiveGreeting()||(!s.greeted?'你好呀，摸摸我的头吧！':s.energy<20?'打个小盹再玩吧。':s.full<20?'肚子在咕咕叫啦。':choose(['今天也要在一起呀。','喵～被你发现啦！','带我去海湾钓鱼嘛。','想和你一起吹吹海风。','再摸摸我的头吧！']));
function say(text='',delay=4000){
 clearTimeout(sayTimer); $('speech').textContent=text || sayDefault();
 $('speech').classList.remove('fresh');void $('speech').offsetWidth;$('speech').classList.add('fresh');
 if(text&&delay>0) sayTimer=setTimeout(()=>say(),delay);
}
function showTip(t){
 clearTimeout(tipTimer);$('tip').textContent=t;$('tip').hidden=false;
 tipTimer=setTimeout(()=>$('tip').hidden=true,2300);
}
function updateLight(){
 const h=new Date().getHours();
 const phase=mode!=='auto'?mode:h<5?'night':h<8?'dawn':h<16?'day':h<18?'sunset':h<20?'twilight':'night';
 if(sceneTime!==phase) {
   sceneTime=phase;
   $('room').style.backgroundImage='url('+art+phase+'.webp)';
   $('sky').style.filter=phase==='night'?'brightness(.65) hue-rotate(18deg)':phase==='sunset'||phase==='twilight'?'sepia(.28)':''; 
 }
 const b=document.querySelector('.sun');b.hidden=bay;
 const label=mode==='auto'?'跟随时间':mode==='day'?'白天':'夜晚';
 if(b.dataset.mode!==mode+phase){b.innerHTML=glyph(['night','twilight'].includes(phase)?'moon':'light');b.dataset.mode=mode+phase;b.setAttribute('aria-label','小窝光线 · '+label)}
}
function dressArt(id){
 return Promise.resolve(art+P.outfitFile(id));
}
let artKey='';
function showPet(){
 const task=currentTask();
 const studying=task?task.kind==='study':s.focus?.phase==='work';
 const action=clip || (bay?'':s.focus?.phase==='rest'?'nap':studying?'code':'');
 const costume=task?.kind==='work'&&!bay?[1,6,7,10,3][task.id]:P.worn(s);
 const key=action || String(costume); if(artKey===key)return;artKey=key;
 if(action)$('fur').src=art+action+'.gif';else dressArt(costume).then(src=>{if(artKey===key)$('fur').src=src});
}
function animate(action,particle='💗',duration=2300){
 if(P.worn(s)===11&&['wink','bounce','stretch'].includes(action))action='';
 clearTimeout(moveTimer);clip=action;showPet();
 const a=$('animal');a.classList.remove('happy');void a.offsetWidth;if(action!=='nap')a.classList.add('happy');
 moveTimer=setTimeout(()=>{clip='';showPet()},duration);
 if(reduce)return;
 for(let i=0;i<6;i++){
   const f=document.createElement('span');f.textContent=particle;
   f.style.cssText='left:'+Math.random()*85+'%;top:'+(25+Math.random()*45)+'%;--dx:'+(Math.random()-.5)*120+'px;animation-delay:'+i*.07+'s';
   $('fx').append(f);setTimeout(()=>f.remove(),2100);
 }
}
function clock(){
 const f=s.focus||s.academy.task||s.travel.trip;
 $('clock').hidden=!f;
 if(!f)return;
 const left=Math.max(0,Math.ceil((f.end-Date.now())/1000));
 const t=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':');
 const task=currentTask();
 const label=f.phase==='rest'?'休息 ':task?.kind==='work'?'打工 ':task?'学习 ':'专注 ';
 $('clock').dataset.do=s.focus||task?'focus':'travel';
 $('clock').textContent=s.focus||task?label+t:left?'旅行 '+t:'收明信片 ›';
 if($('remaining'))$('remaining').textContent=t;
}
// The existing foreground tick also runs on pageshow and when resuming the app.
// Always recalculate from local midnight so background timer throttling is harmless.
let season='',blessingIndex=0;
const blessings=[
 '新的一年，愿你大橘大利！',
 '我分你半颗橘子，甜的那半！',
 '祝你的愿望一个个冒小芽～',
 '新的一年，你负责开心，我负责陪你！',
 '喵～送你一整年的好心情！'
];
function nextBlessing(){
 return blessings[blessingIndex++%blessings.length];
}
function festiveGreeting(){
 const phase=P.newYear();
 return phase==='eve'?'陪我一起倒数吧！':phase==='day'?'元旦快乐！给你拜个年～':'';
}
// One short, silent show. Positions are evaluated from elapsed time, not frame count.
let fireworksFrame=0,stillTimer=0,pendingGreeting=false;
const inLittleHome=()=>!bay&&!dialog&&!document.hidden&&!$('news-card').open&&!$('install-help').open;
function stopShow(){
 cancelAnimationFrame(fireworksFrame);
 clearTimeout(stillTimer);
 const sky=$('ny-sky');
 if(sky&&!sky.hidden){sky.hidden=true;sky.width=sky.height=1}
}
function fireworks(finale){
 stopShow();
 const sky=$('ny-sky'),ctx=sky?.getContext?.('2d');
 if(!ctx||!inLittleHome())return;
 const w=$('scene').clientWidth,h=$('scene').clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(2,window.devicePixelRatio||1);
 sky.width=w*ratio;sky.height=h*ratio;sky.hidden=false;
 ctx.scale(ratio,ratio);
 const party=$('ny-party'),top=party.offsetTop+party.offsetHeight;
 const space=Math.max(30,$('speech').offsetTop-top);
 const radius=Math.min(w*.25,Math.max(w*.165,space*.54));
 const palette=['#ffbd32','#ff7c9c','#63f0ff','#ffe685','#ff9254'];
 const plan=[[0,.23,.6,0],[.32,.78,.42,1],[.84,.49,.46,3]];
 if(finale)plan.push([2.05,.76,.59,2],[2.38,.29,.37,4],[3.48,.5,.45,1],
   [4.7,.18,.64,3],[4.94,.84,.55,0],[5.6,.55,.33,2],[6.9,.3,.52,1],[7.1,.72,.46,3],[7.48,.5,.58,0]);
 const shells=plan.map(([start,x,y,color])=>({
   start,x:x*w,y:top+y*space,color:palette[color],
   sparks:Array.from({length:50},(_,i)=>{
     const angle=i*2.4, speed=radius*(i%3===0?.43:.78+Math.random()*.27);
     return [speed*Math.cos(angle),speed*Math.sin(angle),1.18+Math.random()*.7];
   })
 }));
 ctx.lineCap='round';
 function trail(x,y,x0,y0,color,alpha,bold){
   ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);
   ctx.strokeStyle=color;ctx.lineWidth=bold?5:3.8;ctx.globalAlpha=alpha*.32;ctx.stroke();
   ctx.lineWidth=bold?2.3:1.45;ctx.globalAlpha=alpha;ctx.stroke();
   ctx.fillStyle='#fffbd7';ctx.beginPath();ctx.arc(x,y,bold?2.5:1.35,0,2*Math.PI);ctx.fill();
 }
 const duration=shells[shells.length-1].start+2.6;
 function paint(time){
   ctx.clearRect(0,0,w,h);
   ctx.fillStyle='#24103f';ctx.globalAlpha=.27*Math.min(1,time*2,duration-time);
   ctx.fillRect(0,0,w,h);
   for(const {start,x,y,color,sparks} of shells){
     const t=time-start-.65;
     if(t<-.65||t>1.9)continue;
     if(t<0){
       const height=Math.min(h*.4,190),drift=(w/2-x)*.31;
       const head=(t/.65)**2,tail=((t-.08)/.65)**2;
       trail(x+drift*head,y+height*head,x+drift*tail,y+height*tail,'#ffd560',Math.min(1,(t+.65)*4),true);
       continue;
     }
     const old=Math.max(0,t-.17),a=1-Math.exp(-3*t),b=1-Math.exp(-3*old);
     if(t<.68){
       const glow=ctx.createRadialGradient(x,y,0,x,y,radius*.78);
       glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
       ctx.fillStyle=glow;ctx.globalAlpha=(.68-t)*.64;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
     }
     for(let i=0;i<sparks.length;i++){
       const [vx,vy,life]=sparks[i];
       if(t>=life)continue;
       const alpha=Math.min(1,(life-t)*1.4)*(.87+.13*Math.cos(i+t*12));
       trail(x+vx*a,y+vy*a+24*t*t,x+vx*b,y+vy*b+24*old*old,i%4===0?'#fff099':color,alpha,false);
     }
   }
 }
 if(reduce){
   paint(1.32);stillTimer=setTimeout(stopShow,3200);return;
 }
 let start,last=-100;
 function frame(at){
   if(start===undefined)start=at;
   const elapsed=(at-start)/1000;
   if(elapsed>=duration||!inLittleHome()){stopShow();return}
   if(at-last>=30){paint(elapsed);last=at}
   fireworksFrame=requestAnimationFrame(frame);
 }
 fireworksFrame=requestAnimationFrame(frame);
}
function celebrateNewYear(manual){
 if(!inLittleHome()||!P.newYear()||(!manual&&!pendingGreeting))return;
 const finale=!manual&&season==='day';
 pendingGreeting=false;
 if(manual)say(nextBlessing(),5200);
 else say(finale?'2027 来啦！新年快乐！':'今晚一起跨年！点倒计时放烟花～',finale?10500:6500);
 if(!s.focus&&!currentTask()&&!clip)animate('','✨');
 fireworks(finale);
}
function updateNewYear(now){
 const phase=P.newYear(now),button=$('ny-clock');
 if(!button)return;
 if(phase!==season){
   season=phase;
   $('ny-party').hidden=$('ny-gift').hidden=!phase;
   if(phase){
     app.dataset.festival=phase;
     const eve=phase==='eve';
     button.firstElementChild.textContent=eve?'跨年倒数':'元旦快乐';
     button.querySelector('b').textContent=eve?'':'2027';
     button.title='点我放烟花';
     pendingGreeting=true;
   }else{
     delete app.dataset.festival;
     pendingGreeting=false;stopShow();
     if(!hook)say();
   }
   // Do not recreate forms or interrupt a diary draft at the boundary.
   if(dialog==='dress')openPanel('dress',returnTo,true);
   if(dialog==='profile'&&$('look'))$('look').src=art+P.outfitFile(P.worn(s,now));
   if(dialog==='room'){
     const preview=$('body').querySelector('.rm-pig');
     if(preview)preview.src=art+P.outfitFile(P.worn(s,now));
   }
 }
 if(phase==='eve'){
   const remaining=Math.ceil((new Date(2027,0,1).getTime()-now)/1000);
   const value=[Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(n=>String(n).padStart(2,'0')).join(':');
   const digits=button.querySelector('b');
   if(digits.textContent!==value)digits.textContent=value;
 }
}
for(const id of ['ny-clock','ny-gift'])$(id)?.addEventListener('click',()=>celebrateNewYear(true));
function diaryBadge(){
 $('book-bead').hidden=s.book.read>=s.book.last;
 $('nav-logs').setAttribute('aria-label',$('book-bead').hidden?'手账':'手账，有新日记');
}
function render(){
 diaryBadge();
 $('name').textContent=s.name;$('level').textContent='Lv.'+s.level;$('coins').textContent=s.coins;
 $('xp').style.width=s.xp/s.goal*100+'%';
 $('wishTitle').textContent=s.wish.done?'今日心愿达成':s.wish.title;
 $('prize').textContent=s.wish.done?'✓':'+'+s.wish.reward+' 币';
 $('notice').hidden=s.stored;$('notice').textContent='本机存储暂时不可用，请先不要关掉页面。';
 for(const [id] of stats){$(id).textContent=s[id];$(id+'Bar').style.width=s[id]+'%'}
 for(const key of ['home','bay']){
  const on=key===(bay?'bay':'home');$('nav-'+key).classList.toggle('on',on);$('nav-'+key).setAttribute('aria-pressed',on);
 }
 app.classList.toggle('bay',bay);$('scene').setAttribute('aria-label',bay?'海湾钓鱼':'猪咪的小窝');
 $('care').hidden=bay;$('dock').hidden=!bay;
 updateLight();clock();showPet();T.update(s,bay,sceneTime,Date.now());
 updateNewYear(Date.now());
}
function apply(op,arg){
 const res=P.act(s,op,arg);
 render();
 if(!res.ok){if(dialog)showTip(res.text);else say(res.text);return false}
 if(op==='buy'){openPanel('buy',returnTo);showTip(res.text);return true}
 closePanel();say(res.text,res.text.length>28?6100:3800);
 const moves={pet:['wink','💗'],feed:['bounce',foodIcons[arg]],bath:['stretch','🫧'],nap:['nap','💤',4300],dress:['','✨'],fish:['bounce','✨'],rename:['wink','💗']};
 if(moves[op])animate(...moves[op]);else {clip='';showPet()}
 return true;
}
function cancelCast(){
 clearTimeout(hookTimer);hook='';$('rod').textContent='抛竿钓鱼';$('rod').classList.remove('bite');
 $('pond').hidden=true;$('pond').classList.remove('hit');
}
function cast(){
 if(!bay)return;
 if(hook){
   const caught=hook==='hit'&&Date.now()<=hookDeadline;
   cancelCast();
   if(!caught){say('慢一点，等浮漂动了再收竿。');return}
   const r=Math.random();
   apply('fish',r<.28?0:r<.53?1:r<.71?2:r<.86?3:r<.96?4:5);return;
 }
 if(s.energy<2+P.reserve(s)){say(P.reserve(s)?'要给学院留精力，先回小窝休息吧。':'先回小窝打个盹吧。');return}
 hook='wait';$('rod').textContent='等鱼咬钩…';say('等按钮变红再收竿哦！',0);$('pond').hidden=false;
 hookTimer=setTimeout(()=>{
  hook='hit';hookDeadline=Date.now()+2700;$('pond').classList.add('hit');$('rod').classList.add('bite');
  $('rod').textContent='快收竿！';say('有鱼啦！快点收竿！',0);
  hookTimer=setTimeout(()=>{cancelCast();say('哎呀，鱼溜走啦。再试一次？')},2700);
 },1300+Math.random()*2350);
}
function goBay(b){
 if(b)stopShow();
 cancelCast();bay=b;$('animal').style.left='';clip='';render();say();
 if(!b&&pendingGreeting)celebrateNewYear(false);
}
const foodIcons=['🍎','🍰','🍓','🍙'];
const btn=(id,text,arg='',cls='primary')=>'<button class="'+cls+'" data-do="'+id+'" data-arg="'+arg+'">'+text+'</button>';
const pic=i=>i===1?sprite(5):i===2?sprite(0):'<span class="pic">'+foodIcons[i]+'</span>';
function fishArt(i){
 const col=['#92b5b0','#c89544','#5f9e83','#ff864c','#89bedd','#f6b645'][i];
 return '<svg class="fishpic" viewBox="0 0 108 70"><path fill="'+col+'" d="M44 28Q39 8 70 7L62 28M41 44Q43 64 65 59L56 39M35 34Q8 13 4 15Q11 34 4 53Q18 49 35 34"/><ellipse cx="60" cy="35" rx="39" ry="'+[14,19,16,22,22,18][i]+'" fill="'+col+'"/><path d="M36 36q-8 0-12 8Q71 69 98 39Q72 53 36 36" fill="white" opacity=".33"/><path d="M46 23l-2 12m12-16-2 12m13-13-2 10" stroke="#fff" stroke-linecap="round" stroke-width="'+(i===3?7:3)+'" opacity=".7"/><circle cx="84" cy="30" r="4" fill="#453629"/></svg>';
}

function closePanel(){
 if(!dialog)return;
 ui={};dialog='';returnTo='';$('veil').hidden=true;$('body').textContent='';
 if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;
}
function refreshStatus(){
 const el=$('appstate');if(el)el.textContent=native?'随应用安装 · 本机存档':installed?'离线资源已就绪 · 本机存档 · '+PigReleases[0].version:installFailed?'离线资源尚未就绪，请联网后重新打开。':'正在准备离线资源，请保持联网。';
}
function openPanel(key,from='',keep=false){
 if(season)stopShow();
 if(key!==dialog)ui={};
 const scroll=keep?$('body').scrollTop:0;
 if(mods[key]&&key!=='academy')from='town';
 if(hook){cancelCast();say()}
 if(!dialog)lastFocus=document.activeElement;
 dialog=key;returnTo=from;
 const body=$('body');
 $('title').textContent=T.titles[key]||({profile:'我的猪咪',feed:'猪咪的小口袋',buy:'海湾小卖部',dress:'我的衣柜',fishbook:'海湾鱼册',academy:'专注 · 职业学院',finish:'结束这一轮？',logs:'成长手账',light:'小窝里的光'})[key];
 $('veil').hidden=false;$('tip').hidden=true;
 document.querySelector('.back').style.visibility=from?'visible':'hidden';
 let html='';
 switch(key){
 case 'town':html=T.menu(s,Date.now());break;
 case 'academy':case 'room':case 'garden':case 'travel':
   html=mods[key].render(s,ui,Date.now());break;
 case 'profile':
   html='<button id="profile-install" class="sub" data-install aria-haspopup="dialog">添加到主屏幕</button>'+
     '<div id="phone-height" role="group" aria-label="屏幕高度"><button id="phone-fill">铺满屏幕</button><button id="phone-compact">兼容高度</button></div>'+
     '<button id="open-news" aria-haspopup="dialog">'+glyph('mail')+'更新公告<span>v'+PigReleases[0].version+'</span></button>'+
     '<div class="card center"><img id="look" alt="当前装扮"><h3>相伴第 '+s.days+' 天</h3><p>Lv.'+s.level+'　经验 '+s.xp+' / '+s.goal+'　·　专注 '+s.focusCount+' 次</p></div>'+
     '<label for="nick" class="muted">猪咪的昵称</label><input id="nick" type="text" placeholder="取一个新名字" maxlength="20" enterkeyhint="done" autocomplete="off">'+btn('saveName','保存昵称')+
     '<p id="appstate" class="center"></p><p>进度只保存在当前浏览器或主屏幕应用里。换设备不会同步，清除网站数据会丢失进度。</p><button id="invite" class="sub">分享领养链接</button><div id="invite-result" role="status"></div>';
   break;
 case 'feed':case 'buy':
   html='<p>'+(key==='buy'?'有 '+s.coins+' 枚猪咪币 · 点价格买一份':'饱腹 '+s.full+' / 100 · 选一样小吃喂给猪咪')+'</p>';
   P.foods.forEach((f,i)=>{
    const buy=key==='buy';
    html+='<div class="row">'+pic(i)+'<span class="grow"><b>'+f.name+' × '+s.food[i]+'</b><small>饱腹 +'+f.full+'　开心 +'+f.joy+'</small></span>'+
      (buy?btn('purchase',f.price+' 币',i):s.food[i]?btn('eat','喂一口',i):btn('shop','补货',i,'sub'))+'</div>';
   });
   html+=key==='feed'?btn('shop','去小卖部  ›','','sub'):btn('feed','打开小口袋  ›','','sub');
   break;
 case 'dress':
   const wearing=P.worn(s);
   html='<p>点一套试穿，轻触猪咪还会打招呼哦。</p><div class="cellset">'+wardrobe().map((label,i)=>
    '<button class="cell '+(wearing===i?'active':'')+'" aria-pressed="'+(wearing===i)+'" data-do="wear" data-arg="'+i+'"><img alt="" id="wear'+i+'">'+label+'</button>').join('')+'</div>';
   break;
 case 'fishbook':
   html='<p>发现 '+s.fish.filter(n=>n>0).length+' / 6 种　·　累计钓到 '+s.fish.reduce((a,b)=>a+b,0)+' 条</p>'+
   '<div class="cellset">'+s.fish.map((n,i)=>'<div class="cell '+(n?'':'unknown')+'">'+fishArt(i)+(n?P.fishNames[i]+' × '+n:'未发现')+'</div>').join('')+'</div><div class="card"><h3>码头小贴士</h3><p>点抛竿，等按钮变红时再点一次收竿。每条鱼消耗 2 点精力，奖励 2 枚币和 1 点经验。</p></div>';
   break;
 case 'finish':
   html='<p>提前结束不会获得奖励，也不扣精力或累计本轮进度。</p>'+btn('focus','继续专注')+btn('stop','确认结束','','sub');break;
 case 'logs':
   html=PigNotebook.render(s,ui,Date.now());
   if(ui.edit){
     $('title').textContent='给猪咪添一张画';
     document.querySelector('.back').style.visibility='visible';
   }
   break;
 case 'light':
   html='<p>小窝默认随你的手机时间变换光线。也可以在这次打开时，留住喜欢的一刻。</p>'+
    [['auto','跟随时间'],['day','晴朗的白天'],['night','有星星的夜晚']].map(([id,n])=>btn('setLight',n,id,mode===id?'primary':'sub')).join('');break;
 }
 body.innerHTML=html;body.scrollTop=scroll;
 mods[key]?.bind?.(body,s,ui,command);
 if(key==='dress')wardrobe().forEach((n,i)=>{const node=$('wear'+i);dressArt(i).then(src=>node.src=src)});
 if(key==='profile'){
   $('open-news').onclick=showNews;
   $('invite').onclick=PigWelcome.share;
   window.PigScreen?.bindHeight();
   $('nick').value=s.name;const img=$('look');dressArt(P.worn(s)).then(src=>img.src=src);refreshStatus();
 }
 if(key==='logs'){
   PigNotebook.bind(body,s,ui,()=>openPanel('logs'));
   diaryBadge();
 }
 if(key==='logs'&&ui.events&&!ui.edit){
   for(const row of s.logs){
     const line=document.createElement('div'),d=new Date(row.at);
     line.style.cssText='padding:10px 2px;border-bottom:1px dashed #e5cdad;';
     const label=document.createElement('small'),p=document.createElement('p');
     label.textContent=(d.getMonth()+1)+' 月 '+d.getDate()+' 日　'+[d.getHours(),d.getMinutes()].map(t=>String(t).padStart(2,'0')).join(':');
     p.textContent=row.text;line.append(label,p);$('stories').append(line);
   }
 }
 clock();document.querySelector('.close').focus({preventScroll:true});
}
function command(k,arg){
 if(dialog==='logs'&&k.startsWith('book-')){
   PigNotebook.command(k.slice(5),ui);
   openPanel('logs');return;
 }
 if(dialog==='logs'&&k==='back'&&ui.edit){ui.edit=false;openPanel('logs');return}
 if(dialog==='fishbook'&&k==='back'&&returnTo==='logs'){
   dialog='logs';ui={events:true};openPanel('logs');return;
 }
 const [id,action]=k.split(':');
 if(action&&mods[id]&&dialog===id){
   if(mods[id].handle?.(s,action,arg,ui)){
     openPanel(id,returnTo);return;
   }
   const res=P.act(s,k,arg);
   render();
   if(res.ok){
     openPanel(id,returnTo,id==='room'||id==='garden'&&['feed','sell'].includes(action));
     if(id==='garden'&&action==='feed')animate('bounce',arg==='0'?'🍓':'🍉');
     if(id==='room'&&action==='home'){closePanel();goBay(false);say(res.text);return}
     say();
   }
   if(res.text)showTip(res.text);
   return;
 }
 switch(k){
 case 'close':closePanel();break;
 case 'focus':openPanel('academy');break;
 case 'back':if(returnTo)openPanel(returnTo);else closePanel();break;
 case 'home':case 'bay':goBay(k==='bay');break;
 case 'fishbook':openPanel(k,dialog==='logs'?'logs':'');break;
 case 'shop':openPanel('buy','feed');break;
 case 'wear':apply('dress',Number(arg));break;
 case 'purchase':apply('buy',Number(arg));break;
 case 'eat':apply('feed',Number(arg));break;
 case 'start':apply('focus',mods.academy.plan(s,ui,Number(arg)));break;
 case 'saveName':apply('rename',$('nick').value);break;
 case 'pet':case 'bath':case 'nap':case 'stop':apply(k);break;
 case 'cast':cast();break;
 case 'setLight':mode=arg;updateLight();closePanel();break;
 case 'wish':
   if(s.wish.done){say('今天的小心愿实现啦！明天再来呀。');break}
   if(bay)goBay(false);
   command(s.wish.op);break;
 default:openPanel(k);
 }
}
app.addEventListener('click',e=>{
 if(e.target===$('veil')){closePanel();return}
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 command(b.dataset.do,b.dataset.arg);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('install-help')?.open&&!$('news-card').open)closePanel();
 if(e.key==='Enter'&&e.target===$('nick'))command('saveName');
});
const pig=$('pig'),animal=$('animal');let grab=null;
pig.addEventListener('pointerdown',e=>{
 if(bay||e.button!==0||grab)return;
 const r=animal.getBoundingClientRect();
 grab={start:e.clientX,dx:e.clientX-r.left-r.width/2,moved:false,id:e.pointerId};
 pig.setPointerCapture(e.pointerId);
});
pig.addEventListener('pointermove',e=>{
 if(!grab||grab.id!==e.pointerId)return;
 if(!grab.moved&&Math.abs(e.clientX-grab.start)<7)return;
 grab.moved=true;animal.classList.add('dragging');
 const r=$('scene').getBoundingClientRect(),w=animal.offsetWidth/2+4;
 animal.style.left=100*Math.max(w,Math.min(r.width-w,e.clientX-grab.dx-r.left))/r.width+'%';
});
let ignoreClickUntil=0;
function release(e){
 if(!grab||grab.id!==e.pointerId)return;
 if(grab.moved){ignoreClickUntil=Date.now()+400;say('咻～搬到这里啦！');animate('wink','⭐')}
 grab=null;animal.classList.remove('dragging');
}
pig.addEventListener('pointerup',release);pig.addEventListener('pointercancel',release);
pig.addEventListener('click',()=>{
 if(Date.now()<ignoreClickUntil)return;
 if(hook){cast();return}
 const greeted=s.greeted&&(s.wish.done||s.wish.op!=='pet');
 if(apply('pet')&&greeted)say(P.newYear()?nextBlessing():choose(['ber，怎么又摸我！','喵～','再来一下嘛。','我的耳朵痒痒的！']));
});
function tick(){
 const before=s.focus?.phase,oldDay=s.day,oldJob=s.academy.task?.end,oldBook=s.book.last;
 const event=P.refresh(s);
 if(event.text||before!==s.focus?.phase||s.day!==oldDay){
   if(dialog==='finish'&&before!==s.focus?.phase)openPanel('academy');
   else if(dialog==='logs'&&ui.exchange)PigNotebook.refreshExchange($('body'),s,ui);
   else if(dialog==='town'||mods[dialog]||dialog==='logs'&&!ui.edit)openPanel(dialog,returnTo,true);
   if(event.text){say(event.text);if(dialog&&!(dialog==='logs'&&(ui.edit||ui.exchange||oldBook!==s.book.last)))showTip(event.text)}
 }
 if(dialog==='town')T.updateMenu(s,Date.now());
 else if(mods[dialog]?.tick?.(s,ui,Date.now()) || (dialog==='academy'&&oldJob!==s.academy.task?.end&&!event.text)) openPanel(dialog,returnTo,true);
 render();
 if(pendingGreeting)celebrateNewYear(false);
}
function reloadSave(){
 const next=P.latest();if(!next)return;Object.assign(s,next);render();
 if(dialog==='logs'&&ui.exchange)PigNotebook.refreshExchange($('body'),s,ui);
 else if(dialog&&dialog!=='profile'&&!(dialog==='logs'&&ui.edit))openPanel(dialog,returnTo);
}
window.addEventListener('storage',e=>{if(e.key===P.key)reloadSave()});
setInterval(()=>{if(!document.hidden)tick()},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopShow();if(hook){cancelCast();say()}}else tick()});
window.addEventListener('pageshow',tick);
if(window.pigWelcomeName){
 if(window.pigWelcomeName!==s.name)P.act(s,'rename',window.pigWelcomeName);
 render();if(!P.newYear()){say('我叫'+s.name+'！摸摸我的头吧～');animate('bounce','💗')}
}else{render();if(!P.newYear())say()}
const showNews=PigWelcome.setupNews(!!window.pigWelcomeName,()=>{
 if(P.newYear())return;
 if(!s.focus&&!s.academy.task&&!s.travel.trip){
   animate('wink','💌',1800);
   say('呼噜～我的信送到啦！');
 }
});
// Wait until the update letter has been read before lighting the first rocket.
if(pendingGreeting)celebrateNewYear(false);
$('news-card').addEventListener('close',()=>{if(pendingGreeting)celebrateNewYear(false)});
app.addEventListener('click',e=>{if(e.target.closest('[data-install]'))stopShow()});
delete window.pigWelcomeName;
if(!native && 'serviceWorker' in navigator && window.isSecureContext){
 const ready=async()=>{
   installed=false;
   if(navigator.serviceWorker.controller){
     try{
       installed=!!(await caches.match('./install.js'))&&!!(await caches.match('./notebook.js'));
     }catch{installFailed=true}
   }
   refreshStatus();
 };
 ready();
 navigator.serviceWorker.addEventListener('controllerchange',ready);
 const reminder=setTimeout(()=>{if(!installed){installFailed=true;refreshStatus()}},60000);
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
    if(navigator.serviceWorker.controller)clearTimeout(reminder);
    ready();
 }).catch(()=>{installFailed=true;ready()});
}else if(!native){installFailed=true;refreshStatus()}
app.setAttribute('data-ready','');
})();
