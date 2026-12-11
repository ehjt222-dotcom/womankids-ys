/* 여광 스마트 도서관 — 설정 */
window.LIB = {
  // 피클 사무실과 같은 무료 Firebase 프로젝트의 Realtime Database.
  // 이 앱은 yeogwang_library/ 아래 경로만 씁니다(방명록·피클 사무실 데이터와 분리).
  dbURL: 'https://pickle-office-qkzo87-default-rtdb.asia-southeast1.firebasedatabase.app',
  room: 'yeogwang_library_2026_k7m2q',

  adminPass: '2026',
  school: '국공립 여성의광장어린이집',

  classes: [
    { id: '씨앗', name: '씨앗반', age: '만 0세', emoji: '🌱', color: '#8AB86B' },
    { id: '새싹', name: '새싹반', age: '만 1세', emoji: '🌿', color: '#5FA98A' },
    { id: '나무', name: '나무반', age: '만 2세', emoji: '🌳', color: '#B98A4E' },
    { id: '꽃잎', name: '꽃잎반', age: '만 3세', emoji: '🌸', color: '#E08AA0' },
    { id: '열매', name: '열매반', age: '만 4·5세', emoji: '🍎', color: '#D9694F' }
  ]
};
