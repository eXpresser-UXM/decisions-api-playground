// 選択肢や問いが多い場合の耐久テスト用サンプル。
// - 都道府県あてクイズ（Choice・47択）
// - 本のジャンル（Choice・100択）と、同じ内容の2段階版（大分類＋大分類ごとの小分類を1回のリクエストで聞く）
// - 問い合わせのタグ付け（Noul・100問）
// 上限：Jev は Choice 1問あたり255択・1リクエスト64,000トークンまで（https://docs.typesafe.ai/api, /models）。
// Decisions API は公式ドキュメントに選択肢数・問い数の上限の記載がない（2026-10-13 確認）。超えた場合は API のエラーをそのまま表示する。
// 文章はすべて架空のもの
import type { SampleDefinition } from './samples'
import type { Question } from './types'

// ---- 都道府県あてクイズ ----
const PREFECTURE_NAMES = [
  ['北海道', 'Hokkaido'],
  ['青森県', 'Aomori'],
  ['岩手県', 'Iwate'],
  ['宮城県', 'Miyagi'],
  ['秋田県', 'Akita'],
  ['山形県', 'Yamagata'],
  ['福島県', 'Fukushima'],
  ['茨城県', 'Ibaraki'],
  ['栃木県', 'Tochigi'],
  ['群馬県', 'Gunma'],
  ['埼玉県', 'Saitama'],
  ['千葉県', 'Chiba'],
  ['東京都', 'Tokyo'],
  ['神奈川県', 'Kanagawa'],
  ['新潟県', 'Niigata'],
  ['富山県', 'Toyama'],
  ['石川県', 'Ishikawa'],
  ['福井県', 'Fukui'],
  ['山梨県', 'Yamanashi'],
  ['長野県', 'Nagano'],
  ['岐阜県', 'Gifu'],
  ['静岡県', 'Shizuoka'],
  ['愛知県', 'Aichi'],
  ['三重県', 'Mie'],
  ['滋賀県', 'Shiga'],
  ['京都府', 'Kyoto'],
  ['大阪府', 'Osaka'],
  ['兵庫県', 'Hyogo'],
  ['奈良県', 'Nara'],
  ['和歌山県', 'Wakayama'],
  ['鳥取県', 'Tottori'],
  ['島根県', 'Shimane'],
  ['岡山県', 'Okayama'],
  ['広島県', 'Hiroshima'],
  ['山口県', 'Yamaguchi'],
  ['徳島県', 'Tokushima'],
  ['香川県', 'Kagawa'],
  ['愛媛県', 'Ehime'],
  ['高知県', 'Kochi'],
  ['福岡県', 'Fukuoka'],
  ['佐賀県', 'Saga'],
  ['長崎県', 'Nagasaki'],
  ['熊本県', 'Kumamoto'],
  ['大分県', 'Oita'],
  ['宮崎県', 'Miyazaki'],
  ['鹿児島県', 'Kagoshima'],
  ['沖縄県', 'Okinawa'],
] as const
const PREFECTURES = PREFECTURE_NAMES.map(([ja]) => ja)

export const US_STATES =
  'Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming'.split(',')

