import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import { Trip, Bag, LuggageTagInfo } from '../types/travel';
import { usePacking } from '../context/PackingContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useAuthOptional } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { TRIAL_CTA_LABEL, TRIAL_TERMS_EXACT } from '../data/planEntitlements';
import { TRIAL_CTA_LABEL_FR, TRIAL_TERMS_EXACT_FR } from '../i18n/faqFr';
import { 
  X, 
  QrCode, 
  Download, 
  Printer, 
  Copy, 
  Check, 
  ShieldCheck, 
  AlertTriangle,
  Crown,
  Lock,
  ArrowRight
} from 'lucide-react';

interface LuggageQrTagModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip;
  bag?: Bag;
}

const POPULAR_COLORS = [
  { name: 'Matte Black', nameFr: 'Noir mat', hex: '#1e293b' },
  { name: 'Navy Blue', nameFr: 'Bleu marine', hex: '#1e3a8a' },
  { name: 'Silver / Aluminum', nameFr: 'Argent / Aluminium', hex: '#94a3b8' },
  { name: 'Champagne / Rose Gold', nameFr: 'Champagne / Or rose', hex: '#fbcfe8' },
  { name: 'Crimson Red', nameFr: 'Rouge cramoisi', hex: '#b91c1c' },
  { name: 'Emerald / Olive Green', nameFr: 'Vert émeraude / Olive', hex: '#065f46' },
  { name: 'Bright Yellow', nameFr: 'Jaune vif', hex: '#eab308' },
  { name: 'Cobalt Blue', nameFr: 'Bleu cobalt', hex: '#2563eb' }
];

const POPULAR_BRANDS = [
  { value: 'Away', labelFr: 'Away' },
  { value: 'Rimowa', labelFr: 'Rimowa' },
  { value: 'Samsonite', labelFr: 'Samsonite' },
  { value: 'Travelpro', labelFr: 'Travelpro' },
  { value: 'Tumi', labelFr: 'Tumi' },
  { value: 'Monos', labelFr: 'Monos' },
  { value: 'Delsey', labelFr: 'Delsey' },
  { value: 'Briggs & Riley', labelFr: 'Briggs & Riley' },
  { value: 'Patagonia', labelFr: 'Patagonia' },
  { value: 'Osprey', labelFr: 'Osprey' },
  { value: 'Generic / Unbranded', labelFr: 'Générique / Sans marque' }
];

