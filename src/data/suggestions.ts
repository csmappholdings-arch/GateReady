import { BagType } from '../types/travel';
import { AppLang, detectLangFromPath } from '../i18n/config';

// Weight estimation database in pounds (lbs) — EN & FR keys
export const itemWeightsLbs: Record<string, number> = {
  // Electronics (EN)
  'Laptop & Charger': 4.6,
  'Laptop': 3.5,
  'Laptop Charger': 0.9,
  'Tablet / E-reader': 1.1,
  'Phone & Charger': 0.6,
  'Phone Charger': 0.2,
  'Noise-Canceling Headphones': 0.6,
  'AirPods / Earbuds': 0.15,
  'Portable Power Bank': 0.7,
  'Camera & Lens': 2.8,
  'Smartwatch & Charger': 0.25,
  'Universal Travel Adapter': 0.4,
  // Electronics (FR)
  'Ordinateur portable et chargeur': 4.6,
  'Ordinateur portable': 3.5,
  'Chargeur d’ordinateur': 0.9,
  'Tablette / Liseuse': 1.1,
  'Téléphone et chargeur': 0.6,
  'Chargeur de téléphone': 0.2,
  'Écouteurs à réduction de bruit': 0.6,
  'Écouteurs sans fil': 0.15,
  'Batterie portative': 0.7,
  'Appareil photo et objectif': 2.8,
  'Montre intelligente et chargeur': 0.25,
  'Adaptateur de voyage universel': 0.4,

  // Documents & Essentials (EN)
  'Passport / ID': 0.1,
  'Wallet & Cards': 0.3,
  'Travel Documents & Folder': 0.2,
  'House / Car Keys': 0.2,
  'Pen & Notebook': 0.3,
  // Documents & Essentials (FR)
  'Passeport / Pièce d’identité': 0.1,
  'Portefeuille et cartes': 0.3,
  'Documents de voyage et pochette': 0.2,
  'Clés de maison / d’auto': 0.2,
  'Stylo et carnet': 0.3,

  // Comfort & Health (EN)
  'Prescription Medications': 0.4,
  'First Aid Kit': 0.8,
  'Travel Pillow & Eye Mask': 0.7,
  'Empty Water Bottle': 0.5,
  'Snacks / Mint Tin': 0.5,
  'Lip Balm & Hand Sanitizer': 0.2,
  '3-1-1 TSA Liquids Bag': 1.2,
  'Sunglasses & Hard Case': 0.3,
  // Comfort & Health (FR)
  'Médicaments sur ordonnance': 0.4,
  'Trousse de premiers soins': 0.8,
  'Oreiller de voyage et masque de sommeil': 0.7,
  'Gourde réutilisable vide': 0.5,
  'Collations / Boîte de menthes': 0.5,
  'Baume à lèvres et désinfectant': 0.2,
  'Sac de liquides 3-1-1 TSA / ACSTA': 1.2,
  'Lunettes de soleil avec étui rigide': 0.3,

  // Clothing & Footwear (EN)
  'Casual T-Shirts': 0.4,
  'Dress Shirt / Blouse': 0.5,
  'Jeans / Trousers': 1.4,
  'Sweater / Fleece': 1.1,
  'Light Jacket / Windbreaker': 1.2,
  'Heavy Winter Coat': 3.8,
  'Underwear & Socks': 0.3,
  'Pajamas / Sleepwear': 0.7,
  'Sneakers / Walking Shoes': 2.0,
  'Dress Shoes / Boots': 3.2,
  'Sandals / Flip Flops': 0.7,
  'Swimsuit & Sunscreen': 0.8,
  'Raincoat / Poncho': 0.9,
  'Suit / Blazer': 2.2,
  'Gym Workout Clothes': 0.8,
  // Clothing & Footwear (FR)
  'T-shirts décontractés': 0.4,
  'Chemise / Chemisier': 0.5,
  'Jeans / Pantalons': 1.4,
  'Chandail / Laine polaire': 1.1,
  'Veste légère / Coupe-vent': 1.2,
  'Manteau d’hiver épais': 3.8,
  'Sous-vêtements et chaussettes': 0.3,
  'Pyjama / Vêtements de nuit': 0.7,
  'Espadrilles / Chaussures de marche': 2.0,
  'Chaussures habillées / Bottes': 3.2,
  'Sandales / Tongs': 0.7,
  'Maillot de bain et crème solaire': 0.8,
  'Imperméable / Poncho': 0.9,
  'Complet / Veston': 2.2,
  'Vêtements de sport': 0.8,
  'Bottes de randonnée': 3.2,
  'Tenues et chandails supplémentaires': 1.8,
  'Tenues': 1.5,

  // Toiletries & Grooming (EN)
  'Full Toiletry Dopp Kit': 2.2,
  'Electric Toothbrush': 0.4,
  'Hair Styling Tool / Dryer': 1.6,
  'Full-Size Toiletries': 3.0,
  'Makeup Bag': 1.4,
  'Shaving Kit': 0.6,
  'Beach Towel': 1.2,
  // Toiletries & Grooming (FR)
  'Trousse de toilette complète': 2.2,
  'Brosse à dents électrique': 0.4,
  'Sèche-cheveux / Fer coiffant': 1.6,
  'Articles de toilette grand format': 3.0,
  'Trousse de maquillage': 1.4,
  'Trousse de rasage': 0.6,
  'Serviette de plage': 1.2,
  'Articles de toilette': 1.5,

  // Misc & Accessories (EN)
  'Umbrella': 0.8,
  'Gifts / Souvenirs': 2.5,
  'Travel Steamer / Iron': 1.4,
  'Laundry Bag (folding)': 0.3,
  'Belts & Accessories': 0.6,
  'Jewelry Pouch': 0.5,
  'Daypack / Tote (packable)': 0.5,
  // Misc & Accessories (FR)
  'Parapluie': 0.8,
  'Cadeaux / Souvenirs': 2.5,
  'Défroisseur / Fer de voyage': 1.4,
  'Sac à linge pliable': 0.3,
  'Ceintures et accessoires': 0.6,
  'Pochette à bijoux': 0.5,
  'Petit sac à dos pliable': 0.5
};

