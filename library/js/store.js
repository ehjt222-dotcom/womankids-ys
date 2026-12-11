/* 여광 스마트 도서관 — 데이터 (실시간 공유 + 기기 저장 대비) */
(function (global) {
  'use strict';

  var cfg = global.LIB;
  var COLLS = ['books', 'kids', 'loans', 'notes'];
  var LS = 'yeogwang_library_' + cfg.room + '_';

  var subs = {};
  COLLS.forEach(function (c) { subs[c] = []; });
  var modeSubs = [];

  var Store = {
    mode: 'connecting',           // connecting | cloud | local
    error: null,
    data: { books: {}, kids: {}, loans: {}, notes: {} }
  };

  var fb = { app: null, db: null, root: null, refs: [], dead: false };

  function emit(coll) {
    subs[coll].slice().forEach(function (cb) {
      try { cb(Store.data[coll]); } catch (e) { console.error(e); }
    });
  }
  function setMode(m, err) {
    if (Store.mode === m) return;
    Store.mode = m;
    if (err) Store.error = err;
    modeSubs.slice().forEach(function (cb) { try { cb(m, err); } catch (e) {} });
  }

  /* ───────── 기기 저장(localStorage) ───────── */
  function lsGet(coll) {
    try { return JSON.parse(localStorage.getItem(LS + coll) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function lsSet(coll, obj) {
    try { localStorage.setItem(LS + coll, JSON.stringify(obj)); } catch (e) {}
  }
  function localAdd(coll, obj) {
    var id = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var all = lsGet(coll);
    obj.id = id;
    all[id] = obj;
    lsSet(coll, all);
    Store.data[coll] = all;
    emit(coll);
    return Promise.resolve(id);
  }
  function localUpdate(coll, id, patch) {
    var all = lsGet(coll);
    if (all[id]) { Object.assign(all[id], patch); lsSet(coll, all); Store.data[coll] = all; emit(coll); }
    return Promise.resolve();
  }
  function localRemove(coll, id) {
    var all = lsGet(coll);
    delete all[id];
    lsSet(coll, all);
    Store.data[coll] = all;
    emit(coll);
    return Promise.resolve();
  }
  function localClear(coll) {
    lsSet(coll, {});
    Store.data[coll] = {};
    emit(coll);
    return Promise.resolve();
  }

  /* ───────── Firebase ───────── */
  function cloudListen(coll) {
    if (!fb.root || fb.dead) return;
    var ref = fb.root.child(coll);
    var h = ref.on('value', function (snap) {
      Store.data[coll] = snap.val() || {};
      if (Store.mode !== 'cloud') setMode('cloud');
      emit(coll);
    }, function (err) {
      console.warn('firebase', coll, err && err.code);
      goLocal(err && err.code === 'PERMISSION_DENIED' ? 'permission' : 'network');
    });
    fb.refs.push(function () { ref.off('value', h); });
  }

  function goLocal(reason) {
    if (Store.mode === 'local') return;
    fb.refs.forEach(function (off) { try { off(); } catch (e) {} });
    fb.refs = [];
    Store.error = reason;
    setMode('local', reason);
    COLLS.forEach(function (c) { Store.data[c] = lsGet(c); emit(c); });
  }

  function initFirebase() {
    if (typeof firebase === 'undefined' || !firebase.initializeApp) { goLocal('sdk'); return false; }
    try {
      fb.app = firebase.initializeApp({ databaseURL: cfg.dbURL, projectId: 'pickle-office-qkzo87' }, 'yeogwang-lib');
      fb.db = fb.app.database();
      fb.root = fb.db.ref('yeogwang_library/' + cfg.room);

      fb.db.ref('.info/connected').on('value', function (s) {
        if (s.val() === true) setMode('cloud');
      });

      setTimeout(function () {
        if (Store.mode !== 'cloud') goLocal('timeout');
      }, 9000);
      return true;
    } catch (e) {
      console.warn(e);
      goLocal('sdk');
      return false;
    }
  }

  /* ───────── 처음 책 꽂기(샘플 15권) ───────── */
  function seedIfEmpty() {
    var books = Store.data.books || {};
    if (Object.keys(books).length > 0) return;

    if (Store.mode === 'local') {
      var all = lsGet('books');
      if (Object.keys(all).length) return;
      global.SAMPLE_BOOKS.forEach(function (b) {
        var id = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        all[id] = { title: b.title, author: b.author, emoji: b.emoji, code: b.code, color: b.color, ts: Date.now() };
      });
      lsSet('books', all);
      Store.data.books = all;
      emit('books');
      return;
    }

    if (!fb.root) return;
    // 여러 기기가 동시에 열어도 한 번만 심도록 표시를 남깁니다.
    fb.root.child('config/seeded').transaction(function (v) {
      if (v) return;
      return true;
    }, function (err, committed, snap) {
      if (err) return;
      if (!committed || snap.val() !== true) return;
      var patch = {};
      global.SAMPLE_BOOKS.forEach(function (b) {
        var key = fb.root.child('books').push().key;
        patch[key] = { title: b.title, author: b.author, emoji: b.emoji, code: b.code, color: b.color, ts: Date.now() };
      });
      fb.root.child('books').update(patch).catch(function (e) { console.warn('seed', e); });
    });
  }

  /* ───────── 바깥에 보이는 기능 ───────── */
  Store.on = function (coll, cb) {
    if (subs[coll].indexOf(cb) < 0) subs[coll].push(cb);
    if (Store.mode !== 'connecting') cb(Store.data[coll]);
  };
  Store.onMode = function (cb) {
    modeSubs.push(cb);
    if (Store.mode !== 'connecting') cb(Store.mode, Store.error);
  };
  Store.start = function () {
    var ok = initFirebase();
    if (!ok) {
      COLLS.forEach(function (c) { Store.data[c] = lsGet(c); });
      seedIfEmpty();
      COLLS.forEach(function (c) { emit(c); });
      return;
    }
    COLLS.forEach(cloudListen);
    // 첫 값이 오면 책을 심습니다.
    var done = false;
    Store.on('books', function (books) {
      if (done) return;
      if (Object.keys(books || {}).length || Store.mode === 'cloud') { done = true; seedIfEmpty(); }
    });
    Store.onMode(function (m) {
      if (m === 'local') { seedIfEmpty(); }
    });
  };

  function push(coll, obj) {
    if (Store.mode === 'local' || !fb.root) return localAdd(coll, obj);
    var ref = fb.root.child(coll).push();
    var payload = Object.assign({}, obj, { ts: obj.ts || Date.now() });
    return ref.set(payload).catch(function (e) {
      console.warn('push fail', e);
      if (e && e.code === 'PERMISSION_DENIED') { goLocal('permission'); return localAdd(coll, obj); }
      throw e;
    });
  }
  function patch(coll, id, data) {
    if (Store.mode === 'local' || !fb.root) return localUpdate(coll, id, data);
    return fb.root.child(coll).child(id).update(data).catch(function (e) {
      if (e && e.code === 'PERMISSION_DENIED') { goLocal('permission'); return localUpdate(coll, id, data); }
      throw e;
    });
  }
  function drop(coll, id) {
    if (Store.mode === 'local' || !fb.root) return localRemove(coll, id);
    return fb.root.child(coll).child(id).remove().catch(function (e) {
      if (e && e.code === 'PERMISSION_DENIED') { goLocal('permission'); return localRemove(coll, id); }
      throw e;
    });
  }

  Store.addBook = function (b) {
    var color = b.color;
    if (color == null) color = Math.floor(Math.random() * global.BOOK_COLORS.length);
    var o = { title: String(b.title).slice(0, 60), emoji: (b.emoji || '📗').slice(0, 4), color: color, ts: Date.now() };
    if (b.author) o.author = String(b.author).slice(0, 40);
    if (b.code) o.code = String(b.code).slice(0, 30);
    return push('books', o);
  };
  Store.delBook = function (id) { return drop('books', id); };

  Store.addKid = function (name, cls) {
    return push('kids', { name: String(name).trim().slice(0, 10), cls: cls, ts: Date.now() });
  };
  Store.delKid = function (id) { return drop('kids', id); };

  Store.borrow = function (kid, cls, book) {
    return push('loans', {
      kid: kid.slice(0, 10), cls: cls, bookId: book.id,
      title: book.title.slice(0, 60), out: Date.now()
    });
  };
  Store.giveBack = function (loanId) { return patch('loans', loanId, { back: Date.now() }); };
  Store.delLoan = function (id) { return drop('loans', id); };
  Store.clearLoans = function () {
    if (Store.mode === 'local' || !fb.root) return localClear('loans');
    return fb.root.child('loans').remove().catch(function (e) {
      if (e && e.code === 'PERMISSION_DENIED') { goLocal('permission'); return localClear('loans'); }
      throw e;
    });
  };

  Store.addNote = function (n) {
    var o = { kid: n.kid.slice(0, 10), cls: n.cls, title: n.title.slice(0, 60), text: n.text.slice(0, 200), ts: Date.now() };
    if (n.star) o.star = n.star;
    return push('notes', o);
  };
  Store.delNote = function (id) { return drop('notes', id); };

  global.Store = Store;
})(window);
