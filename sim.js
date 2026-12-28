/* Sol Zero – Spiellogik. Läuft ohne Browser, damit ganze Partien automatisch getestet werden können. */
export let S = 640, HN = 513, N = 256, SG = 32; // Kantenlänge; ältere Spielstände laufen weiter auf 320
export const HS = 1.25, C = 2.5, SC = 20, HZ = 10, DT = 1 / HZ;
function setDim(q) { S = q; HN = q / HS + 1; N = q / C; SG = q / SC; for (const n of NB) n[3] = n[1] * N + n[0]; START0 = q > 800 ? [150, 806] : q > 400 ? [118, 522] : [66, 254]; HIVE0 = q > 800 ? [836, 124] : q > 400 ? [548, 92] : [254, 64]; }
export const SOL = 270, DAYF = .64; // Länge eines Sols in Sekunden, Anteil des Tages
export const RES = ['metal', 'silicon', 'water', 'rare'], GOODS = ['fuel', 'steel', 'poly', 'chips'];
export const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ---------- Daten ---------- */
export const BLD = {
  lander: { n: '착륙선', d: '당신의 우주선이자 AI의 본체. 융합로는 항상 돌아가지만 콜로니 전체를 감당할 수는 없습니다. 이 배가 무너지면 임무도 끝입니다.', hp: 1800, r: 5.4, link: 24, gen: 12, sig: 64, cpu: 14, cap: 1000, vis: 34, chg: 1, light: 22 },
  solar: { n: '태양광 어레이', d: '해가 떠 있는 동안은 공짜 전력. 휴머노이드나 지나가는 회오리바람이 닦아줄 때까지 먼지가 쌓입니다.', c: { metal: 35, silicon: 30 }, t: 10, hp: 160, r: 3, link: 15, sun: 11, vis: 10, cat: 'Power' },
  wind: { n: '풍력 터빈', d: '화성 대기의 밀도는 지구의 1퍼센트. 바람이 잔잔하면 큰 날개도 거의 못 뽑지만, 먼지 폭풍이 오면 열 배를 뽑습니다.', c: { metal: 60, silicon: 15 }, t: 13, hp: 180, r: 1.7, link: 15, wind: 6, vis: 12, noise: 1, cat: 'Power' },
  battery: { n: '배터리 뱅크', d: '1000유닛을 저장합니다. 낮에 채우고 밤에 씁니다.', c: { metal: 45, silicon: 30 }, t: 10, hp: 200, r: 2.2, link: 15, cap: 1000, vis: 9, light: 6, cat: 'Power' },
  reactor: { n: '핵분열 원자로', d: '어떤 날씨에도 일정한 출력. 폐열로 콜로니를 덥히기도 합니다.', c: { metal: 240, silicon: 120, rare: 60 }, t: 45, hp: 500, r: 3.6, link: 18, gen: 48, warm: .25, vis: 12, light: 9, noise: 1, req: 'fission', cat: 'Power' },
  fusion: { n: '핵융합 원자로', d: '병에 담은 별. 지구에서 보낸 코어로 돌아갑니다. 이제 콜로니는 전력이 마르지 않습니다.', c: { metal: 500, steel: 450, rare: 400, chips: 250 }, t: 60, hp: 900, r: 5, link: 24, gen: 130, warm: .45, vis: 16, light: 16, req: 'fusion', cat: 'Power' },
  depot: { n: '저장 야드', d: '모든 자재는 여기로 모입니다. 저장 야드에 있는 것만 쓸 수 있습니다. 먼 광맥 근처에 하나 더 지으세요.', c: { metal: 60, silicon: 10 }, t: 14, hp: 520, r: 4.4, link: 20, use: .5, drop: 1, chg: 1, vis: 18, light: 14, cat: 'Industry' },
  drill: { n: '시추 장비', d: '전력이 있는 한 스스로 캡니다. 통을 채우면 로버가 광석을 저장 야드로 나릅니다.', c: { metal: 90, silicon: 25 }, t: 18, hp: 320, r: 2.6, link: 15, use: 4, vis: 12, light: 8, noise: 3, cat: 'Industry' },
  works: { n: '기계 공장', d: '새 로봇을 만들고 고장난 로봇을 고칩니다. 콜로니의 심장.', c: { metal: 130, silicon: 60 }, t: 26, hp: 700, r: 4.8, link: 18, use: .6, chg: 1, vis: 18, light: 16, noise: 1, cat: 'Industry' },
  fuel: { n: '연료 공장', d: '사바티에 공정: 물과 대기 중 이산화탄소로 메탄과 산소를 만듭니다. 귀환 연료는 지구가 아니라 여기서 만듭니다.', c: { metal: 120, silicon: 60 }, t: 24, hp: 380, r: 3.4, link: 16, use: 6, vis: 12, light: 10, make: ['fuel', .35, { water: .25 }], cat: 'Industry' },
  steel: { n: '제철소', d: '산화철을 녹이고 탄소는 공기에서 가져옵니다. 돔보다 큰 구조물에는 모두 강철이 듭니다.', c: { metal: 180, silicon: 60 }, t: 30, hp: 600, r: 4.2, link: 16, use: 9, noise: 1, vis: 12, light: 13, make: ['steel', .6, { metal: .85 }], cat: 'Industry' },
  poly: { n: '폴리머 공장', d: '메탄을 플라스틱으로 바꿉니다. 실링, 배관, 의복.', c: { metal: 120, silicon: 80, steel: 20 }, t: 28, hp: 400, r: 3.4, link: 16, use: 6, vis: 12, light: 10, make: ['poly', .45, { fuel: .3, water: .08 }], cat: 'Industry' },
  chips: { n: '전자 부품 공장', d: '칩과 센서를 만드는 클린룸. 보급에 기대지 않게 해줍니다.', c: { metal: 160, silicon: 160, steel: 60, poly: 30 }, t: 36, hp: 420, r: 3.8, link: 16, use: 9, vis: 12, light: 11, make: ['chips', .32, { silicon: .6, rare: .05, poly: .1 }], cat: 'Industry' },
  data: { n: '데이터 센터', d: 'AI가 모든 움직임을 조종합니다. 센터 하나가 기계 14대분의 연산을 더합니다.', c: { metal: 80, silicon: 110 }, t: 24, hp: 340, r: 3.4, link: 16, use: 6, cpu: 14, vis: 10, light: 9, req: '@works', cat: 'Network' },
  relay: { n: '신호 중계기', d: 'AI 신호를 증폭합니다. 자체 소형 패널로 돌아가 멀리도 닿습니다. 신호를 잃은 로봇은 스스로 돌아옵니다.', c: { metal: 30, silicon: 25 }, t: 9, hp: 140, r: 1.2, link: 12, gen: .4, use: .4, sig: 60, vis: 18, light: 5, cat: 'Network' },
  lab: { n: '로봇 공학 연구소', d: '더 나은 전지, 공구, 광학, 대형 기계를 연구합니다.', c: { metal: 120, silicon: 110 }, t: 26, hp: 420, r: 3.6, link: 16, use: .6, vis: 14, light: 11, req: '@works', cat: 'Industry' },
  mast: { n: '조명 타워', d: '전력망을 멀리까지 잇고 지면을 밝힙니다. 케시는 빛 속에서 느리고 약해집니다.', c: { metal: 20, silicon: 8 }, t: 5, hp: 110, r: .9, link: 30, use: .5, vis: 20, light: 24, cat: 'Network' },
  turret: { n: '경비 포탑', d: '사거리 안의 케시를 스스로 쏩니다. 자체 배터리로 60발을 쏘고 전력망에서 충전합니다.', c: { metal: 65, silicon: 40 }, t: 14, hp: 460, r: 1.6, link: 24, use: .5, vis: 23, light: 7, dmg: 17, rng: 19, cd: .7, shot: 3, cat: 'Defense' },
  wall: { n: '방어벽', d: '모서리를 따라 선을 그으세요. 고리를 닫으면 케시와 먼지를 막고 기계 폐열이 안에 남습니다. 아군 로봇이 지나갈 때는 벽이 땅으로 내려갑니다.', c: { metal: 10, silicon: 2 }, t: 5, hp: 950, r: 1, vis: 0, cat: 'Defense' },
  dish: { n: '지구 안테나', d: '지구와의 연결을 엽니다. 보급 포드를 요청하고, 마지막에는 승무원을 부를 수 있습니다.', c: { metal: 160, silicon: 140, rare: 15 }, t: 32, hp: 360, r: 3.4, link: 16, use: 3, sig: 80, vis: 16, light: 8, cat: 'Network' },
  oxygen: { n: '산소 공장', d: '물을 분해해 승무원이 마실 공기를 만듭니다.', c: { metal: 110, silicon: 60 }, t: 24, hp: 380, r: 3.2, link: 16, use: 5, vis: 12, light: 9, cat: 'Colony' },
  green: { n: '온실', d: '식량을 재배합니다. 온도와 빛을 위한 전력, 그리고 약간의 물이 필요합니다.', c: { metal: 90, silicon: 90, water: 40 }, t: 26, hp: 300, r: 5.6, link: 16, use: 4, vis: 12, light: 12, cat: 'Colony' },
  dome: { n: '거주 돔', d: '유리 아래 압력 도시. 집과 나무, 첫 사람들을 위한 광장이 있습니다.', home: 14, c: { metal: 230, silicon: 210, water: 50 }, t: 48, hp: 500, r: 10, link: 18, use: 2, vis: 14, light: 24, cat: 'Colony' },
  quarter: { n: '주거 구역', d: '2미터 표토 아래에 찍어 올린 아치 구조. 흙이 우주 방사선을 막아줍니다.', c: { metal: 120, silicon: 80, steel: 30 }, t: 32, hp: 700, r: 6.6, link: 18, use: 3, home: 28, vis: 12, light: 13, cat: 'Colony' },
  clinic: { n: '의료소', d: '저중력은 뼈와 심장에 혹독합니다. 80명을 돌봅니다.', c: { metal: 90, silicon: 90, steel: 20 }, t: 26, hp: 400, r: 3.3, link: 16, use: 3, serve: ['health', 80], vis: 12, light: 12, cat: 'Colony' },
  park: { n: '바이오돔', d: '유리 아래 나무와 잔디, 연못. 80명이 지구를 떠올리러 옵니다.', c: { silicon: 140, steel: 40, water: 80 }, t: 34, hp: 420, r: 9, link: 18, use: 4, serve: ['green', 80], vis: 12, light: 15, cat: 'Colony' },
  uni: { n: '아카데미', d: '250명을 가르치고 연구 속도를 두 배로 올리며, 케시를 조금씩 이해해 갑니다.', c: { metal: 160, silicon: 160, steel: 60, poly: 40 }, t: 40, hp: 520, r: 8, link: 18, use: 5, serve: ['school', 250], vis: 14, light: 24, cat: 'Colony' },
  arco: { n: '아콜로지', d: '거대한 돔 아래 계단식 타워. 90명의 주거, 정원, 작업장.', c: { silicon: 240, steel: 160, poly: 80, chips: 20 }, t: 55, hp: 1200, r: 12, link: 22, use: 9, home: 90, vis: 18, light: 32, cat: 'Colony' },
  hall: { n: '시청', d: '콜로니가 자기 법을 가진 공동체가 되는 곳. 세무과도 있습니다.', c: { steel: 150, poly: 120, chips: 80 }, t: 55, hp: 1000, r: 7.5, link: 22, use: 5, vis: 18, light: 20, cat: 'Colony' },
  pad: { n: '착륙 패드', d: '첫 사람들이 화성에 발을 딛을 자리.', c: { metal: 180, silicon: 40 }, t: 30, hp: 900, r: 6.2, link: 18, use: .5, vis: 14, light: 14, flat: 1, cat: 'Colony' },
  port: { n: '로켓 기지', d: '화성에서 만든 연료로 지구를 왕복합니다. 두 행성이 정렬하는 발사 창에서만 가능합니다.', c: { metal: 260, silicon: 160, steel: 50, rare: 40 }, t: 50, hp: 800, r: 5.6, link: 20, use: 5, vis: 18, light: 17, req: 'rocketry', cat: 'Colony' },
  hive: { n: '케시 첨탑', d: '따뜻하고 젖은 암반까지 깊이 뻗어 있습니다. 케시는 이 첨탑으로 모든 진동을 느낍니다.', hp: 2200, r: 5.4, foe: 1, vis: 0 },
  nest: { n: '케시 둥지', d: '어린 군체. 전력 한 와트 없이 전투원을 길러냅니다.', hp: 800, r: 3.4, foe: 1, vis: 0 },
};
const LVS = { reactor: 3, fusion: 6, lab: 2, dish: 3, oxygen: 3, green: 3, dome: 3, pad: 3, fuel: 3, steel: 4, poly: 4, quarter: 4, clinic: 4, park: 4, port: 4, chips: 5, uni: 5, arco: 5, hall: 6 }; for (const k in LVS) BLD[k].lv = LVS[k];
const HEAT = { dome: 1, green: 1.2, quarter: .9, clinic: .8, park: 1.1, uni: .8, arco: .8, hall: .7, oxygen: .5, lab: .3, works: .2, data: -.35 }; for (const k in HEAT) BLD[k].heat = HEAT[k];
export const LEVEL = [null, ['착륙 지점', '우주선 하나, 로봇 몇 대, 그리고 2억 킬로미터 동안 아무것도 없습니다.'], ['전초 기지', '기계들이 자리를 잡았습니다. 이제 이들을 살리는 네트워크를 지으세요.'], ['기지', '사람을 맞을 준비. 화성에서 공기와 식량, 귀환 연료가 준비되면 지구가 승무원을 보냅니다.'], ['정착지', '이제 사람이 삽니다. 집과 의사, 그리고 무언가 초록인 것이 필요합니다.'], ['콜로니', '아이들이 태어납니다. 지구 없이도 서는 산업을 지으세요.'], ['도시', '마지막 단계: 지구 없이 살아가는 도시.']];
const UPG = ['solar', 'wind', 'battery', 'drill', 'data', 'relay', 'oxygen', 'green', 'fuel', 'steel', 'poly', 'chips', 'turret', 'works', 'quarter', 'clinic', 'park', 'mast', 'depot', 'wall']; for (const k of UPG) BLD[k].upg = 1;
export const MK = b => [1, 1.6, 2.4][(b.mk || 1) - 1], upCost = b => { const D = BLD[b.k], v = Object.values(D.c).reduce((a, x) => a + x, 0); return (b.mk || 1) === 1 ? { metal: Math.round(v * .5 / 5) * 5, steel: Math.max(5, Math.round(v * .14 / 5) * 5) } : { steel: Math.max(10, Math.round(v * .22 / 5) * 5), chips: Math.max(5, Math.round(v * .1 / 5) * 5) }; };
export const UNIT = {
  mule: { n: '휴머노이드', d: '두 손으로 파고 짓고 고칩니다. 조금은 나를 수도 있습니다.', c: { metal: 45, silicon: 25 }, t: 14, hp: 90, v: 4.6, r: .75, e: 380, vis: 15, carry: 8 },
  rover: { n: '로버', d: '콜로니의 트럭. 휴머노이드와 시추 장비가 캔 것을 모아 한 번에 60유닛씩 저장 야드로 나릅니다.', c: { metal: 60, silicon: 35 }, t: 15, hp: 150, v: 7.6, r: 1.35, e: 700, vis: 18, carry: 60 },
  sentinel: { n: '센티널', d: '레이저 워커. 전지가 버티는 동안 전선을 지킵니다.', c: { metal: 75, silicon: 40 }, t: 18, hp: 190, v: 5, r: 1.15, e: 480, vis: 20, dmg: 13, rng: 14, cd: .8, shot: .9 },
  volt: { n: '볼트', d: '굴러다니는 배터리. 주변 로봇을 충전하고 수리합니다.', c: { metal: 90, silicon: 70 }, t: 20, hp: 200, v: 4.8, r: 1.4, e: 1800, vis: 14, aura: 11 },
  lark: { n: '스카이라크', d: '소형 정찰 드론. 절벽을 넘어 지면을 스캔하고 암석 샘플을 가져옵니다.', c: { metal: 25, silicon: 40 }, t: 11, hp: 55, v: 11, r: .8, e: 640, vis: 25, fly: 1 },
  titan: { n: '타이탄', d: '쌍포를 단 중장 워커. 첨탑을 쪼개버립니다.', c: { metal: 260, silicon: 130, rare: 30 }, t: 42, hp: 950, v: 3.4, r: 2.1, e: 900, vis: 20, dmg: 60, rng: 17, cd: 1.7, shot: 2.6, splash: 3.4, req: 'robotics' },
  skitter: { n: '스키터', d: '규산염 껍질을 두른, 빠르고 수가 많은 개체. 지구 심해 미생물처럼 암석의 화학 에너지로 삽니다.', hp: 55, v: 7, r: .85, vis: 16, dmg: 7, rng: 1.6, cd: .7, foe: 1 },
  slinger: { n: '슬링어', d: '화산 유리 파편을 던집니다.', hp: 48, v: 5.4, r: .8, vis: 18, dmg: 9, rng: 12, cd: 1.5, foe: 1 },
  human: { n: 'Settler', d: '', hp: 50, v: 2.7, r: .4, vis: 0, npc: 1 },
  worm: { n: '샌드웜', d: '근육과 돌로 된 30미터. 진동을 따라가 노출된 것은 무엇이든 삼킵니다. 닫힌 벽의 기초는 부술 수 없습니다.', hp: 5200, v: 11, r: 3.4, vis: 0, foe: 1, dmg: 520, rng: 5 },
  brute: { n: '셸백', d: '살아있는 공성추.', hp: 520, v: 3.3, r: 1.9, vis: 16, dmg: 46, rng: 2.4, cd: 1.6, foe: 1 },
};
export const TECH = {
  cells: { n: '고밀도 전지', d: '로봇이 한 번 충전으로 60퍼센트 더 오래 움직입니다.', c: { metal: 60, silicon: 90 }, t: 40 },
  tools: { n: '다이아몬드 공구', d: '로봇과 시추 장비의 굴착이 40퍼센트 빨라집니다.', c: { metal: 110, silicon: 70, samples: 1 }, t: 45 },
  robotics: { n: '중장 로보틱스', d: '중장 워커 타이탄을 해금합니다.', c: { metal: 150, silicon: 120, samples: 2 }, t: 60 },
  optics: { n: '집속 광학', d: '모든 레이저 피해가 35퍼센트 증가합니다.', c: { metal: 90, silicon: 130, samples: 1 }, t: 50 },
  dampers: { n: '저소음 운용', d: '기계와 로봇의 소음이 절반으로 줄어듭니다. 케시가 더 늦게 알아채고, 샌드웜이 덜 오고 덜 덮칩니다.', c: { metal: 100, silicon: 60 }, t: 40 },
  coating: { n: '방진 패널', d: '태양광 출력이 25퍼센트 늘고 폭풍 속에서도 절반을 유지합니다.', c: { metal: 60, silicon: 140 }, t: 45 },
  rocketry: { n: '로켓 공학', d: '로켓 기지를 해금합니다.', c: { metal: 160, silicon: 160, rare: 20, samples: 2 }, t: 60 },
  fission: { n: '핵분열', d: '원자로를 해금합니다.', c: { metal: 120, silicon: 120, samples: 3 }, t: 60 },
};
export const DIFF = {
  peaceful: { n: '평화로움', d: '케시는 자기 영역만 지킵니다. 평화롭게 건설하세요.', hear: 1e12, raid: 0, grow: 0, hp: .8, guard: .6 },
  easy: { n: '쉬움', d: '당신을 찾는 데 오래 걸리고, 적은 수로 옵니다.', hear: 4200, raid: 3, grow: 1.3, hp: .85, guard: .8 },
  medium: { n: '보통', d: '소음이 그들을 부릅니다. 첫 습격 이후로는 매 밤이 승부입니다.', hear: 2300, raid: 4, grow: 2.4, hp: 1, guard: 1 },
  hard: { n: '어려움', d: '일찍 알아채고, 혼자 오지 않습니다.', hear: 1200, raid: 5, grow: 3.1, hp: 1.05, guard: 1.2 },
};
export const CPU = { mule: 1, rover: 1, lark: 1, sentinel: 1.5, volt: 1, titan: 4, turret: .5, drill: 1, works: 1, lab: 1 };
export const PACK = { people: ['정착민', '인구 +20'], goods: ['자재', '금속 +400, 규소 +350'], robots: ['로봇', '센티널 2, 로버 2'], cores: ['컴퓨터 코어', '함선 컴퓨터 +10'] };
export const DEP = { metal: 'Iron ore', silicon: 'Silica', water: 'Buried ice', rare: 'Rare earths' };

