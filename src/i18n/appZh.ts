import { AppLang } from './config';
import { BaggageLimitInfo, GateCheckItem, TravelType } from '../types/travel';
import { CarSpaceCapacity } from '../data/allowances';
import { PLAN_DEFINITIONS, PlanDefinition } from '../data/planEntitlements';
import { ResolvedEntryRequirement } from '../data/entryRequirementsData';
import { AIRLINE_LIMITS_ZH, formatVerifiedDateZh } from './airlinesZh';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

export const PLAN_DEFINITIONS_ZH: Record<'FREE' | 'SILVER' | 'GOLD' | 'PLATINUM', PlanDefinition> = {
  FREE: {
    ...PLAN_DEFINITIONS.FREE,
    name: 'Free Starter',
    badge: '免费入门',
    formattedMonthly: 'CA$0',
    formattedYearly: 'CA$0',
    tagline: '适合每次出行规划单次行程的轻度旅客。',
    features: [
      '1 位旅客',
      '1 个当前行程',
      '最多 2 件行李（1 件托运行李 + 1 件随身行李）',
      '智能行李秤（重量测算）',
      'TSA / CATSA 3-1-1 液体规则检查',
      `${ACTIVE_AIRLINE_COUNT} 家在营航司行李额度（+${ARCHIVED_AIRLINE_COUNT} 份历史归档）`,
      '个人云端同步（跨设备保存）'
    ]
  },
  SILVER: {
    ...PLAN_DEFINITIONS.SILVER,
    name: 'Silver',
    badge: '单人常旅客',
    formattedMonthly: 'CA$1.99',
    formattedYearly: 'CA$19.99',
    tagline: '适合需要无限行李与高级打包工具的独行旅客及商旅人士。',
    features: [
      '1 位旅客',
      '2 个当前行程',
      '无限行李件数与行李秤',
      '空箱自重（皮重）扣除',
      '智能重新分配行李优化器',
      '行李防丢二维码标签（QR bag tags）',
      '客舱信息（10 类主力机型）',
      '旅行证件夹（常旅客卡与订座代码）',
      '可打印 PDF 行李打包清单',
      '个人云端同步（跨设备保存）'
    ]
  },
  GOLD: {
    ...PLAN_DEFINITIONS.GOLD,
    name: 'Gold',
    badge: '双人及小家庭',
    formattedMonthly: 'CA$3.99',
    formattedYearly: 'CA$29.99',
    tagline: '适合情侣或双人结伴出游，支持无限行程与 2 人同步协作。',
    features: [
      '2 位旅客（情侣与同行旅伴）',
      '无限当前行程',
      '无限行李件数与行李秤',
      '双人同步协作（Companion Sync）',
      '包含 Silver 全部功能'
    ]
  },
  PLATINUM: {
    ...PLAN_DEFINITIONS.PLATINUM,
    name: 'Platinum All-Inclusive',
    badge: '全享家庭版',
    formattedMonthly: 'CA$4.99',
    formattedYearly: 'CA$39.99',
    tagline: '适合高频飞行旅客与多成员家庭，享受无限制设备共享与安心出行。',
    features: [
      '无限旅客与家庭成员',
      '无限当前行程',
      '无限行李件数与行李秤',
      '家庭共享与无限设备同步',
      '包含 Gold 全部功能'
    ]
  }
};

export const OTHER_LIMITS_ZH: Record<
  string,
  {
    personalLimit: string;
    carryOnLimit: string;
    checkedLimit: string;
    carryOnWeightLimit?: string;
    checkedWeightLimit?: string;
    notes?: string;
  }
