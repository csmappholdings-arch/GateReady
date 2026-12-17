import { BagType } from '../types/travel';
import { AppLang, detectLangFromPath } from '../i18n/config';

export interface TemplateItem {
  name: string;
  category: string;
  quantity: number;
  location: string;
  estimatedWeightLbs: number;
}

export interface PackingTemplate {
  id: string;
  name: string;
  description: string;
  recommendedBagType: BagType;
  idealTripLengthDays: number;
  badge: string;
  items: TemplateItem[];
}

export const FREQUENT_TRAVELER_TEMPLATES: PackingTemplate[] = [
  {
    id: '3-day-business',
    name: '3-Day Business Trip (Road Warrior)',
    description: 'Crisp professional essentials, work tech, dopp kit, and business casual rotation.',
    recommendedBagType: 'CARRY_ON',
    idealTripLengthDays: 3,
    badge: 'Business',
    items: [
      { name: 'Business Dress Shirts / Blouses', category: 'Clothing', quantity: 3, location: 'Main Compartment', estimatedWeightLbs: 1.5 },
      { name: 'Tailored Slacks / Dress Trousers', category: 'Clothing', quantity: 2, location: 'Main Compartment', estimatedWeightLbs: 2.0 },
      { name: 'Suit Jacket / Blazer', category: 'Clothing', quantity: 1, location: 'Suit Garment Sleeve', estimatedWeightLbs: 2.2 },
      { name: 'Dress Shoes & Belt', category: 'Footwear', quantity: 1, location: 'Shoe Pouch', estimatedWeightLbs: 2.5 },
      { name: 'Underwear & Dress Socks (3-day pack)', category: 'Clothing', quantity: 3, location: 'Packing Cube', estimatedWeightLbs: 0.8 },
      { name: 'Casual Evening T-Shirt & Chinos', category: 'Clothing', quantity: 1, location: 'Main Compartment', estimatedWeightLbs: 1.2 },
      { name: 'TSA 3-1-1 Toiletry Kit & Shaver', category: 'Toiletries', quantity: 1, location: 'Quick-Access Top Pocket', estimatedWeightLbs: 1.2 },
      { name: 'Work Laptop & 65W GaN Charger', category: 'Electronics', quantity: 1, location: 'Padded Laptop Sleeve', estimatedWeightLbs: 3.5 },
      { name: 'High-Capacity Power Bank (Carry-On only)', category: 'Electronics', quantity: 1, location: 'Front Zipper', estimatedWeightLbs: 0.9 },
      { name: 'Work Badge, Business Cards & Notepad', category: 'Work', quantity: 1, location: 'Organizer Pocket', estimatedWeightLbs: 0.5 }
    ]
  },
  {
    id: 'weekend-getaway',
    name: 'Weekend Getaway (48-Hour Pack)',
    description: 'Lightweight weekend essentials designed to fit easily in a carry-on or personal item.',
    recommendedBagType: 'CARRY_ON',
    idealTripLengthDays: 2,
    badge: 'Quick Trip',
    items: [
      { name: 'Casual T-Shirts / Tops', category: 'Clothing', quantity: 3, location: 'Main Compartment', estimatedWeightLbs: 1.2 },
      { name: 'Jeans or Versatile Chinos', category: 'Clothing', quantity: 1, location: 'Main Compartment', estimatedWeightLbs: 1.3 },
      { name: 'Comfortable Walking Sneakers', category: 'Footwear', quantity: 1, location: 'Bottom Compartment', estimatedWeightLbs: 1.8 },
      { name: 'Lightweight Layer / Zip Hoodie', category: 'Clothing', quantity: 1, location: 'Top of Bag', estimatedWeightLbs: 1.1 },
      { name: 'Underwear & Ankle Socks (3 sets)', category: 'Clothing', quantity: 3, location: 'Small Packing Cube', estimatedWeightLbs: 0.7 },
      { name: 'Toothbrush, Travel Paste & Deodorant', category: 'Toiletries', quantity: 1, location: 'Zip Pocket', estimatedWeightLbs: 0.6 },
      { name: 'Phone Fast-Charger & Long Cable', category: 'Electronics', quantity: 1, location: 'Side Mesh Pocket', estimatedWeightLbs: 0.4 },
      { name: 'Sunglasses & Portable Umbrella', category: 'Accessories', quantity: 1, location: 'Front Pocket', estimatedWeightLbs: 0.8 }
    ]
  },
  {
    id: 'tech-nomad',
    name: 'Tech Nomad & Power Gear',
    description: 'Complete digital setup with adapters, backup cables, and protective accessories.',
    recommendedBagType: 'PERSONAL',
    idealTripLengthDays: 7,
    badge: 'Tech & Gear',
    items: [
      { name: 'Universal International Power Adapter', category: 'Electronics', quantity: 1, location: 'Tech Pouch', estimatedWeightLbs: 0.6 },
      { name: 'Noise-Cancelling Travel Headphones', category: 'Electronics', quantity: 1, location: 'Main Tech Compartment', estimatedWeightLbs: 0.8 },
      { name: 'Multi-Port USB-C Charging Hub (100W)', category: 'Electronics', quantity: 1, location: 'Tech Pouch', estimatedWeightLbs: 0.7 },
      { name: 'Backup Braided USB-C & Lightning Cables', category: 'Electronics', quantity: 3, location: 'Cable Organizer', estimatedWeightLbs: 0.4 },
      { name: 'Ultra-Slim Wireless Mouse & Mousepad', category: 'Electronics', quantity: 1, location: 'Side Slip', estimatedWeightLbs: 0.3 },
      { name: 'E-Reader / Tablet & Folio Stand', category: 'Electronics', quantity: 1, location: 'Tablet Pocket', estimatedWeightLbs: 1.2 },
      { name: 'Travel Power Bank 20,000mAh (TSA compliant)', category: 'Electronics', quantity: 1, location: 'Quick Access', estimatedWeightLbs: 1.1 },
      { name: 'Screen Cleaning Cloth & Cable Ties', category: 'Accessories', quantity: 1, location: 'Zipper Mesh', estimatedWeightLbs: 0.1 }
    ]
  },
  {
    id: '1-week-vacation',
    name: '1-Week Leisure / Family Vacation',
    description: 'Comprehensive wardrobe, hygiene kit, medications, and return laundry divider.',
    recommendedBagType: 'CHECKED',
    idealTripLengthDays: 7,
    badge: 'Vacation',
    items: [
      { name: 'Everyday Shirts / Tops (7-pack)', category: 'Clothing', quantity: 7, location: 'Large Cube', estimatedWeightLbs: 3.2 },
      { name: 'Pants, Jeans & Casual Bottoms (3-pack)', category: 'Clothing', quantity: 3, location: 'Bottom of Suitcase', estimatedWeightLbs: 3.8 },
      { name: 'Evening / Dinner Outfits (2-pack)', category: 'Clothing', quantity: 2, location: 'Middle Section', estimatedWeightLbs: 2.2 },
      { name: 'Underwear & Socks (8 pairs)', category: 'Clothing', quantity: 8, location: 'Undergarment Cube', estimatedWeightLbs: 1.8 },
      { name: 'Pajamas / Sleepwear (2 sets)', category: 'Clothing', quantity: 2, location: 'Side Pocket', estimatedWeightLbs: 1.0 },
      { name: 'Casual Shoes & Dressier Shoes', category: 'Footwear', quantity: 2, location: 'Shoe Bags', estimatedWeightLbs: 3.6 },
      { name: 'Full Toiletry Bag & Skincare Kit', category: 'Toiletries', quantity: 1, location: 'Checked Bag Waterproof Pocket', estimatedWeightLbs: 2.5 },
      { name: 'First Aid Kit, Pain Relief & Bandages', category: 'Medical', quantity: 1, location: 'Interior Mesh', estimatedWeightLbs: 0.8 },
      { name: 'Compact Steamer / Wrinkle Release', category: 'Appliances', quantity: 1, location: 'Corner of Suitcase', estimatedWeightLbs: 1.4 },
      { name: 'Drawstring Laundry Bag for Dirty Clothes', category: 'Organization', quantity: 1, location: 'Zipper Divider', estimatedWeightLbs: 0.2 }
    ]
  }
];

