import type {
  CatalogItem,
  DealCategoryTag,
  DealCourse,
  DishSpecGroup,
  FoodCategory,
  MarketCategory,
  MerchantInfo,
  PharmacyMed,
  PharmacyStore,
  SymbolItem,
} from '../types/domain'

/** 团购美食分类完整字典（按大众点评分类划分，共 39 项） */
export const DEAL_CATEGORY_OPTIONS: readonly DealCategoryTag[] = [
  '小吃快餐',
  '粤菜',
  '自助餐',
  '面包蛋糕甜品',
  '咖啡',
  '日式料理',
  '火锅',
  '西餐',
  '小龙虾',
  '鱼鲜海鲜',
  '烧烤烤串',
  '韩式料理',
  '川菜',
  '饮品',
  '水果生鲜',
  '粥粉面',
  '地方菜系',
  '面馆',
  '食品滋补',
  '湘菜',
  '特色菜',
  '烤肉',
  '螺蛳粉',
  '私房菜',
  '茶餐厅',
  '东北菜',
  '早茶',
  '家常菜',
  '北京菜',
  '农家菜',
  '东南亚菜',
  '新疆菜',
  '江浙菜',
  '素食',
  '创意菜',
  '非洲菜',
  '中东菜',
  '其他美食',
  '西北民间菜',
] as const

export const SERVICE_CATEGORIES = [
  '二手车买卖',
  '二手易货',
  '招工找工',
  '华人租房',
  '酒店预订',
  '接送机',
  '翻译陪同',
  '装修对接',
] as const

export const ZONES = ['全部区域', '海滨区', '中心区', '城南区'] as const

export const ADDRESSES = ['海滨区 · 海湾公寓 201', '中心区 · 阳光大厦 302']

export const MARKET_SLOTS = [
  '尽快送达 · 约 30 分钟',
  '明天 09:00–10:00',
  '明天 14:00–15:00',
  '明天 17:00–18:00',
]

export const FOOD_UTENSILS = ['无需餐具', '1 人份', '2 人份', '3 人份', '4 人份']

export const DEAL_RULES: [string, string][] = [
  ['有效期', '购买后 30 天内有效'],
  ['使用时间', '每日 10:00–21:00'],
  ['使用方式', '到店出示团购券，核销后使用'],
  ['退款说明', '未使用可申请退款，核销后不可退'],
]

export const SUPPORT_FAQS = [
  {
    q: '如何联系商家？',
    a: '在本地服务中选择商品，点击「联系商家」查看可用渠道。',
  },
  {
    q: '如何支付订单？',
    a: '外卖结算可选择微信支付或线下美元支付。当前为模拟体验。',
  },
  {
    q: '如何查看我的订单？',
    a: '打开「我的」查看订单和到店券。',
  },
]

export const HOME_TILE_PAGE_1: SymbolItem[] = [
  { id: 9, name: '美食团购', icon: '/static/icons/sym-coupon.svg', color: '#FF5458', action: 'deals' },
  { id: 10, name: '外卖到家', icon: '/static/icons/sym-meal.svg', color: '#FF861F', action: 'food' },
  { id: 11, name: '超市便利', icon: '/static/icons/sym-mart.svg', color: '#20B57D', action: 'market' },
  { id: 15, name: '药房配送', icon: '/static/icons/sym-pharmacy.svg', color: '#FB697E', action: 'pharmacy' },
  { id: 3, name: '华人租房', icon: '/static/icons/sym-house.svg', color: '#23B491', action: 'local', categoryId: 3 },
  { id: 0, name: '二手车买卖', icon: '/static/icons/sym-car.svg', color: '#448DFA', action: 'local', categoryId: 0 },
  { id: 1, name: '二手易货', icon: '/static/icons/sym-swap.svg', color: '#FF9646', action: 'local', categoryId: 1 },
  { id: 2, name: '招工找工', icon: '/static/icons/sym-job.svg', color: '#865AF1', action: 'local', categoryId: 2 },
  { id: 4, name: '酒店预订', icon: '/static/icons/sym-hotel.svg', color: '#EF6399', action: 'local', categoryId: 4 },
  { id: 8, name: '全部服务', icon: '/static/icons/sym-all.svg', color: '#6E69D9', action: 'all' },
]

