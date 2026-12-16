const { PrismaClient } = require('@prisma/client');
const config = require('../src/config/default');

const prisma = new PrismaClient();
const img = (n) => `/uploads/seed/${n}.svg`;

const products = [
  {
    imageUrl: img('lamb-shashlik'), category: 'shashlik', price: 38000, oldPrice: 42000, sortOrder: 1,
    name: { uz: "Qo'y go'shtli shashlik", ru: 'Шашлык из баранины', en: 'Lamb Shashlik', ar: 'شاشليك لحم الضأن' },
    description: {
      uz: "Mangalda pishirilgan yumshoq qo'y go'shti va dumba yog'i. Piyoz va ko'katlar bilan tortiladi.",
      ru: 'Нежная баранина с курдючным жиром на мангале. Подаётся с луком и зеленью.',
      en: 'Tender lamb with tail fat grilled over charcoal. Served with onion and fresh herbs.',
      ar: 'لحم ضأن طري مع دهن الألية مشوي على الفحم. يقدم مع البصل والأعشاب الطازجة.',
    },
    ingredients: {
      uz: ["Qo'y go'shti", "Dumba yog'i", 'Piyoz', 'Zira', 'Ko\'katlar'],
      ru: ['Баранина', 'Курдючный жир', 'Лук', 'Зира', 'Зелень'],
      en: ['Lamb', 'Tail fat', 'Onion', 'Cumin', 'Herbs'],
      ar: ['لحم ضأن', 'دهن الألية', 'بصل', 'كمون', 'أعشاب'],
    },
  },
  {
    imageUrl: img('beef-shashlik'), category: 'shashlik', price: 35000, sortOrder: 2,
    name: { uz: "Mol go'shtli shashlik", ru: 'Шашлык из говядины', en: 'Beef Shashlik', ar: 'شاشليك لحم البقر' },
    description: {
      uz: "Marinadlangan mol go'shti bo'laklari, piyoz bilan almashtirib mangalda pishirilgan.",
      ru: 'Маринованная говядина, нанизанная с луком и приготовленная на углях.',
      en: 'Marinated beef cubes skewered with onion and grilled over hot coals.',
      ar: 'مكعبات لحم بقر متبلة مع البصل ومشوية على الفحم.',
    },
    ingredients: {
      uz: ["Mol go'shti", 'Piyoz', 'Qora murch', 'Zira', 'Pomidor'],
      ru: ['Говядина', 'Лук', 'Чёрный перец', 'Зира', 'Помидор'],
      en: ['Beef', 'Onion', 'Black pepper', 'Cumin', 'Tomato'],
      ar: ['لحم بقر', 'بصل', 'فلفل أسود', 'كمون', 'طماطم'],
    },
  },
  {
    imageUrl: img('chicken-shashlik'), category: 'shashlik', price: 28000, oldPrice: 32000, sortOrder: 3,
    name: { uz: 'Tovuq shashlik', ru: 'Шашлык из курицы', en: 'Chicken Shashlik', ar: 'شاشليك الدجاج' },
    description: {
      uz: "Tovuq filesi bolgar qalampiri bilan. Yengil, shirali va xushbo'y.",
      ru: 'Куриное филе с болгарским перцем. Лёгкий, сочный и ароматный.',
      en: 'Chicken fillet with bell peppers. Light, juicy and aromatic.',
      ar: 'فيليه دجاج مع الفلفل الحلو. خفيف وغني بالعصارة والنكهة.',
    },
    ingredients: {
      uz: ['Tovuq filesi', 'Bolgar qalampiri', 'Piyoz', 'Qatiq marinadi'],
      ru: ['Куриное филе', 'Болгарский перец', 'Лук', 'Маринад на катыке'],
      en: ['Chicken fillet', 'Bell pepper', 'Onion', 'Yogurt marinade'],
      ar: ['فيليه دجاج', 'فلفل حلو', 'بصل', 'تتبيلة اللبن'],
    },
  },
  {
    imageUrl: img('liver-kabob'), category: 'shashlik', price: 30000, sortOrder: 4,
    name: { uz: 'Jigar kabob', ru: 'Кебаб из печени', en: 'Liver Kebab', ar: 'كباب الكبدة' },
    description: {
      uz: "Qo'y jigari dumba yog'i bilan — klassik o'zbek mangal taomi.",
      ru: 'Баранья печень с курдючным жиром — классика узбекского мангала.',
      en: 'Lamb liver with tail fat — a classic of the Uzbek mangal.',
      ar: 'كبدة ضأن مع دهن الألية — طبق كلاسيكي من المشويات الأوزبكية.',
    },
    ingredients: {
      uz: ["Qo'y jigari", "Dumba yog'i", 'Piyoz', 'Zira'],
      ru: ['Баранья печень', 'Курдючный жир', 'Лук', 'Зира'],
      en: ['Lamb liver', 'Tail fat', 'Onion', 'Cumin'],
      ar: ['كبدة ضأن', 'دهن الألية', 'بصل', 'كمون'],
    },
  },
  {
    imageUrl: img('lula-kabob'), category: 'kabob', price: 32000, oldPrice: 36000, sortOrder: 5,
    name: { uz: 'Lula kabob', ru: 'Люля-кебаб', en: 'Lula Kebab', ar: 'كباب لولا' },
    description: {
      uz: "Qo'l bilan qiyma qilingan go'sht, ziravorlar bilan sixda pishirilgan.",
      ru: 'Рубленое мясо со специями, приготовленное на шампуре.',
      en: 'Hand-minced meat with spices, grilled on a skewer.',
      ar: 'لحم مفروم يدويًا مع البهارات، مشوي على السيخ.',
    },
    ingredients: {
      uz: ["Qiyma go'sht", 'Piyoz', 'Zira', 'Qizil qalampir', 'Ko\'katlar'],
      ru: ['Рубленое мясо', 'Лук', 'Зира', 'Красный перец', 'Зелень'],
      en: ['Minced meat', 'Onion', 'Cumin', 'Red pepper', 'Herbs'],
      ar: ['لحم مفروم', 'بصل', 'كمون', 'فلفل أحمر', 'أعشاب'],
    },
  },
  {
    imageUrl: img('chicken-wings'), category: 'kabob', price: 30000, sortOrder: 6,
    name: { uz: 'Qanotchalar', ru: 'Куриные крылышки', en: 'Chicken Wings', ar: 'أجنحة الدجاج' },
    description: {
      uz: 'Mangalda qizartirilgan tovuq qanotlari, maxsus sous bilan.',
      ru: 'Куриные крылья на мангале с фирменным соусом.',
      en: 'Charcoal-grilled chicken wings with our house sauce.',
      ar: 'أجنحة دجاج مشوية على الفحم مع صلصتنا الخاصة.',
    },
    ingredients: {
      uz: ['Tovuq qanotlari', 'Sarimsoq', 'Paprika', 'Maxsus sous'],
      ru: ['Куриные крылья', 'Чеснок', 'Паприка', 'Фирменный соус'],
      en: ['Chicken wings', 'Garlic', 'Paprika', 'House sauce'],
      ar: ['أجنحة دجاج', 'ثوم', 'بابريكا', 'صلصة خاصة'],
    },
  },
  {
    imageUrl: img('mangal-set'), category: 'set', price: 189000, oldPrice: 220000, sortOrder: 7,
    name: { uz: 'Mangal assorti (3–4 kishilik)', ru: 'Ассорти мангал (на 3–4)', en: 'Mangal Platter (for 3–4)', ar: 'تشكيلة مشويات (لـ 3–4 أشخاص)' },
    description: {
      uz: "Qo'y, mol va tovuq shashliklari, lula kabob, non va salat — butun oila uchun.",
      ru: 'Шашлык из баранины, говядины и курицы, люля, лепёшка и салат — для всей семьи.',
      en: 'Lamb, beef and chicken shashlik, lula kebab, bread and salad — for the whole family.',
      ar: 'شاشليك ضأن وبقر ودجاج، كباب لولا، خبز وسلطة — للعائلة كلها.',
    },
    ingredients: {
      uz: ["Qo'y shashlik × 2", "Mol shashlik × 2", 'Tovuq shashlik × 2', 'Lula × 2', 'Tandir non', 'Achchiq-chuchuk'],
      ru: ['Баранина × 2', 'Говядина × 2', 'Курица × 2', 'Люля × 2', 'Тандыр нон', 'Ачичук'],
      en: ['Lamb × 2', 'Beef × 2', 'Chicken × 2', 'Lula × 2', 'Tandoor bread', 'Achichuk salad'],
      ar: ['ضأن × 2', 'بقر × 2', 'دجاج × 2', 'لولا × 2', 'خبز التنور', 'سلطة أتشيتشوك'],
    },
  },
  {
    imageUrl: img('tandir-non'), category: 'garnir', price: 6000, sortOrder: 8,
    name: { uz: 'Tandir non', ru: 'Тандырная лепёшка', en: 'Tandoor Bread', ar: 'خبز التنور' },
    description: {
      uz: 'Issiqqina, tandirda yopilgan sedanali non.',
      ru: 'Горячая лепёшка из тандыра с чернушкой.',
      en: 'Hot bread baked in a clay tandoor, topped with nigella seeds.',
      ar: 'خبز ساخن مخبوز في التنور مع حبة البركة.',
    },
    ingredients: {
      uz: ['Un', 'Sut', 'Sedana', 'Kunjut'],
      ru: ['Мука', 'Молоко', 'Чернушка', 'Кунжут'],
      en: ['Flour', 'Milk', 'Nigella', 'Sesame'],
      ar: ['دقيق', 'حليب', 'حبة البركة', 'سمسم'],
    },
  },
  {
    imageUrl: img('achchiq-chuchuk'), category: 'garnir', price: 15000, sortOrder: 9,
    name: { uz: 'Achchiq-chuchuk', ru: 'Салат ачичук', en: 'Achichuk Salad', ar: 'سلطة أتشيتشوك' },
    description: {
      uz: 'Pomidor, piyoz va rayhondan tayyorlangan yengil salat — shashlikka eng zo\'r hamroh.',
      ru: 'Лёгкий салат из помидоров, лука и базилика — лучший спутник шашлыка.',
      en: 'Fresh tomato, onion and basil salad — the perfect partner for shashlik.',
      ar: 'سلطة طماطم وبصل وريحان طازجة — الرفيق المثالي للشاشليك.',
    },
    ingredients: {
      uz: ['Pomidor', 'Piyoz', 'Rayhon', 'Qora murch'],
      ru: ['Помидоры', 'Лук', 'Базилик', 'Чёрный перец'],
      en: ['Tomato', 'Onion', 'Basil', 'Black pepper'],
      ar: ['طماطم', 'بصل', 'ريحان', 'فلفل أسود'],
    },
  },
  {
    imageUrl: img('cola'), category: 'ichimlik', price: 9000, upsellPrice: 5000, sortOrder: 10,
    name: { uz: 'Coca-Cola 0.5 L', ru: 'Coca-Cola 0,5 л', en: 'Coca-Cola 0.5 L', ar: 'كوكا كولا 0.5 لتر' },
    description: {
      uz: 'Muzdek ichimlik.',
      ru: 'Холодный напиток.',
      en: 'Ice-cold drink.',
      ar: 'مشروب بارد.',
    },
    ingredients: { uz: [], ru: [], en: [], ar: [] },
  },
  {
    imageUrl: img('green-tea'), category: 'ichimlik', price: 8000, sortOrder: 11,
    name: { uz: "Ko'k choy (choynak)", ru: 'Зелёный чай (чайник)', en: 'Green Tea (pot)', ar: 'شاي أخضر (إبريق)' },
    description: {
      uz: "Choynakda damlangan ko'k choy.",
      ru: 'Зелёный чай, заваренный в чайнике.',
      en: 'Green tea brewed in a traditional pot.',
      ar: 'شاي أخضر يُحضّر في إبريق تقليدي.',
    },
    ingredients: { uz: [], ru: [], en: [], ar: [] },
  },
];

async function main() {
  const count = await prisma.product.count();
  if (count === 0) {
    await prisma.product.createMany({ data: products });
    console.log(`✅ ${products.length} ta mahsulot qo'shildi`);
  } else {
    console.log(`ℹ️  Bazada allaqachon ${count} ta mahsulot bor — seed o'tkazib yuborildi`);
  }
  for (const [key, value] of Object.entries(config.defaultSettings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log('✅ Sozlamalar tayyor');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
