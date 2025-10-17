import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular'; // or whatever Angular Vite plugin you’re using

export default defineConfig({
  plugins: [angular()],
  server: {
    host: '0.0.0.0', // allow external access
    port: 4200,
    allowedHosts: ['arms.telediant.com.my'], // 👈 allow your domain
  },
});