// ---- 都道府県＋地域あてクイズ（細かい版）----
// 滋賀県は県の公式ページ（https://www.pref.shiga.lg.jp/iju/18431.html）の4地域。
// ほかの都道府県は一般的によく使われる地域の分け方をこのアプリでまとめたもので、県の公式の区分とは異なる場合がある。
// 説明には主な市町村を入れる（地域名だけでは判断しにくいため）
const REGIONS: Record<string, [region: string, places: string, english: string][]> = {
  北海道: [['道央', '札幌市・小樽市・千歳市・苫小牧市', 'Central Hokkaido'], ['道南', '函館市・北斗市・松前町', 'Southern Hokkaido'], ['道北', '旭川市・稚内市・名寄市・富良野市', 'Northern Hokkaido'], ['道東', '釧路市・帯広市・北見市・根室市・網走市', 'Eastern Hokkaido']],
  青森県: [['津軽', '青森市・弘前市・五所川原市・黒石市', 'Tsugaru'], ['南部', '八戸市・十和田市・三沢市', 'Nanbu'], ['下北', 'むつ市・大間町', 'Shimokita']],
  岩手県: [['県央', '盛岡市・滝沢市・雫石町', 'Central Iwate'], ['県南', '一関市・奥州市・北上市・花巻市', 'Southern Iwate'], ['沿岸', '宮古市・釜石市・大船渡市・陸前高田市', 'Iwate Coast'], ['県北', '二戸市・久慈市', 'Northern Iwate']],
  宮城県: [['仙台圏', '仙台市・名取市・多賀城市・塩竈市', 'Sendai Area'], ['県北', '大崎市・栗原市・登米市', 'Northern Miyagi'], ['県南', '白石市・角田市・岩沼市・蔵王町', 'Southern Miyagi'], ['三陸沿岸', '石巻市・気仙沼市・南三陸町', 'Sanriku Coast']],
  秋田県: [['県北', '大館市・能代市・鹿角市・北秋田市', 'Northern Akita'], ['中央', '秋田市・男鹿市・由利本荘市・潟上市', 'Central Akita'], ['県南', '横手市・湯沢市・大仙市', 'Southern Akita']],
  山形県: [['村山', '山形市・天童市・寒河江市・上山市', 'Murayama'], ['最上', '新庄市・最上町', 'Mogami'], ['置賜', '米沢市・南陽市・長井市', 'Okitama'], ['庄内', '鶴岡市・酒田市', 'Shonai']],
  福島県: [['中通り', '福島市・郡山市・白河市・二本松市', 'Nakadōri'], ['浜通り', 'いわき市・相馬市・南相馬市', 'Hamadōri'], ['会津', '会津若松市・喜多方市・南会津町', 'Aizu']],
  茨城県: [['県北', '日立市・常陸太田市・北茨城市・高萩市', 'Northern Ibaraki'], ['県央', '水戸市・笠間市・ひたちなか市', 'Central Ibaraki'], ['鹿行', '鹿嶋市・神栖市・行方市・潮来市', 'Rokkō'], ['県南', 'つくば市・土浦市・取手市・牛久市', 'Southern Ibaraki'], ['県西', '古河市・筑西市・結城市・下妻市', 'Western Ibaraki']],
  栃木県: [['県北', '那須塩原市・大田原市・日光市・那須町', 'Northern Tochigi'], ['県央', '宇都宮市・鹿沼市・さくら市', 'Central Tochigi'], ['県南', '小山市・栃木市・足利市・佐野市', 'Southern Tochigi']],
  群馬県: [['中毛', '前橋市・伊勢崎市', 'Chūmō'], ['西毛', '高崎市・富岡市・藤岡市・安中市', 'Seimō'], ['北毛', '沼田市・渋川市・草津町・みなかみ町', 'Hokumō'], ['東毛', '太田市・桐生市・館林市・みどり市', 'Tōmō']],
  埼玉県: [['南部', 'さいたま市・川口市・戸田市・蕨市', 'Southern Saitama'], ['西部', '所沢市・川越市・入間市・飯能市', 'Western Saitama'], ['東部', '越谷市・春日部市・草加市・三郷市', 'Eastern Saitama'], ['北部', '熊谷市・深谷市・本庄市・行田市', 'Northern Saitama'], ['秩父', '秩父市・長瀞町', 'Chichibu']],
  千葉県: [['千葉市周辺', '千葉市・市原市・四街道市', 'Chiba City Area'], ['東葛・葛南', '船橋市・市川市・松戸市・柏市・浦安市', 'Tōkatsu and Katsunan'], ['北総', '成田市・佐倉市・印西市・香取市・銚子市', 'Hokusō'], ['九十九里', '東金市・茂原市・旭市・大網白里市', 'Kujūkuri'], ['房総南部', '木更津市・館山市・鴨川市・勝浦市', 'Southern Bōsō']],
  東京都: [['23区', '新宿区・渋谷区・千代田区・世田谷区', 'Tokyo 23 Wards'], ['多摩', '八王子市・立川市・町田市・武蔵野市', 'Tama'], ['島しょ', '伊豆諸島・小笠原諸島', 'Tokyo Islands']],
  神奈川県: [['横浜・川崎', '横浜市・川崎市', 'Yokohama and Kawasaki'], ['湘南', '藤沢市・茅ヶ崎市・平塚市・鎌倉市', 'Shōnan'], ['三浦半島', '横須賀市・三浦市・逗子市・葉山町', 'Miura Peninsula'], ['県央・相模原', '相模原市・厚木市・海老名市・大和市', 'Central Kanagawa and Sagamihara'], ['県西', '小田原市・箱根町・南足柄市', 'Western Kanagawa']],
  新潟県: [['下越', '新潟市・新発田市・村上市', 'Kaetsu'], ['中越', '長岡市・三条市・柏崎市・魚沼市', 'Chūetsu'], ['上越', '上越市・糸魚川市・妙高市', 'Jōetsu'], ['佐渡', '佐渡市', 'Sado']],
  富山県: [['呉東', '富山市・魚津市・黒部市・滑川市', 'Gotō'], ['呉西', '高岡市・射水市・砺波市・氷見市', 'Gosei']],
  石川県: [['加賀', '金沢市・小松市・加賀市・白山市', 'Kaga'], ['能登', '七尾市・輪島市・珠洲市・羽咋市', 'Noto']],
  福井県: [['嶺北', '福井市・坂井市・鯖江市・越前市・大野市', 'Reihoku'], ['嶺南', '敦賀市・小浜市・若狭町', 'Reinan']],
  山梨県: [['国中', '甲府市・甲斐市・笛吹市・南アルプス市', 'Kuninaka'], ['郡内', '富士吉田市・大月市・都留市・富士河口湖町', 'Gunnai']],
  長野県: [['北信', '長野市・中野市・飯山市', 'Hokushin'], ['東信', '上田市・佐久市・小諸市・軽井沢町', 'Tōshin'], ['中信', '松本市・安曇野市・大町市・木曽町', 'Chūshin'], ['南信', '諏訪市・伊那市・飯田市・駒ヶ根市', 'Nanshin']],
  岐阜県: [['岐阜', '岐阜市・各務原市・羽島市', 'Gifu'], ['西濃', '大垣市・海津市・揖斐川町', 'Seinō'], ['中濃', '関市・美濃加茂市・可児市・郡上市', 'Chūnō'], ['東濃', '多治見市・土岐市・中津川市・恵那市', 'Tōnō'], ['飛騨', '高山市・飛騨市・下呂市・白川村', 'Hida']],
  静岡県: [['伊豆', '伊東市・熱海市・下田市・伊豆の国市', 'Izu'], ['東部', '沼津市・富士市・三島市・御殿場市', 'Eastern Shizuoka'], ['中部', '静岡市・焼津市・藤枝市・島田市', 'Central Shizuoka'], ['西部', '浜松市・磐田市・掛川市・袋井市', 'Western Shizuoka']],
  愛知県: [['尾張', '名古屋市・一宮市・春日井市・瀬戸市', 'Owari'], ['西三河', '豊田市・岡崎市・安城市・刈谷市', 'Western Mikawa'], ['東三河', '豊橋市・豊川市・蒲郡市・新城市', 'Eastern Mikawa']],
  三重県: [['北勢', '四日市市・桑名市・鈴鹿市・亀山市', 'Hokusei'], ['中勢・南勢', '津市・松阪市', 'Chūsei and Nansei'], ['伊賀', '伊賀市・名張市', 'Iga'], ['伊勢志摩', '伊勢市・鳥羽市・志摩市', 'Ise-Shima'], ['東紀州', '尾鷲市・熊野市', 'Higashi-Kishū']],
  滋賀県: [['湖南', '大津市・草津市・守山市・栗東市・甲賀市・野洲市・湖南市', 'Konan'], ['湖東', '彦根市・近江八幡市・東近江市・日野町・竜王町・愛荘町・豊郷町・甲良町・多賀町', 'Kotō'], ['湖北', '長浜市・米原市', 'Kohoku'], ['湖西', '高島市', 'Kosei']],
  京都府: [['京都市', '京都市', 'Kyoto City'], ['山城', '宇治市・城陽市・京田辺市・木津川市', 'Yamashiro'], ['南丹・中丹', '亀岡市・南丹市・福知山市・舞鶴市・綾部市', 'Nantan and Chūtan'], ['丹後', '京丹後市・宮津市・与謝野町・伊根町', 'Tango']],
  大阪府: [['大阪市', '大阪市', 'Osaka City'], ['北摂', '豊中市・吹田市・高槻市・茨木市・箕面市', 'Hokusetsu'], ['河内', '東大阪市・八尾市・枚方市・寝屋川市', 'Kawachi'], ['泉州', '堺市・岸和田市・和泉市・泉佐野市', 'Senshū']],
  兵庫県: [['神戸', '神戸市', 'Kobe'], ['阪神', '尼崎市・西宮市・芦屋市・宝塚市・伊丹市', 'Hanshin'], ['播磨', '姫路市・明石市・加古川市・赤穂市', 'Harima'], ['但馬', '豊岡市・養父市・朝来市・香美町', 'Tajima'], ['丹波', '丹波篠山市・丹波市', 'Tamba'], ['淡路', '洲本市・淡路市・南あわじ市', 'Awaji']],
  奈良県: [['北部', '奈良市・生駒市・大和郡山市・天理市', 'Northern Nara'], ['中部', '橿原市・桜井市・大和高田市・葛城市', 'Central Nara'], ['南部', '五條市・吉野町・十津川村', 'Southern Nara']],
  和歌山県: [['紀北', '和歌山市・海南市・橋本市・岩出市・紀の川市', 'Kihoku'], ['紀中', '有田市・御坊市・湯浅町', 'Kichū'], ['紀南', '田辺市・白浜町・新宮市・串本町', 'Kinan']],
  鳥取県: [['東部', '鳥取市・岩美町・八頭町', 'Eastern Tottori'], ['中部', '倉吉市・湯梨浜町・琴浦町・三朝町', 'Central Tottori'], ['西部', '米子市・境港市・大山町', 'Western Tottori']],
  島根県: [['出雲', '松江市・出雲市・安来市・雲南市', 'Izumo'], ['石見', '浜田市・益田市・大田市・津和野町', 'Iwami'], ['隠岐', '隠岐の島町・海士町・西ノ島町', 'Oki']],
  岡山県: [['岡山・備前', '岡山市・備前市・瀬戸内市・赤磐市', 'Okayama and Bizen'], ['倉敷・備中南部', '倉敷市・笠岡市・井原市・総社市', 'Kurashiki and Southern Bitchū'], ['備北', '高梁市・新見市', 'Bihoku'], ['美作', '津山市・美作市・真庭市', 'Mimasaka']],
  広島県: [['広島', '広島市・廿日市市・大竹市', 'Hiroshima'], ['呉・東広島', '呉市・東広島市・竹原市・江田島市', 'Kure and Higashihiroshima'], ['備後', '福山市・尾道市・三原市・府中市', 'Bingo'], ['県北', '三次市・庄原市・安芸高田市・北広島町', 'Northern Hiroshima']],
  山口県: [['東部', '岩国市・柳井市・周南市・下松市・光市', 'Eastern Yamaguchi'], ['中部', '山口市・防府市', 'Central Yamaguchi'], ['西部', '下関市・宇部市・山陽小野田市', 'Western Yamaguchi'], ['北部', '萩市・長門市', 'Northern Yamaguchi']],
  徳島県: [['東部', '徳島市・鳴門市・小松島市・吉野川市', 'Eastern Tokushima'], ['南部', '阿南市・美波町・海陽町', 'Southern Tokushima'], ['西部', '美馬市・三好市・つるぎ町', 'Western Tokushima']],
  香川県: [['高松', '高松市・三木町', 'Takamatsu'], ['東讃', 'さぬき市・東かがわ市', 'Tōsan'], ['中讃', '丸亀市・坂出市・善通寺市・琴平町', 'Chūsan'], ['西讃', '観音寺市・三豊市', 'Seisan'], ['小豆', '小豆島町・土庄町', 'Shōzu']],
  愛媛県: [['東予', '今治市・新居浜市・西条市・四国中央市', 'Tōyo'], ['中予', '松山市・伊予市・東温市', 'Chūyo'], ['南予', '宇和島市・八幡浜市・大洲市・西予市', 'Nan’yo']],
  高知県: [['東部', '室戸市・安芸市・東洋町', 'Eastern Kochi'], ['中部', '高知市・南国市・香美市・土佐市', 'Central Kochi'], ['西部', '四万十市・宿毛市・土佐清水市', 'Western Kochi']],
  福岡県: [['福岡', '福岡市・糸島市・春日市・宗像市', 'Fukuoka'], ['北九州', '北九州市・行橋市・中間市', 'Kitakyūshū'], ['筑後', '久留米市・大牟田市・柳川市・八女市', 'Chikugo'], ['筑豊', '飯塚市・田川市・直方市・嘉麻市', 'Chikuhō']],
  佐賀県: [['佐賀・中部', '佐賀市・小城市・神埼市・多久市', 'Saga and Central Saga'], ['東部', '鳥栖市・基山町', 'Eastern Saga'], ['北部', '唐津市・伊万里市・玄海町', 'Northern Saga'], ['西部・南部', '武雄市・鹿島市・嬉野市・有田町', 'Western and Southern Saga']],
  長崎県: [['長崎', '長崎市・西海市・長与町', 'Nagasaki'], ['県央', '諫早市・大村市', 'Central Nagasaki'], ['県北', '佐世保市・平戸市・松浦市', 'Northern Nagasaki'], ['島原半島', '島原市・雲仙市・南島原市', 'Shimabara Peninsula'], ['離島', '五島市・対馬市・壱岐市', 'Outlying Islands']],
  熊本県: [['熊本', '熊本市・合志市・菊陽町・宇土市', 'Kumamoto'], ['県北', '荒尾市・玉名市・山鹿市・菊池市', 'Northern Kumamoto'], ['阿蘇', '阿蘇市・南阿蘇村・小国町', 'Aso'], ['県南', '八代市・人吉市・水俣市', 'Southern Kumamoto'], ['天草', '天草市・上天草市', 'Amakusa']],
  大分県: [['中部', '大分市・別府市・由布市・臼杵市', 'Central Oita'], ['北部', '中津市・宇佐市・豊後高田市', 'Northern Oita'], ['西部', '日田市・九重町・玖珠町', 'Western Oita'], ['南部', '佐伯市', 'Southern Oita'], ['豊肥', '竹田市・豊後大野市', 'Hōhi']],
  宮崎県: [['宮崎', '宮崎市・国富町・綾町', 'Miyazaki'], ['県北', '延岡市・日向市・高千穂町', 'Northern Miyazaki'], ['県西', '都城市・小林市・えびの市', 'Western Miyazaki'], ['県南', '日南市・串間市', 'Southern Miyazaki'], ['西都・児湯', '西都市・高鍋町・新富町', 'Saito and Koyu']],
  鹿児島県: [['鹿児島', '鹿児島市・日置市・いちき串木野市', 'Kagoshima'], ['北薩', '薩摩川内市・出水市・阿久根市', 'Hokusatsu'], ['姶良・伊佐', '霧島市・姶良市・伊佐市', 'Aira and Isa'], ['南薩', '指宿市・南九州市・枕崎市・南さつま市', 'Nansatsu'], ['大隅', '鹿屋市・志布志市・曽於市', 'Ōsumi'], ['離島', '奄美市・屋久島町・西之表市', 'Outlying Islands']],
  沖縄県: [['本島北部', '名護市・本部町・国頭村', 'Northern Okinawa Island'], ['本島中部', '沖縄市・うるま市・宜野湾市', 'Central Okinawa Island'], ['本島南部', '那覇市・浦添市・糸満市・豊見城市', 'Southern Okinawa Island'], ['宮古', '宮古島市', 'Miyako'], ['八重山', '石垣市・竹富町・与那国町', 'Yaeyama']],
}

