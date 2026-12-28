// 접속 동의 내용을 내 Gmail로 보내는 Google Apps Script
// 1) 프로젝트 설정 > 스크립트 속성에 ADMIN_PASSWORD 를 추가합니다(코드에 적지 않습니다).
// 2) 배포 > 새 배포 > 웹 앱 > 실행 계정: 나 / 액세스 권한: 모든 사용자

var SUR = "김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민류나진지엄채원천방공현함변염여추도소석선설마길연위표명기반라왕금옥육인맹제모탁국어은편용예경봉사부가복태목형피두감음빈동온호범좌팽승간상갈단견당화창옹";
var SUR2 = ["남궁", "황보", "제갈", "선우", "서문", "독고", "사공", "동방"];
var BAD = /홍길동|아무개|아무나|테스트|관리자|익명|무명|개똥|장난|몰라|누구|이름|성명/;

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action === "admin") return reply(admin(d));
    if (d.action === "join") return reply(join(d));
    return reply({ ok: false });
  } catch (err) {
    return reply({ ok: false, error: "처리하지 못했습니다. 잠시 후 다시 시도해 주세요." });
  }
}

function join(d) {
  if (d.website) return { ok: false };                       // 자동 입력 프로그램 거르기
  var name = String(d.name || "").trim(), phone = String(d.phone || "").replace(/\D/g, "");
  if (!d.agree) return { ok: false, error: "동의가 필요합니다." };
  if (!/^[가-힣]{2,5}$/.test(name) || BAD.test(name) || /^(.)\1+$/.test(name) || (SUR.indexOf(name.charAt(0)) < 0 && SUR2.indexOf(name.slice(0, 2)) < 0)) return { ok: false, error: "실명을 입력해 주세요." };
  var t = phone.slice(3);
  if (!/^010\d{8}$/.test(phone) || /^(\d)\1{7}$/.test(t) || t === "12345678" || t === "87654321" || t.slice(0, 4) === "0000") return { ok: false, error: "휴대폰 번호를 확인해 주세요." };

  var cache = CacheService.getScriptCache();
  if (cache.get("p" + phone)) return { ok: true };            // 같은 번호는 10분 안에 메일을 다시 보내지 않음
  var sent = Number(cache.get("hour") || 0);
  if (sent >= 30) return { ok: false, error: "접수가 몰렸습니다. 잠시 후 다시 시도해 주세요." };

  var when = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm");
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "[접속동의] " + name + " " + when,
    "이름: " + name + "\n휴대폰: " + phone.replace(/(\d{3})(\d{4})(\d{4})/, "$1-$2-$3") + "\n동의 일시: " + when + " (개인정보 수집·이용, 만 14세 이상, 참고자료 확인)\n\n보유기간 1년: 지나면 이 메일을 삭제하세요.");
  cache.put("p" + phone, "1", 600);
  cache.put("hour", String(sent + 1), 3600);
  return { ok: true };
}

function admin(d) {
  var cache = CacheService.getScriptCache(), fails = Number(cache.get("fail") || 0);
  if (fails >= 5) return { ok: false, error: "여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요." };
  var pw = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD");
  if (!pw) return { ok: false, error: "관리자 비밀번호가 설정되지 않았습니다." };
  if (String(d.password || "") !== pw) {
    cache.put("fail", String(fails + 1), 600);
    return { ok: false, error: "비밀번호가 맞지 않습니다." };
  }
  return { ok: true };
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
