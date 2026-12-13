/* 여광 모바일 교무실 — 설정 */
window.OA = {
  // 피클 사무실과 같은 무료 Firebase Realtime Database. 교무실 전용 경로만 씁니다.
  dbURL: 'https://pickle-office-qkzo87-default-rtdb.asia-southeast1.firebasedatabase.app',
  root: 'yeogwang_office_admin',

  adminPass: '2026',
  school: '국공립 여성의광장어린이집',
  schoolShort: '여광',
  address: '인천광역시 연수구 앵고개로 183 (동춘동)',
  tel: '032-819-6077',
  hours: '평일 07:30 ~ 19:30',
  url: 'https://ehjt222-dotcom.github.io/womankids-ys/office-admin/',

  // ── 법정의무교육 9종 ─────────────────────────────
  trainings: [
    { id: 't1', name: '아동학대예방 및 신고의무자', short: '아동학대예방', icon: '🛡️',
      desc: '아동학대의 유형과 징후를 알고, 의심될 때 112 또는 관할 지자체에 즉시 신고하는 절차를 익혀요.' },
    { id: 't2', name: '긴급복지 신고의무자', short: '긴급복지', icon: '🤝',
      desc: '갑작스러운 위기로 생계·주거가 어려워진 가정을 발견했을 때 129(보건복지상담센터)로 연계하는 방법을 배워요.' },
    { id: 't3', name: '아동 성폭력 예방', short: '성폭력예방', icon: '🌱',
      desc: '아이의 경계 존중과 성폭력 예방·대응 방법, 피해 발견 시 보호·신고 절차를 익혀요.' },
    { id: 't4', name: '직장 내 성희롱 예방', short: '성희롱예방', icon: '💬',
      desc: '직장 내 성희롱의 기준과 예방, 신고·처리 절차를 알고 서로 존중하는 근무 문화를 만들어요.' },
    { id: 't5', name: '개인정보보호', short: '개인정보', icon: '🔐',
      desc: '영유아·학부모의 개인정보와 사진을 안전하게 다루는 법, 촬영·활용 동의와 보관·파기 기준을 확인해요.' },
    { id: 't6', name: '장애인식개선', short: '장애인식', icon: '🌈',
      desc: '장애에 대한 편견을 들여다보고, 장애통합반 아이들과 함께 어울리는 보육을 생각해요.' },
    { id: 't7', name: '직장 내 장애인식개선', short: '직장 장애인식', icon: '🤲',
      desc: '장애인 근로자의 고용과 차별 금지, 함께 일하는 태도에 대해 배워요.' },
    { id: 't8', name: '장애인학대·성범죄 신고의무자', short: '장애인학대신고', icon: '📣',
      desc: '장애인 학대·성범죄를 발견했을 때의 신고 의무와 절차를 익혀요.' },
    { id: 't9', name: '어린이이용시설 안전교육 4시간', short: '안전교육 4h', icon: '🧯',
      desc: '어린이 이용 시설의 안전 점검과 사고 대응을 연 4시간 이수해요.' }
  ],

  // ── 기본 교직원 (이름은 앱에서 실제 성함으로 바꿀 수 있어요) ──
  staff: [
    { id: 's1', name: '원장 배희정', role: '원장', order: 1 },
    { id: 's2', name: '새싹반 담임', role: '만 1세', order: 2 },
    { id: 's3', name: '나무반 담임', role: '만 2세', order: 3 },
    { id: 's4', name: '꽃잎반 담임', role: '만 3세', order: 4 },
    { id: 's5', name: '열매반 담임', role: '만 4·5세', order: 5 },
    { id: 's6', name: '조리원', role: '조리실', order: 6 }
  ],

  // ── 일일 안전점검 7항목 ─────────────────────────
  safetyItems: [
    { id: 'gate', name: '등하원 안전', note: '출입문 잠금·통행로·인계 확인', icon: '🚸' },
    { id: 'room', name: '보육실 안전', note: '모서리·콘센트·창문 잠금·바닥', icon: '🧸' },
    { id: 'kitchen', name: '급식·위생', note: '식재료 상태·조리실·손 위생', icon: '🍚' },
    { id: 'air', name: '미세먼지·환기', note: '공기질 확인 후 환기·마스크', icon: '🌬️' },
    { id: 'fire', name: '화재·소방', note: '소화기·비상구·대피로 적치', icon: '🧯' },
    { id: 'yard', name: '실외놀이터', note: '놀이기구·바닥·안전펜스', icon: '🛝' },
    { id: 'med', name: '응급약품·투약', note: '유효기간·보관함·투약의뢰서', icon: '🩹' }
  ],

  // ── 연차·당직 현황 상태 ─────────────────────────
  dutyStates: [
    { id: '출근', label: '출근', color: 'sage' },
    { id: '연차', label: '연차', color: 'terra' },
    { id: '반차', label: '반차', color: 'gold' },
    { id: '당직', label: '당직', color: 'blue' },
    { id: '외근', label: '외근', color: 'violet' },
    { id: '병가', label: '병가', color: 'gray' },
    { id: '교육', label: '교육', color: 'mint' }
  ],

  // ── 비상연락망 (기관 대표번호만. 개인 휴대폰 번호는 넣지 않아요) ──
  contacts: [
    { id: 'c1', group: '원내', name: '여성의광장어린이집', tel: '032-819-6077', note: '평일 07:30~19:30', order: 1 },
    { id: 'c2', group: '연수구', name: '연수구청 출산보육과', tel: '032-749-7730', note: '보육 행정 문의', order: 2 },
    { id: 'c3', group: '연수구', name: '연수구청 보육지도팀', tel: '032-749-7763', note: '동춘동 담당', order: 3 },
    { id: 'c4', group: '연수구', name: '연수구육아종합지원센터', tel: '032-715-8262', note: '연수구청 604호', order: 4 },
    { id: 'c5', group: '연수구', name: '인천시육아종합지원센터', tel: '032-431-4606', note: '보육교직원 지원', order: 5 },
    { id: 'c6', group: '긴급', name: '119', tel: '119', note: '화재·응급환자', order: 6 },
    { id: 'c7', group: '긴급', name: '112', tel: '112', note: '아동학대 신고·경찰', order: 7 },
    { id: 'c8', group: '긴급', name: '129', tel: '129', note: '긴급복지·위기상담', order: 8 },
    { id: 'c9', group: '긴급', name: '인천남부아동보호전문기관', tel: '032-424-1391', note: '연수구·남동구 관할', order: 9 }
  ],

  noticeDefault: '오늘도 아이들 곁에서 애써 주셔서 고맙습니다. 환기와 손 씻기, 잊지 말아 주세요 🌿'
};
