/* 여광 교실 방명록 — 폰 참여 화면 */
(function () {
  'use strict';
  if (!/mode=join/.test(location.search)) return;

  document.body.classList.remove('mode-view');
  document.body.classList.add('mode-join');

  var cfg = window.GB;
  var $ = function (id) { return document.getElementById(id); };

  var PLAIN = { 'av-yeogwang': 1, 'av-pogeuni': 1 };
  var QUIK = [
    '올 한 해 고생 많으셨어요!',
    '함께해서 행복했어요 💚',
    '새해 복 많이 받으세요 🌅',
    '우리 아이들 최고!',
    '여광이 최고 🌻'
  ];

  var J = {
    head: '',        // 화면에 쓸 머리 이미지 (dataURL 또는 assets 경로)
    clip: 'circle',
    av: '',
    outfit: 'wonseb',
    photoData: ''    // 업로드 사진을 잘라낸 dataURL
  };

  /* ── 미리보기 ───────────────────────────── */
  function outfitPreviewInner() {
    var html = Chibi.svgBody(J.outfit);
    if (J.head) html += '<img src="' + J.head + '" alt="">';
    if (Chibi.getOutfit(J.outfit).hat) html += Chibi.svgHat();
    return html;
  }

  function renderPreviews() {
    var bar = $('barPreview');
    bar.innerHTML = outfitPreviewInner();
    bar.classList.toggle('ready', !!J.head);
    bar.classList.toggle('plain', J.clip === 'none');

    Array.prototype.forEach.call(document.querySelectorAll('.outfit'), function (b) {
      var p = b.querySelector('.preview');
      var id = b.dataset.outfit;
      p.innerHTML = Chibi.svgBody(id) + (J.head ? '<img src="' + J.head + '" alt="">' : '') +
        (Chibi.getOutfit(id).hat ? Chibi.svgHat() : '');
      b.classList.toggle('plain', J.clip === 'none');
      b.classList.toggle('on', id === J.outfit);
    });

    checkReady();
  }

  function buildOutfits() {
    var row = $('outfitRow');
    row.innerHTML = '';
    Chibi.OUTFITS.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'outfit';
      b.dataset.outfit = o.id;
      b.innerHTML = '<div class="preview"></div><b>' + o.emoji + ' ' + o.name + '</b>';
      b.onclick = function () {
        J.outfit = o.id;
        renderPreviews();
      };
      row.appendChild(b);
    });
    renderPreviews();
  }

  function checkReady() {
    var name = $('nameInput').value.trim();
    var ready = !!J.head && name.length > 0;
    $('btnJoin').disabled = !ready;
    $('cardOutfit').classList.toggle('locked', !J.head);
    $('cardName').classList.toggle('locked', !J.head);
  }

  /* ── 사진 자르기 ─────────────────────────── */
  var crop = { img: null, zoom: 1, tx: 0, ty: 0, size: 600, dragging: false, lastX: 0, lastY: 0 };

  function openCrop(file) {
    if (!file) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      crop.img = img;
      crop.zoom = 1.12;
      crop.tx = 0;
      crop.ty = 0;
      var base = Math.max(crop.size / img.width, crop.size / img.height);
      var dh = img.height * base * crop.zoom;
      if (dh > crop.size) crop.ty = -(dh - crop.size) * 0.34;
      $('zoomRange').value = crop.zoom;
      $('cropSheet').hidden = false;
      drawCrop();
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert('사진을 불러오지 못했어요. 다른 사진으로 해 보세요.'); };
    img.src = url;
  }

  function drawCrop() {
    var c = $('cropCanvas');
    var ctx = c.getContext('2d');
    var S = crop.size;
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = '#2b2018';
    ctx.fillRect(0, 0, S, S);
    if (!crop.img) return;
    var base = Math.max(S / crop.img.width, S / crop.img.height) * crop.zoom;
    var w = crop.img.width * base, h = crop.img.height * base;
    var x = (S - w) / 2 + crop.tx;
    var y = (S - h) / 2 + crop.ty;
    ctx.drawImage(crop.img, x, y, w, h);
  }

  function clampCrop() {
    var S = crop.size;
    var base = Math.max(S / crop.img.width, S / crop.img.height) * crop.zoom;
    var w = crop.img.width * base, h = crop.img.height * base;
    var maxX = Math.max(0, (w - S) / 2);
    var maxY = Math.max(0, (h - S) / 2);
    crop.tx = Math.max(-maxX, Math.min(maxX, crop.tx));
    crop.ty = Math.max(-maxY, Math.min(maxY, crop.ty));
  }

  function bindCrop() {
    var c = $('cropCanvas');
    var rect = function () { return c.getBoundingClientRect(); };

    c.addEventListener('pointerdown', function (e) {
      crop.dragging = true;
      crop.lastX = e.clientX;
      crop.lastY = e.clientY;
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', function (e) {
      if (!crop.dragging || !crop.img) return;
      var r = rect();
      var k = crop.size / r.width;
      crop.tx += (e.clientX - crop.lastX) * k;
      crop.ty += (e.clientY - crop.lastY) * k;
      crop.lastX = e.clientX;
      crop.lastY = e.clientY;
      clampCrop();
      drawCrop();
    });
    c.addEventListener('pointerup', function () { crop.dragging = false; });
    c.addEventListener('pointercancel', function () { crop.dragging = false; });

    $('zoomRange').addEventListener('input', function () {
      var old = crop.zoom;
      crop.zoom = parseFloat(this.value);
      var ratio = crop.zoom / old;
      crop.tx *= ratio; crop.ty *= ratio;
      clampCrop();
      drawCrop();
    });
  }

  function confirmCrop() {
    if (!crop.img) return;
    var S = crop.size;
    var out = document.createElement('canvas');
    out.width = 300; out.height = 300;
    var ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 300, 300);
    var base = Math.max(S / crop.img.width, S / crop.img.height) * crop.zoom;
    var w = crop.img.width * base, h = crop.img.height * base;
    var x = (S - w) / 2 + crop.tx;
    var y = (S - h) / 2 + crop.ty;
    var k = 300 / S;
    ctx.drawImage(crop.img, x * k, y * k, w * k, h * k);

    var data = out.toDataURL('image/jpeg', 0.82);
    if (data.length > 105000) {
      out.width = 240; out.height = 240;
      var ctx2 = out.getContext('2d');
      ctx2.fillStyle = '#fff'; ctx2.fillRect(0, 0, 240, 240);
      var k2 = 240 / S;
      ctx2.drawImage(crop.img, x * k2, y * k2, w * k2, h * k2);
      data = out.toDataURL('image/jpeg', 0.72);
    }

    J.head = data;
    J.clip = 'circle';
    J.av = '';
    J.photoData = data;

    $('chosenFace').src = data;
    $('chosenRow').hidden = false;
    Array.prototype.forEach.call(document.querySelectorAll('.avatar'), function (a) { a.classList.remove('on'); });
    $('cropSheet').hidden = true;
    renderPreviews();
    setTimeout(function () { $('cardOutfit').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
  }

  /* ── 아바타 ─────────────────────────────── */
  function chooseAvatar(btn) {
    var av = btn.dataset.av;
    J.av = av;
    J.head = 'assets/' + av + (av === 'av-girl' || av === 'av-boy' ? '.jpg' : '.png');
    J.clip = PLAIN[av] ? 'none' : 'circle';
    J.photoData = '';
    $('chosenRow').hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('.avatar'), function (a) {
      a.classList.toggle('on', a === btn);
    });
    renderPreviews();
    setTimeout(function () { $('cardOutfit').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
  }

  /* ── 입장 ───────────────────────────────── */
  function submit() {
    var name = $('nameInput').value.trim();
    var msg = $('msgInput').value.trim();
    if (!name) { $('nameInput').focus(); return; }
    if (!J.head) { alert('먼저 사진이나 캐릭터를 골라 주세요.'); return; }

    var btn = $('btnJoin');
    btn.disabled = true;
    btn.textContent = '입장하는 중…';

    var payload = {
      name: name.slice(0, 12),
      msg: msg.slice(0, 60),
      outfit: J.outfit,
      head: J.photoData || '',
      av: J.av || ''
    };

    Store.join(payload).then(function () {
      $('doneFace').innerHTML = '<img src="' + J.head + '" alt="">';
      $('doneMsg').textContent = name + ' 님, 교실에 들어갔어요! 큰 화면을 확인해 보세요.';
      $('doneSheet').hidden = false;
      btn.textContent = '교실로 입장하기';
      btn.disabled = false;
    }).catch(function (err) {
      console.error(err);
      btn.textContent = '교실로 입장하기';
      btn.disabled = false;
      alert('입장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');
    });
  }

  function resetAll() {
    J.head = ''; J.clip = 'circle'; J.av = ''; J.outfit = 'wonseb'; J.photoData = '';
    $('nameInput').value = '';
    $('msgInput').value = '';
    $('msgCount').textContent = '0/60';
    $('chosenRow').hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll('.avatar'), function (a) { a.classList.remove('on'); });
    $('doneSheet').hidden = true;
    renderPreviews();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── 이벤트 연결 ─────────────────────────── */
  buildOutfits();
  bindCrop();

  $('btnCamera').onclick = function () { $('fileCamera').click(); };
  $('btnAlbum').onclick = function () { $('fileAlbum').click(); };
  $('fileCamera').onchange = function () { openCrop(this.files[0]); this.value = ''; };
  $('fileAlbum').onchange = function () { openCrop(this.files[0]); this.value = ''; };

  $('btnRecrop').onclick = function () {
    $('cropSheet').hidden = false;
    if (!crop.img) { $('fileAlbum').click(); $('cropSheet').hidden = true; }
    else drawCrop();
  };
  $('btnCropCancel').onclick = function () { $('cropSheet').hidden = true; };
  $('btnCropOk').onclick = confirmCrop;

  Array.prototype.forEach.call(document.querySelectorAll('.avatar'), function (a) {
    a.onclick = function () { chooseAvatar(a); };
  });

  $('nameInput').addEventListener('input', checkReady);
  $('msgInput').addEventListener('input', function () {
    $('msgCount').textContent = this.value.length + '/60';
  });

  var quick = $('quickMsgs');
  QUIK.forEach(function (t) {
    var b = document.createElement('button');
    b.textContent = t;
    b.onclick = function () {
      $('msgInput').value = t;
      $('msgCount').textContent = t.length + '/60';
    };
    quick.appendChild(b);
  });

  $('btnJoin').onclick = submit;
  $('btnAgain').onclick = resetAll;
  $('btnView').href = location.pathname + '?mode=view';

  checkReady();

  // 폰트 준비되면 미리보기 다시
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderPreviews);
})();