/* ---------- Rauschen ---------- */
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function vnoise(x, y, s) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), u), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) * 2 - 1; }
export function fbm(x, y, s, o = 4) { let a = .5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += vnoise(x, y, s + i * 17) * a; n += a; a *= .5; x = x * 2.03 + 11.7; y = y * 2.03 - 5.3; } return r / n; }
export let G = null, T = null;
const rnd = () => { G.rs = G.rs + 0x6D2B79F5 | 0; let t = Math.imul(G.rs ^ G.rs >>> 15, 1 | G.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);

/* ---------- Gelände ---------- */
export let START0 = [118, 522], HIVE0 = [548, 92];
function makeHeights(seed) {
  const H = new Float32Array(HN * HN), fx = hash(1, 2, seed) > .5, fz = hash(3, 4, seed) > .5, s = seed & 0xffff, cr = [];
  for (let i = 0; i < (S > 800 ? 360 : S > 400 ? 160 : 40) && cr.length < (S > 800 ? 66 : S > 400 ? 30 : 9); i++) { const x = 30 + hash(i, 7, s) * (S - 60), z = 30 + hash(i, 8, s) * (S - 60), r = 9 + hash(i, 9, s) ** 2 * 20; if (hyp(x - START0[0], z - START0[1]) < r + 44 || hyp(x - HIVE0[0], z - HIVE0[1]) < r + 26 || cr.some(c => hyp(c[0] - x, c[1] - z) < c[2] + r + 4)) continue; cr.push([x, z, r]); }
  const p1 = -62 + hash(5, 5, s) * 30, p2 = 48 + hash(6, 5, s) * 34, flat = (x, z, X, Z, r0, r1) => 1 - sstep(r0, r1, hyp(x - X, z - Z) + vnoise(x / 9, z / 9, s + 5) * 5);
  const big = S > 400, dk = S > 800 ? 1.45 : 1, dn = [S * .5 + (hash(8, 1, s) - .5) * 60, S * .56 + (hash(8, 2, s) - .5) * 50]; // Dünenmeer: Heimat der Sandwürmer
  const base = (x, z) => fbm(x / 95, z / 95, s, 3) * 11 + fbm(x / 30, z / 30, s + 3, 3) * 2.4;
  const hS = base(...START0) + 1, hH = base(...HIVE0) + 3;
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
    let x = i * HS, z = j * HS; if (fx) x = S - x; if (fz) z = S - z;
    let h = base(x, z); const m = fbm(x / 58 + 31, z / 58, s + 9, 3) + vnoise(x / 11, z / 11, s + 4) * .045;
    h += sstep(.2, .255, m) * 8.5 + sstep(.4, .45, m) * 7;
    for (const c of cr) { const R = c[2] * 1.7; if (Math.abs(x - c[0]) > R || Math.abs(z - c[1]) > R) continue; const d = hyp(x - c[0], z - c[1]) / c[2]; if (d < 1.7) h += d < 1 ? c[2] * (-.26 + .36 * d ** 3.2) : c[2] * .1 * (1 - sstep(1, 1.7, d)); }
    // Canyon quer über die Karte, mit zwei Landbrücken
    const al = (x + z - S) / Math.SQRT2, ac = (x - z) / Math.SQRT2 + fbm(al / 46, 3.3, s + 21, 3) * 30; if (Math.abs(ac) < 22) { const w = 9 + vnoise(al / 18, 7, s) * 3, ps = Math.max(1 - sstep(7, 13, Math.abs(al - p1)), 1 - sstep(7, 13, Math.abs(al - p2)), big ? 1 - sstep(8, 14, Math.abs(al - p2 - 118)) : 0, big ? 1 - sstep(8, 14, Math.abs(al - p1 + 118)) : 0, ...(S > 800 ? [236, 354, 472].flatMap(o => [1 - sstep(8, 14, Math.abs(al - p2 - o)), 1 - sstep(8, 14, Math.abs(al - p1 + o))]) : []));
    const cut = 1 - sstep(w * .62, w, Math.abs(ac)), lip = 1 - sstep(w, w + 9, Math.abs(ac)); h -= cut * (1 - ps) * (15 + vnoise(x / 7, z / 7, s) * 1.5); h += lip * (1 - cut) * 1.4;
    if (ps > 0) h = lerp(h, base(x, z) * .8, ps * lip); }
    if (big) { const q = 1 - sstep(62 * dk, 104 * dk, hyp(x - dn[0], z - dn[1]) + vnoise(x / 24, z / 24, s + 8) * 16); if (q > 0) { const w = x * .8 + z * .6 + fbm(x / 70, z / 70, s + 31, 2) * 40; h = lerp(h, base(x, z) * .35 + Math.abs(Math.sin(w / 11)) ** 1.6 * 3.4, q); } }
    const a = flat(x, z, ...START0, big ? 34 : 24, big ? 62 : 42); h = lerp(h, hS + vnoise(x / 13, z / 13, s) * .35, a); const b = flat(x, z, ...HIVE0, big ? 22 : 15, big ? 44 : 30); h = lerp(h, hH + vnoise(x / 8, z / 8, s) * .6, b);
    const e = Math.min(x, z, S - x, S - z); if (e < 17) h += (1 - sstep(3, 17, e)) * (15 + fbm(x / 15, z / 15, s + 40, 3) * 9);
    H[j * HN + i] = h;
  }
  const f = p => [fx ? S - p[0] : p[0], fz ? S - p[1] : p[1]]; return { H, st: f(START0), hv: f(HIVE0), dn: big ? f(dn) : null };
}
export function hAt(x, z) { x = clamp(x / HS, 0, HN - 1.001); z = clamp(z / HS, 0, HN - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, o = j * HN + i, H = T.H; return lerp(lerp(H[o], H[o + 1], u), lerp(H[o + HN], H[o + HN + 1], u), v); }
const ci = (x, z) => clamp(z / C | 0, 0, N - 1) * N + clamp(x / C | 0, 0, N - 1), cx = i => (i % N + .5) * C, cz = i => ((i / N | 0) + .5) * C;
function slopeCell(i, j) { const a = T.H, o = j * 2 * HN + i * 2, q = [a[o], a[o + 2], a[o + 2 * HN], a[o + 2 * HN + 2]]; return (Math.max(...q) - Math.min(...q)) / C; }
function passMap() { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) T.pass[j * N + i] = i < 3 || j < 3 || i > N - 4 || j > N - 4 ? 0 : slopeCell(i, j) < .82 ? 1 : 0; }
function flatten(x, z, r, h0) { const h = h0 ?? hAt(x, z), R = r + 3.2, a = Math.max(0, (x - R) / HS | 0), b = Math.min(HN - 1, Math.ceil((x + R) / HS)), c = Math.max(0, (z - R) / HS | 0), d = Math.min(HN - 1, Math.ceil((z + R) / HS)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = 1 - sstep(r + .4, R, hyp(i * HS - x, j * HS - z)); if (q > 0) T.H[j * HN + i] = lerp(T.H[j * HN + i], h, q); } T.dirty.push([a, c, b, d]); }

/* ---------- Partie anlegen ---------- */
function rebuild(full) { // flüchtige Daten aus dem Spielstand ableiten
  setDim(G.sz || 320);   const m = makeHeights(G.seed); T = { H: m.H, st: m.st, hv: m.hv, dn: m.dn, wal: new Int32Array(N * N), in: new Uint8Array(N * N), pass: new Uint8Array(N * N), blk: new Int32Array(N * N), reach: new Uint8Array(N * N), vis: new Uint8Array(N * N), seen: new Uint8Array(N * N), fields: new Map(), fver: 1, budget: 0, dirty: [], ev: [], by: new Map(), comps: [], cables: [], emit: [], hash: new Map(), lit: new Float32Array(N * N), msg: [] };
  passMap(); if (full) for (const f of G.flats) flatten(...f); T.dirty = [{ all: 1 }];
}
function flood() { const q = [ci(...T.st)]; T.reach.fill(0); T.reach[q[0]] = 1; for (let h = 0; h < q.length; h++) { const c = q[h]; for (const d of [1, -1, N, -N]) { const n = c + d; if (T.pass[n] && !T.reach[n]) { T.reach[n] = 1; q.push(n); } } } return q.length; }
const free = (x, z, r) => { for (let a = 0; a < 8; a++) if (!T.pass[ci(x + Math.cos(a * .785) * r, z + Math.sin(a * .785) * r)]) return false; return !!T.reach[ci(x, z)]; };
export function newGame(diff = 'easy', seed = Math.random() * 1e9 | 0, size = 960) {
  for (let tr = 0; ; tr++) {
    G = { v: 1, sz: size, ppl: [], seed: seed + tr * 101, rs: seed ^ 0x5bd1e995, diff, t: 0, id: 1, u: [], b: [], dep: [], site: [], spot: [], pile: [], sg: [], flats: [], stock: { metal: 170, silicon: 120, water: 0, rare: 0, samples: 0, fuel: 0, steel: 0, poly: 0, chips: 0 }, lv: 1, free: 0, pop: 0, need: {}, sat: 1, self: 0, flow: {}, temp: -40, flare: null, nflare: SOL * rr0(seed, 2.6, 3.4), o2: 0, food: 0, tech: {}, opt: { auto: true, guard: true, survey: true }, storm: null, nstorm: SOL * rr0(seed, 1.35, 1.8), k: { hear: 0, found: 0, scoutT: 0, raid: 0, nd: 0, seenBy: 0 }, call: null, pod: null, podT: 0, won: 0, lost: 0, stat: { built: 0, kills: 0, lost: 0, mined: 0, dist: 0, scans: 0 }, met: 0, wind: .6, meteor: SOL * 2.3, alarm: null };
    rebuild(false); if (flood() < N * N * .38) continue;
    const [hx, hz] = T.hv; if (!T.reach[ci(hx, hz)]) continue;
    if (populate()) break;
  }
  network(); vision(); return G;
}
const rr0 = (s, a, b) => a + hash(s, 77, 5) * (b - a);
function populate() {
  const [sx, sz] = T.st, [hx, hz] = T.hv, pl = [];
  const put = (r0, r1, X, Z, gap, rad = 3.4, own = 0) => { for (let i = 0; i < 700; i++) { const a = rr(0, 6.283), d = rr(r0, r1), x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; if (x < 16 || z < 16 || x > S - 16 || z > S - 16 || !free(x, z, rad)) continue; if (own && (x - sx) * (hx - sx) + (z - sz) * (hz - sz) > own * ((hx - sx) ** 2 + (hz - sz) ** 2)) continue; if (pl.some(p => hyp(p[0] - x, p[1] - z) < gap)) continue; pl.push([x, z]); return [x, z]; } return null; };
  pl.push([sx, sz], [hx, hz]);
  const D = (k, n, p) => { if (!p) return false; n = Math.round(n * (k === 'rare' ? 5 : k === 'water' ? 7 : 6)); G.dep.push({ id: G.id++, k, x: p[0], z: p[1], n, n0: n, r: 2.6, sp: G.dep.length < 2 ? 1 : 0 }); return true; };
  let ok = D('metal', 2600, put(19, 27, sx, sz, 13)) && D('silicon', 2400, put(19, 28, sx, sz, 13)) && D('metal', 3000, put(34, 58, sx, sz, 13)) && D('silicon', 2800, put(34, 62, sx, sz, 13)) && D('water', 2400, put(32, 50, sx, sz, 13)) && D('water', 3200, put(60, 110, sx, sz, 13)) && D('rare', 260, put(62, 100, sx, sz, 14, 3.4, .42)); if (!ok) return false;
  D('rare', 900, put(26, 46, hx, hz, 14)); D('rare', 700, put(50, 130, S / 2, S / 2, 14)); D('metal', 4000, put(0, 120, S / 2, S / 2, 14)); D('metal', 4000, put(50, 95, sx, sz, 14)); D('silicon', 3000, put(50, 95, sx, sz, 14)); D('silicon', 4000, put(0, 120, S / 2, S / 2, 14)); D('metal', 4000, put(30, 70, hx, hz, 14)); D('water', 4000, put(20, 120, S / 2, S / 2, 14));
  mk('lander', sx, sz, 1); { const a = G.dep[0], b = G.dep[1], w = Math.atan2(a.x + b.x - 2 * sx || .1, a.z + b.z - 2 * sz || .1); let q = null; for (let i = 0; i < 24 && !q; i++) { const t = w + (i % 2 ? -1 : 1) * i * .13, x = sx + Math.sin(t) * 14, z = sz + Math.cos(t) * 14; if (free(x, z, 4) && !G.dep.some(d => hyp(d.x - x, d.z - z) < 9)) q = [x, z]; } q ||= [sx + 14, sz]; pl.push(q); mk('depot', ...q, 1); }
  if (S > 400) ['metal', 'water', 'silicon', 'rare', 'metal', 'rare', 'water', 'silicon', 'metal', 'rare', 'silicon', 'water'].forEach((k, i) => D(k, k === 'rare' ? 700 : 4000, i < 4 ? put(90, 190, sx, sz, 22) : put(60, 330, S / 2, S / 2, 24)));
  if (S > 800) for (let i = 0; i < 18; i++) { const k = ['metal', 'rare', 'silicon', 'water'][i % 4]; D(k, k === 'rare' ? 800 : 4600, i < 6 ? put(150, 330, sx, sz, 30) : put(150, 560, S / 2, S / 2, 32)); }
  mk('hive', hx, hz, 1);
  for (let i = 0; i < (S > 800 ? 9 : S > 400 ? 6 : 3); i++) { let p = null; for (let q = 0; q < 90 && !p; q++) { const c = put(0, S > 800 ? 480 : S > 400 ? 300 : 130, S > 400 ? hx : S / 2, S > 400 ? hz : S / 2, S > 400 ? 60 : 20, 4.5); if (c) { if (hyp(c[0] - sx, c[1] - sz) > (S > 800 ? 440 : S > 400 ? 330 : 118)) p = c; else pl.pop(); } } if (p) mk('nest', p[0], p[1], 1); }
  const KD = ['metal', 'silicon', 'water', 'rare', 'rare', 'water'];
  for (let i = 0; i < (S > 800 ? 84 : S > 400 ? 44 : 16); i++) { const p = i < 5 ? put(i ? 34 : 22, 40 + i * 12, sx, sz, 11, 2.5) : i < (S > 800 ? 26 : 16) && S > 400 ? put(60, S > 800 ? 260 : 190, sx, sz, 14, 2.5) : put(15, S > 800 ? 570 : S > 400 ? 340 : 150, S / 2, S / 2, 12, 2.5); if (p) G.spot.push({ x: p[0], z: p[1], i, dep: i % 2 ? KD[(i >> 1) % 6] : 0, done: 0 }); }
  const lk = mkU('lark', sx - 7, sz + 7); lk.a = 0;
  for (let i = 0; i < 8; i++) { const a = i * .785 + .3, k = i % 4 === 3 ? 'rover' : 'mule', q = nearFree(sx + Math.cos(a) * 9.4, sz + Math.sin(a) * 9.4); mkU(k, ...q); }
  const g = DIFF[G.diff].guard; for (const b of G.b) if (BLD[b.k].foe) for (let i = 0, n = Math.round((b.k === 'hive' ? 11 : 5) * g); i < n; i++) guard(b, i % 4 === 3 ? 'slinger' : i === 8 ? 'brute' : 'skitter');
  return true;
}
function guard(b, k) { const a = rr(0, 6.28), d = BLD[b.k].r + rr(2, 8), u = mkU(k, b.x + Math.cos(a) * d, b.z + Math.sin(a) * d); u.home = b.id; u.st = 'guard'; u.hx = u.x; u.hz = u.z; return u; }
function mk(k, x, z, done = 0, plan = 0) { const D = BLD[k], b = { id: G.id++, k, x, z, a: 0, hp: done ? D.hp * (D.foe ? DIFF[G.diff].hp : 1) : D.hp * .15, done, on: 1, f: 1 }; if (plan) b.paid = 0; if (D.cap) b.ch = k === 'lander' ? .55 : 0; if (k === 'works') b.qu = []; if (D.foe) b.brood = 0; if (!plan && k !== 'wall') { G.flats.push([x, z, D.r]); flatten(x, z, D.r); } G.b.push(b); T.by.set(b.id, b); if (!plan) block(); return b; }
function mkU(k, x, z) { const D = UNIT[k], u = { id: G.id++, k, x, z, px: x, pz: z, a: rr(0, 6.28), hp: D.hp * (D.foe ? DIFF[G.diff].hp : 1), o: D.foe ? 1 : 0 }; if (D.e) u.e = D.e * eMul(); if (!D.foe) { u.hx = x; u.hz = z; } G.u.push(u); T.by.set(u.id, u); return u; }
export const byId = i => T.by.get(i), eMul = () => G.tech.cells ? 1.6 : 1, eMax = u => UNIT[u.k].e * eMul(), hpMax = o => (UNIT[o.k] || BLD[o.k]).hp * [1, 1.4, 1.9][(o.mk || 1) - 1] * ((UNIT[o.k] || BLD[o.k]).foe ? DIFF[G.diff].hp : 1);
function block() { T.blk.fill(0); for (const b of G.b) { const r = BLD[b.k].r; if (BLD[b.k].flat || b.paid === 0 || b.k === 'wall') continue; for (let j = Math.floor((b.z - r) / C); j <= (b.z + r) / C; j++) for (let i = Math.floor((b.x - r) / C); i <= (b.x + r) / C; i++) if (i >= 0 && j >= 0 && i < N && j < N && hyp((i + .5) * C - b.x, (j + .5) * C - b.z) < r + .3) T.blk[j * N + i] = b.id; } T.fver++; walls(); lights(); }
const segCells = (b, f) => { const n = Math.ceil(b.w / .6), c = Math.cos(b.a), q = Math.sin(b.a); let l = -1; for (let i = 0; i <= n; i++) { const t = (i / n - .5) * b.w, k = ci(b.x + q * t, b.z + c * t); if (k !== l) f(l = k); } };
function walls() { // Mauerzellen und Innenraum: innen ist, was das Marsvolk zu Fuß nicht erreicht
  T.wal.fill(0); let any = 0; for (const b of G.b) if (b.k === 'wall' && b.done >= 1) { any++; segCells(b, k => { T.wal[k] = b.id; }); } T.in.fill(0); T.inN = 0; G.inA = 0; if (any < 6) { G.inT = 0; return; }
  const q = [ci(...T.hv)], S_ = new Uint8Array(N * N), out = new Set(); S_[q[0]] = 1; for (let h = 0; h < q.length; h++) { const c = q[h]; for (const d of [1, -1, N, -N]) { const n = c + d; if (T.pass[n] && !T.wal[n] && !S_[n]) { if (T.blk[n] && !(BLD[(byId(T.blk[n]) || {}).k] || {}).foe) { out.add(T.blk[n]); continue; } S_[n] = 1; q.push(n); } } } let k = 0; if (q.length > N) for (let i = 0; i < N * N; i++) if (T.reach[i] && !S_[i] && !T.wal[i] && !(T.blk[i] && out.has(T.blk[i]))) { T.in[i] = 1; k++; } T.inN = k; G.inA = Math.round(k * C * C);
  if (k > 60 && !G.inS) { G.inS = 1; say('The wall is closed', null, null, 2); T.msg.at(-1).long = 'Behind it there is no dust, it stays warmer, and the Kessh have to break through first.'; } if (k <= 60 && G.inS) { G.inS = 0; say('The wall has a gap', null, null, 1); }
}
function warmth() { let h = 0; if (T.inN) for (const b of G.b) if (b.done >= 1 && b.on && b.k !== 'wall' && inside(b)) h += { data: 5, works: 3, steel: 4, reactor: 10, fusion: 16, arco: 4, chips: 3, lab: 2, lander: 6 }[b.k] || .7; G.inT = T.inN ? clamp(7 + h * 700 / Math.max(260, T.inN), 7, 48) : 0; }
export function wallLine(x0, z0, x1, z1) { // zerlegt eine Strecke in Mauerstücke
  const d = hyp(x1 - x0, z1 - z0), n = Math.max(1, Math.round(d / 5)), a = Math.atan2(x1 - x0, z1 - z0), o = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t), b = { x, z, a, w: d / n }; b.why = x < 9 || z < 9 || x > S - 9 || z > S - 9 ? 'Out of range' : !T.seen[ci(x, z)] ? 'Unknown ground' : !sigAt(x, z) ? 'Out of signal range' : ''; if (!b.why) for (const q of G.b) { const D = BLD[q.k], e = q.k === 'wall' ? 1.6 : D.r * .72 + .3; if (hyp(q.x - x, q.z - z) < e) { b.why = q.k === 'wall' ? 'wall' : D.flat ? 'Too close to ' + D.n : 'house'; break; } } if (!b.why) { let any = 0; segCells(b, k => { if (T.pass[k]) any = 1; }); if (!any) b.why = 'cliff'; } o.push(b); } return o;
}
export function placeWall(L) { let n = 0; for (const q of L) if (!q.why) { const b = mk('wall', q.x, q.z, 0, 1); b.a = q.a; b.w = q.w; n++; } if (n) { plans(); ev('plan', { x: L[0].x, z: L[0].z }); } return n; }
function lights() { T.lit.fill(0); for (const b of G.b) { const L = BLD[b.k].light; if (!L || b.done < 1) continue; const p = b.on ? 1 : 0; for (let j = Math.max(0, (b.z - L) / C | 0); j <= Math.min(N - 1, (b.z + L) / C); j++) for (let i = Math.max(0, (b.x - L) / C | 0); i <= Math.min(N - 1, (b.x + L) / C); i++) { const d = hyp((i + .5) * C - b.x, (j + .5) * C - b.z) / L; if (d < 1) T.lit[j * N + i] = Math.max(T.lit[j * N + i], (1 - d * d) * p); } } T.litv = (T.litv || 0) + 1; }
export function save() { const s = T.seen; let r = '', i = 0; while (i < s.length) { let n = 1; while (i + n < s.length && s[i + n] === s[i] && n < 9999) n++; r += (s[i] ? 'a' : 'b') + n; i += n; } return JSON.stringify({ ...G, seen: r, savedAt: Date.now() }); }
export function load(str) { const o = JSON.parse(str); if (o.v !== 1) throw 0; const seen = o.seen; delete o.seen; G = o; G.ppl ||= []; if (!G.opt.auto) { G.opt.auto = true; for (const u of G.u) if (u.k === 'mule' || u.k === 'rover') u.man = 1; } rebuild(true); G.site = []; for (const b of G.b) if (b.k === 'works' && b.paid !== 0 && !b.yd) layYard(b); if (!G.pile) { G.pile = []; G.sg = []; G.old = 1; } let i = 0; for (const m of seen.matchAll(/([ab])(\d+)/g)) { if (m[1] === 'a') T.seen.fill(1, i, i + +m[2]); i += +m[2]; } if (G.old) { G.old = 0; for (let i2 = 0; i2 < 256; i2++) if (T.seen[ci((i2 % 16 + .5) * 20, ((i2 / 16 | 0) + .5) * 20)]) G.sg[i2] = 1; for (const p of G.spot) if (T.seen[ci(p.x, p.z)]) p.found = 1; for (const u of G.u) if (u.ord && u.ord.t === 'scan') u.ord = null; }
  for (const b of G.b) T.by.set(b.id, b); for (const u of G.u) { T.by.set(u.id, u); u.px = u.x; u.pz = u.z; } flood(); block(); network(); vision(); return G; }

