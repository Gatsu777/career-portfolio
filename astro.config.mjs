// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://gatsu777.github.io',
  base: '/career-portfolio',
  vite: {
    plugins: [tailwindcss()]
  }
});
