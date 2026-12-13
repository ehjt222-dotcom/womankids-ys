/* 여광 교실 놀이판 · 소리 (Web Audio API, 외부 파일 없음) */
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var muted = false;

  try { muted = localStorage.getItem('yg-playlab-mute') === '1'; } catch (e) {}

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    return ctx;
  }

  function env(node, t0, attack, hold, release, peak) {
    var g = node.gain;
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(peak, t0 + attack);
    g.setValueAtTime(peak, t0 + attack + hold);
    g.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
  }

  function tone(opts) {
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + (opts.delay || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.to), t0 + (opts.slide || opts.dur || 0.2));
    }
    env(g, t0, opts.attack || 0.012, opts.hold == null ? 0.02 : opts.hold, opts.release || 0.18,
        (opts.gain == null ? 0.22 : opts.gain));
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + (opts.dur || 0.3) + 0.05);
  }

  function noise(opts) {
    var c = ensure();
    if (!c) return;
    var dur = opts.dur || 0.5;
    var len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    }
    var src = c.createBufferSource();
    src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = opts.freq || 1200;
    f.Q.value = opts.q || 0.9;
    var g = c.createGain();
    g.gain.value = opts.gain == null ? 0.3 : opts.gain;
    src.connect(f).connect(g).connect(master);
    src.start(c.currentTime + (opts.delay || 0));
  }

  var S = {
    /* 그림에서 다른 곳을 찾았을 때 — 맑은 종소리 */
    chime: function () {
      var n = [1046.5, 1318.5, 1568.0, 2093.0];
      for (var i = 0; i < n.length; i++) {
        tone({ freq: n[i], type: 'sine', delay: i * 0.062, dur: 0.55, hold: 0.05, release: 0.5, gain: 0.16 });
      }
      noise({ freq: 3200, q: 1.4, dur: 0.22, gain: 0.05 });
    },
    /* 빗나갔을 때 — 부드러운 낮은 소리 */
    miss: function () {
      tone({ freq: 300, to: 190, type: 'sine', dur: 0.24, slide: 0.2, hold: 0, release: 0.2, gain: 0.13 });
    },
    /* 다 찾았을 때 — 축하 팡파르 */
    fanfare: function () {
      var seq = [
        [523.25, 0], [659.25, 0.11], [783.99, 0.22], [1046.5, 0.33]
      ];
      seq.forEach(function (p, i) {
        tone({ freq: p[0], type: 'triangle', delay: p[1], dur: 0.5, hold: 0.1, release: 0.45, gain: 0.18 });
        tone({ freq: p[0] * 2, type: 'sine', delay: p[1], dur: 0.4, hold: 0.05, release: 0.35, gain: 0.07 });
      });
      tone({ freq: 1568, type: 'sine', delay: 0.5, dur: 0.9, hold: 0.1, release: 0.8, gain: 0.11 });
      noise({ freq: 4200, q: 0.7, dur: 0.9, gain: 0.05, delay: 0.35 });
    },
    /* 물건이 물에 들어갈 때 */
    splash: function () {
      noise({ freq: 900, q: 0.7, dur: 0.45, gain: 0.26 });
      tone({ freq: 520, to: 240, type: 'sine', dur: 0.3, slide: 0.22, hold: 0, release: 0.22, gain: 0.1 });
    },
    /* 둥둥 떠오를 때 */
    float: function () {
      tone({ freq: 660, to: 990, type: 'sine', dur: 0.42, slide: 0.3, hold: 0.04, release: 0.3, gain: 0.13 });
    },
    /* 가라앉을 때 */
    sink: function () {
      tone({ freq: 420, to: 170, type: 'triangle', dur: 0.6, slide: 0.55, hold: 0.05, release: 0.35, gain: 0.15 });
      noise({ freq: 500, q: 0.8, dur: 0.4, gain: 0.1 });
    },
    /* 맞혔을 때 */
    correct: function () {
      [784, 988, 1319].forEach(function (f, i) {
        tone({ freq: f, type: 'sine', delay: i * 0.07, dur: 0.4, hold: 0.04, release: 0.36, gain: 0.15 });
      });
    },
    /* 아쉬울 때 */
    wrong: function () {
      tone({ freq: 392, type: 'triangle', dur: 0.2, hold: 0.02, release: 0.16, gain: 0.13 });
      tone({ freq: 311, type: 'triangle', delay: 0.14, dur: 0.3, hold: 0.02, release: 0.24, gain: 0.12 });
    },
    /* 온도 바뀔 때 */
    temp: function (up) {
      tone({ freq: up ? 520 : 640, to: up ? 900 : 380, type: 'sine', dur: 0.3, slide: 0.26, hold: 0.02, release: 0.24, gain: 0.1 });
    },
    /* 물방울 톡 */
    pop: function () {
      tone({ freq: 880, type: 'sine', dur: 0.12, hold: 0.01, release: 0.1, gain: 0.12 });
    }
  };

  window.YGSound = {
    play: function (name) {
      if (muted) return;
      var fn = S[name];
      if (fn) {
        try { fn(); } catch (e) {}
      }
    },
    unlock: function () { ensure(); },
    isMuted: function () { return muted; },
    setMuted: function (m) {
      muted = !!m;
      try { localStorage.setItem('yg-playlab-mute', muted ? '1' : '0'); } catch (e) {}
      if (master) master.gain.value = muted ? 0 : 0.7;
      if (!muted) ensure();
      return muted;
    }
  };
})();
