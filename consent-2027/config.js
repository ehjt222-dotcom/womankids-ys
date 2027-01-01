/* ===== 우리 어린이집 정보 — 여기만 고치면 학부모용·교사용·인쇄물에 모두 바뀌어요 =====
   따옴표(" ") 안의 글자만 바꾸고, 저장한 뒤 홈페이지를 다시 올려 주세요. */
window.SITE = {
  name:     "국공립 여성의광장어린이집",                          // 어린이집 이름
  phone:    "032-819-6077",                                    // 어린이집 전화번호
  hospital: "인하대병원 ☎ 032-890-2114 (응급실 032-890-2301)",   // 응급 시 가는 지정 의료기관
  sports:   "체육 (추후 확정 안내)",                             // 특별활동 신체
  music:    "음악·오르프 (추후 확정 안내)",                       // 특별활동 음악
  english:  "영어 (추후 확정 안내)",                             // 특별활동 영어

  /* 구글 웹 앱 주소 (https://script.google.com/macros/s/.../exec)
     비어 있으면 연습 모드: 제출해도 그 기기에만 남아요 (연습 비밀번호 1234) */
  scriptUrl: "",
};

/* ----- 여기부터는 고치지 마세요 ----- */
{
  const S = window.SITE, MAP = [["○○어린이집", S.name], ["000-000-0000", S.phone], ["○○병원 ☎ 0000-0000", S.hospital], ["체육 업체명", S.sports], ["음악 업체명", S.music], ["영어 업체명", S.english]];
  S.scriptUrl = String(S.scriptUrl || "").trim();
  S.fill = v => typeof v === "string" ? MAP.reduce((s, [a, b]) => s.split(a).join(b), v)
    : Array.isArray(v) ? v.map(S.fill)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, S.fill(x)])) : v;
  /* 화면에 처음부터 적혀 있는 글자 바꾸기 */
  S.page = () => {
    document.title = S.fill(document.title);
    document.querySelectorAll('meta[name=description]').forEach(m => { m.content = S.fill(m.content); });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? 2 : 1);
    while (w.nextNode()) { const n = w.currentNode, t = S.fill(n.data); if (t !== n.data) n.data = t; }
  };
}
