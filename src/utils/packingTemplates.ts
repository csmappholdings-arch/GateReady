export interface PackingTemplateItem {
  name: string;
  category: string;
  defaultQty: number;
  weightLbs?: number;
}

export interface PackingTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  tag: string;
  iconName: string;
  isCustom?: boolean;
  items: PackingTemplateItem[];
}

export const PRESET_PACKING_TEMPLATES: PackingTemplate[] = [
  {
    id: 'tpl_weekend_getaway',
    title: 'Weekend Getaway (3 Days)',
    description: 'Ultra-light personal item and carry-on packing for a fast 48-72h trip.',
    category: 'Short Trip',
    tag: '3 Days · Carry-On',
    iconName: 'Compass',
    items: [
      { name: 'Casual T-Shirts', category: 'Clothing', defaultQty: 3, weightLbs: 0.4 },
      { name: 'Pants / Jeans', category: 'Clothing', defaultQty: 1, weightLbs: 1.2 },
      { name: 'Underwear & Socks', category: 'Clothing', defaultQty: 3, weightLbs: 0.15 },
      { name: 'Light Sweater / Cardigan', category: 'Clothing', defaultQty: 1, weightLbs: 0.9 },
      { name: 'Pajamas / Sleepwear', category: 'Clothing', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Toothbrush & Travel Toothpaste', category: 'Toiletries', defaultQty: 1, weightLbs: 0.2 },
      { name: 'Travel Deodorant', category: 'Toiletries', defaultQty: 1, weightLbs: 0.25 },
      { name: 'Phone Charger & Cable', category: 'Electronics', defaultQty: 1, weightLbs: 0.3 },
      { name: 'Portable Battery Bank (Under 100Wh)', category: 'Electronics', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Driver License / ID & Boarding Pass', category: 'Documents', defaultQty: 1, weightLbs: 0.05 }
    ]
  },
  {
    id: 'tpl_business_trip',
    title: 'Business Trip (Corporate)',
    description: 'Wrinkle-resistant professional wardrobe, laptop gear, and hotel essentials.',
    category: 'Work',
    tag: '4 Days · Smart Carry-On',
    iconName: 'Briefcase',
    items: [
      { name: 'Dress Shirts / Blouses', category: 'Clothing', defaultQty: 3, weightLbs: 0.6 },
      { name: 'Dress Slacks / Skirt', category: 'Clothing', defaultQty: 2, weightLbs: 1.1 },
      { name: 'Blazer / Suit Jacket', category: 'Clothing', defaultQty: 1, weightLbs: 1.8 },
      { name: 'Dress Shoes (Polished)', category: 'Footwear', defaultQty: 1, weightLbs: 2.2 },
      { name: 'Underwear & Dress Socks', category: 'Clothing', defaultQty: 4, weightLbs: 0.2 },
      { name: 'Laptop & Heavy Duty Charger', category: 'Electronics', defaultQty: 1, weightLbs: 3.5 },
      { name: 'Presentation Clicker & HDMI Adapter', category: 'Electronics', defaultQty: 1, weightLbs: 0.25 },
      { name: 'TSA 3-1-1 Toiletry Kit', category: 'Toiletries', defaultQty: 1, weightLbs: 1.1 },
      { name: 'Noise-Cancelling Headphones', category: 'Electronics', defaultQty: 1, weightLbs: 0.7 },
      { name: 'Business Cards & Pen', category: 'Documents', defaultQty: 1, weightLbs: 0.1 }
    ]
  },
  {
    id: 'tpl_seven_day_vacation',
    title: '7-Day Vacation (1 Week)',
    description: 'Balanced week-long wardrobe with room for one pair of backup shoes and mix-and-match layers.',
    category: 'Vacation',
    tag: '7 Days · 1 Checked Bag',
    iconName: 'Calendar',
    items: [
      { name: 'Daily Tops & Shirts', category: 'Clothing', defaultQty: 7, weightLbs: 0.45 },
      { name: 'Casual Pants / Shorts', category: 'Clothing', defaultQty: 4, weightLbs: 1.0 },
      { name: 'Underwear Sets', category: 'Clothing', defaultQty: 8, weightLbs: 0.15 },
      { name: 'Light Jackets / Hoodies', category: 'Clothing', defaultQty: 2, weightLbs: 1.2 },
      { name: 'Walking Sneakers', category: 'Footwear', defaultQty: 1, weightLbs: 1.8 },
      { name: 'Evening / Dinner Outfit', category: 'Clothing', defaultQty: 2, weightLbs: 1.0 },
      { name: 'Shampoo & Conditioner Bottles (<100ml)', category: 'Toiletries', defaultQty: 2, weightLbs: 0.4 },
      { name: 'Sunscreen & Lip Balm', category: 'Toiletries', defaultQty: 1, weightLbs: 0.35 },
      { name: 'First Aid & Prescription Medications', category: 'Medication', defaultQty: 1, weightLbs: 0.5 },
      { name: 'E-Reader / Tablet & Charger', category: 'Electronics', defaultQty: 1, weightLbs: 1.1 }
    ]
  },
  {
    id: 'tpl_international_holiday',
    title: 'International Holiday (10-14 Days)',
    description: 'Long-haul travel checklist with international plug converters, currency, passports, and flight comfort.',
    category: 'International',
    tag: '14 Days · Worldwide',
    iconName: 'Globe',
    items: [
      { name: 'Valid Passport (6+ Months Validity)', category: 'Documents', defaultQty: 1, weightLbs: 0.1 },
      { name: 'Universal Travel Plug Adapter (UK/EU/AU)', category: 'Electronics', defaultQty: 2, weightLbs: 0.45 },
      { name: 'In-Flight Neck Pillow & Eye Mask', category: 'Travel essentials', defaultQty: 1, weightLbs: 0.6 },
      { name: 'Compression Flight Socks', category: 'Clothing', defaultQty: 2, weightLbs: 0.2 },
      { name: 'Prescription Meds with Pharmacy Labels', category: 'Medication', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Physical Backup Credit Cards & FX Cash', category: 'Documents', defaultQty: 1, weightLbs: 0.1 },
      { name: 'Multi-Climate Layering Jackets', category: 'Clothing', defaultQty: 2, weightLbs: 1.5 },
      { name: 'Comfortable Long-Distance Walking Shoes', category: 'Footwear', defaultQty: 1, weightLbs: 2.0 },
      { name: 'Daypack for City Sightseeing', category: 'Accessories', defaultQty: 1, weightLbs: 0.8 },
      { name: 'Luggage Tag / Bag Identifier', category: 'Travel essentials', defaultQty: 2, weightLbs: 0.1 }
    ]
  },
  {
    id: 'tpl_family_vacation',
    title: 'Family Vacation (Kids & Parents)',
    description: 'Family packing list with games, snacks, child essentials, baby wipes, and shared medical kit.',
    category: 'Family',
    tag: 'Multi-Traveler · Family',
    iconName: 'Users',
    items: [
      { name: "Children's Clothing Sets (Extra Tops)", category: 'Baby and children\'s items', defaultQty: 8, weightLbs: 0.3 },
      { name: 'Baby / Toddler Wet Wipes (TSA Compliant)', category: 'Baby and children\'s items', defaultQty: 2, weightLbs: 0.8 },
      { name: 'Kids Tablet + Kid-Safe Headphones', category: 'Baby and children\'s items', defaultQty: 2, weightLbs: 1.4 },
      { name: 'Travel Games, Coloring Books & Crayons', category: 'Baby and children\'s items', defaultQty: 1, weightLbs: 0.9 },
      { name: 'Family First Aid (Bandages, Children Tylenol)', category: 'Medication', defaultQty: 1, weightLbs: 0.7 },
      { name: 'Airport Snack Pouches & Reusable Straws', category: 'Travel essentials', defaultQty: 4, weightLbs: 0.5 },
      { name: 'Parents Wardrobe & Activewear', category: 'Clothing', defaultQty: 10, weightLbs: 4.5 },
      { name: 'Backup Outfits in Carry-On (for Accidental Spills)', category: 'Clothing', defaultQty: 2, weightLbs: 1.0 },
      { name: 'Ziploc Bags for Damp Clothes', category: 'Miscellaneous', defaultQty: 5, weightLbs: 0.1 },
      { name: 'Nightlight / Sound Machine', category: 'Baby and children\'s items', defaultQty: 1, weightLbs: 0.4 }
    ]
  },
  {
    id: 'tpl_beach_holiday',
    title: 'Beach & Warm Resort Holiday',
    description: 'Swimwear, reef-safe sunscreens, sun hats, sandals, and waterproof dry pouches.',
    category: 'Warm Weather',
    tag: 'Sun & Sea · Resort',
    iconName: 'Sun',
    items: [
      { name: 'Swimsuits / Board Shorts', category: 'Clothing', defaultQty: 3, weightLbs: 0.4 },
      { name: 'Beach Cover-Up / Linen Shirt', category: 'Clothing', defaultQty: 2, weightLbs: 0.6 },
      { name: 'Reef-Safe High SPF Sunscreen', category: 'Toiletries', defaultQty: 2, weightLbs: 0.7 },
      { name: 'Polarized Sunglasses & Case', category: 'Accessories', defaultQty: 1, weightLbs: 0.2 },
      { name: 'Wide-Brim Sun Hat', category: 'Accessories', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Waterproof Phone Dry Bag', category: 'Accessories', defaultQty: 1, weightLbs: 0.2 },
      { name: 'Flip Flops & Water Shoes', category: 'Footwear', defaultQty: 2, weightLbs: 1.2 },
      { name: 'After-Sun Aloe Vera Gel', category: 'Toiletries', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Light Beach Tote Bag', category: 'Accessories', defaultQty: 1, weightLbs: 0.6 }
    ]
  },
  {
    id: 'tpl_camping_trip',
    title: 'Camping & Outdoor Adventure',
    description: 'Rugged outdoor gear, headlamps, hiking socks, thermal layers, and bug repellent.',
    category: 'Outdoor',
    tag: 'Hiking · Adventure',
    iconName: 'Tent',
    items: [
      { name: 'Moisture-Wicking Base Layers', category: 'Clothing', defaultQty: 3, weightLbs: 0.6 },
      { name: 'Merino Wool Hiking Socks', category: 'Clothing', defaultQty: 4, weightLbs: 0.3 },
      { name: 'Waterproof Rain Shell / Poncho', category: 'Clothing', defaultQty: 1, weightLbs: 1.1 },
      { name: 'Hiking Boots / Trail Runners', category: 'Footwear', defaultQty: 1, weightLbs: 2.8 },
      { name: 'LED Headlamp + Extra Batteries', category: 'Electronics', defaultQty: 1, weightLbs: 0.35 },
      { name: 'DEET Insect Repellent (Wipes or Non-Aerosol)', category: 'Toiletries', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Quick-Dry Microfiber Camp Towel', category: 'Travel essentials', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Insulated Water Flask (Empty through TSA)', category: 'Travel essentials', defaultQty: 1, weightLbs: 0.9 },
      { name: 'Pocket Multi-Tool (Must be Checked Baggage)', category: 'Miscellaneous', defaultQty: 1, weightLbs: 0.5 }
    ]
  }
];

import { AppLang, detectLangFromPath } from '../i18n/config';

const CUSTOM_TEMPLATES_KEY = 'gateready_custom_packing_templates_v1';

export const PRESET_PACKING_TEMPLATES_FR: PackingTemplate[] = [
  {
    id: 'tpl_weekend_getaway',
    title: 'Escapade de fin de semaine (3 jours)',
    description: 'Bagage minimaliste : article personnel et bagage de cabine pour un séjour de 48 à 72 h.',
    category: 'Court séjour',
    tag: '3 jours · Cabine',
    iconName: 'Compass',
    items: [
      { name: 'T-shirts décontractés', category: 'Vêtements', defaultQty: 3, weightLbs: 0.4 },
      { name: 'Pantalon / Jean', category: 'Vêtements', defaultQty: 1, weightLbs: 1.2 },
      { name: 'Sous-vêtements et chaussettes', category: 'Vêtements', defaultQty: 3, weightLbs: 0.15 },
      { name: 'Chandail léger / Cardigan', category: 'Vêtements', defaultQty: 1, weightLbs: 0.9 },
      { name: 'Pyjama', category: 'Vêtements', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Brosse à dents et dentifrice format voyage', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.2 },
      { name: 'Déodorant format voyage', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.25 },
      { name: 'Chargeur et câble de téléphone', category: 'Électronique', defaultQty: 1, weightLbs: 0.3 },
      { name: 'Batterie portative (< 100 Wh)', category: 'Électronique', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Permis / Pièce d’identité et carte d’embarquement', category: 'Documents', defaultQty: 1, weightLbs: 0.05 }
    ]
  },
  {
    id: 'tpl_business_trip',
    title: 'Voyage d’affaires',
    description: 'Garde-robe professionnelle infroissable, ordinateur portable et essentiels d’hôtel.',
    category: 'Affaires',
    tag: '4 jours · Cabine',
    iconName: 'Briefcase',
    items: [
      { name: 'Chemises / Chemisiers', category: 'Vêtements', defaultQty: 3, weightLbs: 0.6 },
      { name: 'Pantalon / Jupe de ville', category: 'Vêtements', defaultQty: 2, weightLbs: 1.1 },
      { name: 'Veston / Blazer', category: 'Vêtements', defaultQty: 1, weightLbs: 1.8 },
      { name: 'Chaussures habillées', category: 'Chaussures', defaultQty: 1, weightLbs: 2.2 },
      { name: 'Sous-vêtements et bas', category: 'Vêtements', defaultQty: 4, weightLbs: 0.2 },
      { name: 'Ordinateur portable et chargeur', category: 'Électronique', defaultQty: 1, weightLbs: 3.5 },
      { name: 'Adaptateur HDMI et pointeur', category: 'Électronique', defaultQty: 1, weightLbs: 0.25 },
      { name: 'Trousse de toilette règle 3-1-1 TSA / ACSTA', category: 'Articles de toilette', defaultQty: 1, weightLbs: 1.1 },
      { name: 'Écouteurs à réduction de bruit', category: 'Électronique', defaultQty: 1, weightLbs: 0.7 },
      { name: 'Cartes professionnelles et stylo', category: 'Documents', defaultQty: 1, weightLbs: 0.1 }
    ]
  },
  {
    id: 'tpl_seven_day_vacation',
    title: 'Vacances de 7 jours (1 semaine)',
    description: 'Garde-robe équilibrée d’une semaine avec chaussures de marche et couches polyvalentes.',
    category: 'Vacances',
    tag: '7 jours · 1 bagage enregistré',
    iconName: 'Calendar',
    items: [
      { name: 'Hauts et t-shirts quotidiens', category: 'Vêtements', defaultQty: 7, weightLbs: 0.45 },
      { name: 'Pantalons / Shorts décontractés', category: 'Vêtements', defaultQty: 4, weightLbs: 1.0 },
      { name: 'Sous-vêtements', category: 'Vêtements', defaultQty: 8, weightLbs: 0.15 },
      { name: 'Vestes légères / Pulls', category: 'Vêtements', defaultQty: 2, weightLbs: 1.2 },
      { name: 'Espadrilles de marche', category: 'Chaussures', defaultQty: 1, weightLbs: 1.8 },
      { name: 'Tenues de soirée / restaurant', category: 'Vêtements', defaultQty: 2, weightLbs: 1.0 },
      { name: 'Shampooing et revitalisant (< 100 mL)', category: 'Articles de toilette', defaultQty: 2, weightLbs: 0.4 },
      { name: 'Crème solaire et baume à lèvres', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.35 },
      { name: 'Premiers soins et médicaments d’ordonnance', category: 'Médicaments', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Tablette / Liseuse et chargeur', category: 'Électronique', defaultQty: 1, weightLbs: 1.1 }
    ]
  },
  {
    id: 'tpl_international_holiday',
    title: 'Séjour international (10 à 14 jours)',
    description: 'Liste long-courrier avec adaptateurs internationaux, devises, passeport et confort de vol.',
    category: 'International',
    tag: '14 jours · Monde',
    iconName: 'Globe',
    items: [
      { name: 'Passeport valide (6+ mois)', category: 'Documents', defaultQty: 1, weightLbs: 0.1 },
      { name: 'Adaptateurs universels (R.-U./UE/AU)', category: 'Électronique', defaultQty: 2, weightLbs: 0.45 },
      { name: 'Oreiller de voyage et masque de sommeil', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.6 },
      { name: 'Bas de compression pour le vol', category: 'Vêtements', defaultQty: 2, weightLbs: 0.2 },
      { name: 'Médicaments avec étiquettes de pharmacie', category: 'Médicaments', defaultQty: 1, weightLbs: 0.5 },
      { name: 'Cartes de crédit de secours et devises', category: 'Documents', defaultQty: 1, weightLbs: 0.1 },
      { name: 'Vestes multicouches', category: 'Vêtements', defaultQty: 2, weightLbs: 1.5 },
      { name: 'Chaussures de marche longue distance', category: 'Chaussures', defaultQty: 1, weightLbs: 2.0 },
      { name: 'Petit sac à dos pour visites', category: 'Accessoires', defaultQty: 1, weightLbs: 0.8 },
      { name: 'Étiquette d’identification pour bagages', category: 'Essentiels de voyage', defaultQty: 2, weightLbs: 0.1 }
    ]
  },
  {
    id: 'tpl_family_vacation',
    title: 'Vacances en famille (enfants et parents)',
    description: 'Liste familiale avec jeux, collations, lingettes, tenues de rechange et trousse médicale.',
    category: 'Famille',
    tag: 'Multi-voyageurs · Famille',
    iconName: 'Users',
    items: [
      { name: 'Vêtements pour enfants (hauts supplémentaires)', category: 'Articles bébé et enfants', defaultQty: 8, weightLbs: 0.3 },
      { name: 'Lingettes humides pour bébé (conformes TSA/ACSTA)', category: 'Articles bébé et enfants', defaultQty: 2, weightLbs: 0.8 },
      { name: 'Tablette enfant + casque audio sécuritaire', category: 'Articles bébé et enfants', defaultQty: 2, weightLbs: 1.4 },
      { name: 'Jeux de voyage et cahiers à colorier', category: 'Articles bébé et enfants', defaultQty: 1, weightLbs: 0.9 },
      { name: 'Trousse premiers soins familiale', category: 'Médicaments', defaultQty: 1, weightLbs: 0.7 },
      { name: 'Collations pour l’aéroport et pailles réutilisables', category: 'Essentiels de voyage', defaultQty: 4, weightLbs: 0.5 },
      { name: 'Garde-robe des parents', category: 'Vêtements', defaultQty: 10, weightLbs: 4.5 },
      { name: 'Tenues de rechange en cabine', category: 'Vêtements', defaultQty: 2, weightLbs: 1.0 },
      { name: 'Sacs refermables pour vêtements humides', category: 'Divers', defaultQty: 5, weightLbs: 0.1 },
      { name: 'Veilleuse / Appareil bruit blanc', category: 'Articles bébé et enfants', defaultQty: 1, weightLbs: 0.4 }
    ]
  },
  {
    id: 'tpl_beach_holiday',
    title: 'Plage et complexe tout-inclus',
    description: 'Maillots, crème solaire sans danger pour les récifs, chapeaux, sandales et pochettes étanches.',
    category: 'Climat chaud',
    tag: 'Soleil et mer',
    iconName: 'Sun',
    items: [
      { name: 'Maillots de bain', category: 'Vêtements', defaultQty: 3, weightLbs: 0.4 },
      { name: 'Paréo / Chemise en lin', category: 'Vêtements', defaultQty: 2, weightLbs: 0.6 },
      { name: 'Crème solaire FPS élevé', category: 'Articles de toilette', defaultQty: 2, weightLbs: 0.7 },
      { name: 'Lunettes de soleil polarisées avec étui', category: 'Accessoires', defaultQty: 1, weightLbs: 0.2 },
      { name: 'Chapeau de soleil à large bord', category: 'Accessoires', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Pochette étanche pour téléphone', category: 'Accessoires', defaultQty: 1, weightLbs: 0.2 },
      { name: 'Sandales et chaussures d’eau', category: 'Chaussures', defaultQty: 2, weightLbs: 1.2 },
      { name: 'Gel d’aloès après-soleil', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Sac fourre-tout de plage', category: 'Accessoires', defaultQty: 1, weightLbs: 0.6 }
    ]
  },
  {
    id: 'tpl_camping_trip',
    title: 'Camping et plein air',
    description: 'Équipement de randonnée, lampe frontale, chaussettes en laine mérinos et chasse-moustiques.',
    category: 'Plein air',
    tag: 'Randonnée · Aventure',
    iconName: 'Tent',
    items: [
      { name: 'Couches de base respirantes', category: 'Vêtements', defaultQty: 3, weightLbs: 0.6 },
      { name: 'Chaussettes de randonnée en mérinos', category: 'Vêtements', defaultQty: 4, weightLbs: 0.3 },
      { name: 'Imperméable / Poncho', category: 'Vêtements', defaultQty: 1, weightLbs: 1.1 },
      { name: 'Bottes de randonnée', category: 'Chaussures', defaultQty: 1, weightLbs: 2.8 },
      { name: 'Lampe frontale DEL + piles', category: 'Électronique', defaultQty: 1, weightLbs: 0.35 },
      { name: 'Chasse-moustiques DEET (non aérosol)', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Serviette en microfibre séchage rapide', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.4 },
      { name: 'Gourde isolante (vide au contrôle)', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.9 },
      { name: 'Outil multifonction (bagage enregistré requis)', category: 'Divers', defaultQty: 1, weightLbs: 0.5 }
    ]
  }
];

export const PRESET_PACKING_TEMPLATES_ZH: PackingTemplate[] = [
  {
    id: 'tpl_weekend_getaway',
    title: '周末短途出行（3 天）',
    description: '超轻个人物品与随身行李打包方案，适合 48–72 小时短途旅程。',
    category: '短途旅行',
    tag: '3 天 · 随身行李',
    iconName: 'Compass',
    items: [
      { name: '休闲 T 恤', category: '服装衣物', defaultQty: 3, weightLbs: 0.4 },
      { name: '牛仔裤 / 休闲长裤', category: '服装衣物', defaultQty: 1, weightLbs: 1.2 },
      { name: '内衣裤与袜子', category: '服装衣物', defaultQty: 3, weightLbs: 0.15 },
      { name: '轻薄针织衫 / 开衫', category: '服装衣物', defaultQty: 1, weightLbs: 0.9 },
      { name: '睡衣 / 家居服', category: '服装衣物', defaultQty: 1, weightLbs: 0.5 },
      { name: '牙刷与旅行装牙膏', category: '洗漱用品', defaultQty: 1, weightLbs: 0.2 },
      { name: '旅行装止汗露', category: '洗漱用品', defaultQty: 1, weightLbs: 0.25 },
      { name: '手机充电器与数据线', category: '数码电子', defaultQty: 1, weightLbs: 0.3 },
      { name: '便携充电宝（< 100Wh）', category: '数码电子', defaultQty: 1, weightLbs: 0.5 },
      { name: '驾照 / 身份证件及登机牌', category: '重要证件', defaultQty: 1, weightLbs: 0.05 }
    ]
  },
  {
    id: 'tpl_business_trip',
    title: '商务出差清单（4 天）',
    description: '抗皱商务穿搭、笔记本电脑与办公配件及酒店洗漱必用品。',
    category: '商务办公',
    tag: '4 天 · 智能随身行',
    iconName: 'Briefcase',
    items: [
      { name: '正装衬衫 / 女士衬衣', category: '服装衣物', defaultQty: 3, weightLbs: 0.6 },
      { name: '正装长裤 / 职业半身裙', category: '服装衣物', defaultQty: 2, weightLbs: 1.1 },
      { name: '西装外套 / 休闲西服', category: '服装衣物', defaultQty: 1, weightLbs: 1.8 },
      { name: '正装皮鞋', category: '鞋履', defaultQty: 1, weightLbs: 2.2 },
      { name: '内衣与商务正装袜', category: '服装衣物', defaultQty: 4, weightLbs: 0.2 },
      { name: '笔记本电脑与高功率电源适配器', category: '数码电子', defaultQty: 1, weightLbs: 3.5 },
      { name: '演示翻页器与 HDMI 转接头', category: '数码电子', defaultQty: 1, weightLbs: 0.25 },
      { name: 'TSA 3-1-1 透明液体袋', category: '洗漱用品', defaultQty: 1, weightLbs: 1.1 },
      { name: '主动降噪耳机', category: '数码电子', defaultQty: 1, weightLbs: 0.7 },
      { name: '商务名片与签字笔', category: '重要证件', defaultQty: 1, weightLbs: 0.1 }
    ]
  },
  {
    id: 'tpl_seven_day_vacation',
    title: '7 天长途度假（1 周）',
    description: '均衡的一周穿搭配置，预留备用鞋履及百搭叠穿外套空间。',
    category: '休闲度假',
    tag: '7 天 · 1 件托运行李',
    iconName: 'Calendar',
    items: [
      { name: '日常上衣与 T 恤', category: '服装衣物', defaultQty: 7, weightLbs: 0.45 },
      { name: '休闲长裤 / 短裤', category: '服装衣物', defaultQty: 4, weightLbs: 1.0 },
      { name: '换洗内衣裤', category: '服装衣物', defaultQty: 8, weightLbs: 0.15 },
      { name: '轻便外套 / 连帽卫衣', category: '服装衣物', defaultQty: 2, weightLbs: 1.2 },
      { name: '舒适步行运动鞋', category: '鞋履', defaultQty: 1, weightLbs: 1.8 },
      { name: '晚宴 / 外出穿搭', category: '服装衣物', defaultQty: 2, weightLbs: 1.0 },
      { name: '洗发水与护发素小瓶（≤ 100 mL）', category: '洗漱用品', defaultQty: 2, weightLbs: 0.4 },
      { name: '防晒霜与润唇膏', category: '洗漱用品', defaultQty: 1, weightLbs: 0.35 },
      { name: '便携急救包与日常处方药品', category: '医疗药品', defaultQty: 1, weightLbs: 0.5 },
      { name: '平板 / 电子阅读器及充电器', category: '数码电子', defaultQty: 1, weightLbs: 1.1 }
    ]
  },
  {
    id: 'tpl_international_holiday',
    title: '国际长途旅行（10–14 天）',
    description: '跨洲长途飞行必备：多国转换插头、外币现金、护照与机舱舒适装备。',
    category: '国际旅行',
    tag: '14 天 · 全球通用',
    iconName: 'Globe',
    items: [
      { name: '有效护照（有效期 6 个月以上）', category: '重要证件', defaultQty: 1, weightLbs: 0.1 },
      { name: '全球通用旅行转换插头（英规/欧规/澳规）', category: '数码电子', defaultQty: 2, weightLbs: 0.45 },
      { name: '机舱充气颈枕与遮光眼罩', category: '出行必带', defaultQty: 1, weightLbs: 0.6 },
      { name: '长途飞行防静脉曲张压缩袜', category: '服装衣物', defaultQty: 2, weightLbs: 0.2 },
      { name: '带药房原包装标签的处方药品', category: '医疗药品', defaultQty: 1, weightLbs: 0.5 },
      { name: '备用实体信用卡与目的国外币现金', category: '重要证件', defaultQty: 1, weightLbs: 0.1 },
      { name: '适应多变气候的叠穿外套', category: '服装衣物', defaultQty: 2, weightLbs: 1.5 },
      { name: '长距离暴走舒适徒步鞋', category: '鞋履', defaultQty: 1, weightLbs: 2.0 },
      { name: '城市观光轻便双肩包', category: '配饰杂物', defaultQty: 1, weightLbs: 0.8 },
      { name: '行李防丢识别挂牌', category: '出行必带', defaultQty: 2, weightLbs: 0.1 }
    ]
  },
  {
    id: 'tpl_family_vacation',
    title: '亲子家庭度假（儿童与家长）',
    description: '亲子出游全家清单：旅途小游戏、儿童零食、湿巾、备用换洗衣物与家庭药包。',
    category: '亲子家庭',
    tag: '多人同行 · 家庭',
    iconName: 'Users',
    items: [
      { name: '儿童换洗衣物套装（多备上衣）', category: '母婴儿童用品', defaultQty: 8, weightLbs: 0.3 },
      { name: '婴儿 / 幼童湿纸巾（符合安检规范）', category: '母婴儿童用品', defaultQty: 2, weightLbs: 0.8 },
      { name: '儿童平板 + 安全限音耳机', category: '母婴儿童用品', defaultQty: 2, weightLbs: 1.4 },
      { name: '便携桌游、涂色绘本与蜡笔', category: '母婴儿童用品', defaultQty: 1, weightLbs: 0.9 },
      { name: '家庭急救包（创可贴、儿童退烧药）', category: '医疗药品', defaultQty: 1, weightLbs: 0.7 },
      { name: '机场便携零食袋与可重复使用吸管', category: '出行必带', defaultQty: 4, weightLbs: 0.5 },
      { name: '家长日常穿搭与运动装', category: '服装衣物', defaultQty: 10, weightLbs: 4.5 },
      { name: '随身应急备用替换衣物（防弄脏）', category: '服装衣物', defaultQty: 2, weightLbs: 1.0 },
      { name: '湿衣物防水密封自封袋', category: '其他杂物', defaultQty: 5, weightLbs: 0.1 },
      { name: '便携夜灯 / 白噪音助眠机', category: '母婴儿童用品', defaultQty: 1, weightLbs: 0.4 }
    ]
  },
  {
    id: 'tpl_beach_holiday',
    title: '海岛沙滩与阳光度假村',
    description: '泳装、珊瑚礁友好型防晒霜、遮阳帽、人字拖与手机防水袋。',
    category: '热带海岛',
    tag: '阳光海滩 · 度假村',
    iconName: 'Sun',
    items: [
      { name: '泳衣 / 沙滩短裤', category: '服装衣物', defaultQty: 3, weightLbs: 0.4 },
      { name: '沙滩外搭防晒衫 / 亚麻衬衫', category: '服装衣物', defaultQty: 2, weightLbs: 0.6 },
      { name: '高倍防水防晒霜', category: '洗漱用品', defaultQty: 2, weightLbs: 0.7 },
      { name: '偏光太阳镜与镜盒', category: '配饰杂物', defaultQty: 1, weightLbs: 0.2 },
      { name: '宽檐遮阳草帽', category: '配饰杂物', defaultQty: 1, weightLbs: 0.4 },
      { name: '手机潜水防水袋', category: '配饰杂物', defaultQty: 1, weightLbs: 0.2 },
      { name: '人字拖与涉水沙滩鞋', category: '鞋履', defaultQty: 2, weightLbs: 1.2 },
      { name: '晒后修护芦荟胶', category: '洗漱用品', defaultQty: 1, weightLbs: 0.4 },
      { name: '轻便沙滩托特手提包', category: '配饰杂物', defaultQty: 1, weightLbs: 0.6 }
    ]
  },
  {
    id: 'tpl_camping_trip',
    title: '露营与户外徒步探险',
    description: '户外专业装备、头灯、美利奴羊毛徒步袜、防雨层与防蚊用品。',
    category: '户外露营',
    tag: '徒步 · 户外探险',
    iconName: 'Tent',
    items: [
      { name: '速干透气排汗打底衣', category: '服装衣物', defaultQty: 3, weightLbs: 0.6 },
      { name: '美利奴羊毛徒步厚袜', category: '服装衣物', defaultQty: 4, weightLbs: 0.3 },
      { name: '防水冲锋衣 / 雨披', category: '服装衣物', defaultQty: 1, weightLbs: 1.1 },
      { name: '户外登山鞋 / 越野跑鞋', category: '鞋履', defaultQty: 1, weightLbs: 2.8 },
      { name: 'LED 户外头灯 + 备用电池', category: '数码电子', defaultQty: 1, weightLbs: 0.35 },
      { name: '户外驱蚊液 / 防蚊湿巾（非气雾剂）', category: '洗漱用品', defaultQty: 1, weightLbs: 0.4 },
      { name: '速干超细纤维露营毛巾', category: '出行必带', defaultQty: 1, weightLbs: 0.4 },
      { name: '保温水壶（安检前须倒空）', category: '出行必带', defaultQty: 1, weightLbs: 0.9 },
      { name: '便携多功能折叠工具（须放入托运行李）', category: '其他杂物', defaultQty: 1, weightLbs: 0.5 }
    ]
  }
];

export function getPresetPackingTemplates(lang?: AppLang): PackingTemplate[] {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  if (activeLang === 'fr-CA') return PRESET_PACKING_TEMPLATES_FR;
  if (activeLang === 'zh-Hans') return PRESET_PACKING_TEMPLATES_ZH;
  return PRESET_PACKING_TEMPLATES;
}

export function getCustomTemplates(): PackingTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_TEMPLATES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveCustomTemplate(title: string, description: string, items: PackingTemplateItem[], lang?: AppLang): PackingTemplate {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';
  const current = getCustomTemplates();
  const newTemplate: PackingTemplate = {
    id: `custom_tpl_${Date.now()}`,
    title,
    description:
      description ||
      (isFr ? 'Modèle de liste personnalisé' : isZh ? '用户保存的自定义打包清单模板' : 'User-saved custom packing list template'),
    category: isFr ? 'Mes modèles' : isZh ? '我的模板' : 'My Templates',
    tag: isFr ? `${items.length} articles` : isZh ? `${items.length} 件物品` : `${items.length} Items`,
    iconName: 'Sparkles',
    isCustom: true,
    items
  };
  const updated = [newTemplate, ...current];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(updated));
    } catch {}
  }
  return newTemplate;
}

export function deleteCustomTemplate(id: string): void {
  const current = getCustomTemplates();
  const updated = current.filter((t) => t.id !== id);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_TEMPLATES_KEY, JSON.stringify(updated));
    } catch {}
  }
}