/* ---------- Zeit, Sonne, Wetter ---------- */
export const phase = (t = G.t) => (t / SOL + .1) % 1, solNo = (t = G.t) => Math.floor(t / SOL + .1);
export const sunEl = (t = G.t) => { const p = phase(t); return p < DAYF ? Math.sin(Math.PI * p / DAYF) : -Math.sin(Math.PI * (p - DAYF) / (1 - DAYF)); };
export const storming = () => G.storm && G.t > G.storm.a && G.t < G.storm.b ? Math.min(1, (G.t - G.storm.a) / 8, (G.storm.b - G.t) / 8) : 0;
export const solarF = () => { const s = Math.max(0, sunEl()) ** .6, w = storming(); return s * (1 - w * (G.tech.coating ? .5 : .85)) * (G.tech.coating ? 1.25 : 1); };
/* Temperatur in Grad Celsius: folgt der Sonne mit Verzögerung; Staub in der Luft dämpft Tag und Nacht; Jahreszeiten über 14 Sols */
export const season = () => { const p = (G.t / SOL / 14) % 1; return p < .25 ? 'Spring' : p < .5 ? 'Dust season' : p < .75 ? 'Autumn' : 'Winter'; };
function climate() { const e = sunEl(G.t - SOL * .045), st = storming(), base = -58 + 11 * Math.sin(G.t / SOL / 14 * 6.283), amp = e > 0 ? 52 * e ** .8 : 30 * -((-e) ** .7) - 4; G.temp = lerp(G.temp, base + amp * (1 - st * .55), .02); const w = G.b.reduce((s, b) => s + (b.done >= 1 && b.on && BLD[b.k].warm || 0), 0); G.warm = Math.min(.75, w); G.cold = Math.max(0, (-20 - G.temp) / 55); G.coldIn = Math.max(0, (-20 - G.temp - (G.inT || 0)) / 55); }
export const heatF = (D, b) => D.heat ? Math.max(.55, 1 + D.heat * (b && inside(b) ? G.coldIn || 0 : G.cold || 0) * (D.heat > 0 ? 1 - (G.warm || 0) : 1)) : 1;
export const wms = () => G.wind * 9.5; // Wind in m/s
export const dark = () => Math.max(sstep(.12, -.12, 0) * 0, clamp(.5 - sunEl() * 4, 0, 1), storming() * .7);
export function say(txt, x, z, lv = 0) { T.msg.push({ txt, x, z, lv, t: G.t }); }
const ev = (k, o) => { if (T.ev.length < 600) T.ev.push({ k, ...o }); };

/* ---------- Wegsuche: ein Richtungsfeld je Ziel ---------- */
const NB = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]].map(([a, b, c]) => [a, b, c, b * N + a]), BK = Array.from({ length: 512 }, () => []);
function field(c0, bid, u0, side) { // side 1: das Marsvolk; Mauern sind für sie teuer statt frei
  const key = c0 * 2 + side; let f = T.fields.get(key); const ok = f && f.ver === T.fver; if (ok && (f.full || f.d[u0] !== 65535)) { T.fields.delete(key); T.fields.set(key, f); return f; } if (T.budget <= 0) return f && f.d[u0] !== 65535 ? f : null; T.budget--;
  if (!f) { f = { d: new Uint16Array(N * N), p: new Int32Array(N * N) }; if (T.fields.size > 60) T.fields.delete(T.fields.keys().next().value); } else T.fields.delete(key);
  const { d, p } = f, { pass, blk, wal } = T, c = c0; d.fill(65535); p.fill(-1); d[c] = 0; let n = 1, lim = 64000; BK[0].push(c);
  for (let q = 0; n > 0 && q < lim; q++) { const b = BK[q & 511]; for (let h = 0; h < b.length; h++) { const a = b[h]; if (d[a] !== q) continue; if (a === u0 && lim > 63000 && !ok) lim = q + 420; for (const [dx, dz, w, o] of NB) { const m = a + o; if (m < 0 || m >= N * N) continue; if (!pass[m] || blk[m] && blk[m] !== bid) continue; if (w === 14 && (!pass[a + dx] || !pass[a + dz * N] || blk[a + dx] && blk[a + dx] !== bid || blk[a + dz * N] && blk[a + dz * N] !== bid || side && (wal[a + dx] || wal[a + dz * N]))) continue; const e = q + w + (side && wal[m] ? 420 : 0); if (e < d[m]) { d[m] = e; p[m] = a; BK[e & 511].push(m); n++; } } } n -= b.length; b.length = 0; }
  f.full = n <= 0; for (const b of BK) b.length = 0; f.ver = T.fver; T.fields.set(key, f); return f;
}
function clear(x, z, X, Z, bid, side) { const d = hyp(X - x, Z - z), n = Math.ceil(d / 1.1); for (let i = 1; i <= n; i++) { const c = ci(x + (X - x) * i / n, z + (Z - z) * i / n); if (!T.pass[c] || T.blk[c] && T.blk[c] !== bid || side && T.wal[c]) return false; } return true; }
export function nearFree(x, z) { let c = ci(x, z); if (T.reach[c] && !T.blk[c]) return [x, z]; const X = c % N, Z = c / N | 0; let b = null, bd = 1e9; for (let r = 1; r < 26; r++) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = X + i, e = Z + j; if (a < 0 || e < 0 || a >= N || e >= N) continue; const q = e * N + a; if (T.reach[q] && !T.blk[q]) { const d = hyp(cx(q) - x, cz(q) - z); if (d < bd) { bd = d; b = [cx(q), cz(q)]; } } } if (b) return b; } return [x, z]; }
function go(u, X, Z, stop, bid = 0, sx = X, sz = Z) { // bewegt eine Einheit; true, wenn angekommen
  const D = UNIT[u.k], dx = sx - u.x, dz = sz - u.z, d = hyp(dx, dz); if (d <= stop) { u.mv = 0; return true; }
  let tx = sx, tz = sz;
  if (!D.fly) {
    if (u.wp && u.wk === sx * 1000 + sz && G.t < u.wt) { [tx, tz] = u.wp; } else {
      if (d > 26 || !clear(u.x, u.z, sx, sz, bid, u.o)) { const f = field(ci(X, Z), bid, T.pass[ci(u.x, u.z)] && !T.blk[ci(u.x, u.z)] ? ci(u.x, u.z) : ci(...nearFree(u.x, u.z)), u.o ? 1 : 0); if (!f) { u.mv = 0; return false; } let c = ci(u.x, u.z); if (f.d[c] === 65535) { const q = nearFree(u.x, u.z), k = ci(...q); if (f.d[k] === 65535) { u.mv = 0; u.bad = (u.bad || 0) + 1; return u.bad > 30 ? (u.bad = 0, u.nogo = 1, false) : false; } tx = q[0]; tz = q[1]; if (hyp(tx - u.x, tz - u.z) < .6) { u.x = tx; u.z = tz; } } else { u.bad = 0; let b = c; for (let i = 0; i < 9; i++) { const q = f.p[c]; if (q < 0) break; c = q; if (i && !clear(u.x, u.z, cx(c), cz(c), bid, u.o)) break; b = c; } tx = cx(b); tz = cz(b); if (b === ci(X, Z)) { tx = X; tz = Z; } } }
      u.wp = [tx, tz]; u.wk = sx * 1000 + sz; u.wt = G.t + .35;
    }
  }
  let v = D.v * (u.boost || 1), a = Math.atan2(tx - u.x, tz - u.z), da = a - u.a; da = Math.atan2(Math.sin(da), Math.cos(da)); u.a += clamp(da, -.55, .55); u.sp = Math.min(v, (u.sp || 0) + v * .25); if (Math.abs(da) > 1.2) u.sp *= .5;
  const s = Math.min(u.sp * DT, Math.max(0, hyp(tx - u.x, tz - u.z)) + .01), e = hyp(tx - u.x, tz - u.z) || 1; if (u.o && !D.fly) { const w = T.wal[ci(u.x + (tx - u.x) / e * 1.6, u.z + (tz - u.z) / e * 1.6)]; if (w) { u.wb = w; u.wbt = G.t + 7; u.mv = 0; if (u.bur) { u.bur = 0; u.up = G.t; ev('burst', { x: u.x, z: u.z }); } return false; } } u.x += (tx - u.x) / e * s; u.z += (tz - u.z) / e * s; u.mv = 1; if (!u.o) G.stat.dist += s; return false;
}

/* ---------- Strom ---------- */
export const demand = b => need0(b) * heatF(BLD[b.k], b) * [1, 1.25, 1.55][(b.mk || 1) - 1];
const need0 = b => { const D = BLD[b.k]; if (b.done < 1 || !b.on) return 0; if (D.make) return makeOK(b) ? D.use : .6; if (b.k === 'works') return b.qu.length && b.qu[0].paid !== 0 ? 8 : D.use; if (b.k === 'lab') return b.res && b.res.paid !== 0 ? 7 : D.use; if (b.k === 'drill') { const d = byId_dep(b.dep); return d && (b.bin || 0) < 120 ? D.use : 0; } if (b.k === 'port') return b.fuel < 1 && !b.lt ? 5 : 1; if (b.k === 'oxygen') return G.o2 >= o2Cap() || G.stock.water < 1 ? .8 : D.use; if (b.k === 'green') return G.food >= foodCap() || G.stock.water < 1 ? 1 : D.use; return D.use || 0; };
export const byId_dep = i => G.dep.find(d => d.id === i);
export const supply = b => { const D = BLD[b.k]; return b.done < 1 || !b.on ? 0 : (D.gen || 0) + ((D.sun || 0) * solarF() * (1 - (b.dust || 0)) + (D.wind || 0) * windF(b)) * MK(b); };
export const windF = b => G.wind * (1 + 5 * storming()), supMax = b => { const D = BLD[b.k]; return (D.gen || 0) + ((D.sun || 0) * (G.tech.coating ? 1.25 : 1) + (D.wind || 0) * 11) * MK(b); }, inside = o => T.in[ci(o.x, o.z)];
export const o2Cap = () => 200 * Math.max(1, count('oxygen')), foodCap = () => 200 * Math.max(1, count('green')), goodCap = () => G.lv < 5 ? 400 : 800;
const makeOK = b => { const m = BLD[b.k].make; if (G.stock[m[0]] >= goodCap()) return false; for (const r in m[2]) if (G.stock[r] < (r === 'metal' || r === 'silicon' ? 200 : r === 'water' ? 60 : 1)) return false; return true; };
export const linked = (a, b) => hyp(a.x - b.x, a.z - b.z) <= Math.max(BLD[a.k].link, BLD[b.k].link) + .01;
function regrid() { // zusammenhängende Netze und Kabel
  const B = G.b.filter(b => !BLD[b.k].foe && b.done >= 1 && b.k !== 'wall'), left = new Set(B); T.comps = []; T.cables = [];
  for (const s of B) if (left.has(s)) { left.delete(s); const m = [s]; const best = new Map(); const rel = a => { for (const b of left) { if (!linked(a, b)) continue; const d = hyp(a.x - b.x, a.z - b.z), o = best.get(b); if (!o || d < o[0]) best.set(b, [d, a]); } }; rel(s); while (best.size) { let bb = null, bd = 1e9; for (const [b, [d]] of best) if (d < bd) { bd = d; bb = b; } const a = best.get(bb)[1]; best.delete(bb); left.delete(bb); m.push(bb); T.cables.push([a.id, bb.id]); rel(bb); } T.comps.push({ m, main: m.some(b => b.k === 'lander') }); }
  T.gridv = (T.gridv || 0) + 1; T.regrid = false;
}
function power() {
  if (T.regrid !== false) regrid(); let tg = 0;
  for (const c of T.comps) { let gen = 0, use = 0, st = 0, cap = 0; for (const b of c.m) { gen += supply(b); use += demand(b) + (b.pull || 0) / DT; b.pull = 0; const k = (BLD[b.k].cap || 0) * MK(b); if (k) { cap += k; st += k * (b.ch || 0); } }
    let f = 1; const net = (gen - use) * DT; if (net >= 0 || st + net >= 0) st = Math.min(cap, st + net); else { f = clamp((gen * DT + st) / (use * DT || 1), 0, 1); st = 0; }
    for (const b of c.m) { b.f = f; if (BLD[b.k].cap) b.ch = cap ? st / cap : 0; } c.gen = gen; c.use = use; c.st = st; c.cap = cap; c.f = f; if (c.main) { G.pw = { gen: lerp(G.pw ? G.pw.gen : gen, gen, .2), use: lerp(G.pw ? G.pw.use : use, use, .08), st, cap, f }; if (f < .95 && !G.brown && G.t > 20) { G.brown = G.t; say('Batteries empty. Machines slow down until the sun or the wind returns.', null, null, 1); } if (f >= 1 && G.brown && G.t - G.brown > SOL * .8 && st > cap * .2) G.brown = 0; } }
}

