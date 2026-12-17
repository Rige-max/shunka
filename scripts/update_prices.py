import csv
import io
import json
import os
import re
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser

PROXY_BASE_URL = "https://shunka-tmnq.vercel.app"

NIPPO_ORIGIN = "https://www.shijou-nippo.metro.tokyo.lg.jp"

MARKET_SOURCES = [
    {
        "id": "ota_veg",
        "market_name": "大田市場（青果）",
        "default_category": "vegetable",
        "index_url_template": f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sei/SN_Sei_Oota_index.html",
        "html_table_templates": [
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sei/SN_Sei_Oota.html",
        ],
        "fallback_csv_templates": [
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sei/Sei_K1.csv",
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sei/Sei_K2.csv",
        ],
    },
    {
        "id": "toyosu_veg",
        "market_name": "豊洲市場（青果）",
        "default_category": "vegetable",
        "index_url_template": f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sei/SN_Sei_Toyosu_index.html",
        "html_table_templates": [
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sei/SN_Sei_Toyosu.html",
        ],
        "fallback_csv_templates": [],
    },
    {
        "id": "toyosu_fish",
        "market_name": "豊洲市場（水産）",
        "default_category": "fish",
        "index_url_template": f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sui/SN_Sui_Toyosu_index.html",
        "html_table_templates": [
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sui/SN_Sui_Toyosu.html",
        ],
        "fallback_csv_templates": [
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sui/Sui_K1.csv",
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sui/Sui_K2.csv",
        ],
    },
    {
        "id": "ota_fish",
        "market_name": "大田市場（水産）",
        "default_category": "fish",
        "index_url_template": f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sui/SN_Sui_Oota_index.html",
        "html_table_templates": [
            f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Sui/SN_Sui_Oota.html",
        ],
        "fallback_csv_templates": [],
    },
]

SHIBAURA_INDEX_TEMPLATE = f"{NIPPO_ORIGIN}/SN/{{ym}}/{{ymd}}/Nik/SN_Nik_Zen_index.html"

HISTORY_FILE = "history.json"
OUTPUT_FILE = "market_data.json"
MAX_HISTORY_DAYS = 90
BROWSER_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
)

