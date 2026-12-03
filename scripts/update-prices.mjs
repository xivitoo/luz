import fs from 'node:fs/promises';
import path from 'node:path';

const REE_ENDPOINT = 'https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real';

const ZONES = [
  {key: 'peninsula', geoId: 8741, label: 'Península', timezone: 'Europe/Madrid'},
  {key: 'canarias', geoId: 8742, label: 'Canarias', timezone: 'Atlantic/Canary'},
  {key: 'baleares', geoId: 8743, label: 'Baleares', timezone: 'Europe/Madrid'},
  {key: 'ceuta', geoId: 8744, label: 'Ceuta', timezone: 'Europe/Madrid'},
  {key: 'melilla', geoId: 8745, label: 'Melilla', timezone: 'Europe/Madrid'},
];

function formatDateInTZ(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function getHourInTZ(isoString, timeZone) {
  const d = new Date(isoString);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  return h === 24 ? 0 : h;
}

async function fetchReeDay(dateStr, geoId) {
  const attempts = [
    `${REE_ENDPOINT}?start_date=${dateStr}T00:00&end_date=${dateStr}T23:59&time_trunc=hour&geo_trunc=electric_system&geo_limit=peninsular&geo_ids=${geoId}`,
    `${REE_ENDPOINT}?start_date=${dateStr}T00:00&end_date=${dateStr}T23:59&time_trunc=hour&geo_ids=${geoId}`,
    `${REE_ENDPOINT}?start_date=${dateStr}T00:00&end_date=${dateStr}T23:59&time_trunc=hour&geo_trunc=electric_system&geo_limit=peninsular&geo_ids=8741`,
  ];

  let lastError = null;
  for (const url of attempts) {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Luz-by-XivIoT/1.0 (+https://github.com/xiviot)',
        },
      });
      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }
      const json = await res.json();
      const included = Array.isArray(json?.included) ? json.included : [];
      const pvpc = included.find(
        (item) =>
          String(item?.type || '').toUpperCase().includes('PVPC') ||
          String(item?.attributes?.title || '').toUpperCase().includes('PVPC'),
      );
      const rawValues = pvpc?.attributes?.values;
      if (Array.isArray(rawValues) && rawValues.length > 0) {
        return {
          lastUpdate: json?.data?.attributes?.['last-update'] || new Date().toISOString(),
          values: rawValues,
        };
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('No se pudieron obtener datos PVPC de REData');
}

function normalizeHours(rawValues, timeZone) {
  const byHour = new Map();
  for (const entry of rawValues) {
    if (typeof entry?.value !== 'number' || !entry?.datetime) continue;
    const hour = getHourInTZ(entry.datetime, timeZone);
    if (!byHour.has(hour)) {
      byHour.set(hour, {
        hour,
        datetime: entry.datetime,
        priceMwh: Number(entry.value.toFixed(2)),
        priceKwh: Number((entry.value / 1000).toFixed(5)),
      });
    }
  }
  return Array.from(byHour.values()).sort((a, b) => a.hour - b.hour);
}

async function main() {
  const now = new Date();
  const todayMadrid = formatDateInTZ(now, 'Europe/Madrid');
  const outPath = path.resolve(process.cwd(), 'public', 'data', 'prices_today.json');

  const zonesPayload = {};
  let lastUpdate = now.toISOString();

  // Fetch canonical PVPC series (8741) once and derive timezone-aligned hours per zone
  const baseData = await fetchReeDay(todayMadrid, 8741);
  lastUpdate = baseData.lastUpdate;

  for (const zone of ZONES) {
    zonesPayload[zone.key] = {
      zone: zone.key,
      label: zone.label,
      geoId: zone.geoId,
      date: formatDateInTZ(now, zone.timezone),
      hours: normalizeHours(baseData.values, zone.timezone),
    };
  }

  const output = {
    source: 'REData (Red Eléctrica)',
    date: todayMadrid,
    updatedAt: lastUpdate,
    generatedAt: now.toISOString(),
    zones: zonesPayload,
  };

  await fs.mkdir(path.dirname(outPath), {recursive: true});
  const nextJson = JSON.stringify(output, null, 2) + '\n';

  let currentJson = '';
  try {
    currentJson = await fs.readFile(outPath, 'utf-8');
  } catch {
    // file does not exist yet
  }

  // Compare without volatile generatedAt timestamp to avoid noisy commits
  const stripVolatile = (str) => {
    try {
      const parsed = JSON.parse(str);
      delete parsed.generatedAt;
      return JSON.stringify(parsed);
    } catch {
      return '';
    }
  };

  if (stripVolatile(currentJson) === stripVolatile(nextJson)) {
    console.log(`Sin cambios en los precios PVPC para ${todayMadrid}.`);
    return;
  }

  await fs.writeFile(outPath, nextJson, 'utf-8');
  console.log(`Actualizado public/data/prices_today.json para ${todayMadrid} (${zonesPayload.peninsula.hours.length} horas).`);
}

main().catch((err) => {
  console.error('Error actualizando precios PVPC:', err);
  process.exitCode = 1;
});
