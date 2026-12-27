import React from 'react';
import {Minus, TrendingDown, TrendingUp} from 'lucide-react';
import type {DailyPrices, DayMode, PriceTier} from '../types/electricity';
import {
  formatEuroPrecise,
  formatHourRange,
  formatKwhPrice,
  formatPercent,
  formatReadableDate,
  getTierLabel,
} from '../utils/formatters';

interface CurrentPriceHeroProps {
  data: DailyPrices;
  dayMode: DayMode;
  currentHour: number;
}

function getTierStyles(tier: PriceTier) {
  switch (tier) {
    case 'cheap':
      return {
        container:
          'bg-[var(--md-success-container)] text-[var(--md-on-success-container)]',
        text: 'text-[var(--md-success)]',
        Icon: TrendingDown,
      };
    case 'medium':
      return {
        container:
          'bg-[var(--md-warning-container)] text-[var(--md-on-warning-container)]',
        text: 'text-[var(--md-warning)]',
        Icon: Minus,
      };
    case 'expensive':
      return {
        container:
          'bg-[var(--md-error-container)] text-[var(--md-on-error-container)]',
        text: 'text-[var(--md-error)]',
        Icon: TrendingUp,
      };
  }
}

export const CurrentPriceHero: React.FC<CurrentPriceHeroProps> = ({
  data,
  dayMode,
  currentHour,
}) => {
  const activeHourObj =
    dayMode === 'today'
      ? data.hours.find((h) => h.hour === currentHour) || data.hours[0]
      : data.stats.minHour;

  const diffKwh = activeHourObj.priceKwh - data.stats.averageKwh;
  const diffPct =
    data.stats.averageKwh > 0 ? (diffKwh / data.stats.averageKwh) * 100 : 0;

  const diffSignKwh = diffKwh > 0 ? '+' : diffKwh < 0 ? '−' : '';
  const diffAbsFormatted = formatEuroPrecise(Math.abs(diffKwh)).replace(' €', '');

  const isToday = dayMode === 'today';
  const tierMeta = getTierStyles(activeHourObj.tier);
  const TierIcon = tierMeta.Icon;

  return (
    <section
      aria-labelledby="precio-actual-heading"
      className="rounded-[28px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] overflow-hidden"
    >
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--md-on-surface-variant)]">
            <span
              id="precio-actual-heading"
              className="text-[var(--md-secondary)] font-semibold"
            >
              {isToday ? 'Precio actual' : 'Mejor hora de mañana'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{data.label}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{formatReadableDate(data.date)}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${tierMeta.container}`}
          >
            <TierIcon width={14} height={14} className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {getTierLabel(activeHourObj.tier)}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="tabular-nums text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.08] font-bold tracking-tight text-[var(--md-on-surface)]">
              {formatKwhPrice(activeHourObj.priceKwh)}
            </div>
            <p className="mt-2.5 text-sm text-[var(--md-on-surface-variant)] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono-tabular font-semibold text-[var(--md-on-surface)]">
                {formatHourRange(activeHourObj.hour)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatPercent(diffPct, true)} ({diffSignKwh}
                {diffAbsFormatted} €/kWh) frente a la media del día
              </span>
            </p>
          </div>

          <div className="font-mono-tabular text-xs font-medium text-[var(--md-on-surface-variant)]">
            {activeHourObj.priceMwh.toLocaleString('es-ES', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            €/MWh
          </div>
        </div>
      </div>

      {/* 4-column tonal KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 pt-0 sm:gap-3 sm:p-4 sm:pt-0">
        <div className="rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/35 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-on-surface-variant)]">
            <TrendingDown
              width={14}
              height={14}
              className="h-3.5 w-3.5 shrink-0 text-[var(--md-success)]"
              aria-hidden="true"
            />
            <span>Más barata</span>
          </div>
          <div className="mt-1.5 tabular-nums text-lg font-bold text-[var(--md-success)]">
            {formatKwhPrice(data.stats.minHour.priceKwh)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-[var(--md-on-surface-variant)]">
            {formatHourRange(data.stats.minHour.hour)}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/35 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-on-surface-variant)]">
            <TrendingUp
              width={14}
              height={14}
              className="h-3.5 w-3.5 shrink-0 text-[var(--md-error)]"
              aria-hidden="true"
            />
            <span>Más cara</span>
          </div>
          <div className="mt-1.5 tabular-nums text-lg font-bold text-[var(--md-error)]">
            {formatKwhPrice(data.stats.maxHour.priceKwh)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-[var(--md-on-surface-variant)]">
            {formatHourRange(data.stats.maxHour.hour)}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/35 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-on-surface-variant)]">
            <Minus
              width={14}
              height={14}
              className="h-3.5 w-3.5 shrink-0 text-[var(--md-secondary)]"
              aria-hidden="true"
            />
            <span>Media del día</span>
          </div>
          <div className="mt-1.5 tabular-nums text-lg font-bold text-[var(--md-on-surface)]">
            {formatKwhPrice(data.stats.averageKwh)}
          </div>
          <div className="mt-0.5 text-xs text-[var(--md-on-surface-variant)]">
            24 franjas horarias
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--md-secondary-container)]/55 border border-[var(--md-outline-variant)]/35 p-4">
          <div className="text-xs font-medium text-[var(--md-on-secondary-container)]">
            {isToday ? 'Próxima económica' : 'Tramo mínimo'}
          </div>
          {isToday && data.stats.nextCheapestHour ? (
            <>
              <div className="mt-1.5 tabular-nums text-lg font-bold text-[var(--md-success)]">
                {formatKwhPrice(data.stats.nextCheapestHour.priceKwh)}
              </div>
              <div className="mt-0.5 font-mono-tabular text-xs text-[var(--md-on-surface-variant)]">
                {formatHourRange(data.stats.nextCheapestHour.hour)}
              </div>
            </>
          ) : (
            <>
              <div className="mt-1.5 tabular-nums text-lg font-bold text-[var(--md-on-surface)]">
                {isToday ? 'Última hora' : formatKwhPrice(data.stats.minHour.priceKwh)}
              </div>
              <div className="mt-0.5 font-mono-tabular text-xs text-[var(--md-on-surface-variant)]">
                {isToday
                  ? 'Mañana desde 20:15'
                  : formatHourRange(data.stats.minHour.hour)}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
