// PROTOTYPE - NOT FOR PRODUCTION
// Question: 물살을 거스른 만큼 시간이 되돌아가고 뗏목만 시간에서 벗어나는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-29
// The seven stretches of river. Everything on the banks is a function of the hour t and of what has been done (F),
// so winding the hour back undoes it. Only what the raft carries, and the serpent, stand outside time.
'use strict';
const N_ = -1, S_ = 1;
// A place on a bank: river r, at x, on side s (-1 north, 1 south), off px beyond the water's edge (negative is out on the water).
let RIV = [];
const at = (r, x, s, off = 38) => { const l = RIV[r].line; let b = l[0]; for (const q of l) if (Math.abs(q[0] - x) < Math.abs(b[0] - x)) b = q; const i = l.indexOf(b), a = l[Math.max(0, i - 1)], c = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; let nx = -(c[1] - a[1]) / L, ny = (c[0] - a[0]) / L; if (ny * s < 0) { nx = -nx; ny = -ny; } return [b[0] + nx * (b[2] + off), b[1] + ny * (b[2] + off)]; };
const wet = (r, x, s) => at(r, x, s, -46);
const walk = (t, p) => { if (t <= p[0][0]) return { x: p[0][1], y: p[0][2], go: 0 }; for (let i = 1; i < p.length; i++) if (t < p[i][0]) { const a = p[i - 1], b = p[i], k = (t - a[0]) / (b[0] - a[0]), d = Math.hypot(b[1] - a[1], b[2] - a[2]); return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), go: d > 4 ? 1 : 0, dx: b[1] - a[1], dy: b[2] - a[2], n: d * k }; } const e = p[p.length - 1]; return { x: e[1], y: e[2], go: 0 }; };
const who = (k, pos, o = {}) => ({ k, x: pos[0], y: pos[1], ...o });
const clockName = t => { const h = ((t % 24) + 24) % 24, n = Math.floor(h); return (n < 5 ? '새벽 ' : n < 12 ? '아침 ' : n < 18 ? '낮 ' : n < 21 ? '저녁 ' : '밤 ') + ((n + 11) % 12 + 1) + '시' + (h - n >= .5 ? ' 반' : ''); };
const across = (r, x, n = 3, R = 60) => { const a = at(r, x, N_, 0), b = at(r, x, S_, 0); return Array.from({ length: n }, (_, i) => { const k = (i + .5) / n; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), R]; }); };
const day = t => ({ night: Math.max(smooth(19, 21, t), 1 - smooth(4.5, 6.5, t)), dusk: Math.max(smooth(16.5, 18.5, t) * (1 - smooth(19.5, 21, t)), smooth(5, 6, t) * (1 - smooth(6.5, 8.5, t)) * .7) });

