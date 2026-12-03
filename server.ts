import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {createServer as createViteServer} from 'vite';

dotenv.config();

const PORT = 3000;
const REE_ENDPOINT = 'https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real';

const ZONES: Record<string, {geoId: number; label: string; timezone: string}> = {
  peninsula: {geoId: 8741, label: 'Península', timezone: 'Europe/Madrid'},
  canarias: {geoId: 8742, label: 'Canarias', timezone: 'Atlantic/Canary'},
  baleares: {geoId: 8743, label: 'Baleares', timezone: 'Europe/Madrid'},
  ceuta: {geoId: 8744, label: 'Ceuta', timezone: 'Europe/Madrid'},
  melilla: {geoId: 8745, label: 'Melilla', timezone: 'Europe/Madrid'},
};

interface CachedDay {
  expiresAt: number;
  payload: unknown;
}

const memoryCache = new Map<string, CachedDay>();

function getTodayInTZ(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function getHourInTZ(iso: string, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso));
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  return h === 24 ? 0 : h;
}

async function fetchReeData(date: string, geoId: number) {
  const candidateUrls = [
    `${REE_ENDPOINT}?start_date=${date}T00:00&end_date=${date}T23:59&time_trunc=hour&geo_trunc=electric_system&geo_limit=peninsular&geo_ids=${geoId}`,
    `${REE_ENDPOINT}?start_date=${date}T00:00&end_date=${date}T23:59&time_trunc=hour&geo_ids=${geoId}`,
    `${REE_ENDPOINT}?start_date=${date}T00:00&end_date=${date}T23:59&time_trunc=hour&geo_trunc=electric_system&geo_limit=peninsular&geo_ids=8741`,
  ];

  for (const url of candidateUrls) {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Luz-by-XivIoT/1.0',
      },
      signal: AbortSignal.timeout(9000),
    });

    if (!response.ok) continue;

    const json = (await response.json()) as {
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
    const values = pvpc?.attributes?.values;
    if (Array.isArray(values) && values.length > 0) {
      return {
        updatedAt: json.data?.attributes?.['last-update'] || new Date().toISOString(),
        values,
      };
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/electricity/prices', async (req, res) => {
    try {
      const zoneParam = typeof req.query.zone === 'string' ? req.query.zone : 'peninsula';
      if (!Object.prototype.hasOwnProperty.call(ZONES, zoneParam)) {
        res.status(400).json({error: 'Zona eléctrica no válida.'});
        return;
      }

      const zoneConfig = ZONES[zoneParam];
      const requestedDate =
        typeof req.query.date === 'string' ? req.query.date : getTodayInTZ(zoneConfig.timezone);

      if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
        res.status(400).json({error: 'Formato de fecha no válido.'});
        return;
      }

      const cacheKey = `${requestedDate}_${zoneParam}`;
      const cached = memoryCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.json(cached.payload);
        return;
      }

      const reeResult = await fetchReeData(requestedDate, zoneConfig.geoId);
      if (!reeResult) {
        res.status(404).json({error: 'Precios todavía no disponibles para esa fecha.'});
        return;
      }

      const byHour = new Map<
        number,
        {hour: number; datetime: string; priceMwh: number; priceKwh: number}
      >();

      for (const item of reeResult.values) {
        if (typeof item.value !== 'number' || !item.datetime) continue;
        const hour = getHourInTZ(item.datetime, zoneConfig.timezone);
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
      if (hours.length === 0) {
        res.status(404).json({error: 'No se encontraron franjas horarias PVPC.'});
        return;
      }

      const payload = {
        date: requestedDate,
        zone: zoneParam,
        geoId: zoneConfig.geoId,
        label: zoneConfig.label,
        updatedAt: reeResult.updatedAt,
        hours,
      };

      memoryCache.set(cacheKey, {
        expiresAt: Date.now() + 15 * 60 * 1000,
        payload,
      });

      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(payload);
    } catch {
      res.status(502).json({error: 'No se pudo consultar la tarifa eléctrica.'});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Luz by XivIoT ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer();
