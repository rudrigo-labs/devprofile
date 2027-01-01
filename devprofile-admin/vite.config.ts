import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Porta fixa para coincidir com a lista de origins do CORS na profile-api
    port: 5174,
  },
});