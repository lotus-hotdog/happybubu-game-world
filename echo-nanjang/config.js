// PROTOTYPE - NOT FOR PRODUCTION
// Question: 내가 친 소리가 악기 탑을 건너며 연쇄되는 규칙이 디펜스를 미치도록 신나게 만드는가?
// Date: 2026-12-28
// Every tuning value: value, min, max, step. The game reads them live through tune.<name>. Lengths are tiles, times seconds.
const V = (value, min, max, step) => ({ value, min, max, step });
window.CONFIG = {
  seed: 1,
  volume: V(.6, 0, 1, .05), music: V(.3, 0, 1, .02),
  // the drummer: in time is loud, hammering is a mumble
  walk: V(4.4, 2, 8, .1), beat: V(.9, .5, 1.6, .05), beat_window: V(.17, .05, .4, .01), beat_near: V(.3, .1, .45, .01), strike_gap: V(.26, .1, .8, .02),
  weak: V(.5, .1, 1, .05), good: V(1, .5, 2, .05), perfect: V(1.5, 1, 3, .05), drum_reach: V(3, 1, 6, .1), drum_hit: V(6, 0, 30, .5), stun: V(1.3, .3, 4, .1),
  // the chain: how sound travels and what it is worth
  sound_speed: V(10.5, 4, 30, .5), hop_keep: V(.93, .6, 1, .01), sound_ends: V(.3, .1, .8, .02), depth_more: V(.08, 0, .3, .01), depth_pay: V(.04, 0, .2, .01), depth_top: V(12, 3, 30, 1), depth_end: V(24, 5, 60, 1),
  // money and lamps
  lamps: V(20, 5, 50, 1), sell: V(.75, .3, 1, .05), up2: V(.9, .4, 2, .05), up3: V(1.7, .8, 4, .05), wave_pay: V(22, 0, 100, 1), wave_pay_more: V(5, 0, 30, 1), early_pay: V(2, 0, 10, .5), mercy: V(30, 0, 100, 5), rest_time: V(14, 4, 40, 1),
  // the uproar: everything rings at once
  uproar_need: V(420, 40, 1200, 10), uproar_time: V(6, 2, 15, .5), uproar_every: V(.45, .2, 1.2, .05),
  // status
  wet_time: V(4, 1, 10, .5), wet_slow: V(.62, .2, 1, .02), shock: V(1.6, 1, 4, .1), burn: V(7, 0, 30, .5), burn_time: V(3, .5, 8, .5), shell_needs: V(3, 1, 8, 1), shell_leak: V(.1, 0, 1, .05), cotton: V(1.5, .5, 4, .1), gulp_time: V(5, 1, 15, .5),
  // the valley
  mill_every: V(6.5, 2, 20, .5), mill_reach: V(4.4, 2, 8, .1), wind: V(.42, 0, .8, .02), bell_reach: V(5, 2, 9, .1),
  // the crowd: health and pace over everything
  crowd_count: V(1.7, .5, 4, .1), pay: V(.5, .1, 2, .05), crowd_health: V(1, .3, 3, .05), crowd_speed: V(1, .4, 2, .05), health_grow: V(.17, 0, .5, .01), endless_grow: V(.3, 0, .6, .01),
  paint_time: V(5, 1, 20, .5), paint_fade: V(3, .5, 10, .5), sketch: V(.7, 0, 1, .02),
};
/** The seven instruments. hit: damage; area: its own reach; reach: how far its sound carries; rest: seconds before it can ring again. */
window.TOOLS = {
  buk: { name: '북', key: 1, cost: 45, hit: 9, area: 2, reach: 3.3, rest: .85, color: '#d2502c', say: '쿵! 둘레를 때리고 밀어내요', top: '셋째 단계: 잠깐 멈춰 세워요' },
  kk: { name: '꽹과리', key: 2, cost: 70, hit: 15, area: 4.2, reach: 2.9, rest: 1, color: '#e9a92c', say: '번개! 셋을 골라 쳐요. 나는 적도 맞아요', top: '셋째 단계: 번개 여섯 줄기' },
  rock: { name: '메아리 바위', key: 3, cost: 40, hit: 0, area: 0, reach: 4.7, rest: .7, color: '#2a8f8a', say: '때리지 않고 소리를 키워 멀리 보내요', top: '셋째 단계: 솜에 묻히지 않아요' },
  jang: { name: '장구', key: 4, cost: 80, hit: 5, area: 2.4, reach: 3.1, rest: 1.5, color: '#4d8ea3', say: '비! 두 번 울려요. 젖으면 느려지고 번개에 약해요', top: '셋째 단계: 세 번 울려요' },
  pup: { name: '돌멍이', key: 5, cost: 100, hit: 24, area: 7, reach: 2.8, rest: 2.4, color: '#6b7384', say: '데굴데굴! 길을 거슬러 굴러 들이받아요', top: '셋째 단계: 두 마리가 굴러요' },
  jing: { name: '징', key: 6, cost: 130, hit: 9, area: 3.2, reach: 5.2, rest: 3, color: '#5f7f54', say: '바람! 멀리 되밀고, 약해진 소리를 되살려요', top: '셋째 단계: 더 세게 되밀어요' },
  tae: { name: '태평소', key: 7, cost: 150, hit: 22, area: 6.5, reach: 3, rest: 1.9, color: '#c4642c', say: '긴 불길! 한 줄을 모두 태워요. 나는 적도 맞아요', top: '셋째 단계: 불길이 두 배로 굵어요' },
};
/** The crowd. hp, speed (tiles a second), pay, lamps it puts out, size on screen. */
window.CROWD = {
  meok: { name: '먹먹이', hp: 26, v: .95, pay: 5, bite: 1, k: .8 }, jae: { name: '재재', hp: 12, v: 1.75, pay: 3, bite: 1, k: .78 }, som: { name: '솜뭉치', hp: 46, v: .72, pay: 8, bite: 1, k: .85, tip: '솜뭉치 곁의 악기는 소리가 묻혀 울리지 않아요.' },
  dol: { name: '돌껍데기', hp: 44, v: .66, pay: 9, bite: 2, k: .88, tip: '돌껍데기에는 세 번 넘게 건너온 소리만 통해요.' }, kkul: { name: '꿀꺽이', hp: 100, v: .74, pay: 14, bite: 2, k: .92, tip: '꿀꺽이는 가까운 악기를 삼켜 잠시 못 울리게 해요.' },
  moth: { name: '밤나방', hp: 24, v: 1.05, pay: 6, bite: 1, k: .8, air: 1, tip: '밤나방은 길을 무시하고 날아와요. 꽹과리와 태평소만 닿아요.' }, geum: { name: '금빛 먹먹이', hp: 46, v: 1.35, pay: 30, bite: 0, k: .95, tip: '금빛 먹먹이가 옛 소리를 품고 달아나요! 새기 전에 채우세요.' },
  king: { name: '뿔관 먹먹이', hp: 620, v: .42, pay: 80, bite: 10, k: 1.35, boss: 1, tip: '우두머리는 재재를 불러내요.' }, bsom: { name: '솜 할미', hp: 900, v: .4, pay: 90, bite: 10, k: 1.45, boss: 1, tip: '솜 할미 둘레는 모두 묻혀요. 비로 적시면 솜이 가라앉아요.' }, bdol: { name: '돌뿔 대장', hp: 900, v: .36, pay: 100, bite: 10, k: 1.45, boss: 1, tip: '다섯 번 넘게 건너온 소리만 통해요. 발을 구르면 악기가 멈춰요.' },
  bkkul: { name: '꿀꺽 대왕', hp: 1500, v: .38, pay: 110, bite: 10, k: 1.7, boss: 1, tip: '꿀꺽 대왕은 악기를 차례로 삼켜요.' }, bmoth: { name: '나방 여왕', hp: 1000, v: .42, pay: 120, bite: 10, k: 1.6, boss: 1, air: 1, tip: '나방 여왕은 하늘에서 새끼를 뿌려요.' }, goyo: { name: '고요', hp: 4600, v: .3, pay: 0, bite: 99, k: 1.15, boss: 1 },
};
