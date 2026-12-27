// PROTOTYPE - NOT FOR PRODUCTION
// Question: 패키지를 짜고 분기 실적을 받아보는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// Technology investment (Tech) and the financial statements (Books).
// Reads tune, rng, state and the helpers of index.html when it is called.
'use strict';
// five research tracks, four levels each; what a level gives is read live from config.js
const TECHS = {
  book: { name: '예약 플랫폼', lv: ['모바일 예약 페이지', '간편 결제', '여행 앱 전면 개편', '통합 예약 플랫폼'], fx: () => '창구 없이 들어오는 온라인 계약 증가' },
  auto: { name: '업무 자동화', lv: ['예약 확정 자동화', '전자 계약', '챗봇 상담', 'AI 상담 비서'], fx: () => `창구 응대 시간 ${pct(tune.tech_auto)} 단축` },
  data: { name: '고객 데이터 분석', lv: ['고객 카드 전산화', '고객 관리 시스템', '취향 분석', '맞춤 상품 추천'], fx: () => '손님 취향을 읽어 계약률 상승' },
  supply: { name: '원가 관리 시스템', lv: ['항공료 비교 엔진', '객실 재고 연동', '수요 예측', '실시간 좌석 조달'], fx: () => `여행 원가 ${pct(tune.tech_supply)} 절감` },
  sec: { name: '보안과 안정성', lv: ['자동 백업', '접속 통제', '이중 서버', '24시간 관제'], fx: () => '전산 사고 위험 감소' },
};
const pct = v => (Math.round(v * 1000) / 10) + '%';

const Tech = {
  fresh: () => ({ rd: { book: 0, auto: 0, data: 0, supply: 0, sec: 0 }, tlv: { book: 0, auto: 0, data: 0, supply: 0, sec: 0 }, tpt: { book: 0, auto: 0, data: 0, supply: 0, sec: 0 }, rdTotal: 0 }),
  total: s => sum(Object.values(s.tlv), x => x),
  price: k => tune['tech_cost_' + k], // money's worth of research a level takes
  step: (s, n) => Math.round(tune.rd_step * n * Board.scale(s) / 10) * 10,
  spendOn(s, k) { return s.tlv[k] >= 4 ? 0 : this.step(s, s.rd[k]); },
  spend(s) { return sum(Object.keys(TECHS), k => this.spendOn(s, k)); },
  capital(s) { return Math.round(this.spend(s) * tune.rd_asset); }, expense(s) { return this.spend(s) - this.capital(s); },
  eff: s => .6 + .5 * s.caps.tech / 100 + .08 * (s.execs.cto?.skill || 0),
  risk: s => { const o = Tech.total(s) - s.tlv.sec; return clamp(tune.tech_risk * (o - 2 * s.tlv.sec), 0, .4); },
  close(s) { // the quarter's research: paid, part of it kept as an asset
    const l = s.led; l.rdc = this.capital(s); l.rnd = this.expense(s); const e = this.eff(s);
    for (const k in TECHS) s.tpt[k] += this.spendOn(s, k) * e;
    s.cash -= l.rdc + l.rnd; s.fixed += l.rdc; s.intan += l.rdc; s.rdTotal += l.rdc + l.rnd;
  },
  advance(s) { // levels reached, then the risk of an outage
    for (const k in TECHS) { const n = s.tlv[k], c = this.price(n + 1); if (n < 4 && s.tpt[k] >= c) { s.tpt[k] = n === 3 ? 0 : s.tpt[k] - c; s.tlv[k]++; const T = TECHS[k]; s.news.push({ t: `기술 개발 완료: ${T.lv[n]}. ${T.fx()}`, good: true, w: [] }); s.log.push({ q: s.q, id: 'tech', title: `${T.name} ${n + 1}단계`, t: T.lv[n] }); } }
    const r = this.risk(s); if (r > 0 && rng() < r) { const fx = { cash: -200, rep: -5 }; Board.apply(s, fx); s.news.push({ t: '보안이 뒤처진 전산에서 사고가 났습니다', good: false, w: Board.words(s, fx) }); s.log.push({ q: s.q, id: 'outage', title: '전산 사고', t: '보안 투자가 부족했다' }); }
  },
  advice(s) { // what the CTO would do next, from last quarter's lost customers
    if (this.risk(s) >= .08 && s.tlv.sec < 4) return ['sec', '다른 기술에 비해 보안이 뒤처졌습니다. 사고가 나기 전에 메워야 합니다.'];
    const l = last(s)?.b?.lost, w = l && Object.entries(l).sort((a, b) => b[1] - a[1])[0], k = !w || !w[1] ? 'book' : { wait: 'auto', price: 'supply', taste: 'data', think: 'data' }[w[0]];
    const say = { book: '창구만으로는 한계가 있습니다. 온라인 예약부터 키우시죠.', auto: '기다리다 간 손님이 가장 많습니다. 응대부터 자동화하시죠.', supply: '비싸서 돌아간 손님이 가장 많습니다. 원가를 낮춰야 합니다.', data: '마음에 드는 상품을 못 찾은 손님이 많습니다. 데이터가 답입니다.' };
    return s.tlv[k] < 4 ? [k, say[k]] : null;
  },
  view(s) {
    const e = this.eff(s), r = this.risk(s), c = s.execs.cto, a = this.advice(s), sp = this.spend(s);
    return `<p class="line"><span>이번 분기 기술 투자</span><b>${won(sp)}</b></p><p class="line"><span>지금까지 투자</span><b>${won(s.rdTotal)}</b></p><p class="line"><span>개발 효율</span><b>${Math.round(e * 100)}%</b></p><p class="line"><span>분기마다 전산 사고 위험</span><b class="${r >= .08 ? 'bad' : ''}">${Math.round(r * 100)}%</b></p>`
      + (c ? (a ? `<article class="exec">${Board.face('cto')}<div><b>CTO ${c.name}</b><p>${a[1]}</p></div></article>` : '') : '<p class="dim">CTO를 영입하면 개발 효율이 오르고, 어디에 투자할지 조언을 받습니다.</p>')
      + Object.entries(TECHS).map(([k, T]) => { const n = s.tlv[k], max = n >= 4, need = max ? 0 : this.price(n + 1), pay = this.spendOn(s, k), left = pay ? Math.max(1, Math.ceil((need - s.tpt[k]) / (pay * e))) : 0;
        return `<article class="${pay ? '' : 'cand'}"><h4>${T.name}<small>${n} / 4단계</small></h4><i class="pips">${[0, 1, 2, 3].map(i => `<u class="${i < n ? 'ok' : ''}"></u>`).join('')}</i>${max ? '<p class="good">최고 단계에 도달했습니다.</p>' : `<p>다음: <b>${T.lv[n]}</b></p><p class="dim">단계마다 ${T.fx()}</p>${bar(s.tpt[k] / need)}<p class="dim">${pay ? `이대로면 ${left}분기 뒤 완성` : s.tpt[k] ? '투자를 멈춘 상태' : '아직 투자하지 않음'}</p><div class="row seg bud"><span>분기</span>${[0, 1, 2, 3].map(l => btn('rd', l ? won(this.step(s, l)).replace('만원', '만') : '없음', k + ':' + l, s.rd[k] === l ? 'on' : '')).join('')}</div>`}</article>`; }).join('')
      + `<p class="dim">투자금은 분기 말에 나갑니다. 그중 ${Math.round(tune.rd_asset * 100)}%는 무형자산으로 남고 나머지는 연구개발비로 처리됩니다.</p>`;
  },
};

