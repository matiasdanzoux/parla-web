// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dirección del sitio. En Netlify va en la variable SITE_URL (provisoria hasta tener dominio).
const SITE_URL = process.env.SITE_URL || 'https://parla-pizza-e-caffe.netlify.app';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
});
