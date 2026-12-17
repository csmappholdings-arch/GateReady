import { CashOrCardCountry } from '../data/cashOrCardTypes';

export interface CashOrCardCountryZh {
  nameZh: string;
  currencyNameZh: string;
  acceptanceSummaryZh: string;
  cashNeededZh: string;
  tippingNormZh: string;
  atmGuidanceZh: string;
  cashMandatoryForZh: string[];
  aliasesZh: string[];
}

export const CASH_OR_CARD_ZH: Record<string, CashOrCardCountryZh> = {
  ca: {
    nameZh: '加拿大',
    currencyNameZh: '加元',
    acceptanceSummaryZh: '非接触式刷卡（Interac Flash、Visa、Mastercard、Apple/Google Pay）几乎随处可用；美国运通（Amex）主要用于大型连锁品牌和酒店。',
    cashNeededZh: '极少（约 CA$15–CA$25 备用零钱）。仅在乡村农夫市集、少数只收现金的中式茶餐厅/烘焙店或投币寄存柜有用。',
    tippingNormZh: '堂食餐厅与酒吧通常按税前金额给 15%–20%（刷卡机有提示）；酒店行李员每件行李 CA$2–CA$5。',
    atmGuidanceZh: '优先使用五大银行 ATM（RBC、TD、BMO、Scotiabank、CIBC），并拒绝动态货币转换（始终选择以 CAD 结算）。',
    cashMandatoryForZh: ['乡村路边小农摊', '投币式寄存柜或自助洗衣房', '街头艺人及小型市集摊位'],
    aliasesZh: ['加拿大', '多伦多', '蒙特利尔', '温哥华', '卡尔加里', '渥太华', '魁北克', '班夫', '哈利法克斯']
  },
  us: {
    nameZh: '美国',
    currencyNameZh: '美元',
    acceptanceSummaryZh: '信用卡和移动支付在零售、交通和餐饮业普遍通行；部分商户会加收 2%–3.5% 的信用卡附加费。',
    cashNeededZh: '较低（约 US$20/天，多备 1 美元和 5 美元纸币），主要用于小费、餐车、代客泊车和偶见现金折扣小店。',
    tippingNormZh: '堂食正餐标准小费为 18%–22%；酒吧每杯 US$1–US$2；客房清洁 US$2–US$5/晚；行李员每件 US$2。',
    atmGuidanceZh: '使用大银行网点 ATM（Chase、Bank of America、Citibank、Wells Fargo），避开便利店高手续费私人取款机，并拒绝 DCC 货币转换。',
    cashMandatoryForZh: ['酒店客房与代客泊车小费', '只收现金的社区烘焙店和餐车', '部分收费桥梁及乡村停车计时器'],
    aliasesZh: ['美国', '纽约', '洛杉矶', '迈阿密', '芝加哥', '拉斯维加斯', '奥兰多', '旧金山', '波士顿', '西雅图', '夏威夷']
  },
  mx: {
    nameZh: '墨西哥',
    currencyNameZh: '墨西哥比索',
    acceptanceSummaryZh: '大城市和度假区酒店、超市及正餐餐厅接受 Visa 与 Mastercard；Amex 接受度较低，小店偏好现金。',
    cashNeededZh: '中等（每日约等值 US$30–US$50 的 50–200 MXN 小面额比索）。街头美食、市集、小巴及出租车必备。',
    tippingNormZh: '餐厅小费（propina）10%–15%；行李员每件 20–50 MXN；客房 20–50 MXN/天；加油站/装袋员 10–20 MXN。',
    atmGuidanceZh: '选择银行网点或商场内的大行 ATM（BBVA、Santander、Banorte、Citibanamex），屏幕提示转换美元/加元时务必选“Decline Conversion”。',
    cashMandatoryForZh: ['街头玉米饼摊、露天市集与海滩小贩', '本地出租车与小巴（Colectivo）', '高速公路收费站及公共洗手间'],
    aliasesZh: ['墨西哥', '坎昆', '墨西哥城', '普拉亚德尔卡曼', '图卢姆', '巴亚尔塔港', '瓦哈卡', '瓜达拉哈拉']
  },
  cr: {
    nameZh: '哥斯达黎加',
    currencyNameZh: '哥斯达黎加科朗',
    acceptanceSummaryZh: '酒店、一日游、国家公园及咖啡馆广泛接受 Visa 与 Mastercard；偏远海滩小镇及本地餐馆（Soda）偏好科朗或美元。',
    cashNeededZh: '中等（每日等值 US$25–US$35 的科朗，或品相完好无破损的 5/10/20 美元现钞）。',
    tippingNormZh: '餐厅账单依法已含 10% 服务费；服务极佳可酌情另加 5%–10%；导游每人 US$5–US$10。',
    atmGuidanceZh: '在 BAC Credomatic 或 Banco Nacional ATM 取现科朗，避免小店用美元找零时汇率吃亏；拒绝 DCC。',
    cashMandatoryForZh: ['非正规看车员（Guachimanes）', '乡村本地餐馆与水果摊', '国家公园周边短途接驳巴士'],
    aliasesZh: ['哥斯达黎加', '圣何塞', '利比里亚', '拉福图纳', '阿雷纳尔', '塔马林多']
  },
  do: {
    nameZh: '多米尼加共和国',
    currencyNameZh: '多米尼加比索',
    acceptanceSummaryZh: '度假村和城市高档餐厅接受 Visa/Mastercard；本地市集、出租车、海滩项目及各类小费主要依赖现金。',
    cashNeededZh: '中等（US$30–US$50/天）。建议多带崭新的 1 美元和 5 美元纸币用于度假村小费，区外消费可取当地比索 DOP。',
    tippingNormZh: '餐厅账单常已含 10% 法定服务费，满意可另给 10%；客房 US$2–US$5/天，饮品/行李 US$1–US$2。',
    atmGuidanceZh: '优先使用度假村或商场内的 Banco Popular 或 Banreservas ATM，避开街边独立机具，拒绝美元货币转换。',
    cashMandatoryForZh: ['度假村员工及机场接驳小费', '度假区外围出租车与摩的', '手工艺市集与海滩摊贩'],
    aliasesZh: ['多米尼加', '蓬塔卡纳', '圣多明各', '普拉塔港']
  },
  jm: {
    nameZh: '牙买加',
    currencyNameZh: '牙买加元',
    acceptanceSummaryZh: '大型酒店和免税商场接受 Visa/Mastercard；路边烤肉摊、手工艺品市场与独立司机仅收现金。',
    cashNeededZh: '中等（每日等值 US$25–US$45 的牙买加元或整洁小额美元）。本地消费用牙买加元 JMD 找零更划算。',
    tippingNormZh: '非全包型餐厅 10%–15%；司机、导游与客房 US$2–US$5/天（全包酒店请先确认酒店小费规定）。',
    atmGuidanceZh: 'NCB 和 Scotiabank Jamaica ATM 较可靠；选择提取 JMD 并拒绝 DCC 动态转换。',
    cashMandatoryForZh: ['手工艺品集市与路边烤鸡摊', '本地固定路线出租车', '瀑布与户外向导小费'],
    aliasesZh: ['牙买加', '蒙特哥贝', '尼格瑞尔', '奥乔里奥斯', '金斯敦']
  },
  co: {
    nameZh: '哥伦比亚',
    currencyNameZh: '哥伦比亚比索',
    acceptanceSummaryZh: '波哥大、麦德林和卡塔赫纳商场及餐厅普遍支持芯片与非接触刷卡；出租车、街头小吃及小镇需用比索现金。',
    cashNeededZh: '中等（每天约 100,000–150,000 COP，约合 US$25–US$35），备好 1 万至 2 万比索小钞。',
    tippingNormZh: '服务员常问“incluye el servicio?”，回答“是”即在刷卡账单上直接加上 10% 自愿小费。',
    atmGuidanceZh: '商场内的 Bancolombia 和 Davivienda ATM 最安全；拒绝转换并留意银行卡视线安全。',
    cashMandatoryForZh: ['街头玉米饼、水果与咖啡推车', '路边扬招出租车', '小额门票及零散小费'],
    aliasesZh: ['哥伦比亚', '波哥大', '麦德林', '卡塔赫纳', '卡利']
  },
  pe: {
    nameZh: '秘鲁',
    currencyNameZh: '秘鲁索尔',
    acceptanceSummaryZh: '利马和库斯科的酒店及餐厅常用 Visa/Mastercard（部分加收 3%–5% 手续费）；圣谷集市与出租车需现金。',
    cashNeededZh: '中等（每日约等值 US$30–US$45 的 S/10–S/50 小钞）。破损或折旧严重的纸币常被拒收。',
    tippingNormZh: '高档餐厅 10%（确认是否含服务费）；本地向导与司机每天 S/10–S/20。',
    atmGuidanceZh: 'Banco de la Nación（Multired）常免本地取款费；BCP 与 BBVA 收费适中，务必拒绝 DCC。',
    cashMandatoryForZh: ['库斯科与皮萨克手工艺集市', '小巴（Colectivos）与城际巴士', '徒步沿线公共洗手间及背夫小费'],
    aliasesZh: ['秘鲁', '利马', '库斯科', '马丘比丘', '阿雷基帕']
  },
  br: {
    nameZh: '巴西',
    currencyNameZh: '巴西雷亚尔',
    acceptanceSummaryZh: '即使在里约和圣保罗的海滩摊贩也常备无线 POS 机（maquininha），支持 Apple/Google Pay 与非接触刷卡。',
    cashNeededZh: '较低（约等值 US$15–US$25/天，R$20/R$50 纸币）作为偏远地区、小巴或小费备用。',
    tippingNormZh: '餐厅账单通常已包含 10% 服务费（taxa de serviço），除非服务特别突出否则无需另付。',
    atmGuidanceZh: '使用药店/商场内的 Banco24Horas 或 Bradesco、Itaú ATM；轻触付款前核对屏幕金额并拒绝 DCC。',
    cashMandatoryForZh: ['部分城市巴士与乡村小摊', '行李员与代客泊车小费', '偏远地区只收现金的小摊位'],
    aliasesZh: ['巴西', '里约热内卢', '圣保罗', '萨尔瓦多', '伊瓜苏']
  },
  ar: {
    nameZh: '阿根廷',
    currencyNameZh: '阿根廷比索',
    acceptanceSummaryZh: '境外 Visa 与 Mastercard 在大多数城市可按较优的市场汇率（MEP）结算；交通卡 SUBE 充值与路边小店需现金。',
    cashNeededZh: '中等（每日等值 US$25–US$40 的比索）用于小咖啡馆、小费、出租车及 SUBE 公交卡充值。',
    tippingNormZh: '餐厅常规小费为 10%——即便餐费刷卡，传统上也把现金小费放在桌上。',
    atmGuidanceZh: '本地 ATM 单笔取款限额低且手续费高；直接刷卡（以 ARS 计价）或通过汇款机构通常更划算。',
    cashMandatoryForZh: ['餐厅桌边现金小费', 'SUBE 交通卡充值', '街边小报亭与路边出租车'],
    aliasesZh: ['阿根廷', '布宜诺斯艾利斯', '门多萨', '巴里洛切', '乌斯怀亚', '巴塔哥尼亚']
  },
  cl: {
    nameZh: '智利',
    currencyNameZh: '智利比索',
    acceptanceSummaryZh: '圣地亚哥、酒庄产区及主要国家公园普遍支持借记卡、信用卡和非接触支付；阿塔卡马或巴塔哥尼亚乡村巴士需现金。',
    cashNeededZh: '较低（每日等值 US$15–US$25 的智利比索）。',
    tippingNormZh: '餐厅结账时通常会询问是否在刷卡机中加入 10% 自愿小费（propina）。',
    atmGuidanceZh: 'BancoEstado ATM 的境外卡取现手续费往往低于商业银行；始终选择以 CLP 结算。',
    cashMandatoryForZh: ['乡村巴士与 Colectivo 小巴', '地铁 Bip! 卡人工窗口充值', '小型集市摊位'],
    aliasesZh: ['智利', '圣地亚哥', '瓦尔帕莱索', '阿塔卡马', '百内国家公园']
  },
  gb: {
    nameZh: '英国',
    currencyNameZh: '英镑',
    acceptanceSummaryZh: '非接触刷卡、Apple Pay 和 Google Pay 随处通行——包括伦敦地铁/巴士闸机、酒吧、出租车和市集，许多店铺甚至完全拒收现金。',
    cashNeededZh: '极少（保留 £10–£20 备用即可）。在伦敦或爱丁堡可数周全程无现金消费。',
    tippingNormZh: '堂食餐厅通常已自动加收 10%–12.5% 服务费；在酒吧吧台点酒无需给小费。',
    atmGuidanceZh: '街面大型银行（Barclays、Lloyds、HSBC、NatWest、Nationwide）ATM 本地免费；避开 Euronet 并选择 GBP。',
    cashMandatoryForZh: ['偶见乡村无人自助摊', '乡间老式投币公厕', '小型村镇市集'],
    aliasesZh: ['英国', '伦敦', '英格兰', '苏格兰', '爱丁堡', '曼彻斯特']
  },
  fr: {
    nameZh: '法国',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: 'Visa、Mastercard 和 Apple/Google Pay 几乎随处可用（面包店、咖啡馆、公交、博物馆）；Amex 主要用于高档场所和酒店。',
    cashNeededZh: '较低（€15–€25/天），适合露天市集、部分设 €5 刷卡门槛的小咖啡馆以及乡村买法棍。',
    tippingNormZh: '菜单价格依法已包含服务费；服务出色时可将账单取整或留 €1–€5。',
    atmGuidanceZh: '选择大型银行 ATM（BNP Paribas、Société Générale、Crédit Agricole、LCL），避开蓝黄色 Euronet，以 EUR 结算。',
    cashMandatoryForZh: ['露天生鲜与古董市集', '低于刷卡最低消费的烘焙店', '投币公厕与手推车押金硬币'],
    aliasesZh: ['法国', '巴黎', '尼斯', '里昂', '马赛', '波尔多', '斯特拉斯堡', '普罗旺斯']
  },
  de: {
    nameZh: '德国',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '超市、连锁品牌和酒店支持刷卡/非接触支付，但许多传统餐厅、啤酒花园、面包房和街边小亭仍只收现金（Nur Barzahlung）或仅限德国本地卡。',
    cashNeededZh: '中等（€35–€50/天）。随身带 €50 的 €10/€20 纸币与 €1/€2 硬币最为省心。',
    tippingNormZh: '直接告诉服务员凑整后的总金额或加 5%–10%（“stimmt so”），尽量不要把硬币散放桌上。',
    atmGuidanceZh: '优先选 Sparkasse、Deutsche Bank 或 Commerzbank ATM；避开机场 Euronet，始终选 EUR 结算。',
    cashMandatoryForZh: ['传统啤酒花园、面包店与烤肉摊', '火车站与高速收费公厕（€0.50–€1）', '圣诞市集及社区集市'],
    aliasesZh: ['德国', '柏林', '慕尼黑', '法兰克福', '汉堡', '科隆']
  },
  es: {
    nameZh: '西班牙',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '马德里、巴塞罗那和沿海城市几乎随处可用非接触 Visa/Mastercard、Apple Pay 和 Google Pay——即使单点一杯咖啡也可刷卡。',
    cashNeededZh: '较低（€15–€25/天）。备些小额欧元纸币和硬币，方便乡村小镇、集市水果摊和城郊巴士。',
    tippingNormZh: '并非强制；小吃吧凑整 €1–€2 或高档餐厅留 5%–10% 属于礼貌表示。',
    atmGuidanceZh: 'BBVA、Santander 和 CaixaBank ATM 较安全；拒绝 DCC 并跳过蓝黄 Euronet 机器。',
    cashMandatoryForZh: ['村镇面包店与小型集市摊', '地方城际短途巴士', '投币寄存柜与海滩遮阳伞租赁'],
    aliasesZh: ['西班牙', '马德里', '巴塞罗那', '塞维利亚', '瓦伦西亚', '马拉加', '伊比萨']
  },
  it: {
    nameZh: '意大利',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '意大利法律规定商户需配备刷卡终端（POS），城市内 Visa/Mastercard 普及率高；小冰淇淋店、海滨小镇和出租车有时偏好现金。',
    cashNeededZh: '中低（€20–€35/天）。准备 €10 纸币及 €1/€2 硬币用于城市旅游税（tassa di soggiorno）、站立吧台咖啡和集市。',
    tippingNormZh: '餐位费（coperto，每人 €1.50–€4）已含面包与服务；留 €1–€3 或凑整即可，无需像北美那样给 15%–20%。',
    atmGuidanceZh: '选择 Intesa Sanpaolo、UniCredit 或 Poste Italiane 银行取款机（Bancomat），始终拒绝外币折算。',
    cashMandatoryForZh: ['部分酒店退房时的城市旅游税', '站立浓缩咖啡吧台与街头集市', '乡村停车场及公共洗手间'],
    aliasesZh: ['意大利', '罗马', '米兰', '佛罗伦萨', '威尼斯', '那不勒斯', '阿马尔菲', '博洛尼亚']
  },
  pt: {
    nameZh: '葡萄牙',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '酒店和主要餐厅广泛接受 Visa 与 Mastercard，不过部分传统小酒馆（tascas）和烘焙店仅支持本地 Multibanco 网络或现金。',
    cashNeededZh: '中低（€20–€30/天），以备传统小餐馆、车上购电车票和跳蚤市集。',
    tippingNormZh: '咖啡馆无需小费；正餐满意时给 5%–10% 或适当凑整即可。',
    atmGuidanceZh: '认准挂有蓝色“MB”（Multibanco）标志且隶属银行（Millennium BCP、Santander、CGD）的网点 ATM，避开 Euronet，选 EUR。',
    cashMandatoryForZh: ['无国际 POS 机的传统小餐馆', '复古有轨电车上现买车票', '本地菜市与乡村糕点店'],
    aliasesZh: ['葡萄牙', '里斯本', '波尔图', '阿尔加维', '法鲁', '马德拉']
  },
  nl: {
    nameZh: '荷兰',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '高度无现金社会（“Pin Only”）。Visa、Mastercard 和 Apple/Google Pay 现已覆盖阿姆斯特丹公交与全荷兰铁路 NS 闸机及绝大多数商户；Amex 较受限。',
    cashNeededZh: '极少（保留 €10–€20 备用即可）。备一张 €10 纸币以防个别社区小店仅限借记卡。',
    tippingNormZh: '价格含服务费；晚餐服务出色时凑整 €1–€3 或加 5%–10%。',
    atmGuidanceZh: '认准三大行合营的黄色“Geldmaat”ATM（ING/Rabobank/ABN AMRO），并始终选择 EUR 结算。',
    cashMandatoryForZh: ['极少数社区小型露天摊位', '部分活动现场代币或衣帽间'],
    aliasesZh: ['荷兰', '阿姆斯特丹', '鹿特丹', '乌得勒支', '海牙']
  },
  ch: {
    nameZh: '瑞士',
    currencyNameZh: '瑞士法郎',
    acceptanceSummaryZh: '从城市精品店到高山缆车，信用卡、借记卡和 Apple/Google Pay 几乎全面覆盖。',
    cashNeededZh: '较低（保留 20–30 CHF 备用），适用于偏远高山木屋、无人值守奶酪贩卖箱和投币寄存柜。',
    tippingNormZh: '餐厅标价依法已包含服务费和增值税；友好凑整 2–5 CHF 属于个人意愿。',
    atmGuidanceZh: '使用 UBS、PostFinance 或州立银行 ATM；始终按 CHF 结算（切勿选美元/加元/欧元）。',
    cashMandatoryForZh: ['无人值守的阿尔卑斯农副产品投币箱', '无移动信号覆盖的偏远登山木屋', '火车站老式投币行李柜'],
    aliasesZh: ['瑞士', '苏黎世', '日内瓦', '卢塞恩', '因特拉肯', '采尔马特', '伯尔尼']
  },
  gr: {
    nameZh: '希腊',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '希腊法律要求出租车、餐厅和酒店均配备刷卡机；海岛小报亭、长途巴士和乡村小酒馆仍偏好小额现金。',
    cashNeededZh: '中低（€25–€35/天），多备 €5/€10/€20 纸币用于海岛巴士、面包店和小费。',
    tippingNormZh: '小酒馆满意可留 5%–10% 或现金凑整 €2–€5；渡轮或一日游向导 €5–€10。',
    atmGuidanceZh: '选用 National Bank of Greece、Alpha Bank、Piraeus 或 Eurobank ATM；避开 Euronet 并拒绝 DCC。',
    cashMandatoryForZh: ['海岛 KTEL 巴士上车购票', '街头小亭与小型面包铺', '偏远海滩躺椅租赁费'],
    aliasesZh: ['希腊', '雅典', '圣托里尼', '米科诺斯', '克里特岛', '罗得岛', '塞萨洛尼基']
  },
  ie: {
    nameZh: '爱尔兰',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '非接触银行卡、Apple Pay 和 Google Pay 几乎随处通行——包括酒吧、出租车（法定配备）、景点和咖啡馆。',
    cashNeededZh: '极少（保留 €15–€20 备用），如无 Leap 交通卡在都柏林巴士需投精确硬币，或用于乡村工艺摊。',
    tippingNormZh: '账单未含服务费的堂食餐厅通常给 10%–12.5%；酒吧吧台点酒无需小费。',
    atmGuidanceZh: '使用 Bank of Ireland 或 AIB 银行网点 ATM；拒绝货币转换并选择 EUR。',
    cashMandatoryForZh: ['未使用 Leap 卡的都柏林巴士精确硬币票价', '乡村无人景点捐款箱', '衣帽间及街头艺人'],
    aliasesZh: ['爱尔兰', '都柏林', '高威', '科克', '凯里', '贝尔法斯特']
  },
  is: {
    nameZh: '冰岛',
    currencyNameZh: '冰岛克朗',
    acceptanceSummaryZh: '几乎 100% 无现金。从公共厕所、乡村温泉投币机、无人加油站（需 4 位 PIN 码）到流动餐车全部支持刷卡与手机钱包。',
    cashNeededZh: '无需现金（US$0）。几乎见不到纸币；备一张带 4 位数字密码（PIN）的信用卡用于自助加油站。',
    tippingNormZh: '无小费习惯——服务成本已含在冰岛定价与薪资中。',
    atmGuidanceZh: '一般无需在 ATM 取现；如确需取现请用 Landsbankinn 或 Íslandsbanki 并选择 ISK。',
    cashMandatoryForZh: ['几乎全境无纯现金消费场景（仅极少数偏远营地淋浴曾需硬币）'],
    aliasesZh: ['冰岛', '雷克雅未克', '凯夫拉维克', '黄金圈', '阿克雷里']
  },
  se: {
    nameZh: '瑞典',
    currencyNameZh: '瑞典克朗',
    acceptanceSummaryZh: '瑞典几近彻底无现金；多数餐厅、博物馆、公交和商店直接张贴“Kontantfri”（拒收现金）。',
    cashNeededZh: '无需现金（且现金常被拒收）。请准备两张支持非接触与芯片密码的 Visa/Mastercard 卡。',
    tippingNormZh: '已含服务费；高档晚餐酌情凑整约 5% 即可。',
    atmGuidanceZh: '除非前往极偏远木屋，否则不必提取瑞典克朗 SEK。',
    cashMandatoryForZh: ['几乎没有——纸币在各地普遍被拒收'],
    aliasesZh: ['瑞典', '斯德哥尔摩', '哥德堡', '马尔默']
  },
  no: {
    nameZh: '挪威',
    currencyNameZh: '挪威克朗',
    acceptanceSummaryZh: '从奥斯陆咖啡馆到罗弗敦渡轮和高山木屋，非接触刷卡与 Apple/Google Pay 通用无阻。',
    cashNeededZh: '无需现金（$0）。随身保留一张备用银行卡即可。',
    tippingNormZh: '不强制（价格含服务）；晚餐满意凑整 5%–10% 很受欢迎。',
    atmGuidanceZh: '常规行程无需取现；若取现请选择银行网点 ATM 并按 NOK 结算。',
    cashMandatoryForZh: ['几乎没有（极少数乡间路边水果摊可能收现金）'],
    aliasesZh: ['挪威', '奥斯陆', '卑尔根', '特罗姆瑟', '斯塔万格']
  },
  dk: {
    nameZh: '丹麦',
    currencyNameZh: '丹麦克朗',
    acceptanceSummaryZh: '哥本哈根全市、铁路、面包店及市集普遍支持刷卡与 Apple/Google Pay。',
    cashNeededZh: '无需现金（可选保留等值 US$0–US$10 备用）。',
    tippingNormZh: '标价已含服务费，通常无需额外给小费。',
    atmGuidanceZh: '除非专程逛岛屿跳蚤市场，否则无需取现；消费始终选择 DKK。',
    cashMandatoryForZh: ['偶见乡村跳蚤市场或小岛集市摊位'],
    aliasesZh: ['丹麦', '哥本哈根', '奥胡斯']
  },
  pl: {
    nameZh: '波兰',
    currencyNameZh: '波兰兹罗提',
    acceptanceSummaryZh: '非接触支付普及率极高（Visa、Mastercard、Apple/Google Pay），餐厅、车票机、出租车及街头小吃摊均可用卡。',
    cashNeededZh: '极少（约 50–80 PLN / US$15），用于付费公厕（toaleta）、市集鲜花及教堂捐款。',
    tippingNormZh: '堂食满意可给 10%（刷卡拍卡前先告知服务员加进总额，或留现金）。',
    atmGuidanceZh: '选用 PKO BP、Pekao、mBank 或 Santander ATM；拒绝 Euronet，始终选 PLN。',
    cashMandatoryForZh: ['投币/收费公厕（2–5 PLN）', '露天农夫集市', '山区步道小卖亭'],
    aliasesZh: ['波兰', '华沙', '克拉科夫', '格但斯克', '弗罗茨瓦夫']
  },
  cz: {
    nameZh: '捷克',
    currencyNameZh: '捷克克朗',
    acceptanceSummaryZh: '布拉格有轨电车、博物馆、超市及餐厅普遍支持非接触刷卡；部分传统酒馆和农夫市集有时偏好克朗现金。',
    cashNeededZh: '较低（约 400–600 CZK / US$20），用于小酒馆、市集摊位和公厕。',
    tippingNormZh: '堂食结账约 10%，在向服务员报出凑整后总金额时一并支付。',
    atmGuidanceZh: '优先选择 ČSOB、Česká spořitelna 或 Komerční banka ATM；避开 Euronet 并始终选 CZK。',
    cashMandatoryForZh: ['老城区无刷卡机的传统社区酒馆', '露天市集摊位及投币公厕'],
    aliasesZh: ['捷克', '布拉格', '布尔诺', '克鲁姆洛夫']
  },
  at: {
    nameZh: '奥地利',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '维也纳/萨尔茨堡公交、酒店及多数餐厅支持刷卡；传统维也纳老牌咖啡馆、香肠摊（Würstelstand）和高山木屋常偏好现金。',
    cashNeededZh: '中低（€25–€35/天），常备 €10/€20 纸币与硬币。',
    tippingNormZh: '直接付给服务员时加 5%–10% 或向上凑整欧元即可。',
    atmGuidanceZh: 'Erste Bank、Bank Austria 和 Raiffeisen ATM 较可靠；避开 Euronet 并选择 EUR。',
    cashMandatoryForZh: ['传统维也纳街头香肠摊与高山木屋', '部分百年老咖啡馆', '衣帽间及投币公厕'],
    aliasesZh: ['奥地利', '维也纳', '萨尔茨堡', '因斯布鲁克']
  },
  be: {
    nameZh: '比利时',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: 'Visa、Mastercard 和 Apple/Google Pay 几乎通用（比利时法律要求所有商户至少提供一种电子支付方式）。',
    cashNeededZh: '极少（€15–€20 备用），用于流动华夫饼/薯条摊或跳蚤市集。',
    tippingNormZh: '服务费与增值税依法已含在账单内；极佳服务可选凑整 €1–€3。',
    atmGuidanceZh: '使用 KBC、BNP Paribas Fortis、ING 或 Batopin ATM，选 EUR 结算。',
    cashMandatoryForZh: ['街头流动小吃摊与跳蚤市集', '有人值守的火车站公厕（€0.50–€1）'],
    aliasesZh: ['比利时', '布鲁塞尔', '布鲁日', '根特', '安特卫普']
  },
  hu: {
    nameZh: '匈牙利',
    currencyNameZh: '匈牙利福林',
    acceptanceSummaryZh: '匈牙利法规要求零售商户配备电子收款机；布达佩斯公交、温泉浴场与咖啡馆普遍接受 Visa/Mastercard。',
    cashNeededZh: '极少（约 5,000 HUF / US$15），用于废墟酒吧衣帽间、街市和投币柜。',
    tippingNormZh: '账单常见 10%–15% 服务费（szervízdíj），已加收则无需另给，否则约 10%。',
    atmGuidanceZh: '使用 OTP Bank、K&H 或 Erste ATM；避开 Euronet，拒绝转换以直接支付 HUF（非 EUR）。',
    cashMandatoryForZh: ['户外手工艺集市', '收费公厕及小费罐'],
    aliasesZh: ['匈牙利', '布达佩斯']
  },
  hr: {
    nameZh: '克罗地亚',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '2023 年启用欧元后，Visa/Mastercard 在酒店、超市与餐厅普遍适用；小面包房、海岛小船及集市仍常偏好现金。',
    cashNeededZh: '中低（€20–€35/天），备小面额欧元用于面包房（Pekara）、冰淇淋摊与海岛渡船/出租车。',
    tippingNormZh: '堂食满意可凑整或给 10%（若不确定 POS 机是否收小费可直接留现金）。',
    atmGuidanceZh: '使用 PBZ、Zagrebačka banka 或 Erste ATM；避开老城 Euronet 取款机并拒绝 DCC。',
    cashMandatoryForZh: ['本地烘焙坊（Pekara）与水果摊', '海岛小渡船与海滩躺椅', '公共洗手间'],
    aliasesZh: ['克罗地亚', '杜布罗夫尼克', '斯普利特', '萨格勒布', '扎达尔', '赫瓦尔']
  },
  tr: {
    nameZh: '土耳其',
    currencyNameZh: '土耳其里拉',
    acceptanceSummaryZh: '伊斯坦布尔餐厅、博物馆和商场非接触 Visa/Mastercard 顺畅；大巴扎砍价、街头芝麻圈车及小巴需现金。',
    cashNeededZh: '中等（每日约等值 US$25–US$35 的土耳其里拉）。多备 50–200 TRY 纸币用于街食、渡轮与小费。',
    tippingNormZh: '未加服务费的堂食给 5%–10%；酒店行李员与专车司机 100–200 TRY。',
    atmGuidanceZh: 'Ziraat Bankası、Halkbank 与 İş Bankası ATM 汇率较好；拒绝美元/欧元折算并始终选 TRY。',
    cashMandatoryForZh: ['大巴扎 / 香料市场砍价消费', '街头芝麻圈、红茶与烤栗子小车', 'Istanbulkart 现金充值及 Dolmuş 小巴'],
    aliasesZh: ['土耳其', '伊斯坦布尔', '卡帕多奇亚', '安塔利亚', '伊兹密尔', '博德鲁姆']
  },
  bs: {
    nameZh: '巴哈马',
    currencyNameZh: '巴哈马元',
    acceptanceSummaryZh: '美元与巴哈马元（BSD）按 1:1 挂钩并全境通用。大型度假村与餐厅收 Visa/Mastercard；草编市场、吉特尼巴士及出租车偏好现金。',
    cashNeededZh: '中等（US$30–US$40/天，备 1/5/10 美元纸币）用于出租车、市场与小费。',
    tippingNormZh: '大多数度假村和餐厅会自动加收 15% 小费——结账时请先查看明细以免重复支付。',
    atmGuidanceZh: '拿骚的 RBC 和 Scotiabank Bahamas ATM 较可靠，拒绝动态货币转换。',
    cashMandatoryForZh: ['拿骚草编市场手工艺品', '本地出租车与 10 路 Jitney 巴士（US$1.50）', '游船船员与向导小费'],
    aliasesZh: ['巴哈马', '拿骚', '天堂岛', '埃克苏马']
  },
  jp: {
    nameZh: '日本',
    currencyNameZh: '日元',
    acceptanceSummaryZh: '大商场、连锁店、酒店以及交通 IC 卡（Apple 钱包中的 Suica/PASMO）刷卡顺畅，但拉面点餐机、神社寺庙、温泉旅馆与乡村小店仍只收现金。',
    cashNeededZh: '中等（每日 ¥5,000–¥7,000，约合 US$35–US$45），备妥 ¥1,000 纸币与 ¥100/¥500 硬币。',
    tippingNormZh: '零小费文化——在桌边留现金会被视作遗失财物而追还，服务费已包含在定价内。',
    atmGuidanceZh: '7-Eleven（Seven Bank）和日本邮政（Japan Post）ATM 稳定支持境外 Visa/Mastercard；取现务必选择 JPY。',
    cashMandatoryForZh: ['寺庙神社参拜券与御守/签文', '小型拉面馆与居酒屋巷弄', '车站投币寄存柜及实体 IC 卡充值'],
    aliasesZh: ['日本', '东京', '大阪', '京都', '札幌', '福冈', '广岛', '奈良']
  },
  kr: {
    nameZh: '韩国',
    currencyNameZh: '韩元',
    acceptanceSummaryZh: '首尔和釜山几乎随处可刷信用卡（部分咖啡厅甚至只收卡），但 T-Money 交通卡充值与传统街头市场需用韩元现金。',
    cashNeededZh: '较低（约 25,000 KRW / US$20 每天），主要供 T-Money 地铁卡充值及明洞/广藏市场小吃摊使用。',
    tippingNormZh: '无小费习惯——餐厅、出租车和酒店均无需小费。',
    atmGuidanceZh: '寻找 KB 国民银行、友利银行、新韩银行或便利店内的“Global ATM”标识，结算始终选 KRW。',
    cashMandatoryForZh: ['T-Money / 气候同行卡交通卡现金充值', '传统市场美食摊位（如广藏市场）', '部分寺庙门票'],
    aliasesZh: ['韩国', '首尔', '釜山', '济州岛', '仁川']
  },
  sg: {
    nameZh: '新加坡',
    currencyNameZh: '新加坡元',
    acceptanceSummaryZh: '地铁与巴士（SimplyGo）、商场及餐厅支持非接触 Visa/Mastercard 与 Apple Pay；传统小贩中心熟食档仍常见新元现金或本地 PayNow。',
    cashNeededZh: '较低（约 S$20–S$30 / US$15–US$22 每天），备 S$2/S$5/S$10 纸币用于老字号熟食中心。',
    tippingNormZh: '无需小费；堂食餐厅通常已自动加收 10% 服务费（++）与消费税。',
    atmGuidanceZh: 'DBS/POSB、OCBC 与 UOB ATM 手续费低或免收本地费；拒绝 DCC 并选择 SGD。',
    cashMandatoryForZh: ['传统露天熟食中心（小贩中心）摊档', '牛车水 / 小印度部分小型杂货铺'],
    aliasesZh: ['新加坡', '樟宜']
  },
  th: {
    nameZh: '泰国',
    currencyNameZh: '泰铢',
    acceptanceSummaryZh: '酒店、购物中心与 Grab 支持 Visa/Mastercard（7-Eleven 常设 ฿200 起刷门槛）；夜市、街食、渡轮、按摩店和嘟嘟车需要泰铢现金。',
    cashNeededZh: '较高（每日 ฿1,500–฿2,500 / US$40–US$70），多备 ฿100 与 ฿500 小钞；大面额 ฿1,000 可在便利店破开。',
    tippingNormZh: '非强制，街食/打车凑整 ฿20–฿50、一小时泰式按摩或向导给 ฿100 很受欢迎。',
    atmGuidanceZh: '几乎所有泰国 ATM 每笔均收固定 ฿220 手续费——建议选 Krungsri 或 Bangkok Bank 一次多取并拒绝 DCC。',
    cashMandatoryForZh: ['街头小吃摊与夜市', '嘟嘟车、双条车及离岛长尾船', '寺庙门票及传统按摩店'],
    aliasesZh: ['泰国', '曼谷', '普吉岛', '清迈', '甲米', '苏梅岛', '芭堤雅']
  },
  vn: {
    nameZh: '越南',
    currencyNameZh: '越南盾',
    acceptanceSummaryZh: '酒店、Grab 及城市精品咖啡馆支持刷卡（有时加收 3%）；菜市、河粉摊、人力车及本地店铺主要收越南盾现金。',
    cashNeededZh: '较高（每日约 1,000,000–1,300,000 VND / US$40–US$55）。付款前看清纸币零的位数（蓝色的 20,000 与 500,000 盾容易混淆）。',
    tippingNormZh: '街头小馆无需小费；包车司机、私人向导或下龙湾游船船员每天约 50,000–150,000 VND。',
    atmGuidanceZh: 'VPBank 和 TPBank ATM 本地取现费通常低于 Vietcombank；取现选择 VND。',
    cashMandatoryForZh: ['街头美食、本地咖啡与市场', '巴士、当地渡轮及裁缝小店', '非一线城市民宿'],
    aliasesZh: ['越南', '河内', '胡志明市', '西贡', '岘港', '会安', '富国岛']
  },
  id: {
    nameZh: '印度尼西亚（含巴厘岛）',
    currencyNameZh: '印度尼西亚盾',
    acceptanceSummaryZh: '酒店、海滩俱乐部、超市及 Grab/Gojek 接受 Visa/Mastercard；本地 Warung 小餐馆、租摩托、寺庙门票与市集需印尼盾现金。',
    cashNeededZh: '中等（每日 500,000–750,000 IDR / 约 US$32–US$48），备 50k/100k 面额。',
    tippingNormZh: '高档餐厅已加收 10% 服务费 + 11% 税；本地小馆可凑整 10k–20k IDR，包车司机每天 50k–100k IDR。',
    atmGuidanceZh: '优先选择银行网点或 Circle K 内的 BCA、Mandiri、BNI ATM，避开无归属街头取款机，选 IDR 结算。',
    cashMandatoryForZh: ['本地 Warung 餐馆与夜市', '寺庙纱笼租赁与门票亭', '快艇码头搬运工与看车收费'],
    aliasesZh: ['印尼', '印度尼西亚', '巴厘岛', '乌布', '水明漾', '苍古', '雅加达', '日惹', '龙目岛']
  },
  ph: {
    nameZh: '菲律宾',
    currencyNameZh: '菲律宾比索',
    acceptanceSummaryZh: '马尼拉和宿务商场、连锁酒店及 Grab 支持刷卡；爱妮岛、科隆岛、锡亚高岛等离岛高度依赖现金且 ATM 常缺钞。',
    cashNeededZh: '中高（每日 ₱2,000–₱3,500 / US$35–US$60）。飞往小岛前先在马尼拉或宿务取足比索。',
    tippingNormZh: '餐厅常见 10% 服务费；出海船员向导与按摩师约 ₱100–₱200。',
    atmGuidanceZh: 'BPI、BDO 与 Metrobank ATM 单笔上限常为 10,000 PHP（约收 ₱250 固定费）；拒绝 DCC。',
    cashMandatoryForZh: ['跳岛游船费与海岛环保税', '三轮突突车与吉普尼', '小岛海滨餐馆'],
    aliasesZh: ['菲律宾', '马尼拉', '宿务', '长滩岛', '爱妮岛', '巴拉望', '锡亚高']
  },
  my: {
    nameZh: '马来西亚',
    currencyNameZh: '马来西亚林吉特',
    acceptanceSummaryZh: '吉隆坡商场、酒店、Grab 和轨道交通通用银行卡、Apple Pay 与 Touch ’n Go；槟城/吉隆坡街头熟食档偏好现金或本地 DuitNow QR。',
    cashNeededZh: '中等（每日约 100–150 MYR / US$25–US$35），备 RM10/RM20 纸币用于茶室熟食与短途车。',
    tippingNormZh: '无小费习惯；餐厅账单一般已加 10% 服务费与 6% SST 税。',
    atmGuidanceZh: 'Maybank、CIMB 和 HSBC Malaysia ATM 往往不收额外本地机具费；拒绝转换并选 MYR。',
    cashMandatoryForZh: ['街头熟食推车与南洋茶室（Kopitiam）', '夜市（Pasar Malam）', '小型离岛渡轮'],
    aliasesZh: ['马来西亚', '吉隆坡', '槟城', '兰卡威', '马六甲', '亚庇']
  },
  cn: {
    nameZh: '中国大陆',
    currencyNameZh: '人民币',
    acceptanceSummaryZh: '日常消费几乎全部依托支付宝（Alipay）和微信支付（WeChat Pay）扫码——出发前请先在两款应用内绑定境外 Visa/Mastercard 并完成实名认证。五星级酒店以外直接刷境外实体银行卡的场景很少。',
    cashNeededZh: '中低（每日约 150–250 CNY / US$20–US$35）作为扫码故障或手机没电时的法定备用，部分商户可能找零不便。',
    tippingNormZh: '无给小费习惯，餐厅与出租车均不收取小费。',
    atmGuidanceZh: '中国银行（Bank of China）及工商银行（ICBC）ATM 支持境外 Visa/Mastercard 取现；行前务必核验支付宝/微信护照认证。',
    cashMandatoryForZh: ['移动支付临时异常时的偏远景区或小出租车', '手机电量耗尽时的应急备用'],
    aliasesZh: ['中国', '中国大陆', '北京', '上海', '成都', '广州', '西安', '深圳']
  },
  hk: {
    nameZh: '中国香港',
    currencyNameZh: '港币',
    acceptanceSummaryZh: '商场、酒店与港铁（MTR）闸机支持 Visa/Mastercard/Apple Pay；强烈建议办理八达通（实体卡或 Apple 钱包），可用于电车、巴士、便利店和茶餐厅。的士和传统茶楼常偏好现金。',
    cashNeededZh: '中等（每日约 200–300 HKD / US$25–US$38），用于的士、街市和老字号茶餐厅。',
    tippingNormZh: '餐厅通常已加收 10% 服务费；搭乘的士可凑整几港币。',
    atmGuidanceZh: '汇丰（HSBC）、恒生（Hang Seng）和中国银行（香港）ATM 遍布街头，取现务必选 HKD。',
    cashMandatoryForZh: ['市区的士（不少车辆仍未设刷卡或八达通）', '大排档与传统街市摊档'],
    aliasesZh: ['香港', '九龙', '中环']
  },
  tw: {
    nameZh: '中国台湾',
    currencyNameZh: '新台币',
    acceptanceSummaryZh: '酒店、百货公司和高铁接受银行卡；夜市、手摇饮店、家常餐馆以及悠游卡（EasyCard）充值需新台币现金。',
    cashNeededZh: '中等（每日约 1,000–1,300 TWD / US$30–US$40），用于夜市和小额交通。',
    tippingNormZh: '无小费习惯（高档酒店或餐厅已包含 10% 服务费）。',
    atmGuidanceZh: '7-Eleven（中国信托 CTBC）与捷运站国泰世华 ATM 稳定支持境外卡，选择 TWD 结算。',
    cashMandatoryForZh: ['士林、饶河、宁夏等观光夜市', '悠游卡 / 一卡通充值', '社区传统早餐店'],
    aliasesZh: ['台湾', '台北', '台中', '高雄']
  },
  in: {
    nameZh: '印度',
    currencyNameZh: '印度卢比',
    acceptanceSummaryZh: '大型酒店、商场、Uber 与大城市餐厅支持 Visa/Mastercard；街头奶茶摊、突突车、景点及市集普及本地 UPI 或外籍旅客使用的卢比现金。',
    cashNeededZh: '中等（每日约 2,500–3,500 INR / US$30–US$42），多备 ₹100/₹200/₹500 面额。旅客亦可在机场柜台开通 UPI One World。',
    tippingNormZh: '未加服务费的餐厅给 5%–10%；包车司机与导游每天约 ₹200–₹500。',
    atmGuidanceZh: '使用 HDFC、ICICI 或 SBI 银行网点 ATM（单笔上限常为 ₹10,000），选择 INR。',
    cashMandatoryForZh: ['自动三轮车（突突车）、巴扎集市', '司机、向导及行李员小费', '路边小店与寺庙寄鞋处'],
    aliasesZh: ['印度', '德里', '新德里', '孟买', '斋浦尔', '果阿', '班加罗尔', '喀拉拉']
  },
  au: {
    nameZh: '澳大利亚',
    currencyNameZh: '澳元',
    acceptanceSummaryZh: '非接触刷卡和 Apple/Google Pay 几近全境普及（悉尼地铁和渡轮可直接拍 Visa/Mastercard 进站）；不少商户加收 1%–1.5% 刷卡附加费。',
    cashNeededZh: '极少（约保留 A$20 备用），用于周末农夫市集或投币自助洗衣。',
    tippingNormZh: '无需小费（法定最低工资已包含人工成本）；高档餐厅留 10% 全凭自愿。注意：许多咖啡馆在公众假期会加收 10%–15% 假期附加费。',
    atmGuidanceZh: '四大银行 ATM（CommBank、ANZ、Westpac、NAB）通常不收本地运营商费；拒绝 DCC 并选 AUD。',
    cashMandatoryForZh: ['偶见乡村路边无人水果摊', '部分投币洗衣机'],
    aliasesZh: ['澳大利亚', '悉尼', '墨尔本', '布里斯班', '珀斯', '凯恩斯', '黄金海岸']
  },
  nz: {
    nameZh: '新西兰',
    currencyNameZh: '新西兰元',
    acceptanceSummaryZh: '城市及南岛户外冒险重镇普遍支持 PayWave 非接触刷卡与 Apple/Google Pay；部分商户对非接触支付收取 1.5%–2% 附加费。',
    cashNeededZh: '极少（保留 NZ$20–NZ$30 备用），用于周末市集或偏远环保部 DOC 营地自助投币箱。',
    tippingNormZh: '新西兰全境均无给小费习惯。',
    atmGuidanceZh: 'ANZ、ASB、BNZ 与 Westpac ATM 分布广泛，结算选 NZD。',
    cashMandatoryForZh: ['DOC 偏远营地自助投币箱', '本地农夫周末市集'],
    aliasesZh: ['新西兰', '奥克兰', '皇后镇', '惠灵顿', '基督城', '罗托鲁瓦']
  },
  ae: {
    nameZh: '阿联酋（迪拜 / 阿布扎比）',
    currencyNameZh: '阿联酋迪拉姆',
    acceptanceSummaryZh: 'Visa、Mastercard、Amex 与 Apple/Google Pay 几近全面通行——包括迪拜 RTA 出租车、商场、地铁 Nol 机及沙漠行程。',
    cashNeededZh: '较低（每日约 50–100 AED / US$15–US$27），用于老城德拉市集、木船渡河（Abra，1 AED）和小费。',
    tippingNormZh: '未加服务费的餐厅约 10%；代客泊车、礼宾和行李员 10–20 AED。',
    atmGuidanceZh: '使用 Emirates NBD、ADCB 或 FAB ATM；拒绝转换并选 AED。',
    cashMandatoryForZh: ['迪拜河传统木船 Abra（1 AED）', '黄金/香料传统市集议价', '客房及司机小费信封'],
    aliasesZh: ['阿联酋', '迪拜', '阿布扎比']
  },
  qa: {
    nameZh: '卡塔尔',
    currencyNameZh: '卡塔尔里亚尔',
    acceptanceSummaryZh: '多哈酒店、商场、地铁、Uber/Karwa 出租车以及瓦其夫集市大型餐厅均顺畅支持非接触支付与手机钱包。',
    cashNeededZh: '较低（约 75–100 QAR / US$20–US$27），用于瓦其夫集市小香料摊和零散小费。',
    tippingNormZh: '非强制；未含服务费的堂食约 10%，行李员 10–20 QAR。',
    atmGuidanceZh: '哈马德机场及商场内的 QNB 与 Commercial Bank ATM 费用低或免费；选 QAR。',
    cashMandatoryForZh: ['瓦其夫集市小型手工艺与茶摊', '代客泊车与行李搬运小费'],
    aliasesZh: ['卡塔尔', '多哈']
  },
  jo: {
    nameZh: '约旦',
    currencyNameZh: '约旦第纳尔',
    acceptanceSummaryZh: '安曼大型酒店、租车和佩特拉游客中心可刷卡；瓦迪拉姆沙漠贝都因营地、当地出租车、小吃店及纪念品需第纳尔现金。',
    cashNeededZh: '中高（每日 30–40 JOD，约合 US$42–US$56——注意 1 JOD ≈ US$1.41）。多备 1、5 和 10 第纳尔纸币。',
    tippingNormZh: '未加服务费的餐厅 10%；包车司机及瓦迪拉姆向导每日 5–10 JOD。',
    atmGuidanceZh: 'Arab Bank 与 Housing Bank ATM 最可靠；注意瓦迪拉姆沙漠内没有任何 ATM。',
    cashMandatoryForZh: ['瓦迪拉姆越野吉普车与贝都因营地费用', '街边黄色出租车及本地小餐馆', '佩特拉景区内零星小费'],
    aliasesZh: ['约旦', '安曼', '佩特拉', '瓦迪拉姆', '亚喀巴']
  },
  il: {
    nameZh: '以色列',
    currencyNameZh: '以色列新谢克尔',
    acceptanceSummaryZh: '特拉维夫和现代耶路撒冷几乎随处支持非接触卡、Apple Pay 与 Google Pay；耶路撒冷老城巷弄及露天市集（Shuk）偏好现金。',
    cashNeededZh: '中低（每日约 80–120 ILS / US$22–US$33），用于老城集市、合乘小巴（Sherut）及小费。',
    tippingNormZh: '堂食餐厅常规需给 12%–15% 小费，结账前核对是否已加入账单。',
    atmGuidanceZh: '使用 Bank Hapoalim、Bank Leumi 或 Discount Bank 支行内 ATM，始终选 ILS。',
    cashMandatoryForZh: ['耶路撒冷老城及卡梅尔/马哈尼耶胡达市场', 'Sherut 合乘小巴', '安息日小商店开销'],
    aliasesZh: ['以色列', '特拉维夫', '耶路撒冷', '埃拉特']
  },
  ma: {
    nameZh: '摩洛哥',
    currencyNameZh: '摩洛哥迪拉姆',
    acceptanceSummaryZh: '现代化酒店、大型庭院旅馆（Riad）、商场及 ONCF 火车站自助机收 Visa/Mastercard；老城麦地那集市、小出租车及小吃需现金。',
    cashNeededZh: '较高（每日 450–650 MAD / US$45–US$65），备 20/50/100 MAD 纸币；200 MAD 大钞可在药店或酒店换开。',
    tippingNormZh: '餐厅 10%；麦地那窄巷手推车搬运行李 10–20 MAD；向导每天 50–100 MAD。',
    atmGuidanceZh: 'Attijariwafa、BMCE 及 Banque Populaire ATM 较稳定；选 MAD 结算，且注意迪拉姆属管制货币，出境前用完或换回。',
    cashMandatoryForZh: ['麦地那市集香料与手工艺品', '城市小出租车（Petit Taxi）与夜市小吃', '庭院旅馆城市税及沙漠营地小费'],
    aliasesZh: ['摩洛哥', '马拉喀什', '卡萨布兰卡', '菲斯', '丹吉尔', '舍夫沙万']
  },
  eg: {
    nameZh: '埃及',
    currencyNameZh: '埃及镑',
    acceptanceSummaryZh: '各大官方文物古迹售票处（金字塔、大埃及博物馆、帝王谷）现已严格规定“仅收银行卡”；集市、打车、帆船和小费（baksheesh）需埃及镑现金。',
    cashNeededZh: '中高（每日约 1,500–2,200 EGP / US$30–US$45），备 20/50/100 EGP 小钞应付日常与小费。',
    tippingNormZh: '小费文化（Baksheesh）普遍：洗手间服务员 10–20 EGP，尼罗河向导/司机每天 100–200 EGP，餐厅 10%–12%。',
    atmGuidanceZh: 'CIB、National Bank of Egypt 与 Banque Misr ATM 较可靠，结算选 EGP。',
    cashMandatoryForZh: ['哈利利等传统露天市集', '洗手间管理员与行李员小费', '街头出租车、三角帆船及茶摊'],
    aliasesZh: ['埃及', '开罗', '卢克索', '阿斯旺', '赫尔格达', '沙姆沙伊赫']
  },
  za: {
    nameZh: '南非',
    currencyNameZh: '南非兰特',
    acceptanceSummaryZh: '从开普敦咖啡馆到桌山缆车、酒庄及 SANParks 国家公园入口，Visa、Mastercard 与 Apple/Google Pay 几乎随处可用。',
    cashNeededZh: '较低（每日约 300–400 ZAR / US$17–US$23），备小钞用于看车人小费、猎游向导与手工艺品市集。',
    tippingNormZh: '餐厅常规 10%–15%；游猎向导与追踪员每人每天 R150–R300；街头看车人 R10–R20。',
    atmGuidanceZh: '务必在商场或酒店内使用 FNB、Standard Bank、Nedbank 或 Absa ATM，注意周边安全并选 ZAR。',
    cashMandatoryForZh: ['路边看车员（Car Guards）小费', '景观公路沿线木雕工艺品摊', '营地客房与游猎团队小费信封'],
    aliasesZh: ['南非', '开普敦', '约翰内斯堡', '克鲁格', '德班']
  },
  ke: {
    nameZh: '肯尼亚',
    currencyNameZh: '肯尼亚先令',
    acceptanceSummaryZh: '大酒店、猎游营地、超市与 Uber 收 Visa/Mastercard；当地日常流行 M-Pesa 移动支付，游客则主要在市集与小费场景使用 KES 或整洁美元现钞。',
    cashNeededZh: '中等（每日等值 US$30–US$45 的肯尼亚先令，或 2013 年后印制且无破损的美元现钞）。',
    tippingNormZh: '未加服务费的餐厅给 10%；猎游司机兼向导每车每天 US$15–US$20。',
    atmGuidanceZh: '内罗毕与蒙巴萨商场内的 KCB、Equity Bank 和 Standard Chartered ATM 较可靠，取现选 KES。',
    cashMandatoryForZh: ['马赛手工艺品市场与路边纪念品', '猎游向导及营地小费箱', '本地小巴与小商铺'],
    aliasesZh: ['肯尼亚', '内罗毕', '蒙巴萨', '马赛马拉', '安博塞利']
  },
  cu: {
    nameZh: '古巴',
    currencyNameZh: '古巴比索',
    acceptanceSummaryZh: '美国银行发行的银行卡及许多关联美国清算网络的北美卡片在古巴无法使用；国营酒店可用非美系 Visa/Mastercard，而私人民宿（Casas）、出租车及私营餐厅须用现金。',
    cashNeededZh: '必备（每日 US$50–US$80 等值干净的美元、加元或欧元纸币——欧元和 5/10/20 美元纸币在民宿与包车中接受度最高）。',
    tippingNormZh: '私营餐厅（Paladares）10%；巴拉德罗/科科岛度假村客房、餐厅及吧台每天 US$1–US$3 / CA$2–CA$5。',
    atmGuidanceZh: '切勿依赖古巴本地 ATM（常断网或拒卡）——请务必在出发前备足全程所需的现金预算。',
    cashMandatoryForZh: ['私人家庭旅馆（Casas Particulares）及私营餐厅', '老爷车包车与机场接送', '度假村小费、手工艺品与纪念品'],
    aliasesZh: ['古巴', '哈瓦那', '巴拉德罗', '奥尔金', '科科岛']
  },
  fi: {
    nameZh: '芬兰',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '从赫尔辛基有轨电车、桑拿浴室到拉普兰驯鹿雪橇项目，几乎 100% 无现金通行。',
    cashNeededZh: '无需现金（可选备等值 US$0–US$10）。',
    tippingNormZh: '无需小费（菜单价格已包含服务成本）。',
    atmGuidanceZh: '如需纪念纸币可在街边 Otto ATM 取现，结算选 EUR。',
    cashMandatoryForZh: ['几乎没有（极少数乡村二手市集摊位除外）'],
    aliasesZh: ['芬兰', '赫尔辛基', '罗瓦涅米', '拉普兰']
  },
  ec: {
    nameZh: '厄瓜多尔（含加拉帕戈斯群岛）',
    currencyNameZh: '美元',
    acceptanceSummaryZh: '厄瓜多尔官方流通货币为美元。基多与加拉帕戈斯大酒店收 Visa/Mastercard（常加收 5%–8%），但跳岛水上出租车、市场和公园门票需小面额美元现金。',
    cashNeededZh: '中等（US$35–US$50/天，备 1/5/10/20 美元纸币——$50 及以上大钞普遍被拒收）。另备 US$200 现金用于加拉帕戈斯国家公园入园费。',
    tippingNormZh: '高档餐厅 10%；加拉帕戈斯生态向导每天 US$10–US$20。',
    atmGuidanceZh: '基多、瓜亚基尔与阿约拉港常见 Banco Pichincha 和 Produbanco ATM（尽量选出 $10/$20 面额）。',
    cashMandatoryForZh: ['加拉帕戈斯国家公园门票（US$200 现金）', '跳岛水上出租车（US$1）及本地巴士', '本地市场及工艺小店'],
    aliasesZh: ['厄瓜多尔', '基多', '瓜亚基尔', '加拉帕戈斯', '昆卡']
  },
  pa: {
    nameZh: '巴拿马',
    currencyNameZh: '美元 / 巴波亚',
    acceptanceSummaryZh: '美元纸币为日常流通主币。巴拿马城酒店、商场与 Uber 收 Visa/Mastercard；圣布拉斯群岛、博卡斯水上出租车及普通出租车需现金。',
    cashNeededZh: '中等（US$25–US$35/天，备 1、5 和 20 美元纸币）。',
    tippingNormZh: '堂食餐厅自愿小费约 10%。',
    atmGuidanceZh: '巴拿马城 Banco General 与 BAC ATM 网点众多；注意圣布拉斯群岛极少有取款机。',
    cashMandatoryForZh: ['圣布拉斯（库纳雅拉）社区入岛费及船费', '博卡斯德尔托罗水上出租车', '小型集市与路边水果摊'],
    aliasesZh: ['巴拿马', '巴拿马城', '博卡斯德尔托罗', '博克特']
  },
  bb: {
    nameZh: '巴巴多斯',
    currencyNameZh: '巴巴多斯元',
    acceptanceSummaryZh: '美元（固定汇率 2 BBD = 1 USD）与 Visa/Mastercard 在酒店、超市和大型餐厅普遍通行；ZR 迷你巴士、奥伊斯廷斯夜市摊与海滩遮阳伞偏好现金。',
    cashNeededZh: '中低（US$20–US$35/天，美元或巴巴多斯元 BBD）。',
    tippingNormZh: '餐厅账单常已自动加收 10%–12.5% 服务费。',
    atmGuidanceZh: 'CIBC FirstCaribbean、Scotiabank 与 RBC ATM 可提取 BBD。',
    cashMandatoryForZh: ['ZR 迷你巴士（3.50 BBD）', '奥伊斯廷斯周五夜市摊位', '海滩躺椅租赁'],
    aliasesZh: ['巴巴多斯', '布里奇顿', '奥伊斯廷斯']
  },
  sg2_my_extra: {
    nameZh: '塞浦路斯',
    currencyNameZh: '欧元',
    acceptanceSummaryZh: '酒店、海滩俱乐部、咖啡馆和租车行广泛支持非接触 Visa/Mastercard；特罗多斯山区村庄小酒馆和城际巴士仍欢迎小额欧元现金。',
    cashNeededZh: '较低（€15–€25/天），备小额欧元纸币用于上车购票和村镇烘焙坊。',
    tippingNormZh: '小酒馆满意可凑整或留 5%–10%。',
    atmGuidanceZh: '使用 Bank of Cyprus 或 Hellenic Bank ATM；避开 Euronet 并始终选 EUR。',
    cashMandatoryForZh: ['城际巴士上车买票', '山区村镇面包店与沙滩躺椅'],
    aliasesZh: ['塞浦路斯', '拉纳卡', '帕福斯', '利马索尔', '尼科西亚']
  },
  ro: {
    nameZh: '罗马尼亚',
    currencyNameZh: '罗马尼亚列伊',
    acceptanceSummaryZh: '布加勒斯特、布拉索夫、地铁闸机及 Uber/Bolt 顺畅支持非接触卡和 Apple/Google Pay；特兰西瓦尼亚乡村民宿与工艺摊偏好列伊现金。',
    cashNeededZh: '较低（每日约 80–120 RON / US$18–US$26），用于乡村市集和山间木屋。',
    tippingNormZh: '堂食满意给 10%（通常刷卡机有提示或留列伊现金）。',
    atmGuidanceZh: 'Banca Transilvania、BCR 和 ING ATM 网点密集；避开 Euronet 并选择 RON。',
    cashMandatoryForZh: ['特兰西瓦尼亚乡村农夫市集', '小型山间木屋茶点与衣帽间'],
    aliasesZh: ['罗马尼亚', '布加勒斯特', '布拉索夫', '克卢日', '锡比乌']
  },
  kh: {
    nameZh: '柬埔寨',
    currencyNameZh: '柬埔寨瑞尔 / 美元',
    acceptanceSummaryZh: '双币现金经济：崭新无损的美元纸币与柬埔寨瑞尔（约 4,000 KHR = 1 USD）在各地混用找零；吴哥窟景区售票处与大酒店可刷卡，突突车和夜市全用现金。',
    cashNeededZh: '较高（每日 US$35–US$55 的崭新 1/5/10/20 美元纸币——纸币有任何微小破损或涂画都会被拒收）。',
    tippingNormZh: '市场无需小费；突突车司机每日 US$2–US$5，吴哥窟向导每日 US$5–US$10。',
    atmGuidanceZh: 'ABA Bank 与 ACLEDA Bank ATM 稳定出美元或瑞尔；拒绝动态货币转换。',
    cashMandatoryForZh: ['突突车与本地夜市', '街头小吃摊与乡村渡船', '景点司机与向导小费'],
    aliasesZh: ['柬埔寨', '暹粒', '吴哥窟', '金边', '贡布']
  }
};
