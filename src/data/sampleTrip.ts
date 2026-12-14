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

  const departure = new Date();
  departure.setDate(departure.getDate() + 10);
  const returnDate = new Date();
  returnDate.setDate(returnDate.getDate() + 18);

  const idPrefix = customTripId || 'trip-demo-aircanada';
  const travelerLabel = isFr ? 'Voyageur 1' : 'Traveler 1';

  const bags: Bag[] = [
    {
      id: `${idPrefix}-carryon`,
      type: 'CARRY_ON',
      label: isFr ? 'Valise de cabine à roulettes' : 'Carry-On Roller',
      assignedTo: travelerLabel,
      material: 'HARD_SHELL',
      emptyBagWeightLbs: 7.0,
      maxVolumeLiters: 35,
      items: [
        {
          id: `${idPrefix}-item-powerbank`,
          name: isFr ? 'Batterie externe 10 000 mAh (cabine uniquement)' : '10,000mAh Power Bank (Carry-On Only)',
          location: isFr ? 'Trousse techno' : 'Tech Pouch',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 0.4,
          category: isFr ? 'Électronique' : 'Electronics',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-shampoo`,
          name: isFr ? 'Shampooing format voyage (3,0 oz liq.)' : 'Travel Shampoo (3.0 fl oz)',
          location: isFr ? 'Sac transparent 3-1-1' : '3-1-1 Quart Bag',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.3,
          customVolumeLiters: 0.3,
          category: isFr ? 'Articles de toilette' : 'Toiletries',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sunscreen`,
          name: isFr ? 'Crème solaire grand format (200 mL / 6,7 oz)' : 'Sunscreen Lotion (6.7 fl oz)',
          location: isFr ? 'Compartiment du haut (Alerte contrôle)' : 'Top Tray (Audit Alert)',
          quantity: 1,
          isPacked: false,
          customWeightLbs: 0.6,
          customVolumeLiters: 0.4,
          category: isFr ? 'Articles de toilette' : 'Toiletries',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sweater`,
          name: isFr ? 'Chandail en laine mérinos' : 'Merino Knit Sweater',
          location: isFr ? 'Compartiment principal' : 'Main Compartment',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.0,
          customVolumeLiters: 2.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-rainjacket`,
          name: isFr ? 'Imperméable léger compressible' : 'Packable Rain Jacket',
          location: isFr ? 'Compartiment principal' : 'Main Compartment',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.2,
          customVolumeLiters: 2.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-spareclothes`,
          name: isFr ? 'Tenues et sous-vêtements de rechange (3 jours)' : 'Spare Capsule Shirts & Undergarments (3-Day)',
          location: isFr ? 'Cube de compression' : 'Compression Cube',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.4,
          customVolumeLiters: 4.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-swim`,
          name: isFr ? 'Tenue de course et maillot' : 'Running Shorts & Swimwear',
          location: isFr ? 'Séparateur en filet' : 'Mesh Divider',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.9,
          customVolumeLiters: 1.5,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-meds`,
          name: isFr ? 'Médicaments et trousse de premiers soins' : 'Prescription Meds & Travel First Aid',
          location: isFr ? 'Pochette supérieure' : 'Upper Pocket',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.8,
          customVolumeLiters: 0.8,
          category: isFr ? 'Santé' : 'Health',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-camera`,
          name: isFr ? 'Appareil photo et objectif zoom' : 'Mirrorless Camera & Zoom Lens',
          location: isFr ? 'Séparateur rembourré' : 'Padded Divider',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.1,
          customVolumeLiters: 3.2,
          category: isFr ? 'Électronique' : 'Electronics',
          packedFor: travelerLabel
        }
      ]
    },
    {
      id: `${idPrefix}-checked`,
      type: 'CHECKED',
      label: isFr ? 'Valise enregistrée' : 'Checked Suitcase',
      assignedTo: travelerLabel,
      material: 'HARD_SHELL',
      emptyBagWeightLbs: 10.5,
      maxWeightLimitLbs: 50,
      maxVolumeLiters: 85,
      items: [
        {
          id: `${idPrefix}-item-coat`,
          name: isFr ? 'Manteau de voyage doublé en laine' : 'Lined Wool Travel Coat',
          location: isFr ? 'Section vêtements' : 'Garment Section',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.2,
          customVolumeLiters: 5.8,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-shirts`,
          name: isFr ? 'Chemises boutonnées' : 'Button-Down Shirts',
          location: isFr ? 'Coque droite' : 'Right Shell',
          quantity: 3,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 1.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-knittops`,
          name: isFr ? 'Hauts respirants en tricot' : 'Breathable Knit Tops',
          location: isFr ? 'Coque droite' : 'Right Shell',
          quantity: 2,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 1.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-trousers`,
          name: isFr ? 'Jeans et pantalons chino' : 'Denim Jeans & Chinos',
          location: isFr ? 'Coque gauche' : 'Left Shell',
          quantity: 3,
          isPacked: true,
          customWeightLbs: 1.5,
          customVolumeLiters: 1.8,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sweaters`,
          name: isFr ? 'Chandails en tricot mi-saison' : 'Midweight Knit Sweaters',
          location: isFr ? 'Coque droite' : 'Right Shell',
          quantity: 3,
          isPacked: true,
          customWeightLbs: 1.2,
          customVolumeLiters: 2.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-toiletries`,
          name: isFr ? 'Trousse de toilette enregistrée (200 mL)' : 'Checked Wash Kit & Bath Bottles (200 ml)',
          location: isFr ? 'Pochette latérale' : 'Side Pocket',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.8,
          customVolumeLiters: 2.0,
          category: isFr ? 'Articles de toilette' : 'Toiletries',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sneakers`,
          name: isFr ? 'Espadrilles de marche et sentier' : 'Trail & Walking Sneakers',
          location: isFr ? 'Sac à chaussures' : 'Shoe Bag',
          quantity: 1,
          isPacked: false,
          customWeightLbs: 3.2,
          customVolumeLiters: 3.5,
          category: isFr ? 'Chaussures' : 'Shoes',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-loafers`,
          name: isFr ? 'Chaussures habillées pour le soir' : 'Casual Dinner Loafers',
          location: isFr ? 'Sac à chaussures' : 'Shoe Bag',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.9,
          customVolumeLiters: 3.5,
          category: isFr ? 'Chaussures' : 'Shoes',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-steamer`,
          name: isFr ? 'Défroisseur de voyage et trousse câbles' : 'Garment Steamer & Travel Adapter Kit',
          location: isFr ? 'Coussin central' : 'Center Pad',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.5,
          customVolumeLiters: 2.2,
          category: isFr ? 'Accessoires' : 'Accessories',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sleepwear`,
          name: isFr ? 'Sous-vêtements, chaussettes et pyjamas (8 j)' : 'Undergarments, Socks & Sleepwear (8-Day)',
          location: isFr ? 'Coque gauche' : 'Left Shell',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.6,
          customVolumeLiters: 5.4,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-rainboots`,
          name: isFr ? 'Bottes imperméables et parapluie compact' : 'Weather Boots & Compact Umbrella',
          location: isFr ? 'Sac à chaussures' : 'Shoe Bag',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.9,
          customVolumeLiters: 4.5,
          category: isFr ? 'Chaussures' : 'Shoes',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-souvenirs`,
          name: isFr ? 'Livres reliés et cadeaux souvenirs' : 'Extra Hardcover Books & Souvenir Gifts',
          location: isFr ? 'Coque gauche' : 'Left Shell',
          quantity: 2,
          isPacked: true,
          customWeightLbs: 1.5,
          customVolumeLiters: 1.4,
          category: isFr ? 'Accessoires' : 'Accessories',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-guidebook`,
          name: isFr ? 'Guide Royaume-Uni et sac d’appoint pliable' : 'UK Travel Guide & Packable Day Tote',
          location: isFr ? 'Séparateur en filet' : 'Mesh Divider',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.3,
          customVolumeLiters: 1.8,
          category: isFr ? 'Accessoires' : 'Accessories',
          packedFor: travelerLabel
        }
      ]
    },
    {
      id: `${idPrefix}-personal`,
      type: 'PERSONAL',
      label: isFr ? 'Sac à dos personnel' : 'Personal Backpack',
      assignedTo: travelerLabel,
      material: 'FABRIC',
      emptyBagWeightLbs: 1.5,
      maxVolumeLiters: 15,
      items: [
        {
          id: `${idPrefix}-item-passport`,
          name: isFr ? 'Passeport et carte d’embarquement' : 'Passport & Boarding Pass',
          location: isFr ? 'Pochette avant à glissière' : 'Front Zipper Pocket',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.1,
          customVolumeLiters: 0.1,
          category: isFr ? 'Documents' : 'Documents',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-laptop`,
          name: isFr ? 'Ordinateur portable 14 po et chargeur' : '14" Laptop & Charger',
          location: isFr ? 'Housse rembourrée' : 'Padded Sleeve',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.2,
          customVolumeLiters: 3.0,
          category: isFr ? 'Électronique' : 'Electronics',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-headphones`,
          name: isFr ? 'Écouteurs à réduction de bruit' : 'Noise-Canceling Headphones',
          location: isFr ? 'Compartiment principal' : 'Main Pocket',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.7,
          customVolumeLiters: 1.2,
          category: isFr ? 'Électronique' : 'Electronics',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-adapter`,
          name: isFr ? 'Adaptateur universel R.-U. / UE' : 'Universal UK/EU Plug Adapter',
          location: isFr ? 'Trousse câbles' : 'Cable Pouch',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.4,
          customVolumeLiters: 0.4,
          category: isFr ? 'Électronique' : 'Electronics',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-pillow-bottle`,
          name: isFr ? 'Gourde vide et oreiller de voyage' : 'Empty Water Bottle & Travel Pillow',
          location: isFr ? 'Pochette latérale' : 'Side Sleeve',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.2,
          customVolumeLiters: 3.5,
          category: isFr ? 'Confort' : 'Comfort',
          packedFor: travelerLabel
        }
      ]
    }
  ];

  return {
    id: idPrefix,
    name: isFr ? 'Exemple de voyage : Londres Heathrow' : 'Sample trip: London Heathrow',
    travelType: 'PLANE',
    companyName: 'Air Canada',
    flightNumber: 'AC856',
    fareFamily: 'Economy Standard',
    seatClassOrCarSize: 'Economy Standard',
    originCity: 'Toronto (YYZ)',
    destinationCity: isFr ? 'Londres (LHR)' : 'London (LHR)',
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
        text: isFr
          ? 'Passeport valide (6+ mois) et autorisation ETA R.-U. vérifiés'
          : 'Valid Passport (6+ months validity) & UK ETA checked',
        completed: true,
        required: true
      },
      {
        id: `${idPrefix}-gc-2`,
        text: isFr
          ? 'Batterie externe 10 000 mAh placée en bagage de cabine'
          : '10,000mAh power bank packed in cabin carry-on',
        completed: true,
        required: true
      },
      {
        id: `${idPrefix}-gc-3`,
        text: isFr
          ? 'Liquides en cabine ≤ 100 mL (3,4 oz) dans un sac transparent de 1 L'
          : 'Carry-on liquids <= 100 ml (3.4 oz) in 1-liter bag',
        completed: false,
        required: true
      },
      {
        id: `${idPrefix}-gc-4`,
        text: isFr
          ? 'Bagage enregistré équilibré sous la limite de 50 lb d’Air Canada'
          : 'Checked bag balanced under 50 lb Air Canada cap',
        completed: false,
        required: true
      }
    ]
  };
}