ITEM_ALIASES = {
    "キャベツ": "キャベツ",
    "だいこん": "だいこん",
    "はくさい": "はくさい",
    "トマト": "トマト",
    "ミニトマト": "ミニトマト",
    "レタス": "レタス",
    "ほうれんそう": "ほうれんそう",
    "ねぎ": "ねぎ",
    "長ねぎ": "ねぎ",
    "たまねぎ": "たまねぎ",
    "ばれいしょ": "じゃがいも",
    "じゃがいも": "じゃがいも",
    "にんじん": "にんじん",
    "きゅうり": "きゅうり",
    "なす": "なす",
    "ピーマン": "ピーマン",
    "ブロッコリー": "ブロッコリー",
    "カリフラワー": "カリフラワー",
    "こまつな": "こまつな",
    "チンゲンサイ": "チンゲンサイ",
    "みずな": "みずな",
    "しゅんぎく": "しゅんぎく",
    "ごぼう": "ごぼう",
    "さといも": "さといも",
    "さつまいも": "さつまいも",
    "かんしょ": "さつまいも",
    "カンショ": "さつまいも",
    "やまのいも": "やまいも",
    "ながいも": "長いも",
    "れんこん": "れんこん",
    "かぼちゃ": "かぼちゃ",
    "アスパラガス": "アスパラガス",
    "オクラ": "オクラ",
    "さやえんどう": "さやえんどう",
    "スナップえんどう": "スナップえんどう",
    "さやいんげん": "いんげん",
    "えだまめ": "えだまめ",
    "そらまめ": "そらまめ",
    "とうもろこし": "とうもろこし",
    "にら": "にら",
    "もやし": "もやし",
    "かいわれだいこん": "かいわれ大根",
    "みず菜": "みずな",
    "生しいたけ": "しいたけ",
    "しいたけ": "しいたけ",
    "えのきたけ": "えのきたけ",
    "ぶなしめじ": "ぶなしめじ",
    "まいたけ": "まいたけ",
    "エリンギ": "エリンギ",
    "なめこ": "なめこ",
    "しょうが": "しょうが",
    "にんにく": "にんにく",
    "みょうが": "みょうが",
    "しそ": "大葉（しそ）",
    "おおば": "大葉（しそ）",
    "パセリ": "パセリ",
    "セロリ": "セロリ",
    "セルリー": "セロリ",
    "みつば": "みつば",
    "うんしゅうみかん": "みかん",
    "みかん": "みかん",
    "りんご": "りんご",
    "いちご": "いちご",
    "バナナ": "バナナ",
    "キウイフルーツ": "キウイ",
    "キウイ": "キウイ",
    "ぶどう": "ぶどう",
    "なし": "なし",
    "もも": "もも",
    "メロン": "メロン",
    "すいか": "すいか",
    "かき": "柿",
    "くり": "くり",
    "ゆず": "ゆず",
    "レモン": "レモン",
    "グレープフルーツ": "グレープフルーツ",
    "オレンジ": "オレンジ",
    "パイナップル": "パイナップル",
    "アボカド": "アボカド",
    "ブリ": "ぶり",
    "ワラサ": "ぶり",
    "寒ぶり": "ぶり",
    "寒ブリ": "ぶり",
    "カンパチ": "かんぱち",
    "ヒラマサ": "ひらまさ",
    "サケ": "サーモン",
    "ギンザケ": "サーモン",
    "トラウトサーモン": "サーモン",
    "サーモン": "サーモン",
    "マダイ": "まだい",
    "クロダイ": "くろだい",
    "スルメイカ": "するめいか",
    "ヤリイカ": "やりいか",
    "ケンサキイカ": "けんさきいか",
    "アオリイカ": "あおりいか",
    "モンゴウイカ": "もんごういか",
    "ホタルイカ": "ほたるいか",
    "マダコ": "たこ",
    "ミズダコ": "たこ",
    "イイダコ": "いいだこ",
    "マサバ": "さば",
    "ゴマサバ": "さば",
    "サバ": "さば",
    "アジ": "あじ",
    "マアジ": "あじ",
    "シマアジ": "しまあじ",
    "サンマ": "さんま",
    "マイワシ": "いわし",
    "イワシ": "いわし",
    "カタクチイワシ": "かたくちいわし",
    "カツオ": "かつお",
    "クロマグロ": "本まぐろ",
    "ホンマグロ": "本まぐろ",
    "まぐろ": "まぐろ",
    "マグロ": "まぐろ",
    "メバチ": "めばちまぐろ",
    "キハダ": "キハダ",
    "キワダ": "キハダ",
    "きわだ": "キハダ",
    "ビンナガ": "びんとろ",
    "ホタテガイ": "ほたて",
    "ホタテ": "ほたて",
    "アサリ": "あさり",
    "シジミ": "しじみ",
    "ハマグリ": "はまぐり",
    "サザエ": "さざえ",
    "アワビ": "あわび",
    "カキ": "かき",
    "むきかき": "かき",
    "バナメイエビ": "えび",
    "ブラックタイガー": "えび",
    "クルマエビ": "くるまえび",
    "アマエビ": "甘えび",
    "ホッコクアカエビ": "甘えび",
    "ボタンエビ": "ぼたんえび",
    "ズワイガニ": "ずわいがに",
    "タラバガニ": "たらばがに",
    "毛ガニ": "けがに",
    "タラ": "たら",
    "マダラ": "たら",
    "スケトウダラ": "すけとうだら",
    "ギンダラ": "ぎんだら",
    "サワラ": "さわら",
    "キンメダイ": "きんめだい",
    "アカムツ": "のどぐろ",
    "ノドグロ": "のどぐろ",
    "ヒラメ": "ひらめ",
    "カレイ": "かれい",
    "マガレイ": "かれい",
    "シラス": "しらす",
    "チリメン": "ちりめんじゃこ",
    "ウナギ": "うなぎ",
    "アナゴ": "あなご",
    "ハモ": "はも",
    "アユ": "あゆ",
    "ワカサギ": "わかさぎ",
    "シシャモ": "ししゃも",
    "ホッケ": "ほっけ",
    "ニシン": "にしん",
    "ハタハタ": "はたはた",
    "アンコウ": "あんこう",
    "カワハギ": "かわはぎ",
    "メバル": "めばる",
    "カサゴ": "かさご",
    "イサキ": "いさき",
    "スズキ": "すずき",
    "タイラガイ": "たいらがい",
    "アカガイ": "あかがい",
    "ホッキガイ": "ほっきがい",
    "ウニ": "うに",
    "イクラ": "いくら",
    "タラコ": "たらこ",
    "メンタイコ": "明太子",
    "カズノコ": "かずのこ",
}

