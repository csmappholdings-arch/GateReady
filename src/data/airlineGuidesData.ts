import { airlineLimits } from './allowances';
import { BaggageLimitInfo, TravelType } from '../types/travel';
import { AIRLINE_BAGGAGE_FEES, AirlineFeeData } from './baggageFeeData';
import { AppLang } from '../i18n/config';

export interface AirlineGuideItem {
  id: string; // Internal id (e.g. 'aircanada', 'westjet', 'delta')
  slug: string; // Primary URL slug: '<slug>-baggage' (e.g. 'air-canada-baggage')
  canonicalPath: string; // '/airlines/air-canada-baggage/'
  aliases: string[]; // Alternate slugs that redirect or resolve to this page
  name: string;
  region: 'USA' | 'Canada' | 'Europe' | 'Asia' | 'Latin America' | 'Africa';
  countryLabel: string;
  flag: string;
  limits: BaggageLimitInfo;
  fees: AirlineFeeData;
  title: string;
  metaDescription: string;
  keywords: string;
  h1: string;
}

export const ARCHIVED_AIRLINE_IDS = new Set<string>(['spirit']);

export function isArchivedAirlineGuide(guide: Pick<AirlineGuideItem, 'id'>): boolean {
  return ARCHIVED_AIRLINE_IDS.has(guide.id);
}

export function formatAirlineFee(amount: number, currencySymbol: string, currency: string): string {
  if (amount === 0) return 'Free ($0)';
  if (currencySymbol.includes(currency)) return `${currencySymbol}${amount}`;
  return `${currencySymbol}${amount} ${currency}`;
}

function extractCarryOnDimSnippet(carryOnLimit: string): string {
  const dimMatch = carryOnLimit.match(/\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?\s*(?:in|cm)/i);
  if (dimMatch) return dimMatch[0].replace(/\s+/g, ' ').trim();
  const linearMatch = carryOnLimit.match(/\d+(?:\.\d+)?\s*(?:linear\s*)?in(?:\s*\(\d+\s*cm\))?/i);
  if (linearMatch) return `${linearMatch[0].trim()}`;
  return carryOnLimit.split(',')[0].split('(')[0].trim();
}

