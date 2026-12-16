/* ============================================================
   국공립 여성의광장어린이집 · 교직원 임면서류 안내서
   원장님이 값만 바꿀 수 있도록 설정은 CONFIG 하나에 모았습니다.
   ============================================================ */
(() => {
'use strict';

/* ---------------- 설정 ---------------- */
const CONFIG = {
  org: '국공립 여성의광장어린이집',
  password: '6077',                    /* 안내서를 여는 비밀번호 */
  email: '8196077@naver.com',          /* 제출받는 메일 주소 */
  bank: '국민은행',                     /* 급여통장 안내 은행 */
  classes: '예: 씨앗반, 새싹반, 나무반, 꽃잎반, 열매반',
  mascots: 'mascots.png',
  codePrefix: 'IMY1.',
  dbName: 'yeogwang-staff-docs',
  lsPrefix: 'ysd.'
};

const ROLES = ['원장', '원감', '담임교사', '보조교사', '보조·오후연장반 교사', '조리사', '기타'];

/* ---------------- 저장(이 기기) ---------------- */
const LS = {
  get(k) { try { return localStorage.getItem(CONFIG.lsPrefix + k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(CONFIG.lsPrefix + k, v); } catch (_) {} },
  del(k) { try { localStorage.removeItem(CONFIG.lsPrefix + k); } catch (_) {} },
  allKeys() {
    const out = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(CONFIG.lsPrefix) === 0) out.push(k); } } catch (_) {}
    return out;
  }
};
const bGet = id => LS.get('b.' + id) || '';
const bSet = (id, v) => { if (v === '' || v == null) LS.del('b.' + id); else LS.set('b.' + id, v); };
const fGet = (k, id) => LS.get('f.' + k + '.' + id);
const fSet = (k, id, v) => {
  const key = 'f.' + k + '.' + id;
  if (v === '' || v == null || v === false) LS.del(key); else LS.set(key, v === true ? '1' : String(v));
};
const naGet = k => LS.get('na.' + k) === '1';
const naSet = (k, on) => { if (on) LS.set('na.' + k, '1'); else LS.del('na.' + k); };
const eduGet = () => LS.get('edu') || '';
const sigGet = () => LS.get('sig') || '';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const kd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${+m[1]}. ${+m[2]}. ${+m[3]}.` : ''; };
const ymd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${+m[1]}년   ${+m[2]}월   ${+m[3]}일` : '          년        월        일'; };
const fsize = n => n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
const safeName = s => String(s || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim();
let toastT;
const toast = t => {
  const e = $('#toast'); e.textContent = t; e.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2800);
};

/* ---------------- 서류 20종 ---------------- */
/* by: form(제공 서식) · up(올리기) · edu(보수교육) · center(원 준비) */
const DOCS = [
  {
    k: 'card', n: '인사기록카드', by: 'form',
    how: '제공 서식으로 작성 · 화면에서 바로 쓰면 원 서식 항목 그대로 기록돼요.'
  },
  {
    k: 'cert', n: '자격증 사본', by: 'up', na: 1,
    how: '자격증을 사진 찍거나 스캔해 주세요.',
    f: [{ id: 'kind', l: '자격 종류', t: 'sel', o: ['보육교사 1급', '보육교사 2급', '보육교사 3급', '어린이집 원장', '조리사', '간호사', '영양사', '기타'] }, { id: 'date', l: '취득일', t: 'date' }]
  },
  {
    k: 'career', n: '경력증명서', by: 'up', na: 1,
    how: '이전 근무처에서 발급받아요. 처음 근무하시면 해당 없음으로 표시해 주세요.',
    get: {
      site: '정부24',
      url: 'https://m.gov.kr/main?a=AA020InfoCappViewApp&HighCtgCD&CappBizCD=10601000016',
      note: '버튼을 누르면 정부24 「보육교직원 경력(재직) 증명」 신청 화면으로 바로 가요. 구청 확인을 거쳐 발급되며 처리기간은 5시간이에요.'
    }
  },
  { k: 'edu', n: '보수교육 이수증', by: 'edu', how: '직무교육·승급교육 수료증이에요.' },
  {
    k: 'phys', n: '채용신체검사서', by: 'up', must: 1,
    how: '검진이 가능한 가까운 병원에서 발급받아요.',
    f: [{ id: 'org', l: '발급 병원', ph: '예: 연수내과의원' }, { id: 'date', l: '검사일', t: 'date' }]
  },
  {
    k: 'health', n: '보건증', by: 'up', must: 1,
    how: '보건소나 검진기관에서 받는 건강진단결과서예요.',
    get: {
      site: '정부24',
      url: 'https://m.gov.kr/portal/service/serviceInfo/135200000129',
      note: '보건소에서 검사받고 결과가 나온 뒤에 버튼을 눌러 정부24 건강진단결과서 발급 화면에서 받을 수 있어요. 병원에서 검사받았다면 그 병원에서 받아요.'
    },
    f: [{ id: 'date', l: '검진일', t: 'date' }]
  },
  {
    k: 'tb', n: '잠복결핵검진 확인서', by: 'up', must: 1,
    how: '보건소나 검진기관에서 받은 확인서예요. 예전에 검사한 확인서도 돼요.',
    f: [{ id: 'date', l: '잠복결핵검진일', t: 'date' }]
  },
  { k: 'crime', n: '성범죄 경력 및 아동학대 범죄전력 조회 회신서', by: 'center', how: '원에서 조회를 신청하고 회신서를 받아요.' },
  { k: 'rights', n: '아동인권보호 서약서', by: 'form', how: '제공 서식으로 작성' },
  { k: 'abuse', n: '아동학대 예방(금지) 서약서', by: 'form', how: '제공 서식으로 작성' },
  { k: 'privacy', n: '개인정보제공 및 고유식별정보 처리동의서', by: 'form', how: '제공 서식으로 작성' },
  {
    k: 'resident', n: '주민등록등본', by: 'up',
    how: '정부24나 행정복지센터에서 최근 발급본으로 받아요.',
    get: {
      site: '정부24',
      url: 'https://www.gov.kr/main?a=AA020InfoCappViewApp&CappBizCD=13100000015',
      note: '버튼을 누르면 정부24 주민등록표 등본 발급 화면으로 바로 가요. 본인인증 후 무료로 발급받고, 받은 파일을 이곳에 올려 주세요.'
    }
  },
  { k: 'bank', n: '급여통장 사본', by: 'up', how: '급여통장은 국민은행으로 만들어 주세요. 통장 첫 장을 찍어 보내 주세요.' },
  { k: 'step', n: '호봉산정 본인 확인서', by: 'form', how: '제공 서식으로 작성' },
  { k: 'resume', n: '이력서', by: 'up', how: '사진이 들어간 이력서를 PDF로 올려 주세요.' },
  { k: 'contract', n: '근로계약서', by: 'center', how: '원장님과 함께 작성해요.' },
  { k: 'intro', n: '자기소개서', by: 'up', how: '자유 형식으로 작성해 올려 주세요.' },
  {
    k: 'family', n: '가족관계증명서', by: 'up',
    how: '정부24나 행정복지센터에서 발급받아요.',
    get: {
      site: '정부24',
      url: 'https://www.gov.kr/main?CappBizCD=97400000004&a=AA020InfoCappViewApp',
      note: '버튼을 누르면 정부24 가족관계증명서 발급 화면으로 바로 가요. 발급은 대법원 전자가족관계등록시스템으로 이어지고, 인터넷 발급은 무료예요.'
    }
  },
  { k: 'special', n: '특수관계 부존재 확인서', by: 'form', how: '제공 서식으로 작성' },
  { k: 'cctv', n: '네트워크 카메라 설치(운영) 동의서', by: 'form', how: '제공 서식으로 작성' }
];
const DM = Object.fromEntries(DOCS.map(d => [d.k, d]));
const FORMS = ['card', 'rights', 'abuse', 'privacy', 'special', 'cctv', 'step'];
const CENTER = DOCS.filter(d => d.by === 'center').map(d => d.k);
const STAFF = DOCS.filter(d => d.by !== 'center');
const DATEDOCS = DOCS.filter(d => d.f && d.f.length).map(d => d.k);
const DOCNAME = k => (DM[k] ? DM[k].n : k);

/* ---------------- 서식 7종 ---------------- */
const PLEDGE_RIGHTS = {
  intro: '상기 본인은 보육시설 종사자로 근무하면서 UN아동권리협약에 명시된 아동권리와 관련하여 아래 내용을 엄격히 지킬 것을 서약합니다.',
  items: [
    '영유아에 대한 체벌, 폭행 등 신체학대 행위를 하지 않겠습니다.',
    '영유아에 대한 폭언·고함·욕설·위협 등 정서학대 행위를 하지 않겠습니다.',
    '영유아에게 부실급식 등에 의한 방임 행위가 이루어지지 않도록 하겠습니다.',
    '아동복지법에 따른 아동학대 신고의무와 절차를 준수하겠습니다.',
    '기타 아동권리와 관련하여 아동학대에 준하는 행위를 하지 않겠습니다.'
  ],
  outro: '위 내용 위반 시 관련법에 의한 어떠한 처벌도 감수할 것을 서약합니다.'
};
const PLEDGE_ABUSE = {
  intro: `본인은 ${CONFIG.org} 보육교직원으로서 영유아를 독립된 인격체로 존중하고 영유아의 이익이 최우선이 될 수 있도록 영유아의 권리(생존권·보호권·발달권·참여권)를 존중하며, 영유아의 권리증진을 위한 환경 조성을 위해 노력할 것을 서약합니다.`,
  items: [
    '영유아에 대한 체벌, 폭행 등 신체학대 행위를 하지 않겠습니다.',
    '영유아에 대한 폭언·고함·욕설·위협 등 정서학대 행위를 하지 않겠습니다.',
    '영유아에게 부실급식 등에 의한 방임 행위가 이루어지지 않도록 하겠습니다.',
    '아동복지법에 따른 아동학대 신고의무와 절차를 준수하겠습니다.',
    '기타 아동권리와 관련하여 아동학대에 준하는 행위를 하지 않겠습니다.'
  ],
  outro: "아동학대 예방을 위한 어린이집 교육과 제반 활동에 솔선수범하고, 아동복지법 제26조 및 아동학대처벌법 제10조에 따라 '아동학대 신고의무자'로서 아동학대가 의심되거나 아동학대를 알게 되었을 경우 지체 없이 신고할 것을 서약합니다.",
  outro2: '어떠한 이유로든 영유아에게 체벌하지 않을 것을 서약합니다.'
};
const FORM_TXT = {
  card: '이력서에 적은 학력·경력과 채용신체검사서의 신체사항을 옮겨 적으면 빈칸이 줄어요.',
  step: '호봉은 원에서 알려 드린 뒤에 적어 주세요. 아직 모르면 비워 두고 보내도 돼요.'
};

const FORM_FIELDS = {
  card: [
    { id: 'nameKo', l: '성명(한글)', pre: 'name' },
    { id: 'job', l: '직종', pre: 'job' },
    { id: 'birth', l: '생년월일', t: 'date', pre: 'birth' },
    { id: 'addr', l: '주소', w: 2 },
    { id: 'origin', l: '등록기준지', w: 2 },
    { h: '신체 사항' },
    { id: 'height', l: '신장(cm)', t: 'num' },
    { id: 'weight', l: '체중(kg)', t: 'num' },
    { id: 'visL', l: '시력 좌' },
    { id: 'visR', l: '시력 우' },
    { id: 'cb', l: '색맹', t: 'sel', o: ['없음', '있음'] },
    { id: 'blood', l: '혈액형', t: 'sel', o: ['A', 'B', 'O', 'AB', '모름'] },
    { h: '학력' },
    { id: 'school', t: 'rows', cols: ['기간', '학교 및 전공학과', '학위'] },
    { h: '경력' },
    { id: 'career', t: 'rows', cols: ['기간', '근무처', '직위'] },
    { h: '직무·승급 교육' },
    { id: 'train', t: 'rows', cols: ['기간', '종류', '훈련기관'] },
    { h: '포상·서훈' },
    { id: 'award', t: 'rows', cols: ['일시', '상훈내역', '훈격'] },
    { h: '기록사항 확인' },
    { id: 'agree', t: 'check', l: '이 표의 기재사항은 사실과 다름 없음을 서약합니다.', req: 1 },
    { id: 'date', l: '서약일', t: 'date', pre: 'today' }
  ],
  rights: [
    { id: 'agree', t: 'check', l: '위 내용을 읽었으며 서약합니다.', req: 1 },
    { id: 'birth', l: '생년월일', t: 'date', pre: 'birth' },
    { id: 'name', l: '성명', pre: 'name' },
    { id: 'date', l: '서약일', t: 'date', pre: 'today' }
  ],
  abuse: [
    { id: 'agree', t: 'check', l: '위 내용을 읽었으며 서약합니다.', req: 1 },
    { id: 'name', l: '성명', pre: 'name' },
    { id: 'date', l: '서약일', t: 'date', pre: 'today' }
  ],
  privacy: [
    { id: 'c1', t: 'radio', o: ['예', '아니오'], req: 1, l: '개인정보 수집·이용에 동의하십니까? (성명, 성별, 생년월일, 사진, 주소, 연락처, 근무경력, 자격정보 등 / 목적: 어린이집 운영)' },
    { id: 'c2', t: 'radio', o: ['예', '아니오'], req: 1, l: '민감정보 처리에 동의하십니까? (건강상태, 성범죄 및 아동학대관련 범죄경력 유무, 장애 유무 / 목적: 어린이집 운영)' },
    { id: 'c3', t: 'radio', o: ['예', '아니오'], req: 1, l: '고유식별정보 수집·이용에 동의하십니까? (주민등록번호, 은행계좌 및 통장사본 / 목적: 인사 및 급여 관리)' },
    { id: 'c4', t: 'radio', o: ['예', '아니오'], req: 1, l: '개인정보 제3자 제공에 동의하십니까? (보육담당 공공기관 / 목적: 모니터링 및 감사 / 항목: 성명, 생년월일, 사진, 건강검진결과, 경력사항, 근로계약서, 범죄경력 유무 등)' },
    { id: 'name', l: '본인 성명', pre: 'name' },
    { id: 'date', l: '동의일', t: 'date', pre: 'today' }
  ],
  special: [
    { id: 'agree', t: 'check', l: '위 내용을 확인합니다.', req: 1 },
    { id: 'name', l: '성명', pre: 'name' },
    { id: 'date', l: '확인일', t: 'date', pre: 'today' }
  ],
  cctv: [
    { id: 'choice', t: 'radio', o: ['동의합니다', '반대합니다'], req: 1, l: '네트워크 카메라 설치(운영) 동의 여부' },
    { id: 'name', l: '보육교직원 성명', pre: 'name' },
    { id: 'date', l: '날짜', t: 'date', pre: 'today' },
    { id: 'phone', l: '서명인 연락처', pre: 'phone' }
  ],
  step: [
    { id: 'step', l: '호봉', t: 'num' },
    { id: 'kind', t: 'radio', o: ['초임호봉산정', '호봉승급'], l: '구분' },
    { id: 'know', t: 'radio', o: ['확인', '미확인'], l: '호봉인정기준 숙지' },
    { id: 'name', l: '확인자 성명', pre: 'name' },
    { id: 'date', l: '확인일', t: 'date', pre: 'today' }
  ]
};
const FORM_TITLE = {
  card: '인사기록카드',
  rights: '아동인권보호 서약서',
  abuse: '아동학대 예방(금지) 서약서',
  privacy: '개인정보제공 및 고유식별정보 처리동의서',
  special: '특수관계 부존재 확인서',
  cctv: '네트워크 카메라 설치(운영) 동의서',
  step: '호봉산정 본인 확인서'
};
const CARD_TBL = ['school', 'career', 'train', 'award'];
const ROW_NONE_OK = { school: 0, career: 1, train: 1, award: 1 };  /* 1이면 "해당 없음" 허용 */
const CARD_REQ = ['nameKo', 'job', 'birth', 'addr', 'origin', 'height', 'weight', 'visL', 'visR', 'cb', 'blood'];
const B_REQ = ['name', 'role', 'start', 'phone', 'birth'];

