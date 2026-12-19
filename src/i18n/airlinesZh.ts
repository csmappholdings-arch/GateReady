import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  AirlineGuideItem,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  getBaselineFirstBagContext
} from '../data/airlineGuidesData';
import { AirlineFeeData, BagFeeCalculationResult, getSplitBagUsdNotes, AIRLINE_BAGGAGE_FEES } from '../data/baggageFeeData';
import { AirlineFareFamily } from '../data/airlineFareFamilies';
import { getRouteRegionShortLabel } from '../data/routeRegions';
import { BaggageLimitInfo } from '../types/travel';
import {
  CarryOnWeightSectionData,
  SportsEquipmentSectionData,
  CabinBreakdownRow,
  PorterFareComparisonRow,
  GuideInternalLink
} from '../data/airlineGuideSections';

export function formatVerifiedDateZh(dateStr: string): string {
  if (!dateStr) return dateStr;
  const map: Record<string, string> = {
    'December 18, 2026': '2026 年 12 月 18 日',
    'December 4, 2026': '2026 年 12 月 4 日',
    'November 30, 2026': '2026 年 11 月 30 日',
    'November 27, 2026': '2026 年 11 月 27 日',
    'November 26, 2026': '2026 年 11 月 26 日',
    'November 4, 2026': '2026 年 11 月 4 日',
    'October 15, 2026': '2026 年 10 月 15 日',
    'Archived (Ceased May 2, 2026)': '已归档（2026 年 5 月 2 日停飞）'
  };
  return map[dateStr] || dateStr;
}

export function formatAirlineFeeZh(amount: number, currencySymbol: string, currency: string): string {
  if (amount === 0) return '免费 ($0)';
  if (currencySymbol.includes(currency)) return `${currencySymbol}${amount}`;
  return `${currencySymbol}${amount} ${currency}`;
}

export function formatFeeAmountZh(amount: number, currencySymbol: string, currency: string): string {
  if (currencySymbol.includes(currency)) return `${currencySymbol}${amount}`;
  if (currencySymbol === '$' && currency) return `${currencySymbol}${amount} ${currency}`;
  return `${currencySymbol}${amount}`;
}

export const CALCULATOR_INTRO_COPY_ZH =
  `免费计算 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（外加 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南，共 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条政策记录）的托运行李、随身行李及超重费估算金额 — 无需注册账户。出发打包前即可在线对比 Turkish Airlines、Air Canada、WestJet、Flair Airlines 等 ${ACTIVE_AIRLINE_COUNT} 家现役航司的公开收费标准。`;

export const SEARCH_STRENGTHENED_GUIDE_LINKS_ZH: GuideInternalLink[] = [
  {
    href: '/zh/airlines/flair-airlines-baggage/',
    anchorText: 'Flair Airlines 个人物品尺寸与行李收费',
    summary: '免费个人物品 17 x 13 x 6 in（43 x 33 x 15 cm）；Bare Fare 加拿大/美国/阳光航线线上随身行李 CAD $39 起、第 1 件托运行李 CAD $49 起。'
  },
  {
    href: '/zh/airlines/air-transat-baggage/',
    anchorText: 'Air Transat 行李费用、客舱限重与个人物品尺寸',
    summary: '个人物品 17 x 12 x 5 in、随身行李 51 x 40 x 23 cm；Eco Budget 加/美/阳光航线第 1 件托运行李 CAD $40 起。'
  },
  {
    href: '/zh/airlines/westjet-baggage/',
    anchorText: 'WestJet 行李收费、UltraBasic 规定与个人物品尺寸',
    summary: '座椅下方小包 16 x 13 x 6 in、UltraBasic 规定、随身行李 22 x 14 x 9 in，以及 Econo 加/美/阳光航线预付托运 CAD $40 起。'
  },
  {
    href: '/zh/airlines/sun-country-airlines-baggage/',
    anchorText: 'Sun Country Airlines 行李费用与个人物品尺寸',
    summary: '免费个人物品 17 x 13 x 9 in（43 x 33 x 23 cm）；美国及阳光航线线上随身行李约 $30 USD 起、托运行李约 $35 USD 起。'
  },
  {
    href: '/zh/airlines/porter-airlines-baggage/',
    anchorText: 'Porter Airlines 随身行李尺寸与 Basic / Standard 票价对比',
    summary: '随身行李 21.5 x 15.5 x 9 in，详解 PorterClassic Basic 限制与加拿大/美国线 PorterClassic Standard 首件托运 CAD $35 起。'
  },
  {
    href: '/zh/airlines/finnair-baggage/',
    anchorText: 'Finnair 行李政策与 8 kg 随身行李限重',
    summary: '客舱合并限重 17.6 lb（8 kg），Superlight 与 Classic 票价对比，以及运动器材托运收费规则。'
  },
  {
    href: '/zh/airlines/singapore-airlines-baggage/',
    anchorText: 'Singapore Airlines 行李规则与 7 kg 客舱限重',
    summary: '经济舱与商务舱分舱等行李表格、15.4 lb（7 kg）随身限重及运动装备额度说明。'
  },
  {
    href: '/zh/airlines/turkish-airlines-baggage/',
    anchorText: 'Turkish Airlines 行李政策与托运行李指南',
    summary: '随身限重 17.6 lb（8 kg）、美洲国际线免费 2 件 23 kg 托运行李、运动器材规则及费用计算器。'
  }
];

export const PORTER_BASIC_VS_STANDARD_ROWS_ZH: PorterFareComparisonRow[] = [
  {
    fareName: 'PorterClassic Basic',
    personalItem: '免费 1 件个人物品（17 x 13 x 6 in / 43 x 33 x 16 cm，座椅下方）',
    carryOn: '加拿大/美国/阳光航线不含头顶随身行李（登机口托运费 CAD $35）；跨大西洋线已含',
    checkedBags: '加/美线：第 1 件 CAD $35 · 第 2 件 CAD $50 | 跨大西洋线：第 1 件 CAD $85 (€60) · 第 2 件 CAD $100（限重 50 lb / 23 kg）',
    notes: '北美及阳光航线仅限携带座椅下方个人物品；加拿大–欧洲跨大西洋航班的 Basic 票价包含头顶随身行李。'
  },
  {
    fareName: 'PorterClassic Standard',
    personalItem: '免费 1 件个人物品（17 x 13 x 6 in / 43 x 33 x 16 cm，座椅下方）',
    carryOn: '免费包含（21.5 x 15.5 x 9 in / 55 x 40 x 23 cm，约 20 lb / 9 kg）',
    checkedBags: '加/美线：第 1 件 CAD $35 · 第 2 件 CAD $50 | 跨大西洋线：免费含第 1 件 · 第 2 件 CAD $100（限重 50 lb / 23 kg）',
    notes: '所有航线均免费包含个人物品与随身行李，跨大西洋航班另免费赠送第 1 件托运行李。'
  },
  {
    fareName: 'PorterReserve',
    personalItem: '免费 1 件个人物品（17 x 13 x 6 in / 43 x 33 x 16 cm，座椅下方）',
    carryOn: '免费包含（21.5 x 15.5 x 9 in / 55 x 40 x 23 cm，约 20 lb / 9 kg）',
    checkedBags: '免费包含 2 件托运行李（单件上限 50 lb / 23 kg）',
    notes: '全包式票价类型，所有航线均免费包含随身行李与 2 件托运行李。'
  }
];

export const SINGAPORE_CABIN_BREAKDOWN_ZH: CabinBreakdownRow[] = [
  {
    cabin: '经济舱（Economy Class）',
    carryOn: '1 件 · 上限 15.4 lb（7 kg）· 三边之和不超过 45.2 in（115 cm）+ 1 件个人物品（40 x 30 x 10 cm）',
    checkedAllowance: '计重制航线 25–30 kg（55–66 lb）· 美加计件制航线免费 2 件，每件上限 23 kg（50 lb）',
    overweightCap: '单件最高不超过 32 kg（70 lb）；计件制航线 51–70 lb 超重加收 +$100'
  },
  {
    cabin: '商务舱（Business Class）',
    carryOn: '2 件 · 每件上限 15.4 lb（7 kg）· 每件三边之和不超过 45.2 in（115 cm）+ 1 件个人物品',
    checkedAllowance: '计重制航线 40 kg（88 lb）· 美加计件制航线免费 2 件，每件上限 32 kg（70 lb）',
    overweightCap: '机场劳工安全标准单件硬性上限 32 kg（70 lb）'
  },
  {
    cabin: '头等舱 / 套房（First Class / Suites）',
    carryOn: '2 件 · 每件上限 15.4 lb（7 kg）· 每件三边之和不超过 45.2 in（115 cm）+ 1 件个人物品',
    checkedAllowance: '计重制航线 50 kg · 计件制航线免费 2 件，每件上限 32 kg（70 lb）',
    overweightCap: '机场劳工安全标准单件硬性上限 32 kg（70 lb）'
  }
];

export const JAL_CABIN_BREAKDOWN_ZH: CabinBreakdownRow[] = [
  {
    cabin: '经济舱 / 豪华经济舱',
    carryOn: '1 件随身行李（22 x 16 x 10 in / 55 x 40 x 25 cm）+ 1 件个人物品 · 合并限重 22 lb（10 kg）',
    checkedAllowance: '国际线免费包含 2 件托运行李，每件上限 50 lb（23 kg），三边之和 ≤ 80 in（203 cm）',
    overweightCap: '单件超重（51–70 lb）加收 +$100 超重费'
  },
  {
    cabin: '商务舱 / 头等舱',
    carryOn: '1 件随身行李（22 x 16 x 10 in / 55 x 40 x 25 cm）+ 1 件个人物品 · 合并限重 22 lb（10 kg）',
    checkedAllowance: '国际线免费包含 3 件托运行李，每件上限 70 lb（32 kg），三边之和 ≤ 80 in（203 cm）',
    overweightCap: '商务/头等舱标准单件上限为 70 lb（32 kg）'
  }
];

export const CARRY_ON_WEIGHT_LIMIT_SECTIONS_ZH: Record<string, CarryOnWeightSectionData> = {
  flair: {
    heading: 'Flair Airlines 随身行李限重规定',
    verifiedDate: '2026 年 11 月 26 日',
    officialLimitText:
      'Flair Airlines 对付费头顶随身行李执行严格的 22 lb（10 kg）上限（尺寸上限 21.5 x 15.5 x 9 in / 55 x 40 x 23 cm），并对免费座椅下方个人物品执行 15.5 lb（7 kg）上限（17 x 13 x 6 in / 43 x 33 x 15 cm）。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      'GateReady 的软件行李重量计会自动先计入您的空箱自重（皮重）再累加所装物品 — 无需物理秤 — 帮您将个人物品控制在 15.5 lb（7 kg）以内、随身行李控制在 22 lb（10 kg）以内。'
  },
  finnair: {
    heading: 'Finnair 随身行李限重规定',
    verifiedDate: '2026 年 11 月 27 日',
    officialLimitText:
      'Finnair 在 Superlight 与 Classic 票价下对随身行李（21.6 x 15.7 x 9 in / 55 x 40 x 23 cm）和座椅下方个人物品（15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm）实行合计 17.6 lb（8 kg）的客舱总限重（Superlight 默认仅含座椅下方小包，除非另行付费加购随身行李）。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      '开启空箱自重（皮重）并使用 GateReady 软件行李重量计，轻松将登机箱与座椅下方小包合计保持在 Finnair 的 17.6 lb（8 kg）限重以内。'
  },
  singapore: {
    heading: 'Singapore Airlines 随身行李限重规定',
    verifiedDate: '2026 年 11 月 27 日',
    officialLimitText:
      'Singapore Airlines 严格执行每件随身行李 15.4 lb（7 kg）限重（三边之和 45.2 in / 115 cm）：经济舱与优选经济舱限带 1 件，商务舱与头等舱/套房可带 2 件（每件 15.4 lb / 7 kg），另可携带 1 件小型个人物品（40 x 30 x 10 cm）。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      'GateReady 软件行李重量计会先扣除拉杆箱的空箱自重（皮重），防止数码设备或洗漱液体导致行李突破 Singapore Airlines 的 7 kg 红线。'
  },
  porter: {
    heading: 'Porter Airlines 随身行李限重规定',
    verifiedDate: '2026 年 11 月 27 日',
    officialLimitText:
      'Porter Airlines 对 PorterClassic Standard 与 PorterReserve 票价的头顶随身行李（21.5 x 15.5 x 9 in / 55 x 40 x 23 cm）规定参考上限约 20 lb（9 kg），且乘客必须能独立举放进头顶行李架。PorterClassic Basic（北美/阳光航线）仅含个人物品（17 x 13 x 6 in / 43 x 33 x 16 cm）。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      '出发前用 GateReady 软件行李重量计跟踪重量，即可确保随身行李既便于自行举放，又稳妥低于 20 lb（9 kg）。'
  },
  turkish: {
    heading: 'Turkish Airlines 随身行李限重规定',
    verifiedDate: '2026 年 11 月 27 日',
    officialLimitText:
      'Turkish Airlines 规定每件随身行李限重 17.6 lb（8 kg，尺寸 21.6 x 15.7 x 9 in / 55 x 40 x 23 cm）：经济舱限 1 件，商务舱可带 2 件 8 kg 行李，另可随身携带 1 件不超过 8.8 lb（4 kg）的个人物品（15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm）。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      'GateReady 软件行李重量计可在抵达值机柜台前，帮您在 8 kg 随身行李与托运行李之间合理分摊较重物品。'
  },
  jal: {
    heading: 'Japan Airlines (JAL) 随身行李限重规定',
    verifiedDate: '2026 年 11 月 27 日',
    officialLimitText:
      'Japan Airlines（JAL 日本航空）国际航班对 1 件随身行李（22 x 16 x 10 in / 55 x 40 x 25 cm，三边之和 ≤ 115 cm / 45 in）与 1 件座椅下方个人物品实行合并限重 22 lb（10 kg）。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      '用 GateReady 软件行李重量计同时计算空箱自重（皮重）与衣物重量，确保随身行李与个人物品合计不超过 22 lb（10 kg）。'
  },
  jetblue: {
    heading: 'JetBlue Airways 随身行李限重规定',
    verifiedDate: '2026 年 11 月 27 日',
    officialLimitText:
      'JetBlue Airways 对随身行李（最大 22 x 14 x 9 in / 55.88 x 35.56 x 22.86 cm）不设公开数字限重，只要乘客能独立将其放入头顶行李架即可。包括 Blue Basic 在内的所有票价均包含 1 件随身行李和 1 件个人物品（17 x 13 x 8 in / 43.2 x 33 x 20.32 cm），Blue Basic 视登机时头顶空间情况而定。',
    enforcementText:
      '航司可能会在值机柜台与登机口对随身行李称重；超出限重的行李可能被要求按额外收费标准办理托运。',
    gatereadyTipText:
      '虽然 JetBlue 随身行李不卡数字重量，但 GateReady 软件行李重量计可帮您确认托运行李低于 50 lb（22.68 kg），并避免后续联程航司对随身重量罚单。'
  }
};

export const SPORTS_EQUIPMENT_SECTIONS_ZH: Record<string, SportsEquipmentSectionData> = {
  singapore: {
    heading: '运动器材托运规则',
    verifiedDate: '2026 年 11 月 27 日',
    intro:
      'Singapore Airlines 依据非标准行李规定接收作为托运行李运输的运动器材。大型运动装备（如高尔夫球袋、滑雪板、冲浪板与自行车）不得作为随身行李带入客舱。',
    rules: [
      {
        label: '计入免费托运行李额度',
        detail:
          '运动器材可折抵机票自带的免费托运行李额度（计重制航线按重量扣减；往返美加的计件制航线中，多数运动装备计为 1 件，独木舟与皮划艇计为 2 件）。'
      },
      {
        label: '安全与单件限重',
        detail:
          '因职业健康与搬运安全规范，任何单件托运行李或运动装备均不得超过 32 kg（70 lb）。超出机票自带额度时将按标准超额费率收费。'
      },
      {
        label: '包装与提前申报',
        detail:
          '器材须装入硬壳箱或加厚软包加以保护。商业客运航班禁止托运电动或机动推进装置的皮划艇部件；长度超过 240 cm 的物品必须提前通知 Singapore Airlines。'
      }
    ],
    sourceUrl: 'https://www.singaporeair.com/en_UK/us/flying-with-us/baggage/non-standard-baggage/',
    sourceLabel: 'Singapore Airlines 非标准行李官方政策'
  },
  finnair: {
    heading: '运动器材托运规则',
    verifiedDate: '2026 年 11 月 27 日',
    intro:
      'Finnair 将滑雪板、高尔夫球杆与自行车列为特殊行李（Special Baggage），通常不包含在标准免费托运额度内，需另付专项托运费用。',
    rules: [
      {
        label: '滑雪板与单板装备',
        detail:
          '一个滑雪袋可容纳 1 副双板或 1 块单板及雪杖、雪鞋与头盔，标准限重 23 kg（50 lb）。长度超过 220 cm（或 ATR 机型超 200 cm）的雪板须事先审批并支付超长费。'
      },
      {
        label: '高尔夫球具',
        detail:
          '装有球杆与球鞋的 1 个高尔夫球包按 1 件特殊行李计算，上限 23 kg（50 lb）；超过 23 kg 将在机场加收重件附加费。'
      },
      {
        label: '自行车与提前预订',
        detail:
          '自行车须拆解并装入保护箱或硬盒内，须视机型货舱容量提前申请，且禁止托运含锂电池的电动助力自行车。通过“管理预订”提前预付比机场柜台更便宜；Finnair Plus Platinum 与 Platinum Lumo 会员可免费托运 1 套滑雪、高尔夫或潜水装备。'
      }
    ],
    sourceUrl: 'https://www.finnair.com/en/baggage-on-finnair-flights/special-baggage',
    sourceLabel: 'Finnair 特殊行李官方政策'
  },
  turkish: {
    heading: '运动器材托运规则',
    verifiedDate: '2026 年 11 月 27 日',
    intro:
      'Turkish Airlines 仅接收货舱托运形式的运动器材。每套装备均需使用保护箱或专用包独立包装（不得混装个人衣物），每套限重 23 kg，且至少需在起飞前 2 小时完成值机托运。',
    rules: [
      {
        label: '高尔夫与滑雪装备',
        detail:
          '根据 Turkish Airlines 公布并延续至 2026 年 12 月 31 日的优惠政策，国际航班（不含个人衣物、不超过 23 kg）可免费托运第 1 套高尔夫或滑雪装备；国内航线或额外装备需按专项费率收费。'
      },
      {
        label: '自行车',
        detail:
          '自行车必须装入纸箱或硬壳箱中，车把需转向与车身平行、拆下脚踏、放低车座并按需放气；依据锂电池安规，电动/助力自行车不予承运。往返部分土耳其指定目的地在 2026 年 12 月 31 日前可享首套免托运费优惠。'
      },
      {
        label: '境外航段与超重件',
        detail:
          '超过 23 kg 的运动装备按额外套数加收费用。涉及土耳其以外国家之间的经停或联程航段，每件运动装备需额外支付 30 EUR 专项处理费。'
      }
    ],
    sourceUrl: 'https://www.turkishairlines.com/en-us/any-questions/sports-equipment/',
    sourceLabel: 'Turkish Airlines 运动器材官方政策'
  },
  jal: {
    heading: '运动器材托运规则',
    verifiedDate: '2026 年 11 月 27 日',
    intro:
      '在 Japan Airlines（JAL）国际航班上，绝大多数运动器材（高尔夫球包、滑雪板、单板、自行车及潜水装备）须装入保护包作为托运行李运输，并计入您的免费托运行李件数额度内。',
    rules: [
      {
        label: '免费件数与尺寸限制',
        detail:
          '只要在免费件数范围内（经济舱/豪华经济舱 2 件各 ≤ 50 lb / 23 kg；商务/头等舱 3 件各 ≤ 70 lb / 32 kg）且三边之和不超过 203 cm（80 in），即可免费托运；超件或超尺寸按常规费率收费。'
      },
      {
        label: '冲浪板与风帆器材',
        detail:
          '冲浪板及风帆冲浪装备通常不可计入标准免费行李额，需另行支付专项托运费用。'
      },
      {
        label: '赴日航线专项豁免活动',
        detail:
          '截至 2027 年 3 月 31 日，凡日本境外开票、前往日本的 JAL 国际航班，在起飞前至少 1 天向 JAL 登记预约，可获豁免 1 件符合条件的滑雪/单板、高尔夫、自行车或潜水装备超额件数费（仍须遵守对应舱等单件限重）。'
      }
    ],
    sourceUrl: 'https://www.jal.co.jp/jp/en/inter/baggage/checked/sporting/',
    sourceLabel: 'Japan Airlines 运动器材官方政策'
  }
};

interface ZhGuideMeta {
  title: string;
  h1: string;
  keywords: string;
  countryLabel: string;
  metaDescription?: string;
}

