/* 여광 감사 우체통 — 설정 */
window.MB = {
  // 피클 사무실과 같은 무료 Firebase Realtime Database. 우체통 전용 경로만 씁니다.
  dbURL: 'https://pickle-office-qkzo87-default-rtdb.asia-southeast1.firebasedatabase.app',
  root: 'yeogwang_mailbox',
  room: 'womankids',

  adminPass: '2026',
  school: '국공립 여성의광장어린이집',
  url: 'https://ehjt222-dotcom.github.io/womankids-ys/mailbox/',
  title: '여광 감사 우체통',
  subtitle: '마음을 담은 엽서 한 장, 여광 우체통에 쏙',

  maxMsg: 200,
  maxFrom: 14,

  // 받는 분 — 우리 원 반 구성(씨앗·새싹·나무·꽃잎·열매) 그대로
  receivers: [
    { id: 'director', name: '원장님',      to: '원장님',           note: '배희정 원장님께',        icon: 'flower' },
    { id: 'seed',     name: '씨앗반 선생님', to: '씨앗반 선생님',    note: '만 0세 · 씨앗반',        icon: 'sprout' },
    { id: 'sprout',   name: '새싹반 선생님', to: '새싹반 선생님',    note: '만 1세 · 새싹반',        icon: 'sprout' },
    { id: 'tree',     name: '나무반 선생님', to: '나무반 선생님',    note: '만 2세 · 나무반',        icon: 'tree' },
    { id: 'petal',    name: '꽃잎반 선생님', to: '꽃잎반 선생님',    note: '만 3세 · 꽃잎반',        icon: 'flower' },
    { id: 'fruit',    name: '열매반 선생님', to: '열매반 선생님',    note: '만 4·5세 · 열매반',      icon: 'star' },
    { id: 'staff',    name: '조리사·모든 선생님', to: '조리사·모든 선생님', note: '우리 원 모든 선생님께', icon: 'gift' }
  ],

  // 엽서지 4종
  papers: [
    { id: 'yellow', name: '노랑' },
    { id: 'pink',   name: '분홍' },
    { id: 'mint',   name: '민트' },
    { id: 'sky',    name: '하늘' }
  ],

  // 우표 · 스티커
  stamps: [
    { id: 'heart',  name: '하트' },
    { id: 'star',   name: '별' },
    { id: 'flower', name: '꽃' },
    { id: 'tree',   name: '트리' },
    { id: 'gift',   name: '선물' },
    { id: 'sparkle',name: '반짝' }
  ],

  // 휑하지 않게 미리 넣어 두는 감사 엽서 (cards가 비어 있을 때 한 번만)
  seeds: [
    { to: 'director', from: '새싹반 지우 엄마', paper: 'pink', stamp: 'flower',
      msg: '원장님, 늘 아이들 이름부터 기억해 주셔서 감사합니다. 새싹반에서 보낸 한 해가 우리 지우에게 참 따뜻했어요.' },
    { to: 'sprout', from: '나무반 하준 아빠', paper: 'yellow', stamp: 'heart',
      msg: '새싹반 선생님 덕분에 첫 걸음마를 원에서 떼었어요. 밥 먹을 때마다 선생님 이야기를 합니다. 고맙습니다.' },
    { to: 'petal', from: '익명의 학부모', paper: 'mint', stamp: 'star',
      msg: '꽃잎반 선생님, 아이가 매일 아침 “오늘도 재밌었어” 하고 집에 옵니다. 그 한마디가 얼마나 큰 힘인지 몰라요.' },
    { to: 'staff', from: '씨앗반 서윤 엄마', paper: 'sky', stamp: 'tree',
      msg: '새벽부터 밥 지어 주시고, 늦은 저녁까지 안아 주시는 우리 원 모든 선생님들께 마음을 보냅니다. 올겨울 따뜻하게 보내세요.' }
  ],

  // 바로 쓸 수 있는 한마디
  quick: [
    '늘 아이를 한 명의 사람으로 존중해 주셔서 감사합니다.',
    '선생님의 다정한 목소리 덕분에 아이가 하루를 잘 시작해요.',
    '올 한 해 정말 고생 많으셨습니다. 마음 깊이 응원합니다.',
    '아이가 집에 오면 오늘도 선생님 이야기를 합니다. 고맙습니다.',
    '든든한 울타리가 되어 주셔서 부모로서 참 안심이 됩니다.'
  ]
};