/* ---------------- 업로드한 파일(IndexedDB) ---------------- */
const UP = {};
const MSG = {};
const IDB = { db: null, ok: false, reason: '' };
function idbOpen() {
  return new Promise(res => {
    try {
      const rq = indexedDB.open(CONFIG.dbName, 1);
      rq.onupgradeneeded = () => { rq.result.createObjectStore('files', { keyPath: 'id' }); };
      rq.onsuccess = () => { IDB.db = rq.result; IDB.ok = true; res(true); };
      rq.onerror = () => { IDB.reason = 'error'; res(false); };
      rq.onblocked = () => { IDB.reason = 'blocked'; res(false); };
    } catch (_) { IDB.reason = 'unavailable'; res(false); }
  });
}
const tx = (mode, fn) => new Promise((res, rej) => {
  const t = IDB.db.transaction('files', mode), r = fn(t.objectStore('files'));
  t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
});
const idbAll = () => IDB.ok ? tx('readonly', st => st.getAll()).catch(() => []) : Promise.resolve([]);
const idbPut = r => IDB.ok ? tx('readwrite', st => st.put(r)) : Promise.resolve();
const idbDel = id => IDB.ok ? tx('readwrite', st => st.delete(id)).catch(() => {}) : Promise.resolve();
const idbClear = () => IDB.ok ? tx('readwrite', st => st.clear()).catch(() => {}) : Promise.resolve();
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------------- 값 읽기 ---------------- */
const JOBOF = role => /교사|원감/.test(role || '') ? '보육교사' : (role === '기타' ? '' : (role || ''));
const autoOf = pre => {
  if (pre === 'name') return bGet('name');
  if (pre === 'job') return JOBOF(bGet('role'));
  if (pre === 'birth') return bGet('birth');
  if (pre === 'phone') return bGet('phone');
  if (pre === 'today') return today();
  return '';
};
const fVal = (k, f) => {
  const v = fGet(k, f.id);
  if (v != null && v !== '') return f.t === 'check' ? v === '1' : v;
  return autoOf(f.pre);
};
const autoShown = (k, f) => {
  const v = fGet(k, f.id);
  return (v == null || v === '') && !!autoOf(f.pre);
};
const rowsOf = (k, id) => {
  const raw = fGet(k, id);
  if (!raw) return [];
  try { const a = JSON.parse(raw); return Array.isArray(a) ? a : []; } catch (_) { return []; }
};
const rowsFilled = (k, id) => rowsOf(k, id).some(r => Array.isArray(r) && r.some(c => String(c || '').trim()));
const noneSet = (k, id) => fGet(k, id + '_none') === '1';
const tblOk = (k, id) => rowsFilled(k, id) || (ROW_NONE_OK[id] && noneSet(k, id));
const eduState = () => bGet('role') === '조리사' ? 'cook' : (Object.keys(UP).includes('edu') && UP.edu.length ? 'yes' : eduGet() === 'no' ? 'no' : eduGet() === 'yes' ? 'yes' : 'ask');

/* 진행 상태 */
const formDone = k => {
  const x = new Proxy({}, { get: (_, id) => fGet(k, id) });
  if (!bGet('name') || !sigGet()) return false;
  for (const f of FORM_FIELDS[k]) {
    if (f.req && f.t === 'check' && fGet(k, f.id) !== '1') return false;
    if (f.t === 'radio' && f.id !== 'know' && !fGet(k, f.id)) return false;
  }
  if (k === 'card') {
    if (FORM_FIELDS.card.some(f => CARD_REQ.includes(f.id) && !String(fVal('card', f) || '').trim())) return false;
    if (CARD_TBL.some(id => !tblOk('card', id))) return false;
  }
  if (k === 'step' && !fGet('step', 'step')) return false;
  return true;
};
const isDone = k => {
  if (FORMS.includes(k)) return formDone(k);
  if (k === 'center' || CENTER.includes(k)) return false;
  if (k === 'edu') return eduState() === 'cook' || eduState() === 'no' || !!(UP.edu || []).length;
  return !!((UP[k] || []).length || (DM[k] && DM[k].na && naGet(k)));
};
const isNA = k => k === 'edu' ? ['cook', 'no'].includes(eduState()) : !!(DM[k] && DM[k].na && naGet(k) && !(UP[k] || []).length);
const missing = () => {
  const out = [];
  const basics = [
    { id: 'name', l: '성명' }, { id: 'role', l: '직종' }, { id: 'start', l: '임용일' }, { id: 'phone', l: '연락처' }, { id: 'birth', l: '생년월일' }
  ].filter(f => B_REQ.includes(f.id) && !String(bGet(f.id) || '').trim());
  if (basics.length) out.push({ w: '기본 정보', h: '#info', l: basics.map(f => f.l) });
  if (!sigGet()) out.push({ w: '서명', h: '#info', l: ['기본 정보에서 서명'] });
  const C = FORM_FIELDS.card.filter(f => CARD_REQ.includes(f.id) && !String(fVal('card', f) || '').trim()).map(f => f.l.replace(/\(cm\)|\(kg\)/g, ''));
  const T = CARD_TBL.filter(id => !tblOk('card', id)).map(id => ({ school: '학력', career: '경력', train: '직무·승급 교육', award: '포상·서훈' }[id]));
  if (C.length || T.length) out.push({ w: '인사기록카드', h: '#forms', l: [...C, ...T] });
  for (const k of DATEDOCS) {
    if (!(UP[k] || []).length || isNA(k)) continue;
    if (k === 'edu' && eduState() !== 'yes') continue;
    const E = DM[k].f.filter(f => !String(fGet(k, f.id) || '').trim());
    if (E.length) out.push({ w: DOCNAME(k), h: '#docs', l: E.map(f => f.l) });
  }
  return out;
};

/* ---------------- 화면 그리기 ---------------- */
const CHECK_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BASIC = [
  { id: 'name', l: '성명' },
  { id: 'role', l: '직종', t: 'sel', o: ROLES },
  { id: 'cls', l: '담당반', ph: CONFIG.classes },
  { id: 'start', l: '임용일(근무 시작일)', t: 'date' },
  { id: 'phone', l: '연락처', ph: '010-0000-0000', im: 'tel' },
  { id: 'birth', l: '생년월일', t: 'date' }
];

function renderInfo() {
  $('#basic').innerHTML = BASIC.map(f => {
    const v = bGet(f.id);
    if (f.t === 'sel') {
      return `<label class="fl">${f.l}<select data-b="${f.id}"><option value="">선택</option>` +
        f.o.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('') + '</select></label>';
    }
    const type = f.t === 'date' ? 'date' : 'text';
    return `<label class="fl">${f.l}<input data-b="${f.id}" type="${type}" value="${esc(v)}" ` +
      `placeholder="${esc(f.ph || '')}" ${f.im ? `inputmode="${f.im}"` : ''}></label>`;
  }).join('');
  markNeeds();
}

function fieldHTML(k, f) {
  if (f.h) return `<h4>${esc(f.h)}</h4>`;
  const v = fVal(k, f), id = `g_${k}_${f.id}`, dat = `data-k="${k}" data-f="${f.id}"`;
  const auto = autoShown(k, f) && f.t !== 'rows' && f.t !== 'check';
  const cls = 'fl' + (f.w ? ' w2' : '') + (auto ? ' auto' : '');
  const hint = auto ? '<span class="hint">기본 정보에서 들어와요</span>' : '';

  if (f.t === 'rows') {
    const rows = rowsOf(k, f.id);
    const list = rows.length ? rows : [f.cols.map(() => '')];
    const off = ROW_NONE_OK[f.id] && noneSet(k, f.id);
    return `${ROW_NONE_OK[f.id] ? `<label class="ck nn"><input type="checkbox" data-k="${k}" data-f="${f.id}_none" ${off ? 'checked' : ''}>해당 없음</label>` : ''}` +
      `<div class="rw" data-rows="${k}|${f.id}" ${off ? 'hidden' : ''}><table class="rt"><thead><tr>` +
      f.cols.map(c => `<th>${esc(c)}</th>`).join('') + '<th></th></tr></thead><tbody>' +
      list.map((rw, i) => `<tr>${f.cols.map((c, j) => `<td><input aria-label="${esc(c)}" data-k="${k}" data-f="${f.id}" data-r="${i}" data-c="${j}" value="${esc(rw[j] || '')}" placeholder="${esc(c)}"></td>`).join('')}` +
        `<td><button class="b sm" type="button" data-del="${k}|${f.id}|${i}" aria-label="이 줄 지우기">×</button></td></tr>`).join('') +
      `</tbody></table><button class="b sm" type="button" data-add="${k}|${f.id}">줄 추가</button></div>`;
  }
  if (f.t === 'check') return `<label class="ck"><input type="checkbox" id="${id}" ${dat} ${v === true ? 'checked' : ''}>${esc(f.l)}</label>`;
  if (f.t === 'radio') {
    return `<fieldset><legend>${esc(f.l)}</legend><div class="opts">` +
      f.o.map(o => `<label><input type="radio" name="${id}" ${dat} value="${esc(o)}" ${v === o ? 'checked' : ''}>${esc(o)}</label>`).join('') +
      '</div></fieldset>';
  }
  if (f.t === 'sel') {
    return `<label class="${cls}">${esc(f.l)}${hint}<select id="${id}" ${dat}><option value="">선택</option>` +
      f.o.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('') + '</select></label>';
  }
  const type = f.t === 'date' ? 'date' : f.t === 'num' ? 'number' : 'text';
  return `<label class="${cls}">${esc(f.l)}${hint}<input id="${id}" ${dat} type="${type}" ` +
    `${f.t === 'num' ? 'inputmode="decimal"' : ''} value="${esc(v)}" placeholder="${esc(f.ph || '')}"></label>`;
}

function pledgeHTML(k) {
  if (k === 'rights') {
    return `<div class="pledge"><p>${esc(PLEDGE_RIGHTS.intro)}</p><ol>` +
      PLEDGE_RIGHTS.items.map(i => `<li>${esc(i)}</li>`).join('') +
      `</ol><p>${esc(PLEDGE_RIGHTS.outro)}</p></div>`;
  }
  if (k === 'abuse') {
    return `<div class="pledge"><p>${esc(PLEDGE_ABUSE.intro)}</p><ol>` +
      PLEDGE_ABUSE.items.map(i => `<li>${esc(i)}</li>`).join('') +
      `</ol><p>${esc(PLEDGE_ABUSE.outro)}</p><p>${esc(PLEDGE_ABUSE.outro2)}</p></div>`;
  }
  if (k === 'privacy') {
    return `<div class="pledge">
      <p>개인정보보호법 제15조 및 제24조에 따라 개인정보를 수집·이용하고, 고유식별정보를 처리할 경우 정보주체의 동의를 받아야 합니다. 동의하지 않을 수 있으며, 동의하지 않으면 채용 시 자료 미확인으로 불이익이 있을 수 있습니다.</p>
      <p><b>보유·이용 기간</b> 제출일부터 채용전형 종료 시까지. 채용된 경우 퇴직 시까지 근로 관계 유지에 필요한 범위에서 보유·이용하며, 관계법령에서 보존을 정한 경우 그 기간까지 보유·이용합니다.</p>
      <p><b>개인정보 보호 책임자</b> ${esc(CONFIG.org)} 원장</p></div>`;
  }
  if (k === 'special') {
    return `<div class="pledge">
      <p>본인은 대표자 또는 원장과 특수관계자의 범위에 해당되지 아니하며, 이후 해당됨이 발견될 때에는 퇴사 또는 위탁계약해지 등 행정적 조치에도 아무런 이의가 없음을 확인합니다.</p>
      <p><b>특수관계자의 범위</b></p><ol>
      <li>대표자 또는 원장의 배우자·직계존비속</li>
      <li>대표자 또는 원장의 친·인척(6촌 이내의 혈족 및 4촌 이내의 인척)</li></ol></div>`;
  }
  if (k === 'cctv') {
    return `<div class="pledge">
      <p>○ 네트워크 카메라 설치(운영)에 대해 충분한 설명을 듣고 서명합니다.</p>
      <p>○ 귀하의 서명은 귀하가 어린이집의 네트워크 카메라 설치(운영)에 관한 내용을 이해했음을 의미합니다.</p>
      <p>○ 어린이집의 네트워크 카메라 설치(운영)에 관한 귀하의 동의 여부를 해당 항목에 표시하시고, 확인란에 서명을 부탁드립니다.</p>
      <p>○ 어린이집 명: ${esc(CONFIG.org)}</p>
      <p>○ 동의 기간: 동의일부터 퇴직 시까지</p></div>`;
  }
  if (k === 'step') {
    return `<div class="pledge">
      <p>본인은 당 어린이집에 ( &nbsp;&nbsp; )호봉으로 (초임호봉산정, 호봉승급) 됨을 확인합니다.</p>
      <p>※ 보건복지부 보육사업안내 &lt;보육교직원 호봉인정기준&gt;을 숙지함.</p></div>`;
  }
  return '';
}

