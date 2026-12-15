import csv
import io
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

MARKET_SOURCES = [
    {
        "id": "ota_veg",
        "market_name": "大田市場（青果）",
        "default_category": "veg",
        "index_url_template": "https://www.shijou-nippo.metro.tokyo.lg.jp/SN/{ym}/{ymd}/Sei/SN_Sei_Ota_index.html",
        "fallback_csv_templates": [
            "https://www.shijou-nippo.metro.tokyo.lg.jp/SN/{ym}/{ymd}/Sei/Sei_K2.csv",
        ],
    },
    {
        "id": "toyosu_fish",
        "market_name": "豊洲市場（水産）",
        "default_category": "fish",
        "index_url_template": "https://www.shijou-nippo.metro.tokyo.lg.jp/SN/{ym}/{ymd}/Sui/SN_Sui_Toyosu_index.html",
        "fallback_csv_templates": [
            "https://www.shijou-nippo.metro.tokyo.lg.jp/SN/{ym}/{ymd}/Sui/Sui_K1.csv",
        ],
    },
]

HISTORY_FILE = "history.json"
OUTPUT_FILE = "market_data.json"
MAX_HISTORY_DAYS = 90
USER_AGENT = "ShunkaMarketIndexBot/1.0 (daily-batch)"

ITEM_ALIASES = {
    "キャベツ": "キャベツ",
    "だいこん": "だいこん",
    "はくさい": "はくさい",
    "トマト": "トマト",
    "レタス": "レタス",
    "ほうれんそう": "ほうれんそう",
    "ねぎ": "ねぎ",
    "長ねぎ": "ねぎ",
    "たまねぎ": "たまねぎ",
    "ばれいしょ": "ばれいしょ",
    "じゃがいも": "ばれいしょ",
    "にんじん": "にんじん",
    "きゅうり": "きゅうり",
    "なす": "なす",
    "ピーマン": "ピーマン",
    "ブロッコリー": "ブロッコリー",
    "こまつな": "こまつな",
    "ごぼう": "ごぼう",
    "さといも": "さといも",
    "さつまいも": "さつまいも",
    "れんこん": "れんこん",
    "かぼちゃ": "かぼちゃ",
    "アスパラガス": "アスパラガス",
    "生しいたけ": "しいたけ",
    "しいたけ": "しいたけ",
    "えのきたけ": "えのきたけ",
    "ぶなしめじ": "ぶなしめじ",
    "うんしゅうみかん": "みかん",
    "みかん": "みかん",
    "りんご": "りんご",
    "いちご": "いちご",
    "バナナ": "バナナ",
    "キウイフルーツ": "キウイ",
    "ブリ": "ぶり",
    "ワラサ": "ぶり",
    "サケ": "サーモン",
    "ギンザケ": "サーモン",
    "トラウトサーモン": "サーモン",
    "マダイ": "まだい",
    "スルメイカ": "するめいか",
    "ヤリイカ": "やりいか",
    "マダコ": "たこ",
    "ミズダコ": "たこ",
    "マサバ": "さば",
    "ゴマサバ": "さば",
    "サバ": "さば",
    "アジ": "あじ",
    "マアジ": "あじ",
    "サンマ": "さんま",
    "マイワシ": "いわし",
    "イワシ": "いわし",
    "カツオ": "かつお",
    "クロマグロ": "本まぐろ",
    "ホンマグロ": "本まぐろ",
    "まぐろ（生鮮）": "本まぐろ",
    "メバチ": "めばちまぐろ",
    "ホタテガイ": "ほたて",
    "ホタテ": "ほたて",
    "アサリ": "あさり",
    "カキ": "かき",
    "むきかき": "かき",
    "バナメイエビ": "えび",
    "ブラックタイガー": "えび",
    "アマエビ": "甘えび",
    "タラ": "たら",
    "マダラ": "たら",
    "サワラ": "さわら",
    "キンメダイ": "きんめだい",
    "ヒラメ": "ひらめ",
    "カレイ": "かれい",
    "シラス": "しらす",
}

