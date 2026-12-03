import React, {useMemo, useState} from 'react';
import type {DailyPrices, DayMode, HourlyPrice, PriceTier} from '../types/electricity';
import {
  formatHourRange,
  formatHourShort,
  formatKwhPrice,
  formatPercent,
  getTierLabel,
} from '../utils/formatters';

interface PriceChart24hProps {
  data: DailyPrices;
  dayMode: DayMode;
  currentHour: number;
}

function getBarFillClass(tier: PriceTier, isSelected: boolean): string {
  if (isSelected) {
    switch (tier) {
      case 'cheap':
        return 'fill-emerald-500 dark:fill-emerald-400';
      case 'medium':
        return 'fill-amber-500 dark:fill-amber-400';
      case 'expensive':
        return 'fill-rose-500 dark:fill-rose-400';
    }
  }
  switch (tier) {
    case 'cheap':
      return 'fill-emerald-500/80 hover:fill-emerald-500 dark:fill-emerald-500/75 dark:hover:fill-emerald-400';
    case 'medium':
      return 'fill-amber-500/80 hover:fill-amber-500 dark:fill-amber-400/75 dark:hover:fill-amber-400';
    case 'expensive':
      return 'fill-rose-500/80 hover:fill-rose-500 dark:fill-rose-500/75 dark:hover:fill-rose-400';
  }
}

function getTierTextColor(tier: PriceTier): string {
  switch (tier) {
    case 'cheap':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'medium':
      return 'text-amber-700 dark:text-amber-400';
    case 'expensive':
      return 'text-rose-700 dark:text-rose-400';
  }
}

