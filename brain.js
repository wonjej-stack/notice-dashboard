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
    var ck = kind === "toss" ? "toy" : kind;
    if (/^(walk|pet|toy)$/.test(ck)) {
      var d = B.d || (B.d = {}), t = d[kstDay()] || (d[kstDay()] = {}); t[ck] = (t[ck] || 0) + 1;
      (B.last || (B.last = {}))[ck] = kstDay();
      Object.keys(d).sort().slice(0, -14).forEach(function (k) { delete d[k]; });
    }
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
  /* ---- 키우는 방식에 따라 달라지는 말: 최근 14일의 산책·쓰다듬기·장난감 놀이 빈도 + 강아지마다 다른 버릇 ---- */
  if (B.seed == null) { B.seed = Math.floor(Math.random() * 1e9); save(); }
  function own(list, salt) { return list[(Math.floor(B.seed / salt) + salt) % list.length]; }
  function quirk() {
    return {
      me: own(["주인님", "대장", "집사님", "짝꿍", "단짝", "보호자님", "우리 팀장님"], 1),
      fav: own(["노란 낙엽", "하얀 나비", "참새 구경", "눈송이", "따뜻한 바위", "풀 냄새", "뭉게구름", "빨간 지붕", "솔방울", "바람개비", "시냇물 소리", "저녁 노을"], 7),
      tail: own(["멍!", "왈!", "킁킁.", "헤헤.", "월월!", "(꼬리 살랑)", "(귀 쫑긋)"], 89),
      spot: own(["집 앞", "울타리 옆", "패널 그늘", "언덕 위", "밥그릇 옆"], 631)
    };
  }
  var TOYNAME = { ball: "공", disc: "원반", bone: "뼈다귀" };
  function played(id) { if (!TOYNAME[id]) return; var t = B.toys || (B.toys = {}); t[id] = (t[id] || 0) + 1; save(); }
  function favToy() { var best = null, k; for (k in B.toys) if (!best || B.toys[k] > B.toys[best]) best = k; return best ? TOYNAME[best] : null; }
  function style() {                        // 산책 1번 = 1점, 쓰다듬기 6번 = 1점, 장난감 4번 = 1점 (하루에 30번까지만 셈)
    var s = { walk: 0, pet: 0, toy: 0 }, k;
    for (k in B.d) { var t = B.d[k]; s.walk += t.walk || 0; s.pet += Math.min(30, t.pet || 0) / 6; s.toy += Math.min(30, t.toy || 0) / 4; }
    if (s.walk + s.pet + s.toy < 3) s = { walk: B.n.walk || 0, pet: Math.min(60, B.n.pet || 0) / 6, toy: Math.min(60, (B.n.toss || 0) + (B.n.toy || 0)) / 4 };      // 기록이 적으면 지금까지의 합계로
    var sum = s.walk + s.pet + s.toy, top = ["walk", "pet", "toy"].sort(function (a, b) { return s[b] - s[a]; })[0];
    var type = sum < 3 ? "new" : s[top] / sum >= .5 ? top : "all";
    var total = (B.n.walk || 0) + (B.n.pet || 0) / 6 + ((B.n.toss || 0) + (B.n.toy || 0)) / 4;
    var close = total >= 40 && B.days.length >= 7 ? 2 : total >= 10 ? 1 : 0;
    return { type: type, close: close };
  }
  var STYLE = { "new": "알아가는 중", walk: "산책파", pet: "쓰담파", toy: "놀이파", all: "골고루파" };
  var CLOSE = ["낯가림", "친구", "단짝"];
  var SAY = {
    "new": { idle: ["{me}라고 불러도 돼요?", "우리 아직 알아가는 중이죠?", "저는 {fav} 좋아해요. {me}는요?", "산책, 쓰다듬기, 장난감… 뭐가 제일 좋아요?"], pet: ["어, 손길 괜찮네요.", "조금 더 친해지면 배 보여줄게요."] },
    walk: { idle: ["{me}, 오늘 산책 코스는 어디예요?", "현관만 보면 엉덩이가 들썩여요.", "어제 길에서 본 {fav}, 또 있을까요?", "우린 걷는 게 제일 잘 맞아요.", "{spot}까지 한 바퀴 어때요?", "발바닥이 근질근질해요."], pet: ["쓰담도 좋지만… 걷는 건요?", "이 손, 목줄 챙기는 손이죠?"], walk: ["역시 {me}랑 걷는 게 최고!", "오늘은 {fav} 찾으러 가요!", "이 길 냄새, 다 외웠어요."] },
    pet: { idle: ["{me} 손이 생각나요.", "여기 귀 뒤가 살짝 허전해요.", "{spot}에서 배 깔고 기다릴게요.", "{fav}보다 {me} 손이 더 좋아요.", "가만히 옆에 있는 것도 좋죠?"], pet: ["바로 거기예요, {me}!", "손길만 봐도 {me}인 줄 알아요.", "이러다 녹겠어요…", "배도 해주면 안 돼요?"], walk: ["걷다가 중간에 쓰담 한 번!", "산책 끝나면 안아줘요."] },
    toy: { idle: ["{me}, {toy} 어디 뒀어요?", "{toy} 생각만 해도 꼬리가 돌아요.", "방금 {toy} 던지는 시늉 했죠?", "오늘은 더 멀리 던져봐요!", "{fav}도 물어올 수 있을까요?"], pet: ["좋아요! 이제 {toy} 차례죠?", "몸 풀기 끝! 던져줘요."], walk: ["산책 가면 {toy}도 챙겨요!", "뛸 곳 찾았다!"], fetch: ["{toy}는 내 거예요!", "보고만 있어요, {me}!", "이번엔 한 번에 잡을게요!"] },
    all: { idle: ["{me}랑은 뭘 해도 재밌어요.", "오늘은 산책? 놀이? 다 좋아요.", "이렇게 챙겨주는 {me} 또 없을걸요.", "{fav} 보고, 놀고, 쓰담 받고… 완벽한 하루!", "{spot}에서 다음 놀이 기다릴게요."], pet: ["골고루 챙겨줘서 행복해요.", "산책에 쓰담까지, 최고예요."], walk: ["걷고 나면 또 놀아줄 거죠?", "{me}랑 가면 어디든 좋아요."] }
  };
  var CLOSELINE = [[], ["이제 {me} 발소리를 알아들어요.", "우리 꽤 친해졌죠?"], ["눈만 봐도 {me} 기분 알아요.", "{me}, 우린 평생 단짝이에요.", "{me} 오면 {spot}에서 뛰어나갈 거예요."]];
  function longing() {                      // 한동안 안 해준 것
    var m = [], L = B.last || {}, st = style(), days = function (k) { return L[k] ? Math.round((Date.parse(kstDay()) - Date.parse(L[k])) / 864e5) : 0; };
    if (days("walk") >= 2) m.push("산책 안 간 지 " + days("walk") + "일 됐어요…", "{me}, 목줄에 먼지 쌓였어요.");
    if (days("pet") >= 2) m.push("쓰다듬기 " + days("pet") + "일째 밀렸어요.");
    if (days("toy") >= 3 && st.type === "toy") m.push("{toy}, 혼자 심심해 보여요.");
    return m;
  }
  function personal(what) {
    var st = style(), set = SAY[st.type], q = quirk(), toy = favToy() || "장난감", list = (set[what] || []).slice();
    if (what === "greet") list = (set.idle || []).slice(0, 3).concat(CLOSELINE[st.close], longing());
    if (what === "idle") list = list.concat(CLOSELINE[st.close], longing());
    if (!list.length) return null;
    var s = pick(list).replace(/\{me\}/g, q.me).replace(/\{fav\}/g, q.fav).replace(/\{spot\}/g, q.spot).replace(/\{toy\}/g, toy);
    if (/[.!?…]$/.test(s) && Math.random() < .3) s += " " + q.tail;
    return s;
  }
  function kind() { var st = style(); return STYLE[st.type] + " · " + CLOSE[st.close]; }

  function line(what, c) {
    var t = T[who().temper];
    if (/^(greet|idle|pet|walk|fetch)$/.test(what) && !(what === "greet" && gap >= 2) && Math.random() < (what === "fetch" ? .5 : .65)) { var own_ = personal(what); if (own_) return own_; }
    if (what === "greet") { if (gap >= 2) { var g = gap; gap = 0; return g + "일 만이에요! 반가워요."; } var m = memory(c); return pick(m.length && Math.random() < .5 ? m : t.hi); }
    if (what === "idle") { var m2 = memory(c); return pick(m2.length && Math.random() < .6 ? m2 : t.idle); }
    if (what === "pet") return pick(t.pet);
    var common = {
      tired: ["헥헥… 잠시 쉴래요.", "다리가 풀렸어요. 잠시 쉴래요."], sleep: ["쿨쿨…", "음냐… 뼈다귀…", "조금만 더…"], wake: ["푹 쉬었어요! 다시 놀아요.", "충전 완료!"],
      loaf: ["엎드려서 구경 중이에요.", "안 자요, 마당 지키는 중!", "바람이 솔솔~", "구름 모양 세고 있어요.", "이렇게 쉬는 것도 좋아요."], loafBusy: ["조금만 더 쉬고요~", "누워서 응원할게요."],
      sleepy: ["지금은 졸려요… 조금만요."], fetch: ["내가 갈게요!", "거기 서!", "맡겨 줘요!"], catch: ["잡았다!", "봤어요? 봤죠?!", "이 정도는 기본이죠."], miss: ["아깝다!", "너무 멀었어요~"],
      eat: ["냠냠", "와구와구", "음~ 맛있어"], drink: ["할짝할짝", "꿀꺽꿀꺽"], drank: ["물 시원해!", "이제 살겠다!"], thirsty: ["목이 말라요…"], full: ["잘 먹었어요!", "배 빵빵!"], hungry: ["밥그릇이 비었어요…", "꼬르륵… 들렸어요?", "여기서 기다릴게요."], walk: ["산책 최고! 킁킁.", "바람 냄새 좋다!"], dry: ["그쳤다! 나가요!"], rain: ["비 와요, 집으로!"], snow: ["눈이다! 눈이야!", "발이 폭신폭신해요!", "눈송이 잡을래요!", "같이 눈사람 만들어요!"]
    };
    return pick(common[what] || t.idle);
  }

  function info(breed) { var v = BREED[breed] || [100, "씩씩"]; return { temper: v[1], stars: v[0] >= 125 ? "★★★" : v[0] >= 85 ? "★★☆" : "★☆☆" }; }

  /* ---- 강아지끼리 대화 ---- */
  function josa(n, a, b) { var c = n.charCodeAt(n.length - 1); return n + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); }
  var OPEN = { "씩씩": "내가 앞장설게, 따라와!", "애교": "나 오늘 좀 귀엽지 않아용?", "똑똑": "저 파란 판이 전기를 만든대.", "활발": "심심해! 뭐 하고 놀까?!", "명랑": "오늘 기분 최고야~", "느긋": "햇볕이 딱 낮잠 각이야…", "의젓": "마당은 이상 없지?", "당돌": "여기 대장은 누구지?", "다정": "밥은 먹고 다녀?", "호기심": "저 산 너머엔 뭐가 있을까?", "도도": "흠, 내 털 윤기 좀 봐.", "장난꾸러기": "방금 네 간식 숨겼다!", "먹보": "너… 혹시 간식 있어?", "소심": "저기… 옆에 있어도 돼?" };
  var REPLY = { "씩씩": "좋아, 같이 해 보자!", "애교": "헤헤, 완전 좋아용~", "똑똑": "음, 그건 따져 봐야겠는데?", "활발": "좋아좋아! 당장 가자!", "명랑": "하하, 너 재밌다!", "느긋": "응~ 천천히 생각해 볼게…", "의젓": "침착해. 다 잘될 거야.", "당돌": "흥, 내가 더 잘하거든!", "다정": "그랬구나. 옆에 있어 줄게.", "호기심": "정말? 더 말해 줘!", "도도": "…뭐, 나쁘지 않네.", "장난꾸러기": "히히, 그럼 장난 하나 칠까?", "먹보": "그 얘긴 간식 먹으면서 하자.", "소심": "으, 응… 그럴게." };
  var HABIT = [null, ["조례를 꼼꼼히 봐.", "조례? 그거 먹는 거야?"], ["민원 소식을 잘 챙겨.", "민원? 멍멍 짖는 거랑 비슷해?"], ["땅 검토하느라 바빠.", "땅이라면 뼈다귀 묻기 좋겠다!"], ["장난감을 엄청 잘 던져 줘.", "부럽다! 나도 던져 달라고 할래."], ["쓰다듬기를 정말 잘해.", "좋겠다~ 나도 받고 싶어."], ["밥을 꼬박꼬박 챙겨 줘.", "그래서 네가 윤기가 나는구나!"]];
  function habit() {                         // 주인이 가장 많이 한 일 (초대 링크에는 이 번호만 담긴다. 지역 이름은 담지 않는다)
    var k = ["ord", "cw", "run", "toss", "pet", "feed"], best = 0, n = 2;
    k.forEach(function (x, i) { if ((B.n[x] || 0) > n) { n = B.n[x]; best = i + 1; } });
    return best;
  }
  var said = [];
  function talk(a, b, c, first) {            // a, b = {name, temper, hungry, habit, baby} → [[말하는 쪽 0|1, 대사], …]
    var md = kstDay().slice(5), h = new Date(Date.now() + 9 * 36e5).getUTCHours(), list = [];
    function add(k, lines, w) { for (var i = 0; i < (w || 1); i++) list.push({ k: k, l: lines }); }
    if (first) return [[0, josa(b.name, "아", "야") + ", 놀러 와 줘서 고마워!"], [1, "초대해 줘서 신나! " + (OPEN[b.temper] || "")], [0, REPLY[a.temper] || "좋아!"]];
    add("temper", [[0, OPEN[a.temper] || "안녕!"], [1, REPLY[b.temper] || "좋아!"], [0, "그럼 같이 놀자!"]], 3);
    add("temper2", [[1, OPEN[b.temper] || "안녕!"], [0, REPLY[a.temper] || "좋아!"], [1, "역시 " + josa(a.name, "이", "") + "다워!"]], 3);
    if (b.hungry) add("hb", [[0, josa(b.name, "아", "야") + ", 너 왜 이렇게 홀쭉해졌어?"], [1, "주인이 밥을 깜빡했나 봐…"], [0, "내 밥 좀 나눠 줄게!"], [1, "정말? 너밖에 없어!"]], 4);
    if (a.hungry) add("ha", [[1, josa(a.name, "아", "야") + ", 배에서 꼬르륵 소리 나는데?"], [0, "아직 밥을 못 먹었어…"], [1, "주인한테 같이 짖어 주자. 밥 주세요!"]], 4);
    if (HABIT[b.habit]) add("kb", [[1, "우리 주인은 " + HABIT[b.habit][0]], [0, HABIT[b.habit][1]], [1, "그렇다니까!"]], 3);
    if (HABIT[a.habit]) add("ka", [[0, "우리 주인은 " + HABIT[a.habit][0]], [1, HABIT[a.habit][1]], [0, "헤헤, 좀 자랑이야."]], 2);
    if (b.baby) add("baby", [[0, "아기네~ 내가 지켜 줄게."], [1, "나도 금방 클 거야!"], [0, "그래, 밥 많이 먹어."]], 3);
    if (c && c.temp != null && c.temp <= 3) add("cold", [[0, "으, 춥다… 꼭 붙어 있자."], [1, "좋아, 네 털 따뜻해 보여."], [0, "히히, 난로가 따로 없네."]], 2);
    if (c && c.day && c.type === "clear") add("sun", [[1, "해 좋다! 패널도 신났겠는데?"], [0, "그럼 우리도 신나게 놀아야지!"]], 2);
    if (h >= 19 || h < 6) add("night", [[0, "벌써 캄캄해졌네."], [1, "주인은 아직도 일해?"], [0, "우리가 옆에서 지켜 주자."]], 2);
    if (md >= "12-18" && md <= "12-25") add("xmas", [[0, "곧 크리스마스래!"], [1, "선물로 뭐 받고 싶어?"], [0, "커다란 뼈다귀!"], [1, "나도 나도!"]], 3);
    var fresh = list.filter(function (x) { return said.indexOf(x.k) < 0; }); if (!fresh.length) fresh = list;
    var p = fresh[Math.floor(Math.random() * fresh.length)]; said.push(p.k); if (said.length > 3) said.shift(); return p.l;
  }

  window.dogBrain = { talk: talk, habit: habit, played: played, kind: kind, info: info, who: who, energy: energy, spend: spend, add: add, track: track, line: line };
})();
