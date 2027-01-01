#!/usr/bin/env python3
"""Update the published Kos <-> Nisyros ferry timetable for excursie-nisyros.html.

Greek Travel Pages publishes the timetable as an HTML table, but only after a
small visitor check that sets a gtpv cookie. This script does that check, reads
the tables for both directions, expands the sailing days into real dates and
writes nisyros-ferries.json at the repo root.

If the download or parsing fails, the previous file stays untouched.
"""
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta
from html import unescape
from http.cookiejar import CookieJar
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "nisyros-ferries.json"
ATHENS = ZoneInfo("Europe/Athens")
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
PAGES = {
    "outbound": "https://www.gtp.gr/ferries/kosport/nissyrosport",
    "inbound": "https://www.gtp.gr/ferries/nissyrosport/kosport",
}
HORIZON_DAYS = 14
WEEKDAYS = {"Mon": 0, "Tue": 1, "Wed": 2, "Thu": 3, "Fri": 4, "Sat": 5, "Sun": 6}
NL_DAYS = ["ma", "di", "wo", "do", "vr", "za", "zo"]
NL_MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"]
CAR_OPERATORS = ("Blue Star", "SAOS", "ANEM")


def fetch(url):
    jar = CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    headers = {"User-Agent": UA, "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en"}
    body = ""
    for _ in range(3):
        try:
            with opener.open(urllib.request.Request(url, headers=headers), timeout=40) as response:
                body = response.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as error:
            # The visitor check answers 503 with the page that sets the cookie.
            if error.code != 503:
                raise
            body = error.read().decode("utf-8", "replace")
        if "season-row" in body:
            return body
        match = re.search(r'document\.cookie="(gtpv=[^;"]+)', body)
        if not match:
            break
        headers["Cookie"] = match.group(1)
    raise RuntimeError("No timetable table returned by " + url)


def text(cell):
    cell = re.sub(r"<!--.*?-->", "", cell)
    cell = re.sub(r'<span class="leg"', '\n<span class="leg"', cell)
    cell = unescape(re.sub(r"<[^>]+>", " ", cell))
    return "\n".join(" ".join(line.split()) for line in cell.splitlines() if line.strip())


def parse_date(value):
    return datetime.strptime(value, "%d-%m-%Y").date()


def parse_rows(page):
    rows = []
    for row in re.findall(r'<tr role="row" class="season-row"[\s\S]*?</tr>', page):
        cells = re.findall(r"<td[^>]*>([\s\S]*?)</td>", row)
        if len(cells) < 5:
            continue
        times = text(cells[0]).replace("\n", " ")
        dep = re.search(r"\d\d:\d\d", times)
        arr = re.search(r"arrives (\d\d:\d\d)(\s*\(\+1d\))?", times)
        who = text(cells[1]).replace("\n", " ")
        if not dep or not arr:
            continue
        rows.append({
            "departure": dep.group(0),
            "arrival": arr.group(1),
            "arrivalNextDay": bool(arr.group(2)),
            "who": who,
            "days": text(cells[3]),
            "vehicle": text(cells[4]),
        })
    if not rows:
        raise RuntimeError("Timetable table has no sailings")
    return rows


def operator_of(who):
    if "Blue Star" in who:
        return "Blue Star Ferries"
    if "SAOS" in who:
        return "SAOS Ferries"
    if "ANEM" in who:
        return "ANEM"
    if "Seajets" in who:
        return "Seajets"
    if "Dodekanisos" in who:
        return "Dodekanisos Seaways"
    return who.split(" · ")[0].strip()


def vessel_of(who):
    match = re.search(r"\)\s+(.+?)\s*\([A-Z0-9]+\)", who) or re.search(r"(?:Ferries|Seaways|Seajets)\s+(.+?)\s*\([A-Z0-9]+\)", who)
    return match.group(1).strip() if match else ""


