// PROTOTYPE - NOT FOR PRODUCTION
// Question: 패키지를 짜고 분기 실적을 받아보는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// The boardroom: executives, departments, yearly policy, board agendas, projects, loans, company stages.
// Reads tune, rng, state and the helpers of index.html when it is called.
'use strict';
// cap: the capability the seat runs · does: what a high capability gives
const EXECS = {
  cfo: { en: 'CFO', name: '재무', cap: 'fin', does: '대출 한도가 늘고 이자가 내려갑니다' },
  cho: { en: 'CHO', name: '인사', cap: 'hr', does: '사기가 올라 응대가 빨라지고 퇴사가 줄어듭니다' },
  cmo: { en: 'CMO', name: '마케팅', cap: 'mkt', does: '찾아오는 손님이 늘어납니다' },
  cto: { en: 'CTO', name: '기술', cap: 'tech', does: '예약 앱으로 들어오는 온라인 계약이 늘어납니다' },
  cio: { en: 'CIO', name: '정보', cap: 'info', does: '손님에게 맞는 상품을 권해 계약률이 오릅니다' },
  coo: { en: 'COO', name: '운영', cap: 'ops', does: '여행 원가가 내려가고 만족도가 오릅니다' },
};
const CAPS = Object.fromEntries(Object.entries(EXECS).map(([k, e]) => [e.cap, k]));
const STYLES = {
  bold: { name: '공격형', text: '프로젝트가 덜 늦어지고, 부서 예산을 20% 더 씁니다' },
  careful: { name: '신중형', text: '부서 예산을 20% 아낍니다' },
  coach: { name: '육성형', text: '직원 사기를 올립니다' },
  expert: { name: '전문가형', text: '부서 역량이 더 빨리 쌓입니다' },
};
const SEATS = [2, 4, 6, 6]; // executive seats by office size
const STAGES = [
  { name: '개인사업자', sign: '나도여행사' }, { name: '주식회사', sign: '(주)나도투어', need: '임원 2명, 순자산 8,000만원' },
  { name: '중견기업', sign: '나도투어 그룹', need: '임원 4명, 순자산 3억원, 끝낸 프로젝트 3개' }, { name: '상장사', sign: '나도홀딩스', need: '기업 공개 프로젝트' },
];
const POLICIES = {
  growth: { name: '성장 우선', text: '손님 15% 증가, 부서 예산 20% 증가', arr: .15, dept: 1.2 },
  lean: { name: '내실 경영', text: '임원 급여와 부서 예산 20% 절감, 손님 5% 감소', arr: -.05, dept: .8, pay: .8 },
  quality: { name: '고객 만족 제일', text: '만족도 6점 상승, 여행 원가 3% 증가', sat: .06, cost: .03 },
  talent: { name: '사람과 기술 투자', text: '모든 역량이 40% 빨리 쌓임, 여행 원가 2% 증가', cap: 1.4, cost: .02 },
};
// cost in 만원 · q: quarters · perm: lasting effects
const PROJECTS = {
  app: { by: 'cto', name: '여행 예약 앱', cost: 2200, q: 3, text: '창구를 거치지 않는 온라인 계약이 열립니다', perm: { online: 1 } },
  erp: { by: 'cio', name: '통합 예약 전산', cost: 1800, q: 2, text: '창구 응대 시간 15% 단축', perm: { svc: -.15 } },
  brand: { by: 'cmo', name: '브랜드 새 단장', cost: 1500, q: 2, text: '손님 10% 증가, 평판 8 상승', perm: { arr: .1 }, fx: { rep: 8 } },
  academy: { by: 'cho', name: '사내 아카데미', cost: 1200, q: 2, text: '직원 성장 속도 2배, 사기 10 상승', perm: { grow: 1 }, fx: { morale: 10 } },
  direct: { by: 'coo', name: '현지 직계약망', cost: 2500, q: 3, text: '여행 원가 6% 절감', perm: { cost: -.06 } },
  credit: { by: 'cfo', name: '신용등급 관리', cost: 800, q: 2, text: '대출 한도 50% 증가, 이자율 1%p 인하', perm: { lim: .5, rate: -.01 } },
  ai: { by: 'cto', name: 'AI 일정 추천', cost: 9000, q: 3, need: 'app', text: '계약률이 크게 오르고 온라인 계약이 늘어납니다', perm: { appeal: .5, online: .5 } },
  data: { by: 'cio', name: '고객 데이터 센터', cost: 7000, q: 3, need: 'erp', text: '손님 12% 증가, 정보 역량 15 상승', perm: { arr: .12 }, fx: { cap: { info: 15 } } },
  global: { by: 'cmo', name: '전국 TV 광고', cost: 10000, q: 2, need: 'brand', text: '손님 20% 증가, 평판 8 상승', perm: { arr: .2 }, fx: { rep: 8 } },
  stock: { by: 'cho', name: '스톡옵션 제도', cost: 6000, q: 2, need: 'academy', text: '사기 15 상승, 임원 신뢰 25 상승', fx: { morale: 15, loy: 25 } },
  charter: { by: 'coo', name: '전세기 계약', cost: 12000, q: 3, need: 'direct', text: '여행 원가 8% 추가 절감', perm: { cost: -.08 } },
  ipo: { by: 'cfo', name: '기업 공개 (상장)', cost: 6000, q: 4, need: 'credit', stage: 2, text: '투자금 4억원 유치, 상장사로 승격', fx: { capital: 40000 } },
};
// Agendas. o: options {t, fx now, later: {q, p, ok, bad}}; money is scaled by office size.
// say: who argues for which option, and how. by: whose field it is; that seat reads the outcome for you.
const AGENDAS = [
  { id: 'strand', by: 'coo', title: '항공사 결항, 손님들이 공항에 묶였다', text: '제휴 항공사가 갑자기 운항을 멈췄습니다. 약관만 보면 우리 책임은 아닙니다.', o: [
    { t: '대체 항공편 비용을 모두 낸다', fx: { cash: -400, rep: 6 } }, { t: '절반만 부담한다', fx: { cash: -180, rep: 1 } }, { t: '약관대로 처리한다', fx: { rep: -7 } }],
    say: { coo: [0, '한 번 버려진 손님은 다시 안 옵니다.'], cfo: [1, '전액은 무리입니다. 절반이 합리적입니다.'], cmo: [0, '지금 잘하면 어떤 광고보다 낫습니다.'] } },
  { id: 'overtime', by: 'cho', title: '연장 근무 요청', text: '손님은 밀려드는데 창구는 6시에 닫습니다. 직원들은 이미 지쳐 있습니다.', o: [
    { t: '수당을 주고 연장한다', fx: { cash: -200, arr: .15, morale: -4 } }, { t: '수당 없이 연장한다', fx: { arr: .15, morale: -14 }, later: { q: 2, p: .5, bad: ['노동청 신고가 들어갔습니다', { cash: -500, rep: -4 }] } }, { t: '정시에 닫는다', fx: { morale: 5 } }],
    say: { cho: [2, '지금 쉬게 하지 않으면 사람이 나갑니다.'], cmo: [0, '대목입니다. 돈을 쓰더라도 열어야 합니다.'], cfo: [2, '수당이 매출을 까먹습니다.'] } },
  { id: 'server', by: 'cio', title: '예약 서버가 느려졌다', text: '예약 화면이 10초씩 멈춥니다. 당장 멎지는 않았지만 조짐이 나쁩니다.', o: [
    { t: '클라우드로 옮긴다', fx: { cash: -350, cap: { info: 12 } } }, { t: '서버만 늘린다', fx: { cash: -150, cap: { info: 5 } } }, { t: '일단 버틴다', later: { q: 1, p: .6, bad: ['예약 서버가 하루 멈췄습니다', { cash: -250, rep: -6 }], ok: ['서버가 용케 버텼습니다', {}] } }],
    say: { cio: [0, '다음 장애는 시간문제입니다.'], cto: [0, '언젠가 할 일이면 지금이 쌉니다.'], cfo: [1, '필요한 만큼만 늘리시죠.'] } },
  { id: 'influ', by: 'cmo', title: '여행 유튜버의 협업 제안', text: '구독자 200만 유튜버가 패키지를 소개하겠다고 합니다. 평소 말이 좀 거칩니다.', o: [
    { t: '대형 유튜버와 계약한다', fx: { cash: -400, arr: .12 }, later: { q: 1, p: .4, bad: ['유튜버의 막말이 논란이 됐습니다', { rep: -7 }], ok: ['영상이 인기 순위에 올랐습니다', { rep: 9 }] } }, { t: '작은 채널 여럿과 한다', fx: { cash: -200, arr: .1 } }, { t: '하지 않는다', fx: {} }],
    say: { cmo: [0, '한 방이 필요한 때입니다.'], cio: [1, '데이터로 보면 작은 채널 효율이 낫습니다.'], cfo: [2, '효과를 잴 수 없는 돈은 쓰지 않습니다.'] } },
  { id: 'dump', by: 'cmo', title: '경쟁사가 반값 여행을 내놨다', text: '길 건너 대형사가 원가 이하로 팔기 시작했습니다. 손님들이 흔들립니다.', o: [
    { t: '할인 쿠폰으로 맞선다', fx: { cash: -350, arr: .2 } }, { t: '품질로 승부한다', fx: { arr: -.08, rep: 3, cap: { ops: 6 } } }, { t: '지켜본다', fx: { arr: -.16 }, later: { q: 2, p: .35, ok: ['경쟁사가 출혈을 못 견디고 물러났습니다', { rep: 5, tarr: .15 }], bad: null } }],
    say: { cmo: [0, '한 번 뺏긴 손님은 비싸게 되찾아야 합니다.'], coo: [1, '싼 여행의 후기는 곧 나빠집니다.'], cfo: [2, '저쪽 자금이 먼저 마릅니다.'] } },
  { id: 'hedge', by: 'cfo', title: '환율이 심상치 않다', text: '은행에서 환율 상품을 들고 왔습니다. 해외 여행 원가가 걸린 문제입니다.', o: [
    { t: '절반만 고정해 둔다', fx: { cash: -120, cost: -.03 } }, { t: '오르는 쪽에 크게 건다', fx: { cash: -300 }, later: { q: 1, p: .55, bad: ['환율이 반대로 움직여 건 돈을 잃었습니다', {}], ok: ['환율 예측이 맞았습니다', { cash: 900 }] } }, { t: '손대지 않는다', fx: {} }],
    say: { cfo: [0, '우리는 여행사지 도박장이 아닙니다.'], coo: [0, '원가가 고정되면 계획을 짤 수 있습니다.'], cto: [1, '제 모델로는 오를 확률이 큽니다.'] } },
  { id: 'site', by: 'cto', title: '급하게 만든 홈페이지', text: '창업 때 이틀 만에 만든 홈페이지가 한계입니다. 고칠 때마다 다른 곳이 터집니다.', o: [
    { t: '처음부터 다시 만든다', fx: { cash: -320, cap: { tech: 13 } } }, { t: '외주를 맡긴다', fx: { cash: -180, cap: { tech: 9 } }, later: { q: 2, p: .4, bad: ['외주사가 연락을 끊었습니다', { cash: -250, cap: { tech: -6 } }] } }, { t: '고쳐 가며 쓴다', fx: { cash: -60, cap: { tech: 2 } } }],
    say: { cto: [0, '빚은 갚아야 사라집니다. 코드도 같습니다.'], cfo: [1, '외주가 절반 값입니다.'], cio: [0, '예약 자료까지 꼬이기 전에 바꿔야 합니다.'] } },
  { id: 'leak', by: 'cio', minq: 4, title: '고객 정보가 새어 나간 흔적', text: '여권 번호가 담긴 파일에 낯선 접속 기록이 있습니다. 아직 밖에서는 아무도 모릅니다.', o: [
    { t: '바로 알리고 사과한다', fx: { cash: -250, rep: -3 }, later: { q: 1, p: .8, ok: ['솔직한 대응이 좋은 평가를 받았습니다', { rep: 7 }], bad: null } }, { t: '조용히 조사한다', fx: { cash: -100 }, later: { q: 2, p: .5, bad: ['은폐 의혹이 보도됐습니다', { rep: -12 }], ok: ['조사 결과 유출은 없었습니다', { cap: { info: 4 } }] } }, { t: '덮는다', later: { q: 2, p: .7, bad: ['유출 사실이 드러나 과징금을 냈습니다', { rep: -15, cash: -500 }] } }],
    say: { cio: [0, '숨기면 반드시 더 크게 터집니다.'], cmo: [1, '확인도 안 된 일로 겁을 줄 필요는 없습니다.'], cfo: [1, '비용부터 파악하고 움직이시죠.'] } },
  { id: 'wage', by: 'cho', title: '임금 협상', text: '직원들이 급여 인상을 요구합니다. 물가가 오른 건 사실입니다.', o: [
    { t: '전 직원 5% 인상', fx: { wage: .05, morale: 13 } }, { t: '이번만 성과급을 준다', fx: { cash: -250, morale: 7 } }, { t: '동결한다', fx: { morale: -13 } }],
    say: { cho: [0, '떠난 사람을 새로 뽑는 돈이 더 큽니다.'], cfo: [1, '고정비는 한번 오르면 내려오지 않습니다.'], coo: [0, '현장이 돌아가야 회사가 돌아갑니다.'] } },
  { id: 'invest', by: 'cfo', minq: 2, title: '투자자가 찾아왔다', text: '지금 돈을 넣는 대신, 1년 뒤에 두둑한 배당을 달라고 합니다.', o: [
    { t: '받는다', fx: { cash: 1200 }, later: { q: 4, p: 1, bad: ['투자자에게 약속한 배당을 지급했습니다', { cash: -1600 }] } }, { t: '절반만 받는다', fx: { cash: 600 }, later: { q: 4, p: 1, bad: ['투자자에게 약속한 배당을 지급했습니다', { cash: -750 }] } }, { t: '정중히 거절한다', fx: { morale: 3 } }],
    say: { cfo: [2, '이자율로 따지면 은행보다 비쌉니다.'], cmo: [0, '지금 크게 벌려야 기회를 잡습니다.'], cto: [0, '개발 속도를 두 배로 낼 수 있습니다.'] } },
  { id: 'hotel', by: 'coo', title: '현지 호텔의 독점 제안', text: '인기 호텔이 객실을 통째로 주겠답니다. 대신 선금이 필요합니다.', o: [
    { t: '장기 독점 계약', fx: { cash: -500, pcost: -.02 } }, { t: '이번 분기만 계약', fx: { cash: -150, cost: -.04 } }, { t: '거절한다', fx: {} }],
    say: { coo: [0, '이런 조건은 다시 오지 않습니다.'], cfo: [1, '한 분기 써 보고 정해도 됩니다.'], cmo: [0, '독점이라는 말이 광고가 됩니다.'] } },
  { id: 'remote', by: 'cho', title: '재택근무를 하게 해 주세요', text: '사무직 직원들이 재택근무를 요청했습니다. 창구 직원들의 눈치가 보입니다.', o: [
    { t: '전면 허용한다', fx: { morale: 9, cap: { ops: -7 } } }, { t: '일주일에 이틀만', fx: { cash: -80, morale: 4 } }, { t: '허용하지 않는다', fx: { morale: -7, cap: { ops: 4 } } }],
    say: { cho: [1, '모두가 납득할 선이 필요합니다.'], cto: [0, '개발은 어디서나 할 수 있습니다.'], coo: [2, '현장은 얼굴을 봐야 돌아갑니다.'] } },
  { id: 'green', by: 'cmo', title: '환경 단체의 공개 항의', text: '우리 전세버스의 매연 사진이 퍼지고 있습니다.', o: [
    { t: '전기버스로 바꾼다', fx: { cash: -450, rep: 8 } }, { t: '환경 기금에 기부한다', fx: { cash: -150, rep: 3 } }, { t: '대응하지 않는다', fx: { rep: -6 } }],
    say: { cmo: [0, '요즘 손님은 이런 걸 기억합니다.'], cfo: [1, '기부면 충분합니다.'], coo: [1, '버스를 바꾸면 배차가 꼬입니다.'] } },
  { id: 'sell', by: 'cio', minq: 3, title: '고객 데이터를 사겠다는 회사', text: '면세점에서 고객 명단을 비싼 값에 사겠다고 합니다. 법의 회색 지대입니다.', o: [
    { t: '판다', fx: { cash: 700 }, later: { q: 2, p: .6, bad: ['고객 명단 판매가 보도됐습니다', { rep: -13 }] } }, { t: '익명 통계만 판다', fx: { cash: 200, cap: { info: 3 } } }, { t: '거절한다', fx: { rep: 2 } }],
    say: { cio: [1, '이름을 지운 통계라면 괜찮습니다.'], cfo: [0, '공짜로 들어오는 돈입니다.'], cho: [2, '직원들이 부끄러워할 일은 하지 마시죠.'] } },
  { id: 'merge', by: 'cfo', minq: 6, once: 1, title: '옆 골목 여행사가 매물로 나왔다', text: '사장이 은퇴한답니다. 단골이 탄탄한 곳입니다.', o: [
    { t: '통째로 인수한다', fx: { cash: -1300, parr: .1, morale: -6 } }, { t: '직원들만 데려온다', fx: { cash: -300, cap: { hr: 9 } } }, { t: '사지 않는다', fx: {} }],
    say: { cfo: [0, '단골 명단만으로도 값을 합니다.'], cho: [1, '합치면 문화가 부딪힙니다. 사람만 보시죠.'], cmo: [0, '손님을 새로 모으는 것보다 쌉니다.'] } },
  { id: 'seats', by: 'coo', title: '항공 좌석 선구매', text: '항공사가 남는 좌석을 싸게 내놨습니다. 못 팔면 우리 손해입니다.', o: [
    { t: '대량으로 산다', fx: { cash: -500, cost: -.1 } }, { t: '조금만 산다', fx: { cash: -220, cost: -.045 } }, { t: '사지 않는다', fx: {} }],
    say: { coo: [0, '이번 분기 물량이면 다 팝니다.'], cfo: [1, '재고는 곧 위험입니다.'], cio: [1, '예약 추세로는 절반이 적당합니다.'] } },
];

