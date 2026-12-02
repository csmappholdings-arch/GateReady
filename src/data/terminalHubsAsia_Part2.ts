import { RawHubInput } from './terminalHubsHelpers';

export const ASIA_HUBS_PART2: RawHubInput[] = [
  {
    code: 'SIN',
    city: 'Singapore',
    cityFr: 'Singapour',
    country: 'Singapore',
    countryFr: 'Singapour',
    airportName: 'Singapore Changi Airport',
    airportNameFr: 'Aéroport de Singapour-Changi',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['singapore', 'singapour', 'changi', 'sin'],
    terminals: [
      {
        id: 'sin-t1',
        slug: 'singapore-changi-terminal-1',
        terminalName: 'Terminal 1 (Piers C & D)',
        terminalNameFr: 'Aérogare 1 (Jetées C et D)',
        layoutType: 'DUAL_PIER',
        centerLat: 1.3612,
        centerLng: 103.9903,
        airsideNote: 'Security screening at Changi T1 takes place at each individual gate holdroom — fill water bottles in the concourse before entering the gate queue.',
        airsideNoteFr: 'À Changi T1, le contrôle de sûreté s’effectue à l’entrée de chaque porte : remplissez vos gourdes dans le hall avant d’entrer en salle d’embarquement.',
        securityCheckpointLabel: 'Central Immigration Exit (Security Screening at Each Gate)',
        securityCheckpointLabelFr: 'Contrôle passeports central (Sûreté individuelle à chaque porte)',
        gateZones: [
          { id: 'pier-c', label: 'Pier C (Gates C1–C26)', labelFr: 'Jetée C (Portes C1–C26)', gateRange: 'C1–C26', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 1.3608, lng: 103.9875 },
          { id: 't1-transit', label: 'Central Transit Mall & Skytrain', labelFr: 'Galerie centrale et Skytrain', gateRange: 'Central', xPercent: 50, yPercent: 28, widthPercent: 22, lat: 1.3612, lng: 103.9903 },
          { id: 'pier-d', label: 'Pier D (Gates D30–D49)', labelFr: 'Jetée D (Portes D30–D49)', gateRange: 'D30–D49', xPercent: 76, yPercent: 48, widthPercent: 24, lat: 1.3616, lng: 103.9935 }
        ],
        amenities: [
          {
            id: 'sin-w1', category: 'WATER', name: 'Water Refill Fountain — Pier C & Pier D Holdroom Entries', nameFr: 'Fontaine d’eau — Entrées salles C et D',
            zoneId: 'pier-c', zoneLabel: 'Concourse corridor near Gate C14 (pre-holdroom)', zoneLabelFr: 'Couloir porte C14 (avant la sûreté de porte)',
            locationDescription: 'Warm & chilled drinking water dispenser outside gate security.',
            locationDescriptionFr: 'Fontaine d’eau chaude et fraîche hors contrôle de porte.',
            isColdFiltered: true, xPercent: 24, yPercent: 34,
            distancesFromZones: { 'pier-c': 40, 't1-transit': 135, 'pier-d': 285 }
          },
          {
            id: 'sin-w2', category: 'WATER', name: 'Drinking Water Tap — Pier D36 Corridor', nameFr: 'Point d’eau — Couloir Porte D36',
            zoneId: 'pier-d', zoneLabel: 'Near Gate D36 outside gate holdroom', zoneLabelFr: 'Près de la porte D36 avant le contrôle',
            locationDescription: 'Chilled bottle refill station along Pier D concourse.',
            locationDescriptionFr: 'Fontaine d’eau réfrigérée le long de la jetée D.',
            isColdFiltered: true, xPercent: 76, yPercent: 34,
            distancesFromZones: { 'pier-c': 285, 't1-transit': 140, 'pier-d': 40 }
          },
          {
            id: 'sin-r1', category: 'RESTROOM', name: 'Accessible & Baby Care Rooms — Piers C & D', nameFr: 'Toilettes accessibles et soins bébé — Jetées C et D',
            zoneId: 't1-transit', zoneLabel: 'Central Transit Mall & Gate C16 / D38', zoneLabelFr: 'Galerie centrale et portes C16 / D38',
            locationDescription: 'Accessible toilets, nursing room, and baby care facilities.',
            locationDescriptionFr: 'Toilettes accessibles, salle d’allaitement et espace bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 50, yPercent: 44,
            distancesFromZones: { 'pier-c': 130, 't1-transit': 35, 'pier-d': 135 }
          },
          {
            id: 'sin-p1', category: 'POWER', name: 'Charging Counters & Seating — Transit Mall & Piers', nameFr: 'Bornes de recharge et sièges — Galerie et Jetées',
            zoneId: 'pier-d', zoneLabel: 'Central Transit Lounge & Pier D seating', zoneLabelFr: 'Salon central et sièges jetée D',
            locationDescription: 'Type G (UK-style) 230V sockets and USB-A/USB-C charging ports.',
            locationDescriptionFr: 'Prises Type G 230 V et ports USB-A/USB-C.',
            xPercent: 78, yPercent: 60,
            distancesFromZones: { 'pier-c': 275, 't1-transit': 135, 'pier-d': 35 }
          },
          {
            id: 'sin-lg1', category: 'LOUNGE', name: 'Plaza Premium, Marhaba, Qantas & British Airways Lounges — T1', nameFr: 'Salons Plaza Premium, Marhaba, Qantas et British Airways — T1',
            zoneId: 't1-transit', zoneLabel: 'Transit Mezzanine Level 3 (above Central Piazza)', zoneLabelFr: 'Mezzanine Transit Niveau 3',
            locationDescription: 'Level 3 lounge gallery with Plaza Premium (pay-in), Marhaba, Qantas, Emirates & BA lounges.',
            locationDescriptionFr: 'Galerie des salons Niveau 3 : Plaza Premium, Marhaba, Qantas, Emirates et BA.',
            xPercent: 48, yPercent: 22
          },
          {
            id: 'sin-fc1', category: 'FOOD_COFFEE', name: 'Singapore Food Street, Heavenly Wang & Ya Kun Kaya — T1', nameFr: 'Singapore Food Street, Ya Kun Kaya et cafés — T1',
            zoneId: 't1-transit', zoneLabel: 'Central Transit Mall & Jewel Changi linked landside', zoneLabelFr: 'Galerie centrale Transit et accès Jewel Changi',
            locationDescription: '24-hour hawker favorites, Ya Kun kaya toast, Starbucks & Burger King.',
            locationDescriptionFr: 'Spécialités singapouriennes 24 h/24, Ya Kun, Starbucks et comptoirs rapides.',
            xPercent: 54, yPercent: 32
          },
          {
            id: 'sin-ph1', category: 'PHARMACY', name: 'Guardian Pharmacy & Watsons — T1 Transit Mall', nameFr: 'Pharmacies Guardian et Watsons — Galerie Transit T1',
            zoneId: 't1-transit', zoneLabel: 'Central Transit Mall Level 2 & Arrival Hall', zoneLabelFr: 'Galerie centrale Transit Niveau 2 et Arrivées',
            locationDescription: 'Guardian pharmacist counter and OTC travel medications.',
            locationDescriptionFr: 'Pharmacie Guardian pour médicaments sans ordonnance et soins.',
            xPercent: 46, yPercent: 34
          },
          {
            id: 'sin-nu1', category: 'NURSING', name: 'Changi Baby Care Rooms — Piers C, D & Central', nameFr: 'Salles soins bébé Changi — Jetées C, D et Centre',
            zoneId: 'pier-c', zoneLabel: 'Adjacent to restroom corridors in C & D', zoneLabelFr: 'À côté des toilettes des jetées C et D',
            locationDescription: 'Dedicated nursing & baby rooms with diaper dispensers and hot water.',
            locationDescriptionFr: 'Espaces d’allaitement privés avec eau chaude pour biberons.',
            xPercent: 26, yPercent: 58
          },
          {
            id: 'sin-pr1', category: 'PRAYER', name: 'Changi Multi-Faith Prayer Room — T1 Transit', nameFr: 'Salle de prière multiconfessionnelle — Transit T1',
            zoneId: 't1-transit', zoneLabel: 'Level 3 Transit near Cactus Garden / Pier D', zoneLabelFr: 'Niveau 3 Transit près du Jardin des Cactus',
            locationDescription: '24-hour quiet prayer room open to travelers of all faiths.',
            locationDescriptionFr: 'Salle de prière accessible 24 h/24 côté piste.',
            xPercent: 56, yPercent: 24
          },
          {
            id: 'sin-kp1', category: 'KIDS_PLAY', name: 'Children’s Play Area & Cactus Garden — T1', nameFr: 'Aire de jeux enfants et Jardin des Cactus — T1',
            zoneId: 't1-transit', zoneLabel: 'Near Gate C14 family area & Level 3 Cactus Garden', zoneLabelFr: 'Près porte C14 et Jardin des Cactus Niveau 3',
            locationDescription: 'Free indoor playground and rooftop outdoor Cactus Garden.',
            locationDescriptionFr: 'Terrain de jeux gratuit et jardin en terrasse.',
            xPercent: 36, yPercent: 36
          },
          {
            id: 'sin-atm1', category: 'ATM_CURRENCY', name: 'DBS / UOB SGD ATMs & Travelex — T1 Transit', nameFr: 'Guichets DBS SGD et bureaux Travelex — T1',
            zoneId: 't1-transit', zoneLabel: 'Central Transit Mall & Baggage Claim Hall', zoneLabelFr: 'Galerie centrale Transit et livraison bagages',
            locationDescription: '24/7 SGD ATMs and multi-currency foreign exchange counters.',
            locationDescriptionFr: 'Distributeurs de dollars singapouriens (SGD) et change 24 h/24.',
            xPercent: 48, yPercent: 42
          },
          {
            id: 'sin-inf1', category: 'INFO_TRANSIT', name: 'Changi Experience Concierge & Inter-Terminal Skytrain', nameFr: 'Accueil Changi et train Skytrain (vers T2 / T3)',
            zoneId: 't1-transit', zoneLabel: 'Skytrain Stations near Pier C (to T3) & Pier D (to T2)', zoneLabelFr: 'Stations Skytrain Jetée C (T3) et Jetée D (T2)',
            locationDescription: 'Free automated airside Skytrain connecting T1, T2 & T3 plus transfer desks.',
            locationDescriptionFr: 'Train gratuit côté piste reliant T1, T2 et T3.',
            xPercent: 52, yPercent: 48
          },
          {
            id: 'sin-bag1', category: 'BAGGAGE', name: 'Smart Baggage Storage — T1 Arrivals & Jewel Changi', nameFr: 'Consigne bagages — Arrivées T1 et Jewel Changi',
            zoneId: 'pier-c', zoneLabel: 'T1 Arrivals Public Level 1 & Jewel Level 1 concierge', zoneLabelFr: 'Arrivées T1 Niveau 1 et Jewel Changi',
            locationDescription: '24h attended baggage storage in T1 and Jewel Changi directly opposite arrivals.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24 dans T1 et à Jewel Changi.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'sin-ex1', category: 'EXITS_GROUND', name: 'Changi Airport MRT Station (via T2/T3) & Jewel Link', nameFr: 'Accès direct Jewel Changi, Métro MRT et Taxis — T1',
            zoneId: 'pier-c', zoneLabel: 'Walk straight out of T1 Arrivals into Jewel & Skytrain to MRT', zoneLabelFr: 'Sortie directe T1 vers Jewel Changi et Skytrain vers MRT',
            locationDescription: 'Walk directly into Jewel Changi; take free Skytrain to T2/T3 for East-West Line MRT.',
            locationDescriptionFr: 'Accès piéton direct à Jewel Changi et liaison MRT via T2/T3.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'BKK',
    city: 'Bangkok',
    cityFr: 'Bangkok',
    country: 'Thailand',
    countryFr: 'Thaïlande',
    airportName: 'Suvarnabhumi Airport (Bangkok)',
    airportNameFr: 'Aéroport de Bangkok-Suvarnabhumi',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['bangkok', 'suvarnabhumi', 'bkk'],
    terminals: [
      {
        id: 'bkk-main',
        slug: 'bangkok-suvarnabhumi-terminal',
        terminalName: 'Main Terminal (International Concourses C, D, E, F & G)',
        terminalNameFr: 'Aérogare principale (Halls internationaux C, D, E, F et G)',
        layoutType: 'CONCOURSE_Y',
        centerLat: 13.6900,
        centerLng: 100.7501,
        airsideNote: 'Main Spine Concourse D links east to Concourses C and west to Concourses E, F, and G.',
        airsideNoteFr: 'Le hall central D relie les jetées est (C) et ouest (E, F et G).',
        securityCheckpointLabel: 'Departures Level 4 Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports Départs Niveau 4',
        gateZones: [
          { id: 'concourse-c', label: 'East Concourse C (C1–C10)', labelFr: 'Hall Est C (C1–C10)', gateRange: 'C1–C10', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 13.6922, lng: 100.7458 },
          { id: 'concourse-d', label: 'Central Concourse D (D1–D8)', labelFr: 'Hall Central D (D1–D8)', gateRange: 'D1–D8', xPercent: 50, yPercent: 34, widthPercent: 24, lat: 13.6900, lng: 100.7501 },
          { id: 'concourse-efg', label: 'West Concourses E/F/G', labelFr: 'Halls Ouest E/F/G', gateRange: 'E1–G5', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 13.6881, lng: 100.7548 }
        ],
        amenities: [
          {
            id: 'bkk-w1', category: 'WATER', name: 'Free Drinking Water Fountain — Concourse D / E / C', nameFr: 'Fontaine d’eau potable gratuite — Halls D / E / C',
            zoneId: 'concourse-d', zoneLabel: 'Near Gate D5 & Central Crossroads', zoneLabelFr: 'Près de la porte D5 et carrefour central',
            locationDescription: 'Filtered chilled water fountain adjacent to restroom blocks.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée près des blocs sanitaires.',
            isColdFiltered: true, xPercent: 50, yPercent: 28,
            distancesFromZones: { 'concourse-c': 165, 'concourse-d': 45, 'concourse-efg': 185 }
          },
          {
            id: 'bkk-r1', category: 'RESTROOM', name: 'Accessible Restrooms & Baby Care — C, D & E/F/G', nameFr: 'Toilettes accessibles et soins bébé — C, D et E/F/G',
            zoneId: 'concourse-efg', zoneLabel: 'Junction of Concourses E / F / G', zoneLabelFr: 'Carrefour des halls E / F / G',
            locationDescription: 'Wheelchair-accessible toilets and baby changing facilities.',
            locationDescriptionFr: 'Toilettes accessibles et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 64,
            distancesFromZones: { 'concourse-c': 350, 'concourse-d': 185, 'concourse-efg': 45 }
          },
          {
            id: 'bkk-r2', category: 'RESTROOM', name: 'Concourse C Washrooms — Gate C4', nameFr: 'Toilettes Hall C — Porte C4',
            zoneId: 'concourse-c', zoneLabel: 'Mid-Concourse C near Gate C4', zoneLabelFr: 'Milieu hall C près porte C4',
            locationDescription: 'Accessible stalls and family baby changing alcove.',
            locationDescriptionFr: 'Cabines accessibles et espace à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62,
            distancesFromZones: { 'concourse-c': 40, 'concourse-d': 170, 'concourse-efg': 355 }
          },
          {
            id: 'bkk-p1', category: 'POWER', name: 'Free Charging Towers — Concourses C–G', nameFr: 'Bornes de recharge gratuites — Halls C–G',
            zoneId: 'concourse-d', zoneLabel: 'Gate D2–D7 seating bays', zoneLabelFr: 'Zones d’attente portes D2–D7',
            locationDescription: 'Universal 220V outlets (Type A/B/C compatible) and USB charging.',
            locationDescriptionFr: 'Prises universelles 220 V (compatibles Type A/B/C) et ports USB.',
            xPercent: 54, yPercent: 46,
            distancesFromZones: { 'concourse-c': 160, 'concourse-d': 35, 'concourse-efg': 175 }
          },
          {
            id: 'bkk-lg1', category: 'LOUNGE', name: 'Miracle First/Business, Coral Lounge & Thai Royal Orchid — C–G', nameFr: 'Salons Miracle, Coral et Thai Royal Orchid — C–G',
            zoneId: 'concourse-d', zoneLabel: 'Concourse D Level 3 (Thai Royal Orchid) & Concourses C/F/G', zoneLabelFr: 'Hall D Niveau 3 et Halls C / F / G',
            locationDescription: 'Numerous 24h Miracle Lounges (Priority Pass), Coral Executive, and Thai Airways lounges.',
            locationDescriptionFr: 'Nombreux salons Miracle ouverts 24 h/24, Coral et Thai Airways.',
            xPercent: 48, yPercent: 38
          },
          {
            id: 'bkk-fc1', category: 'FOOD_COFFEE', name: 'King Power Food Hall, Mango Tree & Café Amazon — C–G', nameFr: 'Restauration thaïlandaise, Mango Tree et cafés — C–G',
            zoneId: 'concourse-d', zoneLabel: 'Level 3/4 Central Crossroads & Concourse C/E dining bays', zoneLabelFr: 'Carrefour central et zones C / E',
            locationDescription: '24/7 pad thai & curry restaurants, Café Amazon, Burger King, and Boots snacks.',
            locationDescriptionFr: 'Restaurants thaïs 24 h/24, Café Amazon et comptoirs rapides.',
            xPercent: 52, yPercent: 40
          },
          {
            id: 'bkk-ph1', category: 'PHARMACY', name: 'Boots Pharmacy — Concourses C, D & G', nameFr: 'Pharmacie Boots — Halls C, D et G',
            zoneId: 'concourse-efg', zoneLabel: 'East & West Duty-Free Junctions (Concourse C & G)', zoneLabelFr: 'Carrefours Est et Ouest (Halls C et G)',
            locationDescription: '24h Boots drugstores stocking OTC travel medicines and sun care.',
            locationDescriptionFr: 'Pharmacies Boots ouvertes 24 h/24 pour médicaments et soins.',
            xPercent: 74, yPercent: 46
          },
          {
            id: 'bkk-nu1', category: 'NURSING', name: 'Baby Changing & Nursing Rooms — Concourses C–G', nameFr: 'Salles soins bébé et allaitement — Halls C–G',
            zoneId: 'concourse-c', zoneLabel: 'Adjacent to main restroom suites across Level 3', zoneLabelFr: 'À côté des blocs sanitaires Niveau 3',
            locationDescription: 'Clean enclosed baby care rooms inside each departures pier.',
            locationDescriptionFr: 'Salles dédiées pour les soins et l’allaitement.',
            xPercent: 24, yPercent: 56
          },
          {
            id: 'bkk-pr1', category: 'PRAYER', name: 'Buddhist & Muslim Prayer Rooms — Concourse E / C Level 3', nameFr: 'Salles de prière (bouddhiste et musulmane) — Niveau 3',
            zoneId: 'concourse-efg', zoneLabel: 'Concourse E entrance (Muslim Prayer Room) & Concourse D', zoneLabelFr: 'Entrée hall E et hall D Niveau 3',
            locationDescription: '24h dedicated prayer rooms airside on Level 3.',
            locationDescriptionFr: 'Salles de prière dédiées accessibles 24 h/24 au niveau 3.',
            xPercent: 72, yPercent: 56
          },
          {
            id: 'bkk-kp1', category: 'KIDS_PLAY', name: 'Children’s Play Zones — Concourse C & D', nameFr: 'Aires de jeux enfants — Halls C et D',
            zoneId: 'concourse-c', zoneLabel: 'Mid-Concourse C & West Junction', zoneLabelFr: 'Milieu hall C et carrefour Ouest',
            locationDescription: 'Free kids play corners adjacent to family seating bays.',
            locationDescriptionFr: 'Coins de jeux gratuits près des zones d’attente.',
            xPercent: 26, yPercent: 40
          },
          {
            id: 'bkk-atm1', category: 'ATM_CURRENCY', name: 'Kasikorn / SCB THB ATMs & SuperRich (Basement B) — BKK', nameFr: 'Guichets THB et change SuperRich (Sous-sol B) — BKK',
            zoneId: 'concourse-d', zoneLabel: 'Airside THB ATMs & Basement B Rail Floor SuperRich booths', zoneLabelFr: 'Guichets THB côté piste et bureaux SuperRich Niveau B',
            locationDescription: '24h Thai Baht (THB) ATMs airside plus competitive exchange booths at Basement Level B.',
            locationDescriptionFr: 'Distributeurs de bahts (THB) 24 h/24 et comptoirs de change au sous-sol B.',
            xPercent: 46, yPercent: 42
          },
          {
            id: 'bkk-inf1', category: 'INFO_TRANSIT', name: 'AOT Transfer Desk & APM Train to SAT-1 Satellite', nameFr: 'Comptoir Correspondances AOT et train APM vers Satellite SAT-1',
            zoneId: 'concourse-d', zoneLabel: 'Concourse D Center (APM shuttle down to Gates S101–S128)', zoneLabelFr: 'Centre Hall D (accès navette APM vers SAT-1)',
            locationDescription: 'Transfer counters plus underground APM train connecting Main Terminal to Satellite SAT-1.',
            locationDescriptionFr: 'Comptoirs correspondances et train souterrain vers le satellite SAT-1.',
            xPercent: 56, yPercent: 32
          },
          {
            id: 'bkk-bag1', category: 'BAGGAGE', name: 'Airportels / SmileLugg Left Luggage — 2F & Basement B', nameFr: 'Consigne bagages Airportels — Niv. 2 et Sous-sol B',
            zoneId: 'concourse-c', zoneLabel: '2F Arrivals near Gate 4 & Basement B ARL Corridor', zoneLabelFr: 'Arrivées 2F porte 4 et sous-sol B',
            locationDescription: '24-hour luggage storage and Bangkok hotel baggage delivery service.',
            locationDescriptionFr: 'Consigne ouverte 24 h/24 et livraison de bagages aux hôtels.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'bkk-ex1', category: 'EXITS_GROUND', name: 'Airport Rail Link (ARL) Train to Phaya Thai — Level B1', nameFr: 'Train Airport Rail Link (ARL) vers Phaya Thai — Sous-sol B1',
            zoneId: 'concourse-c', zoneLabel: 'Basement Level B1 below Arrivals Hall', zoneLabelFr: 'Sous-sol B1 sous le hall des Arrivées',
            locationDescription: 'Direct 28-minute Airport Rail Link connecting to Bangkok BTS Skytrain & MRT.',
            locationDescriptionFr: 'Train ARL direct en 28 min vers le métro aérien BTS de Bangkok.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'DEL',
    city: 'Delhi',
    cityFr: 'Delhi',
    country: 'India',
    countryFr: 'Inde',
    airportName: 'Indira Gandhi International Airport',
    airportNameFr: 'Aéroport international Indira-Gandhi de Delhi',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['delhi', 'new delhi', 'del', 'igi'],
    terminals: [
      {
        id: 'del-t3',
        slug: 'delhi-terminal-3',
        terminalName: 'Terminal 3 (International Pier Gates 1–26)',
        terminalNameFr: 'Aérogare 3 (Jetée internationale Portes 1–26)',
        layoutType: 'LINEAR',
        centerLat: 28.5562,
        centerLng: 77.0868,
        airsideNote: 'International departures branch left from the Central T3 Shopping Atrium along the International Pier (Gates 1–26).',
        airsideNoteFr: 'Les départs internationaux s’étendent depuis le hall commercial central le long de la jetée internationale (portes 1–26).',
        securityCheckpointLabel: 'T3 International Security & Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration internationale A3',
        gateZones: [
          { id: 't3-atrium', label: 'Central Atrium & Gates 1–6', labelFr: 'Atrium central et Portes 1–6', gateRange: '1–6', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 28.5562, lng: 77.0888 },
          { id: 't3-mid', label: 'Mid Pier (Gates 7–16)', labelFr: 'Milieu jetée (Portes 7–16)', gateRange: '7–16', xPercent: 50, yPercent: 48, widthPercent: 24, lat: 28.5554, lng: 77.0862 },
          { id: 't3-end', label: 'Far Pier (Gates 17–26)', labelFr: 'Bout de jetée (Portes 17–26)', gateRange: '17–26', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 28.5546, lng: 77.0835 }
        ],
        amenities: [
          {
            id: 'del-w1', category: 'WATER', name: 'RO Filtered Water Dispenser — Gates 4, 12 & 20', nameFr: 'Fontaine d’eau filtrée RO — Portes 4, 12 et 20',
            zoneId: 't3-mid', zoneLabel: 'Beside Gate 12 restroom corridor', zoneLabelFr: 'À côté des toilettes porte 12',
            locationDescription: 'Purified RO drinking water & bottle fill station.',
            locationDescriptionFr: 'Fontaine d’eau potable purifiée par osmose inverse.',
            isColdFiltered: true, xPercent: 50, yPercent: 34,
            distancesFromZones: { 't3-atrium': 155, 't3-mid': 40, 't3-end': 165 }
          },
          {
            id: 'del-r1', category: 'RESTROOM', name: 'PRM & Baby Care Washrooms — Gates 5 & 18', nameFr: 'Toilettes accessibles et soins bébé — Portes 5 et 18',
            zoneId: 't3-end', zoneLabel: 'Near Gate 18 corridor', zoneLabelFr: 'Près du couloir porte 18',
            locationDescription: 'Accessible toilets and dedicated baby care room.',
            locationDescriptionFr: 'Toilettes accessibles et salle de soins bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 62,
            distancesFromZones: { 't3-atrium': 320, 't3-mid': 160, 't3-end': 40 }
          },
          {
            id: 'del-p1', category: 'POWER', name: 'Power Columns & Lounge Seating — Gates 1–26', nameFr: 'Bornes de recharge — Portes 1–26',
            zoneId: 't3-atrium', zoneLabel: 'Atrium & Mid Pier laptop stations', zoneLabelFr: 'Atrium et stations centrales',
            locationDescription: 'Universal 230V sockets and USB charging hubs.',
            locationDescriptionFr: 'Prises universelles 230 V et ports USB.',
            xPercent: 24, yPercent: 60,
            distancesFromZones: { 't3-atrium': 35, 't3-mid': 150, 't3-end': 310 }
          },
          {
            id: 'del-lg1', category: 'LOUNGE', name: 'Encalm Lounge, Encalm Privé & Air India Maharaja — T3', nameFr: 'Salons Encalm, Encalm Privé et Air India Maharaja — T3',
            zoneId: 't3-atrium', zoneLabel: 'Mezzanine Level above T3 International Duty Free', zoneLabelFr: 'Mezzanine au-dessus du Duty Free international T3',
            locationDescription: '24/7 Encalm & Encalm Privé International lounges plus Air India Maharaja Lounge.',
            locationDescriptionFr: 'Salons internationaux Encalm ouverts 24 h/24 et salon Air India.',
            xPercent: 26, yPercent: 34
          },
          {
            id: 'del-fc1', category: 'FOOD_COFFEE', name: 'T3 Food Court, Haldiram’s, Curry Kitchen & Costa — DEL', nameFr: 'Restauration T3, cuisine indienne, Curry Kitchen et Costa',
            zoneId: 't3-atrium', zoneLabel: 'Central T3 Food Hall (past Duty Free) & Pier kiosks', zoneLabelFr: 'Aire de restauration T3 et kiosques de jetée',
            locationDescription: '24-hour North/South Indian thalis, Starbucks, Costa Coffee, and global quick bites.',
            locationDescriptionFr: 'Cuisine indienne 24 h/24, Starbucks, Costa Coffee et restauration rapide.',
            xPercent: 30, yPercent: 42
          },
          {
            id: 'del-ph1', category: 'PHARMACY', name: 'Apollo Pharmacy & Medical Centre — T3', nameFr: 'Pharmacie Apollo et centre médical — T3',
            zoneId: 't3-atrium', zoneLabel: 'International Departures Shopping Plaza & Arrivals Hall', zoneLabelFr: 'Galerie commerciale internationale et Arrivées',
            locationDescription: '24/7 Apollo Pharmacy carrying travel remedies, prescriptions, and first aid.',
            locationDescriptionFr: 'Pharmacie Apollo ouverte 24 h/24 pour médicaments et premiers soins.',
            xPercent: 20, yPercent: 36
          },
          {
            id: 'del-nu1', category: 'NURSING', name: 'Mother & Child Care Rooms — T3 International Pier', nameFr: 'Salles mère-enfant — Jetée internationale T3',
            zoneId: 't3-mid', zoneLabel: 'Near Gates 4, 14 & 20 washroom suites', zoneLabelFr: 'Près des toilettes portes 4, 14 et 20',
            locationDescription: 'Private baby nursing rooms with feeding chairs and changing counters.',
            locationDescriptionFr: 'Salles privées d’allaitement et tables à langer.',
            xPercent: 54, yPercent: 60
          },
          {
            id: 'del-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — T3 International', nameFr: 'Salle de prière multiconfessionnelle — T3 International',
            zoneId: 't3-mid', zoneLabel: 'Level 3 International Departures near Food Court', zoneLabelFr: 'Départs internationaux Niveau 3 près restauration',
            locationDescription: '24-hour quiet prayer and meditation space.',
            locationDescriptionFr: 'Espace calme de prière accessible 24 h/24.',
            xPercent: 46, yPercent: 38
          },
          {
            id: 'del-sm1', category: 'SMOKING', name: 'Smoking Lounge — T3 International Pier', nameFr: 'Salon fumeurs — Jetée internationale T3',
            zoneId: 't3-mid', zoneLabel: 'Upper Atrium near Encalm Lounge & Gate 15', zoneLabelFr: 'Atrium supérieur et près porte 15',
            locationDescription: 'Ventilated enclosed airside smoking room.',
            locationDescriptionFr: 'Espace fumeurs intérieur ventilé après la sûreté.',
            xPercent: 56, yPercent: 36
          },
          {
            id: 'del-atm1', category: 'ATM_CURRENCY', name: 'ICICI / SBI INR ATMs & Thomas Cook FX — T3', nameFr: 'Guichets INR ICICI / SBI et Thomas Cook — T3',
            zoneId: 't3-atrium', zoneLabel: 'Atrium Departures & International Arrivals Baggage Hall', zoneLabelFr: 'Atrium Départs et Arrivées internationales',
            locationDescription: 'Indian Rupee (INR) ATMs and 24/7 Thomas Cook foreign exchange.',
            locationDescriptionFr: 'Distributeurs de roupies indiennes (INR) et change 24 h/24.',
            xPercent: 22, yPercent: 54
          },
          {
            id: 'del-bag1', category: 'BAGGAGE', name: 'Cloak Room / Left Luggage — T3 Arrivals & Airport Express', nameFr: 'Consigne bagages — Arrivées T3 et métro Express',
            zoneId: 't3-atrium', zoneLabel: 'Opposite Metro Station entrance outside T3 Arrivals', zoneLabelFr: 'Face à la station de métro devant les Arrivées T3',
            locationDescription: '24-hour attended cloakroom luggage storage inside T3/Metro link.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24 près du métro.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'del-ex1', category: 'EXITS_GROUND', name: 'Delhi Airport Metro Express (Orange Line) — T3', nameFr: 'Métro Delhi Airport Express (Ligne Orange) — T3',
            zoneId: 't3-atrium', zoneLabel: 'Directly across from T3 Arrivals Forecourt', zoneLabelFr: 'En face du parvis des Arrivées T3',
            locationDescription: '19-minute high-speed Airport Express Metro directly to New Delhi Railway Station.',
            locationDescriptionFr: 'Métro rapide en 19 min vers New Delhi Railway Station.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'DXB',
    city: 'Dubai',
    cityFr: 'Dubaï',
    country: 'United Arab Emirates',
    countryFr: 'Émirats arabes unis',
    airportName: 'Dubai International Airport',
    airportNameFr: 'Aéroport international de Dubaï',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['dubai', 'dubaï', 'dxb'],
    terminals: [
      {
        id: 'dxb-t3',
        slug: 'dubai-terminal-3',
        terminalName: 'Terminal 3 (Concourses A & B)',
        terminalNameFr: 'Aérogare 3 (Halls A et B)',
        layoutType: 'DUAL_PIER',
        centerLat: 25.2498,
        centerLng: 55.3575,
        airsideNote: 'Concourse B connects directly to Departures; automated underground train links airside to Satellite Concourse A (A1–A24).',
        airsideNoteFr: 'Le hall B est relié directement aux départs; le train souterrain relie côté piste le satellite Hall A (A1–A24).',
        securityCheckpointLabel: 'Terminal 3 Departures Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports Aérogare 3',
        gateZones: [
          { id: 'concourse-b-west', label: 'Concourse B West (B1–B14)', labelFr: 'Hall B Ouest (B1–B14)', gateRange: 'B1–B14', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 25.2528, lng: 55.3532 },
          { id: 'concourse-b-east', label: 'Concourse B East (B15–B32)', labelFr: 'Hall B Est (B15–B32)', gateRange: 'B15–B32', xPercent: 50, yPercent: 48, widthPercent: 22, lat: 25.2478, lng: 55.3602 },
          { id: 'concourse-a', label: 'Concourse A Satellite (A1–A24)', labelFr: 'Satellite Hall A (A1–A24)', gateRange: 'A1–A24', xPercent: 80, yPercent: 48, widthPercent: 22, lat: 25.2524, lng: 55.3490 }
        ],
        amenities: [
          {
            id: 'dxb-w1', category: 'WATER', name: 'Drinking Water Fountains — Concourses A & B', nameFr: 'Fontaines d’eau potable — Halls A et B',
            zoneId: 'concourse-b-east', zoneLabel: 'Near Gate B18 & Concourse B central lifts', zoneLabelFr: 'Près de la porte B18 et des ascenseurs centraux',
            locationDescription: 'Chilled drinking water fountains beside main restroom corridors.',
            locationDescriptionFr: 'Fontaines d’eau fraîche à côté des couloirs sanitaires.',
            isColdFiltered: true, xPercent: 50, yPercent: 34,
            distancesFromZones: { 'concourse-b-west': 185, 'concourse-b-east': 45, 'concourse-a': 390 }
          },
          {
            id: 'dxb-w2', category: 'WATER', name: 'Water Fountain — Concourse A Central (A12)', nameFr: 'Fontaine d’eau — Centre Hall A (A12)',
            zoneId: 'concourse-a', zoneLabel: 'Central plaza near Gate A12', zoneLabelFr: 'Place centrale près porte A12',
            locationDescription: 'Drinking water & bottle refill fountain in Concourse A.',
            locationDescriptionFr: 'Fontaine d’eau potable dans le Hall A.',
            isColdFiltered: true, xPercent: 80, yPercent: 34,
            distancesFromZones: { 'concourse-b-west': 490, 'concourse-b-east': 395, 'concourse-a': 45 }
          },
          {
            id: 'dxb-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — B8, B22 & A14', nameFr: 'Toilettes accessibles et familiales — B8, B22 et A14',
            zoneId: 'concourse-b-west', zoneLabel: 'Near Gate B8 corridor', zoneLabelFr: 'Près du couloir porte B8',
            locationDescription: 'PRM-accessible toilets, baby changing room, and prayer rooms.',
            locationDescriptionFr: 'Toilettes accessibles PMR, espace bébé et salles de prière.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62,
            distancesFromZones: { 'concourse-b-west': 40, 'concourse-b-east': 180, 'concourse-a': 485 }
          },
          {
            id: 'dxb-p1', category: 'POWER', name: 'Recharge Lounges & Type G / USB Outlets', nameFr: 'Zones de recharge prises Type G / USB',
            zoneId: 'concourse-a', zoneLabel: 'Concourse A & B central gate lounges', zoneLabelFr: 'Salons d’embarquement Halls A et B',
            locationDescription: 'UK-style Type G 230V outlets and USB charging stations.',
            locationDescriptionFr: 'Prises Type G 230 V et bornes de recharge USB.',
            xPercent: 80, yPercent: 62,
            distancesFromZones: { 'concourse-b-west': 480, 'concourse-b-east': 385, 'concourse-a': 40 }
          },
          {
            id: 'dxb-lg1', category: 'LOUNGE', name: 'Emirates First/Business & Marhaba Lounges — A & B', nameFr: 'Salons Emirates et Marhaba — Halls A et B',
            zoneId: 'concourse-a', zoneLabel: 'Dedicated full lounge floors in Concourse A & B', zoneLabelFr: 'Étages complets de salons dans les Halls A et B',
            locationDescription: 'Emirates First & Business Lounges (direct A380 boarding in Concourse A) plus 24h Marhaba & Ahlan lounges.',
            locationDescriptionFr: 'Salons Emirates First/Business (embarquement direct en A380 en A) et salons Marhaba 24 h/24.',
            xPercent: 78, yPercent: 42
          },
          {
            id: 'dxb-fc1', category: 'FOOD_COFFEE', name: '24/7 Dining Boulevard, Shake Shack & Costa Coffee — A & B', nameFr: 'Restaurants 24 h/24, Shake Shack et Costa Coffee — A et B',
            zoneId: 'concourse-b-east', zoneLabel: 'Concourse B Central Atrium & Concourse A Spine', zoneLabelFr: 'Atrium central Hall B et allée Hall A',
            locationDescription: '24-hour Middle Eastern & international restaurants, Shake Shack, McDonald’s, and Costa/Starbucks.',
            locationDescriptionFr: 'Restauration internationale ouverte 24 h/24 et chaînes de café.',
            xPercent: 52, yPercent: 40
          },
          {
            id: 'dxb-ph1', category: 'PHARMACY', name: 'Boots & BinSina Pharmacy — Concourses A & B', nameFr: 'Pharmacies Boots et BinSina — Halls A et B',
            zoneId: 'concourse-b-west', zoneLabel: 'Near Gate B10 & Concourse A Central', zoneLabelFr: 'Près porte B10 et centre Hall A',
            locationDescription: '24-hour pharmacies dispensing OTC travel medication and skincare.',
            locationDescriptionFr: 'Pharmacies ouvertes 24 h/24 pour médicaments et soins.',
            xPercent: 26, yPercent: 40
          },
          {
            id: 'dxb-nu1', category: 'NURSING', name: 'Mother & Baby Rooms & Free Strollers — A & B', nameFr: 'Salles mère-enfant et poussettes gratuites — A et B',
            zoneId: 'concourse-b-west', zoneLabel: 'Adjacent to restroom corridors near B8, B22 & A12', zoneLabelFr: 'Près des toilettes B8, B22 et A12',
            locationDescription: 'Private 24h nursing cabins plus complimentary DXB baby strollers.',
            locationDescriptionFr: 'Cabines d’allaitement 24 h/24 et poussettes gratuites dans l’aérogare.',
            xPercent: 24, yPercent: 58
          },
          {
            id: 'dxb-pr1', category: 'PRAYER', name: '24h Prayer Rooms & Ablution Suites — A & B', nameFr: 'Salles de prière 24 h/24 et ablutions — A et B',
            zoneId: 'concourse-b-east', zoneLabel: 'Concourses A & B central levels (signposted Mosque / Prayer)', zoneLabelFr: 'Niveaux centraux Halls A et B',
            locationDescription: 'Spacious men’s and women’s prayer rooms with dedicated ablution suites.',
            locationDescriptionFr: 'Grandes salles de prière hommes/femmes avec espaces d’ablutions.',
            xPercent: 48, yPercent: 60
          },
          {
            id: 'dxb-kp1', category: 'KIDS_PLAY', name: 'Kids Zone & Zen Gardens — Concourse B', nameFr: 'Aire de jeux enfants et Jardins Zen — Hall B',
            zoneId: 'concourse-b-east', zoneLabel: 'Between Gates B7–B9 & Zen Gardens in Concourse B', zoneLabelFr: 'Entre B7–B9 et Jardins Zen Hall B',
            locationDescription: 'Children’s interactive play area plus peaceful indoor Zen Gardens.',
            locationDescriptionFr: 'Zone de jeux pour enfants et jardins intérieurs Zen.',
            xPercent: 46, yPercent: 32
          },
          {
            id: 'dxb-sm1', category: 'SMOKING', name: 'Smoking Lounges — Concourses A & B', nameFr: 'Salons fumeurs ventilés — Halls A et B',
            zoneId: 'concourse-a', zoneLabel: 'Near Gates A5, A20, B5 & B27', zoneLabelFr: 'Près des portes A5, A20, B5 et B27',
            locationDescription: 'Ventilated enclosed airside smoking rooms open 24h.',
            locationDescriptionFr: 'Espaces fumeurs intérieurs ouverts 24 h/24.',
            xPercent: 74, yPercent: 54
          },
          {
            id: 'dxb-atm1', category: 'ATM_CURRENCY', name: 'Emirates NBD AED ATMs & Travelex — A & B', nameFr: 'Guichets AED Emirates NBD et Travelex — A et B',
            zoneId: 'concourse-b-east', zoneLabel: 'Concourse A/B Duty Free & Arrivals Hall', zoneLabelFr: 'Duty Free A/B et Arrivées',
            locationDescription: '24/7 UAE Dirham (AED) & USD cash dispensers and currency exchange.',
            locationDescriptionFr: 'Distributeurs de dirhams (AED) et USD et change 24 h/24.',
            xPercent: 54, yPercent: 54
          },
          {
            id: 'dxb-inf1', category: 'INFO_TRANSIT', name: 'Emirates Connection Desk & APM Train to Concourse A', nameFr: 'Correspondances Emirates et train APM vers Hall A',
            zoneId: 'concourse-b-east', zoneLabel: 'Central lifts between Concourse B & A Train', zoneLabelFr: 'Ascenseurs centraux vers le train Hall A',
            locationDescription: '24/7 transfer staff and underground APM train linking B to Satellite Concourse A.',
            locationDescriptionFr: 'Assistance correspondances 24 h/24 et train souterrain vers le satellite Hall A.',
            xPercent: 64, yPercent: 48
          },
          {
            id: 'dxb-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage — T3 Arrivals Hall', nameFr: 'Consigne bagages — Arrivées Aérogare 3',
            zoneId: 'concourse-b-west', zoneLabel: 'Behind Boots/Starbucks in T3 Arrivals Hall', zoneLabelFr: 'Derrière Boots/Starbucks aux Arrivées T3',
            locationDescription: '24-hour attended baggage storage and Emirates baggage services.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24 aux Arrivées T3.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'dxb-ex1', category: 'EXITS_GROUND', name: 'Dubai Metro Red Line (Airport T3 Station) & Taxis', nameFr: 'Métro de Dubaï Ligne Rouge (Gare T3) et Taxis — DXB',
            zoneId: 'concourse-b-west', zoneLabel: 'Direct walkway from T3 Arrivals to Red Line Metro', zoneLabelFr: 'Passerelle directe depuis les Arrivées T3 vers le métro',
            locationDescription: 'Air-conditioned Metro Red Line directly to Downtown Dubai, Burj Khalifa & Marina.',
            locationDescriptionFr: 'Métro climatisé direct vers le centre-ville de Dubaï et Burj Khalifa.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'DOH',
    city: 'Doha',
    cityFr: 'Doha',
    country: 'Qatar',
    countryFr: 'Qatar',
    airportName: 'Hamad International Airport',
    airportNameFr: 'Aéroport international Hamad de Doha',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['doha', 'hamad', 'doh'],
    terminals: [
      {
        id: 'doh-main',
        slug: 'doha-hamad-terminal',
        terminalName: 'Main Terminal (Concourses A–E)',
        terminalNameFr: 'Aérogare principale (Halls A à E)',
        layoutType: 'CONCOURSE_Y',
        centerLat: 25.2611,
        centerLng: 51.6138,
        airsideNote: 'All Concourses A, B, C, D, and E connect under one continuous airside roof with an elevated interior Passenger Train along Concourse C.',
        airsideNoteFr: 'Tous les halls A à E communiquent sous un même toit, avec un train intérieur le long du hall C.',
        securityCheckpointLabel: 'Departures / Transfer Security Checkpoints',
        securityCheckpointLabelFr: 'Contrôles de sûreté Départs et Correspondances',
        gateZones: [
          { id: 'south-ab', label: 'South Concourses A & B', labelFr: 'Halls Sud A et B', gateRange: 'A1–B10', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 25.2572, lng: 51.6122 },
          { id: 'central-c', label: 'Central Concourse C (C1–C13)', labelFr: 'Hall Central C (C1–C13)', gateRange: 'C1–C13', xPercent: 50, yPercent: 34, widthPercent: 24, lat: 25.2634, lng: 51.6145 },
          { id: 'north-de', label: 'North Concourses D & E', labelFr: 'Halls Nord D et E', gateRange: 'D1–E24', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 25.2692, lng: 51.6152 }
        ],
        amenities: [
          {
            id: 'doh-w1', category: 'WATER', name: 'Drinking Water Fountains — Concourses A–E', nameFr: 'Fontaines d’eau potable — Halls A–E',
            zoneId: 'central-c', zoneLabel: 'Near Gate C5 & Central Lamp Bear concourse', zoneLabelFr: 'Près de la porte C5 et du hall central',
            locationDescription: 'Chilled filtered water refill fountains beside washroom suites.',
            locationDescriptionFr: 'Fontaines d’eau fraîche filtrée près des sanitaires.',
            isColdFiltered: true, xPercent: 50, yPercent: 28,
            distancesFromZones: { 'south-ab': 180, 'central-c': 45, 'north-de': 220 }
          },
          {
            id: 'doh-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — South & North', nameFr: 'Toilettes accessibles et familiales — Sud et Nord',
            zoneId: 'north-de', zoneLabel: 'Concourse D/E Orchard junction', zoneLabelFr: 'Carrefour Halls D/E (The Orchard)',
            locationDescription: 'PRM-accessible toilets, family care rooms, and baby changing suites.',
            locationDescriptionFr: 'Toilettes PMR, salles familiales et espaces à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 64,
            distancesFromZones: { 'south-ab': 390, 'central-c': 215, 'north-de': 45 }
          },
          {
            id: 'doh-p1', category: 'POWER', name: 'Quiet Rooms & Type G / USB Charging — Concourses A–E', nameFr: 'Salles calmes et bornes Type G / USB — A–E',
            zoneId: 'south-ab', zoneLabel: 'Concourse A/B quiet seating & work bays', zoneLabelFr: 'Zones calmes et bureaux Halls A/B',
            locationDescription: 'UK-style Type G 240V sockets and USB ports built into seating clusters.',
            locationDescriptionFr: 'Prises Type G 240 V et ports USB intégrés aux sièges.',
            xPercent: 24, yPercent: 60,
            distancesFromZones: { 'south-ab': 40, 'central-c': 175, 'north-de': 380 }
          },
          {
            id: 'doh-lg1', category: 'LOUNGE', name: 'Al Mourjan (South & Orchard Garden), Al Safwa & Oryx Lounge', nameFr: 'Salons Al Mourjan (Sud et Orchard), Al Safwa et Oryx',
            zoneId: 'north-de', zoneLabel: 'Lamp Bear Mezzanine & The Orchard North Concourse', zoneLabelFr: 'Mezzanine Lamp Bear et jardin The Orchard Nord',
            locationDescription: 'Qatar Airways Al Mourjan Garden Lounge overlooking The Orchard plus Al Safwa & Oryx Priority Pass lounges.',
            locationDescriptionFr: 'Salons Qatar Airways Al Mourjan (Sud et The Orchard), Al Safwa et Oryx.',
            xPercent: 76, yPercent: 40
          },
          {
            id: 'doh-fc1', category: 'FOOD_COFFEE', name: 'South & North Food Courts, Oreo Café & Ralph’s Coffee — DOH', nameFr: 'Restauration 24 h/24, cafés et The Orchard — DOH',
            zoneId: 'central-c', zoneLabel: 'South Lamp Bear Food Court & North Orchard eateries', zoneLabelFr: 'Halls restauration Sud et The Orchard Nord',
            locationDescription: '24/7 dining court above Lamp Bear plus gourmet cafés surrounding The Orchard tropical garden.',
            locationDescriptionFr: 'Restauration internationale 24 h/24 et cafés autour du jardin tropical The Orchard.',
            xPercent: 54, yPercent: 42
          },
          {
            id: 'doh-ph1', category: 'PHARMACY', name: 'Kulud Airport Pharmacy — South & North Hubs', nameFr: 'Pharmacie Kulud Airport — Halls Sud et Nord',
            zoneId: 'central-c', zoneLabel: 'Near South Duty Free Plaza & The Orchard North', zoneLabelFr: 'Près de la place Sud et The Orchard Nord',
            locationDescription: '24-hour pharmacy stocked with travel medicines and infant essentials.',
            locationDescriptionFr: 'Pharmacie ouverte 24 h/24 pour médicaments et soins.',
            xPercent: 46, yPercent: 36
          },
          {
            id: 'doh-nu1', category: 'NURSING', name: 'Family & Nursing Suites — Concourses A–E', nameFr: 'Salles d’allaitement et famille — Halls A–E',
            zoneId: 'south-ab', zoneLabel: 'Adjacent to restrooms & Activity Nodes in A, B, C, D, E', zoneLabelFr: 'Près des toilettes dans chaque hall A à E',
            locationDescription: 'Private family care and nursing suites open 24h plus free airport strollers.',
            locationDescriptionFr: 'Salles privées d’allaitement 24 h/24 et poussettes gratuites.',
            xPercent: 20, yPercent: 38
          },
          {
            id: 'doh-pr1', category: 'PRAYER', name: 'Public Mosque & Airside Prayer Rooms (Masjid) — DOH', nameFr: 'Grande mosquée et salles de prière — DOH',
            zoneId: 'central-c', zoneLabel: 'In every concourse (A–E) with dedicated ablution rooms', zoneLabelFr: 'Dans chaque hall (A à E) avec espaces d’ablutions',
            locationDescription: 'Quiet 24h prayer rooms with ablution facilities across every concourse.',
            locationDescriptionFr: 'Salles de prière 24 h/24 avec ablutions dans chaque secteur.',
            xPercent: 48, yPercent: 54
          },
          {
            id: 'doh-kp1', category: 'KIDS_PLAY', name: 'Kaws / Activity Nodes & Indoor Orchard — DOH', nameFr: 'Aires de jeux Activity Nodes et jardin The Orchard — DOH',
            zoneId: 'north-de', zoneLabel: 'Concourse B, C & North Orchard activity zones', zoneLabelFr: 'Halls B, C et secteur Nord The Orchard',
            locationDescription: 'Iconic bronze playground sculptures, Mac workstations, and indoor botanical Orchard garden.',
            locationDescriptionFr: 'Espaces jeux sculptés pour enfants et jardin botanique intérieur.',
            xPercent: 80, yPercent: 38
          },
          {
            id: 'doh-sm1', category: 'SMOKING', name: 'Enclosed Smoking Rooms — Concourses A–E', nameFr: 'Salons fumeurs — Halls A à E',
            zoneId: 'south-ab', zoneLabel: 'Signposted inside Concourses A, B, C & D/E', zoneLabelFr: 'Signalés dans les halls A, B, C et D/E',
            locationDescription: 'Ventilated indoor airside smoking rooms open 24h.',
            locationDescriptionFr: 'Salons fumeurs intérieurs ventilés 24 h/24.',
            xPercent: 26, yPercent: 44
          },
          {
            id: 'doh-atm1', category: 'ATM_CURRENCY', name: 'QNB QAR ATMs & Travelex Currency — DOH', nameFr: 'Guichets QAR QNB et change Travelex — DOH',
            zoneId: 'central-c', zoneLabel: 'South Lamp Bear & North Orchard Transfer Halls', zoneLabelFr: 'Halls Lamp Bear Sud et The Orchard Nord',
            locationDescription: 'Qatari Riyal (QAR) & USD ATMs and 24/7 currency exchange desks.',
            locationDescriptionFr: 'Distributeurs de riyals (QAR) et comptoirs de change 24 h/24.',
            xPercent: 52, yPercent: 32
          },
          {
            id: 'doh-inf1', category: 'INFO_TRANSIT', name: 'Indoor Passenger Train & Qatar Airways Transfer Desk', nameFr: 'Train intérieur et Correspondances Qatar Airways',
            zoneId: 'central-c', zoneLabel: 'Elevated interior train linking South Plaza to North Orchard', zoneLabelFr: 'Train intérieur reliant la place Sud à The Orchard Nord',
            locationDescription: 'Fast interior train along Concourse C connecting A/B to D/E in under 3 minutes.',
            locationDescriptionFr: 'Train aérien intérieur reliant A/B à D/E en moins de 3 minutes.',
            xPercent: 58, yPercent: 44
          },
          {
            id: 'doh-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage — DOH Arrivals Hall', nameFr: 'Consigne bagages — Arrivées DOH',
            zoneId: 'south-ab', zoneLabel: 'Arrivals Terminal Ground Level', zoneLabelFr: 'Niveau Arrivées rez-de-chaussée',
            locationDescription: 'Attended baggage storage for layover passengers visiting Doha.',
            locationDescriptionFr: 'Consigne bagages pour les voyageurs en escale.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'doh-ex1', category: 'EXITS_GROUND', name: 'Doha Metro Red Line (Hamad Intl T1 Station)', nameFr: 'Métro de Doha Ligne Rouge (Hamad Intl T1) — DOH',
            zoneId: 'south-ab', zoneLabel: 'Air-conditioned walkway from Arrivals Hall to Metro', zoneLabelFr: 'Passerelle climatisée vers la station de métro',
            locationDescription: '15-minute driverless Red Line Metro direct to Souq Waqif, Msheireb & West Bay.',
            locationDescriptionFr: 'Métro automatique Ligne Rouge vers Souq Waqif et West Bay.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'KUL',
    city: 'Kuala Lumpur',
    cityFr: 'Kuala Lumpur',
    country: 'Malaysia',
    countryFr: 'Malaisie',
    airportName: 'Kuala Lumpur International Airport (KLIA T1)',
    airportNameFr: 'Aéroport international de Kuala Lumpur (KLIA T1)',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['kuala lumpur', 'klia', 'kul', 'sepang'],
    terminals: [
      {
        id: 'kul-t1',
        slug: 'kuala-lumpur-terminal-1',
        terminalName: 'Terminal 1 (Main Contact Pier & Satellite Building C)',
        terminalNameFr: 'Aérogare 1 (Jetée principale et Satellite C)',
        layoutType: 'T_SATELLITE',
        centerLat: 2.7532,
        centerLng: 101.7052,
        airsideNote: 'Main Contact Pier (Gates A/B/G/H) links airside via Aerotrain / transfer bus to Satellite Building A (Gates C1–C37) for long-haul departures.',
        airsideNoteFr: 'La jetée principale communique côté piste par Aerotrain / navette vers le satellite C (portes C1–C37) pour les longs-courriers.',
        securityCheckpointLabel: 'KLIA T1 Immigration & Gate-Level Security',
        securityCheckpointLabelFr: 'Immigration KLIA T1 et contrôle sûreté aux portes',
        gateZones: [
          { id: 'main-gh', label: 'Contact Pier Gates G & H', labelFr: 'Jetée principale Portes G et H', gateRange: 'G2–H10', xPercent: 22, yPercent: 48, widthPercent: 24, lat: 2.7556, lng: 101.7053 },
          { id: 'sat-center', label: 'Satellite C Central Forest', labelFr: 'Cœur du Satellite C (Jungle)', gateRange: 'C1–C17', xPercent: 54, yPercent: 48, widthPercent: 22, lat: 2.7521, lng: 101.7053 },
          { id: 'sat-outer', label: 'Satellite C Outer Wings (C21–C37)', labelFr: 'Ailes Satellite C (C21–C37)', gateRange: 'C21–C37', xPercent: 82, yPercent: 48, widthPercent: 18, lat: 2.7498, lng: 101.7051 }
        ],
        amenities: [
          {
            id: 'kul-w1', category: 'WATER', name: 'Drinking Water Dispensers — Contact Pier & Satellite C', nameFr: 'Fontaines d’eau potable — Jetée principale et Satellite C',
            zoneId: 'sat-center', zoneLabel: 'Outside gate holdrooms near restroom blocks', zoneLabelFr: 'À l’extérieur des salles d’embarquement près des toilettes',
            locationDescription: 'Hot & cold drinking water dispensers (refill bottles before individual gate security).',
            locationDescriptionFr: 'Distributeurs d’eau chaude et froide (avant le contrôle de porte).',
            isColdFiltered: true, xPercent: 54, yPercent: 32
          },
          {
            id: 'kul-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — G/H & Satellite C', nameFr: 'Toilettes accessibles et familiales — G/H et Satellite C',
            zoneId: 'sat-center', zoneLabel: 'Central Satellite C arms & Contact Pier', zoneLabelFr: 'Bras centraux Satellite C et jetée principale',
            locationDescription: 'Wheelchair-accessible stalls and baby changing suites.',
            locationDescriptionFr: 'Cabines accessibles aux fauteuils roulants et espaces bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 52, yPercent: 62
          },
          {
            id: 'kul-p1', category: 'POWER', name: 'Charging Counters & Seating — Satellite C & Pier G/H', nameFr: 'Comptoirs de recharge — Satellite C et G/H',
            zoneId: 'sat-outer', zoneLabel: 'Satellite C Central Plaza & Gate seating pillars', zoneLabelFr: 'Place centrale Satellite C et bornes d’embarquement',
            locationDescription: 'UK-style Type G 240V outlets and USB charging stations.',
            locationDescriptionFr: 'Prises Type G 240 V et ports USB.',
            xPercent: 80, yPercent: 60
          },
          {
            id: 'kul-lg1', category: 'LOUNGE', name: 'Malaysia Airlines Golden Lounge & Plaza Premium — Satellite C', nameFr: 'Salons Malaysia Airlines Golden et Plaza Premium — Satellite C',
            zoneId: 'sat-center', zoneLabel: 'Satellite Building C Mezzanine Level (also Contact Pier G)', zoneLabelFr: 'Mezzanine du Satellite C (et jetée G)',
            locationDescription: 'Flagship Malaysia Airlines Golden Lounge, Sky Suite & Plaza Premium First lounges.',
            locationDescriptionFr: 'Grand salon Malaysia Airlines Golden et salons Plaza Premium.',
            xPercent: 56, yPercent: 38
          },
          {
            id: 'kul-fc1', category: 'FOOD_COFFEE', name: 'OldTown White Coffee, Marrybrown & Dining Loft — Satellite C', nameFr: 'OldTown White Coffee et restauration halal — Satellite C',
            zoneId: 'sat-center', zoneLabel: 'Satellite Building C Central Atrium & Mezzanine', zoneLabelFr: 'Atrium central et mezzanine du Satellite C',
            locationDescription: '24/7 Malaysian laksa, OldTown White Coffee, Burger King, and halal cafés.',
            locationDescriptionFr: 'Spécialités malaisiennes 24 h/24, OldTown White Coffee et cafés.',
            xPercent: 50, yPercent: 42
          },
          {
            id: 'kul-ph1', category: 'PHARMACY', name: 'Watsons & Caring Pharmacy — T1 Main & Satellite C', nameFr: 'Pharmacies Watsons et Caring — T1 et Satellite C',
            zoneId: 'main-gh', zoneLabel: 'Satellite C shopping ring & Contact Pier', zoneLabelFr: 'Galerie Satellite C et jetée principale',
            locationDescription: 'Watsons & Caring drugstores for travel remedies and personal care.',
            locationDescriptionFr: 'Pharmacies Watsons et Caring pour médicaments sans ordonnance et soins.',
            xPercent: 24, yPercent: 40
          },
          {
            id: 'kul-nu1', category: 'NURSING', name: 'Baby Care & Nursing Rooms — Contact Pier & Satellite', nameFr: 'Salles soins bébé et allaitement — T1 et Satellite',
            zoneId: 'main-gh', zoneLabel: 'Beside main washroom corridors in Contact & Satellite piers', zoneLabelFr: 'À côté des toilettes dans chaque bâtiment',
            locationDescription: 'Private baby nursing rooms with changing counters.',
            locationDescriptionFr: 'Cabines privées d’allaitement avec tables à langer.',
            xPercent: 26, yPercent: 60
          },
          {
            id: 'kul-pr1', category: 'PRAYER', name: 'Surau / Muslim Prayer Rooms & Ablutions — T1', nameFr: 'Salles de prière Surau et ablutions — T1',
            zoneId: 'sat-outer', zoneLabel: 'Every Satellite C wing & Contact Pier Level 3/4', zoneLabelFr: 'Dans chaque aile Satellite C et jetée principale',
            locationDescription: 'Clean 24h Surau prayer rooms with dedicated ablution rooms throughout KLIA T1.',
            locationDescriptionFr: 'Salles de prière Surau propres avec ablutions 24 h/24.',
            xPercent: 78, yPercent: 38
          },
          {
            id: 'kul-atm1', category: 'ATM_CURRENCY', name: 'Maybank / CIMB MYR ATMs & Travelex — KLIA T1', nameFr: 'Guichets MYR Maybank / CIMB et change — KLIA T1',
            zoneId: 'sat-center', zoneLabel: 'Satellite C Atrium & Main Terminal Arrivals', zoneLabelFr: 'Atrium Satellite C et Arrivées T1',
            locationDescription: 'Malaysian Ringgit (MYR) ATMs and 24/7 currency exchange booths.',
            locationDescriptionFr: 'Distributeurs de ringgits (MYR) et bureaux de change 24 h/24.',
            xPercent: 48, yPercent: 52
          },
          {
            id: 'kul-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage — KLIA T1 Arrivals Level 3', nameFr: 'Consigne bagages — Arrivées KLIA T1 Niveau 3',
            zoneId: 'main-gh', zoneLabel: 'Level 3 Public Arrivals Hall near Bus/Rail exits', zoneLabelFr: 'Hall Arrivées Niveau 3',
            locationDescription: '24/7 attended baggage storage office at KLIA Terminal 1.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'kul-ex1', category: 'EXITS_GROUND', name: 'KLIA Ekspres High-Speed Rail to KL Sentral — Level 1', nameFr: 'Train rapide KLIA Ekspres vers KL Sentral — Niveau 1',
            zoneId: 'main-gh', zoneLabel: 'Level 1 Rail Station beneath Main Terminal Building', zoneLabelFr: 'Gare Niveau 1 sous le bâtiment principal',
            locationDescription: '28-minute non-stop KLIA Ekspres train straight into Kuala Lumpur KL Sentral.',
            locationDescriptionFr: 'Train direct sans arrêt en 28 min vers KL Sentral.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'BOM',
    city: 'Mumbai',
    cityFr: 'Mumbai',
    country: 'India',
    countryFr: 'Inde',
    airportName: 'Chhatrapati Shivaji Maharaj International Airport',
    airportNameFr: 'Aéroport international Chhatrapati-Shivaji-Maharaj de Mumbai',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['mumbai', 'bombay', 'bom', 'csmia'],
    terminals: [
      {
        id: 'bom-t2',
        slug: 'mumbai-terminal-2',
        terminalName: 'Terminal 2 (International Piers Level 3/4: Gates 41–88)',
        terminalNameFr: 'Aérogare 2 (Jetées internationales : Portes 41–88)',
        layoutType: 'CONCOURSE_Y',
        centerLat: 19.0974,
        centerLng: 72.8745,
        airsideNote: 'Central Security & Immigration opens onto the grand Level 3 Jaya He Museum Retail Atrium branching to East and West International Piers.',
        airsideNoteFr: 'Le contrôle central et l’immigration débouchent sur l’atrium Jaya He et les jetées internationales Est et Ouest.',
        securityCheckpointLabel: 'Terminal 2 International Security & Emigration',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration internationale A2',
        gateZones: [
          { id: 't2-west', label: 'West Pier (Gates 41–53)', labelFr: 'Jetée Ouest (Portes 41–53)', gateRange: '41–53', xPercent: 22, yPercent: 52, widthPercent: 22, lat: 19.0992, lng: 72.8726 },
          { id: 't2-atrium', label: 'Central Atrium (Gates 61–69)', labelFr: 'Atrium central (Portes 61–69)', gateRange: '61–69', xPercent: 50, yPercent: 34, widthPercent: 24, lat: 19.0974, lng: 72.8745 },
          { id: 't2-east', label: 'East Pier (Gates 70–88)', labelFr: 'Jetée Est (Portes 70–88)', gateRange: '70–88', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 19.0956, lng: 72.8768 }
        ],
        amenities: [
          {
            id: 'bom-w1', category: 'WATER', name: 'RO Drinking Water Stations — Piers & Atrium', nameFr: 'Fontaines d’eau filtrée RO — Atrium et Jetées',
            zoneId: 't2-atrium', zoneLabel: 'Near restroom corridors at Atrium & Gates 44 / 74', zoneLabelFr: 'Près des toilettes Atrium et portes 44 / 74',
            locationDescription: 'Purified RO chilled drinking water fountains free across airside.',
            locationDescriptionFr: 'Fontaines gratuites d’eau potable purifiée après la sûreté.',
            isColdFiltered: true, xPercent: 50, yPercent: 28
          },
          {
            id: 'bom-r1', category: 'RESTROOM', name: 'PRM & Family Restrooms — West, Atrium & East', nameFr: 'Toilettes accessibles et familiales — Ouest, Atrium et Est',
            zoneId: 't2-west', zoneLabel: 'Near Gates 45, 65 & 76', zoneLabelFr: 'Près des portes 45, 65 et 76',
            locationDescription: 'Wheelchair-accessible washrooms and baby care rooms.',
            locationDescriptionFr: 'Toilettes accessibles et salles soins bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62
          },
          {
            id: 'bom-p1', category: 'POWER', name: 'Charging Pillars & Business Desks — T2 Piers', nameFr: 'Bornes de recharge et bureaux — Jetées T2',
            zoneId: 't2-east', zoneLabel: 'Gate seating hubs across Gates 41–88', zoneLabelFr: 'Zones d’attente portes 41–88',
            locationDescription: 'Universal 230V multi-pin sockets and USB ports built into seating islands.',
            locationDescriptionFr: 'Prises universelles 230 V et ports USB.',
            xPercent: 78, yPercent: 60
          },
          {
            id: 'bom-lg1', category: 'LOUNGE', name: 'Adani Lounge (East & West) & Loyalty Lounge — T2 Level 3/4', nameFr: 'Salons Adani Lounge (Est/Ouest) et Loyalty — T2',
            zoneId: 't2-atrium', zoneLabel: 'Level 3 East & Level 4 West overlooking Duty-Free Atrium', zoneLabelFr: 'Niveaux 3 Est et 4 Ouest au-dessus du Duty Free',
            locationDescription: 'Flagship Adani Lounge East & West serving international Business/First & Priority Pass travelers.',
            locationDescriptionFr: 'Grands salons Adani internationaux et salon Loyalty.',
            xPercent: 48, yPercent: 38
          },
          {
            id: 'bom-fc1', category: 'FOOD_COFFEE', name: 'Level 3 Food Court, Irish House & Starbucks — BOM T2', nameFr: 'Aire de restauration T2, cuisine indienne et Starbucks',
            zoneId: 't2-atrium', zoneLabel: 'Central Duty-Free Atrium & East/West food hubs', zoneLabelFr: 'Atrium central et pôles restauration Est/Ouest',
            locationDescription: '24/7 Mumbai street-food classics, Indian curries, Starbucks & fast-food counters.',
            locationDescriptionFr: 'Spécialités de Mumbai 24 h/24, Starbucks et restauration rapide.',
            xPercent: 54, yPercent: 42
          },
          {
            id: 'bom-ph1', category: 'PHARMACY', name: 'Apollo / Guardian Airport Pharmacy — T2 Airside', nameFr: 'Pharmacie Apollo / Guardian — T2',
            zoneId: 't2-atrium', zoneLabel: 'Past Immigration in Central Retail Atrium', zoneLabelFr: 'Atrium commercial après l’immigration',
            locationDescription: '24/7 pharmacist counter stocking OTC medications and first-aid kits.',
            locationDescriptionFr: 'Pharmacie ouverte 24 h/24 pour médicaments et premiers soins.',
            xPercent: 44, yPercent: 32
          },
          {
            id: 'bom-nu1', category: 'NURSING', name: 'Baby Care & Nursing Rooms — T2 Piers', nameFr: 'Salles soins bébé et allaitement — T2',
            zoneId: 't2-east', zoneLabel: 'Adjacent to restroom corridors near Gates 46, 65 & 76', zoneLabelFr: 'Près des toilettes portes 46, 65 et 76',
            locationDescription: 'Private baby feeding cabins with changing counters.',
            locationDescriptionFr: 'Cabines d’allaitement privées avec table à langer.',
            xPercent: 76, yPercent: 44
          },
          {
            id: 'bom-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — T2 International', nameFr: 'Salle de prière multiconfessionnelle — T2',
            zoneId: 't2-atrium', zoneLabel: 'Central T2 Departures Level 4 quiet zone', zoneLabelFr: 'Zone calme Départs Niveau 4',
            locationDescription: '24-hour multi-faith prayer and meditation space.',
            locationDescriptionFr: 'Salle calme de prière accessible 24 h/24.',
            xPercent: 52, yPercent: 50
          },
          {
            id: 'bom-sm1', category: 'SMOKING', name: 'Enclosed Smoking Lounges — East & West Piers', nameFr: 'Salons fumeurs ventilés — Jetées Est et Ouest',
            zoneId: 't2-west', zoneLabel: 'Near Gate 47 & Gate 75 concourses', zoneLabelFr: 'Près des portes 47 et 75',
            locationDescription: 'Ventilated enclosed airside smoking rooms.',
            locationDescriptionFr: 'Salons fumeurs intérieurs ventilés.',
            xPercent: 20, yPercent: 40
          },
          {
            id: 'bom-atm1', category: 'ATM_CURRENCY', name: 'Kotak / ICICI INR ATMs & Thomas Cook FX — T2', nameFr: 'Guichets INR Kotak / ICICI et Thomas Cook — T2',
            zoneId: 't2-atrium', zoneLabel: 'Central Retail Atrium & T2 International Arrivals', zoneLabelFr: 'Atrium central et Arrivées T2',
            locationDescription: 'Indian Rupee (INR) cash machines and 24h currency desks.',
            locationDescriptionFr: 'Distributeurs de roupies (INR) et change 24 h/24.',
            xPercent: 46, yPercent: 46
          },
          {
            id: 'bom-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage — T2 Arrivals P4 Plaza', nameFr: 'Consigne bagages — Arrivées T2 Niveau P4',
            zoneId: 't2-west', zoneLabel: 'T2 Arrivals Level P4 Forecourt / Transport Hub', zoneLabelFr: 'Arrivées T2 Niveau P4',
            locationDescription: 'Attended baggage storage counter at Terminal 2 Arrivals.',
            locationDescriptionFr: 'Consigne bagages sécurisée aux Arrivées T2.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'bom-ex1', category: 'EXITS_GROUND', name: 'Mumbai Metro Line 3 (CSMIA T2), Prepaid Taxis & Uber/Ola', nameFr: 'Métro Mumbai Ligne 3 (CSMIA T2), Taxis et VTC — T2',
            zoneId: 't2-west', zoneLabel: 'T2 Multi-Level Car Park Ground Transport Hub (P4)', zoneLabelFr: 'Pôle transport P4 sous l’aérogare 2',
            locationDescription: 'Mumbai Metro Aqua Line 3 station at T2 plus official prepaid taxis and ride-hail pickup zone.',
            locationDescriptionFr: 'Métro Aqua Line 3 à T2, taxis prépayés et zone VTC.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'MNL',
    city: 'Manila',
    cityFr: 'Manille',
    country: 'Philippines',
    countryFr: 'Philippines',
    airportName: 'Ninoy Aquino International Airport (NAIA)',
    airportNameFr: 'Aéroport international Ninoy-Aquino de Manille (NAIA)',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['manila', 'manille', 'naia', 'mnl'],
    terminals: [
      {
        id: 'mnl-t1',
        slug: 'manila-terminal-1',
        terminalName: 'Terminal 1 (East & West International Concourses: Gates 1–16)',
        terminalNameFr: 'Aérogare 1 (Halls internationaux Est et Ouest : Portes 1–16)',
        layoutType: 'DUAL_PIER',
        centerLat: 14.5086,
        centerLng: 121.0011,
        airsideNote: 'Main departures immigration hall divides into the West Wing (Gates 1–7, 15) and East Wing (Gates 8–14, 16) with central seating and duty-free corridors.',
        airsideNoteFr: 'Le contrôle des passeports mène aux ailes Ouest (portes 1–7, 15) et Est (portes 8–14, 16) reliées par le hall central.',
        securityCheckpointLabel: 'NAIA T1 Final Security & Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté final et immigration NAIA T1',
        gateZones: [
          { id: 't1-west', label: 'West Wing (Gates 1–7, 15)', labelFr: 'Aile Ouest (Portes 1–7, 15)', gateRange: '1–7, 15', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 14.5089, lng: 120.9992 },
          { id: 't1-center', label: 'Central Hall & Lounges', labelFr: 'Hall central et Salons', gateRange: 'Central', xPercent: 50, yPercent: 32, widthPercent: 22, lat: 14.5086, lng: 121.0011 },
          { id: 't1-east', label: 'East Wing (Gates 8–14, 16)', labelFr: 'Aile Est (Portes 8–14, 16)', gateRange: '8–14, 16', xPercent: 76, yPercent: 48, widthPercent: 24, lat: 14.5083, lng: 121.0031 }
        ],
        amenities: [
          {
            id: 'mnl-w1', category: 'WATER', name: 'Drinking Water Dispensers — East & West Wings', nameFr: 'Fontaines d’eau potable — Ailes Est et Ouest',
            zoneId: 't1-center', zoneLabel: 'Beside Central & Gate 5 / Gate 10 washroom blocks', zoneLabelFr: 'Près des toilettes centrales et portes 5 / 10',
            locationDescription: 'Filtered chilled & hot water dispensers airside past final security.',
            locationDescriptionFr: 'Distributeurs d’eau filtrée fraîche et chaude après la sûreté.',
            isColdFiltered: true, xPercent: 50, yPercent: 26
          },
          {
            id: 'mnl-r1', category: 'RESTROOM', name: 'Accessible & Baby Care Washrooms — Gates 4, 9 & Central', nameFr: 'Toilettes accessibles et soins bébé — Portes 4, 9 et Centre',
            zoneId: 't1-west', zoneLabel: 'West & East Wing restroom corridors', zoneLabelFr: 'Couloirs sanitaires Ouest et Est',
            locationDescription: 'PWD-accessible restrooms and diaper changing stations.',
            locationDescriptionFr: 'Toilettes accessibles PMR et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 62
          },
          {
            id: 'mnl-p1', category: 'POWER', name: 'Charging Stations & Type A/B Outlets — Gates 1–16', nameFr: 'Bornes de recharge Type A/B — Portes 1–16',
            zoneId: 't1-east', zoneLabel: 'Central Departure Gallery & Gate holdroom charging stands', zoneLabelFr: 'Galerie centrale et bornes d’embarquement',
            locationDescription: '220V Type A/B sockets (fits standard North American 2-prong plugs) & USB.',
            locationDescriptionFr: 'Prises 220 V Type A/B (compatibles fiches nord-américaines) et ports USB.',
            xPercent: 76, yPercent: 60
          },
          {
            id: 'mnl-lg1', category: 'LOUNGE', name: 'Philippine Airlines Mabuhay Lounge & PAGSS Lounge — T1', nameFr: 'Salons PAL Mabuhay et PAGSS — T1',
            zoneId: 't1-center', zoneLabel: 'Pre-Departure Mezzanine Level 4 (PAL Mabuhay, PAGSS & Marhaba)', zoneLabelFr: 'Mezzanine Niveau 4 (PAL Mabuhay, PAGSS et Marhaba)',
            locationDescription: 'PAL Mabuhay International Lounge plus 24h PAGSS & Marhaba lounges for Priority Pass/status.',
            locationDescriptionFr: 'Salon Philippine Airlines Mabuhay et salons PAGSS / Marhaba 24 h/24.',
            xPercent: 48, yPercent: 34
          },
          {
            id: 'mnl-fc1', category: 'FOOD_COFFEE', name: 'Jollibee, Seattle’s Best Coffee & Departure Food Court — T1', nameFr: 'Jollibee, cafés et aire de restauration — T1',
            zoneId: 't1-center', zoneLabel: 'Central Airside Dining Hall & West/East gate kiosks', zoneLabelFr: 'Hall restauration central et kiosques Ouest/Est',
            locationDescription: '24/7 Filipino snacks, noodle bars, coffee counters, and duty-free snacks.',
            locationDescriptionFr: 'Restauration philippine 24 h/24, cafés et comptoirs rapides.',
            xPercent: 54, yPercent: 40
          },
          {
            id: 'mnl-ph1', category: 'PHARMACY', name: 'Medical Clinic & Travel Pharmacy Kiosk — T1', nameFr: 'Clinique médicale et produits de pharmacie — T1',
            zoneId: 't1-west', zoneLabel: 'Departure Lobby & Arrivals Medical Desk', zoneLabelFr: 'Hall Départs et poste médical Arrivées',
            locationDescription: '24/7 airport medical station and OTC travel medication kiosk.',
            locationDescriptionFr: 'Poste médical 24 h/24 et médicaments de voyage sans ordonnance.',
            xPercent: 18, yPercent: 40
          },
          {
            id: 'mnl-nu1', category: 'NURSING', name: 'Mother & Baby Nursing Room — T1 Central', nameFr: 'Salle d’allaitement mère-enfant — Centre T1',
            zoneId: 't1-center', zoneLabel: 'Near Central Washrooms & Gate 8 corridor', zoneLabelFr: 'Près des toilettes centrales et porte 8',
            locationDescription: 'Private breastfeeding & infant-care cabin past security.',
            locationDescriptionFr: 'Cabine privée pour l’allaitement et le change des bébés.',
            xPercent: 46, yPercent: 44
          },
          {
            id: 'mnl-pr1', category: 'PRAYER', name: 'Chapel & Muslim Prayer Room — T1', nameFr: 'Chapelle et salle de prière — T1',
            zoneId: 't1-east', zoneLabel: 'Interfaith Prayer Room & Chapel near Main Departures', zoneLabelFr: 'Salle de prière interconfessionnelle et chapelle',
            locationDescription: 'Quiet prayer room and Catholic chapel accessible in Terminal 1.',
            locationDescriptionFr: 'Salle de prière calme et chapelle accessibles dans le terminal 1.',
            xPercent: 78, yPercent: 40
          },
          {
            id: 'mnl-atm1', category: 'ATM_CURRENCY', name: 'BDO / PNB PHP ATMs & Currency Exchange — T1', nameFr: 'Guichets PHP BDO / PNB et bureaux de change — T1',
            zoneId: 't1-center', zoneLabel: 'Departures Concourse & Arrivals Exit Hall', zoneLabelFr: 'Hall Départs et sortie Arrivées',
            locationDescription: 'Philippine Peso (PHP) ATMs and official bank foreign exchange counters.',
            locationDescriptionFr: 'Distributeurs de pesos philippins (PHP) et change bancaire.',
            xPercent: 52, yPercent: 48
          },
          {
            id: 'mnl-inf1', category: 'INFO_TRANSIT', name: 'MIAA Help Desk & Inter-Terminal Shuttle Bus (T1–T3)', nameFr: 'Accueil MIAA et navette inter-terminaux (T1–T3)',
            zoneId: 't1-west', zoneLabel: 'Arrivals Curbside Bay for Inter-Terminal Transfer Shuttle', zoneLabelFr: 'Zone Arrivées pour navette entre terminaux',
            locationDescription: 'Free MIAA airside/landside inter-terminal bus linking NAIA Terminals 1, 2, 3 & 4.',
            locationDescriptionFr: 'Navette gratuite reliant les terminaux NAIA 1, 2, 3 et 4.',
            xPercent: 18, yPercent: 52
          },
          {
            id: 'mnl-bag1', category: 'BAGGAGE', name: 'Luggage Assistance & Arrivals Baggage Hall — T1', nameFr: 'Assistance bagages et Arrivées — T1',
            zoneId: 't1-west', zoneLabel: 'Lower Level Arrivals Extension & Reclaim Hall', zoneLabelFr: 'Niveau Arrivées et livraison bagages',
            locationDescription: 'International baggage reclaim carousels and customs inspection hall.',
            locationDescriptionFr: 'Carrousels bagages internationaux et zone douanière.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'mnl-ex1', category: 'EXITS_GROUND', name: 'NAIA Coupon / Yellow Metered Taxis, Grab & UBE Express Bus', nameFr: 'Taxis officiels, Grab et bus UBE Express — T1',
            zoneId: 't1-west', zoneLabel: 'Lower Arrivals Extension Bays (Grab / Official Taxis / Bus)', zoneLabelFr: 'Niveau Arrivées (Zone Grab, taxis jaunes et bus UBE)',
            locationDescription: 'Official yellow metered taxis, Grab ride-hailing booth, and UBE Express shuttle to Makati/BGC.',
            locationDescriptionFr: 'Taxis officiels, borne Grab et navettes UBE Express vers Makati/BGC.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  }
];