export const LuggageQrTagModal: React.FC<LuggageQrTagModalProps> = ({
  isOpen,
  onClose,
  trip,
  bag
}) => {
  const { updateLuggageTag } = usePacking();
  const { isPro, openPaywall } = useSubscription();
  const auth = useAuthOptional();
  const user = auth?.user ?? null;
  const { isFr } = useLanguage();

  const trialCtaLabel = isFr ? TRIAL_CTA_LABEL_FR : TRIAL_CTA_LABEL;
  const trialTermsExact = isFr ? TRIAL_TERMS_EXACT_FR : TRIAL_TERMS_EXACT;

  const activeBagId = bag?.id || trip.bags[0]?.id || 'bag-primary';
  const existingTag: LuggageTagInfo | undefined = trip.luggageTags?.[activeBagId];

  const firstNamedMember = trip.familyMembers?.[0]?.trim();
  const isGenericMemberName = !firstNamedMember || /^(traveler\s*\d*|voyageur\s*\d*)$/i.test(firstNamedMember);
  const initialTravelerName =
    existingTag?.travelerName ||
    user?.displayName?.trim() ||
    (!isGenericMemberName ? firstNamedMember : '') ||
    '';
  const initialEmail = existingTag?.email || user?.email?.trim() || '';
  const initialFlightNumber = existingTag?.flightNumber || trip.flightNumber?.trim() || trip.companyName?.trim() || '';
  const initialBagStyle =
    existingTag?.bagStyle ||
    (bag ? [bag.material, bag.type].filter(Boolean).join(' · ') : '');

  const [travelerName, setTravelerName] = useState(initialTravelerName);
  const [phoneNumber, setPhoneNumber] = useState(existingTag?.phoneNumber || '');
  const [email, setEmail] = useState(initialEmail);
  const [flightNumber, setFlightNumber] = useState(initialFlightNumber);
  const [bagColor, setBagColor] = useState(existingTag?.bagColor || bag?.color || '');
  const [bagBrand, setBagBrand] = useState(existingTag?.bagBrand || bag?.brand || '');
  const [bagStyle] = useState(initialBagStyle);
  const [distinctiveNotes, setDistinctiveNotes] = useState(existingTag?.distinctiveNotes || '');

  const [validationError, setValidationError] = useState<string | null>(null);
  const [pendingMissingContactAction, setPendingMissingContactAction] = useState<'save' | 'download' | 'print' | null>(null);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const goBackBtnRef = useRef<HTMLButtonElement>(null);

  // Generate privacy-safe contact payload for QR Code (never embeds home street address)
  const cleanName = travelerName.trim();
  const cleanPhone = phoneNumber.trim();
  const cleanEmail = email.trim();
  const cleanFlight = flightNumber.trim();
  const cleanNotes = distinctiveNotes.trim();
  const carrierOrFlight = cleanFlight || trip.companyName?.trim() || '';

  const vcardLines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    cleanName ? `FN:${cleanName}` : '',
    cleanPhone ? `TEL:${cleanPhone}` : '',
    cleanEmail ? `EMAIL:${cleanEmail}` : '',
    isFr
      ? `NOTE:CONTACT PROPRIÉTAIRE BAGAGE${carrierOrFlight ? ` (${carrierOrFlight})` : ''}. Si ce bagage est retrouvé, veuillez joindre le propriétaire par téléphone ou courriel.${cleanNotes ? ` Repères : ${cleanNotes}` : ''}`
      : `NOTE:LUGGAGE OWNER CONTACT${carrierOrFlight ? ` (${carrierOrFlight})` : ''}. If this bag is found, please call, message, or email the owner.${cleanNotes ? ` Markers: ${cleanNotes}` : ''}`,
    'END:VCARD'
  ].filter(Boolean);
  const qrPayload = vcardLines.join('\n');

  useEffect(() => {
    if (isOpen && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, qrPayload, {
        width: 220,
        margin: 2,
        color: {
          dark: '#1e1b4b',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      }, (err) => {
        if (err) console.error('Failed to render QR Code:', err);
      });
    }
  }, [isOpen, qrPayload]);

  useEffect(() => {
    if (pendingMissingContactAction) {
      goBackBtnRef.current?.focus();
    }
  }, [pendingMissingContactAction]);

  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  const displayBagColor = bagColor
    ? isFr
      ? (POPULAR_COLORS.find((c) => c.name === bagColor)?.nameFr || bagColor)
      : bagColor
    : '';
  const displayBagBrand = bagBrand
    ? isFr
      ? (POPULAR_BRANDS.find((b) => b.value === bagBrand)?.labelFr || bagBrand)
      : bagBrand
    : '';

  const triggerQrPaywall = () => {
    openPaywall(
      isFr
        ? `Les étiquettes QR de bagages imprimables et enregistrables sans filigrane sont débloquées avec Silver (dès 1,99 $ CA/mois). ${trialCtaLabel} — ${trialTermsExact}`
        : `Unwatermarked printable & downloadable emergency QR luggage tags are unlocked on Silver (from CA$1.99/mo). ${trialCtaLabel} — ${trialTermsExact}`,
      { bypassValueMoment: true, defaultShowPlans: true, context: 'feature_unlock' }
    );
  };

  const validateRequiredNameOnly = (): boolean => {
    if (!cleanName) {
      setValidationError(
        isFr
          ? 'Veuillez saisir le nom du voyageur avant d’enregistrer, copier, télécharger ou imprimer.'
          : 'Please enter the traveler name before saving, copying, downloading, or printing.'
      );
      return false;
    }
    setValidationError(null);
    return true;
  };

  const performSaveTag = () => {
    updateLuggageTag(trip.id, activeBagId, {
      travelerName: cleanName,
      phoneNumber: cleanPhone,
      email: cleanEmail,
      flightNumber: cleanFlight,
      bagColor,
      bagBrand,
      bagStyle,
      distinctiveNotes: cleanNotes
    });
  };

  const triggerPngDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = isFr
      ? `etiquette-qr-${bag?.label || 'bagage'}.png`
      : `qr-tag-${bag?.label || 'luggage'}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const executePostSaveAction = (action: 'save' | 'download' | 'print') => {
    performSaveTag();
    if (action === 'save') {
      onClose();
    } else if (action === 'download') {
      triggerPngDownload();
    } else {
      window.print();
    }
  };

  const handleTagAction = (action: 'save' | 'download' | 'print') => {
    if (!isPro) {
      triggerQrPaywall();
      return;
    }
    if (!validateRequiredNameOnly()) return;
    if (!cleanPhone || !cleanEmail) {
      setPendingMissingContactAction(action);
      return;
    }
    executePostSaveAction(action);
  };

  const getMissingContactWarning = (): { title: string; body: string } => {
    if (!cleanPhone && !cleanEmail) {
      return {
        title: isFr ? 'Coordonnées de contact manquantes' : 'Missing contact information',
        body: isFr
          ? 'Cette étiquette ne contient ni numéro de téléphone ni courriel d’urgence — la personne qui retrouve votre bagage ne pourra ni vous appeler ni vous écrire.'
          : "This tag has no phone number or emergency email — someone who finds your bag won't be able to call or email you."
      };
    }
    if (!cleanPhone) {
      return {
        title: isFr ? 'Numéro de téléphone manquant' : 'Missing phone number',
        body: isFr
          ? 'Cette étiquette ne contient aucun numéro de téléphone — la personne qui retrouve votre bagage ne pourra pas vous appeler.'
          : "This tag has no phone number — someone who finds your bag won't be able to call you."
      };
    }
    return {
      title: isFr ? 'Courriel d’urgence manquant' : 'Missing emergency email',
      body: isFr
        ? 'Cette étiquette ne contient aucun courriel d’urgence — la personne qui retrouve votre bagage ne pourra pas vous écrire.'
        : "This tag has no emergency email — someone who finds your bag won't be able to email you."
    };
  };

  const handleCopy = () => {
    if (!isPro) {
      triggerQrPaywall();
      return;
    }
    if (!validateRequiredNameOnly()) return;
    const bagDetails = [displayBagBrand, displayBagColor, bagStyle].filter(Boolean).join(' · ');
    const text = isFr
      ? `COORDONNÉES D'URGENCE DU PROPRIÉTAIRE DU BAGAGE :