const BASELINE_FIRST_BAG_CONTEXT: Record<string, { en: string; fr: string; zh: string }> = {
  // Canada (5)
  aircanada: {
    en: 'Basic / Standard · North America & Sun (Transatlantic Basic: CAD $90 · Flex+: Free)',
    fr: 'Base / Standard · Amérique du Nord et Soleil (Base Transatlantique : 90 $ CAD · Flex+ : Gratuit)',
    zh: 'Basic / Standard · 北美与阳光航线（跨大西洋 Basic：CA$90 · Flex+：免费）'
  },
  westjet: {
    en: 'Econo prepaid · Canada, US & Sun (Transatlantic Econo: CAD $45 · EconoFlex & Asia: Free)',
    fr: 'Écono prépayé · Canada, É.-U. et Soleil (Écono Transatlantique : 45 $ CAD · ÉconoFlex et Asie : Gratuit)',
    zh: 'Econo 预付 · 加拿大、美国与阳光航线（跨大西洋 Econo：CA$45 · EconoFlex 与亚洲线：免费）'
  },
  porter: {
    en: 'PorterClassic Standard · Canada & US (Flexible/Freedom & Transatlantic Standard: Free)',
    fr: 'PorterClassic Standard · Canada et É.-U. (Flexible/Freedom et Standard Transatlantique : Gratuit)',
    zh: 'PorterClassic Standard · 加拿大与美国线（Flexible/Freedom 及跨大西洋 Standard：免费）'
  },
  airtransat: {
    en: 'Eco Budget / Standard · Canada, US & Sun (Europe/Peru/Brazil Standard: Free)',
    fr: 'Éco Budget / Standard · Canada, É.-U. et Soleil (Standard Europe/Pérou/Brésil : Gratuit)',
    zh: 'Eco Budget / Standard · 加拿大、美国与阳光航线（欧洲/秘鲁/巴西 Standard：免费）'
  },
  flair: {
    en: 'Bare Fare online · Canada, US & Sun (Big/Max Bundle: 1st bag included)',
    fr: 'Tarif Bare en ligne · Canada, É.-U. et Soleil (Forfait Bundle : 1er bagage inclus)',
    zh: 'Bare Fare 线上价 · 加拿大、美国与阳光航线（Big/Max Bundle 含第 1 件）'
  },
  // USA (11 incl. archived Spirit)
  delta: {
    en: 'Basic / Main Cabin · US & North America (Transatlantic & Asia Main Cabin: Free)',
    fr: 'Base / Cabine Principale · É.-U. et Amérique du Nord (Cabine Principale Transatlantique et Asie : Gratuit)',
    zh: 'Basic / Main Cabin · 美国与北美线（跨大西洋及亚洲 Main Cabin：免费）'
  },
  american: {
    en: 'Basic / Main Cabin prepaid · US Domestic (Transatlantic & Transpacific Main Cabin: Free)',
    fr: 'Base / Cabine Principale prépayé · Vols intérieurs É.-U. (Long-courrier Cabine Principale : Gratuit)',
    zh: 'Basic / Main Cabin 预付 · 美国国内线（跨大西洋与跨太平洋 Main Cabin：免费）'
  },
  united: {
    en: 'Basic / Economy prepaid · US & North America (Long-haul Europe/Asia/SA Economy: Free)',
    fr: 'Base / Économie prépayé · É.-U. et Amérique du Nord (Économie long-courrier Europe/Asie/Am. du Sud : Gratuit)',
    zh: 'Basic / Economy 预付 · 美国与北美线（欧洲/亚洲/南美长途经济舱：免费）'
  },
  southwest: {
    en: 'Basic / Choice / Choice Preferred · US & North America (Choice Extra: 2 free bags)',
    fr: 'Basic / Choice / Choice Preferred · É.-U. et Amérique du Nord (Choice Extra : 2 bagages gratuits)',
    zh: 'Basic / Choice / Choice Preferred · 美国与北美线（Choice Extra 含 2 件免费）'
  },
  jetblue: {
    en: 'Blue Basic / Blue prepaid · Americas & Caribbean (Blue Plus & Transatlantic: Free)',
    fr: 'Blue Basic / Blue prépayé · Amériques et Caraïbes (Blue Plus et Transatlantique : Gratuit)',
    zh: 'Blue Basic / Blue 预付 · 美洲与加勒比线（Blue Plus 及跨大西洋线：免费）'
  },
  alaska: {
    en: 'Saver / Main Cabin · North America (First Class & MVP elite tiers: Free)',
    fr: 'Saver / Cabine Principale · Amérique du Nord (Première Classe et membres MVP : Gratuit)',
    zh: 'Saver / Main Cabin · 北美航线（头等舱及 MVP 会员：免费）'
  },
  hawaiian: {
    en: 'Main Cabin · US Mainland–Hawaii (Transpacific Asia/Oceania Main Cabin: 2 free bags)',
    fr: 'Cabine Principale · É.-U. continentaux–Hawaï (Transpacifique Asie/Océanie : 2 bagages gratuits)',
    zh: 'Main Cabin · 美国本土–夏威夷（跨太平洋亚洲/大洋洲 Main Cabin 含 2 件免费）'
  },
  spirit: {
    en: 'Historical ULCC Unbundled · US & Americas (Ceased operations May 2, 2026)',
    fr: 'Tarif ULCC historique archivé · É.-U. et Amériques (vols cessés le 2 mai 2026)',
    zh: '已归档历史 ULCC 无捆绑票价 · 美国与美洲线（2026 年 5 月 2 日停飞）'
  },
  frontier: {
    en: 'Basic Unbundled (max 40 lbs) · US & Americas (Works Bundle: 1st bag included)',
    fr: 'Tarif Base sans options (max 40 lb) · É.-U. et Amériques (Forfait Works : 1er bagage inclus)',
    zh: 'Basic 无捆绑基础价（限 40 lb）· 美国与美洲线（Works Bundle 含第 1 件）'
  },
  allegiant: {
    en: 'Unbundled ULCC online · US Domestic (Total/Allways bundles or military: Free)',
    fr: 'Tarif sans options en ligne · Vols intérieurs É.-U. (Forfaits Total : inclus)',
    zh: '无捆绑 ULCC 线上价 · 美国国内线（Total 套餐或现役军人免费）'
  },
  suncountry: {
    en: 'Unbundled Low-Cost online · US & Sun (Military / package waivers may apply)',
    fr: 'Tarif sans options en ligne · É.-U. et Soleil (exemptions militaires/forfaits possibles)',
    zh: '低成本无捆绑线上价 · 美国与阳光航线（军人/套餐可能享减免）'
  },
  // Europe (16)
  britishairways: {
    en: 'Economy Standard · Europe & Long-Haul (Basic Hand-Baggage-Only: ~£35 Europe / ~£60 long-haul)',
    fr: 'Économie Standard · Europe et Long-courrier (Base sans bagage en soute : ~35 £ Europe / ~60 £ long-courrier)',
    zh: 'Economy Standard · 欧洲与长途线（Basic 仅手提票：欧洲 ~£35 / 长途 ~£60）'
  },
  airfrance_klm: {
    en: 'Economy Standard · Europe & Long-Haul (Light fare: €30 Europe / €70 transatlantic)',
    fr: 'Économie Standard · Europe et Long-courrier (Tarif Light : 30 € Europe / 70 € transatlantique)',
    zh: 'Economy Standard · 欧洲与长途线（Light 票价：欧洲 €30 / 跨大西洋 €70）'
  },
  lufthansa: {
    en: 'Economy Classic & Flex · Europe & Long-Haul (Light fare: €30 Europe / €65 transatlantic)',
    fr: 'Économie Classic et Flex · Europe et Long-courrier (Tarif Light : 30 € Europe / 65 € transatlantique)',
    zh: 'Economy Classic & Flex · 欧洲与长途线（Light 票价：欧洲 €30 / 跨大西洋 €65）'
  },
  ryanair: {
    en: 'Unbundled Standard online · Within Europe (10 kg/20 kg checked add-on)',
    fr: 'Tarif Standard sans options en ligne · Intra-Europe (option soute 10 kg/20 kg)',
    zh: 'Standard 无捆绑线上价 · 欧洲区内（加购 10 kg/20 kg 托运）'
  },
  easyjet: {
    en: 'Standard Basic online · UK & Europe (23 kg checked add-on ~£30–£40; Essentials+: included)',
    fr: 'Tarif Standard Base en ligne · R.-U. et Europe (option 23 kg ~30–40 £ ; Essentials+ : inclus)',
    zh: 'Standard Basic 线上价 · 英国与欧洲线（加购 23 kg 约 £30–£40；Essentials+ 已含）'
  },
  turkish: {
    en: 'International Economy · Americas Piece Concept 2 free (Regional EcoFly: ~$30–$50 USD)',
    fr: 'Économie internationale · Amériques à la pièce 2 gratuits (EcoFly régional : ~30–50 $ USD)',
    zh: '国际经济舱 · 美洲计件制免费 2 件（区域 EcoFly 约 $30–$50 USD）'
  },
  iberia: {
    en: 'Economy Optimal / Comfort · Europe & Long-Haul (Basic fare: €25–€35 Europe / €105+ Americas)',
    fr: 'Économie Optimal / Confort · Europe et Long-courrier (Tarif Basic : 25–35 € Europe / 105 €+ Amériques)',
    zh: 'Economy Optimal / Comfort · 欧洲与长途线（Basic 票价：欧洲 €25–€35 / 美洲 €105+）'
  },
  sas: {
    en: 'SAS Go Smart · Europe & Long-Haul (Go Light: €30+ Europe / €109 US & Asia)',
    fr: 'SAS Go Smart · Europe et Long-courrier (Go Light : 30 €+ Europe / 109 € É.-U. et Asie)',
    zh: 'SAS Go Smart · 欧洲与长途线（Go Light：欧洲 €30+ / 美亚 €109）'
  },
  virgin: {
    en: 'Economy Classic & Delight · Transatlantic & Long-Haul (Economy Light: ~£80 / $100 USD)',
    fr: 'Économie Classic et Delight · Transatlantique et Long-courrier (Économie Light : ~80 £ / 100 $ USD)',
    zh: 'Economy Classic & Delight · 跨大西洋与长途线（Economy Light 约 £80 / $100 USD）'
  },
  ita: {
    en: 'Economy Classic · Europe & North America (Economy Light: €30 Europe / ~€100 NA)',
    fr: 'Économie Classic · Europe et Amérique du Nord (Économie Light : 30 € Europe / ~100 € AN)',
    zh: 'Economy Classic · 欧洲与北美线（Economy Light：欧洲 €30 / 北美约 €100）'
  },
  tap: {
    en: 'Economy Basic / Classic · Europe & Transatlantic (Discount fare: €30+ Europe)',
    fr: 'Économie Basic / Classic · Europe et Transatlantique (Tarif Discount : 30 €+ Europe)',
    zh: 'Economy Basic / Classic · 欧洲与跨大西洋线（Discount 票价：欧洲 €30+）'
  },
  finnair: {
    en: 'Economy Classic & Flex · Europe & North America (Superlight/Light: €30 Europe / €90 NA)',
    fr: 'Économie Classic et Flex · Europe et Amérique du Nord (Superlight/Light : 30 € Europe / 90 € AN)',
    zh: 'Economy Classic & Flex · 欧洲与北美线（Superlight/Light：欧洲 €30 / 北美 €90）'
  },
  wizzair: {
    en: 'WIZZ Basic Unbundled online · Europe & Middle East (10 kg/20 kg checked add-on)',
    fr: 'WIZZ Basic sans options en ligne · Europe et Moyen-Orient (option soute 10 kg/20 kg)',
    zh: 'WIZZ Basic 无捆绑线上价 · 欧洲与中东（加购 10 kg/20 kg 托运）'
  },
  aerlingus: {
    en: 'Transatlantic Smart & Flex (Saver fare: ~€75 transatlantic / €15+ Europe)',
    fr: 'Transatlantique Smart et Flex (Tarif Saver : ~75 € transatlantique / 15 €+ Europe)',
    zh: '跨大西洋 Smart & Flex（Saver 票价：跨大西洋约 €75 / 欧洲 €15+）'
  },
  lot: {
    en: 'Standard / Saver · Long-Haul North America & Asia (Intra-Europe Saver: ~€20+ online)',
    fr: 'Standard / Saver · Long-courrier Amérique du Nord et Asie (Saver Intra-Europe : ~20 €+ en ligne)',
    zh: 'Standard / Saver · 北美与亚洲长途线（欧洲区内 Saver 线上约 €20+）'
  },
  icelandair: {
    en: 'Economy Standard & Flex · Transatlantic (Economy Light: $60 online / $70 airport)',
    fr: 'Économie Standard et Flex · Transatlantique (Économie Light : 60 $ en ligne / 70 $ aéroport)',
    zh: 'Economy Standard & Flex · 跨大西洋线（Economy Light：线上 $60 / 机场 $70）'
  },
  // Asia-Pacific & Middle East (19)
  singapore: {
    en: 'Economy Standard · USA & Canada Piece Routes 2 free (Weight routes: 25–30 kg)',
    fr: 'Économie Standard · Liaisons É.-U. et Canada à la pièce 2 gratuits (au poids : 25–30 kg)',
    zh: 'Economy Standard · 美加计件制航线免费 2 件（计重制航线：25–30 kg）'
  },
  ana: {
    en: 'International Economy · Transpacific & Long-Haul (2 free bags)',
    fr: 'Économie internationale · Transpacifique et Long-courrier (2 bagages gratuits)',
    zh: '国际经济舱 · 跨太平洋与长途线（免费 2 件）'
  },
  jal: {
    en: 'International Economy · Transpacific & Long-Haul (2 free bags)',
    fr: 'Économie internationale · Transpacifique et Long-courrier (2 bagages gratuits)',
    zh: '国际经济舱 · 跨太平洋与长途线（免费 2 件）'
  },
  cathay: {
    en: 'Economy Standard · Americas Piece Concept 2 free (Non-Americas: 30 kg weight limit)',
    fr: 'Économie Standard · Amériques à la pièce 2 gratuits (autres liaisons : 30 kg au poids)',
    zh: 'Economy Standard · 美洲计件制免费 2 件（非美洲线：30 kg 计重制）'
  },
  koreanair: {
    en: 'Economy Standard · Transpacific Americas (2 free bags)',
    fr: 'Économie Standard · Transpacifique Amériques (2 bagages gratuits)',
    zh: 'Economy Standard · 跨太平洋美洲线（免费 2 件）'
  },
  eva: {
    en: 'Economy Basic / Standard · North America Long-Haul (2 free bags)',
    fr: 'Économie Base / Standard · Long-courrier Amérique du Nord (2 bagages gratuits)',
    zh: 'Economy Basic / Standard · 北美长途线（免费 2 件）'
  },
  emirates: {
    en: 'Economy Saver / Flex · Americas Piece Concept 2 free (Weight routes: 25–35 kg)',
    fr: 'Économie Saver / Flex · Amériques à la pièce 2 gratuits (au poids : 25–35 kg)',
    zh: 'Economy Saver / Flex · 美洲计件制免费 2 件（计重制航线：25–35 kg）'
  },
  qantas: {
    en: 'Economy Standard · USA, Canada & Domestic Australia (Americas: 2 free bags)',
    fr: 'Économie Standard · É.-U., Canada et Australie intérieure (Amériques : 2 bagages gratuits)',
    zh: 'Economy Standard · 美加及澳大利亚国内线（美洲线免费 2 件）'
  },
  qatar: {
    en: 'Economy Classic · Americas Piece Concept 2 free (Weight routes: 25–35 kg)',
    fr: 'Économie Classic · Amériques à la pièce 2 gratuits (au poids : 25–35 kg)',
    zh: 'Economy Classic · 美洲计件制免费 2 件（计重制航线：25–35 kg）'
  },
  etihad: {
    en: 'Economy Choice · USA & Canada Long-Haul 2 free (Basic Value weight routes: varies)',
    fr: 'Économie Choice · Long-courrier É.-U. et Canada 2 gratuits (Basic Value au poids : variable)',
    zh: 'Economy Choice · 美加长途线免费 2 件（Basic Value 计重航线视航程而定）'
  },
  airindia: {
    en: 'Economy Comfort / Flex · USA & Canada–India (2 free bags)',
    fr: 'Économie Confort / Flex · É.-U. et Canada–Inde (2 bagages gratuits)',
    zh: 'Economy Comfort / Flex · 美加–印度线（免费 2 件）'
  },
  asiana: {
    en: 'Economy Standard · Americas Long-Haul (2 free bags)',
    fr: 'Économie Standard · Long-courrier Amériques (2 bagages gratuits)',
    zh: 'Economy Standard · 美洲长途线（免费 2 件）'
  },
  vietnam: {
    en: 'Economy Standard · Long-Haul Americas & Asia (Lite domestic/short-haul: $25–$50 USD)',
    fr: 'Économie Standard · Long-courrier Amériques et Asie (Lite régional : 25–50 $ USD)',
    zh: 'Economy Standard · 美洲与亚洲长途线（区域 Lite 票：$25–$50 USD）'
  },
  philippineairlines: {
    en: 'Economy Supersaver / Value · USA & Canada (2 free bags)',
    fr: 'Économie Supersaver / Value · É.-U. et Canada (2 bagages gratuits)',
    zh: 'Economy Supersaver / Value · 美加航线（免费 2 件）'
  },
  airchina: {
    en: 'Economy Standard · North America Piece Concept (1–2 free bags)',
    fr: 'Économie Standard · Amérique du Nord à la pièce (1–2 bagages gratuits)',
    zh: 'Economy Standard · 北美计件制（免费 1–2 件）'
  },
  chinasouthern: {
    en: 'Economy Standard & Flex · North America (Light fare excludes free checked bag)',
    fr: 'Économie Standard et Flex · Amérique du Nord (Tarif Light sans bagage gratuit)',
    zh: 'Economy Standard & Flex · 北美航线（Light 票不含免费托运行李）'
  },
  chinaeastern: {
    en: 'Economy Standard & Flex · North America (Basic Economy excludes free checked bag)',
    fr: 'Économie Standard et Flex · Amérique du Nord (Économie de base sans bagage gratuit)',
    zh: 'Economy Standard & Flex · 北美航线（Basic Economy 不含免费托运行李）'
  },
  chinaairlines: {
    en: 'Basic / Standard Economy · US, Canada & Europe (2 free bags)',
    fr: 'Économie Base / Standard · É.-U., Canada et Europe (2 bagages gratuits)',
    zh: 'Basic / Standard Economy · 美加与欧洲线（免费 2 件）'
  },
  indigo: {
    en: 'Saver / Flexi Weight Concept · India Domestic 15 kg / International 20–30 kg (Lite: 0 kg)',
    fr: 'Saver / Flexi au poids · Inde intérieure 15 kg / International 20–30 kg (Lite : 0 kg)',
    zh: 'Saver / Flexi 计重制 · 印度国内 15 kg / 国际 20–30 kg（Lite：0 kg）'
  },
  // Latin America (4)
  aeromexico: {
    en: 'Basic & Classic Economy · US/Canada–Mexico (AM Plus & Europe/Asia: Free)',
    fr: 'Économie Base et Classic · É.-U./Canada–Mexique (AM Plus et Europe/Asie : Gratuit)',
    zh: 'Basic & Classic Economy · 美加–墨西哥（AM Plus 及欧亚线：免费）'
  },
  copa: {
    en: 'Economy Classic · Americas (Economy Basic excludes checked bag: $40 USD)',
    fr: 'Économie Classic · Amériques (Économie Base : 40 $ USD)',
    zh: 'Economy Classic · 美洲线（Economy Basic 不含托运：$40 USD）'
  },
  latam: {
    en: 'Standard & Full · US/Canada–South America (Light fare: ~$70 USD 1st bag)',
    fr: 'Standard et Full · É.-U./Canada–Amérique du Sud (Tarif Light : ~70 $ USD)',
    zh: 'Standard & Full · 美加–南美线（Light 票首件约 $70 USD）'
  },
  avianca: {
    en: 'Economy Classic & Flex · North–South America (Basic/Light: ~$45–$65 USD online)',
    fr: 'Économie Classic et Flex · Nord–Amérique du Sud (Basic/Light : ~45–65 $ USD en ligne)',
    zh: 'Economy Classic & Flex · 北美–南美线（Basic/Light 线上约 $45–$65 USD）'
  },
  // Africa (1)
  ethiopian: {
    en: 'Economy Standard · North America Piece Concept (2 free bags)',
    fr: 'Économie Standard · Amérique du Nord à la pièce (2 bagages gratuits)',
    zh: 'Economy Standard · 北美计件制（免费 2 件）'
  },
  // Dec 18 Expansion (20)
  airasia: {
    en: 'Low Fare · Unbundled Weight Concept (Value Pack includes 20 kg)',
    fr: 'Low Fare · Tarif sans options au poids (Value Pack inclut 20 kg)',
    zh: 'Low Fare · 无捆绑计重制（Value Pack 含 20 kg）'
  },
  thaiairways: {
    en: 'Economy Saver / Standard · 23 kg (US & Canada: 2 free bags)',
    fr: 'Économie Saver / Standard · 23 kg (É.-U. et Canada : 2 bagages gratuits)',
    zh: 'Economy Saver / Standard · 23 kg（美加线免费 2 件）'
  },
  malaysiaairlines: {
    en: 'Economy Basic / Value · Weight Concept 20–25 kg (Lite: 10 kg)',
    fr: 'Économie Basic / Value · Concept au poids 20–25 kg (Lite : 10 kg)',
    zh: 'Economy Basic / Value · 计重制 20–25 kg（Lite：10 kg）'
  },
  egyptair: {
    en: 'Economy Standard · 1 free bag (North America: 2 free bags)',
    fr: 'Économie Standard · 1 bagage gratuit (Amérique du Nord : 2 bagages gratuits)',
    zh: 'Economy Standard · 免费 1 件（北美线免费 2 件）'
  },
  royalairmaroc: {
    en: 'Economy Classic · Europe & Maghreb (North America: 2 free bags; Essential: €66+)',
    fr: 'Économie Classic · Europe et Maghreb (Amérique du Nord : 2 gratuits ; Essential : 66 €+)',
    zh: 'Economy Classic · 欧洲及北非线（北美免费 2 件；Essential：€66 起）'
  },
  saudia: {
    en: 'Guest Standard & Flex · 1–2 free bags (US & Canada: 2 free bags)',
    fr: 'Guest Standard et Flex · 1–2 bagages gratuits (É.-U. et Canada : 2 gratuits)',
    zh: 'Guest Standard & Flex · 免费 1–2 件（美加线免费 2 件）'
  },
  airnewzealand: {
    en: 'Seat+Bag & Economy Standard (Seat carry-on-only fare: CAD $70)',
    fr: 'Seat+Bag et Économie Standard (Tarif Seat sans bagage : 70 $ CAD)',
    zh: 'Seat+Bag 与 Economy Standard（仅手提 Seat 票：CA$70）'
  },
  virginaustralia: {
    en: 'Economy Choice & Flex (Lite carry-on-only fare: AUD $55 prepaid)',
    fr: 'Économie Choice et Flex (Tarif Lite sans bagage : 55 $ AUD prépayé)',
    zh: 'Economy Choice & Flex（仅随身 Lite 票：预付 AU$55）'
  },
  cebupacific: {
    en: 'GO Basic · Domestic Prepaid 20 kg (GO Easy / Flexi include 20 kg)',
    fr: 'GO Basic · Intérieur prépayé 20 kg (GO Easy / Flexi incluent 20 kg)',
    zh: 'GO Basic · 菲律宾国内预购 20 kg（GO Easy / Flexi 已含 20 kg）'
  },
  norwegian: {
    en: 'LowFare Unbundled · 23 kg Online (LowFare+ includes cabin & 1 checked)',
    fr: 'LowFare sans options · 23 kg en ligne (LowFare+ inclut cabine et 1 bagage)',
    zh: 'LowFare 无捆绑票 · 线上 23 kg（LowFare+ 含随身与 1 件托运）'
  },
  brussels: {
    en: 'Economy Classic & Flex · Europe & Long-Haul (Light: €35 EU / €70 Long-Haul)',
    fr: 'Économie Classic et Flex · Europe et long-courrier (Light : 35 € UE / 70 € long-courrier)',
    zh: 'Economy Classic & Flex · 欧洲及长途线（Light：欧洲 €35 / 长途 €70）'
  },
  aegean: {
    en: 'Economy Flex & Light · Europe (ComfortFlex includes 1 free bag)',
    fr: 'Économie Flex et Light · Europe (ComfortFlex inclut 1 bagage gratuit)',
    zh: 'Economy Flex & Light · 欧洲线（ComfortFlex 免费含 1 件）'
  },
  pegasus: {
    en: 'Light Unbundled · International 20 kg Prepaid (Saver+ includes 20 kg)',
    fr: 'Tarif Light sans options · 20 kg prépayé international (Saver+ inclut 20 kg)',
    zh: 'Light 无捆绑票 · 国际线预购 20 kg（Saver+ 已含 20 kg）'
  },
  flydubai: {
    en: 'Economy Value (20 kg) & Flex (30 kg) · Lite excludes checked weight',
    fr: 'Économie Value (20 kg) et Flex (30 kg) · Lite sans bagage enregistré',
    zh: 'Economy Value（20 kg）与 Flex（30 kg）· Lite 不含托运'
  },
  airarabia: {
    en: 'Basic Fare · 10 kg Cabin Only (Value includes 20 kg checked)',
    fr: 'Tarif Basic · 10 kg cabine seulement (Value inclut 20 kg en soute)',
    zh: 'Basic 票 · 仅 10 kg 客舱行李（Value 已含 20 kg 托运）'
  },
  gulfair: {
    en: 'Economy Light (1 free bag) · Smart & Flex include 2 free bags',
    fr: 'Économie Light (1 bagage gratuit) · Smart et Flex incluent 2 gratuits',
    zh: 'Economy Light（免费 1 件）· Smart & Flex 免费含 2 件'
  },
  zipair: {
    en: 'Standard · 7 kg Cabin Only (Value package adds 1 x 30 kg checked)',
    fr: 'Standard · 7 kg cabine seulement (Value inclut 1 x 30 kg en soute)',
    zh: 'Standard · 仅 7 kg 客舱行李（Value 套餐含 1 件 30 kg 托运）'
  },
  jetstar: {
    en: 'Starter · Domestic 15–20 kg Prepaid (Starter Plus includes 20 kg)',
    fr: 'Starter · Intérieur 15–20 kg prépayé (Starter Plus inclut 20 kg)',
    zh: 'Starter · 澳洲国内预购 15–20 kg（Starter Plus 已含 20 kg）'
  },
  vueling: {
    en: 'Fly Light · Unbundled Europe (Fly Grande includes cabin & 25 kg bag)',
    fr: 'Fly Light · Tarif sans options Europe (Fly Grande inclut cabine et 25 kg)',
    zh: 'Fly Light · 欧洲无捆绑票（Fly Grande 含随身及 25 kg 托运）'
  },
  condor: {
    en: 'Economy Classic & Flex (Economy Light: €75 EU / €100 Long-Haul)',
    fr: 'Économie Classic et Flex (Économie Light : 75 € UE / 100 € long-courrier)',
    zh: 'Economy Classic & Flex（Economy Light：欧洲 €75 / 长途 €100）'
  }
};

