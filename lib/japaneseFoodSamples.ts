import type { Locale } from './i18n'
import type { SampleDefinition } from './samples'
import type { ChoiceQuestion } from './types'

const FOOD_ROOTS = [
  {
    id: 'japan',
    names: { en: 'Japan', ja: '日本' },
    dishes: [
      'Okonomiyaki',
      'Takoyaki',
      'Yakitori',
      'Tonkatsu',
      'Katsudon',
      'Oyakodon',
      'Gyudon',
      'Unadon',
      'Nigiri sushi',
      'Inari sushi',
      'Onigiri',
      'Ochazuke',
      'Miso soup',
      'Tonjiru',
      'Chawanmushi',
      'Tamagoyaki',
      'Udon',
      'Soba',
      'Somen',
      'Oden',
      'Nikujaga',
      'Sukiyaki',
      'Shabu-shabu',
      'Karaage',
      'Japanese curry rice',
      'Katsu curry',
      'Napolitan',
      'Doria',
      'Omurice',
      'Mentaiko spaghetti',
      'Pizza toast',
      'Tenshinhan',
      'Hiyashi chuka',
      'Champon',
      'Chuka don',
      'Anpan',
      'Melon pan',
      'Curry bread',
      'Fruit sandwich',
      'Taiyaki',
      'Dorayaki',
      'Mitarashi dango',
      'Daifuku',
      'Warabi mochi',
      'Matcha parfait',
    ],
  },
  {
    id: 'china',
    names: { en: 'China', ja: '中国' },
    dishes: [
      'Ramen',
      'Gyoza',
      'Shumai',
      'Nikuman',
      'Xiaolongbao',
      'Mapo tofu',
      'Sweet and sour pork',
      'Fried rice',
      'Spring rolls',
      'Sesame balls',
    ],
  },
  {
    id: 'korea',
    names: { en: 'Korea', ja: '朝鮮半島' },
    dishes: [
      'Mentaiko',
      'Kimchi',
      'Bibimbap',
      'Tteokbokki',
      'Kimbap',
    ],
  },
  {
    id: 'portugal',
    names: { en: 'Portugal', ja: 'ポルトガル' },
    dishes: [
      'Tempura',
      'Castella',
      'Konpeito',
    ],
  },
  {
    id: 'france',
    names: { en: 'France', ja: 'フランス' },
    dishes: [
      'Croissant',
      'Cream puff',
      'Crepe',
      'Macaroni gratin',
      'Baguette',
    ],
  },
  {
    id: 'germany',
    names: { en: 'Germany', ja: 'ドイツ' },
    dishes: [
      'Hamburg steak',
      'Baumkuchen',
      'Bratwurst',
      'Pretzel',
    ],
  },
  {
    id: 'italy',
    names: { en: 'Italy', ja: 'イタリア' },
    dishes: [
      'Margherita pizza',
      'Carbonara',
      'Tiramisu',
      'Panna cotta',
      'Focaccia',
    ],
  },
  {
    id: 'usa',
    names: { en: 'USA', ja: '米国' },
    dishes: [
      'Hamburger',
      'Hot dog',
      'Corn dog',
      'Chocolate chip cookie',
      'Brownie',
    ],
  },
  {
    id: 'uk',
    names: { en: 'UK', ja: '英国' },
    dishes: [
      'Fish and chips',
      'Scone',
      'Sandwich',
      'Shortbread',
    ],
  },
  {
    id: 'india',
    names: { en: 'India', ja: 'インド' },
    dishes: [
      'Butter chicken',
      'Tandoori chicken',
      'Dal curry',
    ],
  },
  {
    id: 'taiwan',
    names: { en: 'Taiwan', ja: '台湾' },
    dishes: [
      'Lu rou fan',
      'Bubble tea',
    ],
  },
  {
    id: 'thailand',
    names: { en: 'Thailand', ja: 'タイ' },
    dishes: [
      'Pad Thai',
      'Thai green curry',
      'Gapao rice',
    ],
  },
  {
    id: 'vietnam',
    names: { en: 'Vietnam', ja: 'ベトナム' },
    dishes: [
      'Pho',
      'Banh mi',
    ],
  },
  {
    id: 'spain',
    names: { en: 'Spain', ja: 'スペイン' },
    dishes: [
      'Paella',
      'Gambas al ajillo',
    ],
  },
  {
    id: 'mexico',
    names: { en: 'Mexico', ja: 'メキシコ' },
    dishes: [
      'Tacos',
      'Burrito',
    ],
  },
]

