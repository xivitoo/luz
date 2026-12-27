import React, {useMemo, useState} from 'react';
import {CheckCircle2, Sparkles} from 'lucide-react';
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
      className="rounded-[24px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="calculadora-heading"
            className="text-base font-semibold tracking-tight text-[var(--md-on-surface)]"
          >
            Calculadora de electrodomésticos
          </h2>
          <p className="mt-0.5 text-xs text-[var(--md-on-surface-variant)]">
            Coste real y mejor franja continua del día · 100% offline.
          </p>
        </div>
        <span className="tabular-nums text-xs font-semibold text-[var(--md-secondary)]">
          {result.energyKwh.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{' '}
          kWh
        </span>
      </div>

      {/* Presets grid */}
      <div className="mt-4">
        <span className="block text-xs font-medium text-[var(--md-on-surface-variant)] mb-2">
          Electrodoméstico
        </span>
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
                className={`md-transition min-h-[44px] rounded-2xl border px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
                  active
                    ? 'border-transparent bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                    : 'border-[var(--md-outline-variant)]/40 bg-[var(--md-surface-container-lowest)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                }`}
              >
                <div className="text-xs font-semibold truncate">{preset.name}</div>
                {preset.id !== 'custom' && (
                  <div
                    className={`mt-0.5 tabular-nums text-[11px] truncate ${
                      active
                        ? 'text-[var(--md-on-secondary-container)]/80'
                        : 'text-[var(--md-on-surface-variant)]'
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
              className="text-xs font-medium text-[var(--md-on-surface-variant)]"
            >
              Potencia
            </label>
            <div className="inline-flex rounded-full border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-high)] p-0.5">
              {(['W', 'kW'] as PowerUnit[]).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setPowerUnit(unit)}
                  className={`md-transition min-h-[30px] min-w-[38px] rounded-full px-2.5 text-xs font-mono-tabular font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
                    powerUnit === unit
                      ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                      : 'text-[var(--md-on-surface-variant)]'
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
            className="md-transition min-h-[44px] w-full rounded-2xl border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-4 py-2 tabular-nums text-sm font-semibold text-[var(--md-on-surface)] focus:border-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/25"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="calc-duration-input"
              className="text-xs font-medium text-[var(--md-on-surface-variant)]"
            >
              Duración
            </label>
            <div className="inline-flex rounded-full border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-high)] p-0.5">
              {(['min', 'h'] as DurationUnit[]).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setDurationUnit(unit)}
                  className={`md-transition min-h-[30px] min-w-[38px] rounded-full px-2.5 text-xs font-mono-tabular font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer ${
                    durationUnit === unit
                      ? 'bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]'
                      : 'text-[var(--md-on-surface-variant)]'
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
            className="md-transition min-h-[44px] w-full rounded-2xl border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-4 py-2 tabular-nums text-sm font-semibold text-[var(--md-on-surface)] focus:border-[var(--md-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]/25"
          />
        </div>
      </div>

      {/* Instant comparison tonal tiles */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--md-outline-variant)]/35 bg-[var(--md-surface-container-lowest)] p-4">
          <div className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            {dayMode === 'today'
              ? 'Si lo pones ahora'
              : `Inicio ${formatHourShort(comparisonStartHour)}`}
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--md-on-surface)]">
            {formatEuroPrecise(result.costNow)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-[var(--md-on-surface-variant)]">
            Desde {formatHourShort(comparisonStartHour)}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--md-success-container)]/65 border border-[var(--md-outline-variant)]/30 p-4">
          <div className="text-xs font-medium text-[var(--md-on-success-container)]">
            Mejor franja del día
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--md-success)]">
            {formatEuroPrecise(result.costBest)}
          </div>
          <div className="mt-0.5 font-mono-tabular text-xs text-[var(--md-on-success-container)]/85">
            {bestWindowLabel}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--md-outline-variant)]/35 bg-[var(--md-surface-container-lowest)] p-4">
          <div className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            Ahorro estimado
          </div>
          {result.isAlreadyBest ? (
            <>
              <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--md-success)]">
                0,000 €
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--md-success)]">
                <CheckCircle2 width={13} height={13} className="h-[13px] w-[13px]" aria-hidden="true" />
                <span>Franja óptima</span>
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 tabular-nums text-2xl font-bold text-[var(--md-on-surface)]">
                {formatEuroPrecise(result.savingsEur)}
              </div>
              <div className="mt-0.5 inline-flex items-center gap-1 tabular-nums text-xs font-semibold text-[var(--md-success)]">
                <Sparkles width={13} height={13} className="h-[13px] w-[13px]" aria-hidden="true" />
                <span>Ahorras {formatPercent(result.savingsPct)}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
