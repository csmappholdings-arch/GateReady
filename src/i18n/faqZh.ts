import { PlainFaqItem, TsaLiquidRuleRow, CapsulePackingItem } from '../data/faqData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES,
  UNVERIFIED_PERSONAL_DIM_COUNT
} from '../data/airlineGuidesData';

export const TRIAL_CTA_LABEL_ZH = '免费开始 — 7 天 Platinum 试用，无需信用卡';
export const TRIAL_SECONDARY_CTA_LABEL_ZH = '查看方案';
export const TRIAL_DROP_NOTE_ZH = '第 7 天结束后将自动转为 Free 免费版 — 不会向您扣费。';
export const TRIAL_TERMS_EXACT_ZH =
  '免费注册即可自动激活 7 天完整 Platinum 试用，无需绑定信用卡。第 7 天结束后自动降回 Free 免费版 — 不会产生任何扣费。';
export const FEE_MATH_STATEMENT_ZH =
  '单次托运行李超重费通常高达 $100–$150。Silver 方案仅需 CA$19.99/年 — 只要避免一次超重费，就足以抵消 5 年以上的 Silver 订阅费用。';
export const FEE_MATH_YEARLY_FRAME_ZH =
  '即使您每年只出行一次，只要帮您避开一笔 $100–$150 的超重费，全年 Silver 方案就已经值回票价。';

export const MAIN_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '免费账户和 7 天 Platinum 试用如何运作？',
    answer: `GateReady 完全可免费起步。${TRIAL_TERMS_EXACT_ZH} 在 7 天试用有效期内，所有等级功能全部解锁：不限行程数量、不限行李数量、空箱自重（皮重）扣除、智能重新分配行李优化以及行李防丢二维码标签。试用结束后，Free 免费版权益（1 个进行中行程、最多 2 件行李、${ACTIVE_AIRLINE_COUNT} 家现役航司及 ${ARCHIVED_AIRLINE_COUNT} 家归档参考指南的行李额度查询，以及个人云端同步）仍将永久保留。`
  },
  {
    question: '第 7 天试用结束时会发生什么？',
    answer: `${TRIAL_TERMS_EXACT_ZH} 您的行李打包清单会完整保留在账户中，绝不会在不知情下自动续费或扣款。如果您希望继续使用 Silver、Gold 或 Platinum 功能，可随时通过 Stripe 自愿升级；否则您的打包清单与 Free 免费版使用权限将继续长期有效。`
  },
  {
    question: '显示的行李费用是精确金额还是估算值？',
    answer:
      `GateReady 显示的行李费用为根据公开航司费率表计算出的估算值，共收录 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策条目（涵盖 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司及 ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南）。航空公司常会依票价类型（如 Basic Economy 与 Main Cabin 或商务舱）、航线区域（国内线与跨洋线）、常旅客会员等级，以及提前线上预付或机场柜台现场缴费而调整价格。出行前请务必以机票预订确认单或航空公司官网公布的规则为准。`
  },
  {
    question: '如果不注册登录，直接使用 GateReady，我的行李打包清单会怎样？',
    answer:
      '若以访客身份使用而不创建账户，您的行李打包清单与重量设置仅保存在当前浏览器的本地存储（localStorage）中，不会上传至云端服务器。因此，如果您清除浏览器缓存、更换设备或退出无痕隐私模式，访客数据将无法找回。注册免费账户即可通过 Firebase 开启云端同步，随时跨设备访问您的清单。'
  },
  {
    question: 'TSA / CATSA 3-1-1 液体规则检查器如何工作？',
    answer:
      'GateReady 液体检查器是基于您的清单条目和公开安检规定进行比对的规划工具，并非手机摄像头扫描或物理传感器。当您向随身行李添加洗漱用品或非固体食品时，GateReady 会将容器标注容量与出发地国家的规定逐项核对：美国 TSA 3-1-1 液体规则（单瓶 ≤ 3.4 fl oz / 100 mL，装入 1 个 1 夸脱透明可封口塑料袋）或加拿大 CATSA 规定（单瓶 ≤ 100 mL / 100 g，含酸奶等非固体食品，装入 1 个最大 1 升封闭可重复密封透明塑料袋）。TSA 与 CATSA 规则依出发机场所在国家/地区执行，互不替代。GateReady 仅提供行前规划参考，最终能否携带登机一律由机场安检人员现场决定。'
  },
  {
    question: '推荐有礼（Referral）计划如何运作？',
    answer:
      'GateReady 提供公开透明的推荐有礼计划：将您的专属推荐链接分享给好友。好友通过链接注册免费账户后，将立即获得 1 个月免费 Platinum 方案（价值 CA$4.99）；您也将自动获赠 1 个月免费 Platinum 时长。推荐双方均无需输入银行卡或购买任何付费方案即可领取奖励。'
  },
  {
    question: '如何取消订阅？14 天退款保证如何申请？',
    answer:
      '所有付费方案（Silver、Gold、Platinum）均享有 14 天无理由退款保证。如在订阅后 14 天内觉得 GateReady 不符合需求，只需使用注册邮箱或附上 Stripe 收据发送邮件至 csmappholdings@gmail.com，我们即可办理全额退款。您也可以随时在账户菜单 → 管理订阅（Stripe 账单管理门户）、Stripe 电子邮件收据或联系客服取消后续自动续费。'
  },
  {
    question: '为什么行李箱的“空箱自重（皮重）”如此重要？',
    answer:
      '在 GateReady 的软布与硬壳箱预设中，一只空置的随身行李箱自重默认约 5.5 至 7.0 lb（2.5 至 3.2 kg），托运行李箱空箱重约 8.5 至 10.5 lb（3.9 至 4.8 kg），而个人物品包重约 1.5 至 3.0 lb（0.7 至 1.4 kg）。在执行严格限重的航空公司（例如欧洲及亚太航司常见的随身行李限重 15.4 lb / 7 kg）中，还没放进任何衣物前，空箱本身就占用了总额度的 40% 至 50%。GateReady 会自动计入空箱自重（皮重），让估算结果贴近机场值机柜台电子秤上的实际读数。'
  },
  {
    question: '行李额度数据库包含哪些航空公司？',
    answer:
      `GateReady 共收录 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策条目，覆盖 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司（外加 1 份因 2026 年 5 月 2 日停飞而归档的历史参考指南 Spirit Airlines），横跨加拿大、美国、欧洲、亚太、拉美及非洲地区——包括 Air Canada、WestJet、Porter Airlines、Delta Air Lines、United Airlines、American Airlines、Southwest Airlines、British Airways、Air France、Lufthansa、Aer Lingus、Copa Airlines、LATAM Airlines、Ethiopian Airlines、Emirates、Singapore Airlines、IndiGo、Thai Airways、AirAsia、Air New Zealand 等众多航司。`
  },
  {
    question: '如何删除我的账户与个人数据？',
    answer:
      '您可以随时直接在 GateReady 内前往 设置 → 偏好设置 → 「删除账户并清除云端数据」 永久注销账户。删除立即生效且不可恢复——系统会立即抹除您的个人资料、已同步行程、清单、旅行证件夹条目及身份认证记录。完整说明请参阅我们的隐私政策（/zh/privacy/）；您也可使用注册邮箱发送邮件至 csmappholdings@gmail.com，申请查阅、更正或导出您的数据副本（我们将在 30 天内回复）。'
  }
];