function formStateTag(k) {
  const ok = formDone(k);
  return `<span class="tag ${ok ? 'ok' : 'c'}" data-st="${k}">${ok ? '작성 완료' : '작성 전'}</span>`;
}

function renderForms() {
  /* 펼쳐 둔 서식은 그대로 펼쳐 둔다 */
  const open = new Set($$('details.form[open]').map(d => d.dataset.form));
  $('#formList').innerHTML = FORMS.map((k, i) => {
    const sig = sigGet();
    return `<details class="form" data-form="${k}">
      <summary><span class="nm">${i + 1}. ${esc(FORM_TITLE[k])}</span>${formStateTag(k)}</summary>
      <div class="in">
        ${FORM_TXT[k] ? `<p class="note" style="margin:0 0 12px">${esc(FORM_TXT[k])}</p>` : ''}
        ${pledgeHTML(k)}
        <div class="fg">${FORM_FIELDS[k].map(f => fieldHTML(k, f)).join('')}</div>
        <div class="sigpreview" id="sp_${k}">${sig
          ? `서명 <img src="${sig}" alt="내 서명"> <span>기본 정보의 서명이 들어가요</span>`
          : '<span class="none">기본 정보에서 서명하면 여기에 들어가요</span>'}</div>
      </div></details>`;
  }).join('');
  $$('#formList details.form').forEach(d => { if (open.has(d.dataset.form)) d.open = true; });
  markNeeds();
}

function eduExtra() {
  const es = eduState();
  if (es === 'cook') return { tag: '<span class="tag ok">해당 없음</span>', extra: '<p class="q" style="font-weight:400">조리사 선생님은 보수교육 이수증을 내지 않아도 돼요.</p>', btns: '' };
  if (es === 'no') return {
    tag: '<span class="tag ok">해당 없음</span>',
    extra: '<p class="q" style="font-weight:400">보수교육을 받은 적이 없다고 표시했어요.</p>',
    btns: '<button class="b sm" type="button" data-edu="yes">받은 적 있어요로 바꾸기</button>'
  };
  if (es === 'yes') return { tag: '', extra: '', btns: '' };
  return {
    tag: '',
    extra: '<p class="q">보수교육(직무교육, 승급교육 등)을 받은 적이 있나요?</p><p class="muted" style="margin:2px 0 0">보육 경력이 2년이 안 됐다면 아직 없을 수 있어요.</p>',
    btns: '<button class="b sm p" type="button" data-edu="yes">받은 적 있어요</button><button class="b sm" type="button" data-edu="no">아직 없어요</button>'
  };
}

function fileRow(k, r, i) {
  const lbl = r.type === 'application/pdf' ? (r.orig || 'PDF 파일') : '서류 사진 ' + (i + 1);
  return `<li><span>${esc(lbl)} <span class="muted">${fsize(r.size)} · ${esc(kd(r.at))}</span></span>` +
    `<span class="acts" style="margin:0"><button class="b sm" type="button" data-view="${k}|${r.id}">보기</button>` +
    `<button class="b sm" type="button" data-rm="${k}|${r.id}">빼기</button></span></li>`;
}

function renderDocs() {
  $('#docList').innerHTML = STAFF.map((d, i) => {
    const k = d.k, L = UP[k] || [], done = isDone(k), m = MSG[k];
    let tag = '', btns = '', extra = '', fields = '';

    if (d.by === 'form') {
      tag = formDone(k) ? '<span class="tag ok">작성 완료</span>' : '<span class="tag c">작성 전</span>';
      btns = `<button class="b sm" type="button" data-goform="${k}">서식 작성하기</button>`;
    } else if (d.by === 'edu') {
      const ex = eduExtra();
      tag = ex.tag; extra = ex.extra; btns = ex.btns;
      if (eduState() === 'yes') {
        tag = L.length ? `<span class="tag ok">올림 ${L.length}개</span>` : '<span class="tag c">올리기 전</span>';
        btns = `<button class="b sm p" type="button" data-up="${k}">${L.length ? '더 올리기' : 'PDF·사진 올리기'}</button>` +
          (L.length ? '' : '<button class="b sm" type="button" data-edu="no">아직 없어요</button>');
      }
    } else {
      tag = L.length ? `<span class="tag ok">올림 ${L.length}개</span>`
        : naGet(k) ? '<span class="tag ok">해당 없음</span>'
          : d.must ? '<span class="tag must">필수</span>' : '';
      btns = `<button class="b sm p" type="button" data-up="${k}">${L.length ? '더 올리기' : 'PDF·사진 올리기'}</button>`;
      if (!L.length && !naGet(k) && d.get) btns += `<a class="b sm get" href="${d.get.url}" target="_blank" rel="noopener" data-get="${k}">${d.get.site}에서 발급받기</a>`;
      if (!L.length) {
        if (d.na) btns += `<button class="b sm" type="button" data-na="${k}" aria-pressed="${naGet(k)}">해당 없음</button>`;
      }
      if (!L.length && !naGet(k) && d.get) extra += `<p class="gnote">${esc(d.get.note)}</p>`;
      if (L.length) extra += `<ul class="ups">${L.map((r, j) => fileRow(k, r, j)).join('')}</ul>`;
      if (d.f && !naGet(k)) fields = `<div class="fg dg">${d.f.map(f => fieldHTML(k, f)).join('')}</div>`;
    }

    let tp = d.how || '';
    if (d.k === 'bank') tp = `급여통장은 ${CONFIG.bank}으로 만들어 주세요. 통장 첫 장을 찍어 보내 주세요.`;
    if (d.by === 'edu' && eduState() !== 'ask') tp = '';
    return `<div class="doc${done ? ' done' : ''}${d.by === 'center' ? ' center' : ''}" data-doc="${k}">
      <span class="stamp" aria-hidden="true">${CHECK_SVG}</span>
      <div>
        <div class="nm"><span class="no">${i + 1}.</span> ${esc(d.n)}${tag}<span class="sr">${done ? ' 준비됨' : ''}</span></div>
        ${tp ? `<div class="tp">${esc(tp)}</div>` : ''}
        ${extra}
        ${btns ? `<div class="acts">${btns}</div>` : ''}
        <p class="msg${m && m.bad ? ' bad' : ''}" data-msg="${k}" aria-live="polite">${m ? esc(m.t) : ''}</p>
        ${fields}
      </div></div>`;
  }).join('');
  listSub(); storeNote(); markNeeds();
}

function listSub() {
  const ready = STAFF.filter(d => isDone(d.k)).length;
  $('#listSub').textContent = `선생님이 낼 서류는 ${STAFF.length}가지예요. 지금 ${ready}가지가 준비됐어요.`;
}
function storeNote() {
  $('#storeNote').innerHTML = IDB.ok
    ? '올린 파일은 이 휴대폰에 저장돼서, 다른 날 다시 열어 이어서 올려도 돼요.'
    : '이 브라우저에서는 올린 서류를 기억하지 못할 수 있어요. 다 올린 뒤 바로 보내 주세요.';
}

/* 필수 칸 표시 */
const docFieldsOn = k => DATEDOCS.includes(k) && (UP[k] || []).length > 0 && !isNA(k) && (k !== 'edu' || eduState() === 'yes');
function isReq(k, f) {
  if (k === 'b') return B_REQ.includes(f);
  if (k === 'card') return CARD_REQ.includes(f);
  if (docFieldsOn(k)) return DM[k].f.some(x => x.id === f && !x.h);
  return false;
}
function markNeeds() {
  $$('[data-b],[data-k][data-f]').forEach(e => {
    if (e.dataset.r != null || e.type === 'checkbox' || e.type === 'radio') return;
    const k = e.dataset.b ? 'b' : e.dataset.k, f = e.dataset.b || e.dataset.f;
    const on = isReq(k, f) && !String(e.value || '').trim();
    e.classList.toggle('need', on);
    const l = e.closest('.fl'); if (l) l.classList.toggle('needL', on);
  });
}

/* 서명 */
const sigCanvas = $('#sig'), sctx = sigCanvas.getContext('2d');
let drawing = false, dirty = false;
function sigInit() {
  sctx.fillStyle = '#fff'; sctx.fillRect(0, 0, sigCanvas.width, sigCanvas.height);
  sctx.strokeStyle = '#E2DAC8'; sctx.lineWidth = 2;
  sctx.beginPath(); sctx.moveTo(50, sigCanvas.height - 62); sctx.lineTo(sigCanvas.width - 50, sigCanvas.height - 62); sctx.stroke();
  const s = sigGet();
  if (s) {
    const im = new Image();
    im.onload = () => sctx.drawImage(im, 0, 0, sigCanvas.width, sigCanvas.height);
    im.src = s;
  }
  $('#sigPh').hidden = !!s;
  $('#sigState').textContent = s ? '서명이 저장돼 있어요.' : '아직 서명 전이에요.';
}
const pt = e => { const r = sigCanvas.getBoundingClientRect(); return [(e.clientX - r.left) * sigCanvas.width / r.width, (e.clientY - r.top) * sigCanvas.height / r.height]; };
sigCanvas.addEventListener('pointerdown', e => {
  drawing = true; dirty = true; try { sigCanvas.setPointerCapture(e.pointerId); } catch (_) {}
  const [x, y] = pt(e);
  sctx.strokeStyle = '#22302A'; sctx.lineWidth = 4.4; sctx.lineCap = 'round'; sctx.lineJoin = 'round';
  sctx.beginPath(); sctx.moveTo(x, y); e.preventDefault();
});
sigCanvas.addEventListener('pointermove', e => {
  if (!drawing) return;
  const [x, y] = pt(e); sctx.lineTo(x, y); sctx.stroke(); e.preventDefault();
});
const endSig = () => {
  if (!drawing) return;
  drawing = false;
  if (dirty) {
    LS.set('sig', sigCanvas.toDataURL('image/png'));
    $('#sigPh').hidden = true;
    $('#sigState').textContent = '서명이 저장됐어요.';
    refreshSigPreviews(); refreshStates();
  }
};
sigCanvas.addEventListener('pointerup', endSig);
sigCanvas.addEventListener('pointercancel', endSig);
sigCanvas.addEventListener('pointerleave', endSig);
$('#sigClear').onclick = () => {
  LS.del('sig'); dirty = false; sigInit(); refreshSigPreviews(); refreshStates();
};
function refreshSigPreviews() {
  const s = sigGet();
  FORMS.forEach(k => {
    const el = document.getElementById('sp_' + k);
    if (!el) return;
    el.innerHTML = s ? `서명 <img src="${s}" alt="내 서명"> <span>기본 정보의 서명이 들어가요</span>`
      : '<span class="none">기본 정보에서 서명하면 여기에 들어가요</span>';
  });
}

/* 상태 갱신 */
function refreshFormTags() {
  FORMS.forEach(k => {
    const t = document.querySelector(`[data-st="${k}"]`);
    if (t) { const ok = formDone(k); t.textContent = ok ? '작성 완료' : '작성 전'; t.className = 'tag ' + (ok ? 'ok' : 'c'); }
  });
}
function syncDocTags() {
  STAFF.forEach(d => {
    const k = d.k, nm = document.querySelector(`[data-doc="${k}"] .nm`);
    if (!nm) return;
    let html = null;
    if (d.by === 'form') html = `<span class="tag ${formDone(k) ? 'ok' : 'c'}">${formDone(k) ? '작성 완료' : '작성 전'}</span>`;
    else if (d.by === 'up') {
      const L = UP[k] || [];
      html = L.length ? `<span class="tag ok">올림 ${L.length}개</span>`
        : naGet(k) ? '<span class="tag ok">해당 없음</span>'
          : d.must ? '<span class="tag must">필수</span>' : '';
    }
    if (html === null) return;
    const old = nm.querySelector('.tag');
    if (old) { if (html) old.outerHTML = html; else old.remove(); }
    else if (html) nm.insertAdjacentHTML('beforeend', html);
  });
  listSub();
}
function refreshStates() {
  refreshFormTags();
  renderDocs(); renderSend();
}
let needT = 0;
const needSoon = () => { clearTimeout(needT); needT = setTimeout(() => { markNeeds(); renderSend(); }, 140); };

