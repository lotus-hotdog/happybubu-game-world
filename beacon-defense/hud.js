// PROTOTYPE - NOT FOR PRODUCTION
// Everything written over the picture: resources, the forecast, buttons, the small map, the screens.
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
  let pic = {}, base = null, task = 0, seen = {}, toastT = 0, tickT = 0, mapT = 0, best = null; const last = {};
  const put = (id, html) => { if (last[id] !== html) { last[id] = html; el(id).innerHTML = html; return true; } }, img = k => pic[k] ? `<img src="${pic[k]}" alt="">` : '', mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const BESTBY = { club: 'archer', giant: 'archer', fox: 'spear', sling: 'horse' }, ABOUT = { worker: '모으고, 짓고, 고쳐요', spear: '여우처럼 빠른 적에 강해요', archer: '방망이와 두억시니에 강해요', horse: '돌팔매처럼 멀리 쏘는 적에 강해요', cart: '무리와 건물을 불화살로 쓸어요', club: '궁수에 약해요', fox: '창병에 약해요', sling: '기마병에 약해요', giant: '궁수에 약해요. 건물을 부숴요', king: '크게 내리쳐요. 뭉치지 마세요', hall: '무너지면 져요', house: '사람이 늘고, 짐도 내려놔요', barracks: '병사를 길러요', tower: '다가오는 도깨비를 쏴요', den: '무너뜨리면 이겨요', totem: '가까이 가면 쏴요' };

  const price = k => `<span class="cost"><span class="${state.rice < tune[k + '_rice'] ? 'low' : ''}">${I.rice}${tune[k + '_rice']}</span>${tune[k + '_wood'] ? `<span class="${state.wood < tune[k + '_wood'] ? 'low' : ''}">${I.wood}${tune[k + '_wood']}</span>` : ''}</span>`;
  const woodOnly = k => tune[k + '_rice'] ? price(k) : `<span class="cost"><span class="${state.wood < tune[k + '_wood'] ? 'low' : ''}">${I.wood}${tune[k + '_wood']}</span></span>`;
  function commands() {
    const es = ents().filter(e => !e.side); if (!es.length) return []; const men = es.filter(e => e.k === 'worker'), us = es.filter(e => !e.w), out = [];
    if (us.length) { if (men.length === us.length) ['house', 'barracks', 'tower'].forEach((k, i) => out.push({ key: 'QWE'[i], act: 'build:' + k, name: BUILDS[k].name, icon: img(k), cost: woodOnly(k), off: !Sim.canPay(k), on: ui.placing === k })); else out.push({ key: 'A', act: 'attack', name: '공격 이동', icon: I.sword, on: ui.mode === 'attack', mouse: true }, { key: '', act: 'move', name: '싸우지 말고 이동', icon: I.boot, on: ui.mode === 'move' }); out.push({ key: 'S', act: 'stop', name: '멈춤', icon: I.stop }); return out; }
    const b = es.find(e => BUILDS[e.k].trains && e.prog >= 1); if (b) { BUILDS[b.k].trains.forEach((k, i) => { const lock = k === 'cart' && Sim.lit() < 2; out.push({ key: 'QWER'[i], act: 'train:' + k, name: KINDS[k].name, icon: img(k), cost: lock ? '<span class="cost">봉화 2개</span>' : price(k), off: lock || !Sim.canPay(k) }); }); if (b.k === 'hall') out.push({ key: '', act: 'rally', name: '모일 곳', icon: I.flag, on: ui.mode === 'rally' }); }
    return out;
  }
  function who() {
    const es = ents(); if (!es.length) return ''; if (es.length === 1) { const e = es[0], n = (e.w ? BUILDS : KINDS)[e.k].name; return `<div id="who">${img(e.k)}<div><b>${n}</b> <span id="hp">${Math.ceil(e.hp)}/${Math.round(e.max)}</span><small>${e.w && e.prog < 1 ? '짓는 중이에요. 일꾼이 붙어 있어야 해요' : ABOUT[e.k]}</small></div></div>`; }
    const c = {}; es.forEach(e => c[e.k] = (c[e.k] || 0) + 1); return `<div id="who"><div class="many">${Object.entries(c).map(([k, n]) => `<span>${img(k)}${n}</span>`).join('')}</div></div>`;
  }
  function dock() {
    const w = who(), l = commands(), b = ents().find(e => e.queue && e.queue.length && !e.side), q = b ? `<div id="queue">${b.queue.map((k, i) => `<button data-act="cancel:${i}" aria-label="${KINDS[k].name} 취소">${img(k)}${i ? '' : '<i></i>'}</button>`).join('')}</div>` : '';
    if (put('dock', w + q + (l.length ? `<div id="cmds">${l.map(c => `<button class="cmd${c.on ? ' on' : ''}${c.off ? ' off' : ''}${c.mouse ? ' mouse' : ''}" data-act="${c.act}">${c.key ? `<kbd>${c.key}</kbd>` : ''}${c.icon}${c.name}${c.cost || ''}</button>`).join('')}</div>` : ''))) el('ui').style.setProperty('--dock', el('dock').offsetHeight + 'px');
    const bar = b && el('queue')?.querySelector('i'); if (bar) bar.style.width = Math.min(100, b.qt / tune[b.queue[0] + '_time'] * 100) + '%';
  }
  function quick() {
    const n = idle().length, a = army().length; put('quick', (n ? `<button class="chip" data-act="idle">쉬는 일꾼 ${n}<kbd>.</kbd></button>` : '') + (a ? `<button class="chip" data-act="army">전군 ${a}<kbd>F</kbd></button>` : '') + `<button class="chip" data-act="home">관아<kbd>H</kbd></button>` + `<button class="chip fing${ui.boxing ? ' on' : ''}" data-act="box">묶어 선택</button>` + (ui.sel.size ? `<button class="chip fing" data-act="none">선택 풀기</button>` : '') + (state.alert && state.t - state.alert.t < 12 ? `<button class="chip on" data-act="alert">습격당한 곳<kbd>Space</kbd></button>` : ''));
  }
  function res() { const p = Sim.popNow() + Sim.popQueued(), c = Sim.popCap(); put('res', `<span title="쌀">${I.rice}${Math.floor(state.rice)}</span><span title="나무">${I.wood}${Math.floor(state.wood)}</span><span title="사람" class="${p >= c ? 'low' : ''}">${I.pop}${p}/${c}</span><span title="봉화">${I.fire}${Sim.lit()}/4</span>`); }
  function fore() {
    const w = state.next, n = Sim.lit(), order = ['giant', 'fox', 'sling', 'club'].filter(k => w.kinds[k]); el('fore').classList.toggle('soon', w.t < 10);
    const main = w.main, kinds = n < 1 ? '' : `<div class="k">${order.map(k => `<span>${img(k)}${n > 1 ? w.kinds[k] : ''}</span>`).join('')}</div>`;
    if (put('fore', `<div class="t">${w.n}번째 습격 <b>${mmss(Math.max(0, w.t))}</b></div>${kinds}<div class="h">${n < 1 ? '봉화를 올리면 무엇이 오는지 보여요' : `주력은 ${KINDS[main].name}, <b>${KINDS[BESTBY[main]].name}</b>이 강해요`.replace('궁수</b>이', '궁수</b>가') + (n > 2 ? `<br>${Sim.BRIDGES[w.route].name}로 와요` : '')}</div>`)) el('ui').style.setProperty('--fore', el('fore').offsetHeight + 'px');
  }
  const TASKS = [
    [() => touch ? '<b>쉬는 일꾼</b>을 누르고, 나무를 톡 눌러 캐게 하세요' : '<b>쉬는 일꾼</b>을 고르고, 나무를 오른쪽 클릭해 캐게 하세요', () => state.units.filter(u => u.o.res === 'wood' && u.o.t === 'gather').length > 1 || state.builds.some(b => b.k === 'barracks')],
    [() => '일꾼을 골라 <b>훈련장</b>을 지으세요', () => state.builds.some(b => b.k === 'barracks')],
    [() => '관아를 골라 <b>일꾼</b>을 더 기르세요 (8명까지)', () => state.units.filter(u => u.k === 'worker').length > 7],
    [() => `훈련장에서 병사를 길러 <b>5명</b>을 모으세요${Sim.popCap() - Sim.popNow() < 2 ? '. 자리가 없으면 <b>초가집</b>을 지으세요' : ''}`, () => army().length > 4],
    [() => '병사를 앞산 <b>봉화대</b>로 보내 불을 올리세요', () => Sim.lit() > 0, () => ({ x: state.beacons[0].x, y: 5.2, z: state.beacons[0].z })],
    [() => '위의 예고를 보고 <b>맞는 병사</b>를 길러 습격을 막으세요', () => state.wave > 2],
    [() => '봉화를 <b>2개</b> 올리면 몇 마리가 오는지 보이고 <b>화차</b>가 열려요', () => Sim.lit() > 1, () => { const b = state.beacons.find(b => !b.lit); return b && { x: b.x, y: 5.2, z: b.z }; }],
    [() => '군대를 모아 북동쪽 <b>도깨비굴</b>을 무너뜨리세요. 가시 장승을 조심하세요', () => state.king, () => ({ x: Sim.DEN.x, y: 6.4, z: Sim.DEN.z })],
    [() => '<b>도깨비 대왕</b>이 나왔어요! 굴을 끝까지 부수세요', () => false],
  ];
  function tasks() { while (task < TASKS.length - 1 && TASKS[task][1]()) task++; put('task', TASKS[task][0]()); ui.cue = TASKS[task][2] ? TASKS[task][2]() : null; }
  function refresh(now) { if (typeof scene === 'undefined' || !['play', 'pause'].includes(scene)) return; res(); fore(); quick(); dock(); if (now) tasks(); }
  function tick(dt) { tickT += dt; if (tickT > .12) { tickT = 0; refresh(true); } if (toastT > 0) { toastT -= dt; if (toastT <= 0) el('toast').className = ''; } }
  function toast(s, kind = '', t = 2) { if (!s) return; el('toast').textContent = s; el('toast').className = 'on ' + kind; toastT = t; }
  function news(f, far) {
    if (f.k === 'alert' && far) { toast(f.what === 'build' ? '고을이 공격받고 있어요!' : '우리 편이 공격받고 있어요!', 'bad'); el('edge').style.opacity = 1; setTimeout(() => { el('edge').style.opacity = 0; }, 420); }
    else if (f.k === 'warn') toast('북소리가 들려요. 도깨비가 모이고 있어요!', '', 3); else if (f.k === 'raid') toast(`${f.n}번째 습격이에요!`, 'big', 2.4); else if (f.k === 'lit') toast(`${f.name}에 불이 올랐어요! ${['', '무엇이 오는지 보여요', '몇 마리인지 보이고 화차가 열렸어요', '어느 다리로 오는지 보여요', '습격이 늦어져요'][f.n]}`, 'big', 3.4);
    else if (f.k === 'dousing') toast(`도깨비가 ${f.name}의 불을 끄고 있어요!`, 'bad', 2.6); else if (f.k === 'out') toast(`${f.name}의 불이 꺼졌어요`, 'bad', 2.6); else if (f.k === 'king') toast('도깨비 대왕이 나타났어요!', 'big', 3); else if (f.k === 'full') toast('논이 꽉 차서 남은 일꾼은 다른 곳으로 가요'); else if (f.k === 'win') toast('도깨비굴이 무너졌어요!', 'big', 4); else if (f.k === 'lose') toast('관아가 무너졌어요', 'big', 4);
  }
  function map(force) {
    if (!base) { base = document.createElement('canvas'); base.width = 128; base.height = 96; const x = base.getContext('2d'), k = new THREE.Color(); for (let j = 0; j < 96; j++) for (let i = 0; i < 128; i++) { const a = i / 2 + .25, b = j / 2 + .25, h = View.height(a, b); View.groundColor(a, b, h, k); x.fillStyle = Sim.at(a, b) === Sim.WATER ? '#5b9ad0' : '#' + k.getHexString(); x.fillRect(i, j, 1, 1); } x.fillStyle = '#e8c65a'; for (const [a, b] of Sim.PADDIES) x.fillRect(a * 2 - 4, b * 2 - 3, 8, 6); }
    if (!force && vt - mapT < .15 && vt >= mapT) return; mapT = vt; const c = el('mini'), x = c.getContext('2d'), k = c.width / Sim.W, S = state; x.imageSmoothingEnabled = true; x.drawImage(base, 0, 0, c.width, c.height);
    x.fillStyle = '#23594f'; for (const t of S.trees) x.fillRect((t.x - .5) * k, (t.z - .5) * k, k, k); for (const b of S.builds) { x.fillStyle = b.side ? '#ff4a4a' : '#fff6df'; x.fillRect((b.x - b.w / 2) * k, (b.z - b.w / 2) * k, b.w * k, b.w * k); }
    for (const b of S.beacons) { x.beginPath(); x.arc(b.x * k, b.z * k, 9, 0, 7); x.fillStyle = b.lit ? '#ff9a2a' : '#5d5a70'; x.fill(); x.lineWidth = 3; x.strokeStyle = b.lit ? '#ffe28a' : '#d6d2e4'; x.stroke(); }
    for (const u of S.units) { x.fillStyle = u.side ? '#ff4a4a' : u.k === 'worker' ? '#ffe28a' : '#8dffc0'; const r = u.k === 'giant' || u.k === 'king' ? 7 : 4.5; x.fillRect(u.x * k - r / 2, u.z * k - r / 2, r, r); }
    if (Sim.lit() > 2) { const b = Sim.BRIDGES[S.next.route]; x.setLineDash([9, 7]); x.lineWidth = 4; x.strokeStyle = '#ff4a4a'; x.beginPath(); x.moveTo(Sim.DEN.x * k, Sim.DEN.z * k); x.lineTo(b.x * k, b.z * k); x.lineTo(Sim.HOME.x * k, Sim.HOME.z * k); x.stroke(); x.setLineDash([]); }
    if (S.alert && S.t - S.alert.t < 6) { const f = (S.t * 1.4) % 1; x.beginPath(); x.arc(S.alert.x * k, S.alert.z * k, 8 + f * 34, 0, 7); x.lineWidth = 5; x.strokeStyle = `rgba(255,74,74,${1 - f})`; x.stroke(); }
    const q = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]].map(p => View.ground(...p)); x.beginPath(); q.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p.x * k, p.z * k)); x.closePath(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke();
  }
  const sys = () => put('sys', `<button class="sq${speed > 1 ? ' on' : ''}" data-act="speed" aria-label="빠르기">${speed}배</button><button class="sq" data-act="mute" aria-label="소리">${muted ? I.off : I.on}</button><button class="sq" data-act="pause" aria-label="잠깐 멈춤">${I.pause}</button>`);
  const LV = [['쉬움', '느긋하게'], ['보통', '팽팽하게'], ['어려움', '몰아쳐요']], levels = () => `<div class="lv">${LV.map(([a, b], i) => `<button class="${i === level ? 'on' : ''}" data-act="level:${i}" aria-pressed="${i === level}">${a}<small>${b}</small></button>`).join('')}</div>`;
  const how = () => touch ? `<dl class="how"><dt>톡 누르기</dt><dd>고르기, 고른 뒤에는 명령</dd><dt>끌기 · 두 손가락</dt><dd>둘러보기 · 확대</dd><dt>묶어 선택</dt><dd>누르고 화면을 끌면 여럿을 골라요</dd></dl>` : `<dl class="how"><dt>왼쪽 클릭 · 끌기</dt><dd>고르기 · 여럿 고르기</dd><dt>오른쪽 클릭</dt><dd>이동, 공격, 캐기, 짓기</dd><dt>A · Q W E R</dt><dd>공격 이동 · 명령 단추</dd><dt>화살표 · 휠</dt><dd>둘러보기 · 확대</dd><dt>Ctrl+1~5 · Space</dt><dd>부대 지정 · 습격당한 곳 보기</dd></dl>`;
  const tri = () => `<div class="tri"><span>${img('spear')}창병이 ${img('fox')}빠른 적을</span><span>${img('horse')}기마병이 ${img('sling')}쏘는 적을</span><span>${img('archer')}궁수가 ${img('club')}걷는 적을 이겨요</span></div>`;
  const stats = () => `<div class="stats"><div><b>${mmss(state.t)}</b>버틴 시간</div><div><b>${state.kills}</b>물리친 도깨비</div><div><b>${state.trained}</b>기른 사람</div><div><b>${state.held}/4</b>올린 봉화</div></div>`;
  function finish() { const k = 'beacon-best-' + state.level; best = null; if (state.over !== 'win') return; try { const b = +localStorage.getItem(k) || 0; if (!b || state.t < b) { localStorage.setItem(k, state.t.toFixed(1)); best = '새 기록!'; } else best = `최고 기록 ${mmss(b)}`; } catch { /* no storage */ } }
  function screen() {
    if (typeof scene === 'undefined') return; document.body.classList.toggle('play-off', !['play', 'pause'].includes(scene)); sys(); let h = '';
    if (scene === 'title') h = `<div class="card pan first"><h1>${TITLE}</h1><p>봉화로 도깨비의 습격을 미리 읽고, 맞는 군대를 길러 고을을 지키세요.</p>${levels()}<button class="go" data-act="start">시작하기</button>${how()}${tri()}</div>`;
    else if (scene === 'pause') h = `<div class="card pan"><h2>잠깐 멈춤</h2><button class="go" data-act="resume">계속하기</button><br><button class="sub" data-act="start">처음부터</button><button class="sub" data-act="title">첫 화면</button>${how()}${tri()}</div>`;
    else if (scene === 'results') h = `<div class="card pan"><h2>고을을 지켰어요!</h2><p>${state.gained} · ${LV[state.level][0]}${best ? ` · <b>${best}</b>` : ''}</p>${stats()}<button class="go" data-act="start">다시 하기</button><br><button class="sub" data-act="title">첫 화면</button></div>`;
    else if (scene === 'over') h = `<div class="card pan"><h2>관아가 무너졌어요</h2><p>${state.gained}</p>${stats()}<button class="go" data-act="start">다시 하기</button><br><button class="sub" data-act="title">난이도 바꾸기</button></div>`;
    put('over', h); if (scene === 'play') el('toast').className = '';
  }
  const names = l => put('names', l.map(n => `<div class="name" style="position:absolute;left:${n.x.toFixed(0)}px;top:${n.y.toFixed(0)}px">${KINDS[n.k].name}</div>`).join(''));
  function boot() { pic = View.icons([...Object.keys(KINDS), ...Object.keys(BUILDS)]); }
  return { commands, refresh, tick, toast, news, map, sys, screen, names, boot, finish, fresh() { task = 0; mapT = 0; toastT = 0; el('toast').className = ''; } };
})();
