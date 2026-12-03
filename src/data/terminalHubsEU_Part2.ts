import { RawHubInput } from './terminalHubsHelpers';

export const EUROPE_HUBS_PART2: RawHubInput[] = [
  {
    code: 'ZRH',
    city: 'Zurich',
    cityFr: 'Zurich',
    country: 'Switzerland',
    countryFr: 'Suisse',
    airportName: 'Zurich Airport',
    airportNameFr: 'Aéroport de Zurich',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['zurich', 'zürich', 'zrh', 'kloten'],
    terminals: [
      {
        id: 'zrh-main',
        slug: 'zurich-airport-terminal',
        terminalName: 'Main Terminal (Airside Center, Gates A/B/D & Dock E)',
        terminalNameFr: 'Aérogare principale (Airside Center, Portes A/B/D et Dock E)',
        layoutType: 'SATELLITE',
        centerLat: 47.4508,
        centerLng: 8.5618,
        airsideNote: 'Central Airside Center serves Gates A/B/D; Skymetro underground train connects airside to Non-Schengen Dock E (Gates E16–E67).',
        airsideNoteFr: 'Le centre Airside dessert les portes A/B/D; le train souterrain Skymetro relie côté piste le Dock E (E16–E67).',
        securityCheckpointLabel: 'Central Security Check (Levels 1–4)',
        securityCheckpointLabelFr: 'Contrôle de sûreté central (Niveaux 1–4)',
        gateZones: [
          { id: 'airside-ab', label: 'Airside Center & Gates A/B', labelFr: 'Airside Center et Portes A/B', gateRange: 'A01–B44', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 47.4508, lng: 8.5612 },
          { id: 'gates-d', label: 'Non-Schengen Gates D', labelFr: 'Portes Hors-Schengen D', gateRange: 'D31–D58', xPercent: 52, yPercent: 48, widthPercent: 20, lat: 47.4526, lng: 8.5633 },
          { id: 'dock-e', label: 'Midfield Dock E (E16–E67)', labelFr: 'Satellite Dock E (E16–E67)', gateRange: 'E16–E67', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 47.4562, lng: 8.5554 }
        ],
        amenities: [
          {
            id: 'zrh-w1', category: 'WATER', name: 'Swiss Drinking Water Fountain — Airside Center', nameFr: 'Fontaine d’eau potable — Airside Center',
            zoneId: 'airside-ab', zoneLabel: 'Airside Center main level near Gates A/B', zoneLabelFr: 'Niveau principal Airside Center près A/B',
            locationDescription: 'Free Swiss municipal drinking water refill fountain.',
            locationDescriptionFr: 'Fontaine d’eau potable suisse gratuite pour gourdes.',
            isColdFiltered: true, xPercent: 26, yPercent: 32,
            distancesFromZones: { 'airside-ab': 45, 'gates-d': 140, 'dock-e': 410 }
          },
          {
            id: 'zrh-w2', category: 'WATER', name: 'Drinking Water Tap — Dock E Central', nameFr: 'Point d’eau potable — Centre Dock E',
            zoneId: 'dock-e', zoneLabel: 'Near Gate E36 & Skymetro arrival hall', zoneLabelFr: 'Près de la porte E36 et sortie Skymetro',
            locationDescription: 'Chilled drinking water refill station next to Dock E restrooms.',
            locationDescriptionFr: 'Point d’eau fraîche près des toilettes du Dock E.',
            isColdFiltered: true, xPercent: 80, yPercent: 34,
            distancesFromZones: { 'airside-ab': 420, 'gates-d': 310, 'dock-e': 45 }
          },
          {
            id: 'zrh-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — Dock E & Airside', nameFr: 'Toilettes accessibles et familiales — Dock E et Centre',
            zoneId: 'gates-d', zoneLabel: 'Near Gate D36 corridor', zoneLabelFr: 'Près du couloir porte D36',
            locationDescription: 'PRM-accessible toilets and baby changing suites.',
            locationDescriptionFr: 'Toilettes accessibles PMR et espaces soins bébé.',
            isAccessible: true, hasBabyChanging: true, xPercent: 52, yPercent: 62,
            distancesFromZones: { 'airside-ab': 130, 'gates-d': 40, 'dock-e': 300 }
          },
          {
            id: 'zrh-p1', category: 'POWER', name: 'Work Desks & Type J / USB Charging — Airside & Dock E', nameFr: 'Bureaux avec prises Type J / USB — Centre et Dock E',
            zoneId: 'dock-e', zoneLabel: 'Gates E22–E46 relaxation bays', zoneLabelFr: 'Zones de détente portes E22–E46',
            locationDescription: 'Swiss Type J 230V (compatible with Europlug Type C) and USB ports.',
            locationDescriptionFr: 'Prises suisses type J 230 V (compatibles fiche UE Type C) et ports USB.',
            xPercent: 82, yPercent: 60,
            distancesFromZones: { 'airside-ab': 410, 'gates-d': 305, 'dock-e': 35 }
          },
          {
            id: 'zrh-lg1', category: 'LOUNGE', name: 'SWISS Senator / Business & Aspire Lounges — A & Dock E', nameFr: 'Salons SWISS Senator / Business et Aspire — A et Dock E',
            zoneId: 'dock-e', zoneLabel: 'Airside Center A, Gates D & Dock E panorama terrace', zoneLabelFr: 'Airside Center A, Portes D et terrasse Dock E',
            locationDescription: 'SWISS flagship Alpine & Senator lounges (including Dock E runway-view terrace) plus Aspire Lounge.',
            locationDescriptionFr: 'Salons SWISS Alpine, Senator (avec terrasse au Dock E) et salon Aspire.',
            xPercent: 78, yPercent: 38
          },
          {
            id: 'zrh-fc1', category: 'FOOD_COFFEE', name: 'Center Bar, Sprüngli & Marché — Airside Center', nameFr: 'Center Bar, Sprüngli et restauration — Airside Center',
            zoneId: 'airside-ab', zoneLabel: 'Airside Center Levels 1–2 & Dock E café', zoneLabelFr: 'Airside Center niveaux 1–2 et café Dock E',
            locationDescription: 'Sprüngli Swiss chocolates, café bakeries, and Swiss/international eateries.',
            locationDescriptionFr: 'Chocolats Sprüngli, cafés et restaurants suisses et internationaux.',
            xPercent: 28, yPercent: 52
          },
          {
            id: 'zrh-ph1', category: 'PHARMACY', name: 'Amavita / TopPharm Airport Pharmacy — ZRH', nameFr: 'Pharmacie Airport Center — Zurich',
            zoneId: 'airside-ab', zoneLabel: 'Airside Center Duty Free & Airport Shopping Center', zoneLabelFr: 'Airside Center et galerie commerciale',
            locationDescription: 'Full-service Swiss pharmacy inside Airport Shopping Center & airside drugstores.',
            locationDescriptionFr: 'Pharmacie suisse complète en zone commerciale et produits essentiels côté piste.',
            xPercent: 20, yPercent: 38
          },
          {
            id: 'zrh-nu1', category: 'NURSING', name: 'SWISS & ZRH Family Services Baby Rooms — A & E', nameFr: 'Espaces Famille et Allaitement — A et E',
            zoneId: 'airside-ab', zoneLabel: 'Airside Center Gate A65–A72 & Dock E', zoneLabelFr: 'Airside Center (A65–A72) et Dock E',
            locationDescription: 'Supervised playrooms, baby changing stations, and quiet nursing rooms.',
            locationDescriptionFr: 'Espaces famille gratuits avec cabines d’allaitement et de change.',
            xPercent: 22, yPercent: 60
          },
          {
            id: 'zrh-pr1', category: 'PRAYER', name: 'Prayer & Reflection Rooms — Airside Center & Dock E', nameFr: 'Salles de prière et recueillement — Centre et Dock E',
            zoneId: 'gates-d', zoneLabel: 'Airside Center level 2 & Dock E quiet corridor', zoneLabelFr: 'Airside Center niveau 2 et Dock E',
            locationDescription: 'Christian, Muslim, Jewish & silent prayer rooms across ZRH.',
            locationDescriptionFr: 'Salles de recueillement et de prière multiconfessionnelles.',
            xPercent: 50, yPercent: 36
          },
          {
            id: 'zrh-kp1', category: 'KIDS_PLAY', name: 'Family Services Play Areas — Gates A & Dock E', nameFr: 'Aires de jeux Family Services — Portes A et Dock E',
            zoneId: 'airside-ab', zoneLabel: 'Gates A65–A72 & Dock E central lounge', zoneLabelFr: 'Portes A65–A72 et centre du Dock E',
            locationDescription: 'Free supervised family lounges with play structures and strollers.',
            locationDescriptionFr: 'Salles familiales gratuites avec jeux pour enfants.',
            xPercent: 24, yPercent: 26
          },
          {
            id: 'zrh-sm1', category: 'SMOKING', name: 'Smoking Lounges — Airside Center, B/D & Dock E', nameFr: 'Salons fumeurs — Airside Center, B/D et Dock E',
            zoneId: 'dock-e', zoneLabel: 'Near Gate A81, B/D corridor & Dock E central bar', zoneLabelFr: 'Près A81, couloir B/D et centre Dock E',
            locationDescription: 'Ventilated indoor smoking lounges airside.',
            locationDescriptionFr: 'Espaces fumeurs intérieurs ventilés après la sûreté.',
            xPercent: 84, yPercent: 52
          },
          {
            id: 'zrh-atm1', category: 'ATM_CURRENCY', name: 'UBS / ZKB CHF ATMs & Change — Airside Center', nameFr: 'Guichets CHF UBS / ZKB et bureaux de change',
            zoneId: 'airside-ab', zoneLabel: 'Airside Center & Dock E transfer plaza', zoneLabelFr: 'Airside Center et place Dock E',
            locationDescription: 'Swiss Franc (CHF) & Euro ATMs and foreign exchange desks.',
            locationDescriptionFr: 'Distributeurs CHF / EUR et comptoirs de change.',
            xPercent: 30, yPercent: 44
          },
          {
            id: 'zrh-inf1', category: 'INFO_TRANSIT', name: 'Transfer Desk & Skymetro to Dock E', nameFr: 'Comptoir Correspondances et Skymetro vers Dock E',
            zoneId: 'gates-d', zoneLabel: 'Lower concourse Skymetro platform to Dock E', zoneLabelFr: 'Quai souterrain Skymetro vers le Dock E',
            locationDescription: 'Automated Skymetro shuttle (approx. 3-minute ride) linking Main Terminal to Dock E.',
            locationDescriptionFr: 'Métro souterrain Skymetro reliant en ~3 min le terminal principal au Dock E.',
            xPercent: 60, yPercent: 48
          },
          {
            id: 'zrh-bag1', category: 'BAGGAGE', name: 'SBB Luggage Storage & Check-in — Airport Center', nameFr: 'Consigne bagages SBB/CFF — Airport Center',
            zoneId: 'airside-ab', zoneLabel: 'Airport Center Level 0 (above rail station)', zoneLabelFr: 'Airport Center Niveau 0 (au-dessus de la gare)',
            locationDescription: 'Left luggage lockers and attended SBB baggage storage counters.',
            locationDescriptionFr: 'Casiers automatiques et consigne bagages SBB/CFF.',
            xPercent: 14, yPercent: 42
          },
          {
            id: 'zrh-ex1', category: 'EXITS_GROUND', name: 'Zürich Flughafen SBB Rail & Tram Station', nameFr: 'Gare ferroviaire SBB/CFF et Tram Zürich Flughafen',
            zoneId: 'airside-ab', zoneLabel: 'Underground beneath Airport Shopping Center', zoneLabelFr: 'Sous-sol sous l’Airport Shopping Center',
            locationDescription: 'Frequent 10-minute SBB trains to Zürich HB plus Tram 10/12.',
            locationDescriptionFr: 'Trains SBB/CFF en 10 min vers Zurich Gare centrale et tramways.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'MUC',
    city: 'Munich',
    cityFr: 'Munich',
    country: 'Germany',
    countryFr: 'Allemagne',
    airportName: 'Munich Airport',
    airportNameFr: 'Aéroport de Munich',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['munich', 'münchen', 'muc'],
    terminals: [
      {
        id: 'muc-t2',
        slug: 'munich-terminal-2',
        terminalName: 'Terminal 2 (Main Gates G/H & Satellite K/L)',
        terminalNameFr: 'Aérogare 2 (Portes G/H et Satellite K/L)',
        layoutType: 'DUAL_WING',
        centerLat: 48.3548,
        centerLng: 11.7926,
        airsideNote: 'Main building (G Schengen / H Non-Schengen) links via 1-minute underground PTS train to T2 Satellite (K Schengen / L Non-Schengen).',
        airsideNoteFr: 'Le bâtiment principal (G/H) est relié en 1 min par train souterrain PTS au satellite T2 (K/L).',
        securityCheckpointLabel: 'Terminal 2 Central Security Check',
        securityCheckpointLabelFr: 'Contrôle de sûreté central Aérogare 2',
        gateZones: [
          { id: 't2-g', label: 'Main Level 04 (Gates G)', labelFr: 'Niveau 04 (Portes G)', gateRange: 'G01–G86', xPercent: 22, yPercent: 34, widthPercent: 24, lat: 48.3547, lng: 11.7897 },
          { id: 't2-h', label: 'Main Level 05 (Gates H)', labelFr: 'Niveau 05 (Portes H)', gateRange: 'H01–H48', xPercent: 22, yPercent: 64, widthPercent: 24, lat: 48.3549, lng: 11.7901 },
          { id: 't2-sat', label: 'T2 Satellite (Gates K/L)', labelFr: 'Satellite T2 (Portes K/L)', gateRange: 'K01–L32', xPercent: 76, yPercent: 48, widthPercent: 24, lat: 48.3554, lng: 11.7995 }
        ],
        amenities: [
          {
            id: 'muc-w1', category: 'WATER', name: 'Trinkwasserbrunnen — Main T2 Central (G24 / H24)', nameFr: 'Fontaine d’eau potable — T2 Centre (G24 / H24)',
            zoneId: 't2-g', zoneLabel: 'Near Gate G24 & central plaza', zoneLabelFr: 'Près de la porte G24',
            locationDescription: 'Free filtered drinking water refill fountain past security.',
            locationDescriptionFr: 'Fontaine d’eau potable gratuite après la sûreté.',
            isColdFiltered: true, xPercent: 24, yPercent: 26,
            distancesFromZones: { 't2-g': 45, 't2-h': 95, 't2-sat': 340 }
          },
          {
            id: 'muc-w2', category: 'WATER', name: 'Water Refill — T2 Satellite Plaza (K11 / L11)', nameFr: 'Fontaine d’eau — Place Satellite T2 (K11 / L11)',
            zoneId: 't2-sat', zoneLabel: 'Central Satellite core near Gate L11', zoneLabelFr: 'Cœur du satellite près porte L11',
            locationDescription: 'Bottle refill station near central satellite washrooms.',
            locationDescriptionFr: 'Fontaine de remplissage près des toilettes centrales du satellite.',
            isColdFiltered: true, xPercent: 74, yPercent: 34,
            distancesFromZones: { 't2-g': 350, 't2-h': 345, 't2-sat': 40 }
          },
          {
            id: 'muc-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — H & K/L', nameFr: 'Toilettes accessibles et familiales — H et K/L',
            zoneId: 't2-h', zoneLabel: 'Near Gate H20 & Satellite core', zoneLabelFr: 'Près de la porte H20',
            locationDescription: 'Barrier-free WC, baby changing, and family lounge access.',
            locationDescriptionFr: 'Toilettes sans obstacle et salle à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 74,
            distancesFromZones: { 't2-g': 100, 't2-h': 40, 't2-sat': 330 }
          },
          {
            id: 'muc-p1', category: 'POWER', name: 'Recreation Zones & Schuko / USB Workspaces', nameFr: 'Zones détente et prises UE / USB',
            zoneId: 't2-sat', zoneLabel: 'T2 Satellite lounge seating (K12–L20)', zoneLabelFr: 'Salons du Satellite T2 (K12–L20)',
            locationDescription: 'Work desks and lounge chairs with 230V Schuko & USB power.',
            locationDescriptionFr: 'Bureaux et fauteuils avec prises 230 V Schuko et USB.',
            xPercent: 78, yPercent: 60,
            distancesFromZones: { 't2-g': 345, 't2-h': 335, 't2-sat': 35 }
          },
          {
            id: 'muc-lg1', category: 'LOUNGE', name: 'Lufthansa Senator, Business & First Class — T2 & Satellite', nameFr: 'Salons Lufthansa Senator, Business et First — T2 et Satellite',
            zoneId: 't2-sat', zoneLabel: 'Near G24/G28, H24 & Satellite Central Tower K11/L11', zoneLabelFr: 'Près G24/G28, H24 et tour centrale K11/L11',
            locationDescription: 'Multiple Lufthansa lounges across Main T2 (G & H) and the T2 Satellite.',
            locationDescriptionFr: 'Salons Lufthansa répartis dans le terminal 2 principal et le satellite.',
            xPercent: 74, yPercent: 44
          },
          {
            id: 'muc-fc1', category: 'FOOD_COFFEE', name: 'Dallmayr Bistro, Bavarian Beer & Coffee Bars — T2', nameFr: 'Dallmayr Bistro, brasseries bavaroises et cafés — T2',
            zoneId: 't2-g', zoneLabel: 'G/H Central Marketplaces & Satellite K11/L11 tower', zoneLabelFr: 'Places centrales G/H et Satellite K11/L11',
            locationDescription: 'Bavarian bakeries, Dallmayr cafés, complimentary Lufthansa coffee/tea kiosks (G/H/K/L), and dining.',
            locationDescriptionFr: 'Boulangeries bavaroises, cafés Dallmayr, bornes café gratuites et restaurants.',
            xPercent: 28, yPercent: 40
          },
          {
            id: 'muc-ph1', category: 'PHARMACY', name: 'Metropolitan Pharmacy — Terminal 2 & MAC Forum', nameFr: 'Pharmacie Metropolitan — Aérogare 2 et MAC Forum',
            zoneId: 't2-g', zoneLabel: 'Level 04/05 Public Hall & MAC Center', zoneLabelFr: 'Halls publics niveaux 04/05 et MAC Center',
            locationDescription: 'Licensed pharmacy serving T2 departures and Munich Airport Center.',
            locationDescriptionFr: 'Pharmacie complète desservant les départs A2 et le MAC.',
            xPercent: 18, yPercent: 48
          },
          {
            id: 'muc-nu1', category: 'NURSING', name: 'Baby Care & Nursing Rooms — T2 G/H & K/L', nameFr: 'Salles soins bébé et allaitement — T2 G/H et K/L',
            zoneId: 't2-h', zoneLabel: 'Opposite Gates G20, H20 & Satellite center', zoneLabelFr: 'Face aux portes G20, H20 et centre Satellite',
            locationDescription: 'Dedicated baby care suites with changing stations and quiet feeding chairs.',
            locationDescriptionFr: 'Salles dédiées pour les soins et l’allaitement.',
            xPercent: 20, yPercent: 70
          },
          {
            id: 'muc-pr1', category: 'PRAYER', name: 'Prayer & Silence Room — T2 & MAC', nameFr: 'Salle de prière et de recueillement — T2 et MAC',
            zoneId: 't2-h', zoneLabel: 'Terminal 2 Level 05 airside & MAC Christophorus Chapel', zoneLabelFr: 'Aérogare 2 Niveau 05 et chapelle MAC',
            locationDescription: 'Multi-faith prayer room in T2 plus ecumenical chapel at Munich Airport Center.',
            locationDescriptionFr: 'Espace de prière multiconfessionnel en T2 et chapelle au MAC.',
            xPercent: 26, yPercent: 56
          },
          {
            id: 'muc-kp1', category: 'KIDS_PLAY', name: 'Kinderland & Gate Play Areas — T2 & Satellite', nameFr: 'Aires de jeux enfants — T2 et Satellite',
            zoneId: 't2-sat', zoneLabel: 'Gates G20, H26 & Satellite Level 04/05', zoneLabelFr: 'Portes G20, H26 et Satellite niveaux 04/05',
            locationDescription: 'Family lounge zones and play corners inside Schengen and Non-Schengen concourses.',
            locationDescriptionFr: 'Zones de jeux familiales Schengen et Hors-Schengen.',
            xPercent: 78, yPercent: 34
          },
          {
            id: 'muc-sm1', category: 'SMOKING', name: 'Enclosed Smoking Lounges — G, H, K & L', nameFr: 'Cabines fumeurs ventilées — G, H, K et L',
            zoneId: 't2-sat', zoneLabel: 'Near Gates G14, H14, K14 & L14', zoneLabelFr: 'Près des portes G14, H14, K14 et L14',
            locationDescription: 'Glass ventilated smoking lounges in both Main T2 and Satellite concourses.',
            locationDescriptionFr: 'Cabines fumeurs ventilées dans le bâtiment principal et le satellite.',
            xPercent: 72, yPercent: 58
          },
          {
            id: 'muc-atm1', category: 'ATM_CURRENCY', name: 'ReiseBank & Euro ATMs — T2', nameFr: 'ReiseBank et guichets Euro — T2',
            zoneId: 't2-g', zoneLabel: 'Central G/H plaza & T2 Arrivals', zoneLabelFr: 'Place centrale G/H et Arrivées T2',
            locationDescription: 'EUR cash machines and ReiseBank currency counters.',
            locationDescriptionFr: 'Distributeurs d’euros et bureaux de change ReiseBank.',
            xPercent: 28, yPercent: 32
          },
          {
            id: 'muc-inf1', category: 'INFO_TRANSIT', name: 'Munich Airport Info & PTS Satellite Train', nameFr: 'Info Aéroport Munich et train PTS vers Satellite',
            zoneId: 't2-g', zoneLabel: 'Main T2 central station down to 1-min PTS train', zoneLabelFr: 'Accès central au train PTS (1 min vers Satellite)',
            locationDescription: 'Fast 1-minute underground shuttle linking G/H with Satellite K/L.',
            locationDescriptionFr: 'Navette souterraine rapide reliant en 1 minute G/H au satellite K/L.',
            xPercent: 48, yPercent: 48
          },
          {
            id: 'muc-bag1', category: 'BAGGAGE', name: 'Left Luggage Storage — Munich Airport Center (MAC)', nameFr: 'Consigne bagages — Munich Airport Center (MAC)',
            zoneId: 't2-h', zoneLabel: 'Central Service Area between T1 & T2 (MAC Level 03)', zoneLabelFr: 'Zone centrale entre T1 et T2 (MAC Niveau 03)',
            locationDescription: '24/7 attended baggage storage and coat check between Terminals 1 and 2.',
            locationDescriptionFr: 'Consigne bagages ouverte 24 h/24 entre les terminaux 1 et 2.',
            xPercent: 14, yPercent: 52
          },
          {
            id: 'muc-ex1', category: 'EXITS_GROUND', name: 'S-Bahn S1 & S8 Station & Lufthansa Express Bus — T2', nameFr: 'Gare S-Bahn S1 / S8 et Bus Express — T2',
            zoneId: 't2-h', zoneLabel: 'Underground MAC Station outside T2 Arrivals', zoneLabelFr: 'Gare souterraine MAC devant les Arrivées T2',
            locationDescription: 'S1/S8 commuter rail every 10 minutes to Munich Hauptbahnhof plus regional buses.',
            locationDescriptionFr: 'Trains S1/S8 toutes les 10 min vers Munich Gare centrale.',
            xPercent: 14, yPercent: 68
          }
        ]
      }
    ]
  },
  {
    code: 'DUB',
    city: 'Dublin',
    cityFr: 'Dublin',
    country: 'Ireland',
    countryFr: 'Irlande',
    airportName: 'Dublin Airport',
    airportNameFr: 'Aéroport de Dublin',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['dublin', 'dub'],
    terminals: [
      {
        id: 'dub-t2',
        slug: 'dublin-terminal-2',
        terminalName: 'Terminal 2 (Gates 401–426)',
        terminalNameFr: 'Aérogare 2 (Portes 401–426)',
        layoutType: 'LINEAR',
        centerLat: 53.4272,
        centerLng: -6.2422,
        airsideNote: 'Main departures concourse (401–410) leads to US Preclearance & Transatlantic Gates (411–426) on the lower/west wing.',
        airsideNoteFr: 'Le hall principal (401–410) mène au prédédouanement É.-U. et aux portes transatlantiques (411–426).',
        securityCheckpointLabel: 'Terminal 2 Security Screening',
        securityCheckpointLabelFr: 'Contrôle de sûreté Aérogare 2',
        gateZones: [
          { id: 't2-main', label: 'Main Concourse (401–410)', labelFr: 'Hall principal (401–410)', gateRange: '401–410', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 53.4274, lng: -6.2412 },
          { id: 't2-cbp', label: 'Pre-US CBP Concourse (411–416)', labelFr: 'Zone avant CBP É.-U. (411–416)', gateRange: '411–416', xPercent: 52, yPercent: 48, widthPercent: 22, lat: 53.4268, lng: -6.2435 },
          { id: 't2-usa', label: 'US Preclearance Wing (417–426)', labelFr: 'Aile Prédédouanement É.-U. (417–426)', gateRange: '417–426', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 53.4263, lng: -6.2464 }
        ],
        amenities: [
          {
            id: 'dub-w1', category: 'WATER', name: 'Water Refill Station — Post-Security T2 (404)', nameFr: 'Station d’eau — Après sûreté T2 (404)',
            zoneId: 't2-main', zoneLabel: 'Near Gate 404 & central retail plaza', zoneLabelFr: 'Près de la porte 404',
            locationDescription: 'Chilled drinking water refill station inside Terminal 2.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée dans l’aérogare 2.',
            isColdFiltered: true, xPercent: 24, yPercent: 34,
            distancesFromZones: { 't2-main': 45, 't2-cbp': 130, 't2-usa': 260 }
          },
          {
            id: 'dub-w2', category: 'WATER', name: 'Bottle Refill — US Preclearance Lounge', nameFr: 'Station d’eau — Zone Prédédouanement É.-U.',
            zoneId: 't2-usa', zoneLabel: 'Past US CBP near Gate 420', zoneLabelFr: 'Après la douane É.-U. près porte 420',
            locationDescription: 'Filtered bottle filler after CBP screening.',
            locationDescriptionFr: 'Fontaine de remplissage après le contrôle CBP.',
            isColdFiltered: true, xPercent: 80, yPercent: 34,
            distancesFromZones: { 't2-main': 270, 't2-cbp': 140, 't2-usa': 40 }
          },
          {
            id: 'dub-r1', category: 'RESTROOM', name: 'Accessible & Family Toilets — 405 & 422', nameFr: 'Toilettes accessibles et familiales — 405 et 422',
            zoneId: 't2-cbp', zoneLabel: 'Near Gate 408 / 412 junction', zoneLabelFr: 'Jonction portes 408 / 412',
            locationDescription: 'Wheelchair-accessible toilets and baby changing facilities.',
            locationDescriptionFr: 'Toilettes accessibles aux fauteuils roulants et table à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 52, yPercent: 62,
            distancesFromZones: { 't2-main': 115, 't2-cbp': 40, 't2-usa': 135 }
          },
          {
            id: 'dub-p1', category: 'POWER', name: 'Charging Counters — Gates 402–424', nameFr: 'Comptoirs de recharge — Portes 402–424',
            zoneId: 't2-main', zoneLabel: 'Main concourse laptop desks & USB seats', zoneLabelFr: 'Bureaux et sièges avec prises USB',
            locationDescription: 'UK/Ireland Type G 230V sockets and USB ports (adapter needed for NA plugs).',
            locationDescriptionFr: 'Prises type G 230 V et ports USB (adaptateur requis pour fiches nord-américaines).',
            xPercent: 28, yPercent: 60,
            distancesFromZones: { 't2-main': 35, 't2-cbp': 125, 't2-usa': 255 }
          },
          {
            id: 'dub-lg1', category: 'LOUNGE', name: 'Aer Lingus Lounge, T2 Lounge & 51st&Green US Preclearance', nameFr: 'Salons Aer Lingus, T2 Lounge et 51st&Green (CBP É.-U.)',
            zoneId: 't2-usa', zoneLabel: 'Aer Lingus near Security & 51st&Green post-US CBP', zoneLabelFr: 'Aer Lingus après sûreté et 51st&Green après CBP É.-U.',
            locationDescription: '51st&Green Lounge located directly after US Preclearance plus Aer Lingus Lounge upstairs.',
            locationDescriptionFr: 'Salon 51st&Green juste après le prédédouanement américain et salon Aer Lingus à l’étage.',
            xPercent: 76, yPercent: 40
          },
          {
            id: 'dub-fc1', category: 'FOOD_COFFEE', name: 'Butlers Chocolate Café, Slaney & Gourmet Burger — T2', nameFr: 'Butlers Chocolate Café, restaurants et pubs — T2',
            zoneId: 't2-main', zoneLabel: 'T2 Main Dining Plaza & US Preclearance café', zoneLabelFr: 'Place centrale T2 et café après CBP',
            locationDescription: 'Irish cafés, bakeries, sit-down pubs, and pre-boarding snacks past US CBP.',
            locationDescriptionFr: 'Cafés irlandais Butlers, pubs et restauration rapide.',
            xPercent: 26, yPercent: 42
          },
          {
            id: 'dub-ph1', category: 'PHARMACY', name: 'Boots Pharmacy — T2 Airside & T1/T2 Landside', nameFr: 'Pharmacie Boots — Zone après sûreté T2 et hall public',
            zoneId: 't2-main', zoneLabel: 'Past T2 security in main retail concourse', zoneLabelFr: 'Après sûreté T2 dans la galerie principale',
            locationDescription: 'Boots pharmacy counter with OTC remedies, travel health kits, and baby supplies.',
            locationDescriptionFr: 'Pharmacie Boots pour médicaments sans ordonnance et articles de voyage.',
            xPercent: 20, yPercent: 44
          },
          {
            id: 'dub-nu1', category: 'NURSING', name: 'Parent & Baby Feeding Rooms — T2 Main & US Wing', nameFr: 'Salles d’allaitement et soins bébé — T2',
            zoneId: 't2-cbp', zoneLabel: 'Beside restrooms near Gates 405 & 420', zoneLabelFr: 'À côté des toilettes près portes 405 et 420',
            locationDescription: 'Private baby changing & feeding rooms available pre- and post-Preclearance.',
            locationDescriptionFr: 'Cabines privées d’allaitement et de change.',
            xPercent: 54, yPercent: 38
          },
          {
            id: 'dub-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room & Church — DUB Landside', nameFr: 'Salle de prière multiconfessionnelle — DUB',
            zoneId: 't2-main', zoneLabel: 'Multi-Faith Prayer Room (T2/T1 corridor landside)', zoneLabelFr: 'Salle de prière multiconfessionnelle (couloir T2/T1)',
            locationDescription: '24h quiet prayer room and Our Lady Queen of Heaven airport church.',
            locationDescriptionFr: 'Salle de prière multiconfessionnelle accessible en tout temps.',
            xPercent: 16, yPercent: 38
          },
          {
            id: 'dub-atm1', category: 'ATM_CURRENCY', name: 'ICE / Bank of Ireland EUR & USD ATMs — T2', nameFr: 'Bureaux ICE et guichets EUR / USD — T2',
            zoneId: 't2-main', zoneLabel: 'T2 Departures Plaza & US Preclearance area', zoneLabelFr: 'Hall Départs T2 et zone CBP',
            locationDescription: 'EUR and USD ATMs plus ICE currency exchange desks.',
            locationDescriptionFr: 'Distributeurs EUR/USD et bureaux de change ICE.',
            xPercent: 30, yPercent: 52
          },
          {
            id: 'dub-inf1', category: 'INFO_TRANSIT', name: 'US Preclearance Guidance & Flight Connections — T2', nameFr: 'Orientation Prédédouanement É.-U. et Correspondances — T2',
            zoneId: 't2-cbp', zoneLabel: 'Top of escalators to US Preclearance (411–416)', zoneLabelFr: 'Accès aux contrôles CBP É.-U. (portes 411–416)',
            locationDescription: 'Flight Connections desks and US CBP Mobile Passport Control guidance.',
            locationDescriptionFr: 'Comptoirs correspondances et accès au prédédouanement américain.',
            xPercent: 50, yPercent: 48
          },
          {
            id: 'dub-bag1', category: 'BAGGAGE', name: 'Excess Baggage Storage & Reclaim — T2 Arrivals', nameFr: 'Consigne bagages et livraison — Arrivées T2',
            zoneId: 't2-main', zoneLabel: 'Terminal 2 Arrivals & Terminal 1 Atrium storage', zoneLabelFr: 'Arrivées T2 et consigne Atrium T1',
            locationDescription: 'Baggage reclaim carousels and Excess Baggage storage counters.',
            locationDescriptionFr: 'Carrousels bagages et consigne officielle.',
            xPercent: 14, yPercent: 48
          },
          {
            id: 'dub-ex1', category: 'EXITS_GROUND', name: 'Dublin Express, Aircoach & Taxis — T2 Forecourt', nameFr: 'Bus Dublin Express, Aircoach et Taxis — Parvis T2',
            zoneId: 't2-main', zoneLabel: 'Coach Zone & Taxi Rank outside T2 Arrivals', zoneLabelFr: 'Arrêts d’autocars et taxis devant T2',
            locationDescription: '24/7 express buses to Dublin city centre and national Bus Éireann routes.',
            locationDescriptionFr: 'Autocars directs vers le centre de Dublin et taxis.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'LIS',
    city: 'Lisbon',
    cityFr: 'Lisbonne',
    country: 'Portugal',
    countryFr: 'Portugal',
    airportName: 'Humberto Delgado Airport (Lisbon)',
    airportNameFr: 'Aéroport Humberto-Delgado de Lisbonne',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['lisbon', 'lisbonne', 'lisboa', 'lis'],
    terminals: [
      {
        id: 'lis-t1',
        slug: 'lisbon-terminal-1',
        terminalName: 'Terminal 1 (Schengen Gates 7–26 & Non-Schengen Gates 41–47)',
        terminalNameFr: 'Aérogare 1 (Portes Schengen 7–26 et Hors-Schengen 41–47)',
        layoutType: 'LINEAR',
        centerLat: 38.7742,
        centerLng: -9.1342,
        airsideNote: 'Central plaza separates Schengen Concourse (Gates 7–26) from Non-Schengen passport control and Gates 41–47.',
        airsideNoteFr: 'La place centrale sépare la zone Schengen (portes 7–26) du contrôle passeports vers les portes 41–47.',
        securityCheckpointLabel: 'Terminal 1 Central Security Check',
        securityCheckpointLabelFr: 'Contrôle de sûreté central Aérogare 1',
        gateZones: [
          { id: 't1-schengen', label: 'Schengen Concourse (7–26)', labelFr: 'Hall Schengen (7–26)', gateRange: '7–26', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 38.7731, lng: -9.1354 },
          { id: 't1-plaza', label: 'Central Airside Plaza', labelFr: 'Place centrale après sûreté', gateRange: 'Plaza', xPercent: 52, yPercent: 48, widthPercent: 22, lat: 38.7745, lng: -9.1341 },
          { id: 't1-nonschengen', label: 'Non-Schengen Wing (41–47)', labelFr: 'Aile Hors-Schengen (41–47)', gateRange: '41–47', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 38.7764, lng: -9.1325 }
        ],
        amenities: [
          {
            id: 'lis-w1', category: 'WATER', name: 'Bebedouro / Water Refill — Central Plaza & Gate 18', nameFr: 'Fontaine d’eau — Place centrale et Porte 18',
            zoneId: 't1-plaza', zoneLabel: 'Near central washroom corridor', zoneLabelFr: 'Près du couloir des toilettes centrales',
            locationDescription: 'Drinking water & bottle refill fountain inside T1 airside.',
            locationDescriptionFr: 'Fontaine d’eau potable pour gourdes dans l’aérogare 1.',
            isColdFiltered: true, xPercent: 52, yPercent: 34,
            distancesFromZones: { 't1-schengen': 115, 't1-plaza': 40, 't1-nonschengen': 155 }
          },
          {
            id: 'lis-r1', category: 'RESTROOM', name: 'WC Acessíveis & Fraldário — Schengen & 41–47', nameFr: 'Toilettes accessibles et espace bébé — Schengen et 41–47',
            zoneId: 't1-nonschengen', zoneLabel: 'Past passport control near Gate 43', zoneLabelFr: 'Après passeports près porte 43',
            locationDescription: 'PRM-accessible restrooms and baby changing room.',
            locationDescriptionFr: 'Toilettes accessibles PMR et table à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 62,
            distancesFromZones: { 't1-schengen': 270, 't1-plaza': 160, 't1-nonschengen': 40 }
          },
          {
            id: 'lis-r2', category: 'RESTROOM', name: 'WC Acessíveis — Schengen Gates 14–18', nameFr: 'Toilettes accessibles — Portes Schengen 14–18',
            zoneId: 't1-schengen', zoneLabel: 'Opposite Gate 15', zoneLabelFr: 'Face à la porte 15',
            locationDescription: 'Accessible restrooms and baby changing facilities.',
            locationDescriptionFr: 'Toilettes accessibles et espace à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 62,
            distancesFromZones: { 't1-schengen': 35, 't1-plaza': 110, 't1-nonschengen': 265 }
          },
          {
            id: 'lis-p1', category: 'POWER', name: 'Work Counters & Europlug / USB — T1 Seating', nameFr: 'Comptoirs prises UE / USB — Sièges A1',
            zoneId: 't1-plaza', zoneLabel: 'Central plaza & Gates 41–47 seating', zoneLabelFr: 'Place centrale et sièges 41–47',
            locationDescription: 'Type F 230V Europlugs and USB charging points.',
            locationDescriptionFr: 'Prises européennes 230 V type F et ports USB.',
            xPercent: 56, yPercent: 60,
            distancesFromZones: { 't1-schengen': 120, 't1-plaza': 35, 't1-nonschengen': 145 }
          },
          {
            id: 'lis-lg1', category: 'LOUNGE', name: 'TAP Premium Lounge Tejo & ANA Lounge — T1', nameFr: 'Salon TAP Premium Tejo et Salon ANA — T1',
            zoneId: 't1-plaza', zoneLabel: 'Upper floor above T1 Central Airside Plaza', zoneLabelFr: 'Étage supérieur au-dessus de la place centrale T1',
            locationDescription: 'TAP Air Portugal Tejo Lounge (Schengen), Atlantico Non-Schengen Lounge & ANA Lounge.',
            locationDescriptionFr: 'Salon TAP Tejo, salon Atlantico (hors Schengen) et salon ANA.',
            xPercent: 50, yPercent: 40
          },
          {
            id: 'lis-fc1', category: 'FOOD_COFFEE', name: 'First Floor Food Court, Delta Coffee & Pastéis de Nata', nameFr: 'Restauration, cafés Delta et Pastéis de Nata — T1',
            zoneId: 't1-plaza', zoneLabel: 'T1 Airside Upper Food Court & Non-Schengen café', zoneLabelFr: 'Aire de restauration T1 et café hors Schengen',
            locationDescription: 'Portuguese pastéis de nata bakeries, Burger King, Carlsberg Sports Bar & espresso counters.',
            locationDescriptionFr: 'Pâtisseries portugaises, cafés et restauration rapide.',
            xPercent: 54, yPercent: 48
          },
          {
            id: 'lis-ph1', category: 'PHARMACY', name: 'Farmácia Aeroporto — T1 Public Hall', nameFr: 'Pharmacie Aeroporto — Hall public T1',
            zoneId: 't1-schengen', zoneLabel: 'T1 Departures / Arrivals Public Gallery', zoneLabelFr: 'Galerie publique Départs/Arrivées T1',
            locationDescription: 'Full-service Portuguese pharmacy for travel medication before security.',
            locationDescriptionFr: 'Pharmacie complète accessible avant le contrôle de sûreté.',
            xPercent: 16, yPercent: 40
          },
          {
            id: 'lis-nu1', category: 'NURSING', name: 'Fraldário & Nursery — T1', nameFr: 'Espace soins bébé — T1',
            zoneId: 't1-schengen', zoneLabel: 'Near Schengen Plaza & Gate 42 washrooms', zoneLabelFr: 'Place Schengen et toilettes porte 42',
            locationDescription: 'Dedicated baby changing and private infant-feeding rooms.',
            locationDescriptionFr: 'Cabines dédiées à l’allaitement et au change bébé.',
            xPercent: 28, yPercent: 58
          },
          {
            id: 'lis-kp1', category: 'KIDS_PLAY', name: 'ANA Children’s Play Area — T1', nameFr: 'Aire de jeux enfants ANA — T1',
            zoneId: 't1-plaza', zoneLabel: 'Near Gate 16 & Central Plaza', zoneLabelFr: 'Près de la porte 16 et place centrale',
            locationDescription: 'Bright family play corner along the Schengen concourse.',
            locationDescriptionFr: 'Espace de jeux pour enfants dans la zone Schengen.',
            xPercent: 46, yPercent: 38
          },
          {
            id: 'lis-atm1', category: 'ATM_CURRENCY', name: 'Multibanco EUR ATMs & Unicâmbio — T1', nameFr: 'Guichets Multibanco EUR et Change Unicâmbio — T1',
            zoneId: 't1-plaza', zoneLabel: 'Airside Plaza & T1 Arrivals Hall', zoneLabelFr: 'Place centrale et Arrivées T1',
            locationDescription: 'Portuguese Multibanco ATMs and Unicâmbio currency exchange desks.',
            locationDescriptionFr: 'Distributeurs Multibanco EUR et bureaux de change Unicâmbio.',
            xPercent: 48, yPercent: 56
          },
          {
            id: 'lis-inf1', category: 'INFO_TRANSIT', name: 'ANA Info & Non-Schengen Passport Control Notice', nameFr: 'Info ANA et accès passeports Hors-Schengen',
            zoneId: 't1-nonschengen', zoneLabel: 'Between Central Plaza and Gates 41–47 passport hall', zoneLabelFr: 'Entre la place centrale et les portes 41–47',
            locationDescription: 'Leave extra time for EU/non-EU passport queues before entering Gates 41–47.',
            locationDescriptionFr: 'Prévoyez du temps supplémentaire pour le contrôle des passeports vers 41–47.',
            xPercent: 72, yPercent: 48
          },
          {
            id: 'lis-bag1', category: 'BAGGAGE', name: 'ANA Left Luggage Storage — T1 Arrivals P2', nameFr: 'Consigne bagages ANA — Arrivées T1',
            zoneId: 't1-schengen', zoneLabel: 'Terminal 1 Arrivals outside Car Park P2 link', zoneLabelFr: 'Arrivées T1 vers le stationnement P2',
            locationDescription: 'Attended baggage storage and oversize claim office.',
            locationDescriptionFr: 'Consigne bagages et bureau des bagages hors format.',
            xPercent: 14, yPercent: 48
          },
          {
            id: 'lis-ex1', category: 'EXITS_GROUND', name: 'Lisbon Metro Red Line (Aeroporto) & Aerobus — T1', nameFr: 'Métro de Lisbonne (Ligne Rouge) et Taxis — T1',
            zoneId: 't1-schengen', zoneLabel: 'Directly outside Terminal 1 Arrivals Hall', zoneLabelFr: 'Directement devant le hall des Arrivées T1',
            locationDescription: '20-minute Red Line Metro to downtown Lisbon & Cais do Sodré/Oriente connections.',
            locationDescriptionFr: 'Métro ligne rouge vers le centre de Lisbonne et la gare Oriente.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'IST',
    city: 'Istanbul',
    cityFr: 'Istanbul',
    country: 'Türkiye',
    countryFr: 'Turquie',
    airportName: 'Istanbul Airport',
    airportNameFr: 'Aéroport d’Istanbul',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['istanbul', 'ist'],
    terminals: [
      {
        id: 'ist-main',
        slug: 'istanbul-airport-terminal',
        terminalName: 'Main Terminal (International Concourses A, B, D & F)',
        terminalNameFr: 'Aérogare principale (Halls internationaux A, B, D et F)',
        layoutType: 'Y_HUB',
        centerLat: 41.2753,
        centerLng: 28.7519,
        airsideNote: 'Massive single-roof international departures hub; Concourses A, B, D, and F radiate from the central Bosphorus zone.',
        airsideNoteFr: 'Immense aérogare internationale sous un même toit; les ailes A, B, D et F rayonnent depuis le hall central.',
        securityCheckpointLabel: 'Main International Security & Passport Control',
        securityCheckpointLabelFr: 'Contrôle sûreté central et passeports internationaux',
        gateZones: [
          { id: 'concourse-ab', label: 'West Concourses A & B', labelFr: 'Ailes ouest A et B', gateRange: 'A1–B18', xPercent: 22, yPercent: 48, widthPercent: 24, lat: 41.2768, lng: 28.7458 },
          { id: 'central-hub', label: 'Central International Hub', labelFr: 'Hall central international', gateRange: 'Central', xPercent: 50, yPercent: 32, widthPercent: 22, lat: 41.2753, lng: 28.7519 },
          { id: 'concourse-df', label: 'East Concourses D & F', labelFr: 'Ailes est D et F', gateRange: 'D1–F18', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 41.2738, lng: 28.7582 }
        ],
        amenities: [
          {
            id: 'ist-w1', category: 'WATER', name: 'Free Hot & Chilled Water Dispenser — Central & Concourses', nameFr: 'Distributeur d’eau gratuit — Centre et Ailes',
            zoneId: 'central-hub', zoneLabel: 'Central concourse near Wings B / D junction', zoneLabelFr: 'Hall central près jonction B / D',
            locationDescription: 'IGA free drinking water fountain & bottle refill station.',
            locationDescriptionFr: 'Point d’eau potable gratuit IGA pour remplir les gourdes.',
            isColdFiltered: true, xPercent: 50, yPercent: 26,
            distancesFromZones: { 'concourse-ab': 260, 'central-hub': 55, 'concourse-df': 275 }
          },
          {
            id: 'ist-w2', category: 'WATER', name: 'Drinking Water Station — Concourse B / D', nameFr: 'Station d’eau — Aile B / Aile D',
            zoneId: 'concourse-df', zoneLabel: 'Mid-Concourse D corridor near D8', zoneLabelFr: 'Milieu aile D près porte D8',
            locationDescription: 'Free bottle filler beside central concourse washrooms.',
            locationDescriptionFr: 'Fontaine gratuite à côté des sanitaires de l’aile.',
            isColdFiltered: true, xPercent: 78, yPercent: 42,
            distancesFromZones: { 'concourse-ab': 540, 'central-hub': 280, 'concourse-df': 55 }
          },
          {
            id: 'ist-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — Concourses A/B & D/F', nameFr: 'Toilettes accessibles et familiales — Ailes A/B et D/F',
            zoneId: 'concourse-ab', zoneLabel: 'Near Gate B6 & Gate A6', zoneLabelFr: 'Près des portes B6 et A6',
            locationDescription: 'PRM-accessible toilets, baby care rooms, and prayer room access.',
            locationDescriptionFr: 'Toilettes PMR accessibles, salles soins bébé et salles de prière.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 60,
            distancesFromZones: { 'concourse-ab': 50, 'central-hub': 265, 'concourse-df': 550 }
          },
          {
            id: 'ist-p1', category: 'POWER', name: 'Napping / Work Zones & Power Seats', nameFr: 'Zones de repos / travail avec prises',
            zoneId: 'central-hub', zoneLabel: 'Central concourse & wing lounge seating', zoneLabelFr: 'Hall central et salons des ailes',
            locationDescription: 'Europlug 230V (Type F) and USB charging towers.',
            locationDescriptionFr: 'Colonnes avec prises européennes 230 V (Type F) et ports USB.',
            xPercent: 54, yPercent: 44,
            distancesFromZones: { 'concourse-ab': 250, 'central-hub': 45, 'concourse-df': 260 }
          },
          {
            id: 'ist-lg1', category: 'LOUNGE', name: 'Turkish Airlines Business/Miles&Smiles & IGA Lounge', nameFr: 'Salons Turkish Airlines et Salon IGA — IST',
            zoneId: 'central-hub', zoneLabel: 'Mezzanine level above Bosphorus Duty Free zone', zoneLabelFr: 'Mezzanine au-dessus de la zone hors taxes Bosphorus',
            locationDescription: 'Flagship Turkish Airlines Business & Miles&Smiles lounges plus 24/7 IGA International Lounge.',
            locationDescriptionFr: 'Grands salons Turkish Airlines et salon IGA ouverts 24 h/24.',
            xPercent: 46, yPercent: 34
          },
          {
            id: 'ist-fc1', category: 'FOOD_COFFEE', name: 'Bosphorus Food Court, Simit Sarayı & Yo! Sushi — IST', nameFr: 'Aire de restauration Bosphorus, Simit Sarayı et cafés — IST',
            zoneId: 'central-hub', zoneLabel: 'Central Bosphorus Hub & Concourses A/B/D/F kiosks', zoneLabelFr: 'Hall central Bosphorus et ailes A/B/D/F',
            locationDescription: '24-hour Turkish & international dining, Starbucks, Popeyes, and local pastry stands.',
            locationDescriptionFr: 'Restauration turque et internationale ouverte 24 h/24.',
            xPercent: 52, yPercent: 38
          },
          {
            id: 'ist-ph1', category: 'PHARMACY', name: 'IGA International Terminal Pharmacy — IST', nameFr: 'Pharmacie internationale IGA — IST',
            zoneId: 'central-hub', zoneLabel: 'Central International Zone & Check-in Hall Gate 2', zoneLabelFr: 'Zone centrale internationale et hall d’enregistrement',
            locationDescription: '24/7 Turkish pharmacy dispensing OTC remedies and travel prescriptions.',
            locationDescriptionFr: 'Pharmacie ouverte 24 h/24 pour médicaments et premiers soins.',
            xPercent: 44, yPercent: 28
          },
          {
            id: 'ist-nu1', category: 'NURSING', name: 'IGA Baby Care Rooms — Concourses A, B, D & F', nameFr: 'Salles soins bébé IGA — Halls A, B, D et F',
            zoneId: 'concourse-df', zoneLabel: 'Adjacent to restroom corridors in all wings', zoneLabelFr: 'À côté des toilettes dans chaque aile',
            locationDescription: 'Free 24h baby feeding and changing rooms plus complimentary airport strollers.',
            locationDescriptionFr: 'Salles d’allaitement et de change 24 h/24 et poussettes gratuites.',
            xPercent: 76, yPercent: 58
          },
          {
            id: 'ist-pr1', category: 'PRAYER', name: '24h Prayer Rooms & Ablution Suites (Masjid) — IST', nameFr: 'Salles de prière 24 h/24 et ablutions — IST',
            zoneId: 'concourse-ab', zoneLabel: 'Across wings A, B, D, F & Central Mezzanine', zoneLabelFr: 'Dans les ailes A, B, D, F et mezzanine centrale',
            locationDescription: 'Dedicated men’s and women’s prayer rooms with ablution facilities across every concourse.',
            locationDescriptionFr: 'Salles de prière avec espaces d’ablutions dans chaque hall.',
            xPercent: 24, yPercent: 36
          },
          {
            id: 'ist-kp1', category: 'KIDS_PLAY', name: 'IGA Children’s Playgrounds — A, B, D & F', nameFr: 'Aires de jeux enfants IGA — A, B, D et F',
            zoneId: 'concourse-df', zoneLabel: 'Wings B/D junction & gate zones (5 play areas)', zoneLabelFr: 'Jonctions des ailes A, B, D et F',
            locationDescription: '5 themed indoor playgrounds positioned near family boarding gates.',
            locationDescriptionFr: 'Cinq terrains de jeux couverts près des portes d’embarquement.',
            xPercent: 80, yPercent: 34
          },
          {
            id: 'ist-sm1', category: 'SMOKING', name: 'Airside Smoking Terraces — Concourses A, B, D & F', nameFr: 'Terrasses fumeurs côté piste — Ailes A, B, D et F',
            zoneId: 'concourse-ab', zoneLabel: 'Open-air balconies in Concourses A, B, D & Central Zone', zoneLabelFr: 'Balcons extérieurs dans les ailes A, B, D et Centre',
            locationDescription: 'Outdoor airside smoking terraces accessible near gate concourses.',
            locationDescriptionFr: 'Terrasses fumeurs en plein air côté piste.',
            xPercent: 20, yPercent: 30
          },
          {
            id: 'ist-pet1', category: 'PET_RELIEF', name: 'Pet Relief Rooms — International Concourses', nameFr: 'Espaces animaux de compagnie — Ailes internationales',
            zoneId: 'central-hub', zoneLabel: 'Dedicated airside & landside pet relief areas', zoneLabelFr: 'Salles pour animaux après la sûreté et en zone publique',
            locationDescription: 'Marked relief facilities for pets & service dogs transiting IST.',
            locationDescriptionFr: 'Salles dédiées pour les animaux voyageant en cabine et chiens d’assistance.',
            xPercent: 48, yPercent: 52
          },
          {
            id: 'ist-atm1', category: 'ATM_CURRENCY', name: 'Global Exchange & Multi-Currency ATMs (TRY/EUR/USD)', nameFr: 'Global Exchange et guichets TRY / EUR / USD',
            zoneId: 'central-hub', zoneLabel: 'Bosphorus Piazza & Transfer Hall', zoneLabelFr: 'Place Bosphorus et hall correspondances',
            locationDescription: '24/7 ATMs dispensing Turkish Lira, Euros & USD plus currency desks.',
            locationDescriptionFr: 'Guichets 24 h/24 (TRY, EUR, USD) et bureaux de change.',
            xPercent: 56, yPercent: 30
          },
          {
            id: 'ist-inf1', category: 'INFO_TRANSIT', name: 'IGA Info Kiosks & Turkish Airlines Transfer Desk', nameFr: 'Bornes Info IGA et Correspondances Turkish Airlines',
            zoneId: 'central-hub', zoneLabel: 'Central International Hub & Buggy stops', zoneLabelFr: 'Hall central et arrêts navettes électriques',
            locationDescription: 'Multilingual connection kiosks and interactive airport-wide map columns (allow 20+ min between far concourses).',
            locationDescriptionFr: 'Bornes multilingues; prévoyez 20 min et plus entre les ailes opposées.',
            xPercent: 48, yPercent: 42
          },
          {
            id: 'ist-bag1', category: 'BAGGAGE', name: 'IGA Left Luggage & Lockers — Arrivals Level', nameFr: 'Consigne bagages et casiers IGA — Niveau Arrivées',
            zoneId: 'concourse-ab', zoneLabel: 'Arrivals Floor opposite Gate 13 exit', zoneLabelFr: 'Niveau Arrivées face à la sortie porte 13',
            locationDescription: '24-hour baggage storage, wrapping kiosks, and international reclaim hall.',
            locationDescriptionFr: 'Consigne ouverte 24 h/24, emballage et livraison des bagages.',
            xPercent: 14, yPercent: 44
          },
          {
            id: 'ist-ex1', category: 'EXITS_GROUND', name: 'Metro M11 (Gayrettepe) & Havaist Express Coaches', nameFr: 'Métro M11 (Gayrettepe) et navettes Havaist — IST',
            zoneId: 'concourse-ab', zoneLabel: 'Transport Plaza Level -2 outside Arrivals', zoneLabelFr: 'Pôle transport Niveau -2 devant les Arrivées',
            locationDescription: 'High-speed M11 airport metro line plus Havaist coaches to Taksim & Sultanahmet.',
            locationDescriptionFr: 'Métro M11 vers Gayrettepe et autocars Havaist vers Taksim et Sultanahmet.',
            xPercent: 14, yPercent: 62
          }
        ]
      }
    ]
  },
  {
    code: 'BCN',
    city: 'Barcelona',
    cityFr: 'Barcelone',
    country: 'Spain',
    countryFr: 'Espagne',
    airportName: 'Josep Tarradellas Barcelona–El Prat Airport',
    airportNameFr: 'Aéroport Josep-Tarradellas de Barcelone-El Prat',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['barcelona', 'barcelone', 'bcn', 'el prat'],
    terminals: [
      {
        id: 'bcn-t1',
        slug: 'barcelona-terminal-1',
        terminalName: 'Terminal 1 (Concourses A, B, C, D & E)',
        terminalNameFr: 'Aérogare 1 (Zones A, B, C, D et E)',
        layoutType: 'Y_HUB',
        centerLat: 41.2889,
        centerLng: 2.0736,
        airsideNote: 'Main Sky Centre (Schengen Gates A/B/C) links directly to Non-Schengen Passport Control leading up to Concourses D & E.',
        airsideNoteFr: 'Le centre Sky Centre (portes Schengen A/B/C) mène au contrôle des passeports vers les zones hors Schengen D et E.',
        securityCheckpointLabel: 'Terminal 1 Central Security Filters',
        securityCheckpointLabelFr: 'Contrôles de sûreté centraux Aérogare 1',
        gateZones: [
          { id: 't1-ab', label: 'South Concourses A & B (Schengen)', labelFr: 'Ailes Sud A et B (Schengen)', gateRange: 'A01–B59', xPercent: 22, yPercent: 52, widthPercent: 24, lat: 41.2874, lng: 2.0706 },
          { id: 't1-sky', label: 'Sky Centre & Concourse C', labelFr: 'Sky Centre et Aile C', gateRange: 'C70–C89', xPercent: 50, yPercent: 34, widthPercent: 24, lat: 41.2889, lng: 2.0736 },
          { id: 't1-de', label: 'Non-Schengen D & E', labelFr: 'Hors-Schengen D et E', gateRange: 'D01–E85', xPercent: 80, yPercent: 52, widthPercent: 20, lat: 41.2908, lng: 2.0772 }
        ],
        amenities: [
          {
            id: 'bcn-w1', category: 'WATER', name: 'Fuentes de Agua — Sky Centre & Concourses B / D', nameFr: 'Fontaines d’eau — Sky Centre et Ailes B / D',
            zoneId: 't1-sky', zoneLabel: 'Near Sky Centre restrooms & Non-Schengen Gate D12', zoneLabelFr: 'Près des toilettes Sky Centre et porte D12',
            locationDescription: 'Free Aena chilled drinking water & bottle fill fountains post-security.',
            locationDescriptionFr: 'Fontaines gratuites Aena d’eau potable après la sûreté.',
            isColdFiltered: true, xPercent: 50, yPercent: 26
          },
          {
            id: 'bcn-r1', category: 'RESTROOM', name: 'Aseos Accesibles y Familiares — Concourses A–E', nameFr: 'Toilettes accessibles et familiales — A à E',
            zoneId: 't1-ab', zoneLabel: 'Near Gate B35 & Non-Schengen Concourse D', zoneLabelFr: 'Près porte B35 et aile D',
            locationDescription: 'PRM-accessible stalls and baby changing suites across all concourses.',
            locationDescriptionFr: 'Cabines accessibles PMR et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 64
          },
          {
            id: 'bcn-p1', category: 'POWER', name: 'Puntos de Recarga — Sky Centre & D/E Gates', nameFr: 'Bornes de recharge — Sky Centre et Portes D/E',
            zoneId: 't1-de', zoneLabel: 'Gates B30–B45 & Non-Schengen D/E lounges', zoneLabelFr: 'Portes B30–B45 et zones D/E',
            locationDescription: '230V Type F Europlugs and USB ports along gate seating rows.',
            locationDescriptionFr: 'Prises 230 V européennes et ports USB.',
            xPercent: 78, yPercent: 60
          },
          {
            id: 'bcn-lg1', category: 'LOUNGE', name: 'Sala VIP Pau Casals (Schengen) & Joan Miró (Non-Schengen)', nameFr: 'Salons VIP Pau Casals (Schengen) et Joan Miró (Hors-Schengen)',
            zoneId: 't1-sky', zoneLabel: 'Sky Centre Floor 2 (Pau Casals) & Past Passport Control (Joan Miró)', zoneLabelFr: 'Sky Centre étage 2 et après passeports (Joan Miró)',
            locationDescription: 'Official Aena VIP lounges with showers, buffet dining, and runway terraces.',
            locationDescriptionFr: 'Salons VIP officiels Aena avec douches et restauration.',
            xPercent: 54, yPercent: 38
          },
          {
            id: 'bcn-fc1', category: 'FOOD_COFFEE', name: 'Sky Centre Food Court, Starbucks & Enrique Tomás — T1', nameFr: 'Aire de restauration Sky Centre, cafés et tapas — T1',
            zoneId: 't1-sky', zoneLabel: 'Central Sky Centre plaza overlooking apron', zoneLabelFr: 'Place centrale Sky Centre face aux pistes',
            locationDescription: 'Mediterranean tapas bars, McDonald’s, Starbucks, and sit-down dining.',
            locationDescriptionFr: 'Bars à tapas méditerranéens, cafés et restaurants.',
            xPercent: 48, yPercent: 42
          },
          {
            id: 'bcn-ph1', category: 'PHARMACY', name: 'Farmacia Terminal 1 — La Plaza Public & Airside', nameFr: 'Pharmacie Aérogare 1 — La Plaza et zone d’embarquement',
            zoneId: 't1-ab', zoneLabel: 'Sky Centre shopping corridor & T1 Arrivals', zoneLabelFr: 'Galerie Sky Centre et Arrivées T1',
            locationDescription: 'Spanish airport pharmacy for OTC remedies, sun protection, and first aid.',
            locationDescriptionFr: 'Pharmacie pour médicaments sans ordonnance et soins.',
            xPercent: 28, yPercent: 44
          },
          {
            id: 'bcn-nu1', category: 'NURSING', name: 'Salas de Lactancia — T1 Sky Centre & Concourses', nameFr: 'Salles d’allaitement — T1 Sky Centre et Ailes',
            zoneId: 't1-sky', zoneLabel: 'Near main Sky Centre & Gate D restrooms', zoneLabelFr: 'Près des toilettes du Sky Centre et de la porte D',
            locationDescription: 'Dedicated baby feeding and diaper changing rooms.',
            locationDescriptionFr: 'Salles dédiées pour l’allaitement et le change bébé.',
            xPercent: 46, yPercent: 30
          },
          {
            id: 'bcn-pr1', category: 'PRAYER', name: 'Oratorio / Prayer Rooms — Terminal 1', nameFr: 'Oratoire / Salles de prière — Aérogare 1',
            zoneId: 't1-ab', zoneLabel: 'Near Check-in / La Plaza mezzanine (Signposted Oratorio)', zoneLabelFr: 'Mezzanine La Plaza (Oratoire / Salles de prière)',
            locationDescription: 'Quiet multi-faith chapel and prayer spaces inside T1.',
            locationDescriptionFr: 'Chapelle et salles de prière calmes dans l’aérogare 1.',
            xPercent: 18, yPercent: 34
          },
          {
            id: 'bcn-kp1', category: 'KIDS_PLAY', name: 'Aena Kids Areas — T1 Sky Centre & Gates', nameFr: 'Aires de jeux Aena — T1 Sky Centre et Portes',
            zoneId: 't1-de', zoneLabel: 'Near Gate D16 & Gate B40 concourses', zoneLabelFr: 'Près des portes D16 et B40',
            locationDescription: 'Children’s play zones positioned inside both Schengen and Non-Schengen concourses.',
            locationDescriptionFr: 'Aires de jeux dans les zones Schengen et Hors-Schengen.',
            xPercent: 80, yPercent: 40
          },
          {
            id: 'bcn-atm1', category: 'ATM_CURRENCY', name: 'Global Exchange & Euro ATMs — T1', nameFr: 'Global Exchange et guichets Euro — T1',
            zoneId: 't1-sky', zoneLabel: 'Sky Centre Duty Free & T1 Baggage Claim', zoneLabelFr: 'Sky Centre et livraison bagages T1',
            locationDescription: 'EUR bank ATMs and currency exchange desks.',
            locationDescriptionFr: 'Guichets automatiques EUR et comptoirs de change.',
            xPercent: 52, yPercent: 46
          },
          {
            id: 'bcn-bag1', category: 'BAGGAGE', name: 'Consigna / Left Luggage — Terminal 1 Arrivals P0', nameFr: 'Consigne bagages — Arrivées Aérogare 1 Niveau 0',
            zoneId: 't1-ab', zoneLabel: 'Floor 0 La Plaza (Arrivals Main Hall)', zoneLabelFr: 'Niveau 0 La Plaza (Hall Arrivées)',
            locationDescription: 'Luggage storage service and arrivals reclaim carousels.',
            locationDescriptionFr: 'Consigne bagages et carrousels des arrivées.',
            xPercent: 14, yPercent: 48
          },
          {
            id: 'bcn-ex1', category: 'EXITS_GROUND', name: 'Metro L9 Sud (Aeroport T1), Aerobús & Taxis', nameFr: 'Métro L9 Sud, Aerobús et Taxis — T1',
            zoneId: 't1-ab', zoneLabel: 'T1 Ground Transport Forecourt & Metro station', zoneLabelFr: 'Parvis transport T1 et station de métro',
            locationDescription: 'Direct Metro Line L9 Sud, Aerobús A1 express to Plaça Catalunya, and city taxis.',
            locationDescriptionFr: 'Métro L9 Sud, bus express Aerobús A1 vers Plaça Catalunya et taxis.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'CPH',
    city: 'Copenhagen',
    cityFr: 'Copenhague',
    country: 'Denmark',
    countryFr: 'Danemark',
    airportName: 'Copenhagen Airport, Kastrup',
    airportNameFr: 'Aéroport de Copenhague-Kastrup',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['copenhagen', 'copenhague', 'kastrup', 'cph'],
    terminals: [
      {
        id: 'cph-t3',
        slug: 'copenhagen-terminal-3',
        terminalName: 'Terminal 3 & Airside Concourses A–F',
        terminalNameFr: 'Aérogare 3 et Ailes A à F',
        layoutType: 'Y_HUB',
        centerLat: 55.6295,
        centerLng: 12.6476,
        airsideNote: 'Unified post-security Tax-Free shopping hub links Schengen Wings A/B/D with Non-Schengen Passport Control leading to Concourses C & F.',
        airsideNoteFr: 'Le hall central après sûreté relie les ailes Schengen A/B/D au contrôle passeports vers les ailes hors Schengen C et F.',
        securityCheckpointLabel: 'Central Terminal 2/3 Security Screening',
        securityCheckpointLabelFr: 'Contrôle de sûreté central Terminaux 2/3',
        gateZones: [
          { id: 'cph-ab', label: 'Schengen Wings A & B', labelFr: 'Ailes Schengen A et B', gateRange: 'A2–B19', xPercent: 22, yPercent: 52, widthPercent: 24, lat: 55.6291, lng: 12.6406 },
          { id: 'cph-hub', label: 'Central Hub & Concourse D', labelFr: 'Hall central et Aile D', gateRange: 'D1–D104', xPercent: 50, yPercent: 34, widthPercent: 22, lat: 55.6296, lng: 12.6478 },
          { id: 'cph-c', label: 'Non-Schengen Wing C (C15–C40)', labelFr: 'Aile Hors-Schengen C (C15–C40)', gateRange: 'C15–C40', xPercent: 80, yPercent: 52, widthPercent: 20, lat: 55.6309, lng: 12.6548 }
        ],
        amenities: [
          {
            id: 'cph-w1', category: 'WATER', name: 'Drinking Water Tap — Central Hub & Concourses B / C', nameFr: 'Fontaine d’eau potable — Centre et Ailes B / C',
            zoneId: 'cph-hub', zoneLabel: 'Near Gate B4 / Central Hub & Gate C26', zoneLabelFr: 'Près porte B4 / Centre et porte C26',
            locationDescription: 'Clean Danish drinking water refill taps positioned beside restroom corridors.',
            locationDescriptionFr: 'Fontaines d’eau potable danoise gratuite près des toilettes.',
            isColdFiltered: true, xPercent: 50, yPercent: 28
          },
          {
            id: 'cph-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — A, B, C & Hub', nameFr: 'Toilettes accessibles et familiales — A, B, C et Centre',
            zoneId: 'cph-ab', zoneLabel: 'Near Concourse B entrance & Gate C25', zoneLabelFr: 'Entrée aile B et porte C25',
            locationDescription: 'Step-free PRM washrooms and family baby changing rooms.',
            locationDescriptionFr: 'Toilettes accessibles sans seuil et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 64
          },
          {
            id: 'cph-p1', category: 'POWER', name: 'Workspaces & Europlug / USB Seating — Wings B & C', nameFr: 'Bureaux et prises UE / USB — Ailes B et C',
            zoneId: 'cph-c', zoneLabel: 'Central Hub seating & Concourse C lounge benches', zoneLabelFr: 'Hall central et banquettes aile C',
            locationDescription: 'Nordic work counters and charging islands with 230V Europlugs & USB.',
            locationDescriptionFr: 'Comptoirs de travail scandinaves avec prises 230 V et ports USB.',
            xPercent: 78, yPercent: 62
          },
          {
            id: 'cph-lg1', category: 'LOUNGE', name: 'SAS Lounge, Eventyr Lounge (Wing C) & Carlsberg Aviator', nameFr: 'Salons SAS, Eventyr (Aile C) et Carlsberg Aviator',
            zoneId: 'cph-c', zoneLabel: 'Between Wings B/C (SAS) & Past Passport Control (Eventyr Wing C)', zoneLabelFr: 'Entre B et C (SAS) et aile hors Schengen C (Eventyr)',
            locationDescription: 'SAS Gold/Business Lounge near Gate C10 and panoramic Eventyr Lounge in Non-Schengen Wing C.',
            locationDescriptionFr: 'Salons SAS près porte C10 et Eventyr Lounge panoramique en aile C.',
            xPercent: 76, yPercent: 42
          },
          {
            id: 'cph-fc1', category: 'FOOD_COFFEE', name: 'Lagkagehuset Bakery, Joe & The Juice & Aamanns — CPH', nameFr: 'Boulangerie Lagkagehuset, Joe & The Juice et restauration — CPH',
            zoneId: 'cph-hub', zoneLabel: 'Central Hub (Nytorv) & Concourse C', zoneLabelFr: 'Hall central (Nytorv) et Aile C',
            locationDescription: 'Danish pastries at Lagkagehuset, smørrebrød open sandwiches, Joe & The Juice & Pret.',
            locationDescriptionFr: 'Pâtisseries danoises, sandwichs nordiques et bars à café.',
            xPercent: 54, yPercent: 40
          },
          {
            id: 'cph-ph1', category: 'PHARMACY', name: 'Kastrup Apotek & Normal — CPH Airside / T3', nameFr: 'Pharmacie Kastrup et Normal — CPH',
            zoneId: 'cph-hub', zoneLabel: 'Main Airside Shopping Plaza & T3 Arrivals', zoneLabelFr: 'Galerie commerciale après sûreté et Arrivées T3',
            locationDescription: 'OTC pharmacy remedies, travel first-aid, and personal care items.',
            locationDescriptionFr: 'Pharmacie et articles de santé de voyage.',
            xPercent: 44, yPercent: 32
          },
          {
            id: 'cph-nu1', category: 'NURSING', name: 'Baby Changing & Nursing Rooms — CPH Concourses', nameFr: 'Salles soins bébé et allaitement — Ailes CPH',
            zoneId: 'cph-ab', zoneLabel: 'Signposted adjacent to main washrooms in A, B & C', zoneLabelFr: 'À côté des toilettes principales A, B et C',
            locationDescription: 'Private family changing rooms with heated floors and bottle-warming sinks.',
            locationDescriptionFr: 'Cabines familiales calmes pour les soins et l’allaitement.',
            xPercent: 26, yPercent: 44
          },
          {
            id: 'cph-pr1', category: 'PRAYER', name: 'Quiet / Prayer Room — Between Wings B & C', nameFr: 'Salle calme et de prière — Entre Ailes B et C',
            zoneId: 'cph-c', zoneLabel: 'Near Gate C26 Non-Schengen', zoneLabelFr: 'Près de la porte C26 hors Schengen',
            locationDescription: 'Multi-faith silent prayer and meditation room in Concourse C.',
            locationDescriptionFr: 'Salle calme de prière et méditation dans l’aile C.',
            xPercent: 82, yPercent: 42
          },
          {
            id: 'cph-kp1', category: 'KIDS_PLAY', name: 'Children’s Play Zone — Concourse B / Concourse C', nameFr: 'Aire de jeux enfants — Ailes B / C',
            zoneId: 'cph-hub', zoneLabel: 'Between Gates B3–B4 & Nytorv dining area', zoneLabelFr: 'Près des portes B3–B4 et Nytorv',
            locationDescription: 'Indoor play corner and complimentary airport strollers across concourses.',
            locationDescriptionFr: 'Coin jeux couvert et poussettes gratuites dans l’aérogare.',
            xPercent: 46, yPercent: 44
          },
          {
            id: 'cph-sm1', category: 'SMOKING', name: 'Outdoor Airside Smoking Terrace — Near Concourse C / Hub', nameFr: 'Terrasse fumeurs extérieure côté piste — CPH',
            zoneId: 'cph-hub', zoneLabel: 'Near Tax-Free Plaza / Gate A/B mezzanine terrace', zoneLabelFr: 'Terrasse extérieure près de la galerie centrale',
            locationDescription: 'Open-air courtyard smoking terrace accessible past security.',
            locationDescriptionFr: 'Patio fumeurs en plein air accessible après la sûreté.',
            xPercent: 56, yPercent: 24
          },
          {
            id: 'cph-atm1', category: 'ATM_CURRENCY', name: 'Danske Bank ATMs & Forex — T3 & Airside', nameFr: 'Guichets DKK/EUR et change Forex — T3',
            zoneId: 'cph-hub', zoneLabel: 'T3 Check-in Hall & Central Airside Shopping', zoneLabelFr: 'Hall A3 et galerie après sûreté',
            locationDescription: 'Danish Krone (DKK) & Euro cash machines plus Forex currency counters.',
            locationDescriptionFr: 'Distributeurs DKK/EUR et comptoirs de change Forex.',
            xPercent: 52, yPercent: 50
          },
          {
            id: 'cph-bag1', category: 'BAGGAGE', name: 'Left Luggage Lockers — Terminal 2 / Parking P4', nameFr: 'Consigne automatique bagages — Terminal 2 / P4',
            zoneId: 'cph-ab', zoneLabel: 'Covered walkway beside Terminal 2 / Parking P4', zoneLabelFr: 'Passage couvert près du Terminal 2 / P4',
            locationDescription: 'Self-service luggage lockers accessible near the T3/T2 connector.',
            locationDescriptionFr: 'Casiers à bagages en libre-service près de la liaison T3/T2.',
            xPercent: 14, yPercent: 48
          },
          {
            id: 'cph-ex1', category: 'EXITS_GROUND', name: 'Copenhagen Metro M2 & Öresundståg Train — T3', nameFr: 'Métro M2 et train Öresundståg (Malmö/Centre) — T3',
            zoneId: 'cph-ab', zoneLabel: 'Directly inside Terminal 3 Arrivals Hall', zoneLabelFr: 'Directement dans le hall des Arrivées A3',
            locationDescription: '14-minute M2 Metro to central Copenhagen and direct trains across the Øresund Bridge to Malmö, Sweden.',
            locationDescriptionFr: 'Métro M2 en 14 min vers le centre de Copenhague et trains directs vers Malmö.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  },
  {
    code: 'VIE',
    city: 'Vienna',
    cityFr: 'Vienne',
    country: 'Austria',
    countryFr: 'Autriche',
    airportName: 'Vienna International Airport',
    airportNameFr: 'Aéroport international de Vienne-Schwechat',
    region: 'EUROPE',
    verifiedDate: '2026-12-02',
    aliases: ['vienna', 'vienne', 'wien', 'schwechat', 'vie'],
    terminals: [
      {
        id: 'vie-t3',
        slug: 'vienna-terminal-3',
        terminalName: 'Terminal 3 (Concourse F Schengen & Concourse G Non-Schengen)',
        terminalNameFr: 'Aérogare 3 (Hall F Schengen et Hall G Hors-Schengen)',
        layoutType: 'DUAL_WING',
        centerLat: 48.1103,
        centerLng: 16.5697,
        airsideNote: 'Two-level central concourse: Level 1 Gates F01–F37 (Schengen) sit directly below Level 3 Gates G01–G37 (Non-Schengen) past passport control.',
        airsideNoteFr: 'Aile superposée à deux niveaux : les portes F01–F37 (Schengen) sont situées sous les portes G01–G37 (Hors-Schengen).',
        securityCheckpointLabel: 'Terminal 3 Central Security Check',
        securityCheckpointLabelFr: 'Contrôle de sûreté central Aérogare 3',
        gateZones: [
          { id: 't3-plaza', label: 'T3 Central Airside Plaza', labelFr: 'Place centrale Aérogare 3', gateRange: 'Central', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 48.1112, lng: 16.5655 },
          { id: 'concourse-f', label: 'Level 1 Concourse F (Schengen)', labelFr: 'Niveau 1 Hall F (Schengen)', gateRange: 'F01–F37', xPercent: 52, yPercent: 32, widthPercent: 24, lat: 48.1103, lng: 16.5704 },
          { id: 'concourse-g', label: 'Level 3 Concourse G (Non-Schengen)', labelFr: 'Niveau 3 Hall G (Hors-Schengen)', gateRange: 'G01–G37', xPercent: 78, yPercent: 60, widthPercent: 22, lat: 48.1095, lng: 16.5742 }
        ],
        amenities: [
          {
            id: 'vie-w1', category: 'WATER', name: 'Drinking Water Fountain — Central Plaza & Concourses F/G', nameFr: 'Fontaine d’eau potable — Place centrale et Halls F/G',
            zoneId: 'concourse-f', zoneLabel: 'Near Gate F10 & Gate G10 restroom blocks', zoneLabelFr: 'Près des sanitaires portes F10 et G10',
            locationDescription: 'Free Vienna Alpine drinking water refill fountains airside.',
            locationDescriptionFr: 'Fontaines d’eau potable alpine de Vienne gratuites après la sûreté.',
            isColdFiltered: true, xPercent: 52, yPercent: 24
          },
          {
            id: 'vie-r1', category: 'RESTROOM', name: 'Accessible & Family Washrooms — F & G', nameFr: 'Toilettes accessibles et familiales — F et G',
            zoneId: 'concourse-g', zoneLabel: 'Central T3 Plaza, F12 & G12', zoneLabelFr: 'Place centrale T3, F12 et G12',
            locationDescription: 'Barrier-free toilets and baby changing cabins on both Schengen & Non-Schengen levels.',
            locationDescriptionFr: 'Toilettes sans obstacle et espaces soins bébé sur les deux niveaux.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 70
          },
          {
            id: 'vie-p1', category: 'POWER', name: 'Work Lounges & Schuko / USB Seating — F & G', nameFr: 'Espaces travail et prises UE / USB — F et G',
            zoneId: 'concourse-f', zoneLabel: 'Concourse F & G gate seating rows and work islands', zoneLabelFr: 'Rangées et îlots de travail F et G',
            locationDescription: '230V Type F Schuko sockets and USB ports built into benches and desks.',
            locationDescriptionFr: 'Prises 230 V type F Schuko et ports USB intégrés.',
            xPercent: 56, yPercent: 40
          },
          {
            id: 'vie-lg1', category: 'LOUNGE', name: 'Austrian Airlines Lounges (F & G) & Vienna Lounge', nameFr: 'Salons Austrian Airlines (F et G) et Vienna Lounge',
            zoneId: 't3-plaza', zoneLabel: 'Central T3 Level 2 (Austrian Schengen/Non-Schengen) & Terminal 2 Vienna Lounge', zoneLabelFr: 'Niveau 2 T3 (Austrian F/G) et Vienna Lounge',
            locationDescription: 'Austrian Senator & Business lounges in Concourse F & Concourse G plus the acclaimed Vienna Lounge.',
            locationDescriptionFr: 'Salons Austrian Airlines (zones F et G) et salon Vienna Lounge.',
            xPercent: 26, yPercent: 38
          },
          {
            id: 'vie-fc1', category: 'FOOD_COFFEE', name: 'Austrian Coffeehouse, Jamie’s Deli & Wolfgang Puck — T3', nameFr: 'Café viennois, Jamie’s Deli et restauration — T3',
            zoneId: 't3-plaza', zoneLabel: 'Central T3 Shopping & Food Hall', zoneLabelFr: 'Place centrale commerciale et restauration T3',
            locationDescription: 'Traditional Viennese coffee & strudel cafés, grab-and-go delis, and sit-down dining.',
            locationDescriptionFr: 'Cafés viennois traditionnels, pâtisseries et restauration rapide.',
            xPercent: 28, yPercent: 52
          },
          {
            id: 'vie-ph1', category: 'PHARMACY', name: 'Flughafen Apotheke — T3 / Public Hall', nameFr: 'Pharmacie Flughafen Apotheke — Hall public T3',
            zoneId: 't3-plaza', zoneLabel: 'T1/T3 Shopping Plaza (pre-security)', zoneLabelFr: 'Galerie publique entre T1 et T3',
            locationDescription: 'Licensed Austrian airport pharmacy open daily for OTC remedies and travel kits.',
            locationDescriptionFr: 'Pharmacie officielle ouverte tous les jours avant la sûreté.',
            xPercent: 18, yPercent: 40
          },
          {
            id: 'vie-nu1', category: 'NURSING', name: 'Baby Care & Nursing Rooms — Concourses F & G', nameFr: 'Salles soins bébé et allaitement — Halls F et G',
            zoneId: 'concourse-g', zoneLabel: 'Beside main washroom suites on Level 1 & Level 3', zoneLabelFr: 'À côté des toilettes niveaux 1 et 3',
            locationDescription: 'Quiet baby feeding and changing rooms in both concourses.',
            locationDescriptionFr: 'Cabines privées pour les soins et l’allaitement.',
            xPercent: 74, yPercent: 54
          },
          {
            id: 'vie-pr1', category: 'PRAYER', name: 'Multi-Faith Prayer Room — Level 1 / T3 Transit', nameFr: 'Salle de prière multiconfessionnelle — T3',
            zoneId: 't3-plaza', zoneLabel: 'Central T3 Transit & Arrival area (Christian/Islamic/Multi-faith)', zoneLabelFr: 'Zone correspondances T3 et niveau Arrivées',
            locationDescription: 'Separate multi-faith prayer and quiet meditation rooms.',
            locationDescriptionFr: 'Espaces calmes de prière multiconfessionnelle.',
            xPercent: 20, yPercent: 60
          },
          {
            id: 'vie-kp1', category: 'KIDS_PLAY', name: 'Family Fun Gate Playgrounds — Concourses F & G', nameFr: 'Espaces jeux Family Fun Gate — Halls F et G',
            zoneId: 'concourse-f', zoneLabel: 'Between Gates F09/F11 and Gates G10/G12', zoneLabelFr: 'Près des portes F09/F11 et G10/G12',
            locationDescription: 'Children’s indoor slides and playhouses on both Schengen & Non-Schengen levels.',
            locationDescriptionFr: 'Aires de jeux avec toboggans sur les deux niveaux.',
            xPercent: 48, yPercent: 36
          },
          {
            id: 'vie-sm1', category: 'SMOKING', name: 'Smoking Lounges — Terminal 3 Airside', nameFr: 'Cabines fumeurs ventilées — Aérogare 3',
            zoneId: 'concourse-g', zoneLabel: 'Near Gate F16 & Non-Schengen Gate G16', zoneLabelFr: 'Près des portes F16 et G16',
            locationDescription: 'Enclosed glass smoking lounges inside departure concourses.',
            locationDescriptionFr: 'Espaces fumeurs vitrés dans les ailes d’embarquement.',
            xPercent: 82, yPercent: 54
          },
          {
            id: 'vie-atm1', category: 'ATM_CURRENCY', name: 'Erste Bank ATMs & Interchange FX — T3', nameFr: 'Guichets Erste Bank et change Interchange — T3',
            zoneId: 't3-plaza', zoneLabel: 'Central T3 Plaza & Arrivals Hall', zoneLabelFr: 'Place centrale T3 et Arrivées',
            locationDescription: 'EUR ATMs and foreign currency exchange counters.',
            locationDescriptionFr: 'Distributeurs d’euros et comptoirs de change.',
            xPercent: 24, yPercent: 44
          },
          {
            id: 'vie-bag1', category: 'BAGGAGE', name: 'Gepäckaufbewahrung (Left Luggage) — T3 Check-in 3', nameFr: 'Consigne bagages — Enregistrement T3 / Arrivées',
            zoneId: 't3-plaza', zoneLabel: 'Terminal 3 / Terminal 1 connector near Arrivals', zoneLabelFr: 'Liaison T3 / T1 près des Arrivées',
            locationDescription: 'Attended baggage storage and oversize baggage claim.',
            locationDescriptionFr: 'Consigne bagages et livraison hors format.',
            xPercent: 14, yPercent: 46
          },
          {
            id: 'vie-ex1', category: 'EXITS_GROUND', name: 'CAT City Airport Train, ÖBB Railjet & S-Bahn S7 — VIE', nameFr: 'Train CAT, Railjet ÖBB et S-Bahn S7 — VIE',
            zoneId: 't3-plaza', zoneLabel: 'Subway rail station directly below T3 Arrivals', zoneLabelFr: 'Gare souterraine sous les Arrivées T3',
            locationDescription: '16-minute CAT train to Wien Mitte plus direct ÖBB Railjet trains to Vienna Hauptbahnhof & Salzburg.',
            locationDescriptionFr: 'Train CAT en 16 min vers Wien Mitte et trains ÖBB directs vers Vienne Gare centrale.',
            xPercent: 14, yPercent: 64
          }
        ]
      }
    ]
  }
];
