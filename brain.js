/* 강아지의 성격 · 체력 · 말투. 외부 AI 없이 이 브라우저 안의 규칙으로만 동작한다.
   사용 기록(많이 본 지역·기능 등)은 이 브라우저에만 저장된다. */
(function () {
  var KEY = "pup-brain-v1";
  function kstDay(t) { return new Date((t || Date.now()) + 9 * 36e5).toISOString().slice(0, 10); }
  var B = null; try { B = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!B) B = { e: null, at: Date.now(), rest: false, n: {}, reg: {}, days: [], today: "", acts: 0 };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(B)); } catch (e) {} }

  /* 견종별 [체력, 성격] — 게임용 설정값 */
  var BREED = { "믹스견": [100, "씩씩"], "말티즈": [70, "애교"], "푸들": [95, "똑똑"], "포메라니안": [70, "활발"], "비숑 프리제": [85, "명랑"], "시츄": [60, "느긋"], "진돗개": [130, "의젓"], "요크셔테리어": [75, "당돌"], "치와와": [60, "당돌"], "스피츠": [90, "활발"], "말티푸": [80, "애교"], "골든 리트리버": [135, "다정"], "웰시코기": [120, "명랑"], "닥스훈트": [85, "호기심"], "시바견": [100, "도도"], "비글": [130, "장난꾸러기"], "미니어처 슈나우저": [100, "똑똑"], "래브라도 리트리버": [140, "먹보"], "프렌치 불도그": [60, "느긋"], "퍼그": [55, "먹보"], "코카스파니엘": [110, "다정"], "미니어처 핀셔": [105, "당돌"], "보더콜리": [160, "똑똑"], "사모예드": [125, "다정"], "파피용": [90, "똑똑"], "페키니즈": [55, "도도"], "화이트 테리어": [95, "장난꾸러기"], "셰틀랜드 쉽독": [110, "소심"], "시베리안 허스키": [160, "장난꾸러기"], "풍산개": [135, "의젓"] };
  function who() { var b = window.pupApi && window.pupApi.name() ? window.pupApi.body() : null; var v = BREED[b && b.breed] || [100, "씩씩"]; return { stamina: v[0], temper: v[1], max: Math.round(v[0] * (b && b.stage === "아기" ? .75 : b && b.stage === "꼬마" ? .85 : 1)) }; }

  /* ---- 체력: 놀면 줄고, 집에서 쉬면 5분이면 가득 찬다 ---- */
  function energy() {
    var w = who(), now = Date.now(); if (B.e == null) B.e = w.max;
    B.e = Math.min(w.max, B.e + (now - B.at) / 1000 * w.max / (B.rest ? 300 : 1500)); B.at = now;
    if (B.rest && B.e >= w.max * .7) B.rest = false;
    return { e: B.e, max: w.max, resting: B.rest, wakeMin: Math.max(1, Math.ceil((w.max * .7 - B.e) / (w.max / 300) / 60)) };
  }
  function spend(n) { energy(); B.e = Math.max(0, B.e - n); if (B.e < 8) B.rest = true; save(); }
  function add(n) { var v = energy(); B.e = Math.min(v.max, B.e + n); save(); }

  /* ---- 사용 습관 기억 ---- */
  var gap = 0, last = B.days[B.days.length - 1];
  if (last && last !== kstDay()) gap = Math.round((Date.parse(kstDay()) - Date.parse(last)) / 864e5);
  if (last !== kstDay()) { B.days.push(kstDay()); B.days = B.days.slice(-30); }
  if (B.today !== kstDay()) { B.today = kstDay(); B.acts = 0; }
  save();
  function track(kind, region) {
    if (B.today !== kstDay()) { B.today = kstDay(); B.acts = 0; }
    B.n[kind] = (B.n[kind] || 0) + 1;
    if (/^(ord|cw|run|find|nt|lk)$/.test(kind)) B.acts++;
    if (region) { region = String(region).replace(/\s*\(.*$/, "").trim(); if (region && !/선택|전체/.test(region)) B.reg[region] = (B.reg[region] || 0) + 1; }
    save();
  }
  function streak() { var n = 0, t = Date.now(); while (B.days.indexOf(kstDay(t - n * 864e5)) >= 0) n++; return n; }

  /* ---- 성격별 말 ---- */
  var T = {
    "씩씩": { hi: ["왔어요? 오늘도 든든하게 지킬게요!", "좋아, 오늘도 출발!"], idle: ["제가 앞장설게요.", "어려운 부지도 같이 가요!"], pet: ["힘이 솟아요!", "좋아요, 충전 완료!"] },
    "애교": { hi: ["기다렸어용~", "보자마자 꼬리가 멈추질 않아용"], idle: ["나 좀 봐줄래용?", "헤헤, 옆에 있을게용"], pet: ["더 해줘용~", "손이 제일 좋아용"] },
    "똑똑": { hi: ["어서 오세요. 오늘 볼 것부터 정리할까요?", "출근 확인! 기록해 뒀어요."], idle: ["음… 계통 여유가 궁금하네요.", "조례는 날짜부터 보는 거 알죠?"], pet: ["좋은 선택이에요.", "집중력이 올라가요."] },
    "활발": { hi: ["왔다 왔다! 놀자!", "오늘은 뭐 하고 놀아요?!"], idle: ["몸이 근질근질!", "뛰고 싶어요!"], pet: ["꺄! 신나!", "또또!"] },
    "명랑": { hi: ["안녕하세요! 좋은 하루예요~", "웃으면서 시작해요!"], idle: ["콧노래가 절로 나와요", "오늘 왠지 잘 풀릴 것 같아요"], pet: ["기분 최고!", "히히"] },
    "느긋": { hi: ["왔어요~ 천천히 해요", "하암… 반가워요"], idle: ["급할 거 없어요~", "햇볕 좀 쬐고요"], pet: ["스르르… 좋다", "거기 딱 좋아요"] },
    "의젓": { hi: ["오셨군요. 자리 지키고 있었어요.", "오늘도 차분히 가봅시다."], idle: ["서두르면 놓치는 법이에요.", "주변은 제가 살필게요."], pet: ["고맙습니다.", "든든하네요."] },
    "당돌": { hi: ["늦었잖아요! 농담이에요 ㅎ", "내가 대장인 거 알죠?"], idle: ["작다고 얕보지 마요!", "저 패널, 내가 지킨다!"], pet: ["흥, 나쁘지 않네", "특별히 허락할게요"] },
    "다정": { hi: ["보고 싶었어요. 밥은 드셨어요?", "어서 와요, 오늘도 수고 많아요."], idle: ["무리하지 말아요.", "잠깐 기지개 켜요."], pet: ["따뜻해요.", "나도 토닥토닥."] },
    "호기심": { hi: ["오늘 새로 올라온 거 있어요?", "킁킁, 새 소식 냄새!"], idle: ["저 산 너머엔 뭐가 있을까?", "이 구멍 뭐지?"], pet: ["어? 손에서 무슨 냄새지?", "좋아요 킁킁"] },
    "도도": { hi: ["…왔어요? 딱히 기다린 건 아니에요.", "흠, 오늘은 상대해 드리죠."], idle: ["혼자만의 시간이 필요해요.", "우아하게 앉아 있는 중."], pet: ["세 번까지만이에요.", "…조금 좋네."] },
    "장난꾸러기": { hi: ["짜잔! 놀랐죠?", "방금 뭐 숨겼게요?"], idle: ["뼈다귀 어디 묻었더라…", "몰래 뭐 좀 해볼까?"], pet: ["간지러워 ㅋㅋ", "잡아봐라~"] },
    "먹보": { hi: ["왔어요? 혹시 간식은…?", "밥 냄새 안 나나…"], idle: ["점심 뭐 드셨어요? 궁금해서요.", "밥그릇이 자꾸 눈에 밟혀요."], pet: ["쓰다듬기 다음은 밥이죠?", "좋아요, 간식도요."] },
    "소심": { hi: ["저… 반가워요.", "오셨네요… 다행이다."], idle: ["여기 가만히 있을게요…", "큰 소리는 좀 무서워요."], pet: ["조, 좋아요…", "살살이요…"] }
  };
  var recent = [];
  function pick(list) {
    var f = list.filter(function (s) { return recent.indexOf(s) < 0; }); if (!f.length) f = list;
    var s = f[Math.floor(Math.random() * f.length)]; recent.push(s); if (recent.length > 12) recent.shift(); return s;
  }
  function memory(c) {                       // 지금 상황과 사용 습관에서 나오는 말
    var m = [], n = B.n, h = new Date(Date.now() + 9 * 36e5).getUTCHours(), md = kstDay().slice(5), top = null, k;
    for (k in B.reg) if (!top || B.reg[k] > B.reg[top]) top = k;
    if (top && B.reg[top] >= 2) m.push("요즘 " + top + " 자주 보시죠? 좋은 소식 있길!", top + " 쪽 땅 냄새, 저도 궁금해요.");
    var feat = [["ord", "조례를 꼼꼼히 챙기시네요. 멋져요."], ["cw", "민원 흐름까지 보다니, 역시 프로!"], ["run", "땅 검토 많이 하시네요. 좋은 부지 찾기를!"]].sort(function (a, b) { return (n[b[0]] || 0) - (n[a[0]] || 0); })[0];
    if ((n[feat[0]] || 0) >= 3) m.push(feat[1]);
    if (B.acts >= 8) m.push("오늘만 " + B.acts + "번 찾아보셨어요. 물 한 잔 어때요?");
    var s = streak(); if (s >= 3) m.push(s + "일 연속 출석! 저 감동이에요.");
    if ((n.toss || 0) >= 5 && (n.toss || 0) > (n.pet || 0)) m.push("던지기 솜씨가 늘었어요. 또 던져줘요!");
    if ((n.pet || 0) >= 5 && (n.pet || 0) > (n.toss || 0)) m.push("쓰다듬기 장인이세요.");
    if ((n.feed || 0) >= 3) m.push("밥 잘 챙겨줘서 쑥쑥 크고 있어요.");
    if (h < 7) m.push("이렇게 일찍요? 부지런하셔라."); if (h >= 21) m.push("늦게까지 보시네요. 눈도 쉬어줘요.");
    if (md >= "12-18" && md <= "12-25") m.push("곧 크리스마스예요! 선물은 뼈다귀로…");
    if (md >= "12-28" && md <= "12-31") m.push("올해도 고생 많았어요. 내년에도 같이 놀아요.");
    if (c && c.temp != null) { if (c.temp <= 0) m.push("지금 " + Math.round(c.temp) + "도래요. 따뜻하게 입어요."); else if (c.temp >= 30) m.push(Math.round(c.temp) + "도! 패널도 저도 더워요."); }
    if (c && c.day && c.type === "clear") m.push("해가 좋아요. 발전 잘 되겠다!");
    return m;
  }
  function line(what, c) {
    var t = T[who().temper];
    if (what === "greet") { if (gap >= 2) { var g = gap; gap = 0; return g + "일 만이에요! 반가워요."; } var m = memory(c); return pick(m.length && Math.random() < .5 ? m : t.hi); }
    if (what === "idle") { var m2 = memory(c); return pick(m2.length && Math.random() < .6 ? m2 : t.idle); }
    if (what === "pet") return pick(t.pet);
    var common = {
      tired: ["헥헥… 잠시 쉴래요.", "다리가 풀렸어요. 잠시 쉴래요."], sleep: ["쿨쿨…", "음냐… 뼈다귀…", "조금만 더…"], wake: ["푹 쉬었어요! 다시 놀아요.", "충전 완료!"],
      sleepy: ["지금은 졸려요… 조금만요."], fetch: ["내가 갈게요!", "거기 서!", "맡겨 줘요!"], catch: ["잡았다!", "봤어요? 봤죠?!", "이 정도는 기본이죠."], miss: ["아깝다!", "너무 멀었어요~"],
      eat: ["냠냠", "와구와구", "음~ 맛있어"], drink: ["할짝할짝", "꿀꺽꿀꺽"], drank: ["물 시원해!", "이제 살겠다!"], thirsty: ["목이 말라요…"], full: ["잘 먹었어요!", "배 빵빵!"], hungry: ["밥그릇이 비었어요…", "꼬르륵… 들렸어요?", "여기서 기다릴게요."], walk: ["산책 최고! 킁킁.", "바람 냄새 좋다!"], dry: ["그쳤다! 나가요!"], rain: ["비 와요, 집으로!"], snow: ["눈이에요, 집으로!"]
    };
    return pick(common[what] || t.idle);
  }

  function info(breed) { var v = BREED[breed] || [100, "씩씩"]; return { temper: v[1], stars: v[0] >= 125 ? "★★★" : v[0] >= 85 ? "★★☆" : "★☆☆" }; }

  window.dogBrain = { info: info, who: who, energy: energy, spend: spend, add: add, track: track, line: line };
})();
