/* 여광 교실 방명록 — 큰 화면 */
(function () {
  'use strict';
  var IS_JOIN = /mode=join/.test(location.search);
  if (IS_JOIN) return;

  var cfg = window.GB;
  var $ = function (id) { return document.getElementById(id); };

  var stage = $('stage');
  var charLayer = $('charLayer');
  var chalkTitle = $('chalkTitle');
  var chalkSub = $('chalkSub');
  var board = document.querySelector('.board');
  var counter = $('counter');
  var emptyHint = $('emptyHint');
  var toastEl = $('toast');

  var state = {
    guests: [],
    samples: [],
    config: { title: cfg.defaultTitle, sub: cfg.defaultSub },
    bubbleTimer: null
  };

  var PLAIN = { 'av-yeogwang': 1, 'av-pogeuni': 1 };
  var AVATARS = { 'av-yeogwang': 1, 'av-pogeuni': 1, 'av-girl': 1, 'av-boy': 1 };
  var avatarUrl = function (av) {
    if (!av || !AVATARS[av]) return '';
    return 'assets/' + av + (av === 'av-girl' || av === 'av-boy' ? '.jpg' : '.png');
  };

  /* ── 화면 크기 ───────────────────────────── */
  function fitStage() {
    stage.style.fontSize = (stage.clientWidth / 100) + 'px';
    fitBoard();
  }
  window.addEventListener('resize', fitStage);

  function fitBoard() {
    var maxW = board.clientWidth;
    var maxH = board.clientHeight * 0.72;
    var fs = maxW * 0.145;
    chalkTitle.style.fontSize = fs + 'px';
    var guard = 0;
    while (chalkTitle.scrollHeight > maxH && fs > 14 && guard++ < 80) {
      fs *= 0.94;
      chalkTitle.style.fontSize = fs + 'px';
    }
  }

  function setChalk(title, sub) {
    state.config = { title: title, sub: sub };
    chalkTitle.textContent = title;
    chalkSub.textContent = sub;
    fitBoard();
  }

  /* ── QR ─────────────────────────────────── */
  function joinUrl() {
    return location.origin + location.pathname.replace(/index\.html$/, '') + '?mode=join';
  }
  function drawQr() {
    try {
      var qr = qrcode(0, 'M');
      qr.addData(joinUrl());
      qr.make();
      $('qrTarget').innerHTML = qr.createImgTag(4, 0);
      var img = $('qrTarget').querySelector('img');
      if (img) { img.alt = '교실 입장 QR 코드'; img.style.width = '100%'; }
    } catch (e) {
      $('qrTarget').textContent = joinUrl();
    }
  }

  /* ── 캐릭터 ─────────────────────────────── */
  function guestHead(g) {
    if (g.head) return g.head;
    return avatarUrl(g.av) || 'assets/av-girl.jpg';
  }

  function makeChar(g, pos, index) {
    var el = document.createElement('div');
    el.className = 'ch' + (PLAIN[g.av] ? ' plain' : '');
    el.dataset.id = g.id;
    var h = Chibi.hash(g.id);
    var jx = (h % 9 - 4) * 0.42;
    var jy = (h >> 3) % 5 * 0.16;
    var hs = pos.h * (0.97 + ((h >> 5) % 7) / 110);

    el.style.left = (pos.x + jx) + '%';
    el.style.top = (pos.y - jy) + '%';
    el.style.width = (hs * 0.46875) + 'em';
    el.style.height = (hs * 0.5625) + 'em';
    el.style.zIndex = String(10 + Math.round(pos.y));

    var sway = document.createElement('div');
    sway.className = 'ch-sway';
    sway.style.setProperty('--dur', (4.4 + (h % 30) / 10).toFixed(2) + 's');
    sway.style.setProperty('--delay', '-' + ((h % 40) / 10).toFixed(2) + 's');

    var bob = document.createElement('div');
    bob.className = 'ch-bob';
    bob.style.setProperty('--delay2', '-' + ((h % 25) / 10).toFixed(2) + 's');

    var bubble = document.createElement('div');
    bubble.className = 'ch-bubble';
    bubble.textContent = g.msg || '안녕하세요! 👋';

    var body = document.createElement('div');
    body.innerHTML = Chibi.svgBody(g.outfit);
    var bodySvg = body.firstChild;

    var head = document.createElement('img');
    head.className = 'ch-head';
    head.alt = '';
    head.decoding = 'async';
    head.src = guestHead(g);
    head.onerror = function () { head.src = 'assets/av-girl.jpg'; };

    var tag = document.createElement('div');
    tag.className = 'ch-tag';
    tag.textContent = g.name;

    bob.appendChild(bubble);
    bob.appendChild(bodySvg);
    bob.appendChild(head);
    if (Chibi.getOutfit(g.outfit).hat) {
      var hatWrap = document.createElement('div');
      hatWrap.innerHTML = Chibi.svgHat();
      bob.appendChild(hatWrap.firstChild);
    }
    bob.appendChild(tag);
    sway.appendChild(bob);
    el.appendChild(sway);

    el.addEventListener('click', function () {
      var pinned = el.classList.toggle('pin');
      el.classList.toggle('show', pinned);
    });

    return el;
  }

  function currentList() {
    return state.guests.concat(state.samples);
  }

  function renderAll(newIds) {
    var list = currentList();
    var positions = Chibi.layout(list.length);
    var seen = {};
    var layerOrder = [];

    list.forEach(function (g, i) {
      seen[g.id] = 1;
      var el = charLayer.querySelector('.ch[data-id="' + g.id + '"]');
      if (!el) {
        el = makeChar(g, positions[i], i);
        el.classList.add('is-new');
        el.classList.add('show');
        setTimeout(function () { el.classList.remove('is-new'); }, 800);
        if (!newIds) {
          el.classList.remove('show');
        }
        charLayer.appendChild(el);
        if (newIds) {
          setTimeout(function () {
            if (!el.classList.contains('pin')) el.classList.remove('show');
          }, 12000);
        }
      }
      layerOrder.push(el);
    });

    Array.prototype.slice.call(charLayer.children).forEach(function (el) {
      if (!seen[el.dataset.id]) el.parentNode.removeChild(el);
    });

    counter.textContent = '지금 ' + state.guests.length + '명이 함께 있어요';
    emptyHint.hidden = (list.length > 0);
  }

  function rotateBubbles() {
    var els = Array.prototype.slice.call(charLayer.children).filter(function (el) {
      return !el.classList.contains('pin') && !el.classList.contains('is-new');
    });
    if (!els.length) return;
    els.forEach(function (el) { el.classList.remove('show'); });
    // 서로 겹치지 않도록 왼쪽부터 순서대로 일정 간격으로 고름
    els.sort(function (a, b) { return parseFloat(a.style.left) - parseFloat(b.style.left); });
    var k = Math.min(els.length, Math.max(1, Math.round(els.length / 3)));
    var step = els.length / k;
    for (var i = 0; i < k; i++) {
      els[Math.floor(i * step) % els.length].classList.add('show');
    }
  }
  setInterval(rotateBubbles, 5000);

  /* ── 토스트 ─────────────────────────────── */
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  /* ── 폴라로이드 저장 ─────────────────────── */
  function loadImg(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(null);
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxW) {
    var out = [];
    text.split('\n').forEach(function (para) {
      if (!para) { out.push(''); return; }
      var words = para.split(' ');
      var line = '';
      words.forEach(function (w) {
        var test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && line) {
          out.push(line);
          line = w;
          // 단어 하나가 너무 길면 글자 단위로 쪼갬
          while (ctx.measureText(line).width > maxW && line.length > 1) {
            var cut = line.length - 1;
            while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxW) cut--;
            out.push(line.slice(0, cut));
            line = line.slice(cut);
          }
        } else {
          line = test;
        }
      });
      if (line) out.push(line);
    });
    return out;
  }

  function drawPolaroid() {
    var list = currentList();
    if (!list.length) { toast('아직 입장한 손님이 없어요'); return; }
    toast('폴라로이드를 만드는 중이에요…');

    var heads = list.map(function (g) { return loadImg(guestHead(g)); });
    var bgReady = loadImg('assets/bg-classroom.jpg');

    Promise.all([bgReady].concat(heads)).then(function (imgs) {
      var bg = imgs[0];
      var headImgs = imgs.slice(1);

      return document.fonts.load('700 40px NanumPen').catch(function () {}).then(function () {
        var W = 1600, H = 1150;
        var c = document.createElement('canvas');
        c.width = W; c.height = H;
        var ctx = c.getContext('2d');

        // 폴라로이드 종이
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(0, 0, W, H);
        var grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, 'rgba(255,255,255,1)');
        grd.addColorStop(1, 'rgba(250,244,232,1)');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

        var px = 62, py = 62, pw = W - px * 2, ph = 832;

        // 사진(교실 배경)
        if (bg) {
          var r = Math.max(pw / bg.width, ph / bg.height);
          var dw = bg.width * r, dh = bg.height * r;
          ctx.save();
          ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
          ctx.drawImage(bg, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          ctx.fillStyle = '#F1DFC0'; ctx.fillRect(px, py, pw, ph);
        }

        // 칠판 글씨
        var bx = px + pw * 0.276, by = py + ph * 0.174;
        var bw = pw * 0.412, bh = ph * 0.402;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var titleFs = bw * 0.148;
        ctx.font = titleFs + 'px NanumPen, sans-serif';
        var lines = wrapLines(ctx, state.config.title, bw * 0.94);
        while (lines.length * titleFs * 1.2 > bh * 0.72 && titleFs > 12) {
          titleFs *= 0.93;
          ctx.font = titleFs + 'px NanumPen, sans-serif';
          lines = wrapLines(ctx, state.config.title, bw * 0.94);
        }
        var blockH = lines.length * titleFs * 1.2;
        var startY = by + bh / 2 - blockH / 2 - bh * 0.03;
        ctx.fillStyle = 'rgba(247,250,241,.97)';
        ctx.shadowColor = 'rgba(255,255,255,.5)';
        ctx.shadowBlur = 6;
        lines.forEach(function (ln, i) {
          ctx.fillText(ln, bx + bw / 2, startY + i * titleFs * 1.2 + titleFs * 0.6);
        });
        ctx.shadowBlur = 0;
        var subFs = Math.max(Math.min(titleFs * 0.52, bw * 0.068), bw * 0.035);
        ctx.font = subFs + 'px NanumPen, sans-serif';
        ctx.fillStyle = 'rgba(233,242,228,.92)';
        ctx.fillText(state.config.sub, bx + bw / 2, startY + blockH + subFs * 0.9);
        ctx.restore();

        // 캐릭터
        var pos = Chibi.layout(list.length);
        list.forEach(function (g, i) {
          var p = pos[i];
          var h = Chibi.hash(g.id);
          var cx = px + (p.x + (h % 9 - 4) * 0.42) / 100 * pw;
          var footY = py + (p.y - (h >> 3) % 5 * 0.16) / 100 * ph;
          var chH = p.h / 100 * ph * (0.97 + ((h >> 5) % 7) / 110);
          Chibi.drawCharacter(ctx, {
            x: cx, footY: footY, h: chH,
            outfit: g.outfit,
            headImg: headImgs[i],
            headClip: PLAIN[g.av] ? 'none' : 'circle',
            name: g.name
          });
        });

        // 캡션
        var d = new Date();
        var dateStr = d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#3E2E1C';
        ctx.font = '800 52px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
        ctx.fillText(dateStr + ' · ' + list.length + '명', W / 2, py + ph + 108);
        ctx.fillStyle = '#9C8A72';
        ctx.font = '700 33px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
        ctx.fillText('국공립 여성의광장어린이집 · 여광 교실 방명록', W / 2, py + ph + 172);

        c.toBlob(function (blob) {
          var a = document.createElement('a');
          var url = URL.createObjectURL(blob);
          a.href = url;
          a.download = '여광_교실_방명록_' + d.getFullYear() + '-' +
            String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.png';
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 3000);
          toast('폴라로이드 사진을 저장했어요 📷');
        }, 'image/png');
      });
    });
  }

  /* ── 관리자 ─────────────────────────────── */
  var adminUnlocked = false;

  function openAdmin() {
    $('adminSheet').hidden = false;
    if (adminUnlocked) showAdminPanel();
    else {
      $('adminPassStep').hidden = false;
      $('adminPanel').hidden = true;
      $('adminPass').value = '';
      setTimeout(function () { $('adminPass').focus(); }, 100);
    }
  }
  function closeAdmin() { $('adminSheet').hidden = true; }

  function showAdminPanel() {
    $('adminPassStep').hidden = true;
    $('adminPanel').hidden = false;
    $('adminTitle').value = state.config.title;
    $('adminSub').value = state.config.sub;
    renderPresets();
    renderAdminGuests();
  }

  function renderPresets() {
    var wrap = $('presets');
    wrap.innerHTML = '';
    cfg.presets.forEach(function (p) {
      var b = document.createElement('button');
      b.textContent = p.label;
      b.onclick = function () {
        $('adminTitle').value = p.title;
        $('adminSub').value = p.sub;
      };
      wrap.appendChild(b);
    });
  }

  function renderAdminGuests() {
    var wrap = $('adminGuests');
    wrap.innerHTML = '';
    $('adminCount').textContent = state.guests.length;
    if (!state.guests.length) {
      wrap.innerHTML = '<p class="hint">아직 입장한 손님이 없어요.</p>';
      return;
    }
    state.guests.forEach(function (g) {
      var row = document.createElement('div');
      row.className = 'admin-guest';
      var mini = document.createElement('div');
      mini.className = 'mini';
      mini.innerHTML = Chibi.svgBody(g.outfit) + '<img src="' + guestHead(g) + '" alt="">';
      var nm = document.createElement('div');
      nm.className = 'nm'; nm.textContent = g.name;
      var ms = document.createElement('div');
      ms.className = 'ms'; ms.textContent = g.msg || '—';
      var del = document.createElement('button');
      del.className = 'del'; del.textContent = '삭제';
      del.onclick = function () {
        if (!confirm(g.name + ' 님의 캐릭터를 지울까요?')) return;
        Store.removeGuest(g.id).catch(function () { toast('삭제하지 못했어요'); });
      };
      row.appendChild(mini); row.appendChild(nm); row.appendChild(ms); row.appendChild(del);
      wrap.appendChild(row);
    });
  }

  /* 샘플 미리보기 */
  var SAMPLES = [
    { id: 'sample-1', name: '여광이', msg: '올해도 수고 많으셨어요!', outfit: 'wonseb', av: 'av-yeogwang', ts: 1 },
    { id: 'sample-2', name: '포근이', msg: '안아 주고 싶은 한 해였어요 💙', outfit: 'knit', av: 'av-pogeuni', ts: 2 },
    { id: 'sample-3', name: '김선생님', msg: '우리 반 최고!', outfit: 'suit', av: 'av-girl', ts: 3 },
    { id: 'sample-4', name: '이선생님', msg: '새해에도 잘 부탁해요 🌸', outfit: 'hanbok', av: 'av-boy', ts: 4 }
  ];

  function toggleSamples() {
    if (state.samples.length) {
      state.samples = [];
      renderAll(false);
      toast('샘플을 지웠어요');
    } else {
      state.samples = SAMPLES.slice();
      renderAll(true);
      toast('샘플 캐릭터 4명을 보여 드려요');
    }
  }

  /* ── 이벤트 ─────────────────────────────── */
  $('btnPolaroid').onclick = drawPolaroid;
  $('btnAdmin').onclick = openAdmin;
  $('btnFull').onclick = function () {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen();
  };
  $('btnAdminCancel').onclick = closeAdmin;
  $('btnAdminClose').onclick = closeAdmin;
  $('btnPresetClose').onclick = closeAdmin;
  $('adminSheet').addEventListener('click', function (e) {
    if (e.target === this) closeAdmin();
  });

  $('btnAdminOk').onclick = function () {
    if ($('adminPass').value === cfg.adminPass) {
      adminUnlocked = true;
      showAdminPanel();
    } else {
      $('adminPass').value = '';
      $('adminPass').placeholder = '비밀번호가 달라요';
    }
  };
  $('adminPass').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') $('btnAdminOk').click();
  });

  $('btnApply').onclick = function () {
    var t = $('adminTitle').value.trim() || cfg.defaultTitle;
    var s = $('adminSub').value.trim() || cfg.defaultSub;
    Store.setConfig(t, s).then(function () {
      setChalk(t, s);
      toast('칠판에 새 문구를 썼어요 ✍️');
    }).catch(function () { toast('저장하지 못했어요'); });
  };

  $('btnReset').onclick = function () {
    if (!confirm('방명록을 모두 지울까요? 되돌릴 수 없어요.')) return;
    Store.clearGuests().then(function () {
      toast('방명록을 모두 지웠어요');
    }).catch(function () { toast('초기화하지 못했어요'); });
  };

  $('btnSample').onclick = toggleSamples;

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAdmin();
  });

  /* ── 시작 ───────────────────────────────── */
  fitStage();
  drawQr();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitBoard);
  }
  setTimeout(fitStage, 300);

  Store.watchConfig(function (c) {
    setChalk(c.title, c.sub);
    if (adminUnlocked) {
      $('adminTitle').value = c.title;
      $('adminSub').value = c.sub;
    }
  });

  Store.watchGuests(function (list) {
    var first = !state.loaded;
    state.loaded = true;
    var before = {};
    state.guests.forEach(function (g) { before[g.id] = 1; });
    var fresh = list.filter(function (g) { return !before[g.id]; });
    state.guests = list;
    renderAll(!first && fresh.length > 0);
    if (fresh.length) {
      toast(fresh[fresh.length - 1].name + ' 님이 입장했어요! 🎉');
    }
    if (adminUnlocked) renderAdminGuests();
  }, function (err) {
    console.warn(err);
    toast('실시간 연결을 확인해 주세요');
  });

  window.addEventListener('load', fitStage);
})();
