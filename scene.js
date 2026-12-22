/* 새 화면 시험판: 지역 날씨를 따라 바뀌는 들판 + SMP + 뛰노는 강아지
   날씨 자료: 기상청 단기예보(data/weather.json), 없으면 MET Norway (CC BY 4.0) */
(function () {
  var REG = [["서울", 37.57, 126.98], ["부산", 35.18, 129.08], ["대구", 35.87, 128.6], ["인천", 37.46, 126.71], ["광주", 35.16, 126.85], ["대전", 36.35, 127.38], ["울산", 35.54, 129.31], ["세종", 36.48, 127.29],
    ["경기(수원)", 37.26, 127.03], ["강원(춘천)", 37.88, 127.73], ["강원(강릉)", 37.75, 128.88], ["충북(청주)", 36.64, 127.49], ["충남(서산)", 36.78, 126.45], ["전북(전주)", 35.82, 127.15], ["전남(해남)", 34.57, 126.6], ["경북(안동)", 36.57, 128.73], ["경남(창원)", 35.23, 128.68], ["제주", 33.5, 126.53]];
  var WX = { clear: "맑음", partly: "구름 조금", mostly: "구름 많음", cloudy: "흐림", fog: "안개", rain: "비", sleet: "진눈깨비", snow: "눈", thunder: "천둥번개" };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var css = ':root{--accent:#22407a;--accent-soft:#edf1f9}@media(prefers-color-scheme:dark){:root{--accent:#94b0f2;--accent-soft:#1b2542}}' +
    'header{border-bottom:0;background:#141d40;color:#fff;max-width:none;padding:14px max(32px,calc((100% - 1376px)/2))}header .sub,.mkt .k{color:#b9c4e4}.mkt a,.mkt a:hover,.mkt b{color:#fff}body:not(.plain) .mkt a:first-child{display:none}.mkt .dn{color:#a9ccff}.mkt .up{color:#ffb3a8}.panel{border-top:2px solid var(--accent)}' +
    '.sc{position:relative;height:340px;overflow:hidden;background:#2f86c4}.sc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.sc canvas.sc-front{z-index:6;pointer-events:none}.sc-info{z-index:7}' +
    '.sc-info{position:absolute;left:max(32px,calc((100% - 1376px)/2));right:max(32px,calc((100% - 1376px)/2));top:14px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;color:#fff;text-shadow:0 1px 6px rgba(0,0,20,.55);pointer-events:none}' +
    '.sc-info small{display:block;font-size:12px}.sc-info b{font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1.1}' +
    '.sc-wx{text-align:right;pointer-events:auto}.sc-wx b{font-size:30px}.sc-wx select{font:inherit;font-size:13px;border:0;border-radius:8px;padding:5px 8px;background:rgba(255,255,255,.92);color:#16202e;margin-left:6px;text-shadow:none}' +
    '.sc-dog{position:absolute;left:0;bottom:10px;width:196px;height:150px;border:0;background:none;padding:0;cursor:pointer;will-change:transform}.sc-dog svg{display:block}' +
    '.sc-say{position:absolute;left:0;bottom:158px;background:#fff;color:#1a2321;border-radius:12px;padding:4px 10px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.2)}' +
    '.sc-dog.run .pup-leg.l1{animation:sclegA .34s linear infinite alternate}.sc-dog.run .pup-leg.l2{animation:sclegB .34s linear infinite alternate}.sc-dog.run svg{animation:schop .34s ease-in-out infinite alternate}' +
    '@keyframes sclegA{from{transform:rotate(30deg)}to{transform:rotate(-30deg)}}@keyframes sclegB{from{transform:rotate(-30deg)}to{transform:rotate(30deg)}}@keyframes schop{to{transform:translateY(-6px)}}' +
    '.sc-smp{background:#141d40;color:#fff;padding:8px max(32px,calc((100% - 1376px)/2)) 6px}.sc-smp svg{display:block;width:100%;height:92px}.sc-smp .cap{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11px;color:#b9c4e4}.sc-smp a{color:#b9c4e4}' +
    '@media(max-width:700px){header{padding:14px 16px}.sc{height:360px}.sc-info{left:14px;right:14px}.sc-info b{font-size:32px}.sc-info{flex-direction:column;gap:6px}.sc-wx{text-align:left}.sc-wx b{font-size:22px}.sc-wx select:first-of-type{margin-left:6px}.sc-dog{width:150px;height:114px}.sc-say{bottom:122px}.sc-smp{padding:8px 14px 6px}}' +
    '@media(prefers-reduced-motion:reduce){.sc-dog *{animation:none!important}}';
  var st = el("style"); st.textContent = css; document.head.appendChild(st);

  var head = document.querySelector("header");
  var sc = el("div", "sc"), cv = el("canvas"), info = el("div", "sc-info"), left = el("div"), wxBox = el("div", "sc-wx");
  sc.appendChild(cv); info.appendChild(left); info.appendChild(wxBox); sc.appendChild(info);
  var smpBox = el("div", "sc-smp"); head.insertAdjacentElement("afterend", sc); sc.insertAdjacentElement("afterend", smpBox);

  var smpLabel = el("small", "", "지금 SMP (육지)"), smpNow = el("b", "", "-"), smpAvg = el("small", "", "");
  left.appendChild(smpLabel); left.appendChild(smpNow); left.appendChild(smpAvg);
  var sel = el("select"); sel.setAttribute("aria-label", "날씨 지역"); REG.forEach(function (r, i) { sel.appendChild(new Option(r[0], i)); });
  var saved = +store("wx-region"); sel.value = REG[saved] ? saved : 0;
  var demo = el("select"); demo.setAttribute("aria-label", "날씨 미리보기"); [["", window.SCENE_DEMO ? "날씨 바꿔보기" : "실제 날씨"], ["clear", "맑음 보기"], ["cloudy", "흐림 보기"], ["rain", "비 보기"], ["snow", "눈 보기"], ["night", "밤 보기"], ["day", "낮 보기"]].forEach(function (d) { demo.appendChild(new Option(d[1], d[0])); });
  var line1 = el("div"), temp = el("b", "", ""), line2 = el("small", "", "날씨를 불러오는 중…");
  line1.appendChild(temp); line1.appendChild(sel); wxBox.appendChild(line1); wxBox.appendChild(line2);
  var line3 = el("div"); line3.appendChild(demo); line3.style.marginTop = "6px"; wxBox.appendChild(line3);
  if (!window.SCENE_DEMO && !/[?&]preview=1(&|$)/.test(location.search)) line3.hidden = true;   // 날씨 미리보기는 ?preview=1 일 때만

  /* ---- 날씨 ---- */
  var wx = { type: "clear", cloud: 10, wind: 2, temp: null, ok: false };
  function kind(sym) { sym = String(sym || ""); if (/thunder/.test(sym)) return "thunder"; if (/sleet/.test(sym)) return "sleet"; if (/snow/.test(sym)) return "snow"; if (/rain/.test(sym)) return "rain"; if (/fog/.test(sym)) return "fog"; if (/^cloudy/.test(sym)) return "cloudy"; if (/partly|fair/.test(sym)) return "partly"; return "clear"; }
  function show() {
    var t = demo.value === "clear" || demo.value === "rain" || demo.value === "snow" || demo.value === "cloudy" ? demo.value : wx.type;
    temp.textContent = wx.temp == null ? "" : Math.round(wx.temp) + "°";
    line2.textContent = wx.ok ? REG[sel.value][0] + " · " + WX[wx.type] + (wx.kma ? " · 바람 " + wx.wind.toFixed(1) + "m/s" + (wx.reh == null ? "" : " · 습도 " + Math.round(wx.reh) + "%") : " · 구름 " + Math.round(wx.cloud) + "% · 바람 " + wx.wind.toFixed(1) + "m/s (예보값)") : (wx.err ? "날씨를 불러오지 못했어요" : "날씨를 불러오는 중…");
    if (window.SCENE_DEMO) line2.textContent = REG[sel.value][0] + " · 예시 날씨 (" + (WX[t] || "") + ")";
    else if (demo.value) line2.textContent = "미리보기 화면입니다 (실제 날씨 아님)";
    return t;
  }
  function apply(j) {
    var ts = j.properties.timeseries, now = Date.now(), cur = ts[0];
    ts.forEach(function (x) { if (Date.parse(x.time) <= now) cur = x; });
    var d = cur.data, n = d.next_1_hours || d.next_6_hours || {};
    wx = { ok: true, type: kind(n.summary && n.summary.symbol_code), cloud: d.instant.details.cloud_area_fraction, wind: d.instant.details.wind_speed, temp: d.instant.details.air_temperature };
    setTimeout(credit, 0);
    wx.hours = ts.filter(function (x) { return Date.parse(x.time) > now && x.data.next_1_hours; }).slice(0, 10).map(function (x) { return { h: new Date(Date.parse(x.time) + 9 * 36e5).getUTCHours(), t: x.data.instant.details.air_temperature, k: kind(x.data.next_1_hours.summary.symbol_code) }; });
    dispatchEvent(new CustomEvent("scene-wx"));
    show();
  }
  /* 1순위: 저장소에 모아 둔 기상청 자료(data/weather.json). 없거나 오래됐으면 MET Norway 를 쓴다. */
  function applyKma(j) {
    var g = j.regions && j.regions[REG[sel.value][0]];
    if (!g || Date.now() - Date.parse(j.updated) > 3 * 36e5) return false;
    var k = new Date(Date.now() + 9 * 36e5).toISOString(), key = +(k.slice(0, 10).replace(/-/g, "") + k.slice(11, 13));
    function at(x) { return +(x.d + ("0" + x.h).slice(-2)); }
    function type(x, sky, lgt) { var p = x.pty || 0; if (lgt > 0) return "thunder"; if (p === 1 || p === 5) return "rain"; if (p === 2 || p === 6) return "sleet"; if (p === 3 || p === 7) return "snow"; return sky === 3 ? "mostly" : sky === 4 ? "cloudy" : "clear"; }
    var cur = null, later = [];
    g.hours.forEach(function (x) { if (at(x) <= key) cur = x; else later.push(x); });
    cur = cur || later[0]; if (!cur) return false;
    var n = g.now, fresh = n && +n.at.slice(0, 10) >= key - 1;      // 실황은 한 시간 전 것까지
    var pick = fresh ? { t: n.t, pty: n.pty, wsd: n.wsd, reh: n.reh } : cur;
    var t = type(pick, cur.sky, cur.lgt);
    wx = { ok: true, kma: true, type: t, cloud: cur.sky === 4 ? 95 : cur.sky === 3 ? 70 : 10, wind: pick.wsd || 0, reh: pick.reh, temp: pick.t,
      hours: later.map(function (x) { return { h: x.h, t: x.t, k: type(x, x.sky, x.lgt) }; }),
      days: (g.days || []).filter(function (x) { return x.d > kstDay(Date.now()); }).slice(0, 6) };
    show(); credit(); dispatchEvent(new CustomEvent("scene-wx"));
    var i = sel.value;
    if (wx.days.length < 6) getMet(i, function (m) { if (sel.value !== i || !wx.kma) return; fillDays(m); dispatchEvent(new CustomEvent("scene-wx")); });
    return true;
  }
  function getMet(i, ok, fail) {             // 3시간 동안은 다시 묻지 않는다(제공처 이용조건)
    var r = REG[i], key = "wx2-cache-" + i, c = null;
    try { c = JSON.parse(store(key)); } catch (e) {}
    if (c && Date.now() - c.at < 3 * 36e5) { ok(c.j); return; }
    fetch("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" + r[1] + "&lon=" + r[2])
      .then(function (x) { if (!x.ok) throw 0; return x.json(); })
      .then(function (j) {
        var slim = { properties: { timeseries: j.properties.timeseries.map(function (x) {
          var o = { time: x.time, data: { instant: { details: x.data.instant.details } } };
          ["next_1_hours", "next_6_hours"].forEach(function (k) { if (x.data[k]) o.data[k] = { summary: x.data[k].summary }; });
          return o; }) } };
        store(key, JSON.stringify({ at: Date.now(), j: slim })); ok(slim);
      })
      .catch(function () { if (fail) fail(); });
  }
  function kstDay(ms) { return new Date(ms + 9 * 36e5).toISOString().slice(0, 10).replace(/-/g, ""); }
  function metDays(j) {                      // 내일부터의 일별 최저·최고·하늘
    var by = {}, today = kstDay(Date.now());
    j.properties.timeseries.forEach(function (x) {
      var t = Date.parse(x.time), d = kstDay(t), h = new Date(t + 9 * 36e5).getUTCHours(), g = by[d] = by[d] || { t: [], k: [] };
      g.t.push(x.data.instant.details.air_temperature);
      var n = x.data.next_1_hours || x.data.next_6_hours;
      if (n && h >= 6 && h <= 18) g.k.push(kind(n.summary.symbol_code));
    });
    return Object.keys(by).sort().filter(function (d) { return d > today && by[d].k.length >= 2; }).map(function (d) {
      var g = by[d], count = function (k) { return g.k.filter(function (x) { return x === k; }).length; };
      var w = g.k.filter(function (k) { return /rain|snow|sleet|thunder/.test(k); })[0];
      var top = w || g.k.slice().sort(function (a, b) { return count(b) - count(a); })[0];
      return { d: d, lo: Math.min.apply(null, g.t), hi: Math.max.apply(null, g.t), k: top, met: true };
    });
  }
  function fillDays(j) {                     // 기상청 자료에 없는 뒤쪽 날짜만 채운다 (내일부터 6일)
    var have = {}, out = (wx.days || []).slice();
    out.forEach(function (x) { have[x.d] = 1; });
    metDays(j).forEach(function (x) { if (!have[x.d]) out.push(x); });
    wx.days = out.sort(function (a, b) { return a.d < b.d ? -1 : 1; }).slice(0, 6);
  }
  function loadMet() {
    var i = sel.value;
    getMet(i, function (j) { if (sel.value !== i) return; apply(j); fillDays(j); dispatchEvent(new CustomEvent("scene-wx")); },
      function () { wx.err = true; show(); dispatchEvent(new CustomEvent("scene-wx")); });
  }
  function loadWx() {
    if (window.SCENE_DEMO) { var h0 = new Date(Date.now() + 9 * 36e5).getUTCHours(); wx = { ok: true, type: "partly", cloud: 30, wind: 3, temp: null, hours: [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return { h: (h0 + i) % 24, t: [-2, -2, -3, -3, -4, -4, -5, -5][i - 1], k: ["partly", "partly", "cloudy", "cloudy", "snow", "snow", "cloudy", "clear"][i - 1] }; }) }; show(); return; }
    var i = sel.value;
    fetch("data/weather.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { if (sel.value === i && !applyKma(j)) loadMet(); })
      .catch(function () { if (sel.value === i) loadMet(); });
  }
  function credit() {                        // 화면의 '날씨: ○○' 출처 표시를 지금 쓰는 자료에 맞춘다
    Array.prototype.forEach.call(document.querySelectorAll("a.wx-src"), setSrc);
  }
  function setSrc(a) {
    a.textContent = wx.kma ? "기상청 단기예보" : "MET Norway (CC BY 4.0)";
    a.href = wx.kma ? "https://www.data.go.kr/data/15084084/openapi.do" : "https://api.met.no/";
  }
  sel.onchange = function () { store("wx-region", sel.value); wx = { type: "clear", cloud: 10, wind: 2, temp: null, ok: false }; show(); loadWx(); drawSmp(); };
  demo.onchange = show;

  /* ---- 해의 위치 ---- */
  function sun() {
    var r = REG[sel.value], k = new Date(Date.now() + 9 * 36e5), y = k.getUTCFullYear();
    var n = Math.floor((Date.UTC(y, k.getUTCMonth(), k.getUTCDate()) - Date.UTC(y, 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var d = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g), la = r[1] * Math.PI / 180;
    var ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(d)) - Math.tan(la) * Math.tan(d)) * 180 / Math.PI;
    var noon = (720 - 4 * r[2] - eq) / 60 + 9;
    var h = demo.value === "night" ? 23 : demo.value === "day" ? 13 : k.getUTCHours() + k.getUTCMinutes() / 60;
    return { r: noon - ha / 15, s: noon + ha / 15, h: h, month: k.getUTCMonth() + 1 };
  }

  /* ---- SMP ---- */
  var smp = null;
  function hm(h) { var m = Math.round(h * 60); return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); }
  function drawSmp() {
    smpBox.textContent = ""; var s = sun();
    var k = function (o) { return new Date(Date.now() + 9 * 36e5 + o * 864e5).toISOString().slice(0, 10).replace(/-/g, ""); };
    var a = smp && (smp[k(0)] || {})["육지"], t = smp && (smp[k(1)] || {})["육지"], hr = new Date(Date.now() + 9 * 36e5).getUTCHours();
    if (!a) return;
    smpNow.textContent = a[hr].toFixed(1) + "원"; smpAvg.textContent = "오늘 평균 " + (a.reduce(function (p, c) { return p + c; }, 0) / 24).toFixed(1) + "원";
    var narrow = innerWidth < 700, W = narrow ? 390 : 1376, H = 92, B = 14, T = 14, max = Math.max.apply(null, a.concat(t || []));
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("preserveAspectRatio", "none");
    function S(tag, at, text) { var e = document.createElementNS(NS, tag); for (var x in at) e.setAttribute(x, at[x]); if (text != null) e.textContent = text; svg.appendChild(e); return e; }
    function X(h) { return h / 24 * W; } function Y(v) { return H - B - (H - B - T) * v / max; }
    S("rect", { x: X(s.r), y: 0, width: X(s.s) - X(s.r), height: H - B, fill: "#ffc83d", opacity: .1 });
    a.forEach(function (v, i) { var r = S("rect", { x: X(i) + W / 24 * .18, y: Y(v), width: W / 24 * .64, height: H - B - Y(v), rx: 2, fill: i === hr ? "#ffc83d" : "#fff", opacity: i === hr ? 1 : (i < hr ? .3 : .65) }); var ti = document.createElementNS(NS, "title"); ti.textContent = (i + 1) + "시 구간 " + v.toFixed(1) + "원"; r.appendChild(ti); });
    if (t) S("path", { d: t.map(function (v, i) { return (i ? "L" : "M") + X(i + .5) + " " + Y(v); }).join(""), fill: "none", stroke: "#9fc4ff", "stroke-width": 1.4, "stroke-dasharray": "4 4" });
    var mx = a.indexOf(Math.max.apply(null, a)), mn = a.indexOf(Math.min.apply(null, a));
    [mx, mn].forEach(function (i) { S("text", { x: X(i + .5), y: Y(a[i]) - 3, "text-anchor": "middle", fill: "#fff", "font-size": 10, "font-weight": 700 }, Math.round(a[i])); });
    [0, 6, 12, 18].forEach(function (h) { S("text", { x: X(h) + 3, y: H - 3, fill: "#b9c4e4", "font-size": 10 }, h + "시"); });
    smpBox.appendChild(svg);
    var cap = el("div", "cap"); cap.appendChild(el("span", "", "시간대별 SMP · 막대 오늘 / 점선 내일 · 노란 바탕은 해가 떠 있는 시간 (" + REG[sel.value][0] + " " + hm(s.r) + "~" + hm(s.s) + ")"));
    var src = el("span", "", "날씨: "); var l = el("a", "wx-src"); setSrc(l); l.target = "_blank"; l.rel = "noopener"; src.appendChild(l); cap.appendChild(src); smpBox.appendChild(cap);
  }
  (window.SCENE_SMP ? Promise.resolve({ smp: { days: window.SCENE_SMP } }) : fetch("data/market.json", { cache: "no-store" }).then(function (r) { return r.json(); })).then(function (d) { smp = d.smp.days; drawSmp(); dispatchEvent(new CustomEvent("scene-wx")); }).catch(function () {});

  /* ---- 들판 그리기 ---- */
  var fc = el("canvas", "sc-front"); sc.appendChild(fc);
  var cf = fc.getContext("2d"), cx = cv.getContext("2d"), W = 0, H = 0, clouds = [], drops = [], stars = [], blades = [], flowers = [];
  function R(a, b) { return a + Math.random() * (b - a); }
  function size() {
    var d = Math.min(2, devicePixelRatio || 1); W = sc.clientWidth; H = sc.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); fc.width = W * d; fc.height = H * d; cf.setTransform(d, 0, 0, d, 0, 0);
    clouds = []; for (var i = 0; i < 14; i++) clouds.push({ x: R(0, W), y: R(20, H * .4), s: R(.6, 1.5) });
    drops = []; for (i = 0; i < Math.min(420, W / 3); i++) drops.push({ x: R(0, W), y: R(0, H), v: R(.7, 1.3), p: R(0, 6.3) });
    stars = []; for (i = 0; i < 90; i++) stars.push({ x: R(0, W), y: R(0, H * .5), r: R(.4, 1.5), p: R(0, 6.3) });
    blades = []; for (i = 0; i < W / 4; i++) blades.push({ x: R(0, W), y: R(H * .76, H), h: R(5, 14), p: R(0, 6.3) });
    flowers = []; for (i = 0; i < W / 45; i++) flowers.push({ x: R(0, W), y: R(H * .8, H - 4), c: ["#fff", "#ffd45a", "#ff9fb2"][i % 3] });
  }
  function mix(a, b, t) { function h(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); } var x = h(a), y = h(b); return "#" + x.map(function (v, i) { return ("0" + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(""); }
  function hill(base, amp, f, ph, color) { cx.fillStyle = color; cx.beginPath(); cx.moveTo(0, H); for (var x = 0; x <= W + 10; x += 10) cx.lineTo(x, base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.3 + ph) * amp * .35); cx.lineTo(W, H); cx.fill(); }
  function panel(x, y, s, night) {   // 태양광 모듈 한 장
    cx.fillStyle = night ? "#121a33" : "#1f3f74"; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 30 * s, y); cx.lineTo(x + 36 * s, y - 13 * s); cx.lineTo(x + 6 * s, y - 13 * s); cx.fill();
    cx.strokeStyle = "rgba(255,255,255,.45)"; cx.lineWidth = .7; cx.stroke(); cx.beginPath(); cx.moveTo(x + 15 * s, y); cx.lineTo(x + 21 * s, y - 13 * s); cx.moveTo(x + 3 * s, y - 6.5 * s); cx.lineTo(x + 33 * s, y - 6.5 * s); cx.stroke();
    cx.strokeStyle = "#566"; cx.beginPath(); cx.moveTo(x + 8 * s, y); cx.lineTo(x + 8 * s, y + 6 * s); cx.moveTo(x + 26 * s, y); cx.lineTo(x + 26 * s, y + 6 * s); cx.stroke();
  }
  function frame(ms) {
    cf.clearRect(0, 0, W, H);
    var t = ms / 1000, type = show(), s = sun(), h = s.h;
    var tw = Math.min(1, Math.max(0, Math.min(h - (s.r - .8), (s.s + .8) - h) / 1.6));       // 0 밤 → 1 낮
    var dusk = Math.max(0, 1 - Math.min(Math.abs(h - s.r), Math.abs(h - s.s)) / 1.3);
    var cloud = demo.value === "clear" ? 5 : type === "cloudy" ? 90 : (type === "rain" || type === "snow" || type === "sleet" || type === "thunder") ? 95 : type === "partly" ? 45 : (wx.ok ? wx.cloud : 10);
    var grey = Math.max(0, (cloud - 45) / 55);
    var top = mix(mix("#0d1433", "#3f8fd6", tw), mix("#232a3d", "#8796a8", tw), grey), bot = mix(mix(mix("#26305e", "#bfe4fb", tw), "#ffab6b", dusk * .85), mix("#343b4d", "#c3ccd5", tw), grey);
    var g = cx.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, top); g.addColorStop(1, bot); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (tw < .6) stars.forEach(function (p) { cx.globalAlpha = (1 - tw) * (1 - grey) * (.55 + .45 * Math.sin(t * 1.7 + p.p)); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }); cx.globalAlpha = 1;
    // 해와 달
    var day = h >= s.r && h <= s.s, u = day ? (h - s.r) / (s.s - s.r) : ((h - s.s + 24) % 24) / (24 - (s.s - s.r)), bx = W * (.08 + .84 * u), by = H * .66 - Math.sin(Math.PI * u) * H * .46;
    if (day) { cx.globalAlpha = 1 - grey * .75; var sg = cx.createRadialGradient(bx, by, 8, bx, by, 70); sg.addColorStop(0, "rgba(255,221,110,.9)"); sg.addColorStop(1, "rgba(255,221,110,0)"); cx.fillStyle = sg; cx.beginPath(); cx.arc(bx, by, 70, 0, 7); cx.fill(); cx.fillStyle = "#ffd445"; cx.beginPath(); cx.arc(bx, by, 22, 0, 7); cx.fill(); }
    else { cx.globalAlpha = 1 - grey * .7; cx.fillStyle = "#f4efd8"; cx.beginPath(); cx.arc(bx, by, 17, 0, 7); cx.fill(); cx.fillStyle = top; cx.beginPath(); cx.arc(bx + 8, by - 5, 15, 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
    var nc = Math.round(cloud / 100 * clouds.length), sp = 4 + (wx.ok ? wx.wind : 2) * 4;
    cx.fillStyle = mix(mix("#38415f", "#ffffff", tw), mix("#2b3142", "#9aa5b4", tw), grey);
    clouds.slice(0, nc).forEach(function (c) { var x = (c.x + t * sp * c.s) % (W + 220) - 120, y = c.y, k = c.s; cx.globalAlpha = .84; cx.beginPath(); cx.moveTo(x, y + 14 * k);
      cx.bezierCurveTo(x - 22 * k, y + 14 * k, x - 18 * k, y - 10 * k, x + 8 * k, y - 8 * k); cx.bezierCurveTo(x + 12 * k, y - 32 * k, x + 50 * k, y - 34 * k, x + 58 * k, y - 10 * k);
      cx.bezierCurveTo(x + 78 * k, y - 18 * k, x + 100 * k, y + 14 * k, x + 76 * k, y + 14 * k); cx.closePath(); cx.fill(); }); cx.globalAlpha = 1;
    // 산과 들 (계절에 따라 풀색이 다르다)
    var winter = s.month === 12 || s.month <= 2, autumn = s.month >= 10 && s.month <= 11, spring = s.month >= 3 && s.month <= 5;
    var grass = type === "snow" ? "#e8eef4" : winter ? "#b7a86a" : autumn ? "#c2a54e" : spring ? "#8fcb63" : "#5fae4c";
    function dim(c) { return mix("#101a2e", c, .28 + .72 * tw); }
    hill(H * .62, 16, .006, 1, dim(type === "snow" ? "#b9c7d6" : "#5d7f8c")); hill(H * .68, 13, .009, 3.4, dim(mix(grass, "#35685a", .45)));
    var n = Math.floor(W / 52); for (var i = 0; i < n; i++) { var px = i * 52 + 8; if (px > W * .56 || px < W * .12) continue; panel(px, H * .715 + Math.sin(px * .009 + 3.4) * 6, .9, tw < .4); panel(px + 20, H * .75 + Math.sin(px * .009 + 3.4) * 4, 1.05, tw < .4); }
    hill(H * .78, 7, .004, 2, dim(grass));
    cx.lineWidth = 1.4; cx.strokeStyle = dim(mix(grass, type === "snow" ? "#9fb0c0" : "#2f5d33", .42)); cx.beginPath();
    var sway = 1.5 + (wx.ok ? wx.wind : 2);
    blades.forEach(function (b) { var dx = Math.sin(t * (1 + sway * .18) + b.p + b.x * .02) * sway * 1.1; cx.moveTo(b.x, b.y); cx.quadraticCurveTo(b.x + dx * .3, b.y - b.h * .6, b.x + dx, b.y - b.h); }); cx.stroke();
    if (!winter && type !== "snow") flowers.forEach(function (f) { cx.fillStyle = dim(f.c); cx.beginPath(); cx.arc(f.x, f.y, 2.4, 0, 7); cx.fill(); });
    // 비·눈·안개·번개
    if (type === "rain" || type === "thunder" || type === "sleet") { cf.strokeStyle = "rgba(205,225,255,.65)"; cf.lineWidth = 1.2; cf.beginPath(); drops.forEach(function (d) { var y = (d.y + t * 520 * d.v) % H, x = (d.x + y * .18) % W; cf.moveTo(x, y); cf.lineTo(x - 3, y - 13); }); cf.stroke(); }
    if (type === "snow" || type === "sleet") { cf.fillStyle = "#fff"; drops.forEach(function (d) { var y = (d.y + t * 42 * d.v) % H, x = (d.x + Math.sin(t + d.p) * 16 + t * sp * .4) % W; cf.beginPath(); cf.arc(x, y, 1.2 + d.v, 0, 7); cf.fill(); }); }
    if (type === "fog") { cf.fillStyle = "rgba(225,230,236,.45)"; cf.fillRect(0, 0, W, H); }
    if (type === "thunder" && (t % 6) < .12) { cf.fillStyle = "rgba(255,255,255,.6)"; cf.fillRect(0, 0, W, H); }
    return { type: type, tw: tw };
  }

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches, visible = true;
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(sc);
  var last = 0;
  function loop(ms) { var dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; if (visible) { var f = frame(ms); if (window.sceneHook) window.sceneHook(ms, still ? 0 : dt, f.type, f.tw); } if (!still) requestAnimationFrame(loop); else setTimeout(function () { loop(performance.now()); }, 2000); }
  addEventListener("resize", function () { size(); drawSmp(); });
  size(); loadWx(); requestAnimationFrame(loop);
  setInterval(function () { loadWx(); drawSmp(); }, 30 * 60000);

  window.PUP_COMPACT = true;
  window.sceneApi = { setSrc: setSrc, sc: sc, smpBox: smpBox, head: head, left: left, sel: sel, demo: demo, width: function () { return W; }, height: function () { return H; }, wx: function () { return wx; }, sun: sun, label: WX, region: function () { return REG[sel.value][0]; }, smpText: function () { return smpNow.textContent; }, resize: function () { size(); drawSmp(); } };
  if (!window.SCENE_DEMO) { ["pup.js", "brain.js", "game.js"].forEach(function (f) { var p = el("script"); p.src = f + "?v=1222h"; p.async = false; document.body.appendChild(p); }); }
})();
