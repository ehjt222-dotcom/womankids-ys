/* 여광 교실 방명록 — 데이터(실시간 공유) */
(function (global) {
  'use strict';
  var cfg = global.GB;
  var base = cfg.dbURL + '/guestbook_rooms/' + cfg.room;

  var app = firebase.initializeApp({ databaseURL: cfg.dbURL, projectId: 'pickle-office-qkzo87' }, 'gb');
  var db = app.database();
  var root = db.ref('guestbook_rooms/' + cfg.room);

  var Store = {
    base: base,
    connected: false,
    onConnection: function (cb) {
      var c = db.ref('.info/connected');
      c.on('value', function (s) { cb(!!s.val()); });
    },
    watchConfig: function (cb) {
      root.child('config').on('value', function (s) {
        var v = s.val() || {};
        cb({
          title: v.title || cfg.defaultTitle,
          sub: v.subtitle || cfg.defaultSub
        });
      });
    },
    setConfig: function (title, sub) {
      return root.child('config').set({ title: title, subtitle: sub, ts: Date.now() });
    },
    watchGuests: function (cb, onError) {
      root.child('guests').on('value', function (s) {
        var val = s.val() || {};
        var list = Object.keys(val).map(function (k) {
          var g = val[k] || {};
          return {
            id: k,
            name: g.name || '친구',
            msg: g.msg || '',
            outfit: g.outfit || 'wonseb',
            head: g.head || '',
            av: g.av || '',
            ts: g.ts || 0
          };
        }).sort(function (a, b) { return a.ts - b.ts; });
        cb(list);
      }, function (err) {
        if (onError) onError(err);
      });
    },
    join: function (guest) {
      var payload = {
        name: guest.name,
        msg: guest.msg || '',
        outfit: guest.outfit,
        ts: firebase.database.ServerValue.TIMESTAMP
      };
      if (guest.head) payload.head = guest.head;
      if (guest.av) payload.av = guest.av;
      return root.child('guests').push(payload);
    },
    removeGuest: function (id) {
      return root.child('guests').child(id).remove();
    },
    clearGuests: function () {
      return root.child('guests').remove();
    }
  };

  Store.onConnection(function (ok) { Store.connected = ok; });
  global.Store = Store;
})(window);
