import { StaticPageMeta } from '../pages/pageMetadata';
import {
  MAIN_FAQS_ZH,
  POPULAR_BAGGAGE_FAQS_ZH,
  TRIAL_CTA_LABEL_ZH,
  TRIAL_DROP_NOTE_ZH,
  TRIAL_TERMS_EXACT_ZH,
  FEE_MATH_STATEMENT_ZH,
  FEE_MATH_YEARLY_FRAME_ZH
} from './faqZh';
import { OFFICIAL_SOCIAL_LINKS, FACEBOOK_SVG_ICON, INSTAGRAM_SVG_ICON } from '../data/socialLinks';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { CABIN_INTEL_FAMILY_COUNT } from '../data/aircraftData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from '../data/airlineGuidesData';

export const STATIC_PAGES_ZH: Record<string, StaticPageMeta> = {
  '/about': {
    path: '/about/',
    title: '关于 GateReady – 行李打包与航空公司限额助手',
    description:
      `了解 CSM App Holdings 开发的 GateReady 行李准备应用：自动扣除空箱自重（皮重）、核对 ${ACTIVE_AIRLINE_COUNT} 家现役航司额度并避免超重费。`,
    keywords:
      '关于 GateReady, 行李打包应用, 航空公司行李额度, 空箱自重皮重, CSM App Holdings, TSA 3-1-1 液体规则, 出发准备度',
    heading: '关于 GateReady',
    subheading: '专为不想在值机柜台临时支付超重费、或在登机口遇到意外的旅客打造。',
    schemaType: 'AboutPage'
  },
  '/pricing': {
    path: '/pricing/',
    title: '定价与方案 – GateReady',
    description:
      'GateReady 方案：Free (CA$0)、Silver (CA$1.99/月)、Gold (CA$3.99/月) 与 Platinum (CA$4.99/月)，经 Stripe 以加元 CAD 结算，附 14 天退款保证。',
    keywords:
      'GateReady 价格, 行李打包应用方案, 行李费用计算器, Silver Gold Platinum 方案, Stripe 支付, 7 天免费试用',
    heading: '清晰透明的定价方案',
    subheading: '免费版即可规划基础行程；升级可享不限件数行李、家庭共享、客舱信息及无水印导出。',
    schemaType: 'ItemPage'
  },
  '/how-it-works': {
    path: '/how-it-works/',
    title: '使用指南 – GateReady 5 步搞定行前打包',
    description:
      `5 步了解 GateReady：校准空箱自重（皮重）、核对 TSA / CATSA 3-1-1 液体规则、查询 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 限额与出发倒计时提醒。`,
    keywords:
      'GateReady 使用方法, 行李打包指南, 空箱自重皮重计算, 随身行李测量框, TSA CATSA 液体规则, 出发倒计时',
    heading: 'GateReady 如何运作',
    subheading: '从行李打包清单到登机口测量框，分步协助您做好出行准备。',
    schemaType: 'HowTo'
  },
  '/demo': {
    path: '/demo/',
    title: '产品交互演示 – GateReady',
    description:
      '无需注册即可预览 GateReady：总览看板、含皮重扣除的重量仪表、TSA / CATSA 3-1-1 液体审核与行李防丢二维码标签。',
    keywords:
      'GateReady 演示, 产品导览, 行李重量仪表, 空箱自重皮重, TSA 3-1-1 清单, 行李防丢二维码标签',
    heading: '注册前先体验 GateReady 核心界面',
    subheading: '即刻预览行程总览看板、行李重量仪表、智能行李打包清单、防丢二维码标签与出发准备度评分。',
    schemaType: 'WebPage'
  },
  '/faq': {
    path: '/faq/',
    title: '常见问题解答 (FAQ) – GateReady',
    description:
      '解答关于 GateReady 行李打包清单、7 天 Platinum 试用、航司费用估算及 TSA / CATSA 3-1-1 液体规则的常见疑问。',
    keywords:
      'GateReady 常见问题, 行李打包清单疑问, 航司行李额度, 7 天 Platinum 试用, 3-1-1 液体规则, 超重费',
    heading: '常见问题解答',
    subheading: '为您直接解答旅客最关心的核心问题与常见航司行李疑问。',
    schemaType: 'FAQPage'
  },
  '/reviews': {
    path: '/reviews/',
    title: '旅客评价 – GateReady',
    description:
      'GateReady 已验证旅客真实评价专栏。随着更多已验证旅客完成行程，真实使用反馈将陆续发布于此。',
    keywords: 'GateReady 评价, 旅客反馈, 行李打包应用口碑, 省下行李费',
    heading: '旅客真实评价',
    subheading: '欢迎抢先体验并分享您的 GateReady 使用感受。',
    schemaType: 'WebPage'
  },
  '/contact': {
    path: '/contact/',
    title: '联系支持团队 – GateReady',
    description:
      '如有账户、账单订阅或行李政策数据疑问，欢迎通过官方邮箱联系 CSM App Holdings 的 GateReady 支持团队。',
    keywords: '联系 GateReady, CSM App Holdings 邮箱, 行李应用客服, csmappholdings@gmail.com',
    heading: '联系客户支持',
    subheading: '无论行前打包还是账户账单问题，我们都乐意为您提供协助。',
    schemaType: 'ContactPage'
  },
  '/privacy': {
    path: '/privacy/',
    title: '隐私政策 – GateReady',
    description:
      'GateReady 隐私政策：访客打包清单仅存本地浏览器，注册账户经 Firebase 安全同步，绝不出售或出租任何旅客个人数据。',
    keywords: 'GateReady 隐私政策, 旅行数据安全, 访客本地存储, Firebase 身份认证, 不出售数据',
    heading: '隐私政策',
    subheading: '清楚说明您的行程与行李数据如何存储、同步及受保护。',
    schemaType: 'WebPage'
  },
  '/terms': {
    path: '/terms/',
    title: '服务条款 – GateReady',
    description:
      'GateReady 服务条款：行前规划工具说明、通过 Stripe 以加元 (CAD) 结算订阅、14 天退款保证以及适用法律声明。',
    keywords: 'GateReady 服务条款, Stripe 结算, 14 天退款保证, 航司行李额度估算声明',
    heading: '服务条款',
    subheading: '使用 GateReady 服务所适用的清晰、透明规则。',
    schemaType: 'WebPage'
  },
  '/cookies': {
    path: '/cookies/',
    title: 'Cookie 与本地存储政策 – GateReady',
    description:
      '了解 GateReady 如何使用浏览器本地存储与必要会话 Cookie 保存您的行李打包清单和登录状态，不追踪广告。',
    keywords: 'GateReady Cookie 政策, localStorage 本地存储, 会话状态, 旅客隐私保护',
    heading: 'Cookie 与本地存储政策',
    subheading: '关于浏览器本地存储与必要身份会话状态的透明说明。',
    schemaType: 'WebPage'
  },
  '/refunds': {
    path: '/refunds/',
    title: '退款政策与 14 天退款保证 – GateReady',
    description:
      'GateReady 为所有付费方案提供 14 天全额退款保证，由 CSM App Holdings 通过 Stripe 原路退回。',
    keywords: 'GateReady 退款政策, 14 天退款保证, Stripe 退款, 取消订阅',
    heading: '退款政策',
    subheading: '所有 GateReady 付费方案均享 14 天无理由全额退款保证。',
    schemaType: 'WebPage'
  },
  '/changelog': {
    path: '/changelog/',
    title: '更新日志 – GateReady',
    description:
      `GateReady 产品更新记录：${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策数据校对、新功能上线以及合规体验优化日志。`,
    keywords: 'GateReady 更新日志, 产品动态, 航司数据库更新, 版本说明',
    heading: 'GateReady 产品更新动态',
    subheading: '持续记录功能发布、体验打磨与航空公司行李数据核查进展。',
    schemaType: 'WebPage'
  },
  '/security': {
    path: '/security/',
    title: '安全与数据保护 – GateReady',
    description:
      '了解 GateReady 如何依托 Firebase 安全认证、HTTPS/TLS 加密传输与本地隔离机制保障账户与数据安全。',
    keywords: 'GateReady 安全性, Firebase 安全认证, 旅行数据保护, 加密会话',
    heading: '安全措施与数据保护',
    subheading: '如实说明我们的账户安全架构与数据保护机制。',
    schemaType: 'WebPage'
  },
  '/tsa-liquids-checker': {
    path: '/tsa-liquids-checker/',
    title: 'TSA / CATSA 3-1-1 液体规则检查器 | GateReady',
    description:
      '美国 TSA 3-1-1 与加拿大 CATSA 规则指南：100 mL (3.4 oz) 单瓶上限、1 夸脱 / 1 升透明密封袋、分类对照表与医疗豁免说明。',
    keywords:
      'TSA 3-1-1 液体规则检查器, 3-1-1 液体规则, CATSA 100 mL 规定, 随身行李液体限制, 机场安检液体豁免',
    heading: '随身行李 TSA / CATSA 3-1-1 液体规则检查器',
    subheading: '打包前快速核对 3.4 fl oz (100 mL) 单瓶容量、1 升 / 1 夸脱可密封透明袋与安检豁免条目。',
    schemaType: 'FAQPage'
  },
  '/carry-on-checker': {
    path: '/carry-on-checker/',
    title: `随身行李尺寸与限重检查器 (${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description:
      `比对 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 的随身行李尺寸框要求、客舱限重、基础票价限制与空箱自重（皮重）影响。`,
    keywords:
      '随身行李尺寸检查器, 航空公司随身行李限重, 登机箱测量框, 个人物品与随身行李区别',
    heading: '随身行李尺寸与限重检查器',
    subheading: '了解登机口测量框尺寸、客舱限重上限、低价票限制与空箱皮重如何影响实际登机。',
    schemaType: 'FAQPage'
  },
  '/personal-item-checker': {
    path: '/personal-item-checker/',
    title: `个人物品尺寸检查器 (${ACTIVE_AIRLINE_COUNT} 现役+${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description:
      `选择航空公司（${ACTIVE_AIRLINE_COUNT} 家现役 +${ARCHIVED_AIRLINE_COUNT} 归档）并以英寸或厘米核对背包、托特包是否符合座椅下方个人物品尺寸标准。`,
    keywords:
      '个人物品尺寸检查器, 座椅下方背包尺寸, Flair 个人物品尺寸, WestJet UltraBasic 个人物品, Air Transat 个人物品',
    heading: `个人物品尺寸检查器（${ACTIVE_AIRLINE_COUNT} 现役 · ${ARCHIVED_AIRLINE_COUNT} 归档）`,
    subheading: `出发前以英寸或厘米快速核对 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 公布的座椅下方长×宽×高限额。`,
    schemaType: 'WebApplication'
  },
  '/packing-list-7-day': {
    path: '/packing-list-7-day/',
    title: '7 天轻装随身行李清单 (5-4-3-2-1 胶囊法) | GateReady',
    description:
      '按 5-4-3-2-1 胶囊穿搭法规划 7 天随身行李打包清单，附单件重量、体积计算与皮重扣除，轻松控制在 20–22 lb 以内。',
    keywords:
      '7 天随身行李清单, 5-4-3-2-1 胶囊衣橱, 仅带随身行李打包, 7 天旅行重量计算',
    heading: '7 天随身行李打包清单与胶囊搭配表',
    subheading: '运用 5-4-3-2-1 胶囊穿搭公式与皮重计算模型，一只登机箱轻松搭配出 60 套每日造型。',
    schemaType: 'FAQPage'
  },
  '/outfit-calculator': {
    path: '/outfit-calculator/',
    title: '旅行要带几套衣服？衣物与行李体积计算器 | GateReady',
    description:
      '免费旅行衣物计算器：支持 1–30 晚行程，基于 3-2-1、3-3-3 与 5-4-3-2-1 法则计算上衣/下装/外搭数量、打包重量与升数容量。',
    keywords:
      '旅行带几套衣服计算器, 3-2-1 打包法, 3-3-3 胶囊衣橱, 5-4-3-2-1 规则, 旅途洗衣衣物减量',
    heading: '旅行需要准备多少套衣服？',
    subheading: '按 1–30 晚行程天数、洗衣条件与出行场合，精确算出衣物数量、总重与双包容量分配。',
    schemaType: 'FAQPage'
  },
  '/cabin-intel': {
    path: '/cabin-intel/',
    title: `机型客舱情报库 (${CABIN_INTEL_FAMILY_COUNT} 款主流机型) – GateReady`,
    description:
      `查询 ${CABIN_INTEL_FAMILY_COUNT} 款常见客机系列的头顶行李舱空间、座椅间距与宽度、电源插座及随身行李适配情况。`,
    keywords:
      '飞机客舱尺寸, 波音 737 行李舱, 空客 A320 随身行李, 空客 A380, Embraer E195 登机箱, 支线客机登机口托运',
    heading: '机型客舱情报与座椅尺寸参考',
    subheading: `浏览 ${CABIN_INTEL_FAMILY_COUNT} 个全球主流机型系列的行李舱容量、典型座椅间距与宽度、USB/AC 电源配置及登机箱兼容性。`,
    schemaType: 'WebApplication'
  },
  '/cash-or-card': {
    path: '/cash-or-card/',
    title: `目的地现金还是刷卡指南 (${CASH_OR_CARD_COUNTRY_COUNT} 国) – GateReady`,
    description:
      `免费查询全球 ${CASH_OR_CARD_COUNTRY_COUNT} 个目的地国家的银行卡普及率、建议每日备用现金、小费习惯、ATM 取现及 DCC 货币陷阱。`,
    keywords:
      '出国带现金还是刷卡, 旅行支付指南, 各国小费标准, ATM 动态货币转换 DCC, 境外感应刷卡',
    heading: `现金还是刷卡支付指南（${CASH_OR_CARD_COUNTRY_COUNT} 国）`,
    subheading: `免费查询 ${CASH_OR_CARD_COUNTRY_COUNT} 个国家及地区的银行卡受理度、每日合理现金预算、小费惯例与现金高频消费场景。`,
    schemaType: 'WebApplication'
  },
  '/packing-list-apps-compared': {
    path: '/packing-list-apps-compared/',
    title: '旅行打包清单应用对比（2026）| GateReady',
    description: `客观对比 GateReady、PackPoint、Packr 与 Packing Pro：天气清单、价格、${ACTIVE_AIRLINE_COUNT}+${ARCHIVED_AIRLINE_COUNT} 家航司规则与重量计算。`,
    keywords: '旅行打包清单应用对比, 哪个打包清单应用好用, GateReady 对比 PackPoint, Packr 对比 Packing Pro, 行李额度应用',
    heading: '旅行打包清单应用对比',
    subheading: 'GateReady 对比 PackPoint、Packr 与 Packing Pro — 信息均核查自各产品官方网站与商店页面。',
    schemaType: 'FAQPage'
  },
  '/one-bag-every-airline': {
    path: '/one-bag-every-airline/',
    title: `一包测全球航司：对比 ${ACTIVE_AIRLINE_COUNT} 家航司 | GateReady`,
    description: `一次输入行李尺寸与装满总重，立即对比 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档指南）的通过情况、超标数值、收费与官方链接。`,
    keywords: '登机箱能否带上飞机, 一包测全球航司, 多航司行李尺寸对比, 随身行李限重检查, 个人物品尺寸核对',
    heading: '一包测全球航司',
    subheading: `一次输入即可对照 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档）官方行李标准与收费后果。`,
    schemaType: 'WebApplication'
  },
  '/best-baggage-fee-calculator': {
    path: '/best-baggage-fee-calculator/',
    title: '最佳免费行李费用计算器（2026）| GateReady',
    description: `免注册免费对比 ${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份归档（2026年12月23日核查）的随身、托运与超重费及票价差异。`,
    keywords: '最佳行李费用计算器, 免费跨航司行李费计算器, 托运行李费用对比, Basic 票价行李费',
    heading: '最佳免费跨航司行李费用计算器',
    subheading: `一处对比 ${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份归档的票价类型收费并附官方链接。`,
    schemaType: 'FAQPage'
  },
  '/check-luggage-against-airline-rules': {
    path: '/check-luggage-against-airline-rules/',
    title: '对照航司规则检查行李尺寸与限重 | GateReady',
    description: `免费免注册核对 ${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份归档（2026年12月23日核查）的个人物品、登机箱、托运及液体规定。`,
    keywords: '对照航司规则检查行李, 行李箱尺寸核查, 个人物品尺寸检查器, 随身行李限重, TSA CATSA 液体规则',
    heading: '如何对照航空公司规则检查行李',
    subheading: `结合一包测全球航司、个人物品、随身行李与 TSA / CATSA 检查器核对 ${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份归档。`,
    schemaType: 'FAQPage'
  }
};

export const HUB_PAGES_ZH: Record<string, StaticPageMeta> = {
  '/': {
    path: '/',
    title: 'GateReady – 行李打包与航司额度计算，告别机场超重费',
    description:
      `免费查询 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 的随身与托运行李额度、个人物品尺寸，扣除空箱自重（皮重）并测算托运及超重费。`,
    keywords:
      '航空公司行李额度, 随身行李尺寸限制, 托运行李费用计算器, 行李重量估算, 个人物品尺寸检查, 避免超重费',
    heading: '聪明打包，从容出发，告别机场意外行李费。',
    subheading: '出发前掌握航空公司行李额度、精确估算箱包净重与皮重，并核对公开收费标准。',
    schemaType: 'WebApplication'
  },
  '/airlines': {
    path: '/airlines/',
    title: `航空公司行李额度与收费指南 (${ACTIVE_AIRLINE_COUNT} 现役+${ARCHIVED_AIRLINE_COUNT}) | GateReady`,
    description:
      `汇总北美、欧洲、亚洲及拉美 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 的随身行李尺寸框、限重标准与托运行李费用明细。`,
    keywords:
      '航空公司行李额度汇总, 随身行李测量框尺寸, 各航司托运费率表, 2026 行李新规',
    heading: `全球航空公司行李额度与收费目录（${ACTIVE_AIRLINE_COUNT} 现役 · ${ARCHIVED_AIRLINE_COUNT} 归档）`,
    subheading: `一键查询 ${ACTIVE_AIRLINE_COUNT} 家现役航空（外加 ${ARCHIVED_AIRLINE_COUNT} 份归档参考指南）的随身行李尺寸、限重规定与托运收费表。`,
    schemaType: 'CollectionPage'
  },
  '/baggage-fee-calculator': {
    path: '/baggage-fee-calculator/',
    title: `航空公司行李费用计算器 (${ACTIVE_AIRLINE_COUNT} 现役航司) | GateReady`,
    description:
      `免费行李费用计算器（无需登录）：覆盖 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 归档)，即时对比随身行李、托运行李与超重附加费。`,
    keywords:
      '行李费用计算器, 托运行李价格估算, 随身行李收费, 超重行李费计算, 票价类型对比',
    heading: '航空公司行李费用计算器',
    subheading: `完全免费的行前费用测算工具 — 出发前对比 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 的随身与托运行李费用。`,
    schemaType: 'WebApplication'
  },
  '/tare-weight': {
    path: '/tare-weight/',
    title: '什么是行李箱空箱自重（皮重）？– GateReady 指南',
    description:
      '了解为什么一只空行李箱就会占用 21% 的托运额度（或 32% 的随身限额），以及如何扣除皮重来精准防超重。',
    keywords: '行李箱空箱自重, 皮重是什么意思, 行李防超重方法, 登机箱空箱多重',
    heading: '什么是行李箱空箱自重（皮重 / Tare Weight）？',
    subheading: '为什么空箱本身的重量在您放进第一件衣服前，就已经占用了高达 21% 的托运限额（或 32% 的随身额度）。',
    schemaType: 'Article'
  },
  '/entry-requirements': {
    path: '/entry-requirements/',
    title: '入境要求与护照有效期速查（含 UK ETA）— GateReady',
    description:
      '行前快速核对目的地护照剩余有效期（含 6 个月规则）、美国 ESTA、加拿大 eTA、英国 UK ETA、欧盟 ETIAS 与官方政府门户。',
    keywords: '入境要求查询, 护照 6 个月有效期, ESTA, 加拿大 eTA, 英国 UK ETA, ETIAS',
    heading: '入境要求与护照有效期速查',
    subheading: '出发前务必向官方政府门户核实最新的护照有效期、签证及电子旅行授权（ESTA / eTA / UK ETA / ETIAS）。',
    schemaType: 'WebPage'
  },
  '/requirements': {
    path: '/requirements/',
    title: '出行要求与航司限额总览中心 — GateReady',
    description:
      `免登录直达 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 的行李收费与额度标准，以及各国护照有效期与入境须知。`,
    keywords: `出行准备中心, 航空公司行李费率, 护照有效期规定, ${ACTIVE_AIRLINE_COUNT} 家现役航司`,
    heading: '航空公司行李收费、限额规定与入境要求',
    subheading: '先查清航司行李收费与护照入境要求，再顺手开启您的专属行程打包清单。',
    schemaType: 'CollectionPage'
  },
  '/404': {
    path: '/404',
    title: '页面未找到 (404) – GateReady',
    description: '抱歉，您访问的 GateReady 页面或航空公司行李指南不存在或已迁移。',
    keywords: 'GateReady, 页面未找到, 404',
    heading: '页面未找到',
    subheading: '无法定位您请求的页面或航空公司行李指南，请返回首页或航司目录重试。',
    schemaType: 'WebPage'
  }
};

export function getStaticInnerHtmlZh(normalizedPath: string): string | null {
  if (normalizedPath === '/about') {
    return `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">GateReady 为谁而设</h2>
        <p class="text-base text-slate-700 leading-relaxed">
          <strong>GateReady（gateready.ca）</strong> 是一款专注出行的行李准备与重量规划应用，帮助旅客彻底避开值机柜台的超重罚金、安检口化妆品被没收的尴尬，以及登机口临时付费托运的麻烦。
        </p>
        <p class="text-slate-700 leading-relaxed">
          无论您是搭乘限重 15 lb 随身行李的廉价航空、规划一家人的多件托运长途度假，还是只带一件座椅下方个人物品轻装短途出行，GateReady 都能帮您在离家前把每件行李算得清清楚楚。
        </p>
      </section>

      <section class="space-y-4 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">GateReady 核心功能（通俗说明）</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">软件重量仪表与空箱自重（皮重）扣除</h3>
            <p class="text-xs text-slate-600 mt-1">系统自动把空箱本身的自重（如硬壳登机箱约 7.0 lb、硬壳托运箱约 10.5 lb）与您勾选的每一件物品累加，贴近机场电子秤的真实称重读数。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">TSA / CATSA 3-1-1 液体规则检查器</h3>
            <p class="text-xs text-slate-600 mt-1">按出发国家/地区核对随身洗漱液与非固体食品（美国 TSA 限单瓶 ≤ 3.4 fl oz / 100 mL 装入 1 个 1 夸脱透明密封袋；加拿大 CATSA 限 ≤ 100 mL / 100 g 装入 1 个 1 升密封袋）。最终判定以机场安检员现场决定为准。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策库（${ACTIVE_AIRLINE_COUNT} 家现役 · ${ARCHIVED_AIRLINE_COUNT} 份归档）</h3>
            <p class="text-xs text-slate-600 mt-1">内置 ${ACTIVE_AIRLINE_COUNT} 家全球现役主流航空公司（涵盖 Air Canada、WestJet、Porter、Delta、United、British Airways、中国国航、南航、东航等）的测量框尺寸（英寸/厘米）与托运上限，外加 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南（Spirit Airlines，2026 年 5 月 2 日停飞）。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">行前准备度评分与倒计时提醒</h3>
            <p class="text-xs text-slate-600 mt-1">提供逐项行李打包清单、锂电池/护照证件/常备药物等安全提示，以及出发倒计时与邮件提醒功能。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">重新分配行李优化器（Silver+）</h3>
            <p class="text-xs text-slate-600 mt-1">当某件行李超重或超容时，智能推荐安全跨箱转移方案；仅提供一键建议（支持完全撤销），严格遵守液体安检与贵重物品不出随身包规则。</p>
          </div>
        </div>
      </section>

      <section class="p-6 rounded-3xl bg-amber-50 border border-amber-200 space-y-3 mt-6">
        <h2 class="font-black text-lg text-amber-900">GateReady 不会做的事（透明披露政策）</h2>
        <p class="text-xs text-amber-900 leading-relaxed">诚实的软件绝不夸大宣传。GateReady 是一款独立的行前规划工具：</p>
        <ul class="space-y-1.5 text-xs text-amber-950 list-disc list-inside">
          <li><strong>不推送机场登机口变更通知：</strong>GateReady 不接入空管系统或机场实时广播播报。</li>
          <li><strong>无实时航班雷达动态：</strong>不追踪实时航班轨迹或航电遥测数据。</li>
          <li><strong>无硬件 GPS 行李追踪：</strong>GateReady 不是物理追踪器，也非 Apple AirTag 硬件。</li>
          <li><strong>不用手机摄像头量尺寸：</strong>我们不通过相机扫箱测量，您直接选择行李规格与清单物品。</li>
          <li><strong>非电子硬件称重秤：</strong>软件通过空箱皮重预设和物品重量目录进行精准估算。</li>
          <li><strong>行李费用均为参考估算值：</strong>费率依据航司公开资料整理，请以购票确认单和官网为准。</li>
        </ul>
      </section>

      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">航司行李政策如何核查与维护</h2>
        <p class="text-sm text-slate-700 leading-relaxed">我们收录的 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条航司政策（${ACTIVE_AIRLINE_COUNT} 家现役航空公司与 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南）均直接核查自各航司官方公开行李政策页面，按不同票价类型整理并标注实际核查日期。已停飞航司会转为历史归档参考，不再计入现役数量。若某家航司未公开经核查的个人物品长&times;宽&times;高盒框尺寸，GateReady 会如实标注，绝不臆测。</p>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-200">
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h2 class="text-base font-black text-slate-900">支持语言</h2>
          <p class="text-xs text-slate-600 leading-relaxed">GateReady 的公开指南、行李费用计算器与行程工作区均提供英语（en-CA）、法语（fr-CA）和简体中文（zh-Hans）三种语言版本。航司费用保留官方公布币种，GateReady 订阅方案统一以加元（CA$ / CAD）结算。</p>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
          <h2 class="text-base font-black text-slate-900">免费工具与付费方案</h2>
          <p class="text-xs text-slate-600 leading-relaxed">所有航司指南、行李费用计算器、随身/个人物品检查器以及 TSA / CATSA 液体检查器均无需注册即可免费使用。Free 账户永久 CA$0（1 个进行中行程、2 件行李、个人云端同步），注册即赠 7 天无绑卡 Platinum 全功能试用。Silver（CA$1.99/月或 CA$19.99/年）、Gold（CA$3.99/月或 CA$29.99/年）与 Platinum（CA$4.99/月或 CA$39.99/年）均经 Stripe 以加元结算并享 14 天退款保证。</p>
        </div>
      </section>

      <section class="p-5 rounded-3xl bg-purple-50 border border-purple-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-6">
        <div class="space-y-1">
          <h2 class="text-base font-black text-slate-900">免费体验 GateReady 实用工具</h2>
          <p class="text-xs text-slate-600">下次起飞前免注册即可查询航司行李费用、随身尺寸限制及 TSA / CATSA 液体安检规则。</p>
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a href="/zh/baggage-fee-calculator/" class="h-9 px-4 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">行李费用计算器</a>
          <a href="/zh/carry-on-checker/" class="h-9 px-4 rounded-xl border border-purple-300 bg-white text-purple-800 font-bold text-xs inline-flex items-center">随身行李检查器</a>
          <a href="/zh/pricing/" class="h-9 px-3 text-purple-700 font-bold text-xs inline-flex items-center underline">查看方案 &rarr;</a>
        </div>
      </section>

      <section class="space-y-3 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">关于运营主体</h2>
        <p class="text-slate-700">GateReady 由 <strong>CSM App Holdings</strong> 独立设计与运营。</p>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div>
            <div class="font-bold text-slate-900 text-xs">CSM App Holdings</div>
            <div class="text-[11px] text-slate-600">唯一官方联系邮箱：<a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a></div>
          </div>
          <div class="flex items-center gap-2.5">
            <a href="${OFFICIAL_SOCIAL_LINKS.facebook}" target="_blank" rel="noopener noreferrer" aria-label="GateReady on Facebook" title="关注 GateReady Facebook" class="w-8 h-8 rounded-xl border border-purple-200 bg-white text-slate-600 hover:text-purple-700 hover:border-purple-400 hover:bg-purple-50 inline-flex items-center justify-center transition-colors">${FACEBOOK_SVG_ICON}</a>
            <a href="${OFFICIAL_SOCIAL_LINKS.instagram}" target="_blank" rel="noopener noreferrer" aria-label="GateReady on Instagram" title="关注 GateReady Instagram" class="w-8 h-8 rounded-xl border border-purple-200 bg-white text-slate-600 hover:text-purple-700 hover:border-purple-400 hover:bg-purple-50 inline-flex items-center justify-center transition-colors">${INSTAGRAM_SVG_ICON}</a>
            <a href="/zh/contact/" class="h-8 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs inline-flex items-center gap-1.5">联系支持团队</a>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/privacy') {
    return `
      <div class="flex items-center justify-between pb-3 border-b border-slate-100 text-xs text-slate-500 font-medium">
        <span>最后更新：2026 年 12 月 4 日</span>
        <span class="font-semibold text-purple-700">CSM App Holdings</span>
      </div>
      <section class="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2.5 mt-4">
        <h2 class="text-sm sm:text-base font-black text-purple-950">隐私摘要一览</h2>
        <ul class="list-disc list-inside space-y-1 text-xs text-slate-700">
          <li><strong>访客模式：</strong>无需注册时，您的行程、重量和行李打包清单仅存储在当前浏览器的本地存储（localStorage）中。</li>
          <li><strong>账户与共享：</strong>登录注册账户后，您的行程、旅行证件夹和同伴共享清单通过 Google Firebase 进行云端同步。</li>
          <li><strong>绝不出售数据：</strong>GateReady 绝不出售、出租或将您的任何个人资料用于数据交易。</li>
          <li><strong>仅发送事务型邮件：</strong>开启后，出发倒计时提醒仅从 alerts@gateready.ca 经 Resend 发送 — 绝不群发广告促销邮件。</li>
          <li><strong>您的隐私权利：</strong>您可以随时通过 csmappholdings@gmail.com 查询、更正或导出个人数据副本（30 天内响应），或在设置中一键永久注销账户。</li>
        </ul>
      </section>
      <section class="space-y-3 mt-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">1. 概述与隐私优先设计原则</h2>
        <p class="text-slate-700 leading-relaxed">
          由 <strong>CSM App Holdings</strong> 运营的 <strong>GateReady（gateready.ca）</strong> 从设计之初便遵循隐私最小化原则。我们认为旅客无需提交非必要的个人隐私，就能轻松、安全地完成行前打包。
        </p>
        <p class="text-xs font-semibold text-emerald-700">GateReady 绝不出售、出租或以任何形式商业化交易您的个人数据。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">2. 我们收集的信息及存储位置</h3>
        <p class="text-xs text-slate-600"><strong>访客用户（未注册登录）：</strong>如您在未注册账户的情况下使用 GateReady，您的所有行程名称、出发日期、行李规格、皮重设置和清单项目均严格保存在本地浏览器的 <code>localStorage</code> 中。</p>
        <p class="text-xs text-slate-600"><strong>注册账户用户：</strong>当您创建免费 GateReady 账户时，我们会收集您的电子邮箱和显示名称。您的行程与清单将通过 Google Firebase Cloud Firestore 进行云端同步，且密码登录账户支持邮箱验证。</p>
        <p class="text-xs text-slate-600"><strong>旅行证件夹（您主动录入的内容）：</strong>若您使用旅行证件夹功能，您自愿保存的常旅客号、快速通关号（KTN / TSA PreCheck / NEXUS）、酒店/租车会员、护照证件备注或到期日以及订位代号（PNR），在登录状态下会同步至 Google Firebase Cloud Firestore 及关联的本地缓存；在访客模式下仅存于您的浏览器本地。</p>
        <p class="text-xs text-slate-600"><strong>同伴与家庭共享：</strong>当您通过邮件邀请旅伴且对方接受邀请后，我们会在 Cloud Firestore 中保存双方的邀请关联记录（邮箱及账户 ID）与共享行程数据，以便受邀成员同步查看和协作打包。</p>
        <p class="text-xs text-slate-600"><strong>Stripe 付费订阅：</strong>所有付费方案结算均由支付服务商 Stripe 安全处理。GateReady 不会接触、接收或保存您的银行卡号或完整卡面信息。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">3. 浏览器本地存储与会话状态</h3>
        <p class="text-xs text-slate-600">我们使用必要的浏览器本地存储来保留您的已打包物品、空箱皮重、单位偏好（lb/kg、°F/°C）、深浅色主题、语言选择及推荐归因信息。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">4. 第三方基础设施服务商</h3>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-slate-600">
          <li><strong>Google Firebase：</strong>提供账户身份认证、安全会话令牌及 Cloud Firestore 云端数据库（存储同步行程、旅行证件夹与同伴共享记录）。</li>
          <li><strong>Stripe：</strong>处理信用卡/借记卡支付、嵌入式结账、订阅周期管理及税费计算。</li>
          <li><strong>Cloudflare：</strong>托管 GateReady 网站与应用接口并执行定时出发提醒任务；在提供安全稳定的传输服务时会处理必要的网络请求技术数据（如 IP 地址及 HTTP 请求头）。</li>
          <li><strong>Resend：</strong>投递事务型出发倒计时提醒邮件（以及您主动发往邮箱的打包清单）；仅接收完成投递所需的收件邮箱与对应行程出发信息。</li>
        </ul>
        <div class="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-900">
          <strong>关于未来广告政策的提示：</strong>若未来阶段引入广告服务，我们将在上线前更新本隐私政策，详细列出相关 Cookie、广告合作方及退出选择。
        </div>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">5. 事务型邮件与出发倒计时提醒</h3>
        <p class="text-xs text-slate-600 leading-relaxed">当已登录账户中的带日期行程启用邮件提醒时，GateReady 会通过 <strong>Resend</strong> 从 <strong>alerts@gateready.ca</strong> 在出发前关键节点（<strong>提前 14 天、7 天、3 天及 24 小时</strong>）发送严格的<strong>事务型</strong>提醒邮件。我们绝不将您的邮箱用于营销群发。</p>
        <p class="text-xs text-slate-600 leading-relaxed"><strong>如何随时退订提醒：</strong>您可在页面顶部铃铛图标 <strong>出发提醒 → 偏好设置</strong> 中一键关闭邮件提醒，也可归档或删除行程，或注销账户。若您致信 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>，我们仅使用该联系邮箱回复您的支持、退款或隐私查阅请求。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">6. 您的个人权利与数据删除</h3>
        <ul class="list-disc list-inside space-y-1.5 text-xs text-slate-600">
          <li><strong>查阅、更正与可携带副本：</strong>请使用注册邮箱致信 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-bold">csmappholdings@gmail.com</a>，申请查阅、修改或导出个人数据。我们将在 <strong>30 天</strong>内处理回复。</li>
          <li><strong>删除单个行程：</strong>您随时可在应用内点击「删除行程」，立即同时从本地和 Cloud Firestore 删除该行程记录。</li>
          <li><strong>永久注销账户：</strong>可随时通过应用内 <strong>设置 → 偏好设置 → 「删除账户并清除云端数据」</strong> 立即抹除个人资料、行程、旅行证件夹与登录凭证；或发送邮件至 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> 请求协助。</li>
        </ul>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">7. 数据保留期限</h3>
        <p class="text-xs text-slate-600 leading-relaxed">我们仅在您的账户存续期间或为实现服务、满足您的请求所必需的期限内保留账户信息。访客模式的数据始终留在您个人浏览器中，从不留存云端。删除行程或注销账户后，线上有效系统中的记录会立即且永久销毁。</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">8. 地理位置信息</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady 绝不采集、追踪或存储您设备的 GPS 精准地理位置信息。</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">9. 跨境数据处理</h3>
        <p class="text-xs text-slate-600 leading-relaxed">我们披露的云端服务商（Google Firebase、Stripe、Cloudflare 与 Resend）会在加拿大及/或美国（及其路由网络所需的全球节点）处理和存储必要服务数据。当数据在您所在司法管辖区以外处理时，须遵守当地适用法律及法院或监管机构的合法调取要求。</p>
      </section>
      <section class="space-y-2.5 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">10. 未成年人隐私保护</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady 不面向 13 周岁以下儿童；在加拿大魁北克省，未满 14 周岁的使用者需经父母或监护人同意方可提供个人资料或创建账户。如发现无意中收集了未获授权的未成年人数据，请立即致信 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>，我们将第一时间删除。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">11. 隐私负责人与联系方式</h3>
        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
          <div class="font-bold text-slate-900">隐私合规负责人 — CSM App Holdings 个人资料保护专员</div>
          <div>运营方：CSM App Holdings</div>
          <div class="font-mono">隐私与客服邮箱：<a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-bold">csmappholdings@gmail.com</a></div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/terms') {
    return `
      <div class="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 font-medium">
        <span>最后更新：2026 年 12 月 7 日</span>
        <span class="font-semibold text-purple-700">CSM App Holdings</span>
      </div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">1. 条款接受</h2>
        <p class="text-slate-700 leading-relaxed">
          本服务条款（简称“条款”）规范您访问与使用由 <strong>CSM App Holdings</strong> 运营的 <strong>GateReady（gateready.ca）</strong> 网站及相关服务。访问或使用 GateReady 即表示您同意受本条款约束；如不同意任何内容，请停止使用本服务。
        </p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">2. 行前规划估算性质与航司最终裁量权</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady 仅作为个人行前行李打包规划、重量估算与自查参考工具提供。所有行李收费、随身行李测量框尺寸、限重规定、空箱自重（皮重）扣除、护照有效期提醒及美国 TSA / 加拿大 CATSA 液体规则核查，均依据公开航司费率表及官方安检指南整理。我们的数据库包含 <strong>${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策记录，涵盖 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司及 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南（Spirit Airlines，已于 2026 年 5 月 2 日停飞）</strong>（仅作参考）。航空公司常随时调整票价类型、免费额度与代码共享执飞规则，机场安检人员对随身物品与液体拥有唯一现场决定权。GateReady 不对最终托运收费、登机口放行或安检结果作任何保证；出发前请务必直接向承运航司确认。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">3. 订阅方案、7 天免费试用与退款政策</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady 提供以下方案：Free Starter（CA$0；1 位旅客、1 个进行中行程、最多 2 件行李、智能重量仪表、TSA 3-1-1 液体规则检查器、63 国现金/刷卡指南、Boeing 737 客舱预览、带水印二维码/PDF 预览）；Silver（CA$1.99/月 或 CA$19.99/年；1 位旅客、2 个进行中行程、不限行李件数、皮重扣除、重新分配行李优化、返程重装、打包模板、10 款主流机型客舱信息、无水印二维码/PDF 导出）；Gold（CA$3.99/月 或 CA$29.99/年；2 位旅客、不限行程、双人旅伴同步）；Platinum（CA$4.99/月 或 CA$39.99/年；不限旅客人数、不限设备家庭共享）。${TRIAL_TERMS_EXACT_ZH} 注册免费账户或启动试用无需绑定银行卡，试用结束绝不会自动扣款，您的所有行程与行李打包清单将完整保留。所有付费订阅均以加元（CAD）通过 <strong>Stripe</strong> 安全扣费，并按选定周期自动续订，您可随时通过账户菜单 &rarr; 管理订阅（Stripe 账单门户）、Stripe 收据邮件或致信 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> 取消续订，并享有 14 天无理由全额退款保证（联系 csmappholdings@gmail.com 将在 3–5 个工作日内原路退回；详见 <a href="/zh/refunds/" class="text-purple-600 underline">退款政策</a>）。</p>
        <p class="text-xs text-slate-600 leading-relaxed"><strong>账户暂停与终止：</strong>如账户违反本条款或滥用系统资源（例如自动化批量抓取、欺诈或绕过权限限制），CSM App Holdings 有权暂停或终止服务；您依据第 4 条及隐私政策随时自主注销账户的权利不受影响。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">4. 访客本地存储与云端同步</h3>
        <p class="text-xs text-slate-600 leading-relaxed">未登录状态下，您的行程、箱包、重量及清单仅保存在浏览器 <code>localStorage</code> 中，不会备份到云端；清空浏览器数据、关闭无痕窗口或更换设备将导致访客数据丢失，CSM App Holdings 对此不承担责任。注册登录后将自动通过 Google Firebase Cloud Firestore 开启个人云端同步，且可随时在 设置 &rarr; 偏好设置 中一键永久删除（详见 <a href="/zh/privacy/" class="text-purple-600 underline">隐私政策</a>）。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">5. 行李防丢二维码标签及功能边界</h3>
        <p class="text-xs text-slate-600 leading-relaxed">可打印的行李防丢二维码标签默认隐藏您的家庭住址，仅编码联系方式（Free 版带水印预览；Silver、Gold 与 Platinum 版享高清无水印导出）。您对标签上填写的联系方式自负其责。GateReady 与 CSM App Holdings 不提供硬件追踪定位、行李保险或遗失寻回担保。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">6. 推荐有礼（Referral）计划条款</h3>
        <p class="text-xs text-slate-600 leading-relaxed">使用专属推荐链接邀请好友注册并完成验证后，好友可立即获得 1 个月免费 Platinum 会员（价值 CA$4.99），您也将自动获赠 1 个月免费 Platinum 会员，双方均无需付费或绑定银行卡。若发现利用重复小号、自动化脚本或自我推荐套利行为，我们有权撤销相应奖励资格。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">7. 合理使用与知识产权</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady 的所有软件代码、界面视觉、品牌标识与航司数据汇编均归 CSM App Holdings 所有。严禁超出常规搜索引擎抓取范围批量爬虫采数、尝试绕过权限或付费限制、复制转售软件资产，或将本服务用于任何违法违规用途。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">8. 免责声明与责任限制</h3>
        <p class="text-xs text-slate-600 leading-relaxed">GateReady 按“现状”与“可用状态”提供，不做任何明示或默示担保。在适用法律允许的最大范围内，CSM App Holdings 不对因使用本服务引发的任何直接、间接、附带或衍生损失负责 — 包括但不限于航空公司加收托运/超重/超尺寸费、被拒绝登机、行李延误/遗失/损毁、安检没收物品、错过转机或浏览器本地数据清除。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">9. 适用法律与管辖权</h3>
        <p class="text-xs text-slate-600 leading-relaxed">本条款以及与 GateReady 相关的任何争议均受加拿大安大略省法律及适用的加拿大联邦法律管辖，且不考虑法律冲突原则。相关争议专属由加拿大安大略省法院审理。</p>
      </section>
      <section class="space-y-3 pt-4 border-t border-slate-200">
        <h3 class="text-xl font-bold text-slate-900">10. 条款变更与联系方式</h3>
        <p class="text-xs text-slate-600 leading-relaxed">我们可能适时修订本条款并更新顶部的“最后更新”日期；继续使用即视为接受修订条款。如有疑问，请联系 CSM App Holdings 唯一官方邮箱：<a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>。</p>
      </section>
    `;
  }

  if (normalizedPath === '/contact') {
    return `
      <div class="text-xs text-slate-500 font-medium">最后更新：2026 年 12 月 4 日</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">联系 GateReady 客户支持</h2>
        <p class="text-slate-700 leading-relaxed">如果您对旅行清单、航空公司行李限额计算、订阅账单或账户管理有任何疑问，欢迎随时联系我们。</p>
      </section>
      <section class="p-6 rounded-3xl bg-purple-50 border border-purple-200 space-y-3 mt-4">
        <div class="text-xs font-bold text-purple-700 uppercase">唯一官方支持邮箱</div>
        <a href="mailto:csmappholdings@gmail.com" class="text-base font-bold text-purple-700 underline block">csmappholdings@gmail.com</a>
        <div class="text-xs text-slate-600">预计回复时间：我们通常会在几个工作日内回复（暂不提供 24/7 实时在线客服）。</div>
      </section>
      <section class="space-y-2 pt-6 border-t border-slate-200 text-xs text-slate-600">
        <h3 class="font-bold text-slate-900 text-sm">运营企业信息：</h3>
        <div><strong>运营实体：</strong>CSM App Holdings · gateready.ca</div>
        <div><strong>客服邮箱：</strong>csmappholdings@gmail.com</div>
        <div><strong>隐私合规负责人：</strong>CSM App Holdings 个人资料保护专员（<a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline font-semibold">csmappholdings@gmail.com</a>）</div>
      </section>
    `;
  }

  if (normalizedPath === '/faq') {
    const formatFaqAnswerHtmlZh = (raw: string): string =>
      raw
        .replace(
          /csmappholdings@gmail\.com/g,
          '<a href="mailto:csmappholdings@gmail.com" class="font-bold underline text-purple-600">csmappholdings@gmail.com</a>'
        )
        .replace(
          /隐私政策（\/zh\/privacy\/?）/g,
          '<a href="/zh/privacy/" class="font-bold underline text-purple-600">隐私政策</a>'
        )
        .replace(
          /(\/zh\/(?:airlines\/[a-z0-9-]+|personal-item-checker|baggage-fee-calculator|carry-on-checker|tsa-liquids-checker|tare-weight|outfit-calculator|packing-list-7-day)\/)/g,
          '<a href="$1" class="font-bold underline text-purple-600">$1</a>'
        );
    const faqCards = MAIN_FAQS_ZH.map(
      (item) => `
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <h3 class="font-bold text-slate-900">${item.question}</h3>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">${formatFaqAnswerHtmlZh(item.answer)}</p>
      </div>
    `
    ).join('');
    const popularCards = POPULAR_BAGGAGE_FAQS_ZH.map(
      (item) => `
      <div${item.id ? ` id="${item.id}"` : ''} class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <h3 class="font-bold text-slate-900">${item.question}</h3>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">${formatFaqAnswerHtmlZh(item.answer)}</p>
      </div>
    `
    ).join('');
    return `
      <div class="text-xs text-slate-500 font-medium">最后更新：2026 年 12 月 15 日</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">常见问题解答</h2>
        <div class="space-y-4 pt-3">
          ${faqCards}
        </div>
      </section>
      <section class="space-y-3 mt-8 pt-6 border-t border-slate-200">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">热门航空公司行李问答</h2>
        <p class="text-xs text-slate-600">直接查看热搜个人物品尺寸对比、随身行李测量框上限、客舱限重与分段托运收费规则。</p>
        <div class="space-y-4 pt-2">
          ${popularCards}
        </div>
      </section>
      <section class="mt-6 p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-slate-700">
        <strong class="text-slate-900">正在对比打包清单应用？</strong> 查看 <a href="/zh/packing-list-apps-compared/" class="font-bold text-purple-700 underline">GateReady、PackPoint、Packr 与 Packing Pro 对比 →</a>
      </section>
    `;
  }

  if (normalizedPath === '/pricing') {
    return `
      <section class="space-y-6">
        <div class="space-y-3 text-center max-w-3xl mx-auto">
          <h2 class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">适合每位旅客的清晰透明方案</h2>
          <p class="text-slate-700 leading-relaxed">${TRIAL_TERMS_EXACT_ZH}</p>
          <div class="pt-1 space-y-1">
            <a href="/zh/?action=new_trip" class="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-purple-600 text-white font-black text-xs">${TRIAL_CTA_LABEL_ZH}</a>
            <div class="text-xs font-semibold text-slate-600">${TRIAL_DROP_NOTE_ZH}</div>
          </div>
        </div>
        <div class="text-center">
          <span class="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">所有付费方案均由 Stripe 以加元 (CAD) 结算 — Silver 低至 CA$1.99/月 或 CA$19.99/年。</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-slate-900">Free Starter (CA$0)</h3>
              <p class="text-[11px] font-semibold text-slate-500">适合偶发旅行、整理基础打包清单的旅客。${TRIAL_DROP_NOTE_ZH}</p>
              <p class="text-xs text-slate-600 mt-1">1 位旅客、1 个进行中行程、最多 2 件行李（1 托运 + 1 随身）、智能重量仪表、TSA 3-1-1 液体规则检查器、${ACTIVE_AIRLINE_COUNT} 家现役航司（+${ARCHIVED_AIRLINE_COUNT} 归档）额度查询、个人云端同步。</p>
            </div>
            <a href="/zh/" class="block text-center py-2 rounded-xl border border-slate-300 text-slate-900 font-bold text-xs">${TRIAL_CTA_LABEL_ZH}</a>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-purple-900">Silver (CA$1.99/月 · CA$19.99/年)</h3>
              <p class="text-[11px] font-semibold text-purple-700">适合单人出差或自由行旅客：不限行李数量、皮重扣除与全面规划工具。</p>
              <p class="text-xs text-slate-600 mt-1">1 位旅客、2 个进行中行程、不限行李与重量仪表、空箱自重（皮重）扣除、重新分配行李优化器、行李防丢二维码标签、10 款机型客舱情报、旅行证件夹、无水印 PDF 打包清单、个人云端同步。</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/zh/pricing/" class="block text-center py-2 rounded-xl bg-purple-600 text-white font-bold text-xs">选择 Silver 月付 (CA$1.99/月)</a>
              <a href="/zh/pricing/" class="block text-center py-1.5 rounded-xl border border-purple-300 text-purple-800 font-semibold text-[11px]">或年付方案 (CA$19.99/年)</a>
              <div class="text-[10px] text-center text-slate-500">Stripe 结算，含 14 天全额退款保证。</div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-amber-50 border-2 border-amber-500 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <div class="text-[10px] font-black uppercase tracking-wider text-amber-700">最受欢迎</div>
              <h3 class="font-bold text-slate-900 mt-0.5">Gold (CA$3.99/月 · CA$29.99/年)</h3>
              <p class="text-[11px] font-semibold text-amber-900">双人结伴轻松打包不重复 — 2 位旅客实时协同同步与不限行程数。</p>
              <p class="text-[11px] text-amber-800">专为情侣与小家庭打造，不限行程与实时同伴协作。</p>
              <p class="text-xs text-slate-600 mt-1">2 位旅客（情侣/旅伴）、不限进行中行程、不限行李与重量仪表、同伴同步（2 人协作），涵盖 Silver 全部功能。</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/zh/pricing/" class="block text-center py-2 rounded-xl bg-amber-500 text-white font-black text-xs">选择 Gold 月付 (CA$3.99/月)</a>
              <a href="/zh/pricing/" class="block text-center py-1.5 rounded-xl border border-amber-300 text-amber-900 font-semibold text-[11px]">或年付方案 (CA$29.99/年)</a>
              <div class="text-[10px] text-center text-slate-500">Stripe 结算，含 14 天全额退款保证。</div>
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2 flex flex-col justify-between">
            <div class="space-y-1.5">
              <h3 class="font-bold text-indigo-900">Platinum (CA$4.99/月 · CA$39.99/年)</h3>
              <p class="text-[11px] font-semibold text-indigo-800">全家全设备共享 — 不限旅客人数与全家跨设备协作打包。</p>
              <p class="text-[11px] text-indigo-700">适合高频商旅人士与多成员大家庭。</p>
              <p class="text-xs text-slate-600 mt-1">不限旅客与家庭成员、不限进行中行程、不限行李与重量仪表、跨多台设备家庭实时共享，涵盖 Gold 全部功能。</p>
            </div>
            <div class="space-y-1.5 pt-2">
              <a href="/zh/pricing/" class="block text-center py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">选择 Platinum 月付 (CA$4.99/月)</a>
              <a href="/zh/pricing/" class="block text-center py-1.5 rounded-xl border border-indigo-300 text-indigo-800 font-semibold text-[11px]">或年付方案 (CA$39.99/年)</a>
              <div class="text-[10px] text-center text-slate-500">Stripe 结算，含 14 天全额退款保证。</div>
            </div>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
          <div class="font-black uppercase tracking-wider text-[11px] text-emerald-700">一年只飞一次？账很好算</div>
          <div class="font-bold text-sm text-slate-900">${FEE_MATH_STATEMENT_ZH}</div>
          <div>${FEE_MATH_YEARLY_FRAME_ZH}</div>
        </div>
        <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <h3 class="text-base font-black text-slate-900">试用、退款与取消须知</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">第 7 天结束后会怎样？</div>
              <p><strong>${TRIAL_DROP_NOTE_ZH}</strong> 注册无需绑卡，您创建的所有行程与清单均会完整保留。</p>
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">14 天退款保证如何办理？</div>
              <p>请在付款后 14 天内通过注册邮箱或附上 Stripe 收据联系 csmappholdings@gmail.com，我们将在 3–5 个工作日内办理 100% 全额退款。</p>
            </div>
            <div class="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
              <div class="font-bold text-slate-900">如何随时取消订阅？</div>
              <p>随时可在账户菜单 &rarr; 管理订阅（Stripe 账单门户）、Stripe 收据邮件中取消，或发送邮件至 csmappholdings@gmail.com 处理。</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/how-it-works') {
    return `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">GateReady 5 步出发行李准备流程</h2>
        <div class="space-y-3 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">1. 创建行程并设定日期</h3>
            <p class="text-xs text-slate-600 mt-1">填写目的地、出发日期与行程名称，立即启用出发倒计时与专属行程打包工作区。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">2. 选择出行方式与执飞航空公司</h3>
            <p class="text-xs text-slate-600 mt-1">从 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（外加 ${ARCHIVED_AIRLINE_COUNT} 份历史归档）及对应票价类型中选择，自动加载公开测量框尺寸与限重。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">3. 添加箱包并扣除空箱自重（皮重）</h3>
            <p class="text-xs text-slate-600 mt-1">自动减去箱包空重（随身箱 5.5–7.0 lb、托运箱 8.5–10.5 lb、个人物品包 1.5–3.0 lb），确保实际总重不超标。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">4. 重量仪表估算与 TSA / CATSA 3-1-1 液体规则核对</h3>
            <p class="text-xs text-slate-600 mt-1">实时监测箱包重量，按出发地法规核对随身液体（美国 TSA ≤ 3.4 fl oz / 100 mL 装入 1 夸脱密封袋；加拿大 CATSA ≤ 100 mL / 100 g 装入 1 升密封袋）— 仅作规划辅助。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">5. 检查出发准备度、重新分配并打印</h3>
            <p class="text-xs text-slate-600 mt-1">查看出发准备度（0–100%），一键按建议重新分配超重箱包内的物品，并生成隐私友好的行李防丢二维码标签。</p>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/demo') {
    return `
      <section class="space-y-4">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">产品交互导览</h2>
        <p class="text-slate-700 leading-relaxed">无需注册或付费即可抢先体验 GateReady：行程总览看板、含空箱自重（皮重）扣除的重量仪表（个人物品 1.5–3.0 lb、随身箱 5.5–7.0 lb、托运箱 8.5–10.5 lb）、TSA / CATSA 3-1-1 液体规则清单、防丢二维码标签与出发准备度跟踪。</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">全部行程集中在一个看板</h3>
            <p class="text-xs text-slate-600 mt-1">进行中行程卡片、出发倒计时、实时合规重量进度条、常用行李箱库与旅行证件夹。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">离家前就心中有数</h3>
            <p class="text-xs text-slate-600 mt-1">对照 ${ACTIVE_AIRLINE_COUNT} 家现役航司 (+${ARCHIVED_AIRLINE_COUNT} 归档) 规则的安全/预警/超重软件仪表，精准扣除空箱皮重。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">从容通过机场安检</h3>
            <p class="text-xs text-slate-600 mt-1">分类清晰的打包清单，内建 3-1-1（≤ 3.4 fl oz / 100 mL）随身液体容量检验。</p>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <h3 class="font-bold text-slate-900">保护隐私的行李防丢二维码标签</h3>
            <p class="text-xs text-slate-600 mt-1">二维码标签可省略家庭住址仅显示有效联系方式（Free 版提供水印预览，Silver+ 解锁高清版）。</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-3 pt-4">
          <a href="/zh/" class="h-10 px-5 rounded-xl bg-purple-600 text-white font-bold text-xs inline-flex items-center">免费开始我的行程</a>
          <a href="/zh/pricing/" class="h-10 px-5 rounded-xl border border-slate-300 text-slate-800 font-bold text-xs inline-flex items-center">查看方案与价格</a>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/cookies') {
    return `
      <div class="text-xs text-slate-500 font-medium">最后更新：2026 年 12 月 4 日</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">Cookie 与浏览器本地存储政策</h2>
        <p class="text-slate-700 leading-relaxed">由 CSM App Holdings 运营的 GateReady（gateready.ca）使用浏览器本地存储保存您的行程数据（gateready_trips_data_v2）、语言设置（gateready_lang）及单位偏好（lb/kg、°C/°F）。用户登录会话使用 Firebase 必要身份令牌，付款环节使用 Stripe 的安全与反欺诈必要 Cookie。GateReady 目前不部署任何分析追踪或广告 Cookie（不会在未经您同意的情况下追踪您的浏览行为）。如未来引入相关 Cookie，我们将提前更新本政策并提供明确的同意开关。</p>
        <p class="text-xs text-slate-600">如有疑问，请发送邮件至 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>。</p>
      </section>
    `;
  }

  if (normalizedPath === '/refunds') {
    return `
      <div class="text-xs text-slate-500 font-medium">最后更新：2026 年 12 月 7 日</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">退款政策与 14 天全额退款保证</h2>
        <p class="text-slate-700 leading-relaxed">所有 GateReady 付费方案（Silver、Gold、Platinum）均享有 14 天无理由全额退款保证。如果您觉得方案未达预期，请发送邮件至 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a> 并附上注册邮箱或 Stripe 收据编号，我们将在 3–5 个工作日内通过 Stripe 为您原路全额退款。</p>
        <p class="text-xs text-slate-600">您随时可以通过 账户菜单 &rarr; 管理订阅（Stripe 账单管理门户）、Stripe 收据邮件或联系 csmappholdings@gmail.com 取消自动续费。${TRIAL_TERMS_EXACT_ZH}</p>
      </section>
    `;
  }

  if (normalizedPath === '/changelog') {
    return `
      <section class="space-y-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">GateReady 更新日志</h2>
        <div class="space-y-4 pt-2">
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-600">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 18 日 — 体验回修与扩展至 76 家航空公司（56 → 76）</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>新增 20 家全球航司（75 家在飞 + 1 家已归档）：</strong>正式上线 AirAsia、Thai Airways、Malaysia Airlines、EgyptAir、Royal Air Maroc、Saudia、Air New Zealand、Virgin Australia、Cebu Pacific、Norwegian、Brussels Airlines、Aegean Airlines、Pegasus Airlines、flydubai、Air Arabia、Gulf Air、ZIPAIR Tokyo、Jetstar Airways、Vueling 与 Condor 的三语指南、费率表及 60 个分航司计算器（各语言站点地图扩充至 178 个页面 / 合计 534 页；53 家提供实测个人物品尺寸，23 家如实标明未公布箱体尺寸）。<em>Scoot</em> 与 <em>Oman Air</em> 因官网公开票价分层费率表暂缺无猜测对齐数据而暂未纳入本批。</li>
              <li><strong>免费随身行李卡片、登录后「保存到行程」与跨语言保留：</strong>所有包含免费头顶随身行李的票价一律呈现「本票价已包含」正面卡片（含 Air Transat Eco Standard，托运 CA$40 / 超重 +CA$100 列为次要参考；Flair Bundle、Flair Bare CA$39/CA$49 与 Porter 保持不变）；访客关闭试用弹窗不再阻塞登录后显示「保存到行程」并附带跳转链接；切换 EN / FR / 中文 时完整保留所选航司、票价、航线、重量与尺寸；在头像菜单与行程总览开放「注销账户并清除云端数据」入口，并修正简体中文核对文案用语。</li>
              <li><strong>Porter 跨大西洋核查结果与 /llms.txt 更新：</strong>补充记录 Porter 跨大西洋托运标准（<code>PorterClassic Basic</code> 首件 CA$85 / 第 2 件 CA$100；<code>PorterClassic Standard</code> 首件免费 CA$0 / 第 2 件 CA$100，官网依据：<a href="https://www.flyporter.com/en-ca/travel-information/baggage" class="underline font-semibold" rel="noopener noreferrer">flyporter.com</a>），并更新 <code>/llms.txt</code> 的 <code>/zh/</code> 镜像与 76 家航司覆盖概况。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">2026 年 12 月 17 日 — Cloudflare _redirects 规则合并整理（无面向用户变更）</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>静态规则前置与构建校验：</strong>将全部 119 条精确静态 301 重定向规则移至 3 条通配符（<code>*</code>）动态规则之前，将 Cloudflare 计算的动态规则数由 120 条降至 3 条，完整保留所有原跳转目标与 301 状态码，并在本地构建新增 90 条动态规则上限校验。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-500">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 15 日 — 简体中文版 /zh/ 全面上线</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>完整 138 个 /zh/ 中文网页镜像：</strong>将全站 138 个公开页面（首页、工具页、说明文档、航空公司目录、行李费用计算器及全部 56 家航司指南与 56 个航司专属计算器）完整译为地道简体中文，统一配置 <code>hreflang="zh-Hans"</code> 与 <code>/sitemap-zh.xml</code>。</li>
              <li><strong>三语界面与邮件同步（EN / FR / 中文）：</strong>全站切换器新增「EN / FR / 中文」，应用工作区、打包清单、出发准备度、分享与支付弹窗以及出发倒计时与验证邮件全线支持简体中文；在未设定个人偏好时，<code>/zh/</code> 访问工具默认启用 <code>kg</code> 与 <code>cm</code>。</li>
              <li><strong>透明定价与航司原币种保留：</strong>所有 GateReady 订阅方案保持加元（CA$）结算不变，56 家航司费率数字与币种同 EN/FR 严格一致，并保留 UK ETA 入境核查及全部已有转换体验。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-400">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 15 日（后续优化）—「票价已包含」提示卡片、结果触发行动呼吁、?airline= 路由与 UK ETA</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>「票价已包含」卡片与按需触发提示：</strong>当某票价类型的随身与第 1 件托运行李均为 CA$0 时显示正面提示且不杜撰任何数字；访客仅在交互后显示试用邀请（并自 12 月 18 日起彻底修复访客关闭弹窗后登录仍持续展示「保存到行程」）；支持通过 <code>/?action=new_trip</code> 一键带入航司、票价、区域与箱包配置。</li>
              <li><strong>?airline= 直达与 540px 窄屏体验优化：</strong>所有计算器与检查器全面解析 <code>?airline=&lt;slug&gt;</code>（含 Flair Airlines 等），精简区域下拉文案消除 540px 截断，衣物规划展开时工具栏保留「+ 添加物品」按钮，并在 <a href="/zh/entry-requirements/" class="underline font-semibold">/zh/entry-requirements/</a> 与证件清单新增 <strong>UK ETA</strong>。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 14 日（转化升级）— 公开表格直连费用提示与 Gold / Platinum 家庭同步清晰度</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>零杜撰的公开费率提示：</strong>在个人物品检查器、衣物计算器及行李费用计算器得出结果后，直接从对应航司×票价×航线费率表提取真实登机口/托运费率。</li>
              <li><strong>可关闭结果行动条与家庭方案高亮：</strong>突出 Gold（2 人同步 CA$3.99/月）与 Platinum（不限人数共享 CA$4.99/月），同时保持只读分享链接在所有方案中永久免费且可随时撤销。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border-2 border-purple-300">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 14 日 — 随身+托运真实双箱分配、其余物品余量、「7天清单」22.9 L 对齐与双重约束重新分配</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li><strong>真实双箱分配与容量提示：</strong>「随身 + 托运」模式在 <a href="/zh/outfit-calculator/" class="underline font-semibold">/zh/outfit-calculator/</a> 与行程工作区分别核算随身箱（35 L / 38 L）与托运箱（65 L / 85 L），新增「其余物品」余量（+0 / +5 / +10 L）与 90% / 100% 装满预警。</li>
              <li><strong>7 天清单（22.9 L）对齐与双重约束优化器：</strong>精准对齐 30.4 L 衣物 − 7.5 L 穿在身上 = 22.9 L 装箱体积（+2.0 L 洗漱科技包 = 24.9 L），并升级同时满足重量上限与升数上限的重新分配算法。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 13 日 — 升数体积模型 (L)、三层衣物轮换、YYZ &rarr; LHR 演示与分享稳定性</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>为硬壳/软布箱包、单个物品与「我的物品」引入体积（L）估算，确保重新分配行李同时核验重量与容积。</li>
              <li>完善 5-4-3-2-1 60 套第三层衣物每日轮换，并在欢迎演示（YYZ &rarr; LHR）展示真实皮重 7.0 lb 与安全一键跨箱转移。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">2026 年 12 月 12 日 — 衣物搭配阶梯（3-2-1 / 3-3-3 / 5-4-3-2-1）、自定义物品库与可撤销分享链接</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>上线双语公共衣物计算器、跨行程复用的「我的物品」重量库，以及全方案通用的只读可撤销分享链接。</li>
              <li>修复导航栏出发提醒铃铛的计数统计与过时提醒「时间已过」状态标记。</li>
            </ul>
          </div>
          <div class="p-4 rounded-2xl bg-purple-50 border border-purple-200">
            <div class="font-bold text-purple-900 text-sm">2026 年 11 月 30 日 – 12 月 10 日 — 扩展至 56 份航司政策、个人物品检查器与 112+ 航司计算器</div>
            <ul class="text-xs text-slate-700 mt-2 space-y-1 list-disc list-inside">
              <li>新增中国国航（Air China）、南方航空（China Southern）、东方航空（China Eastern）、中华航空（China Airlines）、埃塞俄比亚航空、LATAM、Avianca、Copa、IndiGo 等 14 家国际航司，总数达 56 份（55 现役 · 1 归档）。</li>
              <li>推出座椅下方个人物品检查器、每家航司专属费用计算器，并统一全站公制/英制重量加和精度与 Stripe 加元 (CAD) 结算锁定。</li>
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  if (normalizedPath === '/security') {
    return `
      <div class="text-xs text-slate-500 font-medium">最后更新：2026 年 10 月 24 日</div>
      <section class="space-y-3 mt-3">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">安全架构与防护措施</h2>
        <p class="text-slate-700 leading-relaxed">GateReady 以客户端数据隔离、数据最小化与全程加密认证为核心构建。</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>访客模式隔离：</strong>未注册访客的打包清单仅保存在您浏览器本地的 <code>localStorage</code> 中，不会上传至任何云端。
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Firebase 安全认证：</strong>通过加密的 HTTPS/TLS 会话保护注册账户，并支持邮箱验证机制。
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>Stripe 支付合规：</strong>所有银行卡结账均交由符合 PCI-DSS 标准的 Stripe 托管处理，GateReady 不保存任何支付卡信息。
          </div>
          <div class="p-3.5 rounded-xl bg-purple-50 border border-purple-200">
            <strong>绝不出售数据：</strong>我们从不向任何第三方出售或出租您的个人行程信息。
          </div>
        </div>
        <div class="pt-2 text-xs text-slate-600">如需报告安全问题，请致信 <a href="mailto:csmappholdings@gmail.com" class="text-purple-600 underline">csmappholdings@gmail.com</a>。</div>
      </section>
    `;
  }

  if (normalizedPath === '/reviews') {
    return `
      <section class="text-center py-8 space-y-4 max-w-xl mx-auto">
        <h2 class="text-2xl font-black text-slate-900 tracking-tight">旅客真实评价</h2>
        <div class="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-slate-700 text-sm leading-relaxed">
          随着更多已完成认证的旅客使用 GateReady 完成行程，他们的真实使用体验将陆续展示在此处。想抢先成为首批分享体验的用户吗？欢迎创建免费行程，并将反馈发送至 <a href="mailto:csmappholdings@gmail.com" class="font-bold text-purple-600 underline">csmappholdings@gmail.com</a>。
        </div>
      </section>
    `;
  }

  return null;
}
