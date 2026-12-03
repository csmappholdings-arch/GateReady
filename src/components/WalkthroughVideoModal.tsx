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
  Compass,
  MapPin,
  Droplets,
  Footprints,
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
import { useSubscription } from '../context/SubscriptionContext';
import { hasReachedValueMoment } from '../utils/valueMoment';
import { useLanguage } from '../i18n/LanguageContext';
import { TERMINAL_HUB_COUNT } from '../data/terminalHubsData';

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
  mockupType: 'TRIP_SETUP' | 'BAGGAGE_WEIGHT' | 'TRIP_INTEL' | 'TERMINAL_MAPS' | 'CABIN_PLUGS' | 'QR_RECOVERY' | 'PRO_VS_FREE';
}

function getWalkthroughSteps(isFr: boolean): WalkthroughStep[] {
  if (isFr) {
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
          'Saisie semi-automatique des aéroports, gares et 56 compagnies aériennes',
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
        id: 'terminal_maps',
        title: `4. [Silver+] Plans des aérogares (${TERMINAL_HUB_COUNT} grands hubs)`,
        tagline: 'Stations d’eau filtrée, toilettes et prises par zone de porte',
        description:
          `GateReady Silver+ débloque les schémas statiques de ${TERMINAL_HUB_COUNT} grands aéroports en Amérique du Nord, Europe et Asie (avec Londres Heathrow T5 gratuit) pour estimer la distance à pied vers l’eau filtrée, les toilettes accessibles et les prises depuis votre zone de porte.`,
        duration: 7.5,
        icon: Compass,
        color: 'from-cyan-600 to-blue-600',
        isPro: true,
        features: [
          `${TERMINAL_HUB_COUNT} grands aéroports mondiaux (Amérique du Nord, Europe et Asie ; LHR T5 gratuit)`,
          'Distances et temps de marche estimés depuis votre zone de porte sélectionnée',
          'Stations d’eau filtrée, toilettes accessibles / familiales et prises électriques'
        ],
        mockupType: 'TERMINAL_MAPS'
      },
      {
        id: 'cabin',
        title: '5. [Silver+] Fiches cabine et prises électriques',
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
        title: '6. [Silver+] Étiquettes QR confidentielles et PDF',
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
        title: '7. Forfaits : Free, Silver, Gold et Platinum',
        tagline: 'Choisissez la formule adaptée à vos voyages',
        description:
          'Commencez gratuitement avec les jauges de poids et listes d’emballage. Passez à Silver, Gold ou Platinum pour les bagages illimités, les plans d’aérogares, les étiquettes QR et la synchronisation familiale. Garantie de remboursement de 14 jours.',
        duration: 8.5,
        icon: Crown,
        color: 'from-purple-600 to-fuchsia-600',
        isPro: true,
        features: [
          'Free (0 $) : 1 voyageur, 1 voyage actif, 2 bagages, jauges de poids, vérificateur 3-1-1, synchro perso',
          'Silver (1,99 $/mois ou 19,99 $/an) : 1 voyageur, 2 voyages actifs, bagages illimités et outils complets',
          'Gold (3,99 $/mois ou 29,99 $/an) : 2 voyageurs, voyages illimités, synchro compagnon (Le plus populaire)',
          'Platinum (4,99 $/mois ou 39,99 $/an) : voyageurs illimités, partage familial sur tous vos appareils'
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
      'Global airport & station auto-complete across 56 international airlines',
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
    id: 'terminal_maps',
    title: `4. [Silver+] Airport Terminal Maps (${TERMINAL_HUB_COUNT} Major Hubs)`,
    tagline: 'Water refill stations, accessible restrooms & power by gate zone',
    description: `Gate Ready Silver+ unlocks static reference concourse schematics for ${TERMINAL_HUB_COUNT} major airports across North America, Europe, and Asia (with London Heathrow T5 open free). Pick your gate zone manually to view estimated walking distance and time to water refill stations, restrooms, and power outlets.`,
    duration: 7.5,
    icon: Compass,
    color: 'from-cyan-600 to-blue-600',
    isPro: true,
    features: [
      `${TERMINAL_HUB_COUNT} major global airport hubs across North America, Europe & Asia (LHR T5 free preview)`,
      'Estimated walking distance & minutes from your manually selected gate zone',
      'Filtered water refill stations, accessible/family restrooms & power outlets'
    ],
    mockupType: 'TERMINAL_MAPS'
  },
  {
    id: 'cabin',
    title: '5. [Silver+] Aircraft Cabin Intel & In-Seat Power',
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
    title: '6. [Silver+] Privacy QR Luggage Tags & PDF Exports',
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
    title: '7. Plans: Free vs Silver vs Gold vs Platinum',
    tagline: 'Choose the plan that fits your travel style',
    description: 'Start free with essential luggage scales and packing checklists. Upgrade to Silver, Gold, or Platinum for unlimited bags, interactive terminal maps, privacy QR tags, multiple travelers, and shared family sync. All paid plans include a 14-day money-back guarantee.',
    duration: 8.5,
    icon: Crown,
    color: 'from-purple-600 to-fuchsia-600',
    isPro: true,
    features: [
      'Free ($0): 1 traveler, 1 active trip, 2 bags, digital weight scales, TSA liquids checker, personal cloud sync',
      'Silver ($1.99/mo or $19.99/year): 1 traveler, 2 active trips, unlimited bags & all core tools',
      'Gold ($3.99/mo or $29.99/year): 2 travelers, unlimited active trips, multi-device & family member sync (Most Popular)',
      'Platinum ($4.99/mo or $39.99/year): Unlimited travelers, shared family & group device sync'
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
  const { isFr, lPath } = useLanguage();
  const walkthroughSteps = getWalkthroughSteps(isFr);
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
                <span>{isFr ? 'Visite guidée GateReady' : 'Gate Ready Product Tour & Guide'}</span>
                <span className="text-[10px] bg-purple-500/30 text-purple-300 border border-purple-400/30 font-bold px-2 py-0.2 rounded-full hidden sm:inline">
                  {isFr ? 'Visite interactive' : 'Interactive Walkthrough'}
                </span>
                {step.isPro && (
                  <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-400 to-amber-500 text-purple-950 px-2 py-0.2 rounded-full flex items-center gap-1 shadow-sm">
                    <Crown className="w-3 h-3 fill-purple-950" /> {isFr ? 'Fonction Silver+' : 'Silver+ Feature'}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400">
                {isFr
                  ? `Étape ${currentStepIndex + 1} sur ${walkthroughSteps.length} : ${step.title}`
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
              title={isFr ? 'Vitesse de lecture' : 'Playback speed'}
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
              title={isMuted ? (isFr ? 'Activer le son' : 'Unmute sound effects') : (isFr ? 'Couper le son' : 'Mute sound effects')}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-purple-300" />}
            </button>

            {/* Restart */}
            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors cursor-pointer"
              title={isFr ? 'Recommencer depuis le début' : 'Restart from beginning'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isFr ? 'Fermer la visite guidée' : 'Close walkthrough'}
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
                title={isFr ? `Aller à ${s.title}` : `Go to ${s.title}`}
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
                {isFr ? 'Points clés :' : 'Key Highlights:'}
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
                  <span>{isFr ? 'Fonction Silver+ incluse dans Silver, Gold et Platinum' : 'Silver+ feature included in Silver, Gold & Platinum plans'}</span>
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
                      isFr
                        ? 'Débloquez tous les outils Silver, Gold et Platinum avec un essai gratuit de 7 jours.'
                        : 'Unlock all Silver, Gold & Platinum tools with a free 7-day trial.',
                      { userInitiated: true }
                    );
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 text-[10px] font-black uppercase tracking-wider cursor-pointer shrink-0 transition-colors"
                >
                  {isFr ? 'Voir les forfaits' : 'Upgrade'}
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
                  {isFr ? 'Vitrine interactive des fonctions' : 'Interactive Feature Showcase'}
                </span>
              </div>

              {/* 1. Dynamic Mockup: TRIP_SETUP */}
              {step.mockupType === 'TRIP_SETUP' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-purple-900/30 border border-purple-500/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                        {isFr ? '5 réseaux de transport pris en charge' : '5 Syncable Transit Networks'}
                      </span>
                      <h4 className="text-sm font-black text-white">
                        {isFr ? 'Vacances à Paris · Multi-modes' : 'Paris Vacation · Multi-Modal'}
                      </h4>
                      <p className="text-[11px] text-purple-200">
                        {isFr ? 'New York (JFK) → Paris (CDG) • Air France' : 'New York (JFK) → Paris (CDG) • Air France'}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-[10px] font-bold shadow-xs">
                      {isFr ? 'Avion' : 'Flights'}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-bold text-slate-300">
                    <div className="p-2 rounded-xl bg-purple-950/80 border border-fuchsia-400/50 text-fuchsia-300">
                      <Plane className="w-4 h-4 mx-auto mb-1" />
                      <span>{isFr ? 'Vols' : 'Flights'}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-emerald-300">
                      <Train className="w-4 h-4 mx-auto mb-1" />
                      <span>{isFr ? 'Train' : 'Rail'}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-400/50 text-cyan-300">
                      <Ship className="w-4 h-4 mx-auto mb-1" />
                      <span>{isFr ? 'Croisière' : 'Cruise'}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-indigo-950/80 border border-indigo-400/50 text-indigo-300">
                      <Bus className="w-4 h-4 mx-auto mb-1" />
                      <span>{isFr ? 'Autocar' : 'Bus'}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-400/50 text-amber-300">
                      <Car className="w-4 h-4 mx-auto mb-1" />
                      <span>{isFr ? 'Voiture' : 'Road Trip'}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400">{isFr ? 'Voyageurs' : 'Travelers'}</span>
                      <p className="font-bold text-white mt-0.5">{isFr ? 'Famille (Maman, Papa, Enfant)' : 'Family (Mom, Dad, Child)'}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400">{isFr ? 'Franchise bagages' : 'Luggage Allowance'}</span>
                      <p className="font-bold text-emerald-400 mt-0.5">{isFr ? '2 bagages gratuits + Illimité (Silver+)' : '2 Free Bags + Unlimited (Silver+)'}</p>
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
                        <span>{isFr ? 'Valise (Bagage enregistré 1)' : 'Suitcase (Checked Bag 1)'}</span>
                      </span>
                      <span className="text-xs font-black text-emerald-400">{isFr ? '42,5 / 50,0 lb (85 %)' : '42.5 / 50.0 lbs (85%)'}</span>
                    </div>

                    {/* Animated Progress Meter */}
                    <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full w-[85%]" />
                    </div>
                    <p className="text-[10px] text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />{' '}
                      {isFr
                        ? 'Poids sûr — marge de 7,5 lb avant les frais de surpoids de 100 $–150 $'
                        : 'Safe weight — 7.5 lbs headroom before $100–$150 overweight baggage fees trigger'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-xs">
                        3-1-1
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{isFr ? 'Liquides 3-1-1 vérifiés' : 'TSA Liquids Pass Verified'}</p>
                        <p className="text-[10px] text-slate-400">
                          {isFr ? 'Tous les flacons de cabine ≤ 100 mL / 3,4 oz dans 1 sac 1 L' : 'All carry-on bottles ≤ 3.4 oz in 1 clear quart bag'}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      {isFr ? 'Conforme' : 'Compliant'}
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
                        {isFr ? 'Climat saisonnier à Paris (moy. printemps)' : 'Paris Seasonal Climate (Spring Avg)'}
                      </span>
                      <h4 className="text-sm font-black text-white">
                        {isFr ? '16 °C / 61 °F — Après-midi doux de printemps' : '16°C / 61°F — Spring Mild Afternoon'}
                      </h4>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        {isFr ? 'Averses éparses. Prévoyez un imperméable léger et un parapluie compact.' : 'Scattered light showers. Pack light trench coat & compact travel umbrella.'}
                      </p>
                    </div>
                    <CloudSun className="w-8 h-8 text-amber-400 shrink-0" />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400">{isFr ? 'Profil de paiement à destination' : 'Destination Payment Profile'}</span>
                      <p className="font-bold text-white">{isFr ? 'France : 90 % carte sans contact / 10 % comptant' : 'France: 90% Contactless Card / 10% Cash'}</p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded-md">
                      {isFr ? '€ Paiement sans contact' : '€ Euro Tap-to-Pay'}
                    </span>
                  </div>
                </div>
              )}

              {/* 4. Reference Mockup: TERMINAL_MAPS (PRO / LHR T5 FREE) */}
              {step.mockupType === 'TERMINAL_MAPS' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/40 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold shrink-0">
                        <Compass className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-white">
                          {isFr ? 'LHR T5 & CDG 2E · 44 grands aéroports (47 aérogares)' : 'LHR T5 & CDG 2E · 44 Hubs (47 Terminals)'}
                        </h4>
                        <p className="text-[10px] text-cyan-200">
                          {isFr ? 'Eau, WC, prises, salons, pharmacie, bébé, trains' : 'Water, WC, power, lounges, pharmacy, nursing & rail exits'}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-400/30 flex items-center gap-1 shrink-0">
                      <Crown className="w-3 h-3 text-amber-400" /> {isFr ? 'LHR T5 gratuit · Silver+' : 'LHR T5 Free · Silver+'}
                    </span>
                  </div>

                  {/* Amenity Category Filter Controls */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-purple-600 text-white">{isFr ? 'Toutes (16)' : 'All (16)'}</span>
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-200 border border-cyan-500/30">{isFr ? 'Eau (3)' : 'Water (3)'}</span>
                    <span className="px-2 py-0.5 rounded-md bg-pink-500/20 text-pink-200 border border-pink-500/30">{isFr ? 'Toilettes (3)' : 'Restrooms (3)'}</span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/30">{isFr ? 'Prises (2)' : 'Power (2)'}</span>
                    <span className="px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-200 border border-violet-500/30">{isFr ? 'Salons (2)' : 'Lounges (2)'}</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-500/30">{isFr ? 'Pharmacie (1)' : 'Pharmacy (1)'}</span>
                  </div>

                  {/* Connected OSM-Informed Terminal Schematic Mockup */}
                  <div className="rounded-xl bg-slate-900 border border-slate-700 overflow-hidden">
                    <div className="px-3 py-1.5 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between text-[9px] text-slate-300">
                      <span className="font-bold">LHR T5 · {isFr ? 'Plan connecté (A1–A12 / B32–B48)' : 'Connected Layout (A1–A12 / B32–B48)'}</span>
                      <span className="text-emerald-400 font-bold">{isFr ? 'Données déc. 2026' : 'Dec 2026 Verified'}</span>
                    </div>

                    <div className="relative h-32 w-full bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:14px_14px]">
                      <svg viewBox="0 0 160 72" preserveAspectRatio="none" className="w-full h-full">
                        {/* Solid connector between Main Terminal A and Concourse B */}
                        <line x1="78" y1="36" x2="104" y2="36" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                        <line x1="78" y1="36" x2="104" y2="36" stroke="#0f172a" strokeWidth="3.8" strokeLinecap="round" />
                        <text x="91" y="31" textAnchor="middle" fontSize="2.8" fill="#cbd5e1" fontWeight="700">Transit</text>

                        {/* Main Terminal Body (Check-in / Security / Gates A1-A12) */}
                        <rect x="14" y="14" width="64" height="44" rx="2.5" fill="#0f172a" stroke="#475569" strokeWidth="0.9" />
                        <rect x="14" y="14" width="10" height="44" rx="1.5" fill="#1e293b" />
                        <text x="19" y="36" textAnchor="middle" fontSize="2.6" fill="#cbd5e1" fontWeight="700" transform="rotate(-90 19 36)">
                          {isFr ? 'ENREG. / TRAIN' : 'CHECK-IN / RAIL'}
                        </text>
                        <rect x="28" y="21" width="16" height="6" rx="1.5" fill="#451a03" stroke="#d97706" strokeWidth="0.4" />
                        <text x="36" y="24.8" textAnchor="middle" fontSize="2.4" fill="#fcd34d" fontWeight="800">
                          {isFr ? 'Sûreté' : 'Security'}
                        </text>

                        {/* Selected Concourse A Wing */}
                        <rect x="48" y="18" width="28" height="36" rx="2" fill="#3b0764" fillOpacity="0.45" stroke="#a855f7" strokeWidth="0.9" />
                        <text x="62" y="27" textAnchor="middle" fontSize="3.1" fill="#e9d5ff" fontWeight="800">
                          {isFr ? 'Aile A' : 'Gates A1–A12'}
                        </text>
                        <rect x="50" y="30" width="24" height="5.2" rx="2.6" fill="#9333ea" />
                        <text x="62" y="33.4" textAnchor="middle" fontSize="2.4" fill="#ffffff" fontWeight="800">
                          {isFr ? 'VOUS ÊTES ICI' : 'YOU ARE HERE'}
                        </text>

                        {/* Satellite Concourse B Wing */}
                        <rect x="104" y="18" width="42" height="36" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
                        <text x="125" y="29" textAnchor="middle" fontSize="3.0" fill="#cbd5e1" fontWeight="700">
                          B32–B48
                        </text>

                        {/* Individual Ordered Gate Numbers Along Edges */}
                        <text x="52" y="16.2" textAnchor="middle" fontSize="2.5" fill="#94a3b8" className="font-mono">A1</text>
                        <text x="62" y="16.2" textAnchor="middle" fontSize="2.5" fill="#94a3b8" className="font-mono">A6</text>
                        <text x="72" y="16.2" textAnchor="middle" fontSize="2.5" fill="#94a3b8" className="font-mono">A12</text>
                        <text x="110" y="16.2" textAnchor="middle" fontSize="2.5" fill="#94a3b8" className="font-mono">B32</text>
                        <text x="125" y="16.2" textAnchor="middle" fontSize="2.5" fill="#94a3b8" className="font-mono">B40</text>
                        <text x="140" y="16.2" textAnchor="middle" fontSize="2.5" fill="#94a3b8" className="font-mono">B48</text>

                        {/* Single Active Walking Route ONLY to Selected Water Pin */}
                        <line x1="62" y1="39" x2="114" y2="42" stroke="#a855f7" strokeWidth="1.2" strokeDasharray="2.8 1.8" strokeLinecap="round" />
                        <circle cx="62" cy="39" r="2.2" fill="#9333ea" stroke="#ffffff" strokeWidth="0.6" />

                        {/* Pins strictly inside terminal envelope */}
                        <circle cx="114" cy="42" r="4.2" fill="#06b6d4" stroke="#ffffff" strokeWidth="0.7" />
                        <text x="114" y="43.2" textAnchor="middle" fontSize="2.8" fill="#082f49" fontWeight="900">H₂O</text>

                        <circle cx="70" cy="45" r="3.6" fill="#ec4899" stroke="#ffffff" strokeWidth="0.6" />
                        <text x="70" y="46.1" textAnchor="middle" fontSize="2.5" fill="#ffffff" fontWeight="800">WC</text>

                        <circle cx="132" cy="44" r="3.6" fill="#8b5cf6" stroke="#ffffff" strokeWidth="0.6" />
                        <text x="132" y="45.1" textAnchor="middle" fontSize="2.5" fill="#ffffff" fontWeight="800">⚡</text>

                        {/* North Compass Rose */}
                        <circle cx="151" cy="10" r="5.2" fill="#0f172a" stroke="#475569" strokeWidth="0.6" />
                        <polygon points="151,5.8 152.3,10.2 151,9.2 149.7,10.2" fill="#f43f5e" />
                        <text x="151" y="14.2" textAnchor="middle" fontSize="2.4" fill="#e2e8f0" fontWeight="900">N</text>
                      </svg>
                    </div>

                    <div className="px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-400">
                      <span className="inline-flex items-center gap-1.5 text-purple-300 font-semibold">
                        <span className="w-4 border-t border-dashed border-purple-400 inline-block" />
                        <span>{isFr ? 'Trajet vers point sélectionné (~110 m · près porte B34)' : 'Walking route to selected amenity (~110 m · near Gate B34)'}</span>
                      </span>
                      <span>{isFr ? 'Plan basé sur OpenStreetMap · Estimé' : 'OpenStreetMap-based layout · Estimated'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. Dynamic Mockup: CABIN_PLUGS (PRO) */}
              {step.mockupType === 'CABIN_PLUGS' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-violet-950/40 border border-violet-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-violet-400" />
                        <span>{isFr ? 'Spécifications cabine Boeing 787-9 Dreamliner' : 'Boeing 787-9 Dreamliner Cabin Specs'}</span>
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                        {isFr ? 'Haute puissance au siège' : 'High Power In-Seat'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
                      <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                        {isFr ? '⚡ Prise 110 V CA (chaque siège)' : '⚡ 110V AC In-Seat Power (Every Seat)'}
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                        {isFr ? '🔌 USB-C PD haute vitesse 65 W' : '🔌 65W High-Speed USB-C PD'}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between">
                    <span>{isFr ? 'Coffres supérieurs : compartiments profonds (valises sur le côté)' : 'Overhead Bin Clearance: Deep Pivot Bins (Rollers fit on side)'}</span>
                    <span className="text-emerald-400 font-bold">{isFr ? 'Risque minimal en soute' : 'Zero Gate-Check Risk'}</span>
                  </div>
                </div>
              )}

              {/* 6. Dynamic Mockup: QR_RECOVERY (PRO) */}
              {step.mockupType === 'QR_RECOVERY' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-lg">
                        100%
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">{isFr ? 'Laissez-passer GateReady émis' : 'Gate Ready Pass Issued'}</h4>
                        <p className="text-[11px] text-emerald-300">
                          {isFr ? 'Poids des sacs vérifiés • Liquides conformes • Passeport prêt' : 'Luggage weights verified • Liquids certified • Passport ready'}
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-indigo-400 shrink-0" />
                      <div>
                        <p className="font-bold text-white text-[11px]">{isFr ? 'Étiquette QR d’urgence' : 'Emergency QR Bag Tag'}</p>
                        <p className="text-[10px] text-emerald-400">{isFr ? 'Adresse domiciliaire masquée' : 'Home address hidden'}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
                      <FileDown className="w-5 h-5 text-purple-400 shrink-0" />
                      <div>
                        <p className="font-bold text-white text-[11px]">{isFr ? 'Liste PDF formatée' : 'Formatted PDF List'}</p>
                        <p className="text-[10px] text-slate-400">{isFr ? 'Feuille imprimable hors ligne' : 'Printable offline sheet'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 7. Dynamic Mockup: PRO_VS_FREE (4-Column Comparison: Free / Silver / Gold / Platinum) */}
              {step.mockupType === 'PRO_VS_FREE' && (
                <div className="space-y-3 animate-in fade-in duration-300">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
                    {/* 1. Free Card */}
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Free</span>
                      <p className="font-black text-white text-xs">{isFr ? '0 $ Free' : '$0 Free'}</p>
                      <ul className="space-y-0.5 text-[9px] text-slate-300 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {isFr ? '1 voyageur' : '1 traveler'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {isFr ? '1 voyage actif' : '1 active trip'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {isFr ? '2 bagages max' : '2 bags total'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {isFr ? 'Balances à bagages' : 'Luggage scales'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {isFr ? 'Contrôle 3-1-1' : 'TSA 3-1-1 checker'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {isFr ? 'Guide climat' : 'Seasonal climate guide'}</li>
                      </ul>
                    </div>

                    {/* 2. Silver Card */}
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-wider block">Silver</span>
                      <p className="font-black text-white text-xs">{isFr ? '1,99 $' : '$1.99'}<span className="text-[8px] text-slate-400 font-normal">{isFr ? '/mois' : '/mo'}</span></p>
                      <p className="text-[8px] text-emerald-400 font-bold">{isFr ? '19,99 $/an (1,67 $/mois) · 2 mois offerts' : '$19.99/year ($1.67/mo) · 2 months free'}</p>
                      <ul className="space-y-0.5 text-[9px] text-slate-300 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {isFr ? '1 voyageur' : '1 traveler'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {isFr ? '2 voyages actifs' : '2 active trips'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {isFr ? 'Bagages illimités' : 'Unlimited bags'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {isFr ? 'Outils complets' : 'Core packing tools'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {isFr ? 'Plans aérogares' : 'Terminal maps'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-purple-400 shrink-0" /> {isFr ? 'Cabine et prises' : 'Cabin & plugs intel'}</li>
                      </ul>
                    </div>

                    {/* 3. Gold Card (Most Popular) */}
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-950/90 via-slate-900 to-amber-950/40 border-2 border-amber-400/90 space-y-1 relative shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-amber-400 uppercase tracking-wider">Gold</span>
                        <span className="text-[7px] bg-amber-400 text-purple-950 font-black px-1 py-0.2 rounded uppercase">{isFr ? 'Populaire' : 'Popular'}</span>
                      </div>
                      <p className="font-black text-white text-xs">{isFr ? '3,99 $' : '$3.99'}<span className="text-[8px] text-slate-400 font-normal">{isFr ? '/mois' : '/mo'}</span></p>
                      <p className="text-[8px] text-emerald-400 font-bold">{isFr ? '29,99 $/an (2,50 $/mois) · -37 %' : '$29.99/year ($2.50/mo) · save 37%'}</p>
                      <ul className="space-y-0.5 text-[9px] text-amber-200/90 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {isFr ? '2 voyageurs' : '2 travelers'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {isFr ? 'Voyages illimités' : 'Unlimited trips'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {isFr ? 'Bagages illimités' : 'Unlimited bags'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {isFr ? 'Synchro nuage' : 'Cloud sync'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-amber-400 shrink-0" /> {isFr ? 'Tous les outils' : 'All core tools'}</li>
                      </ul>
                    </div>

                    {/* 4. Platinum Card */}
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-indigo-500/50 space-y-1">
                      <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-wider block">Platinum</span>
                      <p className="font-black text-white text-xs">{isFr ? '4,99 $' : '$4.99'}<span className="text-[8px] text-slate-400 font-normal">{isFr ? '/mois' : '/mo'}</span></p>
                      <p className="text-[8px] text-emerald-400 font-bold">{isFr ? '39,99 $/an (3,33 $/mois) · -33 %' : '$39.99/year ($3.33/mo) · save 33%'}</p>
                      <ul className="space-y-0.5 text-[9px] text-slate-300 pt-1">
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {isFr ? 'Voyageurs illimités' : 'Unlimited travelers'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {isFr ? 'Partage familial' : 'Family sharing'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {isFr ? 'Voyages illimités' : 'Unlimited trips'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {isFr ? 'Bagages illimités' : 'Unlimited bags'}</li>
                        <li className="flex items-center gap-1"><Check className="w-2.5 h-2.5 text-indigo-400 shrink-0" /> {isFr ? 'Synchro nuage' : 'Cloud sync'}</li>
                      </ul>
                    </div>
                  </div>

                  {/* 14-Day Guarantee Notice */}
                  <div className="flex items-center justify-between px-1 text-[10px] text-slate-400">
                    <span className="flex items-center gap-1 text-emerald-400 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {isFr ? 'Garantie de remboursement de 14 jours' : '14-day money-back guarantee'}
                    </span>
                    <span>{isFr ? 'Accès immédiat à tous les forfaits payants' : 'All paid plans include instant access'}</span>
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
                        <span>{isFr ? 'Comparer les forfaits' : 'Compare Plans & Upgrade'}</span>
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
                  <span>{isFr ? 'Pause' : 'Pause'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{isFr ? 'Lecture' : 'Play'}</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-slate-400 hidden sm:inline">
              {isFr
                ? `Diapo ${currentStepIndex + 1} sur ${walkthroughSteps.length}`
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
                <span>{isFr ? 'Préc.' : 'Prev'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="h-9 px-4 sm:px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-purple-600/30 active:scale-95 transition-all cursor-pointer"
            >
              <span>
                {currentStepIndex === walkthroughSteps.length - 1
                  ? (isFr ? 'Commencer à préparer' : 'Start Packing Now')
                  : (isFr ? 'Fonction suivante' : 'Next Feature')}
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
