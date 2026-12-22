import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from './airlineGuidesData';
import { CABIN_INTEL_FAMILY_COUNT } from './aircraftData';
import { CASH_OR_CARD_COUNTRY_COUNT } from './cashOrCardData';

export type NavPillarId = 'baggage' | 'entry' | 'money' | 'plan';

export interface NavLinkItem {
  id: string;
  href?: string;
  action?: 'create_trip' | 'dashboard' | 'wallet' | 'packing_lists';
  iconKey:
    | 'one_bag'
    | 'calculator'
    | 'carry_on'
    | 'personal_item'
    | 'liquids'
    | 'airlines'
    | 'tare'
    | 'cabin'
    | 'entry'
    | 'money'
    | 'create_trip'
    | 'dashboard'
    | 'wallet'
    | 'packing'
    | 'outfit'
    | 'seven_day'
    | 'compared'
    | 'faq'
    | 'how_it_works';
  label: { en: string; fr: string; zh: string };
  desc: { en: string; fr: string; zh: string };
  isNew?: boolean;
  featured?: boolean;
}

export interface NavPillarGroup {
  id: NavPillarId;
  label: { en: string; fr: string; zh: string };
  shortDesc: { en: string; fr: string; zh: string };
  directHref?: string;
  items: NavLinkItem[];
}

