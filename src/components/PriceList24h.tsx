import React, {useMemo, useState} from 'react';
import {Minus, TrendingDown, TrendingUp} from 'lucide-react';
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

function getTierMeta(tier: PriceTier) {
  switch (tier) {
    case 'cheap':
      return {
        color: 'var(--md-success)',
        bg: 'var(--md-success-container)',
        fg: 'var(--md-on-success-container)',
        Icon: TrendingDown,
      };
    case 'medium':
      return {
        color: 'var(--md-warning)',
        bg: 'var(--md-warning-container)',
        fg: 'var(--md-on-warning-container)',
        Icon: Minus,
      };
    case 'expensive':
      return {
        color: 'var(--md-error)',
        bg: 'var(--md-error-container)',
        fg: 'var(--md-on-error-container)',
        Icon: TrendingUp,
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
      className="rounded-[24px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] overflow-hidden"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--md-outline-variant)]/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2
            id="listado-24h-heading"
            className="text-base font-semibold tracking-tight text-[var(--md-on-surface)]"
          >
            Tarifas por hora
          </h2>
          <p className="mt-0.5 text-xs text-[var(--md-on-surface-variant)]">
            24 tramos PVPC oficiales en €/kWh · {data.label}
          </p>
        </div>

        <div
          role="group"
          aria-label="Ordenar franjas horarias"
          className="inline-flex rounded-full border border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container-high)] p-1"
        >
          <button
            type="button"
            onClick={() => setSortOrder('chronological')}
            className={`md-transition min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
              sortOrder === 'chronological'
                ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            00h–23h
          </button>
          <button
            type="button"
            onClick={() => setSortOrder('cheapest')}
            className={`md-transition min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
              sortOrder === 'cheapest'
                ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            Más baratas
          </button>
        </div>
      </div>

      <ul className="divide-y divide-[var(--md-outline-variant)]/30 bg-[var(--md-surface-container-lowest)] lg:max-h-[620px] lg:overflow-y-auto md-scrollbar">
        {sortedHours.map((slot) => {
          const isCurrent = dayMode === 'today' && slot.hour === currentHour;
          const isCheapest = slot.hour === data.stats.minHour.hour;
          const tierMeta = getTierMeta(slot.tier);
          const TierIcon = tierMeta.Icon;
          const diffPct =
            data.stats.averageKwh > 0
              ? ((slot.priceKwh - data.stats.averageKwh) / data.stats.averageKwh) * 100
              : 0;

          return (
            <li
              key={slot.hour}
              className={`md-transition flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6 min-h-[54px] ${
                isCurrent
                  ? 'bg-[var(--md-primary-container)]/35'
                  : 'hover:bg-[var(--md-surface-container-low)]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
                <TierIcon
                  width={15}
                  height={15}
                  className="h-[15px] w-[15px] shrink-0"
                  style={{color: tierMeta.color}}
                  aria-hidden="true"
                />
                <span className="font-mono-tabular text-sm font-semibold text-[var(--md-on-surface)] whitespace-nowrap">
                  {formatHourRange(slot.hour)}
                </span>
                <span className="text-xs font-medium" style={{color: tierMeta.color}}>
                  {getTierShortLabel(slot.tier)}
                </span>
                {isCurrent && (
                  <span className="rounded-full bg-[var(--md-primary)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--md-on-primary)]">
                    Ahora
                  </span>
                )}
                {isCheapest && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--md-success-container)',
                      color: 'var(--md-on-success-container)',
                    }}
                  >
                    Mínima
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-3 shrink-0 text-right">
                <span className="hidden sm:inline tabular-nums text-xs text-[var(--md-on-surface-variant)]">
                  {formatPercent(diffPct, true)}
                </span>
                <span className="tabular-nums text-sm sm:text-base font-bold text-[var(--md-on-surface)]">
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
