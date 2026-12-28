// 개정으로 삭제된 태양광 거리 기준 찾기: 지난 시행본(data/ordin/prev)과 지금 분석 결과에 화면과 같은 요약 규칙을 적용해 비교하고,
// 결과를 data/ordin/removed.json 에 씁니다. index.html 과 요약 규칙은 고치지 않습니다.
// ‘삭제’로 적는 조건: ① 지난 시행본에는 그 대상의 거리 기준이 있고 ② 지금 요약에는 그 대상의 거리 기준이 없으며
//                      ③ 지난 기준의 거리 문장이 지금 원문(본문·별표) 어디에도 남아 있지 않을 것. 별표를 다 못 읽은 조례는 판단하지 않습니다.
const fs = require("fs"), path = require("path");
const L = fs.readFileSync("index.html", "utf8").split("\n");
const a = L.findIndex(x => x.includes("var LV = ")), b = L.findIndex(x => x.includes("function renderSummary"));
const summarize = new Function(L.slice(a, b).join("\n") + "\nreturn summarize;")();
const root = "data/ordin";
const read = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } };
const GROUPS = [["도로", /도로|군도|국도|지방도/], ["주택", /주택|주거|취락|마을|호\s*(?:이상|미만)/], ["관광지·시설", /관광|공공|학교|체육|유원|시설\s*부지|공원/], ["문화유산·보호구역", /문화|국가유산|사찰|보호구역/], ["하천·호수", /하천|저수지|호수|수변|상수원/], ["해안", /해안|해수/]];
const DIST = /(\d[\d,]*(?:\.\d+)?)\s*(?:미터|킬로미터|m(?![²2])|㎞|km)/;
const SKIP = /설치기준|재는 방법|경사|농지|지붕/;
const HERI = /문화\s*(?:재|유산)|국가\s*유산|역사\s*문화/, ZONE = /(?:보존|보전)\s*지역|보호\s*구역/;
function distRows(rows, wide) {      // 대상 묶음 → 거리 줄. wide: 문장에 대상 말이 있기만 해도 ‘남아 있다’고 본다(지금 조례용, 잘못 ‘삭제’로 적지 않도록)
  const out = {};
  rows.forEach(r => {
    if (r.def || SKIP.test(r.cat) || !DIST.test(r.text || "")) return;
    const key = r.cat + " " + (/^(?:…)?\s*(?:주요\s*)?도로\s*\(/.test(r.text || "") ? "도로" : "") + (wide ? " " + String(r.text || "").replace(/(?:진입|유지\s*관리|관리)\s*도로|도로명/g, "") : "");      // ‘주요도로(…), 관광지에서 500m’처럼 항목 이름이 뒤 대상만 딴 줄
    // 호가 한 줄로 붙어 있는 조문은 도로 기준이 ‘주택’ 줄에 섞여 뽑힌다 → 글에 ‘국도·지방도·군도 …에서 N미터’가 있으면 도로 기준도 있는 것으로 본다(완도군)
    const road = !wide && /(?:국도|지방도|군도|농도)(?:\s*\([^()]*\))?\s*(?:에서|로부터|부터)\s*(?:직선\s*거리\s*)?\d[\d,]*\s*(?:미터|m)/.test(r.text || "");
    GROUPS.forEach(([g, re]) => { if (re.test(key) || (g === "도로" && road)) (out[g] = out[g] || []).push(r); });
  });
  return out;
}
const squash = s => String(s || "").replace(/<[^<>]*>/g, "").replace(/\s+/g, "");
// 풍력만 다루는 항(② 풍력발전설비를 설치하는 경우 …)에 같은 문장이 남아 있어도 태양광 기준이 남은 것은 아니다(완도군 도로 1,000m)
const noWind = t => String(t || "").split(/(?=[①-⑳])/).filter(h => { const head = h.replace(/<[^<>]*>|「[^」]*」/g, "").slice(0, 90); return !(/^[①-⑳]/.test(h) && /풍력/.test(head) && !/태양/.test(head)); }).join(" ");
const srcText = d => squash([].concat(d.law || [], d.byl || []).map(x => (x.groups || []).map(g => noWind((g.lines || []).join(" "))).join(" ")).join(" "));
function stillThere(row, now) {      // 지난 줄의 거리와 그 앞 구절이 지금 원문에 그대로 있는가
  const t = squash(row.cl || row.text), re = new RegExp(DIST.source.replace(/\\s\*/g, ""), "g");
  let m;
  while ((m = re.exec(t))) { if (now.includes(t.slice(Math.max(0, m.index - 14), m.index + m[0].length))) return true; }
  return false;
}
const result = {};
const items = (read(path.join(root, "index.json")) || {}).items || [];
items.forEach(it => {
  const prev = read(path.join(root, "prev", it.alrNo + ".json")), cur = read(path.join(root, "solar", it.alrNo + ".json"));
  if (!prev || !cur || prev.histNo !== it.histNo || cur.refMiss || (cur.unread || []).some(n => !/건축할\s*수/.test(n))) return;      // 건축물 용도 목록 별표만 못 읽은 경우는 판단한다
  const nowRows = distRows(summarize(cur), true), now = srcText(cur);
  const seq = [{ enforce: it.enforce, date: it.date }].concat(prev.versions || []);      // 최근 → 과거
  const found = {};
  const ob = read(path.join(root, "oldbyl", it.alrNo + ".json"));      // 개정 전 별표(거리 기준이 별표에만 있던 곳, 예: 횡성군 별표 26)
  (prev.versions || []).forEach((v, i) => {
    const old = distRows(summarize({ law: v.law || [], byl: ob && ob.histNo === v.histNo ? ob.byl : [] }));
    Object.keys(old).forEach(g => {
      if (found[g] || nowRows[g]) return;
      if (old[g].some(r => stillThere(r, now))) return;
      const tour = old[g].some(r => /관광/.test(r.text)), fac = old[g].some(r => /공공|학교|체육|유원|시설\s*부지|공원/.test(r.text));
      const name = g !== "관광지·시설" ? g : tour && !fac ? "관광지" : fac && !tour ? "공공시설" : g;      // 화면에 쓰는 이름은 지난 기준에 실제로 적힌 대상에 맞춘다
      found[g] = { g: name, date: seq[i].date, enforce: seq[i].enforce, was: old[g].map(r => r.text).slice(0, 4) };      // seq[i] = 그 기준이 없어진(바로 다음) 시행본
    });
  });
  if (summarize(cur).some(r => /지정지역/.test(r.cat) && DIST.test(r.text || ""))) { delete found["관광지·시설"]; delete found["문화유산·보호구역"]; }      // 재생에너지법 지정지역 거리로 남아 있을 수 있다
  const list = GROUPS.map(x => found[x[0]]).filter(Boolean);
  // 문화유산 기준이 ‘삭제’가 아니라 보존지역·보호구역 안으로 바뀐 곳은 따로 적는다(횡성군: ‘관광지, 문화유산 등 500m’ → ‘보호구역 내 문화재로부터 500m’)
  const heri = d => summarize(d).filter(r => !r.def && HERI.test(r.text || "") && DIST.test(r.text || ""));
  const curHeri = heri(cur), vers = prev.versions || [];
  if (curHeri.some(r => ZONE.test(r.text))) {
    for (let i = 0; i < vers.length; i++) {
      const v = vers[i], old = heri({ law: v.law || [], byl: ob && ob.histNo === v.histNo ? ob.byl : [] });
      if (!old.length) continue;
      if (!old.some(r => stillThere(r, now)) && !old.some(r => ZONE.test(r.text))) list.push({ g: "문화유산", kind: "changed", date: seq[i].date, enforce: seq[i].enforce, was: old.map(r => r.text).slice(0, 2) });
      break;
    }
  }
  if (list.length) result[it.alrNo] = { org: it.org, histNo: it.histNo, items: list };
});
fs.writeFileSync(path.join(root, "removed.json"), JSON.stringify(result), "utf8");
console.log("삭제된 거리 기준이 있는 조례 " + Object.keys(result).length + "건");
Object.values(result).forEach(r => console.log("  " + r.org + " : " + r.items.map(x => x.g + "(" + x.date + ")").join(", ")));
