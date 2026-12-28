#!/usr/bin/env python3
"""개정 전 조례의 태양광 조문 모으기 (삭제된 거리 기준을 알아내기 위한 자료).

조례마다 법제처의 '연혁' 목록에서 2026-01-01 이후 시행본과 그 바로 앞 시행본을 받아,
태양광·발전시설 조문만 data/ordin/prev/<자치법규ID>.json 에 둡니다.
현행 일련번호가 그대로면 다시 받지 않습니다. 인증키는 환경 변수 LAW_OC (로그에는 가립니다).
"""
import json
import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import fetch_ordin as fo
import solar

fm = fo.fm
PREV_DIR = fo.OUT_DIR / "prev"
SINCE = "2026-01-01"
SHARD = int(os.environ.get("SHARD", "0"))          # 여러 작업이 나눠 받을 때 몇 번째 몫인지
SHARDS = int(os.environ.get("SHARDS", "1"))
MAX_MINUTES = float(os.environ.get("MAX_MINUTES", "40"))   # 이 시간이 지나면 멈추고 저장한다(나머지는 다음에)


def history(sess, it):
    """이 조례의 지난 시행본 목록 (최근 것부터)."""
    found, page = {}, 1
    while page <= 5:
        d = fo.api_json(sess, fo.SEARCH_URL, {"target": "ordin", "nw": "2", "search": "1", "query": it["name"],
                                              "display": "100", "page": str(page)})
        rows = [x for x in fo.walk_dicts(d) if "자치법규ID" in x and "자치법규일련번호" in x]
        for r in rows:
            if fo.clean(r.get("자치법규ID")) != it["alrNo"]:
                continue
            h = fo.clean(r.get("자치법규일련번호"))
            if h and h != it.get("histNo"):
                found[h] = {"histNo": h, "enforce": fo.to_iso(r.get("시행일자")), "date": fo.to_iso(r.get("공포일자"))}
        total = fo.find_key(d, "totalCnt")
        if not rows or not str(total).isdigit() or page * 100 >= int(total):
            break
        page += 1
        time.sleep(fo.SLEEP)
    out = sorted(found.values(), key=lambda v: (v["date"], v["enforce"]), reverse=True)
    keep = []
    for v in out:
        if v["date"] > (it.get("date") or "9999"):
            continue
        keep.append(v)
        if v["enforce"] < SINCE or len(keep) >= 8:
            break
    return keep


def main():
    if not fo.OC:
        print("인증키(LAW_OC)가 없습니다.")
        sys.exit(1)
    items = fo.load_previous().get("items", [])
    PREV_DIR.mkdir(parents=True, exist_ok=True)
    sess = fm.open_session(fo.BASE + "/")
    done = skipped = failed = fails_in_row = 0
    start = time.time()
    for it in items[SHARD::SHARDS]:
        if time.time() - start > MAX_MINUTES * 60:
            print("시간이 다 되어 멈춥니다. 다음 실행에서 이어 받습니다.")
            break
        path = PREV_DIR / f"{it['alrNo']}.json"
        try:
            old = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            old = None
        if old and old.get("histNo") == it.get("histNo"):
            skipped += 1
            continue
        try:
            versions = []
            have = {v["histNo"]: v for v in (old or {}).get("versions", [])}
            for v in history(sess, it):
                if v["histNo"] in have:
                    versions.append(have[v["histNo"]])
                    continue
                detail = fo.parse_detail(fo.api_json(sess, fo.SERVICE_URL, {"target": "ordin", "MST": v["histNo"]}))
                time.sleep(fo.SLEEP)
                if detail:
                    versions.append(dict(v, law=solar.law_groups(detail["blocks"])))
            fo.write_json(path, {"alrNo": it["alrNo"], "histNo": it.get("histNo"), "versions": versions})
            done += 1
            fails_in_row = 0
            print(f"  {it['org']}: 지난 시행본 {len(versions)}건")
        except Exception as e:
            failed += 1
            fails_in_row += 1
            print(f"  {it['org']}: 실패 — {fo.mask(e)}")
            if fails_in_row >= 5:
                print("연속 5건 실패 → 여기서 멈춥니다. 다음 실행에서 이어 받습니다.")
                break
    print(f"새로 받음 {done} / 그대로 {skipped} / 실패 {failed}")


if __name__ == "__main__":
    main()
