import { AirportHubEntry } from './terminalHubsTypes';

export const ASIA_HUBS: AirportHubEntry[] = [
  {
    code: 'HND',
    city: 'Tokyo',
    cityFr: 'Tokyo',
    country: 'Japan',
    countryFr: 'Japon',
    airportName: 'Tokyo Haneda Airport',
    airportNameFr: 'Aéroport de Tokyo-Haneda',
    region: 'ASIA',
    verifiedDate: '2026-12-01',
    aliases: ['tokyo', 'haneda', 'hnd'],
    terminals: [
      {
        id: 'hnd-t3',
        terminalName: 'Terminal 3 (International Gates 105–114 & 140–149)',
        terminalNameFr: 'Aérogare 3 (Portes internationales 105–114 et 140–149)',
        layoutType: 'CONCOURSE_Y',
        airsideNote: 'Central security & immigration opens into Main Concourse (105–114) and North Wing extension (140–149).',
        airsideNoteFr: 'Le contrôle central et l’immigration mènent au hall principal (105–114) et à l’aile nord (140–149).',
        securityCheckpointLabel: 'Terminal 3 Central Security & Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté central et immigration Aérogare 3',
        gateZones: [
          { id: 't3-south', label: 'South Wing (Gates 105–109)', labelFr: 'Aile sud (Portes 105–109)', gateRange: '105–109', xPercent: 22, yPercent: 52, widthPercent: 22 },
          { id: 't3-center', label: 'Central Concourse (110–114)', labelFr: 'Hall central (110–114)', gateRange: '110–114', xPercent: 50, yPercent: 34, widthPercent: 22 },
          { id: 't3-north', label: 'North Wing (Gates 140–149)', labelFr: 'Aile nord (Portes 140–149)', gateRange: '140–149', xPercent: 78, yPercent: 52, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'hnd-w1',
            category: 'WATER',
            name: 'My-Bottle Water Station — Gate 111 / 112',
            nameFr: 'Station d’eau potable — Portes 111 / 112',
            zoneId: 't3-center',
            zoneLabel: 'Central concourse beside restrooms near Gate 112',
            zoneLabelFr: 'Allée centrale près des toilettes porte 112',
            locationDescription: 'Filtered cold/room-temp drinking water & bottle filler.',
            locationDescriptionFr: 'Fontaine d’eau filtrée froide et remplissage de gourdes.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 28,
            distancesFromZones: { 't3-south': 125, 't3-center': 40, 't3-north': 160 }
          },
          {
            id: 'hnd-w2',
            category: 'WATER',
            name: 'Drinking Water Station — North Wing 143',
            nameFr: 'Fontaine d’eau — Aile nord 143',
            zoneId: 't3-north',
            zoneLabel: 'Near Gate 143 corridor',
            zoneLabelFr: 'Près du couloir porte 143',
            locationDescription: 'Free bottle refill station in the North Wing pier.',
            locationDescriptionFr: 'Station de remplissage gratuite dans l’aile nord.',
            isColdFiltered: true,
            xPercent: 78,
            yPercent: 40,
            distancesFromZones: { 't3-south': 290, 't3-center': 165, 't3-north': 40 }
          },
          {
            id: 'hnd-r1',
            category: 'RESTROOM',
            name: 'Multi-Purpose Restrooms & Baby Care — 108 & 144',
            nameFr: 'Toilettes universelles et soins bébé — 108 et 144',
            zoneId: 't3-south',
            zoneLabel: 'Near Gate 108 corridor',
            zoneLabelFr: 'Près du couloir porte 108',
            locationDescription: 'Accessible ostomate/wheelchair suite, nursing room, and baby bed.',
            locationDescriptionFr: 'Cabine universelle accessible, salle d’allaitement et table à langer.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 22,
            yPercent: 64,
            distancesFromZones: { 't3-south': 40, 't3-center': 130, 't3-north': 295 }
          },
          {
            id: 'hnd-p1',
            category: 'POWER',
            name: 'Work Desks & 100V Type A / USB — T3 Concourse',
            nameFr: 'Comptoirs prises Type A / USB — Hall T3',
            zoneId: 't3-center',
            zoneLabel: 'Central concourse window desks (110–114)',
            zoneLabelFr: 'Bureaux face aux pistes (110–114)',
            locationDescription: 'Type A 100V outlets (compatible with North American 2-prong plugs) and USB.',
            locationDescriptionFr: 'Prises Type A 100 V (compatibles fiches nord-américaines 2 broches) et USB.',
            xPercent: 54,
            yPercent: 46,
            distancesFromZones: { 't3-south': 120, 't3-center': 30, 't3-north': 150 }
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
    verifiedDate: '2026-12-01',
    aliases: ['osaka', 'kansai', 'kix', 'kyoto'],
    terminals: [
      {
        id: 'kix-t1',
        terminalName: 'Terminal 1 (North Wing 1–16 & South Wing 26–41)',
        terminalNameFr: 'Aérogare 1 (Aile Nord 1–16 et Aile Sud 26–41)',
        layoutType: 'DUAL_PIER',
        airsideNote: 'Central International Concourse links via Wing Shuttle automated people mover to North Wing (1–16) and South Wing (26–41).',
        airsideNoteFr: 'Le hall central international est relié par la navette Wing Shuttle aux ailes Nord (1–16) et Sud (26–41).',
        securityCheckpointLabel: 'Terminal 1 International Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports internationaux A1',
        gateZones: [
          { id: 'kix-north', label: 'North Wing (Gates 1–16)', labelFr: 'Aile Nord (Portes 1–16)', gateRange: '1–16', xPercent: 22, yPercent: 48, widthPercent: 22 },
          { id: 'kix-center', label: 'Main Intl Plaza (17–25)', labelFr: 'Place centrale internationale (17–25)', gateRange: '17–25', xPercent: 50, yPercent: 32, widthPercent: 22 },
          { id: 'kix-south', label: 'South Wing (Gates 26–41)', labelFr: 'Aile Sud (Portes 26–41)', gateRange: '26–41', xPercent: 78, yPercent: 48, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'kix-w1',
            category: 'WATER',
            name: 'Water Refill Fountain — Main Plaza & Wing Shuttles',
            nameFr: 'Fontaine d’eau — Place centrale et navettes',
            zoneId: 'kix-center',
            zoneLabel: 'Central International Plaza near Gate 20',
            zoneLabelFr: 'Place centrale près de la porte 20',
            locationDescription: 'Drinking water & bottle refill fountain in the renovated international zone.',
            locationDescriptionFr: 'Fontaine d’eau potable dans la zone internationale rénovée.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 26,
            distancesFromZones: { 'kix-north': 240, 'kix-center': 45, 'kix-south': 245 }
          },
          {
            id: 'kix-r1',
            category: 'RESTROOM',
            name: 'Multi-Purpose Restrooms & Nursing Room — North & South',
            nameFr: 'Toilettes universelles et allaitement — Nord et Sud',
            zoneId: 'kix-north',
            zoneLabel: 'North Wing center near Gate 8',
            zoneLabelFr: 'Centre aile Nord près porte 8',
            locationDescription: 'Wheelchair-accessible toilet, baby bed, and nursery suite.',
            locationDescriptionFr: 'Toilettes accessibles aux fauteuils roulants et salle bébé.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 22,
            yPercent: 60,
            distancesFromZones: { 'kix-north': 40, 'kix-center': 245, 'kix-south': 480 }
          },
          {
            id: 'kix-r2',
            category: 'RESTROOM',
            name: 'South Wing Accessible Restrooms — Gate 33',
            nameFr: 'Toilettes accessibles aile Sud — Porte 33',
            zoneId: 'kix-south',
            zoneLabel: 'South Wing center near Gate 33',
            zoneLabelFr: 'Centre aile Sud près porte 33',
            locationDescription: 'Accessible stalls and family baby changing room.',
            locationDescriptionFr: 'Cabines accessibles et espace à langer.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 78,
            yPercent: 60,
            distancesFromZones: { 'kix-north': 485, 'kix-center': 250, 'kix-south': 40 }
          },
          {
            id: 'kix-p1',
            category: 'POWER',
            name: 'Laptop Counters & Type A / USB — KIX Airside',
            nameFr: 'Comptoirs prises Type A / USB — KIX',
            zoneId: 'kix-center',
            zoneLabel: 'Central plaza & Wing seating lounges',
            zoneLabelFr: 'Place centrale et salons d’embarquement',
            locationDescription: '100V Type A sockets and USB ports built into work counters.',
            locationDescriptionFr: 'Prises 100 V Type A et ports USB intégrés aux comptoirs.',
            xPercent: 54,
            yPercent: 44,
            distancesFromZones: { 'kix-north': 235, 'kix-center': 35, 'kix-south': 235 }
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
    verifiedDate: '2026-12-01',
    aliases: ['seoul', 'séoul', 'incheon', 'icn'],
    terminals: [
      {
        id: 'icn-t1',
        terminalName: 'Terminal 1 (East Wing 1–24 & West Wing 25–50)',
        terminalNameFr: 'Aérogare 1 (Aile Est 1–24 et Aile Ouest 25–50)',
        layoutType: 'LINEAR',
        airsideNote: 'Main Terminal 1 airside hall spans Gates 1–50; automated Starline shuttle links underground to Concourse Satellite (101–132).',
        airsideNoteFr: 'Le hall principal dessert les portes 1–50; la navette souterraine relie le satellite (101–132).',
        securityCheckpointLabel: 'Terminal 1 Departures Security & Immigration (Zones 2–5)',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration Aérogare 1 (Zones 2–5)',
        gateZones: [
          { id: 't1-east', label: 'East Wing (Gates 1–20)', labelFr: 'Aile Est (Portes 1–20)', gateRange: '1–20', xPercent: 20, yPercent: 48, widthPercent: 22 },
          { id: 't1-center', label: 'Central Hall (Gates 21–31)', labelFr: 'Hall central (Portes 21–31)', gateRange: '21–31', xPercent: 50, yPercent: 48, widthPercent: 24 },
          { id: 't1-west', label: 'West Wing (Gates 32–50)', labelFr: 'Aile Ouest (Portes 32–50)', gateRange: '32–50', xPercent: 80, yPercent: 48, widthPercent: 20 }
        ],
        amenities: [
          {
            id: 'icn-w1',
            category: 'WATER',
            name: 'Drinking Water Dispenser — Gate 25 & Gate 12',
            nameFr: 'Fontaine d’eau potable — Portes 25 et 12',
            zoneId: 't1-center',
            zoneLabel: 'Near Gate 25 restroom corridor',
            zoneLabelFr: 'Près du couloir porte 25',
            locationDescription: 'Hot & chilled purified water dispenser with bottle fill.',
            locationDescriptionFr: 'Fontaine d’eau purifiée chaude et froide pour gourdes.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 32,
            distancesFromZones: { 't1-east': 175, 't1-center': 40, 't1-west': 185 }
          },
          {
            id: 'icn-w2',
            category: 'WATER',
            name: 'Purified Water Tap — West Wing Gate 42',
            nameFr: 'Point d’eau purifiée — Aile Ouest Porte 42',
            zoneId: 't1-west',
            zoneLabel: 'Near Gate 42 corridor',
            zoneLabelFr: 'Près de la porte 42',
            locationDescription: 'Chilled drinking water refill station.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée.',
            isColdFiltered: true,
            xPercent: 80,
            yPercent: 34,
            distancesFromZones: { 't1-east': 360, 't1-center': 180, 't1-west': 40 }
          },
          {
            id: 'icn-r1',
            category: 'RESTROOM',
            name: 'Accessible & Baby Care Rooms — Gates 14, 29 & 41',
            nameFr: 'Toilettes accessibles et soins bébé — Portes 14, 29 et 41',
            zoneId: 't1-east',
            zoneLabel: 'Near Gate 14 corridor',
            zoneLabelFr: 'Près du couloir porte 14',
            locationDescription: 'Accessible toilets, nursing lounge, and family care room.',
            locationDescriptionFr: 'Toilettes accessibles, salon d’allaitement et salle familiale.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 22,
            yPercent: 62,
            distancesFromZones: { 't1-east': 40, 't1-center': 165, 't1-west': 345 }
          },
          {
            id: 'icn-p1',
            category: 'POWER',
            name: 'Relax Zones & Charging Desks — T1 Central',
            nameFr: 'Zones détente et bornes de recharge — Centre A1',
            zoneId: 't1-center',
            zoneLabel: 'Level 4 Relax Zone & Gates 24–29 desks',
            zoneLabelFr: 'Niveau 4 et bureaux portes 24–29',
            locationDescription: '220V Type F/C outlets, wireless pads, and USB ports.',
            locationDescriptionFr: 'Prises 220 V type F/C, charge sans fil et ports USB.',
            xPercent: 54,
            yPercent: 60,
            distancesFromZones: { 't1-east': 170, 't1-center': 35, 't1-west': 175 }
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
    verifiedDate: '2026-12-01',
    aliases: ['beijing', 'pekin', 'pékin', 'pek', 'capital airport'],
    terminals: [
      {
        id: 'pek-t3e',
        terminalName: 'Terminal 3 (T3E International Concourse E01–E36)',
        terminalNameFr: 'Aérogare 3 (Hall international T3E E01–E36)',
        layoutType: 'CONCOURSE_Y',
        airsideNote: 'T3E serves international departures; reached via automated APM train from main T3C check-in hall before/after border exit.',
        airsideNoteFr: 'T3E dessert les vols internationaux, relié par navette APM au bâtiment principal T3C.',
        securityCheckpointLabel: 'T3E International Security & Exit Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration internationale T3E',
        gateZones: [
          { id: 'e-west', label: 'T3E West Pier (E01–E12)', labelFr: 'Jetée Ouest T3E (E01–E12)', gateRange: 'E01–E12', xPercent: 22, yPercent: 50, widthPercent: 22 },
          { id: 'e-center', label: 'T3E Central Hall (E13–E24)', labelFr: 'Hall central T3E (E13–E24)', gateRange: 'E13–E24', xPercent: 50, yPercent: 34, widthPercent: 22 },
          { id: 'e-east', label: 'T3E East Pier (E25–E36)', labelFr: 'Jetée Est T3E (E25–E36)', gateRange: 'E25–E36', xPercent: 78, yPercent: 50, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'pek-w1',
            category: 'WATER',
            name: 'Boiled & Warm/Cool Drinking Water Station — T3E',
            nameFr: 'Station d’eau potable chaude/froide — T3E',
            zoneId: 'e-center',
            zoneLabel: 'Near Gate E18 & central washrooms',
            zoneLabelFr: 'Près de la porte E18',
            locationDescription: 'Hot, warm & cooled filtered drinking water dispenser.',
            locationDescriptionFr: 'Distributeur d’eau potable filtrée (chaude, tiède et fraîche).',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 28,
            distancesFromZones: { 'e-west': 155, 'e-center': 40, 'e-east': 160 }
          },
          {
            id: 'pek-r1',
            category: 'RESTROOM',
            name: 'Accessible & Maternal/Baby Room — E10 & E26',
            nameFr: 'Toilettes accessibles et salle bébé — E10 et E26',
            zoneId: 'e-west',
            zoneLabel: 'Near Gate E10 corridor',
            zoneLabelFr: 'Près du couloir porte E10',
            locationDescription: 'Wheelchair-accessible stalls and baby care room.',
            locationDescriptionFr: 'Cabines accessibles aux fauteuils roulants et salle soins bébé.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 24,
            yPercent: 62,
            distancesFromZones: { 'e-west': 40, 'e-center': 160, 'e-east': 320 }
          },
          {
            id: 'pek-p1',
            category: 'POWER',
            name: 'Charging Counters — T3E Central & Piers',
            nameFr: 'Bornes de recharge — Centre et Jetées T3E',
            zoneId: 'e-east',
            zoneLabel: 'Gates E16–E30 concourse desks',
            zoneLabelFr: 'Comptoirs portes E16–E30',
            locationDescription: 'Universal multi-pin 220V sockets (accept Type A/I/C) and USB ports.',
            locationDescriptionFr: 'Prises universelles 220 V et ports USB.',
            xPercent: 78,
            yPercent: 62,
            distancesFromZones: { 'e-west': 315, 'e-center': 150, 'e-east': 35 }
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
    verifiedDate: '2026-12-01',
    aliases: ['shanghai', 'pudong', 'pvg'],
    terminals: [
      {
        id: 'pvg-t1',
        terminalName: 'Terminal 1 (International Gates 15–29)',
        terminalNameFr: 'Aérogare 1 (Portes internationales 15–29)',
        layoutType: 'LINEAR',
        airsideNote: 'Main T1 international wing (15–29) also links via underground MRT shuttle to Satellite S1 (G101–G135).',
        airsideNoteFr: 'L’aile internationale A1 (15–29) est aussi reliée par navette souterraine au satellite S1.',
        securityCheckpointLabel: 'T1 International Security & Border Inspection',
        securityCheckpointLabelFr: 'Contrôle sûreté et frontières internationales A1',
        gateZones: [
          { id: 't1-south', label: 'South International (15–19)', labelFr: 'Sud International (15–19)', gateRange: '15–19', xPercent: 22, yPercent: 48, widthPercent: 22 },
          { id: 't1-mid', label: 'Center Hall (20–24)', labelFr: 'Hall central (20–24)', gateRange: '20–24', xPercent: 50, yPercent: 48, widthPercent: 22 },
          { id: 't1-north', label: 'North International (25–29)', labelFr: 'Nord International (25–29)', gateRange: '25–29', xPercent: 78, yPercent: 48, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'pvg-w1',
            category: 'WATER',
            name: 'Drinking Water Station — Gate 21 & Gate 26',
            nameFr: 'Station d’eau potable — Portes 21 et 26',
            zoneId: 't1-mid',
            zoneLabel: 'Beside Gate 21 restrooms',
            zoneLabelFr: 'À côté des toilettes porte 21',
            locationDescription: 'Hot & ambient/chilled filtered water dispenser with bottle fill.',
            locationDescriptionFr: 'Distributeur d’eau filtrée chaude et fraîche pour gourdes.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 34,
            distancesFromZones: { 't1-south': 135, 't1-mid': 40, 't1-north': 140 }
          },
          {
            id: 'pvg-r1',
            category: 'RESTROOM',
            name: 'Accessible & Nursery Restrooms — Gate 18 & 25',
            nameFr: 'Toilettes accessibles et nurserie — Portes 18 et 25',
            zoneId: 't1-north',
            zoneLabel: 'Near Gate 25 corridor',
            zoneLabelFr: 'Près du couloir porte 25',
            locationDescription: 'Barrier-free restroom and mother-infant nursing room.',
            locationDescriptionFr: 'Toilettes sans obstacle et salle mère-enfant.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 78,
            yPercent: 62,
            distancesFromZones: { 't1-south': 275, 't1-mid': 135, 't1-north': 40 }
          },
          {
            id: 'pvg-p1',
            category: 'POWER',
            name: 'Charging Islands & Seating — Gates 17–28',
            nameFr: 'Îlots de recharge — Portes 17–28',
            zoneId: 't1-south',
            zoneLabel: 'Near Gate 18 waiting bay',
            zoneLabelFr: 'Zone d’attente porte 18',
            locationDescription: 'Multi-standard 220V power poles and USB charging ports.',
            locationDescriptionFr: 'Bornes multi-standards 220 V et ports USB.',
            xPercent: 24,
            yPercent: 60,
            distancesFromZones: { 't1-south': 35, 't1-mid': 130, 't1-north': 270 }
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
    verifiedDate: '2026-12-01',
    aliases: ['hong kong', 'hkg', 'chek lap kok'],
    terminals: [
      {
        id: 'hkg-t1',
        terminalName: 'Terminal 1 (Central Concourse 1–36 & West Y-Gates 40–71)',
        terminalNameFr: 'Aérogare 1 (Hall central 1–36 et Portes Ouest 40–71)',
        layoutType: 'CONCOURSE_Y',
        airsideNote: 'Y-shaped main T1 concourse served by automated APM train underneath the spine; Sky Bridge links T1 to Gates 13–22.',
        airsideNoteFr: 'Hall en Y desservi par le métro souterrain APM; la passerelle Sky Bridge relie les portes 13–22.',
        securityCheckpointLabel: 'T1 North & South Departures Security',
        securityCheckpointLabelFr: 'Contrôles sûreté Départs Nord et Sud A1',
        gateZones: [
          { id: 'east-hall', label: 'East Hall & Gates 1–24', labelFr: 'Hall Est et Portes 1–24', gateRange: '1–24', xPercent: 22, yPercent: 48, widthPercent: 24 },
          { id: 'mid-spine', label: 'Central Concourse (25–36)', labelFr: 'Allée centrale (25–36)', gateRange: '25–36', xPercent: 52, yPercent: 48, widthPercent: 22 },
          { id: 'west-y', label: 'West Y-Concourse (40–71)', labelFr: 'Fourche Ouest (40–71)', gateRange: '40–71', xPercent: 80, yPercent: 48, widthPercent: 20 }
        ],
        amenities: [
          {
            id: 'hkg-w1',
            category: 'WATER',
            name: 'Smart Water Dispenser — Gate 23 & Gate 40',
            nameFr: 'Station d’eau filtrée — Portes 23 et 40',
            zoneId: 'mid-spine',
            zoneLabel: 'Near Gate 27 / Central Concourse restrooms',
            zoneLabelFr: 'Près de la porte 27 / toilettes centrales',
            locationDescription: 'Chilled, ambient & hot purified water bottle refill station.',
            locationDescriptionFr: 'Fontaine d’eau purifiée fraîche, tempérée et chaude pour gourdes.',
            isColdFiltered: true,
            xPercent: 52,
            yPercent: 34,
            distancesFromZones: { 'east-hall': 175, 'mid-spine': 45, 'west-y': 210 }
          },
          {
            id: 'hkg-w2',
            category: 'WATER',
            name: 'Water Refill Station — West Y-Hub (Gate 42)',
            nameFr: 'Station d’eau — Fourche Ouest (Porte 42)',
            zoneId: 'west-y',
            zoneLabel: 'Y-junction plaza near Gate 42',
            zoneLabelFr: 'Carrefour Y près porte 42',
            locationDescription: 'Touchless chilled water bottle filler.',
            locationDescriptionFr: 'Fontaine sans contact d’eau fraîche.',
            isColdFiltered: true,
            xPercent: 78,
            yPercent: 34,
            distancesFromZones: { 'east-hall': 380, 'mid-spine': 205, 'west-y': 40 }
          },
          {
            id: 'hkg-r1',
            category: 'RESTROOM',
            name: 'Accessible & Baby Care Rooms — Gates 12, 30 & 60',
            nameFr: 'Toilettes accessibles et soins bébé — Portes 12, 30 et 60',
            zoneId: 'east-hall',
            zoneLabel: 'Near Gate 12 corridor',
            zoneLabelFr: 'Près du couloir porte 12',
            locationDescription: 'Wheelchair-accessible toilets, nursing room, and baby care suite.',
            locationDescriptionFr: 'Toilettes accessibles aux fauteuils roulants et espace soins bébé.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 22,
            yPercent: 62,
            distancesFromZones: { 'east-hall': 40, 'mid-spine': 170, 'west-y': 375 }
          },
          {
            id: 'hkg-p1',
            category: 'POWER',
            name: 'Workstations & UK/USB Charging — Gates 1–71',
            nameFr: 'Bureaux et prises UK/USB — Portes 1–71',
            zoneId: 'mid-spine',
            zoneLabel: 'Central spine charging desks (25–35)',
            zoneLabelFr: 'Bureaux allée centrale (25–35)',
            locationDescription: 'UK Type G 220V sockets, wireless chargers, and USB ports.',
            locationDescriptionFr: 'Prises britanniques Type G 220 V, charge sans fil et ports USB.',
            xPercent: 56,
            yPercent: 60,
            distancesFromZones: { 'east-hall': 165, 'mid-spine': 35, 'west-y': 200 }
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
    verifiedDate: '2026-12-01',
    aliases: ['taipei', 'taoyuan', 'tpe'],
    terminals: [
      {
        id: 'tpe-t2',
        terminalName: 'Terminal 2 (Concourses C & D)',
        terminalNameFr: 'Aérogare 2 (Halls C et D)',
        layoutType: 'DUAL_PIER',
        airsideNote: 'North Concourse D (D1–D10) and South Concourse C (C1–C10) connect at the Central Departure Hall & link airside to T1.',
        airsideNoteFr: 'Les halls Nord D (D1–D10) et Sud C (C1–C10) se rejoignent au hall central et communiquent avec T1.',
        securityCheckpointLabel: 'Terminal 2 Departures Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports Aérogare 2',
        gateZones: [
          { id: 'pier-c', label: 'South Concourse C (C1–C10)', labelFr: 'Hall Sud C (C1–C10)', gateRange: 'C1–C10', xPercent: 24, yPercent: 48, widthPercent: 24 },
          { id: 't2-central', label: 'Central Departure Hall', labelFr: 'Hall central des départs', gateRange: 'Central', xPercent: 50, yPercent: 28, widthPercent: 22 },
          { id: 'pier-d', label: 'North Concourse D (D1–D10)', labelFr: 'Hall Nord D (D1–D10)', gateRange: 'D1–D10', xPercent: 76, yPercent: 48, widthPercent: 24 }
        ],
        amenities: [
          {
            id: 'tpe-w1',
            category: 'WATER',
            name: 'Drinking Water Station — Gate C4 & Gate D4',
            nameFr: 'Station d’eau potable — Portes C4 et D4',
            zoneId: 'pier-c',
            zoneLabel: 'Near Gate C4 restroom alcove',
            zoneLabelFr: 'Près des toilettes porte C4',
            locationDescription: 'Hot, warm & cold purified water refill dispenser.',
            locationDescriptionFr: 'Fontaine d’eau purifiée chaude, tiède et froide.',
            isColdFiltered: true,
            xPercent: 24,
            yPercent: 34,
            distancesFromZones: { 'pier-c': 40, 't2-central': 140, 'pier-d': 290 }
          },
          {
            id: 'tpe-w2',
            category: 'WATER',
            name: 'Water Dispenser — Concourse D5',
            nameFr: 'Fontaine d’eau — Hall D5',
            zoneId: 'pier-d',
            zoneLabel: 'Near Gate D5 corridor',
            zoneLabelFr: 'Près du couloir porte D5',
            locationDescription: 'Free bottle filling station along Concourse D.',
            locationDescriptionFr: 'Station gratuite de remplissage dans le hall D.',
            isColdFiltered: true,
            xPercent: 76,
            yPercent: 34,
            distancesFromZones: { 'pier-c': 295, 't2-central': 145, 'pier-d': 40 }
          },
          {
            id: 'tpe-r1',
            category: 'RESTROOM',
            name: 'Accessible & Nursing Suite — C5 & D5',
            nameFr: 'Toilettes accessibles et allaitement — C5 et D5',
            zoneId: 'pier-d',
            zoneLabel: 'Near Gate D5 themed lounge',
            zoneLabelFr: 'Près du salon thématique D5',
            locationDescription: 'Wheelchair-accessible toilets, nursery room, and diaper-changing stations.',
            locationDescriptionFr: 'Toilettes accessibles, salle d’allaitement et tables à langer.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 78,
            yPercent: 62,
            distancesFromZones: { 'pier-c': 300, 't2-central': 150, 'pier-d': 35 }
          },
          {
            id: 'tpe-p1',
            category: 'POWER',
            name: 'E-Library & Power Lounges — Gates C & D',
            nameFr: 'Zones de travail et prises Type A/USB — C et D',
            zoneId: 't2-central',
            zoneLabel: 'Central Departure Hall & Gate C3/D3',
            zoneLabelFr: 'Hall central et portes C3/D3',
            locationDescription: '110V Type A outlets (compatible with North American plugs) & USB.',
            locationDescriptionFr: 'Prises 110 V Type A (compatibles fiches nord-américaines) et ports USB.',
            xPercent: 52,
            yPercent: 44,
            distancesFromZones: { 'pier-c': 130, 't2-central': 35, 'pier-d': 135 }
          }
        ]
      }
    ]
  },
  {
    code: 'SIN',
    city: 'Singapore',
    cityFr: 'Singapour',
    country: 'Singapore',
    countryFr: 'Singapour',
    airportName: 'Singapore Changi Airport',
    airportNameFr: 'Aéroport de Singapour-Changi',
    region: 'ASIA',
    verifiedDate: '2026-12-01',
    aliases: ['singapore', 'singapour', 'changi', 'sin'],
    terminals: [
      {
        id: 'sin-t1',
        terminalName: 'Terminal 1 (Piers C & D)',
        terminalNameFr: 'Aérogare 1 (Jetées C et D)',
        layoutType: 'DUAL_PIER',
        airsideNote: 'Security screening at Changi T1 takes place at each individual gate holdroom — fill water bottles in the concourse before entering the gate queue.',
        airsideNoteFr: 'À Changi T1, le contrôle de sûreté s’effectue à l’entrée de chaque porte : remplissez vos gourdes dans le hall avant d’entrer en salle d’embarquement.',
        securityCheckpointLabel: 'Central Immigration Exit (Security Screening at Each Gate)',
        securityCheckpointLabelFr: 'Contrôle passeports central (Sûreté individuelle à chaque porte)',
        gateZones: [
          { id: 'pier-c', label: 'Pier C (Gates C1–C26)', labelFr: 'Jetée C (Portes C1–C26)', gateRange: 'C1–C26', xPercent: 24, yPercent: 48, widthPercent: 24 },
          { id: 't1-transit', label: 'Central Transit Mall & Skytrain', labelFr: 'Galerie centrale et Skytrain', gateRange: 'Central', xPercent: 50, yPercent: 28, widthPercent: 22 },
          { id: 'pier-d', label: 'Pier D (Gates D30–D49)', labelFr: 'Jetée D (Portes D30–D49)', gateRange: 'D30–D49', xPercent: 76, yPercent: 48, widthPercent: 24 }
        ],
        amenities: [
          {
            id: 'sin-w1',
            category: 'WATER',
            name: 'Water Refill Fountain — Pier C & Pier D Holdroom Entries',
            nameFr: 'Fontaine d’eau — Entrées salles C et D',
            zoneId: 'pier-c',
            zoneLabel: 'Concourse corridor near Gate C14 (pre-holdroom)',
            zoneLabelFr: 'Couloir porte C14 (avant la sûreté de porte)',
            locationDescription: 'Warm & chilled drinking water dispenser outside gate security.',
            locationDescriptionFr: 'Fontaine d’eau chaude et fraîche hors contrôle de porte.',
            isColdFiltered: true,
            xPercent: 24,
            yPercent: 34,
            distancesFromZones: { 'pier-c': 40, 't1-transit': 135, 'pier-d': 285 }
          },
          {
            id: 'sin-w2',
            category: 'WATER',
            name: 'Drinking Water Tap — Pier D36 Corridor',
            nameFr: 'Point d’eau — Couloir Porte D36',
            zoneId: 'pier-d',
            zoneLabel: 'Near Gate D36 outside gate holdroom',
            zoneLabelFr: 'Près de la porte D36 avant le contrôle',
            locationDescription: 'Chilled bottle refill station along Pier D concourse.',
            locationDescriptionFr: 'Fontaine d’eau réfrigérée le long de la jetée D.',
            isColdFiltered: true,
            xPercent: 76,
            yPercent: 34,
            distancesFromZones: { 'pier-c': 285, 't1-transit': 140, 'pier-d': 40 }
          },
          {
            id: 'sin-r1',
            category: 'RESTROOM',
            name: 'Accessible & Baby Care Rooms — Piers C & D',
            nameFr: 'Toilettes accessibles et soins bébé — Jetées C et D',
            zoneId: 't1-transit',
            zoneLabel: 'Central Transit Mall & Gate C16 / D38',
            zoneLabelFr: 'Galerie centrale et portes C16 / D38',
            locationDescription: 'Accessible toilets, nursing room, and baby care facilities.',
            locationDescriptionFr: 'Toilettes accessibles, salle d’allaitement et espace bébé.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 50,
            yPercent: 44,
            distancesFromZones: { 'pier-c': 130, 't1-transit': 35, 'pier-d': 135 }
          },
          {
            id: 'sin-p1',
            category: 'POWER',
            name: 'Charging Counters & Seating — Transit Mall & Piers',
            nameFr: 'Bornes de recharge et sièges — Galerie et Jetées',
            zoneId: 'pier-d',
            zoneLabel: 'Central Transit Lounge & Pier D seating',
            zoneLabelFr: 'Salon central et sièges jetée D',
            locationDescription: 'Type G (UK-style) 230V sockets and USB-A/USB-C charging ports.',
            locationDescriptionFr: 'Prises Type G 230 V et ports USB-A/USB-C.',
            xPercent: 78,
            yPercent: 60,
            distancesFromZones: { 'pier-c': 275, 't1-transit': 135, 'pier-d': 35 }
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
    verifiedDate: '2026-12-01',
    aliases: ['bangkok', 'suvarnabhumi', 'bkk'],
    terminals: [
      {
        id: 'bkk-main',
        terminalName: 'Main Terminal (International Concourses C, D, E, F & G)',
        terminalNameFr: 'Aérogare principale (Halls internationaux C, D, E, F et G)',
        layoutType: 'CONCOURSE_Y',
        airsideNote: 'Main Spine Concourse D links east to Concourses C and west to Concourses E, F, and G.',
        airsideNoteFr: 'Le hall central D relie les jetées est (C) et ouest (E, F et G).',
        securityCheckpointLabel: 'Departures Level 4 Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports Départs Niveau 4',
        gateZones: [
          { id: 'concourse-c', label: 'East Concourse C (C1–C10)', labelFr: 'Hall Est C (C1–C10)', gateRange: 'C1–C10', xPercent: 22, yPercent: 48, widthPercent: 22 },
          { id: 'concourse-d', label: 'Central Concourse D (D1–D8)', labelFr: 'Hall Central D (D1–D8)', gateRange: 'D1–D8', xPercent: 50, yPercent: 34, widthPercent: 24 },
          { id: 'concourse-efg', label: 'West Concourses E/F/G', labelFr: 'Halls Ouest E/F/G', gateRange: 'E1–G5', xPercent: 78, yPercent: 52, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'bkk-w1',
            category: 'WATER',
            name: 'Free Drinking Water Fountain — Concourse D / E / C',
            nameFr: 'Fontaine d’eau potable gratuite — Halls D / E / C',
            zoneId: 'concourse-d',
            zoneLabel: 'Near Gate D5 & Central Crossroads',
            zoneLabelFr: 'Près de la porte D5 et carrefour central',
            locationDescription: 'Filtered chilled water fountain adjacent to restroom blocks.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée près des blocs sanitaires.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 28,
            distancesFromZones: { 'concourse-c': 165, 'concourse-d': 45, 'concourse-efg': 185 }
          },
          {
            id: 'bkk-r1',
            category: 'RESTROOM',
            name: 'Accessible Restrooms & Baby Care — C, D & E/F/G',
            nameFr: 'Toilettes accessibles et soins bébé — C, D et E/F/G',
            zoneId: 'concourse-efg',
            zoneLabel: 'Junction of Concourses E / F / G',
            zoneLabelFr: 'Carrefour des halls E / F / G',
            locationDescription: 'Wheelchair-accessible toilets and baby changing facilities.',
            locationDescriptionFr: 'Toilettes accessibles et tables à langer.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 78,
            yPercent: 64,
            distancesFromZones: { 'concourse-c': 350, 'concourse-d': 185, 'concourse-efg': 45 }
          },
          {
            id: 'bkk-r2',
            category: 'RESTROOM',
            name: 'Concourse C Washrooms — Gate C4',
            nameFr: 'Toilettes Hall C — Porte C4',
            zoneId: 'concourse-c',
            zoneLabel: 'Mid-Concourse C near Gate C4',
            zoneLabelFr: 'Milieu hall C près porte C4',
            locationDescription: 'Accessible stalls and family baby changing alcove.',
            locationDescriptionFr: 'Cabines accessibles et espace à langer.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 22,
            yPercent: 62,
            distancesFromZones: { 'concourse-c': 40, 'concourse-d': 170, 'concourse-efg': 355 }
          },
          {
            id: 'bkk-p1',
            category: 'POWER',
            name: 'Free Charging Towers — Concourses C–G',
            nameFr: 'Bornes de recharge gratuites — Halls C–G',
            zoneId: 'concourse-d',
            zoneLabel: 'Gate D2–D7 seating bays',
            zoneLabelFr: 'Zones d’attente portes D2–D7',
            locationDescription: 'Universal 220V outlets (Type A/B/C compatible) and USB charging.',
            locationDescriptionFr: 'Prises universelles 220 V (compatibles Type A/B/C) et ports USB.',
            xPercent: 54,
            yPercent: 46,
            distancesFromZones: { 'concourse-c': 160, 'concourse-d': 35, 'concourse-efg': 175 }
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
    verifiedDate: '2026-12-01',
    aliases: ['delhi', 'new delhi', 'del', 'igi'],
    terminals: [
      {
        id: 'del-t3',
        terminalName: 'Terminal 3 (International Pier Gates 1–26)',
        terminalNameFr: 'Aérogare 3 (Jetée internationale Portes 1–26)',
        layoutType: 'LINEAR',
        airsideNote: 'International departures branch left from the Central T3 Shopping Atrium along the International Pier (Gates 1–26).',
        airsideNoteFr: 'Les départs internationaux s’étendent depuis le hall commercial central le long de la jetée internationale (portes 1–26).',
        securityCheckpointLabel: 'T3 International Security & Immigration',
        securityCheckpointLabelFr: 'Contrôle sûreté et immigration internationale A3',
        gateZones: [
          { id: 't3-atrium', label: 'Central Atrium & Gates 1–6', labelFr: 'Atrium central et Portes 1–6', gateRange: '1–6', xPercent: 22, yPercent: 48, widthPercent: 22 },
          { id: 't3-mid', label: 'Mid Pier (Gates 7–16)', labelFr: 'Milieu jetée (Portes 7–16)', gateRange: '7–16', xPercent: 50, yPercent: 48, widthPercent: 24 },
          { id: 't3-end', label: 'Far Pier (Gates 17–26)', labelFr: 'Bout de jetée (Portes 17–26)', gateRange: '17–26', xPercent: 80, yPercent: 48, widthPercent: 20 }
        ],
        amenities: [
          {
            id: 'del-w1',
            category: 'WATER',
            name: 'RO Filtered Water Dispenser — Gates 4, 12 & 20',
            nameFr: 'Fontaine d’eau filtrée RO — Portes 4, 12 et 20',
            zoneId: 't3-mid',
            zoneLabel: 'Beside Gate 12 restroom corridor',
            zoneLabelFr: 'À côté des toilettes porte 12',
            locationDescription: 'Purified RO drinking water & bottle fill station.',
            locationDescriptionFr: 'Fontaine d’eau potable purifiée par osmose inverse.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 34,
            distancesFromZones: { 't3-atrium': 155, 't3-mid': 40, 't3-end': 165 }
          },
          {
            id: 'del-r1',
            category: 'RESTROOM',
            name: 'PRM & Baby Care Washrooms — Gates 5 & 18',
            nameFr: 'Toilettes accessibles et soins bébé — Portes 5 et 18',
            zoneId: 't3-end',
            zoneLabel: 'Near Gate 18 corridor',
            zoneLabelFr: 'Près du couloir porte 18',
            locationDescription: 'Accessible toilets and dedicated baby care room.',
            locationDescriptionFr: 'Toilettes accessibles et salle de soins bébé.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 80,
            yPercent: 62,
            distancesFromZones: { 't3-atrium': 320, 't3-mid': 160, 't3-end': 40 }
          },
          {
            id: 'del-p1',
            category: 'POWER',
            name: 'Power Columns & Lounge Seating — Gates 1–26',
            nameFr: 'Bornes de recharge — Portes 1–26',
            zoneId: 't3-atrium',
            zoneLabel: 'Atrium & Mid Pier laptop stations',
            zoneLabelFr: 'Atrium et stations centrales',
            locationDescription: 'Universal 230V sockets and USB charging hubs.',
            locationDescriptionFr: 'Prises universelles 230 V et ports USB.',
            xPercent: 24,
            yPercent: 60,
            distancesFromZones: { 't3-atrium': 35, 't3-mid': 150, 't3-end': 310 }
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
    verifiedDate: '2026-12-01',
    aliases: ['dubai', 'dubaï', 'dxb'],
    terminals: [
      {
        id: 'dxb-t3',
        terminalName: 'Terminal 3 (Concourses A & B)',
        terminalNameFr: 'Aérogare 3 (Halls A et B)',
        layoutType: 'DUAL_PIER',
        airsideNote: 'Concourse B connects directly to Departures; automated underground train links airside to Satellite Concourse A (A1–A24).',
        airsideNoteFr: 'Le hall B est relié directement aux départs; le train souterrain relie côté piste le satellite Hall A (A1–A24).',
        securityCheckpointLabel: 'Terminal 3 Departures Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté et passeports Aérogare 3',
        gateZones: [
          { id: 'concourse-b-west', label: 'Concourse B West (B1–B14)', labelFr: 'Hall B Ouest (B1–B14)', gateRange: 'B1–B14', xPercent: 22, yPercent: 48, widthPercent: 22 },
          { id: 'concourse-b-east', label: 'Concourse B East (B15–B32)', labelFr: 'Hall B Est (B15–B32)', gateRange: 'B15–B32', xPercent: 50, yPercent: 48, widthPercent: 22 },
          { id: 'concourse-a', label: 'Concourse A Satellite (A1–A24)', labelFr: 'Satellite Hall A (A1–A24)', gateRange: 'A1–A24', xPercent: 80, yPercent: 48, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'dxb-w1',
            category: 'WATER',
            name: 'Drinking Water Fountains — Concourses A & B',
            nameFr: 'Fontaines d’eau potable — Halls A et B',
            zoneId: 'concourse-b-east',
            zoneLabel: 'Near Gate B18 & Concourse B central lifts',
            zoneLabelFr: 'Près de la porte B18 et des ascenseurs centraux',
            locationDescription: 'Chilled drinking water fountains beside main restroom corridors.',
            locationDescriptionFr: 'Fontaines d’eau fraîche à côté des couloirs sanitaires.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 34,
            distancesFromZones: { 'concourse-b-west': 185, 'concourse-b-east': 45, 'concourse-a': 390 }
          },
          {
            id: 'dxb-w2',
            category: 'WATER',
            name: 'Water Fountain — Concourse A Central (A12)',
            nameFr: 'Fontaine d’eau — Centre Hall A (A12)',
            zoneId: 'concourse-a',
            zoneLabel: 'Central plaza near Gate A12',
            zoneLabelFr: 'Place centrale près porte A12',
            locationDescription: 'Drinking water & bottle refill fountain in Concourse A.',
            locationDescriptionFr: 'Fontaine d’eau potable dans le Hall A.',
            isColdFiltered: true,
            xPercent: 80,
            yPercent: 34,
            distancesFromZones: { 'concourse-b-west': 490, 'concourse-b-east': 395, 'concourse-a': 45 }
          },
          {
            id: 'dxb-r1',
            category: 'RESTROOM',
            name: 'Accessible & Family Washrooms — B8, B22 & A14',
            nameFr: 'Toilettes accessibles et familiales — B8, B22 et A14',
            zoneId: 'concourse-b-west',
            zoneLabel: 'Near Gate B8 corridor',
            zoneLabelFr: 'Près du couloir porte B8',
            locationDescription: 'PRM-accessible toilets, baby changing room, and prayer rooms.',
            locationDescriptionFr: 'Toilettes accessibles PMR, espace bébé et salles de prière.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 22,
            yPercent: 62,
            distancesFromZones: { 'concourse-b-west': 40, 'concourse-b-east': 180, 'concourse-a': 485 }
          },
          {
            id: 'dxb-p1',
            category: 'POWER',
            name: 'Recharge Lounges & Type G / USB Outlets',
            nameFr: 'Zones de recharge prises Type G / USB',
            zoneId: 'concourse-a',
            zoneLabel: 'Concourse A & B central gate lounges',
            zoneLabelFr: 'Salons d’embarquement Halls A et B',
            locationDescription: 'UK-style Type G 230V outlets and USB charging stations.',
            locationDescriptionFr: 'Prises Type G 230 V et bornes de recharge USB.',
            xPercent: 80,
            yPercent: 62,
            distancesFromZones: { 'concourse-b-west': 480, 'concourse-b-east': 385, 'concourse-a': 40 }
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
    verifiedDate: '2026-12-01',
    aliases: ['doha', 'hamad', 'doh'],
    terminals: [
      {
        id: 'doh-main',
        terminalName: 'Main Terminal (Concourses A–E)',
        terminalNameFr: 'Aérogare principale (Halls A à E)',
        layoutType: 'CONCOURSE_Y',
        airsideNote: 'All Concourses A, B, C, D, and E connect under one continuous airside roof with an elevated interior Passenger Train along Concourse C.',
        airsideNoteFr: 'Tous les halls A à E communiquent sous un même toit, avec un train intérieur le long du hall C.',
        securityCheckpointLabel: 'Departures / Transfer Security Checkpoints',
        securityCheckpointLabelFr: 'Contrôles de sûreté Départs et Correspondances',
        gateZones: [
          { id: 'south-ab', label: 'South Concourses A & B', labelFr: 'Halls Sud A et B', gateRange: 'A1–B10', xPercent: 22, yPercent: 48, widthPercent: 22 },
          { id: 'central-c', label: 'Central Concourse C (C1–C13)', labelFr: 'Hall Central C (C1–C13)', gateRange: 'C1–C13', xPercent: 50, yPercent: 34, widthPercent: 24 },
          { id: 'north-de', label: 'North Concourses D & E', labelFr: 'Halls Nord D et E', gateRange: 'D1–E24', xPercent: 78, yPercent: 52, widthPercent: 22 }
        ],
        amenities: [
          {
            id: 'doh-w1',
            category: 'WATER',
            name: 'Drinking Water Fountains — Concourses A–E',
            nameFr: 'Fontaines d’eau potable — Halls A–E',
            zoneId: 'central-c',
            zoneLabel: 'Near Gate C5 & Central Lamp Bear concourse',
            zoneLabelFr: 'Près de la porte C5 et du hall central',
            locationDescription: 'Chilled filtered water refill fountains beside washroom suites.',
            locationDescriptionFr: 'Fontaines d’eau fraîche filtrée près des sanitaires.',
            isColdFiltered: true,
            xPercent: 50,
            yPercent: 28,
            distancesFromZones: { 'south-ab': 180, 'central-c': 45, 'north-de': 220 }
          },
          {
            id: 'doh-r1',
            category: 'RESTROOM',
            name: 'Accessible & Family Washrooms — South & North',
            nameFr: 'Toilettes accessibles et familiales — Sud et Nord',
            zoneId: 'north-de',
            zoneLabel: 'Concourse D/E Orchard junction',
            zoneLabelFr: 'Carrefour Halls D/E (The Orchard)',
            locationDescription: 'PRM-accessible toilets, family care rooms, and baby changing suites.',
            locationDescriptionFr: 'Toilettes PMR, salles familiales et espaces à langer.',
            isAccessible: true,
            hasBabyChanging: true,
            xPercent: 78,
            yPercent: 64,
            distancesFromZones: { 'south-ab': 390, 'central-c': 215, 'north-de': 45 }
          },
          {
            id: 'doh-p1',
            category: 'POWER',
            name: 'Quiet Rooms & Type G / USB Charging — Concourses A–E',
            nameFr: 'Salles calmes et bornes Type G / USB — A–E',
            zoneId: 'south-ab',
            zoneLabel: 'Concourse A/B quiet seating & work bays',
            zoneLabelFr: 'Zones calmes et bureaux Halls A/B',
            locationDescription: 'UK-style Type G 240V sockets and USB ports built into seating clusters.',
            locationDescriptionFr: 'Prises Type G 240 V et ports USB intégrés aux sièges.',
            xPercent: 24,
            yPercent: 60,
            distancesFromZones: { 'south-ab': 40, 'central-c': 175, 'north-de': 380 }
          }
        ]
      }
    ]
  }
];
