import { jsPDF } from 'jspdf';
import { Trip, WeightUnit } from '../types/travel';
import { computeBagWeightStatus } from './bagWeightAnalysis';
import { AppLang, detectLangFromPath, pickLang } from '../i18n/config';
import { getBagMaterialLabelFr, getBagTypeLabelFr, getModeLabelFr } from '../i18n/appFr';
import { getBagMaterialLabelZh, getBagTypeLabelZh, getModeLabelZh } from '../i18n/appZh';

function containsNonLatin1(trip: Trip): boolean {
  const nonLatinRegex = /[^\u0000-\u00FF]/;
  if (nonLatinRegex.test(trip.name || '') || nonLatinRegex.test(trip.companyName || '')) {
    return true;
  }
  if ((trip.familyMembers || []).some((m) => nonLatinRegex.test(m))) return true;
  for (const bag of trip.bags) {
    if (nonLatinRegex.test(bag.label || '') || nonLatinRegex.test(bag.assignedTo || '')) return true;
    for (const item of bag.items) {
      if (
        nonLatinRegex.test(item.name || '') ||
        nonLatinRegex.test(item.location || '') ||
        nonLatinRegex.test(item.packedFor || '')
      ) {
        return true;
      }
    }
  }
  if ((trip.departureReminders || []).some((r) => nonLatinRegex.test(r.title || ''))) return true;
  if ((trip.gateChecklist || []).some((c) => nonLatinRegex.test(c.text || ''))) return true;
  return false;
}

function buildSafePdfFilename(trip: Trip, activeLang: AppLang): string {
  const suffix = pickLang(activeLang, 'packing-list', 'liste-bagages', 'packing-list-zh');
  const asciiSlug = trip.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const base = asciiSlug || 'gateready-trip';
  return `${base}-${suffix}.pdf`;
}

