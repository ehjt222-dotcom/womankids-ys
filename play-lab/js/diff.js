/* 여광 교실 놀이판 · 틀린그림찾기 */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var stages = window.YGScenes.stages;

  var si = 0;
  var found = {};          // diff.id → true
  var els = {};
  var cur = stages[0];
  var busyUntil = 0;
  var lastMiss = 0;
  var winShown = false;

  function $(id) { return document.getElementById(id); }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function applyRight(svg, stage) {
    stage.diffs.forEach(function (d) {
      var node = svg.querySelector('#' + d.id);
      if (!node) return;
      var props = d.right || {};
      Object.keys(props).forEach(function (k) {
        if (k === 'opacity') node.style.opacity = props[k];
        else if (k === '_fillAll') {
          Array.prototype.forEach.call(node.querySelectorAll('path,ellipse,circle,polygon,rect'), function (s) {
            s.setAttribute('fill', props[k]);
          });
        } else node.setAttribute(k, props[k]);
      });
    });
  }

  function build() {
    cur = stages[si];
    found = {};
    winShown = false;
    clear(els.artA); clear(els.artB);
    els.artA.innerHTML = cur.svg();
    els.artB.innerHTML = cur.svg();

    var svgA = els.artA.querySelector('svg');
    var svgB = els.artB.querySelector('svg');
    applyRight(svgB, cur);

    [svgA, svgB].forEach(function (s) {
      s.addEventListener('pointerdown', onTap);
    });

    Array.prototype.forEach.call(els.stageBtns, function (b, i) {
      b.classList.toggle('is-active', i === si);
      b.setAttribute('aria-selected', i === si ? 'true' : 'false');
    });

    els.win.hidden = true;
    render();
  }

  function render() {
    var n = Object.keys(found).length;
    els.found.textContent = n;
    Array.prototype.forEach.call(els.pips.children, function (p, i) {
      p.classList.toggle('on', i < n);
    });
    els.tip.innerHTML = n === 0
      ? '두 그림을 보며 <b>다른 곳 5군데</b>를 손가락으로 콕 찍어 보세요!'
      : (n < 5
        ? '<b>' + n + '곳</b>을 찾았어요. 남은 곳은 <b>' + (5 - n) + '곳</b>!'
        : '다 찾았어요! 🎉');
  }

  function toSvg(svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    var m = svg.getScreenCTM();
    if (!m) return null;
    return pt.matrixTransform(m.inverse());
  }

  function onTap(evt) {
    evt.preventDefault();
    var now = performance.now();
    if (now < busyUntil) return;
    var svg = evt.currentTarget;
    var p = toSvg(svg, evt);
    if (!p) return;

    var best = null, bestD = 1e9, bestHit = false;
    cur.diffs.forEach(function (d) {
      if (found[d.id]) return;
      var dx = p.x - d.cx, dy = p.y - d.cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bestD) { bestD = dist; best = d; }
    });
    if (best && bestD <= best.r) bestHit = true;

    if (bestHit) {
      hit(best);
    } else if (best && bestD <= best.r * 2.1) {
      if (now - lastMiss > 700) {
        lastMiss = now;
        window.YGSound.play('miss');
        if (window.YGToast) window.YGToast('가까워요! 조금만 옆으로 가 볼까요? 🔍');
        ripple(svg, p.x, p.y, '#F3B27A');
      }
    } else {
      if (now - lastMiss > 500) {
        lastMiss = now;
        window.YGSound.play('miss');
      }
      ripple(svg, p.x, p.y, '#C9D7DE');
    }
  }

  function ripple(svg, x, y, color) {
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 6);
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', color);
    c.setAttribute('stroke-width', 4);
    c.setAttribute('class', 'ripple');
    svg.appendChild(c);
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 600);
  }

  function hit(d) {
    if (found[d.id]) return;
    found[d.id] = true;
    busyUntil = performance.now() + 260;

    window.YGSound.play('chime');
    mark(els.artA.querySelector('svg'), d);
    mark(els.artB.querySelector('svg'), d);
    render();

    if (window.YGToast) window.YGToast('찾았어요! ' + d.name + ' ✨');

    var n = Object.keys(found).length;
    if (n === cur.diffs.length) {
      setTimeout(win, 520);
    }
  }

  function mark(svg, d) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'mark-ring');
    g.setAttribute('pointer-events', 'none');
    g.innerHTML =
      '<circle class="pulse" cx="' + d.cx + '" cy="' + d.cy + '" r="26" fill="none" ' +
        'stroke="#FFD07A" stroke-width="5"/>' +
      '<circle cx="' + d.cx + '" cy="' + d.cy + '" r="30" fill="none" ' +
        'stroke="#F0932E" stroke-width="6" stroke-dasharray="9 7" stroke-linecap="round"/>' +
      '<g transform="translate(' + (d.cx + 26) + ',' + (d.cy - 26) + ')">' +
        '<circle r="14" fill="#F0932E"/>' +
        '<path d="M0 -7 L2.1 -2.2 L7 -1.8 L3.3 1.6 L4.3 6.5 L0 3.8 L-4.3 6.5 L-3.3 1.6 L-7 -1.8 L-2.1 -2.2 Z" fill="#FFF6DE"/>' +
      '</g>';
    svg.appendChild(g);
  }

  function hint() {
    var rest = cur.diffs.filter(function (d) { return !found[d.id]; });
    if (!rest.length) return;
    var d = rest[Math.floor(Math.random() * rest.length)];
    window.YGSound.play('pop');
    [els.artA, els.artB].forEach(function (art) {
      var svg = art.querySelector('svg');
      if (!svg) return;
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('pointer-events', 'none');
      g.innerHTML = '<circle cx="' + d.cx + '" cy="' + d.cy + '" r="38" fill="#FFD98E" ' +
        'stroke="#EFA24A" stroke-width="4" stroke-dasharray="6 8" class="hint-pulse"/>';
      svg.appendChild(g);
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 4900);
    });
  }

  function win() {
    if (winShown) return;
    winShown = true;
    window.YGSound.play('fanfare');
    els.win.hidden = false;
    els.winMsg.textContent = '「' + cur.title + '」의 다른 곳 5군데를 모두 찾았어요.';
    els.winNext.textContent = si === 0 ? '다음 그림 · 숲속 소풍 →' : '1단계 · 까치와 호랑이 →';
    confetti();
  }

  /* ───── 축하 꽃가루 ───── */
  var confettiRAF = null;
  function confetti() {
    var cv = els.confetti;
    var c = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    var COLORS = ['#F5B833', '#EE8F72', '#8FC9A8', '#8EC9DE', '#F3BFC8', '#FFFFFF'];
    var bits = [];
    for (var i = 0; i < 150; i++) {
      bits.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.5,
        y: h * 0.32 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 9,
        vy: -6 - Math.random() * 9,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.3,
        c: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
    var t0 = performance.now();
    if (confettiRAF) cancelAnimationFrame(confettiRAF);

    function loop(t) {
      var dt = Math.min(32, t - t0);
      t0 = t;
      c.clearRect(0, 0, w, h);
      var alive = 0;
      for (var i = 0; i < bits.length; i++) {
        var b = bits[i];
        b.vy += 0.016 * dt * 0.9;
        b.vx *= 0.995;
        b.x += b.vx * dt * 0.06;
        b.y += b.vy * dt * 0.06;
        b.rot += b.vr * dt * 0.06;
        if (b.y < h + 40) alive++;
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.rot);
        c.fillStyle = b.c;
        c.globalAlpha = b.y > h - 60 ? Math.max(0, (h + 40 - b.y) / 100) : 1;
        c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.rot)));
        c.restore();
      }
      if (alive > 0) confettiRAF = requestAnimationFrame(loop);
    }
    confettiRAF = requestAnimationFrame(loop);
  }

  window.YGDiff = {
    init: function () {
      els.artA = $('artA');
      els.artB = $('artB');
      els.found = $('diffFound');
      els.pips = $('diffPips');
      els.tip = $('diffTip');
      els.win = $('winLayer');
      els.winMsg = $('winMsg');
      els.winNext = $('winNext');
      els.confetti = $('confetti');
      els.stageBtns = document.querySelectorAll('.stage-btn');

      els.pips.innerHTML = '';
      for (var i = 0; i < 5; i++) {
        var p = document.createElement('span');
        p.className = 'pip';
        els.pips.appendChild(p);
      }

      els.stageBtns.forEach(function (b, i) {
        b.addEventListener('click', function () { si = i; build(); });
      });
      $('hintBtn').addEventListener('click', hint);
      $('diffReset').addEventListener('click', build);
      $('winAgain').addEventListener('click', build);
      els.winNext.addEventListener('click', function () {
        si = si === 0 ? 1 : 0;
        build();
      });

      build();
    },
    rebuild: build
  };
})();