def expand(days, warnings):
    """Return the dates on which a timetable row sails."""
    found = set()
    for leg in days.split("\n"):
        leg = leg.strip("| ").strip()
        if not leg:
            continue
        dates = re.findall(r"\d\d-\d\d-\d{4}", leg)
        if leg.startswith("Operates on"):
            found.update(parse_date(x) for x in dates)
            continue
        match = re.match(r"([A-Za-z, ]+?)\s*·\s*(.*)", leg)
        if not match:
            warnings.append(leg)
            continue
        names = [w.strip() for w in match.group(1).split(",")]
        if any(n not in WEEKDAYS for n in names):
            warnings.append(leg)
            continue
        weekdays = {WEEKDAYS[n] for n in names}
        rest = match.group(2)
        if rest.startswith("until") and dates:
            start, end = parse_date(dates[0]) - timedelta(days=400), parse_date(dates[0])
        elif rest.startswith("from") and dates:
            start, end = parse_date(dates[0]), parse_date(dates[0]) + timedelta(days=400)
        elif " to " in rest and len(dates) >= 2:
            start, end = parse_date(dates[0]), parse_date(dates[1])
        elif len(dates) == 1:
            start = end = parse_date(dates[0])
        else:
            warnings.append(leg)
            continue
        day = start
        while day <= end:
            if day.weekday() in weekdays:
                found.add(day)
            day += timedelta(days=1)
    return found


def label(day):
    return "%s %d %s" % (NL_DAYS[day.weekday()], day.day, NL_MONTHS[day.month - 1])


def sailings(rows, today, warnings):
    end = today + timedelta(days=HORIZON_DAYS - 1)
    result = []
    for row in rows:
        operator = operator_of(row["who"])
        kind = "catamaran" if "Catamaran" in row["who"] else "carFerry"
        takes = "Takes vehicles" in row["vehicle"]
        for day in sorted(expand(row["days"], warnings)):
            if today <= day <= end:
                result.append({
                    "date": day.isoformat(),
                    "day": label(day),
                    "departure": row["departure"],
                    "arrival": row["arrival"],
                    "arrivalNextDay": row["arrivalNextDay"],
                    "operator": operator,
                    "vessel": vessel_of(row["who"]),
                    "kind": kind,
                    "takesVehicles": takes,
                })
    result.sort(key=lambda s: (s["date"], s["departure"]))
    return result


def group(items, kind):
    return [s for s in items if s["kind"] == kind]


def main():
    today = datetime.now(ATHENS).date()
    warnings = []
    pages = {key: fetch(url) for key, url in PAGES.items()}
    out = sailings(parse_rows(pages["outbound"]), today, warnings)
    back = sailings(parse_rows(pages["inbound"]), today, warnings)
    if warnings:
        print("Unparsed day rules:", warnings, file=sys.stderr)
    updated = re.search(r"Timetable last updated:[\s\S]{0,200}?(\d\d-\d\d-\d{4})", pages["outbound"])
    cats = group(out, "catamaran") + group(back, "catamaran")
    cat_ops = sorted({s["operator"] for s in cats})
    data = {
        "updatedAt": datetime.now(ATHENS).isoformat(timespec="minutes"),
        "source": "Greek Travel Pages",
        "sourceUpdated": parse_date(updated.group(1)).isoformat() if updated else None,
        "from": today.isoformat(),
        "to": (today + timedelta(days=HORIZON_DAYS - 1)).isoformat(),
        "carFerries": {
            "operators": sorted({s["operator"] for s in group(out, "carFerry") + group(back, "carFerry")}),
            "takesVehicles": True,
            "outbound": group(out, "carFerry"),
            "return": group(back, "carFerry"),
        },
        "fastCatamaran": {
            "operators": cat_ops,
            "takesVehicles": any(s["takesVehicles"] for s in cats) if cats else None,
            "passengersOnly": all(not s["takesVehicles"] for s in cats) if cats else None,
            "outbound": group(out, "catamaran"),
            "return": group(back, "catamaran"),
        },
    }
    if not data["carFerries"]["outbound"] and not data["fastCatamaran"]["outbound"]:
        raise RuntimeError("No upcoming sailings found; keeping the previous file")
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("Wrote", OUT.name, "with", len(out), "outbound and", len(back), "return sailings")


if __name__ == "__main__":
    main()