/* 자동으로 들어오는 칸을 기본 정보와 맞춘다 */
function syncAuto() {
  $$('[data-f]').forEach(e => {
    const k = e.dataset.k, f = k + '.' + e.dataset.f;
    const spec = FORM_FIELDS[k] ? FORM_FIELDS[k].find(x => x.id === e.dataset.f) : (DM[k] && DM[k].f ? DM[k].f.find(x => x.id === e.dataset.f) : null);
    if (!spec || !spec.pre) return;
    if (e.dataset.r != null) return;
    if (fGet(k, spec.id) != null && fGet(k, spec.id) !== '') return;
    const v = autoOf(spec.pre);
    if (e.type !== 'checkbox' && e.type !== 'radio') e.value = v;
    const wrap = e.closest('.fl'); if (wrap) { wrap.classList.toggle('auto', !!v); }
    const h = wrap && wrap.querySelector('.hint');
    if (h) h.style.display = v ? '' : 'none';
  });
  markNeeds();
}

/* ---------------- 사진·PDF 받기 ---------------- */
const loadImage = src => new Promise(res => {
  const im = new Image();
  im.onload = () => res(im); im.onerror = () => res(null); im.src = src;
});
function toJpeg(im) {
  const max = 2200, s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  const cv = document.createElement('canvas');
  cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
  const c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.drawImage(im, 0, 0, cv.width, cv.height);
  return new Promise(r => cv.toBlob(b => b.arrayBuffer().then(r), 'image/jpeg', 0.86));
}
/* 사진이 서류처럼 보이는지 화면에서 확인한다(밝은 종이 + 작은 글자 획).
   인공지능 판별이 아니라 밝기·획 분포를 보는 것이라, 걸려도 그대로 올릴 수 있다. */
function docPhotoCheck(im) {
  const W0 = im.naturalWidth || im.width, H0 = im.naturalHeight || im.height;
  if (!W0 || !H0) return { ok: false, why: 'read' };
  const s = Math.min(1, 460 / Math.max(W0, H0));
  const w = Math.max(8, Math.round(W0 * s)), h = Math.max(8, Math.round(H0 * s)), N = w * h;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.drawImage(im, 0, 0, w, h);
  const px = c.getImageData(0, 0, w, h).data;
  const Y = new Float32Array(N); let sum = 0;
  for (let i = 0, j = 0; i < N; i++, j += 4) {
    const y = 0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2];
    Y[i] = y; sum += y;
  }
  const mean = sum / N;
  /* 지역 평균(적분 영상)과 비교해 획을 찾는다 */
  const W1 = w + 1, I = new Float64Array(W1 * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) { row += Y[y * w + x]; I[(y + 1) * W1 + x + 1] = I[y * W1 + x + 1] + row; }
  }
  const R = Math.max(5, Math.round(Math.max(w, h) / 34));
  const boxMean = (x, y) => {
    const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), x1 = Math.min(w, x + R + 1), y1 = Math.min(h, y + R + 1);
    return (I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0]) / ((x1 - x0) * (y1 - y0));
  };
  const ink = new Uint8Array(N); let inkCount = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, m = boxMean(x, y);
    if (m > 95 && Y[i] < m * 0.84 && m - Y[i] > 16) { ink[i] = 1; inkCount++; }
  }
  /* 작은 덩어리(글자) 세기 */
  const seen = new Uint8Array(N), st = new Int32Array(N);
  let glyph = 0;
  for (let i = 0; i < N; i++) {
    if (!ink[i] || seen[i]) continue;
    let sp = 0, cnt = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
    st[sp++] = i; seen[i] = 1;
    while (sp) {
      const p = st[--sp], x = p % w, y = (p - x) / w;
      cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && ink[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; st[sp++] = p - 1; }
      if (x < w - 1 && ink[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; st[sp++] = p + 1; }
      if (y > 0 && ink[p - w] && !seen[p - w]) { seen[p - w] = 1; st[sp++] = p - w; }
      if (y < h - 1 && ink[p + w] && !seen[p + w]) { seen[p + w] = 1; st[sp++] = p + w; }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (cnt >= 3 && cnt <= 900 && bw <= w * 0.18 && bh <= h * 0.1) glyph++;
  }
  const inkRatio = inkCount / N;
  const ok = mean > 82 && inkRatio > 0.0012 && inkRatio < 0.62 && glyph >= 18;
  return { ok, why: ok ? '' : (mean <= 82 || inkRatio >= 0.62 ? 'paper' : 'text'), stats: { mean, inkRatio, glyph } };
}

async function prepFile(k, file) {
  const nm = String(file.name || '파일').slice(0, 80);
  const ext = (nm.split('.').pop() || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || ext === 'pdf';
  const isImg = /^image\//.test(file.type) || /^(jpe?g|png|webp|heic|heif|gif|bmp)$/.test(ext);
  if (file.size > 30 * 1048576) return { err: `${nm}: 30MB보다 커서 넣지 못했어요.` };
  if (isPdf) {
    const buf = await file.arrayBuffer();
    let head = '';
    try { head = new TextDecoder().decode(new Uint8Array(buf.slice(0, 1024))); } catch (_) {}
    if (head.indexOf('%PDF') < 0) return { err: `${nm}: PDF 파일이 아닌 것 같아요.` };
    return { rec: { id: newId(), k, orig: nm, type: 'application/pdf', size: buf.byteLength, at: today(), data: buf, checked: true } };
  }
  if (isImg) {
    const url = URL.createObjectURL(file);
    const im = await loadImage(url);
    URL.revokeObjectURL(url);
    if (!im) return { err: `${nm}: 사진을 열지 못했어요. 다른 사진으로 해 주세요.` };
    const chk = docPhotoCheck(im);
    const buf = await toJpeg(im);
    return {
      rec: { id: newId(), k, orig: nm, type: 'image/jpeg', size: buf.byteLength, at: today(), data: buf, checked: chk.ok },
      warn: chk.ok ? '' : (chk.why === 'paper'
        ? `${nm}: 서류 사진인지 확인하지 못했어요. 서류가 화면에 가득 차게, 밝은 곳에서 찍은 사진인지 확인해 주세요.`
        : `${nm}: 글자가 흐려 서류로 확인하지 못했어요. 흔들리지 않게 가까이에서 다시 찍으면 더 좋아요.`)
    };
  }
  return { err: `${nm}: PDF나 사진만 올릴 수 있어요. 한글·워드 파일은 PDF로 저장해서 올려 주세요.` };
}

const pickFiles = (k, multi) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/pdf,.pdf,image/*';
  input.multiple = multi !== false;
  input.onchange = () => { const fs = Array.from(input.files || []); if (fs.length) takeFiles(k, fs); };
  input.click();
};

async function takeFiles(k, files) {
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist().catch(() => {}); } catch (_) {} }
  let ok = 0; const bad = [], warns = [];
  for (let i = 0; i < files.length; i++) {
    const nth = files.length > 1 ? ` (${i + 1}/${files.length})` : '';
    MSG[k] = { t: `확인하는 중이에요${nth}` };
    const m = document.querySelector(`[data-msg="${k}"]`); if (m) m.textContent = MSG[k].t;
    let r;
    try { r = await prepFile(k, files[i]); } catch (_) { bad.push(`${files[i].name || '파일'}: 읽지 못했어요.`); continue; }
    if (r.err) { bad.push(r.err); continue; }
    if (r.warn) warns.push(r.warn);
    try { await idbPut(r.rec); } catch (_) { IDB.ok = false; storeNote(); }
    (UP[k] = UP[k] || []).push(r.rec);
    naSet(k, false);
    if (k === 'edu') LS.set('edu', 'yes');
    ok++;
  }
  MSG[k] = {
    t: [ok ? `${ok}개를 저장했어요.` : '', ...warns, ...bad].filter(Boolean).join(' '),
    bad: !ok
  };
  renderDocs(); renderSend();
  if (ok) toast(`${DOCNAME(k)}: ${ok}개를 저장했어요.`);
}

/* ---------------- 입력·버튼 처리 ---------------- */
function onBasicInput(e) {
  const t = e.target;
  if (!t.dataset.b) return;
  bSet(t.dataset.b, t.value.slice(0, 60));
  syncAuto();
  if (e.type === 'change') {
    /* 글자 칸을 벗어날 때 목록을 다시 그리면 그 사이 누른 버튼이 사라져요.
       그래서 목록은 그대로 두고 표시만 고칩니다. */
    if (t.tagName === 'SELECT') refreshStates();
    else { refreshFormTags(); syncDocTags(); renderSend(); }
  } else { needSoon(); renderCode(); }
}
$('#basic').addEventListener('input', onBasicInput);
$('#basic').addEventListener('change', onBasicInput);

function onFormInput(e) {
  const t = e.target, k = t.dataset.k, f = t.dataset.f;
  if (!k || !f) return;
  if (t.dataset.r != null) {
    const rows = rowsOf(k, f);
    const r = +t.dataset.r, c = +t.dataset.c;
    while (rows.length <= r) rows.push([]);
    rows[r] = rows[r] || []; rows[r][c] = t.value.slice(0, 200);
    fSet(k, f, JSON.stringify(rows));
    return;
  }
  if (t.type === 'checkbox') {
    fSet(k, f, t.checked);
    if (/_none$/.test(f)) {
      const w = document.querySelector(`[data-rows="${k}|${f.slice(0, -5)}"]`);
      if (w) w.hidden = t.checked;
    }
    refreshStates(); return;
  }
  if (t.type === 'radio') { fSet(k, f, t.value); refreshStates(); return; }
  fSet(k, f, t.value.slice(0, 300));
  if (t.closest('.fl')) t.closest('.fl').classList.remove('auto');
  needSoon(); renderCode();
  if (e.type === 'change') refreshStates();
}
$('#formList').addEventListener('input', onFormInput);
$('#formList').addEventListener('change', onFormInput);

function onDocInput(e) {
  const t = e.target, k = t.dataset.k, f = t.dataset.f;
  if (!k || !f || t.dataset.r != null) return;
  fSet(k, f, t.type === 'checkbox' ? t.checked : t.value.slice(0, 300));
  if (t.closest('.fl')) t.closest('.fl').classList.remove('auto');
  needSoon(); renderCode();
  if (e.type === 'change') { markNeeds(); renderSend(); }
}
$('#docList').addEventListener('input', onDocInput);
$('#docList').addEventListener('change', onDocInput);

document.querySelector('main').addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), del = e.target.closest('[data-del]');
  if (add) {
    const [k, f] = add.dataset.add.split('|');
    const rows = rowsOf(k, f);
    rows.push([]); fSet(k, f, JSON.stringify(rows));
    rerenderForm(k); return;
  }
  if (del) {
    const [k, f, i] = del.dataset.del.split('|');
    const rows = rowsOf(k, f);
    if (rows.length > 1) rows.splice(+i, 1); else rows.length = 0;
    fSet(k, f, rows.length ? JSON.stringify(rows) : '');
    rerenderForm(k);
  }
});
function rerenderForm(k) {
  const d0 = document.querySelector(`details.form[data-form="${k}"]`);
  if (d0) d0.open = true;
  renderForms();
}

$('#docList').addEventListener('click', async e => {
  const gt = e.target.closest('[data-get]');
  if (gt) { const g = DM[gt.dataset.get].get; toast(`${g.site} 발급 화면을 열었어요. 발급받은 뒤 이 화면으로 돌아와 파일을 올려 주세요.`); return; }
  const u = e.target.closest('[data-up]'), na = e.target.closest('[data-na]'),
    v = e.target.closest('[data-view]'), rm = e.target.closest('[data-rm]'),
    gf = e.target.closest('[data-goform]'), ed = e.target.closest('[data-edu]');

  if (u) { pickFiles(u.dataset.up, true); return; }
  if (na) {
    const k = na.dataset.na;
    naSet(k, !naGet(k)); MSG[k] = null; renderDocs(); renderSend(); return;
  }
  if (v) {
    const [k, id] = v.dataset.view.split('|');
    const rec = (UP[k] || []).find(x => x.id === id);
    if (!rec) return;
    const url = URL.createObjectURL(new Blob([rec.data], { type: rec.type }));
    if (rec.type === 'application/pdf') {
      /* PDF는 화면에서 미리 보지 않고 기기로 내려받아 열어요 */
      downloadFile({ name: rec.orig || '서류.pdf', blob: new Blob([rec.data], { type: rec.type }) });
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast('PDF를 내려받았어요. 받은 파일을 열어 확인해 주세요.');
    } else {
      const img = $('#imgViewSrc');
      if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      img.src = url; img.dataset.url = url;
      $('#imgView').hidden = false;
    }
    return;
  }
  if (rm) {
    const [k, id] = rm.dataset.rm.split('|');
    UP[k] = (UP[k] || []).filter(x => x.id !== id);
    await idbDel(id);
    MSG[k] = { t: '파일을 뺐어요.' };
    renderDocs(); renderSend(); return;
  }
  if (gf) {
    const d = document.querySelector(`details.form[data-form="${gf.dataset.goform}"]`);
    if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    return;
  }
  if (ed) {
    if (ed.dataset.edu === 'yes') { LS.set('edu', 'yes'); naSet('edu', false); }
    else { LS.set('edu', 'no'); }
    MSG.edu = null; renderDocs(); renderSend(); refreshStates(); return;
  }
});

/* ============================================================
   PDF 쪽 만들기 (서식 7종을 종이 서식처럼 그립니다)
   ============================================================ */
const PW = 1240, PH = 1754;            /* A4 150dpi 기준 좌표 */
const SCL = 1.7;                        /* 실제로는 조금 더 크게 그려 선명하게 */
const MG = { l: 96, r: 96, t: 92, b: 96 };
const CW = PW - MG.l - MG.r, CH = PH - MG.t - MG.b;
const C = {
  ink: '#1A211C', line: '#4C564E', soft: '#F1F3EE', head: '#E7EDE6',
  sage: '#45604E', terra: '#B4623F', mute: '#6B746B'
};
const RSTACK = 'Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const TSTACK = 'Jua,Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const F = (px, w) => `${w || 400} ${px}px ${RSTACK}`;
const FT = (px, w) => `${w || 400} ${px}px ${TSTACK}`;
const MC = document.createElement('canvas').getContext('2d');