const FOOD_CLUES = [
  {
    en: { label: 'The flat pancake', text: 'It has flour, cabbage, pork and egg. It\'s a flat, round pancake. You cook it on a hot plate and put brown sauce on it.' },
    ja: { label: '鉄板で焼く丸い生地', text: '小麦粉、キャベツ、豚肉、卵が入っています。平たく丸い形で、鉄板で焼いて茶色いソースをかけます。' },
  },
  {
    en: { label: 'A red pasta', text: 'The long noodles are red from ketchup. They are cooked in a pan with onions, green peppers, and pieces of sausage.' },
    ja: { label: '赤いソースの麺', text: '長い麺がケチャップで赤くなっています。玉ねぎ、ピーマン、ソーセージと一緒にフライパンで炒めます。' },
  },
  {
    en: { label: 'Rice under melted cheese', text: 'There is rice under a creamy white sauce. The dish goes in the oven until the cheese on top turns brown.' },
    ja: { label: 'チーズの下にあるご飯', text: 'ご飯の上に白くクリーミーなソースをかけます。オーブンで焼くと、表面のチーズにこんがり焼き色がつきます。' },
  },
  {
    en: { label: 'A yellow blanket', text: 'Rice cooked with ketchup is wrapped in a thin layer of egg. People often put more ketchup on top.' },
    ja: { label: '黄色い包み', text: 'ケチャップで炒めたご飯を薄い卵で包みます。上にもケチャップをかけることがあります。' },
  },
  {
    en: { label: 'Pasta with tiny eggs', text: 'Long noodles are mixed with butter and tiny pink fish eggs. Thin strips of seaweed go on top.' },
    ja: { label: '小さな粒が混ざった麺', text: '長い麺をバターとピンク色の小さな魚の卵であえます。細く切った海苔を上にのせます。' },
  },
  {
    en: { label: 'A thick slice at a café', text: 'A thick slice of bread has tomato sauce, green pepper, and cheese on top. It goes in a small oven until the cheese melts.' },
    ja: { label: '喫茶店の厚切りパン', text: '厚切りのパンにトマトソース、ピーマン、チーズをのせます。チーズがとろけるまで小さなオーブンで焼きます。' },
  },
  {
    en: { label: 'Egg on rice', text: 'A soft egg with bits of crab sits on a bowl of rice. A thick sauce is poured over it.' },
    ja: { label: 'ご飯の上のふんわり卵', text: 'ご飯の上にカニの入ったふんわりした卵をのせます。とろみのあるあんを上からかけます。' },
  },
  {
    en: { label: 'A cold summer plate', text: 'The thin noodles are cold. Strips of egg, ham, and cucumber are on top, with a thin sweet and sour sauce.' },
    ja: { label: '夏の冷たい麺', text: '冷たい細麺に、細く切った卵、ハム、きゅうりをのせます。さらりとした甘酸っぱいタレをかけます。' },
  },
  {
    en: { label: 'A light, crisp coat', text: 'Shrimp and vegetables are covered in a light mix of flour and water. They are fried until crisp and served with a dipping sauce.' },
    ja: { label: '薄くてサクサクの衣', text: 'えびや野菜に小麦粉と水で作った薄い衣をつけます。油でカリッと揚げて、つゆにつけて食べます。' },
  },
  {
    en: { label: 'A soft yellow cake', text: 'This soft yellow cake is made with many eggs. It is cut into thick pieces, and there are sometimes sugar crystals on the bottom.' },
    ja: { label: '黄色くてしっとりしたお菓子', text: '卵をたっぷり使った黄色くてしっとりした生地を、厚めに切ります。底にざらめが残っていることもあります。' },
  },
  {
    en: { label: 'Small pink grains', text: 'These small pink fish eggs taste salty and a little hot. People often eat them with a bowl of plain rice.' },
    ja: { label: 'ピンク色の小さな粒', text: 'ピンク色の小さな魚の卵で、塩気があり少し辛いです。白いご飯にのせて食べることがよくあります。' },
  },
  {
    en: { label: 'A fish shape with a sweet center', text: 'It looks like a fish, but it is made from flour and egg. It has sweet red beans inside and is cooked in a hot metal pan.' },
    ja: { label: '魚の形の甘いおやつ', text: '魚の形をしていますが、小麦粉と卵で作ったおやつです。中に甘い小豆が入っていて、熱い金型で焼きます。' },
  },
  {
    en: { label: 'Crisp on one side', text: 'A thin piece of dough holds meat and cabbage. The bottom is crisp, and people dip each piece in soy sauce and vinegar.' },
    ja: { label: '片面がパリッとした包み', text: '薄い皮で肉とキャベツを包みます。底がパリッとしていて、一つずつしょうゆと酢につけて食べます。' },
  },
  {
    en: { label: 'A round meat patty', text: 'Ground meat is mixed with onion and shaped into a thick patty. It is served on a plate with brown sauce and no bun.' },
    ja: { label: '丸く成形したひき肉', text: 'ひき肉と玉ねぎを混ぜて、厚みのある小判形にします。パンにはさまず、皿に盛って茶色いソースをかけます。' },
  },
  {
    en: { label: 'Circles inside a cake', text: 'This cake is made by baking one thin layer at a time. When you cut it, you can see rings like the inside of a tree.' },
    ja: { label: '年輪のあるケーキ', text: '生地を一層ずつ重ねて焼くお菓子です。切ると木の年輪のような輪が見えます。' },
  },
  {
    en: { label: 'Sweet tea through a wide straw', text: 'This sweet tea often has milk in it. You use a wide straw to drink it and eat the soft, chewy balls at the bottom.' },
    ja: { label: '太いストローで飲む甘いお茶', text: '甘いお茶に牛乳を入れることがあります。太いストローで飲むと、底にあるもちもちした小さな玉も一緒に口に入ります。' },
  },
]

