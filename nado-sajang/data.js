// PROTOTYPE - NOT FOR PRODUCTION
// Question: 어떤 업종이든 회사 하나를 진짜처럼 굴리는 일이 40분기 내내 "한 분기만 더"를 부르는가?
// Date: 2026-12-27
// Content: industries, regions, commodities, technology, executives, projects, policies.
'use strict';
const SEASONS = ['봄', '여름', '가을', '겨울'];
// size: market against home · log: logistics, tar: tariff, share of revenue · fee: entry, times k · st: company stage
const REGIONS = {
  kr:   { name: '한국', size: 1, log: .01, tar: 0, fee: 0, st: 0 },
  asia: { name: '일본·동남아', size: 1.7, log: .04, tar: .03, fee: 1.2, st: 1 },
  cn:   { name: '중국', size: 2.5, log: .05, tar: .08, fee: 2.4, st: 1 },
  na:   { name: '북미', size: 3.2, log: .07, tar: .05, fee: 4, st: 2 },
  eu:   { name: '유럽', size: 2.6, log: .07, tar: .06, fee: 3.4, st: 2 },
};
const COMMO = { chip: '반도체', metal: '금속', oil: '에너지', agri: '농산물', cloth: '섬유', chem: '화학원료', trip: '항공·숙박', media: '제작비' };
// segs: [name, share, taste for the four attributes, price sense, price they expect (x p0), growth a year]
// k: 만원 a first quarter earns · p0: a mid-range price · mat/lp/lr/ls: materials, makers', researchers', sellers' pay as a share of revenue
// stock: goods can be stored · spoil: value lost a week in storage · dev: development length · life: appeal lost a quarter
const INDS = {
  cafe: { name: '카페·외식', firm: '커피', tag: '작게 시작해 빠르게 크는 업종. 매장이 곧 매출입니다.', hard: 1, k: 42000, p0: .65, unit: '잔', noun: '메뉴', line: '매장', maker: '매장 직원', stock: false, mat: .36, lp: .2, lr: .04, ls: .04, dev: .6, life: .035, ar: 0,
    attrs: ['맛', '분위기', '속도', '건강함'], tiers: ['가성비', '스탠다드', '스페셜티'], mats: { agri: .8, oil: .2 }, sea: [1, 1.12, .98, .92],
    segs: [['직장인', .36, [.3, .1, .45, .15], 2.4, .85, .01], ['대학생', .24, [.35, .35, .2, .1], 2.8, .7, 0], ['미식가', .16, [.6, .25, .05, .1], 1.3, 1.6, .04], ['건강족', .24, [.2, .1, .15, .55], 1.8, 1.15, .07]],
    names: ['골목 라떼', '새벽 콜드브루', '제철 과일차', '흑임자 크림', '반반 샌드위치', '구름 말차'], rivals: ['달빛다방', '큰컵커피', '모닝벨', '로스터리온'], tech: ['블렌딩 연구소', '저온 추출', '제철 원료 가공', '향미 분석', '맞춤 레시피 AI'] },
  travel: { name: '여행사', firm: '투어', tag: '계절과 유행을 타는 서비스업. 재고 부담이 없습니다.', hard: 1, k: 60000, p0: 85, unit: '명', noun: '패키지', line: '상담팀', maker: '상담·가이드', stock: false, mat: .56, lp: .12, lr: .05, ls: .06, dev: .55, life: .045, ar: 0,
    attrs: ['휴양', '미식', '문화', '모험'], tiers: ['실속', '스탠다드', '프리미엄'], mats: { trip: .75, oil: .25 }, sea: [1.05, 1.3, 1, .75],
    segs: [['청년', .3, [.15, .3, .2, .35], 2.6, .7, .02], ['커플', .24, [.4, .3, .2, .1], 1.8, 1.1, .01], ['가족', .26, [.45, .2, .15, .2], 2.3, .95, 0], ['시니어', .2, [.3, .15, .45, .1], 1.4, 1.5, .06]],
    names: ['제주 느린 산책', '오사카 먹방 2박', '다낭 풀빌라', '삿포로 눈꽃', '로마 골목 수업', '아이슬란드 오로라'], rivals: ['날개투어', '지구한바퀴', '온누리여행', '바람길'], tech: ['동선 설계', '현지 직계약', '취향 추천', '실시간 일정', 'AI 여행 비서'] },
  fashion: { name: '패션', firm: '어패럴', tag: '유행이 전부. 안 팔린 옷은 금세 짐이 됩니다.', hard: 2, k: 90000, p0: 9, unit: '벌', noun: '컬렉션', line: '봉제 라인', maker: '생산직', stock: true, spoil: .018, mat: .36, lp: .13, lr: .06, ls: .07, dev: .55, life: .07, ar: 3,
    attrs: ['디자인', '소재', '편안함', '희소성'], tiers: ['베이직', '컨템퍼러리', '디자이너'], mats: { cloth: .8, chem: .2 }, sea: [1.05, .85, 1.2, 1.05],
    segs: [['10·20대', .34, [.45, .1, .15, .3], 2.4, .7, .02], ['직장인', .3, [.3, .3, .3, .1], 1.9, 1.1, 0], ['운동족', .2, [.15, .3, .5, .05], 1.9, 1, .06], ['멋쟁이', .16, [.4, .25, .05, .3], 1.1, 1.9, .03]],
    names: ['초여름 린넨', '도시 바람막이', '느슨한 셋업', '한밤 데님', '구름 니트', '첫눈 코트'], rivals: ['실과바늘', '모노하우스', '바스락', '아뜰리에민'], tech: ['패턴 데이터', '기능성 원단', '3D 재단', '유행 예측', '주문 제작 시스템'] },
  game: { name: '게임·앱', firm: '소프트', tag: '연구원이 전부. 하나만 터지면 이익률이 어마어마합니다.', hard: 2, k: 80000, p0: 3.2, unit: '건', noun: '게임', line: '서버군', maker: '운영팀', stock: false, mat: .13, lp: .07, lr: .3, ls: .06, dev: 1.35, life: .085, ar: 4,
    attrs: ['재미', '그래픽', '안정성', '이야기'], tiers: ['캐주얼', '미드코어', '대작'], mats: { media: .6, chip: .2, oil: .2 }, sea: [.95, 1.1, .92, 1.15],
    segs: [['가벼운 이용자', .38, [.45, .15, .35, .05], 2.7, .6, .02], ['열혈 게이머', .24, [.4, .3, .2, .1], 1.4, 1.5, .02], ['이야기꾼', .18, [.2, .25, .1, .45], 1.6, 1.3, .04], ['경쟁파', .2, [.45, .15, .4, 0], 1.8, 1.1, .05]],
    names: ['도깨비 배달부', '별똥별 기사단', '냥이 온천', '끝없는 골목', '심해 등대', '왕국 재건기'], rivals: ['픽셀곰', '붉은여우게임즈', '주사위공방', '달토끼스튜디오'], tech: ['자체 엔진', '물리 효과', '글로벌 서버', '캐릭터 AI', '세계 생성 AI'] },
  ent: { name: '엔터테인먼트', firm: '엔터', tag: '팬덤이 재산. 스캔들 한 번에 휘청입니다.', hard: 2, k: 100000, p0: 4.5, unit: '장', noun: '아티스트', line: '제작팀', maker: '제작진', stock: false, mat: .26, lp: .14, lr: .15, ls: .07, dev: 1.1, life: .065, ar: 4,
    attrs: ['음악', '퍼포먼스', '비주얼', '소통'], tiers: ['신인', '주력', '글로벌'], mats: { media: .8, oil: .2 }, sea: [1, 1.12, .95, 1.1],
    segs: [['팬덤', .32, [.2, .25, .25, .3], 1.1, 1.5, .04], ['대중', .36, [.55, .2, .15, .1], 2.4, .75, 0], ['퍼포먼스 팬', .16, [.15, .6, .2, .05], 1.6, 1.2, .05], ['예능 시청자', .16, [.1, .15, .25, .5], 2, .9, .03]],
    names: ['일곱밤', '루미나인', '소년우체국', '민트쇼크', '달의뒷면', '오프비트'], rivals: ['은하수엔터', '파란새벽기획', '하늘무대', '더킥'], tech: ['트레이닝 센터', '작곡 캠프', '팬 플랫폼', '가상 콘서트', 'AI 프로듀싱'] },
  bio: { name: '바이오·제약', firm: '바이오', tag: '개발은 길고 규제는 까다롭지만, 한번 나오면 오래 팔립니다.', hard: 3, k: 240000, p0: 7, unit: '갑', noun: '신약', line: '생산 설비', maker: '생산직', stock: true, spoil: .003, mat: .2, lp: .11, lr: .25, ls: .08, dev: 1.9, life: .018, ar: 6,
    attrs: ['효능', '안전성', '복용 편의', '지속성'], tiers: ['일반약', '전문약', '혁신신약'], mats: { chem: .85, oil: .15 }, sea: [1, .92, 1, 1.12],
    segs: [['병원', .38, [.45, .4, .05, .1], 1.2, 1.35, .03], ['약국', .32, [.3, .3, .3, .1], 2.2, .75, 0], ['만성질환자', .2, [.25, .25, .15, .35], 1.6, 1.1, .06], ['예방·관리', .1, [.2, .35, .35, .1], 2, .9, .09]],
    names: ['편안정', '리브큐어', '하루한알', '세이프론', '메디온', '오래핀'], rivals: ['청솔제약', '해오름바이오', '바른생명', '온케어'], tech: ['후보물질 탐색', '제형 기술', '임상 설계', '항체 플랫폼', 'AI 신약 설계'] },
  elec: { name: '전자·스마트기기', firm: '전자', tag: '기술 경쟁이 치열한 제조업. 재고와 부품값이 관건입니다.', hard: 3, k: 320000, p0: 58, unit: '대', noun: '제품', line: '조립 라인', maker: '생산직', stock: true, spoil: .008, mat: .47, lp: .1, lr: .09, ls: .05, dev: 1, life: .06, ar: 5,
    attrs: ['성능', '디자인', '배터리', '카메라'], tiers: ['보급형', '주력형', '플래그십'], mats: { chip: .6, metal: .25, chem: .15 }, sea: [.95, .9, 1.02, 1.2],
    segs: [['실속파', .36, [.3, .1, .45, .15], 2.8, .65, .02], ['직장인', .28, [.4, .25, .25, .1], 1.9, 1.1, 0], ['사진광', .2, [.15, .25, .1, .5], 1.6, 1.3, .04], ['얼리어답터', .16, [.5, .25, .1, .15], 1.1, 1.85, .03]],
    names: ['나래 원', '온빛 패드', '도담 워치', '새벽 폰', '모아 에어', '결 프로'], rivals: ['별무리전자', '큰솔테크', '노바웨이브', '라온모바일'], tech: ['저전력 회로', '접히는 화면', '초고속 충전', '이미지 AI', '온디바이스 AI'] },
  ev: { name: '전기차', firm: '모터스', tag: '돈이 가장 많이 드는 업종. 규모를 키워야 살아남습니다.', hard: 3, k: 900000, p0: 3900, unit: '대', noun: '차종', line: '조립 라인', maker: '생산직', stock: true, spoil: .003, mat: .55, lp: .1, lr: .08, ls: .04, dev: 1.45, life: .035, ar: 4,
    attrs: ['주행거리', '성능', '안전', '디자인'], tiers: ['소형', '중형', '고급형'], mats: { metal: .5, chem: .25, chip: .25 }, sea: [1.05, .98, 1.05, .92],
    segs: [['첫차 구매자', .32, [.35, .1, .3, .25], 2.6, .7, .05], ['가족', .32, [.3, .1, .45, .15], 2, 1.05, .04], ['사업자', .18, [.55, .1, .25, .1], 2.3, .9, .07], ['고급차 고객', .18, [.15, .4, .15, .3], 1.1, 1.9, .05]],
    names: ['마실', '온길 5', '바람결', '산들 밴', '하늬 GT', '너울'], rivals: ['번개자동차', '한강모빌', '볼트라인', '미르모터스'], tech: ['고밀도 배터리', '일체형 차체', '자율주행 보조', '전고체 배터리', '완전 자율주행'] },
};
const SYNERGY = [['elec', 'ev', '부품과 회로 기술 공유'], ['game', 'ent', '캐릭터와 음악 공유'], ['cafe', 'travel', '휴가지 매장'], ['fashion', 'ent', '스타 협업 상품'], ['bio', 'cafe', '건강 원료 공동 개발'], ['game', 'elec', '전용 게임 기기']];
const TIER = { price: [.62, 1, 1.75], mat: [.62, 1, 1.62], load: [.75, 1, 1.5], dev: [.7, 1, 1.6], score: [.84, 1, 1.24] };
const COMMODITY_KEYS = Object.keys(COMMO);