export function getBaselineFirstBagContext(
  airlineId: string,
  lang: AppLang = 'en-CA'
): string {
  const entry = BASELINE_FIRST_BAG_CONTEXT[airlineId];
  if (entry) {
    if (lang === 'fr-CA') return entry.fr;
    if (lang === 'zh-Hans') return entry.zh;
    return entry.en;
  }
  if (lang === 'fr-CA') return 'Tarif Économie standard sur liaisons principales';
  if (lang === 'zh-Hans') return '主要航线标准经济舱票价';
  return 'Standard Economy fare on primary routes';
}

export function buildAirlineDirectSummary(guide: AirlineGuideItem): string {
  const { id, name, limits, fees } = guide;

  if (id === 'spirit') {
    return `ARCHIVED HISTORICAL POLICY: Spirit Airlines ceased flight operations on May 2, 2026. Retained only as a historical baggage reference: prior to shutdown, Spirit permitted one free under-seat personal item (${limits.personalLimit.replace(' - ARCHIVED POLICY', '')}), charged approx. $45–$60 for overhead carry-on bags (${limits.carryOnLimit.replace(' - ARCHIVED POLICY', '')}), and enforced a strict 40 lb (18.1 kg) checked bag limit (${formatAirlineFee(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} 1st bag / ${formatAirlineFee(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} 2nd bag).`;
  }

  if (id === 'flair') {
    return `Flair Airlines baggage allowance starts with one free under-seat personal item (personal bag) up to ${limits.personalLimit.replace(' - FREE', '')}. A standard overhead carry-on bag up to ${limits.carryOnLimit.replace(' - FEE APPLIES', '')} starts at ${formatAirlineFee(fees.carryOnFee, fees.currencySymbol, fees.currency)} online on Bare Fare tickets on Canada, US & Sun routes (included with Flair Bundle fares). For the 1st checked bag (up to 50 lbs / 23 kg and 62 linear in / 158 cm), fees start at ${formatAirlineFee(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} online — ${getBaselineFirstBagContext('flair', 'en-CA')}; ${formatAirlineFee(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} 2nd bag; +${formatAirlineFee(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} overweight 51–70 lbs. Verified ${fees.lastVerified}.`;
  }

  if (id === 'westjet') {
    return `WestJet baggage allowance starts with one free under-seat personal item up to ${limits.personalLimit.split(' - ')[0].trim()} across all fares. Standard carry-on dimensions are ${limits.carryOnLimit} with no fixed carry-on weight limit (must lift overhead unassisted; included on Econo+, excluded on UltraBasic Canada, US & Sun flights, included on UltraBasic Transatlantic Europe). On ${getBaselineFirstBagContext('westjet', 'en-CA')}, the 1st checked bag (up to 50 lbs / 23 kg) is ${formatAirlineFee(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} prepaid online (${formatAirlineFee(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} 2nd bag; CAD $45 Econo Transatlantic Europe; CAD $50 UltraBasic Canada/US/Sun; +${formatAirlineFee(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} overweight 51–70 lbs). Verified ${fees.lastVerified}.`;
  }

  if (id === 'airtransat') {
    return `Air Transat baggage allowance includes one free under-seat personal item up to ${limits.personalLimit.split(' - ')[0].trim()}. Carry-on dimensions are ${limits.carryOnLimit} with no strict numeric carry-on weight cap (must lift overhead unassisted; included on Eco Standard & Flex everywhere and Europe/Peru/Brazil Eco Budget — excluded on Canada, US & Sun Eco Budget). For a 50 lb (23 kg) 1st checked bag on ${getBaselineFirstBagContext('airtransat', 'en-CA')}, the online fee is ${formatAirlineFee(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} (${formatAirlineFee(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} 2nd bag; +${formatAirlineFee(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} overweight 51–70 lbs), while Eco Standard Europe/Peru/Brazil and Eco Flex include 1 free bag. Verified ${fees.lastVerified}.`;
  }

  if (id === 'suncountry') {
    return `Sun Country Airlines baggage allowance includes one free under-seat personal item up to ${limits.personalLimit.split(' - ')[0].trim()}. Overhead carry-on bags up to ${limits.carryOnLimit.replace(' - FEE APPLIES', '')} require an added fee starting around $30 USD online on unbundled tickets. On ${getBaselineFirstBagContext('suncountry', 'en-CA')}, the baseline 1st checked bag fee (up to 50 lbs / 23 kg) is ${formatAirlineFee(fees.firstCheckedFee, fees.currencySymbol, fees.currency)} online (${formatAirlineFee(fees.secondCheckedFee, fees.currencySymbol, fees.currency)} 2nd bag; +${formatAirlineFee(fees.overweightFee51to70lbs, fees.currencySymbol, fees.currency)} standard table overweight 51–70 lbs, ~ $60 USD 51–60 lbs online). Verified ${fees.lastVerified}.`;
  }

  if (id === 'finnair') {
    return `Finnair Economy Classic and Flex fares include 1 free checked bag up to ${limits.checkedLimit} (${limits.checkedWeightLimit}), while Business Class includes 2 bags up to 70 lbs (32 kg) each. Carry-on allowance is ${limits.carryOnLimit} plus an under-seat personal item (${limits.personalLimit.replace(' under seat', '')}) with a combined 17.6 lbs (8 kg) weight limit on Superlight and Classic fares (Superlight includes an under-seat personal bag only unless an overhead bag is added). When a checked bag is not included in your ticket (Superlight or Light), the 1st checked bag starts at €30 online within Europe (€90 on North America transatlantic routes; €60 within Europe / €100 transatlantic for a 2nd bag; +€60 overweight 51–70 lbs). Verified ${fees.lastVerified}.`;
  }

  if (id === 'singapore') {
    return `Singapore Airlines baggage rules give Economy travelers 1 carry-on piece up to 15.4 lbs (7 kg) (${limits.carryOnLimit.split(',')[0].trim()}) plus a personal item (${limits.personalLimit.split(' - ')[0].trim()}), and a checked baggage allowance of 25–30 kg (55–66 lbs) on weight-concept routes or 2 free bags up to 23 kg (50 lbs) each on USA and Canada routes. Business Class includes 2 carry-on pieces up to 15.4 lbs (7 kg) each and 40 kg (88 lbs) checked baggage (First/Suites 50 kg; piece routes 2 free bags). Sporting equipment counts toward your standard free checked baggage allowance, with standard excess charges if you exceed your ticket limit. Verified ${fees.lastVerified}.`;
  }

  if (id === 'porter') {
    return `Porter Airlines carry-on size is ${limits.carryOnLimit} (personal item: 17 x 13 x 6 in / 43 x 33 x 16 cm free on all fares). Under Porter Airlines' baggage policy, PorterClassic Standard and PorterReserve include a free overhead carry-on (approx 20 lbs / 9 kg, liftable unassisted), whereas PorterClassic Basic allows a personal item only on Canada, US & Sun flights (an overhead carry-on is included on transatlantic Canada–Europe Basic fares). On Canada/US routes, checked bags up to 50 lbs (23 kg) are CAD $35 for the 1st bag online and CAD $50 for the 2nd bag; on transatlantic flights, PorterClassic Standard includes 1 free checked bag (Basic 1st bag CAD $85 / €60; PorterReserve includes 2 checked bags). Verified ${fees.lastVerified}.`;
  }

  if (id === 'turkish') {
    return `Under Turkish Airlines' baggage policy, carry-on allowance is 1 piece up to 17.6 lbs (8 kg) (21.6 x 15.7 x 9 in / 55 x 40 x 23 cm) in Economy or 2 pieces of 8 kg in Business Class, plus a personal item up to 8.8 lbs (4 kg) (15.7 x 11.8 x 5.9 in / 40 x 30 x 15 cm). International flights to and from the Americas include 2 free checked bags up to 23 kg (50 lbs) each in Economy (70 lbs Business), while regional EcoFly fares exclude checked bags. Overweight bags (51–70 lbs) incur a +$80 USD surcharge. Verified ${fees.lastVerified}.`;
  }

  const weightText = limits.carryOnWeightLimit
    ? (/no\s+(?:fixed\s+|strict\s+|numeric\s+)?(?:weight\s+|numeric\s+)?limit/i.test(limits.carryOnWeightLimit)
        ? 'has no fixed carry-on weight limit (bag must be lifted into the overhead bin unassisted)'
        : `caps carry-on weight at ${limits.carryOnWeightLimit.split(';')[0].trim()}`)
    : 'requires bags to fit gate sizers unassisted';
  const personalText = limits.personalLimit.split(' - ')[0].trim();
  const firstChecked = formatAirlineFee(fees.firstCheckedFee, fees.currencySymbol, fees.currency);
  const firstBagContext = getBaselineFirstBagContext(id, 'en-CA');
  const overweightText = fees.currencySymbol.includes(fees.currency)
    ? `${fees.currencySymbol}${fees.overweightFee51to70lbs}`
    : `${fees.currencySymbol}${fees.overweightFee51to70lbs} ${fees.currency}`;
  const is40LbCheckedCap = /^40\s*lbs?/i.test(limits.checkedWeightLimit || '');
  const overweightRangeLabel = is40LbCheckedCap ? '41–70 lbs (19–32 kg)' : '51–70 lbs (24–32 kg)';
  const carryOnFeeNote = fees.carryOnFee > 0
    ? ` Standard overhead carry-on bags incur a ${formatAirlineFee(fees.carryOnFee, fees.currencySymbol, fees.currency)} fee on unbundled tickets.`
    : '';

  return `${name} permits carry-on bags up to ${limits.carryOnLimit} and ${weightText}.${carryOnFeeNote} Each passenger may also bring a free under-seat personal item: ${personalText}. The baseline 1st checked bag fee — ${firstBagContext} — is ${firstChecked}, and checked bags weighing ${overweightRangeLabel} incur a ${overweightText} overweight surcharge. Verified ${fees.lastVerified}.`;
}