FRUIT_ITEMS = {"みかん", "りんご", "いちご", "バナナ", "キウイ", "ぶどう", "なし", "もも", "メロン"}

NORMAL_PRICES_PER_KG = {
    "キャベツ": 145, "だいこん": 120, "はくさい": 115, "トマト": 460,
    "レタス": 250, "ほうれんそう": 540, "ねぎ": 380, "たまねぎ": 165,
    "ばれいしょ": 175, "にんじん": 180, "きゅうり": 320, "なす": 360,
    "ピーマン": 430, "ブロッコリー": 410, "みかん": 310, "りんご": 360,
    "いちご": 1450, "ぶり": 1180, "サーモン": 1520, "まだい": 1250,
    "するめいか": 880, "たこ": 1450, "さば": 480, "あじ": 650,
    "さんま": 780, "いわし": 390, "かつお": 950, "本まぐろ": 3600,
    "ほたて": 1120, "あさり": 740, "かき": 1350,
}


def get_target_date_str() -> tuple[str, str, str]:
    jst = timezone(timedelta(hours=9), "JST")
    env_date = os.environ.get("TARGET_DATE", "").strip()
    if env_date and re.match(r"^\d{8}$", env_date):
        dt = datetime.strptime(env_date, "%Y%m%d").replace(tzinfo=jst)
    else:
        dt = datetime.now(jst)
    return dt.strftime("%Y%m"), dt.strftime("%Y%m%d"), dt.strftime("%Y-%m-%d")


def fetch_text(url: str) -> str | None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            raw = res.read()
            if b"utf-8" in raw[:500].lower():
                return raw.decode("utf-8", errors="replace")
            return raw.decode("cp932", errors="replace")
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        print(f"[WARN] HTTP {e.code}: {url}")
        return None
    except Exception as e:
        print(f"[WARN] 取得失敗 ({url}): {e}")
        return None


def resolve_csv_urls(source: dict, ym: str, ymd: str) -> list[str]:
    index_url = source["index_url_template"].format(ym=ym, ymd=ymd)
    html = fetch_text(index_url)
    csv_urls: list[str] = []
    if html:
        matches = re.findall(r'href=["\']([^"\']+\.csv)["\']', html, flags=re.IGNORECASE)
        for href in matches:
            full_url = urllib.parse.urljoin(index_url, href)
            if full_url not in csv_urls:
                csv_urls.append(full_url)
    if not csv_urls:
        for tpl in source.get("fallback_csv_templates", []):
            csv_urls.append(tpl.format(ym=ym, ymd=ymd))
    return csv_urls


def normalize_item_name(raw_name: str) -> str | None:
    cleaned = raw_name.strip().replace("　", " ")
    if not cleaned:
        return None
    if cleaned in ITEM_ALIASES:
        return ITEM_ALIASES[cleaned]
    base_name = re.split(r"[・（(]", cleaned)[0].strip()
    if base_name in ITEM_ALIASES:
        return ITEM_ALIASES[base_name]
    return None


def parse_int(val: str) -> int | None:
    cleaned = val.replace(",", "").strip()
    if not cleaned or cleaned in ("－", "-", "―"):
        return None
    try:
        return int(float(cleaned))
    except ValueError:
        return None


def parse_weight_kg(unit_str: str) -> float | None:
    u = unit_str.strip().lower().replace("ｋｇ", "kg").replace("ｇ", "g")
    if u in ("kg", "キロ", "1キロ"):
        return 1.0
    m_kg = re.match(r"^(\d+(?:\.\d+)?)\s*(?:kg|キロ)$", u)
    if m_kg:
        return float(m_kg.group(1))
    m_g = re.match(r"^(\d+(?:\.\d+)?)\s*(?:g|グラム)$", u)
    if m_g:
        return float(m_g.group(1)) / 1000.0
    return None