const ZH_GUIDE_META: Record<string, ZhGuideMeta> = {
  aircanada: {
    title: 'Air Canada 行李额度与收费指南 | GateReady',
    h1: 'Air Canada（加拿大航空）行李额度与收费指南',
    keywords: 'Air Canada 行李额度, 加拿大航空随身行李尺寸, Air Canada 托运费, 加航随身限重',
    countryLabel: '加拿大'
  },
  westjet: {
    title: 'WestJet 行李费用、额度与个人物品尺寸 | GateReady',
    h1: 'WestJet 行李费用、行李额度与个人物品尺寸限制',
    keywords: 'WestJet 行李额度, WestJet 随身行李尺寸, WestJet 托运费, UltraBasic 个人物品',
    countryLabel: '加拿大',
    metaDescription: 'WestJet 行李标准：免费个人物品 16 x 13 x 6 in；随身行李 22 x 14 x 9 in（无数字限重）；Econo 预付首件托运行李（50 lb）CAD $40 起。'
  },
  porter: {
    title: 'Porter Airlines 随身行李尺寸与票价规则 | GateReady',
    h1: 'Porter Airlines 行李政策与随身行李尺寸指南',
    keywords: 'Porter Airlines 行李政策, Porter 随身行李尺寸, Porter 20 lb 限重, PorterClassic Basic 对比 Standard',
    countryLabel: '加拿大',
    metaDescription: 'Porter Airlines 行李政策：随身行李 21.5 x 15.5 x 9 in（20 lb / 9 kg），个人物品 17 x 13 x 6 in，PorterClassic Basic 与 Standard，托运 CAD $35。'
  },
  airtransat: {
    title: 'Air Transat 行李费用与个人物品尺寸 | GateReady',
    h1: 'Air Transat 行李费用、额度与个人物品尺寸限制',
    keywords: 'Air Transat 行李额度, Air Transat 托运费, Air Transat 个人物品尺寸, Air Transat 随身行李尺寸',
    countryLabel: '加拿大',
    metaDescription: 'Air Transat 行李规定：免费个人物品 17 x 12 x 5 in；随身行李 20 x 15.7 x 9 in（无数字限重）；北美/阳光线 Eco Budget 首件托运 CAD $40。'
  },
  flair: {
    title: 'Flair Airlines 行李费用与个人物品尺寸 | GateReady',
    h1: 'Flair Airlines 行李费用、额度与个人物品尺寸限制',
    keywords: 'Flair Airlines 个人物品尺寸, Flair 行李费用, Flair 行李额度, Flair 随身行李尺寸',
    countryLabel: '加拿大',
    metaDescription: 'Flair Airlines 行李标准：免费个人物品 17 x 13 x 6 in；头顶随身行李（21.5 x 15.5 x 9 in，22 lb）线上 CAD $39 起，Bare Fare 首件托运 CAD $49 起。'
  },
  delta: {
    title: 'Delta Air Lines 行李额度与费用指南 | GateReady',
    h1: 'Delta Air Lines（达美航空）行李额度与收费指南',
    keywords: 'Delta 行李额度, 达美航空随身行李尺寸, Delta 托运费, Delta One 行李',
    countryLabel: '美国'
  },
  american: {
    title: 'American Airlines 行李额度与费用指南 | GateReady',
    h1: 'American Airlines（美国航空）行李额度与收费指南',
    keywords: 'American Airlines 行李额度, 美国航空随身尺寸, AA 托运行李费用',
    countryLabel: '美国'
  },
  united: {
    title: 'United Airlines 行李额度与费用指南 | GateReady',
    h1: 'United Airlines（美联航）行李额度与收费指南',
    keywords: 'United Airlines 行李额度, 美联航随身尺寸, United Basic Economy 个人物品, 美联航托运费',
    countryLabel: '美国'
  },
  southwest: {
    title: 'Southwest Airlines 行李额度与费用指南 | GateReady',
    h1: 'Southwest Airlines（西南航空）行李额度与收费指南',
    keywords: 'Southwest 行李额度, 西南航空托运费 2026, Southwest 随身行李尺寸',
    countryLabel: '美国'
  },
  jetblue: {
    title: 'JetBlue Airways 行李额度与费用指南 | GateReady',
    h1: 'JetBlue Airways（捷蓝航空）行李额度与收费指南',
    keywords: 'JetBlue 行李额度, JetBlue 随身尺寸, Blue Basic 随身行李, JetBlue 托运费',
    countryLabel: '美国'
  },
  alaska: {
    title: 'Alaska Airlines 行李额度与费用指南 | GateReady',
    h1: 'Alaska Airlines（阿拉斯加航空）行李额度与收费指南',
    keywords: 'Alaska Airlines 行李额度, 阿拉斯加航空随身尺寸, Alaska 托运费',
    countryLabel: '美国'
  },
  hawaiian: {
    title: 'Hawaiian Airlines 行李额度与费用指南 | GateReady',
    h1: 'Hawaiian Airlines（夏威夷航空）行李额度与收费指南',
    keywords: 'Hawaiian Airlines 行李额度, 夏威夷航空 25 lb 随身限重, 岛际托运费',
    countryLabel: '美国（夏威夷）'
  },
  spirit: {
    title: 'Spirit Airlines 行李政策（历史归档）| GateReady',
    h1: 'Spirit Airlines 行李额度与收费指南（已归档）',
    keywords: 'Spirit Airlines 行李额度, Spirit 40 lb 托运行李, Spirit 已归档政策',
    countryLabel: '美国'
  },
  frontier: {
    title: 'Frontier Airlines 行李额度与费用指南 | GateReady',
    h1: 'Frontier Airlines 行李额度与收费指南',
    keywords: 'Frontier Airlines 行李额度, Frontier 35 lb 随身限重, Frontier 40 lb 托运行李',
    countryLabel: '美国'
  },
  allegiant: {
    title: 'Allegiant Air 行李额度与费用指南 | GateReady',
    h1: 'Allegiant Air 行李额度与收费指南',
    keywords: 'Allegiant Air 行李额度, Allegiant 随身行李尺寸, Allegiant 托运费',
    countryLabel: '美国'
  },
  suncountry: {
    title: 'Sun Country 行李费用与个人物品尺寸 | GateReady',
    h1: 'Sun Country Airlines 行李费用、额度与个人物品尺寸',
    keywords: 'Sun Country Airlines 行李额度, Sun Country 托运费, Sun Country 个人物品尺寸',
    countryLabel: '美国',
    metaDescription: 'Sun Country 行李标准：免费个人物品 17 x 13 x 9 in；头顶随身行李 24 x 16 x 11 in（35 lb，约 $30 USD 起）；第 1 件托运行李（50 lb）线上 $35 USD 起。'
  },
  britishairways: {
    title: 'British Airways 行李额度与费用指南 | GateReady',
    h1: 'British Airways（英国航空）行李额度与收费指南',
    keywords: 'British Airways 行李额度, 英航 23 kg 随身限重, British Airways 托运费',
    countryLabel: '英国'
  },
  airfrance_klm: {
    title: 'Air France / KLM 行李额度与费用指南 | GateReady',
    h1: 'Air France / KLM（法航荷航）行李额度与收费指南',
    keywords: 'Air France 行李额度, KLM 行李额度, 法航 12 kg 客舱合并限重, KLM Light 票价',
    countryLabel: '法国 / 荷兰'
  },
  lufthansa: {
    title: 'Lufthansa Group 行李额度与费用指南 | GateReady',
    h1: 'Lufthansa Group（汉莎/瑞航/奥航）行李指南',
    keywords: 'Lufthansa 行李额度, SWISS 行李, Austrian 行李, 汉莎 8 kg 随身限重',
    countryLabel: '德国 / 瑞士 / 奥地利'
  },
  ryanair: {
    title: 'Ryanair 行李额度与费用指南 | GateReady',
    h1: 'Ryanair（瑞安航空）行李额度与收费指南',
    keywords: 'Ryanair 行李额度, 瑞安航空随身行李尺寸, Priority 2 Cabin Bags, Ryanair 托运费',
    countryLabel: '爱尔兰'
  },
  easyjet: {
    title: 'easyJet 行李额度与费用指南 | GateReady',
    h1: 'easyJet（易捷航空）行李额度与收费指南',
    keywords: 'easyJet 行李额度, easyJet 客舱包尺寸, 大件随身行李费, easyJet 托运行李',
    countryLabel: '英国'
  },
  turkish: {
    title: 'Turkish Airlines 行李政策、限重与费用 | GateReady',
    h1: 'Turkish Airlines（土耳其航空）行李政策与收费指南',
    keywords: 'Turkish Airlines 行李政策, 土航行李计算器, 土航 8 kg 随身限重, 美洲免费 2 件行李',
    countryLabel: '土耳其',
    metaDescription: 'Turkish Airlines 行李政策：随身限重 17.6 lb（8 kg），美洲线免费 2 件 23 kg 托运，EcoFly 规则、运动器材及费用计算器。'
  },
  iberia: {
    title: 'Iberia 行李额度与费用指南 | GateReady',
    h1: 'Iberia（伊比利亚航空）行李额度与收费指南',
    keywords: 'Iberia 行李额度, Iberia 随身行李尺寸, Iberia 托运费',
    countryLabel: '西班牙'
  },
  sas: {
    title: 'Scandinavian Airlines (SAS) 行李指南 | GateReady',
    h1: 'Scandinavian Airlines（北欧航空 SAS）行李指南',
    keywords: 'SAS 行李额度, 北欧航空随身行李尺寸, SAS Go Light 行李, SAS 托运费',
    countryLabel: '瑞典 / 丹麦 / 挪威'
  },
  virgin: {
    title: 'Virgin Atlantic 行李额度与费用指南 | GateReady',
    h1: 'Virgin Atlantic（维珍航空）行李额度与收费指南',
    keywords: 'Virgin Atlantic 行李额度, 维珍随身限重, Economy Light 行李',
    countryLabel: '英国'
  },
  ita: {
    title: 'ITA Airways 行李额度与费用指南 | GateReady',
    h1: 'ITA Airways（意大利航空 / 原 Alitalia）行李指南',
    keywords: 'ITA Airways 行李额度, 意航 8 kg 随身限重, ITA 托运费',
    countryLabel: '意大利'
  },
  tap: {
    title: 'TAP Air Portugal 行李额度与费用指南 | GateReady',
    h1: 'TAP Air Portugal（葡萄牙航空）行李额度与收费指南',
    keywords: 'TAP Air Portugal 行李额度, TAP 10 kg 随身限重, Discount 票价行李',
    countryLabel: '葡萄牙'
  },
  finnair: {
    title: 'Finnair 行李政策、限重与收费指南 | GateReady',
    h1: 'Finnair（芬兰航空）行李政策、限重与费用指南',
    keywords: 'Finnair 行李政策, 芬兰航空行李额度, 芬航 8 kg 随身限重, Superlight 规则, 运动器材',
    countryLabel: '芬兰',
    metaDescription: 'Finnair 行李政策：随身 55 x 40 x 23 cm（合并限重 8 kg），Classic/Flex 免费含 1 件 23 kg 托运，Superlight/Light 欧洲线上 €30 起。'
  },
  wizzair: {
    title: 'Wizz Air 行李额度与费用指南 | GateReady',
    h1: 'Wizz Air（威兹航空）行李额度与收费指南',
    keywords: 'Wizz Air 行李额度, WIZZ Priority 随身行李, Wizz Air 托运费',
    countryLabel: '匈牙利'
  },
  singapore: {
    title: 'Singapore Airlines 行李规则与费用 | GateReady',
    h1: 'Singapore Airlines（新加坡航空）行李规则与收费指南',
    keywords: 'Singapore Airlines 行李规则, 新航行李额度, 新航 7 kg 随身限重, 美加 2 件免费托运',
    countryLabel: '新加坡',
    metaDescription: 'Singapore Airlines 行李规则：随身限重 7 kg（经济舱 1 件、商务舱 2 件），计重 25–30 kg 或美加线免费 2 x 23 kg 托运及运动器材规范。'
  },
  ana: {
    title: 'All Nippon Airways (ANA) 行李指南 | GateReady',
    h1: 'All Nippon Airways（全日空 ANA）行李额度与费用指南',
    keywords: 'ANA 行李额度, 全日空免费 2 件行李, ANA 10 kg 客舱限重',
    countryLabel: '日本'
  },
  jal: {
    title: 'Japan Airlines (JAL) 行李额度与费用 | GateReady',
    h1: 'Japan Airlines（日本航空 JAL）行李额度与收费指南',
    keywords: 'Japan Airlines 行李额度, 日航免费 2 件行李, JAL 10 kg 客舱限重',
    countryLabel: '日本'
  },
  cathay: {
    title: 'Cathay Pacific 行李额度与费用指南 | GateReady',
    h1: 'Cathay Pacific（国泰航空）行李额度与收费指南',
    keywords: 'Cathay Pacific 行李额度, 国泰 7 kg 随身限重, 国泰免费 2 件托运',
    countryLabel: '中国香港'
  },
  koreanair: {
    title: 'Korean Air 行李额度与费用指南 | GateReady',
    h1: 'Korean Air（大韩航空）行李额度与收费指南',
    keywords: 'Korean Air 行李额度, 大韩航空 10 kg 随身限重, 大韩航空免费托运',
    countryLabel: '韩国'
  },
  eva: {
    title: 'EVA Air 行李额度与费用指南 | GateReady',
    h1: 'EVA Air（长荣航空）行李额度与收费指南',
    keywords: 'EVA Air 行李额度, 长荣航空 7 kg 随身限重, 长荣免费 2 件托运',
    countryLabel: '中国台湾'
  },
  emirates: {
    title: 'Emirates 行李额度与费用指南 | GateReady',
    h1: 'Emirates（阿联酋航空）行李额度与收费指南',
    keywords: 'Emirates 行李额度, 阿联酋航空 7 kg 随身限重, 阿联酋托运行李重量',
    countryLabel: '阿联酋'
  },
  qantas: {
    title: 'Qantas 行李额度与费用指南 | GateReady',
    h1: 'Qantas（澳洲航空）行李额度与收费指南',
    keywords: 'Qantas 行李额度, 澳航 7 kg 随身限重, Qantas 跨太平洋行李',
    countryLabel: '澳大利亚'
  },
  qatar: {
    title: 'Qatar Airways 行李额度与费用指南 | GateReady',
    h1: 'Qatar Airways（卡塔尔航空）行李额度与收费指南',
    keywords: 'Qatar Airways 行李额度, 卡航 7 kg 随身限重, 卡塔尔航空免费行李',
    countryLabel: '卡塔尔'
  },
  etihad: {
    title: 'Etihad Airways 行李额度与费用指南 | GateReady',
    h1: 'Etihad Airways（阿提哈德航空）行李额度与收费指南',
    keywords: 'Etihad Airways 行李额度, 阿提哈德 7 kg 随身限重, 美加线免费行李',
    countryLabel: '阿联酋'
  },
  airindia: {
    title: 'Air India 行李额度与费用指南 | GateReady',
    h1: 'Air India（印度航空）行李额度与收费指南',
    keywords: 'Air India 行李额度, 印航 7 kg 随身限重, 印航免费 2 件托运',
    countryLabel: '印度'
  },
  asiana: {
    title: 'Asiana Airlines 行李额度与费用指南 | GateReady',
    h1: 'Asiana Airlines（韩亚航空）行李额度与收费指南',
    keywords: 'Asiana Airlines 行李额度, 韩亚 10 kg 随身限重, 韩亚免费 2 件托运',
    countryLabel: '韩国'
  },
  vietnam: {
    title: 'Vietnam Airlines 行李额度与费用指南 | GateReady',
    h1: 'Vietnam Airlines（越南航空）行李额度与收费指南',
    keywords: 'Vietnam Airlines 行李额度, 越航 12 kg 客舱合并限重, 越航托运费',
    countryLabel: '越南'
  },
  ethiopian: {
    title: 'Ethiopian Airlines 行李额度与费用 | GateReady',
    h1: 'Ethiopian Airlines（埃塞俄比亚航空）行李额度与费用',
    keywords: 'Ethiopian Airlines 行李额度, 埃航 7 kg 随身限重, 埃航北美 2 件免费托运',
    countryLabel: '埃塞俄比亚'
  },
  aerlingus: {
    title: 'Aer Lingus 行李额度与费用指南 | GateReady',
    h1: 'Aer Lingus（爱尔兰航空）行李额度与收费指南',
    keywords: 'Aer Lingus 行李额度, 爱航 10 kg 随身尺寸, 跨大西洋 Saver 托运费',
    countryLabel: '爱尔兰'
  },
  lot: {
    title: 'LOT Polish Airlines 行李额度与费用 | GateReady',
    h1: 'LOT Polish Airlines（波兰航空）行李额度与收费指南',
    keywords: 'LOT Polish Airlines 行李额度, 波兰航空 8 kg 随身限重, Economy Saver 行李',
    countryLabel: '波兰'
  },
  icelandair: {
    title: 'Icelandair 行李额度与费用指南 | GateReady',
    h1: 'Icelandair（冰岛航空）行李额度与收费指南',
    keywords: 'Icelandair 行李额度, 冰岛航空 10 kg 随身行李, Economy Light 托运费',
    countryLabel: '冰岛'
  },
  philippineairlines: {
    title: 'Philippine Airlines 行李额度与费用 | GateReady',
    h1: 'Philippine Airlines（菲律宾航空）行李额度与收费指南',
    keywords: 'Philippine Airlines 行李额度, 菲航 7 kg 随身限重, 菲航美加 2 件免费托运',
    countryLabel: '菲律宾'
  },
  aeromexico: {
    title: 'Aeroméxico 行李额度与费用指南 | GateReady',
    h1: 'Aeroméxico（墨西哥航空）行李额度与收费指南',
    keywords: 'Aeromexico 行李额度, 墨西哥航空 10 kg 15 kg 客舱合并限重, 托运费',
    countryLabel: '墨西哥'
  },
  copa: {
    title: 'Copa Airlines 行李额度与费用指南 | GateReady',
    h1: 'Copa Airlines（巴拿马航空）行李额度与收费指南',
    keywords: 'Copa Airlines 行李额度, 巴拿马航空 10 kg 随身行李, Economy Classic 托运',
    countryLabel: '巴拿马'
  },
  latam: {
    title: 'LATAM Airlines 行李额度与费用指南 | GateReady',
    h1: 'LATAM Airlines（南美航空）行李额度与收费指南',
    keywords: 'LATAM Airlines 行李额度, LATAM 12 kg 随身限重, Basic 个人物品限制',
    countryLabel: '智利 / 巴西'
  },
  avianca: {
    title: 'Avianca 行李额度与费用指南 | GateReady',
    h1: 'Avianca（哥伦比亚航空）行李额度与收费指南',
    keywords: 'Avianca 行李额度, Avianca 10 kg 随身行李, Basic Light 个人物品限制',
    countryLabel: '哥伦比亚'
  },
  airchina: {
    title: 'Air China 行李额度与费用指南 | GateReady',
    h1: 'Air China（中国国际航空）行李额度与收费指南',
    keywords: 'Air China 行李额度, 国航 5 kg 随身限重, 国航北美航线免费托运',
    countryLabel: '中国'
  },
  chinasouthern: {
    title: 'China Southern Airlines 行李指南 | GateReady',
    h1: 'China Southern Airlines（中国南方航空）行李指南',
    keywords: 'China Southern 行李额度, 南航 8 kg 随身限重, 南航北美免费 2 件托运',
    countryLabel: '中国'
  },
  chinaeastern: {
    title: 'China Eastern Airlines 行李指南 | GateReady',
    h1: 'China Eastern Airlines（中国东方航空）行李指南',
    keywords: 'China Eastern 行李额度, 东航 8 kg 随身限重, 东航托运行李额度',
    countryLabel: '中国'
  },
  chinaairlines: {
    title: 'China Airlines 行李额度与费用指南 | GateReady',
    h1: 'China Airlines（中华航空）行李额度与收费指南',
    keywords: 'China Airlines 行李额度, 华航 7 kg 随身限重, 华航免费 2 件托运',
    countryLabel: '中国台湾'
  },
  indigo: {
    title: 'IndiGo 行李额度与费用指南 | GateReady',
    h1: 'IndiGo 航空行李额度与收费指南',
    keywords: 'IndiGo 行李额度, IndiGo 7 kg 随身限重, 印度国内 15 kg 计重制',
    countryLabel: '印度'
  },
  airasia: {
    title: 'AirAsia 行李额度与费用指南 | GateReady',
    h1: 'AirAsia（亚洲航空）行李额度与收费指南',
    keywords: 'AirAsia 行李额度, 亚航 7 kg 随身限重, 亚航个人物品尺寸, 亚航托运费 MYR',
    countryLabel: '马来西亚'
  },
  thaiairways: {
    title: 'Thai Airways 行李额度与费用指南 | GateReady',
    h1: 'Thai Airways（泰国国际航空）行李额度与收费指南',
    keywords: 'Thai Airways 行李额度, 泰航 7 kg 随身行李, 泰航 23 kg 托运额度, Royal Silk',
    countryLabel: '泰国'
  },
  malaysiaairlines: {
    title: 'Malaysia Airlines 行李指南 | GateReady',
    h1: 'Malaysia Airlines（马来西亚航空）行李额度与收费指南',
    keywords: 'Malaysia Airlines 行李额度, 马航 Economy Lite 10 kg, 马航 7 kg 随身限重',
    countryLabel: '马来西亚'
  },
  egyptair: {
    title: 'EgyptAir 行李额度与费用指南 | GateReady',
    h1: 'EgyptAir（埃及航空）行李额度与收费指南',
    keywords: 'EgyptAir 行李额度, 埃及航空 8 kg 随身行李, 埃及航空北美免费 2 件托运',
    countryLabel: '埃及'
  },
  royalairmaroc: {
    title: 'Royal Air Maroc 行李指南 | GateReady',
    h1: 'Royal Air Maroc（摩洛哥皇家航空）行李额度与收费指南',
    keywords: 'Royal Air Maroc 行李额度, RAM 10 kg 随身行李, Essential 与 Classic 托运规则',
    countryLabel: '摩洛哥'
  },
  saudia: {
    title: 'Saudia 行李额度与费用指南 | GateReady',
    h1: 'Saudia（沙特阿拉伯航空）行李额度与收费指南',
    keywords: 'Saudia 行李额度, 沙特航空 7 kg 随身行李, 沙特航空美加免费 2 件托运',
    countryLabel: '沙特阿拉伯'
  },
  airnewzealand: {
    title: 'Air New Zealand 行李指南 | GateReady',
    h1: 'Air New Zealand（新西兰航空）行李额度与收费指南',
    keywords: 'Air New Zealand 行李额度, 新西兰航空 7 kg 随身限重, Seat 与 Seat+Bag 对比',
    countryLabel: '新西兰'
  },
  virginaustralia: {
    title: 'Virgin Australia 行李指南 | GateReady',
    h1: 'Virgin Australia（维珍澳洲航空）行李额度与收费指南',
    keywords: 'Virgin Australia 行李额度, 维珍澳洲 8 kg 随身限重, Lite 与 Choice 托运规则',
    countryLabel: '澳大利亚'
  },
  cebupacific: {
    title: 'Cebu Pacific 行李指南 | GateReady',
    h1: 'Cebu Pacific（宿务太平洋航空）行李额度与收费指南',
    keywords: 'Cebu Pacific 行李额度, 宿务太平洋 10 kg 手提限重, GO Basic 预购托运 PHP',
    countryLabel: '菲律宾'
  },
  norwegian: {
    title: 'Norwegian Air 行李指南 | GateReady',
    h1: 'Norwegian Air Shuttle（挪威航空）行李额度与收费指南',
    keywords: 'Norwegian Air 行李额度, LowFare 座椅下方小包, LowFare+ 托运行李',
    countryLabel: '挪威'
  },
  brussels: {
    title: 'Brussels Airlines 行李指南 | GateReady',
    h1: 'Brussels Airlines（布鲁塞尔航空）行李额度与收费指南',
    keywords: 'Brussels Airlines 行李额度, 布鲁塞尔航空 8 kg 随身限重, Light 与 Classic',
    countryLabel: '比利时'
  },
  aegean: {
    title: 'Aegean Airlines 行李指南 | GateReady',
    h1: 'Aegean Airlines（爱琴海航空）行李额度与收费指南',
    keywords: 'Aegean Airlines 行李额度, 爱琴海航空 Light 单件规则, Flex 与 ComfortFlex',
    countryLabel: '希腊'
  },
  pegasus: {
    title: 'Pegasus Airlines 行李指南 | GateReady',
    h1: 'Pegasus Airlines（飞马航空）行李额度与收费指南',
    keywords: 'Pegasus Airlines 行李额度, 飞马航空 Light 40x30x15 规定, Saver Plus 20 kg',
    countryLabel: '土耳其'
  },
  flydubai: {
    title: 'flydubai 行李额度与费用指南 | GateReady',
    h1: 'flydubai（迪拜航空）行李额度与收费指南',
    keywords: 'flydubai 行李额度, flydubai 7 kg 随身限重, Lite 与 Value 20 kg 计重制',
    countryLabel: '阿联酋'
  },
  airarabia: {
    title: 'Air Arabia 行李额度与费用指南 | GateReady',
    h1: 'Air Arabia（阿拉伯航空）行李额度与收费指南',
    keywords: 'Air Arabia 行李额度, 阿拉伯航空 10 kg 客舱行李, Basic 与 Value 20 kg',
    countryLabel: '阿联酋'
  },
  gulfair: {
    title: 'Gulf Air 行李额度与费用指南 | GateReady',
    h1: 'Gulf Air（海湾航空）行李额度与收费指南',
    keywords: 'Gulf Air 行李额度, 海湾航空 6 kg 随身行李, Economy Light 与 Falcon Gold',
    countryLabel: '巴林'
  },
  zipair: {
    title: 'ZIPAIR 行李额度与费用指南 | GateReady',
    h1: 'ZIPAIR（日本全日低成本航空）行李额度与收费指南',
    keywords: 'ZIPAIR 行李额度, ZIPAIR 7 kg 随身限重, ZIPAIR 30 kg 托运费用',
    countryLabel: '日本'
  },
  jetstar: {
    title: 'Jetstar 行李额度与费用指南 | GateReady',
    h1: 'Jetstar（捷星航空）行李额度与收费指南',
    keywords: 'Jetstar 行李额度, 捷星航空 7 kg 随身限重, Starter 与 Plus 20 kg 托运',
    countryLabel: '澳大利亚'
  },
  vueling: {
    title: 'Vueling 行李额度与费用指南 | GateReady',
    h1: 'Vueling（伏林航空）行李额度与收费指南',
    keywords: 'Vueling 行李额度, Fly Light 40x30x20 座椅下方包, 头顶随身行李收费 EUR',
    countryLabel: '西班牙'
  },
  condor: {
    title: 'Condor 行李额度与费用指南 | GateReady',
    h1: 'Condor（神鹰航空）行李额度与收费指南',
    keywords: 'Condor 行李额度, Condor 8 kg 随身限重, Economy Light 与 Classic 23 kg',
    countryLabel: '德国'
  }
};

