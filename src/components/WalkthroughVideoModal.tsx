import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Luggage, 
  Scale, 
  Sparkles, 
  CloudSun, 
  Zap, 
  CheckCircle2, 
  QrCode, 
  FileDown, 
  Crown, 
  X, 
  Volume2, 
  VolumeX,
  Plane,
  Train,
  Ship,
  Bus,
  Car,
  ShieldCheck,
  Smartphone,
  Users,
  Check,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { getCloudSyncLabel, getLiquidsPassLabel } from '../constants/uiLabels';
import { useSubscription } from '../context/SubscriptionContext';
import { hasReachedValueMoment } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { AppLang } from '../i18n/config';
import { ACTIVE_AIRLINE_COUNT, ARCHIVED_AIRLINE_COUNT } from '../data/airlineGuidesData';

interface WalkthroughStep {
  id: string;
  title: string;
  tagline: string;
  description: string;
  duration: number; // seconds
  icon: any;
  color: string;
  isPro?: boolean;
  features: string[];
  mockupType: 'TRIP_SETUP' | 'BAGGAGE_WEIGHT' | 'TRIP_INTEL' | 'CABIN_PLUGS' | 'QR_RECOVERY' | 'PRO_VS_FREE';
}

function getWalkthroughSteps(lang: AppLang): WalkthroughStep[] {
  if (lang === 'zh-Hans') {
    return [
      {
        id: 'intro',
        title: '1. 全球多方式出行网络',
        tagline: '航班、高铁与铁路、邮轮、长途客车及自驾出行',
        description:
          'GateReady 覆盖全球 5 大出行方式。无论是乘机核对随身液体限制、搭乘欧洲或日本铁路、乘坐远洋邮轮、搭乘快线客车还是自驾出游，系统都会为您的行程精准匹配规定与行李限额。',
        duration: 6.5,
        icon: Plane,
        color: 'from-purple-600 to-indigo-600',
        features: [
          '全面适配 5 大出行方式：航班、铁路、邮轮、大巴、自驾',
          `支持全球机场、车站自动补全及 ${ACTIVE_AIRLINE_COUNT} 家在营航司（+${ARCHIVED_AIRLINE_COUNT} 份已归档指南）`,
          '支持家庭、单人及团队出行的多出行人档案管理'
        ],
        mockupType: 'TRIP_SETUP'
      },
      {
        id: 'bags',
        title: '2. 智能行李计重条与 3-1-1 液体核查',
        tagline: '告别意外超重罚款与安检没收',
        description:
          '按件打包行李，采用校准后的软件计重仪表对照航司官方上限（托运通常 50 lb / 23 kg，登机箱 22 lb / 10 kg）。分段颜色预警会在接近高额超重费前提示您，TSA / CATSA 3-1-1 核查器确保随身洗漱瓶合规。',
        duration: 7,
        icon: Luggage,
        color: 'from-blue-600 to-indigo-600',
        features: [
          '带安全余量提示的软件计重仪表，提前防范高额超重费',
          'TSA/CATSA 3-1-1 随身液体合规核查（单瓶 ≤ 100 mL / 3.4 oz）',
          '一键套用打包模板：商务差旅、海滩度假、滑雪、婴幼儿装备'
        ],
        mockupType: 'BAGGAGE_WEIGHT'
      },
      {
        id: 'intel',
        title: '3. 目的地季节气候与支付建议',
        tagline: '按当地常年气候配衣，提前备妥现金与刷卡比例',
        description:
          'GateReady 提供目的地历史季节性气候参考，为您推荐外套、雨具或防晒用品；同时测算当地支付习惯（例如日本、德国需备部分现金，或支持全境感应刷卡）。',
        duration: 6.5,
        icon: CloudSun,
        color: 'from-amber-500 to-rose-500',
        features: [
          '基于历史季节性气候数据推荐穿搭与打包清单',
          '覆盖 50+ 国家/地区的现金与感应信用卡支付比例指南',
          '行前检查清单：居家安全、护照有效期与随身药品准备'
        ],
        mockupType: 'TRIP_INTEL'
      },
      {
        id: 'cabin',
        title: '4. [Silver+] 客舱配置与座椅电源信息',
        tagline: '交流电插座、USB-C 功率与头顶行李架尺寸',
        description:
          '再也不用担心笔记本电脑断电或登机箱被强行托运。GateReady Silver+ 提供主流商业客机（Boeing 787、737 MAX、Airbus A350、A321neo 等）及铁路车厢的座椅电源与头顶行李架适配详情。',
        duration: 6.5,
        icon: Zap,
        color: 'from-violet-600 to-purple-600',
        isPro: true,
        features: [
          '座椅 110V 交流电插座配置与 USB-C 快充功率规格',
          '头顶行李架结构与窄体机预警，减少登机口托运风险',
          '涵盖 Amtrak、Eurostar、Shinkansen 及 VIA Rail 列车行李架信息'
        ],
        mockupType: 'CABIN_PLUGS'
      },
      {
        id: 'recovery',
        title: '5. [Silver+] 隐私保护行李二维码标签与 PDF 导出',
        tagline: '隐藏家庭住址，支持 WhatsApp 与电话直联找回',
        description:
          'GateReady Silver+ 可生成隐藏家庭具体门牌地址的隐私安全二维码标签，让航司地勤或好心拾获者通过 WhatsApp 或电话快速联系您；并可一键导出高清排版 PDF 清单用于离线打印。',
        duration: 6.5,
        icon: QrCode,
        color: 'from-emerald-600 to-teal-600',
        isPro: true,
        features: [
          '隐私安全的行李二维码标签，不公开暴露您的家庭住址',
          '行李延误或遗失时支持 WhatsApp 与电话直接联系找回',
          '支持高清排版 PDF 打包清单与出发核查表打印导出'
        ],
        mockupType: 'QR_RECOVERY'
      },
      {
        id: 'pro_vs_free',
        title: '6. 方案对比：Free、Silver、Gold 与 Platinum',
        tagline: '选择最适合您出行习惯的会员方案',
        description:
          '从免费的 Free 方案开始使用行李计重与打包清单；升级至 Silver、Gold 或 Platinum 可解锁不限件数行李、隐私二维码标签、多出行人及家庭共享同步。所有付费方案均享 14 天退款保证。',
        duration: 8.5,
        icon: Crown,
        color: 'from-purple-600 to-fuchsia-600',
        isPro: true,
        features: [
          'Free (CA$0)：1 位出行人、1 个活跃行程、最多 2 件行李、计重仪表、3-1-1 核查、个人云端同步',
          'Silver (CA$1.99/月 或 CA$19.99/年)：1 位出行人、2 个活跃行程、不限行李与核心全套工具',
          'Gold (CA$3.99/月 或 CA$29.99/年)：2 位出行人、不限活跃行程、2 人与同行旅伴共享同步（最受欢迎）',
          'Platinum (CA$4.99/月 或 CA$39.99/年)：不限出行人、跨设备家庭与团队共享同步'
        ],
        mockupType: 'PRO_VS_FREE'
      }
    ];
  }
  if (lang === 'fr-CA') {
    return [
      {
        id: 'intro',
        title: '1. Réseau mondial multi-modes',
        tagline: 'Avion, train à grande vitesse, croisière, autocar et voiture',
        description:
          'GateReady s’adapte aux 5 grands réseaux de transport : vol avec limites de liquides en cabine, train en Europe ou au Japon, croisière océanique, autocar express ou escapade en voiture.',
        duration: 6.5,
        icon: Plane,
        color: 'from-purple-600 to-indigo-600',
        features: [
          'Les 5 modes synchronisés : avion, train, croisière, autocar, voiture',
          `Saisie semi-automatique des aéroports, gares et ${ACTIVE_AIRLINE_COUNT} compagnies aériennes actives (+${ARCHIVED_AIRLINE_COUNT} fiche archivée)`,
          'Profils multi-voyageurs pour familles, solos et voyages de groupe'
        ],
        mockupType: 'TRIP_SETUP'
      },
      {
        id: 'bags',
        title: '2. Jauges de poids et liquides 3-1-1',
        tagline: 'Évitez les frais d’excédent et les saisies au contrôle',
        description:
          'Préparez chaque bagage avec des jauges calibrées selon les plafonds publiés (50 lb / 23 kg en soute, 22 lb en cabine). Les barres de couleur signalent les seuils critiques tandis que le vérificateur TSA / ACSTA 3-1-1 contrôle vos contenants.',
        duration: 7,
        icon: Luggage,
        color: 'from-blue-600 to-indigo-600',
        features: [
          'Jauges de poids calibrées avec marge avant les frais de surpoids',
          'Vérification des liquides 3-1-1 (≤ 100 mL / 3,4 oz par contenant)',
          'Modèles en 1 clic : affaires, plage, ski, trousse bébé et bambin'
        ],
        mockupType: 'BAGGAGE_WEIGHT'
      },
      {
        id: 'intel',
        title: '3. Guide climat et modes de paiement',
        tagline: 'Préparez vos tenues et le ratio comptant vs carte',
        description:
          'GateReady affiche les normales climatiques saisonnières pour recommander manteaux, imperméables ou protection solaire, ainsi que le profil de paiement du pays (comptant ou paiement sans contact).',
        duration: 6.5,
        icon: CloudSun,
        color: 'from-amber-500 to-rose-500',
        features: [
          'Normales saisonnières à destination avec conseils d’emballage adaptés',
          'Répartition comptant vs carte sans contact pour plus de 50 pays',
          'Listes de départ : domicile, validité du passeport et médicaments'
        ],
        mockupType: 'TRIP_INTEL'
      },
      {
        id: 'cabin',
        title: '4. [Silver+] Fiches cabine et prises électriques',
        tagline: 'Prises secteur, puissance USB-C et coffres supérieurs',
        description:
          'Ne restez plus avec un portable déchargé ou une valise mise en soute à la porte. Consultez les prises 110 V / USB-C PD et le dégagement des coffres sur plus de 20 appareils commerciaux et classes ferroviaires.',
        duration: 6.5,
        icon: Zap,
        color: 'from-violet-600 to-purple-600',
        isPro: true,
        features: [
          'Présence de prises 110 V CA au siège et puissance de charge USB-C',
          'Géométrie des coffres à bagages et alertes de compartiments étroits',
          'Espace bagages ferroviaire pour Amtrak, Eurostar, Shinkansen et VIA Rail'
        ],
        mockupType: 'CABIN_PLUGS'
      },
      {
        id: 'recovery',
        title: '5. [Silver+] Étiquettes QR confidentielles et PDF',
        tagline: 'Protégez votre adresse avec contact direct WhatsApp',
        description:
          'GateReady Silver+ génère des étiquettes QR qui masquent votre adresse domiciliaire tout en permettant aux transporteurs ou à un tiers de vous joindre par WhatsApp ou téléphone. Exportez aussi vos listes en PDF haute résolution.',
        duration: 6.5,
        icon: QrCode,
        color: 'from-emerald-600 to-teal-600',
        isPro: true,
        features: [
          'Étiquettes QR confidentielles protégeant votre adresse personnelle',
          'Contact direct WhatsApp et téléphone si un bagage est égaré',
          'Exportations PDF haute résolution pour impression hors ligne'
        ],
        mockupType: 'QR_RECOVERY'
      },
      {
        id: 'pro_vs_free',
        title: '6. Forfaits : Free, Silver, Gold et Platinum',
        tagline: 'Choisissez la formule adaptée à vos voyages',
        description:
          'Commencez gratuitement avec les jauges de poids et listes d’emballage. Passez à Silver, Gold ou Platinum pour les bagages illimités, les étiquettes QR et la synchronisation familiale. Garantie de remboursement de 14 jours.',
        duration: 8.5,
        icon: Crown,
        color: 'from-purple-600 to-fuchsia-600',
        isPro: true,
        features: [
          'Free (0 $ CA) : 1 voyageur, 1 voyage actif, 2 bagages, jauges de poids, vérificateur 3-1-1, synchro perso',
          'Silver (1,99 $ CA/mois ou 19,99 $ CA/an) : 1 voyageur, 2 voyages actifs, bagages illimités et outils complets',
          'Gold (3,99 $ CA/mois ou 29,99 $ CA/an) : 2 voyageurs, voyages illimités, synchro partagée 2 voyageurs et compagnon (Le plus populaire)',
          'Platinum (4,99 $ CA/mois ou 39,99 $ CA/an) : voyageurs illimités, partage familial sur tous vos appareils'
        ],
        mockupType: 'PRO_VS_FREE'
      }
    ];
  }
  return [
  {
    id: 'intro',
    title: '1. Multi-Modal Global Transit Network',
    tagline: 'Flights, High-Speed Rail, Cruises, Buses & Road Trips',
    description: 'Gate Ready syncs across all 5 world travel networks. Whether flying with carry-on liquid limits, taking European or Japanese rail, embarking on an ocean cruise, boarding an express coach, or hitting the open highway, Gate Ready tailors regulations and allowances to your journey.',
    duration: 6.5,
    icon: Plane,
    color: 'from-purple-600 to-indigo-600',
    features: [
      'All 5 major transit modes synced: Air, Rail, Cruise, Bus, Car',
      `Global airport & station auto-complete across ${ACTIVE_AIRLINE_COUNT} active airlines (+${ARCHIVED_AIRLINE_COUNT} archived guide)`,
      'Multi-traveler profiles for families, solo explorers, and group trips'
    ],
    mockupType: 'TRIP_SETUP'
  },
  {
    id: 'bags',
    title: '2. Smart Luggage Scales & TSA 3-1-1 Liquids',
    tagline: 'Eliminate surprise overweight fees & security confiscations',
    description: 'Pack bag-by-bag with calibrated digital weight meters matched to airline caps (50 lbs / 23 kg checked, 22 lbs carry-on). Color-coded warning bars warn you before you hit steep overweight fees, while the automated TSA 3-1-1 checker ensures every toiletry bottle is compliant.',
    duration: 7,
    icon: Luggage,
    color: 'from-blue-600 to-indigo-600',
    features: [
      'Calibrated bag weight meters with headroom warnings before steep overweight fees trigger',
      'TSA 3-1-1 liquids compliance verification (under 3.4 oz / 100 ml per bottle)',
      '1-tap luggage presets: Business, Beach Resort, Ski Trip, Toddler & Baby kits'
    ],
    mockupType: 'BAGGAGE_WEIGHT'
  },
  {
    id: 'intel',
    title: '3. Destination Climate & Currency Advisor',
    tagline: 'Pack for local weather and cash vs. digital payments',
    description: 'Gate Ready provides destination seasonal climate norms to recommend rain layers, warm coats, or sun protection. It also calculates your destination payment profile—specifying whether you will need local cash (e.g., Japan, Germany) or if digital tap-to-pay is accepted everywhere.',
    duration: 6.5,
    icon: CloudSun,
    color: 'from-amber-500 to-rose-500',
    features: [
      'Destination seasonal climate norms with tailored packing suggestions',
      'Local currency breakdown: Cash vs. Contactless card mix for 50+ countries',
      'Pre-departure home security, passport validity & medication checklists'
    ],
    mockupType: 'TRIP_INTEL'
  },
  {
    id: 'cabin',
    title: '4. [Silver+] Aircraft Cabin Intel & In-Seat Power',
    tagline: 'AC power outlets, USB-C watts & overhead bin dimensions',
    description: 'Never get stuck with a dead laptop or a gate-checked roller bag. Gate Ready Silver+ provides seat-back electrical outlet maps (110V AC vs USB-C PD wattages) and overhead bin clearances for 20+ commercial aircraft (Boeing 787, 737 MAX, Airbus A350, A321neo) and train coach classes.',
    duration: 6.5,
    icon: Zap,
    color: 'from-violet-600 to-purple-600',
    isPro: true,
    features: [
      'In-seat AC power outlet availability & USB-C fast-charging wattage specs',
      'Overhead bin geometry & pivot bin warnings to prevent gate-checking',
      'Rail coach luggage rack space for Amtrak, Eurostar, Shinkansen & VIA Rail'
    ],
    mockupType: 'CABIN_PLUGS'
  },
  {
    id: 'recovery',
    title: '5. [Silver+] Privacy QR Luggage Tags & PDF Exports',
    tagline: 'Conceal home address with instant WhatsApp bag recovery',
    description: 'Gate Ready Silver+ issues smart privacy-safe QR luggage tags. Unlike traditional luggage tags that display your home address to onlookers, these QR tags allow airlines and good Samaritans to contact you directly via WhatsApp or encrypted phone. Export high-resolution formatted PDF lists for one-tap printing.',
    duration: 6.5,
    icon: QrCode,
    color: 'from-emerald-600 to-teal-600',
    isPro: true,
    features: [
      'Privacy-safe QR luggage tags protecting your home address from public view',
      'Direct WhatsApp & phone contact recovery if airline mishandles luggage',
      'High-resolution formatted PDF packing lists and departure audit exports'
    ],
    mockupType: 'QR_RECOVERY'
  },
  {
    id: 'pro_vs_free',
    title: '6. Plans: Free vs Silver vs Gold vs Platinum',
    tagline: 'Choose the plan that fits your travel style',
    description: 'Start free with essential luggage scales and packing checklists. Upgrade to Silver, Gold, or Platinum for unlimited bags, privacy QR tags, multiple travelers, and shared family sync. All paid plans include a 14-day money-back guarantee.',
    duration: 8.5,
    icon: Crown,
    color: 'from-purple-600 to-fuchsia-600',
    isPro: true,
    features: [
      'Free (CA$0): 1 traveler, 1 active trip, 2 bags, digital weight scales, TSA liquids checker, personal cloud sync',
      'Silver (CA$1.99/mo or CA$19.99/year): 1 traveler, 2 active trips, unlimited bags & all core tools',
      'Gold (CA$3.99/mo or CA$29.99/year): 2 travelers, unlimited active trips, shared 2-traveler & companion sync (Most Popular)',
      'Platinum (CA$4.99/mo or CA$39.99/year): Unlimited travelers, shared family & group device sync'
    ],
    mockupType: 'PRO_VS_FREE'
  }
];
}

