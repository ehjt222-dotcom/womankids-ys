/* 여광 교실 놀이판 · 물의 온도 실험 (canvas) */
(function () {
  'use strict';

  var W = 1000, H = 600;
  var canvas, ctx, dpr = 1, view = { s: 1, ox: 0, oy: 0 };
  var running = false;

  var part = [];
  var bubbles = [];
  var sparkles = [];

  var curT = 20;           // 화면에 보이는 온도
  var targetT = 20;
  var mode = 'water';      // ice | water | steam
  var bgNow = { a: hex2rgb('#EAF8FC'), b: hex2rgb('#DAEEF8') };

  var BEAKER = { x: 322, y: 150, w: 356, h: 368 };
  var IN = { l: 344, r: 656, top: 168, bot: 502 };

  function stateFor(t) {
    if (t <= 4) return 'ice';
    if (t >= 97) return 'steam';
    return 'water';
  }

  function liqTop(m) {
    if (m === 'ice') return 336;
    if (m === 'steam') return 424;
    return 306;
  }

  function resetParticles() {
    part = [];
    for (var i = 0; i < 78; i++) {
      part.push({
        x: IN.l + Math.random() * (IN.r - IN.l),
        y: IN.top + 60 + Math.random() * (IN.bot - IN.top - 80),
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        ph: Math.random() * Math.PI * 2,
        r: 5.5 + Math.random() * 2.5
      });
    }
    layoutIce();
  }

  /* 얼음 결정 격자 */
  var lattice = [];
  function layoutIce() {
    var cols = 7, rows = 5;
    var x0 = 372, y0 = 352, dx = 42, dy = 34;
    lattice = [];
    var k = 0;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (k < part.length) {
          var jitterX = (r % 2) * 14;
          part[k].lx = x0 + c * dx + jitterX;
          part[k].ly = y0 + r * dy;
          k++;
        }
      }
    }
    for (; k < part.length; k++) {
      part[k].lx = null;
    }
  }

  function resetBubbles() {
    bubbles = [];
    for (var i = 0; i < 16; i++) {
      bubbles.push({
        x: IN.l + Math.random() * (IN.r - IN.l),
        y: IN.bot - Math.random() * 80,
        r: 3 + Math.random() * 5,
        sp: 0.4 + Math.random() * 0.9,
        ph: Math.random() * 6
      });
    }
  }

  function fit() {
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(1, rect.width), h = Math.max(1, rect.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var s = Math.min(w / W, h / H);
    view.s = s;
    view.ox = (w - W * s) / 2;
    view.oy = (h - H * s) / 2;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function hex2rgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function mixHex(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' +
      Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')';
  }

  function bgTarget(m) {
    if (m === 'ice') return { a: hex2rgb('#E4F5FC'), b: hex2rgb('#CDE9F6') };
    if (m === 'steam') return { a: hex2rgb('#FFF4E8'), b: hex2rgb('#FBE0CC') };
    return { a: hex2rgb('#EAF8FC'), b: hex2rgb('#DAEEF8') };
  }

  function rgbStr(c) {
    return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawBackdrop(c, m, time) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgbStr(bgNow.a));
    g.addColorStop(1, rgbStr(bgNow.b));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    /* 바닥 */
    c.fillStyle = m === 'steam' ? '#F6DCC4' : '#CFE4EE';
    c.beginPath();
    c.moveTo(0, 528);
    c.quadraticCurveTo(W * 0.5, 512, W, 528);
    c.lineTo(W, H); c.lineTo(0, H);
    c.closePath();
    c.fill();

    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath();
    c.ellipse(500, 546, 250, 18, 0, 0, Math.PI * 2);
    c.fill();

    /* 눈송이 or 열기 */
    if (m === 'ice') {
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = 3;
      for (var i = 0; i < 7; i++) {
        var sx = 70 + i * 132, sy = 80 + (i % 3) * 46 + Math.sin(time / 900 + i) * 6;
        var s2 = 9 + (i % 3) * 3;
        c.beginPath();
        for (var k = 0; k < 3; k++) {
          var a = (Math.PI / 3) * k;
          c.moveTo(sx - Math.cos(a) * s2, sy - Math.sin(a) * s2);
          c.lineTo(sx + Math.cos(a) * s2, sy + Math.sin(a) * s2);
        }
        c.stroke();
      }
    } else if (m === 'steam') {
      c.strokeStyle = 'rgba(255,255,255,0.6)';
      c.lineWidth = 4;
      for (var j = 0; j < 5; j++) {
        c.beginPath();
        var yy = 200 + j * 40;
        c.moveTo(40, yy);
        c.bezierCurveTo(90, yy - 18, 140, yy + 18, 190, yy);
        c.stroke();
      }
    }
  }

  function tempColor(t) {
    if (t <= 20) return mixHex('#5BB6DE', '#4595BF', t / 20);
    if (t <= 55) return mixHex('#4595BF', '#F0B45B', (t - 20) / 35);
    return mixHex('#F0B45B', '#E05B3C', (t - 55) / 45);
  }

  function drawThermometer(c, t) {
    var x = 148, top = 176, bot = 470, w = 30;
    /* 관 */
    c.fillStyle = 'rgba(255,255,255,0.92)';
    roundRect(c, x - w / 2, top, w, bot - top, 15);
    c.fill();
    c.strokeStyle = 'rgba(130,170,190,0.55)';
    c.lineWidth = 3;
    c.stroke();

    var frac = Math.max(0.04, Math.min(1, t / 100));
    var fh = (bot - top - 14) * frac;
    var col = tempColor(t);
    c.fillStyle = col;
    roundRect(c, x - w / 2 + 8, bot - 8 - fh, w - 16, fh + 8, 8);
    c.fill();

    /* 둥근 구슬 */
    c.beginPath();
    c.arc(x, bot + 14, 26, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 4;
    c.stroke();

    /* 눈금 */
    c.strokeStyle = 'rgba(120,160,180,0.45)';
    c.lineWidth = 2.5;
    for (var i = 0; i <= 10; i++) {
      var y = bot - (bot - top - 14) * (i / 10);
      c.beginPath();
      c.moveTo(x + w / 2 - 2, y);
      c.lineTo(x + w / 2 + (i % 5 === 0 ? 16 : 9), y);
      c.stroke();
    }
    c.fillStyle = 'rgba(70,110,130,0.8)';
    c.font = '600 13px "Noto Sans KR", sans-serif';
    c.textAlign = 'left';
    c.fillText('0℃', x + w / 2 + 20, bot - 2);
    c.fillText('100℃', x + w / 2 + 20, top + 12);
  }

  function drawBeaker(c, m, time) {
    /* 받침 */
    c.fillStyle = '#D8BE95';
    roundRect(c, BEAKER.x + 34, 512, BEAKER.w - 68, 22, 10);
    c.fill();
    c.fillStyle = '#C6A87F';
    roundRect(c, BEAKER.x + 60, 532, BEAKER.w - 120, 12, 6);
    c.fill();

    /* 유리 안쪽 */
    c.save();
    roundRect(c, BEAKER.x, BEAKER.y, BEAKER.w, BEAKER.h, 30);
    c.clip();

    if (m === 'ice') {
      /* 얼음 덩어리 */
      c.fillStyle = 'rgba(222,243,252,0.95)';
      roundRect(c, 358, 334, 284, 172, 22);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.55)';
      roundRect(c, 372, 346, 90, 40, 14);
      c.fill();
      c.strokeStyle = 'rgba(160,205,225,0.55)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(420, 340); c.lineTo(400, 500);
      c.moveTo(560, 340); c.lineTo(580, 500);
      c.stroke();
    } else {
      var top = liqTop(m);
      var lg = c.createLinearGradient(0, top, 0, BEAKER.y + BEAKER.h);
      if (m === 'steam') {
        lg.addColorStop(0, 'rgba(178,224,240,0.85)');
        lg.addColorStop(1, 'rgba(90,172,205,0.9)');
      } else {
        lg.addColorStop(0, 'rgba(186,230,246,0.9)');
        lg.addColorStop(1, 'rgba(96,176,210,0.92)');
      }
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(BEAKER.x, top);
      c.lineTo(BEAKER.x + BEAKER.w, top);
      c.lineTo(BEAKER.x + BEAKER.w, BEAKER.y + BEAKER.h);
      c.lineTo(BEAKER.x, BEAKER.y + BEAKER.h);
      c.closePath();
      c.fill();

      /* 물결 */
      c.strokeStyle = 'rgba(255,255,255,0.8)';
      c.lineWidth = 5;
      c.beginPath();
      for (var x = BEAKER.x; x <= BEAKER.x + BEAKER.w; x += 10) {
        var y = top + Math.sin((x + time / 260) / 34) * 5;
        if (x === BEAKER.x) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();

    /* 분자 */
    var pcol = m === 'steam' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.85)';
    c.fillStyle = m === 'ice' ? 'rgba(148,199,222,0.95)' : pcol;
    for (var i = 0; i < part.length; i++) {
      var p = part[i];
      if (p.x == null) continue;
      if (m === 'steam') {
        c.globalAlpha = Math.max(0.08, Math.min(0.95, (p.y - 46) / 130));
      }
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    /* 결정 연결선 */
    if (m === 'ice') {
      c.strokeStyle = 'rgba(150,205,228,0.5)';
      c.lineWidth = 2;
      for (var q = 0; q < part.length; q++) {
        var a = part[q];
        if (a.lx == null) continue;
        for (var z = q + 1; z < part.length; z++) {
          var b = part[z];
          if (b.lx == null) continue;
          var dx = Math.abs(a.lx - b.lx), dy = Math.abs(a.ly - b.ly);
          if ((dx < 20 && dy < 40) || (dy < 20 && dx < 50)) {
            c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
          }
        }
      }
    }

    /* 기포는 끓는 수증기 상태에서만 */
    if (m === 'steam') {
      for (var bi = 0; bi < bubbles.length; bi++) {
        var bb = bubbles[bi];
        c.beginPath();
        c.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
        c.strokeStyle = 'rgba(255,255,255,0.75)';
        c.lineWidth = 2; c.stroke();
      }
    }

    /* 유리 테두리 */
    c.strokeStyle = 'rgba(130,180,205,0.7)';
    c.lineWidth = 7;
    roundRect(c, BEAKER.x, BEAKER.y, BEAKER.w, BEAKER.h, 30);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.95)';
    c.lineWidth = 3;
    roundRect(c, BEAKER.x + 7, BEAKER.y + 7, BEAKER.w - 14, BEAKER.h - 14, 24);
    c.stroke();

    /* 눈금 */
    c.strokeStyle = 'rgba(120,170,195,0.55)';
    c.lineWidth = 3;
    for (var s = 0; s < 5; s++) {
      var ly = 240 + s * 54;
      c.beginPath(); c.moveTo(BEAKER.x + BEAKER.w - 44, ly); c.lineTo(BEAKER.x + BEAKER.w - 10, ly); c.stroke();
    }

    /* 입구 */
    c.strokeStyle = 'rgba(130,180,205,0.8)';
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(BEAKER.x + BEAKER.w / 2, BEAKER.y, BEAKER.w / 2, 16, 0, 0, Math.PI * 2);
    c.stroke();

    /* 수증기 */
    if (m === 'steam') {
      for (var v = 0; v < 5; v++) {
        var ph = time / 900 + v * 1.3;
        var vx = 380 + v * 60 + Math.sin(ph) * 22;
        var vy = 300 - ((time / 22 + v * 90) % 240);
        var al = Math.max(0, Math.min(0.5, (vy - 40) / 260));
        c.fillStyle = 'rgba(255,255,255,' + (al * 0.8).toFixed(3) + ')';
        c.beginPath();
        c.ellipse(vx, vy, 34, 24, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  function stepParticles(m, dt) {
    var top = liqTop(m);
    for (var i = 0; i < part.length; i++) {
      var p = part[i];
      if (m === 'ice') {
        if (p.lx == null) { p.x = null; continue; }
        p.x = p.lx + Math.sin(performance.now() / 700 + p.ph) * 2.2;
        p.y = p.ly + Math.cos(performance.now() / 620 + p.ph) * 2.2;
      } else if (m === 'water') {
        if (p.x == null) {
          p.x = IN.l + Math.random() * (IN.r - IN.l);
          p.y = top + Math.random() * (IN.bot - top);
        }
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        if (p.x < IN.l + 12) { p.x = IN.l + 12; p.vx *= -1; }
        if (p.x > IN.r - 12) { p.x = IN.r - 12; p.vx *= -1; }
        if (p.y < top + 10) { p.y = top + 10; p.vy *= -1; }
        if (p.y > IN.bot - 8) { p.y = IN.bot - 8; p.vy *= -1; }
      } else {
        if (p.x == null) {
          p.x = IN.l + Math.random() * (IN.r - IN.l);
          p.y = IN.bot - Math.random() * 60;
        }
        p.y -= (1.15 + (i % 5) * 0.16) * dt * 0.06;
        p.x += Math.sin(performance.now() / 420 + p.ph) * 1.15 * dt * 0.06;
        if (p.y < 60) {
          p.y = IN.bot - 10 - Math.random() * 30;
          p.x = IN.l + Math.random() * (IN.r - IN.l);
        }
      }
    }

    if (m === 'steam') {
      for (var b = 0; b < bubbles.length; b++) {
        var bb = bubbles[b];
        bb.y -= bb.sp * dt * 0.05;
        bb.x += Math.sin(performance.now() / 500 + bb.ph) * 0.4;
        if (bb.y < top + 16) {
          bb.y = IN.bot - 12;
          bb.x = IN.l + Math.random() * (IN.r - IN.l);
        } else if (bb.y < top) {
          bb.y = top + 16;
        }
      }
    }

    for (var s = sparkles.length - 1; s >= 0; s--) {
      var sp = sparkles[s];
      sp.x += sp.vx * dt * 0.05;
      sp.y += sp.vy * dt * 0.05;
      sp.life -= dt;
      if (sp.life <= 0) sparkles.splice(s, 1);
    }
  }

  var lastTime = 0;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(48, now - lastTime || 16);
    lastTime = now;

    /* 온도 부드럽게 따라가기 */
    curT += (targetT - curT) * Math.min(1, dt / 160);
    if (Math.abs(targetT - curT) < 0.05) curT = targetT;
    var m = stateFor(Math.round(targetT));
    if (m !== mode) { mode = m; }

    var tgt = bgTarget(mode);
    for (var ci = 0; ci < 3; ci++) {
      bgNow.a[ci] = lerp(bgNow.a[ci], tgt.a[ci], 0.07);
      bgNow.b[ci] = lerp(bgNow.b[ci], tgt.b[ci], 0.07);
    }

    stepParticles(mode, dt);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    /* 여백은 옅은 하늘색으로 */
    ctx.fillStyle = rgbStr(bgNow.a);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.ox, dpr * view.oy);
    drawBackdrop(ctx, mode, now);
    drawThermometer(ctx, curT);
    drawBeaker(ctx, mode, now);

    /* 반짝이 */
    for (var i = 0; i < sparkles.length; i++) {
      var p = sparkles[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 420));
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }

  function burst() {
    var colors = ['#FFD98E', '#FFFFFF', '#9FD8EC', '#F7B7A3'];
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 1.2 + Math.random() * 2.4;
      sparkles.push({
        x: 500 + (Math.random() - 0.5) * 120,
        y: 300 + (Math.random() - 0.5) * 90,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.6,
        r: 2 + Math.random() * 4,
        c: colors[i % colors.length],
        life: 380 + Math.random() * 320
      });
    }
  }

  window.YGWater = {
    init: function (el) {
      canvas = el;
      ctx = canvas.getContext('2d');
      resetParticles();
      resetBubbles();
      fit();
      window.addEventListener('resize', fit);
      running = true;
      requestAnimationFrame(function (t) { lastTime = t; frame(t); });
    },
    setTemp: function (t, silent) {
      var prev = stateFor(Math.round(targetT));
      targetT = Math.max(0, Math.min(100, t));
      var next = stateFor(Math.round(targetT));
      if (prev !== next) {
        mode = next;
        burst();
        if (!silent && window.YGSound) window.YGSound.play('temp');
      }
      return next;
    },
    state: function () { return stateFor(Math.round(targetT)); },
    refit: fit
  };
})();