export const PREFECTURE_REGION_QUESTIONS: Question[] = [
  {
    kind: 'choice',
    name: 'prefecture_region',
    instructions: 'このヒントが表している地域はどれか？（都道府県の中の地域まで答える）',
    options: PREFECTURES.flatMap((pref) =>
      (REGIONS[pref] ?? []).map(([region, places]) => ({ value: `${pref}・${region}`, description: `主な市町村：${places}` })),
    ),
  },
]

export const PREFECTURE_QUESTIONS: Question[] = [
  {
    kind: 'choice',
    name: 'prefecture',
    instructions: 'このヒントが表している都道府県はどれか？',
    // 説明文は付けない（値の日本語名だけで判定する）
    options: PREFECTURES.map((value) => ({ value, description: '' })),
  },
]

// ---- 本のジャンル（大分類と小分類）----
// 1段階版は小分類をすべて並べた100択。2段階版は大分類（9択）と、大分類ごとの小分類（9〜14択）を
// 1回のリクエストでまとめて聞く（使う答えは、選ばれた大分類に対応する小分類。TypeSafe の Speculative fan-out の考え方）
type Genre = { value: string; description: string }
type GenreGroup = { name: string; value: string; description: string; genres: Genre[] }
type BilingualGenre = Genre & { en: Genre }
type BilingualGenreGroup = Omit<GenreGroup, 'genres'> & { en: Genre; genres: BilingualGenre[] }

