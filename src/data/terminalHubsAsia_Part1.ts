import { RawHubInput } from './terminalHubsHelpers';

export const ASIA_HUBS_PART1: RawHubInput[] = [
  {
    code: 'HND',
    city: 'Tokyo',
    cityFr: 'Tokyo',
    country: 'Japan',
    countryFr: 'Japon',
    airportName: 'Tokyo Haneda Airport',
    airportNameFr: 'Aéroport de Tokyo-Haneda',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['tokyo', 'haneda', 'hnd'],
    terminals: [
      {
        id: 'hnd-t3',
        slug: 'tokyo-haneda-terminal-3',
        terminalName: 'Terminal 3 (International Gates 105–114 & 140–149)',
        terminalNameFr: 'Aérogare 3 (Portes internationales 105–114 et 140–149)',
        layoutType: 'Y_HUB',
        centerLat: 35.5446,
        centerLng: 139.7681,
        airsideNote: 'Central security & immigration opens into Main Concourse (105–114) and North Wing extension (140–149).',
        airsideNoteFr: 'Le contrôle central et l’immigration mènent au hall principal (105–114) et à l’aile nord (140–149).',
        securityCheckpointLabel: 'Terminal 3 Central Security & Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté central et immigration Aérogare 3',
        gateZones: [
          { id: 't3-south', label: 'South Wing (Gates 105–109)', labelFr: 'Aile sud (Portes 105–109)', gateRange: '105–109', xPercent: 22, yPercent: 52, widthPercent: 22, lat: 35.5432, lng: 139.7662 },
          { id: 't3-center', label: 'Central Concourse (110–114)', labelFr: 'Hall central (110–114)', gateRange: '110–114', xPercent: 50, yPercent: 34, widthPercent: 22, lat: 35.5448, lng: 139.7682 },
          { id: 't3-north', label: 'North Wing (Gates 140–149)', labelFr: 'Aile nord (Portes 140–149)', gateRange: '140–149', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 35.5469, lng: 139.7704 }
        ],
        amenities: [
          {
            id: 'hnd-w1', category: 'WATER', name: 'My-Bottle Water Station — Gate 111 / 112', nameFr: 'Station d’eau potable — Portes 111 / 112',
            zoneId: 't3-center', zoneLabel: 'Central concourse beside restrooms near Gate 112', zoneLabelFr: 'Allée centrale près des toilettes porte 112',
            locationDescription: 'Filtered cold/room-temp drinking water & bottle filler.',
            locationDescriptionFr: 'Fontaine d’eau filtrée froide et remplissage de gourdes.',
            isColdFiltered: true, xPercent: 50, yPercent: 28,
            distancesFromZones: { 't3-south': 125, 't3-center': 40, 't3-north': 160 }
          },
          {
            id: 'hnd-w2', category: 'WATER', name: 'Drinking Water Station — North Wing 143', nameFr: 'Fontaine d’eau — Aile nord 143',
            zoneId: 't3-north', zoneLabel: 'Near Gate 143 corridor', zoneLabelFr: 'Près du couloir porte 143',
            locationDescription: 'Free bottle refill station in the North Wing concourse.',
            locationDescriptionFr: 'Station de remplissage gratuite dans l’aile nord.',
            isColdFiltered: true, xPercent: 78, yPercent: 40,
            distancesFromZones: { 't3-south': 290, 't3-center': 165, 't3-north': 40 }
          },
          {
            id: 'hnd-r1', category: 'RESTROOM', name: 'Multi-Purpose Restrooms & Baby Care — 108 & 144', nameFr: 'Toilettes universelles et soins bébé — 108 et 144',
            zoneId: 't3-south', zoneLabel: 'Near Gate 108 corridor', zoneLabelFr: 'Près du couloir porte 108',
            locationDescription: 'Accessible ostomate/wheelchair suite, nursing room, and baby bed.',
            locationDescriptionFr: 'Cabine universelle accessible, salle d’allaitement et table à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 64,
            distancesFromZones: { 't3-south': 40, 't3-center': 130, 't3-north': 295 }
          },
          {
            id: 'hnd-p1', category: 'POWER', name: 'Work Desks & 100V Type A / USB — T3 Concourse', nameFr: 'Comptoirs prises Type A / USB — Hall T3',
            zoneId: 't3-center', zoneLabel: 'Central concourse window desks (110–114)', zoneLabelFr: 'Bureaux face aux pistes (110–114)',
            locationDescription: 'Type A 100V outlets (compatible with North American 2-prong plugs) and USB.',
            locationDescriptionFr: 'Prises Type A 100 V (compatibles fiches nord-américaines 2 broches) et USB.',
            xPercent: 54, yPercent: 46,
            distancesFromZones: { 't3-south': 120, 't3-center': 30, 't3-north': 150 }
          },
          {
            id: 'hnd-lg1', category: 'LOUNGE', name: 'ANA Lounge, JAL Sakura Lounge & TIAT Lounge — T3', nameFr: 'Salons ANA, JAL Sakura et TIAT Lounge — T3',
            zoneId: 't3-center', zoneLabel: 'Central Airside Upper Level near Gate 110 & 112', zoneLabelFr: 'Niveau supérieur central près portes 110 et 112',
            locationDescription: 'ANA Suite/Lounge near Gate 110, JAL Sakura Lounge near Gate 112, and TIAT/Cathay lounges.',
            locationDescriptionFr: 'Salons ANA (près porte 110), JAL Sakura (près porte 112) et salon TIAT.',
            xPercent: 48, yPercent: 32
          },
          {
            id: 'hnd-fc1', category: 'FOOD_COFFEE', name: 'Tokyo Sky Kitchen Food Court & Edo Koji — T3', nameFr: 'Tokyo Sky Kitchen et Edo Koji — T3',
            zoneId: 't3-center', zoneLabel: 'Airside Central Food Court (Gate 109–111) & Landside Edo Koji', zoneLabelFr: 'Aire de restauration centrale (109–111) et Edo Koji',
            locationDescription: '24h ramen, sushi, udon counters, matcha cafés, and 7-Eleven/Air Lawson.',
            locationDescriptionFr: 'Ramen, sushis, cafés japonais et dépanneurs ouverts tard.',
            xPercent: 52, yPercent: 38
          },
          {
            id: 'hnd-ph1', category: 'PHARMACY', name: 'Matsumoto Kiyoshi Pharmacy — T3 Central', nameFr: 'Pharmacie Matsumoto Kiyoshi — T3 Centre',
            zoneId: 't3-center', zoneLabel: 'Past Passport Control Duty-Free Plaza & Landside 4F', zoneLabelFr: 'Place centrale après passeports et niveau public 4F',
            locationDescription: 'Japanese drugstore carrying OTC medications, masks, and travel essentials.',
            locationDescriptionFr: 'Pharmacie japonaise pour médicaments sans ordonnance et articles de voyage.',
            xPercent: 44, yPercent: 36
          },
          {
            id: 'hnd-nu1', category: 'NURSING', name: 'Baby Nursing & Hot Water Formula Rooms — T3', nameFr: 'Salles d’allaitement et eau chaude bébé — T3',
            zoneId: 't3-south', zoneLabel: 'Near Gates 108, 112 & 144', zoneLabelFr: 'Près des portes 108, 112 et 144',
            locationDescription: 'Private Japanese-standard nursing suites with 70°C formula water dispensers.',
            locationDescriptionFr: 'Cabines d’allaitement privées avec distributeurs d’eau chaude pour biberons.',
            xPercent: 26, yPercent: 58
          },
          {
            id: 'hnd-pr1', category: 'PRAYER', name: 'Haneda Prayer Room (Wudu Ablution) — T3 Airside & 3F', nameFr: 'Salle de prière et ablutions — T3',
            zoneId: 't3-north', zoneLabel: 'Near Gate 140–142 corridor & Departures Lobby 3F', zoneLabelFr: 'Près portes 140–142 et hall 3F',
            locationDescription: 'Clean quiet prayer room equipped with dedicated wudu washing area.',
            locationDescriptionFr: 'Salle de prière propre et calme équipée pour les ablutions.',
            xPercent: 74, yPercent: 46
          },
          {
            id: 'hnd-kp1', category: 'KIDS_PLAY', name: 'Kids Space — T3 Gates 111 & 146', nameFr: 'Aire de jeux enfants — T3 Portes 111 et 146',
            zoneId: 't3-north', zoneLabel: 'Central concourse near Gate 111 & North Wing 146', zoneLabelFr: 'Hall central porte 111 et aile nord 146',
            locationDescription: 'Padded indoor play corner and free strollers for transit families.',
            locationDescriptionFr: 'Coin de jeux intérieur et poussettes en libre-service.',
            xPercent: 80, yPercent: 60
          },
          {
            id: 'hnd-sm1', category: 'SMOKING', name: 'Airside Smoking Rooms — South, Center & North', nameFr: 'Salons fumeurs ventilés — Sud, Centre et Nord',
            zoneId: 't3-south', zoneLabel: 'Near Gates 107, 112 & 143', zoneLabelFr: 'Près des portes 107, 112 et 143',
            locationDescription: 'Ventilated indoor smoking rooms positioned near each wing.',
            locationDescriptionFr: 'Espaces fumeurs intérieurs ventilés dans chaque aile.',
            xPercent: 20, yPercent: 42
          },
          {
            id: 'hnd-atm1', category: 'ATM_CURRENCY', name: 'Seven Bank / MUFG JPY ATMs & Currency Exchange', nameFr: 'Guichets Seven Bank JPY et bureaux de change',
            zoneId: 't3-center', zoneLabel: 'Central Duty-Free corridor & Arrivals 2F', zoneLabelFr: 'Galerie centrale et Arrivées 2F',
            locationDescription: 'International-card friendly Seven Bank JPY ATMs and Travelex desks.',
            locationDescriptionFr: 'Distributeurs Seven Bank (cartes étrangères acceptées) et bureaux de change.',
            xPercent: 46, yPercent: 42
          },
          {
            id: 'hnd-bag1', category: 'BAGGAGE', name: 'JAL ABC / Baggage Storage & Yamato Delivery — T3', nameFr: 'Consigne bagages et livraison Yamato (Takkyubin) — T3',
            zoneId: 't3-south', zoneLabel: '2F Arrivals Lobby & 3F Departures Lobby', zoneLabelFr: 'Hall Arrivées 2F et Départs 3F',
            locationDescription: 'Temporary baggage storage plus same/next-day hotel courier delivery counters.',
            locationDescriptionFr: 'Consigne temporaire et service d’envoi de bagages vers les hôtels.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'hnd-ex1', category: 'EXITS_GROUND', name: 'Tokyo Monorail & Keikyu Line Rail — Haneda T3', nameFr: 'Monorail de Tokyo et train Keikyu Line — T3',
            zoneId: 't3-south', zoneLabel: 'Directly connected to T3 Arrivals Lobby 2F', zoneLabelFr: 'Accès direct depuis le hall Arrivées 2F',
            locationDescription: '13-minute Monorail to Hamamatsuchō (JR Yamanote) and direct Keikyu express to Shinagawa.',
            locationDescriptionFr: 'Monorail rapide vers Hamamatsuchō et ligne Keikyu directe vers Shinagawa.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'KIX',
    city: 'Osaka',
    cityFr: 'Osaka',
    country: 'Japan',
    countryFr: 'Japon',
    airportName: 'Kansai International Airport',
    airportNameFr: 'Aéroport international du Kansai',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['osaka', 'kansai', 'kix', 'kyoto'],
    terminals: [
      {
        id: 'kix-t1',
        slug: 'osaka-kansai-terminal-1',
        terminalName: 'Terminal 1 (North Wing 1–16 & South Wing 26–41)',
        terminalNameFr: 'Aérogare 1 (Aile Nord 1–16 et Aile Sud 26–41)',
        layoutType: 'DUAL_WING',
        centerLat: 34.4342,
        centerLng: 135.2442,
        airsideNote: 'Central International Concourse links via Wing Shuttle automated people mover to North Wing (1–16) and South Wing (26–41).',
        airsideNoteFr: 'Le hall central international est relié par la navette Wing Shuttle aux ailes Nord (1–16) et Sud (26–41).',
        securityCheckpointLabel: 'Terminal 1 International Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports internationaux A1',
        gateZones: [
          { id: 'kix-north', label: 'North Wing (Gates 1–16)', labelFr: 'Aile Nord (Portes 1–16)', gateRange: '1–16', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 34.4388, lng: 135.2485 },
          { id: 'kix-center', label: 'Main Intl Plaza (17–25)', labelFr: 'Place centrale internationale (17–25)', gateRange: '17–25', xPercent: 50, yPercent: 32, widthPercent: 22, lat: 34.4342, lng: 135.2442 },
          { id: 'kix-south', label: 'South Wing (Gates 26–41)', labelFr: 'Aile Sud (Portes 26–41)', gateRange: '26–41', xPercent: 78, yPercent: 48, widthPercent: 22, lat: 34.4295, lng: 135.2398 }
        ],
        amenities: [
          {
            id: 'kix-w1', category: 'WATER', name: 'Water Refill Fountain — Main Plaza & Wing Shuttles', nameFr: 'Fontaine d’eau — Place centrale et navettes',
            zoneId: 'kix-center', zoneLabel: 'Central International Plaza near Gate 20', zoneLabelFr: 'Place centrale près de la porte 20',
            locationDescription: 'Drinking water & bottle refill fountain in the renovated international zone.',
            locationDescriptionFr: 'Fontaine d’eau potable dans la zone internationale rénovée.',
            isColdFiltered: true, xPercent: 50, yPercent: 26,
            distancesFromZones: { 'kix-north': 240, 'kix-center': 45, 'kix-south': 245 }
          },
          {
            id: 'kix-r1', category: 'RESTROOM', name: 'Multi-Purpose Restrooms & Nursing Room — North & South', nameFr: 'Toilettes universelles et allaitement — Nord et Sud',
            zoneId: 'kix-north', zoneLabel: 'North Wing center near Gate 8', zoneLabelFr: 'Centre aile Nord près porte 8',
            locationDescription: 'Wheelchair-accessible toilet, baby bed, and nursery suite.',
            locationDescriptionFr: 'Toilettes accessibles aux fauteuils roulants et salle bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 60,
            distancesFromZones: { 'kix-north': 40, 'kix-center': 245, 'kix-south': 480 }
          },
          {
            id: 'kix-r2', category: 'RESTROOM', name: 'South Wing Accessible Restrooms — Gate 33', nameFr: 'Toilettes accessibles aile Sud — Porte 33',
            zoneId: 'kix-south', zoneLabel: 'South Wing center near Gate 33', zoneLabelFr: 'Centre aile Sud près porte 33',
            locationDescription: 'Accessible stalls and family baby changing room.',
            locationDescriptionFr: 'Cabines accessibles et espace à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 60,
            distancesFromZones: { 'kix-north': 485, 'kix-center': 250, 'kix-south': 40 }
          },
          {
            id: 'kix-p1', category: 'POWER', name: 'Laptop Counters & Type A / USB — KIX Airside', nameFr: 'Comptoirs prises Type A / USB — KIX',
            zoneId: 'kix-center', zoneLabel: 'Central plaza & Wing seating lounges', zoneLabelFr: 'Place centrale et salons d’embarquement',
            locationDescription: '100V Type A sockets and USB ports built into work counters.',
            locationDescriptionFr: 'Prises 100 V Type A et ports USB intégrés aux comptoirs.',
            xPercent: 54, yPercent: 44,
            distancesFromZones: { 'kix-north': 235, 'kix-center': 35, 'kix-south': 235 }
          },
          {
            id: 'kix-lg1', category: 'LOUNGE', name: 'KIX Lounge Kansai, Premium Lounge & ANA / JAL — T1', nameFr: 'Salons KIX Lounge Kansai, ANA et JAL — T1',
            zoneId: 'kix-center', zoneLabel: 'Renovated Central Intl Hall & North/South Wing lounges', zoneLabelFr: 'Hall central international et ailes Nord/Sud',
            locationDescription: 'New flagship KIX Lounge Kansai & Premium Lounge overlooking the tarmac.',
            locationDescriptionFr: 'Grands salons rénovés KIX Lounge Kansai et salons des compagnies.',
            xPercent: 46, yPercent: 34
          },
          {
            id: 'kix-fc1', category: 'FOOD_COFFEE', name: 'Taste of Kansai Food Court & Starbucks — T1', nameFr: 'Aire de restauration Taste of Kansai et cafés — T1',
            zoneId: 'kix-center', zoneLabel: 'Central International Mood Dining Plaza & Wing cafés', zoneLabelFr: 'Place centrale internationale et cafés des ailes',
            locationDescription: 'Osaka takoyaki, ramen bowls, Japanese cafés, and convenience kiosks.',
            locationDescriptionFr: 'Spécialités d’Osaka, ramen, cafés japonais et kiosques rapides.',
            xPercent: 52, yPercent: 38
          },
          {
            id: 'kix-ph1', category: 'PHARMACY', name: 'Cocokara Fine Pharmacy — T1 Central Plaza', nameFr: 'Pharmacie Cocokara Fine — T1 Place centrale',
            zoneId: 'kix-center', zoneLabel: 'Renovated Central Intl Shopping Zone', zoneLabelFr: 'Galerie commerciale centrale internationale',
            locationDescription: 'OTC medications, hydration drops, and travel skincare items.',
            locationDescriptionFr: 'Pharmacie japonaise pour médicaments sans ordonnance et soins.',
            xPercent: 44, yPercent: 28
          },
          {
            id: 'kix-nu1', category: 'NURSING', name: 'Nursing Rooms & Formula Water — T1', nameFr: 'Salles d’allaitement et eau chaude bébé — T1',
            zoneId: 'kix-north', zoneLabel: 'Central Plaza & North/South Wing hubs', zoneLabelFr: 'Place centrale et centres des ailes Nord/Sud',
            locationDescription: 'Private baby nursing cabins with cribs and formula hot-water stations.',
            locationDescriptionFr: 'Cabines d’allaitement privées avec eau chaude pour biberons.',
            xPercent: 26, yPercent: 56
          },
          {
            id: 'kix-pr1', category: 'PRAYER', name: 'Muslim-Friendly Prayer Room — T1 North & Central', nameFr: 'Salle de prière — T1 Nord et Centre',
            zoneId: 'kix-south', zoneLabel: 'Near North Wing station & Main Terminal 3F', zoneLabelFr: 'Près de la gare aile Nord et bâtiment principal 3F',
            locationDescription: '24h quiet multi-faith / Muslim prayer rooms with ablution sinks.',
            locationDescriptionFr: 'Salles de prière calmes équipées pour les ablutions.',
            xPercent: 74, yPercent: 42
          },
          {
            id: 'kix-kp1', category: 'KIDS_PLAY', name: 'KIX Kids Play Rooms — Central & Wings', nameFr: 'Aires de jeux enfants KIX — Centre et Ailes',
            zoneId: 'kix-center', zoneLabel: 'Adjacent to Main Intl Plaza gates', zoneLabelFr: 'Près des portes de la place centrale',
            locationDescription: 'Padded play spaces and complimentary terminal strollers.',
            locationDescriptionFr: 'Espaces de jeux couverts et poussettes gratuites.',
            xPercent: 56, yPercent: 28
          },
          {
            id: 'kix-sm1', category: 'SMOKING', name: 'Airside Smoking Rooms — Main Plaza & Wings', nameFr: 'Salons fumeurs — Place centrale et Ailes',
            zoneId: 'kix-north', zoneLabel: 'Near Gate 10, Gate 22 & Gate 34', zoneLabelFr: 'Près des portes 10, 22 et 34',
            locationDescription: 'Ventilated enclosed smoking booths across airside concourses.',
            locationDescriptionFr: 'Cabines fumeurs ventilées dans chaque zone.',
            xPercent: 20, yPercent: 40
          },
          {
            id: 'kix-atm1', category: 'ATM_CURRENCY', name: 'Seven Bank JPY ATMs & Kansai Exchange — T1', nameFr: 'Guichets Seven Bank JPY et change — T1',
            zoneId: 'kix-center', zoneLabel: 'Central Intl Mall & 1F Arrivals Hall', zoneLabelFr: 'Galerie centrale et Arrivées 1F',
            locationDescription: 'Foreign-card JPY ATMs and official bank currency exchange desks.',
            locationDescriptionFr: 'Distributeurs JPY acceptant cartes étrangères et comptoirs de change.',
            xPercent: 48, yPercent: 44
          },
          {
            id: 'kix-bag1', category: 'BAGGAGE', name: 'Kansai Baggage Storage & Coin Lockers — T1', nameFr: 'Consigne bagages et casiers — T1',
            zoneId: 'kix-center', zoneLabel: '1F North/South Arrivals & 4F Departures', zoneLabelFr: 'Arrivées 1F et Départs 4F',
            locationDescription: 'Attended baggage storage, Yamato hotel delivery, and coin lockers.',
            locationDescriptionFr: 'Consigne bagages, casiers et livraison vers les hôtels.',
            xPercent: 14, yPercent: 44
          },
          {
            id: 'kix-ex1', category: 'EXITS_GROUND', name: 'Kansai Airport Station (JR Haruka & Nankai Rapi:t)', nameFr: 'Gare Kansai Airport (JR Haruka vers Kyoto/Shin-Osaka & Nankai)',
            zoneId: 'kix-center', zoneLabel: 'Skybridge directly across from T1 2F', zoneLabelFr: 'Passerelle directe face au niveau 2F de T1',
            locationDescription: 'JR Haruka Express to Shin-Osaka & Kyoto; Nankai Rapi:t Express to Namba.',
            locationDescriptionFr: 'Trains directs JR Haruka vers Osaka/Kyoto et Nankai vers Namba.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'ICN',
    city: 'Seoul',
    cityFr: 'Séoul',
    country: 'South Korea',
    countryFr: 'Corée du Sud',
    airportName: 'Incheon International Airport',
    airportNameFr: 'Aéroport international d’Incheon',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['seoul', 'séoul', 'incheon', 'icn'],
    terminals: [
      {
        id: 'icn-t1',
        slug: 'seoul-incheon-terminal-1',
        terminalName: 'Terminal 1 (East Wing 1–24 & West Wing 25–50)',
        terminalNameFr: 'Aérogare 1 (Aile Est 1–24 et Aile Ouest 25–50)',
        layoutType: 'LINEAR',
        centerLat: 37.4494,
        centerLng: 126.4514,
        airsideNote: 'Main Terminal 1 airside hall spans Gates 1–50; automated Starline shuttle links underground to Concourse Satellite (101–132).',
        airsideNoteFr: 'Le hall principal dessert les portes 1–50; la navette souterraine relie le satellite (101–132).',
        securityCheckpointLabel: 'Terminal 1 Departures Security & Immigration (Zones 2–5)',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration Aérogare 1 (Zones 2–5)',
        gateZones: [
          { id: 't1-east', label: 'East Wing (Gates 1–20)', labelFr: 'Aile Est (Portes 1–20)', gateRange: '1–20', xPercent: 20, yPercent: 48, widthPercent: 22, lat: 37.4526, lng: 126.4568 },
          { id: 't1-center', label: 'Central Hall (Gates 21–31)', labelFr: 'Hall central (Portes 21–31)', gateRange: '21–31', xPercent: 50, yPercent: 48, widthPercent: 24, lat: 37.4494, lng: 126.4514 },
          { id: 't1-west', label: 'West Wing (Gates 32–50)', labelFr: 'Aile Ouest (Portes 32–50)', gateRange: '32–50', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 37.4461, lng: 126.4458 }
        ],
        amenities: [
          {
            id: 'icn-w1', category: 'WATER', name: 'Drinking Water Dispenser — Gate 25 & Gate 12', nameFr: 'Fontaine d’eau potable — Portes 25 et 12',
            zoneId: 't1-center', zoneLabel: 'Near Gate 25 restroom corridor', zoneLabelFr: 'Près du couloir porte 25',
            locationDescription: 'Hot & chilled purified water dispenser with bottle fill.',
            locationDescriptionFr: 'Fontaine d’eau purifiée chaude et froide pour gourdes.',
            isColdFiltered: true, xPercent: 50, yPercent: 32,
            distancesFromZones: { 't1-east': 175, 't1-center': 40, 't1-west': 185 }
          },
          {
            id: 'icn-w2', category: 'WATER', name: 'Purified Water Tap — West Wing Gate 42', nameFr: 'Point d’eau purifiée — Aile Ouest Porte 42',
            zoneId: 't1-west', zoneLabel: 'Near Gate 42 corridor', zoneLabelFr: 'Près de la porte 42',
            locationDescription: 'Chilled drinking water refill station.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée.',
            isColdFiltered: true, xPercent: 80, yPercent: 34,
            distancesFromZones: { 't1-east': 360, 't1-center': 180, 't1-west': 40 }
          },
          {
            id: 'icn-r1', category: 'RESTROOM', name: 'Accessible & Baby Care Rooms — Gates 14, 29 & 41', nameFr: 'Toilettes accessibles et soins bébé — Portes 14, 29 et 41',
            zoneId: 't1-east', zoneLabel: 'Near Gate 14 corridor', zoneLabelFr: 'Près du couloir porte 14',
            locationDescription: 'Accessible toilets, nursing lounge, and family care room.',
            locationDescriptionFr: 'Toilettes accessibles, salon d’allaitement et salle familiale.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62,
            distancesFromZones: { 't1-east': 40, 't1-center': 165, 't1-west': 345 }
          },
          {
            id: 'icn-p1', category: 'POWER', name: 'Relax Zones & Charging Desks — T1 Central', nameFr: 'Zones détente et bornes de recharge — Centre A1',
            zoneId: 't1-center', zoneLabel: 'Level 4 Relax Zone & Gates 24–29 desks', zoneLabelFr: 'Niveau 4 et bureaux portes 24–29',
            locationDescription: '220V Type F/C outlets, wireless pads, and USB ports.',
            locationDescriptionFr: 'Prises 220 V type F/C, charge sans fil et ports USB.',
            xPercent: 54, yPercent: 60,
            distancesFromZones: { 't1-east': 170, 't1-center': 35, 't1-west': 175 }
          },
          {
            id: 'icn-lg1', category: 'LOUNGE', name: 'Asiana Business Lounge, Martina & Sky Hub — T1 Level 4', nameFr: 'Salons Asiana Business, Martina et Sky Hub — Niveau 4',
            zoneId: 't1-center', zoneLabel: 'Level 4 Mezzanine East & West (near Gates 11, 26 & 42)', zoneLabelFr: 'Mezzanine Niveau 4 (près portes 11, 26 et 42)',
            locationDescription: 'Asiana Airlines lounges plus 24h Martina & Sky Hub Priority Pass lounges and free Transit Nap Zones.',
            locationDescriptionFr: 'Salons Asiana Airlines, Martina, Sky Hub et zones de repos gratuites au niveau 4.',
            xPercent: 48, yPercent: 38
          },
          {
            id: 'icn-fc1', category: 'FOOD_COFFEE', name: 'Korean Food Street, Paris Baguette & Pascucci — T1', nameFr: 'Restauration coréenne, Paris Baguette et cafés — T1',
            zoneId: 't1-center', zoneLabel: 'Gates 12, 24 & 41 plus Level 4 Food Empire', zoneLabelFr: 'Portes 12, 24, 41 et Food Empire Niveau 4',
            locationDescription: '24-hour Korean bibimbap/kimbap kitchens, Paris Baguette cafés, and convenience stores.',
            locationDescriptionFr: 'Cuisine coréenne ouverte 24 h/24, boulangeries Paris Baguette et dépanneurs.',
            xPercent: 46, yPercent: 44
          },
          {
            id: 'icn-ph1', category: 'PHARMACY', name: 'W-Store / Lead Pharmacy — T1 Airside & 3F', nameFr: 'Pharmacie T1 — Après sûreté et hall Départs 3F',
            zoneId: 't1-east', zoneLabel: 'Near Gate 12 airside & 3F Check-in Islands G/H', zoneLabelFr: 'Près de la porte 12 et hall d’enregistrement 3F',
            locationDescription: 'Full pharmacy for Korean & international travelers with travel remedies.',
            locationDescriptionFr: 'Pharmacie complète pour médicaments sans ordonnance et soins.',
            xPercent: 24, yPercent: 40
          },
          {
            id: 'icn-nu1', category: 'NURSING', name: 'Baby Care Lounges — Gates 14, 24, 45 & Level 4', nameFr: 'Espaces Soins Bébé — Portes 14, 24, 45 et Niv. 4',
            zoneId: 't1-west', zoneLabel: 'Adjacent to main washrooms & Level 4 Transfer Zone', zoneLabelFr: 'À côté des toilettes et zone correspondances Niv. 4',
            locationDescription: 'Hot-water formula dispensers, cribs, microwave, and private nursing chairs.',
            locationDescriptionFr: 'Cabines d’allaitement privées avec eau chaude pour biberons.',
            xPercent: 76, yPercent: 60
          },
          {
            id: 'icn-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — T1 3F / Gate 24 Area', nameFr: 'Salle de prière multiconfessionnelle — T1',
            zoneId: 't1-center', zoneLabel: 'Level 4 Transfer Lounge near Gate 24 & Concourse 4F', zoneLabelFr: 'Salon correspondances Niveau 4 près porte 24',
            locationDescription: '24h multi-faith prayer rooms equipped with mats and washing facilities.',
            locationDescriptionFr: 'Salles de prière 24 h/24 équipées pour le recueillement.',
            xPercent: 52, yPercent: 26
          },
          {
            id: 'icn-kp1', category: 'KIDS_PLAY', name: 'Kids Zones — Gates 9, 14, 41 & 45', nameFr: 'Aires de jeux enfants — Portes 9, 14, 41 et 45',
            zoneId: 't1-west', zoneLabel: 'Near Gate 41 & East Wing Gate 14', zoneLabelFr: 'Près des portes 41 et 14',
            locationDescription: 'Free soft-floor kids playgrounds and family TV lounges airside.',
            locationDescriptionFr: 'Espaces de jeux couverts gratuits près des portes.',
            xPercent: 82, yPercent: 42
          },
          {
            id: 'icn-sm1', category: 'SMOKING', name: 'Enclosed Smoking Lounges — Gates 2, 11, 24 & 45', nameFr: 'Cabines fumeurs — Portes 2, 11, 24 et 45',
            zoneId: 't1-east', zoneLabel: 'Signposted near Gates 2, 11, 24, 45', zoneLabelFr: 'Près des portes 2, 11, 24 et 45',
            locationDescription: 'Ventilated indoor smoking rooms inside airside concourses.',
            locationDescriptionFr: 'Espaces fumeurs intérieurs ventilés après la sûreté.',
            xPercent: 18, yPercent: 34
          },
          {
            id: 'icn-atm1', category: 'ATM_CURRENCY', name: 'Shinhan / Woori KRW ATMs & Currency Desks — T1', nameFr: 'Guichets KRW Shinhan / Woori et change — T1',
            zoneId: 't1-center', zoneLabel: 'Near Gate 27, 1F Arrivals & 3F Departures', zoneLabelFr: 'Près porte 27, Arrivées 1F et Départs 3F',
            locationDescription: 'Global ATMs dispensing South Korean Won (KRW) and bank currency booths.',
            locationDescriptionFr: 'Distributeurs de wons sud-coréens (KRW) et comptoirs bancaires.',
            xPercent: 48, yPercent: 54
          },
          {
            id: 'icn-inf1', category: 'INFO_TRANSIT', name: 'Free Transfer Showers & Starline Shuttle Info', nameFr: 'Douches gratuites et navette Starline (Portes 101–132)',
            zoneId: 't1-center', zoneLabel: 'Level 4 Transfer Amenities & Gate 28 Shuttle Escalator', zoneLabelFr: 'Niveau 4 et accès navette porte 28',
            locationDescription: 'Transfer travelers get free shower rooms on Level 4 and take the underground train to Gates 101–132.',
            locationDescriptionFr: 'Douches gratuites en correspondance au niveau 4 et accès au train satellite.',
            xPercent: 58, yPercent: 46
          },
          {
            id: 'icn-bag1', category: 'BAGGAGE', name: 'Hanjin / CJ Baggage Storage & Delivery — T1 3F', nameFr: 'Consigne bagages Hanjin / CJ — T1 3F',
            zoneId: 't1-east', zoneLabel: '3F Departures near Counters A & M (also 1F Arrivals)', zoneLabelFr: 'Départs 3F près des comptoirs A et M',
            locationDescription: '24h luggage storage, winter coat check, and Seoul hotel courier service.',
            locationDescriptionFr: 'Consigne 24 h/24, garde-manteaux et livraison aux hôtels de Séoul.',
            xPercent: 14, yPercent: 44
          },
          {
            id: 'icn-ex1', category: 'EXITS_GROUND', name: 'AREX Airport Railroad Express & Limousine Buses — T1', nameFr: 'Train AREX Express et bus Limousine — T1',
            zoneId: 't1-east', zoneLabel: 'Transportation Center Basement B1 opposite T1 Arrivals', zoneLabelFr: 'Sous-sol Transportation Center B1 face à T1',
            locationDescription: '43-minute non-stop AREX Express train to Seoul Station plus Airport Limousine buses.',
            locationDescriptionFr: 'Train AREX Express en 43 min vers Séoul Station et bus directs.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'PEK',
    city: 'Beijing',
    cityFr: 'Pékin',
    country: 'China',
    countryFr: 'Chine',
    airportName: 'Beijing Capital International Airport',
    airportNameFr: 'Aéroport international de Pékin-Capitale',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['beijing', 'pekin', 'pékin', 'pek', 'capital airport'],
    terminals: [
      {
        id: 'pek-t3e',
        slug: 'beijing-capital-terminal-3',
        terminalName: 'Terminal 3 (T3E International Concourse E01–E36)',
        terminalNameFr: 'Aérogare 3 (Hall international T3E E01–E36)',
        layoutType: 'Y_HUB',
        centerLat: 40.0801,
        centerLng: 116.5945,
        airsideNote: 'T3E serves international departures; reached via automated APM train from main T3C check-in hall before/after border exit.',
        airsideNoteFr: 'T3E dessert les vols internationaux, relié par navette APM au bâtiment principal T3C.',
        securityCheckpointLabel: 'T3E International Security & Exit Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration internationale T3E',
        gateZones: [
          { id: 'e-west', label: 'T3E West Concourse (E01–E12)', labelFr: 'Aile Ouest T3E (E01–E12)', gateRange: 'E01–E12', xPercent: 22, yPercent: 50, widthPercent: 22, lat: 40.0812, lng: 116.5882 },
          { id: 'e-center', label: 'T3E Central Hall (E13–E24)', labelFr: 'Hall central T3E (E13–E24)', gateRange: 'E13–E24', xPercent: 50, yPercent: 34, widthPercent: 22, lat: 40.0801, lng: 116.5945 },
          { id: 'e-east', label: 'T3E East Concourse (E25–E36)', labelFr: 'Aile Est T3E (E25–E36)', gateRange: 'E25–E36', xPercent: 78, yPercent: 50, widthPercent: 22, lat: 40.0792, lng: 116.6008 }
        ],
        amenities: [
          {
            id: 'pek-w1', category: 'WATER', name: 'Boiled & Warm/Cool Drinking Water Station — T3E', nameFr: 'Station d’eau potable chaude/froide — T3E',
            zoneId: 'e-center', zoneLabel: 'Near Gate E18 & central washrooms', zoneLabelFr: 'Près de la porte E18',
            locationDescription: 'Hot, warm & cooled filtered drinking water dispenser.',
            locationDescriptionFr: 'Distributeur d’eau potable filtrée (chaude, tiède et fraîche).',
            isColdFiltered: true, xPercent: 50, yPercent: 28,
            distancesFromZones: { 'e-west': 155, 'e-center': 40, 'e-east': 160 }
          },
          {
            id: 'pek-r1', category: 'RESTROOM', name: 'Accessible & Maternal/Baby Room — E10 & E26', nameFr: 'Toilettes accessibles et salle bébé — E10 et E26',
            zoneId: 'e-west', zoneLabel: 'Near Gate E10 corridor', zoneLabelFr: 'Près du couloir porte E10',
            locationDescription: 'Wheelchair-accessible stalls and baby care room.',
            locationDescriptionFr: 'Cabines accessibles aux fauteuils roulants et salle soins bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 62,
            distancesFromZones: { 'e-west': 40, 'e-center': 160, 'e-east': 320 }
          },
          {
            id: 'pek-p1', category: 'POWER', name: 'Charging Counters — T3E Central & Wings', nameFr: 'Bornes de recharge — Centre et Ailes T3E',
            zoneId: 'e-east', zoneLabel: 'Gates E16–E30 concourse desks', zoneLabelFr: 'Comptoirs portes E16–E30',
            locationDescription: 'Universal multi-pin 220V sockets (accept Type A/I/C) and USB ports.',
            locationDescriptionFr: 'Prises universelles 220 V et ports USB.',
            xPercent: 78, yPercent: 62,
            distancesFromZones: { 'e-west': 315, 'e-center': 150, 'e-east': 35 }
          },
          {
            id: 'pek-lg1', category: 'LOUNGE', name: 'Air China First/Business Lounge & BGS Premier — T3E', nameFr: 'Salons Air China First/Business et BGS Premier — T3E',
            zoneId: 'e-center', zoneLabel: 'Mezzanine level opposite Gate E19 & East Wing', zoneLabelFr: 'Mezzanine face à la porte E19 et aile Est',
            locationDescription: 'Air China International flagship lounges plus BGS Premier Priority Pass lounge.',
            locationDescriptionFr: 'Grands salons internationaux Air China et salon BGS Premier.',
            xPercent: 48, yPercent: 38
          },
          {
            id: 'pek-fc1', category: 'FOOD_COFFEE', name: 'Central T3E Dining Hall, Starbucks & Chinese Noodles', nameFr: 'Restauration centrale T3E, Starbucks et cuisine chinoise',
            zoneId: 'e-center', zoneLabel: 'T3E Central Hall & Mezzanine balcony', zoneLabelFr: 'Hall central T3E et mezzanine',
            locationDescription: 'Noodle bars, Chinese hot meals, Starbucks coffee, and 24h convenience kiosks.',
            locationDescriptionFr: 'Restaurants de nouilles chinoises, cafés Starbucks et kiosques 24 h/24.',
            xPercent: 54, yPercent: 40
          },
          {
            id: 'pek-ph1', category: 'PHARMACY', name: 'Tong Ren Tang / Airport Medical Drugstore — T3', nameFr: 'Pharmacie aéroportuaire et soins médicaux — T3',
            zoneId: 'e-center', zoneLabel: 'T3E Central Plaza & T3C Departures Lobby', zoneLabelFr: 'Place centrale T3E et hall T3C',
            locationDescription: 'First-aid supplies, traditional remedies, and OTC travel pharmacy.',
            locationDescriptionFr: 'Articles de premiers soins et produits pharmaceutiques de base.',
            xPercent: 44, yPercent: 32
          },
          {
            id: 'pek-nu1', category: 'NURSING', name: 'Maternal & Infant Nursing Rooms — T3E', nameFr: 'Salles mère-enfant et allaitement — T3E',
            zoneId: 'e-west', zoneLabel: 'Near Gates E10, E19 & E28', zoneLabelFr: 'Près des portes E10, E19 et E28',
            locationDescription: 'Private nursing booths with changing tables and hot drinking water.',
            locationDescriptionFr: 'Cabines d’allaitement privées avec table à langer et eau chaude.',
            xPercent: 20, yPercent: 44
          },
          {
            id: 'pek-atm1', category: 'ATM_CURRENCY', name: 'Bank of China RMB ATMs & Currency Counters — T3E', nameFr: 'Guichets Bank of China RMB et bureaux de change — T3E',
            zoneId: 'e-center', zoneLabel: 'T3E Central Hall & T3C Arrivals', zoneLabelFr: 'Hall central T3E et Arrivées T3C',
            locationDescription: 'CNY ATMs (Visa/Mastercard/UnionPay) and official Bank of China exchange.',
            locationDescriptionFr: 'Distributeurs de yuans (CNY) et comptoirs Bank of China.',
            xPercent: 52, yPercent: 46
          },
          {
            id: 'pek-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage — T3C Arrivals Level', nameFr: 'Consigne bagages — Niveau Arrivées T3C',
            zoneId: 'e-west', zoneLabel: 'Main T3C Building Arrivals West & East wings', zoneLabelFr: 'Bâtiment T3C Arrivées ailes Ouest et Est',
            locationDescription: 'Attended luggage storage counters near exits A & B in T3C.',
            locationDescriptionFr: 'Consignes bagages dans le bâtiment principal T3C.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'pek-ex1', category: 'EXITS_GROUND', name: 'Capital Airport Express Metro Line — T3C', nameFr: 'Métro Capital Airport Express (Dongzhimen) — T3C',
            zoneId: 'e-west', zoneLabel: 'T3 Ground Transport Center opposite T3C Arrivals', zoneLabelFr: 'Pôle transport face aux Arrivées T3C',
            locationDescription: '20-minute express train connecting T3 directly to Dongzhimen & Sanyuanqiao.',
            locationDescriptionFr: 'Train rapide en 20 min vers Dongzhimen (métro de Pékin).',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'PVG',
    city: 'Shanghai',
    cityFr: 'Shanghai',
    country: 'China',
    countryFr: 'Chine',
    airportName: 'Shanghai Pudong International Airport',
    airportNameFr: 'Aéroport international de Shanghai-Pudong',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['shanghai', 'pudong', 'pvg'],
    terminals: [
      {
        id: 'pvg-t1',
        slug: 'shanghai-pudong-terminal-1',
        terminalName: 'Terminal 1 (International Gates 15–29)',
        terminalNameFr: 'Aérogare 1 (Portes internationales 15–29)',
        layoutType: 'LINEAR',
        centerLat: 31.1502,
        centerLng: 121.7975,
        airsideNote: 'Main T1 international wing (15–29) also links via underground MRT shuttle to Satellite S1 (G101–G135).',
        airsideNoteFr: 'L’aile internationale A1 (15–29) est aussi reliée par navette souterraine au satellite S1.',
        securityCheckpointLabel: 'T1 International Security & Border Inspection',
        securityCheckpointLabelFr: 'Contrôle sûreté et frontières internationales A1',
        gateZones: [
          { id: 't1-south', label: 'South International (15–19)', labelFr: 'Sud International (15–19)', gateRange: '15–19', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 31.1476, lng: 121.7966 },
          { id: 't1-mid', label: 'Center Hall (20–24)', labelFr: 'Hall central (20–24)', gateRange: '20–24', xPercent: 50, yPercent: 48, widthPercent: 22, lat: 31.1502, lng: 121.7975 },
          { id: 't1-north', label: 'North International (25–29)', labelFr: 'Nord International (25–29)', gateRange: '25–29', xPercent: 78, yPercent: 48, widthPercent: 22, lat: 31.1531, lng: 121.7985 }
        ],
        amenities: [
          {
            id: 'pvg-w1', category: 'WATER', name: 'Drinking Water Station — Gate 21 & Gate 26', nameFr: 'Station d’eau potable — Portes 21 et 26',
            zoneId: 't1-mid', zoneLabel: 'Beside Gate 21 restrooms', zoneLabelFr: 'À côté des toilettes porte 21',
            locationDescription: 'Hot & ambient/chilled filtered water dispenser with bottle fill.',
            locationDescriptionFr: 'Distributeur d’eau filtrée chaude et fraîche pour gourdes.',
            isColdFiltered: true, xPercent: 50, yPercent: 34,
            distancesFromZones: { 't1-south': 135, 't1-mid': 40, 't1-north': 140 }
          },
          {
            id: 'pvg-r1', category: 'RESTROOM', name: 'Accessible & Nursery Restrooms — Gate 18 & 25', nameFr: 'Toilettes accessibles et nurserie — Portes 18 et 25',
            zoneId: 't1-north', zoneLabel: 'Near Gate 25 corridor', zoneLabelFr: 'Près du couloir porte 25',
            locationDescription: 'Barrier-free restroom and mother-infant nursing room.',
            locationDescriptionFr: 'Toilettes sans obstacle et salle mère-enfant.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 62,
            distancesFromZones: { 't1-south': 275, 't1-mid': 135, 't1-north': 40 }
          },
          {
            id: 'pvg-p1', category: 'POWER', name: 'Charging Islands & Seating — Gates 17–28', nameFr: 'Îlots de recharge — Portes 17–28',
            zoneId: 't1-south', zoneLabel: 'Near Gate 18 waiting bay', zoneLabelFr: 'Zone d’attente porte 18',
            locationDescription: 'Multi-standard 220V power poles and USB charging ports.',
            locationDescriptionFr: 'Bornes multi-standards 220 V et ports USB.',
            xPercent: 24, yPercent: 60,
            distancesFromZones: { 't1-south': 35, 't1-mid': 130, 't1-north': 270 }
          },
          {
            id: 'pvg-lg1', category: 'LOUNGE', name: 'China Eastern Plaza Lounge No. 36 & VIP No. 39 — T1', nameFr: 'Salons China Eastern n° 36 et VIP n° 39 — T1',
            zoneId: 't1-mid', zoneLabel: 'Mezzanine level near Gates 19–22 (plus Satellite S1 Lounges)', zoneLabelFr: 'Mezzanine près des portes 19–22 (et Satellite S1)',
            locationDescription: 'China Eastern flagship lounges and Priority Pass No. 39 VIP lounge.',
            locationDescriptionFr: 'Grands salons China Eastern et salon VIP n° 39.',
            xPercent: 48, yPercent: 40
          },
          {
            id: 'pvg-fc1', category: 'FOOD_COFFEE', name: 'Xiaolongbao Kitchen, Costa Coffee & Ajisen Ramen — T1', nameFr: 'Cuisine shanghaïenne, Costa Coffee et ramen — T1',
            zoneId: 't1-mid', zoneLabel: 'Central International Hall near Gate 20–24', zoneLabelFr: 'Hall central international près 20–24',
            locationDescription: 'Shanghai dumplings, noodle restaurants, coffee bars, and duty-free snack shops.',
            locationDescriptionFr: 'Raviolis shanghaïens, restaurants de nouilles et cafés.',
            xPercent: 54, yPercent: 44
          },
          {
            id: 'pvg-ph1', category: 'PHARMACY', name: 'T1 Airport Pharmacy & Clinic — Pudong', nameFr: 'Pharmacie et clinique aéroportuaire — Pudong T1',
            zoneId: 't1-south', zoneLabel: 'T1 Landside Check-in Hall & Airside medical kiosk', zoneLabelFr: 'Hall public T1 et poste médical après sûreté',
            locationDescription: 'First-aid supplies, travel sickness remedies, and airport medical desk.',
            locationDescriptionFr: 'Trousses de secours et produits pharmaceutiques essentiels.',
            xPercent: 18, yPercent: 40
          },
          {
            id: 'pvg-nu1', category: 'NURSING', name: 'Mother & Baby Rooms — Gates 18, 22 & 25', nameFr: 'Salles mère-enfant — Portes 18, 22 et 25',
            zoneId: 't1-north', zoneLabel: 'Adjacent to restroom corridors near Gates 18 & 25', zoneLabelFr: 'À côté des toilettes portes 18 et 25',
            locationDescription: 'Private baby nursing cabins with changing tables and hot water.',
            locationDescriptionFr: 'Cabines privées avec table à langer et eau chaude.',
            xPercent: 74, yPercent: 56
          },
          {
            id: 'pvg-atm1', category: 'ATM_CURRENCY', name: 'ICBC / Bank of China RMB ATMs & Currency Exchange', nameFr: 'Guichets RMB ICBC / Bank of China et change',
            zoneId: 't1-mid', zoneLabel: 'Central Airside Hall & T1 Arrivals', zoneLabelFr: 'Hall central et Arrivées T1',
            locationDescription: 'CNY cash dispensers and 24-hour currency exchange counters.',
            locationDescriptionFr: 'Distributeurs de yuans (CNY) et comptoirs de change 24 h/24.',
            xPercent: 46, yPercent: 56
          },
          {
            id: 'pvg-inf1', category: 'INFO_TRANSIT', name: 'MRT Train Escalator to Satellite S1 (G101–G135)', nameFr: 'Accès train souterrain MRT vers Satellite S1 (G101–G135)',
            zoneId: 't1-mid', zoneLabel: 'Central T1 escalators down to S1 Shuttle', zoneLabelFr: 'Escalators centraux T1 vers navette S1',
            locationDescription: 'Automated underground shuttle train connecting T1 to Satellite S1 in 3 minutes.',
            locationDescriptionFr: 'Navette souterraine automatique reliant T1 au satellite S1 en 3 minutes.',
            xPercent: 56, yPercent: 52
          },
          {
            id: 'pvg-bag1', category: 'BAGGAGE', name: 'Baggage Storage & Oversize Claim — T1', nameFr: 'Consigne bagages et hors format — T1',
            zoneId: 't1-south', zoneLabel: 'T1 Departures Gate 6/7 & Arrivals Hall', zoneLabelFr: 'Hall Départs portes 6/7 et Arrivées T1',
            locationDescription: '24/7 luggage storage counters and oversize baggage claim.',
            locationDescriptionFr: 'Consigne bagages 24 h/24 et livraison hors format.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'pvg-ex1', category: 'EXITS_GROUND', name: 'Shanghai Maglev & Metro Line 2 — Pudong T1', nameFr: 'Train Maglev de Shanghai et Métro Ligne 2 — T1',
            zoneId: 't1-south', zoneLabel: 'Central Connector Walkway between T1 & T2', zoneLabelFr: 'Passerelle centrale entre T1 et T2',
            locationDescription: '430 km/h Maglev train to Longyang Road (8 min) plus direct Metro Line 2.',
            locationDescriptionFr: 'Maglev haute vitesse vers Longyang Road et Métro Ligne 2.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'HKG',
    city: 'Hong Kong',
    cityFr: 'Hong Kong',
    country: 'Hong Kong SAR',
    countryFr: 'Hong Kong',
    airportName: 'Hong Kong International Airport',
    airportNameFr: 'Aéroport international de Hong Kong',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['hong kong', 'hkg', 'chek lap kok'],
    terminals: [
      {
        id: 'hkg-t1',
        slug: 'hong-kong-terminal-1',
        terminalName: 'Terminal 1 (Central Concourse 1–36 & West Y-Gates 40–71)',
        terminalNameFr: 'Aérogare 1 (Hall central 1–36 et Portes Ouest 40–71)',
        layoutType: 'Y_HUB',
        centerLat: 22.3156,
        centerLng: 113.9365,
        airsideNote: 'Y-shaped main T1 concourse served by automated APM train underneath the spine; Sky Bridge links T1 to Gates 13–22.',
        airsideNoteFr: 'Hall en Y desservi par le métro souterrain APM; la passerelle Sky Bridge relie les portes 13–22.',
        securityCheckpointLabel: 'T1 North & South Departures Security',
        securityCheckpointLabelFr: 'Contrôles sûreté Départs Nord et Sud A1',
        gateZones: [
          { id: 'east-hall', label: 'East Hall & Gates 1–24', labelFr: 'Hall Est et Portes 1–24', gateRange: '1–24', xPercent: 22, yPercent: 48, widthPercent: 24, lat: 22.3164, lng: 113.9369 },
          { id: 'mid-spine', label: 'Central Concourse (25–36)', labelFr: 'Allée centrale (25–36)', gateRange: '25–36', xPercent: 52, yPercent: 48, widthPercent: 22, lat: 22.3155, lng: 113.9308 },
          { id: 'west-y', label: 'West Y-Concourse (40–71)', labelFr: 'Fourche Ouest (40–71)', gateRange: '40–71', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 22.3145, lng: 113.9242 }
        ],
        amenities: [
          {
            id: 'hkg-w1', category: 'WATER', name: 'Smart Water Dispenser — Gate 23 & Gate 40', nameFr: 'Station d’eau filtrée — Portes 23 et 40',
            zoneId: 'mid-spine', zoneLabel: 'Near Gate 27 / Central Concourse restrooms', zoneLabelFr: 'Près de la porte 27 / toilettes centrales',
            locationDescription: 'Chilled, ambient & hot purified water bottle refill station.',
            locationDescriptionFr: 'Fontaine d’eau purifiée fraîche, tempérée et chaude pour gourdes.',
            isColdFiltered: true, xPercent: 52, yPercent: 34,
            distancesFromZones: { 'east-hall': 175, 'mid-spine': 45, 'west-y': 210 }
          },
          {
            id: 'hkg-w2', category: 'WATER', name: 'Water Refill Station — West Y-Hub (Gate 42)', nameFr: 'Station d’eau — Fourche Ouest (Porte 42)',
            zoneId: 'west-y', zoneLabel: 'Y-junction plaza near Gate 42', zoneLabelFr: 'Carrefour Y près porte 42',
            locationDescription: 'Touchless chilled water bottle filler.',
            locationDescriptionFr: 'Fontaine sans contact d’eau fraîche.',
            isColdFiltered: true, xPercent: 78, yPercent: 34,
            distancesFromZones: { 'east-hall': 380, 'mid-spine': 205, 'west-y': 40 }
          },
          {
            id: 'hkg-r1', category: 'RESTROOM', name: 'Accessible & Baby Care Rooms — Gates 12, 30 & 60', nameFr: 'Toilettes accessibles et soins bébé — Portes 12, 30 et 60',
            zoneId: 'east-hall', zoneLabel: 'Near Gate 12 corridor', zoneLabelFr: 'Près du couloir porte 12',
            locationDescription: 'Wheelchair-accessible toilets, nursing room, and baby care suite.',
            locationDescriptionFr: 'Toilettes accessibles aux fauteuils roulants et espace soins bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62,
            distancesFromZones: { 'east-hall': 40, 'mid-spine': 170, 'west-y': 375 }
          },
          {
            id: 'hkg-p1', category: 'POWER', name: 'Workstations & UK/USB Charging — Gates 1–71', nameFr: 'Bureaux et prises UK/USB — Portes 1–71',
            zoneId: 'mid-spine', zoneLabel: 'Central spine charging desks (25–35)', zoneLabelFr: 'Bureaux allée centrale (25–35)',
            locationDescription: 'UK Type G 220V sockets, wireless chargers, and USB ports.',
            locationDescriptionFr: 'Prises britanniques Type G 220 V, charge sans fil et ports USB.',
            xPercent: 56, yPercent: 60,
            distancesFromZones: { 'east-hall': 165, 'mid-spine': 35, 'west-y': 200 }
          },
          {
            id: 'hkg-lg1', category: 'LOUNGE', name: 'Cathay Pacific Flagship Lounges (The Wing, The Deck, Gate 65) & Plaza Premium', nameFr: 'Salons Cathay Pacific (The Wing, Porte 65) et Plaza Premium',
            zoneId: 'west-y', zoneLabel: 'Gates 1–2 (The Wing), Gate 65 Flagship Lounge & Plaza Premium', zoneLabelFr: 'Portes 1–2 (The Wing), Porte 65 et Plaza Premium',
            locationDescription: 'Flagship Cathay Pacific lounges (Gate 65 First/Business, The Wing near Gate 2, The Deck near Gate 6) plus 24h Plaza Premium.',
            locationDescriptionFr: 'Grands salons Cathay Pacific (Porte 65, The Wing) et Plaza Premium 24 h/24.',
            xPercent: 78, yPercent: 42
          },
          {
            id: 'hkg-fc1', category: 'FOOD_COFFEE', name: 'East Hall Food Court, Tsui Wah, Beef & Liberty & % Arabica', nameFr: 'Aire de restauration East Hall, cafés et cuisine hongkongaise',
            zoneId: 'east-hall', zoneLabel: 'Level 7 East Hall Food Court & Gate 40 West plaza', zoneLabelFr: 'Niveau 7 East Hall et place Ouest porte 40',
            locationDescription: '24-hour Hong Kong wonton noodles, roast goose, Popeyes, Starbucks & % Arabica coffee.',
            locationDescriptionFr: 'Nouilles wonton 24 h/24, cuisine cantonaise, cafés et comptoirs rapides.',
            xPercent: 26, yPercent: 36
          },
          {
            id: 'hkg-ph1', category: 'PHARMACY', name: 'Mannings / Watsons Pharmacy — T1 Airside & Arrivals', nameFr: 'Pharmacies Mannings et Watsons — T1',
            zoneId: 'east-hall', zoneLabel: 'East Hall Level 6 near Gate 5 & Landside T1 Level 5', zoneLabelFr: 'East Hall Niveau 6 et Arrivées Niveau 5',
            locationDescription: 'Mannings & Watsons pharmacies for travel medications and personal care.',
            locationDescriptionFr: 'Pharmacies Mannings et Watsons pour médicaments et soins.',
            xPercent: 24, yPercent: 52
          },
          {
            id: 'hkg-nu1', category: 'NURSING', name: 'Babycare & Nursing Rooms — East, Central & West Y', nameFr: 'Salles soins bébé et allaitement — T1',
            zoneId: 'mid-spine', zoneLabel: 'Adjacent to restroom corridors near Gates 12, 30 & 60', zoneLabelFr: 'Près des toilettes portes 12, 30 et 60',
            locationDescription: 'Private breastfeeding rooms with hot water dispensers and diaper tables.',
            locationDescriptionFr: 'Cabines privées d’allaitement avec eau chaude et table à langer.',
            xPercent: 48, yPercent: 58
          },
          {
            id: 'hkg-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Rooms — Near Gate 42 & T1 Non-Restricted', nameFr: 'Salles de prière multiconfessionnelles — T1',
            zoneId: 'west-y', zoneLabel: 'Near Gate 42 (West Y) & Check-in Aisle A', zoneLabelFr: 'Près porte 42 (Fourche Ouest) et hall A',
            locationDescription: 'Dedicated quiet multi-faith prayer & washing rooms open 24h.',
            locationDescriptionFr: 'Espaces calmes de prière et d’ablutions ouverts 24 h/24.',
            xPercent: 74, yPercent: 56
          },
          {
            id: 'hkg-kp1', category: 'KIDS_PLAY', name: 'Interactive Play Zones & Wonder Eggshell — T1', nameFr: 'Aires de jeux enfants et Wonder Eggshell — T1',
            zoneId: 'mid-spine', zoneLabel: 'Near Gates 21, 32 & 62', zoneLabelFr: 'Près des portes 21, 32 et 62',
            locationDescription: 'Free family play hubs & Sky Deck viewing zones airside.',
            locationDescriptionFr: 'Aires de jeux gratuites et belvédère sur les pistes.',
            xPercent: 54, yPercent: 44
          },
          {
            id: 'hkg-atm1', category: 'ATM_CURRENCY', name: 'HSBC / Bank of China HKD ATMs & Travelex — T1', nameFr: 'Guichets HSBC HKD et bureaux Travelex — T1',
            zoneId: 'east-hall', zoneLabel: 'East Hall Transit Level 6 & Arrivals Level 5', zoneLabelFr: 'East Hall Niveau 6 et Arrivées Niveau 5',
            locationDescription: 'HKD cash machines and multi-currency exchange counters.',
            locationDescriptionFr: 'Guichets automatiques en dollars HK (HKD) et bureaux de change.',
            xPercent: 20, yPercent: 38
          },
          {
            id: 'hkg-inf1', category: 'INFO_TRANSIT', name: 'Sky Bridge & Automated People Mover (APM) — T1', nameFr: 'Passerelle Sky Bridge et train souterrain APM — T1',
            zoneId: 'mid-spine', zoneLabel: 'Basement APM station under East Hall & West Y', zoneLabelFr: 'Métro souterrain APM sous le hall principal',
            locationDescription: 'Free 24h APM train whisking travelers down the 1.2 km concourse plus Sky Bridge to Gates 13–22.',
            locationDescriptionFr: 'Train souterrain gratuit reliant rapidement la fourche Ouest et la passerelle Sky Bridge.',
            xPercent: 46, yPercent: 48
          },
          {
            id: 'hkg-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage & Express Delivery — T1 Level 5', nameFr: 'Consigne bagages — T1 Niveau 5 Arrivées',
            zoneId: 'east-hall', zoneLabel: 'Arrivals Meeters & Greeters Hall Level 5', zoneLabelFr: 'Hall des Arrivées Niveau 5',
            locationDescription: 'Attended 24h luggage storage and Airport Express baggage check services.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'hkg-ex1', category: 'EXITS_GROUND', name: 'Airport Express Train (MTR) & Hong Kong Buses — T1', nameFr: 'Train Airport Express (MTR) vers Central/Kowloon — T1',
            zoneId: 'east-hall', zoneLabel: 'Level 5 Arrivals direct into Airport Station platform', zoneLabelFr: 'Accès direct sans porte depuis les Arrivées Niveau 5',
            locationDescription: '24-minute Airport Express train directly to Kowloon and Hong Kong Central stations.',
            locationDescriptionFr: 'Train rapide en 24 min vers Kowloon et Hong Kong Central.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'TPE',
    city: 'Taipei',
    cityFr: 'Taipei',
    country: 'Taiwan',
    countryFr: 'Taïwan',
    airportName: 'Taiwan Taoyuan International Airport',
    airportNameFr: 'Aéroport international de Taïwan-Taoyuan',
    region: 'ASIA',
    verifiedDate: '2026-12-02',
    aliases: ['taipei', 'taoyuan', 'tpe'],
    terminals: [
      {
        id: 'tpe-t2',
        slug: 'taipei-taoyuan-terminal-2',
        terminalName: 'Terminal 2 (Concourses C & D)',
        terminalNameFr: 'Aérogare 2 (Halls C et D)',
        layoutType: 'DUAL_WING',
        centerLat: 25.0777,
        centerLng: 121.2328,
        airsideNote: 'North Concourse D (D1–D10) and South Concourse C (C1–C10) connect at the Central Departure Hall & link airside to T1.',
        airsideNoteFr: 'Les halls Nord D (D1–D10) et Sud C (C1–C10) se rejoignent au hall central et communiquent avec T1.',
        securityCheckpointLabel: 'Terminal 2 Departures Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports Aérogare 2',
        gateZones: [
          { id: 'concourse-c', label: 'South Concourse C (C1–C10)', labelFr: 'Hall Sud C (C1–C10)', gateRange: 'C1–C10', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 25.0758, lng: 121.2304 },
          { id: 't2-central', label: 'Central Departure Hall', labelFr: 'Hall central des départs', gateRange: 'Central', xPercent: 50, yPercent: 28, widthPercent: 22, lat: 25.0777, lng: 121.2328 },
          { id: 'concourse-d', label: 'North Concourse D (D1–D10)', labelFr: 'Hall Nord D (D1–D10)', gateRange: 'D1–D10', xPercent: 76, yPercent: 48, widthPercent: 24, lat: 25.0796, lng: 121.2353 }
        ],
        amenities: [
          {
            id: 'tpe-w1', category: 'WATER', name: 'Drinking Water Station — Gate C4 & Gate D4', nameFr: 'Station d’eau potable — Portes C4 et D4',
            zoneId: 'concourse-c', zoneLabel: 'Near Gate C4 restroom alcove', zoneLabelFr: 'Près des toilettes porte C4',
            locationDescription: 'Hot, warm & cold purified water refill dispenser.',
            locationDescriptionFr: 'Fontaine d’eau purifiée chaude, tiède et froide.',
            isColdFiltered: true, xPercent: 24, yPercent: 34,
            distancesFromZones: { 'concourse-c': 40, 't2-central': 140, 'concourse-d': 290 }
          },
          {
            id: 'tpe-w2', category: 'WATER', name: 'Water Dispenser — Concourse D5', nameFr: 'Fontaine d’eau — Hall D5',
            zoneId: 'concourse-d', zoneLabel: 'Near Gate D5 corridor', zoneLabelFr: 'Près du couloir porte D5',
            locationDescription: 'Free bottle filling station along Concourse D.',
            locationDescriptionFr: 'Station gratuite de remplissage dans le hall D.',
            isColdFiltered: true, xPercent: 76, yPercent: 34,
            distancesFromZones: { 'concourse-c': 295, 't2-central': 145, 'concourse-d': 40 }
          },
          {
            id: 'tpe-r1', category: 'RESTROOM', name: 'Accessible & Nursing Suite — C5 & D5', nameFr: 'Toilettes accessibles et allaitement — C5 et D5',
            zoneId: 'concourse-d', zoneLabel: 'Near Gate D5 themed lounge', zoneLabelFr: 'Près du salon thématique D5',
            locationDescription: 'Wheelchair-accessible toilets, nursery room, and diaper-changing stations.',
            locationDescriptionFr: 'Toilettes accessibles, salle d’allaitement et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 62,
            distancesFromZones: { 'concourse-c': 300, 't2-central': 150, 'concourse-d': 35 }
          },
          {
            id: 'tpe-p1', category: 'POWER', name: 'E-Library & Power Lounges — Gates C & D', nameFr: 'Zones de travail et prises Type A/USB — C et D',
            zoneId: 't2-central', zoneLabel: 'Central Departure Hall & Gate C3/D3', zoneLabelFr: 'Hall central et portes C3/D3',
            locationDescription: '110V Type A outlets (compatible with North American plugs) & USB.',
            locationDescriptionFr: 'Prises 110 V Type A (compatibles fiches nord-américaines) et ports USB.',
            xPercent: 52, yPercent: 44,
            distancesFromZones: { 'concourse-c': 130, 't2-central': 35, 'concourse-d': 135 }
          },
          {
            id: 'tpe-lg1', category: 'LOUNGE', name: 'EVA Air The Infinity/Star, China Airlines & Plaza Premium — T2 4F', nameFr: 'Salons EVA Air, China Airlines et Plaza Premium — T2 4F',
            zoneId: 't2-central', zoneLabel: 'T2 Level 4 Lounge Balcony & Free Public Rest Zones', zoneLabelFr: 'Balcon Salons Niveau 4 et zones détente gratuites',
            locationDescription: 'EVA Air & China Airlines flagship lounges plus Plaza Premium Lounge & free public shower/recliner rooms on 4F.',
            locationDescriptionFr: 'Salons EVA Air, China Airlines, Plaza Premium et douches gratuites au niveau 4.',
            xPercent: 48, yPercent: 24
          },
          {
            id: 'tpe-fc1', category: 'FOOD_COFFEE', name: 'Taiwan Beef Noodle Food Court & Chun Shui Tang — T2', nameFr: 'Aire de restauration taïwanaise et Chun Shui Tang — T2',
            zoneId: 't2-central', zoneLabel: '4F Dining Balcony & C3/D3 food pavilions', zoneLabelFr: 'Balcon restauration 4F et pavillons C3/D3',
            locationDescription: 'Taiwanese beef noodles, bubble tea (Chun Shui Tang), Mos Burger, and cafés.',
            locationDescriptionFr: 'Nouilles au bœuf taïwanaises, bubble tea et cafés.',
            xPercent: 56, yPercent: 32
          },
          {
            id: 'tpe-ph1', category: 'PHARMACY', name: 'Cosmed / Airport Pharmacy — T2 Departure Hall', nameFr: 'Pharmacie Cosmed / Airport — T2',
            zoneId: 't2-central', zoneLabel: 'T2 3F Departures Landside & Central Duty Free', zoneLabelFr: 'Départs 3F et galerie centrale après sûreté',
            locationDescription: 'Pharmacy & convenience essentials before boarding.',
            locationDescriptionFr: 'Pharmacie et articles de soins essentiels.',
            xPercent: 46, yPercent: 36
          },
          {
            id: 'tpe-nu1', category: 'NURSING', name: 'Themed Nursing & Baby Care Rooms — Gates C3 & D4', nameFr: 'Salles d’allaitement thématiques — Portes C3 et D4',
            zoneId: 'concourse-c', zoneLabel: 'Near Gate C3 & Gate D4', zoneLabelFr: 'Près des portes C3 et D4',
            locationDescription: 'Taoyuan signature themed nursing suites with hot/cold formula water and cribs.',
            locationDescriptionFr: 'Cabines d’allaitement privées avec eau chaude pour biberons.',
            xPercent: 22, yPercent: 58
          },
          {
            id: 'tpe-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Rooms (Buddhist, Christian, Muslim) — C/D', nameFr: 'Salles de prière multiconfessionnelles — C et D',
            zoneId: 'concourse-d', zoneLabel: 'Between Gates C1/D1 & Departure Corridor', zoneLabelFr: 'Près des portes C1/D1 et couloir des départs',
            locationDescription: 'Separate Buddhist, Christian & Muslim prayer rooms airside.',
            locationDescriptionFr: 'Salles distinctes bouddhiste, chrétienne et musulmane.',
            xPercent: 74, yPercent: 40
          },
          {
            id: 'tpe-kp1', category: 'KIDS_PLAY', name: 'Sanrio Hello Kitty & Children’s Playgrounds — C3 / D4', nameFr: 'Espaces enfants Sanrio et aires de jeux — C3 / D4',
            zoneId: 'concourse-c', zoneLabel: 'Gate C3 Hello Kitty Pavilion & Gate D5 playground', zoneLabelFr: 'Pavillon C3 et aire de jeux porte D5',
            locationDescription: 'Themed children’s playrooms positioned in both South C and North D wings.',
            locationDescriptionFr: 'Aires de jeux thématiques dans les halls C et D.',
            xPercent: 28, yPercent: 42
          },
          {
            id: 'tpe-atm1', category: 'ATM_CURRENCY', name: 'Bank of Taiwan / Mega Bank TWD ATMs — T2', nameFr: 'Guichets TWD Bank of Taiwan et change — T2',
            zoneId: 't2-central', zoneLabel: 'Central Hall C/D & 1F Arrivals Lobby', zoneLabelFr: 'Hall central C/D et Arrivées 1F',
            locationDescription: 'New Taiwan Dollar (TWD) ATMs and official bank currency desks.',
            locationDescriptionFr: 'Distributeurs de dollars taïwanais (TWD) et comptoirs de change.',
            xPercent: 50, yPercent: 48
          },
          {
            id: 'tpe-bag1', category: 'BAGGAGE', name: 'Pelican Left Luggage Storage — T2 1F & 3F', nameFr: 'Consigne bagages Pelican — T2 1F et 3F',
            zoneId: 'concourse-c', zoneLabel: 'T2 1F Arrivals South & 3F Departures counters', zoneLabelFr: 'Arrivées 1F et Départs 3F T2',
            locationDescription: 'Luggage storage counters and Taoyuan hotel courier shipping.',
            locationDescriptionFr: 'Consigne bagages et envoi vers les hôtels.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'tpe-ex1', category: 'EXITS_GROUND', name: 'Taoyuan Airport MRT Express Train to Taipei Main — T2', nameFr: 'Métro Airport MRT Express vers Taipei Main — T2',
            zoneId: 'concourse-c', zoneLabel: 'Basement Level B2 directly below T2 Arrivals', zoneLabelFr: 'Sous-sol B2 directement sous les Arrivées T2',
            locationDescription: '35-minute purple Express train direct to Taipei Main Station plus THSR shuttles.',
            locationDescriptionFr: 'Train Express violet en 35 min vers Taipei Main Station.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  }
];
