/* 여광 교실 놀이판 · 화면 전환과 공통 동작 */
(function () {
  'use strict';

  var INFO = {
    ice: {
      tag: '❄️ 얼음',
      desc: '물이 아주 차가워지면 얼음이 돼요. 얼음은 딱딱하고, 물방울들이 꼭 붙잡고 서 있어요. 손으로 만지면 차가워요!',
      shape: '정해져 있어요', flow: '흐르지 않아요', feel: '딱딱하고 차가워요'
    },
    water: {
      tag: '💧 물',
      desc: '보통 온도의 물이에요. 물방울들이 자유롭게 움직이며 흐르고, 따르고, 마실 수 있어요.',
      shape: '그릇에 따라 달라요', flow: '흐르고 따를 수 있어요', feel: '축축하고 시원해요'
    },
    steam: {
      tag: '♨️ 수증기',
      desc: '물이 100℃가 되면 수증기가 되어 하늘로 올라가요. 수증기는 눈에 잘 보이지 않고, 아주 뜨거우니 조심해야 해요!',
      shape: '정해져 있지 않아요', flow: '하늘로 올라가요', feel: '눈에 잘 안 보이고 뜨거워요'
    }
  };

  var toastTimer = null;

  function $(id) { return document.getElementById(id); }

  window.YGToast = function (msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 1700);
  };

  /* ── 큰 탭 ── */
  function showTab(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      var on = b.dataset.tab === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('panel-water').classList.toggle('is-active', name === 'water');
    $('panel-diff').classList.toggle('is-active', name === 'diff');
    $('panel-diff').hidden = name !== 'diff';

    if (name === 'water' && window.YGWater) {
      setTimeout(function () { window.YGWater.refit(); }, 60);
    }
    if (name === 'diff' && window.YGDiff) {
      /* 그림이 보이는 순간 크기가 잡히도록 */
      setTimeout(function () { /* svg는 viewBox로 자동 맞춤 */ }, 30);
    }
    try { window.YGSound.play('pop'); } catch (e) {}
  }

  /* ── 물 하위 탭 ── */
  function showSub(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.subtab'), function (b) {
      var on = b.dataset.sub === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('sub-temp').classList.toggle('is-active', name === 'temp');
    $('sub-sink').classList.toggle('is-active', name === 'sink');
    if (name === 'temp' && window.YGWater) setTimeout(function () { window.YGWater.refit(); }, 60);
  }

  /* ── 온도 ── */
  function updateTempUI(t) {
    var state = window.YGWater.state();
    $('tempNum').textContent = Math.round(t);

    var info = INFO[state];
    var tag = info.tag, desc = info.desc;

    if (state === 'water') {
      if (t < 15) {
        tag = '💧 차가운 물';
        desc = '물이 차가워지고 있어요. 아직 얼음은 아니에요. 더 차가워지면 어떻게 될까요?';
      } else if (t > 40 && t < 96) {
        tag = '💧 따뜻한 물';
        desc = '물이 따뜻해지고 있어요. 계속 데우면 100℃에서 수증기로 변해요!';
      }
    }
    $('tempTag').textContent = tag;
    $('tempDesc').textContent = desc;
    $('tempTitle').textContent =
      state === 'ice' ? '얼음이 되었어요' :
      state === 'steam' ? '수증기가 되었어요' : '물이에요';

    $('obsShape').textContent = info.shape;
    $('obsFlow').textContent = info.flow;
    $('obsFeel').textContent = info.feel;

    Array.prototype.forEach.call(document.querySelectorAll('.state-btn'), function (b) {
      var v = Number(b.dataset.temp);
      var on = (state === 'ice' && v === 0) || (state === 'steam' && v === 100) || (state === 'water' && v === 20);
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setTemp(t, fromSlider) {
    var slider = $('tempSlider');
    if (!fromSlider) slider.value = String(t);
    window.YGWater.setTemp(t);
    updateTempUI(t);
  }

  /* ── 소리 · 전체 화면 ── */
  function initSound() {
    var btn = $('muteBtn');
    btn.setAttribute('aria-pressed', window.YGSound.isMuted() ? 'true' : 'false');
    btn.addEventListener('click', function () {
      var m = window.YGSound.setMuted(!window.YGSound.isMuted());
      btn.setAttribute('aria-pressed', m ? 'true' : 'false');
      if (!m) window.YGSound.play('pop');
      window.YGToast(m ? '소리를 껐어요 🔇' : '소리를 켰어요 🔊', 1100);
    });
    var unlock = function () {
      window.YGSound.unlock();
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
  }

  function initFull() {
    $('fullBtn').addEventListener('click', function () {
      var d = document;
      if (!d.fullscreenElement) {
        if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen();
      } else if (d.exitFullscreen) {
        d.exitFullscreen();
      }
    });
  }

  function boot() {
    window.YGWater.init($('waterCanvas'));
    window.YGSink.init();
    window.YGDiff.init();
    updateTempUI(20);

    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () { showTab(b.dataset.tab); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.subtab'), function (b) {
      b.addEventListener('click', function () { showSub(b.dataset.sub); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.state-btn'), function (b) {
      b.addEventListener('click', function () { setTemp(Number(b.dataset.temp)); });
    });

    var slider = $('tempSlider');
    slider.addEventListener('input', function () { setTemp(Number(slider.value), true); });
    slider.addEventListener('change', function () { setTemp(Number(slider.value), true); });

    initSound();
    initFull();

    /* 창 크기가 바뀌면 캔버스 다시 맞춤 */
    window.addEventListener('resize', window.YGWater.refit);
    window.addEventListener('orientationchange', function () {
      setTimeout(window.YGWater.refit, 260);
    });

    /* 첫 인사 */
    setTimeout(function () { window.YGToast('여광 교실 놀이판에 온 것을 환영해요! 🌿', 2300); }, 700);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