interface ZhAllowanceText {
  personalLimit: string;
  carryOnLimit: string;
  checkedLimit: string;
  carryOnWeightLimit?: string;
  checkedWeightLimit?: string;
  notes?: string;
}

export const AIRLINE_LIMITS_ZH: Record<string, ZhAllowanceText> = {
  delta: {
    personalLimit: '1 件个人物品（手提包、电脑包），须放入前排座椅下方（约 18 x 14 x 8 in）',
    carryOnLimit: '22 x 14 x 9 in（56 x 35 x 23 cm）/ 三边之和 45 in',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '绝大多数美国国内及国际航班无固定限重',
    checkedWeightLimit: '标准 50 lb（23 kg）；头等舱 / Delta One 70 lb',
    notes: '多数航线随身行李不设固定体重上限，新加坡航线（15 lb）与北京/上海航线（22 lb）除外。'
  },
  american: {
    personalLimit: '18 x 14 x 8 in（45 x 35 x 20 cm）— 须放入前排座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），含滚轮与提手',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '无数字限重（须能自行举放入头顶行李架）',
    checkedWeightLimit: '主舱 50 lb（23 kg）；商务舱 / 头等舱 70 lb',
    notes: 'Basic Economy 票价前往所有目的地均包含 1 件免费随身行李与 1 件个人物品。'
  },
  united: {
    personalLimit: '17 x 10 x 9 in（43 x 25 x 22 cm）— 须放入前排座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 35 x 22 cm），含滚轮与提手',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '无官方数字限重',
    checkedWeightLimit: '标准 50 lb（23 kg）；United Polaris / 商务舱 70 lb',
    notes: '重要提示：美国国内 Basic Economy 仅允许携带个人物品，禁止携带头顶随身行李（除非为 Premier 会员或持合格联名卡）。'
  },
  southwest: {
    personalLimit: '16.25 x 13.5 x 8 in（41 x 34 x 20 cm）',
    carryOnLimit: '24 x 16 x 10 in（61 x 41 x 25 cm）— 所有票价均免费',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '无严格数字限重',
    checkedWeightLimit: 'Choice/Basic 50 lb（23 kg，首件 $45 / 第 2 件 $55）；Choice Extra 免费 2 件',
    notes: '所有票价头顶随身行李继续免费。Choice/Basic 票价第 1 件托运 $45、第 2 件 $55（Choice Extra、A-List Preferred、联名卡及现役军人可免）。'
  },
  jetblue: {
    personalLimit: '17 x 13 x 8 in（43.2 x 33 x 20.32 cm）',
    carryOnLimit: '22 x 14 x 9 in（55.88 x 35.56 x 22.86 cm）',
    checkedLimit: '三边之和 62 线性英寸（157.48 cm），50 lb（22.68 kg）',
    carryOnWeightLimit: '无数字限重',
    checkedWeightLimit: '50 lb（22.68 kg）',
    notes: '包括 Blue Basic 在内的所有票价现均包含 1 件随身行李及 1 件个人物品。'
  },
  alaska: {
    personalLimit: '1 件个人物品（公文包、手袋或电脑包），放入前排座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），含滚轮与提手',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '无数字限重（须能自行举放入头顶行李架）',
    checkedWeightLimit: '50 lb（23 kg）',
    notes: '提供抵达登机口后 20 分钟行李转盘送达保障。'
  },
  hawaiian: {
    personalLimit: '1 件个人物品（公文包、小型双肩包），放入座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），限重 25 lb（11.5 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '25 lb（11.5 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；头等舱 70 lb',
    notes: '夏威夷州内岛际航班对随身行李 25 lb 限重执行极为严格。'
  },
  spirit: {
    personalLimit: '18 x 14 x 8 in（45 x 35 x 20 cm）— 已归档历史政策',
    carryOnLimit: '22 x 18 x 10 in（56 x 46 x 25 cm）— 已归档历史政策',
    checkedLimit: '三边之和 62 线性英寸（158 cm），严格限重 40 lb（18.1 kg）（已归档）',
    carryOnWeightLimit: '须安全放入头顶行李架（该航司已于 2026 年 5 月 2 日停飞）',
    checkedWeightLimit: '40 lb（18.1 kg）— 历史政策（2026 年 5 月 2 日停飞）',
    notes: '已归档历史政策：Spirit Airlines 已于 2026 年 5 月 2 日停止航班运营，数据仅保留作历史参考。'
  },
  frontier: {
    personalLimit: '18 x 14 x 8 in（45.7 x 35.6 x 20.3 cm）— 免费包含',
    carryOnLimit: '24 x 16 x 10 in（61 x 40.6 x 25.4 cm）— 限重 35 lb（15.9 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 40 lb（18.1 kg）',
    carryOnWeightLimit: '严格限重 35 lb（15.9 kg）',
    checkedWeightLimit: '40 lb（18.1 kg）— 值机柜台严格称重',
    notes: 'Frontier 在登机口严格查验测量框，随身行李请控制在 35 lb 以内。'
  },
  allegiant: {
    personalLimit: '16 x 15 x 7 in（40.6 x 38.1 x 17.8 cm）— 座椅下方免费包含',
    carryOnLimit: '22 x 16 x 10 in（55.9 x 40.6 x 25.4 cm）— 需另付费',
    checkedLimit: '三边之和 80 线性英寸（203 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '无严格数字限重（须能自行举放入头顶架）',
    checkedWeightLimit: '标准限重 50 lb（23 kg）— 超过 50 lb 收超重费',
    notes: '超低成本航司，登机口严查测量框；标准托运行李限重 50 lb（23 kg）、80 线性英寸。'
  },
  suncountry: {
    personalLimit: '17 x 13 x 9 in（43 x 33 x 23 cm）— 免费包含',
    carryOnLimit: '24 x 16 x 11 in（61 x 40.6 x 27.9 cm），限重 35 lb（15.9 kg）— 需另付费',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '限重 35 lb（15.9 kg）',
    checkedWeightLimit: '50 lb（23 kg）',
    notes: '总部位于明尼阿波利斯的航司；头顶随身行李须加购座位或套餐额度。'
  },
  aircanada: {
    personalLimit: '17 x 13 x 6 in（43 x 33 x 16 cm）— 须放入座椅下方',
    carryOnLimit: '21.5 x 15.5 x 9 in（55 x 40 x 23 cm），含滚轮与提手',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '无数字限重（须足够轻便以便自行放进头顶架）',
    checkedWeightLimit: '经济舱 50 lb（23 kg，Basic/Standard 首件 CAD $45；Flex 含首件）；Signature/商务舱 70 lb（32 kg）',
    notes: 'Standard 与 Flex 含 1 件免费随身行李；北美/阳光线 Basic 仅限个人物品。北美/阳光线 Basic/Standard 托运第 1 件 CAD $45、第 2 件 CAD $60；Economy Flex 免首件。'
  },
  westjet: {
    personalLimit: '16 x 13 x 6 in（41 x 33 x 15 cm）— 须放入前排座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），含滚轮与提手',
    checkedLimit: '三边之和 62 线性英寸（157 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '无固定数字上限（须放入测量框且自行举放）',
    checkedWeightLimit: '经济舱 50 lb（23 kg，Econo/UltraBasic 预付首件 CAD $40–$55+；EconoFlex 含首件）；商务/豪华经济舱 70 lb',
    notes: 'Econo 票价含免费随身行李；预付首件托运行李约 CAD $35–$45 起（机场 $50–$65+），EconoFlex 免费含 1 件。UltraBasic 在加/美/阳光航线不含头顶随身行李。'
  },
  porter: {
    personalLimit: '17 x 13 x 6 in（43 x 33 x 16 cm）— 所有票价免费包含',
    carryOnLimit: '21.5 x 15.5 x 9 in（55 x 40 x 23 cm），约 20 lb（9 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: 'PorterReserve 与 Standard 约 20 lb（9 kg）',
    checkedWeightLimit: '50 lb（23 kg）',
    notes: '北美及阳光线 PorterClassic Basic 仅限携带个人物品；携带标准随身行李需选购 PorterClassic Standard 或 PorterReserve。'
  },
  airtransat: {
    personalLimit: '17 x 12 x 5 in（43 x 31 x 13 cm）— 座椅下方免费',
    carryOnLimit: '20 x 15.7 x 9 in（51 x 40 x 23 cm），含滚轮与提手',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '随身行李无严格数字限重（须自行举放入头顶架）',
    checkedWeightLimit: '50 lb（23 kg）；Club Class 可带 2 x 70 lb（32 kg）',
    notes: '执飞加拿大至欧洲、美国及加勒比航线；随身行李箱测量框尺寸严格限制为 51 x 40 x 23 cm。'
  },
  flair: {
    personalLimit: '17 x 13 x 6 in（43 x 33 x 15 cm），限重 15.5 lb（7 kg）— 免费',
    carryOnLimit: '21.5 x 15.5 x 9 in（55 x 40 x 23 cm），限重 22 lb（10 kg）— 需另付费',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '严格限重 22 lb（10 kg）',
    checkedWeightLimit: '50 lb（23 kg）',
    notes: '加拿大超低成本航司，登机口严格使用金属测量框核查行李尺寸。'
  },
  britishairways: {
    personalLimit: '16 x 12 x 6 in（40 x 30 x 15 cm），限重 50 lb（23 kg）',
    carryOnLimit: '22 x 18 x 10 in（56 x 45 x 25 cm），限重 50 lb（23 kg）',
    checkedLimit: '35.5 x 29.5 x 16 in（90 x 75 x 43 cm），50 lb（23 kg）',
    carryOnWeightLimit: '每件 50 lb（23 kg）— 客舱额度极为宽松',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；Club World 商务/头等舱 70 lb（32 kg）',
    notes: '欧洲客舱限重最宽松的航司之一：随身行李与个人物品均可高达 23 kg（50 lb）。'
  },
  airfrance: {
    personalLimit: '15.7 x 11.8 x 5.8 in（40 x 30 x 15 cm）',
    carryOnLimit: '21.6 x 13.7 x 9.8 in（55 x 35 x 25 cm）',
    checkedLimit: '三边之和 62.2 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '随身行李 + 个人物品合并限重 26.4 lb（12 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70.5 lb（32 kg）',
    notes: '注意：12 kg（26.4 lb）上限为随身行李与个人物品两件合计总重。'
  },
  lufthansa: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm），限重 17.6 lb（8 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），限重 50 lb（23 kg）',
    carryOnWeightLimit: '严格限重 17.6 lb（8 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70.5 lb（32 kg）',
    notes: '法兰克福、慕尼黑及苏黎世登机口常现场抽查随身称重，请控制在 8 kg 以内。'
  },
  ryanair: {
    personalLimit: '15.7 x 11.8 x 7.8 in（40 x 30 x 20 cm）— 须放入测量框',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm），22 lb（10 kg）— 仅限 Priority 票价',
    checkedLimit: '可选 10 kg 或 20 kg 档，最大尺寸 31.8 x 47 x 47 in',
    carryOnWeightLimit: '购买优先登机（Priority）后为 22 lb（10 kg）',
    checkedWeightLimit: '提供 10 kg（22 lb）或 20 kg（44 lb）选项',
    notes: '普通基础票仅含 1 件座椅下方小包，登机口硬铁框严查尺寸。'
  },
  easyjet: {
    personalLimit: '17.7 x 14.1 x 7.8 in（45 x 36 x 20 cm），限重 33 lb（15 kg）— 免费',
    carryOnLimit: '22 x 17.7 x 9.8 in（56 x 45 x 25 cm），限重 33 lb（15 kg）— 需前排/加长腿部座或加购',
    checkedLimit: '三边之和 108 线性英寸（275 cm），标准 50 lb（23 kg）',
    carryOnWeightLimit: '33 lb（15 kg）— 须能自行举放入头顶架',
    checkedWeightLimit: '标准 23 kg（50 lb）；可选 15 kg 或 32 kg',
    notes: '每位乘客均有 1 件免费座椅下方包；大件头顶客舱包需购 Plus 座位或 Speedy Boarding。'
  },
  turkish: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm），限重 8.8 lb（4 kg）',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm），限重 17.6 lb（8 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱 50 lb（23 kg）；商务舱 70 lb',
    carryOnWeightLimit: '经济舱 17.6 lb（8 kg）；商务舱 2 x 8 kg',
    checkedWeightLimit: '经济舱 23 kg（50 lb，美洲计件制航线免费 2 x 23 kg）',
    notes: '航线覆盖国家最多，伊斯坦布尔枢纽对行李称重把控严格。'
  },
  iberia: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）— 前排座椅下方',
    carryOnLimit: '22 x 15.7 x 9.8 in（56 x 40 x 25 cm），限重 22 lb（10 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 22 lb（10 kg）；商务舱 30 lb（14 kg）',
    checkedWeightLimit: '标准 50 lb（23 kg）',
    notes: '西班牙国家航空，前往拉美的长途航线随身行李尺寸较为宽松。'
  },
  sas: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）— 座椅下方（限 18 L）',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm），限重 17.6 lb（8 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '上限 17.6 lb（8 kg）（Go Light 除非另购否则不含）',
    checkedWeightLimit: 'SAS Go 50 lb（23 kg）；SAS 商务 70 lb（32 kg）',
    notes: 'SAS Go Light 票价不含头顶随身行李（仅可带座椅下方个人物品，除非付费加购）；SAS Go Standard+ 含随身行李。'
  },
  virginatlantic: {
    personalLimit: '1 件个人物品（手袋或小型双肩包），放入座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），限重 22 lb（10 kg）',
    checkedLimit: '35.5 x 29.5 x 17 in（90 x 75 x 43 cm），50 lb（23 kg）',
    carryOnWeightLimit: '经济舱与豪华经济舱 22 lb（10 kg）；Upper Class 2 x 26 lb（12 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；Upper Class 70 lb（32 kg）',
    notes: 'Economy Light 仅含手提客舱行李；伦敦希思罗机场对 10 kg 客舱限重核查严格。'
  },
  itaairways: {
    personalLimit: '14.1 x 11.8 x 3.9 in（36 x 30 x 10 cm）— 手袋或公文包',
    carryOnLimit: '21.6 x 13.7 x 9.8 in（55 x 35 x 25 cm），限重 17.6 lb（8 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '上限 17.6 lb（8 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70.5 lb（32 kg）',
    notes: '意大利国家航空，随身行李严格限重 8 kg 且须放入头顶测量框。'
  },
  tap: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm），限重 4.4 lb（2 kg）',
    carryOnLimit: '21.6 x 15.7 x 9.8 in（55 x 40 x 25 cm），限重 22 lb（10 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 22 lb（10 kg）；Executive 商务舱 2 件合计 16 kg',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；Executive 70 lb（32 kg）',
    notes: '经里斯本枢纽飞往欧洲及巴西的主要跨大西洋航司。'
  },
  finnair: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）座椅下方',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: 'Superlight 与 Classic 票价：随身行李 + 个人物品合并限重 17.6 lb（8 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70 lb（32 kg）',
    notes: '经赫尔辛基连接欧亚航线；Superlight 仅包含座椅下方小包。'
  },
  wizzair: {
    personalLimit: '15.7 x 11.8 x 7.8 in（40 x 30 x 20 cm），限重 22 lb（10 kg）— 免费',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm），限重 22 lb（10 kg）— 须购 WIZZ Priority',
    checkedLimit: '可选 10 kg、20 kg、26 kg 或 32 kg 档位（最大 58 x 46 x 67 in）',
    carryOnWeightLimit: '含 WIZZ Priority 为 22 lb（10 kg）',
    checkedWeightLimit: '10 kg 起至 32 kg 分档购买',
    notes: '中东欧主要低成本航司，登机口严格查验测量框。'
  },
  singapore: {
    personalLimit: '15.7 x 11.8 x 3.9 in（40 x 30 x 10 cm）— 手袋或相机包',
    carryOnLimit: '长 + 宽 + 高 ≤ 45.2 in（115 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），依票价享 55 lb（25 kg）或 66 lb（30 kg）',
    carryOnWeightLimit: '每件严格限重 15.4 lb（7 kg）（经济舱 1 件，商务/头等 2 件）',
    checkedWeightLimit: '经济舱 25–30 kg（55–66 lb）；商务舱 40 kg（88 lb）',
    notes: '值机柜台会对随身手提行李称重，严格执行 7 kg 上限。'
  },
  ana: {
    personalLimit: '1 件个人物品（手袋、相机、笔记本电脑包），放入座椅下方',
    carryOnLimit: '22 x 16 x 10 in（55 x 40 x 25 cm），三边之和 45 in，限重 22 lb（10 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱国际线免费 2 件各 ≤ 50 lb（23 kg）！',
    carryOnWeightLimit: '随身行李与个人物品合计限重 22 lb（10 kg）',
    checkedWeightLimit: '国际经济舱免费 2 件托运行李（每件 23 kg / 50 lb）！',
    notes: '国际线行李额度优厚：所有经济舱旅客均可免费托运 2 件 50 lb 行李。'
  },
  japanairlines: {
    personalLimit: '1 件小型个人包袋、电脑包或公文包',
    carryOnLimit: '22 x 16 x 10 in（55 x 40 x 25 cm），限重 22 lb（10 kg）',
    checkedLimit: '国际航班免费 2 件托运行李，每件上限 50 lb（23 kg）',
    carryOnWeightLimit: '客舱合并限重 22 lb（10 kg）',
    checkedWeightLimit: '经济舱免费 2 件各 ≤ 50 lb（23 kg）；商务舱 3 x 70 lb',
    notes: '与全日空相同，JAL 在跨太平洋及国际航线上为经济舱提供 2 件免费 50 lb 托运行李。'
  },
  cathaypacific: {
    personalLimit: '15.7 x 11.8 x 6 in（40 x 30 x 15 cm），放入座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱 50 lb（23 kg）（美洲线 2 件制）',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg）；特选经济舱 22 lb（10 kg）；商务舱 27.5 lb',
    checkedWeightLimit: '经济舱 23 kg（50 lb）；商务舱 32 kg（70 lb）',
    notes: '香港基地航司，香港国际机场（HKG）登机口常现场核查随身重量。'
  },
  koreanair: {
    personalLimit: '1 件小型个人物品（电脑包、手袋）',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm），合并限重 22 lb（10 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），国际线单件 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱合计 22 lb（10 kg，含个人物品）；Prestige 商务舱 40 lb（18 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；Prestige 商务舱 2 x 70 lb（32 kg）',
    notes: '随身行李三边之和不得超过 45 in（115 cm）。'
  },
  evaair: {
    personalLimit: '16 x 12 x 4 in（40 x 30 x 10 cm），限重 11 lb（5 kg）',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg）；皇玺桂冠舱（Royal Laurel）2 件各 7 kg',
    checkedWeightLimit: '往返北美跨太平洋航线 2 x 23 kg（50 lb）',
    notes: '台北桃园机场登机口严格查验随身行李硬质测量框。'
  },
  emirates: {
    personalLimit: '手袋或小型公文包，上限 18 x 14 x 8 in',
    carryOnLimit: '22 x 15 x 8 in（55 x 38 x 20 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '计件制航线：经济舱免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg）；商务舱 2 件各 7 kg',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务/头等舱 70 lb（32 kg）',
    notes: '经济舱值机柜台严格执行 7 kg（15.4 lb）随身行李限重。'
  },
  qantas: {
    personalLimit: '1 件小型物品（手袋、笔记本电脑包），放入座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），每件限重 15.4 lb（7 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），计重 66 lb（30 kg）或 2 x 50 lb（23 kg）',
    carryOnWeightLimit: '澳大利亚国内及国际航线严格限重 15.4 lb（7 kg）',
    checkedWeightLimit: '经济舱 30 kg（66 lb）；商务舱 40 kg（88 lb）',
    notes: '澳大利亚国内航班登机口严格抽查随身称重，请务必控制在 7 kg 以内！'
  },
  qatarairways: {
    personalLimit: '1 件个人物品（手袋、小型公文包），放入座椅下方',
    carryOnLimit: '20 x 15 x 10 in（50 x 37 x 25 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '计件制：往返美洲 2 件各 ≤ 50 lb（23 kg）；其余航线 30 kg 计重制',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg）；商务/头等舱 2 件合计限重 33 lb（15 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70 lb（32 kg）',
    notes: '多哈哈马德国际机场枢纽，经济舱随身行李严格限重 7 kg。'
  },
  etihad: {
    personalLimit: '1 件个人物品（公文包、手袋），限重 11 lb（5 kg）',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱 50 lb（23 kg，美加航线 2 件免费）',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg）；商务舱 26.5 lb（12 kg）',
    checkedWeightLimit: '经济舱 23 kg（50 lb）；商务舱 32 kg（70 lb）',
    notes: '阿布扎比机场设有美国海关境外预检清关设施（US CBP Preclearance）。'
  },
  airindia: {
    personalLimit: '1 件个人物品（电脑包、手袋、毛毯），限重 6.6 lb（3 kg）',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm），限重 15.4 lb（7 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），美加线免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg）；Executive 商务舱 26.4 lb（12 kg）',
    checkedWeightLimit: '长途经济舱 2 x 23 kg（50 lb）',
    notes: '星空联盟成员，值机时对随身手提重量核查严格。'
  },
  asiana: {
    personalLimit: '1 件小型个人物品，须放入前排座椅下方',
    carryOnLimit: '三边之和 45 in（115 cm），限重 22 lb（10 kg）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），美洲线免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 22 lb（10 kg）；商务舱 2 件各 10 kg',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70 lb（32 kg）',
    notes: '相比亚洲航司常见的 7 kg 限重，韩亚 10 kg（22 lb）随身额度更加宽裕。'
  },
  vietnamairlines: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm），限重 6.6 lb（3 kg）',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）',
    carryOnWeightLimit: '随身行李 + 随身配件合并限重：经济舱 26.4 lb（12 kg）；商务舱 40 lb（18 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg）；商务舱 70 lb（32 kg）',
    notes: '天合联盟成员，河内与胡志明市登机口严格查验 12 kg 客舱合并限重。'
  },
  ethiopian: {
    personalLimit: '1 件小型手袋、公文包或电脑包，放入座椅下方',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），北美计件制免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 15.4 lb（7 kg，1 件）；Cloud Nine 商务舱 2 x 15.4 lb（7 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg，2 件）；Cloud Nine 商务舱 70 lb（32 kg，2–3 件）',
    notes: '亚的斯亚贝巴（ADD）星空联盟枢纽，北美航班经济舱包含 2 件免费 23 kg 托运行李。'
  },
  aerlingus: {
    personalLimit: '10 x 13 x 8 in（25 x 33 x 20 cm）小型个人物品，所有票价免费',
    carryOnLimit: '21.5 x 15.5 x 9.5 in（55 x 40 x 24 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）— 跨大西洋 Smart/Flex 免 1 件',
    carryOnWeightLimit: '干线 22 lb（10 kg）（跨大西洋及 Plus/Advantage 免费；欧洲 Saver 线上 €9.99 / 登机口 €35）；支线 15.4 lb（7 kg）',
    checkedWeightLimit: '跨大西洋 Smart/Flex 免费 1 件 50 lb（23 kg）；Saver 不含托运（€75）',
    notes: '都柏林（DUB）枢纽提供美国预检清关；欧洲 Saver 票若想带 10 kg 登机箱入客舱，须提前付费加购。'
  },
  lot: {
    personalLimit: '15.7 x 13.7 x 4.7 in（40 x 35 x 12 cm），限重 4.4 lb（2 kg）— 手袋或电脑包',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）— 长途 Standard/Flex 免 1 件',
    carryOnWeightLimit: '经济舱与优选经济舱 17.6 lb（8 kg，1 件）；商务舱 2 x 9 kg（20 lb）',
    checkedWeightLimit: '经济舱 Standard/Flex 50 lb（23 kg）；Saver 不含托运；商务舱 2 x 70 lb（32 kg）',
    notes: '经华沙（WAW）枢纽的星空联盟成员；长途 Standard 与 Flex 票价含 1 件免费 23 kg 托运行李。'
  },
  icelandair: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）— 座椅下方小包',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）— Standard/Flex 免 1 件',
    carryOnWeightLimit: '所有经济舱票价（Light、Standard、Flex）均免费含 22 lb（10 kg）；Saga Premium 含 2 件',
    checkedWeightLimit: 'Standard/Flex 50 lb（23 kg，含 1 件）；Economy Light 不含托运（$60–$70）',
    notes: '冰岛航空所有机票（包括 Economy Light）均免费包含 1 件 10 kg 随身行李与 1 件个人物品。'
  },
  philippineairlines: {
    personalLimit: '18 x 14 x 8 in（45 x 35 x 20 cm）手袋或电脑包（计入 7 kg 客舱限重）',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），美加计件制航线免费 2 件',
    carryOnWeightLimit: '经济舱、豪华经济舱与商务舱随身行李严格限重 15.4 lb（7 kg）',
    checkedWeightLimit: 'Supersaver/Saver 50 lb（23 kg）；Value/Flex 55 lb（25 kg）；商务舱 70 lb（32 kg）',
    notes: '往返美国与加拿大的跨太平洋航班经济舱包含 2 件免费托运行李（23 kg 或 25 kg 依票价而定）。'
  },
  aeromexico: {
    personalLimit: '1 件座椅下方个人物品（双肩包、电脑包或手袋），所有票价免费',
    carryOnLimit: '21.5 x 15.7 x 10 in（55 x 40 x 25 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱 50 lb（23 kg）— 美加–墨 Basic/Classic 首件需付费',
    carryOnWeightLimit: 'Basic 合并限重 22 lb（10 kg）；Classic、AM Plus 与 Premier 合并限重 33 lb（15 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg，美加–墨 Basic/Classic 0 件免费，欧亚/南美 1 件免费）；Premier 70 lb（32 kg）',
    notes: '随身行李 + 个人物品适用合并总重限制（Basic 为 10 kg，Classic/AM Plus 为 15 kg）。'
  },
  copa: {
    personalLimit: '17 x 10 x 9 in（43 x 25 x 22 cm）— 放入前排座椅下方',
    carryOnLimit: '22 x 14 x 10 in（56 x 36 x 26 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）— Economy Classic 免 1 件',
    carryOnWeightLimit: '包括 Economy Basic 在内的所有票价均免费含 22 lb（10 kg）',
    checkedWeightLimit: 'Classic 50 lb（23 kg，免 1 件）；Basic 首件 $40；Full 免 2 件；商务 2 x 70 lb（32 kg）',
    notes: '经巴拿马城（PTY）的星空联盟枢纽，所有票价（含 Economy Basic）均免费提供最高 10 kg 的随身行李。'
  },
  latam: {
    personalLimit: '17.8 x 13.8 x 7.9 in（45 x 35 x 20 cm），限重 22 lb（10 kg），所有票价免费',
    carryOnLimit: '21.7 x 13.8 x 9.8 in（55 x 35 x 25 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）— 美加–南美 Standard/Full 免 1 件',
    carryOnWeightLimit: '经济舱 Light/Standard/Full 26.4 lb（12 kg）（Basic 不含头顶随身行李）；豪华舱 35 lb（16 kg）',
    checkedWeightLimit: 'Standard/Full 50 lb（23 kg，北美–南美免 1 件）；Basic 与 Light 须另付费',
    notes: 'LATAM Basic 票价仅含座椅下方个人物品；Light、Standard 与 Full 允许 12 kg 头顶随身行李。'
  },
  avianca: {
    personalLimit: '18 x 14 x 8 in（45 x 35 x 20 cm），包括 Basic 与 Light 在内所有票价免费',
    carryOnLimit: '22 x 14 x 10 in（55 x 35 x 25 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），50 lb（23 kg）— 北美–南美 Classic/Flex 免 1 件',
    carryOnWeightLimit: 'Classic 与 Flex 22 lb（10 kg）（Basic 与 Light 除非另购，否则不含头顶行李）',
    checkedWeightLimit: 'Classic 与 Flex 50 lb（23 kg，免 1 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '经波哥大（BOG）的星空联盟航司；Basic 与 Light 仅含座椅下方个人物品。'
  },
  airchina: {
    personalLimit: '1 件小型手袋、公文包或电脑包，放入座椅下方',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），北美计件制经济舱免费 1–2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱严格限重 11 lb（5 kg，1 件）；头等/商务舱 2 x 17.6 lb（8 kg）',
    checkedWeightLimit: '经济舱 50 lb（23 kg，北美线 1–2 件）；商务/头等舱 70 lb（32 kg，2 件）',
    notes: '经济舱随身行李 5 kg（11 lb）上限非常严格，建议充分利用免费托运额度或精简随身电子设备。'
  },
  chinasouthern: {
    personalLimit: '1 件小型手袋、电脑包或免税品袋，放入座椅下方',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），北美 Standard/Flex 免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱与明珠经济舱 17.6 lb（8 kg，1 件）；头等/商务舱 2 x 8 kg',
    checkedWeightLimit: 'Standard/Flex 50 lb（23 kg，北美 2 件；Saver 1 件；Light 0 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '往返北美的 Standard 与 Flex 票价含 2 件免费 23 kg 托运行李。'
  },
  chinaeastern: {
    personalLimit: '1 件小型个人物品（手袋、电脑包、小型双肩包），放入座椅下方',
    carryOnLimit: '21.6 x 15.7 x 7.8 in（55 x 40 x 20 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），北美 Standard/Flex 免费 1–2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱 17.6 lb（8 kg，1 件）；头等/商务舱 2 x 17.6 lb（8 kg）',
    checkedWeightLimit: 'Standard/Flex 50 lb（23 kg，北美 1–2 件；Basic 0 件）；商务/头等舱 2 x 70 lb（32 kg）',
    notes: '上海浦东（PVG）天合联盟枢纽；Standard/Flex 含 1–2 件免费 23 kg 托运，Basic 不含免费托运。'
  },
  chinaairlines: {
    personalLimit: '16 x 12 x 6 in（40 x 30 x 15 cm）— 手袋、轻薄电脑包或相机包',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），美/加/欧 Basic/Standard/Flex 免费 2 件各 ≤ 50 lb（23 kg）',
    carryOnWeightLimit: '经济舱与豪华经济舱 15.4 lb（7 kg）；商务舱 1–2 x 7 kg',
    checkedWeightLimit: 'Basic/Standard/Flex 50 lb（23 kg，美加欧 2 件；Discount 1 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '台北（TPE）天合联盟航司；美加及欧洲跨洋航线 Basic、Standard 与 Flex 均包含 2 件免费 23 kg 托运行李。'
  },
  indigo: {
    personalLimit: '1 件小包（手袋或电脑包），限重 6.6 lb（3 kg），放入座椅下方',
    carryOnLimit: '21.6 x 13.8 x 9.8 in（55 x 35 x 25 cm，三边之和 ≤ 115 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm）— 计重制：印度国内 33 lb（15 kg）；国际 44–66 lb（20–30 kg）',
    carryOnWeightLimit: '随身行李严格限重 15.4 lb（7 kg）（另可带最高 3 kg 个人小包）',
    checkedWeightLimit: '印度国内 Saver/Flexi 33 lb（15 kg，Super 6E 25 kg，Lite 0 kg）；国际 44–66 lb（20–30 kg）；单件上限 70 lb（32 kg）',
    notes: '印度最大航司，采用计重制；国内 Lite 票不含免费托运，国际航班含 20–30 kg。'
  },
  airasia: {
    personalLimit: '15.7 x 11.8 x 3.9 in（40 x 30 x 10 cm）— 放入座椅下方的手袋、电脑包或小背包',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '119 x 81 x 119 cm，单件上限 70 lb（32 kg）（预购计重制 20–40 kg）',
    carryOnWeightLimit: '15.4 lb（7 kg）合并限重（头顶随身行李 + 个人物品合计）',
    checkedWeightLimit: '预购重量档位（20 / 25 / 30 / 40 kg；Value Pack 含 20 kg）；单件上限 70 lb（32 kg）',
    notes: '低成本航司，登机口严格执行头顶随身行李与个人物品合计 7 kg（15.4 lb）上限。'
  },
  thaiairways: {
    personalLimit: '15 x 10 x 5 in（37.5 x 25 x 12.5 cm），限重 3.3 lb（1.5 kg）— 手袋、外套或轻薄电脑包',
    carryOnLimit: '22 x 18 x 10 in（56 x 45 x 25 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Economy Saver/Standard 50 lb（23 kg）（Flexi/Full Flex 30–35 kg）',
    carryOnWeightLimit: '经济舱与 Royal Silk 商务舱 15.4 lb（7 kg，1 件）；个人物品上限 1.5 kg',
    checkedWeightLimit: 'Saver/Standard 50 lb（23 kg，Flexi 30–35 kg；美加计件制 2 x 23 kg）；商务舱 2 x 70 lb（32 kg）',
    notes: '曼谷（BKK）星空联盟国家航司；Economy Saver/Standard 含 23 kg（往返美加含 2 x 23 kg）。'
  },
  malaysiaairlines: {
    personalLimit: '1 件小型个人物品（手袋、电脑包或公文包），须放入前排座椅下方',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm）— Economy Lite 10 kg、Basic 20–25 kg、Flex 35 kg（单件上限 32 kg）',
    carryOnWeightLimit: '经济舱合并限重 15.4 lb（7 kg）（商务舱 2 件合计上限 14 kg）',
    checkedWeightLimit: '计重制（Lite 10 kg，Basic 20–25 kg，Flex 35 kg；商务舱 40 kg）；单件上限 70 lb（32 kg）',
    notes: '吉隆坡（KUL）寰宇一家航司，国际航线主要采用计重制（往返美洲适用计件制）。'
  },
  egyptair: {
    personalLimit: '1 件小型个人物品（手袋、轻薄公文包或电脑包），放入座椅下方',
    carryOnLimit: '21.7 x 15.7 x 9.1 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），经济舱免费 1–2 件各 ≤ 50 lb（23 kg，北美线 2 x 23 kg）',
    carryOnWeightLimit: '经济舱 17.6 lb（8 kg，1 件）；商务舱 2 件每件上限 8 kg',
    checkedWeightLimit: '经济舱 50 lb（23 kg，区域/欧洲 1 件；北美线 2 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '开罗（CAI）星空联盟航司；往返北美跨大西洋经济舱免费含 2 件 23 kg 托运行李。'
  },
  royalairmaroc: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm），限重 4.4 lb（2 kg）— 手袋或轻薄电脑包',
    carryOnLimit: '21.7 x 15.7 x 9.8 in（55 x 40 x 25 cm）',
    checkedLimit: '三边之和 80 线性英寸（203 cm），Economy Classic 50 lb（23 kg，北美/跨大西洋线 2 x 23 kg）',
    carryOnWeightLimit: '随身行李限重 22 lb（10 kg）另加 4.4 lb（2 kg）个人物品',
    checkedWeightLimit: 'Economy Classic 50 lb（23 kg，欧洲/北非 1 件；北美 2 件；Essential 0 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '卡萨布兰卡（CMN）寰宇一家航司；北美 Classic 免费含 2 件 23 kg 托运，Essential 不含免费托运。'
  },
  saudia: {
    personalLimit: '1 件个人物品（手袋、小型公文包或电脑包），放入座椅下方',
    carryOnLimit: '22 x 18 x 10 in（56 x 45 x 25 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Guest Standard/Flex 免费 1–2 件各 ≤ 50 lb（23 kg，美加线 2 x 23 kg）',
    carryOnWeightLimit: 'Guest 经济舱 15.4 lb（7 kg，1 件）；商务/头等舱 2 x 15.4 lb（7 kg）+ 西装袋',
    checkedWeightLimit: 'Guest Standard/Flex 50 lb（23 kg，部分特惠 Basic 0 件）；商务/头等舱 2 x 70 lb（32 kg）',
    notes: '吉达/利雅得天合联盟航司；美加线 Guest Standard 与 Flex 免费含 2 件 23 kg，商务舱含 2 x 32 kg。'
  },
  airnewzealand: {
    personalLimit: '13.8 x 11.8 x 5.9 in（35 x 30 x 15 cm）— 免费放入座椅下方的小手袋或电脑包',
    carryOnLimit: '21.7 x 15.7 x 9 in（55 x 40 x 23 cm，三边之和 ≤ 118 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Economy Standard / Seat+Bag 50 lb（23 kg）（Seat 票 0 件）',
    carryOnWeightLimit: '经济舱与 Seat 票价 15.4 lb（7 kg，1 件）；豪华经济舱与 Business Premier 2 x 7 kg',
    checkedWeightLimit: 'Economy Standard / Seat+Bag 50 lb（23 kg，Seat：0 件；TheWorks 1–2 件；豪经/商务：2 x 23 kg）',
    notes: '奥克兰（AKL）星空联盟航司；Seat 仅含随身行李，Seat+Bag 与长途 Economy Standard 含 1 件 23 kg 托运。'
  },
  virginaustralia: {
    personalLimit: '17.7 x 13 x 7.9 in（45 x 33 x 20 cm）— 免费放入座椅下方的手袋、电脑包或小背包',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Economy Choice 与 Flex 50 lb（23 kg）（Lite 票 0 件）',
    carryOnWeightLimit: '经济舱（Choice/Flex/Lite）17.6 lb（8 kg）；商务舱 2 件合计上限 14 kg',
    checkedWeightLimit: 'Choice/Flex 50 lb（23 kg，1 件；Lite 0 件）；商务舱 2 x 70 lb（32 kg）',
    notes: 'Economy Lite 不含免费托运行李；Choice 与 Flex 免费含 1 件 23 kg 托运及 8 kg 随身行李。'
  },
  cebupacific: {
    personalLimit: '13.8 x 7.9 x 7.9 in（35 x 20 x 20 cm）— 放入座椅下方的小手袋或电脑包',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '单件外箱上限 99 x 99 x 99 cm；预购 CEB Baggage 20 / 24 / 32 kg 档位（GO Basic 不含托运）',
    carryOnWeightLimit: 'Cebu Pacific（5J）喷气客机客舱合并限重 22 lb（10 kg）（Cebgo DG 支线机 7 kg）',
    checkedWeightLimit: 'GO Basic：0 kg；GO Easy / GO Flexi 含 20 kg 预购托运；单件上限 70 lb（32 kg）',
    notes: '马尼拉/宿务低成本航司；GO Basic 含随身 + 个人物品（合并 10 kg），托运须另外预购或选 GO Easy/Flexi。'
  },
  norwegian: {
    personalLimit: '15.7 x 11.8 x 7.9 in（40 x 30 x 20 cm）— 所有票价均免费含座椅下方小包',
    carryOnLimit: '21.7 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（上限 250 x 79 x 112 cm），LowFare+ 50 lb（23 kg）（Flex 2 x 23 kg；LowFare 0 件）',
    carryOnWeightLimit: 'LowFare / LowFare+ 客舱合并限重 22 lb（10 kg，LowFare 不含头顶行李）；Flex 33 lb（15 kg）',
    checkedWeightLimit: 'LowFare：0；LowFare+：1 x 50 lb（23 kg）；Flex：2 x 50 lb（23 kg）— 付费超重上限 32 kg',
    notes: 'LowFare 仅含座椅下方小包（40 x 30 x 20 cm）；LowFare+ 与 Flex 包含头顶随身行李与 23 kg 托运。'
  },
  brussels: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）— 放入前排座椅下方的小包',
    carryOnLimit: '21.7 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Economy Classic 与 Flex 50 lb（23 kg）（Light/Basic 0 件）',
    carryOnWeightLimit: '经济舱 17.6 lb（8 kg，1 件；欧洲 Basic 不含头顶随身行李）；商务舱 2 x 8 kg',
    checkedWeightLimit: 'Classic/Flex 50 lb（23 kg，Light/Basic：0 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '布鲁塞尔（BRU）汉莎集团枢纽；欧洲 Basic 不含头顶行李，Classic 与 Flex 含 1 件 23 kg 托运。'
  },
  aegean: {
    personalLimit: '1 件小型座椅下方个人物品（手袋或轻薄电脑包；Light 票价客舱仅限携带 1 件）',
    carryOnLimit: '22 x 17.7 x 9.8 in（空客 56 x 45 x 25 cm；Olympic Air 55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），ComfortFlex 50 lb（23 kg）（Light 与 Flex 不含托运）',
    carryOnWeightLimit: '经济舱 17.6 lb（8 kg）（Light 仅限 1 件头顶或 1 件个人物品二选一；Flex/ComfortFlex 两者皆含）',
    checkedWeightLimit: 'ComfortFlex 50 lb（23 kg，Light/Flex：0 件）；商务舱 2 x 70 lb（32 kg）',
    notes: '希腊星空联盟航司；Light 客舱仅可携带 1 件（头顶箱或座椅小包二选一），ComfortFlex 含 1 件 23 kg 托运。'
  },
  pegasus: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm），限重 6.6 lb（3 kg）— 所有票价免费含座椅下方小包',
    carryOnLimit: '21.7 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Saver / Saver Plus / Comfort Flex 44 lb（20 kg）（Light：0）',
    carryOnWeightLimit: '头顶随身行李 17.6 lb（8 kg）（Saver+ 已含；Light 票价不含头顶随身行李）',
    checkedWeightLimit: 'Light：0；Saver / Saver Plus / Comfort Flex：国际 44 lb（20 kg）（土耳其国内 15–20 kg；上限 32 kg）',
    notes: '伊斯坦布尔（SAW）低成本航司；Light 仅免费含 40 x 30 x 15 cm（3 kg）座椅下方小包。'
  },
  flydubai: {
    personalLimit: '13 x 9.8 x 7.9 in（33 x 25 x 20 cm）— 放入座椅下方的手袋或电脑包',
    carryOnLimit: '21.7 x 15 x 7.9 in（55 x 38 x 20 cm）',
    checkedLimit: '29.5 x 21.7 x 13.8 in（75 x 55 x 35 cm），计重制 20–40 kg（Lite：0 kg；单件上限 32 kg）',
    carryOnWeightLimit: '经济舱合并限重 15.4 lb（7 kg）（商务舱 2 件合计上限 14 kg）',
    checkedWeightLimit: 'Lite：0 kg；Value：20 kg（部分航线 30 kg）；Flex：30 kg；商务舱：40 kg（单件上限 32 kg）',
    notes: '迪拜（DXB）计重制航司；Lite 不含托运，Value 与 Flex 含 20–30 kg 托运额度。'
  },
  airarabia: {
    personalLimit: '13 x 9.8 x 7.9 in（33 x 25 x 20 cm），限重 6.6 lb（3 kg）— 小手袋或轻薄电脑包',
    carryOnLimit: '21.7 x 15.7 x 7.9 in（55 x 40 x 20 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Value/Ultimate 计重制 20–40 kg（Basic：0 kg；单件上限 32 kg）',
    carryOnWeightLimit: '客舱合并限重 22 lb（10 kg）（头顶随身行李 7 kg + 座椅下方包 3 kg）',
    checkedWeightLimit: 'Basic：0 kg；Value：预购 20 kg 档位；Ultimate：30–40 kg（单件上限 32 kg）',
    notes: '阿联酋低成本航司，客舱合并限重 10 kg（7 kg + 3 kg）；Basic 不含免费托运行李。'
  },
  gulfair: {
    personalLimit: '1 件小型个人物品（手袋、电脑内胆包或免税袋），放入座椅下方',
    carryOnLimit: '17.7 x 15.7 x 11.8 in（45 x 40 x 30 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Economy Light 50 lb（23 kg，1 件）/ Smart & Flex（2 件）',
    carryOnWeightLimit: '经济舱 13.2 lb（6 kg，1 件）；Falcon Gold 商务舱 20 lb（9 kg）随身箱 + 西装袋',
    checkedWeightLimit: '经济舱 50 lb（23 kg，Light 1 件；Smart/Flex 2 件）；Falcon Gold 商务舱 2 x 70 lb（32 kg）',
    notes: '巴林（BAH）航司，经济舱随身尺寸较为紧凑（45 x 40 x 30 cm / 6 kg），干线票价含 1–2 件 23 kg 托运。'
  },
  zipair: {
    personalLimit: '13.8 x 9.8 x 7.9 in（35 x 25 x 20 cm）— 免费放入座椅下方的手袋或电脑包',
    carryOnLimit: '15.7 x 9.8 x 7.9 in（40 x 25 x 20 cm）',
    checkedLimit: '三边之和 80 线性英寸（203 cm），付费托运单件上限 66 lb（30 kg）（Standard 不含托运）',
    carryOnWeightLimit: '客舱免费合并限重 15.4 lb（7 kg）（起飞 >24h 线上可升级至 12 kg 或 15 kg）',
    checkedWeightLimit: 'Standard / Flex Biz：0 件免费（按件付费上限 66 lb / 30 kg）；Value 套餐含 1 x 30 kg',
    notes: '日航旗下东京成田（NRT）长途低成本航司；Standard 仅含 7 kg 客舱行李，Value 套餐含 1 件 30 kg 托运。'
  },
  jetstar: {
    personalLimit: '1 件小型座椅下方物品（手袋或小随身袋；新尺寸测量框将于 2027 年 2 月起实行）',
    carryOnLimit: '22 x 14 x 9 in（56 x 36 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm）/ 单件上限 70 lb（32 kg）；计重制 15–40 kg（Starter：0 kg）',
    carryOnWeightLimit: 'Starter/Plus/Max 合并限重 15.4 lb（7 kg）（可选购 +7 kg 升级；商务舱 2 件合计 14 kg）',
    checkedWeightLimit: 'Starter：0 kg；Starter Plus：20 kg；Starter Max / 商务舱：30 kg（单件上限 32 kg）',
    notes: '澳洲航空旗下低成本航司，登机口严格称重 7 kg 合并随身行李（2027 年 2 月 2 日起实行 40 x 30 x 20 cm 座椅下方框规则）。'
  },
  vueling: {
    personalLimit: '15.7 x 11.8 x 7.9 in（40 x 30 x 20 cm）— 所有票价免费含座椅下方小包',
    carryOnLimit: '21.7 x 15.7 x 7.9 in（55 x 40 x 20 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），44–55 lb（20–25 kg）重量档位（Fly Light 不含托运与头顶行李）',
    carryOnWeightLimit: '头顶随身行李 22 lb（10 kg）（Fly / Optima / Fly Grande 已含；Fly Light 不含头顶行李）',
    checkedWeightLimit: 'Fly Light：0；Fly / Optima：可选 25 kg；Fly Grande：含 1 x 25 kg（预购 15/20/25/30 kg 档位；上限 32 kg）',
    notes: '巴塞罗那（BCN）IAG 旗下低成本航司；Fly Light 仅含 40 x 30 x 20 cm 座椅下方小包。'
  },
  condor: {
    personalLimit: '15.7 x 11.8 x 5.9 in（40 x 30 x 15 cm）— 免费放入前排座椅下方的小包',
    carryOnLimit: '21.6 x 15.7 x 9 in（55 x 40 x 23 cm）',
    checkedLimit: '三边之和 62 线性英寸（158 cm），Economy Classic 欧洲线 44 lb（20 kg）/ 长途线 50 lb（23 kg）（Light：0）',
    carryOnWeightLimit: '经济舱合并限重 17.6 lb（8 kg）（商务舱 35.2 lb / 16 kg；Economy Zero 不含头顶行李）',
    checkedWeightLimit: 'Economy Light/Zero：0；Classic 与 Flex：1 x 44 lb（20 kg）欧洲 / 50 lb（23 kg）长途；商务舱：2 x 32 kg',
    notes: '法兰克福（FRA）休闲航司；Economy Light 含随身 + 个人物品（合并 8 kg）但不含免费托运，Classic 含 1 件托运。'
  }
};