export const FREQUENT_TRAVELER_TEMPLATES_FR: PackingTemplate[] = [
  {
    id: '3-day-business',
    name: 'Voyage d’affaires de 3 jours',
    description: 'Tenues professionnelles soignées, matériel informatique, trousse de toilette et tenues de soirée.',
    recommendedBagType: 'CARRY_ON',
    idealTripLengthDays: 3,
    badge: 'Affaires',
    items: [
      { name: 'Chemises habillées / Chemisiers', category: 'Vêtements', quantity: 3, location: 'Compartiment principal', estimatedWeightLbs: 1.5 },
      { name: 'Pantalons de ville ajustés', category: 'Vêtements', quantity: 2, location: 'Compartiment principal', estimatedWeightLbs: 2.0 },
      { name: 'Veston / Blazer', category: 'Vêtements', quantity: 1, location: 'Housse à vêtement', estimatedWeightLbs: 2.2 },
      { name: 'Chaussures habillées et ceinture', category: 'Chaussures', quantity: 1, location: 'Pochette à chaussures', estimatedWeightLbs: 2.5 },
      { name: 'Sous-vêtements et chaussettes habillées (3 jours)', category: 'Vêtements', quantity: 3, location: 'Cube de rangement', estimatedWeightLbs: 0.8 },
      { name: 'T-shirt décontracté et chino pour le soir', category: 'Vêtements', quantity: 1, location: 'Compartiment principal', estimatedWeightLbs: 1.2 },
      { name: 'Trousse de toilette 3-1-1 TSA/ACSTA et rasoir', category: 'Articles de toilette', quantity: 1, location: 'Pochette supérieure accès rapide', estimatedWeightLbs: 1.2 },
      { name: 'Ordinateur portable et chargeur 65W GaN', category: 'Électronique', quantity: 1, location: 'Housse matelassée pour ordinateur', estimatedWeightLbs: 3.5 },
      { name: 'Batterie externe haute capacité (cabine seulement)', category: 'Électronique', quantity: 1, location: 'Pochette avant à glissière', estimatedWeightLbs: 0.9 },
      { name: 'Insigne d’accès, cartes d’affaires et carnet', category: 'Travail', quantity: 1, location: 'Pochette organiseur', estimatedWeightLbs: 0.5 }
    ]
  },
  {
    id: 'weekend-getaway',
    name: 'Escapade de fin de semaine (48 h)',
    description: 'Essentiels légers pour 48 heures pensés pour tenir facilement en cabine ou dans un article personnel.',
    recommendedBagType: 'CARRY_ON',
    idealTripLengthDays: 2,
    badge: 'Court séjour',
    items: [
      { name: 'T-shirts / Hauts décontractés', category: 'Vêtements', quantity: 3, location: 'Compartiment principal', estimatedWeightLbs: 1.2 },
      { name: 'Jean ou pantalon chino polyvalent', category: 'Vêtements', quantity: 1, location: 'Compartiment principal', estimatedWeightLbs: 1.3 },
      { name: 'Espadrilles de marche confortables', category: 'Chaussures', quantity: 1, location: 'Compartiment inférieur', estimatedWeightLbs: 1.8 },
      { name: 'Couche légère / Kangourou à glissière', category: 'Vêtements', quantity: 1, location: 'Dessus du bagage', estimatedWeightLbs: 1.1 },
      { name: 'Sous-vêtements et socquettes (3 paires)', category: 'Vêtements', quantity: 3, location: 'Petit cube de rangement', estimatedWeightLbs: 0.7 },
      { name: 'Brosse à dents, dentifrice format voyage et déodorant', category: 'Articles de toilette', quantity: 1, location: 'Pochette à glissière', estimatedWeightLbs: 0.6 },
      { name: 'Chargeur rapide et câble long de téléphone', category: 'Électronique', quantity: 1, location: 'Pochette latérale en filet', estimatedWeightLbs: 0.4 },
      { name: 'Lunettes de soleil et parapluie compact', category: 'Accessoires', quantity: 1, location: 'Pochette avant', estimatedWeightLbs: 0.8 }
    ]
  },
  {
    id: 'tech-nomad',
    name: 'Nomade numérique et équipement techno',
    description: 'Configuration complète avec adaptateurs internationaux, câbles de secours et accessoires.',
    recommendedBagType: 'PERSONAL',
    idealTripLengthDays: 7,
    badge: 'Techno',
    items: [
      { name: 'Adaptateur électrique universel international', category: 'Électronique', quantity: 1, location: 'Trousse techno', estimatedWeightLbs: 0.6 },
      { name: 'Casque d’écoute à réduction de bruit', category: 'Électronique', quantity: 1, location: 'Compartiment techno principal', estimatedWeightLbs: 0.8 },
      { name: 'Concentrateur USB-C multiport (100W)', category: 'Électronique', quantity: 1, location: 'Trousse techno', estimatedWeightLbs: 0.7 },
      { name: 'Câbles USB-C et Lightning tressés de rechange', category: 'Électronique', quantity: 3, location: 'Organiseur de câbles', estimatedWeightLbs: 0.4 },
      { name: 'Souris sans fil ultra-mince et tapis', category: 'Électronique', quantity: 1, location: 'Pochette latérale', estimatedWeightLbs: 0.3 },
      { name: 'Liseuse / Tablette avec support', category: 'Électronique', quantity: 1, location: 'Pochette tablette', estimatedWeightLbs: 1.2 },
      { name: 'Batterie portative 20 000 mAh (conforme TSA/ACSTA)', category: 'Électronique', quantity: 1, location: 'Accès rapide', estimatedWeightLbs: 1.1 },
      { name: 'Chiffon pour écran et attaches à câbles', category: 'Accessoires', quantity: 1, location: 'Filet à glissière', estimatedWeightLbs: 0.1 }
    ]
  },
  {
    id: '1-week-vacation',
    name: 'Vacances de 7 jours / Famille',
    description: 'Garde-robe complète d’une semaine, trousse d’hygiène, médicaments et sac pour le linge sale.',
    recommendedBagType: 'CHECKED',
    idealTripLengthDays: 7,
    badge: 'Vacances',
    items: [
      { name: 'T-shirts / Hauts de tous les jours (7)', category: 'Vêtements', quantity: 7, location: 'Grand cube', estimatedWeightLbs: 3.2 },
      { name: 'Pantalons, jeans et bas décontractés (3)', category: 'Vêtements', quantity: 3, location: 'Fond de la valise', estimatedWeightLbs: 3.8 },
      { name: 'Tenues de soirée / restaurant (2)', category: 'Vêtements', quantity: 2, location: 'Section centrale', estimatedWeightLbs: 2.2 },
      { name: 'Sous-vêtements et chaussettes (8 paires)', category: 'Vêtements', quantity: 8, location: 'Cube sous-vêtements', estimatedWeightLbs: 1.8 },
      { name: 'Pyjamas / Vêtements de nuit (2)', category: 'Vêtements', quantity: 2, location: 'Pochette latérale', estimatedWeightLbs: 1.0 },
      { name: 'Chaussures décontractées et chaussures habillées', category: 'Chaussures', quantity: 2, location: 'Sacs à chaussures', estimatedWeightLbs: 3.6 },
      { name: 'Trousse de toilette complète et soins de la peau', category: 'Articles de toilette', quantity: 1, location: 'Pochette étanche (bagage enregistré)', estimatedWeightLbs: 2.5 },
      { name: 'Trousse de premiers soins, antidouleurs et pansements', category: 'Médicaments', quantity: 1, location: 'Filet intérieur', estimatedWeightLbs: 0.8 },
      { name: 'Défroisseur compact de voyage', category: 'Appareils', quantity: 1, location: 'Coin de la valise', estimatedWeightLbs: 1.4 },
      { name: 'Sac à cordon pour linge sale', category: 'Organisation', quantity: 1, location: 'Séparateur à glissière', estimatedWeightLbs: 0.2 }
    ]
  }
];

