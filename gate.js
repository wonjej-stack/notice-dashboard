// 사이트 이용 개인정보 수집동의 화면. 입력값은 GATE_URL(본인 Google Apps Script)로만 보냅니다.
(function () {
  var URL_ = String(window.GATE_URL || "");
  var preview = /[?&]gate=1\b/.test(location.search), live = /^https:\/\/script\.google\.com\/macros\/s\//.test(URL_);
  if (!live && !preview) return;
  var KEY = "gate.ok", DAYS = 365;
  function passed() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); return !!o && Date.now() - o.t < DAYS * 864e5; } catch (e) { return false; } }
  if (passed() && !preview) return;

  var SUR = "김이박최정강조윤장임한오서신권황안송전홍유고문양손배백허남심노하곽성차주우구민류나진지엄채원천방공현함변염여추도소석선설마길연위표명기반라왕금옥육인맹제모탁국어은편용예경봉사부가복태목형피두감음빈동온호범좌팽승간상갈단견당화창옹";
  var SUR2 = ["남궁", "황보", "제갈", "선우", "서문", "독고", "사공", "동방"];
  var BAD = /홍길동|아무개|아무나|테스트|관리자|익명|무명|개똥|장난|몰라|누구|이름|성명/;
  function nameError(n) {
    if (!/^[가-힣]{2,5}$/.test(n)) return "이름은 한글 실명 2~5자로 입력해 주세요.";
    if (BAD.test(n) || /^(.)\1+$/.test(n) || (SUR.indexOf(n[0]) < 0 && SUR2.indexOf(n.slice(0, 2)) < 0)) return "실명을 입력해 주세요.";
    return "";
  }
  function phoneError(p) {
    if (!/^010\d{8}$/.test(p)) return "휴대폰 번호 11자리(010으로 시작)를 입력해 주세요.";
    var t = p.slice(3);
    if (/^(\d)\1{7}$/.test(t) || t === "12345678" || t === "87654321" || t.slice(0, 4) === "0000") return "실제 사용하는 휴대폰 번호를 입력해 주세요.";
    return "";
  }

  var css = "#gate{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#f5f6f8);color:var(--text,#1c2430);overflow:auto;padding:24px 14px;word-break:keep-all}" +
    "#gate .box{max-width:440px;margin:0 auto;background:var(--card,#fff);border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:22px 20px;font-size:14px;line-height:1.6}" +
    "#gate h2{font-size:18px;margin:0 0 8px}#gate .f{display:block;margin:12px 0 0;font-weight:700}" +
    "#gate input[type=text],#gate input[type=tel],#gate input[type=password]{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px 12px;font:inherit;font-weight:400;color:inherit;background:transparent;border:1px solid var(--line,#e3e7ee);border-radius:8px}" +
    "#gate .c{margin-top:14px;border-top:1px solid var(--line,#e3e7ee);padding-top:12px}#gate .c label{display:flex;gap:8px;align-items:flex-start;margin:8px 0}#gate .c input{margin-top:5px;flex:none}" +
    "#gate table{width:100%;border-collapse:collapse;font-size:12px}#gate th,#gate td{border:1px solid var(--line,#e3e7ee);padding:5px 8px;text-align:left;vertical-align:top}#gate th{width:32%;white-space:nowrap}" +
    "#gate a{color:var(--accent,#1f6feb)}#gate .go{width:100%;margin-top:12px;padding:12px;font:inherit;font-weight:700;color:var(--card,#fff);background:var(--accent,#1f6feb);border:0;border-radius:10px;cursor:pointer}" +
    "#gate .go:disabled{opacity:.6}#gate .msg{color:var(--new,#e5484d);min-height:1.6em;margin:10px 0 0;font-weight:700}" +
    "#gate .adm{text-align:right;margin-top:10px}#gate .lk{background:none;border:0;padding:4px;font:inherit;font-size:12px;color:var(--muted,#667085);cursor:pointer}" +
    "#gate .pw{display:flex;gap:8px;align-items:flex-end;margin-top:6px;text-align:left}#gate .pw label{flex:1}#gate .pw .go{width:auto;margin:0;padding:10px 16px}#gate [hidden]{display:none}";
  var html = '<div class="box" role="dialog" aria-modal="true" aria-labelledby="gateT"><h2 id="gateT">사이트 이용 개인정보 수집동의</h2>' +
    '<div>아래 정보를 입력하고 동의하시면 이용하실 수 있습니다.</div>' +
    '<form id="gateForm" novalidate><label class="f">이름<input type="text" id="gName" autocomplete="name" maxlength="5"></label>' +
    '<label class="f">휴대폰 번호<input type="tel" id="gPhone" inputmode="numeric" autocomplete="tel" placeholder="010-0000-0000" maxlength="13"></label>' +
    '<input type="text" id="gHp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">' +
    '<div class="c"><label><input type="checkbox" id="gAll"><b>아래 내용에 모두 동의합니다</b></label>' +
    '<label><input type="checkbox" class="gc"><span>[필수] 개인정보 수집·이용 동의</span></label>' +
    '<table><tr><th>수집·이용 목적</th><td>사이트 이용자 확인, 이용 관련 연락</td></tr><tr><th>수집 항목</th><td>이름, 휴대폰 번호</td></tr>' +
    '<tr><th>보유·이용 기간</th><td>수집일로부터 1년 (기간이 지나면 삭제)</td></tr><tr><th>동의 거부 권리</th><td>동의를 거부할 수 있습니다. 거부하면 이 사이트를 이용할 수 없습니다.</td></tr></table>' +
    '<div style="margin-top:6px;font-size:12px"><a href="privacy.html" target="_blank" rel="noopener">개인정보 처리방침 보기</a></div>' +
    '<label><input type="checkbox" class="gc"><span>[필수] 만 14세 이상입니다</span></label>' +
    '<label><input type="checkbox" class="gc"><span>[필수] 이 사이트의 자료는 참고용이며 법적 효력이 없고, 인허가 여부는 관할 지자체·한국전력 등에 확인해야 함을 알고 있습니다</span></label></div>' +
    '<div class="msg" id="gMsg" role="alert"></div><button class="go" id="gGo" type="submit">동의하고 시작하기</button></form>' +
    '<div class="adm"><button type="button" class="lk" id="gAdm" aria-expanded="false">관리자 로그인</button>' +
    '<form class="pw" id="gPwForm" hidden><label>관리자 비밀번호<input type="password" id="gPw" autocomplete="current-password"></label><button class="go" type="submit">로그인</button></form></div></div>';

  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);
  var gate = document.createElement("div"); gate.id = "gate"; gate.innerHTML = html; document.body.appendChild(gate);
  var $ = function (id) { return document.getElementById(id); };
  var locked = [];
  function lock() { Array.prototype.forEach.call(document.body.children, function (c) { if (c !== gate && c.tagName !== "SCRIPT" && !c.inert) { c.inert = true; locked.push(c); } }); }
  document.documentElement.style.overflow = "hidden";
  var watch = new MutationObserver(lock); watch.observe(document.body, { childList: true }); lock();
  function open_(admin) {
    try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), admin: !!admin })); } catch (e) {}
    watch.disconnect(); locked.forEach(function (c) { c.inert = false; }); gate.remove(); document.documentElement.style.overflow = "";
  }
  function send(body) {
    return fetch(URL_, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  gate.addEventListener("keydown", function (e) { e.stopPropagation(); });      // 화면 뒤 게임의 단축키가 입력을 가로채지 않게
  var checks = gate.querySelectorAll(".gc");
  $("gAll").addEventListener("change", function () { var on = this.checked; checks.forEach(function (c) { c.checked = on; }); });
  checks.forEach(function (c) { c.addEventListener("change", function () { $("gAll").checked = Array.prototype.every.call(checks, function (x) { return x.checked; }); }); });
  $("gPhone").addEventListener("input", function () {
    var d = this.value.replace(/\D/g, "").slice(0, 11);
    this.value = d.length > 7 ? d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7) : d.length > 3 ? d.slice(0, 3) + "-" + d.slice(3) : d;
  });
  $("gateForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = $("gMsg"), btn = $("gGo"), name = $("gName").value.trim(), phone = $("gPhone").value.replace(/\D/g, "");
    var err = nameError(name) || phoneError(phone) || (Array.prototype.every.call(checks, function (x) { return x.checked; }) ? "" : "필수 항목에 모두 동의해 주세요.");
    msg.textContent = err;
    if (err) return;
    if (!live) { msg.textContent = "미리보기입니다. 입력값은 전송되지 않습니다."; setTimeout(function () { open_(false); try { localStorage.removeItem(KEY); } catch (e) {} }, 1500); return; }
    btn.disabled = true; btn.textContent = "등록 중…";
    send({ action: "join", name: name, phone: phone, website: $("gHp").value, agree: true }).then(function (d) {
      if (!d.ok) throw new Error(d.error || "");
      open_(false);
    }).catch(function (x) { msg.textContent = (x && x.message && /[가-힣]/.test(x.message)) ? x.message : "등록하지 못했습니다. 잠시 후 다시 시도해 주세요."; btn.disabled = false; btn.textContent = "동의하고 시작하기"; });
  });
  $("gAdm").addEventListener("click", function () { var f = $("gPwForm"); f.hidden = !f.hidden; this.setAttribute("aria-expanded", String(!f.hidden)); if (!f.hidden) $("gPw").focus(); });
  $("gPwForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var pw = $("gPw").value, msg = $("gMsg");
    if (!pw) return;
    if (!live) { msg.textContent = "미리보기입니다. 관리자 로그인은 연결 후에 됩니다."; return; }
    msg.textContent = "확인 중…";
    send({ action: "admin", password: pw }).then(function (d) {
      if (!d.ok) { msg.textContent = d.error || "비밀번호가 맞지 않습니다."; return; }
      open_(true);
    }).catch(function () { msg.textContent = "확인하지 못했습니다. 잠시 후 다시 시도해 주세요."; });
  });
})();
