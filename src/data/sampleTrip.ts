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
      items: [
        {
          id: `${idPrefix}-item-passport`,
          name: isFr ? 'Passeport et carte d’embarquement' : 'Passport & Boarding Pass',
          location: isFr ? 'Pochette avant à glissière' : 'Front Zipper Pocket',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.1,
          category: isFr ? 'Documents' : 'Documents',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-powerbank`,
          name: isFr ? 'Batterie externe 10 000 mAh (cabine uniquement)' : '10,000mAh Power Bank (Carry-On Only)',
          location: isFr ? 'Trousse techno' : 'Tech Pouch',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.7,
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
          category: isFr ? 'Articles de toilette' : 'Toiletries',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sunscreen`,
          name: isFr ? 'Lotion crème solaire (6,7 oz liq.)' : 'Sunscreen Lotion (6.7 fl oz)',
          location: isFr ? 'Compartiment du haut (Alerte contrôle)' : 'Top Tray (Audit Alert)',
          quantity: 1,
          isPacked: false,
          customWeightLbs: 0.6,
          category: isFr ? 'Articles de toilette' : 'Toiletries',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-adapter`,
          name: isFr ? 'Adaptateur de prise universel R.-U./UE' : 'Universal UK/EU Plug Adapter',
          location: isFr ? 'Trousse techno' : 'Tech Pouch',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 0.3,
          category: isFr ? 'Électronique' : 'Electronics',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sweater`,
          name: isFr ? 'Chandail en laine mérinos' : 'Merino Knit Sweater',
          location: isFr ? 'Compartiment principal' : 'Main Compartment',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 1.0,
          category: isFr ? 'Vêtements' : 'Clothing',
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
      items: [
        {
          id: `${idPrefix}-item-cubes`,
          name: isFr ? 'Cubes de rangement : chemises et polos' : 'Packing Cubes: Shirts & Polos',
          location: isFr ? 'Coque droite' : 'Right Shell',
          quantity: 6,
          isPacked: true,
          customWeightLbs: 2.2,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-coat`,
          name: isFr ? 'Manteau de voyage doublé en laine' : 'Lined Wool Travel Coat',
          location: isFr ? 'Section vêtements' : 'Garment Section',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.5,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-toiletries`,
          name: isFr ? 'Trousse de toilette enregistrée (200 mL)' : 'Checked Wash Kit & Bath Bottles (200 ml)',
          location: isFr ? 'Pochette latérale' : 'Side Pocket',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 3.4,
          category: isFr ? 'Articles de toilette' : 'Toiletries',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-guidebook`,
          name: isFr ? 'Guide de voyage Royaume-Uni et carnet' : 'Hardcover UK Travel Guide & Journal',
          location: isFr ? 'Séparateur en filet' : 'Mesh Divider',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.8,
          category: isFr ? 'Accessoires' : 'Accessories',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-sneakers`,
          name: isFr ? 'Espadrilles de marche et sentier' : 'Trail & Walking Sneakers',
          location: isFr ? 'Sac à chaussures' : 'Shoe Bag',
          quantity: 1,
          isPacked: false,
          customWeightLbs: 3.6,
          category: isFr ? 'Chaussures' : 'Shoes',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-loafers`,
          name: isFr ? 'Mocassins décontractés pour le soir' : 'Casual Dinner Loafers',
          location: isFr ? 'Sac à chaussures' : 'Shoe Bag',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 2.9,
          category: isFr ? 'Chaussures' : 'Shoes',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-trousers`,
          name: isFr ? 'Jeans épais et pantalons chino' : 'Heavy Denim & Chinos',
          location: isFr ? 'Coque gauche' : 'Left Shell',
          quantity: 3,
          isPacked: true,
          customWeightLbs: 2.1,
          category: isFr ? 'Vêtements' : 'Clothing',
          packedFor: travelerLabel
        },
        {
          id: `${idPrefix}-item-gifts`,
          name: isFr ? 'Boîte-cadeau et chocolats emballés' : 'Wrapped Gift Tin & Chocolates',
          location: isFr ? 'Coussin central' : 'Center Pad',
          quantity: 1,
          isPacked: true,
          customWeightLbs: 4.6,
          category: isFr ? 'Accessoires' : 'Accessories',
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
