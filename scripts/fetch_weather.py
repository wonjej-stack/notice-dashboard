"""기상청 단기예보 조회서비스(공공데이터포털)에서 18개 지역 날씨를 받아 data/weather.json 에 저장합니다.

- 인증키는 GitHub Secret(DATA_GO_KR_KEY)으로만 받습니다. 요청 주소에 키가 들어가므로 주소·예외 내용은 출력하지 않습니다.
- 현재값은 초단기실황, 앞으로 6시간은 초단기예보, 그 뒤 시간과 일별 예보는 단기예보를 씁니다.
- 한 곳도 못 받아도 저장된 자료가 4시간 이내면 경고만 남기고 성공으로 끝냅니다.
- 일별 예보는 내일부터 4일치입니다. 새 발표에 마지막 날이 아직 없으면 앞선 발표분을 그대로 둡니다.
"""
import json
import math
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import unquote

import requests

BASE = "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/"
KEY = unquote(os.environ.get("DATA_GO_KR_KEY", "").strip())
OUT = Path(__file__).resolve().parent.parent / "data" / "weather.json"
KST = timezone(timedelta(hours=9))
DEADLINE = time.time() + 9 * 60      # 접속이 자꾸 끊겨도 9분 안에는 끝내고 받은 만큼 저장한다
STALE_HOURS = 4                      # 이 시간 넘게 새 자료를 못 받았을 때만 실패로 알린다

# 화면(scene.js)의 지역 목록과 이름이 같아야 합니다.
REGIONS = [("서울", 37.57, 126.98), ("부산", 35.18, 129.08), ("대구", 35.87, 128.6), ("인천", 37.46, 126.71), ("광주", 35.16, 126.85),
           ("대전", 36.35, 127.38), ("울산", 35.54, 129.31), ("세종", 36.48, 127.29), ("경기(수원)", 37.26, 127.03), ("강원(춘천)", 37.88, 127.73),
           ("강원(강릉)", 37.75, 128.88), ("충북(청주)", 36.64, 127.49), ("충남(서산)", 36.78, 126.45), ("전북(전주)", 35.82, 127.15),
           ("전남(해남)", 34.57, 126.6), ("경북(안동)", 36.57, 128.73), ("경남(창원)", 35.23, 128.68), ("제주", 33.5, 126.53)]


def grid(lat, lon):
    """위·경도를 기상청 5km 격자 번호(nx, ny)로 바꿉니다. (람베르트 정각원추도법)"""
    d = math.pi / 180
    re = 6371.00877 / 5.0
    s1, s2, olon, olat = 30 * d, 60 * d, 126 * d, 38 * d
    sn = math.log(math.cos(s1) / math.cos(s2)) / math.log(math.tan(math.pi / 4 + s2 / 2) / math.tan(math.pi / 4 + s1 / 2))
    sf = math.tan(math.pi / 4 + s1 / 2) ** sn * math.cos(s1) / sn
    ro = re * sf / math.tan(math.pi / 4 + olat / 2) ** sn
    ra = re * sf / math.tan(math.pi / 4 + lat * d / 2) ** sn
    theta = lon * d - olon
    if theta > math.pi:
        theta -= 2 * math.pi
    if theta < -math.pi:
        theta += 2 * math.pi
    theta *= sn
    return int(math.floor(ra * math.sin(theta) + 43 + 0.5)), int(math.floor(ro - ra * math.cos(theta) + 136 + 0.5))


def call(op, base, nx, ny, rows=100):
    """결과: (code, msg, items)"""
    params = {"serviceKey": KEY, "pageNo": 1, "numOfRows": rows, "dataType": "JSON",
              "base_date": base.strftime("%Y%m%d"), "base_time": base.strftime("%H%M"), "nx": nx, "ny": ny}
    last = ("TIME", "시간 초과", [])
    for i in range(3):
        if time.time() > DEADLINE:
            break
        try:
            r = requests.get(BASE + op, params=params, timeout=(8, 25))
        except requests.RequestException as ex:
            last = ("NET", type(ex).__name__, [])
            time.sleep(3 * (i + 1))
            continue
        try:
            j = r.json()["response"]
            code, msg = str(j["header"]["resultCode"]), str(j["header"]["resultMsg"])
            items = j["body"]["items"]["item"] if code == "00" else []
            return code, msg, items
        except Exception:
            text = r.text.replace(KEY, "***")[:160].replace("\n", " ")
            return "HTTP%d" % r.status_code, text, []
    return last


