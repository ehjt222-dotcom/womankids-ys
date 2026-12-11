/* 앱 시작 · 화면 전환 */
(function (global) {
  'use strict';
  var U = global.U, Store = global.Store;
  var $ = U.$;

  var App = {
    mode: 'tablet',
    show: function (m) {
      App.mode = m;
      ['tablet', 'parent', 'admin'].forEach(function (k) {
        var el = $('#screen' + k.charAt(0).toUpperCase() + k.slice(1));
        if (el) el.hidden = (k !== m);
      });
      document.body.setAttribute('data-mode', m);
      window.scrollTo(0, 0);
      if (m === 'parent') {
        document.title = '우리 아이의 책장 · 여광 스마트 도서관';
      } else if (m === 'admin') {
        document.title = '관리 · 여광 스마트 도서관';
        global.Admin.render();
      } else {
        document.title = '여광 스마트 도서관 · 국공립 여성의광장어린이집';
      }
    }
  };
  global.App = App;

  function paintConn(mode) {
    var label = mode === 'cloud' ? '실시간 연결' : mode === 'local' ? '이 기기에서만 저장' : '연결 중';
    U.$$('.conn').forEach(function (c) {
      c.className = 'conn ' + mode;
      c.querySelector('em').textContent = label;
    });
  }

  function boot() {
    var m = new URLSearchParams(location.search).get('mode');
    var mode = (m === 'parent' || m === 'admin') ? m : 'tablet';

    Store.onMode(paintConn);
    Store.start();

    if (mode === 'parent') {
      global.Parent.boot();
      App.show('parent');
    } else {
      global.Tablet.boot();
      global.Admin.boot();
      App.show('tablet');
      // 관리 화면은 주소로 바로 열어도 비밀번호를 먼저 받습니다.
      if (mode === 'admin') global.Admin.open();
    }

    $('#btnAdminOpen') && ($('#btnAdminOpen').onclick = function () { global.Admin.open(); });
    $('#btnAdminClose') && ($('#btnAdminClose').onclick = function () { App.show('tablet'); });
    $('#btnFull') && ($('#btnFull').onclick = U.fullscreen);

    $('#btnHelp') && ($('#btnHelp').onclick = function () {
      U.openModal(
        '<h3 class="m-title">여광 스마트 도서관 사용법</h3>' +
        '<ol class="howto">' +
        '<li><b>반과 친구를 고릅니다.</b> 처음 온 친구는 「처음 온 친구 등록」으로 이름을 넣어요.</li>' +
        '<li><b>책을 고릅니다.</b> 제목·도서코드로 찾거나, 바코드 스캐너로 찍으면 바로 골라져요.</li>' +
        '<li><b>대출하기</b>를 누르면 큰 화면에 「대출 완료!」가 떠요. 반납은 같은 책을 다시 고르고 <b>반납하기</b>를 누르면 돼요.</li>' +
        '<li>학부모님께는 <b>관리 → QR 안내</b>에서 QR 카드를 인쇄해 나눠 주세요. 폰으로 우리 아이 책장과 한 줄 감상을 볼 수 있어요.</li>' +
        '</ol>' +
        '<p class="m-sub">자료는 피클 사무실과 같은 무료 서버에 저장되고, 인터넷이 잠깐 끊기면 이 태블릿에만 저장했다가 다시 연결해요.</p>' +
        '<div class="m-btns"><button class="mini primary" onclick="U.closeModal()">알겠어요</button></div>'
      );
    });

    // 해시로 관리 화면 열기(#admin)
    if (location.hash === '#admin' && mode !== 'admin') global.Admin.open();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
