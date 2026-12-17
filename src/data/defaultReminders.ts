import { DepartureReminder } from '../types/travel';
import { AppLang } from '../i18n/config';

export const getDefaultDepartureReminders = (lang: AppLang = 'en-CA'): DepartureReminder[] => {
  if (lang === 'fr-CA') {
    return [
      {
        id: 'rem-pre-1',
        title: 'Lessive et tenue : laver et plier tous les vêtements de voyage',
        category: 'PRE_TRIP',
        dueOffsetHours: 72,
        completed: false
      },
      {
        id: 'rem-pre-2',
        title: 'Vérifier les dimensions des bagages et les limites de poids strictes',
        category: 'PRE_TRIP',
        dueOffsetHours: 48,
        completed: false
      },
      {
        id: 'rem-pre-3',
        title: 'Préparer les liquides TSA/ACSTA : 100 mL (3,4 oz) dans 1 sac refermable de 1 L / 1 pinte',
        category: 'PRE_TRIP',
        dueOffsetHours: 48,
        completed: false
      },
      {
        id: 'rem-pre-4',
        title: 'Enregistrement en ligne 24 h avant : confirmer les sièges et télécharger les cartes d’embarquement',
        category: 'PRE_TRIP',
        dueOffsetHours: 24,
        completed: false
      },
      {
        id: 'rem-pre-5',
        title: 'Recharger tous les appareils, téléphones, tablettes, portables et batteries externes',
        category: 'PRE_TRIP',
        dueOffsetHours: 24,
        completed: false
      },
      {
        id: 'rem-day-1',
        title: 'Passeports, pièces d’identité avec photo, permis de conduire et visas dans l’article personnel',
        category: 'DAY_OF',
        dueOffsetHours: 6,
        completed: false
      },
      {
        id: 'rem-day-2',
        title: 'Retirer de l’argent comptant ou des devises étrangères au guichet',
        category: 'DAY_OF',
        dueOffsetHours: 5,
        completed: false
      },
      {
        id: 'rem-day-3',
        title: 'Placer les médicaments sur ordonnance et inhalateurs dans le bagage de cabine',
        category: 'DAY_OF',
        dueOffsetHours: 4,
        completed: false
      },
      {
        id: 'rem-day-4',
        title: 'Vider les gourdes réutilisables avant la file du contrôle de sûreté',
        category: 'DAY_OF',
        dueOffsetHours: 3,
        completed: false
      },
      {
        id: 'rem-day-5',
        title: 'Sécurité à la maison : verrouiller les fenêtres, débrancher les appareils, régler le thermostat',
        category: 'DAY_OF',
        dueOffsetHours: 2,
        completed: false
      }
    ];
  }

  if (lang === 'zh-Hans') {
    return [
      {
        id: 'rem-pre-1',
        title: '衣物清洗与整理：洗净并折叠所有旅行穿搭衣物',
        category: 'PRE_TRIP',
        dueOffsetHours: 72,
        completed: false
      },
      {
        id: 'rem-pre-2',
        title: '核对航司行李尺寸规格与严格限重额度',
        category: 'PRE_TRIP',
        dueOffsetHours: 48,
        completed: false
      },
      {
        id: 'rem-pre-3',
        title: '分装 TSA / CATSA 液体：单瓶 ≤ 100 mL（3.4 oz）放入 1 个 1 L / 1 夸脱透明密封袋',
        category: 'PRE_TRIP',
        dueOffsetHours: 48,
        completed: false
      },
      {
        id: 'rem-pre-4',
        title: '起飞前 24 小时在线值机：确认座位并离线保存电子登机牌',
        category: 'PRE_TRIP',
        dueOffsetHours: 24,
        completed: false
      },
      {
        id: 'rem-pre-5',
        title: '充满所有电子设备：手机、平板、笔记本电脑与充电宝',
        category: 'PRE_TRIP',
        dueOffsetHours: 24,
        completed: false
      },
      {
        id: 'rem-day-1',
        title: '护照、有效带照身份证件、驾照及签证文件放入个人物品随身包',
        category: 'DAY_OF',
        dueOffsetHours: 6,
        completed: false
      },
      {
        id: 'rem-day-2',
        title: '兑换外币或准备适量目的国家现钞及备用银行卡',
        category: 'DAY_OF',
        dueOffsetHours: 5,
        completed: false
      },
      {
        id: 'rem-day-3',
        title: '日常处方药物与哮喘吸入器装入随身行李（勿托运）',
        category: 'DAY_OF',
        dueOffsetHours: 4,
        completed: false
      },
      {
        id: 'rem-day-4',
        title: '过机场安检排队前将随身空水壶彻底倒空',
        category: 'DAY_OF',
        dueOffsetHours: 3,
        completed: false
      },
      {
        id: 'rem-day-5',
        title: '居家出行检查：关锁门窗、拔除闲置电器插头、调好空调温控',
        category: 'DAY_OF',
        dueOffsetHours: 2,
        completed: false
      }
    ];
  }

  return [
    {
      id: 'rem-pre-1',
      title: 'Laundry & Wardrobe: wash and fold all travel outfits',
      category: 'PRE_TRIP',
      dueOffsetHours: 72,
      completed: false
    },
    {
      id: 'rem-pre-2',
      title: 'Verify baggage dimensions and strict weight allowances',
      category: 'PRE_TRIP',
      dueOffsetHours: 48,
      completed: false
    },
    {
      id: 'rem-pre-3',
      title: 'Prepare TSA liquids: 3.4oz (100ml) in 1 clear quart bag',
      category: 'PRE_TRIP',
      dueOffsetHours: 48,
      completed: false
    },
    {
      id: 'rem-pre-4',
      title: '24-hour online check-in: confirm seats & download offline boarding passes',
      category: 'PRE_TRIP',
      dueOffsetHours: 24,
      completed: false
    },
    {
      id: 'rem-pre-5',
      title: 'Charge all devices, mobile phones, iPads, laptops & power banks',
      category: 'PRE_TRIP',
      dueOffsetHours: 24,
      completed: false
    },
    {
      id: 'rem-day-1',
      title: 'Passports, Real IDs, Driver Licenses & Visa documents in Personal Item',
      category: 'DAY_OF',
      dueOffsetHours: 6,
      completed: false
    },
    {
      id: 'rem-day-2',
      title: 'Pick up foreign cash / currency exchange or ATM cash withdrawal',
      category: 'DAY_OF',
      dueOffsetHours: 5,
      completed: false
    },
    {
      id: 'rem-day-3',
      title: 'Pack daily prescription medications & inhalers in carry-on',
      category: 'DAY_OF',
      dueOffsetHours: 4,
      completed: false
    },
    {
      id: 'rem-day-4',
      title: 'Empty reusable water bottles before airport security line',
      category: 'DAY_OF',
      dueOffsetHours: 3,
      completed: false
    },
    {
      id: 'rem-day-5',
      title: 'Home security: lock all windows, unplug appliances, set thermostat',
      category: 'DAY_OF',
      dueOffsetHours: 2,
      completed: false
    }
  ];
};
