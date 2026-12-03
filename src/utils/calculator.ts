import type {AppliancePreset, HourlyPrice} from '../types/electricity';

export const APPLIANCE_PRESETS: AppliancePreset[] = [
  {id: 'lavadora', name: 'Lavadora', powerW: 1800, durationMin: 90},
  {id: 'lavavajillas', name: 'Lavavajillas', powerW: 2000, durationMin: 120},
  {id: 'secadora', name: 'Secadora', powerW: 2400, durationMin: 75},
  {id: 'horno', name: 'Horno', powerW: 2200, durationMin: 45},
  {id: 'induccion', name: 'Inducción / Vitro', powerW: 1800, durationMin: 30},
  {id: 'termo', name: 'Termo eléctrico', powerW: 1500, durationMin: 120},
  {id: 'aire', name: 'Aire acondicionado', powerW: 1200, durationMin: 180},
  {id: 'coche', name: 'Cargador coche eléctrico', powerW: 3700, durationMin: 240},
  {id: 'custom', name: 'Modo personalizado', powerW: 1000, durationMin: 60},
];

export interface ApplianceCostComparison {
  energyKwh: number;
  costNow: number;
  costBest: number;
  bestStartHour: number;
  bestEndHour: number;
  bestDurationHoursSpan: number;
  savingsEur: number;
  savingsPct: number;
  isAlreadyBest: boolean;
}

/**
 * Calculates the exact cost of running an appliance starting at `startHour`
 * for `durationMin` minutes, prorating across the hourly PVPC slots.
 */
export function calculateWindowCost(
  hours: HourlyPrice[],
  startHour: number,
  powerW: number,
  durationMin: number,
): number {
  if (hours.length === 0 || powerW <= 0 || durationMin <= 0) return 0;

  const priceByHour = new Map<number, number>();
  for (const h of hours) {
    priceByHour.set(h.hour, h.priceKwh);
  }

  let remainingMin = durationMin;
  let currentSlot = startHour % 24;
  let totalCost = 0;

  // Iterate across contiguous 60-minute chunks (wrapping within the day's available tariff slots)
  while (remainingMin > 0) {
    const minutesInSlot = Math.min(remainingMin, 60);
    const kwhInSlot = (powerW / 1000) * (minutesInSlot / 60);
    const slotPrice = priceByHour.get(currentSlot) ?? hours[hours.length - 1].priceKwh;
    totalCost += kwhInSlot * slotPrice;

    remainingMin -= minutesInSlot;
    currentSlot = (currentSlot + 1) % 24;
  }

  return totalCost;
}

export function compareApplianceUsage(
  hours: HourlyPrice[],
  currentHour: number,
  powerW: number,
  durationMin: number,
): ApplianceCostComparison {
  const safePower = Math.max(0, powerW);
  const safeDuration = Math.max(1, durationMin);
  const energyKwh = (safePower / 1000) * (safeDuration / 60);

  if (hours.length === 0) {
    return {
      energyKwh,
      costNow: 0,
      costBest: 0,
      bestStartHour: currentHour,
      bestEndHour: (currentHour + 1) % 24,
      bestDurationHoursSpan: 1,
      savingsEur: 0,
      savingsPct: 0,
      isAlreadyBest: true,
    };
  }

  const costNow = calculateWindowCost(hours, currentHour, safePower, safeDuration);

  // Evaluate every possible continuous start hour in the day (0..23)
  let bestStartHour = hours[0].hour;
  let costBest = Number.POSITIVE_INFINITY;

  for (const slot of hours) {
    const candidateCost = calculateWindowCost(hours, slot.hour, safePower, safeDuration);
    if (candidateCost < costBest - 1e-9) {
      costBest = candidateCost;
      bestStartHour = slot.hour;
    }
  }

  if (!Number.isFinite(costBest)) {
    costBest = costNow;
  }

  const spanHours = Math.max(1, Math.ceil(safeDuration / 60));
  const bestEndHour = (bestStartHour + spanHours) % 24;
  const savingsEur = Math.max(0, costNow - costBest);
  const savingsPct = costNow > 0 ? (savingsEur / costNow) * 100 : 0;

  return {
    energyKwh,
    costNow,
    costBest,
    bestStartHour,
    bestEndHour,
    bestDurationHoursSpan: spanHours,
    savingsEur,
    savingsPct,
    isAlreadyBest: savingsEur < 0.0005,
  };
}
