import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT,
  TOTAL_AIRLINE_POLICY_ENTRIES
} from './airlineGuidesData';
import {
  AUDITED_DIMENSION_AIRLINE_COUNT,
  UNVERIFIED_DIMENSION_AIRLINE_COUNT
} from '../utils/personalItemChecker';
import { AppLang } from '../i18n/config';
import { PlainFaqItem } from './faqData';

export interface ComparisonToolColumn {
  id: 'gateready' | 'packpoint' | 'packr' | 'packingpro';
  name: string;
  officialUrl: string;
  isGateReady?: boolean;
  subtitle: Record<AppLang, string>;
}

export interface ComparisonRow {
  id: string;
  label: Record<AppLang, string>;
  values: Record<'gateready' | 'packpoint' | 'packr' | 'packingpro', Record<AppLang, string>>;
}

export interface ToolProfile {
  id: 'gateready' | 'packpoint' | 'packr' | 'packingpro';
  name: string;
  officialUrl: string;
  officialLabel: Record<AppLang, string>;
  summary: Record<AppLang, string>;
  strongestAt: Record<AppLang, string>;
  tradeOffs: Record<AppLang, string>;
}

export const COMPARISON_CHECKED_DATE: Record<AppLang, string> = {
  'en-CA': 'December 23, 2026',
  'fr-CA': '23 décembre 2026',
  'zh-Hans': '2026年12月23日'
};

export const COMPARISON_LIVE_COUNTS = {
  activeAirlines: ACTIVE_AIRLINE_COUNT,
  archivedAirlines: ARCHIVED_AIRLINE_COUNT,
  totalAirlineEntries: TOTAL_AIRLINE_POLICY_ENTRIES,
  auditedPersonalItemDims: AUDITED_DIMENSION_AIRLINE_COUNT,
  unverifiedPersonalItemDims: UNVERIFIED_DIMENSION_AIRLINE_COUNT
};

export const COMPARISON_DIRECT_ANSWER: Record<AppLang, string> = {
  'en-CA': `If you want a packing-list app that builds checklists from your destination’s weather forecast, PackPoint (iOS/Android) and Packr (iPhone/iPad) are stronger choices. If you want an iOS power tool with an 800+ item catalog and one-time purchase, look at Packing Pro (US$2.99 on iPhone/iPad). If your main goal is avoiding airline baggage fees and gate-sizer surprises in any browser, GateReady pairs packing checklists and software weight meters (tare + item weights) with ${ACTIVE_AIRLINE_COUNT} active airline guides (+${ARCHIVED_AIRLINE_COUNT} archived), ${AUDITED_DIMENSION_AIRLINE_COUNT} audited personal-item box dimensions, and a free list-based US TSA 3-1-1 & Canadian CATSA liquids checker.`,
  'fr-CA': `Si vous cherchez une application de liste de bagages générée à partir des prévisions météo de votre destination, PackPoint (iOS/Android) et Packr (iPhone/iPad) sont plus adaptés. Pour un outil iOS très personnalisable avec un catalogue de plus de 800 articles et un achat unique, regardez Packing Pro (2,99 $ US sur iPhone/iPad). Si votre priorité est d’éviter les frais de bagages et les surprises au gabarit depuis n’importe quel navigateur, GateReady combine listes de vérification et compteurs de poids logiciels (tare + articles) avec ${ACTIVE_AIRLINE_COUNT} guides aériens actifs (+${ARCHIVED_AIRLINE_COUNT} fiche archivée), ${AUDITED_DIMENSION_AIRLINE_COUNT} gabarits d’article personnel vérifiés et un vérificateur gratuit de liquides TSA 3-1-1 / ACSTA fondé sur des listes.`,
  'zh-Hans': `如果你更看重根据目的地天气预报自动生成打包清单，PackPoint（iOS/Android）与 Packr（iPhone/iPad）更适合你。如果你想要一款内置 800+ 物品库且一次性买断的 iOS 工具，Packing Pro（US$2.99，iPhone/iPad）是不错的选择。如果你的核心需求是在任意浏览器里避开航司行李费和登机口量箱器踩坑，GateReady 将打包清单、软件重量仪表（空箱皮重 + 物品重量）与 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司指南（+${ARCHIVED_AIRLINE_COUNT} 份历史归档）、${AUDITED_DIMENSION_AIRLINE_COUNT} 家已核查个人物品盒框尺寸以及免费的美国 TSA 3-1-1 与加拿大 CATSA 液体清单规则检查器结合在一起。`
};