/* ---------- Funk und Rechenleistung ---------- */
export function sigAt(x, z, fly) { for (const e of T.emit) if (hyp(e.x - x, e.z - z) < e.r * (fly ? 1.5 : 1)) return true; return false; }
function network() {
  T.emit = []; let load = 0, cap = G.xcpu || 0; for (const b of G.b) { const D = BLD[b.k]; if (D.foe || b.done < 1) continue; const fl = G.flare && G.t > G.flare.a ? 1 : 0; if (D.sig && b.on && b.f > .2) T.emit.push({ x: b.x, z: b.z, r: D.sig * (fl ? .6 : 1) * (b.mk === 3 ? 1.4 : b.mk === 2 ? 1.2 : 1), id: b.id }); if (D.cpu) cap += D.cpu * MK(b) * (fl && b.k !== 'lander' ? .7 : 1) * (b.k === 'lander' ? 1 : b.on ? b.f : 0); if (b.on) load += CPU[b.k] || 0; }
  for (const u of G.u) if (!u.o && !u.off) load += CPU[u.k] || 1; G.cpu = { load, cap }; G.ck = clamp(cap / Math.max(1, load), .3, 1); if (load > cap + .5 && G.t > (G.cpuSaid || 0)) { G.cpuSaid = G.t + SOL * 1.2; say('The ship computer is overloaded. Every robot slows down. Build a data center.', null, null, 1); }
}

/* ---------- Bauen ---------- */
export const has = k => G.b.some(b => b.k === k && b.done >= 1), count = k => G.b.filter(b => b.k === k && b.done >= 1).length;
export const can = c => !c || Object.keys(c).every(r => G.stock[r] >= c[r]);
export const unlocked = D => (D.lv || 1) <= G.lv && (!D.req || (D.req[0] === '@' ? has(D.req.slice(1)) : !!G.tech[D.req]));
const pay = (c, s = 1) => { for (const r in c) G.stock[r] -= c[r] * s; };
export function placeOK(k, x, z) {
  for (const b of G.b) if (b.k === 'works' && !BLD[k].flat) { const [X, Z] = yard(b); if (hyp(x - X, z - Z) < BLD[k].r + 3.6) return 'Keep the yard of the Machine Factory free'; }
  const D = BLD[k]; if (x < 12 || z < 12 || x > S - 12 || z > S - 12) return 'Out of range';
  let dep = null; if (k === 'drill') { dep = G.dep.find(d => d.n > 0 && d.sp && hyp(d.x - x, d.z - z) < 4.5 && !G.b.some(b => b.dep === d.id)); if (!dep) return 'Needs a deposit the drone has found'; x = dep.x; z = dep.z; }
  if (!T.seen[ci(x, z)]) return 'Unknown ground'; if (!T.reach[ci(x, z)]) return 'No robot can get there';
  let lo = 1e9, hi = -1e9; for (let a = 0; a < 12; a++) { const X = x + Math.cos(a * .524) * D.r, Z = z + Math.sin(a * .524) * D.r, h = hAt(X, Z); lo = Math.min(lo, h); hi = Math.max(hi, h); if (!T.pass[ci(X, Z)]) return 'Too steep'; } if (hi - lo > 1.1 + D.r * .42) return 'Too steep';
  for (const b of G.b) if (hyp(b.x - x, b.z - z) < BLD[b.k].r + D.r + 1.1) return 'Too close to ' + BLD[b.k].n;
  if (k !== 'drill') for (const d of G.dep) if (d.n > 0 && d.sp && hyp(d.x - x, d.z - z) < d.r + D.r + .8) return 'Keep the deposit free';
  if (k === 'relay') return sigAt(x, z) ? '' : 'Out of signal range';
  if (!G.b.some(b => !BLD[b.k].foe && b.k !== 'relay' && hyp(b.x - x, b.z - z) <= Math.max(BLD[b.k].link, D.link))) return 'Out of reach of the grid. Use a light mast.';
  return '';
}
export function place(k, x, z, a = 0, crew = null) { // Baustelle anlegen; bezahlt wird, sobald das Material im Lager liegt
  const D = BLD[k]; if (placeOK(k, x, z) || !unlocked(D)) return null; let dep = null; if (k === 'drill') { dep = G.dep.filter(d => d.n > 0 && d.sp).sort((p, q) => hyp(p.x - x, p.z - z) - hyp(q.x - x, q.z - z))[0]; x = dep.x; z = dep.z; } const b = mk(k, x, z, 0, 1); b.a = a; if (k === 'works') b.a = yardAngle(b); if (dep) b.dep = dep.id; if (crew && crew.length) b.crew = crew; plans(); if (b.paid === 0) ev('plan', { x, z }); return b;
}
function plans() { const left = { ...G.stock }; let wl = 0; for (const b of [...G.b.filter(b => b.paid === 0 && b.k !== 'wall'), ...G.b.filter(b => b.paid === 0 && b.k === 'wall')]) { if (b.k === 'wall' && ++wl > 60) break; const D = BLD[b.k]; let ok = true; for (const q in D.c) { if (left[q] < D.c[q]) ok = false; left[q] -= D.c[q]; } if (!ok) continue; pay(D.c); b.paid = 1; if (b.k === 'wall') { if (wl < 5) staff(b, 1); continue; } G.flats.push([b.x, b.z, D.r]); flatten(b.x, b.z, D.r); if (b.k === 'works') { layYard(b); const y = yard(b); ev('place', { x: y[0], z: y[1], r: 5 }); } block(); ev('place', { x: b.x, z: b.z, r: D.r }); staff(b, D.t > 22 ? 3 : 2); } }
const toBuild = (u, b) => { if (u.ord && u.ord.t === 'mine') u.job = u.ord; u.ord = { t: 'build', b: b.id }; };
function staff(b, n) { // wer unter Deinem Befehl steht, bleibt dabei; gebaut wird mit den Freien oder mit den Ausgewählten
  if (b.crew) { const L = b.crew.map(byId).filter(u => u && u.k === 'mule' && !u.off); delete b.crew; if (L.length) { for (const u of L) { const q = u.ord && u.ord.t === 'build' && byId(u.ord.b); if (!q || q.done >= 1 || q.paid === 0) toBuild(u, b); } return; } }
  const w = G.u.filter(u => u.k === 'mule' && !u.off && !u.man && u.e > 22 && !(u.ord && (u.ord.t === 'fix' || u.ord.t === 'build' && !u.ord.tidy))).sort((p, q) => hyp(p.x - b.x, p.z - b.z) - hyp(q.x - b.x, q.z - b.z)); for (const u of w.slice(0, n)) toBuild(u, b);
  if (!w.length && G.t > (G.nfS || 0) && G.u.some(u => u.man && u.k === 'mule') && !G.u.some(u => u.k === 'mule' && !u.man && !u.off)) { G.nfS = G.t + 90; say('Nobody is free to build', b.x, b.z, 1); T.msg.at(-1).long = 'All Humanoids follow your orders. Send some to the site, or put them back on autopilot.'; } }
export function autopilot(us, on) { for (const u of us) if (u.k === 'mule' || u.k === 'rover') { u.man = on ? 0 : 1; u.hold = 0; if (on) { u.idleT = 0; if (u.ord && u.ord.man) u.ord.man = 0; } } }
function nextSite(u, b) { let s = null, sd = 46; for (const q of G.b) if (!BLD[q.k].foe && q.paid !== 0 && q.done < 1 && q !== b) { const d = hyp(q.x - u.x, q.z - u.z); if (d < sd) { sd = d; s = q; } } return s; }
function nextDep(u, o) { const d = byId_dep(o.d) || { x: u.x, z: u.z, k: u.lk }; let s = null, sd = 80; for (const q of G.dep) if (q.n > 0 && q.sp && q.k === (o.k || d.k) && q.id !== o.d && !G.b.some(b => b.dep === q.id && b.paid !== 0)) { const l = hyp(q.x - d.x, q.z - d.z); if (l < sd) { sd = l; s = q; } } return s; }
function endMine(u, o) { // Vorkommen leer oder von einer Bohranlage übernommen
  if (!u.man) { u.ord = null; return; } const q = nextDep(u, o); u.ord = q ? { t: 'mine', d: q.id, k: q.k, man: 1 } : null; if (!q) say('No more ' + RN[o.k || 'metal'] + ' to dig here. A Humanoid waits for orders.', u.x, u.z); }
export function raze(b) { if (b.k === 'lander') return; const D = BLD[b.k]; if (b.paid !== 0) for (const r in D.c) G.stock[r] += Math.floor(D.c[r] * (b.done < 1 ? 1 : .5)); for (const q of b.qu || []) if (q.paid !== 0) for (const r in UNIT[q.k].c) G.stock[r] += UNIT[q.k].c[r]; gone(b, 1); }
function gone(b, quiet) { G.b.splice(G.b.indexOf(b), 1); T.by.delete(b.id); block(); T.regrid = true; if (!quiet) ev('boom', { x: b.x, z: b.z, r: BLD[b.k].r, foe: BLD[b.k].foe }); }
export function produce(b, k) { if (!unlocked(UNIT[k]) || b.qu.length >= 12) return false; const q = { k, p: 0, paid: 0 }; b.qu.push(q); if (b.qu.length === 1) payQ(q); return true; }
function payQ(q) { if (q.paid !== 0) return true; if (!can(UNIT[q.k].c)) return false; pay(UNIT[q.k].c); q.paid = 1; return true; }
export function cancel(b, i) { const q = b.qu[i]; if (!q) return; if (q.paid !== 0) for (const r in UNIT[q.k].c) G.stock[r] += UNIT[q.k].c[r]; b.qu.splice(i, 1); }
export function research(b, k) { const D = TECH[k]; if (b.res || G.tech[k]) return false; b.res = { k, p: 0, paid: 0 }; if (can(D.c)) { pay(D.c); b.res.paid = 1; } return true; }
export function unresearch(b) { if (!b.res) return; if (b.res.paid !== 0) for (const r in TECH[b.res.k].c) G.stock[r] += TECH[b.res.k].c[r]; b.res = null; }

function buildings() {
  let noise = 0; const tools = G.tech.tools ? 1.4 : 1;
  for (const b of [...G.b]) { const D = BLD[b.k]; if (D.foe) { if (b.hp < hpMax(b)) b.hp = Math.min(hpMax(b), b.hp + .8 * DT); continue; } if (b.done < 1) continue; const f = b.on ? b.f : 0;
    if (D.noise && b.on) noise += D.noise * (b.k === 'works' && !b.qu.length ? .3 : b.k === 'drill' ? f : 1);
    if (b.up) { b.up += DT / 14; if (b.up >= 2) { b.up = 0; b.mk = (b.mk || 1) + 1; b.hp = D.hp * [1, 1.4, 1.9][b.mk - 1]; T.regrid = true; lights(); ev('done', { x: b.x, z: b.z, b: b.k, r: D.r }); } }
    if (D.sun) b.dust = Math.min(.65, (b.dust || 0) + DT * (.2 / SOL + storming() * .0042) * (inside(b) ? .15 : 1) * (G.tech.coating ? .4 : 1));
    if (D.make && b.on && makeOK(b)) { const q = f * MK(b) * DT; for (const r in D.make[2]) G.stock[r] = Math.max(0, G.stock[r] - D.make[2][r] * q); G.stock[D.make[0]] += D.make[1] * q; b.act = f; if (b.k === 'fuel') G.o2 = Math.min(o2Cap(), G.o2 + .1 * q); } else if (D.make) b.act = 0;
    if (b.k === 'drill') { const d = byId_dep(b.dep); if (d && (b.bin || 0) < 120) { const w = 1.15 * tools * f * DT * MK(b) * (d.k === 'rare' ? .35 : 1), q = d.n > 0 ? Math.min(d.n, w) : w * .35, was = d.n > 0; d.n = Math.max(0, d.n - q); if (b.dir) { G.stock[d.k] += q; G.stat.mined += q; } else { b.bin = (b.bin || 0) + q; b.bk = d.k; } if (was && d.n <= 0) { say(DEP[d.k] + ' exhausted', b.x, b.z); T.msg.at(-1).long = 'The rig now sifts plain regolith: a third of the yield, but it never ends.'; } } }
    else if (b.k === 'port') rocket(b, f);
    else if (b.k === 'works' && b.qu.length) { const q = b.qu[0]; if (!payQ(q)) continue; q.p += DT * f * MK(b) / UNIT[q.k].t; if (q.p >= 1) { b.qu.shift(); const a = b.a, x = b.x + Math.sin(a) * (D.r + 1.6), z = b.z + Math.cos(a) * (D.r + 1.6), u = mkU(q.k, ...nearFree(x, z)); u.a = a; G.stat.built++; if (b.rx != null) { order([u], b.rx, b.rz); u.man = 0; } else { const [X, Z] = nearFree(x + Math.sin(a) * 5 + rr(-3, 3), z + Math.cos(a) * 5 + rr(-3, 3)); if (u.k !== 'mule' || !G.opt.auto) u.ord = { t: 'move', x: X, z: Z }; u.hx = X; u.hz = Z; } ev('made', { x: u.x, z: u.z, u: q.k }); } }
    else if (b.k === 'lab' && b.res) { if (b.res.paid === 0) { const c = TECH[b.res.k].c; if (!can(c)) continue; pay(c); b.res.paid = 1; } b.res.p += DT * f / TECH[b.res.k].t * (1 + Math.min(1, G.pop / 60)) * (has('uni') ? 2 : 1); if (b.res.p >= 1) { G.tech[b.res.k] = 1; if (b.res.k === 'cells') for (const u of G.u) if (u.e != null) u.e *= 1.6; say('Research complete: ' + TECH[b.res.k].n, b.x, b.z, 2); b.res = null; } }
    else if (b.k === 'oxygen' && G.o2 < o2Cap() && G.stock.water > 1) { G.stock.water -= .26 * f * DT * MK(b); G.o2 += .75 * f * DT * MK(b); }
    else if (b.k === 'green' && G.food < foodCap() && G.stock.water > 1) { G.stock.water -= .16 * f * DT * MK(b); G.food += .5 * f * DT * MK(b); }
    else if (D.dmg) { b.cdn = (b.cdn || 0) - DT; b.cell ??= CELL; if (b.cell < CELL) { const q = f > .3 ? Math.min(CELL - b.cell, 2 * f * DT) : 0; b.cell = Math.min(CELL, b.cell + q + .2 * DT); b.pull = (b.pull || 0) + q * D.shot; } /* eigener Akku: schießt auch ohne Netz */ if (b.cell >= 1 && b.cdn <= 0) { const t = foeNear(b.x, b.z, D.rng, 0); if (t) { b.cdn = D.cd; b.cell--; b.ta = Math.atan2(t.x - b.x, t.z - b.z); shoot(b, t, D.dmg * MK(b) * (G.tech.optics ? 1.35 : 1), 3.1); } else b.cdn = .2; } }
  }
  G.noise = noise * (G.tech.dampers ? .5 : 1);
}

/* ---------- Ausbau ---------- */
export const canUp = b => BLD[b.k].upg && b.done >= 1 && !b.up && (b.mk || 1) < (G.lv >= 5 ? 3 : G.lv >= 4 ? 2 : 1);
export function upgrade(b) { const c = upCost(b); if (!canUp(b) || !can(c)) return false; pay(c); b.up = 1; return true; }

/* ---------- Raketenstation ---------- */
export const windowOpen = () => (G.t / SOL + .1) % 2 < 1.1, windowIn = () => { const p = (G.t / SOL + .1) % 2; return (p < 1.1 ? 1.1 - p : 2 - p) * SOL; };
export function launch(b, ret) { if (b.k !== 'port' || b.lt || (b.fuel || 0) < 1 || G.stock.rare < 30 || !windowOpen() || ret === 'people' && homes() < G.pop + 20) return false; G.stock.rare -= 30; b.lt = G.t; b.ret = ret; b.back = G.t + SOL * .65; b.fuel = 0; ev('launch', { x: b.x, z: b.z }); say('Rocket to Earth launched with 30 rare earths on board', b.x, b.z, 2); return true; }
function rocket(b, f) {
  if (!b.lt) { b.fuel ??= 0; if (b.fuel < 1 && G.stock.fuel > 1) { const q = f * DT / 30; b.fuel = Math.min(1, b.fuel + q); G.stock.fuel -= q * 60; if (b.fuel >= 1) say('Rocket fueled and ready for launch', b.x, b.z, 2); } return; }
  if (G.t < b.back) return; b.lt = 0; G.trade = (G.trade || 0) + 1;
  if (b.ret !== 'people') G.self = 0; if (b.ret === 'people') walkIn(10, b.x + 2, b.z + BLD.port.r + 1.5, 2); else if (b.ret === 'goods') loot({ metal: 400, silicon: 350 }, b.x + 6, b.z + 7); else if (b.ret === 'cores') G.xcpu = (G.xcpu || 0) + 10; else for (const k of ['sentinel', 'sentinel', 'rover', 'rover']) { const p = nearFree(b.x + rr(-9, 9), b.z + rr(7, 10)); mkU(k, ...p); }
  say('Rocket back from Earth: ' + PACK[b.ret][0] + ', ' + PACK[b.ret][1], b.x, b.z, 2); if (G.trade === 6) { G.tech.fusion = 1; say('Earth has sent a fusion core. You can build your own fusion reactor now.', b.x, b.z, 2); }
}