export const TSA_LIQUIDS_TABLE_ZH: TsaLiquidRuleRow[] = [
  {
    item: '旅行装洗发水 / 护发素',
    size: '3.0 fl oz (89 mL)',
    carryOnAllowed: 'Yes',
    notes:
      '不超过 3.4 fl oz（100 mL）；请放入 1 个 1 夸脱透明密封袋（美国 TSA）或 1 个 1 升封闭可重复密封透明塑料袋（加拿大 CATSA）。'
  },
  {
    item: '正装大瓶防晒霜',
    size: '6.7 fl oz (200 mL)',
    carryOnAllowed: 'No (Checked Only)',
    notes:
      '即使只剩半瓶，容器标称容量也已超过 3.4 fl oz（100 mL），安检不予放行，请放入托运行李。'
  },
  {
    item: '酸奶、花生酱或枫糖浆',
    size: '150 g / 150 mL',
    carryOnAllowed: 'No (Checked Only)',
    notes:
      '依据加拿大 CATSA（非固体食品限 100 mL / 100 g）与美国 TSA 规则，超过 100 mL / 3.4 fl oz 的涂抹类或流质食品必须托运。'
  },
  {
    item: '隐形眼镜护理液 / 眼药水',
    size: '4.0 fl oz (118 mL) 医疗',
    carryOnAllowed: 'Exempt with Declaration',
    notes:
      '医疗必需液体若超过 3.4 fl oz（100 mL），可在合理用量范围内享受豁免，但须在安检口单独取出申报。'
  },
  {
    item: '气雾罐止汗喷雾 / 干发喷雾',
    size: '5.0 oz (148 mL)',
    carryOnAllowed: 'No (Checked Only)',
    notes:
      '超过 3.4 fl oz / 100 mL 的气溶胶喷雾根据 TSA、CATSA 及航司规范均须置于托运行李中。'
  },
  {
    item: '便携免洗洗手液',
    size: '2.0 fl oz (59 mL)',
    carryOnAllowed: 'Yes',
    notes:
      '允许放入您的 1 夸脱透明拉链袋（美国 TSA）或 1 升可密封透明袋（加拿大 CATSA）内随身携带。'
  },
  {
    item: '液体处方药',
    size: '任意处方规格',
    carryOnAllowed: 'Exempt with Declaration',
    notes:
      '建议保留药房标签并随身携带；过检时将其与普通液体袋分开放置，并向 TSA 或 CATSA 安检员申报。'
  },
  {
    item: '婴儿配方奶 / 母乳',
    size: '超过 3.4 fl oz (100 mL)',
    carryOnAllowed: 'Exempt with Declaration',
    notes:
      '根据 TSA 与 CATSA 规则，行程合理用量可获豁免；请在安检处单独出示接受检查。'
  },
  {
    item: '润唇膏 / 固体止汗棒',
    size: '固体',
    carryOnAllowed: 'Yes',
    notes:
      '非凝胶类的纯固体不受 3-1-1 / 1 L 液体袋限制；但可涂抹的凝胶、乳霜与膏状物计入液体规则。'
  }
];