> = {
  amtrak: {
    personalLimit: '限重 25 lb (11 kg)，14 x 11 x 7 in — 可免费携带 2 件',
    carryOnLimit: '2 件随身行李，每件上限 50 lb (23 kg)，尺寸 28 x 22 x 14 in',
    checkedLimit: '开通托运服务的线路可免费托运 2 件行李（每件最高 50 lb）',
    carryOnWeightLimit: '每件 50 lb (23 kg)，允许携带 2 件',
    checkedWeightLimit: '每件 50 lb (23 kg)，最多 4 件（前 2 件免费）',
    notes: '每位乘客免费总计可带 2 件个人物品 + 2 件随身行李。额外行李每件 US$20。'
  },
  eurostar: {
    personalLimit: '1 件小型随身物品（手提包、电脑包或公文包）',
    carryOnLimit: '标准车票：可带 2 件大型随身行李（最长边不超过 33.5 in / 85 cm）',
    checkedLimit: '无普通托运行李服务（所有行李随身带上车厢）',
    carryOnWeightLimit: '无数字限重（须能自行搬运存放）',
    checkedWeightLimit: '不适用',
    notes: '欧洲之星无航空液体容量限制！可正常随身携带整瓶饮品与大瓶洗漱用品。'
  },
  viarail: {
    personalLimit: '1 件个人物品，限重 25 lb (11.5 kg)，17 x 13 x 6 in',
    carryOnLimit: '1 件大随身行李 (50 lb / 23 kg) 或 2 件中型行李（各 40 lb）',
    checkedLimit: '部分长途列车提供托运行李车厢（单件限重 50 lb）',
    carryOnWeightLimit: '1 件限重 50 lb (23 kg) 或 2 件各 40 lb',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: '魁北克市—温莎走廊线路与长途卧铺列车的行李细则略有差异。'
  },
  brightline: {
    personalLimit: '所有车票均免费包含 1 件座椅下方个人物品',
    carryOnLimit: '24 x 12 x 12 in，限重 48 lb（PREMIUM 免费包含，SMART 票收费 US$10）',
    checkedLimit: '限重 50 lb，28 x 22 x 14 in（US$25 托运费，PREMIUM 免费含）',
    carryOnWeightLimit: '48 lb (21.7 kg)',
    checkedWeightLimit: '50 lb (22.6 kg)',
    notes: '月台齐平无台阶登车设计便于推拉箱上下；全线车站均设行李寄存与托运服务。'
  },
  shinkansen: {
    personalLimit: '手提袋、购物袋或小型背包，可放上方行李架或膝上',
    carryOnLimit: '最多 2 件，每件上限 30 kg，三边之和 ≤ 160 cm',
    checkedLimit: '三边之和 160–250 cm 需提前预约“特大行李席位”',
    carryOnWeightLimit: '每件 30 kg (66 lb)，最多 2 件',
    checkedWeightLimit: '不适用 — 随身带入车厢存放',
    notes: '东海道、山阳、九州新干线携带 160–250 cm 特大行李必须预订专用“特大行李放置处附带座席”。'
  },
  greyhound: {
    personalLimit: '1 件个人物品（限重 25 lb），放于座椅下方或上方置物架',
    carryOnLimit: '1 件车厢随身包（最高 25 lb）随身带入客舱',
    checkedLimit: '车底行李舱免费托运 1 件行李（最高 50 lb，线性总尺寸不超过 62 in）',
    carryOnWeightLimit: '25 lb (11.3 kg)',
    checkedWeightLimit: '50 lb (22.6 kg) — 第 2 件加收 US$20',
    notes: '无机场级液体容量管控。现代巴士普遍配有免费 Wi-Fi 与电源插座。'
  },
  flixbus: {
    personalLimit: '1 件个人物品，尺寸限 16 x 12 x 7 in（限重 15 lb / 7 kg）',
    carryOnLimit: '放于座椅下方或上方行李架',
    checkedLimit: '免费包含 1 件车底行李舱行李（最大 31 x 20 x 12 in，限重 50 lb / 20 kg）',
    carryOnWeightLimit: '15 lb (7 kg)',
    checkedWeightLimit: '50 lb (20 kg)',
    notes: '可在线提前加购额外托运行李。支持手机出示电子车票直接上车。'
  },
  megabus: {
    personalLimit: '1 件小型随身物品（手提包、公文包、电脑包）放腿上或座下',
    carryOnLimit: '小型车厢随身包',
    checkedLimit: '每张车票含 1 件托运行李（最高 50 lb / 23 kg，三边之和 ≤ 62 in）',
    carryOnWeightLimit: '以能放于座下或膝上为准',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: '行李箱三边之和（长+宽+高）不得超过 62 in，由司机协助装入车底舱。'
  },
  royalcaribbean: {
    personalLimit: '随身日用背包存放护照、处方药、珠宝、泳衣与贵重电子品',
    carryOnLimit: '须能通过港口航站楼安检仪（约 24 x 16 in 通道尺寸）',
    checkedLimit: '无硬性件数上限（建议每位旅客不超过 2 件大箱，单件限重 50 lb 以内）',
    carryOnWeightLimit: '无限重（须由旅客自行携带登船）',
    checkedWeightLimit: '建议每件不超过 50 lb (23 kg) 便于港口搬运工送舱',
    notes: '重要提示：带防浪涌（Surge-Protected）插线板、电熨斗与蜡烛在港口安检时会被暂扣。'
  },
  carnival: {
    personalLimit: '随身携带登船卡、护照与必用品的小背包',
    carryOnLimit: '需通过码头 24 x 16 in 行李X光机',
    checkedLimit: '每位旅客最多 2 件大箱（每件最高 50 lb）交由码头搬运工送房',
    carryOnWeightLimit: '无限重限制',
    checkedWeightLimit: '每件 50 lb (23 kg)',
    notes: '登船当天每位成人可在随身行李内携带 1 瓶 750 mL 未开封葡萄酒或香槟。'
  },
  norwegian: {
    personalLimit: '登船首日下午等待大箱送达房间期间使用的日用包',
    carryOnLimit: '须能通过港口航站楼安检仪',
    checkedLimit: '每位旅客 2 件托运大箱（每件限重 50 lb）交码头行李工',
    carryOnWeightLimit: '无限重限制',
    checkedWeightLimit: '50 lb (23 kg)',
    notes: '抵港前务必将邮轮公司行李牌订在每件托运行李把手上。'
  }
};

export function localizeAllowanceLimitZh(limit: BaggageLimitInfo): BaggageLimitInfo {
  const zh = AIRLINE_LIMITS_ZH[limit.id] || OTHER_LIMITS_ZH[limit.id];
  if (!zh) return limit;
  return {
    ...limit,
    personalLimit: zh.personalLimit,
    carryOnLimit: zh.carryOnLimit,
    checkedLimit: zh.checkedLimit,
    carryOnWeightLimit: zh.carryOnWeightLimit ?? limit.carryOnWeightLimit,
    checkedWeightLimit: zh.checkedWeightLimit ?? limit.checkedWeightLimit,
    notes: zh.notes ?? limit.notes
  };
}

export const CAR_CAPACITIES_ZH: CarSpaceCapacity[] = [
  {
    sizeCategory: '大型 SUV / MPV 商务车',
    exampleVehicles: 'Chevy Suburban、Ford Expedition、Honda Odyssey、Toyota Sienna',
    capacityLuggage: '6 到 8 个 24 英寸标准箱 + 4 到 6 个双肩包',
    trunkVolumeCuFt: '35–42 立方英尺（立起三排）/ 80+ 立方英尺（放倒）',
    suitcaseCount: 8,
    recommendations: [
      '最重的硬壳行李箱最先平铺垫放在后备箱底板。',
      '软包与双肩包用来填补座椅脚下和侧面缝隙。',
      '注意不要遮挡后窗玻璃视线，确保行车安全。',
      '将车载急救包与应急工具放在最上层顺手位置。'
    ]
  },
  {
    sizeCategory: '中大型 / 紧凑型 SUV',
    exampleVehicles: 'Toyota RAV4、Honda CR-V、Subaru Outback、Mazda CX-5',
    capacityLuggage: '3 到 5 个 24 英寸标准箱 + 3 个双肩包',
    trunkVolumeCuFt: '30–38 立方英尺',
    suitcaseCount: 4,
    recommendations: [
      '将标准登机箱竖立侧放排齐，以充分利用底板深度。',
      '停车离开时拉上后备箱遮物帘，防止贵重行李暴露在外。',
      '左右两侧重量尽量均衡分布。'
    ]
  },
  {
    sizeCategory: '中大型轿车',
    exampleVehicles: 'Toyota Camry、Honda Accord、Tesla Model 3、Hyundai Sonata',
    capacityLuggage: '2 到 3 个标准行李箱 + 2 个圆筒旅行袋',
    trunkVolumeCuFt: '15–17 立方英尺',
    suitcaseCount: 3,
    recommendations: [
      '关上后备箱盖时注意给两侧铰链臂预留向下压合的空间。',
      '软面圆筒旅行包比硬壳箱更容易塞入轮拱凸起边缘的空隙。'
    ]
  },
  {
    sizeCategory: '紧凑型轿车 / 两厢掀背车',
    exampleVehicles: 'Honda Civic、VW Golf、Toyota Corolla、Mini Cooper',
    capacityLuggage: '1 到 2 个标准行李箱 + 2 个小双肩包',
    trunkVolumeCuFt: '11–14 立方英尺',
    suitcaseCount: 2,
    recommendations: [
      '1 至 2 人出行时可放倒一侧后排座椅拓展装载长度。',
      '使用压缩收纳袋（Compression Cubes）显著缩小衣物占地空间。'
    ]
  }
];

