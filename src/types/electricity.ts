export type ZoneId = 'peninsula' | 'canarias' | 'baleares' | 'ceuta' | 'melilla';

export type DayMode = 'today' | 'tomorrow';

export type AppTab = 'today' | 'hours' | 'calculator';

export type PriceTier = 'cheap' | 'medium' | 'expensive';

export type DataStatus = 'online-fresh' | 'offline-cached' | 'offline-fallback';

export interface ZoneConfig {
  id: ZoneId;
  label: string;
  geoId: number;
  timezone: string;
}

export const ELECTRIC_ZONES: Record<ZoneId, ZoneConfig> = {
  peninsula: {
    id: 'peninsula',
    label: 'Península',
    geoId: 8741,
    timezone: 'Europe/Madrid',
  },
  canarias: {
    id: 'canarias',
    label: 'Canarias',
    geoId: 8742,
    timezone: 'Atlantic/Canary',
  },
  baleares: {
    id: 'baleares',
    label: 'Baleares',
    geoId: 8743,
    timezone: 'Europe/Madrid',
  },
  ceuta: {
    id: 'ceuta',
    label: 'Ceuta',
    geoId: 8744,
    timezone: 'Europe/Madrid',
  },
  melilla: {
    id: 'melilla',
    label: 'Melilla',
    geoId: 8745,
    timezone: 'Europe/Madrid',
  },
};

export const ZONE_LIST: ZoneConfig[] = [
  ELECTRIC_ZONES.peninsula,
  ELECTRIC_ZONES.canarias,
  ELECTRIC_ZONES.baleares,
  ELECTRIC_ZONES.ceuta,
  ELECTRIC_ZONES.melilla,
];

export interface HourlyPrice {
  hour: number;
  datetime: string;
  priceMwh: number;
  priceKwh: number;
  tier: PriceTier;
}

export interface DailyPriceStats {
  averageKwh: number;
  minHour: HourlyPrice;
  maxHour: HourlyPrice;
  nextCheapestHour: HourlyPrice | null;
}

export interface DailyPrices {
  date: string;
  zone: ZoneId;
  label: string;
  updatedAt: string;
  hours: HourlyPrice[];
  stats: DailyPriceStats;
  status: DataStatus;
}

export interface AppliancePreset {
  id: string;
  name: string;
  powerW: number;
  durationMin: number;
}
