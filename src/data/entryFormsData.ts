// Official Entry Forms Registry (link-out only).
// GateReady never collects passport numbers for these forms, never files on the user's behalf,
// and never embeds third-party or government forms. Every URL points strictly to an official
// government domain verified live on 2026-12-21.
//
// Explicitly excluded: EU ETIAS (not yet in operation — no official application exists).

import type { AppLang } from '../i18n/config';
import { ENTRY_REQUIREMENTS_DATABASE } from './entryRequirementsData';

export type EntryFormType =
  | 'IMMIGRATION_ARRIVAL_CARD'
  | 'CUSTOMS_DECLARATION'
  | 'TRAVEL_AUTHORISATION'
  | 'EVISA';

export type EntryFormCategory =
  | 'IMMIGRATION'
  | 'CUSTOMS'
  | 'HEALTH'
  | 'AUTHORISATION'
  | 'EVISA';

export interface LocalizedText {
  en: string;
  fr: string;
  zh: string;
}

export type EntryFormRequirementStatus = 'REQUIRED' | 'OPTIONAL' | 'CHECK_EXEMPTION';

export interface EntryFormRecord {
  id: string;
  country: string;
  countryCode: string;
  countryLabel: LocalizedText;
  formName: string; // Always kept in official English form (e.g. TWAC, TDAC, Visit Japan Web)
  type: EntryFormType;
  coversCategories: EntryFormCategory[];
  isRequired: boolean; // false for optional online portals such as Visit Japan Web
  requirementStatus?: EntryFormRequirementStatus; // Overrides REQUIRED/OPTIONAL badge for conditional forms like K-ETA
  isAuthorisation: boolean; // true when approval does not guarantee entry
  isFree: boolean;
  whoMustFile: LocalizedText;
  filingWindow: LocalizedText;
  windowDaysBefore?: number; // Exact days before arrival when submission opens (undefined if flexible/pre-departure)
  fee: LocalizedText;
  validity?: LocalizedText;
  officialUrl: string;
  officialAppName?: string;
  notes?: LocalizedText;
  lastVerified: string; // ISO YYYY-MM-DD
}

export const ENTRY_FORMS_LAST_VERIFIED = '2026-12-21';

