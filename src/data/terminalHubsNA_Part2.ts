import { RawHubInput } from './terminalHubsHelpers';

export const NORTH_AMERICA_HUBS_PART2: RawHubInput[] = [
  {
    code: 'LAX',
    city: 'Los Angeles',
    cityFr: 'Los Angeles',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Los Angeles International Airport',
    airportNameFr: 'Aéroport international de Los Angeles',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['los angeles', 'lax', 'tom bradley', 'tbit'],
    terminals: [
      {
        id: 'lax-tbit',
        slug: 'lax-tom-bradley-terminal',
        terminalName: 'Tom Bradley International Terminal (TBIT)',
        terminalNameFr: 'Aérogare internationale Tom Bradley (TBIT)',
        layoutType: 'SATELLITE',
        centerLat: 33.9434,
        centerLng: -118.4110,
        airsideNote: 'Great Hall + North/South Concourses (130–159) linked airside via tunnel to West Gates (201–225).',
        airsideNoteFr: 'Grand Hall (portes 130–159) relié par tunnel souterrain côté piste aux West Gates (201–225).',
        securityCheckpointLabel: 'TBIT Main TSA Security Screening',
        securityCheckpointLabelFr: 'Contrôle TSA principal TBIT',
        gateZones: [
          { id: 'tbit-great-hall', label: 'Great Hall (Gates 130–159)', labelFr: 'Grand Hall (Portes 130–159)', gateRange: '130–159', xPercent: 34, yPercent: 36, widthPercent: 28, lat: 33.9438, lng: -118.4090 },
          { id: 'tbit-south', label: 'South Concourse (148–159)', labelFr: 'Hall sud (148–159)', gateRange: '148–159', xPercent: 24, yPercent: 68, widthPercent: 24, lat: 33.9420, lng: -118.4092 },
          { id: 'west-gates', label: 'Midfield West Gates (201–225)', labelFr: 'Satellite West Gates (201–225)', gateRange: '201–225', xPercent: 78, yPercent: 54, widthPercent: 24, lat: 33.9433, lng: -118.4165 }
        ],
        amenities: [
          {
            id: 'lax-w1', category: 'WATER', name: 'Hydration Refill Station — Great Hall', nameFr: 'Station d’eau — Grand Hall',
            zoneId: 'tbit-great-hall', zoneLabel: 'Near Gate 134 & Great Hall North', zoneLabelFr: 'Près de la porte 134',
            locationDescription: 'Filtered bottle filler beside main concourse washrooms.',
            locationDescriptionFr: 'Fontaine d’eau filtrée près des toilettes du Grand Hall.',
            isColdFiltered: true, xPercent: 38, yPercent: 26,
            distancesFromZones: { 'tbit-great-hall': 55, 'tbit-south': 160, 'west-gates': 390 }
          },
          {
            id: 'lax-w2', category: 'WATER', name: 'Water Refill Station — West Gates', nameFr: 'Station d’eau — West Gates',
            zoneId: 'west-gates', zoneLabel: 'Central spine near Gate 210', zoneLabelFr: 'Allée centrale près porte 210',
            locationDescription: 'Touchless chilled hydration station in the West Gates satellite.',
            locationDescriptionFr: 'Fontaine sans contact dans le satellite West Gates.',
            isColdFiltered: true, xPercent: 78, yPercent: 40,
            distancesFromZones: { 'tbit-great-hall': 380, 'tbit-south': 440, 'west-gates': 50 }
          },
          {
            id: 'lax-r1', category: 'RESTROOM', name: 'Great Hall & Family Restrooms', nameFr: 'Toilettes familiales et ADA — Grand Hall',
            zoneId: 'tbit-great-hall', zoneLabel: 'Great Hall central corridor (near Gate 148)', zoneLabelFr: 'Couloir central du Grand Hall (porte 148)',
            locationDescription: 'ADA-accessible restrooms, family care room, and nursing suite.',
            locationDescriptionFr: 'Toilettes accessibles ADA, salle familiale et espace d’allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 32, yPercent: 48,
            distancesFromZones: { 'tbit-great-hall': 45, 'tbit-south': 115, 'west-gates': 375 }
          },
          {
            id: 'lax-r2', category: 'RESTROOM', name: 'West Gates Accessible Restrooms (209)', nameFr: 'Toilettes accessibles West Gates (209)',
            zoneId: 'west-gates', zoneLabel: 'Opposite Gate 209', zoneLabelFr: 'Face à la porte 209',
            locationDescription: 'All-gender/accessible stalls and baby changing suites.',
            locationDescriptionFr: 'Cabines accessibles et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 68,
            distancesFromZones: { 'tbit-great-hall': 395, 'tbit-south': 455, 'west-gates': 45 }
          },
          {
            id: 'lax-p1', category: 'POWER', name: 'Gate Charging Workbenches — TBIT & West Gates', nameFr: 'Comptoirs de recharge — TBIT',
            zoneId: 'tbit-south', zoneLabel: 'Gates 150–156 seating bays', zoneLabelFr: 'Zones d’attente portes 150–156',
            locationDescription: 'Power-integrated seats and laptop tables with 110V & USB.',
            locationDescriptionFr: 'Sièges et tables avec prises 110 V et ports USB.',
            xPercent: 24, yPercent: 74,
            distancesFromZones: { 'tbit-great-hall': 145, 'tbit-south': 35, 'west-gates': 420 }
          },
          {
            id: 'lax-lg1', category: 'LOUNGE', name: 'Star Alliance, Oneworld & Amex Centurion Lounges — TBIT', nameFr: 'Salons Star Alliance, Oneworld et Amex Centurion — TBIT',
            zoneId: 'tbit-great-hall', zoneLabel: 'Level 5 & Level 6 above Great Hall', zoneLabelFr: 'Niveaux 5 et 6 au-dessus du Grand Hall',
            locationDescription: 'Star Alliance Lounge (outdoor terrace), Oneworld Business/Qantas First, Air France, and Centurion Lounge.',
            locationDescriptionFr: 'Salons Star Alliance, Oneworld, Air France et Centurion au-dessus du Grand Hall.',
            xPercent: 26, yPercent: 30
          },
          {
            id: 'lax-fc1', category: 'FOOD_COFFEE', name: 'Great Hall Restaurants, Umami Burger & Coffee Bean', nameFr: 'Restaurants du Grand Hall et cafés — TBIT',
            zoneId: 'tbit-great-hall', zoneLabel: 'Central Great Hall dining plaza & West Gates 209', zoneLabelFr: 'Place centrale du Grand Hall et West Gates',
            locationDescription: 'Los Angeles sit-down dining, bakeries, and grab-and-go counters.',
            locationDescriptionFr: 'Restaurants californiens et cafés dans le Grand Hall et le satellite.',
            xPercent: 30, yPercent: 38
          },
          {
            id: 'lax-nu1', category: 'NURSING', name: 'LAX Nursing Rooms — Great Hall & West Gates', nameFr: 'Salles d’allaitement LAX — Grand Hall et West Gates',
            zoneId: 'west-gates', zoneLabel: 'Near Gate 148 & West Gates Gate 208', zoneLabelFr: 'Près de la porte 148 et porte 208',
            locationDescription: 'Dedicated private nursing rooms post-security.',
            locationDescriptionFr: 'Salles d’allaitement privées après sûreté.',
            xPercent: 74, yPercent: 52
          },
          {
            id: 'lax-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Rooms — TBIT & West Gates', nameFr: 'Aires intérieures pour animaux — TBIT et West Gates',
            zoneId: 'tbit-south', zoneLabel: 'Near Gate 146 & Gate 210', zoneLabelFr: 'Près des portes 146 et 210',
            locationDescription: 'Airside indoor relief stations for service and cabin animals.',
            locationDescriptionFr: 'Aires intérieures après sûreté pour animaux.',
            xPercent: 28, yPercent: 60
          },
          {
            id: 'lax-atm1', category: 'ATM_CURRENCY', name: 'ICE Currency Exchange & ATMs — Great Hall', nameFr: 'Bureau de change ICE et guichets — Grand Hall',
            zoneId: 'tbit-great-hall', zoneLabel: 'Great Hall North & Arrivals Hall', zoneLabelFr: 'Grand Hall Nord et arrivées',
            locationDescription: 'Foreign currency exchange counters and US bank ATMs.',
            locationDescriptionFr: 'Comptoirs de change et guichets bancaires.',
            xPercent: 20, yPercent: 38
          },
          {
            id: 'lax-ex1', category: 'EXITS_GROUND', name: 'LAX-it Shuttle & Arrivals Ground Transport', nameFr: 'Navette LAX-it et transport terrestre',
            zoneId: 'tbit-great-hall', zoneLabel: 'Lower Arrivals Curbside Level 1', zoneLabelFr: 'Niveau Arrivées 1',
            locationDescription: 'Free shuttle to LAX-it (Uber/Lyft/Taxi), FlyAway bus to Union Station, and Metro Connector shuttles.',
            locationDescriptionFr: 'Navette LAX-it (taxis/Uber/Lyft), bus FlyAway et navettes métro.',
            xPercent: 14, yPercent: 34
          }
        ]
      }
    ]
  },
  {
    code: 'SFO',
    city: 'San Francisco',
    cityFr: 'San Francisco',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'San Francisco International Airport',
    airportNameFr: 'Aéroport international de San Francisco',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['san francisco', 'sfo'],
    terminals: [
      {
        id: 'sfo-intl',
        slug: 'san-francisco-international-terminal',
        terminalName: 'International Terminal (Boarding Areas A & G)',
        terminalNameFr: 'Aérogare internationale (Zones A et G)',
        layoutType: 'DUAL_WING',
        centerLat: 37.6163,
        centerLng: -122.3905,
        airsideNote: 'Two airside boarding concourses (Boarding Area A & Boarding Area G) connected airside via the International Main Hall & T2/T3 walkways.',
        airsideNoteFr: 'Deux ailes d’embarquement (zones A et G) reliées côté piste par les passerelles du hall principal.',
        securityCheckpointLabel: 'International Security Checkpoints (A & G)',
        securityCheckpointLabelFr: 'Contrôles de sûreté internationaux (A et G)',
        gateZones: [
          { id: 'area-a', label: 'Boarding Area A (A1–A15)', labelFr: 'Zone d’embarquement A (A1–A15)', gateRange: 'A1–A15', xPercent: 24, yPercent: 48, widthPercent: 24, lat: 37.6143, lng: -122.3886 },
          { id: 'intl-connector', label: 'Main Hall Airside Connector', labelFr: 'Passerelle hall principal', gateRange: 'Connector', xPercent: 50, yPercent: 26, widthPercent: 22, lat: 37.6163, lng: -122.3905 },
          { id: 'area-g', label: 'Boarding Area G (G1–G14)', labelFr: 'Zone d’embarquement G (G1–G14)', gateRange: 'G1–G14', xPercent: 76, yPercent: 48, widthPercent: 24, lat: 37.6181, lng: -122.3914 }
        ],
        amenities: [
          {
            id: 'sfo-w1', category: 'WATER', name: 'Hydration Station — Boarding Area G (G3)', nameFr: 'Station d’eau — Zone G (G3)',
            zoneId: 'area-g', zoneLabel: 'Just past Security G near Gate G3', zoneLabelFr: 'Après le contrôle G près de la porte G3',
            locationDescription: 'SFO chilled filtered water bottle refill fountain.',
            locationDescriptionFr: 'Fontaine d’eau fraîche filtrée SFO pour gourdes.',
            isColdFiltered: true, xPercent: 72, yPercent: 36,
            distancesFromZones: { 'area-a': 280, 'intl-connector': 120, 'area-g': 45 }
          },
          {
            id: 'sfo-w2', category: 'WATER', name: 'Hydration Station — Boarding Area A (A4)', nameFr: 'Station d’eau — Zone A (A4)',
            zoneId: 'area-a', zoneLabel: 'Near Gate A4 corridor', zoneLabelFr: 'Près du couloir porte A4',
            locationDescription: 'Chilled bottle filler post-TSA screening in Boarding Area A.',
            locationDescriptionFr: 'Fontaine réfrigérée après le contrôle TSA en zone A.',
            isColdFiltered: true, xPercent: 26, yPercent: 36,
            distancesFromZones: { 'area-a': 45, 'intl-connector': 125, 'area-g': 285 }
          },
          {
            id: 'sfo-r1', category: 'RESTROOM', name: 'Accessible & Family Restrooms — Areas A & G', nameFr: 'Toilettes accessibles et familiales — Zones A et G',
            zoneId: 'area-a', zoneLabel: 'Near Gate A6 & Gate G6', zoneLabelFr: 'Près des portes A6 et G6',
            locationDescription: 'ADA restrooms, family care rooms, and sensory/nursing rooms.',
            locationDescriptionFr: 'Toilettes ADA, salles familiales et espaces d’allaitement.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 62,
            distancesFromZones: { 'area-a': 40, 'intl-connector': 155, 'area-g': 295 }
          },
          {
            id: 'sfo-r2', category: 'RESTROOM', name: 'Boarding Area G Restrooms — G7', nameFr: 'Toilettes Zone G — Porte G7',
            zoneId: 'area-g', zoneLabel: 'Near Gate G7 concourse spine', zoneLabelFr: 'Près de la porte G7',
            locationDescription: 'Accessible stalls and baby changing suite.',
            locationDescriptionFr: 'Cabines accessibles et espace à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 78, yPercent: 62,
            distancesFromZones: { 'area-a': 300, 'intl-connector': 155, 'area-g': 40 }
          },
          {
            id: 'sfo-p1', category: 'POWER', name: 'Workstations & Power Seating — A & G', nameFr: 'Bornes de recharge et bureaux — A et G',
            zoneId: 'area-g', zoneLabel: 'Gates G4–G10 seating lounge', zoneLabelFr: 'Salons d’embarquement G4–G10',
            locationDescription: 'Dedicated laptop counters with 110V AC outlets and USB charging.',
            locationDescriptionFr: 'Comptoirs portables avec prises 110 V et ports USB.',
            xPercent: 80, yPercent: 48,
            distancesFromZones: { 'area-a': 270, 'intl-connector': 135, 'area-g': 35 }
          },
          {
            id: 'sfo-lg1', category: 'LOUNGE', name: 'United Polaris Lounge (G), Air France, Virgin & British Airways Lounges', nameFr: 'Salons United Polaris (G), Air France, Virgin et British Airways',
            zoneId: 'area-g', zoneLabel: 'Near Gate G1 & Area A Level 4', zoneLabelFr: 'Près de G1 et niveau 4 de la zone A',
            locationDescription: 'Major international airline lounges across Boarding Areas G and A.',
            locationDescriptionFr: 'Grands salons internationaux dans les zones G et A.',
            xPercent: 68, yPercent: 34
          },
          {
            id: 'sfo-fc1', category: 'FOOD_COFFEE', name: 'Boudin Bakery, Mustards Grill & Peet’s Coffee', nameFr: 'Boudin Bakery, Mustards Grill et Peet’s Coffee',
            zoneId: 'area-a', zoneLabel: 'Boarding Areas A & G main plazas', zoneLabelFr: 'Places principales des zones A et G',
            locationDescription: 'Bay Area sourdough bakeries, dining, and coffee shops.',
            locationDescriptionFr: 'Boulangeries de San Francisco, restaurants et cafés.',
            xPercent: 28, yPercent: 48
          },
          {
            id: 'sfo-nu1', category: 'NURSING', name: 'SFO Nursery & Reflection Rooms — A & G', nameFr: 'Salles d’allaitement et détente SFO — A et G',
            zoneId: 'area-a', zoneLabel: 'Near Gate A3 & Gate G11', zoneLabelFr: 'Près des portes A3 et G11',
            locationDescription: 'Private SFO nursing rooms plus Berman Reflection Room pre-security.',
            locationDescriptionFr: 'Salles d’allaitement privées dans les deux ailes.',
            xPercent: 20, yPercent: 54
          },
          {
            id: 'sfo-pet1', category: 'PET_RELIEF', name: 'Indoor Animal Relief Rooms — Gate A9 & Gate G11', nameFr: 'Aires intérieures pour animaux — Portes A9 et G11',
            zoneId: 'area-g', zoneLabel: 'Near Gate G11 & Gate A9', zoneLabelFr: 'Près des portes G11 et A9',
            locationDescription: 'Post-security indoor pet relief areas in both international concourses.',
            locationDescriptionFr: 'Aires intérieures après sûreté dans les deux ailes.',
            xPercent: 82, yPercent: 60
          },
          {
            id: 'sfo-ex1', category: 'EXITS_GROUND', name: 'BART Rail Station & AirTrain — International Terminal', nameFr: 'Métro BART et AirTrain — Aérogare internationale',
            zoneId: 'intl-connector', zoneLabel: 'Main Hall Level 3 BART & AirTrain station', zoneLabelFr: 'Hall principal niveau 3 (BART et AirTrain)',
            locationDescription: 'Direct BART rapid transit into downtown San Francisco and AirTrain linking all terminals.',
            locationDescriptionFr: 'Métro direct BART vers le centre-ville et navette AirTrain.',
            xPercent: 50, yPercent: 18
          }
        ]
      }
    ]
  },
  {
    code: 'MIA',
    city: 'Miami',
    cityFr: 'Miami',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Miami International Airport',
    airportNameFr: 'Aéroport international de Miami',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['miami', 'mia', 'concourse d'],
    terminals: [
      {
        id: 'mia-nd',
        slug: 'miami-north-terminal-d',
        terminalName: 'North Terminal (Concourse D, Gates D1–D60)',
        terminalNameFr: 'Aérogare Nord (Hall D, Portes D1–D60)',
        layoutType: 'LINEAR',
        centerLat: 25.7985,
        centerLng: -80.2782,
        airsideNote: 'Mile-long linear concourse served by 4 elevated Skytrain stations (Stations 1–4).',
        airsideNoteFr: 'Long hall linéaire desservi par 4 stations du train aérien Skytrain (Stations 1 à 4).',
        securityCheckpointLabel: 'North Terminal TSA Checkpoints (D1–D4)',
        securityCheckpointLabelFr: 'Contrôles TSA Aérogare Nord (D1–D4)',
        gateZones: [
          { id: 'd-east', label: 'East Gates (D1–D19)', labelFr: 'Portes est (D1–D19)', gateRange: 'D1–D19', xPercent: 20, yPercent: 48, widthPercent: 22, lat: 25.7987, lng: -80.2724 },
          { id: 'd-mid', label: 'Mid Concourse (D20–D39)', labelFr: 'Milieu du hall (D20–D39)', gateRange: 'D20–D39', xPercent: 50, yPercent: 48, widthPercent: 24, lat: 25.7985, lng: -80.2782 },
          { id: 'd-west', label: 'West Gates (D40–D60)', labelFr: 'Portes ouest (D40–D60)', gateRange: 'D40–D60', xPercent: 80, yPercent: 48, widthPercent: 20, lat: 25.7983, lng: -80.2842 }
        ],
        amenities: [
          {
            id: 'mia-w1', category: 'WATER', name: 'Bottle Refill Station — Mid Concourse D25', nameFr: 'Station d’eau — Milieu du hall D25',
            zoneId: 'd-mid', zoneLabel: 'Near Gate D25 & Skytrain Station 2', zoneLabelFr: 'Près de la porte D25 et Skytrain 2',
            locationDescription: 'Chilled bottle filling station near central concourse restrooms.',
            locationDescriptionFr: 'Fontaine d’eau fraîche près des toilettes centrales.',
            isColdFiltered: true, xPercent: 50, yPercent: 32,
            distancesFromZones: { 'd-east': 220, 'd-mid': 45, 'd-west': 230 }
          },
          {
            id: 'mia-w2', category: 'WATER', name: 'Water Refill Station — West End D46', nameFr: 'Station d’eau — Ouest D46',
            zoneId: 'd-west', zoneLabel: 'Near Gate D46 corridor', zoneLabelFr: 'Près de la porte D46',
            locationDescription: 'Drinking fountain and bottle fill spout for regional/mainline gates.',
            locationDescriptionFr: 'Fontaine et bec de remplissage pour les portes ouest.',
            isColdFiltered: true, xPercent: 80, yPercent: 34,
            distancesFromZones: { 'd-east': 450, 'd-mid': 235, 'd-west': 45 }
          },
          {
            id: 'mia-r1', category: 'RESTROOM', name: 'East Restrooms & Family Care — D12', nameFr: 'Toilettes est et salle familiale — D12',
            zoneId: 'd-east', zoneLabel: 'Near Gate D12 holdroom', zoneLabelFr: 'Près de la porte D12',
            locationDescription: 'Accessible ADA restrooms and baby changing facilities.',
            locationDescriptionFr: 'Toilettes accessibles ADA et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62,
            distancesFromZones: { 'd-east': 40, 'd-mid': 210, 'd-west': 430 }
          },
          {
            id: 'mia-r2', category: 'RESTROOM', name: 'Mid-Concourse Family Restrooms — D30', nameFr: 'Toilettes familiales — D30',
            zoneId: 'd-mid', zoneLabel: 'Near Gate D30 Skytrain Station 3', zoneLabelFr: 'Près de la porte D30',
            locationDescription: 'Multi-stall ADA restrooms and private family changing room.',
            locationDescriptionFr: 'Toilettes accessibles ADA et salle familiale privée.',
            isAccessible: true, hasBabyChanging: true, xPercent: 54, yPercent: 62,
            distancesFromZones: { 'd-east': 235, 'd-mid': 40, 'd-west': 205 }
          },
          {
            id: 'mia-p1', category: 'POWER', name: 'Charging Counters & Seating — D21–D35', nameFr: 'Comptoirs de recharge — D21–D35',
            zoneId: 'd-mid', zoneLabel: 'Gate D26–D29 seating lounge', zoneLabelFr: 'Zone d’attente portes D26–D29',
            locationDescription: 'Power pedestals and counter seating with 110V AC & USB ports.',
            locationDescriptionFr: 'Colonnes et comptoirs équipés de prises 110 V et ports USB.',
            xPercent: 46, yPercent: 58,
            distancesFromZones: { 'd-east': 200, 'd-mid': 35, 'd-west': 220 }
          },
          {
            id: 'mia-lg1', category: 'LOUNGE', name: 'Amex Centurion Lounge & AA Admirals Club (D15 / D30)', nameFr: 'Salons Amex Centurion et AA Admirals Club (D15 / D30)',
            zoneId: 'd-mid', zoneLabel: 'Near Gate D12 (Centurion), D15 & D30 (AA)', zoneLabelFr: 'Près de D12, D15 et D30',
            locationDescription: 'American Express Centurion Lounge plus two American Airlines Admirals Clubs & Flagship Lounge.',
            locationDescriptionFr: 'Salons Amex Centurion, AA Admirals Clubs et Flagship Lounge.',
            xPercent: 58, yPercent: 34
          },
          {
            id: 'mia-fc1', category: 'FOOD_COFFEE', name: 'Versailles Café, La Carreta & Ku-Va — Concourse D', nameFr: 'Versailles Café, La Carreta et Ku-Va — Hall D',
            zoneId: 'd-east', zoneLabel: 'Near D14, D25 & D42 plazas', zoneLabelFr: 'Près des places D14, D25 et D42',
            locationDescription: 'Cuban coffee bars, Latin American dining, and airport food halls.',
            locationDescriptionFr: 'Cafés cubains, restauration latino-américaine et comptoirs.',
            xPercent: 28, yPercent: 36
          },
          {
            id: 'mia-nu1', category: 'NURSING', name: 'MIA Nursing Suites — Gates D14, D30 & D45', nameFr: 'Salles d’allaitement MIA — Portes D14, D30 et D45',
            zoneId: 'd-west', zoneLabel: 'Near Gate D45 & D14', zoneLabelFr: 'Près des portes D45 et D14',
            locationDescription: 'Private MIA-designated nursing suites across Concourse D.',
            locationDescriptionFr: 'Salles d’allaitement privées le long du hall D.',
            xPercent: 74, yPercent: 60
          },
          {
            id: 'mia-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Rooms — D15 & D34', nameFr: 'Aires intérieures pour animaux — D15 et D34',
            zoneId: 'd-east', zoneLabel: 'Across from Gate D15 & near D34', zoneLabelFr: 'Face à D15 et près de D34',
            locationDescription: 'Post-security indoor animal relief areas.',
            locationDescriptionFr: 'Espaces intérieurs après sûreté pour animaux.',
            xPercent: 26, yPercent: 60
          },
          {
            id: 'mia-ex1', category: 'EXITS_GROUND', name: 'MIA Mover to Miami Central Station (Metrorail / Tri-Rail)', nameFr: 'Navette MIA Mover vers Metrorail et Tri-Rail',
            zoneId: 'd-mid', zoneLabel: 'Level 3 Skyride bridge between Dolphin & Flamingo Garages', zoneLabelFr: 'Passerelle niveau 3 vers le MIA Mover',
            locationDescription: 'Free automated people mover connecting terminals to Miami Intermodal Center rail and rental cars.',
            locationDescriptionFr: 'Train gratuit reliant l’aérogare au centre intermodal (Metrorail, Tri-Rail).',
            xPercent: 14, yPercent: 28
          }
        ]
      }
    ]
  },
  // 5 NEW NORTH AMERICA BENCH HUBS
  {
    code: 'DEN',
    city: 'Denver',
    cityFr: 'Denver',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Denver International Airport',
    airportNameFr: 'Aéroport international de Denver',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['denver', 'den', 'concourse b'],
    terminals: [
      {
        id: 'den-concourse-b',
        slug: 'denver-concourse-b',
        terminalName: 'Concourse B (Gates B1–B95)',
        terminalNameFr: 'Hall B (Portes B1–B95)',
        layoutType: 'LINEAR',
        centerLat: 39.8594,
        centerLng: -104.6737,
        airsideNote: 'Midfield concourse connected underground via the Automated Guideway Transit System (AGTS) train to Jeppesen Terminal, Concourse A, and Concourse C.',
        airsideNoteFr: 'Hall central relié sous terre par le train automatique AGTS à l’aérogare Jeppesen et aux halls A et C.',
        securityCheckpointLabel: 'Jeppesen Terminal TSA Checkpoints (West & East)',
        securityCheckpointLabelFr: 'Contrôles TSA Aérogare Jeppesen (Ouest et Est)',
        gateZones: [
          { id: 'b-west', label: 'West Wing (B1–B29)', labelFr: 'Aile ouest (B1–B29)', gateRange: 'B1–B29', xPercent: 20, yPercent: 48, widthPercent: 22, lat: 39.8594, lng: -104.6795 },
          { id: 'b-center', label: 'Center Core (B30–B49)', labelFr: 'Cœur central (B30–B49)', gateRange: 'B30–B49', xPercent: 50, yPercent: 48, widthPercent: 24, lat: 39.8594, lng: -104.6737 },
          { id: 'b-east', label: 'East Wing (B50–B95)', labelFr: 'Aile est (B50–B95)', gateRange: 'B50–B95', xPercent: 80, yPercent: 48, widthPercent: 22, lat: 39.8594, lng: -104.6665 }
        ],
        amenities: [
          {
            id: 'den-w1', category: 'WATER', name: 'Bottle Refill Station — Center Core & Gate B36', nameFr: 'Station d’eau filtrée — Centre B36',
            zoneId: 'b-center', zoneLabel: 'Center Core near Gate B36 & restrooms', zoneLabelFr: 'Centre du hall B près porte B36',
            locationDescription: 'Touchless chilled water bottle fillers located adjacent to central and wing restroom clusters.',
            locationDescriptionFr: 'Fontaines sans contact d’eau fraîche près des sanitaires centraux.',
            isColdFiltered: true, xPercent: 50, yPercent: 34
          },
          {
            id: 'den-w2', category: 'WATER', name: 'Bottle Refill Station — East Extension B60', nameFr: 'Station d’eau — Extension est B60',
            zoneId: 'b-east', zoneLabel: 'Near Gate B60 restroom block', zoneLabelFr: 'Près des toilettes porte B60',
            locationDescription: 'Filtered hydration fountain in the expanded East B concourse.',
            locationDescriptionFr: 'Fontaine d’eau filtrée dans l’extension est du hall B.',
            isColdFiltered: true, xPercent: 78, yPercent: 34
          },
          {
            id: 'den-r1', category: 'RESTROOM', name: 'ADA & Family Restrooms — West & Center Core', nameFr: 'Toilettes accessibles et familiales — Ouest et Centre',
            zoneId: 'b-west', zoneLabel: 'Near Gate B22 corridor', zoneLabelFr: 'Près du couloir porte B22',
            locationDescription: 'Accessible ADA stalls, adult/baby changing, and companion care rooms.',
            locationDescriptionFr: 'Cabines accessibles ADA et salles familiales à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62
          },
          {
            id: 'den-r2', category: 'RESTROOM', name: 'East Wing Restrooms — B58', nameFr: 'Toilettes aile est — B58',
            zoneId: 'b-east', zoneLabel: 'Near Gate B58 holdroom', zoneLabelFr: 'Près de la porte B58',
            locationDescription: 'Renovated ADA restrooms with baby changing facilities.',
            locationDescriptionFr: 'Toilettes rénovées accessibles avec tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 62
          },
          {
            id: 'den-p1', category: 'POWER', name: 'Work Desks & 110V / USB Seating — B20–B80', nameFr: 'Comptoirs de travail et prises — B20–B80',
            zoneId: 'b-center', zoneLabel: 'Center Core mezzanine & gate lounges', zoneLabelFr: 'Mezzanine centrale et zones d’embarquement',
            locationDescription: 'Under-seat 110V outlets, USB ports, and laptop high-top counters.',
            locationDescriptionFr: 'Prises 110 V sous les sièges, ports USB et comptoirs portables.',
            xPercent: 54, yPercent: 60
          },
          {
            id: 'den-lg1', category: 'LOUNGE', name: 'United Club West (B32) & United Club East (B44)', nameFr: 'Salons United Club Ouest (B32) et Est (B44)',
            zoneId: 'b-center', zoneLabel: 'Above Gates B32 & B44 on Mezzanine Level', zoneLabelFr: 'Mezzanine au-dessus de B32 et B44',
            locationDescription: 'Two multi-level United Clubs serving Concourse B departures.',
            locationDescriptionFr: 'Deux grands salons United Club sur mezzanine.',
            xPercent: 46, yPercent: 34
          },
          {
            id: 'den-fc1', category: 'FOOD_COFFEE', name: 'Root Down, Elway’s & Snooze — Concourse B', nameFr: 'Root Down, Elway’s et Snooze — Hall B',
            zoneId: 'b-center', zoneLabel: 'Center Core food court & mezzanine', zoneLabelFr: 'Aire de restauration du cœur central',
            locationDescription: 'Colorado sit-down dining, coffee bars, and grab-and-go counters.',
            locationDescriptionFr: 'Restaurants du Colorado, cafés et comptoirs rapides.',
            xPercent: 44, yPercent: 56
          },
          {
            id: 'den-ph1', category: 'PHARMACY', name: 'Hudson / Travel Essentials — Center Core B', nameFr: 'Produits de pharmacie Hudson — Centre B',
            zoneId: 'b-center', zoneLabel: 'Center Core near Train escalators', zoneLabelFr: 'Près des escalators centraux du train',
            locationDescription: 'Over-the-counter travel medicine, hydration supplies, and toiletries.',
            locationDescriptionFr: 'Médicaments sans ordonnance et trousses de voyage.',
            xPercent: 58, yPercent: 36
          },
          {
            id: 'den-nu1', category: 'NURSING', name: 'DEN Nursing Rooms — Center Core & Gate B56', nameFr: 'Salles d’allaitement DEN — Centre et Porte B56',
            zoneId: 'b-east', zoneLabel: 'Near Gate B56 & Center Core', zoneLabelFr: 'Près de B56 et du cœur central',
            locationDescription: 'Private lockable nursing rooms with sink and seating.',
            locationDescriptionFr: 'Salles d’allaitement privées avec lavabo.',
            xPercent: 72, yPercent: 60
          },
          {
            id: 'den-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Room — Near Gate B80', nameFr: 'Aire intérieure pour animaux — Près porte B80',
            zoneId: 'b-east', zoneLabel: 'East end near Gate B80 / B62', zoneLabelFr: 'Extrémité est près de B80',
            locationDescription: 'Post-security indoor animal relief station with sink and turf.',
            locationDescriptionFr: 'Espace intérieur après sûreté pour animaux.',
            xPercent: 86, yPercent: 40
          },
          {
            id: 'den-ex1', category: 'EXITS_GROUND', name: 'AGTS Train to Jeppesen Terminal & RTD A-Line Rail', nameFr: 'Train AGTS vers Jeppesen et train RTD A-Line',
            zoneId: 'b-center', zoneLabel: 'Center Core escalators down to AGTS platform', zoneLabelFr: 'Escalators centraux vers le quai AGTS',
            locationDescription: 'Underground train to baggage claim & RTD A-Line commuter rail to Denver Union Station.',
            locationDescriptionFr: 'Train souterrain vers les bagages et ligne ferroviaire A-Line vers le centre-ville.',
            xPercent: 50, yPercent: 48
          }
        ]
      }
    ]
  },
  {
    code: 'SEA',
    city: 'Seattle',
    cityFr: 'Seattle',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Seattle-Tacoma International Airport',
    airportNameFr: 'Aéroport international de Seattle-Tacoma',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['seattle', 'tacoma', 'sea-tac', 'seatac', 'sea'],
    terminals: [
      {
        id: 'sea-main',
        slug: 'seattle-tacoma-main-terminal',
        terminalName: 'Main Terminal (Central Terminal, Concourses A–D & Satellites N/S)',
        terminalNameFr: 'Aérogare principale (Hall central, Halls A–D et Satellites N/S)',
        layoutType: 'Y_HUB',
        centerLat: 47.4452,
        centerLng: -122.3016,
        airsideNote: 'All concourses A, B, C, D and N/S Satellites are connected post-security; underground SEA Underground trains reach North (N) and South (S) Satellites.',
        airsideNoteFr: 'Tous les halls A–D et satellites N/S sont reliés après sûreté via le train souterrain SEA Underground.',
        securityCheckpointLabel: 'TSA Checkpoints 1–5 (Main Terminal Level 3)',
        securityCheckpointLabelFr: 'Contrôles TSA 1 à 5 (Niveau 3)',
        gateZones: [
          { id: 'central-a', label: 'Central Terminal & Concourse A', labelFr: 'Hall central et Hall A', gateRange: 'A1–A14', xPercent: 24, yPercent: 52, widthPercent: 24, lat: 47.4418, lng: -122.3005 },
          { id: 'concourses-bc', label: 'Central Terminal & Concourses B/C/D', labelFr: 'Hall central et Halls B/C/D', gateRange: 'B1–D26', xPercent: 50, yPercent: 34, widthPercent: 24, lat: 47.4452, lng: -122.3016 },
          { id: 'satellites-ns', label: 'North & South Satellites (N / S Gates)', labelFr: 'Satellites Nord et Sud (N / S)', gateRange: 'N1–S16', xPercent: 78, yPercent: 52, widthPercent: 24, lat: 47.4494, lng: -122.3030 }
        ],
        amenities: [
          {
            id: 'sea-w1', category: 'WATER', name: 'Bottle Refill Station — Central Terminal & Concourse A', nameFr: 'Station d’eau filtrée — Hall central et Hall A',
            zoneId: 'concourses-bc', zoneLabel: 'Central Terminal mezzanine & Gate C3', zoneLabelFr: 'Hall central et près porte C3',
            locationDescription: 'SEA filtered drinking water bottle refill fountains past all checkpoints.',
            locationDescriptionFr: 'Fontaines d’eau fraîche filtrée après les contrôles de sûreté.',
            isColdFiltered: true, xPercent: 50, yPercent: 26
          },
          {
            id: 'sea-w2', category: 'WATER', name: 'Hydration Station — N & S Satellites', nameFr: 'Station d’eau — Satellites N et S',
            zoneId: 'satellites-ns', zoneLabel: 'Near Gate N10 & Gate S9', zoneLabelFr: 'Près des portes N10 et S9',
            locationDescription: 'Touchless chilled bottle filler beside satellite restrooms.',
            locationDescriptionFr: 'Fontaine sans contact près des toilettes des satellites.',
            isColdFiltered: true, xPercent: 78, yPercent: 38
          },
          {
            id: 'sea-r1', category: 'RESTROOM', name: 'Accessible & All-Gender Restrooms — Central & A–D', nameFr: 'Toilettes accessibles et familiales — Central et A–D',
            zoneId: 'central-a', zoneLabel: 'Near Gate A5 & Central Terminal', zoneLabelFr: 'Près de la porte A5 et du hall central',
            locationDescription: 'ADA-accessible stalls, adult changing tables, and family care rooms.',
            locationDescriptionFr: 'Cabines accessibles ADA et salles familiales à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 24, yPercent: 64
          },
          {
            id: 'sea-p1', category: 'POWER', name: 'Window Workstations & Power Benches — Central & N Gates', nameFr: 'Bureaux vue pistes et prises — Central et N',
            zoneId: 'concourses-bc', zoneLabel: 'Central Terminal glass wall & Gate N1–N20', zoneLabelFr: 'Verrière centrale et portes N1–N20',
            locationDescription: '110V outlets and USB ports built along apron-facing lounges.',
            locationDescriptionFr: 'Prises 110 V et ports USB face aux pistes.',
            xPercent: 54, yPercent: 42
          },
          {
            id: 'sea-lg1', category: 'LOUNGE', name: 'Alaska Lounge (N/D/C), Delta Sky Club & Centurion Lounge', nameFr: 'Salons Alaska Lounge, Delta Sky Club et Centurion',
            zoneId: 'central-a', zoneLabel: 'Central Terminal (Centurion), Concourse A (Delta) & North Satellite (Alaska)', zoneLabelFr: 'Hall central, Hall A et Satellite Nord',
            locationDescription: 'Flagship Alaska Lounge at N Gates, Delta Sky Club at A1, and Amex Centurion Lounge in Central Terminal.',
            locationDescriptionFr: 'Salons phares Alaska Lounge (N), Delta Sky Club (A) et Centurion.',
            xPercent: 30, yPercent: 40
          },
          {
            id: 'sea-fc1', category: 'FOOD_COFFEE', name: 'Beecher’s Handmade Cheese, Floret & Starbucks Reserve', nameFr: 'Beecher’s Cheese, Floret et Starbucks Reserve',
            zoneId: 'concourses-bc', zoneLabel: 'Central Terminal dining pavilion', zoneLabelFr: 'Pavillon gastronomique central',
            locationDescription: 'Pacific Northwest seafood, local bakeries, and Seattle coffee roasters.',
            locationDescriptionFr: 'Spécialités du Nord-Ouest pacifique et cafés de Seattle.',
            xPercent: 44, yPercent: 30
          },
          {
            id: 'sea-nu1', category: 'NURSING', name: 'SEA Nursing Rooms — Concourses A, C & N Satellite', nameFr: 'Salles d’allaitement SEA — A, C et Satellite N',
            zoneId: 'concourses-bc', zoneLabel: 'Near Central Terminal, Gate C3 & Gate N14', zoneLabelFr: 'Hall central, porte C3 et N14',
            locationDescription: 'Dedicated Mother’s Rooms with comfortable seating and sinks.',
            locationDescriptionFr: 'Salles d’allaitement équipées dans les halls et satellites.',
            xPercent: 56, yPercent: 30
          },
          {
            id: 'sea-kp1', category: 'KIDS_PLAY', name: 'Children’s Play Area — Near Concourse A / Central', nameFr: 'Aire de jeux pour enfants — Près du hall A',
            zoneId: 'central-a', zoneLabel: 'Entrance to Concourse A near Central Terminal', zoneLabelFr: 'Entrée du hall A près du hall central',
            locationDescription: 'Padded aviation-themed play area for families.',
            locationDescriptionFr: 'Aire de jeux sécurisée pour enfants.',
            xPercent: 20, yPercent: 44
          },
          {
            id: 'sea-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Rooms — Central, D & S Satellite', nameFr: 'Aires intérieures pour animaux — Central, D et S',
            zoneId: 'satellites-ns', zoneLabel: 'Across from Central Terminal & Gate S9 / D', zoneLabelFr: 'Hall central et satellites S / D',
            locationDescription: 'Post-security indoor animal relief areas.',
            locationDescriptionFr: 'Aires intérieures après sûreté pour animaux.',
            xPercent: 80, yPercent: 62
          },
          {
            id: 'sea-ex1', category: 'EXITS_GROUND', name: 'Link Light Rail Station & Rideshare Garage', nameFr: 'Station Link Light Rail et transport terrestre',
            zoneId: 'concourses-bc', zoneLabel: 'Level 4 Parking Skybridge north of Terminal', zoneLabelFr: 'Passerelle niveau 4 vers la station Link',
            locationDescription: 'Direct Sound Transit Link Light Rail to downtown Seattle plus rideshare plaza on Level 3 of garage.',
            locationDescriptionFr: 'Train léger Link vers le centre-ville de Seattle et zone covoiturage.',
            xPercent: 46, yPercent: 20
          }
        ]
      }
    ]
  },
  {
    code: 'EWR',
    city: 'Newark',
    cityFr: 'Newark',
    country: 'United States',
    countryFr: 'États-Unis',
    airportName: 'Newark Liberty International Airport',
    airportNameFr: 'Aéroport international Liberty de Newark',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['newark', 'ewr', 'liberty', 'new york newark'],
    terminals: [
      {
        id: 'ewr-tc',
        slug: 'newark-terminal-c',
        terminalName: 'Terminal C (Concourses C1, C2 & C3)',
        terminalNameFr: 'Aérogare C (Ailes C1, C2 et C3)',
        layoutType: 'Y_HUB',
        centerLat: 40.6956,
        centerLng: -74.1782,
        airsideNote: 'United Airlines’ primary East Coast hub; all three concourses (C1, C2, C3) are interconnected post-security via the central retail promenade.',
        airsideNoteFr: 'Principal carrefour United sur la côte Est; les trois ailes (C1, C2, C3) communiquent après sûreté.',
        securityCheckpointLabel: 'Terminal C Main TSA & Clear Checkpoints',
        securityCheckpointLabelFr: 'Contrôles TSA principaux Aérogare C',
        gateZones: [
          { id: 'concourse-c1', label: 'Concourse C1 (C70–C99)', labelFr: 'Aile C1 (C70–C99)', gateRange: 'C70–C99', xPercent: 22, yPercent: 50, widthPercent: 22, lat: 40.6944, lng: -74.1798 },
          { id: 'concourse-c2', label: 'Concourse C2 Central (C101–C115)', labelFr: 'Aile centrale C2 (C101–C115)', gateRange: 'C101–C115', xPercent: 50, yPercent: 32, widthPercent: 24, lat: 40.6956, lng: -74.1782 },
          { id: 'concourse-c3', label: 'Concourse C3 (C120–C139)', labelFr: 'Aile C3 (C120–C139)', gateRange: 'C120–C139', xPercent: 78, yPercent: 50, widthPercent: 22, lat: 40.6970, lng: -74.1764 }
        ],
        amenities: [
          {
            id: 'ewr-w1', category: 'WATER', name: 'Bottle Refill Station — Central C2 & Concourse C3', nameFr: 'Station d’eau filtrée — Centre C2 et C3',
            zoneId: 'concourse-c2', zoneLabel: 'Near Gate C102 & C124 restroom corridors', zoneLabelFr: 'Près des portes C102 et C124',
            locationDescription: 'Touchless chilled bottle fillers post-TSA screening.',
            locationDescriptionFr: 'Fontaines sans contact d’eau fraîche après la sûreté.',
            isColdFiltered: true, xPercent: 50, yPercent: 26
          },
          {
            id: 'ewr-r1', category: 'RESTROOM', name: 'Accessible & Family Restrooms — C1, C2 & C3', nameFr: 'Toilettes accessibles et familiales — C1, C2 et C3',
            zoneId: 'concourse-c1', zoneLabel: 'Near Gate C84 & Gate C125', zoneLabelFr: 'Près des portes C84 et C125',
            locationDescription: 'ADA-accessible toilets and baby changing suites.',
            locationDescriptionFr: 'Toilettes accessibles ADA et salles à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 62
          },
          {
            id: 'ewr-p1', category: 'POWER', name: 'Tablets & 110V / USB Work Desks — C1–C3', nameFr: 'Comptoirs prises 110 V / USB — C1–C3',
            zoneId: 'concourse-c3', zoneLabel: 'Gates C120–C135 boarding bays', zoneLabelFr: 'Zones d’embarquement C120–C135',
            locationDescription: 'OTG gate seating bays with 110V AC outlets and USB ports.',
            locationDescriptionFr: 'Tables et sièges équipés de prises 110 V et ports USB.',
            xPercent: 78, yPercent: 60
          },
          {
            id: 'ewr-lg1', category: 'LOUNGE', name: 'United Polaris Lounge (C102) & United Clubs (C74 / C123)', nameFr: 'Salons United Polaris (C102) et United Club (C74 / C123)',
            zoneId: 'concourse-c2', zoneLabel: 'Gates C102, C74 & C123', zoneLabelFr: 'Portes C102, C74 et C123',
            locationDescription: 'International United Polaris Lounge near C102 plus major United Clubs in C1 and C3.',
            locationDescriptionFr: 'Salon international United Polaris (C102) et salons United Club (C1 et C3).',
            xPercent: 46, yPercent: 34
          },
          {
            id: 'ewr-fc1', category: 'FOOD_COFFEE', name: 'Classified, Saison & OTG Dining — Terminal C', nameFr: 'Saison, bistros et cafés OTG — Aérogare C',
            zoneId: 'concourse-c2', zoneLabel: 'Central promenade & C1/C3 concourses', zoneLabelFr: 'Promenade centrale et ailes C1/C3',
            locationDescription: 'Bistros, bars, and espresso counters across all three concourses.',
            locationDescriptionFr: 'Bistros et cafés dans les trois ailes.',
            xPercent: 56, yPercent: 36
          },
          {
            id: 'ewr-nu1', category: 'NURSING', name: 'Mamava Nursing Pods — C93 & C120', nameFr: 'Cabines d’allaitement Mamava — C93 et C120',
            zoneId: 'concourse-c3', zoneLabel: 'Near Gate C120 & Gate C93', zoneLabelFr: 'Près des portes C120 et C93',
            locationDescription: 'Private breastfeeding pods with power outlet.',
            locationDescriptionFr: 'Cabines privées pour l’allaitement.',
            xPercent: 74, yPercent: 42
          },
          {
            id: 'ewr-pet1', category: 'PET_RELIEF', name: 'Indoor Pet Relief Room — Near Gate C109', nameFr: 'Aire intérieure pour animaux — Porte C109',
            zoneId: 'concourse-c2', zoneLabel: 'Concourse C2 near Gate C109', zoneLabelFr: 'Aile C2 près de la porte C109',
            locationDescription: 'Airside indoor relief station.',
            locationDescriptionFr: 'Installation intérieure après sûreté.',
            xPercent: 54, yPercent: 42
          },
          {
            id: 'ewr-ex1', category: 'EXITS_GROUND', name: 'AirTrain Newark & NJ Transit Rail Link', nameFr: 'AirTrain Newark et trains NJ Transit',
            zoneId: 'concourse-c2', zoneLabel: 'Upper Concourse Level AirTrain Station', zoneLabelFr: 'Niveau supérieur vers la station AirTrain',
            locationDescription: 'AirTrain connecting Terminal C to Newark Airport Rail Station (NJ Transit/Amtrak to NYC Penn).',
            locationDescriptionFr: 'Navette AirTrain vers la gare ferroviaire NJ Transit/Amtrak pour New York.',
            xPercent: 48, yPercent: 20
          }
        ]
      }
    ]
  },
  {
    code: 'YUL',
    city: 'Montréal',
    cityFr: 'Montréal',
    country: 'Canada',
    countryFr: 'Canada',
    airportName: 'Montréal–Trudeau International Airport',
    airportNameFr: 'Aéroport international Montréal-Trudeau',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['montreal', 'montréal', 'trudeau', 'dorval', 'yul'],
    terminals: [
      {
        id: 'yul-intl',
        slug: 'montreal-trudeau-terminal',
        terminalName: 'Main Terminal (Domestic, International 50–68 & US 72–89)',
        terminalNameFr: 'Aérogare principale (National, International 50–68 et É.-U. 72–89)',
        layoutType: 'Y_HUB',
        centerLat: 45.4682,
        centerLng: -73.7440,
        airsideNote: 'Single terminal divided into Domestic (1–34), International (50–68 past border control), and US Transborder (72–89 past US Preclearance).',
        airsideNoteFr: 'Aérogare unique divisée en zones Nationale (1–34), Internationale (50–68) et Transfrontalière É.-U. (72–89 après prédédouanement).',
        securityCheckpointLabel: 'Central Security & US Preclearance Checkpoints',
        securityCheckpointLabelFr: 'Contrôles de sûreté centraux et prédédouanement É.-U.',
        gateZones: [
          { id: 'yul-dom', label: 'Domestic Wing (Gates 1–34)', labelFr: 'Aile nationale (Portes 1–34)', gateRange: '1–34', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 45.4694, lng: -73.7458 },
          { id: 'yul-intl', label: 'International Wing (Gates 50–68)', labelFr: 'Aile internationale (Portes 50–68)', gateRange: '50–68', xPercent: 50, yPercent: 32, widthPercent: 24, lat: 45.4682, lng: -73.7440 },
          { id: 'yul-usa', label: 'US Transborder Wing (Gates 72–89)', labelFr: 'Aile Transfrontalière É.-U. (72–89)', gateRange: '72–89', xPercent: 78, yPercent: 52, widthPercent: 22, lat: 45.4662, lng: -73.7422 }
        ],
        amenities: [
          {
            id: 'yul-w1', category: 'WATER', name: 'Stations de remplissage d’eau — Zones 1–68 et 72–89', nameFr: 'Stations d’eau filtrée — Toutes les ailes',
            zoneId: 'yul-intl', zoneLabel: 'Near Gate 53, Gate 12 & Gate 76', zoneLabelFr: 'Près des portes 53, 12 et 76',
            locationDescription: 'Chilled filtered water refill fountains located next to washroom blocks in every concourse.',
            locationDescriptionFr: 'Fontaines d’eau fraîche filtrée près des blocs sanitaires de chaque aile.',
            isColdFiltered: true, xPercent: 50, yPercent: 26
          },
          {
            id: 'yul-r1', category: 'RESTROOM', name: 'Toilettes accessibles et familiales — 15, 55 et 78', nameFr: 'Toilettes accessibles et familiales — 15, 55 et 78',
            zoneId: 'yul-dom', zoneLabel: 'Near Gate 15 & International Gate 55', zoneLabelFr: 'Près des portes 15 et 55',
            locationDescription: 'PRM-accessible stalls, changing tables, and family care rooms.',
            locationDescriptionFr: 'Cabines accessibles PMR et salles familiales à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 22, yPercent: 60
          },
          {
            id: 'yul-p1', category: 'POWER', name: 'Espaces de travail prises 110 V / USB — Portes 50–68', nameFr: 'Comptoirs de recharge 110 V / USB — Portes 50–68',
            zoneId: 'yul-usa', zoneLabel: 'International Plaza & Transborder Gates 72–85', zoneLabelFr: 'Place internationale et portes 72–85',
            locationDescription: 'Benches and counter tables with North American 110V outlets and USB ports.',
            locationDescriptionFr: 'Banquettes et comptoirs avec prises 110 V et ports USB.',
            xPercent: 78, yPercent: 62
          },
          {
            id: 'yul-lg1', category: 'LOUNGE', name: 'Salons Feuille d’érable Air Canada, Banque Nationale et Air France', nameFr: 'Salons Feuille d’érable Air Canada, Banque Nationale et Air France',
            zoneId: 'yul-intl', zoneLabel: 'International Gate 52, Domestic Gate 1 & US Gate 73', zoneLabelFr: 'International porte 52, National porte 1, É.-U. porte 73',
            locationDescription: 'Air Canada Maple Leaf Lounges in all three wings plus National Bank Lounge and Air France/KLM Lounge.',
            locationDescriptionFr: 'Salons Feuille d’érable dans les trois ailes, salon Banque Nationale et salon Air France/KLM.',
            xPercent: 46, yPercent: 34
          },
          {
            id: 'yul-fc1', category: 'FOOD_COFFEE', name: 'Auberge Saint-Gabriel, Montréal Bagels & Tim Hortons', nameFr: 'Auberge Saint-Gabriel, Bagels de Montréal et Tim Hortons',
            zoneId: 'yul-intl', zoneLabel: 'International Plaza near Gate 53', zoneLabelFr: 'Place internationale près porte 53',
            locationDescription: 'Montréal dining, smoked meat, bagels, and coffee bars.',
            locationDescriptionFr: 'Restauration montréalaise, bagels et cafés.',
            xPercent: 56, yPercent: 36
          },
          {
            id: 'yul-ph1', category: 'PHARMACY', name: 'Pharmaprix / Relay Travel Pharmacy — YUL', nameFr: 'Pharmaprix / Relay — Pharmacie de voyage YUL',
            zoneId: 'yul-dom', zoneLabel: 'Post-security Domestic & International plazas', zoneLabelFr: 'Places après sûreté nationale et internationale',
            locationDescription: 'Over-the-counter medications and travel toiletries.',
            locationDescriptionFr: 'Médicaments en vente libre et articles de toilette.',
            xPercent: 26, yPercent: 40
          },
          {
            id: 'yul-nu1', category: 'NURSING', name: 'Salles d’allaitement YUL — Toutes les ailes', nameFr: 'Espaces d’allaitement YUL — Toutes les ailes',
            zoneId: 'yul-intl', zoneLabel: 'Near Gate 55, Gate 15 & Gate 78', zoneLabelFr: 'Près des portes 55, 15 et 78',
            locationDescription: 'Dedicated quiet nursing rooms inside all three concourses.',
            locationDescriptionFr: 'Salles d’allaitement calmes dans chaque aile.',
            xPercent: 54, yPercent: 44
          },
          {
            id: 'yul-pr1', category: 'PRAYER', name: 'Salle de recueillement et prière — Niveau Départs', nameFr: 'Salle de recueillement et de prière multiconfessionnelle',
            zoneId: 'yul-dom', zoneLabel: 'International & Domestic connecting corridor', zoneLabelFr: 'Couloir de liaison National / International',
            locationDescription: 'Quiet multi-faith meditation and prayer space.',
            locationDescriptionFr: 'Lieu calme de prière et de recueillement.',
            xPercent: 18, yPercent: 36
          },
          {
            id: 'yul-pet1', category: 'PET_RELIEF', name: 'Aires intérieures pour animaux — International et National', nameFr: 'Aires intérieures pour animaux — International et National',
            zoneId: 'yul-usa', zoneLabel: 'Near Gate 53 & Transborder Gate 77', zoneLabelFr: 'Près des portes 53 et 77',
            locationDescription: 'Airside indoor pet relief rooms.',
            locationDescriptionFr: 'Salles intérieures après sûreté pour animaux.',
            xPercent: 74, yPercent: 42
          },
          {
            id: 'yul-ex1', category: 'EXITS_GROUND', name: 'Bus 747 Express & Taxis / Arrivées YUL', nameFr: 'Autobus 747 Express STM et taxis',
            zoneId: 'yul-dom', zoneLabel: 'Arrivals Level Door 28 (747 Express) & Taxis', zoneLabelFr: 'Niveau Arrivées porte 28 (747 Express)',
            locationDescription: '24/7 747 Express bus to Lionel-Groulx / Berri-UQAM metro and downtown Montréal.',
            locationDescriptionFr: 'Navette 747 Express 24 h/24 vers le métro et le centre-ville de Montréal.',
            xPercent: 14, yPercent: 48
          }
        ]
      }
    ]
  },
  {
    code: 'MEX',
    city: 'Mexico City',
    cityFr: 'Mexico',
    country: 'Mexico',
    countryFr: 'Mexique',
    airportName: 'Mexico City Benito Juárez International Airport',
    airportNameFr: 'Aéroport international Benito-Juárez de Mexico',
    region: 'NORTH_AMERICA',
    verifiedDate: '2026-12-02',
    aliases: ['mexico city', 'mexico', 'mex', 'benito juarez', 'aicm'],
    terminals: [
      {
        id: 'mex-t1',
        slug: 'mexico-city-terminal-1',
        terminalName: 'Terminal 1 (Domestic A–C & International F1–F36)',
        terminalNameFr: 'Aérogare 1 (National A–C et International F1–F36)',
        layoutType: 'LINEAR',
        centerLat: 19.4363,
        centerLng: -99.0719,
        airsideNote: 'Long linear complex split into Domestic wings (Gates 1–18) and International concourse (Gates 19–36 / F); Aerotrén connects landside to Terminal 2.',
        airsideNoteFr: 'Long bâtiment linéaire divisé en ailes nationales (portes 1–18) et internationales (19–36 / F); l’Aerotrén relie l’aérogare 2.',
        securityCheckpointLabel: 'Terminal 1 Security Filters (Domestic B/C & Intl F)',
        securityCheckpointLabelFr: 'Contrôles de sûreté Aérogare 1 (B/C et Intl F)',
        gateZones: [
          { id: 't1-dom', label: 'Domestic Concourse (Gates 1–18)', labelFr: 'Hall national (Portes 1–18)', gateRange: '1–18', xPercent: 22, yPercent: 48, widthPercent: 22, lat: 19.4368, lng: -99.0762 },
          { id: 't1-central', label: 'Central Hall & Mezzanine', labelFr: 'Hall central et mezzanine', gateRange: 'Hall', xPercent: 50, yPercent: 48, widthPercent: 22, lat: 19.4363, lng: -99.0719 },
          { id: 't1-intl', label: 'International Gates (19–36)', labelFr: 'Portes internationales (19–36)', gateRange: '19–36', xPercent: 78, yPercent: 48, widthPercent: 22, lat: 19.4357, lng: -99.0672 }
        ],
        amenities: [
          {
            id: 'mex-w1', category: 'WATER', name: 'Purified Water Fountains — Intl Hall (Gates 20–30)', nameFr: 'Fontaines d’eau purifiée — Hall international',
            zoneId: 't1-intl', zoneLabel: 'Beside restroom corridors near Gates 24 & 31', zoneLabelFr: 'Près des sanitaires portes 24 et 31',
            locationDescription: 'Filtered drinking water stations inside the international departures concourse.',
            locationDescriptionFr: 'Fontaines d’eau filtrée dans l’aile des départs internationaux.',
            isColdFiltered: true, xPercent: 78, yPercent: 34
          },
          {
            id: 'mex-r1', category: 'RESTROOM', name: 'Accessible Restrooms & Baby Changing — T1 Intl & Dom', nameFr: 'Toilettes accessibles et espace bébé — A1',
            zoneId: 't1-intl', zoneLabel: 'Near Gates 24 & 10 corridors', zoneLabelFr: 'Près des couloirs portes 24 et 10',
            locationDescription: 'PRM-accessible toilets and family changing counters.',
            locationDescriptionFr: 'Sanitaires accessibles PMR et tables à langer.',
            isAccessible: true, hasBabyChanging: true, xPercent: 80, yPercent: 62
          },
          {
            id: 'mex-p1', category: 'POWER', name: 'Power Columns & Type A/B Seating — Gates 19–36', nameFr: 'Bornes électriques Type A/B et USB — Portes 19–36',
            zoneId: 't1-intl', zoneLabel: 'International boarding lounge clusters', zoneLabelFr: 'Zones d’embarquement internationales',
            locationDescription: '127V Type A/B outlets (compatible with US/Canada plugs) and USB charging.',
            locationDescriptionFr: 'Prises 127 V Type A/B (compatibles fiches Canada/É.-U.) et ports USB.',
            xPercent: 74, yPercent: 46
          },
          {
            id: 'mex-lg1', category: 'LOUNGE', name: 'Amex Centurion Lounge, Sala VIP & Grand Lounge Elite', nameFr: 'Salons Amex Centurion, Sala VIP et Grand Lounge Elite',
            zoneId: 't1-central', zoneLabel: 'Mezzanine Hall F & International Gates 19–33', zoneLabelFr: 'Mezzanine Hall F et portes 19–33',
            locationDescription: 'Multiple international lounges on Mezzanine and airside corridors.',
            locationDescriptionFr: 'Plusieurs salons internationaux en mezzanine et côté piste.',
            xPercent: 52, yPercent: 34
          },
          {
            id: 'mex-fc1', category: 'FOOD_COFFEE', name: 'Sanborns, Maison Kayser & Starbucks — T1', nameFr: 'Sanborns, Maison Kayser et Starbucks — A1',
            zoneId: 't1-central', zoneLabel: 'Central Mezzanine & International Concourse', zoneLabelFr: 'Mezzanine centrale et hall international',
            locationDescription: 'Mexican dining, bakeries, and international coffee chains.',
            locationDescriptionFr: 'Restauration mexicaine, boulangeries et cafés.',
            xPercent: 46, yPercent: 60
          },
          {
            id: 'mex-ph1', category: 'PHARMACY', name: 'Farmacia Sanborns & Farmacias del Ahorro — T1', nameFr: 'Pharmacies Sanborns et del Ahorro — A1',
            zoneId: 't1-central', zoneLabel: 'Main Departures Hall (pre-security & airside)', zoneLabelFr: 'Hall principal des départs',
            locationDescription: 'Full pharmacy counter and travel essentials.',
            locationDescriptionFr: 'Comptoir de pharmacie et trousses de voyage.',
            xPercent: 48, yPercent: 36
          },
          {
            id: 'mex-atm1', category: 'ATM_CURRENCY', name: 'BBVA / Santander ATMs & Casas de Cambio — T1', nameFr: 'Guichets BBVA / Santander et bureaux de change — A1',
            zoneId: 't1-central', zoneLabel: 'Departures & Arrivals Halls A–F', zoneLabelFr: 'Halls Départs et Arrivées A–F',
            locationDescription: 'Dense row of bank ATMs and licensed currency exchange booths.',
            locationDescriptionFr: 'Nombreux guichets bancaires et comptoirs de change.',
            xPercent: 54, yPercent: 56
          },
          {
            id: 'mex-ex1', category: 'EXITS_GROUND', name: 'Aerotrén to T2, Metro Terminal Aérea & Authorized Taxis', nameFr: 'Aerotrén vers A2, Métro Terminal Aérea et taxis autorisés',
            zoneId: 't1-dom', zoneLabel: 'Bridge at Gate D (Aerotrén) & Arrivals Curb', zoneLabelFr: 'Passerelle Porte D (Aerotrén) et Arrivées',
            locationDescription: 'Aerotrén people mover for connecting T2 passengers, Metro Line 5, and prepaid taxi booths.',
            locationDescriptionFr: 'Train Aerotrén vers l’aérogare 2, métro ligne 5 et kiosques de taxis prépayés.',
            xPercent: 16, yPercent: 36
          }
        ]
      }
    ]
  }
];
