import React, {useMemo, useState} from 'react';
import type {DailyPrices, DayMode} from '../types/electricity';
import {APPLIANCE_PRESETS, compareApplianceUsage} from '../utils/calculator';
import {
  formatEuroPrecise,
  formatHourShort,
  formatPercent,
} from '../utils/formatters';

interface ApplianceCalculatorProps {
  data: DailyPrices;
  dayMode: DayMode;
  currentHour: number;
  compact?: boolean;
}

type PowerUnit = 'W' | 'kW';
type DurationUnit = 'min' | 'h';

export const ApplianceCalculator: React.FC<ApplianceCalculatorProps> = ({
  data,
  dayMode,
  currentHour,
  compact = false,
}) => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('lavadora');
  const [powerW, setPowerW] = useState<number>(1800);
  const [durationMin, setDurationMin] = useState<number>(90);
  const [powerUnit, setPowerUnit] = useState<PowerUnit>('W');
  const [durationUnit, setDurationUnit] = useState<DurationUnit>('min');

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const preset = APPLIANCE_PRESETS.find((p) => p.id === id);
    if (preset && id !== 'custom') {
      setPowerW(preset.powerW);
      setDurationMin(preset.durationMin);
    }
  };

  const displayedPower =
    powerUnit === 'W' ? String(Math.round(powerW)) : String(Number((powerW / 1000).toFixed(2)));

  const displayedDuration =
    durationUnit === 'min'
      ? String(Math.round(durationMin))
      : String(Number((durationMin / 60).toFixed(2)));

  const handlePowerChange = (raw: string) => {
    setSelectedPresetId('custom');
    const numeric = Number(raw.replace(',', '.'));
    if (Number.isNaN(numeric) || numeric < 0) {
      setPowerW(0);
      return;
    }
    setPowerW(powerUnit === 'W' ? numeric : numeric * 1000);
  };

  const handleDurationChange = (raw: string) => {
    setSelectedPresetId('custom');
    const numeric = Number(raw.replace(',', '.'));
    if (Number.isNaN(numeric) || numeric <= 0) {
      setDurationMin(1);
      return;
    }
    setDurationMin(durationUnit === 'min' ? numeric : numeric * 60);
  };

  const comparisonStartHour = dayMode === 'today' ? currentHour : 12;

  const result = useMemo(
    () => compareApplianceUsage(data.hours, comparisonStartHour, powerW, durationMin),
    [data.hours, comparisonStartHour, powerW, durationMin],
  );

  const bestWindowLabel = `${formatHourShort(result.bestStartHour)} – ${formatHourShort(
    result.bestEndHour,
  )}`;

  return (
    <section
      aria-labelledby="calculadora-heading"
      className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="calculadora-heading"
            className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white"
          >
            Calculadora de electrodomésticos
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Calcula el coste real y descubre la franja continua más barata del día, incluso sin conexión.
          </p>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {result.energyKwh.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{' '}
          kWh estimados
        </span>
      </div>

      {/* Presets grid */}
      <div className="mt-4">
        <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
          Electrodoméstico
        </label>
        <div
          className={`grid gap-2 ${
            compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {APPLIANCE_PRESETS.map((preset) => {
            const active = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:border-neutral-700'
                }`}
              >
                <div className="text-xs font-semibold truncate">{preset.name}</div>
                {preset.id !== 'custom' && (
                  <div
                    className={`mt-0.5 font-mono-tabular text-[11px] truncate ${
                      active
                        ? 'text-neutral-300 dark:text-neutral-600'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {preset.powerW.toLocaleString('es-ES')} W · {preset.durationMin} min
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editable Power & Duration controls */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="calc-power-input"
              className="text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Potencia
            </label>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 dark:border-neutral-800 dark:bg-neutral-950">
              {(['W', 'kW'] as PowerUnit[]).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setPowerUnit(unit)}
                  className={`min-h-[32px] min-w-[36px] rounded-md px-2 text-xs font-mono-tabular font-medium cursor-pointer transition-colors ${
                    powerUnit === unit
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
          <input
            id="calc-power-input"
            type="number"
            min="0"
            step={powerUnit === 'W' ? '50' : '0.1'}
            value={displayedPower}
            onChange={(e) => handlePowerChange(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 font-mono-tabular text-sm font-semibold text-neutral-950 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="calc-duration-input"
              className="text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Duración
            </label>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 dark:border-neutral-800 dark:bg-neutral-950">
              {(['min', 'h'] as DurationUnit[]).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setDurationUnit(unit)}
                  className={`min-h-[32px] min-w-[36px] rounded-md px-2 text-xs font-mono-tabular font-medium cursor-pointer transition-colors ${
                    durationUnit === unit
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
          <input
            id="calc-duration-input"
            type="number"
            min="1"
            step={durationUnit === 'min' ? '5' : '0.25'}
            value={displayedDuration}
            onChange={(e) => handleDurationChange(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 font-mono-tabular text-sm font-semibold text-neutral-950 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:focus:border-white"
          />
        </div>
      </div>

      {/* Instant comparison summary */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 border-t border-neutral-200 dark:border-neutral-800 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 dark:divide-neutral-800 pt-4 sm:pt-0">
        <div className="py-3 sm:py-4 sm:pr-4">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {dayMode === 'today' ? 'Si lo pones ahora' : `Empezando a las ${formatHourShort(comparisonStartHour)}`}
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold text-neutral-950 dark:text-white">
            {formatEuroPrecise(result.costNow)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-neutral-500 dark:text-neutral-400">
            Inicio {formatHourShort(comparisonStartHour)}
          </div>
        </div>

        <div className="py-3 sm:py-4 sm:px-4">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Mejor franja del día
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatEuroPrecise(result.costBest)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-neutral-600 dark:text-neutral-400">
            Ventana {bestWindowLabel}
          </div>
        </div>

        <div className="py-3 sm:py-4 sm:pl-4">
          <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Ahorro estimado
          </div>
          {result.isAlreadyBest ? (
            <>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-emerald-700 dark:text-emerald-400">
                0,000 €
              </div>
              <div className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                Ya estás en la franja óptima
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-neutral-950 dark:text-white">
                {formatEuroPrecise(result.savingsEur)}
              </div>
              <div className="mt-0.5 font-mono-tabular text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Ahorras un {formatPercent(result.savingsPct)} esperando
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
