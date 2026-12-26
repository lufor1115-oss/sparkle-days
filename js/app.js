/* =============================================================
   반짝이의 크리스마스 선물 — 앱 본체
   - 이름·생일·사진·목소리는 태블릿(IndexedDB)에만 저장됩니다.
   - 이 코드에는 개인 정보가 들어 있지 않습니다.
   ============================================================= */
'use strict';
const VERSION = 'v2.0.1';
const QS = new URLSearchParams(location.search);
const SPEED = Math.max(0.1, +QS.get('speed') || 1);   // 검사용 배속

/* ---------------- 장소 좌표 (새 여행지 폴더가 생겨도 자동 표시) ---------------- */
const PLACES = {
  // 국내
  '대구':[128.601,35.871],'부산':[129.118,35.153],'경주':[129.219,35.835],'안동':[128.518,36.539],'전주':[127.153,35.815],
  '서울':[126.978,37.566],'인천':[126.705,37.456],'수원':[127.028,37.263],'가평':[127.510,37.831],'춘천':[127.730,37.881],
  '강릉':[128.876,37.752],'속초':[128.592,38.207],'평창':[128.390,37.370],'양양':[128.619,38.075],'단양':[128.365,36.985],
  '대전':[127.385,36.350],'세종':[127.289,36.480],'청주':[127.489,36.642],'공주':[127.119,36.446],'부여':[126.910,36.276],
  '태안':[126.298,36.746],'보령':[126.613,36.333],'광주':[126.853,35.160],'담양':[126.988,35.321],'여수':[127.662,34.760],
  '순천':[127.487,34.951],'목포':[126.392,34.812],'남원':[127.390,35.416],'군산':[126.737,35.968],'포항':[129.343,36.019],
  '영덕':[129.365,36.415],'울진':[129.400,36.993],'울산':[129.311,35.538],'통영':[128.433,34.854],'거제':[128.621,34.881],
  '남해':[127.892,34.838],'창원':[128.681,35.228],'진주':[128.108,35.180],'김해':[128.889,35.229],'밀양':[128.746,35.504],
  '청도':[128.734,35.647],'영천':[128.938,35.973],'문경':[128.187,36.586],'상주':[128.159,36.411],'봉화':[128.733,36.893],
  '이월드':[128.563,35.853],'롯데월드':[129.213,35.196] /* 부산 기장 롯데월드 (서울이면 폴더 이름을 「롯데월드(서울)」로) */,
  '울릉도':[130.905,37.484],'독도':[131.866,37.241],'제주':[126.531,33.500],'서귀포':[126.560,33.254],
  // 해외
  '나트랑':[109.197,12.239],'나짱':[109.197,12.239],'다낭':[108.202,16.054],'호이안':[108.335,15.880],'하노이':[105.834,21.028],
  '호치민':[106.660,10.762],'푸꾸옥':[103.967,10.289],'방콕':[100.502,13.756],'푸켓':[98.339,7.880],'치앙마이':[98.993,18.788],
  '세부':[123.885,10.316],'보라카이':[121.925,11.967],'괌':[144.794,13.444],'사이판':[145.751,15.178],'오사카':[135.502,34.694],
  '교토':[135.768,35.012],'도쿄':[139.650,35.676],'후쿠오카':[130.402,33.590],'삿포로':[141.354,43.062],'오키나와':[127.681,26.212],
  '타이베이':[121.565,25.033],'홍콩':[114.169,22.319],'마카오':[113.544,22.199],'상하이':[121.474,31.230],'베이징':[116.407,39.904],
  '싱가포르':[103.820,1.352],'발리':[115.092,-8.341],'코타키나발루':[116.074,5.980],'하와이':[-157.858,21.307],
  '시드니':[151.209,-33.869],'파리':[2.352,48.857],'런던':[-0.128,51.507],'로마':[12.496,41.903],'뉴욕':[-74.006,40.713]
};
const HOME = '대구';
/* 그림이 준비된 여행지 */
const TRIP_ART = {'부산':'busan','경주':'gyeongju','안동':'andong','전주':'jeonju','나트랑':'nhatrang','나짱':'nhatrang'};

/* ---------------- 대사 (목소리 파일 이름 = 대사 번호) ---------------- */
const L = {
  p01:'안녕 {이름}아! 반가워~',
  p02:'나는 눈꽃 요정 반짝이야. 크리스마스가 다가오면 착한 아이를 찾아온단다.',
  p03:'곧 크리스마스인데… {이름}이는 착하게 지내고 있지?',
  p04:'내가 {이름}이를 지켜본 지 벌써…',
  p02b:'나는 눈꽃 요정 반짝이야. 착한 아이를 찾아 반짝반짝 날아다닌단다.',
  p03b:'{이름}이는 요즘 착하게 지내고 있지?',
  p05:'와~ 벌써 이렇게 됐네? 꺄르륵!',
  p06:'우리 함께 {이름}이가 어릴 때 어떻게 지냈는지 같이 볼까?',
  c1:'이때 {이름}이는 정말 꼬마였지!',
  c2:'조금 더 자랐네? 키도 쑥쑥!',
  c3:'그리고 지금의 {이름}이!',
  cN:'이때도 정말 멋졌어!',
  g01:'어? 여기 어딘가에 선물이 숨어 있어!',
  g02:'찾았다! 역시 {이름}이는 최고야!',
  r01:'우와, 이 표정 좀 봐!', r02:'여기 기억나?', r03:'정말 귀엽다~', r04:'이때 진짜 재밌었지?', r05:'꺄르륵, 너무 좋다!',
  t01:'이번엔 우리 여행을 간 추억들을 떠올려볼까?',
  t02:'우리 집은 여기! 자, 출발~',
  t03:'이번엔 바다 건너 더 멀리 가 볼까?',
  place:'{장소}! 여기도 갔었지?',
  t04:'어디로 가 볼까? 가고 싶은 곳을 눌러 봐!',
  y01:'언제 갔을 때 사진을 볼까?',
  h01:'{이름}아, 언제 적 사진을 보고 싶어? 골라 봐!',
  h02:'또 어디 볼까?',
  a01:'보고 싶은 사진을 눌러 봐! 크게 보여 줄게.',
  newp:'이번에는 {장소}에 다녀왔구나?',
  go0:'{이름}아, 같이 가~!',
  go1:'우리 같이 {장소}로 출발~!',
  go2:'와, 저기 {장소}가 보여!',
  hi1:'{이름}아! 또 만났네~ 보고 싶었어!',
  hi2:'짠! 반짝이 왔지롱~ 꺄르륵!',
  hi3:'{이름}이는 오늘도 착하게 지냈지?',
  hi4:'쉿… 반짝이가 살금살금 놀러 왔어!',
  hiM:'좋은 아침, {이름}아! 잘 잤어?',
  hiA:'{이름}아, 오늘 하루 재밌게 놀았어?',
  hiE:'벌써 저녁이네? {이름}이는 오늘 하루 어땠어?',
  hiGap:'우와, 오랜만이야! 그동안 잘 지냈어?',
  hiNew:'어? 새로운 사진이 생겼네! 우리 같이 볼까?',
  hiX:'메리 크리스마스, {이름}아! 오늘은 정말 특별한 날이야!',
  h03:'오늘은 어떤 장소의 사진을 같이 볼까?',
  e01:'{이름}이랑 함께한 시간을 돌아보니 정말 행복하다!',
  e02:'이제 나는 눈꽃 나라로 돌아가야 해…',
  e03:'크리스마스 요정은 착한 아이를 스스로 찾아온단다.',
  e04:'하지만 걱정 마! {이름}이가 엄마 아빠랑 함께 있을 때면 또 나타날 수 있어.',
  e05:'다음에 또 보고 싶으면 엄마 아빠한테 살짝 말해 줘. 그럼 내가 또 올게!',
  e06:'메리 크리스마스, {이름}아!',
  e03b:'반짝이는 착한 아이를 스스로 찾아온단다.',
  e06b:'또 만나자, {이름}아!',
  x01a:'{이름}아, 반짝이가 준비한 선물이 있어! 상자를 콕 눌러 봐!',
  x01b:'짠! 커다란 선물 상자가 왔어. {이름}이가 열어 볼래?',
  x02a:'와아~ 올해 {이름}이의 반짝이는 순간들이야!',
  x02b:'우리가 함께 본 추억들, 다시 한번 볼까?',
  x03:'{이름}이의 추억으로 만든 반짝반짝 선물 완성!',
  x04:'그리고… 엄마 아빠가 {이름}이에게 보내는 편지가 있대!',
  y11:'{이름}아, 사랑해!',
  y12:'{이름}아, 만나서 정말 반가웠어!',
  y13:'오늘도 함께해 줘서 고마워, {이름}아!',
  y14:'{이름}이는 반짝이의 제일 소중한 친구야!',
  y15:'{이름}아, 꿈속에서 또 만나자!',
  r06:'이건 언제 간 거였지? {이름}이는 기억나?',
  n01:'여기는 {이름}이네 동네! 어디 가 볼까?',
  hiS_봄:'벚꽃이 활짝 피었어! {이름}아, 봄이 왔나 봐~',
  hiS_여름:'오늘 덥지? 반짝이가 시원한 눈꽃 바람을 가져왔어!',
  hiS_가을:'알록달록 단풍이 예쁘다~ {이름}이는 무슨 색이 좋아?',
  hiS_겨울:'하얀 눈이 펑펑! {이름}이는 눈사람 만들어 봤어?',
  hiS_생일:'{이름}아, 생일 축하해! 반짝이가 축하하러 날아왔어!',
  f00:'{이름}이 찾기 놀이 하자!',
  f01:'이 사진에서 {이름}이는 어디 있을까? 콕 눌러 봐!',
  f02:'찾았다! 여기 있었네~',
  f03:'와, 금방 찾았네!',
  f04:'다 찾았다! {이름}이는 찾기 대장이야!',
  f05:'음~ 거기는 아니야. 다시 찾아볼까?'
};
/* 대사마다 하윤이 표정 (표정 폴더의 파일 이름) */
const KID = { p01:'깜짝', p02:'기쁨', p03:'궁금', p04:'놀람', p05:'깜짝', p06:'기쁨', c1:'기쁨', c2:'기쁨', c3:'신남', cN:'기쁨',
  g01:'깜짝', g02:'신남', r01:'기쁨', r02:'궁금', r03:'기쁨', r04:'신남', r05:'신남', r06:'궁금', t03:'놀람', t04:'궁금', y01:'궁금', place:'신남',
  h01:'궁금', h02:'궁금', a01:'기쁨', newp:'깜짝', memo:'기쁨', go0:'기쁨', go1:'신남', go2:'깜짝', n01:'신남',
  hi1:'기쁨', hi2:'신남', hi3:'궁금', hi4:'놀람', hiM:'기쁨', hiA:'궁금', hiE:'궁금', hiGap:'놀람', hiNew:'깜짝', hiX:'신남', h03:'궁금',
  hiS_봄:'기쁨', hiS_여름:'신남', hiS_가을:'궁금', hiS_겨울:'궁금', hiS_생일:'신남',
  f00:'신남', f01:'궁금', f02:'신남', f03:'기쁨', f04:'신남', f05:'궁금',
  e01:'기쁨', e02:'슬픔', e03:'슬픔', e04:'기쁨', e05:'기쁨', e06:'신남', x01a:'신남', x01b:'궁금', x02a:'놀람', x02b:'기쁨', x03:'신남', x04:'궁금', y11:'기쁨', y12:'기쁨', y13:'기쁨', y14:'신남', y15:'기쁨' };
/* 표정 이름 → 찾아볼 파일 이름 순서 (표정 폴더에 있는 것 중 앞에서부터) */
const EXPR_ALIASES = {
  기쁨:['기쁨','행복함','행복','웃음','미소','기본','즐거움','신남'],
  신남:['신남','즐거움','신나','기쁨','행복함','웃음'],
  놀람:['놀람','많이 놀람','깜짝','기쁨','행복함','웃음'],
  깜짝:['많이 놀람','깜짝','놀람','기쁨','행복함'],
  궁금:['궁금','갸웃','궁금함','놀람','기쁨','행복함'],
  슬픔:['아쉬움','속상','시무룩'] };   // 「슬픔」 사진은 쓰지 않음 — 기쁨 사진을 살짝 흐리게 대신 씀
const WALK_NAMES = ['걷기', '뒷모습', '걷는'];
const RANDOM_LINES = ['r01','r02','r03','r04','r05'];
const NEAR_KM = 30;   // 집에서 이 거리 안의 곳(또는 위치를 모르는 국내 장소)은 '동네 나들이'로 묶음
const NEAR_TITLE = '동네 나들이';

/* =============================================================
   기본 도구
   ============================================================= */
const $ = id => document.getElementById(id);
const VW = () => innerWidth / 100, VH = () => innerHeight / 100;
const sleep = ms => new Promise(r => setTimeout(r, ms / SPEED));
const rand = (a, b) => a + Math.random() * (b - a);
function el(tag, cls, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
function josa(word, a, b) { // 받침 여부로 조사 선택 (아/야 등)
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xAC00 || c > 0xD7A3) return word + b;
  return word + (((c - 0xAC00) % 28) ? a : b);
}
function roJosa(w) { const c = w.charCodeAt(w.length - 1); if (c < 0xAC00 || c > 0xD7A3) return w + '로'; const j = (c - 0xAC00) % 28; return w + (j === 0 || j === 8 ? '로' : '으로'); }
function fillText(t, vars = {}) {
  const n = S.settings ? S.settings.name : '';
  return t.replace(/\{이름\}아/g, josa(n, '아', '야'))
          .replace(/\{이름\}이/g, josa(n, '이', ''))
          .replace(/\{이름\}/g, n)
          .replace(/\{장소\}로/g, vars.place ? roJosa(vars.place) : '')
          .replace(/\{장소\}가/g, vars.place ? josa(vars.place, '이', '가') : '')
          .replace(/\{장소\}/g, vars.place || '');
}

/* =============================================================
   상태
   ============================================================= */
const S = {
  settings: null,   // {name, birth}
  lib: null,        // 불러온 사진 목록
  auto: true, sound: true,
  running: false, giftsFound: 0, giftsTotal: 0, visited: new Set(), giftFound: new Set(), toldTap: false, visitedMap: false,
  urlCache: new Map()
};

/* =============================================================
   저장소 (IndexedDB) — 태블릿 안에만 저장
   ============================================================= */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('sparkle-days', 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('kv'); d.createObjectStore('blobs'); };
      r.onsuccess = () => { DB.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = DB.db.transaction(store, mode); const s = t.objectStore(store);
      const out = fn(s); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error);
    });
  },
  get: (store, key) => DB.tx(store, 'readonly', s => s.get(key)),
  keys: store => DB.tx(store, 'readonly', s => s.getAllKeys()),
  del: (store, key) => DB.tx(store, 'readwrite', s => s.delete(key)),
  put: (store, key, val) => DB.tx(store, 'readwrite', s => s.put(val, key)),
  clear: store => DB.tx(store, 'readwrite', s => s.clear())
};
/* =============================================================
   사진 목록(lib) 저장 — 같은 브라우저에 앱이 두 창 이상 열려 있을 때
   오래된 창이 옛 목록으로 덮어써서 장·여행지가 사라지는 것을 막음.
   저장할 때마다 번호(rev)를 올리고, 내가 읽은 번호와 지금 저장된 번호가 다르면 쓰지 않음.
   ============================================================= */
const LibSync = { ch: null, stale: false };
function saveLib(why, { force = false, lib = S.lib } = {}) {
  return new Promise((res, rej) => {
    const t = DB.db.transaction('kv', 'readwrite'), s = t.objectStore('kv');
    let ok = false;
    const g = s.get('lib');
    g.onsuccess = () => {
      const cur = g.result, curRev = (cur && cur.rev) || 0;
      if (!force && cur && curRev !== (lib.rev || 0)) return;   // 다른 창이 먼저 새로 저장함 → 덮어쓰지 않음
      const before = cur ? { places: cur.places.length, chapters: cur.chapters.length } : null;
      lib.rev = curRev + 1; s.put(lib, 'lib'); ok = true;
      const lg = s.get('libLog');
      lg.onsuccess = () => {
        const log = (lg.result || []).slice(-29);
        log.push({ t: Date.now(), v: VERSION, why, rev: lib.rev, before, places: lib.places.length, chapters: lib.chapters.length });
        s.put(log, 'libLog');
      };
    };
    t.oncomplete = () => {
      if (ok) { try { LibSync.ch && LibSync.ch.postMessage({ rev: lib.rev }); } catch (e) {} res(true); }
      else { console.warn('lib: 다른 창이 먼저 저장함 — 새로 읽음'); location.reload(); res(false); }
    };
    t.onerror = () => rej(t.error);
  });
}
async function libChangedElsewhere() {
  if (!S.lib) return false;
  const cur = await DB.get('kv', 'lib');
  return !!cur && (cur.rev || 0) !== (S.lib.rev || 0);
}
async function blobUrl(key) {
  if (!key) return null;
  if (S.urlCache.has(key)) return S.urlCache.get(key);
  const b = await DB.get('blobs', key); if (!b) return null;
  const u = URL.createObjectURL(b); S.urlCache.set(key, u); return u;
}

/* =============================================================
   사진 압축 파일 불러오기
   ============================================================= */
const IMG_EXT = /\.(jpe?g|png|webp|gif|bmp)$/i, AUD_EXT = /\.(mp3|m4a|aac|ogg|wav)$/i, VID_EXT = /\.(mp4|m4v|mov|webm)$/i;
const RESERVED = ['표정', '여행', '목소리', '소리', '배경', '편지'];
const BG_SLOTS = ['봄', '여름', '가을', '겨울', '크리스마스', '생일'];
const ROOTS = s => /^\d+/.test(s) || RESERVED.includes(s);
/** 사진 촬영일(EXIF) 읽기 — 없으면 '' */
async function photoDate(blob) {
  try {
    const b = new DataView(await blob.slice(0, 131072).arrayBuffer());
    if (b.getUint16(0) !== 0xFFD8) return '';
    let o = 2;
    while (o + 4 < b.byteLength) {
      const m = b.getUint16(o), len = b.getUint16(o + 2);
      if (m === 0xFFE1 && b.getUint32(o + 4) === 0x45786966) {
        const t = o + 10, le = b.getUint16(t) === 0x4949;
        const u16 = x => b.getUint16(t + x, le), u32 = x => b.getUint32(t + x, le);
        const str = x => { let r = ''; for (let k = 0; k < 19; k++) r += String.fromCharCode(b.getUint8(t + x + k)); return r; };
        const scan = (ifd, want) => { const n = u16(ifd); for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (u16(e) === want) return u32(e + 8); } return 0; };
        const ifd0 = u32(4), sub = scan(ifd0, 0x8769);
        const at = (sub && scan(sub, 0x9003)) || scan(ifd0, 0x0132);
        return at ? str(at).replace(/^(\d{4}):(\d\d):(\d\d).*/, '$1-$2-$3') : '';
      }
      if ((m & 0xFF00) !== 0xFF00) break; o += 2 + len;
    }
  } catch (e) {}
  return '';
}
/** 폴더 이름 「롯데월드(부산)」 → 이름 롯데월드, 위치 부산 */
function splitPlace(raw) { const m = raw.match(/^(.*?)\s*[(（]\s*(.+?)\s*[)）]\s*$/); return m ? { name: m[1].trim(), at: m[2].trim() } : { name: raw.trim(), at: '' }; }
function placeLL(p) { return PLACES[p.name] || (p.at && PLACES[p.at]) || null; }
function kmFrom(a, b) { const r = Math.PI / 180, x = (b[0] - a[0]) * r * Math.cos((a[1] + b[1]) / 2 * r), y = (b[1] - a[1]) * r; return Math.hypot(x, y) * 6371; }
function isNear(p) { if (p.region !== '국내') return false; const ll = placeLL(p); return !ll || kmFrom(ll, PLACES[HOME]) <= NEAR_KM; }
/** 영상 첫 장면(1초 지점)을 그림으로 */
function videoPoster(blob) {
  return new Promise(res => {
    const v = document.createElement('video'), u = URL.createObjectURL(blob); let done = false;
    const fin = b => { if (done) return; done = true; URL.revokeObjectURL(u); res(b); };
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
    v.onloadedmetadata = () => { try { v.currentTime = Math.min(1, (v.duration || 2) / 3); } catch (e) { fin(null); } };
    v.onseeked = () => {
      const sc = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
      c.width = Math.round(v.videoWidth * sc) || 320; c.height = Math.round(v.videoHeight * sc) || 240;
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      c.toBlob(b => { if (b) b.dims = [c.width, c.height]; fin(b); }, 'image/jpeg', .82);
    };
    v.onerror = () => fin(null); setTimeout(() => fin(null), 15000);
  });
}
/** 오린 표정 사진을 동화 스티커처럼: 색 보정(붉은 기 줄이기·따뜻한 색) + 상반신 자르기 + 흰 테두리 */
function storybookCutout(src, crop) {
  const w = src.width, h = src.height, g0 = src.getContext('2d'), d0 = g0.getImageData(0, 0, w, h), px = d0.data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0, sr = 0, sg = 0, sb = 0, n = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const i = (y * w + x) * 4; if (px[i + 3] < 128) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    sr += px[i]; sg += px[i + 1]; sb += px[i + 2]; n++;
  }
  if (!n) return src;
  // 색 보정: 한쪽 색으로 쏠린 조명(붉은 조명 등)을 절반쯤 되돌리고, 살짝 밝고 따뜻하게
  const m = (sr + sg + sb) / 3 / n, kr = 1 + (m / (sr / n) - 1) * .55, kg = 1 + (m / (sg / n) - 1) * .55, kb = 1 + (m / (sb / n) - 1) * .55;
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    let r = px[i] * kr, gg = px[i + 1] * kg, b = px[i + 2] * kb;
    r = r * .9 + 26; gg = gg * .9 + 20; b = b * .88 + 14;                 // 그림자 살짝 띄우기 + 따뜻한 색
    const l = (r + gg + b) / 3; r = l + (r - l) * 1.08; gg = l + (gg - l) * 1.08; b = l + (b - l) * 1.08;
    px[i] = r; px[i + 1] = gg; px[i + 2] = b;
  }
  g0.putImageData(d0, 0, 0);
  // 상반신 자르기: 세로로 긴 전신 사진이면 머리부터 몸 절반 정도만
  let cx = x0, cy = y0, cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  if (crop && ch / cw > 1.35) ch = Math.round(Math.max(cw * 1.15, ch * .5));
  const pad = Math.round(Math.max(cw, ch) * .05), ow = Math.round(Math.max(cw, ch) * .022);
  const out = document.createElement('canvas'); out.width = cw + pad * 2; out.height = ch + pad * 2;
  const g = out.getContext('2d');
  // 흰 테두리: 실루엣을 둥글게 퍼뜨려 깔기
  const sil = document.createElement('canvas'); sil.width = out.width; sil.height = out.height;
  const sg2 = sil.getContext('2d'); sg2.drawImage(src, cx, cy, cw, ch, pad, pad, cw, ch);
  sg2.globalCompositeOperation = 'source-in'; sg2.fillStyle = '#fffdf6'; sg2.fillRect(0, 0, sil.width, sil.height);
  for (let a = 0; a < 24; a++) { const t = a / 24 * 6.283; g.drawImage(sil, Math.cos(t) * ow, Math.sin(t) * ow); }
  for (let a = 0; a < 12; a++) { const t = a / 12 * 6.283; g.drawImage(sil, Math.cos(t) * ow * .5, Math.sin(t) * ow * .5); }
  g.drawImage(src, cx, cy, cw, ch, pad, pad, cw, ch);
  // 자른 아랫부분은 부드럽게 사라지게
  if (ch < y1 - y0 + 1) { const gr = g.createLinearGradient(0, out.height - pad - ch * .16, 0, out.height); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, out.width, out.height); g.globalCompositeOperation = 'source-over'; }
  return out;
}
function decodeName(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); }
  catch (e) { return new TextDecoder('euc-kr').decode(u8); }
}
async function shrinkImage(blob, keepAlpha = false, exprName = '', maxSide = 1600) {
  const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const max = keepAlpha ? 1000 : maxSide, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(bmp, 0, 0, w, h); bmp.close && bmp.close();
  if (keepAlpha) { // 배경을 오린(투명) 사진인지 확인
    const px = (x, y) => g.getImageData(x, y, 1, 1).data[3];
    const cut = [px(1, 1), px(w - 2, 1), px(1, h - 2), px(w - 2, h - 2), px(w >> 1, 1)].filter(a => a < 200).length >= 3;
    if (cut) { const sc2 = storybookCutout(c, !WALK_NAMES.includes(exprName)); const b = await new Promise(r => sc2.toBlob(r, 'image/png')); b.cutout = true; b.dims = [sc2.width, sc2.height]; return b; }
  }
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86)); b.dims = [w, h]; return b;
}
async function readZipEntries(file) {
  const zip = await JSZip.loadAsync(file, { decodeFileName: decodeName });
  let entries = [];
  zip.forEach((path, e) => {
    if (e.dir) return;
    const parts = path.split('/').filter(Boolean);
    if (parts.some(p => p === '__MACOSX' || p.startsWith('.'))) return;
    entries.push({ parts, e });
  });
  // 맨 위 폴더(예: 하윤앱사진/) 벗기기 — 맨 위에 낱개 파일(설명 파일 등)이 섞여 있어도 벗김
  for (let k = 0; k < 2; k++) {
    const inDir = entries.filter(x => x.parts.length > 1), top = inDir.length ? inDir[0].parts[0] : null;
    if (top && !ROOTS(top) && inDir.every(x => x.parts[0] === top) && inDir.length >= entries.length * 0.9) {
      entries = entries.filter(x => x.parts.length > 1); entries.forEach(x => x.parts.shift());
    }
  }
  // 정해진 폴더(배경·표정·여행·목소리·소리)가 더 깊이 들어 있으면 그 앞의 감싼 폴더를 벗김
  entries.forEach(x => { const i = x.parts.findIndex(p => RESERVED.includes(p)); if (i > 0 && i < x.parts.length - 1) x.parts = x.parts.slice(i); });
  // '배경' 폴더 없이 계절 폴더(봄·여름·가을·겨울·크리스마스·생일)만 있는 경우도 배경으로
  entries.forEach(x => { if (RESERVED.includes(x.parts[0])) return; const i = x.parts.findIndex(p => BG_SLOTS.includes(p)); if (i >= 0 && i === x.parts.length - 2) x.parts = ['배경', ...x.parts.slice(i)]; });
  entries.sort((a, b) => a.parts.join('/').localeCompare(b.parts.join('/'), 'ko', { numeric: true }));
  return entries;
}
/** 압축 파일 여러 개를 한 번에 불러옵니다 (용량이 크면 나눠서 압축 가능) */
/** merge=true: 지금 사진은 그대로 두고 새 사진만 더함 / false: 전체를 새로 불러옴 */
/* 폴더 이름만 바꿔 다시 넣은 경우(예: 캠핑 → 캠핑장): 같은 사진(파일 이름+크기)이 다른 이름의 사진첩으로 들어오면
   예전 사진첩을 지워 두 군데에 생기지 않게 함 */