export const ENTRY_FORMS_REGISTRY: EntryFormRecord[] = [
  // ── Arrival Cards & Declarations (All Free on Official Government Sites) ──────────
  {
    id: 'tw-twac',
    country: 'Taiwan',
    countryCode: 'TW',
    countryLabel: { en: 'Taiwan', fr: 'Taïwan', zh: '台湾' },
    formName: 'TWAC',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'Foreign visitors arriving in Taiwan, including visa-exempt travellers.',
      fr: 'Les visiteurs étrangers arrivant à Taïwan, y compris les voyageurs exemptés de visa.',
      zh: '入境台湾的外籍旅客（包括免签入境旅客）。'
    },
    filingWindow: {
      en: 'Within 7 days before arrival (including arrival day)',
      fr: 'Dans les 7 jours avant l’arrivée (jour d’arrivée inclus)',
      zh: '抵达前 7 天内提交（含抵达当天）'
    },
    windowDaysBefore: 7,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://twac.immigration.gov.tw/',
    notes: {
      en: 'Taiwan Arrival Card operated by the National Immigration Agency.',
      fr: 'Carte d’arrivée de Taïwan exploitée par l’Agence nationale de l’immigration.',
      zh: '由台湾移民署运营的官方电子入国登记表。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'th-tdac',
    country: 'Thailand',
    countryCode: 'TH',
    countryLabel: { en: 'Thailand', fr: 'Thaïlande', zh: '泰国' },
    formName: 'TDAC',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'Non-Thai nationals entering Thailand by air, land, or sea.',
      fr: 'Les ressortissants non thaïlandais entrant en Thaïlande par avion, voie terrestre ou maritime.',
      zh: '经空路、陆路或海路入境泰国的非泰国籍旅客。'
    },
    filingWindow: {
      en: 'Within 3 days before arrival (including arrival day)',
      fr: 'Dans les 3 jours avant l’arrivée (jour d’arrivée inclus)',
      zh: '抵达前 3 天内提交（含抵达当天）'
    },
    windowDaysBefore: 3,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://tdac.immigration.go.th/arrival-card/',
    notes: {
      en: 'Thailand Digital Arrival Card operated by Thai Immigration.',
      fr: 'Carte d’arrivée numérique de Thaïlande (Immigration thaïlandaise).',
      zh: '泰国移民局官方电子入境卡系统。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'my-mdac',
    country: 'Malaysia',
    countryCode: 'MY',
    countryLabel: { en: 'Malaysia', fr: 'Malaisie', zh: '马来西亚' },
    formName: 'MDAC',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'Most foreign visitors entering Malaysia (check the official site for exempt passport/resident categories).',
      fr: 'La plupart des visiteurs étrangers entrant en Malaisie (vérifiez les catégories exemptées sur le site officiel).',
      zh: '大多数入境马来西亚的外籍旅客（请在官网核实豁免护照或居留类别）。'
    },
    filingWindow: {
      en: 'Within 3 days before arrival',
      fr: 'Dans les 3 jours avant l’arrivée',
      zh: '抵达前 3 天内提交'
    },
    windowDaysBefore: 3,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://imigresen-online.imi.gov.my/mdac/main',
    notes: {
      en: 'Malaysia Digital Arrival Card operated by the Immigration Department of Malaysia.',
      fr: 'Carte d’arrivée numérique exploitée par le Département de l’immigration de Malaisie.',
      zh: '由马来西亚移民局运营的官方电子入境卡。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'sg-sgac',
    country: 'Singapore',
    countryCode: 'SG',
    countryLabel: { en: 'Singapore', fr: 'Singapour', zh: '新加坡' },
    formName: 'SG Arrival Card',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION', 'HEALTH'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'Foreign visitors and returning residents entering Singapore (unless transiting without clearing immigration).',
      fr: 'Les visiteurs étrangers et résidents de retour entrant à Singapour (hors transit sans passage à l’immigration).',
      zh: '入境新加坡的外籍旅客及返程居民（不办理入境手续的过境旅客除外）。'
    },
    filingWindow: {
      en: 'Within 3 days before arrival (including arrival day)',
      fr: 'Dans les 3 jours avant l’arrivée (jour d’arrivée inclus)',
      zh: '抵达前 3 天内提交（含抵达当天）'
    },
    windowDaysBefore: 3,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://eservices.ica.gov.sg/arrivalcard',
    officialAppName: 'MyICA Mobile',
    notes: {
      en: 'Includes the electronic health declaration. Note: this is not a visa.',
      fr: 'Inclut la déclaration de santé électronique. Remarque : ce n’est pas un visa.',
      zh: '含电子健康申报。注意：本卡并非签证。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'id-all-indonesia',
    country: 'Indonesia',
    countryCode: 'ID',
    countryLabel: { en: 'Indonesia', fr: 'Indonésie', zh: '印度尼西亚' },
    formName: 'All Indonesia',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION', 'CUSTOMS', 'HEALTH'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'All international travellers arriving in Indonesia (foreign visitors and Indonesian citizens).',
      fr: 'Tous les voyageurs internationaux arrivant en Indonésie (étrangers et citoyens indonésiens).',
      zh: '所有抵达印度尼西亚的国际旅客（含外籍访客与印尼公民）。'
    },
    filingWindow: {
      en: 'From 3 days before arrival',
      fr: 'À partir de 3 jours avant l’arrivée',
      zh: '抵达前 3 天起可提交'
    },
    windowDaysBefore: 3,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://allindonesia.imigrasi.go.id/',
    officialAppName: 'All Indonesia',
    notes: {
      en: 'Combined form covering immigration, customs, and health declarations. Does not replace a visa or e-VOA.',
      fr: 'Formulaire combiné couvrant immigration, douanes et santé. Ne remplace pas un visa ou e-VOA.',
      zh: '合并申报表，涵盖入境、海关及健康申报。不可替代签证或电子落地签（e-VOA）。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'ph-etravel',
    country: 'Philippines',
    countryCode: 'PH',
    countryLabel: { en: 'Philippines', fr: 'Philippines', zh: '菲律宾' },
    formName: 'eTravel',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION', 'CUSTOMS', 'HEALTH'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'International passengers arriving in (and departing from) the Philippines.',
      fr: 'Les passagers internationaux arrivant aux Philippines (et en partance).',
      zh: '入境（及出境）菲律宾的国际旅客。'
    },
    filingWindow: {
      en: 'Within 72 hours (3 days) before arrival',
      fr: 'Dans les 72 heures (3 jours) avant l’arrivée',
      zh: '抵达前 72 小时（3 天）内提交'
    },
    windowDaysBefore: 3,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://etravel.gov.ph/',
    notes: {
      en: 'Unified Philippine arrival and customs declaration platform.',
      fr: 'Plateforme unifiée de déclaration d’arrivée et de douane des Philippines.',
      zh: '菲律宾官方统一的入境与海关申报平台。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'kr-e-arrival',
    country: 'South Korea',
    countryCode: 'KR',
    countryLabel: { en: 'South Korea', fr: 'Corée du Sud', zh: '韩国' },
    formName: 'e-Arrival Card',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'Most foreign visitors entering South Korea who do not hold a valid K-ETA or Korean residence registration.',
      fr: 'La plupart des visiteurs étrangers entrant en Corée du Sud sans K-ETA valide ni titre de séjour coréen.',
      zh: '大多数未持有有效 K-ETA 或韩国居留登记的入境外籍旅客。'
    },
    filingWindow: {
      en: 'From 3 days before arrival (KST)',
      fr: 'À partir de 3 jours avant l’arrivée (heure de Séoul)',
      zh: '抵达前 3 天起可提交（韩国时间）'
    },
    windowDaysBefore: 3,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://www.e-arrivalcard.go.kr/',
    notes: {
      en: 'Valid K-ETA holders are exempt from filing the e-Arrival Card. Submission remains valid for 72 hours.',
      fr: 'Les titulaires d’une K-ETA valide sont dispensés de l’e-Arrival Card. Valide 72 heures après soumission.',
      zh: '持有有效 K-ETA 的旅客可免填 e-Arrival Card。提交后有效期为 72 小时。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'jp-vjw',
    country: 'Japan',
    countryCode: 'JP',
    countryLabel: { en: 'Japan', fr: 'Japon', zh: '日本' },
    formName: 'Visit Japan Web',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION', 'CUSTOMS'],
    isRequired: false, // Optional online route — paper forms still accepted
    requirementStatus: 'OPTIONAL',
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'Optional for visitors and returning residents who prefer QR-code immigration and customs clearance. Paper forms are still accepted.',
      fr: 'Facultatif pour les visiteurs et résidents préférant un code QR à l’immigration et aux douanes. Les formulaires papier restent acceptés.',
      zh: '选填：适合希望使用二维码快速办理入境与海关申报的访客及返日居民。纸质申报表仍可正常使用。'
    },
    filingWindow: {
      en: 'Optional — complete anytime before departure',
      fr: 'Facultatif — à remplir avant le départ',
      zh: '选填 — 出发前任意时间均可完成'
    },
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://services.digital.go.jp/en/visit-japan-web/',
    notes: {
      en: 'Combined immigration and customs QR portal operated by Japan’s Digital Agency. Optional, not required — paper cards remain accepted on arrival.',
      fr: 'Portail combiné immigration et douanes (code QR) de l’Agence numérique du Japon. Facultatif : les cartes papier restent acceptées.',
      zh: '由日本数字厅运营的入境与海关合并二维码门户。非强制要求，抵日时仍可填写纸质申报卡。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'kh-e-arrival',
    country: 'Cambodia',
    countryCode: 'KH',
    countryLabel: { en: 'Cambodia', fr: 'Cambodge', zh: '柬埔寨' },
    formName: 'e-Arrival',
    type: 'IMMIGRATION_ARRIVAL_CARD',
    coversCategories: ['IMMIGRATION', 'CUSTOMS', 'HEALTH'],
    isRequired: true,
    isAuthorisation: false,
    isFree: true,
    whoMustFile: {
      en: 'All air passengers arriving in Cambodia (foreign visitors, e-visa holders, visa-on-arrival travellers, and residents).',
      fr: 'Tous les passagers aériens arrivant au Cambodge (visiteurs étrangers, titulaires d’e-visa, visa à l’arrivée et résidents).',
      zh: '所有乘机抵达柬埔寨的旅客（含外籍访客、电子签、落地签旅客及居民）。'
    },
    filingWindow: {
      en: 'Within 7 days before arrival',
      fr: 'Dans les 7 jours avant l’arrivée',
      zh: '抵达前 7 天内提交'
    },
    windowDaysBefore: 7,
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    officialUrl: 'https://arrival.gov.kh/',
    officialAppName: 'Cambodia e-Arrival',
    notes: {
      en: 'Verified live: combines immigration, customs, and health declarations into one free digital form. Note: visa fees (if applicable) are separate.',
      fr: 'Vérifié en direct : regroupe immigration, douanes et santé en un seul formulaire gratuit. Les frais de visa éventuels sont distincts.',
      zh: '已实测核实：合并入境、海关与健康申报为单一免费电子表。如须办理签证，签证费另计。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },

  // ── Travel Authorisations (Paid — Official Fee & Validity Displayed) ──────────────
  {
    id: 'gb-eta',
    country: 'United Kingdom',
    countryCode: 'GB',
    countryLabel: { en: 'United Kingdom', fr: 'Royaume-Uni', zh: '英国' },
    formName: 'ETA',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: true,
    isAuthorisation: true,
    isFree: false,
    whoMustFile: {
      en: 'Visa-exempt visitors travelling to or transiting through the UK (check GOV.UK for exempt nationalities).',
      fr: 'Les visiteurs exemptés de visa se rendant ou transitant au Royaume-Uni (vérifiez les exemptions sur GOV.UK).',
      zh: '前往或过境英国的免签访客（请在 GOV.UK 核实豁免国籍）。'
    },
    filingWindow: {
      en: 'Before travel (allow at least 3 working days)',
      fr: 'Avant le voyage (prévoyez au moins 3 jours ouvrables)',
      zh: '出发前申请（建议预留至少 3 个工作日）'
    },
    fee: { en: '£20', fr: '20 £', zh: '£20' },
    validity: {
      en: '2 years (or until passport expires)',
      fr: '2 ans (ou jusqu’à l’expiration du passeport)',
      zh: '2 年（或至护照到期日）'
    },
    officialUrl: 'https://www.gov.uk/eta',
    officialAppName: 'UK ETA',
    notes: {
      en: 'Multiple visits up to 6 months per stay. Approval does not guarantee entry at the UK border.',
      fr: 'Visites multiples jusqu’à 6 mois par séjour. L’approbation ne garantit pas l’entrée à la frontière britannique.',
      zh: '单次停留最长 6 个月，可多次入境。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'us-esta',
    country: 'United States',
    countryCode: 'US',
    countryLabel: { en: 'United States', fr: 'États-Unis', zh: '美国' },
    formName: 'ESTA',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: true,
    isAuthorisation: true,
    isFree: false,
    whoMustFile: {
      en: 'Visa Waiver Program passport holders entering or transiting the United States (Canadian citizens are exempt).',
      fr: 'Les détenteurs de passeports du Programme d’exemption de visa entrant ou transitant aux États-Unis (citoyens canadiens exemptés).',
      zh: '入境或过境美国的免签计划（VWP）护照持有人（加拿大公民免办）。'
    },
    filingWindow: {
      en: 'Before travel (CBP recommends at least 72 hours prior)',
      fr: 'Avant le voyage (la CBP recommande au moins 72 h à l’avance)',
      zh: '出发前申请（美国 CBP 建议至少提前 72 小时）'
    },
    fee: {
      en: 'US$40.62',
      fr: '40,62 $ US',
      zh: 'US$40.62'
    },
    validity: {
      en: '2 years (or until passport expires)',
      fr: '2 ans (ou jusqu’à l’expiration du passeport)',
      zh: '2 年（或至护照到期日）'
    },
    officialUrl: 'https://esta.cbp.dhs.gov/',
    notes: {
      en: 'Fee updated from October 16, 2026 per U.S. CBP. Approval allows travel to a U.S. port of entry and does not guarantee entry.',
      fr: 'Frais en vigueur depuis le 16 octobre 2026 selon la CBP. L’approbation ne garantit pas l’entrée à la frontière américaine.',
      zh: '按美国 CBP 规定自 2026 年 10 月 16 日起适用此费用。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'ca-eta',
    country: 'Canada',
    countryCode: 'CA',
    countryLabel: { en: 'Canada', fr: 'Canada', zh: '加拿大' },
    formName: 'eTA',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: true,
    isAuthorisation: true,
    isFree: false,
    whoMustFile: {
      en: 'Visa-exempt foreign nationals flying to or transiting through a Canadian airport (air travel only; U.S. and Canadian citizens are exempt).',
      fr: 'Les ressortissants étrangers exemptés de visa arrivant au Canada par avion ou en transit (voyage aérien uniquement ; citoyens canadiens et américains exemptés).',
      zh: '乘机飞抵或在加拿大机场转机的免签外籍旅客（仅限航空出行；加拿大及美国公民免办）。'
    },
    filingWindow: {
      en: 'Before boarding your flight to Canada',
      fr: 'Avant d’embarquer sur votre vol vers le Canada',
      zh: '搭乘前往加拿大航班前申请'
    },
    fee: { en: 'CAD 7', fr: '7 $ CA', zh: 'CAD 7' },
    validity: {
      en: 'Up to 5 years (or until passport expires)',
      fr: 'Jusqu’à 5 ans (ou jusqu’à l’expiration du passeport)',
      zh: '最长 5 年（或至护照到期日）'
    },
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html',
    notes: {
      en: 'Air travel only — not required for land or sea arrivals. Approval does not guarantee entry into Canada.',
      fr: 'Voyage aérien uniquement — non requis par voie terrestre ou maritime. L’approbation ne garantit pas l’entrée au Canada.',
      zh: '仅限乘机入境或转机（陆路或海路不需要）。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'au-eta-601',
    country: 'Australia',
    countryCode: 'AU',
    countryLabel: { en: 'Australia', fr: 'Australie', zh: '澳大利亚' },
    formName: 'ETA (601)',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: true,
    isAuthorisation: true,
    isFree: false,
    whoMustFile: {
      en: 'Eligible non-European ETA passport holders (e.g. Canada, U.S., Japan, Singapore) visiting for tourism or business. Apply via the official Australian ETA app.',
      fr: 'Les détenteurs de passeports admissibles à l’ETA (p. ex. Canada, États-Unis, Japon, Singapour). Demande via l’application officielle Australian ETA.',
      zh: '符合 ETA 资格的非欧洲护照持有人（如加拿大、美国、日本、新加坡）。请通过官方 Australian ETA 应用申请。'
    },
    filingWindow: {
      en: 'Before travel (apply early in case manual review is needed)',
      fr: 'Avant le voyage (faites la demande tôt en cas de révision manuelle)',
      zh: '出发前申请（建议提前办理以防需人工审核）'
    },
    fee: { en: 'AUD 20 app service charge', fr: '20 $ AU (frais de service de l’application)', zh: 'AUD 20 应用服务费' },
    validity: {
      en: '12 months (up to 3 months per stay)',
      fr: '12 mois (jusqu’à 3 mois par séjour)',
      zh: '12 个月（单次停留最长 3 个月）'
    },
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601',
    officialAppName: 'Australian ETA',
    notes: {
      en: 'No base visa charge — AUD 20 is the official app service charge. Approval does not guarantee entry.',
      fr: 'Aucun frais de visa de base : 20 $ AU correspondent aux frais officiels de l’application. L’approbation ne garantit pas l’entrée.',
      zh: '无基础签证费，AUD 20 为官方应用服务费。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'au-evisitor-651',
    country: 'Australia',
    countryCode: 'AU',
    countryLabel: { en: 'Australia', fr: 'Australie', zh: '澳大利亚' },
    formName: 'eVisitor (651)',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: true,
    isAuthorisation: true,
    isFree: true,
    whoMustFile: {
      en: 'Eligible European passport holders visiting Australia for tourism or business (check eligibility list on the official site).',
      fr: 'Les détenteurs de passeports européens admissibles visitant l’Australie pour tourisme ou affaires (vérifiez la liste officielle).',
      zh: '符合条件的欧洲护照持有人赴澳旅游或商务（请在官网核对适用名单）。'
    },
    filingWindow: {
      en: 'Before travel',
      fr: 'Avant le voyage',
      zh: '出发前申请'
    },
    fee: { en: 'Free', fr: 'Gratuit', zh: '免费' },
    validity: {
      en: '12 months (up to 3 months per stay)',
      fr: '12 mois (jusqu’à 3 mois par séjour)',
      zh: '12 个月（单次停留最长 3 个月）'
    },
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/evisitor-651',
    notes: {
      en: 'Official free alternative for eligible European passports. Approval does not guarantee entry.',
      fr: 'Option officielle gratuite pour les passeports européens admissibles. L’approbation ne garantit pas l’entrée.',
      zh: '符合条件的欧洲护照可免费在线申请。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'nz-nzeta',
    country: 'New Zealand',
    countryCode: 'NZ',
    countryLabel: { en: 'New Zealand', fr: 'Nouvelle-Zélande', zh: '新西兰' },
    formName: 'NZeTA',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: true,
    isAuthorisation: true,
    isFree: false,
    whoMustFile: {
      en: 'Visa-waiver visitors and eligible transit passengers travelling to New Zealand (Australian and NZ citizens are exempt).',
      fr: 'Les visiteurs exemptés de visa et passagers en transit admissibles (citoyens néo-zélandais et australiens exemptés).',
      zh: '免签入境或符合过境条件前往新西兰的旅客（新西兰及澳大利亚公民免办）。'
    },
    filingWindow: {
      en: 'Before travel (allow up to 72 hours)',
      fr: 'Avant le voyage (prévoyez jusqu’à 72 heures)',
      zh: '出发前申请（建议预留最多 72 小时）'
    },
    fee: {
      en: 'From NZD 17 (app) / NZD 23 (web) + NZD 100 IVL for most',
      fr: 'À partir de 17 $ NZ (appli) / 23 $ NZ (web) + 100 $ NZ (taxe IVL pour la plupart)',
      zh: 'NZD 17 起（应用）/ NZD 23（网页）+ 多数旅客另付 NZD 100 IVL 旅游税'
    },
    validity: {
      en: '2 years (or until passport expires)',
      fr: '2 ans (ou jusqu’à l’expiration du passeport)',
      zh: '2 年（或至护照到期日）'
    },
    officialUrl: 'https://nzeta.immigration.govt.nz/',
    officialAppName: 'NZeTA',
    notes: {
      en: 'International Visitor Conservation and Tourism Levy (IVL) is charged together with NZeTA for most travellers. Approval does not guarantee entry.',
      fr: 'La taxe IVL est perçue en même temps que l’NZeTA pour la majorité des voyageurs. L’approbation ne garantit pas l’entrée.',
      zh: '多数旅客在支付 NZeTA 时同步缴纳 IVL 国际游客保护与旅游税。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  },
  {
    id: 'kr-k-eta',
    country: 'South Korea',
    countryCode: 'KR',
    countryLabel: { en: 'South Korea', fr: 'Corée du Sud', zh: '韩国' },
    formName: 'K-ETA',
    type: 'TRAVEL_AUTHORISATION',
    coversCategories: ['AUTHORISATION'],
    isRequired: false,
    requirementStatus: 'CHECK_EXEMPTION',
    isAuthorisation: true,
    isFree: false,
    whoMustFile: {
      en: 'Visa-free visitors to South Korea — check whether your passport is currently exempt before paying.',
      fr: 'Visiteurs exemptés de visa en Corée du Sud — vérifiez si votre passeport est actuellement exempté avant de payer.',
      zh: '免签入境韩国的旅客 — 付款前请先核实您的护照当前是否处于免办豁免期。'
    },
    filingWindow: {
      en: 'Before travel (check whether your passport is currently exempt)',
      fr: 'Avant le voyage (vérifiez si votre passeport est actuellement exempté)',
      zh: '出发前申请（请先核实您的护照当前是否豁免）'
    },
    fee: {
      en: 'KRW 10,000 + ~3% payment fee',
      fr: '10 000 KRW + ~3 % de frais de paiement',
      zh: 'KRW 10,000 + 约 3% 支付手续费'
    },
    validity: {
      en: '3 years (or until passport expires)',
      fr: '3 ans (ou jusqu’à l’expiration du passeport)',
      zh: '3 年（或至护照到期日）'
    },
    officialUrl: 'https://www.k-eta.go.kr/',
    notes: {
      en: 'Temporary exemption rules apply to several nationalities: check whether your passport is currently exempt on k-eta.go.kr. If exempt, you do not need to pay for K-ETA (submit the free e-Arrival Card instead). Approval does not guarantee entry.',
      fr: 'Des exemptions temporaires s’appliquent à plusieurs nationalités : vérifiez si votre passeport est actuellement exempté sur k-eta.go.kr. Si vous êtes exempté, vous n’avez pas à payer la K-ETA (soumettez plutôt l’e-Arrival Card gratuite). L’approbation ne garantit pas l’entrée.',
      zh: '部分国籍适用临时豁免政策：请前往 k-eta.go.kr 核实您的护照当前是否豁免。若在豁免名单内，无需付费申请 K-ETA（改为提交免费 e-Arrival Card 即可）。获批不保证一定准予入境。'
    },
    lastVerified: ENTRY_FORMS_LAST_VERIFIED
  }
];

// Additional country alias mapping for destinations not yet in ENTRY_REQUIREMENTS_DATABASE
const EXTRA_COUNTRY_ALIASES: Array<{ country: string; label: LocalizedText; aliases: string[] }> = [
  {
    country: 'Cambodia',
    label: { en: 'Cambodia', fr: 'Cambodge', zh: '柬埔寨' },
    aliases: ['cambodia', 'phnom penh', 'siem reap', 'angkor', 'sihanoukville', 'battambang', 'cambodge', '柬埔寨', '金边', '暹粒']
  }
];

// Localized country aliases for common destinations so Chinese/French trip strings also resolve cleanly
const MULTILINGUAL_ALIASES: Record<string, string[]> = {
  Taiwan: ['taiwan', 'taïwan', 'taipei', 'tpe', 'kaohsiung', 'taichung', '台湾', '台北', '高雄', '台中'],
  Thailand: ['thailand', 'thaïlande', 'bangkok', 'phuket', 'chiang mai', '泰国', '曼谷', '普吉', '清迈'],
  Malaysia: ['malaysia', 'malaisie', 'kuala lumpur', 'penang', 'langkawi', '马来西亚', '吉隆坡', '槟城'],
  Singapore: ['singapore', 'singapour', 'changi', '新加坡'],
  Indonesia: ['indonesia', 'indonésie', 'bali', 'jakarta', 'denpasar', 'ubud', '印度尼西亚', '印尼', '巴厘岛', '雅加达'],
  Philippines: ['philippines', 'manila', 'cebu', 'boracay', 'palawan', '菲律宾', '马尼拉', '宿务', '长滩岛'],
  'South Korea': ['south korea', 'korea', 'corée du sud', 'corée', 'seoul', 'busan', 'jeju', 'incheon', '韩国', '首尔', '釜山', '济州'],
  Japan: ['japan', 'japon', 'tokyo', 'kyoto', 'osaka', 'sapporo', 'fukuoka', 'okinawa', '日本', '东京', '京都', '大阪', '札幌', '福冈', '冲绳'],
  Cambodia: ['cambodia', 'cambodge', 'phnom penh', 'siem reap', 'angkor', 'sihanoukville', '柬埔寨', '金边', '暹粒'],
  'United Kingdom': ['united kingdom', 'uk', 'great britain', 'royaume-uni', 'london', 'londres', 'edinburgh', 'manchester', '英国', '伦敦', '爱丁堡'],
  'United States': ['united states', 'usa', 'u.s.', 'états-unis', 'new york', 'los angeles', 'miami', 'seattle', 'chicago', 'san francisco', 'boston', 'hawaii', '美国', '纽约', '洛杉矶', '迈阿密', '旧金山', '西雅图'],
  Canada: ['canada', 'toronto', 'vancouver', 'montreal', 'montréal', 'calgary', 'ottawa', 'quebec', 'québec', '加拿大', '多伦多', '温哥华', '蒙特利尔', '卡尔加里', '渥太华'],
  Australia: ['australia', 'australie', 'sydney', 'melbourne', 'brisbane', 'perth', 'cairns', '澳大利亚', '澳洲', '悉尼', '墨尔本', '布里斯班'],
  'New Zealand': ['new zealand', 'nouvelle-zélande', 'auckland', 'wellington', 'queenstown', 'christchurch', '新西兰', '奥克兰', '惠灵顿', '皇后镇']
};

export interface ResolvedDestinationLeg {
  country: string; // Canonical English name when matched, otherwise trimmed input
  displayLabel: string;
  arrivalDate?: string;
}

export function pickLocalized(text: LocalizedText, lang: AppLang): string {
  if (lang === 'zh-Hans') return text.zh;
  if (lang === 'fr-CA') return text.fr;
  return text.en;
}

export function resolveSingleCountry(rawText: string): { country: string; matched: boolean } {
  const q = rawText.toLowerCase().trim();
  if (!q || q.length < 2) return { country: rawText.trim(), matched: false };

  // 1. Check multilingual aliases for countries in Entry Forms registry first (exact match before substring)
  for (const [canonical, aliases] of Object.entries(MULTILINGUAL_ALIASES)) {
    if (aliases.some((a) => q === a)) {
      return { country: canonical, matched: true };
    }
  }
  for (const [canonical, aliases] of Object.entries(MULTILINGUAL_ALIASES)) {
    if (aliases.some((a) => a.length >= 2 && (q.includes(a) || (q.length >= 3 && a.includes(q))))) {
      return { country: canonical, matched: true };
    }
  }

  // 2. Check extra countries (e.g. Cambodia)
  for (const extra of EXTRA_COUNTRY_ALIASES) {
    if (extra.aliases.some((a) => q === a || q.includes(a))) {
      return { country: extra.country, matched: true };
    }
  }

  // 3. Fall back to ENTRY_REQUIREMENTS_DATABASE
  const dbMatch = ENTRY_REQUIREMENTS_DATABASE.find((item) => {
    const cname = item.destinationCountry.toLowerCase();
    return (
      cname === q ||
      q.includes(cname) ||
      item.aliases.some((alias) => q === alias || (alias.length >= 3 && q.includes(alias)))
    );
  });
  if (dbMatch) {
    return { country: dbMatch.destinationCountry, matched: true };
  }

  return { country: rawText.trim(), matched: false };
}

/**
 * Resolves single- or multi-leg destinations in itinerary order, deduplicating adjacent/repeated
 * city+country pairs that belong to the same country (e.g. "Taipei, Taiwan" -> ["Taiwan"]).
 */
export function resolveEntryFormCountries(params: {
  destinationCountry?: string;
  destinationCity?: string;
  defaultArrivalDate?: string;
  destinations?: Array<{ country: string; arrivalDate?: string }>;
  lang?: AppLang;
}): ResolvedDestinationLeg[] {
  const { destinationCountry, destinationCity, defaultArrivalDate, destinations, lang = 'en-CA' } = params;

  const rawLegs: Array<{ text: string; arrivalDate?: string }> = [];

  if (destinations && destinations.length > 0) {
    for (const leg of destinations) {
      if (leg.country?.trim()) {
        rawLegs.push({ text: leg.country.trim(), arrivalDate: leg.arrivalDate || defaultArrivalDate });
      }
    }
  } else {
    const source = (destinationCountry && destinationCountry.trim()) || (destinationCity && destinationCity.trim()) || '';
    if (source) {
      // Split multi-leg itinerary strings on explicit leg separators or commas
      const parts = source
        .split(/\s*(?:→|->|>|\/|;|、|，|,)\s*/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2);
      for (const part of parts) {
        rawLegs.push({ text: part, arrivalDate: defaultArrivalDate });
      }
    }
  }

  // Deduplicate countries while preserving itinerary order
  const seen = new Set<string>();
  const resolved: ResolvedDestinationLeg[] = [];
  for (const leg of rawLegs) {
    const { country, matched } = resolveSingleCountry(leg.text);
    const key = country.toLowerCase();
    // Skip duplicate country entries (e.g. "Taipei, Taiwan" resolving both parts to Taiwan)
    if (seen.has(key)) continue;
    // If raw leg had "Taipei, Taiwan", avoid keeping an unmatched city token when another token matched
    if (!matched && rawLegs.some((other) => other !== leg && resolveSingleCountry(other.text).matched)) {
      continue;
    }
    seen.add(key);

    const regSample = ENTRY_FORMS_REGISTRY.find((f) => f.country.toLowerCase() === key);
    const displayLabel = regSample ? pickLocalized(regSample.countryLabel, lang) : country;
    resolved.push({ country, displayLabel, arrivalDate: leg.arrivalDate });
  }

  return resolved;
}

export function getEntryFormsForCountry(countryName: string): EntryFormRecord[] {
  const { country } = resolveSingleCountry(countryName);
  const key = country.toLowerCase();
  return ENTRY_FORMS_REGISTRY.filter((f) => f.country.toLowerCase() === key);
}

// ── Filing Window Date Math (UTC calendar-day safe, no timezone drift) ──────────────

export type FilingWindowState =
  | { state: 'NO_DATE' }
  | { state: 'BEFORE_DEPARTURE' }
  | { state: 'OPENS_FUTURE'; opensDateIso: string; label: string }
  | { state: 'OPEN_NOW'; label: string }
  | { state: 'PAST'; label: string };

function parseIsoDateUtc(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month, day));
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function formatUtcDateIso(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatFriendlyDate(isoDate: string, lang: AppLang): string {
  const dt = parseIsoDateUtc(isoDate);
  if (!dt) return isoDate;
  const locale = lang === 'zh-Hans' ? 'zh-CN' : lang === 'fr-CA' ? 'fr-CA' : 'en-CA';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(dt);
}

export function computeFilingWindowState(
  form: EntryFormRecord,
  arrivalDateIso: string | undefined,
  lang: AppLang,
  todayOverrideIso?: string
): FilingWindowState {
  if (!arrivalDateIso || !arrivalDateIso.trim()) {
    return { state: 'NO_DATE' };
  }
  const arrival = parseIsoDateUtc(arrivalDateIso);
  if (!arrival) {
    return { state: 'NO_DATE' };
  }

  // Flexible pre-departure forms (travel authorisations & optional Visit Japan Web)
  if (form.windowDaysBefore === undefined) {
    return { state: 'BEFORE_DEPARTURE' };
  }

  const today = todayOverrideIso
    ? parseIsoDateUtc(todayOverrideIso)
    : (() => {
        const now = new Date();
        return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
      })();

  if (!today) return { state: 'NO_DATE' };

  const opens = new Date(arrival.getTime() - form.windowDaysBefore * 86400000);
  const opensDateIso = formatUtcDateIso(opens);

  if (today.getTime() < opens.getTime()) {
    const formatted = formatFriendlyDate(opensDateIso, lang);
    const label =
      lang === 'zh-Hans'
        ? `开放填报日期：${formatted}`
        : lang === 'fr-CA'
          ? `Ouverture du formulaire le ${formatted}`
          : `Filing opens ${formatted}`;
    return { state: 'OPENS_FUTURE', opensDateIso, label };
  }

  if (today.getTime() <= arrival.getTime()) {
    const label =
      lang === 'zh-Hans'
        ? '立即填报 — 填报窗口已开放'
        : lang === 'fr-CA'
          ? 'À remplir maintenant — fenêtre ouverte'
          : 'File now — window open';
    return { state: 'OPEN_NOW', label };
  }

  const label =
    lang === 'zh-Hans'
      ? '抵达日期已过 — 请向官方网站核实'
      : lang === 'fr-CA'
        ? 'Date d’arrivée passée — vérifiez sur le site officiel'
        : 'Arrival date passed — check official site';
  return { state: 'PAST', label };
}

export function getEntryFormTypeBadge(type: EntryFormType, lang: AppLang): string {
  switch (type) {
    case 'IMMIGRATION_ARRIVAL_CARD':
      return lang === 'zh-Hans' ? '入境申报' : lang === 'fr-CA' ? 'Immigration' : 'Immigration';
    case 'CUSTOMS_DECLARATION':
      return lang === 'zh-Hans' ? '海关申报' : lang === 'fr-CA' ? 'Douanes' : 'Customs';
    case 'TRAVEL_AUTHORISATION':
      return lang === 'zh-Hans' ? '旅行授权' : lang === 'fr-CA' ? 'Autorisation' : 'Authorisation';
    case 'EVISA':
      return lang === 'zh-Hans' ? '电子签证' : lang === 'fr-CA' ? 'e-Visa' : 'e-Visa';
  }
}

export function getCategoryLabel(category: EntryFormCategory, lang: AppLang): string {
  switch (category) {
    case 'IMMIGRATION':
      return lang === 'zh-Hans' ? '入境' : lang === 'fr-CA' ? 'Immigration' : 'Immigration';
    case 'CUSTOMS':
      return lang === 'zh-Hans' ? '海关' : lang === 'fr-CA' ? 'Douanes' : 'Customs';
    case 'HEALTH':
      return lang === 'zh-Hans' ? '健康' : lang === 'fr-CA' ? 'Santé' : 'Health';
    case 'AUTHORISATION':
      return lang === 'zh-Hans' ? '电子授权' : lang === 'fr-CA' ? 'Autorisation' : 'Authorisation';
    case 'EVISA':
      return lang === 'zh-Hans' ? '电子签证' : lang === 'fr-CA' ? 'e-Visa' : 'e-Visa';
  }
}

export const ENTRY_FORMS_SCAM_GUARD: LocalizedText = {
  en: 'These forms are filed only on the official government sites linked here. Arrival cards are free — if a site asks you to pay for one, it is not the official site.',
  fr: 'Ces formulaires sont déposés uniquement sur les sites gouvernementaux officiels liés ici. Les cartes d’arrivée sont gratuites — si un site vous demande de payer pour en remplir une, ce n’est pas le site officiel.',
  zh: '这些表格仅可通过此处链接的官方政府网站提交。入境卡一律免费 — 如遇网站要求付费填写，即非官方网站。'
};