interface ZhFeeText {
  feeNotes: string;
  usdEquivalentNote?: string;
  firstCheckedUsdNote?: string;
  secondCheckedUsdNote?: string;
}

const AIRLINE_FEES_ZH: Record<string, ZhFeeText> = {
  delta: {
    feeNotes: '美国国内 Main Cabin 与 Basic Economy：第 1 件 $45、第 2 件 $55；欧洲/亚洲/南美线 Main Cabin 免费含第 1 件托运行李。头等舱 / Delta One 免费含 2 件（上限 70 lb）。'
  },
  american: {
    feeNotes: '美国国内 Main Cabin 线上预付第 1 件 $45（机场 $50）、第 2 件 $55；跨大西洋/跨太平洋/南美线 Main Cabin 免第 1 件。商务与头等舱免费含 2–3 件（上限 70 lb）。'
  },
  united: {
    feeNotes: '美国国内 Main Cabin 预付第 1 件 $45（机场 $50）、第 2 件 $55；欧洲/亚洲/南美长途经济舱免第 1 件。Basic Economy 在北美/阳光线不含头顶随身行李（登机口托运 $75），长途跨洋线包含。'
  },
  southwest: {
    feeNotes: 'Basic / Choice / Choice Preferred 第 1 件托运 $45、第 2 件 $55（第 3 件+ $150）。Choice Extra、A-List Preferred、Rapid Rewards 持卡人及现役军人可获减免。随身行李与个人物品继续免费。'
  },
  jetblue: {
    feeNotes: '美洲线 Blue、Blue Extra 与 Blue Basic 实行淡旺季浮动定价（预付第 1 件约 $50–$55、第 2 件约 $70–$85）。跨大西洋航班所有票价均免第 1 件托运（第 2 件淡季 $109）。Blue Plus 免 1 件；Mint 商务舱免 2 件（70 lb）。'
  },
  alaska: {
    feeNotes: '北美 Saver / Main Cabin 通常第 1 件 $35、第 2 件 $45（随航线与季节可能浮动至 $35–$45 / $45–$55）。提供 20 分钟行李送达保障；头等舱免费含 2 件（70 lb）。'
  },
  hawaiian: {
    feeNotes: '美国本土–夏威夷 Main Cabin 第 1 件 $45、第 2 件 $55（岛际航班 $30 / $40；跨太平洋亚洲/大洋洲航线免 2 件）。随身行李限重 25 lb（11.5 kg）；头等舱免费含 2 件（70 lb）。'
  },
  spirit: {
    feeNotes: '已归档历史政策 — Spirit Airlines 已于 2026 年 5 月 2 日停飞。历史参考：标准随身行李约 $45–$60；托运上限严格为 40 lb（41–50 lb +$79；51–70 lb +$125）。'
  },
  frontier: {
    feeNotes: '超低成本航司动态定价（依航线及购票时间而异）：随身行李约 $49–$60+；托运行李限重严格为 40 lb（41–50 lb +$75+；51–100 lb +$100）。18 x 14 x 8 in 个人物品免费。'
  },
  allegiant: {
    feeNotes: '超低成本航司动态定价：头顶随身行李（线上约 $35+）与托运行李均需付费。标准托运限重 50 lb（23 kg）/ 80 线性英寸；超重另加收费用。'
  },
  suncountry: {
    feeNotes: '低成本航司动态定价：头顶随身行李（上限 35 lb）线上约 $30–$40+；第 1 件托运行李（上限 50 lb）线上约 $35–$45+。超重 51–60 lb +$60；61–70 lb +$100。'
  },
  aircanada: {
    usdEquivalentNote: '约 ~$33 USD（Standard/Basic 首件）/ ~$44 USD（第 2 件）',
    firstCheckedUsdNote: '约 ~$33 USD（Basic/Standard CAD $45；Flex+ $0）',
    secondCheckedUsdNote: '约 ~$44 USD（CAD $60）',
    feeNotes: '北美与阳光航线：Economy Basic 与 Standard 托运第 1 件 CAD $45 / 第 2 件 CAD $60（Flex+ 免首件；北美/阳光 Basic 仅限个人物品，登机口托运 CAD $65）。跨大西洋、跨太平洋及南美线：Standard 免费含第 1 件（第 2 件 CAD $120），Basic 免费含随身行李（托运首件 CAD $90 / 第 2 件 CAD $120）。豪华经济舱与商务舱含 2 件（70 lb / 32 kg）。'
  },
  westjet: {
    usdEquivalentNote: '约 ~$30 USD（Econo 预付首件）/ ~$44 USD（第 2 件）',
    firstCheckedUsdNote: '约 ~$30 USD（北美 Econo 预付 CAD $40；EconoFlex 与亚洲线 $0）',
    secondCheckedUsdNote: '约 ~$44 USD（北美 CAD $60 / 欧洲与亚洲 CAD $110）',
    feeNotes: '加/美/阳光航线：Econo 线上预付第 1 件约 CAD $40 / 第 2 件 CAD $60；UltraBasic 不含随身行李（托运 CAD $50 / $75）。跨大西洋欧洲线：UltraBasic 含随身行李（托运 CAD $80 / $110），Econo 预付首件 CAD $45。跨太平洋亚洲线：Econo 免费含第 1 件（第 2 件 CAD $110）。'
  },
  porter: {
    usdEquivalentNote: '约 ~$26 USD（第 1 件）/ ~$37 USD（第 2 件）',
    feeNotes: '北美与阳光航线：PorterClassic Standard 含免费随身行李及托运 CAD $35 / $50；Basic 不含随身行李（仅限个人物品）；Flexible/Freedom 免第 1 件；PorterReserve 免 2 件。跨大西洋航线：Basic 含随身行李（首件托运 CAD $85 / €60 · 第 2 件 CAD $100），Standard 免费含第 1 件托运（第 2 件 CAD $100）。'
  },
  airtransat: {
    usdEquivalentNote: '约 ~$30 USD（第 1 件）/ ~$41 USD（第 2 件）',
    feeNotes: '加/美/阳光航线：Eco Budget 不含随身与托运行李（托运线上约 CAD $40 / $55；机场加/美 CAD $62.50 / 南方 CAD $55）；Eco Standard 含随身行李（托运 CAD $40 / $55）；Eco Flex 免第 1 件。欧洲、秘鲁与巴西航线：Eco Standard/Flex 免 1 件托运 + 随身；Eco Budget 含随身行李（托运第 1 件 CAD $100 / 第 2 件 CAD $145，起飞前 <24h 或机场）。'
  },
  flair: {
    usdEquivalentNote: '约 ~$29 USD（随身行李）/ ~$36 USD（第 1 件托运）',
    feeNotes: '加拿大超低成本动态定价：Bare Fare 仅包含 1 件免费个人物品（7 kg）。头顶随身行李（10 kg）线上起步约 CAD $29–$49（机场更贵）；托运行李线上约 CAD $49–$69+。'
  },
  britishairways: {
    firstCheckedUsdNote: 'Economy Standard 已含（仅手提 Basic 票价约 £35 / ~$45 USD）',
    secondCheckedUsdNote: '约 ~$85 USD（第 2 件托运）',
    feeNotes: 'Economy Standard 与 World Traveller Plus 免费包含 1–2 件托运行李（50 lb / 23 kg）。仅手提票价（Basic）线上欧洲航线收费约 £35，长途航线约 £60（~$75 USD）。'
  },
  airfrance_klm: {
    firstCheckedUsdNote: 'Standard / Classic 已含（Light 票价欧洲 €30 / 跨大西洋 €70）',
    secondCheckedUsdNote: '约 ~$82 USD（欧洲 €75 / 长途 €100）',
    feeNotes: 'Standard 经济舱免费含 1 件托运行李（23 kg）。无免费托运的“Light”票价线上欧洲航线 €30，跨大西洋及长途航线 €70（~$75 USD）。'
  },
  lufthansa: {
    firstCheckedUsdNote: 'Classic / Flex 已含（Light 票价欧洲 €30 / 跨大西洋 €65）',
    secondCheckedUsdNote: '约 ~$87 USD（第 2 件托运）',
    feeNotes: 'Economy Classic 与 Flex 免费含 1 件托运行李（23 kg）。Economy Light 线上欧洲航线 €30，跨大西洋/长途航线 €65（~$75 USD）。'
  },
  ryanair: {
    usdEquivalentNote: '约 ~$16 USD（随身行李）/ ~$27 USD（第 1 件托运）',
    feeNotes: '超低成本航司：普通标准票仅免费含座椅下方小包。“Priority & 2 Cabin Bags”（加配 10 kg 头顶行李箱）约 €15–€25。10 kg 托运行李约 €20–€25；20 kg 约 €30–€45。'
  },
  easyjet: {
    usdEquivalentNote: '约 ~$20 USD（大件客舱包）/ ~$39 USD（第 1 件托运）',
    feeNotes: 'Basic 票价仅含座椅下方小包。大件头顶客舱包收费约 £15–£25。15 kg 托运线上 £20–£30；23 kg 线上 £30–£40。'
  },
  turkish: {
    feeNotes: '往返美洲的国际航班经济舱免费包含 2 件托运行李（每件上限 23 kg）。区域短途 EcoFly 票价托运约 $30–$50 不等。'
  },
  iberia: {
    firstCheckedUsdNote: 'Standard / Optimal 已含（Basic 无捆绑 €25 / ~$27 USD）',
    secondCheckedUsdNote: '约 ~$49 USD（第 2 件托运）',
    feeNotes: 'Standard 票价免费含 1 件 23 kg 托运行李。无捆绑“Basic”票价线上欧洲 €25–€35，美洲/亚洲长途 €105+。免费含随身行李与个人物品。'
  },
  sas: {
    firstCheckedUsdNote: 'SAS Go / Standard 已含（Light 欧洲 €30+ / 跨大西洋 €109）',
    secondCheckedUsdNote: '约 ~$65 USD（欧洲 €60 / 跨大西洋 €109）',
    feeNotes: 'SAS Go / Smart 免费含 1 件 23 kg 托运行李 + 8 kg 随身行李。欧洲 SAS Go Light 仅限座椅下方小包（托运 €30+）；美加及亚洲航线 Go Light 含 8 kg 随身行李，托运每件 €109（$125 USD）。'
  },
  virgin: {
    firstCheckedUsdNote: 'Economy Classic / Delight 已含（Economy Light 约 £80 / ~$100 USD）',
    secondCheckedUsdNote: '约 ~$85 USD（第 2 件托运）',
    feeNotes: 'Economy Classic 与 Delight 免费含 1 件 23 kg（50 lb）托运行李。不含托运的 Economy Light 加购首件托运约 £80 / $100 USD（视航线而定）。'
  },
  ita: {
    firstCheckedUsdNote: 'Classic Economy 已含（Light 票价 €30–€60+ 视航线）',
    secondCheckedUsdNote: '约 ~$65 USD（第 2 件托运）',
    feeNotes: 'Classic Economy 免费含 1 件 23 kg 行李。Light 票价不含免费托运（欧洲线上 €30；北美/长途约 €100 / $120 USD）。豪华经济舱含 2 x 23 kg；商务舱含 2 x 32 kg。'
  },
  tap: {
    firstCheckedUsdNote: 'Classic / Plus 已含（Discount 欧洲 €30+ / 北美 €130+）',
    secondCheckedUsdNote: '约 ~$60 USD（第 2 件托运）',
    feeNotes: 'Basic / Classic 免费含 1 件托运行李；Discount 票价线上欧洲 €30+（跨大西洋及机场柜台/超重最高约 €130 / $160 USD）。经济舱随身行李上限 10 kg（22 lb）+ 个人物品 2 kg。'
  },
  finnair: {
    firstCheckedUsdNote: 'Classic / Flex 已含（Light 欧洲 €30 / 跨大西洋 €90）',
    secondCheckedUsdNote: '约 ~$65 USD（欧洲 €60 / 跨大西洋 €105）',
    feeNotes: 'Classic / Flex 含 1 件 23 kg 托运行李（日本航线含 2 件）。Superlight / Light 线上欧洲 €30，前往北美首件 €90（$90 USD）/ 第 2 件 €105（$110 USD）。'
  },
  wizzair: {
    usdEquivalentNote: '约 ~$20 USD（随身行李）/ ~$27 USD（第 1 件托运）',
    feeNotes: '超低成本航司：仅免费含 1 件个人物品（40 x 30 x 20 cm）。WIZZ Priority（头顶行李箱）€15–€25。10 kg 托运 €20–€30；20 kg 线上 €30–€50。'
  },
  singapore: {
    feeNotes: '全服务航司慷慨额度：往返美国及加拿大航线免费包含 2 件托运行李，每件上限 23 kg（50 lb）。第 3 件起约 $150–$200。'
  },
  ana: {
    feeNotes: '国际经济舱免费包含 2 件托运行李，每件上限 23 kg（50 lb）。豪华经济舱含 2 件；商务舱含 2 件最高 32 kg（70 lb）。'
  },
  jal: {
    feeNotes: '国际经济舱与豪华经济舱免费包含 2 件托运行李，每件上限 23 kg（50 lb）。商务舱免费含 3 件（每件 32 kg）。'
  },
  cathay: {
    feeNotes: '美洲航线免费包含 2 件托运行李，每件上限 23 kg（50 lb）。非美洲航线实行计重制（经济舱总重 30 kg）。'
  },
  koreanair: {
    feeNotes: '往返美洲跨太平洋航线免费包含 2 件托运行李，每件上限 23 kg。Prestige 商务舱含 2 件最高 32 kg（70 lb）。'
  },
  eva: {
    feeNotes: '往返北美长途航线免费包含 2 件托运行李，每件上限 23 kg。豪华经济舱含 2 件 28 kg；皇玺桂冠舱含 2 件 32 kg。'
  },
  emirates: {
    feeNotes: '计件制航线（往返美洲）：免费 2 件托运行李，每件上限 23 kg。计重制航线：总免费额度 25–35 kg。'
  },
  qantas: {
    usdEquivalentNote: '美洲航线含 2 件免费托运',
    feeNotes: '往返美国与加拿大的跨太平洋航线免费含 2 件 23 kg（50 lb）托运行李。澳大利亚国内及跨塔斯曼线含 1 件免费（23 kg）。'
  },
  qatar: {
    feeNotes: '往返美洲航班免费含 2 件 23 kg（50 lb）托运行李。其余航线享宽松的 25–35 kg 计重制额度。'
  },
  etihad: {
    feeNotes: '往返美国与加拿大航线免费含 2 件 23 kg 托运行李。商务舱含 2 件最高 32 kg（70 lb）。'
  },
  airindia: {
    feeNotes: '美加往返印度的直飞及国际航班免费含 2 件 23 kg 托运行李。商务舱含 2 件最高 32 kg。'
  },
  asiana: {
    feeNotes: '往返美洲的经济舱航班免费含 2 件 23 kg 托运行李。商务舱免费含 2 件最高 32 kg。'
  },
  vietnam: {
    feeNotes: '长途及美洲线 Economy Standard 免费含 2 件 23 kg 托运行李。国内/区域 Economy Lite 收费 $25–$50。'
  },
  ethiopian: {
    feeNotes: '北美计件制航线经济舱免费含 2 件 23 kg（50 lb）托运行李。Cloud Nine 商务舱含 2–3 件最高 32 kg（70 lb）。加购额外行李约 $200–$250。'
  },
  aerlingus: {
    usdEquivalentNote: '跨大西洋 Smart/Flex 首件免费 / Saver 或第 2 件约 €75 (~$82 USD)',
    firstCheckedUsdNote: '跨大西洋 Smart/Flex 首件免费（Saver 收费 €75）',
    secondCheckedUsdNote: '约 ~$82 USD（第 2 件托运 €75）',
    feeNotes: '跨大西洋 Smart 与 Flex 免费含 1 件 23 kg 托运及 1 件 10 kg 随身行李。跨大西洋 Saver 首件托运 €75（~$82 USD，10 kg 随身行李仍免费）；欧洲区内 Saver 携带 10 kg 随身行李线上 €9.99（登机口 €35）。'
  },
  lot: {
    usdEquivalentNote: '长途线含首件免费 / 第 2 件约 €70 (~$76 USD)',
    firstCheckedUsdNote: '长途线（含 Saver）及欧洲 Standard 首件免费（欧洲 Saver €20 起）',
    secondCheckedUsdNote: '约 ~$76 USD（第 2 件托运 €70）',
    feeNotes: '北美与亚洲长途航班 Standard、Flex 与 Saver 均免 1 件 23 kg 托运 + 8 kg 随身行李。欧洲区内 Economy Saver 不含免费托运（线上约 €20+ 起）。商务舱含 2 x 32 kg。'
  },
  icelandair: {
    feeNotes: 'Economy Standard 与 Flex 免费含 1 件 23 kg 托运行李。Economy Light 不含免费托运（线上 $60 / 常规 $70），但所有票价均免费包含 1 件 10 kg（22 lb）随身行李。'
  },
  philippineairlines: {
    feeNotes: '美国与加拿大航线免费含 2 件托运行李（Supersaver/Saver 23 kg；Value/Flex 25 kg）+ 严格 7 kg 客舱限重。24–32 kg 超重费约 $200 USD。'
  },
  aeromexico: {
    feeNotes: '美加–墨西哥 Economy Basic 与 Classic 第 1 件 $45、第 2 件 $75（AM Plus 及欧亚/南美长途含 1 件免费）。随身 + 个人物品合并限重：Basic 10 kg，Classic/AM Plus 15 kg。'
  },
  copa: {
    feeNotes: 'Economy Classic 免费含 1 件 23 kg 托运行李；Economy Full 含 2 件免费。Economy Basic 首件 $40 / 第 2 件 $60。所有票价均免费含 10 kg 随身行李。'
  },
  latam: {
    feeNotes: '美加–南美 Standard 与 Full 免费含 1 件 23 kg 托运行李。Basic 票不含头顶行李（仅限个人物品）；Light 首件托运约 $70。'
  },
  avianca: {
    feeNotes: '北美–南美 Classic 与 Flex 免费含 1 件 23 kg 托运及 10 kg 随身行李。Basic 与 Light 仅免费含 1 件座椅下方小包；线上加购托运约 $45–$65。'
  },
  airchina: {
    feeNotes: '北美计件制经济舱一般免费含 1–2 件 23 kg 托运行李。经济舱随身行李严格限重 5 kg（11 lb）；商务/头等舱可带 2 x 8 kg 随身 + 2 x 32 kg 托运。'
  },
  chinasouthern: {
    feeNotes: '北美经济舱 Standard 与 Flex 免费含 2 件 23 kg 托运行李（Saver 1 件；Light 0 件）+ 8 kg（17.6 lb）随身行李。24–32 kg 超重费约 $170 USD。'
  },
  chinaeastern: {
    feeNotes: '北美经济舱 Standard 与 Flex 免费含 1–2 件 23 kg 托运行李 + 8 kg 随身行李；Basic Economy 不含免费托运（机场收费约 $145–$160）。'
  },
  chinaairlines: {
    feeNotes: '美、加及欧洲经济舱 Basic / Standard / Flex 免费含 2 件 23 kg 托运行李（Discount 1 件）+ 严格 7 kg（15.4 lb）随身限重。商务舱含 2 x 32 kg。'
  },
  indigo: {
    usdEquivalentNote: '首件 ₹0 INR（15–30 kg 计重）/ 预付增重约 ₹1,800 (~$22 USD)',
    firstCheckedUsdNote: '首件免费（印度国内 Saver 15 kg / 国际 20–30 kg）',
    secondCheckedUsdNote: '约 ~$22 USD（₹1,800 预付增重/额外件）',
    feeNotes: '计重制航司：印度国内 Saver / Flexi 免费含 15 kg 托运（Super 6E 25 kg；Lite 0 kg）；国际航线含 20–30 kg。超重按 ₹500–₹600/kg 计费（约 ₹3,000 每 5 kg）。'
  },
  airasia: {
    usdEquivalentNote: '约 ~$31 USD（预购 20 kg 档位）/ ~$62 USD（加购重量）',
    firstCheckedUsdNote: '约 ~$31 USD（国际线预购 20 kg 约 RM 140；Low Fare 不含托运）',
    secondCheckedUsdNote: '约 ~$62 USD（额外预购行李/重量约 RM 280）',
    feeNotes: 'Low Fare 仅含 7 kg 合并随身行李与个人物品，不含免费托运（国际线预购 20 kg 约 RM 140 起，国内约 RM 45–60；Value Pack 含 20 kg）。机场超重按公斤计费。'
  },
  thaiairways: {
    feeNotes: 'Economy Saver / Standard 在区域及欧洲–泰国线免费含 23 kg（50 lb）计重额度，往返美加线免费含 2 x 23 kg。Flexi 含 30–35 kg；Royal Silk 商务舱含 2 x 32 kg。'
  },
  malaysiaairlines: {
    feeNotes: '国际线计重制：Economy Lite 含 10 kg、Basic 含 20–25 kg、Flex 含 35 kg（商务舱 40 kg；美洲航线计件制 2 x 23 kg）。国际额外分区行李费约 $280 USD；每 5 kg 超重约 $83 USD 起。'
  },
  egyptair: {
    feeNotes: '干线经济舱免费含 1 件 23 kg 托运行李（北美/跨大西洋航线免费含 2 x 23 kg）+ 8 kg 随身行李。额外加件欧洲约 $135 USD / 北美约 $200 USD；24–32 kg 超重欧洲 +$75 / 北美 +$100 USD。'
  },
  royalairmaroc: {
    usdEquivalentNote: 'Classic 首件免费（北美免费 2 件）/ 欧洲第 2 件约 ~$109 USD',
    firstCheckedUsdNote: 'Economy Classic 首件免费（Essential：欧洲线上 €66 / 长途 €150）',
    secondCheckedUsdNote: '约 ~$109 USD（欧洲 €100 / 长途 €150）',
    feeNotes: 'Economy Classic 免费含 1 件 23 kg 托运（北美/跨大西洋含 2 x 23 kg）+ 10 kg 随身行李。Economy Essential 不含托运（欧洲线上 €66 / 机场 €100；长途 €150）。24–32 kg 超重 +€75。'
  },
  saudia: {
    feeNotes: 'Guest Standard 与 Flex 免费含 1–2 件 23 kg 托运（美加航线 2 x 23 kg）+ 7 kg 随身行李。部分特惠 Guest Basic 不含托运（预购额外件约 $90 USD；商务舱含 2 x 32 kg）。'
  },
  airnewzealand: {
    usdEquivalentNote: 'Seat+Bag / Standard 首件免费 / 国际第 2 件约 ~$93 USD',
    firstCheckedUsdNote: 'Seat+Bag 与 Standard 首件免费（Seat 仅随身票首件 CA$70）',
    secondCheckedUsdNote: '约 ~$93 USD（加拿大–新西兰/澳洲第 2 件 CA$125）',
    feeNotes: '加拿大/跨太平洋 Seat+Bag 与 Economy Standard 免费含 1 件 23 kg 托运 + 7 kg 随身行李（Seat 仅手提票首件托运 CA$70）。第 2 件线上 CA$125；24–32 kg 超重 +CA$125。'
  },
  virginaustralia: {
    usdEquivalentNote: 'Choice / Flex 首件免费 / 第 2 件约 ~$36 USD',
    firstCheckedUsdNote: 'Choice 与 Flex 首件免费（Lite 票：预付 AUD $55）',
    secondCheckedUsdNote: '约 ~$36 USD（国内预付 AUD $55 / 机场 AUD $110+）',
    feeNotes: 'Economy Choice 与 Flex 免费含 1 件 23 kg 托运 + 8 kg 随身行李。Economy Lite 不含托运（澳洲国内预付 AUD $55，机场更贵）。24–32 kg 超重国内 +AUD $65 / 国际 +AUD $110。'
  },
  cebupacific: {
    usdEquivalentNote: '约 ~$13 USD（国内预购 20 kg）/ ~$26 USD（额外 20 kg）',
    firstCheckedUsdNote: '约 ~$13 USD（国内预购 20 kg ₱770 起 / 国际约 ₱2,500；GO Basic 为 0）',
    secondCheckedUsdNote: '约 ~$26 USD（额外预购重量/件约 ₱1,540）',
    feeNotes: 'GO Basic 含 10 kg 合并随身与个人物品，不含免费托运（菲律宾国内预购 20 kg ₱770 起，国际约 ₱2,500+）。GO Easy 与 GO Flexi 含 20 kg 托运。'
  },
  norwegian: {
    usdEquivalentNote: '约 ~$14 USD（头顶随身箱）/ ~$23 USD（LowFare 首件托运）',
    firstCheckedUsdNote: '约 ~$23 USD（LowFare 线上 23 kg €21 起；LowFare+ 与 Flex €0）',
    secondCheckedUsdNote: '约 ~$35 USD（线上 23 kg €32 起；Flex €0）',
    feeNotes: 'LowFare 仅含座椅下方小包（40 x 30 x 20 cm）；加购头顶行李线上约 €13 起，首件 23 kg 托运线上约 €21 起。LowFare+ 含随身箱 + 1 x 23 kg；Flex 含 2 x 23 kg。'
  },
  brussels: {
    usdEquivalentNote: 'Classic / Flex 首件免费 / 第 2 件约 ~$87 USD',
    firstCheckedUsdNote: 'Classic 与 Flex 首件免费（Light/Basic：欧洲线上 €35 / 长途 €70）',
    secondCheckedUsdNote: '约 ~$87 USD（第 2 件托运 €80）',
    feeNotes: 'Economy Classic 与 Flex 免费含 1 件 23 kg 托运 + 8 kg 随身行李。Economy Light 不含托运（欧洲线上 €35 / 长途 €70）；欧洲 Basic 也不含头顶随身行李（登机口罚款 €60）。'
  },
  aegean: {
    usdEquivalentNote: '约 ~$33 USD（Flex/Light 线上首件）/ ~$65 USD（第 2 件）',
    firstCheckedUsdNote: '约 ~$33 USD（Flex/Light 线上 €30 起；ComfortFlex €0）',
    secondCheckedUsdNote: '约 ~$65 USD（加购 23 kg 托运 €60）',
    feeNotes: 'Flex 含 1 件 8 kg 头顶随身行李 + 1 件个人物品（0 免费托运，线上均值 €30+）。Light 客舱仅可带 1 件总行李（头顶或座椅下方二选一）。ComfortFlex 免 1 件 23 kg；商务舱含 2 x 32 kg。'
  },
  pegasus: {
    usdEquivalentNote: '约 ~$16 USD（Light 国际预购 20 kg）/ ~$55 USD 登机口随身罚款',
    firstCheckedUsdNote: '约 ~$16 USD（Light 国际预购 20 kg €15 起；Saver / Saver+ €0）',
    secondCheckedUsdNote: '约 ~$38 USD（额外托运额度 €35 起）',
    feeNotes: 'Light 仅含 40 x 30 x 15 cm（3 kg）座椅下方小包（未购买头顶随身额度至登机口罚 €50）。Saver、Saver Plus 与 Comfort Flex 含 20 kg 国际托运 + 8 kg 头顶随身行李。'
  },
  flydubai: {
    usdEquivalentNote: 'Value / Flex 首件免费（20–30 kg）/ 额外重量约 ~$54 USD',
    firstCheckedUsdNote: 'Value（20 kg）与 Flex（30 kg）已含；Lite 不含托运（约 AED 200 起）',
    secondCheckedUsdNote: '约 ~$54 USD（预购额外行李/重量约 AED 200）',
    feeNotes: '计重制航司：Value 含 20 kg（部分航线 30 kg）、Flex 含 30 kg 免费托运 + 7 kg 合并随身行李。Lite 仅含 7 kg 随身（托运预购约 AED 200 起）。商务舱含 40 kg。'
  },
  airarabia: {
    usdEquivalentNote: '约 ~$27 USD（Basic 预购 20 kg）/ ~$54 USD（加购重量）',
    firstCheckedUsdNote: '约 ~$27 USD（Basic 20 kg 档位 AED 100 起；Value/Ultimate AED 0）',
    secondCheckedUsdNote: '约 ~$54 USD（额外预购 20 kg 约 AED 200）',
    feeNotes: 'Basic 含 10 kg 合并客舱行李（7 kg 头顶 + 3 kg 座椅下方），不含免费托运（20 kg 加购约 AED 100+）。Value 含 20 kg；Ultimate 含 30–40 kg。'
  },
  gulfair: {
    feeNotes: 'Economy Light 免费含 1 件 23 kg 托运 + 6 kg 紧凑型随身行李（45 x 40 x 30 cm）；Economy Smart 与 Flex 免费含 2 件 23 kg。加购额外件预付 $130 USD（机场 $165）；Falcon Gold 商务舱含 2 x 32 kg。'
  },
  zipair: {
    feeNotes: 'Standard 仅免费含 7 kg 合并客舱行李（40 x 25 x 20 cm + 35 x 25 x 20 cm；线上可升级至 15 kg）。单件上限 30 kg（66 lb）托运区域线约 $38 USD 起 / 跨太平洋线约 $60+ USD 起；Value 套餐含 1 件 30 kg。'
  },
  jetstar: {
    usdEquivalentNote: '约 ~$20 USD（Starter 澳洲国内 15 kg）/ ~$40 USD 加购档位',
    firstCheckedUsdNote: '约 ~$20 USD（Starter 预购 AUD $30 起；Plus / Max AUD $0）',
    secondCheckedUsdNote: '约 ~$40 USD（加购重量/件 AUD $60）',
    feeNotes: 'Starter 仅含严格的 7 kg 合并随身行李（0 免费托运；澳洲国内 15–20 kg 线上 AUD $30 起，机场更贵）。Starter Plus 含 20 kg；Starter Max 与商务舱含 30 kg。'
  },
  vueling: {
    usdEquivalentNote: '约 ~$27 USD（头顶随身箱）/ ~$33 USD（Fly Light 首件托运）',
    firstCheckedUsdNote: '约 ~$33 USD（Fly Light/Optima 线上 20 kg 均值 €30；Fly Grande €0）',
    secondCheckedUsdNote: '约 ~$49 USD（额外托运 €45）',
    feeNotes: 'Fly Light 仅含 40 x 30 x 20 cm 座椅下方小包（10 kg 头顶箱 €10–€59 / 均值约 €25；20 kg 托运 €14–€96 / 均值约 €30）。Optima 含随身或托运；Fly Grande 两者皆含。'
  },
  condor: {
    usdEquivalentNote: 'Classic / Flex 首件免费 / 第 2 件约 ~$109 USD',
    firstCheckedUsdNote: 'Economy Classic 与 Flex 首件免费（Light：欧洲 €75 / 长途 €100）',
    secondCheckedUsdNote: '约 ~$109 USD（第 2 件托运 €100）',
    feeNotes: 'Economy Classic 与 Flex 免费含 1 件托运（欧洲 20 kg / 长途 23 kg）+ 8 kg 合并客舱行李。Economy Light 含随身与个人物品但不含免费托运（欧洲 €75 / 长途 €100）。商务舱含 2 x 32 kg。'
  }
};

