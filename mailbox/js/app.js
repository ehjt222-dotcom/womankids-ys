/* 여광 감사 우체통 — 화면 */
(function () {
  'use strict';

  var cfg = window.MB;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var RECV = {};
  cfg.receivers.forEach(function (r) { RECV[r.id] = r; });
  var PAPER = {};
  cfg.papers.forEach(function (p) { PAPER[p.id] = p; });

  var state = {
    cards: [],
    filter: 'all',
    to: 'director',
    paper: 'yellow',
    stamp: 'heart',
    admin: false,
    showHidden: true,
    liked: {},
    newId: null,
    sending: false,
    seeded: false,
    loaded: false
  };
  try { state.liked = JSON.parse(localStorage.getItem('ygb_mail_liked') || '{}') || {}; } catch (e) { state.liked = {}; }

  function ico(id, cls) { return '<svg viewBox="0 0 24 24"' + (cls ? ' class="' + cls + '"' : '') + '><use href="#i-' + id + '"/></svg>'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function toName(id) { return (RECV[id] || RECV.director).to; }
  function paperBg(id) {
    return {
      yellow: 'linear-gradient(150deg,#FFF0BE,#FFE79B)',
      pink: 'linear-gradient(150deg,#FFE1E6,#FFD1DA)',
      mint: 'linear-gradient(150deg,#DDF1E2,#C8E9D2)',
      sky: 'linear-gradient(150deg,#DEEBF9,#CBE1F6)'
    }[id] || 'linear-gradient(150deg,#FFF0BE,#FFE79B)';
  }
  function paperHex(id) {
    return { yellow: '#FFF0BE', pink: '#FFE1E6', mint: '#DDF1E2', sky: '#DEEBF9' }[id] || '#FFF0BE';
  }
  function paperHex2(id) {
    return { yellow: '#FFE79B', pink: '#FFD1DA', mint: '#C8E9D2', sky: '#CBE1F6' }[id] || '#FFE79B';
  }
  function fmtDot(ts) {
    var d = new Date(ts || Date.now());
    return (d.getMonth() + 1) + '.' + String(d.getDate()).padStart(2, '0');
  }
  function fmtFull(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  /* ───────── 알림 ───────── */
  var toastTimer = null;
  function toast(msg, icon) {
    var t = $('#toast');
    t.innerHTML = ico(icon || 'check') + '<span>' + esc(msg) + '</span>';
    t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.hidden = true; }, 260);
    }, 2600);
  }

  /* ───────── 받는 분 · 엽서지 · 스티커 ───────── */
  function renderReceivers() {
    $('#recvRow').innerHTML = cfg.receivers.map(function (r) {
      return '<button type="button" class="chip' + (state.to === r.id ? ' on' : '') + '" data-to="' + r.id + '" title="' + esc(r.note) + '">' +
        ico(r.icon) + '<span>' + esc(r.name) + '</span></button>';
    }).join('');
  }
  function renderPapers() {
    $('#paperRow').innerHTML = cfg.papers.map(function (p) {
      return '<button type="button" class="swatch' + (state.paper === p.id ? ' on' : '') + '" data-paper="' + p.id + '" aria-label="' + esc(p.name) + ' 엽서지">' +
        '<span class="tick">' + ico('check') + '</span></button>';
    }).join('');
  }
  function renderStamps() {
    $('#stampRow').innerHTML = cfg.stamps.map(function (s) {
      return '<button type="button" class="stamp-pick' + (state.stamp === s.id ? ' on' : '') + '" data-stamp="' + s.id + '" aria-label="' + esc(s.name) + ' 스티커">' +
        ico(s.id) + '</button>';
    }).join('');
  }
  function renderQuick() {
    $('#quickRow').innerHTML = cfg.quick.map(function (q, i) {
      return '<button type="button" data-quick="' + i + '">' + esc(q) + '</button>';
    }).join('');
  }

  function updatePreview() {
    var r = RECV[state.to] || RECV.director;
    var card = $('#previewCard');
    card.className = 'postcard preview paper-' + state.paper;
    $('#pvTo').textContent = 'To. ' + r.to;
    $('#pvStamp').innerHTML = ico(state.stamp);
    var msg = $('#msgInput').value.trim();
    var pv = $('#pvMsg');
    pv.textContent = msg || '받는 분과 엽서지를 고르면 여기에 미리 보여요.';
    pv.classList.toggle('placeholder', !msg);
    var anon = $('#anonCheck').checked;
    var from = anon ? '익명의 학부모' : ($('#fromInput').value.trim() || '보내는 분');
    $('#pvFrom').textContent = 'From. ' + from;
    $('#pvDate').textContent = fmtDot();
    $('#msgCount').textContent = $('#msgInput').value.length + ' / ' + cfg.maxMsg;
    $('#fromInput').disabled = anon;
    $('#fromInput').style.opacity = anon ? .5 : 1;
  }

  /* ───────── 우체통에 넣는 애니메이션 ───────── */
  function dropAnimation(card) {
    return new Promise(function (resolve) {
      var layer = $('#dropLayer');
      if (!layer || !$('#postbox') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTimeout(resolve, 220);
        return;
      }
      var el = document.createElement('div');
      el.className = 'drop-card';
      el.style.background = paperBg(card.paper);
      el.innerHTML = '<b>To. ' + esc(toName(card.to)) + '</b><span>' + esc(card.msg) + '</span>';
      layer.hidden = false;
      layer.appendChild(el);

      var pb = $('#postbox').getBoundingClientRect();
      var startX = window.innerWidth / 2 - 100;
      var startY = window.innerHeight * 0.42 - 60;
      el.style.left = startX + 'px';
      el.style.top = startY + 'px';

      var dx = (pb.left + pb.width / 2) - (startX + 100);
      var dy = (pb.top + pb.height * 0.4) - (startY + 60);

      var anim = el.animate([
        { transform: 'translate(0,0) scale(1) rotate(-3deg)', opacity: 1 },
        { transform: 'translate(' + (dx * 0.18) + 'px,' + (dy * 0.15 - 30) + 'px) scale(1.02) rotate(3deg)', opacity: 1, offset: .4 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.14) rotate(-16deg)', opacity: .1 }
      ], { duration: 1000, easing: 'cubic-bezier(.45,0,.55,1)' });

      anim.onfinish = function () {
        el.remove();
        layer.hidden = true;
        var box = $('#postbox');
        box.animate([
          { transform: 'scale(1)' }, { transform: 'scale(1.06,.94)' }, { transform: 'scale(.97,1.04)' }, { transform: 'scale(1)' }
        ], { duration: 460, easing: 'ease-out' });
        resolve();
      };
    });
  }

  /* ───────── 보내기 ───────── */
  function send() {
    if (state.sending) return;
    var msg = $('#msgInput').value.trim();
    var anon = $('#anonCheck').checked;
    var from = anon ? '익명의 학부모' : $('#fromInput').value.trim();

    if (!msg) {
      toast('마음을 한 줄 적어 주세요', 'pencil');
      $('#msgInput').focus();
      return;
    }
    if (!from) {
      toast('보내는 분 이름을 적거나 익명을 골라 주세요', 'pencil');
      $('#fromInput').focus();
      return;
    }

    state.sending = true;
    $('#btnSend').disabled = true;
    var card = { to: state.to, from: from.slice(0, cfg.maxFrom), msg: msg.slice(0, cfg.maxMsg), paper: state.paper, stamp: state.stamp };

    dropAnimation(card).then(function () {
      return Store.send(card);
    }).then(function (ref) {
      state.newId = ref && ref.key;
      $('#msgInput').value = '';
      $('#anonCheck').checked = false;
      $('#fromInput').value = '';
      updatePreview();
      toast('우체통에 쏙! 마음이 전해졌어요', 'check');
      setTimeout(function () {
        var b = $('#board');
        if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    }).catch(function (err) {
      console.error(err);
      toast('잠시 후 다시 시도해 주세요', 'close');
    }).then(function () {
      state.sending = false;
      $('#btnSend').disabled = false;
    });
  }

  /* ───────── 엽서 보드 ───────── */
  function counts() {
    var c = { all: 0 };
    cfg.receivers.forEach(function (r) { c[r.id] = 0; });
    state.cards.forEach(function (x) {
      if (x.hidden) return;
      c.all++;
      if (c[x.to] != null) c[x.to]++;
    });
    return c;
  }

  function renderFilters() {
    var c = counts();
    var items = [{ id: 'all', name: '전체' }].concat(cfg.receivers.map(function (r) { return { id: r.id, name: r.name }; }));
    $('#filterRow').innerHTML = items.map(function (it) {
      return '<button type="button" class="fchip' + (state.filter === it.id ? ' on' : '') + '" data-filter="' + it.id + '">' +
        esc(it.name) + '<span class="n">' + (c[it.id] || 0) + '</span></button>';
    }).join('');
  }

  function cardHtml(c) {
    var liked = !!state.liked[c.id];
    var isNew = state.newId === c.id;
    return '<article class="card paper-' + esc(c.paper) + (isNew ? ' is-new' : '') + '" data-id="' + esc(c.id) + '">' +
      (c.hidden ? '<span class="card-hidden-badge">숨김</span>' : '') +
      '<span class="pc-stamp">' + ico(c.stamp) + '</span>' +
      '<div class="pc-head"><span class="pc-to">To. ' + esc(toName(c.to)) + '</span><span class="pc-date">' + fmtDot(c.ts) + '</span></div>' +
      '<p class="pc-msg">' + esc(c.msg) + '</p>' +
      '<div class="pc-foot"><span class="pc-from">From. ' + esc(c.from) + '</span>' +
      '<button type="button" class="heart' + (liked ? ' on' : '') + '" data-id="' + esc(c.id) + '" aria-label="마음에 남아요">' +
      ico('heart') + (c.hearts ? '<span>' + c.hearts + '</span>' : '') + '</button></div>' +
      '</article>';
  }

  function renderBoard() {
    var list = state.cards.filter(function (c) {
      return !c.hidden && (state.filter === 'all' || c.to === state.filter);
    });
    var grid = $('#boardGrid');
    grid.innerHTML = list.map(cardHtml).join('');
    if (state.rendered) grid.classList.add('settled');
    state.rendered = true;
    $('#boardEmpty').hidden = list.length > 0;
    var c = counts();
    $('#boardCount').textContent = c.all;
    $('#heroNote').textContent = c.all ? ('지금까지 ' + c.all + '장의 마음이 도착했어요') : '첫 번째 마음을 기다리고 있어요';
    renderFilters();
    state.newId = null;
  }

  /* ───────── 하트 ───────── */
  function like(id, btn) {
    if (state.liked[id]) {
      toast('이미 마음을 남긴 엽서예요', 'heart');
      return;
    }
    state.liked[id] = Date.now();
    try { localStorage.setItem('ygb_mail_liked', JSON.stringify(state.liked)); } catch (e) {}
    btn.classList.add('on', 'pop');
    setTimeout(function () { btn.classList.remove('pop'); }, 500);
    Store.like(id).catch(function () { toast('마음을 담지 못했어요', 'close'); });
  }

  /* ───────── 관리 모드 ───────── */
  function openAdmin() {
    $('#adminSheet').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#adminPass').value = '';
    $('#passErr').hidden = true;
    if (state.admin) {
      $('#passStep').hidden = true;
      $('#adminBody').hidden = false;
      renderAdminList();
    } else {
      $('#passStep').hidden = false;
      $('#adminBody').hidden = true;
      setTimeout(function () { $('#adminPass').focus(); }, 60);
    }
  }
  function closeAdmin() {
    $('#adminSheet').hidden = true;
    document.body.style.overflow = '';
  }
  function tryPass() {
    if ($('#adminPass').value.trim() === cfg.adminPass) {
      state.admin = true;
      $('#passStep').hidden = true;
      $('#adminBody').hidden = false;
      renderAdminList();
    } else {
      $('#passErr').hidden = false;
      $('#adminPass').value = '';
      $('#adminPass').focus();
    }
  }

  function renderAdminList() {
    var list = state.cards.filter(function (c) { return state.showHidden || !c.hidden; });
    if (!list.length) {
      $('#adminList').innerHTML = '<p class="admin-note">아직 도착한 엽서가 없습니다.</p>';
      return;
    }
    $('#adminList').innerHTML = list.map(function (c) {
      return '<div class="arow' + (c.hidden ? ' hidden-card' : '') + '" data-id="' + esc(c.id) + '">' +
        '<div style="min-width:0">' +
          '<div class="arow-to">To. ' + esc(toName(c.to)) + ' · ' + fmtDot(c.ts) + (c.seed ? ' · 샘플' : '') + '</div>' +
          '<div class="arow-msg">' + esc(c.msg) + '</div>' +
          '<div class="arow-from">From. ' + esc(c.from) + ' · 마음 ' + (c.hearts || 0) + ' · ' + fmtFull(c.ts) + '</div>' +
        '</div>' +
        '<div class="arow-btns">' +
          '<button type="button" class="tiny-btn" data-act="hide" title="' + (c.hidden ? '다시 보이기' : '숨기기') + '">' +
            ico(c.hidden ? 'eye' : 'eye-off') + '</button>' +
          '<button type="button" class="tiny-btn danger" data-act="del" title="삭제">' + ico('trash') + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  /* ───────── QR · 링크 ───────── */
  function buildQr(el, size) {
    if (!el) return null;
    el.innerHTML = '';
    try {
      if (typeof qrcode !== 'function') throw new Error('no-qr-lib');
      var qr = qrcode(0, 'M');
      qr.addData(cfg.url);
      qr.make();
      var img = new Image();
      img.alt = '여광 감사 우체통 QR 코드';
      img.className = 'qr-img';
      img.style.width = size + 'px';
      img.style.height = size + 'px';
      img.style.imageRendering = 'pixelated';
      img.src = qr.createDataURL(8, 0);
      el.appendChild(img);
      return img;
    } catch (e) {
      console.warn('qr', e);
      el.innerHTML = '<p style="font-size:.68rem;color:#9A8878;padding:.6rem;line-height:1.5">QR을 만들지 못했어요.<br>아래 주소를 복사해 보내 주세요.</p>';
      return null;
    }
  }
  function copyLink() {
    var v = cfg.url;
    function done() { toast('링크를 복사했어요. 키즈노트·카톡에 붙여넣으세요', 'copy'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(v).then(done).catch(fallback);
    } else fallback();
    function fallback() {
      var i = $('#shareUrl');
      i.focus(); i.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('주소를 길게 눌러 복사해 주세요', 'copy'); }
    }
  }

  /* ───────── 이미지 저장 (엽서 모음 / QR 카드) ───────── */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrapLines(ctx, text, maxW) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      var line = '';
      Array.from(para).forEach(function (ch) {
        var t = line + ch;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = ch; }
        else line = t;
      });
      out.push(line);
    });
    return out;
  }
  function drawStamp(ctx, id, cx, cy, s, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.12;
    ctx.lineJoin = 'round';
    if (id === 'heart') {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.42);
      ctx.bezierCurveTo(cx - s * 0.85, cy - s * 0.12, cx - s * 0.5, cy - s * 0.95, cx, cy - s * 0.32);
      ctx.bezierCurveTo(cx + s * 0.5, cy - s * 0.95, cx + s * 0.85, cy - s * 0.12, cx, cy + s * 0.42);
      ctx.closePath(); ctx.fill();
    } else if (id === 'star') {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var ang = -Math.PI / 2 + i * Math.PI / 5;
        var rad = i % 2 ? s * 0.24 : s * 0.55;
        ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill();
    } else if (id === 'flower') {
      for (var k = 0; k < 4; k++) {
        var a = k * Math.PI / 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * s * 0.33, cy + Math.sin(a) * s * 0.33, s * 0.27, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FFFBF2';
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.12, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'tree') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.55); ctx.lineTo(cx + s * 0.45, cy - s * 0.02); ctx.lineTo(cx - s * 0.45, cy - s * 0.02);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.3); ctx.lineTo(cx + s * 0.55, cy + s * 0.3); ctx.lineTo(cx - s * 0.55, cy + s * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(cx - s * 0.07, cy + s * 0.28, s * 0.14, s * 0.24);
    } else if (id === 'gift') {
      ctx.fillRect(cx - s * 0.5, cy - s * 0.18, s, s * 0.62);
      ctx.fillRect(cx - s * 0.06, cy - s * 0.18, s * 0.12, s * 0.62);
      ctx.beginPath();
      ctx.ellipse(cx - s * 0.2, cy - s * 0.3, s * 0.22, s * 0.14, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + s * 0.2, cy - s * 0.3, s * 0.22, s * 0.14, 0.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.55);
      ctx.quadraticCurveTo(cx + s * 0.1, cy - s * 0.1, cx + s * 0.55, cy);
      ctx.quadraticCurveTo(cx + s * 0.1, cy + s * 0.1, cx, cy + s * 0.55);
      ctx.quadraticCurveTo(cx - s * 0.1, cy + s * 0.1, cx - s * 0.55, cy);
      ctx.quadraticCurveTo(cx - s * 0.1, cy - s * 0.1, cx, cy - s * 0.55);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function download(canvas, name) {
    canvas.toBlob(function (blob) {
      if (!blob) { toast('이미지를 만들지 못했어요', 'close'); return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('이미지를 저장했어요', 'download');
    }, 'image/png');
  }

  function fontsReady() {
    return (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  }

  function saveBoardImage() {
    var cards = state.cards.filter(function (c) { return !c.hidden; });
    if (!cards.length) { toast('아직 모인 엽서가 없어요', 'close'); return; }
    fontsReady().then(function () {
      var W = 1240, pad = 72, gap = 30, colW = (W - pad * 2 - gap) / 2;
      var headH = 250;
      var probe = document.createElement('canvas').getContext('2d');
      probe.font = '400 26px GowunDodum, sans-serif';

      var boxes = cards.map(function (c) {
        var lines = wrapLines(probe, c.msg, colW - 64);
        var h = 64 + 46 + lines.length * 40 + 62;
        return { c: c, lines: lines, h: Math.max(h, 300) };
      });

      // 두 단으로 쌓기
      var colY = [headH, headH];
      boxes.forEach(function (b) {
        var col = colY[0] <= colY[1] ? 0 : 1;
        b.x = pad + col * (colW + gap);
        b.y = colY[col];
        colY[col] += b.h + gap;
      });
      var H = Math.max(colY[0], colY[1]) + 110;

      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');

      // 배경
      ctx.fillStyle = '#FFFBF2';
      ctx.fillRect(0, 0, W, H);
      var g = ctx.createRadialGradient(W * 0.85, 60, 40, W * 0.85, 60, 620);
      g.addColorStop(0, 'rgba(255,240,190,.85)');
      g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);

      // 머리말
      ctx.fillStyle = '#C9714E';
      ctx.font = '400 24px GowunDodum, sans-serif';
      ctx.fillText('국공립 여성의광장어린이집 · ' + fmtFull(Date.now()), pad, 92);
      ctx.fillStyle = '#3B3229';
      ctx.font = '400 54px Jua, GowunDodum, sans-serif';
      ctx.fillText('여광 감사 우체통', pad, 158);
      ctx.fillStyle = '#6B5B4B';
      ctx.font = '400 25px GowunDodum, sans-serif';
      ctx.fillText('선생님께 드리는 마음 ' + cards.length + '장', pad, 200);
      ctx.strokeStyle = '#EADCC5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pad, 222); ctx.lineTo(W - pad, 222); ctx.stroke();

      // 카드
      boxes.forEach(function (b) {
        var x = b.x, y = b.y, w = colW, h = b.h;
        var lg = ctx.createLinearGradient(x, y, x + w, y + h);
        lg.addColorStop(0, paperHex(b.c.paper));
        lg.addColorStop(1, paperHex2(b.c.paper));
        ctx.fillStyle = lg;
        roundRect(ctx, x, y, w, h, 20); ctx.fill();
        ctx.strokeStyle = 'rgba(120,86,54,.12)'; ctx.lineWidth = 1.5; ctx.stroke();

        // 우표
        ctx.save();
        ctx.strokeStyle = 'rgba(120,86,54,.35)';
        ctx.setLineDash([5, 4]);
        roundRect(ctx, x + w - 78, y + 24, 54, 62, 6); ctx.stroke();
        ctx.restore();
        drawStamp(ctx, b.c.stamp, x + w - 51, y + 55, 34, '#C9714E');

        // To
        ctx.fillStyle = '#A95438';
        ctx.font = '400 30px Jua, GowunDodum, sans-serif';
        ctx.fillText('To. ' + toName(b.c.to), x + 32, y + 52);
        ctx.fillStyle = 'rgba(90,70,50,.5)';
        ctx.font = '400 20px GowunDodum, sans-serif';
        ctx.fillText(fmtDot(b.c.ts), x + w - 130, y + 52);

        // 본문
        ctx.fillStyle = '#4A3E32';
        ctx.font = '400 26px GowunDodum, sans-serif';
        b.lines.forEach(function (ln, i) {
          ctx.fillText(ln, x + 32, y + 106 + i * 40);
        });

        // From
        var fy = y + h - 26;
        ctx.strokeStyle = 'rgba(120,86,54,.25)';
        ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(x + 32, fy - 34); ctx.lineTo(x + w - 32, fy - 34); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#5C4B3A';
        ctx.font = '400 22px GowunDodum, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('From. ' + b.c.from, x + w - 32, fy);
        ctx.textAlign = 'left';
      });

      // 바닥글
      ctx.fillStyle = '#45604E';
      ctx.font = '400 22px GowunDodum, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('여광 감사 우체통 · ' + cfg.url, W / 2, H - 44);
      ctx.textAlign = 'left';

      download(cv, '여광감사엽서모음_' + fmtFull(Date.now()).replace(/\./g, '-') + '.png');
    });
  }

  function qrImage() {
    var el = $('#qrTarget');
    return el ? el.querySelector('img') : null;
  }

  function qrCanvas() {
    var img = qrImage();
    if (!img || !img.naturalWidth) return null;
    var c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    return c;
  }

  function saveQrCard() {
    var img = qrImage();
    if (!img) { toast('QR을 아직 만들지 못했어요. 잠시 후 다시 눌러 주세요', 'close'); return; }
    if (!img.complete || !img.naturalWidth) {
      img.addEventListener('load', function () { saveQrCard(); }, { once: true });
      toast('QR을 준비하고 있어요. 잠깐만요', 'qr');
      return;
    }
    var q = qrCanvas();
    if (!q) { toast('QR을 만들지 못했어요', 'close'); return; }
    fontsReady().then(function () {
      var W = 900, H = 1240;
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#FFFBF2'; ctx.fillRect(0, 0, W, H);

      // 테두리
      ctx.strokeStyle = '#C9714E'; ctx.lineWidth = 8;
      roundRect(ctx, 26, 26, W - 52, H - 52, 40); ctx.stroke();
      ctx.strokeStyle = 'rgba(201,113,78,.35)'; ctx.lineWidth = 2;
      roundRect(ctx, 46, 46, W - 92, H - 92, 32); ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#45604E';
      ctx.font = '400 30px GowunDodum, sans-serif';
      ctx.fillText('국공립 여성의광장어린이집', W / 2, 130);
      ctx.fillStyle = '#C9714E';
      ctx.font = '400 76px Jua, GowunDodum, sans-serif';
      ctx.fillText('여광 감사 우체통', W / 2, 224);
      ctx.fillStyle = '#6B5B4B';
      ctx.font = '400 30px GowunDodum, sans-serif';
      ctx.fillText('QR을 찍고 마음을 보내 주세요', W / 2, 282);

      // QR
      var qs = 520, qx = (W - qs) / 2, qy = 340;
      ctx.fillStyle = '#fff';
      roundRect(ctx, qx - 24, qy - 24, qs + 48, qs + 48, 28); ctx.fill();
      ctx.strokeStyle = '#EADCC5'; ctx.lineWidth = 3; ctx.stroke();
      ctx.drawImage(q, qx, qy, qs, qs);

      ctx.fillStyle = '#3B3229';
      ctx.font = '400 28px GowunDodum, sans-serif';
      ctx.fillText('선생님께, 친구에게, 우리 아이에게', W / 2, 960);
      ctx.fillStyle = '#6B5B4B';
      ctx.font = '400 22px GowunDodum, sans-serif';
      ctx.fillText('ehjt222-dotcom.github.io/womankids-ys/mailbox', W / 2, 1006);

      ctx.fillStyle = '#45604E';
      ctx.font = '400 24px GowunDodum, sans-serif';
      ctx.fillText('마음을 담은 엽서 한 장, 여광 우체통에 쏙', W / 2, 1090);
      ctx.fillStyle = 'rgba(107,91,75,.7)';
      ctx.font = '400 20px GowunDodum, sans-serif';
      ctx.fillText('2026년 12월 · 여광 우체국', W / 2, 1136);
      ctx.textAlign = 'left';

      download(cv, '여광감사우체통_QR카드.png');
    });
  }

  /* ───────── 인쇄 ───────── */
  function printBoard() {
    var cards = state.cards.filter(function (c) { return !c.hidden; });
    if (!cards.length) { toast('아직 모인 엽서가 없어요', 'close'); return; }
    var html = '<div class="pr-head"><h1>여광 감사 우체통</h1>' +
      '<p>국공립 여성의광장어린이집 · 선생님께 드리는 마음 ' + cards.length + '장 · ' + fmtFull(Date.now()) + '</p></div>' +
      '<div class="pr-grid">' + cards.map(function (c) {
        return '<div class="pr-card"><div class="to">To. ' + esc(toName(c.to)) + '</div>' +
          '<div class="msg">' + esc(c.msg) + '</div>' +
          '<div class="from">From. ' + esc(c.from) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="pr-foot">여광 감사 우체통 · ' + cfg.url + '</div>';
    $('#printArea').innerHTML = html;
    setTimeout(function () { window.print(); }, 120);
  }

  /* ───────── 초기화 ───────── */
  function bind() {
    $('#recvRow').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      state.to = b.dataset.to;
      Array.from($('#recvRow').children).forEach(function (x) { x.classList.toggle('on', x === b); });
      updatePreview();
    });
    $('#paperRow').addEventListener('click', function (e) {
      var b = e.target.closest('.swatch'); if (!b) return;
      state.paper = b.dataset.paper;
      Array.from($('#paperRow').children).forEach(function (x) { x.classList.toggle('on', x === b); });
      updatePreview();
    });
    $('#stampRow').addEventListener('click', function (e) {
      var b = e.target.closest('.stamp-pick'); if (!b) return;
      state.stamp = b.dataset.stamp;
      Array.from($('#stampRow').children).forEach(function (x) { x.classList.toggle('on', x === b); });
      updatePreview();
    });
    $('#quickRow').addEventListener('click', function (e) {
      var b = e.target.closest('[data-quick]'); if (!b) return;
      $('#msgInput').value = cfg.quick[+b.dataset.quick];
      updatePreview();
    });
    $('#msgInput').addEventListener('input', updatePreview);
    $('#fromInput').addEventListener('input', updatePreview);
    $('#anonCheck').addEventListener('change', updatePreview);
    $('#btnSend').addEventListener('click', send);

    $('#filterRow').addEventListener('click', function (e) {
      var b = e.target.closest('.fchip'); if (!b) return;
      state.filter = b.dataset.filter;
      renderBoard();
    });
    $('#boardGrid').addEventListener('click', function (e) {
      var b = e.target.closest('.heart'); if (!b) return;
      like(b.dataset.id, b);
    });

    $('#btnAdminTop').addEventListener('click', openAdmin);
    $('#btnAdminClose').addEventListener('click', closeAdmin);
    $('#btnPassCancel').addEventListener('click', closeAdmin);
    $('#btnPassOk').addEventListener('click', tryPass);
    $('#adminPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryPass(); });
    $('#adminSheet').addEventListener('click', function (e) {
      if (e.target.dataset.close) closeAdmin();
    });

    $('#adminList').addEventListener('click', function (e) {
      var b = e.target.closest('.tiny-btn'); if (!b) return;
      var row = b.closest('.arow');
      var id = row.dataset.id;
      var c = state.cards.find(function (x) { return x.id === id; });
      if (!c) return;
      if (b.dataset.act === 'hide') {
        Store.hide(id, !c.hidden).then(function () {
          toast(c.hidden ? '다시 보이게 했어요' : '엽서를 숨겼어요', c.hidden ? 'eye' : 'eye-off');
        }).catch(function () { toast('바꾸지 못했어요', 'close'); });
      } else {
        if (b.dataset.confirm !== '1') {
          b.dataset.confirm = '1';
          b.style.background = '#E8A79B';
          setTimeout(function () { b.dataset.confirm = ''; b.style.background = ''; }, 3000);
          toast('한 번 더 누르면 삭제됩니다', 'trash');
          return;
        }
        Store.remove(id).then(function () { toast('엽서를 삭제했어요', 'trash'); })
          .catch(function () { toast('삭제하지 못했어요', 'close'); });
      }
    });
    $('#showHidden').addEventListener('change', function (e) {
      state.showHidden = e.target.checked;
      renderAdminList();
    });
    $('#btnSaveBoard').addEventListener('click', saveBoardImage);
    $('#btnPrint').addEventListener('click', printBoard);
    $('#btnQrSave').addEventListener('click', saveQrCard);
    $('#btnQrSave2').addEventListener('click', saveQrCard);
    $('#btnCopy').addEventListener('click', copyLink);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#adminSheet').hidden) closeAdmin();
    });
  }

  function applyDeepLink() {
    var p = new URLSearchParams(location.search);
    var to = p.get('to');
    if (to && RECV[to]) {
      state.to = to;
      renderReceivers();
      updatePreview();
    }
    if (p.get('write')) {
      setTimeout(function () { $('#write').scrollIntoView({ behavior: 'smooth' }); }, 400);
    }
  }

  function init() {
    renderReceivers();
    renderPapers();
    renderStamps();
    renderQuick();
    updatePreview();
    bind();
    applyDeepLink();
    buildQr($('#qrTarget'), 176);

    Store.watch(function (cards) {
      state.cards = cards;
      state.loaded = true;
      renderBoard();
      if (state.admin) renderAdminList();
      if (!state.seeded) {
        state.seeded = true;
        if (!cards.length) {
          Store.seedIfEmpty(cards).catch(function (e) { console.warn('seed', e && e.message); });
        }
      }
    }, function (err) {
      console.error(err);
      $('#boardSub').textContent = '지금 엽서를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
