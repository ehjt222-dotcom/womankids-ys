/* ============================================================
   「초등학교에 가는 여광이」 — page turning, read-aloud, pdf
   ============================================================ */
(function () {
  'use strict';

  var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
  var total = pages.length;
  var current = 1;

  var curEl = document.getElementById('cur');
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var dotsEl = document.getElementById('dots');
  var speakBtn = document.getElementById('speak');
  var book = document.getElementById('book');

  /* ---------------- dots ---------------- */
  pages.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', (i + 1) + '쪽 보기');
    b.innerHTML = '<i></i>';
    b.addEventListener('click', function () { go(i + 1); });
    dotsEl.appendChild(b);
  });
  var dots = Array.prototype.slice.call(dotsEl.children);

  /* ---------------- go ---------------- */
  function go(n, opts) {
    n = Math.max(1, Math.min(total, n));
    if (n === current && !(opts && opts.force)) return;
    stopSpeaking();

    pages[current - 1].classList.remove('is-active');
    pages[n - 1].classList.add('is-active');
    current = n;

    curEl.textContent = String(n);
    prevBtn.disabled = n === 1;
    nextBtn.disabled = n === total;
    dots.forEach(function (d, i) {
      d.setAttribute('aria-current', i === n - 1 ? 'true' : 'false');
    });
    if (history.replaceState) history.replaceState(null, '', '#' + n);

    // warm the next picture
    var nextImg = pages[n] && pages[n].querySelector('img');
    if (nextImg) { var pre = new Image(); pre.src = nextImg.src; }
  }

  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  /* ---------------- keyboard ---------------- */
  document.addEventListener('keydown', function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (document.getElementById('pdfDialog').open) return;
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': case ' ':
        e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp':
        e.preventDefault(); prev(); break;
      case 'Home': e.preventDefault(); go(1); break;
      case 'End': e.preventDefault(); go(total); break;
    }
  });

  /* ---------------- swipe / drag ---------------- */
  var sx = 0, sy = 0, tracking = false;
  book.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { tracking = false; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
  }, { passive: true });
  book.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) next(); else prev();
    }
  }, { passive: true });

  var wheelLock = 0;
  book.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    var now = Date.now();
    if (now - wheelLock < 520) return;
    if (Math.abs(e.deltaX) > 26) {
      wheelLock = now;
      if (e.deltaX > 0) next(); else prev();
    }
  }, { passive: true });

  /* ---------------- read aloud ---------------- */
  var synth = window.speechSynthesis;
  var speaking = false;
  var voice = null;

  function pickVoice() {
    if (!synth) return;
    var list = synth.getVoices() || [];
    var ko = list.filter(function (v) { return /^ko(-|_|$)/i.test(v.lang); });
    if (!ko.length) return;
    // prefer a natural female Korean voice when the device offers one
    var pref = ko.filter(function (v) { return /female|여성|Yuna|Sora|Google/i.test(v.name); });
    voice = (pref[0] || ko[0]);
  }
  if (synth) {
    pickVoice();
    synth.addEventListener && synth.addEventListener('voiceschanged', pickVoice);
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = pickVoice;
  }

  function pageSpeechText(page) {
    var out = [];
    var h = page.querySelector('h1, h2');
    if (h) {
      out.push(h.textContent.replace(/\s+/g, ' ').trim());
    }
    var lede = page.querySelector('.lede');
    if (lede) out.push(lede.textContent.replace(/\s+/g, ' ').trim());
    Array.prototype.forEach.call(page.querySelectorAll('.story p'), function (p) {
      out.push(p.textContent.replace(/\s+/g, ' ').trim());
    });
    if (page.classList.contains('page--cover')) {
      var eb = page.querySelector('.eyebrow');
      if (eb) out.push(eb.textContent.trim());
    }
    return out.join('. ');
  }

  function stopSpeaking() {
    if (!synth) return;
    try { synth.cancel(); } catch (err) {}
    speaking = false;
    if (speakBtn) speakBtn.setAttribute('aria-pressed', 'false');
  }

  function speak() {
    if (!synth) {
      alert('이 브라우저에서는 읽어주기가 어려워요. 크롬이나 사파리에서 열어 주세요.');
      return;
    }
    if (speaking || (synth && synth.speaking)) { stopSpeaking(); return; }

    var text = pageSpeechText(pages[current - 1]);
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.9;
    u.pitch = 1.05;
    if (voice) u.voice = voice;
    u.onstart = function () {
      speaking = true;
      speakBtn.setAttribute('aria-pressed', 'true');
    };
    u.onend = function () {
      speaking = false;
      speakBtn.setAttribute('aria-pressed', 'false');
    };
    u.onerror = function () {
      speaking = false;
      speakBtn.setAttribute('aria-pressed', 'false');
    };
    try { synth.cancel(); } catch (err) {}
    synth.speak(u);
  }
  if (speakBtn) speakBtn.addEventListener('click', speak);

  /* ---------------- pdf dialog / print ---------------- */
  var dialog = document.getElementById('pdfDialog');
  var closeBtn = document.getElementById('closeDialog');
  var printBtn = document.getElementById('printBtn');

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-pdf]'), function (b) {
    b.addEventListener('click', function () {
      stopSpeaking();
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else window.print();
    });
  });
  if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
  if (dialog) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  }
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      dialog.close();
      setTimeout(function () { window.print(); }, 120);
    });
  }

  var restart = document.querySelector('[data-restart]');
  if (restart) restart.addEventListener('click', function () { go(1); });

  window.addEventListener('hashchange', function () {
    var n = parseInt((location.hash || '').replace('#', ''), 10);
    if (n >= 1 && n <= total) go(n);
  });

  /* ---------------- init ---------------- */
  var start = parseInt((location.hash || '').replace('#', ''), 10);
  if (!start || start < 1 || start > total) start = 1;
  go(start, { force: true });
})();