export const tsa311RulesZh = {
  title: 'TSA / CATSA 3-1-1 液体规则（随身安检）',
  rule34oz: '单瓶液体、气雾剂、凝胶容器容量不得超过 100 mL（3.4 fl oz）。',
  rule1quart: '所有随身液体必须装入 1 个容量 1 L（CATSA）或 1 夸脱（TSA）的透明可密封塑料袋内。',
  rule1bag: '每位旅客随身行李内限带 1 个透明可密封液体袋。',
  exemptions: [
    '处方液体药品与吸入器（过安检时请主动单独向安检员声明）',
    '合理旅程用量的婴儿配方奶、母乳及婴儿泥状辅食',
    '安检区之后购买的免税液体商品（须密封在防拆免税袋内并保留小票）'
  ],
  lithiumBatteryRule:
    '核心安全规定：备用锂电池及移动电源（充电宝）严禁放入托运行李！必须随身携带并在随身行李中妥善保护电极。'
};

export function getDefaultChecklistForModeZh(travelType: TravelType): GateCheckItem[] {
  const ts = Date.now();
  switch (travelType) {
    case 'TRAIN':
      return [
        { id: `gc-${ts}-1`, text: '备妥所有旅客的有效带照身份证件或护照与火车票', completed: false, required: true },
        { id: `gc-${ts}-2`, text: '离线保存电子车票 / 二维码', completed: false, required: true },
        { id: `gc-${ts}-3`, text: '行李挂好姓名及目的车站吊牌', completed: false, required: true },
        { id: `gc-${ts}-4`, text: '贵重物品与电脑充电器放入随身小包', completed: false, required: true },
        { id: `gc-${ts}-5`, text: '旅行颈枕、水壶和零食放在手边易取处', completed: false, required: false }
      ];
    case 'BUS':
      return [
        { id: `gc-${ts}-1`, text: '备妥有效身份证件与长途巴士二维码电子票', completed: false, required: true },
        { id: `gc-${ts}-2`, text: '离线保存发车时刻表与换乘车站地址', completed: false, required: true },
        { id: `gc-${ts}-3`, text: '大件行李挂好车底行李舱识别标签', completed: false, required: true },
        { id: `gc-${ts}-4`, text: '常用药品、耳机与充电宝放入车厢随身背包', completed: false, required: true },
        { id: `gc-${ts}-5`, text: '装好便携水杯与小薄毯', completed: false, required: false }
      ];
    case 'CRUISE':
      return [
        { id: `gc-${ts}-1`, text: '备齐有效护照、登船通行证与邮轮行程单', completed: false, required: true },
        { id: `gc-${ts}-2`, text: '打印邮轮专属行李条并订牢在所有大箱上', completed: false, required: true },
        { id: `gc-${ts}-3`, text: '随身手提袋装好第 1 天的换洗衣物与泳衣', completed: false, required: true },
        { id: `gc-${ts}-4`, text: '处方药、珠宝及旅行保险单随身携带勿托运', completed: false, required: true },
        { id: `gc-${ts}-5`, text: '离线核对登船码头地址与预约时段', completed: false, required: false }
      ];
    case 'CAR':
      return [
        { id: `gc-${ts}-1`, text: '备齐有效驾驶证、车辆行驶证与车险保单', completed: false, required: true },
        { id: `gc-${ts}-2`, text: '提前下载沿途无信号路段的离线地图', completed: false, required: true },
        { id: `gc-${ts}-3`, text: '检查随车应急工具包、胎压计与搭电线', completed: false, required: true },
        { id: `gc-${ts}-4`, text: '饮水零食、车载保温箱与垃圾袋置于座舱内', completed: false, required: true },
        { id: `gc-${ts}-5`, text: '中控台备好急救包、手电筒与太阳镜', completed: false, required: false }
      ];
    case 'PLANE':
    default:
      return [
        { id: `gc-${ts}-1`, text: '备齐每位旅客的有效护照或官方带照身份证件', completed: false, required: true },
        { id: `gc-${ts}-2`, text: '离线保存登机牌与预订确认单', completed: false, required: true },
        { id: `gc-${ts}-3`, text: '充电宝与备用锂电池全部留在随身行李内（严禁托运）', completed: false, required: true },
        { id: `gc-${ts}-4`, text: '随身液体容器 ≤ 100 mL（3.4 fl oz），集中装入 1 个 1 L / 1 夸脱透明袋', completed: false, required: true },
        { id: `gc-${ts}-5`, text: '婴儿食品及处方液体药水过安检时主动单独申报', completed: false, required: false }
      ];
  }
}

