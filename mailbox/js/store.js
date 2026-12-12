/* 여광 감사 우체통 — 데이터 (실시간 공유) */
(function (global) {
  'use strict';
  var cfg = global.MB;

  var app = firebase.initializeApp({ databaseURL: cfg.dbURL, projectId: 'pickle-office-qkzo87' }, 'mb');
  var db = app.database();
  var room = db.ref(cfg.root + '/' + cfg.room);

  function mapCard(id, v) {
    v = v || {};
    return {
      id: id,
      to: v.to || 'director',
      from: v.from || '익명의 학부모',
      msg: v.msg || '',
      paper: v.paper || 'yellow',
      stamp: v.stamp || 'heart',
      ts: v.ts || 0,
      hearts: typeof v.hearts === 'number' ? v.hearts : 0,
      hidden: v.hidden === true,
      seed: v.seed === true
    };
  }

  var Store = {
    connected: false,
    onConnection: function (cb) {
      db.ref('.info/connected').on('value', function (s) { cb(!!s.val()); });
    },
    watch: function (cb, onError) {
      room.child('cards').on('value', function (s) {
        var val = s.val() || {};
        var list = Object.keys(val).map(function (k) { return mapCard(k, val[k]); });
        list.sort(function (a, b) { return b.ts - a.ts; });
        Store.connected = true;
        cb(list);
      }, function (err) {
        if (onError) onError(err);
      });
    },
    seedIfEmpty: function (cards) {
      if (cards.length) return Promise.resolve(false);
      return room.child('seeded').transaction(function (v) {
        return v ? undefined : true;   // 이미 누가 넣었으면 그만
      }).then(function (res) {
        if (!res.committed) return false;
        var up = {};
        cfg.seeds.forEach(function (c) {
          var key = room.child('cards').push().key;
          up['cards/' + key] = {
            to: c.to, from: c.from, msg: c.msg, paper: c.paper, stamp: c.stamp,
            seed: true, hearts: 0, ts: firebase.database.ServerValue.TIMESTAMP
          };
        });
        return room.update(up).then(function () { return true; });
      });
    },
    send: function (card) {
      var payload = {
        to: card.to,
        from: card.from,
        msg: card.msg,
        paper: card.paper,
        stamp: card.stamp,
        hearts: 0,
        ts: firebase.database.ServerValue.TIMESTAMP
      };
      return room.child('cards').push(payload);
    },
    like: function (id) {
      return room.child('cards').child(id).child('hearts').transaction(function (n) {
        return (typeof n === 'number' ? n : 0) + 1;
      });
    },
    hide: function (id, hidden) {
      return room.child('cards').child(id).child('hidden').set(hidden === false ? null : true);
    },
    remove: function (id) {
      return room.child('cards').child(id).remove();
    },
    removeSeeds: function (ids) {
      var up = {};
      ids.forEach(function (id) { up['cards/' + id] = null; });
      return room.update(up);
    }
  };

  Store.onConnection(function (ok) { Store.connected = ok; });
  global.Store = Store;
})(window);
