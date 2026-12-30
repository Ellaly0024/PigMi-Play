(() => {
'use strict';
// One local record per civil day, independent of the pet save, activity log
// and share link. A draft never replaces a delivered letter until submission.
const J=globalThis.PigJournal;
const limit=1200;
const feelings={
  joy:['bounce.gif','开心得蹦起来了'],
  hug:['wink.gif','给你一个小猪抱抱'],
  rest:['nap.gif','趴在你身边陪你'],
  cheer:['stretch.gif','伸伸蹄子给你打气'],
  listen:['portrait.png','竖着耳朵听你说']
};
function read(raw){
  if(raw===null)return {};
  const obj=JSON.parse(raw);
  const valid=t=>typeof t==='string'&&t.length<=limit;
  if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('Invalid letter');
  if(obj.draft!=null&&!valid(obj.draft))throw Error('Invalid draft');
  const item=obj.entry;
  if(item&&(!valid(item.text)||!Object.prototype.hasOwnProperty.call(feelings,item.kind)||
     !Array.isArray(item.lines)||item.lines.length!==2||!item.lines.every(valid)))throw Error('Invalid reply');
  return obj;
}
function sync(root,s,day){
  const page=J.page(s,day),other=root.querySelector('#ex-other');
  if(!page||!other)return;
  root.querySelector('#ex-today').hidden=day===J.dayOf(Date.now());
  other.querySelector('i').innerHTML=PigSketch(page.sketch,page.outfit,day);
  other.querySelector('small').textContent=day>s.book.last?'猪咪的草稿 · 21:00 写好':'猪咪的日记 · 已写好';
  other.querySelector('strong').textContent=page.title;
}
function mount(root,s,day,{hand,stamp,pen}){
  const host=root.querySelector('#ex-board'),key='pigmi.exchange.v1.'+day;
  const get=id=>host.querySelector('#ex-'+id);
  host.innerHTML='<button id="ex-today" data-do="book-today" hidden>回到今天 ↗</button>'+
    '<button id="ex-other" data-do="book-diary"><i></i><span><small></small><strong></strong></span><b aria-hidden="true">›</b></button>'+
    '<div id="ex-content"></div><p id="ex-error" role="alert" hidden></p>';
  sync(root,s,day);
  const content=get('content');
  let raw,record;
  function warn(text){
    get('error').textContent=text;
    get('error').hidden=false;
  }
  try{raw=localStorage.getItem(key);record=read(raw)}
  catch{warn('这页交换日记暂时读不到。请检查本机存储，原有内容没有被改动。');return}
  function save(next){
    try{
      if(localStorage.getItem(key)!==raw){
        warn('另一页刚改过这篇日记。请先复制正在写的文字，再重新打开手账。');return false;
      }
      const value=next?JSON.stringify(next):null;
      if(value===null)localStorage.removeItem(key);
      else localStorage.setItem(key,value);
      raw=value;record=next||{};get('error').hidden=true;
      return true;
    }catch{
      warn('保存失败，请先复制文字，检查本机存储空间后再试。');return false;
    }
  }
  function write(){
    const {entry,draft}=record;
    content.innerHTML='<div class="ex-paper"><div class="ex-row"><label for="ex-text">'+pen+'写给猪咪</label><small id="ex-count"></small></div>'+
      '<textarea id="ex-text" rows="5" maxlength="'+limit+'" spellcheck="false" autocorrect="off" autocomplete="off" placeholder="今天，想跟猪咪说……"></textarea>'+
      '<div class="ex-row ex-foot"><small id="ex-status"></small>'+(entry?'<button id="ex-cancel">取消修改</button>':'')+'</div></div>'+
      '<button class="primary" id="ex-send">'+(entry?'重新交给猪咪':'交给猪咪')+'<svg width="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 9L21 3L15 21L11 13ZM11 13L21 3"/></svg></button>'+
      '<p class="ex-local">在本机根据文字和当天手账回信，日记不会上传。</p>';
    const input=get('text'),send=get('send');
    input.value=draft??entry?.text??'';
    function update(ok){
      get('count').textContent=input.value.length+' / '+limit;
      send.disabled=!input.value.trim();
      get('status').textContent=!ok?'草稿未保存':record.draft!=null?'草稿已保存在本机':entry?'重新交给我会换一封回信':'写完就回信，不用等到晚上';
    }
    update(true);
    input.oninput=()=>{
      const next=input.value!==''||entry?{entry,draft:input.value}:null;
      update(save(next));
    };
    if(entry)get('cancel').onclick=()=>{if(save({entry}))show()};
    send.onclick=()=>{
      const text=input.value;
      if(!text.trim()||text.length>limit)return;
      const page=J.page(s,day);
      if(!page){warn('这页的日期暂时不可用，请先复制文字。');return}
      const next=entry?.text===text?entry:{text,...PigReply(text,day,page)};
      if(save({entry:next})){
        show();
        root.scrollTop=0;
        get('reply').focus({preventScroll:true});
      }
    };
  }
  function show(){
    const {entry}=record,[image,action]=feelings[entry.kind];
    const art=matchMedia('(prefers-reduced-motion: reduce)').matches?'portrait.png':image;
    content.innerHTML='<div class="ex-memo"><div class="ex-row"><b>我的这一页</b><button id="ex-edit">'+pen+'改写</button></div>'+
      '<p id="ex-mine" class="ex-fold"></p><button id="ex-expand" aria-expanded="false" hidden>展开全文</button></div>'+
      '<article id="ex-reply" class="jr-paper ex-'+entry.kind+'" tabindex="-1" aria-label="猪咪的回信">'+
      '<div class="ex-head"><img width="70" height="70" alt="" src="./assets/'+art+'"><div><h3>'+hand('猪咪的回信',day)+'</h3><small>'+action+'</small></div></div>'+
      '<div class="jr-lines">'+entry.lines.map((line,i)=>'<p>'+hand(line,day+47+i*23)+'</p>').join('')+'</div>'+
      '<div class="jr-sign"><b>'+hand('猪咪',day+36)+'</b>'+stamp+'</div></article>'+
      '<div class="ex-row ex-bottom"><small>这一页只留在本机</small><button id="ex-delete">删除交换日记</button></div>'+
      '<div id="ex-check" hidden><p>删除这天的文字和回信？猪咪自己的日记和涂鸦会保留。删除后无法找回。</p>'+
      '<div class="ex-row"><button id="ex-keep">保留</button><button id="ex-confirm">确认删除</button></div></div>';
    const mine=get('mine'),expand=get('expand');
    mine.textContent=entry.text;
    expand.hidden=mine.scrollHeight<=mine.clientHeight+1;
    expand.onclick=()=>{
      const folded=mine.classList.toggle('ex-fold');
      expand.textContent=folded?'展开全文':'收起';
      expand.setAttribute('aria-expanded',String(!folded));
    };
    get('edit').onclick=()=>{write();get('text').focus()};
    get('delete').onclick=()=>{
      get('check').hidden=false;get('keep').focus({preventScroll:true});
      get('check').scrollIntoView({block:'nearest'});
    };
    get('keep').onclick=()=>{get('check').hidden=true;get('delete').focus()};
    get('confirm').onclick=()=>{if(save(null)){write();root.scrollTop=0}};
  }
  if(record.entry&&record.draft==null)show();else write();
}
globalThis.PigExchange={mount,sync};
})();
