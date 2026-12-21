import { PlainFaqItem } from './faqData';
import {
  ACTIVE_AIRLINE_COUNT,
  ARCHIVED_AIRLINE_COUNT
} from './airlineGuidesData';
import {
  TRIAL_TERMS_EXACT
} from './planEntitlements';
import {
  TRIAL_TERMS_EXACT_FR
} from '../i18n/faqFr';
import {
  TRIAL_TERMS_EXACT_ZH
} from '../i18n/faqZh';

export const ONE_BAG_FAQS_EN: PlainFaqItem[] = [
  {
    question: 'How do I check if my carry-on or suitcase fits across multiple airlines at once?',
    answer: `Enter your bag type (personal item, carry-on, or checked), exterior dimensions including wheels and handles, and packed weight once. GateReady compares your bag live against all ${ACTIVE_AIRLINE_COUNT} active airline policies (+${ARCHIVED_AIRLINE_COUNT} archived historical guide) and shows whether it fits, fits with a fare or weight caveat, or exceeds size or weight limits.`
  },
  {
    question: 'Should I measure my suitcase with wheels and handles included?',
    answer: 'Yes. Airline sizer boxes measure the absolute exterior height, width, and depth — including wheels, top and side handles, feet, and bulging outer pockets. Always weigh your bag fully packed rather than empty.'
  },
  {
    question: 'Why do some airlines show "Dimensions not audited"?',
    answer: 'Some airlines do not publish exact L × W × H limits for every bag type (for example, 23 carriers lack audited L × W × H personal-item dimensions, and 3 carriers publish piece/weight concepts without checked dimensions). GateReady never guesses missing numbers and links you straight to the airline guide and official baggage page.'
  },
  {
    question: 'Can I switch between cm/inches and kg/lb without losing my numbers?',
    answer: 'Yes. Toggling cm ⇄ in or kg ⇄ lb converts your entered dimensions, packed weight, tare weight, presets, verdicts, and over-by deltas live. Your unit preference is saved locally for guests and cloud-synced when signed in.'
  },
  {
    question: 'Do I need an account to check my bag across all 75 airlines?',
    answer: `No — the entire checker, filtering, sorting, and shareable verdict link are free for guests with zero gating. Creating a free account saves your bags to your luggage library and cloud-syncs them to prefill future trips. ${TRIAL_TERMS_EXACT}`
  },
  {
    question: 'Where do the baggage limits, fees, and source links come from?',
    answer: 'Every dimension, weight cap, and displayed fee comes directly from GateReady’s audited published airline policy tables. Each card links straight to that airline’s own official baggage policy domain and shows its last-verified date.'
  }
];

export const ONE_BAG_FAQS_FR: PlainFaqItem[] = [
  {
    question: 'Comment vérifier si mon bagage passe sur plusieurs compagnies en une fois ?',
    answer: `Choisissez le type de bagage (article personnel, cabine ou enregistré), saisissez vos dimensions extérieures roues et poignées incluses ainsi que le poids rempli. GateReady compare instantanément votre sac aux ${ACTIVE_AIRLINE_COUNT} compagnies actives (+ ${ARCHIVED_AIRLINE_COUNT} guide archivé) et affiche la compatibilité, les réserves tarifaires et les dépassements exacts.`
  },
  {
    question: 'Faut-il inclure les roues et les poignées dans la mesure ?',
    answer: 'Oui. Les gabarits des compagnies aériennes incluent les roues, les poignées supérieures et latérales, les patins et les poches extérieures pleines. Pesez toujours le bagage rempli et non à vide.'
  },
  {
    question: 'Pourquoi certaines compagnies indiquent-elles « Dimensions non vérifiées » ?',
    answer: 'Certains transporteurs ne publient pas de limites exactes L × l × H pour chaque type de bagage (par ex. 23 transporteurs sans dimensions L × l × H d’article personnel vérifiées, et 3 transporteurs au concept pièce/poids sans dimensions enregistrées). GateReady n’invente jamais de chiffres et vous renvoie vers la page officielle du transporteur.'
  },
  {
    question: 'Puis-je basculer entre cm/po et kg/lb sans effacer mes valeurs ?',
    answer: 'Oui. Les sélecteurs cm ⇄ po et kg ⇄ lb convertissent en direct vos dimensions, le poids rempli, la tare, les exemples et les écarts. Votre préférence est enregistrée localement (invité) et synchronisée sur votre compte connecté.'
  },
  {
    question: 'Faut-il un compte pour tester un bagage sur les 75 compagnies ?',
    answer: `Non : l’outil complet, les filtres, le tri et le lien de partage sont gratuits sans inscription. Un compte gratuit permet d’enregistrer vos sacs pour préremplir vos prochains voyages. ${TRIAL_TERMS_EXACT_FR}`
  },
  {
    question: 'D’où proviennent les limites, frais et liens sources ?',
    answer: 'Chaque dimension, plafond de poids et frais affiché provient directement des tableaux publiés et vérifiés de GateReady. Chaque fiche renvoie vers le site officiel de la compagnie et indique la date de dernière vérification.'
  }
];

export const ONE_BAG_FAQS_ZH: PlainFaqItem[] = [
  {
    question: '如何一次查看一只行李能否带上多家航空公司？',
    answer: `选择行李类型（个人物品、随身登机箱或托运行李），一次性输入包含轮子与把手在内的外尺寸及装满总重。GateReady 会立即对照全部 ${ACTIVE_AIRLINE_COUNT} 家在营航司（另含 ${ARCHIVED_AIRLINE_COUNT} 份已归档历史指南）计算是否符合、是否存在票价或限重限制以及具体超标数值。`
  },
  {
    question: '测量行李箱时必须算上轮子和把手吗？',
    answer: '必须。机场行李测量框计算的是最大外廓尺寸，包含轮子、顶部与侧边提手、支脚及鼓出的外袋。称重也请按装满后的实际状态填写，勿填空气箱重。'
  },
  {
    question: '为什么部分航司显示“无已核查尺寸”？',
    answer: '部分航司未针对所有行李类型公布精确长×宽×高（例如 23 家航司无已核查的个人物品长宽高，3 家航司仅公布计件/计重制而无托运尺寸上限）。GateReady 绝不猜测缺失数据，而是直接提供该航司指南与官方政策链接。'
  },
  {
    question: '切换 cm/in 或 kg/lb 时会清空已填数字吗？',
    answer: '不会。切换单位会实时换算已填长宽高、总重、空箱皮重、一键示例、结果与超标数值。游客偏好保存在本地浏览器，登录后自动云同步至您的账户。'
  },
  {
    question: '不注册账户也能测遍全部 75 家航司吗？',
    answer: `可以。完整核查结果、筛选、排序与分享链接均对游客免费开放，无任何门槛。创建免费账户可将行李保存到行李库并跨设备云同步，创建行程时直接预填。${TRIAL_TERMS_EXACT_ZH}`
  },
  {
    question: '尺寸、费用和来源链接来自哪里？',
    answer: '所有尺寸、重量上限与展示费用均直接取自 GateReady 已核查的航司公开费率表。每张结果卡片均附有该航司官方网站行李政策链接与最近核查日期。'
  }
];