export const COMPARISON_TOOLS: ComparisonToolColumn[] = [
  {
    id: 'gateready',
    name: 'GateReady',
    officialUrl: 'https://gateready.ca/',
    isGateReady: true,
    subtitle: {
      'en-CA': 'Web app · Baggage compliance',
      'fr-CA': 'Appli Web · Conformité bagages',
      'zh-Hans': '网页应用 · 行李合规与重量'
    }
  },
  {
    id: 'packpoint',
    name: 'PackPoint',
    officialUrl: 'https://www.packpnt.com/',
    subtitle: {
      'en-CA': 'iOS & Android · Weather lists',
      'fr-CA': 'iOS et Android · Listes météo',
      'zh-Hans': 'iOS / Android · 天气清单'
    }
  },
  {
    id: 'packr',
    name: 'Packr',
    officialUrl: 'https://packr.app/',
    subtitle: {
      'en-CA': 'iPhone & iPad · Multi-stop',
      'fr-CA': 'iPhone et iPad · Multi-étapes',
      'zh-Hans': 'iPhone / iPad · 多程清单'
    }
  },
  {
    id: 'packingpro',
    name: 'Packing Pro',
    officialUrl: 'https://www.quinnscape.com/PackingPro/',
    subtitle: {
      'en-CA': 'iPhone & iPad · Catalog power tool',
      'fr-CA': 'iPhone et iPad · Catalogue avancé',
      'zh-Hans': 'iPhone / iPad · 高级清单库'
    }
  }
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    id: 'platforms',
    label: {
      'en-CA': 'Platforms',
      'fr-CA': 'Plateformes',
      'zh-Hans': '支持平台'
    },
    values: {
      gateready: {
        'en-CA': 'Web app (works on desktop & mobile browsers; no app-store install required)',
        'fr-CA': 'Application Web (navigateurs mobiles et bureau ; aucune installation boutique)',
        'zh-Hans': '网页应用（支持桌面与手机浏览器，无需商店下载）'
      },
      packpoint: {
        'en-CA': 'Native iOS (iPhone/iPad) & Android apps',
        'fr-CA': 'Applications natives iOS (iPhone/iPad) et Android',
        'zh-Hans': '原生 iOS（iPhone/iPad）与 Android 应用'
      },
      packr: {
        'en-CA': 'Native iOS app (iPhone & iPad); no web app listed on packr.app',
        'fr-CA': 'Application native iOS (iPhone et iPad) ; aucune appli Web sur packr.app',
        'zh-Hans': '原生 iOS 应用（iPhone/iPad）；官网未列出网页版'
      },
      packingpro: {
        'en-CA': 'iOS only (iPhone & iPad); no Android or web app',
        'fr-CA': 'iOS uniquement (iPhone et iPad) ; pas d’Android ni de version Web',
        'zh-Hans': '仅限 iOS（iPhone/iPad）；无 Android 或网页版'
      }
    }
  },
  {
    id: 'pricing',
    label: {
      'en-CA': 'Pricing',
      'fr-CA': 'Tarifs',
      'zh-Hans': '价格方案'
    },
    values: {
      gateready: {
        'en-CA': 'Free CA$0; Silver CA$1.99/mo (CA$19.99/yr); Gold CA$3.99/mo (CA$29.99/yr); Platinum CA$4.99/mo (CA$39.99/yr). 7-day Platinum trial on signup, no card. 14-day money-back guarantee on paid tiers.',
        'fr-CA': 'Gratuit 0 $ ; Silver 1,99 $ CA/mois (19,99 $ CA/an) ; Gold 3,99 $ CA/mois (29,99 $ CA/an) ; Platinum 4,99 $ CA/mois (39,99 $ CA/an). Essai Platinum 7 jours sans carte. Garantie 14 jours.',
        'zh-Hans': 'Free CA$0；Silver CA$1.99/月（CA$19.99/年）；Gold CA$3.99/月（CA$29.99/年）；Platinum CA$4.99/月（CA$39.99/年）。注册享 7 天 Platinum 试用（免绑卡）；付费方案享 14 天退款保证。'
      },
      packpoint: {
        'en-CA': 'Free download; optional paid Premium upgrade / in-app purchase (exact price shown in app store)',
        'fr-CA': 'Téléchargement gratuit ; mise à niveau Premium payante en option (prix exact affiché dans la boutique)',
        'zh-Hans': '免费下载；可选付费 Premium 升级/内购（具体价格以应用商店显示为准）'
      },
      packr: {
        'en-CA': 'Free download; optional Premium in-app purchase / subscription (exact price shown in App Store)',
        'fr-CA': 'Téléchargement gratuit ; achat intégré / abonnement Premium en option (prix exact dans l’App Store)',
        'zh-Hans': '免费下载；可选 Premium 内购/订阅（具体价格以 App Store 显示为准）'
      },
      packingpro: {
        'en-CA': 'US$2.99 one-time universal iOS purchase',
        'fr-CA': '2,99 $ US (achat unique universel iOS)',
        'zh-Hans': 'US$2.99 一次性买断（iPhone/iPad 通用）'
      }
    }
  },
  {
    id: 'airline-coverage',
    label: {
      'en-CA': 'Airline baggage limits & sizers',
      'fr-CA': 'Limites et gabarits aériens',
      'zh-Hans': '航司行李额度与尺寸库'
    },
    values: {
      gateready: {
        'en-CA': `${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived (${TOTAL_AIRLINE_POLICY_ENTRIES} entries); ${AUDITED_DIMENSION_AIRLINE_COUNT} audited personal-item L × W × H boxes; ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} “no audited dimensions on file” notices`,
        'fr-CA': `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée (${TOTAL_AIRLINE_POLICY_ENTRIES} fiches) ; ${AUDITED_DIMENSION_AIRLINE_COUNT} gabarits d’article personnel L × l × H vérifiés ; ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} avis « aucune dimension vérifiée »`,
        'zh-Hans': `${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份归档（共 ${TOTAL_AIRLINE_POLICY_ENTRIES} 条政策）；${AUDITED_DIMENSION_AIRLINE_COUNT} 家已核查个人物品长×宽×高盒框尺寸；${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家明确注明“暂无已核查尺寸记录”`
      },
      packpoint: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packr: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packingpro: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      }
    }
  },
  {
    id: 'liquids',
    label: {
      'en-CA': 'Liquids checker (TSA / CATSA)',
      'fr-CA': 'Vérificateur liquides (TSA / ACSTA)',
      'zh-Hans': '液体安检检查器 (TSA / CATSA)'
    },
    values: {
      gateready: {
        'en-CA': 'Free plan, list-based US TSA 3-1-1 & Canadian CATSA rules guide',
        'fr-CA': 'Forfait gratuit, guide par listes des règles TSA 3-1-1 (É.-U.) et ACSTA (Canada)',
        'zh-Hans': 'Free 免费版包含，基于清单规则的美国 TSA 3-1-1 与加拿大 CATSA 液体检查器'
      },
      packpoint: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packr: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packingpro: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      }
    }
  },
  {
    id: 'weight-math',
    label: {
      'en-CA': 'Bag weight math',
      'fr-CA': 'Calcul du poids des bagages',
      'zh-Hans': '行李重量计算'
    },
    values: {
      gateready: {
        'en-CA': 'Software weight meters from empty-bag tare + item weights (no physical scale required)',
        'fr-CA': 'Compteurs de poids logiciels à partir de la tare du sac vide et du poids des articles (sans balance physique requise)',
        'zh-Hans': '基于空箱自重（皮重）与物品重量的软件重量仪表（无需物理秤）'
      },
      packpoint: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packr: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packingpro: {
        'en-CA': 'Yes — item-level weight & value totals by bag, person, or category',
        'fr-CA': 'Oui — totaux de poids et valeur par article, bagage, personne ou catégorie',
        'zh-Hans': '支持 — 可按行李、人员或分类汇总单件物品重量与价值'
      }
    }
  },
  {
    id: 'weather-lists',
    label: {
      'en-CA': 'Weather-forecast list builder',
      'fr-CA': 'Listes basées sur la météo',
      'zh-Hans': '天气预报自动生成清单'
    },
    values: {
      gateready: {
        'en-CA': 'Not included (uses 3-2-1 / 3-3-3 / 5-4-3-2-1 outfit calculator & checklists)',
        'fr-CA': 'Non inclus (utilise le calculateur de tenues 3-2-1 / 3-3-3 / 5-4-3-2-1)',
        'zh-Hans': '不包含（提供 3-2-1 / 3-3-3 / 5-4-3-2-1 衣物计算器与清单）'
      },
      packpoint: {
        'en-CA': 'Yes — pulls destination weather forecast & planned activities',
        'fr-CA': 'Oui — intègre les prévisions météo de destination et vos activités',
        'zh-Hans': '支持 — 自动读取目的地天气预报并结合行程活动生成'
      },
      packr: {
        'en-CA': 'Yes — adapts checklist to destination weather forecast & ~30 activity types',
        'fr-CA': 'Oui — adapte la liste à la météo locale et à environ 30 activités',
        'zh-Hans': '支持 — 根据目的地天气预报与约 30 类活动调整清单'
      },
      packingpro: {
        'en-CA': 'Manual temperature input in Expert List Assistant',
        'fr-CA': 'Choix manuel de température dans l’assistant Expert',
        'zh-Hans': '专家清单助手中支持手动选择温度条件'
      }
    }
  },
  {
    id: 'rebalance-readiness',
    label: {
      'en-CA': 'Rebalance, readiness & extras',
      'fr-CA': 'Rééquilibrage, préparation et extras',
      'zh-Hans': '重分配、准备度与附加工具'
    },
    values: {
      gateready: {
        'en-CA': 'Suggest-first Rebalance Bags (Silver+; items never move without confirmation), Departure Readiness score, printable lists (Free watermarked, Silver+ clean), emergency QR bag tags (not GPS, Silver+)',
        'fr-CA': 'Rééquilibrage sur suggestion (Silver+ ; rien ne bouge sans confirmation), score de préparation, listes imprimables (filigrane sur Gratuit, propres dès Silver+), étiquettes QR d’urgence (sans GPS, Silver+)',
        'zh-Hans': '先建议后确认的行李重分配（Silver+，未经确认绝不自动移动物品）、出发准备度评分、可打印清单（Free 带水印，Silver+ 无水印）、紧急二维码行李牌（非 GPS，Silver+）'
      },
      packpoint: {
        'en-CA': 'Laundry/repeat-basics toggles, share lists via text/email, TripIt sync (Premium)',
        'fr-CA': 'Options lessive/vêtements réutilisés, partage SMS/courriel, synchro TripIt (Premium)',
        'zh-Hans': '洗衣/衣物重复穿搭开关、短信/邮件分享清单、TripIt 同步（Premium）'
      },
      packr: {
        'en-CA': 'Offline mode, multi-destination trips, family/pet traveler profiles, TripIt import, share/print',
        'fr-CA': 'Mode hors ligne, voyages multi-destinations, profils famille/animaux, import TripIt, partage/impression',
        'zh-Hans': '离线模式、多目的地行程、家庭/宠物多成员清单、TripIt 导入、分享与打印'
      },
      packingpro: {
        'en-CA': '800+ item master catalog, 100+ pre-departure to-do items, CSV import/export, custom themes',
        'fr-CA': 'Catalogue maître de 800+ articles, 100+ tâches avant départ, import/export CSV, thèmes personnalisés',
        'zh-Hans': '800+ 物品主目录、100+ 行前待办任务、CSV 导入导出、自定义主题'
      }
    }
  },
  {
    id: 'cloud-sync',
    label: {
      'en-CA': 'Cloud sync',
      'fr-CA': 'Synchronisation infonuagique',
      'zh-Hans': '云端同步'
    },
    values: {
      gateready: {
        'en-CA': 'Personal Cloud Sync on every tier, including Free',
        'fr-CA': 'Synchronisation personnelle sur chaque forfait, y compris Gratuit',
        'zh-Hans': '所有层级（含 Free 免费版）均包含个人云端同步'
      },
      packpoint: {
        'en-CA': 'Not stated on their official site',
        'fr-CA': 'Non mentionné sur leur site officiel',
        'zh-Hans': '官网未提及'
      },
      packr: {
        'en-CA': 'Cross-device sync on Apple devices (stated as Premium feature)',
        'fr-CA': 'Synchronisation entre appareils Apple (fonction Premium)',
        'zh-Hans': '支持 Apple 设备间云端同步（Premium 功能）'
      },
      packingpro: {
        'en-CA': 'Full iCloud auto-sync across iPhone/iPad + backups via iCloud Drive/Dropbox/Box',
        'fr-CA': 'Synchronisation automatique iCloud sur iPhone/iPad + sauvegardes iCloud Drive/Dropbox/Box',
        'zh-Hans': 'iPhone/iPad 完整 iCloud 自动同步及云盘备份'
      }
    }
  }
];

