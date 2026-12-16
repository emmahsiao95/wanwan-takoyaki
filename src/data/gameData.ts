import {
  CompletedOrderReview,
  CustomerOrder,
  CustomerProfile,
  FillingItem,
  PlayerProgress,
  RoundSummary,
  SauceItem,
  ShopItem,
} from '../types/game';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_night_market_stall_1796807087856.jpg';

export const CUSTOMER_PROFILES: CustomerProfile[] = [
  {
    id: 'axiang',
    name: '夜市大學生 · 阿翔',
    avatar: '/src/assets/images/avatar_student_axiang_1796807086949.jpg',
    quotes: [
      '「剛下課超餓，幫我多加料！」',
      '「老闆，我要趁熱吃最酥的那種！」',
      '「社團練完舞就是要來一盒章魚燒！」',
    ],
  },
  {
    id: 'peiqi',
    name: '加班上班族 · 佩琪',
    avatar: '/src/assets/images/avatar_worker_peiqi_1796807089013.jpg',
    quotes: [
      '「終於下班了，想要牽絲起司療癒一下～」',
      '「今天開會開好久，多淋一點美乃滋！」',
      '「順路外帶一盒當宵夜，麻煩火候顧好喔！」',
    ],
  },
  {
    id: 'meiling',
    name: '巷口美食阿姨 · 美玲',
    avatar: '/src/assets/images/avatar_auntie_meiling_1796807088508.jpg',
    quotes: [
      '「少年仔，料要放實在，外皮要烤酥喔！」',
      '「重口味一點才夠味啦，幫我加好加滿！」',
      '「我孫子最愛這味，配料別漏掉囉！」',
    ],
    prefersSpicy: true,
  },
  {
    id: 'laochen',
    name: '宵夜老饕 · 陳伯',
    avatar: '/src/assets/images/avatar_foodie_laochen_1796807089105.jpg',
    quotes: [
      '「內行人就愛這口外酥內軟的古早味！」',
      '「海味配柴魚片最對味，看你手藝了！」',
      '「吃遍整條夜市，就等你這盒熱騰騰上桌！」',
    ],
  },
  {
    id: 'xiaoyu',
    name: '打卡女孩 · 小羽',
    avatar: '/src/assets/images/avatar_foodie_xiaoyu_1796807089740.jpg',
    quotes: [
      '「這盒要拍限動的，醬汁一定要淋得漂漂亮亮！」',
      '「麻糬加起司超邪惡，但宵夜就是要這樣吃！」',
      '「聽說這攤可以客製夾料，我要特調口味！」',
    ],
  },
];

export const BASE_FILLINGS: FillingItem[] = [
  {
    id: 'octopus',
    name: '彈牙章魚塊',
    price: 15,
    category: 'seafood',
    color: '#9E3304',
    bgColor: '#FFF1EB',
    dotColor: '#C2410C',
    iconKey: 'octopus',
  },
  {
    id: 'shrimp',
    name: '鮮甜蝦仁',
    price: 15,
    category: 'seafood',
    color: '#C2410C',
    bgColor: '#FFF3EC',
    dotColor: '#EA580C',
    iconKey: 'shrimp',
  },
  {
    id: 'bacon',
    name: '煙燻培根',
    price: 10,
    category: 'seafood',
    color: '#B91C1C',
    bgColor: '#FEF2F2',
    dotColor: '#DC2626',
    iconKey: 'bacon',
  },
  {
    id: 'corn',
    name: '香甜玉米',
    price: 10,
    category: 'veggie',
    color: '#A16207',
    bgColor: '#FEFCE8',
    dotColor: '#EAB308',
    iconKey: 'corn',
  },
  {
    id: 'cabbage',
    name: '脆口高麗菜',
    price: 5,
    category: 'veggie',
    color: '#15803D',
    bgColor: '#F0FDF4',
    dotColor: '#22C55E',
    iconKey: 'cabbage',
  },
  {
    id: 'scallion',
    name: '翠綠蔥花',
    price: 5,
    category: 'veggie',
    color: '#0F766E',
    bgColor: '#F0FDFA',
    dotColor: '#14B8A6',
    iconKey: 'scallion',
  },
  {
    id: 'cheese',
    name: '牽絲起司',
    price: 15,
    category: 'cheese',
    color: '#B45309',
    bgColor: '#FFFBEB',
    dotColor: '#F59E0B',
    iconKey: 'cheese',
  },
  {
    id: 'mochi',
    name: '日式麻糬',
    price: 10,
    category: 'cheese',
    color: '#BE185D',
    bgColor: '#FDF2F8',
    dotColor: '#F9A8D4',
    iconKey: 'mochi',
  },
  {
    id: 'roe',
    name: '明太子丁',
    price: 15,
    category: 'seafood',
    color: '#1D4ED8',
    bgColor: '#EFF6FF',
    dotColor: '#F97316',
    iconKey: 'roe',
  },
];