const GENRE_GROUPS: BilingualGenreGroup[] = [
  {
    name: 'genre_fiction',
    value: '文芸',
    description: '小説・詩歌などの文学作品',
    en: { value: "Literary fiction and poetry", description: "Novels, poetry, and other literary works" },
    genres: [
      { value: '純文学', description: '芸術性や人間の内面を重視した小説', en: { value: "Literary fiction", description: "Novels emphasizing artistry and inner life" } },
      { value: '恋愛小説', description: '恋愛を中心に描く小説', en: { value: "Romance", description: "Novels centered on romantic relationships" } },
      { value: 'ミステリー', description: '事件の謎解きや推理が中心の小説', en: { value: "Mystery", description: "Novels about solving a crime or uncovering a mystery" } },
      { value: '警察小説', description: '警察組織や刑事の捜査を描く小説', en: { value: "Police procedurals", description: "Novels about police and criminal investigations" } },
      { value: 'ハードボイルド', description: '探偵などが非情な世界で活躍する小説', en: { value: "Hard-boiled fiction", description: "Detectives navigating a ruthless world" } },
      { value: 'SF', description: '科学的な想像をもとにした未来や宇宙の物語', en: { value: "Science fiction", description: "Speculative stories about science, the future, or space" } },
      { value: 'ファンタジー', description: '魔法や架空の世界を舞台にした物語', en: { value: "Fantasy", description: "Stories set in imagined or magical worlds" } },
      { value: 'ホラー', description: '恐怖を主題にした小説', en: { value: "Horror", description: "Fiction written to evoke fear" } },
      { value: '歴史・時代小説', description: '過去の時代や歴史上の人物を描く小説', en: { value: "Historical fiction", description: "Stories set in the past or based on historical figures" } },
      { value: '青春小説', description: '若者の成長や友情を描く小説', en: { value: "Coming-of-age fiction", description: "Stories of young people growing up and forming friendships" } },
      { value: 'ライトノベル', description: 'イラスト付きで若い読者向けの娯楽小説', en: { value: "Light novels", description: "Illustrated entertainment fiction for young readers" } },
      { value: '海外文学', description: '外国の作家による小説の翻訳', en: { value: "Literature in translation", description: "Translated novels by authors from abroad" } },
      { value: '詩・短歌・俳句', description: '詩や短歌、俳句の作品集', en: { value: "Poetry, tanka, and haiku", description: "Collections of poems, tanka, and haiku" } },
      { value: '古典文学', description: '古典として読み継がれる昔の文学作品', en: { value: "Classical literature", description: "Older works passed down as literary classics" } },
    ],
  },
  {
    name: 'genre_humanities',
    value: '人文・ノンフィクション',
    description: '実話や、人間・社会・歴史を扱う本',
    en: { value: "Humanities and nonfiction", description: "True stories and books about people, society, or history" },
    genres: [
      { value: 'エッセイ', description: '筆者の体験や考えを自由に書いた文章', en: { value: "Essays", description: "Personal reflections and accounts of lived experience" } },
      { value: '伝記・自伝', description: '実在の人物の生涯をたどる本', en: { value: "Biography and autobiography", description: "Accounts of real people’s lives" } },
      { value: 'ルポルタージュ', description: '取材にもとづいて事実を伝える記録', en: { value: "Reportage", description: "Factual reporting based on interviews and fieldwork" } },
      { value: '歴史', description: '過去の出来事や時代を解説する本', en: { value: "History", description: "Accounts and explanations of past events or eras" } },
      { value: '哲学・思想', description: '哲学者や思想を解説する本', en: { value: "Philosophy and thought", description: "Introductions to philosophy, philosophers, or ideas" } },
      { value: '心理学', description: '人の心や行動の仕組みを扱う本', en: { value: "Psychology", description: "Books about the mind and behavior" } },
      { value: '宗教', description: '宗教の教えや歴史を扱う本', en: { value: "Religion", description: "Books about religious teachings and history" } },
      { value: '社会・政治', description: '社会問題や政治のしくみを扱う本', en: { value: "Society and politics", description: "Social issues and how politics works" } },
      { value: '地理・紀行', description: '各地の地理や旅の記録', en: { value: "Geography and travel writing", description: "Regional geography and accounts of journeys" } },
      { value: '言語・言語学', description: '言葉の成り立ちや仕組みを扱う本', en: { value: "Language and linguistics", description: "The origins and workings of language" } },
      { value: '民俗学', description: '地域の風習や伝承を研究する本', en: { value: "Folklore", description: "Research on local traditions and customs" } },
    ],
  },
  {
    name: 'genre_business',
    value: 'ビジネス・経済',
    description: '仕事やお金、経済に関する本',
    en: { value: "Business and economics", description: "Work, money, and the economy" },
    genres: [
      { value: '経営・戦略', description: '会社の経営や戦略を考える本', en: { value: "Management and strategy", description: "Managing organizations and planning strategy" } },
      { value: 'マーケティング', description: '商品の売り方や市場の分析を扱う本', en: { value: "Marketing", description: "Selling products and analyzing markets" } },
      { value: '会計・財務', description: '簿記や決算、財務の知識を扱う本', en: { value: "Accounting and finance", description: "Bookkeeping, financial statements, and corporate finance" } },
      { value: '投資・資産運用', description: '株や投資信託などの運用を扱う本', en: { value: "Investing and asset management", description: "Stocks, funds, and other investments" } },
      { value: '自己啓発', description: '考え方や習慣を変えて成長をめざす本', en: { value: "Personal development", description: "Changing habits and thinking to develop personally" } },
      { value: '仕事術・スキル', description: '仕事の進め方や実務の技術を扱う本', en: { value: "Work skills", description: "Practical skills and methods for working effectively" } },
      { value: '起業', description: '会社を立ち上げる方法を扱う本', en: { value: "Entrepreneurship", description: "Starting a company or business" } },
      { value: '経済学', description: '経済の理論やしくみを解説する本', en: { value: "Economics", description: "Economic theories and systems" } },
      { value: 'キャリア・転職', description: '働き方や転職を考える本', en: { value: "Careers and job changes", description: "Working life and changing jobs" } },
      { value: 'リーダーシップ', description: 'チームや組織を率いる方法を扱う本', en: { value: "Leadership", description: "Leading teams and organizations" } },
      { value: '法律・法務', description: '法律の知識や契約などの実務を扱う本', en: { value: "Law and legal practice", description: "Legal concepts, contracts, and practical legal work" } },
    ],
  },
  {
    name: 'genre_science',
    value: '理工・IT',
    description: '科学・技術・コンピューターに関する本',
    en: { value: "Science, engineering, and computing", description: "Science, technology, and computers" },
    genres: [
      { value: 'プログラミング', description: 'プログラミング言語や開発の方法を扱う本', en: { value: "Programming", description: "Programming languages and software development" } },
      { value: 'AI・データサイエンス', description: '人工知能やデータ分析を扱う本', en: { value: "AI and data science", description: "Artificial intelligence and data analysis" } },
      { value: 'ネットワーク・セキュリティ', description: '通信やコンピューターの安全を扱う本', en: { value: "Networking and security", description: "Communications and computer security" } },
      { value: '数学', description: '数学の理論や問題を扱う本', en: { value: "Mathematics", description: "Mathematical theory and problems" } },
      { value: '物理', description: '物理学の理論や現象を扱う本', en: { value: "Physics", description: "Physical theories and phenomena" } },
      { value: '化学', description: '物質の性質や反応を扱う本', en: { value: "Chemistry", description: "Properties and reactions of substances" } },
      { value: '生物', description: '生き物のしくみや進化を扱う本', en: { value: "Biology", description: "How living organisms work and evolve" } },
      { value: '天文・宇宙', description: '星や宇宙について扱う本', en: { value: "Astronomy and space", description: "Stars and the universe" } },
      { value: '工学・ものづくり', description: '機械や電気、製造の技術を扱う本', en: { value: "Engineering and manufacturing", description: "Mechanical, electrical, and manufacturing technology" } },
      { value: '医学・健康科学', description: '医学や看護などの専門的な本', en: { value: "Medicine and health sciences", description: "Professional books on medicine or nursing" } },
      { value: '環境・エネルギー', description: '環境問題やエネルギーを扱う本', en: { value: "Environment and energy", description: "Environmental issues and energy" } },
      { value: '農業・食品科学', description: '農業や食品の科学を扱う本', en: { value: "Agriculture and food science", description: "The science of farming and food" } },
    ],
  },
  {
    name: 'genre_hobby',
    value: '趣味・実用',
    description: '趣味や遊び、実用的な楽しみの本',
    en: { value: "Hobbies and practical interests", description: "Leisure, games, and hands-on pursuits" },
    genres: [
      { value: '手芸・ハンドメイド', description: '編み物や裁縫などの作り方', en: { value: "Crafts and handmade projects", description: "How to knit, sew, and make crafts" } },
      { value: '園芸・ガーデニング', description: '植物の育て方や庭づくり', en: { value: "Gardening", description: "Growing plants and creating gardens" } },
      { value: '旅行ガイド', description: '旅行先の観光情報をまとめたガイドブック', en: { value: "Travel guides", description: "Guidebooks with visitor information" } },
      { value: 'スポーツ・アウトドア', description: 'スポーツの技術やキャンプ・登山', en: { value: "Sports and outdoors", description: "Sports skills, camping, and hiking" } },
      { value: '釣り', description: '釣りの技術や釣り場の案内', en: { value: "Fishing", description: "Fishing techniques and guides to fishing locations" } },
      { value: 'ペット', description: '動物の飼い方や育て方', en: { value: "Pets", description: "Keeping and caring for animals" } },
      { value: '写真・カメラ', description: '写真の撮り方やカメラの使い方', en: { value: "Photography and cameras", description: "Taking photographs and using cameras" } },
      { value: '音楽・楽器', description: '楽器の演奏方法や楽譜', en: { value: "Music and instruments", description: "Playing instruments and reading sheet music" } },
      { value: '将棋・囲碁・ゲーム', description: 'ボードゲームやゲームの攻略', en: { value: "Shogi, go, and games", description: "Guides and strategies for board games and video games" } },
      { value: '鉄道・乗り物', description: '鉄道や車、飛行機などの乗り物', en: { value: "Railways and vehicles", description: "Trains, cars, aircraft, and other vehicles" } },
      { value: '占い', description: '星占いや手相などの占い', en: { value: "Fortune-telling", description: "Astrology, palmistry, and divination" } },
    ],
  },
  {
    name: 'genre_life',
    value: '暮らし・健康',
    description: '料理や家事など家庭の暮らしと、体の健康に関する本',
    en: { value: "Home and health", description: "Home life, food, housework, and personal health" },
    genres: [
      { value: '料理・レシピ', description: '料理の作り方やレシピ集', en: { value: "Cooking and recipes", description: "How to prepare food and collections of recipes" } },
      { value: '家事・掃除', description: '掃除や洗濯など家事のコツ', en: { value: "Housework and cleaning", description: "Tips for cleaning, laundry, and other chores" } },
      { value: 'インテリア・住まい', description: '部屋づくりや家の購入・リフォーム', en: { value: "Interior design and housing", description: "Furnishing, buying, or remodeling a home" } },
      { value: 'ダイエット・美容', description: '体型づくりやスキンケア', en: { value: "Diet and beauty", description: "Fitness, body care, and skincare" } },
      { value: '健康・家庭の医学', description: '一般向けの病気や健康の知識', en: { value: "Health and family medicine", description: "General information about health and illness" } },
      { value: '妊娠・出産・育児', description: '妊娠から子育てまでの実用書', en: { value: "Pregnancy, childbirth, and parenting", description: "Practical guides from pregnancy through raising children" } },
      { value: '介護', description: '家族の介護の方法や制度', en: { value: "Caregiving", description: "Family care techniques and support systems" } },
      { value: '冠婚葬祭・マナー', description: '儀式や日常のマナー', en: { value: "Ceremonies and etiquette", description: "Ceremonies and everyday manners" } },
      { value: 'お金・節約', description: '家計管理や節約の方法', en: { value: "Household finance and saving", description: "Managing a household budget and saving money" } },
      { value: '防災', description: '災害への備えや避難の方法', en: { value: "Disaster preparedness", description: "Preparing for disasters and evacuations" } },
      { value: 'メンタルヘルス', description: '心の健康やストレスとの付き合い方', en: { value: "Mental health", description: "Mental wellbeing and dealing with stress" } },
    ],
  },
  {
    name: 'genre_kids',
    value: '子ども・学習',
    description: '子ども向けの本と、学習・受験の本',
    en: { value: "Children and education", description: "Children’s books and study guides" },
    genres: [
      { value: '絵本', description: '絵が中心の幼い子ども向けの本', en: { value: "Picture books", description: "Illustrated books for young children" } },
      { value: '児童書', description: '小学生向けの読み物', en: { value: "Children’s fiction and nonfiction", description: "Reading books for elementary-school children" } },
      { value: '図鑑', description: '生き物や乗り物などを写真や絵で紹介する本', en: { value: "Illustrated reference books", description: "Photographs or illustrations of animals, vehicles, and other topics" } },
      { value: '小中学生の学習参考書', description: '小中学生の勉強用の参考書やドリル', en: { value: "School study guides", description: "Reference books and practice workbooks for elementary and middle school" } },
      { value: '大学受験', description: '大学入試の対策本', en: { value: "University entrance exams", description: "Preparation for university admissions tests" } },
      { value: '資格試験', description: '資格や検定の試験対策', en: { value: "Certification exams", description: "Preparation for professional or general certification tests" } },
      { value: '語学学習', description: '外国語を学ぶための教材', en: { value: "Language learning", description: "Materials for learning foreign languages" } },
      { value: '教育論', description: '教育や子育ての考え方を論じる本', en: { value: "Education theory", description: "Ideas about education and child development" } },
      { value: '知育', description: '幼児の考える力を伸ばす遊びの本', en: { value: "Early learning", description: "Activity books that develop young children’s thinking skills" } },
      { value: '辞書・辞典', description: '国語辞典や英和辞典など', en: { value: "Dictionaries and reference works", description: "Language dictionaries and similar reference works" } },
    ],
  },
  {
    name: 'genre_art',
    value: 'アート・エンタメ',
    description: '芸術や漫画、映像などの娯楽の本',
    en: { value: "Art and entertainment", description: "The arts, comics, film, and other entertainment" },
    genres: [
      { value: '漫画', description: 'コミック作品', en: { value: "Manga and comics", description: "Works in comic-book form" } },
      { value: '画集・イラスト集', description: '絵画やイラストの作品集', en: { value: "Art and illustration collections", description: "Collections of paintings and illustrations" } },
      { value: '写真集', description: '写真家やタレントの写真作品集', en: { value: "Photography books", description: "Collected photographs by photographers or entertainers" } },
      { value: 'デザイン', description: 'グラフィックやプロダクトのデザイン', en: { value: "Design", description: "Graphic design and product design" } },
      { value: '建築', description: '建築作品や建築の考え方', en: { value: "Architecture", description: "Buildings and approaches to architecture" } },
      { value: '映画', description: '映画の評論やガイド', en: { value: "Film", description: "Film criticism and guides" } },
      { value: '演劇・舞台', description: '演劇や舞台芸術', en: { value: "Theatre and performing arts", description: "Theatre and stage performance" } },
      { value: '芸能・タレント本', description: '芸能人の本やインタビュー集', en: { value: "Celebrity books", description: "Books or interviews featuring entertainers" } },
      { value: 'アニメ・声優', description: 'アニメ作品や声優の本', en: { value: "Anime and voice acting", description: "Books about anime or voice actors" } },
      { value: 'お笑い', description: 'お笑い芸人やコントの本', en: { value: "Comedy", description: "Comedians, sketches, and other comedy" } },
      { value: '音楽評論', description: '音楽やアーティストについての評論', en: { value: "Music criticism", description: "Criticism about music or musicians" } },
    ],
  },
  {
    name: 'genre_magazine',
    value: '雑誌',
    description: '定期的に発行される雑誌',
    en: { value: "Magazines", description: "Periodicals" },
    genres: [
      { value: '週刊誌', description: 'ニュースや話題を扱う週刊の雑誌', en: { value: "Weekly magazines", description: "Weekly periodicals covering news and current topics" } },
      { value: 'ファッション誌', description: '服やおしゃれを扱う雑誌', en: { value: "Fashion magazines", description: "Clothes and style" } },
      { value: '経済誌', description: 'ビジネスや経済を扱う雑誌', en: { value: "Business magazines", description: "Business or the economy" } },
      { value: '情報誌', description: '地域のお店やイベントを紹介する雑誌', en: { value: "Local guides and listings", description: "Periodicals featuring local businesses and events" } },
      { value: '趣味の雑誌', description: 'キャンプや車など特定の趣味を扱う雑誌', en: { value: "Hobby magazines", description: "Periodicals about a specific hobby, such as camping or cars" } },
      { value: '文芸誌', description: '小説や評論を載せる雑誌', en: { value: "Literary magazines", description: "Fiction and literary criticism" } },
      { value: '専門誌・学術誌', description: '特定分野の専門家向けの雑誌', en: { value: "Trade and academic journals", description: "Periodicals for specialists in a field" } },
      { value: '子ども向け雑誌', description: '子ども向けの学習・娯楽雑誌', en: { value: "Children’s magazines", description: "Educational or entertainment periodicals for children" } },
      { value: 'パズル・クイズ誌', description: 'クロスワードや数独などの雑誌', en: { value: "Puzzle magazines", description: "Crosswords, sudoku, and other puzzles" } },
    ],
  },
]

