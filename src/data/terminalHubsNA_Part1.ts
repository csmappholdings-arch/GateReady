import { RawHubInput } from './terminalHubsHelpers';

export const NORTH_AMERICA_HUBS_PART1: RawHubInput[] = [
  {
    code: 'YYZ',
    city: 'Toronto',
    cityFr: 'Toronto',
    country: 'Canada',
    countryFr: 'Canada',
    airportName: 'Toronto Pearson International Airport',
    airportNameFr: 'Aéroport international Pearson de Toronto',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['toronto', 'pearson', 'yyz', 'malton'],
    terminals: [
      {
        id: 'yyz-t1',
        slug: 'toronto-pearson-terminal-1',
        terminalName: 'Terminal 1 (Concourses D, E & F)',
        terminalNameFr: 'Aérogare 1 (Salles D, E et F)',
        layoutType: 'Y_HUB',
        centerLat: 43.6817,
        centerLng: -79.6122,
        airsideNote: 'Post-security international/transborder/domestic concourses; US Preclearance is located in Concourse F.',
        airsideNoteFr: 'Zones après sûreté (national, transfrontalier et international); prédédouanement É.-U. dans le hall F.',
        securityCheckpointLabel: 'T1 Security Screening (Domestic / International / US Preclearance)',
        securityCheckpointLabelFr: 'Contrôle de sûreté A1 (National / International / É.-U.)',
        gateZones: [
          { id: 'd-north', label: 'Concourse D (D1–D28)', labelFr: 'Aile D (D1–D28)', gateRange: 'D1–D28', xPercent: 20, yPercent: 24, widthPercent: 24, lat: 43.6836, lng: -79.6104 },
          { id: 'd-south', label: 'Concourse D (D31–D45)', labelFr: 'Aile D (D31–D45)', gateRange: 'D31–D45', xPercent: 52, yPercent: 24, widthPercent: 24, lat: 43.6818, lng: -79.6122 },
          { id: 'e-intl', label: 'Concourse E International (E70–E81)', labelFr: 'Aile E International (E70–E81)', gateRange: 'E70–E81', xPercent: 78, yPercent: 46, widthPercent: 20, lat: 43.6808, lng: -79.6152 },
          { id: 'f-usa', label: 'Concourse F Transborder (F50–F99)', labelFr: 'Aile F Transfrontalier (F50–F99)', gateRange: 'F50–F99', xPercent: 24, yPercent: 68, widthPercent: 30, lat: 43.6793, lng: -79.6114 }
        ],
        amenities: [
          {
            id: 'yyz-w1', category: 'WATER', name: 'Bottle Refill Station — Concourse D Node', nameFr: 'Station de remplissage d’eau — Aile D',
            zoneId: 'd-north', zoneLabel: 'Near Gate D20 corridor', zoneLabelFr: 'Près du couloir porte D20',
            locationDescription: 'Filtered bottle filler beside the Concourse D central washroom block.',
            locationDescriptionFr: 'Fontaine de remplissage filtrée près des toilettes centrales de l’aile D.',
            isColdFiltered: true, xPercent: 34, yPercent: 28,
            distancesFromZones: { 'd-north': 55, 'd-south': 115, 'e-intl': 220, 'f-usa': 290 }
          },
          {
            id: 'yyz-w2', category: 'WATER', name: 'Bottle Refill Station — Concourse F Hammerhead', nameFr: 'Station de remplissage d’eau — Aile F',
            zoneId: 'f-usa', zoneLabel: 'Near Gate F64 concourse fork', zoneLabelFr: 'Près de la bifurcation porte F64',
            locationDescription: 'Chilled drinking fountain and bottle fill spout post-US Preclearance.',
            locationDescriptionFr: 'Fontaine d’eau réfrigérée et bec de remplissage après le prédédouanement É.-U.',
            isColdFiltered: true, xPercent: 32, yPercent: 64,
            distancesFromZones: { 'd-north': 285, 'd-south': 310, 'e-intl': 340, 'f-usa': 45 }
          },
          {
            id: 'yyz-r1', category: 'RESTROOM', name: 'Washrooms & Family Care — Concourse D / E Junction', nameFr: 'Toilettes et salle familiale — Jonction D / E',
            zoneId: 'd-south', zoneLabel: 'Between Gates D36 & E72', zoneLabelFr: 'Entre les portes D36 et E72',
            locationDescription: 'Accessible stalls, adult/baby changing table, and tactile signage.',
            locationDescriptionFr: 'Cabines accessibles, table à langer et signalisation tactile.',
            isAccessible: true, hasBabyChanging: true, xPercent: 64, yPercent: 35,
            distancesFromZones: { 'd-north': 140, 'd-south': 50, 'e-intl': 95, 'f-usa': 260 }
          },
          {
            id: 'yyz-r2', category: 'RESTROOM', name: 'Accessible Washrooms — Concourse F Central', nameFr: 'Toilettes accessibles — Centre aile F',
            zoneId: 'f-usa', zoneLabel: 'Near Gate F60 corridor', zoneLabelFr: 'Près du couloir porte F60',
            locationDescription: 'Multi-stall washrooms with family/accessible private room.',
            locationDescriptionFr: 'Toilettes complètes avec salle familiale privée accessible.',
            isAccessible: true, hasBabyChanging: true, xPercent: 28, yPercent: 72,
            distancesFromZones: { 'd-north': 295, 'd-south': 320, 'e-intl': 350, 'f-usa': 40 }
          },
          {
            id: 'yyz-p1', category: 'POWER', name: 'Workstations & 110V / USB Seating — Gate D33–D39', nameFr: 'Bornes de recharge 110 V / USB — Portes D33–D39',
            zoneId: 'd-south', zoneLabel: 'Gate D35 seating lounge', zoneLabelFr: 'Zone d’attente porte D35',
            locationDescription: 'Padded bench rows and high-top work counters with AC & USB ports.',
            locationDescriptionFr: 'Banquettes et comptoirs de travail avec prises secteur et ports USB.',
            xPercent: 58, yPercent: 22,
            distancesFromZones: { 'd-north': 125, 'd-south': 35, 'e-intl': 155, 'f-usa': 275 }
          },
          {
            id: 'yyz-p2', category: 'POWER', name: 'Power Towers & Seating — Concourses E & F', nameFr: 'Comptoirs avec prises — Ailes E et F',
            zoneId: 'e-intl', zoneLabel: 'Near Gate E75', zoneLabelFr: 'Près de la porte E75',
            locationDescription: 'Seated charging counters facing apron windows.',
            locationDescriptionFr: 'Comptoirs de recharge avec vue sur les pistes.',
            xPercent: 74, yPercent: 48,
            distancesFromZones: { 'd-north': 210, 'd-south': 140, 'e-intl': 40, 'f-usa': 230 }
          },
          {
            id: 'yyz-lg1', category: 'LOUNGE', name: 'Air Canada Maple Leaf Lounge & Plaza Premium — T1', nameFr: 'Salon Feuille d’érable Air Canada et Plaza Premium — A1',
            zoneId: 'e-intl', zoneLabel: 'Concourse E near Gate E77 (Domestic D20 / Transborder F56)', zoneLabelFr: 'Aile E près porte E77 (National D20 / É.-U. F56)',
            locationDescription: 'Star Alliance / Air Canada Maple Leaf Lounges across Domestic, International, and Transborder concourses plus Plaza Premium Concourse E.',
            locationDescriptionFr: 'Salons Feuille d’érable Air Canada dans les trois ailes et salon Plaza Premium dans l’aile E.',
            xPercent: 70, yPercent: 42
          },
          {
            id: 'yyz-fc1', category: 'FOOD_COFFEE', name: 'T1 Food Court, Tim Hortons & Starbucks — Concourses D & E', nameFr: 'Aire de restauration, Tim Hortons et Starbucks — Ailes D et E',
            zoneId: 'd-south', zoneLabel: 'Central T1 Promenade & Gate D36', zoneLabelFr: 'Promenade centrale A1 et D36',
            locationDescription: 'Full-service dining, grab-and-go bakeries, and Tim Hortons/Starbucks coffee bars across concourses.',
            locationDescriptionFr: 'Restaurants, comptoirs rapides et cafés Tim Hortons / Starbucks dans les ailes.',
            xPercent: 55, yPercent: 30
          },
          {
            id: 'yyz-ph1', category: 'PHARMACY', name: 'Pharmasave / Relay Travel Pharmacy — T1 Concourse', nameFr: 'Pharmasave / Relay — Produits de pharmacie A1',
            zoneId: 'd-north', zoneLabel: 'Post-security Domestic & International Promenade', zoneLabelFr: 'Promenade après sûreté (National et International)',
            locationDescription: 'Over-the-counter pain relief, motion sickness remedies, and travel toiletries.',
            locationDescriptionFr: 'Médicaments sans ordonnance, trousses d’urgence et articles de toilette.',
            xPercent: 30, yPercent: 34
          },
          {
            id: 'yyz-nu1', category: 'NURSING', name: 'Mamava & Pearson Nursing Rooms — T1', nameFr: 'Salles d’allaitement Mamava et Pearson — A1',
            zoneId: 'd-south', zoneLabel: 'Near Gate D36 & Gate F60', zoneLabelFr: 'Près des portes D36 et F60',
            locationDescription: 'Private lockable nursing rooms with seating and electrical outlets.',
            locationDescriptionFr: 'Salles d’allaitement privées verrouillables avec siège et prise électrique.',
            xPercent: 48, yPercent: 32
          },
          {
            id: 'yyz-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer & Reflection Room — T1', nameFr: 'Salle de prière multiconfessionnelle — A1',
            zoneId: 'd-north', zoneLabel: 'Terminal 1 Level 3 (near Domestic/Intl corridor)', zoneLabelFr: 'Aérogare 1 Niveau 3 (couloir national/intl)',
            locationDescription: 'Quiet multi-faith meditation and prayer room open 24 hours.',
            locationDescriptionFr: 'Espace calme de prière et de recueillement accessible en tout temps.',
            xPercent: 18, yPercent: 34
          },
          {
            id: 'yyz-kp1', category: 'KIDS_PLAY', name: 'Pearson Children’s Play Area — Concourse D', nameFr: 'Aire de jeux pour enfants — Aile D',
            zoneId: 'd-north', zoneLabel: 'Near Gate D24 boarding bay', zoneLabelFr: 'Près de la porte D24',
            locationDescription: 'Padded aviation-themed play structure for toddlers and young travelers.',
            locationDescriptionFr: 'Aire de jeux sécurisée sur le thème de l’aviation.',
            xPercent: 26, yPercent: 20
          },
          {
            id: 'yyz-pet1', category: 'PET_RELIEF', name: 'Indoor Airside Pet Relief Room — Concourses D & F', nameFr: 'Aire intérieure pour animaux — Ailes D et F',
            zoneId: 'f-usa', zoneLabel: 'Near Gate D36 & Transborder Gate F66', zoneLabelFr: 'Près des portes D36 et F66',
            locationDescription: 'Post-security artificial-turf relief room with wash sink and bags.',
            locationDescriptionFr: 'Salle après sûreté équipée pour chiens d’assistance et animaux en cabine.',
            xPercent: 36, yPercent: 74
          },
          {
            id: 'yyz-atm1', category: 'ATM_CURRENCY', name: 'CIBC ATMs & ICE Currency Exchange — T1', nameFr: 'Guichets CIBC et bureau de change ICE — A1',
            zoneId: 'd-south', zoneLabel: 'Concourses D / E International junction', zoneLabelFr: 'Jonction des ailes D et E',
            locationDescription: 'CAD & USD ATM cash dispensers and multi-currency exchange counters.',
            locationDescriptionFr: 'Guichets automatiques CAD/USD et comptoirs de change de devises.',
            xPercent: 60, yPercent: 38
          },
          {
            id: 'yyz-inf1', category: 'INFO_TRANSIT', name: 'Toronto Pearson Info & Connections Desk', nameFr: 'Comptoir d’information et correspondances Pearson',
            zoneId: 'd-south', zoneLabel: 'Central Promenade & Concourse E transfer hall', zoneLabelFr: 'Promenade centrale et hall E',
            locationDescription: 'Volunteer information ambassadors and international connection guidance.',
            locationDescriptionFr: 'Agents d’accueil et assistance aux correspondances internationales.',
            xPercent: 52, yPercent: 36
          },
          {
            id: 'yyz-bag1', category: 'BAGGAGE', name: 'T1 Baggage Services & Oversize Claim', nameFr: 'Services bagages et réclamation hors format A1',
            zoneId: 'd-north', zoneLabel: 'Arrivals Level 1 & Check-In Baggage Service', zoneLabelFr: 'Niveau Arrivées 1 et comptoir bagages',
            locationDescription: 'Lost luggage counters, excess-baggage payment desks, and oversize carousels.',
            locationDescriptionFr: 'Comptoirs de bagages retardés et carrousels hors format.',
            xPercent: 14, yPercent: 40
          },
          {
            id: 'yyz-ex1', category: 'EXITS_GROUND', name: 'UP Express Rail & Ground Transport — T1', nameFr: 'Train UP Express et transport terrestre — A1',
            zoneId: 'd-north', zoneLabel: 'Level 1 Ground Level & UP Express Link', zoneLabelFr: 'Niveau 1 et passerelle UP Express',
            locationDescription: 'Direct Union Pearson Express train to downtown Toronto plus taxi/ride-share bays.',
            locationDescriptionFr: 'Train UP Express vers le centre-ville de Toronto, taxis et covoiturage.',
            xPercent: 14, yPercent: 22
          }
        ]
      }
    ]
  },
  {
    code: 'YVR',
    city: 'Vancouver',
    cityFr: 'Vancouver',
    country: 'Canada',
    countryFr: 'Canada',
    airportName: 'Vancouver International Airport',
    airportNameFr: 'Aéroport international de Vancouver',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['vancouver', 'yvr', 'richmond'],
    terminals: [
      {
        id: 'yvr-intl',
        slug: 'vancouver-international-terminal',
        terminalName: 'International Terminal (Gates D50–D78)',
        terminalNameFr: 'Aérogare internationale (Portes D50–D78)',
        layoutType: 'LINEAR',
        centerLat: 49.1946,
        centerLng: -123.1783,
        airsideNote: 'Post-security International Wing (Concourse D); US Transborder departures clear CBP in Concourse E (E70–E96).',
        airsideNoteFr: 'Aile internationale après sûreté (aile D); les vols vers les É.-U. passent par l’aile E.',
        securityCheckpointLabel: 'International Security Screening (Level 3)',
        securityCheckpointLabelFr: 'Contrôle de sûreté international (Niveau 3)',
        gateZones: [
          { id: 'd50-59', label: 'Central Atrium (D50–D59)', labelFr: 'Atrium central (D50–D59)', gateRange: 'D50–D59', xPercent: 22, yPercent: 46, widthPercent: 22, lat: 49.1948, lng: -123.1766 },
          { id: 'd60-68', label: 'Mid Concourse (D60–D68)', labelFr: 'Milieu d’aile D (D60–D68)', gateRange: 'D60–D68', xPercent: 50, yPercent: 46, widthPercent: 22, lat: 49.1946, lng: -123.1783 },
          { id: 'd69-78', label: 'West Concourse (D69–D78)', labelFr: 'Bout ouest aile D (D69–D78)', gateRange: 'D69–D78', xPercent: 78, yPercent: 46, widthPercent: 20, lat: 49.1943, lng: -123.1806 }
        ],
        amenities: [
          {
            id: 'yvr-w1', category: 'WATER', name: 'Water Refill Station — Creek Atrium', nameFr: 'Station de remplissage d’eau — Atrium central',
            zoneId: 'd50-59', zoneLabel: 'Near Gate D53 & Indoor Creek', zoneLabelFr: 'Près de la porte D53',
            locationDescription: 'Touchless chilled water bottle refill station past main security.',
            locationDescriptionFr: 'Fontaine sans contact après le contrôle de sûreté principal.',
            isColdFiltered: true, xPercent: 26, yPercent: 32,
            distancesFromZones: { 'd50-59': 45, 'd60-68': 140, 'd69-78': 245 }
          },
          {
            id: 'yvr-w2', category: 'WATER', name: 'Bottle Refill Fountain — Gates D66–D70', nameFr: 'Fontaine de remplissage — Portes D66–D70',
            zoneId: 'd60-68', zoneLabel: 'Beside Gate D67 washroom corridor', zoneLabelFr: 'À côté du couloir porte D67',
            locationDescription: 'Filtered bottle filler and low accessible drinking spout.',
            locationDescriptionFr: 'Distributeur d’eau filtrée avec bec abaissé accessible.',
            isColdFiltered: true, xPercent: 64, yPercent: 60,
            distancesFromZones: { 'd50-59': 165, 'd60-68': 55, 'd69-78': 95 }
          },
          {
            id: 'yvr-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — Gate D56', nameFr: 'Toilettes accessibles et familiales — Porte D56',
            zoneId: 'd50-59', zoneLabel: 'Near Gate D56 corridor', zoneLabelFr: 'Près de la porte D56',
            locationDescription: 'Step-free washrooms with family changing suite and nursing alcove.',
            locationDescriptionFr: 'Toilettes sans seuil avec salle familiale et espace d’allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 34, yPercent: 62,
            distancesFromZones: { 'd50-59': 50, 'd60-68': 105, 'd69-78': 210 }
          },
          {
            id: 'yvr-r2', category: 'RESTROOM', name: 'West Concourse Washrooms — Gate D71', nameFr: 'Toilettes aile ouest — Porte D71',
            zoneId: 'd69-78', zoneLabel: 'Opposite Gate D71 holdroom', zoneLabelFr: 'Face à la porte D71',
            locationDescription: 'Accessible stalls and baby changing facilities serving widebody gates.',
            locationDescriptionFr: 'Cabines accessibles et table à langer pour les portes gros-porteurs.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 32,
            distancesFromZones: { 'd50-59': 235, 'd60-68': 115, 'd69-78': 40 }
          },
          {
            id: 'yvr-p1', category: 'POWER', name: 'Charging Counters & Seating — D60–D65', nameFr: 'Comptoirs de recharge — D60–D65',
            zoneId: 'd60-68', zoneLabel: 'Central concourse spine (D62)', zoneLabelFr: 'Allée centrale (D62)',
            locationDescription: 'Work tables with North American 110V outlets and USB-A/USB-C ports.',
            locationDescriptionFr: 'Tables de travail avec prises 110 V et ports USB-A/USB-C.',
            xPercent: 52, yPercent: 34,
            distancesFromZones: { 'd50-59': 125, 'd60-68': 35, 'd69-78': 120 }
          },
          {
            id: 'yvr-p2', category: 'POWER', name: 'Gate Seating Power Bars — D72–D76', nameFr: 'Prises aux sièges — D72–D76',
            zoneId: 'd69-78', zoneLabel: 'Gates D73–D75 boarding lounge', zoneLabelFr: 'Salle d’embarquement D73–D75',
            locationDescription: 'Under-seat AC power rails along boarding rows.',
            locationDescriptionFr: 'Barres d’alimentation secteur sous les sièges d’embarquement.',
            xPercent: 84, yPercent: 60,
            distancesFromZones: { 'd50-59': 250, 'd60-68': 130, 'd69-78': 35 }
          },
          {
            id: 'yvr-lg1', category: 'LOUNGE', name: 'Maple Leaf Lounge, Plaza Premium & SkyTeam Lounge', nameFr: 'Salons Feuille d’érable, Plaza Premium et SkyTeam',
            zoneId: 'd50-59', zoneLabel: 'Mezzanine Level 4 above Gates D52–D54 & D67', zoneLabelFr: 'Mezzanine niveau 4 au-dessus de D52–D54 et D67',
            locationDescription: 'International airline and pay-in lounges accessed via escalator past duty free.',
            locationDescriptionFr: 'Salons internationaux accessibles par escalier mécanique après la zone hors taxes.',
            xPercent: 28, yPercent: 52
          },
          {
            id: 'yvr-fc1', category: 'FOOD_COFFEE', name: 'Salmon n’ Bannock On The Fly, Koho & Tim Hortons', nameFr: 'Salmon n’ Bannock, Koho et Tim Hortons',
            zoneId: 'd50-59', zoneLabel: 'International Atrium & Concourse D64', zoneLabelFr: 'Atrium international et D64',
            locationDescription: 'Sit-down West Coast restaurants, coffee bars, and grab-and-go markets.',
            locationDescriptionFr: 'Restaurants de la côte Ouest, cafés et comptoirs rapides.',
            xPercent: 36, yPercent: 40
          },
          {
            id: 'yvr-ph1', category: 'PHARMACY', name: 'Pharmasave International — Level 3 Airside', nameFr: 'Pharmasave International — Niveau 3 après sûreté',
            zoneId: 'd50-59', zoneLabel: 'Near Gate D53 central retail mall', zoneLabelFr: 'Galerie commerciale près porte D53',
            locationDescription: 'Travel pharmacy, first-aid supplies, and toiletries.',
            locationDescriptionFr: 'Pharmacie de voyage, premiers soins et articles essentiels.',
            xPercent: 20, yPercent: 36
          },
          {
            id: 'yvr-nu1', category: 'NURSING', name: 'Nursing Suites — Wing D', nameFr: 'Salles d’allaitement — Aile D',
            zoneId: 'd60-68', zoneLabel: 'Beside Gates D56 & D71 washrooms', zoneLabelFr: 'Près des toilettes D56 et D71',
            locationDescription: 'Quiet feeding rooms with glider chairs, sink, and changing counter.',
            locationDescriptionFr: 'Espaces d’allaitement avec fauteuil, lavabo et table à langer.',
            xPercent: 58, yPercent: 58
          },
          {
            id: 'yvr-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — International Level 3', nameFr: 'Salle de prière multiconfessionnelle — Niveau 3',
            zoneId: 'd50-59', zoneLabel: 'Main International Concourse corridor', zoneLabelFr: 'Couloir du hall international',
            locationDescription: '24-hour quiet reflection and prayer room.',
            locationDescriptionFr: 'Salle de prière et de recueillement ouverte 24 h/24.',
            xPercent: 18, yPercent: 60
          },
          {
            id: 'yvr-pet1', category: 'PET_RELIEF', name: 'Airside Pet Relief Station — Wing D', nameFr: 'Aire intérieure pour animaux — Aile D',
            zoneId: 'd60-68', zoneLabel: 'Near Gate D64 concourse alcove', zoneLabelFr: 'Près de la porte D64',
            locationDescription: 'Indoor post-security pet relief facility.',
            locationDescriptionFr: 'Installation intérieure après sûreté pour animaux d’assistance.',
            xPercent: 46, yPercent: 60
          },
          {
            id: 'yvr-atm1', category: 'ATM_CURRENCY', name: 'RBC ATMs & ICE Currency Exchange — Wing D', nameFr: 'Guichets RBC et change ICE — Aile D',
            zoneId: 'd50-59', zoneLabel: 'Central Duty Free Atrium', zoneLabelFr: 'Atrium central hors taxes',
            locationDescription: 'Multi-currency ATMs and foreign exchange desk.',
            locationDescriptionFr: 'Guichets multidevises et comptoir de change.',
            xPercent: 24, yPercent: 42
          },
          {
            id: 'yvr-inf1', category: 'INFO_TRANSIT', name: 'YVR Green Coat Customer Care Desk', nameFr: 'Comptoir d’accueil YVR',
            zoneId: 'd50-59', zoneLabel: 'Central International Atrium', zoneLabelFr: 'Atrium central international',
            locationDescription: 'Multilingual airport ambassadors and connection assistance.',
            locationDescriptionFr: 'Ambassadeurs multilingues et renseignements sur les correspondances.',
            xPercent: 30, yPercent: 44
          },
          {
            id: 'yvr-ex1', category: 'EXITS_GROUND', name: 'Canada Line SkyTrain & Ground Transport', nameFr: 'Train Canada Line SkyTrain et transport terrestre',
            zoneId: 'd50-59', zoneLabel: 'Link Building SkyTrain Station & Arrivals Level 2', zoneLabelFr: 'Station SkyTrain et niveau Arrivées 2',
            locationDescription: '26-minute SkyTrain rail link to downtown Vancouver plus taxi/ride-hail zones.',
            locationDescriptionFr: 'Liaison SkyTrain directe vers le centre-ville de Vancouver et taxis.',
            xPercent: 14, yPercent: 48
          }
        ]
      }
    ]
  },
  {
    code: 'JFK',
    city: 'New York',
    cityFr: 'New York',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'John F. Kennedy International Airport',
    airportNameFr: 'Aéroport international John-F.-Kennedy',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['new york', 'nyc', 'jfk', 'queens'],
    terminals: [
      {
        id: 'jfk-t4',
        slug: 'jfk-terminal-4',
        terminalName: 'Terminal 4 (Concourses A & B)',
        terminalNameFr: 'Aérogare 4 (Halls A et B)',
        layoutType: 'DUAL_WING',
        centerLat: 40.6437,
        centerLng: -73.7824,
        airsideNote: 'Single post-security airside complex; Retail Hall separates Concourse A (east) and Concourse B (west).',
        airsideNoteFr: 'Zone après sûreté unifiée; le hall central relie le hall A (est) et le hall B (ouest).',
        securityCheckpointLabel: 'T4 Main TSA Security Screening',
        securityCheckpointLabelFr: 'Contrôle TSA principal A4',
        gateZones: [
          { id: 't4-retail', label: 'Central Retail Hall', labelFr: 'Hall central', gateRange: 'Central', xPercent: 48, yPercent: 24, widthPercent: 26, lat: 40.6448, lng: -73.7824 },
          { id: 'concourse-a', label: 'Concourse A (A2–A21)', labelFr: 'Hall A (A2–A21)', gateRange: 'A2–A21', xPercent: 22, yPercent: 58, widthPercent: 24, lat: 40.6431, lng: -73.7801 },
          { id: 'concourse-b-mid', label: 'Concourse B (B20–B35)', labelFr: 'Hall B (B20–B35)', gateRange: 'B20–B35', xPercent: 68, yPercent: 52, widthPercent: 22, lat: 40.6424, lng: -73.7834 },
          { id: 'concourse-b-end', label: 'Concourse B Far (B36–B55)', labelFr: 'Bout du hall B (B36–B55)', gateRange: 'B36–B55', xPercent: 80, yPercent: 76, widthPercent: 20, lat: 40.6396, lng: -73.7852 }
        ],
        amenities: [
          {
            id: 'jfk-w1', category: 'WATER', name: 'Bottle Refill Station — Concourse B22', nameFr: 'Station d’eau filtrée — Hall B22',
            zoneId: 'concourse-b-mid', zoneLabel: 'Near Gate B22 restroom corridor', zoneLabelFr: 'Près du couloir porte B22',
            locationDescription: 'Chilled filtered water refill station in Concourse B.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée dans le hall B.',
            isColdFiltered: true, xPercent: 66, yPercent: 46,
            distancesFromZones: { 't4-retail': 120, 'concourse-a': 240, 'concourse-b-mid': 45, 'concourse-b-end': 185 }
          },
          {
            id: 'jfk-w2', category: 'WATER', name: 'Water Refill Station — Concourse A', nameFr: 'Station d’eau — Hall A',
            zoneId: 'concourse-a', zoneLabel: 'Near Gate A7 corridor', zoneLabelFr: 'Près de la porte A7',
            locationDescription: 'Bottle filler mounted next to Concourse A restrooms.',
            locationDescriptionFr: 'Fontaine de remplissage adjacente aux toilettes du hall A.',
            isColdFiltered: true, xPercent: 24, yPercent: 52,
            distancesFromZones: { 't4-retail': 140, 'concourse-a': 50, 'concourse-b-mid': 250, 'concourse-b-end': 380 }
          },
          {
            id: 'jfk-r1', category: 'RESTROOM', name: 'Central Concourse & Family Restrooms', nameFr: 'Toilettes centrales et familiales',
            zoneId: 't4-retail', zoneLabel: 'East edge of T4 Retail Hall', zoneLabelFr: 'Côté est du hall central A4',
            locationDescription: 'ADA-accessible restrooms, family care suite, and nursing room.',
            locationDescriptionFr: 'Toilettes accessibles ADA, salle familiale et espace d’allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 46, yPercent: 30,
            distancesFromZones: { 't4-retail': 40, 'concourse-a': 130, 'concourse-b-mid': 115, 'concourse-b-end': 295 }
          },
          {
            id: 'jfk-r2', category: 'RESTROOM', name: 'Concourse B Far Restrooms — B38–B44', nameFr: 'Toilettes bout du hall B — B38–B44',
            zoneId: 'concourse-b-end', zoneLabel: 'Near Gate B41 node', zoneLabelFr: 'Près de la porte B41',
            locationDescription: 'Accessible restrooms and baby changing stations serving B36–B55.',
            locationDescriptionFr: 'Toilettes accessibles et tables à langer pour les portes B36–B55.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 72,
            distancesFromZones: { 't4-retail': 310, 'concourse-a': 410, 'concourse-b-mid': 170, 'concourse-b-end': 45 }
          },
          {
            id: 'jfk-p1', category: 'POWER', name: 'Charging Workstations — Gate B28–B34', nameFr: 'Tables de recharge — Portes B28–B34',
            zoneId: 'concourse-b-mid', zoneLabel: 'Mid-Concourse B central spine', zoneLabelFr: 'Allée centrale du hall B',
            locationDescription: 'High-top charging desks with 110V outlets and USB ports.',
            locationDescriptionFr: 'Comptoirs équipés de prises 110 V et ports USB.',
            xPercent: 72, yPercent: 56,
            distancesFromZones: { 't4-retail': 155, 'concourse-a': 275, 'concourse-b-mid': 35, 'concourse-b-end': 140 }
          },
          {
            id: 'jfk-p2', category: 'POWER', name: 'Gate Seating Power — Concourse A', nameFr: 'Prises d’embarquement — Hall A',
            zoneId: 'concourse-a', zoneLabel: 'Gates A4–A12 boarding seating', zoneLabelFr: 'Sièges portes A4–A12',
            locationDescription: 'Shared power poles and seat-rail outlets across Concourse A.',
            locationDescriptionFr: 'Bornes et prises intégrées aux rangées du hall A.',
            xPercent: 20, yPercent: 64,
            distancesFromZones: { 't4-retail': 150, 'concourse-a': 35, 'concourse-b-mid': 260, 'concourse-b-end': 390 }
          },
          {
            id: 'jfk-lg1', category: 'LOUNGE', name: 'Delta Sky Club, Centurion & Virgin Clubhouse — T4', nameFr: 'Salons Delta Sky Club, Centurion et Virgin Clubhouse — A4',
            zoneId: 'concourse-b-mid', zoneLabel: 'Near Gate B31, Gate A8 & Retail Hall', zoneLabelFr: 'Près de B31, A8 et du hall central',
            locationDescription: 'Delta Sky Clubs (Concourses B31 & A8), Amex Centurion Lounge, Chase Sapphire, and Virgin Atlantic Clubhouse.',
            locationDescriptionFr: 'Salons Delta Sky Club (B31 et A8), Centurion, Chase Sapphire et Virgin Clubhouse.',
            xPercent: 70, yPercent: 44
          },
          {
            id: 'jfk-fc1', category: 'FOOD_COFFEE', name: 'Shake Shack, Blue Smoke & Retail Hall Dining', nameFr: 'Shake Shack, Blue Smoke et restaurants du hall central',
            zoneId: 'concourse-b-mid', zoneLabel: 'Gate B23 & Main Retail Hall plaza', zoneLabelFr: 'Porte B23 et hall central',
            locationDescription: 'Iconic New York burgers, sit-down dining, and 24-hour coffee spots.',
            locationDescriptionFr: 'Restauration rapide new-yorkaise, bistros et cafés.',
            xPercent: 64, yPercent: 50
          },
          {
            id: 'jfk-ph1', category: 'PHARMACY', name: 'Hudson / C.O. Bigelow Apothecary — Retail Hall', nameFr: 'Pharmacie et articles de santé — Hall central A4',
            zoneId: 't4-retail', zoneLabel: 'Central Retail Hall past TSA', zoneLabelFr: 'Hall commercial après le contrôle TSA',
            locationDescription: 'Travel medicine, health essentials, and personal care items.',
            locationDescriptionFr: 'Médicaments sans ordonnance et produits de soins.',
            xPercent: 42, yPercent: 24
          },
          {
            id: 'jfk-nu1', category: 'NURSING', name: 'Mamava Lactation Suites — Concourses A & B', nameFr: 'Cabines d’allaitement Mamava — Halls A et B',
            zoneId: 'concourse-b-mid', zoneLabel: 'Near Gate B30 & Gate A5', zoneLabelFr: 'Près des portes B30 et A5',
            locationDescription: 'Private ADA-compliant lactation pods unlocked via Mamava app or keypad.',
            locationDescriptionFr: 'Cabines privées pour l’allaitement dans les halls A et B.',
            xPercent: 68, yPercent: 60
          },
          {
            id: 'jfk-pr1', category: 'PRAYER', name: 'Our Lady of the Skies / Interfaith Chapel — T4', nameFr: 'Chapelle et espace multiconfessionnel — A4',
            zoneId: 't4-retail', zoneLabel: 'Level 4 mezzanine above Retail Hall', zoneLabelFr: 'Mezzanine niveau 4 au-dessus du hall central',
            locationDescription: 'Interfaith chapel and quiet reflection sanctuary.',
            locationDescriptionFr: 'Chapelle interconfessionnelle et espace de recueillement.',
            xPercent: 54, yPercent: 20
          },
          {
            id: 'jfk-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Rooms — B31 & A6', nameFr: 'Aires intérieures pour animaux — B31 et A6',
            zoneId: 'concourse-b-mid', zoneLabel: 'Across from Gate B31 & near Gate A6', zoneLabelFr: 'Face à la porte B31 et près de A6',
            locationDescription: 'Airside pet relief rooms with turf, sink, and waste bags.',
            locationDescriptionFr: 'Salles intérieures pour animaux avec robinet et sacs.',
            xPercent: 74, yPercent: 62
          },
          {
            id: 'jfk-atm1', category: 'ATM_CURRENCY', name: 'Bank ATMs & Travelex Currency — Retail Hall', nameFr: 'Guichets bancaires et change Travelex — Hall central',
            zoneId: 't4-retail', zoneLabel: 'Retail Hall & Concourse B entry', zoneLabelFr: 'Hall central et entrée hall B',
            locationDescription: '24/7 cash ATMs and international currency exchange booths.',
            locationDescriptionFr: 'Guichets automatiques et bureaux de change.',
            xPercent: 52, yPercent: 28
          },
          {
            id: 'jfk-inf1', category: 'INFO_TRANSIT', name: 'Port Authority Welcome Center — T4', nameFr: 'Comptoir d’accueil Port Authority — A4',
            zoneId: 't4-retail', zoneLabel: 'Retail Hall & Arrivals Hall', zoneLabelFr: 'Hall central et arrivées',
            locationDescription: 'Airport wayfinding, NYC transit maps, and hotel transport info.',
            locationDescriptionFr: 'Orientation dans l’aérogare et infos transport vers Manhattan.',
            xPercent: 40, yPercent: 22
          },
          {
            id: 'jfk-ex1', category: 'EXITS_GROUND', name: 'AirTrain JFK Terminal 4 Station', nameFr: 'Station AirTrain JFK Aérogare 4',
            zoneId: 't4-retail', zoneLabel: 'Landside Level 3 bridge to AirTrain', zoneLabelFr: 'Passerelle niveau 3 vers l’AirTrain',
            locationDescription: 'Automated AirTrain linking all JFK terminals to Jamaica (LIRR/Subway) and Howard Beach.',
            locationDescriptionFr: 'Navette AirTrain vers tous les terminaux, le métro et le LIRR.',
            xPercent: 48, yPercent: 16
          }
        ]
      },
      {
        id: 'jfk-t8',
        slug: 'jfk-terminal-8',
        terminalName: 'Terminal 8 (Concourses B & C)',
        terminalNameFr: 'Aérogare 8 (Halls B et C)',
        layoutType: 'DUAL_WING',
        centerLat: 40.6468,
        centerLng: -73.7908,
        airsideNote: 'Home to American Airlines and British Airways at JFK; pedestrian tunnel links Main Concourse B (Gates 1–20) to Satellite Concourse C (Gates 31–47).',
        airsideNoteFr: 'Aérogare d’American Airlines et British Airways à JFK; un tunnel piéton relie le hall B (portes 1–20) au satellite C (portes 31–47).',
        securityCheckpointLabel: 'T8 Main TSA & PreCheck Security',
        securityCheckpointLabelFr: 'Contrôle TSA principal A8',
        gateZones: [
          { id: 't8-b', label: 'Concourse B (Gates 1–20)', labelFr: 'Hall B (Portes 1–20)', gateRange: '1–20', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 40.6474, lng: -73.7894 },
          { id: 't8-connector', label: 'Pedestrian Tunnel Connector', labelFr: 'Tunnel de liaison B / C', gateRange: 'Connector', xPercent: 50, yPercent: 26, widthPercent: 22, lat: 40.6468, lng: -73.7911 },
          { id: 't8-c', label: 'Concourse C (Gates 31–47)', labelFr: 'Hall C (Portes 31–47)', gateRange: '31–47', xPercent: 76, yPercent: 52, widthPercent: 24, lat: 40.6458, lng: -73.7928 }
        ],
        amenities: [
          {
            id: 'jfk8-w1', category: 'WATER', name: 'Bottle Refill Station — Concourse B Gate 6', nameFr: 'Station d’eau — Hall B Porte 6',
            zoneId: 't8-b', zoneLabel: 'Beside Gate 6 restroom corridor', zoneLabelFr: 'Près des toilettes porte 6',
            locationDescription: 'Chilled filtered water bottle filler post-TSA.', locationDescriptionFr: 'Fontaine d’eau fraîche filtrée après la sûreté.',
            isColdFiltered: true, xPercent: 24, yPercent: 34
          },
          {
            id: 'jfk8-w2', category: 'WATER', name: 'Bottle Refill Station — Concourse C Gate 36', nameFr: 'Station d’eau — Hall C Porte 36',
            zoneId: 't8-c', zoneLabel: 'Central spine near Gate 36', zoneLabelFr: 'Allée centrale près porte 36',
            locationDescription: 'Filtered bottle filler serving transatlantic widebody gates.', locationDescriptionFr: 'Fontaine d’eau filtrée pour les portes long-courriers.',
            isColdFiltered: true, xPercent: 76, yPercent: 38
          },
          {
            id: 'jfk8-r1', category: 'RESTROOM', name: 'Accessible & Family Restrooms — Gate 8 & Gate 38', nameFr: 'Toilettes accessibles et familiales — Portes 8 et 38',
            zoneId: 't8-b', zoneLabel: 'Near Gate 8 plaza', zoneLabelFr: 'Près de la porte 8',
            locationDescription: 'ADA-accessible stalls and family changing facilities.', locationDescriptionFr: 'Cabines accessibles ADA et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62
          },
          {
            id: 'jfk8-r2', category: 'RESTROOM', name: 'Satellite C Restrooms — Gate 39', nameFr: 'Toilettes satellite C — Porte 39',
            zoneId: 't8-c', zoneLabel: 'Across from Gate 39', zoneLabelFr: 'Face à la porte 39',
            locationDescription: 'Multi-stall ADA restrooms with baby changing stations.', locationDescriptionFr: 'Toilettes accessibles ADA et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 66
          },
          {
            id: 'jfk8-p1', category: 'POWER', name: 'Gate Workbenches & 110V / USB — B & C', nameFr: 'Comptoirs et prises 110 V / USB — Halls B et C',
            zoneId: 't8-c', zoneLabel: 'Gates 32–42 seating bays', zoneLabelFr: 'Zones d’attente portes 32–42',
            locationDescription: '110V outlets and USB ports built into boarding lounge tables.', locationDescriptionFr: 'Prises 110 V et ports USB aux tables d’embarquement.',
            xPercent: 72, yPercent: 52
          },
          {
            id: 'jfk8-lg1', category: 'LOUNGE', name: 'Greenwich, Soho & Chelsea Lounges (AA / BA)', nameFr: 'Salons Greenwich, Soho et Chelsea (AA / BA)',
            zoneId: 't8-b', zoneLabel: 'Above Concourse B Gate 14 & Tunnel entry', zoneLabelFr: 'Au-dessus de la porte 14 et entrée tunnel',
            locationDescription: 'Joint American Airlines and British Airways flagship lounges.', locationDescriptionFr: 'Salons phares conjoints American Airlines et British Airways.',
            xPercent: 32, yPercent: 40
          },
          {
            id: 'jfk8-fc1', category: 'FOOD_COFFEE', name: 'Bobby Van’s Steakhouse, Soho Bistro & Starbucks', nameFr: 'Bobby Van’s, Soho Bistro et Starbucks',
            zoneId: 't8-b', zoneLabel: 'Concourse B Main Hall & Concourse C rotunda', zoneLabelFr: 'Hall B et rotonde du hall C',
            locationDescription: 'Full-service dining, grab-and-go markets, and espresso bars.', locationDescriptionFr: 'Restaurants, comptoirs rapides et cafés.',
            xPercent: 28, yPercent: 54
          },
          {
            id: 'jfk8-ph1', category: 'PHARMACY', name: 'Hudson Travel Pharmacy — Concourse B', nameFr: 'Pharmacie de voyage Hudson — Hall B',
            zoneId: 't8-b', zoneLabel: 'Central Concourse B retail promenade', zoneLabelFr: 'Galerie commerciale du hall B',
            locationDescription: 'Travel medicine, health essentials, and toiletries.', locationDescriptionFr: 'Médicaments de base et articles de voyage.',
            xPercent: 20, yPercent: 40
          },
          {
            id: 'jfk8-nu1', category: 'NURSING', name: 'Mamava Nursing Pod — Gate 10', nameFr: 'Cabine d’allaitement Mamava — Porte 10',
            zoneId: 't8-b', zoneLabel: 'Beside Gate 10 corridor', zoneLabelFr: 'Près du couloir porte 10',
            locationDescription: 'Private breastfeeding pod with power outlet and seating.', locationDescriptionFr: 'Cabine privée avec prise électrique et banquette.',
            xPercent: 28, yPercent: 60
          },
          {
            id: 'jfk8-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Room — Concourse C', nameFr: 'Aire intérieure pour animaux — Hall C',
            zoneId: 't8-c', zoneLabel: 'Near Gate 38 corridor', zoneLabelFr: 'Près du couloir porte 38',
            locationDescription: 'Post-security indoor relief area for traveling pets.', locationDescriptionFr: 'Espace intérieur après sûreté pour animaux de compagnie.',
            xPercent: 80, yPercent: 56
          },
          {
            id: 'jfk8-atm1', category: 'ATM_CURRENCY', name: 'ATMs & Travelex Currency Booth — T8', nameFr: 'Guichets automatiques et change Travelex — A8',
            zoneId: 't8-connector', zoneLabel: 'Concourse B central hall & baggage claim', zoneLabelFr: 'Hall B central et réclamation des bagages',
            locationDescription: 'Cash ATMs and currency exchange services.', locationDescriptionFr: 'Guichets bancaires et change de devises.',
            xPercent: 48, yPercent: 24
          },
          {
            id: 'jfk8-ex1', category: 'EXITS_GROUND', name: 'AirTrain JFK Terminal 8 Station', nameFr: 'Station AirTrain JFK Aérogare 8',
            zoneId: 't8-b', zoneLabel: 'Bridge across departures roadway', zoneLabelFr: 'Passerelle face aux départs A8',
            locationDescription: '24/7 AirTrain rail connection to all JFK terminals and NYC transit.', locationDescriptionFr: 'Navette AirTrain vers le métro NYC et les trains LIRR.',
            xPercent: 14, yPercent: 24
          }
        ]
      }
    ]
  },
  {
    code: 'ATL',
    city: 'Atlanta',
    cityFr: 'Atlanta',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Hartsfield-Jackson Atlanta International Airport',
    airportNameFr: 'Aéroport international Hartsfield-Jackson d’Atlanta',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['atlanta', 'atl', 'hartsfield', 'concourse f'],
    terminals: [
      {
        id: 'atl-concourse-f',
        slug: 'atlanta-concourse-f',
        terminalName: 'Maynard H. Jackson Jr. International Terminal (Concourse F)',
        terminalNameFr: 'Aérogare internationale Maynard H. Jackson Jr. (Hall F)',
        layoutType: 'LINEAR',
        centerLat: 33.6407,
        centerLng: -84.4176,
        airsideNote: 'Connected airside to Concourses E–T via the Plane Train underground transit mall.',
        airsideNoteFr: 'Relié côté piste aux halls E à T par la navette souterraine Plane Train.',
        securityCheckpointLabel: 'International Terminal TSA Checkpoint',
        securityCheckpointLabelFr: 'Contrôle TSA de l’aérogare internationale',
        gateZones: [
          { id: 'f-north', label: 'North Wing (F1–F5)', labelFr: 'Aile nord (F1–F5)', gateRange: 'F1–F5', xPercent: 22, yPercent: 46, widthPercent: 22, lat: 33.6425, lng: -84.4176 },
          { id: 'f-atrium', label: 'Central Atrium (F6–F9)', labelFr: 'Atrium central (F6–F9)', gateRange: 'F6–F9', xPercent: 50, yPercent: 46, widthPercent: 22, lat: 33.6407, lng: -84.4176 },
          { id: 'f-south', label: 'South Wing (F10–F14)', labelFr: 'Aile sud (F10–F14)', gateRange: 'F10–F14', xPercent: 78, yPercent: 46, widthPercent: 20, lat: 33.6388, lng: -84.4176 }
        ],
        amenities: [
          {
            id: 'atl-w1', category: 'WATER', name: 'Water Bottle Refill — Concourse F Atrium', nameFr: 'Station d’eau — Atrium Hall F',
            zoneId: 'f-atrium', zoneLabel: 'Atrium mezzanine near Plane Train escalator', zoneLabelFr: 'Mezzanine centrale près du Plane Train',
            locationDescription: 'Touchless chilled bottle filler beside central concourse restrooms.',
            locationDescriptionFr: 'Fontaine de remplissage sans contact près des toilettes centrales.',
            isColdFiltered: true, xPercent: 52, yPercent: 32,
            distancesFromZones: { 'f-north': 95, 'f-atrium': 35, 'f-south': 100 }
          },
          {
            id: 'atl-r1', category: 'RESTROOM', name: 'North Wing Accessible Restrooms (F3)', nameFr: 'Toilettes accessibles aile nord (F3)',
            zoneId: 'f-north', zoneLabel: 'Near Gate F3 holdroom', zoneLabelFr: 'Près de la porte F3',
            locationDescription: 'ADA restrooms with baby changing and companion care room.',
            locationDescriptionFr: 'Toilettes accessibles ADA avec table à langer et cabine accompagnant.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 60,
            distancesFromZones: { 'f-north': 35, 'f-atrium': 105, 'f-south': 205 }
          },
          {
            id: 'atl-r2', category: 'RESTROOM', name: 'South Wing Restrooms & Nursing Suite (F12)', nameFr: 'Toilettes aile sud et allaitement (F12)',
            zoneId: 'f-south', zoneLabel: 'Near Gate F12 corridor', zoneLabelFr: 'Près de la porte F12',
            locationDescription: 'Accessible stalls and Mamava/nursing suite signage nearby.',
            locationDescriptionFr: 'Cabines accessibles et espace d’allaitement indiqué à proximité.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 60,
            distancesFromZones: { 'f-north': 210, 'f-atrium': 105, 'f-south': 35 }
          },
          {
            id: 'atl-p1', category: 'POWER', name: 'Charging Workstations — Concourse F Atrium', nameFr: 'Stations de recharge — Atrium Hall F',
            zoneId: 'f-atrium', zoneLabel: 'Central Atrium seating & terrace', zoneLabelFr: 'Zone centrale de l’atrium',
            locationDescription: 'Seating clusters and work counters with 110V AC & USB charging.',
            locationDescriptionFr: 'Tables de travail et sièges avec prises 110 V et ports USB.',
            xPercent: 56, yPercent: 60,
            distancesFromZones: { 'f-north': 110, 'f-atrium': 30, 'f-south': 105 }
          },
          {
            id: 'atl-p2', category: 'POWER', name: 'Gate Bench Power Outlets — F1–F14', nameFr: 'Prises aux banquettes — F1–F14',
            zoneId: 'f-north', zoneLabel: 'Gates F2–F4 boarding rows', zoneLabelFr: 'Rangées portes F2–F4',
            locationDescription: 'Under-seat outlet strips along boarding wait areas.',
            locationDescriptionFr: 'Prises électriques intégrées sous les sièges d’attente.',
            xPercent: 20, yPercent: 34,
            distancesFromZones: { 'f-north': 30, 'f-atrium': 95, 'f-south': 195 }
          },
          {
            id: 'atl-lg1', category: 'LOUNGE', name: 'Delta Sky Club & The Club ATL — Concourse F Mezzanine', nameFr: 'Salons Delta Sky Club et The Club ATL — Mezzanine Hall F',
            zoneId: 'f-atrium', zoneLabel: 'Mezzanine level above Central Atrium', zoneLabelFr: 'Mezzanine au-dessus de l’atrium central',
            locationDescription: 'Delta Sky Club with outdoor Sky Deck and Priority Pass lounge The Club ATL.',
            locationDescriptionFr: 'Salon Delta Sky Club avec terrasse extérieure et salon The Club ATL.',
            xPercent: 48, yPercent: 40
          },
          {
            id: 'atl-fc1', category: 'FOOD_COFFEE', name: 'Ecco, Varsity & Starbucks — Concourse F', nameFr: 'Ecco, The Varsity et Starbucks — Hall F',
            zoneId: 'f-atrium', zoneLabel: 'Central Atrium dining court', zoneLabelFr: 'Aire de restauration centrale',
            locationDescription: 'Sit-down Mediterranean dining, Atlanta classics, and espresso bars.',
            locationDescriptionFr: 'Restaurants et cafés au cœur de l’atrium.',
            xPercent: 44, yPercent: 56
          },
          {
            id: 'atl-nu1', category: 'NURSING', name: 'Mamava Nursing Pod — Near Gate F11', nameFr: 'Cabine d’allaitement Mamava — Près porte F11',
            zoneId: 'f-south', zoneLabel: 'Across from Gate F11', zoneLabelFr: 'Face à la porte F11',
            locationDescription: 'Private lactation pod inside Concourse F.',
            locationDescriptionFr: 'Cabine privée d’allaitement dans le hall F.',
            xPercent: 74, yPercent: 36
          },
          {
            id: 'atl-pr1', category: 'PRAYER', name: 'Interfaith Chapel — Mezzanine Level F', nameFr: 'Chapelle interconfessionnelle — Mezzanine Hall F',
            zoneId: 'f-atrium', zoneLabel: 'Mezzanine Level 3 near Lounge elevators', zoneLabelFr: 'Mezzanine niveau 3 près des ascenseurs salons',
            locationDescription: '24-hour quiet chapel and prayer space.',
            locationDescriptionFr: 'Chapelle et espace de prière calmes.',
            xPercent: 42, yPercent: 34
          },
          {
            id: 'atl-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Room — Concourse F', nameFr: 'Aire intérieure pour animaux — Hall F',
            zoneId: 'f-south', zoneLabel: 'Near Gate F10', zoneLabelFr: 'Près de la porte F10',
            locationDescription: 'Airside pet relief station serving International Concourse F.',
            locationDescriptionFr: 'Installation intérieure après sûreté près de F10.',
            xPercent: 72, yPercent: 62
          },
          {
            id: 'atl-inf1', category: 'INFO_TRANSIT', name: 'Plane Train APM Escalators & International Info Desk', nameFr: 'Accès Plane Train et comptoir info international',
            zoneId: 'f-atrium', zoneLabel: 'Center concourse escalators to Plane Train', zoneLabelFr: 'Escalators centraux vers Plane Train',
            locationDescription: 'Direct airside transit link to Concourses E, D, C, B, A, T and Domestic Terminal.',
            locationDescriptionFr: 'Navette souterraine côté piste vers tous les halls (E à T).',
            xPercent: 50, yPercent: 50
          }
        ]
      }
    ]
  },
  {
    code: 'ORD',
    city: 'Chicago',
    cityFr: 'Chicago',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Chicago O’Hare International Airport',
    airportNameFr: 'Aéroport international O’Hare de Chicago',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['chicago', 'ohare', "o'hare", 'ord'],
    terminals: [
      {
        id: 'ord-t5',
        slug: 'chicago-ohare-terminal-5',
        terminalName: 'Terminal 5 (Gates M1–M40)',
        terminalNameFr: 'Aérogare 5 (Portes M1–M40)',
        layoutType: 'Y_HUB',
        centerLat: 41.9746,
        centerLng: -87.8899,
        airsideNote: 'International and partner concourse with newly expanded east extension (Gates M22–M40).',
        airsideNoteFr: 'Aérogare internationale incluant l’extension est prolongée (portes M22–M40).',
        securityCheckpointLabel: 'T5 Upper Level TSA Checkpoint',
        securityCheckpointLabelFr: 'Contrôle TSA niveau supérieur A5',
        gateZones: [
          { id: 'm-west', label: 'West Finger (M1–M11)', labelFr: 'Aile ouest (M1–M11)', gateRange: 'M1–M11', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 41.9744, lng: -87.8926 },
          { id: 'm-center', label: 'Central Hub (M12–M21)', labelFr: 'Hall central (M12–M21)', gateRange: 'M12–M21', xPercent: 50, yPercent: 34, widthPercent: 22, lat: 41.9752, lng: -87.8899 },
          { id: 'm-east', label: 'East Extension (M22–M40)', labelFr: 'Extension est (M22–M40)', gateRange: 'M22–M40', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 41.9742, lng: -87.8856 }
        ],
        amenities: [
          {
            id: 'ord-w1', category: 'WATER', name: 'Bottle Refill Station — Central Hall M14', nameFr: 'Station d’eau filtrée — Hall central M14',
            zoneId: 'm-center', zoneLabel: 'Near Gate M14 & central dining plaza', zoneLabelFr: 'Près de la porte M14',
            locationDescription: 'Chilled bottle filling station post-TSA screening.',
            locationDescriptionFr: 'Fontaine réfrigérée avec remplissage de gourdes après le contrôle TSA.',
            isColdFiltered: true, xPercent: 48, yPercent: 28,
            distancesFromZones: { 'm-west': 125, 'm-center': 40, 'm-east': 160 }
          },
          {
            id: 'ord-w2', category: 'WATER', name: 'Bottle Filler — East Wing M28', nameFr: 'Station d’eau — Extension est M28',
            zoneId: 'm-east', zoneLabel: 'Near Gate M28 restrooms', zoneLabelFr: 'Près des toilettes porte M28',
            locationDescription: 'Touchless bottle filler in the expanded East concourse.',
            locationDescriptionFr: 'Fontaine sans contact dans l’extension est.',
            isColdFiltered: true, xPercent: 80, yPercent: 46,
            distancesFromZones: { 'm-west': 285, 'm-center': 155, 'm-east': 45 }
          },
          {
            id: 'ord-r1', category: 'RESTROOM', name: 'West Concourse Restrooms — Gate M7', nameFr: 'Toilettes aile ouest — Porte M7',
            zoneId: 'm-west', zoneLabel: 'Opposite Gate M7', zoneLabelFr: 'Face à la porte M7',
            locationDescription: 'Accessible ADA restrooms and family changing alcove.',
            locationDescriptionFr: 'Toilettes accessibles ADA et espace familial à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 20, yPercent: 54,
            distancesFromZones: { 'm-west': 40, 'm-center': 135, 'm-east': 295 }
          },
          {
            id: 'ord-r2', category: 'RESTROOM', name: 'East Extension Family Restrooms — M29', nameFr: 'Toilettes familiales extension est — M29',
            zoneId: 'm-east', zoneLabel: 'Between Gates M27 & M31', zoneLabelFr: 'Entre les portes M27 et M31',
            locationDescription: 'Modern ADA restrooms, family room, and lactation pod.',
            locationDescriptionFr: 'Toilettes modernes accessibles ADA, salle familiale et espace allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 76, yPercent: 58,
            distancesFromZones: { 'm-west': 290, 'm-center': 165, 'm-east': 35 }
          },
          {
            id: 'ord-p1', category: 'POWER', name: 'Power Columns & Counters — T5 Central', nameFr: 'Comptoirs et colonnes d’alimentation — Centre A5',
            zoneId: 'm-center', zoneLabel: 'Central plaza near Gates M15–M19', zoneLabelFr: 'Place centrale près M15–M19',
            locationDescription: 'Power desks and lounge chairs with 110V AC and USB ports.',
            locationDescriptionFr: 'Comptoirs et fauteuils avec prises 110 V et ports USB.',
            xPercent: 54, yPercent: 40,
            distancesFromZones: { 'm-west': 130, 'm-center': 30, 'm-east': 145 }
          },
          {
            id: 'ord-lg1', category: 'LOUNGE', name: 'Delta Sky Club & SAS / Swissport Lounges — T5', nameFr: 'Salons Delta Sky Club et Swissport — A5',
            zoneId: 'm-center', zoneLabel: 'Near Gate M11, Gate M19 & East Extension M25', zoneLabelFr: 'Près des portes M11, M19 et M25',
            locationDescription: 'Delta Sky Club (M11–M14), LOT Business Lounge, and international partner lounges.',
            locationDescriptionFr: 'Salons Delta Sky Club, LOT et partenaires internationaux.',
            xPercent: 58, yPercent: 32
          },
          {
            id: 'ord-fc1', category: 'FOOD_COFFEE', name: 'Tortas Frontera, Hampton Social & Garrett Popcorn', nameFr: 'Tortas Frontera, Hampton Social et Garrett Popcorn',
            zoneId: 'm-center', zoneLabel: 'Central Dining Hub & East Extension plaza', zoneLabelFr: 'Place centrale et extension est',
            locationDescription: 'Chicago restaurants, coffee bars, and sit-down dining.',
            locationDescriptionFr: 'Restaurants de Chicago et cafés.',
            xPercent: 44, yPercent: 36
          },
          {
            id: 'ord-nu1', category: 'NURSING', name: 'Nursing Suites — Near Gate M12 & M29', nameFr: 'Espaces d’allaitement — Portes M12 et M29',
            zoneId: 'm-east', zoneLabel: 'East Extension near M29 restrooms', zoneLabelFr: 'Extension est près des toilettes M29',
            locationDescription: 'Dedicated Mother’s Room with seating, sink, and electrical outlet.',
            locationDescriptionFr: 'Salle d’allaitement équipée près de M29.',
            xPercent: 82, yPercent: 56
          },
          {
            id: 'ord-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Area — Gate M7', nameFr: 'Aire intérieure pour animaux — Porte M7',
            zoneId: 'm-west', zoneLabel: 'Near Gate M7 corridor', zoneLabelFr: 'Près du couloir porte M7',
            locationDescription: 'Post-security indoor animal relief station.',
            locationDescriptionFr: 'Espace intérieur après sûreté pour animaux d’assistance.',
            xPercent: 26, yPercent: 58
          },
          {
            id: 'ord-atm1', category: 'ATM_CURRENCY', name: 'ATMs & Foreign Currency Exchange — T5 Plaza', nameFr: 'Guichets et bureau de change — Place A5',
            zoneId: 'm-center', zoneLabel: 'Central Security Exit Plaza', zoneLabelFr: 'Sortie du contrôle sûreté A5',
            locationDescription: 'Currency exchange counter and multi-bank ATMs.',
            locationDescriptionFr: 'Comptoir de change et guichets bancaires.',
            xPercent: 46, yPercent: 24
          },
          {
            id: 'ord-ex1', category: 'EXITS_GROUND', name: 'Airport Transit System (ATS) to T1–T3 & CTA Blue Line', nameFr: 'Train ATS vers A1–A3 et métro Blue Line',
            zoneId: 'm-center', zoneLabel: 'Landside ATS Station across T5 departures bridge', zoneLabelFr: 'Passerelle vers la station ATS A5',
            locationDescription: '24/7 ATS rail linking Terminal 5 to Terminals 1, 2, 3 and Multi-Modal Facility.',
            locationDescriptionFr: 'Train ATS 24 h/24 vers A1–A3 et le métro Blue Line.',
            xPercent: 50, yPercent: 20
          }
        ]
      }
    ]
  },
  {
    code: 'DFW',
    city: 'Dallas/Fort Worth',
    cityFr: 'Dallas / Fort Worth',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Dallas Fort Worth International Airport',
    airportNameFr: 'Aéroport international de Dallas/Fort Worth',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['dallas', 'fort worth', 'dfw'],
    terminals: [
      {
        id: 'dfw-td',
        slug: 'dallas-fort-worth-terminal-d',
        terminalName: 'Terminal D (Gates D1–D40)',
        terminalNameFr: 'Aérogare D (Portes D1–D40)',
        layoutType: 'LINEAR',
        centerLat: 32.8975,
        centerLng: -97.0445,
        airsideNote: 'Primary international terminal; linked to Terminals A, B, C, E airside via Skylink APM.',
        airsideNoteFr: 'Aérogare internationale principale; reliée côté piste aux aérogares A, B, C et E par le train Skylink.',
        securityCheckpointLabel: 'Terminal D TSA Checkpoints (D18 / D22 / D30)',
        securityCheckpointLabelFr: 'Contrôles TSA Aérogare D (D18 / D22 / D30)',
        gateZones: [
          { id: 'd-south', label: 'South Wing (D1–D16)', labelFr: 'Aile sud (D1–D16)', gateRange: 'D1–D16', xPercent: 20, yPercent: 48, widthPercent: 22, lat: 32.8942, lng: -97.0446 },
          { id: 'd-central', label: 'Grand Atrium (D17–D28)', labelFr: 'Grand Atrium (D17–D28)', gateRange: 'D17–D28', xPercent: 50, yPercent: 48, widthPercent: 24, lat: 32.8975, lng: -97.0445 },
          { id: 'd-north', label: 'North Wing (D29–D40)', labelFr: 'Aile nord (D29–D40)', gateRange: 'D29–D40', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 32.9008, lng: -97.0442 }
        ],
        amenities: [
          {
            id: 'dfw-w1', category: 'WATER', name: 'Hydration Station — Gate D22 Atrium', nameFr: 'Station d’eau — Atrium porte D22',
            zoneId: 'd-central', zoneLabel: 'Near Gate D22 & Skylink escalator', zoneLabelFr: 'Près de la porte D22 et de l’accès Skylink',
            locationDescription: 'Chilled filtered water bottle refill fountain.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée pour gourdes.',
            isColdFiltered: true, xPercent: 50, yPercent: 32,
            distancesFromZones: { 'd-south': 155, 'd-central': 40, 'd-north': 160 }
          },
          {
            id: 'dfw-w2', category: 'WATER', name: 'Bottle Refill Fountain — Gate D10', nameFr: 'Fontaine de remplissage — Porte D10',
            zoneId: 'd-south', zoneLabel: 'Beside Gate D10 restroom block', zoneLabelFr: 'À côté des toilettes porte D10',
            locationDescription: 'Touchless chilled bottle filler serving D1–D16.',
            locationDescriptionFr: 'Station sans contact desservant les portes D1–D16.',
            isColdFiltered: true, xPercent: 22, yPercent: 34,
            distancesFromZones: { 'd-south': 45, 'd-central': 165, 'd-north': 320 }
          },
          {
            id: 'dfw-r1', category: 'RESTROOM', name: 'Atrium Family & ADA Restrooms — D23', nameFr: 'Toilettes familiales et ADA — D23',
            zoneId: 'd-central', zoneLabel: 'Near Gate D23 corridor', zoneLabelFr: 'Près du couloir porte D23',
            locationDescription: 'Accessible stalls, companion restroom, and nursing room.',
            locationDescriptionFr: 'Cabines accessibles, salle familiale et espace d’allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 54, yPercent: 62,
            distancesFromZones: { 'd-south': 170, 'd-central': 35, 'd-north': 150 }
          },
          {
            id: 'dfw-r2', category: 'RESTROOM', name: 'North Wing Restrooms — Gate D34', nameFr: 'Toilettes aile nord — Porte D34',
            zoneId: 'd-north', zoneLabel: 'Near Gate D34 Skylink station', zoneLabelFr: 'Près de la station Skylink D34',
            locationDescription: 'Accessible restrooms with baby changing facilities.',
            locationDescriptionFr: 'Toilettes accessibles avec tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 62,
            distancesFromZones: { 'd-south': 315, 'd-central': 155, 'd-north': 40 }
          },
          {
            id: 'dfw-p1', category: 'POWER', name: 'Power Lounges & Counters — D18–D27', nameFr: 'Comptoirs et salons électriques — D18–D27',
            zoneId: 'd-central', zoneLabel: 'Atrium mezzanine seating', zoneLabelFr: 'Sièges de l’atrium central',
            locationDescription: 'Work desks and lounge chairs with 110V AC & USB ports.',
            locationDescriptionFr: 'Bureaux et fauteuils avec prises 110 V et ports USB.',
            xPercent: 46, yPercent: 60,
            distancesFromZones: { 'd-south': 145, 'd-central': 30, 'd-north': 170 }
          },
          {
            id: 'dfw-lg1', category: 'LOUNGE', name: 'AA Flagship / Admirals Club, Centurion & Capital One Lounge', nameFr: 'Salons AA Flagship, Amex Centurion et Capital One — Aérogare D',
            zoneId: 'd-central', zoneLabel: 'Mezzanine near D12, D22 & D24', zoneLabelFr: 'Mezzanine près des portes D12, D22 et D24',
            locationDescription: 'Major international lounge hub including American Flagship Lounge, Centurion Lounge (D12), and Capital One Lounge (D22).',
            locationDescriptionFr: 'Concentration de salons internationaux dont AA Flagship, Amex Centurion (D12) et Capital One (D22).',
            xPercent: 44, yPercent: 38
          },
          {
            id: 'dfw-fc1', category: 'FOOD_COFFEE', name: 'Banh Shop, Artisanal Market & Texas Dining — D20–D28', nameFr: 'Restaurants texans et cafés — Atrium D20–D28',
            zoneId: 'd-central', zoneLabel: 'Grand Atrium dining gallery', zoneLabelFr: 'Galerie gastronomique du Grand Atrium',
            locationDescription: 'Sit-down Tex-Mex, BBQ, coffee shops, and express counters.',
            locationDescriptionFr: 'Cuisine texane, comptoirs express et cafés.',
            xPercent: 56, yPercent: 38
          },
          {
            id: 'dfw-nu1', category: 'NURSING', name: 'Nursing Rooms — Gate D22 & Gate D36', nameFr: 'Salles d’allaitement — Portes D22 et D36',
            zoneId: 'd-north', zoneLabel: 'Across from Gate D36', zoneLabelFr: 'Face à la porte D36',
            locationDescription: 'Private DFW Mother’s Room with seating and sink.',
            locationDescriptionFr: 'Salle d’allaitement privée DFW équipée.',
            xPercent: 74, yPercent: 36
          },
          {
            id: 'dfw-pr1', category: 'PRAYER', name: 'Interfaith Chapel — Gate D40 Mezzanine', nameFr: 'Chapelle interconfessionnelle — Mezzanine D40',
            zoneId: 'd-north', zoneLabel: 'Near Gate D40 corridor', zoneLabelFr: 'Près du couloir porte D40',
            locationDescription: '24-hour quiet chapel and prayer space.',
            locationDescriptionFr: 'Espace calme multiconfessionnel ouvert 24 h/24.',
            xPercent: 86, yPercent: 38
          },
          {
            id: 'dfw-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Room — Gate D18', nameFr: 'Aire intérieure pour animaux — Porte D18',
            zoneId: 'd-central', zoneLabel: 'Near Gate D18 Skylink escalator', zoneLabelFr: 'Près de la porte D18',
            locationDescription: 'Post-security indoor animal relief station.',
            locationDescriptionFr: 'Aire intérieure après sûreté pour animaux.',
            xPercent: 42, yPercent: 58
          },
          {
            id: 'dfw-inf1', category: 'INFO_TRANSIT', name: 'Skylink Airside Train Stations (D17 & D31)', nameFr: 'Stations Skylink côté piste (D17 et D31)',
            zoneId: 'd-central', zoneLabel: 'Escalators above D17 & D31', zoneLabelFr: 'Escalators au-dessus de D17 et D31',
            locationDescription: 'High-frequency airside train connecting Terminals A, B, C, D, and E in under 9 minutes.',
            locationDescriptionFr: 'Train aérien côté piste reliant les aérogares A, B, C, D et E.',
            xPercent: 48, yPercent: 40
          }
        ]
      }
    ]
  },
  {
    code: 'IAH',
    city: 'Houston',
    cityFr: 'Houston',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'George Bush Intercontinental Airport',
    airportNameFr: 'Aéroport intercontinental George-Bush de Houston',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['houston', 'iah', 'bush intercontinental'],
    terminals: [
      {
        id: 'iah-te',
        slug: 'houston-bush-terminal-e',
        terminalName: 'Terminal E (Gates E1–E24)',
        terminalNameFr: 'Aérogare E (Portes E1–E24)',
        layoutType: 'SATELLITE',
        centerLat: 29.9852,
        centerLng: -95.3358,
        airsideNote: 'Connected airside via Skyway APM to Terminals A, B, C, and D.',
        airsideNoteFr: 'Reliée côté piste aux aérogares A, B, C et D par la navette Skyway.',
        securityCheckpointLabel: 'Terminal E TSA Security Screening',
        securityCheckpointLabelFr: 'Contrôle TSA Aérogare E',
        gateZones: [
          { id: 'e-west', label: 'West Wing (E1–E10)', labelFr: 'Aile ouest (E1–E10)', gateRange: 'E1–E10', xPercent: 22, yPercent: 44, widthPercent: 22, lat: 29.9852, lng: -95.3381 },
          { id: 'e-central', label: 'Central Rotunda (E11–E16)', labelFr: 'Rotonde centrale (E11–E16)', gateRange: 'E11–E16', xPercent: 50, yPercent: 34, widthPercent: 22, lat: 29.9853, lng: -95.3358 },
          { id: 'e-east', label: 'East Wing (E17–E24)', labelFr: 'Aile est (E17–E24)', gateRange: 'E17–E24', xPercent: 78, yPercent: 44, widthPercent: 20, lat: 29.9851, lng: -95.3335 }
        ],
        amenities: [
          {
            id: 'iah-w1', category: 'WATER', name: 'Bottle Refill Station — Central Rotunda E12', nameFr: 'Station d’eau — Rotonde centrale E12',
            zoneId: 'e-central', zoneLabel: 'Near Gate E12 & Skyway corridor', zoneLabelFr: 'Près de la porte E12',
            locationDescription: 'Chilled filtered water refill station next to central restrooms.',
            locationDescriptionFr: 'Fontaine d’eau filtrée près des toilettes centrales.',
            isColdFiltered: true, xPercent: 50, yPercent: 28,
            distancesFromZones: { 'e-west': 125, 'e-central': 40, 'e-east': 130 }
          },
          {
            id: 'iah-r1', category: 'RESTROOM', name: 'West Wing Accessible Restrooms — E6', nameFr: 'Toilettes accessibles aile ouest — E6',
            zoneId: 'e-west', zoneLabel: 'Between Gates E5 & E7', zoneLabelFr: 'Entre les portes E5 et E7',
            locationDescription: 'ADA-accessible stalls and family changing facilities.',
            locationDescriptionFr: 'Cabines accessibles ADA et salle à langer familiale.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 58,
            distancesFromZones: { 'e-west': 35, 'e-central': 135, 'e-east': 250 }
          },
          {
            id: 'iah-r2', category: 'RESTROOM', name: 'East Wing Restrooms & Family Care — E20', nameFr: 'Toilettes aile est et salle familiale — E20',
            zoneId: 'e-east', zoneLabel: 'Near Gate E20 corridor', zoneLabelFr: 'Près du couloir porte E20',
            locationDescription: 'Accessible restrooms and nursing room access.',
            locationDescriptionFr: 'Toilettes accessibles et accès à une salle d’allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 58,
            distancesFromZones: { 'e-west': 255, 'e-central': 140, 'e-east': 35 }
          },
          {
            id: 'iah-p1', category: 'POWER', name: 'Charging Workstations — E11–E16', nameFr: 'Stations de recharge — E11–E16',
            zoneId: 'e-central', zoneLabel: 'Rotunda seating lounge', zoneLabelFr: 'Salon de la rotonde centrale',
            locationDescription: 'Seating tables equipped with 110V AC outlets and USB charging.',
            locationDescriptionFr: 'Tables équipées de prises secteur 110 V et ports USB.',
            xPercent: 54, yPercent: 48,
            distancesFromZones: { 'e-west': 120, 'e-central': 30, 'e-east': 125 }
          },
          {
            id: 'iah-lg1', category: 'LOUNGE', name: 'United Club & United Polaris Lounge — Terminal E', nameFr: 'Salons United Club et United Polaris — Aérogare E',
            zoneId: 'e-central', zoneLabel: 'Between Gates E11 & E12 (Polaris near E12)', zoneLabelFr: 'Entre E11 et E12 (Polaris près E12)',
            locationDescription: 'United Club and international business-class United Polaris Lounge.',
            locationDescriptionFr: 'Salons United Club et Polaris international.',
            xPercent: 46, yPercent: 30
          },
          {
            id: 'iah-fc1', category: 'FOOD_COFFEE', name: 'Pappadeaux Seafood Kitchen & Starbucks — Terminal E', nameFr: 'Pappadeaux Seafood et Starbucks — Aérogare E',
            zoneId: 'e-west', zoneLabel: 'Central Rotunda & near Gate E7', zoneLabelFr: 'Rotonde centrale et près porte E7',
            locationDescription: 'Gulf Coast dining, sit-down restaurants, and espresso bars.',
            locationDescriptionFr: 'Cuisine du golfe du Mexique et cafés.',
            xPercent: 28, yPercent: 38
          },
          {
            id: 'iah-nu1', category: 'NURSING', name: 'Mother’s Room — Terminal E Central', nameFr: 'Salle d’allaitement — Centre Aérogare E',
            zoneId: 'e-east', zoneLabel: 'Near Gate E14 / E19 corridor', zoneLabelFr: 'Près du couloir E14 / E19',
            locationDescription: 'Quiet Mother’s Nursing Room post-security.',
            locationDescriptionFr: 'Salle d’allaitement privée après sûreté.',
            xPercent: 72, yPercent: 38
          },
          {
            id: 'iah-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Area — Gate E14', nameFr: 'Aire intérieure pour animaux — Porte E14',
            zoneId: 'e-central', zoneLabel: 'Near Gate E14', zoneLabelFr: 'Près de la porte E14',
            locationDescription: 'Airside indoor pet relief station.',
            locationDescriptionFr: 'Installation intérieure après sûreté.',
            xPercent: 56, yPercent: 30
          },
          {
            id: 'iah-inf1', category: 'INFO_TRANSIT', name: 'Skyway Airside Train Station — Terminal E', nameFr: 'Navette Skyway côté piste — Aérogare E',
            zoneId: 'e-central', zoneLabel: 'Escalators near E12', zoneLabelFr: 'Escalators près de E12',
            locationDescription: 'Automated airside Skyway train connecting Terminals A, B, C, D, and E.',
            locationDescriptionFr: 'Navette Skyway reliant les aérogares A, B, C, D et E.',
            xPercent: 48, yPercent: 40
          }
        ]
      }
    ]
  }
];