export const SPECIAL_FILLINGS: FillingItem[] = [
  {
    id: 'basil_chicken',
    name: '九層塔鹹水雞丁',
    price: 20,
    category: 'seafood',
    color: '#0F766E',
    bgColor: '#ECFDF5',
    dotColor: '#10B981',
    iconKey: 'chicken',
    shopId: 'shop_basil_chicken',
  },
  {
    id: 'century_egg',
    name: 'Q彈松花皮蛋丁',
    price: 15,
    category: 'cheese',
    color: '#334155',
    bgColor: '#F1F5F9',
    dotColor: '#475569',
    iconKey: 'centuryEgg',
    shopId: 'shop_century_egg',
  },
  {
    id: 'scallop',
    name: '極鮮干貝柱',
    price: 35,
    category: 'seafood',
    color: '#9E3304',
    bgColor: '#FFF7ED',
    dotColor: '#FDBA74',
    iconKey: 'scallop',
    shopId: 'shop_scallop',
  },
];

export const BASE_SAUCES: SauceItem[] = [
  {
    id: 'soy_paste',
    name: '經典醬油膏',
    kind: '醬汁',
    color: '#5C2610',
    pattern: 'drizzle',
    iconKey: 'soy',
  },
  {
    id: 'japanese_mayo',
    name: '日式美乃滋',
    kind: '醬汁',
    color: '#FFFBEB',
    pattern: 'zigzag',
    iconKey: 'mayo',
  },
  {
    id: 'honey_mustard',
    name: '蜂蜜芥末',
    kind: '醬汁',
    color: '#EAB308',
    pattern: 'zigzag',
    iconKey: 'mustard',
  },
  {
    id: 'thai_chili',
    name: '泰式酸辣醬',
    kind: '醬汁',
    color: '#DC2626',
    pattern: 'drizzle',
    iconKey: 'chili',
  },
  {
    id: 'bonito',
    name: '會跳舞柴魚片',
    kind: '撒料',
    color: '#D97706',
    pattern: 'flakes',
    iconKey: 'bonito',
  },
  {
    id: 'nori',
    name: '海苔粉',
    kind: '撒料',
    color: '#15803D',
    pattern: 'powder',
    iconKey: 'nori',
  },
];