const GENRES_JA: GenreGroup[] = GENRE_GROUPS.map(({ name, value, description, genres }) => ({
  name, value, description, genres: genres.map(({ value, description }) => ({ value, description })),
}))
const GENRES_EN: GenreGroup[] = GENRE_GROUPS.map(({ name, en, genres }) => ({
  name, ...en, genres: genres.map((genre) => genre.en),
}))
const ALL_GENRES = GENRES_JA.flatMap((g) => g.genres)

export const GENRE_FLAT_QUESTIONS: Question[] = [
  {
    kind: 'choice',
    name: 'genre',
    instructions: 'この本（雑誌）のジャンルはどれか？ いちばん近いものを1つ選ぶ。',
    options: ALL_GENRES,
  },
]

export const GENRE_TWO_STAGE_QUESTIONS: Question[] = [
  {
    kind: 'choice',
    name: 'genre_major',
    instructions: 'この本（雑誌）の大分類はどれか？',
    options: GENRES_JA.map((g) => ({ value: g.value, description: g.description })),
  },
  ...GENRES_JA.map(
    (g): Question => ({
      kind: 'choice',
      name: g.name,
      instructions: `この本（雑誌）が「${g.value}」に分類されるとしたら、小分類はどれか？`,
      options: g.genres,
    }),
  ),
]

