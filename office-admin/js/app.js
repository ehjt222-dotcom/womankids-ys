/* 여광 모바일 교무실 — 화면 */
(function () {
  'use strict';
  var CFG = window.OA;
  var Store = window.OAStore;
  var R = window.OAReciept;

  var S = {
    state: { staff: [], training: {}, circulars: [], signs: {}, safety: {}, duty: {}, contacts: [], meta: {}, seeded: false },
    loaded: false
  };
  var UI = {
    tab: 'home',
    teacher: null,
    matrix: false,
    safeDate: R.todayStr(),
    openCirc: null,
    modalKind: '',
    admin: false,
    noticeEdit: false,
    receiptInit: false,
    receipt: {},
    checker: ''
  };

  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function dateLabel(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return s || '';
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return m[1] + '년 ' + Number(m[2]) + '월 ' + Number(m[3]) + '일 (' + WD[d.getDay()] + ')';
  }
  function shortDate(ts) {
    var d = new Date(ts || Date.now());
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function localDate(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function timeLabel(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var today = todayStr();
    var ds = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    var t = pad(d.getHours()) + ':' + pad(d.getMinutes());
    return ds === today ? '오늘 ' + t : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + t;
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

  function toast(msg, isErr) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast on' + (isErr ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.className = 'toast'; }, isErr ? 3200 : 1900);
  }
  function save(promise, okMsg) {
    if (!promise) return;
    promise.then(function () {
      if (okMsg) toast(okMsg);
    }).catch(function (e) {
      console.error('저장 실패', e);
      toast('저장하지 못했어요. 연결을 확인해 주세요.', true);
    });
  }

  /* ── 관리자 잠금 ─────────────────────────── */
  function loadAdmin() {
    try {
      var v = Number(sessionStorage.getItem('oa-admin') || 0);
      UI.admin = v > Date.now();
    } catch (e) { UI.admin = false; }
  }
  function setAdmin(on) {
    UI.admin = on;
    try { sessionStorage.setItem('oa-admin', on ? String(Date.now() + 30 * 60 * 1000) : '0'); } catch (e) {}
    renderLock();
  }
  function renderLock() {
    var b = $('btnLock');
    if (!b) return;
    b.className = 'tb-lock' + (UI.admin ? ' on' : '');
    b.innerHTML = '<span class="tb-lock-ico">' + (UI.admin ? '🔓' : '🔒') + '</span><span class="tb-lock-txt">원장님</span>';
  }
  function requireAdmin(fn) {
    if (UI.admin) { fn(); return; }
    openModal(
      '<h2>원장님 확인</h2>' +
      '<p class="m-sub">선생님 명단·회람 등록·연락망 수정은 원장님 비밀번호가 필요해요.</p>' +
      '<input class="pass-input" id="passInput" type="password" inputmode="numeric" autocomplete="off" placeholder="••••">' +
      '<div class="m-error" id="passErr"></div>' +
      '<div class="modal-actions"><button class="btn btn-line" data-act="modal-close">취소</button>' +
      '<button class="btn btn-main" id="passOk">확인</button></div>'
    );
    var input = $('passInput');
    var go = function () {
      if (input.value.trim() === CFG.adminPass) {
        setAdmin(true);
        closeModal();
        toast('원장님, 반가워요 🌿');
        setTimeout(fn, 120);
      } else {
        $('passErr').textContent = '비밀번호가 맞지 않아요.';
        input.value = '';
        input.focus();
      }
    };
    $('passOk').addEventListener('click', go);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    setTimeout(function () { input.focus(); }, 120);
  }

  /* ── 모달 ───────────────────────────── */
  function openModal(html, wide) {
    var root = $('modalRoot');
    UI.modalKind = 'other';
    root.innerHTML =
      '<div class="modal-back" data-act="modal-close"></div>' +
      '<div class="modal"' + (wide ? ' style="max-width:720px"' : '') + '>' +
      '<div class="modal-grip"></div>' +
      '<button class="modal-close" data-act="modal-close" aria-label="닫기">✕</button>' +
      html + '</div>';
    root.classList.add('on');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    var root = $('modalRoot');
    root.classList.remove('on');
    root.innerHTML = '';
    document.body.style.overflow = '';
    UI.openCirc = null;
    UI.modalKind = '';
  }
  function refreshModal(html) {
    var m = document.querySelector('#modalRoot .modal');
    if (!m) return;
    var keep = m.scrollTop;
    m.innerHTML = '<div class="modal-grip"></div><button class="modal-close" data-act="modal-close" aria-label="닫기">✕</button>' + html;
    m.scrollTop = keep;
  }

  /* ── 상태 계산 ─────────────────────────── */
  function trainingStats() {
    var staff = S.state.staff || [];
    var T = CFG.trainings;
    var perStaff = {}, perTrain = {}, done = 0;
    staff.forEach(function (s) { perStaff[s.id] = 0; });
    T.forEach(function (t) { perTrain[t.id] = 0; });
    var tr = S.state.training || {};
    staff.forEach(function (s) {
      var row = tr[s.id] || {};
      T.forEach(function (t) {
        if (row[t.id] === true) { done++; perStaff[s.id]++; perTrain[t.id]++; }
      });
    });
    var total = staff.length * T.length;
    return { staff: staff, total: total, done: done, perStaff: perStaff, perTrain: perTrain, pct: pct(done, total) };
  }
  function circInfo(c) {
    var signed = (S.state.signs || {})[c.id] || {};
    var staff = S.state.staff || [];
    var pending = staff.filter(function (s) { return !signed[s.id]; });
    return { signed: signed, pending: pending, done: staff.length - pending.length, total: staff.length };
  }
  function safetyInfo(date) {
    var d = (S.state.safety || {})[date] || {};
    var items = CFG.safetyItems;
    var done = items.filter(function (i) { return d[i.id]; });
    return { d: d, done: done.length, total: items.length, memo: (d.memo && d.memo.memo) || '' };
  }
  function dutyInfo(date) {
    return (S.state.duty || {})[date] || {};
  }
  function dutySummary(date) {
    var d = dutyInfo(date);
    var out = {};
    Object.keys(d).forEach(function (k) {
      var s = (d[k] || {}).s || '출근';
      if (s !== '출근') out[s] = (out[s] || 0) + 1;
    });
    return out;
  }
  function pendingTotal() {
    var n = 0, circN = 0;
    (S.state.circulars || []).forEach(function (c) {
      var info = circInfo(c);
      if (info.pending.length) { n += info.pending.length; circN++; }
    });
    return { pairs: n, circs: circN };
  }

  /* ── 홈 ───────────────────────────── */
  function renderHome() {
    var st = trainingStats();
    var pend = pendingTotal();
    var safe = safetyInfo(UI.safeDate);
    var duty = dutySummary(todayStr());
    var staffN = (S.state.staff || []).length;
    var notice = (S.state.meta || {}).notice || '';
    var dutyKeys = Object.keys(duty);
    var dutyN = dutyKeys.reduce(function (a, k) { return a + duty[k]; }, 0);
    var dutyText = dutyKeys.length
      ? dutyKeys.map(function (k) { return k + ' ' + duty[k]; }).join(' · ')
      : '모두 출근';
    var trainerNames = (S.state.staff || []).map(function (s) { return s.name; });

    var html = '' +
      '<div class="hello">' +
        '<div class="hello-date">' + esc(dateLabel(todayStr())) + '</div>' +
        '<h2>오늘도 수고 많으세요,<br>원장님 🌿</h2>' +
        '<p>' + esc(CFG.school) + '<br>' + esc(CFG.hours) + ' · ' + esc(CFG.tel) + '</p>' +
        '<div class="hello-people">👩‍🏫 선생님 <b>' + staffN + '명</b> · 의무교육 <b>' + st.done + '/' + st.total + '</b>칸 완료</div>' +
      '</div>' +

      '<div class="card notice-card">' +
        '<div class="notice-top">' +
          '<h3>📣 오늘의 전달사항</h3>' +
          (UI.admin
            ? (UI.noticeEdit
              ? '<button class="btn btn-sm btn-main" data-act="notice-save">저장</button>'
              : '<button class="btn btn-sm btn-soft" data-act="notice-edit">고치기</button>')
            : '') +
        '</div>' +
        (UI.noticeEdit
          ? '<textarea class="notice-edit" id="noticeInput" maxlength="300">' + esc(notice) + '</textarea>' +
            '<div class="stat-foot">저장하면 선생님들 폰에도 바로 보여요.</div>'
          : '<div class="notice-body">' + (notice ? esc(notice) : '전달사항을 남겨 보세요.') + '</div>') +
      '</div>' +

      '<div class="stats">' +
        statCard('📋 의무교육 이수율', st.pct + '<small>%</small>', st.done + '/' + st.total + '칸 완료', false, 'training') +
        statCard('✍️ 회람 미확인', (pend.pairs || 0) + '<small>명</small>', pend.circs ? '회람 ' + pend.circs + '개 남음' : '모두 확인했어요', pend.pairs > 0, 'circular') +
        statCard('🛡️ 오늘 안전점검', safe.done + '<small>/' + safe.total + '</small>', safe.done === safe.total ? '오늘 점검 완료' : '아직 ' + (safe.total - safe.done) + '항목 남음', safe.done < safe.total, 'safety') +
        statCard('🌤️ 연차·당직', dutyN + '<small>명</small>', esc(dutyText), false, 'safety') +
      '</div>' +

      '<div class="quick">' +
        '<button data-act="circ-add"><i>✍️</i><div>회람 올리기<span>공문·지침 서명 받기</span></div></button>' +
        '<button data-act="go" data-go="receipt"><i>🧾</i><div>지출품의서<span>영수증으로 바로 만들기</span></div></button>' +
        '<button data-act="go" data-go="safety"><i>🛡️</i><div>오늘 안전점검<span>7가지 원터치 체크</span></div></button>' +
        '<button data-act="go" data-go="contact"><i>📞</i><div>비상연락망<span>구청·센터·119 바로 걸기</span></div></button>' +
      '</div>' +

      '<div class="tip">' +
        '<b>📱 폰 홈 화면에 두고 쓰세요.</b><br>' +
        '아이폰은 사파리 <b>공유 → 홈 화면에 추가</b>, 안드로이드는 크롬 <b>⋮ → 홈 화면에 추가</b>를 누르면 앱처럼 열려요.' +
      '</div>' +

      (trainerNames.length ? '<div class="stat-foot" style="margin-top:12px;text-align:center">' + esc(trainerNames.join(' · ')) + '</div>' : '');

    $('view-home').innerHTML = html;
  }
  function statCard(label, value, foot, warn, tab) {
    return '<button class="stat' + (warn ? ' warn' : '') + '" data-act="go" data-go="' + tab + '">' +
      '<div class="stat-lab">' + label + '</div>' +
      '<div class="stat-val">' + value + '</div>' +
      '<div class="stat-foot">' + foot + '</div>' +
      '</button>';
  }

  /* ── 연수 ───────────────────────────── */
  function renderTraining() {
    var st = trainingStats();
    var staff = st.staff;
    if (!UI.teacher || !staff.some(function (s) { return s.id === UI.teacher; })) {
      // 미이수 많은 선생님을 먼저 보여 줍니다.
      var pick = staff[0];
      var low = null;
      staff.forEach(function (s) {
        if (low === null || st.perStaff[s.id] < st.perStaff[low.id]) low = s;
      });
      UI.teacher = (low && st.perStaff[low.id] < CFG.trainings.length) ? low.id : (pick ? pick.id : null);
    }

    var html = '' +
      '<div class="hero">' +
        '<div class="hero-top">' +
          '<div><div class="hero-cap">우리 원 전체 법정의무교육</div>' +
            '<div class="hero-num">' + st.pct + '<small>%</small></div></div>' +
          '<div class="stat-foot" style="text-align:right">' + st.done + ' / ' + st.total + '칸<br>선생님 ' + staff.length + '명 × 9개 교육</div>' +
        '</div>' +
        '<div class="bar"><i style="width:' + st.pct + '%"></i></div>' +
        '<div class="hero-foot"><span>미이수 ' + (st.total - st.done) + '칸</span><span>' + (st.total - st.done === 0 ? '올해 모두 이수했어요 🎉' : '남은 교육을 눌러 체크하세요') + '</span></div>' +
      '</div>' +

      '<div class="sec" style="margin-top:16px">' +
        '<div class="sec-head"><h2>👩‍🏫 선생님을 골라 주세요</h2>' +
          '<button class="btn btn-sm btn-ghost" data-act="staff-edit">명단 편집</button></div>' +
        '<div class="who">' +
          staff.map(function (s) {
            var n = st.perStaff[s.id] || 0;
            return '<button class="' + (s.id === UI.teacher ? 'on' : '') + (n >= CFG.trainings.length ? ' done' : '') + '" data-act="pick-teacher" data-sid="' + s.id + '">' +
              esc(s.name) + '<small>' + n + '/9</small></button>';
          }).join('') +
        '</div>' +
        (staff.length > 3 ? '<div class="stat-foot" style="margin:4px 2px 0">← → 옆으로 밀면 선생님이 더 보여요</div>' : '') +
      '</div>';

    var sel = staff.filter(function (s) { return s.id === UI.teacher; })[0];
    if (sel) {
      var row = (S.state.training || {})[sel.id] || {};
      var doneN = st.perStaff[sel.id] || 0;
      html += '<div class="card">' +
        '<div class="sec-head" style="margin-bottom:6px">' +
          '<h2>' + esc(sel.name) + '</h2>' +
          '<span class="aside">' + doneN + ' / 9 이수</span>' +
        '</div>' +
        '<div class="bar" style="margin-bottom:6px"><i style="width:' + pct(doneN, 9) + '%"></i></div>' +
        '<ul class="t-list">' +
        CFG.trainings.map(function (t) {
          var on = row[t.id] === true;
          return '<li class="t-row">' +
            '<div class="t-ico">' + t.icon + '</div>' +
            '<div class="t-main"><div class="t-name">' + esc(t.name) + '</div>' +
              '<div class="t-sub">' + esc(t.desc) + '</div></div>' +
            '<button class="t-check' + (on ? ' on' : '') + '" data-act="train-toggle" data-sid="' + sel.id + '" data-tid="' + t.id + '" aria-label="' + esc(t.name) + ' 이수">' + (on ? '✓' : '') + '</button>' +
            '</li>';
        }).join('') +
        '</ul>' +
        '</div>' +
        '<div class="t-legend"><span class="names">누르면 바로 저장되고, 다른 선생님 폰에도 보여요.</span>' +
          '<button class="btn btn-sm btn-line" data-act="toggle-matrix">' + (UI.matrix ? '표 접기' : '전체 현황표 보기') + '</button></div>';
    }

    if (UI.matrix) {
      html += '<div class="sec" style="margin-top:14px"><div class="sec-head"><h2>📊 전체 현황표</h2><span class="aside">✓ = 이수</span></div>' +
        '<div class="matrix-wrap"><table class="matrix"><thead><tr><th class="rowh">교육</th>' +
        staff.map(function (s) { return '<th>' + esc(s.name.replace(' 담임', '')) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        CFG.trainings.map(function (t) {
          return '<tr><th class="rowh">' + esc(t.short) + '</th>' +
            staff.map(function (s) {
              var on = ((S.state.training || {})[s.id] || {})[t.id] === true;
              return '<td class="cell' + (on ? ' on' : '') + '" data-act="train-toggle" data-sid="' + s.id + '" data-tid="' + t.id + '">' + (on ? '✓' : '·') + '</td>';
            }).join('') + '</tr>';
        }).join('') +
        '</tbody><tfoot><tr><td class="rowh" style="background:#FAF7EF">이수 합계</td>' +
        staff.map(function (s) { return '<td>' + (st.perStaff[s.id] || 0) + '/9</td>'; }).join('') +
        '</tr></tfoot></table></div></div>';
    }

    $('view-training').innerHTML = html;
  }

  /* ── 회람 ───────────────────────────── */
  function renderCircular() {
    var list = S.state.circulars || [];
    var staff = S.state.staff || [];
    var aggPending = [];
    var circN = 0;
    list.forEach(function (c) {
      var info = circInfo(c);
      if (info.pending.length) {
        circN++;
        info.pending.forEach(function (s) { if (aggPending.indexOf(s.name) < 0) aggPending.push(s.name); });
      }
    });

    var html = '';
    if (list.length && circN) {
      html += '<div class="alert-card"><h3>⏳ 아직 확인 전인 선생님이 있어요</h3>' +
        '<p>회람 ' + circN + '개에 서명이 남아 있어요. 카드를 눌러 확인 서명을 받아 주세요.</p>' +
        '<div class="who-line">' + aggPending.map(function (n) { return '<span class="mini-chip">' + esc(n) + '</span>'; }).join('') + '</div></div>';
    }

    html += '<div class="sec-head"><h2>✍️ 회람 서명판</h2>' +
      '<button class="btn btn-sm btn-main" data-act="circ-add">＋ 회람 등록</button></div>';

    if (!list.length) {
      html += '<div class="card"><div class="empty"><b>아직 올린 회람이 없어요</b>공문·지침을 올리면 선생님들이 폰으로 바로 확인 서명할 수 있어요.</div>' +
        '<button class="btn btn-main btn-w" data-act="circ-add">첫 회람 올리기</button></div>';
    } else {
      html += '<div class="circ-list">' + list.map(function (c) {
        var info = circInfo(c);
        var p = pct(info.done, info.total);
        return '<button class="circ' + (info.pending.length ? ' pending' : '') + '" data-act="circ-open" data-id="' + c.id + '">' +
          '<div class="circ-top"><div><h3>' + esc(c.title) + '</h3>' +
            '<div class="meta">' + esc(shortDate(c.ts)) + ' · ' + esc(c.by || '원장') + (c.due ? ' · ~' + esc(c.due) : '') + '</div></div>' +
            (info.pending.length ? '<span class="chip terra">미확인 ' + info.pending.length + '</span>' : '<span class="chip sage">확인 완료</span>') +
          '</div>' +
          '<div class="bar' + (p < 100 ? ' terra' : '') + '"><i style="width:' + p + '%"></i></div>' +
          '<div class="circ-foot"><span class="done-n">' + info.done + '/' + info.total + ' 확인</span>' +
            '<span class="' + (info.pending.length ? 'pend' : 'done-n') + '">' + (info.pending.length ? info.pending.map(function (s) { return s.name; }).join(', ') + ' 대기' : '모두 서명했어요') + '</span></div>' +
          '</button>';
      }).join('') + '</div>';
    }

    html += '<div class="tip" style="margin-top:14px">선생님은 자기 이름 옆 <b>서명</b>을 눌러 손가락으로 사인하거나, <b>확인</b>만 눌러도 돼요. 미확인 선생님은 위에 빨갛게 모아 보여요.</div>';

    $('view-circular').innerHTML = html;
  }

  function circDetailHTML(c) {
    var info = circInfo(c);
    var staff = S.state.staff || [];
    return '<h2>' + esc(c.title) + '</h2>' +
      '<p class="m-sub">' + esc(dateLabel(localDate(c.ts))) + ' · ' + esc(c.by || '원장') + (c.due ? ' · 확인 기한 ' + esc(c.due) : '') + '</p>' +
      (c.body ? '<div class="m-body">' + esc(c.body) + '</div>' : '') +
      '<div class="sec-head" style="margin:16px 0 4px"><h2>선생님 확인</h2><span class="aside">' + info.done + '/' + info.total + '</span></div>' +
      '<ul class="sign-list">' + staff.map(function (s) {
        var sg = info.signed[s.id];
        return '<li class="sign-row">' +
          '<div class="sign-who"><div class="sign-name">' + esc(s.name) + '</div>' +
            '<div class="sign-time">' + (sg ? '확인 ' + timeLabel(sg.ts) : '아직 확인 전') + '</div></div>' +
          '<div class="sign-act">' +
            (sg && sg.sig ? '<img class="sign-img" src="' + esc(sg.sig) + '" alt="서명">' : '') +
            (sg
              ? '<button class="sign-btn done" data-act="circ-unsign" data-cid="' + c.id + '" data-sid="' + s.id + '">✓ 확인</button>'
              : '<button class="sign-btn" data-act="circ-sign" data-cid="' + c.id + '" data-sid="' + s.id + '">서명</button>') +
          '</div></li>';
      }).join('') + '</ul>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-line" data-act="circ-del" data-id="' + c.id + '">삭제</button>' +
        '<button class="btn btn-main" data-act="modal-close">닫기</button>' +
      '</div>';
  }
  function openCirc(id) {
    var c = (S.state.circulars || []).filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    UI.openCirc = id;
    openModal(circDetailHTML(c));
    UI.modalKind = 'circ';
  }

  function signatureCanvasInit() {
    var cv = $('sigCanvas');
    if (!cv) return;
    var rect = cv.getBoundingClientRect();
    var ratio = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(rect.width * ratio);
    cv.height = Math.round(rect.height * ratio);
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#22382b';
    var drawing = false, ink = false, last = null;

    function pos(e) {
      var r = cv.getBoundingClientRect();
      var t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }
    function down(e) {
      e.preventDefault();
      drawing = true; ink = true; last = pos(e);
      ctx.beginPath();
      ctx.arc(last.x, last.y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = '#22382b';
      ctx.fill();
    }
    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      var p = pos(e);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    }
    function up() { drawing = false; }
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointerleave', up);
    window.addEventListener('pointerup', up);

    signatureCanvasInit.clear = function () {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ink = false;
    };
    signatureCanvasInit.ink = function () { return ink; };
    signatureCanvasInit.data = function () {
      var data = cv.toDataURL('image/jpeg', 0.72);
      if (data.length > 36000) data = cv.toDataURL('image/jpeg', 0.5);
      return data;
    };
  }

  function openSignature(cid, sid) {
    var staff = (S.state.staff || []).filter(function (s) { return s.id === sid; })[0];
    var name = staff ? staff.name : '';
    openModal(
      '<h2>' + esc(name) + ' 서명</h2>' +
      '<p class="m-sub">아래 칸에 손가락으로 사인해 주세요. 서명하면 확인한 것으로 기록돼요.</p>' +
      '<div class="sig-wrap"><canvas id="sigCanvas"></canvas></div>' +
      '<div class="sig-tip">서명이 어려우면 <b>확인만 누르기</b>를 눌러도 괜찮아요.</div>' +
      '<div class="sig-actions">' +
        '<button class="btn btn-line" data-act="sig-clear">지우기</button>' +
        '<button class="btn btn-terra" data-act="sig-save" data-cid="' + cid + '" data-sid="' + sid + '" data-name="' + esc(name) + '">서명 저장</button>' +
      '</div>' +
      '<button class="btn btn-ghost btn-w" style="margin-top:6px" data-act="sig-skip" data-cid="' + cid + '" data-sid="' + sid + '" data-name="' + esc(name) + '">서명 없이 확인만 누르기</button>'
    );
    UI.modalKind = 'sig';
    setTimeout(signatureCanvasInit, 60);
  }

  /* ── 품의 ───────────────────────────── */
  function receiptData() {
    var d = UI.receipt;
    return {
      no: d.no || '',
      date: d.date || R.todayStr(),
      dept: d.dept || '',
      applicant: d.applicant || '',
      item: d.item || '',
      amount: d.amount || '',
      method: d.method || '',
      purpose: d.purpose || '',
      memo: d.memo || '',
      receipt: d.receipt || ''
    };
  }

  function renderReceipt() {
    if (UI.receiptInit) { renderSaved(); return; }
    UI.receiptInit = true;
    var first = (S.state.staff || [])[0];
    UI.receipt = {
      date: R.todayStr(),
      dept: '원장실',
      applicant: first ? first.name : '',
      amount: '',
      method: '법인카드'
    };

    var html = '' +
      '<div class="receipt-layout">' +
      '<div class="receipt-form-col">' +
        '<div class="card">' +
          '<div class="sec-head" style="margin-bottom:10px"><h2>🧾 지출품의서 만들기</h2><span class="aside">A4 · 인쇄/PDF</span></div>' +
          '<div class="form-grid">' +
            '<div class="field"><label for="fDate">품의일자</label><input type="date" id="fDate" value="' + esc(R.todayStr()) + '"></div>' +
            '<div class="field"><label for="fDept">사용부서</label><input id="fDept" list="deptList" value="원장실" placeholder="원장실"><datalist id="deptList"><option>원장실</option><option>새싹반</option><option>나무반</option><option>꽃잎반</option><option>열매반</option><option>조리실</option><option>사무실</option></datalist></div>' +
            '<div class="field col-2"><label for="fItem">품목</label><input id="fItem" placeholder="예) 유아 화장지 20롤 외 2건"></div>' +
            '<div class="field"><label for="fAmount">금액(원)</label><input type="number" id="fAmount" inputmode="numeric" placeholder="45000"></div>' +
            '<div class="field"><label for="fMethod">결제수단</label><select id="fMethod"><option>법인카드</option><option>현금</option><option>계좌이체</option><option>기타</option></select></div>' +
            '<div class="field col-2"><label for="fPurpose">사용목적</label><textarea id="fPurpose" placeholder="예) 겨울철 보육실 위생용품 구입"></textarea></div>' +
            '<div class="field"><label for="fApplicant">신청자</label><input id="fApplicant" value="' + esc(UI.receipt.applicant) + '"></div>' +
            '<div class="field"><label for="fMemo">비고</label><input id="fMemo" placeholder="선택"></div>' +
            '<div class="field col-2"><label>영수증 사진</label>' +
              '<div class="attach">' +
                '<div id="attachThumb"><div class="attach-empty">＋</div></div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                  '<button class="btn btn-sm btn-soft" data-act="r-attach">📷 사진 찍기 / 고르기</button>' +
                  '<button class="btn btn-sm btn-line" data-act="r-attach-clear">지우기</button>' +
                '</div>' +
              '</div>' +
              '<div class="hint">사진은 이 폰에만 저장돼요. (자동으로 작게 줄여서 보관)</div>' +
              '<input type="file" id="fReceipt" accept="image/*" hidden>' +
            '</div>' +
          '</div>' +
          '<div class="receipt-actions">' +
            '<button class="btn btn-main" data-act="r-print">🖨️ 인쇄 · PDF</button>' +
            '<button class="btn btn-soft" data-act="r-png">🖼️ PNG 저장</button>' +
            '<button class="btn btn-line btn-w" data-act="r-draft">이 품의서 저장해 두기</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="receipt-preview-col">' +
        '<div class="card">' +
          '<div class="sec-head" style="margin-bottom:8px"><h2>미리보기</h2><span class="aside">A4</span></div>' +
          '<div class="doc-preview-wrap"><div class="doc-preview" id="docPreview"></div></div>' +
          '<div class="preview-hint">위 내용으로 국공립 여성의광장어린이집 지출품의서가 만들어져요.</div>' +
        '</div>' +
      '</div>' +
      '<div class="receipt-saved-col">' +
        '<div class="sec">' +
          '<div class="sec-head"><h2>저장해 둔 품의서</h2><span class="aside" id="savedCount"></span></div>' +
          '<div class="card flush" id="savedList"><div class="empty">아직 저장한 품의서가 없어요.</div></div>' +
        '</div>' +
      '</div>' +
      '</div>';

    $('view-receipt').innerHTML = html;

    ['fDate', 'fDept', 'fItem', 'fAmount', 'fMethod', 'fPurpose', 'fApplicant', 'fMemo'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', onReceiptInput);
      el.addEventListener('change', onReceiptInput);
    });
    $('fReceipt').addEventListener('change', onReceiptFile);

    var thumb = $('attachThumb');
    if (UI.receipt.receipt) thumb.innerHTML = '<img class="attach-thumb" id="attachImg" src="' + UI.receipt.receipt + '" alt="영수증">';
    updatePreview();
    renderSaved();
  }

  function onReceiptInput() {
    UI.receipt.date = $('fDate').value || R.todayStr();
    UI.receipt.dept = $('fDept').value;
    UI.receipt.item = $('fItem').value;
    UI.receipt.amount = $('fAmount').value;
    UI.receipt.method = $('fMethod').value;
    UI.receipt.purpose = $('fPurpose').value;
    UI.receipt.applicant = $('fApplicant').value;
    UI.receipt.memo = $('fMemo').value;
    updatePreview();
  }

  function updatePreview() {
    var el = $('docPreview');
    if (!el) return;
    R.fillPreview(el, receiptData());
    fitPreview();
  }

  function fitPreview() {
    var el = $('docPreview');
    if (!el) return;
    var wrap = el.parentElement;
    var avail = wrap.clientWidth - 20;
    if (avail < 40) return;
    var docW = el.offsetWidth || 794;
    var scale = Math.min(1, avail / docW);
    el.style.transform = 'scale(' + scale + ')';
    var h = el.offsetHeight || 1123;
    wrap.style.height = Math.round(h * scale + 20) + 'px';
    el.style.position = 'absolute';
    el.style.left = '10px';
    el.style.top = '10px';
    wrap.style.position = 'relative';
  }

  function onReceiptFile(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1100;
        var s = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var data = c.toDataURL('image/jpeg', 0.78);
        if (data.length > 900000) {
          data = c.toDataURL('image/jpeg', 0.6);
        }
        UI.receipt.receipt = data;
        var thumb = $('attachThumb');
        if (thumb) thumb.innerHTML = '<img class="attach-thumb" src="' + data + '" alt="영수증">';
        updatePreview();
        toast('영수증 사진을 붙였어요');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function savedKey() { return 'oa-receipts'; }
  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(savedKey()) || '[]'); } catch (e) { return []; }
  }
  function writeSaved(list) {
    list = list.slice(0, 15);
    var ok = false;
    while (!ok && list.length) {
      try {
        localStorage.setItem(savedKey(), JSON.stringify(list));
        ok = true;
      } catch (e) {
        list.pop();          // 공간이 모자라면 오래된 것부터 비웁니다
      }
    }
    if (!ok) toast('저장 공간이 부족해요. 오래된 품의서를 지워 주세요.', true);
    renderSaved();
  }
  function renderSaved() {
    var box = $('savedList');
    if (!box) return;
    var list = loadSaved();
    var badge = $('savedCount');
    if (badge) badge.textContent = list.length ? list.length + '건' : '';
    if (!list.length) {
      box.innerHTML = '<div class="empty">아직 저장한 품의서가 없어요.</div>';
      return;
    }
    box.innerHTML = '<ul class="saved-list" style="padding:4px 12px">' + list.map(function (d, i) {
      return '<li class="saved-row"><div class="s-main"><div class="s-title">' + esc(d.item || '품목 없음') + '</div>' +
        '<div class="s-sub">' + esc(d.date || '') + ' · ' + (Number(d.amount) ? R.num(d.amount) + '원' : '금액 미입력') + ' · ' + esc(d.dept || '') + '</div></div>' +
        '<button class="btn btn-sm btn-soft" data-act="r-open" data-i="' + i + '">열기</button>' +
        '<button class="tel-edit" data-act="r-del" data-i="' + i + '" aria-label="삭제">✕</button></li>';
    }).join('') + '</ul>';
  }

  function downloadPNG() {
    var d = receiptData();
    if (!d.item || !d.amount) {
      toast('품목과 금액을 먼저 적어 주세요.', true);
      return;
    }
    toast('이미지를 만드는 중…');
    R.toPNG(d).then(function (canvas) {
      canvas.toBlob(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = '여광_지출품의서_' + (d.date || R.todayStr()).replace(/-/g, '') + '.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        toast('PNG로 저장했어요');
      }, 'image/png');
    }).catch(function (e) {
      console.error(e);
      toast('이미지를 만들지 못했어요.', true);
    });
  }

  /* ── 안전 ───────────────────────────── */
  function renderSafety() {
    var info = safetyInfo(UI.safeDate);
    var isToday = UI.safeDate === todayStr();
    var duty = dutyInfo(UI.safeDate);
    var summary = dutySummary(UI.safeDate);
    var staff = S.state.staff || [];
    if (!UI.checker) UI.checker = staff[0] ? staff[0].name : '원장';

    var sumKeys = Object.keys(summary);

    var html = '' +
      '<div class="datebar">' +
        '<input type="date" id="safeDate" aria-label="점검 날짜" value="' + esc(UI.safeDate) + '">' +
        (isToday ? '' : '<button class="btn btn-sm btn-soft" data-act="safe-today">오늘</button>') +
      '</div>' +

      '<div class="card">' +
        '<div class="sec-head" style="margin-bottom:6px"><h2>🛡️ 일일 안전점검</h2>' +
          '<span class="chip ' + (info.done === info.total ? 'sage' : 'terra') + '">' + info.done + '/' + info.total + '</span></div>' +
        '<div class="bar' + (info.done === info.total ? '' : ' gold') + '" style="margin-bottom:10px"><i style="width:' + pct(info.done, info.total) + '%"></i></div>' +
        '<div class="t-list">' + CFG.safetyItems.map(function (it) {
          var rec = info.d[it.id];
          return '<div class="safe-row">' +
            '<div class="safe-ico">' + it.icon + '</div>' +
            '<div class="safe-main"><div class="safe-name">' + esc(it.name) + '</div>' +
              '<div class="safe-note">' + esc(it.note) + '</div>' +
              (rec ? '<div class="safe-when">' + esc(timeLabel(rec.ts)) + (rec.by ? ' · ' + esc(rec.by) : '') + '</div>' : '') +
            '</div>' +
            '<button class="safe-check' + (rec ? ' on' : '') + '" data-act="safe-toggle" data-item="' + it.id + '" aria-label="' + esc(it.name) + '">' + (rec ? '✓' : '') + '</button>' +
            '</div>';
        }).join('') + '</div>' +
        '<div class="field" style="margin-top:12px"><label>점검자</label>' +
          '<select id="checkerSel" aria-label="점검자">' + staff.map(function (s) {
            return '<option' + (s.name === UI.checker ? ' selected' : '') + '>' + esc(s.name) + '</option>';
          }).join('') + '</select></div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="sec-head" style="margin-bottom:6px"><h2>📝 특이사항</h2><span class="aside">선택</span></div>' +
        '<textarea class="notice-edit" id="safeMemo" placeholder="예) 급식실 손잡이 교체 요청, 놀이터 모래 보충 필요">' + esc(info.memo) + '</textarea>' +
        '<div class="modal-actions"><button class="btn btn-soft btn-w" data-act="safe-memo">특이사항 저장</button></div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="sec-head" style="margin-bottom:8px"><h2>🌤️ 연차·당직 현황</h2>' +
          '<span class="aside">' + esc(isToday ? '오늘' : UI.safeDate) + '</span></div>' +
        '<div class="safe-sum"><b>' + (sumKeys.length ? sumKeys.map(function (k) { return k + ' ' + summary[k]; }).join(' · ') : '모두 출근') + '</b>' +
          '<span>· 총 ' + staff.length + '명</span></div>' +
        '<ul class="duty-list">' + staff.map(function (s) {
          var cur = (duty[s.id] || {}).s || '출근';
          return '<li class="duty-row">' +
            '<div class="duty-top"><div class="duty-name">' + esc(s.name) + (s.role ? '<small>· ' + esc(s.role) + '</small>' : '') + '</div>' +
              '<span class="chip ' + (cur === '출근' ? 'sage' : 'terra') + '">' + esc(cur) + '</span></div>' +
            '<div class="duty-opts">' + CFG.dutyStates.map(function (ds) {
              var on = ds.id === cur;
              return '<button class="' + (on ? 'on c-' + ds.color : '') + '" data-act="duty-set" data-sid="' + s.id + '" data-s="' + ds.id + '">' + esc(ds.label) + '</button>';
            }).join('') + '</div></li>';
        }).join('') + '</ul>' +
        '<div class="stat-foot" style="margin-top:8px">연차·병가를 누르면 그 날짜에 바로 표시돼요. 출근으로 되돌리려면 출근을 누르세요.</div>' +
      '</div>';

    $('view-safety').innerHTML = html;
    var sel = $('checkerSel');
    if (sel) sel.addEventListener('change', function () { UI.checker = sel.value; });
    var dt = $('safeDate');
    if (dt) dt.addEventListener('change', function () { UI.safeDate = dt.value || todayStr(); renderSafety(); });
  }

  /* ── 연락망 ───────────────────────────── */
  function renderContact() {
    var list = S.state.contacts || [];
    var groups = ['원내', '연수구', '긴급'];
    var others = [];
    list.forEach(function (c) {
      if (groups.indexOf(c.group) < 0 && others.indexOf(c.group) < 0) others.push(c.group);
    });
    var all = groups.concat(others.filter(Boolean));

    var html = '<div class="sec-head"><h2>📞 원내·유관기관 연락망</h2>' +
      '<button class="btn btn-sm btn-main" data-act="contact-add">＋ 추가</button></div>' +
      '<div class="stat-foot" style="margin:-4px 2px 10px">번호를 누르면 바로 전화가 걸려요.</div>';

    all.forEach(function (g) {
      var rows = list.filter(function (c) { return (c.group || '기타') === g; });
      if (!rows.length) return;
      html += '<div class="group-head">' + esc(g === '원내' ? '🏫 원내' : g === '연수구' ? '🏛️ 연수구·인천' : g === '긴급' ? '🚨 긴급' : g) + '</div>' +
        '<div class="card flush" style="padding:2px 14px">' + rows.map(function (c) {
          var tel = (c.tel || '').replace(/[^0-9+]/g, '');
          return '<div class="tel-row">' +
            '<div class="tel-main"><div class="tel-name">' + esc(c.name) + '</div>' +
              '<div class="tel-note">' + esc(c.note || '') + '</div></div>' +
            (tel ? '<a class="tel-btn" href="tel:' + esc(tel) + '">📞 ' + esc(c.tel) + '</a>' : '') +
            '<button class="tel-edit" data-act="contact-edit" data-id="' + c.id + '" aria-label="수정">✎</button>' +
            '</div>';
        }).join('') + '</div>';
    });

    html += '<div class="tip" style="margin-top:16px">연락처는 앱에서 <b>추가·수정</b>할 수 있어요. 개인 휴대폰 번호는 넣지 않고, 기관 대표번호만 두는 것을 권해요.</div>';
    $('view-contact').innerHTML = html;
  }

  /* ── 렌더 전체 ─────────────────────────── */
  function activeIn(ids) {
    var a = document.activeElement;
    return a && ids.some(function (id) { return a.id === id; });
  }
  function render() {
    renderLock();
    // 입력 중인 칸은 지우지 않습니다.
    if (!activeIn(['noticeInput'])) renderHome();
    renderTraining();
    renderCircular();
    if (!activeIn(['safeMemo', 'checkerSel', 'safeDate'])) renderSafety();
    renderContact();
    if (UI.receiptInit) {
      if (!UI.receipt.applicant && S.state.staff[0]) {
        UI.receipt.applicant = S.state.staff[0].name;
        var ap = $('fApplicant');
        if (ap && !ap.value) ap.value = UI.receipt.applicant;
        updatePreview();
      }
      renderSaved();
    }
    if (UI.openCirc && UI.modalKind === 'circ') {
      var c = (S.state.circulars || []).filter(function (x) { return x.id === UI.openCirc; })[0];
      if (c) refreshModal(circDetailHTML(c));
    }
  }

  var TABS = ['home', 'training', 'circular', 'receipt', 'safety', 'contact'];
  function switchTab(tab, keepHash) {
    if (TABS.indexOf(tab) < 0) tab = 'home';
    UI.tab = tab;
    if (!keepHash) {
      try { history.replaceState(null, '', '#' + tab); } catch (e) {}
    }
    document.querySelectorAll('.view').forEach(function (v) {
      v.classList.toggle('on', v.dataset.view === tab);
    });
    document.querySelectorAll('.tab').forEach(function (b) {
      b.classList.toggle('on', b.dataset.tab === tab);
    });
    if (tab === 'receipt') { renderReceipt(); setTimeout(fitPreview, 30); }
    if (tab === 'home') { UI.noticeEdit = false; }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── 이벤트 ───────────────────────────── */
  var ACTIONS = {
    'go': function (el) { switchTab(el.dataset.go); },
    'modal-close': function () { closeModal(); },
    'intro-close': function () {
      try { localStorage.setItem('oa-intro', '1'); } catch (e) {}
      closeModal();
    },
    'notice-edit': function () { UI.noticeEdit = true; renderHome(); },
    'notice-save': function () {
      var v = ($('noticeInput') || {}).value || '';
      UI.noticeEdit = false;
      save(Store.setNotice(v), '전달사항을 저장했어요');
      renderHome();
    },
    'pick-teacher': function (el) { UI.teacher = el.dataset.sid; renderTraining(); },
    'toggle-matrix': function () { UI.matrix = !UI.matrix; renderTraining(); },
    'train-toggle': function (el) {
      var sid = el.dataset.sid, tid = el.dataset.tid;
      var row = (S.state.training || {})[sid] || {};
      var on = row[tid] !== true;
      row[tid] = on ? true : null;
      S.state.training[sid] = row;
      save(Store.setTraining(sid, tid, on), on ? '이수로 표시했어요' : '체크를 풀었어요');
      render();
    },
    'staff-edit': function () { requireAdmin(openStaffEdit); },
    'staff-add': function () {
      var name = ($('newStaffName') || {}).value || '';
      var role = ($('newStaffRole') || {}).value || '';
      if (!name.trim()) { toast('이름을 적어 주세요.', true); return; }
      save(Store.addStaff(name.trim(), role.trim()), '선생님을 추가했어요');
      openStaffEdit();
    },
    'staff-save': function (el) {
      var id = el.dataset.id;
      var name = ($('st-name-' + id) || {}).value || '';
      var role = ($('st-role-' + id) || {}).value || '';
      if (!name.trim()) { toast('이름을 비울 수 없어요.', true); return; }
      save(Store.updateStaff(id, name.trim(), role.trim()));
      toast('저장했어요');
    },
    'staff-del': function (el) {
      var id = el.dataset.id;
      var s = (S.state.staff || []).filter(function (x) { return x.id === id; })[0];
      if (!s) return;
      if (!confirm(s.name + ' 선생님을 명단에서 뺄까요?\n이수 기록도 함께 사라져요.')) return;
      save(Store.removeStaff(id), '명단에서 뺐어요');
      openStaffEdit();
    },
    'circ-add': function () { requireAdmin(openCircAdd); },
    'circ-open': function (el) { openCirc(el.dataset.id); },
    'circ-sign': function (el) { openSignature(el.dataset.cid, el.dataset.sid); },
    'circ-unsign': function (el) {
      var cid = el.dataset.cid, sid = el.dataset.sid;
      var s = (S.state.staff || []).filter(function (x) { return x.id === sid; })[0];
      if (!confirm((s ? s.name : '') + ' 선생님의 확인을 취소할까요?')) return;
      save(Store.clearSign(cid, sid), '확인을 취소했어요');
    },
    'circ-del': function (el) {
      requireAdmin(function () {
        if (!confirm('이 회람과 서명 기록을 모두 지울까요?')) return;
        var id = el.dataset.id;
        closeModal();
        save(Store.removeCircular(id), '회람을 지웠어요');
      });
    },
    'sig-clear': function () { if (signatureCanvasInit.clear) signatureCanvasInit.clear(); },
    'sig-save': function (el) {
      if (!signatureCanvasInit.ink || !signatureCanvasInit.ink()) {
        toast('사인을 먼저 해 주세요.', true);
        return;
      }
      var data = signatureCanvasInit.data();
      var cid = el.dataset.cid, sid = el.dataset.sid, name = el.dataset.name;
      Store.setSign(cid, sid, name, data).then(function () {
        toast(name + ' 서명을 받았어요');
        closeModal();
        setTimeout(function () { if (UI.openCirc === cid) openCirc(cid); }, 200);
      }).catch(function () {
        toast('서명을 저장하지 못했어요.', true);
      });
    },
    'sig-skip': function (el) {
      var cid = el.dataset.cid, sid = el.dataset.sid, name = el.dataset.name;
      Store.setSign(cid, sid, name, '').then(function () {
        toast(name + ' 확인으로 기록했어요');
        closeModal();
        setTimeout(function () { if (UI.openCirc === cid) openCirc(cid); }, 200);
      }).catch(function () { toast('저장하지 못했어요.', true); });
    },
    'safe-toggle': function (el) {
      var item = el.dataset.item;
      var cur = ((S.state.safety || {})[UI.safeDate] || {})[item];
      if (cur) {
        save(Store.uncheckSafety(UI.safeDate, item));
      } else {
        save(Store.checkSafety(UI.safeDate, item, UI.checker), '점검 완료로 표시했어요');
      }
    },
    'safe-today': function () { UI.safeDate = todayStr(); renderSafety(); },
    'safe-memo': function () {
      var v = ($('safeMemo') || {}).value || '';
      if (!v.trim()) {
        save(Store.uncheckSafety(UI.safeDate, 'memo'), '특이사항을 비웠어요');
        return;
      }
      save(Store.checkSafety(UI.safeDate, 'memo', UI.checker, v.trim()), '특이사항을 저장했어요');
    },
    'duty-set': function (el) {
      save(Store.setDuty(UI.safeDate, el.dataset.sid, el.dataset.s), '연차·당직을 표시했어요');
    },
    'contact-add': function () { requireAdmin(function () { openContactEdit(null); }); },
    'contact-edit': function (el) { requireAdmin(function () { openContactEdit(el.dataset.id); }); },
    'contact-save': function (el) {
      var id = el.dataset.id;
      var name = ($('ctName') || {}).value || '';
      var tel = ($('ctTel') || {}).value || '';
      var note = ($('ctNote') || {}).value || '';
      var group = ($('ctGroup') || {}).value || '원내';
      if (!name.trim()) { toast('이름을 적어 주세요.', true); return; }
      if (id) {
        save(Store.updateContact(id, { name: name.trim(), tel: tel.trim(), note: note.trim(), group: group }), '연락처를 저장했어요');
      } else {
        save(Store.addContact(name.trim(), tel.trim(), note.trim(), group), '연락처를 추가했어요');
      }
      closeModal();
    },
    'contact-del': function (el) {
      if (!confirm('이 연락처를 지울까요?')) return;
      save(Store.removeContact(el.dataset.id), '연락처를 지웠어요');
      closeModal();
    },
    'r-attach': function () { var f = $('fReceipt'); if (f) f.click(); },
    'r-attach-clear': function () {
      UI.receipt.receipt = '';
      var thumb = $('attachThumb');
      if (thumb) thumb.innerHTML = '<div class="attach-empty">＋</div>';
      updatePreview();
    },
    'r-print': function () {
      var d = receiptData();
      if (!d.item) { toast('품목을 먼저 적어 주세요.', true); return; }
      R.print(d);
    },
    'r-png': function () { downloadPNG(); },
    'r-draft': function () {
      var d = receiptData();
      if (!d.item && !d.amount) { toast('품목이나 금액을 먼저 적어 주세요.', true); return; }
      d.savedAt = Date.now();
      var list = loadSaved();
      list.unshift(d);
      writeSaved(list);
      toast('품의서를 저장해 두었어요');
    },
    'r-open': function (el) {
      var list = loadSaved();
      var d = list[Number(el.dataset.i)];
      if (!d) return;
      UI.receipt = d;
      $('fDate').value = d.date || R.todayStr();
      $('fDept').value = d.dept || '';
      $('fItem').value = d.item || '';
      $('fAmount').value = d.amount || '';
      $('fMethod').value = d.method || '법인카드';
      $('fPurpose').value = d.purpose || '';
      $('fApplicant').value = d.applicant || '';
      $('fMemo').value = d.memo || '';
      var thumb = $('attachThumb');
      if (thumb) thumb.innerHTML = d.receipt ? '<img class="attach-thumb" src="' + d.receipt + '" alt="영수증">' : '<div class="attach-empty">＋</div>';
      updatePreview();
      toast('품의서를 불러왔어요');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'r-del': function (el) {
      if (!confirm('저장해 둔 이 품의서를 지울까요?')) return;
      var list = loadSaved();
      list.splice(Number(el.dataset.i), 1);
      writeSaved(list);
      toast('지웠어요');
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var fn = ACTIONS[el.dataset.act];
    if (!fn) return;
    e.preventDefault();
    fn(el);
  });

  document.getElementById('tabbar').addEventListener('click', function (e) {
    var b = e.target.closest('.tab');
    if (b) switchTab(b.dataset.tab);
  });

  $('btnLock').addEventListener('click', function () {
    if (UI.admin) {
      setAdmin(false);
      UI.noticeEdit = false;
      renderHome();
      toast('잠금 상태로 돌아갔어요');
    } else {
      requireAdmin(function () { renderHome(); });
    }
  });

  /* ── 모달 안에서 쓰는 폼 ─────────────────── */
  function openStaffEdit() {
    var staff = S.state.staff || [];
    openModal(
      '<h2>👩‍🏫 선생님 명단</h2>' +
      '<p class="m-sub">반 이름을 실제 선생님 성함으로 바꿔 주세요. 이수 기록은 그대로 남아요.</p>' +
      staff.map(function (s) {
        return '<div class="staff-edit-row">' +
          '<div class="se-main"><input id="st-name-' + s.id + '" value="' + esc(s.name) + '" placeholder="이름"></div>' +
          '<div style="flex:0 0 92px"><input id="st-role-' + s.id + '" value="' + esc(s.role) + '" placeholder="반·직책"></div>' +
          '<button class="btn btn-sm btn-soft" data-act="staff-save" data-id="' + s.id + '">저장</button>' +
          '<button class="se-del" data-act="staff-del" data-id="' + s.id + '" aria-label="삭제">✕</button>' +
          '</div>';
      }).join('') +
      '<div class="group-head" style="margin-top:16px">새 선생님 추가</div>' +
      '<div style="display:flex;gap:6px">' +
        '<input id="newStaffName" placeholder="이름" style="flex:1;padding:11px;border-radius:11px;border:1px solid var(--line-2)">' +
        '<input id="newStaffRole" placeholder="반" style="flex:0 0 84px;padding:11px;border-radius:11px;border:1px solid var(--line-2)">' +
        '<button class="btn btn-main btn-sm" data-act="staff-add">추가</button>' +
      '</div>' +
      '<div class="modal-actions"><button class="btn btn-main" data-act="modal-close">다 했어요</button></div>',
      true
    );
  }

  function openCircAdd() {
    openModal(
      '<h2>✍️ 회람 등록</h2>' +
      '<p class="m-sub">공문·지침을 올리면 선생님들 폰에 바로 나타나요.</p>' +
      '<div class="field" style="margin-bottom:10px"><label for="ciTitle">제목</label>' +
        '<input id="ciTitle" placeholder="예) 겨울철 안전점검 지침 회람"></div>' +
      '<div class="field" style="margin-bottom:10px"><label for="ciBody">내용</label>' +
        '<textarea id="ciBody" placeholder="전달할 내용을 적어 주세요."></textarea></div>' +
      '<div class="field" style="margin-bottom:6px"><label for="ciDue">확인 기한 (선택)</label>' +
        '<input type="date" id="ciDue"></div>' +
      '<div class="modal-actions"><button class="btn btn-line" data-act="modal-close">취소</button>' +
      '<button class="btn btn-main" id="ciSave">올리기</button></div>'
    );
    $('ciSave').addEventListener('click', function () {
      var title = ($('ciTitle').value || '').trim();
      if (!title) { toast('제목을 적어 주세요.', true); return; }
      var body = ($('ciBody').value || '').trim();
      var due = ($('ciDue').value || '').trim();
      var by = (S.state.staff[0] || {}).name || '원장';
      closeModal();
      save(Store.addCircular(title, body, due, by), '회람을 올렸어요');
    });
    setTimeout(function () { var t = $('ciTitle'); if (t) t.focus(); }, 150);
  }

  function openContactEdit(id) {
    var c = id ? (S.state.contacts || []).filter(function (x) { return x.id === id; })[0] : null;
    openModal(
      '<h2>' + (c ? '연락처 수정' : '연락처 추가') + '</h2>' +
      '<p class="m-sub">기관 대표번호를 넣어 주세요.</p>' +
      '<div class="field" style="margin-bottom:10px"><label for="ctName">이름</label>' +
        '<input id="ctName" value="' + esc(c ? c.name : '') + '" placeholder="예) 연수구청 출산보육과"></div>' +
      '<div class="field" style="margin-bottom:10px"><label for="ctTel">전화번호</label>' +
        '<input id="ctTel" type="tel" value="' + esc(c ? c.tel : '') + '" placeholder="032-000-0000"></div>' +
      '<div class="field" style="margin-bottom:10px"><label for="ctNote">설명</label>' +
        '<input id="ctNote" value="' + esc(c ? c.note : '') + '" placeholder="예) 보육 행정 문의"></div>' +
      '<div class="field" style="margin-bottom:6px"><label for="ctGroup">구분</label>' +
        '<select id="ctGroup">' + ['원내', '연수구', '긴급', '기타'].map(function (g) {
          return '<option' + (c && c.group === g ? ' selected' : '') + '>' + g + '</option>';
        }).join('') + '</select></div>' +
      '<div class="modal-actions">' +
        (c ? '<button class="btn btn-line" data-act="contact-del" data-id="' + c.id + '">삭제</button>' : '') +
        '<button class="btn btn-main" data-act="contact-save" data-id="' + (c ? c.id : '') + '">저장</button>' +
      '</div>'
    );
  }

  /* ── 연결 상태 ─────────────────────────── */
  function netUI(state, msg) {
    var bar = $('netBar');
    var txt = $('netText');
    if (!bar) return;
    if (state === 'ok') {
      bar.hidden = true;
      bar.className = 'netbar ok';
    } else {
      bar.hidden = false;
      bar.className = 'netbar ' + (state === 'warn' ? 'warn' : '');
      txt.textContent = msg || '연결을 확인하는 중…';
    }
  }

  /* ── 시작 ───────────────────────────── */
  var INTRO = '<h2>여광 모바일 교무실 🌿</h2>' +
    '<p class="m-sub">폰에서 바로 쓰는 우리 원 교무실이에요.</p>' +
    '<div class="notice-body">' +
    '📋 <b>연수</b> — 선생님별 법정의무교육 9개를 눌러서 체크\n' +
    '✍️ <b>회람</b> — 공문·지침을 올리고 손가락 서명으로 확인\n' +
    '🧾 <b>품의</b> — 영수증 사진으로 지출품의서 A4 인쇄·PDF·PNG\n' +
    '🛡️ <b>안전</b> — 일일 안전점검 7항목과 연차·당직 현황\n' +
    '📞 <b>연락망</b> — 구청·센터·119 번호로 바로 전화' +
    '</div>' +
    '<div class="tip" style="margin-top:12px">오른쪽 위 <b>🔒 원장님</b>을 눌러 비밀번호를 넣으면 선생님 명단·회람 등록·연락처 수정을 할 수 있어요. (처음 비밀번호 <b>2026</b>)</div>' +
    '<div class="modal-actions"><button class="btn btn-main" data-act="intro-close">시작할게요</button></div>';

  function init() {
    loadAdmin();
    renderLock();
    var startTab = (location.hash || '').replace('#', '');
    switchTab(TABS.indexOf(startTab) >= 0 ? startTab : 'home', true);
    render();
    try {
      if (location.search.indexOf('intro=1') >= 0 || !localStorage.getItem('oa-intro')) {
        setTimeout(function () { openModal(INTRO); }, 700);
      }
    } catch (e) {}

    Store.onConnection(function (on) {
      if (on) {
        netUI('ok');
      } else {
        netUI('warn', '오프라인 상태예요. 연결되면 자동으로 저장돼요.');
      }
    });

    Store.watch(function (st) {
      S.state = st;
      S.loaded = true;
      render();
      if (!st.seeded) {
        Store.seedIfEmpty().catch(function (e) { console.warn('기본값 저장 실패', e); });
      }
    }, function (err) {
      console.error(err);
      netUI('warn', '실시간 연결이 끊겼어요. 잠시 뒤 다시 시도할게요.');
    });

    setTimeout(function () {
      if (!S.loaded) netUI('warn', '연결이 느려요. 잠시만 기다려 주세요…');
    }, 4000);

    window.addEventListener('resize', fitPreview);
    setTimeout(fitPreview, 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
