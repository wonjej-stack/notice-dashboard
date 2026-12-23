/* 크리스마스 하늘: 산타 썰매가 1분에 왼→오른쪽 한 번, 오른→왼쪽 한 번 지나간다. 2026년 12월 25일(한국시간)까지만. */
(function () {
  "use strict";
  var UNTIL = Date.parse("2026-12-26T00:00:00+09:00"), api = window.sceneApi;
  if (!api || Date.now() >= UNTIL) return;

  function deer(x, y, late) {      // 순록 한 마리 (오른쪽을 봄). late: 다리 박자를 엇갈리게
    var d = ' style="animation-delay:-' + late + 's"';
    return '<g transform="translate(' + x + " " + y + ')">' +
      '<g class="xm-hind"' + d + '><path d="M10 45 L1 52 L-4 51 M15 47 L9 57 L4 58" fill="none" stroke="#7a4a26" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g class="xm-fore"' + d + '><path d="M28 46 L36 54 L42 53 M25 47 L29 58 L34 60" fill="none" stroke="#7a4a26" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<path d="M5 40 L1 36 L8 36Z" fill="#f4e6cf"/><ellipse cx="19" cy="43" rx="15" ry="8" fill="#a8683a" stroke="#5f3717" stroke-width="1"/>' +
      '<path d="M27 40 L34 27 L41 31 L33 46Z" fill="#a8683a"/><ellipse cx="40" cy="27" rx="8" ry="5.6" transform="rotate(18 40 27)" fill="#b87542" stroke="#5f3717" stroke-width="1"/>' +
      '<path d="M36 22 L31 18 L37 19Z" fill="#8d5530"/><path d="M39 21 Q36 12 30 9 M36 14 L38 7 M33 11 L28 13 M42 22 Q45 13 52 11 M44 16 L42 8 M48 12 L53 6" fill="none" stroke="#e9c58c" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="41.5" cy="25.5" r="1.4" fill="#231409"/><ellipse cx="46.5" cy="30" rx="2.4" ry="2" fill="#3a2214"/>' +
      '<path d="M31 33 L39 38" stroke="#2f8f5b" stroke-width="3.4" stroke-linecap="round"/><circle cx="36" cy="40" r="2.3" fill="#ffd24d" stroke="#9a6b00" stroke-width=".8"/></g>';
  }
  function star(x, y, r, late) { return '<path class="xm-star" style="animation-delay:-' + late + 's" d="M' + x + " " + (y - r) + "Q" + x + " " + y + " " + (x + r) + " " + y + "Q" + x + " " + y + " " + x + " " + (y + r) + "Q" + x + " " + y + " " + (x - r) + " " + y + "Q" + x + " " + y + " " + x + " " + (y - r) + 'Z" fill="#ffe27a"/>'; }

  var svg = '<svg viewBox="0 0 270 92" width="100%" overflow="visible" aria-hidden="true">' +
    star(6, 58, 6, 0) + star(18, 72, 4, .4) + star(2, 78, 3, .8) + star(22, 52, 3, .6) +
    /* 고삐 */
    '<path d="M86 50 Q112 68 142 54 T186 49 T230 43" fill="none" stroke="#5b3a1e" stroke-width="1.4"/>' +
    /* 선물 자루 */
    '<path d="M36 52 Q30 30 46 27 L44 21 L53 22 L51 28 Q66 33 60 52Z" fill="#b98a55" stroke="#6f4d28" stroke-width="1"/><rect x="35" y="30" width="11" height="10" rx="1.5" fill="#2f8f5b"/><path d="M40.5 30 V40 M35 34 H46" stroke="#ffd24d" stroke-width="1.6"/>' +
    /* 산타 */
    '<ellipse cx="68" cy="47" rx="13" ry="14" fill="#d9342b" stroke="#8c1d17" stroke-width="1"/><path d="M68 35 V58" stroke="#fff" stroke-width="3"/>' +
    '<circle cx="71" cy="28" r="8.5" fill="#f6c9a4"/><path d="M63 30 Q64 45 74 43 Q83 40 79 30 Q75 36 71 32 Q68 36 63 30Z" fill="#fff" stroke="#c9d2da" stroke-width=".8"/>' +
    '<circle cx="74.5" cy="27" r="1.3" fill="#2b1b12"/><circle cx="79" cy="29.5" r="2" fill="#f0a589"/>' +
    '<path d="M62 24 Q68 8 82 21 Q72 19 62 24Z M65 19 Q55 13 52 24 L63 25Z" fill="#d9342b"/><path d="M62 24 Q72 18 81 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="52" cy="25" r="4" fill="#fff"/>' +
    '<path d="M70 44 Q80 52 87 49" fill="none" stroke="#c22c24" stroke-width="6" stroke-linecap="round"/><circle cx="87" cy="49.5" r="3.4" fill="#2f8f5b"/>' +
    /* 썰매 */
    '<path d="M30 50 Q28 70 46 70 H84 Q98 70 100 50 Q92 58 86 52 L83 46 Q76 56 62 56 H48 Q36 56 30 50Z" fill="#c4242b" stroke="#7d1218" stroke-width="1.2"/><path d="M34 60 Q60 66 96 58" fill="none" stroke="#ffd24d" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M46 70 L43 80 M80 70 L83 80" stroke="#c99a2e" stroke-width="3"/><path d="M28 80 H92 Q108 80 107 66 Q106 60 101 63" fill="none" stroke="#e5b53c" stroke-width="3.4" stroke-linecap="round"/>' +
    deer(122, 16, .25) + deer(166, 11, 0) + deer(210, 6, .25) + "</svg>";

  var st = document.createElement("style");
  st.textContent = ".xm{position:absolute;left:-140px;top:37%;width:124px;z-index:8;pointer-events:none;animation:xmfly 60s linear infinite;filter:drop-shadow(0 0 3px rgba(255,240,190,.85))}" +
    "@keyframes xmfly{0%{left:-140px;transform:scaleX(1)}24%{left:100%;transform:scaleX(1)}24.01%,50%{left:100%;transform:scaleX(-1)}74%{left:-140px;transform:scaleX(-1)}74.01%,100%{left:-140px;transform:scaleX(1)}}" +
    ".xm-bob{animation:xmbob 3.2s ease-in-out infinite alternate}@keyframes xmbob{from{transform:translateY(7px) rotate(1.5deg)}to{transform:translateY(-9px) rotate(-2.5deg)}}" +
    ".xm-hind{transform-origin:12px 45px;animation:xmhind .42s ease-in-out infinite alternate}.xm-fore{transform-origin:27px 46px;animation:xmfore .42s ease-in-out infinite alternate}" +
    "@keyframes xmhind{from{transform:rotate(-14deg)}to{transform:rotate(22deg)}}@keyframes xmfore{from{transform:rotate(14deg)}to{transform:rotate(-22deg)}}" +
    ".xm-star{animation:xmstar 1.1s ease-in-out infinite alternate}@keyframes xmstar{from{opacity:.15}to{opacity:1}}" +
    "@media(max-width:700px){.xm{width:96px;top:50%}}" +
    "@media(prefers-reduced-motion:reduce){.xm{animation:none;left:56%}.xm *{animation:none!important}}";
  document.head.appendChild(st);
  var box = document.createElement("div"), bob = document.createElement("div");
  box.className = "xm"; bob.className = "xm-bob"; bob.innerHTML = svg; box.appendChild(bob); api.sc.appendChild(box);
  var timer = setInterval(function () { if (Date.now() >= UNTIL) { box.remove(); clearInterval(timer); } }, 30000);
})();