const Board = {
  scale: s => Math.round(OFFICES[s.level].draw ** 2 * 100) / 100,
  fresh: () => ({ execs: {}, pool: [], caps: { fin: 12, hr: 12, mkt: 12, tech: 12, info: 12, ops: 12 }, budget: { fin: 0, hr: 0, mkt: 0, tech: 0, info: 0, ops: 0 }, morale: 60, debt: 0, policy: '', agenda: [], meet: null, pend: [], news: [], log: [], tmp: { arr: 0, cost: 0 }, perm: { arr: 0, cost: 0, svc: 0, appeal: 0, online: 0, lim: 0, rate: 0, grow: 0 }, proj: null, done: [], stage: 0, used: [], partner: [] }),
  make(s, role, skill) { return { id: s.id++, role, name: pick(LAST) + pick(FIRST), skill: +clamp(skill ?? 1.6 + rng() * 2 + s.level * .4, 1, 5).toFixed(1), style: pick(Object.keys(STYLES)), loy: 60, mult: 1 }; },
  start(s) { s.partner = ['cfo', 'cmo', 'cto'].map((r, i) => ({ ...this.make(s, r, 2.6), style: ['careful', 'bold', 'expert'][i], mult: tune.partner_pay })); this.refresh(s); },
  refresh(s) { s.pool = Object.keys(EXECS).filter(r => !s.execs[r]).sort(() => rng() - .5).slice(0, 3).map(r => this.make(s, r)); },
  pay: (s, e) => Math.round((tune.exec_base + tune.exec_skill * e.skill) * e.mult * OFFICES[s.level].draw ** 1.6 * (POLICIES[s.policy]?.pay || 1) / 10) * 10,
  deptCost(s, c, lv = s.budget[c]) { const e = s.execs[CAPS[c]]; return Math.round(tune.dept_cost * lv * this.scale(s) * (POLICIES[s.policy]?.dept || 1) * (e?.style === 'bold' ? 1.2 : e?.style === 'careful' ? .8 : 1) / 10) * 10; },
  payAll(s) { return sum(Object.values(s.execs), e => this.pay(s, e)); }, deptAll(s) { return sum(Object.keys(s.budget), c => this.deptCost(s, c)); },
  rate: s => clamp(tune.loan_rate - .02 * s.caps.fin / 100 + s.perm.rate, .01, .1), interest(s) { return Math.round(s.debt * this.rate(s)); },
  limit(s) { return Math.round((1000 * this.scale(s) + Math.max(0, assets(s)) * (.25 + .5 * s.caps.fin / 100)) * (1 + s.perm.lim) / 100) * 100; },
  gain(s, c, lv = s.budget[c]) { const e = s.execs[CAPS[c]], up = (tune.cap_budget * lv + (e ? tune.cap_exec * e.skill * (e.style === 'expert' ? 1.35 : 1) : 0)) * (POLICIES[s.policy]?.cap || 1); return up * (1 - s.caps[c] / 115) - tune.cap_decay; },
  // what the capabilities, policy, decisions and projects do to a quarter
  arrivals: s => (1 + .5 * s.caps.mkt / 100) * (1 + s.tmp.arr + s.perm.arr + (POLICIES[s.policy]?.arr || 0)),
  cost: s => Math.max(.55, 1 - .1 * s.caps.ops / 100 + s.tmp.cost + s.perm.cost - tune.tech_supply * s.tlv.supply + (POLICIES[s.policy]?.cost || 0)),
  sat: s => .07 * s.caps.ops / 100 + (POLICIES[s.policy]?.sat || 0), appeal: s => .45 * s.caps.info / 100 + s.perm.appeal + tune.tech_data * s.tlv.data,
  service: s => (1.2 - .34 * s.morale / 100) * (1 + s.perm.svc) * (1 - tune.tech_auto * s.tlv.auto), online: s => (s.perm.online + tune.tech_book * s.tlv.book) * tune.online_share * (.3 + s.caps.tech / 100),
  apply(s, fx = {}, why) {
    const k = this.scale(s); if (fx.cash) { const v = Math.round(fx.cash * k / 10) * 10; s.cash += v; if (v > 0) s.led.bonus += v; else s.led.etc -= v; }
    if (fx.capital) { s.cash += fx.capital; s.led.cap += fx.capital; s.capital = (s.capital || 0) + fx.capital; } if (fx.rep) s.rep = clamp(s.rep + fx.rep, 0, 100); if (fx.morale) s.morale = clamp(s.morale + fx.morale, 0, 100);
    for (const c in fx.cap || {}) s.caps[c] = clamp(s.caps[c] + fx.cap[c], 0, 100); s.tmp.arr += (fx.arr || 0) + (fx.tarr || 0); s.tmp.cost += fx.cost || 0; s.perm.cost += fx.pcost || 0; s.perm.arr += fx.parr || 0;
    if (fx.wage) for (const x of s.staff) x.wage = Math.round(x.wage * (1 + fx.wage) / 10) * 10; if (fx.loy) for (const e of Object.values(s.execs)) e.loy = clamp(e.loy + fx.loy, 0, 100);
  },
  words(s, fx = {}) { // an effect in words, one chip each: [text, good]
    const k = this.scale(s), r = [], sg = v => (v > 0 ? '+' : '') + v, pc = v => sg(Math.round(v * 1000) / 10) + '%';
    if (fx.cash) r.push([`현금 ${won(Math.round(fx.cash * k / 10) * 10, 1)}`, fx.cash > 0]); if (fx.capital) r.push([`투자금 ${won(fx.capital, 1)}`, true]); if (fx.rep) r.push([`평판 ${sg(fx.rep)}`, fx.rep > 0]); if (fx.morale) r.push([`사기 ${sg(fx.morale)}`, fx.morale > 0]);
    for (const c in fx.cap || {}) r.push([`${EXECS[CAPS[c]].name} 역량 ${sg(fx.cap[c])}`, fx.cap[c] > 0]); if (fx.arr || fx.tarr) r.push([`이번 분기 손님 ${pc(fx.arr || fx.tarr)}`, (fx.arr || fx.tarr) > 0]); if (fx.cost) r.push([`이번 분기 원가 ${pc(fx.cost)}`, fx.cost < 0]);
    if (fx.pcost) r.push([`원가 계속 ${pc(fx.pcost)}`, true]); if (fx.parr) r.push([`손님 계속 ${pc(fx.parr)}`, true]); if (fx.wage) r.push([`급여 ${pc(fx.wage)}`, false]); if (fx.loy) r.push([`임원 신뢰 ${sg(fx.loy)}`, fx.loy > 0]); return r;
  },
  plan(s) { // agendas for a new quarter: the yearly policy first, then one or two from the floor
    s.agenda = []; if (s.q % 4 === 0) s.agenda.push('policy'); if (s.q > 0) { const n = s.level >= 1 ? 2 : 1, open = AGENDAS.filter(a => s.q >= (a.minq || 0) && !s.used.slice(-9).includes(a.id) && !(a.once && s.log.some(l => l.id === a.id)));
      for (let i = 0; i < n && open.length; i++) { const w = open.map(a => s.execs[a.by] ? 2 : 1); let r = rng() * sum(w, x => x), j = 0; while ((r -= w[j]) > 0 && j < open.length - 1) j++; const a = open.splice(j, 1)[0]; s.agenda.push(a.id); s.used.push(a.id); } }
    this.call(s);
  },
  call(s) { const id = s.agenda[0]; s.meet = id ? { id } : null; },
  decide(s, i) {
    const m = s.meet; if (!m || m.res) return;
    if (m.id === 'policy') { s.policy = Object.keys(POLICIES)[i]; const p = POLICIES[s.policy]; if (!p) return; m.res = { t: p.name, lines: [[p.text, true]], note: '1년 동안 이어집니다. 다음 봄에 다시 정합니다.' }; s.log.push({ q: s.q, id: 'policy', title: '올해의 경영 방침', t: p.name }); return true; }
    const a = AGENDAS.find(x => x.id === m.id), o = a.o[i]; if (!o || (o.fx?.cash < 0 && s.cash < -o.fx.cash * this.scale(s))) return; this.apply(s, o.fx); const moods = [];
    for (const r in a.say) { const e = s.execs[r]; if (!e) continue; const yes = a.say[r][0] === i; e.loy = clamp(e.loy + (yes ? tune.loy_up : -tune.loy_down), 0, 100); moods.push([`${EXECS[r].en} 신뢰 ${yes ? '+' + tune.loy_up : '-' + tune.loy_down}`, yes]); }
    if (o.later) s.pend.push({ q: s.q + o.later.q, hit: rng() < o.later.p, id: a.id, o: i, title: a.title }); m.res = { t: o.t, lines: [...this.words(s, o.fx), ...moods], note: o.later ? '이 결정의 결과는 나중에 돌아옵니다.' : '' }; s.log.push({ q: s.q, id: a.id, title: a.title, t: o.t }); return true;
  },
  next(s) { s.agenda.shift(); this.call(s); },
  quarterEnd(s) { // capabilities, morale, projects, people leaving; runs before the books close
    for (const c in s.caps) s.caps[c] = clamp(s.caps[c] + this.gain(s, c), 0, 100);
    const target = 42 + .4 * s.caps.hr + (Object.values(s.execs).some(e => e.style === 'coach') ? 8 : 0); s.morale += (target - s.morale) * .25; for (const e of Object.values(s.execs)) { e.skill = +clamp(e.skill + .05, 0, 5).toFixed(2); e.loy = clamp(e.loy + (s.morale - 50) * .04, 0, 100); }
  },
  advance(s) { // a new quarter opens: late results, projects, resignations, stage
    s.news = []; s.tmp = { arr: 0, cost: 0 };
    for (const p of s.pend.filter(p => p.q <= s.q)) { const l = AGENDAS.find(a => a.id === p.id).o[p.o].later, risk = !!l.bad, good = l.ok && !l.bad ? p.hit : !p.hit, r = good ? l.ok : l.bad; if (r) { this.apply(s, r[1]); s.news.push({ t: r[0], good: !!good, w: this.words(s, r[1]) }); const g = [...s.log].reverse().find(x => x.id === p.id); if (g) g.end = r[0]; } }
    s.pend = s.pend.filter(p => p.q > s.q);
    if (s.proj) { const P = PROJECTS[s.proj.id], e = s.execs[P.by]; if (!e) s.news.push({ t: `${EXECS[P.by].en} 자리가 비어 ${P.name} 프로젝트가 멈췄습니다`, good: false, w: [] }); else if (--s.proj.left <= 0) { const ok = rng() < clamp(tune.proj_base + .08 * e.skill + (e.style === 'bold' ? .15 : 0), 0, .97) || s.proj.late;
      if (ok) { for (const k in P.perm || {}) s.perm[k] += P.perm[k]; this.apply(s, P.fx); s.done.push(s.proj.id); s.news.push({ t: `${P.name} 프로젝트 완료. ${P.text}`, good: true, w: [] }); s.log.push({ q: s.q, id: 'proj', title: '프로젝트 완료', t: P.name }); s.proj = null; } else { s.proj.left = 1; s.proj.late = 1; s.news.push({ t: `${P.name} 일정이 한 분기 밀렸습니다`, good: false, w: [] }); } } }
    for (const [r, e] of Object.entries(s.execs)) if (e.loy < 15) { delete s.execs[r]; s.news.push({ t: `${e.name} ${EXECS[r].en}가 의견이 번번이 무시됐다며 사임했습니다`, good: false, w: [] }); }
    if (s.morale < 36 && s.staff.length > 1 && rng() < .4) { const x = pick(s.staff); s.staff = s.staff.filter(y => y !== x); s.news.push({ t: `사기가 낮아 ${x.name} 직원이 회사를 떠났습니다`, good: false, w: [] }); }
    Tech.advance(s); this.refresh(s); this.promote(s);
  },
  promote(s) { const n = Object.keys(s.execs).length, a = assets(s), ok = [true, n >= 2 && a >= tune.stage_1, n >= 4 && a >= tune.stage_2 && s.done.length >= 3, s.done.includes('ipo')]; if (s.stage < 3 && ok[s.stage + 1]) { s.stage++; this.apply(s, { rep: 4, morale: 8 }); s.news.unshift({ t: `회사가 '${STAGES[s.stage].name}'으로 성장했습니다. 간판을 새로 달았어요`, good: true, w: this.words(s, { rep: 4, morale: 8 }) }); s.log.push({ q: s.q, id: 'stage', title: '회사 성장', t: STAGES[s.stage].name }); } },
  canStart(s, id) { const P = PROJECTS[id]; return s.proj ? '다른 프로젝트가 진행 중' : P.stage && s.stage < P.stage ? '중견기업부터 가능' : P.need && !s.done.includes(P.need) ? `${PROJECTS[P.need].name} 먼저` : !s.execs[P.by] ? `${EXECS[P.by].en} 필요` : ''; },

  // ---- screens --------------------------------------------------------------------------------
  chips: l => l.map(([t, g]) => `<span class="chip ${g ? 'up' : 'down'}">${t}</span>`).join(''),
  face: k => `<img class="face" alt="" src="${View.portrait(k)}">`,
  partnerView(s) {
    return `<div class="card meet"><h2>함께 창업할 사람</h2><p>당신은 CEO입니다. 혼자서는 모든 일을 할 수 없어요. 첫 번째 임원이 될 동업자를 고르세요.</p><div class="three">${s.partner.map((e, i) => { const x = EXECS[e.role]; return `<button class="pickme" data-a="partner" data-v="${i}">${this.face(e.role)}<b>${e.name}</b><span class="seat">${x.en} · ${x.name}</span><span>${STYLES[e.style].name}: ${STYLES[e.style].text}</span><span>${x.does}</span><span>분기 급여 ${won(this.pay(s, e))}</span><kbd>${i + 1}</kbd></button>`; }).join('')}</div></div>`;
  },
  meetView(s) {
    const m = s.meet, left = s.agenda.length; if (m.id === 'policy') return `<div class="card meet"><p class="dim">경영 회의 · ${yearOf(s.q) + 1}년 차</p><h2>올해의 경영 방침</h2>${m.res ? this.resView(m, left) : `<p>CEO가 정한 방향에 따라 회사 전체가 움직입니다.</p><div class="options">${Object.values(POLICIES).map((p, i) => `<button data-a="decide" data-v="${i}"><kbd>${i + 1}</kbd><b>${p.name}</b><span>${p.text}</span></button>`).join('')}</div>`}</div>`;
    const a = AGENDAS.find(x => x.id === m.id), owner = s.execs[a.by], sure = !!owner, k = this.scale(s), here = Object.keys(a.say).filter(r => s.execs[r]);
    return `<div class="card meet"><p class="dim">경영 회의 · ${EXECS[a.by].name} 안건</p><h2>${a.title}</h2><p>${a.text}</p>${m.res ? this.resView(m, left) : `<div class="voices">${here.map(r => `<div class="voice">${this.face(r)}<div><b>${EXECS[r].en} ${s.execs[r].name}</b><p>${a.say[r][1]}</p><span class="dim">'${a.o[a.say[r][0]].t}' 지지</span></div></div>`).join('') || '<p class="dim">이 안건에 의견을 낼 임원이 없습니다.</p>'}</div>
      <div class="options">${a.o.map((o, i) => { const c = o.fx?.cash < 0 ? -o.fx.cash * k : 0, w = this.words(s, o.fx), money = w.filter(x => x[0].startsWith('현금')), l = o.later; return `<button data-a="decide" data-v="${i}" ${c && s.cash < c ? 'disabled' : ''}><kbd>${i + 1}</kbd><b>${o.t}</b><span>${sure ? this.chips(w) || '당장 달라지는 것 없음' : this.chips(money) + (w.length > money.length || l ? ' 다른 영향이 있을 듯함' : money.length ? '' : '당장 달라지는 것 없음')}${sure && l ? `<em class="risk">${l.p === 1 ? `${l.q}분기 뒤 ${this.words(s, l.bad[1]).map(x => x[0]).join(', ')}` : l.bad ? `${l.q}분기 뒤 나쁜 결과 가능성 ${Math.round(l.p * 100)}%` : `${l.q}분기 뒤 좋은 결과 가능성 ${Math.round(l.p * 100)}%`}</em>` : ''}</span></button>`; }).join('')}</div>${sure ? '' : `<p class="dim">${EXECS[a.by].en}가 있으면 각 선택의 영향과 위험을 미리 분석해 줍니다.</p>`}`}</div>`;
  },
  resView(m, left) { return `<div class="res"><p class="dim">결정</p><h3>${m.res.t}</h3><p>${this.chips(m.res.lines) || '당장 달라지는 것은 없습니다.'}</p>${m.res.note ? `<p class="dim">${m.res.note}</p>` : ''}</div><div class="row end">${btn('mnext', `${left > 1 ? '다음 안건' : '회의 마치기'} <kbd>Enter</kbd>`, '', 'hot')}</div>`; },
  orgView(s) {
    const n = Object.keys(s.execs).length; return `<p class="line"><span>임원</span><b>${n} / ${SEATS[s.level]}석 · 급여 ${won(this.payAll(s))}</b></p><p class="line"><span>직원 사기</span><b class="${s.morale < 40 ? 'bad' : ''}">${Math.round(s.morale)}점</b></p>${bar(s.morale / 100, s.morale < 40 ? 'red' : 'mint')}
      <article class="exec ceo">${this.face('ceo')}<div><h4>나<small>CEO</small></h4><p>올해 방침: <b>${POLICIES[s.policy]?.name || '미정'}</b></p></div></article>` + Object.entries(EXECS).map(([r, x]) => { const e = s.execs[r], c = x.cap, g = this.gain(s, c), cand = s.pool.find(p => p.role === r);
        return `<article class="exec ${e ? '' : 'empty'}">${e ? this.face(r) : '<i class="noface"></i>'}<div><h4>${e ? e.name : '빈자리'}<small>${x.en} · ${x.name}</small></h4>${e ? `<p class="dim">실력 ${e.skill.toFixed(1)} · ${STYLES[e.style].name} · ${won(this.pay(s, e))}</p><p class="two one"><span>신뢰</span>${bar(e.loy / 100, e.loy < 30 ? 'red' : 'mint')}</p>` : ''}<p class="two one"><span>역량 ${Math.round(s.caps[c])}</span>${bar(s.caps[c] / 100)}</p><p class="dim">${g >= .5 ? '오르는 중' : g <= -.5 ? '내려가는 중' : '유지 중'} · ${x.does}</p>
        <div class="row seg bud"><span>예산</span>${[0, 1, 2, 3].map(l => btn('budget', l ? won(this.deptCost(s, c, l)).replace('만원', '만') : '없음', c + ':' + l, s.budget[c] === l ? 'on' : '')).join('')}</div>${e ? btn('xfire', ask === 'xfire' + r ? `정말 해임할까요? 위로금 ${won(this.pay(s, e))}` : '해임', r, ask === 'xfire' + r ? 'warn' : 'thin') : cand ? btn('xhire', `${cand.name} 영입 · 실력 ${cand.skill}, ${STYLES[cand.style].name} · 분기 ${won(this.pay(s, cand))}`, cand.id, 'wide') : '<p class="dim">이번 분기에는 후보가 없습니다.</p>'}</div></article>`; }).join('');
  },
  planView(s) {
    const P = s.proj && PROJECTS[s.proj.id], list = Object.entries(PROJECTS).filter(([k]) => !s.done.includes(k) && s.proj?.id !== k).sort((a, b) => !!this.canStart(s, a[0]) - !!this.canStart(s, b[0])), nx = STAGES[s.stage + 1], lim = this.limit(s), unit = Math.round(500 * this.scale(s) / 100) * 100;
    return `<h3>회사 단계</h3><p><b>${STAGES[s.stage].name}</b>${nx ? `<br><span class="dim">다음은 ${nx.name}. ${nx.need}</span>` : ''}</p><h3>은행 대출</h3><p class="line"><span>빌린 돈 / 한도</span><b>${won(s.debt)} / ${won(lim)}</b></p><p class="line"><span>이자</span><b>분기 ${(this.rate(s) * 100).toFixed(1)}% · ${won(this.interest(s))}</b></p><div class="row">${btn('borrow', `${won(unit)} 빌리기`, unit, '', s.debt + unit > lim)}${btn('repay', `${won(Math.min(unit, s.debt))} 갚기`, unit, '', !s.debt || s.cash < Math.min(unit, s.debt))}</div><h3>전략 프로젝트</h3>${P ? `<article><h4>${P.name}<small>${EXECS[P.by].en} 담당</small></h4><p>${P.text}</p>${bar(1 - s.proj.left / P.q)}<p class="dim">${s.proj.left}분기 남음${s.proj.late ? ' · 일정 지연' : ''}</p></article>` : '<p class="dim">한 번에 하나씩, 담당 임원이 이끕니다. 임원 실력이 높을수록 제때 끝납니다.</p>'}${list.map(([k, p]) => { const no = this.canStart(s, k); return `<article class="cand"><h4>${p.name}<small>${EXECS[p.by].en} · ${p.q}분기</small></h4><p>${p.text}</p>${btn('proj', no || `시작 · ${won(p.cost)}`, k, '', !!no || s.cash < p.cost)}</article>`; }).join('')}`;
  },
  newsView: s => s.news.length ? `<section class="event"><h3>지난 결정의 결과</h3>${s.news.map(n => `<p class="${n.good ? 'good' : 'bad'}">${n.t}</p>${n.w.length ? `<p>${Board.chips(n.w)}</p>` : ''}`).join('')}</section>` : '',
  logView: (s, n) => { const l = [...s.log].reverse().slice(0, n); return l.length ? `<h3>경영 일지</h3>${l.map(x => `<p class="log"><span class="dim">${yearOf(x.q) + 1}년 ${SEASONS[x.q % 4]} · ${x.title}</span><b>${x.t}</b>${x.end ? `<span class="dim">결과: ${x.end}</span>` : ''}</p>`).join('')}` : ''; },
};