export const TOOL_PROFILES: ToolProfile[] = [
  {
    id: 'gateready',
    name: 'GateReady',
    officialUrl: 'https://gateready.ca/',
    officialLabel: {
      'en-CA': 'Visit gateready.ca',
      'fr-CA': 'Visiter gateready.ca',
      'zh-Hans': '访问 gateready.ca'
    },
    summary: {
      'en-CA': `GateReady is a web app focused on airline baggage compliance and packing weight math rather than weather-based checklist generation. It bundles ${ACTIVE_AIRLINE_COUNT} active airline guides (+${ARCHIVED_AIRLINE_COUNT} archived), dedicated per-airline fee calculators, ${AUDITED_DIMENSION_AIRLINE_COUNT} audited personal-item L × W × H boxes (plus ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} honest notices where no box is published), software weight meters from empty-bag tare + item weights, a Departure Readiness score, and a free list-based US TSA 3-1-1 & Canadian CATSA liquids checker.`,
      'fr-CA': `GateReady est une application Web axée sur la conformité des bagages aériens et le calcul du poids plutôt que sur la génération météo. Elle regroupe ${ACTIVE_AIRLINE_COUNT} guides aériens actifs (+${ARCHIVED_AIRLINE_COUNT} fiche archivée), des calculateurs de frais dédiés, ${AUDITED_DIMENSION_AIRLINE_COUNT} gabarits d’article personnel vérifiés (${UNVERIFIED_DIMENSION_AIRLINE_COUNT} avis honnêtes lorsqu’aucun gabarit n’est publié), des compteurs de poids logiciels (tare + articles), un score de préparation et un vérificateur gratuit de liquides TSA 3-1-1 / ACSTA fondé sur des listes.`,
      'zh-Hans': `GateReady 是一款专注于航空行李合规与重量核算的网页应用，而非基于天气预报生成清单的工具。它内置 ${ACTIVE_AIRLINE_COUNT} 家现役航空公司指南（+${ARCHIVED_AIRLINE_COUNT} 份历史归档）、每家航司专属费用计算器、${AUDITED_DIMENSION_AIRLINE_COUNT} 家已核查个人物品盒框尺寸（另有 ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家如实注明无固定盒框尺寸）、基于空箱皮重与物品重量的软件重量仪表、出发准备度评分，以及免费的美国 TSA 3-1-1 与加拿大 CATSA 液体清单规则检查器。`
    },
    strongestAt: {
      'en-CA': 'Checking airline personal-item/carry-on limits, estimating baggage fees, tare-adjusted weight math, list-based TSA 3-1-1 & CATSA checks, cross-device web access with Personal Cloud Sync on Free, and suggest-first Rebalance Bags (Silver+).',
      'fr-CA': 'Vérifier les gabarits cabine et article personnel, estimer les frais de bagages, calculer le poids avec tare, vérifier les règles liquides TSA 3-1-1 / ACSTA par listes, synchroniser sur le Web dès le forfait Gratuit et utiliser le rééquilibrage sur suggestion (Silver+).',
      'zh-Hans': '核对航司个人物品与随身行李尺寸、测算行李费用、空箱皮重扣除重量计算、清单式 TSA 3-1-1 与 CATSA 规则核查、Free 版即享全平台个人云端同步，以及先建议后确认的行李重分配（Silver+）。'
    },
    tradeOffs: {
      'en-CA': 'No native iOS/Android app-store download, no automatic destination weather forecast fetching, and no TripIt itinerary import. Emergency QR recovery bag tags (Silver+) are static contact tags, not GPS.',
      'fr-CA': 'Pas d’application native iOS/Android en boutique, pas de météo automatique de destination et pas d’importation TripIt. Les étiquettes QR d’urgence (Silver+) ne sont pas du GPS.',
      'zh-Hans': '暂无 iOS/Android 原生商店客户端，不支持自动抓取目的地天气预报，也不支持导入 TripIt 行程。紧急二维码行李牌（Silver+）为静态联络标签，非 GPS。'
    }
  },
  {
    id: 'packpoint',
    name: 'PackPoint',
    officialUrl: 'https://www.packpnt.com/',
    officialLabel: {
      'en-CA': 'Official site: packpnt.com',
      'fr-CA': 'Site officiel : packpnt.com',
      'zh-Hans': '官方网站：packpnt.com'
    },
    summary: {
      'en-CA': 'PackPoint generates a packing checklist after you enter your destination city, departure date, length of stay, business or leisure trip type, and planned activities. It checks the destination weather forecast and lets you toggle repeating basic clothes or laundry access.',
      'fr-CA': 'PackPoint génère une liste de bagages à partir de la ville de destination, de la date de départ, de la durée, du type de voyage (affaires ou loisirs) et des activités prévues. Il consulte les prévisions météo locales et propose des options pour la lessive et les basiques.',
      'zh-Hans': 'PackPoint 会根据你输入的目的地城市、出发日期、停留晚数、商务/休闲类型及计划活动自动生成清单，并读取目的地天气预报，同时支持设置是否中途洗衣或重复穿着基础衣物。'
    },
    strongestAt: {
      'en-CA': 'Fast native iOS and Android apps, automatic destination weather forecast lists, activity templates, and TripIt integration on the Premium upgrade.',
      'fr-CA': 'Applications natives iOS et Android rapides, listes automatiques basées sur la météo, modèles d’activités et intégration TripIt avec Premium.',
      'zh-Hans': '流畅的原生 iOS 与 Android 应用、结合目的地天气预报自动生成清单、丰富活动模板，以及 Premium 升级提供的 TripIt 集成。'
    },
    tradeOffs: {
      'en-CA': 'Official site and store listings do not list airline baggage dimension databases, fee calculators, tare-based weight meters, or a TSA 3-1-1 / CATSA liquids checker.',
      'fr-CA': 'Le site et les fiches boutique n’indiquent ni base de gabarits aériens, ni calculateur de frais, ni compteur de poids avec tare, ni vérificateur TSA 3-1-1 / ACSTA.',
      'zh-Hans': '官网与商店介绍均未列出航司行李尺寸库、费用计算器、空箱皮重重量仪表或 TSA 3-1-1 / CATSA 液体规则检查器。'
    }
  },
  {
    id: 'packr',
    name: 'Packr',
    officialUrl: 'https://packr.app/',
    officialLabel: {
      'en-CA': 'Official site: packr.app',
      'fr-CA': 'Site officiel : packr.app',
      'zh-Hans': '官方网站：packr.app'
    },
    summary: {
      'en-CA': 'Packr (developed by Jeremie Leroy for iPhone and iPad) creates smart checklists based on destination weather, dates, and roughly 30 activity types, with support for organizing items by suitcase/bag, offline access, multi-destination trips, and TripIt import.',
      'fr-CA': 'Packr (développé par Jeremie Leroy pour iPhone et iPad) crée des listes adaptées à la météo locale, aux dates et à environ 30 activités, avec classement par valise, mode hors ligne, voyages multi-destinations et import TripIt.',
      'zh-Hans': 'Packr（由 Jeremie Leroy 开发的 iPhone/iPad 应用）可根据目的地天气、出行日期与约 30 类活动生成智能清单，支持按行李箱分组、离线使用、多目的地行程以及 TripIt 导入。'
    },
    strongestAt: {
      'en-CA': 'Polished native iPhone/iPad experience, offline access during flights, multi-destination itineraries, family/pet traveler profiles, and weather-aware packing suggestions.',
      'fr-CA': 'Expérience iPhone/iPad soignée, accès hors ligne en vol, itinéraires multi-destinations, profils famille/animaux et suggestions météo.',
      'zh-Hans': '出色的原生 iPhone/iPad 体验、飞行途中离线可用、多目的地行程规划、家庭/宠物多成员清单以及天气联动推荐。'
    },
    tradeOffs: {
      'en-CA': 'No web app listed on packr.app. Official listings do not state airline baggage dimension/fee tables, empty-bag tare weight calculations, or a TSA 3-1-1 / CATSA liquids checker.',
      'fr-CA': 'Aucune appli Web listée sur packr.app. Les fiches officielles ne mentionnent ni tableaux de gabarits/frais aériens, ni calcul de tare, ni vérificateur TSA 3-1-1 / ACSTA.',
      'zh-Hans': '官网未提供网页版，且未列出航司行李尺寸/费用表、空箱皮重计算或 TSA 3-1-1 / CATSA 液体检查器。'
    }
  },
  {
    id: 'packingpro',
    name: 'Packing Pro',
    officialUrl: 'https://www.quinnscape.com/PackingPro/',
    officialLabel: {
      'en-CA': 'Official site: quinnscape.com',
      'fr-CA': 'Site officiel : quinnscape.com',
      'zh-Hans': '官方网站：quinnscape.com'
    },
    summary: {
      'en-CA': 'Packing Pro by QuinnScape is a one-time US$2.99 universal iOS app built for detailed planners. It includes an 800+ item master catalog, 100+ pre-departure to-do tasks, an Expert List Assistant, item-level weight and value tracking, CSV import/export, and full iCloud auto-sync.',
      'fr-CA': 'Packing Pro de QuinnScape est une application universelle iOS à achat unique (2,99 $ US) pensée pour les organisateurs minutieux. Elle offre un catalogue de 800+ articles, 100+ tâches avant départ, l’assistant Expert, le calcul de poids/valeur par article, l’import/export CSV et la synchro iCloud.',
      'zh-Hans': 'QuinnScape 出品的 Packing Pro 是一款 US$2.99 一次性买断的 iOS 通用应用，适合注重细节的规划型旅客，内置 800+ 物品主目录、100+ 行前待办任务、专家清单助手、单件重量与价值统计、CSV 导入导出及完整 iCloud 自动同步。'
    },
    strongestAt: {
      'en-CA': 'One-time US$2.99 price (no subscription), huge customizable 800+ item master catalog, CSV spreadsheet export, item-level weight totals, and iCloud sync across iPhone and iPad.',
      'fr-CA': 'Prix unique de 2,99 $ US (sans abonnement), vaste catalogue de 800+ articles, exportation CSV, totaux de poids par article et synchro iCloud sur iPhone et iPad.',
      'zh-Hans': 'US$2.99 一次性买断无订阅费、可高度自定义的 800+ 物品主目录、CSV 表格导出、单件重量汇总，以及 iPhone/iPad 间 iCloud 同步。'
    },
    tradeOffs: {
      'en-CA': 'iOS only (no Android or web app). Official site does not include airline baggage dimension/fee tables, empty-bag tare presets, or a TSA 3-1-1 / CATSA liquids checker.',
      'fr-CA': 'iOS uniquement (pas d’Android ni de Web). Le site officiel ne propose ni barèmes aériens de dimensions/frais, ni tare préconfigurée, ni vérificateur TSA 3-1-1 / ACSTA.',
      'zh-Hans': '仅限 iOS（无 Android 或网页版），官网未提供航司行李尺寸/费用表、空箱皮重预设或 TSA 3-1-1 / CATSA 液体检查器。'
    }
  }
];

