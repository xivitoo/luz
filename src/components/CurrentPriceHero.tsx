import React from 'react';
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

function getTierBadgeClasses(tier: PriceTier): string {
  switch (tier) {
    case 'cheap':
      return 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25';
    case 'medium':
      return 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25';
    case 'expensive':
      return 'text-rose-700 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25';
  }
}

function getTierAccentDot(tier: PriceTier): string {
  switch (tier) {
    case 'cheap':
      return 'bg-emerald-600 dark:bg-emerald-400';
    case 'medium':
      return 'bg-amber-600 dark:bg-amber-400';
    case 'expensive':
      return 'bg-rose-600 dark:bg-rose-400';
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

  const diffSignKwh =
    diffKwh > 0 ? '+' : diffKwh < 0 ? '−' : '';
  const diffAbsFormatted = formatEuroPrecise(Math.abs(diffKwh)).replace(' €', '');

  const isToday = dayMode === 'today';

  return (
    <section
      aria-labelledby="precio-actual-heading"
      className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden"
    >
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span id="precio-actual-heading" className="text-neutral-900 dark:text-neutral-100 font-semibold">
              {isToday ? 'Precio actual' : 'Mejor hora de mañana'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{data.label}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{formatReadableDate(data.date)}</span>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-xs font-semibold ${getTierBadgeClasses(
              activeHourObj.tier,
            )}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${getTierAccentDot(activeHourObj.tier)}`}
              aria-hidden="true"
            />
            {getTierLabel(activeHourObj.tier)}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-mono-tabular text-4xl sm:text-5xl font-bold tracking-tight text-neutral-950 dark:text-white">
              {formatKwhPrice(activeHourObj.priceKwh)}
            </div>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono-tabular font-semibold text-neutral-900 dark:text-neutral-100">
                {formatHourRange(activeHourObj.hour)}
              </span>
              <span aria-hidden="true" className="text-neutral-400">
                ·
              </span>
              <span className="font-mono-tabular">
                {formatPercent(diffPct, true)} ({diffSignKwh}
                {diffAbsFormatted} €/kWh) frente a la media del día
              </span>
            </p>
          </div>

          <div className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
            {activeHourObj.priceMwh.toLocaleString('es-ES', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            €/MWh
          </div>
        </div>
      </div>

      {/* 4-column KPI strip separated by hairline borders */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-neutral-200 dark:border-neutral-800 divide-y lg:divide-y-0 divide-x divide-neutral-200 dark:divide-neutral-800">
        <div className="p-4 sm:px-6 sm:py-5">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Hora más barata
          </div>
          <div className="mt-1.5 font-mono-tabular text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            {formatKwhPrice(data.stats.minHour.priceKwh)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-neutral-600 dark:text-neutral-400">
            {formatHourRange(data.stats.minHour.hour)}
          </div>
        </div>

        <div className="p-4 sm:px-6 sm:py-5">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Hora más cara
          </div>
          <div className="mt-1.5 font-mono-tabular text-lg font-semibold text-rose-700 dark:text-rose-400">
            {formatKwhPrice(data.stats.maxHour.priceKwh)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-neutral-600 dark:text-neutral-400">
            {formatHourRange(data.stats.maxHour.hour)}
          </div>
        </div>

        <div className="p-4 sm:px-6 sm:py-5">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Media del día
          </div>
          <div className="mt-1.5 font-mono-tabular text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            {formatKwhPrice(data.stats.averageKwh)}
          </div>
          <div className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
            24 franjas horarias
          </div>
        </div>

        <div className="p-4 sm:px-6 sm:py-5">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {isToday ? 'Próxima más económica' : 'Tramo mínimo'}
          </div>
          {isToday && data.stats.nextCheapestHour ? (
            <>
              <div className="mt-1.5 font-mono-tabular text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                {formatKwhPrice(data.stats.nextCheapestHour.priceKwh)}
              </div>
              <div className="mt-0.5 font-mono-tabular text-xs text-neutral-600 dark:text-neutral-400">
                {formatHourRange(data.stats.nextCheapestHour.hour)}
              </div>
            </>
          ) : (
            <>
              <div className="mt-1.5 font-mono-tabular text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {isToday ? 'Última hora del día' : formatKwhPrice(data.stats.minHour.priceKwh)}
              </div>
              <div className="mt-0.5 font-mono-tabular text-xs text-neutral-600 dark:text-neutral-400">
                {isToday
                  ? 'Consulta Mañana desde 20:15'
                  : formatHourRange(data.stats.minHour.hour)}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
