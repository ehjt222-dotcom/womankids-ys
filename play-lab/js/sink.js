/* 여광 교실 놀이판 · 물에 뜰까? 가라앉을까? */
(function () {
  'use strict';

  var ITEMS = [
    { id: 'leaf',  name: '나뭇잎',  josa: '은', emoji: '🍃', floats: true,
      why: '나뭇잎은 가볍고 넓적해서 물 위에 둥둥 떠요.' },
    { id: 'duck',  name: '고무오리', josa: '는', emoji: '🦆', floats: true,
      why: '고무오리는 속이 비어 있고 가벼워서 떠요.' },
    { id: 'stone', name: '돌멩이',  josa: '는', emoji: '🪨', floats: false,
      why: '돌멩이는 물보다 무거워서 가라앉아요.' },
    { id: 'coin',  name: '동전',    josa: '은', emoji: '🪙', floats: false,
      why: '동전은 쇠로 만들어져 무거워서 가라앉아요.' },
    { id: 'block', name: '나무블록', josa: '은', emoji: '🪵', floats: true,
      why: '나무는 물보다 가벼워서 물 위에 떴어요.' },
    { id: 'spoon', name: '숟가락',  josa: '은', emoji: '🥄', floats: false,
      why: '쇠 숟가락은 무거워서 물 아래로 가라앉아요.' }
  ];

  var solved = {};
  var picked = null;
  var busy = false;
  var el = {};

  function $(id) { return document.getElementById(id); }

  function buildTray() {
    el.tray.innerHTML = '';
    ITEMS.forEach(function (it, i) {
      var b = document.createElement('button');
      b.className = 'item-btn';
      b.type = 'button';
      b.dataset.id = it.id;
      b.innerHTML = '<span class="it-emoji" aria-hidden="true">' + it.emoji + '</span>' +
        '<span class="it-name">' + it.name + '</span>';
      b.setAttribute('aria-label', it.name + ' 물에 넣어 보기');
      b.addEventListener('click', function () { pick(it, b); });
      el.tray.appendChild(b);
    });
  }

  function buildStars() {
    el.stars.innerHTML = '';
    ITEMS.forEach(function (it, i) {
      var s = document.createElement('div');
      s.className = 'star';
      s.dataset.idx = i;
      s.textContent = '★';
      el.stars.appendChild(s);
    });
  }

  function pick(it, btn) {
    if (busy || solved[it.id]) return;
    window.YGSound.play('pop');
    picked = { it: it, btn: btn };
    Array.prototype.forEach.call(el.tray.children, function (c) { c.classList.remove('is-picked'); });
    btn.classList.add('is-picked');

    el.tankItem.textContent = it.emoji;
    el.tankItem.style.top = '-96px';
    el.tankItem.style.left = '50%';
    el.tankItem.classList.remove('bob', 'rest');
    el.msg.textContent = '이건 뜰까요? 가라앉을까요?';
    el.msg.classList.remove('hide');
    el.guessFloat.disabled = false;
    el.guessSink.disabled = false;

    el.rc.className = 'result-card';
    el.rcIco.textContent = it.emoji;
    el.rcTitle.textContent = it.name + it.josa + ' 어떻게 될까요?';
    el.rcFlag.textContent = '';
    el.rcText.textContent = '먼저 생각해 보고, 아래 버튼을 눌러 보세요.';
  }

  function guess(choiceFloat) {
    if (busy || !picked) return;
    busy = true;
    el.guessFloat.disabled = true;
    el.guessSink.disabled = true;
    el.msg.classList.add('hide');

    var it = picked.it;
    var correct = (choiceFloat === it.floats);

    window.YGSound.play('splash');
    splash();

    el.tankItem.style.top = it.floats ? '10%' : 'calc(100% - 108px)';
    el.tankItem.classList.add(it.floats ? 'bob' : 'rest');

    setTimeout(function () {
      window.YGSound.play(it.floats ? 'float' : 'sink');
    }, 420);

    setTimeout(function () {
      window.YGSound.play(correct ? 'correct' : 'wrong');
      showResult(it, correct);
      solved[it.id] = it.floats;
      picked.btn.classList.remove('is-picked');
      picked.btn.classList.add('done');
      picked.btn.disabled = true;
      var mark = document.createElement('span');
      mark.className = 'it-mark ' + (it.floats ? 'up' : 'down');
      mark.textContent = it.floats ? '↑' : '↓';
      picked.btn.appendChild(mark);

      var idx = ITEMS.indexOf(it);
      var st = el.stars.children[idx];
      if (st) st.classList.add('on');
      el.count.textContent = Object.keys(solved).length + ' / ' + ITEMS.length;

      busy = false;
      picked = null;

      if (Object.keys(solved).length === ITEMS.length) {
        setTimeout(allDone, 700);
      }
    }, 950);
  }

  function splash() {
    el.splash.classList.remove('go');
    void el.splash.offsetWidth;
    el.splash.classList.add('go');
  }

  function showResult(it, correct) {
    el.rc.className = 'result-card ' + (correct ? 'ok' : 'no');
    el.rcIco.textContent = it.floats ? '⭕' : '❌';
    el.rcTitle.textContent = it.name + it.josa + ' ' + (it.floats ? '물에 떠요!' : '물에 가라앉아요!');
    el.rcFlag.textContent = correct ? '정답이에요! 👏' : '아쉬워요! 이제 알았지요?';
    el.rcText.textContent = it.why;
  }

  function allDone() {
    window.YGSound.play('fanfare');
    el.rc.className = 'result-card ok';
    el.rcIco.textContent = '🏆';
    el.rcTitle.textContent = '여섯 가지를 모두 알아냈어요!';
    el.rcFlag.textContent = '별 스티커 6개를 다 모았어요!';
    el.rcText.textContent = '가벼운 것은 뜨고, 무거운 것은 가라앉아요. 물에 넣어 보면 알 수 있어요.';
    el.msg.textContent = '모두 알아냈어요! 🏆';
    el.msg.classList.remove('hide');
    if (window.YGToast) window.YGToast('별 스티커 6개를 모두 모았어요! 🌟');
  }

  function reset() {
    solved = {};
    picked = null;
    busy = false;
    buildTray();
    buildStars();
    el.count.textContent = '0 / ' + ITEMS.length;
    el.rc.className = 'result-card';
    el.rcIco.textContent = '🧪';
    el.rcTitle.textContent = '무엇이 뜨고, 무엇이 가라앉을까요?';
    el.rcFlag.textContent = '';
    el.rcText.textContent = '물건을 눌러 물속에 넣어 보면 알 수 있어요.';
    el.tankItem.textContent = '';
    el.tankItem.style.top = '-96px';
    el.guessFloat.disabled = true;
    el.guessSink.disabled = true;
    el.msg.textContent = '물건을 골라 보세요';
    el.msg.classList.remove('hide');
    if (window.YGSound) window.YGSound.play('pop');
  }

  window.YGSink = {
    init: function () {
      el.tray = $('itemTray');
      el.stars = $('stars');
      el.count = $('starCount');
      el.tankItem = $('tankItem');
      el.splash = $('tankSplash');
      el.msg = $('tankMsg');
      el.guessFloat = $('guessFloat');
      el.guessSink = $('guessSink');
      el.rc = $('resultCard');
      el.rcIco = $('rcIco');
      el.rcTitle = $('rcTitle');
      el.rcText = $('rcText');
      $('sinkReset').addEventListener('click', reset);

      /* 결과 카드에 '정답/아쉬움' 한 줄을 끼워 넣습니다 */
      el.rcFlag = document.createElement('div');
      el.rcFlag.className = 'rc-flag';
      el.rcTitle.insertAdjacentElement('afterend', el.rcFlag);

      el.guessFloat.addEventListener('click', function () { guess(true); });
      el.guessSink.addEventListener('click', function () { guess(false); });

      buildTray();
      buildStars();
    }
  };
})();
