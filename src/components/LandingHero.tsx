import React, { useState } from 'react';
import { 
  Scale, 
  Droplets, 
  Clock, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Luggage, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Plane,
  ChevronDown,
  Cloud,
  FileText,
  Users,
  Wallet,
  Calculator,
  QrCode,
  CheckCircle2,
  Lock,
  ExternalLink,
  ChevronRight,
  Shield,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { getLiquidsPassLabel } from '../constants/uiLabels';
import { trackEvent, trackEventOnce } from '../utils/analytics';
import {
  PLAN_DEFINITIONS,
  TRIAL_CTA_LABEL,
  TRIAL_DROP_NOTE,
  TRIAL_TERMS_EXACT,
  FEE_MATH_STATEMENT
} from '../data/planEntitlements';
import { SEARCH_STRENGTHENED_GUIDE_LINKS } from '../data/airlineGuideSections';
import { useLanguage } from '../i18n/LanguageContext';
import { getPlanDefinitionsForLang } from '../i18n/appFr';
import {
  TRIAL_CTA_LABEL_FR,
  TRIAL_DROP_NOTE_FR,
  TRIAL_TERMS_EXACT_FR,
  FEE_MATH_STATEMENT_FR
} from '../i18n/faqFr';
import { SEARCH_STRENGTHENED_GUIDE_LINKS_FR } from '../i18n/airlinesFr';
import { CASH_OR_CARD_COUNTRY_COUNT } from '../data/cashOrCardData';
import { useAuth } from '../context/AuthContext';

interface LandingHeroProps {
  onOpenAddTrip: () => void;
  onLoadDemo: () => void;
  onOpenPricing: () => void;
  onOpenAirlineGuides?: () => void;
  onOpenAccountSync?: (mode?: 'signin' | 'signup') => void;
  onExploreTools?: () => void;
  hasCreatedTrips?: boolean;
  isPro?: boolean;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onOpenAddTrip,
  onLoadDemo,
  onOpenPricing,
  onOpenAirlineGuides,
  onOpenAccountSync,
  onExploreTools,
  hasCreatedTrips = false,
  isPro = false
}) => {
  const { lang, isFr, lPath } = useLanguage();
  const { user } = useAuth();
  const planDefs = getPlanDefinitionsForLang(lang);
  const guideLinks = isFr ? SEARCH_STRENGTHENED_GUIDE_LINKS_FR : SEARCH_STRENGTHENED_GUIDE_LINKS;
  const trialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;
  const trialCtaLabel = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialDropNote = isFr ? TRIAL_DROP_NOTE_FR : TRIAL_DROP_NOTE;
  const feeMathStatement = isFr ? FEE_MATH_STATEMENT_FR : FEE_MATH_STATEMENT;

  const [activeDemoTab, setActiveDemoTab] = useState<'dashboard' | 'meters' | 'tare' | 'checklist' | 'readiness'>('dashboard');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [isReasonsSectionOpen, setIsReasonsSectionOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrimaryClick = () => {
    trackEvent('primary_cta_click', { location: 'hero_primary' });
    onOpenAddTrip();
  };

  const handleSecondaryClick = () => {
    trackEvent('secondary_cta_click', { location: 'hero_secondary' });
    if (onExploreTools) {
      onExploreTools();
    } else {
      const el = document.getElementById('interactive-trip-preview');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = lPath('/baggage-fee-calculator/');
      }
    }
  };

  const faqs = isFr
    ? [
        {
          q: 'GateReady est-il vraiment gratuit ?',
          a: 'Oui ! GateReady propose un forfait Free 100 % gratuit pour toujours. Vous pouvez créer 1 voyage actif, suivre jusqu’à 2 bagages, consulter les limites de 55 compagnies aériennes actives (+1 fiche archivée), vérifier les liquides TSA 3-1-1 / ACSTA et synchroniser vos données sur vos appareils sans carte de crédit.'
        },
        {
          q: 'Qu’est-ce qui est inclus dans l’essai Platinum de 7 jours ?',
          a: `${TRIAL_TERMS_EXACT_FR} Vous pouvez ainsi tester les bagages illimités, la déduction du poids à vide (tare), la coordination familiale multivoyageurs, l’exportation PDF et les étiquettes de récupération QR d’urgence sans frais cachés.`
        },
        {
          q: 'La synchronisation infonuagique fonctionne-t-elle avec le forfait Free ?',
          a: 'Oui ! La synchronisation infonuagique est offerte sur tous les forfaits (Free, Silver, Gold, Platinum). Lorsque vous vous connectez sur téléphone, tablette ou ordinateur, vos voyages, valises et listes se synchronisent en toute sécurité.'
        },
        {
          q: 'Comment la déduction du poids à vide (tare) aide-t-elle à économiser ?',
          a: 'Peser des bagages sans tenir compte du poids à vide de la valise fait oublier 5,5 à 7,0 lb en cabine et 8,5 à 10,5 lb en soute (1,5 à 3,0 lb pour un article personnel). Sur une limite stricte de 50 lb (23 kg), une valise rigide de 10,5 lb occupe déjà 21 % de votre franchise avant d’y ranger quoi que ce soit ! GateReady intègre la tare afin que vous obteniez une estimation réaliste avant l’aéroport.'
        },
        {
          q: 'Vos données de bagages aériens sont-elles à jour ?',
          a: 'Notre base couvre 55 transporteurs actifs (+1 fiche historique archivée) en Amérique du Nord, en Europe, en Asie, en Amérique latine et en Afrique (Air Canada, WestJet, Porter, Delta, United, American, British Airways, Lufthansa, etc.) avec des franchises vérifiées selon les tarifs publiés.'
        },
        {
          q: 'Puis-je annuler ou modifier mon abonnement en tout temps ?',
          a: 'Oui, vous pouvez changer de forfait ou annuler en tout temps depuis le menu Compte → Gérer l’abonnement (portail de facturation Stripe), votre reçu courriel Stripe ou en écrivant à csmappholdings@gmail.com. Les abonnements payants sont traités de façon sécurisée par Stripe et couverts par une garantie de remboursement de 14 jours.'
        }
      ]
    : [
        {
          q: 'Is GateReady really free to use?',
          a: 'Yes! GateReady offers a 100% free starter plan forever. You can create 1 active trip, track up to 2 bags, look up baggage limits across 55 active airlines (+1 archived guide), run US TSA 3-1-1 & Canadian CATSA liquids audits, and sync your data securely across all your personal devices with no credit card required.'
        },
        {
          q: 'What is included in the 7-day Platinum trial?',
          a: `${TRIAL_TERMS_EXACT} This lets you test unlimited bags, suitcase tare weight deduction, multi-traveler family coordination, PDF export manifests, and emergency QR luggage tags with zero surprise charges.`
        },
        {
          q: 'Does cloud sync work on the Free plan?',
          a: 'Yes! Cloud sync is completely un-gated and works across every tier (Free, Silver, Gold, Platinum). When you sign in on your phone, tablet, or laptop, your trips, suitcases, and packing checklists sync securely across your devices.'
        },
        {
          q: 'How does empty suitcase tare deduction save money?',
          a: 'Weighing packed bags without deducting empty suitcase weight overlooks 5.5–7.0 lbs for carry-ons and 8.5–10.5 lbs for checked bags (1.5–3.0 lbs for personal items). On a strict 50 lb (23 kg) airline limit, a 10.5 lb hard-shell checked bag consumes 21% of your allowance before anything goes in! GateReady subtracts your bag’s empty tare weight so you see an accurate gross estimate before the airport.'
        },
        {
          q: 'How current is your airline baggage information?',
          a: 'Our airline rule database covers 55 active carriers (+1 archived historical entry) across North America, Europe, Asia, Latin America, and Africa (including Air Canada, WestJet, Porter, Delta, United, American, British Airways, and Lufthansa) with verified fare family allowances audited against published airline tariffs.'
        },
        {
          q: 'Can I cancel or upgrade my subscription anytime?',
          a: 'Yes, you can upgrade, downgrade, or cancel anytime from your Account menu → Manage subscription (Stripe Billing Portal), your Stripe email receipt, or by emailing csmappholdings@gmail.com. Paid subscriptions are processed securely by Stripe and backed by an unconditional 14-day money-back guarantee.'
        }
      ];

  return (
    <div className="relative w-full flex flex-col items-center">
      
      {/* ================= SECTION 1: HERO SECTION ================= */}
      <section className="relative w-full pt-8 pb-12 sm:pt-14 sm:pb-18 px-4 sm:px-6 lg:px-8 xl:px-12 overflow-hidden bg-gradient-to-b from-purple-950/20 via-transparent to-transparent">
        <div className="w-full max-w-[1550px] mx-auto text-center space-y-6 sm:space-y-8">
          
          {/* Top Corridor & Airline Directory Ticker (55 Active + 1 Archived) */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap text-[11px] font-mono tracking-widest uppercase text-purple-700/90 dark:text-purple-300/90 bg-purple-100/70 dark:bg-purple-950/50 border border-purple-200/90 dark:border-purple-800/60 px-5 py-2 rounded-full w-full max-w-5xl mx-auto shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="font-bold text-purple-900 dark:text-purple-200">
              {isFr ? 'RÉPERTOIRE AÉRIEN MONDIAL :' : 'GLOBAL AIRLINE DIRECTORY:'}
            </span>
            <span>AIR CANADA</span>
            <span className="text-purple-300 dark:text-purple-600">·</span>
            <span>WESTJET</span>
            <span className="text-purple-300 dark:text-purple-600">·</span>
            <span>DELTA</span>
            <span className="text-purple-300 dark:text-purple-600">·</span>
            <span>UNITED</span>
            <span className="text-purple-300 dark:text-purple-600">·</span>
            <span>BRITISH AIRWAYS</span>
            <span className="text-purple-300 dark:text-purple-600">·</span>
            <span className="font-bold text-purple-700 dark:text-purple-300">
              {isFr ? '55 ACTIVES · 1 ARCHIVÉE' : '55 ACTIVE · 1 ARCHIVED'}
            </span>
          </div>

          {/* Main Headline & Supporting Subhead */}
          <div className="space-y-4 w-full max-w-5xl mx-auto">
            <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100/80 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/70 text-xs sm:text-sm font-black uppercase tracking-wider text-purple-800 dark:text-purple-200">
              {isFr
                ? (hasCreatedTrips ? 'Bon retour sur GateReady' : 'Bienvenue sur GateReady')
                : (hasCreatedTrips ? 'Welcome Back to GateReady' : 'Welcome to GateReady')}
            </p>
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              {isFr ? 'Voyagez futé. Préparez mieux.' : 'Travel Smarter. Pack Better.'}
              <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800">
                {isFr ? 'Évitez les surprises à l’aéroport.' : 'Avoid Airport Surprises.'}
              </span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
              {isFr
                ? 'Comprenez vos franchises de bagages, estimez le poids de vos valises et vérifiez les frais potentiels des compagnies aériennes avant de partir.'
                : 'Understand your baggage allowances, estimate luggage weight and check potential airline fees before you leave home.'}
            </p>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
              {isFr
                ? 'Prêt pour un vol sans stress ? Créez votre premier voyage gratuitement et vérifiez les limites aériennes, le poids à vide des valises et les règles TSA 3-1-1 / ACSTA avant le départ.'
                : 'Ready for a stress-free flight? Start free with your first trip and check airline limits, suitcase tare weight, and US TSA 3-1-1 / Canadian CATSA rules before leaving home.'}
            </p>
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-purple-600 dark:text-purple-400 uppercase">
              {isFr
                ? 'Un seul compagnon de voyage simple. Des bagages jusqu’à la porte d’embarquement.'
                : 'One simple travel companion. From packing to departure.'}
            </p>
          </div>

          {/* Primary and Secondary Call to Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 flex-wrap max-w-4xl mx-auto">
              
              {/* Primary CTA: Create Your Trip */}
              <button
                type="button"
                onClick={handlePrimaryClick}
                className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-700 hover:from-purple-500 hover:to-indigo-600 active:scale-98 text-white font-black text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-xl shadow-purple-600/30 transition-all cursor-pointer border border-purple-400/40"
              >
                <span>{isFr ? 'Créer votre voyage' : 'Create Your Trip'}</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </button>

              {/* Secondary CTA: Create Free Account (visitors only) */}
              {onOpenAccountSync && !user && !isPro && (
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('registration_started', { origin: 'hero_cta' });
                    onOpenAccountSync('signup');
                  }}
                  className="w-full sm:w-auto h-13 px-7 rounded-2xl bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 border-2 border-purple-400 dark:border-purple-500 text-purple-900 dark:text-purple-100 font-black text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Cloud className="w-4.5 h-4.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>{isFr ? 'Créer un compte gratuit' : 'Create Free Account'}</span>
                </button>
              )}

              {/* Tertiary CTA: Explore Travel Tools */}
              <button
                type="button"
                onClick={handleSecondaryClick}
                className="w-full sm:w-auto h-13 px-7 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Calculator className="w-4.5 h-4.5 text-purple-600 dark:text-purple-400" />
                <span>{isFr ? 'Explorer les outils voyage' : 'Explore Travel Tools'}</span>
              </button>
            </div>

              {/* Clear value assurance, live sample demo jump, & trial notice */}
            <div className="flex items-center justify-center gap-x-3 gap-y-2 text-xs text-slate-500 dark:text-slate-400 pt-1 flex-wrap max-w-4xl mx-auto">
              <button
                type="button"
                onClick={() => {
                  trackEventOnce('sample_demo_started', { source: 'hero_sample_btn' }, 'sample_demo_started');
                  const demoEl = document.getElementById('see-it-in-action');
                  if (demoEl) {
                    demoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  } else {
                    onLoadDemo();
                  }
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200 font-black hover:bg-amber-200/80 dark:hover:bg-amber-900/60 cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Luggage className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                <span>{isFr ? 'Essayer le voyage exemple (sans inscription)' : 'Try interactive sample trip (no account)'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => {
                  trackEventOnce('sample_demo_started', { source: 'hero_workspace_sample_link' }, 'sample_demo_started');
                  onLoadDemo();
                }}
                className="text-purple-700 dark:text-purple-300 font-bold hover:underline cursor-pointer inline-flex items-center gap-0.5 transition-colors"
              >
                <span>{isFr ? 'Ouvrir l’exemple dans l’espace de travail →' : 'Open sample trip workspace →'}</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap max-w-4xl mx-auto">
              {onOpenAccountSync && !user && !isPro ? (
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('registration_started', { origin: 'hero_trial_link' });
                    onOpenAccountSync('signup');
                  }}
                  className="text-purple-800 dark:text-purple-200 font-black hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{trialCtaLabel}</span>
                </button>
              ) : (
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {isFr
                    ? 'Créez votre premier voyage gratuitement. Aucune carte requise.'
                    : 'Create your first trip free. No credit card required.'}
                </span>
              )}
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{trialDropNote}</span>
            </div>

            {/* Free vs Paid At-a-Glance Conversion Clarity Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left max-w-4xl mx-auto pt-2">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-1">
                <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {isFr ? 'Gratuit pour toujours (0 $ CA)' : 'Free Forever (CA$0)'}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? '1 voyage actif, jusqu’à 2 bagages, franchises de 55 compagnies actives (+1 archivée), calculateur de frais, vérification TSA 3-1-1 / ACSTA et synchronisation infonuagique personnelle.'
                    : '1 active trip, up to 2 bags, 55 active airline rules (+1 archived), fee calculator, TSA 3-1-1 & CATSA liquids audit, Travel Wallet, and personal cloud sync.'}
                </p>
              </div>
              <div className="p-3.5 sm:p-4 rounded-2xl bg-purple-50/90 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-800/70 shadow-2xs flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-[11px] font-black uppercase tracking-wider text-purple-800 dark:text-purple-300">
                    {isFr
                      ? `Forfaits payants dès ${planDefs.SILVER.formattedMonthly}/mois · Essai Platinum 7 jours`
                      : `Paid Plans from ${planDefs.SILVER.formattedMonthly}/mo · 7-Day Platinum Trial`}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {isFr
                      ? `Débloquez bagages et voyages illimités, rééquilibrage et PDF sans filigrane — avec synchro compagnon pour 2 voyageurs sur Gold (${planDefs.GOLD.formattedMonthly}/mois) et partage familial illimité sur Platinum (${planDefs.PLATINUM.formattedMonthly}/mois).`
                      : `Unlock unlimited bags & active trips, bag rebalance, and clean PDFs — plus live 2-traveler companion sync on Gold (${planDefs.GOLD.formattedMonthly}/mo) and unlimited family sharing on Platinum (${planDefs.PLATINUM.formattedMonthly}/mo).`}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">
                    {isFr ? 'Garantie 14 jours via Stripe' : '14-day refund via Stripe'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenPricing}
                    className="font-bold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    {isFr ? 'Comparer les forfaits →' : 'Compare plans →'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Value Assurance Badges */}
          <div className="pt-2 flex items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>{isFr ? 'Barèmes de 55 compagnies actives (+1 archivée)' : '55 Active Airline Tables (+1 Archived)'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-purple-500" />
              <span>{isFr ? 'Déduction du poids à vide (tare)' : 'Empty Suitcase Tare Deduction'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>{isFr ? 'Conformité liquides TSA 3-1-1 / ACSTA' : 'TSA 3-1-1 & CATSA Liquids Compliance'}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-500" />
              <span>{isFr ? 'Forfait Départ gratuit pour toujours' : 'Free Starter Forever'}</span>
            </span>
          </div>

          {/* Direct Guide & Checker Links */}
          <nav aria-label={isFr ? 'Vérificateurs et guides de voyage' : 'Travel checkers and guides'} className="pt-1 flex items-center justify-center gap-x-4 gap-y-2 flex-wrap text-xs font-semibold text-purple-700 dark:text-purple-300">
            <a href={lPath('/airlines/')} className="hover:underline">{isFr ? '55 compagnies actives (+1 archivée)' : '55 Active Airline Guides (+1 Archived)'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/baggage-fee-calculator/')} className="hover:underline">{isFr ? 'Calculateur de frais de bagages' : 'Baggage Fee Calculator'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/tsa-liquids-checker/')} className="hover:underline">{isFr ? 'Vérificateur liquides TSA / ACSTA' : 'TSA & CATSA Liquids Checker'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/carry-on-checker/')} className="hover:underline">{isFr ? 'Vérificateur bagage de cabine' : 'Carry-On Size Checker'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/personal-item-checker/')} className="hover:underline">{isFr ? 'Vérificateur article personnel' : 'Personal-Item Size Checker'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/packing-list-7-day/')} className="hover:underline">{isFr ? 'Liste de bagages 7 jours' : '7-Day Packing List'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/outfit-calculator/')} className="hover:underline">{isFr ? 'Calculateur de tenues' : 'Outfit Calculator'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/cabin-intel/')} className="hover:underline">{isFr ? 'Infos cabine d’avion' : 'Aircraft Cabin Intel'}</a>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <a href={lPath('/cash-or-card/')} className="hover:underline">
              {isFr ? `Argent comptant ou carte (${CASH_OR_CARD_COUNTRY_COUNT} pays)` : `Cash or Card (${CASH_OR_CARD_COUNTRY_COUNT} Countries)`}
            </a>
          </nav>

          {/* Popular Airline Guide Links (Item 7) */}
          <nav aria-label={isFr ? 'Guides de compagnies aériennes populaires' : 'Popular airline baggage guides'} className="pt-1 flex items-center justify-center gap-x-3 gap-y-1.5 flex-wrap text-xs text-slate-600 dark:text-slate-300">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isFr ? 'Guides aériens populaires :' : 'Popular Airline Guides:'}
            </span>
            {guideLinks.map((link, idx) => (
              <React.Fragment key={link.href}>
                {idx > 0 && <span className="text-slate-300 dark:text-slate-700">·</span>}
                <a href={lPath(link.href)} className="font-semibold text-purple-700 dark:text-purple-300 hover:underline">
                  {link.anchorText}
                </a>
              </React.Fragment>
            ))}
          </nav>

        </div>
      </section>

      {/* ================= REASONS TO USE GATEREADY (COLLAPSED BY DEFAULT) ================= */}
      <div className="w-full max-w-[1550px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6 border-t border-slate-200 dark:border-slate-800">
        <section className="rounded-3xl bg-purple-50/50 dark:bg-slate-900/80 border border-purple-200/80 dark:border-purple-900/60 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => setIsReasonsSectionOpen((prev) => !prev)}
            aria-expanded={isReasonsSectionOpen}
            aria-controls="reasons-to-use-gateready-content"
            className="w-full p-5 sm:p-7 text-left flex items-center justify-between gap-4 hover:bg-purple-50/90 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>{isFr ? 'Guides voyageurs et fonctionnalités' : 'Traveler Guides & Feature Breakdown'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Pourquoi utiliser GateReady pour votre voyage' : 'Reasons to Use GateReady for Your Trip'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {isFr
                  ? 'Dépliez pour découvrir comment GateReady évite les frais d’excédent de poids, compare 55 compagnies aériennes actives (+1 fiche archivée), déduit le poids à vide des valises et répond aux questions fréquentes.'
                  : 'Expand to explore how GateReady helps avoid overweight bag fees, compare 55 active airlines (+1 archived guide), deduct suitcase tare, and answer common questions.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300 shrink-0 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 shadow-2xs">
              <span>{isFr ? (isReasonsSectionOpen ? 'Masquer' : 'Ouvrir les guides') : (isReasonsSectionOpen ? 'Hide' : 'Open Guides')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isReasonsSectionOpen ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {isReasonsSectionOpen && (
            <div
              id="reasons-to-use-gateready-content"
              className="px-4 sm:px-6 pb-6 pt-4 border-t border-purple-200/60 dark:border-slate-800 space-y-4 animate-in fade-in duration-200"
            >

        {/* ================= SECTION 2: WHY GATEREADY? (THE REAL TRAVEL PROBLEM) ================= */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection('why-gateready')}
            aria-expanded={!!openSections['why-gateready']}
            aria-controls="section-why-gateready"
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 text-[11px] font-black uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>{isFr ? 'Le véritable stress à l’aéroport' : 'The Real Airport Stress'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr
                  ? 'Pourquoi tant de voyageurs ont-ils des surprises à l’aéroport ?'
                  : 'Why Do So Many Travelers Get Surprised at the Airport?'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
              <span>{isFr ? (openSections['why-gateready'] ? 'Masquer' : 'En savoir plus') : (openSections['why-gateready'] ? 'Hide' : 'Read more')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['why-gateready'] ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {openSections['why-gateready'] && (
            <div id="section-why-gateready" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isFr
                  ? 'Les compagnies aériennes ont généré plus de 33 milliards $ en frais de bagages accessoires l’an dernier. Les règles varient d’un transporteur à l’autre, les classes tarifaires cachent des restrictions et les pèse-personnes induisent souvent en erreur.'
                  : 'Airlines generated over $33 billion in ancillary baggage fees last year. Rules change between carriers, fare classes hide restrictions, and bathroom scales mislead travelers.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-bold text-lg">
                    💸
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isFr ? 'Pénalités pour excédent de poids (100 $–150 $)' : 'Overweight Bag Penalties ($100–$150)'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isFr
                      ? 'Dépasser la limite de 50 lb (23 kg) d’à peine 1,5 lb peut entraîner des frais de 100 $ à 150 $ au comptoir d’enregistrement. Le poids de la valise vide accapare déjà 8,5 à 10,5 lb.'
                      : 'Exceeding the 50 lb (23 kg) limit by even 1.5 lbs can trigger a punitive $100 to $150 overweight fee at the check-in desk. Empty suitcase weight alone can consume 8.5–10.5 lbs of your allowance before packing.'}
                  </p>
                  <div className="pt-2 text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                    <span>{isFr ? 'Solution GateReady : déduction du poids à vide (tare)' : 'GateReady Solution: Empty suitcase tare deduction'}</span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold text-lg">
                    📐
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isFr ? 'Gabarits et restrictions tarifaires cachées' : 'Hidden Sizer & Fare Restrictions'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isFr
                      ? 'United Basic Economy exclut les valises de cabine en coffre supérieur. D’autres transporteurs facturent ou enregistrent d’office en porte d’embarquement si le gabarit est dépassé.'
                      : 'United Basic Economy bans overhead roller bags entirely. WestJet charges if your bag is over 22 lbs. Ryanair and easyJet enforce strict sizer boxes with steep gate-check penalties.'}
                  </p>
                  <div className="pt-2 text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <span>{isFr ? 'Solution GateReady : guides tarifaires pour 55 compagnies (+1 archivée)' : 'GateReady Solution: 55 active airline (+1 archived) fare guides'}</span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold text-lg">
                    🧳
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    {isFr ? 'Réorganisation stressante par terre au comptoir' : 'Frantic Floor Repacking at Check-In'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isFr
                      ? 'Rien n’est plus pénible que d’ouvrir sa valise sur le plancher de l’aérogare devant la file d’attente pour transférer chaussures et manteaux dans un autre sac.'
                      : 'Nothing is more stressful than opening your personal luggage on the airport terminal floor in front of a long queue to transfer shoes and clothes into another bag.'}
                  </p>
                  <div className="pt-2 text-[11px] font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1">
                    <span>{isFr ? 'Solution GateReady : rééquilibrage suggéré avant le départ' : 'GateReady Solution: Smart companion bag rebalancing'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================= SECTION 3: HOW GATEREADY WORKS IN 3 STEPS ================= */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection('how-it-works')}
            aria-expanded={!!openSections['how-it-works']}
            aria-controls="section-how-it-works"
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                <span>{isFr ? 'Flux simple et rapide' : 'Effortless Workflow'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Comment fonctionne GateReady en 3 étapes simples' : 'How GateReady Works in 3 Simple Steps'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
              <span>{isFr ? (openSections['how-it-works'] ? 'Masquer' : 'En savoir plus') : (openSections['how-it-works'] ? 'Hide' : 'Read more')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['how-it-works'] ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {openSections['how-it-works'] && (
            <div id="section-how-it-works" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {isFr
                  ? 'De la valise ouverte dans la chambre jusqu’à l’embarquement à la porte, nous guidons votre préparation.'
                  : 'From packing in your bedroom to boarding at the gate, we guide your travel prep.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-purple-200/80 dark:border-purple-900/60 shadow-xs space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-md shadow-purple-600/30">
                    1
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isFr ? 'Choisir la compagnie et la classe tarifaire' : 'Choose Airline & Fare Class'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isFr
                      ? 'Sélectionnez votre vol parmi 55 transporteurs actifs (+1 fiche archivée). GateReady charge aussitôt les dimensions cabine, limites de poids et frais de bagages publiés pour votre tarif.'
                      : 'Select your flight from 55 active airlines (+1 archived guide). GateReady immediately pulls published carry-on dimensions, weight caps, and baggage fees tailored to your ticket tier.'}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-purple-200/80 dark:border-purple-900/60 shadow-xs space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-md shadow-purple-600/30">
                    2
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isFr ? 'Remplir et déduire la tare de la valise' : 'Pack & Deduct Suitcase Tare'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isFr
                      ? 'Ajoutez vos bagages et articles. GateReady déduit le poids à vide (5,5–7,0 lb en cabine, 8,5–10,5 lb en soute), vérifie les liquides TSA 3-1-1 / ACSTA et vous avertit avant tout dépassement.'
                      : 'Add your bags and items. GateReady subtracts empty suitcase tare (5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked), validates TSA 3-1-1 / CATSA liquids, and warns you before you ever get close to airline weight limits.'}
                  </p>
                </div>

                <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-purple-200/80 dark:border-purple-900/60 shadow-xs space-y-3 relative overflow-hidden">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-md shadow-purple-600/30">
                    3
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {isFr ? 'Arriver à la porte en toute confiance' : 'Arrive at the Gate Confidently'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isFr
                      ? 'Présentez-vous au comptoir avec des estimations conformes aux limites, des liquides vérifiés pour la sûreté et vos documents organisés. Voyagez prêt, sans surprise.'
                      : 'Walk up to check-in with your baggage estimates within limits, your liquids audited for security, and your documents organized. Travel prepared with zero surprises.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================= SECTION 4: INTERACTIVE FEATURE SHOWCASE ================= */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleSection('feature-showcase')}
            aria-expanded={!!openSections['feature-showcase']}
            aria-controls="section-feature-showcase"
            className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>{isFr ? 'Plateforme voyage interactive' : 'Interactive Travel Platform'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {isFr ? 'Voyez comment GateReady simplifie vos préparatifs' : 'See How GateReady Makes Travel Easier'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
              <span>{isFr ? (openSections['feature-showcase'] ? 'Masquer' : 'En savoir plus') : (openSections['feature-showcase'] ? 'Hide' : 'Read more')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['feature-showcase'] ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {openSections['feature-showcase'] && (
            <div id="section-feature-showcase" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {isFr
                  ? 'Cliquez sur nos outils principaux ci-dessous pour découvrir comment GateReady vous prépare de la chambre à la porte d’embarquement.'
                  : 'Click through our core tools below to see how GateReady equips you with everything required for a seamless travel experience.'}
              </p>

        {/* Feature Demo Tabs */}
        <div className="flex items-center justify-center gap-2 flex-wrap border-b border-slate-200 dark:border-slate-800 pb-3">
          {[
            { id: 'dashboard', label: isFr ? 'Tableau de voyage' : 'Trip Dashboard', icon: Plane },
            { id: 'meters', label: isFr ? 'Jauges de poids calibrées' : 'Calibrated Packing Weight Meters', icon: Scale },
            { id: 'tare', label: isFr ? 'Déduction du poids à vide' : 'Tare Weight Deduction', icon: Luggage },
            { id: 'checklist', label: isFr ? 'Bagages et liquides TSA / ACSTA' : 'Packing & TSA / CATSA', icon: CheckCircle2 },
            { id: 'readiness', label: isFr ? 'Préparation au départ' : 'Departure Readiness', icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDemoTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDemoTab(tab.id as any)}
                className={`h-10 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Demo Content Box */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-purple-200/90 dark:border-purple-900/60 shadow-xl">
          {activeDemoTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                  <Plane className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isFr ? 'Centre de commande du voyage' : 'Central Trip Command Center'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Tout votre vol et vos bagages en un coup d’œil' : 'Your Entire Flight & Luggage in One View'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'GateReady organise votre voyage dès la réservation : décompte jusqu’au départ, règles publiées du transporteur, jauges de capacité par sac et score de préparation instantané dans un espace unifié.'
                    : 'GateReady organizes your trip from the moment you book. View flight departure countdowns, operating airline rules, baggage capacity gauges, and your instant readiness score all in a unified workspace.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Compte à rebours de départ et fiche cabine de l’appareil' : 'Departure countdown clock and airline aircraft intel'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Jauges de poids par sac comparées aux franchises publiées' : 'Per-bag weight gauges showing checked and carry-on allowances'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Accès en un clic aux listes, au rééquilibrage et au portefeuille de voyage' : 'Single-click navigation to checklists, rebalance tools, and travel wallet'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Dashboard Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black text-slate-900 dark:text-white">
                      {isFr ? 'Été à Lisbonne' : 'Summer in Lisbon'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                      Air Canada AC849
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                    {isFr ? '85 % prêt' : '85% Ready'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 block">{isFr ? 'Itinéraire et appareil :' : 'Route & Aircraft:'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">YYZ → LIS · Boeing 787</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-400 block">{isFr ? 'Départ :' : 'Departure:'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{isFr ? 'Dans 14 jours (25 mai)' : '14 days left (May 25)'}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {isFr ? 'Valise enregistrée (limite 50 lb)' : 'Checked Spinner (50 lb Limit)'}
                    </span>
                    <span className="font-bold text-emerald-600">
                      {isFr ? '42,8 / 50,0 lb (Conforme)' : '42.8 / 50.0 lbs (Safe)'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85.6%' }} />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-600 text-white shadow-2xs">
                    {isFr ? 'Ouvrir l’espace' : 'Open Workspace'}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {isFr ? 'Liste d’emballage' : 'Packing Checklist'}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {isFr ? 'Rééquilibrer' : 'Rebalance Bags'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'meters' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                  <Scale className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isFr ? 'Jauges de poids calibrées' : 'Calibrated Packing Weight Meters'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Estimez le poids de vos bagages avant de quitter la maison' : 'Estimate Your Luggage Weight Before Leaving Home'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'GateReady additionne vos articles en temps réel. Les jauges calibrées montrent votre proximité avec le plafond du transporteur et préviennent les surtaxes imprévues.'
                    : 'GateReady computes your luggage weight as you pack. Calibrated Packing Weight Meters show how close you are to the airline limit and warn you before you exceed allowances or trigger unexpected fees.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Jauge de capacité comparant poids estimé et franchise publiée' : 'Interactive capacity meter showing estimated packed weight vs published airline allowance'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Indicateurs visuels : Vert (Sûr), Ambre (Prudence ≥75 %), Rouge (Surpoids)' : 'Color-coded risk indicators: Green (Safe), Amber (Caution ≥75%), Red (Overweight)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Estimation des frais d’excédent évités d’après les tarifs publiés' : 'Overweight fee avoidance warning calculated from published carrier tariffs'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Meter Preview Card */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase text-slate-500">
                    {isFr ? 'Valise rigide enregistrée · Limite 50,0 lb' : 'Checked Hardcase · 50.0 lbs Limit'}
                  </span>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    {isFr ? '42,8 lb / 50,0 lb (Sûr)' : '42.8 lbs / 50.0 lbs (Safe)'}
                  </span>
                </div>

                <div className="w-full h-3.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full w-[85.6%]" />
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                  <span>{isFr ? '0 lb' : '0 lbs'}</span>
                  <span>{isFr ? '37,5 lb (Prudence)' : '37.5 lbs (Caution)'}</span>
                  <span className="font-bold text-rose-500">{isFr ? '50,0 lb Limite' : '50.0 lbs Limit'}</span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                  <span className="font-bold">{isFr ? 'Marge de capacité restante :' : 'Remaining Capacity Buffer:'}</span>
                  <span className="font-black text-sm">{isFr ? '7,2 lb libres' : '7.2 lbs Safe'}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-[11px] text-purple-900 dark:text-purple-200">
                  {isFr
                    ? <>💡 <strong>Éviter les frais :</strong> Rester sous 50,0 lb évite un supplément de surpoids de 100 $ à 150 $ au comptoir.</>
                    : <>💡 <strong>Fee Avoidance:</strong> Staying under 50.0 lbs avoids a $100 to $150 airline overweight surcharge at the check-in desk.</>}
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'tare' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                  <Luggage className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isFr ? 'Déduction du poids à vide (tare)' : 'Suitcase Tare Weight Deduction'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Déduisez automatiquement le poids à vide de la valise' : 'Deduct Empty Suitcase Tare Automatically'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'Une valise vide pèse déjà de 5,5 à 7,0 lb en cabine ou de 8,5 à 10,5 lb en soute. Sur une franchise de 50 lb, une coque rigide de 10,5 lb consomme 21 % de votre limite avant même le premier vêtement ! GateReady intègre la tare pour révéler votre vraie capacité nette.'
                    : 'Empty suitcases alone weigh 5.5–7.0 lbs (carry-on) or 8.5–10.5 lbs (checked). On a 50 lb airline limit, a 10.5 lb hard-shell checked suitcase consumes 21% of your allowance before packing! GateReady calibrates your bag’s shell weight so you know your true packing capacity.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Préréglages calibrés : 1,5–3,0 lb personnel, 5,5–7,0 lb cabine, 8,5–10,5 lb soute' : 'Calibrated presets: 1.5–3.0 lbs personal, 5.5–7.0 lbs carry-on, 8.5–10.5 lbs checked'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Calibration personnalisée : entrez le poids exact de votre modèle de valise' : "Custom tare calibration: set your exact suitcase model's empty weight"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Calcul de capacité nette fidèle à la balance du comptoir d’enregistrement' : 'Accurate net capacity formula matching airport check-in scale readings'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Tare Preview Card */}
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase text-slate-500">
                    {isFr ? 'Valise enregistrée · Préréglage tare' : 'Checked Suitcase · Tare Preset'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                    {isFr ? 'Coque rigide' : 'Hard-Shell'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">{isFr ? 'Valise vide :' : 'Empty Suitcase Shell:'}</span>
                    <span className="text-base font-black text-purple-600">{isFr ? '10,5 lb' : '10.5 lbs'}</span>
                    <span className="text-[10px] text-slate-500 block">{isFr ? 'Déduit automatiquement' : 'Deducted automatically'}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">{isFr ? 'Effets personnels :' : 'Packed Belongings:'}</span>
                    <span className="text-base font-black text-slate-900 dark:text-white">{isFr ? '32,3 lb' : '32.3 lbs'}</span>
                    <span className="text-[10px] text-slate-500 block">{isFr ? 'Vêtements, souliers et trousse' : 'Clothes, shoes & toiletries'}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300">{isFr ? 'Total estimé sur balance :' : 'Total Airport Scale Reading:'}</span>
                  <span className="font-black text-sm text-emerald-600">{isFr ? '42,8 lb (marge de 7,2 lb)' : '42.8 lbs (7.2 lbs buffer left)'}</span>
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'checklist' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-200 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                  <span>{isFr ? 'Liste d’emballage et contrôle TSA / ACSTA' : 'Packing Checklist & TSA / CATSA Audit'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Emballage structuré conforme aux règles de sûreté sur les liquides' : 'Organized Packing with Liquids Security Compliance'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'Créez des listes par valise et par voyageur. GateReady vérifie chaque contenant selon votre pays de départ (TSA É.-U. 100 mL / 3,4 oz en sac 1 pinte ; ACSTA Canada 100 mL / 100 g en sac 1 L — règles non interchangeables) et rappelle les consignes critiques (comme garder les batteries au lithium en cabine).'
                    : 'Build custom packing lists organized by suitcase and traveler. GateReady checks liquid bottles and non-solid foods against your departure country rules (US TSA 3.4 fl oz / 100 mL in a 1-quart zip bag; Canada CATSA 100 mL / 100 g in a 1 L resealable bag — not interchangeable) and reminds you of safety rules (such as keeping lithium power banks in carry-ons).'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Contrôle des contenants selon les limites TSA / ACSTA (≤ 100 mL / 3,4 oz ; décision finale aux agents)' : 'Container volume audit against TSA 3-1-1 & CATSA limits (≤ 3.4 fl oz / 100 mL; officers hold final decision)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Alertes de sécurité (piles au lithium, médicaments, passeports)' : 'Airline hazardous materials warnings (lithium batteries, medications, passports)'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Catalogue d’articles précalibrés avec poids réalistes pour aller vite' : 'Pre-calibrated item catalog with realistic weights for fast list creation'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Checklist & TSA Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider pb-1">
                  {isFr ? 'Liste d’emballage et conformité sûreté' : 'Packing List & Security Compliance'}
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {isFr ? 'Passeport et visas de voyage' : 'Passport & Travel Visas'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{isFr ? '0,2 lb · Cabine' : '0.2 lbs · Carry-On'}</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {isFr ? 'Batterie externe 20 000 mAh (lithium)' : '20,000mAh Power Bank (Lithium)'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-md">
                      {isFr ? 'Cabine obligatoire' : 'Carry-On Only Rule'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-emerald-950 dark:text-emerald-200 block">
                        {isFr ? 'Shampooing de voyage (90 mL / 3,0 oz)' : 'Travel Shampoo (3.0 fl oz)'}
                      </span>
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                        {isFr ? 'Sous la limite de 100 mL / 3,4 oz' : 'Within 3.4 fl oz / 100 mL limit'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                      {`✓ ${getLiquidsPassLabel(isFr)}`}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-rose-950 dark:text-rose-200 block">
                        {isFr ? 'Crème solaire (200 mL / 6,7 oz)' : 'Sunscreen Lotion (6.7 fl oz)'}
                      </span>
                      <span className="text-[10px] text-rose-700 dark:text-rose-400">
                        {isFr ? 'Dépasse la limite de 100 mL en cabine' : 'Exceeds 3.4 oz carry-on maximum'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">
                      {isFr ? '⚠ Mettre en soute' : '⚠ Move to Checked Bag'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeDemoTab === 'readiness' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isFr ? 'Préparation au départ et optimisation' : 'Departure Readiness & Luggage Optimization'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {isFr ? 'Partez pour l’aéroport l’esprit tranquille' : 'Leave for the Airport Completely Prepared'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'Avant de partir, GateReady vérifie votre score de préparation au départ. Si une valise dépasse la limite, l’outil de rééquilibrage suggère des transferts intelligents vers vos autres sacs. Imprimez des manifestes PDF et générez des étiquettes QR confidentielles.'
                    : 'Before you head out, GateReady validates your Departure Readiness Score. If one suitcase is overweight, our Rebalance Bags optimizer suggests intelligent item transfers to bring every bag under limit. Print clean PDF manifests and generate privacy-safe emergency QR recovery tags.'}
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Rééquilibrage suggéré : transférez des articles vers un sac plus léger avant de partir' : 'Smart bag rebalancing: suggest safe transfers to lighter bags before leaving home'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Étiquettes QR confidentielles sans adresse domiciliaire exposée' : 'Privacy-safe emergency QR luggage tags with direct phone/WhatsApp contact'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Portefeuille de voyage pour codes PNR, NEXUS/TSA PreCheck et fidélité' : 'Travel wallet storing booking PNR codes, TSA PreCheck, and loyalty numbers'}</span>
                  </li>
                </ul>
              </div>

              {/* Realistic Readiness Preview Card */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                  <span className="font-bold text-xs uppercase text-slate-500">
                    {isFr ? 'État de préparation au départ' : 'Departure Readiness Status'}
                  </span>
                  <span className="text-xs font-black text-purple-600 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full border border-purple-200">
                    {isFr ? '85 % prêt' : '85% Prepared'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-purple-100/60 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-200">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>{isFr ? 'Suggestion pour rééquilibrer les bagages' : 'Rebalance Bags Suggestion'}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {isFr
                      ? 'Le sac 1 est à 54,2 lb (+4,2 lb de surpoids). Déplacez les bottes de randonnée (4,5 lb) vers le sac 2 (32,0 lb) pour rester sous 50 lb et éviter des frais d’excédent.'
                      : 'Bag 1 is 54.2 lbs (4.2 lbs overweight). Move hiking boots (4.5 lbs) to Bag 2 (32.0 lbs) to bring all bags under 50 lbs and avoid excess fees.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">{isFr ? 'Portefeuille :' : 'Travel Wallet:'}</span>
                      <span className="font-mono font-bold text-[11px]">PNR: 7K2W9Q</span>
                    </div>
                    <span className="text-[10px] text-purple-600 font-bold">{isFr ? 'Prêt' : 'Ready'}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-bold">{isFr ? 'Étiquette QR :' : 'QR Bag Tag:'}</span>
                      <span className="font-bold text-[11px]">{isFr ? 'Étiquette #GR-8841' : 'Tag #GR-8841'}</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-bold">{isFr ? 'Active' : 'Active'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
            </div>
          )}
      </section>

      {/* ================= SECTION 5: AIRLINE BAGGAGE & FEE CALCULATOR SPOTLIGHT ================= */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('fee-spotlight')}
          aria-expanded={!!openSections['fee-spotlight']}
          aria-controls="section-fee-spotlight"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Calculator className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Info bagages gratuite' : 'Free Baggage Intelligence'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Comparez 55 compagnies actives (+1 archivée) et calculez vos frais' : 'Compare 55 Active Airlines (+1 Archived) & Calculate Baggage Fees'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isFr ? (openSections['fee-spotlight'] ? 'Masquer' : 'En savoir plus') : (openSections['fee-spotlight'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['fee-spotlight'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['fee-spotlight'] && (
          <div id="section-fee-spotlight" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'N’attendez pas au comptoir pour savoir combien coûteront 2 bagages enregistrés sur votre trajet. Notre calculateur tient compte de la liaison intérieure ou internationale, du statut élite et de la classe tarifaire.'
                    : 'Don’t wait until the check-in desk to find out what 2 checked bags will cost on your specific route. Our Baggage Fee Calculator accounts for domestic vs international routes, elite status, and fare classes.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={lPath('/baggage-fee-calculator/')}
                    className="h-11 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>{isFr ? 'Ouvrir le calculateur de frais' : 'Open Baggage Fee Calculator'}</span>
                  </a>
                  <a
                    href={lPath('/airlines/')}
                    className="h-11 px-6 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-200 dark:border-slate-700 transition-all"
                  >
                    <Plane className="w-4 h-4 text-purple-600" />
                    <span>{isFr ? 'Parcourir 55 compagnies (+1 archivée)' : 'Browse 55 Active Airlines (+1 Archived)'}</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">Air Canada</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isFr ? 'Cabine : Gratuit (Standard+) / Base AN article personnel seulement' : 'Carry-on: Free (Standard+) / Basic NA personal only'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isFr
                      ? 'Enregistré : 45 $ CAD 1er sac · 60 $ CAD 2e (Écono Base/Standard Amérique du Nord et Soleil ; Base Transatlantique : 90 $ CAD · Flex+ : 0 $)'
                      : 'Checked: $45 CAD 1st bag · $60 CAD 2nd (Basic/Standard North America & Sun; Transatlantic Basic: $90 CAD · Flex+: $0)'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">WestJet</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isFr ? 'Cabine : Gratuit (Écono+) / UltraBase exclu' : 'Carry-on: Free (Econo+) / UltraBasic excluded'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isFr
                      ? 'Enregistré : ~40 $ CAD prépayé 1er sac (Écono Canada, É.-U. et Soleil ; Écono Transatlantique : 45 $ CAD · ÉconoFlex et Asie : 0 $)'
                      : 'Checked: ~$40 CAD prepaid 1st bag (Econo Canada, US & Sun; Transatlantic Econo: $45 CAD · EconoFlex & Asia: $0)'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">United Airlines</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isFr ? 'Économie de base : pas de valise à roulettes en cabine' : 'Basic Economy: No overhead roller'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isFr
                      ? 'Frais à la porte : 75 $ · Enregistré prépayé : 45 $ (Base/Économie É.-U. et Amérique du Nord ; Long-courrier Europe/Asie/Am. du Sud : 0 $)'
                      : 'Gate-handling fee: $75 · Checked $45 prepaid (Basic/Economy US & North America; Long-haul Europe/Asia/SA: $0)'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900 dark:text-white">Delta Air Lines</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md">{isFr ? 'Publié' : 'Published'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isFr ? 'Cabine : Gratuit (22 x 14 x 9 po, aucune limite de poids)' : 'Carry-on: Free (22 x 14 x 9 in, no weight limit)'}
                  </div>
                  <div className="text-[11px] font-semibold text-purple-600">
                    {isFr
                      ? 'Enregistré : 45 $ 1er sac · 55 $ 2e (Base/Cabine Principale É.-U. et Amérique du Nord ; Transatlantique/Asie Cabine Principale : 0 $)'
                      : 'Checked: $45 1st bag · $55 2nd (Basic/Main Cabin US & North America; Transatlantic/Asia Main Cabin: $0)'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================= SECTION 6: SMART PACKING & LUGGAGE TARE WEIGHT ================= */}
      <section className="rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-950 text-white border border-purple-400/30 shadow-xl overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('smart-tare')}
          aria-expanded={!!openSections['smart-tare']}
          aria-controls="section-smart-tare"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-white/5 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-800/80 border border-purple-400/40 text-[11px] font-black uppercase tracking-wider text-purple-200">
              <Scale className="w-3.5 h-3.5 text-purple-300" />
              <span>{isFr ? 'Technologie tare intelligente' : 'Smart Tare Technology'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              {isFr ? 'Une valise vide pèse déjà : déduisez 5,5 à 10,5 lb automatiquement' : 'Empty Suitcases Aren’t Weightless: Deduct 5.5–10.5 lbs Automatically'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-200 shrink-0 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20">
            <span>{isFr ? (openSections['smart-tare'] ? 'Masquer' : 'En savoir plus') : (openSections['smart-tare'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['smart-tare'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['smart-tare'] && (
          <div id="section-smart-tare" className="px-5 sm:px-6 pb-6 sm:pb-8 pt-4 border-t border-white/15 space-y-6 animate-in fade-in duration-200">
            <p className="text-sm sm:text-base text-purple-200 leading-relaxed max-w-3xl">
              {isFr
                ? 'Lorsqu’une compagnie fixe la limite à 50 lb (23 kg), le poids de votre valise elle-même est inclus. Les préréglages de tare sont de 5,5 à 7,0 lb en cabine et 8,5 à 10,5 lb en soute (1,5 à 3,0 lb pour un article personnel). GateReady soustrait le poids à vide pour éviter les surprises.'
                : "When an airline says your bag limit is 50 lbs (23 kg), that includes the weight of your suitcase itself. Standard rolling suitcase tare presets are 5.5–7.0 lbs for carry-ons and 8.5–10.5 lbs for checked suitcases (1.5–3.0 lbs for personal items). GateReady factors in your bag's empty tare weight so you never get caught over the limit."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
                <div className="text-amber-300 font-black text-2xl">{isFr ? '10,5 lb' : '10.5 lbs'}</div>
                <div className="text-xs font-bold text-white">{isFr ? 'Valise rigide enregistrée' : 'Hard-Shell Checked Suitcase'}</div>
                <p className="text-[11px] text-purple-200">
                  {isFr
                    ? 'Consomme 21 % d’une franchise de 50 lb (8,5 lb pour un sac en tissu).'
                    : 'Consumes 21% of a 50 lb checked allowance (8.5 lbs for fabric checked bags).'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
                <div className="text-emerald-300 font-black text-2xl">{isFr ? '7,0 lb' : '7.0 lbs'}</div>
                <div className="text-xs font-bold text-white">{isFr ? 'Valise rigide de cabine' : 'Hard-Shell Carry-On Roller'}</div>
                <p className="text-[11px] text-purple-200">
                  {isFr
                    ? 'Consomme 32 % d’une limite de 22 lb en cabine (5,5 lb en tissu).'
                    : 'Consumes 32% of a 22 lb carry-on limit on capped airlines (5.5 lbs for fabric).'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
                <div className="text-fuchsia-300 font-black text-2xl">{isFr ? '0 frais surprise' : '0 Surprise Fees'}</div>
                <div className="text-xs font-bold text-white">{isFr ? 'Suivi de tare GateReady' : 'With GateReady Tare Tracking'}</div>
                <p className="text-[11px] text-purple-200">
                  {isFr
                    ? 'La déduction automatique révèle la capacité nette restante pour vos effets.'
                    : 'Automatic tare deduction gives you the exact net capacity left for clothes.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================= SECTION 7: FAMILY & MULTI-TRAVELLER BENEFITS ================= */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('family-balance')}
          aria-expanded={!!openSections['family-balance']}
          aria-controls="section-family-balance"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Coordination multi-voyageurs' : 'Multi-Traveler Coordination'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Vous voyagez en famille ou à deux ? Répartissez le poids.' : 'Traveling with Family or Companions? Balance Weight Across Bags.'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isFr ? (openSections['family-balance'] ? 'Masquer' : 'En savoir plus') : (openSections['family-balance'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['family-balance'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['family-balance'] && (
          <div id="section-family-balance" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isFr
                    ? 'En famille, une valise atteint souvent 54 lb (surpoids) tandis qu’une autre ne pèse que 28 lb. GateReady rassemble tous les sacs dans une vue globale et propose un rééquilibrage intelligent avant le départ pour l’aéroport.'
                    : 'Family trips often result in one parent’s bag weighing 54 lbs (overweight) while a child’s suitcase weighs only 28 lbs. GateReady lets you manage all bags in one master view and suggests intelligent rebalancing before leaving for the airport.'}
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Attribuez chaque valise et article personnel à un membre du groupe' : 'Assign suitcases and personal items to specific family members'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{isFr ? 'Suggestions instantanées : déplacez 4 lb vers le sac 2 pour éviter les pénalités' : 'Instant rebalance suggestions: transfer 4 lbs to Bag 2 to eliminate penalties'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      {isFr
                        ? `Synchro compagnon en direct pour 2 voyageurs sur Gold (${planDefs.GOLD.formattedMonthly}/mois · ${planDefs.GOLD.formattedYearly}/an) et partage familial illimité sur Platinum (${planDefs.PLATINUM.formattedMonthly}/mois · ${planDefs.PLATINUM.formattedYearly}/an)`
                        : `Live companion sync for 2 travelers on Gold (${planDefs.GOLD.formattedMonthly}/mo · ${planDefs.GOLD.formattedYearly}/yr) and unlimited family sharing across devices on Platinum (${planDefs.PLATINUM.formattedMonthly}/mo · ${planDefs.PLATINUM.formattedYearly}/yr)`}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="text-xs font-black uppercase text-slate-500 tracking-wider">
                  {isFr ? 'Rééquilibrage familial intelligent' : 'Smart Family Bag Balancing'}
                </div>
                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-rose-900 dark:text-rose-200">
                      {isFr ? 'Sac 1 (Valise de papa)' : "Bag 1 (Dad's Spinner)"}
                    </div>
                    <div className="text-[11px] text-rose-700 dark:text-rose-300">
                      {isFr ? '54,2 lb · 4,2 lb au-dessus de 50 lb' : '54.2 lbs · 4.2 lbs over 50 lb limit'}
                    </div>
                  </div>
                  <span className="text-[10px] font-black bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200 px-2 py-1 rounded-md">
                    {isFr ? '⚠ Surpoids' : '⚠ Overweight'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                      {isFr ? 'Sac 2 (Valise des enfants)' : "Bag 2 (Kids' Spinner)"}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                      {isFr ? '32,0 lb · 18,0 lb de marge disponible' : '32.0 lbs · 18.0 lbs available capacity'}
                    </div>
                  </div>
                  <span className="text-[10px] font-black bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-1 rounded-md">
                    {isFr ? '✓ 18 lb libres' : '✓ 18 lbs Free'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800 text-xs text-purple-900 dark:text-purple-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>
                    {isFr
                      ? <><strong>Recommandation GateReady :</strong> Déplacez les bottes d’hiver (4,5 lb) du sac 1 vers le sac 2 pour économiser 100 $ en frais d’excédent !</>
                      : <><strong>GateReady Recommendation:</strong> Move heavy winter boots (4.5 lbs) from Bag 1 to Bag 2 to save $100 in excess fees!</>}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================= SECTION 8: SUBSCRIPTION COMPARISON PREVIEW ================= */}
      {!isPro && (
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('plans-preview')}
          aria-expanded={!!openSections['plans-preview']}
          aria-controls="section-plans-preview"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Simple et transparent' : 'Honest & Transparent'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Des forfaits clairs pour chaque type de voyageur' : 'Simple Plans for Every Type of Traveler'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isFr ? (openSections['plans-preview'] ? 'Masquer' : 'En savoir plus') : (openSections['plans-preview'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['plans-preview'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['plans-preview'] && (
          <div id="section-plans-preview" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Commencez 100 % gratuitement sans carte bancaire. Passez à un forfait supérieur quand vous ajoutez des voyageurs ou des voyages actifs — tous les forfaits payants sont facturés en dollars canadiens ($ CA / CAD) via Stripe.'
                : 'Start 100% free with no credit card required. Upgrade whenever you need more travelers or active trips — all paid plans are billed in Canadian dollars (CA$ / CAD) via Stripe.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-6 rounded-3xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="text-xs font-black uppercase text-slate-500">{planDefs.FREE.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.FREE.formattedMonthly}</div>
                <div className="text-xs text-slate-500">{isFr ? 'Toujours gratuit · Aucune carte requise' : 'Forever · No Card Needed'}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {planDefs.FREE.features.map((feat) => (
                    <li key={feat}>✓ {feat}</li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900 shadow-md space-y-3">
                <div className="text-xs font-black uppercase text-purple-600">{planDefs.SILVER.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.SILVER.formattedMonthly} <span className="text-xs text-slate-500">{isFr ? '/mois' : '/mo'}</span></div>
                <div className="text-xs text-slate-500">{isFr ? `ou ${planDefs.SILVER.formattedYearly} /an` : `or ${planDefs.SILVER.formattedYearly} /year`}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {planDefs.SILVER.features.map((feat, idx) => (
                    <li key={feat} className={idx === 2 ? 'font-bold text-slate-900 dark:text-white' : undefined}>
                      ✓ {feat}
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-2">
                  {feeMathStatement}
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-amber-500/10 dark:bg-amber-950/30 border-2 border-amber-500 shadow-xl space-y-3 relative">
                <span className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase">
                  {isFr ? 'Populaire' : 'Popular'}
                </span>
                <div className="text-xs font-black uppercase text-amber-600">{planDefs.GOLD.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.GOLD.formattedMonthly} <span className="text-xs text-slate-500">{isFr ? '/mois' : '/mo'}</span></div>
                <div className="text-xs text-slate-500">{isFr ? `ou ${planDefs.GOLD.formattedYearly} /an` : `or ${planDefs.GOLD.formattedYearly} /year`}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-amber-200 dark:border-amber-900/60 text-slate-700 dark:text-slate-300">
                  {planDefs.GOLD.features.map((feat, idx) => (
                    <li key={feat} className={idx < 2 ? 'font-bold text-slate-900 dark:text-white' : undefined}>
                      ✓ {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900 shadow-md space-y-3">
                <div className="text-xs font-black uppercase text-indigo-600">{planDefs.PLATINUM.name}</div>
                <div className="text-3xl font-black text-slate-900 dark:text-white">{planDefs.PLATINUM.formattedMonthly} <span className="text-xs text-slate-500">{isFr ? '/mois' : '/mo'}</span></div>
                <div className="text-xs text-slate-500">{isFr ? `ou ${planDefs.PLATINUM.formattedYearly} /an` : `or ${planDefs.PLATINUM.formattedYearly} /year`}</div>
                <ul className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  {planDefs.PLATINUM.features.map((feat, idx) => (
                    <li key={feat} className={idx === 0 ? 'font-bold text-slate-900 dark:text-white' : undefined}>
                      ✓ {feat}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-xs sm:text-sm font-bold text-purple-600 hover:text-purple-700 underline cursor-pointer"
              >
                <span>{isFr ? 'Voir le tableau comparatif complet et la garantie de 14 jours →' : 'View full plan comparison table and 14-day guarantee details →'}</span>
              </button>
            </div>
          </div>
        )}
      </section>
      )}

      {/* ================= SECTION 10: FREQUENTLY ASKED QUESTIONS ================= */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('faqs')}
          aria-expanded={!!openSections['faqs']}
          aria-controls="section-faqs"
          className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 text-[11px] font-black uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
              <span>{isFr ? 'Des questions ?' : 'Got Questions?'}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {isFr ? 'Foire aux questions' : 'Frequently Asked Questions'}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 shrink-0 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60">
            <span>{isFr ? (openSections['faqs'] ? 'Masquer' : 'En savoir plus') : (openSections['faqs'] ? 'Hide' : 'Read more')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${openSections['faqs'] ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {openSections['faqs'] && (
          <div id="section-faqs" className="px-5 sm:px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-200">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {isFr
                ? 'Tout ce qu’il faut savoir sur GateReady, nos outils gratuits et nos forfaits.'
                : 'Everything you need to know about GateReady, our free tools, and plan tiers.'}
            </p>

            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div 
                    key={faq.q}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 overflow-hidden shadow-xs transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full p-4.5 text-left font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-purple-600' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-4.5 pb-4.5 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

            </div>
          )}
        </section>
      </div>

    </div>
  );
};
