/* ────────────────────────────────────────────────────────────────
   「20년 후, 꿈을 이룬 우리」 포스터 렌더러
   국공립 여성의광장어린이집 · dream/poster.js
   카드(A4 세로)와 상영 화면(16:9)을 같은 재료로 그립니다.
   ──────────────────────────────────────────────────────────────── */
const Poster = (() => {
  'use strict';

  const C = {
    cream:   '#FBF4E6',
    paper:   '#FFFCF5',
    navy:    '#1E2E4A',
    navy2:   '#33455F',
    gold:    '#B78A4A',
    goldLt:  '#E2C89C',
    goldDk:  '#9A7538',
    terra:   '#BE6246',
    brown:   '#5B4A3A',
    muted:   '#8C7962'
  };
  const SERIF = '"Gowun Batang", serif';
  const SANS  = '"Gowun Dodum", serif';

  const CARD = { w: 1000, h: 1414 };
  const SLIDE = { w: 1000, h: 562.5 };

  /* ── 작은 도구들 ─────────────────────────────────────────── */
  let grainPat = null;
  function grain(ctx) {
    if (!grainPat) {
      const n = 200;
      const c = document.createElement('canvas');
      c.width = c.height = n;
      const g = c.getContext('2d');
      for (let i = 0; i < 1600; i++) {
        const a = 0.02 + Math.random() * 0.05;
        g.fillStyle = `rgba(126,96,58,${a})`;
        g.fillRect(Math.random() * n, Math.random() * n, 1, 1);
      }
      grainPat = ctx.createPattern(c, 'repeat');
    }
    return grainPat;
  }

  function setFont(ctx, size, weight, family) {
    ctx.font = `${weight} ${size}px ${family}`;
  }

  function trackWidth(ctx, text, tracking) {
    let w = 0;
    for (const ch of text) w += ctx.measureText(ch).width + tracking;
    return w - (text.length ? tracking : 0);
  }

  /* 가운데/왼쪽/오른쪽 정렬 + 자간 */
  function tracked(ctx, text, x, y, tracking, align = 'center') {
    const w = trackWidth(ctx, text, tracking);
    let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    const prev = ctx.textAlign;
    ctx.textAlign = 'left';
    for (const ch of text) {
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + tracking;
    }
    ctx.textAlign = prev;
  }

  function fitSize(ctx, text, maxWidth, family, weight, start, min) {
    let s = start;
    while (s > min) {
      setFont(ctx, s, weight, family);
      if (ctx.measureText(text).width <= maxWidth) break;
      s -= 2;
    }
    setFont(ctx, s, weight, family);
    return s;
  }

  function rect(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }

  /* 아치(윗면 둥근 창) */
  function arch(ctx, x, y, w, h) {
    const r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 2, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function drawCover(ctx, img, x, y, w, h, focusY = 0.42) {
    const s = Math.max(w / img.width, h / img.height);
    const dw = img.width * s;
    const dh = img.height * s;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) * focusY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /* 어린 새싹 표식 */
  function sprout(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.quadraticCurveTo(.6, 2, 0, -7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(-8, -3, -11.5, -12, -3.5, -10.5);
    ctx.bezierCurveTo(-.5, -9.8, .2, -4, 0, -1);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.bezierCurveTo(7.5, -8, 11, -17, 3.2, -15.2);
    ctx.bezierCurveTo(.2, -14.5, 0, -9, 0, -6);
    ctx.fill();
    ctx.restore();
  }

  function diamond(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.fill();
  }

  /* ── 바탕 ─────────────────────────────────────────────────── */
  function background(ctx, W, H) {
    const g = ctx.createLinearGradient(0, 0, W * .3, H);
    g.addColorStop(0, '#FDF8EE');
    g.addColorStop(.55, '#FAF2E2');
    g.addColorStop(1, '#F4E8D3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const r = ctx.createRadialGradient(W * .5, H * .04, 0, W * .5, H * .04, W * .8);
    r.addColorStop(0, 'rgba(236,203,146,.40)');
    r.addColorStop(1, 'rgba(236,203,146,0)');
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = .5;
    ctx.fillStyle = grain(ctx);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    const v = ctx.createRadialGradient(W * .5, H * .45, Math.min(W, H) * .22, W * .5, H * .5, Math.max(W, H) * .8);
    v.addColorStop(0, 'rgba(120,90,50,0)');
    v.addColorStop(1, 'rgba(120,90,50,.10)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function frame(ctx, W, H, u) {
    ctx.save();
    ctx.strokeStyle = 'rgba(183,138,74,.55)';
    ctx.lineWidth = 1.1 * u;
    rect(ctx, 40 * u, 40 * u, W - 80 * u, H - 80 * u);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(183,138,74,.26)';
    ctx.lineWidth = .7 * u;
    rect(ctx, 46 * u, 46 * u, W - 92 * u, H - 92 * u);
    ctx.stroke();

    const o = 40 * u, len = 24 * u, d = 5 * u;
    ctx.strokeStyle = 'rgba(183,138,74,.85)';
    ctx.lineWidth = 1.5 * u;
    ctx.lineCap = 'round';
    for (const [x, y, sx, sy] of [[o, o, 1, 1], [W - o, o, -1, 1], [o, H - o, 1, -1], [W - o, H - o, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x + sx * d, y + sy * len);
      ctx.lineTo(x + sx * d, y + sy * d);
      ctx.lineTo(x + sx * len, y + sy * d);
      ctx.stroke();
    }
    ctx.restore();
  }

  function photoFrame(ctx, img, x, y, w, h, u) {
    const m = 14 * u;
    ctx.save();
    ctx.shadowColor = 'rgba(74,52,28,.20)';
    ctx.shadowBlur = 26 * u;
    ctx.shadowOffsetY = 11 * u;
    ctx.fillStyle = C.paper;
    arch(ctx, x - m, y - m, w + m * 2, h + m * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    arch(ctx, x - m, y - m, w + m * 2, h + m * 2);
    ctx.strokeStyle = 'rgba(183,138,74,.32)';
    ctx.lineWidth = .9 * u;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    arch(ctx, x, y, w, h);
    ctx.clip();
    if (img) {
      drawCover(ctx, img, x, y, w, h);
    } else {
      ctx.fillStyle = '#F7EEDD';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(183,138,74,.55)';
      sprout(ctx, x + w / 2, y + h / 2 - 10 * u, 2.6 * u, 'rgba(183,138,74,.55)');
      setFont(ctx, 21 * u, 400, SANS);
      ctx.fillStyle = 'rgba(140,121,98,.9)';
      ctx.textAlign = 'center';
      ctx.fillText('사진을 넣어 주세요', x + w / 2, y + h / 2 + 70 * u);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    ctx.save();
    arch(ctx, x, y, w, h);
    ctx.strokeStyle = 'rgba(183,138,74,.55)';
    ctx.lineWidth = 1.1 * u;
    ctx.stroke();
    ctx.restore();
  }

  function paragraph(ctx, text, x, y, maxW, size, lh, maxLines, color, family, weight, align = 'center') {
    if (!text) return 0;
    setFont(ctx, size, weight, family);
    ctx.fillStyle = color;
    const words = String(text).replace(/\s+/g, ' ').trim().split(' ');
    const lines = [];
    let cur = '';
    for (const word of words) {
      const next = cur ? cur + ' ' + word : word;
      if (ctx.measureText(next).width <= maxW || !cur) cur = next;
      else { lines.push(cur); cur = word; }
    }
    if (cur) lines.push(cur);
    const shown = lines.slice(0, maxLines);
    if (lines.length > maxLines) {
      let last = shown[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      shown[maxLines - 1] = last + '…';
    }
    const prev = ctx.textAlign;
    ctx.textAlign = align;
    shown.forEach((line, i) => ctx.fillText(line, x, y + i * lh));
    ctx.textAlign = prev;
    return shown.length;
  }

  /* ── 카드(A4 세로) ───────────────────────────────────────── */
  async function renderCard(canvas, kid, opts = {}) {
    const W = canvas.width;
    const u = W / CARD.w;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    background(ctx, W, H);
    frame(ctx, W, H, u);

    const st = Object.assign({
      daycare: '국공립 여성의광장어린이집',
      yearLabel: '2027 수료 · 졸업',
      footer: '원장 배희정',
      date: '2027. 2.'
    }, opts.settings || {});

    /* 머리글 */
    setFont(ctx, 20 * u, 400, SANS);
    ctx.fillStyle = C.muted;
    tracked(ctx, st.daycare, 96 * u, 110 * u, 2.2 * u, 'left');
    tracked(ctx, st.yearLabel, 904 * u, 110 * u, 2.2 * u, 'right');

    /* 제목 */
    setFont(ctx, 42 * u, 400, SERIF);
    ctx.fillStyle = C.goldDk;
    tracked(ctx, '20년 후,', W / 2, 202 * u, 9 * u, 'center');

    const title = '꿈을 이룬 우리';
    setFont(ctx, 82 * u, 700, SERIF);
    ctx.fillStyle = C.navy;
    tracked(ctx, title, W / 2, 300 * u, 2 * u, 'center');

    /* 제목 아래 장식 */
    ctx.strokeStyle = 'rgba(183,138,74,.6)';
    ctx.lineWidth = .9 * u;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 74 * u, 338 * u);
    ctx.lineTo(W / 2 - 14 * u, 338 * u);
    ctx.moveTo(W / 2 + 14 * u, 338 * u);
    ctx.lineTo(W / 2 + 74 * u, 338 * u);
    ctx.stroke();
    ctx.fillStyle = 'rgba(183,138,74,.75)';
    diamond(ctx, W / 2, 338 * u, 4.2 * u);

    /* 사진 */
    const pw = 432 * u, ph = 516 * u;
    const px = (W - pw) / 2, py = 374 * u;
    const img = kid.photo ? await loadImage(kid.photo) : null;
    photoFrame(ctx, img, px, py, pw, ph, u);

    /* 이름 */
    const name = (kid.name || '아이 이름').trim();
    const ns = fitSize(ctx, name, 700 * u, SERIF, 700, 74 * u, 40 * u);
    ctx.fillStyle = C.navy;
    ctx.textAlign = 'center';
    ctx.fillText(name, W / 2, 988 * u);
    ctx.textAlign = 'left';

    /* 반 */
    if (kid.cls) {
      setFont(ctx, 25 * u, 400, SANS);
      ctx.fillStyle = C.terra;
      tracked(ctx, kid.cls, W / 2, 1026 * u, 4 * u, 'center');
    }

    /* 구분선 */
    ctx.strokeStyle = 'rgba(183,138,74,.45)';
    ctx.lineWidth = .8 * u;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 86 * u, 1064 * u);
    ctx.lineTo(W / 2 + 86 * u, 1064 * u);
    ctx.stroke();

    /* 20년 후의 꿈 */
    setFont(ctx, 25 * u, 400, SANS);
    ctx.fillStyle = C.goldDk;
    tracked(ctx, '20년 후, 나는', W / 2, 1120 * u, 3.4 * u, 'center');

    const dream = (kid.dream || '나의 꿈').trim();
    fitSize(ctx, dream, 760 * u, SERIF, 700, 68 * u, 34 * u);
    ctx.fillStyle = C.navy;
    ctx.textAlign = 'center';
    ctx.fillText(dream, W / 2, 1200 * u);
    ctx.textAlign = 'left';

    /* 한마디 */
    if (kid.message) {
      paragraph(ctx, '“' + kid.message + '”', W / 2, 1254 * u, 660 * u, 26 * u, 39 * u, 2, C.brown, SANS, 400);
    }

    /* 발자국 */
    setFont(ctx, 18 * u, 400, SANS);
    const foot = `${st.date}   ·   ${st.footer}`;
    const fw = trackWidth(ctx, foot, 1.6 * u);
    sprout(ctx, W / 2 - fw / 2 - 16 * u, 1318 * u, 1.4 * u, 'rgba(183,138,74,.6)');
    ctx.fillStyle = C.muted;
    tracked(ctx, foot, W / 2 + 4 * u, 1324 * u, 1.6 * u, 'center');

    return canvas;
  }

  /* ── 상영 화면(16:9) ─────────────────────────────────────── */
  async function renderSlide(canvas, kid, opts = {}) {
    const W = canvas.width;
    const u = W / SLIDE.w;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    background(ctx, W, H);
    frame(ctx, W, H, u);

    const st = Object.assign({
      daycare: '국공립 여성의광장어린이집',
      yearLabel: '2027 수료 · 졸업',
      date: '2027. 2.'
    }, opts.settings || {});
    const future = opts.stage !== 'now';

    setFont(ctx, 17 * u, 400, SANS);
    ctx.fillStyle = C.muted;
    tracked(ctx, st.daycare, 78 * u, 74 * u, 2 * u, 'left');
    tracked(ctx, st.yearLabel, 922 * u, 74 * u, 2 * u, 'right');

    /* 사진 */
    const pw = 300 * u, ph = 358 * u;
    const px = 88 * u, py = 98 * u;
    const img = kid.photo ? await loadImage(kid.photo) : null;
    photoFrame(ctx, img, px, py, pw, ph, u);

    /* 오른쪽 글 */
    const cx = 456 * u;
    const colW = 912 * u - cx;

    setFont(ctx, 23 * u, 400, SANS);
    ctx.fillStyle = C.goldDk;
    tracked(ctx, future ? '20년 후, 나는' : '지금, 우리 곁에 있는', cx, 190 * u, 3.2 * u, 'left');

    const big = future ? (kid.dream || '나의 꿈') : (kid.name || '아이 이름');
    fitSize(ctx, big, colW, SERIF, 700, 76 * u, 32 * u);
    ctx.fillStyle = C.navy;
    ctx.textAlign = 'left';
    ctx.fillText(big, cx, 286 * u);

    const sub = future
      ? [kid.cls, kid.name].filter(Boolean).join(' · ')
      : (kid.cls || '');
    if (sub) {
      setFont(ctx, 30 * u, 400, SERIF);
      ctx.fillStyle = C.navy2;
      ctx.fillText(sub, cx, 336 * u);
    }

    ctx.strokeStyle = 'rgba(183,138,74,.45)';
    ctx.lineWidth = .8 * u;
    ctx.beginPath();
    ctx.moveTo(cx, 366 * u);
    ctx.lineTo(cx + colW * .72, 366 * u);
    ctx.stroke();

    if (kid.message) {
      paragraph(ctx, '“' + kid.message + '”', cx, 406 * u, colW, 21 * u, 31 * u, 2, C.brown, SANS, 400, 'left');
    }

    /* 아래 */
    setFont(ctx, 14 * u, 400, SANS);
    ctx.fillStyle = C.muted;
    tracked(ctx, st.date + ' 수료·졸업 발표회', 88 * u, 500 * u, 1.4 * u, 'left');
    tracked(ctx, '20년 후, 꿈을 이룬 우리', 912 * u, 500 * u, 1.4 * u, 'right');

    return canvas;
  }

  /* ── 마지막 장: 우리 모두 ────────────────────────────────── */
  async function renderFinale(canvas, kids, opts = {}) {
    const W = canvas.width;
    const u = W / SLIDE.w;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    background(ctx, W, H);
    frame(ctx, W, H, u);

    const st = Object.assign({
      daycare: '국공립 여성의광장어린이집',
      yearLabel: '2027 수료 · 졸업',
      date: '2027. 2.'
    }, opts.settings || {});

    setFont(ctx, 17 * u, 400, SANS);
    ctx.fillStyle = C.muted;
    tracked(ctx, st.daycare, 78 * u, 74 * u, 2 * u, 'left');
    tracked(ctx, st.yearLabel, 922 * u, 74 * u, 2 * u, 'right');

    setFont(ctx, 40 * u, 400, SERIF);
    ctx.fillStyle = C.goldDk;
    tracked(ctx, '20년 후,', W / 2, 128 * u, 7 * u, 'center');
    setFont(ctx, 68 * u, 700, SERIF);
    ctx.fillStyle = C.navy;
    tracked(ctx, '꿈을 이룬 우리', W / 2, 196 * u, 1.2 * u, 'center');

    const list = kids.slice(0, 12);
    const cols = list.length <= 5 ? Math.max(1, list.length) : list.length <= 8 ? 4 : 6;
    const rows = Math.max(1, Math.ceil(list.length / cols));
    const gridTop = 228 * u, gridBottom = 468 * u;
    const gapX = 16 * u, gapY = 14 * u, nameH = 18 * u;
    const availW = (1000 - 2 * 110) * u;
    const availH = gridBottom - gridTop;
    let cellW = (availW - gapX * (cols - 1)) / cols;
    let cellH = (availH - gapY * (rows - 1) - nameH * rows) / rows;
    cellW = Math.min(cellW, cellH * 0.78, 132 * u);
    cellH = cellW / 0.78;
    const gridW = cols * cellW + (cols - 1) * gapX;
    const gridH = rows * (cellH + nameH) + (rows - 1) * gapY;
    const gx = (W - gridW) / 2;
    const gy = gridTop + Math.max(0, (availH - gridH) / 2);

    for (let i = 0; i < list.length; i++) {
      const kid = list[i];
      const col = i % cols, row = Math.floor(i / cols);
      const x = gx + col * (cellW + gapX);
      const y = gy + row * (cellH + nameH + gapY);
      const img = kid.photo ? await loadImage(kid.photo) : null;
      ctx.save();
      arch(ctx, x, y, cellW, cellH);
      ctx.clip();
      if (img) drawCover(ctx, img, x, y, cellW, cellH);
      else { ctx.fillStyle = '#F7EEDD'; ctx.fillRect(x, y, cellW, cellH); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(183,138,74,.45)';
      ctx.lineWidth = .9 * u;
      arch(ctx, x, y, cellW, cellH);
      ctx.stroke();
      setFont(ctx, 16 * u, 400, SANS);
      ctx.fillStyle = C.navy2;
      ctx.textAlign = 'center';
      ctx.fillText(kid.name || '', x + cellW / 2, y + cellH + 15 * u);
      ctx.textAlign = 'left';
    }

    if (kids.length > list.length) {
      setFont(ctx, 15 * u, 400, SANS);
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'right';
      ctx.fillText(`외 ${kids.length - list.length}명`, W - 100 * u, 520 * u);
      ctx.textAlign = 'left';
    }

    setFont(ctx, 14 * u, 400, SANS);
    ctx.fillStyle = C.muted;
    tracked(ctx, st.date + ' 수료·졸업 발표회', 88 * u, 500 * u, 1.4 * u, 'left');
    tracked(ctx, '우리의 20년 후를 응원합니다', 912 * u, 500 * u, 1.4 * u, 'right');
    return canvas;
  }

  /* ── 이미지 로딩 ─────────────────────────────────────────── */
  const imgCache = new Map();
  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
    imgCache.set(src, p);
    return p;
  }

  async function fontsReady() {
    const list = [
      '400 40px "Gowun Batang"',
      '700 40px "Gowun Batang"',
      '400 40px "Gowun Dodum"'
    ];
    try {
      await Promise.all(list.map(f => document.fonts.load(f, '꿈을 이룬 우리 20년 후')));
      await document.fonts.ready;
    } catch (e) { /* 폰트를 못 받아도 기본 글꼴로 그립니다 */ }
  }

  return { CARD, SLIDE, C, renderCard, renderSlide, renderFinale, loadImage, fontsReady };
})();