function wrapText(ctx, text, max) {
  const out = [];
  const paras = String(text == null ? '' : text).split('\n');
  for (const para of paras) {
    if (para === '') { out.push(''); continue; }
    let line = '';
    for (const tok of para.split(/(\s+)/)) {
      if (!tok) continue;
      if (ctx.measureText(line + tok).width <= max) { line += tok; continue; }
      if (line.trim()) out.push(line.replace(/\s+$/, ''));
      line = tok.replace(/^\s+/, '');
      while (line && ctx.measureText(line).width > max) {
        let piece = '';
        for (const ch of line) { if (ctx.measureText(piece + ch).width > max) break; piece += ch; }
        if (!piece) piece = line.slice(0, 1);
        out.push(piece); line = line.slice(piece.length);
      }
    }
    out.push(line.replace(/\s+$/, ''));
  }
  return out;
}

/* ---------- 블록 ---------- */
function bTitle(text, o) {
  o = o || {};
  const fs = o.fs || 44;
  MC.font = FT(fs);
  const lines = wrapText(MC, text, CW);
  return {
    h: lines.length * fs * 1.35 + (o.after == null ? 18 : o.after), grow: 0,
    draw(c, x, y) {
      c.font = FT(fs); c.fillStyle = C.ink; c.textBaseline = 'top';
      lines.forEach((l, i) => { const w = c.measureText(l).width; c.fillText(l, x + (CW - w) / 2, y + i * fs * 1.35); });
    }
  };
}
function bText(text, o) {
  o = o || {};
  const fs = o.fs || 24, lh = o.lh || 1.72, ind = o.ind || 0, hang = o.hang || 0;
  MC.font = F(fs, o.b ? 700 : 400);
  const lines = wrapText(MC, text, CW - ind - hang);
  return {
    h: lines.length * fs * lh + (o.after == null ? 12 : o.after), grow: o.grow || 0,
    draw(c, x, y) {
      c.font = F(fs, o.b ? 700 : 400); c.fillStyle = o.col || C.ink; c.textBaseline = 'top';
      lines.forEach((l, i) => {
        const w = c.measureText(l).width;
        const xx = o.al === 'center' ? x + (CW - w) / 2 : o.al === 'right' ? x + CW - w : x + ind + (i ? hang : 0);
        c.fillText(l, xx, y + i * fs * lh);
      });
    }
  };
}
function bList(items, o) {
  o = o || {};
  const fs = o.fs || 23, lh = o.lh || 1.74, ind = o.ind || 20, gap = o.gap == null ? 8 : o.gap;
  const mark = o.mark || (i => `${i + 1}.`);
  const rows = items.map((t, i) => {
    const m = mark(i);
    MC.font = F(fs);
    const mw = MC.measureText(m + ' ').width;
    return { m, mw, lines: wrapText(MC, t, CW - ind - mw) };
  });
  return {
    h: rows.reduce((a, r) => a + r.lines.length * fs * lh + gap, 0) + (o.after == null ? 10 : o.after),
    draw(c, x, y) {
      c.font = F(fs); c.fillStyle = C.ink; c.textBaseline = 'top';
      let yy = y;
      rows.forEach(r => {
        c.fillText(r.m, x + ind, yy);
        r.lines.forEach((l, j) => c.fillText(l, x + ind + r.mw, yy + j * fs * lh));
        yy += r.lines.length * fs * lh + gap;
      });
    }
  };
}
/* 글자와 네모 칸을 한 줄에 (예/아니오 체크) */
function segWidth(ctx, segs, fs, bold) {
  ctx.font = F(fs, bold ? 700 : 400);
  return segs.reduce((a, s) => a + (typeof s === 'string' ? ctx.measureText(s).width : fs * 1.02 + 8 + ctx.measureText(s.chk).width + fs * 0.5), 0);
}
function drawSegs(c, segs, x, y, fs, bold) {
  let cx = x;
  for (const s of segs) {
    c.font = F(fs, bold ? 700 : 400); c.fillStyle = C.ink; c.textBaseline = 'top';
    if (typeof s === 'string') { c.fillText(s, cx, y); cx += c.measureText(s).width; }
    else {
      const bs = fs * 0.86, by = y + fs * 0.12;
      c.save(); c.lineWidth = 1.8; c.strokeStyle = C.ink; c.strokeRect(cx, by, bs, bs);
      if (s.on) {
        c.lineWidth = 2.8; c.beginPath();
        c.moveTo(cx + bs * 0.18, by + bs * 0.52); c.lineTo(cx + bs * 0.42, by + bs * 0.78); c.lineTo(cx + bs * 0.84, by + bs * 0.2); c.stroke();
      }
      c.restore();
      cx += bs + 8; c.fillText(s.chk, cx, y); cx += c.measureText(s.chk).width + fs * 0.5;
    }
  }
}
function bSegs(segs, o) {
  o = o || {};
  const fs = o.fs || 24;
  return {
    h: fs * 1.95 + (o.after == null ? 10 : o.after), draw(c, x, y) {
      const w = segWidth(c, segs, fs, o.b);
      const xx = o.al === 'center' ? x + (CW - w) / 2 : o.al === 'right' ? x + CW - w : x;
      drawSegs(c, segs, xx, y + fs * 0.1, fs, o.b);
    }
  };
}
/* 표 한 칸 */
function normCell(cell) {
  if (cell == null) return { t: '' };
  if (typeof cell === 'string') return { t: cell };
  return cell;
}
function cellHeight(cell, w, fs) {
  const cl = normCell(cell), f = cl.fs || fs, pad = 8;
  if (cl.segs) return f * 1.9 + pad * 2;
  let h = 0;
  if (cl.t != null && cl.t !== '') {
    MC.font = F(f, cl.b ? 700 : 400);
    h = wrapText(MC, String(cl.t), w - pad * 2 - (cl.sig ? 0 : 0)).length * f * 1.42;
  }
  if (cl.sig) h += (h ? 10 : 0) + 58;
  return Math.max(cl.minH || 42, h + pad * 2);
}
function drawSigLine(c, sig, x, y, w, fs) {
  const label = sig.label != null ? sig.label : `성명  ${sig.name || ''}`;
  c.font = F(fs, 700); c.fillStyle = C.ink; c.textBaseline = 'top';
  const lw = c.measureText(label).width, iw = 168, ih = 54;
  const total = lw + 16 + iw;
  let sx = sig.al === 'center' ? x + (w - total) / 2 : sig.al === 'left' ? x : x + w - total;
  if (sx < x) sx = x;
  c.fillText(label, sx, y + (ih - fs) / 2 - 2);
  const ix = sx + lw + 16;
  if (sig.img) {
    const r = Math.min(iw / sig.img.width, ih / sig.img.height);
    c.drawImage(sig.img, ix, y + (ih - sig.img.height * r) / 2, sig.img.width * r, sig.img.height * r);
  } else {
    c.font = F(fs * 0.92); c.fillStyle = C.mute;
    c.fillText(sig.empty || '(서명)', ix + 30, y + (ih - fs) / 2);
  }
}
function drawCell(c, cell, x, y, w, h, fs) {
  const cl = normCell(cell), f = cl.fs || fs, pad = 8;
  if (cl.bg) { c.fillStyle = cl.bg; c.fillRect(x, y, w, h); }
  c.strokeStyle = C.line; c.lineWidth = 1.4; c.strokeRect(x, y, w, h);
  if (cl.segs) {
    const sw = segWidth(c, cl.segs, f, cl.b);
    drawSegs(c, cl.segs, cl.al === 'left' ? x + pad : x + (w - sw) / 2, y + (h - f) / 2 - f * 0.1, f, cl.b);
    return;
  }
  let lines = [];
  if (cl.t != null && cl.t !== '') {
    c.font = F(f, cl.b ? 700 : 400);
    lines = wrapText(c, String(cl.t), w - pad * 2);
  }
  const lh = f * 1.42, sh = cl.sig ? 54 : 0;
  const th = lines.length * lh;
  const tot = th + (th && sh ? 10 : 0) + sh;
  let yy = y + Math.max(pad, (h - tot) / 2);
  c.fillStyle = cl.col || C.ink; c.font = F(f, cl.b ? 700 : 400); c.textBaseline = 'top';
  lines.forEach(l => {
    const lw = c.measureText(l).width;
    const xx = cl.al === 'left' ? x + pad : cl.al === 'right' ? x + w - pad - lw : x + (w - lw) / 2;
    c.fillText(l, xx, yy); yy += lh;
  });
  if (cl.sig) { if (th) yy += 10; drawSigLine(c, cl.sig, x + pad, yy - 4, w - pad * 2, f); }
}
function bTable(o) {
  const widths = o.widths, head = o.head || null, rows = o.rows || [];
  const fs = o.fs || 23;
  const colW = i => widths[i] * CW;
  const rowH = row => Math.max(o.minH || 44, ...row.map((cl, i) => cellHeight(cl, colW(i), fs)));
  const headH = head ? Math.max(o.minH || 44, ...head.map((cl, i) => cellHeight(typeof cl === 'string' ? { t: cl, b: 1, bg: C.head, al: 'center' } : Object.assign({ b: 1, bg: C.head, al: 'center' }, cl), colW(i), fs))) : 0;
  const bodyH = rows.reduce((a, r) => a + rowH(r), 0);
  return {
    h: headH + bodyH + (o.after == null ? 12 : o.after), draw(c, x, y) {
      let yy = y;
      if (head) {
        let xx = x;
        head.forEach((cl, i) => {
          const cell = typeof cl === 'string' ? { t: cl, b: 1, bg: C.head, al: 'center' } : Object.assign({ b: 1, bg: C.head, al: 'center' }, cl);
          drawCell(c, cell, xx, yy, colW(i), headH, fs); xx += colW(i);
        });
        yy += headH;
      }
      rows.forEach(r => {
        const h = rowH(r);
        let xx = x;
        r.forEach((cl, i) => { drawCell(c, cl, xx, yy, colW(i), h, fs); xx += colW(i); });
        yy += h;
      });
    }
  };
}
function bSign(sig, o) {
  o = o || {};
  const fs = o.fs || 25;
  return { h: 78 + (o.after == null ? 8 : o.after), draw(c, x, y) { drawSigLine(c, Object.assign({ al: 'right' }, sig), x, y + 6, CW, fs); } };
}
function bSpace(h, grow) { return { h: h || 0, grow: grow == null ? 1 : grow, draw() {} }; }