Nom : ${cleanName}
Téléphone / WhatsApp : ${cleanPhone || '—'}
Courriel : ${cleanEmail || '—'}
Vol / PNR : ${cleanFlight || '—'}
Bagage : ${bagDetails || (bag?.label || '—')}
Signes distinctifs : ${cleanNotes || '—'}`
      : `LUGGAGE OWNER EMERGENCY INFO:
Name: ${cleanName}
Phone/WhatsApp: ${cleanPhone || '—'}
Email: ${cleanEmail || '—'}
Flight / PNR: ${cleanFlight || '—'}
Bag: ${bagDetails || (bag?.label || '—')}
Markers: ${cleanNotes || '—'}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    handleTagAction('download');
  };

  const handlePrint = () => {
    handleTagAction('print');
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 min-h-screen cursor-pointer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-2xl my-auto bg-white dark:bg-slate-900 rounded-3xl border border-purple-100 dark:border-purple-900/60 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] relative z-[100000] cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-900 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
            aria-label={isFr ? 'Fermer' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
              <QrCode className="w-4 h-4 text-purple-200" />
            </div>
            <span className="text-[11px] font-black uppercase tracking-wider text-purple-200">
              {isFr ? 'Étiquette de récupération et confidentialité' : 'Luggage Recovery & Privacy Tag'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black">
            {isFr ? 'Étiquette QR d’urgence pour bagage' : 'Emergency QR Luggage Tag'}
          </h2>
          <p className="text-xs text-purple-200/90 mt-1">
            {isFr ? (
              <>Créez une fiche de contact balayable pour <strong>{bag?.label || 'votre bagage'}</strong>. Protège votre adresse domiciliaire tout en permettant au service des bagages de vous joindre immédiatement.</>
            ) : (
              <>Generate a scannable contact card for <strong>{bag?.label || 'Your Bag'}</strong>. Protects your home address while ensuring baggage claim agents can contact you immediately.</>
            )}
          </p>
        </div>

        {/* Free Plan Watermarked Preview Notice Banner */}
        {!isPro && (
          <div className="mx-5 sm:mx-6 mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-indigo-500/15 border-2 border-purple-400 dark:border-purple-600 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lock className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>{isFr ? 'Aperçu en direct avec filigrane' : 'Live Watermarked Preview'}</span>
                  <span className="text-[10px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-extrabold px-1.5 py-0.2 rounded">
                    {isFr ? 'EXPORT SILVER+' : 'SILVER+ TO EXPORT'}
                  </span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {trialTermsExact}{' '}
                  {isFr
                    ? 'Passez à Silver+ pour télécharger, imprimer ou enregistrer sans filigrane.'
                    : 'Upgrade to Silver+ to download, print, copy, or save unwatermarked tags.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={triggerQrPaywall}
              className="w-full sm:w-auto h-9 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/30 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Crown className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>{trialCtaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {validationError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Left Column: QR Code & Printable Card */}
            <div className="relative flex flex-col items-center p-5 rounded-2xl bg-purple-50/60 dark:bg-slate-800/60 border border-purple-100 dark:border-purple-900/60 text-center shadow-xs overflow-hidden">
              {!isPro && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-20 select-none">
                  <div className="transform -rotate-25 text-center p-3 rounded-2xl border-2 border-dashed border-purple-500/60 bg-white/80 dark:bg-slate-900/90 shadow-lg backdrop-blur-xs">
                    <p className="text-sm sm:text-base font-black text-purple-700 dark:text-purple-300 tracking-wider uppercase">
                      {isFr ? 'APERÇU GATEREADY.CA' : 'GATEREADY.CA PREVIEW'}
                    </p>
                    <p className="text-[10px] font-black text-purple-900 dark:text-purple-100 uppercase mt-0.5">
                      {isFr ? 'DÉBLOQUER AVEC SILVER · 1,99 $ CA/MOIS' : 'UNLOCK WITH SILVER · CA$1.99/MO'}
                    </p>
                  </div>
                </div>
              )}
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200 inline-block mb-3">
                <canvas ref={canvasRef} className="rounded-lg max-w-[190px] h-auto" />
              </div>

              <div className="w-full text-left space-y-1 mt-2 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-100 gap-2">
                  <span className={!cleanName ? 'text-slate-400 italic font-medium' : ''}>
                    {cleanName || (isFr ? 'Nom du voyageur requis' : 'Traveler name required')}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded-md shrink-0">
                    {bag?.label || (isFr ? 'Bagage' : 'Bag')}
                  </span>
                </div>
                <p className={`font-mono text-[11px] ${cleanPhone ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 italic'}`}>
                  {cleanPhone || (isFr ? 'Téléphone / WhatsApp (non défini)' : 'Phone / WhatsApp (not set)')}
                </p>
                <p className={`text-[11px] truncate ${cleanEmail ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400 italic'}`}>
                  {cleanEmail || (isFr ? 'Courriel de contact (non défini)' : 'Contact email (not set)')}
                </p>
                {(displayBagBrand || displayBagColor || bagStyle) && (
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                    {[displayBagBrand, displayBagColor, bagStyle].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>

              <div className="w-full flex items-center gap-2 mt-4 pt-3 border-t border-purple-200/60 dark:border-slate-700">
                {!isPro ? (
                  <button
                    type="button"
                    onClick={triggerQrPaywall}
                    className="w-full h-10 px-3 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md shadow-purple-600/30 cursor-pointer active:scale-95 transition-all"
                    title={trialTermsExact}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Télécharger / Imprimer (Silver+)' : 'Download / Print (Silver+)'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="flex-1 h-9 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                      title={isFr ? 'Télécharger le QR PNG haute résolution pour impression ou téléphone' : 'Download high-resolution QR PNG for your phone or printing'}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Télécharger' : 'Download'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-purple-50 cursor-pointer"
                      title={isFr ? 'Copier le texte de contact' : 'Copy contact text'}
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span className="hidden sm:inline">
                        {copied ? (isFr ? 'Copié' : 'Copied') : (isFr ? 'Copier' : 'Copy')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="h-9 px-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-purple-50 cursor-pointer"
                      title={isFr ? 'Imprimer l’étiquette de bagage' : 'Print luggage tag sheet'}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{isFr ? 'Imprimer' : 'Print'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Privacy Warning */}
              <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[10px] text-emerald-800 dark:text-emerald-300 text-left flex items-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {isFr ? (
                    <>
                      <strong>Confidentialité protégée :</strong> Votre adresse résidentielle n’est jamais incluse, ce qui protège votre domicile pendant votre absence.
                    </>
                  ) : (
                    <>
                      <strong>Privacy Protected:</strong> Your home street address is never embedded, preventing strangers from targeting your empty home while you travel.
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Right Column: Contact Details & Visual Bag Identifiers */}
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-purple-900 dark:text-purple-300">
                {isFr ? 'Coordonnées et détails du vol' : 'Contact & Flight Details'}
              </h4>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  {isFr ? 'Nom du voyageur *' : 'Traveler Name *'}
                </label>
                <input
                  type="text"
                  value={travelerName}
                  onChange={(e) => {
                    setTravelerName(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder={isFr ? 'Votre nom complet' : 'Your full name'}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    {isFr ? 'Téléphone / WhatsApp' : 'Phone / WhatsApp'}
                  </label>
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="+1 514-555-0192"
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    {isFr ? 'Vol / PNR' : 'Flight / PNR'}
                  </label>
                  <input
                    type="text"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    placeholder="AC 870 / Q7Z9"
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  {isFr ? 'Courriel d’urgence' : 'Emergency Email'}
                </label>
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder={isFr ? 'nom@exemple.com' : 'name@example.com'}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-xs font-black uppercase tracking-wider text-purple-900 dark:text-purple-300 mb-2">
                  {isFr ? 'Repères visuels pour les bagages' : 'Baggage Claim Recovery Identifiers'}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                  {isFr
                    ? 'Aide le personnel au sol à repérer rapidement votre valise en entreposage.'
                    : 'Helps airline ground staff locate your bag quickly in airport storage rooms.'}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isFr ? 'Couleur du bagage' : 'Bag Color'}
                    </label>
                    <select
                      value={bagColor}
                      onChange={(e) => setBagColor(e.target.value)}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="">{isFr ? 'Choisir une couleur...' : 'Select color...'}</option>
                      {POPULAR_COLORS.map((c) => (
                        <option key={c.name} value={c.name}>
                          {isFr ? c.nameFr : c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isFr ? 'Marque' : 'Brand'}
                    </label>
                    <select
                      value={bagBrand}
                      onChange={(e) => setBagBrand(e.target.value)}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="">{isFr ? 'Choisir une marque...' : 'Select brand...'}</option>
                      {POPULAR_BRANDS.map((b) => (
                        <option key={b.value} value={b.value}>
                          {isFr ? b.labelFr : b.value}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {isFr ? 'Signes distinctifs (optionnel)' : 'Distinctive Markers (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={distinctiveNotes}
                    onChange={(e) => setDistinctiveNotes(e.target.value)}
                    placeholder={isFr ? 'ex. Ruban sur la poignée, cadenas TSA' : 'e.g. Ribbon on top handle, TSA lock'}
                    className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <p className="text-[11px] text-slate-400">
            {isFr
              ? 'Astuce : plastifiez ou utilisez une pochette transparente pour chaque bagage enregistré.'
              : 'Tip: Laminate or use a transparent tag loop on all checked bags.'}
          </p>
          {isPro ? (
            <button
              type="button"
              onClick={() => handleTagAction('save')}
              className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              {isFr ? 'Enregistrer l’étiquette' : 'Save Tag'}
            </button>
          ) : (
            <button
              type="button"
              onClick={triggerQrPaywall}
              className="h-9 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-purple-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isFr ? 'Enregistrer avec Silver+' : 'Save with Silver+'}</span>
            </button>
          )}
        </div>

        {/* Missing Contact Confirmation Dialog */}
        {pendingMissingContactAction && (() => {
          const warning = getMissingContactWarning();
          const pendingAction = pendingMissingContactAction;
          return (
            <div className="absolute inset-0 z-30 flex items-center justify-center p-5 bg-slate-950/65 backdrop-blur-[2px]">
              <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="qr-missing-contact-title"
                aria-describedby="qr-missing-contact-desc"
                className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-400 dark:border-amber-600 shadow-2xl p-5 space-y-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3
                      id="qr-missing-contact-title"
                      className="text-sm font-black text-slate-900 dark:text-white"
                    >
                      {warning.title}
                    </h3>
                    <p
                      id="qr-missing-contact-desc"
                      className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                    >
                      {warning.body}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingMissingContactAction(null);
                      executePostSaveAction(pendingAction);
                    }}
                    className="h-9 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {isFr ? 'Enregistrer quand même' : 'Save anyway'}
                  </button>
                  <button
                    ref={goBackBtnRef}
                    type="button"
                    onClick={() => {
                      setPendingMissingContactAction(null);
                      const targetRef = !cleanPhone ? phoneInputRef : emailInputRef;
                      setTimeout(() => targetRef.current?.focus(), 0);
                    }}
                    className="h-9 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                  >
                    {isFr ? 'Revenir et l’ajouter' : 'Go back and add it'}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>,
    document.body
  );
};
