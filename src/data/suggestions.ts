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