/* ---------- 쪽 넘김과 그리기 ---------- */
function newCanvas() {
  const cv = document.createElement('canvas');
  cv.width = Math.round(PW * SCL); cv.height = Math.round(PH * SCL);
  const c = cv.getContext('2d');
  c.scale(SCL, SCL);
  c.fillStyle = '#fff'; c.fillRect(0, 0, PW, PH);
  c.textBaseline = 'top';
  return [cv, c];
}
function canvasToJpg(cv) {
  const url = cv.toDataURL('image/jpeg', 0.9);
  const b64 = url.split(',')[1];
  const bin = atob(b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const out = { jpg: u8, w: cv.width, h: cv.height };
  cv.width = 0; cv.height = 0;
  return out;
}
function renderBlocks(blocks, opts) {
  opts = opts || {};
  const pages = [];
  let cur = [], used = 0;
  const flush = () => { if (cur.length) { pages.push(cur); cur = []; used = 0; } };
  for (const b of blocks) {
    if (b.br) { flush(); continue; }
    if (used + b.h > CH && cur.length) flush();
    cur.push(b); used += b.h;
  }
  flush();
  return pages.map(pg => {
    const [cv, c] = newCanvas();
    const sum = pg.reduce((a, b) => a + b.h, 0);
    const extra = Math.max(0, CH - sum);
    const gs = pg.reduce((a, b) => a + (b.grow || 0), 0);
    let y = MG.t;
    pg.forEach(b => {
      const e = gs ? extra * (b.grow || 0) / gs : 0;
      try { b.draw(c, MG.l, y, e); } catch (err) { console.warn('draw', err); }
      y += b.h + e;
    });
    /* 쪽 아래 인쇄 문구 */
    c.font = F(16); c.fillStyle = '#9AA49B'; c.textBaseline = 'top';
    const foot = `${CONFIG.org} 교직원 임면서류`;
    c.fillText(foot, (PW - c.measureText(foot).width) / 2, PH - MG.b + 44);
    return canvasToJpg(cv);
  });
}

/* ---------- 값 도우미 ---------- */
const disp = (k, id) => {
  const f = (FORM_FIELDS[k] || []).find(x => x.id === id);
  if (!f) return '';
  const v = fVal(k, f);
  if (f.t === 'check') return v === true ? '예' : '';
  if (f.t === 'date') return kd(v) || '';
  if (Array.isArray(v)) return '';
  return v == null ? '' : String(v);
};
const formDate = k => kd(fVal(k, { id: 'date', pre: 'today' })) || kd(today());

/* ---------- 서식 7종 ---------- */
function cardRows(id) {
  const rows = rowsOf('card', id).filter(r => Array.isArray(r) && r.some(c => String(c || '').trim()));
  if (rows.length) return rows;
  return [id === 'award' ? ['', '해당 없음', ''] : ['', noneSet('card', id) ? '해당 없음' : '', '']];
}
function cardBlocks(name, sig) {
  const B = [];
  B.push(bText('■ 영유아보육법 시행규칙 [별지 제7호서식]', { fs: 18, col: C.mute, after: 2 }));
  B.push(bTitle('인 사 기 록 카 드', { fs: 46, after: 10 }));
  B.push(bText(`어린이집 명칭 : ${CONFIG.org}`, { fs: 24, al: 'center', after: 16 }));
  const kv = (l, v) => [{ t: l, b: 1, bg: C.head, al: 'center', fs: 22 }, { t: v || '', al: 'left', fs: 23 }];
  B.push(bTable({
    widths: [0.2, 0.8], fs: 23, minH: 46,
    rows: [
      kv('성       명', disp('card', 'nameKo') || name),
      kv('직       종', disp('card', 'job')),
      kv('생 년 월 일', disp('card', 'birth')),
      kv('주       소', disp('card', 'addr')),
      kv('등록기준지', disp('card', 'origin'))
    ]
  }));
  B.push(bText('신체 사항', { fs: 22, b: 1, col: C.sage, after: 6 }));
  B.push(bTable({
    widths: [0.2, 0.3, 0.2, 0.3], fs: 23, minH: 44,
    rows: [
      [...kv('신장(cm)', disp('card', 'height')), ...kv('체중(kg)', disp('card', 'weight'))],
      [...kv('시력 좌', disp('card', 'visL')), ...kv('시력 우', disp('card', 'visR'))],
      [...kv('색       맹', disp('card', 'cb')), ...kv('비       고', '')]
    ]
  }));
  const tables = [
    ['학력', 'school', ['기간', '학교 및 전공학과', '학위'], [0.26, 0.5, 0.24]],
    ['경력', 'career', ['기간', '근무처', '직위'], [0.26, 0.5, 0.24]],
    ['직무·승급 교육', 'train', ['기간', '종류', '훈련기관'], [0.26, 0.34, 0.4]],
    ['포상·서훈', 'award', ['일시', '상훈내역', '훈격'], [0.24, 0.52, 0.24]]
  ];
  for (const [title, id, head, widths] of tables) {
    B.push(bText(title, { fs: 22, b: 1, col: C.sage, after: 6 }));
    B.push(bTable({
      widths, head, fs: 21, minH: 42,
      rows: cardRows(id).map(r => r.map((c, i) => ({ t: String(c || ''), al: i === 1 && id !== 'award' ? 'left' : 'center', fs: 20 })))
    }));
  }
  const ok = fGet('card', 'agree') === '1';
  B.push(bSpace(8, 0));
  B.push(bText('위의 기재사항은 사실과 다름 없음을 서약합니다.', { fs: 24, al: 'center', after: 10 }));
  B.push(bText(ok ? formDate('card') : ymd(''), { fs: 24, al: 'center', after: 16 }));
  B.push(bSign({ label: `성명  ${disp('card', 'nameKo') || name}`, img: ok ? sig : null, empty: '(서명 또는 인)' }, { fs: 24 }));
  B.push(bText(`어린이집의 원장          ${CONFIG.org}          (인)`, { fs: 22, al: 'right', after: 4 }));
  return B;
}
function rightsBlocks(name, sig) {
  const ok = fGet('rights', 'agree') === '1';
  return [
    bTitle('아동인권보호 서약서', { fs: 44, after: 24 }),
    bText(`어린이집명 : ${CONFIG.org}`, { fs: 24, after: 6 }),
    bText(`성       명 : ${disp('rights', 'name') || name}`, { fs: 24, after: 8 }),
    bSpace(0, 0.55),
    bText(PLEDGE_RIGHTS.intro, { fs: 24, after: 14 }),
    bList(PLEDGE_RIGHTS.items, { fs: 24, after: 14, gap: 10 }),
    bText(PLEDGE_RIGHTS.outro, { fs: 24, after: 10 }),
    bSpace(0, 1),
    bText(ok ? formDate('rights') : ymd(''), { fs: 25, al: 'center', after: 22 }),
    bSign({ label: `서약자  생년월일 ${disp('rights', 'birth') || '          '}    성명  ${disp('rights', 'name') || name}`, img: ok ? sig : null, empty: '(인)' }, { fs: 23 })
  ];
}
function abuseBlocks(name, sig) {
  const ok = fGet('abuse', 'agree') === '1';
  return [
    bTitle('아동학대 예방(금지) 서약서', { fs: 44, after: 24 }),
    bSpace(0, 0.35),
    bText(`1. 본인 ${disp('abuse', 'name') || name || '          '} 은(는) ${PLEDGE_ABUSE.intro.replace(/^본인은\s*/, '')}`, { fs: 23, after: 12, hang: 28 }),
    bText('2. 다음 각 호의 행위를 하지 않겠습니다.', { fs: 23, after: 10, hang: 28 }),
    bList(PLEDGE_ABUSE.items, { fs: 23, mark: () => '하나,', ind: 34, gap: 9, after: 12 }),
    bText(`3. ${PLEDGE_ABUSE.outro}`, { fs: 23, after: 12, hang: 28 }),
    bText(`4. ${PLEDGE_ABUSE.outro2}`, { fs: 23, after: 12, hang: 28 }),
    bSpace(0, 1),
    bText(ok ? formDate('abuse') : ymd(''), { fs: 25, al: 'center', after: 18 }),
    bText(CONFIG.org, { fs: 24, al: 'center', b: 1, after: 18 }),
    bSign({ label: `서약자 성명 : ${disp('abuse', 'name') || name}`, img: ok ? sig : null, empty: '(인)' }, { fs: 24 })
  ];
}
function privacyBlocks(name, sig) {
  const x = id => fGet('privacy', id);
  const segs = id => ['( ', { chk: '예', on: x(id) === '예' }, '  ', { chk: '아니오', on: x(id) === '아니오' }, ' )'];
  return [
    bTitle('개인정보제공 및 고유식별정보 처리동의서', { fs: 34, after: 16 }),
    bText('개인정보보호법 제15조 및 제24조에 따라 공공기관의 개인정보를 수집·이용하고, 고유식별정보를 처리할 경우 정보주체의 동의를 받아야 합니다. 정보주체의 제공이나 고유식별정보 처리를 원하지 않을 경우 동의하지 않을 수 있으며, 동의하지 않을 경우 채용 시 자료 미확인으로 불이익이 있을 수 있습니다.', { fs: 20, after: 12 }),
    bText('□ 개인정보 보유·이용 기간', { fs: 21, b: 1, after: 6 }),
    bText('제출일부터 채용전형 종료 시까지 보유·이용합니다. 단, 어린이집에 채용된 경우에는 퇴직 시까지 근로 관계 유지에 필요한 범위 내에서 보유·이용하며, 관계법령의 규정에 의하여 보존할 필요가 있는 경우 그 법령에서 정한 기간까지 보유·이용합니다.', { fs: 20, after: 16, ind: 16 }),
    bText('□ 개인정보 수집·이용 내역 (필수사항)', { fs: 21, b: 1, after: 6 }),
    bTable({
      widths: [0.74, 0.26], head: ['수집·이용 항목', '수집·이용 목적'], fs: 20, minH: 38,
      rows: [[{ t: '성명, 성별, 생년월일, 사진, 주소, 연락처, 근무경력, 자격정보, 병역 사항 등', al: 'left', fs: 19 }, { t: '어린이집 운영', al: 'center', fs: 19 }]]
    }),
    bSegs(['☞ 위와 같이 개인정보를 수집·이용하는데 동의하십니까?  ', ...segs('c1')], { fs: 21, after: 14 }),
    bText('□ 민감정보 처리 내역', { fs: 21, b: 1, after: 6 }),
    bTable({
      widths: [0.74, 0.26], head: ['항  목', '수집 목적'], fs: 20, minH: 38,
      rows: [[{ t: '건강상태, 성범죄 및 아동학대관련 범죄경력 유무, 장애 유무', al: 'left', fs: 19 }, { t: '어린이집 운영', al: 'center', fs: 19 }]]
    }),
    bSegs(['☞ 위와 같이 민감정보를 처리하는데 동의하십니까?  ', ...segs('c2')], { fs: 21, after: 14 }),
    bText('□ 고유식별정보 수집·이용 내역 (채용 시)', { fs: 21, b: 1, after: 6 }),
    bTable({
      widths: [0.74, 0.26], head: ['항  목', '수집 목적'], fs: 20, minH: 38,
      rows: [[{ t: '주민등록번호, 은행계좌 및 통장사본', al: 'left', fs: 19 }, { t: '인사 및 급여 관리', al: 'center', fs: 19 }]]
    }),
    bSegs(['☞ 위와 같이 고유식별정보를 처리하는데 동의하십니까?  ', ...segs('c3')], { fs: 21, after: 14 }),
    bText('□ 개인정보 3자 제공 내역', { fs: 21, b: 1, after: 6 }),
    bTable({
      widths: [0.34, 0.2, 0.46], head: ['제공받는 자', '제공 목적', '제공 항목'], fs: 20, minH: 38,
      rows: [[{ t: '보육담당 공공기관\n(보건복지부, 인천시, 연수구청 등)', al: 'center', fs: 18 }, { t: '모니터링 및\n감사', al: 'center', fs: 18 }, { t: '성명, 생년월일, 사진, 건강검진결과, 경력사항, 근로계약서, 성범죄 및 아동학대관련 범죄경력 유무 등', al: 'left', fs: 18 }]]
    }),
    bSegs(['☞ 위와 같이 개인정보를 제3자에게 제공하는데 동의하십니까?  ', ...segs('c4')], { fs: 21, after: 16 }),
    bText('□ 개인정보 보호 책임자', { fs: 21, b: 1, after: 6 }),
    bText(`${CONFIG.org}은 개인정보를 보호하고 개인정보와 관련한 민원을 처리하기 위하여 아래와 같이 개인정보 보호 책임자를 지정하고 있습니다.`, { fs: 20, after: 10, ind: 16 }),
    bTable({
      widths: [0.42, 0.22, 0.36], head: ['소속', '직위', '연락처'], fs: 20, minH: 38,
      rows: [[{ t: CONFIG.org, al: 'center', fs: 18 }, { t: '원장', al: 'center', fs: 19 }, { t: '032-819-6077', al: 'center', fs: 19 }]]
    }),
    bSpace(4, 0),
    bText(formDate('privacy'), { fs: 22, al: 'center', after: 10 }),
    bSign({ label: `본인  성명  ${disp('privacy', 'name') || name}`, img: fGet('privacy', 'c1') ? sig : null, empty: '(서명 또는 인)' }, { fs: 22 }),
    bSpace(4, 0),
    bText('연수구청 출산보육과 귀중', { fs: 24, al: 'center', b: 1, after: 4 })
  ];
}
function specialBlocks(name, sig) {
  const ok = fGet('special', 'agree') === '1';
  return [
    bTitle('특수관계 부존재 확인서', { fs: 44, after: 10 }),
    bSpace(0, 0.5),
    bText('본인은 대표자 또는 원장과 특수관계자의 범위에 해당되지 아니하며, 이후 해당됨이 발견될 때에는 퇴사 또는 위탁계약해지 등 행정적 조치에도 아무런 이의가 없음을 확인합니다.', { fs: 25, after: 24 }),
    bText(CONFIG.org, { fs: 25, al: 'center', b: 1, after: 18 }),
    bTable({
      widths: [0.24, 0.34, 0.42], head: ['직  위', '성  명', '서  명'], fs: 23, minH: 56,
      rows: [[
        { t: bGet('role') || '', al: 'center', fs: 23 },
        { t: disp('special', 'name') || name, al: 'center', fs: 23 },
        { t: '', sig: { label: '', img: ok ? sig : null, al: 'center' }, minH: 120 }
      ]]
    }),
    bSpace(0, 1),
    bText(ok ? formDate('special') : ymd(''), { fs: 24, al: 'center', after: 18 }),
    bText('인천광역시 연수구청장 귀하', { fs: 25, al: 'center', b: 1, after: 26 }),
    bText('<특수관계자의 범위>', { fs: 21, b: 1, after: 6 }),
    bList(['대표자 또는 원장의 배우자·직계존비속', '대표자 또는 원장의 친·인척(6촌 이내의 혈족 및 4촌 이내의 인척)'], { fs: 21, ind: 22 })
  ];
}
function cctvBlocks(name, sig) {
  const ch = fGet('cctv', 'choice');
  return [
    bText('[별지 제5호 서식]', { fs: 18, col: C.mute, after: 2 }),
    bTitle('어린이집 네트워크 카메라 설치(운영) 동의서', { fs: 34, after: 22 }),
    bText('○ 네트워크 카메라 설치(운영)에 대해 충분한 설명을 듣고 서명합니다.', { fs: 23, after: 8 }),
    bText('○ 귀하의 서명은 귀하가 어린이집의 네트워크 카메라 설치(운영)에 관한 내용을 이해했음을 의미합니다.', { fs: 23, after: 8, hang: 26 }),
    bText('○ 어린이집의 네트워크 카메라 설치(운영)에 관한 귀하의 동의 여부를 해당 항목에 표시하시고, 확인란에 서명을 부탁드립니다.', { fs: 23, after: 18, hang: 26 }),
    bSpace(0, 0.5),
    bText('<보육교직원 대상>', { fs: 23, b: 1, after: 10 }),
    bTable({
      widths: [0.24, 0.36, 0.16, 0.24], head: ['보육교직원 성명', '동의/반대 표시', '날  짜', '서  명'], fs: 21, minH: 46,
      rows: [[
        { t: disp('cctv', 'name') || name, al: 'center', fs: 22 },
        { segs: [{ chk: '동의합니다', on: ch === '동의합니다' }, { chk: '반대합니다', on: ch === '반대합니다' }], fs: 18, al: 'center' },
        { t: ch ? formDate('cctv') : '', al: 'center', fs: 20 },
        { t: '', sig: { label: '', img: ch ? sig : null, al: 'center' }, minH: 110 }
      ]]
    }),
    bSpace(0, 1),
    bText(`○ 어린이집 명: ${CONFIG.org}`, { fs: 23, after: 8 }),
    bText(`○ 동의 기간: ${ch ? formDate('cctv') : '20   .   .   .'} ~ 퇴직 시까지`, { fs: 23, after: 8 }),
    bText(`○ 서명인 연락처: ${disp('cctv', 'phone') || ''}`, { fs: 23, after: 30 }),
    bText(`${CONFIG.org} 원장 귀하`, { fs: 24, al: 'right', b: 1, after: 6 })
  ];
}
function stepBlocks(name, sig) {
  const sp = fGet('step', 'step'), kind = fGet('step', 'kind'), know = fGet('step', 'know');
  return [
    bTitle('호봉산정 본인 확인서', { fs: 44, after: 26 }),
    bSpace(0, 0.5),
    bTable({
      widths: [0.28, 0.72], fs: 23, minH: 56,
      rows: [
        [{ t: '어린이집명', b: 1, bg: C.head, al: 'center' }, { t: CONFIG.org, al: 'center', fs: 23 }],
        [{ t: '성  명', b: 1, bg: C.head, al: 'center' }, { t: disp('step', 'name') || name, al: 'center', fs: 23 }]
      ]
    }),
    bText(`본인은 당 어린이집에 (  ${sp || '      '}  )호봉으로`, { fs: 26, al: 'center', after: 8 }),
    bSegs(['( ', { chk: '초임호봉산정', on: kind === '초임호봉산정' }, '   ', { chk: '호봉승급', on: kind === '호봉승급' }, ' ) 됨을 확인합니다.'], { fs: 26, al: 'center', after: 26 }),
    bText('※ 보건복지부 보육사업안내 <보육교직원 호봉인정기준>을 숙지함.', { fs: 23, al: 'center', after: 10 }),
    bSegs([{ chk: '확인', on: know === '확인' }, '    ', { chk: '미확인', on: know === '미확인' }], { fs: 23, al: 'center', after: 10 }),
    bSpace(0, 1),
    bText(sp ? formDate('step') : ymd(''), { fs: 25, al: 'center', after: 16 }),
    bSign({ label: `확인자 :  ${disp('step', 'name') || name}`, img: sp ? sig : null, empty: '(인)' }, { fs: 24 }),
    bText(`${CONFIG.org} 원장                    (인)`, { fs: 23, al: 'right', after: 6 })
  ];
}
function formBlocks(k, name, sig) {
  if (k === 'card') return cardBlocks(name, sig);
  if (k === 'rights') return rightsBlocks(name, sig);
  if (k === 'abuse') return abuseBlocks(name, sig);
  if (k === 'privacy') return privacyBlocks(name, sig);
  if (k === 'special') return specialBlocks(name, sig);
  if (k === 'cctv') return cctvBlocks(name, sig);
  if (k === 'step') return stepBlocks(name, sig);
  return [];
}

/* ---------- 서버 없이 만드는 PDF ---------- */
function jpegPdf(imgs) {
  const E = new TextEncoder(), parts = [], off = [];
  let pos = 0;
  const put = x => { const b = (typeof x === 'string') ? E.encode(x) : x; parts.push(b); pos += b.length; };
  put('%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n');
  const n = imgs.length;
  const kids = imgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  off[1] = pos; put('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  off[2] = pos; put(`2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${n} >>\nendobj\n`);
  imgs.forEach((p, i) => {
    const po = 3 + i * 3, co = po + 1, io = po + 2;
    const land = p.w > p.h;
    const pw = land ? '841.89' : '595.28', ph = land ? '595.28' : '841.89';
    const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    off[po] = pos;
    put(`${po} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${io} 0 R >> >> /Contents ${co} 0 R >>\nendobj\n`);
    off[co] = pos;
    put(`${co} 0 obj\n<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
    off[io] = pos;
    put(`${io} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);
    put(p.jpg); put('\nendstream\nendobj\n');
  });
  const size = 3 + n * 3, xr = pos;
  put(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for (let i = 1; i < size; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n');
  put(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* ---------- 표지 겸 요약·목차 ---------- */
function summaryPages(toc, firstPage) {
  const name = bGet('name') || '';
  const kvRow = (a, b) => [
    { t: a[0], b: 1, bg: C.head, al: 'center', fs: 20 }, { t: a[1] || '', al: 'left', fs: 21 },
    { t: b[0], b: 1, bg: C.head, al: 'center', fs: 20 }, { t: b[1] || '', al: 'left', fs: 21 }
  ];
  const B = [];
  B.push(bText('■ 교직원 임면서류 제출', { fs: 19, col: C.mute, after: 4 }));
  B.push(bTitle('교직원 임면서류 제출', { fs: 42, after: 8 }));
  B.push(bText(`${CONFIG.org} · 만든 날 ${kd(today())}`, { fs: 21, al: 'center', col: C.mute, after: 22 }));
  B.push(bText('기본 정보', { fs: 23, b: 1, col: C.sage, after: 8 }));
  B.push(bTable({
    widths: [0.18, 0.32, 0.18, 0.32], fs: 21, minH: 40,
    rows: [
      kvRow(['성  명', name], ['직  종', bGet('role') || '']),
      kvRow(['담당반', bGet('cls') || ''], ['임용일', kd(bGet('start')) || '']),
      kvRow(['연락처', bGet('phone') || ''], ['생년월일', kd(bGet('birth')) || ''])
    ]
  }));
  const ready = STAFF.filter(d => isDone(d.k)).length;
  const fd = FORMS.filter(formDone).length;
  const upCount = Object.keys(UP).reduce((a, k) => a + (UP[k] || []).length, 0);
  B.push(bText('준비 현황', { fs: 23, b: 1, col: C.sage, after: 8 }));
  B.push(bText(`선생님이 낼 서류 ${STAFF.length}가지 중 ${ready}가지 준비 · 서식 ${fd}/${FORMS.length} 완료 · 올린 파일 ${upCount}개 · 서명 ${sigGet() ? '완료' : '아직 없음'}`, { fs: 21, after: 12 }));
  const M = missing();
  if (M.length) {
    B.push(bText('아직 비어 있는 칸', { fs: 21, b: 1, col: C.terra, after: 6 }));
    B.push(bList(M.map(m => `${m.w}: ${m.l.join(', ')}`), { fs: 19, ind: 18, gap: 4, after: 12 }));
  }
  const miss = STAFF.filter(d => !isDone(d.k));
  if (miss.length) {
    B.push(bText(`아직 준비되지 않은 서류 ${miss.length}가지`, { fs: 21, b: 1, col: C.terra, after: 6 }));
    B.push(bText(miss.map(d => d.n).join(' · '), { fs: 19, after: 14, ind: 4 }));
  }
  B.push(bText('이 파일에 들어 있는 서류', { fs: 23, b: 1, col: C.sage, after: 8 }));
  B.push(bTable({
    widths: [0.09, 0.51, 0.28, 0.12], head: ['번호', '서류', '상태', '쪽'], fs: 19, minH: 36,
    rows: toc.map(r => [
      { t: String(r[0]), al: 'center', fs: 18 },
      { t: r[1], al: 'left', fs: 18 },
      { t: r[2], al: 'center', fs: 18 },
      { t: r[3] ? (function () { const p = String(r[3]).split('~').map(v => +v + (firstPage - 1)); return p.length > 1 ? p[0] + '~' + p[1] : String(p[0]); })() : '', al: 'center', fs: 18 }
    ])
  }));
  B.push(bSpace(6, 0));
  B.push(bText('이 파일은 선생님이 「교직원 임면서류 안내서」에서 만든 것입니다.', { fs: 18, col: C.mute, al: 'center', after: 4 }));
  return renderBlocks(B);
}

function imagePage(img, caption) {
  const [cv, c] = newCanvas();
  c.font = F(21, 700); c.fillStyle = C.mute; c.textBaseline = 'top';
  c.fillText(caption, MG.l, 52);
  const maxW = CW, maxH = CH - 40;
  const s = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  c.fillStyle = '#fff';
  c.fillRect((PW - w) / 2, MG.t + 30 + (maxH - h) / 2, w, h);
  c.drawImage(img, (PW - w) / 2, MG.t + 30 + (maxH - h) / 2, w, h);
  return canvasToJpg(cv);
}
function pdfListPage(list) {
  const B = [
    bTitle('따로 보내는 PDF 파일', { fs: 34, after: 18 }),
    bText('아래 PDF는 원본 그대로 따로 보내 주세요. 이 안내서는 PDF 안의 쪽을 그림으로 바꾸지 않고, 파일을 그대로 전해 드려요.', { fs: 22, after: 16 }),
    bTable({
      widths: [0.1, 0.9], head: ['번호', '파일 이름'], fs: 21, minH: 42,
      rows: list.map((f, i) => [{ t: String(i + 1), al: 'center' }, { t: f.name, al: 'left', fs: 19 }])
    })
  ];
  return renderBlocks(B);
}

/* ---------- 파일 → 그림 ---------- */
function blobImage(rec) {
  return new Promise(res => {
    const url = URL.createObjectURL(new Blob([rec.data], { type: rec.type }));
    const im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); res(im); };
    im.onerror = () => { URL.revokeObjectURL(url); res(null); };
    im.src = url;
  });
}
function loadSigImg() {
  const s = sigGet();
  return s ? new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = s; }) : Promise.resolve(null);
}
async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load(F(24, 400)), document.fonts.load(F(24, 700)),
      document.fonts.load(FT(44)), document.fonts.load(FT(24))
    ]);
  } catch (_) {}
}

