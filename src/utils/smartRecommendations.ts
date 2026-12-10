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
      t.toLowerCase().includes('bébé')
  );

  const isLikelyInternational =
    dest.includes('london') || dest.includes('londres') || dest.includes('paris') || dest.includes('tokyo') ||
    dest.includes('rome') || dest.includes('europe') || dest.includes('mexico') || dest.includes('mexique') ||
    dest.includes('cancun') || dest.includes('costa rica') || dest.includes('japan') || dest.includes('japon') ||
    dest.includes('uk') || dest.includes('england') || dest.includes('spain') || dest.includes('espagne') ||
    (origin && dest && !origin.includes('canada') && dest.includes('canada')) ||
    (origin.includes('canada') && !dest.includes('canada') && !dest.includes('toronto') && !dest.includes('vancouver') && !dest.includes('montreal') && !dest.includes('montréal'));

  if (isLikelyInternational || isFlight) {
    result.push({
      category: isFr
        ? isFlight ? 'Essentiels vol et international' : 'Essentiels voyage et international'
        : isFlight ? 'International & Flight Essentials' : 'International & Transit Essentials',
      reason: isFr
        ? isFlight
          ? `Adapté aux vols vers ${trip.destinationCity || 'votre destination'}`
          : `Adapté à votre itinéraire vers ${trip.destinationCity || 'votre destination'}`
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
    dest.includes('miami') || dest.includes('cancun') || dest.includes('hawaii') ||
    dest.includes('caribbean') || dest.includes('caraïbes') || dest.includes('orlando') || dest.includes('bali') ||
    dest.includes('punta cana') || dest.includes('jamaica') || dest.includes('jamaïque') || dest.includes('bahamas') ||
    isCruise;

  if (isBeachOrWarm) {
    result.push({
      category: isFr ? 'Trousse soleil, plage et complexe' : 'Sun, Sea & Resort Pack',
      reason: isFr ? 'Climat chaud ou croisière détecté' : 'Detected warm climate or cruise itinerary',
      suggestions: isFr
        ? [
            { name: 'Crème solaire résistante à l’eau', category: 'Articles de toilette', defaultQty: 2, weightLbs: 0.7 },
            { name: 'Lunettes de soleil polarisées', category: 'Accessoires', defaultQty: 1, weightLbs: 0.2 },
            { name: 'Serviette de plage en microfibre', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.6 },
            { name: 'Pochette étanche pour téléphone', category: 'Accessoires', defaultQty: 1, weightLbs: 0.2 },
            { name: 'Sandales / Chaussures d’eau', category: 'Chaussures', defaultQty: 1, weightLbs: 0.8 }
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
      category: isFr ? 'Trousse confort enfants et famille' : 'Child & Family Comfort Kit',
      reason: isFr ? `${travelers.length} voyageurs avec enfants` : `${travelers.length} travelers with children on journey`,
      suggestions: isFr
        ? [
            { name: 'Collations et gobelets antifuites', category: 'Articles bébé et enfants', defaultQty: 3, weightLbs: 0.6 },
            { name: 'Tablette avec films téléchargés hors ligne', category: 'Articles bébé et enfants', defaultQty: 1, weightLbs: 1.1 },
            { name: 'Casque audio enfant à volume limité', category: 'Articles bébé et enfants', defaultQty: 1, weightLbs: 0.4 },
            { name: 'Lingettes désinfectantes et gel mains', category: 'Articles de toilette', defaultQty: 2, weightLbs: 0.5 },
            { name: 'Tenue de rechange en cabine (enfant et parent)', category: 'Vêtements', defaultQty: 2, weightLbs: 1.2 }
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
      category: isFr ? 'Liquides règle 3-1-1 TSA / ACSTA' : 'TSA 3-1-1 Liquids & Security Pack',
      reason: isFr ? 'Conforme aux règles de sûreté en cabine' : 'Compliant with carry-on security rules',
      suggestions: isFr
        ? [
            { name: 'Sac transparent refermable 1 L / 1 pinte (≤ 100 mL)', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.1 },
            { name: 'Shampooing et revitalisant solides (exempts de liquides)', category: 'Articles de toilette', defaultQty: 1, weightLbs: 0.35 },
            { name: 'Chaussures faciles à retirer au contrôle', category: 'Chaussures', defaultQty: 1, weightLbs: 1.4 },
            { name: 'Gourde réutilisable vide (à remplir après le contrôle)', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.5 }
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
      category: isFr ? 'Trousse voiture et voyage routier' : 'Vehicle & Road Trip Kit',
      reason: isFr ? 'Optimisé pour la route et les longs trajets' : 'Optimized for highway driving and vehicle travel',
      suggestions: isFr
        ? [
            { name: 'Chargeur rapide auto 12V USB-C', category: 'Électronique', defaultQty: 1, weightLbs: 0.3 },
            { name: 'Tasse isotherme de voyage', category: 'Essentiels de voyage', defaultQty: 1, weightLbs: 0.7 },
            { name: 'Trousse de premiers soins et comprimés mal des transports', category: 'Médicaments', defaultQty: 1, weightLbs: 0.6 },
            { name: 'Sacs à déchets et lingettes humides pour l’auto', category: 'Divers', defaultQty: 1, weightLbs: 0.4 }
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