const RAW_AIRLINE_GUIDES: AirlineGuideItem[] = [
  // ================= CANADA (5) =================
  {
    id: 'aircanada',
    slug: 'air-canada-baggage',
    canonicalPath: '/airlines/air-canada-baggage',
    aliases: ['aircanada-baggage'],
    name: 'Air Canada',
    region: 'Canada',
    countryLabel: 'Canada',
    flag: '🇨🇦',
    limits: airlineLimits.find((l) => l.id === 'aircanada')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'aircanada')!,
    title: 'Air Canada Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Complete Air Canada baggage allowance rules: carry-on sizer dimensions (21.5 x 15.5 x 9 in), no carry-on weight limit, $45 CAD 1st bag / $60 CAD 2nd bag on Basic/Standard NA/Sun (Flex includes 1st free), and Basic overhead rules.',
    keywords: 'Air Canada baggage allowance, Air Canada carry on dimensions, Air Canada baggage fees, Air Canada carry on weight limit, Air Canada checked luggage size',
    h1: 'Air Canada Baggage Allowance & Fee Guide'
  },
  {
    id: 'westjet',
    slug: 'westjet-baggage',
    canonicalPath: '/airlines/westjet-baggage/',
    aliases: ['west-jet-baggage'],
    name: 'WestJet',
    region: 'Canada',
    countryLabel: 'Canada',
    flag: '🇨🇦',
    limits: airlineLimits.find((l) => l.id === 'westjet')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'westjet')!,
    title: 'WestJet Baggage Fees, Allowance & Personal Item Size | GateReady',
    metaDescription: 'WestJet baggage: 16 x 13 x 6 in personal item free; 22 x 14 x 9 in carry-on (no numeric weight cap); prepaid 1st checked bag (50 lbs) from CAD $40 Econo.',
    keywords: 'WestJet baggage allowance, WestJet carry on size, WestJet baggage fees, WestJet personal item size, WestJet checked bag cost, UltraBasic baggage',
    h1: 'WestJet Baggage Fees, Allowance & Personal Item Size'
  },
  {
    id: 'porter',
    slug: 'porter-airlines-baggage',
    canonicalPath: '/airlines/porter-airlines-baggage',
    aliases: ['porter-baggage'],
    name: 'Porter Airlines',
    region: 'Canada',
    countryLabel: 'Canada',
    flag: '🇨🇦',
    limits: airlineLimits.find((l) => l.id === 'porter')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'porter')!,
    title: 'Porter Airlines Carry-On Size, Weight Limits & Fares | GateReady',
    metaDescription: 'Porter Airlines baggage policy: carry-on 21.5 x 15.5 x 9 in (20 lbs / 9 kg), personal item 17 x 13 x 6 in, PorterClassic Basic vs Standard, CAD $35 checked.',
    keywords: 'Porter Airlines baggage policy, Porter carry on size, Porter Airlines carry on size, Porter carry on weight limit, PorterClassic Basic vs Standard, Porter checked bag fees',
    h1: 'Porter Airlines Baggage Policy & Carry-On Size Guide'
  },
  {
    id: 'airtransat',
    slug: 'air-transat-baggage',
    canonicalPath: '/airlines/air-transat-baggage/',
    aliases: ['airtransat-baggage', 'transat-baggage'],
    name: 'Air Transat',
    region: 'Canada',
    countryLabel: 'Canada',
    flag: '🇨🇦',
    limits: airlineLimits.find((l) => l.id === 'airtransat')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airtransat')!,
    title: 'Air Transat Baggage Fees & Personal Item Size | GateReady',
    metaDescription: 'Air Transat baggage: 17 x 12 x 5 in personal item free; 20 x 15.7 x 9 in carry-on (no weight limit); 1st checked bag (50 lbs) CAD $40 Eco Budget NA/Sun.',
    keywords: 'Air Transat baggage allowance, Air Transat baggage fees, Air Transat personal item size, Air Transat carry on weight, Air Transat checked bag weight limit, Air Transat sizer',
    h1: 'Air Transat Baggage Fees, Allowance & Personal Item Size'
  },
  {
    id: 'flair',
    slug: 'flair-airlines-baggage',
    canonicalPath: '/airlines/flair-airlines-baggage/',
    aliases: ['flair-baggage'],
    name: 'Flair Airlines',
    region: 'Canada',
    countryLabel: 'Canada',
    flag: '🇨🇦',
    limits: airlineLimits.find((l) => l.id === 'flair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'flair')!,
    title: 'Flair Airlines Baggage Fees & Personal Item Size | GateReady',
    metaDescription: 'Flair Airlines baggage: 17 x 13 x 6 in personal item free; carry-on (21.5 x 15.5 x 9 in, 22 lbs) from CAD $39 & 1st checked bag (50 lbs) CAD $49 Bare Fare.',
    keywords: 'Flair personal item size, Flair Airlines baggage fees, Flair Airlines allowance, Flair personal bag size, Flair Airlines carry on size, Flair sizer at gate',
    h1: 'Flair Airlines Baggage Fees, Allowance & Personal Item Size'
  },

  // ================= USA (11) =================
  {
    id: 'delta',
    slug: 'delta-air-lines-baggage',
    canonicalPath: '/airlines/delta-air-lines-baggage',
    aliases: ['delta-baggage', 'delta-airlines-baggage'],
    name: 'Delta Air Lines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'delta')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'delta')!,
    title: 'Delta Air Lines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Delta Air Lines baggage limits: carry-on dimensions (22 x 14 x 9 in), no maximum carry-on weight on most routes, $45 first / $55 second domestic checked bag fees, and Delta One allowances.',
    keywords: 'Delta Air Lines baggage allowance, Delta carry on size, Delta baggage fees, Delta carry on weight limit, Delta checked bag weight, Delta First Class bags',
    h1: 'Delta Air Lines Baggage Allowance & Fee Guide'
  },
  {
    id: 'american',
    slug: 'american-airlines-baggage',
    canonicalPath: '/airlines/american-airlines-baggage',
    aliases: ['american-baggage'],
    name: 'American Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'american')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'american')!,
    title: 'American Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'American Airlines baggage policies: carry-on sizer rules (22 x 14 x 9 in, no weight limit), Basic Economy carry-on rules, $45 online domestic checked bag fee ($50 Basic Economy), and oversize fees.',
    keywords: 'American Airlines baggage allowance, American Airlines carry on dimensions, American Airlines baggage fees, AA carry on weight limit, AA checked bag cost',
    h1: 'American Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'united',
    slug: 'united-airlines-baggage',
    canonicalPath: '/airlines/united-airlines-baggage',
    aliases: ['united-baggage'],
    name: 'United Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'united')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'united')!,
    title: 'United Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'United Airlines baggage rules: carry-on sizer size (22 x 14 x 9 in), Basic Economy personal item restrictions ($75 gate-handling fee), domestic checked baggage fees ($45 prepaid), and Premier waivers.',
    keywords: 'United Airlines baggage allowance, United carry on size, United baggage fees, United Basic Economy carry on, United checked bag weight limit, United Polaris bags',
    h1: 'United Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'southwest',
    slug: 'southwest-airlines-baggage',
    canonicalPath: '/airlines/southwest-airlines-baggage',
    aliases: ['southwest-baggage'],
    name: 'Southwest Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'southwest')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'southwest')!,
    title: 'Southwest Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Southwest Airlines baggage policy: Choice/Basic checked bag fees ($45 1st, $55 2nd), 2 free bags on Choice Extra, active-duty military waivers, free carry-on sizer dimensions (24 x 16 x 10 in), and 3rd bag fee ($125–$150).',
    keywords: 'Southwest Airlines baggage allowance, Southwest baggage fees 2026, Southwest carry on size, Southwest checked bag fee, Southwest luggage weight limit',
    h1: 'Southwest Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'jetblue',
    slug: 'jetblue-airways-baggage',
    canonicalPath: '/airlines/jetblue-airways-baggage',
    aliases: ['jetblue-baggage'],
    name: 'JetBlue Airways',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'jetblue')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'jetblue')!,
    title: 'JetBlue Airways Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'JetBlue baggage allowance: carry-on roller bag (22 x 14 x 9 in) included on all fares including Blue Basic, dynamic checked bag fees (~$50–$55 prepaid 1st bag, $70–$85 2nd bag), and Mint class perks.',
    keywords: 'JetBlue baggage allowance, JetBlue carry on dimensions, JetBlue baggage fees, Blue Basic carry on, JetBlue checked bag cost, JetBlue Mint luggage',
    h1: 'JetBlue Airways Baggage Allowance & Fee Guide'
  },
  {
    id: 'alaska',
    slug: 'alaska-airlines-baggage',
    canonicalPath: '/airlines/alaska-airlines-baggage',
    aliases: ['alaska-baggage'],
    name: 'Alaska Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'alaska')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'alaska')!,
    title: 'Alaska Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Alaska Airlines baggage allowance: 22 x 14 x 9 in carry-on (no weight limit), $35 first checked bag fee, 20-minute baggage delivery guarantee, and First Class baggage rules.',
    keywords: 'Alaska Airlines baggage allowance, Alaska Airlines carry on size, Alaska Airlines baggage fees, Alaska 20 minute baggage guarantee, Alaska checked bag weight',
    h1: 'Alaska Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'hawaiian',
    slug: 'hawaiian-airlines-baggage',
    canonicalPath: '/airlines/hawaiian-airlines-baggage',
    aliases: ['hawaiian-baggage'],
    name: 'Hawaiian Airlines',
    region: 'USA',
    countryLabel: 'United States (Hawaii)',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'hawaiian')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'hawaiian')!,
    title: 'Hawaiian Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Hawaiian Airlines baggage rules: strictly enforced 25 lbs (11.5 kg) carry-on weight limit (22 x 14 x 9 in), North America mainland ($45 1st / $55 2nd) and inter-island ($30 / $40) checked bag fees.',
    keywords: 'Hawaiian Airlines baggage allowance, Hawaiian Airlines carry on weight limit, Hawaiian baggage fees, interisland baggage cost, Hawaiian checked bag size',
    h1: 'Hawaiian Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'spirit',
    slug: 'spirit-airlines-baggage',
    canonicalPath: '/airlines/spirit-airlines-baggage',
    aliases: ['spirit-baggage'],
    name: 'Spirit Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'spirit')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'spirit')!,
    title: 'Spirit Airlines Baggage Allowance & Fees (Archived) | GateReady',
    metaDescription: 'Archived Spirit Airlines baggage reference (operations ceased May 2, 2026): 18 x 14 x 8 in personal item, 40 lb checked bag limit & historical $45 fee.',
    keywords: 'Spirit Airlines baggage allowance, Spirit carry on fee, Spirit personal item dimensions, Spirit checked bag 40 lbs limit, Spirit overweight baggage fees',
    h1: 'Spirit Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'frontier',
    slug: 'frontier-airlines-baggage',
    canonicalPath: '/airlines/frontier-airlines-baggage',
    aliases: ['frontier-baggage'],
    name: 'Frontier Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'frontier')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'frontier')!,
    title: 'Frontier Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Frontier Airlines baggage fees & limits: free personal item (18 x 14 x 8 in), strict 35 lbs carry-on cap, strict 40 lbs checked luggage limit, and gate sizer enforcement.',
    keywords: 'Frontier Airlines baggage allowance, Frontier carry on weight limit 35 lbs, Frontier checked bag 40 lbs, Frontier baggage fees, Frontier gate sizer',
    h1: 'Frontier Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'allegiant',
    slug: 'allegiant-air-baggage',
    canonicalPath: '/airlines/allegiant-air-baggage',
    aliases: ['allegiant-baggage'],
    name: 'Allegiant Air',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'allegiant')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'allegiant')!,
    title: 'Allegiant Air Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Allegiant Air baggage rules: free underseat personal item (16 x 15 x 7 in), paid carry-on fee (22 x 16 x 10 in), 50 lbs (23 kg) / 80 linear in checked bag weight limit, and overweight fees.',
    keywords: 'Allegiant Air baggage allowance, Allegiant carry on dimensions, Allegiant checked bag 50 lbs, Allegiant baggage fees, Allegiant personal item size',
    h1: 'Allegiant Air Baggage Allowance & Fee Guide'
  },
  {
    id: 'suncountry',
    slug: 'sun-country-airlines-baggage',
    canonicalPath: '/airlines/sun-country-airlines-baggage/',
    aliases: ['suncountry-baggage', 'sun-country-baggage'],
    name: 'Sun Country Airlines',
    region: 'USA',
    countryLabel: 'United States',
    flag: '🇺🇸',
    limits: airlineLimits.find((l) => l.id === 'suncountry')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'suncountry')!,
    title: 'Sun Country Baggage Fees & Personal Item Size | GateReady',
    metaDescription: 'Sun Country baggage: 17 x 13 x 9 in personal item free; overhead carry-on 24 x 16 x 11 in (35 lbs, from $30 USD); 1st checked bag (50 lbs) $35 USD online.',
    keywords: 'Sun Country Airlines baggage allowance, Sun Country baggage fees, Sun Country personal item size, Sun Country carry on fee, Sun Country checked bag weight',
    h1: 'Sun Country Baggage Fees, Allowance & Personal Item Size'
  },

  // ================= EUROPE (13) =================
  {
    id: 'britishairways',
    slug: 'british-airways-baggage',
    canonicalPath: '/airlines/british-airways-baggage',
    aliases: ['britishairways-baggage'],
    name: 'British Airways',
    region: 'Europe',
    countryLabel: 'United Kingdom',
    flag: '🇬🇧',
    limits: airlineLimits.find((l) => l.id === 'britishairways')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'britishairways')!,
    title: 'British Airways Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'British Airways baggage allowance: generous 50 lbs (23 kg) carry-on limit (22 x 18 x 10 in) plus 50 lbs personal item, checked baggage limits (23 kg / 32 kg), and fees.',
    keywords: 'British Airways baggage allowance, BA carry on weight limit 23kg, British Airways baggage fees, British Airways checked bag dimensions, BA Hand Baggage Only',
    h1: 'British Airways Baggage Allowance & Fee Guide'
  },
  {
    id: 'airfrance_klm',
    slug: 'air-france-klm-baggage',
    canonicalPath: '/airlines/air-france-klm-baggage',
    aliases: ['air-france-baggage', 'klm-baggage', 'airfrance-baggage'],
    name: 'Air France / KLM',
    region: 'Europe',
    countryLabel: 'France / Netherlands',
    flag: '🇫🇷',
    limits: airlineLimits.find((l) => l.id === 'airfrance')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airfrance_klm')!,
    title: 'Air France & KLM Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Air France and KLM baggage policies: combined 26.4 lbs (12 kg) weight limit for carry-on and personal item, Economy Light fees (€30 online), and Business 32 kg perks.',
    keywords: 'Air France baggage allowance, KLM baggage allowance, Air France carry on weight 12kg, KLM baggage fees, Air France checked bag weight, KLM Light fare',
    h1: 'Air France / KLM Baggage Allowance & Fee Guide'
  },
  {
    id: 'lufthansa',
    slug: 'lufthansa-baggage',
    canonicalPath: '/airlines/lufthansa-baggage',
    aliases: ['lufthansa-group-baggage', 'swiss-baggage', 'austrian-baggage'],
    name: 'Lufthansa Group (SWISS / Austrian)',
    region: 'Europe',
    countryLabel: 'Germany / Switzerland / Austria',
    flag: '🇩🇪',
    limits: airlineLimits.find((l) => l.id === 'lufthansa')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'lufthansa')!,
    title: 'Lufthansa Group Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Lufthansa Group (SWISS, Austrian) baggage limits: strict 17.6 lbs (8 kg) carry-on weight limit (21.6 x 15.7 x 9 in), Economy Light checked fees (€30), and gate weighing.',
    keywords: 'Lufthansa baggage allowance, SWISS baggage allowance, Austrian Airlines baggage, Lufthansa carry on weight limit 8kg, Lufthansa checked bag fees',
    h1: 'Lufthansa Group (SWISS / Austrian) Baggage Guide'
  },
  {
    id: 'ryanair',
    slug: 'ryanair-baggage',
    canonicalPath: '/airlines/ryanair-baggage',
    aliases: ['ryan-air-baggage'],
    name: 'Ryanair',
    region: 'Europe',
    countryLabel: 'Ireland',
    flag: '🇮🇪',
    limits: airlineLimits.find((l) => l.id === 'ryanair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'ryanair')!,
    title: 'Ryanair Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Ryanair baggage policy: free small personal underseat bag (40 x 30 x 20 cm), Priority & 2 Cabin Bags (10 kg overhead), checked bag fees (10kg & 20kg), and sizer fees.',
    keywords: 'Ryanair baggage allowance, Ryanair carry on dimensions, Ryanair priority boarding, Ryanair baggage fees, Ryanair 10kg checked bag, Ryanair sizer box',
    h1: 'Ryanair Baggage Allowance & Fee Guide'
  },
  {
    id: 'easyjet',
    slug: 'easyjet-baggage',
    canonicalPath: '/airlines/easyjet-baggage',
    aliases: ['easy-jet-baggage'],
    name: 'easyJet',
    region: 'Europe',
    countryLabel: 'United Kingdom',
    flag: '🇬🇧',
    limits: airlineLimits.find((l) => l.id === 'easyjet')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'easyjet')!,
    title: 'easyJet Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'easyJet baggage allowance: free under-seat cabin bag (45 x 36 x 20 cm, up to 15 kg), paid large overhead cabin bag (£15-£25), and hold luggage weights (15kg, 23kg, 32kg).',
    keywords: 'easyJet baggage allowance, easyJet cabin bag size, easyJet large cabin bag fee, easyJet baggage fees, easyJet hold luggage weight limit',
    h1: 'easyJet Baggage Allowance & Fee Guide'
  },
  {
    id: 'turkish',
    slug: 'turkish-airlines-baggage',
    canonicalPath: '/airlines/turkish-airlines-baggage',
    aliases: ['turkish-baggage'],
    name: 'Turkish Airlines',
    region: 'Europe',
    countryLabel: 'Turkey',
    flag: '🇹🇷',
    limits: airlineLimits.find((l) => l.id === 'turkish')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'turkish')!,
    title: 'Turkish Airlines Baggage Policy, Weight Limits & Fees | GateReady',
    metaDescription: 'Turkish Airlines baggage policy: 17.6 lbs (8 kg) carry-on, 2 free 23 kg Americas bags, EcoFly rules, sports gear, and baggage fee calculator.',
    keywords: 'Turkish Airlines baggage policy, Turkish Airlines baggage calculator, Turkish Airlines carry on weight 8kg, Turkish Airlines free baggage, Turkish Airlines checked bag',
    h1: 'Turkish Airlines Baggage Policy, Allowance & Fee Guide'
  },
  {
    id: 'iberia',
    slug: 'iberia-baggage',
    canonicalPath: '/airlines/iberia-baggage',
    aliases: ['iberia-airlines-baggage'],
    name: 'Iberia',
    region: 'Europe',
    countryLabel: 'Spain',
    flag: '🇪🇸',
    limits: airlineLimits.find((l) => l.id === 'iberia')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'iberia')!,
    title: 'Iberia Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Iberia baggage allowance: 22 x 15.7 x 9.8 in carry-on (22 lbs / 10 kg max in Tourist class), Basic unbundled checked fees (€25 online), and transatlantic baggage terms.',
    keywords: 'Iberia baggage allowance, Iberia carry on dimensions, Iberia baggage fees, Iberia checked bag weight, Iberia Basic fare luggage',
    h1: 'Iberia Baggage Allowance & Fee Guide'
  },
  {
    id: 'sas',
    slug: 'sas-baggage',
    canonicalPath: '/airlines/sas-baggage',
    aliases: ['scandinavian-airlines-baggage', 'scandinavian-airlines-sas-baggage'],
    name: 'Scandinavian Airlines (SAS)',
    region: 'Europe',
    countryLabel: 'Sweden / Denmark / Norway',
    flag: '🇸🇪',
    limits: airlineLimits.find((l) => l.id === 'sas')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'sas')!,
    title: 'Scandinavian Airlines (SAS) Baggage & Fees | GateReady',
    metaDescription: 'SAS Scandinavian Airlines baggage limits: 17.6 lbs (8 kg) carry-on weight limit (21.6 x 15.7 x 9 in), SAS Go Light fees (€30 online), and SAS Plus 32 kg baggage allowances.',
    keywords: 'SAS baggage allowance, Scandinavian Airlines carry on size, SAS baggage fees, SAS Go Light baggage, SAS checked bag weight limit',
    h1: 'Scandinavian Airlines (SAS) Baggage Guide'
  },
  {
    id: 'virgin',
    slug: 'virgin-atlantic-baggage',
    canonicalPath: '/airlines/virgin-atlantic-baggage',
    aliases: ['virgin-baggage', 'virginatlantic-baggage'],
    name: 'Virgin Atlantic',
    region: 'Europe',
    countryLabel: 'United Kingdom',
    flag: '🇬🇧',
    limits: airlineLimits.find((l) => l.id === 'virginatlantic')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'virgin')!,
    title: 'Virgin Atlantic Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Virgin Atlantic baggage policy: 22 lbs (10 kg) carry-on allowance (22 x 14 x 9 in), Economy Classic free 23 kg bag, Economy Light fees (~£80 / $100), and Upper Class allowances.',
    keywords: 'Virgin Atlantic baggage allowance, Virgin Atlantic carry on weight limit, Virgin Atlantic baggage fees, Virgin Atlantic Economy Light, Virgin Upper Class luggage',
    h1: 'Virgin Atlantic Baggage Allowance & Fee Guide'
  },
  {
    id: 'ita',
    slug: 'ita-airways-baggage',
    canonicalPath: '/airlines/ita-airways-baggage',
    aliases: ['ita-baggage', 'alitalia-baggage'],
    name: 'ITA Airways (Alitalia)',
    region: 'Europe',
    countryLabel: 'Italy',
    flag: '🇮🇹',
    limits: airlineLimits.find((l) => l.id === 'itaairways')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'ita')!,
    title: 'ITA Airways Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'ITA Airways (formerly Alitalia) baggage rules: strict 17.6 lbs (8 kg) carry-on weight limit (21.6 x 13.7 x 9.8 in), Light fare checked baggage fees (€30–€60+), and Business perks.',
    keywords: 'ITA Airways baggage allowance, ITA Airways carry on weight 8kg, ITA Airways baggage fees, Alitalia baggage rules, ITA checked bag size',
    h1: 'ITA Airways Baggage Allowance & Fee Guide'
  },
  {
    id: 'tap',
    slug: 'tap-air-portugal-baggage',
    canonicalPath: '/airlines/tap-air-portugal-baggage',
    aliases: ['tap-baggage'],
    name: 'TAP Air Portugal',
    region: 'Europe',
    countryLabel: 'Portugal',
    flag: '🇵🇹',
    limits: airlineLimits.find((l) => l.id === 'tap')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'tap')!,
    title: 'TAP Air Portugal Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'TAP Air Portugal baggage rules: 22 lbs (10 kg) Economy carry-on limit (55 x 40 x 25 cm), Discount fare checked baggage fees (€30+ online), and transatlantic Lisbon hub checked bag allowances.',
    keywords: 'TAP Air Portugal baggage allowance, TAP carry on weight limit 10kg, TAP baggage fees, TAP Discount fare baggage, TAP Portugal checked bag weight',
    h1: 'TAP Air Portugal Baggage Allowance & Fee Guide'
  },
  {
    id: 'finnair',
    slug: 'finnair-baggage',
    canonicalPath: '/airlines/finnair-baggage',
    aliases: ['finn-air-baggage'],
    name: 'Finnair',
    region: 'Europe',
    countryLabel: 'Finland',
    flag: '🇫🇮',
    limits: airlineLimits.find((l) => l.id === 'finnair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'finnair')!,
    title: 'Finnair Baggage Policy: Allowance & Fees | GateReady',
    metaDescription: 'Finnair baggage policy: 55 x 40 x 23 cm carry-on (17.6 lbs / 8 kg combined), 1st checked bag 23 kg included on Classic/Flex or €30 on Superlight/Light.',
    keywords: 'Finnair baggage policy, Finnair baggage allowance, Finnair carry on weight limit 8kg, Finnair Superlight baggage, Finnair baggage fees, Finnair sports equipment',
    h1: 'Finnair Baggage Policy: Allowance, Weight Limits & Fees'
  },
  {
    id: 'wizzair',
    slug: 'wizz-air-baggage',
    canonicalPath: '/airlines/wizz-air-baggage',
    aliases: ['wizz-baggage'],
    name: 'Wizz Air',
    region: 'Europe',
    countryLabel: 'Hungary',
    flag: '🇭🇺',
    limits: airlineLimits.find((l) => l.id === 'wizzair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'wizzair')!,
    title: 'Wizz Air Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Wizz Air baggage allowance: free underseat bag (40 x 30 x 20 cm, up to 10 kg), WIZZ Priority overhead trolley (10 kg), and tiered checked luggage options (10kg, 20kg, 26kg, 32kg).',
    keywords: 'Wizz Air baggage allowance, Wizz Air carry on size, Wizz Priority baggage fee, Wizz Air 10kg checked bag, Wizz Air baggage fees',
    h1: 'Wizz Air Baggage Allowance & Fee Guide'
  },

  // ================= ASIA, MIDDLE EAST & PACIFIC (13) =================
  {
    id: 'singapore',
    slug: 'singapore-airlines-baggage',
    canonicalPath: '/airlines/singapore-airlines-baggage',
    aliases: ['singapore-baggage'],
    name: 'Singapore Airlines',
    region: 'Asia',
    countryLabel: 'Singapore',
    flag: '🇸🇬',
    limits: airlineLimits.find((l) => l.id === 'singapore')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'singapore')!,
    title: 'Singapore Airlines Baggage Rules, Allowance & Fees | GateReady',
    metaDescription: 'Singapore Airlines baggage rules: 15.4 lbs (7 kg) carry-on (1 Economy, 2 Business), 25–30 kg or 2 free 23 kg US/Canada bags, and sports equipment rules.',
    keywords: 'Singapore Airlines baggage rules, Singapore Airlines baggage allowance, Singapore Airlines carry on weight 7kg, Singapore Airlines free checked bags, Singapore Airlines sports equipment',
    h1: 'Singapore Airlines Baggage Rules, Allowance & Fees'
  },
  {
    id: 'ana',
    slug: 'ana-baggage',
    canonicalPath: '/airlines/ana-baggage',
    aliases: ['all-nippon-airways-baggage', 'all-nippon-airways-ana-baggage'],
    name: 'All Nippon Airways (ANA)',
    region: 'Asia',
    countryLabel: 'Japan',
    flag: '🇯🇵',
    limits: airlineLimits.find((l) => l.id === 'ana')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'ana')!,
    title: 'All Nippon Airways (ANA) Baggage & Fees | GateReady',
    metaDescription: 'ANA baggage allowance: 2 FREE checked bags up to 50 lbs (23 kg) each in international Economy, 22 lbs (10 kg) combined carry-on weight limit, and Business 32 kg terms.',
    keywords: 'ANA baggage allowance, All Nippon Airways 2 free bags, ANA carry on weight limit 10kg, ANA baggage fees, ANA checked luggage size',
    h1: 'All Nippon Airways (ANA) Baggage Guide'
  },
  {
    id: 'jal',
    slug: 'japan-airlines-baggage',
    canonicalPath: '/airlines/japan-airlines-baggage',
    aliases: ['jal-baggage', 'japan-airlines-jal-baggage'],
    name: 'Japan Airlines (JAL)',
    region: 'Asia',
    countryLabel: 'Japan',
    flag: '🇯🇵',
    limits: airlineLimits.find((l) => l.id === 'japanairlines')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'jal')!,
    title: 'Japan Airlines (JAL) Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'JAL baggage policy: 2 FREE 50 lb (23 kg) checked bags on international flights, 22 lbs (10 kg) carry-on allowance (22 x 16 x 10 in), and Business Class 3-bag allowance.',
    keywords: 'Japan Airlines baggage allowance, JAL 2 free checked bags, JAL carry on weight 10kg, JAL baggage fees, Japan Airlines checked luggage dimensions',
    h1: 'Japan Airlines (JAL) Baggage Allowance & Fee Guide'
  },
  {
    id: 'cathay',
    slug: 'cathay-pacific-baggage',
    canonicalPath: '/airlines/cathay-pacific-baggage',
    aliases: ['cathay-baggage'],
    name: 'Cathay Pacific',
    region: 'Asia',
    countryLabel: 'Hong Kong',
    flag: '🇭🇰',
    limits: airlineLimits.find((l) => l.id === 'cathaypacific')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'cathay')!,
    title: 'Cathay Pacific Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Cathay Pacific baggage rules: strictly weighed 15.4 lbs (7 kg) carry-on limit, 2 FREE checked bags (23 kg each) to/from the Americas, and gate check-in weigh-ins at HKG.',
    keywords: 'Cathay Pacific baggage allowance, Cathay Pacific carry on weight 7kg, Cathay Pacific 2 checked bags free, Cathay Pacific baggage fees',
    h1: 'Cathay Pacific Baggage Allowance & Fee Guide'
  },
  {
    id: 'koreanair',
    slug: 'korean-air-baggage',
    canonicalPath: '/airlines/korean-air-baggage',
    aliases: ['korean-baggage'],
    name: 'Korean Air',
    region: 'Asia',
    countryLabel: 'South Korea',
    flag: '🇰🇷',
    limits: airlineLimits.find((l) => l.id === 'koreanair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'koreanair')!,
    title: 'Korean Air Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Korean Air baggage limits: 22 lbs (10 kg) total carry-on weight (21.6 x 15.7 x 7.8 in), 2 FREE checked bags (23 kg each) on Americas routes, and Prestige Class 32 kg perks.',
    keywords: 'Korean Air baggage allowance, Korean Air carry on weight limit 10kg, Korean Air free checked bags, Korean Air baggage fees, Prestige Class baggage',
    h1: 'Korean Air Baggage Allowance & Fee Guide'
  },
  {
    id: 'eva',
    slug: 'eva-air-baggage',
    canonicalPath: '/airlines/eva-air-baggage',
    aliases: ['eva-baggage'],
    name: 'EVA Air',
    region: 'Asia',
    countryLabel: 'Taiwan',
    flag: '🇹🇼',
    limits: airlineLimits.find((l) => l.id === 'evaair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'eva')!,
    title: 'EVA Air Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'EVA Air baggage guidelines: 15.4 lbs (7 kg) carry-on cap (22 x 14 x 9 in), 2 FREE checked bags up to 50 lbs (23 kg) on transpacific flights, and Royal Laurel allowances.',
    keywords: 'EVA Air baggage allowance, EVA Air carry on weight limit 7kg, EVA Air 2 free checked bags, EVA Air baggage fees, Royal Laurel luggage',
    h1: 'EVA Air Baggage Allowance & Fee Guide'
  },
  {
    id: 'emirates',
    slug: 'emirates-baggage',
    canonicalPath: '/airlines/emirates-baggage',
    aliases: ['emirates-airlines-baggage'],
    name: 'Emirates',
    region: 'Asia',
    countryLabel: 'United Arab Emirates',
    flag: '🇦🇪',
    limits: airlineLimits.find((l) => l.id === 'emirates')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'emirates')!,
    title: 'Emirates Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Emirates baggage rules: strict 15.4 lbs (7 kg) carry-on limit in Economy (22 x 15 x 8 in), 2 FREE checked bags up to 50 lbs (23 kg) to/from Americas, and Business perks.',
    keywords: 'Emirates baggage allowance, Emirates carry on weight 7kg, Emirates checked bag weight limit, Emirates free baggage, Emirates baggage fees',
    h1: 'Emirates Baggage Allowance & Fee Guide'
  },
  {
    id: 'qantas',
    slug: 'qantas-baggage',
    canonicalPath: '/airlines/qantas-baggage',
    aliases: ['qantas-airways-baggage'],
    name: 'Qantas',
    region: 'Asia',
    countryLabel: 'Australia',
    flag: '🇦🇺',
    limits: airlineLimits.find((l) => l.id === 'qantas')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'qantas')!,
    title: 'Qantas Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Qantas baggage allowance: strictly enforced 15.4 lbs (7 kg) carry-on weight limit across Australia, 2 FREE checked bags on USA/Canada transpacific routes, and domestic limits.',
    keywords: 'Qantas baggage allowance, Qantas carry on weight limit 7kg, Qantas free checked baggage, Qantas baggage fees, Australian domestic baggage weight',
    h1: 'Qantas Baggage Allowance & Fee Guide'
  },
  {
    id: 'qatar',
    slug: 'qatar-airways-baggage',
    canonicalPath: '/airlines/qatar-airways-baggage',
    aliases: ['qatar-baggage'],
    name: 'Qatar Airways',
    region: 'Asia',
    countryLabel: 'Qatar',
    flag: '🇶🇦',
    limits: airlineLimits.find((l) => l.id === 'qatarairways')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'qatar')!,
    title: 'Qatar Airways Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Qatar Airways baggage rules: strict 15.4 lbs (7 kg) carry-on weight limit (20 x 15 x 10 in), 2 FREE checked bags up to 50 lbs (23 kg) each on Americas routes, and excess fees.',
    keywords: 'Qatar Airways baggage allowance, Qatar Airways carry on weight 7kg, Qatar Airways free checked bags, Qatar Airways baggage fees, Hamad hub baggage',
    h1: 'Qatar Airways Baggage Allowance & Fee Guide'
  },
  {
    id: 'etihad',
    slug: 'etihad-airways-baggage',
    canonicalPath: '/airlines/etihad-airways-baggage',
    aliases: ['etihad-baggage'],
    name: 'Etihad Airways',
    region: 'Asia',
    countryLabel: 'United Arab Emirates',
    flag: '🇦🇪',
    limits: airlineLimits.find((l) => l.id === 'etihad')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'etihad')!,
    title: 'Etihad Airways Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Etihad Airways baggage policy: 15.4 lbs (7 kg) carry-on limit (22 x 14 x 9 in), 2 FREE checked bags up to 50 lbs (23 kg) on USA & Canada routes, and Business 32 kg terms.',
    keywords: 'Etihad Airways baggage allowance, Etihad carry on weight limit 7kg, Etihad free checked bags, Etihad baggage fees, Abu Dhabi baggage allowance',
    h1: 'Etihad Airways Baggage Allowance & Fee Guide'
  },
  {
    id: 'airindia',
    slug: 'air-india-baggage',
    canonicalPath: '/airlines/air-india-baggage',
    aliases: ['airindia-baggage'],
    name: 'Air India',
    region: 'Asia',
    countryLabel: 'India',
    flag: '🇮🇳',
    limits: airlineLimits.find((l) => l.id === 'airindia')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airindia')!,
    title: 'Air India Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Air India baggage allowance: 15.4 lbs (7 kg) carry-on limit (21.6 x 15.7 x 7.8 in), 2 FREE checked bags (23 kg each) on nonstop USA/Canada flights, and Executive Class terms.',
    keywords: 'Air India baggage allowance, Air India carry on weight 7kg, Air India 2 free checked bags USA, Air India baggage fees, Air India international luggage',
    h1: 'Air India Baggage Allowance & Fee Guide'
  },
  {
    id: 'asiana',
    slug: 'asiana-airlines-baggage',
    canonicalPath: '/airlines/asiana-airlines-baggage',
    aliases: ['asiana-baggage'],
    name: 'Asiana Airlines',
    region: 'Asia',
    countryLabel: 'South Korea',
    flag: '🇰🇷',
    limits: airlineLimits.find((l) => l.id === 'asiana')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'asiana')!,
    title: 'Asiana Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Asiana Airlines baggage policy: generous 22 lbs (10 kg) carry-on weight limit (total 45 linear in), 2 FREE checked bags up to 50 lbs (23 kg) on Americas routes, and fees.',
    keywords: 'Asiana Airlines baggage allowance, Asiana carry on weight limit 10kg, Asiana 2 free checked bags, Asiana baggage fees, Seoul Incheon baggage limits',
    h1: 'Asiana Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'vietnam',
    slug: 'vietnam-airlines-baggage',
    canonicalPath: '/airlines/vietnam-airlines-baggage',
    aliases: ['vietnam-baggage', 'vietnamairlines-baggage'],
    name: 'Vietnam Airlines',
    region: 'Asia',
    countryLabel: 'Vietnam',
    flag: '🇻🇳',
    limits: airlineLimits.find((l) => l.id === 'vietnamairlines')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'vietnam')!,
    title: 'Vietnam Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Vietnam Airlines baggage limits: combined 26.4 lbs (12 kg) carry-on and accessory limit, 1-2 free checked bags (23 kg each) on long-haul routes, and Business Class perks.',
    keywords: 'Vietnam Airlines baggage allowance, Vietnam Airlines carry on weight 12kg, Vietnam Airlines free baggage, Vietnam Airlines baggage fees',
    h1: 'Vietnam Airlines Baggage Allowance & Fee Guide'
  },
  // ================= EXPANDED GLOBAL AIRLINES (14) =================
  {
    id: 'ethiopian',
    slug: 'ethiopian-airlines-baggage',
    canonicalPath: '/airlines/ethiopian-airlines-baggage',
    aliases: ['ethiopian-baggage'],
    name: 'Ethiopian Airlines',
    region: 'Africa',
    countryLabel: 'Ethiopia',
    flag: '🇪🇹',
    limits: airlineLimits.find((l) => l.id === 'ethiopian')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'ethiopian')!,
    title: 'Ethiopian Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Ethiopian Airlines baggage allowance: 15.4 lbs (7 kg) carry-on (21.6 x 15.7 x 9 in), 2 FREE checked bags up to 50 lbs (23 kg) each on North America flights, and Cloud Nine terms.',
    keywords: 'Ethiopian Airlines baggage allowance, Ethiopian Airlines carry on weight 7kg, Ethiopian Airlines 2 free checked bags, Ethiopian Airlines baggage fees',
    h1: 'Ethiopian Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'aerlingus',
    slug: 'aer-lingus-baggage',
    canonicalPath: '/airlines/aer-lingus-baggage',
    aliases: ['aerlingus-baggage'],
    name: 'Aer Lingus',
    region: 'Europe',
    countryLabel: 'Ireland',
    flag: '🇮🇪',
    limits: airlineLimits.find((l) => l.id === 'aerlingus')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'aerlingus')!,
    title: 'Aer Lingus Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Aer Lingus baggage rules: 22 lbs (10 kg) carry-on (21.5 x 15.5 x 9.5 in), free personal item (10 x 13 x 8 in), 1 free checked bag on Transatlantic Smart/Flex, and Saver fees.',
    keywords: 'Aer Lingus baggage allowance, Aer Lingus carry on size 10kg, Aer Lingus checked bag fees, Aer Lingus Saver carry on fee',
    h1: 'Aer Lingus Baggage Allowance & Fee Guide'
  },
  {
    id: 'lot',
    slug: 'lot-polish-airlines-baggage',
    canonicalPath: '/airlines/lot-polish-airlines-baggage',
    aliases: ['lot-baggage'],
    name: 'LOT Polish Airlines',
    region: 'Europe',
    countryLabel: 'Poland',
    flag: '🇵🇱',
    limits: airlineLimits.find((l) => l.id === 'lot')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'lot')!,
    title: 'LOT Polish Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'LOT Polish Airlines baggage policy: 17.6 lbs (8 kg) carry-on (21.6 x 15.7 x 9 in), 1 free 50 lb (23 kg) checked bag on long-haul Standard/Flex, and Economy Saver fees.',
    keywords: 'LOT Polish Airlines baggage allowance, LOT carry on weight 8kg, LOT checked baggage fee, LOT Economy Saver bag',
    h1: 'LOT Polish Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'icelandair',
    slug: 'icelandair-baggage',
    canonicalPath: '/airlines/icelandair-baggage',
    aliases: ['icelandair-airlines-baggage'],
    name: 'Icelandair',
    region: 'Europe',
    countryLabel: 'Iceland',
    flag: '🇮🇸',
    limits: airlineLimits.find((l) => l.id === 'icelandair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'icelandair')!,
    title: 'Icelandair Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Icelandair baggage guidelines: free 22 lbs (10 kg) carry-on on all Economy fares (21.6 x 15.7 x 7.8 in), 1 free checked bag on Standard/Flex, and Economy Light fees.',
    keywords: 'Icelandair baggage allowance, Icelandair carry on weight 10kg, Icelandair Economy Light checked bag fee, Icelandair Saga Premium baggage',
    h1: 'Icelandair Baggage Allowance & Fee Guide'
  },
  {
    id: 'philippineairlines',
    slug: 'philippine-airlines-baggage',
    canonicalPath: '/airlines/philippine-airlines-baggage',
    aliases: ['pal-baggage'],
    name: 'Philippine Airlines',
    region: 'Asia',
    countryLabel: 'Philippines',
    flag: '🇵🇭',
    limits: airlineLimits.find((l) => l.id === 'philippineairlines')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'philippineairlines')!,
    title: 'Philippine Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Philippine Airlines baggage policy: strict 15.4 lbs (7 kg) carry-on (22 x 14 x 9 in), 2 FREE checked bags (23–25 kg) on USA and Canada routes, and Mabuhay Business perks.',
    keywords: 'Philippine Airlines baggage allowance, PAL carry on weight 7kg, Philippine Airlines 2 free bags USA Canada, PAL baggage fees',
    h1: 'Philippine Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'aeromexico',
    slug: 'aeromexico-baggage',
    canonicalPath: '/airlines/aeromexico-baggage',
    aliases: ['aeromexico-airlines-baggage'],
    name: 'Aeroméxico',
    region: 'Latin America',
    countryLabel: 'Mexico',
    flag: '🇲🇽',
    limits: airlineLimits.find((l) => l.id === 'aeromexico')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'aeromexico')!,
    title: 'Aeroméxico Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Aeroméxico baggage rules: combined 22 lbs (10 kg) Basic or 33 lbs (15 kg) Classic carry-on allowance, $45 1st checked bag on US/Canada–Mexico routes, and long-haul inclusions.',
    keywords: 'Aeromexico baggage allowance, Aeromexico carry on weight 10kg 15kg, Aeromexico checked bag fees, Aeromexico Basic fare baggage',
    h1: 'Aeroméxico Baggage Allowance & Fee Guide'
  },
  {
    id: 'copa',
    slug: 'copa-airlines-baggage',
    canonicalPath: '/airlines/copa-airlines-baggage',
    aliases: ['copa-baggage'],
    name: 'Copa Airlines',
    region: 'Latin America',
    countryLabel: 'Panama',
    flag: '🇵🇦',
    limits: airlineLimits.find((l) => l.id === 'copa')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'copa')!,
    title: 'Copa Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Copa Airlines baggage allowance: free 22 lbs (10 kg) carry-on on all fares including Basic (22 x 14 x 10 in), 1 free checked bag on Economy Classic, and Classic vs Basic fees.',
    keywords: 'Copa Airlines baggage allowance, Copa Airlines carry on weight 10kg, Copa Airlines checked bag fee, Copa Economy Classic baggage',
    h1: 'Copa Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'latam',
    slug: 'latam-airlines-baggage',
    canonicalPath: '/airlines/latam-airlines-baggage',
    aliases: ['latam-baggage'],
    name: 'LATAM Airlines',
    region: 'Latin America',
    countryLabel: 'Chile / Brazil',
    flag: '🇨🇱',
    limits: airlineLimits.find((l) => l.id === 'latam')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'latam')!,
    title: 'LATAM Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'LATAM Airlines baggage rules: 26.4 lbs (12 kg) carry-on on Light/Standard/Full (Basic personal item only), 1 free checked bag on North–South America Standard/Full, and fees.',
    keywords: 'LATAM Airlines baggage allowance, LATAM carry on weight 12kg, LATAM Basic personal item, LATAM checked bag fees',
    h1: 'LATAM Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'avianca',
    slug: 'avianca-baggage',
    canonicalPath: '/airlines/avianca-baggage',
    aliases: ['avianca-airlines-baggage'],
    name: 'Avianca',
    region: 'Latin America',
    countryLabel: 'Colombia',
    flag: '🇨🇴',
    limits: airlineLimits.find((l) => l.id === 'avianca')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'avianca')!,
    title: 'Avianca Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Avianca baggage policy: 22 lbs (10 kg) carry-on on Classic/Flex (Basic & Light personal item only), 1 free checked bag on North–South America Classic/Flex, and fee tables.',
    keywords: 'Avianca baggage allowance, Avianca carry on size 10kg, Avianca Basic personal item only, Avianca checked baggage fees',
    h1: 'Avianca Baggage Allowance & Fee Guide'
  },
  {
    id: 'airchina',
    slug: 'air-china-baggage',
    canonicalPath: '/airlines/air-china-baggage',
    aliases: ['airchina-baggage'],
    name: 'Air China',
    region: 'Asia',
    countryLabel: 'China',
    flag: '🇨🇳',
    limits: airlineLimits.find((l) => l.id === 'airchina')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airchina')!,
    title: 'Air China Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Air China baggage allowance: strict 11 lbs (5 kg) Economy carry-on limit (21.6 x 15.7 x 7.8 in), 1–2 FREE 50 lb (23 kg) checked bags on North America routes, and Business perks.',
    keywords: 'Air China baggage allowance, Air China carry on weight 5kg, Air China checked baggage North America, Air China baggage fees',
    h1: 'Air China Baggage Allowance & Fee Guide'
  },
  {
    id: 'chinasouthern',
    slug: 'china-southern-airlines-baggage',
    canonicalPath: '/airlines/china-southern-airlines-baggage',
    aliases: ['china-southern-baggage', 'chinasouthern-baggage'],
    name: 'China Southern Airlines',
    region: 'Asia',
    countryLabel: 'China',
    flag: '🇨🇳',
    limits: airlineLimits.find((l) => l.id === 'chinasouthern')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'chinasouthern')!,
    title: 'China Southern Airlines Baggage & Fees – GateReady Guide',
    metaDescription: 'China Southern Airlines baggage rules: 17.6 lbs (8 kg) carry-on (21.6 x 15.7 x 7.8 in), 2 FREE checked bags up to 50 lbs (23 kg) on North America Standard/Flex, and Saver/Light rules.',
    keywords: 'China Southern Airlines baggage allowance, China Southern carry on 8kg, China Southern 2 free checked bags, China Southern baggage fees',
    h1: 'China Southern Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'chinaeastern',
    slug: 'china-eastern-airlines-baggage',
    canonicalPath: '/airlines/china-eastern-airlines-baggage',
    aliases: ['china-eastern-baggage', 'chinaeastern-baggage'],
    name: 'China Eastern Airlines',
    region: 'Asia',
    countryLabel: 'China',
    flag: '🇨🇳',
    limits: airlineLimits.find((l) => l.id === 'chinaeastern')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'chinaeastern')!,
    title: 'China Eastern Airlines Baggage & Fees – GateReady Guide',
    metaDescription: 'China Eastern Airlines baggage allowance: 17.6 lbs (8 kg) carry-on (21.6 x 15.7 x 7.8 in), 1–2 FREE checked bags on Standard/Flex North America routes, and Basic Economy rules.',
    keywords: 'China Eastern Airlines baggage allowance, China Eastern carry on 8kg, China Eastern checked baggage North America, China Eastern baggage fees',
    h1: 'China Eastern Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'chinaairlines',
    slug: 'china-airlines-baggage',
    canonicalPath: '/airlines/china-airlines-baggage',
    aliases: ['chinaairlines-baggage'],
    name: 'China Airlines',
    region: 'Asia',
    countryLabel: 'Taiwan',
    flag: '🇹🇼',
    limits: airlineLimits.find((l) => l.id === 'chinaairlines')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'chinaairlines')!,
    title: 'China Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'China Airlines baggage policy: 15.4 lbs (7 kg) carry-on (22 x 14 x 9 in), 2 FREE 50 lb (23 kg) checked bags on US/Canada/Europe Basic, Standard & Flex fares, and Business perks.',
    keywords: 'China Airlines baggage allowance, China Airlines carry on weight 7kg, China Airlines 2 free checked bags, China Airlines Taiwan baggage fees',
    h1: 'China Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'indigo',
    slug: 'indigo-baggage',
    canonicalPath: '/airlines/indigo-baggage',
    aliases: ['indigo-airlines-baggage'],
    name: 'IndiGo',
    region: 'Asia',
    countryLabel: 'India',
    flag: '🇮🇳',
    limits: airlineLimits.find((l) => l.id === 'indigo')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'indigo')!,
    title: 'IndiGo Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'IndiGo baggage rules: strict 15.4 lbs (7 kg) carry-on + 3 kg personal bag, 15 kg domestic (20–30 kg international) Weight Concept checked allowance, and prepaid ₹ INR fee tables.',
    keywords: 'IndiGo baggage allowance, IndiGo carry on weight 7kg, IndiGo 15kg domestic baggage, IndiGo excess baggage fees INR',
    h1: 'IndiGo Baggage Allowance & Fee Guide'
  },
  {
    id: 'airasia',
    slug: 'airasia-baggage',
    canonicalPath: '/airlines/airasia-baggage',
    aliases: ['air-asia-baggage'],
    name: 'AirAsia',
    region: 'Asia',
    countryLabel: 'Malaysia',
    flag: '🇲🇾',
    limits: airlineLimits.find((l) => l.id === 'airasia')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airasia')!,
    title: 'AirAsia Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'AirAsia baggage allowance & fees: 22 x 14 x 9 in carry-on (7 kg combined), 40 x 30 x 10 cm personal item, and MYR prepaid checked weight tiers.',
    keywords: 'AirAsia baggage allowance, AirAsia 7kg carry on limit, AirAsia personal item size, AirAsia checked baggage fees MYR',
    h1: 'AirAsia Baggage Allowance & Fee Guide'
  },
  {
    id: 'thaiairways',
    slug: 'thai-airways-baggage',
    canonicalPath: '/airlines/thai-airways-baggage',
    aliases: ['thaiairways-baggage'],
    name: 'Thai Airways',
    region: 'Asia',
    countryLabel: 'Thailand',
    flag: '🇹🇭',
    limits: airlineLimits.find((l) => l.id === 'thaiairways')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'thaiairways')!,
    title: 'Thai Airways Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Thai Airways baggage allowance & fees: 56 x 45 x 25 cm (7 kg) carry-on, 23 kg Economy checked (2 x 23 kg US/Canada), and Royal Silk rules.',
    keywords: 'Thai Airways baggage allowance, Thai Airways carry on 7kg, Thai Airways 23kg checked baggage, Thai Airways Royal Silk baggage',
    h1: 'Thai Airways Baggage Allowance & Fee Guide'
  },
  {
    id: 'malaysiaairlines',
    slug: 'malaysia-airlines-baggage',
    canonicalPath: '/airlines/malaysia-airlines-baggage',
    aliases: ['malaysiaairlines-baggage'],
    name: 'Malaysia Airlines',
    region: 'Asia',
    countryLabel: 'Malaysia',
    flag: '🇲🇾',
    limits: airlineLimits.find((l) => l.id === 'malaysiaairlines')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'malaysiaairlines')!,
    title: 'Malaysia Airlines Baggage & Fees – GateReady Guide',
    metaDescription: 'Malaysia Airlines baggage rules: 56 x 36 x 23 cm (7 kg) carry-on, Economy Lite 10 kg / Basic 20–25 kg / Flex 35 kg Weight Concept.',
    keywords: 'Malaysia Airlines baggage allowance, Malaysia Airlines Economy Lite 10kg, Malaysia Airlines 7kg carry on, Malaysia Airlines weight concept',
    h1: 'Malaysia Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'egyptair',
    slug: 'egyptair-baggage',
    canonicalPath: '/airlines/egyptair-baggage',
    aliases: ['egypt-air-baggage', 'egypt-airways-baggage'],
    name: 'EgyptAir',
    region: 'Africa',
    countryLabel: 'Egypt',
    flag: '🇪🇬',
    limits: airlineLimits.find((l) => l.id === 'egyptair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'egyptair')!,
    title: 'EgyptAir Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'EgyptAir baggage allowance: 55 x 40 x 23 cm (8 kg) carry-on, 1 free 23 kg bag (2 x 23 kg free North America), and excess fees.',
    keywords: 'EgyptAir baggage allowance, EgyptAir 8kg carry on, EgyptAir 2 free checked bags North America, EgyptAir baggage fees',
    h1: 'EgyptAir Baggage Allowance & Fee Guide'
  },
  {
    id: 'royalairmaroc',
    slug: 'royal-air-maroc-baggage',
    canonicalPath: '/airlines/royal-air-maroc-baggage',
    aliases: ['royalairmaroc-baggage', 'ram-baggage'],
    name: 'Royal Air Maroc',
    region: 'Africa',
    countryLabel: 'Morocco',
    flag: '🇲🇦',
    limits: airlineLimits.find((l) => l.id === 'royalairmaroc')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'royalairmaroc')!,
    title: 'Royal Air Maroc Baggage & Fees – GateReady Guide',
    metaDescription: 'Royal Air Maroc baggage policy: 55 x 40 x 25 cm (10 kg) carry-on, 40 x 30 x 15 cm personal item, Economy Classic vs Essential checked rules.',
    keywords: 'Royal Air Maroc baggage allowance, RAM 10kg carry on, Royal Air Maroc Economy Essential fees, Royal Air Maroc North America',
    h1: 'Royal Air Maroc Baggage Allowance & Fee Guide'
  },
  {
    id: 'saudia',
    slug: 'saudia-baggage',
    canonicalPath: '/airlines/saudia-baggage',
    aliases: ['saudi-arabian-airlines-baggage'],
    name: 'Saudia',
    region: 'Asia',
    countryLabel: 'Saudi Arabia',
    flag: '🇸🇦',
    limits: airlineLimits.find((l) => l.id === 'saudia')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'saudia')!,
    title: 'Saudia Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Saudia baggage rules: 56 x 45 x 25 cm (7 kg) Guest carry-on, 1–2 free 23 kg checked bags (2 x 23 kg US/Canada), and Business limits.',
    keywords: 'Saudia baggage allowance, Saudia 7kg carry on, Saudia US Canada 2 free checked bags, Saudia Guest Basic baggage',
    h1: 'Saudia Baggage Allowance & Fee Guide'
  },
  {
    id: 'airnewzealand',
    slug: 'air-new-zealand-baggage',
    canonicalPath: '/airlines/air-new-zealand-baggage',
    aliases: ['airnewzealand-baggage'],
    name: 'Air New Zealand',
    region: 'Asia',
    countryLabel: 'New Zealand',
    flag: '🇳🇿',
    limits: airlineLimits.find((l) => l.id === 'airnewzealand')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airnewzealand')!,
    title: 'Air New Zealand Baggage & Fees – GateReady Guide',
    metaDescription: 'Air New Zealand baggage allowance: 7 kg carry-on (118 linear cm), 35 x 30 x 15 cm personal item, Seat vs Seat+Bag & CAD international fees.',
    keywords: 'Air New Zealand baggage allowance, Air New Zealand 7kg carry on, Air New Zealand Seat vs Seat+Bag, Air New Zealand Canada fees',
    h1: 'Air New Zealand Baggage Allowance & Fee Guide'
  },
  {
    id: 'virginaustralia',
    slug: 'virgin-australia-baggage',
    canonicalPath: '/airlines/virgin-australia-baggage',
    aliases: ['virginaustralia-baggage'],
    name: 'Virgin Australia',
    region: 'Asia',
    countryLabel: 'Australia',
    flag: '🇦🇺',
    limits: airlineLimits.find((l) => l.id === 'virginaustralia')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'virginaustralia')!,
    title: 'Virgin Australia Baggage & Fees – GateReady Guide',
    metaDescription: 'Virgin Australia baggage rules: 56 x 36 x 23 cm (8 kg) carry-on, 45 x 33 x 20 cm personal item, Economy Lite vs Choice & Flex 23 kg rules.',
    keywords: 'Virgin Australia baggage allowance, Virgin Australia 8kg carry on, Virgin Australia Lite vs Choice, Virgin Australia checked bag AUD',
    h1: 'Virgin Australia Baggage Allowance & Fee Guide'
  },
  {
    id: 'cebupacific',
    slug: 'cebu-pacific-baggage',
    canonicalPath: '/airlines/cebu-pacific-baggage',
    aliases: ['cebupacific-baggage'],
    name: 'Cebu Pacific',
    region: 'Asia',
    countryLabel: 'Philippines',
    flag: '🇵🇭',
    limits: airlineLimits.find((l) => l.id === 'cebupacific')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'cebupacific')!,
    title: 'Cebu Pacific Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Cebu Pacific baggage rules: 56 x 36 x 23 cm carry-on (10 kg combined), 35 x 20 x 20 cm under-seat bag, GO Basic vs GO Easy prepaid PHP fees.',
    keywords: 'Cebu Pacific baggage allowance, Cebu Pacific 10kg hand carry, Cebu Pacific GO Basic vs GO Easy, Cebu Pacific baggage fees PHP',
    h1: 'Cebu Pacific Baggage Allowance & Fee Guide'
  },
  {
    id: 'norwegian',
    slug: 'norwegian-air-baggage',
    canonicalPath: '/airlines/norwegian-air-baggage',
    aliases: ['norwegian-baggage', 'norwegian-air-shuttle-baggage'],
    name: 'Norwegian Air Shuttle',
    region: 'Europe',
    countryLabel: 'Norway',
    flag: '🇳🇴',
    limits: airlineLimits.find((l) => l.id === 'norwegian')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'norwegian')!,
    title: 'Norwegian Air Shuttle Baggage & Fees – GateReady Guide',
    metaDescription: 'Norwegian Air Shuttle baggage rules: 40 x 30 x 20 cm free under-seat bag on LowFare, overhead 10 kg cabin add-on, LowFare+ & Flex 23 kg rules.',
    keywords: 'Norwegian Air baggage allowance, Norwegian LowFare underseat bag, Norwegian LowFare+ checked baggage, Norwegian carry on fee EUR',
    h1: 'Norwegian Air Shuttle Baggage Allowance & Fee Guide'
  },
  {
    id: 'brussels',
    slug: 'brussels-airlines-baggage',
    canonicalPath: '/airlines/brussels-airlines-baggage',
    aliases: ['brussels-baggage'],
    name: 'Brussels Airlines',
    region: 'Europe',
    countryLabel: 'Belgium',
    flag: '🇧🇪',
    limits: airlineLimits.find((l) => l.id === 'brussels')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'brussels')!,
    title: 'Brussels Airlines Baggage & Fees – GateReady Guide',
    metaDescription: 'Brussels Airlines baggage allowance: 55 x 40 x 23 cm (8 kg) carry-on, 40 x 30 x 15 cm personal item, Classic vs Light & Europe Basic rules.',
    keywords: 'Brussels Airlines baggage allowance, Brussels Airlines 8kg carry on, Brussels Airlines Light vs Classic, Brussels Airlines Basic fee',
    h1: 'Brussels Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'aegean',
    slug: 'aegean-airlines-baggage',
    canonicalPath: '/airlines/aegean-airlines-baggage',
    aliases: ['aegean-baggage'],
    name: 'Aegean Airlines',
    region: 'Europe',
    countryLabel: 'Greece',
    flag: '🇬🇷',
    limits: airlineLimits.find((l) => l.id === 'aegean')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'aegean')!,
    title: 'Aegean Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Aegean Airlines baggage policy: 56 x 45 x 25 cm (8 kg) carry-on, Light 1-piece cabin rule vs Flex & ComfortFlex 23 kg checked bag.',
    keywords: 'Aegean Airlines baggage allowance, Aegean Light 1 piece rule, Aegean Flex vs ComfortFlex, Aegean Airlines 8kg carry on',
    h1: 'Aegean Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'pegasus',
    slug: 'pegasus-airlines-baggage',
    canonicalPath: '/airlines/pegasus-airlines-baggage',
    aliases: ['pegasus-baggage'],
    name: 'Pegasus Airlines',
    region: 'Europe',
    countryLabel: 'Turkey',
    flag: '🇹🇷',
    limits: airlineLimits.find((l) => l.id === 'pegasus')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'pegasus')!,
    title: 'Pegasus Airlines Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Pegasus Airlines baggage policy: 40 x 30 x 15 cm (3 kg) under-seat bag on Light fares, €50 gate carry-on penalty, and Saver+ 20 kg rules.',
    keywords: 'Pegasus Airlines baggage allowance, Pegasus Light underseat bag 40x30x15, Pegasus Saver Plus 20kg, Pegasus gate fee',
    h1: 'Pegasus Airlines Baggage Allowance & Fee Guide'
  },
  {
    id: 'flydubai',
    slug: 'flydubai-baggage',
    canonicalPath: '/airlines/flydubai-baggage',
    aliases: ['fly-dubai-baggage'],
    name: 'flydubai',
    region: 'Asia',
    countryLabel: 'United Arab Emirates',
    flag: '🇦🇪',
    limits: airlineLimits.find((l) => l.id === 'flydubai')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'flydubai')!,
    title: 'flydubai Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'flydubai baggage rules: 55 x 38 x 20 cm (7 kg) combined carry-on, 33 x 25 x 20 cm personal bag, Lite vs Value 20 kg & Flex 30 kg rules.',
    keywords: 'flydubai baggage allowance, flydubai 7kg carry on, flydubai Lite vs Value, flydubai checked baggage weight AED',
    h1: 'flydubai Baggage Allowance & Fee Guide'
  },
  {
    id: 'airarabia',
    slug: 'air-arabia-baggage',
    canonicalPath: '/airlines/air-arabia-baggage',
    aliases: ['airarabia-baggage'],
    name: 'Air Arabia',
    region: 'Asia',
    countryLabel: 'United Arab Emirates',
    flag: '🇦🇪',
    limits: airlineLimits.find((l) => l.id === 'airarabia')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'airarabia')!,
    title: 'Air Arabia Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Air Arabia baggage rules: 10 kg combined cabin allowance (55 x 40 x 20 cm + 33 x 25 x 20 cm), Basic vs Value 20 kg & Ultimate tiers.',
    keywords: 'Air Arabia baggage allowance, Air Arabia 10kg cabin bag, Air Arabia Basic vs Value 20kg, Air Arabia checked bag fees AED',
    h1: 'Air Arabia Baggage Allowance & Fee Guide'
  },
  {
    id: 'gulfair',
    slug: 'gulf-air-baggage',
    canonicalPath: '/airlines/gulf-air-baggage',
    aliases: ['gulfair-baggage'],
    name: 'Gulf Air',
    region: 'Asia',
    countryLabel: 'Bahrain',
    flag: '🇧🇭',
    limits: airlineLimits.find((l) => l.id === 'gulfair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'gulfair')!,
    title: 'Gulf Air Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Gulf Air baggage rules: 45 x 40 x 30 cm (6 kg) carry-on, Economy Light 1 free 23 kg bag vs Smart/Flex 2 bags, and Falcon Gold Business.',
    keywords: 'Gulf Air baggage allowance, Gulf Air 6kg carry on 45x40x30, Gulf Air Economy Light vs Smart, Gulf Air Falcon Gold baggage',
    h1: 'Gulf Air Baggage Allowance & Fee Guide'
  },
  {
    id: 'zipair',
    slug: 'zipair-baggage',
    canonicalPath: '/airlines/zipair-baggage',
    aliases: ['zipair-tokyo-baggage'],
    name: 'ZIPAIR',
    region: 'Asia',
    countryLabel: 'Japan',
    flag: '🇯🇵',
    limits: airlineLimits.find((l) => l.id === 'zipair')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'zipair')!,
    title: 'ZIPAIR Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'ZIPAIR baggage rules: 40 x 25 x 20 cm + 35 x 25 x 20 cm (7 kg combined free, upgradable to 15 kg), plus 30 kg Value checked bag pricing.',
    keywords: 'ZIPAIR baggage allowance, ZIPAIR 7kg carry on limit, ZIPAIR 30kg checked bag fee, ZIPAIR Value vs Standard',
    h1: 'ZIPAIR Baggage Allowance & Fee Guide'
  },
  {
    id: 'jetstar',
    slug: 'jetstar-baggage',
    canonicalPath: '/airlines/jetstar-baggage',
    aliases: ['jetstar-airways-baggage'],
    name: 'Jetstar',
    region: 'Asia',
    countryLabel: 'Australia',
    flag: '🇦🇺',
    limits: airlineLimits.find((l) => l.id === 'jetstar')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'jetstar')!,
    title: 'Jetstar Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Jetstar baggage policy: 56 x 36 x 23 cm (strict 7 kg combined carry-on), Starter AUD $30+ checked add-on vs Plus 20 kg & Max 30 kg.',
    keywords: 'Jetstar baggage allowance, Jetstar 7kg carry on limit, Jetstar Starter vs Plus, Jetstar checked baggage AUD',
    h1: 'Jetstar Baggage Allowance & Fee Guide'
  },
  {
    id: 'vueling',
    slug: 'vueling-baggage',
    canonicalPath: '/airlines/vueling-baggage',
    aliases: ['vueling-airlines-baggage'],
    name: 'Vueling',
    region: 'Europe',
    countryLabel: 'Spain',
    flag: '🇪🇸',
    limits: airlineLimits.find((l) => l.id === 'vueling')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'vueling')!,
    title: 'Vueling Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Vueling baggage allowance: 40 x 30 x 20 cm free under-seat bag on Fly Light, 55 x 40 x 20 cm (10 kg) overhead add-on, Optima & Fly Grande.',
    keywords: 'Vueling baggage allowance, Vueling Fly Light underseat bag 40x30x20, Vueling overhead cabin bag fee, Vueling checked bag EUR',
    h1: 'Vueling Baggage Allowance & Fee Guide'
  },
  {
    id: 'condor',
    slug: 'condor-baggage',
    canonicalPath: '/airlines/condor-baggage',
    aliases: ['condor-airlines-baggage'],
    name: 'Condor',
    region: 'Europe',
    countryLabel: 'Germany',
    flag: '🇩🇪',
    limits: airlineLimits.find((l) => l.id === 'condor')!,
    fees: AIRLINE_BAGGAGE_FEES.find((f) => f.airlineId === 'condor')!,
    title: 'Condor Baggage Allowance & Fees – GateReady Guide',
    metaDescription: 'Condor baggage rules: 55 x 40 x 23 cm carry-on (8 kg combined), 40 x 30 x 15 cm personal item, Economy Light vs Classic 20/23 kg rules.',
    keywords: 'Condor baggage allowance, Condor 8kg carry on limit, Condor Economy Light vs Classic, Condor checked baggage fees EUR',
    h1: 'Condor Baggage Allowance & Fee Guide'
  }
];