export const COUNTRY_NAME_ZH: Record<string, string> = {
  'United States': '美国',
  Canada: '加拿大',
  Mexico: '墨西哥',
  'United Kingdom': '英国',
  France: '法国',
  Italy: '意大利',
  Spain: '西班牙',
  Germany: '德国',
  Japan: '日本',
  'South Korea': '韩国',
  Australia: '澳大利亚',
  Netherlands: '荷兰',
  Portugal: '葡萄牙',
  Switzerland: '瑞士',
  Greece: '希腊',
  Ireland: '爱尔兰',
  Thailand: '泰国',
  Singapore: '新加坡',
  Vietnam: '越南',
  India: '印度',
  'United Arab Emirates': '阿联酋',
  Türkiye: '土耳其',
  Turkey: '土耳其',
  Brazil: '巴西',
  'Costa Rica': '哥斯达黎加',
  'Dominican Republic': '多米尼加共和国',
  Cuba: '古巴',
  Jamaica: '牙买加',
  Bahamas: '巴哈马',
  'New Zealand': '新西兰',
  Taiwan: '中国台湾',
  Indonesia: '印度尼西亚',
  Philippines: '菲律宾',
  China: '中国大陆',
  Colombia: '哥伦比亚',
  Peru: '秘鲁',
  Argentina: '阿根廷',
  Chile: '智利',
  Morocco: '摩洛哥',
  Egypt: '埃及',
  'South Africa': '南非',
  Kenya: '肯尼亚',
  Qatar: '卡塔尔',
  Iceland: '冰岛',
  Norway: '挪威',
  Sweden: '瑞典',
  Denmark: '丹麦',
  Finland: '芬兰',
  Austria: '奥地利',
  Belgium: '比利时',
  Malaysia: '马来西亚',
  Poland: '波兰',
  Panama: '巴拿马',
  Ethiopia: '埃塞俄比亚',
  'Latin America': '拉丁美洲',
  Africa: '非洲',
  'Unknown Destination': '未知目的地'
};

export function formatDestinationTravelHeadingZh(destinationName: string): string {
  const trimmed = destinationName.trim();
  if (!trimmed || trimmed === 'Unknown Destination' || trimmed === '未知目的地') {
    return '前往您的目的地';
  }
  const zhName = COUNTRY_NAME_ZH[trimmed] || trimmed;
  return `前往${zhName}旅行`;
}

const ENTRY_RULE_EXACT_ZH: Record<string, string> = {
  'Must be valid for duration of intended stay': '护照须在计划停留期间全程有效',
  'Must be valid for duration of stay': '护照须在停留期间全程有效',
  'Must be valid for duration of intended stay (6 months recommended)': '护照须在计划停留期间全程有效（建议留足 6 个月以上有效期）',
  'Must be valid for duration of stay (6 months recommended)': '护照须在停留期间全程有效（建议留足 6 个月以上有效期）',
  'Must be valid for at least 1 day beyond entry date': '护照有效期须比入境日期多出至少 1 天',
  'Must be valid at least 3 months beyond intended departure date from Schengen Area': '护照有效期须超出预计离开申根区日期至少 3 个月',
  'Must be valid at least 3 months beyond departure date from Schengen Area (6 months recommended)': '护照有效期须超出离开申根区日期至少 3 个月（建议 6 个月）',
  'Must be valid at least 3 months beyond planned departure from Schengen Area': '护照有效期须超出预计离开申根区日期至少 3 个月',
  'Must be valid at least 3 months beyond date of departure from Schengen Area': '护照有效期须超出离开申根区日期至少 3 个月',
  'Must be valid at least 3 months beyond planned departure date from Schengen Area': '护照有效期须超出预计离开申根区日期至少 3 个月',
  'Must be valid at least 3 months beyond intended departure from Schengen Area': '护照有效期须超出预计离开申根区日期至少 3 个月',
  'Must be valid at least 3 months beyond planned departure date': '护照有效期须超出预计离境日期至少 3 个月',
  'Must be valid at least 3 months beyond departure date (6 months recommended)': '护照有效期须超出离境日期至少 3 个月（建议 6 个月）',
  'Must be valid at least 3 months beyond entry date': '护照有效期须超出入境日期至少 3 个月',
  'Must be valid at least 6 months beyond intended stay with 2 blank pages': '护照须在预计停留期后仍有至少 6 个月有效期，并含至少 2 页空白签证页',
  'Must be valid at least 6 months with minimum 2 blank pages': '护照有效期至少 6 个月，且至少保留 2 页空白页',
  'Must be valid at least 6 months from arrival date with 2 blank pages': '自抵达日起护照有效期至少 6 个月，并保留至少 2 页空白页',
  'Must be valid at least 6 months beyond arrival date': '护照有效期须超出抵达日期至少 6 个月',
  'Must be valid at least 6 months beyond date of arrival': '护照有效期须超出抵达日期至少 6 个月',
  'Must be valid at least 6 months from arrival date': '自抵达日起护照须至少还有 6 个月有效期',
  'Must be valid at least 6 months beyond entry date': '护照有效期须超出入境日期至少 6 个月',
  'Must be valid at least 6 months from entry date': '自入境日起护照须至少还有 6 个月有效期',
  'Must be valid at least 6 months from entry date with blank pages': '自入境日起护照须至少有 6 个月有效期并保留空白签证页',
  'Must be valid at least 6 months with 2 blank pages': '护照须有至少 6 个月有效期及 2 页空白签证页',
  'Must be valid at least 150 days from arrival date (6 months recommended)': '自抵达日起护照须至少有 150 天有效期（建议 6 个月）',
  'Must be valid at least 30 days beyond departure date with 2 consecutive blank visa pages': '护照须超出离境日期至少 30 天有效，且含连续 2 页空白签证页',
  'Must be valid at least 30 days beyond intended departure date with 2 blank pages': '护照须超出预计离境日期至少 30 天有效，并含 2 页空白签证页',
  'REAL ID compliant driver license or US Passport required for commercial domestic flights': '搭乘美国国内商业航班须出示符合 REAL ID 标准的驾照或美国护照',
  'REAL ID compliant driver license or US Passport required': '须出示符合 REAL ID 标准的驾照或美国护照',
  'Valid government photo ID required for domestic boarding': '国内登机/乘车须出示政府签发的有效带照身份证件',
  'Valid government photo ID required for domestic travel': '国内出行须出示政府签发的有效带照身份证件',
  'Valid government photo ID required': '须出示政府签发的有效带照身份证件',
  'Valid government photo ID and citizenship proof required': '须出示有效带照政府身份证件及公民身份证明',
  'Valid driver license required for domestic road travel': '国内自驾出行须携带有效驾驶证',
  'Set your destination city or country to check passport validity rules': '输入您的目的地城市或国家即可查询护照有效期要求'
};

