(() => {
  'use strict';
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
  const cost = k => k==='work' ? 10 : 5;
  const picture = i => '<img src="./assets/'+uniforms[i]+'.png" alt="">';
  const options=(id,kind)=>kind==='work'?shifts[id]:lessons[id];
  function assignment(tracks,id,kind,subject){
    if(!valid(id)||!['study','work'].includes(kind))return null;
    const size=options(id,kind).length,t=tracks[id];
    if(subject==null)subject=(kind==='work'?t.jobs:t.lessons)%size;
    return Number.isInteger(subject)&&subject>=0&&subject<size?{id,kind,subject}:null;
  }
  const subject=plan=>options(plan.id,plan.kind)[plan.subject];
  const location=plan=>plan.kind==='work'?places[plan.id]:fields[plan.id]+'课';
  function check(s,plan){
    if(!plan)return '重新选一下课程或工作吧。';
    if(plan.kind==='work'&&!s.academy.tracks[plan.id].lessons)return '先在这门专业学完一节课吧。';
    if(s.energy<cost(plan.kind))return '精力不够，先回小窝打个盹吧。';
    return '';
  }
  function rank(i,t){
    const r=rules(i);
    let n=0;
    while(n+1<r.titles.length && t.lessons>=r.lessons[n+1] && t.jobs>=r.jobs[n+1] && (!r.time || t.minutes>=r.time[n+1])) n++;
    return n;
  }

  function restore(raw){
    const tracks=names.map((_,i)=>{
      const t=raw?.tracks?.[i], lessons=count(t?.lessons);
      const minutes=count(t?.minutes),jobs=lessons?count(t?.jobs):0,workMinutes=count(t?.workMinutes);
      return {lessons,jobs,passed:t?.passed===true,
        workMinutes:workMinutes%5===0 && workMinutes>=10*jobs && workMinutes<=50*jobs ? workMinutes : 10*jobs,
        minutes:minutes%5===0 && minutes>=5*lessons && minutes<=50*lessons ? minutes : 5*lessons};
    });
    // Before work timers, a numeric link meant one class in that track.
    const recover=p=>{
      const plan=assignment(tracks,p?.id,p?.kind,p?.subject);
      return plan?.kind==='work'&&!tracks[plan.id].lessons?null:plan;
    };
    const a={tracks,selected:valid(raw?.selected)?raw.selected:0,task:null,
      link:valid(raw?.link)?assignment(tracks,raw.link,'study'):recover(raw?.link)};
    const t=raw?.task,plan=recover(t);
    if(plan&&Number.isSafeInteger(t.end)&&t.end>0)a.task={...plan,end:t.end};
    return a;
  }

  // Credit the chosen task twice for 50 minutes, at one rate for the entire round.
  // Elapsed minutes, energy and the Pomodoro itself still count only once.
  function credit(s,plan,minutes){
    const units=minutes===50?2:1;
    if(plan.kind==='study')return {units,pay:0,label:units+' 节课'};
    const pay=units*wages[rank(plan.id,s.academy.tracks[plan.id])];
    return {units,pay,label:units+' 班，工资 +'+pay+' 币'};
  }
  function complete(s,plan,minutes){
    const {id:i,kind}=plan;
    const t=s.academy.tracks[i], before=rank(i,t);
    const {units,pay,label}=credit(s,plan,minutes);
    const desc=location(plan)+' · '+subject(plan);
    s.energy=Math.max(0,s.energy-cost(kind));
    if(kind==='work'){t.jobs+=units;t.workMinutes+=minutes;s.coins+=pay}
    else {t.lessons+=units;t.minutes+=minutes}
    const after=rank(i,t);
    return desc+'，完成 '+label+
      (after>before?'。晋升'+rules(i).titles[after]+'啦！':'');
  }
  function focusStart(s,arg){
    const a=s.academy;
    const choice=typeof arg==='number'?{kind:s.energy>=5?'study':'plain',id:a.selected}:arg;
    if(choice.kind==='plain'){a.link=null;return {ok:true,text:''}}
    const plan=assignment(a.tracks,choice.id,choice.kind,choice.subject);
    const error=check(s,plan);
    if(error)return {ok:false,text:error};
    a.selected=plan.id;
    a.link=plan;
    return {ok:true,text:location(plan)+' · '+subject(plan)};
  }
  function focusCancel(s){s.academy.link=null}
  function focusDone(s){
    const plan=s.academy.link;
    focusCancel(s);
    if(!plan||![25,50].includes(s.focus?.minutes))return '';
    return ' '+complete(s,plan,s.focus.minutes);
  }

  function act(s,op,arg){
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
    return fail('请在「专注」里选 25 或 50 分钟。');
  }
  // Only a task already running at upgrade can use the old one-off settlement.
  function advance(s,now,{earn,log}){
    const a=s.academy, task=a.task;
    if(!task || task.end>now)return;
    a.task=null;
    const text=complete(s,task,task.kind==='work'?10:5)+' 经验 +4'+earn(s,4);
    log(s,task.end,text);
    return {changed:true,text};
  }

  const button=(op,title,arg='',cls='')=>'<button class="'+cls+'" data-do="academy:'+op+'" data-arg="'+arg+'"'+
    (op==='choose'||op==='mode'?' aria-pressed="'+(cls==='picked')+'"':'')+'>'+title+'</button>';
  function handle(s,op,arg,ui){
    if(op==='confirm'){ui.cancel=s.academy.task?.end;return true}
    if(op==='continue'){ui.cancel=null;return true}
    if(op==='unlock'){ui.mode='study';delete ui.subject;return true}
    if(op==='choose'&&Number(arg)!==s.academy.selected)delete ui.subject;
    if(op==='mode'&&['study','work','plain'].includes(arg)){
      if(ui.mode!==arg)delete ui.subject;
      ui.mode=arg;
      return true;
    }
    return false;
  }
  function bind(body,s,ui){
    const picker=body.querySelector('#ac-subject');
    if(picker)picker.onchange=()=>{ui.subject=Number(picker.value)};
  }
  function plan(s,ui,minutes){
    if(ui.mode==='plain')return {kind:'plain',minutes};
    const a=s.academy;
    return {...assignment(a.tracks,a.selected,ui.mode||'study',ui.subject),minutes};
  }

  function timer(s,ui){
    const f=s.focus,rest=f?.phase==='rest',task=s.academy.task||s.academy.link;
    const name=rest?'放松一下吧':task?location(task)+' · '+subject(task):'我陪你专注';
    const art=task?.kind==='work'?picture(task.id):'<img src="./assets/'+(rest?'nap':'code')+'.gif" alt="">';
    const note=rest?'休息结束后，等你再开一轮。':f?'专注 '+f.minutes+' 分钟后自动休息 '+f.minutes/5+' 分钟':'更新前开始的任务，到点自动结算。';
    const preview=f&&task?'<b class="ac-credit">完成后记 '+credit(s,task,f.minutes).label+'</b>':'';
    const card='<div class="card center ac-timer">'+art+'<h3>'+name+'</h3><div id="remaining"></div>'+preview+'<p>'+note+'</p>'+
      (f?'<p>锁屏或切到后台时没有系统提醒，回来会自动补算。</p>':'')+'</div>';
    if(!f&&ui.cancel===task.end)return card+'<p>提前结束将没有奖励，也不扣精力。</p>'+
      button('continue','继续计时','','primary')+button('cancel','确认结束',task.end,'sub');
    const op=!f?'academy:confirm':rest?'stop':'finish';
    return card+'<button class="primary" data-do="close">让猪咪继续陪我</button>'+
      '<button class="sub" data-do="'+op+'">'+(rest?'结束休息':'提前结束')+'</button>';
  }

  function activity(s,ui,now){
    const p=plan(s,ui),work=p.kind==='work',plain=p.kind==='plain';
    const track=s.academy.tracks[p.id],locked=work&&!track.lessons;
    const away=!s.travel.trip?.arrived && s.travel.trip?.end>now;
    const error=away?'猪咪还在旅行，等它到站再开始吧。':plain?'':check(s,p);
    const picker=plain?'<div class="ac-plain"><img src="./assets/code.gif" alt=""><b>你认真，我也认真。</b>'+
      '<small>已一起完成 '+s.focusCount+' 轮 · 不扣精力，不计课时和班次</small></div>':
      '<label class="ac-label" for="ac-subject"><b>'+location(p)+' · 选择'+(work?'工作':'课程')+'</b><span>精力 '+s.energy+'</span></label>'+
      '<select id="ac-subject">'+options(p.id,p.kind).map((title,j)=>
        '<option value="'+j+'"'+(p.subject===j?' selected':'')+'>'+title+'</option>').join('')+'</select>'+
      '<small>每轮消耗 '+cost(p.kind)+' 精力'+(work?'，工资和专注奖励一起发':'，学满所选时长后记课时')+'</small>';
    const warning=error?'<div class="ac-warn">'+error+(!away&&locked?button('unlock','去学习 ›'):'')+'</div>':'';
    const slots=[25,50].map(n=>'<button data-do="start" data-arg="'+n+'"'+(error?' disabled':'')+'>'+
      '<b>专注 '+n+' 分钟</b><span>休息 '+n/5+' 分钟</span>'+
      (plain?'':'<span class="ac-credit">'+credit(s,p,n).label+'</span>')+
      '<small>经验 +'+n*.8+' · 币 +'+n*.4+'</small></button>').join('');
    return '<div class="ac-class">'+picker+warning+'<div class="ac-slots">'+slots+'</div>'+
      '<small class="center">点选时长开始，专注结束自动休息</small></div>';
  }
  function render(s,ui,now){
    if(s.focus||s.academy.task)return timer(s,ui);
    const mode=ui.mode||'study';
    const modes='<div class="ac-mode" role="group" aria-label="专注方式">'+
      [['study','学习'],['work','打工'],['plain','只专注']].map(([key,title])=>button('mode',title,key,mode===key?'picked':'')).join('')+'</div>';
    if(mode==='plain')return '<div class="ac">'+modes+activity(s,ui,now)+'</div>';
    const a=s.academy, i=a.selected,t=a.tracks[i],r=rules(i),n=rank(i,t),q=quizzes[i];
    const last=n===r.titles.length-1;
    const next=last?'已达最高职级':'下一级 · '+r.titles[n+1];
    return '<div class="ac">'+modes+'<div class="ac-tabs" role="group" aria-label="专业">'+names.map((name,j)=>
      button('choose',picture(j)+name,j,j===i?'picked':'')).join('')+'</div>'+activity(s,ui,now)+
      '<div class="ac-book ac-'+i+'"><div class="ac-top"><strong>'+fields[i]+' · '+r.titles[n]+'</strong><b>工资 '+wages[n]+' 币 / 班</b></div>'+
      '<div class="ac-road">'+r.titles.map((title,j)=>'<span class="'+(j<=n?'lit':'')+'">'+title+'</span>').join('')+'</div>'+
      '<div class="ac-numbers"><span>'+next+'</span><span>'+t.lessons+(last?'':' / '+r.lessons[n+1])+' 节</span><span>'+t.jobs+(last?'':' / '+r.jobs[n+1])+' 班</span></div>'+
      '<small>累计学习 '+t.minutes+(r.time&&!last?' / '+r.time[n+1]:'')+' 分钟 · 打工 '+t.workMinutes+' 分钟</small></div>'+
      (!t.passed?'<div class="ac-quiz"><small>入学小考 · 答对得 2 币</small><b>'+q[0]+'</b><div>'+button('quiz',q[1],0)+button('quiz',q[2],1)+'</div></div>':'')+
      '<details><summary>各级晋升条件与工资</summary>'+r.titles.map((title,j)=>'<div><b>'+title+'</b><span>'+r.lessons[j]+' 节 · '+r.jobs[j]+' 班'+(r.time?' · 学习 '+r.time[j]+' 分钟':'')+'</span><b>'+wages[j]+' 币</b></div>').join('')+
      '<p>五条路线各自累计。每个专业学完一节课就能打工。50 分钟记两班，按本轮开始时的职级领两份工资。晋升后从下一轮起涨工资。</p></details></div>';
  }
  (globalThis.PigModules??={}).academy={names,restore,act,advance,cost,focusStart,focusDone,focusCancel,render,bind,handle,plan,rank};
})();
