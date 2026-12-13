/* 여광 모바일 교무실 — 데이터 (실시간 공유) */
(function (global) {
  'use strict';
  var cfg = global.OA;
  var app = null, db = null, root = null;

  try {
    app = firebase.initializeApp({ databaseURL: cfg.dbURL, projectId: 'pickle-office-qkzo87' }, 'oa');
    db = app.database();
    root = db.ref(cfg.root);
  } catch (e) {
    console.error('Firebase 초기화 실패', e);
  }

  function toList(obj) {
    var o = obj || {};
    return Object.keys(o).map(function (k) {
      var v = o[k] || {};
      return { id: k, name: v.name || '', role: v.role || '', group: v.group || '', note: v.note || '', tel: v.tel || '', order: typeof v.order === 'number' ? v.order : 999, ts: v.ts || 0 };
    });
  }

  function byOrder(list) {
    return list.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return (a.name || '').localeCompare(b.name || '', 'ko');
    });
  }

  function mapState(v) {
    v = v || {};
    var circ = toList(v.circulars).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    // circulars need title/body separately
    var rawCirc = v.circulars || {};
    circ = Object.keys(rawCirc).map(function (k) {
      var c = rawCirc[k] || {};
      return { id: k, title: c.title || '', body: c.body || '', by: c.by || '', due: c.due || '', ts: c.ts || 0 };
    }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

    return {
      seeded: v.seeded === true,
      staff: byOrder(toList(v.staff)),
      training: v.training || {},
      circulars: circ,
      signs: v.signs || {},
      safety: v.safety || {},
      duty: v.duty || {},
      contacts: byOrder(toList(v.contacts)),
      meta: v.meta || {},
      raw: v
    };
  }

  var listeners = [];
  var connListeners = [];
  var Store = {
    connected: false,
    offline: false,

    onConnection: function (cb) {
      connListeners.push(cb);
      if (!db) { cb(false); return; }
      db.ref('.info/connected').on('value', function (s) {
        var on = !!s.val();
        Store.connected = on;
        connListeners.forEach(function (f) { try { f(on); } catch (e) {} });
      });
    },

    watch: function (cb, onError) {
      listeners.push(cb);
      if (!root) { onError && onError(new Error('연결 없음')); return; }
      root.on('value', function (snap) {
        cb(mapState(snap.val()));
      }, function (err) {
        Store.offline = true;
        onError && onError(err);
      });
    },

    // 첫 실행 때 기본 명단·연락망·전달사항을 넣어 둡니다.
    seedIfEmpty: function () {
      if (!root) return Promise.resolve(false);
      return root.child('seeded').transaction(function (cur) {
        return cur ? undefined : true;
      }).then(function (res) {
        if (!res.committed) return false;
        var up = {};
        cfg.staff.forEach(function (s) {
          up['staff/' + s.id] = { name: s.name, role: s.role, order: s.order };
        });
        cfg.contacts.forEach(function (c) {
          up['contacts/' + c.id] = { name: c.name, tel: c.tel, note: c.note, group: c.group, order: c.order };
        });
        up['meta/notice'] = cfg.noticeDefault;
        up['meta/ts'] = Date.now();
        return root.update(up).then(function () { return true; });
      });
    },

    // ── 연수대장
    setTraining: function (sid, tid, on) {
      return root.child('training').child(sid).child(tid).set(on ? true : null);
    },

    // ── 교직원
    addStaff: function (name, role) {
      var id = 'st' + Date.now().toString(36);
      var order = (Date.now() % 100000) / 1000;
      return root.child('staff').child(id).set({ name: name, role: role || '', order: order }).then(function () { return id; });
    },
    updateStaff: function (id, name, role, order) {
      var patch = { name: name, role: role || '' };
      if (typeof order === 'number') patch.order = order;
      return root.child('staff').child(id).update(patch);
    },
    removeStaff: function (id) {
      var up = {};
      up['staff/' + id] = null;
      return root.update(up);
    },

    // ── 회람
    addCircular: function (title, body, due, by) {
      var id = 'ci' + Date.now().toString(36);
      return root.child('circulars').child(id).set({ title: title, body: body || '', due: due || '', by: by || '', ts: Date.now() }).then(function () { return id; });
    },
    updateCircular: function (id, patch) {
      patch.ts = patch.ts || Date.now();
      return root.child('circulars').child(id).update(patch);
    },
    removeCircular: function (id) {
      var up = {};
      up['circulars/' + id] = null;
      up['signs/' + id] = null;
      return root.update(up);
    },
    setSign: function (cid, sid, name, sig) {
      var payload = { name: name || '', ts: Date.now() };
      if (sig) payload.sig = sig;
      return root.child('signs').child(cid).child(sid).set(payload);
    },
    clearSign: function (cid, sid) {
      return root.child('signs').child(cid).child(sid).remove();
    },
    clearSigns: function (cid) {
      return root.child('signs').child(cid).remove();
    },

    // ── 안전점검
    checkSafety: function (date, item, by, memo) {
      var payload = { ts: Date.now(), by: by || '' };
      if (memo) payload.memo = memo;
      return root.child('safety').child(date).child(item).set(payload);
    },
    uncheckSafety: function (date, item) {
      return root.child('safety').child(date).child(item).remove();
    },

    // ── 연차·당직
    setDuty: function (date, sid, state) {
      if (!state || state === '출근') {
        return root.child('duty').child(date).child(sid).remove();
      }
      return root.child('duty').child(date).child(sid).set({ s: state, ts: Date.now() });
    },

    // ── 연락망
    addContact: function (name, tel, note, group) {
      var id = 'ct' + Date.now().toString(36);
      var order = (Date.now() % 100000) / 1000;
      return root.child('contacts').child(id).set({ name: name, tel: tel || '', note: note || '', group: group || '원내', order: order }).then(function () { return id; });
    },
    updateContact: function (id, patch) {
      return root.child('contacts').child(id).update(patch);
    },
    removeContact: function (id) {
      return root.child('contacts').child(id).remove();
    },

    // ── 전달사항
    setNotice: function (text) {
      return root.child('meta').update({ notice: text || '', ts: Date.now() });
    },

    onChangeLocal: function (cb) { listeners.push(cb); }
  };

  global.OAStore = Store;
})(window);
