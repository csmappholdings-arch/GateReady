import { RawHubInput } from './terminalHubsHelpers';

export const EUROPE_HUBS_PART1: RawHubInput[] = [
  {
    code: 'LHR',
    city: 'London',
    cityFr: 'Londres',
    country: 'United Kingdom',
    countryFr: 'Royaume-Uni',
    airportName: 'London Heathrow Airport',
    airportNameFr: 'Aéroport de Londres Heathrow',
    region: 'EUROPE',
    isFreePreview: true,
    verifiedDate: '2026-12-02',
    aliases: ['london', 'londres', 'heathrow', 'lhr', 'terminal 5', 'terminal 3'],
    terminals: [
      {
        id: 'lhr-t5',
        slug: 'london-heathrow-terminal-5',
        terminalName: 'Terminal 5 (T5A, Satellite T5B & Satellite T5C)',
        terminalNameFr: 'Aérogare 5 (T5A, Satellite T5B et Satellite T5C)',
        layoutType: 'SATELLITE',
        centerLat: 51.4720,
        centerLng: -0.4882,
        isFreePreview: true,
        airsideNote: 'Main building T5A (Gates A1–A23) links underground via airside Transit shuttle & walkway to Satellite T5B (B32–B48) and T5C (C52–C66).',
        airsideNoteFr: 'Le bâtiment principal T5A (portes A1–A23) est relié sous terre par la navette côté piste et le couloir piéton aux satellites T5B et T5C.',
        securityCheckpointLabel: 'T5 North & South Departures Security',
        securityCheckpointLabelFr: 'Contrôles de sûreté T5 Nord et Sud',
        gateZones: [
          { id: 't5a-north', label: 'T5A North (A1–A12)', labelFr: 'T5A Nord (A1–A12)', gateRange: 'A1–A12', xPercent: 20, yPercent: 30, widthPercent: 22, lat: 51.4733, lng: -0.4884 },
          { id: 't5a-south', label: 'T5A Central & South (A13–A23)', labelFr: 'T5A Centre et Sud (A13–A23)', gateRange: 'A13–A23', xPercent: 20, yPercent: 66, widthPercent: 24, lat: 51.4706, lng: -0.4884 },
          { id: 't5b-sat', label: 'Satellite T5B (B32–B48)', labelFr: 'Satellite T5B (B32–B48)', gateRange: 'B32–B48', xPercent: 56, yPercent: 48, widthPercent: 20, lat: 51.4720, lng: -0.4854 },
          { id: 't5c-sat', label: 'Satellite T5C (C52–C66)', labelFr: 'Satellite T5C (C52–C66)', gateRange: 'C52–C66', xPercent: 84, yPercent: 48, widthPercent: 18, lat: 51.4720, lng: -0.4820 }
        ],
        amenities: [
          {
            id: 'lhr-w1', category: 'WATER', name: 'Filtered Water Refill — T5A Central Departures', nameFr: 'Station d’eau filtrée — Départs centraux T5A',
            zoneId: 't5a-north', zoneLabel: 'Near Gate A8 & North security exit', zoneLabelFr: 'Près de la porte A8 et sortie sûreté Nord',
            locationDescription: 'Chilled drinking water bottle refill station past main security.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée juste après la sûreté.',
            isColdFiltered: true, xPercent: 26, yPercent: 40,
            distancesFromZones: { 't5a-north': 55, 't5a-south': 115, 't5b-sat': 310, 't5c-sat': 520 }
          },
          {
            id: 'lhr-w2', category: 'WATER', name: 'Bottle Refill Station — Satellite T5B', nameFr: 'Station d’eau — Satellite T5B',
            zoneId: 't5b-sat', zoneLabel: 'Central concourse near Gate B38', zoneLabelFr: 'Allée centrale près porte B38',
            locationDescription: 'Filtered bottle filler beside the central T5B washrooms.',
            locationDescriptionFr: 'Distributeur d’eau filtrée à côté des toilettes centrales de T5B.',
            isColdFiltered: true, xPercent: 56, yPercent: 34,
            distancesFromZones: { 't5a-north': 320, 't5a-south': 330, 't5b-sat': 45, 't5c-sat': 240 }
          },
          {
            id: 'lhr-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — T5A South', nameFr: 'Toilettes accessibles et familiales — T5A Sud',
            zoneId: 't5a-south', zoneLabel: 'Near Gate A16 & transit escalators', zoneLabelFr: 'Près de la porte A16 et des escalators navette',
            locationDescription: 'Step-free accessible stalls, baby changing room, and Radar-key facilities.',
            locationDescriptionFr: 'Cabines accessibles sans seuil et espace à langer familial.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 74,
            distancesFromZones: { 't5a-north': 135, 't5a-south': 45, 't5b-sat': 295, 't5c-sat': 505 }
          },
          {
            id: 'lhr-r2', category: 'RESTROOM', name: 'Satellite T5B & T5C Washrooms', nameFr: 'Toilettes Satellites T5B et T5C',
            zoneId: 't5c-sat', zoneLabel: 'Central concourse near Gate C57', zoneLabelFr: 'Allée centrale près porte C57',
            locationDescription: 'Accessible toilets and family baby changing rooms in T5C.',
            locationDescriptionFr: 'Toilettes accessibles et tables à langer familiales dans T5C.',
            isAccessible: true, hasBabyChanging: true, xPercent: 84, yPercent: 62,
            distancesFromZones: { 't5a-north': 535, 't5a-south': 515, 't5b-sat': 245, 't5c-sat': 40 }
          },
          {
            id: 'lhr-p1', category: 'POWER', name: 'Workstations & UK/USB Power Seating — T5A', nameFr: 'Tables de travail et prises UK/USB — T5A',
            zoneId: 't5a-south', zoneLabel: 'Gates A14–A20 central seating terrace', zoneLabelFr: 'Terrasse centrale portes A14–A20',
            locationDescription: 'Shared work tables with UK 3-pin sockets and USB ports (bring adapter).',
            locationDescriptionFr: 'Tables de travail avec prises britanniques et ports USB (adaptateur requis pour prises CA).',
            xPercent: 30, yPercent: 58,
            distancesFromZones: { 't5a-north': 105, 't5a-south': 40, 't5b-sat': 290, 't5c-sat': 500 }
          },
          {
            id: 'lhr-p2', category: 'POWER', name: 'Gate Lounge Power Benches — T5B & T5C', nameFr: 'Banquettes avec prises — T5B et T5C',
            zoneId: 't5b-sat', zoneLabel: 'Between Gates B36 & B44', zoneLabelFr: 'Entre les portes B36 et B44',
            locationDescription: 'Seated charging bays facing runway windows in T5B.',
            locationDescriptionFr: 'Zones de recharge assises face aux pistes dans T5B.',
            xPercent: 60, yPercent: 60,
            distancesFromZones: { 't5a-north': 330, 't5a-south': 315, 't5b-sat': 40, 't5c-sat': 230 }
          },
          {
            id: 'lhr-lg1', category: 'LOUNGE', name: 'British Airways Galleries, Plaza Premium & Concorde Room — T5', nameFr: 'Salons British Airways Galleries et Plaza Premium — T5',
            zoneId: 't5a-south', zoneLabel: 'T5A North/South Galleries, Plaza Premium T5A & T5B Lounge', zoneLabelFr: 'T5A Nord/Sud, Plaza Premium et Salon T5B',
            locationDescription: 'Multiple British Airways Galleries lounges (T5A & T5B) plus Plaza Premium Lounge near Gate A7.',
            locationDescriptionFr: 'Salons British Airways Galleries (T5A et T5B) et Plaza Premium près de la porte A7.',
            xPercent: 22, yPercent: 54
          },
          {
            id: 'lhr-fc1', category: 'FOOD_COFFEE', name: 'T5A Main Plaza Dining, Pret A Manger & Gordon Ramsay Plane Food', nameFr: 'Restaurants T5A, Pret A Manger et cafés',
            zoneId: 't5a-north', zoneLabel: 'T5A Upper/Lower Concourse & T5B Café', zoneLabelFr: 'Promenade centrale T5A et café T5B',
            locationDescription: 'All-day restaurants, grab-and-go Pret A Manger, Costa/Starbucks coffee bars, and pubs.',
            locationDescriptionFr: 'Restaurants, sandwicheries Pret A Manger, cafés et comptoirs rapides.',
            xPercent: 28, yPercent: 48
          },
          {
            id: 'lhr-ph1', category: 'PHARMACY', name: 'Boots Pharmacy — T5A Airside Central', nameFr: 'Pharmacie Boots — T5A Centre après sûreté',
            zoneId: 't5a-south', zoneLabel: 'T5A Central Concourse (past security)', zoneLabelFr: 'Hall central T5A (après la sûreté)',
            locationDescription: 'Boots pharmacy counter for travel medicines, antihistamines, sunscreen, and baby essentials.',
            locationDescriptionFr: 'Pharmacie Boots pour médicaments sans ordonnance et produits de voyage.',
            xPercent: 26, yPercent: 62
          },
          {
            id: 'lhr-nu1', category: 'NURSING', name: 'Parent & Baby Feeding Rooms — T5A, T5B & T5C', nameFr: 'Salles d’allaitement et soins bébé — T5A, T5B et T5C',
            zoneId: 't5a-south', zoneLabel: 'Adjacent to main washrooms in T5A, T5B & T5C', zoneLabelFr: 'À côté des toilettes principales T5A, T5B et T5C',
            locationDescription: 'Private baby feeding & changing suites on departures concourses.',
            locationDescriptionFr: 'Espaces privés d’allaitement et de change dans chaque bâtiment.',
            xPercent: 20, yPercent: 72
          },
          {
            id: 'lhr-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — T5A Airside', nameFr: 'Salle de prière multiconfessionnelle — T5A',
            zoneId: 't5a-north', zoneLabel: 'T5A Airside near Gate A8 & Check-in Landside Zone H', zoneLabelFr: 'Zone après sûreté T5A près porte A8',
            locationDescription: 'Quiet multi-faith prayer room with ablution facilities available airside.',
            locationDescriptionFr: 'Salle de recueillement multiconfessionnelle et espace d’ablutions après la sûreté.',
            xPercent: 18, yPercent: 26
          },
          {
            id: 'lhr-kp1', category: 'KIDS_PLAY', name: 'Stay & Play Family Zone — T5A (Near Gate A2)', nameFr: 'Aire de jeux enfants Stay & Play — T5A (près A2)',
            zoneId: 't5a-north', zoneLabel: 'T5A North end near Gate A2', zoneLabelFr: 'Extrémité nord T5A près porte A2',
            locationDescription: 'Dedicated Heathrow Stay & Play soft-play area for young flyers.',
            locationDescriptionFr: 'Zone de jeux couverte Heathrow Stay & Play pour jeunes enfants.',
            xPercent: 18, yPercent: 18
          },
          {
            id: 'lhr-atm1', category: 'ATM_CURRENCY', name: 'Travelex Exchange & GBP/EUR ATMs — T5', nameFr: 'Bureaux Travelex et guichets GBP/EUR — T5',
            zoneId: 't5a-south', zoneLabel: 'T5A North/South departures plaza & T5B', zoneLabelFr: 'Hall central T5A et T5B',
            locationDescription: 'Multi-currency ATMs and Travelex foreign exchange desks airside and arrivals.',
            locationDescriptionFr: 'Guichets multidevises et comptoirs Travelex.',
            xPercent: 32, yPercent: 52
          },
          {
            id: 'lhr-inf1', category: 'INFO_TRANSIT', name: 'Flight Connections Centre & Heathrow Assistance Desk', nameFr: 'Centre des correspondances et accueil Heathrow',
            zoneId: 't5a-south', zoneLabel: 'T5A Purple Flight Connections & T5B Transit desk', zoneLabelFr: 'Correspondances T5A et comptoir T5B',
            locationDescription: 'Transfer security guidance, BA customer connections desks, and terminal maps.',
            locationDescriptionFr: 'Comptoirs correspondances et assistance Heathrow.',
            xPercent: 34, yPercent: 64
          },
          {
            id: 'lhr-bag1', category: 'BAGGAGE', name: 'T5 Arrivals Baggage Reclaim & Left Luggage', nameFr: 'Récupération bagages et consigne A5',
            zoneId: 't5a-north', zoneLabel: 'Ground Level Arrivals & Excess Baggage Co.', zoneLabelFr: 'Niveau Arrivées et consigne Excess Baggage Co.',
            locationDescription: '11 baggage carousels, BA delayed-bag desk, and Excess Baggage Co. storage.',
            locationDescriptionFr: 'Carrousels bagages, comptoir litiges BA et consigne sécurisée.',
            xPercent: 14, yPercent: 36
          },
          {
            id: 'lhr-ex1', category: 'EXITS_GROUND', name: 'Heathrow Express, Elizabeth Line & Underground — T5', nameFr: 'Trains Heathrow Express, Elizabeth Line et Métro — T5',
            zoneId: 't5a-south', zoneLabel: 'T5 Basement Rail Station & Forecourt Taxi Rank', zoneLabelFr: 'Gare ferroviaire sous-sol T5 et taxis',
            locationDescription: 'Direct Heathrow Express & Elizabeth Line rail to London Paddington plus Piccadilly Line Tube.',
            locationDescriptionFr: 'Liaisons ferroviaires directes vers Londres Paddington et métro Piccadilly Line.',
            xPercent: 14, yPercent: 68
          }
        ]
      },
      {
        id: 'lhr-t3',
        slug: 'london-heathrow-terminal-3',
        terminalName: 'Terminal 3 (Gates 1–42)',
        terminalNameFr: 'Aérogare 3 (Portes 1–42)',
        layoutType: 'Y_HUB',
        centerLat: 51.4713,
        centerLng: -0.4563,
        isFreePreview: false,
        airsideNote: 'Main departures lounge branches into North Wing (Gates 23–36) and South Wing (Gates 1–22 & 38–42). Long walks up to 15–20 minutes to far gates.',
        airsideNoteFr: 'Le salon central mène à l’aile Nord (portes 23–36) et à l’aile Sud (portes 1–22 et 38–42). Prévoyez jusqu’à 15–20 min de marche pour les portes éloignées.',
        securityCheckpointLabel: 'Terminal 3 Central Departures Security',
        securityCheckpointLabelFr: 'Contrôle de sûreté central Aérogare 3',
        gateZones: [
          { id: 't3-lounge', label: 'Main Lounge & Lounges A–H', labelFr: 'Salon central et Salons A–H', gateRange: 'Central', xPercent: 22, yPercent: 48, widthPercent: 24, lat: 51.4719, lng: -0.4547 },
          { id: 't3-wing5', label: 'North Wing (Gates 23–36)', labelFr: 'Aile Nord (Portes 23–36)', gateRange: '23–36', xPercent: 54, yPercent: 30, widthPercent: 24, lat: 51.4716, lng: -0.4576 },
          { id: 't3-wing7', label: 'South Wing (Gates 1–22, 38–42)', labelFr: 'Aile Sud (Portes 1–22, 38–42)', gateRange: '1–22, 38–42', xPercent: 76, yPercent: 64, widthPercent: 24, lat: 51.4694, lng: -0.4579 }
        ],
        amenities: [
          {
            id: 'lhr3-w1', category: 'WATER', name: 'Water Refill Fountain — T3 Central & Gate 24', nameFr: 'Fontaine d’eau — Centre T3 et Porte 24',
            zoneId: 't3-lounge', zoneLabel: 'Central Departure Lounge & North Wing entrance', zoneLabelFr: 'Salon central et entrée aile Nord',
            locationDescription: 'Chilled drinking water bottle refill stations past security.',
            locationDescriptionFr: 'Fontaines d’eau fraîche filtrée après le contrôle sûreté.',
            isColdFiltered: true, xPercent: 30, yPercent: 40
          },
          {
            id: 'lhr3-w2', category: 'WATER', name: 'Water Refill — South Wing Concourse (Near Gate 11)', nameFr: 'Fontaine d’eau — Aile Sud (près porte 11)',
            zoneId: 't3-wing7', zoneLabel: 'Near Gate 11 corridor', zoneLabelFr: 'Près du couloir porte 11',
            locationDescription: 'Bottle refill tap adjacent to South Wing washrooms.',
            locationDescriptionFr: 'Point d’eau à côté des toilettes de l’aile Sud.',
            isColdFiltered: true, xPercent: 74, yPercent: 56
          },
          {
            id: 'lhr3-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — Central & South Wing', nameFr: 'Toilettes accessibles et familiales — Centre et Aile Sud',
            zoneId: 't3-wing5', zoneLabel: 'Central Lounge & North Wing mid-corridor (Gate 28)', zoneLabelFr: 'Salon central et milieu aile Nord (Porte 28)',
            locationDescription: 'Step-free PRM toilets and baby changing suites.',
            locationDescriptionFr: 'Toilettes accessibles sans seuil et salles à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 54, yPercent: 38
          },
          {
            id: 'lhr3-p1', category: 'POWER', name: 'Charging Tables & UK / USB Power — T3 Seating', nameFr: 'Tables et prises UK / USB — Sièges T3',
            zoneId: 't3-lounge', zoneLabel: 'Main Lounge seating & North/South Wing gate benches', zoneLabelFr: 'Salon central et banquettes des ailes',
            locationDescription: 'UK 3-pin sockets and USB ports along gate seating rows.',
            locationDescriptionFr: 'Prises britanniques 3 broches et ports USB.',
            xPercent: 26, yPercent: 58
          },
          {
            id: 'lhr3-lg1', category: 'LOUNGE', name: 'Virgin Atlantic Clubhouse, Qantas, Cathay Pacific & Centurion', nameFr: 'Salons Virgin Atlantic Clubhouse, Cathay, Qantas et Centurion',
            zoneId: 't3-lounge', zoneLabel: 'Lounge Zones A–H off T3 Main Concourse', zoneLabelFr: 'Zones Salons A–H du hall central T3',
            locationDescription: 'Famous Heathrow T3 airline lounge alley: Virgin Clubhouse, Cathay Pacific, Qantas, BA, Emirates & Amex Centurion.',
            locationDescriptionFr: 'Principaux salons long-courriers T3 : Virgin Clubhouse, Cathay Pacific, Qantas, Emirates et Centurion.',
            xPercent: 20, yPercent: 32
          },
          {
            id: 'lhr3-fc1', category: 'FOOD_COFFEE', name: 'T3 Food Hall, Pret A Manger & Joe & The Juice', nameFr: 'Restauration T3, Pret A Manger et cafés',
            zoneId: 't3-lounge', zoneLabel: 'T3 Main Departures Lounge upper & lower levels', zoneLabelFr: 'Hall central des départs T3',
            locationDescription: 'Dining restaurants, Pret A Manger, Starbucks, and grab-and-go bars.',
            locationDescriptionFr: 'Restaurants, cafés et comptoirs rapides.',
            xPercent: 28, yPercent: 50
          },
          {
            id: 'lhr3-ph1', category: 'PHARMACY', name: 'Boots Pharmacy — T3 Departures Lounge', nameFr: 'Pharmacie Boots — Salon Départs T3',
            zoneId: 't3-lounge', zoneLabel: 'Central shopping concourse past security', zoneLabelFr: 'Galerie commerciale après sûreté',
            locationDescription: 'Pharmacist counter, over-the-counter medicines, and long-haul travel essentials.',
            locationDescriptionFr: 'Comptoir pharmacie, médicaments et articles de voyage.',
            xPercent: 18, yPercent: 56
          },
          {
            id: 'lhr3-nu1', category: 'NURSING', name: 'Baby Care & Feeding Room — T3 Main Lounge', nameFr: 'Salle bébé et allaitement — Salon principal T3',
            zoneId: 't3-lounge', zoneLabel: 'Upper level near Family Zone', zoneLabelFr: 'Niveau supérieur près de la zone famille',
            locationDescription: 'Quiet baby feeding room with bottle-warming facilities.',
            locationDescriptionFr: 'Salle calme d’allaitement et de soins bébé.',
            xPercent: 22, yPercent: 64
          },
          {
            id: 'lhr3-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — T3 Airside', nameFr: 'Salle de prière multiconfessionnelle — T3',
            zoneId: 't3-wing5', zoneLabel: 'Airside corridor between Main Lounge and North Wing', zoneLabelFr: 'Couloir après sûreté vers l’aile Nord',
            locationDescription: 'Open 24h quiet prayer & meditation room.',
            locationDescriptionFr: 'Salle de recueillement et de prière accessible 24 h/24.',
            xPercent: 46, yPercent: 24
          },
          {
            id: 'lhr3-kp1', category: 'KIDS_PLAY', name: 'Heathrow Stay & Play Area — T3', nameFr: 'Espace jeux enfants Stay & Play — T3',
            zoneId: 't3-lounge', zoneLabel: 'Near Lounge Area B & North Wing junction', zoneLabelFr: 'Près de la zone B et aile Nord',
            locationDescription: 'Dedicated soft-play zone for young children before boarding.',
            locationDescriptionFr: 'Aire de jeux couverte pour enfants avant l’embarquement.',
            xPercent: 34, yPercent: 32
          },
          {
            id: 'lhr3-atm1', category: 'ATM_CURRENCY', name: 'Travelex Currency & ATMs — T3', nameFr: 'Bureaux Travelex et guichets — T3',
            zoneId: 't3-lounge', zoneLabel: 'Main Departures Lounge & Baggage Hall', zoneLabelFr: 'Salon Départs et hall bagages',
            locationDescription: 'GBP, EUR & USD ATMs and currency exchange counters.',
            locationDescriptionFr: 'Guichets multidevises et comptoirs de change.',
            xPercent: 24, yPercent: 42
          },
          {
            id: 'lhr3-inf1', category: 'INFO_TRANSIT', name: 'T3 Flight Connections & Assistance Desk', nameFr: 'Comptoir Correspondances et Accueil T3',
            zoneId: 't3-wing5', zoneLabel: 'Purple Flight Connections bus hub & Central Desk', zoneLabelFr: 'Centre des correspondances bus T3',
            locationDescription: 'Inter-terminal airside bus hub linking T3 with T2, T4 & T5.',
            locationDescriptionFr: 'Navettes côté piste reliant T3 aux terminaux T2, T4 et T5.',
            xPercent: 48, yPercent: 36
          },
          {
            id: 'lhr3-bag1', category: 'BAGGAGE', name: 'T3 Baggage Reclaim & Excess Baggage Storage', nameFr: 'Récupération bagages et consigne T3',
            zoneId: 't3-lounge', zoneLabel: 'Ground Level Arrivals', zoneLabelFr: 'Niveau Arrivées rez-de-chaussée',
            locationDescription: 'Arrivals baggage carousels and Excess Baggage Co. storage counter.',
            locationDescriptionFr: 'Carrousels bagages et comptoir de consigne.',
            xPercent: 14, yPercent: 48
          },
          {
            id: 'lhr3-ex1', category: 'EXITS_GROUND', name: 'Central Terminal Area Rail & Tube Station — T3', nameFr: 'Gare ferroviaire et métro Central Terminal — T3',
            zoneId: 't3-lounge', zoneLabel: 'Subway pedestrian link to Terminals 2 & 3 Station', zoneLabelFr: 'Passage souterrain vers gare T2/T3',
            locationDescription: 'Walkway to Heathrow Express, Elizabeth Line, Piccadilly Line & Central Bus Station.',
            locationDescriptionFr: 'Accès souterrain vers Heathrow Express, Elizabeth Line, métro et gare routière.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'CDG',
    city: 'Paris',
    cityFr: 'Paris',
    country: 'France',
    countryFr: 'France',
    airportName: 'Paris Charles de Gaulle Airport',
    airportNameFr: 'Aéroport de Paris-Charles-de-Gaulle',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['paris', 'cdg', 'roissy', 'charles de gaulle', 'terminal 1', 'terminal 2e'],
    terminals: [
      {
        id: 'cdg-2e',
        slug: 'paris-cdg-terminal-2e',
        terminalName: 'Terminal 2E (Halls K, L & M)',
        terminalNameFr: 'Aérogare 2E (Halls K, L et M)',
        layoutType: 'SATELLITE',
        centerLat: 49.0036,
        centerLng: 2.5762,
        airsideNote: 'Main concourse Hall K (K21–K55) links airside via automated Lisa shuttle to Satellite Hall L (L21–L53) and Hall M (M21–M50).',
        airsideNoteFr: 'Le hall K (K21–K55) est relié côté piste par le métro automatique Lisa aux satellites L (L21–L53) et M (M21–M50).',
        securityCheckpointLabel: 'Terminal 2E Central Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté central et PAF Aérogare 2E',
        gateZones: [
          { id: 'hall-k', label: 'Hall K (K21–K55)', labelFr: 'Hall K (K21–K55)', gateRange: 'K21–K55', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 49.0040, lng: 2.5720 },
          { id: 'hall-l', label: 'Satellite Hall L (L21–L53)', labelFr: 'Satellite Hall L (L21–L53)', gateRange: 'L21–L53', xPercent: 54, yPercent: 48, widthPercent: 22, lat: 49.0036, lng: 2.5774 },
          { id: 'hall-m', label: 'Satellite Hall M (M21–M50)', labelFr: 'Satellite Hall M (M21–M50)', gateRange: 'M21–M50', xPercent: 82, yPercent: 48, widthPercent: 18, lat: 49.0032, lng: 2.5825 }
        ],
        amenities: [
          {
            id: 'cdg-w1', category: 'WATER', name: 'Fontaine d’eau filtrée — Hall K Centre', nameFr: 'Fontaine d’eau filtrée — Centre Hall K',
            zoneId: 'hall-k', zoneLabel: 'Near Gate K34 central concourse', zoneLabelFr: 'Près de la porte K34, allée centrale',
            locationDescription: 'Chilled drinking fountain & bottle refill near Hall K restrooms.',
            locationDescriptionFr: 'Fontaine d’eau potable et remplissage près des sanitaires du Hall K.',
            isColdFiltered: true, xPercent: 24, yPercent: 34,
            distancesFromZones: { 'hall-k': 50, 'hall-l': 310, 'hall-m': 530 }
          },
          {
            id: 'cdg-w2', category: 'WATER', name: 'Bottle Refill Fountain — Hall L & Hall M', nameFr: 'Fontaine de remplissage — Halls L et M',
            zoneId: 'hall-l', zoneLabel: 'Central plaza near Gate L36', zoneLabelFr: 'Place centrale près de la porte L36',
            locationDescription: 'Free filtered water dispenser beside satellite washroom blocks.',
            locationDescriptionFr: 'Point d’eau filtrée gratuit près des sanitaires du satellite L.',
            isColdFiltered: true, xPercent: 54, yPercent: 34,
            distancesFromZones: { 'hall-k': 315, 'hall-l': 45, 'hall-m': 245 }
          },
          {
            id: 'cdg-r1', category: 'RESTROOM', name: 'Sanitaires accessibles & nurserie — Hall K', nameFr: 'Toilettes accessibles et nurserie — Hall K',
            zoneId: 'hall-k', zoneLabel: 'Near Gate K38 corridor', zoneLabelFr: 'Près du couloir porte K38',
            locationDescription: 'PRM-accessible restrooms and baby changing room.',
            locationDescriptionFr: 'Sanitaires PMR accessibles et espace nurserie / change bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 26, yPercent: 62,
            distancesFromZones: { 'hall-k': 40, 'hall-l': 320, 'hall-m': 540 }
          },
          {
            id: 'cdg-r2', category: 'RESTROOM', name: 'Sanitaires & nurserie — Satellite Hall M', nameFr: 'Toilettes et nurserie — Satellite Hall M',
            zoneId: 'hall-m', zoneLabel: 'Near Gate M35 central gallery', zoneLabelFr: 'Près de la galerie centrale M35',
            locationDescription: 'Accessible multi-stall restrooms with family care cabin.',
            locationDescriptionFr: 'Sanitaires accessibles et cabine familiale.',
            isAccessible: true, hasBabyChanging: true, xPercent: 82, yPercent: 62,
            distancesFromZones: { 'hall-k': 545, 'hall-l': 250, 'hall-m': 40 }
          },
          {
            id: 'cdg-p1', category: 'POWER', name: 'Workstations & Europlug / USB — Halls K, L, M', nameFr: 'Espaces de travail prises UE / USB — Halls K, L, M',
            zoneId: 'hall-l', zoneLabel: 'Gate L32–L40 lounge benches', zoneLabelFr: 'Banquettes portes L32–L40',
            locationDescription: 'Type E 230V Europlug outlets and USB-A ports built into lounge tables.',
            locationDescriptionFr: 'Prises européennes 230 V type E et ports USB intégrés aux tables.',
            xPercent: 58, yPercent: 60,
            distancesFromZones: { 'hall-k': 310, 'hall-l': 35, 'hall-m': 240 }
          },
          {
            id: 'cdg-lg1', category: 'LOUNGE', name: 'Air France Lounges (Halls K, L & M) & Extime', nameFr: 'Salons Air France (Halls K, L et M) et Extime',
            zoneId: 'hall-l', zoneLabel: 'Air France Salon Hall L central mezzanine (also K & M)', zoneLabelFr: 'Salon Air France Hall L mezzanine centrale (et K / M)',
            locationDescription: 'Flagship Air France Lounges in Halls K, L & M plus Extime paid access lounges.',
            locationDescriptionFr: 'Salons Air France dans les halls K, L et M et salons Extime.',
            xPercent: 52, yPercent: 40
          },
          {
            id: 'cdg-fc1', category: 'FOOD_COFFEE', name: 'Paul, Ladurée & French Brasserie Dining — 2E', nameFr: 'Paul, Ladurée et brasseries parisiennes — 2E',
            zoneId: 'hall-l', zoneLabel: 'Hall K & Hall L central Piazza', zoneLabelFr: 'Places centrales Halls K et L',
            locationDescription: 'French boulangeries (Paul, Brioche Dorée), Ladurée macarons, Pret A Manger & brasserie bars.',
            locationDescriptionFr: 'Boulangeries Paul, Ladurée, Pret A Manger et brasseries.',
            xPercent: 56, yPercent: 44
          },
          {
            id: 'cdg-ph1', category: 'PHARMACY', name: 'Pharmacie Aéroport — Terminal 2E', nameFr: 'Pharmacie Aéroport — Aérogare 2E',
            zoneId: 'hall-k', zoneLabel: 'Hall K central duty-free promenade (also landside 2E)', zoneLabelFr: 'Promenade centrale Hall K (et zone publique 2E)',
            locationDescription: 'Licensed French pharmacy for OTC medication, first-aid supplies, and travel health needs.',
            locationDescriptionFr: 'Pharmacie pour médicaments sans ordonnance et soins de voyage.',
            xPercent: 20, yPercent: 38
          },
          {
            id: 'cdg-nu1', category: 'NURSING', name: 'Espaces Nurserie — Halls K, L & M', nameFr: 'Espaces Nurserie — Halls K, L et M',
            zoneId: 'hall-k', zoneLabel: 'Signposted adjacent to main 2E washroom blocks', zoneLabelFr: 'À côté des blocs sanitaires des halls K, L et M',
            locationDescription: 'Private baby care and nursing rooms inside each boarding satellite.',
            locationDescriptionFr: 'Cabines privées pour l’allaitement et le change des bébés.',
            xPercent: 28, yPercent: 60
          },
          {
            id: 'cdg-pr1', category: 'PRAYER', name: 'Espace Prière Multiconfessionnel — 2E Hall K / L', nameFr: 'Espace Prière Multiconfessionnel — 2E Halls K / L',
            zoneId: 'hall-k', zoneLabel: 'Hall K & Terminal 2E/2F central link', zoneLabelFr: 'Hall K et liaison centrale 2E/2F',
            locationDescription: 'Multi-faith prayer & meditation room accessible in Terminal 2E.',
            locationDescriptionFr: 'Espace de prière multiconfessionnel dans l’aérogare 2E.',
            xPercent: 18, yPercent: 56
          },
          {
            id: 'cdg-kp1', category: 'KIDS_PLAY', name: 'PlayStation & Kids Play Areas — Halls L & M', nameFr: 'Aires de jeux enfants et PlayStation — Halls L et M',
            zoneId: 'hall-m', zoneLabel: 'Near Gate L38 & Hall M central concourse', zoneLabelFr: 'Près porte L38 et centre Hall M',
            locationDescription: 'Paris Aéroport family play zones and arcade consoles for waiting children.',
            locationDescriptionFr: 'Zones de jeux familiales Paris Aéroport pour enfants.',
            xPercent: 80, yPercent: 38
          },
          {
            id: 'cdg-sm1', category: 'SMOKING', name: 'Outdoor Airside Smoking Terrace — 2E', nameFr: 'Terrasse fumeurs extérieure côté piste — 2E',
            zoneId: 'hall-l', zoneLabel: 'Near Gate L44 & Hall M central terrace', zoneLabelFr: 'Près porte L44 et terrasse Hall M',
            locationDescription: 'Open-air airside smoking zones in Satellite Hall L and Hall M.',
            locationDescriptionFr: 'Espaces fumeurs en plein air côté piste dans les halls L et M.',
            xPercent: 60, yPercent: 30
          },
          {
            id: 'cdg-atm1', category: 'ATM_CURRENCY', name: 'Travelex & Euro ATMs — 2E Halls K/L/M', nameFr: 'Bureaux Travelex et guichets Euro — 2E',
            zoneId: 'hall-k', zoneLabel: 'Hall K Departures & Baggage Claim', zoneLabelFr: 'Départs Hall K et livraison bagages',
            locationDescription: 'Euro cash dispensers and multi-currency Travelex exchange counters.',
            locationDescriptionFr: 'Distributeurs automatiques en euros et comptoirs Travelex.',
            xPercent: 22, yPercent: 44
          },
          {
            id: 'cdg-inf1', category: 'INFO_TRANSIT', name: 'Paris Aéroport Info & LISA Connection Desk', nameFr: 'Accueil Paris Aéroport et Correspondances LISA',
            zoneId: 'hall-k', zoneLabel: 'Hall K LISA shuttle entry & Hall L mezzanine', zoneLabelFr: 'Accès navette LISA Hall K et mezzanine Hall L',
            locationDescription: 'Transfer signage and staff for Hall L/M LISA shuttle and 2F Schengen connections.',
            locationDescriptionFr: 'Orientation correspondances vers les halls L/M et le terminal 2F Schengen.',
            xPercent: 34, yPercent: 48
          },
          {
            id: 'cdg-bag1', category: 'BAGGAGE', name: 'T2E Arrivals Baggage Claim & Bagages du Monde', nameFr: 'Livraison bagages et consigne Bagages du Monde 2E',
            zoneId: 'hall-k', zoneLabel: '2E Arrivals Level & TGV Station Link', zoneLabelFr: 'Niveau Arrivées 2E et liaison gare TGV',
            locationDescription: 'Arrivals baggage halls plus Bagages du Monde storage near 2C/2E station.',
            locationDescriptionFr: 'Salles bagages et consigne officielle près de la gare TGV/RER.',
            xPercent: 14, yPercent: 48
          },
          {
            id: 'cdg-ex1', category: 'EXITS_GROUND', name: 'RER B, TGV Rail & CDGVAL Shuttle — 2E', nameFr: 'RER B, Gare TGV et Navette CDGVAL — 2E',
            zoneId: 'hall-k', zoneLabel: 'Walkway from 2E Arrivals to Gare Aéroport CDG 2 TGV/RER', zoneLabelFr: 'Passerelle vers la Gare Aéroport CDG 2 TGV/RER',
            locationDescription: 'Direct RER B commuter train to central Paris and high-speed TGV rail.',
            locationDescriptionFr: 'Accès direct au RER B vers Paris et à la gare TGV nationale.',
            xPercent: 14, yPercent: 64
          }
        ]
      },
      {
        id: 'cdg-t1',
        slug: 'paris-cdg-terminal-1',
        terminalName: 'Terminal 1 (Central Rotunda & Satellites 1–7)',
        terminalNameFr: 'Aérogare 1 (Rotonde centrale et Satellites 1 à 7)',
        layoutType: 'SATELLITE',
        centerLat: 49.0138,
        centerLng: 2.5425,
        isFreePreview: false,
        airsideNote: 'Iconic circular central building connects under the tarmac via moving walkways to Satellites 1–7 (with merged Central Junction Boarding Hall for Gates 10–38).',
        airsideNoteFr: 'Le bâtiment circulaire central est relié sous les pistes par tapis roulants aux satellites 1–7 (nouvelle salle centrale portes 10–38).',
        securityCheckpointLabel: 'Terminal 1 Central Departures Security',
        securityCheckpointLabelFr: 'Contrôle de sûreté central Aérogare 1',
        gateZones: [
          { id: 't1-rotunda', label: 'Central Rotunda & Junction (10–38)', labelFr: 'Rotonde centrale et jonction (10–38)', gateRange: '10–38', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 49.0138, lng: 2.5425 },
          { id: 't1-sat-north', label: 'North Satellites (Gates 40–58)', labelFr: 'Satellites Nord (Portes 40–58)', gateRange: '40–58', xPercent: 56, yPercent: 32, widthPercent: 22, lat: 49.0154, lng: 2.5422 },
          { id: 't1-sat-south', label: 'South Satellites (Gates 60–78)', labelFr: 'Satellites Sud (Portes 60–78)', gateRange: '60–78', xPercent: 78, yPercent: 64, widthPercent: 22, lat: 49.0124, lng: 2.5418 }
        ],
        amenities: [
          {
            id: 'cdg1-w1', category: 'WATER', name: 'Fontaines d’eau potable — T1 Jonction & Satellites', nameFr: 'Fontaines d’eau potable — T1 Jonction et Satellites',
            zoneId: 't1-rotunda', zoneLabel: 'Central Junction Hall & satellite gates', zoneLabelFr: 'Salle de jonction centrale et satellites',
            locationDescription: 'Filtered drinking water & bottle fill fountains post-security.',
            locationDescriptionFr: 'Fontaines d’eau filtrée gratuites après la sûreté.',
            isColdFiltered: true, xPercent: 28, yPercent: 36
          },
          {
            id: 'cdg1-r1', category: 'RESTROOM', name: 'Sanitaires PMR & Nurserie — T1', nameFr: 'Toilettes PMR et Nurserie — T1',
            zoneId: 't1-sat-north', zoneLabel: 'Central Hall & each satellite core', zoneLabelFr: 'Hall central et cœur de chaque satellite',
            locationDescription: 'PRM-accessible restrooms and baby changing facilities.',
            locationDescriptionFr: 'Sanitaires accessibles PMR et espaces soins bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 56, yPercent: 42
          },
          {
            id: 'cdg1-p1', category: 'POWER', name: 'Bornes de recharge UE / USB — T1', nameFr: 'Bornes de recharge UE / USB — T1',
            zoneId: 't1-rotunda', zoneLabel: 'Junction Hall & gate lounges', zoneLabelFr: 'Salle de jonction et salles d’embarquement',
            locationDescription: '230V Europlugs and USB ports integrated into gate seating.',
            locationDescriptionFr: 'Prises européennes 230 V et ports USB aux sièges.',
            xPercent: 26, yPercent: 60
          },
          {
            id: 'cdg1-lg1', category: 'LOUNGE', name: 'Star Alliance Lounge & Extime Lounge — T1', nameFr: 'Salon Star Alliance et Salon Extime — T1',
            zoneId: 't1-rotunda', zoneLabel: 'Central Junction upper level (Star Alliance / Extime)', zoneLabelFr: 'Niveau supérieur jonction centrale T1',
            locationDescription: 'Renovated Star Alliance flagship lounge plus Extime Lounge past passport control.',
            locationDescriptionFr: 'Grand salon Star Alliance rénové et salon Extime après le contrôle des passeports.',
            xPercent: 22, yPercent: 32
          },
          {
            id: 'cdg1-fc1', category: 'FOOD_COFFEE', name: 'Extime Duty Free Dining, Pret & Paul — T1', nameFr: 'Restauration Extime, Pret et Paul — T1',
            zoneId: 't1-rotunda', zoneLabel: 'Central Junction Dining Hall', zoneLabelFr: 'Aire de restauration jonction centrale T1',
            locationDescription: 'French bakeries, casual cafés, and quick-bite kiosks serving all satellites.',
            locationDescriptionFr: 'Boulangeries françaises, cafés et comptoirs rapides.',
            xPercent: 30, yPercent: 52
          },
          {
            id: 'cdg1-ph1', category: 'PHARMACY', name: 'Pharmacie T1 — Niveau Public / Boutique', nameFr: 'Pharmacie T1 — Zone Boutiques',
            zoneId: 't1-rotunda', zoneLabel: 'Rotunda Level 2 Shopping Gallery', zoneLabelFr: 'Galerie marchande Rotonde Niveau 2',
            locationDescription: 'Full travel pharmacy before entering satellite boarding tunnels.',
            locationDescriptionFr: 'Pharmacie complète avant les tunnels vers les satellites.',
            xPercent: 18, yPercent: 44
          },
          {
            id: 'cdg1-atm1', category: 'ATM_CURRENCY', name: 'Travelex & Guichets Euro — T1', nameFr: 'Travelex et Guichets Euro — T1',
            zoneId: 't1-rotunda', zoneLabel: 'Rotunda Departures & Arrivals halls', zoneLabelFr: 'Halls Départs et Arrivées Rotonde',
            locationDescription: 'EUR ATMs and multi-currency exchange counters.',
            locationDescriptionFr: 'Guichets automatiques en euros et comptoirs de change.',
            xPercent: 20, yPercent: 54
          },
          {
            id: 'cdg1-ex1', category: 'EXITS_GROUND', name: 'CDGVAL Free Shuttle to RER B & TGV — T1', nameFr: 'Navette gratuite CDGVAL vers RER B et TGV — T1',
            zoneId: 't1-rotunda', zoneLabel: 'Ground Level CDGVAL Terminal 1 Station', zoneLabelFr: 'Station CDGVAL Terminal 1 rez-de-chaussée',
            locationDescription: 'Free 24h CDGVAL automated shuttle connecting T1 to T3/RER B and Terminal 2 TGV.',
            locationDescriptionFr: 'Navette automatique gratuite CDGVAL reliant T1 au RER B et à la gare TGV T2.',
            xPercent: 14, yPercent: 60
          }
        ]
      }
    ]
  },
  {
    code: 'AMS',
    city: 'Amsterdam',
    cityFr: 'Amsterdam',
    country: 'Netherlands',
    countryFr: 'Pays-Bas',
    airportName: 'Amsterdam Airport Schiphol',
    airportNameFr: 'Aéroport d’Amsterdam-Schiphol',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['amsterdam', 'schiphol', 'ams'],
    terminals: [
      {
        id: 'ams-main',
        slug: 'amsterdam-schiphol-terminal',
        terminalName: 'Main Terminal (Concourses D–G)',
        terminalNameFr: 'Aérogare principale (Halls D à G)',
        layoutType: 'Y_HUB',
        centerLat: 52.3105,
        centerLng: 4.7683,
        airsideNote: 'Single interconnected terminal roof; Concourses D–G serve predominantly non-Schengen/long-haul flights via Lounge 2 & Lounge 3.',
        airsideNoteFr: 'Aérogare unique interconnectée; les ailes D à G desservent principalement les vols hors Schengen via les salons 2 et 3.',
        securityCheckpointLabel: 'Departures 2 & 3 Central Security Filter',
        securityCheckpointLabelFr: 'Contrôle sûreté central Départs 2 et 3',
        gateZones: [
          { id: 'wing-d', label: 'Wing D (D1–D87)', labelFr: 'Aile D (D1–D87)', gateRange: 'D1–D87', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 52.3121, lng: 4.7634 },
          { id: 'wing-ef', label: 'Wings E & F (E1–F9)', labelFr: 'Ailes E et F (E1–F9)', gateRange: 'E1–F9', xPercent: 52, yPercent: 34, widthPercent: 24, lat: 52.3108, lng: 4.7695 },
          { id: 'wing-g', label: 'Wing G (G1–G9)', labelFr: 'Aile G (G1–G9)', gateRange: 'G1–G9', xPercent: 80, yPercent: 56, widthPercent: 20, lat: 52.3078, lng: 4.7720 }
        ],
        amenities: [
          {
            id: 'ams-w1', category: 'WATER', name: 'Water Tap Point — Lounge 2 / Wing E Base', nameFr: 'Point d’eau potable — Salon 2 / Base aile E',
            zoneId: 'wing-ef', zoneLabel: 'Near Wing E entrance & Lounge 2', zoneLabelFr: 'Entrée de l’aile E / Salon 2',
            locationDescription: 'Schiphol tap-water refill station (clean Dutch drinking water).',
            locationDescriptionFr: 'Fontaine d’eau potable gratuite Schiphol pour gourdes.',
            isColdFiltered: true, xPercent: 52, yPercent: 28,
            distancesFromZones: { 'wing-d': 185, 'wing-ef': 45, 'wing-g': 210 }
          },
          {
            id: 'ams-w2', category: 'WATER', name: 'Water Tap Point — Wing D Mid', nameFr: 'Point d’eau — Milieu aile D',
            zoneId: 'wing-d', zoneLabel: 'Near Gate D24 corridor', zoneLabelFr: 'Près du couloir porte D24',
            locationDescription: 'Bottle refill tap next to central Wing D restrooms.',
            locationDescriptionFr: 'Point d’eau à côté des toilettes centrales de l’aile D.',
            isColdFiltered: true, xPercent: 24, yPercent: 36,
            distancesFromZones: { 'wing-d': 50, 'wing-ef': 195, 'wing-g': 360 }
          },
          {
            id: 'ams-r1', category: 'RESTROOM', name: 'Accessible & Baby Care — Lounge 2 / Wing D', nameFr: 'Toilettes accessibles et espace bébé — Salon 2 / D',
            zoneId: 'wing-d', zoneLabel: 'Base of Wing D near D12', zoneLabelFr: 'Début de l’aile D près de D12',
            locationDescription: 'PRM restrooms and dedicated Baby Care Lounge signage nearby.',
            locationDescriptionFr: 'Toilettes PMR accessibles et espace soins bébé à proximité.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 60,
            distancesFromZones: { 'wing-d': 45, 'wing-ef': 165, 'wing-g': 340 }
          },
          {
            id: 'ams-r2', category: 'RESTROOM', name: 'Wing G Restrooms — G4', nameFr: 'Toilettes aile G — Porte G4',
            zoneId: 'wing-g', zoneLabel: 'Near Gate G4 corridor', zoneLabelFr: 'Près du couloir porte G4',
            locationDescription: 'Accessible toilets and changing tables for widebody gates.',
            locationDescriptionFr: 'Toilettes accessibles et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 66,
            distancesFromZones: { 'wing-d': 350, 'wing-ef': 215, 'wing-g': 40 }
          },
          {
            id: 'ams-p1', category: 'POWER', name: 'Workstations & Power Seating — Wings E/F', nameFr: 'Bureaux et prises — Ailes E/F',
            zoneId: 'wing-ef', zoneLabel: 'Lounge 2 & Gate E4–E8 tables', zoneLabelFr: 'Tables Salon 2 et portes E4–E8',
            locationDescription: 'Type F Europlug 230V outlets and USB ports along seating desks.',
            locationDescriptionFr: 'Prises européennes 230 V type F et ports USB sur les tables.',
            xPercent: 56, yPercent: 46,
            distancesFromZones: { 'wing-d': 180, 'wing-ef': 35, 'wing-g': 195 }
          },
          {
            id: 'ams-lg1', category: 'LOUNGE', name: 'KLM Crown Lounge 52 & Aspire Lounge — Lounge 2', nameFr: 'Salons KLM Crown 52 et Aspire — Lounge 2',
            zoneId: 'wing-ef', zoneLabel: 'Between Wings E & F (Crown Lounge 52)', zoneLabelFr: 'Entre les ailes E et F (Crown Lounge 52)',
            locationDescription: 'Flagship KLM Non-Schengen Crown Lounge 52 plus Aspire Lounge 41.',
            locationDescriptionFr: 'Grand salon KLM Crown 52 hors Schengen et salon Aspire 41.',
            xPercent: 58, yPercent: 32
          },
          {
            id: 'ams-fc1', category: 'FOOD_COFFEE', name: 'Dutch Bar & Kitchen, McDonald’s & Starbucks — Lounge 2/3', nameFr: 'Dutch Bar & Kitchen, cafés et restauration rapide — Lounge 2/3',
            zoneId: 'wing-ef', zoneLabel: 'Holland Boulevard & Lounge 2 plaza', zoneLabelFr: 'Holland Boulevard et place Lounge 2',
            locationDescription: '24/7 grab-and-go cafés, Starbucks, Heineken Bar, and Dutch sit-down eateries.',
            locationDescriptionFr: 'Cafés ouverts en continu, restaurants néerlandais et comptoirs rapides.',
            xPercent: 48, yPercent: 40
          },
          {
            id: 'ams-ph1', category: 'PHARMACY', name: 'Schiphol Airport Pharmacy / Etos — Lounge 2 & Plaza', nameFr: 'Pharmacie Etos / Schiphol — Lounge 2 et Plaza',
            zoneId: 'wing-d', zoneLabel: 'Holland Boulevard & landside Schiphol Plaza', zoneLabelFr: 'Holland Boulevard et Schiphol Plaza',
            locationDescription: 'Etos drugstores airside and main Airport Pharmacy at Schiphol Plaza.',
            locationDescriptionFr: 'Parapharmacies Etos côté piste et pharmacie officielle à Schiphol Plaza.',
            xPercent: 28, yPercent: 52
          },
          {
            id: 'ams-nu1', category: 'NURSING', name: 'Schiphol Baby Care Lounge — Holland Boulevard', nameFr: 'Salon Soins Bébé Schiphol — Holland Boulevard',
            zoneId: 'wing-ef', zoneLabel: 'Holland Boulevard (between Lounge 2 & 3)', zoneLabelFr: 'Holland Boulevard (entre Lounge 2 et 3)',
            locationDescription: 'Free family lounge with private feeding booths, cribs, and bottle warmers.',
            locationDescriptionFr: 'Espace famille gratuit avec cabines d’allaitement, berceaux et chauffe-biberons.',
            xPercent: 60, yPercent: 42
          },
          {
            id: 'ams-pr1', category: 'PRAYER', name: 'Silence Centre & Meditation Room — Lounge 2', nameFr: 'Centre de silence et prière — Lounge 2',
            zoneId: 'wing-ef', zoneLabel: 'Holland Boulevard upper floor', zoneLabelFr: 'Étage supérieur Holland Boulevard',
            locationDescription: '24h quiet meditation and multi-faith prayer sanctuary.',
            locationDescriptionFr: 'Sanctuaire calme de méditation et prière multiconfessionnelle 24 h/24.',
            xPercent: 46, yPercent: 26
          },
          {
            id: 'ams-kp1', category: 'KIDS_PLAY', name: 'Children’s Forest Play Area & Rijksmuseum Corner', nameFr: 'Aire de jeux Children’s Forest et coin famille',
            zoneId: 'wing-ef', zoneLabel: 'Holland Boulevard central gallery', zoneLabelFr: 'Galerie centrale Holland Boulevard',
            locationDescription: 'Indoor play zone adjacent to the free Rijksmuseum Schiphol gallery and Airport Library.',
            locationDescriptionFr: 'Zone de jeux intérieure près de la galerie gratuite du Rijksmuseum et de la bibliothèque.',
            xPercent: 50, yPercent: 50
          },
          {
            id: 'ams-atm1', category: 'ATM_CURRENCY', name: 'ABN AMRO ATMs & GWK Travelex — Lounge 2', nameFr: 'Guichets ABN AMRO et change GWK Travelex',
            zoneId: 'wing-d', zoneLabel: 'Lounge 2 plaza & Wing D/E crossroads', zoneLabelFr: 'Place Lounge 2 et carrefour D/E',
            locationDescription: 'EUR cash machines and GWK Travelex currency counters.',
            locationDescriptionFr: 'Distributeurs d’euros et comptoirs de change GWK Travelex.',
            xPercent: 30, yPercent: 44
          },
          {
            id: 'ams-inf1', category: 'INFO_TRANSIT', name: 'Transfer Desks & Self-Service Kiosks — Wings D/E', nameFr: 'Comptoirs Correspondances — Ailes D/E',
            zoneId: 'wing-d', zoneLabel: 'Transfer Desk T4/T5 between Lounge 1 & 2', zoneLabelFr: 'Comptoirs correspondances entre Lounge 1 et 2',
            locationDescription: 'KLM/SkyTeam transfer kiosks and Schengen passport-control queuing guidance.',
            locationDescriptionFr: 'Bornes de correspondance KLM/SkyTeam et orientation Schengen.',
            xPercent: 26, yPercent: 48
          },
          {
            id: 'ams-bag1', category: 'BAGGAGE', name: 'Schiphol Baggage Lockers & Basement Storage', nameFr: 'Consignes automatiques et dépôt bagages Schiphol',
            zoneId: 'wing-d', zoneLabel: 'Airside Holland Boulevard lockers & Landside Basement Arrivals 1–2', zoneLabelFr: 'Casiers Holland Boulevard et sous-sol Arrivées 1–2',
            locationDescription: 'Short-term airside baggage lockers on Holland Boulevard plus 7-day depot landside.',
            locationDescriptionFr: 'Casiers côté piste sur Holland Boulevard et consigne longue durée aux Arrivées.',
            xPercent: 16, yPercent: 42
          },
          {
            id: 'ams-ex1', category: 'EXITS_GROUND', name: 'Schiphol Airport NS Train Station (Under Plaza)', nameFr: 'Gare ferroviaire NS Schiphol (sous Schiphol Plaza)',
            zoneId: 'wing-d', zoneLabel: 'Directly beneath Schiphol Plaza Arrivals Hall', zoneLabelFr: 'Directement sous le hall Schiphol Plaza',
            locationDescription: '15-minute NS trains to Amsterdam Centraal plus Thalys/Eurostar connections.',
            locationDescriptionFr: 'Trains NS directs en 15 min vers Amsterdam-Centraal et liaisons Eurostar.',
            xPercent: 14, yPercent: 60
          }
        ]
      }
    ]
  },
  {
    code: 'FRA',
    city: 'Frankfurt',
    cityFr: 'Francfort',
    country: 'Germany',
    countryFr: 'Allemagne',
    airportName: 'Frankfurt Airport',
    airportNameFr: 'Aéroport de Francfort-sur-le-Main',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['frankfurt', 'francfort', 'fra'],
    terminals: [
      {
        id: 'fra-t1',
        slug: 'frankfurt-terminal-1',
        terminalName: 'Terminal 1 (Concourses A, B & Z)',
        terminalNameFr: 'Aérogare 1 (Halls A, B et Z)',
        layoutType: 'DUAL_WING',
        centerLat: 50.0493,
        centerLng: 8.5706,
        airsideNote: 'Concourse Z sits directly above Schengen Concourse A; Skyline APM connects Concourse A/Z with Concourse B.',
        airsideNoteFr: 'Le hall Z (hors Schengen) surplombe le hall A (Schengen); la navette Skyline relie A/Z au hall B.',
        securityCheckpointLabel: 'Terminal 1 Security Lanes (A, B & Z)',
        securityCheckpointLabelFr: 'Contrôles de sûreté Aérogare 1 (A, B et Z)',
        gateZones: [
          { id: 'concourse-a', label: 'Concourse A (A1–A69)', labelFr: 'Hall A Schengen (A1–A69)', gateRange: 'A1–A69', xPercent: 22, yPercent: 46, widthPercent: 22, lat: 50.0487, lng: 8.5675 },
          { id: 'concourse-z', label: 'Concourse Z Non-Schengen (Z11–Z69)', labelFr: 'Hall Z Hors-Schengen (Z11–Z69)', gateRange: 'Z11–Z69', xPercent: 50, yPercent: 32, widthPercent: 24, lat: 50.0493, lng: 8.5698 },
          { id: 'concourse-b', label: 'Concourse B (B1–B63)', labelFr: 'Hall B (B1–B63)', gateRange: 'B1–B63', xPercent: 78, yPercent: 54, widthPercent: 20, lat: 50.0504, lng: 8.5750 }
        ],
        amenities: [
          {
            id: 'fra-w1', category: 'WATER', name: 'Trinkwasserbrunnen — Concourse Z20 / A20', nameFr: 'Fontaine d’eau potable — Halls Z20 / A20',
            zoneId: 'concourse-z', zoneLabel: 'Near Gate Z20 & Gate A20 plaza', zoneLabelFr: 'Près des portes Z20 et A20',
            locationDescription: 'Official Frankfurt Airport free drinking water refill fountain.',
            locationDescriptionFr: 'Fontaine d’eau potable gratuite officielle de l’aéroport de Francfort.',
            isColdFiltered: true, xPercent: 50, yPercent: 26,
            distancesFromZones: { 'concourse-a': 135, 'concourse-z': 45, 'concourse-b': 310 }
          },
          {
            id: 'fra-w2', category: 'WATER', name: 'Water Fountain — Concourse B Central (B24)', nameFr: 'Fontaine d’eau — Hall B Centre (B24)',
            zoneId: 'concourse-b', zoneLabel: 'Near Gate B24 plaza', zoneLabelFr: 'Près de la place porte B24',
            locationDescription: 'Drinking water dispenser near central Concourse B restrooms.',
            locationDescriptionFr: 'Point d’eau près des toilettes centrales du hall B.',
            isColdFiltered: true, xPercent: 78, yPercent: 42,
            distancesFromZones: { 'concourse-a': 350, 'concourse-z': 295, 'concourse-b': 45 }
          },
          {
            id: 'fra-r1', category: 'RESTROOM', name: 'Accessible & Family Restrooms — Concourse A', nameFr: 'Toilettes accessibles et familiales — Hall A',
            zoneId: 'concourse-a', zoneLabel: 'Near Gate A18 corridor', zoneLabelFr: 'Près du couloir porte A18',
            locationDescription: 'Barrier-free WC and baby changing room.',
            locationDescriptionFr: 'Toilettes sans obstacle et espace à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 60,
            distancesFromZones: { 'concourse-a': 40, 'concourse-z': 140, 'concourse-b': 345 }
          },
          {
            id: 'fra-r2', category: 'RESTROOM', name: 'Accessible Restrooms — Concourse B26', nameFr: 'Toilettes accessibles — Hall B26',
            zoneId: 'concourse-b', zoneLabel: 'Near Gate B26 corridor', zoneLabelFr: 'Près du couloir porte B26',
            locationDescription: 'Barrier-free WC with family care facilities.',
            locationDescriptionFr: 'Toilettes sans obstacle avec cabine familiale.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 68,
            distancesFromZones: { 'concourse-a': 360, 'concourse-z': 310, 'concourse-b': 45 }
          },
          {
            id: 'fra-p1', category: 'POWER', name: 'Workbenches & Schuko / USB Seating — Z & A', nameFr: 'Tables de travail prises UE / USB — Z et A',
            zoneId: 'concourse-z', zoneLabel: 'Gates Z15–Z25 lounge bays', zoneLabelFr: 'Zones d’attente portes Z15–Z25',
            locationDescription: '230V Type F Schuko sockets and USB ports built into work counters.',
            locationDescriptionFr: 'Prises 230 V type F et ports USB intégrés aux comptoirs.',
            xPercent: 54, yPercent: 44,
            distancesFromZones: { 'concourse-a': 130, 'concourse-z': 35, 'concourse-b': 295 }
          },
          {
            id: 'fra-lg1', category: 'LOUNGE', name: 'Lufthansa Senator, Business & Maple Leaf Lounges — A/B/Z', nameFr: 'Salons Lufthansa Senator, Business et Air Canada — A/B/Z',
            zoneId: 'concourse-z', zoneLabel: 'Near Gates Z11/Z50, A13/A26 & Concourse B20/B43', zoneLabelFr: 'Près portes Z11/Z50, A13/A26 et Hall B',
            locationDescription: 'Lufthansa lounges across all 3 concourses plus Air Canada Maple Leaf Lounge in Concourse B Non-Schengen.',
            locationDescriptionFr: 'Salons Lufthansa dans les trois halls et salon Air Canada Maple Leaf en zone B.',
            xPercent: 48, yPercent: 38
          },
          {
            id: 'fra-fc1', category: 'FOOD_COFFEE', name: 'Kamps Bakery, Hausmann’s & Quick Dining — A/B/Z', nameFr: 'Boulangeries Kamps, brasseries et cafés — A/B/Z',
            zoneId: 'concourse-a', zoneLabel: 'A15/Z15 central Marketplaces & Concourse B', zoneLabelFr: 'Places centrales A15/Z15 et Hall B',
            locationDescription: 'German pretzel bakeries, espresso bars, sit-down biergartens, and grab-and-go markets.',
            locationDescriptionFr: 'Boulangeries allemandes, bars à café et restauration rapide ou assise.',
            xPercent: 28, yPercent: 44
          },
          {
            id: 'fra-ph1', category: 'PHARMACY', name: 'Metropolitan Pharmacy — Terminal 1 (A & B)', nameFr: 'Pharmacie Metropolitan — Aérogare 1 (A et B)',
            zoneId: 'concourse-b', zoneLabel: 'Concourse B Departures & Concourse A/Z airside plaza', zoneLabelFr: 'Hall B et place centrale A/Z',
            locationDescription: 'Full German airport pharmacy with prescription & OTC medicines open daily.',
            locationDescriptionFr: 'Pharmacie d’aéroport complète avec médicaments avec et sans ordonnance.',
            xPercent: 74, yPercent: 50
          },
          {
            id: 'fra-nu1', category: 'NURSING', name: 'Baby Changing & Nursing Rooms — A, B & Z', nameFr: 'Salles soins bébé et allaitement — A, B et Z',
            zoneId: 'concourse-a', zoneLabel: 'Adjacent to main restrooms near A16, Z20 & B24', zoneLabelFr: 'Près des toilettes centrales A16, Z20 et B24',
            locationDescription: 'Private infant feeding & changing cabins with warm-water sinks.',
            locationDescriptionFr: 'Cabines privées pour soins et allaitement.',
            xPercent: 24, yPercent: 56
          },
          {
            id: 'fra-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Rooms — T1 Concourses B & Z', nameFr: 'Salles de prière multiconfessionnelles — T1 B et Z',
            zoneId: 'concourse-b', zoneLabel: 'Near Gate B42 Non-Schengen & Concourse Z gallery', zoneLabelFr: 'Près porte B42 hors Schengen et galerie Z',
            locationDescription: 'Dedicated Christian, Jewish, Muslim & silent meditation chapels across Terminal 1.',
            locationDescriptionFr: 'Espaces multiconfessionnels et salles de prière silencieux.',
            xPercent: 82, yPercent: 48
          },
          {
            id: 'fra-kp1', category: 'KIDS_PLAY', name: 'Fraport Children’s Play Areas — Gates A50, Z50 & B22', nameFr: 'Aires de jeux Fraport — Portes A50, Z50 et B22',
            zoneId: 'concourse-z', zoneLabel: 'Near Gates Z24 / Z52 & A50', zoneLabelFr: 'Près des portes Z24 / Z52 et A50',
            locationDescription: 'Free climbing and aviation play corners positioned along major long-haul gates.',
            locationDescriptionFr: 'Aires de jeux gratuites à proximité des portes long-courriers.',
            xPercent: 56, yPercent: 28
          },
          {
            id: 'fra-sm1', category: 'SMOKING', name: 'Camel / Airside Smoking Lounges — A, B & Z', nameFr: 'Cabines fumeurs ventilées — Halls A, B et Z',
            zoneId: 'concourse-z', zoneLabel: 'Near Gates Z15, A18 & B25', zoneLabelFr: 'Près des portes Z15, A18 et B25',
            locationDescription: 'Enclosed glass smoking lounges inside post-security concourses.',
            locationDescriptionFr: 'Espaces fumeurs vitrés et ventilés dans chaque hall.',
            xPercent: 44, yPercent: 32
          },
          {
            id: 'fra-atm1', category: 'ATM_CURRENCY', name: 'ReiseBank & Deutsche Bank ATMs — T1', nameFr: 'ReiseBank et guichets EUR — T1',
            zoneId: 'concourse-a', zoneLabel: 'Departures Halls A/B & Airside Transit plazas', zoneLabelFr: 'Halls Départs A/B et places de correspondance',
            locationDescription: 'EUR ATMs and ReiseBank foreign exchange desks.',
            locationDescriptionFr: 'Distributeurs d’euros et comptoirs de change ReiseBank.',
            xPercent: 26, yPercent: 36
          },
          {
            id: 'fra-inf1', category: 'INFO_TRANSIT', name: 'Fraport Info & Lufthansa Service Center — T1', nameFr: 'Comptoirs Info Fraport et Service Lufthansa — T1',
            zoneId: 'concourse-z', zoneLabel: 'Central Transfer Hall Z/A & SkyLine Station B', zoneLabelFr: 'Hall correspondances Z/A et station SkyLine B',
            locationDescription: 'Connection assistance desks and automated SkyLine inter-terminal train signage.',
            locationDescriptionFr: 'Assistance correspondances et accès au train SkyLine.',
            xPercent: 52, yPercent: 52
          },
          {
            id: 'fra-bag1', category: 'BAGGAGE', name: 'T1 Left Luggage & Baggage Storage', nameFr: 'Consigne bagages Aérogare 1',
            zoneId: 'concourse-a', zoneLabel: 'Concourse B Arrivals Level 1 & Concourse A/C link', zoneLabelFr: 'Arrivées Hall B Niveau 1 et liaison A/C',
            locationDescription: '24-hour attended baggage storage and oversize claim counters.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24 et réclamation hors format.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'fra-ex1', category: 'EXITS_GROUND', name: 'Frankfurt Airport Regional (S-Bahn) & Fernbahnhof ICE', nameFr: 'Gares S-Bahn et Fernbahnhof TGV/ICE de Francfort',
            zoneId: 'concourse-a', zoneLabel: 'Pedestrian bridge across autobahn from T1 Arrivals', zoneLabelFr: 'Passerelle piétonne depuis les Arrivées T1',
            locationDescription: 'Direct S-Bahn S8/S9 to Frankfurt Hauptbahnhof plus high-speed ICE rail across Germany.',
            locationDescriptionFr: 'Train S-Bahn vers le centre de Francfort et gare ICE longue distance.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'MAD',
    city: 'Madrid',
    cityFr: 'Madrid',
    country: 'Spain',
    countryFr: 'Espagne',
    airportName: 'Adolfo Suárez Madrid–Barajas Airport',
    airportNameFr: 'Aéroport Adolfo-Suárez de Madrid-Barajas',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['madrid', 'barajas', 'mad'],
    terminals: [
      {
        id: 'mad-t4',
        slug: 'madrid-barajas-terminal-4',
        terminalName: 'Terminal 4 (Main T4 H/J/K & Satellite T4S M/R/S/U)',
        terminalNameFr: 'Aérogare 4 (Principal H/J/K et Satellite T4S M/R/S/U)',
        layoutType: 'SATELLITE',
        centerLat: 40.4918,
        centerLng: -3.5934,
        airsideNote: 'Main Terminal 4 (Gates H/J/K) connects via automated underground APM train (approx. 3–4 min ride) to Non-Schengen Satellite T4S.',
        airsideNoteFr: 'Le bâtiment T4 (portes H/J/K) est relié par métro souterrain automatique au satellite hors Schengen T4S.',
        securityCheckpointLabel: 'Terminal 4 Departures Security Hall',
        securityCheckpointLabelFr: 'Contrôle de sûreté Départs Aérogare 4',
        gateZones: [
          { id: 't4-h', label: 'T4 North (Gates H)', labelFr: 'T4 Nord (Portes H)', gateRange: 'H1–H35', xPercent: 22, yPercent: 32, widthPercent: 22, lat: 40.4951, lng: -3.5944 },
          { id: 't4-jk', label: 'T4 Center & South (Gates J/K)', labelFr: 'T4 Centre et Sud (Portes J/K)', gateRange: 'J40–K98', xPercent: 22, yPercent: 66, widthPercent: 24, lat: 40.4892, lng: -3.5938 },
          { id: 't4s-sat', label: 'Satellite T4S (Gates M/R/S/U)', labelFr: 'Satellite T4S (Portes M/R/S/U)', gateRange: 'R1–U74', xPercent: 74, yPercent: 48, widthPercent: 26, lat: 40.4914, lng: -3.5818 }
        ],
        amenities: [
          {
            id: 'mad-w1', category: 'WATER', name: 'Fuente de Agua — T4 Central (J40–J55)', nameFr: 'Fontaine d’eau — T4 Centre (J40–J55)',
            zoneId: 't4-jk', zoneLabel: 'Near Gate J46 corridor', zoneLabelFr: 'Près du couloir porte J46',
            locationDescription: 'Free drinking water & bottle refill fountain in Main T4.',
            locationDescriptionFr: 'Fontaine d’eau potable gratuite dans le bâtiment principal T4.',
            isColdFiltered: true, xPercent: 26, yPercent: 56,
            distancesFromZones: { 't4-h': 160, 't4-jk': 45, 't4s-sat': 480 }
          },
          {
            id: 'mad-w2', category: 'WATER', name: 'Fuente de Agua — Satellite T4S Central', nameFr: 'Fontaine d’eau — Satellite T4S Centre',
            zoneId: 't4s-sat', zoneLabel: 'Near Gate S15 / APM central plaza', zoneLabelFr: 'Près de la porte S15 / place APM',
            locationDescription: 'Filtered bottle filler beside the T4S central washrooms.',
            locationDescriptionFr: 'Fontaine d’eau filtrée près des sanitaires centraux de T4S.',
            isColdFiltered: true, xPercent: 72, yPercent: 36,
            distancesFromZones: { 't4-h': 490, 't4-jk': 475, 't4s-sat': 50 }
          },
          {
            id: 'mad-r1', category: 'RESTROOM', name: 'Aseos Accesibles y Familiares — T4 Gates H', nameFr: 'Toilettes accessibles et familiales — T4 Portes H',
            zoneId: 't4-h', zoneLabel: 'Near Gate H16', zoneLabelFr: 'Près de la porte H16',
            locationDescription: 'PRM-accessible restrooms and baby changing suite.',
            locationDescriptionFr: 'Sanitaires accessibles PMR et table à langer familiale.',
            isAccessible: true, hasBabyChanging: true, xPercent: 20, yPercent: 40,
            distancesFromZones: { 't4-h': 40, 't4-jk': 170, 't4s-sat': 510 }
          },
          {
            id: 'mad-r2', category: 'RESTROOM', name: 'Aseos Accesibles — Satellite T4S (S/R)', nameFr: 'Toilettes accessibles — Satellite T4S (S/R)',
            zoneId: 't4s-sat', zoneLabel: 'Near Gate S22 concourse', zoneLabelFr: 'Près de la porte S22',
            locationDescription: 'Accessible restrooms and family room for long-haul departures.',
            locationDescriptionFr: 'Sanitaires accessibles et salle familiale long-courrier.',
            isAccessible: true, hasBabyChanging: true, xPercent: 76, yPercent: 62,
            distancesFromZones: { 't4-h': 520, 't4-jk': 505, 't4s-sat': 45 }
          },
          {
            id: 'mad-p1', category: 'POWER', name: 'Puntos de Recarga — T4 & T4S Lounges', nameFr: 'Bornes de recharge — T4 et T4S',
            zoneId: 't4s-sat', zoneLabel: 'Gates S12–S28 central seating', zoneLabelFr: 'Zone d’attente portes S12–S28',
            locationDescription: 'Europlug 230V and USB charging pillars across gate lounges.',
            locationDescriptionFr: 'Colonnes avec prises 230 V européennes et ports USB.',
            xPercent: 78, yPercent: 48,
            distancesFromZones: { 't4-h': 500, 't4-jk': 490, 't4s-sat': 35 }
          },
          {
            id: 'mad-lg1', category: 'LOUNGE', name: 'Iberia Dalí (T4), Velázquez (T4S) & Aena Plaza Mayor', nameFr: 'Salons Iberia Dalí (T4), Velázquez (T4S) et Plaza Mayor',
            zoneId: 't4s-sat', zoneLabel: 'T4S Duty-Free Central Plaza & T4 Main Floor 1', zoneLabelFr: 'Place centrale T4S et T4 niveau 1',
            locationDescription: 'Iberia Premium Lounge Velázquez in T4S plus Dalí and Aena lounges in Main T4.',
            locationDescriptionFr: 'Salons Iberia Velázquez (T4S) et Dalí (T4), plus salons Aena.',
            xPercent: 70, yPercent: 44
          },
          {
            id: 'mad-fc1', category: 'FOOD_COFFEE', name: 'Enrique Tomás Tapas, Starbucks & VIPS — T4 & T4S', nameFr: 'Tapas Enrique Tomás, Starbucks et cafés — T4 et T4S',
            zoneId: 't4-jk', zoneLabel: 'T4 Main Retail spine & T4S central square', zoneLabelFr: 'Galerie centrale T4 et place T4S',
            locationDescription: 'Spanish jamón tapas bars, bakeries, burger counters, and 24h cafés.',
            locationDescriptionFr: 'Bars à tapas espagnols, boulangeries et cafés ouverts tard.',
            xPercent: 28, yPercent: 64
          },
          {
            id: 'mad-ph1', category: 'PHARMACY', name: 'Farmacia Terminal 4 (Airside & Landside)', nameFr: 'Pharmacie Aérogare 4 (après sûreté et hall public)',
            zoneId: 't4-h', zoneLabel: 'Main T4 Commercial Gallery & Arrivals Floor 0', zoneLabelFr: 'Galerie commerciale T4 et Arrivées niveau 0',
            locationDescription: 'Licensed Spanish pharmacy with travel remedies and skincare.',
            locationDescriptionFr: 'Pharmacie officielle pour médicaments et articles d’hygiène.',
            xPercent: 24, yPercent: 30
          },
          {
            id: 'mad-nu1', category: 'NURSING', name: 'Salas de Lactancia — T4 & T4S', nameFr: 'Salles d’allaitement — T4 et T4S',
            zoneId: 't4-jk', zoneLabel: 'Near Gate J42 & Satellite T4S S18', zoneLabelFr: 'Près porte J42 et T4S S18',
            locationDescription: 'Private nursing & baby changing suites inside both main and satellite buildings.',
            locationDescriptionFr: 'Cabines privées d’allaitement et de change bébé.',
            xPercent: 20, yPercent: 72
          },
          {
            id: 'mad-pr1', category: 'PRAYER', name: 'Oratorios y Mezquita — Terminal 4', nameFr: 'Espaces de prière multiconfessionnels — T4',
            zoneId: 't4-h', zoneLabel: 'Main T4 Mezzanine Level 2', zoneLabelFr: 'Mezzanine niveau 2 Aérogare 4',
            locationDescription: 'Multi-faith chapels and Muslim prayer space in Terminal 4.',
            locationDescriptionFr: 'Chapelle et salle de prière multiconfessionnelle dans T4.',
            xPercent: 18, yPercent: 26
          },
          {
            id: 'mad-kp1', category: 'KIDS_PLAY', name: 'Aena Kids Play Zones — T4 & T4S', nameFr: 'Aires de jeux Aena — T4 et T4S',
            zoneId: 't4s-sat', zoneLabel: 'Near Gates J52, H12 & T4S Gate S20', zoneLabelFr: 'Près des portes J52, H12 et T4S S20',
            locationDescription: 'Soft-floor children’s play corners adjacent to family waiting gates.',
            locationDescriptionFr: 'Espaces jeux enfants près des portes d’embarquement.',
            xPercent: 76, yPercent: 34
          },
          {
            id: 'mad-atm1', category: 'ATM_CURRENCY', name: 'Global Exchange & Euro ATMs — T4 & T4S', nameFr: 'Global Exchange et guichets Euro — T4 et T4S',
            zoneId: 't4-jk', zoneLabel: 'T4 Central Plaza & T4S Passport exit', zoneLabelFr: 'Place centrale T4 et sortie passeports T4S',
            locationDescription: 'EUR ATMs and Global Exchange foreign-currency booths.',
            locationDescriptionFr: 'Distributeurs d’euros et bureaux de change Global Exchange.',
            xPercent: 22, yPercent: 52
          },
          {
            id: 'mad-inf1', category: 'INFO_TRANSIT', name: 'Aena Info & APM Train to T4S', nameFr: 'Information Aena et train APM vers T4S',
            zoneId: 't4-jk', zoneLabel: 'T4 Central Escalator to Underground APM Train', zoneLabelFr: 'Accès central au train souterrain APM vers T4S',
            locationDescription: 'Clear signage for the 3-minute underground APM train connecting T4 to T4S.',
            locationDescriptionFr: 'Accès au métro automatique de 3 minutes reliant T4 et T4S.',
            xPercent: 44, yPercent: 48
          },
          {
            id: 'mad-bag1', category: 'BAGGAGE', name: 'Consigna / Left Luggage — T4 Floor 0 Arrivals', nameFr: 'Consigne bagages — Arrivées T4 Niveau 0',
            zoneId: 't4-jk', zoneLabel: 'Terminal 4 Arrivals Hall Level 0', zoneLabelFr: 'Hall des Arrivées T4 Niveau 0',
            locationDescription: '24-hour luggage storage counter plus arrivals baggage reclaim carousels.',
            locationDescriptionFr: 'Consigne bagages 24 h/24 et livraison des bagages.',
            xPercent: 14, yPercent: 60
          },
          {
            id: 'mad-ex1', category: 'EXITS_GROUND', name: 'Renfe Cercanías C1/C10 Rail & Metro Line 8 — T4', nameFr: 'Train Renfe Cercanías et Métro Ligne 8 — T4',
            zoneId: 't4-h', zoneLabel: 'Terminal 4 Basement Level -1 Transport Hub', zoneLabelFr: 'Sous-sol Niveau -1 Pôle transport T4',
            locationDescription: 'Direct Renfe train to Madrid Atocha/Chamartín and Metro Line 8 to Nuevos Ministerios.',
            locationDescriptionFr: 'Liaison directe Renfe vers Atocha/Chamartín et métro ligne 8.',
            xPercent: 14, yPercent: 34
          }
        ]
      }
    ]
  },
  {
    code: 'FCO',
    city: 'Rome',
    cityFr: 'Rome',
    country: 'Italy',
    countryFr: 'Italie',
    airportName: 'Rome Fiumicino Leonardo da Vinci Airport',
    airportNameFr: 'Aéroport de Rome-Fiumicino Léonard-de-Vinci',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['rome', 'fiumicino', 'fco', 'leonardo da vinci'],
    terminals: [
      {
        id: 'fco-t3',
        slug: 'rome-fiumicino-terminal-3',
        terminalName: 'Terminal 3 (Boarding Area E: E1–E8, E11–E24, E31–E44)',
        terminalNameFr: 'Aérogare 3 (Zone d’embarquement E : E1–E44)',
        layoutType: 'SATELLITE',
        centerLat: 41.7975,
        centerLng: 12.2538,
        airsideNote: 'Main Boarding Area E (E1–E24) connects airside via SkyBridge people mover to Satellite Gates E31–E44.',
        airsideNoteFr: 'La zone E1–E24 est reliée côté piste par le métro SkyBridge au satellite E31–E44.',
        securityCheckpointLabel: 'Terminal 3 Central Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté central et passeports Aérogare 3',
        gateZones: [
          { id: 'e-main', label: 'Area E Main (E1–E8)', labelFr: 'Zone E Principale (E1–E8)', gateRange: 'E1–E8', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 41.7976, lng: 12.2512 },
          { id: 'e-concourse', label: 'Area E Concourse (E11–E24)', labelFr: 'Aile E (E11–E24)', gateRange: 'E11–E24', xPercent: 52, yPercent: 48, widthPercent: 22, lat: 41.7975, lng: 12.2542 },
          { id: 'e-sat', label: 'Satellite E (E31–E44)', labelFr: 'Satellite E (E31–E44)', gateRange: 'E31–E44', xPercent: 82, yPercent: 48, widthPercent: 18, lat: 41.7971, lng: 12.2595 }
        ],
        amenities: [
          {
            id: 'fco-w1', category: 'WATER', name: 'Water Refill Fountain — Piazza Area E (E1–E8)', nameFr: 'Fontaine d’eau — Place Zone E (E1–E8)',
            zoneId: 'e-main', zoneLabel: 'Near Gate E3 & main shopping piazza', zoneLabelFr: 'Près de la porte E3',
            locationDescription: 'Public chilled drinking fountain & bottle refill post-passport control.',
            locationDescriptionFr: 'Fontaine publique gratuite après le contrôle des passeports.',
            isColdFiltered: true, xPercent: 24, yPercent: 34,
            distancesFromZones: { 'e-main': 45, 'e-concourse': 160, 'e-sat': 430 }
          },
          {
            id: 'fco-w2', category: 'WATER', name: 'Water Refill — Satellite E31–E44', nameFr: 'Fontaine d’eau — Satellite E31–E44',
            zoneId: 'e-sat', zoneLabel: 'Central corridor near Gate E36', zoneLabelFr: 'Couloir central près porte E36',
            locationDescription: 'Bottle refill station beside satellite restrooms.',
            locationDescriptionFr: 'Station de remplissage à côté des toilettes du satellite.',
            isColdFiltered: true, xPercent: 80, yPercent: 36,
            distancesFromZones: { 'e-main': 440, 'e-concourse': 290, 'e-sat': 45 }
          },
          {
            id: 'fco-r1', category: 'RESTROOM', name: 'Accessible & Family Restrooms — E11–E24', nameFr: 'Toilettes accessibles et familiales — E11–E24',
            zoneId: 'e-concourse', zoneLabel: 'Near Gate E16 corridor', zoneLabelFr: 'Près du couloir porte E16',
            locationDescription: 'PRM-accessible restrooms and baby nursery room.',
            locationDescriptionFr: 'Toilettes accessibles PMR et espace nurserie.',
            isAccessible: true, hasBabyChanging: true, xPercent: 52, yPercent: 62,
            distancesFromZones: { 'e-main': 155, 'e-concourse': 40, 'e-sat': 285 }
          },
          {
            id: 'fco-p1', category: 'POWER', name: 'Charging Workstations — Area E & Satellite', nameFr: 'Stations de recharge — Zone E et Satellite',
            zoneId: 'e-concourse', zoneLabel: 'Gates E12–E22 seating rows', zoneLabelFr: 'Rangées d’attente portes E12–E22',
            locationDescription: 'European 230V outlets and USB ports at window work counters.',
            locationDescriptionFr: 'Prises européennes 230 V et ports USB aux comptoirs.',
            xPercent: 56, yPercent: 36,
            distancesFromZones: { 'e-main': 150, 'e-concourse': 35, 'e-sat': 290 }
          },
          {
            id: 'fco-lg1', category: 'LOUNGE', name: 'ITA Airways Hangar, Plaza Premium & Primeclass — Area E', nameFr: 'Salons ITA Airways, Plaza Premium et Primeclass — Zone E',
            zoneId: 'e-main', zoneLabel: 'Area E Upper Mezzanine (above Luxury Piazza)', zoneLabelFr: 'Mezzanine supérieure Zone E',
            locationDescription: 'ITA Airways Hangar Lounge plus Plaza Premium & Primeclass lounges overlooking gates.',
            locationDescriptionFr: 'Salon ITA Airways, Plaza Premium et Primeclass à l’étage.',
            xPercent: 26, yPercent: 40
          },
          {
            id: 'fco-fc1', category: 'FOOD_COFFEE', name: 'Eataly, Ferrari Spazio Bollicine & Espresso Bars — Area E', nameFr: 'Eataly, bars espresso et restauration italienne — Zone E',
            zoneId: 'e-main', zoneLabel: 'Main Area E Tax-Free Piazza & E11–E24', zoneLabelFr: 'Place centrale Zone E et aile E11–E24',
            locationDescription: 'Authentic Italian espresso bars, pizzerias, and panini/pasta restaurants.',
            locationDescriptionFr: 'Bars à espresso italiens, pizzérias et restaurants de pâtes.',
            xPercent: 28, yPercent: 56
          },
          {
            id: 'fco-ph1', category: 'PHARMACY', name: 'Farmacia Aeroporto — Area E & T3 Departures', nameFr: 'Pharmacie Aeroporto — Zone E et Départs T3',
            zoneId: 'e-main', zoneLabel: 'Piazza Area E airside & T3 landside hall', zoneLabelFr: 'Place Zone E et hall Départs T3',
            locationDescription: 'Licensed Italian pharmacy for OTC remedies and travel medical items.',
            locationDescriptionFr: 'Pharmacie pour médicaments sans ordonnance et premiers soins.',
            xPercent: 20, yPercent: 34
          },
          {
            id: 'fco-nu1', category: 'NURSING', name: 'Nursery & Family Care — Area E14 & E34', nameFr: 'Espace Nurserie et Famille — E14 et E34',
            zoneId: 'e-concourse', zoneLabel: 'Adjacent to Area E restrooms near E16', zoneLabelFr: 'Près des toilettes E16',
            locationDescription: 'Dedicated baby feeding and changing rooms across Area E.',
            locationDescriptionFr: 'Salles dédiées pour l’allaitement et le change des bébés.',
            xPercent: 50, yPercent: 60
          },
          {
            id: 'fco-pr1', category: 'PRAYER', name: 'Chapel & Multi-Faith Prayer Area — T3', nameFr: 'Chapelle et espace de prière multiconfessionnel — T3',
            zoneId: 'e-main', zoneLabel: 'Terminal 3 Arrivals / Mezzanine sanctuary zone', zoneLabelFr: 'Aérogare 3 Niveau Arrivées / Mezzanine',
            locationDescription: 'Catholic chapel and separate multi-faith quiet prayer room at Fiumicino.',
            locationDescriptionFr: 'Chapelle catholique et salle de recueillement multiconfessionnelle.',
            xPercent: 18, yPercent: 60
          },
          {
            id: 'fco-kp1', category: 'KIDS_PLAY', name: 'ADR Family Play Area — Area E', nameFr: 'Aire de jeux enfants ADR — Zone E',
            zoneId: 'e-concourse', zoneLabel: 'Between Area E Piazza & Gate E12', zoneLabelFr: 'Entre la place Zone E et porte E12',
            locationDescription: 'Play corner for children waiting before long-haul boarding.',
            locationDescriptionFr: 'Coin jeux pour enfants avant les vols long-courriers.',
            xPercent: 44, yPercent: 40
          },
          {
            id: 'fco-sm1', category: 'SMOKING', name: 'ADR Enclosed Smoking Lounges — Area E & Satellite', nameFr: 'Espaces fumeurs ventilés ADR — Zone E et Satellite',
            zoneId: 'e-sat', zoneLabel: 'Near Gate E14 & Satellite Gate E38', zoneLabelFr: 'Près porte E14 et Satellite E38',
            locationDescription: 'Ventilated indoor smoking cabins airside in Area E.',
            locationDescriptionFr: 'Cabines fumeurs ventilées en zone d’embarquement E.',
            xPercent: 84, yPercent: 38
          },
          {
            id: 'fco-atm1', category: 'ATM_CURRENCY', name: 'Forexchange & Euro ATMs — Area E', nameFr: 'Forexchange et guichets Euro — Zone E',
            zoneId: 'e-main', zoneLabel: 'Piazza Area E & T3 Arrivals Hall', zoneLabelFr: 'Place Zone E et Arrivées T3',
            locationDescription: 'EUR bank ATMs and Forexchange counters.',
            locationDescriptionFr: 'Distributeurs d’euros et comptoirs de change Forexchange.',
            xPercent: 22, yPercent: 50
          },
          {
            id: 'fco-inf1', category: 'INFO_TRANSIT', name: 'ADR Info & SkyBridge Train to E31–E44', nameFr: 'Info ADR et navette SkyBridge vers E31–E44',
            zoneId: 'e-concourse', zoneLabel: 'SkyBridge boarding end of Area E (E24)', zoneLabelFr: 'Bout d’aile E24 vers le métro SkyBridge',
            locationDescription: 'Transfer counters and automated SkyBridge shuttle down to Gates E31–E44.',
            locationDescriptionFr: 'Comptoirs correspondances et navette automatique SkyBridge.',
            xPercent: 64, yPercent: 48
          },
          {
            id: 'fco-bag1', category: 'BAGGAGE', name: 'Deposito Bagagli (Left Luggage) — T3 Arrivals', nameFr: 'Consigne bagages — Arrivées T3',
            zoneId: 'e-main', zoneLabel: 'Terminal 3 Arrivals Level Ground Floor', zoneLabelFr: 'Niveau Arrivées Aérogare 3',
            locationDescription: 'Daily luggage storage office plus international baggage reclaim carousels.',
            locationDescriptionFr: 'Consigne bagages quotidienne et salle des carrousels internationaux.',
            xPercent: 14, yPercent: 44
          },
          {
            id: 'fco-ex1', category: 'EXITS_GROUND', name: 'Leonardo Express Train & Regional Rail — FCO', nameFr: 'Train Leonardo Express vers Rome Termini — FCO',
            zoneId: 'e-main', zoneLabel: 'Fiumicino Aeroporto Rail Station (opposite T3)', zoneLabelFr: 'Gare ferroviaire face à l’aérogare 3',
            locationDescription: 'Direct non-stop Leonardo Express rail (32 min) to Roma Termini & taxis.',
            locationDescriptionFr: 'Train direct Leonardo Express vers Rome Termini en 32 min et taxis.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  }
];
