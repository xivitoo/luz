import {
  ELECTRIC_ZONES,
  type DailyPrices,
  type DataStatus,
  type HourlyPrice,
  type PriceTier,
  type ZoneId,
} from '../types/electricity';
import {getHourInTimeZone, getZoneCurrentHour} from '../utils/formatters';

const REE_ENDPOINT = 'https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real';
const STORAGE_PREFIX = 'luz_xiviot_prices_v1_';
const LAST_KEY_PREFIX = 'luz_xiviot_last_prices_v1_';

interface RawHourEntry {
  hour: number;
  datetime: string;
  priceMwh: number;
  priceKwh: number;
}

interface StoredPricesPayload {
  date: string;
  zone: ZoneId;
  label: string;
  updatedAt: string;
  hours: RawHourEntry[];
}

function assignPriceTiers(rawHours: RawHourEntry[]): HourlyPrice[] {
  if (rawHours.length === 0) return [];

  const sortedByPrice = [...rawHours].sort((a, b) => a.priceKwh - b.priceKwh);
  const n = sortedByPrice.length;
  const cheapCutoffIdx = Math.max(0, Math.floor(n / 3) - 1);
  const expensiveStartIdx = Math.min(n - 1, Math.ceil((2 * n) / 3));

  const cheapThreshold = sortedByPrice[cheapCutoffIdx].priceKwh;
  const expensiveThreshold = sortedByPrice[expensiveStartIdx].priceKwh;

  // Map rank for exact tie-breaking so strictly ~1/3 cheap, ~1/3 medium, ~1/3 expensive
  const tierByHour = new Map<number, PriceTier>();
  sortedByPrice.forEach((item, index) => {
    let tier: PriceTier;
    if (index < Math.ceil(n / 3) && item.priceKwh <= cheapThreshold) {
      tier = 'cheap';
    } else if (index >= Math.floor((2 * n) / 3) && item.priceKwh >= expensiveThreshold) {
      tier = 'expensive';
    } else {
      tier = 'medium';
    }
    tierByHour.set(item.hour, tier);
  });

  return [...rawHours]
    .sort((a, b) => a.hour - b.hour)
    .map((item) => ({
      ...item,
      tier: tierByHour.get(item.hour) ?? 'medium',
    }));
}

function buildDailyPrices(
  payload: StoredPricesPayload,
  status: DataStatus,
): DailyPrices {
  const hours = assignPriceTiers(payload.hours);
  const total = hours.reduce((acc, h) => acc + h.priceKwh, 0);
  const averageKwh = hours.length > 0 ? total / hours.length : 0;

  let minHour = hours[0];
  let maxHour = hours[0];
  for (const h of hours) {
    if (h.priceKwh < minHour.priceKwh) minHour = h;
    if (h.priceKwh > maxHour.priceKwh) maxHour = h;
  }

  const currentHour = getZoneCurrentHour(payload.zone);
  const upcoming = hours.filter((h) => h.hour > currentHour);
  let nextCheapestHour: HourlyPrice | null = null;
  if (upcoming.length > 0) {
    nextCheapestHour = upcoming.reduce((best, h) =>
      h.priceKwh < best.priceKwh ? h : best,
    );
  }

  return {
    date: payload.date,
    zone: payload.zone,
    label: payload.label,
    updatedAt: payload.updatedAt,
    hours,
    stats: {
      averageKwh,
      minHour,
      maxHour,
      nextCheapestHour,
    },
    status,
  };
}

