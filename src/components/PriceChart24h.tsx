import React, {useMemo, useState} from 'react';
import {Minus, TrendingDown, TrendingUp} from 'lucide-react';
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

function getTierColorVar(tier: PriceTier): string {
  switch (tier) {
    case 'cheap':
      return 'var(--md-success)';
    case 'medium':
      return 'var(--md-warning)';
    case 'expensive':
      return 'var(--md-error)';
  }
}

function getTierIcon(tier: PriceTier) {
  switch (tier) {
    case 'cheap':
      return TrendingDown;
    case 'medium':
      return Minus;
    case 'expensive':
      return TrendingUp;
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
  const chartMax = maxPrice * 1.14;
  const avgRatio = data.stats.averageKwh / chartMax;

  const svgWidth = 720;
  const svgHeight = 230;
  const padTop = 20;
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

  const ActiveIcon = getTierIcon(activeHour.tier);

  return (
    <section
      aria-labelledby="grafico-24h-heading"
      className="rounded-[24px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="grafico-24h-heading"
            className="text-base font-semibold tracking-tight text-[var(--md-on-surface)]"
          >
            Evolución horaria (00h – 23h)
          </h2>
          <p className="mt-0.5 text-xs text-[var(--md-on-surface-variant)]">
            Toca o pasa el cursor sobre una barra para ver su tarifa exacta.
          </p>
        </div>

        {/* Selected / hovered bar live readout */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl border border-[var(--md-outline-variant)]/40 bg-[var(--md-surface-container-lowest)] px-3.5 py-2 text-xs">
          <span className="font-mono-tabular font-semibold text-[var(--md-on-surface)]">
            {formatHourRange(activeHour.hour)}
          </span>
          <span aria-hidden="true" className="text-[var(--md-outline)]">
            ·
          </span>
          <span
            className="inline-flex items-center gap-1 font-semibold"
            style={{color: getTierColorVar(activeHour.tier)}}
          >
            <ActiveIcon width={13} height={13} className="h-[13px] w-[13px]" aria-hidden="true" />
            {getTierLabel(activeHour.tier)}
          </span>
          <span aria-hidden="true" className="text-[var(--md-outline)]">
            ·
          </span>
          <span className="tabular-nums font-bold text-[var(--md-on-surface)]">
            {formatKwhPrice(activeHour.priceKwh)}
          </span>
          <span className="tabular-nums text-[var(--md-on-surface-variant)]">
            ({formatPercent(diffPct, true)})
          </span>
        </div>
      </div>

      {/* SVG 24-hour Bar Chart */}
      <div className="mt-5 w-full overflow-hidden rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/30 p-2 sm:p-3">
        <svg
          width={svgWidth}
          height={svgHeight}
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
            stroke="var(--md-outline-variant)"
            strokeWidth="1"
          />

          {/* Daily Average Dashed Line */}
          <line
            x1={padLeft}
            y1={avgY}
            x2={svgWidth - padRight}
            y2={avgY}
            stroke="var(--md-secondary)"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          <text
            x={svgWidth - padRight - 2}
            y={Math.max(12, avgY - 6)}
            textAnchor="end"
            fill="var(--md-on-surface-variant)"
            className="font-mono-tabular text-[10px]"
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
            const barColor = getTierColorVar(item.tier);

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
                {/* Hit target */}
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
                    rx="6"
                    fill="var(--md-secondary-container)"
                    fillOpacity="0.65"
                  />
                )}

                {/* Main bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  fill={barColor}
                  fillOpacity={isSelected || isCurrent ? 1 : 0.78}
                  className="md-transition"
                />

                {/* Selection / Current outline ring */}
                {(isSelected || isCurrent) && (
                  <rect
                    x={x - 1.2}
                    y={y - 1.2}
                    width={barWidth + 2.4}
                    height={barHeight + 2.4}
                    rx="7"
                    fill="none"
                    stroke={isCurrent ? 'var(--md-primary)' : 'var(--md-on-surface)'}
                    strokeWidth={isCurrent ? '1.8' : '1.25'}
                  />
                )}

                {/* Current hour marker diamond above bar */}
                {isCurrent && (
                  <circle
                    cx={x + barWidth / 2}
                    cy={Math.max(8, y - 7)}
                    r="3.2"
                    fill="var(--md-primary)"
                  />
                )}

                {/* X-axis tick labels every 3 hours + 23h */}
                {(item.hour % 3 === 0 || item.hour === 23) && (
                  <text
                    x={x + barWidth / 2}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    fill={isCurrent ? 'var(--md-primary)' : 'var(--md-on-surface-variant)'}
                    className={`font-mono-tabular text-[10px] ${isCurrent ? 'font-bold' : ''}`}
                  >
                    {formatHourShort(item.hour)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Semantic Legend with Icon + Label */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--md-on-surface-variant)]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium" style={{color: 'var(--md-success)'}}>
            <TrendingDown width={14} height={14} className="h-3.5 w-3.5" aria-hidden="true" />
            Barata
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium" style={{color: 'var(--md-warning)'}}>
            <Minus width={14} height={14} className="h-3.5 w-3.5" aria-hidden="true" />
            Media
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium" style={{color: 'var(--md-error)'}}>
            <TrendingUp width={14} height={14} className="h-3.5 w-3.5" aria-hidden="true" />
            Cara
          </span>
        </div>
        {dayMode === 'today' && (
          <span className="tabular-nums font-medium text-[var(--md-primary)]">
            Hora actual · {formatHourShort(currentHour)}
          </span>
        )}
      </div>
    </section>
  );
};