/* ---------- Kampf ---------- */
export const CELL = 60;
export const seenBy0 = (x, z) => T.vis[ci(x, z)];
function foeNear(x, z, r, o, pref) { let b = null, bd = r; for (const u of G.u) if (u.o !== o && !u.bur) { const d = hyp(u.x - x, u.z - z) - UNIT[u.k].r; if (d < bd && (o || seenBy0(u.x, u.z)) && !(UNIT[u.k].fly && pref === 'ground')) { bd = d; b = u; } } if (o || pref !== 'units') for (const q of G.b) if (q.paid !== 0 && !!BLD[q.k].foe !== !!o && !(o && q.k === 'wall')) { let d = hyp(q.x - x, q.z - z) - BLD[q.k].r; if (pref === 'bld') d -= 8; else d += 2; if (d < bd && (d <= r) && (o || T.seen[ci(q.x, q.z)])) { bd = d; b = q; } } return b; }
function shoot(a, t, dmg, h) { ev('laser', { x: a.x, z: a.z, h, X: t.x, Z: t.z, H: UNIT[t.k] ? .9 : 2.4, big: a.k === 'titan', src: a.id, d: a.k === 'turret' }); if (a.k === 'titan') { for (const u of [...G.u]) if (u.o && !u.bur && hyp(u.x - t.x, u.z - t.z) < UNIT.titan.splash) hurt(u, dmg, a); if (BLD[t.k]) hurt(t, dmg * 1.6, a); ev('blast', { x: t.x, z: t.z }); } else hurt(t, dmg, a); }
function hurt(t, d, by) {
  if (t.hp <= 0) return; t.hp -= d; t.hit = G.t; const D = UNIT[t.k] || BLD[t.k];
  if (!D.foe) { if (!G.alarm || G.t - G.alarm.t > 14 || hyp(G.alarm.x - t.x, G.alarm.z - t.z) > 45) { if (!G.alarm || G.t - G.alarm.t > 14) say(UNIT[t.k] ? D.n + ' under attack' : D.n + ' is under attack', t.x, t.z, 1); } G.alarm = { t: G.t, x: t.x, z: t.z }; }
  else { const h = BLD[t.k] ? t : byId(t.home); if (h) for (const u of G.u) if (u.home === h.id && u.st === 'guard') { u.mad = G.t; if (by) { u.ax = by.x; u.az = by.z; } } }
  if (t.hp <= 0) { if (UNIT[t.k]) { G.u.splice(G.u.indexOf(t), 1); T.by.delete(t.id); ev(t.k === 'worm' ? 'wormdie' : 'die', { x: t.x, z: t.z, u: t.k, a: t.a, s: t.s }); if (t.k === 'worm') { pile('rare', 200, t.x, t.z); say('The sandworm is dead. Its crystal teeth hold 200 rare earths.', t.x, t.z, 2); } if (t.o) G.stat.kills++; else { G.stat.lost++; say('Lost a ' + D.n, t.x, t.z, 1); } }
    else { gone(t); if (D.foe) { const n = t.k === 'hive' ? 120 : 45; pile('rare', n, t.x, t.z); say(D.n + ' destroyed. Your Rovers can recover ' + n + ' rare earths.', t.x, t.z, 2); for (const u of G.u) if (u.home === t.id) { const o = G.b.filter(b => BLD[b.k].foe)[0]; u.home = o ? o.id : 0; } } else { say(D.n + ' destroyed', t.x, t.z, 1); if (t.k === 'lander') { G.lost = G.t; ev('lost', {}); } } } }
}

/* ---------- Befehle ---------- */
export const lost0 = u => !sigAt(u.x, u.z, UNIT[u.k].fly);
export function order(us, x, z, tgt) { us = us.filter(u => !lost0(u)); if (!us.length) return 'nosig'; // tgt: Gebäude, Einheit oder Lagerstätte
  const n = us.length; if (!n) return ''; let kind = 'move'; [x, z] = us.every(u => UNIT[u.k].fly) ? [x, z] : nearFree(x, z);
  us.forEach((u, i) => { const D = UNIT[u.k], q = i ? 1.5 * Math.sqrt(i) * (D.r + .75) : 0, a = i * 2.4, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; u.nogo = 0; const old = u.ord && u.ord.t === 'mine' ? u.ord : u.job && u.job.t === 'mine' ? u.job : null; const pm = u.man, po = u.ord && u.ord.t === 'fix' ? u.ord.nx : u.ord && ['mine', 'haul', 'build', 'explore'].includes(u.ord.t) ? u.ord : u.job; u.job = null; u.td = 0; u.hold = tgt ? 0 : 1; if (u.k === 'mule' || u.k === 'rover') u.man = 1; if (tgt && tgt.b && tgt.b.k === 'works' && tgt.b.done >= 1 && u.hp < hpMax(u) - .5) { u.ord = { t: 'fix', b: tgt.b.id, nx: po || null }; u.man = pm; kind = 'fix'; return; }
    if (tgt && tgt.dep && u.k === 'mule') { u.ord = { t: 'mine', d: tgt.dep.id, k: tgt.dep.k, man: 1 }; kind = 'mine'; return; }
    if (tgt && tgt.b && !BLD[tgt.b.k].foe) { const b = tgt.b; if (u.k === 'mule' && (b.done < 1 || b.hp < hpMax(b) - 1)) { u.ord = { t: 'build', b: b.id, man: 1 }; u.job = old; kind = 'build'; return; } if (b.k === 'drill' && b.done >= 1 && D.carry) { u.ord = { t: 'haul', b: b.id, man: 1 }; u.go = 0; kind = 'haul'; return; } if (BLD[b.k].chg && b.done >= 1) { u.ord = { t: 'charge', b: b.id }; kind = 'charge'; return; } }
    if (u.k === 'lark') { u.ord = { t: 'scan', x: X, z: Z, man: 1 }; u.sc = 0; u.hx = u.ord.x; u.hz = u.ord.z; kind = 'scan'; return; }
    if (D.carry && tgt && tgt.pile) { u.ord = { t: 'haul', p: tgt.pile.id, man: 1 }; u.go = 0; kind = 'haul'; return; } if (u.k === 'rover' && tgt && tgt.dep) { const p = G.pile.find(p => p.d === tgt.dep.id); if (p) { u.ord = { t: 'haul', p: p.id, man: 1 }; u.go = 0; kind = 'haul'; return; } }
    const e = tgt && (tgt.u && tgt.u.o ? tgt.u : tgt.b && BLD[tgt.b.k].foe ? tgt.b : null); if (e && D.dmg) { u.ord = { t: 'attack', id: e.id }; kind = 'attack'; return; }
    u.ord = { t: 'move', x: X, z: Z, gx: x, gz: z, man: 1, am: D.dmg ? 1 : 0 }; u.hx = X; u.hz = Z; }); return kind;
}
export function stop(us) { for (const u of us) { if (u.k === 'mule' || u.k === 'rover') { u.man = 1; u.hold = 1; } u.ord = null; u.job = null; u.hx = u.x; u.hz = u.z; u.idleT = G.t + 20; } }
function charger(u) { let b = null, bd = 1e9; for (const q of G.b) if (BLD[q.k].chg && q.done >= 1 && q.on) { const d = hyp(q.x - u.x, q.z - u.z) + (q.f < .5 && q.k !== 'lander' ? 60 : 0); if (d < bd) { bd = d; b = q; } } return [b, bd]; }
const drops = () => { const a = G.b.filter(q => BLD[q.k].drop && q.done >= 1); return a.length ? a : G.b.filter(q => q.k === 'lander'); };
function dropFor(u) { let b = null, bd = 1e9; for (const q of drops()) { const d = hyp(q.x - u.x, q.z - u.z); if (d < bd) { bd = d; b = q; } } return b; }
export function pile(k, n, x, z, d = 0) { let p = G.pile.find(p => p.k === k && (d ? p.d === d : !p.d && hyp(p.x - x, p.z - z) < 2.5)); if (!p) { const q = nearFree(x, z); G.pile.push(p = { id: G.id++, k, n: 0, x: q[0], z: q[1], d }); } p.n += n; return p; }
const loot = (c, x, z) => { let i = 0; for (const k in c) { const a = i++ * 2.1 + .6; pile(k, c[k], x + Math.cos(a) * 3, z + Math.sin(a) * 3); } };
const rovers = () => G.u.filter(w => w.k === 'rover' && !w.off).length;
function autoJob(u) { // Autopilot: reparieren, bauen, sonst den knappsten Rohstoff holen
  let s = null, sd = 1e9; for (const b of G.b) if (!BLD[b.k].foe && b.paid !== 0 && (b.done < 1 || b.dust > .2 || b.hp < hpMax(b) * .96 && G.t - (b.hit || -99) > 5)) { const n = G.u.filter(w => w.ord && w.ord.t === 'build' && w.ord.b === b.id).length; if (n > (b.dust && b.done >= 1 ? 0 : 2)) continue; const d = hyp(b.x - u.x, b.z - u.z) + n * 25; if (d < sd) { sd = d; s = b; } } if (s) { u.ord = { t: 'build', b: s.id }; return; }
  if (!rovers() && autoHaul(u)) return;
  const W = { metal: 1.25, silicon: 1, water: .6, rare: .5 }; let best = null, bv = 1e9;
  for (const d of G.dep) { if (d.n <= 0 || !d.sp || G.t < (d.bad || 0)) continue; let dd = 1e9; for (const b of drops()) dd = Math.min(dd, hyp(b.x - d.x, b.z - d.z)); if (dd > 64) continue; const rig = G.b.some(b => b.dep === d.id); if (rig) continue; const n = G.u.filter(w => w.ord && w.ord.t === 'mine' && w.ord.d === d.id).length, all = G.u.filter(w => { const o = w.ord && w.ord.t === 'mine' ? w.ord : w.job; return o && o.t === 'mine' && (byId_dep(o.d) || {}).k === d.k; }).length; const v = (G.stock[d.k] + 40 + all * 70) / W[d.k] + dd * 2.2 + n * 14; if (v < bv) { bv = v; best = d; } }
  if (best) u.ord = { t: 'mine', d: best.id }; else if (!tidy(u)) park(u);
}
export const FIX = .4; // volle Reparatur kostet 40 % des Neupreises
export const fixCost = us => { const c = {}; for (const u of us) { const p = (1 - u.hp / hpMax(u)) * FIX; for (const r in UNIT[u.k].c) c[r] = (c[r] || 0) + UNIT[u.k].c[r] * p; } for (const r in c) c[r] = Math.max(1, Math.round(c[r])); return c; };
export const shopFor = u => { let s = null, sd = 1e9; for (const b of G.b) if (b.k === 'works' && b.done >= 1 && b.on) { const d = hyp(b.x - u.x, b.z - u.z); if (d < sd) { sd = d; s = b; } } return s; };
export function sendFix(us) { let n = 0; for (const u of us) if (!u.off && u.hp < hpMax(u) - .5 && !(u.ord && u.ord.t === 'fix')) { const b = shopFor(u); if (b) { order([u], b.x, b.z, { b }); n++; } } return n; }
function fix(u, o, D, M) { // in der Fabrik bleiben, bis alles heil ist, dann zurück an die Arbeit
  const b = byId(o.b), H = hpMax(u); if (!b || b.done < 1) { u.ord = o.nx || null; return; } if (u.hp < H && !go(u, b.x, b.z, BLD[b.k].r + 2.2, b.id)) { if (u.nogo) { u.nogo = 0; u.ord = o.nx || null; } return; }
  if (u.hp < H) { const q = Math.min(H - u.hp, H / 14 * (.25 + .75 * b.f) * MK(b) * DT), c = D.c, p = q / H * FIX; if (Object.keys(c).some(r => G.stock[r] < c[r] * p)) { if (!o.w) { o.w = 1; say(D.n + ' waits for material to be repaired', u.x, u.z); } return; } for (const r in c) G.stock[r] -= c[r] * p; u.hp += q; u.e = Math.min(M, u.e + 25 * b.f * DT); b.pull = (b.pull || 0) + 5 * DT; u.zap = b.id; if (u.hp < H - .01) return; u.hp = H; ev('made', { x: u.x, z: u.z, u: u.k }); }
  u.ord = o.nx || null; u.idleT = G.t + 1; if (!u.ord && D.dmg) u.ord = { t: 'move', x: u.hx, z: u.hz, am: 1 };
}
/* Platz vor der Machine Factory: hier warten Humanoide ohne Arbeit */
export const yard = (b, a = b.a) => [b.x + Math.sin(a) * (BLD.works.r + 5), b.z + Math.cos(a) * (BLD.works.r + 5)];
function layYard(b) { b.yd = 1; const p = yard(b); G.flats.push([...p, 4.6, hAt(b.x, b.z)]); flatten(...p, 4.6, hAt(b.x, b.z)); }
function yardAngle(b) { for (let i = 0; i < 16; i++) { const a = b.a + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .3927, [x, z] = yard(b, a); if (free(x, z, 4.4) && !G.b.some(q => q !== b && !BLD[q.k].flat && hyp(q.x - x, q.z - z) < (q.k === 'wall' ? 5.4 : BLD[q.k].r + 4.2)) && !G.dep.some(d => d.n > 0 && hyp(d.x - x, d.z - z) < d.r + 4)) return a; } return b.a; }
function park(u) { let w = null, wd = 240; for (const b of G.b) if (b.k === 'works' && b.done >= 1) { const d = hyp(b.x - u.x, b.z - u.z); if (d < wd) { wd = d; w = b; } } if (!w) return; const L = G.u.filter(q => q.k === 'mule'), i = L.indexOf(u) % 15, [X, Z] = yard(w), s = Math.sin(w.a), c = Math.cos(w.a), p = (i % 5 - 2) * 1.8, q = ((i / 5 | 0) - 1) * 1.8, x = X + c * p + s * q, z = Z - s * p + c * q; if (hyp(x - u.x, z - u.z) < .7) { u.a += clamp(Math.atan2(Math.sin(w.a - u.a), Math.cos(w.a - u.a)), -.5, .5); return; } if (T.blk[ci(x, z)]) return; u.ord = { t: 'move', x, z, gx: x, gz: z, park: 1 }; }
function tidy(u) { // nichts zu tun: Solarzellen abwischen und Schäden ausbessern
  let s = null, sd = 75; for (const b of G.b) if (!BLD[b.k].foe && b.done >= 1 && (b.dust > .08 || b.hp < hpMax(b) * .96) && !G.u.some(w => w !== u && w.ord && w.ord.t === 'build' && w.ord.b === b.id)) { const d = hyp(b.x - u.x, b.z - u.z); if (d < sd) { sd = d; s = b; } } if (!s) return false; if (!u.td) { u.td = 1; u.hx = u.x; u.hz = u.z; } u.ord = { t: 'build', b: s.id, tidy: 1 }; return true;
}

