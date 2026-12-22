/* 대시보드 강아지 (시험판) — 강아지 정보는 이 브라우저(localStorage)에만 저장됩니다 */
(function () {
  var KEY = "pup-v2", DAY = 864e5, HOUR = 36e5, mem = null, preview = null;
  // [견종, 몸색, 밝은색, 진한색, 귀, 털, 무늬, 주둥이, 다리(배), 어른 크기, 꼬리, 장식]
  //  귀: up 쫑긋 · bat 큰 쫑긋 · drop 처진 · long 긴 처진 · hair 긴 털 · fold 반접힘
  var W = "#fbfaf7", K = "#35302e";
  var BREEDS = [
    ["믹스견", "#d9a86c", "#fff1dc", "#a9713f", "mix", "smooth", "mix", "n", 1, .92, "up"],
    ["말티즈", W, "#ffffff", "#e9e4da", "hair", "long", "", "n", .8, .8, "plume", "bow"],
    ["푸들", "#c07c4c", "#dfa878", "#a4653a", "long", "curly", "", "n", 1.1, .84, "puff", "top"],
    ["포메라니안", "#eda453", "#fff0d6", "#d4853a", "up", "fluffy", "", "s", .7, .78, "plume"],
    ["비숑 프리제", W, "#ffffff", "#e8e3da", "drop", "curly", "", "s", .9, .85, "puff", "afro"],
    ["시츄", "#f5ead9", "#ffffff", "#b98555", "hair", "long", "blaze2", "f", .7, .82, "plume", "bow"],
    ["진돗개", "#e2a35c", "#fbeed8", "#c2833f", "up", "smooth", "cheek", "n", 1.05, .97, "curl"],
    ["요크셔테리어", "#c9914f", "#e8bd84", "#6d6a72", "up", "long", "saddle", "n", .75, .76, "straight", "bow"],
    ["치와와", "#e3b27a", "#fbecd4", "#c48d55", "bat", "smooth", "cheek", "s", .9, .72, "straight"],
    ["스피츠", W, "#ffffff", "#e6e1d8", "up", "fluffy", "", "n", .95, .88, "curl"],
    ["말티푸", "#f1d7ae", "#fbeed7", "#dcb680", "long", "curly", "", "s", .9, .8, "puff"],
    ["골든 리트리버", "#e6b566", "#f6dba5", "#cd9845", "drop", "smooth", "", "n", 1.1, 1.05, "plume"],
    ["웰시코기", "#e59a4f", W, "#c87c35", "bat", "smooth", "collie", "n", .45, .92, "stub"],
    ["닥스훈트", "#7a4527", "#c98b56", "#57301a", "long", "smooth", "points", "l", .42, .85, "straight"],
    ["시바견", "#dd8f42", "#fdf0da", "#bf7430", "up", "smooth", "shiba", "n", .95, .9, "curl"],
    ["비글", "#d8975a", W, "#8a5a34", "long", "smooth", "collie", "n", .9, .9, "straight", "saddle"],
    ["미니어처 슈나우저", "#9a9ca1", "#e9e9e6", "#6f7176", "fold", "smooth", "", "l", 1, .85, "stub", "beard"],
    ["래브라도 리트리버", "#ead7ab", "#f6ead0", "#d6bd87", "drop", "smooth", "", "n", 1.1, 1.05, "straight"],
    ["프렌치 불도그", "#cdb59a", "#f1e6d6", "#8d7763", "bat", "smooth", "mask", "f", .65, .86, "stub"],
    ["퍼그", "#e6cda0", "#f3e4c4", "#4a403a", "fold", "smooth", "mask", "f", .65, .82, "curl"],
    ["코카스파니엘", "#d79c58", "#ecc490", "#b87d3d", "long", "smooth", "", "n", .85, .92, "stub"],
    ["미니어처 핀셔", K, "#c4844c", "#1f1b1a", "up", "smooth", "points", "n", 1.15, .8, "stub"],
    ["보더콜리", K, W, "#201c1b", "fold", "fluffy", "collie", "l", 1.05, 1, "plume"],
    ["사모예드", W, "#ffffff", "#e3ded4", "up", "fluffy", "", "n", 1, 1.04, "curl"],
    ["파피용", W, "#ffffff", "#a85f32", "bat", "smooth", "eyes", "n", .85, .76, "plume"],
    ["페키니즈", "#dfb070", "#f4deb4", "#5a4334", "hair", "long", "mask", "f", .45, .8, "plume"],
    ["화이트 테리어", W, "#ffffff", "#dcd6cb", "up", "fluffy", "", "n", .7, .83, "straight"],
    ["셰틀랜드 쉽독", "#d08c48", W, "#9c5f2a", "fold", "fluffy", "collie", "l", .9, .88, "plume"],
    ["시베리안 허스키", "#8a8e96", W, "#4b4e55", "up", "smooth", "husky", "n", 1.1, 1.03, "plume"],
    ["풍산개", "#f3efe4", "#ffffff", "#d8d0bd", "up", "smooth", "cheek", "n", 1.1, 1.02, "curl"]
  ];
  function rnd(n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.born) return s; } catch (e) {} return mem; }
  function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function adopt() {
    var t = Date.now(), br = rnd(BREEDS.length);
    var s = { born: t, name: "", br: br, mix: [rnd(5), rnd(2), rnd(4)], full: 60, joy: 60, at: t, fed: 0, walked: 0, days: [], open: true };
    save(s); return s;
  }
  var dog = load() || adopt();
  function today() { return new Date(Date.now() + 9 * HOUR).toISOString().slice(0, 10); }
  function now() {                       // 시간이 지난 만큼 배고파지고 심심해진다 (0 아래로는 안 내려감)
    var h = (Date.now() - dog.at) / HOUR;
    return { full: dog.fed ? Math.max(0, Math.min(100, (dog.fed + 3 * HOUR - Date.now()) / (3 * HOUR) * 100)) : 0, joy: Math.max(0, dog.joy - h * 4) };
  }
  function growDays() { return preview != null ? preview : (Date.now() - dog.born) / DAY + dog.days.length * 0.5; }
  function stage(d) { return d < 3 ? "아기" : d < 10 ? "꼬마" : d < 30 ? "청소년" : "어른"; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function traits() {
    var r = BREEDS[dog.br] || BREEDS[0];
    var t = { name: r[0], base: r[1], light: r[2], dark: r[3], ear: r[4], fur: r[5], mark: r[6], muz: r[7], leg: r[8], size: r[9], tail: r[10], deco: r[11] || "" };
    if (t.mark === "mix") {   // 믹스견은 색·귀·무늬가 제각각
      var c = [["#d9a86c", "#fff1dc", "#a9713f"], ["#f1e2c4", "#ffffff", "#c9a877"], ["#8d5f40", "#e8d3b8", "#63402a"], ["#3f3a39", "#d9a86c", "#262221"], ["#b4b5ba", "#f4f4f5", "#80838a"]][dog.mix[0]];
      t.base = c[0]; t.light = c[1]; t.dark = c[2]; t.ear = dog.mix[1] ? "up" : "drop"; t.mark = ["", "blaze", "eye", "cheek"][dog.mix[2]];
    }
    return t;
  }
  function svg(g, mood) {                // g: 0(갓 온 아기) ~ 1(어른)
    var t = traits(), base = t.base, light = t.light, dark = t.dark;
    var line = "#8f7a63";
    var s = lerp(0.62, 1, g) * lerp(1, t.size, g) * .93, floor = 172;
    var leg = lerp(12, 36, g) * t.leg, rx = lerp(36, 42, g) * (t.leg < .6 ? 1.12 : 1), ry = lerp(27, 40, g) * (t.leg < .6 ? .9 : 1), hr = lerp(38, 36, g);
    var by = floor - leg - ry * 0.55, hy = by - ry - hr * 0.42, eye = lerp(5.6, 4.3, g), o = "";
    function el_(tag, a) { var x = "<" + tag; for (var k in a) x += " " + k + '="' + a[k] + '"'; return x + "/>"; }
    function circ(cx, cy, r, f, st) { o += el_("circle", { cx: cx, cy: cy, r: r, fill: f, stroke: st || "none", "stroke-width": 1.2 }); }
    function oval(cx, cy, a, b, f, st, rot) { o += el_("ellipse", { cx: cx, cy: cy, rx: a, ry: b, fill: f, stroke: st || "none", "stroke-width": 1.2, transform: "rotate(" + (rot || 0) + " " + cx + " " + cy + ")" }); }
    function path(d, f, st, w) { o += el_("path", { d: d, fill: f, stroke: st || "none", "stroke-width": w || 1.2, "stroke-linecap": "round", "stroke-linejoin": "round" }); }
    function edge(cx, cy, a, b, r, n, f) { for (var i = 0; i < n; i++) { var q = i / n * Math.PI * 2; circ(cx + Math.cos(q) * a, cy + Math.sin(q) * b, r, f, line); } }
    function blob(cx, cy, a, b, f) {   // 털 모양에 따라 외곽선이 다른 덩어리
      if (t.fur === "curly") edge(cx, cy, a * .94, b * .94, 9, 18, f);
      if (t.fur === "fluffy") edge(cx, cy, a * .97, b * .97, 7, 24, f);
      oval(cx, cy, a, b, f, t.fur === "curly" || t.fur === "fluffy" ? "" : line);
      if (t.fur === "curly") for (var i = 0; i < 9; i++) { var q = i * 2.4; path("M" + (cx + Math.cos(q) * a * .55 - 4) + " " + (cy + Math.sin(q) * b * .55) + " q4 -6 8 0", "none", dark, 1.4); }
    }
    o += el_("ellipse", { cx: 100, cy: 173, rx: rx * s + 16, ry: 5, fill: "#000", opacity: ".12" });
    o += '<g transform="translate(100 ' + floor + ') scale(' + s + ') translate(-100 -' + floor + ')"><g class="pup-body">';
    // 꼬리
    var tx = 100 + rx - 6, ty = by + 4;
    o += '<g class="pup-tail" style="transform-origin:' + tx + 'px ' + ty + 'px">';
    var tw = lerp(10, 13, g), tc = t.mark === "saddle" ? dark : base;
    if (t.tail === "curl") { path("M" + tx + " " + ty + " c32 -2 34 -40 10 -38 c-15 2 -12 20 3 15", "none", line, tw + 3); path("M" + tx + " " + ty + " c32 -2 34 -40 10 -38 c-15 2 -12 20 3 15", "none", tc, tw); }
    else if (t.tail === "plume") { path("M" + tx + " " + ty + " q34 -6 26 -40", "none", line, tw + 11); path("M" + tx + " " + ty + " q34 -6 26 -40", "none", t.mark === "collie" ? base : tc, tw + 9); }
    else if (t.tail === "puff") { path("M" + tx + " " + ty + " q18 -6 24 -24", "none", tc, 7); circ(tx + 25, ty - 27, 11, tc, line); }
    else if (t.tail === "stub") { path("M" + tx + " " + ty + " q10 -4 12 -12", "none", line, tw + 3); path("M" + tx + " " + ty + " q10 -4 12 -12", "none", tc, tw); }
    else { path("M" + tx + " " + ty + " q28 -8 32 -34", "none", line, tw + 2); path("M" + tx + " " + ty + " q28 -8 32 -34", "none", tc, tw); }
    o += "</g>";
    // 몸
    blob(100, by, rx, ry, base);
    if (t.mark === "saddle" || t.deco === "saddle") path("M" + (100 - rx * .92) + " " + (by - ry * .2) + " Q100 " + (by - ry * 1.35) + " " + (100 + rx * .92) + " " + (by - ry * .2) + " Q100 " + (by - ry * .45) + " " + (100 - rx * .92) + " " + (by - ry * .2) + "Z", t.mark === "saddle" ? dark : "#3a302b");
    oval(100, by + ry * .18, rx * .55, ry * .7, light);
    [-1, 1].forEach(function (k) {
      var lx = 100 + k * rx * .46, lc = t.mark === "collie" ? light : base;
      o += el_("rect", { x: lx - 9, y: floor - leg - 10, width: 18, height: leg + 10, rx: 9, fill: lc, stroke: line, "stroke-width": 1 });
      oval(lx, floor - 5, 11, 7, t.mark === "points" ? light : (t.mark === "saddle" ? base : light), line);
    });
    if (t.fur === "long") [-1, 1].forEach(function (k) { path("M" + (100 + k * rx * .9) + " " + (by - 6) + " q" + k * 12 + " " + ry * .7 + " " + (-k * 2) + " " + (floor - by - 2) + " q" + (-k * 16) + " -4 " + (-k * 18) + " " + (-ry * .5) + "Z", base, line); });
    // 머리
    o += '<g class="pup-head">';
    if (t.ear === "up" || t.ear === "bat") [-1, 1].forEach(function (k) {
      var big = t.ear === "bat", x = 100 + k * hr * .62, tip = [x + k * (big ? 24 : 10), hy - hr * (big ? 1.55 : 1.45)];
      var ec = t.mark === "eyes" || t.mark === "points" || t.mark === "saddle" ? (t.mark === "saddle" ? base : dark) : dark;
      path("M" + (x - k * 18) + " " + (hy - hr * .72) + " L" + tip[0] + " " + tip[1] + " L" + (x + k * 17) + " " + (hy - hr * .2) + "Z", ec, ec, 7);
      path("M" + (x - k * 8) + " " + (hy - hr * .72) + " L" + (tip[0] - k * 4) + " " + (tip[1] + 11) + " L" + (x + k * 10) + " " + (hy - hr * .42) + "Z", "#f3b3a8");
    });
    if (t.deco === "afro") { edge(100, hy - 4, hr * 1.16, hr * 1.1, 11, 20, base); circ(100, hy - 4, hr * 1.16, base); }
    if (t.fur === "curly" && t.deco !== "afro") edge(100, hy, hr * .93, hr * .93, 8, 18, base);
    if (t.fur === "fluffy") edge(100, hy, hr * .98, hr * .98, 8, 22, t.mark === "collie" ? light : base);
    circ(100, hy, hr, base, t.fur === "curly" || t.fur === "fluffy" ? "" : line);
    // 얼굴 무늬
    var saddleFace = t.mark === "saddle";
    if (saddleFace) oval(100, hy + 6, hr * .82, hr * .74, base);
    if (t.mark === "eye") oval(100 - hr * .4, hy - 3, 13, 15, dark);
    if (t.mark === "eyes") [-1, 1].forEach(function (k) { oval(100 + k * hr * .5, hy - 4, hr * .4, hr * .55, dark); });
    if (t.mark === "blaze" || t.mark === "collie" || t.mark === "blaze2") path("M92 " + (hy - hr + 1) + " Q100 " + (hy - hr - 2) + " 108 " + (hy - hr + 1) + " L106 " + (hy + 4) + " Q100 " + (hy + 2) + " 94 " + (hy + 4) + "Z", light);
    if (t.mark === "blaze2") [-1, 1].forEach(function (k) { oval(100 + k * hr * .45, hy - 4, 12, 13, dark); });
    if (t.mark === "cheek" || t.mark === "shiba" || t.mark === "collie") [-1, 1].forEach(function (k) { oval(100 + k * hr * .46, hy + hr * .4, hr * .38, hr * .32, light); });
    if (t.mark === "shiba" || t.mark === "points") [-1, 1].forEach(function (k) { oval(100 + k * hr * .38, hy - hr * .38, 5.5, 4, light); });
    if (t.mark === "husky") { path("M" + (100 - hr * .86) + " " + (hy + 2) + " Q" + (100 - hr * .5) + " " + (hy - hr * .62) + " 100 " + (hy - hr * .1) + " Q" + (100 + hr * .5) + " " + (hy - hr * .62) + " " + (100 + hr * .86) + " " + (hy + 2) + " Q" + (100 + hr * .7) + " " + (hy + hr * .95) + " 100 " + (hy + hr * .96) + " Q" + (100 - hr * .7) + " " + (hy + hr * .95) + " " + (100 - hr * .86) + " " + (hy + 2) + "Z", light); }
    // 처진 귀
    if (t.ear === "drop" || t.ear === "long") [-1, 1].forEach(function (k) {
      var long = t.ear === "long", x = 100 + k * hr * .94, ec = t.fur === "curly" ? base : dark;
      if (t.fur === "curly") { for (var i = 0; i < 3; i++) circ(x + k * 3, hy - 4 + i * 13, 11, dark, line); }
      else oval(x, hy + (long ? 12 : 1), 13, long ? 33 : 24, ec, line, -k * (long ? 9 : 20));
    });
    if (t.ear === "fold") [-1, 1].forEach(function (k) { var x = 100 + k * hr * .66; path("M" + (x - k * 16) + " " + (hy - hr * .76) + " Q" + (x + k * 14) + " " + (hy - hr * 1.3) + " " + (x + k * 24) + " " + (hy - hr * .72) + " Q" + (x + k * 18) + " " + (hy - hr * .25) + " " + (x + k * 6) + " " + (hy - hr * .55) + "Z", t.mark === "mask" ? dark : (t.mark === "collie" ? base : dark), line); });
    if (t.ear === "hair") [-1, 1].forEach(function (k) { var x = 100 + k * hr * .72; path("M" + x + " " + (hy - hr * .66) + " q" + k * 26 + " 2 " + k * 22 + " " + hr * 1.3 + " q" + (-k * 4) + " 22 " + (-k * 18) + " 20 q" + (k * 6) + " -26 " + (-k * 4) + " " + (-hr * 1.55) + "Z", dark === "#5a4334" ? base : dark, line); });
    if (t.deco === "top") { edge(100, hy - hr * .92, 13, 9, 8, 10, base); oval(100, hy - hr * .92, 15, 11, base); }
    // 주둥이
    var flat = t.muz === "f" || t.muz === "s", lng = t.muz === "l";
    var mw = hr * (t.muz === "f" ? .56 : .5), mh = hr * (lng ? .5 : t.muz === "f" ? .34 : .4), mc = hy + hr * (lng ? .48 : .42);
    var muzFill = t.mark === "mask" ? dark : (t.mark === "points" ? "#c98b56" : light);
    oval(100, mc, mw, mh, muzFill, t.muz === "f" ? line : "");
    if (t.deco === "beard") { path("M" + (100 - mw) + " " + mc + " q-4 " + hr * .7 + " " + mw * .7 + " " + hr * .62 + " l" + mw * .3 + " -8 l" + mw * .3 + " 8 q" + mw * .74 + " 4 " + mw * .7 + " -" + hr * .62 + "Z", light, line); [-1, 1].forEach(function (k) { path("M" + (100 + k * hr * .58) + " " + (hy - 11) + " q" + (-k * 8) + " -9 " + (-k * 20) + " -3", "none", light, 6); }); }
    [-1, 1].forEach(function (k) {
      var ex = 100 + k * hr * (flat ? .44 : .4), ey = hy - 2, er = eye * (t.muz === "f" ? 1.15 : 1);
      if (mood === "love") path("M" + (ex - 6) + " " + (ey + 2) + " q6 -8 12 0", "none", base === K ? "#fff" : "#2a2320", 3);
      else { o += '<g class="pup-eye" style="transform-origin:' + ex + 'px ' + ey + 'px">'; if (base === K || t.mark === "eyes") circ(ex, ey, er + 1.6, "#fff"); circ(ex, ey, er, "#2a2320"); circ(ex + 1.6, ey - 1.8, er * .34, "#fff"); o += "</g>"; }
    });
    var my = hy + hr * (lng ? .34 : t.muz === "f" ? .24 : .3);
    oval(100, my, t.muz === "f" ? 8 : 7, 5, "#2a2320");
    var mcol = t.mark === "mask" ? "#e8ddd2" : "#2a2320";
    path("M100 " + (my + 4) + " v" + (lng ? 8 : 5) + " M91 " + (my + (lng ? 12 : 9)) + " q4.5 6 9 0 q4.5 6 9 0", "none", mcol, 2);
    if (mood !== "low" && t.deco !== "beard") path("M95 " + (my + (lng ? 15 : 12)) + " q5 11 10 0z", "#f07f86");
    if (t.deco === "bow") { var bx = 100 + hr * .5, bb = hy - hr * .86; path("M" + bx + " " + bb + " l-12 -7 v14z M" + bx + " " + bb + " l12 -7 v14z", "#ec6a8c", "#c94a6d"); circ(bx, bb, 3.5, "#c94a6d"); }
    o += "</g>";
    if (g >= .33) { path("M" + (100 - hr * .55) + " " + (hy + hr * .84) + " Q100 " + (hy + hr * 1.18) + " " + (100 + hr * .55) + " " + (hy + hr * .84), "none", "#e0533d", 7); circ(100, hy + hr * 1.16, 5, "#f3c23c"); }
    o += "</g></g>";
    return '<svg viewBox="0 0 200 180" role="img" aria-label="' + stage(growDays()) + ' ' + t.name + ' ' + dog.name + '">' + o + '</svg>';
  }

  var SIZE = { "믹스견": [12, 45], "말티즈": [3, 23], "푸들": [4, 27], "포메라니안": [2.5, 21], "비숑 프리제": [6, 27], "시츄": [6, 25], "진돗개": [19, 50], "요크셔테리어": [3, 21], "치와와": [2.2, 19], "스피츠": [8, 35], "말티푸": [4, 27], "골든 리트리버": [30, 57], "웰시코기": [12, 28], "닥스훈트": [8, 22], "시바견": [10, 38], "비글": [11, 37], "미니어처 슈나우저": [7, 33], "래브라도 리트리버": [30, 57], "프렌치 불도그": [11, 30], "퍼그": [8, 30], "코카스파니엘": [13, 39], "미니어처 핀셔": [5, 28], "보더콜리": [17, 52], "사모예드": [23, 55], "파피용": [4, 25], "페키니즈": [5, 20], "화이트 테리어": [8, 28], "셰틀랜드 쉽독": [9, 37], "시베리안 허스키": [24, 56], "풍산개": [25, 58] };
  function body() {
    var d = growDays(), g = Math.min(1, d / 30), a = SIZE[traits().name] || [10, 35], kg = a[0] * (.2 + .8 * g), cm = a[1] * (.45 + .55 * g);
    var f = function (v) { return v < 5 ? v.toFixed(2) : v.toFixed(1); };
    return { breed: traits().name, stage: stage(d), kg: f(kg), cm: cm.toFixed(1), upKg: f(kg - a[0] * .2), upCm: (cm - a[1] * .45).toFixed(1) };
  }
  var lastHead, lastMouth, lastMouthY;
  function side(g, nap) {                // 들판의 옆모습 (오른쪽을 봄). nap: 엎드려 눈 감고 자는 모습
    var t = traits(), base = t.base, light = t.light, dark = t.dark, line = "#8f7a63", o = "";
    var s = lerp(0.62, 1, g) * lerp(1, t.size, g), leg = lerp(14, 34, g) * Math.max(t.leg, .45), rx = lerp(30, 38, g) * (t.leg < .6 ? 1.18 : 1), ry = lerp(19, 23, g), hr = lerp(23, 22, g);
    var floor = 116, by = floor - (nap ? ry * .86 : leg + ry * .7), hx = 72 + rx - 2, hy = nap ? floor - hr - 3 : by - ry * .75 - hr * .3;
    function a_(tag, a) { var x = "<" + tag; for (var k in a) x += " " + k + '="' + a[k] + '"'; return x + "/>"; }
    function circ(x, y, r, f, st) { o += a_("circle", { cx: x, cy: y, r: r, fill: f, stroke: st || "none", "stroke-width": 1.2 }); }
    function oval(x, y, a, b, f, st, rot) { o += a_("ellipse", { cx: x, cy: y, rx: a, ry: b, fill: f, stroke: st || "none", "stroke-width": 1.2, transform: "rotate(" + (rot || 0) + " " + x + " " + y + ")" }); }
    function path(d, f, st, w) { o += a_("path", { d: d, fill: f, stroke: st || "none", "stroke-width": w || 1.2, "stroke-linecap": "round", "stroke-linejoin": "round" }); }
    function edge(x, y, a, b, r, n, f) { for (var i = 0; i < n; i++) { var q = i / n * Math.PI * 2; circ(x + Math.cos(q) * a, y + Math.sin(q) * b, r, f, line); } }
    function legAt(x, cls, col) { o += '<g class="pup-leg ' + cls + '" style="transform-origin:' + x + 'px ' + by + 'px">'; o += a_("rect", { x: x - 5.5, y: by, width: 11, height: floor - by, rx: 5.5, fill: col, stroke: line, "stroke-width": 1 }); oval(x + 2, floor - 3, 8, 4.5, t.mark === "collie" || t.mark === "husky" || t.mark === "points" ? light : col, line); o += "</g>"; }
    var legCol = t.mark === "collie" || t.mark === "husky" ? light : (t.mark === "saddle" ? "#c9914f" : base);
    o += a_("ellipse", { cx: 74, cy: floor + 1, rx: rx + 14, ry: 4, fill: "#000", opacity: ".16" });
    o += '<g transform="translate(74 ' + floor + ') scale(' + s + ') translate(-74 -' + floor + ')">';
    if (!nap) { legAt(72 - rx * .55, "l2", dark); legAt(72 + rx * .45, "l1", dark); }
    var tx = 72 - rx + 4, ty = by - 6, tc = t.mark === "saddle" ? "#6d6a72" : base;
    o += '<g class="pup-tail" style="transform-origin:' + tx + 'px ' + ty + 'px">';
    if (nap) o += '<g transform="rotate(' + (t.tail === "curl" ? -25 : -68) + " " + tx + " " + ty + ')">';   // 꼬리는 바닥에 내려놓는다
    if (t.tail === "curl") { path("M" + tx + " " + ty + " c-24 -6 -20 -34 2 -28 c10 4 6 16 -4 12", "none", line, 12); path("M" + tx + " " + ty + " c-24 -6 -20 -34 2 -28 c10 4 6 16 -4 12", "none", tc, 10); }
    else if (t.tail === "plume") { path("M" + tx + " " + ty + " q-28 -4 -24 -30", "none", line, 19); path("M" + tx + " " + ty + " q-28 -4 -24 -30", "none", tc, 17); }
    else if (t.tail === "puff") { path("M" + tx + " " + ty + " q-14 -6 -18 -22", "none", tc, 6); circ(tx - 19, ty - 25, 9, tc, line); }
    else if (t.tail === "stub") { path("M" + tx + " " + ty + " q-8 -2 -10 -10", "none", tc, 9); }
    else { path("M" + tx + " " + ty + " q-22 -4 -28 -24", "none", line, 10); path("M" + tx + " " + ty + " q-22 -4 -28 -24", "none", tc, 8); }
    if (nap) o += "</g>";
    o += "</g>";
    if (t.fur === "curly") edge(72, by, rx * .94, ry * .92, 8, 17, base);
    if (t.fur === "fluffy") edge(72, by, rx * .97, ry * .96, 6, 24, base);
    oval(72, by, rx, ry, base, t.fur === "curly" || t.fur === "fluffy" ? "" : line);
    if (t.mark === "saddle" || t.deco === "saddle") path("M" + (72 - rx * .9) + " " + (by - 6) + " Q72 " + (by - ry * 1.45) + " " + (72 + rx * .8) + " " + (by - 8) + " Q72 " + (by + 4) + " " + (72 - rx * .9) + " " + (by - 6) + "Z", t.mark === "saddle" ? "#6d6a72" : "#3a302b");
    oval(72 + 4, by + ry * .42, rx * .68, ry * .46, light);
    if (t.fur === "long" && !nap) path("M" + (72 - rx * .9) + " " + by + " Q" + (72 - rx * .7) + " " + (by + ry * 1.7) + " " + (72 - 8) + " " + (by + ry * 1.2) + " Q72 " + (by + ry * 1.9) + " " + (72 + rx * .8) + " " + (by + ry * .9) + " L" + (72 + rx * .9) + " " + by + "Z", base, line);
    if (nap) { oval(72 - rx * .52, floor - ry * .5, rx * .38, ry * .56, base, line); oval(72 - rx * .2, floor - 4, 11, 4.5, legCol, line); }   // 접은 뒷다리
    else { legAt(72 - rx * .38, "l1", legCol); legAt(72 + rx * .62, "l2", legCol); }
    if (t.mark === "collie" || t.mark === "husky") oval(72 + rx * .72, by + 2, 11, ry * .78, light);
    o += '<g class="pup-head" style="transform-origin:' + (72 + rx * .55) + 'px ' + (by - ry * .35) + 'px">';
    if (t.ear === "up" || t.ear === "bat") { var big = t.ear === "bat"; path("M" + (hx - 4) + " " + (hy - hr * .7) + " L" + (hx - (big ? 16 : 6)) + " " + (hy - hr * (big ? 1.8 : 1.6)) + " L" + (hx - hr * .85) + " " + (hy - hr * .35) + "Z", dark, dark, 6); }
    if (t.deco === "afro") { edge(hx - 2, hy - 3, hr * 1.08, hr * 1.04, 7, 16, base); circ(hx - 2, hy - 3, hr * 1.08, base); }
    if (t.fur === "curly" && t.deco !== "afro") edge(hx, hy, hr * .9, hr * .9, 6, 14, base);
    if (t.fur === "fluffy") edge(hx - 1, hy, hr * .95, hr * .95, 6, 17, t.mark === "collie" ? light : base);
    circ(hx, hy, hr, base, t.fur === "curly" || t.fur === "fluffy" ? "" : line);
    if (t.mark === "husky" || t.mark === "shiba" || t.mark === "cheek" || t.mark === "collie") oval(hx + 7, hy + 8, hr * .68, hr * .5, light);
    if (t.mark === "eye" || t.mark === "eyes" || t.mark === "blaze2") oval(hx + 6, hy - 4, 10, 11, dark);
    var ml = t.muz === "l" ? 19 : t.muz === "f" ? 8 : 13, mx = hx + hr * .62 + ml * .25, my = hy + 6;
    var muz = t.mark === "mask" ? dark : (t.mark === "points" ? "#c98b56" : light);
    oval(mx, my, ml, t.muz === "f" ? 11 : 9, muz, line);
    circ(mx + ml - 3, my - 3, 4.2, "#2a2320");
    path("M" + (mx + ml - 5) + " " + (my + 4) + " q-6 4 -12 1", "none", t.mark === "mask" ? "#e8ddd2" : "#2a2320", 1.8);
    if (!nap) path("M" + (mx - 2) + " " + (my + 7) + " q3 11 9 2z", "#f07f86");
    if (t.deco === "beard") path("M" + (mx - ml) + " " + (my + 4) + " q4 16 " + (ml + 4) + " 14 q6 -6 " + (ml - 4) + " -14z", light, line);
    var ex = hx + hr * .34, ey = hy - 5;
    if (nap) path("M" + (ex - 4.5) + " " + ey + " q4.5 4.5 9 0", "none", base === "#35302e" || t.mark === "eyes" || t.mark === "eye" || t.mark === "blaze2" ? "#f1e6d8" : "#2a2320", 1.9);   // 감은 눈
    else {
      if (base === "#35302e" || t.mark === "eyes" || t.mark === "eye" || t.mark === "blaze2") circ(ex, ey, 5.4, "#fff");
      o += '<g class="pup-eye" style="transform-origin:' + ex + 'px ' + ey + 'px">'; circ(ex, ey, 3.9, "#2a2320"); circ(ex + 1.2, ey - 1.3, 1.3, "#fff"); o += "</g>";
    }
    if (t.ear === "drop" || t.ear === "long") { var lg = t.ear === "long"; if (t.fur === "curly") { for (var i = 0; i < 3; i++) circ(hx - hr * .5 - i * 2, hy - 2 + i * 9, 8.5, dark, line); } else oval(hx - hr * .48, hy + (lg ? 10 : 2), 9, lg ? 23 : 17, dark, line, 18); }
    if (t.ear === "fold") path("M" + (hx - 2) + " " + (hy - hr * .82) + " Q" + (hx - hr * 1.3) + " " + (hy - hr * 1.3) + " " + (hx - hr * 1.15) + " " + (hy + 2) + " Q" + (hx - hr * .4) + " " + (hy - 4) + " " + (hx - 2) + " " + (hy - hr * .82) + "Z", dark, line);
    if (t.ear === "hair") path("M" + (hx - 4) + " " + (hy - hr * .85) + " q-24 6 -22 " + hr * 1.4 + " q2 14 14 10 q-2 -20 12 -" + hr * 1.4 + "Z", dark, line);
    if (t.ear === "up" || t.ear === "bat") { var bg = t.ear === "bat"; path("M" + (hx + 8) + " " + (hy - hr * .78) + " L" + (hx + (bg ? 4 : 1)) + " " + (hy - hr * (bg ? 1.85 : 1.62)) + " L" + (hx - hr * .5) + " " + (hy - hr * .72) + "Z", dark, dark, 6); }
    if (t.deco === "top") { edge(hx - 3, hy - hr * .95, 9, 6, 6, 8, base); oval(hx - 3, hy - hr * .95, 11, 8, base); }
    if (t.deco === "bow") { var bx = hx, bb = hy - hr * .92; path("M" + bx + " " + bb + " l-9 -5 v10z M" + bx + " " + bb + " l9 -5 v10z", "#ec6a8c", "#c94a6d"); }
    o += "</g>";
    if (g >= .33 && !nap) { path("M" + (hx - hr * .72) + " " + (hy + hr * .62) + " Q" + (hx - 4) + " " + (hy + hr * 1.12) + " " + (hx + hr * .28) + " " + (hy + hr * .94), "none", "#e0533d", 5.5); circ(hx - 2, hy + hr * 1.12, 3.8, "#f3c23c"); }
    if (nap) { oval(hx + 3, floor - 3.5, 13, 5, legCol, line); oval(hx + 22, floor - 3.5, 10, 4.5, legCol, line); }   // 턱을 괸 앞발
    lastHead = { x: 74 + (hx - 74) * s, y: floor + (hy - floor) * s, r: hr * s };
    lastMouth = 74 + (mx + ml * .5 - 74) * s - 80; lastMouthY = floor + (my + 4 - floor) * s;
    return '<svg viewBox="0 0 160 122" width="100%" height="100%" overflow="visible">' + o + "</g></svg>";
  }

  var CSS = '.pup-wrap{position:fixed;right:16px;bottom:16px;z-index:50;font-family:inherit;color:#1a2321}' +
    '.pup-card{width:240px;background:#fff;border:1px solid #d9dedc;border-radius:18px;box-shadow:0 10px 30px rgba(20,40,35,.18);padding:10px 14px 14px}' +
    '.pup-top{display:flex;align-items:center;justify-content:space-between;gap:6px}' +
    '.pup-name{all:unset;cursor:pointer;font-weight:800;font-size:16px}.pup-sub{font-size:11px;color:#66716f}' +
    '.pup-x{all:unset;cursor:pointer;padding:2px 8px;color:#66716f;font-size:18px;line-height:1}' +
    '.pup-say{margin:6px 0 0;background:#f2f5f4;border-radius:12px;padding:6px 10px;font-size:12px;min-height:34px;line-height:1.45}' +
    '.pup-stage{position:relative;cursor:pointer;border:0;border-radius:12px;background:linear-gradient(#e4f1fb 0 76%,#d5e8c8 76%);width:100%;padding:0;margin:8px 0}.pup-stage svg{width:100%;display:block}' +
    '.pup-bar{display:grid;grid-template-columns:44px 1fr;align-items:center;gap:6px;font-size:11px;color:#66716f;margin:3px 0}' +
    '.pup-bar i{display:block;height:7px;border-radius:4px;background:#e9edec;overflow:hidden}.pup-bar b{display:block;height:100%;background:#17695a}' +
    '.pup-btns{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}' +
    '.pup-btns button{font:inherit;font-size:12px;font-weight:700;padding:7px 0;border-radius:8px;border:1px solid #d9dedc;background:#fff;color:#1a2321;cursor:pointer}' +
    '.pup-btns button:hover{border-color:#17695a}.pup-btns button:disabled{opacity:.45;cursor:default}' +
    '.pup-mini{width:64px;height:64px;border-radius:50%;border:1px solid #d9dedc;background:#fff;box-shadow:0 8px 22px rgba(20,40,35,.2);cursor:pointer;padding:4px}' +
    '.pup-mini svg{width:100%;height:100%}' +
    '.pup-breed,.pup-sub select{font:inherit;font-size:13px;border:1px solid #d9dedc;border-radius:8px;padding:5px 8px;background:#fff;color:#1a2321;max-width:100%}.pup-card{max-height:calc(100vh - 40px);overflow:auto}' +
    '.pup-form{display:grid;grid-template-columns:1fr auto;gap:6px}.pup-form input{font:inherit;font-size:14px;min-width:0;border:1px solid #d9dedc;border-radius:8px;padding:7px 10px}.pup-form button{font:inherit;font-size:12px;font-weight:700;border:0;border-radius:8px;background:#17695a;color:#fff;padding:0 12px;cursor:pointer}' +
    '.pup-wrap button:focus-visible{outline:2px solid #17695a;outline-offset:2px}' +
    '.pup-tail{animation:pupwag .7s ease-in-out infinite alternate}@keyframes pupwag{from{transform:rotate(-9deg)}to{transform:rotate(14deg)}}' +
    '.pup-head{animation:pupbob 3s ease-in-out infinite}@keyframes pupbob{50%{transform:translateY(2.5px)}}' +
    '.pup-eye{animation:pupblink 4.5s infinite}@keyframes pupblink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}' +
    '.pup-hop svg{animation:puphop .45s ease 2}@keyframes puphop{50%{transform:translateY(-12px)}}' +
    '.pup-float{position:absolute;font-size:20px;pointer-events:none;animation:pupup 1.2s ease-out forwards}@keyframes pupup{to{transform:translateY(-70px);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.pup-wrap *{animation:none!important}}';

  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  var wrap = document.createElement("div"); wrap.className = "pup-wrap"; document.body.appendChild(wrap);
  var saying = "", mood = "";
  function pick(a) { return a[rnd(a.length)]; }
  function idle() {
    var v = now(), h = new Date(Date.now() + 9 * HOUR).getUTCHours();
    if (window.dogBrain && dog.name && v.full > 0 && v.joy >= 30) return window.dogBrain.line("idle");
    if (v.full <= 0) return "배고파요 멍… 밥 주세요.";
    if (v.joy < 30) return "심심해요. 산책 가요!";
    if (h >= 8 && h < 17) return pick(["해가 좋아요. 발전 잘 되겠다 멍!", "일하다 눈 아프면 저 보고 쉬어요.", "오늘도 좋은 부지 찾아요 멍."]);
    if (h >= 17 && h < 22) return pick(["해 졌어요. 패널도 퇴근!", "오늘도 고생했어요 멍."]);
    return pick(["쿨쿨… 늦었어요, 얼른 자요.", "밤에는 발전 쉬는 시간이에요."]);
  }
  function left(last, hours) { var ms = last + hours * HOUR - Date.now(); return ms > 0 ? Math.ceil(ms / 6e4) : 0; }
  function wait(m) { return m >= 60 ? Math.floor(m / 60) + "시간 " + (m % 60) + "분" : m + "분"; }
  function act(kind) {
    var v = now(); dog.full = v.full; dog.joy = v.joy; dog.at = Date.now(); mood = "";
    var icon = "❤";
    if (kind === "feed") { dog.full = Math.min(100, dog.full + 45); dog.fed = Date.now(); saying = "냠냠! 잘 먹었어요."; icon = "🍖"; }
    if (kind === "walk") { dog.joy = Math.min(100, dog.joy + 40); dog.walked = Date.now(); saying = "산책 최고! 킁킁."; icon = "🐾"; }
    if (kind === "pet") { dog.joy = Math.min(100, dog.joy + 4); mood = "love"; saying = pick(["헤헤 좋아요.", "멍!", "거기 더 긁어주세요."]); }
    if (kind !== "pet" && dog.days.indexOf(today()) < 0) dog.days.push(today());
    var br = window.dogBrain; if (br) { if (kind === "feed") { br.track("feed"); br.add(br.who().max * .25); saying = br.line("full"); } if (kind === "walk") { br.track("walk"); br.spend(8); saying = br.line("walk"); } if (kind === "pet") { br.track("pet"); saying = br.line("pet"); } }
    save(dog); render();
    if (kind === "feed") window.dispatchEvent(new CustomEvent("pup-feed"));
    var stageEl = wrap.querySelector(".pup-stage"); if (!stageEl) return; stageEl.classList.add("pup-hop");
    for (var i = 0; i < 3; i++) { var f = document.createElement("span"); f.className = "pup-float"; f.textContent = icon; f.style.left = (30 + i * 55 + rnd(20)) + "px"; f.style.top = (50 + rnd(30)) + "px"; stageEl.appendChild(f); }
    setTimeout(function () { mood = ""; render(); }, 1600);
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function breedSelect() {
    var sel = el("select", "pup-breed"); sel.setAttribute("aria-label", "견종 고르기");
    BREEDS.map(function (b, i) { return [b[0], i]; }).sort(function (a, b) { return a[0].localeCompare(b[0], "ko"); }).forEach(function (b) { sel.appendChild(new Option(b[0], b[1])); });
    sel.value = dog.br; return sel;
  }
  function render() {
    var d = growDays(), g = Math.min(1, d / 30), v = now(), m = mood || (v.full < 30 || v.joy < 30 ? "low" : "");
    wrap.textContent = "";
    if (!dog.open) {
      var mini = el("button", "pup-mini"); mini.type = "button"; mini.title = dog.name + " 보기"; mini.innerHTML = svg(g, m);
      mini.onclick = function () { dog.open = true; save(dog); render(); }; wrap.appendChild(mini); return;
    }
    if (!dog.name && preview == null) {      // 처음 만남: 이름부터 짓기
      var c0 = el("div", "pup-card");
      c0.appendChild(el("p", "pup-say", "함께할 강아지를 고르고 이름을 지어주세요."));
      var pick_ = breedSelect(); c0.appendChild(pick_);
      var pic = el("div", "pup-stage"); pic.innerHTML = svg(g, ""); c0.appendChild(pic);
      var info = el("div", "pup-sub"); c0.appendChild(info);
      var describe = function () { if (!window.dogBrain) return; var v = window.dogBrain.info(traits().name); info.textContent = "성격 " + v.temper + " · 체력 " + v.stars; };
      pick_.onchange = function () { dog.br = +pick_.value; save(dog); pic.innerHTML = svg(g, ""); describe(); };
      describe();
      var form = el("form", "pup-form"), inp0 = el("input"); inp0.maxLength = 8; inp0.placeholder = "예: 콩이, 보리"; inp0.setAttribute("aria-label", "강아지 이름");
      var ok = el("button", "", "이름 짓기"); form.appendChild(inp0); form.appendChild(ok);
      form.onsubmit = function (e) { e.preventDefault(); dog.br = +pick_.value; var v0 = inp0.value.trim(); if (!v0) { inp0.focus(); return; } dog.name = v0; if (window.PUP_COMPACT) dog.open = false; dog.born = Date.now(); dog.at = Date.now(); saying = "내 이름은 " + v0 + "! 마음에 들어요, 멍!"; save(dog); render(); };
      c0.appendChild(form); wrap.appendChild(c0); return;
    }
    var card = el("div", "pup-card"), top = el("div", "pup-top"), who = el("div");
    var nm = el("button", "pup-name", (dog.name || "이름 없음") + " ✎"); nm.type = "button"; nm.title = "이름 바꾸기";
    nm.onclick = function () {
      var inp = el("input"); inp.value = dog.name; inp.maxLength = 8; inp.style.cssText = "font:inherit;font-size:14px;width:110px";
      nm.replaceWith(inp); inp.focus(); inp.select();
      function done() { var t = inp.value.trim(); if (t) dog.name = t; save(dog); render(); }
      inp.onkeydown = function (e) { if (e.key === "Enter") done(); }; inp.onblur = done;
    };
    who.appendChild(nm);
    who.appendChild(el("div", "pup-sub", traits().name + " · " + stage(d) + " · 함께한 지 " + (Math.floor((preview != null ? preview : (Date.now() - dog.born) / DAY)) + 1) + "일째"));
    var x = el("button", "pup-x", "–"); x.type = "button"; x.title = "작게 접기"; x.onclick = function () { dog.open = false; save(dog); render(); };
    top.appendChild(who); top.appendChild(x); card.appendChild(top);
    var bd = body();
    if (window.dogBrain) { var wh = window.dogBrain.who(); card.appendChild(el("div", "pup-sub", "성격 " + wh.temper + " · 체력 " + (wh.stamina >= 125 ? "★★★" : wh.stamina >= 85 ? "★★☆" : "★☆☆"))); }
    card.appendChild(el("div", "pup-sub", "몸무게 " + bd.kg + "kg · 키 " + bd.cm + "cm (처음보다 +" + bd.upKg + "kg, +" + bd.upCm + "cm)"));
    card.appendChild(el("p", "pup-say", saying || idle()));
    var sb = el("button", "pup-stage"); sb.type = "button"; sb.title = "쓰다듬기"; sb.innerHTML = svg(g, m); sb.onclick = function () { act("pet"); }; card.appendChild(sb);
    [["배부름", v.full], ["즐거움", v.joy], ["성장", g * 100]].forEach(function (r) {
      var row = el("div", "pup-bar"), i = el("i"), b = el("b"); b.style.width = r[1] + "%"; if (r[0] === "성장") b.style.background = "#d98a1f"; i.appendChild(b); row.appendChild(el("span", "", r[0])); row.appendChild(i); card.appendChild(row);
    });
    var btns = el("div", "pup-btns");
    [["feed", "밥 주기", left(dog.fed, 3)], ["walk", "산책", left(dog.walked, 1)], ["pet", "쓰다듬기", 0]].forEach(function (a) {
      var b = el("button", "", a[1]); b.type = "button"; if (a[2]) { b.disabled = true; b.title = a[0] === "feed" ? "아직 배불러요" : "조금 있다가 다시"; b.textContent = a[1] + " ✓"; }
      b.onclick = function () { act(a[0]); }; btns.appendChild(b);
    });
    card.appendChild(btns);
    var ch = el("label", "pup-sub"), cs = breedSelect(); ch.appendChild(document.createTextNode("견종 바꾸기 ")); ch.appendChild(cs);
    cs.onchange = function () { dog.br = +cs.value; saying = "짜잔! 새 모습 어때요?"; save(dog); render(); };
    card.appendChild(ch); wrap.appendChild(card);
  }
  if (window.PUP_COMPACT && dog.name && !dog.seenScene) { dog.open = false; dog.seenScene = 1; save(dog); }
  window.pupApi = {
    side: function () { return side(Math.min(1, growDays() / 30)); },
    name: function () { return dog.name; },
    body: body,
    mouth: function () { side(Math.min(1, growDays() / 30)); return lastMouth; },
    mouthY: function () { side(Math.min(1, growDays() / 30)); return lastMouthY; },
    feed: function () { if (!dog.name) return 0; var m = left(dog.fed, 3); if (m) return m; act("feed"); return 0; },
    face: function (nap) { var v = side(Math.min(1, growDays() / 30), nap), h = lastHead, r = h.r * 1.75; return v.replace('viewBox="0 0 160 122"', 'viewBox="' + (h.x - r) + " " + (h.y - r * .8) + " " + r * 2 + " " + r * 2 + '"').replace('overflow="visible"', ""); },
    pet: function () { if (!dog.name) return ""; if (window.dogBrain) window.dogBrain.track("pet"); var v = now(); dog.full = v.full; dog.joy = Math.min(100, v.joy + 4); dog.at = Date.now(); save(dog); render(); return ["멍!", "헤헤 좋아요", "같이 뛰어요!", "왈왈!"][rnd(4)]; },
    full: function () { return now().full / 100; },
    sleep: function () { var v = side(Math.min(1, growDays() / 30), true), h = lastHead; return { svg: v, x: (h.x + h.r * .5) / 160, y: (h.y - h.r * 1.2) / 122 }; },
    key: function () { return [dog.br, dog.name, Math.round(Math.min(1, growDays() / 30) * 50)].join("|"); }
  };
  render();
  setInterval(function () { if (!wrap.querySelector("input")) { saying = ""; render(); } }, 60000);
  window.pupPreview = function (d) { preview = d; render(); };
  window.pupAgain = function () { dog = adopt(); saying = ""; render(); };
  window.pupGallery = function (box) {   // 시험판: 30가지 견종 모음
    var keep = dog, kp = preview;
    BREEDS.forEach(function (b, i) { dog = { br: i, mix: [0, 1, 1], name: "" }; preview = 30; var c = el("figure"); c.innerHTML = svg(1, ""); c.appendChild(el("figcaption", "", b[0])); box.appendChild(c); });
    dog = keep; preview = kp;
  };
})();