/** V2.22: 首页第二页保留接送机、翻译陪同、装修对接、我的订单和团购券，第二行预留空位不显示占位按钮 */
export const HOME_TILE_PAGE_2: SymbolItem[] = [
  { id: 5, name: '接送机', icon: '/static/icons/sym-airport.svg', color: '#3EAFF1', action: 'local', categoryId: 5 },
  { id: 6, name: '翻译陪同', icon: '/static/icons/sym-translate.svg', color: '#F5A616', action: 'local', categoryId: 6 },
  { id: 7, name: '装修对接', icon: '/static/icons/sym-decor.svg', color: '#FB775A', action: 'local', categoryId: 7 },
  { id: 16, name: '我的订单', icon: '/static/icons/sym-orders.svg', color: '#6083ED', action: 'orders' },
  { id: 9, name: '团购券', icon: '/static/icons/sym-coupon.svg', color: '#FF5458', action: 'coupons' },
]

export const LOCAL_CATEGORY_TILES: SymbolItem[] = [
  { id: 0, name: '二手车买卖', icon: '/static/icons/sym-car.svg', color: '#448DFA', action: 'local', categoryId: 0 },
  { id: 1, name: '二手易货', icon: '/static/icons/sym-swap.svg', color: '#FF9646', action: 'local', categoryId: 1 },
  { id: 2, name: '招工找工', icon: '/static/icons/sym-job.svg', color: '#865AF1', action: 'local', categoryId: 2 },
  { id: 3, name: '华人租房', icon: '/static/icons/sym-house.svg', color: '#23B491', action: 'local', categoryId: 3 },
  { id: 4, name: '酒店预订', icon: '/static/icons/sym-hotel.svg', color: '#EF6399', action: 'local', categoryId: 4 },
  { id: 5, name: '接送机', icon: '/static/icons/sym-airport.svg', color: '#3EAFF1', action: 'local', categoryId: 5 },
  { id: 6, name: '翻译陪同', icon: '/static/icons/sym-translate.svg', color: '#F5A616', action: 'local', categoryId: 6 },
  { id: 7, name: '装修对接', icon: '/static/icons/sym-decor.svg', color: '#FB775A', action: 'local', categoryId: 7 },
]

/** V2.23: 全部服务弹窗分组 */
export const SERVICE_DIRECTORY_GROUPS: { title: string; items: SymbolItem[] }[] = [
  {
    title: '美食与购物',
    items: [
      HOME_TILE_PAGE_1[0], // 美食团购
      HOME_TILE_PAGE_1[1], // 外卖到家
      HOME_TILE_PAGE_1[2], // 超市便利
      HOME_TILE_PAGE_1[3], // 药房配送
    ],
  },
  {
    title: '同城信息',
    items: [
      LOCAL_CATEGORY_TILES[3], // 华人租房
      LOCAL_CATEGORY_TILES[2], // 招工找工
      LOCAL_CATEGORY_TILES[0], // 二手车买卖
      LOCAL_CATEGORY_TILES[1], // 二手易货
    ],
  },
  {
    title: '出行与生活',
    items: [
      LOCAL_CATEGORY_TILES[4], // 酒店预订
      LOCAL_CATEGORY_TILES[5], // 接送机
      LOCAL_CATEGORY_TILES[6], // 翻译陪同
      LOCAL_CATEGORY_TILES[7], // 装修对接
    ],
  },
]

