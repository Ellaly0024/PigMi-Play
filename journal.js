(() => {
'use strict';
// Dates are local civil days, independent of the number of hours in a day.
const dayOf=at=>{
 const d=new Date(at);
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
};
const afterBell=at=>new Date(at).getHours()>=21;
const validDay=d=>Number.isSafeInteger(d)&&d>=0&&d<=1000000;
const outfit=n=>Number.isInteger(n)&&n>=0&&n<=11?n:0;
function diaryLook(s,d,now){
 if(!s.festive?.auto||!globalThis.PigLife?.worn)return s.outfit;
 const date=new Date(d*86400000);
 const bell=+new Date(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate(),21);
 return globalThis.PigLife.worn(s,Math.min(now,bell));
}
const word=v=>typeof v==='string'&&/^[\u3400-\u9fff]{1,12}$/.test(v)?v:'';
const kinds=['garden','fish','travel','study','work','room','care','quiet'];
const fields=['fish','focus','work','study','travel','letter','trip','plant','harvest','water','furniture','feed','pet','bath','nap','dress','hello','quiz','wish'];
const clothes=['小猪本来的样子','小厨师','小黄鸭','小巫师','小草莓','小绅士','小水手','小侦探','小恐龙','小博士','实验服','大橘大利袄'];
const facts=raw=>{
 const a={};
 for(const key of fields)if(Number.isInteger(raw?.[key])&&raw[key]>0)a[key]=Math.min(100000,raw[key]);
 for(const k of ['catch','dish','city','gift','flower','decor','job','crop'])if(word(raw?.[k]))a[k]=raw[k];
 return a;
};
function note(s,at,text='',op=''){
 const b=s.book;if(!b||!Number.isFinite(at))return;
 // At 21:00 exactly, include timers settled before sealing. Later actions start the next page.
 const d=new Date(at),day=dayOf(at);
 const tick=!text.startsWith('初次见面')&&afterBell(at)&&(d.getHours()>21||d.getMinutes()+d.getSeconds()+d.getMilliseconds()>0);
 const key=Math.max(day+(tick?1:0),b.last+1);
 if(!validDay(key)||day<b.first-1||key<b.first||day<b.last)return;
 const a=b.bins[key]??={};
 const hit=(k,n=1)=>{a[k]=Math.min(100000,(a[k]||0)+n)};
 let m;
 if(m=/^一起专注了 (25|50) 分钟/.exec(text))hit('focus',Number(m[1]));
 // A single completion can contribute both focus minutes and an academy activity.
 if(m=/^钓到一条([\u3400-\u9fff]{1,8})/.exec(text)){hit('fish');a.catch=m[1]}
 else if(m=/^收到([\u3400-\u9fff]{1,12})的明信片和([\u3400-\u9fff]{1,12})/.exec(text)){hit('travel');a.city=m[1];a.gift=m[2]}
 else if(text.startsWith('一封旅行来信'))hit('letter');
 else if(op==='travel:pack'||/^带上.+出发啦/.test(text))hit('trip');
 else if(m=/^种下了(草莓|西瓜|向日葵)/.exec(text)){hit('plant');a.crop=m[1]}
 else if(m=/^(?:采了 \d+ 份)?(草莓|西瓜|向日葵)(?:，装进|开花)/.exec(text)){hit('harvest');a.flower=m[1]}
 else if(op==='garden:water'||/^(草莓|西瓜|向日葵)喝饱水/.test(text))hit('water');
 else if(m=/^添了一件([\u3400-\u9fff]{1,10})/.exec(text)){hit('furniture');a.decor=m[1]}
 else if(op==='room:move'||op==='room:home'||op==='room:place')hit('furniture');
 else if(m=/^啊呜(?:一口|，自己种的)(苹果|小蛋糕|草莓|西瓜|饭团)/.exec(text)){a.dish=m[1];hit('feed')}
 // Pre-2.3.1 work logs name the wage only and represent one shift.
 else if(m=/(?:^| )(面包房|灯塔|侦探社|研究室|天文台) · [^，]+，(?:完成 ([12]) 班，)?工资 \+/.exec(text)){hit('work',Number(m[2]||1));a.job=m[1]}
 else if(m=/(?:^| )(?:烘焙|航海|侦探|学术|占星)课 · [^，]+，完成 ([12]) 节课/.exec(text))hit('study',Number(m[1]));
 else if(op==='academy:quiz'||text.includes('入学小考答对'))hit('quiz');
 else if(op==='pet'||text.startsWith('摸摸小耳朵'))hit('pet');
 else if(op==='bath'||text.startsWith('泡泡飞走'))hit('bath');
 else if(op==='nap'||text.startsWith('打了个小盹'))hit('nap');
 else if(op==='dress'||/^换好啦|^换回最初/.test(text))hit('dress');
 else if(text.startsWith('初次见面'))hit('hello');
 if(text.includes('心愿达成'))hit('wish');
}
function story(day,raw,suit){
 const a=facts(raw), ideas=[];
 const pick=(...opts)=>opts[(day*31+ideas.length*7+suit)%opts.length];
 const add=(kind,title,line,extra)=>ideas.push({kind,title,line,extra});
 if(a.travel)add('travel','我的蹄印邮票',pick('拆开明信片，'+a.city+'的风就跑出来啦。','我把'+a.city+'装进一张小小的明信片里，差点没装下。'),'给你带的'+a.gift+'，我想放在你一眼就看得见的地方。');
 if(a.harvest){
   const item=a.flower||'果子';
   add('garden',item+'长大啦',item==='向日葵'?'我收下了一朵向日葵，好像把小太阳也摘下来了。':pick('今天收了'+item+'。我偷偷挑了个最圆的，想留给你。','我把'+item+'收进小果篮，走一步，就闻到一小口甜。'),a.water?'浇过的水，原来会变成这么可爱的东西。':'明天再来看看我的三小块地，好不好？');
 }
 if(a.fish)add('fish','海湾有个小秘密',pick('我今天钓到了'+(a.fish>1?a.fish+' 条鱼，其中一条是':'一条')+(a.catch||'小鱼')+'！','浮漂一抖，我的小蹄子也抖了一下。钓上来的是'+(a.catch||'小鱼')+'。'),'我想把浪花也钓回来，给你看看它刚才有多亮。');
 if(a.focus)add('study','两只耳朵都认真了',pick('今天陪你专注了 '+a.focus+' 分钟。我连尾巴都尽量不乱动。','我们一起认真了 '+a.focus+' 分钟。写到这里，我的小蹄子还有点酸。','番茄钟响了。我把一起专注的 '+a.focus+' 分钟，圈成一颗大番茄。','我竖着耳朵陪了你 '+a.focus+' 分钟。嘘，我很安静吧。'),pick('小小声喵一下，算是给我们两个盖章。','给你画一朵小红花。旁边那朵小的归我。','等我伸个懒腰，再来牵你的手。'));
 if(a.work)add('work','今天我发工资啦','我去'+(a.job||'小镇')+'打工啦。'+(a.work>1?'今天上了 '+a.work+' 班，':'')+'猪咪币掉进口袋，叮的一声。','我打算攒一攒，挑个你喜欢的小东西。');
 if(a.study||a.quiz)add('study','小蹄子的课堂笔记',a.study?'今天上了 '+a.study+' 节课。我想把新学的东西都讲给你听。':'入学小考答对啦。我在心里给自己画了颗大星星。','字写得有一点歪，你要歪着脑袋看哦。');
 if(a.furniture)add('room','小窝挪一挪',a.decor?'小窝里多了'+a.decor+'。我左看右看，越看越喜欢。':'今天忙着布置小窝。我觉得这里还可以再放一点阳光。','挪呀挪，还是想把最舒服的位置留给你。');
 if((a.plant||a.water)&&!a.harvest)add('garden','把春天埋起来',a.crop?'我把'+a.crop+'种子藏进土里啦。':'我给小菜园浇了水。','趴下来听了好久，种子有没有说悄悄话呀？');
 if((a.trip||a.letter)&&!a.travel)add('travel','一封小小的信',a.letter?'有旅行来信啦，信封里藏着一个地方的名字。':'我背着小包出发了。先不告诉你要去哪儿。','想把路上最好看的一朵云留给你。');
 if(a.feed)add('care','分你一口',pick('你喂我的'+(a.dish||'那份点心')+'好好吃，我的耳朵都跟着嚼了两下。','我吃到了'+(a.dish||'好吃的')+'，嘴巴忙着吃，尾巴忙着高兴。','本来想把'+(a.dish||'点心')+'画下来。画到一半，被我吃完了。','我咬了一口'+(a.dish||'点心')+'，啊呜！再看一眼，只剩一小口啦。'),pick('ber，写着写着怎么又馋了。','如果纸也有味道就好了。','你那一口，我藏在画里啦。'));
 if(a.dress)add('care','今日穿搭小记',suit?(ideas.length?'我还':'我')+'换上了'+clothes[suit]+'，转一圈，再转一圈。':'换回小猪本来的样子，耳朵一下就松快啦。','我在纸上也给自己画了一套。');
 if(a.pet)add('care','再摸一下嘛',pick('你摸了摸我的脑袋。我本来想装酷，结果呼噜声先跑出来了。','今天被你摸了头。那一下好轻，我想把它夹在这页纸里。','你的手刚碰到耳朵，我就忍不住往你手心里拱。','摸摸头的时候，我偷偷把脑袋又伸过去一点点。'),pick('明天能不能也摸摸左边那只耳朵？','先喵一声。小声的，只有你听得到。','这行字有点抖，因为尾巴还在摇。'));
 if(a.bath)add('care','泡泡跑到耳朵上','洗完澡，我闻了闻自己的小蹄子。香香的！','剩下一颗小泡泡，我画下来送给你。');
 if(a.nap)add('quiet','枕头里有云','我打了个小盹，梦见自己变成一团棉花糖。','醒来一看，还好，卷卷的尾巴还在。');
 if(!ideas.length&&a.hello)add('care','你好呀，第一页','今天是我们的小日子开头。我把第一行字写得特别慢。','想了半天，还是先写一句，遇见你真好。');
 if(!ideas.length){
   const quiet=pick(['月亮有个猪鼻子','我想给月亮画个圆圆的鼻子。画完一看，怎么有点像我呀。'],['小猪的愿望','明天想跟你去看海。要是海风太大，我就用耳朵帮你挡一点。'],['我的小脚印','今天这页留白多一点。给你画一朵云，也给我的小蹄子留个盖章的地方。'],['一张晚安贴纸','在纸上画了一颗星星。ber，怎么越画越像一块小饼干。'],
    ['蹄子太圆了','想给你折一只纸飞机。我的小蹄子太圆，还是画一只好啦。'],
    ['晚安有多长','我想把晚安写得长一点，长到能盖住你的小脚丫。'],
    ['云朵小被子','如果云朵能当被子，我想挑最大最软的一朵，分你大半边。'],
    ['画歪啦','本来想写一个很圆的句号。咦，怎么又给它添了两个鼻孔。']);
   add('quiet',quiet[0],quiet[1],pick('等你有空，就来翻翻我的小本子呀。','把耳朵折好，晚安啦。','这一页的角角，留给你画。','睡前送你一个轻轻的，喵。'));
 }
 const first=ideas[0], second=ideas.find(x=>x.kind!==first.kind);
 let lines=[first.line,second?.line||ideas[1]?.line||first.extra];
 if(lines[0].startsWith('今天')&&lines[1].startsWith('今天'))lines[1]=lines[1].slice(2);
 if(a.wish&&lines.join('').length<59)lines.push(pick('小心愿也实现啦，盖个章！','心愿那一格，我画了颗心。','今天的心愿，打个小勾勾。'));
 const sketch=first.kind!=='care'?first.kind:a.feed?'snack':a.bath&&!a.dress&&!a.pet?'care':'cuddle';
 return {day,kind:first.kind,sketch,title:first.title,lines,outfit:suit};
}
function start(s,raw,now){
 const today=dayOf(now);
 const first=validDay(raw?.first)?raw.first:today;
 const b=s.book={first,last:first-1,read:first-1,bins:{},pages:{},ink:{}};
 if(!raw||!validDay(raw.first)){
   // Only infer recent events present in the previous version, never a made-up history.
   if(s.logs.some(row=>dayOf(row.at)===today-1))b.first=today-1;
   b.read=b.last=b.first-1;
   for(const row of [...s.logs].reverse())if(dayOf(row.at)>=b.first&&row.at<=now)note(s,row.at,row.text);
   return;
 }
 if(validDay(raw.last)&&raw.last>=first)b.last=raw.last;
 if(validDay(raw.read))b.read=Math.max(first-1,Math.min(b.last,raw.read));
 for(const [k,item] of Object.entries(raw.bins||{})){
   if(validDay(+k)&&+k>b.last&&+k<=b.last+3)b.bins[k]=facts(item);
 }
 for(const [k,p] of Object.entries(raw.pages||{})){
   if(!validDay(+k)||+k<first||+k>b.last||!p||!kinds.includes(p.kind)||typeof p.title!=='string'||!Array.isArray(p.lines)||!p.lines.every(t=>typeof t==='string'))continue;
   b.pages[k]={day:+k,kind:p.kind,sketch:p.kind==='care'&&['snack','cuddle'].includes(p.sketch)?p.sketch:p.kind,title:p.title.slice(0,30),outfit:outfit(p.outfit),lines:p.lines.slice(0,4).map(t=>t.slice(0,140))};
 }
 for(const [k,ink] of Object.entries(raw.ink||{})){
   if(validDay(+k)&&+k>=first&&+k<=b.last+1){
     const safe=globalThis.PigInk?.sanitize(ink);if(safe)b.ink[k]=safe;
   }
 }
}
function advance(s,now){
 const b=s.book,end=dayOf(now)-(afterBell(now)?0:1);
 if(end<=b.last)return false;
 // Empty days have deterministic stories, so years away never allocate a huge backfill.
 for(const [k,f] of Object.entries(b.bins)){
   if(+k>end)continue;
   if(+k>=b.first)b.pages[k]=story(+k,f,diaryLook(s,+k,now));
   delete b.bins[k];
 }
 if(!b.pages[end])b.pages[end]=story(end,{},diaryLook(s,end,now));
 b.last=end;
 return true;
}
function page(s,d){
 const b=s.book;
 if(!validDay(d)||d<b.first||d>Math.max(b.last,dayOf(Date.now())))return null;
 return b.pages[d]||story(d,b.bins[d],d>b.last?diaryLook(s,d,Date.now()):0);
}
globalThis.PigJournal={start,advance,note,dayOf,page};
})();