def detect_column_map(row: list[str]) -> dict[str, int] | None:
    joined = "".join(row)
    if "品名" not in joined or "中値" not in joined:
        return None
    col_map: dict[str, int] = {}
    for idx, cell in enumerate(row):
        c = cell.strip()
        if c == "品名":
            col_map["name"] = idx
        elif c == "卸売数量":
            col_map["volume"] = idx
        elif c == "産地":
            col_map["origin"] = idx
        elif c == "単位":
            col_map["unit"] = idx
        elif c == "高値":
            col_map["high"] = idx
        elif c == "中値":
            col_map["mid"] = idx
        elif c == "安値":
            col_map["low"] = idx
    return col_map if ("name" in col_map and "mid" in col_map) else None


def parse_market_csv(raw_csv: str, source: dict, best_lots: dict[str, dict]) -> None:
    reader = csv.reader(io.StringIO(raw_csv))
    col_map = {
        "name": 0,
        "volume": 3,
        "origin": 5 if source["default_category"] == "veg" else 4,
        "unit": 6 if source["default_category"] == "veg" else 5,
        "high": 7 if source["default_category"] == "veg" else 6,
        "mid": 8 if source["default_category"] == "veg" else 7,
        "low": 9 if source["default_category"] == "veg" else 8,
    }
    last_raw_name = ""

    for row in reader:
        if not row or len(row) < 6:
            continue
        detected = detect_column_map(row)
        if detected:
            col_map = detected
            last_raw_name = ""
            continue
        if len(row) <= max(col_map.values()):
            continue

        raw_name_cell = row[col_map["name"]].strip()
        if raw_name_cell:
            last_raw_name = raw_name_cell

        unified_name = normalize_item_name(last_raw_name)
        if not unified_name:
            continue

        mid_raw = parse_int(row[col_map["mid"]])
        if mid_raw is None or mid_raw <= 0:
            continue

        high_raw = parse_int(row[col_map.get("high", -1)]) if "high" in col_map else None
        low_raw = parse_int(row[col_map.get("low", -1)]) if "low" in col_map else None
        volume = parse_int(row[col_map.get("volume", -1)]) or 0
        origin = row[col_map["origin"]].strip() if "origin" in col_map else ""
        unit_str = row[col_map["unit"]].strip() if "unit" in col_map else "1kg"

        weight_kg = parse_weight_kg(unit_str)
        if weight_kg is not None and weight_kg > 0:
            is_kg_based = True
            mid_per_kg = round(mid_raw / weight_kg)
            high_per_kg = round((high_raw if high_raw is not None else mid_raw) / weight_kg)
            low_per_kg = round((low_raw if low_raw is not None else mid_raw) / weight_kg)
        else:
            is_kg_based = False
            mid_per_kg = mid_raw
            high_per_kg = high_raw if high_raw is not None else mid_raw
            low_per_kg = low_raw if low_raw is not None else mid_raw

        category = "fruit" if unified_name in FRUIT_ITEMS else source["default_category"]

        candidate = {
            "name": unified_name,
            "category": category,
            "market": source["market_name"],
            "origin": origin if origin and origin not in ("－", "-") else "国内産",
            "raw_unit": unit_str,
            "volume": volume,
            "is_kg_based": is_kg_based,
            "high": high_per_kg,
            "mid": mid_per_kg,
            "low": low_per_kg,
        }

        prev = best_lots.get(unified_name)
        if prev is None or (candidate["is_kg_based"], candidate["volume"]) > (
            prev["is_kg_based"],
            prev["volume"],
        ):
            best_lots[unified_name] = candidate