// 1段階版と2段階版で同じサンプルを使い、結果を比べられるようにする（架空の本・雑誌の紹介文）
const GENRE_SAMPLES = [
  {
    text: '密室で起きた殺人事件を、引退した元刑事と新米記者が追う長編。最後に意外な真犯人が明かされる。',
    note: '期待：ミステリー（警察小説とも迷う）',
  },
  {
    text: '毎日10分でできる作り置きおかず120品。冷凍保存のコツも紹介。',
    note: '期待：料理・レシピ',
  },
  {
    text: 'Python で機械学習を始める入門書。数学が苦手な人向けに、手を動かしながら学べる。',
    note: 'プログラミングと AI・データサイエンスで割れやすい',
  },
  {
    text: '戦国時代を生きた武将の生涯を、史料をもとに描いた物語。',
    note: '歴史・時代小説と伝記・自伝で割れやすい',
  },
  {
    text: '月刊。毎号、全国のキャンプ場と新しいアウトドア用品を特集する。',
    note: '趣味の雑誌とスポーツ・アウトドアで割れやすい（2段階版では大分類が雑誌になるか）',
  },
]

// ---- 問い合わせのタグ付け（Noul・100問）----
// ネット書店の問い合わせに付けるタグ。1タグ＝1つの Noul（はい／いいえ）
const TAGS: [name: string, label: string, english: string][] = [
  // 注文
  ['order_cancel', '注文のキャンセル', "cancelling an order"],
  ['order_change_address', '注文後の届け先の変更', "changing the delivery address after ordering"],
  ['order_change_quantity', '注文の数量の変更', "changing the quantity in an order"],
  ['order_add_item', '注文への商品の追加', "adding an item to an order"],
  ['order_status', '注文状況の確認', "checking order status"],
  ['order_confirmation_missing', '注文確認メールが届かない', "an order confirmation email that did not arrive"],
  ['order_duplicate', '同じ商品を重複して注文した', "an accidental duplicate order"],
  ['order_history', '過去の注文履歴の確認', "checking past orders"],
  ['order_preorder', '予約注文', "preordering an item"],
  ['order_out_of_stock', '在庫切れ・入荷予定', "out-of-stock items or restock dates"],
  ['order_gift_wrapping', 'ギフト包装・のし', "gift wrapping or decorative gift paper"],
  ['stock_notification', '入荷のお知らせの登録', "signing up for a restock alert"],
  ['release_date', '発売日の確認', "checking a publication date"],
  // 配送
  ['delivery_delay', '配送の遅れ', "delayed delivery"],
  ['delivery_not_received', '配送済みなのに届いていない', "an item marked delivered but not received"],
  ['delivery_wrong_address', '別の住所に届いた', "delivery to the wrong address"],
  ['delivery_date', '配達日時の指定', "choosing a delivery date or time"],
  ['delivery_redelivery', '再配達の依頼', "requesting redelivery"],
  ['delivery_tracking', '配送状況の追跡', "tracking a shipment"],
  ['delivery_overseas', '海外への配送', "international shipping"],
  ['delivery_box_damaged', '配送中の箱の破損', "a box damaged in transit"],
  ['delivery_partial', '分割配送', "an order split across shipments"],
  ['delivery_store_pickup', 'コンビニ・店舗での受け取り', "pickup at a convenience store or shop"],
  ['delivery_fee', '送料', "shipping fees"],
  ['delivery_drop_off', '置き配', "leaving the package at a designated place"],
  ['delivery_packaging', '過剰包装・梱包の大きさ', "excessive or oversized packaging"],
  // 商品
  ['product_damaged', '商品の破損・傷', "damage to an item"],
  ['product_wrong_item', '注文と違う商品が届いた', "receiving the wrong item"],
  ['product_missing_item', '付録や同梱物が入っていない', "a missing supplement or package insert"],
  ['product_page_defect', '落丁・乱丁', "missing or misordered pages"],
  ['product_dirty', '商品の汚れ', "a dirty or stained item"],
  ['product_edition', '版・刷の違い', "a difference in edition or printing"],
  ['product_bonus', '購入特典', "a purchase bonus"],
  ['product_content_question', '本の内容についての質問', "a question about a book’s contents"],
  ['product_recommendation', 'おすすめの本を知りたい', "requesting a book recommendation"],
  ['product_isbn', 'ISBN・書誌情報', "ISBN or other bibliographic details"],
  ['product_used_condition', '中古品の状態', "the condition of a used item"],
  ['magazine_subscription', '雑誌の定期購読', "a magazine subscription"],
  // 返品・返金
  ['return_request', '返品の依頼', "requesting a return"],
  ['exchange_request', '交換の依頼', "requesting an exchange"],
  ['refund_request', '返金の依頼', "requesting a refund"],
  ['refund_status', '返金の状況の確認', "checking refund status"],
  ['return_shipping_fee', '返品の送料', "return shipping fees"],
  ['return_deadline', '返品の期限', "the return deadline"],
  ['cancel_fee', 'キャンセル料', "a cancellation fee"],
  // 支払い
  ['payment_method', '支払い方法', "payment methods"],
  ['payment_error', '支払いのエラー', "a payment error"],
  ['double_charge', '二重請求', "a duplicate charge"],
  ['receipt_invoice', '領収書・請求書', "a receipt or invoice"],
  ['points', 'ポイント', "loyalty points"],
  ['coupon', 'クーポン', "a coupon"],
  ['gift_card', 'ギフトカード', "a gift card"],
  ['installment', '分割払い', "paying in installments"],
  ['cash_on_delivery', '代金引換', "cash on delivery"],
  ['price_difference', '価格の違い・値下げ', "a price difference or reduction"],
  // アカウント
  ['login_problem', 'ログインできない', "problems signing in"],
  ['password_reset', 'パスワードの再設定', "resetting a password"],
  ['email_change', 'メールアドレスの変更', "changing an email address"],
  ['account_delete', '退会・アカウントの削除', "closing or deleting an account"],
  ['membership_rank', '会員ランク・特典', "membership tiers or benefits"],
  ['newsletter_unsubscribe', 'メールマガジンの停止', "unsubscribing from a newsletter"],
  ['personal_info_change', '登録情報の変更', "changing account details"],
  ['two_factor', '二段階認証', "two-factor authentication"],
  ['account_hacked', '不正ログイン・乗っ取り', "unauthorized sign-in or an account takeover"],
  ['address_book', 'お届け先リストの管理', "managing saved delivery addresses"],
  ['privacy_request', '個人情報の開示・削除の請求', "a request to access or delete personal data"],
  // 電子書籍
  ['ebook_download', '電子書籍のダウンロード', "downloading an ebook"],
  ['ebook_device', '電子書籍の対応端末', "devices that support ebooks"],
  ['ebook_purchase_missing', '購入した電子書籍が表示されない', "a purchased ebook that does not appear"],
  ['ebook_refund', '電子書籍の返金', "an ebook refund"],
  ['ebook_viewer_bug', '電子書籍ビューアの不具合', "an ebook reader issue"],
  ['ebook_format', '電子書籍のファイル形式', "an ebook file format"],
  ['ebook_sample', '試し読み', "reading an excerpt"],
  ['ebook_gift', '電子書籍のプレゼント', "giving an ebook as a gift"],
  // サイト・アプリ
  ['site_error', 'サイトのエラー', "a website error"],
  ['app_crash', 'アプリが落ちる・起動しない', "an app that crashes or will not launch"],
  ['search_problem', '検索でうまく見つからない', "difficulty finding something in search"],
  ['cart_problem', 'カートの不具合', "a shopping cart issue"],
  ['slow_site', 'サイトの表示が遅い', "a slow website"],
  ['display_issue', '表示の崩れ', "a display or layout issue"],
  ['wishlist', 'ほしい物リスト', "a wishlist"],
  ['notification_settings', '通知の設定', "notification settings"],
  // 法人・その他
  ['corporate_order', '法人・大量の注文', "a corporate or bulk order"],
  ['library_school', '図書館・学校からの注文', "an order from a library or school"],
  ['author_publisher', '著者・出版社からの連絡', "an inquiry from an author or publisher"],
  ['affiliate', 'アフィリエイト', "an affiliate program"],
  ['recruitment', '採用への応募・問い合わせ', "a job application or recruitment inquiry"],
  ['media_inquiry', '取材の申し込み', "a media interview request"],
  ['praise', 'お礼・ほめ言葉', "thanks or praise"],
  ['suggestion', '要望・改善の提案', "a feature request or suggestion"],
  ['spam_unrelated', '書店と関係のない内容・迷惑メール', "spam or something unrelated to the bookstore"],
  // 感情・対応の注意
  ['angry', '強い不満・怒り', "strong dissatisfaction or anger"],
  ['urgent', '急ぎの対応を求めている', "a request for urgent action"],
  ['repeat_contact', '何度目かの問い合わせ', "a repeat inquiry"],
  ['escalation_request', '責任者の対応を求めている', "a request to speak to a supervisor"],
  ['legal_threat', '法的措置・消費者センターへの相談をほのめかしている', "a threat of legal action or of contacting a consumer protection agency"],
  ['personal_info_included', '電話番号・住所などの個人情報が書かれている', "personal information such as an address or phone number"],
  ['needs_guidance', '操作に不慣れで手順の説明が必要', "a customer who needs step-by-step guidance"],
  ['foreign_language', '日本語以外の言語で書かれている', "a message written in a language other than Japanese"],
  ['gift_purpose', '贈り物としての購入', "a purchase as a gift"],
]

