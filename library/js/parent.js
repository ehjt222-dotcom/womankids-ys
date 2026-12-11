/* 폰: 우리 아이의 책장 */
(function (global) {
  'use strict';
  var U = global.U, Store = global.Store, LAB = global.LIB;
  var $ = U.$;

  var P = {
    kidId: null,
    pickCls: null,
    books: {}, kids: {}, loans: {}, notes: {},
    star: 0,
    noteTitle: ''
  };

  function kidObj() { return P.kidId ? P.kids[P.kidId] : null; }

  function myLoans() {
    var k = kidObj();
    if (!k) return [];
    return Object.keys(P.loans).map(function (id) { var l = P.loans[id] || {}; l.id = id; return l; })
      .filter(function (l) { return l && l.kid === k.name && l.title; })
      .sort(function (a, b) { return (b.out || 0) - (a.out || 0); });
  }
  function myNotes() {
    var k = kidObj();
    if (!k) return [];
    return Object.keys(P.notes).map(function (id) { var n = P.notes[id] || {}; n.id = id; return n; })
      .filter(function (n) { return n && n.kid === k.name && n.text; })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
  }

  /* ── 아이 고르기 ── */
  function renderPicker() {
    var row = $('#pmClassRow');
    row.innerHTML = LAB.classes.map(function (c) {
      return '<button class="class-chip sm' + (P.pickCls === c.id ? ' on' : '') + '" data-cls="' + c.id + '" style="--cc:' + c.color + '">' +
        '<span class="c-emo">' + c.emoji + '</span><span class="c-name">' + c.name + '</span></button>';
    }).join('');
    U.$$('#pmClassRow .class-chip').forEach(function (b) {
      b.onclick = function () {
        P.pickCls = b.getAttribute('data-cls');
        renderPicker();
      };
    });

    var grid = $('#pmKidGrid');
    if (!P.pickCls) { grid.innerHTML = '<p class="muted">반을 먼저 골라 주세요</p>'; return; }
    var list = Object.keys(P.kids).map(function (id) {
      var k = P.kids[id] || {};
      return { id: id, name: k.name, cls: k.cls };
    }).filter(function (k) { return k.name && k.cls === P.pickCls; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, 'ko'); });

    if (!list.length) {
      grid.innerHTML = '<p class="muted">아직 등록된 친구가 없어요.<br>선생님께 말씀해 주세요 🌱</p>';
      return;
    }
    grid.innerHTML = list.map(function (k) {
      return '<button class="kid-chip pm" data-id="' + k.id + '"><span class="k-face">🙂</span><span class="k-name">' + U.esc(k.name) + '</span></button>';
    }).join('');
    U.$$('#pmKidGrid .kid-chip').forEach(function (b) {
      b.onclick = function () {
        P.kidId = b.getAttribute('data-id');
        try { localStorage.setItem('lib.parentKid', P.kidId); } catch (e) {}
        showMain();
      };
    });
  }

  function showMain() {
    var k = kidObj();
    if (!k) { $('#pmPick').hidden = false; $('#pmMain').hidden = true; $('#btnPmSwitch').hidden = true; return; }
    $('#pmPick').hidden = true;
    $('#pmMain').hidden = false;
    $('#btnPmSwitch').hidden = false;
    renderMain();
    window.scrollTo(0, 0);
  }

  /* ── 책장 ── */
  function renderShelf(loans) {
    var wrap = $('#pmShelf');
    var seen = {}, items = [];
    loans.forEach(function (l) {
      var key = l.bookId || l.title;
      if (seen[key]) return;
      seen[key] = true;
      items.push(l);
    });

    if (!items.length) {
      wrap.innerHTML = '<div class="shelf-empty">' +
        '<img src="assets/mark.svg" alt="">' +
        '<p>아직 책장이 비어 있어요.<br>선생님과 함께 첫 책을 빌려 보세요 🌱</p></div>';
      $('#shelfCount').textContent = '';
      return;
    }

    $('#shelfCount').textContent = items.length + '권';

    var perShelf = 7, html = '';
    for (var i = 0; i < items.length; i += perShelf) {
      var group = items.slice(i, i + perShelf);
      html += '<div class="shelf-row"><div class="spines">' + group.map(function (l, j) {
        var c = U.colorOf((l.title || '').length + j * 3);
        var reading = !l.back;
        var h = 118 + ((l.title || '').length * 7) % 34;
        var w = 34 + ((l.title || '').length * 3) % 14;
        return '<button class="spine' + (reading ? ' reading' : '') + '" data-lid="' + l.id + '" ' +
          'style="--bg:' + c.bg + ';--ink:' + c.ink + ';--deep:' + c.deep + ';--h:' + h + 'px;--w:' + w + 'px">' +
          '<span class="sp-band"></span>' +
          '<span class="sp-emo">' + (reading ? '📖' : '✦') + '</span>' +
          '<span class="sp-ttl">' + U.esc(l.title) + '</span>' +
          '</button>';
      }).join('') + '</div><div class="shelf-wood"></div></div>';
    }
    wrap.innerHTML = html;

    U.$$('#pmShelf .spine').forEach(function (b) {
      b.onclick = function () {
        var lid = b.getAttribute('data-lid');
        var l = loans.filter(function (x) { return x.id === lid; })[0];
        if (!l) return;
        U.$$('#pmShelf .spine').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        showDetail(l);
      };
    });
  }

  function showDetail(l) {
    var box = $('#spineDetail');
    if (!box) {
      box = document.createElement('div');
      box.id = 'spineDetail';
      box.className = 'spine-detail';
      $('#pmShelf').parentNode.appendChild(box);
    }
    var reading = !l.back;
    box.innerHTML = '<div class="sd-row"><b>' + U.esc(l.title) + '</b>' +
      '<button class="sd-x" aria-label="닫기">✕</button></div>' +
      '<p class="sd-meta">' + (reading ? '지금 읽고 있어요 · ' + U.fmtDate(l.out) + ' 대출'
        : U.fmtDateLong(l.out) + ' ~ ' + U.fmtDateLong(l.back) + ' 함께 읽었어요') + '</p>' +
      (reading ? '' : '<button class="sd-note">한 줄 감상 쓰기 ✏️</button>');
    box.hidden = false;
    box.querySelector('.sd-x').onclick = function () { box.hidden = true; };
    var nb = box.querySelector('.sd-note');
    if (nb) nb.onclick = function () {
      P.noteTitle = l.title;
      var sel = $('#noteBook');
      if (sel) { sel.value = l.title; }
      box.hidden = true;
      var card = document.querySelector('.note-card');
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { $('#noteText').focus(); }, 400);
    };
  }

  /* ── 요약·감상 ── */
  function renderStats(loans, notes) {
    var read = loans.filter(function (l) { return l.back; });
    var month = loans.filter(function (l) { return U.sameMonth(l.out); });
    $('#stRead').textContent = read.length;
    $('#stMonth').textContent = month.length;
    $('#stNotes').textContent = notes.length;

    var k = kidObj();
    var sub = read.length
      ? '지금까지 ' + read.length + '권을 함께 읽었어요' + (notes.length ? ' · 감상 ' + notes.length + '편' : '')
      : '첫 책을 기다리고 있어요';
    $('#pmHeroSub').textContent = sub;
    $('#pmCls').textContent = U.clsOf(k.cls).name;
    $('#pmKidName').textContent = k.name;
  }

  function renderNoteForm(loans) {
    var sel = $('#noteBook');
    var titles = [], seen = {};
    loans.forEach(function (l) {
      if (seen[l.title]) return;
      seen[l.title] = true;
      titles.push(l.title);
    });
    if (P.noteTitle && titles.indexOf(P.noteTitle) < 0) titles.unshift(P.noteTitle);

    if (!titles.length) {
      sel.innerHTML = '<option value="">아직 빌린 책이 없어요</option>';
      sel.disabled = true;
      $('#btnSaveNote').disabled = true;
      $('#btnSaveNote').textContent = '책을 빌린 뒤 쓸 수 있어요';
      return;
    }
    sel.disabled = false;
    $('#btnSaveNote').disabled = false;
    $('#btnSaveNote').textContent = '감상 저장';
    sel.innerHTML = titles.map(function (t) {
      return '<option value="' + U.esc(t) + '">' + U.esc(t) + '</option>';
    }).join('');
    if (P.noteTitle && titles.indexOf(P.noteTitle) >= 0) sel.value = P.noteTitle;
  }

  function renderNotes(notes) {
    var box = $('#ourNotes');
    if (!notes.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h2 class="notes-title">우리가 남긴 감상 <span>' + notes.length + '</span></h2>' +
      '<div class="note-list">' + notes.map(function (n, i) {
        var stars = '';
        for (var s = 1; s <= 5; s++) stars += '<span class="' + (n.star >= s ? 'on' : '') + '">★</span>';
        return '<article class="sticky" style="--rot:' + ((i % 3) - 1) + 'deg">' +
          '<header><b>' + U.esc(n.title) + '</b><span>' + U.fmtDate(n.ts) + '</span></header>' +
          (n.star ? '<div class="st-stars">' + stars + '</div>' : '') +
          '<p>' + U.esc(n.text) + '</p>' +
          '<button class="st-del" data-id="' + n.id + '" aria-label="지우기">✕</button>' +
          '</article>';
      }).join('') + '</div>';

    U.$$('.st-del').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-id');
        U.confirmBox({ title: '감상을 지울까요?', text: '지운 감상은 되돌릴 수 없어요.', ok: '지우기', danger: true })
          .then(function (yes) { if (yes) Store.delNote(id); });
      };
    });
  }

  function renderMain() {
    var loans = myLoans(), notes = myNotes();
    renderStats(loans, notes);
    renderShelf(loans);
    renderNoteForm(loans);
    renderNotes(notes);
  }

  /* ── 저장 ── */
  function saveNote() {
    var k = kidObj();
    if (!k) return;
    var title = $('#noteBook').value;
    var text = $('#noteText').value.trim();
    if (!title) { U.toast('책을 골라 주세요'); return; }
    if (!text) { $('#noteText').focus(); U.toast('한 줄만 적어 주세요 ✏️'); return; }
    var btn = $('#btnSaveNote');
    btn.disabled = true;
    Store.addNote({ kid: k.name, cls: k.cls, title: title, text: text, star: P.star || 0 })
      .then(function () {
        $('#noteText').value = '';
        $('#noteCount').textContent = '0 / 200';
        P.star = 0;
        paintStars();
        btn.disabled = false;
        U.toast('감상을 남겼어요 ✏️');
        U.chime('return');
      })
      .catch(function () { btn.disabled = false; U.toast('저장하지 못했어요. 다시 해 주세요.'); });
  }

  function paintStars() {
    U.$$('#starRow button').forEach(function (b) {
      var v = Number(b.getAttribute('data-star'));
      b.classList.toggle('on', v <= P.star);
    });
  }

  /* ── 시작 ── */
  function boot() {
    try { P.kidId = localStorage.getItem('lib.parentKid') || null; } catch (e) {}

    Store.on('kids', function (v) {
      P.kids = v;
      if (P.kidId && !P.kids[P.kidId]) { P.kidId = null; try { localStorage.removeItem('lib.parentKid'); } catch (e) {} }
      renderPicker();
      if (!$('#pmMain').hidden) renderMain();
      else if (P.kidId) showMain();
    });
    Store.on('loans', function (v) { P.loans = v; if (!$('#pmMain').hidden) renderMain(); });
    Store.on('notes', function (v) { P.notes = v; if (!$('#pmMain').hidden) renderMain(); });
    Store.on('books', function (v) { P.books = v; });

    $('#btnPmSwitch') && ($('#btnPmSwitch').onclick = function () {
      P.kidId = null;
      try { localStorage.removeItem('lib.parentKid'); } catch (e) {}
      $('#pmMain').hidden = true;
      $('#pmPick').hidden = false;
      $('#btnPmSwitch').hidden = true;
      P.pickCls = null;
      renderPicker();
      window.scrollTo(0, 0);
    });

    U.$$('#starRow button').forEach(function (b) {
      b.onclick = function () {
        var v = Number(b.getAttribute('data-star'));
        P.star = (P.star === v) ? 0 : v;
        paintStars();
      };
    });
    $('#noteText') && $('#noteText').addEventListener('input', function () {
      $('#noteCount').textContent = this.value.length + ' / 200';
    });
    $('#btnSaveNote') && ($('#btnSaveNote').onclick = saveNote);

    renderPicker();
    if (P.kidId && P.kids[P.kidId]) showMain();
  }

  global.Parent = { boot: boot };
})(window);