export function localizeAirlineLimitsZh(limits: BaggageLimitInfo): BaggageLimitInfo {
  const zh = AIRLINE_LIMITS_ZH[limits.id];
  if (!zh) return limits;
  return {
    ...limits,
    personalLimit: zh.personalLimit,
    carryOnLimit: zh.carryOnLimit,
    checkedLimit: zh.checkedLimit,
    carryOnWeightLimit: zh.carryOnWeightLimit ?? limits.carryOnWeightLimit,
    checkedWeightLimit: zh.checkedWeightLimit ?? limits.checkedWeightLimit,
    notes: zh.notes ?? limits.notes
  };
}

export function localizeAirlineFeeDataZh(fee: AirlineFeeData): AirlineFeeData {
  const zh = AIRLINE_FEES_ZH[fee.airlineId];
  return {
    ...fee,
    feeNotes: zh?.feeNotes ?? fee.feeNotes,
    usdEquivalentNote: zh?.usdEquivalentNote ?? fee.usdEquivalentNote,
    firstCheckedUsdNote: zh?.firstCheckedUsdNote ?? fee.firstCheckedUsdNote,
    secondCheckedUsdNote: zh?.secondCheckedUsdNote ?? fee.secondCheckedUsdNote,
    lastVerified: formatVerifiedDateZh(fee.lastVerified)
  };
}