/* ---------- 한 파일로 묶기 ---------- */
let BUNDLE = null;
async function buildBundle(prog) {
  progress = prog || (() => {});
  await fontsReady();
  const name = bGet('name') || '';
  const sig = await loadSigImg();
  progress(.04, '서식을 한 장씩 그리고 있어요');
  const content = [], toc = [], extra = [];
  let pageNo = 0;
  const imgTotal = DOCS.reduce((a, d) => a + (d.by === 'up' || d.by === 'edu' ? (UP[d.k] || []).filter(r => r.type !== 'application/pdf').length : 0), 0);
  let done = 0;
  for (let i = 0; i < DOCS.length; i++) {
    const d = DOCS[i], k = d.k, start = pageNo + 1;
    let st = '';
    if (d.by === 'form') {
      const pages = renderBlocks(formBlocks(k, name, sig));
      pages.forEach(p => { content.push(p); pageNo++; });
      st = formDone(k) ? '작성 완료' : '서식 (작성 전)';
    } else if (d.by === 'center') {
      st = '원 준비';
    } else {
      const L = UP[k] || [];
      let pdfs = 0;
      for (let j = 0; j < L.length; j++) {
        const rec = L[j];
        if (rec.type === 'application/pdf') {
          pdfs++;
          extra.push({
            name: `${safeName(name) || '이름'}_${DOCNAME(k).replace(/\s|\(|\)/g, '')}${L.length > 1 ? '_' + (j + 1) : ''}.pdf`,
            blob: new Blob([rec.data], { type: 'application/pdf' })
          });
          continue;
        }
        const im = await blobImage(rec);
        if (im) { content.push(imagePage(im, `${i + 1}. ${d.n}`)); pageNo++; }
        done++;
        progress(.08 + .68 * (imgTotal ? done / imgTotal : 1), `올린 서류를 차례대로 담고 있어요 (${done}/${imgTotal || 0})`);
        await new Promise(r => setTimeout(r, 0));
      }
      if (L.length) {
        const imgN = L.length - pdfs;
        st = `올림 ${L.length}개` + (pdfs ? ` (원본 PDF ${pdfs}개 따로)` : '');
        if (!imgN && pdfs) st = `PDF ${pdfs}개 (원본 따로 첨부)`;
      } else if (isNA(k)) st = '해당 없음';
      else st = d.must ? '아직 없음 (필수)' : '아직 없음';
    }
    toc.push([i + 1, d.n, st, pageNo >= start ? (pageNo > start ? `${start}~${pageNo}` : String(start)) : '']);
  }
  if (extra.length) {
    pdfListPage(extra).forEach(p => { content.push(p); pageNo++; });
  }
  progress(.82, '표지와 목차를 만들고 있어요');
  let sum = summaryPages(toc, 1);
  const S = sum.length;
  const sum2 = summaryPages(toc, S + 1);
  sum = sum2.length === S ? sum2 : summaryPages(toc, sum2.length + 1);
  const all = [...sum, ...content];
  progress(.94, '한 파일로 묶고 있어요');
  const blob = jpegPdf(all);
  progress(1, '다 됐어요');
  return { blob, name: `${safeName(name) || '이름'}_임면서류.pdf`, pages: all.length, extra, jpgs: all, sig: stateSig(), date: new Date().toISOString() };
}
let progress = () => {};

