(function () {
  const S = 'stroke="#2c3e50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const SZ = 'width="36" height="36" style="width:36px;height:36px;min-width:36px;min-height:36px;display:block;"';

  const ICONS = {
    fish_blue: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M9 24c5-7 14-10 23-7l7-5v24l-7-5c-9 3-18 0-23-7z" fill="#93b5c6" ${S}/><circle cx="15" cy="22.5" r="1.5" fill="#2c3e50"/><path d="M21 20v8M26 19v10" stroke="#2c3e50" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    fish_red: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M8 24c5-8 15-11 24-7l8-6v26l-8-6c-9 4-19 1-24-7z" fill="#e5989b" ${S}/><circle cx="14.5" cy="22.5" r="1.5" fill="#2c3e50"/><path d="M20 15l3 3M20 33l3-3" ${S}/></svg>`,
    fish_flat: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M8 24c6-9 17-11 26-6l6-4v20l-6-4c-9 5-20 3-26-6z" fill="#b5c9c3" ${S}/><circle cx="14" cy="21" r="1.3" fill="#2c3e50"/><circle cx="14" cy="26" r="1.3" fill="#2c3e50"/></svg>`,
    fish_long: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M7 26c6-6 12 4 18-2s11-3 16 1c-4 6-11 7-17 2s-11 5-17-1z" fill="#8d99ae" ${S}/><circle cx="11" cy="24.5" r="1.3" fill="#2c3e50"/></svg>`,
    salmon: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M10 31c0-11 9-18 22-18l6 7c-7 2-11 7-12 14H10z" fill="#f4978e" ${S}/><path d="M16 29c1-5 5-9 11-10M21 31c1-4 4-7 9-8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    squid: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 7l8 9-3 13H19l-3-13 8-9z" fill="#f2d5d0" ${S}/><path d="M19 29l-2 10M22 29v11M26 29v11M29 29l2 10" ${S}/><circle cx="21.5" cy="25" r="1.2" fill="#2c3e50"/><circle cx="26.5" cy="25" r="1.2" fill="#2c3e50"/></svg>`,
    octopus: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M15 22a9 9 0 0 1 18 0c0 4-2 6-3 7H18c-1-1-3-3-3-7z" fill="#e5989b" ${S}/><path d="M17 29c-3 3-5 7-2 9M21 29c-1 4-1 8 1 10M27 29c1 4 1 8-1 10M31 29c3 3 5 7 2 9" ${S}/><circle cx="21" cy="22" r="1.3" fill="#2c3e50"/><circle cx="27" cy="22" r="1.3" fill="#2c3e50"/></svg>`,
    shrimp: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M32 14c-9-3-18 3-18 12 0 6 4 10 10 10 4 0 7-2 8-5l-6-2c-1 1-3 1-4-1-1-3 1-7 6-7l6-3-2-4z" fill="#f7a072" ${S}/><path d="M34 15c4 1 6 4 6 8M33 18c3 1 4 3 4 6" ${S}/></svg>`,
    crab: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="27" rx="11" ry="8" fill="#e07a5f" ${S}/><path d="M15 21c-4-4-4-8 0-10 2 2 2 5 0 7M33 21c4-4 4-8 0-10-2 2-2 5 0 7" ${S}/><path d="M13 26l-5-2M13 30l-5 2M35 26l5-2M35 30l5 2" ${S}/><circle cx="20.5" cy="25" r="1.3" fill="#2c3e50"/><circle cx="27.5" cy="25" r="1.3" fill="#2c3e50"/></svg>`,
    clam: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M10 26c0-8 6-13 14-13s14 5 14 13c0 6-6 9-14 9s-14-3-14-9z" fill="#dfd3c3" ${S}/><path d="M24 34L17 16M24 34V14M24 34l7-18" stroke="#2c3e50" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    scallop: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M10 22c2-7 8-10 14-10s12 3 14 10l-7 11H17L10 22z" fill="#f0dec6" ${S}/><path d="M17 33h14v3H17z" fill="#d8c3a5" ${S}/><path d="M24 32L16 15M24 32V13M24 32l8-17" stroke="#2c3e50" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    oyster: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M14 28c-2-8 4-17 11-17s12 8 10 17c-2 6-6 9-11 9s-8-3-10-9z" fill="#cfd2cd" ${S}/><path d="M19 25c0-5 3-8 6-8s5 3 5 8-2 6-5 6-6-2-6-6z" fill="#f4efe6" ${S}/></svg>`,
    roe: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="26" rx="14" ry="10" fill="#f77f00" ${S}/><circle cx="19" cy="24" r="2.2" fill="#fcbf49"/><circle cx="25" cy="23" r="2.2" fill="#fcbf49"/><circle cx="29" cy="26" r="2.2" fill="#fcbf49"/><circle cx="22" cy="28" r="2.2" fill="#fcbf49"/></svg>`,
    shirasu: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M11 17c6-2 15-2 22 0l4-2v4l-4-2" stroke="#2c3e50" stroke-width="2" stroke-linecap="round"/><path d="M10 24c7-2 17-2 24 0l4-2v4l-4-2" stroke="#2c3e50" stroke-width="2" stroke-linecap="round"/><path d="M12 31c6-2 15-2 21 0l4-2v4l-4-2" stroke="#2c3e50" stroke-width="2" stroke-linecap="round"/></svg>`,
    leafy_round: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><circle cx="24" cy="25" r="14" fill="#95d5b2" ${S}/><path d="M15 21c4-4 11-4 15 1M18 30c5 2 11 0 14-5" ${S}/></svg>`,
    leafy_bunch: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 37V17M24 37l-8-12c-3-4-1-10 4-11 3-1 5 2 4 6M24 37l8-12c3-4 1-10-4-11-3-1-5 2-4 6" fill="#74c69d" ${S}/></svg>`,
    negi: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M14 36l12-12" stroke="#f8f9fa" stroke-width="6" stroke-linecap="round"/><path d="M14 36l12-12" ${S}/><path d="M25 25l10-13M26 26l11-6" stroke="#52b788" stroke-width="4" stroke-linecap="round"/><path d="M25 25l10-13M26 26l11-6" ${S}/></svg>`,
    broccoli: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M21 27v10h6V27" fill="#b7e4c7" ${S}/><path d="M15 25a6 6 0 0 1 3-10 7 7 0 0 1 12 0 6 6 0 0 1 3 10c-2 2-16 2-18 0z" fill="#52b788" ${S}/></svg>`,
    tomato: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><circle cx="24" cy="26" r="13" fill="#e63946" ${S}/><path d="M24 13l-4-3M24 13l4-3M24 13v-4M19 15l5-2 5 2" stroke="#40916c" stroke-width="2" stroke-linecap="round"/></svg>`,
    cucumber: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M13 35c-2-2-1-6 3-10l14-14c4-4 8-5 10-3s1 6-3 10L23 32c-4 4-8 5-10 3z" fill="#52b788" ${S}/><circle cx="22" cy="24" r="1" fill="#2c3e50"/><circle cx="27" cy="19" r="1" fill="#2c3e50"/></svg>`,
    eggplant: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M31 14c3 3 3 11-3 18-5 6-12 7-15 4s-2-10 4-15c7-6 11-10 14-7z" fill="#7209b7" ${S}/><path d="M28 13l5-3 2 5-5 1z" fill="#52b788" ${S}/></svg>`,
    pepper: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M16 17c-2 0-4 3-3 10 1 7 4 10 7 9 2 1 6 1 8 0 3 1 6-2 7-9 1-7-1-10-3-10-3 0-5 1-8 1s-5-1-8-1z" fill="#40916c" ${S}/><path d="M24 17v-5l3-2" ${S}/></svg>`,
    pumpkin: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="26" rx="14" ry="11" fill="#2d6a4f" ${S}/><ellipse cx="24" cy="26" rx="6" ry="11" fill="#f77f00" ${S}/><path d="M24 15v-4" ${S}/></svg>`,
    corn: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="23" rx="7" ry="13" fill="#fcbf49" ${S}/><path d="M15 24c0 8 4 13 9 14 5-1 9-6 9-14-3 3-6 5-9 5s-6-2-9-5z" fill="#74c69d" ${S}/></svg>`,
    bean_pod: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M13 33c2-9 11-18 22-20-2 11-11 20-22 20z" fill="#74c69d" ${S}/><circle cx="21" cy="26" r="1.8" fill="#2c3e50"/><circle cx="26" cy="21" r="1.8" fill="#2c3e50"/></svg>`,
    avocado: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 10c-6 0-11 10-11 18a11 11 0 0 0 22 0c0-8-5-18-11-18z" fill="#95d5b2" ${S}/><circle cx="24" cy="29" r="5" fill="#7f4f24" ${S}/></svg>`,
    daikon: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M20 17h8l-2 20c0 2-4 2-4 0l-2-20z" fill="#f8f9fa" ${S}/><path d="M24 17l-5-7M24 17v-8M24 17l5-7" stroke="#52b788" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    carrot: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M18 16l12 4-13 17c-1 1-3 0-3-2l4-19z" fill="#f77f00" ${S}/><path d="M24 18l4-7M26 19l7-4" stroke="#52b788" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    onion: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 12c-2 4-12 7-12 16a12 12 0 0 0 24 0c0-9-10-12-12-16z" fill="#e6ccb2" ${S}/><path d="M24 12V8" ${S}/></svg>`,
    potato: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="25" rx="14" ry="10" transform="rotate(-12 24 25)" fill="#ddb892" ${S}/><circle cx="19" cy="23" r="1.2" fill="#2c3e50"/><circle cx="28" cy="26" r="1.2" fill="#2c3e50"/></svg>`,
    sweet_potato: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M11 32c1-7 13-19 26-16-1 7-13 19-26 16z" fill="#9d4edd" ${S}/></svg>`,
    root_lotus: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="13" fill="#ede0d4" ${S}/><circle cx="24" cy="18" r="2" fill="#2c3e50"/><circle cx="18" cy="24" r="2" fill="#2c3e50"/><circle cx="30" cy="24" r="2" fill="#2c3e50"/><circle cx="21" cy="30" r="2" fill="#2c3e50"/><circle cx="27" cy="30" r="2" fill="#2c3e50"/></svg>`,
    moyashi: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M18 35c0-8 2-14 4-19M24 36c1-8 3-14 5-19M30 35c0-7 1-12 3-16" stroke="#f8f9fa" stroke-width="3" stroke-linecap="round"/><path d="M18 35c0-8 2-14 4-19M24 36c1-8 3-14 5-19M30 35c0-7 1-12 3-16" ${S}/><circle cx="22" cy="15" r="2" fill="#fcbf49" ${S}/><circle cx="29" cy="16" r="2" fill="#fcbf49" ${S}/></svg>`,
    ginger_garlic: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 12c-3 5-11 8-11 16 0 5 5 8 11 8s11-3 11-8c0-8-8-11-11-16z" fill="#faedcd" ${S}/><path d="M20 17c-2 5-2 13 0 18M28 17c2 5 2 13 0 18" stroke="#2c3e50" stroke-width="1.5"/></svg>`,
    mushroom: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M20 25v11h8V25" fill="#ede0d4" ${S}/><path d="M11 25c0-8 6-13 13-13s13 5 13 13H11z" fill="#b08968" ${S}/></svg>`,
    apple: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 17c-5-3-12 0-12 8 0 8 5 13 10 13 1 0 2-.5 2-.5s1 .5 2 .5c5 0 10-5 10-13 0-8-7-11-12-8z" fill="#e63946" ${S}/><path d="M24 17v-5M24 13l5-2" ${S}/></svg>`,
    citrus_orange: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><circle cx="24" cy="26" r="13" fill="#f77f00" ${S}/><path d="M24 13l5-3" stroke="#52b788" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    citrus_yellow: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="25" rx="14" ry="10" transform="rotate(-20 24 25)" fill="#fcbf49" ${S}/></svg>`,
    strawberry: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M14 19c0-4 5-6 10-6s10 2 10 6c0 9-6 18-10 18s-10-9-10-18z" fill="#e63946" ${S}/><path d="M18 14l6 3 6-3" stroke="#52b788" stroke-width="2.2" stroke-linecap="round"/><circle cx="21" cy="22" r="1" fill="#fff"/><circle cx="27" cy="22" r="1" fill="#fff"/><circle cx="24" cy="28" r="1" fill="#fff"/></svg>`,
    banana: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M13 31c8 4 19-2 22-15l3 2c-1 15-14 23-26 16l1-3z" fill="#fcbf49" ${S}/></svg>`,
    grape: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 14V9l4-2" ${S}/><circle cx="20" cy="19" r="4.5" fill="#7209b7" ${S}/><circle cx="28" cy="19" r="4.5" fill="#7209b7" ${S}/><circle cx="17" cy="26" r="4.5" fill="#7209b7" ${S}/><circle cx="24" cy="26" r="4.5" fill="#7209b7" ${S}/><circle cx="31" cy="26" r="4.5" fill="#7209b7" ${S}/><circle cx="21" cy="33" r="4.5" fill="#7209b7" ${S}/><circle cx="27" cy="33" r="4.5" fill="#7209b7" ${S}/></svg>`,
    peach: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 16c-6-3-13 1-13 9 0 7 6 12 13 13 7-1 13-6 13-13 0-8-7-12-13-9z" fill="#ffafcc" ${S}/><path d="M24 16c-2 5-2 13 0 21" stroke="#e5989b" stroke-width="1.8"/></svg>`,
    pear: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M24 12c-3 0-5 4-6 8-2 3-5 5-5 10a11 11 0 0 0 22 0c0-5-3-7-5-10-1-4-3-8-6-8z" fill="#e9c46a" ${S}/><path d="M24 12V8" ${S}/></svg>`,
    melon_watermelon: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M10 21a14 14 0 0 0 28 0H10z" fill="#e63946" ${S}/><path d="M10 21a14 14 0 0 0 28 0" stroke="#40916c" stroke-width="3.5"/><circle cx="20" cy="25" r="1" fill="#2c3e50"/><circle cx="24" cy="27" r="1" fill="#2c3e50"/><circle cx="28" cy="25" r="1" fill="#2c3e50"/></svg>`,
    kiwi_pineapple: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><circle cx="24" cy="25" r="13" fill="#a3b18a" ${S}/><circle cx="24" cy="25" r="5" fill="#f8f9fa"/><circle cx="24" cy="17" r="1" fill="#2c3e50"/><circle cx="31" cy="22" r="1" fill="#2c3e50"/><circle cx="29" cy="30" r="1" fill="#2c3e50"/><circle cx="19" cy="30" r="1" fill="#2c3e50"/><circle cx="17" cy="22" r="1" fill="#2c3e50"/></svg>`,
    meat_beef: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M11 26c0-8 7-13 17-13 6 0 9 3 9 8 0 6-5 13-14 13-7 0-12-3-12-8z" fill="#d62828" ${S}/><path d="M17 24c4-3 10-3 14 0M20 29c3-2 7-2 10 0" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    meat_pork: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M11 26c0-8 7-13 17-13 6 0 9 3 9 8 0 6-5 13-14 13-7 0-12-3-12-8z" fill="#f4acb7" ${S}/><path d="M13 21c4-4 12-5 19-2" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    meat_chicken: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><path d="M16 20c3-5 10-7 15-3s4 12-1 15c-4 3-8 2-11 0l-5 5-3-3 5-5c-2-3-2-6 0-9z" fill="#f3d5b5" ${S}/></svg>`,
    meat_mince: `<svg ${SZ} viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="26" rx="14" ry="9" fill="#e5989b" ${S}/><path d="M15 25c3-2 6 2 9 0s6 2 9 0" stroke="#9d0208" stroke-width="1.8" stroke-linecap="round"/></svg>`
  };

  function resolveIconAndUnit(rawName, isMarine) {
    const n = rawName.replace(/[（(].*?[）)]/g, "").trim();

    if (/ほたて/.test(n)) return { icon: ICONS.scallop, unit: "1パック（3〜4個）" };
    if (/あさり|しじみ|はまぐり|あかがい|ほっきがい|たいらがい|ほんびのす/.test(n)) {
      return { icon: ICONS.clam, unit: "1パック（約200g）" };
    }
    if (/さざえ|あわび|つぶ|ばい|とこぶし/.test(n)) {
      return { icon: ICONS.oyster, unit: "1パック（2〜3個）" };
    }
    if (n === "かき" || /むきかき/.test(n)) {
      return isMarine
        ? { icon: ICONS.oyster, unit: "1パック（約150g）" }
        : { icon: ICONS.citrus_orange, unit: "1個目安" };
    }
    if (/ほたるいか/.test(n)) return { icon: ICONS.squid, unit: "1パック（約100g）" };
    if (/いか|イカ/.test(n)) return { icon: ICONS.squid, unit: "1〜2杯目安" };
    if (/たこ|タコ/.test(n)) return { icon: ICONS.octopus, unit: "1パック（約150g）" };
    if (/えび|エビ/.test(n)) return { icon: ICONS.shrimp, unit: "1パック（約150g）" };
    if (/かに|カニ/.test(n)) return { icon: ICONS.crab, unit: "1パック（約200g）" };
    if (/うに|いくら|たらこ|明太子|かずのこ/.test(n)) return { icon: ICONS.roe, unit: "1パック（約80g）" };
    if (/しらす|ちりめん/.test(n)) return { icon: ICONS.shirasu, unit: "1パック（約80g）" };
    if (/サーモン|さけ|しゃけ/.test(n)) return { icon: ICONS.salmon, unit: "1パック（2切れ）" };
    if (/うなぎ|あなご|はも|たちうお/.test(n)) return { icon: ICONS.fish_long, unit: "1パック（1〜2串・切れ）" };
    if (/ひらめ|かれい|かわはぎ/.test(n)) return { icon: ICONS.fish_flat, unit: "1パック（2切れ）" };
    if (/まぐろ|マグロ|キハダ|びんとろ|かつお|きんめだい|のどぐろ|まだい|くろだい/.test(n)) {
      return { icon: ICONS.fish_red, unit: "1パック（2切れ）" };
    }
    if (/ぶり|かんぱち|ひらまさ|さわら|たら|ぎんだら|あんこう|すずき/.test(n)) {
      return { icon: ICONS.fish_blue, unit: "1パック（2切れ）" };
    }
    if (/あじ|さば|さんま|いわし|ほっけ|にしん|はたはた|めばる|かさご|いさき|あゆ|わかさぎ|ししゃも/.test(n)) {
      return { icon: ICONS.fish_blue, unit: null };
    }

    if (/たまねぎ|らっきょう/.test(n)) return { icon: ICONS.onion, unit: "1個目安" };
    if (/ねぎ|わけぎ/.test(n)) return { icon: ICONS.negi, unit: null };
    if (/かいわれ/.test(n)) return { icon: ICONS.moyashi, unit: "1パック" };
    if (/だいこん|大根|かぶ/.test(n)) return { icon: ICONS.daikon, unit: "1本目安" };
    if (/ミニトマト/.test(n)) return { icon: ICONS.tomato, unit: "1パック（約150g）" };
    if (/トマト/.test(n)) return { icon: ICONS.tomato, unit: "1個目安" };
    if (/はくさい/.test(n)) return { icon: ICONS.leafy_round, unit: "1/4カット" };
    if (/キャベツ/.test(n)) return { icon: ICONS.leafy_round, unit: "1/2カット" };
    if (/レタス/.test(n)) return { icon: ICONS.leafy_round, unit: "1玉目安" };
    if (/ほうれんそう|こまつな|チンゲンサイ|みずな|しゅんぎく|にら|みつば|大葉|しそ|パセリ|セロリ|菜の花/.test(n)) {
      return { icon: ICONS.leafy_bunch, unit: null };
    }
    if (/ブロッコリー|カリフラワー/.test(n)) return { icon: ICONS.broccoli, unit: "1株目安" };
    if (/きゅうり|ズッキーニ|ゴーヤ/.test(n)) return { icon: ICONS.cucumber, unit: null };
    if (/なす/.test(n)) return { icon: ICONS.eggplant, unit: null };
    if (/ピーマン|パプリカ|ししとう/.test(n)) return { icon: ICONS.pepper, unit: null };
    if (/かぼちゃ/.test(n)) return { icon: ICONS.pumpkin, unit: "1/4カット" };
    if (/とうもろこし|ヤングコーン/.test(n)) return { icon: ICONS.corn, unit: "1本目安" };
    if (/オクラ|えんどう|いんげん|えだまめ|そらまめ/.test(n)) return { icon: ICONS.bean_pod, unit: "1パック（約100g）" };
    if (/アボカド/.test(n)) return { icon: ICONS.avocado, unit: "1個目安" };
    if (/にんじん/.test(n)) return { icon: ICONS.carrot, unit: null };
    if (/じゃがいも/.test(n)) return { icon: ICONS.potato, unit: "1個目安" };
    if (/さといも/.test(n)) return { icon: ICONS.potato, unit: "1袋（約300g）" };
    if (/ながいも|長いも|やまいも/.test(n)) return { icon: ICONS.potato, unit: "1パック（約200g）" };
    if (/さつまいも/.test(n)) return { icon: ICONS.sweet_potato, unit: "1本目安" };
    if (/れんこん|ごぼう|たけのこ/.test(n)) return { icon: ICONS.root_lotus, unit: "1パック（約150g）" };
    if (/もやし/.test(n)) return { icon: ICONS.moyashi, unit: "1袋（200g）" };
    if (/しょうが|にんにく|みょうが|わさび/.test(n)) return { icon: ICONS.ginger_garlic, unit: "1パック（約100g）" };
    if (/しいたけ|えのき|しめじ|まいたけ|エリンギ|なめこ|まつたけ|マッシュルーム/.test(n)) {
      return { icon: ICONS.mushroom, unit: "1パック（約100g）" };
    }

    if (/りんご/.test(n)) return { icon: ICONS.apple, unit: "1個目安" };
    if (/みかん|オレンジ|デコポン|いよかん|はっさく|ぽんかん|せとか|甘夏|夏みかん|ネーブル|柿|くり/.test(n)) {
      return { icon: ICONS.citrus_orange, unit: "1個目安" };
    }
    if (/レモン|ゆず|グレープフルーツ|かぼす|すだち|ライム|きんかん|ぶんたん/.test(n)) {
      return { icon: ICONS.citrus_yellow, unit: "1個目安" };
    }
    if (/いちご/.test(n)) return { icon: ICONS.strawberry, unit: "1パック" };
    if (/バナナ/.test(n)) return { icon: ICONS.banana, unit: "1房（4〜5本）" };
    if (/ぶどう|マスカット|巨峰/.test(n)) return { icon: ICONS.grape, unit: "1房目安" };
    if (/もも|さくらんぼ|すもも|プルーン/.test(n)) return { icon: ICONS.peach, unit: "1個目安" };
    if (/なし|ラ・フランス|びわ/.test(n)) return { icon: ICONS.pear, unit: "1個目安" };
    if (/メロン|すいか/.test(n)) return { icon: ICONS.melon_watermelon, unit: "1カット目安" };
    if (/キウイ|パイナップル|マンゴー|パパイヤ|いちじく/.test(n)) {
      return { icon: ICONS.kiwi_pineapple, unit: "1個目安" };
    }

    if (/ひき肉/.test(n)) return { icon: ICONS.meat_mince, unit: null };
    if (/牛/.test(n)) return { icon: ICONS.meat_beef, unit: null };
    if (/豚/.test(n)) return { icon: ICONS.meat_pork, unit: null };
    if (/鶏|ささみ|手羽/.test(n)) return { icon: ICONS.meat_chicken, unit: null };

    return isMarine ? { icon: ICONS.fish_blue, unit: null } : null;
  }

  function injectLayoutFixes() {
    if (document.getElementById("shunka-layout-fix")) return;
    const style = document.createElement("style");
    style.id = "shunka-layout-fix";
    style.textContent = `
      .shunka-nowrap {
        white-space: nowrap !important;
        word-break: keep-all !important;
      }
      .shunka-desc-clean {
        word-break: keep-all !important;
        overflow-wrap: anywhere !important;
        line-height: 1.65 !important;
      }
      .shunka-header-title {
        white-space: nowrap !important;
        font-size: 17px !important;
        letter-spacing: -0.02em !important;
      }
      .shunka-header-sub {
        display: none !important;
      }
      @media (min-width: 430px) {
        .shunka-header-sub {
          display: inline-block !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function fixTypographyAndSearch() {
    // 1. 検索欄のプレースホルダーを「全品目から検索」へ変更
    document.querySelectorAll("input[placeholder]").forEach((inp) => {
      const ph = inp.getAttribute("placeholder") || "";
      if (ph.includes("105品目")) {
        inp.setAttribute("placeholder", ph.replace(/全105品目から検索|105品目から検索/, "全品目から検索"));
      }
    });

    // 2. ヘッダーの「旬価」縦割れと重なり防止
    const header = document.querySelector("header");
    if (header) {
      header.querySelectorAll("div, span, h1, p").forEach((el) => {
        const txt = (el.textContent || "").trim();
        if (txt === "旬価" || txt === "旬 価") {
          el.classList.add("shunka-header-title");
        }
        if (txt.startsWith("東京都中央卸売市場")) {
          el.classList.add("shunka-header-sub");
        }
        if (/連携済|メモ/.test(txt) && txt.length < 18) {
          el.classList.add("shunka-nowrap");
        }
      });
    }

    // 3. 「市況日付」「買いどき 93/192品目」「お気に入り」「注目ピックアップ」の2行落ち防止
    document.querySelectorAll("div, span, button, p").forEach((el) => {
      if (el.children.length > 1) return;
      const txt = (el.textContent || "").trim();
      if (!txt) return;

      if (/^(?:市況日付|買いどき\s*\d+\/\d+品目|お気に入り\s*\(\d+\)|注目ピックアップ.*|全品目一覧.*|全\d+品目\s*無料公開中)$/.test(txt)) {
        el.classList.add("shunka-nowrap");
        if (/買いどき|市況日付|お気に入り/.test(txt)) {
          el.style.fontSize = "12px";
        }
        if (/注目ピックアップ|全品目一覧/.test(txt)) {
          el.style.fontSize = "13px";
          el.style.paddingLeft = "8px";
          el.style.paddingRight = "8px";
        }
      }

      if (txt.startsWith("本日は ") && txt.includes("市場卸値と店頭目安")) {
        el.classList.add("shunka-desc-clean");
      }
    });
  }

  function findIconBox(card) {
    const candidates = card.querySelectorAll("div, span");
    for (const el of candidates) {
      if (el.closest("button") && el.closest("button") !== card) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width >= 40 && rect.width <= 84 && rect.height >= 40 && rect.height <= 84) {
        if (Math.abs(rect.width - rect.height) <= 10) {
          return el;
        }
      }
    }
    return null;
  }

  function findItemName(card) {
    const skip = /市場|目安|卸値|比較|レシピ|メモ|買いどき|安定|高値|平年比|前日比|本日の最注目|タップで推移|¥|%|★/;
    const headings = card.querySelectorAll("h1, h2, h3, h4, strong");
    for (const el of headings) {
      const txt = (el.textContent || "").trim();
      if (txt && txt.length >= 1 && txt.length <= 24 && !skip.test(txt)) {
        return txt;
      }
    }
    const leaves = card.querySelectorAll("div, p, span");
    for (const el of leaves) {
      if (el.children.length > 0) continue;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 24 || skip.test(txt)) continue;
      const fw = parseInt(window.getComputedStyle(el).fontWeight, 10);
      if (fw >= 600) return txt;
    }
    return null;
  }

  const WRONG_UNIT_PATTERN = /1パック・2尾目安|2尾目安|1束\s*[（(]3本[）)]|1束|1本目安|1個目安/;

  function syncCards() {
    const allBlocks = document.querySelectorAll("div, article, section");
    allBlocks.forEach((card) => {
      const txt = card.textContent || "";
      const isItemCard = txt.includes("市場卸値") && txt.includes("スーパー店頭目安");
      const isHeroCard = txt.includes("本日の最注目") && txt.includes("卸売中値");
      if (!isItemCard && !isHeroCard) return;

      // 外側の大きなラッパーコンテナを除外（最小のカード単位だけ処理）
      if (card.querySelectorAll("div").length > 35) return;

      const box = findIconBox(card);
      const itemName = findItemName(card);
      if (!box || !itemName) return;

      const isMarine = txt.includes("水産");
      const resolved = resolveIconAndUnit(itemName, isMarine);
      if (!resolved) return;

      const key = itemName + ":" + isMarine;
      if (box.dataset.visualKey !== key) {
        box.dataset.visualKey = key;
        box.style.display = "flex";
        box.style.alignItems = "center";
        box.style.justifyContent = "center";
        box.innerHTML = resolved.icon;
      }

      if (isItemCard && resolved.unit) {
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue && WRONG_UNIT_PATTERN.test(node.nodeValue)) {
            node.nodeValue = node.nodeValue.replace(WRONG_UNIT_PATTERN, resolved.unit);
          }
        }
      }
    });
  }

  function runAll() {
    injectLayoutFixes();
    fixTypographyAndSearch();
    syncCards();
  }

  const observer = new MutationObserver(() => runAll());
  function init() {
    runAll();
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
