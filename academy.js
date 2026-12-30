(() => {
  'use strict';
  const minute = 60_000;
  const names = ['烘焙师','航海员','侦探','搞学术','占星师'];
  const fields = ['烘焙','航海','侦探','学术','占星'];
  const places = ['面包房','灯塔','侦探社','研究室','天文台'];
  const uniforms = ['suit1','suit6','suit7','lab-coat','suit3'];
  const lessons = [
    ['揉出松软面团','黄油可颂开酥','草莓蛋糕裱花','海盐面包整形','手作焦糖布丁','设计招牌甜点'],
    ['读懂第一张海图','水手结练习','看云识风','寻找北极星','进港与靠岸','规划远航路线'],
    ['足迹观察入门','寻找隐藏线索','拼合碎片','辨认笔迹','还原时间线','推理与结案'],
    ['检索学术文献','精读第一篇论文','梳理研究问题','设计研究方案','分析实验数据','撰写学术论文'],
    ['读懂第一张星图','认出黄道十二宫','画一轮月相','寻找守护星','星盘相位入门','给星星写封信']
  ];
  const shifts = [
    ['烤一炉小面包','打包早餐可颂','布置甜点橱窗'],
    ['给灯塔送补给','护送小帆船','记录海湾潮汐'],
    ['找回丢失的贝壳','调查饼干失踪案','追踪沙滩脚印'],
    ['观察嘎牙子吐泡','记录海湾潮汐','测量草莓甜度','绘制小鱼轨迹','核对实验数据'],
    ['在天文台值班','为小熊画星盘','写一封月光星笺','记录流星雨','给小鱼讲星座']
  ];
  const quizzes = [
    ['可颂的层次来自哪一步？','反复折叠面团','撒一把糖霜',0],
    ['在北半球，哪颗星能帮我们找北方？','金星','北极星',1],
    ['两只小猪同时在场，什么能区分它们？','不同的蹄印','同一阵海风',0],
    ['想找到读过的论文，该记下什么？','页边的咖啡渍','论文题目和作者',1],
    ['月亮最圆的时候叫什么？','满月','新月',0]
  ];
  const regular = {titles:['学员','见习','熟练','大师'], lessons:[0,5,15,40], jobs:[0,3,10,30]};
  const academic = {titles:['学员','博士','博士后','优青','院士'], lessons:[0,10,50,100,200], jobs:[0,6,30,60,100], time:[0,120,600,3600,9000]};
  const wages = [2,3,5,7,10];
  const rules = i => i===3 ? academic : regular;
  const valid = i => Number.isInteger(i) && i>=0 && i<names.length;
  const count = n => Number.isSafeInteger(n) && n>=0 && n<=1e9 ? n : 0;
  const duration = k => k==='work' ? 10 : 5;
  const picture = i => '<img src="./assets/'+uniforms[i]+'.png" alt="">';
  const subject = (i,t,k) => k==='work' ? shifts[i][t.jobs%shifts[i].length] :
    lessons[i][t.lessons%6]+(t.lessons>=6 ? ' · 第'+(1+Math.floor(t.lessons/6))+'轮' : '');
  function rank(i,t){
    const r=rules(i);
    let n=0;
    while(n+1<r.titles.length && t.lessons>=r.lessons[n+1] && t.jobs>=r.jobs[n+1] && (!r.time || t.minutes>=r.time[n+1])) n++;
    return n;
  }

  function restore(raw){
    const tracks=names.map((_,i)=>{
      const t=raw?.tracks?.[i], lessons=count(t?.lessons);
      const minutes=count(t?.minutes);
      return {lessons, jobs:lessons ? count(t?.jobs) : 0, passed:t?.passed===true,
        minutes:minutes%5===0 && minutes>=5*lessons && minutes<=50*lessons ? minutes : 5*lessons};
    });
    const a={tracks, selected:valid(raw?.selected)?raw.selected:0, task:null, link:valid(raw?.link)?raw.link:null};
    const t=raw?.task;
    if(t && valid(t.id) && ['work','study'].includes(t.kind) && Number.isSafeInteger(t.end) && t.end>0 &&
       (t.kind==='study'||tracks[t.id].lessons>0)) a.task={id:t.id,kind:t.kind,end:t.end};
    return a;
  }

  // Compute pay from the old grade. A promotion improves the next shift.
  function complete(s,i,kind,minutes){
    const t=s.academy.tracks[i], before=rank(i,t);
    const desc=(kind==='work'?places[i]:fields[i]+'课')+' · '+subject(i,t,kind);
    s.energy=Math.max(0,s.energy-duration(kind));
    if(kind==='work'){t.jobs++;s.coins+=wages[before]}
    else {t.lessons++;t.minutes+=minutes}
    const after=rank(i,t);
    return desc+(kind==='work'?'，工资 +'+wages[before]+' 币':'，完成 1 节课')+
      (after>before?'。晋升'+rules(i).titles[after]+'啦！':'');
  }
  function focusStart(s){
    const a=s.academy;
    a.link=!a.task && s.energy>=5 ? a.selected : null;
  }
  function focusCancel(s){s.academy.link=null}
  function focusDone(s){
    const i=s.academy.link;
    focusCancel(s);
    if(!valid(i)||![25,50].includes(s.focus?.minutes))return '';
    return ' '+complete(s,i,'study',s.focus.minutes);
  }

  function act(s,op,arg,now){
    const a=s.academy, i=a.selected, t=a.tracks[i];
    const fail=text=>({ok:false,text});
    if(op==='choose' && typeof arg==='string' && /^[0-4]$/.test(arg)){
      a.selected=Number(arg);
      return {ok:true,text:''};
    }
    if(op==='quiz'){
      if(t.passed)return fail('入学礼已经领过啦。');
      if(arg!==String(quizzes[i][3]))return fail('再想一想，可以再猜一次哦。');
      t.passed=true;s.coins+=2;
      return {ok:true,text:fields[i]+'入学小考答对啦，猪咪币 +2'};
    }
    if(op==='cancel'){
      if(!a.task || String(a.task.end)!==arg)return fail('这项任务已经结束啦。');
      a.task=null;
      return {ok:true,text:'收拾好书包，这次不扣精力。'};
    }
    if(!['study','work'].includes(op))return fail('选一门课或一份工作吧。');
    if(a.task || s.focus)return fail('等当前任务结束再来吧。');
    if(op==='work' && !t.lessons)return fail('先在这门专业学完一节课吧。');
    if(s.energy<duration(op))return fail('精力不够，先回小窝打个盹吧。');
    a.task={id:i,kind:op,end:now+duration(op)*minute};
    const start=op==='work'?'到'+places[i]+'上班啦！':fields[i]+'课开始啦！';
    return {ok:true,text:start+subject(i,t,op)};
  }
  function advance(s,now,{earn,log}){
    const a=s.academy, task=a.task;
    if(!task || task.end>now)return;
    a.task=null;
    const text=complete(s,task.id,task.kind,duration(task.kind))+' 经验 +4'+earn(s,4);
    log(s,task.end,text);
    return {changed:true,text};
  }

  const button=(op,title,arg='',cls='')=>'<button class="'+cls+'" data-do="academy:'+op+'" data-arg="'+arg+'"'+
    (op==='choose'?' aria-pressed="'+(cls==='picked')+'"':'')+'>'+title+'</button>';
  const countdown=(end,now)=>{
    const n=Math.max(0,Math.ceil((end-now)/1000));
    return [Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
  };
  function handle(s,op,arg,ui){
    if(op==='confirm'){ui.cancel=s.academy.task?.end;return true}
    if(op==='continue'){ui.cancel=null;return true}
    ui.cancel=null;
    return false;
  }
  function activity(s,ui,now){
    const task=s.academy.task, f=s.focus;
    if(task){
      const i=task.id;
      return '<div class="ac-now"><div><b>'+(task.kind==='work'?places[i]+'打工中':fields[i]+'课进行中')+'</b><strong id="ac-time">'+countdown(task.end,now)+'</strong></div>'+
        '<small>'+subject(i,s.academy.tracks[i],task.kind)+' · 结束时自动结算</small>'+
        (ui.cancel===task.end ? '<p>提前结束将没有奖励，也不扣精力。</p><div>'+button('continue','继续计时')+button('cancel','确认结束',task.end)+'</div>' :
        button('confirm','提前结束'))+'</div>';
    }
    if(f){
      const i=s.academy.link;
      const name=f.phase==='rest'?'课间休息':valid(i)?fields[i]+'课 · 一起专注':'陪你专注';
      return '<button class="ac-now" data-do="focus"><span>'+name+'<strong id="ac-time">'+countdown(f.end,now)+'</strong></span>查看番茄钟 ›</button>';
    }
    const i=s.academy.selected,t=s.academy.tracks[i];
    return '<div class="ac-class"><b>第 '+(t.lessons+1)+' 课 · '+subject(i,t,'study')+'</b>'+
      '<small>'+(s.energy<5?'精力不足 5 点，回小窝打个盹再来吧。':'每次记 1 节课，消耗 5 精力。番茄钟自动休息。')+'</small>'+
      '<div class="ac-slots">'+button('study','5 分钟<small>经验 +4</small>')+
      [25,50].map(n=>'<button data-do="start" data-arg="'+n+'" '+(s.energy<5?'disabled':'')+'>'+n+' ＋ '+(n/5)+'<small>经验 +'+(n*.8)+'</small></button>').join('')+'</div></div>'+
      button('work','<span>'+places[i]+'打工 · 10 分钟<small>'+(t.lessons ? subject(i,t,'work')+' · 消耗 10 精力':'学完本专业第 1 节课后解锁')+'</small></span><b>+'+wages[rank(i,t)]+' 币 ›</b>','','ac-work'+(!t.lessons?' locked':''));
  }
  function render(s,ui,now){
    const a=s.academy, i=a.selected,t=a.tracks[i],r=rules(i),n=rank(i,t),q=quizzes[i];
    const last=n===r.titles.length-1;
    const next=last?'已达最高职级':'下一级 · '+r.titles[n+1];
    return '<div class="ac"><div class="ac-tabs">'+names.map((name,j)=>
      button('choose',picture(j)+name,j,j===i?'picked':'')).join('')+'</div>'+
      '<div class="ac-book ac-'+i+'"><div class="ac-top"><strong>'+fields[i]+' · '+r.titles[n]+'</strong><b>精力 '+s.energy+'</b></div>'+
      '<div class="ac-road">'+r.titles.map((title,j)=>'<span class="'+(j<=n?'lit':'')+'">'+title+'</span>').join('')+'</div>'+
      '<div class="ac-numbers"><span>'+next+'</span><span>'+t.lessons+(last?'':' / '+r.lessons[n+1])+' 节</span><span>'+t.jobs+(last?'':' / '+r.jobs[n+1])+' 班</span></div>'+
      (r.time?'<small>累计学习 '+t.minutes+(last?'':' / '+r.time[n+1])+' 分钟 · 打工 '+t.jobs*10+' 分钟</small>':'')+
      '</div>'+activity(s,ui,now)+
      (!t.passed?'<div class="ac-quiz"><small>入学小考 · 答对得 2 币</small><b>'+q[0]+'</b><div>'+button('quiz',q[1],0)+button('quiz',q[2],1)+'</div></div>':'')+
      '<details><summary>各级晋升条件与工资</summary>'+r.titles.map((title,j)=>'<div><b>'+title+'</b><span>'+r.lessons[j]+' 节 · '+r.jobs[j]+' 班'+(r.time?' · 学习 '+r.time[j]+' 分钟':'')+'</span><b>'+wages[j]+' 币</b></div>').join('')+
      '<p>五条路线各自累计。每班 10 分钟，升职后下一班开始涨工资。</p></details></div>';
  }
  function tick(s,ui,now){
    const end=s.academy.task?.end || s.focus?.end;
    const el=document.getElementById('ac-time');
    if(el&&end)el.textContent=countdown(end,now);
    return !!end!==!!el;
  }
  function status(s){
    const a=s.academy, i=a.selected;
    if(a.task)return a.task.kind==='work'?places[a.task.id]+'打工中':fields[a.task.id]+'课进行中';
    if(valid(a.link))return fields[a.link]+'课进行中';
    return fields[i]+' · '+rules(i).titles[rank(i,a.tracks[i])];
  }
  (globalThis.PigModules??={}).academy={names,restore,act,advance,focusStart,focusDone,focusCancel,render,tick,handle,status,rank};
})();