export function getLocalizedAirlineGuideZh(guide: AirlineGuideItem): AirlineGuideItem {
  const zhMeta = ZH_GUIDE_META[guide.id];
  const localizedLimits = localizeAirlineLimitsZh(guide.limits);
  const localizedFees = localizeAirlineFeeDataZh(guide.fees);

  if (!zhMeta) {
    return {
      ...guide,
      limits: localizedLimits,
      fees: localizedFees
    };
  }

  let metaDescription = zhMeta.metaDescription;
  if (!metaDescription) {
    if (guide.id === 'spirit') {
      metaDescription =
        '已归档 Spirit Airlines 行李参考（2026 年 5 月 2 日停飞）：个人物品 18 x 14 x 8 in，托运上限 40 lb 及历史 $45 USD 费用。';
    } else if (guide.id === 'britishairways') {
      metaDescription =
        'British Airways 行李额度与费用：随身 22 x 18 x 10 in、托运 50 lb（23 kg）Economy Standard 免费 ($0)（欧洲仅手提 Basic ~£35）。';
    } else {
      const dimMatch = localizedLimits.carryOnLimit.match(/\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*(?:in|cm)/i);
      const shortDim = dimMatch ? dimMatch[0].trim() : localizedLimits.carryOnLimit.split(',')[0].split('（')[0].trim();
      const firstBag = formatAirlineFeeZh(localizedFees.firstCheckedFee, localizedFees.currencySymbol, localizedFees.currency);
      const primaryCtx = getBaselineFirstBagContext(guide.id, 'zh-Hans')
        .replace(/（[^）]*）/g, '')
        .replace(/\s*·\s*/g, ' · ')
        .trim();
      const fullCandidate = `${guide.name} 行李指南：随身 ${shortDim}，首件托运 ${firstBag}（${primaryCtx}），含限重与费用计算器。`;
      if (fullCandidate.length <= 155) {
        metaDescription = fullCandidate;
      } else {
        metaDescription = `${guide.name} 行李指南：随身 ${shortDim}，首件托运 ${firstBag}。核对 2026 行李额度、限重与费用。`;
      }
    }
  }

  return {
    ...guide,
    countryLabel: zhMeta.countryLabel,
    title: zhMeta.title,
    h1: zhMeta.h1,
    keywords: zhMeta.keywords,
    metaDescription,
    limits: localizedLimits,
    fees: localizedFees
  };
}