export const NAV_PILLAR_GROUPS: NavPillarGroup[] = [
  {
    id: 'baggage',
    label: { en: 'Baggage Checks', fr: 'Vérifications bagages', zh: '行李核查' },
    shortDesc: {
      en: 'Will your bag fit? Check sizes, weights, and fees.',
      fr: 'Votre sac passe-t-il ? Tailles, poids et frais.',
      zh: '行李能带吗？核查尺寸、限重与费用。'
    },
    items: [
      {
        id: 'one-bag-every-airline',
        href: '/one-bag-every-airline/',
        iconKey: 'one_bag',
        isNew: true,
        featured: true,
        label: {
          en: 'One Bag, Every Airline',
          fr: 'Un sac, toutes les compagnies',
          zh: '一包测全球航司'
        },
        desc: {
          en: `Check one bag across ${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airlines`,
          fr: `Tester un sac sur ${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée`,
          zh: `一次测遍 ${ACTIVE_AIRLINE_COUNT} 家在营 + ${ARCHIVED_AIRLINE_COUNT} 份归档航司`
        }
      },
      {
        id: 'baggage-fee-calculator',
        href: '/baggage-fee-calculator/',
        iconKey: 'calculator',
        label: {
          en: 'Baggage Fee Calculator',
          fr: 'Calculateur de frais',
          zh: '行李费用计算器'
        },
        desc: {
          en: 'Estimate carry-on & checked fees by fare',
          fr: 'Estimer les frais selon votre classe tarifaire',
          zh: '按舱位票价估算随身与托运费用'
        }
      },
      {
        id: 'carry-on-checker',
        href: '/carry-on-checker/',
        iconKey: 'carry_on',
        label: {
          en: 'Carry-On Size Checker',
          fr: 'Vérificateur cabine',
          zh: '登机箱尺寸检查器'
        },
        desc: {
          en: 'Overhead bin limits by airline & fare',
          fr: 'Limites des coffres selon la compagnie',
          zh: '按航司与票价核查头顶行李架尺寸'
        }
      },
      {
        id: 'personal-item-checker',
        href: '/personal-item-checker/',
        iconKey: 'personal_item',
        label: {
          en: 'Personal-Item Checker',
          fr: 'Article personnel',
          zh: '个人物品尺寸检查器'
        },
        desc: {
          en: 'Under-seat bag sizer comparison',
          fr: 'Comparatif des dimensions sous le siège',
          zh: '对比座椅下方随身包尺寸限制'
        }
      },
      {
        id: 'tsa-liquids-checker',
        href: '/tsa-liquids-checker/',
        iconKey: 'liquids',
        label: {
          en: 'TSA & CATSA Liquids Checker',
          fr: 'Liquides TSA / ACSTA',
          zh: 'TSA / CATSA 液体检查器'
        },
        desc: {
          en: 'Check 100 ml / 3.4 oz security rules',
          fr: 'Vérifier la règle 100 ml / 3,4 oz',
          zh: '核对 100 ml / 3.4 oz 安检液体规定'
        }
      },
      {
        id: 'airlines',
        href: '/airlines/',
        iconKey: 'airlines',
        label: {
          en: 'Airline Baggage Guides',
          fr: 'Guides par compagnie',
          zh: '航司行李政策指南'
        },
        desc: {
          en: `${ACTIVE_AIRLINE_COUNT} active + ${ARCHIVED_AIRLINE_COUNT} archived airline guides`,
          fr: `${ACTIVE_AIRLINE_COUNT} actives + ${ARCHIVED_AIRLINE_COUNT} archivée`,
          zh: `${ACTIVE_AIRLINE_COUNT} 家在营 + ${ARCHIVED_AIRLINE_COUNT} 份归档指南`
        }
      },
      {
        id: 'tare-weight',
        href: '/tare-weight/',
        iconKey: 'tare',
        label: {
          en: 'Suitcase Tare Weight Guide',
          fr: 'Guide poids à vide (tare)',
          zh: '行李箱空重（皮重）指南'
        },
        desc: {
          en: 'Empty shell weights before packing',
          fr: 'Poids des valises vides avant départ',
          zh: '装衣前先扣除空箱自重'
        }
      },
      {
        id: 'cabin-intel',
        href: '/cabin-intel/',
        iconKey: 'cabin',
        label: {
          en: 'Aircraft Cabin Intel',
          fr: 'Infos cabine d’avion',
          zh: '机型客舱情报'
        },
        desc: {
          en: `Overhead bins & seats (${CABIN_INTEL_FAMILY_COUNT} families)`,
          fr: `Coffres et sièges (${CABIN_INTEL_FAMILY_COUNT} familles)`,
          zh: `行李架与座椅（${CABIN_INTEL_FAMILY_COUNT} 大机型家族）`
        }
      }
    ]
  },
  {
    id: 'entry',
    label: { en: 'Customs & Entry', fr: 'Douanes et entrée', zh: '海关与入境' },
    shortDesc: {
      en: 'What forms do you need? Official arrival cards & authorisations.',
      fr: 'Quels formulaires remplir ? Cartes d’arrivée officielles.',
      zh: '出发前要填哪些表？官方入境卡与电子许可直达。'
    },
    directHref: '/entry-requirements/',
    items: [
      {
        id: 'entry-requirements',
        href: '/entry-requirements/',
        iconKey: 'entry',
        featured: true,
        label: {
          en: 'Entry Requirements & Forms',
          fr: 'Conditions d’entrée et formulaires',
          zh: '入境要求与电子申报表'
        },
        desc: {
          en: 'Passport validity, TWAC, TDAC, MDAC, ESTA & official links',
          fr: 'Passeport, TWAC, TDAC, MDAC, ESTA et liens officiels',
          zh: '护照有效期、TWAC/TDAC/MDAC/ESTA 官方直达链接'
        }
      }
    ]
  },
  {
    id: 'money',
    label: { en: 'Money (Cash or No Cash)', fr: 'Argent (comptant ou carte)', zh: '支付（现金或刷卡）' },
    shortDesc: {
      en: 'Cash or card? Know what works before landing.',
      fr: 'Comptant ou carte ? Sachez-le avant d’atterrir.',
      zh: '现金还是刷卡？落地前掌握当地支付习惯。'
    },
    directHref: '/cash-or-card/',
    items: [
      {
        id: 'cash-or-card',
        href: '/cash-or-card/',
        iconKey: 'money',
        featured: true,
        label: {
          en: `Cash-or-Card Guides (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`,
          fr: `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)`,
          zh: `现金还是刷卡指南（${CASH_OR_CARD_COUNTRY_COUNT} 国）`
        },
        desc: {
          en: 'Card acceptance, daily cash, tipping & DCC tips',
          fr: 'Cartes, comptant quotidien, pourboires et DCC',
          zh: '刷卡普及度、日常现金、小费与 DCC 避坑'
        }
      }
    ]
  },
  {
    id: 'plan',
    label: { en: 'Plan My Trip', fr: 'Planifier mon voyage', zh: '规划行程' },
    shortDesc: {
      en: 'Everything in one site: does it fit, what you need, what you packed.',
      fr: 'Tout au même endroit : gabarit, formalités et valises.',
      zh: '一站式整合：能不能装、要带什么、已装好什么。'
    },
    items: [
      {
        id: 'create-trip',
        action: 'create_trip',
        href: '/?action=new_trip&mode=PLANE',
        iconKey: 'create_trip',
        label: { en: 'Create a Trip', fr: 'Créer un voyage', zh: '创建新行程' },
        desc: {
          en: 'Plan dates, airline, forms & bags together',
          fr: 'Dates, compagnie, formulaires et bagages',
          zh: '一站式关联日期、航司、申报表与行李'
        }
      },
      {
        id: 'dashboard',
        action: 'dashboard',
        href: '/dashboard/',
        iconKey: 'dashboard',
        label: { en: 'Travel Dashboard', fr: 'Tableau de bord', zh: '行程工作台' },
        desc: {
          en: 'Manage trips, readiness & quick checks',
          fr: 'Gérer vos voyages et vérifications rapides',
          zh: '管理全部行程、准备度与快捷工具'
        }
      },
      {
        id: 'wallet',
        action: 'wallet',
        href: '/dashboard/?open=wallet',
        iconKey: 'wallet',
        label: { en: 'Travel Wallet', fr: 'Portefeuille de voyage', zh: '旅行证件夹' },
        desc: {
          en: 'PNRs, frequent flyer IDs & reminders',
          fr: 'Codes PNR, fidélité et rappels passeport',
          zh: '预订编号、常旅客卡与护照提醒'
        }
      },
      {
        id: 'packing-lists',
        action: 'packing_lists',
        href: '/dashboard/',
        iconKey: 'packing',
        label: { en: 'Packing Lists', fr: 'Listes de bagages', zh: '打包清单' },
        desc: {
          en: 'Smart weight-tracked packing checklists',
          fr: 'Listes personnalisées avec suivi du poids',
          zh: '支持空箱皮重扣除的智能清单'
        }
      },
      {
        id: 'outfit-calculator',
        href: '/outfit-calculator/',
        iconKey: 'outfit',
        label: { en: 'Outfit Calculator', fr: 'Calculateur de tenues', zh: '穿搭计算器' },
        desc: {
          en: 'Estimate tops, bottoms & laundry count',
          fr: 'Estimer vêtements et jours de lessive',
          zh: '按天数与洗衣频率计算衣物数量'
        }
      },
      {
        id: 'packing-list-7-day',
        href: '/packing-list-7-day/',
        iconKey: 'seven_day',
        label: { en: '7-Day Carry-On List', fr: 'Liste cabine 7 jours', zh: '7 天登机箱清单' },
        desc: {
          en: 'One-bag capsule packing blueprint',
          fr: 'Garde-robe capsule pour 7 jours',
          zh: '一包轻装 7 天胶囊衣橱方案'
        }
      },
      {
        id: 'packing-list-apps-compared',
        href: '/packing-list-apps-compared/',
        iconKey: 'compared',
        label: {
          en: 'Packing Apps Compared',
          fr: 'Comparatif applis bagages',
          zh: '打包应用对比'
        },
        desc: {
          en: 'Compare GateReady with standalone apps',
          fr: 'Comparer GateReady aux autres applis',
          zh: '与主流打包清单及查尺工具横向对比'
        }
      },
      {
        id: 'how-it-works',
        href: '/how-it-works/',
        iconKey: 'how_it_works',
        label: { en: 'How It Works', fr: 'Fonctionnement', zh: '工作原理' },
        desc: {
          en: 'See the full pre-departure workflow',
          fr: 'Découvrir le parcours avant départ',
          zh: '了解完整行前准备流程'
        }
      },
      {
        id: 'faq',
        href: '/faq/',
        iconKey: 'faq',
        label: { en: 'FAQ & Help', fr: 'FAQ et aide', zh: '常见问题与帮助' },
        desc: {
          en: 'Common questions & policy answers',
          fr: 'Réponses aux questions fréquentes',
          zh: '常见问题解答与支持'
        }
      }
    ]
  }
];
