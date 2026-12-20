// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwind from '@astrojs/tailwind';
import fs from 'node:fs';

const edition = JSON.parse(fs.readFileSync(new URL('./edition.json', import.meta.url), 'utf8'));

// https://astro.build/config
export default defineConfig({
  site: edition.site,
  output: 'server',
  // TLS is terminated upstream (Cloudflare/Traefik), so the Node server sees
  // plain http and Astro's origin check (origin header `https://…` !== url
  // origin `http://…`) 403s every multipart form POST — i.e. recipe submission.
  // The submit endpoint is public/unauthenticated and already guarded by a
  // honeypot, a captcha, and rate limiting, so we disable the origin check.
  security: { checkOrigin: !edition.imports },
  adapter: node({
    mode: 'standalone',
  }),
  integrations: [tailwind()],
});