export const COMPARISON_FAQS_EN: PlainFaqItem[] = [
  {
    question: 'Which packing-list app is best for avoiding airline baggage fees?',
    answer: `GateReady is specifically built around airline baggage limits rather than general weather checklists: it includes ${ACTIVE_AIRLINE_COUNT} active airline guides (+${ARCHIVED_AIRLINE_COUNT} archived), per-airline baggage fee calculators, ${AUDITED_DIMENSION_AIRLINE_COUNT} audited personal-item box dimensions (${UNVERIFIED_DIMENSION_AIRLINE_COUNT} notices where no box is published), and software weight meters using empty-bag tare + item weights. Try /personal-item-checker/ and /baggage-fee-calculator/.`
  },
  {
    question: 'Which app automatically builds a list from destination weather?',
    answer: 'PackPoint (iOS & Android) and Packr (iPhone & iPad) both check your destination weather forecast automatically when generating a packing list. GateReady does not fetch live weather forecasts; it uses a capsule outfit ladder (3-2-1, 3-3-3, and 5-4-3-2-1) at /outfit-calculator/.'
  },
  {
    question: 'Do I need a physical luggage scale to use GateReady?',
    answer: 'No. GateReady uses software weight meters calculated from empty-bag tare presets plus item weights — no physical scale is required. See /tare-weight/ for empty suitcase weight benchmarks.'
  },
  {
    question: 'How does GateReady pricing compare to Packing Pro, PackPoint, and Packr?',
    answer: 'Packing Pro is a one-time US$2.99 iOS purchase, while PackPoint and Packr offer free downloads with optional paid upgrades (exact regional prices appear in each app store). GateReady is Free (CA$0) with Personal Cloud Sync, Silver CA$1.99/mo (CA$19.99/yr), Gold CA$3.99/mo (CA$29.99/yr), and Platinum CA$4.99/mo (CA$39.99/yr), with a 7-day Platinum trial on signup (no card) and a 14-day money-back guarantee on paid tiers. See /pricing/.'
  }
];

