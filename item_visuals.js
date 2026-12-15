(function () {
  const S = 'stroke="#2d3a3a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

  const PATHS = {
    onion: `<path d="M24 11c-1.5 3.5-11 6.5-11 16a11 11 0 0 0 22 0c0-9.5-9.5-12.5-11-16z" fill="#f2dec4" ${S}/><path d="M24 11V7M24 14c-4 3-6 8-5 14M24 14c4 3 6 8 5 14" stroke="#2d3a3a" stroke-width="1.5" stroke-linecap="round"/>`,
    sprouts: `<path d="M18 35c0-8 2-14 4-19M24 36c1-8 3-14 5-19M30 35c0-7 1-12 3-16" ${S}/><circle cx="22" cy="15" r="2" fill="#e9c46a" ${S}/><circle cx="29" cy="16" r="2" fill="#e9c46a" ${S}/>`,
    cherry_tomato: `<circle cx="19" cy="28" r="7.5" fill="#e88d84" ${S}/><circle cx="30" cy="24" r="7.5" fill="#e88d84" ${S}/><path d="M19 20l-2-3M19 20l3-2M30 16l-2-3M30 16l3-2" stroke="#6a994e" stroke-width="1.8" stroke-linecap="round"/>`,
    potato: `<ellipse cx="24" cy="25" rx="13" ry="9.5" transform="rotate(-12 24 25)" fill="#e6ccb2" ${S}/><circle cx="19" cy="23" r="1.2" fill="#2d3a3a"/><circle cx="28" cy="26" r="1.2" fill="#2d3a3a"/>`,
    sweet_potato: `<path d="M11 31c1-7 13-18 26-15-1 7-13 18-26 15z" fill="#c77dff" ${S}/>`,
    root_lotus: `<circle cx="24" cy="24" r="12.5" fill="#ede0d4" ${S}/><circle cx="24" cy="18" r="1.8" fill="#2d3a3a"/><circle cx="18" cy="24" r="1.8" fill="#2d3a3a"/><circle cx="30" cy="24" r="1.8" fill="#2d3a3a"/><circle cx="21" cy="30" r="1.8" fill="#2d3a3a"/><circle cx="27" cy="30" r="1.8" fill="#2d3a3a"/>`,
    broccoli: `<path d="M21 27v9h6v-9" fill="#cfe1b9" ${S}/><path d="M15 25a5.5 5.5 0 0 1 3-9.5 6.5 6.5 0 0 1 12 0 5.5 5.5 0 0 1 3 9.5c-2 2-16 2-18 0z" fill="#84b59f" ${S}/>`,
    pumpkin: `<ellipse cx="24" cy="26" rx="13.5" ry="10.5" fill="#52796f" ${S}/><ellipse cx="24" cy="26" rx="5.5" ry="10.5" fill="#f4a261" ${S}/><path d="M24 15v-3.5" ${S}/>`,
    corn: `<ellipse cx="24" cy="23" rx="6.5" ry="12" fill="#f6bd60" ${S}/><path d="M15.5 24c0 7.5 3.8 12 8.5 13 4.7-1 8.5-5.5 8.5-13-2.8 2.8-5.6 4.5-8.5 4.5s-5.7-1.7-8.5-4.5z" fill="#84b59f" ${S}/>`,
    bean_pod: `<path d="M13 33c2-9 11-18 22-20-2 11-11 20-22 20z" fill="#95d5b2" ${S}/><circle cx="21" cy="26" r="1.7" fill="#2d3a3a"/><circle cx="26" cy="21" r="1.7" fill="#2d3a3a"/>`,
    avocado: `<path d="M24 10c-5.5 0-10.5 9.5-10.5 17a10.5 10.5 0 0 0 21 0c0-7.5-5-17-10.5-17z" fill="#b7e4c7" ${S}/><circle cx="24" cy="28.5" r="4.8" fill="#9c6644" ${S}/>`,
    ginger_garlic: `<path d="M24 12c-3 5-10.5 8-10.5 15.5 0 5 4.7 8 10.5 8s10.5-3 10.5-8c0-7.5-7.5-10.5-10.5-15.5z" fill="#faedcd" ${S}/><path d="M20 17c-2 5-2 12 0 17M28 17c2 5 2 12 0 17" stroke="#2d3a3a" stroke-width="1.5"/>`,
    mushroom: `<path d="M20 25v10h8V25" fill="#ede0d4" ${S}/><path d="M11.5 25c0-7.5 5.5-12.5 12.5-12.5s12.5 5 12.5 12.5h-25z" fill="#cbb292" ${S}/>`,
    citrus_orange: `<circle cx="24" cy="26" r="12.5" fill="#f4a261" ${S}/><path d="M24 13.5l4.5-2.5" stroke="#6a994e" stroke-width="2.2" stroke-linecap="round"/>`,
    citrus_yellow: `<ellipse cx="24" cy="25" rx="13" ry="9.5" transform="rotate(-20 24 25)" fill="#f6bd60" ${S}/>`,
    peach: `<path d="M24 16c-5.5-3-12.5 1-12.5 8.5 0 6.8 5.5 11.5 12.5 12.5 7-1 12.5-5.7 12.5-12.5 0-7.5-7-11.5-12.5-8.5z" fill="#f7cad0" ${S}/><path d="M24 16c-1.8 5-1.8 12.5 0 20" stroke="#e5989b" stroke-width="1.6"/>`,
    pear: `<path d="M24 12c-2.8 0-4.8 3.8-5.8 7.5-2 3-4.7 5-4.7 9.8a10.5 10.5 0 0 0 21 0c0-4.8-2.7-6.8-4.7-9.8-1-3.7-3-7.5-5.8-7.5z" fill="#e9c46a" ${S}/><path d="M24 12V8.5" ${S}/>`,
    melon_watermelon: `<path d="M10.5 21a13.5 13.5 0 0 0 27 0h-27z" fill="#e88d84" ${S}/><path d="M10.5 21a13.5 13.5 0 0 0 27 0" stroke="#6a994e" stroke-width="3"/><circle cx="20" cy="25" r="1.1" fill="#2d3a3a"/><circle cx="24" cy="27" r="1.1" fill="#2d3a3a"/><circle cx="28" cy="25" r="1.1" fill="#2d3a3a"/>`,
    kiwi_pineapple: `<circle cx="24" cy="25" r="12.5" fill="#b5c99a" ${S}/><circle cx="24" cy="25" r="4.5" fill="#f8f9fa"/><circle cx="24" cy="17.5" r="1" fill="#2d3a3a"/><circle cx="30.5" cy="22" r="1" fill="#2d3a3a"/><circle cx="28.5" cy="29.5" r="1" fill="#2d3a3a"/><circle cx="19.5" cy="29.5" r="1" fill="#2d3a3a"/><circle cx="17.5" cy="22" r="1" fill="#2d3a3a"/>`,
    clam: `<path d="M10.5 26c0-7.5 6-12.5 13.5-12.5s13.5 5 13.5 12.5c0 5.8-6 8.5-13.5 8.5S10.5 31.8 10.5 26z" fill="#e5d9c8" ${S}/><path d="M24 33.5L17.5 16M24 33.5V14.5M24 33.5l6.5-17.5" stroke="#2d3a3a" stroke-width="1.5" stroke-linecap="round"/>`,
    scallop: `<path d="M10.5 22c2-6.5 7.5-9.5 13.5-9.5s11.5 3 13.5 9.5l-6.5 10.5h-14L10.5 22z" fill="#f2e2ce" ${S}/><path d="M17 32.5h14v3H17z" fill="#d8c3a5" ${S}/><path d="M24 31.5L16.5 15M24 31.5V13.5M24 31.5l7.5-16.5" stroke="#2d3a3a" stroke-width="1.5" stroke-linecap="round"/>`,
    oyster: `<path d="M14.5 28c-2-7.5 3.8-16 10.5-16s11.5 7.5 9.5 16c-1.8 5.8-5.8 8.5-10.5 8.5s-7.7-2.7-9.5-8.5z" fill="#d8dad5" ${S}/><path d="M19.5 25c0-4.8 2.8-7.5 5.5-7.5s4.8 2.7 4.8 7.5-2 5.8-4.8 5.8-5.5-2-5.5-5.8z" fill="#f6f2ea" ${S}/>`,
    squid: `<path d="M24 7.5l7.5 8.5-2.8 12.5h-9.4L16.5 16 24 7.5z" fill="#f4dcd8" ${S}/><path d="M19.5 28.5l-2 9.5M22.2 28.5v10.5M25.8 28.5v10.5M28.5 28.5l2 9.5" ${S}/><circle cx="21.5" cy="24.5" r="1.2" fill="#2d3a3a"/><circle cx="26.5" cy="24.5" r="1.2" fill="#2d3a3a"/>`,
    octopus: `<path d="M15.5 22a8.5 8.5 0 0 1 17 0c0 3.8-1.8 5.8-2.8 6.8H18.3c-1-1-2.8-3-2.8-6.8z" fill="#eba8a8" ${S}/><path d="M17.5 28.8c-2.8 2.8-4.8 6.8-1.8 8.7M21.2 28.8c-1 3.8-1 7.7 1 9.5M26.8 28.8c1 3.8 1 7.7-1 9.5M30.5 28.8c2.8 2.8 4.8 6.8 1.8 8.7" ${S}/><circle cx="21" cy="22" r="1.3" fill="#2d3a3a"/><circle cx="27" cy="22" r="1.3" fill="#2d3a3a"/>`,
    shrimp: `<path d="M31.5 14c-8.5-2.8-17 2.8-17 11.5 0 5.8 3.8 9.5 9.5 9.5 3.8 0 6.8-1.8 7.5-4.8l-5.5-1.8c-1 1-2.8 1-3.8-1-1-2.8 1-6.8 5.8-6.8l5.5-2.8-2-3.8z" fill="#f7b28b" ${S}/><path d="M33.5 15c3.8 1 5.8 3.8 5.8 7.5M32.5 18c2.8 1 3.8 2.8 3.8 5.5" ${S}/>`,
    crab: `<ellipse cx="24" cy="27" rx="10.5" ry="7.5" fill="#e88d72" ${S}/><path d="M15.5 21c-3.8-3.8-3.8-7.5 0-9.5 1.8 1.8 1.8 4.8 0 6.8M32.5 21c3.8-3.8 3.8-7.5 0-9.5-1.8 1.8-1.8 4.8 0 6.8" ${S}/><path d="M13.5 26l-4.5-1.8M13.5 29.5l-4.5 1.8M34.5 26l4.5-1.8M34.5 29.5l4.5 1.8" ${S}/><circle cx="20.5" cy="25" r="1.3" fill="#2d3a3a"/><circle cx="27.5" cy="25" r="1.3" fill="#2d3a3a"/>`,
    roe: `<ellipse cx="24" cy="26" rx="13" ry="9.5" fill="#f4a261" ${S}/><circle cx="19.5" cy="24" r="2" fill="#f6bd60"/><circle cx="25" cy="23" r="2" fill="#f6bd60"/><circle cx="28.5" cy="26" r="2" fill="#f6bd60"/><circle cx="22.5" cy="28" r="2" fill="#f6bd60"/>`,
    shirasu: `<path d="M11.5 17.5c5.8-1.8 14.5-1.8 21 0l3.8-1.8v3.6l-3.8-1.8M10.5 24c6.8-1.8 16-1.8 23 0l3.8-1.8v3.6l-3.8-1.8M12.5 30.5c5.8-1.8 14.5-1.8 20 0l3.8-1.8v3.6l-3.8-1.8" ${S}/>`,
    salmon: `<path d="M10.5 30.5c0-10.5 8.5-17 21-17l5.8 6.8c-6.8 1.8-10.5 6.8-11.5 13.2H10.5z" fill="#f7a89e" ${S}/><path d="M16 28.5c1-4.8 4.8-8.5 10.5-9.5M21 30.5c1-3.8 3.8-6.8 8.5-7.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
    fish_red: `<path d="M8.5 24c4.8-7.5 14.5-10.5 23-6.8l7.5-5.5v24.6l-7.5-5.5c-8.5 3.7-18.2.7-23-6.8z" fill="#eba8a8" ${S}/><circle cx="14.5" cy="22.5" r="1.5" fill="#2d3a3a"/><path d="M20 15.5l2.8 2.8M20 32.5l2.8-2.8" ${S}/>`,
    fish_flat: `<path d="M8.5 24c5.8-8.5 16-10.5 25-5.8l5.8-3.8v19.2l-5.8-3.8c-9 4.7-19.2 2.7-25-5.8z" fill="#c5d6d0" ${S}/><circle cx="14.5" cy="21.5" r="1.3" fill="#2d3a3a"/><circle cx="14.5" cy="26.5" r="1.3" fill="#2d3a3a"/>`,
    fish_long: `<path d="M7.5 26c5.8-5.8 11.5 3.8 17.5-1.8s10.5-2.8 15.5 1c-3.8 5.8-10.5 6.8-16.5 1.8s-10.5 4.8-16.5-1z" fill="#a8b5c4" ${S}/><circle cx="11.5" cy="24.5" r="1.3" fill="#2d3a3a"/>`
  };

  function resolveIconAndUnit(rawName, isMarine) {
    const n = rawName.replace(/[（(].*?[）)]/g, "").trim();

    if (/たまねぎ|らっきょう|エシャロット/.test(n)) {
      return { paths: PATHS.onion, unit: "1個目安" };
    }
    if (/ミニトマト/.test(n)) {
      return { paths: PATHS.cherry_tomato, unit: "1パック（約150g）" };
    }
    if (/かいわれ|豆苗|とうみょう/.test(n)) {
      return { paths: PATHS.sprouts, unit: "1パック" };
    }

    if (/ほたて/.test(n)) return { paths: PATHS.scallop, unit: "1パック（3〜4個）" };
    if (/あさり|しじみ|はまぐり|あかがい|ほっきがい|たいらがい|ほんびのす|あおやぎ|ばかがい|とりがい|みるがい/.test(n)) {
      return { paths: PATHS.clam, unit: "1パック（約200g）" };
    }
    if (/さざえ|あわび|つぶ|ばい|とこぶし/.test(n)) {
      return { paths: PATHS.oyster, unit: "1パック（2〜3個）" };
    }
    if (n === "かき" || /むきかき/.test(n)) {
      return isMarine
        ? { paths: PATHS.oyster, unit: "1パック（約150g）" }
        : { paths: PATHS.citrus_orange, unit: "1個目安" };
    }
    if (/ほたるいか/.test(n)) return { paths: PATHS.squid, unit: "1パック（約100g）" };
    if (/いか|イカ/.test(n)) return { paths: PATHS.squid, unit: "1〜2杯目安" };
    if (/たこ|タコ/.test(n)) return { paths: PATHS.octopus, unit: "1パック（約150g）" };
    if (/えび|エビ/.test(n)) return { paths: PATHS.shrimp, unit: "1パック（約150g）" };
    if (/かに|カニ/.test(n)) return { paths: PATHS.crab, unit: "1パック（約200g）" };
    if (/うに|いくら|たらこ|明太子|かずのこ|しらこ|あんきも/.test(n)) {
      return { paths: PATHS.roe, unit: "1パック（約80g）" };
    }
    if (/しらす|ちりめん/.test(n)) return { paths: PATHS.shirasu, unit: "1パック（約80g）" };
    if (/サーモン|さけ|しゃけ|ます/.test(n)) return { paths: PATHS.salmon, unit: "1パック（2切れ）" };
    if (/うなぎ|あなご|はも|たちうお|どじょう/.test(n)) return { paths: PATHS.fish_long, unit: "1パック（1〜2切れ）" };
    if (/ひらめ|かれい|かわはぎ|うまづらはぎ/.test(n)) return { paths: PATHS.fish_flat, unit: "1パック（2切れ）" };
    if (/まぐろ|マグロ|キハダ|びんとろ|きんめだい|のどぐろ|れんこだい|いとより|ほうぼう|きんき/.test(n)) {
      return { paths: PATHS.fish_red, unit: "1パック（2切れ）" };
    }

    if (/ブロッコリー|カリフラワー/.test(n)) return { paths: PATHS.broccoli, unit: "1株目安" };
    if (/かぼちゃ/.test(n)) return { paths: PATHS.pumpkin, unit: "1/4カット" };
    if (/とうもろこし|ヤングコーン/.test(n)) return { paths: PATHS.corn, unit: "1本目安" };
    if (/オクラ|えんどう|いんげん|えだまめ|そらまめ/.test(n)) return { paths: PATHS.bean_pod, unit: "1パック（約100g）" };
    if (/アボカド/.test(n)) return { paths: PATHS.avocado, unit: "1個目安" };
    if (/さつまいも/.test(n)) return { paths: PATHS.sweet_potato, unit: "1本目安" };
    if (/さといも|ながいも|長いも|やまいも/.test(n)) return { paths: PATHS.potato, unit: "1袋・パック" };
    if (/れんこん|ごぼう|たけのこ|くわい|ゆりね/.test(n)) return { paths: PATHS.root_lotus, unit: "1パック（約150g）" };
    if (/もやし/.test(n)) return { paths: PATHS.sprouts, unit: "1袋（200g）" };
    if (/しょうが|にんにく|みょうが|わさび/.test(n)) return { paths: PATHS.ginger_garlic, unit: "1パック（約100g）" };
    if (/しいたけ|えのき|しめじ|まいたけ|エリンギ|なめこ|まつたけ|マッシュルーム|きくらげ/.test(n)) {
      return { paths: PATHS.mushroom, unit: "1パック（約100g）" };
    }
    if (/デコポン|いよかん|はっさく|ぽんかん|せとか|甘夏|夏みかん|ネーブル|柿|くり|びわ/.test(n)) {
      return { paths: PATHS.citrus_orange, unit: "1個目安" };
    }
    if (/レモン|ゆず|グレープフルーツ|かぼす|すだち|ライム|きんかん|ぶんたん|日向夏/.test(n)) {
      return { paths: PATHS.citrus_yellow, unit: "1個目安" };
    }
    if (/もも|さくらんぼ|すもも|プルーン/.test(n)) return { paths: PATHS.peach, unit: "1個目安" };
    if (/なし|ラ・フランス|洋なし/.test(n)) return { paths: PATHS.pear, unit: "1個目安" };
    if (/メロン|すいか/.test(n)) return { paths: PATHS.melon_watermelon, unit: "1カット目安" };
    if (/キウイ|パイナップル|マンゴー|パパイヤ|いちじく/.test(n)) {
      return { paths: PATHS.kiwi_pineapple, unit: "1個目安" };
    }

    return null;
  }

  function findItemNameInCard(card) {
    const allEls = card.querySelectorAll("div, p, span, h1, h2, h3, h4, strong");
    for (const el of allEls) {
      const txt = (el.textContent || "").trim();
      if (txt.includes("市場（") && txt.length < 30 && el.nextElementSibling) {
        const nextTxt = (el.nextElementSibling.textContent || "").trim();
        if (nextTxt && nextTxt.length <= 24) return nextTxt;
      }
    }

    const skip = /市場|最注目|買いどき|安定|高値|市場卸値|店頭目安|平年比|前日比|卸売中値|チャート|レシピ|メモ|生産地|¥|%|★|☆|北海道|青森|岩手|宮城|秋田|山形|福島|茨城|栃木|群馬|埼玉|千葉|東京|神奈川|新潟|富山|石川|福井|山梨|長野|岐阜|静岡|愛知|三重|滋賀|京都|大阪|兵庫|奈良|和歌山|鳥取|島根|岡山|広島|山口|徳島|香川|愛媛|高知|福岡|佐賀|長崎|熊本|大分|宮崎|鹿児島|沖縄|国内産|海外|輸入|国産/;
    for (const el of allEls) {
      if (el.closest("button") || el.children.length > 0) continue;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 24 || skip.test(txt)) continue;
      return txt;
    }
    return null;
  }

  function fixHeaderAndLineBreaks() {
    const header = document.querySelector("header");
    if (header) {
      header.querySelectorAll("div, span, h1, p").forEach((el) => {
        const txt = (el.textContent || "").trim();
        if (txt === "旬価" || txt === "旬 価") {
          el.style.whiteSpace = "nowrap";
          el.style.wordBreak = "keep-all";
          el.style.fontSize = "16px";
        }
        if (txt === "SHUNKA" || txt.startsWith("東京都中央卸売市場")) {
          if (window.innerWidth < 430) {
            el.style.display = "none";
          }
        }
      });
      header.querySelectorAll("button, a").forEach((btn) => {
        const txt = (btn.textContent || "").trim();
        if (/連携済|メモ/.test(txt)) {
          btn.style.whiteSpace = "nowrap";
          btn.style.fontSize = "12px";
          btn.style.paddingLeft = "10px";
          btn.style.paddingRight = "10px";
        }
      });
    }

    document.querySelectorAll("button, div, span, p").forEach((el) => {
      if (el.children.length > 1) return;
      const txt = (el.textContent || "").trim();
      if (!txt) return;

      if (/^(?:注目ピックアップ|全品目一覧)/.test(txt)) {
        el.style.whiteSpace = "nowrap";
        el.style.wordBreak = "keep-all";
        el.style.fontSize = "12.5px";
        el.style.paddingLeft = "6px";
        el.style.paddingRight = "6px";
      }

      if (/^(?:市況日付|買いどき\s*\d+\/\d+品目|お気に入り\s*\(\d+\))$/.test(txt)) {
        el.style.whiteSpace = "nowrap";
        el.style.wordBreak = "keep-all";
        el.style.fontSize = "11.5px";
      }
    });
  }

  function syncAll() {
    fixHeaderAndLineBreaks();

    document.querySelectorAll("input[placeholder]").forEach((inp) => {
      const ph = inp.getAttribute("placeholder") || "";
      if (ph.includes("105品目")) {
        inp.setAttribute("placeholder", ph.replace(/全105品目から検索|105品目から検索/, "全品目から検索"));
      }
    });

    document.querySelectorAll("div, article, section").forEach((card) => {
      const txt = card.textContent || "";
      const isItemCard = txt.includes("市場卸値") && txt.includes("スーパー店頭目安");
      const isHeroCard = txt.includes("本日の最注目") && txt.includes("卸売中値");
      const isModalCard = txt.includes("本日の市場卸値レンジ") && txt.includes("店頭目安価格");
      if (!isItemCard && !isHeroCard && !isModalCard) return;

      const hasNestedCard = Array.from(card.querySelectorAll("div, article, section")).some((ch) => {
        const t = ch.textContent || "";
        return (
          (t.includes("市場卸値") && t.includes("スーパー店頭目安")) ||
          (t.includes("本日の最注目") && t.includes("卸売中値")) ||
          (t.includes("本日の市場卸値レンジ") && t.includes("店頭目安価格"))
        );
      });
      if (hasNestedCard) return;

      const itemName = findItemNameInCard(card);
      if (!itemName) return;

      const isMarine = txt.includes("水産");
      const resolved = resolveIconAndUnit(itemName, isMarine);
      if (!resolved) return;

      const svgs = card.querySelectorAll("svg");
      for (const svg of svgs) {
        if (svg.closest("button")) continue;
        const key = itemName + ":" + isMarine;
        if (svg.dataset.visualKey !== key) {
          svg.dataset.visualKey = key;
          svg.setAttribute("viewBox", "0 0 48 48");
          svg.setAttribute("fill", "none");
          svg.innerHTML = resolved.paths;
        }
        break;
      }

      if ((isItemCard || isModalCard) && resolved.unit) {
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue && /1パック・2尾目安|2尾目安|1束（3本）|1束|1本目安|1個目安/.test(node.nodeValue)) {
            node.nodeValue = node.nodeValue.replace(/1パック・2尾目安|2尾目安|1束（3本）|1束|1本目安|1個目安/g, resolved.unit);
          }
        }
      }
    });
  }

  const observer = new MutationObserver(() => syncAll());
  function init() {
    syncAll();
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