const CHAPTERS = [
{ // ---------------------------------------------------------------- the ferry landing: rowing, winding back, planting the pole
  name: '달래 나루', sub: '들어가는 이야기', span: [0, 24], pace: 1.75, t0: 23.4, start: [2280, 560],
  map: { w: 2700, h: 1150, rivers: [{ p: [[-40, 620, 150], [700, 560, 150], [1400, 640, 145], [2000, 560, 150], [2740, 600, 150]], f: 92 }], whirls: [{ x: 1960, y: 560, r: 120, f: 95 }] },
  label: t => t < 16 ? '열나흘 ' + clockName(t + 8) : '열엿새 ' + clockName(t - 16), torn: 16, sky: t => day(t < 16 ? t + 8 : t - 16 + 2),
  init() { this.b = { x: 1450, tc: 16, dur: 5, wood: 1 }; this.bridges = [this.b]; this.house = at(0, 2280, N_, 60); this.sot = at(0, 480, S_, 40); },
  props() { return [['choga', ...this.house], ['jang', ...at(0, 2060, N_, 50)], ['sot', ...this.sot], ['sot', this.sot[0] + 60, this.sot[1] + 14], ['dock', ...at(0, 2280, N_, 6)], ['choga', ...at(0, 2480, S_, 110)]]; },
  spots() { return [{ id: 'sot', p: wet(0, 480, S_), lab: () => '솟대에 묶인 밧줄 풀기', act: () => G.scene('c0sot', () => { G.flag('rope'); G.serpent('pass', [2100, 600]); }) }]; },
  steps: [
    { say: '방향키로 노를 저어 왼쪽, 강 위로 가요', touch: '조이스틱을 밀어 왼쪽, 강 위로 가요', done: () => S.x < 1950, hint: ['강물은 오른쪽으로 흘러요. 왼쪽으로 저으면 거슬러 올라가요.'] },
    { say: '무너진 다리를 되감아 일으켜 세워요', done: t => t < 16 && S.x < 1850, hint: ['물살을 거스르면 시간이 되감겨요. 강 가운데일수록 빨리 감겨요.', '다리 앞이 막혀 있으면 오른쪽 가장자리로 내려갔다가 가운데로 다시 올라와요.', '소용돌이를 물살 반대쪽으로 돌아도 시간이 되감겨요.'] },
    { say: '되살아난 다리 밑을 지나가요', done: () => S.x < 1330, hint: ['다리가 온전하면 밑으로 지나갈 수 있어요. 왼쪽으로 계속 저어요.'] },
    { say: '솟대가 선 물가에 닿아요. Space로 삿대를 박으면 멈춰요', touch: '솟대가 선 물가에 닿아요. 삿대 버튼으로 멈춰요', done: (t, F) => F.rope, hint: ['왼쪽 끝 남쪽 물가에 솟대 두 개가 서 있어요.', '솟대 앞에서 E를 눌러요. 휴대폰은 손 모양 버튼이에요.'] },
  ],
  marks: [{ t: 16, n: '사라진 보름날', x: 1450, y: 600, R: 1200 }], done: (t, F) => F.rope && !S.serp,
},
{ // ---------------------------------------------------------------- one day: a passenger steps out of time
  name: '물돌이 굽이', sub: '첫째 장', span: [5, 21], pace: .66, t0: 17.4, start: [3560, 990],
  map: { w: 5200, h: 1850, rivers: [
    { p: [[-40, 650, 160], [700, 600, 150], [1400, 700, 150], [2000, 800, 150], [2700, 780, 150], [3400, 900, 150], [4100, 780, 150], [4700, 860, 160], [5240, 900, 160]], f: 95 },
    { p: [[1450, 740, 88], [1600, 1120, 88], [1900, 1450, 105], [2500, 1480, 105], [2950, 1230, 88], [3060, 850, 88]], f: 58 }, { p: [[2650, 780, 80], [2650, 430, 85]], f: 0 }],
    pools: [{ x: 2200, y: 1480, rx: 290, ry: 200 }, { x: 2650, y: 400, rx: 150, ry: 95 }], whirls: [{ x: 2200, y: 1490, r: 165, f: 130 }], shoals: [{ x: 1580, y: 1060, rx: 150, ry: 65, h: -.03 }, { x: 3010, y: 1090, rx: 150, ry: 65, h: -.03 }] },
  label: clockName, level: t => .42 * smooth(18, 19, t), sky: day, rain: t => smooth(17.6, 18.6, t),
  init() { this.b = { x: 3380, tc: 15, dur: 1 }; this.bridges = [this.b]; this.inn = at(0, 4300, S_, 40); this.sad = at(0, 3560, S_, 40); this.house = at(0, 820, N_, 40);
    const n = x => at(0, x, N_, 60), s = at(0, 3380, S_, 30), e = at(0, 3380, N_, 30); this.road = t => [[t, ...this.sad], [t + .15, ...s], [t + 1, ...e], [t + 1.4, ...n(3000)], [t + 1.8, ...at(0, 2820, N_, 330)], [t + 2.4, ...at(0, 2480, N_, 330)], [t + 2.8, ...n(2200)], [t + 3.4, ...n(1500)], [t + 4, ...this.house]]; },
  props() { return [['choga', ...at(0, 4380, S_, 120)], ['lamp1', ...at(0, 4210, S_, 40)], ['dock', ...at(0, 4300, S_, 4)], ['jang', ...at(0, 3660, S_, 50)], ['wheel0', ...at(0, 700, N_, 50)], ['giwa', ...at(0, 900, N_, 150)], ['dock', ...at(0, 790, S_, 4)], ['pav', ...at(1, 2500, S_, 90)]]; },
  people(t, F) { const o = []; if (F.dcPick == null || t < F.dcPick) { if (t >= 9) { const p = walk(t, [[15, ...this.inn], [16.2, ...this.sad]]); o.push({ k: 'dc', ...p }); } }
    if (F.dcDrop != null && t >= F.dcDrop) o.push({ k: 'dc', ...walk(t, this.road(F.dcDrop)) }); return o; },
  things(t, F) { const o = [], k = at(1, 2330, S_, 26); if (!F.key && t < 10) o.push({ item: 'key', x: k[0], y: k[1] }); if (!F.key && t >= 10) o.push({ spr: 'sot', x: k[0] + 120, y: k[1] + 40, item2: 'key' }); if (!F.k1 && t < 6.6) o.push({ item: 'knot', x: 2650, y: 330 }); return o; },
  gates: [{ r: 0, x: 600, open: (t, F) => F.gate ? 1 : 0 }],
  movers(t) { if (t < 7.5 || t > 14.5) return []; return [0, 1, 2, 3].map(i => { const x = 950 + (t - 7.5 - i * .9) * 420; if (x < 950 || x > 3250) return null; const p = at(0, x, i % 2 ? N_ : S_, -95 - i * 22); return { spr: 'log', x, y: p[1], r: 40, a: .25 * Math.sin(i * 2 + x / 170) + 1.2 }; }).filter(Boolean); },
  spots() { return [
    { id: 'sad', p: wet(0, 3560, S_), lab: (t, F) => !has('dc') && F.dcPick == null && t > 16.1 ? '두칠 태우기' : has('dc') && t < 14 && t >= 5 ? '두칠 내려 주기' : null,
      no: (t, F) => has('dc') ? (t < 15 ? ['dc', '건너는 데 한 시간은 걸리는구먼. 다리가 곧 무너질 때라 싫구먼.'] : ['dc', '다리가 무너진 뒤잖은가. 온전하던 때로 데려다줘야 셈이 맞구먼.']) : F.dcPick == null ? ['na', '여기서 두칠 아저씨를 만났는데. 해 질 무렵에야 오시는구나.'] : null,
      act: (t, F) => has('dc') ? (drop('dc'), F.dcDrop = t, G.scene('c1drop')) : (take('dc'), F.dcPick = t, G.scene('c1pick')) },
    { id: 'key', p: wet(1, 2330, S_), lab: (t, F) => !F.key && t < 10 ? '물문 열쇠 줍기' : null, no: (t, F) => !F.key ? ['na', '까치가 열쇠를 물어다 둥지에 걸었어. 열 시 전이면 물가에 있을 텐데.'] : null, act: (t, F) => { F.key = 1; take('key'); G.scene('c1key'); } },
    { id: 'k1', p: [2650, 410], lab: (t, F) => !F.k1 && t < 6.6 ? '옛 매듭 줍기' : null, act: () => G.knot(1) },
    { id: 'gate', p: wet(0, 790, S_), lab: (t, F) => has('key') && F.dcDrop != null && t >= F.dcDrop + 4 ? '열쇠를 꽂고 함께 문 열기' : null,
      no: (t, F) => F.gate ? null : !has('key') ? ['na', '커다란 자물쇠야. 열쇠가 있어야겠어.'] : F.dcDrop == null ? ['na', '건너편 물레도 함께 돌려야 해. 북쪽에 누가 있어야 하는데.'] : ['na', '두칠 아저씨가 아직 물레에 안 오셨어. 시간이 좀 더 흘러야 해.'], act: (t, F) => { drop('key'); F.gate = 1; G.shake(8); G.scene('c1gate'); } }]; },
  steps: [
    { say: '무너진 다리 앞의 두칠을 태워요', done: (t, F) => F.dcPick != null, hint: ['두칠 바로 앞 물가에서 E를 눌러요. 휴대폰은 손 모양 버튼이에요.'] },
    { say: '다리가 온전하던 때, 같은 물가에 두칠을 내려 줘요', done: (t, F) => F.dcDrop != null, hint: ['뗏목에 탄 사람은 시간이 되감겨도 그대로 있어요.', '다리는 낮 세 시에 무너져요. 건너는 데 한 시간이 걸리니 두 시 전이어야 해요.', '남쪽 가장자리로 조금 내려갔다가 가운데로 거슬러 와요. 가운데는 시간이 네 배쯤 빨리 감겨요.'] },
    { say: '남쪽 개울 안쪽 못에서 물문 열쇠를 찾아요', done: (t, F) => F.key, hint: ['다리를 지나면 남쪽으로 갈라지는 개울이 있어요. 얕은 모래톱이 길을 막아요.', '저녁 일곱 시가 지나면 비로 물이 불어 모래톱을 넘을 수 있어요.', '못에 들어간 뒤 소용돌이를 거슬러 돌아 아침 열 시 전으로 되감아요. 나올 때는 다시 저녁으로 감아요.'] },
    { say: '강 위쪽 물문에서 두칠과 함께 문을 열어요', done: (t, F) => F.gate, hint: ['물문은 왼쪽 끝에 있어요. 남쪽 나루에 대요.', '두칠이 물레에 닿으려면 내려 준 때부터 네 시간이 지나야 해요.', '시각이 이르면 가장자리로 올라오거나, 내려갔다 다시 와서 시간을 보태요.'] },
    { say: '열린 물문을 지나 강을 거슬러 올라요', done: () => S.x < 330, hint: ['왼쪽 끝으로 나가요.'] }],
  marks: [{ t: 15, n: '다리 무너짐', x: 3380, y: 900 }, { t: 10, n: '까치', x: 2330, y: 1500, R: 700 }, { t: 18.6, n: '큰비', any: 1 }], done: () => S.x < 330 && S.F.gate,
},
{ // ---------------------------------------------------------------- one year: what is planted early grows
  name: '버들여울', sub: '둘째 장', span: [0, 12], pace: .5, t0: 8.3, start: [4880, 900],
  map: { w: 5600, h: 1750, rivers: [
    { p: [[-40, 850, 155], [800, 800, 150], [1500, 680, 150], [2300, 760, 150], [3000, 950, 150], [3800, 1000, 150], [4600, 830, 155], [5640, 820, 160]], f: 92 }, { p: [[4150, 930, 85], [4200, 1230, 85]], f: 0 }],
    pools: [{ x: 2650, y: 330, rx: 380, ry: 190, deep: .7 }, { x: 4200, y: 1330, rx: 250, ry: 150 }], isles: [{ x: 2650, y: 320, rx: 110, ry: 70 }], whirls: [{ x: 2050, y: 730, r: 130, f: 110 }, { x: 3950, y: 985, r: 125, f: 110 }], shoals: [{ x: 4180, y: 1140, rx: 150, ry: 60, h: -.03 }] },
  label: t => ['3월, 이른 봄', '4월, 봄', '5월, 늦봄', '6월, 초여름', '7월, 장마', '8월, 한여름', '9월, 첫가을', '10월, 단풍', '11월, 낙엽', '12월, 첫눈', '1월, 한겨울', '2월, 얼음'][clamp(Math.floor(t), 0, 11)],
  level: t => .42 * smooth(3.6, 4.2, t) * (1 - smooth(5, 5.6, t)), sky: () => ({ night: 0, dusk: 0 }), rain: t => smooth(3.4, 4, t) * (1 - smooth(5, 5.6, t)), snow: t => Math.max(smooth(9, 10, t), 1 - smooth(.3, 1.2, t)), autumn: t => smooth(6, 7.5, t) * (1 - smooth(9, 10, t)), bloom: t => smooth(.8, 1.4, t) * (1 - smooth(2.2, 3, t)),
  init() { this.nur = at(0, 4880, N_, 40); this.bank = at(0, 3480, N_, 40); this.J = at(0, 2650, N_, 36); this.isle = [2650, 330]; this.W = at(0, 1480, N_, 40); },
  hold: F => F.plant != null, slid: (t, F) => F.plant == null ? clamp((t - 4.2) / .6) : 0,
  props() { return [['giwa', ...at(0, 5010, N_, 90)], ['dock', ...at(0, 4880, N_, 4)], ['pav', 2650, 300], ['dock', ...at(0, 2650, N_, 4)], ['wheel0', ...at(0, 1380, N_, 44)], ['choga', ...at(0, 1600, N_, 100)], ['dock', ...at(0, 1480, N_, 4)], ['jang', ...at(0, 3700, N_, 60)], ['choga', ...at(0, 5200, S_, 110)]]; },
  people(t, F) { const o = []; if (!has('ye') && !F.yeAt) o.push({ k: 'ye', ...at2(this.nur) }); if (F.yeAt === 'J') { const d = F.yeT; if (F.crank == null) { if (t >= d) o.push({ k: 'ye', ...walk(t, [[d, ...this.J], [d + .45, 2560, 480], [d + .7, ...this.isle], [d + .85, ...this.isle], [d + 1.3, ...this.J]]) }); else o.push(); } } if (F.yeAt === 'W') o.push({ k: 'ye', ...at2(this.W) }); return o; },
  things(t, F) { const o = [], [bx, by] = this.bank, s = this.slid(t, F); if (F.plant != null && t >= F.plant) { const g = clamp((t - F.plant) / 6); for (const [i, dx] of [-150, -50, 50, 150].entries()) o.push({ spr: 'willow', x: bx + dx, y: by + (i % 2) * 26, s: .16 + .72 * smooth(0, 1, g) }); }
    if (s > 0) for (let i = 0; i < 11; i++) { const a = across(0, 3440, 11, 20)[i], k = clamp(s * 1.6 - i * .05); o.push({ spr: i % 3 ? 'rock' + i % 3 : 'crag', x: lerp(bx - 60 + i * 12, a[0] + (hash(i) - .5) * 130, k), y: lerp(by - 60, a[1] + 14, k), s: .8 }); }
    if (!F.k2 && t > 3.6 && t < 5.4) o.push({ item: 'knot', x: 4200, y: 1370 }); return o; },
  solids(t, F) { const o = this.slid(t, F) > .5 ? across(0, 3440, 3, 66) : []; return o; },
  ice: t => Math.max(smooth(9.7, 10.2, t), 1 - smooth(.2, .7, t)), icePools: [[2650, 330, 380, 190]],
  gates: [{ r: 0, x: 900, open: (t, F) => F.wheel != null ? clamp((t - F.wheel) * 3) : 0 }],
  movers(t) { const c = t < 1.6 ? t : t > 10 ? t - 9 : -1; if (c < 0) return []; return Array.from({ length: 5 }, (_, i) => { const x = 1100 + ((c * 420 + i * 880) % 4300), p = at(0, x, i % 2 ? N_ : S_, -70 - (i * 37) % 80); return { spr: 'ice' + i % 2, x, y: p[1], r: i % 2 ? 26 : 38 }; }); },
  spots() { return [
    { id: 'nur', p: wet(0, 4880, N_), lab: (t, F) => F.plant == null && !has('willow') && t > 7.8 && t < 10.2 ? '버들가지 받기' : F.plant != null && !F.yeAt && !has('ye') && t > 5 ? '여울 태우기' : null,
      no: (t, F) => F.plant == null && !has('willow') ? ['ye', '가지는 잎이 진 뒤에 자릅니다. 11월쯤 다시 오십시오.'] : F.plant != null && !F.yeAt && !has('ye') ? ['ye', '장마가 지나 둑이 버티는 것을 봐야 자리를 비울 수 있습니다.'] : null,
      act: (t, F) => F.plant == null ? (take('willow'), G.scene('c2willow')) : (take('ye'), G.scene('c2board')) },
    { id: 'bank', p: wet(0, 3480, N_), lab: (t, F) => has('willow') && t <= 1.6 ? '둑에 버들 심기' : null, no: t => has('willow') ? t < 4.2 ? ['na', '지금 심으면 장마 전에 뿌리가 못 내려. 더 이른 봄이어야 해.'] : ['na', '벌써 무너졌어. 이른 봄으로 되감아야 해.'] : null, act: (t, F) => { drop('willow'); F.plant = t; G.scene('c2plant'); } },
    { id: 'J', p: wet(0, 2650, N_), lab: (t, F) => has('ye') && F.crank == null && t > 10.2 && t < 10.75 ? '여울을 얼음 위로 보내기' : F.yeAt === 'J' && F.crank == null && t >= F.yeT + 1.25 ? '손잡이 받고 여울 태우기' : null,
      no: (t, F) => has('ye') && F.crank == null ? t < 10.2 && t > .5 ? ['ye', '섬까지는 물입니다. 못이 얼면 걸어갈 수 있습니다.'] : ['ye', '다녀오는 데 한 달 넘게 걸립니다. 1월 초여야 얼음이 버팁니다.'] : F.yeAt === 'J' && F.crank == null ? t < F.yeT ? ['na', '여울 님을 내려 드리기 전이야. 다시 겨울로 가야 해.'] : ['na', '아직 얼음 위에 계셔. 조금 더 기다리자.'] : null,
      act: (t, F) => has('ye') ? (drop('ye'), F.yeAt = 'J', F.yeT = t, G.scene('c2ice')) : (F.crank = 1, F.yeAt = 0, take('ye'), take('crank'), G.scene('c2crank')) },
    { id: 'W', p: wet(0, 1480, N_), lab: (t, F) => has('crank') && t > 3.7 && t < 5.2 ? '손잡이를 끼워 물레 돌리기' : null, no: (t, F) => has('crank') ? ['ye', '물이 불어야 물레가 돕니다. 장마철이어야 합니다.'] : F.wheel == null ? ['na', '물레에 네모난 구멍이 있어. 손잡이가 빠졌네.'] : null, act: (t, F) => { drop('crank'); drop('ye'); F.yeAt = 'W'; F.wheel = t; G.shake(6); G.scene('c2wheel'); } },
    { id: 'k2', p: [4200, 1320], lab: (t, F) => !F.k2 && t > 3.6 && t < 5.4 ? '연꽃 사이 옛 매듭 줍기' : null, act: () => G.knot(2) }]; },
  steps: [
    { say: '여울에게 버들가지를 받아요', done: (t, F) => has('willow') || F.plant != null, hint: ['오른쪽 북쪽 물가의 여울 앞에서 E를 눌러요.', '가지는 11월쯤 잘라 줘요.'] },
    { say: '무너질 둑에 이른 봄, 버들을 심어요', done: (t, F) => F.plant != null, hint: ['둑은 7월 장마에 무너져요. 그 전에 뿌리가 자라야 해요.', '강 가운데를 거슬러 4월 초까지 되감고, 흙이 무너진 북쪽 물가에 대요.', '여울의 나루에서 왼쪽으로 가면 나와요. 시간이 모자라면 바로 앞 소용돌이를 거슬러 돌아요.'] },
    { say: '장마가 지난 뒤 여울을 태워요', done: (t, F) => has('ye') || F.yeAt, hint: ['8월이 지나야 여울이 마음을 놓아요.', '물살을 타고 오른쪽 나루로 돌아가요.'] },
    { say: '한겨울 언 못 앞에서 여울을 섬으로 보내요', done: (t, F) => F.yeAt || F.crank, hint: ['가운데쯤 북쪽에 큰 못과 섬이 있어요. 그 앞 나루에 대요.', '1월 초에 내려 줘야 얼음이 녹기 전에 돌아와요.', '옆의 소용돌이를 물살대로 돌면 시간이 빨리 가요.'] },
    { say: '여울이 돌아올 때까지 시간을 보내고 다시 태워요', done: (t, F) => F.crank, hint: ['한 달 반쯤 지나면 돌아와요.', '나루 옆 소용돌이를 물살대로 한 바퀴 돌고 와요.'] },
    { say: '장마철에 물레를 돌려요', done: (t, F) => F.wheel != null, hint: ['물레는 더 왼쪽 북쪽 물가에 있어요.', '물이 불어난 7월이어야 돌아가요. 되도록 이를 때 돌리는 편이 나아요.'] },
    { say: '물레를 돌린 뒤의 때에 왼쪽 물문을 지나요', done: () => S.x < 640, hint: ['가운데로 거슬러 가면 물레를 돌리기 전으로 돌아가 문이 다시 닫혀요.', '물살을 타고 내려가 시간을 번 다음, 가장자리로 천천히 올라와요.'] }],
  marks: [{ t: 4.2, n: '장마', any: 1 }, { t: 10.2, n: '얼음', any: 1 }, { t: 7.8, n: '낙엽', any: 1 }], done: (t, F) => S.x < 640 && F.wheel != null,
},
{ // ---------------------------------------------------------------- one day round a whirlpool, three timetables, and the serpent
  name: '소용돌이 장터', sub: '셋째 장', span: [5, 23], pace: .72, t0: 13, start: [3420, 1180],
  map: { w: 4200, h: 2100, rivers: [{ p: [[-40, 1000, 150], [700, 1040, 150], [1400, 1080, 160]], f: 92 }, { p: [[2800, 1120, 160], [3500, 1180, 150], [4240, 1200, 150]], f: 92 }, { p: [[2100, 330, 110], [2100, 640, 110]], f: 0 }, { p: [[1250, 1760, 100], [1600, 1440, 100]], f: 0 }],
    pools: [{ x: 2100, y: 1100, rx: 880, ry: 600 }, { x: 2100, y: 300, rx: 350, ry: 160 }, { x: 1230, y: 1780, rx: 290, ry: 180 }], whirls: [{ x: 2100, y: 1100, r: 450, f: 165 }, { x: 1230, y: 1780, r: 140, f: 115, s: -1 }], isles: [{ x: 1630, y: 890, rx: 66, ry: 42 }, { x: 2570, y: 890, rx: 66, ry: 42 }, { x: 1990, y: 1530, rx: 66, ry: 40 }] },
  label: clockName, sky: day, fog: t => smooth(9.6, 10.4, t) * (1 - smooth(12.4, 13.4, t)),
  towers: [{ x: 1630, y: 890, t: 9, d: 1 }, { x: 2570, y: 890, t: 14, d: -1 }, { x: 1990, y: 1530, t: 19, d: 1 }],
  init() { this.E = at(1, 3060, N_, 40); this.M = at(0, 900, N_, 40); this.D = at(0, 480, S_, 40); this.P = at(1, 3700, S_, 40); this.B = [2480, 505]; this.boatp = [[8, 2100, 330], [9, 2110, 620], [10.5, 2420, 720], [11.5, 2860, 1010], [12, 3040, 1045]]; },
  props() { return [['choga', ...at(0, 760, N_, 100)], ['giwa', ...at(0, 1100, N_, 130)], ['lamp0', ...at(0, 830, N_, 34)], ['dock', ...at(0, 900, N_, 4)], ['dock', ...at(0, 480, S_, 4)], ['dock', ...at(1, 3060, N_, 4)], ['choga', ...at(1, 3220, N_, 110)], ['dock', ...at(1, 3700, S_, 4)], ['choga', ...at(1, 3840, S_, 110)], ['beacon', ...this.B], ['pav', 2100, 120], ['jang', ...at(0, 330, S_, 60)]]; },
  people(t, F) { const o = []; if (t >= 12 && F.lit != null) o.push(who('tt', this.E)); if (t >= 18) o.push({ k: 'ok', ...at2(this.M) }); if (t >= 16) o.push({ k: 'mo', ...walk(t, [[16.6, 4180, this.P[1] + 30], [18, ...this.P]]) }); if (t < 7 || F.stay != null) o.push(who('dc', this.D)); return o; },
  things(t, F) { const o = [], lit = F.lit != null && t >= F.lit; if (t >= 7.4 && t < 24) { const sunk = !lit && t > 11.5, p = walk(sunk ? 11.5 : t, this.boatp), k = sunk ? clamp((t - 11.5) / .8) : 0; if (k < 1) o.push({ spr: 'bo20', x: p.x, y: p.y, s: 1, rot: k * .7, a: 1 - k * .75, sub: k * 40, water: 1 }); }
    const l = [this.D[0] + 40, this.D[1] - 120]; if (F.stay != null) o.push({ spr: 'boat0', x: l[0], y: l[1], water: 1 }); else if (t < 10) { const q = walk(t, [[7, ...l], [9.6, -160, 960]]); o.push({ spr: 'boat4', x: q.x, y: q.y, water: 1 }); if (t >= 7) o.push({ who: 'dc', x: q.x + 10, y: q.y - 4 }); }
    if (lit) o.push({ fire: 1, x: this.B[0], y: this.B[1] - 72 }); if (t >= 19) for (const x of [600, 830, 1010, 1210]) { const p = at(0, x, N_, 34); o.push({ spr: 'lamp1', x: p[0], y: p[1] }); }
    if (!F.s3 && Math.abs(t - 15.5) < 1) o.push({ spr: 'spool', x: 2100, y: 1106, water: 1 }); if (!F.k3 && t > 21) o.push({ item: 'knot', x: 1230, y: 1790 }); return o; },
  solids(t, F) { const o = []; if (Math.abs(t - 15.5) >= 1) o.push([2100, 1100, 92]); if (S.boss) o.push([1270, 1070, 150], [2930, 1120, 150]); return o; }, spout: t => 1 - (smooth(14.3, 14.6, t) - smooth(16.4, 16.7, t)),
  spots() { return [
    { id: 'M', p: wet(0, 900, N_), lab: (t, F) => F.lit == null && !has('ember') && t >= 19 ? '등지기에게 불씨 얻기' : null, no: (t, F) => F.lit == null && !has('ember') ? ['na', '장터 등불은 해가 져야 켜져. 저녁 일곱 시쯤이면 불씨가 있겠지.'] : null, act: () => { take('ember'); G.scene('c3ember'); } },
    { id: 'B', p: [2480, 640], lab: (t, F) => has('ember') && F.lit == null && t <= 10 ? '봉수대에 불 붙이기' : null, no: (t, F) => F.lit == null ? has('ember') ? ['na', '안개가 끼기 전, 아침 열 시 전에 밝혀야 배가 길을 찾아.'] : ['na', '불 꺼진 봉수대야. 불씨가 있으면 밝힐 수 있어.'] : null, act: (t, F) => { drop('ember'); F.lit = t; G.scene('c3lit'); } },
    { id: 'E', p: wet(1, 3060, N_), lab: (t, F) => F.lit != null && !F.s1 && t >= 12 ? '떡장수에게 밧줄 가닥 받기' : null, no: (t, F) => F.s1 ? null : F.lit == null ? ['na', '떡장수 배가 안개 속에서 바위에 부딪혀 여기까지 못 왔대.'] : ['na', '떡배는 정오에나 닿아. 조금 기다리자.'], act: (t, F) => { F.s1 = 1; G.scene('c3s1'); } },
    { id: 'P', p: wet(1, 3700, S_), lab: (t, F) => !F.s2 && !has('letter') && t >= 18 ? '두칠 앞으로 온 편지 받기' : null, no: (t, F) => !F.s2 && !has('letter') ? ['na', '편지는 저녁 여섯 시에 온다고 적혀 있어.'] : null, act: () => { take('letter'); G.scene('c3letter'); } },
    { id: 'D', p: wet(0, 480, S_), lab: (t, F) => has('letter') && t < 7 ? '두칠에게 편지 건네기' : null, no: (t, F) => F.s2 ? null : has('letter') ? ['na', '벌써 떠나셨어. 아침 일곱 시 전이어야 해.'] : t < 7 ? ['dc', '집에서 소식이 없으니 먼바다로 나가려네. 허리띠로 쓰는 이 밧줄? 못 주는구먼.'] : ['na', '빈 나루야. 두칠 아저씨 배는 아침 일곱 시에 떠났대.'], act: (t, F) => { drop('letter'); F.stay = t; F.s2 = 1; G.scene('c3s2'); } },
    { id: 'C', p: [2100, 1100], r: 100, lab: (t, F) => !F.s3 && Math.abs(t - 15.5) < 1 ? '소용돌이 한가운데의 밧줄 줍기' : null, act: (t, F) => { F.s3 = 1; G.scene('c3s3'); } },
    { id: 'k3', p: [1230, 1780], r: 130, lab: (t, F) => !F.k3 && t > 21 ? '달그림자 속 옛 매듭 줍기' : null, act: () => G.knot(3) }]; },
  steps: [
    { say: '할멈의 밧줄 세 가닥을 모아요', count: F => (F.s1 || 0) + (F.s2 || 0) + (F.s3 || 0) + ' / 3', done: (t, F) => F.s1 && F.s2 && F.s3,
      hint: F => !F.s3 ? ['한 가닥은 큰 소용돌이 한가운데 걸려 있어요. 물기둥이 잦아드는 때가 하루에 한 번 있어요.', '낮 두 시 반에서 네 시 반 사이예요. 그때 가운데로 곧장 들어가요. 옆으로 가로지르면 시간이 거의 안 가요.'] : !F.s2 ? ['두칠은 아침 일곱 시에 떠나요. 붙잡을 소식이 필요해요.', '오른쪽 남쪽 물가에 저녁 여섯 시, 편지가 와요. 그 편지를 싣고 아침으로 되감아요.', '두칠의 나루는 왼쪽 끝 남쪽이에요.'] : ['떡배는 안개 속에서 가라앉아요. 봉수대가 켜져 있으면 길을 찾아요.', '저녁 일곱 시가 지나면 왼쪽 장터에서 불씨를 얻어요. 불씨를 싣고 아침 열 시 전으로 되감아 봉수대로 가요.', '불을 밝힌 뒤 정오가 지나면 떡배가 오른쪽 북쪽 나루에 닿아요.'] },
    { say: '돌탑이 쓰러지는 때에 늦물을 그 밑으로 끌어들여요', count: F => (F.hits || 0) + ' / 4', done: (t, F) => F.hits >= 4, hint: ['늦물은 시간 밖에 살아서 되감기지 않아요. 하지만 돌탑은 시간을 따라요.', '돌탑은 아침 아홉 시, 낮 두 시, 저녁 일곱 시에 쓰러져요. 소용돌이를 물살대로 돌면 금방 그때가 돼요.', '밤이 끝나면 하루가 새벽으로 다시 돌고, 쓰러진 탑도 다시 서요. 늦물을 금빛 점선 안으로 이끌어요.'] }],
  marks: [{ t: 7, n: '두칠 떠남', x: 480, y: 1100 }, { t: 11.5, n: '떡배', x: 2860, y: 1010 }, { t: 15.5, n: '잔잔한 때', x: 2100, y: 1100, R: 700 }, { t: 18, n: '편지', x: 3700, y: 1300 }, { t: 19, n: '등불', x: 900, y: 900 }], done: (t, F) => F.hits >= 4,
},
{ // ---------------------------------------------------------------- sixty years: the water stands higher now
  name: '잠긴 마을', sub: '넷째 장', season: ['#a9c98f', '#a9c98f', '#a9c98f', '#a9c98f', '#a9c98f', '#a9c98f', '#6fa3a8', '#5b8aa6', '#5b8aa6', '#5b8aa6', '#7f9aa0', '#9aa3a0'], span: [0, 60], pace: 2.4, t0: 60, start: [4500, 1060],
  map: { w: 5000, h: 1900, land: 2.2, basins: [{ x: 2300, y: 900, rx: 1750, ry: 760, h: .55, fx: 34, fy: 4 }], rivers: [{ p: [[-40, 1000, 130], [900, 960, 105], [1800, 1090, 105], [2700, 1010, 105], [3600, 1090, 110], [5040, 1050, 155]], f: 88 }, { p: [[3560, 1090, 85], [3740, 1380, 80], [3900, 1640, 85]], f: 42 }],
    pools: [{ x: 2900, y: 500, rx: 180, ry: 120, deep: .95 }, { x: 3930, y: 1650, rx: 150, ry: 95 }], rings: [{ x: 2900, y: 500, rx: 235, ry: 165, h: .88, t: .17 }], whirls: [{ x: 2900, y: 505, r: 108, f: 95 }, { x: 4250, y: 1070, r: 125, f: 110 }, { x: 1400, y: 440, r: 125, f: 115 }], wall: { x: 2900, y: 500, rx: 235, ry: 165 } },
  label: t => t > 59.4 ? '지금' : Math.max(1, Math.round(60 - t)) + '년 전', level: t => 1.25 * smooth(30, 33, t), sky: t => ({ night: .0, dusk: smooth(40, 60, t) * .55 }), fog: t => .35 * smooth(50, 60, t), rain: t => smooth(29, 30, t) * (1 - smooth(33, 34.5, t)),
  init() { this.H = [1090, 262]; this.bell = at(0, 1900, N_, 60); this.dy = [2900, 412]; this.roof = [2480, 1330]; },
  props() { return [['giwa', 3020, 330], ['pav', ...this.bell], ['choga', ...at(0, 2150, N_, 110)], ['choga', ...at(0, 1500, N_, 130)], ['choga', ...at(0, 2350, S_, 170)], ['choga', this.roof[0], this.roof[1]], ['choga', ...at(0, 1650, S_, 140)], ['giwa', ...at(0, 2700, S_, 160)], ['jang', ...at(0, 3200, N_, 60)], ['jang', ...at(0, 3260, N_, 60)], ['dock', ...at(0, 1900, N_, 4)], ['choga', 860, 170], ['pine', 1240, 180], ['tree', ...at(1, 3900, S_, 60)]]; },
  people(t, F) { const o = []; if (t >= 5 && t < 13) o.push({ k: 'dy', x: 2900 + Math.sin(t * 2) * 30, y: this.dy[1], go: 0 }); if (!F.moPick && t >= 30.6 && t < 37) o.push({ k: 'mo', x: this.roof[0], y: this.roof[1] - 62, joy: 0, wave: 1 }); if (F.moSafe != null && t >= F.moSafe && t < 58) o.push({ k: 'mo', x: this.H[0] + 90, y: this.H[1] + 6 }); if (t > 36 && t < 58) o.push({ k: 'da', x: this.H[0] - 70, y: this.H[1] + 8 }); return o; },
  things(t, F) { const o = []; if (F.bellPick == null || t < F.bellPick) o.push({ spr: 'bell0', x: this.bell[0], y: this.bell[1] + 4, ground: 1 }); if (F.bell != null && t >= F.bell) o.push({ spr: 'bell', x: this.H[0], y: this.H[1] }); if (!F.k4 && t < 4) o.push({ item: 'knot', x: 3930, y: 1660 }); return o; },
  solids: (t, F) => F.rung ? [] : [[330, 860, 90], [330, 985, 90], [330, 1110, 90], [330, 700, 110], [330, 1270, 110]], rift: { x: 330, open: F => F.rung ? 1 : 0 },
  spots() { return [
    { id: 'dy', p: [2900, 470], r: 170, lab: (t, F) => !F.met && t >= 5 && t < 13 ? '정원의 아가씨에게 말 걸기' : null, no: (t, F) => !F.met && t < 31 ? ['na', '아무도 없네. 할멈이 스무 살이던 때라면, 쉰 해 전쯤인데.'] : null, act: (t, F) => { F.met = 1; take('key'); G.scene('c4met'); } },
    { id: 'bell', p: wet(0, 1900, N_), lab: (t, F) => has('key') && t < 30 ? '종각을 열고 큰 종 싣기' : null, no: (t, F) => F.bellPick != null ? null : t >= 30 ? ['na', '종각이 물 밑에 있어. 마을이 잠기기 전이어야 해.'] : ['na', '종각이 잠겨 있어. 이 마을 열쇠를 가진 사람이 있을 텐데.'], act: (t, F) => { drop('key'); F.bellPick = t; take('bell'); G.scene('c4bell'); } },
    { id: 'roof', p: [2480, 1290], r: 170, lab: (t, F) => !F.moPick && t >= 31.4 && t < 37 ? '지붕 위의 두 사람 태우기' : null, no: (t, F) => !F.moPick && t >= 37 ? ['na', '물결이 지붕을 덮었어. 물이 막 차오르던 때, 서른 해 전이어야 해.'] : null, act: (t, F) => { F.moPick = t; take('mo'); G.scene('c4roof'); } },
    { id: 'H', p: [1090, 350], r: 150, lab: (t, F) => has('mo') ? '두 사람을 언덕에 내려 주기' : has('bell') ? '언덕에 종 걸기' : F.bell != null && !F.rung && t >= 55 && t >= F.bell ? '종 울리기' : null, no: (t, F) => F.bell != null && !F.rung ? ['na', '종은 지금 울려야 해. 사라진 보름날 바로 앞까지 시간을 보내자.'] : null,
      act: (t, F) => has('mo') ? (drop('mo'), F.moSafe = t, G.scene('c4safe')) : has('bell') ? (drop('bell'), F.bell = t, G.scene('c4hang')) : (F.rung = 1, G.shake(10), G.sound('bell'), G.scene('c4ring')) },
    { id: 'k4', p: [3930, 1640], lab: (t, F) => !F.k4 && t < 4 ? '당산나무 밑 옛 매듭 줍기' : null, act: () => G.knot(4) }]; },
  steps: [
    { say: '담으로 둘러싸인 정원에서 젊은 달래를 만나요', done: (t, F) => F.met, hint: ['예순 해 전 마을은 물 밑에 있어요. 정원은 가운데 북쪽, 네모난 담 안이에요.', '지금은 물이 높아 담 위로 떠서 넘을 수 있어요. 담 안에 들어간 뒤 시간을 되감아요.', '담 안의 작은 소용돌이를 물살 반대로 돌아요. 달래는 쉰 해 전쯤 거기 있어요.'] },
    { say: '마을이 잠기기 전에 종각에서 큰 종을 실어요', done: (t, F) => F.bellPick != null, hint: ['정원에서 나오려면 다시 물이 높은 때여야 해요. 서른 해 전부터 물이 차요.', '종각은 왼쪽 가운데 북쪽 물가에 있어요. 서른 해보다 더 전으로 되감아 가까이 대요.'] },
    { say: '물이 차오르는 때, 남쪽 지붕에서 손 흔드는 사람을 태워요', done: (t, F) => F.moPick != null, hint: ['지붕은 마을 가운데 남쪽이에요. 물이 막 차오른 서른 해 전쯤이에요.', '물이 다 덮기 전, 스물네 해 전까지예요. 가까운 소용돌이로 때를 맞춰요.'] },
    { say: '물이 찬 뒤 북서쪽 언덕에 두 사람을 내리고 종을 걸어요', done: (t, F) => F.bell != null, hint: ['종이 무거워 노가 느려요. 물이 차오른 뒤에는 어디로든 떠갈 수 있어요.', '언덕은 왼쪽 위예요. 외딴집과 소나무가 보여요.'] },
    { say: '지금 이때에 종을 울려요', done: (t, F) => F.rung, hint: ['시간을 맨 끝, 지금까지 보내고 언덕의 종으로 가요.', '언덕 바로 옆 소용돌이를 물살대로 돌면 금방 지금이 돼요.'] },
    { say: '왼쪽에 열린 하루의 틈으로 들어가요', done: () => S.x < 300, hint: ['강 왼쪽 끝, 비단이 찢어진 곳이에요.'] }],
  marks: [{ t: 30, n: '물이 참', any: 1 }], done: (t, F) => F.rung && S.x < 300,
},
{ // ---------------------------------------------------------------- a thousand years: two currents, two clocks
  name: '두물목', sub: '다섯째 장', span: [0, 24], span2: [0, 30], pace: 1, pace2: 1.2, t0: 12, u0: 8, start: [5250, 1140],
  map: { w: 5600, h: 1950, rivers: [
    { p: [[300, -40, 140], [300, 450, 138], [320, 880, 140]], f: 128, g: .5 }, { p: [[320, 860, 140], [600, 1020, 150], [960, 1010, 145]], f: 92, g: .5 },
    { p: [[930, 1010, 130], [1400, 1330, 130], [2200, 1300, 130], [3100, 1420, 130], [4200, 1290, 130], [5640, 1150, 160]], f: 95, g: 0 }, { p: [[930, 1010, 130], [1300, 660, 130], [2200, 700, 130], [3100, 560, 130], [4200, 720, 130], [4900, 930, 130], [5640, 1150, 160]], f: 95, g: 1 },
    { p: [[2250, 760, 90], [2250, 1240, 90]], f: 0 }, { p: [[4150, 760, 90], [4150, 1240, 90]], f: 0 }, { p: [[3600, 1380, 88], [3600, 1640, 90]], f: 0 }, { p: [[3650, 600, 88], [3650, 320, 90]], f: 0 }, { p: [[1550, 1340, 88], [1550, 1620, 90]], f: 0 }, { p: [[1500, 660, 88], [1500, 360, 90]], f: 0 }],
    pools: [{ x: 3600, y: 1680, rx: 240, ry: 160 }, { x: 3650, y: 290, rx: 240, ry: 160 }, { x: 1550, y: 1670, rx: 240, ry: 160 }, { x: 1500, y: 310, rx: 240, ry: 160 }], whirls: [{ x: 3600, y: 1690, r: 145, f: 125, g: 0 }, { x: 3650, y: 280, r: 145, f: 125, g: 1 }, { x: 1550, y: 1680, r: 145, f: 125, g: 0 }, { x: 1500, y: 300, r: 145, f: 125, g: 1 }] },
  label: clockName, label2: u => u < 1.5 || u > 28.5 ? '그믐' : u < 6 ? '초승' : u < 9.5 ? '상현' : u < 13 ? '배부른 달' : u <= 17 ? '보름달' : u < 21 ? '기우는 달' : u < 25 ? '하현' : '그믐께', sky: day,
  init() { this.A = at(3, 3100, N_, 42); this.B = at(2, 3100, S_, 42); this.C = at(1, 720, S_, 42); },
  props() { return [['drumbig', ...this.A], ['drumbig', ...this.B], ['drumbig', ...this.C], ['tower', this.A[0] - 130, this.A[1] - 10], ['tower', this.B[0] + 130, this.B[1] + 20], ['tower', 2110, 1010], ['tower', 4290, 1010], ['pav', ...at(3, 2700, N_, 100)], ['pav', ...at(2, 2700, S_, 100)], ['tower', this.C[0] + 140, this.C[1] + 30]]; },
  things(t, F, u) { const o = [], lit = (p, on) => on && o.push({ fire: 1, x: p[0], y: p[1] - 100, gold: 1 }); lit(this.A, F.a); lit(this.B, F.b); lit(this.C, F.c); if (!F.k5 && (u > 28 || u < 2)) o.push({ item: 'knot', x: 2250, y: 1010 }); return o; },
  gates: [{ r: 2, x: 1820, open: (t, F) => F.a && F.b ? 1 : 0 }, { r: 3, x: 1800, open: (t, F) => F.a && F.b ? 1 : 0 }], sky5: 1,
  solids: (t, F) => [...(F.c ? [] : [[230, 800, 70], [310, 800, 70], [400, 800, 70]]), [215, 610, 56], [385, 440, 56], [215, 270, 56]], rocks: [[215, 610], [385, 440], [215, 270]], arch: [312, 830],
  spots() { return [
    { id: 'A', p: wet(3, 3100, N_), lab: (t, F) => !F.a && t >= 5 && t <= 8 ? '해돋이 북 울리기' : null, no: (t, F) => !F.a ? ['na', '북에 떠오르는 해가 새겨져 있어. 아침 다섯 시에서 여덟 시 사이에 쳐야 하나 봐.'] : null, act: (t, F) => { F.a = 1; G.sound('drum'); G.scene('c5a', () => G.serpent('hunt', [4300, 700])); } },
    { id: 'B', p: wet(2, 3100, S_), lab: (t, F, u) => !F.b && u >= 13 && u <= 17 ? '보름달 북 울리기' : null, no: (t, F) => !F.b ? ['na', '둥근 달이 새겨진 북이야. 달이 꽉 찼을 때 쳐야 해.'] : null, act: (t, F) => { F.b = 1; G.sound('drum'); G.scene('c5b'); } },
    { id: 'C', p: wet(1, 720, S_), lab: (t, F, u) => F.a && F.b && !F.c && t >= 16.5 && t <= 20 && u >= 13 && u <= 17 ? '지는 해와 보름달의 북 울리기' : null, no: (t, F) => !F.c ? ['na', '지는 해와 보름달이 마주 보고 있어. 저녁 다섯 시에서 여덟 시, 그리고 보름이어야 해.'] : null, act: (t, F) => { F.c = 1; G.sound('drum'); G.shake(9); S.serp = null; G.scene('c5c'); } },
    { id: 'k5', p: [2250, 1000], lab: (t, F, u) => !F.k5 && (u > 28 || u < 2) ? '달 없는 밤의 옛 매듭 줍기' : null, act: () => G.knot(5) }]; },
  steps: [
    { say: '해돋이 북과 보름달 북을 제때 울려요', count: F => (F.a || 0) + (F.b || 0) + ' / 2', done: (t, F) => F.a && F.b, hint: F => !F.a ? ['남쪽 금빛 물살은 해를, 북쪽 은빛 물살은 달을 움직여요.', '해돋이 북은 달의 강 북쪽 물가에 있어요. 해의 강에서 아침 여섯 시쯤으로 맞춘 뒤 건너가요.', '두 강은 물살 없는 샛길로 이어져 있어요. 샛길에서는 시간이 안 가요.'] : ['보름달 북은 해의 강 남쪽 물가에 있어요.', '달의 강이나 북쪽 소용돌이에서 보름달을 맞춘 뒤, 샛길로 건너가요.', '늦물이 달의 강을 돌아다녀요. 물살 없는 샛길까지는 따라오지 않아요.'] },
    { say: '두 물이 만나는 곳에서 마지막 북을 울려요', done: (t, F) => F.c, hint: ['마지막 북은 왼쪽 끝에 있어요. 해는 저녁, 달은 보름이어야 해요.', '두 물이 합쳐진 곳에서는 해와 달이 함께 되감겨요. 조금 늦은 때로 맞추고 가장자리로 올라가요.', '왼쪽 소용돌이 두 개로 따로따로 맞출 수 있어요. 남쪽은 해, 북쪽은 달이에요.'] },
    { say: '하늘문을 지나 천 년 폭포를 거슬러 올라요', done: () => S.y < 110, hint: ['폭포는 가운데가 세차요. 가장자리와 바위 뒤를 골라 가요.', 'Shift로 힘껏 밀어 세찬 곳을 건너요. 떨어지는 바위는 물그림자를 보고 피해요.'] }],
  marks: [], done: (t, F) => F.c && S.y < 110,
},
{ // ---------------------------------------------------------------- the lost day itself
  name: '사라진 보름날', sub: '마지막 장', span: [5, 24], pace: .8, t0: 5.2, start: [4700, 920],
  map: { w: 5400, h: 1950, land: 2.2, basins: [{ x: 2300, y: 950, rx: 2500, ry: 640, h: .62 }], rivers: [{ p: [[-40, 900, 150], [900, 850, 145], [1800, 950, 150], [2700, 900, 150], [3600, 980, 150], [4500, 900, 150], [5440, 950, 155]], f: 86 }, { p: [[2820, 930, 125], [3150, 1330, 125], [3900, 1620, 135], [5440, 1720, 160]], f: 86 }, { p: [[2050, 940, 85], [2060, 1300, 85]], f: 0 }],
    pools: [{ x: 2060, y: 1340, rx: 230, ry: 150 }], whirls: [{ x: 2060, y: 1350, r: 140, f: 120 }, { x: 4050, y: 945, r: 130, f: 112 }] },
  label: clockName, sky: day, moon: 1, flow: t => 1 + .55 * smooth(14, 18.5, t), level: (t, F) => (F.old ? .3 : 1.25) * smooth(18.8, 20, t), rain: t => smooth(15, 17, t),
  init() { this.H = at(0, 4900, N_, 44); this.a = at(0, 4350, S_, 40); this.f = at(0, 3650, S_, 40); this.d = at(0, 2550, N_, 40); this.m = at(0, 1850, N_, 40); this.y = at(0, 1420, S_, 40); this.l = at(0, 420, N_, 44); },
  props() { return [['giwa', ...at(0, 5030, N_, 130)], ['dock', ...at(0, 4900, N_, 4)], ['choga', ...at(0, 4250, S_, 120)], ['choga', ...at(0, 3850, N_, 120)], ['choga', ...at(0, 3300, N_, 130)], ['giwa', ...at(0, 2450, N_, 140)], ['choga', ...at(0, 2150, N_, 130)], ['choga', ...at(0, 1900, S_, 130)], ['giwa', ...at(0, 1280, S_, 130)], ['bell', ...at(0, 2750, N_, 70)], ['choga', ...at(0, 1000, N_, 120)], ['pav', ...at(0, 420, N_, 130)], ['jang', ...at(0, 3500, N_, 60)], ['dock', ...at(0, 1420, S_, 4)], ['lamp1', ...at(0, 4800, N_, 40)], ['lamp1', ...at(0, 2640, N_, 40)], ['lamp1', ...at(0, 1750, N_, 40)], ['choga', ...at(0, 4600, S_, 130)], ['dock', ...at(0, 4600, S_, 4)]]; },
  people(t, F) { const o = [], P = (k, p, a, b) => { if (!F[k + 'P'] ? t >= a && t < b : 0) o.push(who(k, p)); }; P('tt', this.a, 6, 12); P('ok', this.f, 5, 9); P('dc', this.d, 11, 16); P('mo', this.m, 13, 17.5); if (!has('ye') && !F.old) o.push(who('ye', this.y)); if (F.old) o.push(who('ye', at(0, 2960, S_, 60))); ['tt', 'ok', 'dc', 'mo'].filter(k => F[k + 'S']).forEach((k, i) => o.push(who(k, [this.H[0] - 100 + i * 66, this.H[1] - 6 + (i % 2) * 14], { joy: 1 }))); if (t > 17) o.push(who('da', this.l)); return o; },
  things(t, F) { const o = [], fr = F.free; if (t >= 14 && t < 19) { const p = fr != null && t >= fr ? walk(t, [[fr, 880, 850], [fr + 1.6, 2300, 930]]) : walk(t, [[14, 200, 890], [15.4, 880, 850]]); o.push({ spr: 'boat0', x: p.x, y: p.y, water: 1 }, { who: 'mo', x: p.x + 8, y: p.y - 6 }); } if (!F.k6 && t < 6.4) { const p = [2060, 1350]; o.push({ item: 'knot', x: p[0], y: p[1] }); } return o; },
  gates: [{ r: 1, x: 2990, open: (t, F) => F.old ? 1 : 0 }], solids: t => t > 15 && t < 18.8 ? [[800, 760, 40], [960, 930, 44]] : [], rockT: 1,
  spots() { const res = (id, p, k, a, b, name) => ({ id, p, lab: (t, F) => !F[k + 'P'] && t >= a && t < b && full() < tune.seats ? name + ' 태우기' : null, no: (t, F) => F[k + 'P'] ? null : full() >= tune.seats && t >= a && t < b ? ['na', '뗏목이 가득 찼어. 먼저 언덕에 내려 드리자.'] : t < a ? ['na', '아직 아무도 없어. 이 자리에 누가 오는지 시간을 보내 보자.'] : ['na', '벌써 자리를 떠났어. 좀 더 이른 때여야 해.'], act: (t, F) => { F[k + 'P'] = 1; take(k); G.scene('c6' + k); } }); return [
    res('tt', wet(0, 4350, S_), 'tt', 6, 12, '떡장수'), res('ok', wet(0, 3650, S_), 'ok', 5, 9, '낚시꾼 어르신'), res('dc', wet(0, 2550, N_), 'dc', 11, 16, '두칠'), res('mo', wet(0, 1850, N_), 'mo', 13, 17.5, '여울 어머니'),
    { id: 'H', p: wet(0, 4900, N_), lab: () => ['tt', 'ok', 'dc', 'mo'].some(has) ? '언덕에 내려 주기' : null, act: (t, F) => { for (const k of ['tt', 'ok', 'dc', 'mo']) if (has(k)) { drop(k); F[k + 'S'] = 1; } F.safe = ['tt', 'ok', 'dc', 'mo'].filter(k => F[k + 'S']).length; G.scene('c6safe' + Math.min(4, F.safe)); } },
    { id: 'L', p: wet(0, 4600, S_), lab: (t, F) => !save.told && !F.proof && !has('letter') && t < 8 && full() < tune.seats ? '할멈 집에서 편지 찾기' : null, no: (t, F) => !save.told && !F.proof && !has('letter') ? ['na', '할멈 집이야. 문이 잠겼어. 아침 여덟 시 전에는 열려 있었는데.'] : null, act: () => { take('letter'); G.scene('c6letter'); } },
    { id: 'Y', p: wet(0, 1420, S_), lab: (t, F) => !F.old && !has('ye') && (save.told || has('letter')) && full() < tune.seats && t < 18 ? '여울 태우기' : null, no: (t, F) => F.old || has('ye') ? null : full() >= tune.seats ? ['na', '자리가 없어. 먼저 언덕에 내려 드리자.'] : !save.told && !has('letter') ? ['ye', '큰물이 온다는 증거가 있습니까? 할멈의 글이라도 있으면 믿겠습니다.'] : ['ye', '벌써 비가 거셉니다. 좀 더 이른 때에 오셔야 합니다.'], act: (t, F) => { if (has('letter')) { drop('letter'); F.proof = 1; } take('ye'); G.scene(save.told ? 'c6ye' : 'c6ye2'); } },
    { id: 'O', p: wet(0, 2950, S_), lab: (t, F) => has('ye') && t < 18.5 ? '여울과 옛 물길 열기' : null, no: (t, F) => F.old ? null : ['na', '묵은 말뚝이 옛 물길을 막고 있어. 여울 님이 있어야 뽑을 수 있어.'], act: (t, F) => { drop('ye'); F.old = t; G.shake(10); G.scene('c6old'); } },
    { id: 'T', p: [1010, 850], r: 150, lab: (t, F) => F.free == null && t >= 15.4 && t < 17.5 ? '걸린 배에 밧줄을 걸어 빼내기' : null, no: (t, F) => F.free == null ? t < 15.4 ? ['na', '여기서 배가 걸렸어. 낮 세 시 반쯤이었지.'] : ['na', '이때는 벌써 내가 수문을 연 뒤야. 다섯 시 반 전이어야 해.'] : null, act: (t, F) => { F.free = t; G.scene('c6free'); } },
    { id: 'Z', p: wet(0, 420, N_), lab: (t, F) => F.old && F.free != null && t >= 17.4 ? '수문 앞의 할멈에게 가기' : null, no: (t, F) => !F.old ? ['na', '옛 물길을 먼저 열어야 해. 그래야 큰물이 갈 곳이 생겨.'] : F.free == null ? ['na', '걸린 배부터 빼내야 해. 그날의 내가 수문을 열지 않게.'] : ['na', '할멈은 저녁 여섯 시쯤 여기로 와.'], act: () => G.scene(save.told ? 'c6face' : 'c6face2', () => G.surf()) },
    { id: 'k6', p: [2060, 1350], r: 130, lab: (t, F) => !F.k6 && t < 6.4 ? '첫새벽의 옛 매듭 줍기' : null, act: () => G.knot(6) }]; },
  steps: [
    { say: '여울을 태워 가운데 남쪽의 옛 물길을 열어요', done: (t, F) => F.old, count: F => '언덕에 모신 사람 ' + (F.safe || 0), hint: F => save.told || has('letter') || F.proof ? ['여울은 왼쪽 남쪽 수문집에 있어요. 옛 물길은 가운데 남쪽 말뚝이에요.', '사람들은 때마다 다른 물가에 있어요. 아침에는 오른쪽, 낮에는 왼쪽이에요.', '오른쪽 끝 언덕에 내려 주면 안전해요. 넷 모두 모시면 좋은 일이 생겨요.'] : ['여울은 증거를 원해요. 할멈 집은 오른쪽 남쪽, 아침 여덟 시 전에 열려 있어요.', '편지를 싣고 왼쪽 남쪽 수문집의 여울에게 가요.'] },
    { say: '낮 세 시 반, 왼쪽 여울목에 걸린 배를 빼내요', done: (t, F) => F.free != null, count: F => '언덕에 모신 사람 ' + (F.safe || 0), hint: ['배는 왼쪽 끝 가까이에 걸려요.', '낮 세 시 반에서 다섯 시 반 사이에 가야 해요. 저녁으로 갈수록 물살이 세져요.', '힘껏 밀기와 가장자리를 함께 써요.'] },
    { say: '저녁 여섯 시, 수문 앞의 할멈을 만나요', done: () => S.surf, count: F => '언덕에 모신 사람 ' + (F.safe || 0), hint: ['왼쪽 끝 북쪽 정자예요.', '아직 언덕에 모시지 못한 사람이 있다면 지금 되감아 다녀와요. 만나고 나면 큰물이 와요.'] },
    { say: '큰물을 타고 옛 물길로 이끌어요', done: () => S.x > 5150 && S.y > 1400, hint: ['가운데쯤에서 남쪽으로 꺾어요.'] }],
  marks: [{ t: 19, n: '큰물', any: 1 }, { t: 15.4, n: '걸린 배', x: 880, y: 850 }], done: () => S.surf && S.x > 5150 && S.y > 1400,
}];
const at2 = p => ({ x: p[0], y: p[1], go: 0 });
const PERSON = { dc: 1, ye: 1, mo: 1, ok: 1, tt: 1, da: 1, dy: 1 };