export const COMPARISON_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Quelle application aide le mieux à éviter les frais de bagages aériens ?',
    answer: `GateReady est conçue autour des règles aériennes plutôt que des listes météo : ${ACTIVE_AIRLINE_COUNT} guides actifs (+${ARCHIVED_AIRLINE_COUNT} fiche archivée), calculateurs de frais dédiés, ${AUDITED_DIMENSION_AIRLINE_COUNT} gabarits d’article personnel vérifiés (${UNVERIFIED_DIMENSION_AIRLINE_COUNT} avis lorsqu’aucune dimension n’est publiée) et compteurs de poids logiciels (tare + articles). Consultez /fr/personal-item-checker/ et /fr/baggage-fee-calculator/.`
  },
  {
    question: 'Quelle application génère automatiquement une liste selon la météo ?',
    answer: 'PackPoint (iOS et Android) et Packr (iPhone et iPad) récupèrent automatiquement les prévisions météo de destination. GateReady n’interroge pas la météo en direct et utilise plutôt un calculateur de tenues capsule (3-2-1, 3-3-3 et 5-4-3-2-1) sur /fr/outfit-calculator/.'
  },
  {
    question: 'Faut-il une balance physique à bagages pour utiliser GateReady ?',
    answer: 'Non. GateReady repose sur des compteurs de poids logiciels calculés à partir de la tare du sac vide et du poids des articles — aucune balance physique requise. Consultez /fr/tare-weight/ pour les repères de poids à vide.'
  },
  {
    question: 'Comment les tarifs de GateReady se comparent-ils à Packing Pro, PackPoint et Packr ?',
    answer: 'Packing Pro coûte 2,99 $ US en achat unique sur iOS, tandis que PackPoint et Packr sont gratuits au téléchargement avec options payantes (prix régionaux exacts en boutique). GateReady est Gratuit (0 $ CA) avec synchronisation infonuagique personnelle, Silver 1,99 $ CA/mois (19,99 $ CA/an), Gold 3,99 $ CA/mois (29,99 $ CA/an) et Platinum 4,99 $ CA/mois (39,99 $ CA/an), avec essai Platinum 7 jours sans carte et garantie de remboursement de 14 jours. Voir /fr/pricing/.'
  }
];