function sigOf(fkey) { const [path, size] = fkey.split('|'); return path.split('/').pop() + '|' + (size || ''); }
async function dropRenamed(lib, plMap, chMap, newSigs) {
  const albumOf = t => t.kind === 'chapter' ? chMap.get(t.ckey) : (plMap.get(t.region + '|' + t.place) || { albums: new Map() }).albums.get(t.year);
  const sigTo = new Map(); for (const [sig, t] of newSigs) sigTo.set(sig, albumOf(t));
  const touched = new Set(sigTo.values());
  const keySig = {}; for (const [fk, pk] of Object.entries(lib.fileMap || {})) keySig[pk] = sigOf(fk);
  const gone = [];
  const check = (album, label) => {
    if (!album || touched.has(album) || !album.photos.length) return false;
    const cnt = new Map(); for (const k of album.photos) { const t = sigTo.get(keySig[k]); if (t && t !== album) cnt.set(t, (cnt.get(t) || 0) + 1); }
    const best = Math.max(0, ...cnt.values());
    if (best < Math.max(1, Math.ceil(album.photos.length * 0.8))) return false;
    const tgt = [...cnt].find(([, v]) => v === best)[0]; if (tgt && !album.isNew) tgt.isNew = false;   // 이름만 바뀐 것이면 'NEW' 표시 안 함
    gone.push(label); return true;
  };
  const kill = async album => { for (const k of album.photos) { await DB.del('blobs', k); if (lib.posters && lib.posters[k]) { await DB.del('blobs', lib.posters[k]); delete lib.posters[k]; } }
    for (const [fk, pk] of Object.entries(lib.fileMap)) if (album.photos.includes(pk)) delete lib.fileMap[fk];
    lib.photos = Math.max(0, lib.photos - album.photos.length); };
  for (const [ck, c] of [...chMap]) if (check(c, c.title || ('장 ' + c.order))) { await kill(c); chMap.delete(ck); }
  for (const [pk, p] of [...plMap]) {
    for (const [y, a] of [...p.albums]) if (check(a, (y ? y + ' ' : '') + p.name)) { await kill(a); p.albums.delete(y); }
    if (!p.albums.size) plMap.delete(pk);
  }
  return gone;
}

async function importZip(files, onProg, { merge = false } = {}) {
  files = [...files];
  const prev = await DB.get('kv', 'lib');
  const prevKeys = new Set(prev && prev.albumKeys || []);
  let lib, chMap = new Map(), plMap = new Map(), n = 0;
  const added = { photos: 0, dup: 0, albums: new Set() };
  if (merge && prev) {
    lib = prev; lib.skipped = []; lib.importedAt = Date.now(); lib.fileKeys = lib.fileKeys || [];
    lib.chapters.forEach(c => chMap.set(c.key || ('n' + c.order), c));
    lib.places.forEach(p => plMap.set(p.region + '|' + p.name, { ...p, albums: new Map(p.albums.map(a => [a.year, a])) }));
    n = lib.nextId || (lib.photos + 1000);
  } else {
    await DB.clear('blobs'); S.urlCache.forEach(u => URL.revokeObjectURL(u)); S.urlCache.clear();
    lib = { chapters: [], expressions: {}, places: [], voices: {}, sounds: {}, albumKeys: [], photos: 0, skipped: [], fileKeys: [], importedAt: Date.now() };
  }
  // 이미 넣은 사진 건너뛰기: '지금도 사진첩에 남아 있는 사진'만 건너뜀
  // (사진첩을 지웠거나 빠진 경우에는 같은 파일을 다시 넣으면 다시 들어가야 함)
  lib.fileMap = lib.fileMap || {};
  const newSigs = [];   // 이번에 새로 들어온 사진의 (파일 이름+크기) — 폴더 이름이 바뀐 사진첩 찾기용
  const liveKeys = new Set([...lib.chapters.flatMap(c => c.photos), ...lib.places.flatMap(p => p.albums.flatMap(a => a.photos))]);
  const liveAlbums = new Set([...lib.chapters.map(c => 'c|' + (c.key || ('n' + c.order))), ...lib.places.flatMap(p => p.albums.map(a => 't|' + p.region + '|' + p.name + '|' + a.year))]);
  const legacy = new Set(lib.fileKeys.filter(k => !(k in lib.fileMap)));   // 예전 버전이 남긴 기록(어느 사진인지 모름)
  const isLive = (fkey, target) => {
    if (fkey in lib.fileMap) return liveKeys.has(lib.fileMap[fkey]);
    if (!legacy.has(fkey)) return false;
    const ak = target.kind === 'chapter' ? 'c|' + target.ckey : target.kind === 'trip' ? 't|' + target.region + '|' + target.place + '|' + target.year : '';
    return liveAlbums.has(ak);   // 예전 기록은 그 사진첩이 아직 있을 때만 '이미 있음'으로 봄
  };
  const seen = new Set();
  // 압축하지 않은 목소리 파일(p01.mp3 …)을 바로 고른 경우
  const loose = files.filter(f => AUD_EXT.test(f.name)); files = files.filter(f => !AUD_EXT.test(f.name));
  for (const f of loose) {
    const base = f.name.replace(/\.[^.]+$/, '').replace(/\s*\(\d+\)$/, '').trim(), key = 'au:목소리/' + f.name;
    await DB.put('blobs', key, new Blob([await f.arrayBuffer()], { type: mimeOf(f.name) }));
    const u = S.urlCache.get(key); if (u) { URL.revokeObjectURL(u); S.urlCache.delete(key); }
    lib.voices[base] = key; added.voices = (added.voices || 0) + 1;
  }
  for (let fi = 0; fi < files.length; fi++) {
    let entries = await readZipEntries(files[fi]);
    const memos = new Map();
    for (const x of entries) if (x.parts[0] === '목소리' && /^출처\.txt$/i.test(x.parts[x.parts.length - 1])) lib.voiceCredit = (await x.e.async('string')).trim().split(/\r?\n/)[0].slice(0, 60);
    for (const x of entries) if (/^memo\.txt$|^메모\.txt$/i.test(x.parts[x.parts.length - 1])) {
      memos.set(x.parts.slice(0, -1).join('/'), (await x.e.async('string')).trim().split(/\r?\n/)[0]);
    }
    let i = 0;
    for (const x of entries) {
      i++; onProg && onProg(i, entries.length, fi + 1, files.length);
      const f = x.parts[x.parts.length - 1], dir = x.parts.slice(0, -1), base = f.replace(/\.[^.]+$/, '');
      try {
        const isVid = VID_EXT.test(f);
        if ((AUD_EXT.test(f) || isVid) && dir[0] === '편지') {   // 엄마 아빠 편지(녹음·영상): 마무리 선물 장면에서 하나씩 돌아가며
          const key = 'lt:' + dir.join('/') + '/' + f;
          await DB.put('blobs', key, await x.e.async('blob').then(b => new Blob([b], { type: mimeOf(f) })));
          { const u = S.urlCache.get(key); if (u) { URL.revokeObjectURL(u); S.urlCache.delete(key); } }
          lib.letters = (lib.letters || []).filter(l => l.k !== key); lib.letters.push({ k: key, video: isVid, name: base });
          added.letters = (added.letters || 0) + 1; continue;
        }
        if (AUD_EXT.test(f) && dir[0] !== '목소리' && dir[0] !== '소리') { lib.skipped.push(x.parts.join('/')); continue; }   // 폴더 밖 녹음 원본 등은 저장하지 않음
        if (AUD_EXT.test(f)) {
          const key = 'au:' + dir.join('/') + '/' + f, akey = 'A|' + x.parts.join('/') + '|' + ((x.e._data && x.e._data.uncompressedSize) || '');
          if (lib.fileMap[akey] === key && (lib.voices[base] === key || Object.values(lib.sounds).includes(key))) { added.dup++; continue; }   // 같은 목소리 파일은 다시 넣지 않음
          lib.fileMap[akey] = key;
          await DB.put('blobs', key, await x.e.async('blob').then(b => new Blob([b], { type: mimeOf(f) })));
          { const u = S.urlCache.get(key); if (u) { URL.revokeObjectURL(u); S.urlCache.delete(key); } }
          if (dir[0] === '목소리') { lib.voices[base] = key; added.voices = (added.voices || 0) + 1; }
          else if (dir[0] === '소리') { lib.sounds[soundKind(base)] = key; added.sounds = (added.sounds || 0) + 1; }
          continue;
        }
        if (!IMG_EXT.test(f) && !isVid) { if (!/\.txt$/i.test(f) && !/^~\$/.test(f)) lib.skipped.push(x.parts.join('/')); continue; }
        const top = dir[0];
        let target = null;
        if (top === '표정') { if (!isVid) target = { kind: 'expr', name: base.trim() }; }
        else if (top === '배경' && dir.length >= 2) {
          const slot = BG_SLOTS.find(x => dir[1].includes(x)), tag = (dir.slice(2).join('/') + '/' + base);
          if (slot && !isVid) target = { kind: 'bg', slot, time: /밤|저녁|night/i.test(tag) ? '밤' : /낮|아침|day/i.test(tag) ? '낮' : '', name: dir.slice(1).join('/') + '/' + base };
        }
        else if (top === '여행' && dir.length >= 2) {
          // 여행/국내(해외)/장소/(연도) 가 기본. 국내·해외 폴더를 빼고 여행/장소/(연도) 로 넣어도 읽음
          const hasRegion = /국내|해외/.test(dir[1]) && dir.length >= 3;
          const sp = splitPlace(hasRegion ? dir[2] : dir[1]), year = ((hasRegion ? dir[3] : dir[2]) || '').replace(/[^0-9]/g, '');
          let region = hasRegion ? (dir[1].includes('해외') ? '해외' : '국내') : '국내';
          if (!hasRegion) { const ll = PLACES[sp.name] || (sp.at && PLACES[sp.at]); if (ll && (ll[0] < 124 || ll[0] > 132 || ll[1] < 32.8 || ll[1] > 38.8)) region = '해외'; }
          target = { kind: 'trip', region, place: sp.name, at: sp.at, year, dirKey: dir.join('/') };
          if (/^(표지|cover)$/i.test(base.trim()) && !isVid) target = { kind: 'cover', place: sp.name };
        } else if (top && !RESERVED.includes(top) && dir.length >= 1) {
          // 장 폴더: 「1_하늘채어린이집」처럼 번호가 있으면 번호 순서, 없으면 사진 촬영일 순서
          const m = top.match(/^(\d+)[\s._-]*(.*)$/);
          target = m ? { kind: 'chapter', ckey: 'n' + (+m[1]), order: +m[1], title: (m[2] || '').replace(/[_]+/g, ' ').trim(), dirKey: top }
                     : { kind: 'chapter', ckey: 'u' + top.trim(), order: null, title: top.replace(/[_]+/g, ' ').trim(), dirKey: top };
        }
        if (!target) { lib.skipped.push(x.parts.join('/')); continue; }
        const fkey = x.parts.join('/') + '|' + ((x.e._data && x.e._data.uncompressedSize) || '');
        if (target.kind === 'cover') {   // 장소 폴더의 표지.png → 지도 팻말 그림 (이 기기 안에만 저장)
          const sq = await squareCover(await x.e.async('blob')), ck = 'cv:' + target.place;
          await DB.put('blobs', ck, sq); { const u = S.urlCache.get(ck); if (u) { URL.revokeObjectURL(u); S.urlCache.delete(ck); } }
          (lib.covers = lib.covers || {})[target.place] = ck; added.covers = (added.covers || 0) + 1; continue;
        }
        if ((target.kind === 'expr' || target.kind === 'bg') && fkey in lib.fileMap) {   // 같은 표정·배경 파일이면 다시 넣지 않음(저장 공간·얼굴 기준 재계산 절약)
          const ok0 = lib.fileMap[fkey], liveE = Object.values(lib.expressions || {}).includes(ok0), liveB = Object.values(lib.bgs || {}).some(a => a.some(b => b.k === ok0));
          if (liveE || liveB) { added.dup++; continue; }
        }
        if (target.kind !== 'expr' && target.kind !== 'bg' && (seen.has(fkey) || isLive(fkey, target))) { added.dup++; if (target.kind === 'chapter' || target.kind === 'trip') newSigs.push([sigOf(fkey), target]); continue; }   // 이미 있는 사진은 건너뜀
        seen.add(fkey); if (!lib.fileKeys.includes(fkey)) lib.fileKeys.push(fkey);
        const raw = await x.e.async('blob');
        let key;
        if (isVid) {
          key = await storeVideo(lib, new Blob([raw], { type: /\.webm$/i.test(f) ? 'video/webm' : 'video/mp4' }), 'vd:' + (n++));
        } else {
          const date = target.kind === 'chapter' ? await photoDate(raw) : '';
          const small = await shrinkImage(raw, target.kind === 'expr' && /\.(png|webp)$/i.test(f), target.kind === 'expr' ? target.name : '', target.kind === 'bg' ? 2048 : 1600);
          if (target.kind === 'expr') { lib.cutouts = lib.cutouts || {}; if (small.cutout) lib.cutouts[target.name] = true; else delete lib.cutouts[target.name]; }
          key = 'ph:' + (n++);
          await DB.put('blobs', key, small);
          if (small.dims) (lib.dims = lib.dims || {})[key] = small.dims;
          if (date) target.date = date;
        }
        lib.fileMap[fkey] = key;
        if (target.kind === 'chapter' || target.kind === 'trip') newSigs.push([sigOf(fkey), target]);
        if (target.kind === 'expr') { const was = lib.expressions[target.name]; if (was && was !== key) await DB.del('blobs', was); lib.expressions[target.name] = key; added.exprs = (added.exprs || 0) + 1; }
        else if (target.kind === 'bg') {
          for (const b of ((lib.bgs || {})[target.slot] || [])) if (b.n === target.name && b.k !== key) await DB.del('blobs', b.k);
          const arr = ((lib.bgs = lib.bgs || {})[target.slot] = (lib.bgs[target.slot] || []).filter(b => b.n !== target.name));
          arr.push({ k: key, t: target.time, n: target.name }); added.bgs = (added.bgs || 0) + 1; continue;
        }
        else if (target.kind === 'chapter') {
          if (!chMap.has(target.ckey)) chMap.set(target.ckey, { key: target.ckey, order: target.order, title: target.title, memo: '', photos: [], first: '' });
          const c = chMap.get(target.ckey); c.photos.push(key); if (target.date && (!c.first || target.date < c.first)) c.first = target.date; if (!c.memo && memos.get(target.dirKey)) c.memo = memos.get(target.dirKey);
          if (merge) { c.isNew = true; added.albums.add(c.title || ('장 ' + c.order)); }
        } else {
          const pk = target.region + '|' + target.place;
          if (!plMap.has(pk)) plMap.set(pk, { region: target.region, name: target.place, at: target.at, albums: new Map() });
          const p = plMap.get(pk); if (target.at) p.at = target.at;
          if (!p.albums.has(target.year)) p.albums.set(target.year, { year: target.year, memo: '', photos: [] });
          const a = p.albums.get(target.year); a.photos.push(key); if (!a.memo && memos.get(target.dirKey)) a.memo = memos.get(target.dirKey);
          if (merge) { a.isNew = true; added.albums.add((target.year ? target.year + ' ' : '') + target.place); }
        }
        lib.photos++; if (target.kind !== 'expr') added.photos++;
      } catch (err) { console.warn('skip', x.parts.join('/'), err); lib.skipped.push(x.parts.join('/')); }
    }
    entries = null;
  }
  if (merge && newSigs.length) { const r = await dropRenamed(lib, plMap, chMap, newSigs); added.renamed = r; }
  // 번호 있는 장 먼저(번호 순), 번호 없는 장은 가장 이른 촬영일 순(촬영일이 없는 장은 앞으로)
  lib.chapters = [...chMap.values()].sort((a, b) => {
    const an = a.order != null && !(a.key || '').startsWith('u'), bn = b.order != null && !(b.key || '').startsWith('u');
    if (an !== bn) return an ? -1 : 1;
    if (an) return a.order - b.order;
    return (a.first || '0').localeCompare(b.first || '0');
  });
  lib.places = []; lib.albumKeys = [];
  for (const p of plMap.values()) {
    const albums = [...p.albums.values()].sort((a, b) => (a.year || '0').localeCompare(b.year || '0'));
    albums.forEach(a => { const k = p.region + '|' + p.name + '|' + a.year; if (!merge) a.isNew = prevKeys.size > 0 && !prevKeys.has(k); lib.albumKeys.push(k); });
    lib.places.push({ region: p.region, name: p.name, at: p.at || '', albums, first: albums[0] ? albums[0].year : '' });
  }
  lib.places.sort((a, b) => (a.first || '9').localeCompare(b.first || '9'));
  lib.nextId = n;
  if (added.photos > 0 && (merge || prevKeys.size > 0)) lib.announceNew = true;   // 다음에 반짝이가 "새 사진이 생겼네!"
  lib.lastAdd = { photos: added.photos, dup: added.dup, albums: [...added.albums], bgs: added.bgs || 0, voices: added.voices || 0, sounds: added.sounds || 0, exprs: added.exprs || 0, letters: added.letters || 0, covers: added.covers || 0, renamed: added.renamed || [] };
  await saveLib(merge ? '사진 추가' : '전체 불러오기', { force: true, lib });
  return lib;
}
/** 영상 저장 (태블릿 안에만) + 첫 장면 그림 */
async function storeVideo(lib, blob, key) {
  await DB.put('blobs', key, blob);
  const poster = await videoPoster(blob);
  if (poster) { const pk = key + ':poster'; await DB.put('blobs', pk, poster); (lib.posters = lib.posters || {})[key] = pk; if (poster.dims) (lib.dims = lib.dims || {})[key] = poster.dims; }
  lib.videos = (lib.videos || 0) + 1;
  return key;
}
function mimeOf(f) { const e = f.split('.').pop().toLowerCase(); return { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' }[e] || 'audio/mpeg'; }
function soundKind(base) {
  const b = base.toLowerCase();
  if (/bgm|music|배경/.test(b)) return 'bgm';
  if (/whoosh|fly|날/.test(b)) return 'whoosh';
  if (/page|넘김/.test(b)) return 'page';
  if (/pop|뽁|선물/.test(b)) return 'pop';
  if (/sparkle|chime|magic|반짝/.test(b)) return 'sparkle';
  return b;
}

/* =============================================================
   소리
   ============================================================= */
/* =============================================================
   오르골 캐럴 (배경음악 파일이 없을 때 앱이 직접 연주)
   곡: 징글벨(1857), 고요한 밤(1818), Deck the Halls(웨일스 옛 노래), We Wish You a Merry Christmas(영국 옛 노래),
   Joy to the World(1839) — 모두 저작권이 끝난 곡을 새로 편곡. 틀 때마다 지난번과 다른 곡부터
   ============================================================= */
const SONGS = [
  { bpm: 118, notes: [[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],
    [64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]] },
  { bpm: 84, notes: [[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],
    [69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1],[67,1],[64,1],[67,1.5],[65,.5],[62,1],[60,6]] },
  { bpm: 112, notes: [[67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2],
    [67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2],
    [62,1.5],[64,.5],[65,1],[62,1],[64,1.5],[65,.5],[67,1],[62,1],[64,.5],[66,.5],[67,1],[69,.5],[71,.5],[72,1],[71,1],[69,1],[67,2],
    [67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[69,.5],[69,.5],[69,.5],[69,.5],[67,1.5],[65,.5],[64,1],[62,1],[60,2]] }
];
SONGS.push(
  { bpm: 132, notes: [[62,1],[67,1],[67,.5],[69,.5],[67,.5],[66,.5],[64,1],[64,1],[64,1],[69,1],[69,.5],[71,.5],[69,.5],[67,.5],[66,1],[62,1],[62,1],
    [71,1],[71,.5],[72,.5],[71,.5],[69,.5],[67,1],[64,1],[62,.5],[62,.5],[64,1],[69,1],[66,1],[67,3]] },
  { bpm: 100, notes: [[74,1],[73,.75],[71,.25],[69,1.5],[67,.5],[66,1],[64,1],[62,1.5],[69,.5],[71,1.5],[71,.5],[73,1.5],[73,.5],[74,3],
    [74,.5],[74,.5],[73,.5],[71,.5],[69,.5],[69,.75],[67,.25],[66,.5],[74,.5],[74,.5],[73,.5],[71,.5],[69,.5],[69,.75],[67,.25],[66,.5],
    [66,.5],[66,.5],[66,.5],[66,.5],[66,.25],[67,.25],[69,1.5],[67,.25],[66,.25],[64,.5],[64,.5],[64,.5],[64,.25],[66,.25],[67,1.5],[66,.25],[64,.25],
    [62,.5],[74,1],[71,.5],[69,.75],[67,.25],[66,.5],[67,.5],[66,1],[64,1],[62,3]] });
function nextSongIndex() {   // 지난번과 다른 곡
  let last = -1; try { last = +localStorage.getItem('lastSong'); } catch (e) {}
  let i = Math.floor(Math.random() * SONGS.length); if (SONGS.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (SONGS.length - 1))) % SONGS.length;
  try { localStorage.setItem('lastSong', i); } catch (e) {}
  return i;
}
const MusicBox = {
  on: false, master: null, timer: null, song: 0, idx: 0, next: 0,
  start(ctx) {
    if (this.on || !ctx) return; this.on = true; this.ctx = ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0;
    // 잔향(짧은 메아리 두 겹)
    const d1 = ctx.createDelay(), d2 = ctx.createDelay(), f1 = ctx.createGain(), f2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    d1.delayTime.value = .23; d2.delayTime.value = .37; f1.gain.value = .32; f2.gain.value = .24; lp.type = 'lowpass'; lp.frequency.value = 3800;
    this.bus = ctx.createGain(); this.bus.connect(lp); lp.connect(this.master);
    this.bus.connect(d1); d1.connect(f1); f1.connect(d1); f1.connect(this.master);
    this.bus.connect(d2); d2.connect(f2); f2.connect(d2); f2.connect(this.master);
    this.master.connect(ctx.destination);
    this.song = nextSongIndex(); this.idx = 0; this.next = ctx.currentTime + .3;
    this.timer = setInterval(() => this.pump(), 120); this.setVol(S.sound ? .32 : 0, 1.5);
  },
  note(m, t, len) {
    const c = this.ctx, f = 440 * Math.pow(2, (m + 12 - 69) / 12);
    [[1, .16, 1.9], [2.01, .05, .7], [3.98, .02, .35]].forEach(([mul, v, dec]) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dec, len * .9));
      o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + Math.max(dec, len) + .1);
    });
  },
  switchSong() {   // 마무리 선물 장면: 다른 캐럴로 바꿔 처음부터
    if (!this.on) return false; this.song = nextSongIndex(); this.idx = 0; this.next = this.ctx.currentTime + .4; return true;
  },
  pump() {
    const c = this.ctx; if (!c) return;
    while (this.next < c.currentTime + .6) {
      const sg = SONGS[this.song], b = 60 / sg.bpm;
      if (this.idx >= sg.notes.length) { this.song = (this.song + 1) % SONGS.length; this.idx = 0; this.next += 3; continue; }
      const [m, beats] = sg.notes[this.idx++]; this.note(m, this.next, beats * b); this.next += beats * b;
    }
  },
  setVol(v, dur = .5) { if (!this.master) return; const g = this.master.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v * .55, t + dur); }
};