/* ---------- Roboter ---------- */
function robots() {
  for (const u of [...G.u]) { if (u.o || u.hp <= 0) continue; const D = UNIT[u.k], M = eMax(u); u.px = u.x; u.pz = u.z; u.mv = 0; u.wk1 = 0; u.zap = 0; u.cdn = Math.max(0, (u.cdn || 0) - DT * (.4 + .6 * (G.ck || 1))); u.boost = .35 + .65 * (G.ck || 1);
    if ((G.t * HZ + u.id | 0) % 7 === 0) { const l = lost0(u) ? 1 : 0; if (l && !u.ns) u.nsT = G.t; u.ns = l; }
    if (u.off) { u.e += DT * (1.4 + 5 * solarF()); if (u.e > M * .14) { u.off = 0; ev('wake', { x: u.x, z: u.z }); } else continue; }
    if (D.aura && u.e > 60) for (const w of G.u) if (!w.o && w !== u && !UNIT[w.k].aura && w.e < eMax(w) * .92 && hyp(w.x - u.x, w.z - u.z) < D.aura) { const q = Math.min(24 * DT, eMax(w) - w.e); w.e += q; u.e -= q * .8; if (w.hp < UNIT[w.k].hp) w.hp = Math.min(UNIT[w.k].hp, w.hp + 2 * DT); if (w.off && w.e > 15) w.off = 0; w.zap = u.id; }
    if (u.k === 'mule' && u.ord && u.ord.park && (G.t * HZ + u.id | 0) % 10 === 0) { const p = u.ord; u.ord = null; if (u.man) tidy(u); else autoJob(u); if (!u.ord) u.ord = p; }
    let o = u.ord;
    if (u.e < M * .15 && !(o && o.t === 'charge') && !(o && o.man && o.t === 'move' && u.e > M * .05)) { const [b, d] = charger(u); if (b && (u.e < M * .15)) { if (o && ['mine', 'build', 'scan', 'explore', 'sample', 'deliver', 'haul', 'fix'].includes(o.t)) u.job = o; u.ord = o = { t: 'charge', b: b.id, auto: 1 }; if (u.e < d * (.5 / D.v) && !u.warn) u.warn = 1; } }
    if (!u.man && u.hp < hpMax(u) * .5 && (!o || !o.man && ['mine', 'haul', 'build', 'explore'].includes(o.t)) && (G.t * HZ + u.id | 0) % 20 === 0 && shopFor(u) && !foeNear(u.x, u.z, 16, 0) && Object.keys(D.c).every(r => G.stock[r] > D.c[r] * FIX)) { sendFix([u]); o = u.ord; } // schwer beschädigt: von selbst in die Werkstatt
    if (u.ns && !u.ord && G.t - u.nsT > 2) { let b = null, bd = 1e9; for (const e of T.emit) { const d = hyp(e.x - u.x, e.z - u.z) - e.r; if (d < bd) { bd = d; b = e; } } if (b) { const d = hyp(b.x - u.x, b.z - u.z), k = Math.max(0, d - b.r * .8) / d, p = nearFree(u.x + (b.x - u.x) * k, u.z + (b.z - u.z) * k); u.ord = o = { t: 'move', x: p[0], z: p[1], back: 1 }; u.hx = p[0]; u.hz = p[1]; if (!G.nsSaid) { G.nsSaid = 1; say(D.n + ' has lost the signal and is coming back. Relays extend the range.', u.x, u.z, 1); } } }
    let drain = .06;
    if (o) {
      if (o.t === 'move') { const en = o.am ? foeNear(u.x, u.z, D.rng, 0) : null; if (en) { fire(u, D, en); } else if (go(u, o.gx ?? o.x, o.gz ?? o.z, .6, 0, o.x, o.z) || u.nogo || near(u, o)) { u.ord = null; u.nogo = 0; u.idleT = G.t + 25; } }
      else if (o.t === 'attack') { const t = byId(o.id); if (!t || t.hp <= 0) { u.ord = null; u.hx = u.x; u.hz = u.z; } else { const R = D.rng + (UNIT[t.k] || BLD[t.k]).r - .6; if (hyp(t.x - u.x, t.z - u.z) < R && !t.bur) fire(u, D, t); else go(u, t.x, t.z, R - .8, BLD[t.k] ? t.id : 0); } }
      else if (o.t === 'fix') fix(u, o, D, M);
      else if (o.t === 'charge') { const b = byId(o.b); if (!b || b.done < 1) u.ord = null; else if (go(u, b.x, b.z, BLD[b.k].r + 2.4, b.id)) { const f = b.k === 'lander' ? Math.max(.3, b.f) : b.f, q = Math.min(M - u.e, 42 * f * DT * (D.aura ? 2 : 1)); u.e += q; b.pull = (b.pull || 0) + q * .6; u.zap = b.id; if (u.hp < hpMax(u) * .5) u.hp += 3 * DT; if (u.e >= M * .99) { u.ord = u.job || null; u.job = null; u.warn = 0; if (!u.ord && D.dmg) u.ord = { t: 'move', x: u.hx, z: u.hz, am: 1 }; } } }
      else if (o.t === 'mine') mine(u, D, o);
      else if (o.t === 'haul') haul(u, D, o);
      else if (o.t === 'scan') scan(u, o);
      else if (o.t === 'explore') explore(u, o);
      else if (o.t === 'sample') sample(u, o);
      else if (o.t === 'deliver') { const b = labFor(u); if (b && go(u, b.x, b.z, BLD[b.k].r + .6)) { u.smp = 0; G.stock.samples++; ev('sample', { x: u.x, z: u.z }); say('Rock sample delivered', u.x, u.z); u.ord = u.job; u.job = null; } }
      else if (o.t === 'build') { const b = byId(o.b); if (!b || b.paid === 0 || b.done >= 1 && b.hp >= hpMax(b) - .5 && !(b.dust > .01)) if (o.tidy) { u.ord = null; if (!tidy(u)) { u.td = 0; u.idleT = G.t + 6; if (u.hold) u.ord = { t: 'move', x: u.hx, z: u.hz, man: 1, am: 0 }; else park(u); } } else { const q = u.man || o.man ? nextSite(u, b) : null; if (q) u.ord = { t: 'build', b: q.id, man: 1 }; else { u.ord = u.job && u.job.t === 'mine' ? u.job : null; u.job = null; } } else if (go(u, b.x, b.z, BLD[b.k].r + 1.9, b.id) || u.nogo) { u.nogo = 0; u.a = Math.atan2(b.x - u.x, b.z - u.z); u.wk1 = 2; const m = hpMax(b); if (b.dust) b.dust = Math.max(0, b.dust - DT * .22); if (b.done < 1) { const s = DT / BLD[b.k].t * .4 * (G.ck || 1); b.done = Math.min(1, b.done + s); b.hp = Math.min(m, b.hp + m * s * .85); if (b.done >= 1) { b.hp = Math.max(b.hp, m * .9); T.regrid = true; block(); ev('done', { x: b.x, z: b.z, b: b.k, r: BLD[b.k].r }); if (b.k === 'dish') say('Link to Earth established. Supply pods are available again.', b.x, b.z, 2); if (b.k === 'works') say('Machine Factory online. You can build robots now.', b.x, b.z, 2); } } else b.hp = Math.min(m, b.hp + 9 * DT); } }
    } else if (u.k === 'mule') { if (G.t > (u.idleT || 0) && G.t % 1 < .11) { if (!u.man) autoJob(u); else if (!tidy(u) && !u.hold) park(u); } }
    else if (u.k === 'rover') { if (u.load > 0) { u.ord = { t: 'haul', b: 0 }; u.go = 1; } else if (G.opt.auto && !u.man && G.t > (u.idleT || 0) && G.t % 1 < .11) autoHaul(u); }
    else if (u.k === 'lark') { if (G.t > (u.idleT || 0) && G.t % 1 < .11) { const p = spotFor(u); if (G.opt.survey) u.ord = { t: 'explore' }; else if (p) u.ord = { t: 'sample', i: p.i }; u.sc = 0; } }
    else if (D.dmg) { const e = foeNear(u.x, u.z, D.rng, 0); if (e) fire(u, D, e); else { const al = G.alarm; if (G.opt.guard && al && G.t - al.t < 6 && hyp(al.x - u.hx, al.z - u.hz) < 85 && hyp(al.x - u.x, al.z - u.z) > 5) go(u, al.x, al.z, 5); else if (hyp(u.x - u.hx, u.z - u.hz) > 3) go(u, u.hx, u.hz, 1.5); } }
    drain = u.mv ? .5 : u.wk1 ? .55 : .06; if (D.fly) drain = u.mv ? .75 : .3; if (D.aura) drain *= 1.6; drain *= 1 + (inside(u) ? 0 : G.cold || 0) * .35; if (!(o && u.zap === o.b)) u.e -= drain * DT;
    if (u.e <= 0) { u.e = 0; u.off = 1; u.mv = 0; if (o && o.t !== 'charge') u.job = o.t === 'mine' || o.t === 'build' ? o : null; const [b] = charger(u); u.ord = b ? { t: 'charge', b: b.id } : null; say(D.n + ' ran out of power. The sun will wake it.', u.x, u.z, 1); }
  }
}
export const RN = { metal: '금속', silicon: '규소', water: '물', rare: '희토류', samples: '샘플', fuel: '연료', steel: '강철', poly: '폴리머', chips: '전자부품' };
/* ---------- Marsrover: Behälter leeren und heimfahren ---------- */
const src = o => { if (o.p) { const p = G.pile.find(p => p.id === o.p); return p && { x: p.x, z: p.z, r: .6, id: 0, n: p.n, k: p.k, take: q => { p.n -= q; } }; } const b = byId(o.b); return b && b.done >= 1 && b.k === 'drill' && { x: b.x, z: b.z, r: BLD.drill.r, id: b.id, n: b.bin || 0, k: b.bk, take: q => { b.bin -= q; } }; };
function haul(u, D, o) { // holen, warten bis die Ladung lohnt, ins Lager bringen
  const f = src(o), n = f ? f.n : 0; u.load ||= 0;
  if (u.load > 0 && (u.load >= D.carry - .1 || !f || u.go || u.lk !== f.k || (u.w || 0) > 14)) { u.go = 1; const q = dropFor(u); if (q && go(u, q.x, q.z, BLD[q.k].r + 1.9, q.id)) { G.stock[u.lk] += u.load; G.stat.mined += u.load; ev('drop', { x: u.x, z: u.z, r: u.lk, n: u.load }); u.load = 0; u.go = 0; u.w = 0; if (!o.man || !f) u.ord = null; } return; }
  if (!f || !u.load && n < 3 && !o.man) { u.ord = null; return; }
  if (go(u, f.x, f.z, f.r + 2, f.id)) { u.wk1 = 4; u.a = Math.atan2(f.x - u.x, f.z - u.z) + (u.k === 'rover' ? Math.PI : 0); const q = Math.min(n, D.carry - u.load, 14 * DT); if (q > 0) { f.take(q); u.load += q; u.lk = f.k; } u.w = u.load < 1 ? 0 : (u.w || 0) + DT; } else if (u.nogo) { u.nogo = 0; u.ord = null; }
}
function autoHaul(u) {
  let s = null, bv = 0; const big = u.k === 'rover', test = (o, x, z, n) => { const key = o.p || o.b; let tk = 0; for (const w of G.u) if (w !== u && w.ord && w.ord.t === 'haul' && (w.ord.p || w.ord.b) === key && !w.go) tk += UNIT[w.k].carry; const left = n - tk, v = Math.min(left, 90) + 30 - hyp(x - u.x, z - u.z) * .3; if (left > (big ? 8 : 4) && v > bv && sigAt(x, z)) { bv = v; s = o; } };
  for (const b of G.b) if (b.k === 'drill' && b.bin > 0) test({ b: b.id }, b.x, b.z, b.bin); for (const p of G.pile) if (G.t > (p.bad || 0) && !G.b.some(b => BLD[b.k].foe && hyp(b.x - p.x, b.z - p.z) < 18)) test({ p: p.id }, p.x, p.z, p.n); if (s) u.ord = { t: 'haul', ...s }; return !!s;
}

/* ---------- Drohnen: abtasten, Probe nehmen, heimbringen ---------- */
const GEO = ['Olivine basalt', 'Hematite spherules', 'Layered clay', 'Sulfate veins', 'Fused impact glass', 'Magnetite sand', 'Ancient river gravel', 'Manganese crust'];
const labFor = u => G.b.filter(b => b.done >= 1 && (b.k === 'lab' || b.k === 'lander')).sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0];
export const SCAN = 4.4, DRILL = 3, SCANR = 14;
const danger = (x, z) => G.b.some(b => BLD[b.k].foe && b.sp && hyp(b.x - x, b.z - z) < 30);
const spotFor = u => { let s = null, bd = 150; for (const p of G.spot) { if (p.done || !p.found || !sigAt(p.x, p.z, 1) || G.u.some(w => w !== u && w.ord && w.ord.t === 'sample' && w.ord.i === p.i)) continue; const d = hyp(p.x - u.x, p.z - u.z); if (d < bd && !danger(p.x, p.z)) { bd = d; s = p; } } return s; };
function reveal(x, z) { // was liegt unter dem Sand?
  const hit = []; for (let i = 0; i < SG * SG; i++) if (hyp((i % SG + .5) * SC - x, ((i / SG | 0) + .5) * SC - z) < 11) G.sg[i] = 1;
  const show = d => { if (G.b.some(b => hyp(b.x - d.x, b.z - d.z) < BLD[b.k].r + d.r + .8)) for (let i = 1; i < 200; i++) { const a = i * 2.4, q = 2 + Math.sqrt(i) * 1.3, X = d.x + Math.cos(a) * q, Z = d.z + Math.sin(a) * q; if (free(X, Z, 3) && !G.b.some(b => hyp(b.x - X, b.z - Z) < BLD[b.k].r + d.r + .8)) { d.x = X; d.z = Z; break; } } d.sp = 1; d.met = G.t; hit.push(d.k); ev('reveal', { x: d.x, z: d.z, r: d.k }); say('Skylark found ' + (d.k === 'water' ? 'buried ice' : d.k === 'metal' ? 'iron ore' : d.k === 'silicon' ? 'silica' : 'rare earths'), d.x, d.z, 2); T.msg.at(-1).long = 'About ' + Math.round(d.n / 50) * 50 + ' units, ' + (2 + d.id % 5) + ' meters below the sand.'; };
  for (const d of G.dep) if (!d.sp && hyp(d.x - x, d.z - z) < SCANR + 1) show(d);
  for (const p of G.spot) if (!p.done && !p.found && hyp(p.x - x, p.z - z) < SCANR + 1) { p.found = 1; hit.push('spot'); if (p.dep) { const n = p.dep === 'rare' ? 2200 : 15000, d = { id: G.id++, k: p.dep, x: p.x + 5, z: p.z, n, n0: n, r: 2.4, sp: 0 }; const q = nearFree(d.x, d.z); d.x = q[0]; d.z = q[1]; G.dep.push(d); show(d); } } return hit;
}
function hover(u, x, z) { if (!go(u, x, z, .5)) { u.sc = 0; return 0; } u.sc = (u.sc || 0) + DT; u.wk1 = 3; if (u.sc <= DT * 1.5) { G.stat.scans++; ev('scan', { x, z }); } if (u.sc < SCAN) return 0; u.sc = 0; return 1; }
function scan(u, o) { if (!hover(u, o.x, o.z)) return; const h = reveal(o.x, o.z); if (!h.length) say('Scan: only basalt and dust here', u.x, u.z); u.ord = null; u.idleT = G.t + (o.man ? 4 : 0); }
function sample(u, o) { const p = G.spot.find(p => p.i === o.i); if (!p || p.done) { u.ord = null; return; } if (!go(u, p.x, p.z, .4)) { u.sc = 0; return; } u.sc = Math.max(SCAN, u.sc || 0) + DT; u.wk1 = 3; if (u.sc < SCAN + DRILL) return; p.done = 1; u.smp = 1; u.sc = 0; say('Rock sample taken: ' + GEO[(p.i + G.seed) % GEO.length], p.x, p.z); ev('found', { x: p.x, z: p.z }); u.ord = { t: 'deliver' }; }
function explore(u, o) { // Feld für Feld absuchen, vom Schiff nach außen
  const p = spotFor(u); if (p && !(u.sc > 0)) { u.job = o; o.x = null; u.ord = { t: 'sample', i: p.i }; u.sc = 0; return; }
  if (o.x == null) { let b = null, bd = 1e9; const L = G.b[0]; for (let i = 0; i < SG * SG; i++) { if (G.sg[i]) continue; const x = clamp((i % SG + .5) * SC, 14, S - 14), z = clamp(((i / SG | 0) + .5) * SC, 14, S - 14); if (!sigAt(x, z, 1) || danger(x, z) || G.u.some(w => w !== u && w.ord && w.ord.t === 'explore' && w.ord.i === i)) continue; const d = hyp(x - u.x, z - u.z) + hyp(x - L.x, z - L.z) * 1.5; if (d < bd) { bd = d; b = [x, z, i]; } }
    if (!b) { u.ord = null; u.hx = u.x; u.hz = u.z; u.idleT = G.t + 12; if (G.t > (G.chS || 0)) { G.chS = G.t + 240; say('Everything in signal range is scanned', u.x, u.z, 2); T.msg.at(-1).long = 'A signal relay lets the drones fly farther out.'; } return; } [o.x, o.z, o.i] = b; }
  if (hover(u, o.x, o.z)) { G.sg[o.i] = 1; reveal(o.x, o.z); o.x = null; }
}
export function sendExplore(us) { for (const u of us) { u.ord = { t: 'explore' }; u.job = null; u.sc = 0; } }
const near = (u, o) => { if (hyp(o.x - u.x, o.z - u.z) > 5) { u.nr = 0; return false; } u.nr = (u.nr || 0) + 1; return u.nr > 25; };
function fire(u, D, t) { u.ta = Math.atan2(t.x - u.x, t.z - u.z); if (u.cdn > 0) return; u.cdn = D.cd; u.e = Math.max(0, u.e - D.shot); u.sh = G.t; shoot(u, t, D.dmg * (G.tech.optics ? 1.35 : 1), u.k === 'titan' ? 4 : 2); }
function mine(u, D, o) { // Mit Rover: neben dem Vorkommen aufhäufen. Ohne Rover oder bei vollem Haufen: selbst tragen.
  if ((u.load || 0) >= D.carry || u.load && !(byId_dep(o.d) || {}).n) { const b = dropFor(u); if (!b) return; if (go(u, b.x, b.z, BLD[b.k].r + 1.7, b.id)) { G.stock[u.lk] += u.load; G.stat.mined += u.load; ev('drop', { x: u.x, z: u.z, r: u.lk, n: u.load }); u.load = 0; if (!byId_dep(o.d)?.n || G.b.some(q => q.dep === o.d && q.paid !== 0)) endMine(u, o); else if (!o.man && G.opt.auto && rnd() < .25) u.ord = null; } return; }
  const d = byId_dep(o.d); if (!d || d.n <= 0 || u.nogo) { if (u.nogo && d) d.bad = G.t + 60; const ng = u.nogo; u.nogo = 0; if (ng) u.ord = null; else endMine(u, o); return; } if (u.load && u.lk !== d.k) u.load = 0;
  if (o.sl == null) { const t = new Set(G.u.filter(w => w !== u && w.ord && w.ord.t === 'mine' && w.ord.d === d.id).map(w => w.ord.sl)); let i = 0; while (t.has(i)) i++; o.sl = i; } const an = d.id + o.sl * 1.05 + 1.4, X = d.x + Math.cos(an) * (d.r + .9), Z = d.z + Math.sin(an) * (d.r + .9);
  if (hyp(d.x - u.x, d.z - u.z) < d.r + 1.7) o.nr = (o.nr || 0) + DT; if (o.nr > 5 || go(u, d.x, d.z, .7, 0, X, Z)) { o.nr = 9; u.a = Math.atan2(d.x - u.x, d.z - u.z); u.wk1 = 1; const q = Math.min(d.n, (d.k === 'rare' ? .3 : .55) * (G.tech.tools ? 1.4 : 1) * DT * (G.ck || 1)); d.n -= q; const p = rovers() && (u.load || 0) < .01 ? pile(d.k, 0, d.x + Math.cos(d.id) * (d.r + 2.4), d.z + Math.sin(d.id) * (d.r + 2.4), d.id) : null; if (p && p.n < 90) p.n += q; else { u.load = (u.load || 0) + q; u.lk = d.k; } u.dt = (u.dt || 0) + DT; if (u.dt > 40 && !o.man && G.opt.auto) { u.dt = 0; if ((u.load || 0) < .01) u.ord = null; } }
}