export const TSA_LIQUIDS_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '美国 TSA 3-1-1 液体规则是什么意思？',
    answer:
      '从美国机场出发的航班，TSA 3-1-1 规定每位乘客随身携带的液体、气溶胶和凝胶单瓶容器不得超过 3.4 fl oz（100 mL），所有容器必须装入 1 个 1 夸脱（quart）透明可封口塑料袋中，每人限带 1 袋。TSA 与 CATSA 规则依出发国家/地区而定且不可互换，安检现场最终决定权归 TSA 安检人员所有。官方说明：tsa.gov/travel/security-screening/liquids-aerosols-gels-rule。'
  },
  {
    question: '加拿大 CATSA 对应 TSA 3-1-1 的规定是什么？',
    answer:
      '从加拿大机场出发的航班，CATSA 允许液体、气溶胶、凝胶及非固体食品（如酸奶、抹酱、糖浆等）装在容量不超过 100 mL 或 100 g 的容器中，并轻松放入 1 个最大容量为 1 升（1 L）的透明封闭可重复密封塑料袋，每人限 1 袋。CATSA 与美国 TSA 属于不同国家的独立安检标准，依出发机场执行，最终由 CATSA 安检人员现场裁定。官方说明：catsa-acsta.gc.ca/en/what-can-bring/liquids-non-solid-food-personal-items。'
  },
  {
    question: '安检看容器标称容量还是瓶内剩余液体量？',
    answer:
      '安检人员一律按瓶身印刷的容器最大标称容量执行检查。例如容量为 6.7 fl oz（200 mL）但只剩一半的瓶子，因容器标称规格超过 3.4 fl oz（100 mL）仍可能被安检扣留。'
  },
  {
    question: '使用 GateReady 就能保证通过安检吗？',
    answer:
      '不能保证。GateReady 是根据清单条目比对规则的参考工具（非摄像头或物理检测仪），旨在帮您在出发前提前筛查超过 3.4 fl oz（100 mL）的瓶罐。安检现场的最终放行决定权完全由 TSA、CATSA 或当地机场安检人员行使。'
  },
  {
    question: '哪些液体可以豁免 3.4 fl oz（100 mL）上限？',
    answer:
      '液体处方药、隐形眼镜护理液等医疗必需液体，以及婴儿配方奶、母乳与幼儿泥状辅食，在 TSA 与 CATSA 规则下只要用量合理且在安检口单独出示申报，均可豁免 3.4 fl oz（100 mL）上限。'
  }
];