// Keyword based fallback weights (EN & FR)
const keywordWeights: { pattern: RegExp; weight: number }[] = [
  { pattern: /boot|heavy coat|winter coat|suit|botte|manteau d['’]hiver|manteau épais|complet|veston/i, weight: 3.5 },
  { pattern: /shoe|sneaker|dryer|steamer|iron|gift|chaussure|espadrille|soulier|sèche-cheveux|défroisseur|fer|cadeau|souvenir/i, weight: 2.0 },
  { pattern: /jean|pant|trouser|sweater|jacket|hoodie|makeup|kit|pantalon|chandail|pull|veste|maquillage|trousse/i, weight: 1.4 },
  { pattern: /t-shirt|shirt|blouse|pajama|towel|umbrella|chemise|chemisier|pyjama|serviette|parapluie/i, weight: 0.8 },
  { pattern: /charger|adapter|phone|book|medication|pillow|bottle|chargeur|adaptateur|téléphone|livre|médicament|oreiller|bouteille|gourde/i, weight: 0.6 },
  { pattern: /under|sock|glasses|passport|wallet|card|pen|lip|sous-vêtement|chaussette|lunette|passeport|portefeuille|carte|stylo|baume/i, weight: 0.25 }
];

// Volume estimation database in litres (L) — EN & FR keys (estimated packed space)
export const itemVolumesLiters: Record<string, number> = {
  // Electronics (EN)
  'Laptop & Charger': 3.0,
  'Laptop': 2.5,
  'Laptop Charger': 0.5,
  'Tablet / E-reader': 0.8,
  'Phone & Charger': 0.4,
  'Phone Charger': 0.2,
  'Noise-Canceling Headphones': 1.2,
  'AirPods / Earbuds': 0.2,
  'Portable Power Bank': 0.4,
  'Camera & Lens': 2.5,
  'Smartwatch & Charger': 0.2,
  'Universal Travel Adapter': 0.4,
  // Electronics (FR)
  'Ordinateur portable et chargeur': 3.0,
  'Ordinateur portable': 2.5,
  'Chargeur d’ordinateur': 0.5,
  'Tablette / Liseuse': 0.8,
  'Téléphone et chargeur': 0.4,
  'Chargeur de téléphone': 0.2,
  'Écouteurs à réduction de bruit': 1.2,
  'Écouteurs sans fil': 0.2,
  'Batterie portative': 0.4,
  'Appareil photo et objectif': 2.5,
  'Montre intelligente et chargeur': 0.2,
  'Adaptateur de voyage universel': 0.4,

  // Documents & Essentials (EN)
  'Passport / ID': 0.1,
  'Wallet & Cards': 0.2,
  'Travel Documents & Folder': 0.4,
  'House / Car Keys': 0.1,
  'Pen & Notebook': 0.4,
  // Documents & Essentials (FR)
  'Passeport / Pièce d’identité': 0.1,
  'Portefeuille et cartes': 0.2,
  'Documents de voyage et pochette': 0.4,
  'Clés de maison / d’auto': 0.1,
  'Stylo et carnet': 0.4,

  // Comfort & Health (EN)
  'Prescription Medications': 0.3,
  'First Aid Kit': 0.8,
  'Travel Pillow & Eye Mask': 2.5,
  'Empty Water Bottle': 1.0,
  'Snacks / Mint Tin': 0.5,
  'Lip Balm & Hand Sanitizer': 0.2,
  '3-1-1 TSA Liquids Bag': 1.0,
  'Sunglasses & Hard Case': 0.4,
  // Comfort & Health (FR)
  'Médicaments sur ordonnance': 0.3,
  'Trousse de premiers soins': 0.8,
  'Oreiller de voyage et masque de sommeil': 2.5,
  'Gourde réutilisable vide': 1.0,
  'Collations / Boîte de menthes': 0.5,
  'Baume à lèvres et désinfectant': 0.2,
  'Sac de liquides 3-1-1 TSA / ACSTA': 1.0,
  'Lunettes de soleil avec étui rigide': 0.4,

  // Clothing & Footwear (EN)
  'Casual T-Shirts': 1.2,
  'Dress Shirt / Blouse': 1.2,
  'Jeans / Trousers': 1.8,
  'Sweater / Fleece': 2.2,
  'Light Jacket / Windbreaker': 2.2,
  'Heavy Winter Coat': 6.0,
  'Underwear & Socks': 0.3,
  'Pajamas / Sleepwear': 1.2,
  'Sneakers / Walking Shoes': 3.5,
  'Dress Shoes / Boots': 4.5,
  'Sandals / Flip Flops': 1.2,
  'Swimsuit & Sunscreen': 0.8,
  'Raincoat / Poncho': 1.5,
  'Suit / Blazer': 3.5,
  'Gym Workout Clothes': 1.4,
  'Hiking Boots': 5.0,
  'Extra Outfits & Sweaters': 3.5,
  'Outfits': 2.5,
  // Capsule items (EN + FR)
  'Mix-and-Match Capsule Tops': 1.2,
  'Hauts interchangeables (capsule)': 1.2,
  'Neutral Bottoms (Pants / Skirts)': 1.8,
  'Bas neutres (pantalons / jupes)': 1.8,
  'Versatile Layering Pieces (Sweater / Jacket)': 2.2,
  'Couches superposables (pull / veste)': 2.2,
  'Pairs Travel Footwear': 3.5,
  'Paires de chaussures de voyage': 3.5,
  'Dressy Outfit / Swimwear Set': 1.2,
  'Tenue habillée / maillot de bain': 1.2,
  'Pairs Underwear & Socks': 0.3,
  'Paires sous-vêtements et chaussettes': 0.3,
  // Clothing & Footwear (FR)
  'T-shirts décontractés': 1.2,
  'Chemise / Chemisier': 1.2,
  'Jeans / Pantalons': 1.8,
  'Chandail / Laine polaire': 2.2,
  'Veste légère / Coupe-vent': 2.2,
  'Manteau d’hiver épais': 6.0,
  'Sous-vêtements et chaussettes': 0.3,
  'Pyjama / Vêtements de nuit': 1.2,
  'Espadrilles / Chaussures de marche': 3.5,
  'Chaussures habillées / Bottes': 4.5,
  'Sandales / Tongs': 1.2,
  'Maillot de bain et crème solaire': 0.8,
  'Imperméable / Poncho': 1.5,
  'Complet / Veston': 3.5,
  'Vêtements de sport': 1.4,
  'Bottes de randonnée': 5.0,
  'Tenues et chandails supplémentaires': 3.5,
  'Tenues': 2.5,

  // Toiletries & Grooming (EN)
  'Full Toiletry Dopp Kit': 1.5,
  'Electric Toothbrush': 0.4,
  'Hair Styling Tool / Dryer': 2.2,
  'Full-Size Toiletries': 2.5,
  'Makeup Bag': 1.2,
  'Shaving Kit': 1.0,
  'Beach Towel': 2.5,
  'Toiletries': 1.5,
  // Toiletries & Grooming (FR)
  'Trousse de toilette complète': 1.5,
  'Brosse à dents électrique': 0.4,
  'Sèche-cheveux / Fer coiffant': 2.2,
  'Articles de toilette grand format': 2.5,
  'Trousse de maquillage': 1.2,
  'Trousse de rasage': 1.0,
  'Serviette de plage': 2.5,
  'Articles de toilette': 1.5,

  // Misc & Accessories (EN)
  'Umbrella': 0.8,
  'Gifts / Souvenirs': 2.5,
  'Travel Steamer / Iron': 1.8,
  'Laundry Bag (folding)': 0.4,
  'Belts & Accessories': 0.6,
  'Jewelry Pouch': 0.4,
  'Daypack / Tote (packable)': 0.8,
  // Misc & Accessories (FR)
  'Parapluie': 0.8,
  'Cadeaux / Souvenirs': 2.5,
  'Défroisseur / Fer de voyage': 1.8,
  'Sac à linge pliable': 0.4,
  'Ceintures et accessoires': 0.6,
  'Pochette à bijoux': 0.4,
  'Petit sac à dos pliable': 0.8
};

// Keyword based fallback volumes in litres (EN & FR)
const keywordVolumesL: { pattern: RegExp; volumeL: number }[] = [
  { pattern: /heavy winter coat|winter coat|parka|manteau d['’]hiver|manteau épais/i, volumeL: 6.0 },
  { pattern: /packing cube|cube de compression|compression cube/i, volumeL: 4.0 },
  { pattern: /boot|botte/i, volumeL: 4.5 },
  { pattern: /shoe|sneaker|trainer|chaussure|espadrille|soulier/i, volumeL: 3.5 },
  { pattern: /suit|blazer|complet|veston|beach towel|serviette de plage|pillow|oreiller/i, volumeL: 2.5 },
  { pattern: /laptop|ordinateur/i, volumeL: 2.5 },
  { pattern: /sweater|fleece|jacket|hoodie|cardigan|pull|chandail|veste|couche|dryer|sèche-cheveux/i, volumeL: 2.2 },
  { pattern: /jean|pant|trouser|chino|skirt|short|pantalon|bas\b|jupe/i, volumeL: 1.8 },
  { pattern: /wash kit|dopp|toiletry|toiletries|trousse de toilette|articles de toilette/i, volumeL: 1.5 },
  { pattern: /t-shirt|shirt|blouse|polo|top\b|haut\b|chemise|chemisier|pajama|pyjama|dress|robe/i, volumeL: 1.2 },
  { pattern: /3-1-1|quart bag|sac de liquides|1 l bag|bottle|gourde|bouteille/i, volumeL: 1.0 },
  { pattern: /under|sock|sous-vêtement|chaussette/i, volumeL: 0.3 },
  { pattern: /charger|adapter|phone|cable|power bank|chargeur|adaptateur|téléphone|batterie/i, volumeL: 0.4 },
  { pattern: /passport|wallet|card|key|lip|glasses|passeport|portefeuille|carte|clé|baume|lunette/i, volumeL: 0.2 }
];

export const DefaultSuggestions = {
  getEstimatedWeightLbs(itemName: string): number {
    const trimmed = itemName.trim();
    if (itemWeightsLbs[trimmed]) {
      return itemWeightsLbs[trimmed];
    }
    // Check case insensitive lookup
    const lower = trimmed.toLowerCase();
    for (const [key, val] of Object.entries(itemWeightsLbs)) {
      if (key.toLowerCase() === lower) {
        return val;
      }
    }
    // Check keyword heuristic
    for (const kw of keywordWeights) {
      if (kw.pattern.test(trimmed)) {
        return kw.weight;
      }
    }
    // General default weight per piece
    return 0.8;
  },

  getEstimatedVolumeLiters(itemName: string): number {
    const trimmed = itemName.trim();
    if (itemVolumesLiters[trimmed] !== undefined) {
      return itemVolumesLiters[trimmed];
    }
    const lower = trimmed.toLowerCase();
    for (const [key, val] of Object.entries(itemVolumesLiters)) {
      if (key.toLowerCase() === lower) {
        return val;
      }
    }
    for (const kw of keywordVolumesL) {
      if (kw.pattern.test(trimmed)) {
        return kw.volumeL;
      }
    }
    return 1.0;
  },

  formatVolumeLiters(litersValue: number): string {
    const rounded = Math.round((litersValue + (litersValue >= 0 ? 1e-9 : -1e-9)) * 10) / 10;
    return `${(Object.is(rounded, -0) ? 0 : rounded).toFixed(1)} L`;
  },

  convertLbsToKg(lbs: number): number {
    return lbs * 0.45359237;
  },

  convertKgToLbs(kg: number): number {
    return kg / 0.45359237;
  },

  formatWeight(lbsValue: number, unit: 'LBS' | 'KG', lang?: AppLang): string {
    if (unit === 'KG') {
      const kg = this.convertLbsToKg(lbsValue);
      return `${kg.toFixed(1)} kg`;
    }
    const activeLang =
      lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
    return `${lbsValue.toFixed(1)} ${activeLang === 'fr-CA' ? 'lb' : 'lbs'}`;
  },

  getSuggestionsFor(bagType: BagType, lang?: AppLang): string[] {
    const activeLang =
      lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
    const isFr = activeLang === 'fr-CA';

    if (isFr) {
      switch (bagType) {
        case 'PERSONAL':
          return [
            'Passeport / Pièce d’identité',
            'Téléphone et chargeur',
            'Ordinateur portable et chargeur',
            'Écouteurs à réduction de bruit',
            'Batterie portative',
            'Sac de liquides 3-1-1 TSA / ACSTA',
            'Médicaments sur ordonnance',
            'Portefeuille et cartes',
            'Oreiller de voyage et masque de sommeil',
            'Gourde réutilisable vide',
            'Lunettes de soleil avec étui rigide',
            'Stylo et carnet',
            'Baume à lèvres et désinfectant',
            'Collations / Boîte de menthes'
          ];
        case 'CARRY_ON':
          return [
            'T-shirts décontractés',
            'Jeans / Pantalons',
            'Sous-vêtements et chaussettes',
            'Espadrilles / Chaussures de marche',
            'Veste légère / Coupe-vent',
            'Trousse de toilette complète',
            'Pyjama / Vêtements de nuit',
            'Brosse à dents électrique',
            'Ceintures et accessoires',
            'Maillot de bain et crème solaire',
            'Chemise / Chemisier',
            'Petit sac à dos pliable',
            'Parapluie',
            'Sac à linge pliable'
          ];
        case 'CHECKED':
          return [
            'Manteau d’hiver épais',
            'Chaussures habillées / Bottes',
            'Articles de toilette grand format',
            'Sèche-cheveux / Fer coiffant',
            'Complet / Veston',
            'Tenues et chandails supplémentaires',
            'Défroisseur / Fer de voyage',
            'Serviette de plage',
            'Cadeaux / Souvenirs',
            'Trousse de rasage',
            'Vêtements de sport',
            'Bottes de randonnée'
          ];
        default:
          return [
            'Passeport / Pièce d’identité',
            'Téléphone et chargeur',
            'Tenues',
            'Articles de toilette'
          ];
      }
    }

    switch (bagType) {
      case 'PERSONAL':
        return [
          'Passport / ID',
          'Phone & Charger',
          'Laptop & Charger',
          'Noise-Canceling Headphones',
          'Portable Power Bank',
          '3-1-1 TSA Liquids Bag',
          'Prescription Medications',
          'Wallet & Cards',
          'Travel Pillow & Eye Mask',
          'Empty Water Bottle',
          'Sunglasses & Hard Case',
          'Pen & Notebook',
          'Lip Balm & Hand Sanitizer',
          'Snacks / Mint Tin'
        ];
      case 'CARRY_ON':
        return [
          'Casual T-Shirts',
          'Jeans / Trousers',
          'Underwear & Socks',
          'Sneakers / Walking Shoes',
          'Light Jacket / Windbreaker',
          'Full Toiletry Dopp Kit',
          'Pajamas / Sleepwear',
          'Electric Toothbrush',
          'Belts & Accessories',
          'Swimsuit & Sunscreen',
          'Dress Shirt / Blouse',
          'Daypack / Tote (packable)',
          'Umbrella',
          'Laundry Bag (folding)'
        ];
      case 'CHECKED':
        return [
          'Heavy Winter Coat',
          'Dress Shoes / Boots',
          'Full-Size Toiletries',
          'Hair Styling Tool / Dryer',
          'Suit / Blazer',
          'Extra Outfits & Sweaters',
          'Travel Steamer / Iron',
          'Beach Towel',
          'Gifts / Souvenirs',
          'Shaving Kit',
          'Gym Workout Clothes',
          'Hiking Boots'
        ];
      default:
        return [
          'Passport / ID',
          'Phone & Charger',
          'Outfits',
          'Toiletries'
        ];
    }
  },

  getSuggestedLocations(lang?: AppLang): string[] {
    const activeLang =
      lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
    if (activeLang === 'fr-CA') {
      return [
        'Compartiment principal',
        'Pochette avant à glissière',
        'Housse matelassée pour ordinateur',
        'Pochette latérale en filet',
        'Organiseur interne en filet',
        'Trousse de toilette',
        'Compartiment inférieur pour chaussures',
        'Rabat supérieur accès rapide',
        'Pochette passeport dissimulée'
      ];
    }
    return this.suggestedLocations;
  },

  suggestedLocations: [
    'Main Compartment',
    'Front Zipper Pocket',
    'Padded Laptop Sleeve',
    'Side Mesh Pocket',
    'Internal Mesh Organizer',
    'Toiletry Pouch',
    'Bottom Shoe Compartment',
    'Top Quick-Access Lid',
    'Hidden Passport Pocket'
  ]
};