export const PriceChart24h: React.FC<PriceChart24hProps> = ({
  data,
  dayMode,
  currentHour,
}) => {
  const defaultSelected = useMemo(() => {
    if (dayMode === 'today') {
      return data.hours.find((h) => h.hour === currentHour) || data.hours[0];
    }
    return data.stats.minHour;
  }, [data, dayMode, currentHour]);

  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [pinnedHour, setPinnedHour] = useState<number | null>(null);

  const activeHourNumber = hoveredHour ?? pinnedHour ?? defaultSelected.hour;
  const activeHour: HourlyPrice =
    data.hours.find((h) => h.hour === activeHourNumber) || defaultSelected;

  const maxPrice = Math.max(...data.hours.map((h) => h.priceKwh), 0.001);
  const chartMax = maxPrice * 1.12;
  const avgRatio = data.stats.averageKwh / chartMax;

  const svgWidth = 720;
  const svgHeight = 230;
  const padTop = 18;
  const padBottom = 28;
  const padLeft = 8;
  const padRight = 8;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const slotWidth = plotWidth / Math.max(data.hours.length, 24);
  const barWidth = Math.max(12, slotWidth - 6);
  const avgY = padTop + plotHeight * (1 - avgRatio);

  const diffPct =
    data.stats.averageKwh > 0
      ? ((activeHour.priceKwh - data.stats.averageKwh) / data.stats.averageKwh) * 100
      : 0;

  return (
    <section
      aria-labelledby="grafico-24h-heading"
      className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="grafico-24h-heading"
            className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
          >
            Evolución horaria (00h – 23h)
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Toca o pasa el cursor sobre cualquier barra para inspeccionar su tarifa exacta.
          </p>
        </div>

        {/* Selected / hovered bar live readout */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs dark:border-neutral-800 dark:bg-neutral-950">
          <span className="font-mono-tabular font-semibold text-neutral-900 dark:text-neutral-100">
            {formatHourRange(activeHour.hour)}
          </span>
          <span className={`font-semibold ${getTierTextColor(activeHour.tier)}`}>
            {getTierLabel(activeHour.tier)}
          </span>
          <span className="font-mono-tabular font-bold text-neutral-950 dark:text-white">
            {formatKwhPrice(activeHour.priceKwh)}
          </span>
          <span className="font-mono-tabular text-neutral-500 dark:text-neutral-400">
            {formatPercent(diffPct, true)}
          </span>
        </div>
      </div>

      {/* SVG 24-hour Bar Chart */}
      <div className="mt-5 w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-56 w-full select-none"
          role="img"
          aria-label={`Gráfico horario del precio de la luz PVPC para ${data.label}`}
          onMouseLeave={() => setHoveredHour(null)}
        >
          {/* Baseline */}
          <line
            x1={padLeft}
            y1={padTop + plotHeight}
            x2={svgWidth - padRight}
            y2={padTop + plotHeight}
            className="stroke-neutral-200 dark:stroke-neutral-800"
            strokeWidth="1"
          />

          {/* Daily Average Dashed Line */}
          <line
            x1={padLeft}
            y1={avgY}
            x2={svgWidth - padRight}
            y2={avgY}
            className="stroke-neutral-500 dark:stroke-neutral-400"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <text
            x={svgWidth - padRight - 2}
            y={Math.max(12, avgY - 6)}
            textAnchor="end"
            className="fill-neutral-600 dark:fill-neutral-400 font-mono-tabular text-[10px]"
          >
            Media {formatKwhPrice(data.stats.averageKwh)}
          </text>

          {/* 24 Hourly Bars */}
          {data.hours.map((item, idx) => {
            const ratio = Math.max(0.05, item.priceKwh / chartMax);
            const barHeight = Math.max(6, ratio * plotHeight);
            const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
            const y = padTop + plotHeight - barHeight;
            const isCurrent = dayMode === 'today' && item.hour === currentHour;
            const isSelected = item.hour === activeHour.hour;

            return (
              <g
                key={item.hour}
                className="cursor-pointer focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${formatHourRange(item.hour)}: ${formatKwhPrice(item.priceKwh)}, ${getTierLabel(item.tier)}`}
                onMouseEnter={() => setHoveredHour(item.hour)}
                onFocus={() => setHoveredHour(item.hour)}
                onClick={() => setPinnedHour(item.hour)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPinnedHour(item.hour);
                  }
                }}
              >
                {/* Invisible hit area >= 28px SVG units */}
                <rect
                  x={padLeft + idx * slotWidth}
                  y={padTop}
                  width={slotWidth}
                  height={plotHeight + padBottom}
                  fill="transparent"
                />

                {/* Current hour highlight backdrop */}
                {isCurrent && (
                  <rect
                    x={x - 2}
                    y={padTop}
                    width={barWidth + 4}
                    height={plotHeight}
                    rx="4"
                    className="fill-neutral-900/5 dark:fill-white/10"
                  />
                )}

                {/* Main bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="4"
                  className={`transition-opacity duration-150 ${getBarFillClass(
                    item.tier,
                    isSelected,
                  )}`}
                />

                {/* Selection / Current outline ring */}
                {(isSelected || isCurrent) && (
                  <rect
                    x={x - 1}
                    y={y - 1}
                    width={barWidth + 2}
                    height={barHeight + 2}
                    rx="4.5"
                    fill="none"
                    className={
                      isCurrent
                        ? 'stroke-neutral-950 dark:stroke-white'
                        : 'stroke-neutral-500 dark:stroke-neutral-300'
                    }
                    strokeWidth={isCurrent ? '1.75' : '1.25'}
                  />
                )}

                {/* Current hour marker dot above bar */}
                {isCurrent && (
                  <circle
                    cx={x + barWidth / 2}
                    cy={Math.max(8, y - 7)}
                    r="3.2"
                    className="fill-neutral-950 dark:fill-white"
                  />
                )}

                {/* X-axis tick labels every 3 hours + 23h */}
                {(item.hour % 3 === 0 || item.hour === 23) && (
                  <text
                    x={x + barWidth / 2}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    className={`font-mono-tabular text-[10px] ${
                      isCurrent
                        ? 'fill-neutral-950 dark:fill-white font-bold'
                        : 'fill-neutral-500 dark:fill-neutral-400'
                    }`}
                  >
                    {formatHourShort(item.hour)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Semantic Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
            Barata
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" aria-hidden="true" />
            Media
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" aria-hidden="true" />
            Cara
          </span>
        </div>
        {dayMode === 'today' && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full bg-neutral-950 dark:bg-white"
              aria-hidden="true"
            />
            Hora actual ({formatHourShort(currentHour)})
          </span>
        )}
      </div>
    </section>
  );
};