export const CARRY_ON_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '航空公司的随身行李尺寸包含滚轮和拉杆手柄吗？',
    answer:
      '包含。航司公布的随身行李测量框（Sizer）上限涵盖箱体外部的所有滑轮、顶部与侧边提手以及鼓出的外侧口袋。标称 21 英寸的拉杆箱若算上滑轮增加了 1.5 英寸，在登机口测量框处仍可能被判超规。'
  },
  {
    question: '哪些航司会对随身行李称重，哪些没有固定限重？',
    answer:
      'Air Canada、WestJet、Delta Air Lines、United Airlines、American Airlines 和 Air Transat 等北美传统主流航司通常不设固定数字限重，只要您能自行将行李举起放入头顶行李架即可；而 Porter Airlines（20 lb）、Lufthansa Group（17.6 lb）以及 Singapore Airlines、Qantas 等亚太航司（15.4 lb / 7 kg）则会严格执行随身行李称重上限。'
  },
  {
    question: '哪些票价类型不包含头顶行李架上的大件随身行李？',
    answer:
      'Air Canada Basic（北美及阳光航线）、WestJet UltraBasic（加拿大及美国航线）、United Basic Economy（多数美国国内航班）、Frontier Basic、未加购 Priority 的 Ryanair、easyJet 标准基础票以及 Finnair Superlight 均仅允许携带 1 件可放入前排座椅下方的个人物品，除非另行升级或付费加购头顶行李架额度。'
  },
  {
    question: '空箱自重（皮重）会占用多少随身行李限重额度？',
    answer:
      '在默认预设中，一只空置的软布随身行李箱重 5.5 lb，硬壳万向轮随身行李箱重 7.0 lb。如果航司对随身行李限重 22 lb（10 kg），还没装入任何衣服，硬壳空箱就已经占掉了约 32% 的可用重量额度。'
  },
  {
    question: 'GateReady 会调用手机摄像头来测量我的行李箱吗？',
    answer:
      `不会。GateReady 将您选择的行李规格及航空公司，与经核实的航司测量框尺寸和限重参考数据库（${ACTIVE_AIRLINE_COUNT} 家现役航司 + ${ARCHIVED_AIRLINE_COUNT} 份归档参考指南）进行比对。`
  }
];

export const PACKING_7_DAY_CAPSULE_ZH: CapsulePackingItem[] = [
  {
    category: '上衣 (5)',
    item: '透气 T 恤 / Polo 衫 / 衬衫',
    quantity: 5,
    unitWeightLbs: 0.4,
    unitVolumeLiters: 1.2,
    notes: '速干或中性百搭色系，可与每条下装自由组合'
  },
  {
    category: '下装 (4)',
    item: '旅行休闲裤、牛仔裤与短裤 / 半身裙',
    quantity: 4,
    unitWeightLbs: 1.0,
    unitVolumeLiters: 1.8,
    notes: '乘机当天将最重的长裤（如牛仔裤）穿在身上（可省约 1.8 L 空间）'
  },
  {
    category: '外搭叠穿 (3)',
    item: '轻量可压缩外套、开衫与针织毛衣',
    quantity: 3,
    unitWeightLbs: 0.9,
    unitVolumeLiters: 2.2,
    notes: '登机时直接穿着外套或风衣，减轻箱重并节省约 2.2 L 体积'
  },
  {
    category: '鞋履 (2)',
    item: '徒步运动鞋 + 休闲正装鞋',
    quantity: 2,
    unitWeightLbs: 1.6,
    unitVolumeLiters: 3.5,
    notes: '出行当天穿较重的运动鞋（可省约 3.5 L），箱内只装轻便备用鞋'
  },
  {
    category: '正装 / 泳装 (1)',
    item: '泳衣或正装套装',
    quantity: 1,
    unitWeightLbs: 0.6,
    unitVolumeLiters: 1.2,
    notes: '完善 5-4-3-2-1 胶囊衣橱而不占额外体积'
  },
  {
    category: '贴身衣物 (8)',
    item: '内衣裤与袜子（8 套/双）',
    quantity: 8,
    unitWeightLbs: 0.125,
    unitVolumeLiters: 0.3,
    notes: '按晚数 + 1 套备用卷折后收入单个压缩收纳袋'
  },
  {
    category: 'TSA / CATSA 液体',
    item: '3-1-1 / 1 L 透明袋（洗发水、牙膏、洁面 ≤ 100 mL）',
    quantity: 1,
    unitWeightLbs: 1.1,
    unitVolumeLiters: 1.0,
    notes: '放在箱顶易取位置便于安检（+1.0 L 洗漱包体积）',
    isKit: true
  },
  {
    category: '数码与证件',
    item: '护照、充电器、转换插头与充电宝',
    quantity: 1,
    unitWeightLbs: 1.4,
    unitVolumeLiters: 1.0,
    notes: '锂电池充电宝严禁托运，必须随身携带入客舱（+1.0 L 数码包体积）',
    isKit: true
  }
];