const Sound = {
  ctx: null, bgm: null, voice: null, voiceSeq: 0,
  unlock() {
    try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); } catch (e) {}
  },
  async startBgm() {
    try {
      if (this.bgm) return;
      if (!S.lib || !S.lib.sounds.bgm) { MusicBox.start(this.ctx); return; }
      const u = await blobUrl(S.lib.sounds.bgm); if (!u) return;
      this.bgm = new Audio(u); this.bgm.loop = true; this.bgm.volume = S.sound ? 0.32 : 0;
      await this.bgm.play();
    } catch (e) {}
  },
  duck(on) { if (this.bgm) gsap.to(this.bgm, { volume: !S.sound ? 0 : on ? 0.12 : 0.32, duration: 0.5 }); MusicBox.setVol(!S.sound ? 0 : on ? .1 : .32); },
  setMute(m) { if (this.bgm) this.bgm.volume = m ? 0 : 0.32; MusicBox.setVol(m ? 0 : .32, .2); if (m) this.stopVoice(); },
  async sfx(kind) {
    if (!S.sound) return;
    try {
      const key = S.lib && S.lib.sounds[kind];
      if (key) { const a = new Audio(await blobUrl(key)); a.volume = 0.6; a.play().catch(() => {}); return; }
      this.synth(kind);
    } catch (e) {}
  },
  synth(kind) { // 파일이 없을 때 쓰는 부드러운 합성음
    const c = this.ctx; if (!c) return; const t = c.currentTime;
    const tone = (f, at, dur, vol, type = 'sine') => {
      const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur); o.connect(g).connect(c.destination); o.start(t + at); o.stop(t + at + dur + 0.05);
    };
    if (kind === 'sparkle') [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, i * 0.07, 0.6, 0.06));
    else if (kind === 'pop') { tone(880, 0, 0.15, 0.12, 'triangle'); tone(1320, 0.06, 0.25, 0.08); }
    else if (kind === 'page') tone(520, 0, 0.12, 0.04, 'triangle');
    else if (kind === 'whoosh') {
      const len = 0.6, buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + len);
      g.gain.value = 0.12; s.connect(f).connect(g).connect(c.destination); s.start(t);
    }
  },
  async playVoice(id) { // 목소리 파일이 있으면 재생하고 끝날 때까지 기다림
    if (!S.sound || !S.lib || !S.lib.voices[id]) return false;
    let a = null;
    try {
      // 목소리는 항상 마지막에 부른 것 하나만: 파일을 여는 사이에 다른 대사가 불리면 이 대사는 틀지 않음
      const my = ++this.voiceSeq, key = S.lib.voices[id], url = await blobUrl(key);
      if (my !== this.voiceSeq) return false;
      if (this.voice) { try { this.voice.pause(); } catch (e) {} }
      a = new Audio(url); this.voice = a; this.duck(true);
      if (key.startsWith('rec:')) { const r = (S.settings && S.settings.voiceRate) || 1.22; a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = r; }
      await new Promise(res => { a.onended = res; a.onerror = res; a.onpause = res; a.play().catch(res); });
      return true;
    } catch (e) { return false; } finally { if (a && this.voice === a) { this.duck(false); this.voice = null; } }
  },
  stopVoice() { this.voiceSeq++; try { if (this.voice) { this.voice.pause(); } } catch (e) {} },
  /** 목소리 파일이 없는 대사: 글자가 나올 때 '뾰로롱' 하는 반짝이 말소리 */
  blip(ch) {
    const c = this.ctx; if (!c || !S.sound || /[\s.,!?~…·]/.test(ch)) return;
    const t = c.currentTime, code = ch.charCodeAt(0), f = 980 + (code % 7) * 70 + rand(-30, 30);
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + .05);
    o2.frequency.setValueAtTime(f * 2, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + .07);
    o.connect(g); o2.connect(g); g.connect(c.destination); o.start(t); o2.start(t); o.stop(t + .09); o2.stop(t + .09);
  },
  chatter(text) { // 한꺼번에 뜨는 짧은 말풍선용
    const chars = [...text].filter(ch => !/[\s.,!?~…·]/.test(ch)).slice(0, 14);
    chars.forEach((ch, i) => setTimeout(() => this.blip(ch), i * 75 / SPEED));
  }
};

/* =============================================================
   진행 제어 (자동 넘김 / 눌러서 넘김)
   ============================================================= */
let tapResolver = null;
function onScreenTap(e) {
  if (e.target.closest('button,input,label,.tappable,.panel')) return;
  if (tapResolver) { const r = tapResolver; tapResolver = null; r(); }
}
/** 자동이면 ms 뒤(또는 터치 시) 진행, 직접 모드면 터치할 때까지 대기 */
function beat(ms) {
  return new Promise(res => {
    let t = null;
    const done = () => { clearTimeout(t); $('tapHint').classList.remove('on'); tapResolver = null; res(); };
    tapResolver = done;
    if (S.auto) t = setTimeout(done, ms / SPEED);
    else $('tapHint').classList.add('on');
  });
}
/** 건너뛸 수 있는 연출 대기 (직접 모드에서도 시간이 지나면 진행) */
function pause(ms) {
  return new Promise(res => {
    const t = setTimeout(() => { tapResolver = null; res(); }, ms / SPEED);
    tapResolver = () => { clearTimeout(t); res(); };
  });
}

/* =============================================================
   배경
   ============================================================= */