const Books = {
  open: null, // {tab, by: 'q' | 'y', back}
  snap(s, l, profit) { // one closed quarter, everything the statements need
    const b = { rev: l.rev, cost: l.cost, wage: l.wage, exec: l.exec, rent: l.rent, dept: l.dept, rnd: l.rnd, dep: l.dep, etc: l.etc, bonus: l.bonus, int: l.int, net: profit, fac: l.fac, projc: l.projc, rdc: l.rdc, bor: l.bor, rep: l.rep, cap: l.cap, start: s.openCash, lost: { ...l.lost }, ...this.balance(s) };
    s.openCash = s.cash; return b;
  },
  balance: s => ({ cash: s.cash, tan: s.fixed - s.intan, intan: s.intan, debt: s.debt, paid: s.paid + (s.capital || 0) }),
  columns(s) { // closed quarters or years, oldest first
    const hs = s.hist.filter(h => h.b); if (this.open.by === 'q') return hs.map(h => ({ n: `${yearOf(h.q) + 1}년 ${SEASONS[h.q % 4]}`, k: 1, ...h.b }));
    const ys = {}; for (const h of hs) { const y = yearOf(h.q), o = ys[y]; if (!o) { ys[y] = { n: `${y + 1}년 차`, k: 1, ...h.b }; continue; } o.k++; for (const f of ['rev', 'cost', 'wage', 'exec', 'rent', 'dept', 'rnd', 'dep', 'etc', 'bonus', 'int', 'net', 'fac', 'projc', 'rdc', 'bor', 'rep', 'cap']) o[f] += h.b[f]; for (const f of ['cash', 'tan', 'intan', 'debt', 'paid']) o[f] = h.b[f]; }
    return Object.values(ys).map(o => o.k < 4 ? { ...o, n: `${o.n} (${o.k}분기)` } : o);
  },
  gross: b => b.rev - b.cost, opex: b => b.wage + b.exec + b.rent + b.dept + b.rnd + b.dep + b.etc, oper(b) { return this.gross(b) - this.opex(b); },
  asset: b => b.cash + b.tan + b.intan, equity(b) { return this.asset(b) - b.debt; },
  cfo: b => b.net + b.dep, cfi: b => -(b.fac + b.projc + b.rdc), cff: b => b.bor - b.rep + b.cap,
  // rows: [label, value, class]; a class of 'sum' is a subtotal, 'head' a heading with no numbers
  rows: {
    pl: [['매출', b => b.rev, 'sum'], ['여행 원가', b => -b.cost], ['매출총이익', b => Books.gross(b), 'sum'], ['직원 급여', b => -b.wage], ['임원 급여', b => -b.exec], ['임대료', b => -b.rent], ['부서 예산', b => -b.dept], ['연구개발비', b => -b.rnd], ['감가상각비', b => -b.dep], ['출시, 채용, 회의 결정', b => -b.etc], ['영업이익', b => Books.oper(b), 'sum'], ['기타 수입', b => b.bonus], ['대출 이자', b => -b.int], ['당기순이익', b => b.net, 'sum last']],
    bs: [['자산', null, 'head'], ['현금', b => b.cash], ['유형자산 (사무실, 여행지)', b => b.tan], ['무형자산 (프로젝트, 기술)', b => b.intan], ['자산 총계', b => Books.asset(b), 'sum'], ['부채', null, 'head'], ['은행 대출', b => b.debt], ['부채 총계', b => b.debt, 'sum'], ['자본', null, 'head'], ['창업 자본금과 투자금', b => b.paid], ['이익잉여금', b => Books.equity(b) - b.paid], ['자본 총계 (순자산)', b => Books.equity(b), 'sum'], ['부채와 자본 총계', b => b.debt + Books.equity(b), 'sum last']],
    cf: [['당기순이익', b => b.net], ['감가상각비 (현금은 안 나감)', b => b.dep], ['영업활동 현금흐름', b => Books.cfo(b), 'sum'], ['사무실, 여행지 투자', b => -b.fac], ['전략 프로젝트 투자', b => -b.projc], ['기술 개발 투자', b => -b.rdc], ['투자활동 현금흐름', b => Books.cfi(b), 'sum'], ['대출 받음', b => b.bor], ['대출 갚음', b => -b.rep], ['투자 유치', b => b.cap], ['재무활동 현금흐름', b => Books.cff(b), 'sum'], ['기초 현금', b => b.start], ['기타 조정', b => b.cash - b.start - Books.cfo(b) - Books.cfi(b) - Books.cff(b), 'skip'], ['기말 현금', b => b.cash, 'sum last']],
  },
  runway: b => { const burn = (b.wage + b.exec + b.rent + b.dept + b.rnd + b.rdc + b.int) / b.k; return burn ? Math.max(0, b.cash) / burn : 99; },
  ratios: [ // name, value, how it reads, good?
    ['매출총이익률', b => b.rev ? Books.gross(b) / b.rev : null, pct, v => v >= .2, '여행을 팔아 남긴 비율. 20%를 넘으면 좋습니다'], ['영업이익률', b => b.rev ? Books.oper(b) / b.rev : null, pct, v => v >= .05, '본업으로 번 비율. 5%를 넘으면 좋습니다'], ['순이익률', b => b.rev ? b.net / b.rev : null, pct, v => v > 0, '모든 비용을 빼고 남은 비율'],
    ['부채비율', b => Books.equity(b) > 0 ? b.debt / Books.equity(b) : null, pct, v => v <= 1, '순자산 대비 빚. 100%를 넘으면 위험합니다'], ['현금 여력', b => Books.runway(b), v => v >= 99 ? '충분' : v.toFixed(1) + '분기', v => v >= 2, '매출이 없어도 버틸 수 있는 기간. 2분기 이상이 안전합니다'], ['기술 투자 비중', b => b.rev ? (b.rnd + b.rdc) / b.rev : null, pct, null, '매출 중 기술 개발에 쓴 비율'],
  ],
  diagnose(s, cs) { // what the CFO sees in the newest column: [good, words]
    const b = cs[cs.length - 1], p = cs[cs.length - 2], o = []; if (!b) return o; const rw = this.runway(b), eq = this.equity(b);
    if (b.cash < 0) o.push([0, '현금이 마이너스입니다. 대출을 받거나 예산을 당장 줄여야 합니다.']); else if (rw < 1.5) o.push([0, `매출이 끊기면 ${rw.toFixed(1)}분기밖에 못 버팁니다. 큰 투자는 미루시죠.`]);
    if (b.rev && this.gross(b) / b.rev < .17) o.push([0, '팔아도 남는 돈이 적습니다. 가격을 올리거나 원가를 낮춰야 합니다.']);
    if (this.oper(b) < 0) { const big = [['직원 급여', b.wage], ['임원 급여', b.exec], ['임대료', b.rent], ['부서 예산', b.dept], ['연구개발비', b.rnd], ['출시, 채용, 회의 결정 비용', b.etc]].sort((x, y) => y[1] - x[1])[0]; o.push([0, `본업이 적자입니다. 가장 큰 고정 지출은 ${big[0]} ${won(big[1])}입니다.`]); }
    if (eq > 0 && b.debt / eq > 1) o.push([0, '빚이 순자산보다 많습니다. 이익이 나면 대출부터 갚으시죠.']);
    if (b.net > 0 && b.cash < b.start) o.push([1, '이익은 났지만 투자와 상환으로 현금은 줄었습니다. 나쁜 신호는 아닙니다.']);
    if (this.oper(b) > 0 && rw > 4 && !b.rdc) o.push([1, '현금이 넉넉합니다. 기술이나 프로젝트에 투자할 때입니다.']);
    if (p && b.k === p.k && p.rev && b.rev > p.rev * 1.1) o.push([1, `매출이 ${pct(b.rev / p.rev - 1)} 늘었습니다.`]);
    if (!o.length) o.push([1, '재무 상태는 안정적입니다.']); return o.slice(0, 3);
  },
  tabs: [['pl', '손익계산서', '얼마를 벌고 얼마를 썼는지'], ['bs', '재무상태표', '가진 것과 빚진 것'], ['cf', '현금흐름표', '현금이 어디서 들어와 어디로 나갔는지'], ['ra', '경영 지표', '회사가 건강한지']],
  view(s) {
    const o = this.open, T = this.tabs.find(t => t[0] === o.tab), all = this.columns(s), cs = o.tab === 'bs' && s.phase === 'plan' && scene === 'play' ? [...all, { n: '지금', k: 1, ...this.balance(s) }] : all;
    const N = phone() ? 3 : 5, end = Math.max(Math.min(N, cs.length), cs.length - o.back), v = cs.slice(Math.max(0, end - N), end), pad = '<td></td>'.repeat(Math.max(0, N - v.length)), num = (x, c) => { const r = Math.round(x) || 0; return `<td class="${r < 0 && c ? 'bad' : ''}">${r.toLocaleString('ko-KR')}</td>`; }, cfo = s.execs.cfo, dg = this.diagnose(s, all);
    const body = !v.length ? '' : o.tab === 'ra' ? this.ratios.map(([n, f, w, good, tip]) => `<tr><th>${n}<small>${tip}</small></th>${v.map(b => { const x = f(b); return x === null ? '<td>없음</td>' : `<td class="${good ? (good(x) ? 'good' : 'bad') : ''}">${w(x)}</td>`; }).join('')}${pad}</tr>`).join('')
      : this.rows[o.tab].filter(r => r[2] !== 'skip' || v.some(b => Math.abs(r[1](b)) >= 1)).map(([n, f, c = '']) => `<tr class="${c}"><th>${n}</th>${v.map(b => f ? num(f(b), c) : '<td></td>').join('')}${pad}</tr>`).join('');
    return `<div class="card books"><div class="bhead"><h2>재무제표</h2><div class="row">${this.tabs.map(([k, n], i) => btn('bktab', `${n} <kbd>${i + 1}</kbd>`, k, k === o.tab ? 'on' : '')).join('')}</div></div>
      <div class="bhead"><p>${T[2]}${o.tab === 'ra' ? '' : ' <span class="dim">(단위: 만원)</span>'}</p><div class="row seg">${btn('bkback', '이전', 1, '', end <= N)}${btn('bkback', '다음', -1, '', end >= cs.length)}${btn('bkby', '분기별', 'q', o.by === 'q' ? 'on' : '')}${btn('bkby', '연도별', 'y', o.by === 'y' ? 'on' : '')}</div></div>
      ${v.length ? `<table class="sheet"><thead><tr><th></th>${v.map(b => `<td>${b.n}</td>`).join('')}${pad}</tr></thead><tbody>${body}</tbody></table>` : '<p class="verdict">첫 분기를 마감하면 숫자가 채워집니다. 재무상태표는 지금도 볼 수 있어요.</p>'}
      ${cfo ? (dg.length ? `<div class="voice cfo">${Board.face('cfo')}<div><b>CFO ${cfo.name}의 진단</b>${dg.map(([g, t]) => `<p class="${g ? 'good' : 'bad'}">${t}</p>`).join('')}</div></div>` : '') : '<p class="dim">CFO를 영입하면 숫자를 읽고 무엇이 문제인지 짚어 줍니다.</p>'}
      <div class="row end">${btn('bkclose', '닫기 <kbd>Enter</kbd>', '', 'hot')}</div></div>`;
  },
};