const SEARCH_STRENGTHENED_META_IDS = new Set([
  'flair',
  'westjet',
  'airtransat',
  'suncountry',
  'finnair',
  'singapore',
  'porter',
  'turkish'
]);

function buildConciseGuideMetaEn(guide: AirlineGuideItem): string {
  if (SEARCH_STRENGTHENED_META_IDS.has(guide.id)) {
    return guide.metaDescription;
  }
  if (guide.id === 'spirit') {
    return 'Archived Spirit Airlines baggage reference (operations ceased May 2, 2026): 18 x 14 x 8 in personal item, 40 lb checked limit & historical $45 fee.';
  }
  if (guide.id === 'britishairways') {
    return 'British Airways baggage allowance & fees: 22 x 18 x 10 in carry-on, 50 lbs (23 kg) checked bag Free ($0) on Economy Standard (~£35 Basic Europe).';
  }
  const shortDim = extractCarryOnDimSnippet(guide.limits.carryOnLimit);
  const firstBag = formatAirlineFee(
    guide.fees.firstCheckedFee,
    guide.fees.currencySymbol,
    guide.fees.currency
  );
  const primaryCtx = getBaselineFirstBagContext(guide.id, 'en-CA')
    .replace(/\s*\([^)]*\)\s*/g, '')
    .replace(/\s*·\s*/g, ', ')
    .trim();
  const fullCandidate = `${guide.name} baggage allowance & fees: ${shortDim} carry-on, 1st checked bag ${firstBag} (${primaryCtx}). Check carry-on limits & bag fees.`;
  const conciseCandidate = `${guide.name} baggage allowance & fees: ${shortDim} carry-on, 1st checked bag ${firstBag} (${primaryCtx}).`;
  if (fullCandidate.length <= 158) return fullCandidate;
  if (conciseCandidate.length <= 158) return conciseCandidate;
  const fallback = `${guide.name} baggage allowance & fees: ${shortDim} carry-on, 1st checked bag ${firstBag}. Compare fare rules & weight limits.`;
  if (fallback.length <= 158) return fallback;
  return `${guide.name} baggage rules: ${shortDim} carry-on, 1st checked bag ${firstBag}. Verified size, weight & fee guide.`;
}