const ENTRY_BADGE_EXACT_ZH: Record<string, string> = {
  'Visa-free — up to 180 days': '免签入境 — 最长 180 天',
  'Visa-free — up to 90 days': '免签入境 — 最长 90 天',
  'Visa-free — up to 60 days': '免签入境 — 最长 60 天',
  'Visa-free — up to 30 days': '免签入境 — 最长 30 天',
  'Visa-free — up to 8 months': '免签入境 — 最长 8 个月',
  'ETA required before travel — up to 180 days': '出行前须申请 UK ETA — 最长 180 天',
  'eTA required before travel — up to 90 days': '出行前须申请 eTA 电子旅行授权 — 最长 90 天',
  'eTA required before travel — apply online': '出行前须申请 eTA — 在线办理',
  'e-Visa required before travel — apply online': '出行前须申请电子签证（e-Visa）— 在线办理',
  'e-Visa required before travel — up to 90 days': '出行前须申请电子签证（e-Visa）— 最长 90 天',
  'Visa required — apply in advance': '须提前办理签证',
  'Visa on arrival — 30 days': '落地签 — 30 天',
  'Domestic travel (No visa required)': '国内行程（无需签证）',
  'Destination required': '请先填写目的地',
  'Check official advisory': '请核对官方出入境公告'
};

const ENTRY_STAY_EXACT_ZH: Record<string, string> = {
  'Unlimited (Home Country)': '无停留天数限制（本国境内）',
  'Up to 180 days (6 months)': '最长 180 天（6 个月）',
  'Up to 180 days': '最长 180 天',
  '90 days within any 180-day period (Schengen Area)': '任意 180 天内累计最多 90 天（申根区）',
  '90 days within any 180-day period': '任意 180 天内累计最多 90 天',
  'Up to 90 days': '最长 90 天',
  'Up to 90 days per year': '每年最长 90 天',
  '90 days': '90 天',
  '90 days (extendable up to 180 days per year)': '90 天（每年最多可延至 180 天）',
  'Up to 90 days per visit (valid 1 year)': '每次最长 90 天（授权 1 年有效）',
  'Up to 90 days per visit (valid 12 months)': '每次最长 90 天（授权 12 个月有效）',
  'Up to 90 days (Single or Multiple Entry eVisa)': '最长 90 天（单次或多次电子签）',
  'Up to 90 days (not part of Schengen zone)': '最长 90 天（非申根区，不占申根天数）',
  'Up to 90 days (outside Schengen)': '最长 90 天（非申根区）',
  'Up to 90 days (set by immigration officer at entry)': '最长 90 天（由入境官员现场批注）',
  'Up to 90 days (can be extended to 8 months)': '最长 90 天（可申请延至 8 个月）',
  'Up to 90 days per visit (1-year or 5-year tourist e-Visa allows 180 days/year)': '每次最长 90 天（1 年或 5 年旅游电子签全年限累计 180 天）',
  '30 days to 90 days (depending on e-Visa category)': '30 至 90 天（视电子签类别而定）',
  'Varies by visa type (typically 30-60 days)': '视签证种类而定（通常 30–60 天）',
  'Varies by visa issued (10-year multi-entry typically allows 60 days per stay)': '视获批签证而定（10 年多次通常每次停留 60 天）',
  'Up to 60 days (extendable by 30 days in-country)': '最长 60 天（可在当地续延 30 天）',
  'Up to 60 days': '最长 60 天',
  '30 days on arrival (free entry stamp)': '入境后 30 天（免费入境章）',
  '30 days on arrival': '入境后 30 天',
  '30 days (extendable once for 30 days)': '30 天（可续签一次延长 30 天）',
  '30 days (extendable once)': '30 天（可延期一次）',
  'Up to 30 days (tourist fee included in airline ticket)': '最长 30 天（旅游税费通常已含在机票内）',
  'Up to 30 days (extendable in-country)': '最长 30 天（可在境内办理延期）',
  'Up to 30 days': '最长 30 天',
  '30 days': '30 天',
  'Up to 8 months for Canadian tourists': '加拿大游客最长可停留 8 个月',
  'Set destination': '请先选择目的地',
  'Refer to government portal': '请参阅官方政府出入境门户'
};