let bgFlip = false, bgTween = null;
/* ---- 계절 배경: 달·시간에 맞는 배경을 '배경' 폴더에서 무작위로 (없으면 기본 겨울밤) ---- */
function seasonNow(d = new Date()) {
  const m = d.getMonth() + 1;
  return m >= 3 && m <= 5 ? '봄' : m >= 6 && m <= 8 ? '여름' : m >= 9 && m <= 11 ? '가을' : '겨울';
}
function isBirthdayWeek(d = new Date()) {
  if (!S.settings || !S.settings.birth) return false;
  const [, bm, bd] = S.settings.birth.split('-').map(Number);
  const b = new Date(d.getFullYear(), bm - 1, bd), diff = Math.round((b - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  return diff >= -3 && diff <= 3;
}
const BUILTIN_BGS = (() => {
  const B = (f, t) => ({ k: 'builtin:' + f, t, u: `assets/bg/season/${f}.jpg` });
  return {
    봄: [B('spring_day_1', '낮'), B('spring_night_1', '밤')],
    여름: [B('summer_day_1', '낮'), B('summer_night_1', '밤')],
    가을: [B('autumn_day_1', '낮'), B('autumn_night_1', '밤')],
    겨울: [B('winter_day_1', '낮'), { k: 'builtin:night', t: '밤', u: 'assets/bg/night.jpg' }],
    크리스마스: [B('xmas_day_1', '낮'), B('xmas_night_1', '밤'), { k: 'builtin:night', t: '밤', u: 'assets/bg/night.jpg' }],
    생일: [B('bday_any_1', '')]
  };
})();
/** 이번 방문의 집 배경 고르기 → S.home = { url, slot, particle } */
async function pickHomeBg() {
  const now = new Date(), h = now.getHours(), time = h >= 6 && h < 18 ? '낮' : '밤';
  const bgs = (S.lib && S.lib.bgs) || {}, season = seasonNow(now);
  const order = [];
  if (isBirthdayWeek(now)) order.push('생일');
  if (now.getMonth() === 11) order.push('크리스마스');
  order.push(season);
  let slot = null, list = [];
  for (const sl of order) {
    // 앱에 들어 있는 계절 그림 + 태블릿에서 '배경' 폴더로 더한 그림
    const all = [...(BUILTIN_BGS[sl] || []), ...(bgs[sl] || [])]; if (!all.length) continue;
    const fit = all.filter(b => !b.t || b.t === time);
    slot = sl; list = fit.length ? fit : all; break;
  }
  if (!slot) { S.home = { url: 'assets/bg/night.jpg', slot: '기본', season: '겨울', particle: 'snow' }; return; }
  const last = S.home && S.home.key, pool = list.length > 1 ? list.filter(b => b.k !== last) : list;
  const pick = pool[Math.floor(rand(0, pool.length))];
  const sea = slot === '봄' || slot === '여름' || slot === '가을' ? slot : '겨울';
  S.home = { url: pick.u || await blobUrl(pick.k), key: pick.k, slot, season: sea, time,
    particle: sea === '봄' ? 'petal' : sea === '여름' ? (time === '밤' ? 'firefly' : 'mote') : sea === '가을' ? 'leaf' : 'snow' };
}
function setBg(name, shade = '') {
  const cur = bgFlip ? $('bgB') : $('bgA'), nxt = bgFlip ? $('bgA') : $('bgB'); bgFlip = !bgFlip;
  const home = name === 'home' || name === 'night';
  FX.mode = home && S.home ? S.home.particle : 'snow';
  const url = home ? ((S.home && S.home.url) || 'assets/bg/night.jpg') : name ? `assets/bg/${name}.jpg` : '';
  nxt.style.backgroundImage = url ? `url(${url})` : 'none';
  if (bgTween) bgTween.kill();
  gsap.killTweensOf(nxt);
  gsap.fromTo(nxt, { scale: 1.18, x: 0, y: '2vh' }, { scale: 1, y: 0, duration: 1.8 / SPEED, ease: 'power2.out', onComplete: () => {
    bgTween = gsap.to(nxt, { scale: 1.06, x: rand(-12, 12), duration: 24, ease: 'sine.inOut', yoyo: true, repeat: -1 }); } });
  nxt.classList.add('on'); cur.classList.remove('on');
  $('bgShade').className = shade;
}
/* =============================================================
   눈·반짝이 효과 (캔버스)
   ============================================================= */
const FX = {
  c: null, g: null, flakes: [], near: [], sparks: [], snow: 0, mode: 'snow',
  LEAF: ['#e8743b', '#d9502e', '#f2b134', '#c8662b', '#b9442a'], PETAL: ['#f7b6c8', '#fbd3df', '#f4a3bb', '#fde4ea'],
  newNear(any) { return { x: rand(0, innerWidth), y: any ? rand(0, innerHeight) : -40, r: rand(7, 15), vy: rand(1.6, 2.8), ph: rand(0, 6.28), o: rand(.18, .35) }; },
  init() {
    this.c = $('fx'); this.g = this.c.getContext('2d'); this.resize(); addEventListener('resize', () => this.resize());
    for (let i = 0; i < 140; i++) this.flakes.push(this.newFlake(true));
    for (let i = 0; i < 16; i++) this.near.push(this.newNear(true));
    const loop = () => { this.draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },
  resize() { const d = Math.min(devicePixelRatio || 1, 2); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.c.style.width = '100%'; this.c.style.height = '100%'; this.g.setTransform(d, 0, 0, d, 0, 0); },
  newFlake(any) { return { x: rand(0, innerWidth), y: any ? rand(0, innerHeight) : -10, r: rand(1.2, 3.8), vy: rand(0.4, 1.3), ph: rand(0, 6.28), o: rand(0.4, 0.9), rot: rand(0, 6.28), vr: rand(-.03, .03), ci: Math.floor(rand(0, 5)) }; },
  burst(x, y, n = 26, hue = 48) {
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(1.5, 6); this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1, r: rand(2, 5), hue: hue + rand(-15, 15) }); }
  },
  trail(x, y) { this.sparks.push({ x: x + rand(-6, 6), y: y + rand(-6, 6), vx: rand(-.4, .4), vy: rand(.2, .9), life: .9, r: rand(1.5, 3.5), hue: rand(40, 60) }); },
  star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); },
  draw() {
    const g = this.g; g.clearRect(0, 0, innerWidth, innerHeight);
    const md = this.mode, H = innerHeight, W = innerWidth;
    const count = Math.min(this.flakes.length, Math.floor(this.flakes.length * this.snow * (md === 'snow' ? 1 : md === 'firefly' ? .28 : md === 'mote' ? .3 : .38)));
    g.fillStyle = '#fff';
    for (let i = 0; i < count; i++) {
      const f = this.flakes[i];
      if (md === 'snow') {
        f.y += f.vy; f.ph += 0.01; f.x += Math.sin(f.ph) * 0.4;
        if (f.y > H + 10) Object.assign(f, this.newFlake(false));
        g.globalAlpha = f.o; g.fillStyle = '#fff'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fill(); continue;
      }
      if (md === 'petal' || md === 'leaf') {   // 꽃잎·낙엽: 흔들리며 빙글빙글
        f.y += f.vy * (md === 'leaf' ? 1.1 : .8); f.ph += 0.018; f.x += Math.sin(f.ph) * (md === 'leaf' ? 1.3 : 1.0) + .25; f.rot += f.vr * 1.6;
        if (f.y > H + 20 || f.x > W + 30) { Object.assign(f, this.newFlake(false)); if (Math.random() < .4) { f.x = -20; f.y = rand(0, H * .6); } }
        const k = (md === 'leaf' ? 3.4 : 2.9) * f.r + 4;
        g.save(); g.translate(f.x, f.y); g.rotate(f.rot); g.scale(1, .55 + .45 * Math.abs(Math.sin(f.ph * 2)));
        g.globalAlpha = .85; g.fillStyle = md === 'leaf' ? this.LEAF[f.ci % 5] : this.PETAL[f.ci % 4];
        g.beginPath();
        if (md === 'leaf') { g.moveTo(-k, 0); g.quadraticCurveTo(0, -k * .8, k, 0); g.quadraticCurveTo(0, k * .8, -k, 0); }
        else { g.moveTo(0, -k * .5); g.bezierCurveTo(k * .9, -k * .7, k * .9, k * .5, 0, k * .6); g.bezierCurveTo(-k * .9, k * .5, -k * .9, -k * .7, 0, -k * .5); }
        g.fill(); g.restore(); continue;
      }
      // 여름: 낮에는 햇살 알갱이가 천천히 떠오르고, 밤에는 반딧불이가 반짝반짝
      f.ph += md === 'firefly' ? .03 : .01; f.y -= f.vy * (md === 'firefly' ? .25 : .35); f.x += Math.sin(f.ph * 1.3) * (md === 'firefly' ? .8 : .4);
      if (f.y < -20) { Object.assign(f, this.newFlake(true)); f.y = H + 10; }
      const glow = md === 'firefly' ? .35 + .65 * Math.max(0, Math.sin(f.ph * 2.2)) : .5, rr = f.r * (md === 'firefly' ? 3.2 : 4);
      const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr);
      gr.addColorStop(0, md === 'firefly' ? `rgba(236,255,140,${glow})` : `rgba(255,246,200,${glow * .8})`); gr.addColorStop(1, 'rgba(255,240,150,0)');
      g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, rr, 0, 6.283); g.fill();
    }
    const nc = md === 'snow' ? Math.floor(this.near.length * this.snow) : 0;
    for (let i = 0; i < nc; i++) { // 화면 가까이 지나가는 흐린 눈송이 (깊이감)
      const f = this.near[i]; f.y += f.vy; f.ph += .012; f.x += Math.sin(f.ph) * .9;
      if (f.y > innerHeight + 40) Object.assign(f, this.newNear(false));
      const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); gr.addColorStop(0, `rgba(255,255,255,${f.o})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fill();
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.06; s.vx *= 0.98; s.life -= 0.018;
      if (s.life <= 0) { this.sparks.splice(i, 1); continue; }
      g.globalAlpha = Math.max(0, s.life); g.fillStyle = `hsl(${s.hue},100%,${70 + s.life * 20}%)`; this.star(g, s.x, s.y, s.r * (0.6 + s.life));
    }
    g.globalAlpha = 1;
  }
};

/* =============================================================
   반짝이 (요정)
   ============================================================= */
const Elf = {
  pos: { fx: -0.3, fy: 0.5 }, pose: null, flip: 1, trailOn: false,
  size() { return Math.min(30 * VH(), 40 * VW()); },   // 세로 화면에서는 조금 작게
  px(fx, fy) { return { x: fx * innerWidth, y: fy * innerHeight }; },
  setPose(p) {
    if (p === this.pose) return; this.pose = p;
    const a = $('elfImg'), b = $('elfImg2'); const on = a.classList.contains('on') ? a : b, off = on === a ? b : a;
    off.src = `assets/elf/${p}.webp`; off.classList.add('on'); on.classList.remove('on');
  },
  place(fx, fy) { this.pos = { fx, fy }; const p = this.px(fx, fy); gsap.set('#elfWrap', { x: p.x, y: p.y }); },
  async fly(fx, fy, { dur = 2.4, pose = 'fly', end = null, arc = 0.12 } = {}) {
    const from = this.px(this.pos.fx, this.pos.fy), to = this.px(fx, fy);
    this.setPose(pose); this.face(to.x < from.x ? -1 : 1);
    $('elfWrap').classList.remove('bob'); Sound.sfx('whoosh');
    const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - arc * innerHeight };
    this.trailOn = true;
    await new Promise(res => {
      const o = { t: 0 };
      gsap.to(o, { t: 1, duration: dur / SPEED, ease: 'sine.inOut', onUpdate: () => {
        const t = o.t, u = 1 - t;
        const x = u * u * from.x + 2 * u * t * mid.x + t * t * to.x, y = u * u * from.y + 2 * u * t * mid.y + t * t * to.y;
        gsap.set('#elfWrap', { x, y }); if (Math.random() < 0.7) FX.trail(x + this.size() * 0.45, y + this.size() * 0.6);
      }, onComplete: res });
    });
    this.trailOn = false; this.pos = { fx, fy }; this.face(1);
    $('elfWrap').classList.add('bob'); if (end) this.setPose(end);
  },
  face(d) { this.flip = d; gsap.set('#elfImg,#elfImg2', { scaleX: this.pose === 'back' ? 1 : d }); },
  /** 하윤이 주위를 천천히 빙글빙글 */
  orbit(cx, cy, rx, ry, period = 7) {
    let on = true; const s = this.size(), t0 = performance.now(); $('elfWrap').classList.remove('bob'); this.setPose('fly');
    const from = this.px(this.pos.fx, this.pos.fy);
    const tick = () => {
      if (!on) return;
      const t = (performance.now() - t0) / 1000 * SPEED, a = t / period * 6.283 - 1.2, k = Math.min(1, t / 1.5);
      const tx = cx + Math.cos(a) * rx - s / 2, ty = cy + Math.sin(a) * ry - s * .6;
      const x = from.x + (tx - from.x) * k, y = from.y + (ty - from.y) * k;
      gsap.set('#elfWrap', { x, y }); this.face(-Math.sin(a) >= 0 ? 1 : -1);
      if (Math.random() < .5) FX.trail(x + s * .45, y + s * .6);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { on = false; const r = $('elfWrap').getBoundingClientRect(); this.pos = { fx: r.left / innerWidth, fy: r.top / innerHeight }; this.face(1); $('elfWrap').classList.add('bob'); };
  },
  hide() { gsap.to('#elfWrap', { opacity: 0, duration: .4 }); },
  show() { gsap.to('#elfWrap', { opacity: 1, duration: .4 }); },
  center() { const s = this.size(); return { x: this.pos.fx * innerWidth + s / 2, y: this.pos.fy * innerHeight + s / 2 }; }
};

/* =============================================================
   하윤이 얼굴 — 대화창 옆에 고정, 대사마다 표정이 바뀜
   ============================================================= */
const Portrait = {
  cur: null,
  resolve(expr) {
    const ex = (S.lib && S.lib.expressions) || {}, cut = n => !!(S.lib.cutouts && S.lib.cutouts[n]);
    for (const n of (EXPR_ALIASES[expr] || [expr])) if (ex[n]) return { key: ex[n], cut: cut(n), sub: false };
    if (expr === '슬픔') { const r = this.resolve('기쁨'); if (r) return { ...r, sub: true }; }
    const any = Object.keys(ex).find(n => !WALK_NAMES.includes(n));
    return any ? { key: ex[any], cut: cut(any), sub: false } : null;
  },
  async show(expr) {
    const box = $('portrait'), r = this.resolve(expr);
    if (!r || document.querySelector('#stage .mapSide, #stage .albumGrid, #stage .zoomWrap, #stage .findBox')) { box.classList.remove('on'); return; }   // 지도·사진첩·크게 보기·찾기 놀이: 오른쪽 아래 버튼과 사진을 가리지 않게
    box.classList.toggle('cut', r.cut); box.classList.toggle('sad', r.sub);
    const wasOn = box.classList.contains('on'); box.classList.add('on');
    const id = r.key + (r.sub ? 's' : '');
    if (this.cur === id) return; this.cur = id;
    const a = $('pA'), b = $('pB'), on = a.classList.contains('on') ? a : b, off = on === a ? b : a;
    off.src = await blobUrl(r.key); off.classList.add('on'); on.classList.remove('on');
    gsap.fromTo(box, { y: wasOn ? '1.6vh' : '8vh', scale: wasOn ? .95 : .8 }, { y: 0, scale: 1, duration: .45 / SPEED, ease: 'back.out(2.6)' });
  },
  hide() { $('portrait').classList.remove('on'); }
};

/* =============================================================
   말풍선
   ============================================================= */
let typing = null;
/* 크리스마스 대사는 11~12월에만 — 나머지 달에는 계절 없는 대사(뒤에 b) */
const XMAS_ALT = { p02: 'p02b', p03: 'p03b', e03: 'e03b', e06: 'e06b' };
function seasonalId(id, d = new Date()) { const m = d.getMonth() + 1; return (XMAS_ALT[id] && m < 11) ? XMAS_ALT[id] : id; }
async function say(id, opts = {}) {
  if (!opts.text && XMAS_ALT[id]) { const sid = seasonalId(id); if (sid !== id) { if (opts.kid === undefined) opts.kid = KID[id]; id = sid; } }
  const text = fillText(opts.text || L[id] || '', opts.vars);
  if (opts.pose) Elf.setPose(opts.pose);
  asideToken++; Sound.stopVoice();
  const kx = opts.kid === undefined ? KID[id] : opts.kid; if (kx) Portrait.show(kx); else Portrait.hide();
  const b = $('bubble'), bt = $('bubbleText'); bt.textContent = ''; b.classList.add('on');
  if (opts.button) { /* 버튼 붙이기는 아래 */ }
  // 한 글자씩
  let skip = false; tapResolver = () => { skip = true; };
  const chars = [...text];
  const voiceId = opts.voice || id, chirp = !(S.lib && S.lib.voices[voiceId]);
  for (let i = 0; i < chars.length && !skip; i++) { bt.textContent += chars[i]; if (chirp && i % 2 === 0) Sound.blip(chars[i]); await new Promise(r => setTimeout(r, 60 / SPEED)); }
  bt.textContent = text; tapResolver = null;
  const voiced = Sound.playVoice(voiceId);
  const minRead = Math.max(2600, text.length * 160);
  // 목소리가 있으면 끝날 때까지, 없으면 읽을 시간만큼
  const hasVoice = !!(S.sound && S.lib && S.lib.voices[voiceId]);
  if (hasVoice) await Promise.race([voiced, new Promise(r => { tapResolver = () => { Sound.stopVoice(); r(); }; })]);
  if (opts.button) {
    const row = el('div', 'btnRow', bt); const btn = el('button', 'bigbtn small pulse', row); btn.textContent = opts.button;
    b.style.pointerEvents = 'auto';
    await new Promise(r => btn.onclick = () => { Sound.sfx('pop'); r(); });
    b.style.pointerEvents = 'none';
  } else if (!opts.noWait) {
    await beat(hasVoice ? 900 : minRead);
  }
  if (!opts.keep) { b.classList.remove('on'); Portrait.hide(); }
}
function hideBubble() { $('bubble').classList.remove('on'); Portrait.hide(); }

/* =============================================================
   무대 도우미
   ============================================================= */
const stage = () => $('stage');
function clearStage() { gsap.killTweensOf('#stage *'); stage().innerHTML = ''; pile = []; }
let pile = [];
function loadImg(url) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; }); }

function titleCard(title, sub) {
  const t = el('div', 'titleCard', stage());
  const r = el('div', 'ribbon', t); r.textContent = title;
  if (sub) { const s = el('div', 'sub', t); s.textContent = sub; }
  gsap.fromTo(t, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .7 / SPEED, ease: 'back.out(2)' });
  return t;
}
async function kidSticker(exprNames, { size = 34, fx = .5, fy = .42 } = {}) {
  let key = null;
  for (const n of exprNames) if (S.lib.expressions[n]) { key = S.lib.expressions[n]; break; }
  if (!key) { const any = Object.values(S.lib.expressions)[0]; key = any || (S.lib.chapters[S.lib.chapters.length - 1] || { photos: [] }).photos[0]; }
  if (!key) return null;
  const url = await blobUrl(key);
  const name = Object.keys(S.lib.expressions).find(n => S.lib.expressions[n] === key);
  const cut = !!(S.lib.cutouts && S.lib.cutouts[name]);
  const d = el('div', cut ? 'kidCut' : 'kidSticker', stage()); const s = size * VH() * (cut ? 1.35 : 1);
  Object.assign(d.style, { width: s + 'px', height: s + 'px', left: (fx * innerWidth - s / 2) + 'px', top: (fy * innerHeight - s / 2) + 'px' });
  const im = el('img', '', d); im.src = url;
  gsap.fromTo(d, { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: .9 / SPEED, ease: 'back.out(1.8)' });
  FX.burst(fx * innerWidth, fy * innerHeight, 30);
  Sound.sfx('sparkle');
  return d;
}
const GIFT_SVG = `<svg viewBox="0 0 100 100"><rect x="14" y="40" width="72" height="52" rx="6" fill="#e0574a"/><rect x="8" y="28" width="84" height="18" rx="5" fill="#f07467"/>
<rect x="44" y="28" width="12" height="64" fill="#f6c85f"/><path d="M50 28 C30 6 14 18 30 28 Z M50 28 C70 6 86 18 70 28 Z" fill="#f6c85f" stroke="#d9a63a" stroke-width="2"/></svg>`;
function hideGift(sceneKey) {
  const g = el('div', 'gift tappable', stage()); g.innerHTML = GIFT_SVG;
  const spots = [[.88, .74], [.9, .14], [.02, .2], [.42, .86], [.7, .86]];
  const [fx, fy] = spots[Math.floor(rand(0, spots.length))];
  Object.assign(g.style, { left: fx * innerWidth + 'px', top: fy * innerHeight + 'px', opacity: .95 });
  S.giftsTotal++;
  g.addEventListener('click', e => {
    e.stopPropagation();
    const r = g.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, 60, 45);
    Sound.sfx('pop'); setTimeout(() => Sound.sfx('sparkle'), 120);
    S.giftsFound++; S.giftFound.add(sceneKey); g.remove();
    aside('g02', { pose: 'cheer' });
  }, { once: true });
}

/* =============================================================
   지도 (실제 지도 데이터를 수채화 느낌으로)
   ============================================================= */
const MapView = {
  svg: null, krGeo: null, world: null, proj: null,
  async load() {
    if (!this.krGeo) this.krGeo = await (await fetch('geo/korea-region.json')).json();
    if (!this.world) { const t = await (await fetch('geo/world-110m.json')).json(); this.world = topojson.feature(t, t.objects.countries); }
  },
  defs() {
    return `<defs>
      <filter id="wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3"/>
        <feDisplacementMap in="SourceGraphic" scale="5"/></filter>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8" result="n"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.10 0"/></filter>
      <radialGradient id="sea" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#d9eef3"/><stop offset="1" stop-color="#a9cfe0"/></radialGradient>
      <radialGradient id="ocean" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#bfe3f0"/><stop offset="1" stop-color="#5f9fc4"/></radialGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset=".85" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></radialGradient>
      <clipPath id="circ"><circle cx="50%" cy="50%" r="50%"/></clipPath>
    </defs>`;
  },
  show() { this.svg = $('map'); this.svg.classList.remove('hidden'); document.body.classList.add('mapMode'); gsap.fromTo(this.svg, { opacity: 0 }, { opacity: 1, duration: .8 }); },
  hide() { return new Promise(r => gsap.to('#map', { opacity: 0, duration: .6, onComplete: () => { $('map').classList.add('hidden'); document.body.classList.remove('mapMode'); gsap.set('#map', { clearProps: 'transform' }); r(); } })); },
  korea(places, withDots = false) {
    const W = innerWidth, H = innerHeight;
    const kr = this.krGeo.features.find(f => f.properties.name === 'South Korea');
    const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[124.6, 33.0], [131.0, 38.7], ...places.map(p => p.ll)] } };
    this.proj = d3.geoMercator().fitExtent([[W * 0.26, H * 0.04], [W * 0.74, H * 0.96]], box);
    const path = d3.geoPath(this.proj);
    // 기울였을 때 가장자리가 보이지 않도록 바다를 화면보다 넓게
    let s = this.defs() + `<rect x="${-W}" y="${-H * .3}" width="${W * 3}" height="${H * 1.6}" fill="#c3e2ec"/><rect x="${-W}" y="${-H * .3}" width="${W * 3}" height="${H * 1.6}" filter="url(#paper)"/>`;
    s += `<g filter="url(#wc)">`;
    for (const f of this.krGeo.features) {
      const me = f === kr;
      s += `<path d="${path(f)}" fill="${me ? '#cfe3a8' : '#ebe2cf'}" stroke="${me ? '#8fae6a' : '#cfc2a8'}" stroke-width="${me ? 3 : 1.5}" opacity="${me ? 1 : .8}"/>`;
    }
    s += `</g>`;
    if (withDots) {
      places.forEach((pl, i) => { const q = this.proj(pl.ll); s += `<circle data-dot="${i}" cx="${q[0]}" cy="${q[1]}" r="2" fill="none"/>`; });
      const hq = this.proj(PLACES[HOME]); s += `<circle data-dot="home" cx="${hq[0]}" cy="${hq[1]}" r="2" fill="none"/>`;
      places.forEach(pl => pl.p = this.proj(pl.ll));
    }
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svg.innerHTML = s;
    return path;
  },
  pt(ll) { return this.proj(ll); }
};
/* 스티커가 겹치지 않게 배치 */
function layoutCallouts(items, center, R, fixed = []) {
  items.forEach(it => {
    const dx = it.p[0] - center[0], dy = it.p[1] - center[1], d = Math.hypot(dx, dy) || 1;
    it.x = it.p[0] + dx / d * R * 1.4; it.y = it.p[1] + dy / d * R * 1.4;
  });
  for (let k = 0; k < 120; k++) {
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, need = R * 2.25;
      if (d < need) { const m = (need - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * m; a.y -= uy * m; b.x += ux * m; b.y += uy * m; }
    }
    for (const it of items) for (const f of fixed) { // 우리 집 표시와 겹치지 않게
      const dx = it.x - f.x, dy = it.y - f.y, d = Math.hypot(dx, dy) || 1, need = R + f.r;
      if (d < need) { it.x += dx / d * (need - d); it.y += dy / d * (need - d); }
    }
    items.forEach(it => { // 화면 안쪽, 한반도에서 너무 멀지 않게
      it.x = Math.min(innerWidth - R * 1.1, Math.max(R * 1.1, it.x)); it.y = Math.min(innerHeight - R * 1.3, Math.max(R * 1.3, it.y));
    });
  }
}
function placeArt(name, group) {
  const cv = S.lib && S.lib.covers || {}, own = cv[name] && S.urlCache.get(cv[name]);
  if (own) return own;
  if (TRIP_ART[name]) return `assets/trip/${TRIP_ART[name]}.webp`;
  if (group) for (const p of group) { const u = cv[p.name] && S.urlCache.get(cv[p.name]); if (u) return u; }   // 동네 나들이: 묶인 장소의 표지
  return null;
}
async function warmCovers() { const cv = (S.lib && S.lib.covers) || {}; for (const k of Object.values(cv)) { try { await blobUrl(k); } catch (e) {} } }
async function squareCover(blob) {
  const bm = await createImageBitmap(blob), side = Math.min(bm.width, bm.height), out = 600;
  const c = document.createElement('canvas'); c.width = c.height = out;
  c.getContext('2d').drawImage(bm, (bm.width - side) / 2, (bm.height - side) / 2, side, side, 0, 0, out, out);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .88));
}
function addMapSticker(it, R) {
  const ns = 'http://www.w3.org/2000/svg', svg = $('map');
  const g = document.createElementNS(ns, 'g'); svg.appendChild(g);
  g.innerHTML = `<line x1="${it.p[0]}" y1="${it.p[1]}" x2="${it.x}" y2="${it.y}" stroke="#b08a60" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
    <circle cx="${it.p[0]}" cy="${it.p[1]}" r="7" fill="#e0574a" stroke="#fff" stroke-width="3"/>`;
  const art = placeArt(it.name, it.group);
  const gg = document.createElementNS(ns, 'g'); g.appendChild(gg);
  gg.innerHTML = (art ? `<circle cx="${it.x}" cy="${it.y}" r="${R + 6}" fill="#fff"/><image href="${art}" x="${it.x - R}" y="${it.y - R}" width="${R * 2}" height="${R * 2}"/>`
    : `<circle cx="${it.x}" cy="${it.y}" r="${R * .8 + 6}" fill="#fff"/><circle cx="${it.x}" cy="${it.y}" r="${R * .8}" fill="#f6dfb0"/><text x="${it.x}" y="${it.y + R * .22}" text-anchor="middle" font-size="${R * .7}">🎒</text>`)
    + `<text class="mapLabel" x="${it.x}" y="${it.y + R + 3.6 * VH()}" text-anchor="middle" font-size="${3.4 * VH()}">${it.name}</text>`;
  gsap.fromTo(gg, { scale: 0, transformOrigin: `${it.x}px ${it.y}px` }, { scale: 1, duration: .6 / SPEED, ease: 'back.out(2)' });
  it.node = gg;
}
function homeMarker(p) {
  const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'); $('map').appendChild(g);
  const r = 2.6 * VH();
  g.innerHTML = `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#fff" stroke="#e0574a" stroke-width="4"/>
    <text x="${p[0]}" y="${p[1] + r * .38}" text-anchor="middle" font-size="${r * 1.1}">🏠</text>
    <text class="mapLabel" x="${p[0]}" y="${p[1] - r - 1.2 * VH()}" text-anchor="middle" font-size="${3 * VH()}">우리 집</text>`;
  gsap.fromTo(g, { scale: 0, transformOrigin: `${p[0]}px ${p[1]}px` }, { scale: 1, duration: .6, ease: 'back.out(2)' });
}

/* =============================================================
   장면 1 — 프롤로그
   ============================================================= */
async function prologue() {
  clearStage(); setBg('night'); FX.snow = 1;
  Elf.place(-0.3, 0.12); Elf.setPose('fly'); Elf.show();
  await pause(800);
  await Elf.fly(0.40, 0.18, { dur: 3.6, end: 'wave' });
  await say('p01', { pose: 'wave' });
  await say('p02', { pose: 'wave' });
  await say('p03', { pose: 'point' });
  await say('p04', { pose: 'think', noWait: true, keep: true });
  hideBubble(); Portrait.show('놀람');
  const stopOrbit = Elf.orbit(innerWidth * .5, innerHeight * .34, Math.min(innerWidth * .46, 58 * VH()), 18 * VH(), 6);   // 카드 둘레를 돌고, 겹칠 때는 카드 뒤로
  await countUp();
  stopOrbit();
  await Elf.fly(0.06, 0.52, { dur: 1.6, end: 'surprise' });   // 날짜 카드를 가리지 않게 왼쪽 아래로
  await say('p05', { pose: 'surprise' });
  await say('p06', { pose: 'point', button: '응! 같이 볼래' });
  gsap.to('.statCard', { opacity: 0, scale: .6, duration: .6 });
  await pause(600);
}
async function countUp() {
  const [y, m, d] = S.settings.birth.split('-').map(Number);
  const start = new Date(y, m - 1, d), now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const total = Math.max(0, Math.round((today - start) / 86400000));
  const card = el('div', 'statCard', stage());
  Object.assign(card.style, { top: '30%', width: 'auto', padding: '3vh 7vh', zIndex: 7 });   // 반짝이(6)가 카드 뒤로 지나가게
  card.innerHTML = `<div style="font-size:7.4vh;color:#3c6fb6" id="cDate"></div><div style="font-size:4vh;margin-top:.6vh" id="cDays"></div>`;
  gsap.fromTo(card, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: .5 });
  const dur = 7000 / SPEED, t0 = performance.now();
  await new Promise(res => {
    const step = now2 => {
      const p = Math.min(1, (now2 - t0) / dur), e = 1 - Math.pow(1 - p, 2.3);
      const days = Math.round(total * e), cur = new Date(start); cur.setDate(cur.getDate() + days);
      $('cDate').textContent = `${cur.getFullYear()}년 ${cur.getMonth() + 1}월 ${cur.getDate()}일`;
      $('cDays').innerHTML = `${fillText('{이름}이를')} 만난 지 <b style="color:#e0574a;font-size:1.3em">${days.toLocaleString()}</b>일`;
      if (Math.random() < .25) FX.trail(innerWidth / 2 + rand(-200, 200), innerHeight * .2);
      if (p < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  FX.burst(innerWidth / 2, innerHeight * .3, 70); Sound.sfx('sparkle');
  S.daysTotal = total;
  await pause(700);
}

/* =============================================================
   추억 상자 — 하윤이가 직접 고르는 화면
   ============================================================= */
const CH_BG = ['ch1', 'ch2', 'ch3'];
function backButton(label) {
  const b = el('button', 'backBtn tappable', stage()); b.textContent = label;
  gsap.fromTo(b, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .4 });
  return new Promise(r => b.onclick = () => { Sound.sfx('pop'); r(); });
}
let asideToken = 0;
function aside(id, opts = {}) { // 기다리지 않는 짧은 한마디
  const text = fillText(opts.text || L[id] || '', opts.vars), my = ++asideToken;
  if (opts.pose) Elf.setPose(opts.pose);
  const kx = opts.kid === undefined ? KID[id] : opts.kid; if (kx) Portrait.show(kx); else Portrait.hide();
  $('bubbleText').textContent = text; $('bubble').classList.add('on');
  Sound.stopVoice();
  if (!(S.lib && S.lib.voices[opts.voice || id])) Sound.chatter(text);
  const voiceDone = Sound.playVoice(opts.voice || id);
  const readDone = new Promise(r => setTimeout(r, Math.max(2800, text.length * 170) / SPEED));
  // 글 읽는 시간과 목소리가 모두 끝난 뒤에 말풍선을 닫음
  Promise.all([voiceDone, readDone]).then(() => { if (my === asideToken) { $('bubble').classList.remove('on'); Portrait.hide(); } });
}
async function hubScreen(first) {
  clearStage(); setBg('night'); FX.snow = 0.5;
  await Elf.fly(0.01, 0.56, { end: 'album' });
  const wrap = el('div', 'hub', stage());
  const items = [];
  S.lib.chapters.forEach((ch, i) => items.push({ type: 'chapter', ch, i, title: ch.title || `${i + 1}번째 이야기`, bg: CH_BG[Math.min(i, 2)], photo: ch.photos[0] }));
  if (S.lib.places.some(p => p.albums.length)) items.push({ type: 'travel', title: '여행 지도', bg: null });
  const fp = findPool(), FF = S.lib.faces || {}, fOk = fp.filter(k => FF[k]).length, fDone = fp.every(k => k in FF);
  if (fp.length >= 3 && !(fDone && fOk < 3)) items.push({ type: 'find', title: fillText('{이름}이 찾기 놀이'), bg: 'xmas' });
  items.push({ type: 'bye', title: '반짝이의 선물', bg: 'xmas' });
  let resolve; const chosen = new Promise(r => resolve = r);
  for (const it of items) {
    const c = el('div', 'hubCard tappable', wrap);
    const pic = el('div', 'hubPic', c);
    if (it.bg) pic.style.backgroundImage = `url(assets/bg/${it.bg}.jpg)`;
    if (it.type === 'chapter' && it.photo) { const pol = el('div', 'hubPol', pic); const im = el('img', '', pol); thumbUrl(it.photo).then(u => im.src = u); }
    if (it.type === 'travel') { pic.classList.add('hubMap'); const arts = S.lib.places.map(p => placeArt(p.name)).filter(Boolean).slice(0, 4); arts.forEach((a, k) => { const im = el('img', 'hubTrip', pic); im.src = a; im.style.cssText = `left:${8 + (k % 2) * 46}%;top:${8 + Math.floor(k / 2) * 46}%`; }); if (!arts.length) pic.textContent = '🗺'; }
    if (it.type === 'bye') { const im = el('img', 'hubElf', pic); im.src = 'assets/elf/bye.webp'; }
    if (it.type === 'find') { pic.classList.add('hubFind'); const pool = findPool(), okp = pool.filter(k => (S.lib.faces || {})[k]); const pol = el('div', 'hubPol', pic); const im = el('img', '', pol); thumbUrl(okp[0] || pool[0]).then(u => im.src = u); el('div', 'hubGlass', pic).textContent = '🔍'; }
    const t = el('div', 'hubTitle', c); t.textContent = it.title;
    const key = it.type + (it.i ?? '');
    if (S.visited.has(key)) el('div', 'hubStar', c).textContent = '⭐';
    if ((it.type === 'travel' && S.lib.places.some(p => p.albums.some(a => a.isNew))) || (it.type === 'chapter' && it.ch.isNew)) el('div', 'newBadge', c).textContent = 'NEW';
    c.onclick = () => { Sound.sfx('pop'); FX.burst(c.getBoundingClientRect().left + c.offsetWidth / 2, c.getBoundingClientRect().top + c.offsetHeight / 2, 30); S.visited.add(key); resolve(it); };
  }
  const cards = [...wrap.querySelectorAll('.hubCard')], mid = (cards.length - 1) / 2;
  cards.forEach((c, k) => {
    const off = k - mid;
    gsap.fromTo(c, { opacity: 0, z: -400, rotationY: off * -40, y: 60 }, { opacity: 1, z: -Math.abs(off) * 45, rotationY: off * -9, y: Math.abs(off) * 1.4 * VH(), duration: .9 / SPEED, delay: k * .1, ease: 'back.out(1.4)',
      onComplete: () => gsap.to(c, { y: `+=${1.2 * VH()}`, duration: 1.8 + k * .17, yoyo: true, repeat: -1, ease: 'sine.inOut' }) });
    c.addEventListener('pointerdown', () => gsap.to(c, { rotationX: 10, scale: .95, duration: .15 }));
  });
  aside(first ? (S.hubLine || 'h03') : 'h02', { pose: 'album' });
  const it = await chosen; asideToken++; hideBubble();
  return it;
}
async function hub() {
  let first = true;
  for (;;) {
    const it = await hubScreen(first); first = false;
    if (it.type === 'chapter') await chapterScene(it.ch, it.i);
    else if (it.type === 'travel') await travelScene();
    else if (it.type === 'find') await findGame();
    else { await epilogue(); location.reload(); return; }
  }
}
/* ---- 사진첩 (작은 사진을 누르면 크게) ---- */
/* 사진(또는 영상 첫 장면) 주소와 가로세로 비율 */
const isVideo = k => typeof k === 'string' && k.startsWith('vd:');
async function thumbUrl(k) { return blobUrl(isVideo(k) ? (S.lib.posters && S.lib.posters[k]) : k); }
async function aspectOf(k, url) {
  const d = S.lib.dims && S.lib.dims[k]; if (d) return d[0] / d[1];
  const im = await loadImg(url); return im ? im.naturalWidth / im.naturalHeight : .75;
}
/** 액자 칸 하나: 세로 사진은 위쪽(얼굴) 기준으로 채우고, 가로 사진은 흐린 배경 위에 통째로 */
async function fillFrame(box, k) {
  const url = await thumbUrl(k), ar = url ? await aspectOf(k, url) : 1;
  box.innerHTML = '';
  if (!url) { box.classList.add('noPic'); box.textContent = isVideo(k) ? '🎬' : ''; return; }
  const cellAr = box.clientWidth / Math.max(1, box.clientHeight);
  if (ar > cellAr * 1.15) { const bgI = el('img', 'blurFill', box); bgI.src = url; const im = el('img', 'fit', box); im.src = url; }
  else { const im = el('img', 'cover', box); im.src = url; }
  if (isVideo(k)) el('div', 'playBadge', box).textContent = '▶';
}
async function albumScene({ bg, shade = 'soft', title, photos, caption, backLabel = '🏠 추억 상자', intro = null, sceneKey, lines = RANDOM_LINES }) {
  clearStage(); Portrait.hide(); if (bg !== undefined) setBg(bg, shade); FX.snow = bg === 'night' ? .3 : 0;
  await Elf.fly(0.0, 0.58, { end: 'point' });
  const back = backButton(backLabel);
  const tt = el('div', 'albumTitle', stage()); tt.textContent = title;
  gsap.fromTo(tt, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: .5 });
  const grid = el('div', 'albumGrid', stage());
  const PER = 12; let page = 0; const pages = Math.max(1, Math.ceil(photos.length / PER));
  const nav = el('div', 'pager', stage());
  const prevB = el('button', 'pgBtn tappable', nav); prevB.textContent = '◀';
  const pinfo = el('span', 'pgInfo', nav);
  const nextB = el('button', 'pgBtn tappable', nav); nextB.textContent = '▶';
  if (pages < 2) nav.classList.add('hidden');
  const drawPage = async () => {
    grid.innerHTML = ''; pinfo.textContent = `${page + 1} / ${pages}`;
    prevB.disabled = page === 0; nextB.disabled = page === pages - 1;
    const keys = photos.slice(page * PER, page * PER + PER);
    const n = keys.length, cols = Math.max(1, n <= 4 ? n : n <= 6 ? 3 : 4), rows = Math.ceil(n / cols);
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    const gap = 2.2 * VH(), gw = grid.clientWidth, gh = grid.clientHeight;
    // 사진 대부분이 세로라 칸도 세로(3:4)
    const cw = Math.min((gw - gap * (cols - 1)) / cols, ((gh - gap * (rows - 1)) / rows - 4.4 * VH()) / 1.3333, 30 * VH());
    const ths = [];
    for (let k = 0; k < n; k++) {
      const th = el('div', 'thumb tappable', grid); th.style.width = cw + 'px'; th.style.height = cw * 1.3333 + 'px';
      const fr = el('div', 'frame', th);
      th.style.setProperty('--r', rand(-6, 6).toFixed(1) + 'deg');
      th.onclick = () => openZoom(photos, page * PER + k, caption, { lines });
      ths.push([fr, keys[k]]);
    }
    await Promise.all(ths.map(([fr, k]) => fillFrame(fr, k)));
    gsap.fromTo('.thumb', { opacity: 0, scale: .6, y: 30 }, { opacity: 1, scale: 1, y: 0, stagger: .05, duration: .5 / SPEED, ease: 'back.out(1.7)' });
    Sound.sfx('page');
  };
  prevB.onclick = () => { if (page > 0) { page--; drawPage(); } };
  nextB.onclick = () => { if (page < pages - 1) { page++; drawPage(); } };
  await drawPage();
  if (sceneKey && !S.giftFound.has(sceneKey)) hideGift(sceneKey);
  if (intro) aside(intro.id, intro);
  else if (!S.toldTap) { S.toldTap = true; aside('a01', { pose: 'point' }); }
  await back;
  asideToken++; hideBubble();
  await new Promise(r => gsap.to(stage().children, { opacity: 0, duration: .35, onComplete: r }));
}
function openZoom(list, idx, caption, { lines = RANDOM_LINES } = {}) {
  const z = el('div', 'zoomWrap tappable', stage());
  const zbg = el('img', 'zoomBg', z);
  const box = el('div', 'zoomBox', z);
  let vid = null;
  const stopVid = () => { if (vid) { try { vid.pause(); } catch (e) {} vid = null; Sound.duck(false); } };
  const close = el('button', 'zoomClose tappable', z); close.textContent = '✕';
  const pv = el('button', 'zoomNav left tappable', z); pv.textContent = '◀';
  const nx = el('button', 'zoomNav right tappable', z); nx.textContent = '▶';
  let i = idx;
  let sayT = null, sayTok = 0, sinceSay = 1;
  const show = async dir => {
    stopVid();
    const k = list[i], video = isVideo(k);
    const url = video ? await blobUrl(k) : await blobUrl(k); if (!url) return;
    let img = null, ar;
    if (video) { const pu = await thumbUrl(k); ar = await aspectOf(k, pu); zbg.src = pu || ''; }
    else { img = await loadImg(url); if (!img) return; ar = img.naturalWidth / img.naturalHeight; zbg.src = url; }
    let h = (ar < 1 ? 78 : 70) * VH(), w = h * ar; const maxW = 74 * VW(); if (w > maxW) { w = maxW; h = w / ar; }
    box.innerHTML = '';
    const card = el('div', 'polaroid', box); el('div', 'tape', card);
    const ph = el('div', 'ph', card); ph.style.width = w + 'px'; ph.style.height = h + 'px';
    if (video) {
      vid = el('video', 'zVid', ph); vid.src = url; vid.controls = true; vid.playsInline = true; vid.preload = 'metadata';
      const pu = await thumbUrl(k); if (pu) vid.poster = pu;
      vid.onplay = () => { asideToken++; hideBubble(); Sound.stopVoice(); Sound.duck(true); };
      vid.onpause = vid.onended = () => Sound.duck(false);
      vid.play().catch(() => {});
    } else ph.appendChild(img);
    if (caption) el('div', 'cap', card).textContent = caption;
    card.style.position = 'relative';
    gsap.fromTo(card, { opacity: 0, x: dir * 80, rotationY: dir * -65, transformPerspective: 1100, scale: .85 }, { opacity: 1, x: 0, rotationY: 0, rotation: rand(-2, 2), scale: 1, duration: .6 / SPEED, ease: 'power3.out' });
    if (img) gsap.fromTo(img, { scale: 1 }, { scale: 1.08, duration: 8, ease: 'none' });
    pv.style.visibility = i > 0 ? 'visible' : 'hidden'; nx.style.visibility = i < list.length - 1 ? 'visible' : 'hidden';
    Sound.sfx('page');
    // 한마디는 사진이 잠깐 머물렀을 때만. 빨리 넘기면 하던 말을 멈추고, 한마디 한 뒤 다음 사진은 쉼
    clearTimeout(sayT);
    if (sayTok && sayTok === asideToken) { asideToken++; hideBubble(); Sound.stopVoice(); }
    sayTok = 0; sinceSay++;
    if (!video && sinceSay >= 2 && Math.random() < .4) sayT = setTimeout(() => {
      const id = lines[Math.floor(rand(0, lines.length))]; aside(id, { pose: Math.random() < .5 ? 'surprise' : 'wave', kid: id === 'r06' ? '궁금' : null });
      sayTok = asideToken; sinceSay = 0;
    }, 1200);
  };
  pv.onclick = e => { e.stopPropagation(); if (i > 0) { i--; show(-1); } };
  nx.onclick = e => { e.stopPropagation(); if (i < list.length - 1) { i++; show(1); } };
  const shut = () => { clearTimeout(sayT); stopVid(); gsap.to(z, { opacity: 0, duration: .25, onComplete: () => z.remove() }); Elf.setPose('point'); };
  close.onclick = e => { e.stopPropagation(); shut(); };
  z.addEventListener('click', e => { if (e.target === z) shut(); });
  gsap.fromTo(z, { opacity: 0 }, { opacity: 1, duration: .25 });
  show(1);
}
function clearNew(obj) { if (obj && obj.isNew) { obj.isNew = false; saveLib('새 표시 지움'); } }
async function chapterScene(ch, i) {
  const lineId = 'c' + (i + 1); clearNew(ch);
  await albumScene({ bg: CH_BG[Math.min(i, CH_BG.length - 1)], title: ch.title || `${i + 1}번째 이야기`, photos: ch.photos, caption: ch.title,
    intro: { id: lineId, text: ch.memo || L[lineId] || L.cN, voice: ch.memo ? `c${i + 1}_memo` : lineId, pose: 'point' }, sceneKey: 'ch' + i });
}

/* =============================================================
   하윤이 찾기 놀이 — 여럿이 찍은 사진에서 하윤이를 콕!
   ============================================================= */
/* ---- 찾기 놀이: 사진 속 여러 얼굴 중 하윤이 얼굴 찾기 (태블릿 안에서만 계산, 사진은 밖으로 나가지 않음) ----
   기준 얼굴 = 「표정」 사진. 가장 닮은 얼굴이 충분히 닮았고(거리 ≤ 0.40) 두 번째로 닮은 얼굴과 차이가 클 때(≥ 0.08)만
   그 사진을 놀이에 씀. 확신이 없는 사진(얼굴이 작거나 닮은 친구가 있음)은 놀이에서 뺌 */
const Face = {
  ready: null, refs: null, refSig: '',
  load() {
    if (!this.ready) this.ready = new Promise((res, rej) => {
      if (window.faceapi) return res();
      const sc = document.createElement('script'); sc.src = 'assets/fa/face-api.js'; sc.onload = res; sc.onerror = () => rej(new Error('얼굴 찾기 도구를 불러오지 못했습니다')); document.head.appendChild(sc);
    }).then(async () => {
      const u = 'assets/fa'; await faceapi.nets.ssdMobilenetv1.loadFromUri(u); await faceapi.nets.faceLandmark68Net.loadFromUri(u); await faceapi.nets.faceRecognitionNet.loadFromUri(u); return true;
    }).catch(e => { console.warn(e); this.ready = null; return false; });
    return this.ready;
  },
  canvasOf(img, max, white) {
    const sc = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    const g = c.getContext('2d', { willReadFrequently: true }); if (white) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(img, 0, 0, c.width, c.height); return c;
  },
  async refDescs() {
    const keys = Object.entries(S.lib.expressions || {}).filter(([n]) => !WALK_NAMES.includes(n)).map(([, k]) => k).sort(), sig = keys.join(',');
    if (this.refs && this.refSig === sig) return this.refs;
    const out = [];
    for (const k of keys) {
      try { const img = await loadImg(await blobUrl(k)); if (!img) continue;
        const d = await faceapi.detectSingleFace(this.canvasOf(img, 1024, true), new faceapi.SsdMobilenetv1Options({ minConfidence: .4 })).withFaceLandmarks().withFaceDescriptor();
        if (d) out.push(d.descriptor); } catch (e) { console.warn('ref', e); }
    }
    this.refs = out; this.refSig = sig;
    if (S.lib.facesRef !== sig) { S.lib.faces = {}; S.lib.facesRef = sig; }   // 표정 사진이 바뀌면 다시 계산
    return out;
  },
  async analyze(key) {   // 결과: {x,y,w,h}(0~1 비율) 또는 0(놀이에 안 씀)
    const F = (S.lib.faces = S.lib.faces || {});
    if (key in F) return F[key];
    const refs = await this.refDescs(); if (!refs.length) return null;
    let r = 0;
    try {
      const img = await loadImg(await blobUrl(key));
      if (img) {
        const c = this.canvasOf(img, 1280);
        const ds = await faceapi.detectAllFaces(c, new faceapi.SsdMobilenetv1Options({ minConfidence: .45 })).withFaceLandmarks().withFaceDescriptors();
        const fs = ds.map(d => ({ d: Math.min(...refs.map(q => faceapi.euclideanDistance(q, d.descriptor))), b: d.detection.box })).sort((a, b) => a.d - b.d);
        if (fs.length && fs[0].d <= 0.40 && (fs.length < 2 || fs[1].d - fs[0].d >= 0.08)) {
          const b = fs[0].b; r = { x: b.x / c.width, y: b.y / c.height, w: b.width / c.width, h: b.height / c.height, d: +fs[0].d.toFixed(3) };
        }
      }
    } catch (e) { console.warn('face', key, e); return null; }
    F[key] = r; return r;
  }
};
function findPool() {
  if (!S.lib) return [];
  return S.lib.chapters.flatMap(c => c.photos).filter(k => !isVideo(k));
}
/* 부모 메뉴를 닫은 뒤 등, 조용할 때 미리 계산해 두기 (한 장씩 쉬어 가며) */
let facePrepRunning = false;
async function prepFaces(onStep) {
  S.facePrepStop = false;
  if (facePrepRunning || !S.lib || !Object.keys(S.lib.expressions || {}).length) return;
  facePrepRunning = true;
  try {
    if (!(await Face.load())) return;
    await Face.refDescs();
    const todo = findPool().filter(k => !((S.lib.faces || {}).hasOwnProperty(k)));
    for (let i = 0; i < todo.length; i++) {
      if (S.facePrepStop || (S.running && !S.facePrepAllowed)) break;
      await Face.analyze(todo[i]); if (onStep) onStep(i + 1, todo.length);
      await pause(60);
    }
    await saveLib('찾기 놀이 준비');
  } finally { facePrepRunning = false; }
}
async function findGame() {
  clearStage(); setBg('xmas', 'soft'); FX.snow = .2;
  await Elf.fly(0.0, 0.6, { end: 'point' });
  let quit = false; const back = backButton('🏠 추억 상자'); back.then(() => { quit = true; if (tapResolver) { const r = tapResolver; tapResolver = null; r(); } });
  // 하윤이 얼굴이 확인된 사진만 고름 (처음 한 번은 반짝이가 사진을 살펴보는 시간이 걸림)
  const wait = el('div', 'findCount', stage()); wait.textContent = '반짝이가 사진 속 ' + fillText('{이름}') + '이를 살펴보는 중…';
  const ok = await Face.load();
  let pool = [];
  if (ok) {
    S.facePrepAllowed = true;
    const all = findPool().sort(() => Math.random() - .5);
    for (const k of all) { if (quit || pool.length >= 5) break; const r = await Face.analyze(k); if (r) pool.push(k); }
    S.facePrepAllowed = false; saveLib('찾기 놀이 준비');
  }
  wait.remove();
  if (!pool.length && !quit) { await say(null, { text: ok ? '이번에는 찾기 놀이를 할 사진이 없네… 다음에 또 하자!' : '앗, 지금은 찾기 놀이를 할 수 없어. 다음에 또 하자!', pose: 'sad', noVoice: true }); }
  if (pool.length) await say('f00', { pose: 'cheer', noWait: false });
  for (let i = 0; i < pool.length && !quit; i++) {
    const url = await blobUrl(pool[i]); const img = await loadImg(url); if (!img) continue;
    const face = S.lib.faces[pool[i]];
    const box = el('div', 'findBox tappable', stage());
    const ar = img.naturalWidth / img.naturalHeight; let h = 62 * VH(), w = h * ar; if (w > 64 * VW()) { w = 64 * VW(); h = w / ar; }
    const land = innerWidth > innerHeight, left = land ? 22 * VW() + (76 * VW() - w) / 2 : (innerWidth - w) / 2;
    Object.assign(box.style, { width: w + 'px', height: h + 'px', left: left + 'px', top: (land ? 12 * VH() : 14 * VH()) + 'px' }); box.appendChild(img);
    const cnt = el('div', 'findCount', stage()); cnt.textContent = `${i + 1} / ${pool.length}`;
    gsap.fromTo(box, { opacity: 0, scale: .8, rotation: rand(-6, 6) }, { opacity: 1, scale: 1, rotation: rand(-1.5, 1.5), duration: .6 / SPEED, ease: 'back.out(1.6)' });
    aside('f01', { pose: 'think' });
    // 맞는 자리: 얼굴 상자를 조금 넓힌 곳 + 그 아래 몸 (아이가 몸을 눌러도 맞게)
    const hit = (fx, fy) => { const cx = face.x + face.w / 2; return Math.abs(fx - cx) <= face.w * 0.9 && fy >= face.y - face.h * 0.5 && fy <= face.y + face.h * 3.2; };
    let miss = 0;
    await new Promise(res => {
      const ring = (x, y, good) => { const r = el('div', 'findRing' + (good ? '' : ' miss'), box); Object.assign(r.style, { left: x + 'px', top: y + 'px' }); gsap.fromTo(r, { scale: 0 }, { scale: 1, duration: .5, ease: 'back.out(2.4)' }); if (!good) gsap.to(r, { opacity: 0, delay: .9, duration: .4, onComplete: () => r.remove() }); };
      const found = (x, y) => {
        box.onclick = null; ring(x, y, true);
        const r = box.getBoundingClientRect(); FX.burst(r.left + x, r.top + y, 50, 48); Sound.sfx('pop'); setTimeout(() => Sound.sfx('sparkle'), 120);
        Elf.setPose('cheer'); aside(miss ? 'f02' : (Math.random() < .6 ? 'f02' : 'f03'), { pose: 'cheer' });
        setTimeout(res, 2600 / SPEED);
      };
      box.onclick = e => {
        e.stopPropagation();
        const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (hit(x / r.width, y / r.height)) return found(x, y);
        miss++; ring(x, y, false); Sound.sfx('pop'); Elf.setPose('think'); aside('f05', { pose: 'think' });
        if (miss >= 2) {   // 두 번 틀리면 반짝이가 알려 줌
          box.onclick = null;
          setTimeout(() => found((face.x + face.w / 2) * r.width, (face.y + face.h / 2) * r.height), 1400 / SPEED);
        }
      };
      back.then(res);
    });
    asideToken++; hideBubble();
    await new Promise(r => gsap.to([box, cnt], { opacity: 0, x: -60, duration: .4, onComplete: () => { box.remove(); cnt.remove(); r(); } }));
  }
  if (!quit && pool.length) { FX.burst(innerWidth / 2, innerHeight * .4, 90); Sound.sfx('sparkle'); await say('f04', { pose: 'cheer' }); }
  await new Promise(r => gsap.to(stage().children, { opacity: 0, duration: .35, onComplete: r }));
}

/* =============================================================
   여행 — 지도에서 골라 보기
   ============================================================= */
/* =============================================================
   여행 출발 — 하윤이가 길을 걸어가고 반짝이가 같이 날아감
   ============================================================= */
const HILL = (y1, y2, y3, c) => `<svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 ${y1} C180 ${y2} 320 ${y3} 500 ${y2 + 20} C680 ${y1 - 30} 820 ${y3} 1000 ${y2} L1000 300 L0 300Z" fill="${c}"/></svg>`;
/* 길가 풍경 그림 (작은 SVG) */
const ROADSIDE = {
  pine: `<svg viewBox="0 0 60 100"><rect x="26" y="74" width="8" height="24" rx="2" fill="#8a6142"/><path d="M30 4 L52 44 L40 44 L56 72 L4 72 L20 44 L8 44Z" fill="#5c9e5a"/><path d="M30 4 L52 44 L40 44 L56 72 L30 72Z" fill="#4c8a4c"/></svg>`,
  round: `<svg viewBox="0 0 80 100"><rect x="35" y="62" width="10" height="36" rx="3" fill="#8a6142"/><circle cx="40" cy="40" r="32" fill="#7cbf68"/><circle cx="28" cy="34" r="16" fill="#8fcf78"/><circle cx="52" cy="48" r="14" fill="#69ad58"/></svg>`,
  bush: `<svg viewBox="0 0 80 50"><ellipse cx="22" cy="34" rx="20" ry="15" fill="#6aae5a"/><ellipse cx="50" cy="30" rx="24" ry="19" fill="#7cbf68"/><ellipse cx="66" cy="38" rx="13" ry="11" fill="#5d9f50"/></svg>`,
  flowers: `<svg viewBox="0 0 80 40"><g fill="#f28fa5"><circle cx="10" cy="20" r="5"/><circle cx="40" cy="14" r="5"/><circle cx="66" cy="22" r="5"/></g><g fill="#ffd66b"><circle cx="24" cy="26" r="4"/><circle cx="54" cy="28" r="4"/></g><g fill="#fff"><circle cx="10" cy="20" r="1.8"/><circle cx="40" cy="14" r="1.8"/><circle cx="66" cy="22" r="1.8"/></g><path d="M10 25v13M40 19v19M66 27v11M24 30v8M54 32v6" stroke="#5d9f50" stroke-width="2"/></svg>`,
  fence: `<svg viewBox="0 0 60 50"><rect x="6" y="10" width="7" height="40" rx="2" fill="#c99a6b"/><rect x="47" y="10" width="7" height="40" rx="2" fill="#c99a6b"/><rect x="0" y="18" width="60" height="6" rx="2" fill="#dcb07f"/><rect x="0" y="32" width="60" height="6" rx="2" fill="#dcb07f"/></svg>`,
  house: `<svg viewBox="0 0 90 90"><rect x="16" y="40" width="58" height="46" fill="#fff4e0"/><path d="M8 44 L45 12 L82 44Z" fill="#e0574a"/><rect x="38" y="58" width="14" height="28" rx="2" fill="#a8744f"/><rect x="22" y="52" width="11" height="11" fill="#9fd3ef"/><rect x="58" y="52" width="11" height="11" fill="#9fd3ef"/></svg>`,
  dash: `<svg viewBox="0 0 20 60"><rect x="3" y="0" width="14" height="60" rx="6" fill="#fffdf4"/></svg>`
};
/* 여행 출발 — 하윤이가 길을 걸어가고, 반짝이가 "같이 가!" 하며 뒤따라와 옆에서 함께 날아감 */
async function journey(place) {
  clearStage(); FX.snow = 0; setBg(null);
  const W = innerWidth, H = innerHeight, portrait = H > W;
  const hy = H * (portrait ? .40 : .42), cx = W / 2, halfRoad = W * (portrait ? .62 : .44);
  const art = placeArt(place.name), walkName = WALK_NAMES.find(n => S.lib.expressions[n]);
  const J = el('div', 'journey', stage());
  J.innerHTML = `<div class="jSky"></div><div class="jSun"></div>
    <div class="jCloud" style="top:9%;left:6%"></div><div class="jCloud" style="top:17%;left:66%;transform:scale(.7)"></div><div class="jCloud" style="top:5%;left:40%;transform:scale(.5)"></div>
    <div class="jDest" style="top:${hy}px">${art ? `<img src="${art}">` : `<div class="jDestTxt">🎒</div>`}<div class="jDestName">${place.name}</div></div>
    <div class="jHill" style="top:${hy - H * .08}px">${HILL(150, 70, 120, '#b9d9a6')}</div>
    <div class="jGround" style="top:${hy}px"></div>
    <svg class="jRoad" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="M${cx - W * .012} ${hy} L${cx + W * .012} ${hy} L${cx + halfRoad} ${H} L${cx - halfRoad} ${H}Z" fill="#ecd7ab"/>
      <path d="M${cx - W * .012} ${hy} L${cx - halfRoad} ${H}M${cx + W * .012} ${hy} L${cx + halfRoad} ${H}" stroke="#c9a46e" stroke-width="${.8 * VH()}"/></svg>
    <div class="jObjs"></div><div class="jKidWrap"><div class="jKidShadow"></div></div>`;
  const objs = J.querySelector('.jObjs'), kidWrap = J.querySelector('.jKidWrap'), dest = J.querySelector('.jDest');
  if (walkName) { const im = el('img', 'jKid', kidWrap); im.src = await blobUrl(S.lib.expressions[walkName]); }
  else { const d = el('div', 'jKidTxt', kidWrap); d.textContent = '🚶'; }
  // 길가 풍경: 멀리서 생겨 점점 가까워짐 (원근: 화면 위치 = 1/거리)
  const FAR = 26, NEAR = .55, list = [];
  const spawn = (type, u, z, scale = 1) => {
    const n = el('div', 'jObj', objs); n.innerHTML = ROADSIDE[type];
    list.push({ n, u, z, base: scale * (type === 'dash' ? .9 : type === 'flowers' ? 1.2 : type === 'bush' ? 2 : type === 'fence' ? 1.6 : type === 'house' ? 5 : 4.2) * VH() * 10 * (portrait ? .8 : 1), dash: type === 'dash' });
  };
  const side = () => (Math.random() < .5 ? -1 : 1);
  const scenery = z => {
    const t = Math.random();
    if (t < .32) spawn('pine', side() * rand(1.35, 2.6), z, rand(.8, 1.2));
    else if (t < .6) spawn('round', side() * rand(1.4, 2.8), z, rand(.8, 1.15));
    else if (t < .78) spawn('flowers', side() * rand(1.08, 1.3), z);
    else if (t < .9) spawn('bush', side() * rand(1.15, 1.6), z);
    else spawn('fence', side() * rand(1.12, 1.25), z);
  };
  for (let z = NEAR + .4; z < FAR; z += 1.1) { scenery(z); scenery(z + .5); }
  for (let z = NEAR; z < FAR; z += 2) spawn('dash', 0, z);
  spawn('house', -rand(2.4, 3.2), FAR * .55);
  let speed = 5.2, last = performance.now(), dashGap = 0, sceneGap = 0, alive = true;
  const tick = now => {
    if (!alive) return;
    const dt = Math.min(.05, (now - last) / 1000) * SPEED; last = now;
    const dz = speed * dt; dashGap += dz; sceneGap += dz;
    if (dashGap >= 2) { dashGap -= 2; spawn('dash', 0, FAR); }
    if (sceneGap >= .55) { sceneGap -= .55; scenery(FAR); }
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i]; o.z -= dz;
      if (o.z < NEAR) { o.n.remove(); list.splice(i, 1); continue; }
      const k = 1 / o.z, y = hy + (H - hy) * k, x = cx + o.u * halfRoad * k, sc = k;
      const fade = Math.min(1, (FAR - o.z) / 3);
      o.n.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${sc})${o.dash ? ' scaleY(.35)' : ''}`;
      o.n.style.width = o.base + 'px'; o.n.style.opacity = fade; o.n.style.zIndex = Math.round(1000 - o.z * 10);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  gsap.fromTo(J, { opacity: 0 }, { opacity: 1, duration: .6 });
  gsap.to(J.querySelectorAll('.jCloud'), { x: '-5vw', duration: 12, ease: 'none' });
  // 하윤이는 화면 앞쪽에서 계속 걸어감(세상이 다가옴). 반짝이는 뒤에서 쫓아와 옆에 붙음
  const kidH = walkName ? (portrait ? 40 : 54) : 20;
  kidWrap.style.height = kidH + 'vh'; kidWrap.style.left = (portrait ? 44 : 45) + '%';
  gsap.fromTo(kidWrap, { y: '6vh', opacity: 0 }, { y: 0, opacity: 1, duration: .8 });
  // 반짝이 목표 위치: 하윤이 머리 오른쪽 옆 (하윤이와 같은 거리에 있도록 크게)
  const es = Elf.size(), kidX = W * (portrait ? .44 : .45), kidTop = H - kidH * VH();
  const tx = kidX + kidH * VH() * .16, ty = kidTop - es * .05;
  document.body.classList.add('bubbleTop');
  Elf.place(-.3, .62); Elf.show(); gsap.set('#elfWrap', { scale: 1.15 });
  const T = 10.5 / SPEED;
  const timers = [];
  const at = (sec, fn) => timers.push(setTimeout(fn, sec * 1000 / SPEED));
  at(.4, () => aside('go0', { pose: 'fly' }));
  at(.6, async () => {
    gsap.to('#elfWrap', { scale: 1, duration: 2.2 / SPEED, ease: 'sine.inOut' });
    await Elf.fly(tx / W, ty / H, { dur: 2.2, pose: 'fly', arc: .06 });
    Elf.setPose('back'); Elf.face(1);
  });
  at(3.6, () => aside('go1', { vars: { place: place.name }, voice: 'go1_' + place.name, pose: 'back' }));
  at(7.0, () => { aside('go2', { vars: { place: place.name }, voice: 'go2_' + place.name, pose: 'back' }); FX.burst(cx, hy - H * .1, 30); Sound.sfx('sparkle'); });
  const dTl = gsap.timeline();
  dTl.fromTo(dest, { scale: .28 }, { scale: .55, duration: T * .62, ease: 'none' })
     .to(dest, { scale: portrait ? 1.6 : 1.35, duration: T * .38, ease: 'power2.in' })
     .to(J.querySelector('.jHill'), { scale: 1.12, duration: T, ease: 'none' }, 0);
  const speedUp = gsap.to({}, { duration: T * .38, delay: T * .62, onUpdate() { speed = 5.2 + 7 * this.progress(); } });
  await new Promise(res => { dTl.eventCallback('onComplete', res); tapResolver = () => { dTl.progress(1); }; });
  tapResolver = null; timers.forEach(clearTimeout); speedUp.kill(); asideToken++; hideBubble();
  // 도착: 반짝 빛나며 여행지 안으로
  FX.burst(cx, hy, 80); Sound.sfx('sparkle');
  const flash = el('div', 'flash', stage());
  await new Promise(r => gsap.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: .45, yoyo: true, repeat: 1,
    onRepeat: () => { alive = false; J.remove(); document.body.classList.remove('bubbleTop'); gsap.set('#elfWrap', { scale: 1 }); Elf.place(.0, .58); }, onComplete: () => { flash.remove(); r(); } }));
}

async function travelScene() {
  const places = S.lib.places.filter(p => p.albums.length);
  const dom = places.filter(p => p.region === '국내'), abroad = places.filter(p => p.region === '해외');
  await MapView.load();
  let firstTime = !S.visitedMap, relayout = false;
  S.visitedMap = true;
  for (;;) {
    clearStage(); setBg('night'); FX.snow = .15;
    const near = dom.filter(isNear);
    const items = dom.filter(p => !isNear(p)).map(p => ({ name: p.name, place: p, ll: placeLL(p) }));
    // 집 근처(또는 위치를 모르는 곳)는 '동네 나들이' 팻말 하나로
    if (near.length) items.push({ name: NEAR_TITLE, group: near, ll: [PLACES[HOME][0] - .45, PLACES[HOME][1] - .05], place: { albums: near.flatMap(p => p.albums) } });
    const unknown = [];
    MapView.show(); MapView.korea(items, true);
    gsap.set('#map', { transformPerspective: 110 * VH(), rotationX: 34, scale: 1.12, y: '4vh', transformOrigin: '50% 72%' });
    await new Promise(r => requestAnimationFrame(r));
    // 기울어진 지도 위의 실제 화면 위치
    const scr = i => { const d = $('map').querySelector(`[data-dot="${i}"]`).getBoundingClientRect(); return [d.left + d.width / 2, d.top + d.height / 2]; };
    const home = scr('home'); items.forEach((it, i) => it.s = scr(i));
    const pins = layoutPins(items, home);
    let resolve; const chosen = new Promise(r => resolve = r);
    pins.forEach(it => it.node.addEventListener('click', () => resolve({ kind: 'dom', it })));
    const side = el('div', 'mapSide', stage());
    unknown.forEach(p => { const b = el('button', 'chip tappable', side); b.textContent = '🎒 ' + p.name; b.onclick = () => resolve({ kind: 'other', place: p }); });
    if (abroad.length) { const b = el('button', 'chip big tappable', side); b.textContent = '✈ 바다 건너'; b.onclick = () => resolve({ kind: 'abroad' }); }
    const back = backButton('🏠 추억 상자'); back.then(() => resolve({ kind: 'back' }));
    // 화면 크기가 바뀌면(태블릿 회전·창 크기 변경) 팻말 위치를 다시 계산
    let rzT = 0; const onRz = () => { clearTimeout(rzT); rzT = setTimeout(() => resolve({ kind: 'relayout' }), 250); };
    addEventListener('resize', onRz);
    Elf.place(0.03, 0.16); Elf.setPose('map'); Elf.show(); Shadow.on(innerHeight * .2);
    if (relayout) relayout = false;
    else if (firstTime) {
      firstTime = false;
      const np = places.find(p => p.albums.some(a => a.isNew));
      aside(np ? 'newp' : 't04', np ? { vars: { place: np.name }, voice: 'new_' + np.name, pose: 'surprise' } : { pose: 'map' });
    } else aside('t04', { pose: 'map' });
    const c = await chosen; removeEventListener('resize', onRz); clearTimeout(rzT);
    if (c.kind === 'relayout') { Shadow.off(); relayout = true; continue; }
    asideToken++; hideBubble();
    if (c.kind === 'back') { Shadow.off(); await MapView.hide(); return; }
    if (c.kind === 'abroad') { Shadow.off(); await globeScene(abroad); continue; }
    if (c.kind === 'other') { Shadow.off(); await MapView.hide(); await journey(c.place); await placeScene(c.place, '🗺 지도로'); continue; }
    // 고른 곳으로 날아가서 지도 안으로 들어가기
    const it = c.it; Sound.sfx('pop');
    if (it.group) {
      Shadow.off(); await MapView.hide();
      const p = await nearPick(it.group); if (!p) continue;
      await journey(p);
      await say('place', { pose: 'cheer', vars: { place: p.name }, voice: 'place_' + p.name });
      await placeScene(p, '🗺 지도로'); continue;
    }
    await Elf.fly((it.px - Elf.size() * .2) / innerWidth, (it.py - Elf.size() * 1.1) / innerHeight, { dur: 1.8, end: 'point' });
    Shadow.off(); FX.burst(it.px, it.py, 34); Sound.sfx('sparkle');
    gsap.to('.pin,.homePin,.mapOverlay,.mapSide,.backBtn', { opacity: 0, duration: .5 });
    await new Promise(r => gsap.to('#map', { scale: 2.6, rotationX: 52, transformOrigin: `${it.p[0]}px ${it.p[1]}px`, opacity: 0, duration: 1.3 / SPEED, ease: 'power2.in', onComplete: r }));
    await MapView.hide();
    await journey(it.place);
    await say('place', { pose: 'cheer', vars: { place: it.name }, voice: 'place_' + it.name });
    await placeScene(it.place, '🗺 지도로');
  }
}
/* 동네 나들이 고르기 */
async function nearPick(group) {
  clearStage(); setBg('night'); FX.snow = .2;
  Elf.fly(0.0, 0.58, { dur: 1.6, end: 'think' });
  const box = el('div', 'nearPick', stage());
  const t = el('div', 'albumTitle', stage()); t.textContent = '🏡 ' + NEAR_TITLE;
  let resolve; const chosen = new Promise(r => resolve = r);
  for (const p of group) {
    const c = el('div', 'nearCard tappable', box);
    const fr = el('div', 'frame', c); const k = (p.albums.find(a => a.photos.length) || { photos: [] }).photos.find(x => !isVideo(x)) || p.albums[0].photos[0];
    el('div', 'nearName', c).textContent = p.name;
    if (p.albums.some(a => a.isNew)) el('div', 'newBadge', c).textContent = 'NEW';
    c.onclick = () => { Sound.sfx('pop'); resolve(p); };
    requestAnimationFrame(() => k && fillFrame(fr, k));
  }
  gsap.fromTo('.nearCard', { opacity: 0, y: 40, rotation: () => rand(-8, 8) }, { opacity: 1, y: 0, rotation: () => rand(-3, 3), stagger: .1, duration: .6 / SPEED, ease: 'back.out(1.8)' });
  const back = backButton('🗺 지도로'); back.then(() => resolve(null));
  aside('n01', { pose: 'think' });
  const p = await chosen; asideToken++; hideBubble(); return p;
}
/* 반짝이 그림자 (지도 위) */
const Shadow = {
  el: null, ground: 0, fn: null,
  on(groundGap) {
    this.off(); this.el = el('div', 'elfShadow', stage());
    this.fn = () => { const r = $('elfWrap').getBoundingClientRect(); if (!this.el) return;
      gsap.set(this.el, { x: r.left + r.width * .5 - 5 * VH(), y: r.top + r.height * 1.02 + 2 * VH() }); };
    gsap.ticker.add(this.fn);
  },
  off() { if (this.fn) gsap.ticker.remove(this.fn); this.fn = null; if (this.el) this.el.remove(); this.el = null; }
};
/* 기울어진 지도 위에 서 있는 팻말 배치 */
function layoutPins(items, home) {
  const R = 7.6 * VH(), stem = 7 * VH();
  const ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.setAttribute('class', 'mapOverlay'); stage().appendChild(ov);
  items.forEach(it => { it.x = it.s[0]; it.y = it.s[1] - stem - R; });
  const fx0 = { x: home[0], y: home[1] - 4 * VH(), r: 6 * VH() };
  const es = Elf.size(), elfZone = { x: innerWidth * .03 + es * .5, y: innerHeight * .16 + es * .5, r: es * .5 };   // 지도 위 반짝이 자리(팻말이 가려지지 않게)
  for (let k = 0; k < 160; k++) {
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, need = R * 2.9;
      if (d < need) { const m = (need - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * m; a.y -= uy * m; b.x += ux * m; b.y += uy * m; }
    }
    for (const it of items) for (const fixed of [fx0, elfZone]) { const dx = it.x - fixed.x, dy = it.y - fixed.y, d = Math.hypot(dx, dy) || 1, need = R + fixed.r; if (d < need) { it.x += dx / d * (need - d); it.y += dy / d * (need - d); } }
    items.forEach(it => { it.x = Math.min(innerWidth - R * 1.2, Math.max(R * 1.2, it.x)); it.y = Math.min(innerHeight - R * 1.6, Math.max(R + 11 * VH(), it.y)); });
  }
  let svg = '';
  items.forEach(it => { svg += `<ellipse cx="${it.s[0]}" cy="${it.s[1]}" rx="${2.6 * VH()}" ry="${.9 * VH()}" fill="rgba(60,40,20,.28)"/>
    <line x1="${it.s[0]}" y1="${it.s[1]}" x2="${it.x}" y2="${it.y + R * .9}" stroke="#8a6a48" stroke-width="${.7 * VH()}" stroke-linecap="round"/>
    <circle cx="${it.s[0]}" cy="${it.s[1]}" r="${.8 * VH()}" fill="#e0574a"/>`; });
  svg += `<ellipse cx="${home[0]}" cy="${home[1]}" rx="${3 * VH()}" ry="${1 * VH()}" fill="rgba(60,40,20,.3)"/>`;
  ov.innerHTML = svg;
  const hp = el('div', 'homePin', stage()); hp.innerHTML = `<div class="hpLabel">우리 집</div><div class="hpIcon">🏠</div>`;
  Object.assign(hp.style, { left: home[0] + 'px', top: home[1] + 'px' });
  items.forEach((it, i) => {
    const pin = el('div', 'pin tappable', stage()); const art = placeArt(it.name, it.group);
    pin.innerHTML = (art ? `<img src="${art}">` : `<div class="pinTxt">${it.group ? '🏡' : '🎒'}</div>`) + `<div class="pinLabel">${it.name}</div>`;
    if (it.place.albums.some(a => a.isNew)) el('span', 'newBadge', pin).textContent = 'NEW';
    Object.assign(pin.style, { left: it.x + 'px', top: it.y + 'px', width: R * 2 + 'px', height: R * 2 + 'px' });
    it.node = pin; it.px = it.x; it.py = it.y;
    gsap.fromTo(pin, { scale: 0, y: 20 }, { scale: 1, y: 0, duration: .6 / SPEED, delay: .15 * i, ease: 'back.out(2)' });
    gsap.to(pin, { y: '-=0.8vh', duration: 1.6 + i * .2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: .8 });
  });
  return items;
}
function addNewBadge(x, y) {
  const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'); $('map').appendChild(g);
  g.innerHTML = `<rect x="${x - 3.4 * VH()}" y="${y - 1.8 * VH()}" rx="${1.8 * VH()}" width="${6.8 * VH()}" height="${3.6 * VH()}" fill="#e0574a"/>
    <text x="${x}" y="${y + 1.1 * VH()}" text-anchor="middle" font-size="${2.4 * VH()}" fill="#fff" font-family="Jua">NEW</text>`;
  g.style.pointerEvents = 'none';
}
async function placeScene(place, backLabel) {
  let album = place.albums[0];
  if (place.albums.length > 1) {
    clearStage(); setBg('night'); FX.snow = .2;
    Elf.fly(0.0, 0.58, { dur: 1.8, end: 'think' });
    const art = placeArt(place.name);
    const box = el('div', 'yearPick', stage());
    if (art) { const im = el('img', 'yearArt', box); im.src = art; }
    const row = el('div', 'yearRow', box);
    let resolve; const chosen = new Promise(r => resolve = r);
    place.albums.forEach(a => { const b = el('button', 'yearChip tappable', row); b.textContent = (a.year ? a.year + '년' : '그때');
      if (a.isNew) el('span', 'chipNew', b).textContent = 'NEW';
      b.onclick = () => { Sound.sfx('pop'); resolve(a); }; });
    const back = backButton(backLabel); back.then(() => resolve(null));
    gsap.fromTo('.yearChip', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: .1, duration: .5, ease: 'back.out(2)' });
    aside('y01', { pose: 'think', vars: { place: place.name } });
    album = await chosen; asideToken++; hideBubble();
    if (!album) return;
  }
  const wasNew = album.isNew; clearNew(album); album = { ...album, isNew: wasNew };
  const cap = (album.year ? album.year + '년 ' : '') + place.name;
  await albumScene({ bg: 'night', shade: '', title: cap, photos: album.photos, caption: cap, backLabel,
    intro: album.memo ? { id: 'memo', text: album.memo, voice: `memo_${place.name}_${album.year}`, pose: 'wave' }
         : album.isNew ? { id: 'newp', vars: { place: place.name }, voice: 'new_' + place.name, pose: 'surprise' } : null,
    lines: album.year ? RANDOM_LINES : [...RANDOM_LINES, 'r06', 'r06'],   // 연도 구분이 없는 곳: "이건 언제 간 거였지?"
    sceneKey: 'trip:' + place.name + album.year });
}
async function globeScene(abroad) {
  const W = innerWidth, H = innerHeight;
  await MapView.hide();
  for (;;) {
    clearStage(); setBg('night'); FX.snow = 0;
    const svg = $('map'); svg.classList.remove('hidden'); gsap.set(svg, { clearProps: 'transform' }); svg.style.opacity = 1; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const r = Math.min(W, H) * 0.40, cx = W * 0.55, cy = H * 0.50;
    const proj = d3.geoOrthographic().scale(r).translate([cx, cy]).clipAngle(90);
    const path = d3.geoPath(proj), grat = d3.geoGraticule10();
    const kr = MapView.world.features.filter(f => /Korea/.test(f.properties.name));
    const start = PLACES[HOME];
    const render = (rot, extra = '') => {
      proj.rotate(rot);
      let s = MapView.defs() + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ocean)"/><path d="${path(grat)}" fill="none" stroke="#fff" stroke-opacity=".25"/><g filter="url(#wc)">`;
      for (const f of MapView.world.features) { const d = path(f); if (d) s += `<path d="${d}" fill="${kr.includes(f) ? '#f2c66d' : '#cfe3a8'}" stroke="#8fae6a" stroke-width="1"/>`; }
      svg.innerHTML = s + `</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#glow)"/>` + extra;
    };
    render([-start[0], -start[1]]);
    gsap.fromTo(svg, { opacity: 0, scale: .7, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 1.2 / SPEED, ease: 'power2.out' });
    let resolve; const chosen = new Promise(r2 => resolve = r2);
    const side = el('div', 'mapSide', stage());
    abroad.forEach(p => { const b = el('button', 'chip big tappable', side); b.innerHTML = (placeArt(p.name) ? `<img src="${placeArt(p.name)}">` : '🧳 ') + p.name;
      if (p.albums.some(a => a.isNew)) el('span', 'chipNew', b).textContent = 'NEW';
      b.onclick = () => resolve(p); });
    const back = backButton('🗺 지도로'); back.then(() => resolve(null));
    Elf.place(0.02, 0.56); Elf.setPose('think'); Elf.show();
    aside('t03', { pose: 'think' });
    const p = await chosen; asideToken++; hideBubble();
    if (!p) { await MapView.hide(); return; }
    gsap.to('.chip,.backBtn', { opacity: 0, duration: .3 });
    const ll = PLACES[p.name];
    if (ll) {
      const mid = d3.geoInterpolate(start, ll)(0.5), o = { t: 0 }, from = [-start[0], -start[1]], to = [-mid[0], -mid[1]];
      await new Promise(res => gsap.to(o, { t: 1, duration: 3 / SPEED, ease: 'power2.inOut', onUpdate: () => render([from[0] + (to[0] - from[0]) * o.t, from[1] + (to[1] - from[1]) * o.t]), onComplete: res }));
      const interp = d3.geoInterpolate(start, ll), pts = d3.range(0, 1.0001, 0.02).map(t => proj(interp(t)));
      render(to, `<path d="M${pts.map(q => q.join(',')).join('L')}" fill="none" stroke="#e0574a" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/><circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="9" fill="#fff" stroke="#e0574a" stroke-width="4"/>`);
      Elf.place(pts[0][0] / W - 0.1, pts[0][1] / H - 0.25); Elf.setPose('fly'); Elf.face(pts[pts.length - 1][0] < pts[0][0] ? -1 : 1); Sound.sfx('whoosh');
      await new Promise(res => { const q = { i: 0 }; gsap.to(q, { i: pts.length - 1, duration: 4 / SPEED, ease: 'sine.inOut', onUpdate: () => {
        const a = pts[Math.floor(q.i)], b = pts[Math.min(pts.length - 1, Math.floor(q.i) + 1)], f = q.i % 1, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        gsap.set('#elfWrap', { x: x - Elf.size() * .5, y: y - Elf.size() * .75 }); FX.trail(x, y); }, onComplete: res }); });
      const end = pts[pts.length - 1]; Elf.pos = { fx: (end[0] - Elf.size() * .5) / W, fy: (end[1] - Elf.size() * .75) / H }; Elf.face(1);
      FX.burst(end[0], end[1], 40); Sound.sfx('sparkle');
      await pause(700);
    }
    await MapView.hide();
    await journey(p);
    await say('place', { pose: 'cheer', vars: { place: p.name }, voice: 'place_' + p.name });
    await placeScene(p, '🌏 지구본으로');
  }
}

