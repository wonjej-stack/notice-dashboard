/* 새 화면 시험판: 코인 · 상점 · 집 · 놀이터 · 장난감 · Fun/Normal 전환 */
(function () {
  var A = window.sceneApi; if (!A) return;
  var sc = A.sc, KEY = "pup-shop-v1", BR = window.dogBrain;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function R(a, b) { return a + Math.random() * (b - a); }
  var S = null; try { S = JSON.parse(load(KEY)); } catch (e) {}
  if (!S) S = { coins: 0, own: { h0: 1 }, house: "h0", day: "", used: 0, last: 0 };
  S.own.bone = 1;   // 뼈다귀는 처음부터 준다
  function save() { store(KEY, JSON.stringify(S)); }

  /* ---- 그림 (모두 직접 그린 것) ---- */
  function svg(w, h, body, night) { return '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" height="100%" overflow="visible"><g class="dim">' + body + "</g>" + (night || "") + "</svg>"; }
  var DOOR = '<path d="M52 122 V92 a22 22 0 0 1 44 0 V122Z" fill="#2b1d16"/>';
  function win(x, y) { return '<rect class="lamp" x="' + x + '" y="' + y + '" width="18" height="16" rx="2" fill="#bfe3f5" stroke="#5b3b22" stroke-width="2"/><path d="M' + (x + 9) + " " + y + "v16M" + x + " " + (y + 8) + 'h18" stroke="#5b3b22" stroke-width="1.4"/>'; }
  var HOUSE = {
    h0: { n: "나무 개집", price: 0, w: 150, h: 125, door: [74, 98], art: '<path d="M30 62 H118 V122 H30Z" fill="#c8915a"/><path d="M30 77H118M30 92H118M30 107H118" stroke="#a97443" stroke-width="2"/><path d="M18 66 L74 28 L130 66Z" fill="#8a5a34"/>' + DOOR },
    h1: { n: "빨간 지붕 집", price: 150, w: 150, h: 125, door: [74, 98], art: '<rect x="102" y="28" width="14" height="30" fill="#8d4a3a"/><path d="M26 58 H122 V122 H26Z" fill="#f4e3c1"/><path d="M10 64 L74 18 L138 64Z" fill="#d6483c"/><path d="M10 64 H138" stroke="#a8342a" stroke-width="5"/><circle cx="74" cy="46" r="9" fill="#bfe3f5" stroke="#8d4a3a" stroke-width="2.5"/>' + DOOR },
    h2: { n: "2층 통나무집", price: 400, w: 150, h: 150, door: [74, 123], art: '<g transform="translate(0 25)"><path d="M28 62 H120 V122 H28Z" fill="#a9713f"/>' + DOOR + '</g><path d="M36 42 H112 V88 H36Z" fill="#b98250"/><path d="M36 54H112M36 66H112M36 78H112M28 101H50M98 101H120M28 116H50M98 116H120M28 132H50M98 132H120" stroke="#80502a" stroke-width="2.5"/><path d="M22 47 L74 8 L126 47Z" fill="#4f6b4a"/><path d="M24 88 H124" stroke="#6b4526" stroke-width="6"/><path d="M28 88V76M46 88V76M102 88V76M120 88V76M26 76H48M100 76H122" stroke="#6b4526" stroke-width="2.5"/>', night: win(65, 56) },
    h3: { n: "태양광 지붕 집", price: 900, w: 190, h: 130, door: [74, 103], art: '<g transform="translate(0 5)"><path d="M26 58 H170 V122 H26Z" fill="#f2f0ea"/><path d="M12 62 L58 22 H146 L184 62Z" fill="#35456b"/><g fill="#1f3f74" stroke="#cfe0ff" stroke-width="1"><path d="M66 27H92L90 42H58Z"/><path d="M95 27H121L123 42H93Z"/><path d="M124 27H143L157 42H126Z"/><path d="M56 45H89L87 59H40Z"/><path d="M93 45H123L125 59H91Z"/><path d="M127 45H160L174 59H129Z"/></g>' + DOOR + '<path d="M26 122H170" stroke="#9aa3ad" stroke-width="3"/></g>', night: win(122, 80) + win(146, 80) }
  };
  var PLAY = {
    hurdle: { n: "허들", price: 200, w: 70, h: 56, at: [.20, .07], up: 66, z: 3, art: '<path d="M10 56V10M60 56V10" stroke="#e9e4da" stroke-width="7" stroke-linecap="round"/><path d="M10 22H60" stroke="#e0533d" stroke-width="7"/><path d="M10 36H60" stroke="#f3c23c" stroke-width="5"/>' },
    tunnel: { n: "놀이 터널", price: 300, w: 130, h: 74, at: [.33, .11], z: 5, art: '<path d="M16 74 V42 C16 2 114 2 114 42 V74Z" fill="#3f8fd6"/><path d="M38 74V15M65 74V10M92 74V15" stroke="#f3c23c" stroke-width="9"/><ellipse cx="16" cy="50" rx="11" ry="24" fill="#1d3557"/><ellipse cx="114" cy="50" rx="11" ry="24" fill="#1d3557"/>' },
    slide: { n: "미끄럼틀", price: 450, w: 160, h: 112, at: [.47, .39], up: 66, z: 3, art: '<path d="M22 112 L40 30 M46 112 L62 30" stroke="#8a5a34" stroke-width="6"/><path d="M28 92H49M32 74H53M36 56H56M38 42H59" stroke="#8a5a34" stroke-width="4"/><path d="M40 30 H70" stroke="#e0533d" stroke-width="10"/><path d="M68 30 C96 40 108 96 154 106" stroke="#f3c23c" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M82 112 L78 44" stroke="#8a5a34" stroke-width="5"/>' },
    pool: { n: "강아지 풀장", price: 600, w: 130, h: 46, at: [.585, .40], z: 5, art: '<path d="M6 16 H124 L114 46 H16Z" fill="#ec6a8c"/><path d="M10 28H120" stroke="#fff" stroke-width="3" opacity=".6"/><ellipse cx="65" cy="16" rx="60" ry="10" fill="#8fd3f4" stroke="#fff" stroke-width="4"/>' }
  };
  var TOY = {
    bone: { n: "뼈다귀", price: 60, w: 34, h: 18, at: [.12, .01], art: '<g fill="#f6efdc" stroke="#b9a98a" stroke-width="1"><circle cx="6" cy="6" r="5"/><circle cx="6" cy="13" r="5"/><circle cx="28" cy="6" r="5"/><circle cx="28" cy="13" r="5"/></g><rect x="6" y="6" width="22" height="7" fill="#f6efdc"/>' },
    ball: { n: "공", price: 80, w: 24, h: 24, at: [.28, .31], art: '<circle cx="12" cy="12" r="11" fill="#e0533d"/><path d="M2 9 Q12 17 22 9" stroke="#fff" stroke-width="3" fill="none"/>' },
    disc: { n: "원반", price: 150, w: 40, h: 16, at: [.44, .62], art: '<ellipse cx="20" cy="9" rx="19" ry="6.5" fill="#f3c23c" stroke="#c99a1c" stroke-width="1.5"/><ellipse cx="20" cy="7" rx="9" ry="2.8" fill="#ffe08a"/>' }
  };
  var BOWL = { n: "밥그릇 (누르면 밥 주기)", w: 58, h: 32, art: '<g class="food" style="transform-origin:29px 15px"><g fill="#a86b32" stroke="#6f431c" stroke-width="1"><circle cx="17" cy="13" r="4.5"/><circle cx="25" cy="10" r="5"/><circle cx="34" cy="10" r="5"/><circle cx="42" cy="13" r="4.5"/><circle cx="30" cy="5" r="4.5"/><circle cx="22" cy="15" r="4.5"/><circle cx="31" cy="15" r="4.5"/><circle cx="38" cy="15" r="4"/></g></g><path d="M6 15 H52 L58 32 H0Z" fill="#e0533d"/><path d="M6 15 H52" stroke="#b83c29" stroke-width="3"/><text x="29" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="#fff"></text>' };

  var PUDDLE = { n: "물웅덩이 (누르면 물 마시기)", w: 110, h: 26, art: '<ellipse cx="55" cy="15" rx="53" ry="10.5" fill="#6b5a45" opacity=".55"/><ellipse cx="55" cy="14" rx="47" ry="8.5" fill="#6fb7e3"/><ellipse cx="55" cy="15" rx="36" ry="5.5" fill="#8fd0f2"/><path d="M24 12q9-3 18-2M66 19q8 1 15-2" stroke="#e8f8ff" stroke-width="1.6" fill="none" stroke-linecap="round"/><g fill="none" stroke="#e8f8ff" stroke-width="1.4"><ellipse class="rip" cx="55" cy="14" rx="12" ry="3"/><ellipse class="rip r2" cx="55" cy="14" rx="12" ry="3"/></g><path d="M6 15q-1-8-5-11M8 14q1-9 4-12M103 16q0-9 4-12M105 17q3-6 5-8" stroke="#6f9a55" stroke-width="2" fill="none" stroke-linecap="round"/>' };
  var CARE = {
    feeder: { n: "자동 급식기", price: 200, w: 52, h: 80, art: '<path d="M10 8H42L40 50H12Z" fill="#cfe6f2" stroke="#8fa4b5" stroke-width="2"/><path d="M13 24H39L38 49H14Z" fill="#a86b32"/><g fill="#8a5423"><circle cx="19" cy="30" r="3"/><circle cx="31" cy="34" r="3"/><circle cx="24" cy="41" r="3"/></g><rect x="7" y="2" width="38" height="8" rx="3" fill="#e0533d"/><path d="M8 50H44L48 80H4Z" fill="#4a5578"/><circle cx="26" cy="60" r="3.5" fill="#7fe0a0"/>' },
    fountain: { n: "자동 급수기", price: 200, w: 46, h: 62, art: '<path d="M12 14q0-9 11-9t11 9v26q0 6-6 6H18q-6 0-6-6Z" fill="#d8eefb" stroke="#7fa9c4" stroke-width="2"/><path d="M14 22H32V40q0 4-4 4H18q-4 0-4-4Z" fill="#6fb7e3"/><rect x="17" y="1" width="12" height="6" rx="2" fill="#3f8fd6"/><path d="M18 46H28V54H18Z" fill="#7fa9c4"/><path d="M2 52H44L40 62H6Z" fill="#3f8fd6"/><ellipse cx="23" cy="53" rx="19" ry="3.2" fill="#8fd3f4"/>' }
  };

  /* ---- 스타일 ---- */
  var st = el("style"); st.textContent =
    '.gm-obj{position:absolute;bottom:14px;border:0;background:none;padding:0}.gm-obj svg{display:block}.gm-obj .dim{filter:brightness(var(--dim,1))}.gm-obj.lit .lamp{fill:#ffd66b}' +
    '.gm-nap{position:absolute;width:158px;height:121px;bottom:6px;z-index:5;pointer-events:none}.gm-nap[hidden]{display:none}.gm-nap svg{display:block;transform-origin:50% 95%;animation:gmbreathe 3.4s ease-in-out infinite}@keyframes gmbreathe{50%{transform:scaleY(1.04)}}' +
    '.gm-nap:not(.awake) .pup-tail{animation:none}.gm-nap b{position:absolute;color:#fff;font:800 12px sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.6);opacity:0;animation:gmz 3s ease-out infinite}.gm-nap b+b{animation-delay:1s;font-size:15px}.gm-nap b+b+b{animation-delay:2s;font-size:18px}@keyframes gmz{0%{opacity:0;transform:translate(0,0)}25%{opacity:1}100%{opacity:0;transform:translate(14px,-30px)}}' +
    '@media(max-width:700px){.gm-nap{width:108px;height:83px}}@media(prefers-reduced-motion:reduce){.gm-nap svg,.gm-nap b{animation:none}.gm-nap b{opacity:1}}' +
    '.gm-house{cursor:pointer}.gm-face{position:absolute;pointer-events:none}.gm-face svg{display:block;border-radius:50% 50% 0 0}' +
    '.gm-bar{display:flex;gap:6px;margin-top:8px;pointer-events:auto;text-shadow:none}.gm-bar button,.gm-mode button{font:inherit;font-size:13px;font-weight:700;border:0;cursor:pointer}' +
    '.gm-bar button{background:#fff;color:#16202e;border-radius:999px;padding:6px 12px;display:flex;align-items:center;gap:6px}.gm-coin{width:13px;height:13px;border-radius:50%;background:#f3c23c;box-shadow:inset 0 0 0 2px #c99a1c}' +
    '.gm-mode{display:inline-flex;border:1px solid rgba(255,255,255,.45);border-radius:999px;overflow:hidden;align-self:center}.gm-mode button{background:none;color:#fff;padding:4px 12px}.gm-mode button[aria-pressed=true]{background:#fff;color:#141d40}' +
    '.gm-toast{position:fixed;left:16px;bottom:16px;z-index:60;background:#141d40;color:#fff;padding:8px 14px;border-radius:999px;font-size:13px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '.gm-shade{position:fixed;inset:0;background:rgba(8,12,28,.55);z-index:70;display:flex;align-items:center;justify-content:center;padding:14px}.gm-shade[hidden],.gm-toast[hidden]{display:none}' +
    '.gm-shop{background:#fff;color:#16202e;border-radius:14px;width:min(640px,100%);max-height:86vh;overflow:auto;padding:18px 20px}.gm-shop h2{margin:0;font-size:19px}.gm-shop h3{margin:16px 0 8px;font-size:14px}' +
    '.gm-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.gm-shop button{font:inherit;font-size:13px;border-radius:8px;border:1px solid #c9d2e3;background:#fff;color:#16202e;padding:6px 10px;cursor:pointer}.gm-shop button:disabled{opacity:.5;cursor:default}.gm-shop button.buy{background:#22407a;border-color:#22407a;color:#fff}' +
    '.gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.gm-card{border:1px solid #e1e6f0;border-radius:10px;padding:8px;text-align:center;font-size:13px}.gm-card .pic{height:62px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:6px}.gm-card .pic svg{max-width:100%;max-height:62px}.gm-card b{display:block;margin-bottom:6px}' +
    '.gm-rule{font-size:12px;color:#5b667a;margin:14px 0 0;line-height:1.6}' +
    '.gm-toy{touch-action:none;cursor:grab}.gm-toy:active{cursor:grabbing}.gm-toy::after{content:"";position:absolute;inset:-14px}' +
    '.gm-stat button.want{background:#ffc83d}.want::after{content:"!";position:absolute;left:50%;bottom:100%;width:18px;height:18px;margin:0 0 4px -9px;border-radius:50%;background:#ffc83d;color:#141d40;font:800 13px/18px sans-serif;text-align:center;animation:gmwant 1.2s ease-in-out infinite}.gm-stat button.want::after{content:none}@keyframes gmwant{50%{transform:translateY(-4px)}}@media(prefers-reduced-motion:reduce){.want::after{animation:none}}' +
    '.gm-stat{margin-top:6px;display:inline-flex;gap:8px;align-items:center;background:rgba(20,29,64,.72);border-radius:999px;padding:4px 6px 4px 12px;font-size:12px;pointer-events:auto;text-shadow:none}.gm-stat[hidden]{display:none}.gm-stat button{font:inherit;font-size:12px;font-weight:700;border:0;border-radius:999px;background:#fff;color:#16202e;padding:3px 10px;cursor:pointer}' +
    '.sc-dog svg{transform-origin:28% 94%;transition:transform .2s}.sc-dog.eat svg{transform:rotate(11deg)}.sc-dog.eat .pup-head{animation:gmeat .32s ease-in-out infinite alternate!important}@keyframes gmeat{from{transform:rotate(40deg)}to{transform:rotate(52deg)}}' +
    '.nm a.smp{color:#fff;text-decoration:none}' +
    '.sc-say{white-space:normal!important;width:max-content;max-width:230px;line-height:1.4}.sc-dog.jump svg{transform:rotate(-20deg);transform-origin:40% 70%}.gm-stat{flex-wrap:wrap;border-radius:14px!important;max-width:100%}.gm-en{width:54px;height:6px;border-radius:9px;background:rgba(255,255,255,.3);overflow:hidden;display:inline-block}.gm-en b{display:block;height:100%;background:#7fe0a0}' +
    '.sc{height:390px}' +
    '.gm-obj .rip{opacity:0;transform-box:fill-box;transform-origin:center}.gm-obj.ripple .rip{animation:gmrip 1s ease-out infinite}.gm-obj.ripple .rip.r2{animation-delay:.5s}@keyframes gmrip{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(2.6)}}' +
    '.sc{isolation:isolate}.sc canvas.sc-front{z-index:2000}.sc-info{z-index:2010}.gm-bar{flex-wrap:wrap}' +
    '.sc.arranging .gm-move{outline:2px dashed #fff;outline-offset:3px;border-radius:6px;cursor:move;touch-action:none}.sc.arranging .gm-move::before{content:"";position:absolute;inset:-12px}.sc.arranging .gm-toy,.sc.arranging .sc-dog{pointer-events:none}.sc.arranging .gm-toy{opacity:.35}' +
    '.gm-bar button[aria-pressed=true]{background:#ffc83d}.gm-bar button[hidden],.gm-hint[hidden]{display:none}.gm-hint{margin-top:6px;font-size:12px;font-weight:700}' +
    '.gm-tw{animation:gmtw .9s ease-in-out infinite alternate}@keyframes gmtw{from{opacity:.15}to{opacity:1}}.gm-star{animation:gmtw 1.8s ease-in-out infinite alternate;animation-name:gmglow}@keyframes gmglow{from{opacity:.75}to{opacity:1}}@media(prefers-reduced-motion:reduce){.gm-tw,.gm-star{animation:none}}' +
    '.gm-plate{position:absolute;left:50%;transform:translateX(-50%);font-size:10px;font-weight:800;line-height:1.3;color:#fff;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.5);pointer-events:none}' +
    '.gm-tag{position:absolute;left:0;bottom:1px;font-size:11px;font-weight:700;color:#fff;background:rgba(20,29,64,.72);border-radius:999px;padding:1px 8px;white-space:nowrap;pointer-events:none}.gm-tag[hidden]{display:none}.sc-dog.gm-guest[hidden]{display:none}' +
    '.gm-row{display:flex;gap:6px;margin:4px 0;align-items:center}.gm-shop input{font:inherit;font-size:13px;border:1px solid #c9d2e3;border-radius:8px;padding:6px 8px;min-width:0;flex:1;color:#16202e;background:#fff}.gm-friend button{white-space:nowrap;flex:none}.gm-friend{justify-content:space-between;border:1px solid #e1e6f0;border-radius:10px;padding:6px 10px;font-size:13px}' +
    '.nm{display:none;position:relative;grid-template-columns:auto minmax(0,10fr) minmax(232px,4.4fr);align-items:center;column-gap:20px;background:#141d40;color:#fff;padding:10px max(32px,calc((100% - 1376px)/2)) 20px;border-top:1px solid rgba(255,255,255,.1)}' +
    '.nm .now{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:92px}.nm select{field-sizing:content;font:inherit;font-size:12px;color:#c5cdea;background:transparent;border:0;padding:0;margin-left:-3px;cursor:pointer}.nm option{color:#141d40;background:#fff}.nm i{display:flex;font-style:normal}.nm .cur{display:flex;align-items:center;gap:6px;white-space:nowrap}.nm .cur b{font-size:26px;line-height:1.1;letter-spacing:-.02em}.nm .cur span{font-size:12px;color:#c5cdea}.nm .cur i svg{width:28px;height:28px}' +
    '.nm .hrs,.nm .days{display:grid;grid-auto-flow:column;border-left:1px solid rgba(255,255,255,.14);padding-left:12px;min-width:0}.nm .hrs{grid-auto-columns:minmax(30px,1fr);overflow-x:auto;scrollbar-width:none}.nm .days{grid-auto-columns:minmax(0,1fr)}.nm .c{display:flex;flex-direction:column;align-items:center;gap:3px;line-height:1.2}.nm .c span{font-size:11px;color:#9da8d0;white-space:nowrap}.nm .c b{font-size:13px;font-weight:700;white-space:nowrap}.nm .c em{font-style:normal;font-weight:500;color:#8c98c4;margin-left:4px}' +
    '.nm .src{position:absolute;right:max(32px,calc((100% - 1376px)/2));bottom:4px;font-size:10px;color:#6f7aa8}.nm .src a{color:inherit;text-decoration:none}.nm .src a:hover{text-decoration:underline}' +
    '@media(min-width:901px) and (max-width:1150px){header{column-gap:12px}header h1{font-size:21px}.mkt a{padding-left:14px}.mkt b{font-size:17px}}' +
    '@media(max-width:900px){header .mkt{order:2}header .gm-mode{margin-left:auto}}' +
    '@media(min-width:701px) and (max-width:860px){.nm{grid-template-columns:auto minmax(0,10fr) minmax(160px,4fr);column-gap:12px}.nm .hrs,.nm .days{padding-left:8px}.nm .c b{font-size:12px}.nm .days .c em{display:block;margin:0;text-align:center}}' +
    'body.plain .sc,body.plain .sc-smp,body.plain .pup-wrap,body.plain .gm-toast{display:none!important}body.plain .nm{display:grid}' +
    '@media(max-width:700px){.sc{height:450px}.gm-stat{font-size:11px}.nm{grid-template-columns:minmax(0,1fr);padding:8px 12px 22px;row-gap:10px}.nm .now{flex-direction:row;align-items:center;justify-content:space-between}.nm .hrs,.nm .days{border-left:0;padding-left:0}.nm .hrs{grid-auto-columns:40px}.nm .days{border-top:1px solid rgba(255,255,255,.14);padding-top:8px}.nm .c b{font-size:12px}.nm .c em{margin-left:2px}.nm .src{right:12px}}';
  document.head.appendChild(st);

  /* ---- Fun / Normal ---- */
  var mode = el("div", "gm-mode"), bFun = el("button", "", "Fun"), bNm = el("button", "", "Normal"); bFun.type = bNm.type = "button"; mode.appendChild(bFun); mode.appendChild(bNm); A.head.appendChild(mode);
  var nm = el("div", "nm"); A.smpBox.insertAdjacentElement("afterend", nm);
  function plain() { return document.body.classList.contains("plain"); }
  function setMode(m) { if (arr && arranging) setArrange(false); document.body.classList.toggle("plain", m === "normal"); bFun.setAttribute("aria-pressed", m !== "normal"); bNm.setAttribute("aria-pressed", m === "normal"); store("ui-mode", m); drawPlain(); if (m !== "normal") { A.resize(); if (built) build(); } }
  bFun.onclick = function () { setMode("fun"); }; bNm.onclick = function () { setMode("normal"); };
  var nmSel = A.sel.cloneNode(true); nmSel.onchange = function () { A.sel.value = nmSel.value; A.sel.onchange(); drawPlain(); };
  var nmNow = el("div", "now"); nmNow.appendChild(nmSel);
  addEventListener("scene-wx", function () { drawPlain(); });
  function icon(k, night) {                  // 날씨 그림 (한 가지 모양새로: 구름은 바탕색 테두리로 분리)
    var BG = "#141d40", CL = "M7 19a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 19z";
    var sun = '<circle cx="12" cy="12" r="5" fill="#ffc94d"/>', moon = '<path d="M14.5 6.5a6 6 0 1 0 4 9.5 5 5 0 0 1-4-9.5z" fill="#f1e6b0"/>';
    var cloud = function (dy, f) { return '<path d="' + CL + '" transform="translate(0 ' + dy + ')" fill="' + f + '" stroke="' + BG + '" stroke-width="1.6"/>'; };
    var peek = night ? '<g transform="translate(9.5 -3.2) scale(.66)">' + moon + '</g>' : '<g transform="translate(6.5 -1.5) scale(.72)">' + sun + '</g>';
    var line = function (d, c) { return '<path d="' + d + '" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round" fill="none"/>'; };
    var body = k === "clear" ? (night ? moon : sun)
      : k === "partly" || k === "mostly" ? peek + cloud(0, "#e3e8f6")
      : k === "rain" ? cloud(-3, "#b4bdd9") + line("M9 18.5l-1 3M13 18.5l-1 3M17 18.5l-1 3", "#83c5ff")
      : k === "snow" ? cloud(-3, "#d5dbee") + line("M8.5 19.5h.01M12.5 21h.01M16.5 19.5h.01", "#fff")
      : k === "sleet" ? cloud(-3, "#c2c9e0") + line("M9 18.5l-1 3M17 18.5l-1 3", "#83c5ff") + line("M13 20.5h.01", "#fff")
      : k === "thunder" ? cloud(-3, "#9aa3c6") + '<path d="M13 14l-3.5 5H12l-1 4 4.5-6H13z" fill="#ffc94d"/>'
      : k === "fog" ? line("M5 9h14M4 13h16M6 17h12", "#c3cbe4") : cloud(0, "#aab4d4");
    var i = el("i"); i.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + body + '</svg>'; return i;
  }
  function cell(label, k, night, tip) {
    var d = el("div", "c"); d.title = tip + " " + (A.label[k] || ""); d.appendChild(el("span", "", label)); d.appendChild(icon(k, night)); return d;
  }
  function drawPlain() {                     // Normal: 지금 · 10시간 · 주간
    if (!plain()) return;
    var w = A.wx(), sun = A.sun();
    if (nmNow.parentNode !== nm) { nm.textContent = ""; nm.appendChild(nmNow); }
    while (nm.lastChild !== nmNow) nm.removeChild(nm.lastChild);
    while (nmNow.lastChild !== nmSel) nmNow.removeChild(nmNow.lastChild);
    if (document.activeElement !== nmSel) nmSel.value = A.sel.value;
    if (!w.ok) { nmNow.appendChild(el("span", "", w.err ? "날씨를 불러오지 못했어요" : "날씨를 불러오는 중…")); return; }
    var night = function (h) { return h < sun.r || h > sun.s; };
    var cur = el("div", "cur"); cur.appendChild(icon(w.type, night(sun.h))); if (w.temp != null) cur.appendChild(el("b", "", Math.round(w.temp) + "°")); cur.appendChild(el("span", "", A.label[w.type] + (window.SCENE_DEMO ? " (예시)" : ""))); nmNow.appendChild(cur);
    var hrs = el("div", "hrs");
    (w.hours || []).slice(0, 10).forEach(function (x) { var c = cell(x.h + "시", x.k, night(x.h), x.h + "시"); c.appendChild(el("b", "", Math.round(x.t) + "°")); hrs.appendChild(c); });
    nm.appendChild(hrs);
    var days = el("div", "days");
    var tomorrow = new Date(Date.now() + 9 * 36e5 + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
    (w.days || []).forEach(function (x) {
      var dt = new Date(Date.UTC(+x.d.slice(0, 4), +x.d.slice(4, 6) - 1, +x.d.slice(6))), wd = "일월화수목금토"[dt.getUTCDay()];
      var c = cell(x.d === tomorrow ? "내일" : wd, x.k, false, (dt.getUTCMonth() + 1) + "월 " + dt.getUTCDate() + "일");
      var t = el("b", "", Math.round(x.hi) + "°"); t.appendChild(el("em", "", Math.round(x.lo) + "°")); c.appendChild(t);
      days.appendChild(c);
    });
    nm.appendChild(days);
    var src = el("small", "src", "날씨 "), a = el("a", "wx-src"); A.setSrc(a); a.target = "_blank"; a.rel = "noopener"; src.appendChild(a);
    nm.appendChild(src);
  }

  /* ---- 코인 ---- */
  var toast = el("div", "gm-toast"); toast.hidden = true; toast.setAttribute("role", "status"); document.body.appendChild(toast);
  var toastT, coinText = el("span");
  function paint() { coinText.textContent = S.coins + " 코인 · 상점"; }
  function note(text) { toast.textContent = text; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 3200); }
  function gain(n, why) { S.coins += n; save(); paint(); note("+" + n + " 코인 · " + why); if (!shade.hidden && shadeMode === "shop") shop(); }
  var today = function () { return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); };
  var lastUse = {};
  function use(kind, n, why) {                // 대시보드를 쓸 때: 하루 80코인까지
    if (S.day !== today()) { S.day = today(); S.used = 0; }
    if (S.used >= 80 || Date.now() - (lastUse[kind] || 0) < 20000) return;
    lastUse[kind] = Date.now(); n = Math.min(n, 80 - S.used); S.used += n; gain(n, why);
  }
  var RULES = [["#p4-run", "run", 10, "토지 검토"], ["#p1-list a, #p1-list button, #p1-list li, #p1-list tr, #p1-r918 .g button", "ord", 3, "조례 보기"], ["#p3-body tr, #p3-body a", "cw", 3, "민원 보기"], ["#p2-body a", "nt", 2, "공고 보기"], [".p4-lnks a, #p4-lnks a", "lk", 2, "확인 링크"]];
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    for (var i = 0; i < RULES.length; i++) { var h = e.target.closest(RULES[i][0]); if (h && !h.disabled) { use(RULES[i][1], RULES[i][2], RULES[i][3]); BR.track(RULES[i][1], h.closest("#p1-r918") ? h.textContent : null); return; } }
  }, true);

  document.addEventListener("change", function (e) { var id = e.target && e.target.id; if (id === "p1-sido" || id === "p3-select") { use("find", 2, "정보 검색"); var o = e.target.options && e.target.options[e.target.selectedIndex]; BR.track("find", o && o.value ? o.text : null); } }, true);

  /* ---- 상점 ---- */
  var shade = el("div", "gm-shade"); shade.hidden = true; document.body.appendChild(shade);
  shade.onclick = function (e) { if (e.target === shade) shade.hidden = true; };
  addEventListener("keydown", function (e) { if (e.key === "Escape") shade.hidden = true; });
  var shadeMode = "shop";
  function shop() {
    shadeMode = "shop"; shade.textContent = ""; var p = el("div", "gm-shop"); p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "상점"); shade.appendChild(p);
    var top = el("div", "gm-top"), close = el("button", "", "닫기"); close.type = "button"; close.onclick = function () { shade.hidden = true; };
    top.appendChild(el("h2", "", "상점 · 가진 코인 " + S.coins)); top.appendChild(close); p.appendChild(top);
    [["집", HOUSE], ["놀이터", PLAY], ["장난감", TOY], ["급식·급수", CARE]].forEach(function (g) {
      p.appendChild(el("h3", "", g[0])); var grid = el("div", "gm-grid"); p.appendChild(grid);
      Object.keys(g[1]).forEach(function (id) {
        var it = g[1][id], c = el("div", "gm-card"), pic = el("div", "pic"), b = el("button");
        pic.innerHTML = svg(it.w, it.h, it.art, it.night).replace('width="100%" height="100%"', 'width="' + Math.min(110, it.w) + '"');
        c.appendChild(pic); c.appendChild(el("b", "", it.n)); if (g[1] === CARE) { var dc = el("div", "gm-rule", id === "feeder" ? "배고프면 밥을 줘요" : "목마르면 마셔요"); dc.style.margin = "0 0 6px"; c.appendChild(dc); } b.type = "button";
        if (!S.own[id]) { b.textContent = it.price + " 코인으로 사기"; b.className = "buy"; b.disabled = S.coins < it.price; b.onclick = function () { if (S.coins < it.price) return; S.coins -= it.price; S.own[id] = 1; if (g[1] === HOUSE) S.house = id; save(); paint(); build(); shop(); }; }
        else if (g[1] === HOUSE) { b.textContent = S.house === id ? "사는 중" : "이 집으로"; b.disabled = S.house === id; b.onclick = function () { S.house = id; save(); build(); shop(); }; }
        else { b.textContent = "가지고 있음"; b.disabled = true; }
        c.appendChild(b); grid.appendChild(c);
      });
    });
    p.appendChild(el("p", "gm-rule", "코인 모으기: 하루 첫 방문 30, 30분 뒤 다시 방문 5, 토지 검토 10, 조례·민원 상세 3, 지역 검색·공고·확인 링크 2. 대시보드를 써서 받는 코인은 하루 80까지이며, 코인과 물건은 이 브라우저에만 저장됩니다."));
    if (window.SCENE_DEMO || /[?&]preview=1(&|$)/.test(location.search)) { var t = el("button", "", "시험용: 코인 500 받기"); t.type = "button"; t.style.marginTop = "8px"; t.onclick = function () { gain(500, "시험용"); }; p.appendChild(t); }
    shade.hidden = false;
  }
  var bar = el("div", "gm-bar"), open = el("button"); open.type = "button"; open.appendChild(el("i", "gm-coin")); open.appendChild(coinText); open.onclick = shop; bar.appendChild(open); A.left.appendChild(bar);
  var arr = el("button", "", "배치 바꾸기"), reset = el("button", "", "처음 위치로"), hint = el("div", "gm-hint", "점선 친 물건을 끌어 원하는 곳에 놓으세요.");
  arr.type = reset.type = "button"; arr.setAttribute("aria-pressed", "false"); reset.hidden = hint.hidden = true; bar.appendChild(arr); bar.appendChild(reset); A.left.appendChild(hint);
  function setArrange(v) { arranging = v; drag = null; sc.classList.toggle("arranging", v); arr.textContent = v ? "배치 완료" : "배치 바꾸기"; arr.setAttribute("aria-pressed", v); reset.hidden = hint.hidden = !v; q = []; y = 0; if (v) { release(); setFood(0); } }
  arr.onclick = function () { setArrange(!arranging); };
  reset.onclick = function () { if (S.pos) delete S.pos[lay()]; save(); build(); };

  /* ---- 친구 초대: 링크에 담긴 ‘그 순간의 모습’을 이 브라우저에 저장해 마당에 놀러 오게 한다. 같은 친구의 새 링크를 열면 갱신 ---- */
  var FKEY = "pup-friends-v1", friends = [];
  try { friends = JSON.parse(load(FKEY)) || []; } catch (e) {}
  function clean() { var api = window.pupApi; friends = (Array.isArray(friends) && api ? friends : []).map(function (f) { try { var r = api.readInvite("friend=" + btoa(unescape(encodeURIComponent(JSON.stringify(f)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")); if (r && f.fed > 0) r.fed = f.fed; return r; } catch (e) { return null; } }).filter(Boolean).slice(-3); }
  function josa(n, a, b) { var c = n.charCodeAt(n.length - 1); return n + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); }
  function accept(text) {
    var api = window.pupApi, f = api && api.readInvite(text);
    if (!f) { note("초대 링크를 읽지 못했어요. 링크 전체를 다시 받아 주세요."); return false; }
    if (f.i === api.id()) { note("내 강아지의 링크예요. 친구에게 보내 주세요."); return false; }
    var at = -1; friends.forEach(function (x, i) { if (x.i === f.i) at = i; });
    if (at >= 0 && friends[at].t > f.t) { note("이미 더 최근 모습의 " + josa(f.n, "이", "가") + " 와 있어요."); return false; }
    if (at >= 0) { if (friends[at].fed) f.fed = friends[at].fed; friends[at] = f; } else friends.push(f);
    while (friends.length > 3) friends.shift();
    store(FKEY, JSON.stringify(friends)); buildGuests();
    note(at >= 0 ? f.n + "의 모습을 새로 바꿨어요." : josa(f.n, "이", "가") + " 놀러 왔어요!");
    return true;
  }
  function party() {
    var api = window.pupApi; shadeMode = "party"; shade.textContent = "";
    var p = el("div", "gm-shop"); p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "친구 초대"); shade.appendChild(p);
    var top = el("div", "gm-top"), close = el("button", "", "닫기"); close.type = "button"; close.onclick = function () { shade.hidden = true; };
    top.appendChild(el("h2", "", "친구 강아지 초대")); top.appendChild(close); p.appendChild(top);
    p.appendChild(el("h3", "", "내 강아지 보내기"));
    if (api && api.name()) {
      var link = api.invite(), r1 = el("div", "gm-row"), out = el("input"), copy = el("button", "buy", "링크 복사");
      out.readOnly = true; out.value = link; out.setAttribute("aria-label", "내 초대 링크"); out.onfocus = function () { out.select(); }; copy.type = "button";
      var done = function () { copy.textContent = "복사했어요"; };
      var byHand = function () { out.focus(); out.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} if (ok) done(); else copy.textContent = "길게 눌러 복사"; };
      copy.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, byHand); else byHand(); };
      r1.appendChild(out); r1.appendChild(copy); p.appendChild(r1);
      p.appendChild(el("p", "gm-rule", "이 링크를 메신저로 보내세요. 지금의 견종·이름·색·성장·배고픔 정도와 내가 자주 한 활동 종류가 담깁니다."));
    } else p.appendChild(el("p", "gm-rule", "먼저 내 강아지의 이름을 지어 주세요."));
    p.appendChild(el("h3", "", "받은 링크로 초대하기"));
    var r2 = el("form", "gm-row"), inp = el("input"), go_ = el("button", "buy", "초대"); inp.placeholder = "받은 링크를 붙여 넣으세요"; inp.setAttribute("aria-label", "받은 초대 링크"); go_.type = "submit";
    r2.onsubmit = function (e) { e.preventDefault(); if (accept(inp.value)) party(); }; r2.appendChild(inp); r2.appendChild(go_); p.appendChild(r2);
    p.appendChild(el("h3", "", "놀러 온 친구 (" + friends.length + "/3)"));
    if (!friends.length) p.appendChild(el("p", "gm-rule", "아직 없어요. 친구에게 초대 링크를 받아 보세요."));
    friends.forEach(function (f) {
      var row = el("div", "gm-row gm-friend"), d = new Date(f.t + 9 * 36e5).toISOString(), bye = el("button", "", "돌려보내기"); bye.type = "button";
      row.appendChild(el("span", "", f.n + " · " + api.friendInfo(f) + " · " + d.slice(5, 10).replace("-", "/") + " " + d.slice(11, 16) + " 모습"));
      bye.onclick = function () { friends = friends.filter(function (x) { return x.i !== f.i; }); store(FKEY, JSON.stringify(friends)); buildGuests(); party(); };
      row.appendChild(bye); p.appendChild(row);
    });
    p.appendChild(el("p", "gm-rule", "친구가 새 링크를 보내면 최신 모습으로 바뀝니다. 밥은 그 강아지의 밥그릇을 눌러 주세요(내 화면에서만 적용). 이동장과 밥그릇은 ‘배치 바꾸기’에서 옮길 수 있습니다. 최대 3마리까지 놀러 올 수 있고, 이 브라우저에만 저장됩니다."));
    shade.hidden = false;
  }
  var inv = el("button", "", "친구 초대"); inv.type = "button"; inv.onclick = party; bar.insertBefore(inv, arr);
  function fromHash() {
    if (location.hash.indexOf("friend=") < 0) return;
    var text = location.hash; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    setMode("fun"); accept(text);
  }
  addEventListener("hashchange", fromHash);

  var stat = el("div", "gm-stat"), statText = el("span"), statBtn = el("button", "", "밥 주기"); statBtn.type = "button"; statBtn.onclick = function () { feed(); }; stat.hidden = true; var en = el("span", "gm-en"), enB = el("b"); en.appendChild(enB); var enT = el("span"); var hu = el("span", "gm-en"), huB = el("b"); hu.appendChild(huB); var huT = el("span", "", "배부름"); stat.appendChild(statText); stat.appendChild(huT); stat.appendChild(hu); stat.appendChild(enT); stat.appendChild(en); stat.appendChild(statBtn);
  var wa = el("span", "gm-en"), waB = el("b"); wa.appendChild(waB); var waT = el("span", "", "수분"); stat.insertBefore(waT, enT); stat.insertBefore(wa, enT);
  var statWrap = el("div"); statWrap.appendChild(stat); A.left.appendChild(statWrap);
  var gbar = el("div", "gm-stat"), gbarKey = ""; gbar.hidden = true; var gbarWrap = el("div"); gbarWrap.appendChild(gbar); A.left.appendChild(gbarWrap);
  function paintGuests() {
    var hungry = guests.filter(function (g) { return gFull(g.f) < .3 && !dining(g); }), k = hungry.map(function (g) { return g.f.i; }).join();
    if (k === gbarKey) return; gbarKey = k; gbar.textContent = ""; gbar.hidden = !k; if (!k) return;
    gbar.appendChild(el("span", "", "친구 밥"));
    hungry.forEach(function (g) { var b = el("button", "", g.f.n + " 밥 주기"); b.type = "button"; b.onclick = function () { feedGuest(g.f.i); }; gbar.appendChild(b); });
  }
  var statAt = 0;
  function paintStat() {
    var api = window.pupApi; if (!api || !api.name()) { stat.hidden = true; return; }
    var b = api.body(); stat.hidden = false; statText.textContent = api.name() + " · " + b.stage + " · " + b.kg + "kg · 키 " + b.cm + "cm";
    var v = BR.energy(), pc = Math.round(v.e / v.max * 100); var full = api.full(), hungry = full < .3; huB.style.width = Math.round(full * 100) + "%"; huB.style.background = full < .25 ? "#ffc83d" : "#f2a65a"; huT.textContent = hungry ? "배고픔" : "배부름"; statBtn.classList.toggle("want", hungry); if (objs.bowl) objs.bowl.e.classList.toggle("want", hungry);
    var wv = api.water(); waB.style.width = Math.round(wv * 100) + "%"; waB.style.background = wv < .3 ? "#ffc83d" : "#6fc3f2"; waT.textContent = wv < .3 ? "목마름" : "수분";
    enT.textContent = v.resting ? "쉬는 중" : "체력"; enB.style.width = pc + "%"; enB.style.background = v.resting || pc < 30 ? "#ffc83d" : "#7fe0a0"; en.title = "체력 " + pc + "%";
    var t = objs.bowl && objs.bowl.e.querySelector("text"); if (t) t.textContent = api.name();
  }

  /* ---- 크리스마스 트리: 2026년 12월 25일(한국시간)까지 ---- */
  var XMAS_UNTIL = Date.parse("2026-12-26T00:00:00+09:00");
  var TREE = (function () {
    var dot = function (x, y, c, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 4.2) + '" fill="' + c + '"/><circle cx="' + (x - 1.3) + '" cy="' + (y - 1.3) + '" r="1.2" fill="#fff" opacity=".8"/>'; };
    var lamp = function (x, y, c, late) { return '<g class="gm-tw" style="animation-delay:-' + late + 's"><circle cx="' + x + '" cy="' + y + '" r="4.6" fill="' + c + '" opacity=".35"/><circle cx="' + x + '" cy="' + y + '" r="2.1" fill="' + c + '"/></g>'; };
    var tier = function (top, bot, half, fill) { var w = half * 2 / 4, d = "M56 " + top + " Q" + (56 + half * .45) + " " + (bot - 18) + " " + (56 + half) + " " + bot; for (var i = 0; i < 4; i++) d += " q" + -w / 2 + " 9 " + -w + " 0"; return '<path d="' + d + " Q" + (56 - half * .45) + " " + (bot - 18) + " 56 " + top + 'Z" fill="' + fill + '" stroke="#17533a" stroke-width="1.4" stroke-linejoin="round"/>'; };
    var art = '<ellipse cx="56" cy="151" rx="46" ry="5" fill="#000" opacity=".16"/>' +
      '<rect x="49" y="120" width="14" height="22" fill="#8a5a34"/><path d="M40 136 H72 L68 152 H44Z" fill="#c4242b"/><path d="M39 136 H73" stroke="#ffd24d" stroke-width="4" stroke-linecap="round"/>' +
      tier(66, 130, 50, "#1f6f4a") + tier(42, 100, 40, "#258057") + tier(18, 68, 29, "#2c9163") +
      '<path d="M37 60 Q56 72 74 56 M27 90 Q56 108 83 84 M18 120 Q58 140 96 110" fill="none" stroke="#ffd24d" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>' +
      dot(46, 50, "#e0533d") + dot(65, 45, "#5fb6e8", 3.6) + dot(38, 84, "#ffd24d") + dot(60, 80, "#e0533d") + dot(77, 90, "#f27a9b", 3.8) + dot(30, 116, "#5fb6e8") + dot(54, 113, "#f27a9b") + dot(79, 119, "#e0533d") + dot(66, 104, "#ffd24d", 3.4) +
      '<rect x="12" y="135" width="21" height="17" rx="2" fill="#3f7fd6"/><path d="M22.5 135 V152 M12 142 H33" stroke="#fff" stroke-width="3"/><path d="M22.5 135 q-9 -9 -6 0 M22.5 135 q9 -9 6 0" fill="none" stroke="#fff" stroke-width="2"/>' +
      '<rect x="81" y="138" width="17" height="14" rx="2" fill="#e0533d"/><path d="M89.5 138 V152 M81 144 H98" stroke="#ffd24d" stroke-width="2.6"/><path d="M89.5 138 q-7 -8 -5 0 M89.5 138 q7 -8 5 0" fill="none" stroke="#ffd24d" stroke-width="1.8"/>';
    var glow = lamp(55, 36, "#fff3a8", 0) + lamp(40, 64, "#ffb3b3", .5) + lamp(72, 66, "#bfe8ff", 1) + lamp(48, 95, "#fff3a8", .8) + lamp(73, 76, "#fff3a8", 1.3) + lamp(22, 123, "#ffb3b3", .2) + lamp(43, 124, "#bfe8ff", 1.1) + lamp(68, 126, "#fff3a8", .6) + lamp(91, 122, "#bfe8ff", 1.5) +
      '<g class="gm-star"><circle cx="56" cy="17" r="14" fill="#ffe27a" opacity=".3"/><path d="M56 3 L60 12.5 L70 13.3 L62.4 19.8 L64.8 29.6 L56 24.3 L47.2 29.6 L49.6 19.8 L42 13.3 L52 12.5Z" fill="#ffd24d" stroke="#d99a12" stroke-width="1.2" stroke-linejoin="round"/></g>';
    return { n: "크리스마스 트리", w: 112, h: 156, art: art, night: glow };
  })();
  setInterval(function () { if (Date.now() >= XMAS_UNTIL && objs.xtree) { objs.xtree.e.remove(); delete objs.xtree; } }, 30000);

  /* ---- 들판에 놓기 ---- */
  var objs = {}, house, face, houseX = 0, built = false;
  function K() { return A.width() < 700 ? .62 : 1; }
  /* 물건 위치: x 는 가로, d 는 안쪽(화면 위쪽)으로 들어간 깊이. 옮긴 위치는 PC·휴대전화 화면을 따로 이 브라우저에 저장한다 */
  var MOVABLE = { xtree: 1, house: 1, bowl: 1, puddle: 1, feeder: 1, fountain: 1, hurdle: 1, tunnel: 1, slide: 1, pool: 1 };
  var arranging = false, drag = null;
  function lay() { return A.width() < 700 ? "m" : "w"; }
  function maxD() { return Math.round(A.height() * .22); }
  function Z(d, bias) { return 1000 - Math.round(d) * 4 + (bias || 0); }      // 안쪽에 있을수록 뒤에 그린다
  function clampD(d) { return Math.max(0, Math.min(maxD(), d)); }
  function clampX(id, v, width) { var W = A.width(), m = PLAY[id] ? Math.min(W / 2, 60 + 100 * K()) : width / 2 + 2; return Math.max(m, Math.min(W - m, v)); }
  function setPos(o) { o.e.style.left = o.x - o.it.w * o.k / 2 + "px"; o.e.style.bottom = o.base + o.d + "px"; o.e.style.zIndex = o.flat ? 100 : Z(o.d, o.bias); }
  function place(id, it, x, base, d, bias) {
    var k = K() * (it.s || 1), e = el("button", "gm-obj"); e.type = "button"; e.title = it.n; e.style.width = it.w * k + "px"; e.style.height = it.h * k + "px";
    e.innerHTML = svg(it.w, it.h, it.art, it.night); sc.appendChild(e);
    var o = objs[id] = { e: e, x: x, it: it, home: x, k: k, base: base, d: d || 0, bias: bias || 0, flat: id === "puddle" };
    var p = MOVABLE[id] && S.pos && S.pos[lay()] && S.pos[lay()][id];
    if (p) { o.x = clampX(id, p[0] * A.width(), it.w * k); o.d = clampD(p[1] * maxD()); }
    setPos(o);
    if (MOVABLE[id]) movable(id, e);
    return e;
  }
  function moveTo(id, x, d) {
    var o = objs[id]; if (!o) return;
    o.x = clampX(id, x, o.it.w * o.k); o.d = clampD(d); setPos(o);
    if (id === "house") houseX = o.x;
    if (id === "bowl" && objs.feeder) { var f = objs.feeder; f.x = o.x; f.d = o.d; setPos(f); }      // 급식기는 밥그릇에 붙어 다닌다
  }
  function movable(id, e) {
    var lead = id === "feeder" ? "bowl" : id;
    e.classList.add("gm-move");
    e.addEventListener("pointerdown", function (ev) { if (!arranging || !objs[lead]) return; ev.preventDefault(); if (e.setPointerCapture) e.setPointerCapture(ev.pointerId); drag = { e: e, px: ev.clientX, py: ev.clientY, x: objs[lead].x, d: objs[lead].d, moved: false }; });
    e.addEventListener("pointermove", function (ev) { if (!drag || drag.e !== e) return; drag.moved = true; moveTo(lead, drag.x + ev.clientX - drag.px, drag.d - (ev.clientY - drag.py)); });
    e.onpointerup = e.onpointercancel = function () {
      if (!drag || drag.e !== e) return; var moved = drag.moved; drag = null; if (!moved) return;
      var o = objs[lead]; S.pos = S.pos || {}; (S.pos[lay()] = S.pos[lay()] || {})[lead] = [o.x / A.width(), o.d / maxD()]; save();
    };
  }
  function tap(fn) { return function () { if (!arranging) fn(); }; }
  function build() {
    Object.keys(objs).forEach(function (i) { objs[i].e.remove(); }); objs = {}; drag = null;
    var W = A.width(), narrow = W < 700, k = K(), h = HOUSE[S.house] || HOUSE.h0;
    var hx = narrow ? W - h.w * k / 2 - 6 : W * .83;
    house = place("house", h, hx, 14, 0, 1); house.classList.add("gm-house"); houseX = objs.house.x;
    house.onclick = tap(function () { if (inside) speak(wet ? "그치면 나갈래요" : BR.line(awake ? "loafBusy" : "sleep"), houseX); });
    face = el("div", "gm-face"); var fs = 40 * k; face.style.width = fs + "px"; face.style.height = fs + "px"; face.style.left = h.door[0] * k - fs / 2 + "px"; face.style.top = (h.door[1] * k - fs * .5) + "px"; face.hidden = true; house.appendChild(face); inside = false; key = "";
    if (nap) nap.remove(); nap = el("div", "gm-nap"); nap.hidden = true; sc.appendChild(nap); napKey = "";
    if (Date.now() < XMAS_UNTIL) {      // 집 오른쪽 뒤에 트리. 휴대전화는 집이 오른쪽 끝이라 집 뒤에 세운다
      var tr = place("xtree", TREE, narrow ? W - 40 : W * .935, 14, maxD() * (narrow ? .95 : .45), 0); tr.style.cursor = "pointer";
      tr.onclick = tap(function () { if (window.pupApi && window.pupApi.name() && !inside) speak(pickOne(["메리 크리스마스!", "트리 반짝반짝 예뻐요!", "선물 상자 열어 봐도 돼요?"]), x); });
    }
    Object.keys(PLAY).forEach(function (id) { if (S.own[id]) place(id, PLAY[id], W * PLAY[id].at[narrow ? 1 : 0] + PLAY[id].w * k / 2, 14, narrow ? PLAY[id].up || 0 : 0, PLAY[id].z > 4 ? 1 : -2); });
    Object.keys(TOY).forEach(function (id) { if (S.own[id]) throwable(id, place(id, TOY[id], W * TOY[id].at[narrow ? 1 : 0] + 20, 8, 0, 4)); });
    var bs = window.pupApi && window.pupApi.grow ? .6 + .4 * window.pupApi.grow() : 1;      // 아기 때는 밥그릇도 작게
    var bx = hx - h.w * k / 2 - 14 * k;
    var bw = place("bowl", Object.assign({ s: bs }, BOWL), bx, 8, 0, 3); bw.style.cursor = "pointer"; bw.onclick = tap(feed); setFood(food);
    var t = bw.querySelector("text"); if (window.pupApi) t.textContent = window.pupApi.name() || "";
    var pd = place("puddle", PUDDLE, W * (narrow ? .22 : .07), 2); pd.style.cursor = "pointer"; pd.onclick = tap(function () { drink("puddle", true); });
    if (S.own.feeder) { var fd = place("feeder", CARE.feeder, bx, 12, 0, -1); objs.feeder.x = objs.bowl.x; objs.feeder.d = objs.bowl.d; setPos(objs.feeder); fd.style.cursor = "pointer"; fd.onclick = tap(feed); }
    if (S.own.fountain) { var ft = place("fountain", CARE.fountain, bx - 60 * k, 8, 0, -1); ft.style.cursor = "pointer"; ft.onclick = tap(function () { drink("fountain", true); }); }
    q = []; built = true; scene = null; placeCrates();
  }

  /* ---- 강아지 움직임 ---- */
  var dogBtn = el("button", "sc-dog"), say = el("div", "sc-say"); dogBtn.type = "button"; say.hidden = true; say.style.zIndex = 2020; sc.appendChild(dogBtn); sc.appendChild(say);
  var nap, napKey = "", faceKey = "", dep = 0, x = 120, y = 0, dir = 1, q = [], key = "", inside = false, wet = false, sayUntil = 0, now = 0;
  var sayW = 0;
  function speak(text) { say.textContent = window.pupApi.name() + ": " + text; say.hidden = false; sayW = say.offsetWidth; sayUntil = now + Math.max(2400, text.length * 140); placeSay(); }
  function houseD() { return objs.house ? objs.house.d : 0; }
  function inField(v) { return Math.max(60, Math.min(A.width() - 60, v)); }
  function placeSay() {      // 말풍선은 강아지를 따라다닌다. 집 안에 들어가 있을 때만 집 위에 뜬다
    var at = inside ? houseX : x;
    say.style.bottom = (inside && house ? house.offsetHeight + 14 + houseD() : Math.max(72, Math.min(170, mouthH() + 62)) + dep) + "px";
    say.style.transform = "translate(" + Math.max(6, Math.min(A.width() - sayW - 6, at - 50)).toFixed(1) + "px," + (inside ? 0 : y).toFixed(1) + "px)";
  }
  function ctx() { var w = A.wx(), h = A.sun(); return { temp: w.temp, type: w.type, day: h.h > h.r && h.h < h.s }; }
  dogBtn.onclick = function () { var w = window.pupApi && window.pupApi.pet(); if (w) speak(BR.line("pet"), x); };
  function go(to, o) { o = o || {}; if (o.y == null) o.y = 0; o.to = inField(to); q.push(o); }
  function plan(what) {
    var W = A.width(), k = K(), o = objs[what], names = Object.keys(objs).filter(function (i) { return PLAY[i] || TOY[i]; });
    var up;
    if (!what) {
      var ready = names.filter(function (i) { return i !== lastAct && now - (usedAt[i] || 0) > 35000 && !(snowy && i === "pool"); });
      if (ready.length && !TOY[lastAct] && !PLAY[lastAct] && Math.random() < .55) what = ready[Math.floor(R(0, ready.length))];
      else { var slow = window.pupApi.hunger() >= 2, idle = ["walk", "walk", "sniff", "rest", "zoom", "spin"].filter(function (i) { return i !== lastAct && !(slow && (i === "zoom" || i === "spin")); }); what = idle[Math.floor(R(0, idle.length))]; }
    }
    lastAct = what; if (objs[what]) usedAt[what] = now; o = objs[what];
    var COST = { hurdle: 12, tunnel: 10, slide: 12, pool: 10, ball: 14, disc: 18, bone: 6, zoom: 10, spin: 5, walk: 3, sniff: 1 };
    BR.spend((COST[what] || 0) * (byUser ? 1 : .4)); byUser = false;
    if (what === "ball" || what === "disc") { var toward = o.x < W * .45 ? 1 : -1; o.free = { vx: toward * R(260, 380) * k, vy: what === "disc" ? R(260, 320) : R(330, 420), disc: what === "disc" }; o.h = o.h || 1; fetch_(what); joinToy(what); return; }
    var od = o ? o.d : 0;      // 놓아 둔 자리의 깊이를 따라간다
    if (what === "hurdle") { var a = o.x - 95 * k, b = o.x + 95 * k; go(a, { d: od }); go(b, { arc: 70 * k }); q.push({ wait: 1 }); go(b + 20); }
    else if (what === "tunnel") { go(o.x - 110 * k, { d: od }); go(o.x + 110 * k, { slow: .8 }); q.push({ wait: 1 }); }
    else if (what === "slide") { var left = o.x - 80 * k; go(left + 26 * k, { d: od }); go(left + 56 * k, { y: -84 * k, slow: .35 }); q.push({ wait: .5, say: "야호!" }); go(left + 165 * k, { slow: .9 }); q.push({ wait: 1 }); go(left + 185 * k); }
    else if (what === "pool") { go(o.x - 90 * k, { d: od }); go(o.x, { arc: 50 * k, y: -8 * k }); q.push({ wait: 2.2, say: "첨벙첨벙!" }); go(o.x + 90 * k, { arc: 40 * k }); }
    else if (what === "bone") { go(o.x - 36 * k, { d: 0 }); q.push({ eat: 2.6, left: 2.6, chew: true }); }
    else if (what === "sniff") { go(x + R(-110, 110), { slow: .35 }); q.push({ wait: 1.8, say: "킁킁…" }); go(x + R(-90, 90), { slow: .35 }); q.push({ wait: 1 }); }
    else if (what === "rest") { q.push({ wait: R(3, 6), say: Math.random() < .75 ? BR.line("idle", ctx()) : "" }); }
    else if (what === "zoom") { var z = x < W * .4 ? W * .65 : W * .1; go(z, { slow: 1.7 }); go(x, { slow: 1.7 }); q.push({ wait: 1.5, say: "신난다!" }); }
    else if (what === "spin") { for (var j = 0; j < 6; j++) go(x + (j % 2 ? 0 : 26), { slow: .7 }); q.push({ wait: 1.2, say: "내 꼬리 어디 갔지?" }); }
    else { go(R(W * .08, W * .72), { d: Math.random() < .5 ? R(0, maxD() * .7) : dep }); q.push({ wait: R(1, 3) }); }
    if (PLAY[what]) joinPath(); else if (what === "bone") joinToy(what);
  }
  var lastAct = "", usedAt = {}, food = 0, byUser = false;
  function setFood(v) { food = v; var f = objs.bowl && objs.bowl.e.querySelector(".food"); if (f) { f.style.transform = "scale(" + (.3 + .7 * v) + "," + v + ")"; f.style.display = v > .02 ? "" : "none"; } }
  function eating() { return q.some(function (m) { return m.eat != null && !m.drink; }); }
  function drinking() { return q.some(function (m) { return m.drink; }); }
  function stepOut() { if (inside) { inside = false; x = houseX; dep = houseD(); } }
  function drink(id, byClick) {              // 웅덩이(왼쪽을 보고)나 급수기(오른쪽을 보고)로 가서 마신다
    var o = objs[id]; if (plain() || arranging || !o || !window.pupApi) return;
    if (byClick) {
      if (inside && !wet) { speak(BR.line(awake ? "loafBusy" : "sleep"), houseX); return; }
      if (drinking()) return;
      if (window.pupApi.water() > .9) { speak("지금은 목 안 말라요", inside ? houseX : x); return; }
      stepOut();
    }
    release(); q = [];
    var face = id === "puddle" ? -1 : 1, off = (window.pupApi.mouth() * 1.225 - 6) * dk(), at = o.x - face * off;
    if (at !== inField(at)) { face = -face; at = o.x - face * off; }      // 화면 끝이면 반대쪽에서 마신다
    go(at - face * 30, { d: o.d }); go(at, { slow: .5 }); q.push({ eat: 3, left: 3, drink: true, face: face, where: id }); q.push({ wait: .8, say: BR.line("drank") });
  }
  function serve() {                         // 밥을 담으면 밥그릇으로 가서 먹는다
    if (plain() || arranging || !objs.bowl || !window.pupApi) return;
    setFood(1); release(); q = [];
    stepOut();
    var o = objs.bowl, face = 1, off = (window.pupApi.mouth() * 1.225 - 6) * dk(), at = o.x - off;
    if (at !== inField(at)) { face = -1; at = o.x + off; }
    speak("밥이다!", x); go(at - face * 30, { d: o.d }); go(at, { slow: .5 }); q.push({ eat: 5, left: 5, face: face }); q.push({ wait: .8, say: BR.line("full") });
  }
  addEventListener("pup-feed", serve);
  function feed() {
    if (arranging || !window.pupApi || !window.pupApi.name()) return;
    if (eating()) return;
    var m = window.pupApi.feed();            // 0 이면 밥을 줌 → pup-feed 신호가 온다
    if (m) speak(["아직 배불러요.", "지금은 괜찮아요!", "배가 빵빵해요."][Math.floor(Math.random() * 3)], x);
  }
  function place2(o) { o.e.style.left = o.x - o.it.w * K() / 2 + "px"; o.e.style.transform = "translateY(" + -(o.h || 0) + "px) rotate(" + (o.r || 0) + "deg)"; }
  function throwable(id, e) {
    var o = objs[id], pts = null, moved = false;
    e.classList.add("gm-toy"); e.title = o.it.n + " (끌어서 던지기)";
    e.onpointerdown = function (ev) { ev.preventDefault(); if (e.setPointerCapture) e.setPointerCapture(ev.pointerId); var r = sc.getBoundingClientRect(); pts = [{ x: ev.clientX - r.left, y: ev.clientY - r.top, t: performance.now() }]; moved = false; o.free = null; o.held = true; if (carry === o) carry = null; };
    e.onpointermove = function (ev) {
      if (!pts) return; var r = sc.getBoundingClientRect(), p = { x: ev.clientX - r.left, y: ev.clientY - r.top, t: performance.now() };
      if (Math.abs(p.x - pts[0].x) + Math.abs(p.y - pts[0].y) > 8) moved = true;
      pts.push(p); while (pts.length > 2 && p.t - pts[1].t > 120) pts.shift();
      if (!moved) return;
      o.x = Math.max(14, Math.min(A.width() - 14, p.x)); o.h = Math.max(0, Math.min(A.height() - 40, A.height() - 16 - p.y)); place2(o);
    };
    e.onpointerup = e.onpointercancel = function (ev) {
      if (!pts) return; var a = pts[0], b = pts[pts.length - 1], tm = Math.max(30, performance.now() - a.t) / 1000; pts = null; o.held = false;
      if (!moved) { if (window.pupApi.name() && !inside && !shelter && !eating()) { release(); q = []; lastAct = ""; byUser = true; if (TOY[id]) { BR.track("toy"); BR.played(id); } plan(id); } else { if (window.pupApi.name() && BR.energy().resting) speak(BR.line(awake ? "loafBusy" : "sleepy"), houseX); joinToy(id); } return; }
      var cap = function (v) { return Math.max(-1400, Math.min(1400, v)); };
      o.free = { vx: cap((b.x - a.x) / tm), vy: cap((a.y - b.y) / tm), disc: id === "disc" }; BR.track("toss"); BR.played(id);
      if (id === "disc") { o.free.vx = Math.max(-750, Math.min(750, o.free.vx)); o.free.vy = Math.max(420, Math.min(700, Math.abs(o.free.vy))); o.h = Math.max(1, o.h || 0); }   // 원반은 살짝 떠오른다
      if (wet) speak("비 오니까 그치면 놀아요", houseX);
      else if (BR.energy().resting) speak(BR.line(awake ? "loafBusy" : "sleepy"), houseX);
      else if (window.pupApi && window.pupApi.name() && !eating()) { release(); lastAct = id; usedAt[id] = now; BR.spend({ disc: 18, ball: 14, bone: 10 }[id]); fetch_(id); speak(BR.line("fetch"), x); }
      joinToy(id);      // 내 강아지가 쉬는 중이어도 친구들은 쫓아간다
    };
  }
  function fly(o, f, s, dt, W, H) {          // 한 걸음 계산 (실제 움직임과 예측에 같이 쓴다)
    f.vy -= (f.disc ? 420 : 1300) * dt; if (f.disc) { f.vy = Math.max(f.vy, -130); f.vx *= 1 - .6 * dt; }
    s.x += f.vx * dt; s.h += f.vy * dt;
    if (s.x < 14 || s.x > W - 14) { s.x = Math.max(14, Math.min(W - 14, s.x)); f.vx *= -.6; }
    if (s.h > H - 40) { s.h = H - 40; f.vy = 0; }
    if (s.h <= 0) { s.h = 0; if (f.disc) { f.vy = 0; f.vx *= Math.pow(.02, dt); return Math.abs(f.vx) < 14; } if (Math.abs(f.vy) < 90) { f.vy = 0; f.vx *= Math.pow(.04, dt); return Math.abs(f.vx) < 14; } f.vy *= -.45; f.vx *= .7; }
    return false;
  }
  function physics(o, dt) {
    var f = o.free, st_ = { x: o.x, h: o.h || 0 }, done = false;
    for (var left = dt; left > 0; left -= 1 / 60) done = fly(o, f, st_, Math.min(left, 1 / 60), A.width(), A.height()) || done;
    o.x = st_.x; o.h = st_.h; o.r = f.disc ? Math.sin(now / 90) * 8 : (o.r || 0) + f.vx * dt * 1.2;
    if (done) { o.free = null; o.r = 0; }
    place2(o);
  }
  var carry = null;                          // 강아지가 물고 있는 장난감
  function dk() { return A.width() < 700 ? .765 : 1; }
  function mouthH() { return 10 + (122 - window.pupApi.mouthY()) * 1.225 * dk(); }
  function mouthDx() { return window.pupApi.mouth() * 1.225 * dk(); }
  function release() { if (carry) { carry.h = 0; carry.r = 0; place2(carry); carry.e.style.zIndex = Z(0, 4); carry = null; } }
  function catchPoint(o) {                   // 원반이 내려올 때 뛰어서 닿는 지점을 미리 계산
    var f = { vx: o.free.vx, vy: o.free.vy, disc: true }, p = { x: o.x, h: o.h || 0 }, base = mouthH(), reach = 105 * dk(), half = 8 + o.it.h * K() / 2;
    for (var t = 0; t < 8; t += 1 / 60) {
      var done = fly(o, f, p, 1 / 60, A.width(), A.height()), high = half + p.h - base;
      if (f.vy < 0 && t > .45 && high <= reach && high >= 0) {
        var d = p.x > x ? 1 : -1, to = Math.max(60, Math.min(A.width() - 60, p.x - d * mouthDx()));
        if (Math.abs(to - x) / (t - .35) < 800) return { t: t, x: p.x, to: to, face: d, jump: Math.max(30, high) };
      }
      if (done || p.h <= 0) return null;
    }
    return null;
  }
  function fetch_(id) {                      // 던진 것을 가지러 간다. 원반은 가능하면 공중에서 잡는다
    var o = objs[id]; if (!o || !window.pupApi) return;
    if (id === "disc" && o.free) {
      var c = catchPoint(o);
      if (c) {
        q = [{ to: c.to, y: 0, d: 0, dur: Math.max(.1, c.t - .35) }, { jump: .7, high: c.jump, id: id, face: c.face }]; return;
      }
      q = [{ chase: id, missed: true }]; return;
    }
    q = [{ chase: id }];
  }

  var flying = [];
  function step(dt, speed) {
    var m = q[0]; if (!m) return false;
    if (m.jump) {
      var d_ = objs[m.id]; if (!m.t) { m.t = 0; dir = m.face; }
      m.t += dt; var pj = Math.min(1, m.t / m.jump); y = -Math.sin(Math.PI * pj) * m.high;
      if (!m.got && pj >= .5 && d_ && !d_.held) { m.got = 1; d_.free = null; carry = d_; speak(BR.line("catch"), x); }
      if (pj >= 1) { y = 0; q.shift(); if (m.got) q.unshift({ wait: 1.4, drop: true }); else q.unshift({ chase: m.id, missed: true }); }
      return false;
    }
    if (m.chase) {
      var c = objs[m.chase]; if (!c) { q.shift(); return false; }
      var goal = Math.max(60, Math.min(A.width() - 60, c.x - 34 * dir)), d = goal - x;
      if (dep > 0) dep = Math.max(0, dep - speed * dt);      // 장난감은 맨 앞줄에 있다
      if (Math.abs(d) > 6 || dep > 1) { if (Math.abs(d) > 40) dir = d > 0 ? 1 : -1; x += Math.sign(d) * Math.min(Math.abs(d), speed * 1.4 * dt); y = 0; return true; }
      if (c.free || c.held) return false;
      q.shift(); q.unshift(m.chase === "bone" ? { eat: 2.4, left: 2.4, chew: true } : { wait: 1.4, say: BR.line(m.missed ? "miss" : "catch") }); return false;
    }
    if (m.eat != null) {
      if (m.drink) dir = m.face; else if (!m.chew) { dir = m.face || 1; setFood(Math.max(0, m.left / m.eat)); }
      if (!m.said) { speak(BR.line(m.drink ? "drink" : "eat"), x); m.said = 1; }
      m.left -= dt; if (m.left <= 0) { if (m.drink) window.pupApi.drink(); else if (!m.chew) setFood(0); q.shift(); } return false;
    }
    if (m.hold) { dir = m.face; return false; }
    if (m.wait != null) { if (!m.said && m.say) { speak(m.say, x); m.said = 1; } m.wait -= dt; if (m.wait <= 0) { q.shift(); if (m.drop) release(); } return false; }
    if (!m.from) { m.from = { x: x, y: y, d: dep }; if (m.d == null) m.d = dep; m.len = m.dur || Math.max(.25, Math.sqrt(Math.pow(m.to - x, 2) + Math.pow((m.d - dep) * 1.4, 2)) / (speed * (m.slow || 1))); m.t = 0; if (Math.abs(m.to - x) > 2) dir = m.to > x ? 1 : -1; }
    m.t += dt; var p = Math.min(1, m.t / m.len), ty = m.y != null ? m.y : m.from.y;
    dep = m.from.d + (m.d - m.from.d) * p; x = m.from.x + (m.to - m.from.x) * p; y = m.from.y + (ty - m.from.y) * p - (m.arc ? Math.sin(Math.PI * p) * m.arc : 0);
    if (p >= 1) { y = ty; q.shift(); }
    return true;
  }
  var guests = [], scene = null, sceneNo = 0, socialAt = 0, lastAct2 = "";
  function pickOne(a) { return a[Math.floor(R(0, a.length))]; }
  /* ---- 놀러 온 강아지의 밥: 링크에 담긴 배고픔에서 시작해 시간이 지나면 고파지고, 내 화면에서 밥을 주면 채워진다 ---- */
  var HR = 36e5;
  function lastFed(f) { return Math.min(Date.now(), Math.max(f.fed || 0, f.t - [0, 3, 24, 72][f.h] * HR)); }
  function gHunger(f) { var h = (Date.now() - lastFed(f)) / HR; return h < 3 ? 0 : h < 24 ? 1 : h < 72 ? 2 : 3; }
  function gFull(f) { return Math.max(0, Math.min(1, (lastFed(f) + 3 * HR - Date.now()) / (3 * HR))); }
  function asNow(g) { return Object.assign({}, g.f, { h: g.h }); }
  function dining(g) { return !!g.path && g.path.some(function (m) { return m.eat != null; }); }
  function bowlFood(o, v) { var f = o && o.e.querySelector(".food"); if (f) { f.style.transform = "scale(" + (.3 + .7 * v) + "," + v + ")"; f.style.display = v > .02 ? "" : "none"; } }
  function bowlSpot(g) {            // 밥그릇에 입이 닿는 자리
    var o = objs["gbowl_" + g.f.i], face = 1, off = (window.pupApi.friendMouth(asNow(g)) * 1.225 - 6) * dk(), at = o.x - off;
    if (at !== inField(at)) { face = -1; at = o.x + off; }
    return { to: at, d: o.d, face: face };
  }
  function feedGuest(id) {
    var g = guests.filter(function (x) { return x.f.i === id; })[0]; if (!g || arranging || !objs["gbowl_" + id] || dining(g)) return;
    if (gFull(g.f) >= .7) { g.text = "아직 배불러요."; return; }      // 내 강아지와 같이 게이지가 70% 아래면 먹는다
    g.f.fed = Date.now(); store(FKEY, JSON.stringify(friends));
    if (g.rest) { var c = objs["crate_" + id]; if (c && g.rest.state === "in" && !g.rest.awake) { g.x = inField(c.x); g.dep = c.d; } g.rest = null; }
    g.play = g.to = null; g.y = 0; g.energy = Math.min(100, g.energy + 25); g.nap = Math.max(g.nap, 40);
    var s = bowlSpot(g); g.text = "밥이다!"; bowlFood(objs["gbowl_" + id], 1);
    g.path = [{ to: s.to - s.face * 30, d: s.d }, { to: s.to, d: s.d, slow: .5 }, { eat: 5, left: 5, face: s.face }, { wait: .8, say: pickOne(["잘 먹었습니다!", "배부르다~ 고마워!", "여기 밥 맛있다!"]) }];
  }
  function guestWake(g) {           // 장난감·놀이기구 소리에 이동장에서 나온다 (막 들어간 아이는 더 쉰다). 밥 먹는 중이면 마저 먹는다
    if (dining(g)) return false;
    if (!g.rest) return true;
    if (g.rest.state === "in" && g.rest.t < 6) return false;
    var c = objs["crate_" + g.f.i]; if (c && g.rest.state === "in" && !g.rest.awake) { g.x = inField(c.x); g.dep = c.d; }
    g.rest = null; g.energy = Math.max(g.energy, 70); return true;
  }
  function joinToy(id) {            // 장난감: 놀러 온 강아지들도 같이 쫓아간다
    if (wet || arranging || !objs[id]) return;
    guests.forEach(function (g, i) { if (!guestWake(g)) return; g.energy -= 12; g.play = { id: id, t: 0, side: [1, -1, 2][i] || 1, rest: null, hop: 0 }; g.path = null; g.to = null; g.y = 0; if (!i) g.text = id === "bone" ? "뼈다귀다!" : "나도 갈래!"; });
  }
  function joinPath() {             // 놀이기구: 내 강아지가 가는 길을 한 마리씩 뒤따라간다
    if (wet || arranging || !q.length) return;
    var way = q.filter(function (m) { return m.to != null || m.wait != null; });
    var ahead = way.length > 1 && way[1].to != null && way[1].to < way[0].to ? -1 : 1;
    guests.forEach(function (g, i) {
      if (!guestWake(g)) return; g.energy -= 12;
      var copy = way.map(function (m) { return { to: m.to, y: m.y, d: m.d, arc: m.arc, slow: m.slow, wait: m.wait }; });
      var last = copy.filter(function (m) { return m.to != null; }).pop(); if (last) last.to = inField(last.to - ahead * 55 * i * dk());      // 끝에서 겹쳐 서지 않게
      g.path = [{ to: inField(way[0].to - ahead * 60 * (i + 1) * dk()), d: way[0].d }, { wait: .4 + .8 * i }].concat(copy); g.play = null; g.to = null; g.y = 0; if (!i) g.text = "나도 할래!";
    });
  }

  /* ---- 초대한 강아지의 이동장 ---- */
  var CRATE_COLOR = ["#4f86c6", "#d9789a", "#5f9e6e"];
  function crate(i, name) {
    return { n: name + "의 이동장", w: 112, h: 86, art: '<path d="M40 16V9q0-6 6-6h20q6 0 6 6v7" fill="none" stroke="#3d4663" stroke-width="5"/><rect x="6" y="14" width="100" height="68" rx="15" fill="' + CRATE_COLOR[i % 3] + '"/><rect x="6" y="46" width="100" height="5" fill="#000" opacity=".12"/><path d="M29 82V48q0-17 18-17h18q18 0 18 17v34Z" fill="#241c2c"/><path d="M13 32h9M13 40h9M90 32h9M90 40h9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><rect x="13" y="80" width="18" height="6" rx="2" fill="#3d4663"/><rect x="81" y="80" width="18" height="6" rx="2" fill="#3d4663"/>' };
  }
  function placeCrates() {
    Object.keys(objs).forEach(function (id) { if (/^(crate|gbowl)_/.test(id)) { objs[id].e.remove(); delete objs[id]; } });
    var W = A.width(), narrow = W < 700, k = K();
    friends.forEach(function (f, i) {
      var id = "crate_" + f.i; MOVABLE[id] = 1;
      var e = place(id, crate(i, f.n), W * (narrow ? .17 + .25 * i : .15 + .12 * i), 14, maxD() * .65, 0); e.style.cursor = "pointer";
      var plate = el("div", "gm-plate", f.n); plate.style.top = 15 * k + "px"; e.appendChild(plate);
      var fc = el("div", "gm-face"), fs = 40 * k; fc.style.width = fc.style.height = fs + "px"; fc.style.left = 56 * k - fs / 2 + "px"; fc.style.top = 62 * k - fs * .5 + "px"; fc.hidden = true; e.appendChild(fc); objs[id].face = fc;
      e.onclick = tap(function () {
        var g = guests.filter(function (x) { return x.f.i === f.i; })[0]; if (!g || wet) return;
        if (dining(g)) return;
        if (g.rest) g.text = g.rest.awake ? "지금 쉬는 중이야~" : "쿨쿨… 조금만 더…"; else { g.rest = { state: "go" }; g.play = g.path = g.to = null; g.text = "그럼 좀 쉴게!"; }
      });
      var bid = "gbowl_" + f.i; MOVABLE[bid] = 1;
      var art = BOWL.art.replace("#e0533d", CRATE_COLOR[i % 3]).replace('stroke="#b83c29"', 'stroke="#000" stroke-opacity=".25"');
      var bw = place(bid, { n: f.n + "의 밥그릇 (누르면 밥 주기)", w: BOWL.w, h: BOWL.h, art: art, s: .6 + .4 * Math.min(1, f.d / 30) }, objs[id].home + 62 * k, 8, maxD() * .3, 3);
      bw.style.cursor = "pointer"; bw.onclick = tap(function () { feedGuest(f.i); }); bw.querySelector("text").textContent = f.n; bowlFood(objs[bid], 0);
    });
  }
  function buildGuests() {
    guests.forEach(function (g) { g.e.remove(); g.tag.remove(); g.say.remove(); }); guests = []; scene = null;
    q = q.filter(function (m) { return !m.hold; });
    var api = window.pupApi; if (!api) return;
    friends.forEach(function (f) {
      var e = el("button", "sc-dog gm-guest"), tag = el("div", "gm-tag", f.n), bubble = el("div", "sc-say"); e.type = "button"; e.title = f.n + " 쓰다듬기"; e.innerHTML = api.friendSide(f);
      bubble.hidden = true; bubble.style.zIndex = 2020; sc.appendChild(e); sc.appendChild(tag); sc.appendChild(bubble);
      var g = { f: f, e: e, tag: tag, say: bubble, x: R(70, Math.max(80, A.width() - 70)), dep: R(0, maxD() * .6), dir: 1, to: null, wait: R(.5, 2), until: 0, text: "", energy: 100, nap: R(40, 80), rest: null, met: false, h: gHunger(f), shown: -1, beg: 12000 + 5000 * guests.length };
      e.onclick = function () { if (!arranging) g.text = g.h ? "꼬르륵… 밥그릇 눌러 줘!" : pickOne(["멍!", "반가워!", "헤헤 좋아"]); };
      guests.push(g);
    });
    if (built) placeCrates();
  }

  /* ---- 강아지끼리: 대화와 장난 ---- */
  function meActor() { var api = window.pupApi; return { me: true, name: api.name(), temper: BR.who().temper, hungry: api.hunger(), habit: BR.habit(), baby: api.grow() < .2 }; }
  function guestActor(g) { return { g: g, name: g.f.n, temper: window.pupApi.friendTemper(g.f), hungry: g.h, habit: g.f.k || 0, baby: g.f.d / 30 < .2 }; }
  function give(who, steps) {
    steps.forEach(function (m) { if (m.to != null) m.to = inField(m.to); });
    if (who.me) q = steps; else { who.g.path = steps; who.g.to = who.g.play = null; who.g.energy -= 7; }
  }
  function stepsOf(who) { return who.me ? q : who.g.path || []; }
  function freeHold(who) { if (who.me) q = q.filter(function (m) { return !m.hold; }); else if (who.g.path) who.g.path = who.g.path.filter(function (m) { return !m.hold; }); }
  function converse(A_, B_, lines, ms) {      // 마주 보고 서서 한 마디씩
    var W = A.width(), mid = inField(R(W * .22, W * .7)), d = R(0, maxD() * .5), off = 66 * dk(), id = ++sceneNo;
    give(A_, [{ to: mid - off, d: d }, { hold: id, face: 1 }]); give(B_, [{ to: mid + off, d: d }, { hold: id, face: -1 }]);
    scene = { id: id, who: [A_, B_], lines: lines, i: 0, next: 0, started: ms };
  }
  function runScene(ms) {
    if (!scene) return;
    var id = scene.id, alive = scene.who.every(function (w) { return stepsOf(w).some(function (m) { return m.hold === id; }); });
    var ready = alive && scene.who.every(function (w) { var s = stepsOf(w)[0]; return s && s.hold === id; });
    if (ready && ms >= scene.next && scene.i < scene.lines.length) {
      var ln = scene.lines[scene.i++], w = scene.who[ln[0]]; if (w.me) speak(ln[1], x); else w.g.text = ln[1];
      scene.next = ms + 2600; return;
    }
    if (!alive || ms - scene.started > 30000 || (ready && ms >= scene.next && scene.i >= scene.lines.length)) { scene.who.forEach(freeHold); scene = null; socialAt = ms + R(8000, 16000); }
  }
  function social(ms) {                       // 가끔 수다를 떨거나 술래잡기·달리기를 한다
    if (scene || ms < socialAt || !guests.length) return;
    if (!socialAt) { socialAt = ms + 3500; return; }
    var free = guests.filter(function (g) { return !g.rest && !g.path && !g.play; });
    var meFree = !inside && !shelter && !carry && !BR.energy().resting && q.every(function (m) { return (m.wait != null && !m.drop) || (m.to != null && !m.arc); });
    var cast = free.map(guestActor).sort(function () { return Math.random() - .5; }); if (meFree) cast.unshift(meActor());
    if (cast.length < 2) { socialAt = ms + 4000; return; }
    var one = cast[0], two = cast[1], fresh = !two.g.met, W = A.width(), k = dk();
    var kind = fresh ? "talk" : pickOne(["talk", "talk", "talk", "chase", "race", "sniff", "hop", "spin"].filter(function (n) { return n !== lastAct2; }));
    lastAct2 = kind; socialAt = ms + R(12000, 20000); chatAt = ms + 30000; if (one.me && kind !== "talk" && kind !== "sniff") BR.spend(4);
    var spot = function () { return { to: inField(R(W * .1, W * .75)), d: R(0, maxD() * .6) }; };
    if (kind === "talk") { two.g.met = true; converse(one, two, BR.talk(one, two, ctx(), fresh && one.me), ms); }
    else if (kind === "sniff") converse(one, two, [[0, "킁킁…"], [1, "킁킁… 좋은 냄새!"], [0, "우린 이제 냄새 친구야!"]], ms);
    else if (kind === "chase") {
      var run = Math.random() < .5 ? [one, two] : [two, one], p = [spot(), spot(), spot()];
      var copy = function (dx, slow) { return p.map(function (s) { return { to: s.to + dx, d: s.d, slow: slow }; }); };
      give(run[0], [{ wait: .9, say: "나 잡아 봐라~" }].concat(copy(0, 1.55), [{ wait: 1.6, say: "헥헥, 졌다!" }]));
      give(run[1], [{ wait: 1.5, say: "거기 서!" }].concat(copy(-62 * k, 1.45), [{ wait: 1, say: "잡았다!" }]));
    } else if (kind === "race") {
      var runners = cast.slice(0, 4), win = Math.floor(R(0, runners.length)), start = W * .1, end = W * .74;
      runners.forEach(function (w, i) {
        var d = maxD() * .24 * i;
        give(w, [{ to: start + 14 * i, d: d, slow: 1.3 }, { wait: 2.2 - (w.me ? 0 : .1), say: i ? "" : "저기까지 달리기! 준비…" }, { to: end + (i === win ? 24 : -18 * i), d: d, slow: i === win ? 1.8 : 1.35 + .05 * i }, { wait: i === win ? 2 : 2.8, say: i === win ? "1등이다!" : i === (win + 1) % runners.length ? "다음엔 꼭 이길 거야!" : "" }]);
      });
    } else if (kind === "hop") {
      var at = spot(), side = 84 * k;
      give(two, [{ to: at.to, d: at.d }, { wait: 5.5 }, { wait: 1.2, say: "우와, 높다!" }]);
      give(one, [{ to: at.to - side, d: at.d }, { wait: .8, say: "내가 뛰어넘어 볼게!" }, { to: at.to + side, d: at.d, arc: 92 * k, slow: 1.1 }, { wait: .9, say: "폴짝!" }, { to: at.to - side, d: at.d, arc: 92 * k, slow: 1.1 }, { wait: 1.2, say: "한 번 더 성공!" }]);
    } else {
      var c = spot(), turns = function (base) { var st_ = [{ to: base, d: c.d }]; for (var j = 0; j < 7; j++) st_.push({ to: base + (j % 2 ? 0 : 28), d: c.d, slow: .8 }); return st_; };
      give(one, turns(c.to - 60 * k).concat([{ wait: 1.4, say: "빙글빙글~" }])); give(two, turns(c.to + 60 * k).concat([{ wait: 2.4, say: "어지러워 ㅋㅋ" }]));
    }
  }

  function guestStep(dt, ms, rain, tw) {
    guests.forEach(function (g, gi) {
      var moving = false, hide = false, W = A.width(), mine = window.pupApi.name(), home = objs["crate_" + g.f.i];
      var walk = function (tx, td, speed) {
        var dx = tx - g.x, dd = td - g.dep, dist = Math.sqrt(dx * dx + dd * dd * 2), st_ = speed * dt;
        if (Math.abs(dx) > 2) g.dir = dx > 0 ? 1 : -1;
        if (dist <= Math.max(st_, 1)) { g.x = tx; g.dep = td; return true; }
        g.x += dx * st_ / dist; g.dep += dd * st_ / dist; moving = dt > 0; return false;
      };
      g.h = gHunger(g.f);
      var pose = g.rest && g.rest.state === "in" && g.rest.awake ? "lie" : "";
      if (g.shown !== g.h + pose) { g.shown = g.h + pose; g.e.innerHTML = window.pupApi.friendSide(asNow(g), pose); }
      var bowl = objs["gbowl_" + g.f.i], slow = g.h >= 2 ? .6 : 1;
      if (g.h && bowl && !arranging && !rain && !scene && !g.rest && !g.path && !g.play && ms > g.beg) {     // 배고프면 가끔 밥그릇 앞에서 조른다
        g.beg = ms + R(35000, 60000); g.to = null; var sp = bowlSpot(g);
        g.path = [{ to: sp.to, d: sp.d }, { wait: 4, say: "꼬르륵… 밥 주세요." }];
      }
      if (!dt && dining(g)) g.path = null;
      if (arranging) { g.path = g.play = g.to = null; g.y = 0; }
      else {
        if (!g.rest) g.energy = Math.min(100, g.energy + dt * .8);
        if (rain && !(g.rest && g.rest.rain) && !dining(g)) { g.rest = { state: "go", rain: true }; g.path = g.play = g.to = null; g.text = "비 온다! 내 집으로!"; }
        if (!g.rest && !g.path && !g.play) {
          g.nap -= dt;                                // 지치지 않아도 가끔은 이동장에서 한숨 잔다
          if (g.energy < 30 || g.nap <= 0) { g.rest = { state: "go" }; g.to = null; g.text = g.energy < 30 ? "헥헥… 좀 쉴게." : "하암~ 한숨 자고 올게."; g.nap = R(70, 140); }
        }
      }
      if (arranging) {}
      else if (g.rest) {
        var rs = g.rest; g.y = 0;
        if (rs.state === "go") { if (!home || walk(inField(home.x), home.d, rain ? 260 : 120 * slow) || !dt) { rs.state = "in"; rs.t = 0; rs.len = R(16, 32); rs.snore = 2; rs.awake = !rain && Math.random() < .5; if (rs.awake && home) { g.x = inField(home.x + 40 * K()); g.dep = Math.max(0, home.d - 14); g.dir = 1; } } }
        else {
          if (rain) rs.awake = false;
          rs.t += dt; if (!rain && !scene && (rs.snore -= dt) <= 0) { rs.snore = rs.awake ? 13 : 9; g.text = rs.awake ? pickOne(["여기서 구경 중이야~", "안 자, 쉬는 거야.", "이 마당 편하다."]) : "쿨쿨…"; }
          if (!rain && (rs.rain || rs.t > rs.len)) { if (home && !rs.awake) { g.x = inField(home.x); g.dep = home.d; } g.rest = null; g.energy = 100; g.wait = 1; g.text = rs.rain ? "비 그쳤다!" : "푹 쉬었어!"; }
        }
        hide = !!(g.rest && g.rest.state === "in" && !g.rest.awake);
      }
      else if (g.path) {
        var m = g.path[0];
        if (!m) { g.path = null; g.y = 0; g.wait = R(1, 3); }
        else if (m.hold) g.dir = m.face;
        else if (m.eat != null) { g.dir = m.face; if (!m.said) { g.text = "냠냠"; m.said = 1; } m.left -= dt; bowlFood(bowl, Math.max(0, m.left / m.eat)); if (m.left <= 0 || !dt) g.path.shift(); }
        else if (m.wait != null) { if (m.say && !m.said) { g.text = m.say; m.said = 1; } m.wait -= dt; if (m.wait <= 0) g.path.shift(); }
        else {
          if (!m.from) { m.from = { x: g.x, y: g.y || 0, d: g.dep }; if (m.d == null) m.d = g.dep; m.len = Math.max(.25, Math.sqrt(Math.pow(m.to - g.x, 2) + Math.pow((m.d - g.dep) * 1.4, 2)) / (170 * slow * (m.slow || 1))); m.t = 0; if (Math.abs(m.to - g.x) > 2) g.dir = m.to > g.x ? 1 : -1; }
          m.t += dt; var p = Math.min(1, m.t / m.len), ty = m.y != null ? m.y : m.from.y;
          g.x = m.from.x + (m.to - m.from.x) * p; g.dep = m.from.d + (m.d - m.from.d) * p; g.y = m.from.y + (ty - m.from.y) * p - (m.arc ? Math.sin(Math.PI * p) * m.arc : 0); moving = dt > 0;
          if (p >= 1) { g.y = ty; g.path.shift(); }
        }
      } else if (g.play) {
        var pl = g.play, toy = objs[pl.id]; pl.t += dt;
        if (!toy || pl.t > 14) { g.play = null; g.y = 0; g.wait = 1; }
        else {
          var busy = toy.free || toy.held || carry === toy;
          var there = walk(inField(toy.x + pl.side * 76 * dk()), Math.min(maxD(), 18 + 17 * gi), (busy ? 250 : 180) * slow);
          if (pl.id === "disc" && toy.free && toy.h > 20 && Math.abs(toy.x - g.x) < 130 && pl.hop <= 0) pl.hop = .5;      // 원반이 지나가면 폴짝
          if (pl.hop > 0) { pl.hop -= dt; g.y = pl.hop > 0 ? -Math.sin(Math.PI * (1 - pl.hop / .5)) * 40 * dk() : 0; }
          if (!busy && there) {
            g.dir = toy.x > g.x ? 1 : -1;
            if (pl.rest == null) { pl.rest = 1.8 + .3 * gi; g.text = pickOne(pl.id === "bone" ? ["같이 씹자!", "나도 한 입!"] : ["또 던져 줘!", "내가 먼저 봤어!", "재밌다!"]); }
            pl.rest -= dt; if (pl.rest <= 0 && !(q[0] && q[0].chew)) { g.play = null; g.y = 0; g.wait = R(1, 3); }
          }
        }
      } else if (g.to) {
        if (walk(g.to.x, g.to.d, 120 * slow)) {
          if (g.to.hi) { g.dir = x > g.x ? 1 : -1; g.text = g.h ? "꼬르륵… 배고파" : pickOne(["놀러 왔어!", mine ? josa(mine, "아", "야") + " 놀자!" : "같이 놀자!", "여기 좋다~"]); }
          g.to = null; g.wait = R(1.5, 5);
        }
      } else if ((g.wait -= dt) <= 0) {
        g.to = mine && !inside && !scene && Math.random() < .25 ? { x: inField(x + (Math.random() < .5 ? -1 : 1) * R(70, 110)), d: dep, hi: true } : { x: R(60, W - 60), d: R(0, maxD() * .7) };
      }
      var w = g.e.offsetWidth || (W < 700 ? 150 : 196), light = "brightness(" + (.7 + .3 * tw) + ")";
      g.e.hidden = g.tag.hidden = hide; g.e.classList.toggle("run", moving); g.e.classList.toggle("eat", !!(g.path && g.path[0] && g.path[0].eat != null));
      if (!dining(g)) bowlFood(bowl, 0);
      if (bowl) bowl.e.classList.toggle("want", gFull(g.f) < .3);
      g.e.style.transform = "translate(" + (g.x - w / 2).toFixed(1) + "px," + ((g.y || 0) - g.dep).toFixed(1) + "px) scaleX(" + g.dir + ")"; g.e.style.filter = light; g.e.style.zIndex = Z(g.dep, 0);
      g.tag.style.transform = "translate(" + (g.x - g.tag.offsetWidth / 2).toFixed(1) + "px," + (-g.dep).toFixed(1) + "px)"; g.tag.style.zIndex = Z(g.dep, 1);
      if (home && home.face) {      // 이동장 안에서는 얼굴만 (잘 때는 눈 감은 얼굴)
        var shut = hide && !rain; home.face.hidden = !hide;
        if (hide && home.shut !== shut + "|" + g.h) { home.shut = shut + "|" + g.h; home.face.innerHTML = window.pupApi.friendFace(asNow(g), shut); }
        home.e.style.setProperty("--dim", (.45 + .55 * tw).toFixed(2));
      }
      if (g.text) { g.say.textContent = g.f.n + ": " + g.text; g.text = ""; g.say.hidden = false; g.until = ms + 2500; }
      if (ms > g.until) g.say.hidden = true;
      else if (!g.say.hidden) {
        var bx = hide && home ? home.x : g.x, bb = hide && home ? home.e.offsetHeight + 16 + home.d : (W < 700 ? 118 : 146) + g.dep;
        g.say.style.bottom = bb + "px"; g.say.style.transform = "translate(" + Math.max(6, Math.min(W - g.say.offsetWidth - 6, bx - 40)).toFixed(1) + "px,0)";
      }
    });
  }

  var lastPlain = 0, begAt = 0, drinkAt = 0, autoAt = 0, shelter = false, greeted = false, snoreAt = 0, chatAt = 0, awake = false, restTurn = 0, snowy = false;
  window.sceneHook = function (ms, dt, type, tw) {
    now = ms; var api = window.pupApi;
    if (ms - statAt > 1000) { statAt = ms; paintStat(); }
    sc.style.setProperty("--dim", (.45 + .55 * tw).toFixed(2));
    var h = objs.house; if (h) h.e.classList.toggle("lit", tw < .5);
    Object.keys(TOY).forEach(function (i) { if (objs[i] && objs[i].free && dt) physics(objs[i], dt); });
    if (api && guests.length) guestStep(dt, ms, type === "rain" || type === "sleet" || type === "thunder", tw);
    paintGuests();
    if (!api || !api.name()) { dogBtn.hidden = true; if (face) face.hidden = true; return; }
    var k = api.key(); if (k !== key) { key = k; dogBtn.innerHTML = api.side(); dogBtn.title = api.name() + " 쓰다듬기"; faceKey = ""; }
    wet = type === "rain" || type === "sleet" || type === "thunder";      // 눈은 맞으며 논다. 비는 집에서 피하되 밥과 물은 나와서 먹는다
    var tired = BR.energy().resting, want = wet || (tired && (shelter || !q.length));   // 하던 놀이는 마치고 쉰다
    if (want !== shelter) {
      shelter = want; release(); q = []; y = 0;
      if (want) { speak(BR.line(wet ? "rain" : "tired"), x); go(houseX, { d: houseD() }); }
      else if (inside) { inside = false; x = houseX - 40 < 60 ? houseX + 40 : houseX - 40; dep = houseD(); speak(BR.line(tired ? "dry" : "wake"), x); }
      greeted = true;
    }
    if (!greeted && !plain() && ms > 1500) { greeted = true; speak(BR.line("greet", ctx()), x); chatAt = ms + 25000; }
    if ((type === "snow") !== snowy) { snowy = type === "snow"; if (snowy && !shelter && !plain() && !eating() && !drinking()) { speak(BR.line("snow"), x); chatAt = ms + 25000; } }
    if (!(inside && tired && !wet)) { restTurn = 0; awake = false; }
    else if (ms > restTurn) { awake = restTurn ? !awake : Math.random() < .5; restTurn = ms + R(20000, 40000); snoreAt = ms + 2500; }      // 쉴 때는 자기도 하고, 눈 뜨고 엎드려 있기도 한다
    if (inside && tired && !wet && ms > snoreAt) { snoreAt = ms + (awake ? 12000 : 9000); speak(BR.line(awake ? "loaf" : "sleep"), houseX); }
    if (!shelter && !scene && ms > chatAt && ms > sayUntil && !plain()) { if (chatAt) speak(api.hunger() ? "꼬르륵… 밥 주세요." : BR.line("idle", ctx()), x); chatAt = ms + R(22000, 40000); }
    var moving = false, day = tw > .5;
    if (dt && !arranging && !wet && !plain() && ms > 2500) social(ms);
    runScene(ms);
    if (arranging) { q = []; y = 0; }      // 배치를 바꾸는 동안은 가만히 기다린다
    else if (shelter) {
      if (dt && wet && inside && !plain() && ms > 2500) {      // 비가 와도 배고프거나 목마르면 잠깐 나온다
        if (S.own.feeder && ms > autoAt && api.full() < .3) { autoAt = ms + 60000; api.autoFeed(); }
        else if (ms > drinkAt && api.water() < (S.own.fountain ? .6 : .3)) { drinkAt = ms + 45000; stepOut(); drink(S.own.fountain ? "fountain" : "puddle"); }
        else if (!S.own.feeder && api.full() < .25 && ms > begAt) { begAt = ms + 40000; speak("밥 주시면 비 와도 나갈게요!", houseX); }
      }
      if (!inside) { if (q.length) moving = step(dt, wet ? 300 : 210); else if ((Math.abs(x - inField(houseX)) < 5 && Math.abs(dep - houseD()) < 2) || !dt) inside = true; else go(houseX, { d: houseD() }); }
    }
    else {
      if (dt && S.own.feeder && !plain() && ms > 2500 && ms > autoAt && api.full() < .3 && !eating() && !drinking()) { autoAt = ms + 60000; api.autoFeed(); }
      if (!q.length) {
        var spot = S.own.fountain ? "fountain" : "puddle";
        if (dt && !plain() && ms > 2500 && ms > drinkAt && api.water() < (S.own.fountain ? .6 : .3)) { drinkAt = ms + 45000; drink(spot); }
        else if (dt && objs.bowl && api.full() < .25 && ms > begAt) { begAt = ms + 30000; go(objs.bowl.x - 40, { d: objs.bowl.d }); q.push({ wait: 5, say: BR.line("hungry") }); }
        else plan();
      }
      moving = step(dt, (day ? 170 : 100) * (api.hunger() >= 2 ? .6 : 1));
    }
    if (!dt && drinking()) { q = []; api.drink(); }
    if (!dt && eating()) { q = []; setFood(0); }
    dogBtn.classList.toggle("eat", !!(q[0] && q[0].eat != null));
    if (carry) { carry.x = x + dir * mouthDx(); carry.h = Math.max(0, mouthH() - y + dep - 8 - carry.it.h * K() / 2); carry.r = 0; place2(carry); carry.e.style.zIndex = Z(dep, 4); }
    if (objs.puddle) objs.puddle.e.classList.toggle("ripple", !!(q[0] && q[0].where === "puddle"));
    if (objs.pool) objs.pool.e.style.zIndex = Z(objs.pool.d, (lastAct === "pool" && q.length && !drinking() && !eating()) || (lastAct === "pool" && guests.some(function (g) { return g.path; })) ? 2 : -2);      // 물에 들어갈 때만 풀장이 앞
    dogBtn.classList.toggle("jump", !!(q[0] && q[0].jump));
    dogBtn.hidden = inside;
    var asleep = inside && tired && !awake, lying = inside && tired && !wet;        // 비가 올 때는 집 안에서 얼굴만 (자면 눈 감은 얼굴)
    face.hidden = !inside || lying;
    if (!face.hidden && faceKey !== key + asleep) { faceKey = key + asleep; face.innerHTML = api.face(asleep); }
    nap.hidden = !lying;
    if (lying) {
      if (napKey !== key + awake) {
        napKey = key + awake; nap.classList.toggle("awake", awake);
        if (awake) nap.innerHTML = api.loaf();
        else { var z = api.sleep(); nap.innerHTML = z.svg; [0, 1, 2].forEach(function () { var b = el("b", "", "z"); b.style.left = z.x * 100 + "%"; b.style.top = z.y * 100 + "%"; nap.appendChild(b); }); }
      }
      nap.style.bottom = 6 + houseD() + "px"; nap.style.zIndex = Z(houseD(), 2);
      nap.style.left = Math.min(houseX - nap.offsetWidth / 2, A.width() - nap.offsetWidth * .9) + "px"; nap.style.filter = "brightness(" + (.7 + .3 * tw) + ")";
    }
    var w = dogBtn.offsetWidth || 196;
    dogBtn.classList.toggle("run", moving);
    dogBtn.style.transform = "translate(" + (x - w / 2).toFixed(1) + "px," + (y - dep).toFixed(1) + "px) scaleX(" + dir + ")";
    dogBtn.style.zIndex = Z(dep, 0);
    dogBtn.style.filter = "brightness(" + (.7 + .3 * tw) + ")";
    if (ms > sayUntil) say.hidden = true; else if (!say.hidden) placeSay();
    if (plain() && ms - lastPlain > 3000) { lastPlain = ms; drawPlain(); }
  };
  addEventListener("resize", function () { build(); });

  clean(); build(); paint(); setMode(load("ui-mode") === "fun" ? "fun" : "normal");
  if (S.day !== today()) { S.day = today(); S.used = 0; S.last = Date.now(); gain(30, "오늘 첫 방문"); }
  else if (Date.now() - S.last > 30 * 60000) { S.last = Date.now(); gain(5, "다시 방문"); }
  save();
  buildGuests(); fromHash();
  setInterval(drawPlain, 30000);
})();