const ENTRY_NOTES_EXACT_ZH: Record<string, string> = {
  'Canadian citizens do not need an ESTA for air travel directly entering the US. Ensure your return travel proof is available.':
    '加拿大公民乘飞机直飞入境美国无需申请 ESTA。请备妥返程或离开机票证明以备查验。',
  'Domestic US travel requires valid government-issued photo ID (REAL ID or US Passport).':
    '美国国内出行须携带政府签发的有效带照证件（REAL ID 驾照或美国护照）。',
  'Domestic Canadian flights require valid government photo ID.':
    '加拿大国内航班须出示官方签发的有效带照身份证件。',
  'US citizens do not require an eTA to enter Canada by air with a valid US passport.':
    '美国公民持有效美国护照乘机入境加拿大无需申请加拿大 eTA。',
  'Immigration entry form (FMM) issued electronically upon arrival at major international airports.':
    '在主要国际机场入境时通过电子系统直接签发入境记录（FMM）。',
  'Electronic entry stamp issued upon arrival. Keep digital entry record safely.':
    '抵达时签发电子入境许可记录，请妥善保存电子凭证。',
  'UK Electronic Travel Authorisation (ETA) required before boarding. Apply via official UK ETA app or gov.uk/eta (£20 fee).':
    '登机前必须办妥英国电子旅行授权（UK ETA）。请通过官方 UK ETA 应用或 gov.uk/eta 申请（费用 £20）。',
  'UK Electronic Travel Authorisation (ETA) required prior to travel. Valid for multiple entries over 2 years.':
    '出发前须先获批英国电子旅行授权（UK ETA）。2 年有效期内可多次入境。',
  'Passport must have been issued within the last 10 years. EU ETIAS is not yet in operation.':
    '护照签发日期须在最近 10 年以内。欧洲 ETIAS 尚未启用。',
  'Ensure passport has at least 2 blank pages and was issued within past 10 years.':
    '请确认护照至少有 2 页空白页且签发未满 10 年。',
  'Must declare presence if arriving from another Schengen country without border controls.':
    '若由其他无边检申根国陆路/内部航班入境，部分地区要求依规定登记停留信息。',
  'Schengen 90/180-day rule strictly enforced across all Schengen member states.':
    '全部申根成员国合并严格执行任意 180 天内最多停留 90 天规则。',
  'Proof of accommodation and return travel funds may be requested by border officials.':
    '边境官员可能会查验酒店预订确认函、返程机票及足够财力证明。',
  'Ensure your passport is stamped upon initial entry into the Schengen zone.':
    '首次进入申根区机场过关时请确认护照盖有清晰入境印章。',
  'Schengen 90/180 day calculator applies.': '适用申根区 90/180 天累计停留计算规则。',
  'Check passport expiry carefully; must have been issued within past 10 years.': '请仔细核对护照过期日期及签发年限（须在 10 年以内）。',
  'Complete Visit Japan Web electronic customs & immigration declaration QR code prior to departure.':
    '行前在 Visit Japan Web 填写电子入境及海关申报并保存二维码以加速通关。',
  'Pre-register on Visit Japan Web to expedite airport immigration clearance at NRT/HND/KIX.':
    '提前在 Visit Japan Web 完成登记，可在成田、羽田、关西机场快速扫码入境。',
  'K-ETA requirement currently exempted for Canadian passport holders for tourism until further notice.':
    '持加拿大护照赴韩旅游目前暂时豁免申请 K-ETA（恢复执行前均适用）。',
  'K-ETA currently temporarily exempted for US passport holders. Confirm status prior to departure.':
    '持美国护照目前亦享有 K-ETA 临时豁免待遇，出发前请再核实一次状态。',
  'Electronic Travel Authority (subclass 601) is MANDATORY before boarding. Apply via Australian ETA smartphone app.':
    '登机前必须通过“Australian ETA”官方手机应用获批 601 类别电子旅行授权（ETA）。',
  'US citizens must obtain an Electronic Travel Authority (ETA) via the Australian ETA App prior to airport check-in.':
    '美国公民在机场值机前必须通过官方 Australian ETA 应用取得澳大利亚电子授权（ETA）。',
  'NZeTA (New Zealand Electronic Travel Authority) and IVL tourism conservation levy must be approved before flight.':
    '起飞前必须预先获批新西兰电子旅行授权（NZeTA）并缴付国际游客保护与旅游税（IVL）。',
  'Apply for NZeTA through the official government app or website prior to travel.':
    '出行前请通过新西兰政府官方应用或官网办理 NZeTA。',
  'Visa required in advance. 144-hour visa-free transit is available for eligible transit flights to a 3rd country.':
    '须提前办妥签证；若符合过境前往第三国联程条件，部分口岸可适用过境免签政策。',
  'Apply in advance at Chinese visa application service centers. Check 144-hour transit rules if connecting.':
    '请提前向中国签证申请服务中心递交申请；中转旅客请先核查适用口岸的过境免签条款。',
  'Indian e-Visa must be applied online at least 4 days in advance and printed before airport check-in.':
    '印度电子签（e-Visa）须至少提前 4 天在线申请，并在机场值机前打印纸质件。',
  'Electronic Visa (e-Visa) must be obtained online prior to departure.': '出行前须在官方平台提前取得电子签证（e-Visa）。',
  'Electronic Visa (eVisa) is mandatory before departure. Apply through official immigration portal.':
    '出发前必须通过官方移民局网站办好电子签证（e-Visa）。',
  'Apply for official eVisa online prior to travel; print paper copy for check-in and border control.':
    '行前线上申请官方电子签并打印随身携带，供登机及入境边检查验。',
  'Thailand expanded visa exemption to 60 days for Canadian tourists. Proof of onward flight may be requested.':
    '泰国对加拿大游客实行最长 60 天免签，入境或值机时可能查验离境机票。',
  'Visa exemption scheme allows 60 days. Airlines may deny boarding without proof of onward travel within 60 days.':
    '免签最长可停留 60 天；若无 60 天内的离境续程机票，航司有权拒绝办理登机。',
  'Electronic Visa on Arrival (e-VOA) available online before departure (500,000 IDR ~$35 USD) or at airport.':
    '可在行前线上办理电子落地签（e-VOA，500,000 印尼盾，约 US$35）或抵达机场现场办理。',
  'Pay Visa on Arrival fee (500,000 IDR) at airport or apply for e-VOA online prior to flight.':
    '抵达印尼机场支付落地签费用（500,000 印尼盾）或起飞前在线办理 e-VOA。',
  'SG Arrival Card electronic declaration (free) must be submitted within 3 days prior to arrival.':
    '须在抵新前 3 天内免费在线填报新加坡电子入境卡（SG Arrival Card）。',
  'Submit SG Arrival Card online prior to landing. Chewing gum and e-cigarettes are strictly illegal.':
    '落地前在线提交 SG Arrival Card。新加坡严禁携带电子烟及违规口香糖入境。',
  'Free 30-day tourist entry stamp issued upon arrival at airport.': '抵境机场直接签发免费 30 天旅游入境许可。',
  'US citizens receive a free 30-day visit visa on arrival.': '美国公民入境可免费获签 30 天访客许可。',
  'Must fill out free electronic entry/exit ticket (e-Ticket) online prior to airport check-in.':
    '机场值机前必须先免费在线填写多米尼加出入境电子票单（e-Ticket）。',
  'Mandatory digital e-Ticket required for both arrival and departure.': '入境及离境均强制要求事先提交数字 e-Ticket。',
  'Proof of return or onward ticket is strictly verified by airlines before boarding.':
    '航司在值机或登机前会严格核验往返或下一程离境机票。',
  'Return ticket mandatory. Visa-free stay duration granted up to 180 days at discretion of immigration.':
    '必须持有返程机票；最终免签停留期最长 180 天，以入境边检审批为准。',
  'Complete the mandatory online C5 Passenger Declaration Form prior to flight.': '起飞前须在线填妥牙买加强制性 C5 旅客申报表。',
  'Online C5 entry card must be filled out before arrival.': '抵达前必须在网上完成 C5 入境卡填报。',
  'Proof of return ticket required.': '须提供返程或续程机票证明。',
  'Return ticket required for entry.': '入境须出示返程机票。',
  'Brazil e-Visa required for Canadian citizens. Apply through official portal before flight.':
    '加拿大公民须办理巴西电子签（e-Visa），请在飞前通过官方门户提交申请。',
  'Official Brazil e-Visa required for US tourists prior to boarding.':
    '美国游客在登机前须持有有效的巴西官方电子签证（e-Visa）。',
  'Mandatory Check-Mig registration form must be submitted online 24 to 1 hour before flight.':
    '须在航班起飞前 24 小时至 1 小时内在线填写哥伦比亚 Check-Mig 登记表。',
  'Submit Check-Mig form prior to check-in.': '请在办理机场值机前提交 Check-Mig 登记表。',
  'Immigration official stamps allowed length of stay (usually 30 to 90 days).': '由入境边检官员当场在护照核定允许停留天数（通常 30 至 90 天）。',
  'Ensure your passport is stamped on arrival; keep receipt safely.': '抵境时务必核实护照已盖入境章，并妥善保存小票凭证。',
  'Turkey abolished visas for Canadian tourists. Passport must have at least 150 days validity from arrival date (6 months recommended).':
    '土耳其对加拿大游客免签。护照自抵达日起须至少有 150 天有效期（建议 6 个月）。',
  'US passport holders are exempt from tourist visa requirements for stays up to 90 days. Passport must be valid at least 150 days from arrival date (6 months recommended).':
    '美国护照持有人享 90 天内旅游免签，护照自抵达日起须至少有 150 天有效期（建议 6 个月）。',
  'Schengen 90-day tourist limitation applies across all European Schengen countries combined.':
    '所有欧洲申根国家共用累计 90 天（180 天周期内）旅游免签限额。',
  'Schengen calculation applies.': '按申根区停留天数合并计算。',
  'Schengen member state rules apply.': '适用申根成员国共同出入境规定。',
  'Ensure entry stamp is obtained at first Schengen airport.': '请在首个抵达的申根区机场确保获取入境章。',
  'Schengen 90/180-day allowance applies.': '适用申根区 90/180 天停留限制。',
  'Schengen member state.': '该国为申根区成员国。',
  'Switzerland participates in the Schengen border-free zone.': '瑞士属于申根区成员国。',
  'Schengen agreement rules apply.': '适用申根协定停留规则。',
  'Ireland is NOT in the Schengen Area. Stays in Ireland do NOT count toward Schengen 90-day limit.':
    '爱尔兰不属于申根区！在爱尔兰的停留天数不计入申根 90 天限额。',
  'Ireland maintains independent immigration from Schengen zone.': '爱尔兰实行独立于申根区的出入境边检制度。',
  'Egyptian government requires Canadian passport holders to obtain an entry visa at an embassy/consulate prior to arrival.':
    '埃及官方规定加拿大护照持有人须行前向埃及使领馆申请纸质入境签证。',
  'Visa on arrival available at airports ($25 USD cash) or apply via official Egyptian e-Visa portal.':
    '可在抵达机场办理落地签（需备 US$25 现金）或行前通过埃及官方电子签门户申办。',
  'Strict passport requirement: Must have at least 2 entirely blank unstamped visa pages facing each other.':
    '严格护照规定：必须留有至少 2 页完全空白且相邻对开的签证页。',
  'Airlines will strictly deny boarding without 2 consecutive blank visa pages.':
    '若无连续 2 页空白签证页，航司将严格拒绝登机。',
  'Ensure your entry stamp (with entry registration number) is clearly placed in your passport upon arrival.':
    '抵达入境后请核查护照上的入境章及手写/机打登记号码是否清晰完整。',
  'Keep entry stamp intact for departure.': '请保持护照入境印章完整以供离境查验。',
  'Return or onward flight ticket required before boarding.': '登机前须备妥返程或下一站机票。',
  'Proof of onward travel required.': '须出示继续前往下一目的地的行程证明。',
  'Mandatory registration on official eTravel portal within 72 hours prior to arrival.':
    '须在抵菲前 72 小时内完成菲律宾官方 eTravel 电子入境登记。',
  'Complete eTravel declaration online before flight.': '起飞前请在网上完成 eTravel 申报。',
  'Mandatory Malaysia Digital Arrival Card (MDAC) must be registered online within 3 days prior to arrival.':
    '须在抵达马来西亚前 3 天内在线填报数字入境卡（MDAC）。',
  'Register MDAC card online prior to landing.': '航班降落前请在线登记 MDAC 卡。',
  'Kenya Electronic Travel Authorisation (eTA) is mandatory for all visitors before boarding. Apply via official portal.':
    '所有访客登机前必须办妥肯尼亚电子旅行授权（eTA），请至官方网站申办。',
  'All travelers must obtain Kenya eTA before flight departure.': '所有旅客须在航班起飞前获批肯尼亚 eTA。',
  'Free visa waiver issued on arrival for Canadian citizens.': '加拿大公民抵境可获免费免签入境许可。',
  'US citizens receive 30-day visa waiver upon arrival.': '美国公民入境时可获 30 天免签许可。',
  'Official government travel advisories provide the most up-to-date entry regulations, required visa forms, and validity rules.':
    '各国官方旅行公告会持续发布最新的出入境政策、必填申报表单及护照有效期细则。',
  'US citizens do not require an eTA to enter Canada with a valid US passport. Present your valid US passport or WHTI-compliant ID at land border crossings.':
    '美国公民持有效美国护照入境加拿大无需申请 eTA。陆路口岸请出示有效美国护照或符合 WHTI 标准的证件。',
  'US citizens do not require an eTA to enter Canada with a valid US passport. Present your passport for cross-border rail clearance.':
    '美国公民持有效美国护照无需 eTA 即可入境加拿大。跨境乘火车时请备妥护照查验。',
  'US citizens do not require an eTA to enter Canada with a valid US passport. Valid passport required for port clearance.':
    '美国公民持有效美国护照无需 eTA 即可入境加拿大。港口边检需出示有效护照。',
  'US citizens do not require an eTA to enter Canada with a valid US passport.':
    '美国公民持有效美国护照入境加拿大无需办理加拿大 eTA。',
  'Domestic Canadian road travel requires a valid driver license and vehicle registration.':
    '加拿大境内自驾出行须携带有效驾照和车辆注册证。',
  'Domestic Canadian travel requires valid government photo ID for boarding and ticket verification.':
    '加拿大国内出行登机/乘车查票须出示政府签发的有效带照身份证件。',
  'Domestic coastal voyages require valid government photo ID or passport for boarding.':
    '加拿大国内沿海航线登船须出示政府签发的有效带照证件或护照。',
  'Domestic Canadian travel requires valid government-issued photo ID.':
    '加拿大国内出行须携带政府签发的有效带照证件。',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Present your passport at land border checkpoints.':
    '加拿大公民持有效加拿大护照入境美国无需 ESTA。陆路过关请出示有效护照。',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Present your passport at rail border clearance.':
    '加拿大公民持有效加拿大护照无需 ESTA 即可入境美国。跨境铁路边检请出示护照。',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Valid passport required for port clearance.':
    '加拿大公民持有效加拿大护照无需 ESTA 即可入境美国。港口通关须备妥有效护照。',
  'Canadian citizens do not need an ESTA to enter the US with a valid Canadian passport. Ensure return travel proof is available.':
    '加拿大公民持有效加拿大护照入境美国无需 ESTA，请备好返程证明。',
  'Domestic US road travel requires a valid driver license and vehicle registration.':
    '美国境内自驾须随车携带有效驾驶证及车辆注册证件。',
  'Domestic US travel requires valid government-issued photo ID for boarding.':
    '美国国内出行登乘须出示官方签发的有效带照身份证件。',
  'Closed-loop domestic cruises require government-issued photo ID and proof of citizenship (or US passport).':
    '美国闭环国内邮轮航线须出示有效带照身份证件及公民身份证明（或美国护照）。',
  'Domestic US travel requires valid government-issued photo ID.':
    '美国国内出行须随身携带政府签发的有效带照身份证件。'
};