/* =============================================================
   장면 4 — 에필로그
   ============================================================= */
/* ---- 반짝이의 선물 (마무리) — 매번 조금씩 다르게: 상자 색·여는 효과·캐럴·사진·모양·마지막 인사 ---- */
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function lastPick(key, list) {   // 지난번과 다른 것 고르기
  let last = ''; try { last = localStorage.getItem(key) || ''; } catch (e) {}
  const cand = list.length > 1 ? list.filter(x => x !== last) : list, v = pick(cand);
  try { localStorage.setItem(key, v); } catch (e) {}
  return v;
}
function giftPhotos(n = 14) {   // 장마다 1~2장, 여행마다 1장 — 매번 무작위
  const out = [];
  for (const c of S.lib.chapters) { const ph = shuffle(c.photos.filter(k => !isVideo(k))); out.push(...ph.slice(0, 2).map(k => ({ k, cap: c.title || '' }))); }
  for (const p of S.lib.places) for (const a of p.albums) { const k = pick(a.photos.filter(k => !isVideo(k)) || []); if (k) out.push({ k, cap: p.name }); }
  const pool = shuffle(out).slice(0, n);
  // 시간 순서 느낌: 장 → 여행 순서를 대략 유지
  const order = new Map(out.map((x, i) => [x.k, i])); return pool.sort((a, b) => order.get(a.k) - order.get(b.k));
}
async function giftBox() {
  const color = pick([['#e0574a', '#ffd54a'], ['#3f7fd1', '#f6f0e0'], ['#4a9d63', '#e0574a'], ['#9b5fc0', '#ffd54a']]);
  const box = el('div', 'giftBox tappable', stage());
  box.innerHTML = `<div class="giftLid" style="background:${color[0]}"><i style="background:${color[1]}"></i></div><div class="giftBody" style="background:${color[0]}"><i style="background:${color[1]}"></i></div><div class="giftBow" style="color:${color[1]}">🎀</div>`;
  gsap.fromTo(box, { y: -innerHeight, rotation: -8 }, { y: 0, rotation: 0, duration: 1.1 / SPEED, ease: 'bounce.out' });
  await pause(900);
  const wob = gsap.to(box, { rotation: 4, yoyo: true, repeat: -1, duration: .18, ease: 'sine.inOut', repeatDelay: 1.2 });
  aside(pick(['x01a', 'x01b']), { pose: 'cheer' });
  await new Promise(res => { const t = setTimeout(res, (S.auto ? 9000 : 25000) / SPEED); box.onclick = () => { clearTimeout(t); res(); }; });
  box.onclick = null; wob.kill(); asideToken++; hideBubble();
  // 여는 효과 3가지 중 하나
  const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .3, fx = lastPick('giftFx', ['stars', 'rainbow', 'snow']);
  gsap.to(box, { scale: 1.12, duration: .15, yoyo: true, repeat: 3 });
  await pause(650);
  gsap.to(box.querySelector('.giftLid'), { y: -innerHeight * .5, rotation: rand(-50, 50), opacity: 0, duration: .9, ease: 'power2.out' });
  gsap.to(box.querySelector('.giftBow'), { y: -innerHeight * .6, rotation: 180, opacity: 0, duration: 1, ease: 'power2.out' });
  Sound.sfx('pop'); setTimeout(() => Sound.sfx('sparkle'), 150);
  const beam = el('div', 'giftBeam', stage()); Object.assign(beam.style, { left: cx + 'px', top: cy + 'px' });
  gsap.fromTo(beam, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: .6 });
  for (let i = 0; i < 7; i++) setTimeout(() => {
    if (fx === 'stars') FX.burst(cx + rand(-80, 80), cy + rand(-120, 20), 40, 48);
    else if (fx === 'rainbow') FX.burst(cx + rand(-80, 80), cy + rand(-120, 20), 40, i * 50);
    else { FX.snow = 1; FX.burst(cx + rand(-80, 80), cy + rand(-120, 20), 30, 200); }
  }, i * 160);
  await pause(1500);
  gsap.to([box, beam], { opacity: 0, duration: .5, onComplete: () => { box.remove(); beam.remove(); } });
  if (!MusicBox.switchSong()) Sound.startBgm();
  return fx;
}
async function giftMovie(photos) {
  const style = lastPick('giftMovie', ['polaroid', 'film']);
  aside(pick(['x02a', 'x02b']), { pose: 'surprise' });
  const W = innerWidth, H = innerHeight;
  for (let i = 0; i < photos.length; i++) {
    const url = await thumbUrl(photos[i].k); if (!url) continue;
    const card = el('div', 'movieCard ' + style, stage()); const im = el('img', '', card); im.src = url;
    const cap = el('div', 'movieCap', card); cap.textContent = photos[i].cap;
    const ar = await aspectOf(photos[i].k, url); let h = H * .62, w = h * ar; if (w > W * .6) { w = W * .6; h = w / ar; }
    Object.assign(card.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H * .44 - h / 2) + 'px' });
    const dir = pick([[1.0, 1.12, -2, 2], [1.12, 1.0, 2, -2], [1.05, 1.15, 0, -3]]);
    gsap.fromTo(im, { scale: dir[0], xPercent: dir[2] }, { scale: dir[1], xPercent: dir[3], duration: 2.8 / SPEED, ease: 'none' });
    if (style === 'polaroid') gsap.fromTo(card, { y: -H * .6, rotation: rand(-14, 14), opacity: 0 }, { y: 0, rotation: rand(-4, 4), opacity: 1, duration: .7 / SPEED, ease: 'back.out(1.3)' });
    else gsap.fromTo(card, { x: W * .7, opacity: 0 }, { x: 0, opacity: 1, duration: .7 / SPEED, ease: 'power2.out' });
    if (i % 4 === 3) FX.burst(W * rand(.15, .85), H * rand(.1, .3), 22);
    await pause(2300);
    if (style === 'polaroid') gsap.to(card, { x: rand(-1, 1) > 0 ? W * .6 : -W * .6, rotation: rand(-30, 30), opacity: 0, duration: .6, onComplete: () => card.remove() });
    else gsap.to(card, { x: -W * .7, opacity: 0, duration: .6, onComplete: () => card.remove() });
  }
  await pause(500);
}
async function giftLetter() {
  const L2 = S.lib.letters || []; if (!L2.length) return;
  const lt = (() => { let last = ''; try { last = localStorage.getItem('lastLetter') || ''; } catch (e) {} const c = L2.length > 1 ? L2.filter(x => x.k !== last) : L2; const v = pick(c); try { localStorage.setItem('lastLetter', v.k); } catch (e) {} return v; })();
  await say('x04', { pose: 'surprise' });
  const url = await blobUrl(lt.k); if (!url) return;
  const card = el('div', 'letterCard', stage());
  Sound.duck(true); MusicBox.setVol(0, .6);
  let media;
  if (lt.video) { media = el('video', 'letterVid', card); media.src = url; media.playsInline = true; media.controls = false; }
  else { el('div', 'letterHeart', card).textContent = '💌'; el('div', 'letterTxt', card).textContent = '엄마 아빠의 편지'; media = new Audio(url); }
  gsap.fromTo(card, { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .7, ease: 'back.out(1.6)' });
  Elf.setPose('think');
  await new Promise(res => {
    const t = setTimeout(res, 180000); media.onended = () => { clearTimeout(t); res(); }; media.onerror = () => { clearTimeout(t); res(); };
    media.volume = S.sound ? 1 : 0; media.play().catch(() => { clearTimeout(t); res(); });
    card.onclick = () => { clearTimeout(t); res(); };   // 누르면 넘어감
  });
  try { media.pause(); } catch (e) {}
  gsap.to(card, { opacity: 0, scale: .8, duration: .5, onComplete: () => card.remove() });
  Sound.duck(false); MusicBox.setVol(S.sound ? .32 : 0, 1);
  await pause(400);
}
function shapePoints(kind, n, cx, cy, R) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    if (kind === 'heart') { const a = t * Math.PI * 2; pts.push([cx + R * 16 * Math.pow(Math.sin(a), 3) / 17, cy - R * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17]); }
    else if (kind === 'star') { const k = Math.floor(t * 10), f = t * 10 - k, a1 = -Math.PI / 2 + k * Math.PI / 5, a2 = a1 + Math.PI / 5, r1 = k % 2 ? R * .45 : R, r2 = k % 2 ? R : R * .45;
      pts.push([cx + (Math.cos(a1) * r1 * (1 - f) + Math.cos(a2) * r2 * f), cy + (Math.sin(a1) * r1 * (1 - f) + Math.sin(a2) * r2 * f)]); }
    else { // tree: 세 층 삼각형 + 줄기
      const rows = [[1, 3], [2, 4], [3, 5], [4, 6]]; const per = []; let total = 0; rows.forEach(([r, c]) => { per.push(c); total += c; });
      let idx = Math.floor(t * total), row = 0; while (idx >= per[row]) { idx -= per[row]; row++; }
      const y = cy - R * .85 + row * R * .48, half = (row + 1) * R * .22, x = per[row] === 1 ? cx : cx - half + idx * (2 * half / (per[row] - 1));
      pts.push([x, y]);
    }
  }
  return pts;
}
async function giftCollage(photos) {
  const kind = lastPick('giftShape', ['tree', 'heart', 'star']);
  const W = innerWidth, H = innerHeight, R = Math.min(W, H) * .3, cx = W * .56, cy = H * .42;   // 아래 말풍선과 겹치지 않게 조금 위로
  const list = photos.length ? photos : [];
  const n = kind === 'tree' ? 18 : 20, pts = shapePoints(kind, n, cx, cy, R), sz = Math.min(W, H) * (kind === 'tree' ? .11 : .1);
  const nodes = [];
  for (let i = 0; i < n; i++) {
    const ph = list[i % Math.max(1, list.length)]; const d = el('div', 'colPic', stage()); Object.assign(d.style, { width: sz + 'px', height: sz + 'px', left: (pts[i][0] - sz / 2) + 'px', top: (pts[i][1] - sz / 2) + 'px' });
    if (ph) thumbUrl(ph.k).then(u => { if (u) { const im = el('img', '', d); im.src = u; } });
    gsap.fromTo(d, { x: rand(-W, W) * .6, y: rand(-H, H) * .6, scale: 0, rotation: rand(-90, 90) }, { x: 0, y: 0, scale: 1, rotation: rand(-8, 8), duration: 1.1 / SPEED, delay: i * .07 / SPEED, ease: 'back.out(1.4)' });
    nodes.push(d);
  }
  if (kind === 'tree') { const st = el('div', 'colStar', stage()); st.textContent = '⭐'; Object.assign(st.style, { left: cx + 'px', top: (cy - R * 1.12) + 'px' }); gsap.fromTo(st, { scale: 0 }, { scale: 1, duration: .8, delay: (n * .07 + .6) / SPEED, ease: 'back.out(3)' }); nodes.push(st); }
  await pause(n * 70 + 1400);
  for (let i = 0; i < 8; i++) setTimeout(() => FX.burst(rand(.1, .9) * W, rand(.08, .45) * H, 40, rand(0, 360)), i * 220);
  Sound.sfx('sparkle'); Portrait.show(pick(['신남', '기쁨']));
  await say('x03', { pose: 'cheer' });
  await pause(1200);
  gsap.to(nodes, { opacity: 0, scale: .6, duration: .6, stagger: .02, onComplete: () => nodes.forEach(x => x.remove()) });
  await pause(700);
}
async function epilogue() {
  clearStage(); setBg('xmas', 'soft'); FX.snow = 0.5;
  await Elf.fly(0.04, 0.48, { end: 'surprise' });
  await say('e01', { pose: 'cheer' });
  const trips = S.lib.places.reduce((n, p) => n + p.albums.length, 0);
  const card = el('div', 'statCard', stage());
  Object.assign(card.style, { top: '34%', left: '56%', width: 'min(60vw,96vh)' });
  card.innerHTML = `<h3>${fillText('{이름}이의 반짝이는 기록')}</h3><div class="stats">
    <div class="stat"><b id="s1">0</b><span>함께한 날</span></div>
    <div class="stat"><b id="s2">0</b><span>다녀온 여행</span></div>
    <div class="stat"><b id="s3">0</b><span>추억 사진</span></div>
    ${S.giftsFound ? `<div class="stat"><b id="s4">0</b><span>찾은 선물</span></div>` : ''}</div>`;
  gsap.fromTo(card, { opacity: 0, scale: .8, rotationX: -40, transformPerspective: 900 }, { opacity: 1, scale: 1, rotationX: 0, duration: .9, ease: 'back.out(1.6)' });
  const days = S.daysTotal || 0;
  const tick = (id, v) => { const o = { v: 0 }; gsap.to(o, { v, duration: 1.6 / SPEED, ease: 'power2.out', onUpdate: () => { const e = $(id); if (e) e.textContent = Math.round(o.v).toLocaleString(); } }); };
  tick('s1', days); tick('s2', trips); tick('s3', S.lib.photos - Object.keys(S.lib.expressions).length); if (S.giftsFound) tick('s4', S.giftsFound);
  Sound.sfx('sparkle'); Portrait.show('신남');
  await beat(4200);
  gsap.to(card, { opacity: 0, scale: .8, duration: .5, onComplete: () => card.remove() });
  Portrait.hide();
  // 선물: 상자 → 올해의 사진 영화 → (엄마 아빠 편지) → 추억으로 만든 모양
  const photos = giftPhotos(14);
  await giftBox();
  if (photos.length) await giftMovie(photos);
  await giftLetter();
  if (photos.length) await giftCollage(shuffle(photos));
  FX.snow = .6;
  await say('e02', { pose: 'sad' });
  await say('e03', { pose: 'sad' });
  await say('e04', { pose: 'wave' });
  await say('e05', { pose: 'bow' });
  FX.snow = 1;
  for (let i = 0; i < 6; i++) setTimeout(() => FX.burst(rand(.1, .9) * innerWidth, rand(.1, .5) * innerHeight, 30, rand(0, 360)), i * 300);
  await say(lastPick('lastLove', ['y11', 'y12', 'y13', 'y14', 'y15']), { pose: 'cheer' });   // 마지막 인사: 매번 다르게
  Elf.setPose('bye'); await pause(700);
  await say('e06', { pose: 'cheer', button: '↺ 처음으로' });
}
/* =============================================================
   전체 진행
   ============================================================= */
