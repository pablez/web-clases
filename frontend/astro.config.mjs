import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  integrations: [tailwind(), react()],
  server: {
    port: 4321,
    host: '127.0.0.1'
  },
  devToolbar: {
    enabled: false
  }
});
