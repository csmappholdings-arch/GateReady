import { Trip } from '../types/travel';
import { PackingTemplateItem } from './packingTemplates';
import { AppLang, detectLangFromPath } from '../i18n/config';

export function generateSmartPackingSuggestions(trip: Trip, lang?: AppLang): {
  category: string;
  reason: string;
  suggestions: PackingTemplateItem[];
}[] {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';

  const result: { category: string; reason: string; suggestions: PackingTemplateItem[] }[] = [];
  const dest = (trip.destinationCity || trip.name || '').toLowerCase();
  const origin = (trip.originCity || '').toLowerCase();
  const isFlight = trip.travelType === 'PLANE';
  const isCruise = trip.travelType === 'CRUISE';
  const isCar = trip.travelType === 'CAR';
  const travelers = trip.familyMembers || [];
  const hasKids = travelers.some(
    (t) =>
      t.toLowerCase().includes('child') ||
      t.toLowerCase().includes('kid') ||
      t.toLowerCase().includes('toddler') ||
      t.toLowerCase().includes('baby') ||
      t.toLowerCase().includes('enfant') ||
      t.toLowerCase().includes('bébé') ||
      t.includes('儿童') ||
      t.includes('孩子') ||
      t.includes('宝宝') ||
      t.includes('婴儿') ||
      t.includes('幼儿')
  );

  const isLikelyInternational =
    dest.includes('london') || dest.includes('londres') || dest.includes('伦敦') ||
    dest.includes('paris') || dest.includes('巴黎') ||
    dest.includes('tokyo') || dest.includes('东京') ||
    dest.includes('rome') || dest.includes('罗马') ||
    dest.includes('europe') || dest.includes('欧洲') ||
    dest.includes('mexico') || dest.includes('mexique') || dest.includes('墨西哥') ||
    dest.includes('cancun') || dest.includes('坎昆') ||
    dest.includes('costa rica') || dest.includes('哥斯达黎加') ||
    dest.includes('japan') || dest.includes('japon') || dest.includes('日本') ||
    dest.includes('uk') || dest.includes('england') || dest.includes('英国') ||
    dest.includes('spain') || dest.includes('espagne') || dest.includes('西班牙') ||
    dest.includes('singapore') || dest.includes('新加坡') ||
    (origin && dest && !origin.includes('canada') && dest.includes('canada')) ||
    (origin.includes('canada') && !dest.includes('canada') && !dest.includes('toronto') && !dest.includes('vancouver') && !dest.includes('montreal') && !dest.includes('montréal'));

  if (isLikelyInternational || isFlight) {
    result.push({
      category: isFr
        ? isFlight ? 'Essentiels vol et international' : 'Essentiels voyage et international'
        : isZh
          ? isFlight ? '国际及乘机必带好物' : '跨境与交通必带好物'
          : isFlight ? 'International & Flight Essentials' : 'International & Transit Essentials',
      reason: isFr
        ? isFlight
          ? `Adapté aux vols vers ${trip.destinationCity || 'votre destination'}`
          : `Adapté à votre itinéraire vers ${trip.destinationCity || 'votre destination'}`
        : isZh
          ? isFlight
            ? `为飞往 ${trip.destinationCity || '目的地'} 的航班专属匹配`
            : `为前往 ${trip.destinationCity || '目的地'} 的行程专属匹配`
          : isFlight
            ? `Tailored for flights to ${trip.destinationCity || 'your destination'}`
            : `Tailored for trips to ${trip.destinationCity || 'your destination'}`,
      suggestions: isFr
        ? [
            { name: 'Adaptateur universel (double USB-C)', category: 'Électronique', defaultQty: 1, weightLbs: 0.4 },
            { name: 'Étiquette d’identification pour bagages', category: 'Essentiels de voyage', defaultQty: 2, weightLbs: 0.1 },
            { name: 'Pochette passeport et documents', category: 'Documents', defaultQty: 1, weightLbs: 0.1 },
            { name: 'Écouteurs à réduction de bruit', category: 'Électronique', defaultQty: 1, weightLbs: 0.5 },
            { name: isFlight ? 'Brume hydratante et baume à lèvres (cabine)' : 'Brume hydratante et baume à lèvres', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.25 }
          ]
        : isZh
          ? [
              { name: '全球通用旅行转换插头（双口 USB-C）', category: '数码电子', defaultQty: 1, weightLbs: 0.4 },
              { name: '行李防丢识别挂牌', category: '出行必带', defaultQty: 2, weightLbs: 0.1 },
              { name: '护照及签证文件收纳袋', category: '重要证件', defaultQty: 1, weightLbs: 0.1 },
              { name: '主动降噪耳机 / 耳塞', category: '数码电子', defaultQty: 1, weightLbs: 0.5 },
              { name: isFlight ? '机舱保湿喷雾与润唇膏' : '旅行保湿喷雾与润唇膏', category: '洗漱用品', defaultQty: 1, weightLbs: 0.25 }
            ]
          : [
              { name: 'Universal Plug Adapter (Dual USB-C)', category: 'Electronics', defaultQty: 1, weightLbs: 0.4 },
              { name: 'Luggage Tag / Bag Identifier', category: 'Travel essentials', defaultQty: 2, weightLbs: 0.1 },
              { name: 'Passport & Visa Documentation Pouch', category: 'Documents', defaultQty: 1, weightLbs: 0.1 },
              { name: 'Noise-Cancelling Earbuds / Headphones', category: 'Electronics', defaultQty: 1, weightLbs: 0.5 },
              { name: isFlight ? 'In-Flight Hydration Mist & Lip Balm' : 'Travel Hydration Mist & Lip Balm', category: 'Toiletries', defaultQty: 1, weightLbs: 0.25 }
            ]
    });
  }

  const isBeachOrWarm =
    dest.includes('miami') || dest.includes('迈阿密') ||
    dest.includes('cancun') || dest.includes('坎昆') ||
    dest.includes('hawaii') || dest.includes('夏威夷') ||
    dest.includes('caribbean') || dest.includes('caraïbes') || dest.includes('加勒比') ||
    dest.includes('orlando') || dest.includes('奥兰多') ||
    dest.includes('bali') || dest.includes('巴厘岛') ||
    dest.includes('punta cana') || dest.includes('蓬塔卡纳') ||
    dest.includes('jamaica') || dest.includes('jamaïque') || dest.includes('牙买加') ||
    dest.includes('bahamas') || dest.includes('巴哈马') ||
    isCruise;

  if (isBeachOrWarm) {
    result.push({
      category: isFr ? 'Trousse soleil, plage et complexe' : isZh ? '阳光海滩与度假套装' : 'Sun, Sea & Resort Pack',
      reason: isFr ? 'Climat chaud ou croisière détecté' : isZh ? '识别到温暖海滨气候或邮轮行程' : 'Detected warm climate or cruise itinerary',
      suggestions: isFr
        ? [
            { name: 'Crème solaire résistante à l’eau', category: 'Articles de toilette', defaultQty: 2, weightLbs: 0.7 },
            { name: 'Lunettes de soleil polarisées', category: 'Accessoires', defaultQty: 1, weightLbs: 0.2 },
            { name: 'Serviette de plage en microfibre', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.6 },
            { name: 'Pochette étanche pour téléphone', category: 'Accessoires', defaultQty: 1, weightLbs: 0.2 },
            { name: 'Sandales / Chaussures d’eau', category: 'Chaussures', defaultQty: 1, weightLbs: 0.8 }
          ]
        : isZh
          ? [
              { name: '珊瑚礁友好防水防晒霜', category: '洗漱用品', defaultQty: 2, weightLbs: 0.7 },
              { name: '偏光防晒太阳镜', category: '配饰杂物', defaultQty: 1, weightLbs: 0.2 },
              { name: '速干超细纤维沙滩浴巾', category: '出行必带', defaultQty: 1, weightLbs: 0.6 },
              { name: '手机潜水透明防水袋', category: '配饰杂物', defaultQty: 1, weightLbs: 0.2 },
              { name: '舒适涉水鞋 / 人字拖', category: '鞋履', defaultQty: 1, weightLbs: 0.8 }
            ]
          : [
              { name: 'Reef-Friendly Water-Resistant Sunscreen', category: 'Toiletries', defaultQty: 2, weightLbs: 0.7 },
              { name: 'Polarized UV Sunglasses', category: 'Accessories', defaultQty: 1, weightLbs: 0.2 },
              { name: 'Quick-Dry Microfiber Beach Towel', category: 'Travel essentials', defaultQty: 1, weightLbs: 0.6 },
              { name: 'Waterproof Submersible Phone Pouch', category: 'Accessories', defaultQty: 1, weightLbs: 0.2 },
              { name: 'Comfortable Water Shoes / Flip Flops', category: 'Footwear', defaultQty: 1, weightLbs: 0.8 }
            ]
    });
  }

  if (hasKids) {
    result.push({
      category: isFr ? 'Trousse confort enfants et famille' : isZh ? '亲子与儿童出行舒适套装' : 'Child & Family Comfort Kit',
      reason: isFr
        ? `${travelers.length} voyageurs avec enfants`
        : isZh
          ? `共 ${travelers.length} 位同行旅客（含儿童）`
          : `${travelers.length} travelers with children on journey`,
      suggestions: isFr
        ? [
            { name: 'Collations et gobelets antifuites', category: 'Articles bébé et enfants', defaultQty: 3, weightLbs: 0.6 },
            { name: 'Tablette avec films téléchargés hors ligne', category: 'Articles bébé et enfants', defaultQty: 1, weightLbs: 1.1 },
            { name: 'Casque audio enfant à volume limité', category: 'Articles bébé et enfants', defaultQty: 1, weightLbs: 0.4 },
            { name: 'Lingettes désinfectantes et gel mains', category: 'Articles de toilette', defaultQty: 2, weightLbs: 0.5 },
            { name: 'Tenue de rechange en cabine (enfant et parent)', category: 'Vêtements', defaultQty: 2, weightLbs: 1.2 }
          ]
        : isZh
          ? [
              { name: '防漏儿童水杯与旅途小零食', category: '母婴儿童用品', defaultQty: 3, weightLbs: 0.6 },
              { name: '已缓存离线动画的儿童平板电脑', category: '母婴儿童用品', defaultQty: 1, weightLbs: 1.1 },
              { name: '儿童安全音量限制耳机', category: '母婴儿童用品', defaultQty: 1, weightLbs: 0.4 },
              { name: '消毒湿巾与便携免洗洗手液', category: '洗漱用品', defaultQty: 2, weightLbs: 0.5 },
              { name: '随身客舱应急替换衣物（儿童与家长）', category: '服装衣物', defaultQty: 2, weightLbs: 1.2 }
            ]
          : [
              { name: 'Spill-Proof Snack Cups & Travel Snacks', category: "Baby and children's items", defaultQty: 3, weightLbs: 0.6 },
              { name: 'Children Tablet with Downloaded Offline Movies', category: "Baby and children's items", defaultQty: 1, weightLbs: 1.1 },
              { name: 'Kid-Safe Volume Limiting Headphones', category: "Baby and children's items", defaultQty: 1, weightLbs: 0.4 },
              { name: 'Disinfectant Wipes & Travel Hand Sanitizer', category: 'Toiletries', defaultQty: 2, weightLbs: 0.5 },
              { name: 'Backup Outfit in Carry-On Bag (Both Child & Parent)', category: 'Clothing', defaultQty: 2, weightLbs: 1.2 }
            ]
    });
  }

  if (isFlight) {
    result.push({
      category: isFr ? 'Liquides règle 3-1-1 TSA / ACSTA' : isZh ? 'TSA / CATSA 3-1-1 液体与安检合规套装' : 'TSA 3-1-1 Liquids & Security Pack',
      reason: isFr ? 'Conforme aux règles de sûreté en cabine' : isZh ? '符合客舱随身行李安检规范' : 'Compliant with carry-on security rules',
      suggestions: isFr
        ? [
            { name: 'Sac transparent refermable 1 L / 1 pinte (≤ 100 mL)', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.1 },
            { name: 'Shampooing et revitalisant solides (exempts de liquides)', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.35 },
            { name: 'Chaussures faciles à retirer au contrôle', category: 'Chaussures', defaultQty: 1, weightLbs: 1.4 },
            { name: 'Gourde réutilisable vide (à remplir après le contrôle)', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.5 }
          ]
        : isZh
          ? [
              { name: '1 L / 1 夸脱透明密封液体袋（单瓶 ≤ 100 mL）', category: '洗漱用品', defaultQty: 1, weightLbs: 0.1 },
              { name: '固体洗发皂与护发皂（不受液体容量限制）', category: '洗漱用品', defaultQty: 1, weightLbs: 0.35 },
              { name: '过安检便于穿脱的一脚蹬便鞋', category: '鞋履', defaultQty: 1, weightLbs: 1.4 },
              { name: '便携空水壶（通过安检后免费接水）', category: '出行必带', defaultQty: 1, weightLbs: 0.5 }
            ]
          : [
              { name: 'Clear 1-Quart Zip-Top Bag (Under 3.4 oz each)', category: 'Toiletries', defaultQty: 1, weightLbs: 0.1 },
              { name: 'Solid Bar Shampoo & Conditioner (Exempt from Liquids)', category: 'Toiletries', defaultQty: 1, weightLbs: 0.35 },
              { name: 'Slip-On Airport Security Friendly Shoes', category: 'Footwear', defaultQty: 1, weightLbs: 1.4 },
              { name: 'Empty Reusable Water Bottle (Refill Post-Security)', category: 'Travel essentials', defaultQty: 1, weightLbs: 0.5 }
            ]
    });
  }

  if (isCar) {
    result.push({
      category: isFr ? 'Trousse voiture et voyage routier' : isZh ? '自驾车载实用套装' : 'Vehicle & Road Trip Kit',
      reason: isFr ? 'Optimisé pour la route et les longs trajets' : isZh ? '针对高速公路驾驶与自驾旅行优化' : 'Optimized for highway driving and vehicle travel',
      suggestions: isFr
        ? [
            { name: 'Chargeur rapide auto 12V USB-C', category: 'Électronique', defaultQty: 1, weightLbs: 0.3 },
            { name: 'Tasse isotherme de voyage', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.7 },
            { name: 'Trousse de premiers soins et comprimés mal des transports', category: 'Médicaments', defaultQty: 1, weightLbs: 0.6 },
            { name: 'Sacs à déchets et lingettes humides pour l’auto', category: 'Divers', defaultQty: 1, weightLbs: 0.4 }
          ]
        : isZh
          ? [
              { name: '12V 车载 USB-C 快充头', category: '数码电子', defaultQty: 1, weightLbs: 0.3 },
              { name: '车载保温随行杯', category: '出行必带', defaultQty: 1, weightLbs: 0.7 },
              { name: '车载紧凑型急救包与晕车药', category: '医疗药品', defaultQty: 1, weightLbs: 0.6 },
              { name: '车载垃圾袋与清洁湿巾', category: '其他杂物', defaultQty: 1, weightLbs: 0.4 }
            ]
          : [
              { name: '12V USB-C Fast Car Charger Adapter', category: 'Electronics', defaultQty: 1, weightLbs: 0.3 },
              { name: 'Thermal Car Travel Mug / Tumbler', category: 'Travel essentials', defaultQty: 1, weightLbs: 0.7 },
              { name: 'Compact Vehicle First Aid & Motion Sickness Tabs', category: 'Medication', defaultQty: 1, weightLbs: 0.6 },
              { name: 'Car Trash Bags & Wet Clean Wipes', category: 'Miscellaneous', defaultQty: 1, weightLbs: 0.4 }
            ]
    });
  }

  return result;
}
