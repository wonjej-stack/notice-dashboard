/* 주변 주택 확인: 지번 검토 결과의 필지들을 한 부지로 묶어, 경계에서 100·150·200m 안의 주택 수를 세고 지도에 보여 준다.
   자료: 브이월드(국토교통부) 연속지적도·건축물정보·용도별건물정보. 조회한 자료는 화면에만 쓰고 저장하지 않는다.
   세는 기준(이격거리 고시 제2026-235호 해설 기준): 부지 경계 ↔ 주택 외벽 최단 수평거리, 건축물 1동 = 1호. */
(function () {
  "use strict";
  var MAXR = 200, RADII = [100, 150, 200], JOIN = 20, NS = "http://www.w3.org/2000/svg";
  var root = null, api = null, sites = [], cur = 0, radius = 0, token = 0, satOn = true, hid = {};
  function E(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function S(t, a, x) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; }

  var st = document.createElement("style");
  st.textContent =
    ".hs{margin-top:16px;border-top:1px solid var(--line);padding-top:14px}.hs h3{font-size:15px;margin:0 0 4px}.hs .hs-d{color:var(--muted);font-size:13px;margin:0 0 10px}" +
    ".hs-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}.hs-bar select{font:inherit;font-size:13px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--text);max-width:100%}" +
    ".hs-g{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:16px}@media(max-width:800px){.hs-g{grid-template-columns:minmax(0,1fr)}}" +
    ".hs-map{position:relative;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#dfe5e1;height:460px}@media(max-width:800px){.hs-map{height:340px}}.hs-map svg{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}" +
    ".hs-z{position:absolute;right:8px;top:8px;display:flex;gap:4px}.hs-z button{font:inherit;font-size:13px;font-weight:600;min-width:34px;height:34px;padding:0 9px;border:1px solid #c9d1ce;border-radius:6px;background:#fff;color:#1a2321;cursor:pointer}" +
    ".hs-nt{font-size:13px;line-height:1.5;margin:8px 0 0;color:var(--text)}.hs-nt[hidden]{display:none}" +
    ".hs-cr{position:absolute;left:6px;bottom:4px;font-size:11px;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none}" +
    ".hs-n{font-size:15px;margin:0 0 2px}.hs-n b{font-size:28px;color:var(--accent);margin:0 3px}.hs-k{color:var(--text);font-size:13px;margin:0 0 8px}" +
    ".hs-w{font-size:13px;border-left:3px solid #d97a1c;padding:2px 0 2px 10px;margin:8px 0}.hs-l{list-style:none;margin:8px 0;padding:0;max-height:340px;overflow:auto;border-top:1px solid var(--line)}" +
    ".hs-l li{display:flex;gap:8px;align-items:baseline;padding:7px 2px;border-bottom:1px solid var(--line);font-size:13px}.hs-l .no{flex:none;min-width:22px;height:22px;line-height:22px;text-align:center;border-radius:11px;background:#d9480f;color:#fff;font-size:12px;font-weight:700}" +
    ".hs-l .no.u{background:#66716f}.hs-l .no.p{background:#7048e8}.hs-l .no.o{background:#ffd400;border:1px solid #4a3b00;box-sizing:border-box;min-width:12px;width:12px;height:12px;margin:0 5px;border-radius:3px;align-self:center}.hs-lg{display:flex;flex-wrap:wrap;gap:6px;font-size:12px;color:var(--muted);margin:8px 0 0}.hs-lg button{font:inherit;color:var(--text);background:none;border:1px solid var(--line);border-radius:6px;padding:5px 9px;cursor:pointer}.hs-lg button[aria-pressed=\"false\"]{opacity:.45;text-decoration:line-through}.hs-lg button:focus-visible,.hs-pop button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}" +
    ".hs-pop{position:absolute;left:8px;bottom:8px;width:300px;max-width:calc(100% - 16px);max-height:calc(100% - 60px);box-sizing:border-box;display:flex;flex-direction:column;background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.3);font-size:13px;line-height:1.55}.hs-pop.r{left:auto;right:8px}@media(max-width:700px){.hs-pop,.hs-pop.r{left:8px;right:8px;width:auto;max-height:52%}.hs-pop.t{bottom:auto;top:8px}}.hs-ph{display:flex;gap:8px;align-items:flex-start;padding:10px 6px 6px 12px;font-size:14px}.hs-ph b{flex:1;word-break:keep-all}.hs-ph button{font:inherit;border:0;background:none;color:var(--muted);cursor:pointer;min-width:32px;min-height:28px}.hs-pb{overflow:auto;padding:0 12px 12px}.hs-pr{display:flex;gap:10px}.hs-pr span:first-child{flex:0 0 72px;color:var(--muted)}.hs-pt{font-weight:700;margin:8px 0 4px;padding-top:8px;border-top:1px solid var(--line)}.hs-pc{border:1px solid var(--line);border-radius:6px;padding:6px 9px;margin-top:5px}.hs-pc div,.hs-pn{color:var(--muted)}" +
    ".hs-lg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}.hs-o{font-size:13px;margin:0 0 10px}.hs-o b{display:inline-block;background:var(--accent-soft);color:var(--accent);border-radius:6px;padding:4px 10px;margin-right:6px}.hs-o details{margin-top:6px;color:var(--muted)}.hs-o summary{cursor:pointer}.hs-o p{margin:4px 0}.hs-l .ad{flex:1;min-width:0}.hs-l small{display:block;color:var(--muted)}.hs-l .m{flex:none;font-weight:600}.hs-a{font-size:12px;margin:0 0 8px;max-height:220px;overflow:auto}.hs-a summary{cursor:pointer;color:var(--muted)}.hs-a div{padding:3px 0;border-bottom:1px solid var(--line)}.hs-h{font-size:13px;font-weight:700;margin:12px 0 4px}.hs-f{color:var(--muted);font-size:12px;line-height:1.6;margin:10px 0 0}";
  document.head.appendChild(st);

  /* ---- 거리 계산(미터 평면) ---- */
  function proj(lat0, lon0) {
    var p = lat0 * Math.PI / 180, ky = 111132.954 - 559.822 * Math.cos(2 * p) + 1.175 * Math.cos(4 * p), kx = 111412.84 * Math.cos(p) - 93.5 * Math.cos(3 * p);
    return function (c) { return [(c[0] - lon0) * kx, (c[1] - lat0) * ky]; };
  }
  function toM(polys, f) { return polys.map(function (pg) { return pg.map(function (r) { return r.map(f); }); }); }
  function box(ms) { var b = [1e12, 1e12, -1e12, -1e12]; ms.forEach(function (pg) { pg[0].forEach(function (c) { if (c[0] < b[0]) b[0] = c[0]; if (c[1] < b[1]) b[1] = c[1]; if (c[0] > b[2]) b[2] = c[0]; if (c[1] > b[3]) b[3] = c[1]; }); }); return b; }
  function boxGap(a, b) { var dx = Math.max(0, a[0] - b[2], b[0] - a[2]), dy = Math.max(0, a[1] - b[3], b[1] - a[3]); return Math.sqrt(dx * dx + dy * dy); }
  function inRing(p, r) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; return c; }
  function inside(p, ms) { return ms.some(function (pg) { if (!pg.length || !inRing(p, pg[0])) return false; for (var i = 1; i < pg.length; i++) if (inRing(p, pg[i])) return false; return true; }); }
  function pSeg(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0, x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1]; return x * x + y * y; }
  function side(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
  function cross(a, b, c, d) { return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0; }
  function dist(A, B) {
    if (!A.length || !B.length) return Infinity;
    if (inside(A[0][0][0], B) || inside(B[0][0][0], A)) return 0;
    var m = Infinity;
    A.forEach(function (pa) { pa.forEach(function (ra) { B.forEach(function (pb) { pb.forEach(function (rb) {
      for (var i = 0; i + 1 < ra.length; i++) for (var j = 0; j + 1 < rb.length; j++) {
        if (cross(ra[i], ra[i + 1], rb[j], rb[j + 1])) { m = 0; return; }
        m = Math.min(m, pSeg(ra[i], rb[j], rb[j + 1]), pSeg(ra[i + 1], rb[j], rb[j + 1]), pSeg(rb[j], ra[i], ra[i + 1]), pSeg(rb[j + 1], ra[i], ra[i + 1]));
      }
    }); }); }); });
    return Math.sqrt(m);
  }
  function areaM(ms) { var s = 0; ms.forEach(function (pg) { var r = pg[0], a = 0; for (var i = 0; i + 1 < r.length; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; s += Math.abs(a) / 2; }); return s; }
  function center(ms) {      // 가장 큰 조각의 무게중심. 오목한 모양이라 밖으로 나가면 상자 안의 안쪽 점을 찾는다
    var pg = ms.slice().sort(function (a, b) { return areaM([b]) - areaM([a]); })[0], r = pg[0], a = 0, x = 0, y = 0, o = r[0];
    for (var i = 0; i + 1 < r.length; i++) { var x0 = r[i][0] - o[0], y0 = r[i][1] - o[1], x1 = r[i + 1][0] - o[0], y1 = r[i + 1][1] - o[1], k = x0 * y1 - x1 * y0; a += k; x += (x0 + x1) * k; y += (y0 + y1) * k; }
    var c = a ? [x / (3 * a) + o[0], y / (3 * a) + o[1]] : r[0].slice();
    if (inside(c, [pg])) return c;
    var b = box([pg]); for (var n = 2; n < 14; n++) for (var u = 1; u < n; u++) for (var v = 1; v < n; v++) { var q = [b[0] + (b[2] - b[0]) * u / n, b[1] + (b[3] - b[1]) * v / n]; if (inside(q, [pg])) return q; }
    return c;
  }

  /* ---- 검토한 필지를 부지로 묶기: 사이가 20m 이내면(도로·구거를 사이에 둔 경우 포함) 한 부지 ---- */
  function group(results) {
    var ps = [], seen = {};
    results.forEach(function (r) { if (!r.polys || !r.polys.length) return; var k = r.pnu || r.addr; if (seen[k]) return; seen[k] = 1; ps.push({ addr: r.addr, pnu: r.pnu, polys: r.polys }); });
    if (!ps.length) return [];
    var c0 = ps[0].polys[0][0][0], f = proj(c0[1], c0[0]), id = ps.map(function (_, i) { return i; });
    ps.forEach(function (p) { p.m0 = toM(p.polys, f); p.b0 = box(p.m0); });
    function find(i) { while (id[i] !== i) i = id[i]; return i; }
    for (var i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) if (find(i) !== find(j) && boxGap(ps[i].b0, ps[j].b0) <= JOIN && dist(ps[i].m0, ps[j].m0) <= JOIN) id[find(j)] = find(i);
    var by = {}, out = [];
    ps.forEach(function (p, i) { var k = find(i); if (!by[k]) out.push(by[k] = { parcels: [] }); by[k].parcels.push(p); });
    out.forEach(function (s) {
      var c = s.parcels[0].polys[0][0][0]; s.f = proj(c[1], c[0]); s.ll = []; s.parcels.forEach(function (p) { s.ll = s.ll.concat(p.polys); });
      s.m = toM(s.ll, s.f); s.name = s.parcels[0].addr + (s.parcels.length > 1 ? " 외 " + (s.parcels.length - 1) + "필지" : "");
    });
    return out;
  }

  /* ---- 조회 ---- */
  function layer(id, s) {
    s.raw = s.raw || {}; if (!s.raw[id]) { s.raw[id] = layer0(id, s); s.raw[id].catch(function () { delete s.raw[id]; }); }
    return s.raw[id];
  }
  function layer0(id, s) {      // 부지를 둘러싼 네모 안의 도형을 여러 쪽에 나눠 받는다
    var xs = [], ys = []; s.ll.forEach(function (pg) { pg[0].forEach(function (c) { xs.push(c[0]); ys.push(c[1]); }); });
    var o = s.f([0, 0]), u = s.f([1, 1]), px = (MAXR + 15) / (u[0] - o[0]), py = (MAXR + 15) / (u[1] - o[1]);
    var bb = [Math.min.apply(null, xs) - px, Math.min.apply(null, ys) - py, Math.max.apply(null, xs) + px, Math.max.apply(null, ys) + py].map(function (n) { return n.toFixed(6); }).join(",");
    var all = [], cut = false;
    function page(n) {
      return api.call("data", { service: "data", request: "GetFeature", version: "2.0", data: id, geomFilter: "BOX(" + bb + ")", size: 1000, page: n, crs: "EPSG:4326", geometry: "true", attribute: "true" }).then(function (d) {
        var r = api.check(d), fs = api.feats(r), tot = +((r.page && r.page.total) || 1); all = all.concat(fs);
        if (n < tot && fs.length) { if (n >= 5) { cut = true; return; } return page(n + 1); }
      });
    }
    return page(1).then(function () { all.cut = cut; return all; });
  }
  function use(code, name) {      // 01 단독주택, 02 공동주택(공동주택의 부대·복리시설 02004~02006은 집이 아니다)
    code = String(code || ""); name = String(name || "");
    if (/^0200[456]$/.test(code) || /부대시설|복리시설|생활편익/.test(name)) return "other";
    if (/^02/.test(code) || /공동주택|아파트|연립주택|다세대|기숙사/.test(name)) return "multi";
    if (/^01/.test(code) || /단독주택|다가구|다중주택|농가\s*주택|농어가|공관/.test(name)) return "single";
    return code || name ? "other" : "";
  }
  var PURP = { "03": "제1종근린생활시설", "04": "제2종근린생활시설", "05": "문화 및 집회시설", "06": "종교시설", "07": "판매시설", "08": "운수시설", "09": "의료시설", "10": "교육연구시설", "11": "노유자시설", "12": "수련시설", "13": "운동시설", "14": "업무시설", "15": "숙박시설", "16": "위락시설", "17": "공장", "18": "창고시설", "19": "위험물 저장 및 처리시설", "20": "자동차 관련 시설", "21": "동물 및 식물 관련 시설", "22": "자원순환 관련 시설", "23": "교정시설", "24": "국방·군사시설", "25": "방송통신시설", "26": "발전시설", "27": "묘지 관련 시설", "28": "관광 휴게시설", "29": "장례시설" };
  function purpose(b, reg) {      // 주택이 아닌 건물의 용도: 대장에 적힌 용도를 먼저, 없으면 건물 지도의 용도코드로
    var ls = []; (reg || []).forEach(function (x) { if (x.use === "other" && x.label && ls.indexOf(x.label) < 0) ls.push(x.label); });
    var c = PURP[String(b.code || "").slice(0, 2)] || "";
    if (c) { var hit = ls.filter(function (l) { return l.replace(/\s/g, "").indexOf(c.replace(/\s/g, "")) === 0; })[0]; return hit || c; }
    return ls.length ? ls.slice(0, 3).join(", ") : "";
  }
  function rowsOf(o, out) {      // 용도별건물정보 응답에서 건물 줄만 찾는다
    if (Array.isArray(o)) o.forEach(function (x) { rowsOf(x, out); });
    else if (o && typeof o === "object") { var ks = Object.keys(o); if (ks.some(function (k) { return /PrposCode/i.test(k); })) out.push(o); else ks.forEach(function (k) { rowsOf(o[k], out); }); }
    return out;
  }
  /* 건축물대장 표제부(공공데이터포털 · 국토교통부 건축HUB). 필지마다 묻지 않고 리(동) 전체를 100건씩 받아 지번별로 나눈다.
     한꺼번에 많이 물으면 응답하지 않으므로 두 건씩 차례로 묻고, 안 되면 쉬었다 다시 묻는다. 끝내 안 되면 브이월드 용도별건물정보로 대신한다 */
  var line = [], busy = 0, dongs = {};
  function pump() { while (busy < 2 && line.length) { busy++; var j = line.shift(); j().then(function () { setTimeout(function () { busy--; pump(); }, 80); }); } }
  function queued(fn) { return new Promise(function (ok, no) { line.push(function () { return fn().then(ok, no); }); pump(); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function hub(q, page, left) {
    var k = api.ekey; if (/%[0-9A-Fa-f]{2}/.test(k)) { try { k = decodeURIComponent(k); } catch (e) {} }
    var u = "https://apis.data.go.kr/1613000/BldRgstHubService/getBrTitleInfo?serviceKey=" + encodeURIComponent(k) + q + "&numOfRows=100&pageNo=" + page + "&_type=json";
    return queued(function () {
      return fetch(u).then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error("응답 " + r.status); return t; }); }).then(function (t) {
        var d; try { d = JSON.parse(t); } catch (e) { throw new Error((/<(?:returnAuthMsg|errMsg|returnReasonCode)>([^<]+)/.exec(t) || [])[1] || "응답 형식 오류"); }
        var rs = d && d.response, h = (rs && rs.header) || {}; if (!rs || !rs.body || (h.resultCode && !/^0+$/.test(String(h.resultCode)))) throw new Error(h.resultMsg || "응답 형식 오류");
        var it = rs.body.items && rs.body.items.item; return { total: +rs.body.totalCount || 0, items: !it ? [] : Array.isArray(it) ? it : [it] };
      });
    }).catch(function (e) { if (left > 0) return wait(900 * (5 - left)).then(function () { return hub(q, page, left - 1); }); throw e; });
  }
  function pad4(v) { return ("0000" + String(v == null ? "" : v).trim()).slice(-4); }
  function rec(o) {
    var etc = String(o.etcPurps || "").trim(), main = String(o.mainPurpsCdNm || "").trim(), x = use(o.mainPurpsCd, main); if (!x) x = use("", etc);
    return { use: x, label: (main || etc) + (main && etc && etc !== main ? "(" + etc.slice(0, 24) + ")" : ""), sub: /부속/.test(String(o.mainAtchGbCdNm || "")), farm: /농가|농어가/.test(etc + main), name: String(o.bldNm || "").trim(), main: main, etc: etc, strct: String(o.strctCdNm || o.etcStrct || "").trim(), fl: +o.grndFlrCnt || 0, ufl: +o.ugrndFlrCnt || 0, ar: +o.totArea || +o.archArea || 0, hh: +o.hhldCnt || 0, year: (/^(\d{4})/.exec(String(o.useAprDay || "")) || [])[1] || "" };
  }
  function put(map, items, seen) {
    items.forEach(function (o) {
      var g = String(o.platGbCd == null ? "0" : o.platGbCd).trim(); if (g === "2") return;      // 블록 단위 주소는 지번이 없다
      var id = String(o.mgmBldrgstPk || ""); if (id) { if (seen[id]) return; seen[id] = 1; }
      var pnu = String(o.sigunguCd) + String(o.bjdongCd) + (g === "1" ? "2" : "1") + pad4(o.bun) + pad4(o.ji); (map[pnu] = map[pnu] || []).push(rec(o));
    });
  }
  function dongLedger(dong, need, say) {      // 그 리(동)의 대장 전체. 도시처럼 너무 많으면(필지 수보다 쪽수가 많으면) null
    if (dongs[dong]) return dongs[dong];
    var q = "&sigunguCd=" + dong.slice(0, 5) + "&bjdongCd=" + dong.slice(5), map = {}, seen = {};
    var pr = hub(q, 1, 3).then(function (f) {
      var pages = Math.ceil(f.total / 100), done = 1, jobs = []; if (pages > Math.max(10, need)) return null;
      put(map, f.items, seen); say("건축물대장 불러오는 중 1 / " + Math.max(1, pages));
      for (var n = 2; n <= pages; n++) jobs.push(hub(q, n, 4).then(function (x) { put(map, x.items, seen); say("건축물대장 불러오는 중 " + (++done) + " / " + pages); }));
      return Promise.all(jobs).then(function () { return map; });
    });
    dongs[dong] = pr; pr.then(function (m) { if (!m) delete dongs[dong]; }, function () { delete dongs[dong]; });
    return pr;
  }
  function mark(x, from) { x.from = from; return x; }
  function registers(ask, D, say) {
    var by = {}, st = { ok: false, why: "" }; ask.forEach(function (q) { var k = q.pnu.slice(0, 10); (by[k] = by[k] || []).push(q); });
    function sub(q, why) { st.why = why; return usage(q.pnu).then(function (x) { q.reg = mark(x, "브이월드"); }, function (e) { if (e && e.code === "OVER_REQUEST_LIMIT") D.limit = true; q.fail = (e && e.message) || "오류"; D.miss++; }); }
    return Promise.all(Object.keys(by).map(function (k) {
      var qs = by[k], n = 0;
      if (!api.ekey) return api.pool(qs.map(function (q) { return function () { return sub(q, "인증키 없음"); }; }), 6);
      return dongLedger(k, qs.length, say).then(function (m) {
        st.ok = true; if (m) { qs.forEach(function (q) { q.reg = mark((m[q.pnu] || []).slice(), "대장"); }); return; }
        return Promise.all(qs.map(function (q) {
          return hub("&sigunguCd=" + k.slice(0, 5) + "&bjdongCd=" + k.slice(5) + "&platGbCd=" + (q.pnu.charAt(10) === "2" ? "1" : "0") + "&bun=" + q.pnu.slice(11, 15) + "&ji=" + q.pnu.slice(15, 19), 1, 3).then(function (f) { q.reg = mark(f.items.map(rec), "대장"); }, function (e) { return sub(q, e.message); }).then(function () { say("건축물대장 확인 중 " + (++n) + " / " + qs.length); });
        }));
      }).catch(function (e) { say("브이월드 건물정보로 확인 중…"); return api.pool(qs.map(function (q) { return function () { return sub(q, e.message); }; }), 6); });
    })).then(function () { return st; });
  }
  function usage(pnu) {
    return api.call("ned/data/getBuildingUse", { pnu: pnu, numOfRows: 200, pageNo: 1 }).then(function (d) {
      var er = (d && d.response && d.response.status === "ERROR" && d.response.error) || (d && d.error); if (er) { var e = new Error(er.text || er.code || "오류"); e.code = er.code; throw e; }
      var seen = {}, out = [];
      rowsOf(d, []).forEach(function (o) {
        var g = function (re) { var k = Object.keys(o).filter(function (x) { return re.test(x); })[0]; return k ? String(o[k] == null ? "" : o[k]).trim() : ""; };
        var key = JSON.stringify(o); if (seen[key]) return; seen[key] = 1;
        if (o.pnu && String(o.pnu) !== pnu) return;
        var nm = g(/^detailPrposCodeNm$/i) + " " + g(/^mainPrposCodeNm$/i);
        out.push({ use: use(g(/^detailPrposCode$/i) || g(/^mainPrposCode$/i), nm.trim()), sub: /부속/.test(g(/MainAt+achSeCodeNm$/i)), farm: /농가|농어가/.test(JSON.stringify(o)), name: g(/^buldNm$/i), label: nm.trim().split(" ")[0] });
      });
      return out;
    });
  }
  function load(s, say) {
    if (s.data) return Promise.resolve(s.data);
    return Promise.all([layer("LP_PA_CBND_BUBUN", s), layer("LT_C_BLDGINFO", s)]).then(function (r) {
      var sb = box(s.m), D = { houses: [], paper: [], unknown: [], other: [], parcels: [], miss: 0, cut: r[0].cut || r[1].cut }, own = {};
      s.parcels.forEach(function (p) { own[p.pnu] = 1; });
      r[0].forEach(function (f) {
        var ll = api.rings(f.geometry), p = f.properties || {}; if (!ll.length) return;
        var m = toM(ll, s.f), b = box(m); D.parcels.push({ pnu: String(p.pnu || ""), jibun: String(p.jibun || ""), addr: String(p.addr || ""), jiga: +p.jiga || 0, jy: String(p.gosi_year || ""), ll: ll, m: m, b: b, bl: [], own: !!own[p.pnu], near: boxGap(b, sb) <= MAXR });
      });
      var loose = [];
      r[1].forEach(function (f) {
        var ll = api.rings(f.geometry), p = f.properties || {}; if (!ll.length) return;
        var m = toM(ll, s.f); if (boxGap(box(m), sb) > MAXR) return;
        var d = dist(m, s.m); if (d > MAXR) return;
        var c = center(m), b = { ll: ll, m: m, d: d, a: areaM(m), use: use(p.usability, ""), code: String(p.usability || ""), name: String(p.bld_nm || "").trim() };
        var pc = D.parcels.filter(function (q) { return c[0] >= q.b[0] && c[0] <= q.b[2] && c[1] >= q.b[1] && c[1] <= q.b[3] && inside(c, q.m); })[0];
        if (pc) pc.bl.push(b); else loose.push(b);
      });
      loose.forEach(function (b) { if (b.use === "single" || b.use === "multi") D.houses.push(item(b, null, b.use)); else if (!b.use) D.unknown.push(item(b, null, "")); else D.other.push(item(b, null, "other", { what: purpose(b) || "주택 아님" })); });
      var likely = function (q) { return /대$/.test(q.jibun) || q.bl.some(function (b) { return b.use !== "other"; }) ? 1 : 0; };
      var cand = D.parcels.filter(function (q) {      // 범위 안 모든 필지의 대장을 확인한다(집이 안 보여도 대장이 남아 있을 수 있다: 예산군 호음리 275). 집이 있을 만한 필지부터
        if (q.near) q.d = dist(q.m, s.m);
        return q.pnu && q.d <= MAXR;
      }).sort(function (a, b) { return likely(b) - likely(a) || a.d - b.d; });
      var ask = cand.slice(0, 500); D.checked = ask.length; if (cand.length > ask.length) D.cut = true;
      return registers(ask, D, say).then(function (st) {
        D.src = st.ok ? "건축물대장" : "브이월드 건물정보"; D.why = st.ok ? "" : st.why; D.ask = ask; D.weak = st.ok ? ask.filter(function (q) { return q.fail || (q.reg && q.reg.from !== "대장"); }).length : 0;
        D.parcels.forEach(function (q) { q.home = (q.reg || []).some(function (x) { return !x.sub && (x.use === "single" || x.use === "multi"); }); });
        function borrow(q) {      // 집이 두 필지에 걸쳐 있어 건물 모양이 옆 필지에 붙은 경우: 두 번 세지 않도록 맞닿은 건물을 가져온다
          var hit = null; D.parcels.forEach(function (o) { if (o === q || o.home || boxGap(o.b, q.b) > 1) return; o.bl.forEach(function (b) { if (b.used || b.use === "other") return; if (boxGap(box(b.m), q.b) <= 1 && dist(b.m, q.m) <= 1 && (!hit || b.a > hit.a)) hit = b; }); });
          if (hit) hit.used = true; return hit;
        }
        D.parcels.sort(function (a, b) { return (b.home ? 1 : 0) - (a.home ? 1 : 0); }).forEach(function (q) {
          var res = (q.reg || []).filter(function (x) { return !x.sub && (x.use === "single" || x.use === "multi"); });
          var coded = q.bl.filter(function (b) { return !b.used && (b.use === "single" || b.use === "multi"); }), blank = q.bl.filter(function (b) { return !b.used && !b.use; });
          var big = function (a, b) { return b.a - a.a; };
          if (res.length) {      // 대장에 주택이 있으면 그 동수만큼만 센다(창고 등 부속건물이 섞이지 않게 큰 건물부터 짝짓는다)
            var pool = coded.sort(big).concat(blank.sort(big));
            res.forEach(function (x, i) { var b = pool[i] || borrow(q); if (b) b.done = true; if (b) D.houses.push(item(b, q, b.use || x.use, x)); else if (q.d <= MAXR) D.paper.push(item({ ll: q.ll, m: q.m, d: q.d, name: x.name, lot: true }, q, x.use, x)); });
          } else {
            coded.forEach(function (b) { b.done = true; D.houses.push(item(b, q, b.use)); });
            if (!(q.reg && q.reg.length)) blank.forEach(function (b) { b.done = true; D.unknown.push(item(b, q, "")); });
          }
        });
        D.parcels.forEach(function (q) { q.bl.forEach(function (b) {      // 남은 건물 = 주택이 아닌 건물이거나 주택에 딸린 건물
          if (b.done || b.used) return; var w = purpose(b, q.reg);
          D.other.push(item(b, q, "other", { what: w || (q.home ? "주택에 딸린 건물로 보임" : "주택 아님") }));
        }); });
        var by = function (a, b) { return a.d - b.d; }; D.houses.sort(by); D.paper.sort(by); D.unknown.sort(by); D.other.sort(by);
        D.paper.forEach(function (h) { h.paper = true; });
        if (!D.cut && !D.limit && !D.miss && !D.weak && !D.why) s.data = D;      // 빠진 곳이 있으면 다음에 누를 때 다시 조회한다
        return D;
      });
    });
  }
  function item(b, q, kind, reg) { return { ll: b.ll, c: center(b.m), d: b.d, a: b.a, lot: !!b.lot, name: b.name, kind: kind, farm: !!(reg && reg.farm), what: (reg && reg.what) || "", own: !!(q && q.own), addr: q ? (q.addr || q.jibun) : "지번 확인 안 됨" }; }

  /* ---- 진입로: 부지에 접한 도로 필지(지목 도로)·현황도로(지도에 길이 있는 필지)·구거와 그 소유구분 ---- */
  function lines(g) { return !g ? [] : g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : []; }
  function walk(r, step, fn) { for (var i = 0; i + 1 < r.length; i++) { var dx = r[i + 1][0] - r[i][0], dy = r[i + 1][1] - r[i][1], L = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.ceil(L / step)); for (var k = 0; k < n; k++) fn([r[i][0] + dx * (k + .5) / n, r[i][1] + dy * (k + .5) / n], L / n); } }
  function pDist(p, ms) { if (inside(p, ms)) return 0; var m = Infinity; ms.forEach(function (pg) { pg.forEach(function (r) { for (var i = 0; i + 1 < r.length; i++) m = Math.min(m, pSeg(p, r[i], r[i + 1])); }); }); return Math.sqrt(m); }
  function inBox(p, b, g) { return p[0] >= b[0] - g && p[0] <= b[2] + g && p[1] >= b[1] - g && p[1] <= b[3] + g; }
  function perim(ms) { var t = 0; ms.forEach(function (pg) { pg.forEach(function (r) { walk(r, 1e9, function (_, l) { t += l; }); }); }); return t; }
  function owner(q) {      // pub 국·공유지 / prv 개인·법인 등 / unk 확인 못함
    var n = q.info && q.info.reg ? String(q.info.reg.posesnSeCodeNm || "").trim() : "";
    return { name: n || "소유구분 확인 못함", k: !n ? "unk" : /국유|도유|시유|군유|구유/.test(n) ? "pub" : "prv", co: q.info && q.info.reg ? +q.info.reg.cnrsPsnCo || 0 : 0 };
  }
  function loadRoads(s, say) {
    if (s.roads) return Promise.resolve(s.roads);
    var noLine = false;
    return Promise.all([layer("LP_PA_CBND_BUBUN", s), layer("LT_L_N3A0020000", s).catch(function () { noLine = true; return []; })]).then(function (r) {
      var own = {}, sb = box(s.m), Q = []; s.parcels.forEach(function (p) { own[p.pnu] = 1; });
      r[0].forEach(function (f) { var ll = api.rings(f.geometry), p = f.properties || {}; if (!ll.length) return; var m = toM(ll, s.f), b = box(m), jb = String(p.jibun || ""); Q.push({ pnu: String(p.pnu || ""), jibun: jb, addr: String(p.addr || ""), jiga: +p.jiga || 0, jy: String(p.gosi_year || ""), ll: ll, m: m, b: b, near: boxGap(b, sb) <= MAXR, own: !!own[p.pnu], t: /도$/.test(jb) ? "road" : /[구제천]$/.test(jb) ? "water" : "", len: 0, pts: [], w: 0 }); });
      var cand = Q.filter(function (q) { return !q.own && boxGap(q.b, sb) <= 1; });
      s.m.forEach(function (pg) { pg.forEach(function (rg) { walk(rg, 1, function (p, l) { cand.forEach(function (q) { if (inBox(p, q.b, 1) && pDist(p, q.m) <= .7) { q.len += l; q.pts.push(p); } }); }); }); });
      cand.forEach(function (q) { q.touch = q.len > 0 || dist(q.m, s.m) <= .5; });
      /* 도로 중심선: 부지 바로 옆(도로폭의 절반 + 3m)을 지나거나 부지를 지나는 길 */
      r[1].forEach(function (f) {
        var p = f.properties || {}, w = parseFloat(p.rvwd) || 0, reach = w / 2 + 3, hits = [], near = false;
        lines(f.geometry).forEach(function (ln) { walk(ln.map(s.f), 3, function (c, l) {
          if (!inBox(c, sb, MAXR)) return; if (inBox(c, sb, reach) && pDist(c, s.m) <= reach) near = true;
          var q = Q.filter(function (x) { return inBox(c, x.b, 0) && inside(c, x.m); })[0]; if (q) hits.push([q, c, l]);
        }); });
        hits.forEach(function (h) { if (w > h[0].w) h[0].w = w; });
        if (!near) return;
        hits.forEach(function (h) { var q = h[0]; if (q.own || q.t) return; q.run = (q.run || 0) + h[2]; q.runPts = (q.runPts || []).concat([h[1]]); if (pDist(h[1], s.m) <= reach) q.by = true; });
      });
      var adj = Q.filter(function (q) { return q.touch && q.t === "road"; }), wat = Q.filter(function (q) { return q.touch && q.t === "water"; });
      var act = Q.filter(function (q) { return q.run >= 6; });      // 지목은 도로가 아니지만 지도에 길이 지나는 필지
      /* 접한 도로에서 이어지는 도로 필지를 200m 안에서 따라간다 */
      var seen = {}, line2 = adj.concat(act), rest = Q.filter(function (q) { return q.t === "road" && !q.own && q.near && !q.touch; }), next = [];
      while (line2.length && next.length < 60) { var a = line2.shift(); rest = rest.filter(function (q) { if (boxGap(a.b, q.b) > .7 || dist(a.m, q.m) > .7) return true; if (dist(q.m, s.m) > MAXR) return false; next.push(q); line2.push(q); return false; }); }
      var by = function (x, y) { return y.len - x.len; }; adj.sort(by); wat.sort(by);
      var ask = adj.concat(act, wat, next), done = 0;
      return api.pool(ask.map(function (q) { return function () { return api.reg(q.pnu).then(function (o) { q.info = o; }, function () {}).then(function () { say("소유구분 확인 중 " + (++done) + " / " + ask.length); }); }; }), 6).then(function () {
        ask.forEach(function (q, i) { q.no = i + 1; q.o = owner(q); var ps = q.pts.length ? q.pts : q.by && q.runPts ? q.runPts.filter(function (c) { return pDist(c, s.m) <= 12; }) : []; q.c = ps.length ? ps[Math.floor(ps.length / 2)] : center(q.m); if (!q.w && q.t === "road") q.est = 2 * areaM(q.m) / perim(q.m); });
        var D = { road: true, parcels: Q, houses: [], paper: [], unknown: [], other: [], adj: adj, act: act, wat: wat, next: next, all: ask, noLine: noLine, cut: r[0].cut };
        if (!noLine && !ask.some(function (q) { return q.o.k === "unk"; })) s.roads = D;
        return D;
      });
    });
  }

  /* 지도에서 누른 지번 하나의 요약: 토지대장 + 건축물대장 */
  function oneLedger(q) {
    if (q.reg && q.reg.from === "대장") return Promise.resolve(q.reg);
    if (!api.ekey) return usage(q.pnu).then(function (x) { return mark(x, "브이월드"); });
    var dg = q.pnu.slice(0, 10), one = function () { return hub("&sigunguCd=" + dg.slice(0, 5) + "&bjdongCd=" + dg.slice(5) + "&platGbCd=" + (q.pnu.charAt(10) === "2" ? "1" : "0") + "&bun=" + q.pnu.slice(11, 15) + "&ji=" + q.pnu.slice(15, 19), 1, 1).then(function (f) { return mark(f.items.map(rec), "대장"); }); };
    return (dongs[dg] ? dongs[dg].then(function (m) { return m ? mark((m[q.pnu] || []).slice(), "대장") : one(); }) : one()).catch(function () { return usage(q.pnu).then(function (x) { return mark(x, "브이월드"); }); });
  }
  function num(n) { return n.toLocaleString("ko-KR", { maximumFractionDigits: 1 }); }
  function popup(wrap, s, q, close, at) {
    var old = wrap.querySelector(".hs-pop"); if (old) old.parentNode.removeChild(old); if (!q) return;
    var b = E("div", "hs-pop" + (at && at[0] ? " r" : "") + (at && at[1] ? " t" : "")), h = E("div", "hs-ph"), x = E("button", "", "✕"), bd = E("div", "hs-pb", "불러오는 중…"); b.setAttribute("role", "dialog"); b.setAttribute("aria-label", (q.addr || q.jibun) + " 정보");
    h.appendChild(E("b", "", q.addr || q.jibun)); x.type = "button"; x.setAttribute("aria-label", "닫기"); x.addEventListener("click", close); h.appendChild(x); b.appendChild(h); b.appendChild(bd); wrap.appendChild(b);
    b.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    if (!q.pnu) { bd.textContent = "지번 정보를 확인할 수 없습니다."; return; }
    var L = null, G = null, bad = false;
    Promise.all([api.reg(q.pnu).then(function (o) { L = o.reg || null; }, function () {}), oneLedger(q).then(function (r) { G = r; }, function () { bad = true; })]).then(function () {
      if (!b.isConnected) return; bd.textContent = "";
      function line(k, v) { if (!v) return; var r = E("div", "hs-pr"); r.appendChild(E("span", "", k)); r.appendChild(E("span", "", v)); bd.appendChild(r); }
      var ar = L && +L.lndpclAr ? +L.lndpclAr : 0, co = L ? +L.cnrsPsnCo || 0 : 0, d = q.own ? 0 : dist(q.m, s.m);
      line("지목", (L && L.lndcgrCodeNm) || q.jibun.slice(-1)); line("면적", ar ? num(ar) + "㎡ (" + num(ar * .3025) + "평)" : "약 " + num(Math.round(areaM(q.m))) + "㎡ (도형 계산)");
      line("소유구분", L && L.posesnSeCodeNm ? L.posesnSeCodeNm + (co > 1 ? " · 공유 " + co + "명" : "") : "확인 못함"); if (q.jiga) line("공시지가", num(q.jiga) + "원/㎡" + (q.jy ? " (" + q.jy + "년)" : ""));
      line("부지와 거리", q.own ? "부지에 포함된 필지" : d < 1 ? "부지와 맞닿음" : "필지 경계까지 약 " + Math.floor(d) + "m");
      bd.appendChild(E("div", "hs-pt", "건축물대장" + (G && G.from === "브이월드" ? " (브이월드 자료로 대신함)" : "")));
      if (bad || !G) bd.appendChild(E("div", "hs-pn", "불러오지 못했습니다. 지번을 다시 눌러 주세요."));
      else if (!G.length) bd.appendChild(E("div", "hs-pn", "등록된 건축물대장이 없습니다." + (q.bl && q.bl.length ? " 지도에는 건물이 " + q.bl.length + "동 있습니다." : "")));
      else {
        G.slice(0, 10).forEach(function (r) {
          var c = E("div", "hs-pc"); c.appendChild(E("b", "", (r.main || r.label || (r.use === "multi" ? "공동주택" : r.use === "single" ? "단독주택" : "용도 미상")) + (r.sub ? " (부속건축물)" : "")));
          var t = [r.name, r.strct, r.fl ? r.fl + "층" + (r.ufl ? "(지하 " + r.ufl + "층)" : "") : "", r.ar ? num(r.ar) + "㎡" : "", r.hh ? r.hh + "세대" : "", r.year ? r.year + "년 사용승인" : ""].filter(Boolean).join(" · ");
          if (t) c.appendChild(E("div", "", t)); if (r.etc && r.etc !== r.main) c.appendChild(E("div", "", "기타용도: " + r.etc.slice(0, 60))); bd.appendChild(c);
        });
        if (G.length > 10) bd.appendChild(E("div", "hs-pn", "외 " + (G.length - 10) + "동"));
      }
    });
  }

  /* ---- 지도: 브이월드 배경 위에 지적선·부지·범위·주택을 그린다 ---- */
  function drawMap(s, D, R) {
    var sat = satOn && !s.nosat, pend = 0, good = 0, bad = 0;
    var wrap = E("div", "hs-map"), sb = box(s.m), wM = Math.max(sb[2] - sb[0], sb[3] - sb[1]) + 2 * R + 40;
    var lat = s.ll[0][0][0][1], z = 19, mpp; do { z--; mpp = 156543.034 * Math.cos(lat * Math.PI / 180) / Math.pow(2, z); } while (z > 13 && wM / mpp > 1400);
    var N = 256 * Math.pow(2, z);
    function w(c) { var q = c[1] * Math.PI / 180; return [(c[0] + 180) / 360 * N, (1 - Math.log(Math.tan(q) + 1 / Math.cos(q)) / Math.PI) / 2 * N]; }
    var W = [1e12, 1e12, -1e12, -1e12]; s.ll.forEach(function (pg) { pg[0].forEach(function (c) { var p = w(c); W = [Math.min(W[0], p[0]), Math.min(W[1], p[1]), Math.max(W[2], p[0]), Math.max(W[3], p[1])]; }); });
    var rp = R / mpp, cx = (W[0] + W[2]) / 2, cy = (W[1] + W[3]) / 2, O = [Math.floor(cx), Math.floor(cy)];
    var half = [(W[2] - W[0]) / 2 + rp + 14, (W[3] - W[1]) / 2 + rp + 14], v = { x: cx - O[0], y: cy - O[1], w: half[0] * 2, h: half[1] * 2 }, home = JSON.stringify(v);
    function path(ll) { return ll.map(function (pg) { return pg.map(function (r) { return "M" + r.map(function (c) { var p = w(c); return (p[0] - O[0]).toFixed(1) + " " + (p[1] - O[1]).toFixed(1); }).join("L") + "Z"; }).join(""); }).join(""); }
    var svg = S("svg", { role: "img", "aria-label": s.name + " 주변 " + R + "m 지도", preserveAspectRatio: "xMidYMid meet" });
    var tiles = S("g", {}), key = encodeURIComponent(api.key), loaded = {};
    function settle() {      // 위성 이미지를 절반 넘게 못 받으면(보안 등으로 제공되지 않는 지역) 일반지도로 바꾸고 알린다
      if (--pend > 0 || !bad || !wrap.isConnected) return;
      if (sat && bad > good) { s.nosat = true; render(); return; }
      if (!sat && bad > good) note.textContent = s.nosat ? "이 지역은 지도 이미지가 제공되지 않습니다." : "지도 이미지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
      else if (sat) note.textContent = "일부 구역은 위성지도 이미지가 제공되지 않습니다.";
      note.hidden = !note.textContent;
    }
    function putTiles() {      // 보이는 범위의 배경 조각만 받는다
      if (api.demo) return;
      var ar = (wrap.clientWidth || 600) / (wrap.clientHeight || 400), vw = Math.max(v.w, v.h * ar), vh = Math.max(v.h, v.w / ar), n = 0;
      for (var tx = Math.floor((O[0] + v.x - vw / 2) / 256); tx <= (O[0] + v.x + vw / 2) / 256; tx++) for (var ty = Math.floor((O[1] + v.y - vh / 2) / 256); ty <= (O[1] + v.y + vh / 2) / 256; ty++) {
        var id = (sat ? "s" : "b") + tx + "_" + ty; if (loaded[id] || n++ > 80) continue; loaded[id] = 1;
        var im = S("image", { href: "https://api.vworld.kr/req/wmts/1.0.0/" + key + "/" + (sat ? "Satellite" : "Base") + "/" + z + "/" + ty + "/" + tx + (sat ? ".jpeg" : ".png"), x: tx * 256 - O[0], y: ty * 256 - O[1], width: 256.3, height: 256.3 });
        pend++; im.addEventListener("load", function () { good++; settle(); }); im.addEventListener("error", function () { if (this.parentNode) this.parentNode.removeChild(this); bad++; settle(); });      // 못 받은 조각은 깨진 그림으로 남기지 않는다
        tiles.appendChild(im);
      }
    }
    svg.appendChild(tiles);
    var sp = path(s.ll), mid = "hsm" + (++token), big = { x: -1e4, y: -1e4, width: 2e4, height: 2e4 };
    function rm(id2, inner) { var m = S("mask", { id: id2, maskUnits: "userSpaceOnUse", x: -1e4, y: -1e4, width: 2e4, height: 2e4 }); m.appendChild(S("path", { d: sp, fill: "#fff", stroke: "#fff", "stroke-width": 2 * rp, "stroke-linejoin": "round" })); if (inner) m.appendChild(S("path", { d: sp, fill: "#000", stroke: "#000", "stroke-width": 2 * rp - 2 * inner, "stroke-linejoin": "round" })); return m; }
    var defs = S("defs", {}); defs.appendChild(rm(mid + "a", 0)); defs.appendChild(rm(mid + "b", 3)); svg.appendChild(defs);
    function full(a) { var o = {}; for (var k in big) o[k] = big[k]; for (k in a) o[k] = a[k]; return S("rect", o); }
    if (!D.road) svg.appendChild(full({ fill: "#0e9f7a", "fill-opacity": .16, mask: "url(#" + mid + "a)" }));
    var pg = S("path", { d: D.parcels.map(function (q) { return path(q.ll); }).join(""), fill: "none", stroke: sat ? "#fff8c4" : "#7a8783", "stroke-width": .8, "stroke-opacity": .8 }); svg.appendChild(pg);
    (D.all || []).forEach(function (q) { var o = S("path", { "data-c": q.o.k, d: path(q.ll), fill: OWN[q.o.k], "fill-opacity": q.t === "water" ? .4 : .7, stroke: "#fff", "stroke-width": 1.4 }); if (q.t !== "road") o.setAttribute("stroke-dasharray", "5 3"); o.appendChild(S("title", {}, q.jibun + " · " + q.o.name)); svg.appendChild(o); });
    if (!D.road) svg.appendChild(full({ fill: "#00c896", mask: "url(#" + mid + "b)" }));
    svg.appendChild(S("path", { d: sp, fill: "#19b38a", "fill-opacity": .45, stroke: "#fff", "stroke-width": 2.4 }));
    var far = {}, marks = S("g", {});
    D.other.filter(function (h) { return h.d <= R; }).forEach(function (h) { var o = S("path", { d: path(h.ll), fill: "#ffd400", "fill-opacity": .85, stroke: "#4a3b00", "stroke-width": 1.2 }); o.appendChild(S("title", {}, h.what)); o.setAttribute("data-c", "other"); svg.appendChild(o); });
    D.unknown.filter(function (h) { return h.d <= R; }).forEach(function (h) { svg.appendChild(S("path", { "data-c": "unknown", d: path(h.ll), fill: "#aab4b1", "fill-opacity": .6, stroke: "#fff", "stroke-width": 1 })); });
    D.paper.filter(function (h) { return h.d <= R; }).forEach(function (h) { svg.appendChild(S("path", { "data-c": "paper", d: path(h.ll), fill: "#7048e8", "fill-opacity": .35, stroke: "#fff", "stroke-width": 1.2, "stroke-dasharray": "5 3" })); });
    D.houses.filter(function (h) { return h.d <= R; }).forEach(function (h) { svg.appendChild(S("path", { "data-c": "house", d: path(h.ll), fill: "#f76707", "fill-opacity": .7, stroke: "#fff", "stroke-width": 1.2 })); });
    var selP = S("path", { fill: "none", stroke: "#fff200", "stroke-width": 3.5, "stroke-linejoin": "round", "pointer-events": "none" }); svg.appendChild(selP);
    svg.appendChild(marks);
    var inv = s.f([1, 1]), zero = s.f([0, 0]), kx = inv[0] - zero[0], ky = inv[1] - zero[1], ll0 = [-zero[0] / kx, -zero[1] / ky];
    function un(c) { return [ll0[0] + c[0] / kx, ll0[1] + c[1] / ky]; }
    function show() {
      svg.setAttribute("viewBox", [v.x - v.w / 2, v.y - v.h / 2, v.w, v.h].join(" "));
      var k = Math.max(v.w / (wrap.clientWidth || 600), v.h / (wrap.clientHeight || 400));      // 화면 1픽셀이 지도에서 몇 칸인지(글자 크기를 일정하게)
      marks.textContent = "";
      Array.prototype.forEach.call(svg.querySelectorAll("[data-c]"), function (e) { e.style.display = hid[e.getAttribute("data-c")] ? "none" : ""; });
      if (k * mpp < 1.6) D.parcels.forEach(function (q) { if (!q.near || areaM(q.m) / (mpp * k * mpp * k) < 1000) return; var p = w(un(center(q.m))); marks.appendChild(S("text", { x: p[0] - O[0], y: p[1] - O[1] + 4 * k, "text-anchor": "middle", "font-size": 11 * k, "font-weight": 600, fill: sat ? "#fff" : "#33403c", stroke: sat ? "#000" : "#fff", "stroke-width": 2.4 * k, "stroke-opacity": .7, "paint-order": "stroke" }, q.jibun)); });
      D.paper.concat(D.houses).forEach(function (h) { if (h.d > R || hid[h.paper ? "paper" : "house"]) return; var p = w(un(h.c)), x = p[0] - O[0], y = p[1] - O[1]; marks.appendChild(S("circle", { cx: x, cy: y, r: 10 * k, fill: h.paper ? "#7048e8" : "#d9480f", stroke: "#fff", "stroke-width": 1.6 * k })); marks.appendChild(S("text", { x: x, y: y + 4 * k, "text-anchor": "middle", "font-size": 11 * k, "font-weight": 700, fill: "#fff" }, h.no)); });
      (D.all || []).forEach(function (q) { if (hid[q.o.k]) return; var p = w(un(q.c)), x = p[0] - O[0], y = p[1] - O[1]; marks.appendChild(S("circle", { cx: x, cy: y, r: 10 * k, fill: OWN2[q.o.k], stroke: "#fff", "stroke-width": 1.6 * k })); marks.appendChild(S("text", { x: x, y: y + 4 * k, "text-anchor": "middle", "font-size": 11 * k, "font-weight": 700, fill: "#fff" }, q.no)); });
      putTiles();
    }
    function zoom(f) { v.w *= f; v.h *= f; if (v.w < 60) { v.h *= 60 / v.w; v.w = 60; } if (v.w > half[0] * 6) { var g = half[0] * 6 / v.w; v.w *= g; v.h *= g; } show(); }
    var drag = null, from = null;
    function pick(q, at) { selP.setAttribute("d", q ? path(q.ll) : ""); popup(wrap, s, q, function () { pick(null); }, at); }
    function clickAt(e) {
      var k = Math.max(v.w / wrap.clientWidth, v.h / wrap.clientHeight), r = svg.getBoundingClientRect(), X = O[0] + v.x + (e.clientX - r.left - r.width / 2) * k, Y = O[1] + v.y + (e.clientY - r.top - r.height / 2) * k;
      var c = s.f([X / N * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * Y / N))) * 180 / Math.PI]);
      pick(D.parcels.filter(function (q) { return inBox(c, q.b, 0) && inside(c, q.m); })[0] || null, [e.clientX < r.left + r.width / 2, e.clientY > r.top + r.height / 2]);
    }
    svg.addEventListener("pointerdown", function (e) { drag = [e.clientX, e.clientY]; from = [e.clientX, e.clientY]; try { svg.setPointerCapture(e.pointerId); } catch (x) {} });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; var k = Math.max(v.w / wrap.clientWidth, v.h / wrap.clientHeight); v.x -= (e.clientX - drag[0]) * k; v.y -= (e.clientY - drag[1]) * k; drag = [e.clientX, e.clientY]; svg.setAttribute("viewBox", [v.x - v.w / 2, v.y - v.h / 2, v.w, v.h].join(" ")); });
    ["pointerup", "pointercancel"].forEach(function (n) { svg.addEventListener(n, function (e) { if (!drag) return; drag = null; putTiles(); if (n === "pointerup" && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) < 7) clickAt(e); }); });
    wrap.appendChild(svg);
    var note = E("div", "hs-nt", s.nosat ? "이 지역은 위성지도 이미지가 제공되지 않아 일반지도로 표시합니다. (군사시설 등 보안 사유일 수 있습니다)" : ""); note.hidden = !s.nosat; note.setAttribute("role", "status"); wrap.note = note;
    var zb = E("div", "hs-z");
    [["+", "확대", function () { zoom(.7); }], ["−", "축소", function () { zoom(1.4); }], ["처음", "처음 위치로", function () { v = JSON.parse(home); show(); }], [sat ? "일반지도" : "위성", "배경 바꾸기", function () { satOn = !satOn; render(); }]].forEach(function (b, bi) { if (bi === 3 && s.nosat) return; var x = E("button", "", b[0]); x.type = "button"; x.title = b[1]; x.setAttribute("aria-label", b[1]); x.addEventListener("click", b[2]); zb.appendChild(x); });
    wrap.appendChild(zb); wrap.appendChild(E("div", "hs-cr", "지도·지적: 브이월드(국토교통부)"));
    wrap.start = show;
    return wrap;
  }

  var OWN = { pub: "#22b8ff", prv: "#ff4d4f", unk: "#aab4b1" }, OWN2 = { pub: "#0b6fc2", prv: "#c92a2a", unk: "#66716f" };

  /* ---- 화면 ---- */
  var $body, $msg, $rule;
  function ruleText(o) { var r = o.rule; return o.org + " " + (r.many ? "최대 " : "") + r.m.toLocaleString("ko-KR") + "m 시행중"; }
  function drawRule(s) {      // 시행중 조례 요약에 적힌 주택 이격거리
    $rule.textContent = ""; if (!s || !window.ordinHouseRule) return;
    if (!s.rq) s.rq = window.ordinHouseRule(s.parcels[0].addr).then(function (o) { s.rule = o; }, function () { s.rq = null; });
    s.rq.then(function () {
      if (sites[cur] !== s || !s.rule) return; var o = s.rule; $rule.textContent = "";
      if (!o.rule) { $rule.appendChild(E("b", "", o.org)); $rule.appendChild(document.createTextNode("시행중 조례 요약에 주택 이격거리가 없습니다.")); return; }
      var dt = /^(\d{4})-(\d{2})-(\d{2})/.exec(o.date || ""); $rule.appendChild(E("b", "", ruleText(o) + (dt ? " (" + dt[1] + "년 " + +dt[2] + "월 " + +dt[3] + "일 시행)" : ""))); if (o.rule.m > 200) $rule.appendChild(document.createTextNode("법에서 정한 상한은 200m입니다."));
      var d = E("details"); d.appendChild(E("summary", "", "조례 문장 보기")); o.rule.lines.forEach(function (t) { d.appendChild(E("p", "", t)); }); $rule.appendChild(d);
      if (radius) render();
    });
  }
  function verdict(s, R, n, extra) {
    var o = s.rule, r = o && o.rule, need = (r && r.n) || 5, t;
    if (r && !r.many && r.n && R !== r.m && RADII.indexOf(r.m) >= 0) return o.org + " 조례 기준은 " + r.m + "m입니다. " + r.m + "m를 눌러 확인해 주세요.";
    var own = r && !r.many && r.n && R === r.m;
    t = own ? o.org + " 조례 기준(" + r.m + "m 안 " + r.n + "호 이상)" : need + "호 이상";
    if (n >= need) return own ? t + "에 해당합니다. 현장과 전입 여부를 확인해 주세요." : t + "입니다. 해당 지자체 조례의 기준 호수와 거리를 확인해 주세요.";
    if (n + extra >= need) return "확인된 주택은 " + need + "호 미만이지만, 대장만 있거나 용도를 모르는 건물까지 더하면 " + t + (own ? "에 해당할 수 있습니다." : "일 수 있습니다.");
    return "확인된 주택은 " + need + "호 미만입니다. 현장과 건축물대장으로 한 번 더 확인해 주세요.";
  }
  function asked(D, R) {      // 필지마다 대장을 물어본 결과(왜 빠졌는지 직접 확인할 수 있게)
    var d = E("details", "hs-a"); d.appendChild(E("summary", "", "필지별 조회 결과 보기"));
    D.ask.filter(function (q) { return q.d <= R; }).sort(function (a, b) { return a.jibun.localeCompare(b.jibun, "ko", { numeric: true }); }).forEach(function (q) {
      var g = q.reg, t = q.fail ? "조회 실패: " + q.fail : !g.length ? (g.from === "브이월드" ? "브이월드에 자료 없음(건축물대장은 확인 못 함)" : "대장 없음") : g.map(function (x) { return (x.use === "multi" ? "공동주택" : x.use === "single" ? (x.farm ? "농가주택" : "단독주택") : (x.label || "주택 아님")) + (x.sub ? "(부속)" : "") + (x.year ? " " + x.year + "년 사용승인" : ""); }).join(", ");
      d.appendChild(E("div", "", q.jibun + " — " + t + (g && g.from === "브이월드" ? " [브이월드]" : "") + (q.bl.length ? " · 지도 건물 " + q.bl.length + "동" : "")));
    });
    return d;
  }
  function row(h, unk) {
    var li = E("li"), a = E("div", "ad", h.addr + (h.name ? " · " + h.name : ""));
    li.appendChild(h.kind === "other" ? E("span", "no o", "") : E("span", "no" + (unk ? " u" : h.paper ? " p" : ""), unk ? "?" : h.no));
    a.appendChild(E("small", "", (h.kind === "other" ? h.what + (h.a ? " · 약 " + Math.round(h.a) + "㎡" : "") : unk ? "용도 자료 없음" + (h.a ? " · 약 " + Math.round(h.a) + "㎡" : "") : h.kind === "multi" ? "공동주택" : h.farm ? "단독주택(농가주택)" : "단독주택") + (h.own ? " · 부지 안" : "") + (h.lot ? " · 대장만 있고 지도에 건물 없음 · 필지 경계까지 거리" : "")));
    li.appendChild(a); li.appendChild(E("span", "m", h.d < 1 ? (h.own ? "부지 안" : "맞닿음") : Math.floor(h.d) + "m"));
    return li;
  }
  function roadRow(q) {
    var li = E("li"), n = E("span", "no", q.no); n.style.background = OWN2[q.o.k]; li.appendChild(n);
    var a = E("div", "ad", (q.addr || q.jibun) + " "); a.appendChild(E("b", "", q.o.name + (q.o.co > 1 ? " · 공유 " + q.o.co + "명" : "")));
    var jm = (q.info && q.info.reg && q.info.reg.lndcgrCodeNm) || (q.t === "road" ? "도로" : q.jibun.slice(-1)), x = ["지목 " + jm];
    if (q.run >= 6 && !q.t) x.push("지도에 길이 지나감(현황도로로 보임)");
    if (q.w) x.push("도로폭 약 " + (+q.w.toFixed(1)) + "m(지도 자료)"); else if (q.est) x.push("필지 폭 약 " + Math.max(1, Math.round(q.est)) + "m(모양으로 추정)");
    a.appendChild(E("small", "", x.join(" · "))); li.appendChild(a);
    if (q.touch && q.t) li.appendChild(E("span", "m", q.len >= 2 ? "약 " + Math.round(q.len) + "m 접함" : "모서리만"));
    return li;
  }
  function legend(ls, m) {      // 누르면 그 색을 지도에서 숨기고, 다시 누르면 보인다
    var lg = E("div", "hs-lg"); lg.setAttribute("role", "group"); lg.setAttribute("aria-label", "지도에 표시할 항목");
    ls.forEach(function (x) { var t = E("button"), c = E("i"); t.type = "button"; c.style.background = x[0]; t.appendChild(c); t.appendChild(document.createTextNode(x[1])); function st() { t.setAttribute("aria-pressed", hid[x[2]] ? "false" : "true"); t.title = hid[x[2]] ? "누르면 지도에 다시 표시" : "누르면 지도에서 숨김"; } st(); t.addEventListener("click", function () { hid[x[2]] = !hid[x[2]]; st(); m.start(); }); lg.appendChild(t); });
    return lg;
  }
  function renderRoad(s, my) {
    loadRoads(s, function (t) { if (my === token) $msg.textContent = t; }).then(function (D) {
      if (my !== token) return; $msg.textContent = "";
      var g = E("div", "hs-g"), m = drawMap(s, D, 80), lf = E("div"), sd = E("div"); lf.appendChild(m); lf.appendChild(m.note); lf.appendChild(legend([[OWN.pub, "국·공유지", "pub"], [OWN.prv, "개인·법인 등 사유지", "prv"], [OWN.unk, "확인 못함", "unk"]], m));
      g.appendChild(lf); g.appendChild(sd); $body.appendChild(g); m.start();
      var real = D.adj.filter(function (q) { return q.len >= 2; }), act = D.act.filter(function (q) { return q.by; }), t = E("p", "hs-n"), sum = function (l) { var c = {}, o = []; l.forEach(function (q) { if (!c[q.o.name]) o.push(q.o.name); c[q.o.name] = (c[q.o.name] || 0) + 1; }); return o.map(function (k) { return k + " " + c[k]; }).join(" · "); };
      var bad = function (l) { return l.filter(function (q) { return q.o.k === "prv"; }).length; }, unk = D.all.filter(function (q) { return q.o.k === "unk"; }).length;
      t.appendChild(E("b", "", real.length ? "도로에 접함" : act.length ? "현황도로에 접함" : D.wat.length ? "도로 없음 · 구거 등에 접함" : D.adj.length ? "도로에 모서리만 닿음" : "접한 도로 없음")); t.firstChild.style.fontSize = "21px"; t.firstChild.style.margin = "0"; sd.appendChild(t);
      var first = real.length ? real : act.length ? act : D.wat; if (first.length) sd.appendChild(E("p", "hs-k", "접한 필지 " + first.length + "곳: " + sum(first)));
      var w = "";
      if (real.length) w = bad(real) === real.length ? "접한 도로가 모두 사유지입니다. 토지사용승낙이 필요한지 확인해 주세요." : bad(real) ? "국·공유 도로와 사유 도로에 함께 접합니다. 어느 쪽으로 진입할지 확인해 주세요." : real.every(function (q) { return q.o.k === "pub"; }) ? "접한 도로는 모두 국·공유지입니다." : "일부 도로의 소유구분을 확인하지 못했습니다.";
      else if (act.length) w = "지목이 도로인 땅에는 접하지 않지만 지도에 길이 있습니다. 현황도로로 인정되는지와 토지사용승낙이 필요한지 확인해 주세요.";
      else if (D.wat.length) w = "구거·제방·하천을 지나야 할 수 있습니다. 점용허가로 진입할 수 있는지 확인해 주세요.";
      else w = "접한 도로를 찾지 못했습니다. 맹지일 수 있으니 진입로를 따로 확인해 주세요.";
      sd.appendChild(E("p", "hs-w", w));
      if (bad(D.next)) sd.appendChild(E("p", "hs-w", "이어지는 도로 중 사유지가 " + bad(D.next) + "필지 있습니다. 진입하는 길에 들어 있는지 지도에서 확인해 주세요."));
      if (unk) sd.appendChild(E("p", "hs-w", "필지 " + unk + "곳은 소유구분을 확인하지 못했습니다. 단추를 다시 누르면 재조회합니다."));
      if (D.noLine) sd.appendChild(E("p", "hs-w", "도로 지도 자료를 받지 못해 현황도로는 확인하지 못했습니다."));
      if (D.cut) sd.appendChild(E("p", "hs-w", "주변 필지가 너무 많아 일부만 확인했습니다."));
      [["접한 도로", D.adj], ["지도에 길이 있는 필지(현황도로)", D.act], ["접한 구거·제방·하천", D.wat], ["이어지는 도로(200m 안)", D.next]].forEach(function (x) { if (!x[1].length) return; sd.appendChild(E("p", "hs-h", x[0] + " " + x[1].length + "필지")); var u = E("ul", "hs-l"); x[1].forEach(function (q) { u.appendChild(roadRow(q)); }); sd.appendChild(u); });
      $body.appendChild(E("p", "hs-f", "소유구분은 토지대장, 접한 길이는 연속지적도 기준이라 실제 측량과 다를 수 있습니다. 소유자 이름과 국유지 관리청은 제공되지 않으니 등기부등본이나 지자체에서 확인해 주세요. 도로폭과 현황도로는 지도 자료 기준이며, 개발행위허가의 진입도로 기준(폭 등)을 충족하는지는 지자체에 확인해야 합니다."));
    }).catch(function (e) { if (my === token) $msg.textContent = "진입로를 불러오지 못했습니다: " + ((e && e.message) || "오류") + " — 단추를 다시 눌러 주세요."; });
  }
  function render() {
    var s = sites[cur], my = ++token; $body.textContent = "";
    Array.prototype.forEach.call(root.querySelectorAll(".hs-r"), function (b) { b.setAttribute("aria-pressed", b.dataset.r === String(radius) ? "true" : "false"); });
    if (!radius || !s) { $msg.textContent = ""; return; }
    $msg.textContent = radius === "road" ? "주변 도로를 불러오는 중…" : "주변 필지와 건물을 불러오는 중…";
    if (radius === "road") { renderRoad(s, my); return; }
    load(s, function (t) { if (my === token) $msg.textContent = t; }).then(function (D) {
      if (my !== token) return;
      $msg.textContent = ""; var R = radius, hs = D.houses.filter(function (h) { return h.d <= R; }), un = D.unknown.filter(function (h) { return h.d <= R; }), ot = D.other.filter(function (h) { return h.d <= R; }), pp = D.paper.filter(function (h) { return h.d <= R; });
      hs.concat(pp).forEach(function (h, i) { h.no = i + 1; });      // 고른 거리 안에서 1번부터, 대장만 있는 곳은 그 뒤로 이어서
      var multi = hs.filter(function (h) { return h.kind === "multi"; }).length, farm = hs.filter(function (h) { return h.farm && h.kind !== "multi"; }).length, single = hs.length - multi;
      var g = E("div", "hs-g"), m = drawMap(s, D, R), side2 = E("div"); var lf = E("div"); lf.appendChild(m); lf.appendChild(m.note); lf.appendChild(legend([["#f76707", "주택", "house"], ["#7048e8", "대장만 있는 주택", "paper"], ["#ffd400", "다른 용도 건물", "other"], ["#aab4b1", "용도 자료 없음", "unknown"]], m)); g.appendChild(lf); g.appendChild(side2); $body.appendChild(g); m.start();
      var n = E("p", "hs-n", "부지 경계에서 " + R + "m 안 주택"); n.appendChild(E("b", "", hs.length)); n.appendChild(document.createTextNode("호" + (pp.length ? " + 대장만 있는 곳 " + pp.length + "호" : ""))); side2.appendChild(n);
      side2.appendChild(E("p", "hs-k", "단독주택 " + single + (farm ? "(농가주택 " + farm + " 포함)" : "") + " · 공동주택 " + multi + (ot.length ? " · 다른 용도 " + ot.length + "동" : "") + (un.length ? " · 용도 확인 필요 " + un.length + "동" : "")));
      side2.appendChild(E("p", "hs-w", verdict(s, R, hs.length, pp.length + un.length)));
      side2.appendChild(E("p", "hs-k", "용도 확인: " + D.src + " · 확인한 필지 " + D.checked + "곳"));
      side2.appendChild(asked(D, R));
      if (D.why) side2.appendChild(E("p", "hs-w", "국토교통부 건축물대장에 연결되지 않아 브이월드 자료로 대신했습니다(" + D.why + "). 대장만 있는 집은 빠질 수 있습니다."));
      if (D.weak) side2.appendChild(E("p", "hs-w", "필지 " + D.weak + "곳은 건축물대장이 응답하지 않았습니다. 거리 단추를 다시 누르면 재조회합니다."));
      if (D.limit) side2.appendChild(E("p", "hs-w", "오늘 조회 한도를 넘어 일부 필지를 확인하지 못했습니다. 실제보다 적게 나올 수 있습니다."));
      else if (D.miss) side2.appendChild(E("p", "hs-w", "필지 " + D.miss + "곳은 대장 용도를 확인하지 못해 건물 지도의 용도로만 셌습니다."));
      if (D.cut) side2.appendChild(E("p", "hs-w", "주변 필지나 건물이 너무 많아 일부만 확인했습니다. 실제보다 적게 나올 수 있습니다."));
      if (hs.length || un.length || pp.length || ot.length) { var ul = E("ul", "hs-l"); hs.concat(pp).forEach(function (h) { ul.appendChild(row(h)); }); ot.slice(0, 100).forEach(function (h) { ul.appendChild(row(h)); }); un.slice(0, 60).forEach(function (h) { ul.appendChild(row(h, true)); }); side2.appendChild(ul); }
      $body.appendChild(E("p", "hs-f", "거리는 부지 경계에서 주택 외벽까지의 최단 직선거리이며 건축물 1동을 1호로 셉니다. 최근 1년간 전입 세대가 없는 주택은 규정상 제외되지만 공개 자료로는 알 수 없어 포함되어 있습니다. 보라색으로 표시한 “대장만 있는 곳”은 건축물대장에는 주택이 있으나 지도에 건물이 없는 필지로, 철거됐거나 지도에 빠진 집일 수 있습니다. 대장에 없는 집은 빠질 수 있고, 농가주택은 단독주택 수에 포함되며, 대장에 농가주택이라고 적힌 경우만 따로 표시합니다. 1차 검토용이니 현장과 지자체에 확인해 주세요."));
    }).catch(function (e) { if (my === token) $msg.textContent = "주변 주택을 불러오지 못했습니다: " + ((e && e.message) || "오류") + " — 거리 단추를 다시 눌러 주세요."; });
  }
  window.houseCheck = {
    show: function (results, a) {
      api = a; token++; if (root && root.parentNode) root.parentNode.removeChild(root); root = null; radius = 0; cur = 0; hid = {};
      sites = group(results || []); if (!sites.length) return;
      root = E("div", "hs"); root.appendChild(E("h3", "", "주변 주택 · 진입로 확인"));
      root.appendChild(E("p", "hs-d", "거리를 누르면 부지 경계에서 그 거리 안에 있는 단독주택·공동주택을 찾아 지도에 보여 줍니다. 진입로를 누르면 접한 도로와 소유구분을 보여 줍니다. 지도에서 지번을 누르면 그 필지의 요약이 나옵니다." + (results.length > 1 ? " 서로 " + JOIN + "m 이내인 필지는 한 부지로 묶습니다." : "")));
      var bar = E("div", "hs-bar");
      if (sites.length > 1) { var sl = E("select"); sl.setAttribute("aria-label", "부지 선택"); sites.forEach(function (s, i) { var o = E("option", "", "부지 " + (i + 1) + " · " + s.name); o.value = i; sl.appendChild(o); }); sl.addEventListener("change", function () { cur = +sl.value; drawRule(sites[cur]); render(); }); bar.appendChild(sl); }
      RADII.forEach(function (r) { var b = E("button", "chip hs-r", r + "m"); b.type = "button"; b.dataset.r = r; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { radius = r; render(); }); bar.appendChild(b); });
      var rb = E("button", "chip hs-r", "진입로"); rb.type = "button"; rb.dataset.r = "road"; rb.setAttribute("aria-pressed", "false"); rb.addEventListener("click", function () { radius = "road"; render(); }); bar.appendChild(rb);
      $msg = E("span", "p4-prog"); $msg.setAttribute("role", "status"); bar.appendChild($msg); root.appendChild(bar);
      $rule = E("div", "hs-o"); root.insertBefore($rule, bar); $body = E("div"); root.appendChild($body); a.host.parentNode.insertBefore(root, a.host.nextSibling); drawRule(sites[0]);
    },
    _t: { dist: dist, proj: proj, group: group, use: use }
  };
})();
