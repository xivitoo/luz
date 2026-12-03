import React, {useMemo, useState} from 'react';
import type {DailyPrices, DayMode, PriceTier} from '../types/electricity';
import {
  formatHourRange,
  formatKwhPrice,
  formatPercent,
  getTierShortLabel,
} from '../utils/formatters';

interface PriceList24hProps {
  data: DailyPrices;
  dayMode: DayMode;
  currentHour: number;
}

type SortOrder = 'chronological' | 'cheapest';

function getTierIndicator(tier: PriceTier) {
  switch (tier) {
    case 'cheap':
      return {
        dot: 'bg-emerald-600 dark:bg-emerald-400',
        text: 'text-emerald-700 dark:text-emerald-400',
      };
    case 'medium':
      return {
        dot: 'bg-amber-600 dark:bg-amber-400',
        text: 'text-amber-700 dark:text-amber-400',
      };
    case 'expensive':
      return {
        dot: 'bg-rose-600 dark:bg-rose-400',
        text: 'text-rose-700 dark:text-rose-400',
      };
  }
}

export const PriceList24h: React.FC<PriceList24hProps> = ({
  data,
  dayMode,
  currentHour,
}) => {
  const [sortOrder, setSortOrder] = useState<SortOrder>('chronological');

  const sortedHours = useMemo(() => {
    const copy = [...data.hours];
    if (sortOrder === 'cheapest') {
      return copy.sort((a, b) => a.priceKwh - b.priceKwh || a.hour - b.hour);
    }
    return copy.sort((a, b) => a.hour - b.hour);
  }, [data.hours, sortOrder]);

  return (
    <section
      aria-labelledby="listado-24h-heading"
      className="rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 overflow-hidden"
    >
      <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-neutral-800">
        <div>
          <h2
            id="listado-24h-heading"
            className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
          >
            Tarifas por hora
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            24 tramos PVPC oficiales en €/kWh para {data.label}.
          </p>
        </div>

        <div
          role="group"
          aria-label="Ordenar franjas horarias"
          className="inline-flex rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-950"
        >
          <button
            type="button"
            onClick={() => setSortOrder('chronological')}
            className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              sortOrder === 'chronological'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Cronológico 00h–23h
          </button>
          <button
            type="button"
            onClick={() => setSortOrder('cheapest')}
            className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              sortOrder === 'cheapest'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Más baratas primero
          </button>
        </div>
      </div>

      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {sortedHours.map((slot) => {
          const isCurrent = dayMode === 'today' && slot.hour === currentHour;
          const isCheapest = slot.hour === data.stats.minHour.hour;
          const tierColors = getTierIndicator(slot.tier);
          const diffPct =
            data.stats.averageKwh > 0
              ? ((slot.priceKwh - data.stats.averageKwh) / data.stats.averageKwh) * 100
              : 0;

          return (
            <li
              key={slot.hour}
              className={`flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6 min-h-[54px] transition-colors ${
                isCurrent
                  ? 'bg-neutral-100/90 dark:bg-neutral-800/70'
                  : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/35'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${tierColors.dot}`}
                  aria-hidden="true"
                />
                <span className="font-mono-tabular text-sm font-semibold text-neutral-950 dark:text-white whitespace-nowrap">
                  {formatHourRange(slot.hour)}
                </span>
                <span className={`text-xs font-medium ${tierColors.text}`}>
                  {getTierShortLabel(slot.tier)}
                </span>
                {isCurrent && (
                  <span className="rounded-md bg-neutral-900 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-white dark:text-neutral-950">
                    Ahora
                  </span>
                )}
                {isCheapest && (
                  <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Mínima
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-3 shrink-0 text-right">
                <span className="hidden sm:inline font-mono-tabular text-xs text-neutral-500 dark:text-neutral-400">
                  {formatPercent(diffPct, true)}
                </span>
                <span className="font-mono-tabular text-sm sm:text-base font-bold text-neutral-950 dark:text-white">
                  {formatKwhPrice(slot.priceKwh)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
