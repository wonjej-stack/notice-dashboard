/* 강아지 그림 — 30개 견종.
   부위마다 테두리를 치지 않고, 모든 부위를 윤곽색으로 조금 크게 먼저 그린 뒤 색을 덧칠해 '바깥 윤곽선만' 남긴다.
   좌표: 200×170 안에서 바닥 y=158, 오른쪽을 본다. 다리(.pup-leg)·머리(.pup-head)·꼬리(.pup-tail)·눈(.pup-eye)은 따로 움직인다. */
(function () {
  "use strict";
  var seq = 0, INK = "#33241c", WH = "#fffaf0";
  function mix(a, b, t) { var p = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }; return "#" + [0, 1, 2].map(function (i) { return ("0" + Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16)).slice(-2); }).join(""); }
  function n1(v) { return Math.round(v * 10) / 10; }

  /* ---- 도형 (§ 자리에 색이 들어간다) ---- */
  function P(d) { return '<path d="' + d + '" §/>'; }
  function El(cx, cy, rx, ry, rot) { return '<ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '"' + (rot ? ' transform="rotate(' + rot + " " + n1(cx) + " " + n1(cy) + ')"' : "") + " §/>"; }
  function Q() {                                   // Q("M", x, y, "C", ...) → 경로 문자열
    var s = ""; for (var i = 0; i < arguments.length; i++) { var a = arguments[i]; s += typeof a === "number" ? n1(a) + " " : a; } return s;
  }
  function Fl(cx, cy, rx, ry, n, bump, ph) {       // 털 뭉치 (물결 외곽)
    var d = "", i, pt = function (a, k) { return [n1(cx + Math.cos(a) * rx * k), n1(cy + Math.sin(a) * ry * k)]; };
    for (i = 0; i < n; i++) { var a = (i + (ph || 0)) / n * 6.2832, b = (i + 1 + (ph || 0)) / n * 6.2832, p = pt(a, 1), q = pt(b, 1), c = pt((a + b) / 2, 1 + bump); d += (i ? "" : "M" + p) + "Q" + c + " " + q; }
    return P(d + "Z");
  }

  /* ---- 그림판: 부위(tail, far, body, near, head)별로 모았다가 한 번에 출력 ---- */
  function Canvas(line) {
    var parts = { tail: [], far: [], body: [], near: [], head: [] }, cur = "body", leg = null, defs = "", id = "d" + (++seq), grads = {}, n = 0;
    function paint(c) {                            // 위는 밝고 아래는 살짝 어둡게. 같은 높이면 어느 부위든 같은 색 → 이음새가 안 보인다
      if (!grads[c]) { grads[c] = id + "g" + (++n); defs += '<linearGradient id="' + grads[c] + '" gradientUnits="userSpaceOnUse" x1="0" y1="35" x2="0" y2="160"><stop offset="0" stop-color="' + mix(c, "#ffffff", .1) + '"/><stop offset=".6" stop-color="' + c + '"/><stop offset="1" stop-color="' + mix(c, "#5a3418", .1) + '"/></linearGradient>'; }
      return "url(#" + grads[c] + ")";
    }
    var tf = null;
    function push(it) { if (tf && it.s) it.s = it.s.replace("§", tf + " §"); it.leg = leg; parts[cur].push(it); }
    var d = {
      line: line,
      droop: function (x, y, deg, fn) { if (d.sad) tf = 'transform="rotate(' + deg + " " + n1(x) + " " + n1(y) + ')"'; fn(); tf = null; },   // 배고플 때 귀 처짐
      part: function (name) { cur = name; return d; },
      leg: function (cls, px, py, fn) { leg = { cls: cls, px: px, py: py }; fn(); leg = null; },
      add: function (shape, c) { push({ s: shape, f: paint(c), o: true }); },
      patch: function (shape, c, op) { push({ s: shape, f: c, op: op }); },
      stroke: function (path, c, w) { push({ tail: path, f: paint(c), w: w, o: true }); },
      mark: function (path, w, op, c) { push({ raw: '<path d="' + path + '" fill="none" stroke="' + (c || line) + '" stroke-width="' + (w || 1.4) + '" stroke-linecap="round" opacity="' + (op == null ? .38 : op) + '"/>' }); },
      raw: function (s) { push({ raw: s }); },
      inside: function (clips, shape, c, op, cls) { // clips 모양 안에서만 칠한다 (밖으로 안 삐져나오게)
        if (!clips.length) return;
        var cid = id + "c" + (++n);
        defs += '<clipPath id="' + cid + '">' + clips.map(function (x) { return x.replace("§", ""); }).join("") + "</clipPath>";
        push({ raw: '<g' + (cls ? ' class="' + cls + '"' : "") + ' clip-path="url(#' + cid + ')">' + (shape.indexOf("§") < 0 ? shape : shape.replace("§", 'fill="' + c + '"' + (op != null ? ' opacity="' + op + '"' : ""))) + "</g>" });
      },
      shapes: function (name) { return parts[name].filter(function (i) { return i.s && i.o && !i.leg; }).map(function (i) { return i.s; }); },
      defs: function () { return "<defs>" + defs + "</defs>"; },
      /* 한 부위를 윤곽(layer 0) 또는 색(layer 1)으로 출력 */
      out: function (name, layer, origin, wrap) {
        var html = "", open = null;
        parts[name].forEach(function (i) {
          var s = "";
          if (layer === 0) {
            if (!i.o) return;
            s = i.tail ? '<path d="' + i.tail + '" fill="none" stroke="' + line + '" stroke-width="' + (i.w + 2.8) + '" stroke-linecap="round"/>' : i.s.replace("§", 'fill="' + line + '" stroke="' + line + '" stroke-width="2.8" stroke-linejoin="round"');
          } else {
            if (i.raw) s = i.raw;
            else if (i.tail) s = '<path d="' + i.tail + '" fill="none" stroke="' + i.f + '" stroke-width="' + i.w + '" stroke-linecap="round"/>';
            else s = i.s.replace("§", 'fill="' + i.f + '"' + (i.op != null ? ' opacity="' + i.op + '"' : ""));
          }
          if (i.leg !== open) { if (open) html += "</g>"; if (i.leg) html += '<g class="pup-leg ' + i.leg.cls + '" style="transform-origin:' + i.leg.px + "px " + i.leg.py + 'px">'; open = i.leg; }
          html += s;
        });
        if (open) html += "</g>";
        if (!html) return "";
        if (wrap) html = '<g transform="' + wrap + '">' + html + "</g>";
        if (name === "tail" || name === "head") html = '<g class="pup-' + name + '" style="transform-origin:' + origin[0] + "px " + origin[1] + 'px">' + html + "</g>";
        return html;
      }
    };
    return d;
  }

  /* ---- 얼굴 ---- */
  function eye(x, y, rx, ry, o, c) {
    if (o.eyes === "shut") return '<path d="M' + n1(x - rx) + " " + n1(y) + "q" + n1(rx) + " " + n1(ry * .9) + " " + n1(rx * 2) + ' 0" fill="none" stroke="' + (c.dark ? "#f1e6d8" : INK) + '" stroke-width="2" stroke-linecap="round"/>';
    if (o.eyes === "happy") return '<path d="M' + n1(x - rx) + " " + n1(y + 2) + "q" + n1(rx) + " " + n1(-ry * 1.4) + " " + n1(rx * 2) + ' 0" fill="none" stroke="' + (c.dark ? "#f1e6d8" : INK) + '" stroke-width="2.4" stroke-linecap="round"/>';
    return (c.dark ? '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx + 1.5) + '" ry="' + n1(ry + 1.5) + '" fill="#fff"/>' : "") +
      '<g class="pup-eye" style="transform-origin:' + n1(x) + "px " + n1(y) + 'px"><ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + rx + '" ry="' + ry + '" fill="' + (c.iris || INK) + '"/>' +
      (c.iris ? '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx * .5) + '" ry="' + n1(ry * .55) + '" fill="#141414"/>' : "") +
      '<ellipse cx="' + n1(x + rx * .32) + '" cy="' + n1(y - ry * .36) + '" rx="' + n1(rx * .36) + '" ry="' + n1(ry * .34) + '" fill="#fff"/><circle cx="' + n1(x - rx * .34) + '" cy="' + n1(y + ry * .4) + '" r="' + n1(rx * .17) + '" fill="#fff"/></g>';
  }
  function eyes(d, a, b, o, c) {
    c = c || {}; d.raw(eye(a[0], a[1], a[2], a[3], o, c) + eye(b[0], b[1], b[2], b[3], o, c));
    if (d.sad) d.raw('<path d="' + Q("M", a[0] - a[2] - 1, a[1] - a[3] - 1, "Q", a[0], a[1] - a[3] - 2, a[0] + a[2] * .7, a[1] - a[3] - 6, "M", b[0] - b[2] * .7, b[1] - b[3] - 6, "Q", b[0], b[1] - b[3] - 2, b[0] + b[2] + 1, b[1] - b[3] - 1) + '" fill="none" stroke="' + (c.dark ? "#f1e6d8" : INK) + '" stroke-width="2.2" stroke-linecap="round"/>');   // 시무룩한 눈썹
  }
  function nose(x, y, w) { return '<path d="' + Q("M", x - w, y - w * .35, "Q", x, y - w * .9, x + w, y - w * .35, "Q", x + w * .55, y + w * .7, x, y + w * .75, "Q", x - w * .55, y + w * .7, x - w, y - w * .35, "Z") + '" fill="' + INK + '"/><ellipse cx="' + n1(x + w * .25) + '" cy="' + n1(y - w * .25) + '" rx="' + n1(w * .28) + '" ry="' + n1(w * .18) + '" fill="#8b7a72"/>'; }
  function mouth(x, y, k, c) { return '<path d="' + Q("M", x, y, "v", 2.5 * k, "q", -3 * k, 3.5 * k, -7 * k, k, "M", x, y + 2.5 * k, "q", 3 * k, 3.5 * k, 7 * k, k) + '" fill="none" stroke="' + (c || INK) + '" stroke-width="1.5" stroke-linecap="round"/>'; }
  function tongue(x, y, k) { return '<path d="' + Q("M", x - 3.5 * k, y, "q", 3.5 * k, 12 * k, 7 * k, 0, "z") + '" fill="#f2858d"/>'; }
  function muzzle(d, o, x, y, w, k, tk, c) {     // 코 + 입 + 혀
    d.raw(nose(x, y, w) + mouth(x - (c === "side" ? 2 : 0), y + w * .7, k) + (tk && o.tongue ? tongue(x - (c === "side" ? 4 : 0), y + w * .7 + 4.5 * k, tk) : ""));
  }
  function bow(d, x, y, c, c2) { d.raw('<path d="' + Q("M", x, y, "l", -13, -8, "q", -3, 9, 0, 15, "z", "M", x, y, "l", 13, -9, "q", 4, 8, 1, 15, "z") + '" fill="' + (c || "#f27a9b") + '"/><ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="4" ry="4.5" fill="' + (c2 || "#f9a1ba") + '"/>'); }

  /* ---- 몸통·다리 ---- */
  function torso(cx, cy, L, H) { var x0 = cx - L / 2, x1 = cx + L / 2;
    return P(Q("M", x0, cy, "C", x0, cy - H * .66, cx - L * .22, cy - H * .58, cx, cy - H * .5, "C", cx + L * .2, cy - H * .5, x1 - L * .04, cy - H * .72, x1 + L * .04, cy - H * .14, "C", x1 + L * .08, cy + H * .36, cx + L * .3, cy + H * .6, cx, cy + H * .44, "C", cx - L * .2, cy + H * .3, x0, cy + H * .5, x0, cy, "Z")); }
  function frontLeg(x, t, w) { return P(Q("M", x - w * 1.1, t, "C", x - w * 1.1, t - w * 1.3, x + w * 1.2, t - w * 1.3, x + w * 1.1, t, "C", x + w * .6, t + 18, x + w * .52, Math.max(138, t + 6), x + w * .55, 150, "Q", x + w * 1.35, 151, x + w * 1.2, 155.5, "Q", x + w, 158.5, x + w * .3, 158.5, "L", x - w * .4, 158.5, "Q", x - w * .85, 157, x - w * .55, 150, "C", x - w * .55, Math.max(138, t + 6), x - w * .85, t + 16, x - w * 1.1, t, "Z")); }
  function hindLeg(x, t, w) { return P(Q("M", x - w * 1.25, t, "C", x - w * 1.25, t - w * 1.5, x + w * 1.75, t - w * 1.5, x + w * 1.75, t, "C", x + w * 1.7, t + 13, x + w * .7, t + 15, x + w * .2, Math.max(137, t + 5), "C", x + w * .1, 142, x + w * .35, 147, x + w * .5, 150, "Q", x + w * 1.4, 152, x + w * 1.15, 156, "Q", x + w * .8, 158.5, x, 158.5, "L", x - w * .55, 158.5, "Q", x - w, 156, x - w * .65, 150, "C", x - w * .7, 146, x - w * 1.25, 144, x - w * 1.25, Math.max(138, t + 6), "C", x - w * .95, Math.max(128, t + 3), x - w * 1.3, t + 12, x - w * 1.25, t, "Z")); }
  function column(x, top, w) { return [Fl(x, (top + 146) / 2, w, (146 - top) / 2 + 2, 9, .2), Fl(x + 2, 151.5, w + 2, 6.5, 8, .2)]; }

  /* 네 다리. L = {h:[x,top], f:[x,top], w, c:앞쪽색, far:뒤쪽색, sock:발색, sy:양말 높이, curly:true} */
  function legs(d, L) {
    var fh = [L.h[0] + 13, L.h[1]], ff = [L.f[0] + 8, L.f[1] - 1], w = L.w;
    function one(cls, x, top, front, col, near) {
      var sh = L.curly ? column(x, top, w) : [front ? frontLeg(x, top, near ? w : w * .92) : hindLeg(x, top, near ? w : w * .92)];
      var draw = function () {
        sh.forEach(function (s) { d.add(s, col); });
        if (near && !front && !L.curly) d.mark(Q("M", x - w * .5, top - w * 1.05, "C", x + w * 1.4, top - w * .9, x + w * 1.9, top + 6, x + w * .9, top + 13), 1.3, .35);
        if (L.sock) d.inside(sh, El(x + w * .2, 160, w * 3, 160 - (L.sy || 150)), near ? L.sock : mix(L.sock, "#6b5540", .14));
      };
      d.leg(cls, x, top, draw);
    }
    d.part("far"); one("l2", fh[0], fh[1], false, L.far, false); one("l1", ff[0], ff[1], true, L.far, false);
    d.part("near"); one("l1", L.h[0], L.h[1], false, L.c, true); one("l2", L.f[0], L.f[1], true, L.c, true);
  }

  /* ---- 머리 모양 ---- */
  function headSide(x, y, w, h, m) {             // 주둥이가 앞으로 나온 머리
    return P(Q("M", x - w, y, "C", x - w, y - h * .85, x - w * .3, y - h, x + w * .25, y - h, "C", x + w * .78, y - h * .95, x + w * 1.08, y - h * .55, x + w * 1.12, y - h * .15, "C", x + w + m * .6, y + h * .1, x + w + m + 2, y + h * .12, x + w + m, y + h * .42, "C", x + w + m - 4, y + h * .84, x + w * .7, y + h * .88, x + w * .15, y + h * .84, "C", x - w * .55, y + h * .88, x - w, y + h * .45, x - w, y, "Z"));
  }
  function headRound(x, y, w, h) {               // 얼굴이 동그란 머리
    return P(Q("M", x - w, y + h * .05, "C", x - w, y - h * .9, x - w * .45, y - h, x + w * .1, y - h, "C", x + w * .75, y - h, x + w * 1.12, y - h * .55, x + w * 1.08, y, "C", x + w * 1.1, y + h * .38, x + w * .92, y + h * .56, x + w * .78, y + h * .66, "C", x + w * .62, y + h * .98, x + w * .08, y + h * 1.02, x - w * .2, y + h * .82, "C", x - w * .66, y + h * .76, x - w, y + h * .5, x - w, y + h * .05, "Z"));
  }

  /* ---- 귀 ---- */
  function pointed(d, x, y, w, h, eh, c, inner, spread) {   // 쫑긋 귀 (머리보다 먼저 그린다)
    var s = spread || 0;
    var l = [[x - w * .85, y - h * .35], [x - w * .8 - s, y - h - eh], [x + w * .05, y - h * .82]];
    var r = [[x + w * .3, y - h * .85], [x + w * .95 + s, y - h - eh * .95], [x + w * 1.02, y - h * .3]];
    [l, r].forEach(function (p, side) {
      var a = p[0], t = p[1], b = p[2];
      d.droop((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, side ? 42 : -42, function () {
      d.add(P(Q("M", a[0], a[1], "C", a[0] - (a[0] - t[0]) * .5 - 4, a[1] - (a[1] - t[1]) * .5, t[0] - 3, t[1] + 6, t[0], t[1], "Q", t[0] + 3, t[1] - 2, t[0] + 6, t[1] + 1, "C", t[0] + (b[0] - t[0]) * .5 + 4, t[1] + (b[1] - t[1]) * .35, b[0] + 2, b[1] - (b[1] - t[1]) * .3, b[0], b[1], "Z")), c);
      var mx = (a[0] + b[0] + t[0]) / 3, my = (a[1] + b[1] + t[1]) / 3, k = .6, f = function (q) { return [mx + (q[0] - mx) * k, my + (q[1] - my) * k - 1]; };
      var A = f(a), T = f(t), B = f(b);
      d.patch(P(Q("M", A[0], A[1], "Q", A[0] - 3, (A[1] + T[1]) / 2, T[0], T[1], "Q", B[0] + 2, (B[1] + T[1]) / 2, B[0], B[1], "Z")), inner);
      });
    });
  }
  function drop(d, x, y, w, h, len, c, wavy) {   // 늘어진 귀 (머리 위에 그린다)
    var lx = x - w * .55, ly = y - h * .78;
    var l = Q("M", lx, ly, "C", x - w * 1.3, y - h * .65, x - w * 1.35, y + len * .35, x - w * 1.12, y + len * .72);
    l += wavy ? Q("Q", x - w * 1.25, y + len * 1.05, x - w * .85, y + len, "Q", x - w * .65, y + len * 1.14, x - w * .45, y + len * .9) : Q("Q", x - w * .95, y + len, x - w * .55, y + len * .82);
    l += Q("C", x - w * .25, y + len * .4, x - w * .15, y - h * .3, x - w * .2, y - h * .72, "Z");
    var rx = x + w * .72, r = Q("M", rx, ly, "C", x + w * 1.35, y - h * .72, x + w * 1.45, y + len * .1, x + w * 1.38, y + len * .55);
    r += wavy ? Q("Q", x + w * 1.45, y + len * .85, x + w * 1.15, y + len * .76, "Q", x + w * 1.02, y + len * .9, x + w * .95, y + len * .6) : Q("Q", x + w * 1.15, y + len * .72, x + w * .98, y + len * .48);
    r += Q("C", x + w * .95, y + len * .1, x + w * .8, y - h * .35, rx, ly, "Z");
    d.add(P(l), c); d.add(P(r), c);
    d.mark(Q("M", x - w * .2, y - h * .72, "C", x - w * .15, y - h * .3, x - w * .25, y + len * .4, x - w * .55, y + len * .82), 1.3, .45);
    d.mark(Q("M", x + w * .72, ly, "C", x + w * .8, y - h * .35, x + w * .95, y + len * .1, x + w * .98, y + len * .48), 1.3, .45);
  }
  function folded(d, x, y, w, h, c, tip) {       // 반접힘 귀: 뾰족하게 섰다가 끝이 바깥으로 꺾임
    [[x - w * .6, y - h * .68, -1], [x + w * .58, y - h * .74, 1]].forEach(function (p) {
      var cx = p[0], cy = p[1], k = p[2];
      d.droop(cx, cy, k * 30, function () {
      d.add(P(Q("M", cx - k * 11, cy - h * .1, "Q", cx - k * 5, cy - h * .62, cx + k * 2, cy - h * .86, "Q", cx + k * 9, cy - h * .7, cx + k * 14, cy - h * .3, "Q", cx + k * 15, cy, cx + k * 11, cy + h * .14, "Z")), c);
      d.add(P(Q("M", cx + k * 1, cy - h * .84, "Q", cx + k * 15, cy - h * .92, cx + k * 22, cy - h * .2, "Q", cx + k * 11, cy - h * .36, cx - k * 1, cy - h * .48, "Z")), tip || c);
      });
      if (!d.sad) d.mark(Q("M", cx - k * 1, cy - h * .48, "Q", cx + k * 11, cy - h * .36, cx + k * 22, cy - h * .2), 1.4, .6);
    });
  }

  /* ---- 꼬리 ---- */
  var TAILS = {
    curl: function (d, x, y, c, w) { d.stroke(Q("M", x, y, "C", x - 24, y - 6, x - 26, y - 38, x - 4, y - 43, "C", x + 12, y - 46, x + 20, y - 30, x + 10, y - 22, "C", x + 4, y - 17, x - 4, y - 22, x, y - 28), c, w || 12); return -18; },
    whip: function (d, x, y, c, w) { d.stroke(Q("M", x, y, "C", x - 14, y - 2, x - 24, y - 14, x - 22, y - 32), c, w || 6); return -70; },
    otter: function (d, x, y, c) { d.add(P(Q("M", x + 6, y - 9, "C", x - 10, y - 12, x - 25, y - 21, x - 31, y - 34, "Q", x - 34, y - 42, x - 26, y - 39, "C", x - 14, y - 27, x - 2, y - 17, x + 9, y + 9, "Z")), c); return -66; },
    stub: function (d, x, y, c) { d.add(P(Q("M", x + 4, y - 5, "q", -13, -5, -15, 3, "q", 2, 9, 17, 7, "z")), c); return -30; },
    carrot: function (d, x, y, c) { d.add(P(Q("M", x + 6, y - 4, "C", x - 4, y - 8, x - 10, y - 22, x - 9, y - 32, "Q", x - 7, y - 38, x - 3, y - 33, "C", x + 1, y - 22, x + 6, y - 14, x + 12, y + 2, "Z")), c); return -72; },
    puff: function (d, x, y, c) { d.stroke(Q("M", x, y, "L", x - 15, y - 21), c, 7); d.add(Fl(x - 17, y - 26, 12, 12, 10, .25), c); return -68; },
    plume: function (d, x, y, c, c2) {           // 깃털 꼬리 (골든·콜리 등): 뒤로 살짝 내려 흩날리는 털
      d.add(P(Q("M", x + 6, y - 8, "C", x - 12, y - 14, x - 30, y - 22, x - 34, y - 36, "Q", x - 35, y - 28, x - 39, y - 26, "Q", x - 34, y - 22, x - 36, y - 16, "Q", x - 29, y - 14, x - 28, y - 7, "Q", x - 20, y - 8, x - 17, y - 1, "Q", x - 8, y - 4, x + 6, y + 9, "Z")), c);
      if (c2) d.inside(d.shapes("tail"), El(x - 33, y - 30, 11, 11), c2);
      return -42; },
    bushy: function (d, x, y, c, c2) { d.add(Fl(x - 16, y - 16, 15, 24, 13, .16), c); if (c2) d.inside(d.shapes("tail"), El(x - 21, y - 36, 17, 14), c2); d.add(El(x - 1, y - 2, 9, 8), c); return -62; },
    fan: function (d, x, y, c, c2) {             // 등 위로 말려 흩날리는 풍성한 꼬리
      [[0, -4, 8], [-9, -13, 11], [-12, -25, 13], [-6, -36, 12], [5, -40, 10], [14, -36, 7]].forEach(function (p, i) { d.add(Fl(x + p[0], y + p[1], p[2], p[2], 9, .22, i * .37), c); });
      if (c2) d.inside(d.shapes("tail"), El(x + 8, y - 40, 19, 13, 12), c2);
      return -55; }
  };

  /* ======== 시안에서 고른 6견종 (모양 그대로) ======== */
  var CUSTOM = {
    "치와와": function () {
      var c = "#dca46a", cr = "#fcefdc", dk = "#c08a55", hx = 130, hy = 76;
      return { line: "#8a5a38", base: c, hx: hx, hy: hy, w: 25, h: 28, neck: [112, 102], mouth: [140, 92], bb: 125, sh: 92,
        legs: { h: [69, 112], f: [110, 113], w: 6.2, c: c, far: dk, sock: cr },
        tail: function (d) { d.stroke("M64 106C38 98 30 70 46 59C54 54 62 58 60 65", c, 6); return [64, 106, -68]; },
        body: function (d) { if (!d.nap) d.add(P("M98 108C106 94 110 82 120 76L146 88C136 98 130 112 124 122Z"), c); d.add(torso(91, 111, 66, 31), c); d.patch(P("M118 98C129 104 126 119 110 126C118 117 119 107 118 98Z"), cr); },
        head: function (d, o) {
          d.droop(hx + -10, hy + -18, -38, function () { d.add(P(Q("M", hx - 17, hy - 12, "C", hx - 38, hy - 26, hx - 45, hy - 46, hx - 41, hy - 54, "C", hx - 30, hy - 53, hx - 9, hy - 39, hx - 2, hy - 24, "Z")), c); });
          d.droop(hx + 15, hy + -16, 38, function () { d.add(P(Q("M", hx + 7, hy - 25, "C", hx + 14, hy - 44, hx + 30, hy - 56, hx + 42, hy - 55, "C", hx + 46, hy - 42, hx + 37, hy - 18, hx + 23, hy - 8, "Z")), c); });
          d.droop(hx + -10, hy + -18, -38, function () { d.patch(P(Q("M", hx - 17, hy - 18, "C", hx - 31, hy - 28, hx - 37, hy - 40, hx - 36, hy - 47, "C", hx - 27, hy - 44, hx - 14, hy - 35, hx - 9, hy - 25, "Z")), "#eeb2a2"); });
          d.droop(hx + 15, hy + -16, 38, function () { d.patch(P(Q("M", hx + 13, hy - 25, "C", hx + 20, hy - 40, hx + 30, hy - 49, hx + 37, hy - 49, "C", hx + 38, hy - 37, hx + 32, hy - 22, hx + 23, hy - 14, "Z")), "#eeb2a2"); });
          d.add(P(Q("M", hx - 23, hy + 1, "C", hx - 25, hy - 23, hx - 10, hy - 31, hx + 3, hy - 31, "C", hx + 19, hy - 31, hx + 29, hy - 18, hx + 28, hy - 2, "C", hx + 29, hy + 9, hx + 22, hy + 15, hx + 19, hy + 17, "C", hx + 16, hy + 24, hx + 3, hy + 25, hx - 2, hy + 20, "C", hx - 13, hy + 18, hx - 22, hy + 12, hx - 23, hy + 1, "Z")), c);
          d.patch(P(Q("M", hx + 8, hy - 20, "C", hx + 7, hy - 6, hx + 8, hy + 1, hx - 2, hy + 11, "C", hx - 6, hy + 25, hx + 24, hy + 28, hx + 22, hy + 11, "C", hx + 14, hy + 2, hx + 13, hy - 6, hx + 11, hy - 20, "Z")), cr);
          d.patch(El(hx - 7, hy - 13, 4, 2.6, -12), cr); d.patch(El(hx + 20, hy - 14, 4, 2.6, 12), cr);
          eyes(d, [hx - 6.5, hy - 2, 7, 7.6], [hx + 19.5, hy - 2.5, 6.4, 7.4], o);
          muzzle(d, o, hx + 10, hy + 10, 4.4, .8, 0);
        } };
    },
    "포메라니안": function () {
      var c = "#f0a24f", cr = "#ffe9c6", dk = "#da8c3c", hx = 128, hy = 84;
      return { line: "#a8662c", base: c, hx: hx, hy: hy, w: 29, h: 27, neck: [112, 108], mouth: [140, 96], bb: 143, sh: 94,
        legs: { h: [70, 128], f: [107, 130], w: 6, c: c, far: dk, sock: cr },
        tail: function (d) { d.add(Fl(60, 84, 27, 30, 15, .2), c); d.patch(Fl(61, 80, 16, 19, 10, .2), "#ffd9a6", .55); return [72, 108, -40]; },
        body: function (d) { d.add(Fl(90, 116, 35, 27, 22, .13), c); d.add(Fl(115, 112, 22, 24, 15, .18, .3), cr); },
        head: function (d, o) {
          d.droop(hx + -12, hy + -20, -38, function () { d.add(P(Q("M", hx - 21, hy - 18, "Q", hx - 22, hy - 39, hx - 16, hy - 41, "Q", hx - 5, hy - 34, hx - 3, hy - 24, "Z")), c); });
          d.droop(hx + 18, hy + -22, 38, function () { d.add(P(Q("M", hx + 11, hy - 25, "Q", hx + 16, hy - 41, hx + 25, hy - 40, "Q", hx + 30, hy - 29, hx + 26, hy - 17, "Z")), c); });
          d.droop(hx + -12, hy + -20, -38, function () { d.patch(P(Q("M", hx - 17, hy - 22, "L", hx - 15, hy - 35, "L", hx - 7, hy - 25, "Z")), "#b0683a"); }); d.droop(hx + 18, hy + -22, 38, function () { d.patch(P(Q("M", hx + 15, hy - 26, "L", hx + 22, hy - 35, "L", hx + 24, hy - 23, "Z")), "#b0683a"); });
          d.add(Fl(hx, hy, 29, 27, 19, .15), c);
          d.patch(P(Q("M", hx - 14, hy + 4, "C", hx - 8, hy - 6, hx + 3, hy + 2, hx + 7, hy - 8, "C", hx + 11, hy + 2, hx + 22, hy - 6, hx + 27, hy + 4, "C", hx + 26, hy + 20, hx - 10, hy + 24, hx - 14, hy + 4, "Z")), cr);
          d.patch(El(hx + 10, hy + 10, 9, 7), "#fff6e6");
          eyes(d, [hx - 4, hy - 3, 4.6, 5], [hx + 18, hy - 3, 4.4, 4.9], o);
          muzzle(d, o, hx + 11, hy + 6.5, 3.8, .7, .8);
        } };
    },
    "말티즈": function () {
      var w = "#fdfcf9", sh = "#e6e1d6", ear = "#f7f4ec", hx = 128, hy = 78;
      return { line: "#a39a8c", base: w, hx: hx, hy: hy, w: 27, h: 25, neck: [112, 100], mouth: [137.5, 92], bb: 156, sh: 94, skirt: true,
        legs: { h: [70, 126], f: [110, 126], w: 5.8, c: w, far: sh },
        tail: function (d) { d.add(P("M66 108C40 102 36 74 52 66C62 62 70 70 68 76C58 74 52 80 58 90C62 98 74 98 80 102Z"), w); return [72, 104, -52]; },
        body: function (d) {
          d.add(P("M62 106C66 90 92 90 108 92C124 92 134 108 130 130C130 142 128 150 122 155C118 148 114 152 110 157C106 149 100 151 96 157C92 149 86 153 80 157C78 149 72 151 66 155C59 143 58 122 62 106Z"), w);
          d.mark("M74 112q-4 20 -2 36M90 118q-2 18 0 32M108 118q2 16 0 30", 1.6, .9, sh);
        },
        head: function (d, o) {
          d.add(P(Q("M", hx - 26, hy - 2, "C", hx - 27, hy - 33, hx + 30, hy - 34, hx + 30, hy - 1, "C", hx + 31, hy + 22, hx - 26, hy + 24, hx - 26, hy - 2, "Z")), w);
          d.add(P(Q("M", hx - 16, hy - 20, "C", hx - 36, hy - 10, hx - 34, hy + 22, hx - 36, hy + 42, "Q", hx - 28, hy + 36, hx - 25, hy + 44, "Q", hx - 19, hy + 36, hx - 14, hy + 40, "C", hx - 13, hy + 18, hx - 6, hy - 4, hx - 2, hy - 22, "Z")), ear);
          d.add(P(Q("M", hx + 20, hy - 20, "C", hx + 36, hy - 8, hx + 34, hy + 16, hx + 38, hy + 34, "Q", hx + 32, hy + 30, hx + 29, hy + 36, "Q", hx + 27, hy + 12, hx + 20, hy - 8, "Z")), ear);
          d.mark(Q("M", hx - 9, hy - 2, "C", hx - 13, hy + 14, hx - 14, hy + 28, hx - 14, hy + 39), 1.2, .28);
          eyes(d, [hx - 1, hy - 1, 5, 5.3], [hx + 19, hy - 1, 4.7, 5.2], o);
          d.patch(P(Q("M", hx + 9, hy + 9, "C", hx - 2, hy + 6, hx - 8, hy + 16, hx - 10, hy + 26, "C", hx - 2, hy + 26, hx + 6, hy + 22, hx + 9, hy + 14, "C", hx + 12, hy + 22, hx + 20, hy + 26, hx + 28, hy + 24, "C", hx + 26, hy + 14, hx + 19, hy + 6, hx + 9, hy + 9, "Z")), "#f1ede4");
          muzzle(d, o, hx + 9.5, hy + 8, 4.4, .7, 0); bow(d, hx + 3, hy - 25);
        } };
    },
    "푸들": function () {
      var c = "#c27a4a", lt = "#d99a6a", dk = "#a86238", hx = 130, hy = 68;
      return { line: "#7a4420", base: c, hx: hx, hy: hy, w: 24, h: 23, neck: [114, 92], mouth: [140, 80], bb: 130, sh: 94,
        legs: { h: [70, 112], f: [108, 116], w: 7.5, c: c, far: dk, curly: true },
        tail: function (d) { d.stroke("M66 106L51 85", c, 7); d.add(Fl(49, 80, 12, 12, 10, .25), c); return [66, 106, -68]; },
        body: function (d) { d.add(Fl(117, 94, 14, 19, 11, .18), c); d.add(Fl(92, 110, 33, 21, 20, .14), c); d.mark("M58 104C70 96 86 108 80 124", 1.3, .3); },
        head: function (d, o) {
          d.add(Fl(hx, hy, 24, 23, 17, .16), c); d.add(Fl(hx - 3, hy - 22, 17, 12, 12, .22), lt);
          d.add(Fl(hx - 24, hy + 10, 11.5, 20, 13, .2), dk); d.add(Fl(hx + 27, hy + 8, 9.5, 17, 11, .2), dk);
          d.patch(Fl(hx + 9, hy + 10, 13, 11, 11, .14), lt);
          eyes(d, [hx - 2, hy - 3, 4.5, 4.8], [hx + 17, hy - 3, 4.2, 4.7], o);
          muzzle(d, o, hx + 10, hy + 6, 4.6, .7, .7);
        } };
    },
    "웰시코기": function () {
      var c = "#e3994d", wh = WH, dk = "#c9853f", hx = 135, hy = 88;
      return { line: "#9a5f2c", base: c, hx: hx, hy: hy, w: 25, h: 24, neck: [116, 110], mouth: [162, 100], bb: 143, sh: 90,
        legs: { h: [57, 132], f: [112, 136], w: 8, c: c, far: dk, sock: wh, sy: 147 },
        tail: function (d) { d.add(P("M46 111q-14 -2 -14 9q8 4 17 1z"), c); return [46, 116, -25]; },
        body: function (d) {
          d.add(P("M40 120C36 98 62 96 82 101C100 103 112 92 128 96C142 104 142 134 126 141C108 148 80 142 62 143C46 144 40 134 40 120Z"), c);
          d.patch(P("M139 110C141 134 126 142 102 143C82 142 66 144 56 140C72 134 92 138 110 130C122 124 124 108 139 110Z"), wh);
        },
        head: function (d, o) {
          d.droop(hx + -10, hy + -18, -38, function () { d.add(P(Q("M", hx - 20, hy - 12, "C", hx - 32, hy - 30, hx - 34, hy - 48, hx - 27, hy - 53, "C", hx - 15, hy - 49, hx - 3, hy - 35, hx - 1, hy - 23, "Z")), c); });
          d.droop(hx + 15, hy + -18, 38, function () { d.add(P(Q("M", hx + 8, hy - 24, "C", hx + 12, hy - 42, hx + 24, hy - 53, hx + 32, hy - 52, "C", hx + 38, hy - 40, hx + 32, hy - 22, hx + 22, hy - 12, "Z")), c); });
          d.droop(hx + -10, hy + -18, -38, function () { d.patch(P(Q("M", hx - 18, hy - 20, "C", hx - 26, hy - 32, hx - 28, hy - 43, hx - 25, hy - 46, "C", hx - 17, hy - 41, hx - 9, hy - 33, hx - 7, hy - 24, "Z")), "#f0b7a4"); });
          d.droop(hx + 15, hy + -18, 38, function () { d.patch(P(Q("M", hx + 13, hy - 26, "C", hx + 17, hy - 38, hx + 24, hy - 45, hx + 29, hy - 45, "C", hx + 31, hy - 36, hx + 27, hy - 25, hx + 21, hy - 18, "Z")), "#f0b7a4"); });
          d.add(P(Q("M", hx - 23, hy - 2, "C", hx - 22, hy - 24, hx - 6, hy - 27, hx + 5, hy - 27, "C", hx + 19, hy - 27, hx + 27, hy - 14, hx + 27, hy - 3, "C", hx + 33, hy + 4, hx + 40, hy + 6, hx + 39, hy + 13, "C", hx + 36, hy + 22, hx + 14, hy + 25, hx - 2, hy + 21, "C", hx - 15, hy + 18, hx - 23, hy + 10, hx - 23, hy - 2, "Z")), c);
          d.patch(P(Q("M", hx + 8, hy - 27, "C", hx + 7, hy - 8, hx + 6, hy - 2, hx - 12, hy + 10, "C", hx - 4, hy + 24, hx + 30, hy + 26, hx + 39, hy + 12, "C", hx + 36, hy + 3, hx + 16, hy - 2, hx + 13, hy - 27, "Z")), wh);
          eyes(d, [hx - 4, hy - 6, 4.8, 5.2], [hx + 21, hy - 7, 4.4, 5], o);
          muzzle(d, o, hx + 31, hy + 6, 5, .8, 1, "side");
        } };
    },
    "진돗개": function () {
      var c = "#dfa15c", cr = "#fbeeda", dk = "#c58b49", hx = 135, hy = 62;
      return { line: "#8c5a2e", base: c, hx: hx, hy: hy, w: 22, h: 23, neck: [118, 88], mouth: [165, 72], bb: 119, sh: 94,
        legs: { h: [66, 102], f: [112, 106], w: 8, c: c, far: dk, sock: cr },
        tail: function (d) { d.stroke("M62 96C42 90 40 58 60 53C76 50 84 66 74 74C68 79 60 74 64 68", c, 12); return [62, 96, -18]; },
        body: function (d) {
          if (!d.nap) d.add(P("M100 98C108 80 114 66 128 60L150 76C140 86 136 102 132 116Z"), c); d.add(torso(91, 101, 74, 37), c);
          d.patch(P("M126 90C137 100 130 117 112 123C122 112 126 102 126 90Z"), cr); d.patch(P("M62 112C74 119 94 115 108 118C94 125 74 121 62 112Z"), cr);
        },
        head: function (d, o) {
          d.droop(hx + -8, hy + -15, -38, function () { d.add(P(Q("M", hx - 16, hy - 10, "L", hx - 17, hy - 37, "Q", hx - 15, hy - 42, hx - 10, hy - 39, "Q", hx + 1, hy - 30, hx + 2, hy - 19, "Z")), c); });
          d.droop(hx + 18, hy + -15, 38, function () { d.add(P(Q("M", hx + 9, hy - 20, "Q", hx + 15, hy - 36, hx + 24, hy - 40, "Q", hx + 28, hy - 40, hx + 28, hy - 35, "L", hx + 24, hy - 9, "Z")), c); });
          d.droop(hx + -8, hy + -15, -38, function () { d.patch(P(Q("M", hx - 13, hy - 17, "L", hx - 13, hy - 33, "L", hx - 2, hy - 21, "Z")), "#eab39a"); }); d.droop(hx + 18, hy + -15, 38, function () { d.patch(P(Q("M", hx + 13, hy - 21, "L", hx + 23, hy - 33, "L", hx + 21, hy - 15, "Z")), "#eab39a"); });
          d.add(P(Q("M", hx - 20, hy - 1, "C", hx - 20, hy - 20, hx - 6, hy - 23, hx + 6, hy - 23, "C", hx + 17, hy - 22, hx + 24, hy - 12, hx + 25, hy - 3, "C", hx + 33, hy + 2, hx + 41, hy + 3, hx + 40, hy + 10, "C", hx + 36, hy + 19, hx + 16, hy + 20, hx + 4, hy + 19, "C", hx - 12, hy + 20, hx - 20, hy + 10, hx - 20, hy - 1, "Z")), c);
          d.patch(P(Q("M", hx - 14, hy + 6, "C", hx - 2, hy + 1, hx + 8, hy + 2, hx + 14, hy - 3, "C", hx + 24, hy + 2, hx + 38, hy + 2, hx + 40, hy + 9, "C", hx + 36, hy + 19, hx - 6, hy + 23, hx - 14, hy + 6, "Z")), cr);
          d.patch(El(hx - 1, hy - 13, 3.6, 2.4, -15), cr); d.patch(El(hx + 18, hy - 13, 3.4, 2.3, 15), cr);
          eyes(d, [hx, hy - 5, 4, 4.2], [hx + 19, hy - 5.5, 3.6, 4], o);
          muzzle(d, o, hx + 35, hy + 5, 4.8, .8, 0, "side");
        } };
    }
  };

  /* ======== 나머지 24견종: 체형 + 귀 + 꼬리 + 털 + 무늬 ======== */
  var BUILD = {   // [몸 중심x, 중심y, 길이, 높이, 다리위(뒤), 다리위(앞), 다리굵기, 머리x, 머리y, 뒷다리x, 앞다리x]
    mid:   [91, 103, 72, 36, 104, 107, 7.2, 133, 66, 66, 111],
    big:   [90, 100, 80, 43, 101, 106, 8.6, 135, 60, 62, 113],
    slim:  [92, 103, 64, 30, 101, 104, 5.6, 131, 64, 70, 111],
    small: [91, 114, 62, 33, 115, 117, 6.4, 129, 80, 70, 108],
    low:   [88, 127, 96, 33, 132, 135, 7.6, 137, 93, 52, 114],
    squat: [92, 116, 66, 43, 120, 122, 8.6, 129, 80, 68, 113],
    shorty:[90, 125, 68, 33, 128, 130, 7, 128, 92, 66, 108]
  };

  /* o: {b:체형, face:"side"|"round", m:주둥이길이, w,h:머리크기, c, far, line, light,
         ear:[종류, ...], tail:[종류, 색, 끝색], coat:"smooth"|"fluffy"|"curly"|"skirt", marks:{...}, dark:눈에 흰 테} */
  function make(o) {
    var B = BUILD[o.b], cx = B[0], cy = B[1], L = B[2], H = B[3], ht = B[4], ft = B[5], lw = B[6], hx = B[7], hy = B[8];
    var c = o.c, far = o.far || mix(c, "#5a3418", .16), line = o.line, lt = o.light || "#fff1dc", M = o.marks || {}, round = o.face === "round", side = !round;
    var w = o.w || (round ? 26 : 22), h = o.h || (round ? 25 : 23), m = o.m == null ? 17 : o.m;
    var mouthPt = side ? [hx + w + m - 7, hy + h * .52] : [hx + w * .42, hy + h * .62];
    var nk = [hx - 17, hy + h * .9];
    return {
      line: line, base: c, hx: hx, hy: hy, w: w, h: h, neck: nk, mouth: mouthPt, bb: o.coat === "skirt" ? 156 : cy + H * .5, sh: cx + 3, skirt: o.coat === "skirt",
      legs: { h: [B[9], ht], f: [B[10], ft], w: o.lw || (o.coat === "curly" ? lw + .6 : lw), c: M.legs || c, far: M.legs ? mix(M.legs, "#5a3418", .16) : far, sock: M.socks, sy: M.sockY, curly: o.coat === "curly" },
      tail: function (d) {
        var x = cx - L / 2 + 6, y = cy - H * .2, t = o.tail, rot = TAILS[t[0]](d, x, y, t[1] || c, t[2]);
        return [n1(x), n1(y), rot];
      },
      body: function (d) {
        var x0 = cx - L / 2, x1 = cx + L / 2;
        var neck = P(Q("M", cx + 8, cy - H * .2, "C", cx + 17, cy - H * .6, hx - 21, hy + 5, hx - 7, hy - 2, "L", hx + 15, hy + 13, "C", hx + 6, hy + 24, hx + 2, cy, hx - 3, cy + H * .38, "Z"));
        if (o.coat === "fluffy") { if (!d.nap) d.add(neck, c); d.add(Fl(cx - 1, cy + 1, L / 2 + 1, H / 2 + 4, 22, .12), c); d.add(Fl(cx + L * .32, cy - 2, H * .44, H * .6, 14, .18, .3), c);
          var rf = M.ruff || M.chest; if (rf) d.inside(d.shapes("body"), Fl(cx + L * .5, cy - H * .12, H * .46, H * .72, 13, .2), rf); }
        else if (o.coat === "curly") { d.add(Fl(hx - 14, cy - H * .36, 15, 20, 11, .18), c); d.add(Fl(cx, cy, L / 2 + 1, H / 2 + 3, 20, .13), c); }
        else if (o.coat === "skirt") {
          var s = "", k, n = 5, step = (L + 4) / n;
          for (k = 0; k < n; k++) { var a = x1 + 2 - k * step; s += Q("Q", a - step * .2, 146, a - step * .5, 157, "Q", a - step * .8, 147, a - step, 154); }
          if (!d.nap) d.add(neck, M.chest || c);
          d.add(P(Q("M", x0, cy - H * .2, "C", x0 + 4, cy - H * .75, cx, cy - H * .6, cx + L * .2, cy - H * .5, "C", x1, cy - H * .75, x1 + 8, cy, x1 + 4, cy + H * .5, "L", x1 + 2, 154) + s + Q("C", x0 - 7, 138, x0 - 5, cy + 4, x0, cy - H * .2, "Z")), c);
          d.mark(Q("M", cx - L * .25, cy + 2, "q", -4, 18, -2, 34, "M", cx, cy + 8, "q", -2, 16, 0, 30, "M", cx + L * .24, cy + 8, "q", 2, 14, 0, 28), 1.6, .4);
        } else { if (!d.nap) d.add(neck, c); d.add(torso(cx, cy, L, H), c); }
        var body = d.shapes("body");
        if (M.saddle) d.inside(body, P(Q("M", x0 - 8, cy + H * .1, "C", x0 + L * .18, cy + H * .16, cx + L * .12, cy + H * .18, cx + L * .3, cy - H * .28, "L", cx + L * .26, cy - H, "L", x0 - 8, cy - H, "Z")), M.saddle);
        if (M.chest && o.coat !== "fluffy") d.inside(body, El(x1 + 5, cy + H * .1, L * .2, H * .62, 18), M.chest);
        if (M.collar) d.inside(body, P(Q("M", hx - 26, hy + h * .35, "L", hx + 22, hy + h * .4, "L", hx + 24, hy + 80, "Q", hx - 4, hy + 52, hx - 26, hy + h * .35, "Z")), M.collar);
        if (M.belly) d.inside(body, El(cx + L * .08, cy + H * .55, L * .44, H * .2), M.belly);
      },
      head: function (d, p) {
        var E = o.ear, type = E[0], ec = E[1] || c, x = hx, y = hy;
        var skull;
        if (type === "point") pointed(d, x, y, w, h, E[2] || 18, ec, E[3] || "#eeb2a2", E[4] || 0);
        if (type === "fringe") {                // 파피용: 나비처럼 큰 털 귀
          [[-1, x - w * 1.05], [1, x + w * 1.1]].forEach(function (s) {
            var k = s[0], ex = s[1];
            d.add(P(Q("M", x + k * w * .3, y - h * .7, "C", ex - k * 6, y - h * 1.9, ex + k * 14, y - h * 1.85, ex + k * 14, y - h * 1.15, "Q", ex + k * 22, y - h * .9, ex + k * 13, y - h * .72, "Q", ex + k * 19, y - h * .35, ex + k * 8, y - h * .28, "Q", ex + k * 9, y + h * .18, ex - k * 4, y + h * .05, "L", x + k * w * .7, y, "Z")), ec);
            d.patch(El(ex + k * 1, y - h * .95, 7.5, 13, k * 34), "#eeb2a2", .85);
          });
        }
        if (o.afro) { d.add(Fl(x + 1, y - 2, w + 9, h + 7, 24, .11), c); }
        if (o.coat === "fluffy") { skull = side ? headSide(x, y, w, h, m) : headRound(x, y, w, h); d.add(Fl(x - w * .06, y + h * .04, w * 1.04, h * 1.02, 17, .13), M.cheekFur || c); }
        else if (o.coat === "curly") { skull = Fl(x, y, w, h, 17, .14); }
        else skull = side ? headSide(x, y, w, h, m) : headRound(x, y, w, h);
        d.add(skull, c);
        var clip = [skull];
        if (M.widow) {                          // 허스키: 이마는 회색, 볼과 주둥이는 흰색
          d.inside(clip, P(Q("M", x - w - 10, y - h - 10, "L", x - w - 10, y + h * .4, "C", x - w * .45, y + h * .25, x - w * .5, y - h * .6, x + w * .08, y - h * .36, "C", x + w * .3, y - h * .3, x + w * .34, y - h * .08, x + w * .46, y + h * .1, "C", x + w * .58, y - h * .08, x + w * .62, y - h * .34, x + w * .86, y - h * .38, "C", x + w * 1.12, y - h * .4, x + w + m * .5, y - h * .02, x + w + m + 10, y + h * .08, "L", x + w + m + 10, y - h - 10, "Z")), M.widow);
        }
        if (M.face) d.inside(clip, El(x + w * .4, y + h * .18, w * .78, h * .8), M.face);
        if (M.eyePatch) { d.inside(clip, El(x + w * (round ? -.3 : -.05), y - h * .15, w * .46, h * .5, -18), M.eyePatch); d.inside(clip, El(x + w * (round ? .86 : .98), y - h * .16, w * .4, h * .48, 18), M.eyePatch); }
        if (M.oneEye) d.inside(clip, El(x, y - h * .2, w * .48, h * .48), M.oneEye);
        if (M.blaze) { var bx = x + w * (round ? .28 : .46); d.inside(clip, P(Q("M", bx - 2, y - h - 6, "C", bx - 3, y - h * .4, bx - 2, y, bx - w * .38, y + h * .45, "L", bx + w * .5, y + h * .5, "C", bx + 7, y, bx + 4, y - h * .4, bx + 6, y - h - 6, "Z")), M.blaze); }
        if (M.cheek) d.inside(clip, P(Q("M", x - w * .75, y + h * .25, "C", x - w * .2, y + h * .05, x + w * .3, y + h * .1, x + w * .62, y - h * .12, "C", x + w + m * .4, y + h * .12, x + w + m + 6, y, x + w + m + 6, y + h * 1.4, "L", x - w * .6, y + h * 1.4, "Z")), M.cheek);
        if (M.muzzle) { if (side) d.inside(clip, El(x + w * .72 + m * .62, y + h * .55, m * .66 + w * .36, h * .45), M.muzzle); else d.inside(clip, El(x + w * .42, y + h * .5, w * (o.flat ? .62 : .48), h * (o.flat ? .46 : .38)), M.muzzle); }
        if (M.brow) { d.patch(El(x + (side ? 0 : -w * .2), y - h * .52, 3.6, 2.4, -15), M.brow); d.patch(El(x + w * (side ? .84 : .72), y - h * .54, 3.4, 2.3, 15), M.brow); }
        if (o.wrinkle) d.mark(Q("M", x + w * .12, y - h * .5, "q", w * .28, -4, w * .56, 0, "M", x + w * .2, y - h * .68, "q", w * .2, -3, w * .4, 0, "M", x + w * .05, y + h * .1, "q", w * .36, -7, w * .72, 0), 1.6, .45, o.wrinkle);
        if (type === "drop") drop(d, x, y, w, h, E[2] || h * .95, ec, E[3]);
        if (type === "fold") folded(d, x, y, w, h, ec, E[2]);
        if (o.coat === "curly") { d.patch(Fl(x + w * .4, y + h * .45, w * .55, h * .46, 11, .14), lt); }
        if (o.afro) d.add(Fl(x, y - h * .85, w * .7, h * .42, 12, .2), c);
        if (o.topknot) d.add(Fl(x, y - h * .9, w * .6, h * .4, 10, .2), o.topknot);
        var eY = side ? y - h * .2 : y - h * .06, es = o.eye || (side ? 4.2 : 4.9);
        var e1 = [x + (side ? 0 : -w * .18), eY, es, n1(es * 1.07)], e2 = [x + w * (side ? .84 : .74), eY - .6, n1(es * .92), es];
        if (o.tuft) {                           // 이마에서 눈 위로 내려오는 털
          d.patch(P(Q("M", x - w * .5, y - h * .7, "Q", x - w * .1, y - h * .9, x + w * .25, y - h * .72, "Q", x + w * .05, y - h * .45, x - w * .45, y - h * .28, "Z")), o.tuft);
          d.patch(P(Q("M", x + w * .34, y - h * .72, "Q", x + w * .7, y - h * .9, x + w * .98, y - h * .62, "Q", x + w, y - h * .42, x + w * 1.02, y - h * .3, "Q", x + w * .6, y - h * .45, x + w * .34, y - h * .72, "Z")), o.tuft);
        }
        eyes(d, e1, e2, p, { dark: o.dark, iris: o.iris });
        if (o.beard) {
          var bx0 = side ? x + w * .5 : x - w * .2, bx1 = side ? x + w + m + 1 : x + w * 1.02, by0 = y + h * (side ? .34 : .4);
          d.add(P(Q("M", bx0, by0, "Q", (bx0 + bx1) / 2, by0 - 5, bx1, by0, "Q", bx1 + 2, by0 + 16, bx1 - 6, by0 + 26, "Q", bx1 - 9, by0 + 19, (bx0 + bx1) / 2 + 2, by0 + 27, "Q", (bx0 + bx1) / 2 - 4, by0 + 18, bx0 + 3, by0 + 22, "Q", bx0 - 3, by0 + 10, bx0, by0, "Z")), o.beard);
        }
        if (side) muzzle(d, p, x + w + m - 5, y + h * .2, 4.8, .8, o.tongue == null ? 0 : o.tongue, "side");
        else muzzle(d, p, x + w * .42, y + h * (o.flat ? .24 : .34), o.flat ? 5.2 : 4.2, o.flat ? .9 : .72, o.tongue == null ? .75 : o.tongue);
        if (o.fang && p.tongue) d.raw('<path d="' + Q("M", x + w * .42 - 6, y + h * .24 + 9, "l", 2.4, -3.6, 1.8, 3.2, "z", "M", x + w * .42 + 6, y + h * .24 + 9, "l", -2.4, -3.6, -1.8, 3.2, "z") + '" fill="#fff"/>');
        if (o.bow) bow(d, x + w * .1, y - h * .98, o.bow[0], o.bow[1]);
      }
    };
  }

  var BL = "#453d3a", BLF = "#302a28", BLL = "#1f1a18", WT = "#fdfcf8", WTF = "#e4dfd4", WTL = "#a39a8c";
  var SPEC = {
    "비숑 프리제": { b: "small", face: "round", c: WT, far: WTF, line: WTL, light: "#f3efe6", coat: "curly", afro: true, ear: ["none"], tail: ["fan", WT], w: 25, h: 24 },
    "시츄": { b: "shorty", face: "round", flat: true, c: "#fbf6ec", far: "#e2d8c6", line: "#a08a6c", coat: "skirt", w: 28, h: 26, eye: 5.6, ear: ["drop", "#b9834f", 40, true], tail: ["fan", "#fbf6ec", "#c4915c"],
      marks: { eyePatch: "#c4915c", blaze: "#fbf6ec", muzzle: "#fffdf8", saddle: "#c4915c" }, bow: ["#5fb6d9", "#8fd2ea"], tongue: .7 },
    "요크셔테리어": { b: "shorty", face: "round", c: "#8b8791", far: "#6d6974", line: "#54433a", coat: "skirt", w: 24, h: 23, lw: 6, eye: 4.8, ear: ["point", "#c08a4a", 17, "#e0a58f"], tail: ["whip", "#77737d", 7],
      marks: { chest: "#d9a25e", face: "#d9a25e", blaze: "#efc98d", muzzle: "#efc98d" }, headColor: "#c99150", bow: ["#e2525f", "#f08089"] },
    "스피츠": { b: "mid", face: "side", m: 15, w: 22, h: 22, c: WT, far: WTF, line: WTL, coat: "fluffy", ear: ["point", WT, 19, "#f2c0b4"], tail: ["fan", WT], tongue: .9 },
    "말티푸": { b: "small", face: "round", c: "#f0d5a8", far: "#d9b887", line: "#a37c48", light: "#fbeed7", coat: "curly", w: 25, h: 24, eye: 5.2, ear: ["drop", "#dcb47c", 30, true], tail: ["puff"], topknot: "#fbe8c8" },
    "골든 리트리버": { b: "big", face: "side", m: 19, w: 23, h: 24, c: "#e8b661", far: "#cf9a48", line: "#95672a", ear: ["drop", "#d39a45", 30, true], tail: ["plume", "#eec173"], marks: { chest: "#f4d492", belly: "#f4d492" }, tongue: 1.1 },
    "닥스훈트": { b: "low", face: "side", m: 22, w: 20, h: 21, c: "#8a4e2b", far: "#6d3b1f", line: "#4a2712", ear: ["drop", "#6b3a1f", 34], tail: ["whip", null, 7], marks: { chest: "#a96a3c" }, lw: 7 },
    "시바견": { b: "mid", face: "side", m: 14, w: 23, h: 23, c: "#e08b3d", far: "#c2722c", line: "#8a4d1c", ear: ["point", "#e08b3d", 16, "#fbe0c4"], tail: ["curl", null, 13],
      marks: { cheek: "#fff1da", brow: "#fff1da", chest: "#fff1da", belly: "#fff1da", socks: "#fff1da" }, tongue: .8 },
    "비글": { b: "mid", face: "side", m: 17, w: 22, h: 22, c: "#d38a48", far: "#b26f33", line: "#7a4a22", ear: ["drop", "#9a5a2c", 34], tail: ["carrot", "#4a3a32"],
      marks: { saddle: "#453631", blaze: WH, muzzle: WH, chest: WH, belly: WH, legs: WH }, tongue: .9 },
    "미니어처 슈나우저": { b: "mid", face: "side", m: 18, w: 20, h: 22, c: "#8e9197", far: "#70737a", line: "#4c4e54", ear: ["fold", "#72757b"], tail: ["carrot"], beard: "#e9e8e4", tuft: "#e9e8e4",
      marks: { chest: "#d8d7d3", belly: "#d8d7d3", socks: "#d8d7d3", sockY: 138 } },
    "래브라도 리트리버": { b: "big", face: "side", m: 19, w: 23, h: 24, c: "#ecd6a6", far: "#d3ba87", line: "#97794a", ear: ["drop", "#dcc089", 26], tail: ["otter"], marks: { chest: "#f6e8c6" }, tongue: 1.1 },
    "프렌치 불도그": { b: "squat", face: "round", flat: true, c: "#cfb498", far: "#b29678", line: "#73583f", w: 29, h: 26, eye: 5.4, ear: ["point", "#b89a7c", 20, "#e8a89c", 6], tail: ["stub"],
      marks: { muzzle: "#6f5a4b", chest: "#f4e9da" }, wrinkle: "#6f5a4b", tongue: .9 },
    "퍼그": { b: "squat", face: "round", flat: true, c: "#e8cc98", far: "#cfae78", line: "#7a5c36", w: 28, h: 26, eye: 6, ear: ["fold", "#4a3d36"], tail: ["curl", null, 9],
      marks: { muzzle: "#4a3d36", eyePatch: "#8a6c4c" }, wrinkle: "#5a4230", tongue: .8 },
    "코카스파니엘": { b: "small", face: "side", m: 15, w: 22, h: 23, c: "#dc9c52", far: "#bd7f39", line: "#87531f", ear: ["drop", "#bd7a34", 48, true], tail: ["stub"], marks: { chest: "#ecba78", belly: "#ecba78" }, topknot: "#e9b06b", lw: 7.4, tongue: .9 },
    "미니어처 핀셔": { b: "slim", face: "side", m: 15, w: 19, h: 21, c: BL, far: BLF, line: BLL, dark: true, ear: ["point", BL, 24, "#b98274", 3], tail: ["whip", null, 5],
      marks: { muzzle: "#c4844c", brow: "#c4844c", chest: "#c4844c", socks: "#c4844c", sockY: 142 } },
    "보더콜리": { b: "mid", face: "side", m: 18, w: 22, h: 22, c: BL, far: BLF, line: BLL, dark: true, coat: "fluffy", ear: ["fold", BL, BLF], tail: ["plume", BL, WH],
      marks: { blaze: WH, muzzle: WH, ruff: WH, socks: WH, sockY: 136 }, tongue: 1 },
    "사모예드": { b: "big", face: "side", m: 14, w: 25, h: 24, c: WT, far: WTF, line: WTL, coat: "fluffy", ear: ["point", WT, 14, "#f2c0b4", 2], tail: ["fan", WT], tongue: 1.1 },
    "파피용": { b: "slim", face: "round", c: WT, far: WTF, line: "#8f7662", w: 23, h: 22, lw: 5.2, eye: 4.8, ear: ["fringe", "#a75f31"], tail: ["fan", WT, "#b97444"],
      marks: { eyePatch: "#a75f31", blaze: WT, muzzle: WT, saddle: "#b97444" } },
    "페키니즈": { b: "shorty", face: "round", flat: true, c: "#e2b470", far: "#c69753", line: "#86602c", coat: "skirt", w: 30, h: 24, eye: 5.6, ear: ["drop", "#6d5138", 34, true], tail: ["fan", "#eccb92"],
      marks: { muzzle: "#4f3d2f", eyePatch: "#8a6a45", chest: "#f2d9a8" }, wrinkle: "#3d2e22", tongue: .7 },
    "화이트 테리어": { b: "shorty", face: "round", c: WT, far: WTF, line: WTL, coat: "fluffy", w: 25, h: 23, eye: 4.6, ear: ["point", WT, 16, "#f2b9ae", 1], tail: ["carrot"], tongue: .85 },
    "셰틀랜드 쉽독": { b: "small", face: "side", m: 19, w: 20, h: 21, c: "#d08a43", far: "#b17030", line: "#7d4b1c", coat: "fluffy", ear: ["fold", "#d08a43", "#8a5527"], tail: ["plume", "#c57f3a", WH],
      marks: { blaze: WH, muzzle: WH, ruff: WH, socks: WH, sockY: 140 } },
    "시베리안 허스키": { b: "big", face: "side", m: 17, w: 23, h: 24, c: "#f6f5f2", far: "#d9d7d1", line: "#55585f", ear: ["point", "#737983", 19, "#e9d2cc"], tail: ["bushy", "#737983", "#f6f5f2"], iris: "#58a9dc",
      marks: { widow: "#737983", saddle: "#737983", brow: "#f6f5f2" } },
    "풍산개": { b: "big", face: "side", m: 17, w: 23, h: 23, c: "#f7f2e4", far: "#ddd4bd", line: "#98896a", ear: ["point", "#f7f2e4", 17, "#eeb6a4"], tail: ["curl", null, 15], marks: { chest: "#fffcf4" } }
  };

  function mixSpec(m) {                          // 믹스견: 색·귀·무늬가 제각각
    var C = [["#d9a86c", "#fff1dc", "#a9713f", "#865a30"], ["#f1e2c4", "#ffffff", "#c9a877", "#96794c"], ["#8d5f40", "#e8d3b8", "#63402a", "#4a2f1d"], [BL, "#d9a86c", BLF, BLL], ["#b4b5ba", "#f4f4f5", "#80838a", "#5d6066"]][m[0] % 5];
    var mark = ["", "blaze", "eye", "cheek"][m[2] % 4], M = { chest: C[1] };
    if (mark === "blaze") { M.blaze = C[1]; M.muzzle = C[1]; M.socks = C[1]; }
    if (mark === "eye") { M.oneEye = C[2]; M.muzzle = C[1]; }
    if (mark === "cheek") { M.cheek = C[1]; M.brow = C[1]; M.socks = C[1]; }
    return { b: "mid", face: "side", m: 16, w: 22, h: 23, c: C[0], line: C[3], dark: m[0] % 5 === 3, ear: m[1] ? ["point", C[0], 17, "#eab39a"] : ["drop", C[2], 26], tail: m[1] ? ["curl"] : ["carrot"], marks: M, tongue: .8 };
  }
  function breed(name, mixv) {
    if (CUSTOM[name]) return CUSTOM[name]();
    var o = SPEC[name] || mixSpec(mixv || [0, 1, 1]);
    var S = make(o);
    if (o.headColor) { var head = S.head; var o2 = {}; for (var k in o) o2[k] = o[k]; o2.c = o.headColor; o2.coat = "smooth"; head = make(o2).head; S.head = head; }
    return S;
  }

  /* ======== 조립 ========
     opt: { pose:"stand"|"nap"|"head", eyes:"open"|"shut"|"happy", tongue:true, collar:true, baby:0~1(머리 크게) }
     반환: { html, mouth:[x,y], head:{x,y,r}, sh:몸 중심 x } */
  window.dogArt = function (name, mixv, opt) {
    opt = opt || {};
    var S = breed(name, mixv), d = Canvas(S.line), pose = opt.pose || "stand", nap = pose === "nap", lie = pose === "lie", down = nap || lie;      // nap: 자는 모습, lie: 눈 뜨고 엎드린 모습
    d.nap = nap;
    var hungry = opt.hunger || 0, sad = hungry >= 1 && !nap; d.sad = sad;      // 배고픔 1: 처진 귀·꼬리, 2: 홀쭉한 배, 3: 갈비뼈
    var o = { eyes: opt.eyes || (nap ? "shut" : "open"), tongue: opt.tongue !== false && !nap && !hungry };
    var hs = 1 + .17 * (opt.baby || 0), px = S.neck[0], py = S.neck[1];
    var headBottom = py + (S.hy + S.h - py) * hs, dyB = down ? Math.max(0, 156 - S.bb) : 0, dyH = nap ? Math.max(0, 153 - headBottom) : lie ? Math.min(dyB, Math.max(0, 153 - headBottom)) : sad ? 4 : 0, dxH = nap ? 2 : 0;
    var headT = "translate(" + n1(dxH) + " " + n1(dyH) + ") translate(" + px + " " + py + ") scale(" + hs.toFixed(3) + ") translate(" + -px + " " + -py + ")";
    var at = function (p) { return [dxH + px + (p[0] - px) * hs, dyH + py + (p[1] - py) * hs]; };
    var hc = at([S.hx + S.w * .12, S.hy]), res = { mouth: at(S.mouth), head: { x: hc[0], y: hc[1], r: S.w * 1.12 * hs }, sh: S.sh };

    d.part("head"); S.head(d, o);
    var shapesHead = d.shapes("head");
    if (pose === "head") { res.html = d.defs() + d.out("head", 0, [px, py], headT) + d.out("head", 1, [px, py], headT); return res; }

    d.part("tail"); var T = S.tail(d);
    d.part("body"); S.body(d);
    var body = d.shapes("body");
    if (!nap) {
      d.inside(body, El(S.hx - 3, S.hy + S.h * .93, S.w * .9, 5.5), "#5a2e0c", .15, "pup-chin");
      if (opt.collar) {
        var cy0 = S.hy + S.h * .62, x0 = S.hx - S.w * 1.05;
        d.inside(body, '<path d="' + Q("M", x0, cy0 - 6, "Q", S.hx - 8, cy0 + 20, S.hx + S.w * .8, cy0 + 9) + '" fill="none" stroke="#e0533d" stroke-width="5.5" stroke-linecap="round"/>', null, null, "pup-collar");
        d.raw('<circle cx="' + n1(S.hx - 5) + '" cy="' + n1(cy0 + 16) + '" r="3.8" fill="#f3c23c" stroke="#b98a1c" stroke-width="1"/>');
      }
      if (hungry >= 3) {
        var rx = S.sh - 14, ry = (S.neck[1] + S.legs.h[1]) / 2 + 3, ribs = "", light = "";
        for (var ri = 0; ri < 4; ri++) { ribs += Q("M", rx + ri * 8, ry - 9, "q", -6, 9, -1, 19); light += Q("M", rx + ri * 8 + 2.2, ry - 9, "q", -6, 9, -1, 19); }
        d.inside(body, '<path d="' + light + '" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/><path d="' + ribs + '" fill="none" stroke="' + S.line + '" stroke-width="1.9" stroke-linecap="round" opacity=".75"/>');
      }
      if (!lie) legs(d, S.legs);
    }
    if (down) {                                  // 엎드리기: 접은 뒷다리 (+ 자면 턱을 괸 앞발, 깨어 있으면 앞으로 뻗은 앞발)
      var L = S.legs, hipx = L.h[0] + 4, w = L.w, paw = L.sock || L.c, chin = at([S.hx + S.w * .2, S.hy + S.h * .86]);
      d.part("near");
      if (!S.skirt) {
        d.add(El(hipx + 2, 141, w * 2.3, w * 2.2), L.c);
        d.mark(Q("M", hipx - w * 1.6, 135, "C", hipx + w * .6, 124, hipx + w * 2.6, 134, hipx + w * 1.8, 150), 1.4, .45);
      }
      d.add(El(hipx + w * 2.1, 153, w * 1.8, 4.6), paw);
      if (lie) { var fx = L.f[0]; d.add(El(fx + 13, 152, w * 2.5, 4.8), L.far); d.add(El(fx + 18, 154, w * 2.6, 4.8), paw); }
    }

    var wrapB = down ? "translate(0 " + n1(dyB) + ")" : hungry >= 2 ? "translate(0 " + (py - 4) + ") scale(1 .68) translate(0 " + (4 - py) + ")" : "", piv = [T[0], T[1]];
    var tailT = down ? "translate(0 " + n1(Math.min(dyB, 158 - T[1] - 6)) + ") rotate(" + T[2] + " " + T[0] + " " + T[1] + ")" : sad ? "rotate(" + n1(T[2] * .75) + " " + T[0] + " " + T[1] + ")" : "";
    var html = d.defs();
    if (!nap) {
      var parts = [["tail", piv, tailT], ["far"], ["body", null, wrapB], ["near"]];
      if (lie) parts.splice(1, 1);
      parts.forEach(function (p) { html += d.out(p[0], 0, p[1], p[2]); });
      html += d.out("head", 0, [px, py], headT);
      parts.forEach(function (p) { html += d.out(p[0], 1, p[1], p[2]); });
      html += '<g class="pup-rim">' + d.out("head", 0, [px, py], headT) + "</g>";   // 먹을 때만 보이는 머리 테두리
      html += d.out("head", 1, [px, py], headT);
    } else {
      html += d.out("tail", 0, piv, tailT) + d.out("body", 0, null, wrapB) + d.out("tail", 1, piv, tailT) + d.out("body", 1, null, wrapB) + d.out("near", 0) + d.out("near", 1);
      var pw = Canvas(S.line), L2 = S.legs, pc = L2.sock || L2.c, ch = at([S.hx + S.w * .3, S.hy + S.h * .9]);
      pw.part("near"); pw.add(El(ch[0] - 7, 152.5, L2.w * 1.9, 5), pc); pw.add(El(ch[0] + 17, 153.5, L2.w * 1.6, 4.6), pc);
      var fid = "f" + (++seq);
      html += '<defs><clipPath id="' + fid + '"><rect x="-40" y="-80" width="300" height="237.5"/></clipPath></defs><g clip-path="url(#' + fid + ')">' + d.out("head", 0, [px, py], headT) + d.out("head", 1, [px, py], headT) + "</g>" + pw.defs() + pw.out("near", 0) + pw.out("near", 1);
    }
    res.html = html;
    return res;
  };
  window.dogArtNames = Object.keys(CUSTOM).concat(Object.keys(SPEC), ["믹스견"]);
})();
