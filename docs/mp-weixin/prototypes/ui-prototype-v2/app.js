(() => {
  /* =========================================================
     1. SVG ARTWORK & ICON HELPERS (Zero external image deps)
     ========================================================= */
  const ART = {
    // Category icons (warm illustrated style matching reference screen 02)
    catFood: `<svg width="34" height="34" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="21" r="11" fill="#FDE6C4"/><path d="M7 20h22c0 6.2-4.9 10-11 10S7 26.2 7 20z" fill="#E86B43"/><rect x="11" y="13" width="14" height="5" rx="2.5" fill="#FFF8EE" stroke="#E86B43" stroke-width="1.6"/><path d="M14 9c0 1.5 1 2 1 3M18 8c0 1.5 1 2 1 3M22 9c0 1.5 1 2 1 3" stroke="#E86B43" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    catDeal: `<svg width="34" height="34" viewBox="0 0 36 36" fill="none"><rect x="5" y="10" width="26" height="16" rx="4" fill="#FCE9A6" stroke="#D98A1A" stroke-width="1.6"/><circle cx="5" cy="18" r="3" fill="#fff"/><circle cx="31" cy="18" r="3" fill="#fff"/><path d="M13 15h10M13 21h6" stroke="#E86B43" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="21" r="2" fill="#E86B43"/></svg>`,
    catCar: `<svg width="34" height="34" viewBox="0 0 36 36" fill="none"><rect x="6" y="16" width="24" height="9" rx="3.5" fill="#E86B43"/><path d="M10 16l2.5-5.5A3 3 0 0 1 15.2 9h5.6a3 3 0 0 1 2.7 1.5L26 16H10z" fill="#FCE9A6" stroke="#E86B43" stroke-width="1.5"/><circle cx="12" cy="25.5" r="3" fill="#241F1D"/><circle cx="24" cy="25.5" r="3" fill="#241F1D"/><circle cx="12" cy="25.5" r="1.1" fill="#fff"/><circle cx="24" cy="25.5" r="1.1" fill="#fff"/></svg>`,
    catSwap: `<svg width="34" height="34" viewBox="0 0 36 36" fill="none"><rect x="6" y="12" width="14" height="14" rx="4" fill="#FCE9A6" stroke="#D98A1A" stroke-width="1.5"/><rect x="16" y="10" width="14" height="14" rx="4" fill="#FFF3EC" stroke="#E86B43" stroke-width="1.5"/><path d="M19 17h8m0 0-2.5-2.5M27 17l-2.5 2.5" stroke="#E86B43" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    catRent: `<svg width="34" height="34" viewBox="0 0 36 36" fill="none"><path d="M7 17.5 18 8l11 9.5V28a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V17.5z" fill="#FCE9A6" stroke="#E86B43" stroke-width="1.6" stroke-linejoin="round"/><rect x="15" y="20" width="6" height="10" rx="1.5" fill="#E86B43"/><circle cx="18" cy="14.5" r="2" fill="#E86B43"/></svg>`,

    // Warm food & listing illustrations for cards / hero
    photo(kind, label) {
      const palettes = {
        roast: ["#F8D2B5", "#E86B43", "🍖"],
        noodle: ["#FCE7A8", "#D98A1A", "🍜"],
        hotpot: ["#FBCAC2", "#D94A38", "🥘"],
        tea: ["#F7DFC2", "#C97A40", "🧋"],
        car: ["#E3EAF6", "#4D6EA8", "🚙"],
        swap: ["#FDE9B6", "#D28A1C", "📦"],
        job: ["#E4F4EA", "#2D8A56", "💼"],
        house: ["#FBE6D7", "#D96B38", "🏠"]
      };
      const [bg1, bg2, emoji] = palettes[kind] || palettes.roast;
      return `
        <div style="width:100%;height:100%;background:linear-gradient(145deg,${bg1} 0%,${bg2} 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;">
          <div style="position:absolute;width:110%;height:110%;background:radial-gradient(circle at 25% 22%,rgba(255,255,255,0.45),transparent 52%);"></div>
          <span style="font-size:30px;line-height:1;position:relative;z-index:1;filter:drop-shadow(0 3px 5px rgba(0,0,0,0.14));">${emoji}</span>
          ${label ? `<span style="position:relative;z-index:1;margin-top:4px;font-size:9.5px;font-weight:700;color:#fff;background:rgba(36,31,29,0.34);padding:2px 6px;border-radius:999px;">${label}</span>` : ""}
        </div>
      `;
    },

    hero(kind, title, sub) {
      const themes = {
        roast: ["#F29C6B", "#C84B24", "🍖"],
        hotpot: ["#F07B53", "#B93922", "🥘"],
        car: ["#6A89BF", "#324C7A", "🚙"],
        house: ["#E9925B", "#A64B1F", "🏠"],
        job: ["#54A578", "#226641", "💼"],
        swap: ["#EAB454", "#A86C14", "📦"]
      };
      const [c1, c2, emoji] = themes[kind] || themes.roast;
      return `
        <div style="width:100%;height:100%;background:linear-gradient(150deg,${c1} 0%,${c2} 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;position:relative;padding-top:26px;">
          <div style="position:absolute;inset:0;background:radial-gradient(circle at 78% 20%,rgba(255,244,210,0.35),transparent 46%);"></div>
          <div style="font-size:52px;filter:drop-shadow(0 8px 16px rgba(0,0,0,0.2));position:relative;z-index:1;">${emoji}</div>
          <div style="position:relative;z-index:1;font-size:12px;font-weight:700;background:rgba(28,22,19,0.28);padding:3px 10px;border-radius:999px;margin-top:6px;">${title} · ${sub}</div>
        </div>
      `;
    },

    tabIcon(name) {
      const icons = {
        home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1H17.5a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg>`,
        deal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z"/><path d="M10 9.5h4M10 14.5h2.5"/></svg>`,
        delivery: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3z"/><path d="M7 13a5 5 0 0 1 10 0"/><path d="M12 5v3"/></svg>`,
        local: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>`,
        mine: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.5 3.8-5 7-5s5.8 1.5 7 5"/></svg>`
      };
      return icons[name] || "";
    }
  };

  /* =========================================================
     2. DOMAIN DATA (Aligned with docs/spec.md v0.5)
     ========================================================= */
  const DATA = {
    region: "索马里南部 · 莫加迪沙",
    deliveryFee: 3,

    // Delivery merchants & menu items (USD)
    restaurants: [
      {
        id: "r1",
        name: "蜀香园川菜馆",
        rating: "4.9 分",
        eta: "35 分钟送达",
        distance: "1.2km · 机场路片区",
        tag: "商家自配",
        minOrder: 12,
        art: "roast",
        artLabel: "热销川菜",
        items: [
          { id: "m1", name: "照烧鸡腿饭 · 双拼时蔬", desc: "现烤去骨鸡腿 + 泰国香米", price: 14, sold: 186, art: "roast" },
          { id: "m2", name: "黑椒滑牛盖饭 · 溏心蛋", desc: "现炒嫩牛肉 + 秘制黑椒汁", price: 16, sold: 142, art: "hotpot" },
          { id: "m3", name: "川味红烧牛肉面", desc: "牛腩慢炖 3 小时，微辣可选", price: 12, sold: 215, art: "noodle" },
          { id: "m4", name: "冰镇柠檬红茶 (500ml)", desc: "少冰少糖，解辣必备", price: 4, sold: 98, art: "tea" }
        ]
      },
      {
        id: "r2",
        name: "南索华人粉面铺",
        rating: "4.8 分",
        eta: "28 分钟送达",
        distance: "850m · KM4 商圈",
        tag: "满 $25 免配",
        minOrder: 10,
        art: "noodle",
        artLabel: "手工面食",
        items: [
          { id: "m5", name: "招牌卤肉拌面", desc: "五花肉丁秘制卤汁 + 卤蛋", price: 11, sold: 164, art: "noodle" },
          { id: "m6", name: "老坛酸菜肥牛米线", desc: "酸爽开胃，汤底现熬", price: 15, sold: 112, art: "hotpot" }
        ]
      }
    ],

    // Group Deals (到店团购 / 套餐)
    deals: [
      {
        id: "d1",
        store: "渝味轩火锅 · 莫加迪沙店",
        title: "双人经典鸳鸯锅套餐",
        subtitle: "含精品肥牛 + 鲜毛肚 + 6款时蔬 + 饮品2杯",
        price: 38,
        originPrice: 52,
        sold: 84,
        valid: "购买后 30 天内有效 · 未核销随时退",
        mode: "到店核销 · 不含包厢",
        address: "莫加迪沙 KM4 华人商业区 B 座 2 楼",
        art: "hotpot",
        artLabel: "7.3折"
      },
      {
        id: "d2",
        store: "蜀香园川菜馆",
        title: "三人川湘聚餐精选餐",
        subtitle: "水煮鱼 + 辣子鸡 + 手撕包菜 + 3份米饭",
        price: 46,
        originPrice: 64,
        sold: 62,
        valid: "周一至周日通用 · 需提前 1 小时预约",
        mode: "到店核销 / 商家自配",
        address: "莫加迪沙机场路东侧华人院",
        art: "roast",
        artLabel: "人气套餐"
      },
      {
        id: "d3",
        store: "茶语时光华人饮品",
        title: "招牌鲜果茶双杯核销券",
        subtitle: "满杯百香果 / 杨枝甘露 任选 2 杯",
        price: 9,
        originPrice: 13,
        sold: 139,
        valid: "7 天内有效 · 过期自动退",
        mode: "到店自提",
        address: "莫加迪沙海滨大道 18 号",
        art: "tea",
        artLabel: "限时特惠"
      }
    ],

    // Display-Only Local Service Listings (NO cart / NO checkout)
    localCategories: [
      { key: "all", label: "全部服务" },
      { key: "car", label: "二手车买卖" },
      { key: "swap", label: "二手易货" },
      { key: "job", label: "招工找工" },
      { key: "rent", label: "华人租房" }
    ],
    localListings: [
      {
        id: "l1",
        cat: "car",
        catLabel: "二手车买卖",
        title: "2020款 丰田普拉多 2.7L 实表 5.4 万公里",
        priceText: "$26,800",
        area: "莫加迪沙 · 机场路",
        cta: "联系看车",
        art: "car",
        artLabel: "已审上架",
        summary: "一手华人自用，全程按时保养，底盘紧实无事故",
        attrs: [
          ["品牌车型", "Toyota Prado 2.7L"],
          ["年份 / 里程", "2020 年 · 54,000 km"],
          ["车况说明", "原版原漆，空调制冷强劲，手续齐全"],
          ["所在地区", "索马里南部 · 莫加迪沙机场路"]
        ],
        merchant: "林先生车行（平台认证商家）",
        contact: { phone: "+252 61 520 8812", wechat: "somalia_car_lin", whatsapp: "+252 61 520 8812" }
      },
      {
        id: "l2",
        cat: "rent",
        catLabel: "华人租房",
        title: "KM4 华人安保大院 · 两室一厅精装带发电",
        priceText: "$650/月",
        area: "莫加迪沙 · KM4",
        cta: "联系看房",
        art: "house",
        artLabel: "随时入住",
        summary: "24 小时安保巡逻 + 双路供电 + 独立卫浴空调",
        attrs: [
          ["户型面积", "两室一厅一厨一卫 · 约 85㎡"],
          ["租金与租期", "$650 / 月，季付起租"],
          ["押金说明", "押一付三，含物业与基础水费"],
          ["可入住日期", "随时看房，即签即住"]
        ],
        merchant: "南索安心置业",
        contact: { phone: "+252 61 733 4109", wechat: "mogadishu_home", whatsapp: "+252 61 733 4109" }
      },
      {
        id: "l3",
        cat: "job",
        catLabel: "招工找工",
        title: "中资建材贸易公司招聘 · 仓库主管 (包吃住)",
        priceText: "$2,400/月",
        area: "莫加迪沙 · 港口片区",
        cta: "联系洽谈",
        art: "job",
        artLabel: "急招",
        summary: "要求 2 年以上建材/五金仓管经验，基础英语沟通",
        attrs: [
          ["类型 / 岗位", "招聘 · 仓库主管"],
          ["薪资与周期", "$2,400 / 月（月结美元，包食宿与机票）"],
          ["任职要求", "熟悉进销存表格，责任心强，有海外经验优先"],
          ["工作地点", "索马里南部 · 莫加迪沙港口保税仓"]
        ],
        merchant: "海港华商建材",
        contact: { phone: "+252 61 809 3310", wechat: "hr_harbor_cn", whatsapp: "+252 61 809 3310" }
      },
      {
        id: "l4",
        cat: "swap",
        catLabel: "二手易货",
        title: "九成新美的 5L 电饭煲 + 便携咖啡机",
        priceText: "仅交换",
        area: "莫加迪沙 · 海滨片区",
        cta: "联系交换",
        art: "swap",
        artLabel: "纯易货",
        summary: "期望交换：户外折叠椅 / 蓝牙音箱 / 华人干货调料",
        attrs: [
          ["物品成色", "9 成新，功能完好无磕碰"],
          ["期望交换物", "户外露营装备、蓝牙音箱或国产调料"],
          ["参考价格", "仅交换（不单独标零美元）"],
          ["所在地区", "莫加迪沙海滨片区（支持当面交接）"]
        ],
        merchant: "周女士（平台审核上架）",
        contact: { phone: "+252 61 912 6620", wechat: "zhou_swap_so", whatsapp: "+252 61 912 6620" }
      }
    ],

    // Sample Orders (for Screen 06 / Mine)
    orders: [
      {
        id: "SO-204",
        type: "外卖配送",
        status: "进行中",
        progress: 72,
        stepText: "骑手已取餐 · 预计 12 分钟送达",
        store: "蜀香园川菜馆",
        summary: "照烧鸡腿饭 ×1、冰镇柠檬红茶 ×1",
        total: 21,
        payMethod: "微信线上支付",
        art: "roast",
        address: "莫加迪沙 KM4 华人院 2 号楼"
      },
      {
        id: "TG-882",
        type: "到店团购",
        status: "待核销",
        progress: 40,
        stepText: "核销码 4829-1035 · 到店出示即可",
        store: "渝味轩火锅 · 莫加迪沙店",
        summary: "双人经典鸳鸯锅套餐 ×1",
        total: 38,
        payMethod: "微信线上支付",
        art: "hotpot",
        address: "莫加迪沙 KM4 华人商业区 B 座 2 楼"
      },
      {
        id: "SO-189",
        type: "外卖配送",
        status: "已完成",
        progress: 100,
        stepText: "商家已手动确认完成 · 昨日 19:20",
        store: "南索华人粉面铺",
        summary: "招牌卤肉拌面 ×1、老坛酸菜肥牛米线 ×1",
        total: 29,
        payMethod: "线下美元现金",
        art: "noodle",
        address: "莫加迪沙机场路东侧"
      }
    ]
  };

  /* =========================================================
     3. INTERACTIVE STATE
     ========================================================= */
  const state = {
    mode: "board", // "board" | "interactive"
    route: "home", // home | deal | delivery | local | mine | store | dealDetail | localDetail | checkout
    activeRestaurantId: "r1",
    activeDealId: "d1",
    activeLocalId: "l1",
    localFilter: "all",
    orderTab: "进行中",
    payMethod: "wechat", // "wechat" | "offline_usd"
    offlineBalanceOk: true,
    allContactChannels: true,
    cart: { m1: 1, m4: 1 }, // itemId -> qty
    searchText: ""
  };

  /* =========================================================
     4. SCREEN RENDERERS (Shared by both Board & Interactive!)
     ========================================================= */
  function getCartSummary() {
    const items = [];
    let subtotal = 0;
    let count = 0;
    const rest = DATA.restaurants.find(r => r.id === state.activeRestaurantId) || DATA.restaurants[0];
    for (const item of rest.items) {
      const q = state.cart[item.id] || 0;
      if (q > 0) {
        items.push({ ...item, qty: q });
        subtotal += item.price * q;
        count += q;
      }
    }
    return { rest, items, subtotal, count, deliveryFee: count > 0 ? DATA.deliveryFee : 0, total: count > 0 ? subtotal + DATA.deliveryFee : 0 };
  }

  function renderTabbar(activeTab) {
    const tabs = [
      { id: "home", label: "首页" },
      { id: "deal", label: "团购" },
      { id: "delivery", label: "外卖" },
      { id: "local", label: "本地服务" },
      { id: "mine", label: "我的" }
    ];
    return `
      <nav class="tabbar" aria-label="底部导航">
        ${tabs.map(t => `
          <button type="button" class="tab-btn ${activeTab === t.id ? "active" : ""}" data-nav="${t.id}">
            ${ART.tabIcon(t.id)}
            <span>${t.label}</span>
          </button>
        `).join("")}
      </nav>
    `;
  }

  // Screen 01: Home (首页发现)
  function renderHomeScreen() {
    const quickCats = [
      { label: "中餐外卖", icon: ART.catFood, nav: "delivery" },
      { label: "到店团购", icon: ART.catDeal, nav: "deal" },
      { label: "二手车", icon: ART.catCar, nav: "local:car" },
      { label: "二手易货", icon: ART.catSwap, nav: "local:swap" },
      { label: "华人租房", icon: ART.catRent, nav: "local:rent" }
    ];
    return `
      <div class="screen-scroll">
        <div class="coral-header">
          <div class="coral-top-row">
            <button type="button" class="loc-trigger" data-action="regionTip">
              <span>📍</span>
              <span>${DATA.region}</span>
            </button>
            <span class="yellow-pill-badge">USD 美元计价</span>
          </div>
          <div class="coral-search">
            <span style="font-size:13px;color:#9B918A;">🔍</span>
            <input type="text" placeholder="搜中餐外卖、二手车、租房、招工..." value="${state.searchText}" data-search="home" />
            <button type="button" class="coral-search-btn" data-action="searchHint">搜索</button>
          </div>
        </div>

        <div class="cat-strip">
          ${quickCats.map(c => `
            <button type="button" class="cat-tile" data-nav="${c.nav}">
              <div class="cat-icon-box">${c.icon}</div>
              <span>${c.label}</span>
            </button>
          `).join("")}
        </div>

        <div class="butter-card">
          <div>
            <span class="butter-kicker">南索精选 · 平台统一配送规则</span>
            <div class="butter-title">午餐拼单 · 配送费透明 $3</div>
            <div class="butter-sub">支持微信线上支付与线下美元现金，华人商家直配</div>
          </div>
          <button type="button" class="coral-pill-btn" data-nav="store:r1">去点餐 ›</button>
        </div>

        <div class="dual-cards">
          <button type="button" class="dual-card peach" data-nav="deal">
            <span class="dual-card-tag">低至 7.3 折</span>
            <h3>到店团购</h3>
            <p>火锅聚餐 · 饮品券<br/>未核销随时退</p>
          </button>
          <button type="button" class="dual-card cream" data-nav="local">
            <span class="dual-card-tag">平台审核</span>
            <h3>本地服务</h3>
            <p>二手车 · 租房 · 招工<br/>仅展示直联商家</p>
          </button>
        </div>

        <div class="sec-head">
          <h2>今日热荐 · 餐饮与团购</h2>
          <button type="button" class="sec-more" data-nav="delivery">全部商家 ›</button>
        </div>

        <div class="card-stack">
          ${DATA.restaurants.map(r => `
            <button type="button" class="item-card" data-nav="store:${r.id}">
              <div class="item-thumb">${ART.photo(r.art, r.artLabel)}</div>
              <div class="item-body">
                <div class="item-top">
                  <div class="item-title">${r.name}</div>
                  <span class="rating-pill">${r.rating}</span>
                </div>
                <div class="item-meta">${r.distance} · ${r.eta}</div>
                <div class="item-bottom">
                  <div class="price-wrap">
                    <span class="price">$${r.minOrder}</span>
                    <small>起送 · 配 $${DATA.deliveryFee}</small>
                  </div>
                  <span class="coral-pill-btn sm">点餐</span>
                </div>
              </div>
            </button>
          `).join("")}

          <button type="button" class="item-card" data-nav="localDetail:l1">
            <div class="item-thumb">${ART.photo("car", "二手车")}</div>
            <div class="item-body">
              <div class="item-top">
                <div class="item-title">2020款 丰田普拉多 2.7L</div>
                <span class="rating-pill">仅展示</span>
              </div>
              <div class="item-meta">莫加迪沙 · 机场路 · 5.4万公里</div>
              <div class="item-bottom">
                <div class="price-wrap"><span class="price">$26,800</span></div>
                <span class="coral-pill-btn outline sm">联系看车</span>
              </div>
            </div>
          </button>
        </div>
      </div>
      ${renderTabbar("home")}
    `;
  }

  // Screen 02: Delivery Store / Menu (门店预订与点餐 - matches reference Screen 03!)
  function renderStoreScreen(restId = state.activeRestaurantId) {
    const rest = DATA.restaurants.find(r => r.id === restId) || DATA.restaurants[0];
    const cart = getCartSummary();
    return `
      <div class="screen-scroll">
        <div class="hero-cover">
          ${ART.hero(rest.art, rest.name, rest.eta)}
          <div class="hero-top-actions">
            <button type="button" class="hero-circle-btn" data-nav="delivery" aria-label="返回">‹</button>
            <button type="button" class="hero-circle-btn" data-action="contactStore" aria-label="联系商家">☎</button>
          </div>
        </div>

        <div class="hero-sheet">
          <div class="store-brand-row">
            <div class="store-avatar">${rest.name.slice(0, 1)}</div>
            <div style="flex:1;min-width:0;">
              <div class="item-title" style="font-size:16px;">${rest.name}</div>
              <div class="item-meta" style="margin-top:2px;">${rest.distance} · ${rest.tag}</div>
            </div>
            <span class="rating-pill">${rest.rating}</span>
          </div>
          <div class="item-tags" style="margin-top:10px;">
            <span class="mini-tag warm">配送费 $${DATA.deliveryFee}（平台统一标准）</span>
            <span class="mini-tag">支持微信 / 线下美元</span>
          </div>
        </div>

        <div class="sec-head" style="padding-top:4px;">
          <h2>人气餐品 · 美元标价</h2>
          <span class="sec-more">商家自行配送</span>
        </div>

        <div class="card-stack">
          ${rest.items.map(item => {
            const qty = state.cart[item.id] || 0;
            return `
              <div class="item-card">
                <div class="item-thumb sm">${ART.photo(item.art)}</div>
                <div class="item-body">
                  <div class="item-title">${item.name}</div>
                  <div class="item-meta">${item.desc} · 月售 ${item.sold}</div>
                  <div class="item-bottom">
                    <span class="price">$${item.price}</span>
                    ${qty > 0 ? `
                      <div class="qty-stepper">
                        <button type="button" class="minus" data-cart-dec="${item.id}">−</button>
                        <span>${qty}</span>
                        <button type="button" class="plus" data-cart-inc="${item.id}">+</button>
                      </div>
                    ` : `
                      <button type="button" class="circle-add" data-cart-inc="${item.id}" aria-label="加购">+</button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div class="yellow-strip" style="margin-top:12px;">
          <span>🚚 下单前将清晰展示商品小计、配送费与应付总额</span>
        </div>
      </div>

      <div class="sticky-action-bar">
        <div>
          <div style="font-size:11px;color:#9B918A;">已选 ${cart.count} 件 · 另计配送费 $${cart.deliveryFee}</div>
          <div class="price" style="font-size:18px;">$${cart.subtotal} <small>USD</small></div>
        </div>
        <button type="button" class="sticky-cta" data-nav="checkout" ${cart.count === 0 ? "disabled style='opacity:.45'" : ""}>
          去结算 (${cart.count})
        </button>
      </div>
    `;
  }

  // Delivery Tab List (外卖频道)
  function renderDeliveryTab() {
    return `
      <div class="screen-scroll">
        <div class="coral-header">
          <div class="coral-top-row">
            <div class="loc-trigger"><span>🛵</span><span>华人外卖 · 索马里南部</span></div>
            <span class="yellow-pill-badge">商家自配</span>
          </div>
          <div class="coral-search">
            <span style="font-size:13px;color:#9B918A;">🔍</span>
            <input type="text" placeholder="搜索川菜、面食、饮品或华人超市..." />
            <button type="button" class="coral-search-btn" data-action="searchHint">搜索</button>
          </div>
        </div>

        <div class="pill-tabs" style="padding-top:12px;">
          <button type="button" class="pill-tab active">全部美食</button>
          <button type="button" class="pill-tab" data-action="filterToast">中餐炒菜</button>
          <button type="button" class="pill-tab" data-action="filterToast">粉面小吃</button>
          <button type="button" class="pill-tab" data-action="filterToast">饮品奶茶</button>
        </div>

        <div class="card-stack">
          ${DATA.restaurants.map(r => `
            <button type="button" class="item-card" data-nav="store:${r.id}">
              <div class="item-thumb">${ART.photo(r.art, r.artLabel)}</div>
              <div class="item-body">
                <div class="item-top">
                  <div class="item-title">${r.name}</div>
                  <span class="rating-pill">${r.rating}</span>
                </div>
                <div class="item-meta">${r.distance} · ${r.eta}</div>
                <div class="item-tags">
                  <span class="mini-tag warm">${r.tag}</span>
                  <span class="mini-tag">配送费 $${DATA.deliveryFee}</span>
                </div>
                <div class="item-bottom">
                  <span class="price">$${r.minOrder} <small>起送</small></span>
                  <span class="coral-pill-btn sm">进店点单</span>
                </div>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
      ${renderTabbar("delivery")}
    `;
  }

  // Screen 03: Group Deals (团购列表 & 团购详情)
  function renderDealTab() {
    return `
      <div class="screen-scroll">
        <div class="clean-header">
          <h1>到店团购</h1>
          <span class="soft-peach-tag">索马里南部专享</span>
        </div>

        <div class="butter-card">
          <div>
            <span class="butter-kicker">安心核销</span>
            <div class="butter-title">到店扫码核销 · 未用随时退</div>
            <div class="butter-sub">所有套餐统一美元标价，核销一次后不可重复使用</div>
          </div>
        </div>

        <div class="card-stack">
          ${DATA.deals.map(d => `
            <button type="button" class="item-card" data-nav="dealDetail:${d.id}">
              <div class="item-thumb">${ART.photo(d.art, d.artLabel)}</div>
              <div class="item-body">
                <div class="item-top">
                  <div class="item-title">${d.title}</div>
                  <span class="rating-pill">已售 ${d.sold}</span>
                </div>
                <div class="item-meta">${d.store}</div>
                <div class="item-tags">
                  <span class="mini-tag warm">${d.mode}</span>
                </div>
                <div class="item-bottom">
                  <div class="price-wrap">
                    <span class="price">$${d.price}</span>
                    <span class="price-del">$${d.originPrice}</span>
                  </div>
                  <span class="coral-pill-btn sm">抢购</span>
                </div>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
      ${renderTabbar("deal")}
    `;
  }

  function renderDealDetail(dealId = state.activeDealId) {
    const d = DATA.deals.find(x => x.id === dealId) || DATA.deals[0];
    return `
      <div class="screen-scroll">
        <div class="hero-cover">
          ${ART.hero(d.art, d.store, d.artLabel)}
          <div class="hero-top-actions">
            <button type="button" class="hero-circle-btn" data-nav="deal" aria-label="返回">‹</button>
            <button type="button" class="hero-circle-btn" data-action="shareTip" aria-label="分享">↗</button>
          </div>
        </div>

        <div class="hero-sheet">
          <div class="item-top">
            <div class="price-wrap">
              <span class="price" style="font-size:22px;">$${d.price}</span>
              <span class="price-del" style="font-size:13px;">$${d.originPrice}</span>
            </div>
            <span class="rating-pill">已售 ${d.sold} 份</span>
          </div>
          <div class="item-title" style="font-size:16px;white-space:normal;margin-top:6px;">${d.title}</div>
          <div class="item-meta" style="white-space:normal;margin-top:4px;">${d.subtitle}</div>
        </div>

        <div class="white-card">
          <div class="kv-row"><span class="k">适用门店</span><span class="v">${d.store}</span></div>
          <div class="kv-divider"></div>
          <div class="kv-row"><span class="k">门店地址</span><span class="v" style="text-align:right;max-width:65%;">${d.address}</span></div>
          <div class="kv-divider"></div>
          <div class="kv-row"><span class="k">使用方式</span><span class="v">${d.mode}</span></div>
          <div class="kv-divider"></div>
          <div class="kv-row"><span class="k">有效与退款</span><span class="v" style="color:#16A34A;">${d.valid}</span></div>
        </div>

        <div class="yellow-strip">
          <span>🎫 核销券码一经商家扫码核销，不可重复使用</span>
        </div>
      </div>

      <div class="sticky-action-bar">
        <div>
          <div style="font-size:11px;color:#9B918A;">团购特价 (USD)</div>
          <div class="price" style="font-size:19px;">$${d.price}</div>
        </div>
        <button type="button" class="sticky-cta" data-action="buyDeal:${d.id}">立即购买套餐</button>
      </div>
    `;
  }

  // Screen 04: Local Services (本地服务 - 4类展示型商品，无下单无购物车)
  function renderLocalTab(filterKey = state.localFilter) {
    const list = filterKey === "all"
      ? DATA.localListings
      : DATA.localListings.filter(item => item.cat === filterKey);
    return `
      <div class="screen-scroll">
        <div class="clean-header">
          <h1>本地服务</h1>
          <span class="soft-peach-tag">仅展示 · 直联商家</span>
        </div>

        <div class="pill-tabs">
          ${DATA.localCategories.map(c => `
            <button type="button" class="pill-tab ${filterKey === c.key ? "active" : ""}" data-local-filter="${c.key}">
              ${c.label}
            </button>
          `).join("")}
        </div>

        <div class="notice-badge-only">
          展示型信息均经平台审核上架，不提供购物车、线上定金或预约下单；请通过详情页商家联系方式直接沟通。
        </div>

        <div class="card-stack">
          ${list.map(item => `
            <button type="button" class="item-card" data-nav="localDetail:${item.id}">
              <div class="item-thumb">${ART.photo(item.art, item.artLabel)}</div>
              <div class="item-body">
                <div class="item-top">
                  <div class="item-title">${item.title}</div>
                  <span class="rating-pill">${item.catLabel}</span>
                </div>
                <div class="item-meta">${item.area} · ${item.summary}</div>
                <div class="item-bottom">
                  <span class="price">${item.priceText}</span>
                  <span class="coral-pill-btn outline sm">${item.cta}</span>
                </div>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
      ${renderTabbar("local")}
    `;
  }

  function renderLocalDetail(itemId = state.activeLocalId) {
    const item = DATA.localListings.find(x => x.id === itemId) || DATA.localListings[0];
    return `
      <div class="screen-scroll">
        <div class="hero-cover">
          ${ART.hero(item.art, item.catLabel, item.area)}
          <div class="hero-top-actions">
            <button type="button" class="hero-circle-btn" data-nav="local" aria-label="返回">‹</button>
            <button type="button" class="hero-circle-btn" data-action="shareTip" aria-label="分享">↗</button>
          </div>
        </div>

        <div class="hero-sheet">
          <div class="item-top">
            <span class="price" style="font-size:21px;">${item.priceText}</span>
            <span class="rating-pill">${item.catLabel} · 已审核</span>
          </div>
          <div class="item-title" style="font-size:15.5px;white-space:normal;margin-top:6px;">${item.title}</div>
          <div class="item-meta" style="white-space:normal;margin-top:4px;">${item.summary}</div>
        </div>

        <div class="white-card">
          ${item.attrs.map(([k, v], idx) => `
            ${idx > 0 ? `<div class="kv-divider"></div>` : ""}
            <div class="kv-row"><span class="k">${k}</span><span class="v" style="text-align:right;max-width:66%;">${v}</span></div>
          `).join("")}
        </div>

        <div class="white-card">
          <div class="kv-row"><span class="k">发布商家</span><span class="v">${item.merchant}</span></div>
          <div class="kv-divider"></div>
          <div style="font-size:11.5px;color:#685F5A;line-height:1.5;">
            本信息为展示型商品，不生成平台订单与佣金。商家修改内容或联系方式后需重新经平台审核。
          </div>
        </div>
      </div>

      <div class="sticky-action-bar">
        <button type="button" class="sticky-cta full" data-action="openContact:${item.id}">
          ${item.cta}（查看商家联系方式）
        </button>
      </div>
    `;
  }

  // Screen 05: Checkout (订单结算 - matches reference Screen 05!)
  function renderCheckoutScreen() {
    const cart = getCartSummary();
    const offlineAllowed = state.offlineBalanceOk;
    const selectedPay = (!offlineAllowed && state.payMethod === "offline_usd") ? "wechat" : state.payMethod;

    return `
      <div class="screen-scroll">
        <div class="clean-header white">
          <button type="button" class="header-back" data-nav="store:${cart.rest.id}" aria-label="返回">‹</button>
          <h1>确认订单 · Checkout</h1>
          <span class="soft-peach-tag">USD 结算</span>
        </div>

        <div class="yellow-strip" style="margin-top:10px;">
          <span>📍 莫加迪沙 KM4 华人院 2 号楼 · 预计 35 分钟送达</span>
        </div>

        <div class="white-card">
          <div class="kv-row">
            <span class="v" style="font-size:14px;">${cart.rest.name}</span>
            <span class="mini-tag warm">商家自配</span>
          </div>
          <div class="kv-divider"></div>
          ${cart.items.map(it => `
            <div class="kv-row" style="padding:7px 0;">
              <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                <div class="item-thumb sm" style="width:42px;height:42px;border-radius:9px;">${ART.photo(it.art)}</div>
                <div style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.name}</div>
                  <div style="font-size:11px;color:#9B918A;">× ${it.qty}</div>
                </div>
              </div>
              <span class="v">$${it.price * it.qty}</span>
            </div>
          `).join("")}
          <div class="kv-divider"></div>
          <div class="kv-row"><span class="k">商品小计</span><span class="v">$${cart.subtotal}</span></div>
          <div class="kv-row"><span class="k">平台统一配送费</span><span class="v">$${cart.deliveryFee}</span></div>
          <div class="kv-divider"></div>
          <div class="kv-row">
            <span class="v">应付总额</span>
            <span class="price" style="font-size:18px;">$${cart.total} <small>USD</small></span>
          </div>
        </div>

        <div class="white-card">
          <div style="font-size:13px;font-weight:800;margin-bottom:4px;">选择支付方式</div>

          <button type="button" class="pay-option ${selectedPay === "wechat" ? "selected" : ""}" data-pay="wechat">
            <div>
              <div style="font-size:13px;font-weight:750;">微信线上支付（推荐）</div>
              <div style="font-size:11px;color:#685F5A;margin-top:2px;">平台统一收款 · 扣款前确认实际扣款币种</div>
            </div>
            <span class="pay-radio"></span>
          </button>

          <button type="button" class="pay-option ${selectedPay === "offline_usd" ? "selected" : ""} ${!offlineAllowed ? "disabled" : ""}" data-pay="offline_usd">
            <div>
              <div style="font-size:13px;font-weight:750;">线下美元现金（当面支付商家）</div>
              <div style="font-size:11px;color:${offlineAllowed ? "#685F5A" : "#DC2626"};margin-top:2px;">
                ${offlineAllowed ? "仅收美元现金，完成时从商家预充值扣除佣金" : "该商家线下佣金余额不足，请改用微信线上支付"}
              </div>
            </div>
            <span class="pay-radio"></span>
          </button>
        </div>
      </div>

      <div class="sticky-action-bar">
        <div>
          <div style="font-size:11px;color:#9B918A;">合计应付 (USD)</div>
          <div class="price" style="font-size:19px;">$${cart.total}</div>
        </div>
        <button type="button" class="sticky-cta" data-action="submitOrder">确认支付 $${cart.total}</button>
      </div>
    `;
  }

  // Screen 06: Mine & Orders (我的与订单 - matches reference Screen 06!)
  function renderMineScreen(activeOrderTab = state.orderTab) {
    const activeOrder = DATA.orders[0];
    const filtered = activeOrderTab === "全部"
      ? DATA.orders
      : DATA.orders.filter(o => o.status === activeOrderTab);

    return `
      <div class="screen-scroll">
        <div class="clean-header">
          <h1>我的与订单</h1>
          <span class="soft-peach-tag">南索华人会员</span>
        </div>

        <div class="profile-card">
          <div style="display:flex;align-items:center;gap:11px;">
            <div class="profile-avatar">华</div>
            <div>
              <div style="font-size:15px;font-weight:800;">莫加迪沙 · 陈先生</div>
              <div style="font-size:11px;opacity:.88;margin-top:2px;">已微信授权 · 索马里南部服务区</div>
            </div>
          </div>
          <button type="button" class="yellow-pill-badge" data-action="supportTip">平台客服</button>
        </div>

        <div class="pill-tabs">
          ${["进行中", "待核销", "已完成", "全部"].map(t => `
            <button type="button" class="pill-tab ${activeOrderTab === t ? "active" : ""}" data-order-tab="${t}">${t}</button>
          `).join("")}
        </div>

        <div class="butter-card vertical">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
            <div>
              <span class="butter-kicker">${activeOrder.type} · ${activeOrder.status}</span>
              <div class="ticket-code">${activeOrder.id}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:12px;font-weight:800;">${activeOrder.store}</div>
              <div style="font-size:10.5px;color:#6B5220;margin-top:2px;">${activeOrder.payMethod}</div>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${activeOrder.progress}%;"></div></div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#6B5220;">
            <span>${activeOrder.stepText}</span>
            <strong style="color:#241F1D;">$${activeOrder.total}</strong>
          </div>
        </div>

        <div class="sec-head">
          <h2>订单记录 (${filtered.length})</h2>
          <span class="sec-more" style="color:#9B918A;font-weight:600;">无发帖/文章入口</span>
        </div>

        <div class="card-stack">
          ${filtered.map(o => `
            <div class="item-card">
              <div class="item-thumb sm">${ART.photo(o.art)}</div>
              <div class="item-body">
                <div class="item-top">
                  <div class="item-title">${o.store}</div>
                  <span class="rating-pill">${o.status}</span>
                </div>
                <div class="item-meta">${o.summary}</div>
                <div class="item-bottom">
                  <span class="price">$${o.total} <small>${o.payMethod}</small></span>
                  <button type="button" class="coral-pill-btn outline sm" data-nav="store:r1">再来一单</button>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
      ${renderTabbar("mine")}
    `;
  }

  /* =========================================================
     5. 6-SCREEN BOARD RENDERER
     ========================================================= */
  const BOARD_SCREENS = [
    { num: "01", title: "首页发现 · Home", route: "home", lightStatus: true, render: () => renderHomeScreen() },
    { num: "02", title: "门店点单 · Delivery", route: "store:r1", lightStatus: true, render: () => renderStoreScreen("r1") },
    { num: "03", title: "到店团购 · Group Deal", route: "dealDetail:d1", lightStatus: true, render: () => renderDealDetail("d1") },
    { num: "04", title: "本地服务 · Local", route: "local", lightStatus: false, featured: true, render: () => renderLocalTab("all") },
    { num: "05", title: "订单结算 · Checkout", route: "checkout", lightStatus: false, render: () => renderCheckoutScreen() },
    { num: "06", title: "我的订单 · Orders", route: "mine", lightStatus: false, render: () => renderMineScreen("进行中") }
  ];

  function renderBoard() {
    const grid = document.getElementById("boardGrid");
    grid.innerHTML = BOARD_SCREENS.map(s => `
      <div class="board-column ${s.featured ? "featured" : ""}" data-jump="${s.route}">
        <div class="board-label">
          <span class="board-num">${s.num}</span>
          <span>${s.title}</span>
        </div>
        <div class="board-phone-wrap">
          <div class="iphone-shell ${s.lightStatus ? "light-status" : ""}">
            <div class="iphone-island"></div>
            <div class="iphone-status">
              <span>9:41</span>
              <span style="font-size:11px;">5G · 100%</span>
            </div>
            <div class="phone-screen">${s.render()}</div>
            <div class="home-indicator"></div>
          </div>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll("[data-jump]").forEach(el => {
      el.addEventListener("click", () => {
        navigateTo(el.getAttribute("data-jump"));
        setMode("interactive");
      });
    });
  }

  /* =========================================================
     6. INTERACTIVE PHONE CONTROLLER
     ========================================================= */
  const QUICK_NAV_ITEMS = [
    { label: "01 首页发现", route: "home" },
    { label: "02 团购列表", route: "deal" },
    { label: "03 团购详情", route: "dealDetail:d1" },
    { label: "04 外卖门店", route: "store:r1" },
    { label: "05 本地服务", route: "local" },
    { label: "06 展示详情", route: "localDetail:l1" },
    { label: "07 订单结算", route: "checkout" },
    { label: "08 我的订单", route: "mine" }
  ];

  function renderQuickNav() {
    const box = document.getElementById("quickNav");
    box.innerHTML = QUICK_NAV_ITEMS.map(item => {
      const base = item.route.split(":")[0];
      const active = state.route === base;
      return `<button type="button" class="qnav-btn ${active ? "active" : ""}" data-qnav="${item.route}">${item.label}</button>`;
    }).join("");
    box.querySelectorAll("[data-qnav]").forEach(btn => {
      btn.addEventListener("click", () => navigateTo(btn.getAttribute("data-qnav")));
    });
  }

  function renderInteractivePhone() {
    const shell = document.getElementById("interactivePhone");
    const screen = document.getElementById("phoneScreen");
    let html = "";
    let lightStatus = false;

    switch (state.route) {
      case "home":
        html = renderHomeScreen();
        lightStatus = true;
        break;
      case "deal":
        html = renderDealTab();
        break;
      case "dealDetail":
        html = renderDealDetail(state.activeDealId);
        lightStatus = true;
        break;
      case "delivery":
        html = renderDeliveryTab();
        lightStatus = true;
        break;
      case "store":
        html = renderStoreScreen(state.activeRestaurantId);
        lightStatus = true;
        break;
      case "local":
        html = renderLocalTab(state.localFilter);
        break;
      case "localDetail":
        html = renderLocalDetail(state.activeLocalId);
        lightStatus = true;
        break;
      case "checkout":
        html = renderCheckoutScreen();
        break;
      case "mine":
        html = renderMineScreen(state.orderTab);
        break;
      default:
        html = renderHomeScreen();
        lightStatus = true;
    }

    shell.classList.toggle("light-status", lightStatus);
    screen.innerHTML = html;
    bindScreenEvents(screen);
    renderQuickNav();
  }

  function navigateTo(target) {
    closeSheet();
    const [route, param] = target.split(":");
    state.route = route;
    if (route === "store" && param) state.activeRestaurantId = param;
    if (route === "dealDetail" && param) state.activeDealId = param;
    if (route === "localDetail" && param) state.activeLocalId = param;
    if (route === "local" && param) state.localFilter = param;
    renderInteractivePhone();
  }

  function bindScreenEvents(root) {
    root.querySelectorAll("[data-nav]").forEach(el => {
      el.addEventListener("click", () => navigateTo(el.getAttribute("data-nav")));
    });

    root.querySelectorAll("[data-local-filter]").forEach(el => {
      el.addEventListener("click", () => {
        state.localFilter = el.getAttribute("data-local-filter");
        renderInteractivePhone();
      });
    });

    root.querySelectorAll("[data-order-tab]").forEach(el => {
      el.addEventListener("click", () => {
        state.orderTab = el.getAttribute("data-order-tab");
        renderInteractivePhone();
      });
    });

    root.querySelectorAll("[data-cart-inc]").forEach(el => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-cart-inc");
        state.cart[id] = (state.cart[id] || 0) + 1;
        renderInteractivePhone();
        showToast("已加入餐篮");
      });
    });

    root.querySelectorAll("[data-cart-dec]").forEach(el => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-cart-dec");
        state.cart[id] = Math.max(0, (state.cart[id] || 0) - 1);
        renderInteractivePhone();
      });
    });

    root.querySelectorAll("[data-pay]").forEach(el => {
      el.addEventListener("click", () => {
        const method = el.getAttribute("data-pay");
        if (method === "offline_usd" && !state.offlineBalanceOk) {
          showToast("商家线下佣金余额不足，请使用微信线上支付");
          return;
        }
        state.payMethod = method;
        renderInteractivePhone();
      });
    });

    root.querySelectorAll("[data-action]").forEach(el => {
      el.addEventListener("click", () => {
        const raw = el.getAttribute("data-action");
        const [act, param] = raw.split(":");
        if (act === "regionTip") showToast("首发服务区域为索马里南部（暂不支持切城）");
        if (act === "searchHint") showToast("已按当前服务区检索");
        if (act === "filterToast") showToast("已切换餐饮子分类");
        if (act === "shareTip") showToast("已生成微信小程序分享卡片");
        if (act === "supportTip") showToast("已接入平台中文客服");
        if (act === "contactStore") showToast("商家电话：+252 61 500 2288");
        if (act === "openContact") openContactSheet(param);
        if (act === "buyDeal") {
          showToast("团购券已生成，可在「我的-待核销」查看");
          setTimeout(() => {
            state.orderTab = "待核销";
            navigateTo("mine");
          }, 600);
        }
        if (act === "submitOrder") {
          const payText = state.payMethod === "wechat" ? "微信线上支付" : "线下美元现金";
          showToast(`下单成功（${payText}），商家已接单`);
          setTimeout(() => {
            state.orderTab = "进行中";
            navigateTo("mine");
          }, 650);
        }
      });
    });
  }

  /* =========================================================
     7. CONTACT SHEET (5 Channels for Display-Only Listings)
     ========================================================= */
  function openContactSheet(itemId) {
    const item = DATA.localListings.find(x => x.id === itemId) || DATA.localListings[0];
    const all5 = state.allContactChannels;
    const sheetBody = document.getElementById("sheetBody");

    sheetBody.innerHTML = `
      <div class="sheet-head">
        <h3>${item.cta} · 商家联系方式</h3>
        <button type="button" class="sheet-close" id="closeSheetBtn">×</button>
      </div>
      <div style="font-size:11.5px;color:#685F5A;margin-bottom:12px;">
        ${item.merchant} · 仅提供联系方式，不涉及平台在线交易
      </div>

      <button type="button" class="contact-row" data-toast="正在拉起拨号：${item.contact.phone}">
        <div class="contact-left">
          <div class="contact-icon" style="background:#E86B43;">☎</div>
          <div>
            <div style="font-size:13px;font-weight:750;">拨打电话</div>
            <div style="font-size:11px;color:#685F5A;">${item.contact.phone}</div>
          </div>
        </div>
        <span class="coral-pill-btn sm">拨打</span>
      </button>

      <button type="button" class="contact-row" data-toast="已复制微信号：${item.contact.wechat}">
        <div class="contact-left">
          <div class="contact-icon" style="background:#07C160;">微</div>
          <div>
            <div style="font-size:13px;font-weight:750;">复制微信号</div>
            <div style="font-size:11px;color:#685F5A;">${item.contact.wechat}</div>
          </div>
        </div>
        <span class="coral-pill-btn outline sm">复制</span>
      </button>

      ${all5 ? `
        <button type="button" class="contact-row" data-toast="正在打开 WhatsApp：${item.contact.whatsapp}">
          <div class="contact-left">
            <div class="contact-icon" style="background:#25D366;">W</div>
            <div>
              <div style="font-size:13px;font-weight:750;">WhatsApp 联系</div>
              <div style="font-size:11px;color:#685F5A;">${item.contact.whatsapp}</div>
            </div>
          </div>
          <span class="coral-pill-btn outline sm">联系</span>
        </button>

        <div class="contact-row" style="flex-direction:column;align-items:center;text-align:center;">
          <div style="font-size:12.5px;font-weight:750;">商家微信二维码</div>
          <div class="qr-mock"></div>
          <div style="font-size:11px;color:#9B918A;">长按识别添加商家微信</div>
        </div>
      ` : ""}

      <button type="button" class="contact-row" data-toast="已转接南索平台中文客服">
        <div class="contact-left">
          <div class="contact-icon" style="background:#241F1D;">客</div>
          <div>
            <div style="font-size:13px;font-weight:750;">平台客服协助</div>
            <div style="font-size:11px;color:#685F5A;">核实信息或反馈问题</div>
          </div>
        </div>
        <span class="coral-pill-btn outline sm">咨询</span>
      </button>
    `;

    document.getElementById("sheetMask").hidden = false;
    document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
    sheetBody.querySelectorAll("[data-toast]").forEach(btn => {
      btn.addEventListener("click", () => showToast(btn.getAttribute("data-toast")));
    });
  }

  function closeSheet() {
    document.getElementById("sheetMask").hidden = true;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("phoneToast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  /* =========================================================
     8. MODE SWITCHING & GLOBAL CONTROLS
     ========================================================= */
  function setMode(mode) {
    state.mode = mode;
    document.body.setAttribute("data-mode", mode);
    document.getElementById("boardStage").hidden = mode !== "board";
    document.getElementById("interactiveStage").hidden = mode !== "interactive";
    document.querySelectorAll("[data-mode-btn]").forEach(btn => {
      const active = btn.getAttribute("data-mode-btn") === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (mode === "board") renderBoard();
    else renderInteractivePhone();
  }

  function syncBalanceUI() {
    const btn = document.getElementById("toggleBalanceBtn");
    const label = document.getElementById("balanceLabel");
    const sw = document.getElementById("offlineSwitch");
    btn.classList.toggle("warn", !state.offlineBalanceOk);
    label.textContent = state.offlineBalanceOk ? "线下美元：可用" : "线下美元：余额不足";
    sw.checked = state.offlineBalanceOk;
  }

  // Event wiring
  document.querySelectorAll("[data-mode-btn]").forEach(btn => {
    btn.addEventListener("click", () => setMode(btn.getAttribute("data-mode-btn")));
  });

  document.getElementById("toggleBalanceBtn").addEventListener("click", () => {
    state.offlineBalanceOk = !state.offlineBalanceOk;
    syncBalanceUI();
    renderBoard();
    renderInteractivePhone();
  });

  document.getElementById("offlineSwitch").addEventListener("change", (e) => {
    state.offlineBalanceOk = e.target.checked;
    syncBalanceUI();
    renderBoard();
    renderInteractivePhone();
  });

  document.getElementById("channelsSwitch").addEventListener("change", (e) => {
    state.allContactChannels = e.target.checked;
    showToast(state.allContactChannels ? "已启用全部 5 种联系渠道" : "已切换为 3 种基础联系渠道");
  });

  document.getElementById("sheetMask").addEventListener("click", (e) => {
    if (e.target.id === "sheetMask") closeSheet();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
  });

  // Initial boot
  syncBalanceUI();
  renderBoard();
  renderInteractivePhone();
})();