def latest(op, now, minute, delay, nx, ny):
    """가장 최근 발표분을 받습니다. 아직 안 올라왔으면 한 시간 앞의 것을 받습니다."""
    t = now - timedelta(minutes=delay)
    base = t.replace(minute=minute, second=0, microsecond=0)
    if base > t:
        base -= timedelta(hours=1)
    for _ in range(2):
        code, msg, items = call(op, base, nx, ny)
        if code == "00" and items:
            return base, items, ""
        if code != "03":          # 03 = 자료 없음(아직 발표 전)
            break
        base -= timedelta(hours=1)
    return None, [], f"{code} {msg}"


def village(now, nx, ny):
    """단기예보(02·05·…·23시 발표)를 받습니다. 아직 안 올라왔으면 3시간 앞의 것을 받습니다."""
    t = now - timedelta(minutes=15)
    base = t.replace(minute=0, second=0, microsecond=0)
    while base.hour % 3 != 2:
        base -= timedelta(hours=1)
    for _ in range(2):
        code, msg, items = call("getVilageFcst", base, nx, ny, 1500)
        if code == "00" and items:
            return items, ""
        if code != "03":
            break
        base -= timedelta(hours=3)
    return [], f"{code} {msg}"


def daily(now, items):
    """단기예보를 내일부터의 일별 최저·최고·하늘로 묶습니다."""
    by = {}
    for i in items:
        by.setdefault(i["fcstDate"], {}).setdefault(i["fcstTime"], {})[i["category"]] = i["fcstValue"]
    out = {}
    for d, times in by.items():
        if d <= now.strftime("%Y%m%d") or max(times) < "1500":      # 오늘, 그리고 낮 자료가 없는 날은 뺀다
            continue
        temps = [num(v.get("TMP")) for v in times.values() if num(v.get("TMP")) is not None]
        if not temps:
            continue
        tmn = [num(v["TMN"]) for v in times.values() if "TMN" in v and num(v["TMN"]) is not None]
        tmx = [num(v["TMX"]) for v in times.values() if "TMX" in v and num(v["TMX"]) is not None]
        day = [v for t, v in times.items() if "0600" <= t <= "2100"]
        wet = [int(num(v.get("PTY")) or 0) for v in day if (num(v.get("PTY")) or 0) > 0]
        sky = [num(v.get("SKY")) for v in day if num(v.get("SKY")) is not None]
        if wet:
            p = max(set(wet), key=wet.count)
            k = "sleet" if p == 2 else "snow" if p == 3 else "rain"
        else:
            a = sum(sky) / len(sky) if sky else 1
            k = "clear" if a < 2 else "mostly" if a < 3.5 else "cloudy"
        out[d] = {"d": d, "lo": tmn[0] if tmn else min(temps), "hi": tmx[0] if tmx else max(temps), "k": k}
    return out


def num(v):
    try:
        f = float(v)
        return f if -90 < f < 900 else None      # 900 이상·-900 이하는 결측
    except (TypeError, ValueError):
        return None


