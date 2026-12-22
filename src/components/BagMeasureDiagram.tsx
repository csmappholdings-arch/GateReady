import React from 'react';
import { AlertTriangle, Ruler, Scale } from 'lucide-react';
import { CheckerBagType, DimensionUnit, WeightUnit } from '../utils/oneBagChecker';
import { AppLang } from '../i18n/config';

interface BagMeasureDiagramProps {
  bagType: CheckerBagType;
  dimensionUnit: DimensionUnit;
  weightUnit: WeightUnit;
  lang: AppLang;
}

export const BagMeasureDiagram: React.FC<BagMeasureDiagramProps> = ({
  bagType,
  dimensionUnit,
  weightUnit,
  lang
}) => {
  const isFr = lang === 'fr-CA';
  const isZh = lang === 'zh-Hans';
  const dimLabel = dimensionUnit === 'CM' ? 'cm' : 'in';
  const wtLabel = weightUnit === 'KG' ? 'kg' : 'lb';

  const heading = isZh
    ? '如何准确测量行李尺寸'
    : isFr
      ? 'Comment mesurer votre bagage'
      : 'How to measure your bag';

  const warningText = isZh
    ? '航空公司量框时均包含轮子、顶部/侧边把手与鼓出的外袋。请按装满后的实际状态称重，勿以空箱重量填写。'
    : isFr
      ? 'Les compagnies aériennes mesurent les roues, les poignées et les poches pleines. Pesez le bagage rempli, pas à vide.'
      : 'Airlines measure including wheels, handles, and bulging pockets. Weigh the bag packed, not empty.';

  const steps =
    bagType === 'PERSONAL'
      ? isZh
        ? [
            `高度（L，${dimLabel}）：从包底量至顶部提手顶端`,
            `宽度（W，${dimLabel}）：从左侧量至右侧，含鼓出侧袋`,
            `厚度（H，${dimLabel}）：按装满后最鼓处的前后厚度测量；称量装满后总重（${wtLabel}）`
          ]
        : isFr
          ? [
              `Hauteur (L, ${dimLabel}) : de la base jusqu’au sommet de la poignée`,
              `Largeur (W, ${dimLabel}) : d’un côté à l’autre, poches latérales incluses`,
              `Profondeur (H, ${dimLabel}) : à l’endroit le plus plein; pesez rempli (${wtLabel})`
            ]
          : [
              `Height (L, ${dimLabel}): bottom of bag to top of carry handle`,
              `Width (W, ${dimLabel}): widest side-to-side, including side pockets`,
              `Depth (H, ${dimLabel}): front-to-back at fullest point; weigh packed (${wtLabel})`
            ]
      : isZh
        ? [
            `高度（L，${dimLabel}）：从轮子底端量至顶部提手顶端`,
            `宽度（W，${dimLabel}）：包含侧边提手、支脚及外袋的最宽处`,
            `厚度（H，${dimLabel}）：按装满后最鼓处的前后厚度测量；称量装满后总重（${wtLabel}）`
          ]
        : isFr
          ? [
              `Hauteur (L, ${dimLabel}) : du bas des roues jusqu’à la poignée supérieure`,
              `Largeur (W, ${dimLabel}) : incluant les poignées latérales et poches`,
              `Profondeur (H, ${dimLabel}) : au point le plus bombé; pesez rempli (${wtLabel})`
            ]
          : [
              `Height (L, ${dimLabel}): floor to top of handle, wheels included`,
              `Width (W, ${dimLabel}): widest span including side handles & pockets`,
              `Depth (H, ${dimLabel}): front-to-back at fullest point; weigh packed (${wtLabel})`
            ];

  const svgLabelH = isZh ? `高 (L) ${dimLabel}` : isFr ? `Haut. ${dimLabel}` : `Height (${dimLabel})`;
  const svgLabelW = isZh ? `宽 (W) ${dimLabel}` : isFr ? `Larg. ${dimLabel}` : `Width (${dimLabel})`;
  const svgLabelD = isZh ? `厚 (H) ${dimLabel}` : isFr ? `Prof. ${dimLabel}` : `Depth (${dimLabel})`;

  return (
    <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
          <Ruler className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <span>{heading}</span>
        </div>
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
          {dimLabel} · {wtLabel}
        </span>
      </div>

      {/* Labelled inline SVG diagram */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 rounded-xl p-3 flex items-center justify-center">
        {bagType === 'PERSONAL' ? (
          <svg
            viewBox="0 0 280 180"
            className="w-full max-w-[260px] h-auto"
            role="img"
            aria-label={heading}
          >
            {/* Top handle */}
            <path d="M116 32 C116 18, 144 18, 144 32" fill="none" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="5" strokeLinecap="round" />
            {/* Backpack main body */}
            <rect x="86" y="34" width="88" height="106" rx="18" className="fill-purple-100 dark:fill-purple-950/70 stroke-purple-700 dark:stroke-purple-400" strokeWidth="2.5" />
            {/* Side pocket bulge */}
            <path d="M174 88 C184 88, 184 128, 174 128" className="fill-purple-200/80 dark:fill-purple-900/60 stroke-purple-700 dark:stroke-purple-400" strokeWidth="2" />
            {/* Front pocket */}
            <rect x="98" y="82" width="64" height="44" rx="10" className="fill-white dark:fill-slate-800 stroke-purple-600 dark:stroke-purple-400" strokeWidth="1.8" />
            <line x1="104" y1="94" x2="156" y2="94" className="stroke-purple-400 dark:stroke-purple-500" strokeWidth="2" strokeLinecap="round" />
            {/* 3D depth edge */}
            <path d="M174 44 L196 54 L196 130 L174 140" className="fill-purple-200 dark:fill-purple-900/80 stroke-purple-700 dark:stroke-purple-400" strokeWidth="2" strokeLinejoin="round" />

            {/* Height (L) arrow */}
            <line x1="60" y1="20" x2="60" y2="140" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2" />
            <polygon points="60,18 55,26 65,26" className="fill-purple-600 dark:fill-purple-400" />
            <polygon points="60,142 55,134 65,134" className="fill-purple-600 dark:fill-purple-400" />
            <line x1="54" y1="20" x2="112" y2="20" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="54" y1="140" x2="86" y2="140" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="1" strokeDasharray="3 3" />
            <text x="50" y="84" textAnchor="end" className="fill-purple-900 dark:fill-purple-200" fontSize="11" fontWeight="800">
              {svgLabelH}
            </text>

            {/* Width (W) arrow */}
            <line x1="86" y1="158" x2="182" y2="158" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2" />
            <polygon points="84,158 92,153 92,163" className="fill-purple-600 dark:fill-purple-400" />
            <polygon points="184,158 176,153 176,163" className="fill-purple-600 dark:fill-purple-400" />
            <text x="134" y="174" textAnchor="middle" className="fill-purple-900 dark:fill-purple-200" fontSize="11" fontWeight="800">
              {svgLabelW}
            </text>

            {/* Depth (H) arrow */}
            <line x1="206" y1="138" x2="226" y2="128" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2" />
            <polygon points="204,139 211,132 213,139" className="fill-purple-600 dark:fill-purple-400" />
            <polygon points="228,127 221,134 219,127" className="fill-purple-600 dark:fill-purple-400" />
            <text x="234" y="118" textAnchor="start" className="fill-purple-900 dark:fill-purple-200" fontSize="10.5" fontWeight="800">
              {svgLabelD}
            </text>
          </svg>
        ) : (
          <svg
            viewBox="0 0 290 190"
            className="w-full max-w-[268px] h-auto"
            role="img"
            aria-label={heading}
          >
            {/* Telescopic handle */}
            <rect x="115" y="14" width="38" height="22" rx="4" fill="none" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="3.5" />
            {/* Side handle bulge */}
            <rect x="180" y="76" width="8" height="32" rx="4" className="fill-slate-500 dark:fill-slate-400" />
            {/* Suitcase body */}
            <rect
              x={bagType === 'CHECKED' ? '82' : '90'}
              y="36"
              width={bagType === 'CHECKED' ? '98' : '84'}
              height="108"
              rx="10"
              className="fill-purple-100 dark:fill-purple-950/70 stroke-purple-700 dark:stroke-purple-400"
              strokeWidth="2.5"
            />
            {/* Ribs */}
            <line x1={bagType === 'CHECKED' ? '106' : '112'} y1="48" x2={bagType === 'CHECKED' ? '106' : '112'} y2="132" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="2" strokeLinecap="round" />
            <line x1={bagType === 'CHECKED' ? '131' : '132'} y1="48" x2={bagType === 'CHECKED' ? '131' : '132'} y2="132" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="2" strokeLinecap="round" />
            <line x1={bagType === 'CHECKED' ? '156' : '152'} y1="48" x2={bagType === 'CHECKED' ? '156' : '152'} y2="132" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="2" strokeLinecap="round" />
            {/* 3D depth panel */}
            <path
              d={
                bagType === 'CHECKED'
                  ? 'M180 38 L210 52 L210 132 L180 144 Z'
                  : 'M174 38 L198 50 L198 134 L174 144 Z'
              }
              className="fill-purple-200 dark:fill-purple-900/80 stroke-purple-700 dark:stroke-purple-400"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Wheels */}
            <circle cx={bagType === 'CHECKED' ? '98' : '106'} cy="151" r="7" className="fill-slate-700 dark:fill-slate-400" />
            <circle cx={bagType === 'CHECKED' ? '164' : '158'} cy="151" r="7" className="fill-slate-700 dark:fill-slate-400" />
            <circle cx={bagType === 'CHECKED' ? '196' : '188'} cy="143" r="6" className="fill-slate-600 dark:fill-slate-500" />

            {/* Height (L) incl. wheels & handle */}
            <line x1="60" y1="14" x2="60" y2="158" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2" />
            <polygon points="60,12 55,20 65,20" className="fill-purple-600 dark:fill-purple-400" />
            <polygon points="60,160 55,152 65,152" className="fill-purple-600 dark:fill-purple-400" />
            <line x1="54" y1="14" x2="112" y2="14" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="54" y1="158" x2="96" y2="158" className="stroke-purple-300 dark:stroke-purple-600" strokeWidth="1" strokeDasharray="3 3" />
            <text x="50" y="90" textAnchor="end" className="fill-purple-900 dark:fill-purple-200" fontSize="10.5" fontWeight="800">
              {svgLabelH}
            </text>

            {/* Width (W) incl. side handle */}
            <line x1={bagType === 'CHECKED' ? '82' : '90'} y1="170" x2="188" y2="170" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2" />
            <polygon points={bagType === 'CHECKED' ? '80,170 88,165 88,175' : '88,170 96,165 96,175'} className="fill-purple-600 dark:fill-purple-400" />
            <polygon points="190,170 182,165 182,175" className="fill-purple-600 dark:fill-purple-400" />
            <text x="136" y="185" textAnchor="middle" className="fill-purple-900 dark:fill-purple-200" fontSize="10.5" fontWeight="800">
              {svgLabelW}
            </text>

            {/* Depth (H) */}
            <line x1="214" y1="144" x2="234" y2="134" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2" />
            <polygon points="212,145 219,138 221,145" className="fill-purple-600 dark:fill-purple-400" />
            <polygon points="236,133 229,140 227,133" className="fill-purple-600 dark:fill-purple-400" />
            <text x="234" y="122" textAnchor="middle" className="fill-purple-900 dark:fill-purple-200" fontSize="10.5" fontWeight="800">
              {svgLabelD}
            </text>
          </svg>
        )}
      </div>

      {/* 3-step instructions */}
      <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed list-decimal list-inside">
        {steps.map((s, idx) => (
          <li key={idx}>{s}</li>
        ))}
      </ol>

      {/* Explicit wheels & handles + packed weight warning */}
      <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2.5 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-100">
        <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="leading-snug flex flex-col gap-1">
          <span>{warningText}</span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-900 dark:text-amber-200">
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isZh
                ? `请以实际装满后的总重（${wtLabel}）输入，空箱皮重仅作净重参考`
                : isFr
                  ? `Saisissez le poids total rempli (${wtLabel}); la tare sert de repère net`
                  : `Enter total packed weight (${wtLabel}); tare weight is for your net packing limit`}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};