function readLocalCache(date: string, zone: ZoneId): StoredPricesPayload | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${date}_${zone}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredPricesPayload;
    if (Array.isArray(parsed?.hours) && parsed.hours.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function readLastSavedCache(zone: ZoneId): StoredPricesPayload | null {
  try {
    const raw = localStorage.getItem(`${LAST_KEY_PREFIX}${zone}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredPricesPayload;
    if (Array.isArray(parsed?.hours) && parsed.hours.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeLocalCache(payload: StoredPricesPayload): void {
  try {
    const serialized = JSON.stringify(payload);
    localStorage.setItem(`${STORAGE_PREFIX}${payload.date}_${payload.zone}`, serialized);
    localStorage.setItem(`${LAST_KEY_PREFIX}${payload.zone}`, serialized);
  } catch {
    // ignore quota errors
  }
}

async function fetchFromProxy(
  proxyBaseUrl: string,
  date: string,
  zone: ZoneId,
): Promise<StoredPricesPayload | null> {
  const url = new URL(proxyBaseUrl, window.location.origin);
  url.searchParams.set('date', date);
  url.searchParams.set('zone', zone);

  const response = await fetch(url.toString(), {
    headers: {Accept: 'application/json'},
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return null;
  const json = (await response.json()) as StoredPricesPayload;
  if (!Array.isArray(json?.hours) || json.hours.length === 0) return null;
  return json;
}

async function fetchDirectlyFromREE(
  date: string,
  zone: ZoneId,
): Promise<StoredPricesPayload | null> {
  const zoneCfg = ELECTRIC_ZONES[zone];
  const urls = [
    `${REE_ENDPOINT}?start_date=${date}T00:00&end_date=${date}T23:59&time_trunc=hour&geo_trunc=electric_system&geo_limit=peninsular&geo_ids=${zoneCfg.geoId}`,
    `${REE_ENDPOINT}?start_date=${date}T00:00&end_date=${date}T23:59&time_trunc=hour&geo_ids=${zoneCfg.geoId}`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: {Accept: 'application/json'},
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;

      const json = (await res.json()) as {
        data?: {attributes?: {'last-update'?: string}};
        included?: Array<{
          type?: string;
          attributes?: {
            title?: string;
            values?: Array<{value?: number; datetime?: string}>;
          };
        }>;
      };

      const included = Array.isArray(json.included) ? json.included : [];
      const pvpc = included.find(
        (item) =>
          String(item.type || '').toUpperCase().includes('PVPC') ||
          String(item.attributes?.title || '').toUpperCase().includes('PVPC'),
      );
      const rawValues = pvpc?.attributes?.values;
      if (!Array.isArray(rawValues) || rawValues.length === 0) continue;

      const byHour = new Map<number, RawHourEntry>();
      for (const item of rawValues) {
        if (typeof item.value !== 'number' || !item.datetime) continue;
        const hour = getHourInTimeZone(item.datetime, zoneCfg.timezone);
        if (!byHour.has(hour)) {
          byHour.set(hour, {
            hour,
            datetime: item.datetime,
            priceMwh: Number(item.value.toFixed(2)),
            priceKwh: Number((item.value / 1000).toFixed(5)),
          });
        }
      }

      const hours = Array.from(byHour.values()).sort((a, b) => a.hour - b.hour);
      if (hours.length > 0) {
        return {
          date,
          zone,
          label: zoneCfg.label,
          updatedAt: json.data?.attributes?.['last-update'] || new Date().toISOString(),
          hours,
        };
      }
    } catch {
      // try next URL
    }
  }
  return null;
}

async function fetchStaticFallback(zone: ZoneId): Promise<StoredPricesPayload | null> {
  try {
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base}data/prices_today.json`;
    const res = await fetch(url, {
      headers: {Accept: 'application/json'},
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      date: string;
      updatedAt: string;
      zones?: Record<string, StoredPricesPayload>;
    };

    const zoneData = json.zones?.[zone] || json.zones?.peninsula;
    if (!zoneData || !Array.isArray(zoneData.hours) || zoneData.hours.length === 0) {
      return null;
    }

    return {
      date: zoneData.date || json.date,
      zone,
      label: ELECTRIC_ZONES[zone].label,
      updatedAt: json.updatedAt,
      hours: zoneData.hours,
    };
  } catch {
    return null;
  }
}

export async function loadElectricityPrices(
  date: string,
  zone: ZoneId,
  isNavigatorOnline: boolean,
  allowStaleFallback = true,
): Promise<DailyPrices | null> {
  // 1. Try live sources if browser reports online
  if (isNavigatorOnline) {
    const configuredProxy = (import.meta.env.VITE_ELECTRICITY_PROXY_URL || '').trim();
    const candidateFetchers: Array<() => Promise<StoredPricesPayload | null>> = [];

    if (configuredProxy) {
      candidateFetchers.push(() => fetchFromProxy(configuredProxy, date, zone));
    }

    // Try direct REData first for static deployments (GitHub Pages), and local /api proxy as fallback
    candidateFetchers.push(() => fetchDirectlyFromREE(date, zone));
    candidateFetchers.push(() =>
      fetchFromProxy(`${import.meta.env.BASE_URL}api/electricity/prices`, date, zone),
    );
    if (import.meta.env.BASE_URL !== '/') {
      candidateFetchers.push(() => fetchFromProxy('/api/electricity/prices', date, zone));
    }

    for (const fetcher of candidateFetchers) {
      try {
        const result = await fetcher();
        if (result && result.hours.length > 0) {
          writeLocalCache(result);
          return buildDailyPrices(result, 'online-fresh');
        }
      } catch {
        // continue to next source
      }
    }
  }

  // 2. Cached exact date & zone in localStorage
  const exactCached = readLocalCache(date, zone);
  if (exactCached) {
    return buildDailyPrices(exactCached, 'offline-cached');
  }

  if (!allowStaleFallback) {
    return null;
  }

  // 3. Last consulted day for this zone in localStorage
  const lastCached = readLastSavedCache(zone);
  if (lastCached) {
    return buildDailyPrices(lastCached, 'offline-cached');
  }

  // 4. Static JSON fallback in public/data/prices_today.json
  const staticFallback = await fetchStaticFallback(zone);
  if (staticFallback) {
    return buildDailyPrices(staticFallback, 'offline-fallback');
  }

  return null;
}