export const FREQUENT_TRAVELER_TEMPLATES_ZH: PackingTemplate[] = [
  {
    id: '3-day-business',
    name: '3 天高频商务出差模板',
    description: '干练商务穿搭、办公数码装备、洗漱收纳包及晚间休闲轮换装。',
    recommendedBagType: 'CARRY_ON',
    idealTripLengthDays: 3,
    badge: '商务出差',
    items: [
      { name: '商务衬衫 / 职业女衬', category: '服装衣物', quantity: 3, location: '主隔层', estimatedWeightLbs: 1.5 },
      { name: '合身西裤 / 正装长裤', category: '服装衣物', quantity: 2, location: '主隔层', estimatedWeightLbs: 2.0 },
      { name: '西装外套 / 休闲西服', category: '服装衣物', quantity: 1, location: '西装防尘套', estimatedWeightLbs: 2.2 },
      { name: '正装皮鞋与腰带', category: '鞋履', quantity: 1, location: '鞋袋收纳', estimatedWeightLbs: 2.5 },
      { name: '内衣裤与商务正装袜（3 天份）', category: '服装衣物', quantity: 3, location: '衣物收纳袋', estimatedWeightLbs: 0.8 },
      { name: '晚间休闲 T 恤与休闲裤', category: '服装衣物', quantity: 1, location: '主隔层', estimatedWeightLbs: 1.2 },
      { name: 'TSA 3-1-1 洗漱包与剃须刀', category: '洗漱护肤', quantity: 1, location: '顶部快取袋', estimatedWeightLbs: 1.2 },
      { name: '办公笔记本电脑与 65W 氮化镓充电器', category: '数码电子', quantity: 1, location: '防震电脑夹层', estimatedWeightLbs: 3.5 },
      { name: '大容量充电宝（仅限随身行李）', category: '数码电子', quantity: 1, location: '前置拉链袋', estimatedWeightLbs: 0.9 },
      { name: '工牌、名片盒与笔记本', category: '办公文件', quantity: 1, location: '多功能分格袋', estimatedWeightLbs: 0.5 }
    ]
  },
  {
    id: 'weekend-getaway',
    name: '周末短途微度假（48 小时轻装）',
    description: '轻量化周末必带清单，轻松装入随身登机箱或个人物品包。',
    recommendedBagType: 'CARRY_ON',
    idealTripLengthDays: 2,
    badge: '短途快行',
    items: [
      { name: '休闲 T 恤 / 轻便上衣', category: '服装衣物', quantity: 3, location: '主隔层', estimatedWeightLbs: 1.2 },
      { name: '牛仔裤或百搭休闲裤', category: '服装衣物', quantity: 1, location: '主隔层', estimatedWeightLbs: 1.3 },
      { name: '舒适步行运动鞋', category: '鞋履', quantity: 1, location: '底部隔层', estimatedWeightLbs: 1.8 },
      { name: '轻薄防风外套 / 拉链卫衣', category: '服装衣物', quantity: 1, location: '箱体最上层', estimatedWeightLbs: 1.1 },
      { name: '内衣与短袜（3 套）', category: '服装衣物', quantity: 3, location: '小号收纳袋', estimatedWeightLbs: 0.7 },
      { name: '牙刷、旅行装牙膏与止汗露', category: '洗漱护肤', quantity: 1, location: '拉链内袋', estimatedWeightLbs: 0.6 },
      { name: '手机快充头与加长数据线', category: '数码电子', quantity: 1, location: '侧边网袋', estimatedWeightLbs: 0.4 },
      { name: '太阳镜与折叠便携晴雨伞', category: '配饰杂物', quantity: 1, location: '前袋', estimatedWeightLbs: 0.8 }
    ]
  },
  {
    id: 'tech-nomad',
    name: '数字游民与多设备数码套装',
    description: '完整移动办公装备：全球转换插头、备用数据线、降噪耳机与防护配件。',
    recommendedBagType: 'PERSONAL',
    idealTripLengthDays: 7,
    badge: '数码装备',
    items: [
      { name: '全球通用电源转换插头', category: '数码电子', quantity: 1, location: '数码配件包', estimatedWeightLbs: 0.6 },
      { name: '主动降噪头戴式旅行耳机', category: '数码电子', quantity: 1, location: '数码主仓', estimatedWeightLbs: 0.8 },
      { name: '100W 多口 USB-C 桌面充电头', category: '数码电子', quantity: 1, location: '数码配件包', estimatedWeightLbs: 0.7 },
      { name: '备用编织 USB-C 与 Lightning 数据线', category: '数码电子', quantity: 3, location: '数据线收纳袋', estimatedWeightLbs: 0.4 },
      { name: '超薄无线鼠标与便携鼠标垫', category: '数码电子', quantity: 1, location: '侧滑插袋', estimatedWeightLbs: 0.3 },
      { name: '电子书阅读器 / 平板及保护壳支架', category: '数码电子', quantity: 1, location: '平板夹层', estimatedWeightLbs: 1.2 },
      { name: '20,000mAh 旅行充电宝（符合航空安检规范）', category: '数码电子', quantity: 1, location: '快取前袋', estimatedWeightLbs: 1.1 },
      { name: '屏幕擦拭布与魔术理线带', category: '配饰杂物', quantity: 1, location: '拉链网袋', estimatedWeightLbs: 0.1 }
    ]
  },
  {
    id: '1-week-vacation',
    name: '7 天休闲 / 亲子家庭度假模板',
    description: '整周换洗衣物、完整洗护包、常备药品与返程脏衣分隔袋。',
    recommendedBagType: 'CHECKED',
    idealTripLengthDays: 7,
    badge: '长途度假',
    items: [
      { name: '日常替换上衣 / T 恤（7 件）', category: '服装衣物', quantity: 7, location: '大号衣物压缩袋', estimatedWeightLbs: 3.2 },
      { name: '长裤、牛仔裤与休闲下装（3 件）', category: '服装衣物', quantity: 3, location: '行李箱底层', estimatedWeightLbs: 3.8 },
      { name: '晚宴 / 餐厅外出穿搭（2 套）', category: '服装衣物', quantity: 2, location: '箱体中层', estimatedWeightLbs: 2.2 },
      { name: '内衣裤与袜子（8 双）', category: '服装衣物', quantity: 8, location: '内衣专属收纳袋', estimatedWeightLbs: 1.8 },
      { name: '睡衣 / 家居服（2 套）', category: '服装衣物', quantity: 2, location: '侧边袋', estimatedWeightLbs: 1.0 },
      { name: '休闲平底鞋与轻便正装鞋', category: '鞋履', quantity: 2, location: '独立鞋袋', estimatedWeightLbs: 3.6 },
      { name: '正装大容量洗漱护肤包', category: '洗漱护肤', quantity: 1, location: '托运箱防水隔袋', estimatedWeightLbs: 2.5 },
      { name: '便携急救包、退烧止痛药与创可贴', category: '医疗药品', quantity: 1, location: '内侧网袋', estimatedWeightLbs: 0.8 },
      { name: '迷你手持挂烫机 / 除皱喷雾', category: '小型电器', quantity: 1, location: '箱角空隙', estimatedWeightLbs: 1.4 },
      { name: '抽绳脏衣收纳袋（返程分隔用）', category: '收纳整理', quantity: 1, location: '拉链隔层', estimatedWeightLbs: 0.2 }
    ]
  }
];

export function getFrequentTravelerTemplates(lang?: AppLang): PackingTemplate[] {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  if (activeLang === 'fr-CA') return FREQUENT_TRAVELER_TEMPLATES_FR;
  if (activeLang === 'zh-Hans') return FREQUENT_TRAVELER_TEMPLATES_ZH;
  return FREQUENT_TRAVELER_TEMPLATES;
}