def one(now, region, prev):
    """한 지역의 자료를 받습니다. 결과: (이름, 자료 또는 None, 오류들)"""
    name, lat, lon = region
    errors = []
    started = time.time()
    nx, ny = grid(lat, lon)
    nb, ncst, e1 = latest("getUltraSrtNcst", now, 0, 12, nx, ny)
    fb, fcst, e2 = latest("getUltraSrtFcst", now, 30, 47, nx, ny)
    if e1 or e2:
        errors.append(e1 or e2)
    if not fcst:
        return name, None, errors
    cur = {i["category"]: i["obsrValue"] for i in ncst}
    later, e3 = village(now, nx, ny)
    if e3:
        errors.append(e3)
    today = now.strftime("%Y%m%d")
    days = {d["d"]: d for d in prev if d["d"] > today}      # 앞선 발표분
    days.update(daily(now, later))
    hours = {}
    for i in later:                            # 단기예보를 먼저 깔고
        cat = "T1H" if i["category"] == "TMP" else i["category"]
        hours.setdefault((i["fcstDate"], i["fcstTime"]), {})[cat] = i["fcstValue"]
    for i in fcst:                             # 더 새로운 초단기예보로 덮어쓴다
        hours.setdefault((i["fcstDate"], i["fcstTime"]), {})[i["category"]] = i["fcstValue"]
    data = {
        "at": now.strftime("%Y-%m-%dT%H:%M:%S+09:00"),     # 이 지역 자료를 받은 시각
        "days": [days[d] for d in sorted(days)][:4],
        "now": {"at": nb.strftime("%Y%m%d%H%M"), "t": num(cur.get("T1H")), "pty": num(cur.get("PTY")),
                "wsd": num(cur.get("WSD")), "reh": num(cur.get("REH"))} if nb else None,
        "hours": [{"d": d, "h": int(t[:2]), "t": num(v.get("T1H")), "pty": num(v.get("PTY")), "sky": num(v.get("SKY")),
                   "lgt": num(v.get("LGT")), "wsd": num(v.get("WSD")), "reh": num(v.get("REH"))}
                  for (d, t), v in sorted(hours.items()) if d + t[:2] >= now.strftime("%Y%m%d%H") and "T1H" in v][:40],
    }
    print(f"{name} {time.time() - started:.0f}초", flush=True)
    return name, data, errors


def age_hours(regions):
    """저장된 자료 중 가장 최근에 받은 것이 몇 시간 전인지. 자료가 없으면 무한대."""
    stamps = [datetime.fromisoformat(v["at"]).timestamp() for v in regions.values() if v.get("at")]
    return (time.time() - max(stamps)) / 3600 if stamps else float("inf")


def main():
    if not KEY:
        sys.exit("오류: DATA_GO_KR_KEY 가 없습니다.")
    now = datetime.now(KST)
    try:
        old = json.loads(OUT.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        old = {}
    regions, errors = {}, []
    # 공공데이터포털 응답이 느려 여러 지역을 동시에 받습니다.
    with ThreadPoolExecutor(max_workers=6) as pool:
        for name, data, errs in pool.map(lambda r: one(now, r, old.get("regions", {}).get(r[0], {}).get("days", [])), REGIONS):
            errors += errs
            if data:
                regions[name] = data
    before = old.get("regions", {})
    for region in [r for r in REGIONS if r[0] not in regions]:       # 실패한 곳은 잠시 뒤 하나씩 다시
        time.sleep(5)
        name, data, errs = one(now, region, before.get(region[0], {}).get("days", []))
        errors += errs
        if data:
            regions[name] = data
    fresh = len(regions)
    for name, data in before.items():                                # 그래도 안 되면 직전 자료를 둔다
        regions.setdefault(name, data)
    if not fresh:
        # 공공데이터포털 접속은 가끔 끊깁니다. 저장된 자료가 아직 쓸 만하면 알림(실패 처리) 없이 넘어갑니다.
        hours_old = age_hours(before)
        if hours_old < STALE_HOURS:
            print(f"::warning::이번에는 받지 못해 {hours_old:.1f}시간 전 자료를 그대로 둡니다. {errors[0] if errors else ''}")
            return
        print(f"::error::기상청 자료를 받지 못했습니다 ({fresh}/{len(REGIONS)}곳). {errors[0] if errors else ''}")
        sys.exit(1)
    strip = lambda all_: {k: {x: y for x, y in v.items() if x != "at"} for k, v in all_.items()}
    if strip(before) == strip(regions) and all(time.time() - datetime.fromisoformat(v.get("at", "2000-01-01T00:00:00+09:00")).timestamp() < 3 * 3600 for v in before.values()):
        print("새 발표 자료 없음")
        return
    OUT.write_text(json.dumps({"updated": now.strftime("%Y-%m-%dT%H:%M:%S+09:00"), "source": "기상청 단기예보 조회서비스",
                               "regions": regions}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"저장: {len(regions)}곳 (새로 받은 곳 {fresh}곳)" + (f", 실패 {len(errors)}건 ({errors[0]})" if errors else ""))


if __name__ == "__main__":
    main()
