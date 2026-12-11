/* 관리: 도서·원아·현황·QR */
(function (global) {
  'use strict';
  var U = global.U, Store = global.Store, LAB = global.LIB;
  var $ = U.$;

  var A = { tab: 'status', cls: 'all', books: {}, kids: {}, loans: {}, notes: {} };

  function parentUrl() {
    return location.origin + location.pathname.replace(/index\.html$/, '') + '?mode=parent';
  }
  function miniCover(b) {
    var c = U.colorOf(b.color);
    return '<span class="mini-cover" style="--bg:' + c.bg + ';--ink:' + c.ink + '">' + U.esc(b.emoji || '📗') + '</span>';
  }
  function bookList() {
    return Object.keys(A.books).map(function (id) { var b = A.books[id] || {}; b.id = id; return b; })
      .filter(function (b) { return b.title; })
      .sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
  }
  function loanList() {
    return Object.keys(A.loans).map(function (id) { var l = A.loans[id] || {}; l.id = id; return l; })
      .filter(function (l) { return l.kid && l.title; });
  }
  function activeLoans() { return loanList().filter(function (l) { return !l.back; }); }
  function kidList(cls) {
    return Object.keys(A.kids).map(function (id) { var k = A.kids[id] || {}; k.id = id; return k; })
      .filter(function (k) { return k.name && (!cls || cls === 'all' || k.cls === cls); })
      .sort(function (a, b) {
        if (a.cls !== b.cls) return LAB.classes.findIndex(function (c) { return c.id === a.cls; }) - LAB.classes.findIndex(function (c) { return c.id === b.cls; });
        return a.name.localeCompare(b.name, 'ko');
      });
  }

  /* ── 현황 ── */
  function renderStatus() {
    var pane = $('#paneStatus');
    var act = activeLoans();
    var month = loanList().filter(function (l) { return U.sameMonth(l.out); });
    var kids = kidList();
    var books = bookList();

    var head = '<div class="ad-sum">' +
      '<div class="sum"><b>' + act.length + '</b><span>대출 중</span></div>' +
      '<div class="sum"><b>' + month.length + '</b><span>이번 달</span></div>' +
      '<div class="sum"><b>' + kids.length + '</b><span>원아</span></div>' +
      '<div class="sum"><b>' + books.length + '</b><span>도서</span></div>' +
      '</div>';

    var tabs = '<div class="ad-cls-tabs">' +
      '<button class="' + (A.cls === 'all' ? 'on' : '') + '" data-c="all">전체</button>' +
      LAB.classes.map(function (c) {
        var n = kidList(c.id).length;
        return '<button class="' + (A.cls === c.id ? 'on' : '') + '" data-c="' + c.id + '">' + c.name + ' <em>' + n + '</em></button>';
      }).join('') + '</div>';

    var clsKids = kidList(A.cls);
    if (!clsKids.length) {
      pane.innerHTML = head + tabs + '<div class="ad-empty">아직 등록된 원아가 없어요. 「원아 관리」에서 이름을 넣어 주세요.</div>';
    } else {
      var rows = clsKids.map(function (k) {
        var loan = act.filter(function (l) { return l.kid === k.name; })[0];
        var days = loan ? U.daysBetween(loan.out, Date.now()) : 0;
        var badge = !loan ? '<span class="badge none">—</span>'
          : days >= 7 ? '<span class="badge late">' + days + '일째</span>'
            : '<span class="badge ok">' + (days === 0 ? '오늘' : days + '일째') + '</span>';
        return '<tr>' +
          '<td class="cname"><span class="dot" style="background:' + U.clsOf(k.cls).color + '"></span>' + U.esc(k.name) +
          '<em>' + U.clsOf(k.cls).name + '</em></td>' +
          '<td class="cbook">' + (loan ? U.esc(loan.title) : '<span class="muted">읽는 책 없음</span>') + '</td>' +
          '<td class="cdate">' + (loan ? U.fmtDate(loan.out) : '') + '</td>' +
          '<td class="cst">' + badge + '</td>' +
          '<td class="cact">' + (loan ? '<button class="mini tiny" data-ret="' + loan.id + '">반납</button>' : '') + '</td>' +
          '</tr>';
      }).join('');

      pane.innerHTML = head + tabs +
        '<div class="ad-table-wrap"><table class="ad-table"><thead><tr>' +
        '<th>친구</th><th>읽는 책</th><th>대출일</th><th>상태</th><th></th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="ad-foot"><span>대출 기록 ' + loanList().length + '건</span>' +
        '<button class="danger-link" id="btnClearLoans">대출 기록 모두 지우기</button></div>';
    }

    U.$$('#paneStatus .ad-cls-tabs button').forEach(function (b) {
      b.onclick = function () { A.cls = b.getAttribute('data-c'); renderStatus(); };
    });
    U.$$('#paneStatus [data-ret]').forEach(function (b) {
      b.onclick = function () {
        Store.giveBack(b.getAttribute('data-ret')).then(function () { U.toast('반납 처리했어요'); });
      };
    });
    var cl = $('#btnClearLoans');
    if (cl) cl.onclick = function () {
      U.confirmBox({
        title: '대출 기록을 모두 지울까요?',
        html: '아이들의 <b>책장과 독후감 통계</b>가 함께 비워집니다.<br>되돌릴 수 없어요.',
        ok: '모두 지우기', danger: true
      }).then(function (yes) {
        if (!yes) return;
        Store.clearLoans().then(function () { U.toast('대출 기록을 지웠어요'); });
      });
    };
  }

  /* ── 도서 관리 ── */
  function renderBooksPane() {
    var list = bookList();
    var act = activeLoans();
    var pane = $('#adBookList');
    if (!list.length) { pane.innerHTML = '<div class="ad-empty">아직 책이 없어요. 위에서 첫 책을 넣어 주세요.</div>'; return; }
    pane.innerHTML = list.map(function (b) {
      var loan = act.filter(function (l) { return l.bookId === b.id; })[0];
      return '<div class="ad-row">' + miniCover(b) +
        '<div class="ad-row-main"><b>' + U.esc(b.title) + '</b>' +
        '<span>' + U.esc(b.author || '지은이 미상') + (b.code ? ' · ' + U.esc(b.code) : '') + '</span></div>' +
        (loan ? '<span class="badge ok">' + U.esc(loan.kid) + ' 읽는 중</span>' : '<span class="badge none">대출 가능</span>') +
        '<button class="row-x" data-del="' + b.id + '" aria-label="삭제">✕</button>' +
        '</div>';
    }).join('');
    U.$$('#adBookList [data-del]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-del');
        var b = list.filter(function (x) { return x.id === id; })[0];
        var loan = activeLoans().filter(function (l) { return l.bookId === id; })[0];
        U.confirmBox({
          title: '책을 지울까요?',
          html: '「' + U.esc(b.title) + '」을(를) 책장에서 뺍니다.' + (loan ? '<br><b>' + U.esc(loan.kid) + '이가 읽는 중</b>이에요.' : ''),
          ok: '지우기', danger: true
        }).then(function (yes) { if (yes) Store.delBook(id); });
      };
    });
  }

  /* ── 원아 관리 ── */
  function renderKidsPane() {
    var sel = $('#adKidCls');
    if (!sel.options.length) {
      sel.innerHTML = LAB.classes.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('');
    }
    var pane = $('#adKidList');
    var kids = kidList();
    if (!kids.length) { pane.innerHTML = '<div class="ad-empty">아직 등록된 원아가 없어요.</div>'; return; }

    pane.innerHTML = LAB.classes.map(function (c) {
      var list = kidList(c.id);
      if (!list.length) return '';
      return '<div class="ad-class-block"><h4><span style="background:' + c.color + '22;color:' + c.color + '">' + c.emoji + '</span>' +
        c.name + ' <em>' + list.length + '명</em></h4><div class="ad-chips">' +
        list.map(function (k) {
          var has = activeLoans().filter(function (l) { return l.kid === k.name; }).length;
          return '<span class="ad-chip' + (has ? ' busy' : '') + '">' + U.esc(k.name) +
            '<button data-del="' + k.id + '" aria-label="삭제">✕</button></span>';
        }).join('') + '</div></div>';
    }).join('');

    U.$$('#adKidList [data-del]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-del');
        var k = A.kids[id] || {};
        var loans = activeLoans().filter(function (l) { return l.kid === k.name; });
        U.confirmBox({
          title: k.name + '을(를) 지울까요?',
          html: '이름을 지우면 태블릿 목록에서도 사라집니다.' + (loans.length ? '<br><b>읽는 책 ' + loans.length + '권</b>이 있어요.' : ''),
          ok: '지우기', danger: true
        }).then(function (yes) { if (yes) Store.delKid(id); });
      };
    });
  }

  /* ── QR ── */
  function renderQr() {
    var url = parentUrl();
    var box = $('#qrPreview');
    box.innerHTML = '';
    var dataUrl = '', hiQr = '';
    try {
      if (typeof qrcode !== 'function') throw new Error('no-qr-lib');
      var qr = qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      dataUrl = qr.createDataURL(8, 0);
      hiQr = qr.createDataURL(14, 0);
    } catch (e) {
      console.warn(e);
      box.innerHTML = '<p class="muted" style="max-width:220px">QR을 만들지 못했어요.<br>아래 주소를 복사해 보내 주세요.</p>';
      $('#qrUrl').textContent = url;
      return;
    }
    box.innerHTML = '<img src="' + dataUrl + '" width="248" height="248" alt="우리 아이 책장 QR 코드">';
    $('#qrUrl').textContent = url;
    $('#btnQrCopy').onclick = function () {
      var done = function () { U.toast('링크를 복사했어요'); };
      var fallback = function () {
        var t = document.createElement('textarea');
        t.value = url; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        t.remove();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback);
      else fallback();
    };
    $('#btnQrCard').onclick = function () { downloadCard(hiQr || dataUrl); };
  }

  /* 안내 카드 PNG 만들기 */
  function downloadCard(qrDataUrl) {
    if (!qrDataUrl) { U.toast('QR을 먼저 만들어 주세요'); return; }
    var qrImg = new Image();
    qrImg.onload = function () { drawCard(qrImg); };
    qrImg.onerror = function () { U.toast('안내 카드를 만들지 못했어요.'); };
    qrImg.src = qrDataUrl;
  }

  function drawCard(qrImg) {
    var W = 1000, H = 1414;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');

    // 배경
    g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, W, H);
    var grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(240,214,170,0.55)');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);

    // 테두리
    g.strokeStyle = '#E3C79C'; g.lineWidth = 6;
    roundRect(g, 40, 40, W - 80, H - 80, 48); g.stroke();

    g.textAlign = 'center';
    g.fillStyle = '#8A6A46';
    g.font = '600 34px "Jua", sans-serif';
    g.fillText('국공립 여성의광장어린이집', W / 2, 150);

    g.fillStyle = '#4A3826';
    g.font = '96px "Jua", sans-serif';
    g.fillText('여광 스마트 도서관', W / 2, 268);

    g.fillStyle = '#B4834A';
    g.font = '44px "Jua", sans-serif';
    g.fillText('우리 아이의 책장', W / 2, 336);

    // QR 카드
    g.fillStyle = '#FFFFFF';
    roundRect(g, 200, 400, 600, 600, 36); g.fill();
    g.strokeStyle = '#EBD6B4'; g.lineWidth = 4;
    roundRect(g, 200, 400, 600, 600, 36); g.stroke();
    var q = 440, qx = (W - q) / 2, qy = 400 + (600 - q) / 2;
    g.imageSmoothingEnabled = false;
    g.drawImage(qrImg, qx, qy, q, q);

    g.fillStyle = '#4A3826';
    g.font = '46px "Jua", sans-serif';
    g.fillText('휴대폰 카메라로 QR을 찍어 주세요', W / 2, 1078);

    g.fillStyle = '#7A6549';
    g.font = '31px "Gowun Dodum", "Jua", sans-serif';
    g.fillText('1. 우리 반과 아이 이름을 고르면', W / 2, 1136);
    g.fillText('2. 함께 읽은 책과 한 줄 감상을 볼 수 있어요.', W / 2, 1182);

    // 책등 장식
    var cols = ['#E9A17C', '#D9BE7A', '#8FB0CD', '#9EC3A6', '#C3A5D0', '#E7C158', '#D98D8D'];
    var bw = 38, gap = 11, base = 1300;
    var total = cols.length * bw + (cols.length - 1) * gap;
    var sx = (W - total) / 2;
    cols.forEach(function (c, i) {
      var h = 44 + ((i * 29) % 34);
      g.fillStyle = c;
      roundRect(g, sx + i * (bw + gap), base - h, bw, h, 7); g.fill();
    });

    g.fillStyle = '#A08A6A';
    g.font = '25px sans-serif';
    g.fillText('인천광역시 연수구 동춘동 · 여광 스마트 도서관', W / 2, 1358);

    var a = document.createElement('a');
    a.download = '여광스마트도서관_QR카드.png';
    a.href = cv.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); }, 1000);
    U.toast('안내 카드를 저장했어요 🖼️');

    // 검증용으로도 남깁니다(브라우저 저장과 별개).
    global.__lastCard = a.href;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  /* ── 화면 ── */
  function renderAll() {
    if (A.tab === 'status') renderStatus();
    if (A.tab === 'books') renderBooksPane();
    if (A.tab === 'kids') renderKidsPane();
    if (A.tab === 'qr') renderQr();
  }

  function bindOnce() {
    U.$$('#adTabs .ad-tab').forEach(function (b) {
      b.onclick = function () {
        A.tab = b.getAttribute('data-tab');
        U.$$('#adTabs .ad-tab').forEach(function (x) { x.classList.toggle('on', x === b); });
        U.$$('.ad-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === A.tab); });
        renderAll();
      };
    });

    $('#adBookForm').onsubmit = function (e) {
      e.preventDefault();
      var t = $('#adBookTitle').value.trim();
      if (!t) return;
      Store.addBook({
        title: t,
        author: $('#adBookAuthor').value.trim(),
        code: $('#adBookCode').value.trim(),
        emoji: $('#adBookEmoji').value.trim()
      }).then(function () {
        $('#adBookTitle').value = ''; $('#adBookAuthor').value = ''; $('#adBookCode').value = ''; $('#adBookEmoji').value = '';
        U.toast('책을 넣었어요 📚');
      });
    };

    $('#adKidForm').onsubmit = function (e) {
      e.preventDefault();
      var name = $('#adKidName').value.trim();
      var cls = $('#adKidCls').value;
      if (!name) return;
      var dup = kidList(cls).filter(function (k) { return k.name === name; })[0];
      if (dup) { U.toast('같은 반에 이미 있는 이름이에요.'); return; }
      Store.addKid(name, cls).then(function () {
        $('#adKidName').value = '';
        U.toast(name + ' 등록 완료');
        $('#adKidName').focus();
      });
    };

    document.fonts && document.fonts.ready.then(function () {});
  }

  function open() {
    var authed = false;
    try { authed = sessionStorage.getItem('lib.admin') === '1'; } catch (e) {}
    if (authed) { global.App.show('admin'); renderAll(); return; }

    U.openModal(
      '<div class="pw-wrap">' +
      '<h3 class="m-title">선생님 · 원장님</h3>' +
      '<p class="m-text">관리 화면은 비밀번호가 있어요.</p>' +
      '<input class="m-input pw" id="adPw" type="password" inputmode="numeric" maxlength="12" placeholder="비밀번호">' +
      '<p class="m-err" id="adPwErr" hidden>비밀번호가 달라요.</p>' +
      '<div class="m-btns"><button class="mini" id="adPwCancel">취소</button>' +
      '<button class="mini primary" id="adPwOk">들어가기</button></div></div>',
      { onOpen: function () {
        var inp = $('#adPw');
        inp.focus();
        var go = function () {
          if (inp.value === LAB.adminPass) {
            try { sessionStorage.setItem('lib.admin', '1'); } catch (e) {}
            U.closeModal();
            global.App.show('admin');
            renderAll();
          } else {
            $('#adPwErr').hidden = false;
            inp.value = '';
            inp.focus();
          }
        };
        $('#adPwOk').onclick = go;
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
        $('#adPwCancel').onclick = U.closeModal;
      } });
  }

  global.Admin = {
    open: open,
    boot: function () {
      bindOnce();
      Store.on('books', function (v) { A.books = v; if (!$('#screenAdmin').hidden && A.tab !== 'qr') renderAll(); });
      Store.on('kids', function (v) { A.kids = v; if (!$('#screenAdmin').hidden && A.tab !== 'qr') renderAll(); });
      Store.on('loans', function (v) { A.loans = v; if (!$('#screenAdmin').hidden && A.tab !== 'qr') renderAll(); });
      Store.on('notes', function (v) { A.notes = v; });
    },
    render: renderAll
  };
})(window);