export const COMPARISON_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '哪款打包清单应用更适合避开航空公司行李费？',
    answer: `GateReady 专为航空行李合规设计，而非单纯的天气清单：收录 ${ACTIVE_AIRLINE_COUNT} 家现役航司指南（+${ARCHIVED_AIRLINE_COUNT} 份历史归档）、专属行李费用计算器、${AUDITED_DIMENSION_AIRLINE_COUNT} 家已核查个人物品盒框尺寸（${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家注明暂无已核查尺寸记录），并提供基于空箱皮重与物品重量的软件重量仪表。体验 /zh/personal-item-checker/ 与 /zh/baggage-fee-calculator/。`
  },
  {
    question: '哪款应用可以根据目的地天气自动生成清单？',
    answer: 'PackPoint（iOS/Android）和 Packr（iPhone/iPad）均支持自动读取目的地天气预报并生成清单。GateReady 不拉取实时天气预报，而是通过 /zh/outfit-calculator/ 提供 3-2-1、3-3-3 与 5-4-3-2-1 胶囊穿搭计算器。'
  },
  {
    question: '使用 GateReady 需要连接物理行李秤吗？',
    answer: '不需要。GateReady 通过空箱自重（皮重）预设与物品重量相加来计算软件重量仪表，无需物理秤。空箱自重参考值见 /zh/tare-weight/。'
  },
  {
    question: 'GateReady 与 Packing Pro、PackPoint、Packr 的价格怎么比？',
    answer: 'Packing Pro 为 iOS 一次性买断 US$2.99；PackPoint 与 Packr 免费下载并提供可选付费升级（具体地区价格以应用商店为准）。GateReady 提供 Free（CA$0，含个人云端同步）、Silver CA$1.99/月（CA$19.99/年）、Gold CA$3.99/月（CA$29.99/年）与 Platinum CA$4.99/月（CA$39.99/年），注册享 7 天 Platinum 试用（免绑卡），付费方案享 14 天退款保证。详情见 /zh/pricing/。'
  }
];