const TASTES = [
  { id: 'sweet', en: 'sweet', ja: '甘味' },
  { id: 'salty', en: 'salty', ja: '塩味' },
  { id: 'sour', en: 'sour', ja: '酸味' },
  { id: 'bitter', en: 'bitter', ja: '苦味' },
  { id: 'umami', en: 'rich in umami', ja: 'うま味' },
]

const text = {
  en: {
    title: 'Guess the Japanese Food',
    flat: 'All dishes',
    twoStage: 'Root → Dish',
    dishQuestion: 'Which dish best matches the clue? Pick one dish.',
    rootQuestion: 'Which country or region is the root of the dish in the clue? Use the dish assignments listed in the options.',
    branchQuestion: (root: string) => `If the dish is in the ${root} group, which dish from this group best matches the clue?`,
    tasteQuestion: (taste: string) => `How ${taste} is the dish? Use the clue and infer the typical taste where details are missing. Rate this taste on its own.`,
    tasteScale: ['not at all', 'a little', 'medium', 'strong', 'very strong'],
    flatDescription: (count: number) => `Pick from all ${count} dishes and estimate its root and five tastes. Choose a clue and edit it, or write your own.`,
    branchDescription: 'Each API picks a root, then shows the dish chosen from that root’s list. The request includes every branch, as in the two-stage book genre sample. The five tastes are rated separately.',
  },
  ja: {
    title: 'Guess the Japanese Food（料理あてクイズ）',
    flat: '全料理から選ぶ',
    twoStage: 'ルーツ → 料理',
    dishQuestion: '説明に最もよく当てはまる料理はどれか？ 1つ選ぶ。',
    rootQuestion: '説明されている料理のルーツはどの国・地域か？ 選択肢に記載された料理の割り当てに従う。',
    branchQuestion: (root: string) => `説明されている料理のルーツが「${root}」だとしたら、このグループのどの料理が最もよく当てはまるか？`,
    tasteQuestion: (taste: string) => `この料理の${taste}はどの程度か？ 説明にない情報は一般的な作り方から推定し、この味だけの強さを判定する。`,
    tasteScale: ['まったくない', '少しある', '中くらい', '強い', 'とても強い'],
    flatDescription: (count: number) => `全${count}品から料理を選び、ルーツと5つの味の強さを推定します。例文を書き換えたり、自分で説明を書いたりできます。`,
    branchDescription: '各 API が選んだルーツに対応する料理候補から、料理の判定結果を表示します。本のジャンルの2段階版と同じく、全ルーツの問いを一度に送ります。5つの味は個別に判定します。',
  },
}

const dishOptions = (dishes: string[]) => dishes.map((value) => ({ value, description: '' }))

function buildFoodSamples(locale: Locale): SampleDefinition[] {
  const copy = text[locale]
  const samples = FOOD_CLUES.map((clue) => ({ ...clue[locale], note: clue[locale].text }))
  const dish: ChoiceQuestion = {
    kind: 'choice',
    name: 'dish',
    instructions: copy.dishQuestion,
    options: dishOptions(FOOD_ROOTS.flatMap((root) => root.dishes)),
  }
  const root: ChoiceQuestion = {
    kind: 'choice',
    name: 'root',
    instructions: copy.rootQuestion,
    options: FOOD_ROOTS.map((group) => ({
      value: group.names[locale],
      description: group.dishes.join(', '),
    })),
  }
  const branches: ChoiceQuestion[] = FOOD_ROOTS.map((group) => ({
    kind: 'choice',
    name: `dish_${group.id}`,
    instructions: copy.branchQuestion(group.names[locale]),
    options: dishOptions(group.dishes),
  }))
  const tasteLevels = copy.tasteScale.map((description, index) => ({ value: String(index + 1), description }))
  const tastes: ChoiceQuestion[] = TASTES.map((taste) => ({
    kind: 'choice',
    name: taste.id,
    instructions: copy.tasteQuestion(taste[locale]),
    options: tasteLevels,
  }))

  return [
    {
      id: 'guess-japanese-food',
      purpose: 'stress',
      title: `${copy.title} · ${copy.flat}`,
      description: copy.flatDescription(dish.options.length),
      textOnly: true,
      questions: [dish, root, ...tastes],
      samples,
    },
    {
      id: 'guess-japanese-food-by-root',
      purpose: 'stress',
      title: `${copy.title} · ${copy.twoStage}`,
      description: copy.branchDescription,
      textOnly: true,
      questions: [root, ...branches, ...tastes],
      choiceBranches: {
        selector: root.name,
        resultQuestion: dish,
        byChoice: Object.fromEntries(root.options.map(({ value }, index) => [value, branches[index].name])),
      },
      samples,
    },
  ]
}

export const JAPANESE_FOOD_SAMPLES = {
  ja: buildFoodSamples('ja'),
  en: buildFoodSamples('en'),
}
