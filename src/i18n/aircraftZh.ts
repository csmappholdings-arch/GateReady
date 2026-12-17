import { AircraftInfo } from '../data/aircraftData';

export type AircraftLocalizedFields = Pick<
  AircraftInfo,
  'seatSpecs' | 'overheadBins' | 'inSeatPower' | 'underSeatClearance' | 'frequentFlyerTips'
>;

export const AIRCRAFT_ZH: Record<string, AircraftLocalizedFields> = {
  b737: {
    seatSpecs: {
      economyPitch: '30–31 英寸（76–79 厘米）',
      economyWidth: '17.0–17.3 英寸（43–44 厘米）',
      businessFirstPitch: '36–38 英寸（91–97 厘米）',
      businessFirstWidth: '20.0–21.0 英寸（51–53 厘米）',
      seatLayout: '经济舱 3-3 · 商务/头等舱 2-2',
      variesByAirline: '各航司差异明显：廉航常将经济舱前后间距压至 28–29 英寸（如 Flair、Spirit、Ryanair）；全服务航司在部分 737 MAX 与新型号上配备更大的 Sky Interior 穹顶行李架。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '可直立/轮子朝内放入（21.5 × 15.5 × 9 英寸；老旧机舱需横放）',
      fitDescription: '全新 Sky Interior 及 MAX 深槽行李架（如加航、西捷航空、美航、美联航）可轻松竖放或轮子朝内放入标准 21.5 英寸拉杆箱；老式 737-700/-800 客舱行李架较浅，通常需将登机箱横向平放。',
      gateCheckRisk: 'MODERATE',
      riskSummary: '后期登机分组在高满座率航班上容易被要求在登机口托运；MAX 机型大行李架可大幅降低此风险。',
      valetTagGuidance: '无机舱旁取（Valet）服务；一旦行李架放满，登机口托运行李通常会直接运送至最终目的地行李转盘提取。'
    },
    inSeatPower: {
      firstBusiness: '每个座椅配有独立 110V 通用电源插座 + USB-A（多数 MAX 机型增配 USB-C）。',
      economy: '多数北美及国际航司干线机队在每排 3 个座椅下配有两个共享 110V 插座以及椅背 USB 接口；低成本航司（Flair、Ryanair、Allegiant、部分西捷航空 Swoop 转入客机）通常无电源插座。',
      usbPorts: '全服务航司的座椅靠背多配有 USB-A，新款 MAX 配备更高功率的 USB-C。',
      socketCompatibility: '全服务机队配备国际通用插座，可直接兼容北美、英国及欧洲两脚扁插。',
      maxWattage: '交流电源约 60W–75W 限流（高功率游戏本电源可能会触发跳闸）。'
    },
    underSeatClearance: {
      dimensions: '约 17.5" 长 × 13.5" 宽 × 8.5" 高（受座位正下方电源适配器盒位置影响）。',
      windowSeatNote: '靠窗座位下方有时略宽敞，但外侧机身内壁弧度可能会略微占用高度空间。',
      middleSeatNote: '中间座位下方通常空间最宽且最少受到电源盒遮挡。',
      aisleSeatNote: '过道下方座椅支架和电源盒常会缩减横向可用宽度约 1.5–2 英寸。'
    },
    frequentFlyerTips: [
      '老款无 Sky Interior 改装的 737 客舱，建议尽量在前两组完成登机以免被迫在登机口托运。',
      '过道座位下方常装有娱乐系统盒或电源盒，体积略饱满的随身双肩包更适合放入中间或靠窗座位下方。'
    ]
  },
  a320: {
    seatSpecs: {
      economyPitch: '30–32 英寸（76–81 厘米）',
      economyWidth: '17.8–18.0 英寸（45–46 厘米）',
      businessFirstPitch: '36–38 英寸（91–97 厘米）',
      businessFirstWidth: '20.5–21.0 英寸（52–53 厘米）',
      seatLayout: '经济舱 3-3 · 北美商务舱 2-2（欧洲区域短途为 3-3 留空中间座）',
      variesByAirline: '与波音 737 相比，空客 A320 系列机身宽约 7 英寸，多数标准经济舱座椅宽度多出约 0.8–1 英寸（捷蓝航空及部分航司提供 32 英寸以上宽敞间距）。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '可放入头顶行李架（配 Airspace XL 行李架的 neo 机型可侧立竖放）',
      fitDescription: '普通 A320ceo 客舱行李架容纳 21.5 英寸标准登机箱轮子朝内略有余量；全新 A321neo 与 Airspace XL 客舱可让标准硬壳箱侧立竖放，容量直接增加约 40%。',
      gateCheckRisk: 'MODERATE',
      riskSummary: '老款 A319/A320 满员航班第 5 组及以后登机风险中高；配备 Airspace XL 行李架的新款 A321neo 风险较低。',
      valetTagGuidance: '除部分特殊区域航班外，标准干线不设机舱门口自取；登机口托运箱将直挂至最终行李转盘。'
    },
    inSeatPower: {
      firstBusiness: '每座配有独立 110V 通用电源插座 + USB-A 接口。',
      economy: '加航、捷蓝、达美、美航、美联航及部分欧洲汉莎/法航 A320neo 客舱配备共享 110V 交流电及 USB 接口；廉航（Spirit、Frontier、easyJet、Wizz Air）通常无任何电源。',
      usbPorts: '全服务航司椅背多有 5V/2A USB 接口；A321neo 逐渐升级为快充 USB-C。',
      socketCompatibility: '全服务机队配备国际通用交流电源插座（非美标与美标均可直插）。',
      maxWattage: '交流输出通常限制在 60W–75W 以内。'
    },
    underSeatClearance: {
      dimensions: '约 18.0" 长 × 14.5" 宽 × 9.0" 高（整体略宽于波音 737）。',
      windowSeatNote: '外侧座椅下方宽阔平稳，机身弧度影响轻微。',
      middleSeatNote: '横向宽度同排最佳，方便放置标准个人物品双肩包或托特包。',
      aisleSeatNote: '请避开过道扶手下方带黑色电源或影音盒的座位，否则横向空间会明显变窄。'
    },
    frequentFlyerTips: [
      'A320 系列经济舱座椅宽度明显比 737 宽约 1 英寸，对肩宽旅客而言中短途乘坐体验通常更舒适。',
      '第 1 排隔板座没有前排座椅下方储物空间，所有个人物品在起降阶段必须全部放入头顶行李架。'
    ]
  },
  e175: {
    seatSpecs: {
      economyPitch: '30–31 英寸（76–79 厘米）',
      economyWidth: '18.0–18.3 英寸（46 厘米）',
      businessFirstPitch: '36–38 英寸（91–97 厘米）',
      businessFirstWidth: '19.5–20.0 英寸（50–51 厘米）',
      seatLayout: '经济舱 2-2（全舱无中间座！） · 商务/头等舱 1-2',
      variesByAirline: '虽然属于支线客机，但单人座椅宽度比不少干线窄体机更宽敞。多由加航 Express、波特航空、美联航 Express、达美连接和美鹰航空运营。'
    },
    overheadBins: {
      fitRollaboard: 'NO_GATE_CHECK_VALET',
      standardCarryOnVerdict: '滚轮拉杆登机箱超规 — 须改为机舱门口托管（Valet）或使用软包',
      fitDescription: 'E175 头顶行李架深度与高度明显受限，尤其 1-2 布局商务舱单座上方只有极窄的小格。硬壳 21.5 英寸拉杆登机箱大多无法放入关门，只有柔软旅行袋、双肩包或超薄公文包能塞进机舱上方。',
      gateCheckRisk: 'HIGH',
      riskSummary: '只要携带标准硬壳轮式登机箱，在登机口大概率会被贴上黄色/绿色行李条托管（不收费）。',
      valetTagGuidance: '一般采用 Valet / Gate Claim 模式：在廊桥舱门外卸下大箱，下机时直接在廊桥旁或停机坪推车上当场领回（无需等到行李转盘）。'
    },
    inSeatPower: {
      firstBusiness: '多数北美 E175 头等舱（如加航 Jazz、美联航、达美、美航）在每座扶手下方提供独立 110V 插座。',
      economy: '新型 E175 经济舱常配有共享 110V 或 USB 充电口，但老批次支线机型上仅有插座预留或完全无电源，因此请随身带充电宝。',
      usbPorts: '是否配有 USB 口因航司和机身年份而异；新款客舱提供 USB-A。',
      socketCompatibility: '若配备则通常为通用 110V 交流电接口（机龄越久插孔可能越松）。',
      maxWattage: '若有供电一般为 60W 左右（部分老支线机在客流大时供电不稳定）。'
    },
    underSeatClearance: {
      dimensions: '约 17.0" 长 × 13.5" 宽 × 8.5" 高（2-2 布局下排距空间均匀）。',
      windowSeatNote: '平直地板，放置标准软质个人双肩包无压力。',
      middleSeatNote: '经济舱为 2-2 布局，完全不存在令人局促的中间座！',
      aisleSeatNote: '过道边座椅脚下外侧略窄，不过整体放笔记本电脑包足够。'
    },
    frequentFlyerTips: [
      '把护照、药品、电子设备和钥匙全放进个人随身双肩包——即使 21.5 英寸硬壳登机箱必须在廊桥旁托管（Valet Check），贴身必需品也能一直在自己身边。',
      '软包或旅行袋只要未装得鼓鼓囊囊，通常不用托管即可直接塞进 E175 经济舱 2 座侧的头顶行李架。'
    ]
  },
  crj: {
    seatSpecs: {
      economyPitch: '30–31 英寸（76–79 厘米）',
      economyWidth: '17.0–17.3 英寸（43–44 厘米）',
      businessFirstPitch: '36–37 英寸（91–94 厘米）',
      businessFirstWidth: '19.5–20.0 英寸（50–51 厘米）',
      seatLayout: '经济舱 2-2 · 商务/头等舱 1-2',
      variesByAirline: '较紧凑的支线喷气客机。与较新的 CRJ-900 或部分 E175 相比，CRJ-200 和 CRJ-700 的客舱窗户偏低且头顶空间明显压低。'
    },
    overheadBins: {
      fitRollaboard: 'NO_GATE_CHECK_VALET',
      standardCarryOnVerdict: '标准登机箱几乎无法放入 — 几乎必定需要门边托管（Valet）',
      fitDescription: 'CRJ 系列是北美航司最常强制对轮式登机箱实行门边免费托管（Valet / SkyCheck）的机型。即使标称 20 英寸的硬壳小箱在 CRJ-200/700/900 上也往往合不上行李架舱门。',
      gateCheckRisk: 'CRITICAL_GATE_CHECK',
      riskSummary: '绝大多数带滚轮的登机箱必须在登机口领取门边托管标签，留在廊桥手推车或飞机舱门旁。',
      valetTagGuidance: '门边免费托管（SkyCheck / Valet Tag）：无需托运费，落地后直接留在飞机廊桥门口或舷梯旁即可取回（请务必先将锂电池充电宝、贵重品和药品取出随身携带）。'
    },
    inSeatPower: {
      firstBusiness: '部分较新翻新的 CRJ-900 商务/头等舱配有一孔 110V 电源，CRJ-200 与部分 CRJ-700 则通常无电源。',
      economy: '大多数 CRJ-200 和老款 CRJ-700/900 经济舱不提供任何电源插座或 USB 接口；新改舱的 CRJ-550/900 配备共享电源。',
      usbPorts: '早期机队通常无 USB 充电口，仅极少数翻新机舱有。',
      socketCompatibility: '若配备一般为北美兼容 110V 交流插座（高龄飞机插头容易松脱）。',
      maxWattage: '若有供电约 60W，或仅限低瓦数手机/平板 USB 充电。'
    },
    underSeatClearance: {
      dimensions: '约 16.0" 长 × 12.0" 宽 × 7.5" 高 —— 所有常规支线机型中前排座椅下方空间最狭小！',
      windowSeatNote: '机身下部内壁大幅内弧明显挤压脚下高度，大双肩包很难完整推进靠窗座位下方。',
      middleSeatNote: '全舱 2-2 布局，无中间座。',
      aisleSeatNote: 'CRJ 上更推荐选过道座放置稍厚的个人包，至少垂直高度比贴近弧形侧壁的靠窗座充裕得多。'
    },
    frequentFlyerTips: [
      '乘坐 CRJ-200 或 700 时强烈建议不要携带体积死板的大硬壳个人包：18×14×8 英寸满载双肩包很难完整塞入座椅下方。',
      '将所有锂电池充电宝、处方药和笔记本电脑放在最上面小包里——只要门边托管你的登机箱，这些物品禁止放入飞机货舱。'
    ]
  },
  b787: {
    seatSpecs: {
      economyPitch: '31–32 英寸（79–81 厘米）',
      economyWidth: '17.0–17.3 英寸（43–44 厘米）',
      premiumEconomyPitch: '38 英寸（97 厘米）',
      premiumEconomyWidth: '18.5–19.0 英寸（47–48 厘米）',
      businessFirstPitch: '74–78 英寸全平躺套房',
      businessFirstWidth: '20.5–22.0 英寸（52–56 厘米）',
      seatLayout: '经济舱主流 3-3-3（全日空/日航部分航线维持更宽的 2-4-2） · 豪经 2-3-2 · 商务 1-2-1',
      variesByAirline: '客舱加压高度更低且湿度更高，有助于显著减轻跨洋长途旅行时差与干燥感；日航和部分全日空 787 维持 8 座一排布局，每位乘客横向更宽。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '超大头顶行李架 — 轮子朝内或侧立轻松容纳',
      fitDescription: '波音 787 梦想客机拥有跨洋宽体机中最深大的头顶行李架之一，外侧与中央大槽均可从容竖放或轮子朝内放置多个 22 英寸标准登机箱。',
      gateCheckRisk: 'LOW',
      riskSummary: '除非个人携带过多件或超大箱体，否则极少需要在登机口强制托运。',
      valetTagGuidance: '干线国际宽体机不采用门边自取；任何登机口追加托运均直接挂至最终目的机场转盘。'
    },
    inSeatPower: {
      firstBusiness: '每个平躺套房均有独立高功率 110V 通用插座 + USB-A（新款机舱配 USB-C）。',
      premiumEconomy: '每个豪经座椅单独配有 110V 交流电插口及独立 USB 接口。',
      economy: '每排经济舱均配全套 110V 通用交流电插座（常见每 3 座 2 个）以及娱乐屏下方 USB-A 充电口。',
      usbPorts: '每个椅背娱乐屏幕均配有 USB-A 供电口。',
      socketCompatibility: '全客舱均为全球通用交流电插口（兼容北美、中国两/三孔扁脚、欧规、英规插头）。',
      maxWattage: '高功率电源一般输出可达 75W–100W（各座独立供电更稳定）。'
    },
    underSeatClearance: {
      dimensions: '约 18.0" 长 × 14.0" 宽 × 9.0" 高。',
      windowSeatNote: '平顺机身墙面配合平坦地板，储物体验好。',
      middleSeatNote: '请避开最靠近电源稳压盒的一侧；三人连座或四人连座中央处通常更开阔。',
      aisleSeatNote: '过道下方通常被影音娱乐控制盒（IFE box）占去约四分之一宽度，选购过道座位时应心理有数。'
    },
    frequentFlyerTips: [
      '787 客舱海拔压差等效更低（约 6,000 英尺），长途跨洋飞行保湿更佳，不过高耗电笔记本建议仍备一块备用电宝。',
      '靠过道座位下方常带有金属娱乐系统盒——若需要顺畅伸腿或塞入较大双肩包，请优先选择同排不带盒的靠窗或中间座位。'
    ]
  },
  a350: {
    seatSpecs: {
      economyPitch: '31–33 英寸（79–84 厘米）',
      economyWidth: '18.0 英寸（46 厘米）',
      premiumEconomyPitch: '38–40 英寸（97–102 厘米）',
      premiumEconomyWidth: '19.0 英寸（48 厘米）',
      businessFirstPitch: '76–80 英寸全平躺套房',
      businessFirstWidth: '21.0–22.5 英寸（53–57 厘米）',
      seatLayout: '经济舱 3-3-3 · 豪经 2-4-2 · 商务 1-2-1',
      variesByAirline: '公认目前长途宽体机中最安静的客舱之一，经济舱普遍标配完整 18 英寸宽座椅（法航、新航、国泰、达美、芬兰航空均广泛执飞）。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '极宽敞下拉大行李架 — 轮子朝内或侧放毫无压力',
      fitDescription: 'A350 的深舱头顶行李架可让每 3 位乘客稳定放入至少 4–5 个标准 21.5 英寸拉杆登机箱；不少航司专门撤除商务舱正中头顶行李架以换取通透视觉与挑高空间。',
      gateCheckRisk: 'LOW',
      riskSummary: '国际长途 A350 航班几乎不存在行李架装不下标准登机箱的情况。',
      valetTagGuidance: '不设门边自取；任何登机口托运均运至目的机场行李大厅。'
    },
    inSeatPower: {
      firstBusiness: '全舱独立 110V 通用插座 + 高功率 USB-A 与 USB-C 快充。',
      premiumEconomy: '独立 110V 电源插座 + 屏幕下双 USB 端口。',
      economy: '每排配备 110V 通用交流插座（通常 3 座配 2 孔）与独立椅背 USB 接口。',
      usbPorts: '全座配备 USB-A；2023 年起交付的新批 A350 更升级大功率 USB-C 端口。',
      socketCompatibility: '全舱通用电源插座，免插脚转换器即可使用大多数主流插头。',
      maxWattage: '稳定输出约 75W–100W。'
    },
    underSeatClearance: {
      dimensions: '约 18.5" 长 × 14.5" 宽 × 9.5" 高 —— 多数 A350 在座椅底下彻底取消了笨重影音控制盒，真正做到全平无阻！',
      windowSeatNote: '视野佳且下方地板完全平整无障碍物。',
      middleSeatNote: '几乎看不到影响伸腿的电源盒凸起，宽体经济舱脚部空间表现极佳。',
      aisleSeatNote: '过道边座椅脚下依然干净平坦，能从容放进标准尺寸摄影双肩包。'
    },
    frequentFlyerTips: [
      '得益于座椅下方取消传统 IFE 黑盒与完整 18 英寸宽座椅，A350 的经济舱长途伸腿和放置大随身包体验往往优于老款 777 和 787。',
      '如果搭乘部分航司商务舱中央未设顶置行李架的区域，登机箱可以直接放进侧窗上方的共享大容量行李槽。'
    ]
  },
  b777: {
    seatSpecs: {
      economyPitch: '31–32 英寸（79–81 厘米）',
      economyWidth: '17.0 英寸（10 座高密 3-4-3）或 18.0–18.5 英寸（9 座 3-3-3）',
      premiumEconomyPitch: '38 英寸（97 厘米）',
      premiumEconomyWidth: '18.5–19.0 英寸（47–48 厘米）',
      businessFirstPitch: '74–78 英寸全平躺座椅',
      businessFirstWidth: '20.5–22.0 英寸（52–56 厘米）',
      seatLayout: '主流 3-4-3 高密经济舱（加航、法航、英航、阿联酋、美航）或宽敞 3-3-3（新航、日航、大韩部分机队） · 商务 1-2-1',
      variesByAirline: '乘坐体验高度取决于排布是 9 座还是 10 座一排：目前北美、欧洲及中东多数 777-300ER 经济舱均为偏窄的 3-4-3 十座布局。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '大容量双排头顶行李架 — 轮子朝内直放',
      fitDescription: '拥有极为宽阔的两侧及中央头顶行李架，无论经济舱是 9 座还是 10 座布局，标准 21.5 英寸拉杆登机箱均可顺利轮子朝内直放。',
      gateCheckRisk: 'LOW',
      riskSummary: '宽体跨洋旗舰客机顶箱空间极其充裕，仅在满员春运/假日最后一刻登机时有轻微拥挤。',
      valetTagGuidance: '不提供门边取回，托运箱均走正常传送带。'
    },
    inSeatPower: {
      firstBusiness: '每个平躺套房配有独立 110V 通用插座及 USB-A。',
      premiumEconomy: '每座配有独立交流插座及屏幕下 USB 口。',
      economy: '每排配备 110V 通用电源插座（每 3 排座 2 孔或中央 4 座 3 孔）及独立 USB-A 接口。',
      usbPorts: '每个椅背屏幕自带 USB-A 充电口。',
      socketCompatibility: '全客舱兼容各国插头的国际通用插座（部分机龄 15 年以上的老旧 777 插口略松）。',
      maxWattage: '约 75W（如遇到使用频繁导致接触松动，可带轻便三脚英标或欧标转换头卡紧插座）。'
    },
    underSeatClearance: {
      dimensions: '10 座 3-4-3 布局约 16.5" 长 × 13.0" 宽 × 8.5" 高（9 座 3-3-3 布局宽度多出约 1.5 英寸）。',
      windowSeatNote: '外侧双窗框下方或第一排后方通常略有凸起，尤其越靠近机尾向内收窄的排数（第 50 排往后通常 3-4-3 会变成 2-4-2）。',
      middleSeatNote: '3-4-3 的四个连座中间常夹着座椅支撑杆与娱乐系统盒，购买高密度 777 座位前建议先查具体机型座位图。',
      aisleSeatNote: '注意机尾两排转为双座（2-4-2）的区域往往因为前后对位变化出现斜角支柱，伸腿可能受阻。'
    },
    frequentFlyerTips: [
      '如果是两个人同行搭乘 3-4-3 十座布局的 777，机尾最后几排往往会自然缩成 2-4-2 双人座，无需面对第三位陌生人。',
      '10 座一排的经济舱宽度只有约 17 英寸且相邻支架间距更窄——大型双肩包放在最下层时需比平时略收窄宽度。'
    ]
  },
  a220: {
    seatSpecs: {
      economyPitch: '30–32 英寸（76–81 厘米）',
      economyWidth: '18.5–19.0 英寸（47–48 厘米 —— 窄体客机经济舱最宽！）',
      businessFirstPitch: '36–37 英寸（91–94 厘米）',
      businessFirstWidth: '20.5–21.0 英寸（52–53 厘米）',
      seatLayout: '经济舱 2-3（无 3-3 挤迫感） · 商务舱 2-2',
      variesByAirline: '原庞巴迪 C 系列研发机型，目前被广泛公认为飞行舒适度最高的中短程窄体机（加航、达美、捷蓝、瑞航、波罗的海航空广泛采用）。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '可顺畅放入（注意左侧 2 座排头顶行李架略小于右侧 3 座排）',
      fitDescription: '标准 21.5 英寸轮式登机箱无需门边托管！右侧 3 座排上方为深槽大行李架（可轮子朝内或侧放），左侧 2 座排上方高度略矮些，适合横放拉杆箱或放随身背包。',
      gateCheckRisk: 'LOW',
      riskSummary: '与 E175/CRJ 等支线机完全不同，A220 属于正规窄体干线客机尺寸，几乎不发生按机型强制门边托管。',
      valetTagGuidance: '同干线喷气客机一样，仅在整机爆满且无顶箱余位时贴单托运至最终转盘。'
    },
    inSeatPower: {
      firstBusiness: '每个座位配有独立 110V 通用插座及 USB-A/C。',
      economy: '绝大多数现役 A220 机队（加航、达美、捷蓝、法航）配备全部座椅交流插座或每排双孔插座，以及椅背快充 USB-A/USB-C。',
      usbPorts: '每个椅背屏幕自带 USB 接口；新增交付班机均标配 USB-C。',
      socketCompatibility: '全客舱配备通用插头插座。',
      maxWattage: '最高约 75W（新交付机舱供电稳定，极少跳闸）。'
    },
    underSeatClearance: {
      dimensions: '约 18.5" 长 × 14.5" 宽 × 9.5" 高 —— 座位下空间在同类单通道机中名列前茅。',
      windowSeatNote: '两座一侧拥有巨大舷窗和宽敞平整的地板空间，个人包非常好放。',
      middleSeatNote: '仅右侧三人座有 1 个中间座，且标配 19 英寸的加宽座椅（比老 737 宽近 2 英寸）。',
      aisleSeatNote: '左侧双人排的过道座和右侧过道座前方都有充足脚部余量。'
    },
    frequentFlyerTips: [
      'A220 拥有所有窄体客机中最宽的经济舱座椅（18.5–19 英寸），两个人同行选左侧 2 座排，体验堪称窄体经济舱天花板。',
      '右侧 3 座排头顶行李架明显更深：坐左侧 2 座排的旅客若拿了偏厚的硬壳箱，可直接放进过道对面头顶的大行李槽。'
    ]
  },
  a380: {
    seatSpecs: {
      economyPitch: '31–33 英寸（79–84 厘米）',
      economyWidth: '17.5–18.5 英寸（44–47 厘米）',
      premiumEconomyPitch: '38–40 英寸（97–102 厘米）',
      premiumEconomyWidth: '19.0–19.5 英寸（48–50 厘米）',
      businessFirstPitch: '上层甲板 74–82 英寸全平躺头等/商务套房',
      businessFirstWidth: '21.0–23.5 英寸（53–60 厘米）',
      seatLayout: '主甲板 3-4-3 经济舱 · 上层甲板部分两舱航司配 2-4-2 经济舱及 1-2-1 商务/头等舱',
      variesByAirline: '阿联酋两舱版、新航、汉莎、英航及澳洲航空部分 A380 在上层尾部设有备受情侣青睐的 2-4-2 经济舱；另有三舱/四舱高奢布局将整个上层留给商务与头等舱。'
    },
    overheadBins: {
      fitRollaboard: 'YES_WHEELS_FIRST',
      standardCarryOnVerdict: '可放入头顶行李架（上层窗边座椅更配超大壁侧储物箱）',
      fitDescription: '下层主甲板两侧与中排头顶行李架极深，轮子朝内放 22 英寸大登机箱十分从容；上层窗边顶部行李架虽略呈弧形，但窗下墙边配有堪称神器的大容积侧壁储物柜。',
      gateCheckRisk: 'LOW',
      riskSummary: '无论上下两层甲板，标准登机箱在登机口被迫托运的概率极低。',
      valetTagGuidance: '不设门边自取，特殊大件直接按正规托运直达行李大厅。'
    },
    inSeatPower: {
      firstBusiness: '上层甲板每座配 110V 通用电源插座（100W）+ USB-A/C。',
      premiumEconomy: '每座配独立 110V 电源插座（75W）+ USB-A/C。',
      economy: '下层 3 座配 2 孔、上层双座配 1 孔通用 110V 插座，外加椅背 USB-A 接口。',
      usbPorts: '每个椅背标配 USB-A；近年翻新的阿联酋、澳航及汉莎客舱升级配快充 USB-C。',
      socketCompatibility: '全客舱国际通用电源插口，免转换头直插北美、英国及欧规插头。',
      maxWattage: '视客舱翻新年份而定，约 75W–100W。'
    },
    underSeatClearance: {
      dimensions: '主甲板约 18.5" 长 × 14.5" 宽 × 9.5" 高；上层靠窗座更额外获赠侧墙储物暗格。',
      windowSeatNote: '上层窗边座椅内置的窗台大储物柜足以吞下一整只大号双肩包和相机袋，完全解放双脚空间！',
      middleSeatNote: '主甲板地板平整，上层 2-4-2 侧面双座间距松弛舒适。',
      aisleSeatNote: '脚下开阔，仅有轻微过道侧边轨条。'
    },
    frequentFlyerTips: [
      '选座若碰到航司开放上层经济舱（2-4-2 布局），务必优先预订上层靠窗座位——不仅少一位邻居，还能多出超大壁侧储物箱存放摄影包与外套。',
      '上层甲板中间头顶行李槽深度极佳，足够放入 22 英寸标准拉杆登机箱，侧边窗台柜则专门用来随手拿取耳机与平板。'
    ]
  },
  e190: {
    seatSpecs: {
      economyPitch: '30–32 英寸（76–81 厘米）',
      economyWidth: '18.0–18.3 英寸（46 厘米）',
      businessFirstPitch: '36–38 英寸（91–97 厘米）',
      businessFirstWidth: '19.5–20.5 英寸（50–52 厘米）',
      seatLayout: '经济舱 2-2（全舱无中间座！） · 商务舱 1-2 或 2-2',
      variesByAirline: '比 E175 客舱更宽敞，尤其是新款 E195-E2（如波特航空、荷兰皇家城市快线、汉莎城际航空）拥有更深的行李架以及 30–36 英寸阔绰排距（捷蓝、Breeze 同属经典 2-2 舒适布局）。'
    },
    overheadBins: {
      fitRollaboard: 'YES_SIDEWAYS',
      standardCarryOnVerdict: '可横放进头顶行李架（21.5 × 15.5 × 9 英寸；E195-E2 行李架更大）',
      fitDescription: '不同于必须门边托管的 E175 和 CRJ，E190/E195 机身更宽更高，支持将标准 21.5 英寸登机箱横向平放进头顶行李架。全新的 E195-E2 更是配置了大容积下翻行李舱。',
      gateCheckRisk: 'MODERATE',
      riskSummary: '老款 E190 满客且最后登机分组有中等概率需托运；新款 E195-E2 风险低至中等（不像 E175/CRJ 那样逢硬壳箱必门边托管）。',
      valetTagGuidance: '区别于 E175/CRJ 的门边自取流程，E190/E195 上因空间不足贴标托运的箱子通常直接挂至终点站转盘提取。'
    },
    inSeatPower: {
      firstBusiness: '每个座椅配有独立 110V 通用插座 + USB-A/C。',
      economy: '新款 E195-E2（波特航空、荷航）和翻新 E190 配有 110V 交流插座 + USB-A/C；部分老旧欧洲支线 E190 经济舱仅配 USB 或不配电源。',
      usbPorts: 'E195-E2 标配 USB-A 与 USB-C；早期 E190 视航司而定。',
      socketCompatibility: '已装机电源均采用多国通用标准插口。',
      maxWattage: '配备交流电时输出约 60W–75W。'
    },
    underSeatClearance: {
      dimensions: '约 17.5" 长 × 13.5" 宽 × 9.0" 高（2-2 布局全程无中间座）。',
      windowSeatNote: '平直地板搭配轻微机身弧度，随身包收纳舒适。',
      middleSeatNote: '全舱 2-2 布局，完全没有中间座。',
      aisleSeatNote: '座椅下方腿脚无明显阻碍，放双肩包或电脑包空间足。'
    },
    frequentFlyerTips: [
      '相比 E175 和 CRJ 的一大核心优势：E190/E195/E195-E2 无需逢拉杆箱必门边托管——乘坐老款 E190 时把登机箱横向平放即可关门。',
      '波特航空（Porter）与荷航的新锐 E195-E2 机型不仅有更深的头顶大行李架，还为每排座椅配齐了电源插口，全舱更没有令人憋屈的中间座。'
    ]
  }
};
