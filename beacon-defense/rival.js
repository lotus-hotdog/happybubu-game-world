// PROTOTYPE - NOT FOR PRODUCTION
// The rival: it gathers, builds, trains, scouts out your army's weak side and attacks, by the same rules as the player.
'use strict';
const Rival = (() => {
  // What each job is called on each side, so one mind can play either.
  const NAMES = [{ man: 'worker', hall: 'hall', house: 'house', rax: 'barracks', tower: 'tower', forge: 'forge', stable: 'stable', shop: 'shop', foot: 'spear', shot: 'archer', swift: 'horse', heavy: 'cart' }, { man: 'imp', hall: 'den', house: 'hut', rax: 'pit', tower: 'totem', forge: 'kiln', stable: 'foxden', shop: 'altar', foot: 'club', shot: 'sling', swift: 'fox', heavy: 'giant' }];
  // Openings: a job and how many of it to have before moving on. army: the pop of the first attack.
  const PLANS = {
    rush: { name: '초반 러시', army: 7, more: 7, list: [['man', 8], ['rax', 1], ['foot', 3], ['house', 1], ['rax', 2], ['man', 11], ['foot', 6], ['forge', 1], ['man', 15], ['hall', 2], ['stable', 1], ['shop', 1]] },
    swift: { name: '여우 견제', army: 10, more: 8, list: [['man', 9], ['rax', 1], ['foot', 2], ['house', 1], ['man', 12], ['stable', 1], ['swift', 4], ['hall', 2], ['man', 18], ['forge', 1], ['rax', 2], ['shop', 1]] },
    boom: { name: '빠른 확장', army: 20, more: 10, list: [['man', 10], ['rax', 1], ['foot', 3], ['hall', 2], ['man', 17], ['tower', 1], ['forge', 1], ['rax', 2], ['shop', 1], ['heavy', 1], ['stable', 1], ['rax', 3]] },
  };
  const make = (side, level, plan) => ({ side, level, plan, step: 0, t: 0, goal: level ? PLANS[plan].army : 6, wave: [], rest: 0, attacks: 0 });
  let minds = [];
  function fresh(S) { const k = Object.keys(PLANS); minds = [make(1, S.level, k[Math.floor(rng() * (S.level ? 3 : 2)) + (S.level ? 0 : 1)])]; S.plan = PLANS[minds[0].plan].name; }
  function step(S, dt) { for (const m of minds) { m.t += dt; const every = tune['think_' + ['easy', 'normal', 'hard'][m.level]]; if (m.t >= every) { m.t = 0; think(S, m); } } }
  function think(S, m) {
    const { side, level } = m, N = NAMES[side], P = PLANS[m.plan], purse = Sim.purse(side), mine = S.units.filter(u => u.side === side && u.hp > 0), men = mine.filter(u => u.k === N.man), army = mine.filter(u => u.k !== N.man), own = S.builds.filter(b => b.side === side), halls = own.filter(b => b.k === N.hall), up = own.filter(b => b.prog >= 1);
    if (!halls.length && !men.length) return; const home = halls[0] || own[0] || men[0], f = side ? 1 : -1;
    const queued = k => own.reduce((n, b) => n + b.queue.filter(q => q.k === k).length, 0), count = job => { const k = N[job]; return BUILDS[k] ? own.filter(b => b.k === k).length : mine.filter(u => u.k === k).length + queued(k); };
    // ---- Workers: every idle one works; keep rice ahead of wood; move when a base runs dry
    const base = halls.filter(h => h.prog >= 1), cap = [12, 22, 28][level], lean = purse.wood > purse.rice + 350 ? .3 : purse.rice > purse.wood + 350 ? 1.6 : .75; let rice = men.filter(u => u.o.res === 'rice').length, wood = men.filter(u => u.o.res === 'wood').length;
    for (const u of men) if (u.o.t === 'idle' && base.length) { const res = rice * lean <= wood ? 'rice' : 'wood'; let best = null, bd = 1e9; for (const h of base) for (const r of [res, res === 'rice' ? 'wood' : 'rice']) { const n = Sim.nearNode(h.x, h.z, r, u); if (!n) continue; const d = Sim.dist(n, h) + Sim.dist(h, u) * .3 + (r === res ? 0 : 9); if (d < bd) { bd = d; best = n; } } if (best) { Sim.order([u.id], best.x, best.z, best.id); best.k === 'tree' ? wood++ : rice++; } }
    if (men.length > 5 && Math.abs(rice * lean - wood) > 3) { const from = rice * lean > wood ? 'rice' : 'wood', u = men.find(u => u.o.res === from && u.o.t === 'gather' && !u.load); if (u) u.o = { t: 'idle' }; }
    for (const b of own) if (b.prog < 1 && !men.some(u => u.o.t === 'build' && u.o.id === b.id)) { const u = men.filter(u => u.o.t !== 'build').sort((a, c) => Sim.dist(a, b) - Sim.dist(c, b))[0]; if (u) Sim.order([u.id], b.x, b.z, b.id); }
    const hurt = own.find(b => b.prog >= 1 && b.hp < b.max * .7); if (hurt && level && !men.some(u => u.o.t === 'build' && u.o.id === hurt.id)) { const u = men.find(u => u.o.t === 'gather' && Sim.dist(u, hurt) < 14); if (u) Sim.order([u.id], hurt.x, hurt.z, hurt.id); }
    // ---- Building: people first, then the opening, then more of everything
    const free = Sim.popCap(side) - Sim.popNow(side) - Sim.popQueued(side), rising = own.some(b => b.k === N.house && b.prog < 1); let save = null;
    const build = job => {
      const k = N[job]; if (!Sim.ready(k, side)) return; if (!Sim.canPay(k, side)) { save = save || Sim.costOf(k, side); return; }
      const spot = job === 'hall' ? [side ? Sim.DEN : Sim.HOME, ...Sim.SPOTS[side]].find(p => !own.some(b => b.k === k && Sim.dist(b, p) < 8)) : null; if (job === 'hall' && !spot) return; const at = spot || (job === 'tower' ? (halls[1] || home) : home), u = men.filter(u => u.o.t !== 'build').sort((a, b) => Sim.dist(a, at) - Sim.dist(b, at))[0]; if (!u) return;
      for (let r = spot ? 0 : 3.5; r < 15; r += .7) for (let i = 0; i < 14; i++) { const a = i * 2.4 + r, x = at.x + Math.sin(a) * r - (spot ? 0 : f * .8), z = at.z + Math.cos(a) * r, p = Sim.snap(k, x, z); if (Sim.canPlace(k, p.x, p.z, side)) { Sim.place(k, p.x, p.z, [u.id]); return; } }
    };
    if (free < 3 + own.filter(b => BUILDS[b.k].trains).length * 1.5 && !rising && Sim.popCap(side) < tune.pop_max) build('house');
    while (m.step < P.list.length && count(P.list[m.step][0]) >= P.list[m.step][1]) m.step++;
    let want = P.list[m.step]; if (want && level === 0 && ['hall', 'shop'].includes(want[0]) && S.t < 420) want = null;
    if (want && BUILDS[N[want[0]]]) { if (!own.some(b => b.k === N[want[0]] && b.prog < 1)) build(want[0]); }
    else if (!want) { const rich = purse.wood > 260 && purse.rice > 200; if (count('rax') < [2, 3, 5][level] && rich) build('rax'); else if ((rich && halls.length < 1 + level && S.t > 400) || (purse.rice >= 100 && base.length && !S.paddies.some(p => p.left > 300 && base.some(h => Sim.dist(h, p) < 10)))) build('hall'); }
    if (!halls.length) build('hall');
    // ---- Training: hold money back for the next building, answer the enemy's army
    const spare = k => { const c = Sim.costOf(k, side); return !save || (purse.rice - c.rice >= save.rice * .9 && purse.wood - c.wood >= save.wood * .9); };
    for (const h of base) if (!h.queue.length && men.length + queued(N.man) < Math.min(cap, 6 + base.length * 11)) Sim.train(h.id, N.man);
    const them = { foot: 1, shot: 1, swift: 1 }; if (level) for (const u of S.units) if (u.side !== side) { const r = KINDS[u.k].role; if (them[r]) them[r] += KINDS[u.k].pop * (level === 2 ? 2 : 1); }
    const pick = () => { const a = { shot: them.foot, foot: them.swift, swift: them.shot }; let t = rng() * (a.shot + a.foot + a.swift); for (const k in a) { t -= a[k]; if (t <= 0) return k; } return 'foot'; };
    const depth = level === 2 ? 2 : 1; for (const b of up) { if (b.queue.length >= depth) continue; const T = BUILDS[b.k].trains; if (b.k === N.rax) { const force = want && (want[0] === 'foot' || want[0] === 'shot') ? want[0] : null, w = force || pick(), k = N[w === 'swift' ? (rng() < .5 ? 'foot' : 'shot') : w]; if (force || spare(k)) Sim.train(b.id, k); } else if (b.k === N.stable) { if ((want && want[0] === 'swift') || spare(N.swift)) Sim.train(b.id, N.swift); } else if (b.k === N.shop && T) { if (T.includes('king') && level && S.t > 600 && Sim.canPay('king', side)) Sim.train(b.id, 'king'); if (spare(N.heavy)) Sim.train(b.id, N.heavy); } else if (b.k === N.forge && level && S.t > 240 && !save) Sim.train(b.id, S.up[side].atk <= S.up[side].arm ? 'atk' : 'arm'); }
    // ---- The army: guard what is attacked, gather, go when big enough, fall back when beaten
    const foes = S.units.filter(u => u.side !== side && own.some(b => Sim.dist(b, u) < 11)), away = new Set(m.wave = m.wave.filter(i => { const u = Sim.get(i); return u && u.hp > 0; })), host = army.filter(u => !away.has(u.id));
    const heap = l => l.reduce((n, u) => n + KINDS[u.k].pop, 0), front = halls.length > 1 ? halls[1] : home, post = { x: front.x - f * 4.5, z: front.z + f * 4.5 };
    if (foes.length) { const e = foes[0], ids = host.filter(u => u.o.t !== 'attack' && !u.target).map(u => u.id); if (ids.length) Sim.order(ids, e.x, e.z, 0, 'attack'); if (heap(foes) > heap(host) * 1.3 && m.wave.length && level) { Sim.order(m.wave, e.x, e.z, 0, 'attack'); m.wave = []; } }
    else { const lost = host.filter(u => u.o.t === 'idle' && Sim.dist(u, post) > 6).map(u => u.id); if (lost.length) Sim.order(lost, post.x, post.z, 0, 'attack'); }
    m.rest -= tune['think_' + ['easy', 'normal', 'hard'][level]];
    if (!m.wave.length && !foes.length && m.rest <= 0 && S.t > tune['calm_' + ['easy', 'normal', 'hard'][level]] && (heap(host) >= m.goal || Sim.popNow(side) > tune.pop_max - 6 || (S.t - (m.last || 0) > 150 && S.t > 400 && heap(host) > 11))) {
      const goals = S.builds.filter(b => b.side !== side && BUILDS[b.k].as === 'hall'), g = goals[Math.floor(rng() * goals.length)] || S.builds.find(b => b.side !== side), br = Sim.BRIDGES[Math.floor(rng() * 3)];
      if (g) { if (!level) { let n = 0; host.splice(0, host.length, ...host.filter(u => (n += KINDS[u.k].pop) <= m.goal + 1)); } for (const u of host) { u.o = { t: 'raid', path: [{ x: br.x, z: br.z - 3 * f }, { x: br.x, z: br.z + 3 * f }], i: 0, goal: g.id }; u.target = 0; } const fire = level && side && host.length > 6 && S.beacons.find(b => b.lit); if (fire) Sim.order(host.splice(-3).map(u => u.id), fire.x, fire.z, 0, 'attack'); // a few go to put a beacon out
        m.wave = host.map(u => u.id); m.size = heap(host); m.attacks++; m.last = S.t; m.goal = Math.min(46, m.goal + P.more * [.45, 1, 1.2][level]); }
    }
    if (m.wave.length && level) { const us = m.wave.map(i => Sim.get(i)), a = us[0], near = S.units.filter(u => u.side !== side && KINDS[u.k].role !== 'work' && Sim.dist(u, a) < 11); if (heap(us) < m.size * .4 && heap(near) > heap(us)) { Sim.order(m.wave, post.x, post.z, 0, 'move'); m.wave = []; m.rest = 20; } }
  }
  return { NAMES, PLANS, fresh, step, make, set minds(v) { minds = v; }, get minds() { return minds; } };
})();