export const TAG_QUESTIONS: Question[] = TAGS.map(([name, label]) => ({
  kind: 'predicate',
  name: `tag_${name}`,
  instructions: `この問い合わせは「${label}」に当てはまるか？`,
}))

type StressSampleId = 'prefectures' | 'prefecture-regions' | 'book-genres' | 'book-genres-hierarchy' | 'inquiry-tags'

export const STRESS_SAMPLE_GROUPS: (SampleDefinition & { id: StressSampleId })[] = [
  {
    id: 'prefectures',
    purpose: 'stress',
    title: '【耐久テスト】都道府県あてクイズ（Choice・47択）',
    description: '47都道府県から1つを選ぶ。選択肢は日本語名だけで、説明文はない',
    questions: PREFECTURE_QUESTIONS,
    samples: [
      { text: '日本最北端の宗谷岬があり、面積がいちばん大きい都道府県。', note: '期待：北海道（答えがはっきりしている）' },
      { text: '県庁所在地は那覇市で、首里城がある。', note: '期待：沖縄県（答えがはっきりしている）' },
      { text: '富士山がよく見える県。', note: '静岡県と山梨県などで割れるはず（候補が複数）' },
    ],
  },
  {
    id: 'prefecture-regions',
    purpose: 'stress',
    title: '【耐久テスト】都道府県＋地域あてクイズ（細かい版）',
    description:
      `都道府県の中の地域まで答える${PREFECTURE_REGION_QUESTIONS[0].kind === 'choice' ? PREFECTURE_REGION_QUESTIONS[0].options.length : ''}択（例：滋賀県・湖南）。` +
      '滋賀県は県の公式の4地域、ほかは一般的によく使われる地域の分け方をこのアプリでまとめたもので、県の公式の区分とは異なる場合がある。説明には主な市町村を入れている',
    questions: PREFECTURE_REGION_QUESTIONS,
    samples: [
      { text: '琵琶湖の西側にあり、高島市がある地域。', note: '期待：滋賀県・湖西（答えがはっきりしている）' },
      { text: '日本三景の天橋立がある地域。', note: '期待：京都府・丹後（答えがはっきりしている）' },
      { text: '函館山からの夜景と、星形の五稜郭で知られる地域。', note: '期待：北海道・道南（答えがはっきりしている）' },
      { text: '冬は雪が多く、温泉とスキー場で知られる地域。', note: '候補が多く、確率が割れるはず' },
    ],
  },
  {
    id: 'book-genres',
    purpose: 'stress',
    title: '【耐久テスト】本のジャンル（Choice・100択）',
    description: `本・雑誌の細かいジャンル${ALL_GENRES.length}個から1つを選ぶ。下の2段階版と同じサンプルで結果を比べられる`,
    questions: GENRE_FLAT_QUESTIONS,
    samples: GENRE_SAMPLES,
  },
  {
    id: 'book-genres-hierarchy',
    purpose: 'stress',
    title: '【耐久テスト】本のジャンル・2段階版（大分類→小分類）',
    description:
      `大分類（${GENRE_GROUPS.length}択）と、大分類ごとの小分類（各${Math.min(...GENRE_GROUPS.map((g) => g.genres.length))}〜` +
      `${Math.max(...GENRE_GROUPS.map((g) => g.genres.length))}択）を1回のリクエストでまとめて聞く。` +
      '使う答えは、genre_major で選ばれた大分類に対応する行の小分類（関係のない大分類の行も、念のため答えが出る）',
    questions: GENRE_TWO_STAGE_QUESTIONS,
    samples: GENRE_SAMPLES,
  },
  {
    id: 'inquiry-tags',
    purpose: 'stress',
    title: '【耐久テスト】問い合わせのタグ付け（Noul・100問）',
    description: `ネット書店の問い合わせに付けるタグ${TAGS.length}個を、1タグ＝1つの Noul（はい／いいえ）で一度に判定する`,
    questions: TAG_QUESTIONS,
    samples: [
      {
        label: '配送遅れ＋二重請求（何度目かの問い合わせ）',
        text: '先週注文した本がまだ届きません。追跡番号を見ても荷物が動いていないです。しかも同じ注文で2回請求されています。至急確認してください！ 問い合わせるのはもう3回目です。',
        note: '期待：delivery_delay・delivery_tracking・double_charge・urgent・repeat_contact・angry など',
      },
      {
        label: '付録の欠品＋破損＋定期購読',
        text: '届いた雑誌の付録が入っておらず、表紙も破れていました。交換をお願いしたいです。あと、来月号から定期購読に切り替えたいのですが、ポイントは使えますか？',
        note: '期待：product_missing_item・product_damaged・exchange_request・magazine_subscription・points など',
      },
    ],
  },
]

