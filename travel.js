(() => {
  'use strict';

  // Keep desktop_pet/Trips.cs order: name, landmark, souvenir, minutes, XP, three notes.
  // Archive entries are keyed by this stable index, never by the localized name.
  const places = [
    ["灯塔海湾","灯塔","粉贝壳",1,1,"我把耳朵贴在贝壳上，听见海浪也在说喵。你听听？","在沙滩写了你的名字。浪一来，海也偷偷读了一遍。","灯塔亮了一圈又一圈。我也挥了一圈又一圈蹄子，谁先看见谁呀？"],
    ["草莓山丘","果园","草莓果酱",5,3,"摘了满满一篮草莓。尝一颗，再尝一颗……还好，够熬一小罐！","草莓帽子差点被装进果篮。ber，我是来摘草莓的呀！","山丘上最后一颗草莓特别甜。猜猜我藏在哪个小罐子里了？"],
    ["萤火森林","月光湖","萤火灯",15,6,"我一眨眼，整片森林就跟着眨。今晚也给你留一盏小灯。","我跟萤火虫说好，一闪就是想你，两闪就是快回来。它一直闪。","走到林子尽头，湖里也有一片星星。小心，别踩湿了蹄子。"],
    ["云端牧场","风车","羊毛围巾",25,10,"山顶的云会咩咩叫！我跟着跑了半天，才发现是小羊。","数羊数到第七只，睡着的是我。醒来身上多了一条小围巾。","一只小羊认出我了，隔着山坡喊咩。我回了一声喵。"],
    ["枫叶车站","小火车","枫叶车票",50,20,"一片枫叶落在我鼻子上。列车员说，拿着它就能回家啦。","站长帮我盖了个章。我也想盖，一低头，车票上多了个小猪鼻子。","这次坐在靠窗的位置。窗外全是秋天，想分你半扇窗。"],
    ["极光雪镇","雪松","雪花水晶球",90,30,"极光在头顶打了个滚，我也在雪里打了个滚。给你带回一场小雪。","试着堆了个小雪猪。鼻子用了两颗松果，和我一模一样！","把水晶球倒过来，雪又下一次。这样你什么时候想看都行。"],
    ["北京","中国 · 天坛","宫灯",1,1,"天坛的蓝瓦好像把晴天收起来了。晚上我给你点一盏小宫灯。","我在回音壁边小声说了声喵。是谁也跟着喵了一声呀？","胡同口买的糖葫芦，第一颗最红。小心，咬下去会咔嚓一声。"],
    ["上海","中国 · 东方明珠","白玉兰",5,3,"在外滩等到灯亮，江面多了一颗摇摇晃晃的东方明珠。","轮渡开过黄浦江，江风把背包带吹成了蝴蝶结。","弄堂里飘出葱油香。我明明在散步，怎么走进面馆了？"],
    ["东京","日本 · 东京塔","招财猫",15,6,"东京塔下的小猫一直向我招手。我举起蹄子，跟它挥了半天。","今天的小任务是找一碗比我的脸还大的拉面。任务完成！","站台响起了小曲子。电车开走了，我还在跟着扭屁股。"],
    ["曼谷","泰国 · 金色寺庙","小象摆件",25,10,"风吹过金色的屋檐，叮叮当当。小象替我把声音带回来啦。","芒果糯米饭软乎乎的，我把最后一口留给你啦。","坐着小船去看水市，回来时背包里多了一颗好大的椰子。"],
    ["新加坡","新加坡 · 鱼尾狮","兰花胸针",50,20,"鱼尾狮会喷水！我学了一下，呛了一小口，ber，别笑。","阵雨来得好快。躲在大叶子底下，听了一首雨点写的歌。","晚上花园里的大树亮起来啦。我也想把你桌边那一棵点亮。"],
    ["迪拜","阿联酋 · 哈利法塔","金色沙漏",90,30,"我仰着头找哈利法塔的尖尖，帽子掉了三回。","风在沙丘上画波浪，我用蹄子给它盖了个章。","沙漏漏完了，我又翻了个面。还想在落日里多坐一会儿。"],
    ["巴黎","法国 · 埃菲尔铁塔","马卡龙",5,3,"在铁塔下买了两颗马卡龙。粉色给你，另一颗……已经在肚子里啦。","塞纳河边有个画家画了我。鼻子占了半张纸，像吗？","面包店刚开门，整条街都香了。我顺着味道跑得特别快。"],
    ["伦敦","英国 · 大本钟","红巴士",15,6,"坐在红巴士的二楼，等大本钟敲响。旁边给你留了个靠窗位。","伦敦下起小雨，我的耳朵刚好能给小麻雀挡一挡。","公园里的鸭子排成一列。我跟在最后，走着走着就到湖边了。"],
    ["罗马","意大利 · 斗兽场","冰淇淋",25,10,"斗兽场有好多拱门。我数到一半，冰淇淋就滴到蹄子上了。","今天的冰淇淋有三层，走到喷泉边只剩一个脆筒了。","许愿池边，我认真许了个愿。说出来怕不灵，回家再抱你一下。"],
    ["巴塞罗那","西班牙 · 圣家堂","彩瓷蜥蜴",50,20,"阳光穿过彩窗，把小蹄子染成了彩虹。给你挑了只同款小蜥蜴。","我在公园找到了彩色蜥蜴。它坐得好稳呀，我也试了三秒。","海边有一阵吉他声。我踢了两下小蹄子，居然有人鼓掌！"],
    ["阿姆斯特丹","荷兰 · 运河","郁金香",90,30,"运河边的房子挤在一起，像一排来偷看我写信的小朋友。","桥上有辆自行车，车筐里全是花。我还以为它也要去郊游。","给你的郁金香包好了。骑车慢一点，免得花瓣飞走。"],
    ["伊斯坦布尔","土耳其 · 蓝色清真寺","花纹瓷盘",1,1,"蓝色的花纹绕了一圈又一圈。我挑了个小盘子，装咱们的点心。","坐船吹吹风，海鸥一路跟着。它一定闻到我包里的面包了。","有只猫趴在我的座位上。我俩挤了挤，正好能一起晒太阳。"],
    ["纽约","美国 · 自由女神像","自由火炬",25,10,"自由女神举着火炬，我举着小蹄子。猜猜谁先累啦？","今天学会了在中央公园找松鼠。先坐好，等它来找你。","城市的灯一格格亮起来。你那扇窗，今天也早点关灯呀。"],
    ["旧金山","美国 · 金门大桥","缆车模型",50,20,"雾从金门大桥底下钻出来，像给大海盖了一床被子。","叮叮车爬坡时，我也在座位上偷偷用力。","码头上的海狮打了个哈欠，传给我了。现在传给你。"],
    ["里约热内卢","巴西 · 面包山","沙滩足球",90,30,"在面包山下踢球，球滚进了海里。浪花帮我传了回来！","我在沙滩上印了一串小蹄印，最后一对特意留给你。","鼓声一响，尾巴就自己打起了拍子。按不住，真的按不住。"],
    ["开罗","埃及 · 吉萨金字塔","小金字塔",5,3,"大金字塔带不动，我就挑了个小的。抖抖背包，里面还有沙。","骑在骆驼背上，一晃一晃的，差点把午觉也睡完了。","尼罗河上的白帆慢慢飘，我趴在岸边看它拐了个弯。"],
    ["开普敦","南非 · 桌山","企鹅玩偶",1,1,"桌山平平的，像你的书桌。岸上的小企鹅走路怎么和我一样？","山顶飘来一片白云。谁给桌山铺了这么大的桌布？","小企鹅一头扎进海里。我只伸了一只蹄子，哇，好凉！"],
    ["悉尼","澳大利亚 · 悉尼歌剧院","回旋镖",15,6,"海边的歌剧院像一把白帆。我把想你丢出去，又飞回来了。","港湾的风吹走了我的帽子。还好，它落在一只空椅子上。","坐完最后一班渡轮，口袋里还装着一点咸咸的海风。"],
    ["香港","中国 · 维多利亚港","红帆船",5,3,"天星小轮靠岸了，维港的灯一盏一盏亮起来。我又坐回去了一趟。","叮叮车从街角开来。坐到上层第一排，给你留了靠窗的位子。","小红帆从楼影里钻出来，把水里的霓虹轻轻划成了两半。"],
    ["澳门","中国 · 大三巴牌坊","葡式蛋挞",5,3,"爬完大三巴的台阶才拆开蛋挞。酥皮掉在蹄子上，一点都没浪费。","金莲花在阳光下闪闪发亮。我在小本子上描了好久，才画到第三片花瓣。","顺着黑白石子铺的波浪走，我走得摇摇晃晃，好像又坐上了船。"],
    ["北京天安门","中国 · 天安门广场","京燕风筝",10,5,"天还没亮，我就踮着蹄子等在广场上。国歌响起来的时候，太阳也升起来啦。","广场上的大花篮比我家屋顶还高。我数到第十朵，就被风吹乱啦。","城楼的红墙衬得天特别蓝。瞧，我给你挑的沙燕风筝也有一双圆眼睛。"]
  ];
  const gifts = Array.from('🐚🍓🏮🧣🍁❄🏮🌸🐱🐘🪻⌛🍪🚌🍦🦎🌷🍽🗽🚃⚽🔺🐧🪃⛵🥧🪁');
  const knot = '<svg viewBox="0 0 36 36" aria-hidden="true"><g fill="none" stroke="#d84138" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8C6 0 30 0 18 8L6 20C-2 11 2 7 10 15L18 23L30 11C38 20 34 24 26 16ZM14 24L12 33M22 24L24 33"/><path d="M18 7L27 16L18 25L9 16Z" fill="#fb6657"/><path d="M18 11L23 16L18 21L13 16Z" stroke="#ffe580"/></g><circle cx="18" cy="26" r="2.6" fill="#ee9c1c"/></svg>';
  const mill = '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 16V35" stroke="#986945" stroke-width="3" stroke-linecap="round"/><g>'+['#e96949','#f1ab33','#2da18e','#5998cc'].map((c,i)=>'<path transform="rotate('+i*90+' 18 16)" d="M18 16Q6 14 7 1L18 5Z" fill="'+c+'"/>').join('')+'</g><circle cx="18" cy="16" r="3" fill="#fff4d4" stroke="#c97929"/></svg>';
  const charms = [['🧭','指南针','全世界'],[knot,'中国结','亚洲'],[mill,'风车','欧洲'],['⚓','船锚','美非澳']];
  // Each meal consumes one item from the existing mobile pocket except the complimentary rice ball.
  const meals = [['🍙','小饭团',-1,0],['🍎','苹果',0,2],['🍓','草莓',2,3],['🍰','小蛋糕',1,4]];
  const total = travel => travel.visits.reduce((a,b)=>a+b,0);
  const known = travel => travel.visits.filter(Boolean).length;
  const index = (id,n) => Number.isInteger(id) && id>=0 && id<n;
  const isDate = n => Number.isSafeInteger(n) && n>=0 && n<=8640000000000000;
  const region = i => i>=24 ? 1 : Math.floor(i/6);
  const matches = (id,charm) => charm===0 || region(id)===charm;
  const duration = (id,count) => count===0 ? 30000 : places[id][3]*60000;

  function restore(raw){
    const visits = places.map((_,i)=>index(raw?.visits?.[i],1e9+1) ? raw.visits[i] : 0);
    const dates = places.map((_,i)=>visits[i] && isDate(raw?.dates?.[i]) ? raw.dates[i] : 0);
    const t = raw?.trip;
    const out = {visits, dates, trip:null};
    if(t && index(t.id,places.length) && index(t.meal,meals.length) && index(t.charm,charms.length)
        && matches(t.id,t.charm) && isDate(t.start) && isDate(t.end)
        && t.end-t.start===duration(t.id,total(out))){
      const {id,meal,charm,start,end} = t;
      out.trip = {id,meal,charm,start,end,arrived:t.arrived===true};
    }
    return out;
  }

  function choose(t,charm,now){
    // Surprise routes for the three commemorative days, only when the charm allows Asia.
    const d=new Date(now);
    const special=({701:24,1220:25,1001:26})[(d.getMonth()+1)*100+d.getDate()];
    if(special && matches(special,charm)) return special;
    const options=places.map((_,i)=>i).filter(i=>matches(i,charm) && t.visits[i]<1e9);
    const fresh=options.filter(i=>!t.visits[i]);
    let pool=fresh.length ? fresh : options;
    if(!charm && fresh.length){
      // See every region before circling back to one already discovered.
      const explored=new Set(options.filter(i=>t.visits[i]).map(region));
      const uncharted=pool.filter(i=>!explored.has(region(i)));
      if(uncharted.length)pool=uncharted;
    }
    return pool[Math.floor(Math.random()*pool.length)];
  }

  const fail = text => ({ok:false,text});
  function act(s,op,arg,now){
    const t=s.travel, trip=t.trip;
    if(op==='pack'){
      if(trip) return fail('先结束这趟旅程吧。');
      if(typeof arg!=='string'||!/^([0-3]),([0-3])$/.test(arg))return fail('选一份便当和一个挂件吧。');
      const [meal,charm]=arg.split(',').map(Number);
      const food=meals[meal][2];
      if(food>=0 && !s.food[food])return fail('这份便当用完啦，换成免费小饭团吧。');
      const id=choose(t,charm,now);
      if(id===undefined)return fail('这个方向的明信片已收满啦！');
      if(food>=0)s.food[food]--;
      t.trip={id,meal,charm,start:now,end:now+duration(id,total(t)),arrived:false};
      return {ok:true,text:'带上'+meals[meal][1]+'和'+charms[charm][1]+'出发啦，等我的信！'};
    }
    if(!trip) return fail('先给我装个小背包吧。');
    const ready = trip.arrived || now>=trip.end;
    const {id,meal}=trip;
    if(op==='cancel'){
      if(ready)return fail('已经到家啦，快来拆信！');
      const food=meals[meal][2];
      if(food>=0)s.food[food]++;
      t.trip=null;
      return {ok:true,text:food<0?'提前回来抱抱你！':'提前回家啦，便当已经放回小口袋。'};
    }
    if(op!=='collect' || !ready)return fail('信还在路上呢。');
    const [name,,gift,,base]=places[id];
    const xp=base+meals[meal][3];
    t.visits[id]++;
    t.dates[id]=now;
    t.trip=null;
    return {ok:true,text:'收到'+name+'的明信片和'+gift+'，经验 +'+xp,xp};
  }

  function advance(s,now,{log}){
    const trip=s.travel.trip;
    if(!trip || trip.arrived || now<trip.end)return;
    trip.arrived=true;
    const text='一封旅行来信到了，快来拆开吧！';
    log(s,trip.end,text);
    return {changed:true,text};
  }

  function countdown(t,now){
    const n=Math.ceil(Math.max(0,t.end-now)/1000);
    return [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
  }
  function status(s,now){
    const t=s.travel;
    if(t.trip)return t.trip.arrived||t.trip.end<=now?'来拆明信片！':'在途 '+countdown(t.trip,now);
    return total(t)?'足迹 '+known(t)+' / '+places.length:'首趟 30 秒';
  }
  // A fold-out landscape for each stamp. Landmarks share an 80×80 artboard.
  const path=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"/>';
  const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const line=(d,c,w=2)=>path(d,'none',c,w);
  function landmark(id){
    const brick='#d76349',sun='#ffd070',paper='#fffae4',pine='#2c837c',blue='#405773',gold='#e89038';
    const tree=(x,y)=>'<g transform="translate('+x+' '+y+')">'+line('M0-12V0',blue,4)+path('M-12-7L0-41L12-7Z',pine)+'</g>';
    const arch=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M0 0V-8a5 5 0 0 1 10 0V0',blue)+'</g>';
    const roof=(x,y,w,c)=>'<g transform="translate('+x+' '+y+') scale('+w/40+' 1)">'+path('M-40 0Q-17 0 0-16Q17 0 40 0Z',c)+line('M-40 0H40',sun,2)+'</g>';
    const row=(x,y,n,dx,fn)=>Array.from({length:n},(_,i)=>fn(x+dx*i,y)).join('');
    const tower=line('M40 8V1',blue)+path('M26 80L34 32H46L54 80',paper)+path('M30 34V15H50V34M24 15L40 4L56 15',brick)+path('M34 21H46V31H34',sun)+line('M29 57H51M32 43H48',brick,7);
    const spire=(x,y,h)=>path('M'+(x-6)+' '+y+'l4-'+(h-10)+' 2-10 2 10 4 '+(h-10)+'Z',sun,brick,1);
    switch(id){
    case 0:return tower;
    case 1:return row(2,58,4,23,(x,y)=>dot(x,y,17,pine)+dot(x-4,y,5,brick)+dot(x+5,y-7,4,brick)+line('M'+x+' 69v11',blue,4));
    case 2:case 5:return row(3,80,4,24,tree)+tree(40,59)+[6,27,47,71].map(x=>dot(x,18+x%13,2,sun)).join('');
    case 3:return path('M20 80L30 29H50L60 80',paper)+roof(40,30,18,brick)+line('M30 50H50',pine,7)+line('M14 4L66 56M66 4L14 56',brick,7)+dot(40,30,6,sun);
    case 4:return path('M0 49H53V32H75V70H0Z',brick)+path('M6 50V27H24V50M49 29H79V34H49',blue)+dot(64,45,7,sun)+row(11,71,3,26,x=>dot(x,71,8,blue))+dot(19,15,10,paper)+dot(39,7,12,paper);
    case 6:return path('M11 80V54H20V33H27V19H53V33H60V54H69V80',brick)+roof(40,58,40,blue)+roof(40,39,29,blue)+roof(40,23,20,blue)+dot(40,6,3,sun)+row(20,77,4,11,arch);
    case 7:return line('M40 5V60M19 80L40 39L61 80',blue,4)+dot(40,24,7,brick)+dot(40,54,14,brick)+dot(35,51,5,sun);
    case 8:case 12:return line('M40 0V10',blue)+path('M7 80Q34 58 37 10H43Q46 58 73 80H55A15 14 0 0 0 25 80Z',id===8?brick:blue)+line('M17 61H63M28 39H52M34 20H46',id===8?paper:sun,4);
    case 9:case 15:return row(10,80,5,15,x=>spire(x,80,76-Math.abs(x-40)))+path('M27 80V60Q40 32 53 60V80',gold)+arch(35,80);
    case 10:return path('M25 80Q52 71 30 50L33 21L48 17Q72 20 63 45L54 57L70 80Z',paper)+dot(41,31,3,blue)+line('M34 40Q3 30 -10 74','#efffff',5);
    case 11:return path('M16 80V57H24V39H31V25H38L42 0V31H46V49H53V62H61V80',blue)+line('M38 35V77M49 57V77',paper,3);
    case 13:return path('M25 80V28H55V80',gold)+roof(40,29,19,blue)+spire(40,23,23)+dot(40,45,12,blue)+dot(40,45,10,paper)+line('M46 45H40V38',blue)+row(32,80,2,10,x=>line('M'+x+' 64V78',sun,4));
    case 14:return path('M0 80V34L31 40V48L70 32V80',sun)+row(4,75,4,16,arch)+row(4,56,4,16,arch);
    case 16:return row(0,80,4,22,x=>'<g transform="translate('+x+' 80)">'+path('M0 0V-40L10-53L20-40V0Z',x%4?brick:blue)+line('M6-28V-34M14-28V-34M6-10V-16M14-10V-16',sun,4)+'</g>');
    case 17:return path('M12 80V54H20Q20 26 40 23Q60 26 60 54H68V80',paper)+dot(40,18,4,sun)+path('M20 48Q20 27 40 20Q60 27 60 48',blue)+spire(7,80,63)+spire(73,80,63)+row(21,80,3,14,arch);
    case 18:return path('M23 80L32 43L24 24L29 21L41 40L60 30L57 48L63 80',pine)+dot(43,28,8,pine)+line('M26 21L21 9',pine,5)+dot(21,7,5,sun)+path('M34 25L29 17L39 20L42 11L47 20L56 17L51 25',pine);
    case 19:return line('M10 80V15M68 80V15',brick,5)+line('M-28 53Q-3 54 10 15Q40 72 68 15Q79 54 98 53M-29 55H100',brick,3)+row(15,54,7,8,x=>line('M'+x+' 54V'+(44-(x-40)**2/33),brick,1.3));
    case 20:case 22:return path(id===20?'M-7 80Q18 78 22 46C35 -3 55 42 58 54L78 80':'M-8 80L9 35H69L92 80',pine)+path('M-18 80Q10 48 47 80','#8abd67');
    case 21:return path('M-18 80L3 48L26 80M34 80L63 36L95 80',gold)+path('M-1 80L32 16L74 80',sun)+path('M32 16L74 80H48Z',gold);
    case 23:return path('M5 76Q0 50 -8 43Q14 44 31 63Q25 37 14 21Q55 24 53 68Q65 37 86 41L72 76',paper,pine)+line('M0 77H80',gold,5);
    case 24:return path('M6 71H78L62 80H18',blue)+path('M39 10V66H3Q10 36 39 10M46 31V65H76Q70 44 46 31',brick)+line('M40 7V73',blue);
    case 25:return path('M4 80V44H16V31H24L39 12L54 31H63V44H75V80',sun)+row(14,80,3,21,arch)+row(14,56,3,21,arch)+dot(39,31,5,blue);
    default:return path('M-5 80V56H14V41H21V23H59V41H66V56H85V80',brick)+roof(40,41,38,sun)+roof(40,26,30,gold)+row(9,80,4,17,arch);
    }
  }
  function landscape(id,air=false){
    const city=id!=null;
    const palette = [
      ['#6dc4dc','#ffeab1','#96b08d','#528d80','#5bb5b6'],
      ['#ffa680','#fff1bc','#d79582','#965777','#cc8d7d'],
      ['#374886','#edb3c6','#8978aa','#46538f','#5b78a7'],
    ];
    const phase=[2,5,7,11,24].includes(id)?2:[1,8,9,12,14,17,19,21].includes(id)?1:0;
    const [top,base,hill,near,water]=palette[phase];
    const horizon = city ? '<g transform="translate(184 24)">'+landmark(id)+'</g>' :
      '<g class="tr-plane"><path d="M-5 87Q57-12 106 47C144 87 167 4 119 23S151 99 243 39" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 4"/>'+
      '<path d="M230 32L281 16L260 55L253 41Z" fill="#fffdf3" stroke="#417a9f"/><path d="M253 41L281 16L246 38L246 49Z" fill="#457f9e"/></g>';
    const shore=id===21?'#e6af63':water;
    const scene='<svg aria-hidden="true" viewBox="0 0 320 128">'+
      '<defs><linearGradient id="trsky" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient></defs>'+
      '<path d="M0 0H320V128H0Z" fill="url(#trsky)"/>'+dot(city?146:55,33,17,'#fff6c0')+
      path('M0 44Q10 31 22 39Q37 20 53 39Q77 37 79 44M278 53Q286 40 295 43Q310 24 321 43V53M82 18Q95 4 102 14Q110 9 118 18','#fff9e2cf')+
      path('M0 75Q42 42 112 92Q141 66 211 98Q275 47 322 67V113H0',hill)+
      path('M0 102Q72 69 149 100Q206 89 266 101L325 74V110H0',near)+horizon+
      path('M0 104H320V128H0Z',shore)+line('M189 109h17m12 4h25m-40 7h16m48-12h24m-24 13h10','#fff9d4bd',2)+
      path('M0 84Q90 93 145 111L187 129H0','#36897d')+path('M0 88Q83 95 140 113L153 128H0','#abd880')+
      [4,28,86,117,128].map(x=>dot(x,x%6+112,2,'#fff3a4')).join('')+'</svg>';
    return '<div class="tr-view'+(air?' tr-fly':'')+'">'+scene+'<img alt="" src="./assets/'+(city?'portrait.png':air?'run.gif':'wink.gif')+'">'+
      (city?'<span class="tr-stamp">PIGMI<br>✈</span>':'')+'</div>';
  }

  const button = (op,arg,label,cls,more='') => '<button class="'+cls+'" data-do="travel:'+op+'" data-arg="'+arg+'" '+more+'>'+label+'</button>';
  const choice = (op,i,icon,name,detail,active,empty) =>
    button(op,i,'<span>'+icon+'</span>'+name+'<small>'+detail+'</small>','tr-choice','aria-pressed="'+active+'"'+(empty?' disabled':''));

  function packPage(s,ui){
    const meal=ui.meal??0, charm=ui.charm??0;
    const name=meals[meal][1], bonus=meals[meal][3];
    const time=total(s.travel) ? '1～90 分钟' : '首趟 30 秒';
    const hint = bonus?'用掉 1 份'+name+'，收信额外得 '+bonus+' 经验。':'免费小饭团不消耗口袋里的食物。';
    return landscape()+
      '<div class="tr-copy"><h3>你装便当，我来挑下一站！</h3><p>优先探索新地方，拆信时再揭晓。离线也能旅行。</p></div>'+
      '<div class="tr-line"><b>旅行便当</b><small>带一份出发</small></div>'+
      '<div class="tr-pick">'+meals.map(([icon,label,food],i)=>choice('meal',i,icon,label,food<0?'免费':'余 '+s.food[food]+' 份',i===meal,food>=0&&!s.food[food])).join('')+'</div>'+
      '<p>'+hint+'</p>'+
      '<div class="tr-line"><b>随身挂件</b><small>可重复使用</small></div>'+
      '<div class="tr-pick">'+charms.map(([icon,label,hint],i)=>choice('charm',i,icon,label,hint,i===charm,false)).join('')+'</div>'+
      button('pack',meal+','+charm,'装好行囊出发 · '+time,'primary');
  }

  function routePage(s,ui,now){
    const trip=s.travel.trip, ready=trip.arrived||now>=trip.end;
    const meal=meals[trip.meal], charm=charms[trip.charm];
    if(ready){
      return landscape()+'<div class="tr-copy"><h3>有一封信在等你！</h3><p>猜猜这次，我把哪儿的风景装进了信封？</p></div>'+
        button('collect','','拆开明信片','primary');
    }
    const progress=Math.min(100,Math.max(0,100*(now-trip.start)/(trip.end-trip.start)));
    return landscape(null,true)+
      '<div class="tr-copy"><h3>目的地保密中…</h3><div id="tr-time">'+countdown(trip,now)+'</div>'+
      '<i class="bar"><i id="tr-hop" style="width:'+progress+'%"></i></i><p>'+meal[0]+' '+meal[1]+'　'+charm[0]+' '+charm[1]+'</p></div>'+
      (ui.cancel ? '<p>提前返程会退还便当，这一趟收不到明信片和纪念品。</p>'+
       button('stay','','继续旅行','primary')+button('cancel','','确认提前回家','sub') :
       button('ask','','提前回家','sub'));
  }

  function album(t){
    const ids = places.map((_,i)=>i).filter(i=>t.visits[i]).sort((a,b)=>t.dates[b]-t.dates[a]);
    const count=total(t);
    if(!count)return landscape()+'<div class="tr-copy"><h3>等第一封远方来信</h3><p>回来时，我会带一张明信片和一件纪念品。再去同一个地方，还能读到新的故事。</p></div>'+
      button('route','','看看行囊','primary');
    return '<div class="tr-line"><b>足迹 '+ids.length+' / '+places.length+'</b><small>收信和纪念品各 '+count+' 份</small></div>'+
      '<div class="tr-list">'+ids.map(id=>button('card',id,'<span>'+gifts[id]+'</span><b>'+places[id][0]+'</b><small>'+places[id][2]+' × '+t.visits[id]+'</small>','tr-gift')).join('')+'</div>';
  }

  function letter(t,id){
    const [name,sight,gift,,, ...notes]=places[id], count=t.visits[id], date=new Date(t.dates[id]);
    const stamp=date.getFullYear()+'.'+String(date.getMonth()+1).padStart(2,'0')+'.'+String(date.getDate()).padStart(2,'0');
    const letters=notes.slice(0,count).reverse();
    return '<article class="tr-paper">'+landscape(id)+
      '<div class="tr-line"><h3>'+name+'</h3><small>'+stamp+'</small></div><small>'+sight+'</small>'+
      letters.map(text=>'<p>'+text+'</p>').join('')+
      '<div class="tr-sign">你的猪咪 ♡</div></article>'+
      '<div class="tr-line"><b>'+gifts[id]+' '+gift+' × '+count+'</b><small>故事 '+letters.length+' / 3</small></div>'+
      button('album','','翻看明信片册','sub');
  }

  function handle(s,op,arg,ui){
    switch(op){
      case 'meal':case 'charm': if(index(Number(arg),4))ui[op]=Number(arg);break;
      case 'card':if(s.travel.visits[Number(arg)]){ui.tab='album';ui.id=Number(arg)}break;
      case 'album':case 'route':ui.tab=op;delete ui.id;ui.cancel=false;break;
      case 'ask':case 'stay': ui.cancel=op==='ask';break;
      case 'collect':if(s.travel.trip){ui.opening=s.travel.trip.id}return false;
      case 'cancel':ui.cancel=false;return false;
      default:return false;
    }
    return true;
  }

  function render(s,ui,now){
    const t=s.travel, active=t.trip;
    if(!active && t.visits[ui.opening]){
      ui.id=ui.opening; ui.tab='album'; ui.meal=0; ui.charm=0;ui.cancel=false;
    }
    delete ui.opening;
    if(!active && ui.meal && !s.food[meals[ui.meal][2]])ui.meal=0;
    const inAlbum=ui.tab==='album';
    const tabs='<div class="tr-tabs">'+
      button('route','',active?(active.arrived?'来信了':'旅途中'):'收拾行囊','','aria-pressed="'+!inAlbum+'"')+
      button('album','','明信片册 · '+total(t),'','aria-pressed="'+inAlbum+'"')+'</div>';
    const body=inAlbum ? (t.visits[ui.id]?letter(t,ui.id):album(t)) : active ? routePage(s,ui,now) : packPage(s,ui);
    return '<section class="tr-shell">'+tabs+body+'</section>';
  }

  function tick(s,ui,now){
    const t=s.travel.trip;
    const timer=document.getElementById('tr-time');
    if(!timer || !t)return;
    if(t.arrived || t.end<=now)return true;
    timer.textContent=countdown(t,now);
    document.getElementById('tr-hop').style.width=Math.max(0,(now-t.start)/(t.end-t.start)*100)+'%';
  }
  (globalThis.PigModules??={}).travel={restore,act,advance,status,render,handle,tick};
})();
