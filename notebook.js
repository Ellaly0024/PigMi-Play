(() => {
'use strict';
const J=globalThis.PigJournal;
const format=d=>String(d).padStart(2,'0');
const dateKey=day=>new Date(day*86400000).toISOString().slice(0,10);
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
// The small changes in tilt and pressure are stable for every copy of a page.
// Pair punctuation with the preceding character so it cannot start a new line.
function hand(t,seed){
 let x=seed+1;
 const n=limit=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return (x>>>8)%limit};
 const glyphs=t.match(/(?:[0-9a-zA-Z]+|.)[，、。！？～…：]?/gu)||[];
 return '<span class="jr-words" aria-label="'+esc(t)+'">'+glyphs.map((c,i)=>{
   const slant=(n(13)-6)*1.06, base=(n(13)-6)*.30+Math.sin((i+seed)*.63)*.55;
   return '<i aria-hidden="true" style="transform:translateY('+base.toFixed(1)+'px) rotate('+slant.toFixed(1)+'deg) scale('+(0.94+.01*n(13)).toFixed(2)+')">'+esc(c)+'</i>';
 }).join('')+'</span>';
}
const stamp='<svg viewBox="0 0 44 36" width="35" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 16Q0 1 10 5L15 8Q22 6 29 8Q42 -1 39 16C49 36 3 43 4 21Z"/><ellipse cx="22" cy="24" rx="8" ry="5"/><path d="M13 15v2m17-2v2M19 23v2m6-2v2"/></svg>';
const pen='<svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"><path d="M3 20l1-5L16 3q3-2 5 3L9 19z M13 6l5 5M5 14l5 5"/></svg>';
const nav=(action,txt,selected)=>'<button data-do="book-'+action+'" aria-pressed="'+selected+'">'+txt+'</button>';
const pageBtn=(op,desc,disable,icon)=>'<button aria-label="'+desc+'" data-do="book-'+op+'"'+(disable?' disabled':'')+'>'+icon+'</button>';
function render(s,ui,now){
 const b=s.book,today=J.dayOf(now),end=Math.max(b.last,today,b.first);
 if(ui.day==null)ui.day=b.last>b.read?b.last:end;
 const day=ui.day=Math.min(end,Math.max(b.first,ui.day));
 const ink=b.ink[day];
 if(ui.edit)return PigInk.editor(ink);
 const tab='<div class="jr-tabs">'+nav('diary','猪咪日记'+(b.read<b.last&&(ui.events||ui.exchange)?' · 新':''),!ui.events&&!ui.exchange)+nav('exchange','交换日记',!!ui.exchange)+nav('events','活动记录',!!ui.events)+'</div>';
 if(ui.events)return tab+'<div class="card"><h3>在一起的第 '+s.days+' 天</h3><p>收集 '+s.fish.filter(Boolean).length+' 种鱼　·　一起专注 '+s.focusCount+' 轮</p></div>'+
    '<button class="sub" data-do="fishbook">看看海湾鱼册  ›</button><h3>最近的小事</h3><div id="stories"></div>';
 const page=J.page(s,day),date=new Date(day*86400000),draft=day>b.last;
 const styling={garden:'芽',fish:'海',travel:'旅',study:'学',work:'勤',room:'家',care:'暖',quiet:'梦'};
 const caption=(date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日　星期'+'日一二三四五六'[date.getUTCDay()];
 const control='<div class="jr-nav">'+pageBtn('prev','前一天',day<=b.first,'‹')+
    '<label>'+caption+'<svg viewBox="0 0 12 8" width="10" aria-hidden="true"><path d="M1 1L6 6 11 1" stroke="currentColor" stroke-width="2" fill="none"/></svg>'+
    '<input aria-label="选择日记日期" type="date" id="jr-date" min="'+dateKey(b.first)+'" max="'+dateKey(end)+'" value="'+dateKey(day)+'"></label>'+
    pageBtn('next','后一天',day>=end,'›')+'</div>';
 if(ui.exchange)return tab+control+'<section id="ex-board" aria-label="交换日记"></section>';
 const tag=draft?'草稿 · 21:00 写好':'晚九点 · 已写好';
 const close='<div class="jr-sign"><span>画于 '+date.getUTCFullYear()+'.'+format(date.getUTCMonth()+1)+'.'+format(date.getUTCDate())+'</span><b>'+hand('猪咪',day+36)+'</b>'+stamp+'</div>';
 return tab+control+'<article class="jr-paper jr-'+page.kind+'"><div class="jr-state"><b>'+tag+'</b><i>'+styling[page.kind]+'</i></div>'+
  '<h3>'+hand(page.title,day)+'</h3>'+
  '<div class="jr-picture">'+PigSketch(page.sketch,page.outfit,day)+'</div>'+
  '<div class="jr-lines">'+page.lines.map((v,i)=>'<p>'+hand(v,day+i*73)+'</p>').join('')+'</div>'+close+
  (ink?'<div class="jr-sketch"><small>你画给我的</small>'+PigInk.preview(ink)+'</div>':'')+
  '</article><div class="jr-actions"><span>'+(draft?'睡前再来看我呀':'这一页只留在本机')+'</span><button data-do="book-draw">'+pen+(ink?'编辑涂鸦':'添一张画')+'</button></div>';
}
function bind(root,s,ui,open){
 if(ui.edit){
   const date=ui.day;
   const back=()=>{ui.edit=false;open()};
   PigInk.bind(root,s.book.ink[date],raw=>{
     if(!PigLife.draw(s,date,raw))return false;
     back();
     if(raw)root.querySelector('.jr-sketch')?.scrollIntoView({block:'nearest'});
     return true;
   },back);
   return;
 }
 if(ui.events)return;
 if(ui.exchange)PigExchange.mount(root,s,ui.day,{hand,pen,stamp});
 else PigLife.readPage(s,ui.day);
 const date=root.querySelector('#jr-date');
 const selectDay=()=>{
    if(!date.value)return;
    const d=Date.parse(date.value+'T00:00:00Z')/86400000;
    if(Number.isInteger(d)&&d!==ui.day){ui.day=d;open()}
 };
 date.addEventListener('input',selectDay);
 date.addEventListener('change',selectDay);
}
function command(action,ui){
 if(action==='draw')ui.edit=true;
 if(action==='prev')ui.day--;
 if(action==='next')ui.day++;
 if(action==='today')ui.day=J.dayOf(Date.now());
 if(['diary','events','exchange'].includes(action)){
   ui.exchange=action==='exchange';
   ui.events=action==='events';
 }
}
// A timer or the 21:00 bell must not replace the editor under the keyboard.
function refreshExchange(root,s,ui){
 const end=Math.max(s.book.last,J.dayOf(Date.now()),s.book.first);
 root.querySelector('#jr-date').max=dateKey(end);
 root.querySelector('[data-do="book-next"]').disabled=ui.day>=end;
 root.querySelector('.jr-tabs [data-do="book-diary"]').textContent='猪咪日记'+(s.book.read<s.book.last?' · 新':'');
 PigExchange.sync(root,s,ui.day);
}
globalThis.PigNotebook={render,bind,command,refreshExchange};
})();