/* ---------- Die Kessh ---------- */
/* ---------- Sandwürmer: spüren Erschütterungen, brechen von unten durch ---------- */
export const WORM = { tell: 2.1, up: 11.5 };
function worm(u) {
  u.px = u.x; u.pz = u.z; u.mv = 0; const D = UNIT.worm;
  if (u.st === 'strike') { u.s += DT; if (u.bur && u.s >= WORM.tell) { u.bur = 0; u.hp1 = u.hp; ev('erupt', { x: u.x, z: u.z }); for (const w of [...G.u]) if (!w.o && !UNIT[w.k].fly && hyp(w.x - u.x, w.z - u.z) < 5.2) hurt(w, w.k === 'titan' ? 500 : 9999, u); for (const b of [...G.b]) if (!BLD[b.k].foe && b.paid !== 0 && hyp(b.x - u.x, b.z - u.z) < BLD[b.k].r + 4.2) hurt(b, D.dmg * (b.k === 'lander' ? .5 : 1), u); }
    if (!u.bur && u.s >= WORM.tell + WORM.up) { u.bur = 1; u.x += Math.sin(u.a) * 21; u.z += Math.cos(u.a) * 21; u.px = u.x; u.pz = u.z; u.n++; u.goal = 0; u.wait = G.t + rr(6, 11); u.st = u.n >= u.max || u.hp < hpMax(u) * .45 ? 'leave' : 'seek'; if (u.st === 'leave') say(u.hp < hpMax(u) * .45 ? 'The sandworm is wounded and flees' : 'The sandworm sinks back into the depths', u.x, u.z, 2); } return; }
  let X, Z; if (u.st === 'leave') { const q = T.dn || T.hv; X = q[0]; Z = q[1]; if (hyp(X - u.x, Z - u.z) < 14) { G.u.splice(G.u.indexOf(u), 1); T.by.delete(u.id); return; } }
  else { let t = byId(u.goal); if ((!t || inside(t)) && G.t > (u.wait || 0)) { let bv = 1e9; for (const b of G.b) { if (BLD[b.k].foe || b.paid === 0 || b.done < 1 || b.k === 'wall' || inside(b)) continue; const v = hyp(b.x - u.x, b.z - u.z) - (b.on ? BLD[b.k].noise || 0 : 0) * (G.tech.dampers ? 22 : 55) + rnd() * 50 + (b.k === 'lander' ? 160 : 0); if (v < bv) { bv = v; t = b; } } for (const w of G.u) { if (w.o || UNIT[w.k].fly || inside(w)) continue; const v = hyp(w.x - u.x, w.z - u.z) - (w.mv ? G.tech.dampers ? 15 : 45 : 0) + rnd() * 40; if (v < bv) { bv = v; t = w; } } u.goal = t ? t.id : 0; if (!t) { u.st = 'leave'; return; } } if (!t) { u.a += .02; X = u.x + Math.sin(u.a) * 9; Z = u.z + Math.cos(u.a) * 9; } else { X = t.x; Z = t.z; if (hyp(X - u.x, Z - u.z) < 1.6) { u.st = 'strike'; u.s = 0; u.a = rr(0, 6.28); for (let i = 0; i < 9 && T.in[ci(clamp(u.x + Math.sin(u.a) * 21, 0, S - 1), clamp(u.z + Math.cos(u.a) * 21, 0, S - 1))]; i++) u.a += .7; ev('rumble', { x: u.x, z: u.z }); return; } } }
  let a = Math.atan2(X - u.x, Z - u.z), da = Math.atan2(Math.sin(a - u.a), Math.cos(a - u.a)); u.a += clamp(da, -.12, .12); const v = D.v * DT * (hyp(X - u.x, Z - u.z) < 12 ? .6 : 1), nx = clamp(u.x + Math.sin(u.a) * v, 4, S - 4), nz = clamp(u.z + Math.cos(u.a) * v, 4, S - 4); if (T.in[ci(nx, nz)] || T.wal[ci(nx, nz)]) { u.a += .5; u.goal = 0; u.wait = G.t + 1.5; return; } u.x = nx; u.z = nz; u.mv = 1; if ((G.t * HZ | 0) % 2 === 0) ev('wake', { x: u.x, z: u.z, a: u.a });
}
function kessh() {
  const D = DIFF[G.diff], K = G.k, night = clamp(dark(), 0, 1);
  for (const u of [...G.u]) { if (!u.o || u.hp <= 0) continue; if (u.k === 'worm') { worm(u); continue; } const U = UNIT[u.k]; u.px = u.x; u.pz = u.z; u.mv = 0; u.cdn = Math.max(0, (u.cdn || 0) - DT); const lit = T.lit[ci(u.x, u.z)] * clamp(-sunEl() * 5 + .3, 0, 1); u.boost = (1 + .22 * night) * (1 - .38 * lit); const pw = (1 + .15 * night) * (1 - .3 * lit); u.lit = lit > .25 ? 1 : 0;
    const scan = (G.t * HZ + u.id | 0) % 4 === 0; if (scan) { const r = u.st === 'raid' ? 20 : u.st === 'guard' ? 17 : 0; const t = r && !(u.st === 'raid' && u.bur && G.t < u.dig) ? foeNear(u.x, u.z, r, 1, u.k === 'brute' ? 'bld' : u.k === 'slinger' ? '' : 'ground') : null; u.tg = t ? t.id : 0; if (t && u.bur) { u.bur = 0; u.up = G.t; ev('burst', { x: u.x, z: u.z }); } }
    if (u.wb && (G.t > u.wbt || !byId(u.wb))) u.wb = 0; const t = u.wb ? byId(u.wb) : u.tg && byId(u.tg);
    if (t && t.hp > 0) { const R = U.rng + (UNIT[t.k] || BLD[t.k]).r + (U.rng < 4 ? .5 : -.6); if (hyp(t.x - u.x, t.z - u.z) <= R) { u.a = Math.atan2(t.x - u.x, t.z - u.z); if (u.cdn <= 0 && G.t - (u.up || -9) > .8) { u.cdn = U.cd; u.sh = G.t; const dm = U.dmg * pw * (u.k === 'brute' && BLD[t.k] ? 1.4 : 1) * (BLD[t.k] && u.k === 'skitter' ? .8 : 1); if (u.k === 'slinger') ev('shard', { x: u.x, z: u.z, X: t.x, Z: t.z }); hurt(t, dm, u); } } else go(u, t.x, t.z, R - .3, BLD[t.k] ? t.id : 0); if (u.st === 'guard') { const h = byId(u.home); if (h && hyp(h.x - u.x, h.z - u.z) > 48) u.tg = 0; } continue; }
    if (u.st === 'guard') { if (u.mad && G.t - u.mad < 9 && u.ax != null) go(u, u.ax, u.az, 2); else if (hyp(u.hx - u.x, u.hz - u.z) > 2) go(u, u.hx, u.hz, 1); else if (rnd() < .006) { const h = byId(u.home); if (h) { const a = rr(0, 6.28), d = BLD[h.k].r + rr(2, 10), p = nearFree(h.x + Math.cos(a) * d, h.z + Math.sin(a) * d); u.hx = p[0]; u.hz = p[1]; } } }
    else if (u.st === 'scout') { const b = u.rep ? null : G.b.find(q => !BLD[q.k].foe && q.paid !== 0 && hyp(q.x - u.x, q.z - u.z) < 19); if (b) { u.rep = 1; say('A Kessh scout has seen the colony. Stop it before it gets home.', u.x, u.z, 1); } if (u.rep) { const h = byId(u.home) || G.b.find(q => BLD[q.k].foe); if (!h) { u.st = 'raid'; continue; } if (go(u, h.x, h.z, BLD[h.k].r + 3, h.id)) { u.st = 'guard'; u.hx = u.x; u.hz = u.z; if (!K.found) { K.found = G.t; say('The Kessh know where you are. Expect them after nightfall.', null, null, 1); T.msg.at(-1).long = 'Turrets stop them, and a closed shield wall keeps them outside.'; } } } else if (go(u, u.gx, u.gz, 6) || u.nogo) { u.nogo = 0; const L = G.b[0], a = rr(0, 6.28), r = rr(6, 40), p = nearFree(clamp(L.x + Math.cos(a) * r, 16, S - 16), clamp(L.z + Math.sin(a) * r, 16, S - 16)); u.gx = p[0]; u.gz = p[1]; } }
    else if (u.st === 'raid') { if (u.bur) u.boost *= 1.15; let q = byId(u.goal); if (u.nogo) { u.nogo = 0; u.lostN = (u.lostN || 0) + 1; if (u.lostN > 5) { G.u.splice(G.u.indexOf(u), 1); T.by.delete(u.id); continue; } const O = G.b.filter(b => !BLD[b.k].foe && b.paid !== 0 && b.k !== 'wall'); q = u.lostN > 2 ? O[0] : O[rnd() * O.length | 0]; u.goal = q ? q.id : 0; } if (!q) { q = G.b.filter(b => !BLD[b.k].foe && b.paid !== 0 && b.k !== 'wall').sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0]; if (!q) continue; u.goal = q.id; } go(u, q.x, q.z, BLD[q.k].r + 1, q.id); if (u.bur && rnd() < .3) ev('trail', { x: u.x, z: u.z }); }
  }
  if ((G.t * HZ | 0) % HZ) return; // ab hier einmal je Sekunde
  if (D.raid && (G.lv >= 4 || G.t > SOL * 11) && T.dn) { K.wormT ||= G.t + SOL * .5; if (G.t > K.wormT) { K.wormT = G.t + SOL * rr(1.7, 2.7) * (G.tech.dampers ? 1.8 : 1); for (let i = 0; i < (G.diff === 'hard' && G.lv > 4 && !G.tech.dampers ? 2 : 1); i++) { const w = mkU('worm', T.dn[0] + rr(-30, 30), T.dn[1] + rr(-30, 30)); w.bur = 1; w.st = 'seek'; w.n = 0; w.max = Math.max(1, { easy: 2, medium: 3, hard: 4 }[G.diff] - (G.tech.dampers ? 1 : 0)); w.wait = 0; } say('Something huge is moving under the dunes', T.dn[0], T.dn[1], 1); T.msg.at(-1).long = K.wormS ? 'A sandworm. Get your machines behind the wall, or have turrets ready.' : 'A sandworm. It follows vibration and swallows what stands in the open. A closed wall keeps it out, and Quiet running from the lab attracts fewer of them.'; K.wormS = 1; } }
  const HV = G.b.filter(b => BLD[b.k].foe); if (!HV.length) { if (!K.gone) { K.gone = 1; say('The last nest has fallen. The valley is silent.', null, null, 2); } return; }
  for (const h of HV) { h.brood = Math.min(h.k === 'hive' ? 26 : 9, h.brood + (h.k === 'hive' ? .09 : .035) * (G.diff === 'hard' ? 1.4 : 1)); const w = Math.round((h.k === 'hive' ? 11 : 5) * D.guard), n = G.u.filter(u => u.home === h.id && u.st === 'guard').length; if (n < w && h.brood > 3 && rnd() < .05) { guard(h, rnd() < .3 ? 'slinger' : 'skitter'); h.brood--; } }
  if (!D.raid) return; K.hear += G.noise * (1 + (storming() ? -.6 : 0));
  if (!K.found && !(K.truce > G.t) && K.hear > D.hear && G.t > K.scoutT) { K.scoutT = G.t + SOL * .9; const h = HV[0], L = G.b[0], u = guard(h, 'skitter'); u.st = 'scout'; const p = nearFree(clamp(L.x + rr(-34, 34), 16, S - 16), clamp(L.z + rr(-34, 34), 16, S - 16)); u.gx = p[0]; u.gz = p[1]; if (!K.said) { K.said = 1; say('Something answers your drills from deep below. You are being listened to.', null, null, 1); } }
  const nd = Math.floor(G.t / SOL + .1 - DAYF - .02); if (nd > K.nd) { K.nd = nd; if (K.truce > G.t) { if (!K.trs) { K.trs = 1; } } else if (K.found || G.call && !G.won) raid(HV, G.call && !G.call.big ? 2 : 1); }
  if (G.call && !G.won && !(K.truce > G.t) && !G.call.big && G.t > G.call.t0 + 25) { G.call.big = 1; raid(HV, 1.5); say('The beacon has woken the valley. They are coming in force.', null, null, 1); }
}
function raid(HV, mul) { if (G.u.filter(u => u.st === 'raid').length > 45) return; const D = DIFF[G.diff], K = G.k, n = Math.round((D.raid + D.grow * Math.min(K.raid, 9)) * mul); K.raid++; const T0 = G.b.filter(b => !BLD[b.k].foe && b.paid !== 0 && b.k !== 'wall'); let left = Math.min(n, 44), sent = 0; const hs = [...HV].sort((a, b) => (b.k === 'hive') - (a.k === 'hive')); for (const h of hs) { const m = Math.min(left, Math.max(2, Math.ceil(n / hs.length * (h.k === 'hive' ? 1.6 : .8))), Math.floor(h.brood) + 1); if (m <= 0) continue; h.brood -= m; left -= m; T0.sort((a, b) => hyp(a.x - h.x, a.z - h.z) - hyp(b.x - h.x, b.z - h.z)); const goal = T0[Math.min(T0.length - 1, rnd() * 3 | 0)]; if (!goal) return; for (let i = 0; i < m; i++) { const k = K.raid > 2 && i % 7 === 4 ? 'brute' : i % 3 === 2 ? 'slinger' : 'skitter', u = guard(h, k); u.st = 'raid'; u.home = 0; u.bur = 1; u.dig = G.t + 4; u.goal = goal.id; sent++; } } if (sent) { K.last = G.t; say(sent > 8 ? 'The ground is shaking. Many Kessh are on the move.' : 'Tremors in the ground. A Kessh party is on the move.', null, null, 1); } }

/* ---------- Abstand halten ---------- */
function apart() {
  const M = T.hash; M.clear(); for (const u of G.u) { if (u.bur) continue; const k = (u.x / 5 | 0) * 1000 + (u.z / 5 | 0); let a = M.get(k); if (!a) M.set(k, a = []); a.push(u); }
  for (const u of G.u) { if (u.bur || u.k === 'worm') continue; const D = UNIT[u.k], X = u.x / 5 | 0, Z = u.z / 5 | 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const a = M.get((X + i) * 1000 + Z + j); if (a) for (const w of a) { if (w.id <= u.id || !!UNIT[w.k].fly !== !!D.fly) continue; const dx = w.x - u.x, dz = w.z - u.z, d = hyp(dx, dz), R = D.r + UNIT[w.k].r; if (d < R) { const p = (R - d) * .28, nx = d > .01 ? dx / d : Math.cos(u.id), nz = d > .01 ? dz / d : Math.sin(u.id), wu = UNIT[w.k].r / R * 2, ww = D.r / R * 2; push(u, -nx * p * wu, -nz * p * wu); push(w, nx * p * ww, nz * p * ww); } } } if (!D.fly) { const id = T.blk[ci(u.x, u.z)], b = id && byId(id); if (b) { const dx = u.x - b.x, dz = u.z - b.z, d = hyp(dx, dz) || 1, R = BLD[b.k].r + .6; if (d < R) { u.x += dx / d * Math.min(.4, R - d); u.z += dz / d * Math.min(.4, R - d); } } } }
}
const push = (u, x, z) => { if (UNIT[u.k].fly || T.pass[ci(u.x + x, u.z + z)] && !(u.o && T.wal[ci(u.x + x, u.z + z)])) { u.x += x; u.z += z; } };

/* ---------- Sicht ---------- */
export function vision() {
  const V = T.vis; V.fill(0); const nf = 1 - .3 * clamp(-sunEl() * 4, 0, 1) - .3 * storming(); const mark = (x, z, r) => { const R = r / C, X = x / C, Z = z / C, a = Math.max(0, Math.floor(Z - R)), b = Math.min(N - 1, Math.ceil(Z + R)); for (let j = a; j <= b; j++) { const w = R * R - (j + .5 - Z) ** 2; if (w <= 0) continue; const s = Math.sqrt(w), i0 = Math.max(0, Math.ceil(X - s - .5)), i1 = Math.min(N - 1, Math.floor(X + s - .5)); for (let i = i0; i <= i1; i++) { V[j * N + i] = 1; T.seen[j * N + i] = 1; } } };
  for (const u of G.u) if (!u.o) mark(u.x, u.z, UNIT[u.k].vis * (u.off ? .4 : nf)); for (const b of G.b) if (BLD[b.k].vis && b.paid !== 0) mark(b.x, b.z, b.done < 1 ? 7 : Math.max(BLD[b.k].dmg ? BLD[b.k].rng + 3 : BLD[b.k].vis * nf, (BLD[b.k].light || 0) * .9)); T.visv = (T.visv || 0) + 1;
  if (!G.met && G.u.some(u => u.o && !u.bur && V[ci(u.x, u.z)])) { G.met = G.t; const u = G.u.find(u => u.o && !u.bur && V[ci(u.x, u.z)]); say('Contact. You are not alone on Mars.', u.x, u.z, 1); T.msg.at(-1).long = 'The Kessh live here. They need no power and no air from you, and they love the dark.'; }
  for (const b of G.b) if (BLD[b.k].foe && !b.sp && V[ci(b.x, b.z)]) { b.sp = 1; say(BLD[b.k].n + ' discovered', b.x, b.z, 1); }
}

/* ---------- Ankunft: vom Schiff zu Fuß in die Kuppel ---------- */
function walkIn(n, x, z, per) { const H = G.b.filter(b => b.done >= 1 && BLD[b.k].home).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0]; for (let i = 0; i < n; i++) { const p = nearFree(x + rr(-1.5, 1.5), z + rr(-1.5, 1.5)); G.ppl.push({ k: 'human', o: 0, x: p[0], z: p[1], px: p[0], pz: p[1], a: 0, to: H ? H.id : 0, n: per, t: G.t + i * .9, id: 'h' + (G.id++) }); } }
function arrive() { for (const p of [...G.ppl]) { p.px = p.x; p.pz = p.z; p.mv = 0; if (G.t < p.t) continue; const b = byId(p.to); let in_ = !b; if (b) { const d = hyp(b.x - p.x, b.z - p.z), R = BLD[b.k].r + .9; if (p.st > 12) { const v = Math.min(d, 2.6 * DT); p.a = Math.atan2(b.x - p.x, b.z - p.z); p.x += Math.sin(p.a) * v; p.z += Math.cos(p.a) * v; p.mv = 1; in_ = d < R; } else { const x = p.x, z = p.z; in_ = go(p, b.x, b.z, R, b.id); p.st = hyp(p.x - x, p.z - z) < .02 ? (p.st || 0) + 1 : 0; } } /* zugebauter Weg: zwischen den Gebäuden hindurch */ if (in_ || G.t - p.t > 75) { G.ppl.splice(G.ppl.indexOf(p), 1); G.pop += p.n; if (b) ev('enter', { x: p.x, z: p.z }); if (!G.ppl.length) say(p.n ? 'The settlers have moved in' : 'The crew has moved into the ' + (b ? BLD[b.k].n.toLowerCase() : 'ship'), b && b.x, b && b.z, 2); } } }