export const MERCHANTS: MerchantInfo[] = [
  {
    id: 0,
    name: '海岸小馆',
    rating: 4.9,
    distanceKm: 1.2,
    arrivalMinutes: 28,
    monthlySales: 630,
    deliveryFee: 2,
    zoneId: 1,
    zoneName: '海滨区',
    cuisineTag: '海滨区 · 家常菜 / 烧烤烤串 / 饮品',
    dealCategories: ['家常菜', '烧烤烤串', '饮品'],
    openHours: '10:00 – 21:00',
    coverImage: '/static/images/food-noodle.jpg',
    foodItemIds: [8, 10, 11, 12],
    dealItemIds: [14, 17],
  },
  {
    id: 1,
    name: '南洋食府',
    rating: 4.8,
    distanceKm: 2.3,
    arrivalMinutes: 35,
    monthlySales: 456,
    deliveryFee: 2,
    zoneId: 2,
    zoneName: '中心区',
    cuisineTag: '中心区 · 粤菜 / 家常菜',
    dealCategories: ['粤菜', '家常菜'],
    openHours: '10:00 – 21:00',
    coverImage: '/static/images/food-6.jpg',
    foodItemIds: [13, 9, 18],
    dealItemIds: [15],
  },
  {
    id: 2,
    name: '小巷火锅',
    rating: 4.7,
    distanceKm: 0.8,
    arrivalMinutes: 25,
    monthlySales: 385,
    deliveryFee: 2,
    zoneId: 3,
    zoneName: '城南区',
    cuisineTag: '城南区 · 火锅',
    dealCategories: ['火锅'],
    openHours: '10:00 – 21:00',
    coverImage: '/static/images/food-7.jpg',
    foodItemIds: [19, 20, 21],
    dealItemIds: [16],
  },
  {
    id: 3,
    name: '华人自营超市',
    rating: 4.9,
    distanceKm: 1.5,
    arrivalMinutes: 30,
    monthlySales: 1280,
    deliveryFee: 2,
    zoneId: 1,
    zoneName: '海滨区',
    cuisineTag: '自营直送 · 约 30 分钟送达',
    dealCategories: [],
    openHours: '08:00 – 22:00',
    coverImage: '/static/images/grocery-1.jpg',
    foodItemIds: [],
    dealItemIds: [],
  },
]

const AISLE_NAMES = [
  '水果鲜花', '蔬菜豆制品', '肉禽蛋', '海鲜水产', '乳品烘焙',
  '熟食快手菜', '冻品面点', '酒水饮料', '休闲零食', '粮油调味',
  '年货节', '火锅到家', '日用清洁', '个护美妆', '自营独家',
  '鲜烤烘焙', '烧烤', '营养早餐', '严选', '滋补季',
  '省心价', '轻食沙拉', '烘焙甜品', '微醺酒馆', '有机生活',
  '熟食卤味', '全球精选', '鲜切刺身', '方便速食', '纸品湿巾',
]

const AISLE_EXAMPLES = [
  '粉色郁金香', '鲜嫩春笋', '精选牛肉', '鲜活海鱼', '早餐牛奶',
  '即食八宝粥', '玉米水饺', '纯果汁', '薯片组合', '五谷杂粮',
  '年货礼盒', '火锅拼盘', '洗衣液', '滋润身体乳', '自营日用礼盒',
  '黄油可颂', '烧烤拼盘', '鲜肉小笼包', '严选礼袋', '滋补鸡汤',
  '家庭精选组合', '鲜蔬沙拉', '奶油蛋糕卷', '果味饮品', '有机蔬菜',
  '手撕烤鸡', '曲奇饼干', '三文鱼拼盘', '即食玉米', '柔软抽纸',
]

const AISLE_STOCKS: number[][] = [
  [31, 32, 33, 23, 22, 34], [24, 35], [25, 27, 36], [30, 37], [26, 38],
  [39, 59], [40], [41], [42, 60], [28, 29, 43],
  [44, 31], [45, 27, 30], [46, 63], [47], [48, 23],
  [49, 56], [50, 27], [51, 25, 26], [52, 33], [53],
  [54, 22, 24], [55, 24], [56, 49], [57], [58, 24],
  [59], [60, 31], [61, 30], [62, 39], [63],
]

export const MARKET_CATEGORIES: MarketCategory[] = AISLE_NAMES.map((name, idx) => ({
  id: idx,
  name,
  icon: `/static/images/mart-cat-${idx}.jpg`,
  itemIds: AISLE_STOCKS[idx],
}))