// ---- Technology tree: five branches, five levels ------------------------------------------------
const TREE = {
  prod: { name: '제품 기술', by: 'cto', lv: null, fx: '제품 점수 7% 상승' },
  proc: { name: '공정 혁신', by: 'coo', lv: ['표준 작업서', '실시간 품질 검사', '린 생산', '디지털 트윈', '무결점 공정'], fx: '재료비 3% 절감, 불량 감소' },
  auto: { name: '자동화', by: 'coo', lv: ['업무 자동화', '로봇 팔', '무인 운반', '스마트 관제', '완전 자동화'], fx: '필요한 생산 인력 9% 감소' },
  data: { name: '데이터·AI', by: 'cio', lv: ['매출 데이터 창고', '수요 예측', '광고 최적화', '고객 추천', '경영 AI'], fx: '광고 효과 12%, 예측 정확도 상승' },
  green: { name: '친환경', by: 'cmo', lv: ['에너지 절감', '재생 원료', '탄소 측정', '재생에너지 전환', '탄소 중립'], fx: 'ESG 9점, 운영비 3% 절감' },
};

// ---- Executives --------------------------------------------------------------------------------
const EXECS = {
  cfo: { en: 'CFO', name: '재무', cap: 'fin', does: '이자를 낮추고 대출 한도를 늘립니다' },
  cho: { en: 'CHO', name: '인사', cap: 'hr', does: '사기와 채용 속도를 올리고 퇴사를 줄입니다' },
  cmo: { en: 'CMO', name: '마케팅', cap: 'mkt', does: '같은 광고비로 더 많은 고객에게 닿습니다' },
  cto: { en: 'CTO', name: '기술', cap: 'tech', does: '연구와 신제품 개발이 빨라집니다' },
  cio: { en: 'CIO', name: '정보', cap: 'info', does: '수요 예측이 정확해지고 보안 사고가 줄어듭니다' },
  coo: { en: 'COO', name: '운영', cap: 'ops', does: '생산량이 늘고 불량이 줄어듭니다' },
};
const CAPS = Object.fromEntries(Object.entries(EXECS).map(([k, e]) => [e.cap, k]));
const STYLES = {
  bold: { name: '공격형', text: '프로젝트가 제때 끝나지만 부서 예산을 20% 더 씁니다' },
  careful: { name: '신중형', text: '부서 예산을 20% 아낍니다' },
  coach: { name: '육성형', text: '직원 사기를 올립니다' },
  expert: { name: '전문가형', text: '부서 역량이 더 빨리 쌓입니다' },
};
// jobs the CEO can hand over
const DUTIES = {
  prod: { by: 'coo', name: '생산 계획', text: '팔릴 만큼 만들고 재고를 맞춥니다' },
  buy: { by: 'coo', name: '원자재 구매', text: '값이 쌀 때 더 사 둡니다' },
  hire: { by: 'cho', name: '채용', text: '일감에 맞춰 사람을 뽑습니다' },
  mkt: { by: 'cmo', name: '광고 예산', text: '성장 단계에 맞춰 예산을 정합니다' },
  price: { by: 'cmo', name: '가격 조정', text: '재고와 경쟁사를 보고 가격을 바꿉니다' },
};
const STAGES = [{ name: '스타트업', need: '' }, { name: '중소기업', need: '한국 밖 진출, 기업공개, 경쟁사 투자' }, { name: '중견기업', need: '신사업 진출, 북미와 유럽' }, { name: '대기업', need: '사업부 3개' }, { name: '글로벌 그룹', need: '정상에 오른 회사' }];
const GRADES = ['버텨 낸 가게', '단단한 중소기업', '이름난 중견기업', '재계의 대기업', '세계를 움직이는 그룹'];
const SEATS = [3, 5, 6, 6, 6];
const POLICIES = {
  growth: { name: '성장 우선', text: '광고 효과 20% 증가, 부서 예산 20% 증가', ad: 1.2, dept: 1.2 },
  lean: { name: '내실 경영', text: '임원 급여와 부서 예산 20% 절감, 운영비 10% 절감', dept: .8, pay: .8, over: .9 },
  quality: { name: '고객 만족 제일', text: '불량 30% 감소, 브랜드가 빨리 오름, 재료비 2% 증가', def: .7, brand: 6, mat: 1.02 },
  talent: { name: '사람과 기술 투자', text: '연구 속도 15% 증가, 부서 역량이 40% 빨리 쌓임, 급여 3% 증가', rd: 1.15, cap: 1.4, wage: 1.03 },
};
// cost: share of company size · q: quarters · perm: lasting effects
const PROJECTS = {
  erp: { by: 'cio', name: '통합 전산망', cost: .1, q: 2, text: '운영비 8% 절감', perm: { over: -.08 } },
  brand: { by: 'cmo', name: '브랜드 새 단장', cost: .1, q: 2, text: '모든 시장의 브랜드 8점 상승, 광고 효과 10% 증가', perm: { ad: .1 }, fx: { br: 8 } },
  academy: { by: 'cho', name: '사내 아카데미', cost: .08, q: 2, text: '직원 숙련이 두 배로 빨리 늘고 사기 10 상승', perm: { grow: 1 }, fx: { morale: 10 } },
  chain: { by: 'coo', name: '공급망 다변화', cost: .12, q: 3, text: '재료비 4% 절감, 공급 충격 절반', perm: { mat: -.04, shock: -.5 } },
  credit: { by: 'cfo', name: '신용등급 관리', cost: .05, q: 2, text: '대출 한도 40% 증가, 이자율 0.8%p 인하', perm: { lim: .4, rate: -.008 } },
  lab: { by: 'cto', name: '중앙 연구소', cost: .18, q: 3, text: '연구와 개발 속도 20% 증가', perm: { rd: .2 } },
  crm: { by: 'cio', name: '고객 데이터 센터', cost: .16, q: 3, need: 'erp', text: '판매 8% 증가', perm: { dem: .08 } },
  star: { by: 'cmo', name: '글로벌 광고 모델', cost: .2, q: 2, need: 'brand', text: '모든 시장의 브랜드 10점 상승, 판매 6% 증가', perm: { dem: .06 }, fx: { br: 10 } },
  stock: { by: 'cho', name: '스톡옵션 제도', cost: .1, q: 2, need: 'academy', text: '사기 12, 임원 신뢰 25 상승, 퇴사 30% 감소', perm: { quit: -.3 }, fx: { morale: 12, loy: 25 } },
  smart: { by: 'coo', name: '스마트 생산 체계', cost: .24, q: 3, need: 'chain', text: '생산량 15% 증가, 불량 25% 감소', perm: { cap: .15, def: -.25 } },
  moon: { by: 'cto', name: '문샷 프로젝트', cost: .35, q: 4, need: 'lab', text: '모든 사업부의 기술력 12% 상승', fx: { tech: .12 } },
  holding: { by: 'cfo', name: '지주회사 전환', cost: .15, q: 3, need: 'credit', stage: 3, text: '세율 3%p 인하, 신사업 비용 30% 절감', perm: { tax: -.03, newbiz: -.3 } },
};
const LAST = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권'];
const FIRST = ['하늘', '지우', '도윤', '서연', '민재', '가람', '은별', '태오', '보라', '시원', '유진', '다온', '해솔', '준호', '나래', '이든', '소라', '현우'];
const RATINGS = ['CCC', 'B', 'BB', 'BBB', 'A', 'AA', 'AAA'];
const RSTYLE = { price: '저가 공세', tech: '기술 우선', brand: '브랜드 우선', copy: '빠른 추격' };