export const SPECIAL_SAUCES: SauceItem[] = [
  {
    id: 'truffle_mayo',
    name: '黑松露美乃滋',
    kind: '醬汁',
    color: '#44403C',
    pattern: 'zigzag',
    iconKey: 'truffle',
    shopId: 'shop_truffle_mayo',
  },
  {
    id: 'mala_oil',
    name: '夜市椒麻紅油',
    kind: '醬汁',
    color: '#B91C1C',
    pattern: 'drizzle',
    iconKey: 'mala',
    shopId: 'shop_mala_oil',
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop_basil_chicken',
    name: '九層塔鹹水雞丁',
    category: 'filling',
    categoryLabel: '特色內餡',
    badge: '出餐單價 +NT$ 20',
    description: '台式鹹水雞靈魂！鮮嫩雞胸丁拌入九層塔香，解鎖高人氣台味訂單。',
    price: 380,
    iconBg: '#00665E',
    iconKey: 'chicken',
  },
  {
    id: 'shop_century_egg',
    name: 'Q彈松花皮蛋丁',
    category: 'filling',
    categoryLabel: '特色內餡',
    badge: '熟客小費 +25%',
    description: '老饕最愛暗黑創意料！濃郁蛋黃與焦脆章魚燒外皮意外絕配。',
    price: 450,
    iconBg: '#1E242B',
    iconKey: 'centuryEgg',
  },
  {
    id: 'shop_scallop',
    name: '極鮮干貝柱',
    category: 'filling',
    categoryLabel: '特色內餡',
    badge: '出餐單價 +NT$ 35',
    description: '整顆嫩煎干貝取代傳統章魚，瞬間拉高夜市豪華海鮮身價。',
    price: 680,
    iconBg: '#9E3304',
    iconKey: 'scallop',
  },
  {
    id: 'shop_truffle_mayo',
    name: '黑松露美乃滋',
    category: 'sauce',
    categoryLabel: '特調醬料',
    badge: '淋醬評分 +15%',
    description: '法式松露香氣融入日式美乃滋，淋上去立刻變成精品級章魚燒。',
    price: 520,
    iconBg: '#F3E8A6',
    iconKey: 'truffle',
  },
  {
    id: 'shop_mala_oil',
    name: '夜市椒麻紅油',
    category: 'sauce',
    categoryLabel: '特調醬料',
    badge: '解鎖麻辣挑戰訂單',
    description: '手炒花椒辣油，專治重口味宵夜黨與愛吃辣的阿姨客人。',
    price: 420,
    iconBg: '#DC2626',
    iconKey: 'mala',
  },
  {
    id: 'shop_fast_grill',
    name: '鑄鐵速熱 12 孔盤',
    category: 'equipment',
    categoryLabel: '攤車設備',
    badge: '烘烤速度 +30%',
    description: '導熱均勻不沾黏，翻面加熱速度提升 30%，再也不怕客人等太久。',
    price: 900,
    iconBg: '#0259C9',
    iconKey: 'grill',
  },
];

export const DEFAULT_PROGRESS: PlayerProgress = {
  coins: 450,
  bestRevenue: 1280,
  roundsCompleted: 0,
  unlockedShopIds: [],
  activeShopIds: [],
  savedCreations: [],
  soundEnabled: true,
};

const STORAGE_KEY = 'wanwan_takoyaki_save_v1';

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_PROGRESS.coins,
      bestRevenue: typeof parsed.bestRevenue === 'number' ? parsed.bestRevenue : DEFAULT_PROGRESS.bestRevenue,
      roundsCompleted:
        typeof parsed.roundsCompleted === 'number' ? parsed.roundsCompleted : DEFAULT_PROGRESS.roundsCompleted,
      unlockedShopIds: Array.isArray(parsed.unlockedShopIds) ? parsed.unlockedShopIds : [],
      activeShopIds: Array.isArray(parsed.activeShopIds) ? parsed.activeShopIds : [],
      savedCreations: Array.isArray(parsed.savedCreations) ? parsed.savedCreations : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAvailableFillings(activeShopIds: string[]): FillingItem[] {
  return [
    ...BASE_FILLINGS,
    ...SPECIAL_FILLINGS.filter((item) => item.shopId && activeShopIds.includes(item.shopId)),
  ];
}

export function getAvailableSauces(activeShopIds: string[]): SauceItem[] {
  return [
    ...BASE_SAUCES,
    ...SPECIAL_SAUCES.filter((item) => item.shopId && activeShopIds.includes(item.shopId)),
  ];
}

export function getAllFillingsMap(): Record<string, FillingItem> {
  const map: Record<string, FillingItem> = {};
  for (const item of [...BASE_FILLINGS, ...SPECIAL_FILLINGS]) {
    map[item.id] = item;
  }
  return map;
}

export function getAllSaucesMap(): Record<string, SauceItem> {
  const map: Record<string, SauceItem> = {};
  for (const item of [...BASE_SAUCES, ...SPECIAL_SAUCES]) {
    map[item.id] = item;
  }
  return map;
}