export const PACKING_LIST_7_DAY_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '什么是适用于 7 天随身行李出行的 5-4-3-2-1 打包法？',
    answer:
      '5-4-3-2-1 胶囊衣橱清单包含 5 件上衣、4 件下装、3 件外搭层、2 双鞋与 1 套泳装或正装（外加 8 套内衣裤与袜子）。仅用 14 件核心衣物（上衣 × 下装 × 外搭层 = 5 × 4 × 3），即可交叉搭配出高达 60 套不重样的日常穿搭组合。'
  },
  {
    question: '7 天随身行李胶囊清单装进箱子大概有多重、占多少升体积？',
    answer:
      '扣除出行当日身上所穿衣物前，整套 5-4-3-2-1 衣橱预估总重约 13.5 lb、约 30.4 L。登机时穿在身上的最重运动鞋、牛仔裤与外搭外套可带出约 3.5 lb 与约 7.5 L，使箱内实际衣物降至约 10.0 lb 与约 22.9 L（加上 2.0 L 的 TSA 3-1-1 洗漱与数码包后合计约 12.5 lb 与约 24.9 L）——约占 38 L 软布随身箱（含 5.5 lb 空箱自重共 18.0 lb 毛重）的 66%，或 35 L 硬壳箱（含 7.0 lb 空箱自重共 19.5 lb 毛重）的 71%，稳稳低于 20 至 22 lb 的航司随身行李限重。'
  },
  {
    question: '如果我搭乘的航司将随身行李严格限重在 15.4 lb（7 kg）怎么办？',
    answer:
      '请改用更轻便的 5.5 lb 软布登机箱或 1.5 lb 个人双肩背包，登机时穿戴好最重的运动鞋、牛仔裤和外套，并将较重的充电设备与洗漱袋挪入前排座椅下方的个人物品包中。'
  },
  {
    question: '可以在 GateReady 应用内自定义 5-4-3-2-1 胶囊数量吗？',
    answer:
      '可以。在 GateReady 任意行程的打包清单内，您均可通过加减按钮动态调整上衣、下装、外搭与鞋履数量，将生成的胶囊清单直接装入所选随身或托运行李，并实时更新含空箱自重（皮重）的重量与容量余量。'
  }
];

export const FLAIR_BAGGAGE_FAQS_ZH: PlainFaqItem[] = [
  {
    question: 'Flair Airlines 托运行李多少钱？',
    answer:
      '在加拿大、美国及阳光航线的 Flair Bare Fare 无捆绑基础票价上，线上预订第 1 件托运行李（限重 50 lb / 23 kg，总线性尺寸 62 英寸 / 158 cm）起步价为 CA$49，第 2 件起步价为 CA$69（机场柜台购买价格更高）。重量在 51–70 lb 或超 62 线性英寸的行李加收 +CA$99 超重/超规费。购买 Flair Bundle 套餐可能已包含 1 件托运行李。'
  },
  {
    question: 'Flair Airlines 的个人物品尺寸限制是多少？',
    answer:
      'Flair Airlines 免费个人物品（随身小包）的最大尺寸限制为 17 x 13 x 6 in（43 x 33 x 15 cm），限重 15.5 lb（7 kg）。每张机票均免费包含 1 件个人物品，且必须能完整放入您前排座椅下方。'
  },
  {
    question: '在 Flair Airlines，个人随身小包算作随身行李吗？',
    answer:
      '不算 —— 在 Flair Airlines，放置在座椅下方的个人物品（17 x 13 x 6 in / 43 x 33 x 15 cm，限重 15.5 lb / 7 kg）与放入头顶行李架的随身行李（21.5 x 15.5 x 9 in / 55 x 40 x 23 cm，限重 22 lb / 10 kg）分别计算。每张 Flair 机票均免费附带 1 件个人物品；而在 Bare Fare 上携带头顶随身行李需另外付费（线上起步 CA$39，Bundle 套餐已含）。若个人物品超过 17 x 13 x 6 in 或无法顺畅放入登机口测量框，现场将被要求按机场柜台费率补缴随身或托运费。'
  }
];

