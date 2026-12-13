/* 여광 모바일 교무실 — 지출품의서 (A4 인쇄 · PNG 저장) */
(function (global) {
  'use strict';
  var cfg = global.OA;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function dateKR(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return s || '';
    return m[1] + '년 ' + Number(m[2]) + '월 ' + Number(m[3]) + '일';
  }

  function num(n) {
    n = Math.round(Number(n) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // 금액을 한글로 (일금 사만오천원정)
  function koreanAmount(value) {
    var n = Math.round(Number(value) || 0);
    if (!n) return '';
    var digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
    var small = ['', '십', '백', '천'];
    var big = ['', '만', '억', '조'];
    var out = '';
    var groups = [];
    while (n > 0) { groups.push(n % 10000); n = Math.floor(n / 10000); }
    for (var g = groups.length - 1; g >= 0; g--) {
      var v = groups[g];
      if (!v) continue;
      var part = '';
      var str = String(v);
      for (var i = 0; i < str.length; i++) {
        var d = Number(str.charAt(i));
        if (!d) continue;
        part += digits[d] + small[str.length - 1 - i];
      }
      out += part + big[g];
    }
    return '일금 ' + out + '원정';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function docNo(d) {
    if (d.no) return d.no;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date || '');
    var tail = m ? m[1] + '-' + m[2] + m[3] : todayStr().replace(/-/g, '');
    return '여광-품의-' + tail + '-1';
  }

  function buildSheetHTML(d) {
    var amount = Number(d.amount) || 0;
    var receipt = d.receipt
      ? '<img class="doc-receipt" src="' + esc(d.receipt) + '" alt="영수증 사진">'
      : '<div class="doc-receipt doc-receipt-empty">영수증 사진을 붙여 주세요</div>';

    return '' +
      '<div class="doc">' +
        '<div class="doc-top">' +
          '<div class="doc-brand">' +
            '<strong>' + esc(cfg.school) + '</strong>' +
            '<span>' + esc(cfg.address) + ' · TEL ' + esc(cfg.tel) + '</span>' +
          '</div>' +
          '<table class="doc-approve">' +
            '<tr><th>담당</th><th>원장</th></tr>' +
            '<tr><td></td><td></td></tr>' +
          '</table>' +
        '</div>' +
        '<div class="doc-title">지 출 품 의 서</div>' +
        '<div class="doc-meta">' +
          '<span>문서번호 <b>' + esc(docNo(d)) + '</b></span>' +
          '<span>품의일자 <b>' + esc(d.date || '') + '</b></span>' +
        '</div>' +
        '<table class="doc-table">' +
          '<tr><th>사용부서</th><td>' + esc(d.dept || '') + '</td><th>신청자</th><td>' + esc(d.applicant || '') + '</td></tr>' +
          '<tr><th>품목</th><td colspan="3">' + esc(d.item || '') + '</td></tr>' +
          '<tr><th>금액</th><td>' + (amount ? '₩ ' + num(amount) : '') + '</td><th>결제수단</th><td>' + esc(d.method || '') + '</td></tr>' +
          '<tr><th>금액(한글)</th><td colspan="3">' + esc(koreanAmount(amount)) + '</td></tr>' +
          '<tr><th>사용목적</th><td colspan="3" class="doc-purpose">' + esc(d.purpose || '').replace(/\n/g, '<br>') + '</td></tr>' +
          '<tr><th>비고</th><td colspan="3">' + esc(d.memo || '').replace(/\n/g, '<br>') + '</td></tr>' +
        '</table>' +
        '<div class="doc-receipt-wrap">' +
          '<div class="doc-receipt-label">증빙 (영수증 사진)</div>' +
          receipt +
        '</div>' +
        '<p class="doc-line">위와 같이 지출하고자 품의합니다.</p>' +
        '<div class="doc-sign">' +
          '<div class="doc-date">' + esc(dateKR(d.date)) + '</div>' +
          '<div class="doc-signer">신청자 ' + esc(d.applicant || '') + ' <span class="doc-sign-space">(인)</span></div>' +
          '<div class="doc-to">' + esc(cfg.school) + ' 원장 귀하</div>' +
        '</div>' +
      '</div>';
  }

  function fillPreview(el, d) {
    if (!el) return;
    el.innerHTML = buildSheetHTML(d);
  }

  function print(d) {
    var host = document.getElementById('printSheet');
    if (!host) {
      host = document.createElement('div');
      host.id = 'printSheet';
      document.body.appendChild(host);
    }
    host.innerHTML = buildSheetHTML(d);
    document.body.classList.add('printing');
    var done = function () {
      document.body.classList.remove('printing');
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); }, 80);
  }

  // ── PNG 저장 ─────────────────────────────────────
  function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
    var paragraphs = String(text || '').split('\n');
    var lines = [];
    paragraphs.forEach(function (p) {
      var cur = '';
      for (var i = 0; i < p.length; i++) {
        var test = cur + p.charAt(i);
        if (ctx.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = p.charAt(i);
        } else {
          cur = test;
        }
      }
      lines.push(cur);
    });
    if (maxLines) lines = lines.slice(0, maxLines);
    lines.forEach(function (ln, i) { ctx.fillText(ln, x, y + i * lineH); });
    return y + (lines.length - 1) * lineH;
  }

  function toCanvas(d) {
    var W = 1240, H = 1754;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var F = '"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1f2a22';

    var M = 84;
    // 머리
    ctx.font = '700 30px ' + F;
    ctx.fillText(cfg.school, M, 130);
    ctx.font = '20px ' + F;
    ctx.fillStyle = '#6b6a60';
    ctx.fillText(cfg.address + ' · TEL ' + cfg.tel, M, 168);

    // 결재란
    var bx = W - M - 250, by = 96, bw = 250, bh = 96;
    ctx.strokeStyle = '#3c5344';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.beginPath();
    ctx.moveTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + bh);
    ctx.moveTo(bx, by + 34); ctx.lineTo(bx + bw, by + 34);
    ctx.stroke();
    ctx.fillStyle = '#3c5344';
    ctx.font = '600 20px ' + F;
    ctx.fillText('담당', bx + 46, by + 25);
    ctx.fillText('원장', bx + bw / 2 + 46, by + 25);

    // 제목
    ctx.fillStyle = '#1f2a22';
    ctx.textAlign = 'center';
    ctx.font = '700 50px ' + F;
    ctx.fillText('지 출 품 의 서', W / 2, 300);
    ctx.font = '18px ' + F;
    ctx.fillStyle = '#6b6a60';
    ctx.textAlign = 'right';
    ctx.fillText('문서번호 ' + docNo(d) + '   |   품의일자 ' + (d.date || ''), W - M, 344);
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#c9c2b0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(M, 366); ctx.lineTo(W - M, 366); ctx.stroke();

    // 표
    var ty = 396, th = 62, lw = 220;
    var rows = [
      ['사용부서', d.dept || '', '신청자', d.applicant || ''],
      ['품목', d.item || '', '', ''],
      ['금액', (Number(d.amount) ? '₩ ' + num(d.amount) : ''), '결제수단', d.method || ''],
      ['금액(한글)', koreanAmount(d.amount), '', ''],
      ['사용목적', d.purpose || '', '', ''],
      ['비고', d.memo || '', '', '']
    ];
    var colW = [lw, 300, 160, W - 2 * M - lw - 300 - 160];
    var x0 = M, x1 = M + colW[0], x2 = x1 + colW[1], x3 = x2 + colW[2], x4 = W - M;

    function cellBox(x, y, w, h) { ctx.strokeRect(x, y, w, h); }
    function label(x, y, w, h, t) {
      ctx.fillStyle = '#eef1ea';
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      ctx.fillStyle = '#2f4538';
      ctx.font = '600 21px ' + F;
      ctx.fillText(t, x + 16, y + h / 2 + 8);
    }

    // 1행
    var y = ty;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#5c6b5f';
    ctx.strokeRect(M, y, W - 2 * M, th * 2 + th); // 바깥 (1~3행)

    ctx.font = '21px ' + F;
    label(x0, y, colW[0], th, '사용부서');
    ctx.fillStyle = '#1f2a22';
    ctx.fillText(d.dept || '', x1 + 16, y + th / 2 + 8);
    label(x2, y, colW[2], th, '신청자');
    ctx.fillStyle = '#1f2a22';
    ctx.fillText(d.applicant || '', x3 + 16, y + th / 2 + 8);

    // 2행 품목
    y += th;
    label(x0, y, x4 - x0, th, '품목');
    ctx.fillStyle = '#1f2a22';
    wrapText(ctx, d.item || '', x0 + lw + 16, y + th / 2 + 8, x4 - x1 - 32, 26, 1);

    // 3행 금액 / 결제수단
    y += th;
    label(x0, y, colW[0], th, '금액');
    ctx.fillStyle = '#1f2a22';
    ctx.font = '600 22px ' + F;
    ctx.fillText(Number(d.amount) ? '₩ ' + num(d.amount) : '', x1 + 16, y + th / 2 + 8);
    label(x2, y, colW[2], th, '결제수단');
    ctx.fillStyle = '#1f2a22';
    ctx.font = '21px ' + F;
    ctx.fillText(d.method || '', x3 + 16, y + th / 2 + 8);

    // 한글 금액
    y += th;
    ctx.strokeStyle = '#5c6b5f';
    ctx.strokeRect(M, y, W - 2 * M, th);
    label(x0, y, colW[0], th, '금액(한글)');
    ctx.fillStyle = '#1f2a22';
    ctx.font = '21px ' + F;
    wrapText(ctx, koreanAmount(d.amount), x1 + 16, y + th / 2 + 8, x4 - x1 - 32, 26, 1);

    // 사용목적
    y += th;
    var ph = 132;
    ctx.strokeRect(M, y, W - 2 * M, ph);
    label(x0, y, colW[0], ph, '사용목적');
    ctx.fillStyle = '#1f2a22';
    wrapText(ctx, d.purpose || '', x1 + 16, y + 40, x4 - x1 - 32, 32, 3);

    // 비고
    y += ph;
    ctx.strokeRect(M, y, W - 2 * M, th);
    label(x0, y, colW[0], th, '비고');
    ctx.fillStyle = '#1f2a22';
    ctx.font = '21px ' + F;
    wrapText(ctx, d.memo || '', x1 + 16, y + th / 2 + 8, x4 - x1 - 32, 26, 1);

    // 증빙
    var ry = y + th + 46;
    ctx.fillStyle = '#2f4538';
    ctx.font = '600 21px ' + F;
    ctx.fillText('증빙 (영수증 사진)', M, ry);
    var boxY = ry + 18, boxW = 520, boxH = 420;
    ctx.strokeStyle = '#c9c2b0';
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(M, boxY, boxW, boxH);
    ctx.setLineDash([]);
    if (d.receipt && d.receiptImg) {
      var img = d.receiptImg;
      var scale = Math.min((boxW - 20) / img.width, (boxH - 20) / img.height);
      var iw = img.width * scale, ih = img.height * scale;
      ctx.drawImage(img, M + (boxW - iw) / 2, boxY + (boxH - ih) / 2, iw, ih);
    } else {
      ctx.fillStyle = '#a9a396';
      ctx.font = '20px ' + F;
      ctx.textAlign = 'center';
      ctx.fillText('영수증 사진 없음', M + boxW / 2, boxY + boxH / 2);
      ctx.textAlign = 'left';
    }

    // 서명부
    var sy = boxY + 120;
    ctx.fillStyle = '#1f2a22';
    ctx.font = '24px ' + F;
    ctx.fillText('위와 같이 지출하고자 품의합니다.', M + boxW + 60, sy);
    ctx.textAlign = 'center';
    ctx.font = '24px ' + F;
    ctx.fillText(dateKR(d.date), M + boxW + 60 + 250, sy + 66);
    ctx.font = '23px ' + F;
    ctx.fillText('신청자  ' + (d.applicant || '') + '        (인)', M + boxW + 60 + 250, sy + 126);
    ctx.font = '21px ' + F;
    ctx.fillStyle = '#3c5344';
    ctx.fillText(cfg.school + ' 원장 귀하', M + boxW + 60 + 250, sy + 186);

    // 아래 안내
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8b8578';
    ctx.font = '17px ' + F;
    ctx.fillText('※ 영수증 원본은 증빙 자료로 함께 보관합니다.', M, H - 70);

    return c;
  }

  function toPNG(d) {
    return new Promise(function (resolve, reject) {
      var finish = function () {
        try {
          resolve(toCanvas(d));
        } catch (e) { reject(e); }
      };
      if (d.receipt) {
        var img = new Image();
        img.onload = function () { d.receiptImg = img; finish(); };
        img.onerror = function () { d.receiptImg = null; finish(); };
        img.src = d.receipt;
      } else {
        d.receiptImg = null;
        finish();
      }
    });
  }

  global.OAReciept = {
    todayStr: todayStr,
    fillPreview: fillPreview,
    print: print,
    toPNG: toPNG,
    num: num,
    koreanAmount: koreanAmount,
    buildSheetHTML: buildSheetHTML
  };
})(window);