/* 두 번째 방문부터: 짧은 인사(돌려 가며) → 바로 추억 상자 */
async function greeting(v) {
  clearStage(); setBg('home'); FX.snow = .8;
  // 등장 방법 3가지 중 하나 (지난번과 다르게)
  const ways = ['fly', 'pop', 'peek'].filter(w => w !== v.lastWay), way = ways[Math.floor(rand(0, ways.length))]; v.lastWay = way;
  if (way === 'fly') {
    Elf.place(1.05, 0.1); Elf.setPose('fly'); Elf.show();
    await pause(500);
    await Elf.fly(0.4, 0.3, { dur: 2.6, end: 'wave' });
    FX.burst(innerWidth * .5, innerHeight * .4, 40); Sound.sfx('sparkle');
  } else if (way === 'pop') {   // 반짝 하고 나타나기
    Elf.place(0.4, 0.3); Elf.setPose('cheer'); await pause(400);
    const c = { x: innerWidth * .4 + Elf.size() * .5, y: innerHeight * .3 + Elf.size() * .5 };
    for (let k = 0; k < 3; k++) { FX.burst(c.x + rand(-60, 60), c.y + rand(-60, 60), 24); Sound.sfx('sparkle'); await pause(260); }
    Elf.show(); gsap.fromTo('#elfWrap', { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: .7 / SPEED, ease: 'back.out(2.2)' });
    FX.burst(c.x, c.y, 60); await pause(700); Elf.setPose('wave');
  } else {   // 아래에서 빼꼼
    Elf.place(0.42, 1.02); Elf.setPose('surprise'); Elf.show(); await pause(400);
    gsap.to('#elfWrap', { y: innerHeight * .78, duration: .6 / SPEED, ease: 'power2.out' }); await pause(1100);
    gsap.to('#elfWrap', { y: innerHeight * .86, duration: .35 / SPEED, ease: 'power2.in' }); await pause(500);
    Elf.place(0.42, 1.02); await Elf.fly(0.4, 0.3, { dur: 1.2, pose: 'cheer', end: 'wave', arc: .02 });
    FX.burst(innerWidth * .5, innerHeight * .4, 40); Sound.sfx('sparkle');
  }
  const now = new Date(), h = now.getHours(), md = (now.getMonth() + 1) * 100 + now.getDate();
  const gap = v.last ? Math.floor((Date.now() - v.last) / 86400000) : 0;
  let id;
  if (S.lib.announceNew) { id = 'hiNew'; S.lib.announceNew = false; saveLib('새 사진 인사'); }
  else if (md === 1224 || md === 1225) id = 'hiX';
  else if (isBirthdayWeek(now) && v.lastGreet !== 'hiS_생일') id = 'hiS_생일';
  else if (gap >= 3) id = 'hiGap';
  else {
    const timeLine = h >= 5 && h < 11 ? 'hiM' : h >= 11 && h < 18 ? 'hiA' : 'hiE';
    const pool = ['hi1', 'hi2', 'hi3', 'hi4', timeLine].filter(x => x !== v.lastGreet);
    // 계절 인사: 그 계절 배경을 넣어 두었을 때만(배경과 말이 어긋나지 않게), 생일 주간에는 생일 인사
    if (S.home && S.home.slot === S.home.season && S.home.slot !== '기본') pool.push('hiS_' + S.home.season, 'hiS_' + S.home.season);
    id = pool[Math.floor(rand(0, pool.length))];
  }
  v.lastGreet = id;
  await say(id, { pose: id === 'hiNew' || id === 'hiGap' ? 'surprise' : (id === 'hi2' || id === 'hiX') ? 'cheer' : 'wave' });
}
async function run(from = 'start') {
  if (S.running) return; S.running = true; S.giftsFound = 0; S.giftsTotal = 0;
  try {
    await warmCovers();
    const v = (await DB.get('kv', 'visits')) || { count: 0, last: 0, lastGreet: '' };
    const md = (() => { const d = new Date(); return (d.getMonth() + 1) * 100 + d.getDate(); })();
    const xmasFirst = (md === 1224 || md === 1225) && new Date(v.last || 0).toDateString() !== new Date().toDateString();
    const showPrologue = from === 'prologue' || (from === 'start' && (v.count === 0 || xmasFirst));
    // 방문 기록은 장면을 시작하기 '전에' 저장: 처음 만남 장면 중간에 앱을 닫아도 다음엔 인사말로 시작
    const prev = { ...v }; v.count++; v.last = Date.now(); await DB.put('kv', 'visits', v);
    try { await pickHomeBg(); } catch (e) {}
    if (showPrologue) { await prologue(); S.hubLine = 'h01'; }
    else if (from === 'start') { await greeting(prev); v.lastGreet = prev.lastGreet; v.lastWay = prev.lastWay; await DB.put('kv', 'visits', v); S.hubLine = 'h03'; }
    if (S.daysTotal === undefined) { const [y, m, d] = S.settings.birth.split('-').map(Number); S.daysTotal = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d)) / 86400000); }
    await hub();
  } catch (e) { console.error(e); location.reload(); }
}

