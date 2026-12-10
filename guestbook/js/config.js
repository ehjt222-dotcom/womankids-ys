/* 여광 교실 방명록 — 설정 */
window.GB = {
  // 피클 사무실과 같은 Firebase 프로젝트의 Realtime Database, 방명록 전용 경로만 씁니다.
  dbURL: 'https://pickle-office-qkzo87-default-rtdb.asia-southeast1.firebasedatabase.app',
  room: 'womankids_default',
  adminPass: '2026',
  school: '국공립 여성의광장어린이집',
  defaultTitle: '2026년 올해도 고생 많으셨습니다 :)',
  defaultSub: '국공립 여성의광장어린이집',
  presets: [
    { label: '연말 인사', title: '2026년 올해도 고생 많으셨습니다 :)', sub: '국공립 여성의광장어린이집' },
    { label: '크리스마스', title: '메리 크리스마스! 🎄', sub: '여광 친구들의 반짝이는 겨울' },
    { label: '신입 환영회', title: '여광에 온 것을 환영해요 🌱', sub: '새로 만난 우리, 반가워요!' },
    { label: '수료식', title: '수료를 축하합니다 🎓', sub: '한 뼘 더 자란 우리 아이들' },
    { label: '새해 인사', title: '새해 복 많이 받으세요 🌅', sub: '2027년에도 여광과 함께' },
    { label: '생일잔치', title: '생일 축하합니다 🎂', sub: '오늘의 주인공을 위해' }
  ]
};
