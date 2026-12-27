import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const DEFAULT_SUITE_ORIGIN = 'https://xiviot.com';
const DEFAULT_APP_CANONICAL = 'https://xiviot.com/luz/';

function normalizeBasePath(rawBase?: string): string {
  let base = (rawBase || '/').trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

function normalizeSiteUrl(rawSiteUrl: string | undefined, basePath: string): string {
  const candidate = (rawSiteUrl || '').trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      const href = parsed.toString();
      return href.endsWith('/') ? href : `${href}/`;
    } catch {
      // fall back to suite origin + basePath
    }
  }
  const pathPart = basePath === '/' ? '/luz/' : basePath;
  return new URL(pathPart, DEFAULT_SUITE_ORIGIN).toString();
}

function collectDistFiles(dir: string, rootDir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectDistFiles(fullPath, rootDir));
    } else {
      const rel = path.relative(rootDir, fullPath).split(path.sep).join('/');
      if (rel === 'luz-sw.js' || rel === 'sw.js' || rel.endsWith('.map')) continue;
      results.push(rel);
    }
  }
  return results;
}

function luzPwaPlugin(basePath: string, siteUrl: string): Plugin {
  const buildVersion = `${Date.now()}`;

  const buildManifest = () =>
    JSON.stringify(
      {
        id: basePath,
        name: 'Luz by XivIoT',
        short_name: 'Luz XivIoT',
        description:
          'Consulta el precio de la electricidad (PVPC) hora a hora en España con gráfico de 24 horas y calculadora offline.',
        lang: 'es-ES',
        start_url: basePath,
        scope: basePath,
        display: 'standalone',
        orientation: 'portrait-primary',
        theme_color: '#f4fbf9',
        background_color: '#0e1514',
        categories: ['utilities', 'finance'],
        icons: [
          {
            src: `${basePath}pwa-192x192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${basePath}pwa-512x512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${basePath}pwa-maskable-512x512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      null,
      2,
    );

  const renderSwTemplate = (template: string, precacheUrls: string[]): string => {
    return template
      .replace(/__BASE_PATH__/g, basePath)
      .replace(/__BUILD_VERSION__/g, buildVersion)
      .replace(/__PRECACHE_URLS__/g, JSON.stringify(precacheUrls));
  };

  return {
    name: 'luz-by-xiviot-pwa',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (reqPath === `${basePath}manifest.json` || reqPath === '/manifest.json') {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.end(buildManifest());
          return;
        }
        if (reqPath === `${basePath}luz-sw.js` || reqPath === '/luz-sw.js') {
          const swTemplatePath = path.resolve(import.meta.dirname, 'public/luz-sw.js');
          if (fs.existsSync(swTemplatePath)) {
            const raw = fs.readFileSync(swTemplatePath, 'utf-8');
            const devPrecache = [
              basePath,
              `${basePath}index.html`,
              `${basePath}manifest.json`,
              `${basePath}pwa-192x192.png`,
              `${basePath}pwa-512x512.png`,
              `${basePath}apple-touch-icon.png`,
              `${basePath}data/prices_today.json`,
            ];
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            res.end(renderSwTemplate(raw, devPrecache));
            return;
          }
        }
        next();
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (siteUrl === DEFAULT_APP_CANONICAL) {
          return html;
        }
        return html.split(DEFAULT_APP_CANONICAL).join(siteUrl);
      },
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.json',
        source: buildManifest(),
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(import.meta.dirname, 'dist');

      const swPath = path.join(distDir, 'luz-sw.js');
      if (fs.existsSync(swPath)) {
        const files = collectDistFiles(distDir, distDir);
        const precacheUrls = Array.from(
          new Set([basePath, ...files.map((file) => `${basePath}${file}`)]),
        );
        const template = fs.readFileSync(swPath, 'utf-8');
        fs.writeFileSync(swPath, renderSwTemplate(template, precacheUrls), 'utf-8');
      }

      const robotsPath = path.join(distDir, 'robots.txt');
      if (fs.existsSync(robotsPath)) {
        const robots = fs.readFileSync(robotsPath, 'utf-8');
        fs.writeFileSync(
          robotsPath,
          robots.split(DEFAULT_APP_CANONICAL).join(siteUrl),
          'utf-8',
        );
      }

      const sitemapPath = path.join(distDir, 'sitemap.xml');
      if (fs.existsSync(sitemapPath)) {
        let sitemap = fs
          .readFileSync(sitemapPath, 'utf-8')
          .split(DEFAULT_APP_CANONICAL)
          .join(siteUrl);
        const todayIso = new Date().toISOString().split('T')[0];
        if (!sitemap.includes('<lastmod>')) {
          sitemap = sitemap.replace(
            `<loc>${siteUrl}</loc>`,
            `<loc>${siteUrl}</loc>\n    <lastmod>${todayIso}</lastmod>`,
          );
        }
        fs.writeFileSync(sitemapPath, sitemap, 'utf-8');
      }
    },
  };
}

export default defineConfig(() => {
  const basePath = normalizeBasePath(process.env.VITE_BASE_PATH);
  const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL, basePath);

  return {
    base: basePath,
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            return undefined;
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      luzPwaPlugin(basePath, siteUrl),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
