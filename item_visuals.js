(function () {
  const FRUIT_RE = /みかん|りんご|いちご|バナナ|キウイ|ぶどう|マスカット|巨峰|なし|ラ・フランス|もも|メロン|すいか|柿|がき|かき|くり|ゆず|レモン|グレープフルーツ|オレンジ|パイナップル|マンゴー|ブルーベリー|さくらんぼ|びわ|いちじく|ざくろ|きんかん|いよかん|はっさく|ぶんたん|ぽんかん|デコポン|でこぽん|せとか|甘夏|夏みかん|ネーブル|かぼす|すだち|ライム|アボカド|パパイヤ|ドラゴンフルーツ|プルーン|あんず|うめ|すもも|やまもも|かりん|あけび|ライチ|マンゴスチン|パッションフルーツ|たんかん|はるみ|清見|不知火|日向夏|河内晩柑|甘平|紅まどんな|はるか|ぎんなん/;

  // 市場データ読込時に「野菜・果物の分類」と「キハダ表記」を自動補正
  const origFetch = window.fetch;
  window.fetch = async function (input) {
    const res = await origFetch.apply(this, arguments);
    const url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.includes("market_data.json") && res.ok) {
      try {
        const data = await res.clone().json();
        if (data && Array.isArray(data.items)) {
          data.items = data.items.map((item) => {
            const name = String(item.name || "").replace(/^キワダ$|^きわだ$/, "キハダ");
            let cat = item.category;
            if (cat !== "fish" && cat !== "meat") {
              cat = FRUIT_RE.test(name) ? "fruit" : "veg";
            }
            return Object.assign({}, item, { name: name, category: cat });
          });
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

  // 検索欄・たまねぎの単位・タブの1行表示だけを軽く調整
  function patchText() {
    document.querySelectorAll("input[placeholder]").forEach((inp) => {
      const ph = inp.getAttribute("placeholder") || "";
      if (ph.includes("105品目")) {
        inp.setAttribute("placeholder", ph.replace(/全105品目から検索|105品目から検索/, "全品目から検索"));
      }
    });

    document.querySelectorAll("article").forEach((card) => {
      const h3 = card.querySelector("h3");
      if (!h3) return;
      const name = (h3.textContent || "").trim();
      if (name === "たまねぎ") {
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue && /1袋（約500g）|1束（3本）|1束/.test(node.nodeValue)) {
            node.nodeValue = node.nodeValue.replace(/1袋（約500g）|1束（3本）|1束/g, "1個目安");
          }
        }
      }
    });

    const pBtn = document.getElementById("scope-btn-pickup");
    const aBtn = document.getElementById("scope-btn-all");
    if (pBtn) pBtn.style.whiteSpace = "nowrap";
    if (aBtn) aBtn.style.whiteSpace = "nowrap";
  }

  const observer = new MutationObserver(patchText);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      patchText();
      observer.observe(document.body, { childList: true, subtree: true });
    });
  } else {
    patchText();
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