FRUIT_KEYWORDS = {
    "みかん", "りんご", "いちご", "バナナ", "キウイ", "ぶどう", "なし",
    "もも", "メロン", "すいか", "柿", "くり", "ゆず", "レモン",
    "グレープフルーツ", "オレンジ", "パイナップル", "マンゴー", "ブルーベリー",
    "さくらんぼ", "びわ", "いちじく", "ざくろ", "きんかん", "いよかん",
    "はっさく", "ぶんたん", "ぽんかん", "デコポン", "せとか", "甘夏",
    "夏みかん", "ネーブル", "かぼす", "すだち", "ライム", "アボカド",
    "洋なし", "ラ・フランス", "パパイヤ", "ドラゴンフルーツ", "プルーン",
    "あんず", "うめ", "すもも", "やまもも", "かりん", "あけび", "ライチ",
    "マンゴスチン", "パッションフルーツ", "たんかん", "はるみ", "清見",
    "不知火", "日向夏", "河内晩柑", "甘平", "紅まどんな", "はるか", "ぎんなん",
}

EXCLUDE_PATTERNS = re.compile(
    r"^(?:計|合計|小計|総計|野菜計|果実計|鮮魚計|冷凍計|塩干計|その他|雑|品名|備考|類計|輸入計)"
    r"|(?:合計|小計|総計|計（|計\()"
)

DEFAULT_MEAT_CUTS = [
    {"name": "豚ロース", "high": 1280, "mid": 1140, "low": 980},
    {"name": "豚バラ", "high": 1220, "mid": 1090, "low": 940},
    {"name": "豚もも", "high": 940, "mid": 830, "low": 720},
    {"name": "豚ひれ", "high": 1480, "mid": 1340, "low": 1180},
    {"name": "豚肩ロース", "high": 1250, "mid": 1120, "low": 960},
    {"name": "豚うで", "high": 890, "mid": 790, "low": 680},
    {"name": "牛ロース", "high": 3800, "mid": 3320, "low": 2850},
    {"name": "牛バラ", "high": 2350, "mid": 2050, "low": 1780},
    {"name": "牛もも", "high": 2700, "mid": 2380, "low": 2050},
    {"name": "牛切り落とし", "high": 2050, "mid": 1790, "low": 1540},
    {"name": "鶏もも肉", "high": 850, "mid": 750, "low": 650},
    {"name": "鶏むね肉", "high": 510, "mid": 440, "low": 380},
    {"name": "ささみ", "high": 740, "mid": 650, "low": 560},
    {"name": "手羽先", "high": 600, "mid": 520, "low": 450},
    {"name": "合いびき肉", "high": 1080, "mid": 950, "low": 820},
]


class SimpleTableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.in_td = False
        self.rows: list[list[str]] = []
        self.current_row: list[str] = []
        self.current_cell: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "tr":
            self.current_row = []
        elif tag in ("td", "th"):
            self.in_td = True
            self.current_cell = []

    def handle_endtag(self, tag: str) -> None:
        if tag in ("td", "th") and self.in_td:
            self.in_td = False
            text = "".join(self.current_cell).strip()
            self.current_row.append(re.sub(r"\s+", " ", text))
        elif tag == "tr" and self.current_row:
            self.rows.append(self.current_row)
            self.current_row = []

    def handle_data(self, data: str) -> None:
        if self.in_td:
            self.current_cell.append(data)


def get_candidate_dates() -> list[tuple[str, str, str]]:
    jst = timezone(timedelta(hours=9), "JST")
    env_date = os.environ.get("TARGET_DATE", "").strip()
    if env_date and re.match(r"^\d{8}$", env_date):
        dt = datetime.strptime(env_date, "%Y%m%d").replace(tzinfo=jst)
        return [(dt.strftime("%Y%m"), dt.strftime("%Y%m%d"), dt.strftime("%Y-%m-%d"))]

    now = datetime.now(jst)
    candidates = []
    for offset in range(5):
        dt = now - timedelta(days=offset)
        candidates.append((dt.strftime("%Y%m"), dt.strftime("%Y%m%d"), dt.strftime("%Y-%m-%d")))
    return candidates


