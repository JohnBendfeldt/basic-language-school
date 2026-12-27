/// <reference types="vitest" />
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const SUPPORTED_PACK_LANGS = new Set([
  'en', 'es', 'fr', 'de', 'pt', 'ru', 'id', 'tr', 'zh', 'ja', 'ko', 'hi', 'ar', 'bn', 'ur',
]);

const CLOUDFLARE_BEACON_URL = 'https://static.cloudflareinsights.com/beacon.min.js';
const CLOUDFLARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

function sanitizeCloudflareAnalyticsToken(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  return CLOUDFLARE_TOKEN_PATTERN.test(trimmed) ? trimmed : '';
}

function cloudflareWebAnalyticsPlugin(): Plugin {
  let token = '';
  return {
    name: 'cloudflare-web-analytics',
    apply: 'build',
    configResolved(config) {
      token = sanitizeCloudflareAnalyticsToken(
        config.env?.VITE_CF_WEB_ANALYTICS_TOKEN ?? process.env.VITE_CF_WEB_ANALYTICS_TOKEN
      );
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (!token || html.includes(CLOUDFLARE_BEACON_URL)) {
          return html;
        }
        const tag = `<script type="module" src="${CLOUDFLARE_BEACON_URL}" data-cf-beacon='{"token":"${token}"}'></script>`;
        return html.replace(/<\/body>/i, () => `    ${tag}\n  </body>`);
      },
    },
  };
}

const offlinePackDevPlugin = (): Plugin => ({
  name: 'offline-pack-dev-middleware',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const urlPath = req.url?.split('?')[0] || '';
      const match = urlPath.match(/^\/audio\/([a-z]{2})\/offline-pack\.bin$/i);
      if (!match || req.method !== 'GET') {
        next();
        return;
      }

      const lang = match[1].toLowerCase();
      if (!SUPPORTED_PACK_LANGS.has(lang)) {
        next();
        return;
      }
      const langDir = path.resolve(process.cwd(), 'public', 'audio', lang);
      const manifestPath = path.join(langDir, 'manifest.json');
      if (!fs.existsSync(manifestPath)) {
        next();
        return;
      }

      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
          files: string[];
          totalBytes: number;
        };
        const diskLookup = new Map<string, string>();
        for (const sub of fs.readdirSync(langDir)) {
          const subPath = path.join(langDir, sub);
          if (fs.lstatSync(subPath).isSymbolicLink() || !fs.statSync(subPath).isDirectory()) continue;
          for (const entry of fs.readdirSync(subPath)) {
            if (!entry.toLowerCase().endsWith('.mp3')) continue;
            const entryPath = path.join(subPath, entry);
            if (fs.lstatSync(entryPath).isSymbolicLink()) continue;
            diskLookup.set(`${sub}/${entry.normalize('NFC')}`, entryPath);
          }
        }

        const resolvedLangDir = fs.realpathSync(langDir);
        const chunks = manifest.files.map((rel) => {
          let diskPath = diskLookup.get(rel.normalize('NFC'));
          if (!diskPath) {
            const candidate = path.resolve(resolvedLangDir, rel);
            if (!candidate.startsWith(resolvedLangDir + path.sep)) {
              throw new Error('Unsafe manifest file path');
            }
            const realCandidate = fs.realpathSync(candidate);
            if (!realCandidate.startsWith(resolvedLangDir + path.sep)) {
              throw new Error('Unsafe manifest symlink path');
            }
            diskPath = realCandidate;
          }
          return fs.readFileSync(diskPath);
        });
        const packBuf = Buffer.concat(chunks);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Content-Length', String(packBuf.length));
        res.end(packBuf);
      } catch {
        next();
      }
    });
  },
});

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@supabase/')) return 'vendor-supabase';
            if (id.includes('react-icons')) return 'vendor-icons';
            if (id.includes('/react-dom/') || id.includes('/react/')) return 'vendor-react';
            return 'vendor';
          }
          if (id.includes('/src/data/languages/aboutTranslations/')) {
            return 'data-about-i18n';
          }
          if (id.includes('/src/data/languages/grammarFlashcards/') || id.includes('/src/data/languages/grammarData')) {
            return 'data-grammar';
          }
          if (id.includes('/src/data/languages/')) {
            return 'data-languages';
          }
          return undefined;
        },
      },
    },
  },
  plugins: [
    react(),
    cloudflareWebAnalyticsPlugin(),
    offlinePackDevPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      // Use existing public/manifest.json instead of generating one
      manifest: false,
      includeAssets: ['audio/sounds/correct.mp3', 'audio/sounds/incorrect.mp3'],
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MiB to accommodate offline bundle
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: null,
        // Exclude index.html, audio manifests, and binary audio packs from initial precache
        globIgnores: [
          '**/audio/index.json',
          '**/audio/*/manifest.json',
          '**/audio/*/offline-pack.bin',
          '**/index.html',
        ],
        runtimeCaching: [
          {
            // Cache same-origin HTML navigations only, explicitly excluding OAuth callback URLs
            urlPattern: ({ request, url, sameOrigin }: { request: Request; url: URL; sameOrigin: boolean }) =>
              sameOrigin &&
              request.mode === 'navigate' &&
              !url.searchParams.has('code') &&
              !url.searchParams.has('state') &&
              !url.searchParams.has('error') &&
              !url.searchParams.has('token') &&
              !url.searchParams.has('access_token') &&
              !url.searchParams.has('id_token') &&
              !url.searchParams.has('refresh_token'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'html-cache',
              networkTimeoutSeconds: 3,
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 7 * 24 * 60 * 60, // 7 days offline shell resilience
              },
            },
          },
          {
            urlPattern: ({ url, sameOrigin }: { url: URL; sameOrigin: boolean }) =>
              sameOrigin && /\/audio\/[a-z]{2}\/manifest\.json$/i.test(url.pathname),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'bls-audio-manifests-v1',
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 25,
                maxAgeSeconds: 30 * 24 * 60 * 60,
              },
            },
          },
          {
            urlPattern: ({ url, sameOrigin }: { url: URL; sameOrigin: boolean }) =>
              sameOrigin && /\.(?:mp3|wav|mp4)$/i.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'bls-offline-audio-v1',
              rangeRequests: true,
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 20000,
                maxAgeSeconds: 365 * 24 * 60 * 60, // 1 Year
              },
            },
          },
        ],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    css: false,
    exclude: ['node_modules/**', 'dist/**', 'e2e/**'],
    // Several suites render the whole app in jsdom; give them headroom when run in parallel / with coverage
    testTimeout: 20000,
    env: {
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
      VITE_CF_WEB_ANALYTICS_TOKEN: '',
    },
  },
});
