/* ============================================================
   여광 AI 보육노트 — app.js
   국공립 여성의광장어린이집 교사를 위한 기록 도우미
   (외부 연결 없이 브라우저 안에서만 동작합니다)
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 반 ---------------- */
  var BANS = [
    { id: 'seed',   label: '씨앗반', age: '0',      tag: '만 0세' },
    { id: 'sprout', label: '새싹반', age: '1',      tag: '만 1세' },
    { id: 'tree',   label: '나무반', age: '2',      tag: '만 2세' },
    { id: 'petal',  label: '꽃잎반', age: '3',      tag: '만 3세' },
    { id: 'fruit',  label: '열매반', age: 'mix45',  tag: '만 4·5세 혼합' },
    { id: 'mixed',  label: '혼합반', age: 'mix',    tag: '연령 혼합' }
  ];

  var WEEKNAME = ['일', '월', '화', '수', '목', '금', '토'];

  var THEME = {
    1: '겨울과 새해', 2: '졸업과 새로운 시작', 3: '봄의 시작과 새싹',
    4: '봄꽃과 봄맞이', 5: '가족과 우리 동네', 6: '여름과 물놀이',
    7: '여름 건강과 안전', 8: '더위를 이기는 자연', 9: '가을과 열매',
    10: '가을과 우리 동네', 11: '겨울을 준비하며', 12: '겨울과 따뜻한 마음'
  };

  /* ---------------- 연령 특성 ---------------- */
  var AGE = {
    '0': {
      title: '만 0세',
      line: '감각과 움직임으로 세상을 알아가는 시기',
      trait: '몸을 움직이고 감각으로 세상을 알아가는 시기로, 기고 잡고 서기 등 대근육이 빠르게 발달하며 옹알이와 표정, 몸짓으로 마음을 표현함',
      plays: ['까꿍 놀이', '촉감 놀이', '공 굴리기 놀이', '소리 나는 놀잇감 탐색'],
      defObs: '바닥에 앉아 공을 굴리고 기어가며 쫓아가기를 여러 번 반복함',
      defWarm: '바닥에 앉아 공을 굴리고 기어가며 쫓아가기를 여러 번 반복했어요',
      defMean: '감각과 몸짓으로 세상을 탐색하며 교사와의 안정적인 관계 안에서 자신감을 쌓아가고 있음',
      support: '안정적인 애착을 바탕으로 개별 반응에 세심하게 응답하고, 또래 곁에서 함께 있는 경험을 편안하게 만들어 줌',
      home: '아이의 몸짓과 옹알이에 말로 반응해 주시면 언어의 씨앗이 자랍니다',
      m: {
        body: '기고 잡고 서기 등 대근육이 활발히 발달하고, 손으로 잡고 옮기는 소근육 조절이 자라고 있음',
        comm: '옹알이와 표정, 몸짓으로 자신의 욕구를 표현하고 교사의 말소리에 반응함',
        social: '친숙한 교사와 보호자에게 애착을 형성하고, 또래 곁에서 같은 공간을 편안히 지냄',
        art: '소리와 색, 촉감에 반응하며 몸을 흔들어 즐거움을 표현함',
        nature: '손과 입으로 사물의 질감과 성질을 탐색하며 세상을 알아감'
      }
    },
    '1': {
      title: '만 1세',
      line: '걷기 시작하며 세상으로 한 걸음 나아가는 시기',
      trait: '걷기 시작하며 세상으로 한 걸음 더 나아가는 시기로, 호기심을 따라 적극적으로 탐색하고 어른의 행동과 말을 모방함',
      plays: ['걷고 달리기 놀이', '모방 놀이', '그림책 보기', '감각 통 탐색'],
      defObs: '교실을 걸어 다니며 놀잇감을 하나씩 집어 들고 흔들어 소리를 내봄',
      defWarm: '교실을 걸어 다니며 놀잇감을 하나씩 집어 들고 흔들어 소리를 냈어요',
      defMean: '걷고 만지며 세상을 탐색하는 가운데 스스로 해보려는 마음과 표현이 함께 자라고 있음',
      support: '안전한 환경 안에서 마음껏 걸어 보고 만져 볼 수 있게 하고, 아이의 몸짓과 말을 교사가 한 문장으로 받아 줌',
      home: '걷고 싶은 만큼 걸을 수 있게 기다려 주시면 자신감이 자랍니다',
      m: {
        body: '걷고 달리며 몸을 자유롭게 움직이고, 작은 것을 집는 조작 능력이 자라고 있음',
        comm: '한두 단어와 몸짓으로 뜻을 전하고, 교사의 말을 따라 되뇌며 아는 낱말이 늘고 있음',
        social: '또래에게 관심을 보이며 같은 놀이를 나란히 하고, 어른의 반응을 살펴 행동을 조절함',
        art: '색과 소리에 반응해 끼적이기와 몸짓으로 표현을 시작함',
        nature: '주변 사물과 자연물을 손으로 만지고 살피며 탐색함'
      }
    },
    '2': {
      title: '만 2세',
      line: '자율성과 자기 주장이 자라는 시기',
      trait: '자신의 뜻을 세우고 "내 거야"처럼 주장하며 자율성이 자라는 시기로, 상징놀이가 시작되고 또래에게 관심이 넓어짐',
      plays: ['역할놀이', '블록 쌓기', '물감 놀이', '모래·물 놀이'],
      defObs: '블록을 몇 개 쌓고 무너뜨리기를 반복하며 까르르 웃음을 터뜨림',
      defWarm: '블록을 몇 개 쌓고 무너뜨리기를 반복하며 까르르 웃었어요',
      defMean: '자신의 뜻을 세워 놀이를 이끌어 보며 자기조절력과 또래 관계의 기초를 함께 세우고 있음',
      support: '하고 싶은 마음을 존중하면서 안전한 경계를 함께 정해 주고, 갈등 상황에서 감정을 말로 표현하도록 도움',
      home: '"내가 할래" 하는 순간을 충분히 기다려 주세요',
      m: {
        body: '걷고 뛰고 오르내리는 대근육 움직임이 안정되고, 쌓고 끼우는 소근육 힘이 자라고 있음',
        comm: '두세 단어의 짧은 문장으로 말하고, 그림책의 장면을 기억해 질문에 반응함',
        social: '자기 주장이 뚜렷해지고, 또래와의 갈등 속에서 양보와 차례를 조금씩 익혀 감',
        art: '색과 질감을 탐색하며 끼적이기와 손바닥 찍기로 표현을 즐김',
        nature: '사물의 크기와 모양을 비교하고 자연물에 관심을 가지고 관찰함'
      }
    },
    '3': {
      title: '만 3세',
      line: '질문과 상상이 자라는 시기',
      trait: '질문이 많아지고 상상과 역할놀이가 풍부해지는 시기로, 친구와 함께 놀이를 꾸려가며 규칙과 차례를 익힘',
      plays: ['역할놀이', '이야기 꾸미기', '블록 구성 놀이', '바깥 신체놀이'],
      defObs: '친구와 역할을 정해 놀이를 시작하고, 교사에게 "같이 해요"라고 말하며 놀이에 초대함',
      defWarm: '친구와 역할을 정해 놀이를 시작하고, 선생님을 놀이에 초대했어요',
      defMean: '질문하고 상상하며 놀이를 꾸려가는 가운데 언어와 사회적 관계가 함께 자라고 있음',
      support: '아이의 질문과 제안을 놀이로 이어 주고, 친구와 의견이 다를 때 스스로 방법을 찾도록 기다려 줌',
      home: '아이의 질문에 함께 답을 찾아보는 시간을 만들어 주세요',
      m: {
        body: '달리고 뛰어오르는 힘이 커지고, 가위질과 그리기 등 정교한 손 조작이 가능해지고 있음',
        comm: '자신의 생각을 여러 문장으로 이어 말하고, 이야기의 흐름을 이해해 다시 말할 수 있음',
        social: '친구와 역할을 나누어 함께 놀이하고, 규칙과 차례를 지키려는 모습이 나타남',
        art: '자신의 경험을 그림과 소리, 몸짓으로 표현하고 작품에 의미를 부여함',
        nature: '궁금한 것을 질문하고 원인을 추측하며 탐구하는 태도가 자라고 있음'
      }
    },
    'mix45': {
      title: '만 4·5세 혼합',
      line: '형님과 동생이 함께 자라는 시기',
      trait: '형님과 동생이 함께 생활하며 배려와 모방이 자연스럽게 일어나는 시기로, 계획을 세워 놀이를 이끌고 친구와 협력하는 힘이 자람',
      plays: ['프로젝트 놀이', '역할놀이', '바깥 신체놀이', '구성 놀이'],
      defObs: '형님의 놀이를 지켜보다가 동생에게 놀잇감을 건네며 함께 놀이를 시작함',
      defWarm: '형님의 놀이를 지켜보다가 동생에게 놀잇감을 건네며 함께 놀이를 시작했어요',
      defMean: '형님과 동생이 서로를 배우며 협력하는 힘과 배려하는 마음이 함께 자라고 있음',
      support: '형님에게는 놀이를 이끄는 경험을, 동생에게는 따라 해 볼 기회를 주며 서로의 속도를 인정해 줌',
      home: '동생이나 가족을 챙기는 경험을 격려해 주세요',
      m: {
        body: '달리기와 오르기 등 대근육이 안정되고, 가위·젓가락 등 정교한 조작이 가능해지고 있음',
        comm: '자신의 생각을 여러 문장으로 설명하고, 이야기를 꾸며 말하며 글자에 관심을 보임',
        social: '역할과 규칙을 정해 함께 놀이하고, 동생을 돕거나 양보하는 모습이 나타남',
        art: '계획을 세워 만들고, 자신의 작품을 친구에게 설명하며 감상함',
        nature: '가설을 세우고 실험하며 결과를 비교하는 탐구가 가능해지고 있음'
      }
    },
    'mix': {
      title: '혼합반',
      line: '연령이 다른 친구들이 서로를 배우는 시기',
      trait: '연령이 다른 친구들이 한 공간에서 생활하며 서로를 모방하고 기다리는 시기로, 개별 발달 속도에 맞춘 지원이 함께 이루어짐',
      plays: ['함께하는 역할놀이', '블록 구성 놀이', '바깥 신체놀이', '그림책 함께 보기'],
      defObs: '연령이 다른 친구들이 각자의 놀이를 하다가 한자리에 모여 같은 놀잇감을 나누어 가짐',
      defWarm: '연령이 다른 친구들이 각자의 놀이를 하다가 한자리에 모여 놀잇감을 나누어 가졌어요',
      defMean: '연령이 다른 친구들이 서로를 모방하고 기다리며 각자의 속도로 자라고 있음',
      support: '놀이 수준이 다른 아이들이 함께할 수 있는 공통 놀잇감을 마련하고, 어린 친구에게는 교사가 곁에서 언어를 붙여 줌',
      home: '나이 차이가 있는 가족·친구와 어울리는 경험을 만들어 주세요',
      m: {
        body: '연령에 따라 기기·걷기·달리기 등 대근육 발달의 폭이 넓고, 각자의 속도로 조절력이 자라고 있음',
        comm: '몸짓과 단어, 문장 등 각자의 방식으로 뜻을 전하며 서로의 말에 반응함',
        social: '어린 친구를 돕거나 형님의 놀이를 따라 하며 관계의 폭을 넓혀 감',
        art: '연령에 맞는 재료로 표현하고, 서로의 작품을 바라보며 자극을 주고받음',
        nature: '주변 자연물에 관심을 갖고 연령에 맞는 방식으로 탐색함'
      }
    }
  };

  /* ---------------- 키워드(관찰 소재) ---------------- */
  var CHIPS = {
    blk: {
      label: '블록 놀이', short: '블록으로 탑 쌓기', area: '신체운동·건강',
      ob: '블록을 하나씩 쌓아 올리다가 탑이 높아지자 숨을 죽이며 마지막 블록을 조심스럽게 올려놓음',
      warm: '블록을 하나씩 쌓아 올리다가 탑이 높아지자 마지막 블록을 조심조심 올려놓았어요',
      mean: '눈과 손을 맞추어 조절하는 힘과 균형 감각이 자라고 있으며, 결과를 예측하고 끝까지 해내는 자기조절력이 함께 자라고 있음',
      sup: '다양한 크기의 블록과 넓은 바닥을 제공하고, 무너졌을 때 함께 다시 세우며 끝까지 해보는 경험을 겹쳐 주심',
      home: '블록이나 상자로 마음껏 쌓아볼 수 있게 해주세요',
      panel: '블록으로 나만의 세상을 만들었어요'
    },
    role: {
      label: '역할놀이', short: '엄마·아빠 놀이', area: '사회관계',
      ob: '인형을 안고 토닥이며 "아가 잘 자"라고 말하고, 친구에게 밥을 먹이는 시늉을 함',
      warm: '인형을 안고 토닥이며 "아가 잘 자"라고 말하고, 친구에게 밥을 먹여 주었어요',
      mean: '일상의 경험을 상징으로 표현하며 언어와 사회적 관계를 함께 익히고 있음',
      sup: '역할 소품과 배경을 넓혀 놀이가 이어지도록 돕고, 친구의 역할 제안을 받아들이는 경험을 격려함',
      home: '해본 역할놀이 이야기를 아이에게 물어봐 주세요',
      panel: '우리 집 사람이 되어 보았어요'
    },
    out: {
      label: '바깥놀이', short: '마당에서 달리기', area: '신체운동·건강',
      ob: '바깥으로 나가자마자 마당을 힘껏 달리고, 그네와 미끄럼틀을 오르내리며 몸을 마음껏 움직임',
      warm: '바깥으로 나가자마자 마당을 힘껏 달리고, 그네와 미끄럼틀을 오르내리며 신나게 놀았어요',
      mean: '대근육이 활발히 발달하고 있으며, 몸으로 세상을 탐색하는 즐거움을 느끼고 있음',
      sup: '날씨와 안전을 살펴 충분히 뛰어놀 시간을 마련하고, 놀이 방법을 미리 알려 스스로 몸을 조절하도록 도움',
      home: '가까운 공원에서 함께 걸어보시면 좋겠습니다',
      panel: '바깥에서 마음껏 달렸어요'
    },
    art: {
      label: '미술 표현', short: '물감으로 표현하기', area: '예술경험',
      ob: '물감을 손바닥에 묻혀 종이 위에 찍어보고, 색이 섞여 번지는 모습을 한참 들여다봄',
      warm: '물감을 손바닥에 묻혀 종이에 찍어보고, 색이 섞이는 모습을 한참 바라보았어요',
      mean: '색과 질감을 감각으로 받아들이고, 자신의 느낌을 표현하는 즐거움을 경험하고 있음',
      sup: '다양한 도구와 색을 준비하되 결과보다 과정을 존중하고, 작품을 게시해 표현을 인정해 줌',
      home: '크레파스와 종이를 자유롭게 쓸 수 있게 해주세요',
      panel: '손끝으로 색을 만났어요'
    },
    book: {
      label: '그림책 보기', short: '그림책 읽기', area: '의사소통',
      ob: '그림책의 그림을 손가락으로 가리키며 "이거 뭐야?" 하고 묻고, 다음 장면을 예상해 말함',
      warm: '그림책 그림을 손가락으로 가리키며 "이거 뭐야?" 하고 묻고, 다음 장면을 예상해 말했어요',
      mean: '이야기의 흐름을 기억하고 자신의 생각을 말로 표현하는 힘이 자라고 있음',
      sup: '같은 책을 반복해 읽으며 예측과 질문을 격려하고, 아이의 말을 한 문장 더 늘려 되돌려 줌',
      home: '잠들기 전 짧게라도 책을 읽어주세요',
      panel: '그림책 속에서 이야기를 만났어요'
    },
    peer: {
      label: '또래와 놀이', short: '친구와 함께 놀이', area: '사회관계',
      ob: '친구 옆으로 다가가 놀잇감을 하나 건네고, 같은 놀이를 나란히 이어감',
      warm: '친구 옆으로 다가가 놀잇감을 건네고, 같은 놀이를 함께 이어갔어요',
      mean: '또래에게 관심을 두고 관계를 시작하는 사회적 기술이 자라고 있음',
      sup: '친구의 마음을 말로 표현하도록 도와주고, 함께 놀이한 장면을 구체적으로 칭찬함',
      home: '오늘 함께 놀았던 친구 이야기를 물어봐 주세요',
      panel: '친구와 손잡고 놀았어요'
    },
    talk: {
      label: '말로 표현하기', short: '생각 말하기', area: '의사소통',
      ob: '하고 싶은 이야기를 짧은 문장으로 이어 말하고, 교사가 되물으면 다시 설명함',
      warm: '하고 싶은 이야기를 짧은 문장으로 이어서 말하고, 다시 물어보면 자세히 설명했어요',
      mean: '낱말이 늘고 문장 구조가 안정되며, 자신의 생각을 전달하는 힘이 커지고 있음',
      sup: '아이의 말을 끝까지 듣고 한 문장 더 늘려 되돌려 주며, 새로운 낱말을 만날 기회를 마련함',
      home: '오늘 있었던 일을 아이가 말로 풀어보게 해주세요',
      panel: '내 생각을 말로 전했어요'
    },
    nature: {
      label: '자연 탐색', short: '산책과 자연물', area: '자연탐구',
      ob: '산책길에서 떨어진 나뭇잎을 주워 색과 모양을 살피고, 주머니에 고이 넣어둠',
      warm: '산책길에서 떨어진 나뭇잎을 주워 색과 모양을 살피고 주머니에 고이 넣어두었어요',
      mean: '주변 자연에 관심을 갖고 관찰하고 비교하는 탐구 태도가 자라고 있음',
      sup: '계절의 변화를 함께 느끼고, 아이가 발견한 것을 함께 이야기 나누며 기록으로 남김',
      home: '산책하며 나뭇잎이나 돌멩이를 모아보세요',
      panel: '계절을 주머니에 담았어요'
    },
    sense: {
      label: '감각 놀이', short: '물·모래 놀이', area: '자연탐구',
      ob: '물과 모래를 손으로 퍼보고 흘려보내며 손의 감촉과 나는 소리에 집중함',
      warm: '물과 모래를 손으로 퍼보고 흘려보내며 감촉과 소리를 한참 즐겼어요',
      mean: '감각을 통해 물질의 성질을 이해하고 탐구의 기초를 쌓고 있음',
      sup: '충분히 반복할 수 있도록 시간과 재료를 넉넉히 주고, 변화를 말로 함께 표현해 줌',
      home: '물놀이와 모래놀이를 마음껏 하게 해주세요',
      panel: '손끝으로 탐구했어요'
    },
    music: {
      label: '노래·음률', short: '노래와 악기', area: '예술경험',
      ob: '노래에 맞춰 몸을 흔들고, 악기를 두드려 리듬을 흉내 냄',
      warm: '노래에 맞춰 몸을 흔들고, 악기를 두드려 리듬을 따라 했어요',
      mean: '소리와 리듬을 듣고 몸으로 반응하며 표현의 즐거움을 느끼고 있음',
      sup: '다양한 악기와 노래를 제공하고, 아이의 몸짓을 음악으로 받아 반응해 줌',
      home: '좋아하는 노래를 함께 불러 주세요',
      panel: '노래에 몸을 맡겼어요'
    },
    share: {
      label: '나눔·배려', short: '놀잇감 나누기', area: '사회관계',
      ob: '친구가 놀잇감을 달라고 하자 잠시 망설이다가 건네주고, 웃는 친구를 보며 함께 웃음',
      warm: '친구가 놀잇감을 달라고 하자 잠시 망설이다가 건네주고, 함께 웃었어요',
      mean: '소유와 나눔 사이에서 마음을 조율하며 타인의 마음을 헤아리는 힘이 자라고 있음',
      sup: '나눔을 강요하지 않고 아이의 선택을 존중하며, 나눈 뒤의 기분을 함께 이야기함',
      home: '가족과 물건을 나누는 경험을 격려해 주세요',
      panel: '나누는 마음이 자랐어요'
    },
    self: {
      label: '스스로 하기', short: '혼자 해보기', area: '신체운동·건강',
      ob: '양말을 신어보려고 발을 넣었다 빼며 여러 번 스스로 시도함',
      warm: '양말을 신어보려고 발을 넣었다 빼며 여러 번 스스로 해보았어요',
      mean: '자신의 몸을 조절하고 스스로 해내는 성취감을 쌓아가고 있음',
      sup: '시간을 넉넉히 주고 서툴러도 끝까지 해볼 수 있도록 옆에서 기다려 줌',
      home: '옷 입고 벗기를 스스로 해볼 수 있게 도와주세요',
      panel: '혼자 해냈어요'
    },
    meal: {
      label: '식사', short: '점심 먹기', area: '신체운동·건강',
      ob: '숟가락을 스스로 들어 반찬을 골라 먹고, 좋아하는 반찬은 한 번 더 받아 먹음',
      warm: '숟가락을 스스로 들어 반찬을 골라 먹고, 좋아하는 반찬은 한 번 더 받아 먹었어요',
      mean: '식습관이 안정되고 음식에 대한 긍정적인 경험이 쌓이고 있음',
      sup: '처음 보는 음식은 작은 양부터 부담 없이 경험하게 하고, 즐겁게 먹는 분위기를 만듦',
      home: '새로운 음식을 작은 양으로 권해 주세요',
      panel: '맛있게 먹었어요'
    },
    nap: {
      label: '낮잠·휴식', short: '낮잠 자기', area: '신체운동·건강',
      ob: '이불을 스스로 펴고 눕더니 몇 분 만에 편안하게 잠이 듦',
      warm: '이불을 스스로 펴고 누워서 몇 분 만에 편안하게 잠이 들었어요',
      mean: '일과의 흐름을 예측하고 몸의 신호를 조절하는 힘이 자라고 있음',
      sup: '잠들기 전 조용한 분위기와 개별 이불을 유지하고, 잠에서 깬 뒤 충분히 쉬도록 함',
      home: '주말에도 낮잠 시간을 비슷하게 지켜 주세요',
      panel: '푹 쉬었어요'
    },
    toilet: {
      label: '화장실·생활습관', short: '스스로 화장실 가기', area: '신체운동·건강',
      ob: '"쉬 마려워요"라고 말하고 스스로 화장실에 가서 옷을 내림',
      warm: '"쉬 마려워요"라고 말하고 스스로 화장실에 가서 옷을 내렸어요',
      mean: '몸의 신호를 알아차리고 스스로 해내는 생활 습관이 자리 잡고 있음',
      sup: '실수해도 괜찮다는 안정감을 주고, 해낸 과정을 구체적으로 칭찬함',
      home: '같은 순서로 기다려 주세요',
      panel: '스스로 해냈어요'
    },
    rule: {
      label: '규칙·차례', short: '차례 지키기', area: '사회관계',
      ob: '차례를 기다리며 친구의 놀이를 지켜보고, 자기 차례가 되자 자리에서 일어남',
      warm: '차례를 기다리며 친구 놀이를 지켜보고, 자기 차례가 되자 씩씩하게 나아갔어요',
      mean: '규칙의 필요를 이해하고 욕구를 조절하는 힘이 자라고 있음',
      sup: '규칙을 아이들과 함께 정하고, 기다린 시간을 구체적으로 인정해 줌',
      home: '간단한 차례 놀이를 함께 해보세요',
      panel: '차례를 기다렸어요'
    },
    focus: {
      label: '집중·몰입', short: '한 가지에 몰입하기', area: '의사소통',
      ob: '한 가지 놀이에 20분 넘게 집중하며 같은 동작을 반복해 시도함',
      warm: '한 가지 놀이에 20분 넘게 집중하며 같은 동작을 여러 번 시도했어요',
      mean: '스스로 목표를 세우고 집중을 유지하는 힘이 자라고 있음',
      sup: '놀이를 방해하지 않고 지켜보며 충분한 시간과 공간을 보장함',
      home: '아이가 몰입할 때는 잠시 기다려 주세요',
      panel: '깊이 몰입했어요'
    },
    help: {
      label: '도움 주고받기', short: '서로 돕기', area: '사회관계',
      ob: '친구가 무거운 상자를 들지 못하자 옆에서 함께 밀어줌',
      warm: '친구가 무거운 상자를 들지 못하자 옆에서 함께 밀어주었어요',
      mean: '타인의 필요를 알아차리고 돕는 친사회적 행동이 나타나고 있음',
      sup: '도움을 주고받은 상황을 함께 이야기하고, 고마움을 말로 표현하는 경험을 마련함',
      home: '집안일을 함께 하며 도움을 주고받아 보세요',
      panel: '함께 힘을 모았어요'
    },
    question: {
      label: '질문·탐구', short: '궁금한 것 묻기', area: '자연탐구',
      ob: '"왜?"라는 질문을 이어가고, 교사의 대답에 다시 질문을 덧붙임',
      warm: '"왜?"라는 질문을 이어가고, 대답을 듣고 나서 또 물어보았어요',
      mean: '인과관계에 관심을 갖고 세상을 이해하려는 탐구심이 커지고 있음',
      sup: '정답을 주기보다 함께 찾아보는 경험을 마련하고, 질문을 놀이로 이어 줌',
      home: '아이의 질문에 함께 답을 찾아보세요',
      panel: '궁금한 것을 끝까지 물었어요'
    },
    emotion: {
      label: '감정 표현', short: '마음 말하기', area: '사회관계',
      ob: '친구가 놀잇감을 가져가자 울먹이며 "내 거야"라고 말하고, 교사가 안아주자 서서히 진정됨',
      warm: '친구가 놀잇감을 가져가자 "내 거야"라고 말했고, 안아주자 서서히 마음을 가라앉혔어요',
      mean: '자신의 감정을 알아차리고 표현하며 조절해 가는 첫걸음을 내딛고 있음',
      sup: '감정에 이름을 붙여 주고, 표현해도 괜찮다는 것을 알려 준 뒤 대안을 함께 찾음',
      home: '감정 낱말을 자주 써 주세요',
      panel: '내 마음을 말로 표현했어요'
    },
    number: {
      label: '수·비교', short: '숫자 세기', area: '자연탐구',
      ob: '블록의 수를 하나씩 세어 보고, 큰 것과 작은 것을 나누어 놓음',
      warm: '블록의 수를 하나씩 세어 보고, 큰 것과 작은 것을 나누어 보았어요',
      mean: '수량과 크기를 비교하는 수 개념이 형성되고 있음',
      sup: '일상 속에서 세기와 비교를 자연스럽게 경험하게 하고, 놀이 속에서 수를 활용하도록 도움',
      home: '계단을 오르며 숫자를 세어 보세요',
      panel: '숫자와 친해졌어요'
    },
    safe: {
      label: '안전·건강', short: '안전하게 놀기', area: '신체운동·건강',
      ob: '미끄럼틀 앞에서 줄을 서고, 손잡이를 잡고 천천히 오르내림',
      warm: '미끄럼틀 앞에서 줄을 서고, 손잡이를 잡고 천천히 올라갔어요',
      mean: '안전한 놀이 방법을 기억하고 스스로 몸을 지키는 힘이 자라고 있음',
      sup: '놀이 전에 안전 약속을 짚어 주고, 지킨 행동을 구체적으로 인정함',
      home: '안전한 놀이 방법을 함께 이야기해 주세요',
      panel: '안전하게 놀았어요'
    },
    recycle: {
      label: '환경·재활용', short: '분리배출과 만들기', area: '자연탐구',
      ob: '우유팩을 씻어 말리는 자리에 스스로 가져다 놓음',
      warm: '우유팩을 씻어 말리는 자리에 스스로 가져다 놓았어요',
      mean: '환경을 아끼는 태도와 분류하는 개념을 함께 익히고 있음',
      sup: '재활용하는 까닭을 함께 이야기하고, 모은 재료로 놀잇감을 만들어 봄',
      home: '분리배출을 함께 해주세요',
      panel: '지구를 아꼈어요'
    },
    conflict: {
      label: '또래 갈등', short: '양보와 조율', area: '사회관계',
      ob: '같은 놀잇감을 두고 친구와 서로 잡아당기다가, 교사의 중재로 번갈아 사용함',
      warm: '같은 놀잇감을 두고 친구와 잡아당기다가, 번갈아 쓰기로 하고 함께 놀았어요',
      mean: '자신의 욕구를 표현하는 힘과 함께, 조율하는 방법을 배워가고 있음',
      sup: '중재할 때 양쪽의 마음을 모두 말로 짚어 주고, 스스로 방법을 찾도록 기다려 줌',
      home: '다툰 일을 함께 이야기해 주세요',
      panel: '양보하는 법을 배웠어요'
    },
    separ: {
      label: '분리불안', short: '엄마 아빠 그리움', area: '사회관계',
      ob: '등원 직후 보호자를 찾으며 울다가, 교사의 품에서 서서히 진정됨',
      warm: '아침에 엄마가 보고 싶어 잠시 울었지만, 안아주니 곧 마음을 가라앉히고 놀이에 들어갔어요',
      mean: '애착 대상과의 분리를 견디며 안정감을 스스로 회복하는 힘이 자라고 있음',
      sup: '등원 시간을 일정하게 하고, 헤어질 때 짧고 분명하게 인사하며 교사가 곁에 있음을 알려 줌',
      home: '헤어질 때는 짧게 안아주고 분명히 말해 주세요',
      panel: '스스로 마음을 다독였어요'
    },
    picky: {
      label: '편식·새 음식', short: '새로운 음식 만나기', area: '신체운동·건강',
      ob: '처음 보는 반찬을 보고 고개를 젓다가, 교사가 작은 조각을 권하자 냄새를 맡아봄',
      warm: '처음 보는 반찬을 보고 고개를 저었지만, 작은 조각을 냄새 맡아 보고는 한입 먹어보았어요',
      mean: '새로운 음식에 대한 경계와 호기심이 함께 나타나고 있음',
      sup: '먹는 양을 강요하지 않고, 작은 양으로 반복해 경험하게 하며 먹은 만큼 인정해 줌',
      home: '새 음식은 작은 양으로 몇 번 반복해 권해 주세요',
      panel: '한입 용기를 냈어요'
    },
    dropoff: {
      label: '아침 등원', short: '아침 등원', area: '사회관계',
      ob: '문 앞에서 잠시 망설이다가 교사 손을 잡고 교실로 들어와 놀이를 찾음',
      warm: '문 앞에서 잠시 망설이다가 손을 잡고 교실로 들어와 좋아하는 놀이를 찾았어요',
      mean: '낯선 아침의 긴장을 스스로 조절하며 하루를 시작하는 힘이 자라고 있음',
      sup: '아침에 아이가 좋아하는 놀이를 미리 준비해 두고, 등원 인사를 천천히 나눔',
      home: '아침에는 조금 여유 있게 나설 수 있도록 도와주세요',
      panel: '오늘도 씩씩하게 등원했어요'
    }
  };

  var AREAS = ['신체운동·건강', '의사소통', '사회관계', '예술경험', '자연탐구'];

  /* ---------------- 11개 도구 ---------------- */
  var TOOLS = [
    {
      id: 'obs', no: 1, ico: '🔍', name: '관찰일지',
      desc: '놀이와 일상 속 영유아의 성장 기록',
      chips: ['blk', 'role', 'out', 'art', 'book', 'peer', 'talk', 'nature', 'sense', 'focus', 'emotion', 'conflict', 'picky'],
      build: buildObs
    },
    {
      id: 'daily', no: 2, ico: '📝', name: '일일 보육평가',
      desc: '하루의 놀이, 교사 지원 및 다음 놀이 계획',
      chips: ['blk', 'role', 'out', 'book', 'peer', 'music', 'sense', 'art', 'meal', 'nap', 'rule', 'safe'],
      build: buildDaily
    },
    {
      id: 'weekly', no: 3, ico: '📅', name: '주간보육일지',
      desc: '한 주의 계획과 평가를 한 장에',
      extra: { key: 'kind', label: '운영 구분', options: ['일반반', '구분반'] },
      chips: ['blk', 'role', 'out', 'art', 'book', 'nature', 'music', 'number', 'recycle', 'safe'],
      build: buildWeekly
    },
    {
      id: 'mixed', no: 4, ico: '🧺', name: '혼합반 주간일지',
      desc: '연령별 특성을 반영한 혼합반 기록',
      extra: { key: 'kind', label: '연령 구성', options: ['만0·1세 중심', '만1·2세 중심', '만3~5세 중심'] },
      chips: ['blk', 'role', 'out', 'book', 'peer', 'help', 'share', 'sense', 'music'],
      build: buildMixed
    },
    {
      id: 'dev', no: 5, ico: '🌈', name: '영유아 발달평가',
      desc: '다섯 영역의 발달과 성장 평가',
      extra: { key: 'term', label: '평가 시기', options: ['1학기', '2학기', '연간'] },
      chips: ['out', 'talk', 'peer', 'art', 'nature', 'self', 'emotion', 'number', 'music', 'question', 'rule', 'meal'],
      build: buildDev
    },
    {
      id: 'infant', no: 6, ico: '🍼', name: '영아반 알림장',
      desc: '영아의 하루를 따뜻하게 전하는 소통글',
      chips: ['meal', 'nap', 'sense', 'blk', 'book', 'emotion', 'self', 'toilet', 'peer', 'separ', 'dropoff'],
      build: buildInfant
    },
    {
      id: 'child', no: 7, ico: '✏️', name: '유아반 알림장',
      desc: '유아의 놀이와 성장을 다룬 알림글',
      chips: ['role', 'blk', 'art', 'book', 'out', 'peer', 'rule', 'question', 'talk', 'help', 'music'],
      build: buildChild
    },
    {
      id: 'consult', no: 8, ico: '💬', name: '부모상담',
      desc: '영역별 질문과 답변, 종합의견과 가정 협력',
      extra: { key: 'way', label: '상담 형태', options: ['대면', '전화', '비대면'] },
      chips: ['peer', 'talk', 'emotion', 'self', 'meal', 'nap', 'rule', 'out', 'focus', 'book', 'conflict'],
      build: buildConsult
    },
    {
      id: 'adapt', no: 9, ico: '🌱', name: '신입원아 적응일지',
      desc: '새로운 환경에서의 적응 과정 기록',
      extra: { key: 'stage', label: '적응 단계', options: ['1단계 · 보호자 동반', '2단계 · 오전', '3단계 · 점심', '4단계 · 낮잠', '5단계 · 종일반'] },
      chips: ['separ', 'emotion', 'meal', 'nap', 'peer', 'self', 'sense', 'toilet', 'book', 'dropoff'],
      build: buildAdapt
    },
    {
      id: 'review', no: 10, ico: '🔁', name: '보육과정 운영평가',
      desc: '주간을 바탕으로 한 주의 운영 돌아보기',
      chips: ['blk', 'role', 'out', 'book', 'nature', 'music', 'number', 'recycle', 'safe', 'art'],
      build: buildReview
    },
    {
      id: 'panel', no: 11, ico: '🖼️', name: '놀이패널 문구 만들기',
      desc: '주제와 놀이의 내용을 부모님께 전하는 글',
      extra: { key: 'place', label: '게시 위치', options: ['교실 문', '복도', '놀이 영역', '현관'] },
      chips: ['blk', 'role', 'nature', 'sense', 'art', 'music', 'out', 'number', 'recycle', 'book'],
      build: buildPanel
    }
  ];

  /* ============================================================
     공통 도우미
     ============================================================ */
  function J(word, kind) {
    var s = String(word == null ? '' : word).trim();
    if (!s) return '';
    var code = s.charCodeAt(s.length - 1);
    var last = 0;
    if (code >= 0xAC00 && code <= 0xD7A3) last = (code - 0xAC00) % 28;
    var hasFinal = last !== 0;
    switch (kind) {
      case 'eun': return hasFinal ? '은' : '는';
      case 'i':   return hasFinal ? '이' : '가';
      case 'eul': return hasFinal ? '을' : '를';
      case 'wa':  return hasFinal ? '과' : '와';
      case 'a':   return hasFinal ? '아' : '야';
      case 'ro':  return (hasFinal && last !== 8) ? '으로' : '로';
      default: return '';
    }
  }
  function pick(arr, n) {
    if (!arr || !arr.length) return '';
    var i = ((n % arr.length) + arr.length) % arr.length;
    return arr[i];
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function toDate(iso) {
    var p = String(iso || todayISO()).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function longDate(iso) {
    var d = toDate(iso);
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEKNAME[d.getDay()] + ')';
  }
  function shortDate(iso) {
    var d = toDate(iso);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEKNAME[d.getDay()] + ')';
  }
  function weekRange(iso) {
    var d = toDate(iso);
    var day = d.getDay();               // 0=일
    var diffToMon = (day === 0 ? -6 : 1 - day);
    var mon = new Date(d.getTime());
    mon.setDate(d.getDate() + diffToMon);
    var fri = new Date(mon.getTime());
    fri.setDate(mon.getDate() + 4);
    return {
      start: mon, end: fri,
      text: (mon.getMonth() + 1) + '월 ' + mon.getDate() + '일 ~ ' + (fri.getMonth() + 1) + '월 ' + fri.getDate() + '일'
    };
  }
  function monthOf(iso) { return toDate(iso).getMonth() + 1; }

  /* ============================================================
     문장 조립 도우미
     ============================================================ */
  function who(c) { return c.kid || 'OO'; }

  /* '~놀이'가 이미 들어간 말에 '놀이'를 또 붙이지 않도록 */
  function LP(label) { return /놀이$/.test(label) ? label : label + ' 놀이'; }
  function playNP(p) { return p; }

  /* '~올려놓음' → '~올려놓는' (관형형으로 바꿔 뒤 문장과 잇기) */
  function mod(ob) {
    var s = String(ob || '').trim();
    if (!s) return '';
    var code = s.charCodeAt(s.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      var idx = code - 0xAC00;
      if (idx % 28 === 16) { /* 종성이 ㅁ */
        return s.slice(0, -1) + String.fromCharCode(code - 16) + '는';
      }
    }
    return s;
  }

  function areaKeyOf(area) {
    return ({ '신체운동·건강': 'body', '의사소통': 'comm', '사회관계': 'social', '예술경험': 'art', '자연탐구': 'nature' })[area] || 'body';
  }

  var AREA_SUP = {
    '신체운동·건강': '대근육과 소근육을 고루 쓸 수 있는 놀이를 마련하고 스스로 해보는 경험을 격려하고 있음',
    '의사소통': '아이의 말을 끝까지 듣고 한 문장 더 늘려 되돌려 주며 그림책과 이야기로 낱말을 넓혀 주고 있음',
    '사회관계': '친구와 함께하는 놀이를 자주 마련하고 갈등이 생길 때 감정을 말로 표현하도록 돕고 있음',
    '예술경험': '다양한 재료와 악기를 준비해 아이의 표현을 있는 그대로 인정해 주고 있음',
    '자연탐구': '아이의 질문을 함께 따라가며 관찰하고 비교해 보는 경험을 마련하고 있음'
  };

  function nextPlayLine(c, n) {
    var p = pick(c.age.plays, n || 0);
    return '다음 시간에는 ' + p + J(p, 'eul') + ' 경험하며 놀이를 이어갈 수 있도록 지원할 계획임.';
  }

  function defaultChipList(c) {
    var p = c.age.plays[0];
    return [{
      label: p, short: p,
      ob: c.age.defObs, warm: c.age.defWarm, mean: c.age.defMean,
      sup: c.age.support, home: c.age.home, panel: p, area: '신체운동·건강'
    }];
  }

  function fmtSection(h, lines) { return { h: h, p: lines.filter(function (x) { return x && String(x).trim(); }) }; }

  function banMeta(c) {
    return c.ban.label + (c.ban.label === c.age.title ? '' : ' (' + c.age.title + ')');
  }

  function homeLines(c, k) {
    var h = (k && k.home) || c.age.home;
    var out = ['가정에서도 ' + h + '.'];
    if (c.age.home !== h) out.push(c.age.home + '.');
    return out;
  }

  /* 연령별 줄에 서로 다른 놀이를 배치할 때 쓰는 대체 이름 */
  function playLabel(c, n) { return c.chips[n] ? c.chips[n].label : playNP(pick(c.age.plays, n)); }

  function buildMeta(pairs) {
    return pairs.filter(function (p) { return p && p.v; });
  }

  /* ============================================================
     1. 관찰일지
     ============================================================ */
  function buildObs(c) {
    var name = who(c);
    var N = name + J(name, 'eun');
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var place = '자유놀이 시간 ' + c.ban.label + ' 교실';
    if (has(c, 'out')) place = c.ban.label + ' 바깥놀이터';
    if (has(c, 'sense')) place = c.ban.label + ' 감각놀이 영역';

    var body = [];
    body.push(place + '에서 ' + N + ' ' + ks[0].ob + '.');
    for (var i = 1; i < Math.min(ks.length, 3); i++) {
      body.push(pick(['이어서 ', '그 뒤 ', '한편 '], i + c.variant) + ks[i].ob + '.');
    }
    if (c.memo) body.push(memoLine(c.memo));

    var mean = [];
    mean.push('이 장면에서 ' + ks[0].mean + '.');
    if (ks[1]) mean.push('또한 ' + ks[1].mean + '.');
    mean.push(c.age.trait + '.');
    mean.push('이러한 모습은 ' + c.age.title + ' 아이들의 발달 특성과 잘 맞닿아 있음.');

    var support = [];
    support.push('교사는 ' + ks[0].sup + '.');
    if (ks[1]) support.push(ks[1].sup + '.');
    support.push(nextPlayLine(c, c.variant));

    var home = homeLines(c, ks[0]);

    return {
      title: '관찰일지',
      meta: buildMeta([
        { k: '관찰일시', v: longDate(c.date) },
        { k: '관찰대상', v: name + ' (' + c.ban.label + (c.ban.label === c.age.title ? '' : ' · ' + c.age.title) + ')' },
        { k: '관찰장소', v: place.replace('자유놀이 시간 ', '') },
        { k: '관찰자', v: c.ban.label + ' 담임교사' }
      ]),
      sections: [
        fmtSection('관찰 내용', body),
        fmtSection('발달적 의미', mean),
        fmtSection('지원 및 다음 놀이 계획', support),
        fmtSection('가정과의 연계', home)
      ]
    };
  }

  function has(c, id) { return c.chipIds.indexOf(id) >= 0; }

  /* 메모를 문장으로 자연스럽게 잇기 (이미 문장이면 그대로 살립니다) */
  function memoLine(t, warm) {
    var m = sentenceize(t);
    if (!m) return '';
    if (/(요|다|음|함|죠|까|네|지|임)$/.test(m)) return '이 밖에도 ' + m + '.';
    return '이 밖에도 ' + m + (warm ? ' 하는 모습이 있었어요.' : ' 하는 모습이 있었음.');
  }

  function sentenceize(t) {
    var s = String(t || '').trim().replace(/\s+/g, ' ').replace(/[.。]+$/, '');
    return s;
  }

  /* ============================================================
     2. 일일 보육평가
     ============================================================ */
  function buildDaily(c) {
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var k1 = ks[0], k2 = ks[1] || ks[0], k3 = ks[2] || ks[0];

    var flow = [
      '오늘 ' + c.ban.label + '에서는 아침 등원과 자유놀이로 하루를 열고, ' + k1.label + J(k1.label, 'eul') + ' 중심으로 놀이가 이어짐.',
      '오전에는 ' + k1.ob + '.',
      k2 !== k1 ? '점심과 낮잠 이후에는 ' + k2.ob + '.' : '',
      c.memo ? memoLine(c.memo) : ''
    ];

    var learn = [
      '영유아들은 ' + k1.mean + '.',
      '특히 ' + k3.short + ' 과정에서 스스로 시도하고 다시 해보는 모습이 두드러졌으며, 친구의 놀이에 관심을 보이며 함께하려는 태도가 늘어남.'
    ];

    var support = [
      '교사는 ' + k1.sup + '.',
      '놀이가 단절되지 않도록 시간과 공간을 넉넉히 마련하고, 갈등이 생길 때는 양쪽의 마음을 말로 짚어 주며 스스로 조율해 보도록 기다림.'
    ];

    var evaluate = [
      '· 잘된 점 — ' + k1.label + J(k1.label, 'eul') + ' 충분히 반복할 수 있도록 환경을 구성한 점, 아이들이 스스로 선택해 놀이를 이어간 점.',
      '· 아쉬운 점 — 오전 활동과 점심 시간이 겹치며 ' + k2.label + ' 시간이 짧아짐. 다음에는 놀이 시간을 조금 앞당겨 배치할 필요가 있음.'
    ];

    var next = [
      '내일은 ' + k2.label + J(k2.label, 'eul') + ' 확장해 ' + pick(['소그룹 활동', '이야기 나누기', '바깥놀이와 연계한 활동', '미술 표현 활동'], c.variant) + J(pick(['소그룹 활동', '이야기 나누기', '바깥놀이와 연계한 활동', '미술 표현 활동'], c.variant), 'ro') + ' 이어갈 계획임.',
      nextPlayLine(c, c.variant + 1)
    ];

    var home = ['오늘 있었던 일을 아이와 함께 이야기 나눠 주시고, 가정에서도 ' + (k1.home || c.age.home) + '.'];

    return {
      title: '일일 보육평가',
      meta: buildMeta([
        { k: '일시', v: longDate(c.date) },
        { k: '반', v: banMeta(c) },
        { k: '작성자', v: c.ban.label + ' 담임교사' },
        { k: '오늘의 주제', v: THEME[monthOf(c.date)] }
      ]),
      sections: [
        fmtSection('오늘의 놀이 흐름', flow),
        fmtSection('영유아의 배움과 반응', learn),
        fmtSection('교사의 지원', support),
        fmtSection('운영 평가', evaluate),
        fmtSection('내일의 놀이 계획', next),
        fmtSection('가정과의 연계', home)
      ]
    };
  }

  /* ============================================================
     3. 주간보육일지
     ============================================================ */
  function weekLines(c) {
    var ks = (c.chips.length ? c.chips : defaultChipList(c)).slice();
    while (ks.length < 5) {
      var nm = playNP(pick(c.age.plays, ks.length));
      ks.push({ label: nm, short: nm, panel: nm, ob: c.age.defObs, mean: c.age.defMean });
    }
    var theme = THEME[monthOf(c.date)];
    var days = ['월', '화', '수', '목', '금'];
    var out = [];
    for (var i = 0; i < 5; i++) {
      var k = ks[i % ks.length];
      var line;
      if (i === 0) {
        line = '· 월요일 — 「' + theme + '」 이야기 나누기로 한 주를 열고, ' + k.label + '에 관심을 가질 수 있도록 환경을 구성함';
      } else if (i === 1) {
        line = '· 화요일 — ' + k.label + ' 중심의 자유놀이와 ' + pick(['소그룹 미술 활동', '언어 활동', '탐색 활동', '음률 활동'], c.variant + i) + '을 함께 운영함';
      } else if (i === 2) {
        line = '· 수요일 — ' + k.short + '를 이어가며 바깥놀이로 몸을 충분히 움직임';
      } else if (i === 3) {
        line = '· 목요일 — ' + k.label + J(k.label, 'eul') + ' 확장해 친구와 역할을 나누어 함께 놀이함';
      } else {
        line = '· 금요일 — 한 주의 놀이를 돌아보고, 아이들이 좋아한 장면을 이야기로 나누며 주를 마무리함';
      }
      out.push(line);
    }
    return out;
  }

  function buildWeekly(c) {
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var kind = c.extra || '일반반';
    var wr = weekRange(c.date);

    var kA = ks[0], kB = ks[1];
    var goalLine = kB
      ? '목표는 ' + kA.label + J(kA.label, 'wa') + ' ' + kB.label + J(kB.label, 'eul') + ' 통해 스스로 탐색하고 친구와 함께 놀이하는 즐거움을 경험하는 것임.'
      : '목표는 ' + kA.label + J(kA.label, 'eul') + ' 통해 스스로 탐색하고 친구와 함께 놀이하는 즐거움을 경험하는 것임.';
    var goal = [
      '이번 주 ' + c.ban.label + '(' + c.age.title + ')은 「' + THEME[monthOf(c.date)] + '」을 주제로, ' + c.age.line + '에 맞추어 놀이와 생활을 운영함.',
      goalLine
    ];

    var env = [
      '교사는 ' + ks[0].sup + '.',
      '놀이 영역에는 ' + pick(['다양한 크기의 블록과 소품', '계절 자연물과 탐색 도구', '그림책과 언어 자료', '미술 재료와 도구'], c.variant) + '을 보충하여 아이들이 스스로 선택해 놀이할 수 있도록 구성함.'
    ];

    var review = [
      '· 잘된 점 — ' + LP(ks[0].label) + '가 주 중반까지 이어지며 아이들의 몰입이 깊어짐.',
      '· 아쉬운 점 — 주 초반 환경 구성이 늦어 ' + (ks[1] || ks[0]).label + ' 경험이 짧아짐. 월요일 준비 시간을 확보할 필요가 있음.',
      '· 다음 주 반영 — 아이들이 좋아한 놀이를 이어가되, ' + playNP(pick(c.age.plays, c.variant + 1)) + J(playNP(pick(c.age.plays, c.variant + 1)), 'eul') + ' 새로 더해볼 계획임.'
    ];

    return {
      title: '주간보육일지',
      meta: buildMeta([
        { k: '주간', v: wr.text },
        { k: '반', v: banMeta(c) },
        { k: '구분', v: kind },
        { k: '주제', v: THEME[monthOf(c.date)] }
      ]),
      sections: [
        fmtSection('주간 주제와 목표', goal),
        fmtSection('요일별 놀이 계획', weekLines(c)),
        fmtSection('교사의 지원과 환경 구성', env),
        fmtSection('주간 평가와 반성', review),
        fmtSection('가정과의 연계', homeLines(c, ks[0]))
      ]
    };
  }

  /* ============================================================
     4. 혼합반 주간일지
     ============================================================ */
  function buildMixed(c) {
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var kind = c.extra || '만1·2세 중심';
    var wr = weekRange(c.date);

    var goal = [
      '이번 주 ' + c.ban.label + '(' + kind + ')은 「' + THEME[monthOf(c.date)] + '」을 주제로, 연령이 다른 아이들이 한 공간에서 서로를 배우며 지낼 수 있도록 운영함.',
      '목표는 어린 친구가 형님의 놀이를 따라 해 보고, 형님이 동생을 기다리고 도와주는 경험을 가지는 것임.'
    ];

    var byAge = [
      '· 어린 연령 — ' + playLabel(c, 0) + J(playLabel(c, 0), 'eul') + ' 중심으로 감각과 움직임을 충분히 경험하고, 교사가 곁에서 언어를 붙여 주어 표현을 도움.',
      '· 중간 연령 — ' + playLabel(c, 1) + J(playLabel(c, 1), 'eul') + ' 스스로 시도하며 소근육과 자기조절력을 기름.',
      '· 높은 연령 — ' + playLabel(c, 2) + J(playLabel(c, 2), 'eul') + ' 계획해 이끌어 보고, 동생에게 방법을 알려 주는 경험을 가짐.'
    ];

    var together = [
      '함께하는 놀이로 ' + pick(['이야기 나누기', '음률 활동', '바깥놀이', '미술 활동'], c.variant) + J(pick(['이야기 나누기', '음률 활동', '바깥놀이', '미술 활동'], c.variant), 'eul') + ' 운영하며, 모든 연령이 참여할 수 있는 공통 놀잇감을 준비함.',
      '· 월요일 — 「' + THEME[monthOf(c.date)] + '」 이야기 나누기와 자유놀이',
      '· 화요일 — ' + playLabel(c, 0) + ' 함께하기 (연령별 역할 나누기)',
      '· 수요일 — 바깥놀이로 몸 움직이기',
      '· 목요일 — ' + playLabel(c, 1) + ' 확장 놀이',
      '· 금요일 — 한 주 돌아보기와 그림책 나누기'
    ];

    var individual = [
      '교사는 ' + ks[0].sup + '.',
      '연령 차이가 큰 놀이에서는 어린 친구가 안전하게 참여할 수 있도록 자리를 배치하고, 형님에게는 기다리는 시간을 구체적으로 알려 주어 배려를 경험하게 함.'
    ];

    var review = [
      '· 잘된 점 — 형님이 동생에게 놀잇감을 건네고 방법을 알려 주는 장면이 늘어남.',
      '· 아쉬운 점 — 연령별 활동 시간이 겹쳐 어린 친구의 낮잠 시간이 늦어진 날이 있음.',
      '· 다음 주 — 연령별 일과표를 다시 짜고, 함께하는 놀이는 오전에 배치할 계획임.'
    ];

    return {
      title: '혼합반 주간보육일지',
      meta: buildMeta([
        { k: '주간', v: wr.text },
        { k: '반', v: c.ban.label },
        { k: '연령 구성', v: kind },
        { k: '주제', v: THEME[monthOf(c.date)] }
      ]),
      sections: [
        fmtSection('주간 주제와 목표', goal),
        fmtSection('연령별 기대와 지원', byAge),
        fmtSection('함께하는 놀이와 주간 계획', together),
        fmtSection('개별 지원', individual),
        fmtSection('주간 평가와 다음 주', review)
      ]
    };
  }

  /* ============================================================
     5. 영유아 발달평가
     ============================================================ */
  function buildDev(c) {
    var name = who(c);
    var term = c.extra || '2학기';
    var areaKey = {
      '신체운동·건강': 'body', '의사소통': 'comm', '사회관계': 'social',
      '예술경험': 'art', '자연탐구': 'nature'
    };
    var sections = [];
    AREAS.forEach(function (area, idx) {
      var matched = c.chips.filter(function (k) { return k.area === area; });
      var lines = [];
      if (matched.length) {
        lines.push(matched[0].mean + '.');
        if (matched[1]) lines.push('또한 ' + matched[1].mean + '.');
        lines.push('놀이 장면에서는 ' + matched[0].ob + '.');
      } else {
        lines.push(c.age.m[areaKey[area]] + '.');
        lines.push(pick([
          '이 시기의 발달에 비추어 볼 때 또래의 흐름과 비슷하게 자라고 있으며, ' + area + ' 영역에서 안정적인 모습을 보임.',
          area + ' 영역에서는 일상과 놀이 속에서 꾸준히 힘을 키워가고 있음.',
          '또래와 비슷한 속도로 자라고 있으며, ' + area + ' 영역에서 자신만의 방식으로 표현하고 있음.'
        ], idx));
      }
      lines.push('지원으로는 ' + (matched.length ? matched[0].sup : AREA_SUP[area]) + '.');
      sections.push(fmtSection(area, lines));
    });

    var overall = [
      name + J(name, 'eun') + ' ' + c.age.title + ' 시기의 발달 과제를 자신의 속도로 잘 이루어가고 있음.',
      c.chips.length
        ? '특히 ' + c.chips[0].label + '에서 ' + c.chips[0].mean + '. 이는 앞으로의 성장을 기대하게 하는 부분임.'
        : '놀이에 스스로 참여하고 친구와 관계를 맺어가는 모습에서 안정적인 성장을 확인할 수 있음.',
      c.memo ? memoLine(c.memo) : ''
    ];

    var home = homeLines(c, c.chips[0]);
    home.push('아이의 속도를 믿고 기다려 주시면 더욱 든든하게 자랄 수 있습니다.');

    return {
      title: '영유아 발달평가',
      meta: buildMeta([
        { k: '평가 시기', v: term + ' (' + longDate(c.date) + ' 기준)' },
        { k: '대상', v: name + ' (' + c.ban.label + ')' },
        { k: '연령', v: c.age.title },
        { k: '작성자', v: c.ban.label + ' 담임교사' }
      ]),
      sections: sections.concat([
        fmtSection('종합 의견', overall),
        fmtSection('가정에 부탁드리는 말', home)
      ])
    };
  }

  /* ============================================================
     6. 영아반 알림장
     ============================================================ */
  function buildInfant(c) {
    var name = who(c);
    var N = name + J(name, 'eun');
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var k1 = ks[0], k2 = ks[1] || ks[0];
    var mealK = c.chips.filter(function (k) { return k.label === '식사'; })[0];
    var napK = c.chips.filter(function (k) { return k.label === '낮잠·휴식'; })[0];

    var hello = ['안녕하세요, ' + c.ban.label + ' 담임교사입니다. 오늘 ' + name + '의 하루를 전해 드릴게요.'];

    var playKs = c.chips.filter(function (k) { return k.label !== '식사' && k.label !== '낮잠·휴식'; });
    var p1 = playKs[0], p2 = playKs[1];

    var day = [
      p1 ? '오늘 ' + N + ' ' + p1.warm + '.' : '오늘 ' + N + ' ' + c.age.defWarm + '.',
      p2 ? '이어서 ' + p2.warm + '.' : '',
      c.memo ? memoLine(c.memo, true) : ''
    ];

    var care = [
      '· 먹기 — ' + (mealK ? mealK.warm + '.' : '점심을 골고루 먹고 좋아하는 반찬은 한 번 더 받아 먹었어요.'),
      '· 잠 — ' + (napK ? napK.warm + '.' : '낮잠 시간에 이불을 펴고 편안하게 잠들었고, 깬 뒤에는 기분 좋게 일어났어요.'),
      '· 건강 — 체온과 컨디션을 살폈고 특별한 이상은 없었습니다.'
    ];

    var growth = ['오늘 놀이에서 ' + (p1 || k1).panel + '.', '작은 성공을 함께 기뻐해 주시면 아이의 자신감이 더 자랍니다.'];

    var home = ['가정에서는 ' + ((p1 || k1).home || c.age.home) + '.', '아이의 몸짓과 옹알이에 말로 반응해 주시면 좋겠습니다.'];

    var tomorrowPlay = playNP(pick(c.age.plays, c.variant));
    var tomorrow = ['내일은 ' + tomorrowPlay + J(tomorrowPlay, 'eul') + ' 준비해 두겠습니다.',
      '여분 옷과 기저귀(필요한 경우)만 챙겨 주세요. 실내화는 따로 준비하지 않으셔도 됩니다.'];

    var bye = ['오늘도 아이의 하루를 믿고 맡겨 주셔서 감사합니다. 내일도 따뜻하게 맞이하겠습니다.'];

    return {
      title: '영아반 알림장',
      meta: buildMeta([
        { k: '날짜', v: longDate(c.date) },
        { k: '반', v: banMeta(c) },
        { k: '원아', v: name }
      ]),
      sections: [
        fmtSection('인사', hello),
        fmtSection('오늘의 하루', day),
        fmtSection('먹기와 잠', care),
        fmtSection('놀이 속에서 자란 것', growth),
        fmtSection('가정에서 함께해 주세요', home),
        fmtSection('내일 안내', tomorrow),
        fmtSection('맺음말', bye)
      ]
    };
  }

  /* ============================================================
     7. 유아반 알림장
     ============================================================ */
  function buildChild(c) {
    var name = who(c);
    var N = name + J(name, 'eun');
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var k1 = ks[0], k2 = ks[1] || ks[0];

    var hello = ['안녕하세요, ' + c.ban.label + ' 담임교사입니다. 오늘 아이들의 놀이 이야기를 전해 드립니다.'];

    var play = [
      '오늘 ' + c.ban.label + '에서는 「' + THEME[monthOf(c.date)] + '」 주제로 ' + LP(k1.label) + '가 활발하게 이어졌습니다.',
      name + J(name, 'eun') + ' ' + k1.warm + '.',
      k2 !== k1 ? '친구들과 ' + k2.warm + '.' : '',
      c.memo ? memoLine(c.memo, true) : ''
    ];

    var quote = '놀이 중에 ' + name + J(name, 'eun') + ' "' + pick(['이거 봐요! 내가 만들었어요', '선생님, 같이 해요', '한 번 더 해도 돼요?', '이건 친구 거예요'], c.variant) + '"라고 말하며 ' + pick(['자랑스러워했어요', '친구를 초대했어요', '스스로 다시 도전했어요', '나눔을 실천했어요'], c.variant) + '.';

    var learn = ['이 과정에서 아이들은 ' + k1.panel + '.',
      '스스로 해보는 경험이 쌓일수록 자신감도 함께 자라요.',
      '아이들의 생각을 끝까지 들어주고 한 번 더 물어봐 주시면 표현이 더 풍부해집니다.'];

    var notice = ['· 내일은 ' + pick(c.age.plays, c.variant) + ' 활동이 예정되어 있습니다.',
      '· 준비물 — ' + pick(['없음 (편한 복장으로 등원)', '여분 양말 한 켤레', '그림책 한 권(가정에서 읽은 책)', '없음'], c.variant),
      '· 귀가 시 아이의 작품을 함께 살펴봐 주세요.'];

    var home = ['가정에서도 ' + (k1.home || c.age.home) + '.', '오늘 함께 놀이한 친구 이야기를 물어봐 주세요.'];

    var bye = ['내일도 아이들의 놀이를 따뜻하게 지켜보겠습니다. 감사합니다.'];

    return {
      title: '유아반 알림장',
      meta: buildMeta([
        { k: '날짜', v: longDate(c.date) },
        { k: '반', v: banMeta(c) },
        { k: '원아', v: name }
      ]),
      sections: [
        fmtSection('인사', hello),
        fmtSection('오늘의 놀이', play),
        fmtSection('아이들의 말', [quote]),
        fmtSection('배움과 성장', learn),
        fmtSection('안내와 준비물', notice),
        fmtSection('가정에서 함께해 주세요', home),
        fmtSection('맺음말', bye)
      ]
    };
  }

  /* ============================================================
     8. 부모상담
     ============================================================ */
  function buildConsult(c) {
    var name = who(c);
    var way = c.extra || '대면';
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var byArea = {};
    c.chips.forEach(function (k) { (byArea[k.area] = byArea[k.area] || []).push(k); });

    var QUESTION = {
      '신체운동·건강': '집에서는 가만히 있으려고 하는데, 원에서는 몸을 충분히 움직이나요?',
      '의사소통': '말이 또래보다 늦은 편인데 괜찮을까요?',
      '사회관계': '친구와 어울리기보다 혼자 놀려고 하는데 걱정됩니다.',
      '예술경험': '그림이나 만들기를 좋아하는 편인가요?',
      '자연탐구': '질문이 많아졌는데 어떻게 답해 주면 좋을까요?'
    };

    var qa = [];
    AREAS.forEach(function (area) {
      var matched = byArea[area];
      var q = QUESTION[area];
      var a;
      if (matched && matched.length) {
        a = matched[0].mean + '. 놀이에서는 ' + mod(matched[0].ob) + ' 모습을 보였음. ' + matched[0].sup + '.';
      } else {
        a = c.age.m[areaKeyOf(area)] + '. 어린이집에서는 ' + AREA_SUP[area] + '.';
      }
      qa.push('· ' + area + ' — Q. ' + q);
      qa.push('  - A. ' + a);
    });

    var overview = [
      '· 일시 — ' + longDate(c.date) + ' / ' + way + ' 상담',
      '· 대상 — ' + name + ' (' + c.ban.label + ', ' + c.age.title + ')',
      '· 참석 — 보호자, 담임교사',
      '· 주제 — ' + (c.chips.length ? c.chips.slice(0, 2).map(function (k) { return k.label; }).join(' · ') : c.age.line)
    ];

    var overall = [
      name + J(name, 'eun') + ' ' + c.age.line + '에 맞추어 안정적으로 자라고 있음.',
      c.chips.length ? '특히 ' + ks[0].label + '에서 ' + ks[0].mean + '.' : '',
      '보호자께서 궁금해하신 부분은 원에서의 관찰과 크게 다르지 않았고, 함께 지켜보면 좋겠다는 데 의견을 모음.'
    ];

    var together = [
      '· 가정에서 — ' + (ks[0].home || c.age.home) + '.',
      '· 어린이집에서 — ' + ks[0].sup + '.',
      '· 서로 — 아이의 변화를 알림장과 상담으로 수시로 나누기로 했습니다.'
    ];

    var plan = ['다음 상담은 학기 중 수시 상담으로 진행하며, 그 사이 아이의 모습은 알림장으로 전해 드리겠습니다.',
      '궁금한 점이 생기면 언제든 연락 주세요.'];

    return {
      title: '부모상담 기록지',
      meta: buildMeta([
        { k: '상담일', v: longDate(c.date) },
        { k: '원아', v: name + ' (' + c.ban.label + ')' },
        { k: '형태', v: way },
        { k: '상담자', v: c.ban.label + ' 담임교사' }
      ]),
      sections: [
        fmtSection('상담 개요', overview),
        fmtSection('발달 영역별 질문과 답변', qa),
        fmtSection('종합 의견', overall),
        fmtSection('가정 협력 사항', together),
        fmtSection('앞으로의 계획', plan)
      ]
    };
  }

  /* ============================================================
     9. 신입원아 적응일지
     ============================================================ */
  function buildAdapt(c) {
    var name = who(c);
    var N = name + J(name, 'eun');
    var stage = c.extra || '2단계 · 오전';
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var k1 = ks[0], k2 = ks[1] || ks[0];

    var playKs = c.chips.filter(function (k) { return k.label !== '식사' && k.label !== '낮잠·휴식'; });
    var p1 = playKs[0] || { ob: c.age.defObs }, p2 = playKs[1];

    var today = [
      '오늘은 적응 과정 ' + stage + '에 해당하는 날로, ' + N + ' ' + p1.ob + '.',
      p2 ? '이어서 ' + p2.ob + '.' : '교사의 손을 잡고 교실을 둘러본 뒤 좋아하는 놀이 자리를 먼저 찾음.',
      c.memo ? memoLine(c.memo) : ''
    ];

    var mealNap = [
      '· 먹기 — ' + (findChip(c, '식사') ? findChip(c, '식사').ob + '.' : '교사의 도움을 받아 점심을 먹었고, 좋아하는 반찬은 스스로 먹어 보았음.'),
      '· 잠 — ' + (findChip(c, '낮잠·휴식') ? findChip(c, '낮잠·휴식').ob + '.' : '이불을 찾아 눕고, 교사가 옆에서 토닥여 주자 잠이 들었음.'),
      '· 건강 — 체온과 컨디션을 수시로 살폈고, 특별한 이상은 없었음.'
    ];

    var withTeacher = ['교사와의 관계에서 ' + k1.mean + '.', '등원과 하원 인사를 천천히 나누며 교사를 안전한 사람으로 받아들이는 중임.'];

    var withPeer = ['또래와의 관계에서는 아직 낯설어 곁에서 지켜보는 시간이 많지만, 같은 놀이를 나란히 하며 관심을 보이기 시작함.',
      '또래와의 거리가 조금씩 가까워지고 있음.'];

    var support = ['교사는 ' + k1.sup + '.',
      '적응 기간에는 아이의 신호를 먼저 살피고, 새로운 자극보다 익숙한 놀잇감과 이불로 안정감을 주는 데 중점을 둠.'];

    var plan = [
      '· 1~3일 — 보호자 동반 1시간 (현재)',
      '· 4~5일 — 보호자 없이 오전 보육',
      '· 2주차 — 점심까지 참여',
      '· 3주차 — 낮잠까지 참여',
      '· 3주 이후 — 종일반 참여',
      '아이의 컨디션에 따라 단계를 조정하며, 무리하지 않고 아이의 속도에 맞추어 진행할 계획임.'
    ];

    return {
      title: '신입원아 적응일지',
      meta: buildMeta([
        { k: '기록일', v: longDate(c.date) },
        { k: '원아', v: name },
        { k: '반', v: banMeta(c) },
        { k: '적응 단계', v: stage }
      ]),
      sections: [
        fmtSection('오늘의 적응 모습', today),
        fmtSection('먹기와 잠', mealNap),
        fmtSection('교사와의 관계', withTeacher),
        fmtSection('또래와의 관계', withPeer),
        fmtSection('교사의 지원', support),
        fmtSection('앞으로의 적응 계획', plan)
      ]
    };
  }

  function findChip(c, label) {
    for (var i = 0; i < c.chips.length; i++) if (c.chips[i].label === label) return c.chips[i];
    return null;
  }

  /* ============================================================
     10. 보육과정 운영평가
     ============================================================ */
  function buildReview(c) {
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var wr = weekRange(c.date);

    var overview = [
      '이번 주 ' + c.ban.label + '은 「' + THEME[monthOf(c.date)] + '」 주제로, ' + c.age.line + '에 맞춘 놀이 중심 보육과정을 운영함.',
      '계획한 활동 중 ' + ks[0].label + J(ks[0].label, 'wa') + ' ' + (ks[1] || ks[0]).label + J((ks[1] || ks[0]).label, 'eun') + ' 계획대로 진행되었고, ' + (ks[2] ? ks[2].label + J(ks[2].label, 'eun') + ' 아이들의 흥미에 따라 시간을 늘려 운영함.' : '바깥놀이는 날씨에 따라 조정함.')
    ];

    var plan = [
      '· 계획대로 된 것 — ' + LP(ks[0].label) + '를 주 초반에 충분히 경험할 수 있도록 환경을 먼저 구성한 점.',
      '· 조정한 것 — ' + (ks[1] || ks[0]).label + J((ks[1] || ks[0]).label, 'eul') + ' 아이들이 원해 한 번 더 반복해 운영함.',
      '· 하지 못한 것 — ' + pick(['음률 활동', '미술 활동', '자연 탐색', '요리 활동'], c.variant) + '은 시간이 부족해 다음 주로 미룸.'
    ];

    var response = [
      '영유아들은 ' + ks[0].mean + '.',
      '특히 ' + ks[0].label + '에서 몰입이 깊었고, 스스로 시도한 뒤 성취를 느끼는 표정이 인상적이었음.'
    ];

    var teacher = [
      '교사는 ' + ks[0].sup + '.',
      '계획을 지키는 데 급급하기보다 아이들의 흥미를 따라가며 시간을 조정했고, 그 과정에서 아이들이 더 깊이 놀이하게 됨.'
    ];

    var improve = [
      '· 주 초반 환경 구성 시간이 부족해 놀이 시작이 늦어짐 → 금요일 오후에 다음 주 환경을 미리 준비하기로 함.',
      '· 연령별 개별 지원이 고르게 이루어지지 못함 → 소그룹 활동 시간을 따로 확보하기로 함.'
    ];

    var reflect = [
      '다음 주에는 ' + pick(c.age.plays, c.variant) + J(pick(c.age.plays, c.variant), 'wa') + ' ' + pick(c.age.plays, c.variant + 2) + J(pick(c.age.plays, c.variant + 2), 'eul') + ' 중심으로 운영하며, 아이들이 좋아한 ' + ks[0].label + J(ks[0].label, 'eul') + ' 확장한 놀이를 준비할 계획임.'
    ];

    return {
      title: '보육과정 운영평가',
      meta: buildMeta([
        { k: '평가 기간', v: wr.text },
        { k: '반', v: banMeta(c) },
        { k: '주제', v: THEME[monthOf(c.date)] },
        { k: '작성자', v: c.ban.label + ' 담임교사' }
      ]),
      sections: [
        fmtSection('주간 운영 개요', overview),
        fmtSection('계획과 실행', plan),
        fmtSection('영유아의 반응과 배움', response),
        fmtSection('교사의 역할과 환경', teacher),
        fmtSection('아쉬웠던 점과 개선 방향', improve),
        fmtSection('다음 주에 반영할 점', reflect)
      ]
    };
  }

  /* ============================================================
     11. 놀이패널 문구
     ============================================================ */
  function buildPanel(c) {
    var ks = c.chips.length ? c.chips : defaultChipList(c);
    var k1 = ks[0], k2 = ks[1] || ks[0];
    var place = c.extra || '교실 문';
    var theme = THEME[monthOf(c.date)];

    var titleText = k1.short;
    var sub = c.ban.label + ' 아이들의 놀이 이야기';

    var lead = [
      '아이들이 ' + k1.short + '에 푹 빠져 있었어요.',
      '작은 손으로, 그리고 온몸으로 놀이를 만들었어요.'
    ];

    var story = ['· ' + k1.panel];
    if (k2 && k2 !== k1) story.push('· ' + k2.panel);
    story.push(c.memo ? '· ' + sentenceize(c.memo) : '· 놀이는 아이들의 말이 되었어요');

    var learn = ['이 놀이 속에서 아이들은 스스로 생각하고, 친구와 마음을 나누는 경험을 했어요.',
      '결과보다 과정을, 잘함보다 해보는 용기를 지켜봐 주세요.'];

    var toParent = ['우리 아이가 오늘 어떤 표정으로 놀았는지, 작품 앞에서 한참을 바라봐 주세요.',
      '「' + theme + '」 주제로 이어지는 놀이를 ' + place + '에 붙여 두었어요.'];

    var short1 = ['[' + titleText + ']',
      '아이들은 ' + k1.short + J(k1.short, 'eul') + ' 하며 ' + pick(['서로를 기다렸어요', '마음을 나누었어요', '끝까지 해보았어요', '자기만의 방법으로 표현했어요'], c.variant) + '.',
      '— ' + c.ban.label + ' 담임교사 드림'];

    return {
      title: '놀이패널 문구',
      meta: buildMeta([
        { k: '주제', v: theme },
        { k: '놀이', v: k1.label + (k2 !== k1 ? ' · ' + k2.label : '') },
        { k: '게시 위치', v: place },
        { k: '반', v: c.ban.label }
      ]),
      sections: [
        fmtSection('패널 제목', [titleText, sub]),
        fmtSection('들어가는 글', lead),
        fmtSection('놀이 이야기', story),
        fmtSection('아이들의 배움', learn),
        fmtSection('부모님께', toParent),
        fmtSection('짧은 버전 (A4 1장)', short1)
      ]
    };
  }

  /* ============================================================
     상태
     ============================================================ */
  var st = {
    tool: null,
    ban: 'tree',
    kid: '',
    date: todayISO(),
    chipIds: [],
    memo: '',
    extra: '',
    variant: 0,
    draft: null,
    savedId: null
  };

  function currentTool() {
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === st.tool) return TOOLS[i];
    return null;
  }
  function currentBan() {
    for (var i = 0; i < BANS.length; i++) if (BANS[i].id === st.ban) return BANS[i];
    return BANS[2];
  }
  function buildContext() {
    var ban = currentBan();
    var tool = currentTool();
    var age = AGE[ban.age];
    return {
      tool: tool,
      ban: ban,
      age: age,
      kid: (st.kid || '').trim(),
      date: st.date || todayISO(),
      chipIds: st.chipIds.slice(),
      chips: st.chipIds.map(function (id) { return CHIPS[id]; }).filter(Boolean),
      memo: (st.memo || '').trim(),
      extra: st.extra || (tool && tool.extra ? tool.extra.options[0] : ''),
      variant: st.variant
    };
  }

  function plainText(d) {
    var out = d.title + '\n';
    d.meta.forEach(function (m) { out += m.k + ': ' + m.v + '\n'; });
    d.sections.forEach(function (s) {
      out += '\n[' + s.h + ']\n';
      out += s.p.join('\n') + '\n';
    });
    return out.replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ============================================================
     화면 그리기
     ============================================================ */
  function el(id) { return document.getElementById(id); }

  function renderTools() {
    var grid = el('toolsGrid');
    grid.innerHTML = '';
    TOOLS.forEach(function (t) {
      var b = document.createElement('button');
      b.className = 'tool';
      b.type = 'button';
      b.setAttribute('data-tool', t.id);
      b.innerHTML = '<span class="no">' + pad(t.no) + '</span>' +
        '<span class="ico">' + t.ico + '</span>' +
        '<span class="nm">' + t.name + '</span>' +
        '<span class="ds">' + t.desc + '</span>';
      b.addEventListener('click', function () { openTool(t.id); });
      grid.appendChild(b);
    });
  }

  function renderBans() {
    var box = el('banChips');
    box.innerHTML = '';
    BANS.forEach(function (b) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.setAttribute('aria-pressed', String(st.ban === b.id));
      chip.innerHTML = b.label + '<small>' + b.tag + '</small>';
      chip.addEventListener('click', function () {
        st.ban = b.id;
        renderBans();
        markDirty();
      });
      box.appendChild(chip);
    });
  }

  function renderKw() {
    var tool = currentTool();
    var box = el('kwChips');
    box.innerHTML = '';
    (tool ? tool.chips : []).forEach(function (id) {
      var k = CHIPS[id];
      if (!k) return;
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.setAttribute('aria-pressed', String(st.chipIds.indexOf(id) >= 0));
      chip.textContent = k.label;
      chip.addEventListener('click', function () {
        var i = st.chipIds.indexOf(id);
        if (i >= 0) st.chipIds.splice(i, 1); else st.chipIds.push(id);
        renderKw();
        markDirty();
      });
      box.appendChild(chip);
    });
  }

  function renderExtra() {
    var tool = currentTool();
    var host = el('extraField');
    if (!tool || !tool.extra) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.innerHTML = '<span class="lb">' + tool.extra.label + '</span><div class="chips" id="extraChips"></div>';
    var box = el('extraChips');
    if (!st.extra) st.extra = tool.extra.options[0];
    tool.extra.options.forEach(function (opt) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.setAttribute('aria-pressed', String(st.extra === opt));
      chip.textContent = opt;
      chip.addEventListener('click', function () {
        st.extra = opt;
        renderExtra();
        markDirty();
      });
      box.appendChild(chip);
    });
  }

  function openTool(id) {
    st.tool = id;
    st.chipIds = [];
    st.variant = 0;
    st.draft = null;
    st.savedId = null;
    var tool = currentTool();
    st.extra = tool && tool.extra ? tool.extra.options[0] : '';
    el('fnIco').textContent = tool.ico;
    el('fnName').textContent = tool.name;
    el('fnDesc').textContent = tool.desc;
    el('formCrumb').textContent = '기록 도구 › ' + tool.name;
    el('kidInput').value = st.kid;
    el('dateInput').value = st.date;
    el('memoInput').value = '';
    st.memo = '';
    el('draftWrap').hidden = true;
    renderBans();
    renderKw();
    renderExtra();
    showTab('form');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function showTab(name) {
    var map = { tools: 'viewTools', form: 'viewForm', saved: 'viewSaved', guide: 'viewGuide' };
    Object.keys(map).forEach(function (k) { el(map[k]).hidden = (k !== name); });
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i].getAttribute('data-tab');
      tabs[i].setAttribute('aria-selected', String(t === name || (name === 'form' && t === 'tools')));
    }
    if (name === 'saved') renderSaved();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function markDirty() {
    if (st.draft) {
      el('draftWrap').hidden = true;
      st.draft = null;
      st.savedId = null;
    }
  }

  /* ---------------- 초안 생성 ---------------- */
  function generate() {
    st.kid = el('kidInput').value.trim();
    st.date = el('dateInput').value || todayISO();
    st.memo = el('memoInput').value.trim();
    var tool = currentTool();
    if (!tool) return;
    var c = buildContext();
    var d = tool.build(c);
    st.draft = d;
    st.savedId = null;
    renderDraft(d);
    el('draftWrap').hidden = false;
    el('saveBtn').classList.remove('on');
    el('saveBtn').textContent = '💾 내 기록함에 저장';
    setTimeout(function () {
      el('draftWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }

  function renderDraft(d) {
    el('draftTitle').textContent = d.title;
    var meta = el('draftMeta');
    meta.innerHTML = '';
    d.meta.forEach(function (m) {
      var row = document.createElement('div');
      var dt = document.createElement('dt');
      dt.textContent = m.k;
      var dd = document.createElement('dd');
      dd.textContent = m.v;
      row.appendChild(dt); row.appendChild(dd);
      meta.appendChild(row);
    });
    var host = el('draftSections');
    host.innerHTML = '';
    d.sections.forEach(function (s) {
      var sec = document.createElement('div');
      sec.className = 'sec';
      var h = document.createElement('h4');
      h.textContent = s.h;
      sec.appendChild(h);
      s.p.forEach(function (line, i) {
        var p = document.createElement('p');
        var txt = String(line);
        if (s.h === '패널 제목' && i === 0) p.className = 'big';
        else if (txt.indexOf('  - ') === 0) p.className = 'sub';
        else if (txt.indexOf('· ') === 0) p.className = 'bul';
        p.textContent = txt.replace(/^ {2}- /, '– ');
        sec.appendChild(p);
      });
      host.appendChild(sec);
    });
  }

  /* ---------------- 복사 / 저장 ---------------- */
  function toast(msg) {
    var t = el('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.classList.remove('on'); }, 1900);
  }

  function copyText(text, selectTarget) {
    var done = function () { toast('복사했어요. 붙여넣기 해 주세요 📋'); };
    var miss = function () {
      var picked = selectTarget ? selectNode(selectTarget) : false;
      toast(picked
        ? '길게 눌러 [복사]를 눌러 주세요 (본문을 선택해 두었어요)'
        : '복사가 안 되면 본문을 길게 눌러 선택해 주세요');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (!legacyCopy(text)) miss();
      });
    } else if (!legacyCopy(text)) {
      miss();
    } else {
      done();
    }
  }

  /* 안드로이드 앱 화면에는 navigator.clipboard가 없어 예전 방식으로 한 번 더 시도합니다 */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.opacity = '0.01';
    ta.style.height = '1px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /* 복사가 막혔을 때: 본문을 미리 선택해 두어 길게 누르면 바로 복사되게 합니다 */
  function selectNode(node) {
    if (!node || !window.getSelection || !document.createRange) return false;
    try {
      var range = document.createRange();
      range.selectNodeContents(node);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      return true;
    } catch (e) { return false; }
  }

  var REC_PREFIX = 'ycn.rec.';

  function saveRecord() {
    if (!st.draft) { toast('먼저 초안을 만들어 주세요'); return; }
    var tool = currentTool();
    var text = plainText(st.draft);
    var id = st.savedId || (REC_PREFIX + Date.now() + '.' + Math.floor(Math.random() * 1000));
    var rec = {
      id: id,
      tool: tool.id,
      toolName: tool.name,
      ico: tool.ico,
      title: st.draft.title,
      ban: currentBan().label,
      kid: st.kid || '',
      date: st.date,
      savedAt: new Date().toISOString(),
      text: text
    };
    try {
      localStorage.setItem(id, JSON.stringify(rec));
      st.savedId = id;
      el('saveBtn').classList.add('on');
      el('saveBtn').textContent = '✓ 저장했어요';
      toast('내 기록함에 저장했어요 💾');
    } catch (e) {
      toast('저장 공간이 부족해 저장하지 못했어요');
    }
  }

  function readRecords() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (!k || k.indexOf(REC_PREFIX) !== 0) continue;
      try {
        var v = JSON.parse(localStorage.getItem(k));
        if (v && v.text) out.push(v);
      } catch (e) { /* 깨진 값은 건너뜀 */ }
    }
    out.sort(function (a, b) { return (b.savedAt || '') < (a.savedAt || '') ? -1 : 1; });
    return out;
  }

  function renderSaved() {
    var list = el('savedList');
    var recs = readRecords();
    el('savedCount').innerHTML = recs.length ? '모두 <b>' + recs.length + '개</b>' : '';
    list.innerHTML = '';
    if (!recs.length) {
      list.innerHTML = '<div class="empty">아직 저장한 기록이 없어요.<br>도구에서 초안을 만들고 [💾 내 기록함에 저장]을 눌러 보세요.</div>';
      return;
    }
    recs.forEach(function (r) {
      list.appendChild(savedCard(r));
    });
  }

  function savedCard(r) {
    var card = document.createElement('div');
    card.className = 'saved-item';

    var head = document.createElement('div');
    head.className = 'saved-head';
    head.innerHTML = '<span class="ico">' + (r.ico || '🌱') + '</span>' +
      '<div class="t"><b>' + esc(r.title || r.toolName || '기록') + '</b>' +
      '<span>' + esc((r.ban || '') + (r.kid ? ' · ' + r.kid : '') + ' · ' + (r.date || '')) + '</span></div>';

    var acts = document.createElement('div');
    acts.className = 'saved-acts';

    var viewBtn = document.createElement('button');
    viewBtn.className = 'mini';
    viewBtn.type = 'button';
    viewBtn.textContent = '본문 보기';
    var body = document.createElement('div');
    body.className = 'saved-body';
    body.textContent = r.text;
    body.hidden = true;

    viewBtn.addEventListener('click', function () {
      body.hidden = !body.hidden;
      viewBtn.textContent = body.hidden ? '본문 보기' : '접기';
    });

    var copyBtn = document.createElement('button');
    copyBtn.className = 'mini';
    copyBtn.type = 'button';
    copyBtn.textContent = '복사';
    copyBtn.addEventListener('click', function () { copyText(r.text, body); });

    var delBtn = document.createElement('button');
    delBtn.className = 'mini del';
    delBtn.type = 'button';
    delBtn.textContent = '삭제';
    delBtn.addEventListener('click', function () {
      var row = document.createElement('div');
      row.className = 'confirm-row';
      row.innerHTML = '<span>이 기록을 지울까요?</span>';
      var yes = document.createElement('button');
      yes.className = 'mini ok';
      yes.type = 'button';
      yes.textContent = '지우기';
      var no = document.createElement('button');
      no.className = 'mini';
      no.type = 'button';
      no.textContent = '취소';
      yes.addEventListener('click', function () {
        try { localStorage.removeItem(r.id); } catch (e) { /* 무시 */ }
        renderSaved();
        toast('기록을 지웠어요');
      });
      no.addEventListener('click', function () {
        row.remove();
        delBtn.hidden = false;
      });
      row.appendChild(yes); row.appendChild(no);
      delBtn.hidden = true;
      acts.appendChild(row);
    });

    acts.appendChild(viewBtn);
    acts.appendChild(copyBtn);
    acts.appendChild(delBtn);
    card.appendChild(head);
    card.appendChild(body);
    card.appendChild(acts);
    return card;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ============================================================
     이벤트 연결
     ============================================================ */
  function bind() {
    document.querySelectorAll('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        showTab(t.getAttribute('data-tab'));
      });
    });
    el('backBtn').addEventListener('click', function () { showTab('tools'); });
    el('genBtn').addEventListener('click', generate);
    el('regenBtn').addEventListener('click', function () {
      st.kid = el('kidInput').value.trim();
      st.date = el('dateInput').value || todayISO();
      st.memo = el('memoInput').value.trim();
      st.variant = (st.variant + 1) % 6;
      st.savedId = null;
      var d = currentTool().build(buildContext());
      st.draft = d;
      renderDraft(d);
      el('saveBtn').classList.remove('on');
      el('saveBtn').textContent = '💾 내 기록함에 저장';
      toast('다른 표현으로 다시 썼어요 ✨');
    });
    el('copyBtn').addEventListener('click', function () {
      if (!st.draft) return;
      var paper = document.querySelector('#draftWrap .paper');
      copyText(plainText(st.draft), paper);
    });
    el('saveBtn').addEventListener('click', saveRecord);
    el('memoInput').addEventListener('input', markDirty);
    el('kidInput').addEventListener('input', markDirty);
    el('dateInput').addEventListener('change', markDirty);
  }

  function boot() {
    renderTools();
    el('dateInput').value = st.date;
    bind();
    showTab('tools');
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      TOOLS: TOOLS, CHIPS: CHIPS, BANS: BANS, AGE: AGE,
      plainText: plainText, J: J, longDate: longDate, weekRange: weekRange
    };
  }
})();