/* =============================================================
   화면 구성 · 설정
   ============================================================= */
let setupMode = 'full';
function openSetup(canCancel, mode = 'full') {
  setupMode = mode; setupDone = false;
  $('setupLayer').classList.remove('hidden');
  $('cancelSetup').classList.toggle('hidden', !canCancel);
  const add = mode === 'add';
  $('setupTitle').innerHTML = add ? '사진 추가하기 <small>(지금 사진은 그대로)</small>' : '처음 설정 <small>(부모님용)</small>';
  $('setupNote').textContent = add ? '새로 다녀온 여행이나 새 사진만 같은 폴더 구조로 압축해서 고르세요. 이미 있는 사진은 자동으로 건너뜁니다.'
                                   : '입력한 이름·생일·사진은 이 태블릿 안에만 저장됩니다. 사진을 고르면 지금 있는 사진은 모두 새것으로 바뀝니다.';
  document.querySelectorAll('.nameRow').forEach(e => e.classList.toggle('hidden', add));
  $('saveBtn').textContent = add ? '추가하기' : '저장하고 시작하기';
  $('inZip').value = '';
  if (S.settings) { $('inName').value = S.settings.name; $('inBirth').value = S.settings.birth; }
}
let setupDone = false;
async function saveSetup() {
  if (setupDone) { setupDone = false; S.facePrepStop = true; $('setupLayer').classList.add('hidden'); showStart(); return; }   // 남은 얼굴 찾기는 찾기 놀이 때 이어서
  const name = $('inName').value.trim(), birth = $('inBirth').value, files = $('inZip').files, file = files.length ? files : null;
  const rep = $('importReport');
  const add = setupMode === 'add';
  if (add && !file) { rep.innerHTML = '<span class="warn">추가할 사진 압축 파일(ZIP)을 선택해 주세요.</span>'; return; }
  if (!add && (!name || !birth)) { rep.innerHTML = '<span class="warn">이름과 생일을 입력해 주세요.</span>'; return; }
  if (!file && !S.lib) { rep.innerHTML = '<span class="warn">사진 압축 파일(ZIP)을 선택해 주세요.</span>'; return; }
  $('saveBtn').disabled = true;
  try {
    if (!add) { S.settings = { name, birth }; await DB.put('kv', 'settings', S.settings); }
    if (file) {
      $('progress').classList.remove('hidden');
      const lib = await importZip(file, (i, n, f, fn) => { $('progBar').style.width = (i / n * 100) + '%'; $('progText').textContent = `${fn > 1 ? `압축 파일 ${f}/${fn} · ` : ''}사진 정리 중… ${i} / ${n}`; }, { merge: add });
      S.lib = lib; $('ver').textContent = VERSION + (lib.voiceCredit ? ' · 목소리: ' + lib.voiceCredit : '');
      const la = lib.lastAdd || { photos: 0, dup: 0, albums: [] };
      const got = [la.photos ? `사진 ${la.photos}장` : '', la.voices ? `목소리 ${la.voices}개` : '', la.exprs ? `표정 ${la.exprs}장` : '', la.bgs ? `배경 ${la.bgs}장` : '', la.sounds ? `소리 ${la.sounds}개` : '', la.letters ? `편지 ${la.letters}개` : ''].filter(Boolean);
      const lines = [add ? (got.length ? `✔ 넣었습니다: ${got.join(', ')} (전체 사진 ${lib.photos}장)` : (la.dup ? `✔ 새로 넣을 것이 없습니다. 압축 파일의 내용은 이미 모두 들어 있습니다. (전체 사진 ${lib.photos}장)` : `<span class="warn">넣은 것이 없습니다. 압축 파일 안의 폴더 이름(목소리·표정·배경 등)을 확인해 주세요.</span>`)) : `✔ 사진 ${lib.photos}장을 불러왔습니다.`,
        ...(add && la.albums.length ? [`· 새로 생긴/늘어난 곳: ${la.albums.join(', ')}`] : []),
        ...(add && la.dup ? [`· 이미 있던 사진·목소리 ${la.dup}개는 건너뛰었습니다.`] : []),
        ...(la.renamed && la.renamed.length ? [`· 폴더 이름이 바뀐 예전 사진첩을 지웠습니다(사진이 두 군데 생기지 않게): ${la.renamed.join(', ')}`] : []),
        `· 장 순서: ${lib.chapters.map((c, i) => `${i + 1}) ${c.title || c.order}`).join(' → ') || '없음'}`,
        `· 여행지: ${lib.places.map(p => p.name + '(' + p.albums.length + ')').join(', ') || '없음'}`,
        `· 표정: ${Object.keys(lib.expressions).map(n => n + (lib.cutouts && lib.cutouts[n] ? '(오린 사진)' : '')).join(', ') || '없음'}`,
        `· 목소리 ${Object.keys(lib.voices).length}개, 소리 ${Object.keys(lib.sounds).length}개` + ((lib.letters || []).length ? `, 엄마 아빠 편지 ${lib.letters.length}개` : ''),
        `· 직접 넣은 계절 배경: ${BG_SLOTS.map(sl => { const l = (lib.bgs || {})[sl] || []; return l.length ? `${sl} ${l.length}장(낮 ${l.filter(b => b.t === '낮').length}·밤 ${l.filter(b => b.t === '밤').length})` : ''; }).filter(Boolean).join(', ') || '없음(앱 기본 계절 그림 사용)'}`];
      const nearOnes = lib.places.filter(isNear).map(p => p.name);
      if (nearOnes.length) lines.push(`· ${NEAR_TITLE}(집 근처·위치 모르는 곳)로 묶음: ${nearOnes.join(', ')}`);
      if (lib.chapters.some(c => (c.key || '').startsWith('u'))) lines.push(`<span class="warn">· 번호 없는 장 폴더는 사진 날짜 순으로 놓았습니다. 순서가 다르면 폴더 이름 앞에 1_, 2_ 처럼 번호를 붙여 주세요.</span>`);
      if (lib.skipped.length) lines.push(`<span class="warn">· 건너뛴 파일 ${lib.skipped.length}개: ${lib.skipped.slice(0, 5).join(', ')}${lib.skipped.length > 5 ? ' …' : ''}</span>`);
      rep.innerHTML = lines.join('\n');
      $('progText').textContent = '완료!';
    }
    try { navigator.storage && navigator.storage.persist && await navigator.storage.persist(); } catch (e) {}
    $('ver').textContent = VERSION + (S.lib && S.lib.voiceCredit ? ' · 목소리: ' + S.lib.voiceCredit : '');
    if (file) {
      const fr = el('div', 'note', $('importReport')); fr.textContent = '· 찾기 놀이 준비: 사진 속 ' + fillText('{이름}') + '이 얼굴을 찾는 중…';
      prepFaces((i, n) => { fr.textContent = `· 찾기 놀이 준비: 사진 속 ${fillText('{이름}')}이 얼굴을 찾는 중… ${i} / ${n}`; })
        .then(() => { const F = S.lib.faces || {}, all = findPool(); fr.textContent = `· 찾기 놀이 준비 끝: 사진 ${all.length}장 중 ${all.filter(k => F[k]).length}장에서 ${fillText('{이름}')}이 얼굴을 확인했습니다(이 사진들로 놀이를 합니다).`; }).catch(() => {});
      setupDone = true; $('saveBtn').textContent = '확인 — 시작 화면으로'; $('cancelSetup').classList.add('hidden'); return; }
    $('setupLayer').classList.add('hidden'); showStart();
  } catch (e) {
    console.error(e); rep.innerHTML = `<span class="warn">불러오기 실패: ${e.message || e}</span>`;
  } finally { $('saveBtn').disabled = false; }
}
/* =============================================================
   전체 백업 — 사진·영상·목소리·녹음·설정을 파일 하나로 내보내고, 다른 기기에서 그대로 불러오기
   파일 구조: "SPARKLE1" + 머리말 길이(8자리 16진수) + 머리말(JSON) + 자료들을 이어 붙임
   (자료를 메모리에 복사하지 않고 이어 붙이기만 하므로 영상이 커도 태블릿이 버팀)
   ============================================================= */
const BK_MAGIC = 'SPARKLE1', BK_MAGIC2 = 'SPARKLE2', BK_CHUNK = 4 * 1048576;
/* 암호 백업(SPARKLE2): 암호 → PBKDF2 → AES-GCM. 자료는 4MB씩 잘라 조각마다 잠금(태블릿 메모리 보호)
   구조: "SPARKLE2" + 소금(16) + 머리말 길이(8자리 16진수) + [iv 12 + 잠긴 머리말] + 잠긴 자료들 */
