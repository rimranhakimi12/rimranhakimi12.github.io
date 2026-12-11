// @ts-check
import { defineConfig, sharpImageService } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://rimranhakimi12.github.io',
  integrations: [react(), sitemap()],
  // Site-wide encoder defaults (sharp's own default is 80, which looked soft on
  // screenshots). A per-image `quality` still overrides this. PNG stays lossless.
  image: {
    service: sharpImageService({ webp: { quality: 90 }, jpeg: { quality: 90 }, avif: { quality: 90 } }),
  },
  vite: { plugins: [tailwindcss()] },
});
