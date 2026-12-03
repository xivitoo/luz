import {ELECTRIC_ZONES, type PriceTier, type ZoneId} from '../types/electricity';

export function formatKwhPrice(priceKwh: number, decimals = 4): string {
  return `${priceKwh.toLocaleString('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} €/kWh`;
}

export function formatEuro(amount: number): string {
  return `${amount.toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
}

export function formatEuroPrecise(amount: number): string {
  return `${amount.toLocaleString('es-ES', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} €`;
}

export function formatPercent(value: number, withSign = false): string {
  const abs = Math.abs(value).toLocaleString('es-ES', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  if (!withSign) return `${abs} %`;
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${abs} %`;
}

export function formatHourRange(hour: number): string {
  const start = String(hour).padStart(2, '0');
  const end = String((hour + 1) % 24).padStart(2, '0');
  return `${start}:00 – ${end}:00`;
}

export function formatHourShort(hour: number): string {
  return `${String(hour).padStart(2, '0')}h`;
}

export function getZoneDateISO(zoneId: ZoneId, offsetDays = 0): string {
  const tz = ELECTRIC_ZONES[zoneId].timezone;
  const now = new Date();
  const target = new Date(now.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(target);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function getZoneCurrentHour(zoneId: ZoneId): number {
  const tz = ELECTRIC_ZONES[zoneId].timezone;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  return h === 24 ? 0 : h;
}

export function getHourInTimeZone(isoString: string, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hour12: false,
  }).formatToParts(new Date(isoString));
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  return h === 24 ? 0 : h;
}

export function isAfterTomorrowPublishWindow(): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return hour > 20 || (hour === 20 && minute >= 15);
}

export function formatReadableDate(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dateObj);
}

export function getTierLabel(tier: PriceTier): string {
  switch (tier) {
    case 'cheap':
      return 'Hora barata';
    case 'medium':
      return 'Hora media';
    case 'expensive':
      return 'Hora cara';
  }
}

export function getTierShortLabel(tier: PriceTier): string {
  switch (tier) {
    case 'cheap':
      return 'Barata';
    case 'medium':
      return 'Media';
    case 'expensive':
      return 'Cara';
  }
}
