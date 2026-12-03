import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function normalizeBasePath(rawBase?: string): string {
  let base = (rawBase || '/').trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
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
      if (rel === 'sw.js' || rel.endsWith('.map')) continue;
      results.push(rel);
    }
  }
  return results;
}

function luzPwaPlugin(basePath: string): Plugin {
  const buildVersion = `luz-xiviot-${Date.now()}`;

  const buildManifest = () =>
    JSON.stringify(
      {
        id: basePath,
        name: 'Luz by XivIoT',
        short_name: 'Luz by XivIoT',
        description:
          'Consulta el precio de la electricidad (PVPC) hora a hora en España con gráfico de 24 horas y calculadora offline.',
        lang: 'es-ES',
        start_url: basePath,
        scope: basePath,
        display: 'standalone',
        orientation: 'portrait-primary',
        theme_color: '#000000',
        background_color: '#000000',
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
        if (reqPath === `${basePath}manifest.webmanifest` || reqPath === '/manifest.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.end(buildManifest());
          return;
        }
        if (reqPath === `${basePath}sw.js` || reqPath === '/sw.js') {
          const swTemplatePath = path.resolve(import.meta.dirname, 'public/sw.js');
          if (fs.existsSync(swTemplatePath)) {
            const raw = fs.readFileSync(swTemplatePath, 'utf-8');
            const devPrecache = [
              basePath,
              `${basePath}index.html`,
              `${basePath}manifest.webmanifest`,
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
        const canonicalTags = `
    <link rel="canonical" href="${basePath}" />
    <link rel="alternate" hreflang="es-ES" href="${basePath}" />
    <link rel="alternate" hreflang="x-default" href="${basePath}" />`;
        return html.replace('</head>', `${canonicalTags}\n  </head>`);
      },
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.webmanifest',
        source: buildManifest(),
      });
    },
    closeBundle(error?: Error) {
      if (error) return;
      const distDir = path.resolve(import.meta.dirname, 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files = collectDistFiles(distDir, distDir);
      const precacheUrls = Array.from(
        new Set([basePath, ...files.map((file) => `${basePath}${file}`)]),
      );
      const template = fs.readFileSync(swPath, 'utf-8');
      fs.writeFileSync(swPath, renderSwTemplate(template, precacheUrls), 'utf-8');
    },
  };
}

export default defineConfig(() => {
  const basePath = normalizeBasePath(process.env.VITE_BASE_PATH);

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      luzPwaPlugin(basePath),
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