export function buildAirlineDirectSummaryZh(guide: AirlineGuideItem): string {
  const { id, name, limits, fees } = guide;

  if (id === 'spirit') {
    return `已归档历史政策：Spirit Airlines 已于 2026 年 5 月 2 日停止全部航班运营。以下数据仅作为历史参考保留：停飞前，Spirit 免费允许 1 件座椅下方个人物品（${limits.personalLimit.split(' — ')[0].trim()}），头顶随身行李约收 $45–$60（${limits.carryOnLimit.split(' — ')[0].trim()}），并严格执行 40 lb（18.1 kg）托运限重（第 1 件 ${formatAirlineFeeZh(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} / 第 2 件 ${formatAirlineFeeZh(fees.secondCheckedFee, fees.currencySymbol, fees.currency)}）。`;
  }

  if (id === 'flair') {
    return `Flair Airlines 行李额度包含 1 件免费座椅下方个人物品（限重 15.5 lb / 7 kg，尺寸不超过 17 x 13 x 6 in / 43 x 33 x 15 cm）。头顶随身行李（21.5 x 15.5 x 9 in / 55 x 40 x 23 cm，限重 22 lb / 10 kg）在加拿大、美国及阳光航线 Bare Fare 票价上线上起价 ${formatAirlineFeeZh(fees.carryOnFee, fees.currencySymbol, fees.currency)}（Flair Bundle 套餐已含）。第 1 件托运行李（限重 50 lb / 23 kg，62 线性英寸 / 158 cm）线上起步 ${formatAirlineFeeZh(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} — ${getBaselineFirstBagContext('flair', 'zh-Hans')}；第 2 件 ${formatAirlineFeeZh(fees.secondCheckedFee, fees.currencySymbol, fees.currency)}；51–70 lb 超重 +${formatAirlineFeeZh(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)}。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'westjet') {
    return `WestJet 所有票价均免费含 1 件座椅下方个人物品，最大 ${limits.personalLimit.split(' — ')[0].trim()}。标准随身行李尺寸为 ${limits.carryOnLimit}，无固定数字限重（须能自行举放入头顶行李架；Econo+ 已含；UltraBasic 加/美/阳光航线不含，跨大西洋欧洲航线 UltraBasic 已含）。在 ${getBaselineFirstBagContext('westjet', 'zh-Hans')} 下，首件托运行李（50 lb / 23 kg）线上预付为 ${formatAirlineFeeZh(fees.firstCheckedFee, fees.currencySymbol, fees.currency)}（第 2 件 ${formatAirlineFeeZh(fees.secondCheckedFee, fees.currencySymbol, fees.currency)}；跨大西洋 Econo CAD $45；UltraBasic 加/美/阳光线 CAD $50；51–70 lb 超重 +${formatAirlineFeeZh(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)}）。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'airtransat') {
    return `Air Transat 行李额度免费包含 1 件座椅下方个人物品（${limits.personalLimit.split(' — ')[0].trim()}）。随身行李尺寸上限为 ${limits.carryOnLimit}，无严格数字限重（须自行举放；所有航线 Eco Standard 与 Flex 及欧洲/秘鲁/巴西 Eco Budget 均含 — 加/美/阳光线 Eco Budget 不含）。在 ${getBaselineFirstBagContext('airtransat', 'zh-Hans')} 下，50 lb（23 kg）首件托运行李线上价为 ${formatAirlineFeeZh(fees.firstCheckedFee, fees.currencySymbol, fees.currency)}（第 2 件 ${formatAirlineFeeZh(fees.secondCheckedFee, fees.currencySymbol, fees.currency)}；51–70 lb 超重 +${formatAirlineFeeZh(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)}）；欧洲/秘鲁/巴西 Eco Standard 与 Eco Flex 均免首件托运。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'suncountry') {
    return `Sun Country Airlines 免费含 1 件座椅下方个人物品（${limits.personalLimit.split(' — ')[0].trim()}）。头顶随身行李（${limits.carryOnLimit.replace(' — 需另付费', '')}）在无捆绑基础票上线上约需加收 $30 USD 起。在 ${getBaselineFirstBagContext('suncountry', 'zh-Hans')} 下，第 1 件托运行李（50 lb / 23 kg）线上基准费用为 ${formatAirlineFeeZh(fees.firstCheckedFee, fees.currencySymbol, fees.currency)}（第 2 件 ${formatAirlineFeeZh(fees.secondCheckedFee, fees.currencySymbol, fees.currency)}；标准 51–70 lb 超重 +${formatAirlineFeeZh(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)}，其中 51–60 lb 线上约 $60 USD）。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'finnair') {
    return `Finnair 的 Economy Classic 与 Flex 票价免费包含 1 件托运行李（${limits.checkedLimit}，${limits.checkedWeightLimit}），商务舱免费含 2 件各 70 lb（32 kg）。客舱额度为 ${limits.carryOnLimit} 外加 1 件座椅下方个人物品（15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm），Superlight 与 Classic 票价客舱合并限重 17.6 lb（8 kg）（Superlight 除非额外付费加购，否则仅限座椅下方小包）。若票价不含托运（Superlight 或 Light），欧洲线线上首件 €30 起（北美跨大西洋线 €90；第 2 件欧洲 €60 / 跨大西洋 €100；51–70 lb 超重 +€60）。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'singapore') {
    return `Singapore Airlines 为经济舱旅客提供 1 件上限 15.4 lb（7 kg）的随身行李（${limits.carryOnLimit.split('，')[0].trim()}）外加 1 件个人物品（${limits.personalLimit.split(' — ')[0].trim()}）；托运行李在计重制航线享 25–30 kg（55–66 lb），往返美加计件制航线免费含 2 件各 23 kg（50 lb）。商务舱含 2 件 15.4 lb（7 kg）随身行李及 40 kg 托运（头等/套房 50 kg；计件制 2 件免费）。运动器材计入免费托运行李额度，超出按标准超额收费。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'porter') {
    return `Porter Airlines 随身行李尺寸上限为 ${limits.carryOnLimit}（所有票价免费含 1 件个人物品：17 x 13 x 6 in / 43 x 33 x 16 cm）。按 Porter Airlines 规则，PorterClassic Standard 与 PorterReserve 免费含头顶随身行李（约 20 lb / 9 kg，须自行举放），而 PorterClassic Basic 在加/美/阳光航线仅限携带座椅下方个人物品（加拿大–欧洲跨大西洋航线 Basic 票已含头顶随身行李）。在加/美航线上，50 lb（23 kg）托运行李线上首件 CAD $35、第 2 件 CAD $50；跨大西洋航班 PorterClassic Standard 免 1 件托运行李（Basic 首件 CAD $85 / €60；PorterReserve 免 2 件）。核查日期：${fees.lastVerified}。`;
  }

  if (id === 'turkish') {
    return `按照 Turkish Airlines 行李规定，随身行李经济舱为 1 件 17.6 lb（8 kg，21.6 x 15.7 x 9 in / 55 x 40 x 23 cm）、商务舱为 2 件 8 kg，外加 1 件限重 8.8 lb（4 kg）的个人物品（15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm）。往返美洲国际线经济舱免费含 2 件各 23 kg（50 lb）托运行李（商务舱 70 lb），区域短途 EcoFly 票不含免费托运。51–70 lb 超重行李加收 +$80 USD。核查日期：${fees.lastVerified}。`;
  }

  const weightText = limits.carryOnWeightLimit
    ? (/无(?:官方|固定|严格)?数字(?:限重|上限)/i.test(limits.carryOnWeightLimit)
        ? '不设固定数字限重（乘客须能独立将行李举放入头顶行李架）'
        : `随身限重为 ${limits.carryOnWeightLimit.split('；')[0].trim()}`)
    : '须能直接放入登机口测量框';
  const personalText = limits.personalLimit.split(' — ')[0].trim();
  const firstChecked = formatAirlineFeeZh(fees.firstCheckedFee, fees.currencySymbol, fees.currency);
  const firstBagContext = getBaselineFirstBagContext(id, 'zh-Hans');
  const overweightText = formatAirlineFeeZh(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency);
  const is40LbCheckedCap = /^40\s*lb/i.test(limits.checkedWeightLimit || '');
  const overweightRangeLabel = is40LbCheckedCap ? '41–70 lb（19–32 kg）' : '51–70 lb（24–32 kg）';
  const carryOnFeeNote = fees.carryOnFee > 0
    ? `无捆绑基础票携带头顶随身行李另收 ${formatAirlineFeeZh(fees.carryOnFee, fees.currencySymbol, fees.currency)}。`
    : '';

  return `${name} 允许随身行李尺寸不超过 ${limits.carryOnLimit}，且${weightText}。${carryOnFeeNote}每位旅客还可免费携带 1 件座椅下方个人物品：${personalText}。在 ${firstBagContext} 下，第 1 件托运行李基准费用为 ${firstChecked}，重量在 ${overweightRangeLabel} 的行李加收 ${overweightText} 超重费。核查日期：${fees.lastVerified}。`;
}

export function getLocalizedSplitBagUsdNotesZh(
  feeData: AirlineFeeData
): { firstBagNote: string; secondBagNote: string } {
  const split = getSplitBagUsdNotes(feeData);
  const routeFareContext = getBaselineFirstBagContext(feeData.airlineId, 'zh-Hans');

  if (feeData.airlineId === 'flair') {
    return {
      firstBagNote: `${routeFareContext} · 约 ~$36 USD（第 1 件）`,
      secondBagNote: '约 ~$50 USD（第 2 件）'
    };
  }

  const translateCommon = (txt: string) => {
    if (txt === 'Standard economy ticket') return '标准经济舱机票';
    if (txt === 'Online rate (airport desk fees may be higher)') return '线上预付参考价（机场柜台购买可能更高）';
    return txt.replace(/^approx\s*/i, '约 ');
  };

  const firstBagNote =
    split.firstBagNote && split.firstBagNote !== 'Standard economy ticket'
      ? `${routeFareContext} · ${translateCommon(split.firstBagNote)}`
      : routeFareContext;
  return {
    firstBagNote,
    secondBagNote: translateCommon(split.secondBagNote)
  };
}

export function translateCarryOnRestrictionNoticeZh(s?: string): string | undefined {
  if (!s) return s;
  return s
    .replace(/No overhead carry-on on North America\/Sun flights \(personal item only\)\. \$65 CAD gate-check fee\./i, '北美/阳光航线不含头顶随身行李（仅限个人物品）；若带至登机口须缴 CA$65 登机口托运费。')
    .replace(/No overhead carry-on allowed on Canada\/US\/Sun flights \(under-seat personal item only\)\./i, '加拿大/美国/阳光航线禁止携带头顶随身行李（仅限座椅下方个人物品）。')
    .replace(/No overhead carry-on allowed on Canada\/US flights \(under-seat personal item only\)\./i, '加拿大/美国航线禁止携带头顶随身行李（仅限座椅下方个人物品）。')
    .replace(/Overhead carry-on bag is not included \(personal under-seat item only\)\. \$35 CAD fee to check at gate\./i, '不含头顶随身行李（仅限座椅下方个人物品）；登机口托运费 CA$35。')
    .replace(/Eco Budget excludes overhead carry-on on Canada, US & Sun flights \(personal under-seat item only\)\./i, 'Eco Budget 在加拿大、美国及阳光航线不含头顶随身行李（仅限座椅下方个人物品）。')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$39 CAD\. Only a small personal item \(17 x 13 x 6 in\) is free\./i, '超低成本无捆绑票：头顶随身箱约 CA$39，仅 1 件小型个人物品（17 x 13 x 6 in）免费。')
    .replace(/Overhead carry-on roller NOT permitted on domestic US & North America flights \(personal under-seat item only; \$75 gate-handling fee if brought\)\./i, '美国国内及北美航线禁止携带头顶随身箱（仅限座椅下方个人物品；若带至登机口加收 $75 登机口处理费）。')
    .replace(/Overhead carry-on roller NOT permitted on domestic US flights \(personal under-seat item only; \$75 gate-handling fee if brought\)\./i, '美国国内航线禁止携带头顶随身箱（仅限座椅下方个人物品；若带至登机口加收 $75 登机口处理费）。')
    .replace(/ULCC unbundled: Carry-on roller requires a fee \(~\$45 USD\)\. Only a personal item \(18 x 14 x 8 in\) is free\./i, '超低成本无捆绑票：头顶随身箱需另外付费（约 $45 USD），仅个人物品（18 x 14 x 8 in）免费。')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$49 USD\. Only personal item \(18 x 14 x 8 in\) is free\./i, '超低成本无捆绑票：头顶随身箱约 $49 USD，仅个人物品（18 x 14 x 8 in）免费。')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$35 USD\. Only 1 personal item is free\./i, '超低成本无捆绑票：头顶随身箱约 $35 USD，仅 1 件个人物品免费。')
    .replace(/ULCC unbundled: Carry-on roller costs ~\$30 USD online\. Only 1 personal under-seat item is free\./i, '超低成本无捆绑票：头顶随身箱线上约 $30 USD，仅 1 件座椅下方个人物品免费。')
    .replace(/Small personal bag ONLY \(40 x 30 x 20 cm\)\. Overhead wheelie bag requires Priority fee \(€15–€25\)\./i, '仅限小型个人包袋（40 x 30 x 20 cm）；头顶拉杆箱需另购 Priority 优先权（€15–€25）。')
    .replace(/Small under-seat bag only \(45 x 36 x 20 cm\)\. Large overhead cabin bag requires a fee \(£15–£30\)\./i, '仅限座椅下方小包（45 x 36 x 20 cm）；大件头顶客舱包需付费（£15–£30）。')
    .replace(/Within Europe: Under-seat personal item only \(40 x 30 x 15 cm\)\. Overhead cabin bag requires paid add-on \(~€12–€35\+\) or SAS Go Smart\./i, '欧洲区内：仅限座椅下方个人物品（40 x 30 x 15 cm）；头顶行李需付费加购（约 €12–€35+）或购买 SAS Go Smart。')
    .replace(/Under-seat personal item only \(40 x 30 x 15 cm\)\. Overhead cabin bag requires paid add-on \(~€12–€35\+\) or SAS Go Standard\+\./i, '仅限座椅下方个人物品（40 x 30 x 15 cm）；头顶行李需付费加购（约 €12–€35+）或购买 SAS Go Standard+。')
    .replace(/Under-seat personal bag only \(40 x 30 x 15 cm\)\. Overhead roller requires Classic fare or extra fee\./i, '仅限座椅下方个人小包（40 x 30 x 15 cm）；头顶行李箱需 Classic 票价或另行付费。')
    .replace(/Small personal bag ONLY \(40 x 30 x 20 cm\)\. Overhead trolley bag requires Priority fee \(€15–€25\)\./i, '仅限小型个人包袋（40 x 30 x 20 cm）；头顶拉杆箱需另购 Priority 优先权（€15–€25）。')
    .replace(/Intra-Europe Saver allows under-seat personal item free; 10 kg overhead cabin bag costs €9\.99 online \(€35 at gate\)\./i, '欧洲区内 Saver 免费含座椅下方个人物品；10 kg 头顶行李线上 €9.99（登机口 €35）。')
    .replace(/LATAM Basic fares permit a free under-seat personal item only \(no overhead carry-on\)\./i, 'LATAM Basic 票价仅免费包含 1 件座椅下方个人物品（不含头顶随身行李）。')
    .replace(/Avianca Basic & Light fares include an under-seat personal item only \(overhead carry-on requires fee or Classic\+\)\./i, 'Avianca Basic 与 Light 票价仅含座椅下方个人物品（头顶随身行李需另付费或选 Classic+）。')
    .replace(/Small under-seat bag ONLY \(40 x 30 x 20 cm\)\. Overhead cabin bag costs ~€13\+ online\./i, '仅限座椅下方小包（40 x 30 x 20 cm）；头顶随身箱线上约 €13 起。')
    .replace(/Intra-Europe Basic includes under-seat personal item only \(40 x 30 x 15 cm\); €60 gate fee for overhead bag\./i, '欧洲区内 Basic 仅含座椅下方个人物品（40 x 30 x 15 cm）；带至登机口加收 €60。')
    .replace(/Pegasus Light allows 1 under-seat bag ONLY \(40 x 30 x 15 cm, 3 kg\)\. €50 gate fee for unbooked overhead bag\./i, 'Pegasus Light 仅限 1 件座椅下方小包（40 x 30 x 15 cm，3 kg）；未加购头顶行李至登机口罚 €50。')
    .replace(/Fly Light includes 1 under-seat bag ONLY \(40 x 30 x 20 cm\)\. Overhead 10 kg cabin bag costs ~€10–€59 \(€25 avg\) online\./i, 'Fly Light 仅含 1 件座椅下方小包（40 x 30 x 20 cm）；10 kg 头顶随身箱线上约 €10–€59（均值 €25）。');
}

