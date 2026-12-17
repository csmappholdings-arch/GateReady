import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Plane, Train, Ship, Bus, MapPin, Search, Check, Globe } from 'lucide-react';
import { AirportCity, searchAirportsAndCities, findAirportByCode } from '../data/airportsData';
import { TransitHub, searchTransitHubs, formatTransitLocationLabel, formatLocalizedLocation } from '../data/transitStationsData';
import { TravelType } from '../types/travel';
import { useLanguage } from '../i18n/LanguageContext';
import { COUNTRY_NAME_FR } from '../i18n/appFr';
import { COUNTRY_NAME_ZH } from '../i18n/appZh';

export interface LocationSearchResult {
  title: string;
  subtitle: string;
  country: string;
  flag: string;
  code?: string;
  formattedValue: string;
}

interface UniversalLocationSearchInputProps {
  id?: string;
  label: string;
  placeholder?: string;
  value: string;
  countryValue?: string;
  onChange: (value: string, country?: string) => void;
  required?: boolean;
  autoFocus?: boolean;
  iconType?: 'origin' | 'destination';
  travelType?: TravelType;
  className?: string;
  inputClassName?: string;
  hideLabel?: boolean;
  onSelectionChange?: (isSelected: boolean) => void;
}

export const UniversalLocationSearchInput: React.FC<UniversalLocationSearchInputProps> = ({
  id,
  label,
  placeholder,
  value,
  countryValue,
  onChange,
  required = false,
  autoFocus = false,
  iconType = 'destination',
  travelType = 'PLANE',
  className = '',
  inputClassName = '',
  hideLabel = false,
  onSelectionChange
}) => {
  const { lang, isFr, isZh, pick } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(() => (isFr || isZh ? formatLocalizedLocation(value, lang) : value));
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync internal query if value prop changes externally
  useEffect(() => {
    setQuery(isFr || isZh ? formatLocalizedLocation(value, lang) : value);
  }, [value, isFr, isZh, lang]);

  // Compute live search suggestions based on travelType
  const suggestions: LocationSearchResult[] = useMemo(() => {
    if (!isOpen) return [];
    const safeQuery = (query || '').trim();

    if (travelType === 'PLANE') {
      const results = safeQuery.length === 0 
        ? searchAirportsAndCities('', 7)
        : searchAirportsAndCities(safeQuery, 8);

      return results.map((a) => ({
        title: formatLocalizedLocation(a.city, lang),
        subtitle: formatLocalizedLocation(a.airportName, lang),
        country: a.country,
        flag: a.flag,
        code: a.code,
        formattedValue: formatLocalizedLocation(`${a.city} (${a.code})`, lang)
      }));
    }

    if (travelType === 'TRAIN') {
      const results = searchTransitHubs('TRAIN', query, 8);
      return results.map((t) => ({
        title: formatLocalizedLocation(t.name, lang),
        subtitle: formatLocalizedLocation(`${t.city}, ${t.region ? t.region + ', ' : ''}${t.country}`, lang),
        country: t.country,
        flag: t.flag,
        code: t.code,
        formattedValue: formatLocalizedLocation(formatTransitLocationLabel(t.name, t.city), lang)
      }));
    }

    if (travelType === 'CRUISE') {
      const results = searchTransitHubs('PORT', query, 8);
      return results.map((p) => ({
        title: formatLocalizedLocation(p.name, lang),
        subtitle: formatLocalizedLocation(`${p.city}, ${p.country}`, lang),
        country: p.country,
        flag: p.flag,
        code: p.code,
        formattedValue: formatLocalizedLocation(formatTransitLocationLabel(p.name, p.city), lang)
      }));
    }

    if (travelType === 'BUS') {
      const results = searchTransitHubs('BUS', query, 8);
      return results.map((b) => ({
        title: formatLocalizedLocation(b.name, lang),
        subtitle: formatLocalizedLocation(`${b.city}, ${b.country}`, lang),
        country: b.country,
        flag: b.flag,
        code: b.code,
        formattedValue: formatLocalizedLocation(formatTransitLocationLabel(b.name, b.city), lang)
      }));
    }

    // CAR / ROAD TRIP: Search airports/cities database for major destinations & cities
    const results = safeQuery.length === 0
      ? searchAirportsAndCities('', 7)
      : searchAirportsAndCities(safeQuery, 8);

    return results.map((a) => ({
      title: formatLocalizedLocation(a.city, lang),
      subtitle: formatLocalizedLocation(`${a.city}, ${a.country}`, lang),
      country: a.country,
      flag: a.flag,
      formattedValue: formatLocalizedLocation(`${a.city}, ${a.country}`, lang)
    }));
  }, [query, isOpen, travelType, lang]);

  // Dynamic placeholder based on travel mode
  const dynamicPlaceholder = useMemo(() => {
    if (placeholder) return placeholder;
    if (isZh) {
      switch (travelType) {
        case 'TRAIN':
          return iconType === 'origin'
            ? '例如：蒙特利尔中央车站、多伦多联合车站、北京南站'
            : '例如：巴黎北站、东京站、上海虹桥';
        case 'CRUISE':
          return iconType === 'origin'
            ? '例如：迈阿密港、温哥华港、巴塞罗那港'
            : '例如：拿骚、科苏梅尔、圣马丁、奇维塔韦基亚';
        case 'BUS':
          return iconType === 'origin'
            ? '例如：蒙特利尔长途车站、纽约港务局车站'
            : '例如：伦敦维多利亚长途站、波士顿南站';
        case 'CAR':
          return iconType === 'origin'
            ? '例如：多伦多、蒙特利尔、洛杉矶'
            : '例如：班夫、大峡谷、迈阿密海滩';
        default:
          return iconType === 'origin'
            ? '输入城市、国家/地区或代码（如 PVG、YVR、YUL、PEK）...'
            : '输入城市、国家/地区或代码（如 LHR、东京、巴黎）...';
      }
    }
    if (isFr) {
      switch (travelType) {
        case 'TRAIN':
          return iconType === 'origin'
            ? 'ex. Gare Centrale Montréal, Gare Union Toronto, Penn Station NYC'
            : 'ex. Gare du Nord Paris, Gare de Québec, Tokyo Station';
        case 'CRUISE':
          return iconType === 'origin'
            ? 'ex. Port de Québec, PortMiami, Port de Barcelone'
            : 'ex. Nassau, Cozumel, Saint-Martin, Civitavecchia';
        case 'BUS':
          return iconType === 'origin'
            ? 'ex. Gare d’autocars de Montréal, Port Authority NYC'
            : 'ex. Victoria Coach Londres, South Station Boston';
        case 'CAR':
          return iconType === 'origin'
            ? 'ex. Montréal, Toronto, Québec'
            : 'ex. Banff, Charlevoix, Miami Beach';
        default:
          return iconType === 'origin'
            ? 'Ville, pays ou code (ex. YUL, YYZ, YTZ, CDG)...'
            : 'Ville, pays ou code (ex. LHR, Tokyo, Paris)...';
      }
    }
    switch (travelType) {
      case 'TRAIN':
        return iconType === 'origin'
          ? 'e.g. Union Station Toronto, Penn Station NYC, King\'s Cross'
          : 'e.g. Gare du Nord Paris, Montreal Central, Tokyo Station';
      case 'CRUISE':
        return iconType === 'origin'
          ? 'e.g. PortMiami, Port Everglades, Port of Barcelona'
          : 'e.g. Nassau, Cozumel, St. Maarten, Civitavecchia';
      case 'BUS':
        return iconType === 'origin'
          ? 'e.g. Port Authority NYC, Union Station Bus Toronto'
          : 'e.g. Victoria Coach London, South Station Boston';
      case 'CAR':
        return iconType === 'origin'
          ? 'e.g. Chicago, Toronto, Los Angeles'
          : 'e.g. Grand Canyon, Banff, Miami Beach';
      default:
        return iconType === 'origin'
          ? 'Type city, country or code (e.g. JFK, Toronto YTZ, London)...'
          : 'Type city, country or code (e.g. LHR, Tokyo, Paris)...';
    }
  }, [placeholder, travelType, iconType, isFr, isZh]);

  // Dynamic mode icon
  const getTravelModeIcon = () => {
    switch (travelType) {
      case 'TRAIN':
        return <Train className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />;
      case 'CRUISE':
        return <Ship className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />;
      case 'BUS':
        return <Bus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'CAR':
        return <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      default:
        return <Plane className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />;
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setQuery(newVal);
    setIsOpen(true);
    setSelectedIndex(-1);
    onSelectionChange?.(false);
    onChange(newVal, countryValue);
  };

  const handleBlur = () => {
    if (travelType !== 'PLANE') return;
    const trimmed = query.trim();
    if (/^[A-Z]{3}$/.test(trimmed)) {
      const matched = findAirportByCode(trimmed);
      if (matched) {
        const formattedValue = formatLocalizedLocation(`${matched.city} (${matched.code})`, lang);
        setQuery(formattedValue);
        setIsOpen(false);
        onSelectionChange?.(true);
        onChange(formattedValue, matched.country);
      }
    }
  };

  const handleSelect = (item: LocationSearchResult) => {
    setQuery(item.formattedValue);
    setIsOpen(false);
    onSelectionChange?.(true);
    onChange(item.formattedValue, item.country);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'ArrowDown') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelect(suggestions[selectedIndex]);
      } else if (suggestions.length > 0) {
        handleSelect(suggestions[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const dropdownHeaderLabel = useMemo(() => {
    if (isZh) {
      switch (travelType) {
        case 'TRAIN': return '匹配的火车站与高铁枢纽';
        case 'CRUISE': return '匹配的邮轮港口与海运码头';
        case 'BUS': return '匹配的长途客运站与汽车总站';
        case 'CAR': return '匹配的城市与自驾目的地';
        default: return '匹配的机场、区域枢纽与城市';
      }
    }
    if (isFr) {
      switch (travelType) {
        case 'TRAIN': return 'Gares ferroviaires et liaisons TGV';
        case 'CRUISE': return 'Ports de croisière et terminaux maritimes';
        case 'BUS': return 'Terminus d’autobus et gares routières';
        case 'CAR': return 'Villes et destinations routières';
        default: return 'Aéroports, plaques tournantes régionales et villes';
      }
    }
    switch (travelType) {
      case 'TRAIN': return 'Matching Train Stations & High-Speed Hubs';
      case 'CRUISE': return 'Matching Cruise Ports & Ocean Terminals';
      case 'BUS': return 'Matching Coach & Bus Terminals';
      case 'CAR': return 'Matching Cities & Travel Destinations';
      default: return 'Matching Airports, Regional Hubs & Cities';
    }
  }, [travelType, isFr, isZh]);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {!hideLabel && (
        <label
          htmlFor={id}
          className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5"
        >
          {getTravelModeIcon()}
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative">
        {(() => {
          const hasCustomSurface = /\bbg-(slate|purple|indigo|zinc|neutral|black)\b/.test(inputClassName);
          const defaultSurfaceClasses = hasCustomSurface
            ? ''
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400';
          return (
            <input
              id={id}
              type="text"
              value={query}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsOpen(true)}
              onBlur={handleBlur}
              placeholder={dynamicPlaceholder}
              required={required}
              autoFocus={autoFocus}
              className={`w-full h-10 pl-3.5 pr-8 text-xs rounded-xl border ${defaultSurfaceClasses} focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors ${inputClassName}`}
              autoComplete="off"
            />
          );
        })()}

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Search className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Floating Dropdown Suggestions Menu */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in duration-100">
          <div className="px-3 py-1.5 bg-purple-50/80 dark:bg-purple-950/50 text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3 h-3 text-purple-600" />
              <span>{dropdownHeaderLabel}</span>
            </span>
            <span className="text-slate-400 font-normal">
              {pick('Use arrows or click', 'Flèches ou cliquer', '方向键选择或点击')}
            </span>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800/60">
            {suggestions.map((item, idx) => {
              const normQuery = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
              const normTitle = item.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
              const isSelected = selectedIndex === idx || 
                (item.code && normQuery.includes(item.code.toLowerCase())) || 
                normQuery.includes(normTitle);

              return (
                <button
                  key={`${item.code || ''}-${item.title}-${idx}`}
                  type="button"
                  onMouseDown={(e) => {
                    // Prevent input blur before click registers
                    e.preventDefault();
                    handleSelect(item);
                  }}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer group ${
                    selectedIndex === idx
                      ? 'bg-purple-100/70 dark:bg-purple-950/70'
                      : 'hover:bg-purple-50 dark:hover:bg-purple-950/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.code ? (
                      <span className="w-11 h-7 rounded-lg bg-purple-100 dark:bg-purple-950/80 text-purple-900 dark:text-purple-200 font-black text-xs flex items-center justify-center shrink-0 border border-purple-200/80 dark:border-purple-900">
                        {item.code}
                      </span>
                    ) : (
                      <div className="w-8 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-500">
                        {getTravelModeIcon()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-purple-700 dark:group-hover:text-purple-300">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 text-right">
                    <span className="text-sm">{item.flag}</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isZh ? (COUNTRY_NAME_ZH[item.country] || item.country) : isFr ? (COUNTRY_NAME_FR[item.country] || item.country) : item.country}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-emerald-500 ml-1 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
