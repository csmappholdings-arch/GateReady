import { Trip, TravelReadinessScore } from '../types/travel';
import { computeBagWeightStatus } from './bagWeightAnalysis';
import { AppLang, detectLangFromPath } from '../i18n/config';

export function calculateTravelReadinessScore(
  trip: Trip,
  lang?: AppLang,
  weightUnit?: 'LBS' | 'KG'
): TravelReadinessScore {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const resolvedUnit: 'LBS' | 'KG' =
    weightUnit ||
    (typeof window !== 'undefined' && window.localStorage?.getItem('gateready_weight_unit') === 'KG'
      ? 'KG'
      : 'LBS');
  const isFr = activeLang === 'fr-CA';
  const isZh = activeLang === 'zh-Hans';
  const recommendations: TravelReadinessScore['recommendedNextActions'] = [];

  // 1. PACKING CHECKLIST (30 Points Max)
  const allItems = trip.bags.flatMap((b) => b.items);
  const totalItemsCount = allItems.length;
  const packedItemsCount = allItems.filter((i) => i.isPacked).length;

  let packingScore = 0;
  let packingPercentage = 0;
  let packingDetail = isZh ? '尚未添加任何物品' : isFr ? 'Aucun article ajouté' : 'No items added yet';
  let packingComplete = false;

  if (totalItemsCount === 0) {
    packingScore = 0;
    packingPercentage = 0;
    packingDetail = isZh ? '请向行李箱添加打包物品' : isFr ? 'Ajoutez des articles dans vos bagages' : 'Add packing items to your bags';
    recommendations.push({
      id: 'pack_empty',
      title: isZh ? '开始创建打包清单' : isFr ? 'Commencer votre liste de bagages' : 'Start Your Packing List',
      description: isZh
        ? '向行李箱中添加衣物、洗漱用品与出行必备品。'
        : isFr
          ? 'Ajoutez vêtements, articles de toilette et essentiels dans vos valises.'
          : 'Add clothes, toiletries, and travel essentials to your suitcases.',
      actionLabel: isZh ? '打开打包清单' : isFr ? 'Ouvrir la liste' : 'Open Packing Checklist',
      targetTab: 'Checklist',
      priority: 'HIGH'
    });
  } else {
    packingPercentage = Math.round((packedItemsCount / totalItemsCount) * 100);
    packingScore = Math.round((packedItemsCount / totalItemsCount) * 30);
    packingDetail = isZh
      ? `已打包 ${packedItemsCount} / ${totalItemsCount} 件物品 (${packingPercentage}%)`
      : isFr
        ? `${packedItemsCount} sur ${totalItemsCount} ${totalItemsCount === 1 ? 'article emballé' : 'articles emballés'} (${packingPercentage} %)`
        : `${packedItemsCount} of ${totalItemsCount} ${totalItemsCount === 1 ? 'item' : 'items'} packed (${packingPercentage}%)`;
    packingComplete = packedItemsCount === totalItemsCount && totalItemsCount > 0;

    if (!packingComplete) {
      const rem = totalItemsCount - packedItemsCount;
      recommendations.push({
        id: 'pack_remaining',
        title: isZh ? `完成剩余物品打包（还剩 ${rem} 件）` : isFr ? `Compléter les articles restants (${rem} à faire)` : `Complete Remaining Items (${rem} left)`,
        description: isZh
          ? '出发前将剩余物品装好并打勾确认。'
          : isFr
            ? 'Emballez et cochez les derniers articles avant le départ.'
            : 'Pack and check off the remaining items before departure.',
        actionLabel: isZh ? '打包剩余物品' : isFr ? 'Emballer le reste' : 'Pack Remaining Items',
        targetTab: 'Checklist',
        priority: rem > 5 ? 'HIGH' : 'MEDIUM'
      });
    }
  }

  // 2. BAGGAGE COMPLIANCE (30 Points Max)
  let baggageScore = 0;
  let baggagePercentage = 0;
  let baggageDetail = isZh ? '尚未配置行李' : isFr ? 'Aucun bagage configuré' : 'No bags created';
  let baggageComplete = false;

  if (!trip.bags || trip.bags.length === 0) {
    baggageScore = 0;
    baggageDetail = isZh
      ? '请至少添加 1 件随身行李或托运行李'
      : isFr
        ? 'Ajoutez au moins un bagage de cabine ou enregistré'
        : 'Add at least one carry-on or checked bag';
    recommendations.push({
      id: 'bag_add',
      title: isZh ? '添加您的第一件行李' : isFr ? 'Ajouter votre premier bagage' : 'Add Your First Bag',
      description: isZh
        ? '配置随身箱或托运箱以测算重量、体积与航司限额。'
        : isFr
          ? 'Configurez votre valise de cabine ou enregistrée pour suivre le poids et les limites.'
          : 'Configure your carry-on or checked suitcase to track weights and limits.',
      actionLabel: isZh ? '添加行李' : isFr ? 'Ajouter un bagage' : 'Add Luggage',
      targetTab: 'Luggage',
      priority: 'HIGH'
    });
  } else {
    let overweightCount = 0;
    let approachingCount = 0;
    let missingDimensionsCount = 0;

    trip.bags.forEach((bag) => {
      const status = computeBagWeightStatus(bag, resolvedUnit, trip.companyName, trip.travelType, activeLang);

      if (status.isOverweight) {
        overweightCount++;
      } else if (status.isNearLimit) {
        approachingCount++;
      }

      if (!bag.lengthInches || !bag.widthInches || !bag.heightInches) {
        missingDimensionsCount++;
      }
    });

    const isFlightTrip = trip.travelType === 'PLANE' || !trip.travelType;
    const carrierNoun = isZh
      ? isFlightTrip
        ? '航空'
        : trip.travelType === 'TRAIN'
          ? '铁路'
          : trip.travelType === 'CRUISE'
            ? '邮轮'
            : trip.travelType === 'BUS'
              ? '巴士'
              : '行程'
      : isFr
        ? isFlightTrip
          ? 'aérienne'
          : trip.travelType === 'TRAIN'
            ? 'ferroviaire'
            : trip.travelType === 'CRUISE'
              ? 'croisière'
              : trip.travelType === 'BUS'
                ? 'autocar'
                : 'du voyage'
        : isFlightTrip
          ? 'airline'
          : trip.travelType === 'TRAIN'
            ? 'rail'
            : trip.travelType === 'CRUISE'
              ? 'cruise'
              : trip.travelType === 'BUS'
                ? 'bus'
                : 'trip';

    if (overweightCount > 0) {
      baggageScore = 10;
      baggageDetail = isZh
        ? `${overweightCount} 件行李已超重！`
        : isFr
          ? `${overweightCount} bagage${overweightCount > 1 ? 's dépassent' : ' dépasse'} la limite !`
          : `${overweightCount} bag${overweightCount > 1 ? 's' : ''} exceed ${carrierNoun} limit!`;
      recommendations.push({
        id: 'bag_overweight',
        title: isZh ? '重新分配超重行李' : isFr ? 'Rééquilibrer les bagages en surpoids' : 'Rebalance Overweight Luggage',
        description: isZh
          ? isFlightTrip
            ? '将部分物品挪入其他行李或精简重量，避免机场高额超重费。'
            : '在不同行李间均匀分配物品重量，轻松符合载运标准。'
          : isFr
            ? isFlightTrip
              ? 'Répartissez les articles entre vos valises pour éviter les suppléments pour excédent de poids.'
              : 'Répartissez les articles entre vos sacs pour respecter les limites confortablement.'
            : isFlightTrip
              ? 'Redistribute packed items across bags or deduct excess weight to prevent airport fees.'
              : 'Redistribute packed items across bags or deduct excess weight to stay comfortably within limits.',
        actionLabel: isZh ? '重新分配行李' : isFr ? 'Rééquilibrer les bagages' : 'Rebalance Luggage',
        targetTab: 'Luggage',
        priority: 'HIGH'
      });
    } else if (approachingCount > 0) {
      baggageScore = 24;
      baggageDetail = isZh
        ? `${approachingCount} 件行李接近重量上限`
        : isFr
          ? `${approachingCount} bagage${approachingCount > 1 ? 's approchent' : ' approche'} de la limite de poids`
          : `${approachingCount} bag${approachingCount > 1 ? 's' : ''} approaching weight limit`;
    } else {
      baggageScore = 30;
      baggageDetail = isZh
        ? `全部 ${trip.bags.length} 件行李均符合${carrierNoun}额度`
        : isFr
          ? `Tous les ${trip.bags.length} bagage${trip.bags.length > 1 ? 's respectent' : ' respecte'} la franchise ${carrierNoun}`
          : `All ${trip.bags.length} ${trip.bags.length === 1 ? 'bag' : 'bags'} within ${carrierNoun} allowances`;
      baggageComplete = true;
    }

    if (missingDimensionsCount > 0 && baggageScore > 15) {
      baggageScore = Math.max(15, baggageScore - 4);
      recommendations.push({
        id: 'bag_dimensions',
        title: isZh ? '核对行李箱尺寸' : isFr ? 'Vérifier les dimensions des valises' : 'Verify Luggage Dimensions',
        description: isZh
          ? '对照承运商尺寸框规定核实长宽高。'
          : isFr
            ? 'Comparez longueur, largeur et hauteur aux gabarits du transporteur.'
            : 'Check length, width, and height against carrier sizer boxes.',
        actionLabel: isZh ? '核对尺寸' : isFr ? 'Vérifier dimensions' : 'Verify Dimensions',
        targetTab: 'Luggage',
        priority: 'LOW'
      });
    }

    baggagePercentage = Math.round((baggageScore / 30) * 100);
  }

  // 3. TRAVELLER PREPARATION (15 Points Max)
  const rawTravelers = trip.familyMembers || [];
  let travelerScore = 0;
  let travelerDetail = isZh ? '1 位旅客（本人）' : isFr ? '1 voyageur (vous)' : '1 traveler (self)';
  let travelerComplete = false;

  if (rawTravelers.length <= 1) {
    if (totalItemsCount > 0 && trip.bags.length > 0) {
      travelerScore = 15;
      travelerDetail = isZh ? '单人出行行李已分配' : isFr ? 'Bagages du voyageur solo assignés' : 'Solo traveler luggage assigned';
      travelerComplete = true;
    } else {
      travelerScore = 8;
      travelerDetail = isZh ? '单人清单准备中' : isFr ? 'Préparation du voyageur solo en cours' : 'Solo traveler checklist in progress';
    }
  } else {
    const assignedPackers = new Set(allItems.map((i) => i.packedFor).filter(Boolean));
    const assignedBagOwners = new Set(trip.bags.map((b) => b.assignedTo).filter(Boolean));

    let preparedCount = 0;
    rawTravelers.forEach((m) => {
      if (assignedPackers.has(m) || assignedBagOwners.has(m)) {
        preparedCount++;
      }
    });

    const ratio = preparedCount / rawTravelers.length;
    travelerScore = Math.round(ratio * 15);
    travelerDetail = isZh
      ? `${preparedCount} / ${rawTravelers.length} 位旅客已分配物品`
      : isFr
        ? `${preparedCount} sur ${rawTravelers.length} voyageurs ont des articles assignés`
        : `${preparedCount} of ${rawTravelers.length} ${rawTravelers.length === 1 ? 'traveler has' : 'travelers have'} items assigned`;
    travelerComplete = preparedCount === rawTravelers.length;

    if (!travelerComplete) {
      recommendations.push({
        id: 'traveler_assign',
        title: isZh ? '为家庭/同行成员分配行李' : isFr ? 'Assigner les bagages aux voyageurs' : 'Assign Packing to Family Members',
        description: isZh
          ? '为每位同行旅客指定专属行李或物品清单，分工明确不遗漏。'
          : isFr
            ? 'Attribuez des bagages ou articles à chaque compagnon pour tout garder organisé.'
            : 'Assign bags or packing lists to companions to keep everybody organized.',
        actionLabel: isZh ? '管理旅客' : isFr ? 'Gérer les voyageurs' : 'Manage Travellers',
        targetTab: 'Travellers',
        priority: 'MEDIUM'
      });
    }
  }
  const travelerPercentage = Math.round((travelerScore / 15) * 100);

  // 4. TRAVEL DOCUMENTS (15 Points Max)
  const docs = trip.travelDocuments || {};
  const docFields: Array<keyof typeof docs> = [
    'passportChecked',
    'visaReviewed',
    'boardingPassAvailable',
    'travelInsuranceReviewed',
    'hotelConfirmationAvailable',
    'flightConfirmationAvailable',
    'travelAuthorizationsReviewed',
    'emergencyContactNoted'
  ];

  const totalDocsCount = docFields.length;
  const completedDocsCount = docFields.filter((key) => !!docs[key]).length;

  const documentsScore = Math.round((completedDocsCount / totalDocsCount) * 15);
  const documentsPercentage = Math.round((completedDocsCount / totalDocsCount) * 100);
  const documentsDetail = isZh
    ? `已核验 ${completedDocsCount} / ${totalDocsCount} 项证件与文件`
    : isFr
      ? `${completedDocsCount} sur ${totalDocsCount} documents vérifiés`
      : `${completedDocsCount} of ${totalDocsCount} travel documents verified`;
  const documentsComplete = completedDocsCount === totalDocsCount;

  if (completedDocsCount < totalDocsCount) {
    const docPassLabel = isZh
      ? trip.travelType === 'CRUISE'
        ? '登船证'
        : trip.travelType === 'TRAIN'
          ? '火车票'
          : trip.travelType === 'BUS'
            ? '巴士车票'
            : trip.travelType === 'CAR'
              ? '驾照与车险'
              : '登机牌'
      : isFr
        ? trip.travelType === 'CRUISE'
          ? 'carte d’embarquement'
          : trip.travelType === 'TRAIN'
            ? 'billets de train'
            : trip.travelType === 'BUS'
              ? 'billets d’autobus'
              : trip.travelType === 'CAR'
                ? 'permis et assurances'
                : 'carte d’embarquement'
        : trip.travelType === 'CRUISE'
          ? 'embarkation pass'
          : trip.travelType === 'TRAIN'
            ? 'rail tickets'
            : trip.travelType === 'BUS'
              ? 'bus tickets'
              : trip.travelType === 'CAR'
                ? 'driver ID & insurance'
                : 'boarding pass';
    recommendations.push({
      id: 'docs_incomplete',
      title: isZh ? '核对旅行证件清单' : isFr ? 'Vérifier les documents de voyage' : 'Review Travel Document Checklist',
      description: isZh
        ? `逐一确认身份证件、${docPassLabel}及预订确认单。`
        : isFr
          ? `Cochez pièce d’identité, ${docPassLabel} et confirmations de réservation.`
          : `Check off photo ID, ${docPassLabel}, and booking confirmations.`,
      actionLabel: isZh ? '检查证件' : isFr ? 'Voir les documents' : 'Check Documents',
      targetTab: 'Documents',
      priority: completedDocsCount <= 2 ? 'HIGH' : 'MEDIUM'
    });
  }

  // 5. FINAL TRIP REVIEW (10 Points Max)
  let finalReviewScore = 0;
  let finalReviewDetail = isZh ? '出发详情待完善' : isFr ? 'Détails du départ en attente' : 'Departure details pending';
  let finalReviewComplete = false;

  const hasDepartureDate = !!trip.departureDate;
  const hasDepartureTime = !!trip.departureTime;
  const hasCarrierOrOrigin = !!(trip.companyName && (trip.originCity || trip.destinationCity));
  const hasGateCheck = !!(trip.gateChecklist && trip.gateChecklist.some((g) => g.completed));

  if (hasDepartureDate) finalReviewScore += 3;
  if (hasDepartureTime) finalReviewScore += 2;
  if (hasCarrierOrOrigin) finalReviewScore += 3;
  if (hasGateCheck) finalReviewScore += 2;

  finalReviewScore = Math.min(10, finalReviewScore);
  const finalReviewPercentage = Math.round((finalReviewScore / 10) * 100);
  finalReviewComplete = finalReviewScore === 10;

  if (finalReviewScore >= 8) {
    finalReviewDetail = isZh ? '时刻与出行路线已确认' : isFr ? 'Horaire et itinéraire confirmés' : 'Schedule and departure route confirmed';
  } else {
    finalReviewDetail = isZh
      ? trip.travelType === 'PLANE' || !trip.travelType
        ? '需补充出发日期、航班号或时刻'
        : '需补充出发日期、承运商或时刻'
      : isFr
        ? trip.travelType === 'PLANE' || !trip.travelType
          ? 'Date, numéro de vol ou horaire requis'
          : 'Date de départ, transporteur ou horaire requis'
        : trip.travelType === 'PLANE' || !trip.travelType
          ? 'Departure date, flight numbers or schedule needed'
          : 'Departure date, carrier or schedule needed';
    if (!hasDepartureDate) {
      recommendations.push({
        id: 'review_departure',
        title: isZh ? '设置出发日期与时间' : isFr ? 'Définir la date de départ' : 'Set Departure Schedule',
        description: isZh
          ? '填写出发日期与时间以开启实时倒计时和当日提醒。'
          : isFr
            ? 'Entrez la date et l’heure de départ pour activer le compte à rebours et les rappels.'
            : 'Enter departure date and time to enable the travel countdown timer and reminders.',
        actionLabel: isZh ? '选择出发日期' : isFr ? 'Choisir la date' : 'Set Departure Date',
        targetTab: 'Overview',
        priority: 'HIGH'
      });
    }
  }

  // TOTAL CALCULATION
  const totalScore = Math.min(
    100,
    Math.max(0, packingScore + baggageScore + travelerScore + documentsScore + finalReviewScore)
  );

  let statusLabel: string = isZh ? '需处理' : isFr ? 'À VÉRIFIER' : 'NEEDS ATTENTION';
  let statusColor = 'text-orange-800 dark:text-orange-200 bg-orange-50 dark:bg-orange-950/70 border border-orange-300 dark:border-orange-700';

  if (totalScore >= 95) {
    statusLabel = isZh ? '一切就绪，随时出发！' : isFr ? 'VOUS ÊTES PRÊT!' : "YOU'RE TRAVEL READY!";
    statusColor = 'text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/70 border border-blue-300 dark:border-blue-700';
  } else if (totalScore >= 80) {
    statusLabel = isZh ? '即将就绪' : isFr ? 'PRESQUE PRÊT' : 'ALMOST READY';
    statusColor = 'text-purple-800 dark:text-purple-200 bg-purple-50 dark:bg-purple-950/70 border border-purple-300 dark:border-purple-700';
  } else if (totalScore >= 50) {
    statusLabel = isZh ? '准备中' : isFr ? 'EN PRÉPARATION' : 'GETTING READY';
    statusColor = 'text-amber-900 dark:text-amber-100 bg-amber-100 dark:bg-amber-950/80 border border-amber-400 dark:border-amber-600';
  }

  return {
    totalScore,
    statusLabel,
    statusColor,
    categories: {
      packing: {
        score: packingScore,
        max: 30,
        percentage: packingPercentage,
        label: isZh ? '行李打包清单' : isFr ? 'Liste de vérification des bagages' : 'Packing Checklist',
        detail: packingDetail,
        complete: packingComplete
      },
      baggage: {
        score: baggageScore,
        max: 30,
        percentage: baggagePercentage,
        label: isZh ? '行李尺寸与限重合规' : isFr ? 'Conformité des bagages' : 'Baggage Compliance',
        detail: baggageDetail,
        complete: baggageComplete
      },
      travellers: {
        score: travelerScore,
        max: 15,
        percentage: travelerPercentage,
        label: isZh ? '旅客分工准备' : isFr ? 'Préparation des voyageurs' : 'Traveller Preparation',
        detail: travelerDetail,
        complete: travelerComplete
      },
      documents: {
        score: documentsScore,
        max: 15,
        percentage: documentsPercentage,
        label: isZh ? '旅行证件与文件' : isFr ? 'Documents de voyage' : 'Travel Documents',
        detail: documentsDetail,
        complete: documentsComplete
      },
      finalReview: {
        score: finalReviewScore,
        max: 10,
        percentage: finalReviewPercentage,
        label: isZh
          ? trip.travelType === 'PLANE' || !trip.travelType
            ? '航班与出发最终核对'
            : '行程与出发最终核对'
          : isFr
            ? trip.travelType === 'PLANE' || !trip.travelType
              ? 'Révision vol et départ'
              : 'Révision voyage et départ'
            : trip.travelType === 'PLANE' || !trip.travelType
              ? 'Departure & Flight Review'
              : 'Departure & Trip Review',
        detail: finalReviewDetail,
        complete: finalReviewComplete
      }
    },
    recommendedNextActions: recommendations.sort((a, b) => {
      const weight = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      return weight[b.priority] - weight[a.priority];
    })
  };
}