export const FARE_FAMILY_NAME_MAP_ZH: Record<string, string> = {
  'Standard Economy': '标准经济舱（Standard Economy）',
  'Basic Economy': '基础经济舱（Basic Economy）',
  'Economy Flex': '灵活经济舱（Economy Flex）',
  'Comfort / Latitude': '舒适 / 纬度舱（Comfort / Latitude）',
  'Premium Economy': '豪华经济舱（Premium Economy）',
  'Business Class / Signature': '商务舱 / 臻享商务舱',
  'Premium / Business': '豪华经济舱 / 商务舱',
  'PorterClassic Flexible / Freedom': 'PorterClassic Flexible / Freedom',
  'Standard / Eco Budget': 'Standard / Eco Budget',
  'Eco Standard': 'Eco Standard',
  'Eco Budget': 'Eco Budget',
  'Eco Flex': 'Eco Flex',
  'Club Class': 'Club Class 商务舱',
  'Bare Fare (Unbundled)': 'Bare Fare（无捆绑基础票）',
  'Bundle / Big Forward Seat': 'Bundle 套餐 / 前排大座',
  'Main Cabin': '主舱（Main Cabin）',
  'Delta Comfort+': 'Delta Comfort+',
  'Delta Premium Select': 'Delta Premium Select',
  'First Class / Delta One': '头等舱 / Delta One',
  'Business / First Class': '商务舱 / 头等舱',
  'Economy / Main Cabin': '经济舱 / 主舱（Main Cabin）',
  'United Premium Plus': 'United Premium Plus',
  'United Polaris / First': 'United Polaris / 头等舱',
  'Choice / Basic / Choice Preferred': 'Choice / Basic / Choice Preferred',
  'Blue / Standard': 'Blue / 标准经济舱',
  'Blue Basic': 'Blue Basic',
  'Blue Extra': 'Blue Extra',
  'Blue Plus': 'Blue Plus',
  'Mint': 'Mint 商务舱',
  'Blue Plus / Mint': 'Blue Plus / Mint',
  'Saver (Basic)': 'Saver（基础票）',
  'First Class': '头等舱（First Class）',
  'First / Business': '头等 / 商务舱',
  'Standard (Unbundled)': 'Standard（无捆绑）',
  'Basic (Unbundled)': 'Basic（无捆绑）',
  'Economy / Business Bundle': '经济 / 商务捆绑套餐',
  'Bonus / Total Bundle': 'Bonus / Total 套餐',
  'Bundle / Best Fare': 'Bundle / Best Fare 套餐',
  'Economy Standard': '标准经济舱（Economy Standard）',
  'Economy Basic': '基础经济舱（Economy Basic）',
  'World Traveller Plus (Premium Economy)': 'World Traveller Plus（豪华经济舱）',
  'Club Europe / Club World (Business)': 'Club Europe / Club World（商务舱）',
  'Standard / Classic': 'Standard / Classic',
  'Light (Hand Baggage Only)': 'Light（仅手提行李）',
  'Economy Light': 'Economy Light（轻装票）',
  'Basic Fare': '基础票价（Basic Fare）',
  'Regular / Priority & 2 Cabin Bags': 'Regular / Priority 优先登机含 2 件随身',
  'Plus Fare': 'Plus 套餐票',
  'Standard Fare': '标准票价（Standard Fare）',
  'Standard / Americas Economy': 'Standard / 美洲经济舱',
  'EcoFly (Regional / Domestic)': 'EcoFly（区域 / 国内线）',
  'Business Class': '商务舱（Business Class）',
  'Standard / Optimal': 'Standard / Optimal',
  'Economy Classic / Delight': 'Economy Classic / Delight',
  'Premium / Upper Class': '豪华经济舱 / Upper Class 商务舱',
  'Classic Economy': 'Classic 经济舱',
  'Light Fare': 'Light 轻装票',
  'Superior / Business': 'Superior / 商务舱',
  'Classic / Plus': 'Classic / Plus',
  'Discount (Hand Baggage Only)': 'Discount（仅手提行李）',
  'Executive / Business': 'Executive / 商务舱',
  'Economy Standard / Flexi': 'Economy Standard / Flexi',
  'Business / First Suites': '商务舱 / 头等套房',
  'Business / First': '商务 / 头等舱',
  'Economy Essential / Flex': 'Economy Essential / Flex',
  'Economy Flex / Standard': 'Economy Flex / Standard',
  'Economy Special': 'Economy Special 特惠票',
  'Economy Standard (Americas / Transpacific)': 'Economy Standard（美洲 / 跨太平洋线）',
  'Economy (Domestic Australia / Trans-Tasman)': '经济舱（澳大利亚国内 / 跨塔斯曼线）',
  'Domestic Australia / Trans-Tasman': '澳大利亚国内 / 跨塔斯曼线',
  'Premium Economy / Business': '豪华经济舱 / 商务舱',
  'Economy Classic / Convenience': 'Economy Classic / Convenience',
  'Economy Value / Choice': 'Economy Value / Choice',
  'Economy Basic (Hand Baggage Only)': 'Economy Basic（仅手提行李）',
  'Economy Lite (Domestic / Short-Haul)': 'Economy Lite（国内 / 短途）',
  'Economy (Piece Concept North America)': '经济舱（北美计件制）',
  'Cloud Nine Business Class': 'Cloud Nine 商务舱',
  'Transatlantic Smart / Flex': '跨大西洋 Smart / Flex',
  'Transatlantic Saver (No Bag)': '跨大西洋 Saver（无免费托运）',
  'Smart / Flex (Transatlantic)': 'Smart / Flex（跨大西洋）',
  'Plus / Advantage (Within Europe)': 'Plus / Advantage（欧洲区内）',
  'Saver Fare': 'Saver 特惠票',
  'Intra-Europe Saver / AerSpace': '欧洲区内 Saver / AerSpace',
  'Long-Haul Standard / Flex': '长途线 Standard / Flex',
  'Economy Saver': 'Economy Saver',
  'Economy Standard / Flex': 'Economy Standard / Flex',
  'Economy Saver / Value / Flex': 'Economy Saver / Value / Flex',
  'Business Class (Mabuhay)': 'Mabuhay 商务舱',
  'Classic / Basic (US/CA–Mexico)': 'Classic / Basic（美加–墨西哥）',
  'AM Plus / Long-Haul Economy': 'AM Plus / 长途经济舱',
  'Economy Classic': 'Economy Classic',
  'Economy Full / Business': 'Economy Full / 商务舱',
  'Economy Standard / Full': 'Economy Standard / Full',
  'Basic Fare (Personal Item Only)': 'Basic 票（仅限个人物品）',
  'Classic / Flex Fare': 'Classic / Flex 票',
  'Basic / Light (Personal Item Only)': 'Basic / Light（仅限个人物品）',
  'Economy Saver / Light': 'Economy Saver / Light',
  'Basic / Standard / Flex': 'Basic / Standard / Flex',
  'Discount Fare': 'Discount 折扣票',
  'Saver / Flexi Plus (15 kg Domestic / 20–30 kg Intl)': 'Saver / Flexi Plus（国内 15 kg / 国际 20–30 kg）',
  'Lite Fare (Cabin Bag Only)': 'Lite 票（仅随身行李）',
  'Low Fare (Unbundled)': 'Low Fare（无捆绑基础票）',
  'Value Pack (20 kg Included)': 'Value Pack 套餐（含 20 kg 托运）',
  'Premium Flex / Flatbed': 'Premium Flex / 豪华平躺舱',
  'Economy Saver / Standard': 'Economy Saver / Standard',
  'Economy Flexi / Full Flex': 'Economy Flexi / Full Flex',
  'Royal Silk Business': 'Royal Silk 皇家丝绸商务舱',
  'Economy Basic / Value (20–25 kg)': 'Economy Basic / Value（20–25 kg）',
  'Economy Lite (10 kg Checked)': 'Economy Lite（含 10 kg 托运）',
  'Economy Flex (35 kg)': 'Economy Flex（35 kg）',
  'Business Class (40 kg / 2 x 32 kg)': '商务舱（40 kg / 2 x 32 kg）',
  'Economy Essential (Carry-On Only)': 'Economy Essential（仅限随身行李）',
  'Guest Standard / Flex': 'Guest Standard / Flex',
  'Guest Basic (Promo / Select Routes)': 'Guest Basic（特惠/部分航线）',
  'Seat+Bag / Economy Standard': 'Seat+Bag / Economy Standard',
  'Seat (Carry-On Only)': 'Seat（仅限随身行李）',
  'TheWorks / FlexiTime': 'TheWorks / FlexiTime',
  'Premium Economy / Business Premier': '豪华经济舱 / Business Premier',
  'Economy Choice / Flex': 'Economy Choice / Flex',
  'Economy Lite (Carry-On Only)': 'Economy Lite（仅限随身行李）',
  'GO Basic (Unbundled)': 'GO Basic（无捆绑基础票）',
  'GO Easy / GO Flexi (20 kg Included)': 'GO Easy / GO Flexi（含 20 kg 托运）',
  'LowFare (Under-Seat Only)': 'LowFare（仅限座椅下方小包）',
  'LowFare+ (Cabin + 23 kg Checked)': 'LowFare+（随身 + 23 kg 托运）',
  'Flex (2 x 23 kg Checked)': 'Flex（含 2 x 23 kg 托运）',
  'Economy Classic / Flex': 'Economy Classic / Flex',
  'Economy Light (Carry-On Only)': 'Economy Light（仅限随身行李）',
  'Economy Basic (Europe Personal Item Only)': 'Economy Basic（欧洲仅限个人物品）',
  'Economy Light (1 Cabin Piece Total)': 'Economy Light（客舱限带 1 件总计）',
  'Economy ComfortFlex': 'Economy ComfortFlex',
  'Light Fare (Under-Seat Only)': 'Light 票（仅限座椅下方小包）',
  'Saver / Saver Plus': 'Saver / Saver Plus',
  'Comfort Flex': 'Comfort Flex',
  'Economy Value (20 kg)': 'Economy Value（20 kg）',
  'Economy Flex (30 kg)': 'Economy Flex（30 kg）',
  'Business Class (40 kg)': '商务舱（40 kg）',
  'Basic Fare (10 kg Cabin Only)': 'Basic 票（仅 10 kg 客舱行李）',
  'Value Fare (20 kg Included)': 'Value 票（含 20 kg 托运）',
  'Ultimate Fare (30–40 kg)': 'Ultimate 票（30–40 kg）',
  'Economy Light (1 Free Bag)': 'Economy Light（免费 1 件）',
  'Economy Smart / Flex (2 Free Bags)': 'Economy Smart / Flex（免费 2 件）',
  'Falcon Gold Business': 'Falcon Gold 商务舱',
  'Standard (7 kg Cabin Only)': 'Standard（仅 7 kg 客舱行李）',
  'Value Package (1 x 30 kg Included)': 'Value 套餐（含 1 x 30 kg 托运）',
  'Flex Biz (15 kg Cabin + Lounge/Seat)': 'Flex Biz（15 kg 客舱 + 贵宾室/选座）',
  'Starter (7 kg Carry-On Only)': 'Starter（仅 7 kg 随身行李）',
  'Starter Plus (20 kg Included)': 'Starter Plus（含 20 kg 托运）',
  'Starter Max / Business (30 kg)': 'Starter Max / 商务舱（30 kg）',
  'Fly Light (Under-Seat Only)': 'Fly Light（仅限座椅下方小包）',
  'Fly / Optima': 'Fly / Optima',
  'Fly Grande (Cabin + 25 kg Checked)': 'Fly Grande（随身 + 25 kg 托运）',
  'Standard / Published Policy': '航司标准公布政策'
};

export function translateFareNoteZh(fareNote: string, airlineId: string, fareFamilyId?: string): string {
  const isRegionalNote = /Transatlantic|Transpacific|Within Europe|Long-Haul|Europe|Asia|South America|Peru|Brazil|Neighbor Island/i.test(fareNote);
  if (airlineId === 'flair' && fareFamilyId === 'basic' && !isRegionalNote) {
    return 'Flair Bare Fare 无捆绑基础票：头顶随身行李线上 CA$39 起；第 1 件托运行李约 CA$49、第 2 件约 CA$69。';
  }

  return fareNote
    .replace(/Canada\s*\/\s*US\s*↔\s*Europe\s*\(Transatlantic\):/gi, '加拿大 / 美国 ↔ 欧洲（跨大西洋线）：')
    .replace(/Canada\s*\/\s*US\s*↔\s*Asia\s*&\s*Pacific:/gi, '加拿大 / 美国 ↔ 亚太地区：')
    .replace(/Canada\s*\/\s*US\s*↔\s*Asia\s*\(Transpacific\):/gi, '加拿大 / 美国 ↔ 亚洲（跨太平洋线）：')
    .replace(/Canada\s*\/\s*US\s*↔\s*South America:/gi, '加拿大 / 美国 ↔ 南美洲：')
    .replace(/Canada\s*\/\s*US\s*↔\s*Peru\s*&\s*Brazil\s*\(South America\):/gi, '加拿大 / 美国 ↔ 秘鲁与巴西（南美洲）：')
    .replace(/US\s*\/\s*Canada\s*↔\s*Europe\s*\(Transatlantic\):/gi, '美国 / 加拿大 ↔ 欧洲（跨大西洋线）：')
    .replace(/US\s*\/\s*Canada\s*↔\s*Asia\s*&\s*Pacific:/gi, '美国 / 加拿大 ↔ 亚太地区：')
    .replace(/US\s*\/\s*Canada\s*↔\s*South America:/gi, '美国 / 加拿大 ↔ 南美洲：')
    .replace(/US\s*↔\s*Europe\s*\(Transatlantic\):/gi, '美国 ↔ 欧洲（跨大西洋线）：')
    .replace(/North America\s*↔\s*Europe\s*\(Transatlantic Long-Haul\):/gi, '北美 ↔ 欧洲（跨大西洋长途线）：')
    .replace(/North America\s*↔\s*Europe\s*\(Transatlantic\):/gi, '北美 ↔ 欧洲（跨大西洋线）：')
    .replace(/Transatlantic\s*\(Canada\s*\/\s*US\s*↔\s*UK\/Europe\):/gi, '跨大西洋（加拿大 / 美国 ↔ 英国/欧洲）：')
    .replace(/Transatlantic\s*\(Canada\s*\/\s*US\s*↔\s*Ireland\/Europe\):/gi, '跨大西洋（加拿大 / 美国 ↔ 爱尔兰/欧洲）：')
    .replace(/Transatlantic\s*\(Canada\s*\/\s*US\s*↔\s*Europe\):/gi, '跨大西洋（加拿大 / 美国 ↔ 欧洲）：')
    .replace(/Europe\s*↔\s*Asia:/gi, '欧洲 ↔ 亚洲：')
    .replace(/Within Europe\s*\(Short-Haul\):/gi, '欧洲区内（短途）：')
    .replace(/Within Europe:/gi, '欧洲区内：')
    .replace(/Long-Haul Americas\s*\(Transatlantic\):/gi, '长途美洲线（跨大西洋）：')
    .replace(/Long-Haul Asia\s*&\s*Pacific:/gi, '长途亚太线：')
    .replace(/Long-Haul Asia\s*\/\s*Qatar:/gi, '长途亚洲 / 卡塔尔线：')
    .replace(/Long-Haul Asia:/gi, '长途亚洲线：')
    .replace(/Long-Haul South America:/gi, '长途南美线：')
    .replace(/North America Mainland flights:/gi, '北美大陆航线：')
    .replace(/Neighbor Island Hawaii flights:/gi, '夏威夷岛际航班：')
    .replace(/International Asia\s*\/\s*Oceania\s*\(Transpacific\):/gi, '国际亚洲 / 大洋洲线（跨太平洋）：')
    .replace(/Domestic Australia\s*&\s*Trans-Tasman:/gi, '澳大利亚国内及跨塔斯曼线：')
    .replace(/North America,\s*Caribbean\s*&\s*Latin America:/gi, '北美、加勒比与拉丁美洲：')
    .replace(/Canada\s*\/\s*US\s*&\s*Sun flights:/gi, '加拿大 / 美国及阳光航线：')
    .replace(/\bNorth America & Sun flights:/gi, '北美及阳光航线：')
    .replace(/\bNorth America\/Sun flights:/gi, '北美/阳光航线：')
    .replace(/\bCanada\/US routes:/gi, '加/美航线：')
    .replace(/\bdoes NOT include an overhead carry-on \(under-seat personal item only\)\./gi, '不包含头顶随身行李（仅限座椅下方个人物品）。')
    .replace(/\bBasic Economy does NOT allow overhead carry-on on North America\/Sun routes \(under-seat personal item only; \$65 CAD gate-check fee if brought\)\./gi, 'Basic Economy 在北美/阳光航线禁止携带头顶随身行李（仅限座椅下方个人物品；带至登机口加收 CA$65 托运费）。')
    .replace(/\ballows personal item only \(no overhead carry-on unless Premier\/cardholder\)\./gi, '仅限个人物品（除非 Premier 会员或持合格联名卡，否则不含头顶随身行李）。')
    .replace(/\bIncludes 1 free overhead carry-on roller \+ personal item\./gi, '免费含 1 件头顶随身箱 + 1 件个人物品。')
    .replace(/\bIncludes free overhead carry-on \+ personal item\./gi, '免费含头顶随身行李 + 个人物品。')
    .replace(/\bincludes 1 free overhead carry-on \+ personal item/gi, '免费含 1 件头顶随身行李 + 个人物品')
    .replace(/\bincludes 1 overhead carry-on \+ personal item/gi, '含 1 件头顶随身行李 + 个人物品')
    .replace(/\bincludes 1 overhead carry-on/gi, '含 1 件头顶随身行李')
    .replace(/\bincludes a free overhead carry-on \+ personal item/gi, '免费含头顶随身行李 + 个人物品')
    .replace(/\bincludes 1 free carry-on and 1 free checked bag/gi, '含 1 件免费随身行李与 1 件免费托运行李')
    .replace(/\bincludes free overhead carry-on \+ personal item/gi, '免费含头顶随身行李 + 个人物品')
    .replace(/\bexcludes overhead carry-on/gi, '不含头顶随身行李')
    .replace(/\bexcludes checked luggage/gi, '不含免费托运行李')
    .replace(/\bexcludes checked bags/gi, '不含免费托运行李')
    .replace(/\bfree overhead carry-on\b/gi, '免费随身行李')
    .replace(/\boverhead carry-on\b/gi, '头顶随身行李')
    .replace(/\bpersonal item only\b/gi, '仅限个人物品')
    .replace(/\bpersonal item\b/gi, '个人物品')
    .replace(/\b1st checked bag is\b/gi, '第 1 件托运行李：')
    .replace(/\b1st checked bag\b/gi, '第 1 件托运行李')
    .replace(/\b2nd checked bag is\b/gi, '第 2 件托运行李：')
    .replace(/\b2nd checked bag\b/gi, '第 2 件托运行李')
    .replace(/\b2nd bag is\b/gi, '第 2 件行李：')
    .replace(/\b1st bag is\b/gi, '第 1 件行李：')
    .replace(/\b1 free checked bag\b/gi, '免费含 1 件托运行李')
    .replace(/\b2 free checked bags\b/gi, '免费含 2 件托运行李')
    .replace(/\b3 free checked bags\b/gi, '免费含 3 件托运行李')
    .replace(/\bfree checked bags\b/gi, '免费托运行李')
    .replace(/\bfree checked bag\b/gi, '免费托运行李')
    .replace(/\bfree carry-on included\./gi, '已包含免费随身行李。')
    .replace(/\bfree carry-on\b/gi, '免费随身行李')
    .replace(/\boff-peak\b/gi, '淡季')
    .replace(/\bpeak\b/gi, '旺季')
    .replace(/\bwithin 24h\/airport\b/gi, '起飞前 24 小时内 / 机场')
    .replace(/\bwithin 24h\b/gi, '起飞前 24 小时内')
    .replace(/\bcheaper prepaid >24h\b/gi, '提前 >24 小时预付更低')
    .replace(/\blower if prepaid >24h\b/gi, '提前 >24 小时预付价格更低')
    .replace(/\bunder seat only\b/gi, '仅限座椅下方')
    .replace(/\bunder-seat bag\b/gi, '座椅下方小包')
    .replace(/\bprepaid\b/gi, '预付')
    .replace(/\bonline\b/gi, '线上')
    .replace(/\bat airport\b/gi, '机场柜台')
    .replace(/\bat gate\b/gi, '登机口')
    .replace(/\bincluded\b/gi, '已包含')
    .replace(/\bincludes\b/gi, '包含')
    .replace(/\binclude\b/gi, '包含')
    .replace(/\bcharges\b/gi, '收费')
    .replace(/\beach\b/gi, '每件')
    .replace(/\bup to\b/gi, '上限')
    .replace(/\bapprox\s+/gi, '约 ')
    .replace(/\bacross all routes\b/gi, '所有航线适用')
    .replace(/\bacross all route regions\b/gi, '所有航线区域适用')
    .replace(/\bon transatlantic flights\b/gi, '跨大西洋航班')
    .replace(/\bon transatlantic routes\b/gi, '跨大西洋航线')
    .replace(/\bon transpacific flights\b/gi, '跨太平洋航班')
    .replace(/\bSouth America\b/g, '南美洲')
    .replace(/\bNorth America\b/g, '北美')
    .replace(/\bLong-haul\b/g, '长途')
    .replace(/\blong-haul\b/g, '长途')
    .replace(/\bchecked baggage\b/gi, '托运行李')
    .replace(/\bchecked bags\b/gi, '托运行李')
    .replace(/\bchecked bag\b/gi, '托运行李')
    .replace(/\bcarry-on bags\b/gi, '随身行李')
    .replace(/\bcarry-on\b/gi, '随身行李')
    .replace(/\bAmericas routes include\b/gi, '美洲航线包含')
    .replace(/\bEstimate from published airline fee tables\. Airlines change fees — confirm at booking\./gi, '根据航司公布费率估算。航司可能调整收费，请在订票时核实确认。');
}

export function localizeFareFamilyZh(fam: AirlineFareFamily, airlineId: string): AirlineFareFamily {
  return {
    ...fam,
    name: FARE_FAMILY_NAME_MAP_ZH[fam.name] || fam.name,
    carryOnRestrictionNotice: translateCarryOnRestrictionNoticeZh(fam.carryOnRestrictionNotice),
    fareNote: translateFareNoteZh(fam.fareNote, airlineId, fam.id)
  };
}

export function translateBagFeeResultZh(res: BagFeeCalculationResult | null): BagFeeCalculationResult | null {
  if (!res) return res;
  if (!res.hasFeeData) {
    return {
      ...res,
      routeRegionLabel: res.routeRegion ? getRouteRegionShortLabel(res.routeRegion, 'zh-Hans') : res.routeRegionLabel,
      feeNotes: '暂无可用费用估算 — 请直接核对航空公司官网政策',
      disclaimer: '暂无可用费用估算 — 请直接核对航空公司官网政策。出行前请务必向承运航司确认最新行李收费。'
    };
  }

  const feeRecord = AIRLINE_BAGGAGE_FEES.find(
    (f) => f.airlineName.toLowerCase() === res.airlineName.toLowerCase()
  );
  const airlineId = feeRecord?.airlineId || '';
  const localizedFeeNotes =
    feeRecord && res.feeNotes === feeRecord.feeNotes && AIRLINE_FEES_ZH[airlineId]?.feeNotes
      ? AIRLINE_FEES_ZH[airlineId].feeNotes
      : res.feeNotes
      ? translateFareNoteZh(res.feeNotes, airlineId, res.fareFamilyId)
      : res.feeNotes;

  const localizedUsdNote = res.usdEquivalentNote
    ? res.usdEquivalentNote.replace(/^approx\s*~?/i, '约 ')
    : undefined;

  return {
    ...res,
    lastVerified: res.lastVerified ? formatVerifiedDateZh(res.lastVerified) : res.lastVerified,
    usdEquivalentNote: localizedUsdNote,
    totalEstimatedFeeFormatted: formatFeeAmountZh(res.totalEstimatedFee, res.currencySymbol, res.currency),
    fareFamilyName: res.fareFamilyName ? (FARE_FAMILY_NAME_MAP_ZH[res.fareFamilyName] || res.fareFamilyName) : undefined,
    routeRegionLabel: res.routeRegion ? getRouteRegionShortLabel(res.routeRegion, 'zh-Hans') : res.routeRegionLabel,
    carryOnRestrictionNotice: translateCarryOnRestrictionNoticeZh(res.carryOnRestrictionNotice),
    feeNotes: localizedFeeNotes,
    breakdown: res.breakdown.map((b) => ({
      ...b,
      baseFeeFormatted:
        b.baseFee === 0
          ? '票价已含 ($0)'
          : formatFeeAmountZh(b.baseFee, res.currencySymbol, res.currency),
      subtotalFormatted:
        b.subtotal === 0
          ? '已含 ($0)'
          : formatFeeAmountZh(b.subtotal, res.currencySymbol, res.currency),
      overweightReason: b.overweightReason
        ? b.overweightReason
            .replace(/exceeds carry-on limit/i, '超出随身行李限重')
            .replace(/(\d+(?:\.\d+)?)\s*lbs exceeds (\d+)\s*lbs limit/i, '$1 lb 超出 $2 lb 限重')
        : undefined
    })),
    disclaimer: '根据公开航司费率估算。实际费用随航线、票价类型、会员等级与购票时机变化 — 请向承运航司最终确认。'
  };
}
