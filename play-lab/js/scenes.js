/* 여광 교실 놀이판 · 그림 두 편
   같은 그림을 양쪽에 그리고, 오른쪽 그림에만 5군데 변화를 줍니다.
   변화 좌표(diff.cx/cy)는 그림 좌표계(900×600) 기준입니다. */
(function () {
  'use strict';

  /* ══════════════════════════════════════════
     1단계 · 민화 「까치와 호랑이」
     ══════════════════════════════════════════ */
  function minhwa() {
    return '' +
'<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="민화 까치와 호랑이 그림">' +
'<defs>' +
  '<linearGradient id="mA-sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#FCF3DE"/><stop offset="1" stop-color="#F4E3C2"/>' +
  '</linearGradient>' +
  '<radialGradient id="mA-sun" cx="0.42" cy="0.4" r="0.62">' +
    '<stop offset="0" stop-color="#F0A171"/><stop offset="0.7" stop-color="#E08454"/><stop offset="1" stop-color="#D9754A"/>' +
  '</radialGradient>' +
  '<pattern id="mA-dots" width="24" height="24" patternUnits="userSpaceOnUse">' +
    '<circle cx="4" cy="4" r="1.2" fill="#C8A473" opacity="0.16"/>' +
    '<circle cx="16" cy="15" r="0.9" fill="#C8A473" opacity="0.13"/>' +
  '</pattern>' +
'</defs>' +

/* 종이 바탕 */
'<rect width="900" height="600" fill="url(#mA-sky)"/>' +
'<rect width="900" height="600" fill="url(#mA-dots)"/>' +

/* 멀리 산 */
'<path d="M0 352 L118 246 L228 342 L332 258 L424 344 L548 248 L664 348 L782 266 L900 350 L900 600 L0 600Z" fill="#C0D0BC" opacity="0.9"/>' +
'<path d="M0 386 L152 306 L292 384 L432 312 L562 386 L702 314 L832 384 L900 352 L900 600 L0 600Z" fill="#A4BCA6"/>' +
'<path d="M0 388 L152 320 L292 392 L432 326 L562 392 L702 328 L832 392 L900 362 L900 600 L0 600Z" fill="#8FAE96" opacity="0.35"/>' +
'<rect x="0" y="364" width="900" height="40" fill="#FBF1DC" opacity="0.42"/>' +

/* 해 */
'<circle cx="148" cy="132" r="64" fill="#E08454" opacity="0.18"/>' +
'<circle cx="148" cy="132" r="52" fill="url(#mA-sun)"/>' +
'<circle cx="148" cy="132" r="40" fill="none" stroke="#F7C9A6" stroke-width="2.5" opacity="0.55"/>' +

/* 해 옆 구름 — 다섯 번째 다른 곳 후보(오른쪽에서 사라짐) */
'<g id="dA4">' +
  '<ellipse cx="226" cy="118" rx="28" ry="15" fill="#FFFBF0"/>' +
  '<ellipse cx="252" cy="106" rx="22" ry="14" fill="#FFFAEC"/>' +
  '<ellipse cx="278" cy="120" rx="24" ry="13" fill="#FFFBF0"/>' +
  '<ellipse cx="252" cy="126" rx="34" ry="9" fill="#FFFBF0"/>' +
'</g>' +

/* 땅 */
'<path d="M0 468 Q120 450 240 464 Q382 482 522 460 Q684 440 900 468 L900 600 L0 600Z" fill="#DCC9A2"/>' +
'<path d="M0 514 Q200 496 382 512 Q604 532 900 506 L900 600 L0 600Z" fill="#CDB78C" opacity="0.8"/>' +

/* 소나무 */
'<g id="mA-tree">' +
  '<ellipse cx="752" cy="502" rx="96" ry="13" fill="#C4AC82" opacity="0.6"/>' +
  '<path d="M742 500 C756 432 724 376 742 320 C754 286 746 252 738 214" stroke="#95683F" stroke-width="28" stroke-linecap="round" fill="none"/>' +
  '<path d="M744 498 C757 436 727 382 745 330" stroke="#B3825A" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.5"/>' +
  '<path d="M738 372 C702 352 668 344 642 348" stroke="#95683F" stroke-width="14" stroke-linecap="round" fill="none"/>' +
  '<path d="M744 302 C790 288 816 274 834 258" stroke="#95683F" stroke-width="12" stroke-linecap="round" fill="none"/>' +
  '<g fill="#6C8F5E">' +
    '<ellipse cx="640" cy="338" rx="50" ry="25"/>' +
    '<ellipse cx="698" cy="356" rx="38" ry="19" opacity="0.9"/>' +
    '<ellipse cx="738" cy="206" rx="48" ry="26"/>' +
    '<ellipse cx="790" cy="236" rx="44" ry="23"/>' +
    '<ellipse cx="852" cy="252" rx="38" ry="20"/>' +
    '<ellipse cx="742" cy="252" rx="40" ry="21" opacity="0.92"/>' +
  '</g>' +
  '<g fill="#54794A" opacity="0.5">' +
    '<ellipse cx="632" cy="346" rx="28" ry="11"/>' +
    '<ellipse cx="742" cy="216" rx="26" ry="10"/>' +
    '<ellipse cx="852" cy="256" rx="20" ry="8"/>' +
  '</g>' +
  '<g fill="#D9C79E" opacity="0.75">' +
    '<circle cx="716" cy="200" r="4"/><circle cx="762" cy="214" r="3.4"/>' +
    '<circle cx="800" cy="246" r="3.6"/><circle cx="666" cy="334" r="3.4"/>' +
    '<circle cx="860" cy="258" r="3"/>' +
  '</g>' +
'</g>' +

/* 까치 — 꼬리 색이 다른 곳(첫 번째) */
'<g id="mA-magpie">' +
  '<path id="dA1" d="M820 214 C852 222 876 240 890 260 C864 256 838 244 814 228 Z" fill="#39648F"/>' +
  '<ellipse cx="806" cy="208" rx="31" ry="21" fill="#2E3840" transform="rotate(-12 806 208)"/>' +
  '<ellipse cx="793" cy="218" rx="17" ry="12" fill="#F6EFE2" opacity="0.92"/>' +
  '<circle cx="781" cy="192" r="16" fill="#2E3840"/>' +
  '<path d="M766 194 L749 199 L766 206 Z" fill="#E0A03F"/>' +
  '<circle cx="777" cy="189" r="3.2" fill="#FFFFFF"/>' +
  '<path d="M800 226 L797 238 M810 226 L813 238" stroke="#7B5B3E" stroke-width="3" stroke-linecap="round"/>' +
'</g>' +

/* 호랑이 */
'<g id="mA-tiger">' +
  /* 꼬리 */
  '<path d="M470 466 C534 456 566 408 588 344 C596 320 606 302 620 292" stroke="#E39E58" stroke-width="28" stroke-linecap="round" fill="none"/>' +
  '<path d="M470 466 C534 456 566 408 588 344" stroke="#EFB274" stroke-width="9" stroke-linecap="round" fill="none" opacity="0.45"/>' +
  '<circle cx="622" cy="290" r="15" fill="#3A2E28"/>' +
  /* 몸통 */
  '<ellipse cx="330" cy="424" rx="158" ry="96" fill="#EDAA63"/>' +
  '<ellipse cx="352" cy="440" rx="118" ry="62" fill="#F4BA7B" opacity="0.55"/>' +
  /* 몸통 줄무늬 */
  '<g stroke="#3A2E28" stroke-width="13" stroke-linecap="round" fill="none" opacity="0.9">' +
    '<path d="M414 356 C432 392 430 428 414 458"/>' +
    '<path d="M456 372 C474 404 472 438 456 464"/>' +
    '<path d="M250 490 C268 500 292 502 312 496"/>' +
  '</g>' +
  /* 앞발 */
  '<ellipse cx="282" cy="518" rx="48" ry="27" fill="#F4B877"/>' +
  '<ellipse cx="392" cy="518" rx="48" ry="27" fill="#F4B877"/>' +
  '<g stroke="#D99456" stroke-width="4" stroke-linecap="round">' +
    '<path d="M266 530 v6 M282 532 v6 M298 530 v6"/>' +
    '<path d="M376 530 v6 M392 532 v6 M408 530 v6"/>' +
  '</g>' +
  /* 귀 */
  '<circle cx="186" cy="256" r="31" fill="#EDAA63"/>' +
  '<circle cx="190" cy="258" r="17" fill="#F7C5A6"/>' +
  '<circle cx="306" cy="250" r="31" fill="#EDAA63"/>' +
  '<circle cx="302" cy="252" r="17" fill="#F7C5A6"/>' +
  /* 얼굴 */
  '<ellipse cx="246" cy="322" rx="86" ry="78" fill="#F4B877"/>' +
  '<path d="M204 268 C226 258 268 258 290 268" stroke="#E29E5E" stroke-width="5" fill="none" opacity="0.55"/>' +
  /* 이마 무늬 */
  '<g stroke="#3A2E28" stroke-width="9" stroke-linecap="round" fill="none">' +
    '<path d="M246 252 v26"/>' +
    '<path d="M222 278 h20"/><path d="M250 278 h20"/>' +
  '</g>' +
  /* 눈 */
  '<ellipse cx="212" cy="312" rx="19" ry="16" fill="#FFFDF6"/>' +
  '<ellipse cx="280" cy="312" rx="19" ry="16" fill="#FFFDF6"/>' +
  '<circle cx="214" cy="313" r="9" fill="#33231C"/>' +
  '<circle cx="282" cy="313" r="9" fill="#33231C"/>' +
  '<circle cx="217" cy="309" r="3.4" fill="#FFFFFF"/>' +
  '<circle cx="285" cy="309" r="3.4" fill="#FFFFFF"/>' +
  /* 입 주변 */
  '<ellipse cx="246" cy="372" rx="48" ry="32" fill="#FFF6E7"/>' +
  '<path d="M246 344 C238 344 232 350 232 356 C232 362 238 366 246 366 C254 366 260 362 260 356 C260 350 254 344 246 344Z" fill="#8A4B34"/>' +
  '<path d="M246 366 v9" stroke="#8A4B34" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M246 375 C240 386 228 388 222 381" stroke="#8A4B34" stroke-width="4" stroke-linecap="round" fill="none"/>' +
  '<path d="M246 375 C252 386 264 388 270 381" stroke="#8A4B34" stroke-width="4" stroke-linecap="round" fill="none"/>' +
  '<ellipse cx="246" cy="390" rx="10" ry="7" fill="#EE8D8D"/>' +
  '<ellipse cx="196" cy="352" rx="17" ry="10" fill="#F6A9A0" opacity="0.5"/>' +
  '<ellipse cx="296" cy="352" rx="17" ry="10" fill="#F6A9A0" opacity="0.5"/>' +
  /* 수염 — 가운데 하나가 오른쪽에서 사라짐(두 번째) */
  '<g stroke="#7A5A40" stroke-width="4" stroke-linecap="round">' +
    '<path d="M200 350 L146 340"/>' +
    '<path id="dA2" d="M198 360 L142 360"/>' +
    '<path d="M200 370 L148 380"/>' +
    '<path d="M292 350 L346 340"/>' +
    '<path d="M294 360 L350 360"/>' +
    '<path d="M292 370 L344 380"/>' +
  '</g>' +
'</g>' +

/* 모란꽃 — 오른쪽에 한 송이 더(세 번째) */
'<g>' +
  '<path d="M132 522 C120 546 108 562 96 574" stroke="#6C8F5E" stroke-width="7" stroke-linecap="round" fill="none"/>' +
  '<ellipse cx="108" cy="540" rx="20" ry="9" fill="#6C8F5E" transform="rotate(-30 108 540)"/>' +
  '<circle cx="132" cy="498" r="30" fill="#F0A29B"/>' +
  '<circle cx="160" cy="492" r="24" fill="#F7C3BB"/>' +
  '<circle cx="106" cy="490" r="22" fill="#EFC0A2"/>' +
  '<circle cx="132" cy="482" r="20" fill="#F8D3C9"/>' +
  '<circle cx="133" cy="497" r="11" fill="#F7D97A"/>' +
'</g>' +
'<g id="dA5" style="opacity:0">' +
  '<path d="M222 528 C230 548 238 562 246 574" stroke="#6C8F5E" stroke-width="6" stroke-linecap="round" fill="none"/>' +
  '<circle cx="214" cy="520" r="21" fill="#F2AFA6"/>' +
  '<circle cx="234" cy="516" r="16" fill="#F8CDC4"/>' +
  '<circle cx="214" cy="518" r="8" fill="#F7D97A"/>' +
'</g>' +

/* 나비 — 오른쪽에만(네 번째) */
'<g id="dA3" style="opacity:0">' +
  '<ellipse cx="546" cy="170" rx="21" ry="15" fill="#E9A8B8" transform="rotate(-22 546 170)"/>' +
  '<ellipse cx="576" cy="170" rx="21" ry="15" fill="#E9A8B8" transform="rotate(22 576 170)"/>' +
  '<ellipse cx="550" cy="192" rx="14" ry="10" fill="#F4CBD4" transform="rotate(-14 550 192)"/>' +
  '<ellipse cx="572" cy="192" rx="14" ry="10" fill="#F4CBD4" transform="rotate(14 572 192)"/>' +
  '<path d="M561 162 v36" stroke="#6B4B37" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M561 164 l-9 -12 M561 164 l9 -12" stroke="#6B4B37" stroke-width="3" stroke-linecap="round"/>' +
'</g>' +

/* 바위와 풀 */
'<g>' +
  '<ellipse cx="470" cy="540" rx="46" ry="22" fill="#BCB5A0"/>' +
  '<ellipse cx="470" cy="534" rx="42" ry="18" fill="#CBC5B1"/>' +
  '<ellipse cx="610" cy="556" rx="36" ry="17" fill="#BCB5A0"/>' +
  '<g stroke="#7C9B62" stroke-width="4" stroke-linecap="round" fill="none">' +
    '<path d="M520 520 q6 -22 18 -30"/><path d="M532 522 q10 -18 24 -22"/>' +
    '<path d="M676 520 q-6 -22 -18 -28"/><path d="M664 522 q-10 -18 -24 -20"/>' +
    '<path d="M60 560 q6 -20 16 -26"/><path d="M74 562 q10 -16 22 -18"/>' +
  '</g>' +
'</g>' +

/* 액자 테두리 */
'<rect x="9" y="9" width="882" height="582" fill="none" stroke="#B98A55" stroke-width="8" opacity="0.5"/>' +
'<rect x="23" y="23" width="854" height="554" fill="none" stroke="#C99E6C" stroke-width="2" opacity="0.45"/>' +
'</svg>';
  }

  /* ══════════════════════════════════════════
     2단계 · 숲속 소풍
     ══════════════════════════════════════════ */
  function picnic() {
    return '' +
'<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="숲속 소풍 그림">' +
'<defs>' +
  '<linearGradient id="mB-sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#CFEDF8"/><stop offset="0.72" stop-color="#EDF8F4"/><stop offset="1" stop-color="#F8FBF0"/>' +
  '</linearGradient>' +
  '<pattern id="mB-check" width="52" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">' +
    '<rect width="52" height="52" fill="#FFF4E2"/>' +
    '<rect width="26" height="26" fill="#F6C9AE"/>' +
    '<rect x="26" y="26" width="26" height="26" fill="#F6C9AE"/>' +
  '</pattern>' +
'</defs>' +

'<rect width="900" height="600" fill="url(#mB-sky)"/>' +

/* 해 */
'<g>' +
  '<circle cx="778" cy="104" r="46" fill="#FFD98E"/>' +
  '<circle cx="778" cy="104" r="36" fill="#FFE3A8"/>' +
  '<g stroke="#FFD98E" stroke-width="6" stroke-linecap="round" opacity="0.8">' +
    '<path d="M778 40 v-14"/><path d="M778 168 v14"/><path d="M714 104 h-14"/><path d="M842 104 h14"/>' +
    '<path d="M733 59 l-10 -10"/><path d="M823 149 l10 10"/><path d="M823 59 l10 -10"/><path d="M733 149 l-10 10"/>' +
  '</g>' +
'</g>' +

/* 구름 1 */
'<g fill="#FFFFFF" opacity="0.95">' +
  '<ellipse cx="196" cy="112" rx="42" ry="22"/>' +
  '<ellipse cx="236" cy="98" rx="30" ry="20"/>' +
  '<ellipse cx="270" cy="114" rx="32" ry="18"/>' +
  '<ellipse cx="234" cy="124" rx="48" ry="12"/>' +
'</g>' +
/* 구름 2 — 오른쪽에서 사라짐(두 번째) */
'<g id="dB2" fill="#FFFFFF" opacity="0.9">' +
  '<ellipse cx="492" cy="92" rx="36" ry="19"/>' +
  '<ellipse cx="524" cy="80" rx="26" ry="17"/>' +
  '<ellipse cx="552" cy="94" rx="28" ry="16"/>' +
  '<ellipse cx="522" cy="102" rx="42" ry="10"/>' +
'</g>' +

/* 언덕 */
'<path d="M0 372 Q150 296 330 352 Q510 408 690 344 Q800 306 900 346 L900 600 L0 600Z" fill="#C3E2AE"/>' +
'<path d="M0 436 Q200 386 396 432 Q620 482 900 424 L900 600 L0 600Z" fill="#A6D194"/>' +
'<path d="M0 520 Q240 498 460 516 Q700 536 900 508 L900 600 L0 600Z" fill="#8FC47F"/>' +

/* 왼쪽 큰 나무 */
'<g id="mB-treeL">' +
  '<ellipse cx="152" cy="512" rx="86" ry="15" fill="#7FAE70" opacity="0.45"/>' +
  '<path d="M146 512 C154 452 140 392 148 340" stroke="#8A6544" stroke-width="26" stroke-linecap="round" fill="none"/>' +
  '<path d="M148 420 C112 400 92 382 78 358" stroke="#8A6544" stroke-width="12" stroke-linecap="round" fill="none"/>' +
  '<g fill="#6FA766">' +
    '<circle cx="150" cy="286" r="66"/>' +
    '<circle cx="96" cy="322" r="46"/>' +
    '<circle cx="204" cy="318" r="48"/>' +
    '<circle cx="150" cy="352" r="44"/>' +
  '</g>' +
  '<g fill="#84BA78">' +
    '<circle cx="130" cy="264" r="30"/>' +
    '<circle cx="182" cy="296" r="24"/>' +
    '<circle cx="106" cy="304" r="20"/>' +
  '</g>' +
  '<g fill="#5F9757" opacity="0.5">' +
    '<circle cx="166" cy="342" r="26"/><circle cx="92" cy="338" r="18"/>' +
  '</g>' +
'</g>' +

/* 새 — 오른쪽에서 사라짐(네 번째) */
'<g id="dB4">' +
  '<ellipse cx="196" cy="214" rx="17" ry="12" fill="#E07A5F"/>' +
  '<circle cx="208" cy="202" r="10" fill="#E07A5F"/>' +
  '<path d="M216 202 l12 4 -12 5 z" fill="#F2B14E"/>' +
  '<circle cx="211" cy="200" r="2" fill="#FFF"/>' +
  '<path d="M182 216 l-14 -8 12 12 z" fill="#C8644C"/>' +
  '<path d="M194 226 l-2 7 M202 226 l2 7" stroke="#B4783F" stroke-width="2.4" stroke-linecap="round"/>' +
'</g>' +

/* 오른쪽 나무 */
'<g id="mB-treeR">' +
  '<ellipse cx="742" cy="512" rx="70" ry="13" fill="#7FAE70" opacity="0.4"/>' +
  '<path d="M736 512 C744 466 730 420 738 380" stroke="#8A6544" stroke-width="20" stroke-linecap="round" fill="none"/>' +
  '<g fill="#76AE68">' +
    '<circle cx="738" cy="348" r="52"/><circle cx="700" cy="380" r="36"/><circle cx="778" cy="376" r="38"/>' +
  '</g>' +
  '<g fill="#8BBD7C"><circle cx="722" cy="330" r="24"/><circle cx="764" cy="356" r="18"/></g>' +
'</g>' +

/* 나비 두 마리 — 왼쪽 나비 날개 색이 다름(첫 번째) */
'<g id="dB1" fill="#F5C64C">' +
  '<ellipse cx="608" cy="186" rx="19" ry="13" transform="rotate(-24 608 186)"/>' +
  '<ellipse cx="636" cy="186" rx="19" ry="13" transform="rotate(24 636 186)"/>' +
'</g>' +
'<g>' +
  '<ellipse cx="612" cy="206" rx="12" ry="9" fill="#FBE29B" transform="rotate(-12 612 206)"/>' +
  '<ellipse cx="632" cy="206" rx="12" ry="9" fill="#FBE29B" transform="rotate(12 632 206)"/>' +
  '<path d="M622 180 v34" stroke="#6B4B37" stroke-width="3.5" stroke-linecap="round"/>' +
  '<path d="M622 182 l-8 -10 M622 182 l8 -10" stroke="#6B4B37" stroke-width="2.6" stroke-linecap="round"/>' +
'</g>' +
'<g>' +
  '<ellipse cx="296" cy="164" rx="16" ry="11" fill="#EE9FB2" transform="rotate(-22 296 164)"/>' +
  '<ellipse cx="320" cy="164" rx="16" ry="11" fill="#EE9FB2" transform="rotate(22 320 164)"/>' +
  '<path d="M308 158 v28" stroke="#6B4B37" stroke-width="3" stroke-linecap="round"/>' +
'</g>' +

/* 돗자리 */
'<polygon points="306,430 642,430 704,548 248,548" fill="url(#mB-check)"/>' +
'<polygon points="306,430 642,430 704,548 248,548" fill="none" stroke="#EBB396" stroke-width="5"/>' +
'<path d="M306 458 L668 458" stroke="#E9A98C" stroke-width="3" opacity="0.5"/>' +

/* 바구니와 사과 — 사과는 오른쪽에만(세 번째) */
'<g id="mB-basket">' +
  '<path d="M330 470 C330 430 398 430 398 470" stroke="#A97B47" stroke-width="7" fill="none"/>' +
  '<path d="M318 468 h92 l-8 52 a10 10 0 0 1 -10 9 h-56 a10 10 0 0 1 -10 -9 z" fill="#C99B62"/>' +
  '<path d="M322 484 h84 M324 500 h80" stroke="#B0844F" stroke-width="3" opacity="0.65"/>' +
  '<rect x="314" y="462" width="100" height="12" rx="6" fill="#D9AE76"/>' +
'</g>' +
'<g id="dB3" style="opacity:0">' +
  '<circle cx="352" cy="450" r="14" fill="#D95F4C"/>' +
  '<circle cx="347" cy="445" r="4" fill="#F09A86" opacity="0.8"/>' +
  '<path d="M352 436 v-7" stroke="#7A5A33" stroke-width="3" stroke-linecap="round"/>' +
  '<ellipse cx="360" cy="432" rx="8" ry="4" fill="#7FAE68" transform="rotate(-20 360 432)"/>' +
'</g>' +

/* 접시와 빵 */
'<g>' +
  '<ellipse cx="512" cy="492" rx="34" ry="15" fill="#FFFCF2" stroke="#EFDCC4" stroke-width="2"/>' +
  '<ellipse cx="512" cy="488" rx="22" ry="10" fill="#F2C98C"/>' +
  '<ellipse cx="512" cy="484" rx="16" ry="7" fill="#F8E0B4"/>' +
'</g>' +

/* 여광이 (포니테일) */
'<g id="mB-girl" transform="translate(0,14)">' +
  '<ellipse cx="448" cy="524" rx="40" ry="10" fill="#7FAE70" opacity="0.3"/>' +
  '<ellipse cx="430" cy="492" rx="26" ry="13" fill="#F6DCC0" transform="rotate(-10 430 492)"/>' +
  '<ellipse cx="472" cy="492" rx="26" ry="13" fill="#FBE2CB" transform="rotate(10 472 492)"/>' +
  '<ellipse cx="412" cy="500" rx="10" ry="6" fill="#E9E2D5"/>' +
  '<ellipse cx="490" cy="500" rx="10" ry="6" fill="#E9E2D5"/>' +
  '<path d="M424 424 h50 a14 14 0 0 1 14 14 v34 a14 14 0 0 1 -14 14 h-50 a14 14 0 0 1 -14 -14 v-34 a14 14 0 0 1 14 -14z" fill="#EE8F72"/>' +
  '<path d="M418 440 q-14 16 -10 34" stroke="#EE8F72" stroke-width="14" stroke-linecap="round" fill="none"/>' +
  '<path d="M480 440 q14 16 10 34" stroke="#EE8F72" stroke-width="14" stroke-linecap="round" fill="none"/>' +
  '<circle cx="404" cy="478" r="8" fill="#FBE2CB"/>' +
  '<circle cx="494" cy="478" r="8" fill="#FBE2CB"/>' +
  '<circle cx="451" cy="386" r="31" fill="#FBE2CB"/>' +
  '<path d="M420 382 a31 31 0 0 1 62 0 q-10 -18 -31 -18 q-21 0 -31 18z" fill="#6B4A32"/>' +
  '<ellipse cx="484" cy="392" rx="12" ry="20" fill="#6B4A32" transform="rotate(12 484 392)"/>' +
  '<circle cx="440" cy="384" r="3.6" fill="#4A382E"/>' +
  '<circle cx="462" cy="384" r="3.6" fill="#4A382E"/>' +
  '<path d="M444 396 q7 6 14 0" stroke="#4A382E" stroke-width="3" stroke-linecap="round" fill="none"/>' +
  '<ellipse cx="432" cy="394" rx="6" ry="4" fill="#F6B0A5" opacity="0.7"/>' +
  '<ellipse cx="470" cy="394" rx="6" ry="4" fill="#F6B0A5" opacity="0.7"/>' +
'</g>' +

/* 포근이 (숏컷) */
'<g id="mB-boy" transform="translate(0,14)">' +
  '<ellipse cx="562" cy="530" rx="40" ry="10" fill="#7FAE70" opacity="0.3"/>' +
  '<ellipse cx="544" cy="496" rx="26" ry="13" fill="#F6DCC0" transform="rotate(-10 544 496)"/>' +
  '<ellipse cx="584" cy="496" rx="26" ry="13" fill="#FBE2CB" transform="rotate(10 584 496)"/>' +
  '<ellipse cx="526" cy="504" rx="10" ry="6" fill="#5E7F94"/>' +
  '<ellipse cx="602" cy="504" rx="10" ry="6" fill="#5E7F94"/>' +
  '<path d="M540 428 h48 a14 14 0 0 1 14 14 v32 a14 14 0 0 1 -14 14 h-48 a14 14 0 0 1 -14 -14 v-32 a14 14 0 0 1 14 -14z" fill="#7FA98C"/>' +
  '<path d="M534 442 q-13 15 -9 32" stroke="#7FA98C" stroke-width="14" stroke-linecap="round" fill="none"/>' +
  '<path d="M594 442 q13 15 9 32" stroke="#7FA98C" stroke-width="14" stroke-linecap="round" fill="none"/>' +
  '<circle cx="520" cy="478" r="8" fill="#FBE2CB"/>' +
  '<circle cx="608" cy="478" r="8" fill="#FBE2CB"/>' +
  '<circle cx="564" cy="390" r="30" fill="#FBE2CB"/>' +
  '<path d="M534 386 a30 30 0 0 1 60 0 q-6 -22 -30 -22 q-24 0 -30 22z" fill="#41372F"/>' +
  '<path d="M536 378 q6 -14 28 -14 q22 0 28 14" stroke="#41372F" stroke-width="10" stroke-linecap="round" fill="none"/>' +
  '<circle cx="553" cy="390" r="3.6" fill="#4A382E"/>' +
  '<circle cx="575" cy="390" r="3.6" fill="#4A382E"/>' +
  '<path d="M557 402 q7 6 14 0" stroke="#4A382E" stroke-width="3" stroke-linecap="round" fill="none"/>' +
  '<ellipse cx="545" cy="400" rx="6" ry="4" fill="#F6B0A5" opacity="0.65"/>' +
  '<ellipse cx="583" cy="400" rx="6" ry="4" fill="#F6B0A5" opacity="0.65"/>' +
'</g>' +

/* 들꽃 */
'<g>' +
  '<g><path d="M206 546 v-22" stroke="#5F9757" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="206" cy="518" r="9" fill="#F7D97A"/><circle cx="200" cy="524" r="7" fill="#FBE7A8"/><circle cx="212" cy="524" r="7" fill="#FBE7A8"/></g>' +
  '<g><path d="M690 536 v-20" stroke="#5F9757" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="690" cy="510" r="8" fill="#F0A6B8"/><circle cx="683" cy="516" r="6" fill="#F8C6D2"/><circle cx="697" cy="516" r="6" fill="#F8C6D2"/></g>' +
  '<g><path d="M760 522 v-18" stroke="#5F9757" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="760" cy="498" r="8" fill="#FFFFFF"/><circle cx="760" cy="498" r="3.4" fill="#F7D97A"/></g>' +
'</g>' +
/* 오른쪽 아래 들꽃 — 오른쪽에서 사라짐(다섯 번째) */
'<g id="dB5">' +
  '<path d="M828 556 v-22" stroke="#5F9757" stroke-width="4" stroke-linecap="round"/>' +
  '<circle cx="828" cy="526" r="9" fill="#EE9FB2"/>' +
  '<circle cx="820" cy="532" r="7" fill="#F8C6D2"/>' +
  '<circle cx="836" cy="532" r="7" fill="#F8C6D2"/>' +
  '<circle cx="828" cy="528" r="4" fill="#FFF3C9"/>' +
'</g>' +

/* 풀잎 */
'<g stroke="#6FAF63" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.9">' +
  '<path d="M120 566 q8 -22 22 -28"/><path d="M138 568 q12 -18 26 -20"/>' +
  '<path d="M400 578 q-8 -20 -22 -26"/><path d="M382 580 q-12 -16 -26 -18"/>' +
  '<path d="M620 566 q8 -22 22 -28"/><path d="M640 570 q12 -18 26 -20"/>' +
'</g>' +

'</svg>';
  }

  /* ══════════════════════════════════════════
     다섯 곳 정의 (좌표는 그림 좌표계 900×600)
     ══════════════════════════════════════════ */
  var stages = [
    {
      id: 'minhwa',
      title: '까치와 호랑이',
      caption: '민화 · 까치와 호랑이',
      svg: minhwa,
      diffs: [
        { id: 'dA1', cx: 856, cy: 244, r: 46, name: '까치 꼬리 색', right: { fill: '#C0533E' } },
        { id: 'dA2', cx: 150, cy: 360, r: 44, name: '호랑이 수염', right: { opacity: 0 } },
        { id: 'dA3', cx: 561, cy: 182, r: 48, name: '나비', right: { opacity: 1 } },
        { id: 'dA4', cx: 252, cy: 116, r: 48, name: '해 옆 구름', right: { opacity: 0 } },
        { id: 'dA5', cx: 219, cy: 520, r: 44, name: '모란꽃 한 송이', right: { opacity: 1 } }
      ]
    },
    {
      id: 'picnic',
      title: '숲속 소풍',
      caption: '숲속 소풍',
      svg: picnic,
      diffs: [
        { id: 'dB1', cx: 622, cy: 193, r: 48, name: '나비 날개 색', right: { fill: '#E98AA6' } },
        { id: 'dB2', cx: 522, cy: 92, r: 48, name: '구름 한 조각', right: { opacity: 0 } },
        { id: 'dB3', cx: 352, cy: 446, r: 42, name: '바구니 속 사과', right: { opacity: 1 } },
        { id: 'dB4', cx: 198, cy: 208, r: 44, name: '나무 위 새', right: { opacity: 0 } },
        { id: 'dB5', cx: 828, cy: 530, r: 42, name: '오른쪽 아래 들꽃', right: { opacity: 0 } }
      ]
    }
  ];

  window.YGScenes = { stages: stages };
})();