const ENGLISH_GENRE_SAMPLES: SampleDefinition['samples'] = [
  {
    text: 'In this novel, a retired detective and a rookie reporter investigate a locked-room murder. The culprit is revealed in a final twist.',
    note: 'Expected: Mystery, with Police procedurals also plausible',
  },
  {
    text: '120 make-ahead dishes you can prepare in ten minutes a day, with tips on freezing them.',
    note: 'Expected: Cooking and recipes',
  },
  {
    text: 'A hands-on introduction to machine learning in Python for readers who find math difficult.',
    note: 'Programming and AI and data science are both plausible',
  },
  {
    text: 'A story about the life of a warlord from Japan’s Warring States period, drawn from historical records.',
    note: 'Historical fiction and Biography and autobiography are both plausible',
  },
  {
    text: 'A monthly magazine. Each issue features campsites around the country and new outdoor gear.',
    note: 'Hobby magazines and Sports and outdoors are both plausible. Does the two-stage version choose Magazines first?',
  },
]

const STRESS_TRANSLATIONS: Record<StressSampleId, Pick<SampleDefinition, 'title' | 'description' | 'questions' | 'samples'>> = {
  prefectures: {
    title: 'Stress test · Japanese prefecture quiz (47 choices)',
    description: 'Choose from Japan’s 47 prefectures. The options contain only prefecture names, with no descriptions.',
    questions: [{
      kind: 'choice',
      name: 'prefecture',
      instructions: 'Which Japanese prefecture does this clue describe?',
      options: PREFECTURE_NAMES.map(([, value]) => ({ value, description: '' })),
    }],
    samples: [
      { text: 'Japan’s largest prefecture by area, home to Cape Sōya at the northern tip of the country.', note: 'Expected: Hokkaido (clear answer)' },
      { text: 'The prefectural capital is Naha, and Shuri Castle is located there.', note: 'Expected: Okinawa (clear answer)' },
      { text: 'A prefecture with a good view of Mount Fuji.', note: 'Shizuoka and Yamanashi are both plausible' },
    ],
  },
  'prefecture-regions': {
    title: 'Stress test · Japanese prefectures and regions',
    description: 'Identify a subregion within a prefecture, such as Shiga · Konan. Shiga uses its four official regions. The others use commonly recognized areas. Municipality names are provided in Japanese.',
    questions: [{
      kind: 'choice',
      name: 'prefecture_region',
      instructions: 'Which region does this clue describe? Choose the prefecture and the region within it.',
      options: PREFECTURE_NAMES.flatMap(([prefecture, english]) =>
        REGIONS[prefecture].map(([, places, region]) => ({
          value: english + ' · ' + region, description: 'Main municipalities (Japanese names): ' + places,
        })),
      ),
    }],
    samples: [
      { text: 'A region on the western shore of Lake Biwa that includes the city of Takashima.', note: 'Expected: Shiga · Kosei (clear answer)' },
      { text: 'The region home to Amanohashidate, one of Japan’s Three Scenic Views.', note: 'Expected: Kyoto · Tango (clear answer)' },
      { text: 'A region known for the nighttime view from Mount Hakodate and the star-shaped Goryōkaku fort.', note: 'Expected: Hokkaido · Southern Hokkaido (clear answer)' },
      { text: 'A region known for heavy winter snow, hot springs, and ski resorts.', note: 'Many regions are plausible' },
    ],
  },
  'book-genres': {
    title: 'Stress test · Book genres (100 choices)',
    description: 'Choose one detailed genre for a book or magazine. Compare against the two-stage version using the same blurbs.',
    questions: [{
      kind: 'choice',
      name: 'genre',
      instructions: 'What is the genre of this book or magazine? Choose the closest match.',
      options: GENRES_EN.flatMap((group) => group.genres),
    }],
    samples: ENGLISH_GENRE_SAMPLES,
  },
  'book-genres-hierarchy': {
    title: 'Stress test · Book genres in two stages',
    description: 'Ask for the main category and the subgenre within each category in one request. Use the subgenre from the category chosen by genre_major.',
    questions: [
      {
        kind: 'choice',
        name: 'genre_major',
        instructions: 'What is the main category of this book or magazine?',
        options: GENRES_EN.map(({ value, description }) => ({ value, description })),
      },
      ...GENRES_EN.map((group): Question => ({
        kind: 'choice',
        name: group.name,
        instructions: 'If this book or magazine belongs to “' + group.value + '”, which subgenre fits best?',
        options: group.genres,
      })),
    ],
    samples: ENGLISH_GENRE_SAMPLES,
  },
  'inquiry-tags': {
    title: 'Stress test · Tag a support request (100 yes/no questions)',
    description: 'Evaluate 100 possible tags for a bookstore support request, with one yes/no question per tag.',
    questions: TAGS.map(([name, , label]) => ({
      kind: 'predicate',
      name: 'tag_' + name,
      instructions: 'Does this inquiry involve ' + label + '?',
    })),
    samples: [
      {
        label: 'Delayed delivery and duplicate charge (repeat contact)',
        text: 'The book I ordered last week still hasn’t arrived. Tracking shows the package hasn’t moved, and I was charged twice for the same order. Please check right away! This is the third time I’ve contacted you.',
        note: 'Expected tags include delivery_delay, delivery_tracking, double_charge, urgent, repeat_contact, and angry',
      },
      {
        label: 'Missing supplement, damage, and a subscription',
        text: 'My magazine arrived without the supplement, and the cover was torn. I’d like an exchange. I also want to start a subscription with next month’s issue. Can I use my points?',
        note: 'Expected tags include product_missing_item, product_damaged, exchange_request, magazine_subscription, and points',
      },
    ],
  },
}

export const STRESS_SAMPLE_GROUPS_EN: SampleDefinition[] = STRESS_SAMPLE_GROUPS.map((group) => ({
  ...group,
  ...STRESS_TRANSLATIONS[group.id],
}))