export const PERSONAL_ITEM_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '“个人物品”和“随身行李”有什么区别？',
    answer:
      '个人物品是指能完全塞进前排座椅下方的小型包袋（如双肩包、手袋、电脑包或托特包），在绝大多数票价（包括 Basic 和 UltraBasic）中均可免费携带。随身行李则需放入头顶行李架，在超低成本航司及基础经济舱票价上常需额外付费或被排除。'
  },
  {
    question: 'Flair、WestJet、Air Transat、Sun Country 和 Air Canada 的个人物品尺寸限制分别是多少？',
    answer:
      '经核查的官方尺寸：Air Canada 与 Flair Airlines 均允许 17 × 13 × 6 in（Flair 为 43 × 33 × 15 cm，限重 15.5 lb / 7 kg；Air Canada 为 43 × 33 × 16 cm），WestJet 为 16 × 13 × 6 in（41 × 33 × 15 cm），Air Transat 为 17 × 12 × 5 in（43 × 31 × 13 cm），Sun Country Airlines 为 17 × 13 × 9 in（43 × 33 × 23 cm）。'
  },
  {
    question: '个人物品尺寸包含滚轮、提手和肩带吗？',
    answer:
      '包含。机场登机口测量框测量的是包袋的整体外廓尺寸，包括滚轮、提手及塞鼓的外袋。略高于 17 英寸的软质双肩包，只有在无需强行按压即可平滑塞入金属框时才可通过检查。'
  },
  {
    question: `为什么此工具中有 ${UNVERIFIED_PERSONAL_DIM_COUNT} 家航司没有显示经核查的 长 × 宽 × 高 尺寸？`,
    answer:
      `包括 Alaska Airlines、Hawaiian Airlines、Virgin Atlantic、ANA、Japan Airlines、Korean Air、Qantas、Qatar Airways、Etihad Airways、Air India、Asiana Airlines、Ethiopian Airlines、Aeromexico、Air China、China Southern Airlines、China Eastern Airlines、IndiGo、Malaysia Airlines、EgyptAir、Saudia、Aegean Airlines、Gulf Air 与 Jetstar 在内的 ${UNVERIFIED_PERSONAL_DIM_COUNT} 家航司未在我们的已核查费率表中公布当前统一的长 × 宽 × 高数字框尺寸——因此 GateReady 诚实标注“暂无已核查尺寸记录 — 出行前请直接向航空公司确认政策”，而绝不捏造任何数字。`
  },
  {
    question: '哪些航空公司对个人物品有单独限重或合并限重？',
    answer:
      '多数北美传统航司不单独称量个人物品，但以下航司设有明确重量上限：Flair（15.5 lb / 7 kg）、Turkish Airlines（8.8 lb / 4 kg）、TAP Air Portugal 与 LOT Polish Airlines（4.4 lb / 2 kg）、Etihad（11 lb / 5 kg）、Air India 与 IndiGo（6.6 lb / 3 kg）、EVA Air（11 lb / 5 kg）、British Airways（50 lb / 23 kg）；此外还有合并计算随身行李 + 个人物品总重的航司：Air France / KLM（26.4 lb / 12 kg）、ANA / JAL / Korean Air（22 lb / 10 kg）以及 Finnair（17.6 lb / 8 kg）。'
  }
];

