(() => {
  'use strict';

  // Older tabs only understand numeric course links. They must not erase a
  // selected shift or overwrite accumulated work minutes in the new save.
  const KEY = 'pigmi.little-days.v5';
  const saveKeys = [KEY, ...[4,3,2,1].map(v=>'pigmi.little-days.v'+v)];
  const journal = globalThis.PigJournal;
  const modules = globalThis.PigModules ?? {};
  const entries = Object.entries(modules);
  const MINUTE = 60_000;
  const HOUR = 60 * MINUTE;
  // Local wall time, independent of the room's decorative lighting.
  function newYear(now = Date.now()) {
    if (now < +new Date(2026, 11, 31, 19) || now >= +new Date(2027, 0, 2)) return '';
    return now < +new Date(2027, 0, 1) ? 'eve' : 'day';
  }
  function worn(s, now = Date.now()) {
    return s.festive?.auto && now >= s.festive.received && newYear(now) ? 11 : s.outfit;
  }
  function outfitFile(id) {
    if (id === 11) return 'newyear.webp';
    return !id ? 'portrait.png' : id === 10 ? 'lab-coat.png' : 'suit' + id + '.png';
  }
  const foods = [
    {name: '苹果', price: 4, full: 14, joy: 4},
    {name: '小蛋糕', price: 8, full: 20, joy: 14},
    {name: '草莓', price: 5, full: 12, joy: 9},
    {name: '饭团', price: 6, full: 26, joy: 5},
  ];
  const fishNames = ['柳根鱼', '嘎牙子', '细鳞鱼', '小丑鱼', '月光鱼', '金锦鲤'];
  const wishes = [
    ['pet', '想被摸摸头'],
    ['feed', '想吃一口好吃的'],
    ['dress', '想换一身新衣服'],
    ['bath', '想洗个泡泡澡'],
    ['nap', '想打个小盹'],
  ];

  // Count local calendar dates, including 23- and 25-hour days.
  function localDay(now) {
    const date = new Date(now);
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / (24 * HOUR);
  }

  function wishFor(days) {
    const [op, title] = wishes[(days - 1) % wishes.length];
    return {title, op, done: false, reward: 10};
  }

  function create(now) {
    return {
      ...Object.fromEntries(entries.map(([id,mod]) => [id, mod.restore(undefined,now)])),
      name: '猪咪', level: 1, xp: 0, goal: 50, coins: 30,
      full: 68, energy: 72, joy: 76, clean: 70,
      outfit: 0, festive: null, food: [3, 1, 2, 2], fish: fishNames.map(() => 0),
      day: localDay(now), days: 1, greeted: false, wish: wishFor(1),
      focus: null, focusCount: 0, tickedAt: now, stored: false,
      logs: [{at: now, text: '初次见面！以后一起过小日子吧。'}],
    };
  }

  function nickname(value) {
    if (typeof value !== 'string') return '';
    const name = value.trim();
    if (Array.from(name).length > 10 || /[\x00-\x1f\x7f-\x9f<>&"'\\\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/u.test(name)) return '';
    return name;
  }

  function restore(raw, now) {
    if (!raw) return null;
    let data;
    try { data = JSON.parse(raw); } catch { return null; }
    if (!data || !Number.isSafeInteger(data.day) || !Array.isArray(data.food)) return null;
    const s = create(now);
    const valid = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
    s.name = nickname(data.name) || s.name;
    s.day = data.day;
    for (const key of ['level', 'days', 'coins', 'focusCount', 'tickedAt']) {
      if (valid(data[key], ['level', 'days'].includes(key) ? 1 : 0, Number.MAX_SAFE_INTEGER)) s[key] = data[key];
    }
    s.goal = 50 + 10 * (s.level - 1);
    if (valid(data.xp, 0, s.goal - 1)) s.xp = data.xp;
    for (const key of ['full', 'energy', 'joy', 'clean']) {
      if (valid(data[key], 0, 100)) s[key] = data[key];
    }
    if (Number.isSafeInteger(data.festive?.received)) {
      s.festive = {received: data.festive.received, auto: data.festive.auto === true};
    }
    if (valid(data.outfit, 0, s.festive ? 11 : 10)) s.outfit = data.outfit;
    s.food = foods.map((_, i) => valid(data.food[i], 0, Number.MAX_SAFE_INTEGER) ? data.food[i] : 0);
    s.fish = fishNames.map((_, i) => valid(data.fish?.[i], 0, Number.MAX_SAFE_INTEGER) ? data.fish[i] : 0);
    s.greeted = data.greeted === true;
    s.wish = wishFor(s.days);
    s.wish.done = data.wish?.done === true;
    const f = data.focus;
    if (f && ['work', 'rest'].includes(f.phase) && [25, 50].includes(f.minutes) && valid(f.end, 0, Number.MAX_SAFE_INTEGER)) {
      s.focus = {phase: f.phase, minutes: f.minutes, end: f.end};
    }
    if (Array.isArray(data.logs)) {
      s.logs = data.logs.filter(log => log && Number.isSafeInteger(log.at) && typeof log.text === 'string')
        .slice(0, 40).map(({at, text}) => ({at, text: text.slice(0, 200)}));
    }
    for (const [id,mod] of entries) s[id] = mod.restore(data[id],now);
    if (s.academy) {
      if (s.focus?.phase !== 'work') s.academy.link = null;
      if (s.focus) s.academy.task = null;
    }
    journal?.start(s,data.book,now);
    return s;
  }

  function save(s) {
    s.stored = true;
    const json = JSON.stringify(s);
    try {
      const host = typeof window === 'undefined' ? globalThis : window;
      host.localStorage.setItem(KEY, json);
    } catch {
      s.stored = false;
    }
    // A file-backed WKWebView may deny web storage but still allow native saves.
    if (typeof window !== 'undefined') {
      try { window.webkit?.messageHandlers?.saveProgress?.postMessage(json); } catch { /* Optional iOS backup. */ }
    }
  }

  // Another tab already committed this snapshot. Reading it must not echo a
  // stale write back if the other tab has completed another action since.
  function latest() {
    try {
      const host = typeof window === 'undefined' ? globalThis : window;
      const s = restore(host.localStorage.getItem(KEY), Date.now());
      if (s) s.stored = true;
      return s;
    } catch { return null; }
  }

  function savedData() {
    try {
      const host = typeof window === 'undefined' ? globalThis : window;
      for(const key of saveKeys) {
        const raw=host.localStorage.getItem(key);
        if(raw) return raw;
      }
    } catch { /* Private browsing may deny storage access. */ }
    return null;
  }
  const hasSave = () => !!savedData();

  function load() {
    const now = Date.now();
    let s = restore(savedData(), now);
    if (!s && typeof window !== 'undefined') s = restore(window.littleDaysBackup, now);
    if (!s) { s = create(now); journal?.start(s,null,now); }
    advance(s, now);
    save(s);
    return s;
  }

  function log(s, at, text, op) {
    journal?.note(s,at,text,op);
    s.logs.unshift({at, text});
    if (s.logs.length > 40) s.logs.length = 40;
    return text;
  }

  function earn(s, xp) {
    s.xp += xp;
    let bonus = 0;
    while (s.xp >= s.goal) {
      s.xp -= s.goal;
      s.level++;
      s.goal += 10;
      bonus += 10;
    }
    s.coins += bonus;
    return bonus ? ` 升到 ${s.level} 级啦！金币 +${bonus}` : '';
  }

  function reserve(s) {
    const plan = s.academy?.task || s.academy?.link;
    return plan ? modules.academy.cost(plan.kind) : 0;
  }

  function advance(s, now) {
    let changed = false;
    let text = '';
    const today = localDay(now);
    // An automatic costume never replaces a player's chosen outfit or earns XP.
    if (!s.festive && newYear(now)) {
      s.festive = {received: now, auto: true};
      changed = true;
    }
    // Only roll forward, so changing the clock back cannot repeat a daily gift.
    if (today > s.day) {
      s.days += today - s.day;
      s.day = today;
      s.greeted = false;
      s.wish = wishFor(s.days);
      changed = true;
      text = '新的一天，来看看我的小心愿吧！';
    }
    const hours = Math.floor((now - s.tickedAt) / HOUR);
    if (hours > 0) {
      s.tickedAt += hours * HOUR;
      for (const key of ['full', 'energy', 'joy', 'clean']) {
        const loss = hours * (key === 'full' ? 2 : 1);
        s[key] = Math.min(s[key], Math.max(25, s[key] - loss));
      }
      changed = true;
    }

    // Base the break on the original deadline, even if iOS suspended the page.
    const f = s.focus;
    if (f && now >= f.end) {
      changed = true;
      text = '';
      if (f.phase === 'work') {
        const coins = f.minutes === 25 ? 10 : 20;
        s.focusCount++;
        s.coins += coins;
        const course = modules.academy?.focusDone?.(s,f.end,{log,earn}) || '';
        text = log(s, f.end, `一起专注了 ${f.minutes} 分钟！经验 +${2 * coins}，金币 +${coins}` + earn(s, 2 * coins) + course);
        f.phase = 'rest';
        f.end += (f.minutes / 5) * MINUTE;
      }
      if (now >= f.end) {
        s.focus = null;
        text = [text, log(s, f.end, '休息好啦，伸个懒腰～')].filter(Boolean).join(' ');
      } else {
        text += ' 休息一下吧～';
      }
    }
    for (const [,mod] of entries) {
      const event = mod.advance?.(s, now, {log,earn});
      if (!event?.changed) continue;
      changed = true;
      if (event.text) text = [text, event.text].filter(Boolean).join(' ');
    }
    // Settle timed activities at their recorded deadlines before writing each evening.
    if (journal?.advance(s,now)) {
      changed=true;
      text=[text,'新日记写好了，去手账看看吧！'].filter(Boolean).join(' ');
    }
    return {changed, text};
  }

  function refresh(s) {
    const {changed, text} = advance(s, Date.now());
    if (changed) save(s);
    return {ok: true, text};
  }

  function act(s, op, arg) {
    const now = Date.now();
    const pending = advance(s, now);
    function finish(ok, message) {
      if (ok && message) log(s, now, message, op);
      else if (ok && op==='room:move') journal?.note(s,now,'',op);
      if (ok || pending.changed) save(s);
      return {ok, text: [pending.text, message].filter(Boolean).join(' ')};
    }

    const parts = typeof op === 'string' ? op.split(':') : [];
    const task = s.academy?.task;
    const onTrip = !s.travel?.trip?.arrived && s.travel?.trip?.end > now;
    if (op==='focus' && onTrip)
      return finish(false,'猪咪还在旅行，等它到站再开始吧。');
    if (['travel:pack','focus'].includes(op) && task)
      return finish(false,'上一项任务还没结束，去「专注」看看吧。');
    if (op==='travel:pack' && s.focus)
      return finish(false,'专注或休息结束后，再出门旅行吧。');
    if (parts.length===2 && Object.prototype.hasOwnProperty.call(modules,parts[0])) {
      const result = modules[parts[0]].act(s,parts[1],arg,now,{log,earn});
      if (!result?.ok) return finish(false,result?.text || '请重新选择。');
      let text = result.text || '';
      if (Number.isSafeInteger(result.xp) && result.xp > 0) text += earn(s,result.xp);
      if (op==='garden:feed') text += daily(s,'feed');
      return finish(true,text);
    }

    let message, xp;
    const add = (key, by) => { s[key] = Math.min(100, s[key] + by); };
    switch (op) {
      case 'pet':
        add('joy', 10);
        message = '摸摸小耳朵，呼噜呼噜～';
        xp = 3;
        break;
      case 'feed':
      case 'buy': {
        const item = Number.isInteger(arg) && foods[arg];
        if (!item) return finish(false, '先选一样小吃吧。');
        if (op === 'buy') {
          if (s.coins < item.price) return finish(false, '金币还不够，一起专注能赚金币哦。');
          s.coins -= item.price;
          s.food[arg]++;
          return finish(true, `装进小口袋啦！${item.name} +1，金币 −${item.price}`);
        }
        if (!s.food[arg]) return finish(false, `${item.name}吃光啦，去补一点吧！`);
        if (s.full === 100) return finish(false, '小肚子已经圆滚滚啦，留着等会儿吃吧！');
        s.food[arg]--;
        add('full', item.full);
        add('joy', item.joy);
        message = `啊呜一口${item.name}，好香呀！`;
        xp = 5;
        break;
      }
      case 'bath':
        add('clean', 32);
        add('joy', 4);
        message = '泡泡飞走啦，洗得香喷喷！';
        xp = 4;
        break;
      case 'nap':
        add('energy', 28);
        add('joy', 2);
        message = '打了个小盹，梦里有棉花糖～';
        xp = 4;
        break;
      case 'dress':
        if (!Number.isInteger(arg) || arg < 0 || arg > (s.festive ? 11 : 10)) return finish(false, '找不到这套衣服啦。');
        if (arg === worn(s, now)) return finish(false, '已经穿好啦！');
        if (s.festive) s.festive.auto = false;
        s.outfit = arg;
        add('joy', 4);
        message = arg ? '换好啦，转个圈给你看！' : '换回最初的样子啦。';
        xp = 2;
        break;
      case 'fish':
        if (!Number.isInteger(arg) || !fishNames[arg]) return finish(false, '还没看清是哪条鱼呢。');
        if (s.energy < 2 + reserve(s)) return finish(false, reserve(s)?'要留点精力给学院，先回小窝休息吧。':'有点累啦，先打个小盹吧！');
        s.fish[arg]++;
        s.energy -= 2;
        s.coins += 2;
        return finish(true, `钓到一条${fishNames[arg]}！金币 +2，经验 +1` + earn(s, 1));
      case 'focus': {
        const minutes = typeof arg === 'number' ? arg : arg?.minutes;
        if (![25, 50].includes(minutes)) return finish(false, '选 25 或 50 分钟吧。');
        if (s.focus) return finish(false, '这一轮还没结束哦。');
        const start = modules.academy?.focusStart?.(s,arg);
        if (start && !start.ok) return finish(false,start.text);
        s.focus = {phase: 'work', minutes, end: now + minutes * MINUTE};
        return finish(true, start?.text ? `${start.text}，一起专注 ${minutes} 分钟！` : `接下来的 ${minutes} 分钟，我陪着你！`);
      }
      case 'stop': {
        if (!s.focus) return finish(false, pending.text ? '' : '现在没有计时哦。');
        const resting = s.focus.phase === 'rest';
        if (!resting) modules.academy?.focusCancel?.(s,now);
        s.focus = null;
        return finish(true, resting ? '这次休息就到这里啦。' : '暂停脚步也可以，下次再一起专注吧。');
      }
      case 'rename': {
        const name = nickname(arg);
        if (!name) return finish(false, '取一个 1 到 10 个字的昵称吧，避开特殊符号哦。');
        s.name = name;
        return finish(true, `以后就叫我${name}啦！`);
      }
      default:
        return finish(false, '还不会这个呢。');
    }

    // Only successful care actions count towards today's two gifts.
    return finish(true,message + earn(s,xp) + daily(s,op));
  }

  function daily(s,op) {
    let message = '';
    if (!s.greeted) {
      s.greeted = true;
      s.coins += 8;
      message += ' 今日见面礼 +8 金币';
    }
    if (!s.wish.done && s.wish.op === op) {
      s.wish.done = true;
      s.coins += s.wish.reward;
      message += ` 心愿达成 +${s.wish.reward} 金币`;
    }
    return message;
  }

  function readPage(s,day) {
    if(day===s.book.last && day>s.book.read){
      s.book.read=day;
      save(s);
    }
  }
  function draw(s,day,drawing) {
    if(!journal?.page(s,day))return false;
    const ink=globalThis.PigInk.sanitize(drawing);
    if(drawing!==null&&!ink)return false;
    const old=s.book.ink[day],stored=s.stored;
    if(ink)s.book.ink[day]=ink;else delete s.book.ink[day];
    save(s);
    if(s.stored)return true;
    if(old)s.book.ink[day]=old;else delete s.book.ink[day];
    s.stored=stored;
    return false;
  }

  const api = {foods, fishNames, load, latest, hasSave, nickname, act, refresh, reserve, readPage, draw, newYear, worn, outfitFile, key: KEY};
  if (typeof window !== 'undefined') window.PigLife = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