/* ---------- Mission ---------- */
export const NEED = { o2: 120, food: 100, water: 200, fuel: 120, cap: 3000 };
const capSum = () => G.b.reduce((s, b) => s + (b.done >= 1 && BLD[b.k].cap || 0) * MK(b), 0), nU = k => G.u.filter(u => u.k === k).length;
export function goals(lv = G.lv) { const B = (k, m = 1) => ({ k, n: BLD[k].n, v: count(k), m }), V = (k, n, v, m) => ({ k, n, v, m }); return {
  1: () => [B('works'), V('power', 'Solar arrays and wind turbines', count('solar') + count('wind'), 3), V('mule', 'Humanoids', nU('mule'), 8)],
  2: () => [B('lab'), B('data'), B('relay'), V('drill', 'Drill rigs', count('drill'), 3), V('battery', 'Power storage', capSum(), NEED.cap)],
  3: () => [B('dish'), B('pad'), B('dome'), V('oxygen', 'Oxygen reserve', G.o2, NEED.o2), V('green', 'Food reserve', G.food, NEED.food), V('water', 'Water reserve', G.stock.water, NEED.water), V('fuel', 'Fuel for the flight home', G.stock.fuel, NEED.fuel)],
  4: () => [V('people', 'People', Math.floor(G.pop), 30), B('quarter'), B('clinic'), B('park'), V('steel', 'Steel in store', G.stock.steel, 100), V('port', 'Flights to Earth and back', G.trade || 0, 1)],
  5: () => [V('people', 'People', Math.floor(G.pop), 100), B('uni'), B('arco'), V('chips', 'Electronics in store', G.stock.chips, 80), V('reactor', 'Fission reactors', count('reactor'), 2)],
  6: () => [V('people', 'People', Math.floor(G.pop), 250), B('hall'), B('fusion'), V('sat', 'Content people', Math.round(G.sat * 100), 90), V('self', 'Seconds without help from Earth', Math.floor(G.self), SOL)] }[lv](); }
function levelUp() { if (G.lv === 3 || G.free) return; if (ready() < 1) return; if (G.lv === 6) { G.free = G.t; ev('free', {}); return; } G.lv++; const nw = Object.values(BLD).filter(D => D.lv === G.lv).map(D => D.n); ev('level', { lv: G.lv }); say('Level ' + G.lv + ': ' + LEVEL[G.lv][0], null, null, 2); T.msg.at(-1).long = 'New: ' + nw.join(', '); }

/* ---------- Menschen: Bedürfnisse, Zuzug ---------- */
export const homes = () => G.b.reduce((s, b) => s + (b.done >= 1 && BLD[b.k].home || 0) * MK(b), 0);
function people() { // einmal je Sekunde
  for (const r in G.stock) { const o = T.ls && T.ls[r] != null ? T.ls[r] : G.stock[r]; G.flow[r] = lerp(G.flow[r] || 0, G.stock[r] - o, .06); } for (const k of ['o2', 'food']) { G.flow[k] = lerp(G.flow[k] || 0, G[k] - (T.ls ? T.ls[k] : G[k]), .06); } T.ls = { ...G.stock, o2: G.o2, food: G.food };
  levelUp(); if (!G.won) return; const p = G.pop, N_ = {}, eat = (o, k, q) => { const n = q * p, g = Math.min(o[k], n); o[k] -= g; return n ? g / n : 1; };
  N_.Air = eat(G, 'o2', .0055); N_.Food = eat(G, 'food', .0055); N_.Water = eat(G.stock, 'water', .0018); const H = G.b.filter(b => b.done >= 1 && BLD[b.k].home); N_.Warmth = H.length ? H.reduce((s, b) => s + (b.on ? b.f : 0), 0) / H.length : 0; N_.Homes = Math.min(1, homes() / Math.max(1, p));
  const sv = k => Math.min(1, G.b.reduce((s, b) => s + (b.done >= 1 && b.on && BLD[b.k].serve && BLD[b.k].serve[0] === k ? BLD[b.k].serve[1] * MK(b) * b.f : 0), 0) / Math.max(1, p)); if (G.lv >= 4 && p > 12) { N_.Health = sv('health'); N_.Nature = sv('green'); } if (G.lv >= 5) { N_.Schools = sv('school'); N_.Clothing = eat(G.stock, 'poly', .0007); } if (G.lv >= 6) N_.Devices = eat(G.stock, 'chips', .0004);
  for (const k in N_) G.need[k] = lerp(G.need[k] ?? N_[k], N_[k], .06); const v = Object.keys(N_).map(k => G.need[k]), crit = Math.min(G.need.Air, G.need.Food, G.need.Water, G.need.Warmth); G.sat = v.reduce((a, b) => a + b, 0) / v.length * (.4 + .6 * crit); if (G.sat > .75 && p < homes()) G.pop = Math.min(homes(), p + (.025 + p * .0011) * (G.sat - .5) * 2); else if (crit < .35 && p > 6) { G.pop = Math.max(6, p - .02 * p ** .7); if (G.t > (G.crS || 0)) { G.crS = G.t + 120; const w = Object.keys(N_).filter(k => ['Air', 'Food', 'Water', 'Warmth'].includes(k)).sort((a, b) => G.need[a] - G.need[b])[0]; say('People are leaving. They lack ' + w.toLowerCase() + '.', null, null, 1); } } if (G.lv >= 6 && G.sat > .85) G.self++; else if (G.lv >= 6) G.self = Math.max(0, G.self - 2);
}
export const PEACE = 250; export function peace() { if (!has('uni') || G.stock.water < PEACE || G.k.truce > G.t) return false; G.stock.water -= PEACE; G.k.truce = G.t + SOL * 4; say('The Kessh accept the water. There is peace for four sols.', null, null, 2); return true; }
export const ready = () => { const g = goals(); return g.reduce((s, x) => s + Math.min(1, x.v / x.m), 0) / g.length; };
export function callCrew() { if (G.lv !== 3 || G.call || G.won || ready() < 1) return false; G.call = { t0: G.t, t: G.t + SOL }; say('Crew ship on its way. Arrival in one sol. Hold the landing pad.', null, null, 2); return true; }
export function callPod() { if (!has('dish') || G.pod || G.t < G.podT) return false; const d = G.b.find(b => b.k === 'dish'), a = rr(0, 6.28); let p = null; for (let i = 0; i < 40 && !p; i++) { const x = d.x + Math.cos(a + i) * (9 + i * .4), z = d.z + Math.sin(a + i) * (9 + i * .4); if (free(x, z, 2.5) && !G.b.some(b => hyp(b.x - x, b.z - z) < BLD[b.k].r + 3)) p = [x, z]; } p ||= nearFree(d.x + 10, d.z); G.pod = { x: p[0], z: p[1], t: G.t + 12 }; G.podT = G.t + SOL * 1.5; ev('pod', { x: p[0], z: p[1] }); say('Supply pod leaves orbit and enters the atmosphere', p[0], p[1], 2); return true; }
function mission() {
  if (G.pod && G.t >= G.pod.t) { loot({ metal: 160, silicon: 160, rare: 25 }, G.pod.x, G.pod.z); G.pod = null; G.self = 0; say('Supply pod down. The Rovers fetch 160 metal, 160 silicon and 25 rare earths.', null, null, 2); }
  if (G.call && !G.won && G.t >= G.call.t) { const p = G.b.find(b => b.k === 'pad' && b.done >= 1); if (!p) { if (!G.call.wait) { G.call.wait = 1; say('The crew ship is circling. It needs a landing pad.', null, null, 1); } } else if (!G.call.land) { G.call.land = G.t; G.call.p = p.id; ev('crew', { x: p.x, z: p.z }); say('Crew ship on final approach', p.x, p.z, 2); } else if (G.t - G.call.land > 13 && !G.call.out) { G.call.out = 1; walkIn(6, p.x + Math.sin(.4) * 7.5, p.z + Math.cos(.4) * 7.5, 0); } else if (G.call.out && !G.ppl.length) { G.won = G.t; G.pop = 6; G.lv = 4; G.stock.fuel = Math.max(0, G.stock.fuel - 40); ev('won', {}); } }
  if (G.t > G.nflare - 20 && !G.flare) { G.flare = { a: G.nflare, b: G.nflare + 45 }; say('Solar flare on its way', null, null, 1); T.msg.at(-1).long = 'Mars has no magnetic field to stop it. For a while the signal reaches less far and the computers run slower.'; }
  if (G.flare && G.t > G.flare.b) { G.flare = null; G.nflare = G.t + SOL * rr(2.2, 4); say('The solar flare has passed'); }
  if (G.t > G.nstorm - 35 && !G.storm) { const l = rr(55, 95); G.storm = { a: G.nstorm, b: G.nstorm + l }; say('Dust storm in 35 seconds. Solar will fail, wind will rise.', null, null, 1); }
  if (G.storm && G.t > G.storm.b) { G.storm = null; G.nstorm = G.t + SOL * rr(1.1, 2.1) * (season() === 'Dust season' ? .7 : 1.15); say('The storm is over', null, null, 0); }
  if (G.t > G.meteor) { G.meteor = G.t + SOL * rr(1.6, 2.6); const L = G.b[0]; for (let i = 0; i < 60; i++) { const a = rr(0, 6.28), d = rr(34, 75), x = L.x + Math.cos(a) * d, z = L.z + Math.sin(a) * d; if (x > 20 && z > 20 && x < S - 20 && z < S - 20 && free(x, z, 3.4) && !G.b.some(b => hyp(b.x - x, b.z - z) < 14) && !G.dep.some(b => hyp(b.x - x, b.z - z) < 9)) { G.dep.push({ id: G.id++, k: 'rare', x, z, n: 600, n0: 600, r: 2.2, sp: 1, met: G.t }); ev('meteor', { x, z }); T.impact = [x, z, G.t + 2.6]; say('Meteorite impact. Rare earths in the crater.', x, z, 2); break; } } }
  const g = Math.max(.12, .62 + .42 * vnoise(G.t / 37, 1.5, G.seed & 255) + .16 * vnoise(G.t / 9, 4.5, G.seed & 255)); G.wind = lerp(G.wind, g * (1 + 1.9 * storming()), .03);
}

/* ---------- Nächster Schritt ---------- */
export function next() {
  const c = count, site = k => G.b.some(b => b.k === k), m = nU('mule'), pend = k => G.b.some(b => b.k === k && b.done < 1), bld = (k, txt) => { for (const q in BLD[k].c) if (GOODS.includes(q) && G.stock[q] < BLD[k].c[q] && (BLD[q].lv || 1) <= G.lv) { if (!site(q)) return bld(q, BLD[k].n + ' needs ' + RN[q] + ': build the ' + BLD[q].n.toLowerCase()); return { txt: BLD[k].n + ' needs ' + RN[q] + ' (' + Math.floor(G.stock[q]) + ' of ' + BLD[k].c[q] + ')', w: 1 }; } return { txt: txt || 'Build: ' + BLD[k].n, b: k }; };
  if (G.free) return null; if (G.call && !G.won) return { txt: 'Hold the landing pad until the crew is down' };
  if (!site('solar') && !site('wind')) return bld('solar', 'Build a solar array'); if (!site('works')) return bld('works', 'Build the Machine Factory'); if (!has('works')) return { txt: G.b.some(b => b.k === 'works' && b.paid === 0) ? 'Material for the Machine Factory is on its way to the storage yard' : 'Your Humanoids are building the Machine Factory' };
  if (G.pw && G.pw.f < .95) return bld(sunEl() > .2 ? 'solar' : 'battery', 'Power is short: more plants, more batteries'); if (G.cpu && G.cpu.load > G.cpu.cap + .4 && !pend('data')) return bld('data', 'More computing power: build a data center');
  if (G.b.filter(b => b.k === 'drill' && b.bin > 90).length + G.pile.filter(p => p.n > 85).length > 2 && nU('rover') < 9) return { txt: 'Ore is waiting: build another Rover', sel: 'works' };
  if (G.won && G.sat < .8) { const w = Object.keys(G.need).sort((a, b) => G.need[a] - G.need[b])[0], q = { Air: 'oxygen', Food: 'green', Water: 'drill', Warmth: 'battery', Homes: G.lv > 4 ? 'arco' : 'quarter', Health: 'clinic', Nature: 'park', Schools: 'uni', Clothing: 'poly', Devices: 'chips' }[w]; if (!pend(q)) return bld(q, 'People lack ' + w.toLowerCase() + ': ' + (w === 'Water' ? 'put a drill rig on ice' : BLD[q].n)); }
  if (G.k.found && G.diff !== 'peaceful' && c('turret') < 2 && !pend('turret')) return bld('turret', 'The Kessh know you: build turrets');
  const g = goals().find(x => x.v < x.m && !pend(x.k)); if (!g) return G.lv === 3 ? { txt: 'Everything is ready. Call the crew.', call: 1 } : null; const left = ' (' + Math.floor(g.v) + ' of ' + g.m + ')';
  if (g.k === 'power') return bld(c('solar') > c('wind') ? 'wind' : 'solar', 'More power' + left); if (g.k === 'mule') return { txt: 'Build more Humanoids' + left, sel: 'works' }; if (g.k === 'drill') return bld('drill', 'Put drill rigs on deposits' + left); if (g.k === 'battery') return bld('battery', 'Store power for the night' + left);
  if (g.k === 'dish' && G.stock.rare < 15) return { txt: G.dep.some(d => d.sp && d.k === 'rare') ? 'Bring in rare earths for the antenna' : 'The Skylark is looking for rare earths' };
  if (g.k === 'water' || ['oxygen', 'green', 'fuel', 'dome'].includes(g.k) && G.stock.water < 5) return G.dep.some(d => d.sp && d.k === 'water') ? bld('drill', 'Dig more ice' + (g.k === 'water' ? left : '')) : { txt: 'The Skylark is looking for ice' };
  if (g.k === 'people') return homes() <= G.pop + 3 ? bld(G.lv > 4 ? 'arco' : 'quarter', 'More homes for more people') : { txt: 'The colony is growing' + left }; if (g.k === 'sat') return { txt: 'Keep people content' + left }; if (g.k === 'self') return { txt: 'Live without deliveries from Earth' + left };
  if (g.k === 'port' && has('port')) return { txt: windowOpen() ? 'Launch the rocket to Earth' : 'Wait for the launch window', sel: 'port' }; if (g.k === 'port' && !G.tech.rocketry || g.k === 'fusion' && !G.tech.fusion) return g.k === 'port' ? { txt: 'Research rocketry in the lab', sel: 'lab' } : { txt: 'Fly to Earth six times to get the fusion core (' + (G.trade || 0) + ' of 6)', sel: 'port' };
  return has(g.k) && g.m > 2 ? { txt: g.n + left } : bld(g.k);
}

/* ---------- Ein Schritt ---------- */
export function step() {
  G.t += DT; T.budget = S > 800 ? 1 : 3; if (G.ppl.length) arrive(); if ((G.t * HZ | 0) % 20 === 0) warmth(); climate(); mission(); if ((G.t * HZ | 0) % 10 === 0) { plans(); people(); G.pile = G.pile.filter(p => p.n > .3 || p.d && (byId_dep(p.d) || {}).n > 0); } power(); if ((G.t * HZ | 0) % 5 === 0) network(); buildings(); robots(); kessh(); apart(); if ((G.t * HZ | 0) % 3 === 0) vision();
}

/* ---------- Bühne für das Hauptmenü ---------- */
export function demo() {
  newGame('peaceful', 20261, 320); const L = G.b[0]; G.o2 = G.food = 150; T.seen.fill(1); G.t = SOL * .492; for (const d of G.dep) d.sp = 1; G.sg = new Array(SG * SG).fill(1); G.nstorm = 1e9; G.meteor = 1e9; G.wind = .7; for (const r in G.stock) G.stock[r] = 9999; for (const k in TECH) G.tech[k] = 1; G.lv = 6; const W = [['dome', 17, 12], ['green', -13, 7], ['works', 3, 17], ['port', 27, 1], ['solar', -11, -7], ['solar', -18, -4], ['solar', -12, -14], ['solar', -20, -12], ['wind', 14, -13], ['wind', 22, -16], ['wind', -25, 4], ['data', 24, 14], ['dish', -7, 21], ['relay', 17, 24], ['mast', 9, -6], ['mast', -20, 14], ['battery', 5, -14], ['lab', -20, 22], ['oxygen', 33, 13], ['turret', 0, 30], ['pad', -4, 40], ['arco', -27, 34], ['quarter', 32, 28], ['park', 8, 52]];
  for (const [k, x, z] of W) { let p = null; for (let i = 0; i < 160 && !p; i++) { const r = Math.sqrt(i) * .9, X = L.x + x + Math.cos(i * 2.4) * r, Z = L.z + z + Math.sin(i * 2.4) * r; if (free(X, Z, BLD[k].r * .8) && !G.b.some(b => hyp(b.x - X, b.z - Z) < BLD[b.k].r + BLD[k].r + 1) && !G.dep.some(d => hyp(d.x - X, d.z - Z) < BLD[k].r + 3)) p = [X, Z]; } if (p) { const b = mk(k, ...p, 1); b.f = 1; if (k === 'works') for (let i = 0; i < 6; i++) b.qu.push({ k: 'mule', p: -99 }); if (k === 'port') b.fuel = 1; } }
  L.a = 2.0;
  for (const [k, n] of [['mule', 9], ['rover', 3], ['sentinel', 4], ['lark', 2]]) for (let i = 0; i < n; i++) { const p = nearFree(L.x + rr(-20, 20), L.z + rr(6, 34)); mkU(k, ...p); } G.pw = { gen: 1, use: 1, st: 1, cap: 1, f: 1 }; network(); for (let i = 0; i < 30; i++) step(); return L;
}