export const AIRLINE_GUIDES: AirlineGuideItem[] = RAW_AIRLINE_GUIDES.map((guide) => {
  const canonicalPath = guide.canonicalPath.endsWith('/') ? guide.canonicalPath : `${guide.canonicalPath}/`;
  return {
    ...guide,
    canonicalPath,
    metaDescription: buildConciseGuideMetaEn(guide)
  };
});

export const TOTAL_AIRLINE_POLICY_ENTRIES = AIRLINE_GUIDES.length;
export const ARCHIVED_AIRLINE_COUNT = AIRLINE_GUIDES.filter((g) => isArchivedAirlineGuide(g)).length;
export const ACTIVE_AIRLINE_COUNT = TOTAL_AIRLINE_POLICY_ENTRIES - ARCHIVED_AIRLINE_COUNT;

export function hasAuditedPersonalDimensions(personalLimit: string): boolean {
  return (
    /(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*in\b/i.test(personalLimit) ||
    /(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*cm\b/i.test(personalLimit)
  );
}

export const AUDITED_PERSONAL_DIM_COUNT = AIRLINE_GUIDES.filter((g) =>
  hasAuditedPersonalDimensions(g.limits.personalLimit)
).length;
export const UNVERIFIED_PERSONAL_DIM_COUNT = TOTAL_AIRLINE_POLICY_ENTRIES - AUDITED_PERSONAL_DIM_COUNT;

export function getAirlineCalculatorBaseSlug(guide: Pick<AirlineGuideItem, 'slug'>): string {
  return guide.slug.replace(/-baggage$/, '');
}

export function getAirlineCalculatorSlug(guide: Pick<AirlineGuideItem, 'slug'>): string {
  return `${getAirlineCalculatorBaseSlug(guide)}-baggage-calculator`;
}

export function getAirlineCalculatorPath(guide: Pick<AirlineGuideItem, 'slug'>): string {
  return `/airlines/${getAirlineCalculatorSlug(guide)}/`;
}

export function getAirlineGuideBySlug(slug: string): AirlineGuideItem | undefined {
  const cleanSlug = slug.toLowerCase().trim().replace(/^\/airlines\//, '').replace(/\/$/, '');
  return AIRLINE_GUIDES.find((a) => a.slug === cleanSlug);
}

export function getAirlineGuideByCalculatorSlug(
  slug: string
): { guide: AirlineGuideItem; isCanonical: boolean } | undefined {
  const cleanSlug = slug.toLowerCase().trim().replace(/^\/airlines\//, '').replace(/\/$/, '');
  const canonical = AIRLINE_GUIDES.find((a) => getAirlineCalculatorSlug(a) === cleanSlug);
  if (canonical) {
    return { guide: canonical, isCanonical: true };
  }
  const aliasMatch = AIRLINE_GUIDES.find((a) => {
    const base = getAirlineCalculatorBaseSlug(a);
    const aliasCalcs = a.aliases.flatMap((al) => [
      `${al.replace(/-baggage$/, '')}-baggage-calculator`,
      `${al}-calculator`
    ]);
    return (
      `${a.id}-baggage-calculator` === cleanSlug ||
      `${a.slug}-calculator` === cleanSlug ||
      `${base}-calculator` === cleanSlug ||
      aliasCalcs.includes(cleanSlug)
    );
  });
  if (aliasMatch) {
    return { guide: aliasMatch, isCanonical: false };
  }
  return undefined;
}

export function getAirlineGuideByAnySlug(slug: string): { guide: AirlineGuideItem; isCanonical: boolean } | undefined {
  const cleanSlug = slug.toLowerCase().trim().replace(/^\/airlines\//, '').replace(/\/$/, '');
  const canonical = AIRLINE_GUIDES.find((a) => a.slug === cleanSlug);
  if (canonical) {
    return { guide: canonical, isCanonical: true };
  }
  const aliasMatch = AIRLINE_GUIDES.find(
    (a) => a.aliases.includes(cleanSlug) || `${a.id}-baggage` === cleanSlug
  );
  if (aliasMatch) {
    return { guide: aliasMatch, isCanonical: false };
  }
  return undefined;
}

export function getAirlineGuideById(id: string): AirlineGuideItem | undefined {
  return AIRLINE_GUIDES.find((a) => a.id === id);
}

export function getRelatedAirlineGuidesByRegion(guide: AirlineGuideItem, limit = 4): AirlineGuideItem[] {
  const sameRegion = AIRLINE_GUIDES.filter(
    (g) => g.id !== guide.id && !isArchivedAirlineGuide(g) && g.region === guide.region
  );
  if (sameRegion.length >= limit) {
    return sameRegion.slice(0, limit);
  }
  const fallbackIds = ['aircanada', 'westjet', 'turkish', 'britishairways', 'airfrance_klm', 'emirates'];
  const fallback = fallbackIds
    .map((id) => AIRLINE_GUIDES.find((g) => g.id === id))
    .filter((g): g is AirlineGuideItem => g !== undefined)
    .filter((g) => g.id !== guide.id && !sameRegion.some((s) => s.id === g.id));
  return [...sameRegion, ...fallback].slice(0, limit);
}