/** 美食外卖分类清单（参考淘宝闪购横向图标分类，后续可由后台动态配置） */
export const FOOD_CATEGORIES: FoodCategory[] = [
  { id: 0, name: '全部', icon: '/static/icons/fc-all.svg' },
  { id: 1, name: '奶茶咖啡', icon: '/static/icons/fc-tea.svg', dishIds: [11] },
  { id: 2, name: '解馋小吃', icon: '/static/icons/fc-snack.svg', dishIds: [10, 18, 20] },
  { id: 3, name: '便当简餐', icon: '/static/icons/fc-bento.svg', dishIds: [9, 12, 13] },
  { id: 4, name: '汉堡披萨', icon: '/static/icons/fc-pizza.svg', dishIds: [] },
  { id: 5, name: '粥食点心', icon: '/static/icons/fc-porridge.svg', dishIds: [10, 8] },
  { id: 6, name: '米粉汤面', icon: '/static/icons/fc-noodle.svg', dishIds: [8, 12] },
  { id: 7, name: '全球美食', icon: '/static/icons/fc-global.svg', dishIds: [] },
  { id: 8, name: '龙虾烧烤', icon: '/static/icons/fc-bbq.svg', dishIds: [18, 20] },
  { id: 9, name: '沙拉轻食', icon: '/static/icons/fc-salad.svg', dishIds: [20] },
  { id: 10, name: '地方菜系', icon: '/static/icons/fc-local.svg', dishIds: [8, 9, 13, 19, 21] },
]

function calcOriginalPrice(id: number, price: number, explicit?: number): number {
  if (explicit !== undefined) return explicit
  return price + (id >= 22 ? (id % 4) + 1 : Math.ceil(price * 0.25))
}