function exportTripToUnicodeCanvasPDF(trip: Trip, weightUnit: WeightUnit, activeLang: AppLang) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  if (typeof document === 'undefined') {
    doc.save(buildSafePdfFilename(trip, activeLang));
    return;
  }

  const pageWidthMm = doc.internal.pageSize.getWidth();
  const pageHeightMm = doc.internal.pageSize.getHeight();
  const scale = 6; // ~152 DPI -> crisp 1260x1782 canvas per A4 page
  const margin = 14;
  const contentWidth = pageWidthMm - margin * 2;
  const fontStack = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Hiragino Sans GB", "Segoe UI", Arial, sans-serif';

  const pages: HTMLCanvasElement[] = [];
  let ctx!: CanvasRenderingContext2D;
  let y = margin;

  const createPage = (withSubHeader: boolean) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pageWidthMm * scale);
    canvas.height = Math.round(pageHeightMm * scale);
    const context = canvas.getContext('2d')!;
    context.scale(scale, scale);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, pageWidthMm, pageHeightMm);
    pages.push(canvas);
    ctx = context;
    y = margin;

    if (withSubHeader) {
      y = margin + 6;
      ctx.font = `italic 2.8px ${fontStack}`;
      ctx.fillStyle = '#8c8c96';
      ctx.textAlign = 'left';
      ctx.fillText(
        pickLang(
          activeLang,
          `Gate Ready Packing Checklist — ${trip.name}`,
          `Liste de vérification GateReady — ${trip.name}`,
          `GateReady 行李打包清单 — ${trip.name}`
        ),
        margin,
        y - 2
      );
      ctx.strokeStyle = '#e6e6f0';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.moveTo(margin, y);
      ctx.lineTo(margin + contentWidth, y);
      ctx.stroke();
      y += 6;
    }
  };

  const drawRoundedRect = (
    x: number,
    ry: number,
    w: number,
    h: number,
    r: number,
    fillColor?: string,
    strokeColor?: string,
    lineWidth = 0.3
  ) => {
    ctx.beginPath();
    ctx.roundRect(x, ry, w, h, r);
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fill();
    }
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  };

  const truncateText = (text: string, maxWidth: number): string => {
    if (!text) return '';
    if (ctx.measureText(text).width <= maxWidth) return text;
    let out = text;
    while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) {
      out = out.slice(0, -1);
    }
    return out + '…';
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeightMm - 18) {
      createPage(true);
    }
  };

  createPage(false);

  // --- TOP BANNER ---
  drawRoundedRect(margin, y, contentWidth, 26, 3, '#6d28d9');

  ctx.textAlign = 'left';
  ctx.font = `bold 5.6px ${fontStack}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('GATEREADY', margin + 6, y + 9.5);

  ctx.font = `normal 3.2px ${fontStack}`;
  ctx.fillStyle = '#e9d5ff';
  ctx.fillText(
    pickLang(
      activeLang,
      'Smart Travel Packing & Baggage Guide',
      'Préparation de voyage et guide des bagages',
      '智能旅行打包与行李额度指南'
    ),
    margin + 6,
    y + 15.5
  );

  drawRoundedRect(margin + contentWidth - 40, y + 6, 34, 6, 2, '#f59e0b');
  ctx.font = `bold 2.65px ${fontStack}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(
    pickLang(activeLang, 'PRO PACKING LIST', 'LISTE PRO', '专业打包清单'),
    margin + contentWidth - 23,
    y + 10.1
  );

  const localeStr = pickLang(activeLang, 'en-CA', 'fr-CA', 'zh-CN');
  const dateStr = new Date().toLocaleDateString(localeStr, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  ctx.font = `normal 2.6px ${fontStack}`;
  ctx.fillStyle = '#d8b4fe';
  ctx.textAlign = 'right';
  ctx.fillText(
    pickLang(activeLang, `Exported: ${dateStr}`, `Exporté : ${dateStr}`, `导出日期：${dateStr}`),
    margin + contentWidth - 6,
    y + 19
  );

  y += 32;

  // --- TRIP DETAILS CARD ---
  drawRoundedRect(margin, y, contentWidth, 22, 2, '#f8fafc', '#e2e8f0', 0.4);

  ctx.textAlign = 'left';
  ctx.font = `bold 4.6px ${fontStack}`;
  ctx.fillStyle = '#1e293b';
  ctx.fillText(truncateText(trip.name, contentWidth - 8), margin + 4, y + 6.5);

  const modeDisp =
    activeLang === 'zh-Hans'
      ? getModeLabelZh(trip.travelType)
      : activeLang === 'fr-CA'
        ? getModeLabelFr(trip.travelType)
        : trip.travelType;
  const travelDetail = [
    pickLang(activeLang, `Mode: ${modeDisp}`, `Mode : ${modeDisp}`, `出行方式：${modeDisp}`),
    trip.companyName
      ? pickLang(activeLang, `Carrier: ${trip.companyName}`, `Transporteur : ${trip.companyName}`, `承运商：${trip.companyName}`)
      : '',
    trip.departureDate
      ? pickLang(
          activeLang,
          `Departure: ${trip.departureDate}${trip.departureTime ? ` at ${trip.departureTime}` : ''}`,
          `Départ : ${trip.departureDate}${trip.departureTime ? ` à ${trip.departureTime}` : ''}`,
          `出发时间：${trip.departureDate}${trip.departureTime ? ` ${trip.departureTime}` : ''}`
        )
      : '',
    pickLang(activeLang, `Bags: ${trip.bags.length}`, `Bagages : ${trip.bags.length}`, `行李件数：${trip.bags.length}`)
  ]
    .filter(Boolean)
    .join('   |   ');

  ctx.font = `normal 3px ${fontStack}`;
  ctx.fillStyle = '#475569';
  ctx.fillText(truncateText(travelDetail, contentWidth - 8), margin + 4, y + 12.2);

  if (trip.familyMembers && trip.familyMembers.length > 0) {
    ctx.font = `bold 3px ${fontStack}`;
    ctx.fillStyle = '#475569';
    const label = pickLang(activeLang, 'Travelers: ', 'Voyageurs : ', '旅客：');
    ctx.fillText(label, margin + 4, y + 17.8);
    const labelW = ctx.measureText(label).width;
    ctx.font = `normal 3px ${fontStack}`;
    ctx.fillStyle = '#64748b';
    ctx.fillText(truncateText(trip.familyMembers.join(', '), contentWidth - 8 - labelW), margin + 4 + labelW, y + 17.8);
  }

  y += 28;

  const totalItems = trip.bags.reduce((acc, b) => acc + b.items.length, 0);
  const packedItems = trip.bags.reduce((acc, b) => acc + b.items.filter((i) => i.isPacked).length, 0);
  const pct = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

  drawRoundedRect(margin, y, contentWidth, 9, 1.5, '#f3e8ff');
  ctx.font = `bold 3px ${fontStack}`;
  ctx.fillStyle = '#6d28d9';
  ctx.textAlign = 'left';
  ctx.fillText(
    pickLang(
      activeLang,
      `Pack Progress: ${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} packed (${pct}%) across ${trip.bags.length} ${trip.bags.length === 1 ? 'bag' : 'bags'}`,
      `Progression : ${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article emballé' : 'articles emballés'} (${pct} %) dans ${trip.bags.length} ${trip.bags.length === 1 ? 'bagage' : 'bagages'}`,
      `打包进度：共 ${trip.bags.length} 件行李，已装 ${packedItems} / ${totalItems} 件物品（${pct}%）`
    ),
    margin + 4,
    y + 5.8
  );

  y += 14;

  // --- BAGGAGE SECTIONS ---
  trip.bags.forEach((bag, bagIdx) => {
    checkPageBreak(25);

    const bagTypeLabel =
      activeLang === 'zh-Hans'
        ? getBagTypeLabelZh(bag.type, trip.travelType)
        : activeLang === 'fr-CA'
          ? getBagTypeLabelFr(bag.type, trip.travelType)
          : bag.type === 'PERSONAL'
            ? 'Personal Item'
            : bag.type === 'CARRY_ON'
              ? 'Carry-On Bag'
              : 'Checked Bag';

    drawRoundedRect(margin, y, contentWidth, 8, 1.5, '#ede9fe', '#c4b5fd', 0.3);

    ctx.textAlign = 'left';
    ctx.font = `bold 3.4px ${fontStack}`;
    ctx.fillStyle = '#4c1d95';
    const leftTitle = pickLang(
      activeLang,
      `Bag #${bagIdx + 1}: ${bag.label} (${bagTypeLabel})`,
      `Bagage #${bagIdx + 1} : ${bag.label} (${bagTypeLabel})`,
      `行李 #${bagIdx + 1}：${bag.label}（${bagTypeLabel}）`
    );

    const assignedStr = bag.assignedTo
      ? pickLang(activeLang, `Assigned: ${bag.assignedTo}`, `Assigné : ${bag.assignedTo}`, `归属：${bag.assignedTo}`)
      : '';
    const weightStatus = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, activeLang);
    const tareDisp = weightStatus.displayTareNumber.toFixed(1);
    const unitDisplay = weightUnit === 'KG' ? 'kg' : activeLang === 'fr-CA' ? 'lb' : 'LBS';
    const matLabel =
      activeLang === 'zh-Hans'
        ? getBagMaterialLabelZh(bag.material || 'HARD_SHELL')
        : activeLang === 'fr-CA'
          ? getBagMaterialLabelFr(bag.material || 'HARD_SHELL')
          : bag.material === 'FABRIC'
            ? 'Fabric'
            : 'Hard Shell';
    const shellStr = pickLang(
      activeLang,
      `${matLabel} (${tareDisp} ${unitDisplay} tare)`,
      `${matLabel} (tare ${tareDisp} ${unitDisplay})`,
      `${matLabel}（皮重 ${tareDisp} ${unitDisplay}）`
    );
    const weightStr = weightStatus.hasNoWeightLimit
      ? `${weightStatus.displayTotalWeight} (${weightStatus.displayLimit})`
      : pickLang(
          activeLang,
          `${weightStatus.displayTotalWeight} / ${weightStatus.displayLimit} cap`,
          `${weightStatus.displayTotalWeight} / max ${weightStatus.displayLimit}`,
          `${weightStatus.displayTotalWeight} / 上限 ${weightStatus.displayLimit}`
        );
    const metaStr = [assignedStr, shellStr, weightStr].filter(Boolean).join('  •  ');

    ctx.font = `normal 2.65px ${fontStack}`;
    const metaW = Math.min(ctx.measureText(metaStr).width, contentWidth * 0.55);
    ctx.font = `bold 3.4px ${fontStack}`;
    ctx.fillText(truncateText(leftTitle, contentWidth - metaW - 10), margin + 3, y + 5.4);

    ctx.font = `normal 2.65px ${fontStack}`;
    ctx.fillStyle = '#6d28d9';
    ctx.textAlign = 'right';
    ctx.fillText(truncateText(metaStr, contentWidth * 0.56), margin + contentWidth - 3, y + 5.3);

    y += 11;

    ctx.textAlign = 'left';
    ctx.font = `bold 2.65px ${fontStack}`;
    ctx.fillStyle = '#64748b';
    ctx.fillText(pickLang(activeLang, 'STATUS', 'STATUT', '状态'), margin + 3, y);
    ctx.fillText(pickLang(activeLang, 'ITEM NAME', 'NOM DE L’ARTICLE', '物品名称'), margin + 20, y);
    ctx.fillText(pickLang(activeLang, 'QTY', 'QTÉ', '数量'), margin + 90, y);
    ctx.fillText(pickLang(activeLang, 'LOCATION / POUCH', 'POCHETTE / EMPLACEMENT', '收纳袋 / 位置'), margin + 105, y);
    ctx.fillText(pickLang(activeLang, 'PACKED FOR', 'POUR', '归属旅客'), margin + 145, y);

    y += 2.5;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    ctx.moveTo(margin, y);
    ctx.lineTo(margin + contentWidth, y);
    ctx.stroke();
    y += 4;

    if (bag.items.length === 0) {
      ctx.font = `italic 2.8px ${fontStack}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(
        pickLang(activeLang, 'No items currently added to this bag.', 'Aucun article ajouté dans ce bagage pour le moment.', '此行李内暂未添加任何物品。'),
        margin + 20,
        y + 1
      );
      y += 8;
    } else {
      bag.items.forEach((item) => {
        checkPageBreak(8);

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 0.3;
        ctx.strokeRect(margin + 4, y - 3, 3.5, 3.5);

        if (item.isPacked) {
          ctx.fillStyle = '#10b981';
          ctx.fillRect(margin + 4.5, y - 2.5, 2.5, 2.5);
        }

        ctx.textAlign = 'left';
        ctx.font = `${item.isPacked ? 'normal' : 'bold'} 3px ${fontStack}`;
        ctx.fillStyle = item.isPacked ? '#64748b' : '#1e293b';
        ctx.fillText(truncateText(item.name, 67), margin + 20, y);

        ctx.font = `normal 2.85px ${fontStack}`;
        ctx.fillStyle = '#475569';
        ctx.fillText(`x${item.quantity}`, margin + 90, y);
        ctx.fillText(truncateText(item.location || '—', 37), margin + 105, y);
        ctx.fillText(truncateText(item.packedFor || '—', 35), margin + 145, y);

        y += 6;
      });
    }

    y += 5;
  });

  if (trip.departureReminders && trip.departureReminders.length > 0) {
    checkPageBreak(30);
    drawRoundedRect(margin, y, contentWidth, 8, 1.5, '#fef3c7', '#fbbf24', 0.3);
    ctx.textAlign = 'left';
    ctx.font = `bold 3.3px ${fontStack}`;
    ctx.fillStyle = '#92400e';
    ctx.fillText(
      pickLang(
        activeLang,
        'Smart Departure & Day-of Travel Reminders',
        'Rappels avant le départ et le jour même',
        '智能行前与出发当日提醒'
      ),
      margin + 3,
      y + 5.4
    );
    y += 12;

    trip.departureReminders.forEach((rem) => {
      checkPageBreak(7);
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 0.3;
      ctx.strokeRect(margin + 4, y - 3, 3.5, 3.5);
      if (rem.completed) {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(margin + 4.5, y - 2.5, 2.5, 2.5);
      }
      ctx.textAlign = 'left';
      ctx.font = `bold 2.5px ${fontStack}`;
      ctx.fillStyle = rem.category === 'DAY_OF' ? '#dc2626' : '#78358c';
      ctx.fillText(
        rem.category === 'DAY_OF'
          ? pickLang(activeLang, '[DAY OF]', '[JOUR J]', '[出发当日]')
          : pickLang(activeLang, '[PRE-TRIP]', '[AVANT]', '[行前准备]'),
        margin + 12,
        y
      );
      ctx.font = `normal 2.85px ${fontStack}`;
      ctx.fillStyle = '#1e293b';
      ctx.fillText(truncateText(rem.title, contentWidth - 32), margin + 32, y);
      y += 6;
    });

    y += 5;
  }

  if (trip.gateChecklist && trip.gateChecklist.length > 0) {
    checkPageBreak(25);
    drawRoundedRect(margin, y, contentWidth, 8, 1.5, '#f1f5f9', '#cbd5e1', 0.3);
    ctx.textAlign = 'left';
    ctx.font = `bold 3.3px ${fontStack}`;
    ctx.fillStyle = '#0f172a';
    ctx.fillText(
      pickLang(
        activeLang,
        'Gate Ready Pre-Departure Checklist',
        'Liste de vérification avant le départ GateReady',
        'GateReady 登机前检查清单'
      ),
      margin + 3,
      y + 5.4
    );
    y += 12;

    trip.gateChecklist.forEach((chk) => {
      checkPageBreak(7);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 0.3;
      ctx.strokeRect(margin + 4, y - 3, 3.5, 3.5);
      if (chk.completed) {
        ctx.fillStyle = '#10b981';
        ctx.fillRect(margin + 4.5, y - 2.5, 2.5, 2.5);
      }
      ctx.textAlign = 'left';
      ctx.font = `normal 2.85px ${fontStack}`;
      ctx.fillStyle = '#1e293b';
      ctx.fillText(truncateText(chk.text, contentWidth - 16), margin + 14, y);
      y += 6;
    });
  }

  const pageCount = pages.length;
  pages.forEach((canvas, idx) => {
    const pageCtx = canvas.getContext('2d')!;
    pageCtx.font = `italic 2.7px ${fontStack}`;
    pageCtx.fillStyle = '#9ca3af';
    pageCtx.textAlign = 'center';
    pageCtx.fillText(
      pickLang(
        activeLang,
        `Gate Ready Travel Companion  •  Page ${idx + 1} of ${pageCount}`,
        `GateReady Compagnon de voyage  •  Page ${idx + 1} sur ${pageCount}`,
        `GateReady 旅行打包助手  •  第 ${idx + 1} 页 / 共 ${pageCount} 页`
      ),
      pageWidthMm / 2,
      pageHeightMm - 8
    );

    if (idx > 0) doc.addPage();
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  });

  doc.save(buildSafePdfFilename(trip, activeLang));
}

export function exportTripToPDF(trip: Trip, weightUnit: WeightUnit = 'LBS', lang?: AppLang) {
  const activeLang =
    lang || (typeof window !== 'undefined' ? detectLangFromPath(window.location.pathname) : 'en-CA');
  const isFr = activeLang === 'fr-CA';

  if (activeLang === 'zh-Hans' || containsNonLatin1(trip)) {
    exportTripToUnicodeCanvasPDF(trip, weightUnit, activeLang);
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = margin + 6;
      drawSubHeader();
    }
  };

  const drawSubHeader = () => {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 150);
    doc.text(
      isFr ? `Liste de vérification GateReady — ${trip.name}` : `Gate Ready Packing Checklist — ${trip.name}`,
      margin,
      y - 2
    );
    doc.setDrawColor(230, 230, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y, margin + contentWidth, y);
    y += 6;
  };

  // --- TOP BANNER ---
  doc.setFillColor(109, 40, 217);
  doc.roundedRect(margin, y, contentWidth, 26, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('GATE READY', margin + 6, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(233, 213, 255);
  doc.text(
    isFr ? 'Préparation de voyage et guide des bagages' : 'Smart Travel Packing & Baggage Guide',
    margin + 6,
    y + 15
  );

  doc.setFillColor(245, 158, 11);
  doc.roundedRect(margin + contentWidth - 40, y + 6, 34, 6, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(isFr ? 'LISTE PRO' : 'PRO PACKING LIST', margin + contentWidth - 38, y + 10.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(216, 180, 254);
  const dateStr = new Date().toLocaleDateString(isFr ? 'fr-CA' : 'en-CA', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  doc.text(isFr ? `Exporté : ${dateStr}` : `Exported: ${dateStr}`, margin + contentWidth - 40, y + 19);

  y += 32;

  // --- TRIP DETAILS CARD ---
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text(trip.name, margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  const modeDisp = isFr ? getModeLabelFr(trip.travelType) : trip.travelType;
  const travelDetail = [
    isFr ? `Mode : ${modeDisp}` : `Mode: ${modeDisp}`,
    trip.companyName ? (isFr ? `Transporteur : ${trip.companyName}` : `Carrier: ${trip.companyName}`) : '',
    trip.departureDate
      ? isFr
        ? `Départ : ${trip.departureDate}${trip.departureTime ? ` à ${trip.departureTime}` : ''}`
        : `Departure: ${trip.departureDate}${trip.departureTime ? ` at ${trip.departureTime}` : ''}`
      : '',
    isFr ? `Bagages : ${trip.bags.length}` : `Bags: ${trip.bags.length}`
  ]
    .filter(Boolean)
    .join('   |   ');

  doc.text(travelDetail, margin + 4, y + 12);

  if (trip.familyMembers && trip.familyMembers.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.text(isFr ? 'Voyageurs : ' : 'Travelers: ', margin + 4, y + 17.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(trip.familyMembers.join(', '), margin + 24, y + 17.5);
  }

  y += 28;

  const totalItems = trip.bags.reduce((acc, b) => acc + b.items.length, 0);
  const packedItems = trip.bags.reduce(
    (acc, b) => acc + b.items.filter((i) => i.isPacked).length,
    0
  );
  const pct = totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0;

  doc.setFillColor(243, 232, 255);
  doc.roundedRect(margin, y, contentWidth, 9, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(109, 40, 217);
  doc.text(
    isFr
      ? `Progression : ${packedItems} sur ${totalItems} ${totalItems === 1 ? 'article emballé' : 'articles emballés'} (${pct} %) dans ${trip.bags.length} ${trip.bags.length === 1 ? 'bagage' : 'bagages'}`
      : `Pack Progress: ${packedItems} of ${totalItems} ${totalItems === 1 ? 'item' : 'items'} packed (${pct}%) across ${trip.bags.length} ${trip.bags.length === 1 ? 'bag' : 'bags'}`,
    margin + 4,
    y + 6
  );

  y += 14;

  // --- BAGGAGE SECTIONS ---
  trip.bags.forEach((bag, bagIdx) => {
    checkPageBreak(25);

    const bagTypeLabel = isFr
      ? getBagTypeLabelFr(bag.type, trip.travelType)
      : bag.type === 'PERSONAL'
        ? 'Personal Item'
        : bag.type === 'CARRY_ON'
          ? 'Carry-On Bag'
          : 'Checked Bag';

    doc.setFillColor(237, 233, 254);
    doc.setDrawColor(196, 181, 253);
    doc.roundedRect(margin, y, contentWidth, 8, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(76, 29, 149);
    doc.text(
      isFr ? `Bagage #${bagIdx + 1} : ${bag.label} (${bagTypeLabel})` : `Bag #${bagIdx + 1}: ${bag.label} (${bagTypeLabel})`,
      margin + 3,
      y + 5.5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(109, 40, 217);
    const assignedStr = bag.assignedTo ? (isFr ? `Assigné : ${bag.assignedTo}` : `Assigned: ${bag.assignedTo}`) : '';
    const weightStatus = computeBagWeightStatus(bag, weightUnit, trip.companyName, trip.travelType, activeLang);
    const tareDisp = weightStatus.displayTareNumber.toFixed(1);
    const unitDisplay = weightUnit === 'KG' ? 'kg' : isFr ? 'lb' : 'LBS';
    const matLabel = isFr
      ? getBagMaterialLabelFr(bag.material || 'HARD_SHELL')
      : bag.material === 'FABRIC'
        ? 'Fabric'
        : 'Hard Shell';
    const shellStr = isFr ? `${matLabel} (tare ${tareDisp} ${unitDisplay})` : `${matLabel} (${tareDisp} ${unitDisplay} tare)`;
    const weightStr = weightStatus.hasNoWeightLimit
      ? `${weightStatus.displayTotalWeight} (${weightStatus.displayLimit})`
      : isFr
        ? `${weightStatus.displayTotalWeight} / max ${weightStatus.displayLimit}`
        : `${weightStatus.displayTotalWeight} / ${weightStatus.displayLimit} cap`;
    const metaStr = [assignedStr, shellStr, weightStr].filter(Boolean).join('  •  ');
    doc.text(metaStr, margin + contentWidth - 3, y + 5.5, { align: 'right' });

    y += 11;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(isFr ? 'STATUT' : 'STATUS', margin + 3, y);
    doc.text(isFr ? 'NOM DE L’ARTICLE' : 'ITEM NAME', margin + 20, y);
    doc.text(isFr ? 'QTÉ' : 'QTY', margin + 90, y);
    doc.text(isFr ? 'POCHETTE / EMPLACEMENT' : 'LOCATION / POUCH', margin + 105, y);
    doc.text(isFr ? 'POUR' : 'PACKED FOR', margin + 145, y);

    y += 2.5;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, y, margin + contentWidth, y);
    y += 4;

    if (bag.items.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        isFr ? 'Aucun article ajouté dans ce bagage pour le moment.' : 'No items currently added to this bag.',
        margin + 20,
        y + 1
      );
      y += 8;
    } else {
      bag.items.forEach((item) => {
        checkPageBreak(8);

        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(0.3);
        doc.rect(margin + 4, y - 3, 3.5, 3.5);

        if (item.isPacked) {
          doc.setFillColor(16, 185, 129);
          doc.rect(margin + 4.5, y - 2.5, 2.5, 2.5, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(6.5);
          doc.setTextColor(255, 255, 255);
        }

        doc.setFont('helvetica', item.isPacked ? 'normal' : 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(item.isPacked ? 100 : 30, item.isPacked ? 116 : 41, item.isPacked ? 139 : 59);
        doc.text(item.name, margin + 20, y);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(`x${item.quantity}`, margin + 90, y);

        doc.text(item.location || '—', margin + 105, y);
        doc.text(item.packedFor || '—', margin + 145, y);

        y += 6;
      });
    }

    y += 5;
  });

  if (trip.departureReminders && trip.departureReminders.length > 0) {
    checkPageBreak(30);

    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(251, 191, 36);
    doc.roundedRect(margin, y, contentWidth, 8, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(146, 64, 14);
    doc.text(
      isFr ? 'Rappels avant le départ et le jour même' : 'Smart Departure & Day-of Travel Reminders',
      margin + 3,
      y + 5.5
    );

    y += 12;

    trip.departureReminders.forEach((rem) => {
      checkPageBreak(7);

      doc.setDrawColor(180, 83, 9);
      doc.setLineWidth(0.3);
      doc.rect(margin + 4, y - 3, 3.5, 3.5);

      if (rem.completed) {
        doc.setFillColor(245, 158, 11);
        doc.rect(margin + 4.5, y - 2.5, 2.5, 2.5, 'F');
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(rem.category === 'DAY_OF' ? 220 : 120, rem.category === 'DAY_OF' ? 38 : 53, rem.category === 'DAY_OF' ? 38 : 140);
      doc.text(
        rem.category === 'DAY_OF' ? (isFr ? '[JOUR J]' : '[DAY OF]') : (isFr ? '[AVANT]' : '[PRE-TRIP]'),
        margin + 12,
        y
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(rem.title, margin + 30, y);

      y += 6;
    });

    y += 5;
  }

  if (trip.gateChecklist && trip.gateChecklist.length > 0) {
    checkPageBreak(25);

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 8, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      isFr ? 'Liste de vérification avant le départ GateReady' : 'Gate Ready Pre-Departure Checklist',
      margin + 3,
      y + 5.5
    );

    y += 12;

    trip.gateChecklist.forEach((chk) => {
      checkPageBreak(7);

      doc.setDrawColor(100, 116, 139);
      doc.setLineWidth(0.3);
      doc.rect(margin + 4, y - 3, 3.5, 3.5);

      if (chk.completed) {
        doc.setFillColor(16, 185, 129);
        doc.rect(margin + 4.5, y - 2.5, 2.5, 2.5, 'F');
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(chk.text, margin + 14, y);

      y += 6;
    });
  }

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(156, 163, 175);
    doc.text(
      isFr
        ? `GateReady Compagnon de voyage  •  Page ${i} sur ${pageCount}`
        : `Gate Ready Travel Companion  •  Page ${i} of ${pageCount}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  doc.save(buildSafePdfFilename(trip, activeLang));
}
