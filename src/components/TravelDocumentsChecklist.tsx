import React from 'react';
import { Trip, TravelDocumentChecklist, TravelType } from '../types/travel';
import { 
  FileCheck, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  Lock
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { trackEvent } from '../utils/analytics';
import { EntryFormsSection } from './EntryFormsSection';

interface TravelDocumentsChecklistProps {
  trip: Trip;
  onUpdateTripDetails: (
    tripId: string,
    details: Partial<Trip>
  ) => Promise<Trip> | void;
}

interface DocItemConfig {
  key: keyof TravelDocumentChecklist;
  title: string;
  subtitle: string;
  tag: string;
  recommendation: string;
  officialLink?: string;
  linkText?: string;
}

function getDocumentItems(
  travelType: TravelType,
  lang: string,
  entryReqHref: string
): DocItemConfig[] {
  const isFlight = travelType === 'PLANE';
  const isCar = travelType === 'CAR';
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';

  if (isZh) {
    return [
      {
        key: 'passportChecked',
        title: isCar ? '驾驶证与护照有效期核验' : '护照有效期与页面状态核验',
        subtitle: isCar
          ? '确认驾照在有效期内；若涉及自驾跨境，请核查护照是否满足 6 个月以上有效期要求。'
          : '确认护照在返程日期之后仍有至少 6 个月有效期。',
        tag: '关键必查',
        recommendation: '许多国家和地区会拒绝护照有效期不足 6 个月的旅客入境。请检查空白签证页及内页是否完好无损。',
        officialLink: entryReqHref,
        linkText: '查看 6 个月护照规定'
      },
      {
        key: 'visaReviewed',
        title: '签证与入境要求核查',
        subtitle: '确认目的地是否要求提前申请电子签（e-Visa）、旅游卡或可办理落地签。',
        tag: '必办项',
        recommendation: '出发前请核对持加拿大、美国及其他常见护照前往目的地的具体签证政策。',
        officialLink: entryReqHref,
        linkText: '快速查阅官方入境门户'
      },
      {
        key: 'boardingPassAvailable',
        title: isFlight
          ? '登机牌与在线值机确认'
          : isCar
            ? '行驶证、车险与离线导航路线已保存'
            : '车票/船票与报到确认单已保存',
        subtitle: isFlight
          ? '网上值机通常于起飞前 24 小时开放，建议将电子登机牌存入 Apple Wallet 或 Google Wallet。'
          : isCar
            ? '将纸质行驶证与车险保单放入手套箱，并提前下载无信号路段的离线地图。'
            : '前往车站或码头前，请先离线保存电子票、二维码或登船凭证。',
        tag: isFlight ? '航班日' : '出发日',
        recommendation: isCar
          ? '开车上路前请先下载离线地图并保存道路救援联系电话。'
          : '建议提前截图或存至手机钱包，以防航站楼或车站 Wi-Fi 信号不佳。'
      },
      {
        key: 'travelAuthorizationsReviewed',
        title: '电子旅行授权（ESTA / eTA / UK ETA / ETIAS）',
        subtitle: '确保行程所需的各项入境电子授权均已获批并处于有效状态。',
        tag: '电子授权',
        recommendation: '美国过境/入境：ESTA；加拿大：eTA；英国：UK ETA；欧洲：ETIAS（尚未启用）。务必至少提前 72 小时提交申请。'
      },
      {
        key: 'travelInsuranceReviewed',
        title: '境外医疗与行程取消保险',
        subtitle: '核对保单号、24/7 紧急医疗救援热线并保存电子保险凭证。',
        tag: '健康保障',
        recommendation: '确认住院医疗保额上限，并在手机中离线保存紧急理赔与救援电话。'
      },
      {
        key: 'hotelConfirmationAvailable',
        title: '酒店与住宿确认单',
        subtitle: '保存酒店英文/当地地址、订单确认号、办理入住时间及前台电话。',
        tag: '住宿证明',
        recommendation: '入境边检官员经常会要求出示准确的下榻酒店名称与详细街道地址。'
      },
      {
        key: 'flightConfirmationAvailable',
        title: isFlight
          ? '返程 / 续程航班确认单'
          : isCar
            ? '轮渡、通行费标签与跨境返程证明'
            : '返程 / 续程交通确认单',
        subtitle: isCar
          ? '请将轮渡预订确认、高速电子收费器及返程住宿预订离线保存。'
          : '将所有预订编码与返程机票/车票明细离线保存以便随时查验。',
        tag: '返程证明',
        recommendation: isCar
          ? '自驾过境时，边检人员可能会查验住宿预订与计划返程日期证明。'
          : '航空公司及边检常会在值机或入境时查验离境返程或续程机票证明。'
      },
      {
        key: 'emergencyContactNoted',
        title: '紧急报警电话与使领馆位置',
        subtitle: '记下目的地最近领事馆/大使馆信息及当地紧急求助电话（如 911 / 112 / 999）。',
        tag: '应急备用',
        recommendation: '抵达前请先确认目的地当地的 3 位数报警与医疗急救电话。'
      }
    ];
  }

  if (isFr) {
    return [
      {
        key: 'passportChecked',
        title: isCar ? 'Permis de conduire et validité du passeport vérifiés' : 'Validité et état du passeport vérifiés',
        subtitle: isCar
          ? 'Confirmez que votre permis de conduire est valide et vérifiez la règle des 6 mois pour le passeport si vous traversez une frontière.'
          : 'Vérifiez que votre passeport est valide au moins 6 mois après votre date de retour.',
        tag: 'Critique',
        recommendation: 'Plusieurs destinations refusent l’entrée si le passeport expire dans moins de 6 mois. Vérifiez les pages vierges et l’absence de dégâts d’eau.',
        officialLink: entryReqHref,
        linkText: 'Règles de passeport (6 mois)'
      },
      {
        key: 'visaReviewed',
        title: 'Visa et conditions d’entrée examinés',
        subtitle: 'Confirmez si votre destination exige un visa électronique (e-Visa), une carte touristique ou un visa à l’arrivée.',
        tag: 'Obligatoire',
        recommendation: 'Vérifiez les règles de visa par pays pour les passeports canadiens et américains avant le départ.',
        officialLink: entryReqHref,
        linkText: 'Portails d’entrée officiels'
      },
      {
        key: 'boardingPassAvailable',
        title: isFlight
          ? 'Carte d’embarquement et enregistrement disponibles'
          : isCar
            ? 'Immatriculation, assurance auto et itinéraire enregistrés'
            : 'Billet et confirmation d’enregistrement disponibles',
        subtitle: isFlight
          ? 'L’enregistrement en ligne ouvre 24 heures avant le départ. Enregistrez votre carte mobile dans Apple Wallet ou Google Wallet.'
          : isCar
            ? 'Gardez le certificat d’immatriculation et l’assurance auto dans la boîte à gants et téléchargez des cartes GPS hors ligne.'
            : 'Enregistrez votre billet électronique, code QR ou carte d’embarquement hors ligne avant d’arriver à la gare ou au terminal.',
        tag: isFlight ? 'Jour du vol' : 'Jour du départ',
        recommendation: isCar
          ? 'Téléchargez les cartes hors ligne et enregistrez les numéros d’assistance routière avant de prendre la route.'
          : 'Prenez une capture d’écran ou enregistrez la carte hors ligne si le Wi-Fi du terminal est instable.'
      },
      {
        key: 'travelAuthorizationsReviewed',
        title: 'Autorisations électroniques de voyage (ESTA / AVE / UK ETA / ETIAS)',
        subtitle: 'Assurez-vous que les autorisations préalables requises sont approuvées et actives.',
        tag: 'Autorisation élec.',
        recommendation: 'Pour les États-Unis : ESTA. Pour le Canada : AVE. Pour le Royaume-Uni : ETA. Pour l’Europe : ETIAS (n’est pas encore en vigueur). Soumettez au moins 72 heures à l’avance.'
      },
      {
        key: 'travelInsuranceReviewed',
        title: 'Assurance voyage maladie et annulation',
        subtitle: 'Vérifiez les numéros de couverture, les lignes d’urgence médicale 24/7 et le certificat de police.',
        tag: 'Santé et protection',
        recommendation: 'Vérifiez les plafonds hospitaliers et gardez les numéros d’urgence enregistrés dans votre téléphone.'
      },
      {
        key: 'hotelConfirmationAvailable',
        title: 'Confirmations d’hôtel et d’hébergement',
        subtitle: 'Conservez l’adresse de l’hôtel, les numéros de confirmation, l’heure d’arrivée et le téléphone local.',
        tag: 'Hébergement',
        recommendation: 'Les agents frontaliers demandent fréquemment l’adresse civique exacte et le nom de l’hôtel où vous séjournez.'
      },
      {
        key: 'flightConfirmationAvailable',
        title: isFlight
          ? 'Confirmation du vol ou transport de retour'
          : isCar
            ? 'Réservations de traversier, péages et preuve de retour'
            : 'Confirmation de voyage retour ou de continuation',
        subtitle: isCar
          ? 'Conservez vos réservations de traversier, transpondeurs de péage et dates d’hébergement de retour accessibles hors ligne.'
          : 'Conservez vos codes de réservation et billets de retour accessibles hors ligne.',
        tag: 'Preuve de retour',
        recommendation: isCar
          ? 'Les agents frontaliers peuvent demander une preuve d’hébergement et vos dates prévues de retour en voiture.'
          : 'Les transporteurs et douanes exigent souvent une preuve documentée de billet retour ou de continuation avant l’entrée.'
      },
      {
        key: 'emergencyContactNoted',
        title: 'Contacts d’urgence et adresse de l’ambassade',
        subtitle: 'Notez l’emplacement du consulat ou de l’ambassade la plus proche et les numéros d’urgence locaux (911/112/999).',
        tag: 'Urgence',
        recommendation: 'Connaissez le numéro d’urgence local à 3 chiffres de votre destination avant votre arrivée.'
      }
    ];
  }

  return [
    {
      key: 'passportChecked',
      title: isCar ? 'Driver’s License & Passport Validity Checked' : 'Passport Validity & Condition Checked',
      subtitle: isCar
        ? 'Confirm your driver’s license is current, and verify passport 6-month validity if crossing an international border.'
        : 'Verify your passport has at least 6 months validity remaining beyond your return date.',
      tag: 'Critical',
      recommendation: 'Many international destinations deny entry if your passport expires within 6 months. Check for clean pages and no water damage.',
      officialLink: entryReqHref,
      linkText: 'Check 6-Month Passport Rules'
    },
    {
      key: 'visaReviewed',
      title: 'Visa & Entry Requirements Reviewed',
      subtitle: 'Confirm whether your destination mandates an e-Visa, tourist card, or visa upon arrival.',
      tag: 'Required',
      recommendation: 'Review country-specific visa rules for Canadian and US passport holders prior to departure day.',
      officialLink: entryReqHref,
      linkText: 'Quick-Check Entry Portals'
    },
    {
      key: 'boardingPassAvailable',
      title: isFlight
        ? 'Boarding Pass & Check-In Available'
        : isCar
          ? 'Vehicle Registration, Insurance & Route Saved'
          : 'Ticket & Check-In Confirmation Available',
      subtitle: isFlight
        ? 'Online check-in opens 24 hours before flight departure. Save mobile pass to Apple/Google Wallet.'
        : isCar
          ? 'Keep physical registration and auto insurance in the glovebox and save offline GPS maps for cellular dead zones.'
          : 'Save your carrier e-ticket, QR pass, or embarkation pass offline before heading to the station or terminal.',
      tag: isFlight ? 'Flight Day' : 'Departure Day',
      recommendation: isCar
        ? 'Download offline maps and store roadside assistance contact numbers before driving.'
        : 'Download an offline screenshot or wallet pass in case station or terminal Wi-Fi is weak.'
    },
    {
      key: 'travelAuthorizationsReviewed',
      title: 'Electronic Travel Authorizations (ESTA / eTA / UK ETA / ETIAS)',
      subtitle: 'Ensure applicable pre-travel clearance authorizations are approved and active.',
      tag: 'Electronic Auth',
      recommendation: 'For US transit/entry: ESTA. For Canada: eTA. For the UK: UK ETA. For Europe: ETIAS (not yet in operation). Always submit at least 72 hours prior.'
    },
    {
      key: 'travelInsuranceReviewed',
      title: 'Travel Health & Trip Cancellation Insurance',
      subtitle: 'Review coverage numbers, 24/7 emergency medical assistance hotlines, and policy certificate.',
      tag: 'Health & Protection',
      recommendation: 'Verify hospital coverage limits and keep emergency contact numbers saved on your phone.'
    },
    {
      key: 'hotelConfirmationAvailable',
      title: 'Hotel & Lodging Confirmations',
      subtitle: 'Save hotel address, reservation confirmation numbers, check-in time, and local contact phone.',
      tag: 'Lodging',
      recommendation: 'Immigration border officers frequently request the exact street address and hotel name where you will reside.'
    },
    {
      key: 'flightConfirmationAvailable',
      title: isFlight
        ? 'Flight / Transit Return Confirmation'
        : isCar
          ? 'Ferry, Toll Pass & Border Return Docs'
          : 'Return / Onward Travel Confirmation',
      subtitle: isCar
        ? 'Keep any ferry reservations, toll transponders, and lodging return dates accessible offline.'
        : 'Store booking codes and return reservation details accessible offline.',
      tag: 'Return Proof',
      recommendation: isCar
        ? 'Border authorities may ask for proof of lodging and planned return dates on cross-border drives.'
        : 'Carriers and border authorities often require documented proof of onward or return travel before permitting entry.'
    },
    {
      key: 'emergencyContactNoted',
      title: 'Emergency Contacts & Embassy Location',
      subtitle: 'Note closest consulate/embassy location and local emergency dispatch numbers (911/112/999).',
      tag: 'Emergency',
      recommendation: 'Know the local 3-digit emergency number for your destination before arriving.'
    }
  ];
}

export const TravelDocumentsChecklistScreen: React.FC<TravelDocumentsChecklistProps> = ({
  trip,
  onUpdateTripDetails
}) => {
  const { lang, isFr, isZh, pick, lPath } = useLanguage();
  const currentDocs: TravelDocumentChecklist = trip.travelDocuments || {};
  const entryReqHref = React.useMemo(() => {
    const base = lPath('/entry-requirements');
    const params = new URLSearchParams();
    const dest = trip.destinationCountry?.trim() || trip.destinationCity?.trim() || '';
    if (dest) params.set('destination', dest);
    if (trip.departureDate?.trim()) params.set('date', trip.departureDate.trim());
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }, [lPath, trip.destinationCountry, trip.destinationCity, trip.departureDate]);

  const documentItems = React.useMemo(
    () => getDocumentItems(trip.travelType, lang, entryReqHref),
    [trip.travelType, lang, entryReqHref]
  );

  const handleToggle = (key: keyof TravelDocumentChecklist) => {
    const updatedDocs: TravelDocumentChecklist = {
      ...currentDocs,
      [key]: !currentDocs[key]
    };
    onUpdateTripDetails(trip.id, { travelDocuments: updatedDocs });
    trackEvent('document_checklist_toggle', {
      trip_id: trip.id,
      doc_key: key,
      is_completed: !currentDocs[key]
    });
  };

  const completedCount = documentItems.filter((item) => !!currentDocs[item.key]).length;
  const progressPercent = Math.round((completedCount / documentItems.length) * 100);

  return (
    <div className="space-y-6">
      {/* Top Banner & Security Guarantee */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-indigo-500/30 border border-indigo-400/40 text-indigo-300 flex items-center justify-center">
                <FileCheck className="w-4 h-4" />
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-indigo-300">
                {pick('Pre-Departure Travel Document Readiness', 'Préparation des documents avant départ', '行前出行证件准备')}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {pick('Travel Document Preparation Checklist', 'Liste de vérification des documents de voyage', '出行证件准备核对清单')}
            </h2>
            <p className="text-xs text-indigo-100/90 leading-relaxed">
              {pick(
                'Verify critical passport validity, visa clearances, and booking confirmations before departing.',
                'Vérifiez la validité de votre passeport, les autorisations de visa et vos confirmations avant le départ.',
                '出发前依次核对护照有效期、签证及电子旅行授权以及各项预订确认单。'
              )}
            </p>
          </div>

          {/* Progress Widget */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center gap-4 shrink-0">
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-wider text-indigo-200">
                {pick('Documents Ready', 'Documents prêts', '证件已备妥')}
              </p>
              <p className="text-2xl font-black text-white">
                {completedCount} <span className="text-xs font-normal text-indigo-200">/ {documentItems.length}</span>
              </p>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-indigo-400/30 border-t-emerald-400 flex items-center justify-center font-black text-xs text-white">
              {isFr ? `${progressPercent} %` : `${progressPercent}%`}
            </div>
          </div>
        </div>

        {/* Security / Zero-PII Guarantee Box */}
        <div className="mt-4 pt-3.5 border-t border-white/15 flex items-start gap-2.5 text-xs text-indigo-200/90">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-snug text-[11px]">
            {isZh ? (
              <>
                <strong>安全与隐私承诺：</strong>GateReady 绝不索取、收集或存储您的护照号码、信用卡号或身份证件号码。本页面仅为行前核对清单，旅客仍须自行确认官方政府最新入境规定。
              </>
            ) : isFr ? (
              <>
                <strong>Garantie de sécurité et confidentialité :</strong> GateReady ne demande, ne recueille ni ne conserve jamais vos numéros de passeport, numéros de carte de crédit ou pièces d’identité nationales. Cet outil est strictement une liste de vérification. Il appartient à chaque voyageur de vérifier les exigences officielles d’entrée.
              </>
            ) : (
              <>
                <strong>Security &amp; Privacy Guarantee:</strong> GateReady never asks for, collects, or stores your passport numbers, credit card details, or national IDs. This tool is strictly a readiness checklist. Travelers remain individually responsible for verifying official government entry rules.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Trip-contextual Official Entry Forms (link-out only, timing from trip departure date) */}
      {(trip.destinationCountry?.trim() || trip.destinationCity?.trim()) && (
        <div className="rounded-3xl overflow-hidden border border-purple-200 dark:border-purple-900/60 shadow-sm bg-white dark:bg-slate-900">
          <EntryFormsSection
            tripId={trip.id}
            destinationCountry={trip.destinationCountry}
            destinationCity={trip.destinationCity}
            arrivalDate={trip.departureDate}
            filedForms={trip.filedEntryForms}
            onToggleFormFiled={(formId, nextFiled) => {
              onUpdateTripDetails(trip.id, {
                filedEntryForms: {
                  ...(trip.filedEntryForms || {}),
                  [formId]: nextFiled
                }
              });
            }}
            className="border-t-0"
          />
        </div>
      )}

      {/* Checklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {documentItems.map((item) => {
          const isDone = !!currentDocs[item.key];
          return (
            <div
              key={item.key}
              onClick={() => handleToggle(item.key)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between space-y-3 ${
                isDone
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : 'border-2 border-slate-300 dark:border-slate-700 hover:border-purple-600'
                  }`}
                  aria-label={
                    isDone
                      ? pick('Mark document incomplete', 'Marquer le document comme incomplet', '取消勾选此证件项')
                      : pick('Mark document complete', 'Marquer le document comme complet', '标记此证件项已完成')
                  }
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4 text-transparent" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.2 rounded-md ${
                      isDone 
                        ? 'bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200' 
                        : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                    }`}>
                      {item.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                <span className="italic truncate pr-2">{item.recommendation}</span>
                {item.officialLink && (
                  <a
                    href={item.officialLink}
                    onClick={(e) => e.stopPropagation()}
                    className="text-purple-600 dark:text-purple-400 hover:underline font-bold inline-flex items-center gap-1 shrink-0 ml-auto"
                  >
                    <span>{item.linkText}</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
