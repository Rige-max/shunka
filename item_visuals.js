(function () {
  const FRUIT_RE = /みかん|りんご|いちご|バナナ|キウイ|ぶどう|マスカット|巨峰|なし|ラ・フランス|もも|メロン|すいか|柿|がき|かき|くり|ゆず|レモン|グレープフルーツ|オレンジ|パイナップル|マンゴー|ブルーベリー|さくらんぼ|びわ|いちじく|ざくろ|きんかん|いよかん|はっさく|ぶんたん|ぽんかん|デコポン|でこぽん|せとか|甘夏|夏みかん|ネーブル|かぼす|すだち|ライム|アボカド|パパイヤ|ドラゴンフルーツ|プルーン|あんず|うめ|すもも|やまもも|かりん|あけび|ライチ|マンゴスチン|パッションフルーツ|たんかん|はるみ|清見|不知火|日向夏|河内晩柑|甘平|紅まどんな|はるか|ぎんなん/;
  const ONION_RE = /^(?:たまねぎ|玉ねぎ|新玉ねぎ)(?:[（(].*[）)])?$/;
  const BURI_RE = /^(?:寒ぶり|寒ブリ|ぶり|ブリ)$/;
  const NATIVE_RECIPE_HEADING_RE = /この食材.*レシピ|使ったレシピ|関連レシピ|レシピ提案|おすすめレシピ/;
  const RECIPE_ACTION_RE = /(?:もっと見る|すべて見る|一覧(?:を|へ)?|タブ(?:を|へ)?|レシピ提案を開く|レシピへ)/;
  const NON_RECIPE_STOP_RE = /目利き|保存のコツ|保存方法|買い物メモ|仕入れメモ|メモに追加|メモに登録|お気に入り|価格推移|市場卸値|店頭目安|前週比|前日比|閉じる|出典|免責|東京都中央卸売市場/;

  const ONION_SVG_INNER = `
    <path d="M32 13C30 18 16 23 16 37C16 46 23 52 32 52C41 52 48 46 48 37C48 23 34 18 32 13Z" fill="#E8C396" stroke="#1A211E" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M32 13V9M30 9L32 11L34 9" stroke="#7D9E88" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 16C25 22 22 30 23 43C24 47 27 50 32 52" fill="none" stroke="#1A211E" stroke-width="1.1" opacity="0.45" stroke-linecap="round"/>
    <path d="M32 16C39 22 42 30 41 43C40 47 37 50 32 52" fill="none" stroke="#1A211E" stroke-width="1.1" opacity="0.45" stroke-linecap="round"/>
    <path d="M32 15V52" fill="none" stroke="#1A211E" stroke-width="1.1" opacity="0.35" stroke-linecap="round"/>
    <path d="M29 52L28 55M32 52V55M35 52L36 55" stroke="#1A211E" stroke-width="1.2" stroke-linecap="round"/>
  `;

  const ONION_ADVICE = "【目利き】皮がよく乾燥してツヤがあり、首の部分がキュッと締まって硬く重みのあるものが良品です。【保存】新玉ねぎ以外は風通しの良い冷暗所で保存し、カット後はラップで包んで野菜室へ。";

  // 食材ごとのおすすめレシピ辞書（[料理名, 一言メモ]）
  const RECIPE_DICT = {
    "キャベツ": [["回鍋肉（ホイコーロー）", "強火でサッと炒めてシャキシャキ食感に"], ["キャベツと豚肉の重ね蒸し", "レンジや鍋で甘みが引き立つ時短メニュー"], ["コールスロー", "塩もみして常備菜やお弁当の付け合わせに"]],
    "だいこん": [["ぶり大根", "旨みを吸い込んだ大根が主役の定番煮物"], ["大根のそぼろ煮", "とろみあんで冷めにくく冬にぴったり"], ["大根とツナのサラダ", "シャキシャキ食感とコクのある和え物"]],
    "はくさい": [["豚バラと白菜のミルフィーユ鍋", "重ねて煮るだけで出汁いらずの旨み"], ["白菜のクリーム煮", "とろっと柔らかく子どもにも食べやすい一皿"], ["白菜の塩昆布和え", "レンジ加熱や生でもできる手軽な副菜"]],
    "トマト": [["トマトと卵の中華炒め", "サッと炒めるだけで酸味がまろやかに"], ["カプレーゼ", "モッツァレラとオリーブオイルの定番前菜"], ["無水トマトカレー", "水分を活かして旨みがぎゅっと濃縮"]],
    "ミニトマト": [["ミニトマトのマリネ", "湯むきして甘酢やオリーブオイルに漬けて"], ["ベーコン巻きグリル", "お弁当やおつまみに手軽な一品"], ["カラフルピクルス", "作り置きで食卓の彩りアップ"]],
    "レタス": [["レタスと豚肉のしゃぶしゃぶ", "サッと火を通すとたっぷり食べられる"], ["チョレギサラダ", "ごま油とのりで箸が進む定番副菜"], ["レタスチャーハン", "仕上げに加えて食感と彩りを残す"]],
    "ほうれんそう": [["ほうれん草の胡麻和え", "甘みとごまの風味が合う定番副菜"], ["ベーコンと卵のバター炒め", "朝食にも合う食べごたえのある一皿"], ["常夜鍋", "豚肉とほうれん草だけのシンプル鍋"]],
    "ねぎ": [["豚肉と長ねぎの塩ダレ炒め", "焼き目をつけたねぎの甘みが引き立つ"], ["焼きねぎの煮びたし", "香ばしく焼いてからめんつゆに浸して"], ["ねぎたっぷり豚汁・うどん", "薬味だけでなく具材としても活躍"]],
    "たまねぎ": [["丸ごと玉ねぎのスープ", "じっくり煮込んでとろとろの甘みに"], ["オニオンスライスのおかかポン酢", "水にさらしすぎず風味を楽しむ一品"], ["飴色玉ねぎのカレー・ハンバーグ", "炒めた甘みでコクを底上げ"]],
    "じゃがいも": [["肉じゃが", "ほくほく食感と甘辛味の家庭の定番"], ["ジャーマンポテト", "ベーコンとにんにくで香ばしく"], ["じゃがいものガレット", "千切りをカリッと焼く簡単おつまみ"]],
    "にんじん": [["にんじんしりしり", "卵とツナで甘みを引き出す炒め物"], ["キャロットラペ", "酢とオリーブオイルで作り置きに"], ["人参のバターグラッセ", "肉料理やハンバーグの付け合わせに"]],
    "きゅうり": [["叩ききゅうりの旨塩和え", "ごま油とにんにくでやみつき副菜"], ["きゅうりとわかめの酢の物", "さっぱり箸休めに便利な定番"], ["豚肉ときゅうりのピリ辛炒め", "炒めてもみずみずしさが活きる"]],
    "なす": [["麻婆なす", "とろっとしたなすにピリ辛味噌が絡む"], ["なすの煮びたし", "油を吸わせたなすに冷たい出汁を"], ["なすと豚肉の味噌炒め", "ご飯が進むボリュームおかず"]],
    "ピーマン": [["チンジャオロース", "細切りにして強火で手早く仕上げる"], ["ピーマンの肉詰め", "苦味がやわらぎジューシーに"], ["無限ピーマン", "レンジでツナ・ごま油と和えるだけ"]],
    "ブロッコリー": [["ブロッコリーとエビのガーリック炒め", "色鮮やかで食卓の主役級おかず"], ["ミモザサラダ", "ゆで卵をのせて華やかな副菜に"], ["ブロッコリーのチーズ焼き", "トースターで焼くだけのごちそう"]],
    "カリフラワー": [["カリフラワーのポタージュ", "やさしい甘みでなめらかなスープに"], ["カレー風味ソテー", "スパイシーに焼いて付け合わせや副菜に"], ["カリフラワーのチーズグラタン", "ホワイトソースとの相性抜群"]],
    "こまつな": [["小松菜と油揚げの煮びたし", "出汁がしみてほっとする定番副菜"], ["豚肉と小松菜のオイスター炒め", "アクが少なく下ゆで不要で時短"], ["じゃこと小松菜のごま和え", "カルシウムも意識した常備副菜"]],
    "チンゲンサイ": [["チンゲン菜と豚肉の中華あんかけ", "シャキシャキ食感にとろみ餡が絡む"], ["エビとチンゲン菜のクリーム煮", "白い軸と緑の葉で見た目もきれい"], ["にんにく塩炒め", "ごま油で手早く仕上げる付け合わせ"]],
    "みずな": [["豚肉と水菜のハリハリ鍋", "サッとくぐらせて食感を楽しむ鍋"], ["大根と水菜のツナサラダ", "みずみずしくさっぱりした定番"], ["水菜とじゃこのおひたし", "香ばしいじゃこがアクセント"]],
    "しゅんぎく": [["春菊と豚肉のすき焼き・鍋", "ほろ苦さが割り下や出汁と好相性"], ["春菊のナムル", "生でもゆでても香りが引き立つ"], ["春菊のチヂミ", "外はカリッと焼くと苦味が和らぐ"]],
    "ごぼう": [["きんぴらごぼう", "甘辛味で常備菜の定番"], ["豚汁", "根菜の香りが汁全体に広がる"], ["鶏肉とごぼうの炊き込みごはん", "噛むほどに風味が増す一品"]],
    "さといも": [["里芋のそぼろあんかけ", "ねっとり食感にとろみ餡がよく絡む"], ["いかと里芋の煮物", "魚介の旨みがしみ込む和食定番"], ["けんちん汁", "冬の体を温める具だくさん汁"]],
    "さつまいも": [["大学いも・甘露煮", "おやつにもお弁当にも合う定番"], ["さつまいもごはん", "ほくほくの甘みと塩気のバランス"], ["豚肉とさつまいもの甘辛炒め", "ボリューム感のあるご飯のおかず"]],
    "やまいも": [["とろろごはん・そば", "すりおろして消化よく手軽に"], ["長芋のバター醤油ステーキ", "輪切りで香ばしく焼いてホクホクに"], ["山芋の梅肉和え", "千切りのシャキシャキ感を楽しむ副菜"]],
    "長いも": [["長芋のバター醤油ステーキ", "ホクホク＆シャキシャキ食感"], ["とろろごはん・そば", "すりおろしてのどごしよく"], ["長芋の梅肉・のり和え", "あと一品にすぐ作れるおつまみ"]],
    "れんこん": [["れんこんのきんぴら", "シャキシャキ歯ごたえの定番常備菜"], ["れんこんのはさみ焼き", "ひき肉を挟んで食べごたえアップ"], ["筑前煮", "根菜の食感を活かした和食おかず"]],
    "かぼちゃ": [["かぼちゃの煮物", "ホクホク甘く冷めてもおいしい定番"], ["かぼちゃのポタージュ", "牛乳や豆乳でなめらかに仕上げて"], ["デリ風かぼちゃサラダ", "クリームチーズやレーズンを合わせて"]],
    "アスパラガス": [["アスパラの豚肉巻き", "彩りよくお弁当にも人気の一品"], ["アスパラとベーコンのバター炒め", "黒こしょうを効かせてシンプルに"], ["温玉のせソテー", "半熟卵を崩しながら楽しむ副菜"]],
    "オクラ": [["オクラのおかか醤油和え", "サッとゆでてすぐできる副菜"], ["オクラと豚肉の照り焼き炒め", "輪切りの星型が彩りのポイント"], ["オクラの揚げびたし", "冷やして夏にも冬にも合う一品"]],
    "さやえんどう": [["さやえんどうの卵とじ", "やさしい甘みと彩りが引き立つ"], ["ごま和え", "シャキシャキ感を楽しむ副菜"], ["味噌汁・すまし汁の彩り", "仕上げに加えて鮮やかな緑に"]],
    "スナップえんどう": [["スナップえんどうの卵マヨサラダ", "ぷりっとした甘みをそのまま活かす"], ["ベーコンとガーリック炒め", "サッと炒めておつまみに"], ["塩ゆで盛り", "素材の甘みを楽しむ一番手軽な食べ方"]],
    "いんげん": [["いんげんのごま和え", "定番の作り置き・お弁当副菜"], ["豚肉といんげんの味噌炒め", "コクのある味でご飯が進む"], ["ベーコンとのバターソテー", "洋食の付け合わせに便利"]],
    "えだまめ": [["塩ゆで枝豆", "4%前後の塩加減で甘み引き立つ"], ["ガーリックペペロン枝豆", "さやごと炒めて香ばしいおつまみに"], ["枝豆と塩昆布のごはん", "彩りよく冷めてもおいしい"]],
    "そらまめ": [["さやごとグリル焼き", "蒸し焼き状態で香り高く甘い"], ["塩ゆでそらまめ", "薄皮ごとでもむいても楽しめる"], ["ベーコンとのペペロンチーノ", "春〜初夏に映えるパスタ"]],
    "とうもろこし": [["バター醤油焼き", "香ばしい香りで鉄板の食べ方"], ["とうもろこしごはん", "芯も一緒に炊くと甘みと旨みが倍増"], ["コーンスープ", "粒を煮込んでやさしい甘さに"]],
    "にら": [["ニラ玉", "ふんわり卵と合わせて手早く完成"], ["豚ニラ（レバニラ）炒め", "もやしと合わせたスタミナ定番"], ["手作り餃子", "香りと食感を支える主役野菜"]],
    "もやし": [["もやしのナムル", "ごま油と鶏がらスープで常備副菜"], ["豚もやし炒め", "強火でサッと炒めてシャキシャキに"], ["レンジで豚バラもやし蒸し", "ポン酢で食べる手軽な主菜"]],
    "かいわれ大根": [["生ハム・ロースハム巻き", "ピリッとした辛みがアクセント"], ["冷奴や麺類の薬味", "爽やかな風味と彩りをプラス"], ["ツナと塩昆布の和え物", "すぐ作れるさっぱり副菜"]],
    "しょうが": [["豚のしょうが焼き", "すりおろしで香り高い定番主菜"], ["生姜の甘酢漬け（ガリ）", "箸休めにも料理のアレンジにも"], ["生姜たっぷり炊き込みごはん", "体が温まる香り豊かなごはん"]],
    "にんにく": [["ガーリックライス", "香ばしい風味で食欲をそそる一皿"], ["エビやきのこのアヒージョ", "低温で香りを移すオイル煮"], ["鶏肉のにんにく醤油焼き", "ガッツリ食べたい日の主菜"]],
    "みょうが": [["みょうがと大葉の冷奴", "爽やかな香りを楽しむ定番薬味"], ["みょうがの甘酢漬け", "ピンク色に染まり彩りもきれい"], ["豚バラのみょうが巻き", "香りと酸味で脂がさっぱり"]],
    "大葉（しそ）": [["鶏むね肉の大葉チーズ焼き", "風味よく食べごたえも満足"], ["大葉ジェノベーゼ風パスタ", "刻んでオイルと合わせる爽やか麺"], ["薬味（冷奴・そうめん・つくね）", "少量でも香りがパッと立つ"]],
    "パセリ": [["パセリたっぷりポテトサラダ", "彩りとほのかな香りをプラス"], ["ガーリックバターバゲット", "刻んでパンや魚料理の仕上げに"], ["カルパッチョの彩り", "爽やかな香りで全体を引き締める"]],
    "セロリ": [["セロリとツナのサラダ", "塩もみしてマヨやポン酢で和える"], ["セロリのきんぴら風炒め", "葉も一緒に炒めると香り豊か"], ["ミネストローネ・スープ", "煮込むと旨みのある香味野菜に"]],
    "みつば": [["三つ葉のかき揚げ", "カリッと揚げて香りを楽しむ"], ["親子丼・お吸い物の仕上げ", "火を止める直前に加えて香り良く"], ["三つ葉の和え物", "ささみや海苔と合わせた上品な副菜"]],
    "かぶ": [["かぶと鶏肉のクリーム煮", "とろっと柔らかくやさしい味わい"], ["かぶのゆず浅漬け", "葉も刻んで一緒に漬けられる"], ["かぶのバターステーキ", "焼き目をつけると甘みと香ばしさがアップ"]],
    "しいたけ": [["しいたけのチーズマヨ焼き", "かさを器にしてトースターで簡単"], ["バター醤油ソテー", "肉厚な旨みをシンプルに堪能"], ["しいたけの肉詰め焼き", "旨みたっぷりのメインおかず"]],
    "えのきたけ": [["えのきのバター醤油炒め", "香ばしくあと一品にすぐ作れる"], ["自家製なめたけ", "ご飯にも冷奴にも合う作り置き"], ["豚バラのえのき巻き", "シャキシャキ食感と豚の旨みが好相性"]],
    "ぶなしめじ": [["きのこの炊き込みごはん", "出汁と香りがごはんに染み込む"], ["和風きのこパスタ", "バター醤油と相性抜群の定番麺"], ["バターポン酢炒め", "さっぱりコクのある万能副菜"]],
    "まいたけ": [["まいたけの天ぷら", "サクサクで香りが最も引き立つ"], ["豚肉とまいたけの炒め物", "酵素の働きでお肉も柔らかめに"], ["まいたけごはん", "豊かな風味で秋の定番に"]],
    "エリンギ": [["エリンギのバター醤油ソテー", "太切りでジューシーな食感に"], ["サイコロステーキ風", "にんにくを効かせた満足おかず"], ["きのこのアヒージョ", "オイルと旨みをたっぷり楽しめる"]],
    "なめこ": [["なめこと豆腐の味噌汁", "とろみが体を温める定番椀"], ["なめこおろし", "大根おろしとポン酢でさっぱり"], ["なめこそば・うどん", "のどごし良く手軽に楽しめる"]],
    "みかん": [["そのまま生食・焼きみかん", "皮ごとトースターで焼くと甘み濃厚"], ["みかんゼリー", "果汁を活かしたひんやりデザート"], ["みかんヨーグルト", "朝食に手軽で爽やかな組み合わせ"]],
    "りんご": [["りんごのコンポート", "煮るだけで保存も利くデザート"], ["焼きりんご", "バターとシナモンで香り豊かに"], ["ポークソテーのりんごソース", "お肉の旨みと甘酸っぱさが好相性"]],
    "いちご": [["いちごヨーグルト・ミルク", "朝の定番フルーツデザート"], ["生ハムとモッツァレラのサラダ", "甘酸っぱさが前菜にぴったり"], ["フルーツサンド", "手軽にご褒美感が出る一皿"]],
    "バナナ": [["バナナスムージー", "牛乳や豆乳で朝食代わりに"], ["焼きバナナトースト", "シナモンを振って香りよく"], ["ヨーグルトボウル", "はちみつやナッツを添えて"]],
    "キウイ": [["ヨーグルト添え", "酸味と甘みのバランスが朝食に◎"], ["フルーツサラダ", "彩り鮮やかで食後をさっぱり"], ["肉の下味づけ", "すりおろして漬け込むと柔らかく"]],
    "ぶどう": [["生ハムとぶどうのサラダ", "ワインにも合う簡単おしゃれ前菜"], ["冷凍ぶどうシャーベット", "凍らせるだけでひんやりおやつ"], ["ヨーグルト・タルト添え", "皮ごと食べられる品種は彩りにも"]],
    "なし": [["豚肉と梨のしょうが焼き", "すりおろし梨でお肉がやわらかく"], ["梨と生ハムのサラダ", "みずみずしい食感と塩気の相性◎"], ["梨のコンポート", "赤ワインやレモンと煮てデザートに"]],
    "もも": [["桃とモッツァレラのカプレーゼ", "塩とオリーブオイルが甘みを引き立てる"], ["桃の冷製パスタ", "爽やかな夏のごちそう前菜"], ["桃のコンポート", "やや硬めのももをおいしく消費"]],
    "メロン": [["生ハムメロン", "塩味と甘みが際立つ定番前菜"], ["メロンシャーベット", "熟れすぎたメロンを凍らせて"], ["ヨーグルト・フルーツポンチ", "カットするだけで華やかなデザート"]],
    "すいか": [["塩すいか", "ひと振りすると甘みがぐっと引き立つ"], ["スイカのフレッシュジュース", "種を取ってミキサーで爽やかに"], ["すいかとチーズのサラダ", "ミントや黒こしょうを添えて"]],
    "柿": [["柿とほうれん草の白和え", "自然な甘みが豆腐衣に合う上品副菜"], ["柿と生ハムの前菜", "オリーブオイルと黒こしょうで"], ["焼き柿バター", "トースターで温めるととろっと濃厚"]],
    "くり": [["栗ごはん", "もち米を少し混ぜるとさらに本格的"], ["栗の甘露煮・渋皮煮", "じっくり煮て秋の贅沢おやつに"], ["栗のポタージュ", "やさしい甘みの温まるスープ"]],
    "ゆず": [["ゆず大根", "皮と果汁で爽やかに漬ける冬定番"], ["鍋の薬味・手作りポン酢", "香りが立ち食卓が華やかに"], ["ゆず茶・はちみつ漬け", "お湯で割って温まる一杯に"]],
    "レモン": [["塩レモン・はちみつレモン", "常備しておくと料理にも飲み物にも"], ["唐揚げ・焼き魚への仕上げ", "酸味で脂をすっきり軽く"], ["レモンバターパスタ", "シンプルながら香り豊かな一皿"]],
    "グレープフルーツ": [["ホタテとグレープフルーツのサラダ", "爽やかな酸味が魚介と好相性"], ["フルーツゼリー", "果肉ごと冷やしてさっぱり"], ["マリネ・ドレッシング", "ほろ苦さを効かせたサラダに"]],
    "オレンジ": [["キャロットとオレンジのサラダ", "色鮮やかで食べやすい副菜"], ["チキンのオレンジソース", "爽やかな甘酸っぱさで洋風メインに"], ["オレンジマリネ", "はちみつとミントを合わせて"]],
    "パイナップル": [["酢豚", "酸味と甘みでお肉も柔らかく"], ["豚肉とパインのソテー", "甘辛ダレと相性の良い炒め物"], ["スムージー・フローズン", "朝食やおやつにひんやり手軽に"]],
    "アボカド": [["アボカドとまぐろのポキ丼", "ごま油と醤油で間違いない定番"], ["ワカモレ", "レモンと塩でディップやトーストに"], ["焼きアボカドのチーズのせ", "トースターで温めるととろける食感"]],
    "ぶり": [["ぶり大根", "冬の王道、出汁と旨みの相乗効果"], ["ぶりの照り焼き", "甘辛ダレを絡めたご飯の進む主菜"], ["ぶりしゃぶ・刺身", "脂のりのいい時期ならではの贅沢"]],
    "サーモン": [["サーモンのムニエル", "バターとレモンで香り高く"], ["サーモンとアボカドのポキ丼", "火を使わずすぐできる人気丼"], ["ちゃんちゃん焼き", "キャベツや味噌と蒸し焼きに"]],
    "まだい": [["鯛めし", "出汁と旨みがごはんにしみ込む"], ["鯛のカルパッチョ", "オリーブオイルで爽やかな前菜に"], ["塩焼き・アクアパッツァ", "白身の上品な旨みを活かす"]],
    "するめいか": [["いかと里芋の煮物", "出汁がしみてご飯にも合う和食"], ["いかのバター醤油焼き", "ワタを少し加えてもコク豊かに"], ["いかリングフライ", "サクッと揚げて子どもにも人気"]],
    "やりいか": [["やりいかのガーリック炒め", "柔らかくサッと火を通して"], ["大根とやりいかの煮付け", "上品な旨みとやさしい甘辛味"], ["刺身・マリネ", "新鮮なものはそのまま食感を楽しむ"]],
    "たこ": [["たこときゅうりの酢の物", "さっぱりした定番の副菜・酒の肴"], ["たこのアヒージョ", "じゃがいもと合わせて食べごたえ◎"], ["たこ飯", "醤油と生姜で香り高く炊き込み"]],
    "さば": [["さばの味噌煮", "生姜を効かせて臭みなくふっくら"], ["さばの塩焼き", "大根おろしとレモンで王道の定食に"], ["さばの竜田揚げ", "下味をつけてカリッと揚げれば食べやすい"]],
    "あじ": [["アジフライ", "サクサクの衣とふっくら身が定番"], ["あじのなめろう", "味噌と薬味でたたいたお酒が進む一品"], ["あじの南蛮漬け", "野菜も一緒にとれて作り置き可能"]],
    "さんま": [["さんまの塩焼き", "すだちや大根おろしで旬の味わい"], ["さんまの蒲焼き", "甘辛ダレでごはんが進むおかずに"], ["さんまのつみれ汁", "生姜を効かせて温まる汁物に"]],
    "いわし": [["いわしの梅煮", "梅干しの酸味で骨まで柔らかく"], ["いわしの蒲焼き丼", "フライパンで手軽に香ばしく"], ["オイルサーディン風", "にんにくとオイルでゆっくり煮て"]],
    "かつお": [["かつおのたたき", "にんにく・みょうが・ねぎたっぷりで"], ["かつおの漬け丼", "醤油とごま油の香りで食べやすく"], ["かつおの竜田揚げ", "臭みが気になりにくく弁当にも◎"]],
    "本まぐろ": [["まぐろの漬け丼", "醤油・みりんに軽く浸してねっとり"], ["まぐろとアボカドのタルタル", "わさび醤油で手軽に前菜に"], ["手巻き寿司・鉄火丼", "素材の旨みをダイレクトに楽しむ"]],
    "めばちまぐろ": [["まぐろの漬け丼", "さっぱり赤身にタレがよく絡む"], ["山かけまぐろ", "とろろとの相性抜群の定番"], ["まぐろとアボカドのポキ丼", "ごま油でコクを足して満足丼に"]],
    "キハダ": [["まぐろの漬け丼", "あっさりした身を旨みダレで"], ["サイコロステーキ", "バター醤油と黒こしょうで香ばしく"], ["ポキ・カルパッチョ", "オリーブオイルやごま油でコク増し"]],
    "まぐろ": [["まぐろの漬け丼", "火を使わずにすぐ作れる定番"], ["まぐろとアボカドの和え物", "わさび醤油とごま油が鉄板"], ["山かけ・鉄火巻", "さっぱり食べられる和食定番"]],
    "びんとろ": [["びんとろの炙りカルパッチョ", "表面を軽く炙ると香りアップ"], ["漬け丼", "とろっとした食感に甘め醤油が合う"], ["レアステーキ", "外だけ焼いてにんにく醤油で"]],
    "ほたて": [["ほたてのバター醤油焼き", "焼き目をつけて香ばしく仕上げる"], ["ほたてのカルパッチョ", "柑橘とオリーブオイルで爽やかに"], ["クリームシチュー・グラタン", "貝の甘みがホワイトソースに溶け込む"]],
    "あさり": [["あさりの酒蒸し", "5分でできる貝の旨みたっぷり一品"], ["ボンゴレビアンコ", "にんにくとオリーブオイルの王道麺"], ["クラムチャウダー", "野菜と一緒に煮込む満足スープ"]],
    "しじみ": [["しじみの味噌汁", "水からゆっくり煮出して出汁を堪能"], ["しじみの酒蒸し", "にんにくを効かせておつまみにも"], ["しじみスープ", "あっさり塩味で体にしみる一杯"]],
    "はまぐり": [["はまぐりの潮汁", "シンプルな塩と酒で香りを楽しむ"], ["酒蒸し", "ふっくらした身と煮汁まで絶品"], ["はまぐりのパスタ", "貝の旨みをソースにして贅沢に"]],
    "かき": [["カキフライ", "ジューシーな旨みをサクサク衣に"], ["牡蠣のアヒージョ", "にんにくオイルでプリプリに"], ["牡蠣鍋・土手鍋", "味噌や寄せ鍋の出汁が格別"]],
    "えび": [["エビチリ", "プリプリ食感と甘辛ソースが定番"], ["ガーリックシュリンプ", "殻ごと香ばしく焼いてごちそうに"], ["エビマヨ", "子どもから大人まで人気の主菜"]],
    "甘えび": [["甘えび丼・お刺身", "ねっとりした甘みをシンプルに"], ["ユッケ風和え物", "卵黄とごま油でコクのある一品に"], ["頭の出汁味噌汁", "捨てずに焼いて煮出すと濃厚な出汁"]],
    "ずわいがに": [["かに鍋", "野菜にも甘みがしみ渡るごちそう"], ["かに雑炊", "残った出汁に卵を落としてシメに"], ["焼きがに", "香ばしさと身の甘みが際立つ"]],
    "たら": [["たらと野菜のホイル焼き", "バター醤油や味噌マヨでふっくら"], ["たらちり鍋", "ポン酢でさっぱり温まる冬定番"], ["たらのムニエル", "小麦粉を薄くまぶして香ばしく"]],
    "さわら": [["さわらの西京焼き", "味噌の香りと上品な白身が絶妙"], ["照り焼き", "甘辛ダレでご飯の進むおかずに"], ["アクアパッツァ", "トマトとあさりで華やかな洋風魚料理"]],
    "きんめだい": [["金目鯛の煮付け", "甘辛の煮汁が脂の乗った身にしみる"], ["塩焼き", "皮目をパリッと焼いてシンプルに"], ["しゃぶしゃぶ", "さっと出汁にくぐらせてとろける食感"]],
    "ひらめ": [["カルパッチョ・刺身", "透明感のある白身を柑橘や醤油で"], ["ひらめのムニエル", "バターソースが淡白な身に合う"], ["あら汁", "骨まわりから上品な出汁が出る"]],
    "かれい": [["かれいの煮付け", "生姜と甘辛味でふっくら仕上げる"], ["かれいのから揚げ", "香ばしく揚げてポン酢やおろしで"], ["ムニエル", "洋風にしてレモンを添えても◎"]],
    "しらす": [["しらす丼", "卵黄やごま油、大葉を添えて手軽に"], ["しらすと大葉のペペロンチーノ", "塩気と旨みがソースになる時短麺"], ["しらす入りだし巻き卵", "朝食にもお弁当にもぴったり"]],
    "うなぎ": [["うな丼・ひつまぶし", "酒を振って温め直すとふっくら"], ["うざく（きゅうりの酢の物）", "さっぱり食べられる定番の前菜"], ["う巻き", "だし巻き卵に包んで豪華な一品に"]],
    "あなご": [["煮穴子丼", "やわらかく煮てツメをたっぷり"], ["穴子の天ぷら", "サクッと軽い衣とほくほくの身"], ["白焼き", "わさび醤油で素材の旨みを楽しむ"]],
    "ほっけ": [["ほっけの開き焼き", "大根おろしを添えた定番定食"], ["ちゃんちゃん焼き風", "野菜と味噌バターで蒸し焼きに"], ["ほっけフライ", "ふっくらしてタルタルソースと合う"]],
    "かわはぎ": [["薄造り（肝醤油）", "淡白な身と濃厚な肝の黄金コンビ"], ["かわはぎの煮付け", "身離れがよく上品な味わい"], ["ちり鍋", "ぷりっとした身と出汁を堪能"]],
    "あんこう": [["あんこう鍋", "味噌や醤油でコラーゲンたっぷり"], ["あんこうの唐揚げ", "淡白でジューシーな人気おつまみ"], ["あん肝ポン酢", "もみじおろしとねぎでさっぱり"]],
    "うに": [["うに丼", "ご飯にのせてわさび醤油でシンプルに"], ["うにクリームパスタ", "濃厚な旨みをソース全体に絡めて"], ["茶碗蒸し・焼きうに", "火を軽く通すとまた違った甘み"]],
    "いくら": [["いくら丼・親子丼", "サーモンと合わせて彩りも抜群"], ["手巻き寿司・ちらし寿司", "食卓がパッと華やぐごちそう"], ["大根おろし和え", "さっぱりしたお酒の肴に"]],
    "たらこ": [["たらこパスタ", "バターと海苔で王道の簡単ランチ"], ["焼きタラコのおにぎり", "ほっとする朝食・お弁当の定番"], ["じゃがいものタラマヨ焼き", "ホクホク芋と塩気の好相性"]],
    "明太子": [["明太クリームパスタ", "濃厚ながら飽きない人気メニュー"], ["明太ポテトのチーズ焼き", "おつまみにも副菜にも大活躍"], ["明太だし巻き卵", "お弁当が華やぐアクセントおかず"]],
    "豚ロース": [["豚のしょうが焼き", "生姜を効かせた定番メイン"], ["トンカツ", "サクッと揚げて食べごたえ満点"], ["ポークソテー", "にんにく醤油やトマトソースで"]],
    "豚バラ": [["豚バラと白菜のミルフィーユ鍋", "脂の甘みが野菜にしみ込む"], ["豚の角煮", "じっくり煮込んでほろほろに"], ["豚バラ丼・サムギョプサル", "カリッと焼いてレタスに巻いて"]],
    "豚もも": [["豚しゃぶサラダ", "さっぱりヘルシーな定番メニュー"], ["野菜炒め・チンジャオロース", "脂控えめで軽やかに仕上がる"], ["低温ローストポーク", "しっとり柔らかく作り置きに"]],
    "豚ひれ": [["ひと口ヒレカツ", "やわらかくて脂控えめの上品な揚げ物"], ["豚ひれのソテー", "きのこソースや粒マスタードで"], ["やわらか酢豚", "下味をつけて揚げ焼きで手軽に"]],
    "豚肩ロース": [["チャーシュー（煮豚）", "ラーメンにも丼にも使える作り置き"], ["トンテキ", "にんにくとウスターソースで豪快に"], ["ポークカレー・シチュー", "煮込むほどコクと柔らかさが出る"]],
    "豚うで": [["豚汁", "旨みがしっかり出て汁物に最適"], ["切り落とし野菜炒め", "日々の食費を抑える万能主菜"], ["肉うどん・煮込み料理", "加熱してコクを引き出す使い方に"]],
    "牛ロース": [["ビーフステーキ", "焼く前に常温に戻すとジューシー"], ["すき焼き", "割り下と卵に絡めるごちそう"], ["しゃぶしゃぶ", "さっと火を通してとろける口当たり"]],
    "牛バラ": [["牛丼", "玉ねぎと甘辛く煮て定番の一杯に"], ["肉じゃが", "牛肉のコクがじゃがいもにしみる"], ["カルビ焼肉・クッパ", "香ばしく焼いて野菜と一緒に"]],
    "牛もも": [["ローストビーフ", "赤身の旨みを活かす定番ごちそう"], ["牛肉のたたき", "薬味とポン酢でさっぱり上品に"], ["牛肉とピーマンの炒め物", "細切りで手早く仕上げる"]],
    "牛切り落とし": [["牛しぐれ煮", "生姜と甘辛く煮て常備菜・おにぎりに"], ["ハッシュドビーフ", "玉ねぎと炒め煮にして手軽な洋食"], ["牛肉の野菜炒め", "ニンニク醤油や焼肉ダレで満足感◎"]],
    "鶏もも肉": [["鶏の唐揚げ", "外カリ中ジューシーの王道主菜"], ["親子丼", "とろとろ卵と鶏出汁が絶品"], ["照り焼きチキン", "甘辛ダレでお弁当にも大活躍"]],
    "鶏むね肉": [["しっとり鶏ハム", "予熱で火を通してパサつき防止"], ["チキン南蛮", "甘酢とタルタルで満足感アップ"], ["バンバンジー", "ごまダレときゅうりでさっぱり"]],
    "ささみ": [["ささみときゅうりの梅和え", "さっぱり高タンパクの定番副菜"], ["チーズ大葉フライ", "淡白な身にコクと香りをプラス"], ["かきたまスープ・雑炊", "ほぐして加えると優しい旨みに"]],
    "手羽先": [["甘辛手羽先焼き", "コショウを効かせたやみつき味"], ["大根と手羽先のさっぱり煮", "酢を少し入れると身離れ良く"], ["参鶏湯風スープ", "生姜とねぎでじっくり煮込む"]],
    "合いびき肉": [["ハンバーグ", "玉ねぎと合わせてふっくら王道"], ["キーマカレー", "煮込み時間が短く平日の味方"], ["ミートソース・そぼろ丼", "作り置きしてアレンジ自在"]]
  };

  const FALLBACK_COOKING = {
    veg: [["サッと炒め物", "油と合わせると香りや甘みが引き立ちます"], ["汁物・スープ", "溶け出した旨みや栄養ごと手軽に"], ["おひたし・和え物", "素材本来の風味を楽しむ定番副菜"]],
    fruit: [["そのまま生食", "冷やしすぎず食べ頃をそのまま"], ["ヨーグルト添え", "朝食やデザートに手軽な組み合わせ"], ["サラダ・マリネ", "甘みと酸味を活かした前菜に"]],
    fish: [["塩焼き・グリル", "シンプルな塩味で脂と旨みを堪能"], ["煮付け・汁物", "生姜や醤油と合わせてふっくらと"], ["ムニエル・ソテー", "バターやレモンで香りよく仕上げて"]],
    meat: [["炒め物", "季節の野菜と合わせて食べごたえアップ"], ["煮込み・スープ", "旨みを引き出して温まる一品に"], ["下味焼き", "生姜焼きや照り焼きの定番に"]]
  };

  const compMap = new Map();
  let hasLoadedMarketData = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeLookupKey(raw) {
    const name = String(raw || "").trim();
    if (BURI_RE.test(name)) return "ぶり";
    if (ONION_RE.test(name)) return "たまねぎ";
    if (/^(?:セルリー|セロリー)$/.test(name)) return "セロリ";
    if (/^キワダ$|^きわだ$/.test(name)) return "キハダ";
    return name;
  }

  function normRecipeTitle(str) {
    return String(str || "")
      .replace(/[（(][^）)]*[）)]/g, "")
      .replace(/^(?:定番|簡単|時短|絶品|旬の|おすすめ|おうち|手作り|とろとろ|ホクホク|ほくほく|シャキシャキ|濃厚|さっぱり|やみつき|本格)\s*(?:の)?/, "")
      .replace(/[\s　・、。!！?？\-―〜~／/]/g, "")
      .replace(/[のと]/g, "")
      .toLowerCase();
  }

  function isSameRecipeTitle(a, b) {
    const na = normRecipeTitle(a);
    const nb = normRecipeTitle(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    const shorter = na.length <= nb.length ? na : nb;
    const longer = na.length > nb.length ? na : nb;
    return shorter.length >= 6 && longer.includes(shorter);
  }

  function guessCategory(name) {
    const meta = compMap.get(name);
    if (meta && meta.category) return meta.category;
    if (FRUIT_RE.test(name)) return "fruit";
    if (/^(?:豚|牛|鶏|ささみ|手羽|ひき肉|合いびき)/.test(name)) return "meat";
    if (/まぐろ|ぶり|さけ|サーモン|たい|いか|たこ|さば|あじ|さんま|いわし|かつお|ほたて|あさり|しじみ|はまぐり|かき|えび|かに|たら|さわら|ひらめ|かれい|しらす|うなぎ|あなご|ほっけ|うに|いくら|たらこ|明太子|キハダ|びんとろ/.test(name)) return "fish";
    return "veg";
  }

  // 市場データ読込時に「カテゴリ分類」「キハダ表記」「ぶり統一」「実測の前週比への切替」を実行
  const origFetch = window.fetch;
  window.fetch = async function (input) {
    const res = await origFetch.apply(this, arguments);
    const url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.includes("market_data.json") && res.ok) {
      try {
        const data = await res.clone().json();
        if (data && Array.isArray(data.items)) {
          const seenBuri = new Set();
          compMap.clear();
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

              const currentMid = Number(item.price && item.price.mid ? item.price.mid : 0);
              const wc = item.week_comparison;
              const nc = item.normal_comparison;
              let nextNormal = nc;
              let hasWeek = false;

              if (wc) {
                hasWeek = Boolean(wc.ref_date);
                nextNormal = {
                  normal_mid: wc.ref_mid != null ? wc.ref_mid : currentMid,
                  basis: wc.basis || (hasWeek ? "prev_week" : "insufficient_data"),
                  ref_date: wc.ref_date || null,
                  diff_yen: hasWeek ? Number(wc.diff_yen || 0) : 0,
                  diff_pct: hasWeek ? Number(wc.diff_pct || 0) : 0
                };
              } else if (nc && nc.basis === "prev_week" && nc.ref_date) {
                hasWeek = true;
              } else {
                // update_prices.py 反映前の固定基準値は前週比に誤表示されないよう無効化
                nextNormal = {
                  normal_mid: currentMid,
                  basis: "insufficient_data",
                  ref_date: null,
                  diff_yen: 0,
                  diff_pct: 0
                };
              }

              const hasPrev = Boolean(item.prev_comparison && item.prev_comparison.prev_date);
              const meta = { hasPrev: hasPrev, hasWeek: hasWeek, category: cat };
              compMap.set(name, meta);
              if (isBuri) {
                compMap.set("ぶり", meta);
              }

              return Object.assign({}, item, {
                name: name,
                category: cat,
                normal_comparison: nextNormal,
                is_pickup: isBuri ? true : item.is_pickup
              });
            })
            .filter(Boolean);

          hasLoadedMarketData = true;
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
      if (svg.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) continue;
      if (svg.dataset.onionPatched !== "1") {
        svg.dataset.onionPatched = "1";
        svg.setAttribute("viewBox", "0 0 64 64");
        svg.setAttribute("fill", "none");
        svg.innerHTML = ONION_SVG_INNER;
      }
      break;
    }

    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const el = node.parentElement;
        if (el && el.closest && el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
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

  function replaceWordings() {
    if (!document.body) return;
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          const el = node.parentElement;
          if (!el) return NodeFilter.FILTER_REJECT;
          const tag = el.tagName;
          if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA") {
            return NodeFilter.FILTER_REJECT;
          }
          if (el.closest && el.closest("#shunka-heinen-note, [data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) {
            return NodeFilter.FILTER_REJECT;
          }
          if (!node.nodeValue || !node.nodeValue.includes("平年")) {
            return NodeFilter.FILTER_SKIP;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    let node;
    while ((node = walker.nextNode())) {
      const updated = node.nodeValue
        .replace(/平年比/g, "前週比")
        .replace(/平年より/g, "先週より")
        .replace(/平年並み/g, "先週並み")
        .replace(/平年値/g, "前週卸値")
        .replace(/平年差/g, "前週差")
        .replace(/平年基準/g, "前週基準")
        .replace(/平年（基準）/g, "前週卸値")
        .replace(/平年\(基準\)/g, "前週卸値")
        .replace(/平年と比べ/g, "前週と比べ")
        .replace(/平年の/g, "前週の");
      if (updated !== node.nodeValue) {
        node.nodeValue = updated;
      }
    }
  }

  function replacePctTextNode(el, label) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && /[+\-−]?0\.0%/.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/[+\-−]?0\.0%/, label);
        return;
      }
    }
  }

  function patchComparisonBadges(container, name) {
    if (!hasLoadedMarketData) return;
    const info = compMap.get(name);
    if (!info) return;
    const hideWeek = !info.hasWeek;
    const hidePrev = !info.hasPrev;
    if (!hideWeek && !hidePrev) return;

    container.querySelectorAll("span, div, p").forEach((el) => {
      if (el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) return;
      if (el.children.length > 1) return;
      const txt = (el.textContent || "").trim();
      if (txt.length > 18) return;
      if (hideWeek && /^(?:前週比|平年比)\s*[+\-−]?0\.0%$/.test(txt)) {
        replacePctTextNode(el, "準備中");
      } else if (hidePrev && /^前日比\s*[+\-−]?0\.0%$/.test(txt)) {
        replacePctTextNode(el, "準備中");
      }
    });
  }

  function stripLeadingPunc(str) {
    return String(str || "")
      .replace(/^[\s：:・\-]+/, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseCombinedAdvice(raw) {
    const txt = String(raw || "").trim();
    let m = txt.match(/【(?:目利き(?:のコツ)?|選び方)】\s*([\s\S]*?)\s*【(?:保存(?:のコツ|方法)?)】\s*([\s\S]*)/);
    if (m) return { select: stripLeadingPunc(m[1]), store: stripLeadingPunc(m[2]) };

    m = txt.match(/【(?:保存(?:のコツ|方法)?)】\s*([\s\S]*?)\s*【(?:目利き(?:のコツ)?|選び方)】\s*([\s\S]*)/);
    if (m) return { select: stripLeadingPunc(m[2]), store: stripLeadingPunc(m[1]) };

    m = txt.match(/(?:^|[\s\n])(?:目利き(?:のコツ)?|選び方)\s*[：:]\s*([\s\S]*?)\s*(?:保存(?:のコツ|方法)?)\s*[：:]\s*([\s\S]*)/);
    if (m) return { select: stripLeadingPunc(m[1]), store: stripLeadingPunc(m[2]) };

    m = txt.match(/(?:^|[\s\n])(?:保存(?:のコツ|方法)?)\s*[：:]\s*([\s\S]*?)\s*(?:目利き(?:のコツ)?|選び方)\s*[：:]\s*([\s\S]*)/);
    if (m) return { select: stripLeadingPunc(m[2]), store: stripLeadingPunc(m[1]) };

    return null;
  }

  function extractAdviceInfo(panel) {
    const candidates = Array.from(panel.querySelectorAll("p, div, li, span, section")).filter((el) => {
      if (el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) return false;
      const t = (el.textContent || "").trim();
      return t.length >= 10 && t.length <= 500 && parseCombinedAdvice(t) !== null;
    });
    const deepest = candidates.filter((el) => !candidates.some((other) => other !== el && el.contains(other)));
    if (deepest.length > 0) {
      const target = deepest[0];
      const parsed = parseCombinedAdvice(target.textContent);
      if (parsed && parsed.select && parsed.store) {
        return {
          els: [target],
          anchor: target,
          select: parsed.select,
          store: parsed.store,
          raw: (target.textContent || "").trim()
        };
      }
    }

    const nodes = Array.from(panel.querySelectorAll("p, div, li")).filter((el) => {
      if (el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) return false;
      if (el.children.length > 2) return false;
      const t = (el.textContent || "").trim();
      return t.length >= 6 && t.length <= 260;
    });
    let selectEl = null;
    let storeEl = null;
    for (const el of nodes) {
      const t = (el.textContent || "").trim();
      if (!selectEl && /^【(?:目利き(?:のコツ)?|選び方)】|^目利き(?:のコツ)?\s*[：:]/.test(t)) {
        selectEl = el;
      } else if (!storeEl && /^【(?:保存(?:のコツ|方法)?)】|^保存(?:のコツ|方法)?\s*[：:]/.test(t)) {
        storeEl = el;
      }
    }
    if (selectEl && storeEl && selectEl !== storeEl) {
      const selectText = stripLeadingPunc(
        (selectEl.textContent || "").replace(/^【(?:目利き(?:のコツ)?|選び方)】|^目利き(?:のコツ)?\s*[：:]/, "")
      );
      const storeText = stripLeadingPunc(
        (storeEl.textContent || "").replace(/^【(?:保存(?:のコツ|方法)?)】|^保存(?:のコツ|方法)?\s*[：:]/, "")
      );
      if (selectText && storeText) {
        return {
          els: [selectEl, storeEl],
          anchor: selectEl,
          select: selectText,
          store: storeText,
          raw: selectText + "||" + storeText
        };
      }
    }

    return null;
  }

  function hasNonRecipeSectionContent(parent) {
    if (!parent) return true;
    if (parent.matches && parent.matches("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-advice]")) {
      return true;
    }
    if (parent.querySelector("h2, canvas, input, textarea, [data-shunka-tips-panel], [data-shunka-orig-advice]")) {
      return true;
    }
    const labels = parent.querySelectorAll("h3, h4, h5, button, label, div, p, span");
    for (const el of labels) {
      if (el.children.length > 2) continue;
      if (el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel]")) continue;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length > 0 && t.length <= 28 && NON_RECIPE_STOP_RE.test(t)) {
        return true;
      }
    }
    return false;
  }

  function extractLeafTexts(el) {
    const out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = (node.nodeValue || "").replace(/\s+/g, " ").trim();
      if (t) out.push(t);
    }
    return out;
  }

  function extractRecipeCardData(el) {
    const UI_NOISE_RE = /^(?:詳細|詳細を見る|開く|見る|レシピを見る|タップで詳細|›|»|>|→|↗|\+)+$/;
    let title = "";
    let titleEl = null;

    const titleCandidates = el.querySelectorAll("h3, h4, h5, strong, .font-bold, .font-semibold");
    for (const c of titleCandidates) {
      const t = (c.textContent || "").replace(/[›»→↗]+$/g, "").replace(/\s+/g, " ").trim();
      if (t.length >= 2 && t.length <= 42 && !UI_NOISE_RE.test(t) && !/^(?:時短|人気|定番|おすすめ|簡単|節約|\d+分)$/.test(t)) {
        title = t;
        titleEl = c;
        break;
      }
    }

    const leaves = extractLeafTexts(el)
      .map((s) => s.replace(/[›»→↗]+$/g, "").trim())
      .filter((s) => s.length > 0 && !UI_NOISE_RE.test(s));

    if (!title) {
      const fallback = leaves.find((s) => s.length >= 2 && s.length <= 42 && !/^(?:時短|人気|定番|おすすめ|簡単|節約|\d+分)$/.test(s));
      if (!fallback) return null;
      title = fallback;
    }

    const metaParts = [];
    const seen = new Set();
    const titleNorm = title.replace(/\s+/g, "");
    leaves.forEach((part) => {
      if (titleEl && part.replace(/\s+/g, "") === titleNorm) return;
      if (part === title) return;
      if (/^(?:レシピ詳細|詳細レシピ)$/.test(part)) return;
      if (seen.has(part)) return;
      seen.add(part);
      metaParts.push(part);
    });

    const note = metaParts.join(" ・ ").slice(0, 72);
    return { title: title, note: note, clickEl: el };
  }

  function extractNativeRecipeSection(panel) {
    const headings = Array.from(panel.querySelectorAll("h3, h4, h5, div, p, span")).filter((el) => {
      if (el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], #shunka-heinen-note")) return false;
      if (el.closest("button, a")) return false;
      if (el.children.length > 4) return false;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length < 4 || t.length > 36) return false;
      if (/[。]/.test(t) || /(?:できます|ください|ましょう|表示され)/.test(t)) return false;
      return NATIVE_RECIPE_HEADING_RE.test(t);
    });

    const deepest = headings.filter((el) => !headings.some((other) => other !== el && el.contains(other)));
    if (deepest.length === 0) return null;

    const headingEl = deepest[0];
    let cur = headingEl;
    let steps = 0;
    while (cur.parentElement && cur.parentElement !== panel && steps < 4) {
      const parent = cur.parentElement;
      if (hasNonRecipeSectionContent(parent)) break;
      cur = parent;
      steps += 1;
    }

    const hideEls = [cur];

    // 見出しヘッダー自体にレシピ本体が含まれていないフラット構造でも、直後の兄弟要素群をまとめて回収する
    function hasBodyContent(root) {
      const nonHeadingText = (root.textContent || "").replace(/\s+/g, " ").trim();
      const headText = (headingEl.textContent || "").replace(/\s+/g, " ").trim();
      if (nonHeadingText.length > headText.length + 18) return true;
      if (root.querySelector("article, ul, ol, [data-recipe-id], [data-recipe]")) return true;
      return /該当|ありません|未登録|登録されて/.test(nonHeadingText);
    }

    if (!hasBodyContent(cur)) {
      let next = cur.nextElementSibling;
      let hop = 0;
      while (next && hop < 5) {
        if (next.matches("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-advice]")) break;
        if (hasNonRecipeSectionContent(next)) break;
        const nt = (next.textContent || "").replace(/\s+/g, " ").trim();
        if (!nt) {
          next = next.nextElementSibling;
          hop += 1;
          continue;
        }
        hideEls.push(next);
        if (hasBodyContent(next) && /grid|flex|space-y|rounded|border/.test(next.className || "")) break;
        next = next.nextElementSibling;
        hop += 1;
      }
    }

    const rawClickables = [];
    const seen = new Set();
    hideEls.forEach((root) => {
      root.querySelectorAll('button, a, [onclick], [role="button"], .cursor-pointer, [data-recipe-id], [data-recipe]').forEach((el) => {
        if (el.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel]")) return;
        if (seen.has(el)) return;
        seen.add(el);
        rawClickables.push(el);
      });
    });

    const singleClickables = rawClickables.filter((el) => {
      const tag = el.tagName;
      if (tag === "BUTTON" || tag === "A") return true;
      const innerControls = el.querySelectorAll("button, a, [onclick]").length;
      return innerControls < 2;
    });
    const topClickables = singleClickables.filter(
      (el) => !singleClickables.some((other) => other !== el && other.contains(el))
    );

    const recipes = [];
    let actionEl = null;
    let actionLabel = "";

    topClickables.forEach((el) => {
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!t || t.length > 240) return;
      if (!actionEl && t.length <= 24 && RECIPE_ACTION_RE.test(t)) {
        actionEl = el;
        actionLabel = t.replace(/[›»→↗]+$/g, "").trim();
        return;
      }
      const data = extractRecipeCardData(el);
      if (data && !recipes.some((r) => isSameRecipeTitle(r.title, data.title))) {
        recipes.push(data);
      }
    });

    // クリック要素として拾えなかった場合、カード風の要素からフォールバック抽出
    if (recipes.length === 0) {
      const cardRoots = [];
      hideEls.forEach((root) => {
        if (root === headingEl) return;
        root.querySelectorAll("article, li, [class*='rounded']").forEach((el) => {
          if (el.tagName === "SPAN") return;
          if (el.contains(headingEl)) return;
          if (actionEl && (el === actionEl || el.contains(actionEl))) return;
          const t = (el.textContent || "").replace(/\s+/g, " ").trim();
          if (t.length < 4 || t.length > 200) return;
          if (/該当|ありません|未登録|登録されて|見つかりません/.test(t)) return;
          if (!el.querySelector("h3, h4, h5, strong, .font-bold, .font-semibold") && t.length < 10) return;
          cardRoots.push(el);
        });
      });
      const leafCards = cardRoots.filter(
        (el) => !cardRoots.some((other) => other !== el && el.contains(other))
      );
      leafCards.forEach((el) => {
        const data = extractRecipeCardData(el);
        if (data && !recipes.some((r) => isSameRecipeTitle(r.title, data.title))) {
          recipes.push(data);
        }
      });
    }

    return {
      els: hideEls,
      anchor: hideEls[0],
      recipes: recipes,
      actionEl: actionEl,
      actionLabel: actionLabel
    };
  }

  function formatTipBody(text) {
    const cleaned = String(text || "").trim();
    if (!cleaned) return "";
    const parts = cleaned
      .split(/(?<=。)/)
      .map((s) => s.replace(/^[・\-•]\s*/, "").trim())
      .filter((s) => s.length > 0);
    if (parts.length <= 1) {
      return '<p style="margin:6px 0 0;font-size:12.5px;line-height:1.68;color:#1A211E;">' + escapeHtml(cleaned) + "</p>";
    }
    return (
      '<ul style="margin:6px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px;">' +
      parts
        .map(
          (s) =>
            '<li style="position:relative;padding-left:12px;font-size:12.5px;line-height:1.62;color:#1A211E;"><span style="position:absolute;left:0;top:0;opacity:0.55;">・</span>' +
            escapeHtml(s) +
            "</li>"
        )
        .join("") +
      "</ul>"
    );
  }

  function findGridRecipeClickTarget(title) {
    const grid = document.getElementById("recipes-grid");
    if (!grid) return null;
    for (const card of grid.querySelectorAll(":scope > *")) {
      const titleEl = card.querySelector("h3, h4");
      if (!titleEl) continue;
      if (isSameRecipeTitle(titleEl.textContent, title)) {
        return card.querySelector("button, a") || card;
      }
    }
    return null;
  }

  function collectAppRecipes(lookupKey) {
    const grid = document.getElementById("recipes-grid");
    if (!grid) return [];
    const found = [];
    grid.querySelectorAll(":scope > *").forEach((card) => {
      const titleEl = card.querySelector("h3, h4");
      if (!titleEl) return;
      const title = (titleEl.textContent || "").trim();
      if (!title || title.length > 36) return;
      let matched = false;
      card.querySelectorAll("span").forEach((sp) => {
        if (normalizeLookupKey(sp.textContent) === lookupKey) {
          matched = true;
        }
      });
      if (matched && !found.some((r) => isSameRecipeTitle(r.title, title))) {
        const clickTarget = card.querySelector("button, a") || card;
        found.push({ title: title, note: "アプリ内のレシピ提案に掲載", clickEl: clickTarget });
      }
    });
    return found;
  }

  function getMergedRecipes(rawName, nativeInfo) {
    const key = normalizeLookupKey(rawName);
    const shortKey = key.replace(/[（(].*$/, "").trim();
    const curated = RECIPE_DICT[key] || RECIPE_DICT[shortKey] || [];
    const items = [];

    function findCuratedNote(title) {
      const hit = curated.find((pair) => isSameRecipeTitle(pair[0], title));
      return hit ? hit[1] : "";
    }

    // 1. 元の「この食材を使ったレシピ提案」にある詳細レシピを最優先で先頭に統合
    if (nativeInfo && nativeInfo.recipes.length > 0) {
      nativeInfo.recipes.forEach((nr) => {
        items.push({
          title: nr.title,
          note: nr.note || findCuratedNote(nr.title) || "詳しい材料・作り方を見る",
          clickEl: nr.clickEl,
          hasDetail: true
        });
      });
    }

    // 2. #recipes-grid 側で見つかり、まだ入っていない詳細レシピを追加
    collectAppRecipes(key).forEach((ar) => {
      if (!items.some((x) => isSameRecipeTitle(x.title, ar.title))) {
        items.push({
          title: ar.title,
          note: findCuratedNote(ar.title) || ar.note,
          clickEl: ar.clickEl,
          hasDetail: Boolean(ar.clickEl)
        });
      }
    });

    // 3. 定番おすすめレシピ辞書（上で重複していないものだけ追加）
    curated.forEach((pair) => {
      if (!items.some((x) => isSameRecipeTitle(x.title, pair[0]))) {
        items.push({
          title: pair[0],
          note: pair[1],
          clickEl: null,
          hasDetail: false
        });
      }
    });

    if (items.length > 0) {
      return {
        heading: "おすすめレシピ",
        items: items,
        actionEl: nativeInfo ? nativeInfo.actionEl : null,
        actionLabel: nativeInfo ? nativeInfo.actionLabel : ""
      };
    }

    const cat = guessCategory(key);
    const fallback = FALLBACK_COOKING[cat] || FALLBACK_COOKING.veg;
    return {
      heading: "おすすめの食べ方",
      items: fallback.map((pair) => ({ title: pair[0], note: pair[1], clickEl: null, hasDetail: false })),
      actionEl: nativeInfo ? nativeInfo.actionEl : null,
      actionLabel: nativeInfo ? nativeInfo.actionLabel : ""
    };
  }

  function buildTipCard(kind, title, bodyText) {
    const isSelect = kind === "select";
    const bg = isSelect ? "#F3F8F5" : "#FBF7EF";
    const border = isSelect ? "#D5E4DA" : "#E7DCC6";
    const accent = isSelect ? "#2F7A57" : "#B57F2A";
    const titleColor = isSelect ? "#235C41" : "#8A5F1A";
    const iconSvg = isSelect
      ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="' + accent + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
      : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="' + accent + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 2v20M4.93 4.93l14.14 14.14M2 12h20M4.93 19.07 19.07 4.93"/></svg>';

    return (
      '<div style="background:' + bg + ";border:1px solid " + border + ";border-left:3.5px solid " + accent + ';border-radius:10px;padding:11px 13px;">' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          iconSvg +
          '<span style="font-size:12px;font-weight:700;color:' + titleColor + ';letter-spacing:0.02em;">' + escapeHtml(title) + "</span>" +
        "</div>" +
        formatTipBody(bodyText) +
      "</div>"
    );
  }

  function buildRecipeCard(recipeData, sig, extraTopMargin) {
    const card = document.createElement("div");
    card.setAttribute("data-shunka-recipe-panel", "1");
    card.setAttribute("data-shunka-key", sig);
    card.style.cssText =
      "background:#FCF5F2;border:1px solid #ECDAD2;border-left:3.5px solid #C46243;border-radius:10px;padding:11px 13px;" +
      (extraTopMargin ? "margin-top:12px;" : "");

    const hasAnyDetail = recipeData.items.some((item) => item.hasDetail);

    const header = document.createElement("div");
    header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;";
    header.innerHTML =
      '<div style="display:flex;align-items:center;gap:6px;">' +
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C46243" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M4 11h16v4a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6v-4Z"/><path d="M2 11h20"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>' +
        '<span style="font-size:12px;font-weight:700;color:#994429;letter-spacing:0.02em;">' + escapeHtml(recipeData.heading) + "</span>" +
      "</div>" +
      (hasAnyDetail
        ? '<span style="font-size:10px;color:#994429;opacity:0.85;">「詳細レシピ」はタップで開閉</span>'
        : "");
    card.appendChild(header);

    const list = document.createElement("div");
    list.style.cssText = "display:flex;flex-direction:column;gap:6px;margin-top:8px;";

    recipeData.items.forEach((item) => {
      if (item.hasDetail && item.clickEl) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.style.cssText =
          "width:100%;text-align:left;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;" +
          "background:#FFFFFF;border:1px solid #E8CFC4;border-radius:8px;padding:8px 10px;appearance:none;-webkit-appearance:none;";
        btn.innerHTML =
          '<div style="min-width:0;flex:1;">' +
            '<div style="font-size:12.5px;font-weight:700;color:#1A211E;line-height:1.4;">' + escapeHtml(item.title) + "</div>" +
            '<div style="font-size:11px;color:#626B66;line-height:1.45;margin-top:2px;">' + escapeHtml(item.note) + "</div>" +
          "</div>" +
          '<span style="flex-shrink:0;white-space:nowrap;font-size:10.5px;font-weight:700;color:#994429;background:#F8E7E0;border:1px solid #EBCFC3;border-radius:999px;padding:3px 8px;">詳細レシピ ›</span>';
        btn.addEventListener("click", function () {
          try {
            const target = document.contains(item.clickEl)
              ? item.clickEl
              : findGridRecipeClickTarget(item.title);
            if (target) target.click();
          } catch (e) {}
        });
        list.appendChild(btn);
      } else {
        const row = document.createElement("div");
        row.style.cssText = "background:#FFFFFF;border:1px solid #F0E3DC;border-radius:8px;padding:7px 10px;";
        row.innerHTML =
          '<div style="font-size:12.5px;font-weight:700;color:#1A211E;line-height:1.4;">' + escapeHtml(item.title) + "</div>" +
          '<div style="font-size:11px;color:#626B66;line-height:1.45;margin-top:2px;">' + escapeHtml(item.note) + "</div>";
        list.appendChild(row);
      }
    });

    card.appendChild(list);

    if (recipeData.actionEl && recipeData.actionLabel) {
      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.style.cssText =
        "width:100%;margin-top:8px;padding:6px 10px;border-radius:8px;border:1px dashed #DFC2B5;background:transparent;" +
        "font-size:11px;font-weight:700;color:#994429;cursor:pointer;text-align:center;";
      actionBtn.textContent = recipeData.actionLabel + " ›";
      actionBtn.addEventListener("click", function () {
        try {
          recipeData.actionEl.click();
        } catch (e) {}
      });
      card.appendChild(actionBtn);
    }

    return card;
  }

  function shouldPlaceRecipeOutside(anchorParent, panel) {
    if (!anchorParent || anchorParent === panel || !panel.contains(anchorParent)) return false;
    const grand = anchorParent.parentElement;
    if (!grand || !panel.contains(grand)) return false;
    try {
      const cs = window.getComputedStyle(grand);
      if (cs.display === "flex" && !cs.flexDirection.startsWith("column")) return false;
      if (cs.display === "grid") {
        const cols = cs.gridTemplateColumns.split(" ").filter(Boolean);
        if (cols.length > 1) return false;
      }
    } catch (e) {}

    const headings = anchorParent.querySelectorAll("h3, h4, div, p, span");
    for (const h of headings) {
      if (h.closest("[data-shunka-tips-panel], [data-shunka-recipe-panel], [data-shunka-orig-recipes]")) continue;
      if (h.dataset.shunkaOrigAdvice === "1") continue;
      if (h.children.length > 2) continue;
      const t = (h.textContent || "").trim();
      if (t.length > 0 && t.length <= 24 && /目利き/.test(t) && /保存/.test(t)) {
        return true;
      }
    }
    return false;
  }

  function patchDetailTipsAndRecipes(panel, name) {
    if (!panel || !name) return;
    const info = extractAdviceInfo(panel);
    const nativeInfo = extractNativeRecipeSection(panel);
    const nativeSig = nativeInfo
      ? nativeInfo.recipes.map((r) => r.title).join(",") + "|" + (nativeInfo.actionLabel || "")
      : "__no_native__";
    const sig = name + "|" + (info ? info.raw : "__no_advice__") + "|" + nativeSig;

    const existingTips = panel.querySelector("[data-shunka-tips-panel='1']");
    const existingRecipe = panel.querySelector("[data-shunka-recipe-panel='1']");
    if (
      (info && existingTips && existingTips.dataset.shunkaKey === sig && existingRecipe && existingRecipe.dataset.shunkaKey === sig) ||
      (!info && !existingTips && existingRecipe && existingRecipe.dataset.shunkaKey === sig)
    ) {
      return;
    }

    // 差し替え前に前回の追加要素と非表示状態をリセット
    panel.querySelectorAll("[data-shunka-tips-panel='1'], [data-shunka-recipe-panel='1']").forEach((el) => el.remove());
    panel.querySelectorAll("[data-shunka-orig-advice='1']").forEach((el) => {
      el.style.display = "";
      delete el.dataset.shunkaOrigAdvice;
    });
    panel.querySelectorAll("[data-shunka-orig-recipes='1']").forEach((el) => {
      el.style.display = "";
      delete el.dataset.shunkaOrigRecipes;
    });

    // 元の「この食材を使ったレシピ提案」枠を統合先へ集約するため非表示にする
    if (nativeInfo) {
      nativeInfo.els.forEach((el) => {
        el.style.display = "none";
        el.dataset.shunkaOrigRecipes = "1";
      });
    }

    const recipeData = getMergedRecipes(name, nativeInfo);

    if (info) {
      info.els.forEach((el) => {
        el.style.display = "none";
        el.dataset.shunkaOrigAdvice = "1";
      });

      const wrapper = document.createElement("div");
      wrapper.setAttribute("data-shunka-tips-panel", "1");
      wrapper.setAttribute("data-shunka-key", sig);
      wrapper.style.cssText = "display:flex;flex-direction:column;gap:10px;margin-top:8px;";
      wrapper.innerHTML =
        buildTipCard("select", "目利きのコツ", info.select) +
        buildTipCard("store", "保存のコツ", info.store);

      info.anchor.insertAdjacentElement("afterend", wrapper);

      const parentBox = info.anchor.parentElement;
      if (shouldPlaceRecipeOutside(parentBox, panel)) {
        const recipeCard = buildRecipeCard(recipeData, sig, true);
        parentBox.insertAdjacentElement("afterend", recipeCard);
      } else {
        const recipeCard = buildRecipeCard(recipeData, sig, false);
        wrapper.appendChild(recipeCard);
      }
    } else if (nativeInfo) {
      const recipeCard = buildRecipeCard(recipeData, sig, true);
      nativeInfo.anchor.insertAdjacentElement("afterend", recipeCard);
    } else if ((panel.textContent || "").trim().length > 20) {
      const recipeCard = buildRecipeCard(recipeData, sig, true);
      panel.appendChild(recipeCard);
    }
  }

  function patchAll() {
    // 0. 冒頭の市況概況カード内に「前日比・前週比」の説明を追加
    const topicEl = document.getElementById("summary-topic-text");
    if (topicEl && topicEl.parentElement && !document.getElementById("shunka-heinen-note")) {
      const note = document.createElement("p");
      note.id = "shunka-heinen-note";
      note.className = "border-t border-hairline/70 pt-2 mt-0.5 text-[11px] leading-relaxed text-ink-sub";
      note.innerHTML = '<span class="font-semibold text-ink">比較基準：</span>当サイトで記録した市場卸値の実測値から、直近の開場日（<span class="font-semibold text-ink">前日比</span>）と約1週間前（<span class="font-semibold text-ink">前週比</span>）と比べています。比較元の履歴がそろうまでは「準備中」と表示します。';
      topicEl.insertAdjacentElement("afterend", note);
    }

    // 1. 「平年比」などの文言を「前週比」へ一括置換
    replaceWordings();

    // 2. 検索欄とスコープボタンの表記調整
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

    // 3. 相場ボードの一覧カード
    document.querySelectorAll("article").forEach((card) => {
      const h3 = card.querySelector("h3");
      if (!h3) return;
      let name = (h3.textContent || "").trim();
      if (ONION_RE.test(name)) {
        applyOnionVisual(card);
      }
      if (name === "寒ぶり") {
        h3.textContent = "ぶり";
        name = "ぶり";
      }
      patchComparisonBadges(card, name);
    });

    // 4. トップの「本日の最注目 買いどき食材」カード
    const bestCard = document.getElementById("summary-best-card");
    const bestName = document.getElementById("summary-best-name");
    if (bestCard && bestName) {
      let bTxt = (bestName.textContent || "").trim();
      if (ONION_RE.test(bTxt)) {
        applyOnionVisual(bestCard);
      }
      if (bTxt.startsWith("寒ぶり")) {
        bTxt = bTxt.replace(/^寒ぶり/, "ぶり");
        bestName.textContent = bTxt;
      }
      const cleanBest = bTxt.replace(/[（(].*$/, "").trim();
      patchComparisonBadges(bestCard, cleanBest);
    }

    // 5. 詳細モーダル・PC詳細パネル（目利き・保存の別枠化 ＆ レシピ提案の統合）
    ["detail-modal-body", "desktop-inspector-body"].forEach((id) => {
      const panel = document.getElementById(id);
      if (!panel) return;
      const h2 = panel.querySelector("h2");
      if (!h2) return;
      let name = (h2.textContent || "").trim();
      if (ONION_RE.test(name)) {
        applyOnionVisual(panel);
      }
      if (name === "寒ぶり") {
        h2.textContent = "ぶり";
        name = "ぶり";
      }
      patchComparisonBadges(panel, name);
      patchDetailTipsAndRecipes(panel, name);
    });

    // 6. 買い物・仕入れメモ内の行
    const memoBody = document.getElementById("memo-list-body");
    if (memoBody) {
      memoBody.querySelectorAll(":scope > div").forEach((row) => {
        const titleEl = row.querySelector(".font-bold.text-ink");
        if (!titleEl) return;
        let name = (titleEl.textContent || "").trim();
        if (ONION_RE.test(name)) {
          applyOnionVisual(row);
        }
        if (name === "寒ぶり") {
          titleEl.textContent = "ぶり";
          name = "ぶり";
        }
        patchComparisonBadges(row, name);
      });
    }

    // 7. レシピ画面の食材バッジ表記統一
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

  let isPatching = false;
  const observer = new MutationObserver(runPatch);

  function runPatch() {
    if (isPatching) return;
    isPatching = true;
    observer.disconnect();
    try {
      patchAll();
    } finally {
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
      isPatching = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runPatch);
  } else {
    runPatch();
  }
})();
