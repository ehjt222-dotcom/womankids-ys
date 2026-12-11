/* 공통 도우미 */
(function (global) {
  'use strict';

  var LAB = global.LIB;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast show' + (kind ? ' ' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = 'toast'; }, 2600);
  }

  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  function todayLabel() {
    var d = new Date();
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEK[d.getDay()] + '요일';
  }
  function fmtDate(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function fmtDateLong(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate();
  }
  function sameMonth(ts, base) {
    if (!ts) return false;
    var d = new Date(ts), b = base || new Date();
    return d.getFullYear() === b.getFullYear() && d.getMonth() === b.getMonth();
  }
  function daysBetween(a, b) {
    return Math.floor((b - a) / 86400000);
  }

  function clsOf(id) {
    for (var i = 0; i < LAB.classes.length; i++) if (LAB.classes[i].id === id) return LAB.classes[i];
    return { id: id || '', name: (id || '') + '반', emoji: '📚', color: '#B98A4E', age: '' };
  }
  function colorOf(i) {
    var n = global.BOOK_COLORS.length;
    var k = ((Number(i) || 0) % n + n) % n;
    return global.BOOK_COLORS[k];
  }

  /* 모달 */
  function openModal(html, opts) {
    opts = opts || {};
    var m = $('#modal');
    $('#modalBody').innerHTML = html;
    $('#modalCard').className = 'modal-card' + (opts.wide ? ' wide' : '');
    m.hidden = false;
    requestAnimationFrame(function () { m.classList.add('show'); });
    if (opts.onOpen) opts.onOpen($('#modalBody'));
  }
  function closeModal() {
    var m = $('#modal');
    m.classList.remove('show');
    setTimeout(function () { m.hidden = true; $('#modalBody').innerHTML = ''; }, 160);
  }
  function confirmBox(opts) {
    return new Promise(function (resolve) {
      openModal(
        '<h3 class="m-title">' + esc(opts.title || '확인') + '</h3>' +
        '<p class="m-text">' + (opts.html || esc(opts.text || '')) + '</p>' +
        '<div class="m-btns">' +
        '<button class="mini" id="mCancel">' + esc(opts.cancel || '취소') + '</button>' +
        '<button class="mini ' + (opts.danger ? 'danger' : 'primary') + '" id="mOk">' + esc(opts.ok || '확인') + '</button>' +
        '</div>',
        { onOpen: function () {
          $('#mCancel').onclick = function () { closeModal(); resolve(false); };
          $('#mOk').onclick = function () { closeModal(); resolve(true); };
        } });
    });
  }

  function fullscreen() {
    var d = document.documentElement;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
  }

  /* 짧은 알림음 (파일 없이) */
  var actx = null;
  function chime(kind) {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      var notes = kind === 'return' ? [523.25, 659.25, 783.99] : [659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        var t0 = actx.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
        o.connect(g); g.connect(actx.destination);
        o.start(t0); o.stop(t0 + 0.36);
      });
    } catch (e) { /* 소리는 없어도 괜찮아요 */ }
  }

  global.U = {
    $: $, $$: $$, esc: esc, toast: toast,
    todayLabel: todayLabel, fmtDate: fmtDate, fmtDateLong: fmtDateLong,
    sameMonth: sameMonth, daysBetween: daysBetween,
    clsOf: clsOf, colorOf: colorOf,
    openModal: openModal, closeModal: closeModal, confirmBox: confirmBox,
    fullscreen: fullscreen, chime: chime
  };
})(window);
