/* ────────────────────────────────────────────────
   여광 라디오 — 원가 & 잠자리 동화
   · 재생/일시정지, 이전·다음, 진행 바, 잠자리 타이머
   · 가사·동화 글 큰 글씨로 보기
   · 하트(응원) · 감상 한마디 → Firebase RTDB yeogwang_radio
     (인터넷이 끊기거나 규칙이 막혀도 재생은 그대로)
   ──────────────────────────────────────────────── */
(function () {
  'use strict';

  /* ── 음원 목록 ───────────────────────────── */
  var SONG_LYRICS = [
    { label: '1절', lines: ['아침 햇살 반짝반짝', '우리 모두 안녕 안녕', '하하호호 웃음 가득', '우리들의 여광!'] },
    { label: '2절', lines: ['그림책도 쏙쏙 보고', '숲속에서 폴짝폴짝', '조금씩 함께 자라요', '사랑 가득 여광!'] },
    { label: '후렴', lines: ['반짝반짝 안녕 안녕', '웃음 가득 여광!', '함께 자라요 사랑 가득', '우리들의 여광!'] },
    { label: '브리지', lines: ['작은 손을 맞잡고 함께 노래 불러요', '오늘도 내일도 사랑 가득 자라요'] },
    { label: '후렴', lines: ['반짝반짝 안녕 안녕', '웃음 가득 여광!', '함께 자라요 사랑 가득', '우리들의 여광!'] }
  ];

  var TRACKS = [
    {
      id: 'song1', tab: 'song', no: 1, title: '반짝반짝 여광',
      kind: '공식 원가', sub: '우리 원의 노래 · 함께 불러요',
      file: 'audio/song1_main.mp3', dur: 120, lyricsKind: '가사',
      note: '우리 원 공식 원가입니다. 아침 인사하며, 함께 부르며 불러 보세요.',
      lyrics: SONG_LYRICS
    },
    {
      id: 'song2', tab: 'song', no: 2, title: '반짝반짝 여광 (신나는 율동)',
      kind: '율동 버전', sub: '몸을 들썩들썩 · 신나게',
      file: 'audio/song2_dance.mp3', dur: 120, lyricsKind: '가사',
      note: '신나는 율동 버전이에요. 손뼉 치며, 폴짝폴짝 뛰며 불러 보세요.',
      lyrics: SONG_LYRICS
    },
    {
      id: 'song3', tab: 'song', no: 3, title: '반짝반짝 여광 (포근한 어쿠스틱)',
      kind: '어쿠스틱 버전', sub: '조용한 오후 · 포근하게',
      file: 'audio/song3_acoustic.mp3', dur: 120, lyricsKind: '가사',
      note: '포근한 어쿠스틱 버전이에요. 낮잠 전, 조용한 시간에 어울립니다.',
      lyrics: SONG_LYRICS
    },
    {
      id: 'song4', tab: 'song', no: 4, title: '반짝반짝 여광 (반주 MR)',
      kind: '함께 부르는 반주', sub: '노래 없이 · 우리 목소리로',
      file: 'audio/song4_mr.mp3', dur: 99, lyricsKind: '가사',
      note: '노래가 빠진 반주입니다. 아이들과 함께, 또는 혼자서도 불러 보세요.',
      lyrics: SONG_LYRICS
    },
    {
      id: 'story1', tab: 'story', no: 1, title: '다름이 반짝이는 숲속 마을',
      kind: '잠자리 동화', sub: '다름이 어우러져 함께 자라는 곳',
      file: 'audio/story1_forest.mp3', dur: 117, lyricsKind: '동화 글',
      note: '느린 거북이 코코와 빠른 다람쥐 콩이, 부엉이 영감님과 새 솔이의 이야기예요.',
      story: [
        '숲속 마을에 밤이 내려왔어요. 오늘은 아주 작은 마을 이야기를 들려줄게요.',
        '깊은 숲속, 나무들 사이에 조그만 마을이 있었어요. 그곳에는 저마다 다른 친구들이 살았어요. 걷는 것이 느린 거북이 코코, 나뭇가지 사이를 폴짝폴짝 뛰는 다람쥐 콩이, 낮에는 꾸벅꾸벅 잠만 자는 부엉이 영감님, 그리고 노래를 좋아하는 새 솔이도 있었지요.',
        '어느 날 마을에 축제가 열렸어요. 모두 한 가지씩 자랑거리를 가져오기로 했어요. 코코는 천천히, 아주 천천히 자란 작은 꽃을 가져왔어요. 콩이는 빠른 발로 모은 도토리를 수북하게 쌓았어요. 부엉이 영감님은 밤새 지켜본 별자리를 알려 주었고, 솔이는 예쁜 노래를 불렀어요.',
        '그런데 처음에는 서로가 서로에게 말했어요. 코코의 꽃은 너무 작다고, 콩이는 너무 부산하다고, 부엉이 영감님은 낮에 잠만 잔다고, 솔이는 너무 시끄럽다고요.',
        '그때 숲의 할머니 나무가 나지막이 말했어요. "얘들아, 한 번만 서로의 것을 모아 보렴."',
        '코코의 작은 꽃 곁에 콩이의 도토리가 놓이고, 부엉이 영감님의 별빛이 그 위로 내려앉고, 솔이의 노래가 밤을 감쌌어요. 그러자 숲속에서 가장 반짝이는 밤이 되었어요.',
        '우리 모두 조금씩 달라서, 함께 있으면 더 환해지는 거예요. 다름이 어우러져 함께 자라는 곳.',
        '오늘 밤도 그런 마음으로, 아이야, 편안히 잠들어요.'
      ]
    },
    {
      id: 'story2', tab: 'story', no: 2, title: '여광이와 포근이의 별빛 산책',
      kind: '잠자리 동화', sub: '단짝과 함께 보면 더 잘 보이는 별',
      file: 'audio/story2_starlight.mp3', dur: 135, lyricsKind: '동화 글',
      note: '여광이와 포근이가 별을 보러 올라간 밤의 이야기예요.',
      story: [
        '여광이와 포근이는 아주 좋은 친구예요. 여광이는 노란 해바라기처럼 환한 아이고, 포근이는 하늘 구름처럼 몽글몽글한 친구지요.',
        '해가 지고, 하늘이 살짝 보랏빛으로 물들 때였어요. 여광이가 포근이의 손을 잡았어요. "포근아, 별을 보러 가자."',
        '둘은 마을 뒤편 작은 언덕으로 올라갔어요. 언덕 위에는 풀이 폭신했고, 바람은 간질간질했어요.',
        '여광이가 하늘을 가리켰어요. "저기, 저기 별이 하나!" 포근이는 눈을 크게 떴어요. "어디? 나는 잘 안 보여."',
        '여광이가 말했어요. "괜찮아, 천천히. 별은 조금 기다리면 우리 눈에 적응한대."',
        '둘은 나란히 누워 아무 말 없이 하늘을 보았어요. 시간이 조금 흐르자, 포근이 눈에도 별이 하나, 둘, 반짝반짝 보이기 시작했어요.',
        '포근이가 작은 목소리로 말했어요. "여광아, 이제 다 보여. 별이 이렇게 많았구나."',
        '여광이는 꼭 안아 주었어요. "보이지 않던 것도, 좋은 친구와 함께 있으면 보인대."',
        '그 밤, 둘은 오늘 하루 있었던 일을 하나씩 이야기했어요. 아침에 노란 꽃을 본 것, 맛있는 밥을 먹은 것, 친구가 웃어 준 것. 별이 하나씩 반짝일 때마다, 마음속 이야기도 하나씩 반짝했어요.',
        '포근이에게 졸음이 오기 시작했어요. 여광이는 포근이를 꼭 안았어요. "잘 자, 포근아. 별이 우리를 지켜 줄 거야."',
        '아이야, 오늘 밤 네 어깨에도 작은 별이 하나 내려앉았어요. 편안히, 천천히 잠들어요.'
      ]
    },
    {
      id: 'story3', tab: 'story', no: 3, title: '오늘 하루도 수고했어, 우리 아이',
      kind: '마음 휴식', sub: '잠들기 전, 손잡고 나누는 마음 쉼표',
      file: 'audio/story3_goodnight.mp3', dur: 103, lyricsKind: '동화 글',
      note: '부모님과 아이가 손잡고 오늘 좋았던 일을 나누는 시간이에요.',
      story: [
        '우리 아이, 잘 들어 봐요. 지금 이 순간은, 아주 느린 시간이에요.',
        '오늘 하루는 어땠나요. 아침에 눈을 떴을 때는 조금 졸렸지요. 그래도 이를 닦고, 옷을 입고, 집을 나섰어요. 그것만으로도 오늘의 첫걸음은 이미 잘 떼어 놓은 거예요.',
        '엄마, 아빠 손을 잡고 길을 걸었지요. 손이 따뜻했어요. 밥을 먹다가 혹시 조금 흘렸어도 괜찮아요. 그런 것들은 오늘에서 가장 귀여운 부분이니까요.',
        '오늘 재미있었던 일은 뭐였을까요. 친구가 웃었을 때, 그림을 그렸을 때, 조금 놀랐다가 다시 괜찮아졌을 때. 생각해 보면 그런 작은 일들이 몇 개씩 있었어요.',
        '잘 못한 일이 있었더라도, 그것은 잘못이 아니라 그냥 연습이었어요. 오늘의 우리 아이는 어제보다 조금 더 자랐고, 그 조금을 우리는 기억해 두면 돼요.',
        '이제 이불을 덮고, 어깨의 힘을 살살 내려놓아 볼까요. 숨을 한 번 쉬고, 천천히 내뱉어요. 다시 한 번, 더 천천히.',
        '오늘 하루도 정말 수고했어요. 내일 아침에는 햇살이 창문을 두드리고, 우리는 다시 함께 웃을 거예요.',
        '좋은 꿈 꾸렴. 잘 자, 우리 사랑하는 아이.'
      ]
    }
  ];

  var ORDER = { song: ['song1', 'song2', 'song3', 'song4'], story: ['story1', 'story2', 'story3'] };

  function byId(id) {
    for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].id === id) return TRACKS[i];
    return TRACKS[0];
  }

  /* ── 화면 요소 ───────────────────────────── */
  var $ = function (id) { return document.getElementById(id); };
  var audio = $('audio');
  var el = {
    needle: $('needle'), seek: $('seek'), tCur: $('tCur'), tDur: $('tDur'),
    play: $('play'), prev: $('prev'), next: $('next'),
    nowKind: $('nowKind'), nowTitle: $('nowTitle'), nowSub: $('nowSub'),
    list: $('list'), tabs: $('tabs'),
    timerChips: $('timerChips'), timerState: $('timerState'),
    openLyrics: $('openLyrics'), lyricsBtnLabel: $('lyricsBtnLabel'),
    vol: $('vol'), volBtn: $('volBtn'),
    sheet: $('sheet'), sheetBg: $('sheetBg'), sheetClose: $('sheetClose'),
    sheetTitle: $('sheetTitle'), sheetKind: $('sheetKind'), sheetBody: $('sheetBody'),
    sheetPlay: $('sheetPlay'), sheetTextBtn: $('sheetTextBtn'), sheetIn: document.querySelector('.sheet-in'),
    heartBtn: $('heartBtn'), heartCount: $('heartCount'), hbTrack: $('hbTrack'),
    noteForm: $('noteForm'), noteName: $('noteName'), noteText: $('noteText'), noteSend: $('noteSend'),
    notes: $('notes'), cloudState: $('cloudState'), toast: $('toast')
  };

  var state = {
    tab: 'song', current: 'song1', playing: false,
    timerMode: 0, timerEnd: 0, hearted: false, sheetId: null
  };

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.round(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  var toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2400);
  }

  /* ── Firebase (마음 모음) ────────────────── */
  var DB_URL = 'https://pickle-office-qkzo87-default-rtdb.asia-southeast1.firebasedatabase.app';
  var ROOT = 'yeogwang_radio';
  var LS = 'yg_radio_';
  var fbc = { db: null, root: null, ok: false, dead: false };
  var hearts = {};   // { trackId: { deviceId: true } }
  var notes = {};    // { trackId: [ {text,name,ts,id} ] }
  var device = (function () {
    var d = null;
    try { d = localStorage.getItem(LS + 'device'); } catch (e) {}
    if (!d) {
      d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(LS + 'device', d); } catch (e) {}
    }
    return d;
  })();

  function lsGet(k, def) {
    try { var v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : def; }
    catch (e) { return def; }
  }
  function lsSet(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }

  function cloudState(txt, warn) {
    el.cloudState.textContent = txt;
    el.cloudState.classList.toggle('warn', !!warn);
  }

  function initCloud() {
    if (typeof firebase === 'undefined' || !firebase.initializeApp) { fallback('off'); return; }
    try {
      var app = firebase.initializeApp({ databaseURL: DB_URL, projectId: 'pickle-office-qkzo87' }, 'yeogwang-radio');
      fbc.db = app.database();
      fbc.root = fbc.db.ref(ROOT);

      fbc.db.ref('.info/connected').on('value', function (s) {
        if (s.val() === true) { fbc.ok = true; setCloudText(); }
      });

      fbc.root.child('hearts').on('value', function (snap) {
        hearts = snap.val() || {};
        lsSet('hearts', hearts);
        fbc.ok = true;
        renderList(); renderHeart(); setCloudText();
      }, function (err) { fallback(err && err.code); });

      fbc.root.child('notes').on('value', function (snap) {
        var raw = snap.val() || {}, out = {};
        Object.keys(raw).forEach(function (tid) {
          var arr = [];
          Object.keys(raw[tid] || {}).forEach(function (k) {
            var n = raw[tid][k] || {};
            if (n && typeof n.text === 'string') {
              arr.push({ id: k, text: n.text, name: n.name || '', ts: n.ts || 0 });
            }
          });
          arr.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
          out[tid] = arr;
        });
        notes = out;
        lsSet('notes', notes);
        renderList(); renderNotes(); renderHeart(); setCloudText();
      }, function (err) { fallback(err && err.code); });

      setTimeout(function () {
        if (!fbc.ok && !fbc.dead) fallback('timeout');
      }, 9000);
    } catch (e) {
      fallback('sdk');
    }
  }

  function fallback(reason) {
    if (fbc.dead) return;
    fbc.dead = true; fbc.ok = false;
    hearts = lsGet('hearts', {}) || {};
    notes = lsGet('notes', {}) || {};
    renderList(); renderHeart(); renderNotes();
    cloudState('지금은 이 기기에만 마음이 저장돼요 (연결되면 함께 모여요)', true);
    if (reason === 'PERMISSION_DENIED') console.warn('yeogwang_radio 규칙 확인 필요');
  }

  function setCloudText() {
    if (!fbc.ok) { cloudState('마음을 모으는 중…'); return; }
    var n = 0;
    Object.keys(hearts).forEach(function (t) { n += Object.keys(hearts[t] || {}).length; });
    cloudState('이 라디오에 모인 하트 ' + n + '개 · 한마디는 모두에게 보여요');
  }

  function heartCountOf(tid) {
    return Object.keys((hearts || {})[tid] || {}).length;
  }
  function noteListOf(tid) { return (notes || {})[tid] || []; }

  function isHearted(tid) {
    return !!((hearts || {})[tid] || {})[device];
  }

  function setHeart(tid, on) {
    if (!hearts[tid]) hearts[tid] = {};
    if (on) hearts[tid][device] = true; else delete hearts[tid][device];
    lsSet('hearts', hearts);
    renderList(); renderHeart();
    if (!fbc.root || fbc.dead) return;
    var ref = fbc.root.child('hearts').child(tid).child(device);
    var p = on ? ref.set(true) : ref.remove();
    Promise.resolve(p).catch(function (e) {
      console.warn('heart', e && e.code);
      toast('마음을 보내지 못했어요. 잠시 뒤 다시 해 주세요.');
    });
  }

  var lastNote = 0;
  function sendNote(tid, name, text) {
    var now = Date.now();
    if (now - lastNote < 15000) { toast('조금 있다가 다시 남겨 주세요'); return Promise.resolve(false); }
    lastNote = now;
    var item = { text: text, name: name, ts: now };

    if (!fbc.root || fbc.dead) {
      if (!notes[tid]) notes[tid] = [];
      notes[tid].unshift({ id: 'l' + now.toString(36), text: text, name: name, ts: now });
      lsSet('notes', notes);
      renderList(); renderNotes();
      toast('이 기기에 남겼어요');
      return Promise.resolve(true);
    }
    return fbc.root.child('notes').child(tid).push(item).then(function () {
      toast('마음 한마디를 남겼어요');
      return true;
    }).catch(function (e) {
      console.warn('note', e && e.code);
      if (!notes[tid]) notes[tid] = [];
      notes[tid].unshift({ id: 'l' + now.toString(36), text: text, name: name, ts: now });
      lsSet('notes', notes);
      renderList(); renderNotes();
      toast('연결이 잠깐 끊겨 이 기기에 남겼어요');
      return false;
    });
  }

  /* ── 목록 그리기 ─────────────────────────── */
  function svgHeart() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.9a4.4 4.4 0 0 1 7.5 3c0 5-7.5 9.6-7.5 9.6z"/></svg>';
  }
  function svgNote() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 6h16v10H9l-5 4z"/></svg>';
  }

  function renderList() {
    var ids = ORDER[state.tab], html = '';
    ids.forEach(function (id, i) {
      var t = byId(id);
      var on = (id === state.current);
      var hc = heartCountOf(id), nc = noteListOf(id).length;
      html += '<article class="track' + (on ? ' on' : '') + '" data-id="' + id + '">' +
        '<button class="track-no" data-act="play" aria-label="' + esc(t.title) + ' 재생">' +
        (on && state.playing ? '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>' : (t.tab === 'song' ? t.no : '🌙')) +
        '</button>' +
        '<div class="track-body">' +
        '<div class="track-title">' + esc(t.title) + '</div>' +
        '<div class="track-meta"><span>' + esc(t.kind) + '</span><span>·</span><span>' + fmt(t.dur) + '</span></div>' +
        '</div>' +
        '<div class="track-acts">' +
        '<button class="tact' + (isHearted(id) ? ' hearted' : '') + '" data-act="heart" aria-label="' + esc(t.title) + ' 하트" aria-pressed="' + (isHearted(id) ? 'true' : 'false') + '">' + svgHeart() + '<span>' + hc + '</span></button>' +
        '<button class="tact" data-act="note" aria-label="' + esc(t.title) + ' 한마디 보기">' + svgNote() + '<span>' + nc + '</span></button>' +
        '<button class="tact tact-lyric" data-act="lyrics" aria-label="' + esc(t.title) + ' ' + t.lyricsKind + ' 보기">' + (t.tab === 'song' ? '가사' : '동화') + '</button>' +
        '</div></article>';
    });
    el.list.innerHTML = html;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderHeart() {
    var t = byId(state.current);
    var hc = heartCountOf(t.id), on = isHearted(t.id);
    el.heartCount.textContent = hc;
    el.heartBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.heartBtn.setAttribute('aria-label', (on ? '이 곡 하트 취소' : '이 곡에 하트 보내기') + ' — ' + t.title);
    el.hbTrack.textContent = t.title;
  }

  function renderNotes() {
    var list = noteListOf(state.current);
    if (!list.length) {
      el.notes.innerHTML = '<li class="empty">아직 한마디가 없어요. 이 곡을 들은 마음을 처음으로 남겨 보세요.</li>';
      return;
    }
    var html = '';
    list.slice(0, 6).forEach(function (n) {
      html += '<li><span class="who">' + esc(n.name || '여광 가족') + '</span>' + esc(n.text) +
        '<span class="when">' + when(n.ts) + '</span></li>';
    });
    el.notes.innerHTML = html;
  }

  function when(ts) {
    if (!ts) return '';
    var d = new Date(ts), now = new Date();
    var same = d.toDateString() === now.toDateString();
    var hh = d.getHours(), mm = d.getMinutes();
    if (same) return (hh < 12 ? '오전 ' : '오후 ') + (hh % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm;
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  /* ── 재생 ───────────────────────────────── */
  function setTrack(id, autoplay) {
    var t = byId(id);
    state.current = id;
    audio.src = t.file;
    el.nowTitle.textContent = t.title;
    el.nowKind.textContent = t.tab === 'song' ? '지금 나오는 노래' : '지금 나오는 이야기';
    el.nowSub.textContent = t.kind + ' · ' + t.sub;
    el.lyricsBtnLabel.textContent = t.lyricsKind + ' 보기';
    el.tDur.textContent = fmt(t.dur);
    el.tCur.textContent = '0:00';
    el.seek.value = 0;
    el.seek.style.setProperty('--fill', '0%');
    el.needle.style.setProperty('--p', '0');
    renderList(); renderHeart(); renderNotes();
    if (navigator.mediaSession && window.MediaMetadata) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.title, artist: '국공립 여성의광장어린이집', album: '여광 라디오'
        });
      } catch (e) {}
    }
    if (autoplay) play();
  }

  function play() {
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function (e) {
        console.warn('play', e && e.name);
        setPlaying(false);
        toast('재생을 시작하지 못했어요. 다시 눌러 주세요.');
      });
    }
  }

  function setPlaying(on) {
    state.playing = on;
    el.play.classList.toggle('is-playing', on);
    document.querySelector('.radio').classList.toggle('is-playing', on);
    el.play.setAttribute('aria-label', on ? '일시정지' : '재생');
    if (document.querySelector('.ctl-main')) document.querySelector('.ctl-main').classList.toggle('is-playing', on);
    renderList();
  }

  function toggle() {
    if (!audio.src) { setTrack(state.current, true); return; }
    if (audio.paused) play(); else audio.pause();
  }

  function step(dir) {
    var ids = ORDER[state.tab], i = ids.indexOf(state.current);
    if (i < 0) i = 0;
    var n = (i + dir + ids.length) % ids.length;
    setTrack(ids[n], true);
  }

  function setTab(tab) {
    if (state.tab === tab) return;
    state.tab = tab;
    Array.prototype.forEach.call(el.tabs.querySelectorAll('.tab'), function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderList();
  }

  /* ── 잠자리 타이머 ───────────────────────── */
  var tick = null;
  function setTimer(min) {
    state.timerMode = min;
    Array.prototype.forEach.call(el.timerChips.querySelectorAll('.chip'), function (c) {
      c.classList.toggle('on', Number(c.getAttribute('data-min')) === min);
    });
    if (min > 0) {
      state.timerEnd = Date.now() + min * 60000;
      el.timerState.hidden = false;
      updateTimerText();
      clearInterval(tick);
      tick = setInterval(updateTimerText, 1000);
      toast(min + '분 뒤에 조용히 꺼드릴게요');
    } else if (min === -1) {
      state.timerEnd = 0;
      el.timerState.hidden = false;
      el.timerState.textContent = '이 곡이 끝나면 멈춰요';
      clearInterval(tick);
      toast('이 곡이 끝나면 멈출게요');
    } else {
      state.timerEnd = 0;
      el.timerState.hidden = true;
      clearInterval(tick);
    }
  }

  function updateTimerText() {
    if (!state.timerEnd) return;
    var left = state.timerEnd - Date.now();
    if (left <= 0) {
      clearInterval(tick);
      audio.pause();
      setTimer(0);
      toast('달빛 타이머로 라디오를 껐어요. 잘 자요 🌙');
      return;
    }
    var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    el.timerState.textContent = m + '분 ' + (s < 10 ? '0' : '') + s + '초 뒤에 꺼져요';
  }

  /* ── 가사·동화 시트 ──────────────────────── */
  var openedFromTrack = null;
  function openSheet(id) {
    var t = byId(id);
    state.sheetId = id;
    openedFromTrack = id;
    el.sheetKind.textContent = t.lyricsKind + ' · ' + t.kind;
    el.sheetTitle.textContent = t.title;
    var body = '';
    if (t.tab === 'song') {
      body = '<div class="song">';
      t.lyrics.forEach(function (part) {
        body += '<span class="part">' + esc(part.label) + '</span>';
        part.lines.forEach(function (ln) { body += '<p class="verse">' + esc(ln) + '</p>'; });
      });
      body += '</div><span class="part">들으며</span><p class="verse" style="color:#5C6A5E;font-size:14px;line-height:1.9">' + esc(t.note) + '</p>';
    } else {
      body = '<div class="story">';
      t.story.forEach(function (p) { body += '<p>' + esc(p) + '</p>'; });
      body += '</div>';
    }
    el.sheetBody.innerHTML = body;
    el.sheetBody.scrollTop = 0;
    el.sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    el.sheetClose.focus();
  }
  function closeSheet() {
    el.sheet.hidden = true;
    document.body.style.overflow = '';
    state.sheetId = null;
  }

  /* ── 이벤트 ─────────────────────────────── */
  el.play.addEventListener('click', toggle);
  el.prev.addEventListener('click', function () {
    if (audio.currentTime > 4) { audio.currentTime = 0; return; }
    step(-1);
  });
  el.next.addEventListener('click', function () { step(1); });

  el.seek.addEventListener('input', function () {
    var d = audio.duration || byId(state.current).dur;
    if (!isFinite(d) || !d) return;
    audio.currentTime = (el.seek.value / 1000) * d;
    updateProgress();
  });

  el.vol.addEventListener('input', function () {
    audio.volume = el.vol.value / 100;
    try { localStorage.setItem(LS + 'vol', el.vol.value); } catch (e) {}
    el.volBtn.classList.toggle('muted', audio.volume === 0);
  });
  el.volBtn.addEventListener('click', function () {
    if (audio.volume > 0) {
      audio.dataset.prevVol = audio.volume;
      audio.volume = 0; el.vol.value = 0;
    } else {
      audio.volume = Number(audio.dataset.prevVol || 0.9);
      el.vol.value = Math.round(audio.volume * 100);
    }
    el.volBtn.classList.toggle('muted', audio.volume === 0);
    try { localStorage.setItem(LS + 'vol', el.vol.value); } catch (e) {}
  });

  el.timerChips.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    setTimer(Number(b.getAttribute('data-min')));
  });

  el.openLyrics.addEventListener('click', function () { openSheet(state.current); });
  el.sheetClose.addEventListener('click', closeSheet);
  el.sheetBg.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !el.sheet.hidden) closeSheet();
  });
  el.sheetTextBtn.addEventListener('click', function () {
    var big = el.sheetBody.classList.toggle('big');
    el.sheetTextBtn.setAttribute('aria-pressed', big ? 'true' : 'false');
    el.sheetTextBtn.textContent = big ? '글씨 보통' : '글씨 크게';
  });
  el.sheetPlay.addEventListener('click', function () {
    var id = state.sheetId; closeSheet();
    if (!id) return;
    if (id === state.current) { play(); return; }
    setTab(byId(id).tab);
    setTrack(id, true);
  });

  el.tabs.addEventListener('click', function (e) {
    var b = e.target.closest('.tab');
    if (b) setTab(b.getAttribute('data-tab'));
  });

  el.list.addEventListener('click', function (e) {
    var card = e.target.closest('.track');
    if (!card) return;
    var id = card.getAttribute('data-id');
    var act = e.target.closest('[data-act]');
    var what = act ? act.getAttribute('data-act') : 'play';

    if (what === 'heart') { setHeart(id, !isHearted(id)); return; }
    if (what === 'lyrics') { openSheet(id); return; }
    if (what === 'note') {
      if (state.current !== id) { setTab(byId(id).tab); setTrack(id, false); }
      renderHeart(); renderNotes();
      document.querySelector('.heartbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { el.noteText.focus({ preventScroll: true }); }, 420);
      return;
    }
    // 재생
    if (state.current === id) { toggle(); return; }
    setTrack(id, true);
  });

  el.heartBtn.addEventListener('click', function () {
    var on = !isHearted(state.current);
    setHeart(state.current, on);
    el.heartBtn.classList.remove('pop');
    void el.heartBtn.offsetWidth;
    el.heartBtn.classList.add('pop');
    if (on) toast('마음을 보냈어요 💛');
  });

  el.noteForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = (el.noteText.value || '').trim();
    if (!text) { el.noteText.focus(); return; }
    var name = (el.noteName.value || '').trim();
    el.noteSend.disabled = true;
    sendNote(state.current, name, text).then(function () {
      el.noteText.value = '';
      el.noteSend.disabled = false;
    });
  });

  /* ── 오디오 이벤트 ───────────────────────── */
  function updateProgress() {
    var d = audio.duration;
    if (!isFinite(d) || !d) d = byId(state.current).dur;
    var p = d ? audio.currentTime / d : 0;
    el.seek.value = Math.round(p * 1000);
    el.seek.style.setProperty('--fill', (p * 100) + '%');
    el.needle.style.setProperty('--p', p);
    el.tCur.textContent = fmt(audio.currentTime);
    if (isFinite(audio.duration) && audio.duration > 0) el.tDur.textContent = fmt(audio.duration);
    if (state.timerMode === -1) {
      var left = Math.max(0, d - audio.currentTime);
      el.timerState.textContent = '이 곡이 끝나면 멈춰요 · ' + fmt(left) + ' 남음';
    }
  }

  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', function () {
    el.tDur.textContent = fmt(audio.duration);
    updateProgress();
  });
  audio.addEventListener('play', function () { setPlaying(true); });
  audio.addEventListener('pause', function () { setPlaying(false); });
  audio.addEventListener('waiting', function () { el.play.classList.add('loading'); });
  audio.addEventListener('playing', function () { el.play.classList.remove('loading'); });
  audio.addEventListener('ended', function () {
    if (state.timerMode === -1) {
      setTimer(0);
      setPlaying(false);
      toast('이 곡이 끝나서 라디오를 멈췄어요. 잘 자요 🌙');
      return;
    }
    var ids = ORDER[state.tab], i = ids.indexOf(state.current);
    if (i < ids.length - 1) setTrack(ids[i + 1], true);
    else { audio.currentTime = 0; setPlaying(false); }
  });
  audio.addEventListener('error', function () {
    toast('음원을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    setPlaying(false);
  });

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', function () { play(); });
      navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { step(-1); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { step(1); });
    } catch (e) {}
  }

  /* ── 첫 화면 ─────────────────────────────── */
  var v = lsGet('vol', 90);
  el.vol.value = v;
  audio.volume = Number(v) / 100;
  el.volBtn.classList.toggle('muted', audio.volume === 0);
  setTrack('song1', false);
  setPlaying(false);
  initCloud();
  updateProgress();
})();