function buildCatalogItems(): CatalogItem[] {
  const list: CatalogItem[] = [
    // 0..7 本地服务展示型商品
    {
      id: 0, title: '丰田兰德酷路泽', subtitle: '2022年 · 3万公里', price: '$32,000',
      categoryId: 0, zoneId: 1, merchantName: '海岸车行', merchantId: -1,
      description: '白色越野车，自动挡，保养记录齐全。看车时间请与车行确认。',
      image: '/static/images/local-car.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 1, title: '海景两居室出租', subtitle: '两室一厅 · 家具齐全', price: '$500/月',
      categoryId: 3, zoneId: 1, merchantName: '滨海置业', merchantId: -1,
      description: '临海公寓，独立厨房，拎包入住。月租 500 美元，押一付一。',
      image: '/static/images/local-house.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 2, title: '招聘中文翻译', subtitle: '全职 · 包食宿', price: '$1,500/月',
      categoryId: 2, zoneId: 2, merchantName: '远洋贸易', merchantId: -1,
      description: '协助日常商务沟通与文件翻译，有中英口译经验者优先。',
      image: '/static/images/local-job.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 3, title: '微单相机换镜头', subtitle: '九成新 · 同城交换', price: '仅交换',
      categoryId: 1, zoneId: 3, merchantName: '南城数码', merchantId: -1,
      description: '含电池与原装充电器，希望交换同卡口广角镜头，支持当面检查。',
      image: '/static/images/local-camera.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 4, title: '海湾假日酒店', subtitle: '含双早 · 近海滩', price: '$68/晚',
      categoryId: 4, zoneId: 1, merchantName: '海湾假日酒店', merchantId: -1,
      description: '双人房，提供早餐与接机咨询，请提前联系确认空房。',
      image: '/static/images/local-hotel.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 5, title: '机场接送服务', subtitle: '七座商务车 · 提前预约', price: '$25/次',
      categoryId: 5, zoneId: 2, merchantName: '安心出行', merchantId: -1,
      description: '机场往返市区，行李较多请提前说明。',
      image: '/static/images/local-airport.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 6, title: '商务翻译陪同', subtitle: '中文 · 英语 · 索马里语', price: '面议',
      categoryId: 6, zoneId: 2, merchantName: '远洋翻译', merchantId: -1,
      description: '商务会议、日常陪同、文件翻译，按实际服务时长报价。',
      image: '/static/images/local-translate.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    {
      id: 7, title: '室内装修对接', subtitle: '住宅商铺 · 免费量房', price: '面议',
      categoryId: 7, zoneId: 3, merchantName: '南城装饰', merchantId: -1,
      description: '提供房屋翻新、店面设计及施工服务。',
      image: '/static/images/local-decor.jpg', isDeal: false, isMarket: false, isFood: false, isLocalService: true,
    },
    // 8..13 外卖菜品（含海岸小馆、南洋食府）
    {
      id: 8, title: '招牌牛肉面', subtitle: '慢炖牛腩 · 手工拉面', price: 8, originalPrice: calcOriginalPrice(8, 8),
      categoryId: -1, zoneId: 1, merchantName: '海岸小馆', merchantId: 0,
      description: '牛腩、手工面、青菜与香菜，现点现做。',
      image: '/static/images/food-noodle.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 9, title: '鲜虾炒饭', subtitle: '精选鲜虾 · 粒粒分明', price: 9, originalPrice: calcOriginalPrice(9, 9),
      categoryId: -1, zoneId: 2, merchantName: '南洋食府', merchantId: 1,
      description: '鲜虾、鸡蛋、青豆与香米。',
      image: '/static/images/food-4.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 10, title: '香煎锅贴', subtitle: '鲜肉馅 · 8只', price: 6, originalPrice: calcOriginalPrice(10, 6),
      categoryId: -1, zoneId: 1, merchantName: '海岸小馆', merchantId: 0,
      description: '现煎锅贴，配香醋。',
      image: '/static/images/food-3.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 11, title: '芒果冰茶', subtitle: '鲜切芒果 · 500ml', price: 4, originalPrice: calcOriginalPrice(11, 4),
      categoryId: -1, zoneId: 1, merchantName: '海岸小馆', merchantId: 0,
      description: '鲜芒果和茉莉绿茶。',
      image: '/static/images/food-2.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 12, title: '干炒牛河', subtitle: '大火快炒 · 锅气十足', price: 10, originalPrice: calcOriginalPrice(12, 10),
      categoryId: -1, zoneId: 1, merchantName: '海岸小馆', merchantId: 0,
      description: '牛肉、河粉、豆芽与韭黄。',
      image: '/static/images/food-5.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 13, title: '脆皮烧鸭饭', subtitle: '招牌烧味 · 配时蔬', price: 12, originalPrice: calcOriginalPrice(13, 12),
      categoryId: -1, zoneId: 2, merchantName: '南洋食府', merchantId: 1,
      description: '脆皮烧鸭、时令蔬菜与香米饭。',
      image: '/static/images/food-6.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    // 14..17 到店团购套餐
    {
      id: 14, title: '招牌烤鸡双人餐', subtitle: '双人享用 · 到店核销', price: 22, originalPrice: 32,
      categoryId: -2, zoneId: 1, merchantName: '海岸小馆', merchantId: 0,
      description: '香烤全鸡一只、拍黄瓜一份、米饭两份、芒果冰茶两杯。',
      image: '/static/images/food-0.jpg', isDeal: true, isMarket: false, isFood: false, isLocalService: false,
    },
    {
      id: 15, title: '家常小聚四人餐', subtitle: '四人享用 · 到店核销', price: 46, originalPrice: 62,
      categoryId: -2, zoneId: 2, merchantName: '南洋食府', merchantId: 1,
      description: '招牌鸡、麻婆豆腐、炒时蔬、红烧牛肉、米饭四份。',
      image: '/static/images/food-1.jpg', isDeal: true, isMarket: false, isFood: false, isLocalService: false,
    },
    {
      id: 16, title: '鸳鸯火锅双人餐', subtitle: '双人享用 · 到店核销', price: 29, originalPrice: 39,
      categoryId: -2, zoneId: 3, merchantName: '小巷火锅', merchantId: 2,
      description: '鸳鸯锅底、精选牛肉、鲜虾、时蔬和面条。',
      image: '/static/images/food-7.jpg', isDeal: true, isMarket: false, isFood: false, isLocalService: false,
    },
    {
      id: 17, title: '夏日果茶双杯', subtitle: '两杯任选 · 到店核销', price: 6, originalPrice: 8,
      categoryId: -2, zoneId: 1, merchantName: '海岸小馆', merchantId: 0,
      description: '两杯鲜果茶，糖度及冰量到店自选。',
      image: '/static/images/food-2.jpg', isDeal: true, isMarket: false, isFood: false, isLocalService: false,
    },
    // 18..21 更多外卖菜品
    {
      id: 18, title: '蜜汁烤鸡', subtitle: '招牌推荐 · 1 份', price: 16, originalPrice: calcOriginalPrice(18, 16),
      categoryId: -1, zoneId: 2, merchantName: '南洋食府', merchantId: 1,
      description: '蜜汁烤鸡，下单后新鲜制作。',
      image: '/static/images/food-0.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 19, title: '单人小火锅', subtitle: '招牌推荐 · 1 份', price: 15, originalPrice: calcOriginalPrice(19, 15),
      categoryId: -1, zoneId: 3, merchantName: '小巷火锅', merchantId: 2,
      description: '单人小火锅，下单后新鲜制作。',
      image: '/static/images/food-7.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 20, title: '蒜香拍黄瓜', subtitle: '招牌推荐 · 1 份', price: 4, originalPrice: calcOriginalPrice(20, 4),
      categoryId: -1, zoneId: 3, merchantName: '小巷火锅', merchantId: 2,
      description: '蒜香拍黄瓜，下单后新鲜制作。',
      image: '/static/images/food-8.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
    {
      id: 21, title: '双人热炒', subtitle: '招牌推荐 · 1 份', price: 18, originalPrice: calcOriginalPrice(21, 18),
      categoryId: -1, zoneId: 3, merchantName: '小巷火锅', merchantId: 2,
      description: '双人热炒，下单后新鲜制作。',
      image: '/static/images/food-1.jpg', isDeal: false, isMarket: false, isFood: true, isLocalService: false,
    },
  ]

  // 22..30 超市基础生鲜 9 款
  const freshNames = ['精选香蕉', '红富士苹果', '上海青', '新鲜鸡蛋', '全脂鲜奶', '原切牛排', '香米', '葵花籽油', '冷冻虾仁']
  const freshSpecs = ['约 1kg', '4 个装', '300g', '6 枚装', '1L', '300g', '5kg', '1.8L', '500g']
  const freshPrices = [2, 4, 1, 3, 3, 12, 15, 6, 8]
  freshNames.forEach((name, j) => {
    const id = 22 + j
    list.push({
      id,
      title: name,
      subtitle: freshSpecs[j],
      price: freshPrices[j],
      originalPrice: calcOriginalPrice(id, freshPrices[j]),
      categoryId: -1,
      zoneId: 1,
      merchantName: '华人自营超市',
      merchantId: 3,
      description: '自营直送 · 请按包装提示保存。',
      image: `/static/images/grocery-${j}.jpg`,
      isDeal: false,
      isMarket: true,
      isFood: false,
      isLocalService: false,
    })
  })

  // 31..33 时令水果 3 款
  const fruitDefs: [string, string, number, string, string][] = [
    ['智利车厘子 2J 礼盒', '2.5kg', 18, '果肉饱满，适合分享。', '/static/images/fruit-cherry.jpg'],
    ['章姬奶油草莓', '500g', 6, '清甜多汁，冷藏保存。', '/static/images/fruit-strawberry.jpg'],
    ['云南高山大蓝莓', '125g', 4, '高山种植，果粒饱满。', '/static/images/fruit-blueberry.jpg'],
  ]
  fruitDefs.forEach(([title, subtitle, price, description, image], j) => {
    const id = 31 + j
    list.push({
      id,
      title,
      subtitle,
      price,
      originalPrice: calcOriginalPrice(id, price),
      categoryId: -1,
      zoneId: 1,
      merchantName: '华人自营超市',
      merchantId: 3,
      description,
      image,
      isDeal: false,
      isMarket: true,
      isFood: false,
      isLocalService: false,
    })
  })

  // 34..63 30 个超市大类对应精选商品
  const examplePrices = [9, 3, 14, 11, 3, 4, 6, 3, 5, 8]
  AISLE_EXAMPLES.forEach((title, j) => {
    const id = 34 + j
    const price = examplePrices[j % 10]
    list.push({
      id,
      title,
      subtitle: '1 份',
      price,
      originalPrice: calcOriginalPrice(id, price),
      categoryId: -1,
      zoneId: 1,
      merchantName: '华人自营超市',
      merchantId: 3,
      description: `自营精选 · ${AISLE_NAMES[j]}`,
      image: `/static/images/mart-cat-${j}.jpg`,
      isDeal: false,
      isMarket: true,
      isFood: false,
      isLocalService: false,
    })
  })

  return list
}

export const CATALOG_ITEMS: CatalogItem[] = buildCatalogItems()

export const DEAL_COURSES: Record<number, DealCourse[]> = {
  14: [
    { name: '招牌香烤全鸡', qty: '1 只', image: '/static/images/food-0.jpg' },
    { name: '蒜香拍黄瓜', qty: '1 份', image: '/static/images/food-8.jpg' },
    { name: '白米饭', qty: '2 份' },
    { name: '芒果冰茶', qty: '2 杯', image: '/static/images/food-2.jpg' },
  ],
  15: [
    { name: '招牌烤鸡', qty: '1 份', image: '/static/images/food-0.jpg' },
    { name: '麻婆豆腐', qty: '1 份' },
    { name: '清炒时蔬', qty: '1 份' },
    { name: '红烧牛肉', qty: '1 份' },
    { name: '白米饭', qty: '4 份' },
  ],
  16: [
    { name: '鸳鸯锅底', qty: '1 份', image: '/static/images/food-7.jpg' },
    { name: '精选牛肉', qty: '1 份' },
    { name: '鲜虾拼盘', qty: '1 份' },
    { name: '时蔬拼盘', qty: '1 份' },
    { name: '面条', qty: '1 份' },
  ],
  17: [
    { name: '鲜果茶任选', qty: '2 杯', image: '/static/images/food-2.jpg' },
    { name: '糖度、冰量', qty: '到店自选' },
  ],
}

export function getDishSpecGroups(dishId: number): DishSpecGroup[] {
  if (dishId === 11) {
    return [
      { name: '冰量', options: ['正常冰', '少冰', '去冰'] },
      { name: '甜度', options: ['标准糖', '半糖', '无糖'] },
    ]
  }
  if (dishId === 10) {
    return [
      { name: '蘸料', options: ['香醋', '辣椒油', '无需蘸料'] },
      { name: '餐具', options: ['随订单', '不需要'] },
    ]
  }
  if (dishId === 8) {
    return [
      { name: '辣度', options: ['原味', '微辣', '中辣', '加辣'] },
      { name: '面条', options: ['细面', '宽面', '刀削面'] },
      { name: '配菜', options: ['正常', '不要葱', '不要香菜'] },
    ]
  }
  return [
    { name: '辣度', options: ['原味', '微辣', '中辣', '加辣'] },
    { name: '口味', options: ['正常', '少盐', '少油'] },
  ]
}

export const PHARMACY_STORES: PharmacyStore[] = [
  {
    id: 0,
    name: '海滨康宁药房',
    hours: '08:00–22:00',
    distanceKm: 1.2,
    arrivalMinutes: 30,
    deliveryFee: 2,
    zoneId: 1,
    zoneName: '海滨区',
    medIds: [0, 1, 3, 4],
  },
  {
    id: 1,
    name: '中心广场药房',
    hours: '07:00–23:00',
    distanceKm: 0.6,
    arrivalMinutes: 20,
    deliveryFee: 2,
    zoneId: 2,
    zoneName: '中心区',
    medIds: [1, 2, 4, 5],
  },
  {
    id: 2,
    name: '南城便民药房',
    hours: '09:00–19:00',
    distanceKm: 3.5,
    arrivalMinutes: 45,
    deliveryFee: 2,
    zoneId: 3,
    zoneName: '城南区',
    medIds: [2, 0, 3, 5],
  },
]

export const PHARMACY_MEDS: PharmacyMed[] = [
  { id: 0, name: '示例药品 A', spec: '片剂 · 1 盒', price: 6, originalPrice: 8, badgeText: '示例 A', themeColor: '#269785' },
  { id: 1, name: '示例药品 B', spec: '胶囊 · 1 盒', price: 8, originalPrice: 10, badgeText: '示例 B', themeColor: '#4484CE' },
  { id: 2, name: '示例药品 C', spec: '颗粒 · 1 盒', price: 9, originalPrice: 11, badgeText: '示例 C', themeColor: '#E28338' },
  { id: 3, name: '医用口罩', spec: '10 只装', price: 3, originalPrice: 5, badgeText: '医用口罩', themeColor: '#449DB2' },
  { id: 4, name: '创可贴', spec: '20 片装', price: 4, originalPrice: 6, badgeText: '创可贴', themeColor: '#D16C71' },
  { id: 5, name: '电子体温计', spec: '1 支', price: 12, originalPrice: 14, badgeText: '电子体温计', themeColor: '#745CC3' },
]
