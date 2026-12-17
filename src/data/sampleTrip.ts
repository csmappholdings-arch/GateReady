import { Bag, Trip } from '../types/travel';
import { getDefaultDepartureReminders } from './defaultReminders';
import { AppLang, detectLangFromPath } from '../i18n/config';

/**
 * Canonical Air Canada (Toronto YYZ -> London LHR) sample trip.
 */
export function createAirCanadaSampleTrip(customTripId?: string, lang?: AppLang): Trip {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';
  const pick = <T,>(en: T, fr: T, zh: T): T => (isFr ? fr : isZh ? zh : en);

  const departure = new Date();
  departure.setDate(departure.getDate() + 10);
  const returnDate = new Date();
  returnDate.setDate(returnDate.getDate() + 18);

  const idPrefix = customTripId || 'trip-demo-aircanada';
  const travelerLabel = pick('Traveler 1', 'Voyageur 1', '旅客 1');

  const bags: Bag[] = [
    {
      id: `${idPrefix}-carryon`,
      type: 'CARRY_ON',
      label: pick('Carry-On Roller', 'Valise de cabine à roulettes', '随身登机箱'),
      assignedTo: travelerLabel,
      material: 'HARD_SHELL',
      emptyBagWeightLbs: 7.0,
      maxVolumeLiters: 35,
      items: [
        {
          id: `${idPrefix}-item-powerbank`,
          name: pick('10,000mAh Power Bank (Carry-On Only)', 'Batterie externe 10 000 mAh (cabine uniquement)', '10,000mAh 充电宝（仅限随身行李）'),
          location: pick('Tech Pouch', 'Trousse techno', '数码配件包'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 0.4,
          category: pick('Electronics', 'Électronique', '数码电子'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-shampoo`,
          name: pick('Travel Shampoo (3.0 fl oz)', 'Shampooing format voyage (3,0 oz liq.)', '旅行装洗发水 (3.0 fl oz / 89 mL)'),
          location: pick('3-1-1 Quart Bag', 'Sac transparent 3-1-1', '3-1-1 透明液体袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.3,
          customVolumeLiters: 0.3,
          category: pick('Toiletries', 'Articles de toilette', '洗漱用品'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sunscreen`,
          name: pick('Sunscreen Lotion (6.7 fl oz)', 'Crème solaire grand format (200 mL / 6,7 oz)', '大容量防晒霜 (200 mL / 6.7 fl oz)'),
          location: pick('Top Tray (Audit Alert)', 'Compartiment du haut (Alerte contrôle)', '顶部隔层（安检预警）'),
          quantity: 1,
          isPacked: false,
          customWeightLbs: 0.6,
          customVolumeLiters: 0.4,
          category: pick('Toiletries', 'Articles de toilette', '洗漱用品'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sweater`,
          name: pick('Merino Knit Sweater', 'Chandail en laine mérinos', '美利奴羊毛针织衫'),
          location: pick('Main Compartment', 'Compartiment principal', '主隔层'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.0,
          customVolumeLiters: 2.2,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-rainjacket`,
          name: pick('Packable Rain Jacket', 'Imperméable léger compressible', '便携折叠防水冲锋衣'),
          location: pick('Main Compartment', 'Compartiment principal', '主隔层'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.2,
          customVolumeLiters: 2.2,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-spareclothes`,
          name: pick('Spare Capsule Shirts & Undergarments (3-Day)', 'Tenues et sous-vêtements de rechange (3 jours)', '备用胶囊上衣与贴身衣物（3 天份）'),
          location: pick('Compression Cube', 'Cube de compression', '衣物压缩收纳袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.4,
          customVolumeLiters: 4.2,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-swim`,
          name: pick('Running Shorts & Swimwear', 'Tenue de course et maillot', '跑步短裤与泳衣'),
          location: pick('Mesh Divider', 'Séparateur en filet', '网眼隔层'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.9,
          customVolumeLiters: 1.5,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-meds`,
          name: pick('Prescription Meds & Travel First Aid', 'Médicaments et trousse de premiers soins', '日常处方药品与便携急救包'),
          location: pick('Upper Pocket', 'Pochette supérieure', '顶部内袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.8,
          customVolumeLiters: 0.8,
          category: pick('Health', 'Santé', '医疗健康'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-camera`,
          name: pick('Mirrorless Camera & Zoom Lens', 'Appareil photo et objectif zoom', '微单相机与变焦镜头'),
          location: pick('Padded Divider', 'Séparateur rembourré', '防震软垫隔层'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.1,
          customVolumeLiters: 3.2,
          category: pick('Electronics', 'Électronique', '数码电子'),
          packedFor: travelerLabel
        }
      ]
    },
    {
      id: `${idPrefix}-checked`,
      type: 'CHECKED',
      label: pick('Checked Suitcase', 'Valise enregistrée', '托运行李箱'),
      assignedTo: travelerLabel,
      material: 'HARD_SHELL',
      emptyBagWeightLbs: 10.5,
      maxWeightLimitLbs: 50,
      maxVolumeLiters: 85,
      items: [
        {
          id: `${idPrefix}-item-coat`,
          name: pick('Lined Wool Travel Coat', 'Manteau de voyage doublé en laine', '羊毛内衬防寒长外套'),
          location: pick('Garment Section', 'Section vêtements', '衣物挂放区'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.2,
          customVolumeLiters: 5.8,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-shirts`,
          name: pick('Button-Down Shirts', 'Chemises boutonnées', '纽扣休闲衬衫'),
          location: pick('Right Shell', 'Coque droite', '右侧箱壳区'),
          quantity: 3,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 1.2,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-knittops`,
          name: pick('Breathable Knit Tops', 'Hauts respirants en tricot', '透气针织上衣'),
          location: pick('Right Shell', 'Coque droite', '右侧箱壳区'),
          quantity: 2,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 1.2,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-trousers`,
          name: pick('Denim Jeans & Chinos', 'Jeans et pantalons chino', '牛仔裤与休闲斜纹裤'),
          location: pick('Left Shell', 'Coque gauche', '左侧箱壳区'),
          quantity: 3,
          isPacked: true,
          customWeightLbs: 1.5,
          customVolumeLiters: 1.8,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sweaters`,
          name: pick('Midweight Knit Sweaters', 'Chandails en tricot mi-saison', '中厚季针织毛衣'),
          location: pick('Right Shell', 'Coque droite', '右侧箱壳区'),
          quantity: 3,
          isPacked: true,
          customWeightLbs: 1.2,
          customVolumeLiters: 2.2,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-toiletries`,
          name: pick('Checked Wash Kit & Bath Bottles (200 ml)', 'Trousse de toilette enregistrée (200 mL)', '大瓶托运洗漱包 (200 mL)'),
          location: pick('Side Pocket', 'Pochette latérale', '侧边防漏袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.8,
          customVolumeLiters: 2.0,
          category: pick('Toiletries', 'Articles de toilette', '洗漱用品'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sneakers`,
          name: pick('Trail & Walking Sneakers', 'Espadrilles de marche et sentier', '徒步与城市步行运动鞋'),
          location: pick('Shoe Bag', 'Sac à chaussures', '独立鞋袋'),
          quantity: 1,
          isPacked: false,
          customWeightLbs: 3.2,
          customVolumeLiters: 3.5,
          category: pick('Shoes', 'Chaussures', '鞋履'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-loafers`,
          name: pick('Casual Dinner Loafers', 'Chaussures habillées pour le soir', '晚间休闲乐福鞋'),
          location: pick('Shoe Bag', 'Sac à chaussures', '独立鞋袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.9,
          customVolumeLiters: 3.5,
          category: pick('Shoes', 'Chaussures', '鞋履'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-steamer`,
          name: pick('Garment Steamer & Travel Adapter Kit', 'Défroisseur de voyage et trousse câbles', '便携挂烫机与电源线套装'),
          location: pick('Center Pad', 'Coussin central', '中部防震隔垫'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.5,
          customVolumeLiters: 2.2,
          category: pick('Accessories', 'Accessoires', '配饰杂物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sleepwear`,
          name: pick('Undergarments, Socks & Sleepwear (8-Day)', 'Sous-vêtements, chaussettes et pyjamas (8 j)', '内衣裤、袜子与睡衣（8 天份）'),
          location: pick('Left Shell', 'Coque gauche', '左侧箱壳区'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.6,
          customVolumeLiters: 5.4,
          category: pick('Clothing', 'Vêtements', '服装衣物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-rainboots`,
          name: pick('Weather Boots & Compact Umbrella', 'Bottes imperméables et parapluie compact', '防雨短靴与折叠晴雨伞'),
          location: pick('Shoe Bag', 'Sac à chaussures', '独立鞋袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.9,
          customVolumeLiters: 4.5,
          category: pick('Shoes', 'Chaussures', '鞋履'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-souvenirs`,
          name: pick('Extra Hardcover Books & Souvenir Gifts', 'Livres reliés et cadeaux souvenirs', '精装读物与旅行伴手礼'),
          location: pick('Left Shell', 'Coque gauche', '左侧箱壳区'),
          quantity: 2,
          isPacked: true,
          customWeightLbs: 1.5,
          customVolumeLiters: 1.4,
          category: pick('Accessories', 'Accessoires', '配饰杂物'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-guidebook`,
          name: pick('UK Travel Guide & Packable Day Tote', 'Guide Royaume-Uni et sac d’appoint pliable', '英国旅行指南与折叠随身手提袋'),
          location: pick('Mesh Divider', 'Séparateur en filet', '网眼隔层'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.3,
          customVolumeLiters: 1.8,
          category: pick('Accessories', 'Accessoires', '配饰杂物'),
          packedFor: travelerLabel
        }
      ]
    },
    {
      id: `${idPrefix}-personal`,
      type: 'PERSONAL',
      label: pick('Personal Backpack', 'Sac à dos personnel', '个人随身背包'),
      assignedTo: travelerLabel,
      material: 'FABRIC',
      emptyBagWeightLbs: 1.5,
      maxVolumeLiters: 15,
      items: [
        {
          id: `${idPrefix}-item-passport`,
          name: pick('Passport & Boarding Pass', 'Passeport et carte d’embarquement', '护照与登机牌'),
          location: pick('Front Zipper Pocket', 'Pochette avant à glissière', '前置拉链袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.1,
          customVolumeLiters: 0.1,
          category: pick('Documents', 'Documents', '重要证件'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-laptop`,
          name: pick('14" Laptop & Charger', 'Ordinateur portable 14 po et chargeur', '14 英寸笔记本电脑与充电器'),
          location: pick('Padded Sleeve', 'Housse rembourrée', '防震电脑夹层'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.2,
          customVolumeLiters: 3.0,
          category: pick('Electronics', 'Électronique', '数码电子'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-headphones`,
          name: pick('Noise-Canceling Headphones', 'Écouteurs à réduction de bruit', '主动降噪耳机'),
          location: pick('Main Pocket', 'Compartiment principal', '主袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 1.2,
          category: pick('Electronics', 'Électronique', '数码电子'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-adapter`,
          name: pick('Universal UK/EU Plug Adapter', 'Adaptateur universel R.-U. / UE', '英标 / 欧标通用旅行转换插头'),
          location: pick('Cable Pouch', 'Trousse câbles', '数据线收纳袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.4,
          customVolumeLiters: 0.4,
          category: pick('Electronics', 'Électronique', '数码电子'),
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-pillow-bottle`,
          name: pick('Empty Water Bottle & Travel Pillow', 'Gourde vide et oreiller de voyage', '便携空水壶与充气旅行颈枕'),
          location: pick('Side Sleeve', 'Pochette latérale', '侧边插袋'),
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.2,
          customVolumeLiters: 3.5,
          category: pick('Comfort', 'Confort', '机舱舒适'),
          packedFor: travelerLabel
        }
      ]
    }
  ];

  return {
    id: idPrefix,
    name: pick('Sample trip: London Heathrow', 'Exemple de voyage : Londres Heathrow', '示范行程：伦敦希思罗机场'),
    travelType: 'PLANE',
    companyName: 'Air Canada',
    flightNumber: 'AC856',
    fareFamily: 'Economy Standard',
    seatClassOrCarSize: 'Economy Standard',
    originCity: pick('Toronto (YYZ)', 'Toronto (YYZ)', '多伦多 (YYZ)'),
    destinationCity: pick('London (LHR)', 'Londres (LHR)', '伦敦 (LHR)'),
    destinationCountry: 'United Kingdom',
    aircraftType: 'Boeing 777-300ER',
    departureDate: departure.toISOString().split('T')[0],
    departureTime: '20:45',
    returnTripDate: returnDate.toISOString().split('T')[0],
    returnTripTime: '12:10',
    departureCountdownEnabled: true,
    departureReminders: getDefaultDepartureReminders(activeLang),
    familyMembers: [travelerLabel],
    bags,
    isDemo: true,
    passportExpiryDate: '2029-08-15',
    gateChecklist: [
      {
        id: `${idPrefix}-gc-1`,
        text: pick(
          'Valid Passport (6+ months validity) & UK ETA checked',
          'Passeport valide (6+ mois) et autorisation ETA R.-U. vérifiés',
          '已核对有效护照（有效期 6 个月以上）及英国 UK ETA 授权'
        ),
        completed: true,
        required: true
      },
      {
        id: `${idPrefix}-gc-2`,
        text: pick(
          '10,000mAh power bank packed in cabin carry-on',
          'Batterie externe 10 000 mAh placée en bagage de cabine',
          '10,000mAh 充电宝已装入客舱随身行李'
        ),
        completed: true,
        required: true
      },
      {
        id: `${idPrefix}-gc-3`,
        text: pick(
          'Carry-on liquids <= 100 ml (3.4 oz) in 1-liter bag',
          'Liquides en cabine ≤ 100 mL (3,4 oz) dans un sac transparent de 1 L',
          '随身液体单瓶 ≤ 100 mL（3.4 fl oz），已集中装入 1 L 透明密封袋'
        ),
        completed: false,
        required: true
      },
      {
        id: `${idPrefix}-gc-4`,
        text: pick(
          'Checked bag balanced under 50 lb Air Canada cap',
          'Bagage enregistré équilibré sous la limite de 50 lb d’Air Canada',
          '托运行李箱重量已调配至加拿大航空 50 lb 限额以内'
        ),
        completed: false,
        required: true
      }
    ]
  };
}
