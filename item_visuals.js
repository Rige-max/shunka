(function () {
  const FRUIT_RE = /みかん|りんご|いちご|バナナ|キウイ|ぶどう|マスカット|巨峰|なし|ラ・フランス|もも|メロン|すいか|柿|がき|かき|くり|ゆず|レモン|グレープフルーツ|オレンジ|パイナップル|マンゴー|ブルーベリー|さくらんぼ|びわ|いちじく|ざくろ|きんかん|いよかん|はっさく|ぶんたん|ぽんかん|デコポン|でこぽん|せとか|甘夏|夏みかん|ネーブル|かぼす|すだち|ライム|アボカド|パパイヤ|ドラゴンフルーツ|プルーン|あんず|うめ|すもも|やまもも|かりん|あけび|ライチ|マンゴスチン|パッションフルーツ|たんかん|はるみ|清見|不知火|日向夏|河内晩柑|甘平|紅まどんな|はるか|ぎんなん/;
  const ONION_RE = /^(?:たまねぎ|玉ねぎ|新玉ねぎ)(?:[（(].*[）)])?$/;
  const BURI_RE = /^(?:寒ぶり|寒ブリ|ぶり|ブリ)$/;

  const ONION_SVG_INNER = `
    <path d="M32 13C30 18 16 23 16 37C16 46 23 52 32 52C41 52 48 46 48 37C48 23 34 18 32 13Z" fill="#E8C396" stroke="#1A211E" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M32 13V9M30 9L32 11L34 9" stroke="#7D9E88" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 16C25 22 22 30 23 43C24 47 27 50 32 52" fill="none" stroke="#1A211E" stroke-width="1.1" opacity="0.45" stroke-linecap="round"/>
    <path d="M32 16C39 22 42 30 41 43C40 47 37 50 32 52" fill="none" stroke="#1A211E" stroke-width="1.1" opacity="0.45" stroke-linecap="round"/>
    <path d="M32 15V52" fill="none" stroke="#1A211E" stroke-width="1.1" opacity="0.35" stroke-linecap="round"/>
    <path d="M29 52L28 55M32 52V55M35 52L36 55" stroke="#1A211E" stroke-width="1.2" stroke-linecap="round"/>
  `;

  const ONION_ADVICE = "【目利き】皮がよく乾燥してツヤがあり、首の部分がキュッと締まって硬く重みのあるものが良品です。【保存】新玉ねぎ以外は風通しの良い冷暗所で保存し、カット後はラップで包んで野菜室へ。";

  // 市場データ読込時に「カテゴリ分類」「キハダ表記」「ぶりと寒ぶりの統合」を自動補正
  const origFetch = window.fetch;
  window.fetch = async function (input) {
    const res = await origFetch.apply(this, arguments);
    const url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.includes("market_data.json") && res.ok) {
      try {
        const data = await res.clone().json();
        if (data && Array.isArray(data.items)) {
          const seenBuri = new Set();
          data.items = data.items
            .map((item) => {
              let name = String(item.name || "").replace(/^キワダ$|^きわだ$/, "キハダ");
              const isBuri = BURI_RE.test(name);
              if (isBuri) {
                if (seenBuri.has("buri")) return null;
                seenBuri.add("buri");
                name = "寒ぶり";
              }
              let cat = item.category;
              if (cat !== "fish" && cat !== "meat") {
                cat = FRUIT_RE.test(name) ? "fruit" : "veg";
              }
              return Object.assign({}, item, {
                name: name,
                category: cat,
                is_pickup: isBuri ? true : item.is_pickup
              });
            })
            .filter(Boolean);

          return new Response(JSON.stringify(data), {
            status: res.status,
            statusText: res.statusText,
            headers: { "Content-Type": "application/json" }
          });
        }
      } catch (e) {}
    }
    return res;
  };

  function applyOnionVisual(container) {
    const svgs = container.querySelectorAll("svg");
    for (const svg of svgs) {
      if (svg.closest("button")) continue;
      if (svg.dataset.onionPatched !== "1") {
        svg.dataset.onionPatched = "1";
        svg.setAttribute("viewBox", "0 0 64 64");
        svg.setAttribute("fill", "none");
        svg.innerHTML = ONION_SVG_INNER;
      }
      break;
    }

    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue) {
        if (/1束（3本）|1束|1袋（約500g）/.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(/1束（3本）|1束|1袋（約500g）/g, "1個目安");
        }
        if (node.nodeValue.includes("白い部分が長く巻きが締まっており")) {
          node.nodeValue = ONION_ADVICE;
        }
      }
    }
  }

  function patchAll() {
    // 1. 検索欄とスコープボタンの表記調整
    document.querySelectorAll("input[placeholder]").forEach((inp) => {
      const ph = inp.getAttribute("placeholder") || "";
      if (ph.includes("105品目")) {
        inp.setAttribute("placeholder", ph.replace(/全105品目から検索|105品目から検索/, "全品目から検索"));
      }
    });

    const pBtn = document.getElementById("scope-btn-pickup");
    const aBtn = document.getElementById("scope-btn-all");
    if (pBtn) pBtn.style.whiteSpace = "nowrap";
    if (aBtn) aBtn.style.whiteSpace = "nowrap";

    // 2. 相場ボードの一覧カード（たまねぎ補正 ＆ 寒ぶり→ぶり統一）
    document.querySelectorAll("article").forEach((card) => {
      const h3 = card.querySelector("h3");
      if (!h3) return;
      const name = (h3.textContent || "").trim();
      if (ONION_RE.test(name)) {
        applyOnionVisual(card);
      }
      if (name === "寒ぶり") {
        h3.textContent = "ぶり";
      }
    });

    // 3. トップの「本日の最注目 買いどき食材」カード
    const bestCard = document.getElementById("summary-best-card");
    const bestName = document.getElementById("summary-best-name");
    if (bestCard && bestName) {
      const bTxt = (bestName.textContent || "").trim();
      if (ONION_RE.test(bTxt)) {
        applyOnionVisual(bestCard);
      }
      if (bTxt.startsWith("寒ぶり")) {
        bestName.textContent = bTxt.replace(/^寒ぶり/, "ぶり");
      }
    }

    // 4. 詳細モーダル・PC詳細パネル
    ["detail-modal-body", "desktop-inspector-body"].forEach((id) => {
      const panel = document.getElementById(id);
      if (!panel) return;
      const h2 = panel.querySelector("h2");
      if (!h2) return;
      const name = (h2.textContent || "").trim();
      if (ONION_RE.test(name)) {
        applyOnionVisual(panel);
      }
      if (name === "寒ぶり") {
        h2.textContent = "ぶり";
      }
    });

    // 5. 買い物・仕入れメモ内の行
    const memoBody = document.getElementById("memo-list-body");
    if (memoBody) {
      memoBody.querySelectorAll(":scope > div").forEach((row) => {
        const titleEl = row.querySelector(".font-bold.text-ink");
        if (!titleEl) return;
        const name = (titleEl.textContent || "").trim();
        if (ONION_RE.test(name)) {
          applyOnionVisual(row);
        }
        if (name === "寒ぶり") {
          titleEl.textContent = "ぶり";
        }
      });
    }

    // 6. レシピ画面の食材バッジ表記統一
    ["recipes-grid", "recipe-modal-body"].forEach((id) => {
      const area = document.getElementById(id);
      if (!area) return;
      area.querySelectorAll("span").forEach((sp) => {
        if ((sp.textContent || "").trim() === "寒ぶり") {
          sp.textContent = "ぶり";
        }
      });
    });
  }

  const observer = new MutationObserver(patchAll);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      patchAll();
      observer.observe(document.body, { childList: true, subtree: true });
    });
  } else {
    patchAll();
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
