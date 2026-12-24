/* 들판의 계절과 날씨. 날짜가 흐르면 풀의 색·양·키가 서서히 바뀌고, 철마다 다른 꽃이 핀다. */
(function () {
  "use strict";
  /* [1월 1일부터의 날, 풀색, 풀의 양(0~1), 풀의 키] — 사이 날짜는 이어서 계산 */
  var KEYS = [[1, "#b3a46c", .26, .8], [50, "#b0a468", .24, .8], [74, "#a6b76a", .4, .85], [100, "#93c764", .6, 1], [135, "#79c057", .85, 1.15], [182, "#55a849", 1, 1.35], [232, "#4f9f43", 1, 1.4], [263, "#86ab4a", .85, 1.2], [293, "#bda84f", .65, 1.05], [324, "#b99e5a", .42, .9], [345, "#b5a56a", .3, .8], [367, "#b3a46c", .26, .8]];
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function blend(a, b, t) { var x = hex(a), y = hex(b); return "#" + x.map(function (v, i) { return ("0" + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(""); }
  function season(d) {
    var i = 0; while (i < KEYS.length - 2 && d >= KEYS[i + 1][0]) i++;
    var a = KEYS[i], b = KEYS[i + 1], t = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0])));
    return { grass: blend(a[1], b[1], t), dens: a[2] + (b[2] - a[2]) * t, tall: a[3] + (b[3] - a[3]) * t };
  }
  /* 무성한 풀포기의 양: 겨울 0 → 봄에 늘어 → 여름 1 → 가을에 줄어든다 */
  var LUSH = [[1, 0], [55, 0], [82, .25], [105, .6], [135, .85], [175, 1], [235, 1], [265, .65], [295, .35], [325, .1], [345, 0], [367, 0]];
  function lush(d) { var i = 0; while (i < LUSH.length - 2 && d >= LUSH[i + 1][0]) i++; var a = LUSH[i], b = LUSH[i + 1]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0]))); }
  function doy(t) { var k = new Date((t || Date.now()) + 9 * 36e5); return Math.floor((Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) - Date.UTC(k.getUTCFullYear(), 0, 0)) / 864e5); }
  /* 피는 시기 [시작, 끝] (1월 1일부터의 날). 처음과 끝 열흘은 조금만 핀다 */
  var WHEN = { forsythia: [70, 112], azalea: [82, 122], petals: [90, 114], dandelion: [88, 155], daisy: [118, 185], hydrangea: [160, 210], sunflower: [182, 250], cosmos: [240, 305], reed: [244, 340], leaves: [288, 345], butterfly: [92, 270], firefly: [165, 245] };
  function amount(k, d) { var w = WHEN[k]; if (d < w[0] || d > w[1]) return 0; return Math.min(1, .25 + (d - w[0]) / 14, .25 + (w[1] - d) / 14); }

  function make(W, H) {
    var R = function (a, b) { return a + Math.random() * (b - a); }, n = function (per, min) { return Math.max(min || 3, Math.round(W / per)); };
    var list = function (count, f) { var a = []; for (var i = 0; i < count; i++) a.push(f(i)); return a; };
    var spread = function (count, y0, y1) { return list(count, function (i) { return { x: (i + R(.15, .85)) * W / count, y: R(H * y0, H * y1), s: R(.8, 1.2), p: R(0, 6.3), c: i }; }).sort(function () { return Math.random() - .5; }); };
    var front = H - 6;
    var tufts = list(Math.round(W / 5.5), function () { return { x: R(0, W), y: R(H * .775, H + 3), h: R(13, 24), p: R(0, 6.3), rank: Math.random(), c: Math.floor(R(0, 3)), lean: list(6, function () { return R(-.18, .18); }) }; }).sort(function (a, b) { return a.y - b.y; });
    var reed = function (x, y, h) { return { x: x, y: y, h: h, p: R(0, 6.3), c: Math.floor(R(0, 3)), leaf: R(-1, 1) }; };
    var reeds = list(Math.round(W / 6), function (i) { var x = R(0, W); return reed(x, R(H * .775, H * .815), R(19, 29) + 7 * Math.sin(x * .021)); })            // 뒤쪽에 이어지는 갈대밭
      .concat(list(Math.round(W / 14), function () { return reed(Math.pow(Math.random(), 1.4) * W * .2, R(H * .82, H * .95), R(46, 76)); }))     // 양옆의 키 큰 갈대 무리
      .concat(list(Math.round(W / 16), function () { return reed(W - Math.pow(Math.random(), 1.4) * W * .17, R(H * .82, H * .95), R(46, 76)); }))
      .sort(function (a, b) { return a.y - b.y; });
    return {
      tufts: tufts, reeds: reeds,
      blades: list(Math.round(W / 1.7), function () { return { x: R(0, W), y: R(H * .76, H), h: R(5, 13), p: R(0, 6.3), dark: Math.random() < .35 }; }),
      forsythia: spread(n(200), .775, .815), azalea: spread(n(230), .78, .825), dandelion: spread(n(34), .81, front / H), daisy: spread(n(30), .81, front / H),
      hydrangea: spread(n(190), .785, .825), sunflower: spread(n(95), .775, .805), cosmos: spread(n(30), .775, .87), leaves: spread(n(14), .78, 1), petals: spread(n(22), 0, 1), butterfly: spread(3, .55, .78), firefly: spread(n(60), .6, .92),
      puddles: spread(n(210), .83, front / H), mounds: spread(n(120), .79, front / H), frost: spread(n(8), .77, 1)
    };
  }

  /* o: { W, H, t, day, type, tw, sway, temp, dim(색) } */
  /* 땅의 풀·꽃은 1초에 20번만 새로 그려 두고 옮겨 붙인다(느린 컴퓨터에서도 부드럽게). 흩날리는 것만 매번 그린다 */
  function draw(cx, g, o) {
    var pen = null, t = o.t, W = o.W, H = o.H, d = o.day, dim = o.dim, type = o.type, S = season(d);
    var snow = type === "snow", rain = type === "rain" || type === "thunder" || type === "sleet", grass = snow ? "#e8eef4" : rain ? blend(S.grass, "#2f4a44", .22) : S.grass;
    var bend = function (p, h) { return Math.sin(t * (1 + o.sway * .18) + p) * o.sway * h / 14; };
    var dot = function (x, y, r, c) { pen.fillStyle = dim(c); pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill(); };
    var oval = function (x, y, rx, ry, rot, c) { pen.fillStyle = dim(c); pen.beginPath(); pen.ellipse(x, y, rx, ry, rot, 0, 7); pen.fill(); };
    var flower = function (x, y, n, r, pc, cc) { for (var i = 0; i < n; i++) { var a = i * 6.283 / n; oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .85, r * .5, a, pc); } dot(x, y, r * .55, cc); };
    var stem = function (x, y, tx, ty, w, c) { pen.strokeStyle = dim(c); pen.lineWidth = w; pen.beginPath(); pen.moveTo(x, y); pen.quadraticCurveTo(x, (y + ty) / 2, tx, ty); pen.stroke(); };
    var some = function (k, arr) { return arr.slice(0, Math.round(arr.length * amount(k, d))); };
    function ground() {

    if (rain) g.puddles.forEach(function (p) {      // 비: 물웅덩이와 동심원
      oval(p.x, p.y, 26 * p.s, 5 * p.s, 0, "#7f9db8"); oval(p.x - 6 * p.s, p.y - 1, 11 * p.s, 2 * p.s, 0, "#b9d2e6");
      var k = (t * .9 + p.p) % 1; pen.globalAlpha = 1 - k; pen.strokeStyle = dim("#e4f1fb"); pen.lineWidth = 1; pen.beginPath(); pen.ellipse(p.x + 8 * Math.sin(p.p), p.y, 3 + 18 * k * p.s, 1 + 4 * k, 0, 0, 7); pen.stroke(); pen.globalAlpha = 1;
    });
    if (snow) g.mounds.forEach(function (p) { oval(p.x, p.y + 2, 34 * p.s, 8 * p.s, 0, "#d3dde8"); oval(p.x - 3, p.y, 30 * p.s, 7 * p.s, 0, "#fbfdff"); });

    // 풀: 진한 것과 옅은 것 두 겹
    var count = Math.round(g.blades.length * (snow ? Math.min(.22, S.dens) : S.dens));
    [false, true].forEach(function (dark) {
      pen.lineWidth = 1.4; pen.strokeStyle = dim(snow ? "#9fb0c0" : blend(grass, "#2f5d33", dark ? .55 : .3)); pen.beginPath();
      for (var i = 0; i < count; i++) { var b = g.blades[i]; if (b.dark !== dark) continue; var h = b.h * S.tall, dx = bend(b.p + b.x * .02, 14) * 1.1; pen.moveTo(b.x, b.y); pen.quadraticCurveTo(b.x + dx * .3, b.y - h * .6, b.x + dx, b.y - h); }
      pen.stroke();
    });
    // 풀포기: 봄·여름에 빽빽해지고 바람결을 따라 물결친다
    var L = snow ? 0 : lush(d), shade = [blend(grass, "#1f4d25", .42), blend(grass, "#2f6b2c", .2), blend(grass, "#eaffa8", .28)];
    if (L > 0) for (var row = 0; row < 4; row++) {
      var y0 = H * (.775 + .058 * row), y1 = row === 3 ? H + 9 : H * (.775 + .058 * (row + 1));
      shade.forEach(function (col, ci) {
        pen.fillStyle = dim(col); pen.beginPath();
        g.tufts.forEach(function (p) {
          if (p.c !== ci || p.y < y0 || p.y >= y1 || p.rank >= L) return;
          var h = p.h * (.75 + .55 * (p.y - H * .775) / (H * .225)) * (.6 + .6 * L), dx = bend(p.p + p.x * .018, 16) * 1.3;
          for (var k = 0; k < 6; k++) {
            var side = k - 2.5, bx = p.x + side * 1.7, tx = p.x + side * h * .2 + p.lean[k] * h + dx, ty = p.y - h * (1 - Math.abs(side) * .13);
            pen.moveTo(bx - 1.7, p.y); pen.quadraticCurveTo(bx + (tx - bx) * .15 - 1, p.y - h * .65, tx, ty); pen.quadraticCurveTo(bx + (tx - bx) * .2 + 1.6, p.y - h * .55, bx + 1.7, p.y);
          }
        });
        pen.fill();
      });
    }
    if (snow) { for (var i = 0; i < count; i += 3) { var b = g.blades[i]; dot(b.x + bend(b.p + b.x * .02, 14), b.y - b.h * S.tall, 1.6, "#ffffff"); } return; }

    some("forsythia", g.forsythia).forEach(function (p) {
      [-18, -9, 0, 10, 19].forEach(function (a, i) {
        var tx = p.x + a * p.s * 1.3 + bend(p.p + i, 6), ty = p.y - (24 - Math.abs(a) * .45) * p.s; stem(p.x, p.y, tx, ty, 1.3, "#6d5a2e");
        for (var j = 1; j <= 4; j++) flower(p.x + (tx - p.x) * j / 4, p.y + (ty - p.y) * j / 4 - (j < 4 ? 2 : 0), 4, 2.3 * p.s, "#ffd92e", "#f2a900");
      });
    });
    some("azalea", g.azalea).forEach(function (p) {
      oval(p.x, p.y - 7 * p.s, 17 * p.s, 9 * p.s, 0, "#5d8a4a");
      [[-12, -8], [-4, -15], [7, -13], [13, -6], [0, -6]].forEach(function (a) { flower(p.x + a[0] * p.s, p.y + a[1] * p.s, 5, 3 * p.s, "#f06fa4", "#b8356e"); });
    });
    some("hydrangea", g.hydrangea).forEach(function (p) {
      oval(p.x - 12 * p.s, p.y - 4, 10 * p.s, 5 * p.s, -.4, "#2f7a3f"); oval(p.x + 12 * p.s, p.y - 4, 10 * p.s, 5 * p.s, .4, "#2f7a3f");
      var c = ["#7f9ff0", "#a98ae0", "#6fb6e8"][p.c % 3];
      for (var i = 0; i < 16; i++) { var a = i * 2.4, r = Math.sqrt(i) * 3 * p.s; flower(p.x + Math.cos(a) * r, p.y - 13 * p.s + Math.sin(a) * r * .72, 4, 2 * p.s, c, "#eef2ff"); }
    });
    some("sunflower", g.sunflower).forEach(function (p) {
      var h = 36 * p.s, x = p.x + bend(p.p, 8), y = p.y - h + (rain ? 4 : 0); stem(p.x, p.y, x, y, 2.6, "#3e7d2e");
      oval(p.x - 6, p.y - h * .45, 7, 3, .5, "#4a9136"); oval(p.x + 6, p.y - h * .6, 7, 3, -.5, "#4a9136"); flower(x, y, 12, 6 * p.s, "#ffcb1f", "#6b3d12");
    });
    var ra = amount("reed", d);
    if (ra > 0) {                                  // 가을 갈대밭: 줄기와 잎, 한쪽으로 고개 숙인 이삭
      var reeds = g.reeds.filter(function (p, i) { return (i * 7 % 20) / 20 < ra; }), tips = reeds.map(function (p) { var h = p.h * (rain ? .94 : 1), dx = bend(p.p + p.x * .012, 34) * 1.2; return { x: p.x + dx + 3, y: p.y - h, h: h }; });
      pen.lineCap = "round";
      ["#8f7338", "#a98d4c", "#bfa662"].forEach(function (col, ci) {
        pen.strokeStyle = dim(col); pen.lineWidth = 1.5; pen.beginPath();
        reeds.forEach(function (p, i) {
          if (p.c !== ci) return; var q = tips[i];
          pen.moveTo(p.x, p.y); pen.quadraticCurveTo(p.x, p.y - q.h * .55, q.x, q.y);
          pen.moveTo(p.x, p.y - q.h * .25); pen.quadraticCurveTo(p.x + p.leaf * 5, p.y - q.h * .6, p.x + p.leaf * q.h * .3 + (q.x - p.x) * .5, p.y - q.h * .55);
        });
        pen.stroke();
      });
      ["#8b6552", "#a9826a", "#c9ab8e"].forEach(function (col, ci) {
        pen.strokeStyle = dim(col); pen.lineWidth = 2.1; pen.beginPath();
        reeds.forEach(function (p, i) {
          if (p.c !== ci) return; var q = tips[i], s = Math.max(.6, Math.min(1.15, q.h / 48));
          for (var k = 0; k < 5; k++) { var y = q.y + k * 2.6 * s; pen.moveTo(q.x - k * .6, y); pen.quadraticCurveTo(q.x + 7 * s, y - 2 * s, q.x + (10 - k) * s + bend(p.p + k, 8), y + (4 + k) * s); }
          pen.moveTo(q.x, q.y); pen.quadraticCurveTo(q.x + 3, q.y - 5 * s, q.x + 8 * s, q.y - 3 * s);
        });
        pen.stroke();
      });
      pen.lineCap = "butt";
    }
    some("cosmos", g.cosmos).forEach(function (p) {
      var h = (15 + (p.c % 4) * 5) * p.s, x = p.x + bend(p.p, 14), y = p.y - h + (rain ? 3 : 0); stem(p.x, p.y, x, y, 1.1, "#4f7d3a");
      flower(x, y, 8, 3.8 * p.s, ["#f58ab0", "#ffffff", "#d9559a", "#ffb3c8"][p.c % 4], "#f4c21f");
    });
    some("daisy", g.daisy).forEach(function (p) { var x = p.x + bend(p.p, 5), y = p.y - (7 + 9 * lush(d)) * p.s; stem(p.x, p.y, x, y, 1, "#4f7d3a"); flower(x, y, 7, 2.7 * p.s, "#ffffff", "#f4c21f"); });
    some("dandelion", g.dandelion).forEach(function (p) {
      var x = p.x + bend(p.p, 6), y = p.y - (8 + 8 * lush(d)) * p.s; stem(p.x, p.y, x, y, 1, "#5d8a3a");
      if (d > 120 && p.c % 4 === 0) { pen.globalAlpha = .75; dot(x, y, 4.2 * p.s, "#ffffff"); pen.globalAlpha = 1; } else flower(x, y, 10, 2.4 * p.s, "#ffd21f", "#f0a500");
    });
    some("leaves", g.leaves).forEach(function (p) { oval(p.x, p.y, 4.6 * p.s, 2.6 * p.s, p.p, ["#d8742c", "#b4492a", "#e0a32e", "#9a6a2e"][p.c % 4]); });
    if (o.temp != null && o.temp <= 0 && !rain) g.frost.forEach(function (p) { pen.globalAlpha = .45 + .45 * Math.sin(t * 2 + p.p); dot(p.x, p.y, 1.3 * p.s, "#eef8ff"); }); pen.globalAlpha = 1;      // 영하: 서리

    }
    var scale = cx.canvas.width / W, key = [d, type, Math.round(o.tw * 20), o.temp != null && o.temp <= 0, cx.canvas.width].join();
    if (!g.layer) g.layer = document.createElement("canvas");
    if (key !== g.key || t - g.at > .05 || t < g.at) {
      g.key = key; g.at = t; g.layer.width = cx.canvas.width; g.layer.height = cx.canvas.height; pen = g.layer.getContext("2d"); pen.setTransform(scale, 0, 0, scale, 0, 0); ground();
    }
    cx.drawImage(g.layer, 0, 0, W, H); pen = cx;
    if (snow) return;
    // 흩날리는 것들
    some("petals", g.petals).forEach(function (p) { var y = (p.y + t * 22 * p.s) % H, x = (p.x + Math.sin(t * .8 + p.p) * 24 + t * (6 + o.sway * 5)) % W; oval(x, y, 3.2 * p.s, 2 * p.s, t + p.p, "#ffd0e0"); });
    some("leaves", g.leaves).slice(0, 10).forEach(function (p) { var y = (p.x * .7 + t * 26 * p.s) % H, x = (p.x * 1.7 + Math.sin(t + p.p) * 30 + t * o.sway * 6) % W; oval(x, y, 4 * p.s, 2.3 * p.s, t * 2 + p.p, ["#d8742c", "#b4492a", "#e0a32e"][p.c % 3]); });
    if (!rain && type !== "fog" && o.tw > .6) some("butterfly", g.butterfly).forEach(function (p, i) {
      var x = (p.x + Math.sin(t * .23 + p.p) * W * .14 + W) % W, y = p.y + Math.sin(t * 1.3 + p.p) * 16, w = 2 + 4 * Math.abs(Math.sin(t * 9 + p.p)), c = ["#ffe34d", "#ffffff", "#ff9d5c"][i % 3];
      oval(x - w * .8, y - 2, w, 4.4, -.5, c); oval(x + w * .8, y - 2, w, 4.4, .5, c); oval(x, y, 1.2, 4, 0, "#4a3426");
    });
    if (!rain && o.tw < .4) some("firefly", g.firefly).forEach(function (p) {
      var x = p.x + Math.sin(t * .4 + p.p) * 30, y = p.y + Math.cos(t * .55 + p.p * 2) * 18, a = Math.max(0, Math.sin(t * 1.6 + p.p * 3));
      pen.globalAlpha = a * .35; pen.fillStyle = "#e8ff8a"; pen.beginPath(); pen.arc(x, y, 6, 0, 7); pen.fill(); pen.globalAlpha = a; pen.beginPath(); pen.arc(x, y, 1.8, 0, 7); pen.fill(); pen.globalAlpha = 1;
    });
    }
  window.fieldArt = { lush: lush, season: season, doy: doy, make: make, draw: draw, amount: amount };
})();