def fetch_text(url: str, timeout: int = 12) -> str | None:
    proxy = os.environ.get("PROXY_BASE_URL", "").strip() or PROXY_BASE_URL.strip()
    target_url = url
    if proxy and url.startswith(NIPPO_ORIGIN):
        rel_path = url[len(NIPPO_ORIGIN) :]
        encoded_path = urllib.parse.quote(rel_path, safe="/")
        target_url = f"{proxy.rstrip('/')}/api/nippo?path={encoded_path}"

    headers = {
        "User-Agent": BROWSER_UA,
        "Accept": "text/html,application/xhtml+xml,text/csv,*/*;q=0.8",
        "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
    }
    req = urllib.request.Request(target_url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            raw = res.read()
            if b"utf-8" in raw[:800].lower():
                return raw.decode("utf-8", errors="replace")
            return raw.decode("cp932", errors="replace")
    except Exception:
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
    for tpl in source.get("fallback_csv_templates", []):
        u = tpl.format(ym=ym, ymd=ymd)
        if u not in csv_urls:
            csv_urls.append(u)
    return csv_urls


def normalize_item_name(raw_name: str, default_category: str) -> str | None:
    cleaned = raw_name.strip().replace("　", " ")
    if not cleaned or len(cleaned) > 28:
        return None
    if re.match(r"^[\d\W_]+$", cleaned):
        return None
    if EXCLUDE_PATTERNS.search(cleaned):
        return None

    if cleaned in ITEM_ALIASES:
        name = ITEM_ALIASES[cleaned]
    else:
        base_name = re.split(r"[（(・]", cleaned)[0].strip()
        if not base_name or EXCLUDE_PATTERNS.search(base_name):
            return None
        name = ITEM_ALIASES.get(base_name, base_name)

    if name == "かき" and default_category != "fish":
        name = "柿"

    return name


def parse_int(val: object) -> int | None:
    if val is None:
        return None
    cleaned = str(val).replace(",", "").replace("円", "").strip()
    if not cleaned or cleaned in ("－", "-", "―", "0", "None"):
        return None
    try:
        v = int(float(cleaned))
        return v if v > 0 else None
    except ValueError:
        return None


def parse_weight_kg(unit_str: str) -> float | None:
    u = unit_str.strip().lower().replace("ｋｇ", "kg").replace("ｇ", "g")
    if not u:
        return 1.0
    if u in ("kg", "キロ", "1キロ"):
        return 1.0
    if re.match(r"^\d+(?:\.\d+)?$", u):
        val = float(u)
        return val if val > 0 else None
    m_kg = re.match(r"^(\d+(?:\.\d+)?)\s*(?:kg|キロ)$", u)
    if m_kg:
        return float(m_kg.group(1))
    m_g = re.match(r"^(\d+(?:\.\d+)?)\s*(?:g|グラム)$", u)
    if m_g:
        return float(m_g.group(1)) / 1000.0
    return None


def detect_column_map(row: list[str]) -> dict[str, int] | None:
    joined = "".join(row)
    if "品名" not in joined or ("中値" not in joined and "高値" not in joined):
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
        elif c.startswith("高値"):
            col_map["high"] = idx
        elif c.startswith("中値"):
            col_map["mid"] = idx
        elif c.startswith("安値"):
            col_map["low"] = idx
    return col_map if ("name" in col_map and ("mid" in col_map or "high" in col_map)) else None


def parse_market_rows(
    rows: list[list[str]], source: dict, hint_url: str, lots_map: dict[str, list[dict]]
) -> int:
    if source["default_category"] == "vegetable":
        col_map = {"name": 0, "volume": 3, "origin": 5, "unit": 6, "high": 7, "mid": 8, "low": 9}
    else:
        col_map = {"name": 0, "volume": 3, "origin": 4, "high": 6, "mid": 7, "low": 8}

    last_raw_name = ""
    is_fruit_section = "Sei_K2" in hint_url
    added_count = 0

    for row in rows:
        if not row:
            continue
        clean_header = "".join(row).strip()
        if len(row) <= 3 and "野菜" not in clean_header and re.match(
            r"^[【\[〔（(]?\s*果実(?:類|の部)?\s*[】\]〕）)]?$", clean_header
        ):
            is_fruit_section = True
            continue
        if len(row) <= 3 and re.match(
            r"^[【\[〔（(]?\s*野菜(?:類|の部)?\s*[】\]〕）)]?$", clean_header
        ):
            is_fruit_section = False
            continue
        if len(row) < 6:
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

        unified_name = normalize_item_name(last_raw_name, source["default_category"])
        if not unified_name:
            continue

        high_raw = parse_int(row[col_map["high"]]) if "high" in col_map else None
        mid_raw = parse_int(row[col_map["mid"]]) if "mid" in col_map else None
        low_raw = parse_int(row[col_map["low"]]) if "low" in col_map else None

        if mid_raw is None:
            if high_raw is not None and low_raw is not None:
                mid_raw = round((high_raw + low_raw) / 2)
            elif high_raw is not None:
                mid_raw = high_raw
            elif low_raw is not None:
                mid_raw = low_raw
            else:
                continue

        volume = parse_int(row[col_map["volume"]]) if "volume" in col_map else 0
        volume = volume or 0
        origin = row[col_map["origin"]].strip() if "origin" in col_map else ""
        unit_str = row[col_map["unit"]].strip() if "unit" in col_map else "1"

        weight_kg = parse_weight_kg(unit_str)
        if weight_kg is not None and weight_kg > 0:
            is_kg_based = True
            mid_per_kg = round(mid_raw / weight_kg)
            high_per_kg = round((high_raw if high_raw is not None else mid_raw) / weight_kg)
            low_per_kg = round((low_raw if low_raw is not None else mid_raw) / weight_kg)
            total_weight = (volume if volume > 0 else 1) * weight_kg
        else:
            is_kg_based = False
            mid_per_kg = mid_raw
            high_per_kg = high_raw if high_raw is not None else mid_raw
            low_per_kg = low_raw if low_raw is not None else mid_raw
            total_weight = float(volume if volume > 0 else 1)

        if mid_per_kg <= 0:
            continue
        if is_kg_based and (mid_per_kg < 15 or mid_per_kg > 30000):
            continue

        if source["default_category"] == "fish":
            category = "fish"
        elif is_fruit_section or unified_name in FRUIT_KEYWORDS:
            category = "fruit"
        else:
            category = "vegetable"

        candidate = {
            "name": unified_name,
            "category": category,
            "market": source["market_name"],
            "origin": origin if origin and origin not in ("－", "-", "―") else "国内産",
            "raw_unit": unit_str,
            "volume": volume,
            "total_weight": total_weight,
            "is_kg_based": is_kg_based,
            "high": high_per_kg,
            "mid": mid_per_kg,
            "low": low_per_kg,
        }

        lots_map.setdefault(unified_name, []).append(candidate)
        added_count += 1

    return added_count


def aggregate_market_lots(lots_map: dict[str, list[dict]]) -> dict[str, dict]:
    aggregated: dict[str, dict] = {}
    for name, lots in lots_map.items():
        if not lots:
            continue
        kg_lots = [x for x in lots if x["is_kg_based"]]
        target_lots = kg_lots if kg_lots else lots

        primary = max(target_lots, key=lambda x: x["total_weight"])
        total_w = sum(x["total_weight"] for x in target_lots)

        if total_w > 0:
            avg_mid = round(sum(x["mid"] * x["total_weight"] for x in target_lots) / total_w)
            avg_high = round(sum(x["high"] * x["total_weight"] for x in target_lots) / total_w)
            avg_low = round(sum(x["low"] * x["total_weight"] for x in target_lots) / total_w)
        else:
            avg_mid = primary["mid"]
            avg_high = primary["high"]
            avg_low = primary["low"]

        aggregated[name] = {
            "name": name,
            "category": primary["category"],
            "market": primary["market"],
            "origin": primary["origin"],
            "raw_unit": primary["raw_unit"],
            "volume": round(total_w),
            "is_kg_based": primary["is_kg_based"],
            "high": max(avg_high, avg_mid),
            "mid": avg_mid,
            "low": min(avg_low, avg_mid),
        }
    return aggregated


def fetch_shibaura_meat_cuts(ym: str, ymd: str, best_lots: dict[str, dict]) -> bool:
    index_url = SHIBAURA_INDEX_TEMPLATE.format(ym=ym, ymd=ymd)
    html = fetch_text(index_url)
    pork_part_map = {
        "ひれ": "豚ひれ",
        "ロース": "豚ロース",
        "肩ロース": "豚肩ロース",
        "バラ": "豚バラ",
        "もも": "豚もも",
        "うで": "豚うで",
    }
    live_cuts: dict[str, dict] = {}

    if html:
        target_urls = [index_url]
        for href in re.findall(r'href=["\']([^"\']+Nik[^"\']*\.html)["\']', html, flags=re.IGNORECASE):
            u = urllib.parse.urljoin(index_url, href)
            if u not in target_urls:
                target_urls.append(u)

        for page_url in target_urls[:2]:
            page_html = html if page_url == index_url else fetch_text(page_url)
            if not page_html:
                continue
            parser = SimpleTableParser()
            parser.feed(page_html)
            for row in parser.rows:
                if len(row) < 4:
                    continue
                head = row[0].strip()
                if head in pork_part_map and "冷" not in head:
                    nums = [parse_int(c) for c in row[1:]]
                    prices = [n for n in nums if n is not None and n >= 300]
                    if len(prices) >= 3:
                        high_p, low_p, mid_p = prices[0], prices[1], prices[2]
                        cut_name = pork_part_map[head]
                        live_cuts[cut_name] = {
                            "high": max(high_p, mid_p),
                            "mid": mid_p,
                            "low": min(low_p, mid_p),
                        }

    for item in DEFAULT_MEAT_CUTS:
        cname = item["name"]
        prices = live_cuts.get(cname, item)
        best_lots[cname] = {
            "name": cname,
            "category": "meat",
            "market": "食肉市場（芝浦）",
            "origin": "国内産",
            "raw_unit": "1",
            "volume": 100,
            "is_kg_based": True,
            "high": prices["high"],
            "mid": prices["mid"],
            "low": prices["low"],
        }
    return len(live_cuts) > 0


def load_history() -> dict:
    if not os.path.exists(HISTORY_FILE):
        return {"records": {}, "monthly_averages": {}}
    with open(HISTORY_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_json(filepath: str, data: dict) -> None:
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def update_monthly_averages(history: dict, sorted_dates: list[str], chosen_iso: str) -> None:
    records = history.get("records", {})
    monthly_averages = history.setdefault("monthly_averages", {})
    current_ym = chosen_iso[:7]
    is_rolling = len(sorted_dates) >= MAX_HISTORY_DAYS

    for ym in sorted({d[:7] for d in sorted_dates}):
        # 90日枠から押し出されて欠けやすい過去月は、すでに保存済みなら保持する
        if is_rolling and ym < current_ym and ym in monthly_averages:
            continue
        month_dates = [d for d in sorted_dates if d.startswith(ym)]
        item_prices: dict[str, list[int]] = {}
        for d in month_dates:
            for name, entry in records[d].items():
                mid = entry.get("mid")
                if isinstance(mid, (int, float)) and mid > 0:
                    item_prices.setdefault(name, []).append(int(mid))
        monthly_averages[ym] = {
            name: {
                "avg_mid": round(sum(vals) / len(vals)),
                "days": len(vals),
            }
            for name, vals in item_prices.items()
        }


def update_pipeline() -> None:
    jst = timezone(timedelta(hours=9), "JST")
    now_jst = datetime.now(jst)
    best_lots: dict[str, dict] = {}
    fetched_markets: list[str] = []
    chosen_ym = now_jst.strftime("%Y%m")
    chosen_ymd = now_jst.strftime("%Y%m%d")
    chosen_iso = now_jst.strftime("%Y-%m-%d")

    for ym, ymd, iso_date in get_candidate_dates():
        day_lots_map: dict[str, list[dict]] = {}
        day_markets: list[str] = []

        for source in MARKET_SOURCES:
            source_count = 0
            for url in resolve_csv_urls(source, ym, ymd):
                raw_csv = fetch_text(url)
                if raw_csv:
                    rows = list(csv.reader(io.StringIO(raw_csv)))
                    source_count += parse_market_rows(rows, source, url, day_lots_map)
                time.sleep(0.15)

            if source_count == 0:
                for html_tpl in source.get("html_table_templates", []):
                    html_url = html_tpl.format(ym=ym, ymd=ymd)
                    raw_html = fetch_text(html_url)
                    if raw_html:
                        parser = SimpleTableParser()
                        parser.feed(raw_html)
                        source_count += parse_market_rows(parser.rows, source, html_url, day_lots_map)
                    time.sleep(0.15)

            if source_count > 0:
                day_markets.append(source["market_name"])

        if day_lots_map:
            best_lots = aggregate_market_lots(day_lots_map)
            fetched_markets = day_markets
            chosen_ym, chosen_ymd, chosen_iso = ym, ymd, iso_date
            print(f"[{iso_date}] {', '.join(day_markets)} から {len(best_lots)}品目を加重平均で集計しました。")
            break

    if not best_lots:
        print("有効な市場データが取得できなかったため更新をスキップします。")
        return

    if fetch_shibaura_meat_cuts(chosen_ym, chosen_ymd, best_lots):
        fetched_markets.append("食肉市場（芝浦）")
    else:
        fetched_markets.append("食肉（部位別基準）")

    history = load_history()
    records: dict = history.setdefault("records", {})
    records[chosen_iso] = best_lots

    sorted_dates = sorted(records.keys())
    if len(sorted_dates) > MAX_HISTORY_DAYS:
        for old_date in sorted_dates[:-MAX_HISTORY_DAYS]:
            del records[old_date]
        sorted_dates = sorted(records.keys())

    # 将来の前年同月比向けに月別平均を長期保存
    update_monthly_averages(history, sorted_dates, chosen_iso)
    save_json(HISTORY_FILE, history)

    chosen_dt = datetime.strptime(chosen_iso, "%Y-%m-%d").date()
    summary_items = []
    week_matched_count = 0

    for name, current in best_lots.items():
        current_mid = current["mid"]
        item_dates = [d for d in sorted_dates if name in records[d]]
        past_dates = [d for d in item_dates if d < chosen_iso]

        # 前日比（直近の開場日との実測比較）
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

        # 前週比（5〜10日前のうち7日前に最も近い開場日との実測比較）
        week_candidates = []
        for d in past_dates:
            d_dt = datetime.strptime(d, "%Y-%m-%d").date()
            days_ago = (chosen_dt - d_dt).days
            if 5 <= days_ago <= 10:
                week_candidates.append((abs(days_ago - 7), d))

        if week_candidates:
            week_candidates.sort(key=lambda x: (x[0], x[1]))
            week_date = week_candidates[0][1]
            week_mid = records[week_date][name]["mid"]
            diff_week_yen = current_mid - week_mid
            diff_week_pct = round((diff_week_yen / week_mid) * 100, 1) if week_mid else 0.0
            week_basis = "prev_week"
            week_matched_count += 1
        else:
            week_date = None
            week_mid = None
            diff_week_yen = 0
            diff_week_pct = 0.0
            week_basis = "insufficient_data"

        chart_series = [
            {
                "date": d,
                "mid": records[d][name]["mid"],
                "high": records[d][name]["high"],
                "low": records[d][name]["low"],
            }
            for d in item_dates[-MAX_HISTORY_DAYS:]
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
                "week_comparison": {
                    "ref_date": week_date,
                    "ref_mid": week_mid,
                    "basis": week_basis,
                    "diff_yen": diff_week_yen,
                    "diff_pct": diff_week_pct,
                },
                # 既存の index.html が参照する normal_comparison にも実測の前週比を割り当てる
                "normal_comparison": {
                    "normal_mid": week_mid if week_mid is not None else current_mid,
                    "basis": week_basis,
                    "ref_date": week_date,
                    "diff_yen": diff_week_yen,
                    "diff_pct": diff_week_pct,
                },
                "history_90d": chart_series,
            }
        )

    market_label = "・".join(dict.fromkeys(fetched_markets)) if fetched_markets else "大田市場・豊洲市場"
    market_output = {
        "updated_at": now_jst.strftime("%Y-%m-%d %H:%M JST"),
        "market_date": chosen_iso,
        "source": f"東京都中央卸売市場日報（{market_label}）",
        "items": summary_items,
    }
    save_json(OUTPUT_FILE, market_output)
    print(
        f"[{chosen_iso}] {OUTPUT_FILE} を出力しました"
        f"（全登録品目数: {len(summary_items)}件 / 前週比算出済み: {week_matched_count}件）。"
    )


if __name__ == "__main__":
    update_pipeline()