export function getComparisonFaqs(lang: AppLang): PlainFaqItem[] {
  if (lang === 'fr-CA') return COMPARISON_FAQS_FR;
  if (lang === 'zh-Hans') return COMPARISON_FAQS_ZH;
  return COMPARISON_FAQS_EN;
}

export interface BagCheckerToolColumn {
  id: 'gateready' | 'carryonchecker' | 'carryonsizechecker' | 'baggagechecker';
  name: string;
  officialUrl?: string;
  isGateReady?: boolean;
  subtitle: Record<AppLang, string>;
}

export interface BagCheckerComparisonRow {
  id: string;
  label: Record<AppLang, string>;
  values: Record<BagCheckerToolColumn['id'], Record<AppLang, string>>;
}

export const BAG_CHECKER_TOOLS: BagCheckerToolColumn[] = [
  {
    id: 'gateready',
    name: 'GateReady',
    officialUrl: 'https://gateready.ca/one-bag-every-airline/',
    isGateReady: true,
    subtitle: {
      'en-CA': 'Audited rules + fees + packing',
      'fr-CA': 'Règles vérifiées + frais + valise',
      'zh-Hans': '核查规则 + 费用 + 打包联动'
    }
  },
  {
    id: 'carryonchecker',
    name: 'CarryOnChecker',
    officialUrl: 'https://carryonchecker.net/',
    subtitle: {
      'en-CA': 'carryonchecker.net · Size & weight',
      'fr-CA': 'carryonchecker.net · Taille et poids',
      'zh-Hans': 'carryonchecker.net · 尺寸与重量'
    }
  },
  {
    id: 'carryonsizechecker',
    name: 'CarryOnSizeChecker',
    officialUrl: 'https://carryonsizechecker.com/',
    subtitle: {
      'en-CA': 'carryonsizechecker.com · Dimensions',
      'fr-CA': 'carryonsizechecker.com · Dimensions',
      'zh-Hans': 'carryonsizechecker.com · 尺寸核查'
    }
  },
  {
    id: 'baggagechecker',
    name: 'BaggageChecker-style tools',
    subtitle: {
      'en-CA': 'Unverified count on Dec 23, 2026',
      'fr-CA': 'Nombre non vérifié le 23 déc. 2026',
      'zh-Hans': '2026-12-23 未核实单一官网总数'
    }
  }
];

