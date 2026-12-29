/* 대시보드 강아지 (시험판) — 강아지 정보는 이 브라우저(localStorage)에만 저장됩니다 */
(function () {
  var KEY = "pup-v2", DAY = 864e5, HOUR = 36e5, mem = null, preview = null;
  // [견종, 어른 크기] — 생김새는 dogart.js
  var BREEDS = [
    ["믹스견", .92], ["말티즈", .8], ["푸들", .84], ["포메라니안", .78], ["비숑 프리제", .85],
    ["시츄", .82], ["진돗개", .97], ["요크셔테리어", .76], ["치와와", .72], ["스피츠", .88],
    ["말티푸", .8], ["골든 리트리버", 1.05], ["웰시코기", .92], ["닥스훈트", .85], ["시바견", .9],
    ["비글", .9], ["미니어처 슈나우저", .85], ["래브라도 리트리버", 1.05], ["프렌치 불도그", .86], ["퍼그", .82],
    ["코카스파니엘", .92], ["미니어처 핀셔", .8], ["보더콜리", 1], ["사모예드", 1.04], ["파피용", .76],
    ["페키니즈", .8], ["화이트 테리어", .83], ["셰틀랜드 쉽독", .88], ["시베리안 허스키", 1.03], ["풍산개", 1.02]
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

  function hunger(at) {                  // 밥을 안 먹은 시간: 0 보통 · 1 배고픔(3시간) · 2 많이 배고픔(하루) · 3 오래 굶음(3일)
    var since = dog.fed || dog.born; if (!since || preview != null) return 0;
    var h = ((at || Date.now()) - since) / HOUR; return h < 3 ? 0 : h < 24 ? 1 : h < 72 ? 2 : 3;
  }
  function traits() { var r = BREEDS[dog.br] || BREEDS[0]; return { name: r[0], size: r[1] }; }
  function grown(g) { return lerp(0.42, 1, g) * lerp(1, traits().size, g); }   // 아기는 어른의 절반 이하 크기에서 시작
  function art(g, o) { o = o || {}; if (o.hunger == null) o.hunger = hunger(); o.baby = 1 - g; o.collar = g >= .33; return window.dogArt(traits().name, dog.mix, o); }
  function svg(g, mood) {                // 카드 그림. g: 0(갓 온 아기) ~ 1(어른)
    var r = art(g, { eyes: mood === "love" ? "happy" : "open", tongue: mood !== "low" }), s = grown(g);
    return '<svg viewBox="0 0 200 180" role="img" aria-label="' + stage(growDays()) + ' ' + traits().name + ' ' + dog.name.replace(/[&<>"]/g, "") + '"><ellipse cx="' + (100 + (r.sh - 103) * s) + '" cy="170" rx="' + 50 * s + '" ry="5" fill="#000" opacity=".13"/><g transform="translate(100 170) scale(' + s + ') translate(-103 -158)">' + r.html + "</g></svg>";
  }
  function headSvg(g, shut) {            // 얼굴만 (집 문, 접은 단추)
    var r = art(g, { pose: "head", eyes: shut ? "shut" : "open", tongue: !shut }), h = r.head, R = h.r * 1.9;
    return '<svg viewBox="' + (h.x - R) + " " + (h.y - R * 1.12) + " " + R * 2 + " " + R * 2 + '" width="100%" height="100%">' + r.html + "</svg>";
  }

  var SIZE = { "믹스견": [12, 45], "말티즈": [3, 23], "푸들": [4, 27], "포메라니안": [2.5, 21], "비숑 프리제": [6, 27], "시츄": [6, 25], "진돗개": [19, 50], "요크셔테리어": [3, 21], "치와와": [2.2, 19], "스피츠": [8, 35], "말티푸": [4, 27], "골든 리트리버": [30, 57], "웰시코기": [12, 28], "닥스훈트": [8, 22], "시바견": [10, 38], "비글": [11, 37], "미니어처 슈나우저": [7, 33], "래브라도 리트리버": [30, 57], "프렌치 불도그": [11, 30], "퍼그": [8, 30], "코카스파니엘": [13, 39], "미니어처 핀셔": [5, 28], "보더콜리": [17, 52], "사모예드": [23, 55], "파피용": [4, 25], "페키니즈": [5, 20], "화이트 테리어": [8, 28], "셰틀랜드 쉽독": [9, 37], "시베리안 허스키": [24, 56], "풍산개": [25, 58] };
  function body() {
    var d = growDays(), g = Math.min(1, d / 30), a = SIZE[traits().name] || [10, 35], kg = a[0] * (.2 + .8 * g), cm = a[1] * (.45 + .55 * g);
    var f = function (v) { return v < 5 ? v.toFixed(2) : v.toFixed(1); };
    return { breed: traits().name, stage: stage(d), kg: f(kg), cm: cm.toFixed(1), upKg: f(kg - a[0] * .2), upCm: (cm - a[1] * .45).toFixed(1) };
  }
  var lastHead, lastMouth, lastMouthY, metricKey = "";
  function mkey(g) { return [dog.br, g, hunger()].join("|"); }
  function fieldSvg(r, k) {              // 들판에 서 있는 옆모습 틀
    var X = function (x) { return 80 + (x - 103) * k; };
    return '<svg viewBox="0 0 160 122" width="100%" height="100%" overflow="visible"><ellipse cx="' + X(r.sh) + '" cy="117" rx="' + 52 * k + '" ry="4" fill="#000" opacity=".16"/><g transform="translate(80 116) scale(' + k + ') translate(-103 -158)">' + r.html + "</g></svg>";
  }
  function side(g, pose) {               // 들판의 옆모습 (오른쪽을 봄). pose "nap": 엎드려 자기, "lie": 눈 뜨고 엎드리기
    var r = art(g, { pose: pose || "stand" }), k = .8 * grown(g);
    var X = function (x) { return 80 + (x - 103) * k; }, Y = function (y) { return 116 + (y - 158) * k; };
    lastHead = { x: X(r.head.x), y: Y(r.head.y), r: r.head.r * k };
    if (!pose) { lastMouth = X(r.mouth[0]) - 80; lastMouthY = Y(r.mouth[1]); metricKey = mkey(g); }
    return fieldSvg(r, k);
  }
  function metric() { var g = Math.min(1, growDays() / 30); if (metricKey !== mkey(g)) side(g); }

  /* ---- 초대 링크: 링크를 만든 순간의 강아지 모습을 주소 뒤에 담는다 (서버에 저장하지 않음) ---- */
  function myId() { if (!/^[a-z0-9]{8,16}$/.test(dog.id || "")) { dog.id = (rnd(2176782336).toString(36) + rnd(2176782336).toString(36) + "00000000").slice(0, 12); save(dog); } return dog.id; }
  function invite() {
    var o = { v: 1, i: myId(), n: dog.name, b: dog.br, m: dog.mix, d: Math.round(growDays() * 100) / 100, h: hunger(), k: window.dogBrain ? window.dogBrain.habit() : 0, t: Date.now() };
    var b = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return location.origin + location.pathname + "#friend=" + b;
  }
  function readInvite(text) {            // 받은 글은 믿지 않고 항목마다 범위를 확인한다
    try {
      var m = /friend=([A-Za-z0-9_-]{20,600})/.exec(String(text || "")); if (!m) return null;
      var o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")))));
      var int = function (v, max) { return typeof v === "number" && v % 1 === 0 && v >= 0 && v <= max; };
      var name = typeof o.n === "string" ? o.n.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 8) : "";
      if (o.v !== 1 || !/^[a-z0-9]{8,16}$/.test(o.i) || !name || !int(o.b, BREEDS.length - 1) || !Array.isArray(o.m) || !int(o.m[0], 4) || !int(o.m[1], 1) || !int(o.m[2], 3) || !int(o.h, 3) || !(o.d >= 0 && o.d < 1e5) || !(o.t > 0)) return null;
      return { v: 1, i: o.i, n: name, b: o.b, m: [o.m[0], o.m[1], o.m[2]], d: o.d, h: o.h, k: int(o.k, 6) ? o.k : 0, t: o.t };
    } catch (e) { return null; }
  }
  function friendArt(f, pose) {
    var br = BREEDS[f.b], g = Math.min(1, f.d / 30);
    return { r: window.dogArt(br[0], f.m, { pose: pose || "stand", baby: 1 - g, collar: g >= .33, hunger: f.h }), k: .8 * lerp(0.42, 1, g) * lerp(1, br[1], g) };
  }
  function friendSide(f, pose) { var a = friendArt(f, pose); return fieldSvg(a.r, a.k); }
  function friendMouth(f) { var a = friendArt(f); return (a.r.mouth[0] - 103) * a.k; }      // 밥그릇 앞에 설 자리를 맞춘다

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
    '.pup-rim{display:none}.sc-dog.eat .pup-rim{display:inline}.sc-dog.eat .pup-chin,.sc-dog.eat .pup-collar{display:none}' +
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
  function feedLeft() { var ms = dog.fed + 3 * HOUR * .3 - Date.now(); return ms > 0 ? Math.ceil(ms / 6e4) : 0; }   // 게이지가 70% 아래면 먹는다
  function water() { if (!dog.drank) { dog.drank = Date.now() - HOUR; save(dog); } return Math.max(0, Math.min(1, (dog.drank + 2 * HOUR - Date.now()) / (2 * HOUR))); }   // 물은 2시간이면 다 마른다
  function wait(m) { return m >= 60 ? Math.floor(m / 60) + "시간 " + (m % 60) + "분" : m + "분"; }
  function act(kind, auto) {      // auto: 자동 급식기가 준 밥(성향 기록·방문일에는 넣지 않는다)
    var v = now(); dog.full = v.full; dog.joy = v.joy; dog.at = Date.now(); mood = "";
    var icon = "❤";
    if (kind === "feed") { dog.full = Math.min(100, dog.full + 45); dog.fed = Date.now(); saying = "냠냠! 잘 먹었어요."; icon = "🍖"; }
    if (kind === "walk") { dog.joy = Math.min(100, dog.joy + 40); dog.walked = Date.now(); saying = "산책 최고! 킁킁."; icon = "🐾"; }
    if (kind === "pet") { dog.joy = Math.min(100, dog.joy + 4); mood = "love"; saying = pick(["헤헤 좋아요.", "멍!", "거기 더 긁어주세요."]); }
    if (!auto && kind !== "pet" && dog.days.indexOf(today()) < 0) dog.days.push(today());
    var br = window.dogBrain; if (br) { if (kind === "feed") { if (!auto) br.track("feed"); br.add(br.who().max * .25); saying = br.line("full"); } if (kind === "walk") { br.track("walk"); br.spend(8); saying = br.line("walk"); } if (kind === "pet") { br.track("pet"); saying = br.line("pet"); } }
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
      var mini = el("button", "pup-mini"); mini.type = "button"; mini.title = dog.name + " 보기"; mini.innerHTML = headSvg(g, false);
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
    if (window.dogBrain) { var wh = window.dogBrain.who(); card.appendChild(el("div", "pup-sub", "성격 " + wh.temper + " · 체력 " + (wh.stamina >= 125 ? "★★★" : wh.stamina >= 85 ? "★★☆" : "★☆☆"))); card.appendChild(el("div", "pup-sub", "우리 사이: " + window.dogBrain.kind())); }
    card.appendChild(el("div", "pup-sub", "몸무게 " + bd.kg + "kg · 키 " + bd.cm + "cm (처음보다 +" + bd.upKg + "kg, +" + bd.upCm + "cm)"));
    card.appendChild(el("p", "pup-say", saying || idle()));
    var sb = el("button", "pup-stage"); sb.type = "button"; sb.title = "쓰다듬기"; sb.innerHTML = svg(g, m); sb.onclick = function () { act("pet"); }; card.appendChild(sb);
    [["배부름", v.full], ["수분", water() * 100], ["즐거움", v.joy], ["성장", g * 100]].forEach(function (r) {
      var row = el("div", "pup-bar"), i = el("i"), b = el("b"); b.style.width = r[1] + "%"; if (r[0] === "성장") b.style.background = "#d98a1f"; i.appendChild(b); row.appendChild(el("span", "", r[0])); row.appendChild(i); card.appendChild(row);
    });
    var btns = el("div", "pup-btns");
    [["feed", "밥 주기", feedLeft()], ["walk", "산책", left(dog.walked, 1)], ["pet", "쓰다듬기", 0]].forEach(function (a) {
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
    grow: function () { return Math.min(1, growDays() / 30); },
    mouth: function () { metric(); return lastMouth; },
    mouthY: function () { metric(); return lastMouthY; },
    feed: function () { if (!dog.name) return 0; var m = feedLeft(); if (m) return m; act("feed"); return 0; },
    autoFeed: function () { if (dog.name && !feedLeft()) act("feed", true); },
    water: water,
    drink: function () { dog.drank = Date.now(); save(dog); render(); },
    hunger: function () { return hunger(); },
    id: myId, invite: invite, readInvite: readInvite, friendSide: friendSide, friendMouth: friendMouth,
    friendFace: function (f, shut) {
      var r = window.dogArt(BREEDS[f.b][0], f.m, { pose: "head", eyes: shut ? "shut" : "open", tongue: !shut, baby: 1 - Math.min(1, f.d / 30), hunger: f.h }), h = r.head, R = h.r * 1.9;
      return '<svg viewBox="' + (h.x - R) + " " + (h.y - R * 1.12) + " " + R * 2 + " " + R * 2 + '" width="100%" height="100%">' + r.html + "</svg>";
    },
    friendTemper: function (f) { return window.dogBrain ? window.dogBrain.info(BREEDS[f.b][0]).temper : "씩씩"; },
    friendInfo: function (f) { return BREEDS[f.b][0] + " · " + stage(f.d); },
    face: function (nap) { return headSvg(Math.min(1, growDays() / 30), nap); },
    pet: function () { if (!dog.name) return ""; if (window.dogBrain) window.dogBrain.track("pet"); var v = now(); dog.full = v.full; dog.joy = Math.min(100, v.joy + 4); dog.at = Date.now(); save(dog); render(); return ["멍!", "헤헤 좋아요", "같이 뛰어요!", "왈왈!"][rnd(4)]; },
    full: function () { return now().full / 100; },
    loaf: function () { return side(Math.min(1, growDays() / 30), "lie"); },
    sleep: function () { var v = side(Math.min(1, growDays() / 30), "nap"), h = lastHead; return { svg: v, x: (h.x + h.r * .5) / 160, y: (h.y - h.r * 1.2) / 122 }; },
    key: function () { return [dog.br, dog.name, Math.round(Math.min(1, growDays() / 30) * 50), hunger()].join("|"); }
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
