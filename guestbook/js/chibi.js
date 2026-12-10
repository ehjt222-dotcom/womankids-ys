/* 여광 교실 방명록 — 2등신 캐릭터 엔진
   SVG(화면)와 Canvas(폴라로이드)가 같은 도형 데이터를 함께 씁니다. */
(function (global) {
  'use strict';

  var SKIN = '#F7DAC6';

  /* ── 공통 부품 ───────────────────────────── */
  function shadow() {
    return { t: 'ellipse', cx: 50, cy: 115.5, rx: 21, ry: 3.6, fill: 'rgba(78,52,30,.17)' };
  }
  function legs(c) {
    return [
      { t: 'rect', x: 38, y: 82, w: 10, h: 28, r: 5, fill: c },
      { t: 'rect', x: 52, y: 82, w: 10, h: 28, r: 5, fill: c }
    ];
  }
  function shoes(c) {
    return [
      { t: 'rect', x: 35.2, y: 102.5, w: 14.6, h: 12.5, r: 5.8, fill: c },
      { t: 'rect', x: 50.2, y: 102.5, w: 14.6, h: 12.5, r: 5.8, fill: c }
    ];
  }
  function arms(c) {
    return [
      { t: 'line', x1: 35, y1: 62, x2: 26.4, y2: 87.5, color: c, w: 10.5 },
      { t: 'line', x1: 65, y1: 62, x2: 73.6, y2: 87.5, color: c, w: 10.5 }
    ];
  }
  function hands() {
    return [
      { t: 'circle', cx: 25.4, cy: 90.2, r: 5.3, fill: SKIN },
      { t: 'circle', cx: 74.6, cy: 90.2, r: 5.3, fill: SKIN }
    ];
  }
  function torso(c, opt) {
    opt = opt || {};
    return {
      t: 'rect', x: opt.x || 31, y: opt.y || 53.5, w: opt.w || 38, h: opt.h || 38.5,
      r: opt.r == null ? 13 : opt.r, fill: c, stroke: opt.stroke, sw: opt.sw
    };
  }
  function dot(x, y, r, fill) { return { t: 'circle', cx: x, cy: y, r: r, fill: fill }; }
  function box(x, y, w, h, r, fill, extra) {
    var o = { t: 'rect', x: x, y: y, w: w, h: h, r: r, fill: fill };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }
  function line(x1, y1, x2, y2, color, w) {
    return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, color: color, w: w };
  }

  /* ── 옷 6종 ─────────────────────────────── */
  var OUTFITS = [
    {
      id: 'wonseb', name: '원복', emoji: '🌱',
      ops: function () {
        return [shadow()]
          .concat(legs('#F4EFE4'), shoes('#8A6A52'), arms('#B7D6C4'))
          .concat([torso('#B7D6C4')], [
            box(31, 85.5, 38, 7.5, 3.6, '#FBF8F1'),            // 밑단
            box(40.5, 70.5, 19, 12, 3.2, 'rgba(255,255,255,.30)'), // 주머니
            dot(50, 64.5, 3.1, '#F2C14E'),                      // 원 마크
            dot(42.6, 56.4, 6.2, '#FBF8F1'),                    // 깃
            dot(57.4, 56.4, 6.2, '#FBF8F1'),
            box(49.1, 62, 1.8, 24, 0.9, 'rgba(251,248,241,.85)'),
            dot(50, 69.5, 1.7, '#7FA892'),
            dot(50, 77.5, 1.7, '#7FA892'),
            dot(50, 85, 1.7, '#7FA892')
          ]).concat(hands());
      }
    },
    {
      id: 'santa', name: '산타복', emoji: '🎅',
      hat: true,
      ops: function () {
        return [shadow()]
          .concat(legs('#C0483F'), shoes('#3A3230'), arms('#D2574C'))
          .concat([torso('#D2574C')], [
            box(29.6, 83.5, 40.8, 9, 4.2, '#FBF7F2'),   // 털 밑단
            box(31, 72.5, 38, 7.4, 3.2, '#3C3330'),      // 벨트
            box(46.4, 71.4, 7.2, 9.4, 1.6, '#F0C05A'),   // 버클
            box(48.3, 73.3, 3.4, 5.6, 0.8, '#3C3330'),
            dot(42, 57, 6.2, '#FBF7F2'),
            dot(58, 57, 6.2, '#FBF7F2'),
            dot(26.4, 86.5, 5.6, '#FBF7F2'),             // 소매 털
            dot(73.6, 86.5, 5.6, '#FBF7F2'),
            dot(41, 66, 1.5, '#FBF7F2'),
            dot(59, 69, 1.5, '#FBF7F2')
          ]).concat(hands());
      }
    },
    {
      id: 'knit', name: '따뜻한 니트', emoji: '🧣',
      ops: function () {
        return [shadow()]
          .concat(legs('#7A8CA6'), shoes('#7A5B49'), arms('#F0E1C8'))
          .concat([torso('#F0E1C8')], [
            box(32, 70, 36, 1.3, 0, 'rgba(198,172,136,.55)'),
            box(32, 77, 36, 1.3, 0, 'rgba(198,172,136,.55)'),
            box(32, 84, 36, 1.3, 0, 'rgba(198,172,136,.55)'),
            box(29, 51.5, 42, 8.6, 4.2, '#9CBBA6'),      // 목도리
            box(58.5, 58, 5.4, 10, 2.6, '#8FAE99'),
            dot(42, 56, 6.4, '#8FAE99'),
            dot(58, 56, 6.4, '#8FAE99'),
            dot(26.6, 86, 5.4, '#F7EFDF'),
            dot(73.4, 86, 5.4, '#F7EFDF')
          ]).concat(hands());
      }
    },
    {
      id: 'suit', name: '정장', emoji: '👔',
      ops: function () {
        return [shadow()]
          .concat(legs('#333F58'), shoes('#2C2F36'), arms('#3E4C6B'))
          .concat([torso('#3E4C6B')], [
            { t: 'path', d: 'M45 53.5 L50 63 L55 53.5 Z', fill: '#FBF8F2' },
            { t: 'path', d: 'M50 60 l3.7 4.6 -3.7 11.2 -3.7 -11.2 z', fill: '#C4575E' },
            { t: 'path', d: 'M45 53.5 L50 63 L44 79 L40.5 60 Z', fill: '#35425F' },
            { t: 'path', d: 'M55 53.5 L50 63 L56 79 L59.5 60 Z', fill: '#35425F' },
            dot(50, 80.5, 1.6, '#F0E4C8')
          ]).concat(hands());
      }
    },
    {
      id: 'hanbok', name: '한복', emoji: '🌸',
      ops: function () {
        return [shadow()]
          .concat(legs(SKIN), shoes('#C9A6A0'), [
            { t: 'path', d: 'M34 63 L66 63 L78.5 105 Q50 116 21.5 105 Z', fill: '#9FB4D4' },
            { t: 'path', d: 'M36 54 L25 72 L33 77 L38.5 64 Z', fill: '#F3C6D2' },
            { t: 'path', d: 'M64 54 L75 72 L67 77 L61.5 64 Z', fill: '#F3C6D2' },
            box(31, 51.5, 38, 16.5, 7, '#F3C6D2'),
            { t: 'path', d: 'M42 52 L50 61 L58 52', stroke: '#FBF8F1', sw: 2.6, fill: 'none' },
            box(44.6, 60, 2.6, 12.5, 1.2, '#C86B7E'),
            dot(45.9, 60.6, 2.8, '#C86B7E'),
            dot(24.6, 74, 4.6, SKIN),
            dot(75.4, 74, 4.6, SKIN)
          ]);
      }
    },
    {
      id: 'basic', name: '기본 티', emoji: '🤍',
      ops: function () {
        return [shadow()]
          .concat(legs('#BCD4E2'), shoes('#8A6A52'), arms('#FCFBF6'))
          .concat([torso('#FCFBF6', { stroke: '#E9E1D2', sw: 0.9 })], [
            box(40, 70, 20, 13, 3, 'rgba(214,226,232,.45)'),
            { t: 'path', d: 'M43 54 L50 61 L57 54', stroke: '#E4DAC8', sw: 2.2, fill: 'none' },
            box(31, 88, 38, 4.2, 2, 'rgba(214,226,232,.55)')
          ]).concat(hands());
      }
    }
  ];

  var OUTFIT_MAP = {};
  OUTFITS.forEach(function (o) { OUTFIT_MAP[o.id] = o; });

  /* 산타 모자 (머리 위에 겹쳐 그림) */
  var SANTA_HAT = [
    { t: 'path', d: 'M31 13 C33 -12 54 -21 66 -3 L70 13 Z', fill: '#D2574C' },
    { t: 'ellipse', cx: 50, cy: 12, rx: 26, ry: 7.2, fill: '#FBF7F2' },
    { t: 'circle', cx: 68, cy: 4, r: 6.6, fill: '#FBF7F2' }
  ];

  function outfitOps(id) {
    var o = OUTFIT_MAP[id] || OUTFIT_MAP.wonseb;
    return o.ops();
  }

  /* ── SVG 출력 ───────────────────────────── */
  function esc(v) { return String(v); }
  function opToSvg(o) {
    var s = '';
    if (o.t === 'rect') {
      s = '<rect x="' + o.x + '" y="' + o.y + '" width="' + o.w + '" height="' + o.h + '" rx="' + (o.r || 0) + '" fill="' + o.fill + '"';
    } else if (o.t === 'circle') {
      s = '<circle cx="' + o.cx + '" cy="' + o.cy + '" r="' + o.r + '" fill="' + o.fill + '"';
    } else if (o.t === 'ellipse') {
      s = '<ellipse cx="' + o.cx + '" cy="' + o.cy + '" rx="' + o.rx + '" ry="' + o.ry + '" fill="' + o.fill + '"';
    } else if (o.t === 'line') {
      return '<line x1="' + o.x1 + '" y1="' + o.y1 + '" x2="' + o.x2 + '" y2="' + o.y2 +
        '" stroke="' + o.color + '" stroke-width="' + o.w + '" stroke-linecap="round"/>';
    } else if (o.t === 'path') {
      s = '<path d="' + o.d + '" fill="' + (o.fill || 'none') + '"';
      if (o.stroke) s += ' stroke="' + o.stroke + '" stroke-width="' + o.sw + '" stroke-linecap="round" stroke-linejoin="round"';
      return s + '/>';
    }
    if (o.stroke) s += ' stroke="' + o.stroke + '" stroke-width="' + o.sw + '"';
    return s + '/>';
  }

  function svgBody(outfitId) {
    return '<svg class="ch-body" viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      outfitOps(outfitId).map(opToSvg).join('') +
      '</svg>';
  }
  function svgHat() {
    return '<svg class="ch-hat" viewBox="0 0 100 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      SANTA_HAT.map(opToSvg).join('') + '</svg>';
  }

  /* ── Canvas 출력 ────────────────────────── */
  function roundPath(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, Math.min(w, h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawOps(ctx, ops) {
    ops.forEach(function (o) {
      if (o.t === 'rect') {
        roundPath(ctx, o.x, o.y, o.w, o.h, o.r || 0);
        ctx.fillStyle = o.fill; ctx.fill();
        if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.sw || 1; ctx.stroke(); }
      } else if (o.t === 'circle') {
        ctx.beginPath(); ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2);
        ctx.fillStyle = o.fill; ctx.fill();
      } else if (o.t === 'ellipse') {
        ctx.beginPath(); ctx.ellipse(o.cx, o.cy, o.rx, o.ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = o.fill; ctx.fill();
      } else if (o.t === 'line') {
        ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x2, o.y2);
        ctx.strokeStyle = o.color; ctx.lineWidth = o.w; ctx.lineCap = 'round'; ctx.stroke();
      } else if (o.t === 'path') {
        var p = new Path2D(o.d);
        if (o.fill && o.fill !== 'none') { ctx.fillStyle = o.fill; ctx.fill(p); }
        if (o.stroke) {
          ctx.strokeStyle = o.stroke; ctx.lineWidth = o.sw || 1;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(p);
        }
      }
    });
  }

  /* 머리(사진/아바타)를 원 안에 꽉 채워 그리기 */
  function drawHead(ctx, img, clip) {
    if (!img || !img.width) return;
    ctx.save();
    if (clip === 'circle') {
      ctx.beginPath();
      ctx.arc(50, 33, 31.5, 0, Math.PI * 2);
      ctx.clip();
    }
    var bw = clip === 'circle' ? 63 : 68;
    var bh = clip === 'circle' ? 63 : 70;
    var bx = 50 - bw / 2, by = clip === 'circle' ? 1.5 : -2;
    var r = Math.max(bw / img.width, bh / img.height);
    var dw = img.width * r, dh = img.height * r;
    ctx.drawImage(img, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh);
    ctx.restore();
    if (clip === 'circle') {
      ctx.beginPath();
      ctx.arc(50, 33, 32, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.96)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }

  /* 캐릭터 한 명을 캔버스에 그리기 (단위 좌표 100x120 기준으로 확대) */
  function drawCharacter(ctx, opt) {
    var h = opt.h;
    var s = h / 120;
    ctx.save();
    ctx.translate(opt.x - 50 * s, opt.footY - 120 * s);
    ctx.scale(s, s);
    drawOps(ctx, outfitOps(opt.outfit));
    drawHead(ctx, opt.headImg, opt.headClip || 'circle');
    var of = OUTFIT_MAP[opt.outfit];
    if (of && of.hat) drawOps(ctx, SANTA_HAT);
    ctx.restore();
    if (opt.name) drawTag(ctx, opt.x, opt.footY, h, opt.name);
  }

  function drawTag(ctx, cx, footY, h, name) {
    var fs = Math.max(11, h * 0.088);
    ctx.save();
    ctx.font = '700 ' + fs + 'px "NanumGothic","Noto Sans KR",system-ui,sans-serif';
    var tw = ctx.measureText(name).width;
    var padX = fs * 0.62, padY = fs * 0.34;
    var w = tw + padX * 2, hh = fs + padY * 2;
    var x = cx - w / 2, y = footY + h * 0.012;
    ctx.shadowColor = 'rgba(60,40,20,.22)';
    ctx.shadowBlur = fs * 0.5;
    ctx.shadowOffsetY = fs * 0.16;
    roundPath(ctx, x, y, w, hh, hh / 2);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#4A3A2A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, cx, y + hh / 2 + fs * 0.04);
    ctx.restore();
  }

  /* ── 교실 배치 계산 (화면 % 좌표) ─────────── */
  function layout(n) {
    if (n < 1) return [];
    var rows, heights, feet;
    if (n <= 4) { rows = 1; heights = [23]; feet = [92]; }
    else if (n <= 8) { rows = 1; heights = [21.5]; feet = [92]; }
    else if (n <= 16) { rows = 2; heights = [16.5, 20]; feet = [76, 91]; }
    else if (n <= 24) { rows = 3; heights = [13, 16, 19]; feet = [69, 79, 89]; }
    else { rows = 4; heights = [11, 13.5, 16, 18.5]; feet = [66, 74, 81, 88.5]; }

    var per = Math.ceil(n / rows);
    var spacing = per <= 3 ? 20 : (per <= 6 ? 13.6 : 88 / per);
    var out = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / per);
      if (r > rows - 1) r = rows - 1;
      var idx = i - r * per;
      var count = Math.min(per, n - r * per);
      if (count < 1) count = 1;
      out.push({
        x: 50 + (idx - (count - 1) / 2) * spacing,
        y: feet[r],
        h: heights[r]
      });
    }
    return out;
  }

  function hash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0x7fffffff;
    return h;
  }

  global.Chibi = {
    OUTFITS: OUTFITS,
    getOutfit: function (id) { return OUTFIT_MAP[id] || OUTFIT_MAP.wonseb; },
    svgBody: svgBody,
    svgHat: svgHat,
    drawCharacter: drawCharacter,
    drawOps: drawOps,
    drawTag: drawTag,
    layout: layout,
    hash: hash
  };
})(window);
