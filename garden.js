(() => {
  'use strict';
  // Keep the same three beds and crop order as the desktop garden.
  const crops = [
    {name:'草莓', minutes:5,  price:0, qty:1, xp:1, icon:'🍓', sell:2, full:12, joy:9},
    {name:'西瓜', minutes:25, price:1, qty:2, xp:3, icon:'🍉', sell:3, full:19, joy:8},
    {name:'向日葵', minutes:50, price:2, qty:6, xp:5, icon:'🌻'},
  ];
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  function restore(raw) {
    const counts = crops.map((_,i)=>valid(raw?.harvests?.[i]) ? raw.harvests[i] : 0);
    let demo = !counts[0];
    const plots = crops.map((_, i) => {
      const p = raw?.plots?.[i];
      if (!valid(p?.id) || !crops[p.id] || !valid(p.start)) return null;
      const quick = demo && p.id === 0 && p.demo === true;
      if (quick) demo = false;
      return {id:p.id, start:p.start, watered:p.watered === true, demo:quick};
    });
    const fruit = [0,1].map(i=>valid(raw?.fruit?.[i]) ? Math.min(raw.fruit[i], counts[i]*crops[i].qty) : 0);
    return {plots, harvests:counts, fruit};
  }

  // Store a timestamp rather than a timer so a suspended iPhone still grows crops.
  const span = p => (p.demo ? 15000 : crops[p.id].minutes * 60000) * (p.watered ? .8 : 1);
  const left = (p, now) => Math.max(0, span(p) - Math.max(0, now - p.start));
  const ripe = (p, now) => p && !left(p, now);
  const ready = (s, now=Date.now()) => s.garden.plots.filter(p=>ripe(p,now)).length;
  const trial = g => !g.harvests[0] && !g.plots.some(p=>p?.id===0);
  const stage = (p,now) => !p ? 0 : ripe(p,now) ? 3+p.id : left(p,now)<=span(p)/2 ? 2 : 1;
  const ok = (text,xp=0) => ({ok:true,text,xp});
  const no = text => ({ok:false,text});
  function act(s, op, arg, now) {
    const g=s.garden;
    if (op==='plant') {
      if (typeof arg!=='string' || !/^[012]:[012]$/.test(arg)) return no('请选择种子和地块。');
      const [slot,id]=arg.split(':').map(Number), c=crops[id];
      if (g.plots[slot]) return no('这块地已经种好啦。');
      if (s.coins<c.price) return no('猪咪币不够啦，草莓种子免费哦。');
      const demo = id===0 && trial(g);
      g.plots[slot]={id,start:now,watered:false,demo};
      s.coins-=c.price;
      return ok('种下了'+c.name+'，'+(demo?'第一株只要 15 秒！':'浇水能让它快点长大！'));
    }
    if (typeof arg!=='string' || !/^[012]$/.test(arg)) return no('请重新选择。');
    const i=Number(arg);
    if (op==='feed' || op==='sell') {
      if (!g.fruit[i]) return no('篮子里没有这种水果啦。');
      const c=crops[i];
      if (op==='sell') {
        g.fruit[i]--;
        s.coins+=c.sell;
        return ok('卖出一份'+c.name+'，猪咪币 +'+c.sell);
      }
      if (s.full>=100) return no('肚子圆滚滚的，等会儿再吃吧！');
      g.fruit[i]--;
      s.full=Math.min(100,s.full+c.full);
      s.joy=Math.min(100,s.joy+c.joy);
      return ok('啊呜，自己种的'+c.name+'好甜呀！',5);
    }
    const p=g.plots[i];
    if (!p) return no('先种一颗种子吧。');
    const c=crops[p.id];
    if (op==='water') {
      if (ripe(p,now)) return no('已经成熟啦，快收获吧。');
      if (p.watered) return no('喝饱水啦！');
      p.watered=true;
      return ok(c.name+(ripe(p,now)?'喝饱水，正好成熟啦！':'喝饱水啦，生长时间缩短了 20%。'));
    }
    if (op==='harvest') {
      if (!ripe(p,now)) return no('再等等，还在长呢。');
      g.plots[i]=null;
      g.harvests[p.id]++;
      if (p.id===2) {
        s.coins+=c.qty;
        return ok('向日葵开花啦，换了 '+c.qty+' 枚猪咪币！',c.xp);
      }
      g.fruit[p.id]+=c.qty;
      return ok('采了 '+c.qty+' 份'+c.name+'，装进小果篮啦。',c.xp);
    }
    return no('没有这个操作哦。');
  }

  function status(s,now) {
    const n=ready(s,now), used=s.garden.plots.filter(Boolean).length;
    return n ? n+' 块可收获' : used ? used+' 块生长中' : '播种小菜园';
  }
  function handle(s,op,arg,ui) {
    if (op!=='select' || !/^[012]$/.test(arg)) return false;
    ui.slot=Number(arg);
    return true;
  }
  function timer(p,now) {
    const sec=Math.ceil(left(p,now)/1000);
    return [Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function tick(s,ui,now) {
    const plots=s.garden.plots;
    if (plots.some((p,i)=>stage(p,now)!==ui.stages?.[i])) return true;
    plots.forEach((p,i)=>{
      const timerNode=document.getElementById('garden-t'+i);
      if (p && timerNode) timerNode.textContent=timer(p,now);
    });
    const p=plots[ui.slot],bar=document.getElementById('garden-bar');
    if (p && bar) bar.style.width=(100-100*left(p,now)/span(p))+'%';
  }
  const actButton=(op,arg,label,cls='')=>'<button class="'+cls+'" data-do="garden:'+op+'" data-arg="'+arg+'">'+label+'</button>';
  const bed=n=>'<i class="garden-bed" aria-hidden="true" style="background-position:'+(n%3*50)+'% '+(n<3?0:100)+'%"></i>';
  function render(s,ui,now) {
    const g=s.garden, plots=g.plots;
    if(ui.slot==null) ui.slot=Math.max(0,plots.findIndex(p=>ripe(p,now)));
    ui.stages=plots.map(p=>stage(p,now));
    const slot=ui.slot,plant=plots[slot],first=trial(g);
    const field=plots.map((p,i)=>{
      const selected=i===slot,available=ripe(p,now);
      const badge=available?'已成熟':!p?'待播种':'<span id="garden-t'+i+'">'+timer(p,now)+'</span>';
      const label=p?crops[p.id].name+(available?'已成熟':p.watered?'已浇水':'生长中'):'待播种';
      const drops=p?.watered && !available?'<i class="garden-rain" aria-hidden="true"><i></i><i></i><i></i></i>':'';
      return '<button class="garden-plot" data-do="garden:select" data-arg="'+i+'" aria-pressed="'+selected+'" aria-label="第'+(i+1)+'块地，'+label+'">'+bed(ui.stages[i])+drops+
        '<b class="'+(available?'garden-ripe':'')+'">'+badge+'</b></button>';
    }).join('');
    let detail;
    if (!plant) {
      detail='<h3>第 '+(slot+1)+' 块地 · 选种子</h3><div class="garden-choices">'+crops.map((c,i)=>
        actButton('plant',slot+':'+i,bed(i+3)+'<b>'+c.name+'</b><span>'+(i===0&&first?'首株 15 秒':c.minutes+' 分钟')+'</span><small>'+
        (i===2?'收获 6 币':'收获 '+c.qty+' 份')+'</small><strong>'+(c.price?c.price+' 币':'免费')+'播种</strong>','garden-seed')).join('')+'</div>';
    } else {
      const c=crops[plant.id],done=ripe(plant,now);
      detail='<div class="card garden-care"><h3>'+c.icon+' '+c.name+' · '+(done?'成熟啦':plant.watered?'已浇水':'生长中')+'</h3><p>'+
        (plant.id===2?'收获 6 币':'收获 '+c.qty+' 份')+'　经验 +'+c.xp+'</p>'+
        '<i class="bar"><i id="garden-bar" style="width:'+(100-100*left(plant,now)/span(plant))+'%"></i></i>'+
        (done?actButton('harvest',slot,'收获'+c.name,'primary'):plant.watered?'<p>喝饱水啦！离开小屋也会继续长大。</p>':
        actButton('water',slot,'浇水 · 缩短 20% 时间','primary'))+'</div>';
    }
    const basket=g.fruit.map((n,i)=>{
      const c=crops[i];
      return !n?'':'<div class="row garden-fruit"><span class="grow"><b>'+c.icon+' '+c.name+' × '+n+'</b><small>饱腹 +'+c.full+'　开心 +'+c.joy+'</small></span>'+
        actButton('feed',i,'喂一口','primary')+actButton('sell',i,'卖 '+c.sell+' 币','sub')+'</div>';
    }).join('');
    return '<div class="garden-scene"><div class="garden-label"><span>累计收获 '+g.harvests.reduce((a,b)=>a+b,0)+' 次</span><span><i class="gold"></i>'+s.coins+'</span></div>'+
      '<div class="garden-plots">'+field+'</div></div>'+detail+
      '<h3>小果篮</h3>'+(basket||'<p>草莓和西瓜可以喂给猪咪，也能卖钱。向日葵收获时直接换成猪咪币。</p>');
  }

  (globalThis.PigModules??={}).garden={restore,act,status,ready,render,handle,tick};
})();