export const BAG_CHECKER_ROWS: BagCheckerComparisonRow[] = [
  {
    id: 'count',
    label: {
      'en-CA': 'Airline count (checked Dec 23, 2026)',
      'fr-CA': 'Nombre de compagnies (vérifié le 23 déc. 2026)',
      'zh-Hans': '航司数量（2026年12月23日核查）'
    },
    values: {
      gateready: {
        'en-CA': `${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived (audited, Spirit Airlines marked historical)`,
        'fr-CA': `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée (vérifiées, Spirit Airlines historique)`,
        'zh-Hans': `${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份历史归档（已逐家核查）`
      },
      carryonchecker: {
        'en-CA': '79 airlines listed on carryonchecker.net',
        'fr-CA': '79 compagnies listées sur carryonchecker.net',
        'zh-Hans': 'carryonchecker.net 页面标注 79 家航司'
      },
      carryonsizechecker: {
        'en-CA': '195 airlines listed on carryonsizechecker.com',
        'fr-CA': '195 compagnies listées sur carryonsizechecker.com',
        'zh-Hans': 'carryonsizechecker.com 页面标注 195 家航司'
      },
      baggagechecker: {
        'en-CA': 'Could not confirm a single canonical BaggageChecker domain or audited count on Dec 23, 2026 — not guessed here.',
        'fr-CA': 'Impossible de confirmer un domaine canonique BaggageChecker ou un nombre vérifié le 23 déc. 2026 — non inventé ici.',
        'zh-Hans': '2026年12月23日未能核实单一权威 BaggageChecker 域名或准确航司数 — 此处不作臆测。'
      }
    }
  },
  {
    id: 'sources-honesty',
    label: {
      'en-CA': 'Audited sources & missing data honesty',
      'fr-CA': 'Sources vérifiées et transparence',
      'zh-Hans': '官方来源与缺失数据透明度'
    },
    values: {
      gateready: {
        'en-CA': `${ACTIVE_AIRLINE_COUNT}/${ACTIVE_AIRLINE_COUNT} active official policy links + verified dates; ${AUDITED_DIMENSION_AIRLINE_COUNT} audited personal-item boxes and ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} explicit “no audited dimensions on file” notices.`,
        'fr-CA': `${ACTIVE_AIRLINE_COUNT}/${ACTIVE_AIRLINE_COUNT} liens officiels actifs + dates vérifiées ; ${AUDITED_DIMENSION_AIRLINE_COUNT} gabarits personnels vérifiés et ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} avis honnêtes.`,
        'zh-Hans': `${ACTIVE_AIRLINE_COUNT}/${ACTIVE_AIRLINE_COUNT} 现役航司附官方政策链接与核查日期；${AUDITED_DIMENSION_AIRLINE_COUNT} 家已核查个人物品尺寸，${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家如实注明无核查记录。`
      },
      carryonchecker: {
        'en-CA': 'States airline rules are linked to official sources (verify each carrier page before flying).',
        'fr-CA': 'Indique des renvois vers les sources officielles des transporteurs (à confirmer avant le vol).',
        'zh-Hans': '标注引用各航司官方来源（起飞前请以航司页面为准）。'
      },
      carryonsizechecker: {
        'en-CA': 'Broad dimension directory across 195 carriers; confirm fare-family nuances and exact rules with each airline.',
        'fr-CA': 'Large répertoire de dimensions sur 195 transporteurs ; confirmez les nuances tarifaires auprès de chaque compagnie.',
        'zh-Hans': '覆盖面广（195 家尺寸列表）；具体票价类型差异请以航司官网为准。'
      },
      baggagechecker: {
        'en-CA': 'Single-airline lookup tools vary by site; always check for a verified date and direct airline policy link.',
        'fr-CA': 'Les outils par compagnie varient selon les sites ; vérifiez toujours la date et le lien officiel.',
        'zh-Hans': '各类单航司查询站点标准不一；请留意是否标注核查日期与官网直链。'
      }
    }
  },
  {
    id: 'fees-tare',
    label: {
      'en-CA': 'Fee consequences, tare weight & packing',
      'fr-CA': 'Conséquences tarifaires, tare et préparation',
      'zh-Hans': '费用后果、空箱皮重与打包联动'
    },
    values: {
      gateready: {
        'en-CA': 'Yes — fare-family fee calculators (Basic/UltraBasic vs. Standard), empty-bag tare math, software weight meters, and TSA/CATSA liquids check.',
        'fr-CA': 'Oui — calculateurs de frais par famille tarifaire, calcul de tare, jauges logicielles et vérificateur TSA/ACSTA.',
        'zh-Hans': '支持 — 票价类型费用计算器（Basic/UltraBasic vs. 标准）、空箱皮重扣除、重量仪表与 TSA/CATSA 液体核查。'
      },
      carryonchecker: {
        'en-CA': 'Focused on cabin bag dimensions and weight limits rather than full trip packing.',
        'fr-CA': 'Axé sur les dimensions et limites de poids cabine plutôt que sur la préparation complète.',
        'zh-Hans': '侧重随身行李尺寸与限重对比，而非完整打包规划。'
      },
      carryonsizechecker: {
        'en-CA': 'Focused on luggage dimension fit across airlines rather than fee modeling or tare math.',
        'fr-CA': 'Axé sur la compatibilité des dimensions plutôt que sur la modélisation des frais ou la tare.',
        'zh-Hans': '侧重跨航司尺寸适配查询，不含费用计算或空箱皮重建模。'
      },
      baggagechecker: {
        'en-CA': 'Usually dimension-only, one carrier at a time, without tare weight or packing checklists.',
        'fr-CA': 'Généralement limité aux dimensions, une compagnie à la fois, sans tare ni liste de bagages.',
        'zh-Hans': '通常仅限单家航司尺寸核对，不含皮重计算或打包清单。'
      }
    }
  }
];

export const BAG_CHECKER_SUMMARY: Record<AppLang, string> = {
  'en-CA': `Listed airline counts tell only part of the story: CarryOnSizeChecker lists 195 carriers for quick dimension lookups and CarryOnChecker lists 79 for size and weight checks. GateReady focuses on audited depth — ${ACTIVE_AIRLINE_COUNT} active airlines + ${ARCHIVED_AIRLINE_COUNT} archived (verified ${COMPARISON_CHECKED_DATE['en-CA']}), ${ACTIVE_AIRLINE_COUNT}/${ACTIVE_AIRLINE_COUNT} official policy links, honest “no audited dimensions on file” notices where carriers omit fixed personal-item boxes (${UNVERIFIED_DIMENSION_AIRLINE_COUNT} entries), fare-family fee consequences, and empty-bag tare packing math.`,
  'fr-CA': `Le nombre affiché ne raconte qu’une partie de l’histoire : CarryOnSizeChecker répertorie 195 transporteurs pour les dimensions et CarryOnChecker 79 pour taille et poids. GateReady mise sur la profondeur vérifiée : ${ACTIVE_AIRLINE_COUNT} compagnies actives + ${ARCHIVED_AIRLINE_COUNT} archivée (vérifié le ${COMPARISON_CHECKED_DATE['fr-CA']}), ${ACTIVE_AIRLINE_COUNT}/${ACTIVE_AIRLINE_COUNT} liens officiels, avis honnêtes pour les ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} fiches sans gabarit personnel vérifié, conséquences tarifaires et calcul de tare.`,
  'zh-Hans': `单纯对比“航司总数”并不全面：CarryOnSizeChecker 列出 195 家航司尺寸查询，CarryOnChecker 列出 79 家尺寸与限重查询。GateReady 更强调逐家核查与实用深度 — ${ACTIVE_AIRLINE_COUNT} 家现役 + ${ARCHIVED_AIRLINE_COUNT} 份历史归档（${COMPARISON_CHECKED_DATE['zh-Hans']} 核查），${ACTIVE_AIRLINE_COUNT}/${ACTIVE_AIRLINE_COUNT} 官方政策直链、对 ${UNVERIFIED_DIMENSION_AIRLINE_COUNT} 家无固定个人物品盒框的条目如实提示、票价类型费用后果以及空箱皮重打包计算。`
};