interface WalkthroughVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTripDialog?: () => void;
}

export const WalkthroughVideoModal: React.FC<WalkthroughVideoModalProps> = ({
  isOpen,
  onClose,
  onOpenTripDialog
}) => {
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const walkthroughSteps = getWalkthroughSteps(lang);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0); // 0 to 100% of current step
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.5>(1);
  const { isPro, openPaywall } = useSubscription();

  const step = walkthroughSteps[currentStepIndex];

  // Self-contained Web Audio API chime on slide transition (when unmuted)
  const audioContextRef = useRef<AudioContext | null>(null);

  const playChime = () => {
    if (isMuted || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioCtx();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Ignore audio synthesis errors on strict autoplay policies
    }
  };

  // Auto-play animation timer
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    const intervalMs = 50;
    const totalStepMs = (step.duration / playbackSpeed) * 1000;
    const increment = (intervalMs / totalStepMs) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          // Transition to next slide
          if (currentStepIndex < walkthroughSteps.length - 1) {
            setCurrentStepIndex((idx) => {
              const nextIdx = idx + 1;
              playChime();
              return nextIdx;
            });
            return 0;
          } else {
            // Reached end, pause
            setIsPlaying(false);
            return 100;
          }
        }
        return prev + increment;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isOpen, isPlaying, currentStepIndex, step.duration, playbackSpeed, isMuted]);

  // Reset when dialog opens
  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
      setProgress(0);
      setIsPlaying(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const handleNext = () => {
    if (currentStepIndex < walkthroughSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
      setProgress(0);
      playChime();
    } else {
      onClose();
      if (onOpenTripDialog) onOpenTripDialog();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
      setProgress(0);
      playChime();
    }
  };

  const handleSelectStep = (idx: number) => {
    setCurrentStepIndex(idx);
    setProgress(0);
    playChime();
  };

  const handleRestart = () => {
    setCurrentStepIndex(0);
    setProgress(0);
    setIsPlaying(true);
    playChime();
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 cursor-pointer min-h-screen"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-4xl my-auto bg-slate-900 text-white rounded-3xl shadow-2xl border border-purple-500/30 overflow-hidden flex flex-col max-h-[95vh] cursor-default relative z-[100000]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Video Player Bar */}
        <div className="px-5 py-3.5 bg-slate-950/95 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-300 flex items-center justify-center">
              <Play className="w-4 h-4 fill-purple-300 ml-0.5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black flex items-center gap-2">
                <span>{pick('Gate Ready Product Tour & Guide', 'Visite guidée GateReady', 'GateReady 功能导览与使用指南')}</span>
                <span className="text-[10px] bg-purple-500/30 text-purple-300 border border-purple-400/30 font-bold px-2 py-0.2 rounded-full hidden sm:inline">
                  {pick('Interactive Walkthrough', 'Visite interactive', '互动演示')}
                </span>
                {step.isPro && (
                  <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 px-2 py-0.2 rounded-full flex items-center gap-1 shadow-sm">
                    <Crown className="w-3 h-3 fill-purple-950" /> {pick('Silver+ Feature', 'Fonction Silver+', 'Silver+ 功能')}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isFr
                  ? `Étape ${currentStepIndex + 1} sur ${walkthroughSteps.length} : ${step.title}`
                  : isZh
                  ? `第 ${currentStepIndex + 1} / ${walkthroughSteps.length} 步：${step.title}`
                  : `Step ${currentStepIndex + 1} of ${walkthroughSteps.length}: ${step.title}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Speed Toggle */}
            <button
              type="button"
              onClick={() => setPlaybackSpeed(playbackSpeed === 1 ? 1.5 : 1)}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition-colors cursor-pointer"
              title={pick('Playback speed', 'Vitesse de lecture', '播放速度')}
            >
              {playbackSpeed}x
            </button>

            {/* Audio Chime Mute/Unmute */}
            <button
              type="button"
              onClick={() => {
                setIsMuted(!isMuted);
                if (isMuted) playChime();
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors cursor-pointer"
              title={
                isMuted
                  ? pick('Unmute sound effects', 'Activer le son', '开启提示音')
                  : pick('Mute sound effects', 'Couper le son', '静音提示音')
              }
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-purple-300" />}
            </button>

            {/* Restart */}
            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors cursor-pointer"
              title={pick('Restart from beginning', 'Recommencer depuis le début', '从头重新播放')}
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={pick('Close walkthrough', 'Fermer la visite guidée', '关闭功能导览')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Story Progress Bars (Instagram / YouTube Stories style) */}
        <div className="px-5 pt-3 pb-1 bg-slate-950/60 flex items-center gap-1.5">
          {walkthroughSteps.map((s, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden cursor-pointer group relative"
                title={isFr ? `Aller à ${s.title}` : isZh ? `跳转至 ${s.title}` : `Go to ${s.title}`}
              >
                <div
                  className={`h-full transition-all ${
                    s.isPro 
                      ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400' 
                      : 'bg-gradient-to-r from-purple-400 to-indigo-400'
                  }`}
                  style={{
                    width: isCompleted ? '100%' : isCurrent ? `${progress}%` : '0%'
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Main Interactive Screenplay Stage */}
        <div className="p-5 sm:p-7 flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Narrative & Voiceover Summary */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-bold">
              {React.createElement(step.icon, { className: 'w-4 h-4 text-purple-300' })}
              <span>{step.tagline}</span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight flex items-center gap-2">
                <span>{step.title}</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                {step.description}
              </p>
            </div>

            {/* Core Capabilities Checklist */}
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                {pick('Key Highlights:', 'Points clés :', '核心亮点：')}
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {step.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Action if Pro Feature */}
            {step.isPro && !isPro && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-amber-200">
                  <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{pick('Silver+ feature included in Silver, Gold & Platinum plans', 'Fonction Silver+ incluse dans Silver, Gold et Platinum', 'Silver、Gold 与 Platinum 方案均含 Silver+ 专属功能')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!hasReachedValueMoment() && typeof window !== 'undefined') {
                      onClose();
                      window.location.href = lPath('/pricing');
                      return;
                    }
                    openPaywall(
                      pick(
                        'Unlock all Silver, Gold & Platinum tools with a free 7-day trial.',
                        'Débloquez tous les outils Silver, Gold et Platinum avec un essai gratuit de 7 jours.',
                        '开启 7 天免费试用，解锁 Silver、Gold 与 Platinum 全套工具。'
                      ),
                      { userInitiated: true }
                    );
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 text-[10px] font-black uppercase tracking-wider cursor-pointer shrink-0 transition-colors"
                >
                  {pick('Upgrade', 'Voir les forfaits', '立即升级')}
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Visual Simulated App UI Demo / Interactive Mockup */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-700/80 bg-slate-950 p-4 sm:p-5 shadow-2xl relative overflow-hidden">
              {/* Simulated Browser Chrome Top Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-[11px] text-slate-400 mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                  <span className="ml-2 font-mono text-[10px] text-slate-500">gateready.ca</span>
                </div>
                <span className="text-[10px] font-bold text-purple-400">
                  {pick('Interactive Feature Showcase', 'Vitrine interactive des fonctions', '功能交互界面演示')}
                </span>
              </div>

              {/* 1. Dynamic Mockup: TRIP_SETUP */}
              {step.mockupType === 'TRIP_SETUP' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-purple-900/30 border border-purple-500/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                        {pick('5 Syncable Transit Networks', '5 réseaux de transport pris en charge', '支持 5 大同步交通网络')}
                      </span>
                      <h4 className="text-sm font-black text-white">
                        {pick('Paris Vacation · Multi-Modal', 'Vacances à Paris · Multi-modes', '巴黎度假 · 多方式联程')}
                      </h4>
                      <p className="text-[11px] text-purple-200">
                        {pick('New York (JFK) → Paris (CDG) • Air France', 'New York (JFK) → Paris (CDG) • Air France', '纽约 (JFK) → 巴黎 (CDG) • Air France')}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-[10px] font-bold shadow-xs">
                      {pick('Flights', 'Avion', '航班')}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-bold text-slate-300">
                    <div className="p-2 rounded-xl bg-purple-950/80 border border-fuchsia-400/50 text-fuchsia-300">
                      <Plane className="w-4 h-4 mx-auto mb-1" />
                      <span>{pick('Flights', 'Vols', '航班')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-emerald-300">
                      <Train className="w-4 h-4 mx-auto mb-1" />
                      <span>{pick('Rail', 'Train', '铁路')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-400/50 text-cyan-300">
                      <Ship className="w-4 h-4 mx-auto mb-1" />
                      <span>{pick('Cruise', 'Croisière', '邮轮')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-indigo-950/80 border border-indigo-400/50 text-indigo-300">
                      <Bus className="w-4 h-4 mx-auto mb-1" />
                      <span>{pick('Bus', 'Autocar', '大巴')}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-400/50 text-amber-300">
                      <Car className="w-4 h-4 mx-auto mb-1" />
                      <span>{pick('Road Trip', 'Voiture', '自驾')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400">{pick('Travelers', 'Voyageurs', '出行人')}</span>
                      <p className="font-bold text-white mt-0.5">{pick('Family (Mom, Dad, Child)', 'Famille (Maman, Papa, Enfant)', '家庭出行（妈妈、爸爸、孩子）')}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400">{pick('Luggage Allowance', 'Franchise bagages', '行李限额')}</span>
                      <p className="font-bold text-emerald-400 mt-0.5">{pick('2 Free Bags + Unlimited (Silver+)', '2 bagages gratuits + Illimité (Silver+)', '免费版 2 件 + Silver+ 不限件数')}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Dynamic Mockup: BAGGAGE_WEIGHT */}
              {step.mockupType === 'BAGGAGE_WEIGHT' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Luggage className="w-4 h-4 text-purple-400" />
                        <span>{pick('Suitcase (Checked Bag 1)', 'Valise (Bagage enregistré 1)', '拉杆箱（托运行李 1）')}</span>
                      </span>
                      <span className="text-xs font-black text-emerald-400">{pick('42.5 / 50.0 lbs (85%)', '42,5 / 50,0 lb (85 %)', '19.3 / 22.7 kg (85%)')}</span>
                    </div>

                    {/* Animated Progress Meter */}
                    <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full w-[85%]" />
                    </div>
                    <p className="text-[10px] text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />{' '}
                      {pick(
                        'Safe weight — 7.5 lbs headroom before $100–$150 overweight baggage fees trigger',
                        'Poids sûr — marge de 7,5 lb avant les frais de surpoids de 100 $–150 $',
                        '重量安全 — 距超重触发阈值仍有 3.4 kg (7.5 lb) 余量，避免 $100–$150 超重罚金'
                      )}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
                        3-1-1
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{pick('3-1-1 Liquids Check', 'Vérification liquides 3-1-1', '3-1-1 液体合规检查')}</p>
                        <p className="text-[10px] text-slate-400">
                          {pick('All carry-on bottles ≤ 3.4 oz in 1 clear quart bag', 'Tous les flacons de cabine ≤ 100 mL / 3,4 oz dans 1 sac 1 L', '所有随身瓶装液体均 ≤ 100 mL (3.4 oz) 并装入 1 个透明袋')}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      {getLiquidsPassLabel(lang)}
                    </span>
                  </div>
                </div>
              )}

              {/* 3. Dynamic Mockup: TRIP_INTEL */}
              {step.mockupType === 'TRIP_INTEL' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/30 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {pick('Paris Seasonal Climate (Spring Avg)', 'Climat saisonnier à Paris (moy. printemps)', '巴黎季节性气候参考（春季均值）')}
                      </span>
                      <h4 className="text-sm font-black text-white">
                        {pick('16°C / 61°F — Spring Mild Afternoon', '16 °C / 61 °F — Après-midi doux de printemps', '16°C / 61°F — 春季温和午后')}
                      </h4>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {pick('Scattered light showers. Pack light trench coat & compact travel umbrella.', 'Averses éparses. Prévoyez un imperméable léger et un parapluie compact.', '偶有零星小雨。建议携带轻薄风衣与便携折叠伞。')}
                      </p>
                    </div>
                    <CloudSun className="w-8 h-8 text-amber-400 shrink-0" />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400">{pick('Destination Payment Profile', 'Profil de paiement à destination', '目的地支付习惯')}</span>
                      <p className="font-bold text-white">{pick('France: 90% Contactless Card / 10% Cash', 'France : 90 % carte sans contact / 10 % comptant', '法国：90% 感应刷卡 / 10% 现金')}</p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded-md">
                      {pick('€ Euro Tap-to-Pay', '€ Paiement sans contact', '€ 欧元支持感应支付')}
                    </span>
                  </div>
                </div>
              )}

              {/* 4. Dynamic Mockup: CABIN_PLUGS (PRO) */}
              {step.mockupType === 'CABIN_PLUGS' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-violet-950/40 border border-violet-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-violet-400" />
                        <span>{pick('Boeing 787-9 Dreamliner Cabin Specs', 'Spécifications cabine Boeing 787-9 Dreamliner', 'Boeing 787-9 Dreamliner 客舱规格')}</span>
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                        {pick('High Power In-Seat', 'Haute puissance au siège', '座椅高功率供电')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
                      <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                        {pick('⚡ 110V AC In-Seat Power (Every Seat)', '⚡ Prise 110 V CA (chaque siège)', '⚡ 110V 交流电插座（全舱配备）')}
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                        {pick('🔌 65W High-Speed USB-C PD', '🔌 USB-C PD haute vitesse 65 W', '🔌 65W 高速 USB-C PD 快充')}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between">
                    <span>{pick('Overhead Bin Clearance: Deep Pivot Bins (Rollers fit on side)', 'Coffres supérieurs : compartiments profonds (valises sur le côté)', '头顶行李架：深舱旋转式行李架（登机箱可侧放）')}</span>
                    <span className="text-emerald-400 font-bold">{pick('Zero Gate-Check Risk', 'Risque minimal en soute', '强制托运风险极低')}</span>
                  </div>
                </div>
              )}

              {/* 5. Dynamic Mockup: QR_RECOVERY (PRO) */}
              {step.mockupType === 'QR_RECOVERY' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-lg">
                        100%
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">{pick('Gate Ready Pass Issued', 'Laissez-passer GateReady émis', 'GateReady 出行通已就绪')}</h4>
                        <p className="text-[11px] text-emerald-300">
                          {pick(
                            `Luggage weights verified • ${getLiquidsPassLabel(false)} • Passport ready`,
                            `Poids des sacs vérifiés • ${getLiquidsPassLabel(true)} • Passeport prêt`,
                            `行李重量已核对 • ${getLiquidsPassLabel('zh-Hans')} • 护照已就绪`
                          )}
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-indigo-400 shrink-0" />
                      <div>
                        <p className="font-bold text-white text-[11px]">{pick('Emergency QR Bag Tag', 'Étiquette QR d’urgence', '紧急联系二维码行李牌')}</p>
                        <p className="text-[10px] text-emerald-400">{pick('Home address hidden', 'Adresse domiciliaire masquée', '已隐藏家庭住址')}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                      <FileDown className="w-5 h-5 text-purple-400 shrink-0" />
                      <div>
                        <p className="font-bold text-white text-[11px]">{pick('Formatted PDF List', 'Liste PDF formatée', '标准排版 PDF 清单')}</p>
                        <p className="text-[10px] text-slate-400">{pick('Printable offline sheet', 'Feuille imprimable hors ligne', '支持离线打印携带')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 6. Dynamic Mockup: PRO_VS_FREE (4-Column Comparison: Free / Silver / Gold / Platinum) */}
              {step.mockupType === 'PRO_VS_FREE' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
                    {/* 1. Free Card */}
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Free</span>
                      <p className="font-black text-white text-xs">{pick('CA$0 Free', '0 $ CA Free', 'CA$0 Free')}</p>
                      <ul className="space-y-0.5 text-[9px] text-slate-300 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {pick('1 traveler', '1 voyageur', '1 位出行人')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {pick('1 active trip', '1 voyage actif', '1 个活跃行程')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {pick('2 bags total', '2 bagages max', '最多 2 件行李')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {pick('Luggage scales', 'Balances à bagages', '行李计重仪表')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {pick('TSA 3-1-1 checker', 'Contrôle 3-1-1', 'TSA 3-1-1 核查')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {pick('Seasonal climate guide', 'Guide climat', '季节气候参考')}</li>
                      </ul>
                    </div>

                    {/* 2. Silver Card */}
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider block">Silver</span>
                      <p className="font-black text-white text-xs">{pick('CA$1.99', '1,99 $ CA', 'CA$1.99')}<span className="text-[8px] text-slate-400 font-normal">{pick('/mo', '/mois', '/月')}</span></p>
                      <p className="text-[8px] text-emerald-400 font-bold">{pick('CA$19.99/year (CA$1.67/mo) · 2 months free', '19,99 $ CA/an (1,67 $ CA/mois) · 2 mois offerts', 'CA$19.99/年 (折合 CA$1.67/月) · 省 2 个月')}</p>
                      <ul className="space-y-0.5 text-[9px] text-slate-300 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {pick('1 traveler', '1 voyageur', '1 位出行人')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {pick('2 active trips', '2 voyages actifs', '2 个活跃行程')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {pick('Unlimited bags', 'Bagages illimités', '不限行李件数')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {pick('Core packing tools', 'Outils complets', '全套打包工具')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {pick('Cabin & plugs intel', 'Cabine et prises', '客舱与电源详情')}</li>
                      </ul>
                    </div>

                    {/* 3. Gold Card (Most Popular) */}
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-950/90 via-slate-900 to-amber-950/40 border-2 border-amber-400/90 space-y-1 relative shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-amber-400 uppercase tracking-wider">Gold</span>
                        <span className="text-[7px] bg-amber-400 text-purple-950 font-black px-1 py-0.2 rounded uppercase">{pick('Popular', 'Populaire', '热门')}</span>
                      </div>
                      <p className="font-black text-white text-xs">{pick('CA$3.99', '3,99 $ CA', 'CA$3.99')}<span className="text-[8px] text-slate-400 font-normal">{pick('/mo', '/mois', '/月')}</span></p>
                      <p className="text-[8px] text-emerald-400 font-bold">{pick('CA$29.99/year (CA$2.50/mo) · save 37%', '29,99 $ CA/an (2,50 $ CA/mois) · -37 %', 'CA$29.99/年 (折合 CA$2.50/月) · 省 37%')}</p>
                      <ul className="space-y-0.5 text-[9px] text-amber-200/90 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {pick('2 travelers', '2 voyageurs', '2 位出行人')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {pick('Unlimited trips', 'Voyages illimités', '不限行程数量')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {pick('Unlimited bags', 'Bagages illimités', '不限行李件数')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {getCloudSyncLabel(lang)}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {pick('All core tools', 'Tous les outils', '全套核心工具')}</li>
                      </ul>
                    </div>

                    {/* 4. Platinum Card */}
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-indigo-500/50 space-y-1">
                      <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-wider block">Platinum</span>
                      <p className="font-black text-white text-xs">{pick('CA$4.99', '4,99 $ CA', 'CA$4.99')}<span className="text-[8px] text-slate-400 font-normal">{pick('/mo', '/mois', '/月')}</span></p>
                      <p className="text-[8px] text-emerald-400 font-bold">{pick('CA$39.99/year (CA$3.33/mo) · save 33%', '39,99 $ CA/an (3,33 $ CA/mois) · -33 %', 'CA$39.99/年 (折合 CA$3.33/月) · 省 33%')}</p>
                      <ul className="space-y-0.5 text-[9px] text-slate-300 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {pick('Unlimited travelers', 'Voyageurs illimités', '不限出行人')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {pick('Family sharing', 'Partage familial', '家庭成员共享')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {pick('Unlimited trips', 'Voyages illimités', '不限行程数量')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {pick('Unlimited bags', 'Bagages illimités', '不限行李件数')}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {getCloudSyncLabel(lang)}</li>
                      </ul>
                    </div>
                  </div>

                  {/* 14-Day Guarantee Notice */}
                  <div className="flex items-center justify-between px-1 text-[10px] text-slate-400">
                    <span className="flex items-center gap-1 text-emerald-400 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {pick('14-day money-back guarantee', 'Garantie de remboursement de 14 jours', '14 天退款保证')}
                    </span>
                    <span>{pick('All paid plans include instant access', 'Accès immédiat à tous les forfaits payants', '所有付费方案购买后立即开通')}</span>
                  </div>

                  {!isPro && (
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!hasReachedValueMoment() && typeof window !== 'undefined') {
                            onClose();
                            window.location.href = lPath('/pricing');
                            return;
                          }
                          openPaywall(undefined, { defaultShowPlans: true, userInitiated: true, context: 'plans' });
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-fuchsia-500 hover:from-amber-300 hover:to-fuchsia-400 text-purple-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 fill-purple-950" />
                        <span>{pick('Compare Plans & Upgrade', 'Comparer les forfaits', '对比方案与升级')}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Navigation & Playback Controls Bar */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-white" />
                  <span>{pick('Pause', 'Pause', '暂停')}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{pick('Play', 'Lecture', '继续播放')}</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-slate-400 hidden sm:inline">
              {isFr
                ? `Diapo ${currentStepIndex + 1} sur ${walkthroughSteps.length}`
                : isZh
                ? `第 ${currentStepIndex + 1} / ${walkthroughSteps.length} 页`
                : `Slide ${currentStepIndex + 1} of ${walkthroughSteps.length}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentStepIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="h-9 px-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{pick('Prev', 'Préc.', '上一页')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="h-9 px-4 sm:px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/30 active:scale-95 transition-all cursor-pointer"
            >
              <span>
                {currentStepIndex === walkthroughSteps.length - 1
                  ? pick('Start Packing Now', 'Commencer à préparer', '立即开始打包')
                  : pick('Next Feature', 'Fonction suivante', '下一项功能')}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
