// 원문 대조 검사: 태양광에 해당하는 원문 문장의 거리 숫자·대상이 화면 요약에도 있는지 본다.
// 요약 규칙(index.html)과 ‘따로’ 원문을 나눠 읽는다. 같은 코드를 쓰면 요약이 놓친 것을 점검도 놓치기 때문이다.
const SOL = /태양/, SOLX = /태양|발전\s*(?:시설|설비)|재생\s*에너지/;
const OTHER = /풍력|풍차|수력|조력|지열|연료전지|바이오|원자력|화력|열병합|폐차|도축|도계|자원\s*순환|폐기물|고물상|골재|채석|토석|석재|레미콘|아스콘|납골|봉안|묘지|장사\s*시설|장례|화장\s*시설|전기\s*저장|축사|가축|양돈|양계|야적|물건을\s*쌓|고형\s*연료|버섯|퇴비|동물|공장|창고|숙박|액화|충전소|송전|변전|기지국|송신|화석\s*연료/;
const OTHERFACSEC = /^\(\s*\d+\s*\)\s*[^.]{0,30}(?:숙박\s*시설|휴게\s*음식점|자원\s*순환)[^.]{0,30}(?:허가\s*기준|지역\s*기준)\s*$/;      // 다른 시설의 ‘(N) … 허가기준’ 절
const DEL = /^[^가-힣]{0,8}(?:<\s*삭\s*제|삭\s*제\s*<|삭\s*제\s*$)/;
const MARK = /(?=[①-⑳㉑-㉟])|(?<=[가-힣.)>\]」])\s*(?=(?:\d{1,2}(?:의\d+)?\s*\.(?!\d)\s*[^\d\s.,)])|(?:[가나다라마바사아자차카타파하]\s*\.(?=\s))|(?:\(\s*\d{1,2}\s*\)\s*[가-힣]))|(?=(?<![\d,.(])\d{1,2}\)\s+[가-힣])/;
const lv = t => /^[①-⑳㉑-㉟]/.test(t) ? 1 : /^\d{1,2}(?:의\d+)?\s*\./.test(t) ? 2 : /^[가-힣]\s*\./.test(t) ? 3 : /^\d{1,2}\)/.test(t) ? 4 : /^[가-힣]\)/.test(t) ? 4.5 : /^\(\s*\d+\s*\)/.test(t) ? 5 : 0;
const strip = s => String(s || "").replace(/<[^<>]*(?:개정|신설|삭제|이동|조)[^<>]*>/g, " ").replace(/\[[^\[\]]*(?:개정|신설|이동)[^\[\]]*\]/g, " ").replace(/\s+/g, " ").trim();
// 거리 → 미터 (1천미터, 1,000m, 0.5km)
function meters(s) {
  const out = [], re = /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(천)?\s*(\d+)?\s*(백)?\s*(킬로미터|㎞|km|미터|m(?![a-z²2㎡])|(?<![가-힣])M(?![a-zA-Z]))(?!\s*(?:제곱|²|2))/g;
  let m;
  while ((m = re.exec(s))) {
    let v = parseFloat(m[1].replace(/,/g, ""));
    if (m[2]) v = v * 1000 + (m[3] ? parseInt(m[3], 10) * (m[4] ? 100 : 1) : 0);
    if (/킬로|㎞|km/.test(m[5])) v *= 1000;
    out.push(v);
  }
  return out;
}
const DEFN = /\([^()]*(?:말한다|말함|산정|합산|이하\s*[“"‘']|같다)[^()]*(?:\([^()]*\)[^()]*)*\)/g;      // 괄호 속 풀이의 숫자는 기준 거리가 아니다
function segments(d) {      // 태양광에 해당하는 원문 조각 [{t, up, src}]
  const out = [];
  const blocks = [];
  (d.law || []).forEach(a => (a.groups || []).forEach(g => blocks.push({ ref: a.ref || "", ctx: g.ctx, lines: g.lines || [], src: "본문 " + (a.ref || "").slice(0, 30) })));
  (d.byl || []).forEach(a => (a.groups || []).forEach(g => blocks.push({ ref: a.name || "", ctx: g.ctx, lines: g.lines || [], src: "별표 " + (a.name || "").slice(0, 30) })));
  blocks.forEach(b => {
    if (/건축할\s*수\s*(?:있는|없는)\s*건축물|건축물의\s*용도|건축제한|건축\s*제한/.test(b.ref)) return;
    const solarRef = SOLX.test(b.ref) && !OTHER.test(b.ref);
    const stack = [];
    let otherSec = false;
    if (b.ctx) stack.push({ l: 0.5, t: Array.isArray(b.ctx) ? b.ctx.join(" ") : String(b.ctx) });
    b.lines.forEach(line => strip(line).split(MARK).forEach(raw => {
      const t = strip(raw);
      if (!t) return;
      if (/^\(\s*\d+\s*\)/.test(t)) otherSec = OTHERFACSEC.test(t);
      if (otherSec) return;
      const l = lv(t);
      if (l) while (stack.length && stack[stack.length - 1].l >= l) stack.pop();
      const up = stack.map(x => x.t).join(" ");
      stack.push({ l: l || (/다음\s*각\s*(?:호|목)/.test(t) ? 1.5 : 9), t: t });      // ‘다음 각 호’ 소개말은 딸린 항목의 윗 제목이다
      if (DEL.test(t)) return;
      const near = stack.slice(0, -1).filter(x => x.l <= 9 && (SOL.test(x.t) || OTHER.test(x.t))).pop();      // 가장 가까운 윗 제목이 풍력 등이면, 더 위의 ‘태양광’ 은 상관없다
      const own = SOL.test(t), upS = !!near && SOL.test(near.t);
      const nearOther = OTHER.test(t) || stack.slice(0, -1).some(x => x.l <= 9 && OTHER.test(x.t) && !SOL.test(x.t));
      if (nearOther && !own && !(upS && !OTHER.test(t))) return;
      if (!solarRef && !own && !upS && !stack.slice(0, -1).some(x => SOLX.test(x.t) && !OTHER.test(x.t)) && !(SOLX.test(t) && !OTHER.test(t))) return;
      if (/제\s*\d+\s*호의\s*발전\s*시설|별표\s*\d+\s*제\s*\d+\s*호/.test(t) && !own) return;
      out.push({ t: t, up: up, src: b.src });
    }));
  });
  return out;
}
// 거리 기준이 아닌 숫자: 높이·폭·간격, 모듈 배치, 주민설명회·동의 범위
const NOTDIST = /(?:높이|폭|너비|간격|두께|깊이|H\s*=)[^.,]{0,40}?\d[\d,.]*\s*(?:미터|m|M)|연속하여\s*\d[\d,.]*\s*(?:미터|m)|\d[\d,.]*\s*(?:미터|m)\s*(?:이내|마다)(?:로|마다)\s*설치|\d[\d,.]*\s*(?:미터|m)\s*(?:이상\s*)?(?:의\s*)?(?:이격\s*공간|높이|폭|간격)/g;
const TARGETS = [
  ["주택", /주택|주거\s*밀집|민가|인가|가구/, /주택|주거|민가|인가|가구|호\s*(?:이상|미만)|취락|마을/],
  ["도로", /(?<!진입\s?|유지\s?관리\s?|관리\s?)도로(?!법|명|\s*(?:폭|의\s*폭|너비|점용|를\s*설치|교통))|군도|농어촌\s*도로/, /도로|군도|국도|지방도|농도/],
  ["자연취락지구", /취락\s*지구|자연\s*취락/, /취락|마을|지정지역/],
  ["관광지", /관광지|관광\s*단지|관광\s*명소/, /관광|지정지역/],
  ["문화유산", /문화재|문화유산|국가유산|사찰|역사문화/, /문화|국가유산|사찰|지정지역|역사/],
  ["하천·호수", /하천|저수지|호수|상수원|취수/, /하천|저수지|호수|상수원|취수|수변|지방\s*\d급/],
  ["해안", /해안|해수욕장|바닷가/, /해안|해수|바닷|연안/],
  ["학교·공공시설", /학교|공공\s*(?:시설|청사|기관\s*청사)|병원|도서관/, /학교|공공|청사|병원|도서관|시설\s*부지|관광지\s*및|등\s*\(/],
];
const DISTWORD = /이격|거리|떨어|띄|이내|안에|부터|로부터|반경/;
function check(d, rows) {
  const caps = {}, vis = [];
  let fence = 0;
  rows.forEach(r => {      // 화면에 실제로 보이는 줄만 (renderSummary 의 개수 제한과 같게)
    caps[r.cat] = (caps[r.cat] || 0) + 1;
    if (r.cat === "발전시설 설치기준" && !r.def) { const f = /울타리|가림\s*(?:나무|수|막)|차폐\s*림/.test(r.text || ""); if (caps[r.cat] > 1 && !(f && fence < 2)) return; if (f) fence++; }
    else if (!r.def && r.cat !== "입지 제한 구역" && caps[r.cat] > 3) return;
    vis.push(r);
  });
  const exText = (rows.excs || []).map(x => x.t).join(" ");
  const shown = vis.map(r => r.cat + " " + (r.text || "")).join(" ") + " " + exText;
  const all = rows.map(r => r.cat + " " + (r.text || "")).join(" ") + " " + exText;
  const shownV = new Set(meters(shown)), allV = new Set(meters(all));
  const found = [], seen = new Set();
  const add = (kind, detail, s) => { const k = kind + "|" + detail; if (seen.has(k)) return; seen.add(k); found.push({ kind: kind, detail: detail, src: s.src, text: s.t.slice(0, 200) }); };
  const segs = segments(d);
  let first = null;
  segs.forEach(s => {
    const body = s.t.replace(DEFN, " ").replace(NOTDIST, " ");
    if (/^\s*[\d,]+\s*(?:미터|m)\s*(?:이상\s*)?이격\s*$/.test(body)) return;      // 표에서 숫자만 남은 칸(어느 발전원 칸인지 알 수 없음)
    if (/절개지|표고|지반의?\s*(?:평균\s*)?높이|상호\s*간/.test(s.t) && !/입지하지\s*(?:아니|않)/.test(s.t)) return;
    if (/모듈|기둥/.test(s.t) && /높이/.test(s.t)) return;
    if (/설명회|동의/.test(body) && !/입지하지|입지할\s*수\s*없|이격/.test(body)) return;
    if (/(?:이)?란\s|라\s*함은/.test(body.slice(0, 40))) return;      // 용어 풀이
    const vs = meters(body).filter(v => v >= 2);
    const slope = /경사도/.test(body) && /\d\s*(?:도|°|퍼센트|%)/.test(body);
    if ((vs.length && DISTWORD.test(body)) || slope) first = first || s;
    if (vs.length && DISTWORD.test(body)) {
      vs.forEach(v => { if (!allV.has(v)) add("거리값누락", v + "m", s); else if (!shownV.has(v)) add("거리값가려짐", v + "m", s); });
      TARGETS.forEach(([nm, inSrc, inSum]) => { if (inSrc.test(body.replace(/「[^」]*」/g, " ").replace(/산\s*[,ㆍ·]\s*능선[^.]*/g, " ")) && !inSum.test(shown)) add("대상누락", nm, s); });
    }
    if (slope && !/경사/.test(all)) add("경사도누락", "경사도", s);
  });
  if (!rows.length && first) add("요약0줄", "원문에 거리·경사 기준", first);
  return found;
}
module.exports = { check, segments, meters };
