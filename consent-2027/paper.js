/* 선생님 확인 페이지 → "서류 모양으로 인쇄"
   학부모님이 온라인으로 낸 답을 2027학년도_개인기록카드서류.hwp 종이 서류 모양(서류마다 A4 한 장)에 채워 넣어요.
   PAPER(아이, 서명그림) → 인쇄용 HTML */
(() => {
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

window.PAPER_CSS = `
@page{size:A4;margin:13mm 14mm}
#paper{display:none;color:#000;font:10pt/1.55 "Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif}
#paper .pg{break-after:page;page-break-after:always;position:relative}
#paper .pg:last-child{break-after:auto;page-break-after:auto}
#paper h1{font:700 17pt/1.3 "Malgun Gothic","맑은 고딕",sans-serif;text-align:center;margin:0 0 4mm;letter-spacing:-.3px}
#paper h1 small{display:block;font-size:10.5pt;font-weight:400;margin-top:1mm}
#paper h2{font-size:11pt;font-weight:700;margin:4mm 0 1.5mm}
#paper h3{font-size:10pt;font-weight:700;margin:3mm 0 1mm}
#paper p{margin:0 0 1.5mm;text-align:justify}
#paper ul,#paper ol{margin:0 0 2mm;padding-left:6mm}
#paper li{margin:0}
#paper table{width:100%;border-collapse:collapse;margin:1.5mm 0 2.5mm;table-layout:fixed}
#paper th,#paper td{border:1px solid #000;padding:1.6mm 2mm;vertical-align:middle;word-break:keep-all;overflow-wrap:anywhere}
#paper th{background:#f2f2f2;font-weight:700;text-align:center}
#paper th.pk{background:#fbe9ec}#paper th.gr{background:#eef5e6}#paper th.bl{background:#e4f0f2}
#paper td.c{text-align:center}
#paper .v{font-weight:700;color:#0a2a8a}
#paper .o{display:inline-block;border:1.5px solid #0a2a8a;border-radius:50%;padding:0 1.6mm;color:#0a2a8a;font-weight:700}
#paper .ck{display:inline-block;max-width:100%;margin-right:3.5mm}
#paper .ck b{font-weight:400}
#paper .ck.on{color:#0a2a8a;font-weight:700}
#paper .agr{text-align:right;margin:1mm 0 3mm}
#paper .small{font-size:8.5pt}
#paper .red{color:#c00}
#paper .box{border:1px solid #000;padding:2mm 3mm;margin:2mm 0}
#paper .ft{margin-top:7mm;text-align:right;line-height:2}
#paper .ft .c{text-align:center;margin-bottom:4mm}
#paper .ft .who{display:inline-block;min-width:62mm;text-align:left}
#paper .sign{display:inline-block;position:relative;min-width:26mm;height:9mm;vertical-align:middle}
#paper .sign img{position:absolute;left:0;top:50%;transform:translateY(-50%);height:15mm;max-width:40mm;object-fit:contain}
/* 부모동의 및 조사서: 서명까지 2장 안에 들어가도록 간격을 줄임 */
#paper .tight{font-size:9.3pt;line-height:1.42}
#paper .tight th,#paper .tight td{padding:1.1mm 2mm}
#paper .tight .small{font-size:8pt}
#paper .tight .agr{margin:.5mm 0 1.5mm}
#paper .tight h2{margin-top:3mm}
#paper .tight .ft{margin-top:3mm;line-height:1.8}
#paper .stamp{position:absolute;top:-2mm;right:0;font-size:8pt;color:#666}
@media print{
  body.printing > *:not(#paper){display:none !important}
  body.printing{background:#fff;margin:0}
  body.printing #paper{display:block}
  #paper th,#paper .o{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;

window.PAPER = (k, sigSrc) => {
  const m = new Map(k.items);
  const g = h => String(m.get(h) ?? "").trim();
  const t = (tag, key) => g(tag + " - " + key);
  const V = v => v ? `<span class="v">${esc(v)}</span>` : "";
  /* 여러 개 고른 답은 ", " 로 이어져 있어요 (보기 글자 안에도 쉼표가 있을 수 있어 통째로 비교) */
  const picked = (v, o) => (", " + v + ", ").includes(", " + o + ", ");
  const box = (on, label) => `<span class="ck${on ? " on" : ""}">${on ? "☑" : "☐"} <b>${esc(label)}</b></span>`;
  const one = (v, opts, show) => opts.map((o, i) => box(v === o, show ? show[i] : o)).join("");
  const many = (v, opts, show) => opts.map((o, i) => box(picked(v, o), show ? show[i] : o)).join("");
  const agree = (v, a = "동의함", b = "동의하지 않음") => `<div class="agr">${box(v === "동의함" || v === "예", a)} ${box(v === "동의하지 않음" || v === "아니요", b)}</div>`;
  const yes = v => `<div class="agr">${box(v === "예", "예")} ${box(v === "아니요", "아니요")}</div>`;
  const circle = (v, opts) => opts.map(o => v === o ? `<span class="o">${esc(o)}</span>` : esc(o)).join(" / ");

  const name = g("아이 이름"), parent = g("보호자1 성명");
  const dm = String(k.first || "").match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  const date = dm ? `${dm[1]}년 &nbsp;${+dm[2]}월 &nbsp;${+dm[3]}일` : "2027년 &nbsp;&nbsp;&nbsp;월 &nbsp;&nbsp;&nbsp;일";
  const sign = sigSrc ? `<span class="sign"><img src="${esc(sigSrc)}" alt="서명"></span>` : `<span class="sign">(인)</span>`;
  const foot = (msg, noChild) => `<div class="ft">${msg ? `<p class="c">${msg}</p>` : ""}<div>${date}</div>
    ${noChild ? "" : `<div><span class="who">아동명 : ${V(name)}</span></div>`}
    <div><span class="who">보호자 : ${V(parent)} &nbsp;${sign}</span></div></div>`;
  const page = (title, body, msg, sub) => `<section class="pg"><h1>${title}${sub ? `<small>${sub}</small>` : ""}</h1>${body}${msg === false ? "" : foot(msg)}</section>`;

  const year = (g("생년월일").match(/(20\d\d)/) || [])[1] || "";
  const age = { "2026": 0, "2025": 1, "2024": 2, "2023": 3 }[year] ?? (year ? 4 : -1);
  const isNew = g("구분").startsWith("신입");
  const pages = [];

  /* 1. 입학신청서 (신입) */
  if (isNew) {
    const T = "입학신청서", fam = t(T, "가족현황"), prev = t(T, "타 어린이집 이용 시기");
    pages.push(page("○○어린이집 입학신청서", `
    <table><colgroup><col style="width:7%"><col style="width:16%"><col><col style="width:13%"><col style="width:9%"><col style="width:16%"><col style="width:13%"></colgroup>
      <tr><th class="pk" rowspan="7">신<br>청<br>인<br><br>보<br>호<br>자</th><th>이름</th><td colspan="2">${V(parent)}</td><th colspan="2">관계</th><td>${V(g("보호자1 관계"))}</td></tr>
      <tr><th>연락처<br>(휴대폰)</th><td colspan="2">${V(g("보호자1 연락처"))}</td><th colspan="2">생년월일</th><td>${V(t(T, "신청인(보호자) 생년월일"))}</td></tr>
      <tr><th>주소</th><td colspan="5">${V(g("주소"))}</td></tr>
      <tr><th>입소영유아의<br>가족현황</th><td colspan="5" class="c">${many(fam, ["부", "모", "조부모", "형제", "기타"])} ${t(T, "가족현황 기타 (몇 명)") ? `( ${V(t(T, "가족현황 기타 (몇 명)"))} )` : ""}</td></tr>
      <tr><th rowspan="3">비상연락</th><th>이름</th><th>관계</th><th colspan="3">전화번호</th></tr>
      <tr><td class="c">${V(g("비상연락처1 이름"))}</td><td class="c">${V(g("비상연락처1 관계"))}</td><td colspan="3" class="c">${V(g("비상연락처1 전화번호"))}</td></tr>
      <tr><td class="c">${V(g("비상연락처2 이름"))}</td><td class="c">${V(g("비상연락처2 관계"))}</td><td colspan="3" class="c">${V(g("비상연락처2 전화번호"))}</td></tr>
      <tr><th class="gr" rowspan="6">대<br>상<br><br>영<br>유<br>아</th><th>이름</th><td>${V(name)}</td><th>성별</th><td colspan="2" class="c">${circle(g("성별"), ["남", "여"])}</td><td rowspan="3" class="c small">사진<br>사진은 원에서 촬영해서 사용하겠습니다.</td></tr>
      <tr><th>생년월일</th><td colspan="4">${V(g("생년월일"))}</td></tr>
      <tr><th>건강상태</th><td colspan="4">${one(t(T, "건강상태"), ["건강 양호", "허약", "질병", "기타"])}</td></tr>
      <tr><th>특이사항</th><td colspan="5">${V(t(T, "특이사항"))}</td></tr>
      <tr><th rowspan="2">타 어린이집<br>이용경력</th><td colspan="5"><b>이용 시기</b> &nbsp;${prev === "이용한 적 없음" ? box(true, "이용한 적 없음") : one(prev, ["만0세부터", "만1세부터", "만2세부터", "만3세부터", "만4세부터"])}</td></tr>
      <tr><td colspan="5"><b>어린이집 유형</b> &nbsp;${one(t(T, "이전 어린이집 유형"), ["가정", "민간", "국공립", "유치원", "기타"])}</td></tr>
    </table>
    <p class="small">※ 주민등록번호는 온라인으로 받지 않았습니다. (원에서 따로 확인)</p>`, "위 영유아가 귀 어린이집에 입소하고자 신청합니다."));

  /* 2. 입소순위 증명서 (신입) */
    const R = "입소순위", cat = t(R, "해당 순위"), rk = t(R, "1순위 해당 항목");
    const c1 = "1순위 (자동연계·취업·다문화·다자녀)", files = t(R, "증빙서류 첨부").split("\n").filter(x => /^https?:/.test(x)).length;
    pages.push(page("입소순위 증명서 제출 안내", `
    <p>영유아보육법 제28조, 동법 시행규칙과 보육사업안내지침에 따라 ○○어린이집은 우선의 대상으로 보육을 제공하도록 입소우선순위가 정해져 있습니다. 어린이집에 입소 신청 시 학부모님께서 선택해 주신 입소우선 순위에 해당하는 증빙서류를 첨부하여 제출하여 주십시오.</p>
    <h2>1. 입소순위 안내</h2>
    <table><colgroup><col style="width:14%"><col></colgroup>
      <tr><th class="bl">1순위</th><td><b>[자동연계]</b> <span class="small">※ ■항목은 자동연계 사항</span><br>${box(picked(rk, "[자동연계] 위 자동연계 항목에 해당"), "아래 자동연계 항목에 해당")}<br>
        <span class="small">■ 국민기초생활보장법 수급자 &nbsp;■ 한부모가족지원법에 의한 보호대상자의 자녀 &nbsp;■ 국민기초생활보장법 차상위계층의 자녀<br>■ 보건복지부령이 정하는 장애등급 이상에 해당하는 자의 자녀 &nbsp;■ 아동복지시설에서 생활 중인 영유아</span><br><br>
        <b>[직접선택]</b><br>${box(picked(rk, "부모가 모두 취업 중인 영유아"), "부모가 모두 취업중인 영유아")}<br>${box(picked(rk, "다문화가족의 영유아"), "다문화가족의 영유아")}<br>
        ${box(picked(rk, "자녀가 3명 이상인 가구 또는 영유아가 2자녀 가구의 영유아"), "자녀가 3명 이상인 가구 또는 영유아가 2자녀가구의 영유아")}<br>
        &nbsp;&nbsp;&nbsp;- 전체 자녀수 : ( ${V(t(R, "전체 자녀 수")) || "&nbsp;&nbsp;&nbsp;"} )명, 영유아 자녀수 : ( ${V(t(R, "영유아 자녀 수")) || "&nbsp;&nbsp;&nbsp;"} )명<br>
        ${box(false, "산업단지 입주기업체 및 지원기관 근로자의 자녀로서 산업단지에 설치된 어린이집을 이용하는 영유아")}</td></tr>
      <tr><th class="bl">2순위</th><td>${box(picked(cat, "2순위 (기타 한부모·조손가족, 입양된 영유아)"), "기타 한부모·조손가족, 입양된 영유아")}</td></tr>
      <tr><th class="bl">3순위</th><td>${box(picked(cat, "3순위 (일반 영유아)"), "일반 영유아")}</td></tr>
    </table>
    <h2>2. 입소순위 증빙서류 안내</h2>
    <p>■ [자동연계] 항목은 서류제출 불필요<br>□ [직접선택] 항목 중 부모님이 체크한 부분에 해당하는 증명서류를 제출합니다.</p>
    <ul class="small"><li>부모가 모두 취업중인 영유아 (부, 모 모두 서류 제출)<br>① 정규직 : 재직증명서(필수)와 4대보험피보험자격증명서 (or 소득세납세증명서 or 근로소득원천징수영수증)<br>② 비정규직 : 근로계약서(필수)와 고용·임금확인서 (or 소득금액증명원) &nbsp;③ 자영업자 : 사업자등록증</li>
      <li>다문화가족의 영유아 : 외국인등록증, 가족관계증명서</li><li>다자녀 3자녀가구, 영유아 2자녀 가정의 영유아 : 가족관계증명서</li></ul>
    <div class="box">온라인으로 첨부한 증빙서류 : ${files ? V(files + "개") + " (구글 드라이브 '입소서류 서명·첨부/첨부서류' 폴더)" : "없음"}${t(R, "증빙서류") ? `<br>${box(true, "위에 첨부하지 못한 증빙서류는 원에 따로 제출하겠습니다.")}` : ""}</div>`,
    "위 영유아가 귀 어린이집에 입소하고자 입소순위서류를 첨부하여 제출합니다."));
  }

  /* 3. 부모동의 및 조사서 */
  {
    const E = "응급·귀가", A = "식품알레르기", hosp = t(E, "긴급 수송 의료기관"), al = t(A, "식품 알레르기 여부");
    const prow = (n, r, p) => `<tr><td class="c">${V(g(n))}</td><td class="c">${V(g(r))}</td><td class="c">${V(g(p))}</td></tr>`;
    pages.push(`<section class="pg tight"><h1>2027학년 부모동의 및 조사서</h1>
    <p>○○어린이집에서는 영유아보육법 및 시행규칙, 사업지침 등에 따라 아래의 내용에 대하여 보호자의 동의를 받아 진행하고자 합니다. 아래 내용을 확인 후 동의 여부를 <b class="red">빠짐없이 체크, 서명</b>해 주시기 바랍니다.</p>
    <h3 style="text-align:center">&lt; 영유아 기본 정보 &gt;</h3>
    <table><colgroup><col style="width:12%"><col style="width:12%"><col><col style="width:14%"><col style="width:24%"></colgroup>
      <tr><th rowspan="2">영유아</th><th>성 명</th><td>${V(name)} &nbsp;( ${circle(g("성별"), ["남", "여"])} )</td><th>혈 액 형</th><td class="c">${V(g("혈액형"))}</td></tr>
      <tr><th>주 소</th><td>${V(g("주소"))}</td><th>생년월일</th><td class="c">${V(g("생년월일"))}</td></tr></table>
    <table><colgroup><col style="width:12%"><col><col><col></colgroup>
      <tr><th rowspan="5">보호자</th><th>성명</th><th>영유아와의 관계</th><th>연락처</th></tr>
      ${prow("보호자1 성명", "보호자1 관계", "보호자1 연락처")}${prow("보호자2 성명", "보호자2 관계", "보호자2 연락처")}${prow("비상연락처1 이름", "비상연락처1 관계", "비상연락처1 전화번호")}${prow("비상연락처2 이름", "비상연락처2 관계", "비상연락처2 전화번호")}</table>
    <p class="small red">*보호자 정보 : 부, 모 연락처와 응급상황 시 부모와 신속하게 연락 되지 않을 경우 연락 가능한 분의 연락처를 기재해주세요.</p>
    <h2>1. 응급처치 및 귀가동의</h2>
    <table><colgroup><col style="width:12%"><col></colgroup><tr><th>구분</th><th>처리 내용</th></tr>
      <tr><th>응급<br>처치</th><td>· 응급상황 발생 시 위의 보호자에게 가장 먼저 연락합니다. 부모님과 신속하게 연락되지 않을 경우에는 위 보호자 정보란의 부모님이 정해주신 연락처로 연락드립니다.<br>
        · 필요 시 119구조대에 연락하여 ${box(hosp.startsWith("기관지정"), "기관지정 의료기관 (○○병원 ☎ 0000-0000)")}이나<br>&nbsp;&nbsp;${box(hosp === "보호자지정 의료기관", "보호자지정 의료기관")}( ${V(t(E, "보호자지정 의료기관 이름")) || "&nbsp;".repeat(16)} )으로 긴급 수송해 주십시오.
        ${agree(t(E, "응급처치 동의"))}</td></tr>
      <tr><th>귀가<br>동의</th><td>· 위 영유아의 귀가 시 위의 보호자에게 인도하여 주십시오.<br>· 정해진 보호자 외 다른 사람에게 인계할 경우 사전에 반드시 연락하겠습니다.<br>
        <span class="small">※우리 어린이집에서는 부모가 희망하더라도 영유아를 <b class="red">성인 보호자 없이 혼자 귀가시키지 않습니다.</b> 다만 보호자가 보육 아동의 13세(중학생) 이상 형제, 자매에게 인계를 희망할 경우에는 예외적으로 가능하며, 이때 인계 후 발생하는 안전사고 등에 책임은 보호자에게 있습니다.</span><br>
        · 등·하원방법 : ${one(t(E, "등·하원 방법"), ["도보", "자가용"])} <span class="small">(통학차량은 운행하지 않습니다)</span><br>
        · 부모 외 인계 보호자 성명 : ${V(t(E, "부모 외 인계 보호자 성명")) || "(필요시 기재)"} &nbsp;&nbsp; 영유아와의 관계 : ${V(t(E, "인계 보호자와 영유아의 관계"))}
        ${agree(t(E, "귀가 동의"))}</td></tr></table>
    <h2>2. 식품 알레르기 조사</h2>
    <p>어린이집 급·간식 제공 시 식품알레르기가 있을 경우, 영유아의 건강에 심각한 문제가 발생할 수 있습니다. 식품에 대한 알레르기 반응이 있을 경우, 해당식품과 대체가능 식품을 알려주시기 바랍니다.</p>
    <table><tr><th>식품 알레르기 여부</th><th>알레르기 유발 식품</th><th>알레르기 증상</th><th>대체가능 식품</th></tr>
      <tr><td>${box(al === "있음", "있음")}<br>${box(al === "없음", "없음")}</td><td>${V(t(A, "알레르기 유발 식품"))}</td>
      <td>${V(t(A, "알레르기 증상"))}<br><span class="small">*최종 발현 시점</span> ${V(t(A, "최종 발현 시점"))}<br><span class="small">*구체적 증상</span> ${V(t(A, "구체적 증상"))}</td><td>${V(t(A, "대체 가능 식품"))}</td></tr></table>
    <p class="small">*알레르기를 유발하는 대표적인 식품(예): 난류, 우유, 메밀, 땅콩, 대두, 밀, 고등어, 게, 새우, 돼지고기, 복숭아, 토마토, 아황산염 등<br>*현재 식품 알레르기 증상이 없으나 이후 증상이 발생할 경우, 반드시 어린이집으로 관련 내용을 알려주시기 바랍니다.</p>
    <h2 style="break-before:page;page-break-before:always">3. 개인정보활용</h2>
    <p>「개인정보 보호법」에 의거 귀하의 개인정보에 관해 아래와 같이 '수집·이용 및 제3자 제공'에 동의를 얻고자 합니다. 다음의 사항을 충분히 읽어 보신 후, 동의 여부를 체크하여 주시기 바랍니다.</p>
    <h3>1) 개인정보의 수집 및 이용</h3>
    <table><tr><th>수집·이용하려는 개인정보의 항목</th><th>개인정보의 수집·이용 목적</th><th>개인정보 이용기간 및 보유기간</th></tr>
      <tr><td>영유아 및 부모의 이름, 생년월일, 주소, 전화번호, 건강검진정보, 사진 등</td><td>영유아 보육활동, 건강관리, 가정과의 연계, 긴급한 상황 시 대처</td><td>1년간 보관, 이후 폐기<br>(영유아 퇴소 시 즉시 폐기)</td></tr></table>
    ${agree(t("개인정보활용", "1) 개인정보의 수집 및 이용"))}
    <h3>2) 개인정보의 제3자 제공</h3>
    <table><tr><th>개인정보를 제공받는 자</th><th>제공하는 개인정보의 항목</th><th>제공받는 자의 이용목적</th><th>제공받는 자의 이용기간 및 보유기간</th></tr>
      <tr><td>CCTV 영상 확인 요청자</td><td>CCTV 영상</td><td>영유아의 사고 시 발생 상황 파악</td><td>영상을 확인하는 기간<br><span class="small">(보조매체로 인해 영상을 보관할 경우 영상 저장 시, 보유기간을 정함)</span></td></tr></table>
    ${agree(t("개인정보활용", "2) 개인정보의 제3자 제공"))}
    <h2>4. 통합보육 및 가정학습기간 동의</h2>
    <p>1) 본 어린이집은 일요일과 법정공휴일에 휴원하며, 5월 1일 '근로자의 날'에도 휴원합니다.<br>
    2) 매주 토요일 07:30~15:00 토요보육을 운영합니다. (평일 07:30~19:30)<br>
    3) 임시 대체공휴일은 「공휴일에 관한 법률」 및 「관공서의 공휴일에 관한 규정」에 의거 어린이집은 원칙적으로 해당 일에 운영하지 않습니다.<br>
    4) 가정학습기간(하계·동계 등)과 새 학기 준비기간은 원 연간 일정에 따라 운영하며, 기간과 통합보육 운영 계획은 사전에 가정통신문으로 안내합니다. 교직원 연수 및 연차(장기 연차 포함) 사용, 새 학기 준비기간에는 원내 보조교사 및 관내 대체교사 배치 혹은 통합보육을 실시합니다.</p>
    ${agree(g("통합보육"))}
    <h2>5. 어린이집 운영내용 확인 및 협조사항</h2>
    <p>신입 및 재원아 학부모 오리엔테이션을 통해 안내 드린 어린이집 운영과 관련된 부모님들의 협조 사항에 대해 충분히 이해하고 공감해 주시리라 생각합니다. 아래의 내용은 우리 자녀들의 건강하고 안전하게 어린이집 생활을 하는데 기본이 되는 사항이오니 부모님들의 적극적인 협조와 이해 부탁드립니다.</p>
    <ol class="small"><li>신입원아 적응프로그램</li><li>어린이집의 개방(참관)원칙 및 인계규정</li><li>감염병 질환의 예방과 관리대책</li><li>아프거나 다친 영유아에 대한 처리 절차(환아처리지침, 상해유형에 따른 응급처치 등)</li><li>부모동의 및 조사서 작성 안내(귀가동의, 응급처치동의, 식품알레르기 관련, 개인정보활용 등)</li><li>상해, 화재, 배상보험 가입 안내</li><li>안전사고 발생 시 어린이집이 갖는 책임한계에 관한 규정</li><li>부모 수요조사 실시 및 어린이집 운영계획 안내 (연장반 운영 포함)</li><li>보육교직원 윤리강령(아동학대 예방지침 포함)</li></ol>
    <div class="agr">${box(!!t("운영내용 확인", "확인"), "위 운영내용과 협조사항을 확인했습니다.")}</div>
    <p class="small">※ 문의사항이 있는 경우에는 ○○어린이집 (☎ 000-000-0000)으로 연락주시기 바랍니다.</p>
    ${foot()}</section>`);
  }

  /* 4. 수요조사서 */
  {
    const S = "수요조사", fee = t(S, "보육료 자격");
    pages.push(page("2027학년 어린이집 운영계획 수립을 위한 수요조사서", `
    <p>안녕하십니까?<br>우리 어린이집에서는 2027년 어린이집 운영계획 수립을 위한 수요조사를 실시합니다. 이를 바탕으로 우리 어린이집 운영계획을 수립하여 어린이집 운영에 부모님들의 의사를 최대한 반영하고자 합니다. 조사 결과에 따라 기본보육반은 더욱 효율적으로 운영될 수 있도록 하고, 연장반은 부모님이 가장 많이 희망하는 시간대를 중심으로 운영시간을 결정하여 운영될 예정입니다.</p>
    <table><colgroup><col style="width:20%"><col><col></colgroup>
      <tr><th rowspan="3">보육료자격</th><th>원아이름</th><th>부모확인</th></tr>
      <tr><td class="c">${V(name)}</td><td class="c">${V(parent)}</td></tr>
      <tr><td colspan="2" class="c">${one(fee, ["기본보육 해당", "연장보육 해당"], ["기본보육해당", "연장보육해당"])}</td></tr>
      <tr><th rowspan="2">희망<br>보육시간대</th><th colspan="2">평균 등·하원 시간</th></tr>
      <tr><td colspan="2" class="c">등원 ${V(t(S, "평균 등원 시간")) || "&nbsp;".repeat(8)} &nbsp;~&nbsp; 하원 ${V(t(S, "평균 하원 시간")) || "&nbsp;".repeat(8)}<br>
        <span class="small">※ 어린이집 운영시간은 평일 07:30~19:30(토요보육 07:30~15:00)입니다. 기본보육은 09:00~16:00이며 오전 통합보육 07:30~09:00 내에서, 연장보육은 16:00~19:30 내에서 희망하는 보육 시간을 적어 주세요.</span></td></tr></table>`,
    "위와 같이 어린이집 운영계획 수립을 위한 수요조사서를 제출합니다."));
  }

  /* 5. 기타필요경비 동의서 — 금액은 아직 협의 중이라 금액 칸은 모두 "추후 확정 안내"로 인쇄해요 */
  {
    const F = "필요경비", ox = v => v === "동의함" || v === "신청(O)" ? `<span class="o">O</span>` : v === "동의하지 않음" || v === "신청 안 함(X)" ? `<span class="o">X</span>` : "";
    const TBD = `추후 확정 안내<br><span class="small">(협의 중)</span>`;
    /* 우리 원 특별활동 8종 — [이름, 대상 반, 출생연도] (index.html의 ACTS와 같은 내용) */
    const ACTS = [
      ["오감", "새싹·나무", ["2025", "2024"]],
      ["체육", "전 연령", ["2026", "2025", "2024", "2023", "2022", "2021"]],
      ["영어", "나무·꽃잎·열매", ["2024", "2023", "2022", "2021"]],
      ["키즈발레", "새싹·나무", ["2025", "2024"]],
      ["키즈댄스", "꽃잎·열매", ["2023", "2022", "2021"]],
      ["창의력블럭", "꽃잎·열매", ["2023", "2022", "2021"]],
      ["오르프", "꽃잎", ["2023"]],
      ["피아노", "열매", ["2022", "2021"]],
    ];
    const myActs = ACTS.filter(a => a[2].includes(year));
    const big = age > 0;
    const cls = { 0: "씨앗반", 1: "새싹반", 2: "나무반", 3: "꽃잎반", 4: "열매반" }[age] || "";
    const target = age < 0 ? "" : `${cls} (만 ${age === 4 ? "4·5" : age}세${year ? ` · ${year}년생` : ""})`;
    pages.push(page("2027학년 ○○어린이집 기타필요경비 동의서", `
    <p>우리 ○○어린이집은 금년도 고시된 필요경비 항목과 수납 상한액에 위배되지 않는 범위에서 아래와 같은 프로그램을 운영하여 아이들의 연령별 맞춤 프로그램을 운영하고자 합니다.</p>
    <p style="text-align:right">대상 : ${V(target)}</p>
    <table><colgroup><col style="width:15%"><col style="width:13%"><col><col style="width:8%"><col style="width:15%"><col style="width:11%"></colgroup>
      <tr><th>항 목</th><th>시·군<br>수납상한액</th><th>필요경비 사용가능한 내역<br>(종류/횟수/과목별 금액)</th><th>수납<br>주기</th><th>어린이집<br>실제 수납액</th><th>동의여부<br>(O/X)</th></tr>
      <tr><th>입학준비금</th><td class="c">${TBD}</td><td>상해보험료, 피복류 구입비<br><span class="small">(가방, 체육복, 도시락, 명찰, 전자출결태그 등)</span></td><td class="c">연</td><td class="c">${TBD}</td><td class="c">${ox(t(F, "입학준비금 (상해보험료·피복류구입비)"))}</td></tr>
      <tr><th rowspan="${myActs.length + 1}">특별활동비</th><td class="c" rowspan="${myActs.length + 1}">${TBD}</td><td>특별활동 강사 인건비, 특별활동 교재교구 구입비 (주 1회)<br><span class="small">특별활동 8종: 오감(새싹·나무), 체육(전 연령), 영어(나무·꽃잎·열매), 키즈발레(새싹·나무), 키즈댄스(꽃잎·열매), 창의력블럭(꽃잎·열매), 오르프(꽃잎), 피아노(열매) · 특화수업: 승마·스케이트(열매반)</span></td><td class="c" rowspan="${myActs.length + 1}">월</td><td class="c">${TBD}</td><th class="small">신청여부<br>(O/X)</th></tr>
      ${myActs.map(([n, who]) => `<tr><td>${n} (${who})</td><td class="c">${TBD}</td><td class="c">${ox(t(F, `특별활동 신청 – ${n} (${who})`))}</td></tr>`).join("")}
      ${big ? `<tr><th>현장학습비</th><td class="c">${TBD}</td><td>현장학습비, 현장학습 체험비, 버스대절</td><td class="c">분기</td><td class="c">${TBD}</td><td class="c">${ox(t(F, "현장학습비"))}</td></tr>` : ""}
      <tr><th>부모부담행사비</th><td class="c">${TBD}</td><td>입학, 졸업, 연말, 생일, 재롱잔치 등 각종 행사, 앨범, 의류 대여비, 참여수업 등</td><td class="c">연</td><td class="c">${TBD}</td><td class="c">${ox(t(F, "부모부담행사비"))}</td></tr>
      ${big ? `<tr><th>지자체<br>특성화 비용</th><td class="c">${TBD}</td><td>보육교사에 의한 통상적인 연령별 보육 프로그램에 포함되지 않는 별도의 프로그램 활동에 필요한 개인에게 귀속되는 개인용 교재·교구비</td><td class="c">월</td><td class="c">${TBD}</td><td class="c">${ox(t(F, "지자체 특성화 비용"))}</td></tr>` : ""}
    </table>
    <p class="small">※ 2027학년도 기타필요경비·특별활동비 금액과 시·군 수납 상한액은 원에서 협의 중이며, 확정되는 대로 안내합니다.<br>참고(2027년 1월 현재 납부 기준, 2027학년도 확정 금액 아님): 기타필요경비 씨앗·새싹반 57,000원 / 나무·꽃잎·열매반 97,000원 · 특별활동비 새싹반 41,000원 / 나무·꽃잎반 71,000원</p>
    <p>O 입학준비금은 입학 후 1월 이상 경과자는 반환하지 않음.<br>O ○○어린이집에서 실시하는 각종 교육 활동을 위한 필요경비 및 특별활동비를 위의 범위 내에서 실시하며 그에 따른 비용은 수익자 부담을 원칙으로 하며 분기별 혹은 매월 납부함.<br>O 특별활동 미 신청 시 별도의 자체적으로 대체 프로그램을 마련합니다.</p>`,
    "위 사항에 대해 동의 (신청) 합니다"));
  }

  /* 7. 개인정보수집·이용 및 초상권 */
  {
    const v = t("전자문서·초상권", "동의 (위의 사항에 따라 초상권 사용에 동의하며 그 권리를 귀 기관에 위임합니다)");
    pages.push(page("2027학년 개인정보수집·이용 및 초상권 사용 동의서", `
    <p>안녕하세요. ○○어린이집 학부모님<br>개인정보보호법에 관한 법률 시행으로 어린이집에서 사용하는 영유아와 학부모의 개인정보에 대해 이용목적과 보유기간을 알리고, 정보주체가 명확하게 인지할 수 있도록 동의를 받도록 하고 있습니다. 수집 항목들에 대한 정보 이용 동의를 거부할 권리가 있음을 함께 알려드리며, 아래 수집항목은 안내된 이용목적 이외의 용도로 활용되지 않으며, 보유기간 이후 자동 삭제됨을 알려드립니다.</p>
    <h2 style="text-align:center">개인정보 수집ㆍ이용 및 제3자 제공 동의서</h2>
    <p>선진화된 어린이집 운영, 보육에 집중하기 위한 업무간소화, 전자출결기록 관리 등을 위하여 본 어린이집은 전자문서시스템을 시범 도입하여 사용하고 있습니다. 이에 영유아보육법, 공공기록물 관리에 관한 법률에 따라 개인정보가 포함된 어린이집 문서를 관계법령에 따라 전자적인 방법으로 보관하기 위하여 다음과 같이 아동 및 학부모님의 개인정보를 수집하고 위수탁 처리를 위한 동의를 얻고자 합니다.</p>
    <h3>■ 개인정보 수집 및 이용 동의</h3>
    <table><tr><th>항목</th><th>수집목적</th><th>보유기간</th></tr><tr><td>아동번호 및 성명, 생년월일, 학부모님 성명, 연락처</td><td>관계 법령에 따른 어린이집 문서 보존</td><td>5년 (퇴소 후 관계 법령에 따른 문서별 보존기간까지)</td></tr></table>
    <h3>■ 개인정보 제3자(수탁사) 제공 동의</h3>
    <table><tr><th>제공받는 기관</th><th>제공목적</th><th>제공하는 항목</th><th>보유기간</th></tr><tr><td>민간업체<br>(전자문서 수탁사)</td><td>어린이집 문서의 전자적인 보존 및 관리를 위한 위수탁 처리</td><td>아동: 성명/아동번호/생년월일, 보호자: 성명/연락처</td><td>5년 (퇴소 후 관계 법령에 따른 문서별 보존기간까지)</td></tr></table>
    <h3>■ 초상권 사용 동의서</h3>
    <ul><li>목적 : 어린이집 내 활동, 놀이모습 사례공유 및 교육 자료로 활용, 어린이집 활동 안내 목적</li><li>촬영범위 : 보육과정 운영 및 놀이장면</li><li>활용범위 : 포털사이트, 블로그, 인스타그램 등재 및 어린이집 소식, 어린이집 안내 매체에 사용</li><li>기타사항 : 영리목적으로 사용되지 않으며 현장적용을 위한 사례공유 및 교육자료 활용 이외의 다른 목적으로 사용되지 않음을 다시 한 번 알려드립니다.</li></ul>
    <p class="small">※ 학부모님들께서는 위의 개인정보 수집ㆍ이용 및 초상권 사용에 대한 동의를 거부할 권리가 있습니다. 다만, 동의를 거부하신 경우, 아동에 대한 기록, 문서 보존, 업무연락 및 출결 처리 관련하여 여러 제약이 있을 수 있습니다.</p>
    <p style="text-align:center;margin-top:3mm">위의 사항에 따라 초상권 사용에 동의하며 그 권리를 귀 기관에 위임합니다.</p>
    <div class="agr" style="text-align:center">${box(v === "동의함", "동의")} ${box(v === "동의하지 않음", "비동의")}</div>`));
  }

  /* 8. 키즈노트 자동전자출결 */
  {
    const K = "키즈노트 전자출결";
    pages.push(page("2027학년 개인정보 수집·이용 및 제3자 제공 동의서", `
    <p>어린이집 아동의 안심 등·하원 알림서비스(자동전자출결)의 원활한 수행을 위하여 다음과 같이 아동 개인정보의 수집과 위탁, 수탁 처리를 위한 제3자 제공 동의를 얻고자 합니다.</p>
    <h3>□ 개인정보 수집·이용 동의</h3>
    <table><tr><th>항목</th><th>수집목적</th><th>보유기간</th></tr><tr><td>아동의 등하원 시 위치정보</td><td>위치기반 아동 출결정보 처리</td><td>퇴소 시까지</td></tr></table>
    <p class="small">※ 위의 개인정보 수집·이용에 대한 동의를 거부할 권리가 있습니다. 그러나 동의를 거부할 경우 원활한 출결 처리를 할 수 없어 등하원 처리에 제한을 받을 수 있습니다.</p>
    <table style="width:70%;margin-left:auto"><tr><th>개인정보 수집·이용 동의</th><td class="c">${box(t(K, "개인정보 수집·이용 동의") === "예", "예")} ${box(t(K, "개인정보 수집·이용 동의") === "아니요", "아니요")}</td></tr></table>
    <h3>□ 개인정보 제3자(수탁사) 제공 동의</h3>
    <table><tr><th>제공받는 기관</th><th>제공목적</th><th>제공하는 항목</th><th>보유기간</th></tr><tr><td>민간업체 (수탁사)</td><td>아동 출결정보 처리를 위한 위·수탁</td><td>아동번호, 이름, 생년월일</td><td>퇴소 시까지</td></tr></table>
    <p class="small">※ 위의 개인정보 수집·이용에 대한 동의를 거부할 권리가 있습니다. 그러나 동의를 거부할 경우 아동의 전자출결 처리에 제한을 받을 수 있습니다.</p>
    <table style="width:70%;margin-left:auto"><tr><th>개인정보 제3자 제공 동의</th><td class="c">${box(t(K, "개인정보 제3자(수탁사) 제공 동의") === "예", "예")} ${box(t(K, "개인정보 제3자(수탁사) 제공 동의") === "아니요", "아니요")}</td></tr></table>`,
    "", "안심 등·하원 알림서비스(키즈노트-자동전자출결)"));
  }

  /* 9. CCTV */
  pages.push(page("2027학년 CCTV 관리 안내 및 관리대응 매뉴얼", `<div class="small">
    <p><b>▣ 설치목적</b><br>어린이집 내 영유아와 보육교직원의 안전 및 보호, 안전사고예방, 시설물 안전관리, 범죄예방, 증거확보 등을 하기 위하여 설치됨.</p>
    <p><b>▣ 보호원칙</b><br>아동학대 방지 등 영유아의 안전과 보육교사의 권리 보호 및 어린이집의 보안을 위하여 최소한의 영상정보만을 적법하고 정당하게 수집하고, 목적 외의 용도로 활용하지 아니함. 영유아 및 보육 교직원 등 정보 주체의 사생활 침해를 최소화하는 방법으로 영상정보를 처리함.</p>
    <p><b>▣ CCTV 성능 및 촬영시간</b><br>1. CCTV 성능 : HD급(100만 화소) &nbsp;2. CCTV 촬영 : 일과 중 촬영 &nbsp;3. CCTV 정보보유기간 : 60일<br>4. CCTV 저장 : 100만 화소 이상(1,280X720), 초당 10프레임<br>5. 영상자료의 저장장치 또는 기기 : 영상장치 본체에 있는 DVR &nbsp;6. 영상정보를 열람할 수 있는 장소 : 원장실<br>7. 영상정보의 삭제 주기 : 60일 경과 시 자동 삭제</p>
    <p><b>▣ 촬영시간 및 보유시간 삭제</b> : 자동촬영 후 60일 저장. 60일 후부터 1일째 영상기록 저장분 자동 삭제.</p>
    <p><b>▣ 열람요청 사유</b><br>1. 보호자가 자신의 자녀가 학대 또는 안전사고로 신체적, 정신적 피해를 입었다고 요청하는 경우 (의사소견서 제출필수)<br>2. 관계공무원이 영유아의 안전업무 수행을 위해 요청 또는 아동보호전문기관, 안전공제회가 어린이집과 관련된 아동학대사건, 안전사고의 조사 및 처리와 관련하여 공문서 등으로 요청하는 경우<br>3. 범죄수사, 법원의 재판업무수행에 필요한 경우</p>
    <p><b>▣ 영상정보의 열람거부</b><br>1. 개인영상정보의 보관기간이 경과하여 파기된 경우<br>2. 어린이집 운영위원장이 피해의 정도, 사생활침해 등 제반사항을 고려하여 열람을 거부하는 것이 영유아의 이익에 부합된다고 판단하는 경우<br>
    [열람 시 필요서류] 1. 열람요청 시 작성해야 할 서류 : "CCTV 영상물 요청서" 2. 어린이집이 작성해야 할 서류 : CCTV 영상자료 열람 등 요청에 대한 결정통지서 3. 열람을 위한 준비물 : 정당한 열람권 확인을 위한 주민등록증, 가족 관계 증명서, 신분증 등<br>
    [열람 시 주의사항] 1. 어린이집 CCTV 열람자는 비밀유지의 의무가 있습니다. 2. 영상자료를 열람한 후 알게 된 영상 속의 내용을 제3자에게 누설하거나 부당한 목적으로 사용하여서는 안되며, 사용할 경우 개인정보보호법 위반으로 처벌받을 수도 있습니다.</p></div>
    <hr style="border:0;border-top:1px dashed #000;margin:4mm 0">
    <h2 style="text-align:center">CCTV 열람자 준수 서약서</h2>
    <p>본 어린이집에 설치된 CCTV를 열람 후부터 본인의 자녀 이외의 타 아동에 관한 내용의 발설은 하지 않으며, 제3자에게 유포 및 공유 등 사적 내용의 공개는 하지 않겠습니다. 상기 서약의 위배된 사항 발생으로 인한 기관 및 타인의 명예훼손, 재산권 침해, 초상권 침해, 사생활 침해, 음성권 침해, 성명권 침해 등에 대한 모든 법적 책임을 질 것을 서약합니다. (CCTV열람 시 작성요망)</p>
    <div class="agr">${box(!!t("CCTV", "확인"), "CCTV 관리 안내를 확인했습니다.")}</div>`));

  /* 10. 안전사고 책임한계 */
  pages.push(page("2027학년 안전사고에 대한 보육시설의 책임한계", `
    <p style="margin-top:6mm">1. ○○어린이집 아이들은 어린이집 입소 시 알레르기나 부작용, 기타 건강상의 유의점이 있는 영유아는 반드시 교사에게 알려주시기 바랍니다.</p><br>
    <p>2. 본 어린이집은 영유아의 안전사고에 만전을 기하며 모든 원아들은 입소와 동시에 유아교육기관 종합 보험에 가입됩니다. (어린이집 안전공제회 가입) 만일 사고가 발생하였을 때에는 필요한 응급처치를 즉각 취하여 보호자에게 즉시 연락합니다.</p><br>
    <p>3. 보험의 종류 및 보상범위<br>&nbsp;&nbsp;○○어린이집은 안전사고로 인한 상해·배상 책임보험 가입 기관임을 알려 드립니다.</p>
    <p style="text-align:center;margin-top:14mm">${box(!!t("안전사고 책임한계", "확인"), "○○어린이집의 보험 가입 내역을 확인하였습니다.")}</p>`));

  /* 11. 무단결석 */
  {
    const M = "무단결석", yn = key => `${box(t(M, key) === "예", "예")} ${box(t(M, key) === "아니요", "아니오")}`;
    pages.push(page("2027학년 아동의 안전한 보호와 양육을 위한 보호자 동의서", `
    <p>아동학대는 모든 영역에서 아동의 안전을 위해 보다 적극적인 노력을 기울여야 함을 보여주고 있습니다. 우리 어린이집은 아동 안전을 위한 범정부대책으로 마련한 유치원·어린이집 아동학대 조기발견 및 관리·대응 매뉴얼에 따라 무단결석에 대한 관리와 대응을 강화하고자 합니다.</p>
    <p>&nbsp;근거 : 아동복지법, 아동학대범죄의 처벌 등에 관한 특례법</p>
    <p>♣ 보호자님, 아동 결석은 반드시 사전에 알려 주시기 바랍니다. 결석 시 사전에 어린이집으로 연락하지 않거나 보호자와 연락이 되지 않는 경우, 무단결석으로 간주하여 다음과 같은 절차를 진행하겠습니다.</p>
    <table class="small"><tr><th>1일</th><th colspan="3">2일 (전화 연락이 되지 않는 경우)</th></tr><tr><td class="c">전화 연락 → 필요할 경우 아동과 통화</td><td class="c">가정방문</td><td class="c">→</td><td class="c">가정방문 결과에 따라 아동보호전문기관 상담 또는 112 신고</td></tr></table>
    <p class="small">1. 1일차에는 담임교사가 가정으로 전화 연락을 실시합니다.<br>2. 2일차에도 연락이 되지 않을 경우에는 유관 기관과 협조하여 가정방문을 실시합니다.<br>3. 가정방문 결과 아동과 연락이 되지 않거나 소재 안전이 확인되지 않는 경우 아동학대가 의심되는 경우로 판단하여 아동보호전문기관 상담 또는 수사기관(112)에 신고합니다.</p>
    <h2 style="text-align:center">무단결석 시 정보제공 및 가정방문 동의서</h2>
    <table class="small"><colgroup><col style="width:16%"><col><col style="width:27%"></colgroup>
      <tr><th rowspan="2">정보제공<br>동의</th><td>1. 수집이용목적 : 아동 소재ㆍ안전 파악<br>2. 수집항목 : 아동명, 학급명, 성별, 생년월일, 주소, 전화번호, 보호자명<br>3. 이용 및 보유기간 : 해당 업무 종료 시까지<br>4. 동의를 거부할 수 있으며 동의 거부시 무단결석 아동의 소재ㆍ안전 파악에 제한이 있을 수 있습니다.</td><td class="c">개인정보 수집 동의<br>${yn("개인정보 수집 동의")}</td></tr>
      <tr><td>1. 제공받는 자 : 읍면동주민자치센터, 아동보호전문기관, 수사기관<br>2. 제공받는 자의 이용 목적 : 아동 소재ㆍ안전 파악<br>3. 제공하는 항목 : 수집항목과 일치<br>4. 제공받는 자의 보유이용기간 : 해당 업무 종료 시까지<br>5. 동의를 거부할 수 있으며 동의 거부 시 무단결석 아동의 소재ㆍ안전 파악에 제한이 있을 수 있습니다.</td><td class="c">개인정보 제3자 제공 동의<br>${yn("개인정보 제3자 제공 동의")}</td></tr>
      <tr><th>가정방문<br>동의</th><td>1. 이용목적 : 아동 소재ㆍ안전 파악<br>2. 동의를 거부할 수 있으며 동의 거부 시 무단결석 아동의 소재ㆍ안전 파악에 제한이 있을 수 있습니다.</td><td class="c">가정 방문 동의<br>${yn("가정방문 동의")}</td></tr></table>`));
  }

  /* 12. 미세먼지 */
  {
    const v = t("미세먼지", "해당 사항"), hi = v.startsWith("미세먼지 민감군"), lo = v.startsWith("일반");
    pages.push(page("2027학년 미세먼지 고위험군 및 민감군 조사서", `
    <p>요즘 미세먼지로 인한 대기 오염의 심각성에 대해 관심이 높아지고 있습니다. 이에 고농도 미세먼지 발생 또는 발생이 우려되는 경우 영유아, 건강 취약계층을 보호하기 위해 단계별 농도 예보로 기관별 활동 방향을 구체적으로 규정함으로써 체계적이고 신속하게 대응하여 건강상 영향을 최소화하기 위해 노력하고 있습니다.</p>
    <h3>▣ 미세먼지 예보제 및 예보 내용 / 대처방안</h3>
    <table class="small"><colgroup><col style="width:17%"><col style="width:13%"><col><col><col><col></colgroup>
      <tr><th colspan="2">등 급(㎍/㎥)</th><th>좋음</th><th>보통</th><th>나쁨</th><th>매우나쁨</th></tr>
      <tr><th rowspan="2">예보물질</th><th>미세먼지<br>(PM10)</th><td class="c">0～30</td><td class="c">31～80</td><td class="c">81～150</td><td class="c">151 이상</td></tr>
      <tr><th>미세먼지<br>(PM2.5)</th><td class="c">0～15</td><td class="c">16～50</td><td class="c">51～100</td><td class="c">101 이상</td></tr>
      <tr><th rowspan="2">대처방안</th><th>민감군 및<br>고위험군</th><td class="c">-</td><td>실외활동 시 특별히 행동에 제약 받을 필요는 없지만, 건강상태에 따라 유의하여 활동함.</td><td>실외활동 제한함.(실내활동대체)<br>천식환자-흡입기 사용<br>창문 닫기(공기청정기 가동)<br>개인위생 철저히 관리</td><td>실외활동 제한함.(실내활동대체)<br>천식환자-흡입기 사용, 창문 닫기, 개인위생 철저히 관리<br>실외활동 시 의사 상의 및 조치<br>보호자연락(조기하원조치)</td></tr>
      <tr><th>일반인</th><td class="c">-</td><td class="c">-</td><td colspan="2">장시간 또는 무리한 실외활동 제한함. 특히 눈이 아픈 증상이 있거나, 기침이나 목의 통증으로 불편한 사람은 실외 활동 등을 피해야함.</td></tr></table>
    <p class="small">※민감군 및 고위험군이란? 영유아, 어린이, 노인, 임신부, 천식 및 폐질환자 심장 질환 등을 말합니다.</p>
    <p>미세먼지 취약계층 민감군 및 고위험군(천식, 알레르기, 호흡기 질환 등) 영유아의 부모님께서는 아래의 조사서를 작성하셔서 제출하여 주시기 바랍니다.</p>
    <p style="text-align:center"><b>*미세먼지 취약계층 민감군 및 고위험군 대상자 수요 조사*</b></p>
    <table style="width:80%;margin:2mm auto"><tr><th>미세먼지 민감군 및 고위험군<br>(천식, 알러지, 호흡기질환등)</th><th>일반(해당사항 없음)</th></tr><tr><td class="c" style="height:12mm">${hi ? `<span class="o">O</span>` : ""}</td><td class="c">${lo ? `<span class="o">O</span>` : ""}</td></tr></table>
    <p class="small">▣ 시·도별 미세먼지 농도 등은 '전국 대기오염도 실시간 공개시스템'(에어코리아, www.airkorea.or.kr), 모바일 앱(우리동네 대기질) 등을 통해서 확인해주세요.<br>▣ 실외 활동이 잦은 우리 아이들을 위해 가방 앞주머니에 "영유아용 황사 마스크"를 구비해 주세요.</p>`));
  }

  /* 13. 외부음식 */
  pages.push(page("2027학년 외부음식제공 관련 동의서", `
    <div class="small"><p><b>&lt;관련 법령&gt;</b><br><b>&lt;영유아보육법&gt;</b> 제33조(급식 관리): 어린이집의 원장은 영유아에게 보건복지부령으로 정하는 바에 따라 균형 있고 위생적이며 안전한 급식을 하여야 한다.</p>
    <p><b>&lt;영유아보육법 시행규칙&gt;</b> 제34조(급식 관리): 법 제33조에 따른 급식 관리의 기준은 별표8 제3호 나목과 같다.</p>
    <p><b>&lt;별표8 어린이집의 운영기준&gt;</b> (제23조, 제34조 및 제34조의2 관련) 제3호(안전·급식 및 위생관리) 나목 (급식관리)<br>3) 원장 등은 영유아에 대한 급식을 어린이집에서 직접 조리하여 제공하여야 한다. 다만, 공공 기관이나 사회복지관 안에 설치된 어린이집 경우에는 같은 건물에 조리실을 사용하여 급식을 제공할 수 있고, 현장학습 등의 사유로 어린이집에서 직접 조리하여 제공하기 어려운 경우에는 학부모의 동의를 거치는 등 보건복지부장관이 정하는 절차에 따라 직접 조리하여 제공하지 않을 수 있다.</p></div>
    <p style="margin-top:4mm">위 법령과 관련하여 어린이집은 아래와 같은 부득이한 경우에는 외부음식(김밥, 도시락 등)을 제공할 수 있습니다. 이에 동의하여 주시기 바랍니다.</p>
    <p style="text-align:center">---아 래---</p>
    <p>◉ 사전에 계획 및 안내된 현장학습 또는 어린이집 행사<br>◉ 감염병 등의 비상 상황으로 인한 어린이집 일시 이용제한 또는 폐쇄 등으로 식자재 주문 및 공급에 차질이 생겼을 경우<br>◉ 제공된 급식이 원인으로 추정되는 식중독 등의 문제가 발생하여 식사를 중단하고 전량 폐기한 후 식사 대체품을 제공하는 경우<br>◉ 상수도, 가스, 전기 등의 공급에 문제가 발생한 경우 또는 조리실에서 사용하는 시설 등의 고장으로 조리가 어려운 경우<br>◉ 조리원의 급작스러운 부상이나 응급을 요하는 질병으로 인해 조리 중단 사태 발생한 경우<br>◉ 기타 조리원 부재 및 조리실의 문제로 조리 및 급식제공이 불가능한 경우</p>
    <p style="text-align:center;margin-top:5mm">위 사항에 해당하는 경우 외부음식 제공에 대해 동의합니다.</p>
    <div class="agr" style="text-align:center">${box(t("외부음식", "위 사항에 해당하는 경우 외부음식 제공") === "동의함", "동의함")} ${box(t("외부음식", "위 사항에 해당하는 경우 외부음식 제공") === "동의하지 않음", "동의하지 않음")}</div>`));

  /* 14. 연장보육 (연장보육 해당일 때) */
  if (t("수요조사", "보육료 자격") === "연장보육 해당") {
    const X = "연장보육 신청", files = t(X, "증빙서류 첨부").split("\n").filter(x => /^https?:/.test(x)).length;
    const row = (h, key, opts, show) => `<tr><th>${h}</th><td>${many(t(X, key), opts, show)}</td></tr>`;
    pages.push(page("2027학년 연장보육 이용 신청서<small>(어린이집 제출용)</small>", `
    <table><tr><th style="width:18%">성 명</th><td>${V(name)}</td><th style="width:18%">생년월일</th><td>${V(g("생년월일"))}</td></tr></table>
    <h3>1. 다음 사유 중 해당하는 항목에 ☑ 표기해 주십시오.</h3>
    <table><colgroup><col style="width:18%"><col></colgroup>
      ${row("취업", "취업", ["임금근로자 (주 15시간 이상)", "단시간근로자 (주 15시간 미만)", "자영업자/특수형태근로자", "농어업인", "예술인", "무급가족종사자"], ["임금근로자(주 15시간 이상)", "단시간근로자(주 15시간 미만)", "자영업자/특수형태근로자", "농어업인", "예술인", "무급가족종사자"])}
      ${row("구직·학업", "구직·학업", ["구직/취업준비", "학업"])}
      ${row("가정", "가정", ["다자녀", "한부모가족", "조손가족", "다문화가정", "저소득층"])}
      ${row("장애·건강", "장애·건강", ["장애", "장기요양/산정특례", "입원/간병", "임신/유산"])}
      ${row("장기부재", "장기부재", ["군복무", "복역"])}
      <tr><th>기타</th><td>${box(picked(t(X, "해당 사유 분류"), "기타"), "기타")} ${V(t(X, "기타 사유"))}</td></tr></table>
    <h3>2. 예상되는 하원 시간에 ☑ 표기해 주십시오.</h3>
    <p>${one(t(X, "예상 하원 시간"), ["17:00~17:30", "17:30~18:00", "18:00~18:30", "18:30~19:00", "19:00~19:30"], ["17:00～17:30", "17:30～18:00", "18:00～18:30", "18:30～19:00", "19:00～19:30"])}</p>
    <h3>3. 주의사항</h3>
    <p class="small">○ 17시 이후에 월 10시간 미만 연장보육을 이용하고자 할 때에는 기본보육의 이용을 권고합니다.<br>○ 보호자가 연장보육을 이용하고자 할 경우에는 어린이집과의 상담 하에 입소 및 연장보육 이용 여부를 결정한 후 읍면동 주민센터 또는 복지로(online.bokjiro.go.kr)를 통하여 연장보육 자격을 신청하고 시·군·구에서 연장보육 자격을 책정하여야 합니다.<br>○ 보호자가 연장보육 이용을 중단하고자 할 경우에는 어린이집에 이용중단을 신청하여야 합니다.<br>○ 어린이집에서 퇴소하고 가정양육수당 등 다른 보육서비스의 지원을 받고자 할 경우에는 읍면동 주민센터 또는 복지로(online.bokjiro.go.kr)를 통하여 지원 자격의 변경을 신청하여야 합니다.<br>○ 거짓이나 그 밖의 부정한 방법으로 보육료 또는 보조금을 지원받거나 타인으로 하여금 지원을 받게 한 자는 「영유아보육법」 및 관계법령에 따라 환수처분 및 형사처벌의 대상이 될 수 있습니다.</p>
    ${files ? `<p class="small">온라인으로 첨부한 증빙서류 : ${V(files + "개")} (구글 드라이브)</p>` : ""}`,
    "위와 같이 연장보육 이용을 신청합니다."));
  }

  /* 15. 부모님 서약서 */
  pages.push(page("2027학년 부모님 서약서", `
    <p style="margin-top:4mm">본인의 자녀가 ○○어린이집에 다니는 동안 귀 기관의 교육 방침에 동의하고 제반 행사에 적극 협조할 것이며, 운영 규칙을 준수할 것을 서약합니다.</p>
    <p style="text-align:center;margin:3mm 0">- 다 음 -</p>
    <h3>1. 보육료 납부</h3><p>♥ 아이행복카드 결제 : 매월 15일 이후 보육료 결제 안내를 하여 드립니다.<br>♥ 기타 필요경비도 보육료와 같이 결제합니다.</p>
    <h3>2. 어린이집 운영 안내</h3><ul><li>자녀들의 교육 활동 참여와 급, 간식 제공에 지장을 초래하지 않도록 오전 9시 30분까지는 등원할 수 있도록 협조를 부탁드립니다.</li><li>지각이나 결석 시에는 미리 어린이집으로 연락해주세요</li><li>등, 하원 시에는 부모님이 교사에게 직접 영유아를 인계, 인수하시고 귀가 동의서 상의 아동 인수자가 아닌 경우에는 (부모 이외의 보호자가 하원 지도 할 경우) 미리 교사에게 연락하여 주세요.</li><li>입소와 퇴소 시에는 원장 및 담임교사와 사전 면담을 최소 한 달 전에 해주세요.</li><li>매주 토요일 오전 7시 30분부터 오후 3시까지 토요보육을 운영하며, 평일은 오전 7시 30분부터 오후 7시 30분까지 운영합니다.</li><li>일요일과 공휴일, 대체 공휴일은 휴원합니다.</li><li>어린이집에서 실시하는 행사에 부모님께서 적극 참여해 주세요.</li><li>연락처 변경 시에는 즉시 담임교사에게 알려주시기 바랍니다.</li></ul>
    <h3>3. 영유아 사고 시 발생하는 책임 한계 안내문</h3><ul><li>작성하신 투약의뢰서에 따라 투약한 결과에 대한 책임은 어린이집에서 지지 않습니다.</li><li>전염병에 감염되었을 경우, 나을 때까지 등원을 하지 않으며 등원 시에는 의사 소견서를 반드시 어린이집에 제출합니다.</li><li>귀가 이후 학원에서 다친 사고는 어린이집에서 책임을 지지 않습니다.</li><li>인솔자가 없는 경우에는 원아를 귀가시킬 수 없습니다.</li><li>어린이집 보육 중에 일어나는 사고는 가입한 영유아 상해보험 및 배상책임보험 약관에 따라 치료 및 배상을 합니다.</li></ul>
    <div class="agr">${box(!!t("부모님 서약서", "서약"), "위 내용을 확인하고 서약합니다.")}</div>`));

  /* 16. 부모교육 수요조사 */
  {
    const B = "부모교육 수요조사", O = (key, o) => picked(t(B, key), o) ? `<span class="o">O</span>` : "";
    const tr = (head, opts, rows) => `<table class="small"><tr><th style="width:17%">구분</th>${(head || opts).map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(([lab, key]) => `<tr><th>${lab}</th>${opts.map(o => `<td class="c" style="height:9mm">${O(key, o)}</td>`).join("")}</tr>`).join("")}</table>`;
    pages.push(page("2027학년 부모교육 및 부모참여활동 수요조사", `
    <p>우리 어린이집은 부모님의 양육 능력 증진 및 부모님과 함께하는 열린 어린이집을 위해 다양한 부모참여 활동 및 부모 교육을 실시하고 있습니다. 이에 모든 부모님들의 참여를 위한 수요 조사를 실시 하고자 합니다. 수요조사를 반영하여 부모 참여활동 및 부모 교육의 내용과 방법, 참여 시간을 조율하고자 하니 아래의 내용을 잘 읽어 보신 후, 체크하여 어린이집으로 회신하여 주시면 감사하겠습니다.</p>
    <h3>1. 내 용</h3>
    ${tr(["애착,기질,<br>자녀양육태도", "상호작용", "발달이해<br>(뇌 교육)", "인성, 안전교육", "기타"], ["애착, 기질, 자녀양육태도", "상호작용", "발달이해(뇌 교육)", "인성, 안전교육", "기타"], [["부모교육", "부모교육 희망 내용"]])}
    ${tr(["재능기부", "자원봉사 및<br>도우미", "수업, 급식 보조", "행사 및<br>견학지원", "지역사회<br>연계활동", "기타"], ["재능기부", "자원봉사 및 도우미", "수업, 급식 보조", "행사 및 견학지원", "지역사회연계활동", "기타"], [["부모참여활동", "부모참여활동 희망 내용"]])}
    <h3>2. 유형 및 방법</h3>
    ${tr(null, ["강연/세미나", "비대면", "소그룹", "대그룹", "기타"], [["부모교육", "부모교육 유형 및 방법"]])}
    <h3>3. 시간</h3>
    ${tr(null, ["평일(오전)", "평일(오후)", "평일(야간)", "주말", "기타"], [["부모교육", "부모교육 희망 시간"], ["부모참여활동", "부모참여활동 희망 시간"]])}
    <h3>4. 기타 의견이 있으면 자유롭게 기술해 주세요</h3>
    <div class="box" style="min-height:18mm;white-space:pre-line">${V(t(B, "기타 의견"))}</div>`, "", "(부모님과 함께 하는 열린어린이집)"));
  }

  return SITE.fill(pages.join(""));
};
})();