function pickRandomDistinct<T>(list: T[], count: number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function generateCustomerOrder(
  orderNumber: number,
  activeShopIds: string[]
): CustomerOrder {
  const fillingsPool = getAvailableFillings(activeShopIds);
  const saucesPool = getAvailableSauces(activeShopIds);

  // First order uses 阿翔 classic preset to greet player cleanly
  if (orderNumber === 1) {
    const axiang = CUSTOMER_PROFILES[0];
    return {
      orderNumber,
      customer: axiang,
      quote: axiang.quotes[0],
      requiredFillings: ['octopus', 'corn', 'cabbage'],
      requiredSauces: ['soy_paste', 'japanese_mayo', 'bonito'],
      basePrice: 75,
    };
  }

  // Subsequent orders rotate cleanly through customers with variety
  const customerIndex = (orderNumber - 1) % CUSTOMER_PROFILES.length;
  const customer = CUSTOMER_PROFILES[customerIndex];
  const quote = customer.quotes[Math.floor(Math.random() * customer.quotes.length)];

  const fillingCount = orderNumber >= 4 ? 3 : Math.random() > 0.35 ? 3 : 2;
  const sauceCount = Math.random() > 0.45 ? 3 : 2;

  const chosenFillings = pickRandomDistinct(fillingsPool, fillingCount);
  const liquidSauces = saucesPool.filter((s) => s.kind === '醬汁');
  const toppings = saucesPool.filter((s) => s.kind === '撒料');

  const chosenSauces: SauceItem[] = [];
  if (customer.prefersSpicy && activeShopIds.includes('shop_mala_oil')) {
    const mala = liquidSauces.find((s) => s.id === 'mala_oil');
    if (mala) chosenSauces.push(mala);
  }
  const remainingLiquidNeeded = Math.max(1, sauceCount - 1) - chosenSauces.length;
  if (remainingLiquidNeeded > 0) {
    const restLiquid = liquidSauces.filter((s) => !chosenSauces.some((c) => c.id === s.id));
    chosenSauces.push(...pickRandomDistinct(restLiquid, remainingLiquidNeeded));
  }
  if (chosenSauces.length < sauceCount && toppings.length > 0) {
    chosenSauces.push(...pickRandomDistinct(toppings, sauceCount - chosenSauces.length));
  }

  const fillingCost = chosenFillings.reduce((sum, f) => sum + f.price, 0);
  const basePrice = 45 + fillingCost;

  return {
    orderNumber,
    customer,
    quote,
    requiredFillings: chosenFillings.map((f) => f.id),
    requiredSauces: chosenSauces.map((s) => s.id),
    basePrice,
  };
}

export function evaluateServedOrder(params: {
  order: CustomerOrder;
  fillingsUsed: string[];
  saucesUsed: string[];
  heat: number;
  currentCombo: number;
  activeShopIds: string[];
}): { review: CompletedOrderReview; nextCombo: number } {
  const { order, fillingsUsed, saucesUsed, heat, currentCombo, activeShopIds } = params;

  const reqFillSet = new Set(order.requiredFillings);
  const reqSauceSet = new Set(order.requiredSauces);
  const usedFillSet = new Set(fillingsUsed);
  const usedSauceSet = new Set(saucesUsed);

  let matchedFillings = 0;
  reqFillSet.forEach((id) => {
    if (usedFillSet.has(id)) matchedFillings++;
  });
  const extraFillings = [...usedFillSet].filter((id) => !reqFillSet.has(id)).length;

  let matchedSauces = 0;
  reqSauceSet.forEach((id) => {
    if (usedSauceSet.has(id)) matchedSauces++;
  });
  const extraSauces = [...usedSauceSet].filter((id) => !reqSauceSet.has(id)).length;

  const totalRequired = reqFillSet.size + reqSauceSet.size;
  const totalMatched = matchedFillings + matchedSauces;
  const wrongPenalty = (extraFillings + extraSauces) * 0.5;
  const rawAccuracy = Math.max(0, ((totalMatched - wrongPenalty) / totalRequired) * 100);
  const accuracy = Math.round(Math.min(100, rawAccuracy));

  const perfectHeat = heat >= 65 && heat <= 92;
  const burntHeat = heat > 92;
  const underHeat = heat < 65;

  const isExactMatch =
    matchedFillings === reqFillSet.size &&
    matchedSauces === reqSauceSet.size &&
    extraFillings === 0 &&
    extraSauces === 0;

  let nextCombo = isExactMatch && !burntHeat ? currentCombo + 1 : 0;

  const baseRevenue = order.basePrice;
  const fillingBonus = Math.round((matchedFillings / Math.max(1, reqFillSet.size)) * 35);

  let heatTip = 0;
  if (perfectHeat) heatTip = 20;
  else if (!burntHeat && heat >= 50) heatTip = 10;

  if (activeShopIds.includes('shop_century_egg') && usedFillSet.has('century_egg')) {
    heatTip = Math.round(heatTip * 1.25) + 10;
  }

  let sauceMultiplier = 1;
  if (activeShopIds.includes('shop_truffle_mayo') && usedSauceSet.has('truffle_mayo')) {
    sauceMultiplier = 1.15;
  }

  const comboBonus = nextCombo >= 2 ? nextCombo * 10 : 0;

  const payout = Math.max(
    30,
    Math.round((baseRevenue + fillingBonus + heatTip) * (accuracy >= 70 ? 1 : 0.65) * sauceMultiplier) +
      comboBonus
  );

  let statusTag = '火候剛好';
  let rating = 4.5;

  if (isExactMatch && perfectHeat) {
    statusTag = '完美客製';
    rating = 5.0;
  } else if (burntHeat) {
    statusTag = '火候微焦';
    rating = 3.5;
  } else if (underHeat) {
    statusTag = '稍微偏軟';
    rating = 4.0;
  } else if (matchedSauces < reqSauceSet.size && matchedFillings === reqFillSet.size) {
    statusTag = '少一味撒料';
    rating = 4.5;
  } else if (matchedFillings < reqFillSet.size) {
    statusTag = '內餡有誤差';
    rating = 3.5;
  }

  return {
    review: {
      orderNumber: order.orderNumber,
      customer: order.customer,
      fillingsUsed,
      saucesUsed,
      payout,
      baseRevenue,
      fillingBonus,
      heatTip,
      comboBonus,
      rating,
      statusTag,
      accuracy,
    },
    nextCombo,
  };
}

export function buildRoundSummary(
  roundNumber: number,
  reviews: CompletedOrderReview[],
  maxCombo: number
): RoundSummary {
  const totalRevenue = reviews.reduce((sum, r) => sum + r.payout, 0);
  const baseRevenue = reviews.reduce((sum, r) => sum + r.baseRevenue, 0);
  const fillingBonus = reviews.reduce((sum, r) => sum + r.fillingBonus, 0);
  const heatTip = reviews.reduce((sum, r) => sum + r.heatTip, 0);
  const comboBonus = reviews.reduce((sum, r) => sum + r.comboBonus, 0);

  const averageAccuracy =
    reviews.length > 0
      ? Math.round(reviews.reduce((sum, r) => sum + r.accuracy, 0) / reviews.length)
      : 0;
  const averageRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0;

  let grade: 'S' | 'A' | 'B' = 'B';
  let gradeLabel = 'B 級夜市新星';
  let headline = '穩扎穩打！繼續練習熟客配料';

  if (reviews.length >= 3 && averageAccuracy >= 88) {
    grade = 'S';
    gradeLabel = 'S 級夜市神手';
    headline = '客人讚不絕口！完美收攤';
  } else if (reviews.length >= 2 && averageAccuracy >= 70) {
    grade = 'A';
    gradeLabel = 'A 級排隊名攤';
    headline = '攤位排隊熱賣！好評不斷';
  } else if (reviews.length === 0) {
    grade = 'B';
    gradeLabel = 'B 級暖身試烤';
    headline = '本輪尚未出餐，再挑戰一次！';
  }

  return {
    roundNumber,
    totalRevenue,
    baseRevenue,
    fillingBonus,
    heatTip,
    comboBonus,
    maxCombo,
    averageAccuracy,
    averageRating,
    grade,
    gradeLabel,
    headline,
    reviews,
  };
}