export const POPULAR_BAGGAGE_FAQS_ZH: PlainFaqItem[] = [
  {
    id: 'flair-personal-item-size',
    question: 'Flair Airlines 的个人物品最大能带多大？',
    answer:
      'Flair Airlines 每张机票均免费包含 1 件个人物品，最大尺寸 17 × 13 × 6 in（43 × 33 × 15 cm）、限重 15.5 lb（7 kg）。可使用 /zh/personal-item-checker/ 或查阅 /zh/airlines/flair-airlines-baggage/ 进行核对。'
  },
  {
    id: 'air-canada-carry-on-size',
    question: 'Air Canada（加拿大航空）随身行李的尺寸和重量限制是多少？',
    answer:
      'Air Canada 允许放入头顶行李架的随身行李最大尺寸为 21.5 × 15.5 × 9 in（55 × 40 × 23 cm，含滑轮与提手），只要能自行举放进头顶柜即不设固定数字限重（个人物品上限 17 × 13 × 6 in）。详情见 /zh/airlines/air-canada-baggage/。'
  },
  {
    id: 'air-canada-basic-carry-on',
    question: 'Air Canada Basic 基础票价包含随身行李吗？',
    answer:
      '在北美及阳光航线上，Air Canada Basic 票价仅免费包含 1 件座椅下方个人物品（17 × 13 × 6 in）—— 若携带大件随身行李到登机口须缴纳 CA$65 登机口托运费。跨大西洋/其他国际长途航线的 Basic 票价则仍包含头顶随身行李。'
  },
  {
    id: 'westjet-ultrabasic-personal-item',
    question: 'WestJet UltraBasic 的个人物品尺寸和托运行李费是多少？',
    answer:
      'WestJet UltraBasic 在加拿大、美国及阳光航线上仅免费包含 1 件最大 16 × 13 × 6 in（41 × 33 × 15 cm）的个人物品，不含头顶随身行李；线上预付托运行李 CA$50 起（第 1 件）/ CA$75 起（第 2 件），而 Econo 票价线上预付第 1 件起步价为 CA$40。详情见 /zh/airlines/westjet-baggage/。'
  },
  {
    id: 'air-transat-carry-on-size',
    question: 'Air Transat 的个人物品与随身行李尺寸限制是多少？',
    answer:
      'Air Transat 允许 1 件座椅下方个人物品（最大 17 × 12 × 5 in / 43 × 31 × 13 cm）以及 1 件头顶随身行李（最大 20 × 15.7 × 9 in / 51 × 40 × 23 cm），比常见的 21.5 英寸拉杆箱略短。请注意 Eco Budget 在加拿大、美国与南方航线不包含头顶随身行李（/zh/airlines/air-transat-baggage/）。'
  },
  {
    id: 'sun-country-personal-item-fee',
    question: 'Sun Country Airlines 的个人物品免费吗？',
    answer:
      '免费 —— Sun Country 免费包含 1 件座椅下方个人物品，最大尺寸 17 × 13 × 9 in（43 × 33 × 23 cm）。头顶随身行李（最大 24 × 16 × 11 in，限重 35 lb / 15.9 kg）线上起价约 $30 USD，第 1 件托运行李（50 lb）线上起价约 $35 USD（/zh/airlines/sun-country-airlines-baggage/）。'
  },
  {
    id: 'porter-carry-on-limit',
    question: 'Porter Airlines 会对随身行李称重吗？',
    answer:
      '会的 —— Porter Airlines 对 Standard 与 Reserve 票价下的随身行李（21.5 × 15.5 × 9 in）执行约 20 lb（9 kg）上限要求，而 PorterClassic Basic（北美/阳光航线）仅包含 1 件 17 × 13 × 6 in 的座椅下方个人物品（/zh/airlines/porter-airlines-baggage/）。'
  },
  {
    id: 'checked-bag-50lb-limit',
    question: '主流航空公司标准托运行李的重量和尺寸上限是多少？',
    answer:
      '绝大多数北美与欧洲航司对经济舱标准托运行李限重 50 lb（23 kg）、三边之和 62 线性英寸（158 cm），但 Frontier 等低成本航司执行更严格的 40 lb（18.1 kg）上限；商务舱与头等舱通常可提升至 70 lb（32 kg）。'
  },
  {
    id: 'overweight-baggage-cost',
    question: '51 至 70 lb 的超重托运行李通常要加收多少钱？',
    answer:
      '在常规北美航司（如 Air Canada、WestJet、Delta、United、American Airlines）上，51–70 lb（23–32 kg）的超重行李单程通常加收 +$100 左右；而在执行 40 lb 上限的航司（如 Frontier），超过 41 lb 即进入超重计费档（41–70 lb）。'
  },
  {
    id: 'british-airways-cabin-weight',
    question: 'British Airways（英国航空）的随身行李和托运行李限重是多少？',
    answer:
      'British Airways 允许 1 件随身行李（22 × 18 × 10 in / 56 × 45 × 25 cm）外加 1 件个人物品（16 × 12 × 6 in / 40 × 30 × 15 cm），单件最高均可达 50 lb（23 kg）——属于欧洲最宽松的客舱限重标准——同时标准经济舱托运行李限重同样为 50 lb（23 kg）（/zh/airlines/british-airways-baggage/）。'
  },
  {
    id: 'ana-jal-combined-cabin-weight',
    question: 'ANA 与 Japan Airlines（JAL）的 22 lb（10 kg）客舱合并限重怎么算？',
    answer:
      'ANA 全日空与 Japan Airlines 日本航空会将您的头顶随身行李和个人物品合并计算，客舱总重量不得超过 22 lb（10 kg）。出发前把两件客舱行李放在一起称重，能避免值机或登机口超重尴尬。'
  },
  {
    id: 'europe-asia-15lb-carry-on',
    question: '哪些航空公司执行 15.4 lb（7 kg）或 17.6 lb（8 kg）的随身行李限重？',
    answer:
      '包括 Singapore Airlines、Qantas、Cathay Pacific、Emirates 与 IndiGo 在内的众多亚太及中东航司将随身行李限重在 15.4 lb（7 kg）；Lufthansa Group（含 SWISS）与 Turkish Airlines 则严格执行 17.6 lb（8 kg）上限。'
  },
  {
    id: 'wheels-handles-bag-sizer',
    question: '航司尺寸测量框算不算滚轮和拉杆？',
    answer:
      '算 —— 航司公布的个人物品与随身行李最大尺寸均已涵盖滚轮、顶部/侧边提手及外置鼓包。出发前可用 /zh/carry-on-checker/ 或 /zh/personal-item-checker/ 核对从头到尾的整箱外部尺寸。'
  },
  {
    id: 'tsa-catsa-311-difference',
    question: '美国 TSA 3-1-1 和加拿大 CATSA 液体规则完全一样吗？',
    answer:
      '两者均要求单瓶液体不超过 3.4 fl oz / 100 mL 且每人限 1 个透明袋，但美国 TSA 规定使用 1 夸脱透明自封袋，而加拿大 CATSA 规定最大 1 升可重复密封透明塑料袋，并明确将 100 g 以下的非固体食品纳入管控（/zh/tsa-liquids-checker/）。'
  },
  {
    id: 'empty-suitcase-tare-impact',
    question: '一只空行李箱本身大概占多少重量？',
    answer:
      '常见空箱自重（皮重）约：个人双肩包 1.5–3.0 lb、软布随身箱 5.5 lb、硬壳随身箱 7.0 lb、大型托运行李箱 8.5–10.5 lb（/zh/tare-weight/）。如需精简 1 至 30 晚行程的衣物重量，欢迎试用 /zh/outfit-calculator/。'
  },
  {
    id: 'calculator-estimate-accuracy',
    question: '如何按具体票价类型和航线估算托运行李费？',
    answer:
      '打开 GateReady 免费的 /zh/baggage-fee-calculator/（或任意航司专属计算器页面），依次选择航空公司、航线区域与票价类型，即可对比线上预付参考费用——最终费用仍请以购票确认单为准。'
  },
  {
    id: 'spirit-airlines-archived-status',
    question: '为什么 Spirit Airlines 在 GateReady 中显示为“已归档”？',
    answer:
      `Spirit Airlines 已于 2026 年 5 月 2 日停止航班运营；GateReady 在 ${TOTAL_AIRLINE_POLICY_ENTRIES} 份航司政策条目（${ACTIVE_AIRLINE_COUNT} 家现役航空公司 + ${ARCHIVED_AIRLINE_COUNT} 份历史归档指南）中仅将其作为历史参考数据保留。`
  }
];

export const OUTFIT_CALCULATOR_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '3 晚、5 晚或 7 晚的行程分别建议带多少套衣服？',
    answer:
      '建议按阶梯胶囊搭配：1–3 晚使用 3-2-1 法则（3 上衣、2 下装、1 外搭），4–5 晚使用 3-3-3 法则（3 上衣、3 下装、3 外搭），6 晚及以上使用 5-4-3-2-1 胶囊清单（5 上衣、4 下装、3 外搭、2 双鞋及 1 套泳装或正装）。'
  },
  {
    question: '旅途中途洗一次衣服可以少带多少行李？',
    answer:
      '途中洗一次衣服可显著精简件数与行李重量——例如 4 晚休闲行程开启洗烘后，衣物需求可从 3 上衣、3 下装、3 外搭、5 套内衣降至 2 上衣、2 下装、2 外搭、3 套内衣，直接减重约 2.9 lb。'
  },
  {
    question: '每日穿搭轮换会同步更新 GateReady 的行李重量仪表吗？',
    answer:
      '会的。在任意行程的打包清单中，调整每日分配的上衣、下装或外搭层，都会立即重新计算所需衣物总件数，并实时更新 GateReady 的行李重量刻度与空箱自重（皮重）余量。'
  }
];
