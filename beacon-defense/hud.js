// PROTOTYPE - NOT FOR PRODUCTION
// Everything written over the picture: resources, the clock and the build guide, buttons, the small map, the screens.
'use strict';
const Hud = (() => {
  const el = id => document.getElementById(id), svg = (b, c = '') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
  const I = {
    rice: svg('<path d="M4 12h16c0 5-3 8-8 8s-8-3-8-8z" fill="#d8432f"/><path d="M5 12c0-4 3-7 7-7s7 3 7 7z" fill="#fff6df"/><path d="M9 9l1 1M13 7.500l1 1M12 10l1 .8M15.500 9.500l.8.8" stroke="#d6c39a" stroke-width="1.300" stroke-linecap="round"/>'),
    wood: svg('<path d="M3 15l13-9 5 4-13 9z" fill="#8a5a36"/><path d="M3 15l5 4v-1.500L5 13.600z" fill="#5b3a28"/><ellipse cx="5.600" cy="17" rx="3.400" ry="3" fill="#dcb566"/><ellipse cx="5.600" cy="17" rx="1.500" ry="1.300" fill="none" stroke="#8a5a36"/>'),
    pop: svg('<path d="M2 12L12 4l10 8-2 1.500H4z" fill="#dcb566"/><path d="M5 13h14v7H5z" fill="#f1e2c4"/><path d="M10 14.500h4V20h-4z" fill="#5b3a28"/>'),
    fire: svg('<path d="M7 22l1.500-8h7L17 22z" fill="#9b98a6"/><path d="M12 2c4 4 5 6 4 9-1 3-7 3-8 0-.6-2 .8-3 1.500-4.500.8.600 1.300 1 1.500 1.700C11.800 6 12.200 4 12 2z" fill="#f0843c"/>'),
    sword: svg('<path d="M19 3l2 2-10 11-3-3z" fill="#e8ecf6"/><path d="M6 12l6 6-1.500 1.500-2.300-2L5 21l-2-2 3.500-3.200-2-2.300z" fill="#d9a24e"/>', 'big'), boot: svg('<path d="M8 3h6v9l6 4v4H6V8z" fill="#c98a4e"/><path d="M6 18h14v3H6z" fill="#5b3a28"/>', 'big'), stop: svg('<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z" fill="#d8432f"/><path d="M7 10.500h10v3H7z" fill="#fff"/>', 'big'), flag: svg('<path d="M6 2h2v20H6z" fill="#c98a4e"/><path d="M8 3h12l-3 4 3 4H8z" fill="#ffd23e"/>', 'big'),
    pause: svg('<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>'), on: svg('<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16 8.500c2 2 2 5 0 7M18.500 6c3.500 3.500 3.500 8.500 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'), off: svg('<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'),
  };
  I.full = svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke="currentColor" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
  const ARM = svg('<path d="M12 2l8 3v7c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V5z" fill="#5f7fc4"/><path d="M12 5l5 2v5c0 3.500-2 5.800-5 7z" fill="#a9b4c4"/>', 'big'), UPI = { atk: I.sword, arm: ARM };
  let shade = null, guide = 0, stepN = 0; try { guide = Math.min(3, +localStorage.getItem('beacon-guide') || 0); } catch { /* no storage */ }
  let pic = {}, base = null, task = 0, seen = {}, toastT = 0, tickT = 0, mapT = 0, best = null; const last = {};
  const put = (id, html) => { if (last[id] !== html) { last[id] = html; el(id).innerHTML = html; return true; } }, img = k => UPI[k] || (pic[k] ? `<img src="${pic[k]}" alt="">` : ''), nameOf = k => (KINDS[k] || BUILDS[k] || UPS[k]).name, mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const jo = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
  const ABOUT = { worker: '모으고, 짓고, 고쳐요', spear: '불여우처럼 빠른 적에 강해요', archer: '방망이와 두억시니에 강해요', horse: '빨라요. 돌팔매와 일꾼을 덮치기 좋아요', cart: '무리와 건물을 불화살로 쓸어요', imp: '쌀과 나무를 날라요. 잡으면 상대가 가난해져요', club: '궁수에 약해요', fox: '창병에 약해요', sling: '기마병에 약해요', giant: '궁수에 약해요. 건물을 부숴요', king: '크게 내리쳐요. 뭉치지 마세요',
    hall: '일꾼을 길러요. 논 옆에 하나 더 지으면 빨리 벌어요', house: '사람이 8명 더 살 수 있어요', barracks: '창병과 궁수를 길러요', tower: '다가오는 도깨비를 쏴요', forge: '무기와 갑옷을 강화해요. 화포청이 열려요', stable: '빠른 기마병을 길러요', shop: '화차를 만들어요', den: '일꾼이 나와요. 돈줄이에요', hut: '부수면 병사를 더 못 뽑아요', pit: '방망이와 돌팔매가 나와요', totem: '가까이 가면 쏴요', kiln: '도깨비를 강화해요', foxden: '불여우가 나와요', altar: '두억시니와 대왕이 나와요' };
  // Builds to follow: what to have next, and how many. The last line says when to go.
  const GUIDES = [
    { name: '기본', hint: '두루 갖춰요', end: '병사 20명쯤 모아 쳐들어가세요', list: [['worker', 8], ['barracks', 1], ['house', 1], ['worker', 12], ['spear', 3], ['archer', 3], ['forge', 1], ['barracks', 2], ['house', 3], ['hall', 2], ['stable', 1], ['horse', 3]] },
    { name: '초반 러시', hint: '빨리 끝내요', end: '지금 바로 도깨비굴로 달려가세요!', list: [['worker', 7], ['barracks', 1], ['house', 1], ['spear', 2], ['barracks', 2], ['worker', 10], ['archer', 3], ['spear', 6]] },
    { name: '기마 견제', hint: '일꾼 사냥', end: '기마병으로 꼬마 도깨비를 덮치세요', list: [['worker', 9], ['barracks', 1], ['house', 1], ['spear', 2], ['worker', 12], ['stable', 1], ['house', 2], ['horse', 4], ['hall', 2], ['archer', 5]] },
    { name: '확장 화차', hint: '크게 벌어요', end: '화차를 앞세워 천천히 밀고 가세요', list: [['worker', 10], ['barracks', 1], ['house', 1], ['spear', 3], ['hall', 2], ['worker', 18], ['tower', 1], ['forge', 1], ['shop', 1], ['cart', 3], ['archer', 8]] },
  ];
  const cost = (k, open = true) => { const c = Sim.costOf(k, 0); return !open ? `<span class="cost need">${nameOf(BUILDS[k].need)} 먼저</span>` : `<span class="cost">${c.rice ? `<span class="${state.rice < c.rice ? 'low' : ''}">${I.rice}${c.rice}</span>` : ''}${c.wood ? `<span class="${state.wood < c.wood ? 'low' : ''}">${I.wood}${c.wood}</span>` : ''}</span>`; };
  function commands() {
    const es = ents().filter(e => !e.side); if (!es.length) return []; const men = es.filter(e => e.k === 'worker'), us = es.filter(e => !e.w), out = [];
    if (us.length) {
      if (men.length === us.length) { ['house', 'barracks', 'tower', 'forge', 'stable', 'shop', 'hall'].forEach((k, i) => { const open = Sim.ready(k); out.push({ key: 'QWERZXC'[i], act: 'build:' + k, name: BUILDS[k].name, icon: img(k), cost: cost(k, open), off: !open || !Sim.canPay(k), on: ui.placing === k }); }); out.push({ key: 'S', act: 'stop', name: '멈춤', icon: I.stop }); }
      else out.push({ key: 'A', act: 'attack', name: '공격 이동', icon: I.sword, on: ui.mode === 'attack', mouse: true }, { key: '', act: 'move', name: '싸우지 말고 이동', icon: I.boot, on: ui.mode === 'move' }, { key: 'S', act: 'stop', name: '멈춤', icon: I.stop }); return out;
    }
    const b = es.find(e => e.w); if (!b) return out; if (b.prog < 1) return [{ key: '', act: 'scrap', name: '짓기 취소', icon: I.stop }]; const T = BUILDS[b.k].trains;
    if (T) { T.forEach((k, i) => out.push({ key: 'QWER'[i], act: 'train:' + k, name: KINDS[k].name, icon: img(k), cost: cost(k), off: !Sim.canPay(k) })); out.push({ key: '', act: 'rally', name: '모일 곳', icon: I.flag, on: ui.mode === 'rally' }); }
    if (BUILDS[b.k].up) Object.keys(UPS).forEach((k, i) => { const n = state.up[0][k], full = n >= tune.up_max, busy = state.builds.some(x => !x.side && x.queue.some(q => q.k === k)); out.push({ key: 'QW'[i], act: 'train:' + k, name: `${UPS[k].name} ${Math.min(n + 1, tune.up_max)}`, icon: img(k), cost: full ? '<span class="cost need">다 했어요</span>' : busy ? '<span class="cost need">강화하는 중</span>' : cost(k), off: full || busy || !Sim.canPay(k) }); });
    return out;
  }
  const doing = u => { // what one of ours is about, in words
    const o = u.o, t = Sim.get(o.t === 'gather' ? o.node : o.id); if (o.t === 'gather') return o.res === 'wood' ? '나무를 하는 중' : '쌀을 거두는 중';
    if (o.t === 'build' && t) return t.prog < 1 ? `${jo(nameOf(t.k), '을', '를')} 짓는 중` : `${jo(nameOf(t.k), '을', '를')} 고치는 중`; if (o.t === 'attack' && t) return `${jo(nameOf(t.k), '을', '를')} 공격하는 중`; if (u.target) return '싸우는 중'; if (o.aim) return '봉화대로 가는 중'; return o.t === 'move' ? '이동하는 중' : o.t === 'amove' ? '싸우며 나아가는 중' : KINDS[u.k].role === 'work' ? '쉬는 중' : '지키는 중';
  };
  const life = (n, max, c = '') => `<div class="life ${c}"><i style="width:${Math.max(0, Math.min(100, n / max * 100)).toFixed(0)}%"></i></div>`;
  function thing(e) { // a tree, a field or a beacon that was clicked
    const hands = state.units.filter(u => !u.side && u.o.t === 'gather' && u.o.node === e.id).length;
    if (e.k === 'beacon') return `<div id="who"><span class="big">${I.fire}</span><div><b>${e.name}</b><small>${e.lit ? '불이 타고 있어요. 멀리까지 보여요' : '병사를 보내 불을 올리면 멀리까지 보여요'}</small></div></div>`; const tree = e.k === 'tree', max = tree ? tune.tree_wood : tune.paddy_rice;
    return `<div id="who"><span class="big">${tree ? I.wood : I.rice}</span><div><b>${tree ? '나무' : '논'}</b> <span id="hp">${Math.ceil(e.left)}/${max}</span>${life(e.left, max, 'gold')}<small>${hands ? `일꾼 ${hands}명이 일하고 있어요` : '일하는 사람이 없어요'}${tree ? '' : ` · 자리 ${tune.paddy_slots}`}</small></div></div>`;
  }
  function who() {
    const es = ents(); if (!es.length) { const e = ui.look && Sim.get(ui.look); if (e) return thing(e); return touch ? '' : '<div id="who"><small>사람, 건물, 나무, 논을 누르면 여기에 정보가 나와요</small></div>'; }
    if (es.length === 1) {
      const e = es[0], own = !e.side, up = state.up[e.side], more = e.w ? '' : `<small class="nums">공격 ${(tune[e.k + '_dmg'] * (1 + up.atk * tune.up_step)).toFixed(0)}${up.arm ? ` · 갑옷 ${up.arm}단계` : ''}${own ? ` · <b class="do">${doing(e)}</b>` : ''}</small>`;
      return `<div id="who">${img(e.k)}<div><b>${nameOf(e.k)}</b> <span id="hp">${Math.ceil(e.hp)}/${Math.round(e.max)}</span>${life(e.hp, e.max, e.side ? 'foe' : '')}${more}<small>${e.w && e.prog < 1 ? `짓는 중이에요 ${Math.floor(e.prog * 100)}%. 일꾼이 붙어 있어야 해요` : ABOUT[e.k]}</small></div></div>`;
    }
    const c = {}; es.forEach(e => c[e.k] = (c[e.k] || 0) + 1); const d = {}; es.forEach(e => { if (!e.w && !e.side) { const k = doing(e); d[k] = (d[k] || 0) + 1; } }); const say = Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, n]) => `${n}명 ${k}`).join(' · ');
    return `<div id="who"><div><div class="many">${Object.entries(c).map(([k, n]) => `<span>${img(k)}${n}</span>`).join('')}</div>${say ? `<small class="do">${say}</small>` : ''}</div></div>`;
  }
  function dock() {
    const w = who(), l = commands(), b = ents().find(e => e.queue && e.queue.length && !e.side), q = b ? `<div id="queue">${b.queue.map((q, i) => `<button data-act="cancel:${i}" aria-label="${nameOf(q.k)} 취소">${img(q.k)}${i ? '' : '<i></i>'}</button>`).join('')}</div>` : '';
    const a = put('info', w + q), c = put('cmds', l.map(c => `<button class="cmd${c.on ? ' on' : ''}${c.off ? ' off' : ''}${c.mouse ? ' mouse' : ''}" data-act="${c.act}">${c.key ? `<kbd>${c.key}</kbd>` : ''}${c.icon}${c.name}${c.cost || ''}</button>`).join('')); el('dock').classList.toggle('none', !w && !l.length);
    if (a || c) { const h = el('dock').offsetHeight; el('ui').style.setProperty('--dock', h + 'px'); View.look.lift = Math.max(1.5, h / 2 / View.unitPx() / .8); }
    const bar = b && el('queue')?.querySelector('i'); if (bar) bar.style.width = Math.min(100, b.qt / Sim.timeOf(b.queue[0].k) * 100) + '%';
  }
  function quick() {
    const n = idle().length, a = army().length; put('quick', (n ? `<button class="chip" data-act="idle">쉬는 일꾼 ${n}<kbd>.</kbd></button>` : '') + (a ? `<button class="chip" data-act="army">전군 ${a}<kbd>F</kbd></button>` : '') + `<button class="chip" data-act="home">관아<kbd>H</kbd></button>` + `<button class="chip fing${ui.boxing ? ' on' : ''}" data-act="box">묶어 선택</button>` + (ui.sel.size ? `<button class="chip fing" data-act="none">선택 풀기</button>` : '') + (Sim.lastCall() ? `<button class="chip on" data-act="alert">${Sim.lastCall() === state.spot ? '도깨비가 보인 곳' : '공격받는 곳'}<kbd>Space</kbd></button>` : ''));
  }
  function res() { const p = Sim.popNow() + Sim.popQueued(), c = Sim.popCap(); put('res', `<span title="쌀">${I.rice}${Math.floor(state.rice)}</span><span title="나무">${I.wood}${Math.floor(state.wood)}</span><span title="사람" class="${p >= c ? 'low' : ''}">${I.pop}${p}/${c}</span><span title="봉화">${I.fire}${Sim.lit()}/4</span>`); }
  const count = k => BUILDS[k] ? state.builds.filter(b => b.k === k && !b.side).length : mine().filter(u => u.k === k).length + state.builds.reduce((n, b) => n + (b.side ? 0 : b.queue.filter(q => q.k === k).length), 0);
  function fore() { // the clock, and the next steps of the chosen build
    const G = GUIDES[guide]; while (stepN < G.list.length && count(G.list[stepN][0]) >= G.list[stepN][1]) stepN++;
    const next = G.list.slice(stepN, stepN + 3); if (put('fore', `<div class="t">${G.name} <b>${mmss(state.t)}</b></div>${next.length ? `<div class="k">${next.map(([k, n], i) => `<span class="${i ? 'then' : 'now'}">${img(k)}<em>${nameOf(k)}<b>${count(k)}/${n}</b></em></span>`).join('')}</div>` : `<div class="h">${G.end}</div>`}`)) el('ui').style.setProperty('--fore', el('fore').offsetHeight + 'px');
  }
  const far = () => state.builds.some(b => b.side && b.seen);
  const TASKS = [
    [() => touch ? '<b>쉬는 일꾼</b>을 누르고, 나무를 톡 눌러 캐게 하세요' : '<b>쉬는 일꾼</b>을 고르고, 나무를 오른쪽 클릭해 캐게 하세요', () => mine().filter(u => u.o.res === 'wood' && u.o.t === 'gather').length > 1 || count('barracks')],
    [() => '관아를 골라 <b>일꾼</b>을 쉬지 않고 기르세요. 많을수록 빨리 벌어요', () => count('worker') > 7],
    [() => '일꾼을 골라 <b>훈련장</b>을 지으세요', () => count('barracks') > 0],
    [() => `훈련장에서 병사를 길러 <b>5명</b>을 모으세요${Sim.popCap() - Sim.popNow() < 3 ? '. 자리가 모자라면 <b>초가집</b>을 지으세요' : ''}`, () => army().length > 4],
    [() => '병사를 앞산 <b>봉화대</b>로 보내세요. 불을 올리면 멀리까지 보여요', () => Sim.lit() > 0, () => ({ x: state.beacons[0].x, y: 5.2, z: state.beacons[0].z })],
    [() => '동쪽 논 옆에 <b>관아</b>를 하나 더 지어 벌이를 늘리세요', () => count('hall') > 1, () => ({ x: Sim.SPOTS[0][0].x, y: 1.6, z: Sim.SPOTS[0][0].z })],
    [() => '<b>대장간</b>에서 강화하고, <b>마구간</b>과 <b>화포청</b>으로 더 센 군대를 만드세요', () => count('forge') && (count('stable') || count('shop'))],
    [() => '북동쪽 <b>도깨비 마을</b>을 찾아 살피세요. 무엇을 짓는지 보면 막을 수 있어요', far],
    [() => '도깨비 건물을 <b>모두</b> 부수면 이겨요. 일꾼과 도깨비굴부터 노리세요', () => false],
  ];
  function tasks() { while (task < TASKS.length - 1 && TASKS[task][1]()) task++; put('task', TASKS[task][0]()); ui.cue = TASKS[task][2] ? TASKS[task][2]() : null; }
  function refresh(now) { if (typeof scene === 'undefined' || !['play', 'pause'].includes(scene)) return; res(); fore(); quick(); dock(); if (now) tasks(); }
  function tick(dt) { tickT += dt; if (tickT > .12) { tickT = 0; refresh(true); } if (toastT > 0) { toastT -= dt; if (toastT <= 0) el('toast').className = ''; } }
  function toast(s, kind = '', t = 2) { if (!s) return; el('toast').textContent = s; el('toast').className = 'on ' + kind; toastT = t; }
  function news(f, far) {
    if (f.k === 'alert' && far) { toast(f.what === 'build' ? '고을이 공격받고 있어요!' : '우리 편이 공격받고 있어요!', 'bad'); el('edge').style.opacity = 1; setTimeout(() => { el('edge').style.opacity = 0; }, 420); }
    else if (f.k === 'spotted') toast(`도깨비 ${f.n}마리가 몰려와요!`, 'big', 2.6); else if (f.k === 'lit') toast(`${f.name}에 불이 올랐어요! 멀리까지 보여요`, 'big', 2.8); else if (f.k === 'upped' && !f.side) toast(`${UPS[f.kind].name} ${f.n}단계를 마쳤어요!`, 'big', 2.4);
    else if (f.k === 'dousing') toast(`도깨비가 ${f.name}의 불을 끄고 있어요!`, 'bad', 2.6); else if (f.k === 'out') toast(`${f.name}의 불이 꺼졌어요`, 'bad', 2.6); else if (f.k === 'dry') toast('논 하나가 바닥났어요. 새 논 옆에 관아를 지으세요', '', 3); else if (f.k === 'full') toast('논이 꽉 차서 남은 일꾼은 다른 곳으로 가요'); else if (f.k === 'bare') toast('도깨비굴이 다 무너졌어요! 남은 건물이 드러났어요', 'big', 3.4); else if (f.k === 'win') toast('도깨비를 몰아냈어요!', 'big', 4); else if (f.k === 'lose') toast('고을이 무너졌어요', 'big', 4);
  }
  function map(force) {
    if (!base) { base = document.createElement('canvas'); base.width = 128; base.height = 96; const x = base.getContext('2d'), k = new THREE.Color(); for (let j = 0; j < 96; j++) for (let i = 0; i < 128; i++) { const a = i / 2 + .25, b = j / 2 + .25, h = View.height(a, b); View.groundColor(a, b, h, k); x.fillStyle = Sim.at(a, b) === Sim.WATER ? '#5b9ad0' : '#' + k.getHexString(); x.fillRect(i, j, 1, 1); } x.fillStyle = '#e8c65a'; for (const [a, b] of Sim.PADDIES) x.fillRect(a * 2 - 4, b * 2 - 3, 8, 6); }
    if (!force && vt - mapT < .15 && vt >= mapT) return; mapT = vt; const c = el('mini'), x = c.getContext('2d'), k = c.width / Sim.W, S = state; x.imageSmoothingEnabled = true; x.drawImage(base, 0, 0, c.width, c.height);
    x.fillStyle = '#23594f'; for (const t of S.trees) x.fillRect((t.x - .5) * k, (t.z - .5) * k, k, k); for (const b of S.builds) { if (b.side && !b.seen) continue; x.fillStyle = b.side ? '#ff4a4a' : '#fff6df'; x.fillRect((b.x - b.w / 2) * k, (b.z - b.w / 2) * k, b.w * k, b.w * k); }
    if (!shade) { shade = document.createElement('canvas'); shade.width = Sim.W; shade.height = Sim.H; shade.pix = shade.getContext('2d').createImageData(Sim.W, Sim.H); } const px = shade.pix.data; for (let i = 0; i < Sim.W * Sim.H; i++) { px[i * 4] = 16; px[i * 4 + 1] = 18; px[i * 4 + 2] = 38; px[i * 4 + 3] = Sim.see[i] ? 0 : Sim.known[i] ? 95 : 178; } shade.getContext('2d').putImageData(shade.pix, 0, 0); x.drawImage(shade, 0, 0, c.width, c.height);
    for (const b of S.beacons) { x.beginPath(); x.arc(b.x * k, b.z * k, 9, 0, 7); x.fillStyle = b.lit ? '#ff9a2a' : '#5d5a70'; x.fill(); x.lineWidth = 3; x.strokeStyle = b.lit ? '#ffe28a' : '#d6d2e4'; x.stroke(); }
    for (const u of S.units) { if (u.side && !Sim.visible(u.x, u.z)) continue; x.fillStyle = u.side ? '#ff4a4a' : u.k === 'worker' ? '#ffe28a' : '#8dffc0'; const r = u.k === 'giant' || u.k === 'king' ? 7 : 4.5; x.fillRect(u.x * k - r / 2, u.z * k - r / 2, r, r); }
    const S_ = Sim.lastCall(); if (S_ && S.t - S_.t < 6) { const f = (S.t * 1.4) % 1; x.beginPath(); x.arc(S_.x * k, S_.z * k, 8 + f * 34, 0, 7); x.lineWidth = 5; x.strokeStyle = `rgba(255,74,74,${1 - f})`; x.stroke(); }
    const q = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]].map(p => View.ground(...p)); x.beginPath(); q.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p.x * k, p.z * k)); x.closePath(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
  }
  const sys = () => put('sys', `${document.fullscreenEnabled ? `<button class="sq wide${document.fullscreenElement ? ' on' : ''}" data-act="full" aria-label="전체 화면">${I.full}</button>` : ''}<button class="sq${speed > 1 ? ' on' : ''}" data-act="speed" aria-label="빠르기">${speed}배</button><button class="sq" data-act="mute" aria-label="소리">${muted ? I.off : I.on}</button><button class="sq" data-act="pause" aria-label="잠깐 멈춤">${I.pause}</button>`);
  const LV = [['쉬움', '느긋하게'], ['보통', '팽팽하게'], ['어려움', '몰아쳐요']], builds = () => `<div class="lv gd">${GUIDES.map((g, i) => `<button class="${i === guide ? 'on' : ''}" data-act="guide:${i}" aria-pressed="${i === guide}">${g.name}<small>${g.hint}</small></button>`).join('')}</div>`, levels = () => `<div class="lv">${LV.map(([a, b], i) => `<button class="${i === level ? 'on' : ''}" data-act="level:${i}" aria-pressed="${i === level}">${a}<small>${b}</small></button>`).join('')}</div>`;
  const how = () => touch ? `<dl class="how"><dt>톡 누르기</dt><dd>고르기, 고른 뒤에는 명령</dd><dt>끌기 · 두 손가락</dt><dd>둘러보기 · 확대</dd><dt>묶어 선택</dt><dd>누르고 화면을 끌면 여럿을 골라요</dd></dl>` : `<dl class="how"><dt>왼쪽 클릭 · 끌기</dt><dd>고르기 · 여럿 고르기</dd><dt>오른쪽 클릭</dt><dd>이동, 공격, 캐기, 짓기</dd><dt>A · Q W E R Z X C</dt><dd>공격 이동 · 명령 단추</dd><dt>화살표 · 화면 끝</dt><dd>둘러보기 (트랙패드는 두 손가락)</dd><dt>휠 · 작은 지도</dt><dd>확대 · 바로 가기</dd><dt>Ctrl+1~5 · Space</dt><dd>부대 지정 · 공격받는 곳 보기</dd></dl>`;
  const tri = () => `<div class="tri"><span>${img('spear')}창병이 ${img('fox')}빠른 적을</span><span>${img('horse')}기마병이 ${img('sling')}쏘는 적을</span><span>${img('archer')}궁수가 ${img('club')}걷는 적을 이겨요</span></div>`;
  const stats = () => `<div class="stats"><div><b>${mmss(state.t)}</b>걸린 시간</div><div><b>${state.kills}</b>물리친 도깨비</div><div><b>${state.trained}</b>기른 사람</div><div><b>${Math.round(state.gathered)}</b>모은 자원</div></div>`;
  function finish() { const k = 'beacon-best2-' + state.level; best = null; if (state.over !== 'win') return; try { const b = +localStorage.getItem(k) || 0; if (!b || state.t < b) { localStorage.setItem(k, state.t.toFixed(1)); best = '새 기록!'; } else best = `최고 기록 ${mmss(b)}`; } catch { /* no storage */ } }
  function screen() {
    if (typeof scene === 'undefined') return; document.body.classList.toggle('play-off', !['play', 'pause'].includes(scene)); sys(); let h = '';
    if (scene === 'title') h = `<div class="card pan first"><h1>${TITLE}</h1><p>자원을 캐서 건물을 올리고, 병사를 길러 도깨비 마을을 무너뜨리세요.</p>${levels()}<h3>따라 할 빌드</h3>${builds()}<button class="go" data-act="start">시작하기</button>${how()}</div>`;
    else if (scene === 'pause') h = `<div class="card pan"><h2>잠깐 멈춤</h2><button class="go" data-act="resume">계속하기</button><br><button class="sub" data-act="start">처음부터</button><button class="sub" data-act="title">첫 화면</button>${how()}${tri()}</div>`;
    else if (scene === 'results') h = `<div class="card pan"><h2>도깨비를 몰아냈어요!</h2><p>${LV[state.level][0]}${best ? ` · <b>${best}</b>` : ''}<br>상대의 빌드: <b>${state.plan}</b></p>${stats()}<button class="go" data-act="start">다시 하기</button><br><button class="sub" data-act="title">첫 화면</button></div>`;
    else if (scene === 'over') h = `<div class="card pan"><h2>고을이 무너졌어요</h2><p>상대의 빌드: <b>${state.plan}</b></p>${stats()}<button class="go" data-act="start">다시 하기</button><br><button class="sub" data-act="title">난이도·빌드 바꾸기</button></div>`;
    put('over', h); if (scene === 'play') el('toast').className = '';
  }
  const names = l => put('names', l.map(n => `<div class="name" style="position:absolute;left:${n.x.toFixed(0)}px;top:${n.y.toFixed(0)}px">${KINDS[n.k].name}</div>`).join(''));
  function boot() { pic = View.icons([...Object.keys(KINDS), ...Object.keys(BUILDS)]); }
  return { commands, refresh, tick, toast, news, map, sys, screen, names, boot, finish, jo, setGuide(i) { guide = +i; try { localStorage.setItem('beacon-guide', i); } catch { /* no storage */ } }, GUIDES, fresh() { task = 0; stepN = 0; mapT = 0; toastT = 0; el('toast').className = ''; } };
})();