async function bkKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function bkSeal(key, data) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data); return new Blob([iv, ct]); }
async function bkOpen(key, blob) { const buf = await blob.arrayBuffer(); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, key, new Uint8Array(buf, 12)); }
async function passHash(pass, saltB64) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), c => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, 256);
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
  return { salt: b64(salt), hash: b64(bits) };
}
async function exportBackup() {
  const out = $('bkReport'), pass = $('bkPass').value.trim(), viewOnly = $('bkViewOnly').checked;
  if (viewOnly && !pass) { out.innerHTML = '<span class="warn">보기 전용으로 만들려면 암호를 넣어 주세요(부모 메뉴를 여는 암호로도 쓰입니다).</span>'; return; }
  if (pass && pass.length < 4) { out.innerHTML = '<span class="warn">암호는 4자 이상으로 넣어 주세요.</span>'; return; }
  out.textContent = '백업 파일을 만드는 중…';
  try {
    const keys = await DB.keys('blobs'), items = [], parts = [];
    const salt = crypto.getRandomValues(new Uint8Array(16)), key = pass ? await bkKey(pass, salt) : null;
    let off = 0;
    for (let i = 0; i < keys.length; i++) {
      const b = await DB.get('blobs', keys[i]); if (!(b instanceof Blob)) continue;
      if (key) {
        const segs = [];
        for (let p = 0; p < b.size; p += BK_CHUNK) { const sealed = await bkSeal(key, await b.slice(p, p + BK_CHUNK).arrayBuffer()); segs.push(sealed.size); parts.push(sealed); }
        if (!b.size) { const sealed = await bkSeal(key, new ArrayBuffer(0)); segs.push(sealed.size); parts.push(sealed); }
        const n = segs.reduce((a, x) => a + x, 0);
        items.push({ k: keys[i], o: off, n: b.size, t: b.type || '', s: segs }); off += n;
      } else { items.push({ k: keys[i], o: off, n: b.size, t: b.type || '' }); parts.push(b); off += b.size; }
      if (i % 10 === 0) out.textContent = `백업 파일을 만드는 중… ${i + 1} / ${keys.length}`;
    }
    const settings = Object.assign({}, S.settings);
    delete settings.lock;
    if (viewOnly) settings.lock = await passHash(pass);
    const head = new TextEncoder().encode(JSON.stringify({ v: key ? 2 : 1, app: VERSION, made: new Date().toISOString(), settings, lib: S.lib, items }));
    let blob;
    if (key) {
      const sh = await bkSeal(key, head), len = sh.size.toString(16).padStart(8, '0');
      blob = new Blob([BK_MAGIC2, salt, len, sh, ...parts], { type: 'application/octet-stream' });
    } else {
      const len = head.length.toString(16).padStart(8, '0');
      blob = new Blob([BK_MAGIC, len, head, ...parts], { type: 'application/octet-stream' });
    }
    const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const fname = `반짝이_백업_${stamp}${viewOnly ? '_보기전용' : ''}.sparkle`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 120000);
    out.innerHTML = `✔ 백업 파일을 만들었습니다: ${fname} (${(blob.size / 1048576).toFixed(0)}MB, 자료 ${items.length}개)` +
      (key ? '<br>🔒 암호로 잠겼습니다. 카카오톡·구글 드라이브로 보내도 암호 없이는 열 수 없습니다. 암호는 파일과 따로(전화 등으로) 알려 주세요.' : '<br>암호 없는 파일입니다. USB 케이블이나 외장 저장장치로만 옮겨 주세요.') +
      (viewOnly ? '<br>👀 보기 전용: 받은 기기에서는 부모 메뉴를 열 때 같은 암호를 물어봅니다.' : '');
  } catch (e) { console.error(e); out.innerHTML = `<span class="warn">백업 실패: ${e.message || e}</span>`; }
}
let bkPending = null;
async function readBackupHead(file, pass) {
  const magic = await file.slice(0, 8).text();
  if (magic === BK_MAGIC) {
    const len = parseInt(await file.slice(8, 16).text(), 16);
    return { head: JSON.parse(await file.slice(16, 16 + len).text()), base: 16 + len, key: null };
  }
  if (magic !== BK_MAGIC2) throw new Error('반짝이 백업 파일(.sparkle)이 아닙니다');
  if (!pass) { const e = new Error('암호가 걸린 백업입니다. 암호를 넣고 다시 골라 주세요'); e.needPass = true; throw e; }
  const salt = new Uint8Array(await file.slice(8, 24).arrayBuffer()), len = parseInt(await file.slice(24, 32).text(), 16);
  const key = await bkKey(pass, salt);
  let headBuf; try { headBuf = await bkOpen(key, file.slice(32, 32 + len)); } catch (e) { const er = new Error('암호가 맞지 않습니다'); er.needPass = true; throw er; }
  return { head: JSON.parse(new TextDecoder().decode(headBuf)), base: 32 + len, key };
}
async function pickBackup(file) {
  const out = $('bkReport');
  try {
    const { head, base, key } = await readBackupHead(file, $('bkPass').value.trim());
    const total = head.items.reduce((a, x) => a + (x.s ? x.s.reduce((p, q) => p + q, 0) : x.n), 0);
    if (base + total > file.size) throw new Error('파일이 끝까지 옮겨지지 않았습니다(크기가 모자람). 다시 복사해 주세요');
    bkPending = { file, head, base, key };
    const L2 = head.lib || {};
    out.innerHTML = `백업 내용: ${head.settings ? head.settings.name : ''} · 사진·영상 ${L2.photos || 0}개 · 목소리 ${Object.keys(L2.voices || {}).length}개 · 만든 날 ${String(head.made).slice(0, 10)}${key ? ' · 🔒 암호 확인됨' : ''}${head.settings && head.settings.lock ? ' · 👀 보기 전용' : ''}<br>` +
      `<span class="warn">불러오면 이 기기에 지금 있는 사진·목소리는 모두 백업 내용으로 바뀝니다.</span>`;
    $('bkApply').classList.remove('hidden');
  } catch (e) { bkPending = null; $('bkApply').classList.add('hidden'); out.innerHTML = `<span class="warn">${e.message || e}</span>`; if (e.needPass) $('bkPass').focus(); }
}
async function applyBackup() {
  if (!bkPending) return;
  const { file, head, base, key } = bkPending, out = $('bkReport'); $('bkApply').disabled = true;
  try {
    try { navigator.storage && navigator.storage.persist && await navigator.storage.persist(); } catch (e) {}
    await DB.clear('blobs'); S.urlCache.forEach(u => URL.revokeObjectURL(u)); S.urlCache.clear();
    for (let i = 0; i < head.items.length; i++) {
      const it = head.items[i];
      let blob;
      if (it.s) {
        const segs = []; let p = base + it.o;
        for (const sz of it.s) { segs.push(new Blob([await bkOpen(key, file.slice(p, p + sz))])); p += sz; }
        blob = new Blob(segs, { type: it.t });
        if (blob.size !== it.n) throw new Error('자료 크기가 맞지 않습니다: ' + it.k);
      } else blob = new Blob([file.slice(base + it.o, base + it.o + it.n)], { type: it.t });
      await DB.put('blobs', it.k, blob);
      if (i % 10 === 0) out.textContent = `불러오는 중… ${i + 1} / ${head.items.length}`;
    }
    const n = (await DB.keys('blobs')).length;
    if (n !== head.items.length) throw new Error(`자료 수가 맞지 않습니다(${n} / ${head.items.length})`);
    S.settings = head.settings; S.lib = head.lib;
    await DB.put('kv', 'settings', S.settings); await saveLib('백업 불러오기', { force: true });
    await DB.put('kv', 'visits', { count: 0, last: 0, lastGreet: '' });   // 새 기기에서는 처음 만남 장면부터
    bkPending = null;
    out.innerHTML = `✔ 불러왔습니다: 자료 ${n}개.${S.settings.lock ? ' 이 기기는 보기 전용입니다(부모 메뉴는 암호로 열림).' : ''} "닫기"를 누르면 시작 화면으로 갑니다.`;
    $('bkApply').classList.add('hidden');
    $('ver').textContent = VERSION + (S.lib.voiceCredit ? ' · 목소리: ' + S.lib.voiceCredit : '');
  } catch (e) { console.error(e); out.innerHTML = `<span class="warn">불러오기 실패: ${e.message || e}</span>`; }
  finally { $('bkApply').disabled = false; }
}
function openBackupLayer(fromSetup) {
  $('backupLayer').classList.remove('hidden'); $('bkReport').innerHTML = ''; $('bkApply').classList.add('hidden'); bkPending = null;
  $('bkExport').classList.toggle('hidden', !S.lib); $('bkExportNote').classList.toggle('hidden', !S.lib);
  $('backupLayer').dataset.from = fromSetup ? 'setup' : 'parent';
  $('bkPass').value = ''; $('bkViewOnly').checked = false; $('bkViewOnly').parentElement.classList.toggle('hidden', !S.lib);
}
/* ---- 사진첩 정리: 잘못 들어간 사진첩 지우기 ---- */
function openManageLayer() {
  $('manageLayer').classList.remove('hidden');
  const list = $('mgList'); list.innerHTML = ''; $('mgReport').textContent = '';
  const items = [];
  S.lib.chapters.forEach(c => items.push({ label: (c.title || '장 ' + c.order), kind: '장', album: c, del: () => { S.lib.chapters = S.lib.chapters.filter(x => x !== c); } }));
  S.lib.places.forEach(p => p.albums.forEach(a => items.push({ label: (a.year ? a.year + ' ' : '') + p.name, kind: '여행', album: a,
    del: () => { p.albums = p.albums.filter(x => x !== a); if (!p.albums.length) S.lib.places = S.lib.places.filter(x => x !== p); } })));
  items.forEach(it => {
    const row = el('div', 'vcRow', list);
    el('span', 'vcId', row).textContent = it.kind;
    el('span', 'vcText', row).textContent = `${it.label} — 사진 ${it.album.photos.filter(k => !isVideo(k)).length}장${it.album.photos.some(isVideo) ? ` · 영상 ${it.album.photos.filter(isVideo).length}개` : ''}`;
    const b = el('button', 'vcBtn', row); b.textContent = '✕ 지우기';
    b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '정말 지울까요?'; b.classList.add('rec'); return; }
      for (const k of it.album.photos) { await DB.del('blobs', k); if (S.lib.posters && S.lib.posters[k]) { await DB.del('blobs', S.lib.posters[k]); delete S.lib.posters[k]; } if (isVideo(k)) S.lib.videos = Math.max(0, (S.lib.videos || 1) - 1); }
      S.lib.photos = Math.max(0, S.lib.photos - it.album.photos.length);
      it.del(); await saveLib('사진첩 지움: ' + it.label);
      openManageLayer(); $('mgReport').textContent = `✔ 「${it.label}」을(를) 지웠습니다.`;
    };
  });
}
/* ---- 반짝이 목소리 녹음 (부모 메뉴) — 녹음은 이 태블릿 안에만 저장 ---- */
function voiceRows() {
  const rows = [];
  const skip = new Set(['go1', 'go2', 'place', 'newp', 'memo', 't01', 't02', 'cN']);
  for (const id of Object.keys(L)) if (!skip.has(id)) rows.push({ id, text: fillText(L[id]) });
  S.lib.chapters.forEach((c, i) => { if (c.memo) rows.push({ id: `c${i + 1}_memo`, text: c.memo }); });
  for (const p of S.lib.places) {
    rows.push({ id: 'go1_' + p.name, text: fillText(L.go1, { place: p.name }) }, { id: 'go2_' + p.name, text: fillText(L.go2, { place: p.name }) },
              { id: 'place_' + p.name, text: fillText(L.place, { place: p.name }) }, { id: 'new_' + p.name, text: fillText(L.newp, { place: p.name }) });
    p.albums.forEach(a => { if (a.memo) rows.push({ id: `memo_${p.name}_${a.year}`, text: a.memo }); });
  }
  return rows;
}
let recState = null;
function openVoiceLayer() {
  $('voiceLayer').classList.remove('hidden');
  const rate = (S.settings && S.settings.voiceRate) || 1.22; $('vcRate').value = rate; $('vcRateTxt').textContent = rate.toFixed(2) + '배';
  const list = $('vcList'); list.innerHTML = '';
  const rows = voiceRows(); let done = 0;
  rows.forEach(r => {
    const has = !!S.lib.voices[r.id]; if (has) done++;
    const row = el('div', 'vcRow' + (has ? ' has' : ''), list);
    el('span', 'vcId', row).textContent = r.id; el('span', 'vcText', row).textContent = r.text;
    const rec = el('button', 'vcBtn rec', row); rec.textContent = has ? '● 다시' : '● 녹음';
    const play = el('button', 'vcBtn', row); play.textContent = '▶'; play.disabled = !has;
    const del = el('button', 'vcBtn', row); del.textContent = '✕'; del.disabled = !(has && S.lib.voices[r.id].startsWith('rec:'));
    rec.onclick = () => toggleRec(r, rec, row);
    play.onclick = async () => { Sound.unlock(); const old = S.sound; S.sound = true; await Sound.playVoice(r.id); S.sound = old; };
    del.onclick = async () => { delete S.lib.voices[r.id]; await saveLib('녹음 지움'); openVoiceLayer(); };
  });
  $('vcCount').textContent = `녹음된 대사 ${done} / ${rows.length}`;
}
async function toggleRec(r, btn, row) {
  if (recState) {   // 녹음 멈추기
    const st = recState; recState = null; st.mr.stop(); return;
  }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { $('vcCount').innerHTML = '<span class="warn">마이크를 쓸 수 없습니다. 크롬에서 마이크 사용을 허용해 주세요.</span>'; return; }
  const mr = new MediaRecorder(stream), chunks = [];
  mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  mr.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), key = 'rec:' + r.id;
    await DB.put('blobs', key, blob); const u = S.urlCache.get(key); if (u) { URL.revokeObjectURL(u); S.urlCache.delete(key); }
    S.lib.voices[r.id] = key; await saveLib('녹음');
    openVoiceLayer();
    Sound.unlock(); const old = S.sound; S.sound = true; await Sound.playVoice(r.id); S.sound = old;   // 바로 들려주기
  };
  recState = { mr }; mr.start(); btn.textContent = '■ 멈춤'; row.classList.add('recording');
}
/* ---- 영상 넣기: 태블릿에 있는 영상을 골라 사진첩에 더함 (압축 파일 필요 없음) ---- */
function albumTargets() {
  const out = [];
  S.lib.chapters.forEach((c, i) => out.push({ label: c.title || `${i + 1}번째 이야기`, album: c }));
  S.lib.places.forEach(p => p.albums.forEach(a => out.push({ label: (a.year ? a.year + ' ' : '') + p.name, album: a })));
  return out;
}
function openVideoLayer() {
  const L2 = $('videoLayer'); L2.classList.remove('hidden');
  const list = $('vdAlbums'); list.innerHTML = ''; $('vdReport').innerHTML = '';
  if (!S.lib) { $('vdReport').innerHTML = '<span class="warn">먼저 사진을 불러와 주세요.</span>'; return; }
  albumTargets().forEach(t => {
    const b = el('button', 'chip tappable', list); b.textContent = t.label + (t.album.photos.some(isVideo) ? ` 🎬${t.album.photos.filter(isVideo).length}` : '');
    b.onclick = () => { const inp = $('inVideo'); inp.value = ''; inp.onchange = () => addVideos(t, [...inp.files]); inp.click(); };
  });
}
async function addVideos(t, files) {
  if (!files.length) return;
  const rep = $('vdReport'); let ok = 0;
  try { navigator.storage && navigator.storage.persist && await navigator.storage.persist(); } catch (e) {}
  for (let i = 0; i < files.length; i++) {
    const f = files[i]; rep.textContent = `영상 저장 중… ${i + 1} / ${files.length} (${(f.size / 1048576).toFixed(0)}MB)`;
    try {
      const key = 'vd:' + (S.lib.nextId = (S.lib.nextId || 5000) + 1);
      await storeVideo(S.lib, f, key);
      t.album.photos.push(key); t.album.isNew = true; ok++;
    } catch (e) { console.error(e); rep.innerHTML = `<span class="warn">${f.name}: 저장 실패 (${e.message || e}) — 태블릿 저장 공간을 확인해 주세요.</span>`; }
  }
  if (ok) { S.lib.announceNew = true; S.lib.lastAdd = { photos: ok, dup: 0, albums: [t.label] }; await saveLib('영상 넣기'); }
  let est = '';
  try { const e = navigator.storage && navigator.storage.estimate && await navigator.storage.estimate(); if (e) est = ` · 앱이 쓰는 공간 ${(e.usage / 1073741824).toFixed(1)}GB`; } catch (e) {}
  rep.innerHTML = `✔ 「${t.label}」에 영상 ${ok}개를 넣었습니다.${est}`;
  openVideoLayerRefresh();
}
function openVideoLayerRefresh() { const r = $('vdReport').innerHTML; openVideoLayer(); $('vdReport').innerHTML = r; }
function showStart() {
  $('startTitle').innerHTML = fillText('{이름}이에게<br>찾아온 크리스마스 요정');
  $('startLayer').classList.remove('hidden');
}
async function libDropText() {
  try {
    const log = (await DB.get('kv', 'libLog')) || [];
    const d = log.filter(x => x.before && (x.places < x.before.places || x.chapters < x.before.chapters)).slice(-2);
    return d.map(x => `${new Date(x.t).toLocaleString('ko-KR')} ${x.why}(${x.v}) 여행지 ${x.before.places}→${x.places}, 장 ${x.before.chapters}→${x.chapters}`).join(' / ');
  } catch (e) { return ''; }
}
function libSummary() {
  if (!S.lib) return '불러온 사진이 없습니다.';
  const d = new Date(S.lib.importedAt);
  return `사진·영상 ${S.lib.photos}개(영상 ${S.lib.videos || 0}) · 장 ${S.lib.chapters.length}개 · 여행지 ${S.lib.places.length}곳 · 목소리 ${Object.keys(S.lib.voices).length}개<br>마지막으로 불러온 날: ${d.toLocaleDateString('ko-KR')}` +
    `<br>여행지: ${S.lib.places.map(p => p.name + (p.region === '해외' ? '(해외)' : '')).join(', ') || '없음'}` +
    (S.libDrop ? `<br><span class="warn">여행지·장이 줄어든 저장 기록: ${S.libDrop}</span>` : '') +
    (S.lib.skipped && S.lib.skipped.length ? `<br><span class="warn">마지막 불러오기에서 읽지 못한 파일 ${S.lib.skipped.length}개: ${S.lib.skipped.slice(0, 4).join(', ')}${S.lib.skipped.length > 4 ? ' …' : ''}</span>` : '');
}
function bindUi() {
  addEventListener('pointerdown', onScreenTap);
  $('autoBtn').onclick = () => { S.auto = !S.auto; $('autoBtn').textContent = S.auto ? '▶ 자동' : '✋ 직접'; $('autoBtn').classList.toggle('off', !S.auto); try { localStorage.setItem('auto', S.auto ? '1' : '0'); } catch (e) {} if (S.auto && tapResolver) { const r = tapResolver; tapResolver = null; r(); } };
  $('soundBtn').onclick = () => { S.sound = !S.sound; $('soundBtn').textContent = S.sound ? '🔊' : '🔇'; $('soundBtn').classList.toggle('off', !S.sound); Sound.setMute(!S.sound); };
  $('fsBtn').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} };
  $('startBtn').onclick = async () => {
    Sound.unlock(); Sound.startBgm();
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); } catch (e) {}
    try { await screen.orientation.lock('landscape'); } catch (e) {}   // 가로 화면 고정(지원하는 기기만)
    document.body.classList.add('playing');
    $('startLayer').classList.add('hidden'); run('start');
  };
  $('saveBtn').onclick = saveSetup;
  $('cancelSetup').onclick = () => { $('setupLayer').classList.add('hidden'); if (S.settings && S.lib) showStart(); };
  // 부모 메뉴: 톱니를 2초 길게 누르기 또는 빠르게 5번 누르기 (태블릿 길게 누르기 오작동 대비)
  let hold = null, taps = [], down = 0; const g = $('gearBtn');
  const showParent = async () => { S.libDrop = await libDropText(); $('libSummary').innerHTML = libSummary(); $('pmVer').textContent = '버전 ' + VERSION; $('lockNote').classList.toggle('hidden', !(S.settings && S.settings.lock)); $('parentLayer').classList.remove('hidden'); };
  const openParent = () => { clearTimeout(hold); g.classList.remove('holding'); taps = [];
    if (S.settings && S.settings.lock) { $('lkPass').value = ''; $('lkMsg').textContent = ''; $('lockLayer').classList.remove('hidden'); setTimeout(() => $('lkPass').focus(), 50); return; }
    showParent(); };
  $('lkOk').onclick = async () => {
    const h = await passHash($('lkPass').value.trim(), S.settings.lock.salt);
    if (h.hash !== S.settings.lock.hash) { $('lkMsg').textContent = '암호가 맞지 않습니다'; return; }
    $('lockLayer').classList.add('hidden'); showParent(); };
  $('lkPass').addEventListener('keydown', e => { if (e.key === 'Enter') $('lkOk').click(); });
  $('lkCancel').onclick = () => $('lockLayer').classList.add('hidden');
  $('lockOff').onclick = async () => { delete S.settings.lock; await DB.put('kv', 'settings', S.settings); $('lockNote').classList.add('hidden'); };
  g.addEventListener('contextmenu', e => e.preventDefault());
  g.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); down = Date.now(); g.classList.add('holding'); clearTimeout(hold); hold = setTimeout(openParent, 1800);
    const now = Date.now(); taps = taps.filter(t => now - t < 2500); taps.push(now); if (taps.length >= 5) openParent(); });
  g.addEventListener('pointerup', () => { clearTimeout(hold); g.classList.remove('holding'); });
  $('pmClose').onclick = () => $('parentLayer').classList.add('hidden');
  $('vdClose').onclick = () => { $('videoLayer').classList.add('hidden'); $('libSummary').innerHTML = libSummary(); $('parentLayer').classList.remove('hidden'); };
  const openFrom = mode => { $('parentLayer').classList.add('hidden'); $('startLayer').classList.add('hidden'); $('importReport').innerHTML = ''; $('progress').classList.add('hidden'); openSetup(true, mode); };
  $('pmAdd').onclick = () => openFrom('add');
  $('pmVideo').onclick = () => { $('parentLayer').classList.add('hidden'); openVideoLayer(); };
  $('pmManage').onclick = () => { if (!S.lib) return; $('parentLayer').classList.add('hidden'); openManageLayer(); };
  $('mgClose').onclick = () => { $('manageLayer').classList.add('hidden'); $('libSummary').innerHTML = libSummary(); $('parentLayer').classList.remove('hidden'); };
  $('pmBackup').onclick = () => { $('parentLayer').classList.add('hidden'); openBackupLayer(false); };
  $('setupRestore').onclick = () => { $('setupLayer').classList.add('hidden'); openBackupLayer(true); };
  $('bkExport').onclick = exportBackup;
  $('bkPick').onclick = () => { const i = $('inBackup'); i.value = ''; i.onchange = () => i.files[0] && pickBackup(i.files[0]); i.click(); };
  $('bkApply').onclick = applyBackup;
  $('bkClose').onclick = () => {
    $('backupLayer').classList.add('hidden');
    if (S.settings && S.lib) { (async () => { try { await pickHomeBg(); setBg('home'); } catch (e) {} showStart(); })(); }
    else openSetup(false);
  };
  $('pmVoice').onclick = () => { if (!S.lib) return; $('parentLayer').classList.add('hidden'); openVoiceLayer(); };
  $('vcClose').onclick = () => { if (recState) { recState.mr.stop(); recState = null; } $('voiceLayer').classList.add('hidden'); $('libSummary').innerHTML = libSummary(); $('parentLayer').classList.remove('hidden'); };
  $('vcRate').oninput = async () => { const v = +$('vcRate').value; $('vcRateTxt').textContent = v.toFixed(2) + '배'; S.settings.voiceRate = v; await DB.put('kv', 'settings', S.settings); };
  $('pmSetup').onclick = () => openFrom('full');
  $('pmPrologue').onclick = () => { $('parentLayer').classList.add('hidden'); $('startLayer').classList.add('hidden'); Sound.unlock(); Sound.startBgm(); run('prologue'); };
  $('pmRestart').onclick = () => location.reload();
  $('pmJump').onclick = () => { $('parentLayer').classList.add('hidden'); $('startLayer').classList.add('hidden'); Sound.unlock(); Sound.startBgm(); run('hub'); };
}

async function boot() {
  $('ver').textContent = VERSION;
  const credit = () => { $('ver').textContent = VERSION + (S.lib && S.lib.voiceCredit ? ' · 목소리: ' + S.lib.voiceCredit : ''); };
  FX.init(); FX.snow = 0.6; setBg('night');
  Elf.place(-0.4, 0.5); $('elfImg').src = 'assets/elf/wave.webp';
  try { const a = localStorage.getItem('auto'); if (a === '0') { S.auto = false; $('autoBtn').textContent = '✋ 직접'; $('autoBtn').classList.add('off'); } } catch (e) {}
  bindUi();
  await DB.open();
  S.settings = await DB.get('kv', 'settings');
  S.lib = await DB.get('kv', 'lib'); credit();
  // 정리: v1.6.0 이전에 계절 배경 압축 파일이 '장'으로 잘못 들어간 경우 자동으로 빼기 (배경 그림은 앱에 들어 있음)
  if (S.lib && S.lib.chapters && S.lib.chapters.some(c => /seasonal|background/i.test(c.title || c.dirKey || ''))) {
    for (const c of S.lib.chapters.filter(c => /seasonal|background/i.test(c.title || c.dirKey || ''))) {
      for (const k of c.photos) await DB.del('blobs', k);
      S.lib.photos = Math.max(0, S.lib.photos - c.photos.length);
    }
    S.lib.chapters = S.lib.chapters.filter(c => !/seasonal|background/i.test(c.title || c.dirKey || ''));
    await saveLib('옛 배경 장 정리');
  }
  // 다른 창에서 사진 목록이 바뀌면 이 창은 다음에 화면으로 돌아올 때 새로 읽음
  try { LibSync.ch = new BroadcastChannel('sparkle-lib'); LibSync.ch.onmessage = e => { if (S.lib && e.data && e.data.rev !== S.lib.rev) LibSync.stale = true; }; } catch (e) {}
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    if (LibSync.stale || await libChangedElsewhere()) location.reload();
  });
  if (!S.settings || !S.lib) openSetup(false); else { try { await pickHomeBg(); setBg('home'); FX.snow = .6; } catch (e) {} showStart(); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
window.addEventListener('DOMContentLoaded', () => boot().catch(e => { console.error(e); alertBox('앱을 여는 중 문제가 생겼습니다: ' + (e.message || e)); }));
function alertBox(msg) { const d = el('div', 'layer', $('app')); d.innerHTML = `<div class="panel"><h2>알림</h2><p class="note">${msg}</p></div>`; }