/* ---------- 원 관리용 코드 ---------- */
function makeCode() {
  const j = { v: 1 };
  const map = { n: 'name', r: 'role', c: 'cls', s: 'start', p: 'phone', b: 'birth' };
  for (const a in map) { const v = bGet(map[a]); if (v) j[a] = v; }
  const x = {};
  for (const k of DATEDOCS) {
    const o = {};
    for (const f of (DM[k].f || [])) { const v = fGet(k, f.id); if (v) o[f.id] = v; }
    if (Object.keys(o).length) x[k] = o;
  }
  for (const k of FORMS) {
    if (k === 'card' || !formDone(k)) continue;
    const o = {};
    for (const f of FORM_FIELDS[k]) {
      if (f.id === 'name') continue;
      const v = fGet(k, f.id);
      if (v) o[f.id] = f.t === 'check' ? '예' : v;
    }
    if (Object.keys(o).length) x[k] = o;
  }
  if (formDone('card')) x.card = { agree: '예', date: disp('card', 'date') };
  j.x = x;
  const u = DOCS.filter(d => d.by !== 'center' && (UP[d.k] || []).length).map(d => d.k);
  if (u.length) j.u = u;
  const na = DOCS.filter(d => d.by !== 'center' && d.na && naGet(d.k)).map(d => d.k);
  if (na.length) j.na = na;
  const bytes = new TextEncoder().encode(JSON.stringify(j));
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return CONFIG.codePrefix + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function renderCode() { $('#code').textContent = makeCode(); }
function stateSig() {
  const files = Object.keys(UP).sort().map(k => k + ':' + (UP[k] || []).length).join(',');
  return files + '|' + makeCode();
}

/* ---------- 보내기 화면 ---------- */
function renderSend() {
  const ready = STAFF.filter(d => isDone(d.k)).length;
  const fd = FORMS.filter(formDone).length;
  const files = Object.keys(UP).reduce((a, k) => a + (UP[k] || []).length, 0);
  const miss = STAFF.filter(d => !isDone(d.k));
  const warn = [];
  if (!bGet('name')) warn.push('기본 정보에 성명을 먼저 적어 주세요.');
  if (!sigGet()) warn.push('서명이 아직 없어요.');

  $('#ready').innerHTML =
    `<div class="count"><div><b>${ready}<span style="font-size:14px;color:var(--mute)">/${STAFF.length}</span></b><span>준비한 서류</span></div>` +
    `<div><b>${fd}<span style="font-size:14px;color:var(--mute)">/${FORMS.length}</span></b><span>작성한 서식</span></div>` +
    `<div><b>${files}</b><span>올린 파일</span></div></div>` +
    (warn.length ? `<p class="muted" style="margin:10px 0 0;color:var(--rose-i);font-weight:700">${warn.map(esc).join(' ')}</p>` : '') +
    (miss.length ? `<p class="muted" style="margin:12px 0 0">아직 준비되지 않은 서류 ${miss.length}가지</p><ul class="chips">${miss.map(d => `<li>${esc(d.n)}</li>`).join('')}</ul>` : '<p class="muted" style="margin:12px 0 0;color:var(--sage);font-weight:700">서류를 모두 준비했어요!</p>');

  const M = missing();
  $('#missBox').innerHTML = M.length
    ? `<div class="miss"><b>아직 비어 있는 칸이 있어요. 채워 주세요.</b>${M.map(m => `<div><a href="${m.h}">${esc(m.w)}</a>: ${esc(m.l.join(', '))}</div>`).join('')}</div>`
    : '';

  $('#result').innerHTML = BUNDLE
    ? `<div class="made"><img src="${CONFIG.mascots}" alt=""><div class="mi"><b>${esc(BUNDLE.name)}</b>` +
      `<span class="muted">${BUNDLE.pages}쪽 · ${fsize(BUNDLE.blob.size)}${BUNDLE.extra.length ? ` · 따로 보낼 PDF ${BUNDLE.extra.length}개` : ''}` +
      `${BUNDLE.sig !== stateSig() ? ' · 만든 뒤에 바뀐 내용이 있어요. 다시 만들어 주세요.' : ''}</span></div>` +
      `<span class="acts" style="margin:0"><button class="b t sm" type="button" data-dl>내려받기(공유)</button>` +
      `<button class="b sm" type="button" data-copymail>메일 주소 복사</button></span></div>`
    : `<div class="emptyBox"><img src="${CONFIG.mascots}" alt=""><p class="muted" style="margin:0">준비가 되면 위 버튼을 눌러 주세요. 서식과 올린 서류를 순서대로 한 파일에 담아 드려요.</p></div>`;

  $('#mkBundle').textContent = BUNDLE ? 'PDF 다시 만들기' : 'PDF 한 파일로 만들기';
  renderCode();
}

/* ---------- 내려받기·메일 ---------- */
const downloadFile = f => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f.blob);
  a.download = f.name;
  a.rel = 'noopener';
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 8000);
};
function allFiles() { return BUNDLE ? [{ name: BUNDLE.name, blob: BUNDLE.blob }, ...BUNDLE.extra] : []; }
function mailBody() {
  const L = allFiles();
  return `${bGet('name') || ''} 선생님 임면서류입니다.\n\n` +
    `받는 사람: ${CONFIG.email}\n\n` +
    `첨부 파일\n${L.length ? L.map(f => '- ' + f.name).join('\n') : '- (직접 첨부)'}\n\n` +
    `원 관리용 코드 (지우지 말아 주세요)\n${makeCode()}\n`;
}
/* 글자를 화면에서 선택해 준다 (복사가 막힌 화면에서 길게 눌러 복사하도록) */
function selectNode(el) {
  if (!el) return false;
  try {
    const r = document.createRange();
    r.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(r);
    el.scrollIntoView({ block: 'center' });
    return true;
  } catch (_) { return false; }
}
function copyText(t, ok, el) {
  /* 이 화면에는 클립보드 API가 없어요. 예전 방식으로 한 번 해 보고,
     안 되면 화면의 글자를 선택해 두어 길게 눌러 복사하게 한다. */
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.top = '-1000px';
    ta.setAttribute('readonly', '');
    document.body.append(ta); ta.select(); ta.setSelectionRange(0, t.length);
    const done = document.execCommand('copy');
    ta.remove();
    if (done) { toast(ok); return true; }
  } catch (_) {}
  /* 복사가 막히면 화면의 글자를 선택해 두고, 길게 눌러 복사하도록 안내한다 */
  if (el && selectNode(el)) toast('글자를 선택했어요. 길게 눌러 「복사」를 눌러 주세요.');
  else toast('복사하지 못했어요. 글자를 길게 눌러 복사해 주세요.');
  return false;
}

/* ---------- 진행 창 ---------- */
const OV = {
  el: $('#ov'),
  open() {
    this.el.classList.remove('done');
    $('#ovT').textContent = '한 파일로 묶는 중이에요';
    $('#ovMsg').textContent = ''; $('#ovFile').textContent = '';
    $('#ovActs').hidden = true; $('#ovBar').style.width = '3%';
    $('#ovActs [data-dl]').hidden = false; $('#ovActs [data-copymail]').hidden = false;
    this.el.hidden = false;
  },
  step(p, t) { $('#ovBar').style.width = Math.round(p * 100) + '%'; if (t) $('#ovMsg').textContent = t; },
  done(r) {
    $('#ovT').textContent = '다 됐어요!';
    $('#ovMsg').textContent = '원 메일에 붙여 보내면 끝이에요.';
    $('#ovFile').textContent = `${r.name} · ${r.pages}쪽 · ${fsize(r.blob.size)}` +
      (r.extra.length ? ` · 원본 그대로 보낼 PDF ${r.extra.length}개는 따로 첨부해 주세요.` : '');
    $('#ovActs').hidden = false;
    $('#ovBar').style.width = '100%';
  },
  fail() {
    $('#ovT').textContent = '앗, 만들지 못했어요';
    $('#ovMsg').textContent = '잠시 뒤 다시 눌러 주세요. 계속 안 되면 원장님께 알려 주세요.';
    $('#ovActs').hidden = false;
    $('#ovActs [data-dl]').hidden = true;
    $('#ovActs [data-copymail]').hidden = true;
  },
  close() { this.el.hidden = true; }
};
$('#ovClose').onclick = () => OV.close();
$('#imgViewClose').onclick = () => {
  const img = $('#imgViewSrc');
  if (img.dataset.url) { URL.revokeObjectURL(img.dataset.url); delete img.dataset.url; }
  img.removeAttribute('src');
  $('#imgView').hidden = true;
};

/* 미리 채울 것 확인 */
function waitList() {
  const docs = STAFF.filter(d => !isDone(d.k)), M = missing();
  return { docs, M, any: docs.length || M.length };
}
function showWait(w) {
  $('#waitList').innerHTML =
    (w.M.length ? `<h4>비어 있는 칸</h4>${w.M.map(m => `<p style="margin:2px 0"><b>${esc(m.w)}</b>: ${esc(m.l.join(', '))}</p>`).join('')}` : '') +
    (w.docs.length ? `<h4>준비되지 않은 서류 ${w.docs.length}가지</h4>${w.docs.map(d => `<p style="margin:2px 0">· ${esc(d.n)}</p>`).join('')}` : '');
  $('#wait').hidden = false;
  $('#waitGo').focus();
}
const closeWait = () => { $('#wait').hidden = true; };
$('#waitGo').onclick = () => {
  const w = waitList();
  closeWait();
  const to = w.M.length ? w.M[0].h : '#docs';
  const el = $(to);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
$('#waitAny').onclick = () => { closeWait(); makeBundle(true); };

async function makeBundle(force) {
  if (!bGet('name')) { toast('기본 정보에 성명을 먼저 적어 주세요.'); location.hash = '#info'; return; }
  if (force !== true) {
    const w = waitList();
    if (w.any) { showWait(w); return; }
  }
  const btn = $('#mkBundle');
  btn.disabled = true; OV.open();
  try {
    BUNDLE = await buildBundle((p, t) => OV.step(p, t));
    OV.done(BUNDLE);
  } catch (e) {
    console.error('bundle', e);
    OV.fail();
    toast('PDF를 만들지 못했어요. 사진 수를 줄이거나 잠시 뒤 다시 시도해 주세요.');
  }
  btn.disabled = false;
  renderSend();
}
$('#mkBundle').onclick = () => makeBundle();

/* 인쇄 화면 (A4) — 만든 쪽을 그대로 인쇄용 화면에 올린다 */
async function printPages() {
  if (!BUNDLE) {
    const btn = $('#mkBundle');
    btn.disabled = true; OV.open();
    try { BUNDLE = await buildBundle((p, t) => OV.step(p, t)); OV.close(); }
    catch (e) { OV.close(); btn.disabled = false; toast('PDF를 만들지 못해 인쇄 화면을 열 수 없어요.'); return; }
    btn.disabled = false; renderSend();
  }
  const area = $('#printArea');
  area.innerHTML = '';
  (BUNDLE.jpgs || []).forEach((p, i) => {
    const url = URL.createObjectURL(new Blob([p.jpg], { type: 'image/jpeg' }));
    const im = document.createElement('img');
    im.src = url; im.alt = `${i + 1}쪽`;
    area.append(im);
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  });
  try {
    if (typeof window.print === 'function') {
      window.print();
      toast('인쇄 화면을 열었어요. 인쇄가 안 되면 PDF 내려받기를 써 주세요.');
    } else {
      toast('이 화면에서는 인쇄를 지원하지 않아요. PDF를 내려받아 주세요.');
    }
  } catch (_) { toast('이 화면에서는 인쇄를 지원하지 않아요. PDF를 내려받아 주세요.'); }
}
$('#printBtn').onclick = () => printPages();

/* ---------- 복사·지우기 ---------- */
const copyEmail = () => copyText(CONFIG.email, '이메일 주소를 복사했어요.', $('#noteMail'));
$('#copyCode').onclick = () => copyText(makeCode(), '원 관리용 코드를 복사했어요.', $('#code'));
$('#copyMail').onclick = copyEmail;
$('#noteMail').onclick = copyEmail;
$('#copyMailHero').onclick = copyEmail;
$('#copyBody').onclick = () => {
  const box = $('#bodyBox');
  box.textContent = mailBody();
  box.hidden = false;
  copyText(box.textContent, '메일 내용을 복사했어요. 메일에 붙여 넣어 주세요.', box);
};
const WIPE = '작성 내용과 올린 파일 모두 지우기';
$('#wipe').onclick = async () => {
  const btn = $('#wipe');
  if (btn.dataset.sure !== '1') {
    btn.dataset.sure = '1';
    btn.textContent = '한 번 더 누르면 모두 지워져요';
    setTimeout(() => { btn.dataset.sure = ''; btn.textContent = WIPE; }, 4000);
    return;
  }
  btn.dataset.sure = ''; btn.textContent = WIPE;
  LS.allKeys().forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
  for (const k in UP) delete UP[k];
  for (const k in MSG) delete MSG[k];
  await idbClear();
  BUNDLE = null;
  renderAll();
  toast('작성 내용과 올린 파일을 모두 지웠어요.');
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-dl]')) {
    const L = allFiles();
    if (!L.length) { toast('먼저 PDF 한 파일로 만들어 주세요.'); return; }
    L.forEach((f, i) => setTimeout(() => downloadFile(f), i * 600));
    toast(L.length > 1 ? `PDF ${L.length}개를 내려받아요.` : 'PDF를 내려받아요.');
  } else if (e.target.closest('[data-copymail]')) {
    copyEmail();
  }
});

/* ---------- 잠금 ---------- */
function unlock() {
  $('#lock').hidden = true;
  document.documentElement.style.overflow = '';
}
function lock() {
  $('#lock').hidden = false;
  $('#lockWarn').textContent = '';
  $('#pw').value = '';
  LS.del('open');
  setTimeout(() => { try { $('#pw').focus(); } catch (_) {} }, 60);
}
$('#lockForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#pw').value.trim();
  if (v === CONFIG.password) {
    if ($('#remember').checked) LS.set('open', '1'); else LS.del('open');
    unlock();
  } else {
    $('#lockWarn').textContent = '비밀번호가 맞지 않아요. 다시 입력해 주세요.';
    $('#lock').classList.add('shake');
    setTimeout(() => $('#lock').classList.remove('shake'), 420);
    $('#pw').select();
  }
});
$('#relock').addEventListener('click', e => { e.preventDefault(); lock(); });

/* ---------- 바로가기 표시 ---------- */
const navLinks = $$('#navIn a').filter(a => a.getAttribute('href').charAt(1) !== 'l');
function watchNav() {
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['info', 'docs', 'forms', 'send'].forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
}

/* ---------- 시작 ---------- */
function renderAll() {
  renderInfo(); renderDocs(); renderForms(); sigInit(); renderSend(); renderCode();
}
function applyConfig() {
  $('#lockOrg').textContent = CONFIG.org;
  $('#heroOrg').textContent = CONFIG.org;
  $('#mailAddr').textContent = CONFIG.email;
  $('#noteMail').textContent = CONFIG.email;
  if (CONFIG.mascots) { $('#lockMascot').src = CONFIG.mascots; $('#heroMascot').src = CONFIG.mascots; }
  $$('#forms .sheet').forEach(() => {});
}
function boot() {
  applyConfig();
  renderAll();
  watchNav();
  if (LS.get('open') === '1') { $('#remember').checked = true; unlock(); }
  else { document.documentElement.style.overflow = 'hidden'; try { $('#pw').focus(); } catch (_) {} }
  idbOpen().then(async () => {
    storeNote();
    const recs = await idbAll();
    recs.sort((a, b) => (a.id < b.id ? -1 : 1)).forEach(r => {
      if (DM[r.k]) (UP[r.k] = UP[r.k] || []).push(r);
    });
    if (recs.length) { renderDocs(); renderSend(); }
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