def load_history() -> dict:
    if not os.path.exists(HISTORY_FILE):
        return {"records": {}}
    with open(HISTORY_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_json(filepath: str, data: dict) -> None:
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def update_pipeline() -> None:
    ym, ymd, iso_date = get_target_date_str()
    best_lots: dict[str, dict] = {}
    fetched_markets: list[str] = []

    for source in MARKET_SOURCES:
        csv_urls = resolve_csv_urls(source, ym, ymd)
        market_hit = False
        for url in csv_urls:
            raw_csv = fetch_text(url)
            if raw_csv:
                parse_market_csv(raw_csv, source, best_lots)
                market_hit = True
            time.sleep(0.5)

        if market_hit:
            fetched_markets.append(source["market_name"])
            print(f"[{iso_date}] {source['market_name']} のデータを取得しました。")
        else:
            print(f"[{iso_date}] {source['market_name']} は休市日または未公開です。")

    if not best_lots:
        print(f"[{iso_date}] 有効な市場データが取得できなかったため更新をスキップします。")
        return

    history = load_history()
    records: dict = history.setdefault("records", {})
    records[iso_date] = best_lots

    sorted_dates = sorted(records.keys())
    if len(sorted_dates) > MAX_HISTORY_DAYS:
        for old_date in sorted_dates[:-MAX_HISTORY_DAYS]:
            del records[old_date]
        sorted_dates = sorted(records.keys())

    save_json(HISTORY_FILE, history)

    jst = timezone(timedelta(hours=9), "JST")
    summary_items = []

    for name, current in best_lots.items():
        current_mid = current["mid"]
        item_dates = [d for d in sorted_dates if name in records[d]]
        past_dates = [d for d in item_dates if d < iso_date]

        if past_dates:
            prev_date = past_dates[-1]
            prev_mid = records[prev_date][name]["mid"]
            diff_prev_yen = current_mid - prev_mid
            diff_prev_pct = round((diff_prev_yen / prev_mid) * 100, 1) if prev_mid else 0.0
        else:
            prev_date = None
            prev_mid = None
            diff_prev_yen = 0
            diff_prev_pct = 0.0

        if name in NORMAL_PRICES_PER_KG:
            normal_mid = NORMAL_PRICES_PER_KG[name]
            normal_basis = "seasonal_baseline"
        elif past_dates:
            past_mids = [records[d][name]["mid"] for d in past_dates]
            normal_mid = round(sum(past_mids) / len(past_mids))
            normal_basis = "rolling_avg"
        else:
            normal_mid = current_mid
            normal_basis = "initial_day"

        diff_normal_yen = current_mid - normal_mid
        diff_normal_pct = round((diff_normal_yen / normal_mid) * 100, 1) if normal_mid else 0.0

        chart_series = [
            {
                "date": d,
                "mid": records[d][name]["mid"],
                "high": records[d][name]["high"],
                "low": records[d][name]["low"],
            }
            for d in item_dates
        ]

        summary_items.append(
            {
                "name": name,
                "category": current["category"],
                "market": current["market"],
                "unit": "1kg",
                "origin": current["origin"],
                "price": {
                    "high": current["high"],
                    "mid": current_mid,
                    "low": current["low"],
                },
                "prev_comparison": {
                    "prev_date": prev_date,
                    "prev_mid": prev_mid,
                    "diff_yen": diff_prev_yen,
                    "diff_pct": diff_prev_pct,
                },
                "normal_comparison": {
                    "normal_mid": normal_mid,
                    "basis": normal_basis,
                    "diff_yen": diff_normal_yen,
                    "diff_pct": diff_normal_pct,
                },
                "history_90d": chart_series,
            }
        )

    market_label = "・".join(fetched_markets) if fetched_markets else "大田市場・豊洲市場"
    market_output = {
        "updated_at": datetime.now(jst).strftime("%Y-%m-%d %H:%M JST"),
        "market_date": iso_date,
        "source": f"東京都中央卸売市場日報（{market_label}）",
        "items": summary_items,
    }
    save_json(OUTPUT_FILE, market_output)
    print(f"[{iso_date}] {OUTPUT_FILE} を出力しました（統合品目数: {len(summary_items)}件）。")


if __name__ == "__main__":
    update_pipeline()
