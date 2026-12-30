(() => {
'use strict';
const mods=globalThis.PigModules;
const titles={town:'海湾小镇',garden:'小菜园',room:'房间装修',travel:'环球旅行'};
const ids=['garden','room','travel'];
const badge=(id,s,now)=>id==='garden'?mods.garden.ready(s,now)>0:id==='travel'&&s.travel.trip?.end<=now;
const entry=(id,s,now)=>{
 const img={
  garden:'<i class="tw-plant"></i><i class="tw-plant tw-flower"></i>',
  room:'<div class="tw-model">'+mods.room.scene(s,-1,true)+'</div>',
  travel:'<img src="./assets/holiday.webp" alt="">'
 }[id];
 return '<button class="tw-card tw-'+id+'" data-do="'+id+'"><span class="tw-pic">'+img+'</span><span class="tw-name">'+titles[id]+'<i>›</i></span>'+
  '<small id="tw-'+id+'" class="'+(badge(id,s,now)?'tw-ready':'')+'">'+mods[id].status(s,now)+'</small></button>';
};
function menu(s,now) {
 return '<div class="tw-heading"><b>相伴第 '+s.days+' 天</b><span><i class="gold"></i>'+s.coins+'</span></div>'+
 '<div class="tw-cards">'+ids.map(id=>entry(id,s,now)).join('')+'</div>'+
 '<p class="center">职业学院搬到「专注」啦，去那里选课或打工吧。</p>';
}
function updateMenu(s,now){
 for(const id of ids){
   const el=document.getElementById('tw-'+id);
   if(!el)continue;
   const status=mods[id].status(s,now);
   if(el.textContent!==status)el.textContent=status;
   el.classList.toggle('tw-ready',badge(id,s,now));
 }
}
let roomKey='';
function update(s,bay,phase,now){
 const bead=document.getElementById('town-bead');
 bead.hidden=!ids.some(key=>badge(key,s,now));
 const view=document.getElementById('myRoom');
 view.hidden=bay||!s.room.active;
 if(!view.hidden){
   const key=JSON.stringify(s.room);
   view.dataset.phase=phase;
   if(roomKey!==key){roomKey=key;view.innerHTML=mods.room.scene(s,-1,true)}
 }
}
globalThis.Town={titles,menu,updateMenu,update};
})();
