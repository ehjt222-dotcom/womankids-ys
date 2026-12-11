/* 태블릿: 대출·반납 */
(function (global) {
  'use strict';
  var U = global.U, Store = global.Store, LAB = global.LIB;

  var S = {
    cls: null,
    kid: null,       // {id, name, cls}
    book: null,      // {id, title, ...}
    query: '',
    books: {}, kids: {}, loans: {}
  };

  var $ = U.$;

  /* ── 계산 ── */
  function kidList() {
    var out = [];
    Object.keys(S.kids).forEach(function (id) {
      var k = S.kids[id] || {};
      if (!k.name) return;
      if (S.cls && k.cls !== S.cls) return;
      out.push({ id: id, name: k.name, cls: k.cls || '', ts: k.ts || 0 });
    });
    out.sort(function (a, b) {
      if (a.cls !== b.cls) return String(a.cls).localeCompare(String(b.cls), 'ko');
      return a.name.localeCompare(b.name, 'ko');
    });
    return out;
  }
  function kidCount(cls) {
    var n = 0;
    Object.keys(S.kids).forEach(function (id) {
      var k = S.kids[id];
      if (k && k.cls === cls) n++;
    });
    return n;
  }
  function activeLoans() {
    return Object.keys(S.loans).map(function (id) {
      var l = S.loans[id] || {};
      l.id = id;
      return l;
    }).filter(function (l) { return l && l.kid && l.title && !l.back; });
  }
  function loanOfKid(name) {
    var all = activeLoans();
    for (var i = 0; i < all.length; i++) if (all[i].kid === name) return all[i];
    return null;
  }
  function loanOfBook(bookId) {
    var all = activeLoans();
    for (var i = 0; i < all.length; i++) if (all[i].bookId === bookId) return all[i];
    return null;
  }

  /* ── 그리기 ── */
  function renderClasses() {
    var row = $('#classRow');
    row.innerHTML = LAB.classes.map(function (c) {
      var on = S.cls === c.id ? ' on' : '';
      var n = kidCount(c.id);
      return '<button class="class-chip' + on + '" data-cls="' + c.id + '" style="--cc:' + c.color + '">' +
        '<span class="c-emo">' + c.emoji + '</span>' +
        '<span class="c-name">' + c.name + '</span>' +
        '<span class="c-age">' + (n ? n + '명' : c.age) + '</span>' +
        '</button>';
    }).join('');
    U.$$('#classRow .class-chip').forEach(function (b) {
      b.onclick = function () {
        S.cls = b.getAttribute('data-cls');
        S.kid = null; S.book = null;
        try { localStorage.setItem('lib.lastCls', S.cls); } catch (e) {}
        renderAll();
      };
    });
  }

  function renderKids() {
    var grid = $('#kidGrid');
    if (!S.cls) {
      grid.innerHTML = '<p class="empty-hint">반을 먼저 골라 주세요</p>';
      return;
    }
    var list = kidList();
    if (!list.length) {
      grid.innerHTML = '<p class="empty-hint">아직 등록된 친구가 없어요.<br>아래에서 이름을 넣어 주세요 🌱</p>';
      return;
    }
    grid.innerHTML = list.map(function (k) {
      var on = S.kid && S.kid.id === k.id ? ' on' : '';
      var has = !!loanOfKid(k.name);
      return '<button class="kid-chip' + on + '" data-id="' + k.id + '">' +
        '<span class="k-face">' + (has ? '📖' : '🙂') + '</span>' +
        '<span class="k-name">' + U.esc(k.name) + '</span>' +
        '</button>';
    }).join('');
    U.$$('#kidGrid .kid-chip').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-id');
        S.kid = list.filter(function (k) { return k.id === id; })[0] || null;
        S.book = null;
        renderKids(); renderBooks(); renderAction();
      };
    });
  }

  function bookCover(b, opts) {
    opts = opts || {};
    var c = U.colorOf(b.color);
    var out = opts.out;
    var pattern = 'p' + (Math.abs(String(b.title).charCodeAt(0) || 0) % 4);
    return '<span class="cover ' + pattern + (out ? ' is-out' : '') + '" style="--bg:' + c.bg + ';--ink:' + c.ink + ';--deep:' + c.deep + '">' +
      '<span class="cov-band"></span>' +
      '<span class="cov-emo">' + U.esc(b.emoji || '📗') + '</span>' +
      '<span class="cov-ttl">' + U.esc(b.title) + '</span>' +
      '<span class="cov-auth">' + U.esc(b.author || '') + '</span>' +
      '</span>';
  }

  function renderBooks() {
    var wrap = $('#bookShelf');
    var q = S.query.trim().toLowerCase();
    var list = Object.keys(S.books).map(function (id) {
      var b = S.books[id] || {};
      b.id = id;
      return b;
    }).filter(function (b) { return b.title; });

    list.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    if (q) {
      list = list.filter(function (b) {
        return (b.title || '').toLowerCase().indexOf(q) >= 0 ||
          (b.author || '').toLowerCase().indexOf(q) >= 0 ||
          (b.code || '').toLowerCase().indexOf(q) >= 0;
      });
    }

    $('#bookCount').textContent = list.length + '권';
    if (!list.length) {
      wrap.innerHTML = '<p class="empty-hint wide">찾는 책이 없어요. 아래에서 직접 넣거나, 검색어를 지워 보세요.</p>';
      return;
    }

    wrap.innerHTML = list.map(function (b) {
      var out = loanOfBook(b.id);
      var on = S.book && S.book.id === b.id ? ' on' : '';
      var mine = out && S.kid && out.kid === S.kid.name;
      return '<button class="book' + on + (out ? ' out' : '') + '" data-id="' + b.id + '" style="--bg:' + U.colorOf(b.color).bg + '">' +
        bookCover(b, { out: !!out }) +
        '<span class="b-state' + (out ? ' busy' : '') + '">' +
        (out ? (mine ? '📖 내가 읽는 책' : '📖 ' + U.esc(out.kid)) : '대출 가능') +
        '</span>' +
        '</button>';
    }).join('');

    U.$$('#bookShelf .book').forEach(function (el) {
      el.onclick = function () {
        var id = el.getAttribute('data-id');
        var b = list.filter(function (x) { return x.id === id; })[0];
        if (!b) return;
        var out = loanOfBook(id);
        if (out && (!S.kid || out.kid !== S.kid.name)) {
          U.toast('「' + b.title + '」은 ' + out.kid + '이(가) 읽고 있어요 📖');
        }
        S.book = b;
        renderBooks(); renderAction();
      };
    });
  }

  function renderAction() {
    var pk = $('#pickKid'), pb = $('#pickBook'), btn = $('#btnLoan'), note = $('#actionNote');

    if (S.kid) {
      var c = U.clsOf(S.kid.cls);
      pk.className = 'pick kid filled';
      pk.innerHTML = '<span class="p-face" style="background:' + c.color + '22;color:' + c.color + '">' + c.emoji + '</span>' +
        '<span class="p-text"><b>' + U.esc(S.kid.name) + '</b><em>' + c.name + '</em></span>' +
        '<button class="p-x" id="clearKid" aria-label="다시 고르기">✕</button>';
      $('#clearKid').onclick = function () {
        S.kid = null; S.book = null; renderKids(); renderBooks(); renderAction();
      };
    } else {
      pk.className = 'pick kid';
      pk.innerHTML = '<span class="ph">친구를 골라 주세요</span>';
    }

    if (S.book) {
      pb.className = 'pick book filled';
      pb.innerHTML = '<span class="p-mini">' + bookCover(S.book) + '</span>' +
        '<span class="p-text"><b>' + U.esc(S.book.title) + '</b><em>' + U.esc(S.book.author || '') + '</em></span>' +
        '<button class="p-x" id="clearBook" aria-label="다시 고르기">✕</button>';
      $('#clearBook').onclick = function () {
        S.book = null; renderBooks(); renderAction();
      };
    } else {
      pb.className = 'pick book';
      pb.innerHTML = '<span class="ph">책을 골라 주세요</span>';
    }

    var kidLoan = S.kid ? loanOfKid(S.kid.name) : null;
    var bookLoan = S.book ? loanOfBook(S.book.id) : null;

    var label = '대출하기', state = 'off', text = '';

    if (!S.kid) { text = '친구를 먼저 골라 주세요.'; }
    else if (!S.book) {
      text = kidLoan
        ? '지금 「' + kidLoan.title + '」을(를) 읽고 있어요. 반납은 아래에서 할 수 있어요.'
        : '책을 골라 주세요.';
    } else if (bookLoan && bookLoan.kid === S.kid.name) {
      label = '반납하기'; state = 'return'; text = '이 책을 반납하고 책장에 꽂아요.';
    } else if (bookLoan) {
      label = '대출할 수 없어요'; state = 'off';
      text = '「' + S.book.title + '」은 ' + bookLoan.kid + '이(가) 읽고 있어요.';
    } else if (kidLoan) {
      label = '먼저 반납해 주세요'; state = 'off';
      text = S.kid.name + '이는 「' + kidLoan.title + '」을(를) 읽고 있어요.';
    } else {
      state = 'loan';
      text = '버튼을 누르면 바로 대출돼요.';
    }

    btn.textContent = label;
    btn.className = 'bigbtn' + (state === 'off' ? ' off' : state === 'return' ? ' ret' : '');
    btn.disabled = state === 'off';
    note.textContent = text;

    // 지금 읽는 책
    var box = $('#kidCurrent');
    if (S.kid && kidLoan) {
      box.hidden = false;
      var days = U.daysBetween(kidLoan.out || Date.now(), Date.now());
      box.innerHTML = '<span class="cur-label">지금 읽는 책</span>' +
        '<b>' + U.esc(kidLoan.title) + '</b>' +
        '<span class="cur-meta">' + U.fmtDate(kidLoan.out) + ' 대출 · ' + (days === 0 ? '오늘' : days + '일째') + '</span>' +
        '<button class="cur-btn" id="quickReturn">반납하기</button>';
      $('#quickReturn').onclick = function () { doReturn(kidLoan); };
    } else if (S.kid) {
      box.hidden = false;
      box.innerHTML = '<span class="cur-label">아직 읽는 책이 없어요</span><span class="cur-meta">책을 골라 첫 책을 빌려 주세요 🌱</span>';
    } else {
      box.hidden = true;
      box.innerHTML = '';
    }
  }

  function renderRecent() {
    var box = $('#recentBox');
    var all = Object.keys(S.loans).map(function (id) { var l = S.loans[id] || {}; l.id = id; return l; })
      .filter(function (l) { return l.kid && l.title; })
      .sort(function (a, b) { return (b.back || b.out || 0) - (a.back || a.out || 0); })
      .slice(0, 4);
    if (!all.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="recent-title">최근 기록</p>' + all.map(function (l) {
      var when = l.back ? '반납' : '대출';
      return '<div class="recent-row"><span class="r-dot' + (l.back ? ' in' : '') + '"></span>' +
        '<span class="r-name">' + U.esc(l.kid) + '</span>' +
        '<span class="r-book">' + U.esc(l.title) + '</span>' +
        '<span class="r-when">' + when + ' ' + U.fmtDate(l.back || l.out) + '</span></div>';
    }).join('');
  }

  function renderFoot() {
    var books = Object.keys(S.books).length;
    var out = activeLoans().length;
    $('#footStat').textContent = '책 ' + books + '권 · 대출 중 ' + out + '권';
  }

  function renderAll() {
    renderClasses(); renderKids(); renderBooks(); renderAction(); renderRecent(); renderFoot();
  }

  /* ── 동작 ── */
  var busy = false;
  function doLoan() {
    if (busy || !S.kid || !S.book) return;
    var kid = S.kid, book = S.book;
    if (loanOfBook(book.id) || loanOfKid(kid.name)) return;
    busy = true;
    Store.borrow(kid.name, kid.cls, book).then(function () {
      busy = false;
      U.chime('loan');
      showOverlay('loan', kid, book);
      S.book = null;
      renderBooks(); renderAction(); renderRecent();
    }).catch(function (e) {
      busy = false;
      U.toast('저장하지 못했어요. 잠시 뒤 다시 해 주세요.');
      console.warn(e);
    });
  }

  function doReturn(loan) {
    if (busy || !loan) return;
    busy = true;
    var kid = { name: loan.kid, cls: loan.cls };
    Store.giveBack(loan.id).then(function () {
      busy = false;
      U.chime('return');
      showOverlay('return', kid, { title: loan.title });
      S.book = null;
      renderAll();
    }).catch(function (e) {
      busy = false;
      U.toast('반납을 저장하지 못했어요.');
      console.warn(e);
    });
  }

  $('#btnLoan') && ($('#btnLoan').onclick = function () {
    if (!S.kid || !S.book) return;
    var bookLoan = loanOfBook(S.book.id);
    if (bookLoan && bookLoan.kid === S.kid.name) doReturn(bookLoan);
    else doLoan();
  });

  /* ── 완료 화면 ── */
  var ovTimer = null;
  function showOverlay(kind, kid, book) {
    var ov = $('#overlay');
    var isReturn = kind === 'return';
    $('#ovEmoji').textContent = isReturn ? '🌟' : '📚';
    $('#ovTitle').textContent = isReturn ? '반납 완료!' : '대출 완료!';
    $('#ovSub').textContent = isReturn ? '고마워요, 또 만나요 🌱' : '오늘도 책 한 권 📚';
    var c = U.clsOf(kid.cls);
    $('#ovBook').innerHTML = '<b>' + U.esc(book.title) + '</b>' +
      '<span>' + U.esc(kid.name) + ' · ' + c.name + '</span>' +
      (isReturn ? '' : '<span class="ov-tip">집에서 아이와 함께 읽고, 학부모 화면에 한 줄 감상을 남겨 보세요.</span>');
    $('#ovCard').className = 'ov-card' + (isReturn ? ' ret' : '');
    ov.hidden = false;
    requestAnimationFrame(function () { ov.classList.add('show'); });

    // 색종이 대신 책 이모지가 살짝 떠오릅니다.
    var seeds = ['📚', '🌱', '⭐', '🍃', '✨', '📖'];
    var layer = $('#ovCard');
    U.$$('.ov-float').forEach(function (n) { n.remove(); });
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('span');
      s.className = 'ov-float';
      s.textContent = seeds[i % seeds.length];
      s.style.left = (6 + Math.random() * 88) + '%';
      s.style.animationDelay = (Math.random() * 0.8).toFixed(2) + 's';
      s.style.fontSize = (16 + Math.random() * 14).toFixed(0) + 'px';
      layer.appendChild(s);
    }
    clearTimeout(ovTimer);
    ovTimer = setTimeout(hideOverlay, 9000);
  }
  function hideOverlay() {
    clearTimeout(ovTimer);
    var ov = $('#overlay');
    ov.classList.remove('show');
    setTimeout(function () { ov.hidden = true; }, 180);
  }
  $('#ovClose') && ($('#ovClose').onclick = hideOverlay);
  $('#ovNext') && ($('#ovNext').onclick = function () {
    hideOverlay();
    S.kid = null; S.book = null;
    renderAll();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('#overlay').hidden) hideOverlay();
  });

  /* ── 검색·등록 ── */
  var search = $('#bookSearch');
  if (search) {
    search.addEventListener('input', function () {
      S.query = search.value;
      renderBooks();
    });
    search.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var q = search.value.trim().toLowerCase();
      if (!q) return;
      var hit = Object.keys(S.books).map(function (id) { var b = S.books[id] || {}; b.id = id; return b; })
        .filter(function (b) { return b.title && ((b.code || '').toLowerCase() === q || (b.title || '').toLowerCase() === q); })[0];
      if (hit) {
        var out = loanOfBook(hit.id);
        if (out && (!S.kid || out.kid !== S.kid.name)) {
          U.toast('「' + hit.title + '」은 ' + out.kid + '이(가) 읽고 있어요 📖');
        }
        S.book = hit; S.query = ''; search.value = '';
        renderBooks(); renderAction();
      } else {
        U.toast('「' + search.value + '」을(를) 찾지 못했어요. 아래에서 직접 넣을 수 있어요.');
      }
    });
  }

  var addKidForm = $('#kidAddForm');
  $('#btnAddKidOpen') && ($('#btnAddKidOpen').onclick = function () {
    if (!S.cls) { U.toast('반을 먼저 골라 주세요 🌱'); return; }
    addKidForm.hidden = false;
    $('#kidNameInput').focus();
  });
  $('#btnAddKidCancel') && ($('#btnAddKidCancel').onclick = function () {
    addKidForm.hidden = true; $('#kidNameInput').value = '';
  });
  addKidForm && (addKidForm.onsubmit = function (e) {
    e.preventDefault();
    var name = $('#kidNameInput').value.trim();
    if (name.length < 1) return;
    var dup = kidList().filter(function (k) { return k.name === name; })[0];
    if (dup) { U.toast('이미 등록된 이름이에요.'); return; }
    Store.addKid(name, S.cls).then(function () {
      $('#kidNameInput').value = '';
      addKidForm.hidden = true;
      U.toast(name + ' 등록 완료 🌱');
      setTimeout(function () {
        var list = kidList();
        S.kid = list.filter(function (k) { return k.name === name; })[0] || null;
        renderKids(); renderAction();
      }, 250);
    }).catch(function () { U.toast('등록하지 못했어요.'); });
  });

  $('#btnAddBookOpen') && ($('#btnAddBookOpen').onclick = function () {
    U.openModal(
      '<h3 class="m-title">목록에 없는 책</h3>' +
      '<p class="m-text">제목만 넣어도 바로 대출할 수 있어요.</p>' +
      '<input class="m-input" id="mbTitle" maxlength="60" placeholder="책 제목">' +
      '<input class="m-input" id="mbAuthor" maxlength="40" placeholder="지은이 (선택)">' +
      '<input class="m-input" id="mbEmoji" maxlength="4" placeholder="표지 이모지 (선택, 예: 🦁)">' +
      '<div class="m-btns"><button class="mini" id="mbCancel">취소</button>' +
      '<button class="mini primary" id="mbSave">책장에 꽂고 고르기</button></div>',
      { onOpen: function () {
        $('#mbTitle').focus();
        $('#mbCancel').onclick = U.closeModal;
        $('#mbSave').onclick = function () {
          var t = $('#mbTitle').value.trim();
          if (!t) { $('#mbTitle').focus(); return; }
          var a = $('#mbAuthor').value.trim();
          var em = $('#mbEmoji').value.trim();
          U.closeModal();
          Store.addBook({ title: t, author: a, emoji: em || '📗' }).then(function (id) {
            U.toast('책장에 꽂았어요 📚');
            var find = function () {
              var list = Object.keys(S.books).map(function (k) { var b = S.books[k] || {}; b.id = k; return b; });
              var hit = list.filter(function (b) { return b.title === t; }).pop();
              if (hit) { S.book = hit; renderBooks(); renderAction(); }
            };
            setTimeout(find, 300);
          });
        };
      } });
  });

  /* ── 시작 ── */
  function boot() {
    $('#todayLabel').textContent = U.todayLabel();
    try { S.cls = localStorage.getItem('lib.lastCls') || null; } catch (e) {}
    if (S.cls && !LAB.classes.some(function (c) { return c.id === S.cls; })) S.cls = null;

    Store.on('books', function (v) { S.books = v; renderBooks(); renderAction(); renderFoot(); });
    Store.on('kids', function (v) { S.kids = v; renderClasses(); renderKids(); });
    Store.on('loans', function (v) {
      S.loans = v;
      if (S.kid) {
        var still = kidList().filter(function (k) { return k.id === S.kid.id; })[0];
        if (still) S.kid = still;
      }
      renderKids(); renderBooks(); renderAction(); renderRecent(); renderFoot();
    });
    renderAll();
  }

  global.Tablet = { boot: boot, S: S };
})(window);