export function localizeEntryRequirementZh(res: ResolvedEntryRequirement): ResolvedEntryRequirement {
  const translateRule = (txt: string): string => {
    const exact = ENTRY_RULE_EXACT_ZH[txt.trim()];
    if (exact) return exact;
    return txt
      .replace(/We don't have entry data for (.+) yet — check travel\.gc\.ca\./i, '暂未收录 $1 的具体入境数据 — 请直接查询 travel.gc.ca。')
      .replace(/We don't have entry data for (.+) yet — check travel\.state\.gov\./i, '暂未收录 $1 的具体入境数据 — 请直接查询 travel.state.gov。');
  };

  const translateBadge = (badge: string): string => {
    const exact = ENTRY_BADGE_EXACT_ZH[badge.trim()];
    if (exact) return exact;
    return badge
      .replace(/Visa-free — up to (\d+) days/i, '免签入境 — 最长 $1 天')
      .replace(/ETA required before travel — up to (\d+) days/i, '出行前须申请 ETA — 最长 $1 天')
      .replace(/eTA required before travel — up to (\d+) days/i, '出行前须申请 eTA — 最长 $1 天')
      .replace(/e-Visa required before travel — up to (\d+) days/i, '出行前须办电子签 — 最长 $1 天')
      .replace(/e-Visa required before travel — apply online/i, '出行前须办电子签 — 在线申请')
      .replace(/Visa required(?: in advance| before travel| — apply in advance)/i, '须提前办理签证')
      .replace(/Visa on arrival — (\d+) days/i, '落地签 — $1 天')
      .replace(/Visa on arrival/i, '落地签');
  };

  const translateStay = (stay: string): string => {
    const exact = ENTRY_STAY_EXACT_ZH[stay.trim()];
    if (exact) return exact;
    return stay
      .replace(/Up to (\d+) days \(6 months\)/i, '最长 $1 天（6 个月）')
      .replace(/Up to (\d+) days/i, '最长 $1 天')
      .replace(/(\d+) days within any (\d+)-day period \(Schengen Area\)/i, '任意 $2 天内累计最多 $1 天（申根区）')
      .replace(/(\d+) days within any (\d+)-day period/i, '任意 $2 天内累计最多 $1 天');
  };

  const translateNotes = (notes?: string): string | undefined => {
    if (!notes) return notes;
    const exact = ENTRY_NOTES_EXACT_ZH[notes.trim()];
    if (exact) return exact;
    const cleaned = notes.replace(/\bfor domestic travel\b/gi, '').trim();
    if (ENTRY_NOTES_EXACT_ZH[cleaned]) return ENTRY_NOTES_EXACT_ZH[cleaned];
    return notes;
  };

  return {
    ...res,
    matchedDestinationName: COUNTRY_NAME_ZH[res.matchedDestinationName] || res.matchedDestinationName,
    passportLabel: res.passportNationality === 'CA' ? '加拿大护照' : '美国护照',
    passportValidityRule: translateRule(res.passportValidityRule),
    visaBadgeText: translateBadge(res.visaBadgeText),
    maxStay: translateStay(res.maxStay),
    notes: translateNotes(res.notes),
    lastVerified: formatVerifiedDateZh(res.lastVerified),
    disclaimer: '仅供参考 — 出入境政策可能随时调整，出发前请务必通过目的地国家官方政府网站复核最新规定。'
  };
}

export function getModeLabelZh(mode: TravelType): string {
  switch (mode) {
    case 'PLANE':
      return '飞机';
    case 'TRAIN':
      return '火车';
    case 'CAR':
      return '自驾';
    case 'BUS':
      return '长途巴士';
    case 'CRUISE':
      return '邮轮';
  }
}

export function getBagTypeLabelZh(type: 'PERSONAL' | 'CARRY_ON' | 'CHECKED', mode?: TravelType): string {
  if (type === 'PERSONAL') return '个人物品';
  if (type === 'CARRY_ON') {
    return mode === 'PLANE' || !mode ? '随身行李' : '随身包';
  }
  if (mode === 'CRUISE') return '托运行李（邮轮）';
  if (mode === 'TRAIN') return '托运行李（火车）';
  if (mode === 'BUS') return '车底托运行李';
  if (mode === 'CAR') return '后备箱行李';
  return '托运行李';
}

export function getBagMaterialLabelZh(material: 'FABRIC' | 'HARD_SHELL'): string {
  return material === 'HARD_SHELL' ? '硬壳箱' : '软面布包';
}
