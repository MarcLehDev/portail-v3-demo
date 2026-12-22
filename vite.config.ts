import { defineConfig } from 'vitest/config';
import type { ViteUserConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { copyFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Public demo: GitHub Pages serves the repository under its name, and no server answers the API. */
const DEMO_BASE: string = '/portail-v3-demo/';
const DEMO_OUT: string = fileURLToPath(new URL('./dist-demo', import.meta.url));
const MSW_WORKER: URL = new URL('./node_modules/msw/lib/mockServiceWorker.js', import.meta.url);

/** BFF reached by the development proxy; its .NET development certificate is self-signed, hence secure: false (development only). */
const BFF: string = process.env['BFF_URL'] ?? 'https://portail.dev.localhost:7201';

/** Options of one development proxy rule (vitest/config re-exports the types of Vite's configuration, not ProxyOptions itself). */
type ProxyOptions = Exclude<NonNullable<NonNullable<ViteUserConfig['server']>['proxy']>[string], string>;

/** Node does not resolve *.localhost on Windows: the proxy connects to the loopback address and sends the BFF's Host itself. */
const BFF_SOCKET: string = BFF.replace('portail.dev.localhost', '127.0.0.1');

/**
 * Development proxy of /api: the browser sends Origin http://localhost:5173, which the BFF's origin check refuses on writes
 * (it expects its own https origin). The proxy rewrites Origin to the BFF's, so the check stays identical to production.
 */
function apiProxy(): ProxyOptions {
  return {
    target: BFF_SOCKET,
    secure: false,
    configure: (_proxy): void => {
      _proxy.on('proxyReq', (_request): void => {
        _request.setHeader('host', new URL(BFF).host);
        if (_request.getHeader('origin')) _request.setHeader('origin', BFF);
      });
    },
  };
}

/**
 * Sonner writes its stylesheet into a <style> element when it is imported, which the BFF's policy (style-src 'self') refuses: its
 * base styles never applied. The call is removed here and the same stylesheet is imported as a file (NotificationToaster.tsx).
 */
function sonnerWithoutInlineStyle(): Plugin {
  return {
    name: 'sonner-without-inline-style',
    enforce: 'pre',
    transform: (_code: string, _id: string): string | undefined =>
      _id.includes('sonner') && _id.endsWith('index.mjs') ? _code.replace(/^__insertCSS\(.*\);?$/m, '') : undefined,
  };
}

/**
 * Files only the demo needs, so the production build and public/ stay free of them: MSW's service worker, and a copy of index.html as
 * 404.html, which GitHub Pages serves for an address it does not know (a reload on /Charte), letting the router read the address.
 */
function demoFiles(): Plugin {
  return {
    name: 'demo-files',
    generateBundle(): void {
      this.emitFile({ type: 'asset', fileName: 'mockServiceWorker.js', source: readFileSync(MSW_WORKER) });
    },
    closeBundle(): void {
      copyFileSync(`${DEMO_OUT}/index.html`, `${DEMO_OUT}/404.html`);
    },
  };
}

/** Built into the BFF's wwwroot, which serves it under the same origin; in development the proxy keeps that single origin. The demo mode builds apart, for GitHub Pages. */
export default defineConfig(({ mode }) => {
  const demo: boolean = mode === 'demo';
  return {
    plugins: [sonnerWithoutInlineStyle(), react(), ...(demo ? [demoFiles()] : [])],
    base: demo ? DEMO_BASE : '/',
    define: { 'import.meta.env.VITE_DEMO': JSON.stringify(demo ? 'true' : 'false') },
    build: { outDir: demo ? DEMO_OUT : fileURLToPath(new URL('../src/Portail.Api/wwwroot', import.meta.url)), emptyOutDir: true },
    server: {
      port: 5173,
      strictPort: true,
      proxy: { '/api': apiProxy(), '/health': { target: BFF_SOCKET, secure: false } },
    },
    test: { env: { TZ: 'UTC' }, environment: 'jsdom', globals: true, setupFiles: ['src/test/setup.ts'], include: ['src/**/*.test.{ts,tsx}'] },
  };
});
